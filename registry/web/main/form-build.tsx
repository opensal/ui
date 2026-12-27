"use client"

import * as React from "react"

import { SmartphoneIcon } from "../../shared/app-icons"
import { ChevronRightIcon, CloseIcon, CopyIcon, EditIcon, PlusIcon, PrinterIcon, TrashIcon } from "../../shared/icons"
import { GripIcon, StarIcon } from "../../shared/main-icons"
import { addQuestion, changeQuestion, copyQuestion, KIND_NAMES, moveQuestion, PALETTE, removeQuestion, type FormQuestion } from "../../shared/main/form"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { Switch } from "../ui/switch"
import { FormPage, type FormFrameProps } from "./form-frame"
import { IconButton, PillButton, Press, RING, useWide } from "./parts"

type FormBuildScreenProps = FormFrameProps & {
  page: { at: number; of: number; title: string; detail: string }
  questions: FormQuestion[]
  onQuestionsChange: (questions: FormQuestion[]) => void
  /** The question that is open at the start. */
  defaultOpen?: string
}

/** An intake form editor where you see the patient's phone while you write. */
function FormBuildScreen({ page, questions, onQuestionsChange, defaultOpen, ...frame }: FormBuildScreenProps) {
  const [ref, wide] = useWide(1160), [open, setOpen] = React.useState(defaultOpen ?? questions[0]?.id), [show, setShow] = React.useState<"build" | "see">("build"), [paper, setPaper] = React.useState<"phone" | "paper">("phone")
  const put = ({ questions: next, open: id }: { questions: FormQuestion[]; open: string }) => { onQuestionsChange(next); setOpen(id) }
  const add = (item: Parameters<typeof addQuestion>[2]) => put(addQuestion(questions, open, item)), at = Math.max(0, questions.findIndex((q) => q.id === open))
  const palette = wide ? (
    <Card role="group" aria-label="Add a question" className="w-52 shrink-0 gap-0 overflow-y-auto px-2.5 py-3.5">{PALETTE.map((g, i) => <React.Fragment key={g.group}><h2 className={cn("px-2.5 pb-1.5 text-[13px]/4.5 text-muted-foreground", i > 0 && "pt-3.5")}>{g.group}</h2>{g.items.map((t) => <Press key={t.label} aria-label={`Add a question: ${t.label}`} onClick={() => add(t)} className={cn("flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-full px-2.5 text-left font-semibold hover:bg-muted", RING)}><Icon icon={t.icon} size={19} className="text-muted-foreground" />{t.label}</Press>)}</React.Fragment>)}</Card>
  ) : <div role="group" aria-label="Add a question" className="flex shrink-0 gap-2 overflow-x-auto p-1 [scrollbar-width:none]">{PALETTE.flatMap((g) => g.items).map((t) => <Press key={t.label} aria-label={`Add a question: ${t.label}`} onClick={() => add(t)} className={cn("flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 font-semibold", RING)}><Icon icon={t.icon} size={19} className="text-muted-foreground" />{t.label}</Press>)}</div>
  const list = (
    <section aria-label="Questions" className="flex min-w-0 flex-1 flex-col gap-3 p-1">
      <div className="rounded-[26px] bg-primary px-6 py-4.5 text-primary-foreground"><span className="font-semibold">Page {page.at} of {page.of}</span><h2 className="text-[26px]/8 font-bold tracking-[-0.6px]">{page.title}</h2><p>{page.detail}</p></div>
      {questions.map((q, i) => q.id === questions[at].id ? <Open key={q.id} question={q} only={questions.length === 1} onChange={(c) => onQuestionsChange(changeQuestion(questions, q.id, c))} onMove={(by) => onQuestionsChange(moveQuestion(questions, q.id, by))} onCopy={() => put(copyQuestion(questions, q.id))} onRemove={() => put(removeQuestion(questions, q.id))} />
        : <section key={q.id} aria-label={q.text} className="rounded-[26px] border border-border bg-card px-5.5 pt-1.5 pb-2.5"><Grip onMove={(by) => onQuestionsChange(moveQuestion(questions, q.id, by))} /><Press onClick={() => setOpen(q.id)} className={cn("flex min-h-12.5 w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] pb-2 text-left", RING)}><span><b className="text-base/5 font-semibold">{q.text}</b>{q.required && " *"}<br /><span className="text-muted-foreground">{KIND_NAMES[q.kind]}. Goes to {q.goesTo}</span></span><Icon icon={EditIcon} className="text-muted-foreground" /></Press></section>)}
    </section>
  )
  const preview = (
    <aside aria-label="What they see" className={cn("flex w-full max-w-93 flex-col items-center gap-3", wide ? "shrink-0" : "mx-auto")}>
      <div className="flex w-full items-center justify-between"><h2 className="text-lg/6 font-semibold">What they see</h2><div role="group" aria-label="Preview as" className="flex w-39 gap-0.75 rounded-full bg-muted p-0.75">{([["phone", SmartphoneIcon, "Phone"], ["paper", PrinterIcon, "Paper"]] as const).map(([v, icon, label]) => <Press key={v} aria-label={label} aria-pressed={paper === v} onClick={() => setPaper(v)} className={cn("flex h-8.5 flex-1 cursor-pointer items-center justify-center rounded-full text-muted-foreground", RING, paper === v && "bg-segment text-foreground")}><Icon icon={icon} /></Press>)}</div></div>
      <div inert className={cn("w-full max-w-84.5", paper === "phone" ? "flex min-h-150 flex-1 rounded-[48px] bg-device p-2.25" : "rounded-[8px] border border-border-strong bg-card p-6")}>
        <div className={cn("flex min-w-0 flex-1 flex-col gap-3", paper === "phone" && "overflow-hidden rounded-[40px] bg-background px-4.5 pt-7.5")}>
          {paper === "phone" && <div className="h-2 shrink-0 rounded-full bg-blue-soft"><div className="h-2 rounded-full bg-primary" style={{ width: `${Math.round((page.at / page.of) * 102)}%` }} /></div>}
          <h3 className="text-[22px]/7 font-semibold tracking-[-0.4px]">{page.title}</h3>
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">{questions.map((q) => <Seen key={q.id} question={q} />)}</div>
          {paper === "phone" && <div className="-mx-4.5 border-t border-border bg-card px-4.5 pt-3 pb-4.5"><span className="flex h-11.5 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">Next</span></div>}
        </div>
      </div>
    </aside>
  )
  return (
    <div ref={ref} className="@container/main min-w-0 flex-1"><FormPage {...frame} className={wide ? "flex-row gap-6 px-6 py-5" : "gap-3 px-4 py-4"}>
      {wide ? <>{palette}{list}{preview}</> : <><Segmented aria-label="Show" value={show} onValueChange={setShow} options={[{ value: "build", label: "Questions" }, { value: "see", label: "What they see" }]} className="*:h-10" />{show === "build" ? <>{palette}{list}</> : preview}</>}
    </FormPage></div>
  )
}
const STEP = 64
/** Moves a question: drag it, or use the arrow keys. */
function Grip({ onMove }: { onMove: (by: 1 | -1) => void }) {
  const from = React.useRef<number | null>(null)
  return (
    <div role="button" tabIndex={0} aria-label="Move this question. Drag it, or press the up or down arrow key" className={cn("mx-auto flex h-4.5 w-16 cursor-grab touch-none items-center justify-center rounded-full text-input active:cursor-grabbing", RING)}
      onKeyDown={(e) => { if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return; e.preventDefault(); onMove(e.key === "ArrowUp" ? -1 : 1) }}
      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); from.current = e.clientY }}
      onPointerMove={(e) => { if (from.current === null) return; const far = e.clientY - from.current; if (Math.abs(far) > STEP) { from.current = e.clientY; onMove(far > 0 ? 1 : -1) } }}
      onPointerUp={() => { from.current = null }} onPointerCancel={() => { from.current = null }}><Icon icon={GripIcon} className="rotate-90" /></div>
  )
}

function Open({ question: q, only, onChange, onMove, onCopy, onRemove }: { question: FormQuestion; only: boolean; onChange: (change: Partial<FormQuestion>) => void; onMove: (by: 1 | -1) => void; onCopy: () => void; onRemove: () => void }) {
  const picks = q.kind === "one" || q.kind === "many", id = React.useId()
  return (
    <section aria-label={q.text} className="rounded-[26px] border border-accent-foreground bg-card px-5.5 pt-1.5 pb-2.5 outline outline-accent-foreground">
      <Grip onMove={onMove} />
      <div className="flex flex-wrap items-center gap-3"><input aria-label="Question" value={q.text} onChange={(e) => onChange({ text: e.target.value })} className={cn("h-12 min-w-0 flex-1 basis-50 rounded-full border border-input bg-card px-4 text-[17px]/5 font-semibold", RING)} /><span className="flex h-10 items-center gap-2 rounded-full bg-accent px-4 font-semibold text-accent-foreground">{KIND_NAMES[q.kind]}</span></div>
      <div className="px-1 pt-2 pb-1">{picks ? <>{q.options.map((o, i) => <div key={i} className="flex min-h-10.5 items-center gap-3"><span aria-hidden="true" className={cn("size-5 shrink-0 border-[1.5px] border-input", q.kind === "one" ? "rounded-full" : "rounded-[6px]")} /><input aria-label={`Answer ${i + 1}`} value={o} onChange={(e) => onChange({ options: q.options.map((x, n) => (n === i ? e.target.value : x)) })} className="h-9 min-w-0 flex-1 rounded-full bg-transparent text-sm outline-offset-0 focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:text-base" /><IconButton icon={CloseIcon} size={16} label={`Remove this answer: ${o}`} onClick={() => onChange({ options: q.options.filter((_, n) => n !== i) })} className="size-8.5" /></div>)}<PillButton onClick={() => onChange({ options: [...q.options, "Another answer"] })} className="-ml-2 text-accent-foreground"><Icon icon={PlusIcon} />Add an answer</PillButton></> : <p className="py-2.5 text-muted-foreground">{q.kind === "rate" ? "They tap 1 to 5 stars." : q.kind === "date" ? "They pick a day." : q.kind === "number" ? "They type a number." : q.kind === "file" ? "They take a photo or pick a file." : q.kind === "sign" ? "They sign with a finger, or type their name." : "They write their own answer."}</p>}</div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border pt-2"><span className="flex items-center gap-2 text-muted-foreground"><Icon icon={ChevronRightIcon} />Goes to <b className="font-semibold text-foreground">{q.goesTo}</b></span><div className="flex items-center gap-2"><span className="flex items-center gap-2.5 pr-2"><Switch aria-labelledby={id} checked={!!q.required} onCheckedChange={(on: boolean) => onChange({ required: on })} /><span id={id}>Must answer</span></span><IconButton icon={CopyIcon} label="Copy this question" onClick={onCopy} /><IconButton icon={TrashIcon} label="Delete this question" disabled={only} agentConfirm="Deletes this question" onClick={onRemove} /></div></div>
    </section>
  )
}
/** A question on the patient's screen. */
function Seen({ question: q }: { question: FormQuestion }) {
  return <div className="shrink-0"><p className="mb-2 text-base/5 font-semibold">{q.text}{q.required && " *"}</p>{q.kind === "one" ? q.options.map((o, i) => <div key={i} className="mb-1.5 flex h-10.5 items-center gap-2.5 rounded-full border border-border-strong bg-card px-3.5"><span className="size-4.5 shrink-0 rounded-full border-[1.5px] border-input" />{o}</div>) : q.kind === "many" ? <div className="flex flex-wrap items-center gap-1.5">{q.options.map((o, i) => <span key={i} className="flex h-9.5 items-center rounded-full bg-accent px-3.5 font-semibold text-accent-foreground">{o}</span>)}</div> : q.kind === "rate" ? <div className="flex items-center gap-2 text-amber">{[1, 2, 3, 4, 5].map((n) => <Icon key={n} icon={StarIcon} size={30} />)}</div> : <div className="h-11 rounded-full border border-border-strong bg-card" />}</div>
}

export { FormBuildScreen, type FormBuildScreenProps }
export type { FormQuestion, QuestionKind } from "../../shared/main/form"
