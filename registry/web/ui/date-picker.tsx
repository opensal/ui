"use client"

import * as React from "react"

import { ageOn, formatDate, monthNames, today as todayHere, type PlainDate } from "../../shared/dates"
import { CalendarIcon } from "../../shared/icons"
import { ShapeProvider, usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Calendar, type CalendarProps } from "./calendar"
import { Input, inputStyle, pillInput } from "./field"
import { Icon } from "./icon"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { Select } from "./select"

type DatePickerProps = Omit<CalendarProps, "className"> & { label: string; description?: string; placeholder?: string; name?: string; disabled?: boolean; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string }

/** For a date near today, like the next visit. For a date of birth, use DateOfBirth. */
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

type DateOfBirthProps = { label?: string; value?: PlainDate | null; onValueChange?: (date: PlainDate | null) => void; today?: PlainDate; locale?: string; className?: string }

/** Typed, not picked, because nobody should page back sixty years. It shows the age so a slip stands out. */
function DateOfBirth({ label = "Date of birth", value, onValueChange, today = todayHere(), locale, className }: DateOfBirthProps) {
  const [day, setDay] = React.useState(value ? String(Number(value.slice(8))) : ""), [month, setMonth] = React.useState(value ? value.slice(5, 7) : null), [year, setYear] = React.useState(value?.slice(0, 4) ?? "")
  const full = !!day && !!month && year.length === 4, date = `${year}-${month}-${day.padStart(2, "0")}`, age = full && /^\d{1,2}$/.test(day) && /^\d{4}$/.test(year) ? ageOn(date, today) : null
  const change = (d: string, m: string | null, y: string) => {
    setDay(d); setMonth(m); setYear(y)
    const next = `${y}-${m}-${d.padStart(2, "0")}`
    onValueChange?.(m && ageOn(next, today) !== null ? next : null)
  }
  const id = React.useId(), months = monthNames(locale).map((name, i) => ({ value: String(i + 1).padStart(2, "0"), label: name }))
  return (
    <fieldset aria-describedby={id} className={cn("min-w-0 text-sm", className)}>
      <legend className="mb-1.5 font-semibold">{label}</legend>
      <div className="grid grid-cols-[64px_minmax(0,1fr)_84px] gap-2">
        <Input aria-label="Day" inputMode="numeric" autoComplete="bday-day" value={day} onValueChange={(v) => change(v, month, year)} />
        <Select aria-label="Month" options={months} value={month} placeholder="Month" onValueChange={(v) => change(day, v, year)} />
        <Input aria-label="Year" inputMode="numeric" autoComplete="bday-year" value={year} onValueChange={(v) => change(day, month, v)} />
      </div>
      <p id={id} aria-live="polite" className={cn("mt-1.5 min-h-5", full && age === null ? "text-destructive" : "text-muted-foreground")}>{!full ? "" : age === null ? "Check this date. It is not a real past date." : `${age} ${age === 1 ? "year" : "years"} old`}</p>
    </fieldset>
  )
}

export { DateOfBirth, DatePicker, type DateOfBirthProps, type DatePickerProps }
