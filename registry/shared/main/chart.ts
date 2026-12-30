// What the three patient charts show. Your app fills it in from the record.
import type { IconShape } from "../icons"
import type { StatusKind } from "../status"
import type { Hue } from "./hue"

/** Something known about them now, for the side of a story. */
export type ChartNow = { id: string; icon: IconShape; hue: Hue; name: string; detail: string; status?: { kind: StatusKind; label?: string } }

/** Who the chart is about, shown at the top of every one. */
export type ChartPerson = {
  name: string
  initials: string
  /** "58 years, born 14 Mar 1968". */
  about: string
  /** "58 years", for a phone. */
  age: string
  record: string
  /** What must never be missed, such as "Allergic to penicillin". It stays in view on a phone. */
  warning?: string
}
/** Something the patient wrote that isn't what the chart says. */
export type ChartDifference = { id: string; kind: string; theirs: string; chart: string; /** Leave it out until a person has chosen. */ choice?: "theirs" | "chart" }
export type ChartMeasure = { id: string; label: string; icon: IconShape; hue: Hue; value: string; unit?: string; status?: { kind: StatusKind; label?: string }; trend?: number[]; /** When each value was taken: "Mon". With them, each one can be read. */ trendLabels?: string[] }
export type ChartEventKind = "visit" | "result" | "money" | "message"
export type ChartEvent = { id: string; kind: ChartEventKind; title: string; detail: string; when: string }
export type ChartContact = { id: string; icon: IconShape; name: string; detail: string }
export type ChartFact = { icon: IconShape; name: string; detail?: string; /** For an allergy. */ alert?: boolean }

export const EVENT_VIEWS = [{ value: "all", label: "All" }, { value: "visit", label: "Visits" }, { value: "result", label: "Results" }, { value: "money", label: "Money" }] as const
export type EventView = (typeof EVENT_VIEWS)[number]["value"]
export const eventsIn = (events: ChartEvent[], view: EventView) => (view === "all" ? events : events.filter((e) => e.kind === view))
export const leftToCheck = (differences: ChartDifference[]) => { const n = differences.filter((d) => !d.choice).length; return n ? `${n} to check` : "All checked" }

/** One moment in the story of a patient. `at` is a year with its fraction, such as 2026.5 for the end of June. */
export type StoryMoment = { id: string; at: number; icon: IconShape; /** Drawn in the critical color. */ critical?: boolean; when: string; title: string; text: string; numbers: { value: string; label: string }[]; /** On a phone's list, beside the title. */ value?: string }
export type StoryLine = { id: string; label: string; unit: string; /** On a phone, such as "HbA1c, %". */ short?: string; ink: "teal" | "violet"; points: { at: number; value: number }[]; /** The ends of the scale. Without them the line fills its row. */ low?: number; high?: number }
export type StoryMedicine = { id: string; name: string; from: number; /** Leave it out while they still take it. */ to?: number }
/** A stretch of time to look at, with the bands drawn behind it. */
export type StoryPeriod = { id: string; label: string; from: number; to: number; bands: { label: string; from: number; to: number }[] }

const LEFT = 150, inside = (p: StoryPeriod, at: number) => at >= p.from && at <= p.to
/** Where everything sits on the time axis, on a canvas as wide as you say. */
export function storyFigure(period: StoryPeriod, moments: StoryMoment[], lines: StoryLine[], medicines: StoryMedicine[], width = 1200) {
  // The end is a little inside the edge, so the newest value has room.
  const x = (at: number) => LEFT + ((at - period.from) * (width - 10 - LEFT)) / ((period.to - period.from) * (1 + 1 / 150)), below = lines.length > 1 ? 88 + 98 * lines.length : lines.length ? 198 : 112
  const taken = medicines.filter((m) => m.from < period.to && (m.to ?? period.to) > period.from)
  return {
    width, height: below + taken.length * 21 + 11,
    bands: period.bands.map((b) => ({ label: b.label, x: x(b.from) + 3, width: x(b.to) - x(b.from) - 6 })),
    moments: moments.filter((m) => inside(period, m.at)).map((m) => ({ id: m.id, left: `${Math.round((x(m.at) / width) * 10000) / 100}%` })),
    lines: lines.map((line, i) => {
      const top = 112 + 98 * i, tall = i ? 50 : 62, points = line.points.filter((p) => inside(period, p.at)), values = points.map((p) => p.value), low = line.low ?? Math.min(...values), high = line.high ?? Math.max(...values)
      return { ...line, labelAt: top + (i ? 18 : 24), points: points.map((p) => ({ at: p.at, value: p.value, x: x(p.at), y: top + tall - ((p.value - low) / (high - low || 1)) * tall })) }
    }),
    medicineLabelAt: below + 16,
    medicines: taken.map((m, i) => { const from = x(Math.max(m.from, period.from)); return { id: m.id, name: m.name, y: below + i * 21, x: from, width: x(Math.min(m.to ?? period.to, period.to)) - from } }),
  }
}

/** One part of the body, with what is known about it. `at` is where it sits on the drawing, which is 260 by 510. */
export type BodyArea = {
  id: string
  name: string
  /** The heading once it is open, if it says more than the name. */
  title?: string
  icon: IconShape
  hue: Hue
  at: readonly [number, number]
  /** For a place you only see from behind. */
  back?: boolean
  summary: string
  status?: { kind: StatusKind; label?: string }
  since: string
  text: string
  measure: { label: string; note?: string; value: string; values: number[]; /** When each one was taken: "Mar". */ labels?: string[]; /** A goal or a limit, drawn as a dashed line. */ line?: number }
  medicines: { name: string; dose: string }[]
  lately: { when: string; what: string }[]
  /** What to think about before you change anything. Written by your clinic's rules, not by this screen. */
  watch: string
}
/** The line of a body area, on a canvas 230 by 76. */
export function areaFigure({ values, line }: BodyArea["measure"]) {
  const all = line === undefined ? values : [line, ...values], low = Math.min(...all), high = Math.max(...all), y = (v: number) => 66 - ((v - low) / (high - low || 1)) * 56
  return { points: values.map((v, i) => [8 + (values.length > 1 ? (i * 214) / (values.length - 1) : 214), y(v)] as const), line: line === undefined ? undefined : y(line) }
}
