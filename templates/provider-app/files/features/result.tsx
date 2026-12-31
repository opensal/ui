import { useRouter } from "expo-router"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { LabResult } from "@/components/opensal/blocks/lab-result"
import { source } from "@/data"
import { back } from "@/lib/go"
import { useAsk } from "@/lib/use-ask"
import { Answer, LOST } from "./parts"

/** One result with its history. A critical one needs a note, and only a person can acknowledge it. */
export function Result({ patient, id }: { patient: string; id: string }) {
  const ask = useAsk(() => source.result(patient, id), `result ${patient} ${id}`), router = useRouter(), { top, bottom } = useSafeAreaInsets()
  return (
    <Answer ask={ask}>{(r) => (
      <View className="flex-1 bg-background"><View className="w-full max-w-150 flex-1 self-center">
        <LabResult top={top} bottom={bottom} panel={r.panel} result={r.panel.results[0]} patientName={r.name} recordNumber={r.recordNumber} earlier={r.earlier} summary={r.summary} today={r.panel.date} onBack={() => back(router)}
          onAcknowledge={async (_panel, note, options) => { try { await source.acknowledge(patient, id, note, options); ask.again(); return { ok: true } } catch { return { error: LOST } } }} />
      </View></View>
    )}</Answer>
  )
}
