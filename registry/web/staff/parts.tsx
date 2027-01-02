"use client"


import type { IconShape } from "../../shared/icons"
import type { Hue } from "../../shared/main/hue"
import { initialsOf } from "../../shared/names"
import { VISIT_STATE, type Someone, type VisitState } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

export const TINT: Record<Hue, { surface: string; soft: string; text: string }> = { blue: { surface: "bg-blue-surface", soft: "bg-blue-soft", text: "text-blue-foreground" }, violet: { surface: "bg-violet-surface", soft: "bg-violet-soft", text: "text-violet-foreground" }, green: { surface: "bg-green-surface", soft: "bg-green-soft", text: "text-green-foreground" }, amber: { surface: "bg-amber-surface", soft: "bg-amber-soft", text: "text-amber-foreground" }, teal: { surface: "bg-teal-surface", soft: "bg-teal-soft", text: "text-teal-foreground" }, rose: { surface: "bg-rose-surface", soft: "bg-rose-soft", text: "text-rose-foreground" }, coral: { surface: "bg-coral-surface", soft: "bg-coral-soft", text: "text-coral-foreground" } }
export const FOCUS = "outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"

/** A round picture of somebody, or their initials. Their name is always beside it. */
export function PersonSpot({ name, picture, hue = "blue", size = 44, className }: Someone & { size?: number; className?: string }) {
  return <span aria-hidden="true" className={cn("flex shrink-0 items-end justify-center overflow-hidden rounded-full font-semibold [&>img]:size-full [&>img]:object-cover [&>svg]:h-auto [&>svg]:w-[88%]", TINT[hue].soft, !picture && cn("items-center", TINT[hue].surface, TINT[hue].text), className)} style={{ width: size, height: size, fontSize: Math.round(size * 0.34) }}>{picture ?? initialsOf(name)}</span>
}
/** A tinted square with an icon. What it stands for is always said beside it. */
export function IconSpot({ icon, hue = "blue", size = 44, className }: { icon: IconShape; hue?: Hue; size?: number; className?: string }) {
  return <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center", TINT[hue].surface, TINT[hue].text, className)} style={{ width: size, height: size, borderRadius: size * 0.36 }}><Icon icon={icon} size={Math.round(size * 0.5)} /></span>
}
const TONE = { good: "text-status-normal", accent: "bg-primary px-2.5 text-primary-foreground", warn: "bg-status-high-surface px-2 text-status-high", quiet: "bg-muted px-2 text-muted-foreground" }
/** Where a visit is now, with a shape and a word. */
export function VisitChip({ state, className }: { state: VisitState; className?: string }) {
  const s = VISIT_STATE[state]
  return <span className={cn("inline-flex min-h-6 shrink-0 items-center gap-1 rounded-full text-[13px]/4.5 font-semibold whitespace-nowrap", TONE[s.tone], className)}><Icon icon={s.icon} size={14} strokeWidth={2} />{s.label}</span>
}
/** How many are new. The words beside it say it too. */
export const Count = ({ children }: { children: number }) => <span aria-hidden="true" className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-xs/5 font-semibold text-primary-foreground tabular-nums">{children > 99 ? "99+" : children}</span>
