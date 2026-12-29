import type { ThemeColor } from "../ui/icon"

export type Hue = "blue" | "violet" | "green" | "amber" | "teal" | "rose" | "coral"
/** Each app, or each kind of thing in it, has one hue. It never carries meaning alone: words sit beside it. */
export const HUES = {
  blue: { bg: "bg-blue", surface: "bg-blue-surface", soft: "bg-blue-soft", solid: "bg-blue-solid", text: "text-blue-foreground", mark: "blue", ink: "blueForeground" },
  violet: { bg: "bg-violet", surface: "bg-violet-surface", soft: "bg-violet-soft", solid: "bg-violet-solid", text: "text-violet-foreground", mark: "violet", ink: "violetForeground" },
  green: { bg: "bg-green", surface: "bg-green-surface", soft: "bg-green-soft", solid: "bg-green-solid", text: "text-green-foreground", mark: "green", ink: "greenForeground" },
  amber: { bg: "bg-amber", surface: "bg-amber-surface", soft: "bg-amber-soft", solid: "bg-amber-solid", text: "text-amber-foreground", mark: "amber", ink: "amberForeground" },
  teal: { bg: "bg-teal", surface: "bg-teal-surface", soft: "bg-teal-soft", solid: "bg-teal-solid", text: "text-teal-foreground", mark: "teal", ink: "tealForeground" },
  rose: { bg: "bg-rose", surface: "bg-rose-surface", soft: "bg-rose-soft", solid: "bg-rose-solid", text: "text-rose-foreground", mark: "rose", ink: "roseForeground" },
  coral: { bg: "bg-coral", surface: "bg-coral-surface", soft: "bg-coral-soft", solid: "bg-coral-solid", text: "text-coral-foreground", mark: "coral", ink: "coralForeground" },
} as const satisfies Record<Hue, { bg: string; surface: string; soft: string; solid: string; text: string; mark: ThemeColor; ink: ThemeColor }>
