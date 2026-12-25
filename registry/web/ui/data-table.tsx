"use client"

import * as React from "react"

import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "../../shared/icons"
import { fold } from "../../shared/search"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Checkbox } from "./checkbox"
import { Input } from "./field"
import { Icon } from "./icon"
import { Segmented } from "./segmented"
import { Table } from "./table"

type Column<Row> = {
  id: string
  header: string
  cell: (row: Row) => React.ReactNode
  /** Give a value to sort by, and the header becomes a button. */
  sortBy?: (row: Row) => string | number
  width?: string
  /** This column names the row. */
  rowHeader?: boolean
}
type DataTableProps<Row> = {
  title: string
  /** What the rows are called: "patients". */
  noun: string
  rows: Row[]
  columns: Column<Row>[]
  rowId: (row: Row) => string
  rowLabel: (row: Row) => string
  search?: { label: string; placeholder: string; text: (row: Row) => string }
  filters?: { label: string; match: (row: Row) => boolean }[]
  /** Rows that stay on top however the table is sorted, such as critical results. Say so in `note`. */
  pinned?: (row: Row) => boolean
  note?: string
  /** Buttons for the selected rows. With none, rows can't be selected. */
  actions?: (selected: Row[], clear: () => void) => React.ReactNode
  defaultSort?: { id: string; direction: "ascending" | "descending" }
  pageSize?: number
  className?: string
}

function DataTable<Row>({ title, noun, rows, columns, rowId, rowLabel, search, filters = [], pinned, note, actions, defaultSort, pageSize = 6, className }: DataTableProps<Row>) {
  const pill = usePill()
  const [sort, setSort] = React.useState(defaultSort ?? null), [filter, setFilter] = React.useState("0"), [query, setQuery] = React.useState(""), [page, setPage] = React.useState(0), [selected, setSelected] = React.useState<string[]>([])
  const by = columns.find((c) => c.id === sort?.id)?.sortBy, way = sort?.direction === "descending" ? -1 : 1
  const found = rows
    .filter(filters[Number(filter)]?.match ?? (() => true))
    .filter((r) => !search || fold(search.text(r)).includes(fold(query.trim())))
    .sort((a, b) => {
      const top = pinned ? Number(pinned(b)) - Number(pinned(a)) : 0
      if (top || !by) return top
      const x = by(a), y = by(b)
      return (x < y ? -1 : x > y ? 1 : 0) * way
    })
  const last = Math.max(0, Math.ceil(found.length / pageSize) - 1), at = Math.min(page, last), shown = found.slice(at * pageSize, (at + 1) * pageSize)
  const chosen = rows.filter((r) => selected.includes(rowId(r))), all = shown.length > 0 && shown.every((r) => selected.includes(rowId(r))), clear = () => setSelected([])
  const flip = (ids: string[], on: boolean) => setSelected((s) => (on ? [...new Set([...s, ...ids])] : s.filter((id) => !ids.includes(id))))
  return (
    <section aria-label={title} className={cn("@container min-w-0 overflow-hidden rounded-card border border-border bg-card text-sm shadow-card", className)}>
      <div className="flex min-h-17.5 flex-wrap items-center justify-between gap-4 py-3.5 pr-4 pl-5">
        {chosen.length ? <><b aria-live="polite" className="flex-1 text-lg/6 font-semibold">{chosen.length} selected</b>{actions?.(chosen, clear)}<Button variant="ghost" onClick={clear}>Clear</Button></> : (
          <>
            <h2 className="flex-1 text-lg/6 font-semibold">{title}</h2>
            {filters.length > 0 && <Segmented aria-label="Filter" value={filter} onValueChange={(v) => { setFilter(v); setPage(0) }} options={filters.map((f, i) => ({ value: String(i), label: f.label, count: rows.filter(f.match).length }))} />}
            {search && <div className="relative w-65"><Icon icon={SearchIcon} className={cn("absolute top-3 left-3 text-muted-foreground", pill && "left-4")} /><Input aria-label={search.label} placeholder={search.placeholder} value={query} onValueChange={(v) => { setQuery(v); setPage(0) }} className={pill ? "pl-10.5" : "pl-9.5"} /></div>}
          </>
        )}
      </div>
      <Table density="roomy" className="table-fixed @max-3xl:min-w-200">
        <thead>
          <tr>
            {actions && <th scope="col" style={{ width: "4%" }}><Checkbox className="align-middle aria-checked:shadow-none" aria-label={`Select every one of these ${noun}`} checked={all} onCheckedChange={(v) => flip(shown.map(rowId), v === true)} /></th>}
            {columns.map((c) => {
              const on = sort?.id === c.id
              return (
                <th key={c.id} scope="col" style={{ width: c.width }} aria-sort={c.sortBy ? (on ? sort.direction : "none") : undefined}>
                  {c.sortBy ? (
                    <Button variant="ghost" className="h-10 gap-1 border-0 px-0 text-[13px]/4.5 text-muted-foreground hover:bg-transparent hover:text-foreground" onClick={() => { setSort({ id: c.id, direction: on && sort.direction === "ascending" ? "descending" : "ascending" }); setPage(0) }}>
                      {c.header}<Icon icon={ChevronDownIcon} size={16} strokeWidth={2} className={cn(!on && "opacity-35", on && sort.direction === "ascending" && "rotate-180")} />
                    </Button>
                  ) : c.header}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {shown.map((r) => {
            const id = rowId(r), on = selected.includes(id)
            return (
              <tr key={id} aria-selected={actions ? on : undefined}>
                {actions && <td><Checkbox className="align-middle aria-checked:shadow-none" aria-label={`Select ${rowLabel(r)}`} checked={on} onCheckedChange={(v) => flip([id], v === true)} /></td>}
                {columns.map((c) => (c.rowHeader ? <th key={c.id} scope="row">{c.cell(r)}</th> : <td key={c.id}>{c.cell(r)}</td>))}
              </tr>
            )
          })}
        </tbody>
      </Table>
      {!found.length && <div className="flex flex-col items-center gap-3 border-t border-border px-5 py-11"><b className="text-base/5 font-semibold">No {noun} match</b><Button variant="outline" onClick={() => { setQuery(""); setFilter("0"); setPage(0) }}>Clear search and filter</Button></div>}
      <div className="flex flex-wrap items-center gap-4 border-t border-border py-3 pr-4 pl-5">
        <span className="flex-1 text-muted-foreground">{note}</span>
        <span aria-live="polite" className="text-muted-foreground">{found.length ? `${at * pageSize + 1} to ${at * pageSize + shown.length} of ${found.length}` : `0 ${noun}`}</span>
        <Button variant="outline" size="icon" aria-label="Previous page" disabled={at === 0} onClick={() => setPage(at - 1)}><Icon icon={ChevronLeftIcon} /></Button>
        <Button variant="outline" size="icon" aria-label="Next page" disabled={at >= last} onClick={() => setPage(at + 1)}><Icon icon={ChevronRightIcon} /></Button>
      </div>
    </section>
  )
}

export { DataTable, type Column, type DataTableProps }
