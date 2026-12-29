import * as React from "react"
import { Linking, Pressable, useWindowDimensions, View } from "react-native"

import type { Address, PersonName } from "../../shared/claims/claim"
import { isDay } from "../../shared/claims/claim"
import { AlertCircleIcon, CheckIcon, ChevronRightIcon, FileIcon, PlusIcon, UploadIcon, type IconShape } from "../../shared/icons"
import { usDate } from "../../shared/insurance/words"
import type { Hue } from "../../shared/main/hue"
import { HUES } from "../lib/hues"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Sheet } from "../ui/dialog"
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon, type ThemeColor } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { Select } from "../ui/select"
import { Switch } from "../ui/switch"
import { Text } from "../ui/text"
import { Textarea } from "../ui/textarea"

export { newId, oneLine, toCents, usd, usDate } from "../../shared/insurance/words"
export const SMALL = "text-[13px]/4.5 text-muted-foreground"
/** Whether there is room for two columns: a tablet, or a large phone on its side. */
export const useWide = (from = 700) => useWindowDimensions().width >= from
/** Room for the home bar under every panel, so nobody has to pass it down. */
export const BottomInset = React.createContext(0)

export const Small = ({ className, ...props }: React.ComponentProps<typeof Text>) => <Text {...props} className={cn(SMALL, className)} />
export const B = ({ className, ...props }: React.ComponentProps<typeof Text>) => <Text {...props} className={cn("font-semibold", className)} />
/** A number or code somebody reads out or copies. */
export const Code = ({ children, className }: { children?: React.ReactNode; className?: string }) => (children ? <Text selectable className={cn("font-mono text-[15px]/5.5", className)}>{children}</Text> : null)
const words = (x: React.ReactNode) => typeof x === "string" || typeof x === "number"

/** One part of a profile: a heading, and what is in it. */
export function Part({ title, detail, action, children, className }: { title: string; detail?: React.ReactNode; action?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return <View role="region" aria-label={title} className={cn("rounded-[24px] border border-border bg-card px-4.5 pt-4 pb-3.5", className)}><View className="flex-row flex-wrap items-start justify-between gap-x-3 gap-y-2 pb-2.5"><View className="min-w-0 flex-1 basis-40"><Text role="heading" className="text-[17px]/6 font-semibold">{title}</Text>{!!detail && <Small>{detail}</Small>}</View>{action}</View>{children}</View>
}
export type Fact = [name: string, value: React.ReactNode, wide?: boolean]
/** Names and values. What is missing says so. A long one goes under its name. */
export function FactGrid({ facts }: { facts: (Fact | false | undefined | null | "")[] }) {
  return <View>{facts.filter((f): f is Fact => !!f).map(([name, value, wide]) => <View key={name} className={cn("min-h-12 justify-between gap-x-4 gap-y-0.5 border-t border-border py-2.5", !wide && "flex-row items-center")}><Text className={cn("text-muted-foreground", !wide && "max-w-[58%] shrink-0")}>{name}</Text><View className={cn("min-w-0", !wide && "shrink items-end")}>{!value ? <Text className="text-muted-foreground">Not filled in</Text> : words(value) ? <B className={cn(!wide && "text-right")}>{value}</B> : value}</View></View>)}</View>
}
export function HueIcon({ icon, hue, size = 40 }: { icon: IconShape; hue: Hue; size?: number }) { return <View aria-hidden className={cn("shrink-0 items-center justify-center rounded-full", HUES[hue].surface)} style={{ width: size, height: size }}><Icon icon={icon} size={19} color={HUES[hue].ink} /></View> }
export function Row({ icon, hue = "blue", title, detail, above, children }: { icon?: IconShape; hue?: Hue; title: string; detail?: React.ReactNode; /** Over the buttons, as wide as the row. */ above?: React.ReactNode; children?: React.ReactNode }) {
  return <View className="min-h-15.5 flex-row items-start gap-3 border-t border-border py-3">{icon && <HueIcon icon={icon} hue={hue} />}<View className="min-w-0 flex-1 gap-2"><View><B>{title}</B>{words(detail) ? <Small>{detail}</Small> : detail}</View>{above}{children && <View className="flex-row flex-wrap items-center gap-2">{React.Children.map(children, (c) => c && <View>{c}</View>)}</View>}</View></View>
}
export const Nothing = ({ children }: { children: React.ReactNode }) => <Text className="border-t border-border py-3.5 text-muted-foreground">{children}</Text>
/** Something to know. Give it words, and `B` for the ones that matter most. */
export function Notice({ hue, icon = AlertCircleIcon, children, action, live }: { hue: Hue; icon?: IconShape; children: React.ReactNode; action?: React.ReactNode; /** Read out when it appears. */ live?: boolean }) {
  return <View role={live ? "status" : undefined} accessibilityLiveRegion={live ? "polite" : undefined} className={cn("gap-2.5 rounded-[18px] px-4 py-3", HUES[hue].surface)}><View className="flex-row items-start gap-3"><View className="pt-px"><Icon icon={icon} size={20} color={HUES[hue].ink} /></View><Text className="min-w-0 flex-1">{children}</Text></View>{action && <View className="flex-row pl-8">{action}</View>}</View>
}
export type Checked = { id: string; text: string; ok: boolean; why?: string; soon?: boolean }
/** What was checked. Something to fix says why, in words and not only with a color. */
export function CheckRows<T extends Checked>({ checks, onOpen, canOpen }: { checks: T[]; onOpen?: (c: T) => void; /** Leave out the ones with nothing to open. */ canOpen?: (c: T) => boolean }) {
  return <View>{checks.map((c) => { const can = !!onOpen && !c.ok && (canOpen?.(c) ?? true), inside = <><Icon icon={c.ok ? CheckIcon : AlertCircleIcon} size={20} color={c.ok ? "statusNormal" : "statusHigh"} /><View className="min-w-0 flex-1"><Text className={cn(!c.ok && "font-semibold")}>{c.text}</Text>{!!c.why && <Small>{c.why}</Small>}</View>{can && <Icon icon={ChevronRightIcon} size={18} color="mutedForeground" />}</>, look = "min-h-12 flex-row items-center gap-3 border-t border-border py-2.5", name = `${c.text}, ${c.ok ? "fine" : c.soon ? "soon" : "to fix"}${c.why ? `. ${c.why}` : ""}`; return can ? <Pressable key={c.id} role="button" aria-label={name} onPress={() => onOpen(c)} className={cn(look, "active:bg-background")}>{inside}</Pressable> : <View key={c.id} accessible aria-label={name} className={look}>{inside}</View> })}</View>
}
/** How much of something is used. The numbers are beside it in words. */
export const Meter = ({ part, className }: { part: number; className?: string }) => <View aria-hidden className="h-2.5 overflow-hidden rounded-full bg-muted"><View className={cn("h-full rounded-full bg-primary", className)} style={{ width: `${Math.max(0, Math.min(1, part)) * 100}%` }} /></View>
export const Edit = ({ label, onPress, children = "Edit" }: { label: string; onPress: () => void; children?: React.ReactNode }) => <Button variant="secondary" size="sm" aria-label={label} onPress={onPress}>{children}</Button>
/** A choice with a line under it. One of them is on. */
export function Option({ on, title, detail, onPress }: { on: boolean; title: string; detail: string; onPress: () => void }) {
  return <Pressable role="radio" aria-checked={on} accessibilityState={{ checked: on }} aria-label={`${title}. ${detail}`} onPress={onPress} className={cn("min-h-17 flex-row items-center gap-3 rounded-[18px] border border-border bg-card px-4 py-3 active:bg-background", on && "border-primary bg-accent")}><View className="min-w-0 flex-1"><B>{title}</B><Small>{detail}</Small></View>{on && <Icon icon={CheckIcon} size={20} color="accentForeground" />}</Pressable>
}
/** A line to check off. The whole line is the button. */
export function CheckLine({ on, title, detail, tag, onChange }: { on: boolean; title: string; detail?: string; tag?: React.ReactNode; onChange: (on: boolean) => void }) {
  return <Pressable role="checkbox" aria-checked={on} accessibilityState={{ checked: on }} aria-label={[title, detail].filter(Boolean).join(". ")} onPress={() => onChange(!on)} className="min-h-14 flex-row items-center gap-3.5 border-t border-border py-2.5 active:bg-background"><View className={cn("size-6.5 shrink-0 items-center justify-center rounded-chip border border-input bg-card", on && "border-primary bg-primary")}>{on && <Icon icon={CheckIcon} size={18} strokeWidth={2.4} color="primaryForeground" />}</View><View className="min-w-0 flex-1"><B>{title}</B>{!!detail && <Small>{detail}</Small>}</View>{tag && <View>{tag}</View>}</Pressable>
}

// ------------------------------------------------------------ filling in
/** Fields below each other, and beside each other when there is room. */
export function Fields({ children }: { children: React.ReactNode }) { return <View className={cn("gap-4", useWide() && "flex-row flex-wrap gap-x-3.5")}>{children}</View> }
const useSpan = (wide?: boolean) => (useWide() ? (wide ? "w-full" : "min-w-0 flex-1 basis-[46%]") : "w-full")
export const Group = ({ title, detail, children }: { title: string; detail?: string; children: React.ReactNode }) => <View role="group" aria-label={title} className="gap-3.5 border-t border-border pt-4"><View><Text role="heading" className="text-[17px]/6 font-semibold">{title}</Text>{!!detail && <Small>{detail}</Small>}</View>{children}</View>
type TextProps = { label: string; value?: string; onChange: (v: string) => void; hint?: string; error?: string | false; /** Same as on the web: an agent never reads it back. */ secret?: boolean; wide?: boolean; /** Letters and digits somebody copies: in the mono typeface, where a capital I and a small l differ. */ code?: boolean }
type Kind = "text" | "tel" | "email" | "password"
export function TextField({ label, value = "", onChange, hint, error, secret, wide, code, type = "text", inputMode, maxLength = 120, placeholder, className }: TextProps & { type?: Kind; placeholder?: string; inputMode?: "numeric" | "decimal"; maxLength?: number; className?: string }) {
  return <Field invalid={!!error} agentSecret={secret} className={cn(useSpan(wide), className)}><FieldLabel>{label}</FieldLabel><Input autoComplete="off" autoCorrect={false} autoCapitalize={code ? "characters" : type === "text" ? "sentences" : "none"} secureTextEntry={type === "password"} inputMode={inputMode ?? (type === "tel" || type === "email" ? type : undefined)} maxLength={maxLength} placeholder={placeholder} value={value} onChangeText={onChange} className={code ? "font-mono" : undefined} />{!!hint && <FieldDescription className="text-[13px]/4.5">{hint}</FieldDescription>}<FieldError>{error || ""}</FieldError></Field>
}
const typed = (iso = "") => (isDay(iso) ? `${iso.slice(5, 7)}/${iso.slice(8)}/${iso.slice(0, 4)}` : "")
/** A day, typed as 03/14/1968, because nobody should page back sixty years. It gives back 1968-03-14, or nothing while it isn't a day. */
export function DayField({ value = "", onChange, error, hint, min, max, ...props }: TextProps & { min?: string; max?: string }) {
  const [text, setText] = React.useState(typed(value)), [last, setLast] = React.useState(value)
  // Somebody else changed it, such as another field of the same form.
  if (value !== last) { setLast(value); setText(typed(value)) }
  const change = (v: string) => { const d = v.replace(/\D/g, "").slice(0, 8), back = v.length < text.length, next = [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/") + (!back && (d.length === 2 || d.length === 4) ? "/" : ""), iso = d.length === 8 ? `${d.slice(4)}-${d.slice(0, 2)}-${d.slice(2, 4)}` : "", day = isDay(iso) ? iso : ""; setText(next); if (day !== value) { setLast(day); onChange(day) } }
  const wrong = text.length === 10 && !value ? "There is no such day" : value && min && value < min ? `Not before ${usDate(min)}` : value && max && value > max ? `Not after ${usDate(max)}` : false
  return <TextField {...props} inputMode="numeric" placeholder="MM/DD/YYYY" maxLength={10} value={text} onChange={change} error={wrong || error} hint={hint} />
}
export function LongField({ label, value = "", onChange, hint, error }: TextProps) {
  return <Field invalid={!!error} className="w-full"><FieldLabel>{label}</FieldLabel><Textarea maxLength={2000} value={value} onChangeText={onChange} />{!!hint && <FieldDescription className="text-[13px]/4.5">{hint}</FieldDescription>}<FieldError>{error || ""}</FieldError></Field>
}
type Choice = string | { value: string; label: string }
export function PickField({ label, value, onChange, options, wide }: { label: string; value?: string; onChange: (v: string) => void; options: readonly Choice[]; wide?: boolean }) { return <Field className={useSpan(wide)}><FieldLabel>{label}</FieldLabel><Select bottomInset={React.useContext(BottomInset)} value={value || null} onValueChange={onChange} options={options.map((o) => (typeof o === "string" ? { value: o, label: o } : o))} /></Field> }
export const SwitchRow = ({ label, detail, checked, onChange }: { label: string; detail?: string; checked: boolean; onChange: (on: boolean) => void; /** Same as on the web: only a person may press it. */ person?: boolean }) => <View className="w-full border-t border-border py-1.5"><Switch checked={checked} onCheckedChange={onChange}>{label}</Switch>{!!detail && <Small className="pr-16">{detail}</Small>}</View>
export const YesNo = ({ label, value, onChange }: { label: string; value?: boolean; onChange: (yes: boolean) => void }) => <View className="gap-2.5 border-t border-border py-3"><Text aria-hidden>{label}</Text><Segmented answer aria-label={label} value={value === undefined ? null : value ? "yes" : "no"} onValueChange={(v) => onChange(v === "yes")} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} /></View>
export function NameFields({ value: n, onChange }: { value: PersonName; onChange: (n: PersonName) => void }) { const { middle, ...rest } = n; return <><TextField label="First name" value={n.first} onChange={(first) => onChange({ ...n, first })} /><TextField label="Middle name or initial" value={middle} onChange={(m) => onChange(m ? { ...rest, middle: m } : rest)} /><TextField label="Last name" value={n.last} onChange={(last) => onChange({ ...n, last })} /></> }
export function AddressFields({ value: a, onChange, street = "Street" }: { value: Address; onChange: (a: Address) => void; street?: string }) {
  return <><TextField label={street} wide value={a.street} onChange={(v) => onChange({ ...a, street: v })} /><TextField label="City" value={a.city} onChange={(city) => onChange({ ...a, city })} /><View className={cn("flex-row gap-3", useSpan())}><TextField className="w-21 flex-none basis-auto" label="State" code maxLength={2} value={a.state} onChange={(s) => onChange({ ...a, state: s.toUpperCase().replace(/[^A-Z]/g, "") })} /><TextField className="w-auto min-w-0 flex-1 basis-0" label="ZIP code" maxLength={10} inputMode="numeric" value={a.zip} onChange={(zip) => onChange({ ...a, zip })} error={!!a.zip && !/^\d{5}(-?\d{4})?$/.test(a.zip) && "5 or 9 digits"} /></View></>
}
/** The draft of a panel. Nothing changes until it is saved. */
export const useDraft = <T,>(start: T) => { const [d, setD] = React.useState(start); return [d, (x: Partial<T>) => setD((o) => ({ ...o, ...x }))] as const }
/** Runs something that may fail, and says so in plain words. */
export function useWork(bad = "It was not saved. Try again.") {
  const [busy, setBusy] = React.useState(false), [said, setSaid] = React.useState("")
  return { busy, said, run: async (task: () => Promise<unknown> | unknown, sorry = bad) => { setBusy(true); setSaid(""); try { await task(); return true } catch { setSaid(sorry); return false } finally { setBusy(false) } } }
}
export const Bad = ({ children }: { children?: string }) => (children ? <Text role="alert" className="font-semibold text-destructive">{children}</Text> : null)
/** A panel to change one thing. It closes only when it was saved, and keeps every word when it wasn't. */
export function EditPanel({ title, detail, label = "Save", agent, person, off, onSave, onClose, extra, children }: { title: string; detail?: string; label?: string; /** What saving does, in words. */ agent?: string; person?: boolean; off?: boolean; onSave: () => Promise<unknown> | unknown; onClose: () => void; extra?: React.ReactNode; children: React.ReactNode }) {
  const work = useWork(), bottom = React.useContext(BottomInset)
  return <Sheet open onOpenChange={(open) => { if (!open) onClose() }} title={title} bottomInset={bottom} footer={<View className="gap-2.5"><Bad>{work.said}</Bad><View className="flex-row gap-2.5"><Button size="lg" variant="secondary" className="flex-1" onPress={onClose}>Cancel</Button><Button size="lg" className="flex-1" disabled={off || work.busy} personOnly={person} agentConfirm={agent ?? title} onPress={async () => { if (await work.run(onSave)) onClose() }}>{label}</Button></View></View>}>{!!detail && <Text className="text-muted-foreground">{detail}</Text>}{children}{extra}</Sheet>
}
/** What your app's own file picker or camera gave back. */
export type PickedFile = { name: string; uri: string; type?: string; size?: number }
/** Opens your app's picker. Nothing happens when somebody closes it without choosing. */
export function PickFile({ label, onPick, icon = UploadIcon, size }: { label: string; onPick: () => Promise<unknown> | unknown; icon?: IconShape; size?: "sm" | "default" }) {
  const work = useWork("It was not added. Try again.")
  return <View className="gap-1.5"><Button variant="secondary" size={size} disabled={work.busy} onPress={() => work.run(onPick)}><Icon icon={icon} size={18} />{label}</Button><Bad>{work.said}</Bad></View>
}
/** Opens a link only when it is a web address. */
export const safeLink = (h?: string) => (h && /^https:\/\//i.test(h) ? h : undefined)
export function LinkText({ children, href, icon = FileIcon, color = "accentForeground" }: { children: string; href?: string; icon?: IconShape; color?: ThemeColor }) {
  const to = href && (/^tel:[\d+]+$/.test(href) ? href : safeLink(href)); return to ? <Pressable role="link" aria-label={children} hitSlop={4} onPress={() => { void Linking.openURL(to).catch(() => {}) }} className="min-h-10 flex-row items-center gap-1.5 self-start active:opacity-70"><Icon icon={icon} size={17} color={color} /><Text className="shrink font-semibold text-accent-foreground">{children}</Text></Pressable> : <View className="min-h-8 flex-row items-center gap-1.5"><Icon icon={icon} size={17} color="mutedForeground" /><Text className="shrink">{children}</Text></View>
}
/** Small names with their values, two beside each other. */
export function Pairs({ pairs }: { pairs: (readonly [string, React.ReactNode])[] }) { const wide = useWide(); return <View className="flex-row flex-wrap gap-y-2.5">{pairs.map(([n, v]) => <View key={n} style={{ width: wide ? "25%" : "50%" }} className="pr-3"><Small>{n}</Small>{!v ? <Text className="text-muted-foreground">Not filled in</Text> : words(v) ? <Text>{v}</Text> : v}</View>)}</View> }
/** A small button that adds something. */
export const Add = ({ children = "Add", label, onPress }: { children?: string; label: string; onPress: () => void }) => <Button variant="secondary" size="sm" aria-label={label} onPress={onPress}><Icon icon={PlusIcon} size={18} />{children}</Button>
