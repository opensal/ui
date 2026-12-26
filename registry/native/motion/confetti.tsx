import * as React from "react"
import { View } from "react-native"
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from "react-native-reanimated"

import { useTheme } from "../lib/use-theme"
import type { ThemeColor } from "../ui/icon"

const SIZES = [[8, 20], [12, 12], [8, 14]] as const
/** The same scatter every time, so a screen looks the same in every picture of it. */
const spread = (i: number, salt: number) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x) }

/** Paper that bursts out from where you put it, once. Change its `key` to burst again. With less motion there is none. */
function Confetti({ colors, count = 46, near = 150, far = 340, lowest = 212 }: { colors: readonly ThemeColor[]; count?: number; near?: number; far?: number; /** How far below the middle it may land, so it stays off the words. */ lowest?: number }) {
  const theme = useTheme()
  if (useReducedMotion()) return null
  return (
    <View aria-hidden pointerEvents="none" style={{ position: "absolute", width: 0, height: 0 }}>
      {Array.from({ length: count }, (_, i) => {
        const turn = spread(i, 1) * Math.PI * 2, away = near + spread(i, 2) * (far - near), [width, height] = SIZES[i % 3], end = [{ translateX: away * Math.cos(turn) }, { translateY: Math.min(lowest, away * Math.sin(turn)) }, { rotate: `${Math.round(spread(i, 3) * 800 - 400)}deg` }, { scale: 1 }]
        const frames = { "0%": { opacity: 1, transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: "0deg" }, { scale: 0 }] }, "100%": { opacity: 0.95, transform: end } }
        return <Animated.View key={i} style={{ position: "absolute", width, height, borderRadius: 5, backgroundColor: theme[colors[i % colors.length]], animationName: frames as unknown as CSSAnimationKeyframes, animationDuration: 1500, animationDelay: spread(i, 4) * 250, animationTimingFunction: "ease-out", animationFillMode: "both" }} />
      })}
    </View>
  )
}

export { Confetti }
