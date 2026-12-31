"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import type { SaveOptions } from "../../shared/clinical"
import { AlertCircleIcon, ChevronLeftIcon, FileIcon, LinkIcon } from "../../shared/icons"
import { MailSendIcon } from "../../shared/main-icons"
import { MESSAGE_STATE, useReply, type Sent, type Someone, type ThreadMessage } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { inputStyle } from "../ui/field"
import { Icon } from "../ui/icon"
import { FOCUS, PersonSpot } from "./parts"

type MessageThreadProps = Omit<React.ComponentProps<"section">, "children"> & Someone & {
  /** Under their name: "45 years, diabetes". */
  detail?: string
  messages: ThreadMessage[]
  /** Send it, and add it to `messages`. Return `{ error }` when it didn't go: their words stay in the box. */
  onSend?: (text: string, options: SaveOptions) => Sent | Promise<Sent>
  /** Try one again that shows as not sent. */
  onRetry?: (message: ThreadMessage) => unknown
  /** Shown while there is only room for this. */
  onBack?: () => unknown
  onOpenChart?: () => unknown
  onAttach?: () => unknown
  /** Short answers to start from. Pressing one puts it in the box, and sends nothing. */
  suggestions?: string[]
  /** Above the box: "Not for emergencies. Call 911." */
  note?: string
  defaultText?: string
}

/** One conversation, with a box to answer in. Nothing is sent until somebody presses Send, and words that didn't go are still there. */
function MessageThread({ name, picture, hue, detail, messages, onSend, onRetry, onBack, onOpenChart, onAttach, suggestions, note, defaultText, className, ...props }: MessageThreadProps) {
  const r = useReply({ onSend, defaultText }), id = React.useId(), log = React.useRef<HTMLDivElement>(null), box = React.useRef<HTMLTextAreaElement>(null), last = messages[messages.length - 1]?.id
  React.useLayoutEffect(() => { const el = log.current; if (el) el.scrollTop = el.scrollHeight }, [last])
  const send = async () => { if (await r.send()) box.current?.focus() }
  return (
    <section aria-labelledby={id} {...props} className={cn("@container/thread flex min-h-120 w-full min-w-0 flex-1 flex-col text-base/5.5 text-foreground", className)}>
      <header className="flex items-center gap-3 border-b border-border px-3 py-3 @xl/thread:px-5">{onBack && <Button variant="ghost" size="icon" className="-mr-1 -ml-1 size-11 @3xl/inbox:hidden" aria-label="Back to the inbox" onClick={onBack}><Icon icon={ChevronLeftIcon} size={24} /></Button>}<PersonSpot name={name} picture={picture} hue={hue} /><div className="min-w-0 flex-1"><h2 id={id} className="truncate text-lg/6 font-semibold">{name}</h2>{detail && <p className="text-sm text-pretty text-muted-foreground">{detail}</p>}</div>{onOpenChart && <><Button variant="secondary" className="hidden @md/thread:inline-flex" onClick={onOpenChart}>Open chart</Button><Button variant="ghost" size="icon" className="size-11 @md/thread:hidden" aria-label="Open chart" onClick={onOpenChart}><Icon icon={FileIcon} size={22} /></Button></>}</header>
      <div ref={log} role="log" aria-label={`Messages with ${name}`} tabIndex={0} className={cn("flex min-h-48 flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-4 @xl/thread:px-6", FOCUS, "-outline-offset-2")}>
        {!messages.length && <p className="m-auto text-center text-muted-foreground">No messages yet</p>}
        {messages.map((m, i) => (
          <React.Fragment key={m.id}>
            {m.day && m.day !== messages[i - 1]?.day && <p className={cn("self-center py-1 text-sm text-muted-foreground", i === 0 && "mt-auto")}>{m.day}</p>}
            <article aria-label={`${m.mine ? "You" : (m.by ?? name)}, ${m.at}`} className={cn("flex max-w-[min(84%,34rem)] flex-col gap-1.5 rounded-[22px] px-4 py-2.75", !m.day && i === 0 && "mt-auto", m.mine ? "self-end rounded-br-lg bg-primary text-primary-foreground" : "self-start rounded-bl-lg bg-muted")}>
              {m.by && !m.mine && <b className="text-sm font-semibold">{m.by}</b>}
              <p className="text-pretty wrap-anywhere whitespace-pre-wrap">{m.text}</p>
              {m.files?.map((f) => <ButtonPrimitive key={f.name} disabled={!f.onOpen} onClick={() => f.onOpen?.()} className={cn("flex min-h-11 cursor-pointer items-center gap-2 rounded-[14px] px-3 text-left text-sm font-semibold wrap-anywhere", m.mine ? "bg-primary-foreground/15 focus-visible:outline-primary-foreground" : "bg-card", FOCUS)}><Icon icon={FileIcon} />{f.name}</ButtonPrimitive>)}
              <p className={cn("flex flex-wrap items-center gap-x-1.5 text-[13px]/4.5", !m.mine && "text-muted-foreground")}>{m.state === "failed" && <Icon icon={AlertCircleIcon} size={15} strokeWidth={2} />}{[m.at, m.mine && m.state && MESSAGE_STATE[m.state]].filter(Boolean).join(", ")}{m.state === "failed" && onRetry && <ButtonPrimitive onClick={() => onRetry(m)} className="relative cursor-pointer font-semibold underline underline-offset-2 outline-offset-2 after:absolute after:-inset-x-2 after:-inset-y-3 focus-visible:outline-2 focus-visible:outline-primary-foreground">Try again</ButtonPrimitive>}</p>
            </article>
          </React.Fragment>
        ))}
      </div>
      {onSend && <form className="flex flex-col gap-2.5 border-t border-border px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] @xl/thread:px-5" onSubmit={(e) => { e.preventDefault(); void send() }}>
        {!!suggestions?.length && !r.text && <div role="group" aria-label="Start from" className="-mx-3 flex gap-2 overflow-x-auto px-3 py-0.5 [scrollbar-width:none]">{suggestions.map((s) => <Button key={s} type="button" variant="secondary" size="sm" className="shrink-0 pointer-coarse:h-11" onClick={() => { r.setText(s); box.current?.focus() }}>{s}</Button>)}</div>}
        {r.error && <Alert variant="destructive" title="Not sent.">{`${r.error} Your words are still here.`}</Alert>}
        <div className="flex items-end gap-2">{onAttach && <Button type="button" variant="ghost" size="icon" className="size-12" aria-label="Add a file" onClick={onAttach}><Icon icon={LinkIcon} size={22} /></Button>}
          <textarea ref={box} rows={1} aria-label={`Message to ${name}`} placeholder="Write a message" value={r.text} onChange={(e) => r.setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) { e.preventDefault(); void send() } }} className={cn(inputStyle, "field-sizing-content max-h-40 min-h-12 flex-1 resize-none rounded-[24px] px-4.5 py-2.75 text-base/6")} />
          <Button type="submit" size="icon" className="size-12" aria-label="Send" agentConfirm={`Send this message to ${name}`} disabled={!r.ready} aria-busy={r.busy || undefined}>{!r.busy && <Icon icon={MailSendIcon} size={22} />}</Button></div>
        {note && <p className="text-sm text-pretty text-muted-foreground">{note}</p>}
      </form>}
    </section>
  )
}

export { MessageThread, type MessageThreadProps }
