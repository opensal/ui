// Intake forms: what the three editors change, and how a patient's answers move through them. No drawing here.
import { AllergyIcon, CapsuleIcon, InfoIcon, ProblemListIcon, UserIcon, type IconShape } from "../icons"
import { CameraIcon } from "../app-icons"
import { CheckSquareIcon, DateIcon, NumberIcon, ParagraphIcon, RadioButtonIcon, SignatureIcon, StarIcon } from "../main-icons"
import type { Hue } from "./hue"

export type QuestionKind = "one" | "many" | "text" | "rate" | "date" | "number" | "file" | "sign"
export const KIND_NAMES: Record<QuestionKind, string> = { one: "Pick one", many: "Pick many", text: "Write", rate: "Rate it", date: "Date", number: "Number", file: "Photo or card", sign: "Signature" }
export type FormQuestion = { id: string; text: string; kind: QuestionKind; required?: boolean; options: string[]; /** Where the answer goes in the chart. */ goesTo: string }
/** What can be added, in the order of the side bar. */
export const PALETTE: { group: string; items: { icon: IconShape; label: string; kind: QuestionKind; options?: string[]; text?: string; goesTo?: string }[] }[] = [
  { group: "Ask", items: [{ icon: RadioButtonIcon, label: "Pick one", kind: "one" }, { icon: CheckSquareIcon, label: "Pick many", kind: "many" }, { icon: ParagraphIcon, label: "Write", kind: "text" }, { icon: StarIcon, label: "Rate it", kind: "rate" }, { icon: DateIcon, label: "Date", kind: "date" }, { icon: NumberIcon, label: "Number", kind: "number" }] },
  { group: "Health", items: [{ icon: CapsuleIcon, label: "Medicines", kind: "text", text: "What do you take?", goesTo: "Medicines" }, { icon: AllergyIcon, label: "Allergies", kind: "many", text: "What has made you ill before?", goesTo: "Allergies" }, { icon: UserIcon, label: "Where it hurts", kind: "text", text: "Where does it hurt?", goesTo: "Reason for visit" }, { icon: ProblemListIcon, label: "Conditions", kind: "many", text: "What has a doctor told you that you have?", goesTo: "Problems" }] },
  { group: "More", items: [{ icon: CameraIcon, label: "Photo or card", kind: "file" }, { icon: SignatureIcon, label: "Signature", kind: "sign" }, { icon: InfoIcon, label: "A few words", kind: "text" }] },
]
type PaletteItem = (typeof PALETTE)[number]["items"][number]
const nextId = (all: { id: string }[]) => { let n = all.length + 1; while (all.some((q) => q.id === `q${n}`)) n++; return `q${n}` }

/** Puts a new question after the open one. Gives back the list and which one to open. */
export function addQuestion(all: FormQuestion[], after: string | undefined, item: PaletteItem) {
  const id = nextId(all), at = all.findIndex((q) => q.id === after), pick = item.kind === "one" || item.kind === "many"
  const next = [...all]; next.splice(at < 0 ? all.length : at + 1, 0, { id, text: item.text ?? "New question", kind: item.kind, options: item.options ?? (pick ? ["First answer", "Second answer"] : []), goesTo: item.goesTo ?? "the form only" })
  return { questions: next, open: id }
}
export function copyQuestion<Q extends { id: string }>(all: Q[], id: string) {
  const at = all.findIndex((q) => q.id === id), copy = nextId(all), next = [...all]
  if (at >= 0) next.splice(at + 1, 0, { ...all[at], id: copy })
  return { questions: next, open: at < 0 ? id : copy }
}
/** A form keeps at least one question. */
export function removeQuestion<Q extends { id: string }>(all: Q[], id: string) {
  if (all.length < 2) return { questions: all, open: id }
  const at = all.findIndex((q) => q.id === id)
  return { questions: all.filter((q) => q.id !== id), open: all[at > 0 ? at - 1 : 1].id }
}
export function moveQuestion<Q extends { id: string }>(all: Q[], id: string, by: 1 | -1) {
  const at = all.findIndex((q) => q.id === id), to = at + by
  if (at < 0 || to < 0 || to >= all.length) return all
  const next = [...all];[next[at], next[to]] = [next[to], next[at]]
  return next
}
export const changeQuestion = <Q extends { id: string }>(all: Q[], id: string, change: Partial<Q>) => all.map((q) => (q.id === id ? { ...q, ...change } : q))

/** One question on the map of a form. */
export type PathStep = {
  id: string
  icon: IconShape
  question: string
  /** Where it sits on the map. A card is 276 wide. */
  at: readonly [number, number]
  answers: { id: string; label: string; /** Leave it out on the last step. */ to?: string }[]
  /** Goes on without an answer. */
  next?: string
  /** Tells a person at once. It isn't a question. */
  urgent?: string
}
export const CARD = 276
const HEAD = 62, ROW = 44
/** Every line between the cards, and how much room the map takes. */
export function pathFigure(steps: PathStep[]) {
  const bottom = (s: PathStep) => s.at[1] + (s.urgent ? 118 : HEAD + s.answers.length * ROW + 6), find = (id?: string) => steps.find((s) => s.id === id)
  const links = steps.flatMap((s) => [...s.answers.map((a, i) => ({ from: s, key: `${s.id}:${a.id}`, to: find(a.to), y: s.at[1] + HEAD + i * ROW + ROW / 2 })), ...(s.next ? [{ from: s, key: `${s.id}:`, to: find(s.next), y: bottom(s) }] : [])]).flatMap(({ from, key, to, y }) => {
    if (!to) return []
    const middle = to.at[0] + CARD / 2
    if (key.endsWith(":")) return [{ key, d: `M${from.at[0] + CARD / 2} ${y}${from.at[0] === to.at[0] ? `V${to.at[1]}` : `C${from.at[0] + CARD / 2} ${y + 60} ${middle} ${to.at[1] - 60} ${middle} ${to.at[1]}`}` }]
    const x = from.at[0] + CARD
    // Past a whole column and up: come in from below, so the line doesn't cross the cards between.
    if (to.at[0] - x > CARD && y > bottom(to)) return [{ key, d: `M${x} ${y}C${x + (middle - x) * 0.557} ${y} ${middle} ${y + 20} ${middle} ${bottom(to)}` }]
    const m = (x + to.at[0]) / 2, end = to.at[1] + 34
    return [{ key, d: `M${x} ${y}C${m} ${y} ${m} ${end} ${to.at[0]} ${end}` }]
  })
  return { links, width: Math.max(...steps.map((s) => s.at[0] + CARD)) + 44, height: Math.max(...steps.map(bottom)) + 40 }
}
/** Follows the answers from the first question. Stops where one is missing. */
export function walkPath(steps: PathStep[], picks: Record<string, string | undefined>) {
  const on: string[] = [], links: string[] = []
  let now: PathStep | undefined = steps[0], ended = false
  while (now && !on.includes(now.id)) {
    const step: PathStep = now, answer = step.answers.find((a) => a.id === picks[step.id]), to = answer ? answer.to : step.next
    on.push(step.id)
    // The last step has nowhere to go, whatever is pressed on it.
    if (!to) { ended = answer ? true : step.answers.every((a) => !a.to); break }
    links.push(`${step.id}:${answer?.id ?? ""}`); now = steps.find((s) => s.id === to)
  }
  const questions = on.filter((id) => !steps.find((s) => s.id === id)?.urgent).length
  return { on, links, ended, questions, minutes: Math.max(1, Math.ceil(questions / 3)), urgent: on.some((id) => steps.find((s) => s.id === id)?.urgent) }
}

/** A question whose answer has a place in the chart. */
export type ChartQuestion = {
  id: string
  group: string
  icon: IconShape
  /** For the list at the side. */
  short: string
  text: string
  help: string
  hue: Hue
  kind: "medicines" | "allergies" | "body" | "other"
  /** An answer a patient might give. */
  example: string
  /** The part of the chart it fills. Leave it out when it stays on the form. */
  goesTo?: string
  /** What the example looks like once it is there. */
  becomes?: string
  /** A health answer always waits for a clinician. Nobody can turn that off. */
  health?: boolean
  checkFirst?: boolean
  required?: boolean
  showIf: string
}
export const waits = (q: ChartQuestion) => !!q.health || !!q.checkFirst
export const fillsChart = (all: ChartQuestion[]) => `${all.filter((q) => q.goesTo).length} of ${all.length} fill the chart`

/** A question as the patient meets it. */
export type FillQuestion = { id: string; text: string; hint?: string; kind: "text" | "one" | "many"; options?: string[]; /** The answer that clears the others, such as "None of these". */ none?: string; required?: boolean }
export type FillAnswers = Record<string, string | string[] | undefined>
export const pickMany = (now: string[], option: string, none?: string) => (now.includes(option) ? now.filter((o) => o !== option) : option === none ? [option] : [...now.filter((o) => o !== none), option])
export const unanswered = (all: FillQuestion[], answers: FillAnswers) => all.filter((q) => q.required && !answers[q.id]?.length)

export const PAIN_WORDS = ["No pain", "Hardly there", "Mild", "Mild", "It bothers me", "It bothers me", "Hard to ignore", "Bad", "Very bad", "Almost the worst", "The worst ever"]
/** Places to press on the drawing of a body, which is 260 by 510. Left and right are the patient's own. */
export const BODY_SPOTS: { id: string; label: string; at: readonly [number, number] }[] = [
  { id: "head", label: "Head", at: [130, 46] }, { id: "chest", label: "Chest", at: [130, 150] }, { id: "right-shoulder", label: "Right shoulder", at: [90, 112] }, { id: "left-shoulder", label: "Left shoulder", at: [170, 112] }, { id: "belly", label: "Belly", at: [130, 222] },
  { id: "right-arm", label: "Right arm", at: [66, 214] }, { id: "left-arm", label: "Left arm", at: [194, 214] }, { id: "right-knee", label: "Right knee", at: [108, 382] }, { id: "left-knee", label: "Left knee", at: [152, 382] },
]
