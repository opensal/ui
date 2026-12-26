// Teeth: numbers, names, shapes and what was found on each one. Plain data and drawing, shared by the web and React Native.
import * as React from "react"

import type { SaveOptions } from "../clinical"
import { newKey } from "../blocks/use-entry"

/** 1 to 32, starting at the upper right wisdom tooth. It is how a tooth is stored, whichever numbers a clinic shows. */
export type Tooth = number
/** "universal" shows 1 to 32. "fdi" shows the two-digit numbers most countries use. */
export type Numbering = "universal" | "fdi"
export type Surface = "mesial" | "distal" | "occlusal" | "buccal" | "lingual"
export type Mark = "decay" | "filling"
export interface ToothFinding { surfaces?: Partial<Record<Surface, Mark>>; crown?: boolean; rootCanal?: boolean; missing?: boolean; note?: string }
export type Teeth = Record<Tooth, ToothFinding>

export const UPPER: Tooth[] = Array.from({ length: 16 }, (_, i) => i + 1)
export const LOWER: Tooth[] = Array.from({ length: 16 }, (_, i) => 32 - i)
export const SURFACES: Surface[] = ["mesial", "occlusal", "distal", "buccal", "lingual"]
export const MARKS: { value: Mark | "clear"; label: string }[] = [{ value: "decay", label: "Decay" }, { value: "filling", label: "Filling" }, { value: "clear", label: "Clear" }]
export const WHOLE = [{ key: "crown", label: "Crown" }, { key: "rootCanal", label: "Root canal" }, { key: "missing", label: "Missing" }] as const
export const isUpper = (n: Tooth) => n <= 16
/** 1 is a front tooth, 8 is a wisdom tooth. */
const place = (n: Tooth) => (n <= 8 ? 9 - n : n <= 16 ? n - 8 : n <= 24 ? 25 - n : n - 24)
const onRight = (n: Tooth) => n <= 8 || n > 24
export const toothNumber = (n: Tooth, numbering: Numbering) => (numbering === "universal" ? String(n) : `${n <= 8 ? 1 : n <= 16 ? 2 : n <= 24 ? 3 : 4}${place(n)}`)
const NAMES = ["central incisor", "lateral incisor", "canine", "first premolar", "second premolar", "first molar", "second molar", "wisdom tooth"]
export const toothName = (n: Tooth) => `${isUpper(n) ? "Upper" : "Lower"} ${onRight(n) ? "right" : "left"} ${NAMES[place(n) - 1]}`
/** Plain words a patient knows too. Front teeth have an edge and a lip side. */
export const surfaceName = (n: Tooth, s: Surface) => ({ mesial: "Front side", distal: "Back side", occlusal: place(n) <= 3 ? "Biting edge" : "Biting", buccal: place(n) <= 3 ? "Lip side" : "Cheek side", lingual: "Tongue side" })[s]
export function findingText(n: Tooth, f?: ToothFinding) {
  const whole = WHOLE.filter((w) => f?.[w.key]).map((w) => w.label.toLowerCase()), parts = SURFACES.filter((s) => f?.surfaces?.[s]).map((s) => `${f?.surfaces?.[s]}, ${surfaceName(n, s).toLowerCase()}`)
  return [...whole, ...parts].join(", ") || "no findings"
}

/** The five faces of the square, in a 40 by 40 box. */
export const FACES = {
  top: "M4.700 4.700Q6.500 3 9 3H31Q33.500 3 35.300 4.700L27 13H13z", right: "M35.300 4.700Q37 6.500 37 9V31Q37 33.500 35.300 35.300L27 27V13z",
  bottom: "M4.700 35.300Q6.500 37 9 37H31Q33.500 37 35.300 35.300L27 27H13z", left: "M4.700 4.700Q3 6.500 3 9V31Q3 33.500 4.700 35.300L13 27V13z", center: "M13 13h14v14H13z",
}
export type Face = keyof typeof FACES
export const FACE_ORDER: Face[] = ["top", "right", "bottom", "left", "center"]
const LINES: Record<Face, string> = { top: "M14 10l4-5M19 12l5-7M25 11l3-5", right: "M29 19l5-6M29 24l6-7M31 28l4-5", bottom: "M12 34l4-6M18 35l5-7M25 34l3-4", left: "M6 18l4-5M6 24l6-7M7 29l5-6", center: "M16 22l6-6M18 25l7-7" }
/** Which surface each face of the square is. The square is drawn the way you look into the mouth. */
export function faceSurface(n: Tooth): Record<Face, Surface> {
  const up = isUpper(n), right = onRight(n)
  return { top: up ? "buccal" : "lingual", bottom: up ? "lingual" : "buccal", left: right ? "distal" : "mesial", right: right ? "mesial" : "distal", center: "occlusal" }
}
/** Decay has lines as well as a color, so it never depends on color alone. */
export function faceMarks(n: Tooth, f?: ToothFinding) {
  const at = faceSurface(n), found = (face: Face) => f?.surfaces?.[at[face]]
  return { found, lines: FACE_ORDER.filter((face) => found(face) === "decay").map((face) => LINES[face]).join("") }
}

const WIDTH = { upper: [50, 42, 46, 46, 46, 60, 58, 54], lower: [38, 40, 46, 46, 48, 64, 62, 56] }
/** The side view of a tooth in a box 96 tall, root up. Lower teeth are drawn upside down. */
export function toothShape(n: Tooth) {
  const k = place(n), w = WIDTH[isUpper(n) ? "upper" : "lower"][k - 1], c = w / 2, h = (w * (k > 5 ? 0.82 : k > 3 ? 0.72 : k === 3 ? 0.72 : 0.76)) / 2, l = c - h, r = c + h, neck = h * 0.8, f = (x: number) => x.toFixed(1)
  const root1 = (a: number, b: number, tx: number, ty: number) => `M${f(a)} 54C${f(a + (tx - a) * 0.25)} 36 ${f(tx - 3)} 20 ${f(tx - 1.5)} ${ty}Q${f(tx)} ${ty - 4} ${f(tx + 1.5)} ${ty}C${f(tx + 3)} 20 ${f(b + (tx - b) * 0.25)} 36 ${f(b)} 54Z`
  if (k > 5) return {
    width: w, root: root1(c - neck, c + 1, c - h * 0.72, 12) + root1(c - 1, c + neck, c + h * 0.72, 12) + (isUpper(n) && k < 8 ? root1(c - neck * 0.4, c + neck * 0.4, c, 8) : ""),
    canal: `M${f(c - h * 0.42)} 58Q${f(c - h * 0.55)} 36 ${f(c - h * 0.68)} 17M${f(c + h * 0.42)} 58Q${f(c + h * 0.55)} 36 ${f(c + h * 0.68)} 17`,
    crown: `M${f(c - neck)} 52C${f(l - 2)} 60 ${f(l - 1)} 76 ${f(l + 3)} 86Q${f(l + h * 0.4)} 93 ${f(l + h * 0.66)} 87Q${f(c)} 82 ${f(r - h * 0.66)} 87Q${f(r - h * 0.4)} 93 ${f(r - 3)} 86C${f(r + 1)} 76 ${f(r + 2)} 60 ${f(c + neck)} 52Q${f(c)} 46 ${f(c - neck)} 52Z`,
  }
  const start = `M${f(c - neck)} 52C${f(l - 1)} 60 ${f(l)} 76 `, end = `C${f(r)} 76 ${f(r + 1)} 60 ${f(c + neck)} 52Q${f(c)} 45 ${f(c - neck)} 52Z`
  const bite = k === 3 ? `${f(l + 3)} 82L${f(c)} 93L${f(r - 3)} 82` : k > 3 ? `${f(l + 2)} 84Q${f(c - h * 0.5)} 93 ${f(c)} 86Q${f(c + h * 0.5)} 93 ${f(r - 2)} 84` : `${f(l + 1)} 86Q${f(l + 1)} 90 ${f(l + 4)} 90H${f(r - 4)}Q${f(r - 1)} 90 ${f(r - 1)} 86`
  return { width: w, root: root1(c - neck, c + neck, c + (k === 3 ? 1 : 0), k === 3 ? 4 : k > 3 ? 12 : 14), canal: `M${f(c)} 58V18`, crown: start + bite + end }
}

type Saved = { ok: true } | { error: string }
export interface TeethOptions {
  /** What is on the record. */
  teeth: Teeth
  defaultTooth?: Tooth
  defaultNumbering?: Numbering
  /** Findings somebody started and didn't save, to carry on with. */
  defaultDrafts?: Teeth
  onSave: (tooth: Tooth, finding: ToothFinding, options: SaveOptions) => Saved | Promise<Saved>
}
/** One place for the chart and the panel beside it. What isn't saved stays with its tooth, and always says so. */
export function useTeeth({ teeth, defaultTooth = 1, defaultNumbering = "universal", defaultDrafts = {}, onSave }: TeethOptions) {
  const [selected, select] = React.useState(defaultTooth), [numbering, setNumbering] = React.useState(defaultNumbering), [drafts, setDrafts] = React.useState(defaultDrafts), [mark, setMark] = React.useState<Mark | "clear">("decay")
  const [message, setMessage] = React.useState<{ tooth: Tooth; error?: string } | null>(null), keys = React.useRef<Record<Tooth, string>>({}), running = React.useRef(false)
  const of = (n: Tooth): ToothFinding => drafts[n] ?? teeth[n] ?? {}, now = of(selected)
  const change = (part: Partial<ToothFinding>) => { delete keys.current[selected]; setMessage(null); setDrafts((d) => ({ ...d, [selected]: { ...(d[selected] ?? teeth[selected] ?? {}), ...part } })) }
  const setSurface = (s: Surface) => { const { [s]: was, ...rest } = now.surfaces ?? {}; change({ surfaces: mark === "clear" || was === mark ? rest : { ...rest, [s]: mark } }) }
  const save = async () => {
    if (running.current || !drafts[selected]) return
    const n = selected, draft = drafts[n]
    running.current = true
    let result: Saved
    try { result = await onSave(n, draft, { idempotencyKey: (keys.current[n] ??= newKey()) }) } catch { result = { error: "Check your connection and try again." } }
    running.current = false
    if ("error" in result) return setMessage({ tooth: n, error: result.error })
    // Something typed while it was saving is still a draft.
    delete keys.current[n]; setDrafts((d) => { if (d[n] !== draft) return d; const { [n]: _, ...rest } = d; return rest }); setMessage({ tooth: n })
  }
  return { selected, select, numbering, setNumbering, mark, setMark, of, now, unsaved: (n: Tooth) => n in drafts, change, setSurface, save, message: message?.tooth === selected ? message : null, number: (n: Tooth) => toothNumber(n, numbering) }
}
export type TeethState = ReturnType<typeof useTeeth>

export interface GumDepth { tooth: Tooth; /** Three spots, in millimeters. Null means not measured. */ depths: [number | null, number | null, number | null]; bleeding?: boolean }
export interface TreatmentStep { id: string; /** "Today", "Visit 2" */ when: string; tooth?: Tooth; /** In place of a tooth: "Lower left" */ area?: string; treatment: string; /** What the patient said. Never filled in for them. */ answer: "agreed" | "waiting" | "declined" | "not_booked" }
export const ANSWER = { agreed: { kind: "normal", label: "Agreed" }, waiting: { kind: "pending", label: "Waiting for patient" }, declined: { kind: "stale", label: "Patient said no" }, not_booked: { kind: "draft", label: "Not booked" } } as const
