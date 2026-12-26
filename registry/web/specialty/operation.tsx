"use client"

import * as React from "react"

import { PhoneIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { VisitCard, type VisitCardProps } from "./visit"

/** Places are on a drawing 196 wide and 262 tall. The navel is at 98, 150. */
type Cut = { x: number; y: number; length: number; /** Where its number goes. */ label: [number, number] }
type BellyMapProps = React.ComponentProps<"svg"> & { cuts: Cut[]; /** Where they are, in words: "one at the navel and three under the right ribs" */ where: string }
/** The belly from the front, with the planned cuts numbered. */
function BellyMap({ cuts, where, ...props }: BellyMapProps) {
  return (
    <svg width="196" height="262" viewBox="0 0 196 262" role="img" aria-label={`Belly, front view, with ${cuts.length} ${cuts.length === 1 ? "cut" : "cuts"} marked: ${where}`} {...props}>
      <path d="M26 4C28 40 35 70 39 100C42 128 39 150 31 180C25 204 23 230 23 258H173C173 230 171 204 165 180C157 150 154 128 157 100C161 70 168 40 170 4Z" strokeWidth={1.5} strokeLinejoin="round" className="fill-background stroke-input" />
      <path d="M42 86C58 78 78 60 98 34C118 60 138 78 154 86" fill="none" strokeWidth={1.5} className="stroke-border-strong" />
      <path d="M98 150v9" strokeWidth={2} strokeLinecap="round" className="stroke-input" />
      <path d="M60 244Q98 262 136 244" fill="none" strokeWidth={1.5} className="stroke-border-strong" />
      <path d={cuts.map((c) => `M${c.x} ${c.y}h${c.length}`).join("")} strokeWidth={2.5} strokeLinecap="round" className="stroke-accent-foreground" />
      {cuts.map((c, i) => <circle key={i} cx={c.label[0]} cy={c.label[1]} r="10" className="fill-primary" />)}
      {cuts.map((c, i) => <text key={i} x={c.label[0]} y={c.label[1] + 4.5} fontSize={13} fontWeight={600} textAnchor="middle" className="fill-primary-foreground">{i + 1}</text>)}
    </svg>
  )
}

type OperationCardProps = Omit<VisitCardProps, "children"> & { /** A drawing, such as a BellyMap. */ picture?: React.ReactNode; facts: { label: string; value: string }[] }
/** Which operation, who does it and how. */
function OperationCard({ picture, facts, ...props }: OperationCardProps) {
  return <VisitCard {...props}><div className="flex flex-col items-start gap-4 @[340px]:flex-row @[340px]:items-center @[340px]:gap-3 @md:gap-4 [&>svg]:h-auto [&>svg]:w-49 [&>svg]:shrink-0 @[340px]:[&>svg]:w-[56%] @[340px]:[&>svg]:max-w-49">{picture}<dl className="flex min-w-0 flex-col gap-3.5">{facts.map((f) => <div key={f.label} className="flex flex-col gap-px"><dt className="text-[13px]/4.5 text-muted-foreground">{f.label}</dt><dd className="font-semibold">{f.value}</dd></div>)}</dl></div></VisitCard>
}

type DecisionCardProps = VisitCardProps & { /** "Before 9 AM" */ by?: string; /** Only a person can press it. */ onRecord?: () => unknown; /** Who to call: "Dr. Test" */ call?: string; onCall?: () => unknown }
/** Something that stops the operation until a named person answers. */
function DecisionCard({ by, onRecord, call, onCall, children, ...props }: DecisionCardProps) {
  return (
    <VisitCard {...props} action={by && <Status kind="critical">{by}</Status>}>
      <p className="-mt-0.5">{children}</p>
      <div className="-mt-0.5 flex flex-wrap gap-2">{onRecord && <Button personOnly onClick={onRecord}>Record a decision</Button>}{onCall && <Button variant="secondary" onClick={onCall}><Icon icon={PhoneIcon} />Call {call}</Button>}</div>
    </VisitCard>
  )
}

export { BellyMap, DecisionCard, OperationCard, type BellyMapProps, type Cut, type DecisionCardProps, type OperationCardProps }
