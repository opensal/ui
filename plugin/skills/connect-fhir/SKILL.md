---
name: connect-fhir
description: Use when connecting OpenSal UI to a FHIR R4 server or a hospital's record system, or when adding SMART on FHIR sign-in.
---

# Connect a FHIR server

`data-fhir` reads and saves records. `smart-auth` signs people in. Both run on the server only.

1. **Run `npx @opensal/ui@latest connect fhir`.** It adds both items and writes the routes. It never replaces a file that is there.
2. **Ask the person for four settings**, and tell them to put these in the server's secrets themselves: `FHIR_URL`, `SMART_CLIENT_ID`, `APP_URL` and `SMART_SECRET`. Never ask them to paste a secret into a chat.
3. **Set the clinic's time zone.** Chart times are wrong without it.
4. **Ask for the least.** Reading is `.rs`, adding is `.c`, changing is `.u`. A form shows only for what was allowed.
5. **Write the store** before production. `memoryStore` is for building.
6. **Run `adapterChecks`** from `data-checks` against the record system's own test site, with made-up patients.

```ts
import { createFhirAdapter } from "@/components/opensal/shared/data/fhir"
import { createClinicalHandler } from "@/components/opensal/shared/data/server"
import { createSmart, type SmartStore } from "@/components/opensal/shared/data/smart"

declare const store: SmartStore

export const smart = createSmart({
  servers: [{ id: "city", name: "City Hospital", fhirUrl: process.env.FHIR_URL!, clientId: process.env.SMART_CLIENT_ID! }],
  callbackUrl: `${process.env.APP_URL}/smart/callback`,
  home: "/chart",
  failed: "/sign-in",
  scopes: "openid fhirUser patient/Patient.r patient/AllergyIntolerance.crs",
  store,
  secret: process.env.SMART_SECRET!,
})

export const POST = createClinicalHandler({
  authorize: async (request) => {
    const connection = await smart.connection(request)
    return connection ? { adapter: createFhirAdapter({ ...connection, timeZone: "America/New_York" }) } : null
  },
})
```

## The screens

`npx @opensal/ui@latest add connect-hospital app-access open-chart session-ended` adds four that go with the sign-in, on the web and in React Native.

- `connect-hospital`: they pick their hospital. Go on to `app-access` with it.
- `app-access`: one switch for each kind of record. Send them to `startAddress(place, choice, kinds)`. Your server then asks the hospital for that much and no more.
- `open-chart`: whose chart it is, with `endsAt` from the session. Leave `allergies` out when they couldn't be read.
- `session-ended`: show it when `onEnded` fires. Only pass `unsaved` when something really is still on the page. Signing in again leaves the page, so open it in a new window if there is a note to keep.

## What to get right

- Pass on everything `connection` gives. Without `patientId`, a person could open another chart. Without `scopes`, forms show that the server will refuse.
- Show whose chart is open whenever `needsPatientBanner` is true. `open-chart` does that.
- What is saved is on the record at once, and marked as not confirmed. Say that, not "sent for review".
- Say each of the four `problem` words in plain language on the sign-in page.
- It can't acknowledge a result, answer a consent, book a visit or hand over a note. Don't draw a button for those unless the person's own system has a way.
- Never say that an app is certified, or approved by a hospital or a vendor. Each hospital decides that itself.
