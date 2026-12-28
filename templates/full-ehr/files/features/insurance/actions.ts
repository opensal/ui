"use server"

import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { isBox, type Cms1500Form as ClaimForm } from "@/components/opensal/shared/claims/cms-1500"
import { APPEAL_WHY } from "@/data/insurance"
import { fields, one, some, text, yes } from "@/lib/check"
import { requireSession } from "@/lib/session"

const done = () => revalidatePath("/", "layout"), ID = 40
/** The boxes of a claim form that a browser sent. Unknown boxes and long words are refused. */
function boxes(v: ClaimForm): ClaimForm {
  if (typeof v !== "object" || !v || Object.keys(v).length > 200) throw new Error("Bad request")
  return Object.fromEntries(Object.entries(v).flatMap(([k, x]) => { if (!isBox(k)) throw new Error("Bad request"); const t = text(x, 80).toUpperCase(); return t ? [[k, ["1", "6", "10a", "10b", "10c", "11d", "20", "27"].includes(k) ? text(x, 30) : t]] : [] }))
}
export async function openClaim(id: string) { return source().claim(await requireSession(), some(id, ID)) }
export async function newClaim(patient: string) { const id = await source().newClaim(await requireSession(), some(patient, 80)); done(); return id }
export async function saveClaim(id: string, form: ClaimForm) { await source().saveClaim(await requireSession(), some(id, ID), boxes(form)); done() }
/** Sends it to the insurer. Gives back what is wrong, or nothing when it went. */
export async function sendClaim(id: string) { const wrong = await source().sendClaim(await requireSession(), some(id, ID)); done(); return wrong }
export async function fixClaim(id: string, form: ClaimForm, inChart: boolean, note: string) { await source().fixClaim(await requireSession(), some(id, ID), boxes(form), yes(inChart), text(note, 1000)); done() }
export async function askInsurer(id: string) { const n = await source().askInsurer(await requireSession(), some(id, ID)); done(); return n }
export async function appealClaim(id: string, x: { why: string; words: string; note: boolean; approval: boolean }) { await source().appeal(await requireSession(), some(id, ID), { why: one(x.why, APPEAL_WHY), words: some(x.words, 5000), note: yes(x.note), approval: yes(x.approval) }); done() }
export async function noteOnClaim(id: string, x: { words: string; reference: string; followUp: string }) { await source().noteOnClaim(await requireSession(), some(id, ID), { ...fields(x, { reference: "text", followUp: "text" }), words: some(x.words, 2000) }); done() }
export async function followUp(id: string, day: string) { await source().followUp(await requireSession(), some(id, ID), some(day, 40)); done() }
export async function askApproval(patient: string, x: { for: string; diagnosis: string; when: string; many: string; why: string; note: boolean; image: boolean }) { await source().askApproval(await requireSession(), some(patient, 80), { ...fields(x, { for: "some", diagnosis: "some", when: "some", many: "some", note: "yes", image: "yes" }), why: some(x.why, 5000) }); done() }
export async function checkCoverage(patients: string[]) { if (!Array.isArray(patients) || patients.length > 100) throw new Error("Bad request"); const r = await source().checkCoverage(await requireSession(), patients.map((p) => some(p, 80))); done(); return r }
export async function billRest(payment: string, claim: string) { const id = await source().billRest(await requireSession(), some(payment, ID), some(claim, ID)); done(); return id }
