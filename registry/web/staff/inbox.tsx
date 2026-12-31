"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { EditIcon, SearchIcon } from "../../shared/icons"
import { THREAD_KINDS, threadWords, useInbox, type InboxThread } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { Button } from "../ui/button"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { Count, FOCUS, IconSpot, PersonSpot } from "./parts"

type InboxProps = Omit<React.ComponentProps<"section">, "children" | "title"> & {
  threads: InboxThread[]
  title?: string
  /** The one that is open. With room for both it stands beside the list, and on a phone it takes the list's place. */
  open?: string | null
  onOpen: (thread: InboxThread) => unknown
  onWrite?: () => unknown
  /** The open one, such as a MessageThread with a way back. */
  children?: React.ReactNode
  /** A box to search in what is listed. */
  search?: boolean
}

/** Everything that waits for an answer: patients, results, refills and the team. What is urgent stays on top. */
function Inbox({ threads, title = "Inbox", open, onOpen, onWrite, children, search = true, className, ...props }: InboxProps) {
  const x = useInbox(threads), id = React.useId(), has = !!open && !!children, list = React.useRef<HTMLUListElement>(null), pane = React.useRef<HTMLDivElement>(null), was = React.useRef<string | null>(null)
  // On a phone one takes the other's place, so the keyboard and the screen reader go along.
  React.useEffect(() => { const before = was.current; was.current = has ? open : null; if (has && before !== open && !list.current?.offsetParent) pane.current?.focus(); else if (!has && before && !pane.current?.offsetParent) list.current?.querySelector<HTMLElement>(`[data-thread="${CSS.escape(before)}"]`)?.focus() }, [open, has])
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/inbox w-full min-w-0 text-base/5.5 text-foreground", className)}>
      <div className="flex min-h-full w-full @3xl/inbox:h-full @3xl/inbox:min-h-140 @3xl/inbox:overflow-hidden @3xl/inbox:rounded-panel @3xl/inbox:border @3xl/inbox:border-border @3xl/inbox:bg-card">
        <div className={cn("min-w-0 flex-1 flex-col gap-3.5 @3xl/inbox:flex @3xl/inbox:w-76 @3xl/inbox:flex-none @3xl/inbox:border-r @3xl/inbox:border-border @3xl/inbox:py-4 @5xl/inbox:w-96", has ? "hidden" : "flex")}>
          <div className="flex items-center justify-between gap-3 @3xl/inbox:px-4"><div className="min-w-0"><h2 id={id} className="text-[26px]/8 font-semibold tracking-[-0.6px]">{title}</h2><p role="status" className="text-sm text-muted-foreground">{x.waiting ? `${x.waiting} not read yet` : "All read"}</p></div>{onWrite && <Button size="icon" className="size-11" aria-label="New message" onClick={onWrite}><Icon icon={EditIcon} size={20} /></Button>}</div>
          {x.options.length > 2 && <div className="-m-1 overflow-x-auto p-1 [scrollbar-width:none] @3xl/inbox:mx-3"><Segmented aria-label="Show" className="min-w-max" options={x.options} value={x.show} onValueChange={x.setShow} /></div>}
          {search && <label className="relative block @3xl/inbox:mx-4"><span className="sr-only">Search the inbox</span><Icon icon={SearchIcon} size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground" /><Input type="search" placeholder="Name or words" value={x.words} onChange={(e: React.ChangeEvent<HTMLInputElement>) => x.setWords(e.target.value)} className="pl-10.5" /></label>}
          <ul ref={list} className="min-h-0 overflow-hidden rounded-card border border-border bg-card @3xl/inbox:flex-1 @3xl/inbox:overflow-y-auto @3xl/inbox:rounded-none @3xl/inbox:border-0 @3xl/inbox:px-2">
            {x.shown.map((t) => {
              const kind = THREAD_KINDS[t.kind], now = t.id === open
              return (
                <li key={t.id} className="border-t border-border first:border-t-0 @3xl/inbox:border-0">
                  <ButtonPrimitive data-thread={t.id} aria-label={threadWords(t)} aria-current={now || undefined} onClick={() => onOpen(t)} className={cn("flex min-h-18 w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left hover:bg-muted @3xl/inbox:rounded-[20px] @3xl/inbox:px-2.5", now && "bg-accent hover:bg-accent", FOCUS, "-outline-offset-2")}>
                    {t.picture || t.kind === "patient" || t.kind === "team" ? <PersonSpot {...t} hue={t.hue ?? kind.hue} /> : <IconSpot icon={kind.icon} hue={kind.hue} />}
                    <span className="min-w-0 flex-1"><span className="flex items-baseline gap-2"><b className={cn("min-w-0 flex-1 truncate", t.unread ? "font-semibold" : "font-medium")}>{t.name}</b><span className="shrink-0 text-[13px]/5 text-muted-foreground tabular-nums">{t.when}</span></span><span className="flex items-center gap-2 pt-0.5"><span className={cn("line-clamp-1 min-w-0 flex-1 text-sm wrap-anywhere", !t.unread && "text-muted-foreground")}>{t.preview}</span>{t.urgent && <Status kind="critical" size="sm">Urgent</Status>}{!!t.unread && <Count>{t.unread}</Count>}</span></span>
                  </ButtonPrimitive>
                </li>
              )
            })}
            {!x.shown.length && <li className="px-4 py-8 text-center text-muted-foreground">{threads.length ? "Nothing here with those words" : "Nothing is waiting"}</li>}
          </ul>
        </div>
        <div ref={pane} tabIndex={-1} className={cn("min-w-0 flex-1 flex-col outline-none @3xl/inbox:flex", has ? "flex" : "hidden")}>{has ? children : <p className="m-auto max-w-64 p-6 text-center text-muted-foreground">Choose one to read it here.</p>}</div>
      </div>
    </section>
  )
}

export { Inbox, type InboxProps }
