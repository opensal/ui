import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The theme's own names, so two of them on one element give way to each other.
const twMerge = extendTailwindMerge({
  extend: { theme: { shadow: ["knob", "floating"], radius: ["control", "control-lg", "card", "panel", "inset", "chip", "check"] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
