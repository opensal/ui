"use client"

import * as React from "react"

import { ChevronLeftIcon, ChevronRightIcon } from "../../shared/icons"
import { pageRange } from "../../shared/pages"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"

type PaginationProps = Omit<React.ComponentProps<"nav">, "onChange"> & { page: number; count: number; onPageChange: (page: number) => void; /** Leave it out to follow the ShapeProvider around it. */ shape?: Shape }

function Pagination({ page, count, onPageChange, shape, className, ...props }: PaginationProps) {
  const pill = usePill(shape)
  return (
    <nav aria-label="Pages" {...props} className={cn("flex items-center justify-between gap-1 text-sm", className)}>
      <Button shape={shape} variant="outline" size="icon" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><Icon icon={ChevronLeftIcon} /></Button>
      <span className="flex items-center gap-0.5">
        {pageRange(page, count).map((n, i) => n === null ? <span key={`gap-${i}`} className="px-1.5">to</span> : (
          <Button key={n} shape={shape} variant="ghost" size="icon" aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} onClick={() => onPageChange(n)} className={cn("aria-[current=page]:border-ring aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground", pill && "aria-[current=page]:border-transparent")}>{String(n)}</Button>
        ))}
      </span>
      <Button shape={shape} variant="outline" size="icon" aria-label="Next page" disabled={page >= count} onClick={() => onPageChange(page + 1)}><Icon icon={ChevronRightIcon} /></Button>
    </nav>
  )
}

export { Pagination, type PaginationProps }
