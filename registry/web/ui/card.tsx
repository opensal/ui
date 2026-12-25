import * as React from "react"

import { cn } from "../lib/utils"

function Card({ className, ...props }: React.ComponentProps<"section">) {
  return <section {...props} data-slot="card" className={cn("flex min-w-0 flex-col gap-4 rounded-card border border-border bg-card px-6 pt-5 pb-6 text-sm text-card-foreground shadow-card", className)} />
}

function CardTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 {...props} data-slot="card-title" className={cn("text-base/5.5 font-semibold", className)} />
}

export { Card, CardTitle }
