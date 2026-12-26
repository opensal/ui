"use client"

import * as React from "react"

import type { Entry } from "../../shared/blocks/use-entry"
import { outcomeWords } from "../../shared/clinical"
import { PlusIcon, type IconShape } from "../../shared/icons"
import { Status } from "../clinical/status"
import { useKeepFocus } from "../lib/keep-focus"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"

type BlockProps = Omit<React.ComponentProps<typeof Card>, "title"> & { title?: string; description?: string }

/** The card a clinical block sits in, with its heading. */
function Block({ title, description, className, children, ...props }: BlockProps) {
  const keep = useKeepFocus()
  return <Card aria-label={title} {...keep} {...props} className={cn("@container w-full", className)}>{title && <BlockTitle description={description}>{title}</BlockTitle>}{children}</Card>
}
function BlockTitle({ description, className, children }: { description?: string; className?: string; children: React.ReactNode }) {
  return <div className={className}><h2 className="text-lg/6 font-semibold">{children}</h2>{description && <p className="mt-0.5 text-pretty text-muted-foreground">{description}</p>}</div>
}

type RowProps = { icon: IconShape; name: string; detail?: string; pending?: boolean; /** Only something nobody has accepted yet can be taken back. */ onWithdraw?: () => unknown }
function RecordRow({ icon, name, detail, pending, onWithdraw }: RowProps) {
  return (
    <li className="flex items-start gap-3 border-t border-border py-3">
      <Icon icon={icon} size={22} className="mt-px box-content text-muted-foreground" />
      <span className="min-w-0 flex-1"><b className="font-semibold">{name}</b><br /><span className="text-muted-foreground">{detail}</span></span>
      {pending && <span className="flex flex-col items-end gap-1"><Status kind="pending" />{onWithdraw && <Button variant="link" size="link" aria-label={`Withdraw ${name}`} agentConfirm={`Takes back ${name}, which is waiting for review`} onClick={onWithdraw}>Withdraw</Button>}</span>}
    </li>
  )
}
function RecordRows({ empty, children }: { /** Say what empty means. "None recorded" is not the same as "none". */ empty: string; children: React.ReactNode[] }) {
  return children.length ? <ul>{children}</ul> : <p className="border-t border-border py-3 text-muted-foreground">{empty}</p>
}

type AddFormProps<D extends object> = { entry: Entry<D>; label: string; submitLabel?: string; /** What an agent has to show a person before it sends. */ agentConfirm: string; children: React.ReactNode }
/** The form under a list. It says what happened to the entry, and keeps the words when nothing was saved. */
function AddForm<D extends object>({ entry, label, submitLabel = "Send for review", agentConfirm, children }: AddFormProps<D>) {
  const said = entry.sent && outcomeWords(entry.sent.name, entry.sent.outcome)
  return (
    <>
      {entry.open ? (
        <div role="group" aria-label={label} data-focus-next="" className="flex flex-col gap-4 rounded-inset bg-background p-4">
          {children}
          {entry.error && <Alert variant="destructive" title="Not saved." className="py-3">{entry.error}</Alert>}
          <div className="flex gap-2"><Button agentConfirm={agentConfirm} onClick={entry.submit}>{submitLabel}</Button><Button variant="ghost" onClick={entry.cancel}>Cancel</Button></div>
        </div>
      ) : <div><Button variant="secondary" data-focus-next="" onClick={entry.start}><Icon icon={PlusIcon} />{label}</Button></div>}
      <div role="status" className={cn(!said && "hidden")}>{said && <Alert role="presentation" title={said.title} className="py-3">{said.text}</Alert>}</div>
    </>
  )
}

export { AddForm, Block, BlockTitle, RecordRow, RecordRows, type BlockProps }
