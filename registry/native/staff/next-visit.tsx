import { View } from "react-native"

import type { Someone } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Text } from "../ui/text"
import { useRoom } from "./parts"

type NextVisitProps = Someone & { /** "Next, in 12 minutes" */ when: string; /** "Blood pressure, 20 minutes, Room 2" */ reason: string; onOpen?: () => unknown; onStart?: () => unknown; /** "Start visit", or "Join the call". */ start?: string; className?: string }

/** Who comes next, with their chart one press away. The one thing on a screen that is filled with your main color. */
function NextVisit({ name, picture, when, reason, onOpen, onStart, start = "Start visit", className }: NextVisitProps) {
  const [room, measure] = useRoom(), wide = room >= 512
  return (
    <View onLayout={measure} className={cn("flex-row overflow-hidden rounded-panel bg-primary", className)}>
      <View className={cn("min-w-0 flex-1 items-start py-5 pl-5", wide && "py-6 pl-6")}><Text className="font-semibold text-primary-foreground">{when}</Text><Text role="heading" className={cn("pt-0.5 text-[26px]/8 font-bold tracking-[-0.7px] text-primary-foreground", wide && "text-[32px]/9.5")}>{name}</Text><Text className="pt-0.5 text-primary-foreground">{reason}</Text>
        <View className="mt-auto flex-row flex-wrap gap-2 pt-4">{onOpen && <Button className="h-11 bg-primary-foreground active:bg-primary-foreground/90" onPress={onOpen}><Text className="text-primary">Open chart</Text></Button>}{onStart && <Button className="h-11 border-primary-foreground" agentConfirm={`Start the visit with ${name}`} onPress={onStart}>{start}</Button>}</View>
      </View>
      {picture && room >= 304 && <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={cn("w-25 shrink-0 items-center justify-end pr-1", wide && "w-44 pr-5")}>{picture}</View>}
    </View>
  )
}

export { NextVisit, type NextVisitProps }
