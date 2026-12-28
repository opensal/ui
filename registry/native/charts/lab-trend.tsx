import * as React from "react"
import { View } from "react-native"
import { Circle, Path, Rect, Svg, Text as SvgText } from "react-native-svg"

import { decimalsOf, PHONE_LAYOUT, trendGeometry, trendSummary, type PointStatus, type TrendPoint, type TrendRange } from "../../shared/lab-trend"
import { useFont } from "../lib/use-font"
import { useTheme } from "../lib/use-theme"
import { Text } from "../ui/text"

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
  if (!g) return <Text className="py-8 text-center">No readings recorded</Text>
  const color: Record<PointStatus, string> = { normal: c.foreground, high: c.statusHigh, low: c.statusLow, critical: c.destructive }
  const label = { fontSize: 13, fontFamily: font, fill: c.mutedForeground }
  return (
    <View {...props} accessible role="img" accessibilityLabel={trendSummary(points, { name, unit, range })} style={[{ width: "100%", aspectRatio: WIDTH / HEIGHT }, style]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {g.band && <Rect {...g.band} fill={c.statusNormalSurface} />}
        {g.band && <Path d={g.ruler} stroke={c.statusNormal} fill="none" />}
        {g.scale.map((s) => <SvgText key={s.value} {...label} fontFeatureSettings="'tnum'" x={0} y={s.y + 4}>{s.value.toFixed(digits)}</SvgText>)}
        {g.band && <SvgText {...label} x={g.left + 6} y={g.band.y + g.band.height - 6} fill={c.statusNormal}>Reference range</SvgText>}
        {g.gaps.map((d) => <Path key={d} d={d} fill="none" stroke={c.input} strokeWidth={1.5} strokeDasharray="3 4" />)}
        <Path d={g.path} fill="none" stroke={c.foreground} strokeWidth={2.5} strokeLinejoin="round" />
        {g.dots.map((d) => d.shape ? <Path key={d.x} d={d.shape} fill={color[d.status]} /> : <Circle key={d.x} cx={d.x} cy={d.y} r={PHONE_LAYOUT.mark.dot} fill={color[d.status]} />)}
        {g.dates.map((d) => <SvgText key={d.x} {...label} x={d.x} y={HEIGHT - 12} textAnchor="middle">{d.label ?? formatDate(d.at)}</SvgText>)}
      </Svg>
    </View>
  )
}

export { LabTrend, type LabTrendProps }
