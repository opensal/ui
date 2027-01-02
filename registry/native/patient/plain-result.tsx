import { View } from "react-native"
import { Circle, Path, Svg } from "react-native-svg"

import { resultArc, usualWords } from "../../shared/patient"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { Text } from "../ui/text"

type PlainResultProps = {
  /** In plain words, from your clinic: "A little high". */
  says: string
  /** "January 8, 2027" */
  date: string
  /** A number. Leave it out for a result in words. */
  value?: number
  unit?: string
  /** The lab's usual range for this person. Leave one side out when the lab gives none. */
  low?: number
  high?: number
  /** Where the arc begins and ends. */
  from?: number
  to?: number
  className?: string
}

/** One result, in plain words first. The arc shows where it sits beside the lab's own range, and says so in words too. */
function PlainResult({ says, date, value, unit, low, high, from = 0, to, className }: PlainResultProps) {
  const theme = useTheme(), ranged = low !== undefined || high !== undefined, arc = value !== undefined && ranged ? resultArc({ value, low, high, from, to: to ?? Math.max(high ?? 0, low ?? 0, value) * 1.5 }) : null
  return (
    <View className={cn("items-center gap-3.5 rounded-panel border border-border bg-card px-4 py-5.5", className)}>
      <View className="items-center"><Text role="heading" className="text-center text-[31px]/9 font-semibold tracking-[-0.4px]">{says}</Text><Text className="text-center text-muted-foreground">{date}</Text></View>
      {value !== undefined && (arc ? <View accessible aria-label={`${value} ${unit ?? ""}. Usual is ${usualWords(low, high, unit)}`} className="w-full max-w-75"><Svg aria-hidden width="100%" viewBox="0 0 300 166" style={{ aspectRatio: 300 / 166 }}>{[arc.below, arc.above].map((d, i) => d && <Path key={i} d={d} stroke={theme.statusHighSurface} strokeWidth={22} fill="none" />)}<Path d={arc.usual} stroke={theme.greenSoft} strokeWidth={22} fill="none" /><Circle cx={arc.x} cy={arc.y} r={15} fill={theme.card} /><Circle cx={arc.x} cy={arc.y} r={10} fill={theme.foreground} /></Svg><View className="absolute inset-x-0 bottom-0 items-center"><Text className="text-[30px]/9 font-semibold">{String(value)}</Text>{unit && <Text className="text-sm/5 text-muted-foreground">{unit}</Text>}</View></View> : <Text className="text-[30px]/9 font-semibold">{`${value}${unit ? ` ${unit}` : ""}`}</Text>)}
      {ranged && <View className="flex-row items-center gap-2"><View aria-hidden className="size-3 rounded-sm bg-green-soft" /><Text className="text-sm/5">{`Usual is ${usualWords(low, high, unit)}`}</Text></View>}
    </View>
  )
}

export { PlainResult, type PlainResultProps }
