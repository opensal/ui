"use client"

import * as React from "react"

import { ChevronRightIcon, PlusIcon } from "../../shared/icons"
import { pathFigure, walkPath, type PathStep } from "../../shared/main/form"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { FormPage, type FormFrameProps } from "./form-frame"
import { BigNumber, HueIcon, Press, RING, RISE, useWide } from "./parts"

type FormPathsScreenProps = FormFrameProps & {
  /** The first one is where everyone starts. */
  steps: PathStep[]
  /** The path that is lit at the start: an answer for each question. */
  defaultPicks?: Record<string, string>
  /** What the last step is, such as "a signature". */
  endsWith?: string
  /** Who is told by an urgent step, such as "The nurse". */
  tells?: string
  onAddQuestion: () => void
  /** Opens the form the way a patient sees it. */
  onTry: () => void
}

/** An intake form editor that draws every path. Press an answer and follow where it goes. */
function FormPathsScreen({ steps, defaultPicks = {}, endsWith = "the last question", tells = "Your team", onAddQuestion, onTry, ...frame }: FormPathsScreenProps) {
  const [ref, wide] = useWide(900), [picks, setPicks] = React.useState<Record<string, string>>(defaultPicks), walk = walkPath(steps, picks), f = pathFigure(steps)
  const say = walk.urgent ? `${tells} is told, then the form goes on` : walk.ended ? `Ends with ${endsWith}` : "Tap an answer to go on"
  const card = (s: PathStep, placed: boolean) => { const on = walk.on.includes(s.id); return (
    <section key={s.id} aria-label={s.question} style={placed ? { left: s.at[0], top: s.at[1] } : undefined} className={cn("rounded-[28px] border px-3 pt-3 pb-1.5 transition-all duration-500 ease-out motion-reduce:transition-none", placed ? "absolute w-69" : cn("w-full", RISE), s.urgent ? "bg-amber-surface" : "bg-card", on ? "border-accent-foreground" : "border-border opacity-55")}>
      <div className="mb-2.25 flex min-h-9.5 items-center gap-2.5"><HueIcon icon={s.icon} hue={s.urgent ? "amber" : "blue"} size={36} iconSize={18} /><b className="min-w-0 flex-1 leading-4.5 font-semibold">{s.question}</b></div>
      {s.answers.map((a) => { const picked = on && picks[s.id] === a.id; return <Press key={a.id} aria-pressed={picked} onClick={() => setPicks({ ...picks, [s.id]: a.id })} className={cn("mb-1.5 flex h-9.5 w-full cursor-pointer items-center justify-between rounded-full pr-2.5 pl-3.5 text-left font-semibold transition-colors duration-500 motion-reduce:transition-none", RING, !placed && "h-11", picked ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-border")}>{a.label}<Icon icon={ChevronRightIcon} size={16} /></Press> })}
      {s.urgent && <p className="px-1.5 pb-2.5 text-amber-foreground">{s.urgent}</p>}
    </section>
  ) }
  const bar = (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 rounded-[34px] border border-border bg-card py-2.5 pr-3 pl-6", wide && "absolute inset-x-10 bottom-5.5")}><div aria-live="polite" className="flex flex-wrap items-center gap-x-6 gap-y-1"><span><BigNumber className="text-[26px]/9.5">{walk.questions}</BigNumber>{walk.questions === 1 ? " question on this path" : " questions on this path"}</span><span><BigNumber className="text-[26px]/9.5">{walk.minutes}</BigNumber>{walk.minutes === 1 ? " minute" : " minutes"}</span><span className="text-muted-foreground">{say}</span></div><div className="flex flex-wrap items-center gap-2"><Button variant="ghost" onClick={() => setPicks({})}>Start again</Button><Button variant="secondary" onClick={onTry}>Try it as a patient</Button><Button onClick={onAddQuestion}><Icon icon={PlusIcon} size={20} />Add a question</Button></div></div>
  )
  return (
    <div ref={ref} className="@container/main min-w-0 flex-1"><FormPage {...frame} className={wide ? "relative bg-[radial-gradient(var(--border-strong)_1px,transparent_1px)] bg-size-[24px_24px]" : "gap-3 px-4 py-4"}>
      {wide ? <><div tabIndex={0} role="region" aria-label="The map of the form" className="min-h-175 flex-1 overflow-auto pb-25 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"><div className="relative mx-auto" style={{ width: f.width, height: f.height }}><svg width={f.width} height={f.height} viewBox={`0 0 ${f.width} ${f.height}`} aria-hidden="true" className="absolute inset-0">{f.links.map((l) => { const on = walk.links.includes(l.key); return <path key={l.key} d={l.d} fill="none" strokeWidth={on ? 4 : 2} strokeLinecap="round" className={cn("transition-[stroke] duration-300 motion-reduce:transition-none", on ? "stroke-primary" : "stroke-border-strong")} /> })}</svg>{steps.map((s) => card(s, true))}</div></div>{bar}</>
        : <>{bar}<ol aria-label="The path you chose" className="flex flex-col gap-3">{walk.on.map((id) => steps.find((s) => s.id === id)!).map((s) => <li key={s.id}>{card(s, false)}</li>)}</ol></>}
    </FormPage></div>
  )
}

export { FormPathsScreen, type FormPathsScreenProps }
export type { PathStep } from "../../shared/main/form"
