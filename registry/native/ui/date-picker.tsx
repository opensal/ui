import * as React from "react"
import { Pressable, View } from "react-native"

import { ageOn, formatDate, monthNames, today as todayHere, type PlainDate } from "../../shared/dates"
import { CalendarIcon } from "../../shared/icons"
import { ShapeProvider, usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Calendar, type CalendarProps } from "./calendar"
import { Sheet } from "./dialog"
import { Input } from "./field"
import { Icon } from "./icon"
import { Select } from "./select"
import { Text } from "./text"

type DatePickerProps = Omit<CalendarProps, "to" | "className"> & { label: string; description?: string; placeholder?: string; disabled?: boolean; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string; bottomInset?: number }

/** For a date near today, like the next visit. For a date of birth, use DateOfBirth. */
function DatePicker({ label, description, value, onValueChange, placeholder = "Choose a date", disabled, shape, className, bottomInset, ...calendar }: DatePickerProps) {
  const [open, setOpen] = React.useState(false), text = value ? formatDate(value) : placeholder, pill = usePill(shape)
  return (
    <ShapeProvider shape={pill ? "pill" : "rounded"}>
    <View className={cn("gap-1.5", className)}>
      <Text aria-hidden className="font-semibold">{label}</Text>
      <Pressable role="button" aria-label={`${label}, ${text}`} accessibilityHint={description} disabled={disabled} onPress={() => setOpen(true)} className={cn("h-12 flex-row items-center justify-between rounded-control border border-input bg-card px-3", pill && "rounded-full px-4.5", open && "border-ring", disabled && "border-border bg-muted")}>
        <Text className={cn((!value || disabled) && "text-muted-foreground")}>{text}</Text><Icon icon={CalendarIcon} size={20} />
      </Pressable>
      {description && <Text aria-hidden className="text-sm/5 text-muted-foreground">{description}</Text>}
      <Sheet open={open} onOpenChange={setOpen} title={label} bottomInset={bottomInset}><Calendar {...calendar} value={value} onValueChange={(d) => { onValueChange?.(d); setOpen(false) }} /></Sheet>
    </View>
    </ShapeProvider>
  )
}

type DateOfBirthProps = { label?: string; value?: PlainDate | null; onValueChange?: (date: PlainDate | null) => void; today?: PlainDate; className?: string; bottomInset?: number }

/** Typed, not picked, because nobody should page back sixty years. It shows the age so a slip stands out. */
function DateOfBirth({ label = "Date of birth", value, onValueChange, today = todayHere(), className, bottomInset }: DateOfBirthProps) {
  const [day, setDay] = React.useState(value ? String(Number(value.slice(8))) : ""), [month, setMonth] = React.useState(value ? value.slice(5, 7) : null), [year, setYear] = React.useState(value?.slice(0, 4) ?? "")
  const full = !!day && !!month && year.length === 4, plain = (d: string, m: string | null, y: string) => (/^\d{1,2}$/.test(d) && /^\d{4}$/.test(y) && m ? `${y}-${m}-${d.padStart(2, "0")}` : ""), age = full ? ageOn(plain(day, month, year), today) : null
  const change = (d: string, m: string | null, y: string) => { setDay(d); setMonth(m); setYear(y); const next = plain(d, m, y); onValueChange?.(next && ageOn(next, today) !== null ? next : null) }
  const wrong = full && age === null
  return (
    <View role="group" aria-label={label} className={cn("gap-1.5", className)}>
      <Text className="font-semibold">{label}</Text>
      <View className="flex-row gap-2">
        <Input aria-label={`${label}, day`} inputMode="numeric" maxLength={2} value={day} onChangeText={(v) => change(v, month, year)} className="w-16" />
        <View className="flex-1"><Select aria-label="Month" bottomInset={bottomInset} options={monthNames().map((name, i) => ({ value: String(i + 1).padStart(2, "0"), label: name }))} value={month} placeholder="Month" onValueChange={(v) => change(day, v, year)} /></View>
        <Input aria-label={`${label}, year`} inputMode="numeric" maxLength={4} value={year} onChangeText={(v) => change(day, month, v)} className="w-21" />
      </View>
      <Text accessibilityLiveRegion="polite" className={cn("min-h-5 text-sm/5 text-muted-foreground", wrong && "text-destructive")}>{!full ? "" : age === null ? "Check this date. It is not a real past date." : `${age} ${age === 1 ? "year" : "years"} old`}</Text>
    </View>
  )
}

export { DateOfBirth, DatePicker, type DateOfBirthProps, type DatePickerProps }
