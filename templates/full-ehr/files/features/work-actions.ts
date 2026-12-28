"use server"

import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { FORM_RULES, QUESTIONS, type FormRule, type Question, type QuestionKind } from "@/data/work"
import { date, minutes, one, some, text, yes } from "@/lib/check"
import { requireSession } from "@/lib/session"

const done = () => revalidatePath("/", "layout")
export async function moveVisit(id: string, day: string, from: number) { await source().moveVisit(await requireSession(), some(id), date(day), minutes(from)); done() }
export async function cancelVisit(id: string, why: string, offer: boolean) { await source().cancelVisit(await requireSession(), some(id), some(why), yes(offer)); done() }
export async function remindVisit(id: string) { await source().remindVisit(await requireSession(), some(id)) }
export async function arrive(id: string) { await source().arrive(await requireSession(), some(id)); done() }
export async function addToWaitlist(x: { patient: string; with: string; wants: string; when: string }) { await source().addToWaitlist(await requireSession(), { patient: some(x.patient), with: some(x.with), wants: some(x.wants), when: some(x.when) }); done() }
export async function reply(id: string, words: string) { await source().reply(await requireSession(), some(id), some(words, 5000)); done() }
export async function finish(id: string) { await source().finish(await requireSession(), some(id)); done() }
export async function cosign(id: string) { await source().cosign(await requireSession(), some(id)); done() }
export async function writeToStaff(x: { to: string; about: string; words: string; high: boolean }) { await source().writeToStaff(await requireSession(), { to: some(x.to), about: text(x.about), words: some(x.words, 5000), high: yes(x.high) }); done() }
export async function stopCovering() { await source().stopCovering(await requireSession()); done() }
export async function review(id: string) { await source().review(await requireSession(), some(id)); done() }
export async function cancelOrder(id: string, why: string) { await source().cancelOrder(await requireSession(), some(id), some(why)); done() }
export async function remindOrder(id: string) { await source().remindOrder(await requireSession(), some(id)) }
export async function sendReferralAgain(id: string) { await source().sendReferralAgain(await requireSession(), some(id)); done() }
export async function sortPage(id: string, page: string) { await source().sortPage(await requireSession(), some(id), some(page)); done() }
export async function saveForm(f: { id: string | null; name: string; questions: Question[] }) {
  const me = await requireSession(); if (!Array.isArray(f.questions) || !f.questions.length || f.questions.length > 200) throw new Error("Bad request")
  await source().saveForm(me, { id: f.id === null ? null : some(f.id), name: some(f.name, 100), questions: f.questions.map((q) => { if (!Array.isArray(q.choices) || q.choices.length > 50) throw new Error("Bad request"); return { id: some(q.id, 60), kind: one(q.kind, Object.keys(QUESTIONS) as QuestionKind[]), ask: some(q.ask, 500), choices: q.choices.map((c) => some(c)), must: yes(q.must) } }) }); done()
}
export async function setFormRule(rule: string, on: boolean) { await source().setFormRule(await requireSession(), one(rule, Object.keys(FORM_RULES) as FormRule[]), yes(on)); done() }
