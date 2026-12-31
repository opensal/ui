"use client"

import * as React from "react"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"

type CookieChoiceProps = { /** One calm sentence, and a link to the details. */ children: React.ReactNode; accept?: string; decline?: string; label?: string; onChoose: (accepted: boolean) => void; className?: string }
/**
 * A slim bar that asks before analytics start. Both answers look the same, and the page stays usable while it waits.
 * It only asks. Remembering the answer, and loading nothing before it, is up to the app.
 */
function CookieChoice({ children, accept = "Accept", decline = "Decline", label = "Analytics", onChoose, className }: CookieChoiceProps) {
  const box = React.useRef<HTMLElement>(null)
  // Something reached by keyboard scrolls clear of the bar, not under it.
  React.useEffect(() => { const page = document.documentElement, was = page.style.scrollPaddingBottom; page.style.scrollPaddingBottom = `${(box.current?.offsetHeight ?? 0) + 24}px`; return () => { page.style.scrollPaddingBottom = was } }, [])
  return (
    <section ref={box} aria-label={label} className={cn("fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-2xl flex-col gap-3.5 rounded-panel border border-border bg-card p-4 text-card-foreground shadow-floating transition duration-300 ease-out starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none sm:bottom-5 sm:flex-row sm:items-center sm:gap-5 sm:py-3.5 sm:pr-3.5 sm:pl-6", className)}>
      <p className="flex-1 text-[15px]/5.75 text-pretty">{children}</p>
      <div className="grid shrink-0 grid-cols-2 gap-2"><Button personOnly variant="secondary" className="h-11 px-5" onClick={() => onChoose(false)}>{decline}</Button><Button personOnly variant="secondary" className="h-11 px-5" onClick={() => onChoose(true)}>{accept}</Button></div>
    </section>
  )
}

export { CookieChoice, type CookieChoiceProps }
