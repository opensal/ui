import * as React from "react"
import { Path, Svg } from "react-native-svg"

import type { IconShape } from "../../shared/icons"
import { useTheme } from "../lib/use-theme"

export type ThemeColor = Exclude<keyof ReturnType<typeof useTheme>, "overlay">
type IconProps = Omit<React.ComponentProps<typeof Svg>, "children" | "color"> & {
  icon: IconShape
  size?: number
  /** A token, because an icon can't take its color from the text around it on a phone. */
  color?: ThemeColor
  /** Say what the icon means when no words next to it do. Without this, screen readers skip it. */
  label?: string
}

function Icon({ icon, size = 18, color = "foreground", label, strokeWidth = 1.5, ...props }: IconProps) {
  const theme = useTheme()
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} {...props} fill="none" stroke={theme[color]} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {icon.map((d) => <Path key={d} d={d} />)}
    </Svg>
  )
}

export { Icon, type IconProps }
