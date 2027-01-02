"use client"

import * as React from "react"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { CreditCardIcon } from "../../shared/main-icons"
import { cn } from "../lib/utils"
import { FOCUS } from "../staff/parts"
import { Icon } from "../ui/icon"

type InsuranceCardProps = { company: string; name: string; member: string; group?: string; /** What a doctor or a pharmacy needs from the other side. */ back?: { title: string; lines: string[] }; /** `soft` is light and low, for a page with more on it. */ look?: "card" | "soft"; className?: string }

/** The card somebody shows at a desk. Pressing it turns it over. */
function InsuranceCard({ company, name, member, group, back, look: kind = "card", className }: InsuranceCardProps) {
  const [front, turn] = React.useState(true), side = front || !back, soft = kind === "soft"
  const inside = <>
    {!soft && <span aria-hidden="true" className="absolute -right-12.5 -bottom-22.5 size-57.5 rounded-full border-34 border-on-solid/9" />}
    <span className={cn("relative flex items-center justify-between gap-3 font-semibold", !soft && "text-lg/6")}>{side ? company : back.title}{side && <Icon icon={CreditCardIcon} size={22} />}</span>
    <span className="relative">{side ? <><span className="block text-xl/7 font-semibold">{name}</span><span className="block">{`Member ${member}`}</span>{group && <span className="block">{`Group ${group}`}</span>}</> : back.lines.map((l) => <span key={l} className="block">{l}</span>)}</span>
  </>
  const look = cn("relative flex w-full max-w-110 min-w-0 flex-col justify-between overflow-hidden rounded-panel text-left text-base/5.5", soft ? "gap-3.5 bg-blue-surface p-4.5 text-foreground" : "min-h-51 gap-6 bg-pond-deep p-5 text-on-solid", className)
  return back ? <ButtonPrimitive type="button" aria-pressed={!front} title="Turn the card over" onClick={() => turn(!front)} className={cn(look, "cursor-pointer", FOCUS)}>{inside}</ButtonPrimitive> : <div className={look}>{inside}</div>
}

export { InsuranceCard, type InsuranceCardProps }
