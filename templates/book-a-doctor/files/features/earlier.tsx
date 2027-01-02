import { View } from "react-native"

import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import type { Offer } from "@/data/source"
import { whenWords } from "@/lib/days"
import { go } from "@/lib/go"
import { askAgain } from "@/lib/use-ask"
import { Card, Face, LOST, Over, Pairs, Press } from "./parts"

/** Somebody cancelled, and an earlier time is held for them. Their own time stays until they take it. */
export function EarlierSheet({ offer, open, onClose }: { offer: Offer; open: boolean; onClose: () => void }) {
  const { visit } = offer, answer = async (take: boolean) => { try { await source.answerOffer(take); onClose(); askAgain(); toast.success(take ? `Moved to ${whenWords(offer.day, offer.time)}` : `You keep ${whenWords(visit.day, visit.time)}`); if (take) go(`/visit/${visit.id}`) } catch { toast.error(LOST) } }
  return (
    <Over open={open} onClose={onClose} title="An earlier time" footer={<><Press tone="plain" onPress={() => answer(false)}>Keep my time</Press><Press onPress={() => answer(true)}>Take it</Press></>}>
      <Card><View className="flex-row items-center gap-3"><Face who={visit.doctor} size={52} /><View className="min-w-0 flex-1"><Text className="text-xl/7 font-semibold">{whenWords(offer.day, offer.time)}</Text><Text className="text-muted-foreground">{`${visit.doctor.name}, ${visit.way === "video" ? "by video" : "at the clinic"}`}</Text></View></View><Pairs pairs={[["Your time now", whenWords(visit.day, visit.time)], ["Held for you until", offer.until]]} /></Card>
    </Over>
  )
}
