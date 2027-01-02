import { Pressable, View } from "react-native"

import { VISIT_TONES, type BookedVisit } from "../../shared/patient"
import { cn } from "../lib/utils"
import { TINT } from "../staff/parts"
import { Text } from "../ui/text"

type VisitListProps = { visits: BookedVisit[]; onOpen: (visit: BookedVisit) => unknown; "aria-label"?: string; className?: string }

/** Visits with the day in front, the way people look for them. */
function VisitList({ visits, onOpen, className, ...props }: VisitListProps) {
  return (
    <View role="group" aria-label={props["aria-label"] ?? "Visits"} className={cn("gap-3", className)}>{visits.map((v) => {
      const hue = TINT[v.hue ?? "blue"], [box, ink] = VISIT_TONES[v.tone ?? "quiet"]
      return (
        <Pressable key={v.id} role="button" aria-label={[v.title, `${v.month} ${v.day}`, v.detail, v.time, v.status].filter(Boolean).join(", ")} onPress={() => void onOpen(v)} className="w-full flex-row items-center gap-3 rounded-panel border border-border bg-card p-3 active:bg-muted">
          <View className={cn("h-15 w-13.5 items-center justify-center rounded-[17px]", hue.surface)}><Text allowFontScaling={false} className={cn("text-[13px]/4 font-medium", hue.text)}>{v.month}</Text><Text allowFontScaling={false} className={cn("text-[21px]/6.25 font-semibold", hue.text)}>{v.day}</Text></View>
          <View className="min-w-0 flex-1"><Text className="font-semibold">{v.title}</Text>{v.detail && <Text className="text-sm/5 text-muted-foreground">{v.detail}</Text>}<Text className="text-sm/5 font-medium">{v.time}</Text></View>
          {v.status && <View className={cn("min-h-6.5 shrink-0 justify-center rounded-full px-2.5", box)}><Text className={cn("text-sm/5 font-medium", ink)}>{v.status}</Text></View>}
        </Pressable>
      )
    })}</View>
  )
}

export { VisitList, type VisitListProps }
