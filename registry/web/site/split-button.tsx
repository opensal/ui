"use client"

import * as React from "react"

import { ChevronDownIcon, type IconShape } from "../../shared/icons"
import { ShapeProvider, usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../ui/menu"

type SplitAction = { label: string; icon?: IconShape; detail?: string; disabled?: boolean; onSelect: () => unknown }
type SplitButtonProps = {
  children: React.ReactNode
  onClick: () => unknown
  /** The other things to do, in the menu. */
  actions: SplitAction[]
  /** Names the arrow for a screen reader. */
  menuLabel?: string
  variant?: "default" | "secondary"
  disabled?: boolean
  /** What pressing the main part does, in one sentence. An agent has to show it to a person and get a yes. */
  agentConfirm?: string
  /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
  shape?: Shape
  className?: string
}
/** One main action, with the others in a menu beside it. */
function SplitButton({ children, onClick, actions, menuLabel = "More ways", variant = "secondary", disabled, agentConfirm, shape, className }: SplitButtonProps) {
  const pill = usePill(shape), main = variant === "default"
  const half = cn("flex h-11 cursor-pointer items-center gap-2 bg-muted text-[15px]/5 font-semibold whitespace-nowrap text-foreground outline-none transition-colors hover:bg-border focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:bg-muted motion-reduce:transition-none", main && "bg-primary text-primary-foreground hover:bg-primary-hover disabled:bg-muted")
  const whole = (
    <div className={cn("inline-flex max-w-full", className)}>
      <button type="button" disabled={disabled} data-agent-confirm={agentConfirm} onClick={() => { void onClick() }} className={cn(half, "min-w-0 pr-3.5 pl-4.5", pill ? "rounded-l-full" : "rounded-l-control pl-3.5")}>{children}</button>
      <span aria-hidden="true" className={cn("flex items-center bg-muted", main && !disabled && "bg-primary")}><i className={cn("h-5 w-px bg-border-strong", main && "bg-primary-foreground/50")} /></span>
      <Menu>
        <MenuTrigger disabled={disabled} aria-label={menuLabel} className={cn(half, "group/arrow w-11 justify-center", pill ? "rounded-r-full" : "rounded-r-control")}><Icon icon={ChevronDownIcon} className="transition-transform group-aria-expanded/arrow:rotate-180 motion-reduce:transition-none" /></MenuTrigger>
        <MenuContent align="end">{actions.map((a) => <MenuItem key={a.label} icon={a.icon} detail={a.detail} disabled={a.disabled} onSelect={a.onSelect}>{a.label}</MenuItem>)}</MenuContent>
      </Menu>
    </div>
  )
  return shape ? <ShapeProvider shape={shape}>{whole}</ShapeProvider> : whole
}

export { SplitButton, type SplitAction, type SplitButtonProps }
