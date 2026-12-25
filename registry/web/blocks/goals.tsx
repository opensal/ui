"use client"

import * as React from "react"

import { goalPart, useGoalEntry, type Goal, type NewGoal } from "../../shared/blocks/care"
import type { SaveOptions, SaveResult } from "../../shared/clinical"
import { Status } from "../clinical/status"
import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { AddForm, Block, type BlockProps } from "./record-list"

type GoalsProps = Omit<BlockProps, "children"> & { goals: Goal[]; /** The patient's first name, for "Rowan chose this goal". */ patientName: string; onAdd?: (goal: NewGoal, options: SaveOptions) => SaveResult | Promise<SaveResult>; onMet?: (goal: Goal, met: boolean) => unknown }

/** The patient's goals, in their words. A new one needs their agreement. */
function Goals({ goals, patientName, onAdd, onMet, title = "Goals", description = "In the patient’s own words.", ...props }: GoalsProps) {
  const e = useGoalEntry(goals, onAdd ?? (() => ({ error: "" }))), { draft: d, set, problem } = e, agree = React.useId()
  return (
    <Block title={title} description={description} {...props}>
      {!goals.length ? <p className="border-t border-border pt-3 text-muted-foreground">No goals yet</p> : <ul>{goals.map((g) => {
        const part = g.met ? null : goalPart(g)
        return (
          <li key={g.id} className="flex flex-col gap-2 border-t border-border py-3.5">
            <div className="flex items-start gap-2.5"><b className="flex-1 font-semibold">{g.text}</b>{g.met && <Status kind="normal">Met</Status>}</div>
            {part !== null && <div role="progressbar" aria-label={g.text} aria-valuemin={0} aria-valuemax={100} aria-valuenow={part} aria-valuetext={g.detail} className="h-2 overflow-hidden rounded-sm bg-border"><div className="h-full rounded-sm bg-primary" style={{ width: `${part}%` }} /></div>}
            <div className="flex justify-between gap-3 text-muted-foreground"><span>{g.detail}</span><span className="whitespace-nowrap">{g.due}</span></div>
            {onMet && <Button variant="link" size="link" className="self-start" aria-label={`${g.met ? "Reopen" : "Mark as met"}: ${g.text}`} onClick={() => onMet(g, !g.met)}>{g.met ? "Reopen" : "Mark as met"}</Button>}
          </li>
        )
      })}</ul>}
      {onAdd && (
        <AddForm entry={e} label="Add goal" submitLabel="Add goal" agentConfirm={`Adds the goal "${d.text.trim()}"`}>
          <Field invalid={!!problem("text")}><FieldLabel>What do you want to do?</FieldLabel><Input placeholder="For example, garden again" autoComplete="off" value={d.text} onValueChange={(text) => set({ text })} /><FieldError>{problem("text")}</FieldError></Field>
          <Field><FieldLabel>How will we know?</FieldLabel><Input placeholder="A number or a sign" autoComplete="off" value={d.detail} onValueChange={(detail) => set({ detail })} /></Field>
          <Field><FieldLabel>By when</FieldLabel><Input placeholder="For example, June 2027" autoComplete="off" value={d.due} onValueChange={(due) => set({ due })} /></Field>
          <label className="flex cursor-pointer items-start gap-2.5"><Checkbox className="size-5.5 rounded-chip aria-checked:shadow-none" aria-describedby={agree} checked={d.agreed} onCheckedChange={(v) => set({ agreed: v === true })} /><span>{patientName} chose this goal</span></label>
          {problem("agreed") && <span id={agree} role="alert" className="text-destructive">{problem("agreed")}</span>}
        </AddForm>
      )}
    </Block>
  )
}

export { Goals, type GoalsProps }
