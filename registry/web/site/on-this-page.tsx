"use client"

import * as React from "react"

import { CheckIcon, ChevronDownIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

type PageHeading = { id: string; text: string; /** A smaller heading, under the one before it. */ small?: boolean }

/** The headings inside an element, read again when `key` changes. Only headings with an id count. */
function useHeadings(root: React.RefObject<HTMLElement | null>, key: unknown) {
  const [heads, setHeads] = React.useState<PageHeading[]>([])
  React.useEffect(() => { setHeads([...(root.current?.querySelectorAll<HTMLElement>("h2[id], h3[id]") ?? [])].map((h) => ({ id: h.id, text: h.textContent ?? "", small: h.tagName === "H3" }))) }, [root, key])
  return heads
}
/** The heading somebody is reading: the last one that has passed the top of the window. */
function useReading(heads: PageHeading[]) {
  const [now, setNow] = React.useState(heads[0]?.id)
  React.useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0; const line = 160, all = heads.map((h) => ({ id: h.id, top: document.getElementById(h.id)?.getBoundingClientRect().top ?? Infinity })), past = all.filter((h) => h.top <= line).pop()
      // At the very bottom the last one is being read, even if it never reaches the top.
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && window.scrollY > 0
      setNow((end ? all[all.length - 1] : past ?? all[0])?.id)
    }
    const soon = () => { frame ||= requestAnimationFrame(look) }
    look(); window.addEventListener("scroll", soon, { passive: true }); window.addEventListener("resize", soon)
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", soon); window.removeEventListener("resize", soon) }
  }, [heads])
  return now
}

type OnThisPageProps = { headings: PageHeading[]; /** A button that opens the list, for a phone. */ compact?: boolean; className?: string }
/** The headings of a page, with the one being read marked. */
function OnThisPage({ headings, compact, className }: OnThisPageProps) {
  const now = useReading(headings), box = React.useRef<HTMLDetailsElement>(null)
  if (!headings.length) return null
  if (compact) return (
    <details ref={box} className={cn("group/here text-[15px]/5", className)}>
      <summary className="flex h-11 cursor-pointer list-none items-center justify-between rounded-full border border-input bg-card px-4 font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">On this page<Icon icon={ChevronDownIcon} className="transition-transform group-open/here:rotate-180 motion-reduce:transition-none" /></summary>
      <nav aria-label="On this page" className="mt-2 rounded-3xl border border-border bg-card p-1.5"><ul>{headings.map((h) => <li key={h.id}><a href={`#${h.id}`} aria-current={h.id === now ? "true" : undefined} onClick={() => { if (box.current) box.current.open = false }} className={cn("flex min-h-11 items-center justify-between gap-3 rounded-full px-3.5 hover:bg-muted aria-[current]:bg-accent aria-[current]:font-semibold aria-[current]:text-accent-foreground", h.small && "pl-7")}>{h.text}{h.id === now && <Icon icon={CheckIcon} />}</a></li>)}</ul></nav>
    </details>
  )
  return (
    <nav aria-label="On this page" className={cn("text-[15px]/5", className)}>
      <h2 className="pb-2 font-semibold text-muted-foreground">On this page</h2>
      <ul>{headings.map((h) => <li key={h.id}><a href={`#${h.id}`} aria-current={h.id === now ? "true" : undefined} className={cn("block rounded-sm py-1.25 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current]:font-semibold aria-[current]:text-accent-foreground motion-reduce:transition-none", h.small && "pl-3.5")}>{h.text}</a></li>)}</ul>
    </nav>
  )
}

export { OnThisPage, useHeadings, type OnThisPageProps, type PageHeading }
