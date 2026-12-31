"use client"

import * as React from "react"

import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"

type CriticalBannerProps = Omit<React.ComponentProps<"section">, "title"> & { /** The result, with its unit: "Potassium is 6.2 mmol/L" */ title: string; onTrend?: () => unknown; /** Only a person can press it. It should open the result, where a note is asked for. */ onReview?: () => unknown }

/** A critical result nobody has acknowledged. It stays at the top of the visit until a person deals with it. */
function CriticalBanner({ title, onTrend, onReview, className, children, ...props }: CriticalBannerProps) {
  return (
    <section aria-label="Critical result" {...props} data-slot="card" className={cn("flex w-full flex-wrap items-center gap-x-4 gap-y-3 rounded-card bg-destructive-surface @max-md:[&>button]:flex-1 px-5 py-3.5 text-foreground", className)}>
      <Status kind="critical" />
      <p className="min-w-[min(16rem,100%)] flex-1 text-base/6"><b className="font-semibold tabular-nums">{title}</b>{children}</p>
      {onTrend && <Button variant="secondary" onClick={onTrend} className="bg-card hover:bg-background">See the trend</Button>}
      {onReview && <Button personOnly onClick={onReview}>Review and acknowledge</Button>}
    </section>
  )
}

export { CriticalBanner, type CriticalBannerProps }
