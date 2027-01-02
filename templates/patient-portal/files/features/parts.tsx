import * as React from "react"
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { cn } from "@/components/opensal/lib/utils"
import { Picture } from "@/components/opensal/motion/picture"
import { Scene } from "@/components/opensal/patient/scene"
import { PEBBLE, PEBBLE_ASLEEP } from "@/components/opensal/shared/art/pebble"
import type { Picture as Drawing } from "@/components/opensal/shared/art/picture"
import { CLINICIANS, FAMILY } from "@/components/opensal/shared/art/people"
import { AlertCircleIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, InfoIcon, type IconShape } from "@/components/opensal/shared/icons"
import type { Hue } from "@/components/opensal/shared/main/hue"
import { VISIT_TONES, type VisitTone } from "@/components/opensal/shared/patient"
import { IconSpot, PersonSpot } from "@/components/opensal/staff/parts"
import { Button } from "@/components/opensal/ui/button"
import { Sheet } from "@/components/opensal/ui/dialog"
import { Field, FieldDescription, FieldLabel, Input } from "@/components/opensal/ui/field"
import { Icon, type ThemeColor } from "@/components/opensal/ui/icon"
import { Skeleton } from "@/components/opensal/ui/skeleton"
import { Text } from "@/components/opensal/ui/text"
import { Textarea } from "@/components/opensal/ui/textarea"
import { back } from "@/lib/go"
import type { Asked } from "@/lib/use-ask"

// ---- Room ----
/** A tablet has room for the places at the edge, and a computer for a second column. */
export const useSize = () => { const { width } = useWindowDimensions(); return { width, tablet: width >= 700, desk: width >= 1080 } }

// ---- People ----
const FACES = { ...CLINICIANS, ...FAMILY }
export type FaceName = keyof typeof FACES
export const FACE_HUE: Record<FaceName, Hue> = { ada: "blue", ben: "teal", mira: "violet", jonas: "green", lena: "rose", omar: "amber", priya: "coral", tom: "blue", rowan: "amber", milo: "teal", june: "rose" }
/** Someone's picture. `photo` comes from your server, and the made-up people have a drawing. Without either they get their initials. */
export type Person = { name: string; photo?: React.ReactNode; face?: FaceName }
export const hueOf = (p: Person): Hue => (p.face ? FACE_HUE[p.face] : "blue")
export const drawn = (p: Person, width: number) => p.photo ?? (p.face && <Picture picture={FACES[p.face]} width={width} />)
export const drawingOf = (p: Person) => (p.face ? FACES[p.face] : undefined)
export const Face = ({ who, size = 40 }: { who: Person; size?: number }) => <PersonSpot name={who.name} hue={hueOf(who)} picture={drawn(who, Math.round(size * 0.9))} size={size} />
/** A few faces, one over the other. */
export const Faces = ({ people, size = 32 }: { people: Person[]; size?: number }) => <View aria-hidden className="flex-row pr-2">{people.map((p) => <View key={p.name} className="-mr-2 rounded-full border-2 border-card"><Face who={p} size={size - 4} /></View>)}</View>

// ---- Buttons ----
type PressProps = { children: string; icon?: IconShape; tone?: "primary" | "plain" | "quiet" | "bad"; small?: boolean; className?: string; disabled?: boolean; onPress: () => unknown; /** Only a person may do it: signing, agreeing. */ person?: boolean }
/** One button. `primary` is the one thing to do here, `plain` the other way, `quiet` a small extra, and `bad` takes something away. */
export function Press({ children, icon, tone = "primary", small, className, disabled, onPress, person }: PressProps) {
  const color: ThemeColor = disabled ? "mutedForeground" : tone === "primary" ? "primaryForeground" : tone === "quiet" ? "accentForeground" : tone === "bad" ? "destructive" : "foreground"
  return <Button size="lg" personOnly={person} variant={({ primary: "default", plain: "secondary", quiet: "ghost", bad: "destructive" } as const)[tone]} disabled={disabled} onPress={onPress} className={cn("shrink px-4", small && "h-11", tone === "plain" && !disabled && "border-border-strong bg-card", className)}>{icon && <Icon icon={icon} size={20} color={color} />}<Text numberOfLines={2} className={cn("shrink text-center", tone === "quiet" && "text-accent-foreground")}>{children}</Text></Button>
}
export function Round({ icon, label, onPress, on, dot, plain, pressed }: { icon: IconShape; label: string; onPress: () => unknown; on?: boolean; /** Something new is behind it. */ dot?: boolean; plain?: boolean; pressed?: boolean }) {
  return <Pressable role="button" aria-label={dot ? `${label}, something new` : label} aria-pressed={pressed} accessibilityState={pressed === undefined ? undefined : { selected: pressed }} onPress={() => void onPress()} className={cn("size-11 shrink-0 items-center justify-center rounded-full active:bg-muted", !plain && "border border-border bg-card", on && "border-ring bg-accent")}><Icon icon={icon} size={22} color={on ? "accentForeground" : "foreground"} />{dot && <View className="absolute top-2.25 right-2.25 size-2.5 rounded-full border-2 border-card bg-destructive" />}</Pressable>
}

// ---- Pages ----
type PageProps = {
  title: string
  /** One of the main places: a large title and no way back. */
  root?: boolean
  /** Where back goes when they came from nowhere. */
  from?: string
  onBack?: () => void
  aside?: React.ReactNode
  /** Small, next to the title. */
  detail?: string
  children: React.ReactNode
  /** The thing to do here. It stays in view. */
  footer?: React.ReactNode
  /** A narrow column, for forms and for reading. */
  narrow?: "read" | "form"
  /** Turn it off when something inside scrolls by itself. */
  scroll?: boolean
}
const WIDTH = { read: "w-full max-w-180", form: "w-full max-w-110 self-center" }

/** A screen: its title, what scrolls, and the buttons that stay. */
export function Page({ title, root, from = "/", onBack, aside, detail, children, footer, narrow, scroll = true }: PageProps) {
  const { tablet, desk } = useSize(), { top } = useSafeAreaInsets(), side = desk ? 40 : tablet ? 28 : 16, body = narrow ? <View className={cn("gap-5", WIDTH[narrow], !scroll && "flex-1")}>{children}</View> : children
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-background">
      <View className="min-h-15 flex-row items-center gap-2 py-2" style={{ marginTop: top, paddingLeft: root ? side : side - 8, paddingRight: side, paddingTop: desk ? 20 : tablet ? 14 : 8 }}>
        {!root && <Round plain icon={ChevronLeftIcon} label="Back" onPress={onBack ?? (() => back(from))} />}
        <View className="min-w-0 flex-1"><Text role="heading" className={root ? "text-[26px]/8 font-semibold tracking-[-0.3px]" : "text-xl/7 font-semibold"}>{title}</Text>{detail && <Text numberOfLines={1} className="text-sm/5 text-muted-foreground">{detail}</Text>}</View>{aside}
      </View>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} className="flex-1" contentContainerClassName={tablet ? "gap-4.5" : "gap-4"} contentContainerStyle={{ paddingHorizontal: side, paddingTop: 4, paddingBottom: desk ? 40 : tablet ? 28 : 24 }}>{body}</ScrollView> : <View className="min-h-0 flex-1" style={{ paddingHorizontal: side }}>{body}</View>}
      {footer && <Foot>{footer}</Foot>}
    </KeyboardAvoidingView>
  )
}
/** The buttons one by one, also out of a fragment. */
const each = (children: React.ReactNode) => React.Children.toArray(React.isValidElement<{ children?: React.ReactNode }>(children) && children.type === React.Fragment ? children.props.children : children)
/** The buttons under a page. On a phone they share its width, and with room they stand at the end. */
export function Foot({ children }: { children: React.ReactNode }) {
  const { tablet, desk } = useSize(), buttons = each(children)
  return <View className="flex-row gap-2.5 border-t border-border bg-card" style={{ paddingHorizontal: desk ? 40 : tablet ? 28 : 16, paddingTop: 12, paddingBottom: tablet ? 14 : 16, justifyContent: tablet ? "flex-end" : undefined }}>{buttons.map((c, i) => <View key={i} className={tablet ? "min-w-50" : "min-w-0 flex-1"}>{c}</View>)}</View>
}
/** A page that begins with a landscape: the first thing they see. */
export function ScenePage({ picture, wide, height = 264, top: over, title, children }: { picture: Drawing; wide: Drawing; height?: number; /** What stands on the sky: their name, and small buttons. */ top: React.ReactNode; title: string; children: React.ReactNode }) {
  const { tablet, desk } = useSize(), { top } = useSafeAreaInsets(), side = desk ? 40 : tablet ? 28 : 16
  return (
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} className="flex-1 bg-background" contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={tablet && { paddingHorizontal: side, paddingTop: 18 + top }}><Scene picture={picture} wide={wide} height={tablet ? 250 : height + top} className={tablet ? "rounded-panel" : undefined}><View style={{ paddingHorizontal: tablet ? 24 : 16, paddingTop: tablet ? 20 : top + 10 }} className="gap-1.5">{over}<Text role="heading" className="max-w-70 text-[28px]/8.5 font-semibold tracking-[-0.4px]">{title}</Text></View></Scene></View>
      <View className={cn("gap-5.5 bg-background", !tablet && "-mt-12 rounded-t-[28px] pt-5")} style={{ paddingHorizontal: side, paddingTop: tablet ? 18 : undefined }}>{children}</View>
    </ScrollView>
  )
}
/** Two columns on a computer, and one under the other everywhere else. */
export function Two({ children, side, even }: { children: React.ReactNode; side: React.ReactNode; even?: boolean }) {
  const { desk } = useSize()
  return <View className={desk ? "flex-row items-start gap-6" : "gap-5"}><View className={cn("gap-5", desk && "min-w-0 flex-1")}>{children}</View><View className={cn("gap-5", desk && (even ? "min-w-0 flex-1" : "w-85"))}>{side}</View></View>
}
/** Cards beside each other with room: one on a phone, two on a tablet, three on a computer. */
export function Cards({ children, most = 3, least = 1, between = Math.min(most, Math.max(2, most - 1)), gap = 12 }: { children: React.ReactNode; most?: number; /** On a phone. */ least?: number; /** On a tablet. */ between?: number; gap?: number }) {
  const { tablet, desk } = useSize(), [room, setRoom] = React.useState(0), n = desk ? most : tablet ? between : least
  return <View onLayout={(e) => setRoom(e.nativeEvent.layout.width)} className="flex-row flex-wrap" style={{ gap }}>{React.Children.toArray(children).map((c, i) => <View key={i} style={{ width: room ? Math.floor((room - gap * (n - 1)) / n) : `${100 / n - 2}%` }}>{c}</View>)}</View>
}
export function Section({ title, link, aside, children }: { title: string; link?: { label: string; onPress: () => unknown }; aside?: React.ReactNode; children: React.ReactNode }) {
  return <View className="gap-3"><View className="min-h-6 flex-row items-center justify-between gap-2"><Text role="heading" className="min-w-0 flex-1 text-[17px]/6 font-semibold">{title}</Text>{aside}{link && <View className="-my-2.5 -mr-3"><Press small tone="quiet" onPress={link.onPress}>{link.label}</Press></View>}</View>{children}</View>
}

// ---- Rows ----
export const List = ({ children }: { children: React.ReactNode }) => <View className="overflow-hidden rounded-card border border-border bg-card">{React.Children.toArray(children).filter(Boolean).map((c, i) => <View key={i} className={i ? "border-t border-border" : undefined}>{c}</View>)}</View>
type RowProps = { title: string; detail?: string; icon?: IconShape; hue?: Hue; who?: Person; /** At the end of the row: a label, or what it is set to. */ end?: React.ReactNode; /** What the end says, for a screen reader. */ says?: string; onPress?: () => unknown; children?: React.ReactNode; open?: boolean }
/** A line in a list. It is a button only when it leads somewhere. */
export function Row({ title, detail, icon, hue = "blue", who, end, says, onPress, children, open }: RowProps) {
  const inside = <>{who ? <Face who={who} size={42} /> : icon && <IconSpot icon={icon} hue={hue} size={42} />}<View className="min-w-0 flex-1"><Text className="font-semibold">{title}</Text>{detail && <Text className="text-sm/5 text-muted-foreground">{detail}</Text>}{children}</View>{end ?? (onPress && <Icon icon={ChevronRightIcon} size={18} color="mutedForeground" />)}</>, look = "min-h-15 w-full flex-row items-center gap-3 px-3.5 py-2.75"
  return onPress ? <Pressable role="button" aria-label={[title, detail, says].filter(Boolean).join(", ")} aria-expanded={open} onPress={() => void onPress()} className={cn(look, "active:bg-muted")}>{inside}</Pressable> : <View accessible={!children} className={look}>{inside}</View>
}
export const Change = () => <Text className="text-sm/5 font-medium text-accent-foreground">Change</Text>
/** A small label. The words carry the meaning, and the color only helps. */
export const Tag = ({ children, tone = "quiet", icon, onCard }: { children: string; tone?: VisitTone; icon?: IconShape; onCard?: boolean }) => <View className={cn("min-h-6.5 shrink-0 flex-row items-center gap-1.25 self-center rounded-full px-2.5", onCard ? "bg-card" : VISIT_TONES[tone][0])}>{icon && <Icon icon={icon} size={16} color={({ good: "statusNormal", wait: "statusPending", bad: "destructive", new: "accentForeground", quiet: "foreground", high: "statusHigh", low: "statusLow" } as const)[tone]} />}<Text className={cn("text-sm/5 font-medium", !onCard && VISIT_TONES[tone][1])}>{children}</Text></View>
export function SwitchRow({ title, detail, on, onChange }: { title: string; detail?: string; on: boolean; onChange: (on: boolean) => unknown }) {
  return <Pressable role="switch" aria-label={[title, detail].filter(Boolean).join(", ")} aria-checked={on} accessibilityState={{ checked: on }} onPress={() => void onChange(!on)} className="min-h-15 w-full flex-row items-center gap-3 px-3.5 py-2.75 active:bg-muted"><View className="min-w-0 flex-1"><Text className="font-semibold">{title}</Text>{detail && <Text className="text-sm/5 text-muted-foreground">{detail}</Text>}</View><View className={cn("h-7 w-12 justify-center rounded-full bg-input px-0.75", on && "items-end bg-primary")}><View className="size-5.5 rounded-full bg-primary-foreground" /></View></Pressable>
}
/** A card to tick. */
export function TickCard({ title, detail, on, onChange }: { title: string; detail?: string; on: boolean; onChange: (on: boolean) => unknown }) {
  return <Pressable role="checkbox" aria-label={[title, detail].filter(Boolean).join(", ")} aria-checked={on} accessibilityState={{ checked: on }} onPress={() => void onChange(!on)} className={cn("min-h-15 w-full flex-row items-center gap-3 rounded-inset border-2 border-border bg-card px-3.5 py-2.5", on && "border-primary bg-accent")}><View className={cn("size-6 items-center justify-center rounded-md border-2 border-input bg-card", on && "border-primary bg-primary")}>{on && <Icon icon={CheckIcon} size={16} strokeWidth={2.4} color="primaryForeground" />}</View><View className="min-w-0 flex-1"><Text className="font-semibold">{title}</Text>{detail && <Text className="text-sm/5 text-muted-foreground">{detail}</Text>}</View></Pressable>
}
export type Option<T extends string = string> = { value: T; label: string; detail?: string; icon?: IconShape; hue?: Hue }
/** One answer out of a few, each on a card of its own. */
export function RadioCards<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T | null; onChange: (value: T) => unknown }) {
  return <View role="radiogroup" aria-label={label} className="gap-3">{options.map((o) => { const on = o.value === value; return <Pressable key={o.value} role="radio" aria-label={[o.label, o.detail].filter(Boolean).join(", ")} aria-checked={on} accessibilityState={{ checked: on }} onPress={() => void onChange(o.value)} className={cn("min-h-15 w-full flex-row items-center gap-3 rounded-inset border-2 border-border bg-card px-3.5 py-2.5", on && "border-primary bg-accent")}>{o.icon && <IconSpot icon={o.icon} hue={o.hue} size={42} />}<View className="min-w-0 flex-1"><Text className="font-semibold">{o.label}</Text>{o.detail && <Text className="text-sm/5 text-muted-foreground">{o.detail}</Text>}</View><View className={cn("size-5.5 rounded-full border-2 border-input", on && "border-[7px] border-primary bg-card")} /></Pressable> })}</View>
}
type ChipsProps<T extends string> = { label: string; options: readonly (T | Option<T>)[]; on: (value: T) => boolean; onPress: (value: T) => unknown; /** In one line that slides, as wide as a phone. */ line?: boolean; /** One answer out of these. */ one?: boolean }
/** Short answers, or ways to narrow a list. */
export function Chips<T extends string>({ label, options, on, onPress, line, one }: ChipsProps<T>) {
  const { tablet } = useSize(), chips = options.map((o) => (typeof o === "string" ? { value: o as T, label: o as string } : (o as Option<T>))).map((o) => { const is = on(o.value); return <Pressable key={o.value} role={one ? "radio" : "button"} aria-label={o.label} {...(one ? { "aria-checked": is } : { "aria-pressed": is })} accessibilityState={one ? { checked: is } : { selected: is }} onPress={() => void onPress(o.value)} className={cn("min-h-11 justify-center rounded-full border border-border-strong bg-card px-3.75 active:bg-muted", is && "border-ring bg-accent active:bg-accent")}><Text className={cn("font-medium", is && "text-accent-foreground")}>{o.label}</Text></Pressable> })
  return line && !tablet ? <ScrollView horizontal role={one ? "radiogroup" : "group"} aria-label={label} showsHorizontalScrollIndicator={false} className="-mx-4 grow-0" contentContainerClassName="gap-2 px-4">{chips}</ScrollView> : <View role={one ? "radiogroup" : "group"} aria-label={label} className="flex-row flex-wrap gap-2">{chips}</View>
}

// ---- Words ----
const NOTE = { info: ["bg-accent", "accentForeground"], good: ["bg-status-normal-surface", "statusNormal"], care: ["bg-status-high-surface", "statusHigh"], bad: ["bg-destructive-surface", "destructive"] } as const
/** Something to know, in a colored box. With `onPress` it leads somewhere. */
export function Note({ tone = "info", icon, title, children, onPress }: { tone?: keyof typeof NOTE; icon?: IconShape; title: string; children?: string; onPress?: () => unknown }) {
  const [box, ink] = NOTE[tone], look = cn("w-full flex-row gap-2.5 rounded-inset px-3.5 py-3.25", box), inside = <><Icon icon={icon ?? (tone === "bad" ? AlertCircleIcon : tone === "good" ? CheckIcon : InfoIcon)} size={22} color={ink} /><View className="min-w-0 flex-1"><Text className={cn("font-semibold", tone === "bad" && "text-destructive")}>{title}</Text>{children && <Text>{children}</Text>}</View>{onPress && <View className="self-center"><Icon icon={ChevronRightIcon} size={18} /></View>}</>
  return onPress ? <Pressable role="button" aria-label={[title, children].filter(Boolean).join(" ")} onPress={() => void onPress()} className={cn(look, "active:opacity-75")}>{inside}</Pressable> : <View role={tone === "bad" ? "alert" : tone === "good" ? "status" : undefined} className={look}>{inside}</View>
}
/** What is missing, next to the button that needs it. */
export const Wrong = ({ children }: { children: string | null }) => (children ? <Text role="alert" accessibilityLiveRegion="assertive" className="font-medium text-destructive">{children}</Text> : null)
/** Which step this is, in a bar and in words. */
export const Steps = ({ at, of }: { at: number; of: number }) => <View className="gap-1"><View aria-hidden className="flex-row gap-1.25">{Array.from({ length: of }, (_, i) => <View key={i} className={cn("h-1.25 flex-1 rounded-full bg-border", i < at && "bg-primary")} />)}</View><Text className="text-sm/5 text-muted-foreground">{`Step ${at} of ${of}`}</Text></View>
export const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => <View className={cn("gap-3 rounded-card border border-border bg-card p-4", className)}>{children}</View>
/** Pairs of words, like prices and opening hours. */
export const Pairs = ({ pairs, total }: { pairs: (readonly [string, string])[]; total?: readonly [string, string] }) => <View className="gap-2.5">{pairs.map(([a, b]) => <View key={a} accessible className="flex-row justify-between gap-4"><Text className="shrink text-muted-foreground">{a}</Text><Text className="shrink text-right font-medium">{b}</Text></View>)}{total && <View accessible className="flex-row justify-between gap-4 border-t border-border pt-2.5"><Text className="shrink font-semibold">{total[0]}</Text><Text className="font-semibold">{total[1]}</Text></View>}</View>
/** When there is nothing here, and what to do about it. The pebble keeps them company. */
export function Nothing({ title, children, asleep, action }: { title: string; children: string; asleep?: boolean; action?: React.ReactNode }) {
  return <View className="items-center gap-3 px-5 py-9"><Picture picture={asleep ? PEBBLE_ASLEEP : PEBBLE} width={132} /><View className="max-w-100"><Text role="heading" className="text-center text-xl/7 font-semibold">{title}</Text><Text className="text-center text-muted-foreground">{children}</Text></View>{action}</View>
}

// ---- Forms ----
type AskProps = Omit<React.ComponentProps<typeof Input>, "onChange" | "onChangeText" | "value"> & { label: string; value: string; onChange: (text: string) => void; hint?: string; /** Room for a few sentences. */ long?: boolean }
/** One question to type an answer to. */
export function Ask({ label, value, onChange, hint, long, ...props }: AskProps) {
  return <Field><FieldLabel className="font-medium">{label}</FieldLabel>{long ? <Textarea value={value} onChangeText={onChange} placeholder={props.placeholder} className="min-h-28" /> : <Input {...props} value={value} onChangeText={onChange} />}{hint && <FieldDescription className="text-sm/5">{hint}</FieldDescription>}</Field>
}
/** The six numbers from an email. */
export const SixNumbers = ({ value, onChange, onDone }: { value: string; onChange: (code: string) => void; onDone: () => unknown }) => <Field><FieldLabel className="font-medium">6 numbers</FieldLabel><Input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={value} onChangeText={(t) => onChange(t.replace(/\D/g, ""))} onSubmitEditing={() => void onDone()} className="h-15 text-[26px]/8 tracking-[10px]" /></Field>
export const looksLikeEmail = (t: string) => /^\S+@\S+\.\S+$/.test(t.trim())

/** A question or a small task over the page: from the bottom of a phone, and in the middle of a larger screen. */
export function Over({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  const { bottom } = useSafeAreaInsets()
  return <Sheet middle open={open} onOpenChange={(to) => { if (!to) onClose() }} title={title} bottomInset={bottom} footer={footer && <View className="flex-row gap-2.5">{each(footer).map((c, i) => <View key={i} className="min-w-0 flex-1">{c}</View>)}</View>}>{children}</Sheet>
}

// ---- Waiting for an answer ----
/** What a page shows until its answer is there: grey shapes, no connection, or that there is nothing. */
export function Answer<T>({ ask, children }: { ask: Asked<T>; children: (data: T) => React.ReactNode }) {
  if (ask.data !== undefined) return <>{children(ask.data)}</>
  if (ask.failed === "OFFLINE") return <Nothing asleep title="You are offline" action={<Press small onPress={ask.again}>Try again</Press>}>This needs a connection. It comes back by itself.</Nothing>
  if (ask.failed) return <Nothing title={ask.failed === "NOT_FOUND" ? "There is nothing here" : "That did not work"} action={ask.failed === "FAILED" && <Press small onPress={ask.again}>Try again</Press>}>{ask.failed === "NOT_FOUND" ? "It may be gone, or the link is old." : "Nothing was changed. Try it again in a moment."}</Nothing>
  return <View accessible aria-label="Loading" className="gap-3"><Skeleton className="h-24 rounded-card" /><Skeleton className="h-17 rounded-card" /><Skeleton className="h-17 rounded-card" /></View>
}
export const LOST = "It did not go through. Check your connection and try again."
