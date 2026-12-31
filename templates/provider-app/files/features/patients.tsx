import { useRouter } from "expo-router"
import * as React from "react"
import { View } from "react-native"

import { PatientFinder } from "@/components/opensal/staff/patient-finder"
import { Text } from "@/components/opensal/ui/text"
import { source } from "@/data"
import type { Found } from "@/data/source"
import { useAsk } from "@/lib/use-ask"
import { Chart } from "./chart"
import { Answer, face, Page, useVeryWide } from "./parts"

const seen = (p: Found) => ({ ...p, picture: face(p.face) })
/** Finding a patient. On a tablet on its side, their chart opens beside the list. */
export function Patients() {
  const ask = useAsk(source.knownPatients, "patients"), router = useRouter(), split = useVeryWide(), [open, setOpen] = React.useState<string>()
  const list = <Answer ask={ask}>{(groups) => <Page inTabs><PatientFinder groups={groups.map((g) => ({ ...g, patients: g.patients.map(seen) }))} onSearch={async (words) => (await source.findPatients(words)).map(seen)} open={split ? open : undefined} onOpen={(p) => (split ? setOpen(p.id) : router.push(`/patient/${p.id}`))} note="You see the patients of your clinic. Every chart you open is recorded." /></Page>}</Answer>
  if (!split) return list
  return <View className="flex-1 flex-row bg-background"><View className="w-90 border-r border-border">{list}</View><View className="min-w-0 flex-1">{open ? <Chart key={open} id={open} beside /> : <View className="flex-1 items-center justify-center p-6"><Text className="text-center text-muted-foreground">Choose somebody to read their chart here.</Text></View>}</View></View>
}
