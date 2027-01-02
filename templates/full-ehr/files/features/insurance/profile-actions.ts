"use server"

import { revalidatePath } from "next/cache"
import { source } from "@/data"
import type { InsuranceProfile } from "@/components/opensal/shared/insurance/coverage"
import type { Enrollment } from "@/components/opensal/shared/insurance/enrollment"
import type { ProviderProfile } from "@/components/opensal/shared/insurance/provider"
import { some } from "@/lib/check"
import { plain } from "@/lib/plain"
import { requireSession } from "@/lib/session"
import { MOST_UPLOAD } from "@/lib/upload"

const done = () => revalidatePath("/", "layout"), ID = 80
export async function saveInsurance(patient: string, next: InsuranceProfile) { const p = plain(next); if (!Array.isArray(p.coverages) || p.coverages.length > 9) throw new Error("Bad request"); await source().saveInsurance(await requireSession(), some(patient, ID), p); done() }
export async function askCoverage(patient: string, coverage: string) { await source().askCoverage(await requireSession(), some(patient, ID), some(coverage, ID)); done() }
export async function saveProvider(next: ProviderProfile) { await source().saveProvider(await requireSession(), plain(next)); done() }
export async function saveEnrollment(e: Enrollment) { await source().saveEnrollment(await requireSession(), plain(e)); done() }
export async function sendEnrollment(e: Enrollment) { await source().sendEnrollment(await requireSession(), plain(e)); done() }
export async function deleteEnrollment(id: string) { await source().deleteEnrollment(await requireSession(), some(id, ID)); done() }
/** The answers of one step: words, and papers, each as big as your host takes. */
export async function finishStep(id: string, task: string, form: FormData) {
  const me = await requireSession(), answers: Record<string, string | File> = {}
  for (const [k, v] of form) { if (k.startsWith("$")) continue; if (k.length > 80 || Object.keys(answers).length > 20 || (v instanceof File ? v.size > MOST_UPLOAD || v.type !== "application/pdf" : v.length > 500)) throw new Error("Bad request"); answers[k] = v }
  await source().finishStep(me, some(id, ID), some(task, ID), answers); done()
}
