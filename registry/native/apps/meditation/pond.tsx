import * as React from "react"
import { View } from "react-native"
import { Circle, Svg } from "react-native-svg"

import { KOI, KOI_WHITE, POND } from "../../../shared/art/pond"
import { useTheme } from "../../lib/use-theme"
import { Along } from "../../motion/line"
import { Loop } from "../../motion/motion"
import { Picture } from "../../motion/picture"

const WATER = { ...POND, layers: POND.layers.filter((l) => !l.move) }, PADS = { ...POND, layers: POND.layers.filter((l) => l.move) }
type PondProps = {
  width: number
  height: number
  /** Where the two fish swim, in the pond's own space of 390 by 330. */
  orange?: string
  white?: string
  paused?: boolean
}

/** A pond from above, with two fish and slow ripples. With less motion it is a still picture. */
function Pond({ width, height, orange = "M60 150C60 90 330 90 330 150S60 210 60 150Z", white = "M300 130C260 190 110 190 90 140S240 70 310 110S330 110 300 130Z", paused }: PondProps) {
  const theme = useTheme(), scale = Math.max(width / 390, height / 330), fish = { width: 80 * scale, size: [92 * scale, 40 * scale] as const }
  return (
    <View aria-hidden pointerEvents="none" style={{ width, height, overflow: "hidden" }}>
      <View style={{ position: "absolute", left: (width - 390 * scale) / 2, top: (height - 330 * scale) / 2, width: 390 * scale, height: 330 * scale }}>
        <Picture picture={WATER} width={390 * scale} />
        <Along d={orange} ms={22000} from={0.12} turn scale={scale} size={fish.size} paused={paused}><Picture picture={KOI} width={fish.width} paused={paused} origins={{ tail: [26, 20] }} /></Along>
        <Along d={white} ms={29000} from={0.12} turn scale={scale} size={fish.size} paused={paused}><Picture picture={KOI_WHITE} width={fish.width} paused={paused} origins={{ tail: [26, 20] }} /></Along>
        {[0, 1, 2, 3].map((i) => <Loop key={i} name="ripple" delay={i * -2000} paused={paused} style={{ position: "absolute", left: 43 * scale, top: 28 * scale }}><Svg width={304 * scale} height={304 * scale} viewBox="0 0 304 304"><Circle cx={152} cy={152} r={150} fill="none" stroke={theme.pondMist} strokeWidth={3} /></Svg></Loop>)}
        <Picture picture={PADS} width={390 * scale} paused={paused} style={{ position: "absolute" }} />
      </View>
    </View>
  )
}

export { Pond, type PondProps }
