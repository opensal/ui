"use client"

import * as React from "react"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import type { Picture as Drawing } from "../../shared/art/picture"
import { ChevronLeftIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Picture } from "../main/parts"
import { FOCUS } from "../staff/parts"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"

type IntroPageProps = Omit<React.ComponentProps<"section">, "title" | "hidden"> & {
  picture: Drawing
  /** A small card on the picture that shows what the page is about. */
  note?: React.ReactNode
  /** Your logo and name on the picture, when there is no way back. */
  brand?: React.ReactNode
  /** Something else to stand on the picture, such as a face on a path. It can cover all of it. */
  art?: React.ReactNode
  /** Dots for pages to look through, and what pressing one does. */
  dots?: { at: number; of: number; onGo: (at: number) => unknown }
  /** Which page this is, like { at: 2, of: 5 }. Leave it out on the first and the last one. */
  step?: { at: number; of: number }
  /** Something small over the title, such as a few faces. */
  lead?: React.ReactNode
  title: string
  /** Questions, under the words. */
  ask?: React.ReactNode
  /** What went wrong. */
  error?: string | null
  next: string
  onNext: () => unknown
  skip?: string
  onSkip?: () => unknown
  onBack?: () => unknown
  /** More ways on, under the buttons. */
  more?: React.ReactNode
}

/** One page of getting started: a picture, a few words, and one thing to do. Beside each other with room, and under each other without. */
function IntroPage({ picture, note, brand, art, dots, step, lead, title, children, ask, error, next, onNext, skip = "Skip", onSkip, onBack, more, className, ...props }: IntroPageProps) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/intro w-full min-w-0 overflow-hidden bg-background text-base/5.5", className)}>
      <div className="flex min-h-full flex-col @min-[44rem]/intro:min-h-140 @min-[44rem]/intro:flex-row">
        <div className="relative isolate flex min-h-75 flex-1 flex-col justify-between p-3 pb-11 @min-[44rem]/intro:flex-1"><Picture picture={picture} fill preserveAspectRatio="xMidYMax slice" className="-z-10" />
          {onBack ? <Button variant="secondary" size="icon" aria-label="Back" className="bg-card" onClick={onBack}><Icon icon={ChevronLeftIcon} size={22} /></Button> : brand ? <div className="p-1">{brand}</div> : <span />}{art}
          {note && <div className="mx-auto flex w-full max-w-100 items-center gap-3 rounded-card border border-border bg-card px-3.5 py-3">{note}</div>}
        </div>
        <div className="relative -mt-7 flex flex-col rounded-t-panel bg-background px-5 pt-6 pb-5.5 @min-[44rem]/intro:mt-0 @min-[44rem]/intro:flex-1 @min-[44rem]/intro:justify-center @min-[44rem]/intro:rounded-none @min-[44rem]/intro:max-w-140 @min-[44rem]/intro:px-12"><div className="flex w-full max-w-120 flex-col gap-4.5">
          {step && <div role="progressbar" aria-label={`Step ${step.at} of ${step.of}`} aria-valuemin={0} aria-valuemax={step.of} aria-valuenow={step.at} className="flex gap-1.5">{Array.from({ length: step.of }, (_, i) => <span key={i} className={cn("h-1.25 flex-1 rounded-full bg-border", i < step.at && "bg-primary")} />)}</div>}
          {dots && <div role="group" aria-label="Pages" className="-ml-3 flex">{Array.from({ length: dots.of }, (_, i) => <ButtonPrimitive key={i} type="button" aria-label={`Page ${i + 1}`} aria-pressed={i + 1 === dots.at} onClick={() => void dots.onGo(i + 1)} className={cn("flex size-11 cursor-pointer items-center justify-center rounded-full", FOCUS)}><span className={cn("size-2 rounded-full bg-input", i + 1 === dots.at && "w-6.5 bg-primary")} /></ButtonPrimitive>)}</div>}
          {lead}<div className="flex flex-col gap-2"><h1 id={id} className="text-[31px]/9 font-semibold tracking-[-0.4px] text-balance @min-[44rem]/intro:text-[38px]/11">{title}</h1>{children && <p className="text-pretty text-muted-foreground">{children}</p>}</div>
          {ask}{error && <p role="alert" className="font-medium text-destructive">{error}</p>}
          <div className="flex flex-col gap-2"><Button size="lg" onClick={onNext}>{next}</Button>{onSkip && <Button variant="ghost" size="lg" className="text-accent-foreground" onClick={onSkip}>{skip}</Button>}{more}</div>
        </div></div>
      </div>
    </section>
  )
}

export { IntroPage, type IntroPageProps }
