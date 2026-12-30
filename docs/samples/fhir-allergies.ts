import type { Allergy } from "@/components/opensal/shared/clinical"

/** The part of a FHIR R4 AllergyIntolerance that the allergy list needs. */
interface AllergyIntolerance {
  id: string
  clinicalStatus?: { coding?: { code?: string }[] }
  verificationStatus?: { coding?: { code?: string }[] }
  code?: { text?: string; coding?: { system?: string; code?: string; display?: string }[] }
  reaction?: { manifestation: { text?: string; coding?: { display?: string }[] }[]; severity?: "mild" | "moderate" | "severe" }[]
}
const says = (c: { coding?: { code?: string }[] } | undefined, words: string[]) => !!c?.coding?.some((x) => x.code && words.includes(x.code))

/** Null when it is no longer true, or was a mistake. A name that is missing is said, never left out. */
export function allergyOf(r: AllergyIntolerance): Allergy | null {
  if (says(r.clinicalStatus, ["inactive", "resolved"]) || says(r.verificationStatus, ["entered-in-error", "refuted"])) return null
  const reaction = r.reaction?.flatMap((x) => x.manifestation.map((m) => m.text ?? m.coding?.[0]?.display)).filter(Boolean).join(", "), severity = r.reaction?.find((x) => x.severity)?.severity
  return { id: r.id, substance: { text: r.code?.text ?? r.code?.coding?.[0]?.display ?? "Allergy with no name" }, ...(reaction && { reaction }), ...(severity && { severity }) }
}
