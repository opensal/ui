---
name: connect-your-backend
description: Use when connecting OpenSal UI blocks to your own API or made-up data. For a FHIR server, use connect-fhir.
---

# Connect your backend

An adapter is one plain object. The blocks never call your backend themselves.

1. **Begin with made-up data.** Wrap the app in `ClinicalProvider` with `createMockAdapter()` and build every screen.
2. **Write your adapter one function at a time.** Start from the mock and replace `capabilities`, `patient` and `list`. Leave out what you can't do and say so in `capabilities`: a form your backend can't take then never appears.
3. **Run it on your server** behind `createClinicalHandler`. `authorize` is the only place that decides who may see which patient. Read the person from the session, never from what the call says.
4. **Run `adapterChecks`** in your tests, against a sandbox with made-up patients.
5. **Swap the mock** for `createHttpAdapter`.

```ts
import { ok, type ClinicalAdapter } from "@/components/opensal/shared/data/adapter"
import { createMockAdapter } from "@/components/opensal/shared/data/mock"
import { createClinicalHandler } from "@/components/opensal/shared/data/server"

declare function sessionOf(request: Request): Promise<{ id: string } | null>
declare function maySee(user: { id: string }, patientId: string): Promise<boolean>
declare function loadPatient(id: string): Promise<{ fullName: string; born: string } | null>

const yours: ClinicalAdapter = {
  ...createMockAdapter(),
  patient: async (id) => {
    const p = await loadPatient(id)
    return p ? ok({ name: p.fullName, birthDate: p.born }) : { ok: false, error: { kind: "not_found_or_not_permitted" } }
  },
}

export const POST = createClinicalHandler({
  authorize: async (request, { patientId }) => {
    const user = await sessionOf(request)
    if (!user || (patientId && !(await maySee(user, patientId)))) return null
    return { adapter: yours, context: { user: user.id } }
  },
})
```

## What an adapter has to get right

- The same `idempotencyKey` gives the same answer and makes one record.
- A patient that doesn't exist and one this person may not open give the same answer.
- A record's id proves nothing. `authorize` checks the patient, so before you change or cancel a record, check that it belongs to that patient. Give `adapterChecks` an `otherPatientId` and it tries this for you.
- Every code keeps its system. Text alone is not a diagnosis or a medicine another system can read.
- A record that waits for review comes back with `review: "pending"`.
- Never put a backend's own error text in front of a person. It can hold anything.

Start from the mock to build, and replace all of it before real patients: whatever is left over answers with made-up data.

While only some parts are connected, mark the rest with `sample-data`: `SampleCard` around one part, or `SampleNote` on top of a page where nothing is connected. Say why in `reason`. The mark hides nothing by itself. Decide on your server that an app with real patients never gets sample data: leave the part out of the page and the menu, and answer "not available" at its address.

`authorize` needs to know who is asking. For signing staff in, read `add-staff-sign-in`.

Put a rate limit in front of the handler. It has none of its own.
