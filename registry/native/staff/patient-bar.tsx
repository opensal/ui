import type * as React from "react"
import { View } from "react-native"

import { ChevronLeftIcon, MessageIcon, PhoneIcon } from "../../shared/icons"
import { allergyLine, type KnownAllergies, type Someone } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { PersonSpot, useRoom } from "./parts"

type PatientBarProps = Someone & {
  /** "58 years" */
  age?: string
  recordNumber?: string
  /** Their allergies, "none" when somebody asked, and nothing when nobody did. */
  allergies?: KnownAllergies
  onBack?: () => unknown
  onCall?: () => unknown
  onMessage?: () => unknown
  onStart?: () => unknown
  /** "Start visit" */
  start?: string
  /** Something else at the end, such as how long a recording runs. */
  children?: React.ReactNode
  className?: string
}

/** Whose chart this is, on top of every screen of it, with their allergies. It never says there are none when nobody asked. */
function PatientBar({ name, picture, hue, age, recordNumber, allergies, onBack, onCall, onMessage, onStart, start = "Start visit", children, className }: PatientBarProps) {
  const [room, measure] = useRoom(), wide = room >= 544, a = allergyLine(allergies), has = !!(children || onCall || onMessage || onStart)
  return (
    <View onLayout={measure} className={cn("gap-3", className)}>
      <View className={cn("gap-2.5", wide && "flex-row items-center gap-3")}>
        <View className={cn("flex-row items-center gap-3", wide && "min-w-0 flex-1")}>{onBack && <Button variant="ghost" size="icon" className="-mr-1 -ml-2" aria-label="Back" onPress={onBack}><Icon icon={ChevronLeftIcon} size={24} color="accentForeground" /></Button>}<PersonSpot name={name} picture={picture} hue={hue} size={48} /><View className="min-w-0 flex-1"><Text role="heading" className="text-xl/6 font-semibold tracking-[-0.3px]">{name}</Text><Text className="text-sm/5 text-muted-foreground">{[age, recordNumber && "record "].filter(Boolean).join(", ")}{recordNumber && <Text className="font-mono text-sm/5 text-muted-foreground">{recordNumber}</Text>}</Text></View></View>
        {has && <View className="flex-row items-center gap-2">{children}{onCall && <Button variant="secondary" size="icon" aria-label={`Call ${name}`} onPress={onCall}><Icon icon={PhoneIcon} size={20} /></Button>}{onMessage && <Button variant="secondary" size="icon" aria-label={`Write to ${name}`} onPress={onMessage}><Icon icon={MessageIcon} size={20} /></Button>}{onStart && <Button className={cn("h-11", !wide && "flex-1")} agentConfirm={`Start the visit with ${name}`} onPress={onStart}>{start}</Button>}</View>}
      </View>
      <View className={cn("flex-row items-center gap-2.5 rounded-[18px] px-4 py-2.75", a.alarm ? "bg-rose-surface" : "bg-muted")}><Icon icon={a.icon} size={20} color={a.alarm ? "roseForeground" : "mutedForeground"} /><Text className={cn("min-w-0 flex-1 text-[15px]/5 font-semibold", a.alarm ? "text-rose-foreground" : "text-muted-foreground")}>{a.text}</Text></View>
    </View>
  )
}

export { PatientBar, type PatientBarProps }
