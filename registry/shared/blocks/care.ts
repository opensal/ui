// The rules of the care blocks, shared by the web and React Native.
import * as React from "react"

import { codeOf, sameName, type Coded, type SaveOptions, type SaveResult } from "../clinical"
import { formatDate, isPlainDate, monthOf, type PlainDate } from "../dates"
import { newKey, useEntry, type Issues } from "./use-entry"

export interface Immunization {
  id: string
  vaccine: Coded
  status: "given" | "pending" | "not_given"
  /** A day, or the words someone remembers: "June 2026". */
  date: string
  lot?: string
  arm?: "left" | "right"
  place?: string
  reason?: string
}
export type NewImmunization = Omit<Immunization, "id">
export type VaccineKind = "here" | "elsewhere" | "not_given"
export const VACCINE_KINDS: { value: VaccineKind; label: string }[] = [{ value: "here", label: "Given here" }, { value: "elsewhere", label: "Elsewhere" }, { value: "not_given", label: "Not given" }]
export const ARMS: { value: "left" | "right"; label: string }[] = [{ value: "left", label: "Left" }, { value: "right", label: "Right" }]
export const NOT_GIVEN = ["Patient said no", "Unwell today", "Allergy", "Out of stock"].map((label) => ({ value: label, label }))
export const vaccineDate = (date: string) => (isPlainDate(date) ? formatDate(date) : date)
export const vaccineDetail = (r: Immunization) => (r.lot ? (r.arm ? `, ${r.arm} arm` : r.place ? `, ${r.place}` : "") : r.status === "not_given" ? (r.reason ?? "No reason given") : (r.place ?? "Place not known"))

export function useVaccineEntry({ records, vaccines, today, onAdd, defaultOpen }: { records: Immunization[]; vaccines: Coded[]; today: PlainDate; onAdd: (record: NewImmunization, options: SaveOptions) => SaveResult | Promise<SaveResult>; defaultOpen?: boolean }) {
  const entry = useEntry({
    defaultOpen, empty: { kind: "here" as VaccineKind, vaccine: null as string | null, lot: "", expiry: "", arm: null as "left" | "right" | null, place: "", when: "", reason: null as string | null }, nameOf: (d) => d.vaccine ?? "",
    check: (d): Issues<{ vaccine: 1; lot: 1; expiry: 1; arm: 1; when: 1; reason: 1 }> => {
      const here = d.kind === "here", m = /^(0?[1-9]|1[0-2])\/(20\d\d)$/.exec(d.expiry.trim()), month = m && `${m[2]}-${m[1].padStart(2, "0")}`, year = /\d{4}/.exec(d.when)?.[0], taken = d.kind !== "not_given" && records.some((r) => r.status === "given" && r.vaccine.text === d.vaccine)
      return {
        vaccine: !d.vaccine ? { text: "Choose the vaccine." } : taken ? { text: `${d.vaccine} is already recorded as given. Check before giving it again.`, now: true } : undefined,
        lot: here && !d.lot.trim() ? { text: "Copy it from the vial" } : undefined,
        // A vial can be used until the last day of its month.
        expiry: !here ? undefined : !d.expiry.trim() ? { text: "Copy it from the vial" } : !month ? { text: "Use MM/YYYY" } : month < monthOf(today) ? { text: "This vial has expired. Do not give it.", now: true } : undefined,
        arm: here && !d.arm ? { text: "Choose which arm." } : undefined,
        when: d.kind === "elsewhere" && year && year > today.slice(0, 4) ? { text: "That is in the future", now: true } : undefined,
        reason: d.kind === "not_given" && !d.reason ? { text: "Choose why it was not given." } : undefined,
      }
    },
    save: (d, options) => onAdd({ vaccine: vaccines.find((v) => v.text === d.vaccine) as Coded, status: d.kind === "here" ? "given" : d.kind === "elsewhere" ? "pending" : "not_given", date: d.kind === "elsewhere" ? d.when.trim() || "Date not known" : today, ...(d.kind === "here" ? { lot: d.lot.trim(), arm: d.arm ?? undefined } : d.kind === "elsewhere" ? { place: d.place.trim() || undefined } : { reason: d.reason ?? undefined }) }, options),
  })
  const p = entry.problems, first = p.vaccine?.text ?? (p.lot || p.expiry ? "Not saved. Fix the lot number and expiry first." : (p.arm?.text ?? p.reason?.text ?? (p.when ? "Not saved. Check the date." : undefined)))
  // A vaccine that was already given is said at once. Everything else waits for the button.
  return { ...entry, warning: entry.tried || p.vaccine?.now ? first : undefined }
}
export const vaccineCode = (v: Coded) => (codeOf(v) ? `CVX ${codeOf(v)}` : "")

export interface Goal { id: string; text: string; /** How it is going: "3 of 5 days last week" */ detail?: string; due?: string; /** Where it started, where it is and where it should get to. */ progress?: { from: number; now: number; to: number }; met?: boolean }
export type NewGoal = Pick<Goal, "text" | "detail" | "due">
export const goalPart = ({ progress: p }: Goal) => (p ? Math.round(Math.max(0, Math.min(1, p.to === p.from ? 1 : (p.now - p.from) / (p.to - p.from))) * 100) : null)
export const useGoalEntry = (goals: Goal[], onAdd: (goal: NewGoal, options: SaveOptions) => SaveResult | Promise<SaveResult>) => useEntry({
  empty: { text: "", detail: "", due: "", agreed: false }, nameOf: (d) => d.text.trim(),
  check: (d): Issues<{ text: 1; agreed: 1 }> => ({ text: !d.text.trim() ? { text: "Write the goal" } : goals.some((g) => sameName(g.text, d.text)) ? { text: "Already on this list", now: true } : undefined, agreed: d.agreed ? undefined : { text: "Agree it with the patient first" } }),
  save: (d, options) => onAdd({ text: d.text.trim(), detail: d.detail.trim() || "No measure yet", due: d.due.trim() ? `By ${d.due.trim().replace(/^by /i, "")}` : "No date yet" }, options),
})

export interface CareTask { id: string; text: string; /** Nobody can tick a task that nobody owns. */ owner?: string; /** "By 28 Dec" */ due?: string; done?: boolean; overdue?: boolean }
export interface CareProblem { id: string; name: string; /** "Aim: below 130/80" */ aim?: string; tasks: CareTask[] }
export const taskDetail = (t: CareTask) => (t.owner && t.due ? `${t.owner}, ${t.due.replace(/^(By|Until|Done|Today)/, (w) => w.toLowerCase())}` : (t.owner ?? t.due ?? ""))
export const unowned = (problems: CareProblem[]) => { const n = problems.reduce((sum, p) => sum + p.tasks.filter((t) => !t.owner).length, 0); return n ? `${n} ${n === 1 ? "task has" : "tasks have"} no owner` : null }

export interface ConsentItem { id: string; name: string; status: "agreed" | "declined" | "withdrawn" | "undecided"; /** "Agreed 3 Feb 2026, version 2" */ detail: string }
export interface ConsentWording { version: string; paragraphs: string[] }
export interface ConsentAnswer { agree: boolean; /** Typed by the person, only when they agree. */ signedName?: string; /** The exact words they read. */ wording: ConsentWording }
type Done = { ok: true } | { error: string }
export interface ConsentOptions { items: ConsentItem[]; defaultItem?: string; /** The name of the person who is signed in. */ signer: string; onAnswer: (item: ConsentItem, answer: ConsentAnswer, options: SaveOptions) => Done | Promise<Done>; onWithdraw: (item: ConsentItem, options: SaveOptions) => Done | Promise<Done> }

export function useConsent({ items, defaultItem, signer, onAnswer, onWithdraw }: ConsentOptions) {
  const [id, setId] = React.useState<string | null>(defaultItem ?? null), [read, setRead] = React.useState(false), [agree, setAgree] = React.useState<boolean | null>(null), [name, setName] = React.useState(""), [message, setMessage] = React.useState<string | null>(null), [error, setError] = React.useState<string | null>(null)
  const key = React.useRef<string | null>(null), running = React.useRef(false), item = items.find((i) => i.id === id) ?? null, matches = sameName(name, signer), reset = () => { setRead(false); setAgree(null); setName(""); setError(null); setMessage(null); key.current = null }
  const run = async (work: (o: SaveOptions) => Done | Promise<Done>, said: string) => {
    if (running.current) return
    running.current = true; setError(null)
    let result: Done
    try { result = await work({ idempotencyKey: (key.current ??= newKey()) }) } catch { result = { error: "Check your connection and try again." } }
    running.current = false
    if ("error" in result) return setError(result.error)
    reset(); setId(null); setMessage(said)
  }
  return {
    item, read, agree, name, message, error, nameError: name.trim() && !matches ? "Must match the name you signed in with" : undefined,
    question: read ? "Do you agree?" : "Read to the end to answer", ready: read && agree !== null && (!agree || matches),
    open: (to: string) => { reset(); setId(to) }, finishReading: () => setRead(true), choose: (yes: boolean) => { key.current = null; setAgree(yes) }, sign: (v: string) => { key.current = null; setName(v) },
    /** Only ever from a person's own press, like every other step here. */
    save: (wording: ConsentWording) => { if (item && read && agree !== null && (!agree || matches)) return run((o) => onAnswer(item, { agree, signedName: agree ? name.trim() : undefined, wording }, o), `You ${agree ? "agreed to" : "said no to"} ${item.name.toLowerCase()}. Saved with the exact wording you read.`) },
    withdraw: (from: ConsentItem) => { key.current = null; return run((o) => onWithdraw(from, o), `You withdrew your consent for ${from.name.toLowerCase()}. It stops now.`) },
  }
}
