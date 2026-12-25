import * as React from "react"

import type { IconShape } from "../../shared/icons"
import { cn } from "../lib/utils"

type IconProps = Omit<React.ComponentProps<"svg">, "children"> & {
  icon: IconShape
  size?: number
  /** Say what the icon means when no words next to it do. Without this, screen readers skip it. */
  label?: string
}

function Icon({ icon, size = 18, label, strokeWidth = 1.5, className, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} {...props} className={cn("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {icon.map((d) => <path key={d} d={d} />)}
    </svg>
  )
}

export { Icon, type IconProps }
