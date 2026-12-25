import * as React from "react"
import { AccessibilityInfo, Animated, Easing } from "react-native"
import { Path, Svg } from "react-native-svg"

import { useTheme } from "../lib/use-theme"
import type { ThemeColor } from "./icon"

/** Say what is loading in words next to it. It stands still for people who asked for less motion. */
function Spinner({ size = 24, color = "foreground" }: { size?: number; color?: ThemeColor }) {
  const theme = useTheme(), turn = React.useRef(new Animated.Value(0)).current
  React.useEffect(() => {
    let live = true
    const spin = Animated.loop(Animated.timing(turn, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true }))
    AccessibilityInfo.isReduceMotionEnabled().then((still) => { if (live && !still) spin.start() })
    return () => { live = false; spin.stop() }
  }, [turn])
  return (
    <Animated.View aria-hidden style={{ width: size, height: size, transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={theme[color]} strokeWidth={2.5} strokeLinecap="round"><Path d="M12 3a9 9 0 1 1-9 9" /></Svg>
    </Animated.View>
  )
}

export { Spinner }
