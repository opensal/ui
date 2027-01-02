import * as React from "react"
import { Pressable, View } from "react-native"

import { CreditCardIcon } from "../../shared/main-icons"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type InsuranceCardProps = { company: string; name: string; member: string; group?: string; /** What a doctor or a pharmacy needs from the other side. */ back?: { title: string; lines: string[] }; /** `soft` is light and low, for a page with more on it. */ look?: "card" | "soft"; className?: string }

/** The card somebody shows at a desk. Pressing it turns it over. */
function InsuranceCard({ company, name, member, group, back, look: kind = "card", className }: InsuranceCardProps) {
  const [front, turn] = React.useState(true), side = front || !back, soft = kind === "soft", ink = soft ? undefined : "text-on-solid"
  const inside = <>
    {!soft && <View aria-hidden className="absolute -right-12.5 -bottom-22.5 size-57.5 rounded-full border-34 border-on-solid/9" />}
    <View className="flex-row items-center justify-between gap-3"><Text className={cn("shrink font-semibold", soft ? "text-base/5.5" : "text-lg/6", ink)}>{side ? company : back.title}</Text>{side && <Icon icon={CreditCardIcon} size={22} color={soft ? "foreground" : "onSolid"} />}</View>
    <View>{side ? <><Text className={cn("text-xl/7 font-semibold", ink)}>{name}</Text><Text className={ink}>{`Member ${member}`}</Text>{group && <Text className={ink}>{`Group ${group}`}</Text>}</> : back.lines.map((l) => <Text key={l} className={ink}>{l}</Text>)}</View>
  </>
  const look = cn("w-full justify-between overflow-hidden rounded-panel", soft ? "gap-3.5 bg-blue-surface p-4.5" : "min-h-51 gap-6 bg-pond-deep p-5", className)
  return back ? <Pressable role="button" aria-label={`${side ? `${company}, ${name}, member ${member}` : [back.title, ...back.lines].join(", ")}. Turn the card over`} onPress={() => turn(!front)} className={look}>{inside}</Pressable> : <View className={look}>{inside}</View>
}

export { InsuranceCard, type InsuranceCardProps }
