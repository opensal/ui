import * as React from "react"
import { View } from "react-native"

import { goalPart, useGoalEntry, type Goal, type NewGoal } from "../../shared/blocks/care"
import type { SaveOptions, SaveResult } from "../../shared/clinical"
import { PlusIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Checkbox } from "../ui/checkbox"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"
import { Failed } from "./record-list"

type GoalsProps = Insets & { goals: Goal[]; onAdd?: (goal: NewGoal, options: SaveOptions) => SaveResult | Promise<SaveResult>; onMet?: (goal: Goal, met: boolean) => unknown; title?: string; onBack?: () => void }

/** The patient's own goals, on the patient's own phone. */
function Goals({ goals, onAdd, onMet, title = "Your goals", onBack, top, bottom }: GoalsProps) {
  const e = useGoalEntry(goals, onAdd ?? (() => ({ error: "" }))), { draft: d, set, problem } = e
  return (
    <Screen title={title} onBack={onBack} top={top} bottom={bottom}>
      <Card className="gap-3.5 px-4 pt-0 pb-4">
        <View className="-mt-px">{goals.map((g) => {
          const part = g.met ? null : goalPart(g)
          return (
            <View key={g.id} className="gap-2 border-t border-border py-3.5">
              <View className="flex-row items-start gap-2.5"><Text className="flex-1 font-semibold">{g.text}</Text>{g.met && <Status kind="normal">Met</Status>}</View>
              {part !== null && <View accessible role="progressbar" aria-label={g.text} accessibilityValue={{ min: 0, max: 100, now: part, text: g.detail }} className="h-2 overflow-hidden rounded-sm bg-border"><View className="h-full rounded-sm bg-primary" style={{ width: `${part}%` }} /></View>}
              <View className="flex-row justify-between gap-3"><Text className="shrink text-muted-foreground">{g.detail}</Text><Text className="text-muted-foreground">{g.due}</Text></View>
              {onMet && <Button variant="link" size="link" className="self-start" aria-label={`${g.met ? "Reopen" : "Mark as met"}: ${g.text}`} onPress={() => { onMet(g, !g.met) }}>{g.met ? "Reopen" : "Mark as met"}</Button>}
            </View>
          )
        })}{!goals.length && <Text className="py-3.5 text-muted-foreground">No goals yet</Text>}</View>
        {onAdd && (e.open ? (
          <View role="group" aria-label="Add goal" className="gap-4 rounded-inset bg-background p-4">
            <Field invalid={!!problem("text")}><FieldLabel>What do you want to do?</FieldLabel><Input placeholder="For example, garden again" value={d.text} onChangeText={(text) => set({ text })} /><FieldError>{problem("text") ?? ""}</FieldError></Field>
            <Field><FieldLabel>How will we know?</FieldLabel><Input placeholder="A number or a sign" value={d.detail} onChangeText={(detail) => set({ detail })} /></Field>
            <Field><FieldLabel>By when</FieldLabel><Input placeholder="For example, June 2027" value={d.due} onChangeText={(due) => set({ due })} /></Field>
            <View className="flex-row items-start gap-2.5"><Checkbox aria-label="I chose this goal" checked={d.agreed} onCheckedChange={(agreed) => set({ agreed })} /><Text className="shrink">I chose this goal</Text></View>
            {problem("agreed") && <Text role="alert" className="text-destructive">Tick this if it is your goal</Text>}
            <Failed>{e.error}</Failed>
            <View className="flex-row gap-2"><Button className="h-11" onPress={e.submit}>Add goal</Button><Button variant="ghost" className="h-11" onPress={e.cancel}>Cancel</Button></View>
          </View>
        ) : <Button variant="secondary" className="h-11 self-start" onPress={e.start}><Icon icon={PlusIcon} />Add goal</Button>)}
      </Card>
    </Screen>
  )
}

export { Goals, type GoalsProps }
