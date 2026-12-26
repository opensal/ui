import * as React from "react"
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated"
import { ClipPath, Defs, G, Path, Rect, Svg } from "react-native-svg"

import { useTheme } from "../../lib/use-theme"

const Fill = Animated.createAnimatedComponent(Rect)

/** A medicine bottle that is as full as the days left. The number has to be in words beside it. */
function Bottle({ width, left }: { width: number; /** From 0 to 1. */ left: number }) {
  const theme = useTheme(), id = React.useId().replace(/\W/g, ""), calm = useReducedMotion(), top = useSharedValue(calm ? 22 + (1 - left) * 60 : 82)
  React.useEffect(() => { top.value = calm ? 22 + (1 - left) * 60 : withTiming(22 + (1 - left) * 60, { duration: 1000, easing: Easing.out(Easing.cubic) }) }, [left, calm, top])
  const y = useAnimatedProps(() => ({ y: top.value }))
  return (
    <Svg width={width} height={Math.round(width * 1.4)} viewBox="0 0 60 84" aria-hidden>
      <Rect x={8} y={2} width={44} height={17} rx={6} fill={theme.navy} /><Path d="M15 6v9M22 6v9M30 6v9M38 6v9M45 6v9" stroke={theme.navyLight} strokeWidth={2} strokeLinecap="round" />
      <Defs><ClipPath id={id}><Rect x={5} y={22} width={50} height={60} rx={12} /></ClipPath></Defs>
      <Rect x={5} y={22} width={50} height={60} rx={12} fill={theme.bottleEmpty} />
      <G clipPath={`url(#${id})`}>{calm ? <Rect x={5} y={22 + (1 - left) * 60} width={50} height={60} fill={theme.bottle} /> : <Fill x={5} width={50} height={60} fill={theme.bottle} animatedProps={y} />}</G>
      <Rect x={11} y={42} width={38} height={24} rx={5} fill={theme.primaryForeground} /><Path d="M17 50h26M17 57h16" stroke={theme.input} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  )
}

export { Bottle }
