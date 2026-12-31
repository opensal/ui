"use client"

import * as React from "react"

import { FACE_ORDER, FACES, faceMarks, faceSurface, findingText, isUpper, LOWER, MARKS, surfaceName, SURFACES, toothName, toothShape, UPPER, useTeeth, WHOLE, type TeethState, type Tooth } from "../../shared/specialty/teeth"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Field, FieldLabel, Input } from "../ui/field"
import { Segmented } from "../ui/segmented"
import { VisitCard, type VisitCardProps } from "./visit"

const FILL = { decay: "fill-status-high-surface", filling: "fill-accent-foreground" }

/** The square of five surfaces. Pass `onFace` to make it something to press. */
function ToothSquare({ tooth, chart, onFace, thin, className, ...props }: React.ComponentProps<"svg"> & { tooth: Tooth; chart: TeethState; onFace?: (face: (typeof FACE_ORDER)[number]) => void; thin?: boolean }) {
  const f = chart.of(tooth), { found, lines } = faceMarks(tooth, f)
  return (
    <svg viewBox="0 0 40 40" {...props} className={cn("block shrink-0", className)}>
      <g strokeWidth={thin ? 0.4 : 1.25} strokeLinejoin="round" className={cn(f.crown && !onFace ? "stroke-accent-foreground" : "stroke-input", onFace && "cursor-pointer")}>
        {FACE_ORDER.map((face) => <path key={face} d={FACES[face]} className={FILL[found(face) as "decay"] ?? "fill-card"} onClick={onFace && (() => onFace(face))} />)}
      </g>
      {lines && <path d={lines} fill="none" strokeWidth={thin ? 0.7 : 1.25} pointerEvents="none" className="stroke-status-high" />}
    </svg>
  )
}

function ToothButton({ tooth, chart }: { tooth: Tooth; chart: TeethState }) {
  const f = chart.of(tooth), up = isUpper(tooth), shape = toothShape(tooth), w = shape.width, on = chart.selected === tooth
  const parts = [
    <svg key="side" viewBox={`0 0 ${w} 96`} aria-hidden="true" className={cn("block h-auto w-full @[824px]:h-24", f.missing && "opacity-55")}>
      <g transform={up ? undefined : "translate(0 96) scale(1 -1)"} strokeLinejoin="round">
        <path d={shape.root} strokeWidth={1.25} className="fill-background stroke-chart-quiet" />
        {f.rootCanal && !f.missing && <path d={shape.canal} fill="none" strokeWidth={2.25} strokeLinecap="round" className="stroke-accent-foreground" />}
        <path d={shape.crown} strokeWidth={f.crown ? 2.25 : 1.25} className={f.crown ? "fill-accent stroke-accent-foreground" : "fill-card stroke-input"} />
        {f.missing && <path d={`M${w / 2 - 13} 40l26 26M${w / 2 + 13} 40l-26 26`} fill="none" strokeWidth={1.75} strokeLinecap="round" className="stroke-input" />}
      </g>
    </svg>,
    <ToothSquare key="square" tooth={tooth} chart={chart} width={38} height={38} aria-hidden="true" className={cn("h-auto w-6.5 @[340px]:w-7 @[824px]:w-9.5", f.missing && "opacity-55")} />,
    <span key="number" className={cn("text-[13px]/4.5 font-semibold tabular-nums", on ? "text-accent-foreground" : f.missing && "text-muted-foreground")}>{chart.number(tooth)}</span>,
  ]
  return (
    <button type="button" aria-pressed={on} aria-label={`Tooth ${chart.number(tooth)}, ${toothName(tooth)}, ${findingText(tooth, f)}${chart.unsaved(tooth) ? ", not saved" : ""}`} onClick={() => chart.select(tooth)}
      className={cn("flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-inset py-2 @[824px]:shrink-0 outline-offset-1 hover:outline hover:outline-border-strong focus-visible:outline-2 focus-visible:outline-ring", on && "bg-accent")} style={{ width: w }}>
      {up ? parts : parts.reverse()}
    </button>
  )
}

const KEY = [
  ["Decay", <React.Fragment key="d"><rect x="1" y="1" width="16" height="16" rx="5" className="fill-status-high-surface stroke-status-high" /><path d="M4 10l6-6M6 14l8-8M11 15l4-4" strokeWidth={1.5} className="stroke-status-high" /></React.Fragment>],
  ["Filling", <rect key="f" x="1" y="1" width="16" height="16" rx="5" className="fill-accent-foreground" />],
  ["Crown", <rect key="c" x="2" y="2" width="14" height="14" rx="4" strokeWidth={2} className="fill-accent stroke-accent-foreground" />],
  ["Root canal", <path key="r" d="M5 2c0 6 1 9 2 14M13 2c0 6-1 9-2 14" strokeWidth={2} fill="none" strokeLinecap="round" className="stroke-accent-foreground" />],
  ["Missing", <path key="m" d="M4 4l10 10M14 4L4 14" strokeWidth={1.75} strokeLinecap="round" className="stroke-input" />],
] as const

/** One jaw on one line, or its right and left half on two when there is less room. */
function Arch({ label, teeth, chart }: { label: string; teeth: Tooth[]; chart: TeethState }) {
  return (
    <div role="group" aria-label={`${label} teeth`} className="flex flex-col gap-3 @[824px]:flex-row @[824px]:justify-between @[824px]:gap-0">
      {[teeth.slice(0, 8), teeth.slice(8)].map((half, i) => (
        <div key={i} className="flex flex-col gap-1 @[824px]:contents">
          <span className="text-muted-foreground @[824px]:hidden">{label}, patient’s {i ? "left" : "right"}</span>
          <div className="mx-auto flex w-full max-w-110 justify-between @[824px]:contents">{half.map((n) => <ToothButton key={n} tooth={n} chart={chart} />)}</div>
        </div>
      ))}
    </div>
  )
}

type ToothChartProps = Omit<VisitCardProps, "title" | "children"> & { chart: TeethState; title?: string }
/** All 32 teeth, as you see them when you face the patient. Press one to open it. */
function ToothChart({ chart, title = "Tooth chart", ...props }: ToothChartProps) {
  return (
    <VisitCard title={title} action={<Segmented size="default" aria-label="Tooth numbers" options={[{ value: "universal", label: "1 to 32" }, { value: "fdi", label: "Two-digit" }]} value={chart.numbering} onValueChange={chart.setNumbering} />} {...props}>
      <div className="@container"><div className="flex flex-col gap-2.5">
        <div className="hidden justify-between text-muted-foreground @[824px]:flex"><span>Patient’s right</span><span>Upper</span><span>Patient’s left</span></div>
        <Arch label="Upper" teeth={UPPER} chart={chart} />
        <div aria-hidden="true" className="my-1 h-px bg-border" />
        <Arch label="Lower" teeth={LOWER} chart={chart} />
        <div className="hidden text-center text-muted-foreground @[824px]:block">Lower</div>
      </div></div>
      <div className="border-t border-border pt-3.5"><div className="flex flex-wrap gap-x-4.5 gap-y-1.5 text-muted-foreground">{KEY.map(([label, shape]) => <span key={label} className="flex items-center gap-2"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">{shape}</svg>{label}</span>)}</div></div>
    </VisitCard>
  )
}

const WORDS = { decay: ["Decay", "text-status-high"], filling: ["Filling", "text-accent-foreground"], clear: ["Clear", "text-muted-foreground"] }
type ToothPanelProps = React.ComponentProps<typeof Card> & { chart: TeethState; onAddToPlan?: (tooth: Tooth) => unknown }
/** The tooth you picked. Pressing a surface marks it, on the drawing or in the list. */
function ToothPanel({ chart, onAddToPlan, className, ...props }: ToothPanelProps) {
  const n = chart.selected, f = chart.now, faces = faceSurface(n), unsaved = chart.unsaved(n)
  return (
    <Card aria-label="Selected tooth" {...props} className={cn("gap-3.5 px-5 pt-4.5 pb-5", className)}>
      <div className="flex items-start justify-between gap-3"><div><h2 className="text-[22px]/7 font-semibold tracking-[-0.4px]">Tooth {chart.number(n)}</h2><span className="text-muted-foreground">{toothName(n)}</span></div>{unsaved && <Status kind="draft">Unsaved</Status>}</div>
      <div className="flex flex-col gap-1.5"><span className="font-semibold">Press a surface to mark it as</span><Segmented size="default" aria-label="Mark as" options={MARKS} value={chart.mark} onValueChange={chart.setMark} /></div>
      <div className="flex items-center gap-2 @md:gap-3.5">
        {/* The list beside it does the same from the keyboard. */}
        <ToothSquare tooth={n} chart={chart} thin width={176} height={176} className="h-auto min-w-0 shrink" aria-hidden="true" onFace={(face) => chart.setSurface(faces[face])} />
        <div className="flex flex-1 shrink-0 flex-col gap-0.5">
          {SURFACES.map((s) => { const [word, ink] = WORDS[f.surfaces?.[s] ?? "clear"]; return <Button key={s} variant="ghost" size="sm" aria-label={`${surfaceName(n, s)}, ${word}`} onClick={() => chart.setSurface(s)} className="h-9 justify-between gap-2 px-2.5 font-normal"><span>{surfaceName(n, s)}</span><b className={cn("font-semibold", ink)}>{word}</b></Button> })}
        </div>
      </div>
      <div className="flex flex-col gap-1.5"><span className="font-semibold">Whole tooth</span><div className="flex flex-wrap gap-2">{WHOLE.map((w) => <Button key={w.key} variant="ghost" aria-pressed={!!f[w.key]} onClick={() => chart.change({ [w.key]: !f[w.key] })} className={cn("border-border bg-card px-3.5", f[w.key] && "border-accent-foreground bg-accent text-accent-foreground hover:bg-accent")}>{w.label}</Button>)}</div></div>
      <Field><FieldLabel>Note</FieldLabel><Input autoComplete="off" value={f.note ?? ""} onValueChange={(note) => chart.change({ note })} /></Field>
      {chart.message && (chart.message.error ? <Alert variant="destructive" title="Not saved." className="py-3">{chart.message.error}</Alert> : <Alert variant="success" className="py-3">Tooth {chart.number(n)} is saved.</Alert>)}
      <div className="mt-auto flex flex-wrap gap-2"><Button disabled={!unsaved} agentConfirm={`Saves tooth ${chart.number(n)}, ${toothName(n)}: ${findingText(n, f)}`} onClick={chart.save}>Save finding</Button>{onAddToPlan && <Button variant="secondary" onClick={() => onAddToPlan(n)}>Add to plan</Button>}</div>
    </Card>
  )
}

export { ToothChart, ToothPanel, ToothSquare, useTeeth, type ToothChartProps, type ToothPanelProps }
export type { GumDepth, Numbering, Teeth, TeethState, Tooth, ToothFinding, TreatmentStep } from "../../shared/specialty/teeth"
