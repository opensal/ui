"use client"

import * as React from "react"

import { ageWords, dateOrder, datePattern, dateProblem, formatDate, formatDay, formatLong, formatWords, monthOf, readDate, today as todayHere, typeDate, typedDate, type DateOrder, type PlainDate } from "../../shared/dates"
import { CalendarIcon } from "../../shared/icons"
import { ShapeProvider, usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Calendar, type CalendarProps } from "./calendar"
import { Field, FieldDescription, FieldError, FieldLabel, Input, inputStyle, pillInput } from "./field"
import { Icon } from "./icon"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"

type DatePickerProps = Omit<CalendarProps, "className"> & { label: string; description?: string; placeholder?: string; name?: string; disabled?: boolean; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string }

/** For a date near today, like the next visit. For any other day in a form, use DateField, and for a birthday DateOfBirth. */
function DatePicker({ label, description, value, onValueChange, placeholder = "Choose a date", name, disabled, locale, shape, className, ...calendar }: DatePickerProps) {
  const [open, setOpen] = React.useState(false), id = React.useId(), pill = usePill(shape)
  return (
    <ShapeProvider shape={pill ? "pill" : "rounded"}>
    <div className={cn("flex flex-col gap-1.5 text-sm", className)}>
      <span id={id} className="font-semibold">{label}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          disabled={disabled}
          aria-labelledby={`${id} ${id}-value`}
          className={cn(inputStyle, "flex h-10.5 cursor-pointer items-center justify-between text-left aria-expanded:border-ring", pill && pillInput)}
        >
          <span id={`${id}-value`} className={value ? undefined : "text-muted-foreground"}>{value ? formatDate(value, locale) : placeholder}</span>
          <Icon icon={CalendarIcon} />
        </PopoverTrigger>
        <PopoverContent aria-label={label} sideOffset={6} className={cn("w-(--anchor-width) min-w-70 px-3 pt-2.5 pb-3.5", pill && "min-w-78")}><Calendar {...calendar} locale={locale} value={value} className="gap-0" onValueChange={(d) => { onValueChange?.(d); setOpen(false) }} /></PopoverContent>
      </Popover>
      {description && <span className="text-muted-foreground">{description}</span>}
      {name && <input type="hidden" name={name} value={value ?? ""} />}
    </div>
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
  /** The order people type in. It follows the locale: month first in the United States. */
  order?: DateOrder
  today?: PlainDate
  locale?: string
  isDisabled?: (date: PlainDate) => boolean
  marks?: Record<PlainDate, string>
  firstDay?: number
  /** The date goes along with a form under this name, as 2026-12-24. */
  name?: string
  autoComplete?: string
  disabled?: boolean
  /** An agent can fill it in and never read it back. */
  agentSecret?: boolean
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
  className?: string
}
type EntryProps = DateFieldProps & { yearFirst?: boolean; /** What to say about a good date, beside it and under it. */ about?: (date: PlainDate) => { tag: string; words?: string } | null; problem?: (date: PlainDate) => string; hint?: string }

/** The box both date fields share: type it, paste it, or open the calendar. */
function DateEntry({ label, labelClassName, value, onValueChange, min, max, description, error, today = todayHere(), locale, order = dateOrder(locale), isDisabled, marks, firstDay, name, autoComplete = "off", disabled, agentSecret, shape, className, yearFirst, about, problem, hint }: EntryProps) {
  const limits = { order, today, min, max, locale }, [text, setText] = React.useState(typedDate(value, order)), [last, setLast] = React.useState(value || null), [done, setDone] = React.useState(true), [open, setOpen] = React.useState(false), pill = usePill(shape), box = React.useRef<HTMLInputElement>(null), caret = React.useRef<number | null>(null)
  // Somebody else changed it, such as another field of the same form.
  if ((value || null) !== last && value !== undefined) { setLast(value || null); setText(typedDate(value, order)) }
  React.useLayoutEffect(() => { if (caret.current !== null) box.current?.setSelectionRange(caret.current, caret.current); caret.current = null })
  const tell = (d: PlainDate | "") => { if ((d || null) !== last) { setLast(d || null); onValueChange?.(d || null) } }
  const type = (e: React.ChangeEvent<HTMLInputElement>) => { const raw = e.target.value, at = e.target.selectionStart, next = typeDate(text, raw, order); if (at !== null && at < raw.length) caret.current = at; setDone(false); setText(next); tell(readDate(next, limits)) }
  const leave = () => { setDone(true); const d = readDate(text, limits, true); if (d) { setText(typedDate(d, order)); tell(d) } }
  const date = readDate(text, limits, done), wrong = (date && problem?.(date)) || dateProblem(text, limits, done) || (date && isDisabled?.(date) ? "This day can’t be chosen" : ""), good = date && !wrong ? about?.(date) : null, under = good?.words ?? description ?? hint, pattern = datePattern(order), typing = !/\p{L}/u.test(text)
  return (
    <ShapeProvider shape={pill ? "pill" : "rounded"}>
      <Field invalid={!!(wrong || error)} agentSecret={agentSecret} className={cn("@container/date min-w-0 text-sm", className)}>
        <FieldLabel className={labelClassName}>{label}</FieldLabel>
        <div className="relative">
          <Input ref={box} inputMode="numeric" autoComplete={autoComplete} spellCheck={false} maxLength={30} disabled={disabled} value={text} onChange={type} onBlur={leave} onKeyDown={(e: React.KeyboardEvent) => { if (e.key === "Enter") leave(); if (e.key === "ArrowDown" && e.altKey) { e.preventDefault(); setOpen(true) } }} className={cn("pr-12 tabular-nums", good && "@min-[14rem]/date:pr-32")} />
          {/* The rest of the pattern, so it is always clear what comes next. */}
          {!disabled && typing && text.length < pattern.length && <span aria-hidden="true" className={cn("pointer-events-none absolute inset-y-0 left-0 flex items-center border border-transparent px-3 whitespace-pre tabular-nums pointer-coarse:text-base", pill && "px-4")}><span className="invisible">{text}</span><span className="text-muted-foreground">{pattern.slice(text.length)}</span></span>}
          {good && <span aria-hidden="true" className={cn("pointer-events-none absolute top-1/2 right-12 hidden -translate-y-1/2 text-[13px]/5 @min-[14rem]/date:block", good.words ? "rounded-full bg-accent px-2.5 py-0.5 font-semibold text-accent-foreground" : "text-muted-foreground")}>{good.tag}</span>}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger disabled={disabled} aria-label={`${label}, open the calendar${date ? `, ${formatLong(date, locale)}` : ""}`} className={cn("absolute top-1/2 right-0.75 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-control outline-ring hover:bg-muted focus-visible:outline-2 disabled:cursor-not-allowed disabled:hover:bg-transparent pointer-coarse:right-0 pointer-coarse:size-11", pill && "rounded-full")}><Icon icon={CalendarIcon} /></PopoverTrigger>
            <PopoverContent aria-label={label} align="end" sideOffset={8} className="w-78 max-w-[calc(100vw-20px)] px-3 pt-2.5 pb-3.5"><Calendar jump yearFirst={yearFirst} today={today} min={min} max={max} isDisabled={isDisabled} marks={marks} firstDay={firstDay ?? (order === "mdy" ? 0 : 1)} locale={locale} value={date || null} defaultMonth={date ? undefined : monthOf(max && max < today ? max : min && min > today ? min : today)} className="gap-0" onValueChange={(d) => { setText(typedDate(d, order)); setDone(true); tell(d); setOpen(false) }} /></PopoverContent>
          </Popover>
        </div>
        {(wrong || error) ? <FieldError>{wrong || error}</FieldError> : under && <FieldDescription aria-live={good?.words ? "polite" : undefined} className="text-[13px]/5">{under}</FieldDescription>}
        {name && <input type="hidden" name={name} value={date} />}
      </Field>
    </ShapeProvider>
  )
}

/** Any day in a form, near or far: type it, paste it, or open the calendar and jump to its year. The weekday and the month in words stand beside it, so 11/20 is never read as something else. */
const DateField = (props: DateFieldProps) => <DateEntry {...props} about={(d) => ({ tag: formatDay(d, props.locale) })} />

type DateOfBirthProps = Omit<DateFieldProps, "label" | "min" | "max" | "isDisabled" | "marks"> & { label?: string }

/** A birthday. It says the date in words and the age, so a slip stands out, and its calendar starts with the year. */
function DateOfBirth({ label = "Date of birth", today = todayHere(), locale, order = dateOrder(locale), ...props }: DateOfBirthProps) {
  return <DateEntry autoComplete="bday" {...props} label={label} today={today} locale={locale} order={order} min="1900-01-01" max={today} yearFirst hint={`Like ${typedDate("1968-03-14", order)}`}
    problem={(d) => (d > today ? "This day has not come yet" : "")} about={(d) => { const age = ageWords(d, today); return age ? { tag: age, words: `${formatWords(d, locale)}, ${age} old` } : null }} />
}

export { DateField, DateOfBirth, DatePicker, type DateFieldProps, type DateOfBirthProps, type DatePickerProps }
