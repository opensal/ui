"use client"

import * as React from "react"

import { cn } from "@/components/opensal/lib/utils"
import { ChevronLeftIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/opensal/ui/dialog"
import { Icon } from "@/components/opensal/ui/icon"

/** True while the window is too narrow for a list and its details beside each other. */
export function useNarrow(below = 1100) {
  return React.useSyncExternalStore((tell) => { const m = matchMedia(`(max-width: ${below - 0.02}px)`); m.addEventListener("change", tell); return () => m.removeEventListener("change", tell) }, () => matchMedia(`(max-width: ${below - 0.02}px)`).matches, () => false)
}

export type Column<T> = { head: string; cell: (row: T) => React.ReactNode; /** The smallest window it shows in. */ from?: "tablet" | "computer"; end?: boolean }
const FROM = { tablet: "max-sm:hidden", computer: "max-[68.74rem]:hidden" }
type ListProps<T> = { label: string; rows: T[]; columns: Column<T>[]; /** The column widths, as one grid class for each size. */ grid: string; id: (row: T) => string; /** What a screen reader says for the row. */ name: (row: T) => string; selected?: string | null; onSelect?: (row: T) => void; empty?: string; plain?: boolean; /** Leaves the heads out. */ bare?: boolean; tall?: string }
/** Rows of records with heads above them. A row is one button. Under a tablet's width the columns that don't fit are left out: the details have them. */
export function RecordList<T>({ label, rows, columns, grid, id, name, selected, onSelect, empty = "Nothing here yet.", plain, bare, tall = "min-h-14" }: ListProps<T>) {
  const line = cn("grid w-full items-center gap-3.5 *:min-w-0", plain ? "px-2.5" : "px-3.5 max-sm:px-3", grid)
  return (
    <div className={cn("min-w-0", !plain && "rounded-[24px] border border-border bg-card p-1.5")}>
      {!bare && <div aria-hidden="true" className={cn(line, "min-h-9 text-[13px]/4.5 text-muted-foreground max-sm:hidden")}>{columns.map((c) => <span key={c.head} className={cn(c.from && FROM[c.from], c.end && "text-right")}>{c.head}</span>)}</div>}
      <ul aria-label={label}>{rows.map((r, i) => { const on = selected === id(r), before = i > 0 && selected === id(rows[i - 1]), cells = columns.map((c) => <span key={c.head} className={cn(c.from && FROM[c.from], c.end && "flex justify-end text-right")}>{c.cell(r)}</span>), look = cn(line, tall, "relative rounded-[18px] text-left max-sm:min-h-17.5", i > 0 && !on && !before && "before:absolute before:inset-x-3 before:top-0 before:border-t before:border-border"); return <li key={id(r)}>{onSelect ? <button type="button" aria-label={name(r)} aria-pressed={on} onClick={() => onSelect(r)} className={cn(look, "cursor-pointer outline-ring hover:bg-background focus-visible:outline-2", on && "bg-accent hover:bg-accent")}>{cells}</button> : <div className={look}>{cells}</div>}</li> })}</ul>
      {!rows.length && <p className="px-4 py-6.5 text-center text-muted-foreground">{empty}</p>}
    </div>
  )
}
export const Clip = ({ title, detail, start }: { title: React.ReactNode; detail?: React.ReactNode; start?: React.ReactNode }) => <span className="flex items-center gap-3">{start}<span className="min-w-0 flex-1"><b className="block truncate font-semibold max-[23rem]:whitespace-normal">{title}</b>{detail && <span className="block truncate text-[13px]/4.5 text-muted-foreground">{detail}</span>}</span></span>

/** A list with the details of one record beside it. On a tablet the details slide over, and on a phone they are a page of their own. */
export function ListAndDetail({ list, detail, open, onClose, back, label, width = "min-[68.75rem]:grid-cols-[minmax(0,1fr)_404px]" }: { list: React.ReactNode; detail: React.ReactNode; open: boolean; onClose: () => void; /** The name of the list, for the way back. */ back: string; label: string; width?: string }) {
  const narrow = useNarrow()
  return (
    <div className={cn("grid items-start gap-4.5", detail && width)}>
      {list}
      {!!detail && (narrow
        ? <Dialog open={open} onOpenChange={(o: boolean) => { if (!o) onClose() }}><DialogContent className="inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none gap-0 overflow-y-auto rounded-none border-0 p-0 text-[15px]/5.25 sm:w-110 sm:rounded-l-[28px] sm:text-sm"><DialogTitle className="sr-only">{label}</DialogTitle><div className="flex min-h-full flex-col gap-4 px-4.5 pt-[max(16px,env(safe-area-inset-top))] pb-7 *:shrink-0 @container/page"><div className="-ml-2.5 flex items-center"><DialogClose aria-label={`Back to ${back.toLowerCase()}`} render={<Button variant="ghost" size="icon" className="text-accent-foreground" />}><Icon icon={ChevronLeftIcon} size={24} /></DialogClose><b className="font-semibold">{back}</b></div>{detail}</div></DialogContent></Dialog>
        : <aside aria-label={label} className="flex min-w-0 flex-col gap-4 rounded-[24px] border border-border bg-card p-5.5 *:shrink-0">{detail}</aside>)}
    </div>
  )
}
/** The buttons at the end of the details. */
export const Actions = ({ children }: { children: React.ReactNode }) => <div className="mt-auto flex flex-wrap gap-2.5 *:h-11 *:flex-1 *:px-3.5">{children}</div>
