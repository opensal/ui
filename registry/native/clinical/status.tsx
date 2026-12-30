import * as React from "react"
import { View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { STATUS, statusShapes, type StatusKind } from "../../shared/status"
import { useTheme } from "../lib/use-theme"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Text } from "../ui/text"

const STYLE: Record<StatusKind, { box: string; text: string; color: keyof ReturnType<typeof useTheme> }> = {
  normal: { box: "p-0", text: "text-status-normal", color: "statusNormal" },
  high: { box: "bg-status-high-surface", text: "text-status-high", color: "statusHigh" },
  low: { box: "bg-status-low-surface", text: "text-status-low", color: "statusLow" },
  critical: { box: "bg-status-critical-surface", text: "text-status-critical", color: "statusCritical" },
  pending: { box: "border-dashed border-status-pending-border bg-status-pending-surface", text: "text-status-pending", color: "statusPending" },
  draft: { box: "bg-status-draft-surface", text: "text-status-draft", color: "statusDraft" },
  stale: { box: "border-input", text: "text-status-stale", color: "statusStale" },
}

type StatusProps = Omit<React.ComponentProps<typeof View>, "children"> & { kind: StatusKind; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; children?: string }

function Status({ kind, shape, className, children, ...props }: StatusProps) {
  const style = STYLE[kind], theme = useTheme(), color = theme[style.color]
  return (
    <View {...props} className={cn("min-h-6.5 max-w-full flex-row items-center gap-1.5 self-start rounded-chip border border-transparent py-0.75 pr-2.25 pl-2", usePill(shape) && "rounded-full pr-2.75 pl-2.25", style.box, className)}>
      <Svg width={14} height={14} viewBox="0 0 16 16" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {statusShapes(kind).map(({ d, solid, line, cut }) => <Path key={d} d={d} fill={solid ? color : "none"} stroke={cut ? theme.statusCriticalSurface : line ? color : "none"} strokeWidth={line} />)}
      </Svg>
      <Text className={cn("shrink text-[13px]/4.5 font-semibold", style.text)}>{children ?? STATUS[kind].label}</Text>
    </View>
  )
}

export { Status, type StatusProps }
