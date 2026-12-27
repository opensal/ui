"use client"

import * as React from "react"

import { BODY } from "../../shared/art/scenes"
import { CapsuleIcon, CheckIcon, ChevronRightIcon, CloseIcon, CopyIcon, PlusIcon, TrashIcon } from "../../shared/icons"
import { changeQuestion, copyQuestion, fillsChart, pickMany, removeQuestion, waits, type ChartQuestion } from "../../shared/main/form"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Switch } from "../ui/switch"
import { FormPage, type FormFrameProps } from "./form-frame"
import { HUES, IconButton, Picture, PillButton, POP, Press, RING, useWide } from "./parts"

type Medicine = { name: string; dose: string }
type FormChartScreenProps = FormFrameProps & {
  questions: ChartQuestion[]
  onQuestionsChange: (questions: ChartQuestion[]) => void
  defaultOpen?: string
  /** Made-up answers, so you can try the question. */
  trial: { medicines: Medicine[]; suggestions: Medicine[]; allergies: string[]; none: string; picked: string[] }
  /** "She" or "They", for the panel on the right. */
  who?: string
  onAddQuestion: () => void
  /** Opens the rule for when a question is shown. */
  onChangeRule: (question: ChartQuestion) => void
}

/** An intake form editor that shows where each answer lands in the chart. */
function FormChartScreen({ questions, onQuestionsChange, defaultOpen, trial, who = "They", onAddQuestion, onChangeRule, ...frame }: FormChartScreenProps) {
  const [ref, wide] = useWide(900), [open, setOpen] = React.useState(defaultOpen ?? questions[0].id), [medicines, setMedicines] = React.useState(trial.medicines), [allergies, setAllergies] = React.useState(trial.picked), id = React.useId()
  const at = Math.max(0, questions.findIndex((q) => q.id === open)), q = questions[at], hue = HUES[q.hue], check = waits(q), change = (c: Partial<ChartQuestion>) => onQuestionsChange(changeQuestion(questions, q.id, c)), groups = [...new Set(questions.map((x) => x.group))]
  const answer = q.kind === "medicines" ? medicines.map((m) => m.name).join(" and ") || "Nothing" : q.kind === "allergies" ? allergies.join(", ") || "No answer yet" : q.example
  const lands = !q.goesTo ? "Nowhere in the chart yet" : q.kind === "medicines" || q.kind === "allergies" ? `${answer}, reported by ${who.toLowerCase() === "she" ? "her" : who.toLowerCase() === "he" ? "him" : "them"}` : (q.becomes ?? answer)
  const item = (x: ChartQuestion) => <Press key={x.id} aria-pressed={x.id === q.id} onClick={() => setOpen(x.id)} className={cn("flex min-h-11.5 cursor-pointer items-center gap-3 rounded-full px-3 text-left font-semibold transition-colors duration-500 motion-reduce:transition-none", RING, wide ? "w-full" : "shrink-0 border border-border bg-card px-4", x.id === q.id ? "bg-accent text-accent-foreground" : "text-status-draft hover:bg-muted")}><Icon icon={x.icon} size={19} /><span className="min-w-0 flex-1 whitespace-nowrap">{x.short}</span>{x.goesTo && <Icon icon={CheckIcon} size={17} strokeWidth={2} label="Goes to the chart" className="text-green-foreground" />}</Press>
  return (
    <div ref={ref} className="@container/main min-w-0 flex-1"><FormPage {...frame} className={wide ? "p-5 px-6" : "px-4 py-4"}>
      <div className="grid flex-1 gap-5 @min-[900px]/main:grid-cols-[268px_minmax(0,1fr)] @min-[1240px]/main:grid-cols-[268px_minmax(0,1fr)_344px]">
        {wide ? <Card role="group" aria-label="Questions" className="gap-0 px-2.5 pt-1 pb-3 @max-[1240px]/main:row-span-2">{groups.map((g) => <React.Fragment key={g}><h2 className="px-3 pt-3.5 pb-1.5 text-[13px]/4.5 text-muted-foreground">{g}</h2>{questions.filter((x) => x.group === g).map(item)}</React.Fragment>)}<PillButton onClick={onAddQuestion} className="mt-2.5 self-start text-accent-foreground"><Icon icon={PlusIcon} />Add a question</PillButton><div className="mt-auto rounded-[24px] bg-green-surface px-4 py-3"><b className="font-semibold">{fillsChart(questions)}</b><p className="text-[13px]/4.5 text-green-foreground">Nobody has to type them again</p></div></Card>
          : <div role="group" aria-label="Questions" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]">{questions.map(item)}<PillButton onClick={onAddQuestion} className="h-11.5 shrink-0 text-accent-foreground"><Icon icon={PlusIcon} />Add a question</PillButton></div>}
        <section aria-label="The question, as they see it" className={cn("flex min-h-150 min-w-0 flex-col rounded-[32px] transition-colors duration-500 motion-reduce:transition-none", hue.surface, wide ? "px-14 pt-10 pb-7" : "px-5 pt-6 pb-5")}>
          <span className={cn("font-semibold", hue.text)}>{at + 1} of {questions.length}</span><label htmlFor={id} className="sr-only">Question</label>
          <textarea id={id} rows={1} value={q.text} onChange={(e) => change({ text: e.target.value.replace(/\n/g, " ") })} className={cn("mt-1.5 mb-1 -ml-0.5 field-sizing-content resize-none rounded-[12px] bg-transparent font-bold tracking-[-1.4px]", RING, wide ? "text-[42px]/12" : "text-[30px]/9 tracking-[-0.8px]")} /><p className="mb-5.5 text-lg/6.5">{q.help}</p>
          {q.kind === "medicines" ? <>{medicines.map((m) => <div key={m.name} className="mb-2.5 flex min-h-15 items-center gap-3 rounded-[30px] bg-card pr-2.5 pl-4.5"><Icon icon={CapsuleIcon} size={22} className="text-teal-foreground" /><span className="min-w-0 flex-1 text-[17px]/5"><b className="font-semibold">{m.name}</b> <span className="text-muted-foreground">{m.dose}</span></span><IconButton icon={CloseIcon} size={18} label={`Remove ${m.name}`} onClick={() => setMedicines(medicines.filter((x) => x !== m))} /></div>)}<div className="mt-1 flex flex-wrap items-center gap-2">{trial.suggestions.filter((s) => !medicines.some((m) => m.name === s.name)).map((s) => <PillButton key={s.name} onClick={() => setMedicines([...medicines, s])} className="h-11.5 bg-card text-base/5 text-teal-foreground">+ {s.name}</PillButton>)}</div></>
            : q.kind === "allergies" ? <div role="group" aria-label={q.text} className="flex flex-wrap items-center gap-2.5">{trial.allergies.map((a) => { const on = allergies.includes(a); return <PillButton key={a} aria-pressed={on} onClick={() => setAllergies(pickMany(allergies, a, trial.none))} className={cn("h-13.5 px-5.5 text-[17px]/5 text-rose-foreground", on ? "bg-rose-solid text-primary-foreground hover:bg-rose-solid hover:text-primary-foreground" : "bg-card")}>{a}</PillButton> })}</div>
              : q.kind === "body" ? <div className="relative mx-auto h-105 w-82.5 overflow-hidden"><Picture picture={{ ...BODY, height: 330 }} width={330} height={419} className="overflow-hidden" /><span role="img" aria-label="Left shoulder, picked" className={cn("absolute top-32 left-51.25 flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground outline-5 outline-blue-soft", POP)}><Icon icon={CheckIcon} size={22} strokeWidth={2} /></span></div>
                : <div className="min-h-15 rounded-[30px] bg-card p-5 text-[17px]/5">{q.example}</div>}
          <div className="mt-auto flex justify-between pt-6"><Button variant="secondary" disabled={at === 0} onClick={() => setOpen(questions[at - 1].id)} className="h-12.5 border-transparent bg-card px-4.5 text-base/5 disabled:bg-transparent">Back</Button><Button disabled={at === questions.length - 1} onClick={() => setOpen(questions[at + 1].id)} className="h-12.5 px-8.5 text-base/5">Next</Button></div>
        </section>
        <Card aria-live="polite" aria-label="Where the answer goes" className="gap-0 px-5.5 py-5"><h2 className="text-lg/6 font-semibold">Where the answer goes</h2><div className="mt-3.5 rounded-[24px] bg-background px-4.5 py-4"><span className="text-[13px]/4.5 text-muted-foreground">{who} {who === "They" ? "answer" : "answers"}</span><p className="text-base/5.75 font-semibold">{answer}</p></div><div aria-hidden="true" className="flex h-9.5 items-center justify-center text-accent-foreground"><Icon icon={ChevronRightIcon} size={24} strokeWidth={2} className="rotate-90" /></div><div className="rounded-[24px] bg-accent px-4.5 py-4"><span className="text-[13px]/4.5 font-semibold text-accent-foreground">{q.goesTo ?? "Only on the form"}</span><p className="text-base/5.75 font-semibold">{lands}</p><div className="mt-2.5"><Status kind={check ? "pending" : "normal"}>{check ? "Waits for a clinician" : "Filled in right away"}</Status></div></div>
          <div className="mt-4.5"><Row name="A clinician checks it first" note="Always on for health answers"><Switch aria-label="A clinician checks it first" checked={check} disabled={!!q.health} onCheckedChange={(on: boolean) => change({ checkFirst: on })} /></Row><Row name="Must answer"><Switch aria-label="Must answer" checked={!!q.required} onCheckedChange={(on: boolean) => change({ required: on })} /></Row><Row name="Show only if" note={q.showIf}><Button variant="secondary" onClick={() => onChangeRule(q)} className="h-9.5">Change</Button></Row></div>
          <div className="mt-auto flex gap-2 pt-5"><Button variant="secondary" onClick={() => { const n = copyQuestion(questions, q.id); onQuestionsChange(n.questions); setOpen(n.open) }} className="flex-1"><Icon icon={CopyIcon} size={20} />Copy</Button><Button variant="destructive" disabled={questions.length < 2} agentConfirm={`Deletes the question: ${q.text}`} onClick={() => { const n = removeQuestion(questions, q.id); onQuestionsChange(n.questions); setOpen(n.open) }} className="flex-1"><Icon icon={TrashIcon} size={20} />Delete</Button></div></Card>
      </div>
    </FormPage></div>
  )
}
const Row = ({ name, note, children }: { name: string; note?: string; children: React.ReactNode }) => <div className="flex min-h-14.25 items-center justify-between gap-3 border-t border-border"><span><b className="font-semibold">{name}</b>{note && <><br /><span className="text-[13px]/4.5 text-muted-foreground">{note}</span></>}</span>{children}</div>

export { FormChartScreen, type FormChartScreenProps }
export type { ChartQuestion } from "../../shared/main/form"
