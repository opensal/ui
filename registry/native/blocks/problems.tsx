import * as React from "react"
import { Pressable, View } from "react-native"

import { useProblemEntry, type NewProblem } from "../../shared/blocks/record"
import { codeOf, problemDetail, type Coded, type Problem, type SaveOptions, type SaveResult } from "../../shared/clinical"
import { PlusIcon, ProblemListIcon } from "../../shared/icons"
import { searchOptions } from "../../shared/search"
import { Button } from "../ui/button"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"
import { Failed, RecordRow, RowCard, Said } from "./record-list"

type ProblemsProps = Insets & { problems: Problem[]; /** What can be picked, each with its code. */ options?: Coded[]; onSearch?: (query: string) => void; onAdd?: (problem: NewProblem, options: SaveOptions) => SaveResult | Promise<SaveResult>; onWithdraw?: (problem: Problem) => unknown; onBack?: () => void; title?: string }

function Problems({ problems, options = [], onSearch, onAdd, onWithdraw, onBack, title = "Problems", top, bottom }: ProblemsProps) {
  const e = useProblemEntry(problems, onAdd ?? (() => ({ error: "" }))), { draft, set, problem } = e, hits = draft.typed.trim() && !draft.problem ? searchOptions(options.map((o) => ({ label: o.text, detail: codeOf(o), coded: o })), draft.typed).slice(0, 4) : []
  return (
    <Screen title={title} onBack={onBack} top={top} bottom={bottom} footer={onAdd && !e.open && <Button variant="secondary" size="lg" onPress={e.start}><Icon icon={PlusIcon} size={20} />Add a problem</Button>}>
      <RowCard empty="None recorded">{problems.map((p) => <RecordRow key={p.id} icon={ProblemListIcon} name={p.problem.text} detail={problemDetail(p)} pending={p.review === "pending"} onWithdraw={onWithdraw && (() => { e.forget(); return onWithdraw(p) })} />)}</RowCard>
      {e.open && (
        <View role="group" aria-label="Add a problem" className="gap-4 rounded-inset bg-background p-4">
          <Field invalid={!!problem("problem")}><FieldLabel>Problem</FieldLabel><Input placeholder="Search by name or code" autoComplete="off" autoCorrect={false} value={draft.problem?.text ?? draft.typed} onChangeText={(typed) => { set({ typed, problem: null }); onSearch?.(typed) }} /><FieldError>{problem("problem") ?? ""}</FieldError></Field>
          {hits.length > 0 && <View aria-label="Matching problems" className="-mt-2.5 rounded-panel border border-border bg-popover p-2 shadow-floating">{hits.map((h) => <Pressable key={h.label} role="button" aria-label={`${h.label}, ${h.detail ?? ""}`} onPress={() => set({ problem: h.coded })} hitSlop={1} className="min-h-10.5 flex-row items-center gap-2.5 rounded-full px-3.5 active:bg-accent"><Text className="flex-1 text-sm/5 font-medium">{h.label}</Text><Text className="text-sm/5 font-medium text-muted-foreground tabular-nums">{h.detail}</Text></Pressable>)}</View>}
          <Field invalid={!!problem("since")}><FieldLabel>Since</FieldLabel><Input placeholder="Year, if known" inputMode="numeric" value={draft.since} onChangeText={(since) => set({ since })} /><FieldError>{problem("since") ?? ""}</FieldError></Field>
          <Failed>{e.error}</Failed>
          <View className="flex-row gap-2"><Button className="h-11" onPress={e.submit}>Send for review</Button><Button variant="ghost" className="h-11" onPress={e.cancel}>Cancel</Button></View>
        </View>
      )}
      <Said entry={e} />
    </Screen>
  )
}

export { Problems, type ProblemsProps }
