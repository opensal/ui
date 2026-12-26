"use client"

import * as React from "react"

import { EyeIcon } from "../../shared/icons"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { VisitCard, type VisitCardProps } from "./visit"

/** Places are on a drawing 300 wide and 216 tall, seen from the front. The inside of the womb is between 112 and 188. */
type Fibroid = { x: number; y: number; r: number; /** Where its number goes. */ label: [number, number] }
type WombMapProps = Omit<React.ComponentProps<"svg">, "children"> & { fibroids?: Fibroid[]; /** Numbers the lining, after the fibroids. */ lining?: [number, number]; /** What it shows, in words: "One fibroid on her left side, pushing into the inside" */ where: string }
const TUBES = "M88 56C66 38 44 42 36 64M212 56C234 38 256 42 264 64"

/** The womb from the front, with what was found numbered. A plain drawing, never the scan. */
function WombMap({ fibroids = [], lining, where, ...props }: WombMapProps) {
  const numbers = [...fibroids.map((f) => f.label), ...(lining ? [lining] : [])]
  return (
    <svg width="380" height="274" viewBox="0 0 300 216" role="img" aria-label={`Womb from the front. ${where}.`} {...props}>
      <path d={TUBES} fill="none" strokeWidth={12} strokeLinecap="round" className="stroke-input" /><path d={TUBES} fill="none" strokeWidth={9} strokeLinecap="round" className="stroke-background" />
      {[34, 266].map((x) => <path key={x} d={`M${x - 18} 86a18 12 0 1 0 36 0a18 12 0 1 0 -36 0z`} strokeWidth={1.5} className="fill-background stroke-input" />)}
      <path d="M86 54C104 38 196 38 214 54C224 76 206 120 184 148C176 160 174 178 174 206H126C126 178 124 160 116 148C94 120 76 76 86 54Z" strokeWidth={1.5} strokeLinejoin="round" className="fill-background stroke-input" />
      <path d="M112 68C130 76 170 76 188 68C178 98 162 128 154 148V206H146V148C138 128 122 98 112 68Z" strokeWidth={1.5} strokeLinejoin="round" className="fill-accent stroke-accent-foreground" />
      {fibroids.map((f) => <React.Fragment key={`${f.x} ${f.y}`}><circle cx={f.x} cy={f.y} r={f.r} strokeWidth={1.75} className="fill-status-high-surface stroke-status-high" /><path d={`M${f.x - 9} ${f.y - 5}l5-6M${f.x - 7} ${f.y + 4}l12-14M${f.x - 1} ${f.y + 10}l10-12`} transform={f.r === 17 ? undefined : `translate(${f.x} ${f.y}) scale(${f.r / 17}) translate(${-f.x} ${-f.y})`} strokeWidth={1.25} className="stroke-status-high" /></React.Fragment>)}
      {numbers.map(([x, y], i) => <React.Fragment key={i}><circle cx={x} cy={y} r="10" className="fill-primary" /><text x={x} y={y + 4.5} fontSize={13} fontWeight={600} textAnchor="middle" className="fill-primary-foreground">{i + 1}</text></React.Fragment>)}
      <text x="16" y="124" className="fill-muted-foreground text-[10.3px] @max-md:text-[14px]">Her right</text><text x="284" y="124" textAnchor="end" className="fill-muted-foreground text-[10.3px] @max-md:text-[14px]">Her left</text>
    </svg>
  )
}

type Finding = { id: string; name: string; detail?: string; /** The same number as on the drawing. */ number?: number }
type UltrasoundProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; /** A drawing, such as a WombMap. */ picture?: React.ReactNode; /** As the person who scanned wrote them down. */ findings: Finding[]; /** "Dr. Sample, 10:20 AM" */ measuredBy: string; onOpenScan?: () => unknown }
/** What the scan found, in words, beside a drawing. */
function Ultrasound({ title = "Ultrasound today", picture, findings, measuredBy, onOpenScan, ...props }: UltrasoundProps) {
  return (
    <VisitCard title={title} action={onOpenScan && <Button variant="secondary" onClick={onOpenScan}><Icon icon={EyeIcon} />Open the scan</Button>} {...props}>
      <div className="flex flex-wrap items-center gap-x-14 gap-y-4 @5xl:pl-5 [&>svg]:h-auto [&>svg]:max-w-full">
        {picture}
        <ul className="flex flex-col gap-3.5">{findings.map((f) => <li key={f.id} className="flex items-start gap-2.5">{f.number !== undefined && <span className="size-5 shrink-0 rounded-full bg-primary text-center text-[13px]/5 font-semibold text-primary-foreground">{f.number}</span>}<span><b className="font-semibold">{f.name}</b>{f.detail && <><br /><span className="text-muted-foreground">{f.detail}</span></>}</span></li>)}</ul>
      </div>
      <p className="border-t border-border pt-3 text-[13px]/4.5 text-muted-foreground">{picture ? "A plain drawing, not her scan. " : ""}Measured by {measuredBy}</p>
    </VisitCard>
  )
}

export { Ultrasound, WombMap, type Fibroid, type Finding, type UltrasoundProps, type WombMapProps }
