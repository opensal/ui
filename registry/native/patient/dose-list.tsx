import { Pressable, View } from "react-native"

import { CAPSULE, TABLET } from "../../shared/art/clinic"
import { CheckIcon } from "../../shared/icons"
import { PARTS, type Dose, type PartOfDay } from "../../shared/patient"
import { cn } from "../lib/utils"
import { Picture } from "../motion/picture"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type DoseListProps = { /** "This morning" */ title: string; part?: PartOfDay; doses: Dose[]; /** They say they took it, or that they did not after all. */ onTaken: (id: string, taken: boolean) => unknown; className?: string }
const SKY: Record<PartOfDay, string> = { morning: "bg-scene-dawn", afternoon: "bg-scene-sky", evening: "bg-scene-evening" }

/** The medicines of one part of the day. Only the person says what they took: nothing is ticked ahead of time. */
function DoseList({ title, part = "morning", doses, onTaken, className }: DoseListProps) {
  return (
    <View role="group" aria-label={title} className={cn("gap-3 rounded-panel p-3.5", SKY[part], className)}>
      <View className="flex-row items-center gap-2"><Icon icon={PARTS[part].icon} size={20} /><Text role="heading" className="min-w-0 flex-1 font-semibold">{title}</Text><Text className="text-sm/5 font-medium">{`${doses.filter((d) => d.taken).length} of ${doses.length} taken`}</Text></View>
      {doses.map((d) => <Pressable key={d.id} role="checkbox" aria-label={[d.name, d.detail].filter(Boolean).join(", ")} aria-checked={d.taken} accessibilityState={{ checked: d.taken }} onPress={() => void onTaken(d.id, !d.taken)} className="min-h-18 flex-row items-center gap-3 rounded-card bg-card px-3 py-2.5 active:bg-muted">
        <Picture picture={d.form === "capsule" ? CAPSULE : TABLET} width={48} /><View className="min-w-0 flex-1"><Text className="font-semibold">{d.name}</Text>{d.detail && <Text className="text-sm/5 text-muted-foreground">{d.detail}</Text>}</View>
        <View className={cn("min-h-8 flex-row items-center gap-1 rounded-full bg-accent px-3", d.taken && "bg-status-normal-surface")}>{d.taken && <Icon icon={CheckIcon} size={15} strokeWidth={2} color="statusNormal" />}<Text className={cn("text-sm/5 font-semibold text-accent-foreground", d.taken && "text-status-normal")}>{d.taken ? "Taken" : "Take"}</Text></View>
      </Pressable>)}
    </View>
  )
}

export { DoseList, type DoseListProps }
