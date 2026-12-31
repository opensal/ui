---
name: connect-clinikapi
description: Use when an app built with OpenSal UI should use ClinikAPI, the headless EHR API, as its backend.
---

# Connect to ClinikAPI

Ask `clinikapi_rules` first. It says what an app may and may not do.

1. **Get a test key.** An organization's test key reaches a sandbox of made-up patients. Build against that. The steps are at https://docs.clinikehr.com/authentication.
2. **Keep the key in your server's secrets.** The adapter refuses to run in a browser or a phone app.
3. **Choose the clinic on the server**, from who is signed in. Never take a clinic id from the browser.
4. **Watch `onProblem`.** It says when the key is missing a permission. It never holds patient information.
5. **Decide who tells the patient about a visit.** The clinic does. If the app sends its own messages, set `notifyPatient: false`. The clinic then sends no reminders for that visit either.

```ts
import { createClinikApiAdapter } from "@/components/opensal/shared/data/clinikapi"
import { createClinicalHandler } from "@/components/opensal/shared/data/server"

declare function sessionOf(request: Request): Promise<{ id: string; clinicId: string } | null>
declare function maySee(user: { id: string }, patientId: string): Promise<boolean>
declare function tellTheTeam(problem: { code: string; status: number; requestId?: string }): void

export const POST = createClinicalHandler({
  authorize: async (request, { patientId }) => {
    const user = await sessionOf(request)
    if (!user || (patientId && !(await maySee(user, patientId)))) return null
    return { adapter: createClinikApiAdapter({ apiKey: process.env.CLINIKAPI_API_KEY!, clinicId: user.clinicId, onProblem: tellTheTeam }), context: { user: user.id } }
  },
})
```

## Say the right thing

- After sending an allergy, a problem or a reported medicine, say it is waiting for the clinic. The blocks already do.
- A free time can be taken before it is booked. The `booking` block says so and books nothing.
- An empty list doesn't mean "none". Ask the person.
