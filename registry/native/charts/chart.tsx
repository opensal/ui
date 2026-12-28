import * as React from "react"
import { ScrollView, View, type GestureResponderEvent } from "react-native"
import { Circle, G, Path, Rect, Svg, Text as SvgText, TSpan } from "react-native-svg"

import type { Ink, Mark, Scene } from "../../shared/chart"
import { Status } from "../clinical/status"
import { DIGITS, useFont } from "../lib/use-font"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card, CardTitle } from "../ui/card"
import { Text } from "../ui/text"

type Theme = ReturnType<typeof useTheme>
const colorOf = (theme: Theme, ink?: Ink) => (ink ? theme[ink.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()) as keyof Theme] : undefined)

/** Draws the same marks as the web. */
function Marks({ marks, theme }: { marks: Mark[]; theme: Theme }) {
  const font = useFont()
  return marks.map((m, i) => {
    if (m.kind === "line") return <Path key={i} d={m.d} fill="none" stroke={colorOf(theme, m.stroke)} strokeWidth={m.width ?? 1} strokeDasharray={m.dash} />
    if (m.kind === "path") return (
      <G key={i}>
        {m.ring && <Path d={m.d} fill="none" stroke={theme.card} strokeWidth={2} strokeLinejoin="round" />}
        <Path d={m.d} fill={colorOf(theme, m.fill) ?? "none"} fillOpacity={m.fillOpacity} stroke={colorOf(theme, m.stroke)} strokeWidth={m.width} strokeOpacity={m.opacity} strokeDasharray={m.dash} strokeLinejoin="round" strokeLinecap={m.butt || m.dash ? "butt" : "round"} />
      </G>
    )
    if (m.kind === "rect") return <Rect key={i} x={m.x} y={m.y} width={m.width} height={m.height} rx={m.r} fill={colorOf(theme, m.fill)} stroke={colorOf(theme, m.stroke)} strokeDasharray={m.dash} />
    if (m.kind === "circle") return <Circle key={i} cx={m.x} cy={m.y} r={m.r} fill={colorOf(theme, m.fill)} stroke={colorOf(theme, m.stroke)} strokeWidth={2} />
    return <SvgText key={i} x={m.x} y={m.y} textAnchor={m.anchor ?? "start"} fontFamily={font} {...DIGITS} fontSize={m.size ?? 12} fontWeight={m.bold ? "600" : "400"} fill={colorOf(theme, m.ink ?? "muted-foreground")}>{m.text + (m.digits ?? "") + (m.strong ? " " : "")}{m.strong && <TSpan fontWeight="600">{m.strong}</TSpan>}</SvgText>
  })
}

type ChartProps = Omit<React.ComponentProps<typeof View>, "children"> & {
  title: string
  /** What the chart shows, in a sentence. Say the finding, not the subject. */
  summary: string
  scene: (width: number) => Scene | null
  legend?: { name: string; ink: Ink }[]
  /** Says how old the data is: "Stale, 3 h old". */
  stale?: string
  empty?: string
  children?: React.ReactNode
}

/** The card every chart sits in. Touch the chart to read a value, or show the same numbers as a table. */
function Chart({ title, summary, scene, legend, stale, empty = "No readings recorded", className, children, ...props }: ChartProps) {
  const theme = useTheme(), [table, setTable] = React.useState(false), [active, setActive] = React.useState<number | null>(null), [width, setWidth] = React.useState(0)
  const s = width > 120 ? scene(width) : null, now = active === null ? null : (s?.readings[active] ?? null)
  const touch = (e: GestureResponderEvent) => {
    const { locationX: x, locationY: y } = e.nativeEvent
    if (!s || typeof s.readings[0]?.area === "string") return
    const i = s.readings.findIndex(({ area: a }) => typeof a !== "string" && x >= a.x && x <= a.x + a.width && y >= a.y && y <= a.y + a.height)
    setActive(i < 0 ? null : i)
  }
  return (
    <Card role="group" aria-label={title} {...props} className={cn("gap-3.5 p-4", className)}>
      <View className="flex-row items-start gap-3">
        <View className="min-w-0 flex-1 gap-0.5"><CardTitle>{title}</CardTitle><Text className="text-sm/5 text-muted-foreground">{summary}</Text></View>
        <Button variant="secondary" size="sm" aria-label={`Show ${title.toLowerCase()} as a ${table ? "chart" : "table"}`} onPress={() => { setActive(null); setTable(!table) }}>{table ? "Chart" : "Table"}</Button>
      </View>
      {stale && <Status kind="stale">{stale}</Status>}
      {legend && legend.length > 1 && <View className="flex-row flex-wrap gap-x-4.5 gap-y-1">{legend.map((l) => <View key={l.name} className="flex-row items-center gap-1.75"><View className="h-0.75 w-4 rounded-[2px]" style={{ backgroundColor: colorOf(theme, l.ink) }} /><Text className="text-sm/5">{l.name}</Text></View>)}</View>}
      <View onLayout={(e) => setWidth(Math.floor(e.nativeEvent.layout.width))}>
        {width > 120 && !s ? <Text className="py-12 text-center">{empty}</Text> : s && table ? (
          <ScrollView nestedScrollEnabled style={{ height: s.height }}>
            <View className="flex-row">{s.head.map((h, i) => <Text key={h} role="columnheader" className={cn("flex-1 px-1.5 pb-2 text-[13px]/4.5 text-muted-foreground", i > 0 && "text-right")}>{h}</Text>)}</View>
            {s.rows.map((row, i) => <View key={i} accessible aria-label={row.map((cell, j) => (j ? `${s.head[j]} ${cell}` : cell)).join(", ")} className="min-h-9 flex-row items-center border-t border-border py-1.5">{row.map((cell, j) => <Text key={j} className={cn("flex-1 px-1.5 text-sm/5 tabular-nums", j > 0 && "text-right")}>{cell}</Text>)}</View>)}
          </ScrollView>
        ) : s && (
          <View accessible role="img" aria-label={`${title} chart. ${summary} The table button lists every value.`} onStartShouldSetResponder={() => true} onResponderGrant={touch} onResponderMove={touch}>
            <View pointerEvents={typeof s.readings[0]?.area === "string" ? "auto" : "none"} style={stale ? { opacity: 0.6 } : undefined}>
              <Svg width={s.width} height={s.height} viewBox={`0 0 ${s.width} ${s.height}`}>
                <Marks marks={s.marks} theme={theme} />
                {now && (now.outline ? <Path d={now.outline} fill="none" stroke={theme.foreground} strokeWidth={1.5} /> : s.cross && <Path d={`M${now.x} ${s.cross[0]}V${s.cross[1]}`} stroke={theme.foreground} />)}
                {s.readings.map((r, i) => typeof r.area === "string" && <Path key={i} d={r.area} fill="transparent" onPressIn={() => setActive(i)} />)}
              </Svg>
            </View>
            {now && (
              <View pointerEvents="none" className="absolute top-0 gap-0.75 rounded-[14px] border border-border bg-popover px-3 py-2.25 shadow-floating" style={now.x > width * 0.5 ? { right: Math.min(width - now.x + 14, width - 150) } : { left: Math.min(now.x + 14, width - 150) }}>
                <Text className="text-[13px]/4.5 text-muted-foreground">{now.label}</Text>
                {now.rows.map((r, i) => <View key={i} className="flex-row items-center gap-2">{r.ink && <View className="h-0.75 w-3 rounded-[2px]" style={{ backgroundColor: colorOf(theme, r.ink) }} />}<Text className="text-sm/5 font-semibold tabular-nums">{r.value}</Text><Text className="text-sm/5 text-muted-foreground">{r.name}</Text></View>)}
              </View>
            )}
          </View>
        )}
      </View>
      {children}
    </Card>
  )
}

export { Chart, Marks, type ChartProps }
