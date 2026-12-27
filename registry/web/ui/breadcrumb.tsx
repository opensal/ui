import * as React from "react"

import { ChevronRightIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

/** The last item is the page you are on, so it has no link. */
function Breadcrumb({ items, className, ...props }: Omit<React.ComponentProps<"nav">, "children"> & { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" {...props} className={cn("text-sm", className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i === items.length - 1 || !item.href
              ? <span aria-current={i === items.length - 1 ? "page" : undefined} className="font-semibold">{item.label}</span>
              : <a href={item.href} className="rounded-sm text-muted-foreground outline-offset-2 pointer-coarse:-my-2 pointer-coarse:py-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">{item.label}</a>}
            {i < items.length - 1 && <Icon icon={ChevronRightIcon} size={16} className="text-input" />}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export { Breadcrumb }
