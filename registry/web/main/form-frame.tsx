"use client"

import * as React from "react"

import { CheckIcon, ChevronLeftIcon, LinkIcon } from "../../shared/icons"
import { RedoIcon, UndoIcon } from "../../shared/main-icons"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { IconButton, PillLink } from "./parts"

type FormFrameProps = {
  title: string
  /** Such as "Saved". */
  saved?: string
  /** The parts of the editor. */
  sections: { label: string; href: string; current?: boolean }[]
  onBack: () => void
  /** Leave one out while there is nothing to undo or redo. */
  onUndo?: () => void
  onRedo?: () => void
  onShare: () => void
  /** Puts the form in front of patients. */
  onPublish: () => unknown
}
/** The page around a form editor. */
function FormPage({ title, saved, sections, onBack, onUndo, onRedo, onShare, onPublish, className, children }: FormFrameProps & { className?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-sm text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-card px-3 pt-3 pb-2.5 @min-[900px]/main:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3"><IconButton icon={ChevronLeftIcon} label="Back to all forms" onClick={onBack} /><h1 className="text-xl/6.5 font-semibold tracking-[-0.3px] @max-[440px]/main:text-lg/6 @min-[1200px]/main:whitespace-nowrap">{title}</h1><Status kind="draft" className="@max-[440px]/main:hidden" />{saved && <span aria-live="polite" className="hidden items-center gap-1.5 whitespace-nowrap text-muted-foreground @min-[700px]/main:flex"><Icon icon={CheckIcon} size={16} />{saved}</span>}</div>
        <nav aria-label="Form" className="order-last -mx-1 flex basis-full items-center gap-1 overflow-x-auto px-1 [scrollbar-width:none] @min-[1200px]/main:order-none @min-[1200px]/main:mx-0 @min-[1200px]/main:basis-auto @min-[1200px]/main:overflow-visible @min-[1200px]/main:px-0">{sections.map((s) => <PillLink key={s.label} href={s.href} current={s.current}>{s.label}</PillLink>)}</nav>
        <div className="flex items-center justify-end gap-2 @min-[1200px]/main:flex-1"><IconButton icon={UndoIcon} label="Undo" disabled={!onUndo} onClick={onUndo} className="@max-[560px]/main:hidden" /><IconButton icon={RedoIcon} label="Redo" disabled={!onRedo} onClick={onRedo} className="@max-[560px]/main:hidden" /><Button variant="secondary" onClick={onShare} className="@max-[560px]/main:hidden"><Icon icon={LinkIcon} size={20} />Share</Button><Button agentConfirm="Puts this form in front of patients" onClick={onPublish}>Publish</Button></div>
      </header>
      <main className={cn("flex min-h-0 flex-1 flex-col", className)}>{children}</main>
    </div>
  )
}

export { FormPage, type FormFrameProps }
