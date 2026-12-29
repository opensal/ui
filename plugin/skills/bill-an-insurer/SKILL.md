---
name: bill-an-insurer
description: Use when building US insurance screens such as coverage, a CMS-1500 claim, a provider profile for payers, or enrollment for claims and payment reports.
---

# Bill an insurer

Four items cover the way to the money. Each works on its own.

1. **`patient-insurance`** shows every plan somebody has, what the insurer said it covers, and what to fix before a visit.
2. **`provider-insurance`** keeps what insurers ask about a clinician or a clinic.
3. **`provider-enrollment`** asks insurers for electronic claims, coverage checks and payment reports. Payment reports always need it.
4. **`cms-1500`** is the claim. Start one from the two profiles with `startClaim`, and add the visit.

All four come in React and in React Native. On a phone and a tablet they are whole screens, and your app opens its own camera or file picker: `onPicture`, `onPaper` and `onPickFile` give back what somebody chose, or nothing.

`insurance-maps` and `claim-maps` turn these into what a service takes. Do that on the server, where the keys are, and run the same checks there again.

```ts
import { emptyClaim, type Claim } from "@/components/opensal/shared/claims/claim"
import { checkCms1500, toCms1500 } from "@/components/opensal/shared/claims/cms-1500"
import { checkCoverage, type InsuranceProfile } from "@/components/opensal/shared/insurance/coverage"
import { startClaim } from "@/components/opensal/shared/insurance/maps"
import type { ProviderProfile } from "@/components/opensal/shared/insurance/provider"

export function claimFor(profile: InsuranceProfile, provider: ProviderProfile, visit: Pick<Claim, "diagnoses" | "lines">, today: string) {
  const open = profile.coverages.flatMap((c) => checkCoverage(c, { today })).filter((c) => !c.ok)
  const claim: Claim = { ...emptyClaim(), ...startClaim(profile, provider, { account: "C2207" }), ...visit }
  return { claim, open, wrong: checkCms1500(toCms1500(claim)).filter((c) => !c.ok) }
}
```

## Rules that keep a clinic out of trouble

- Only a person sends a claim or an enrollment, signs a profile, or answers the questions about their past. Never write code that does it for them.
- What an insurer says about coverage is no promise to pay. Show its date, and show no answer as no answer.
- Keep a tax ID on the server. Send the browser its last four digits, with `hidden: true`.
- Never keep a bank account number. Pass it on once.
- `whoPaysFirst` is a guide after Medicare's model questions. A person decides.
- Say plainly what is only a record and reaches nobody.
