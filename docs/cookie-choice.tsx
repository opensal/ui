import * as React from "react"
import { Button } from "@/components/opensal/ui/button"
import { cn } from "../registry/web/lib/utils"

type CookieChoiceProps = { title: string; /** What an answer means, in a sentence or two. */ children: React.ReactNode; allow?: string; decline?: string; onChoose: (allowed: boolean) => void; className?: string }
/**
 * Asks before anything is counted or stored. Both answers look the same, and the page stays usable while it waits.
 * It only asks. Remembering the answer, and loading nothing before it, is up to the app.
 */
export function CookieChoice({ title, children, allow = "Allow", decline = "No thanks", onChoose, className }: CookieChoiceProps) {
  const id = React.useId(), box = React.useRef<HTMLElement>(null)
  // Something reached by keyboard scrolls clear of the question, not under it.
  React.useEffect(() => { const page = document.documentElement, was = page.style.scrollPaddingBottom; page.style.scrollPaddingBottom = `${(box.current?.offsetHeight ?? 0) + 24}px`; return () => { page.style.scrollPaddingBottom = was } }, [])
  return (
    <section ref={box} aria-labelledby={id} className={cn("fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-panel border border-border bg-card p-5 text-card-foreground shadow-floating transition duration-300 ease-out starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none sm:left-auto sm:right-5 sm:bottom-5 sm:w-100", className)}>
      <h2 id={id} className="text-lg/6 font-semibold">{title}</h2>
      <div className="mt-1.5 text-[15px]/6 text-pretty text-muted-foreground">{children}</div>
      <div className="mt-4 grid grid-cols-2 gap-2.5"><Button variant="secondary" className="h-11" onClick={() => onChoose(false)}>{decline}</Button><Button variant="secondary" className="h-11" onClick={() => onChoose(true)}>{allow}</Button></div>
    </section>
  )
}
