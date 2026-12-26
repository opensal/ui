"use client"

import * as React from "react"

import { LockIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { Button } from "../ui/button"
import { Field, FieldLabel, Textarea } from "../ui/field"
import { Icon } from "../ui/icon"
import { VisitCard, type VisitCardProps } from "./visit"

type SessionNoteProps = Omit<VisitCardProps, "title" | "children" | "onChange"> & {
  title?: string
  parts: { id: string; label: string; placeholder?: string }[]
  values: Record<string, string>
  onValueChange: (id: string, value: string) => void
  /** "Saved 2 min ago". Say it only when your app has saved. */
  saved?: string
  /** Shows the row about private notes. Use it only when your app keeps them out of the record and away from agents. Only a person can open them. */
  onOpenPrivateNotes?: () => unknown
}

/** The note of a session, in four plain parts. It stays a draft until a clinician signs it in your own system. */
function SessionNote({ title = "Session note", parts, values, onValueChange, saved, onOpenPrivateNotes, ...props }: SessionNoteProps) {
  return (
    <VisitCard title={title} action={<div className="flex items-center gap-2.5"><Status kind="draft" />{saved && <span className="text-muted-foreground">{saved}</span>}</div>} {...props}>
      <div className="grid gap-3.5 sm:grid-cols-2">{parts.map((p) => <Field key={p.id}><FieldLabel>{p.label}</FieldLabel><Textarea className="h-auto min-h-19 resize-none field-sizing-content" placeholder={p.placeholder} value={values[p.id] ?? ""} onValueChange={(v) => onValueChange(p.id, v)} /></Field>)}</div>
      {onOpenPrivateNotes && (
        <div className="flex flex-wrap items-center gap-3 rounded-inset bg-muted px-3.5 py-3">
          <Icon icon={LockIcon} size={20} className="text-status-draft" />
          <p className="min-w-48 flex-1"><b className="font-semibold">Private notes are kept apart.</b> They aren’t part of the record, and no agent can read them.</p>
          <Button variant="secondary" personOnly onClick={onOpenPrivateNotes} className="border-border-strong bg-card hover:bg-background">Open private notes</Button>
        </div>
      )}
    </VisitCard>
  )
}

export { SessionNote, type SessionNoteProps }
