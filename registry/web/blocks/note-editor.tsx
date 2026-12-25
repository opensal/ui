"use client"

import * as React from "react"

import type { Clinician } from "../../shared/blocks/booking"
import { useNote, type NoteOptions } from "../../shared/blocks/note"
import { ClockIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Field, FieldLabel, Textarea } from "../ui/field"
import { Icon } from "../ui/icon"
import { Select } from "../ui/select"

type NoteEditorProps = Omit<React.ComponentProps<typeof Card>, "title" | "children"> & NoteOptions & { title: string; clinicians: Clinician[] }

const Tag = ({ className, ...props }: React.ComponentProps<"span">) => <span {...props} className={cn("inline-flex h-6.5 items-center rounded-chip border border-transparent bg-accent pr-2.25 pl-2 text-[13px]/4.5 font-semibold whitespace-nowrap text-accent-foreground", className)} />

/** A draft that goes to a clinician to sign. There is no way to sign from here. */
function NoteEditor({ title, clinicians, sections, defaultText, templates = [], defaultTemplate, suggestion, defaultSaved, onSave, onSend, onTakeBack, className, ...props }: NoteEditorProps) {
  const n = useNote({ sections, defaultText, templates, defaultTemplate, suggestion, defaultSaved, onSave, onSend, onTakeBack })
  return (
    <Card aria-label={title} {...props} className={cn("grid gap-0 overflow-hidden p-0 lg:grid-cols-[minmax(0,1fr)_388px]", className)}>
      <div className="flex min-w-0 flex-col gap-4 px-6 pt-5 pb-6">
        <div className="flex flex-wrap items-center gap-3"><h2 className="flex-1 text-lg/6 font-semibold">{title}</h2><span aria-live="polite" className="text-muted-foreground">{n.saved}</span>{n.sent ? <Tag className="gap-1.5 border-dashed border-status-pending-border bg-status-pending-surface text-status-pending"><Icon icon={ClockIcon} size={14} strokeWidth={2} />Waiting for signature</Tag> : <Status kind="draft" />}</div>
        {sections.map((s) => (
          <Field key={s.id} disabled={n.sent}>
            <div className="flex min-h-6.5 flex-wrap items-center gap-2.5"><FieldLabel>{s.label}</FieldLabel>{n.isUnchecked(s.id) && <><Tag>AI text, not checked</Tag><Button variant="link" size="link" personOnly aria-label={`I have checked ${s.label.toLowerCase()}`} onClick={() => n.markChecked(s.id)}>I have checked it</Button></>}</div>
            <Textarea className="h-25.5 disabled:text-status-draft" disabled={n.sent} value={n.text[s.id] ?? ""} onValueChange={(v) => n.write(s.id, v)} />
          </Field>
        ))}
      </div>
      <aside aria-label="Note tools" className="flex flex-col gap-4.5 border-border bg-background px-6 pt-5 pb-6 max-lg:border-t lg:border-l">
        {n.sent ? (
          <div role="status" className="flex flex-col gap-3.5"><b className="text-lg/6 font-semibold">{n.signer?.name} has the note</b><p className="text-muted-foreground">It opens for signing on the clinic’s own screen, with a second sign-in step. It stays a draft until then.</p>{onTakeBack && <Button variant="outline" className="self-start" onClick={n.takeBack}>Take it back to edit</Button>}{n.error && <Alert variant="destructive" className="py-3">{n.error}</Alert>}</div>
        ) : (
          <>
            {templates.length > 0 && <Field><FieldLabel>Template</FieldLabel><Select options={templates.map((t) => ({ value: t.id, label: t.name }))} value={n.template ?? null} onValueChange={n.pickTemplate} /></Field>}
            {n.suggestion && <div role="group" aria-label="Suggested text" className="flex flex-col gap-2.5 rounded-card border border-border bg-card p-4 shadow-card"><Tag className="self-start">Written by AI</Tag><p>{n.suggestion.text}</p><p className="text-muted-foreground">{`${n.suggestion.source} It is not in the note until you add it.`}</p><div className="flex gap-2"><Button variant="outline" onClick={n.addSuggestion}>Add to note</Button><Button variant="ghost" onClick={n.discardSuggestion}>Discard</Button></div></div>}
            <Field><FieldLabel>Who signs it</FieldLabel><Select options={[{ value: "none", label: "Choose a clinician" }, ...clinicians.map((c) => ({ value: c.id, label: c.name }))]} value={n.signer?.id ?? "none"} onValueChange={(id) => n.pickSigner(clinicians.find((c) => c.id === id) ?? null)} /></Field>
            {n.error && <Alert variant="destructive" className="py-3">{n.error}</Alert>}
            <div className="mt-auto flex flex-col gap-2"><Button agentConfirm={`Sends this note to ${n.signer?.name ?? "a clinician"} to sign`} onClick={n.send}>Send to clinician to sign</Button><Button variant="outline" agentConfirm="Saves this note as a draft" onClick={n.save}>Save draft</Button><p className="text-center text-muted-foreground">You cannot sign from here.</p></div>
          </>
        )}
      </aside>
    </Card>
  )
}

export { NoteEditor, type NoteEditorProps }
