// Documents to sign: who signs, in which order, and what still has to happen first. This is a design, not legal advice.
import type { Hue } from "./hue"
import type { IconShape } from "../icons"
import { UserIcon } from "../icons"
import { CameraIcon } from "../app-icons"
import { CheckSquareIcon, DateIcon, ParagraphIcon, SignatureIcon, TypeIcon } from "../main-icons"

export type Signer = { id: string; name: string; /** What to call them, such as "Rowan". */ short: string; /** "Patient, first". */ role: string; initials: string; hue: Hue; /** False when there is no way to send it to them. */ reachable?: boolean }
export type FieldKind = "Signature" | "Initials" | "Date signed" | "Words" | "Tick box" | "Full name" | "Photo of ID"
/** A field on the page. Its place is in pixels on a page 660 wide. */
export type SignField = { id: string; signer: string; kind: FieldKind; x: number; y: number }
export const FIELD_GROUPS: { group: string; items: { icon: IconShape; kind: FieldKind }[] }[] = [
  { group: "Sign", items: [{ icon: SignatureIcon, kind: "Signature" }, { icon: TypeIcon, kind: "Initials" }, { icon: DateIcon, kind: "Date signed" }] },
  { group: "Fill in", items: [{ icon: ParagraphIcon, kind: "Words" }, { icon: CheckSquareIcon, kind: "Tick box" }, { icon: UserIcon, kind: "Full name" }, { icon: CameraIcon, kind: "Photo of ID" }] },
]
export const PAGE = { width: 660, height: 730 }
const SLOTS = [[56, 446], [366, 446], [56, 534], [366, 534], [56, 622], [366, 622]] as const
export const fieldWidth = (f: SignField) => (f.x > 300 ? 238 : 290)
/** Puts a field in the signer's own row if it is free, then in the first free place. Gives back the same list when the page is full. */
export function placeField(all: SignField[], signers: Signer[], signer: string, kind: FieldKind): SignField[] {
  const row = signers.findIndex((s) => s.id === signer), order = [2 * row, 2 * row + 1, 0, 1, 2, 3, 4, 5], spot = order.map((i) => SLOTS[i]).find((s) => s && !all.some((f) => f.x === s[0] && f.y === s[1]))
  let n = all.length + 1; while (all.some((f) => f.id === `f${n}`)) n++
  return spot ? [...all, { id: `f${n}`, signer, kind, x: spot[0], y: spot[1] }] : all
}
export const moveField = (all: SignField[], id: string, dx: number, dy: number) => all.map((f) => (f.id === id ? { ...f, x: Math.round(Math.min(PAGE.width - 20 - fieldWidth(f), Math.max(20, f.x + dx))), y: Math.round(Math.min(PAGE.height - 80, Math.max(20, f.y + dy))) } : f))
/** What has to be true before it can go out. */
export function readyToSend(signers: Signer[], fields: SignField[]) {
  const far = signers.filter((s) => s.reachable === false)
  const list = [...signers.map((s) => { const ok = fields.some((f) => f.signer === s.id && f.kind === "Signature"); return { id: s.id, ok, text: ok ? `${s.name} has a place to sign` : `${s.name} has nowhere to sign` } }), { id: "reach", ok: !far.length, text: far.length ? `${far.map((s) => s.short).join(" and ")} can’t be reached` : "Everyone can be reached" }]
  return { list, ready: signers.length > 0 && list.every((c) => c.ok) }
}

/** Why a signature isn't possible yet, or how it stands. Nobody signs over an open question or an unread part. */
export function signState(parts: number, read: number, questions: number, doctor: string) {
  const left = parts - read
  if (questions) return { ok: false, text: `You have ${questions} ${questions === 1 ? "question" : "questions"} for ${doctor}. Talk first, then sign.` }
  if (left > 0) return { ok: false, text: `You skipped ${left} of ${parts} parts. Read them first.` }
  return { ok: true, text: `You read all ${["no", "one", "two", "three", "four", "five", "six"][parts] ?? parts} parts and had no questions.` }
}
export const sameName = (typed: string, name: string) => typed.trim().replace(/\s+/g, " ").toLowerCase() === name.trim().toLowerCase()

export type SignPerson = {
  id: string
  name: string
  short: string
  role: string
  initials: string
  hue: Hue
  /** You, on this screen. */
  me?: boolean
  /** They are here and sign on this device, such as "room 2". */
  here?: string
  /** Filled in once they have signed. */
  signed?: { when: string; ink: string; note?: string }
}
export type SignEvent = { id: string; icon: IconShape; hue: Hue; title: string; /** On a phone. */ short?: string; detail: string; when: string }
export type SignDocument = { id: string; title: string; who: string; state: string; /** From 0 to 1. */ progress: number }
/** People sign in order. */
export const nextSigner = (people: SignPerson[]) => people.find((p) => !p.signed)
export function signSays(people: SignPerson[]) {
  const next = nextSigner(people), last = [...people].reverse().find((p) => p.signed)
  if (!next) return "Everyone has signed. Copies are on their way."
  if (next.me) return "Now it is your turn."
  return last ? `${last.short} has signed. ${next.short} is next.` : `${next.short} is first.`
}
export const listNames = (names: string[]) => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`)
