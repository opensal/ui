"use client"

import { MoonIcon, SunIcon, SwitchIcon } from "../../shared/icons"
import { TypeIcon } from "../../shared/main-icons"
import type { Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../ui/menu"
import { Segmented } from "../ui/segmented"

type LookBarProps = {
  /** The typefaces to choose from. Each `id` is a `data-typeface`. */
  faces: { id: string; name: string }[]
  face: string
  onFaceChange: (id: string) => void
  corners: Shape
  onCornersChange: (shape: Shape) => void
  dark: boolean
  /** Gets the button, so a change can start from where it was pressed. */
  onDarkChange: (dark: boolean, from: HTMLElement) => void
  className?: string
}
/** Lets somebody try your typeface, shape and theme on the page itself. */
function LookBar({ faces, face, onFaceChange, corners, onCornersChange, dark, onDarkChange, className }: LookBarProps) {
  return (
    <div role="group" aria-label="Try the look" className={cn("inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-[30px] border border-border bg-card p-1.75 text-sm sm:gap-2", className)}>
      <Menu>
        <MenuTrigger render={<Button variant="secondary" />} aria-label={`Typeface, ${faces.find((f) => f.id === face)?.name}`} className="h-11 max-sm:px-3"><Icon icon={TypeIcon} />{faces.find((f) => f.id === face)?.name}<Icon icon={SwitchIcon} size={15} className="max-sm:hidden" /></MenuTrigger>
        <MenuContent>{faces.map((f) => <MenuItem key={f.id} checked={f.id === face} onSelect={() => onFaceChange(f.id)}>{f.name}</MenuItem>)}</MenuContent>
      </Menu>
      <Segmented aria-label="Shape" className="h-11 items-center p-1 [&>button]:h-9 max-sm:[&>button]:px-2" options={[{ value: "pill", label: "Pill" }, { value: "rounded", label: "Rounded" }]} value={corners} onValueChange={onCornersChange} />
      <Button size="icon" variant="secondary" aria-label={dark ? "Use light colors" : "Use dark colors"} onClick={(e) => onDarkChange(!dark, e.currentTarget)} className="size-11"><Icon icon={dark ? SunIcon : MoonIcon} /></Button>
    </div>
  )
}

export { LookBar, type LookBarProps }
