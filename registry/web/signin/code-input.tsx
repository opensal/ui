"use client"

import * as React from "react"

import { digits } from "../../shared/staff-sign-in"
import { cn } from "../lib/utils"

type CodeInputProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  value: string
  onChange: (code: string) => void
  /** How many numbers. */
  length?: number
  label?: string
  invalid?: boolean
  disabled?: boolean
  /** All of them are there. */
  onFull?: (code: string) => void
}

/** Boxes for a code that work as one: typing moves on, Backspace moves back, and a pasted or suggested code fills them all. An agent never reads it. */
function CodeInput({ value, onChange, length = 6, label = "Six-number code", invalid, disabled, onFull, className, ...props }: CodeInputProps) {
  const boxes = React.useRef<(HTMLInputElement | null)[]>([]), at = Array.from({ length }, (_, i) => value[i] ?? "")
  const set = (next: string, focus: number) => { onChange(next); boxes.current[Math.min(length - 1, Math.max(0, focus))]?.focus(); if (next.length === length && next !== value) onFull?.(next) }
  const put = (i: number, text: string) => { const typed = digits(text, length); if (!typed) return; const from = Math.min(i, value.length); set((value.slice(0, from) + typed + value.slice(from + typed.length)).slice(0, length), from + typed.length) }
  return (
    <div {...props} role="group" aria-label={label} data-agent-secret="" className={cn("flex w-full max-w-100 gap-2", className)}>
      {at.map((d, i) => (
        <input key={i} ref={(el) => { boxes.current[i] = el }} disabled={disabled} inputMode="numeric" autoComplete={i ? "off" : "one-time-code"} aria-label={`Number ${i + 1} of ${length}`} aria-invalid={invalid || undefined} value={d}
          onFocus={(e) => e.currentTarget.select()} onPaste={(e) => { e.preventDefault(); put(0, e.clipboardData.getData("text")) }}
          onChange={(e) => { const v = e.target.value; if (!v) set(value.slice(0, i) + value.slice(i + 1), i); else put(i, d && v.length === 2 ? v.replace(d, "") || d : v) }}
          onKeyDown={(e) => { if (e.key === "Backspace" && !d) { e.preventDefault(); set(value.slice(0, Math.max(0, i - 1)), i - 1) } else if (e.key === "ArrowLeft") { e.preventDefault(); boxes.current[i - 1]?.focus() } else if (e.key === "ArrowRight") { e.preventDefault(); boxes.current[i + 1]?.focus() } }}
          className="h-15 w-10 min-w-0 flex-1 rounded-[18px] border border-input bg-card text-center text-2xl font-semibold text-foreground tabular-nums outline-none focus-visible:border-ring focus-visible:outline-3 focus-visible:outline-accent disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive" />
      ))}
    </div>
  )
}

export { CodeInput, type CodeInputProps }
