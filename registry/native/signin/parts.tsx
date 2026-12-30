import * as React from "react"
import { Image, View } from "react-native"

import { initialsOf } from "../../shared/names"
import type { SignInTone } from "../../shared/sign-in"
import { cn } from "../lib/utils"
import type { ThemeColor } from "../ui/icon"
import { Text } from "../ui/text"

/** Your app, as the person knows it. */
export interface SignInApp { name: string; /** Your logo, that many points wide. It stands on your main color. Initials show without one. */ mark?: (size: number) => React.ReactNode }

const TONE: Record<SignInTone, [box: string, words: string, icon: ThemeColor]> = { blue: ["bg-blue-surface", "text-blue-foreground", "blueForeground"], teal: ["bg-teal-surface", "text-teal-foreground", "tealForeground"], amber: ["bg-amber-surface", "text-amber-foreground", "amberForeground"], green: ["bg-green-surface", "text-green-foreground", "greenForeground"], rose: ["bg-rose-surface", "text-rose-foreground", "roseForeground"], neutral: ["bg-muted", "text-status-draft", "statusDraft"] }
export const iconColor = (tone: SignInTone) => TONE[tone][2]
/** A colored tile with an icon, a logo or two letters. What it stands for is always said beside it. */
export function Tile({ tone, size = 44, round, className, letters, children }: { tone: SignInTone; size?: number; round?: boolean; className?: string; letters?: string; children?: React.ReactNode }) {
  const px = Math.round(size * 0.36)
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className={cn("shrink-0 items-center justify-center overflow-hidden", TONE[tone][0], className)} style={{ width: size, height: size, borderRadius: round ? size / 2 : size * 0.34 }}>{children ?? <Text allowFontScaling={false} className={cn("font-semibold", TONE[tone][1], className?.includes("bg-primary") && "text-primary-foreground")} style={{ fontSize: px, lineHeight: px }}>{letters}</Text>}</View>
}
export function AppTile({ app, size = 44 }: { app: SignInApp; size?: number }) { return <Tile tone="blue" size={size} className="bg-primary" letters={initialsOf(app.name)}>{app.mark?.(Math.round(size * 0.55))}</Tile> }
export function PlaceTile({ initials, logo, tone, size = 44 }: { initials: string; logo?: string; tone: SignInTone; size?: number }) {
  const [broken, setBroken] = React.useState(false)
  return <Tile tone={tone} size={size} letters={initials}>{logo && !broken ? <Image source={{ uri: logo }} onError={() => setBroken(true)} style={{ width: size, height: size }} resizeMode="cover" /> : undefined}</Tile>
}
