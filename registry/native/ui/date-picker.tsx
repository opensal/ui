import * as React from "react"
import { Pressable, View } from "react-native"

import { ageWords, datePattern, dateProblem, formatDate, formatDay, formatWords, monthOf, readDate, today as todayHere, typeDate, typedDate, type DateOrder, type PlainDate } from "../../shared/dates"
import { CalendarIcon } from "../../shared/icons"
import { ShapeProvider, usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Calendar, type CalendarProps } from "./calendar"
import { Sheet } from "./dialog"
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "./field"
import { Icon } from "./icon"
import { Text } from "./text"

type DatePickerProps = Omit<CalendarProps, "to" | "className"> & { label: string; description?: string; placeholder?: string; disabled?: boolean; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string; bottomInset?: number }

/** For a date near today, like the next visit. For any other day in a form, use DateField, and for a birthday DateOfBirth. */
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

type DateFieldProps = {
  labelClassName?: string
  label: string
  value?: PlainDate | null
  /** Gets the date, or null while it is empty or not a date yet. A date outside `min` and `max` still comes, with the reason under the field. */
  onValueChange?: (date: PlainDate | null) => void
  min?: PlainDate
  max?: PlainDate
  description?: string
  /** What is wrong with the date, when only your form can know. */
  error?: string | false
  /** The order people type in. Month first unless you say so. */
  order?: DateOrder
  today?: PlainDate
  isDisabled?: (date: PlainDate) => boolean
  marks?: Record<PlainDate, string>
  firstDay?: number
  autoComplete?: React.ComponentProps<typeof Input>["autoComplete"]
  disabled?: boolean
  /** Same as on the web: an agent never reads it back. */
  agentSecret?: boolean
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
  className?: string
  bottomInset?: number
}
type EntryProps = DateFieldProps & { yearFirst?: boolean; about?: (date: PlainDate) => { tag: string; words?: string } | null; problem?: (date: PlainDate) => string; hint?: string }

/** The box both date fields share: type it with the number keys, or open the calendar. */
function DateEntry({ label, labelClassName, value, onValueChange, min, max, description, error, today = todayHere(), order = "mdy", isDisabled, marks, firstDay, autoComplete = "off", disabled, agentSecret, shape, className, bottomInset, yearFirst, about, problem, hint }: EntryProps) {
  const limits = { order, today, min, max }, [text, setText] = React.useState(typedDate(value, order)), [last, setLast] = React.useState(value || null), [done, setDone] = React.useState(true), [open, setOpen] = React.useState(false), [wide, setWide] = React.useState(false), pill = usePill(shape)
  // Somebody else changed it, such as another field of the same form.
  if ((value || null) !== last && value !== undefined) { setLast(value || null); setText(typedDate(value, order)) }
  const tell = (d: PlainDate | "") => { if ((d || null) !== last) { setLast(d || null); onValueChange?.(d || null) } }
  const type = (raw: string) => { const next = typeDate(text, raw, order); setDone(false); setText(next); tell(readDate(next, limits)) }
  const leave = () => { setDone(true); const d = readDate(text, limits, true); if (d) { setText(typedDate(d, order)); tell(d) } }
  const date = readDate(text, limits, done), wrong = (date && problem?.(date)) || dateProblem(text, limits, done) || (date && isDisabled?.(date) ? "This day can’t be chosen" : ""), good = date && !wrong ? about?.(date) : null, under = good?.words ?? description ?? hint
  return (
    <ShapeProvider shape={pill ? "pill" : "rounded"}>
      <Field invalid={!!(wrong || error)} agentSecret={agentSecret} className={className}>
        <FieldLabel className={labelClassName}>{label}</FieldLabel>
        <View className="justify-center" onLayout={(e) => setWide(e.nativeEvent.layout.width >= 224)}>
          <Input inputMode="numeric" autoComplete={autoComplete} autoCorrect={false} maxLength={10} placeholder={datePattern(order)} editable={!disabled} value={text} onChangeText={type} onBlur={leave} className="pr-13" />
          {good && wide && <View aria-hidden className={cn("pointer-events-none absolute right-13", good.words && "rounded-full bg-accent px-2.5 py-0.5")}><Text className={cn("text-[13px]/5", good.words ? "font-semibold text-accent-foreground" : "text-muted-foreground")}>{good.tag}</Text></View>}
          <Pressable role="button" aria-label={`${label}, open the calendar`} disabled={disabled} onPress={() => setOpen(true)} className={cn("absolute right-0.5 size-11 items-center justify-center rounded-control active:bg-muted", pill && "rounded-full")}><Icon icon={CalendarIcon} size={20} /></Pressable>
        </View>
        {!(wrong || error) && !!under && <FieldDescription accessibilityLiveRegion={about ? "polite" : "none"} className="text-[13px]/5">{under}</FieldDescription>}
        <FieldError>{wrong || error || ""}</FieldError>
      </Field>
      <Sheet open={open} onOpenChange={setOpen} title={label} bottomInset={bottomInset}><Calendar jump yearFirst={yearFirst} today={today} min={min} max={max} isDisabled={isDisabled} marks={marks} firstDay={firstDay ?? (order === "mdy" ? 0 : 1)} value={date || null} defaultMonth={date ? undefined : monthOf(max && max < today ? max : min && min > today ? min : today)} onValueChange={(d) => { setText(typedDate(d, order)); setDone(true); tell(d); setOpen(false) }} /></Sheet>
    </ShapeProvider>
  )
}

/** Any day in a form, near or far: type it, or open the calendar and jump to its year. */
const DateField = (props: DateFieldProps) => <DateEntry {...props} about={(d) => ({ tag: formatDay(d) })} />

type DateOfBirthProps = Omit<DateFieldProps, "label" | "min" | "max" | "isDisabled" | "marks"> & { label?: string }

/** A birthday. It says the date in words and the age, so a slip stands out, and its calendar starts with the year. */
function DateOfBirth({ label = "Date of birth", today = todayHere(), order = "mdy", ...props }: DateOfBirthProps) {
  return <DateEntry autoComplete="birthdate-full" {...props} label={label} today={today} order={order} min="1900-01-01" max={today} yearFirst hint={`Like ${typedDate("1968-03-14", order)}`}
    problem={(d) => (d > today ? "This day has not come yet" : "")} about={(d) => { const age = ageWords(d, today); return age ? { tag: age, words: `${formatWords(d)}, ${age} old` } : null }} />
}

export { DateField, DateOfBirth, DatePicker, type DateFieldProps, type DateOfBirthProps, type DatePickerProps }
