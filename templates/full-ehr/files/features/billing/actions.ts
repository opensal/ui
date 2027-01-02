"use server"

import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { KINDS, OFF_KINDS, PAY_BY, PAY_FOR, PAY_HOW, PLACES_OF_CARE, REFUND_WHY, type Correction, type Draft, type PayBy, type PayFor, type PayHow } from "@/data/billing"
import { payments } from "@/data/connections"
import { testPayments, type PayStart } from "@/data/payments"
import { cents, date, fields, number, one, some, text, yes } from "@/lib/check"
import { requireSession } from "@/lib/session"
import { appUrl } from "@/lib/address"

const done = () => revalidatePath("/", "layout"), BY = ["Email", "Text", "Patient portal", "Paper mail", "Fax", "Letter", "Print"] as const
/** Money that comes from a browser is checked field by field. The amounts are added up again on the server. */
function draftOf(v: Draft): Draft {
  if (typeof v !== "object" || !v || !Array.isArray(v.lines) || v.lines.length > 50 || typeof v.ways !== "object" || !v.ways) throw new Error("Bad request")
  return {
    patient: some(v.patient, 80), date: date(v.date), payBy: one(v.payBy, Object.keys(PAY_BY) as PayBy[]), clinician: some(v.clinician), place: one(v.place, PLACES_OF_CARE), reference: text(v.reference, 60), insuranceFirst: yes(v.insuranceFirst), discount: number(v.discount, 0, 100), tax: number(v.tax, 0, 100), why: text(v.why, 300), note: text(v.note, 1000), ways: fields(v.ways, { online: "yes", desk: "yes", mail: "yes" }),
    lines: v.lines.map((l) => ({ what: text(l.what), code: text(l.code, 8).toUpperCase(), modifier: text(l.modifier, 11).toUpperCase(), diagnosis: text(l.diagnosis, 40).toUpperCase(), kind: one(l.kind, KINDS), price: cents(l.price), quantity: number(l.quantity, 1, 999, true), off: number(l.off, 0, 100) })),
  }
}
export async function saveInvoice(id: string | null, draft: Draft) { const me = await requireSession(), no = await source().saveInvoice(me, id === null ? null : some(id, 40), draftOf(draft)); done(); return no }
export async function sendInvoice(id: string, how: { by: string; to: string; words: string; link: boolean; pdf: boolean; remind: boolean }) { await source().sendInvoice(await requireSession(), some(id, 40), { by: one(how.by, BY), ...fields(how, { to: "text", words: "words", link: "yes", pdf: "yes", remind: "yes" }) }); done() }
/** The end of the address where they pay. Whoever has it can only see how much, and pay. */
export async function payCode(id: string) { return source().payCode(await requireSession(), some(id, 40)) }
export async function remindToPay(id: string, by: string, words: string) { await source().remind(await requireSession(), some(id, 40), one(by, BY), some(words, 2000)); done() }
export async function setReminders(id: string, to: { before: boolean; onDay: boolean; late: boolean; task: boolean }) { await source().setReminders(await requireSession(), some(id, 40), fields(to, { before: "yes", onDay: "yes", late: "yes", task: "yes" })); done() }
export async function correctInvoice(id: string, how: Correction) {
  const me = await requireSession(), why = some(how.why, 500), x: Correction = how.do === "less" ? { do: "less", amount: cents(how.amount, 1), reason: some(how.reason), why } : { do: one(how.do, ["copy", "cancel"]), why }
  const no = await source().correct(me, some(id, 40), x); done(); return no
}
export async function takeOff(id: string, kind: string, amount: number, why: string) { await source().takeOff(await requireSession(), some(id, 40), one(kind, OFF_KINDS), cents(amount, 1), some(why, 500)); done() }
export async function payPlan(id: string, months: number, sign: boolean) { await source().payPlan(await requireSession(), some(id, 40), number(months, 2, 24, true), yes(sign)); done() }
export async function sendEstimate(draft: Draft, by: string) { await source().sendEstimate(await requireSession(), draftOf(draft), one(by, BY)) }

export async function savedCard(patient: string) { return source().savedCard(await requireSession(), some(patient, 80)) }
export async function startPayment(id: string, x: { amount: number; how: PayHow; for: PayFor; receipt: boolean; keep: boolean; check: string }): Promise<PayStart | null> {
  const got = await source().startPayment(await requireSession(), some(id, 40), { amount: cents(x.amount, 50), how: one(x.how, Object.keys(PAY_HOW) as PayHow[]), for: one(x.for, PAY_FOR), receipt: yes(x.receipt), keep: yes(x.keep), check: x.how === "check" ? some(x.check, 20) : "" }); done(); return got
}
/** The browser only says which payment to look at. What happened to it comes from the payment company. */
export async function settlePayment(payment: string) { await requireSession(); const state = await source().settlePayment(some(payment, 200)); if (state === "paid") done(); return state }
export async function stopPayment(payment: string) { await source().stopPayment(await requireSession(), some(payment, 200)) }
/** The two buttons of the stand-in form. They do nothing with a real payment service. */
export async function finishTest(payment: string, worked: boolean) { if (payments() !== testPayments) throw new Error("Not a test"); testPayments.finish(some(payment, 200), yes(worked)) }
export async function refund(id: string, payment: string, amount: number, why: string) { await source().refund(await requireSession(), some(id, 40), some(payment, 200), cents(amount, 1), one(why, REFUND_WHY)); done() }

export async function fixCharge(id: string, level: string) { await source().fixCharge(await requireSession(), some(id, 80), one(level, ["99212", "99213", "99214", "99215"])); done() }
export async function askAboutCharge(id: string, words: string) { await source().askAboutCharge(await requireSession(), some(id, 80), some(words, 1000)); done() }
export async function sendCharges(ids: string[]) { if (!Array.isArray(ids) || ids.length > 500) throw new Error("Bad request"); const n = await source().sendCharges(await requireSession(), ids.map((i) => some(i, 80))); done(); return n }
export async function closeDay(counted: number, note: string) { await source().closeDay(await requireSession(), cents(counted), text(note, 1000)); done() }

/** For somebody with a pay link. It gives the way to pay, and nothing about them. */
export async function payByLink(code: string): Promise<PayStart | null> { const c = some(code, 60), h = await headers(), host = h.get("host"), at = appUrl() || (host ? `${h.get("x-forwarded-proto") ?? "http"}://${host}` : ""); return source().payByLink(c, `${at}/pay/${encodeURIComponent(c)}`) }
export async function settleLink(code: string, payment: string) { if (!(await source().payPage(some(code, 60)))) return "failed" as const; const s = await source().settlePayment(some(payment, 200)); revalidatePath("/", "layout"); return s }
