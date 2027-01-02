import { Pressable, View } from "react-native"

import { FaceGoodIcon, FaceGreatIcon, FaceLowIcon, FaceOkayIcon, FaceUpsetIcon } from "../../shared/app-icons"
import { FEELINGS, type FeelingChoice } from "../../shared/patient"
import { cn } from "../lib/utils"
import { TINT } from "../staff/parts"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type FeelingScaleProps = { /** "In the last 2 weeks I felt" */ label: string; /** From best to worst, three to five. */ choices?: FeelingChoice[]; value?: string | null; onValueChange: (value: string) => void; className?: string }
const FACES = [FaceGreatIcon, FaceGoodIcon, FaceOkayIcon, FaceLowIcon, FaceUpsetIcon], HUES = ["green", "teal", "amber", "coral", "rose"] as const
const CHOSEN = { green: "border-green-foreground", teal: "border-teal-foreground", amber: "border-amber-foreground", coral: "border-coral-foreground", rose: "border-rose-foreground" }
const spread = (n: number) => (n === 3 ? [0, 2, 4] : n === 4 ? [0, 1, 3, 4] : [0, 1, 2, 3, 4])

/** How somebody feels, with a face and a word for each. Nothing is chosen for them. */
function FeelingScale({ label, choices = FEELINGS, value, onValueChange, className }: FeelingScaleProps) {
  const at = spread(choices.length)
  return <View className={cn("gap-3", className)}><Text role="heading" className="text-[17px]/6 font-semibold">{label}</Text><View role="radiogroup" aria-label={label} className="flex-row gap-1.5">{choices.map((c, i) => { const on = c.value === value, hue = HUES[at[i]]; return <Pressable key={c.value} role="radio" aria-label={c.label} aria-checked={on} accessibilityState={{ checked: on }} onPress={() => onValueChange(c.value)} className={cn("min-h-21 min-w-0 flex-1 items-center justify-center gap-1 rounded-card border-2 border-transparent px-1", TINT[hue].surface, on && CHOSEN[hue])}><Icon icon={FACES[at[i]]} size={32} color={TINT[hue].icon} /><Text className="text-center text-[13px]/4.5 font-medium">{c.label}</Text></Pressable> })}</View></View>
}

export { FeelingScale, type FeelingScaleProps }
