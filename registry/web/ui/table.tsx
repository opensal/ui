import * as React from "react"

import { cn } from "../lib/utils"

type TableProps = React.ComponentProps<"table"> & {
  /** Compact suits numbers read down a column. */
  density?: "compact" | "roomy" | "list"
}

const SHARED = "w-full border-separate border-spacing-0 text-sm tabular-nums [&_td]:border-t [&_td]:border-border [&_td]:text-left [&_th]:border-t [&_th]:border-border [&_th]:text-left [&_th]:font-normal [&_thead_th]:text-[13px]/4.5 [&_thead_th]:text-muted-foreground"
const DENSITY = {
  compact: "[&_td]:h-9 [&_td]:px-2.5 [&_tfoot_td]:bg-background [&_tfoot_td]:font-semibold [&_tfoot_th]:bg-background [&_tfoot_th]:font-semibold [&_th]:h-9 [&_th]:px-2.5 [&_thead_th]:h-7 [&_thead_th]:border-t-0",
  list: "table-fixed [&_td]:h-14.75 [&_td]:px-3 [&_td:first-child]:pl-6 [&_th]:h-14.75 [&_th]:px-3 [&_th:first-child]:pl-6 [&_thead_th]:h-9.25",
  roomy: "[&_td]:h-15 [&_td]:px-3 [&_td:first-child]:pl-5 [&_th]:h-15 [&_th]:px-3 [&_th:first-child]:pl-5 [&_thead_th]:h-10 [&_thead_th]:bg-background [&_tbody_tr:hover>*]:bg-background [&_tbody_tr[aria-selected=true]>*]:bg-accent",
}

/** Plain HTML inside: thead, tbody, th scope="row". It scrolls sideways in its own box on a narrow screen. */
function Table({ density = "compact", className, ...props }: TableProps) {
  return <div className="overflow-x-auto"><table {...props} className={cn(SHARED, DENSITY[density], className)} /></div>
}

export { Table, type TableProps }
