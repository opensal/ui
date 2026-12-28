"use server"

import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { PLACES, NO_SHOW, TELE_RULES, type RoomChange, type Shared, type TeleRule } from "@/data/tele"
import { fields, one, some, text, yes } from "@/lib/check"
import { requireSession } from "@/lib/session"

const done = () => revalidatePath("/", "layout"), few = <T,>(v: unknown, max: number, each: (x: unknown) => T) => { if (!Array.isArray(v) || v.length > max) throw new Error("Bad request"); return v.map(each) }
const LINE = /^[MLQ\d\s.,-]{1,20000}$/
function shared(s: Shared | null): Shared | null {
  if (s === null) return null
  if (s.kind === "chart") return { kind: "chart", title: some(s.title), bars: few(s.bars, 12, (b) => { const x = b as { label: string; value: number }; if (!Number.isFinite(x.value)) throw new Error("Bad request"); return { label: text(x.label, 40), value: x.value } }) }
  if (s.kind === "drawing") return { kind: "drawing", lines: few(s.lines, 200, (l) => { const x = l as { d: string; marker: boolean }; if (typeof x.d !== "string" || !LINE.test(x.d)) throw new Error("Bad request"); return { d: x.d, marker: yes(x.marker) } }) }
  if (s.kind === "handout") return { kind: "handout", title: some(s.title), words: few(s.words, 30, (w) => some(w, 1000)) }
  throw new Error("Bad request")
}
function clean(c: RoomChange): RoomChange {
  switch (c.do) {
    case "safe": return { do: c.do, what: one(c.what, ["who", "phone", "agreed"]) }
    case "where": return { do: c.do, place: one(c.place, PLACES), address: some(c.address, 300), state: some(c.state, 60) }
    case "others": return { do: c.do, others: one(c.others, ["Nobody", "Parent", "Someone else"]) }
    case "home-kept": case "new-link": case "missed": return { do: c.do }
    case "keep-file": return { do: c.do, chat: some(c.chat) }
    case "say": return { do: c.do, words: some(c.words, 2000) }
    case "share": return { do: c.do, shared: shared(c.shared) }
    case "invite": return { do: c.do, kind: one(c.kind, ["interpreter", "family", "clinician"]), ...fields(c, { name: "some", detail: "text" }) }
    case "remove": return { do: c.do, guest: some(c.guest) }
    case "record": case "hear": case "lock": return { do: c.do, on: yes(c.on) }
    case "help": case "quality": return { do: c.do, words: some(c.words, 1000) }
    case "late": if (![5, 10, 20].includes(c.minutes)) throw new Error("Bad request"); return { do: c.do, minutes: c.minutes, words: some(c.words, 1000) }
    default: throw new Error("Bad request")
  }
}
export async function changeRoom(id: string, c: RoomChange) { const me = await requireSession(); if (typeof c !== "object" || !c) throw new Error("Bad request"); await source().changeRoom(me, some(id), clean(c)); done() }
export async function startCall(id: string) { const t = await source().startCall(await requireSession(), some(id)); done(); return t }
export async function endCall(id: string) { await source().endCall(await requireSession(), some(id)); done() }
export async function callNow(patient: string) { const id = await source().callNow(await requireSession(), some(patient)); done(); return id }
export async function sendLink(id: string, how: string, words: string) { await source().sendLink(await requireSession(), some(id), one(how, ["Text", "Email", "Patient portal"]), some(words, 1000)); done() }
export async function setTeleRule(rule: string, on: boolean) { await source().setTeleRule(await requireSession(), one(rule, Object.keys(TELE_RULES) as TeleRule[]), yes(on)); done() }
export async function setWaitingWords(words: string) { await source().setWaitingWords(await requireSession(), some(words, 500)); done() }
export async function addLicense(l: { state: string; who: string; number: string; until: string }) { await source().addLicense(await requireSession(), fields(l, { state: "some", who: "some", number: "some", until: "some" })); done() }
export async function askToDelete(recording: string, why: string) { await source().askToDelete(await requireSession(), some(recording), some(why, 1000)); done() }
export async function setNoShow(wait: string, then: string) { await source().setNoShow(await requireSession(), { wait: one(wait, [...NO_SHOW.wait]), then: one(then, [...NO_SHOW.then]) }); done() }
