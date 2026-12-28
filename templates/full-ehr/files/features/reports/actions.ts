"use server"

import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { ALSO, HAVE, SPLIT, type Question } from "@/data/reports"
import { email, fields, one, some, yes } from "@/lib/check"
import { requireSession } from "@/lib/session"

const asked = (q: Question): Question => ({ have: one(q?.have, HAVE), also: one(q?.also, ALSO), split: one(q?.split, SPLIT) })
export async function askReport(q: Question) { return source().askReport(await requireSession(), asked(q)) }
export async function saveQuestion(q: Question) { await source().saveQuestion(await requireSession(), asked(q)); revalidatePath("/reports") }
export async function peopleIn(of: string) { return source().peopleIn(await requireSession(), some(of, 60)) }
export async function sendReports(x: { to: string; often: string; overview: boolean; quality: boolean; claims: boolean }) { await source().sendReports(await requireSession(), { to: email(x.to), often: one(x.often, ["Every week", "Every month"]), ...fields(x, { overview: "yes", quality: "yes", claims: "yes" }) }) }
export async function messageDue(list: string, words: string, book: boolean) { return source().messageDue(await requireSession(), one(list, ["Care gaps due", "Flu vaccine", "Diabetes list"]), some(words, 1000), yes(book)) }
