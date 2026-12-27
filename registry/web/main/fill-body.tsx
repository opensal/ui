"use client"

import * as React from "react"

import { BODY } from "../../shared/art/scenes"
import { CheckIcon, ChevronLeftIcon } from "../../shared/icons"
import { BODY_SPOTS } from "../../shared/main/form"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { BOTTOM, IconButton, Picture, Press, RING, TOP } from "./parts"

type FillBodyScreenProps = {
  question: string
  page: { at: number; of: number }
  /** The ids of the places they pressed, from BODY_SPOTS. Starts empty. */
  value: string[]
  onValueChange: (value: string[]) => void
  onBack: () => void
  onNext: () => unknown
}
const SCALE = 1.12

/** The patient presses where it hurts. Every place is a button with a name, so it works without seeing the drawing. */
function FillBodyScreen({ question, page, value, onValueChange, onBack, onNext }: FillBodyScreenProps) {
  const picked = BODY_SPOTS.filter((s) => value.includes(s.id)), width = Math.round(BODY.width * SCALE)
  return (
    <div className={cn("@container/main flex min-h-svh min-w-0 flex-1 flex-col bg-body-ground text-base/5.5 text-foreground", TOP)}>
      <div className="flex flex-1 flex-col overflow-hidden"><header className="mx-auto flex w-full max-w-160 shrink-0 items-center gap-3 pt-[calc(var(--top)+5px)] pr-4 pl-2"><IconButton icon={ChevronLeftIcon} size={24} label="Back" onClick={onBack} className="size-11 text-accent-foreground" /><div role="img" aria-label={`Question ${page.at} of ${page.of}`} className="h-2.5 min-w-0 flex-1 rounded-full bg-card"><div className="h-2.5 rounded-full bg-primary" style={{ width: `${(page.at / page.of) * 100}%` }} /></div><span className="px-2 font-semibold text-muted-foreground">{page.at} of {page.of}</span></header>
        <h1 className="mx-auto w-full max-w-160 px-5 pt-3.5 text-3xl/9 font-bold tracking-[-0.8px]">{question}</h1><div aria-hidden="true" className="mx-auto flex w-full max-w-160 items-center justify-between px-5 py-1.5 text-[13px]/4.5 font-semibold text-status-draft"><span>Your right</span><span>Your left</span></div>
        <div role="group" aria-label={question} className="relative mx-auto -mt-3.5 h-123 shrink-0" style={{ width }}><Picture picture={BODY} width={width} height={Math.round(BODY.height * SCALE)} />{BODY_SPOTS.map((s) => { const on = value.includes(s.id); return <Press key={s.id} aria-label={s.label} aria-pressed={on} onClick={() => onValueChange(on ? value.filter((v) => v !== s.id) : [...value, s.id])} style={{ left: Math.round(s.at[0] * SCALE - 23), top: Math.round(s.at[1] * SCALE - 23) }} className={cn("absolute flex size-11.5 cursor-pointer items-center justify-center rounded-full", RING)}><span className={cn("flex items-center justify-center rounded-full border-2 border-accent-foreground text-primary-foreground transition-all duration-500 ease-out motion-reduce:transition-none", on ? "size-10.5 bg-primary" : "size-5.5 border-dashed")}>{on && <Icon icon={CheckIcon} strokeWidth={2.4} />}</span></Press> })}</div></div>
      <section className={cn("relative -mt-7 rounded-t-[32px] bg-card px-5 pt-4.5 pb-[max(16px,var(--bottom))]", BOTTOM)}><div className="mx-auto flex max-w-152 flex-col gap-2.5"><div aria-live="polite" className="flex flex-col gap-2.5"><h2 className="text-xl/6.5 font-semibold">{picked.length ? picked.map((s) => s.label).join(", ") : "Nothing picked yet"}</h2><p className="text-muted-foreground">{picked.length ? "You can tap more than one spot." : "Tap the spot that hurts."}</p></div><Button size="lg" disabled={!picked.length} onClick={onNext} className="w-full">Next</Button></div></section>
    </div>
  )
}

export { FillBodyScreen, type FillBodyScreenProps }
