import * as React from "react"
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, useWindowDimensions, View, type ViewStyle } from "react-native"
import { Path, Svg } from "react-native-svg"

import { ChevronLeftIcon, PhoneIcon, type IconShape } from "../../shared/icons"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { Enter, Glide } from "../motion/motion"
import { Icon, type ThemeColor } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Text } from "../ui/text"

export type Hue = "blue" | "violet" | "green" | "amber" | "teal" | "rose" | "coral"
/** Each app, or each kind of thing in it, has one hue. It never carries meaning alone: words sit beside it. */
const HUES = {
  blue: { bg: "bg-blue", surface: "bg-blue-surface", soft: "bg-blue-soft", solid: "bg-blue-solid", text: "text-blue-foreground", mark: "blue", ink: "blueForeground" },
  violet: { bg: "bg-violet", surface: "bg-violet-surface", soft: "bg-violet-soft", solid: "bg-violet-solid", text: "text-violet-foreground", mark: "violet", ink: "violetForeground" },
  green: { bg: "bg-green", surface: "bg-green-surface", soft: "bg-green-soft", solid: "bg-green-solid", text: "text-green-foreground", mark: "green", ink: "greenForeground" },
  amber: { bg: "bg-amber", surface: "bg-amber-surface", soft: "bg-amber-soft", solid: "bg-amber-solid", text: "text-amber-foreground", mark: "amber", ink: "amberForeground" },
  teal: { bg: "bg-teal", surface: "bg-teal-surface", soft: "bg-teal-soft", solid: "bg-teal-solid", text: "text-teal-foreground", mark: "teal", ink: "tealForeground" },
  rose: { bg: "bg-rose", surface: "bg-rose-surface", soft: "bg-rose-soft", solid: "bg-rose-solid", text: "text-rose-foreground", mark: "rose", ink: "roseForeground" },
  coral: { bg: "bg-coral", surface: "bg-coral-surface", soft: "bg-coral-soft", solid: "bg-coral-solid", text: "text-coral-foreground", mark: "coral", ink: "coralForeground" },
} as const satisfies Record<Hue, { bg: string; surface: string; soft: string; solid: string; text: string; mark: ThemeColor; ink: ThemeColor }>

type AppScreenProps = Insets & {
  hue: Hue
  title: string
  subtitle?: string
  /** The subtitle in plain text color, over a picture. */
  plain?: boolean
  aside?: React.ReactNode
  /** Line the title up with the top of a tall aside. */
  high?: boolean
  onBack?: () => void
  /** The colored part at the top. */
  hero?: React.ReactNode
  heroClassName?: string
  /** Stays in view under the page, with no line above it. */
  footer?: React.ReactNode
  bar?: React.ReactNode
  className?: string
  children?: React.ReactNode
  /** Over everything, for a moment that takes the whole screen. */
  over?: React.ReactNode
}

/** An app screen: a colored top with the one thing that matters, and the rest under it. */
function AppScreen({ hue, title, subtitle, plain, aside, high, onBack, hero, heroClassName, footer, bar, top = 0, bottom = 0, className, children, over }: AppScreenProps) {
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-background">
      <View className={cn("overflow-hidden rounded-b-[32px] px-5 pb-4.5", HUES[hue].surface, heroClassName)} style={{ paddingTop: top + 5 }}><AppTitle hue={hue} plain={plain} title={title} subtitle={subtitle} aside={aside} high={high} onBack={onBack} />{hero}</View>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} className="flex-1" contentContainerClassName={cn("grow gap-3 px-4 pt-4 pb-3.5", className)}>{children}</ScrollView>
      {footer && <View className="gap-2.5 px-4" style={{ paddingBottom: Math.max(16, bottom) }}>{footer}</View>}
      {bar}{over}
    </KeyboardAvoidingView>
  )
}

function AppTitle({ hue, title, subtitle, plain, aside, high, onBack }: Pick<AppScreenProps, "hue" | "title" | "subtitle" | "plain" | "aside" | "high" | "onBack">) {
  return (
    <View className={cn("min-h-11 flex-row", high ? "items-start" : "items-center")}>
      {onBack && <Pressable role="button" aria-label="Back" onPress={onBack} className="-ml-3 -mr-0.5 size-11 items-center justify-center rounded-full active:opacity-60"><Icon icon={ChevronLeftIcon} size={24} /></Pressable>}
      <View className={cn("min-w-0 flex-1", high && "pt-1")}><Text role="heading" className="text-2xl/7 font-bold tracking-[-0.5px]">{title}</Text>{!!subtitle && <Text className={cn("text-sm/5", plain ? "" : HUES[hue].text)}>{subtitle}</Text>}</View>
      {aside}
    </View>
  )
}

/** A round button with a picture on it. Its name is for screen readers, so it has to say what it does. */
function RoundButton({ icon, label, onPress, className, color = "foreground", size = 22, strokeWidth }: { icon: IconShape; label: string; onPress?: () => void; className?: string; color?: ThemeColor; size?: number; strokeWidth?: number }) {
  return <Pressable role="button" aria-label={label} onPress={onPress} className={cn("size-11 items-center justify-center rounded-full bg-card active:opacity-70", className)}><Icon icon={icon} size={size} color={color} strokeWidth={strokeWidth} /></Pressable>
}

type AppBarProps = { hue: Hue; items: readonly { value: string; label: string; icon: IconShape }[]; value: string; onValueChange: (value: string) => void; bottom?: number; /** For a screen that is always dark. */ night?: boolean }
/** The app's main places, with a pill behind the one you are in. */
function AppBar({ hue, items, value, onValueChange, bottom = 0, night }: AppBarProps) {
  return (
    <View role="tablist" className={cn("flex-row border-t px-2.5 pt-2", night ? "border-night-raised bg-night" : "border-border bg-card")} style={{ paddingBottom: Math.max(6, bottom - 12) }}>
      {items.map((t) => {
        const on = t.value === value
        return (
          <Pressable key={t.value} role="tab" aria-selected={on} aria-label={t.label} onPress={() => onValueChange(t.value)} className="min-h-13 flex-1 items-center gap-0.75 active:opacity-70">
            {on ? <Enter how="pop" className={cn("h-8 w-15 items-center justify-center rounded-full", night ? "bg-night-hill" : HUES[hue].surface)}><Icon icon={t.icon} size={22} strokeWidth={2} color={night ? "primaryForeground" : HUES[hue].ink} /></Enter> : <View className="h-8 w-15 items-center justify-center"><Icon icon={t.icon} size={22} color={night ? "nightMist" : "mutedForeground"} /></View>}
            <Text numberOfLines={1} className={cn("text-[13px]/4.5 font-semibold", night ? (on ? "text-primary-foreground" : "text-night-mist") : on ? HUES[hue].text : "text-muted-foreground")}>{t.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

type Choice<T extends string | number> = { value: T; label: string; hue?: Hue; /** How much of the row it takes, against the others. */ grow?: number }
type ChoicesProps<T extends string | number> = { "aria-label": string; options: readonly Choice<T>[]; value: T | null; onValueChange: (value: T) => void; className?: string; itemClassName?: string; textClassName?: string; /** The one that is on. Dark on light unless you say so. */ on?: readonly [box: string, text: string]; off?: readonly [box: string, text: string] }
/** A row of pills where one is on. */
function Choices<T extends string | number>({ options, value, onValueChange, className, itemClassName, textClassName, on = ["bg-foreground", "text-background"], off = ["bg-card", "text-foreground"], ...props }: ChoicesProps<T>) {
  return (
    <View role="radiogroup" {...props} className={cn("flex-row gap-1.5", className)}>
      {options.map((o) => { const now = o.value === value; return <Pressable key={o.value} role="radio" aria-checked={now} aria-label={o.label} onPress={() => onValueChange(o.value)} style={{ flexGrow: o.grow ?? 1, flexBasis: 0 }} className={cn("h-11 items-center justify-center rounded-full active:opacity-70", now ? on[0] : off[0], itemClassName)}><Text numberOfLines={1} className={cn("text-sm/5 font-semibold", textClassName, now ? on[1] : off[1])}>{o.label}</Text></Pressable> })}
    </View>
  )
}

/** Pills you can turn on and off, as many as you like. */
function Picks({ options, value, onValueChange, tick, on = ["bg-foreground", "text-background"], off = ["bg-muted", "text-foreground"], className, itemClassName, textClassName, ...props }: { "aria-label": string; options: readonly string[]; value: readonly string[]; onValueChange: (value: string[]) => void; tick?: boolean; on?: readonly [string, string]; off?: readonly [string, string]; className?: string; itemClassName?: string; textClassName?: string }) {
  return (
    <View role="group" {...props} className={cn("flex-row flex-wrap gap-2", className)}>
      {options.map((o) => { const now = value.includes(o); return <Pressable key={o} role="checkbox" aria-checked={now} aria-label={o} onPress={() => onValueChange(now ? value.filter((x) => x !== o) : [...value, o])} className={cn("h-11 flex-row items-center gap-1.5 rounded-full px-4 active:opacity-70", now ? on[0] : off[0], itemClassName)}>{tick && now && <Tick />}<Text className={cn("text-[15px]/5.5 font-semibold", textClassName, now ? on[1] : off[1])}>{o}</Text></Pressable> })}
    </View>
  )
}

/** A small, bold check mark. */
function Tick({ size = 14, color = "primaryForeground" }: { size?: number; color?: ThemeColor }) {
  const theme = useTheme()
  return <Svg width={size} height={size} viewBox="0 0 16 16" aria-hidden fill="none" stroke={theme[color]} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d="M3 8.5l3.3 3.3L13 4.7" /></Svg>
}

/** The round mark at the end of a row you can tick. */
function TickMark({ on, size = 30, className = "border-green-solid bg-green-solid" }: { on: boolean; size?: number; className?: string }) {
  return <Glide ms={200} className={cn("items-center justify-center rounded-full border-2 border-input", on && className)} style={{ width: size, height: size }}>{on && <Tick size={Math.round(size / 2)} />}</Glide>
}

/** The switch on its own, for a row that is one big switch. */
function Knob({ on, className = "bg-blue", offClassName = "bg-input" }: { on: boolean; className?: string; offClassName?: string }) {
  return <Glide ms={250} className={cn("h-8 w-13.5 rounded-full p-0.75", on ? className : offClassName)}><Glide ms={250} className="size-6.5 rounded-full bg-primary-foreground" style={{ transform: [{ translateX: on ? 22 : 0 }] }} /></Glide>
}

type SwitchRowProps = { title: string; detail?: string; detailClassName?: string; on: boolean; onChange: (on: boolean) => void; icon?: React.ReactNode; className?: string; knobClassName?: string }
function SwitchRow({ title, detail, detailClassName, on, onChange, icon, className, knobClassName }: SwitchRowProps) {
  return <Pressable role="switch" aria-checked={on} aria-label={detail ? `${title}. ${detail}` : title} onPress={() => onChange(!on)} className={cn("flex-row items-center gap-3 active:opacity-80", className)}>{icon}<View className="min-w-0 flex-1"><Text className="font-semibold">{title}</Text>{!!detail && <Text className={cn("text-sm/5.5 text-muted-foreground", detailClassName)}>{detail}</Text>}</View><Knob on={on} className={knobClassName} /></Pressable>
}

/**
 * Room for a drawing made of parts at exact places. It is laid out at `width` and shrinks to fit a narrower phone.
 * `edge` is how much of the screen's width is already taken on both sides together.
 */
function Stage({ width = 350, height, edge = 40, className, children }: { width?: number; height: number; edge?: number; className?: string; children: React.ReactNode }) {
  const scale = Math.min(1, (useWindowDimensions().width - edge) / width)
  return <View className={cn("self-center", className)} style={{ width: width * scale, height: height * scale }}><View style={scale < 1 ? { width, height, transform: [{ scale }], transformOrigin: "top left" } : { width, height }}>{children}</View></View>
}

/** A phone narrower than 360 points, where side by side buttons need less room at their ends. */
const useSlim = () => useWindowDimensions().width < 360

/** When to call for help, with the button that does it. Keep it on screen: never fold it away. */
function HelpCall({ sign, action, label = "Call my clinic", onCall }: { sign: string; action: string; label?: string; onCall: () => void }) {
  return <Enter className="flex-row items-center gap-3 rounded-[24px] bg-destructive-surface py-3 pr-3 pl-4"><Text className="min-w-0 flex-1 text-sm/5"><Text className="text-sm/5 font-semibold text-destructive">{sign}</Text>{` ${action}`}</Text><RoundButton icon={PhoneIcon} label={label} onPress={onCall} color="destructive" /></Enter>
}

type RangeProps = { "aria-label": string; value: number; min: number; max: number; step?: number; onValueChange: (value: number) => void; format?: (value: number) => string; className?: string; track: string; fill: string; /** The round handle. Without it, the line itself is what you drag. */ thumb?: string }
/** A line you drag along, thick enough for a thumb. Swipe up and down with a screen reader. */
function Range({ value, min, max, step = 1, onValueChange, format = String, className, track, fill, thumb, ...props }: RangeProps) {
  const [width, setWidth] = React.useState(0), part = (value - min) / (max - min), room = thumb ? 32 : 0
  const set = (n: number) => { const v = Math.max(min, Math.min(max, Math.round(n / step) * step)); if (v !== value) onValueChange(v) }, from = (x: number) => { if (width) set(min + ((x - room / 2) / (width - room)) * (max - min)) }
  return (
    <View {...props} accessible role="slider" accessibilityRole="adjustable" accessibilityValue={{ min, max, now: value, text: format(value) }} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => set(value + (e.nativeEvent.actionName === "increment" ? step : -step))} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} hitSlop={thumb ? undefined : 6} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={(e) => from(e.nativeEvent.locationX)} onResponderMove={(e) => from(e.nativeEvent.locationX)} className={cn("justify-center", className)}>
      <View pointerEvents="none" className={cn("w-full overflow-hidden rounded-full", thumb ? "h-3" : "h-2.5", track)}><View className={cn("h-full rounded-full", fill)} style={{ width: `${part * 100}%` }} /></View>
      {thumb && <View pointerEvents="none" className={cn("absolute size-8 rounded-full border-4 bg-card", thumb)} style={{ left: part * Math.max(0, width - 32) }} />}
    </View>
  )
}

/** The line of a ticket you could tear along. A phone can't dash one side of a box, so this is the top of a dashed one. */
function Tear({ className }: { className: string }) {
  return <View aria-hidden className="h-0.5 overflow-hidden"><View className={cn("-mx-0.5 h-2 border-2 border-dashed", className)} /></View>
}

/** A card with the app corner. */
function Panel({ className, how = "rise", delay, style, ...props }: React.ComponentProps<typeof View> & { how?: "rise" | "still"; delay?: number; style?: ViewStyle }) {
  const look = cn("rounded-[24px] border border-border bg-card", className)
  return how === "still" ? <View {...props} style={style} className={look} /> : <Enter {...props} style={style} delay={delay} className={look} />
}

function Heading({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text role="heading" aria-level={2} {...props} className={cn("font-semibold", className)} />
}

/** A number that matters, with its unit small beside it. */
function Figure({ children, unit, className, unitClassName }: { children: React.ReactNode; unit?: string; className?: string; unitClassName?: string }) {
  return <Text className={cn("text-[28px]/8 font-bold tracking-[-0.6px] tabular-nums", className)}>{children}{unit && <Text className={cn("text-sm/5 font-medium tracking-[0px]", unitClassName)}>{` ${unit}`}</Text>}</Text>
}

export { AppBar, AppScreen, AppTitle, Choices, Figure as BigNumber, Heading, HelpCall, HUES, Knob, Panel, Picks, Range, RoundButton, Stage, SwitchRow, Tear, Tick, TickMark, useSlim, type AppBarProps, type AppScreenProps }
