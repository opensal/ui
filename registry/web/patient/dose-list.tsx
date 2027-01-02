"use client"

import * as React from "react"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { CAPSULE, TABLET } from "../../shared/art/clinic"
import { CheckIcon } from "../../shared/icons"
import { PARTS, type Dose, type PartOfDay } from "../../shared/patient"
import { cn } from "../lib/utils"
import { Picture } from "../main/parts"
import { FOCUS } from "../staff/parts"
import { Icon } from "../ui/icon"

type DoseListProps = Omit<React.ComponentProps<"section">, "title" | "children" | "hidden"> & { /** "This morning" */ title: string; part?: PartOfDay; doses: Dose[]; /** They say they took it, or that they did not after all. */ onTaken: (id: string, taken: boolean) => unknown }
const SKY: Record<PartOfDay, string> = { morning: "bg-scene-dawn", afternoon: "bg-scene-sky", evening: "bg-scene-evening" }

/** The medicines of one part of the day. Only the person says what they took: nothing is ticked ahead of time. */
function DoseList({ title, part = "morning", doses, onTaken, className, ...props }: DoseListProps) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} {...props} className={cn("flex w-full min-w-0 flex-col gap-3 rounded-panel p-3.5 text-base/5.5", SKY[part], className)}>
      <div className="flex items-center gap-2"><Icon icon={PARTS[part].icon} size={20} /><h2 id={id} className="min-w-0 flex-1 font-semibold">{title}</h2><p className="shrink-0 text-sm/5 font-medium">{`${doses.filter((d) => d.taken).length} of ${doses.length} taken`}</p></div>
      <ul className="flex flex-col gap-3">{doses.map((d) => <li key={d.id}><ButtonPrimitive type="button" aria-pressed={d.taken} data-agent-confirm="Only a person can do this" data-person-only="" onClick={(_: React.MouseEvent<HTMLElement>, details?: { source?: string }) => { if (details?.source !== "agent") void onTaken(d.id, !d.taken) }} className={cn("flex min-h-18 w-full cursor-pointer items-center gap-3 rounded-card bg-card px-3 py-2.5 text-left hover:bg-muted", FOCUS)}>
        <Picture picture={d.form === "capsule" ? CAPSULE : TABLET} width={48} height={48} /><span className="min-w-0 flex-1"><span className="block font-semibold wrap-anywhere">{d.name}</span>{d.detail && <span className="block text-sm/5 text-muted-foreground">{d.detail}</span>}</span>
        <span className={cn("flex min-h-8 shrink-0 items-center gap-1 rounded-full bg-accent px-3 text-sm/5 font-semibold text-accent-foreground", d.taken && "bg-status-normal-surface text-status-normal")}>{d.taken && <Icon icon={CheckIcon} size={15} strokeWidth={2} />}{d.taken ? "Taken" : "Take"}</span>
      </ButtonPrimitive></li>)}</ul>
    </section>
  )
}

export { DoseList, type DoseListProps }
