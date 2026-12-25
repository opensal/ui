"use client"

import * as React from "react"

import { useProblemEntry, type NewProblem } from "../../shared/blocks/record"
import { codeOf, problemDetail, type Coded, type Problem, type SaveOptions, type SaveResult } from "../../shared/clinical"
import { ProblemListIcon } from "../../shared/icons"
import { Combobox } from "../ui/combobox"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { AddForm, Block, RecordRow, RecordRows, type BlockProps } from "./record-list"

type ProblemsProps = Omit<BlockProps, "children"> & {
  problems: Problem[]
  /** What can be picked, each with its code. Change it from `onSearch` when the list is on a server. */
  options?: Coded[]
  onSearch?: (query: string) => void
  onAdd?: (problem: NewProblem, options: SaveOptions) => SaveResult | Promise<SaveResult>
  onWithdraw?: (problem: Problem) => unknown
  defaultOpen?: boolean
}

function Problems({ problems, options = [], onSearch, onAdd, onWithdraw, defaultOpen, title = "Problems", ...props }: ProblemsProps) {
  const entry = useProblemEntry(problems, onAdd ?? (() => ({ error: "" })), defaultOpen), { draft, set, problem } = entry, idOf = (c: Coded) => codeOf(c) ?? c.text
  return (
    <Block title={title} {...props}>
      <RecordRows empty="None recorded">{problems.map((p) => <RecordRow key={p.id} icon={ProblemListIcon} name={p.problem.text} detail={problemDetail(p)} pending={p.review === "pending"} onWithdraw={onWithdraw && (() => { entry.forget(); return onWithdraw(p) })} />)}</RecordRows>
      {onAdd && (
        <AddForm entry={entry} label="Add problem" agentConfirm={`Sends ${draft.problem?.text ?? "a problem"} to the clinic for review`}>
          <Field invalid={!!problem("problem")}>
            <FieldLabel>Problem</FieldLabel>
            <Combobox search placeholder="Search by name or code" options={options.map((o) => ({ value: idOf(o), label: o.text, detail: codeOf(o) }))} value={draft.problem ? idOf(draft.problem) : null} onValueChange={(id) => set({ problem: options.find((o) => idOf(o) === id) ?? null })} onQueryChange={(typed) => { if (typed && typed !== draft.typed) set({ typed }); onSearch?.(typed) }} />
            <FieldError>{problem("problem")}</FieldError>
          </Field>
          <Field invalid={!!problem("since")}><FieldLabel>Since</FieldLabel><Input placeholder="Year, if known" autoComplete="off" inputMode="numeric" value={draft.since} onValueChange={(since) => set({ since })} /><FieldError>{problem("since")}</FieldError></Field>
        </AddForm>
      )}
    </Block>
  )
}

export { Problems, type ProblemsProps }
