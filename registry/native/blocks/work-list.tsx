import * as React from "react"
import { Pressable, View } from "react-native"

import { formatDate, today as todayHere, type PlainDate } from "../../shared/dates"
import type { StatusKind } from "../../shared/status"
import { Status } from "../clinical/status"
import { Screen, type Insets } from "../ui/screen"
import { Segmented } from "../ui/segmented"
import { Text } from "../ui/text"

type WorkItem = { id: string; name: string; /** "Potassium result" */ reason: string; status: StatusKind; date: PlainDate }
type WorkListProps = Insets & { items: WorkItem[]; onOpen: (item: WorkItem) => void; title?: string; bar?: React.ReactNode; today?: PlainDate }

const FILTERS: { value: string; label: string; match: (i: WorkItem) => boolean }[] = [{ value: "all", label: "All", match: () => true }, { value: "results", label: "Results", match: (i) => ["critical", "high", "low", "normal"].includes(i.status) }, { value: "pending", label: "Pending", match: (i) => i.status === "pending" }, { value: "drafts", label: "Drafts", match: (i) => i.status === "draft" }]

/** What waits for someone, critical first and then the newest. */
function WorkList({ items, onOpen, title = "Waiting for you", bar, today = todayHere(), top, bottom }: WorkListProps) {
  const [filter, setFilter] = React.useState("all"), shown = items.filter(FILTERS.find((f) => f.value === filter)?.match ?? (() => true)).sort((a, b) => Number(b.status === "critical") - Number(a.status === "critical") || b.date.localeCompare(a.date))
  return (
    <Screen title={title} top={top} bottom={bottom} bar={bar} className="gap-3.5 pb-4">
      <Segmented aria-label="Filter" className="rounded-xl" options={FILTERS} value={filter} onValueChange={setFilter} />
      <View className="gap-2.5">
        {shown.map((i) => (
          <Pressable key={i.id} role="button" aria-label={`${i.name}, ${i.reason}, ${i.status}`} onPress={() => onOpen(i)} className="gap-2.5 rounded-card border border-border bg-card p-3.5 shadow-card active:bg-background">
            <View className="flex-row items-center justify-between gap-2"><Text className="shrink font-semibold">{i.name}</Text><Status kind={i.status} className="self-center" /></View>
            <View className="flex-row justify-between gap-2"><Text className="shrink text-sm/5 text-muted-foreground">{i.reason}</Text><Text className="text-sm/5 text-muted-foreground">{i.date === today ? "Today" : formatDate(i.date).slice(0, -5)}</Text></View>
          </Pressable>
        ))}
        {!shown.length && <Text className="py-6 text-center text-muted-foreground">Nothing is waiting</Text>}
      </View>
    </Screen>
  )
}

export { WorkList, type WorkItem, type WorkListProps }
