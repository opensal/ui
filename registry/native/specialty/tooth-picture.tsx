import * as React from "react"
import { G, Path, Svg } from "react-native-svg"

import { isUpper, toothShape, type Tooth } from "../../shared/specialty/teeth"
import { useTheme } from "../lib/use-theme"

/** One tooth from the side. The decay is a plain mark, not the exact place. Say what it means in the words beside it. */
function ToothPicture({ tooth, decay }: { tooth: Tooth; decay?: boolean }) {
  const theme = useTheme(), shape = toothShape(tooth), at = (shape.width - 60) / 2
  return (
    <Svg width={shape.width} height={96} viewBox={`0 0 ${shape.width} 96`} aria-hidden>
      <G transform={isUpper(tooth) ? undefined : "translate(0 96) scale(1 -1)"}>
        <Path d={shape.root} fill={theme.background} stroke={theme.chartQuiet} strokeWidth={1.25} strokeLinejoin="round" />
        <Path d={shape.crown} fill={theme.card} stroke={theme.input} strokeWidth={1.25} strokeLinejoin="round" />
        {decay && <><Path d={`M${31 + at} 64q9-4 17 1-1 9-5 16-9 2-13-4z`} fill={theme.statusHighSurface} stroke={theme.statusHigh} strokeWidth={1.25} strokeLinejoin="round" /><Path d={`M${35 + at} 75l7-9M${40 + at} 78l6-8`} fill="none" stroke={theme.statusHigh} strokeWidth={1.25} /></>}
      </G>
    </Svg>
  )
}

export { ToothPicture }
