"use client"

import * as React from "react"

import type { IconShape } from "../../shared/icons"
import type { StatusKind } from "../../shared/status"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { VisitCard, type VisitCardProps } from "./visit"

type Fact = { label: string; value?: string; /** Set in small type after the value. */ unit?: string; icon?: IconShape; /** Comes from the clinic's own range, never from the kit. */ status?: { kind: StatusKind; label?: string } }
type FactListProps = Omit<VisitCardProps, "children"> & { facts: Fact[]; /** Bigger numbers with their status in a column of its own, for readings. */ readings?: boolean }

/** A plain list of things worth knowing, or of today's readings. */
function FactList({ facts, readings, ...props }: FactListProps) {
  return (
    <VisitCard {...props}>
      <dl className="-mt-1">
        {facts.map((f) => (
          <div key={f.label} className={cn("box-content flex items-center gap-3 border-t border-border", readings ? "min-h-14" : "min-h-13")}>
            {f.icon && <Icon icon={f.icon} size={22} className="text-muted-foreground" />}
            <dt className={cn("flex-1 py-1.5", !readings && "text-muted-foreground")}>{f.label}</dt>
            {(f.value !== undefined || !f.status) && <dd className={cn("whitespace-nowrap", !readings && "text-right whitespace-normal")}><b className={cn("font-semibold", readings && "text-base/5 tabular-nums")}>{f.value ?? "Not asked"}</b>{f.unit && <> <span className="text-muted-foreground">{f.unit}</span></>}</dd>}
            {(readings || f.status) && <dd className={cn("flex justify-end", readings && "w-23")}>{f.status && <Status kind={f.status.kind}>{f.status.label}</Status>}</dd>}
          </div>
        ))}
      </dl>
    </VisitCard>
  )
}

export { FactList, type Fact, type FactListProps }
