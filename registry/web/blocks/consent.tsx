"use client"

import * as React from "react"

import { useConsent, type ConsentItem, type ConsentOptions, type ConsentWording } from "../../shared/blocks/care"
import { ConsentIcon, LinkIcon } from "../../shared/icons"
import { useKeepFocus } from "../lib/keep-focus"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { ChoiceCard } from "../ui/choice"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { BlockTitle } from "./record-list"

type ConsentProps = Omit<React.ComponentProps<typeof Card>, "children"> & ConsentOptions & {
  title?: string
  description?: string
  /** The clinic's own words, with their version. The kit has none. */
  wordingFor: (item: ConsentItem) => ConsentWording
  /** When another system has to capture consent, this shows in place of the form. */
  handoff?: { /** "Example EHR" */ system: string; onOpen: (item: ConsentItem | null) => unknown }
  /** Beside the title on the right. */
  actions?: React.ReactNode
}

/** The words, in a box that has to be read to the end. A short text that already fits counts as read. */
function Wording({ wording, onRead }: { wording: ConsentWording; onRead: () => void }) {
  const box = React.useRef<HTMLDivElement>(null), look = () => { const e = box.current; if (e && e.scrollTop + e.clientHeight >= e.scrollHeight - 8) onRead() }
  React.useEffect(look)
  return <div ref={box} tabIndex={0} role="region" aria-label="Consent wording" onScroll={look} className="box-content h-42 overflow-y-auto rounded-inset border border-input px-4.5 py-3.5 text-[15px]/5.75 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">{wording.paragraphs.map((p, i) => <p key={i} className="mb-3">{p}</p>)}</div>
}

/** Agreeing and withdrawing take the same effort. An agent can't press any of it. */
function Consent({ items, defaultItem, signer, onAnswer, onWithdraw, wordingFor, handoff, actions, title = "Consent", description = "Agreeing and changing your mind take the same effort.", className, ...props }: ConsentProps) {
  const keep = useKeepFocus(), c = useConsent({ items, defaultItem, signer, onAnswer, onWithdraw }), item = c.item, wording = item && wordingFor(item)
  return (
    <Card aria-label={title} {...keep} {...props} className={cn("@container w-full gap-0 overflow-hidden p-0", className)}>
      {/* It answers to the room it has, not to the window. */}
      <div className="grid grid-cols-[minmax(0,1fr)] @4xl:grid-cols-[388px_minmax(0,1fr)]">
      <div className="border-border px-6 py-5 @max-4xl:border-b @4xl:border-r">
        <BlockTitle description={description}>{title}</BlockTitle>
        <ul className="pt-3.5">{items.map((i) => <li key={i.id} className="flex items-center gap-3 border-t border-border py-3.5"><span className="min-w-0 flex-1"><b className="font-semibold">{i.name}</b><br /><span className="text-muted-foreground">{i.detail}</span></span>{i.status === "agreed" ? <Button variant="secondary" personOnly aria-label={`Withdraw ${i.name.toLowerCase()}`} onClick={() => c.withdraw(i)}>Withdraw</Button> : <Button variant="secondary" aria-label={`Read and decide: ${i.name.toLowerCase()}`} onClick={() => c.open(i.id)}>Read and decide</Button>}</li>)}</ul>
      </div>
      <div className="flex min-w-0 flex-col gap-4 px-6 pt-5 pb-6">
        <div className="flex flex-wrap items-center gap-4"><h3 className="flex-1 text-lg/6 font-semibold">{item?.name ?? "Your choices"}</h3>{actions}</div>
        {handoff ? (
          <div className="flex flex-col items-start gap-3.5 rounded-inset bg-background p-6"><span className="flex size-13 items-center justify-center rounded-full bg-accent text-accent-foreground"><Icon icon={ConsentIcon} size={28} /></span><span><b className="text-base/5.5 font-semibold">{handoff.system} shows its own consent screen</b><br /><span className="text-muted-foreground">The wording, the answer and the signature stay with the clinic. You come back here when it is done.</span></span><Button personOnly onClick={() => handoff.onOpen(item)}><Icon icon={LinkIcon} />Open the clinic’s screen</Button></div>
        ) : item && wording && (
          <>
            <Wording key={`${item.id}-${wording.version}`} wording={wording} onRead={() => { if (!c.read) c.finishReading() }} />
            <fieldset disabled={!c.read} className="flex min-w-0 flex-col gap-3.5">
              <legend aria-live="polite" className="mb-2.5 font-semibold">{c.question}</legend>
              <div className="grid gap-2.5 @xl:grid-cols-2">{[true, false].map((yes) => <ChoiceCard key={String(yes)} data-person-only="" data-agent-confirm="Only a person can do this" className="min-h-13" selected={c.agree === yes} disabled={!c.read} onClick={(_: unknown, details?: { source?: string }) => { if (details?.source !== "agent") c.choose(yes) }}>{yes ? "Yes, I agree" : "No, I do not agree"}</ChoiceCard>)}</div>
              {c.agree && <Field invalid={!!c.nameError} agentSecret><FieldLabel>Type your full name to sign</FieldLabel><Input data-person-only="" data-agent-confirm="Only a person can do this" autoComplete="off" value={c.name} onValueChange={c.sign} /><FieldError>{c.nameError}</FieldError></Field>}
              <div className="flex flex-wrap items-center justify-between gap-4"><span className="text-muted-foreground">{`Signed in as ${signer}. Wording version ${wording.version}`}</span><Button personOnly disabled={!c.ready} onClick={() => c.save(wording)}>Save my answer</Button></div>
            </fieldset>
          </>
        )}
        {c.error && <Alert variant="destructive" title="Not saved." className="py-3">{c.error}</Alert>}
        {c.message && <Alert role="status" className="py-3">{c.message}</Alert>}
        {!item && !handoff && <p className="text-muted-foreground">Pick something on the left to read and decide.</p>}
      </div>
      </div>
    </Card>
  )
}

export { Consent, type ConsentProps }
