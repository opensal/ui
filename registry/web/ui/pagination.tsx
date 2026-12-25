"use client"

import * as React from "react"

import { ChevronLeftIcon, ChevronRightIcon } from "../../shared/icons"
import { pageRange } from "../../shared/pages"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"

type PaginationProps = Omit<React.ComponentProps<"nav">, "onChange"> & { page: number; count: number; onPageChange: (page: number) => void }

function Pagination({ page, count, onPageChange, className, ...props }: PaginationProps) {
  return (
    <nav aria-label="Pages" {...props} className={cn("flex items-center justify-between gap-1 text-sm", className)}>
      <Button variant="outline" size="icon" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><Icon icon={ChevronLeftIcon} /></Button>
      <span className="flex items-center gap-0.5">
        {pageRange(page, count).map((n, i) => n === null ? <span key={`gap-${i}`} className="px-1.5">to</span> : (
          <Button key={n} variant="ghost" size="icon" aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} onClick={() => onPageChange(n)} className="aria-[current=page]:border-ring aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground">{String(n)}</Button>
        ))}
      </span>
      <Button variant="outline" size="icon" aria-label="Next page" disabled={page >= count} onClick={() => onPageChange(page + 1)}><Icon icon={ChevronRightIcon} /></Button>
    </nav>
  )
}

export { Pagination, type PaginationProps }
