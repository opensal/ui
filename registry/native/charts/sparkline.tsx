import * as React from "react"
import { View } from "react-native"
import { Svg } from "react-native-svg"

import { sparkScene } from "../../shared/charts/plot"
import { useTheme } from "../lib/use-theme"
import { Text } from "../ui/text"
import { Marks } from "./chart"

/** Decoration beside a number. Put the number and what it was in words next to it. */
function Sparkline({ values }: { values: number[] }) {
  const s = sparkScene(values), theme = useTheme()
  return <View aria-hidden pointerEvents="none"><Svg width={s.width} height={s.height} viewBox={`0 0 ${s.width} ${s.height}`}><Marks marks={s.marks} theme={theme} /></Svg></View>
}

type Metric = { label: string; values: number[]; unit?: string; /** What the first number was: "in January". */ since: string }

/** Numbers with where they came from, for a summary. */
function MetricList({ items, className }: { items: Metric[]; className?: string }) {
  return (
    <View className={className}>
      {items.map(({ label, values, unit = "", since }) => {
        const last = values[values.length - 1], was = `Was ${values[0]}${unit && unit !== "%" ? " " : ""}${unit} ${since}`
        return (
          <View key={label} accessible aria-label={`${label}, ${last} ${unit}. ${was}`} className="min-h-18 flex-row items-center gap-3 border-t border-border">
            <View className="flex-1"><Text className="text-sm/5">{label}</Text><Text className="text-sm/5 text-muted-foreground">{was}</Text></View>
            <Sparkline values={values} />
            <Text className="min-w-14 text-right text-lg/5 font-semibold tabular-nums">{last}<Text className="text-[13px]/5 font-normal text-muted-foreground"> {unit}</Text></Text>
          </View>
        )
      })}
    </View>
  )
}

export { MetricList, Sparkline, type Metric }
