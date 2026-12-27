import * as React from "react"
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native"
import { Circle, Path, Svg } from "react-native-svg"

import type { Picture as Drawing } from "../../shared/art/picture"
import { ChevronLeftIcon, type IconShape } from "../../shared/icons"
import type { ChartPerson } from "../../shared/main/chart"
import type { Hue } from "../../shared/main/hue"
import { INK_HEIGHT, INK_WIDTH, toInk, useInk } from "../../shared/main/ink"
import { linePath, trendPoints } from "../../shared/main/trend"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { HUES } from "../apps/parts"
import { Picture } from "../motion/picture"
import { Icon, type ThemeColor } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Text } from "../ui/text"

type RoundButtonProps = Omit<React.ComponentProps<typeof Pressable>, "children"> & { icon: IconShape; label: string; size?: number; color?: ThemeColor; className?: string }
/** A round button with only an icon. Its name has to say what it does. */
function RoundButton({ icon, label, size = 20, color = "statusDraft", className, ...props }: RoundButtonProps) {
  return <Pressable role="button" aria-label={label} {...props} className={cn("size-11 items-center justify-center rounded-full active:bg-muted", className)}><Icon icon={icon} size={size} color={color} /></Pressable>
}
type PillProps = Omit<React.ComponentProps<typeof Pressable>, "children"> & { children: string; icon?: IconShape; iconSize?: number; color?: ThemeColor; className?: string; textClassName?: string; /** Which one is on. Leave it out for a button that does something. */ on?: boolean }
/** A quiet pill for a tool or a choice. */
function PillButton({ children, icon, iconSize = 20, color, on, className, textClassName, ...props }: PillProps) {
  return <Pressable role="button" aria-label={children} aria-pressed={on} hitSlop={2} {...props} className={cn("h-10 flex-row items-center justify-center gap-1.75 rounded-full px-4 active:opacity-70", className)}>{icon && <Icon icon={icon} size={iconSize} color={color ?? "mutedForeground"} />}<Text className={cn("text-sm/5 font-semibold text-muted-foreground", textClassName)}>{children}</Text></Pressable>
}
function Initials({ children, hue = "blue", size = 44, className }: { children: string; hue?: Hue; size?: number; className?: string }) {
  return <View aria-hidden className={cn("shrink-0 items-center justify-center rounded-full", HUES[hue].surface, className)} style={{ width: size, height: size }}><Text className={cn("text-[13px]/5.5 font-semibold", HUES[hue].text)}>{children}</Text></View>
}
/** A round picture of a person, cut at the shoulders. Pass `photo` when your app has one. */
function Face({ picture, photo, size = 44, className }: { picture: Drawing; photo?: React.ReactNode; size?: number; className?: string }) {
  return <View aria-hidden className={cn("shrink-0 items-center justify-end overflow-hidden rounded-full bg-blue-soft", className)} style={{ width: size, height: size }}>{photo ?? <Picture picture={picture} width={size * 0.88} />}</View>
}
/** A number that matters, with its unit small beside it. */
function BigNumber({ children, unit, className }: { children: React.ReactNode; unit?: string; className?: string }) {
  return <Text className={cn("text-[34px]/9.5 font-bold tracking-[-1px] tabular-nums", className)}>{children}{!!unit && <Text className="text-[13px]/4.5 font-normal tracking-[0px]">{" "}{unit}</Text>}</Text>
}
/** A small line with a dot on the newest value. */
function TrendLine({ values, width, height, color }: { values: readonly number[]; width: number; height: number; color: ThemeColor }) {
  const theme = useTheme(), p = trendPoints(values, width, height), [x, y] = p[p.length - 1]
  return <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden><Path d={linePath(p)} fill="none" stroke={theme[color]} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /><Circle cx={x} cy={y} r={5} fill={theme[color]} /></Svg>
}
/** Under the name. The warning is never cut off. */
function PersonLine({ person }: { person: ChartPerson }) {
  return <Text className="text-[13px]/4.5 text-muted-foreground">{person.age}{!!person.warning && <>. <Text className="text-[13px]/4.5 font-semibold text-destructive">{person.warning}</Text></>}</Text>
}

type TopProps = { top?: number; title: string; detail?: React.ReactNode; onBack?: () => void; actions?: React.ReactNode; className?: string }
/** The way back, who or what it is, and one or two actions. */
function TopBar({ top = 0, title, detail, onBack, actions, className }: TopProps) {
  return (
    <View className={cn("w-full max-w-160 shrink-0 flex-row items-center gap-1.5 self-center pr-4 pb-2.5", onBack ? "pl-2" : "pl-4", className)} style={{ paddingTop: top + 5 }}>
      {onBack && <RoundButton icon={ChevronLeftIcon} size={24} color="accentForeground" label="Back" onPress={onBack} />}
      <View className="min-w-0 flex-1"><Text role="heading" className="text-xl/6.5 font-semibold">{title}</Text>{typeof detail === "string" ? <Text className="text-[13px]/4.5 text-muted-foreground">{detail}</Text> : detail}</View>
      {actions && <View className="flex-row">{actions}</View>}
    </View>
  )
}
/** Actions that stay in view at the bottom, above the keyboard. */
function FootBar({ bottom = 0, className, children }: { bottom?: number; className?: string; children: React.ReactNode }) {
  return <View className={cn("shrink-0 border-t border-border bg-card px-4 pt-3", className)} style={{ paddingBottom: Math.max(16, bottom) }}><View className="w-full max-w-152 flex-row gap-2.5 self-center">{children}</View></View>
}
/** The whole screen: something fixed at the top, a page that scrolls, and something fixed at the bottom. */
function Frame({ head, foot, over, className, contentClassName, scroll = true, children }: { head?: React.ReactNode; foot?: React.ReactNode; over?: React.ReactNode; className?: string; contentClassName?: string; scroll?: boolean; children: React.ReactNode }) {
  const body = cn("w-full max-w-160 grow gap-3 self-center px-4 pt-1 pb-6", contentClassName)
  return <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className={cn("flex-1 bg-background", className)}>{head}{scroll ? <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} className="flex-1" contentContainerClassName={body}>{children}</ScrollView> : <View className={cn("min-h-0 flex-1", body)}>{children}</View>}{foot}{over}</KeyboardAvoidingView>
}

type InkPadProps = { /** The line so far, as an SVG path. Empty when nothing is drawn. */ value: string; onValueChange: (path: string) => void; label: string; hint?: string; hintClassName?: string; className?: string; strokeWidth?: number; children?: React.ReactNode }
/** Room to draw a signature. It never starts with one in it. */
function InkPad({ value, onValueChange, label, hint, hintClassName, className, strokeWidth = 8, children }: InkPadProps) {
  const box = React.useRef({ width: 1, height: 1 }), pen = useInk(onValueChange, value), at = (e: { nativeEvent: { locationX: number; locationY: number } }) => toInk(e.nativeEvent.locationX, e.nativeEvent.locationY, box.current.width, box.current.height)
  return (
    <View accessible role="img" aria-label={value ? `${label}, drawn` : `${label}, empty`} onLayout={(e) => { box.current = e.nativeEvent.layout }} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={(e) => pen.down(at(e))} onResponderMove={(e) => pen.move(at(e))} onResponderRelease={pen.up} onResponderTerminate={pen.up} className={cn("overflow-hidden", className)}>
      <View pointerEvents="none" className="absolute inset-0">{children}{!value && !!hint && <View className={cn("absolute", hintClassName)}><Text className="text-muted-foreground">{hint}</Text></View>}<Ink value={value} strokeWidth={strokeWidth} /></View>
    </View>
  )
}
function Ink({ value, strokeWidth = 8, width = "100%", height = "100%", color = "foreground", label }: { value: string; strokeWidth?: number; width?: number | "100%"; height?: number | "100%"; color?: ThemeColor; label?: string }) {
  const theme = useTheme()
  return <Svg width={width} height={height} viewBox={`0 0 ${INK_WIDTH} ${INK_HEIGHT}`} {...(label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true })}>{!!value && <Path d={value} fill="none" stroke={theme[color]} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />}</Svg>
}

export { BigNumber, Face, FootBar, Frame, HUES, Initials, Ink, InkPad, PersonLine, PillButton, RoundButton, TopBar, TrendLine }
export type { Hue, Insets }
