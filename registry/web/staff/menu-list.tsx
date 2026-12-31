"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { ChevronRightIcon, type IconShape } from "../../shared/icons"
import type { Hue } from "../../shared/main/hue"
import type { StatusKind } from "../../shared/status"
import { cn } from "../lib/utils"
import { Status } from "../clinical/status"
import { Icon } from "../ui/icon"
import { FOCUS, IconSpot } from "./parts"

export interface MenuListItem {
  id: string
  title: string
  detail?: string
  icon?: IconShape
  hue?: Hue
  /** Takes the place of the icon, such as somebody's picture. */
  picture?: React.ReactNode
  /** Its shape and word stand at the end of the row. */
  status?: { kind: StatusKind; label?: string }
  /** What it is set to now: "5 minutes". */
  value?: string
  /** An address makes the row a link. */
  href?: string
  onPress?: () => unknown
}
type MenuListProps = Omit<React.ComponentProps<"section">, "children" | "title"> & {
  items: MenuListItem[]
  /** Above the list. Without one, say what it is in `aria-label`. */
  title?: string
  /** How many wait, beside the title. */
  count?: number
  /** When there is nothing in it. */
  empty?: string
}

const ROW = "flex min-h-17 w-full items-center gap-3 border-t border-border px-3.5 py-2.5 text-left first:border-t-0 @md/list:px-4"

/** Rows that lead somewhere: what waits for you, the parts of a chart, or settings. A row that leads nowhere is not a button. */
function MenuList({ items, title, count, empty = "Nothing is waiting", className, ...props }: MenuListProps) {
  const id = React.useId()
  return (
    <section aria-labelledby={title ? id : undefined} {...props} className={cn("@container/list flex w-full min-w-0 flex-col gap-2.5 text-base/5.5 text-foreground", className)}>
      {title && <h2 id={id} className="flex items-baseline gap-2 text-lg/6 font-semibold">{title}{count !== undefined && <span className="font-normal text-muted-foreground tabular-nums">{count}</span>}</h2>}
      <ul className="overflow-hidden rounded-card border border-border bg-card">
        {items.map((i) => {
          const goes = !!(i.href || i.onPress), body = <>
            {i.picture ?? (i.icon && <IconSpot icon={i.icon} hue={i.hue} />)}
            <span className="min-w-0 flex-1"><b className="block font-semibold wrap-anywhere">{i.title}</b>{i.detail && <span className="block text-sm text-pretty wrap-anywhere text-muted-foreground">{i.detail}</span>}</span>
            {i.value && <span className="max-w-[40%] shrink-0 text-right text-sm text-muted-foreground">{i.value}</span>}
            {i.status && <Status kind={i.status.kind} size="sm">{i.status.label}</Status>}
            {goes && <Icon icon={ChevronRightIcon} size={20} className={cn("text-muted-foreground", i.status && "hidden @md/list:block")} />}
          </>
          const look = cn(ROW, "border-t-0", goes && cn("cursor-pointer hover:bg-muted", FOCUS, "-outline-offset-2"))
          return <li key={i.id} className="border-t border-border first:border-t-0">{i.href ? <a href={i.href} className={look}>{body}</a> : i.onPress ? <ButtonPrimitive onClick={() => i.onPress?.()} className={look}>{body}</ButtonPrimitive> : <div className={look}>{body}</div>}</li>
        })}
        {!items.length && <li className="px-4 py-7 text-center text-muted-foreground">{empty}</li>}
      </ul>
    </section>
  )
}

export { MenuList, type MenuListProps }
