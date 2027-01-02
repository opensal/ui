"use client"

import * as React from "react"

import { cn } from "../lib/utils"

type WhoPaysProps = Omit<React.ComponentProps<"section">, "children" | "hidden"> & { /** "You pay about", "You owe", "Left to pay" */ label: string; /** Already written out, like "$45.00". */ amount: string; badge?: React.ReactNode; /** Shares of the whole, in any unit, such as cents. */ insurance: number; you: number; lines: { label: string; amount: string }[]; note?: string }

/** What a visit costs and who pays which part. The amounts come from your server, and it never adds them up itself. */
function WhoPays({ label, amount, badge, insurance, you, lines, note, className, ...props }: WhoPaysProps) {
  const KEY = "flex items-center gap-1.5 before:size-3 before:rounded-sm"
  return (
    <section aria-label={label} {...props} className={cn("flex w-full min-w-0 flex-col gap-3 rounded-card border border-border bg-card p-4 text-base/5.5", className)}>
      <div className="flex items-center justify-between gap-3"><p><span className="block text-muted-foreground">{label}</span> <span className="block text-[31px]/9 font-semibold tracking-[-0.4px]">{amount}</span></p>{badge}</div>
      <div aria-hidden="true" className="flex h-5.5 gap-1">{insurance > 0 && <span className="rounded-md bg-green-soft" style={{ flex: insurance }} />}{you > 0 && <span className="rounded-md bg-primary" style={{ flex: you }} />}</div>
      <div aria-hidden="true" className="flex gap-4 text-sm/5">{insurance > 0 && <span className={cn(KEY, "before:bg-green-soft")}>Insurance</span>}{you > 0 && <span className={cn(KEY, "before:bg-primary")}>You</span>}</div>
      <dl className="flex flex-col gap-2.5">{lines.map((l) => <div key={l.label} className="flex justify-between gap-4"><dt className="text-muted-foreground">{l.label}</dt><dd className="font-medium whitespace-nowrap">{l.amount}</dd></div>)}</dl>
      {note && <p className="text-sm/5 text-muted-foreground">{note}</p>}
    </section>
  )
}

export { WhoPays, type WhoPaysProps }
