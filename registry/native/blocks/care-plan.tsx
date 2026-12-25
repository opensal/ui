import * as React from "react"
import { View } from "react-native"

import { taskDetail, unowned, type CareProblem, type CareTask } from "../../shared/blocks/care"
import { cn } from "../lib/utils"
import { Card } from "../ui/card"
import { Checkbox } from "../ui/checkbox"
import { Screen, type Insets } from "../ui/screen"
import { Select } from "../ui/select"
import { Text } from "../ui/text"

type CarePlanProps = Insets & { problems: CareProblem[]; people: string[]; onDone?: (task: CareTask, done: boolean) => unknown; onOwner?: (task: CareTask, owner: string) => unknown; title?: string; onBack?: () => void }

/** Tasks under each problem. A task nobody owns can't be ticked, and says so. */
function CarePlan({ problems, people, onDone, onOwner, title = "Care plan", onBack, top, bottom }: CarePlanProps) {
  const [person, setPerson] = React.useState("everyone"), missing = unowned(problems)
  return (
    <Screen title={title} onBack={onBack} top={top} bottom={bottom}>
      <Select aria-label="Show tasks for" bottomInset={bottom} options={[{ value: "everyone", label: "Everyone" }, ...people.map((p) => ({ value: p, label: p }))]} value={person} onValueChange={setPerson} />
      {missing && <Text accessibilityLiveRegion="polite" className="font-semibold text-status-pending">{missing}</Text>}
      {problems.map((p) => {
        const tasks = p.tasks.filter((t) => person === "everyone" || t.owner === person)
        return (
          <Card key={p.id} role="group" aria-label={p.name} className="px-4 pt-3.5 pb-1">
            <Text role="heading" className="font-semibold">{p.name}</Text>{p.aim && <Text className="pb-3 text-muted-foreground">{p.aim}</Text>}
            {tasks.map((t) => <View key={t.id} className="flex-row gap-3 border-t border-border py-3"><Checkbox className={cn(!t.owner && "border-border-strong")} aria-label={`Done: ${t.text}`} checked={!!t.done} disabled={!t.owner || !onDone} onCheckedChange={(done) => { onDone?.(t, done) }} /><View className="min-w-0 flex-1"><Text className={cn(t.done && "text-muted-foreground")}>{t.text}</Text><Text className="text-muted-foreground">{taskDetail(t)}{t.overdue && !t.done && <Text className="font-semibold text-destructive"> Overdue</Text>}</Text>{!t.owner && onOwner && <Select className="mt-2" bottomInset={bottom} aria-label={`Owner for ${t.text}`} placeholder="Nobody owns this yet" options={people.map((o) => ({ value: o, label: o }))} value={null} onValueChange={(o) => { onOwner(t, o) }} />}</View></View>)}
            {!tasks.length && <Text className="border-t border-border py-3 text-muted-foreground">Nothing here for this person.</Text>}
          </Card>
        )
      })}
    </Screen>
  )
}

export { CarePlan, type CarePlanProps }
