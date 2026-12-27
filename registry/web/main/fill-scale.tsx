"use client"

import * as React from "react"

import { BellIcon } from "../../shared/icons"
import { ChevronLeftIcon } from "../../shared/icons"
import { LanguageIcon } from "../../shared/main-icons"
import { PAIN_WORDS } from "../../shared/main/form"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { IconButton, PhoneFoot, PillButton, RING, RISE, TOP } from "./parts"

type FillScaleScreenProps = {
  question: string
  page: { at: number; of: number }
  /** Null until the patient has moved the slider. It never starts on a number. */
  value: number | null
  onValueChange: (value: number) => void
  /** From 0 up, one for each number. */
  words?: string[]
  ends?: [string, string]
  /** From this number the message is shown. Your app has to tell the clinic too. */
  urgentFrom?: number
  urgentMessage?: string
  language?: string
  onLanguage?: () => void
  onBack: () => void
  onNext: () => unknown
}

/** One question on the whole screen, answered from 0 to 10. */
function FillScaleScreen({ question, page, value, onValueChange, words = PAIN_WORDS, ends = ["No pain", "Worst ever"], urgentFrom = 7, urgentMessage, language, onLanguage, onBack, onNext }: FillScaleScreenProps) {
  const urgent = value !== null && value >= urgentFrom
  return (
    <div className={cn("@container/main flex min-h-svh min-w-0 flex-1 flex-col bg-background text-base/5.5 text-foreground", TOP)}>
      <header className="mx-auto flex w-full max-w-160 shrink-0 items-center gap-3 pt-[calc(var(--top)+5px)] pr-4 pl-2"><IconButton icon={ChevronLeftIcon} size={24} label="Back" onClick={onBack} className="size-11 text-accent-foreground" /><div role="img" aria-label={`Question ${page.at} of ${page.of}`} className="h-2.5 min-w-0 flex-1 rounded-full bg-blue-soft"><div className="h-2.5 rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(page.at / page.of) * 100}%` }} /></div>{onLanguage && <PillButton onClick={onLanguage} aria-label={`Language, ${language}`} className="px-2"><Icon icon={LanguageIcon} size={20} />{language}</PillButton>}</header>
      <main className="mx-auto flex w-full max-w-160 flex-1 flex-col px-5 pt-6.5"><h1 className="text-[32px]/9.5 font-bold tracking-[-0.9px]">{question}</h1>
        <div aria-live="polite" className="flex flex-1 flex-col items-center justify-center py-6"><span className={cn("text-[112px]/29 font-bold tracking-[-1px] tabular-nums", value === null ? "text-input" : urgent ? "text-amber-foreground" : "text-accent-foreground")}>{value ?? "–"}</span><b className="text-xl/6.5 font-semibold">{value === null ? "Move the slider" : words[value]}</b></div>
        <input type="range" min={0} max={words.length - 1} step={1} value={value ?? 0} aria-label={`${question} From 0 to ${words.length - 1}`} aria-valuetext={value === null ? "No answer yet" : `${value}, ${words[value]}`} onChange={(e) => onValueChange(Number(e.target.value))} onPointerUp={(e) => { if (value === null) onValueChange(Number(e.currentTarget.value)) }} onKeyDown={(e) => { if (value === null && (e.key === "Enter" || e.key === " " || e.key === "Home" || e.key === "ArrowLeft" || e.key === "ArrowDown")) onValueChange(0) }}
          className={cn("m-0 h-11 w-full cursor-pointer appearance-none rounded-full bg-transparent [&::-moz-range-thumb]:size-8 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-primary-foreground [&::-moz-range-thumb]:bg-primary [&::-moz-range-track]:h-4 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-blue-soft [&::-webkit-slider-runnable-track]:h-4 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-blue-soft [&::-webkit-slider-thumb]:-mt-3 [&::-webkit-slider-thumb]:size-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-primary-foreground [&::-webkit-slider-thumb]:bg-primary", value === null && "[&::-webkit-slider-thumb]:bg-input", RING)} />
        <div className="mx-0.5 mt-2 mb-4.5 flex items-center justify-between text-muted-foreground"><span>{ends[0]}</span><span>{ends[1]}</span></div>
        {urgent && urgentMessage && <div role="status" className={cn("mb-3.5 flex items-center gap-3 rounded-[24px] bg-amber-surface px-4 py-3.5 text-amber-foreground", RISE)}><Icon icon={BellIcon} size={24} /><span className="min-w-0 flex-1 font-semibold">{urgentMessage}</span></div>}
      </main>
      <PhoneFoot className="justify-center"><Button size="lg" disabled={value === null} onClick={onNext} className="w-full max-w-152">Next</Button></PhoneFoot>
    </div>
  )
}

export { FillScaleScreen, type FillScaleScreenProps }
