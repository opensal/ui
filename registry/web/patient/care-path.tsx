"use client"

import * as React from "react"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { CheckIcon } from "../../shared/icons"
import { STEP_WORDS, type PathStep } from "../../shared/patient"
import { cn } from "../lib/utils"
import { FOCUS } from "../staff/parts"
import { Icon } from "../ui/icon"

type CarePathProps = Omit<React.ComponentProps<"section">, "title" | "children" | "hidden"> & { steps: PathStep[]; /** "Your path to Wednesday" */ title?: string; /** "In 2 days" */ badge?: string }

/** A visit as a path: what is done, what is next and what comes later. Three to five steps fit a phone. */
function CarePath({ steps, title, badge, className, ...props }: CarePathProps) {
  const id = React.useId(), edge = `${50 / steps.length}%`
  return (
    <section {...(title ? { "aria-labelledby": id } : { "aria-label": "Your path" })} {...props} className={cn("flex w-full min-w-0 flex-col gap-4 text-base/5.5", className)}>
      {(title || badge) && <div className="flex items-center justify-between gap-3 px-1.5">{title ? <h2 id={id} className="min-w-0 flex-1 text-[17px]/6 font-semibold text-pretty">{title}</h2> : <span />}{badge && <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.75 text-sm/5 font-medium text-accent-foreground">{badge}</span>}</div>}
      <ol className="relative flex"><li aria-hidden="true" className="absolute top-5.25 border-t-2 border-dashed border-border-strong" style={{ left: edge, right: edge }} />
        {steps.map((s) => {
          const now = s.state === "now", done = s.state === "done", box = "relative flex w-full min-w-0 flex-col items-center gap-1.5 pb-1 text-center text-[13px]/4.5"
          const inside = <><span className={cn("flex size-11 items-center justify-center rounded-full border-2 border-border-strong bg-card text-muted-foreground", now && "border-primary bg-primary text-primary-foreground", done && "border-status-normal bg-status-normal text-card")}><Icon icon={done ? CheckIcon : s.icon} size={20} /></span><span className="min-w-0 max-w-full"><span className="block font-medium wrap-anywhere">{s.label}</span><span className="sr-only">, {STEP_WORDS[s.state]}</span>{s.detail && <span className="block text-muted-foreground wrap-anywhere">{s.detail}</span>}</span></>
          return <li key={s.id} className="min-w-0 flex-1" aria-current={now ? "step" : undefined}>{s.onPress ? <ButtonPrimitive type="button" onClick={() => void s.onPress?.()} className={cn(box, "cursor-pointer rounded-inset hover:bg-muted", FOCUS)}>{inside}</ButtonPrimitive> : <div className={box}>{inside}</div>}</li>
        })}
      </ol>
    </section>
  )
}

export { CarePath, type CarePathProps }
