"use client"

import * as React from "react"

import { taskDetail, unowned, type CareProblem, type CareTask } from "../../shared/blocks/care"
import { cn } from "../lib/utils"
import { Checkbox } from "../ui/checkbox"
import { Segmented } from "../ui/segmented"
import { Select } from "../ui/select"
import { Block, BlockTitle, type BlockProps } from "./record-list"

type CarePlanProps = Omit<BlockProps, "children"> & { problems: CareProblem[]; /** Everyone who can own a task, the patient included. */ people: string[]; onDone?: (task: CareTask, done: boolean) => unknown; onOwner?: (task: CareTask, owner: string) => unknown }

/** Tasks under each problem. A task nobody owns can't be ticked, and says so. */
function CarePlan({ problems, people, onDone, onOwner, title = "Care plan", description = "Every task has one owner and a date.", ...props }: CarePlanProps) {
  const [person, setPerson] = React.useState("everyone"), missing = unowned(problems)
  return (
    <Block aria-label={title} {...props}>
      <div className="flex flex-wrap items-center gap-4"><BlockTitle description={description} className="flex-1">{title}</BlockTitle>{missing && <span aria-live="polite" className="font-semibold text-status-pending">{missing}</span>}<Segmented size="lg" className="overflow-x-auto [&>button]:px-3.5" aria-label="Show tasks for" options={[{ value: "everyone", label: "Everyone" }, ...people.map((p) => ({ value: p, label: p }))]} value={person} onValueChange={setPerson} /></div>
      <div className="grid items-start gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
        {problems.map((p) => {
          const tasks = p.tasks.filter((t) => person === "everyone" || t.owner === person)
          return (
            <div key={p.id} role="group" aria-label={p.name} className="min-w-0 rounded-inset border border-border bg-card px-4.5 pt-4 pb-2">
              <h3 className="text-base/5.5 font-semibold">{p.name}</h3><p className="pb-3 text-muted-foreground">{p.aim}</p>
              {tasks.length ? <ul>{tasks.map((t) => (
                <li key={t.id} className="flex gap-3 border-t border-border py-3">
                  <Checkbox className="size-5.5 rounded-chip disabled:border-border-strong" aria-label={`Done: ${t.text}`} agentConfirm={`${t.done ? "Marks as not done" : "Marks as done"}: ${t.text}`} checked={!!t.done} disabled={!t.owner || !onDone} onCheckedChange={(v) => onDone?.(t, v === true)} />
                  <div className="min-w-0 flex-1">
                    <span className={cn(t.done && "text-muted-foreground")}>{t.text}</span><br /><span className="text-muted-foreground">{taskDetail(t)}</span>{t.overdue && !t.done && <span className="font-semibold text-destructive"> Overdue</span>}
                    {!t.owner && onOwner && <Select className="mt-2" aria-label={`Owner for ${t.text}`} agentConfirm={`Gives this task an owner: ${t.text}`} options={[{ value: "none", label: "Nobody owns this yet" }, ...people.map((o) => ({ value: o, label: o }))]} value="none" onValueChange={(o) => { if (o !== "none") onOwner(t, o) }} />}
                  </div>
                </li>
              ))}</ul> : <p className="border-t border-border py-3 text-muted-foreground">Nothing here for this person.</p>}
            </div>
          )
        })}
      </div>
    </Block>
  )
}

export { CarePlan, type CarePlanProps }
