import { Pressable, View } from "react-native"

import { CheckIcon } from "../../shared/icons"
import { STEP_WORDS, type PathStep } from "../../shared/patient"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type CarePathProps = { steps: PathStep[]; /** "Your path to Wednesday" */ title?: string; /** "In 2 days" */ badge?: string; className?: string }

/** A visit as a path: what is done, what is next and what comes later. Three to five steps fit a phone. */
function CarePath({ steps, title, badge, className }: CarePathProps) {
  const edge = `${50 / steps.length}%` as const
  return (
    <View className={cn("gap-4", className)}>
      {(title || badge) && <View className="flex-row items-center justify-between gap-3 px-1.5">{title ? <Text role="heading" className="min-w-0 flex-1 text-[17px]/6 font-semibold">{title}</Text> : <View />}{badge && <View className="min-h-6.5 justify-center rounded-full bg-accent px-2.5"><Text className="text-sm/5 font-medium text-accent-foreground">{badge}</Text></View>}</View>}
      <View role="list" aria-label={title ?? "Your path"} className="flex-row">
        <View aria-hidden className="absolute top-5.25 h-0 border-t-2 border-dashed border-border-strong" style={{ left: edge, right: edge }} />
        {steps.map((s) => {
          const now = s.state === "now", done = s.state === "done"
          const inside = <><View className={cn("size-11 items-center justify-center rounded-full border-2 border-border-strong bg-card", now && "border-primary bg-primary", done && "border-status-normal bg-status-normal")}><Icon icon={done ? CheckIcon : s.icon} size={20} color={now ? "primaryForeground" : done ? "card" : "mutedForeground"} /></View><View className="items-center"><Text className="text-center text-[13px]/4.5 font-medium">{s.label}</Text>{s.detail && <Text className="text-center text-[13px]/4.5 text-muted-foreground">{s.detail}</Text>}</View></>
          const says = `${s.label}, ${STEP_WORDS[s.state]}${s.detail ? `, ${s.detail}` : ""}`
          return <View role="listitem" key={s.id} className="min-w-0 flex-1">{s.onPress ? <Pressable role="button" aria-label={says} onPress={() => void s.onPress?.()} className="items-center gap-1.5 rounded-inset pb-1 active:bg-muted">{inside}</Pressable> : <View accessible aria-label={says} className="items-center gap-1.5 pb-1">{inside}</View>}</View>
        })}
      </View>
    </View>
  )
}

export { CarePath, type CarePathProps }
