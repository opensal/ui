import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The theme's own names. Without them, "shadow-primary" reads as a color and doesn't give way to "shadow-none".
const twMerge = extendTailwindMerge({
  extend: { theme: { shadow: ["control", "primary", "check", "card", "thumb", "knob", "segment", "floating", "popover"], radius: ["control", "control-lg", "card", "chip", "check"] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
