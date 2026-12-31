import * as React from "react"
import { View, type GestureResponderEvent } from "react-native"
import { Circle, Path, Rect, Svg, Text as SvgText } from "react-native-svg"

import { decimalsOf, PHONE_LAYOUT, trendGeometry, trendSummary, type PointStatus, type TrendPoint, type TrendRange } from "../../shared/lab-trend"
import { change } from "../../shared/chart"
import { STATUS } from "../../shared/status"
import { DIGITS, useFont } from "../lib/use-font"
import { useTheme } from "../lib/use-theme"
import { Text } from "../ui/text"
import { ReadingMark, Readout } from "./chart"

type LabTrendProps = Omit<React.ComponentProps<typeof View>, "children"> & {
  /** The test's name, as a screen reader says it. */
  name: string
  unit: string
  points: TrendPoint[]
  range?: TrendRange
  spacing?: "time" | "even"
  formatDate?: (date: Date) => string
}

const WIDTH = 352, HEIGHT = 192
const shortMonth = (d: Date) => d.toLocaleDateString(undefined, { month: "short" })

/** The chart alone, sized to its container. Put it in a Card with a sentence that says what it shows. */
function LabTrend({ name, unit, points, range, spacing, formatDate = shortMonth, style, ...props }: LabTrendProps) {
  const c = useTheme(), font = useFont(), g = trendGeometry(points, { width: WIDTH, height: HEIGHT, layout: PHONE_LAYOUT, range, spacing }), digits = decimalsOf(points, range)
  const [active, setActive] = React.useState<number | null>(null), [room, setRoom] = React.useState(0)
  if (!g) return <Text className="py-8 text-center">No readings recorded</Text>
  const color: Record<PointStatus, string> = { normal: c.foreground, high: c.statusHigh, low: c.statusLow, critical: c.destructive }
  const label = { ...DIGITS, fontSize: 13, fontFamily: font, fill: c.mutedForeground }
  const k = room / WIDTH || 1, touch = (e: GestureResponderEvent) => { const x = e.nativeEvent.locationX / k; setActive(g.dots.reduce((best, d, i) => (Math.abs(d.x - x) < Math.abs(g.dots[best].x - x) ? i : best), 0)) }
  const dot = active === null ? undefined : g.dots[active], before = active ? g.dots[active - 1] : undefined, when = (d: { at: Date; label?: string }) => d.label ?? `${formatDate(d.at)} ${d.at.getFullYear()}`
  return (
    <View {...props} onLayout={(e) => setRoom(e.nativeEvent.layout.width)} onStartShouldSetResponder={() => true} onResponderGrant={touch} onResponderMove={touch} accessible role="img" accessibilityLabel={trendSummary(points, { name, unit, range })} style={[{ width: "100%", aspectRatio: WIDTH / HEIGHT }, style]}>
      <Svg pointerEvents="none" width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {g.band && <Rect {...g.band} fill={c.statusNormalSurface} />}
        {g.band && <Path d={g.ruler} stroke={c.statusNormal} fill="none" />}
        {g.scale.map((s) => <SvgText key={s.value} {...label} x={0} y={s.y + 4}>{s.value.toFixed(digits)}</SvgText>)}
        {g.band && <SvgText {...label} x={g.left + 6} y={g.band.y + g.band.height - 6} fill={c.statusNormal}>Reference range</SvgText>}
        {g.gaps.map((d) => <Path key={d} d={d} fill="none" stroke={c.input} strokeWidth={1.5} strokeDasharray="3 4" />)}
        <Path d={g.path} fill="none" stroke={c.foreground} strokeWidth={2.5} strokeLinejoin="round" />
        {g.dots.map((d) => d.shape ? <Path key={d.x} d={d.shape} fill={color[d.status]} /> : <Circle key={d.x} cx={d.x} cy={d.y} r={PHONE_LAYOUT.mark.dot} fill={color[d.status]} />)}
        {dot && <ReadingMark reading={{ x: dot.x, dots: [{ x: dot.x, y: dot.y, ink: dot.status === "critical" ? "destructive" : dot.status === "normal" ? "foreground" : `status-${dot.status}` }] }} cross={[0, HEIGHT - 30]} theme={c} />}
        {g.dates.map((d) => <SvgText key={d.x} {...label} x={d.x} y={HEIGHT - 12} textAnchor="middle">{d.label ?? formatDate(d.at)}</SvgText>)}
      </Svg>
      {dot && <Readout width={room} reading={{ x: dot.x * k, label: when(dot), rows: [{ value: dot.value.toFixed(digits), name: `${unit}, ${STATUS[dot.status].label.toLowerCase()}`, ...(dot.status !== "normal" && { level: dot.status }) }], note: before && change(dot.value, before.value, when(before), digits) }} />}
    </View>
  )
}

export { LabTrend, type LabTrendProps }
