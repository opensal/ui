"use server"

import { revalidatePath } from "next/cache"
import { source } from "@/data"
import { CONNECTED, FIRST, TELL, type Connection, type FirstPage, type SettingsChange, type Tell } from "@/data/settings"
import { cents, date, email, fields, number, one, some, text, yes } from "@/lib/check"
import { requireSession } from "@/lib/session"

const TIME = /^(1[0-2]|[1-9]):[0-5]\d [AP]M$/, WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], LISTS = ["templates", "phrases", "sets"] as const, id = (v: string | null) => (v === null ? null : some(v, 60))
/** Every change is checked for its own fields. Your source says who may make it. */
function checked(c: SettingsChange): SettingsChange {
  switch (c?.do) {
    case "profile": return { do: c.do, profile: { name: some(c.profile.name, 100), email: email(c.profile.email), phone: text(c.profile.phone, 30) } }
    case "first": return { do: c.do, page: one(c.page, Object.keys(FIRST) as FirstPage[]) }
    case "tell": return { do: c.do, what: one(c.what, Object.keys(TELL) as Tell[]), on: yes(c.on) }
    case "away": return { do: c.do, away: { on: yes(c.away.on), from: date(c.away.from), until: date(c.away.until) } }
    case "sign-out": return { do: c.do, device: some(c.device, 60) }
    case "no-passkey": return { do: c.do, id: some(c.id, 60) }
    case "clinic": return { do: c.do, clinic: fields(c.clinic, { name: "some", phone: "some", address: "some", fax: "text", tax: "text", npi: "some" }) }
    case "place": return { do: c.do, id: id(c.id), name: some(c.name, 80), kind: one(c.kind, ["Location", "Exam room", "Procedure room", "Video room"]), detail: text(c.detail, 200) }
    case "service": return { do: c.do, service: { id: id(c.service.id), name: some(c.service.name, 100), code: text(c.service.code, 12), minutes: number(c.service.minutes, 5, 480, true), price: cents(c.service.price), online: yes(c.service.online) } }
    case "hours": if (!Array.isArray(c.hours) || c.hours.length !== 7) throw new Error("Bad request"); return { do: c.do, hours: c.hours.map((h, i) => { if (h.day !== WEEK[i] || (h.open && (!TIME.test(h.from) || !TIME.test(h.to)))) throw new Error("Bad request"); return { day: h.day, open: yes(h.open), from: text(h.from, 10), to: text(h.to, 10) } }) }
    case "snippet": return { do: c.do, list: one(c.list, LISTS), id: id(c.id), name: some(c.name, 80), text: some(c.text, 5000) }
    case "no-snippet": return { do: c.do, list: one(c.list, LISTS), id: some(c.id, 60) }
    default: throw new Error("Bad request")
  }
}
export async function changeSettings(change: SettingsChange) { await source().changeSettings(await requireSession(), checked(change)); revalidatePath("/", "layout") }
export async function changePassword(now: string, next: string) { const me = await requireSession(); if (typeof now !== "string" || typeof next !== "string" || now.length > 200 || next.length > 200) throw new Error("Bad request"); const ok = await source().changePassword(me, now, next); if (ok) revalidatePath("/account"); return ok }
export async function becomeOwner(ok: boolean) { await source().becomeOwner(await requireSession(), yes(ok)); revalidatePath("/", "layout") }
export async function testConnection(id: string) { return source().testConnection(await requireSession(), one(id, Object.keys(CONNECTED) as Connection["id"][])) }
