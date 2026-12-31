import { Pressable, View } from "react-native"

import { ChevronRightIcon, SearchIcon } from "../../shared/icons"
import { UserAddIcon } from "../../shared/main-icons"
import { patientLine, patientMarks, usePatientSearch, type FoundPatient } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Skeleton } from "../ui/skeleton"
import { Text } from "../ui/text"
import { PersonSpot, useRoom } from "./parts"

type PatientFinderProps = {
  /** Ask your server. It answers with the patients this person may see. */
  onSearch: (words: string) => Promise<FoundPatient[]>
  onOpen: (patient: FoundPatient) => unknown
  onNew?: () => unknown
  /** Shown before anybody types: today's patients, the ones opened lately. */
  groups?: { title: string; patients: FoundPatient[] }[]
  title?: string
  /** The one that is open now. */
  open?: string
  note?: string
  className?: string
}

/** Finding the right patient by name, birth date or record number. Two of those always show, so nobody opens the wrong chart. */
function PatientFinder({ onSearch, onOpen, onNew, groups = [], title = "Patients", open, note, className }: PatientFinderProps) {
  const s = usePatientSearch(onSearch), [room, measure] = useRoom(), wide = room >= 576
  const list = (all: FoundPatient[]) => <View className="overflow-hidden rounded-card border border-border bg-card">{all.map((p, at) => { const now = p.id === open; return <Pressable key={p.id} role="button" aria-label={[p.name, patientLine(p)].filter(Boolean).join(", ")} accessibilityState={{ selected: now }} onPress={() => onOpen(p)} className={cn("min-h-17 flex-row items-center gap-3 px-3.5 py-2.5 active:bg-muted", at > 0 && "border-t border-border", now && "bg-accent")}><PersonSpot {...p} />{wide ? <><Text className="min-w-0 flex-1 font-semibold">{p.name}</Text><Text className="w-30 text-sm/5 text-muted-foreground">{p.detail ?? ""}</Text><Text className="w-26 text-sm/5 text-muted-foreground">{p.born ?? ""}</Text><Text className="w-24 font-mono text-sm/5 text-muted-foreground">{p.recordNumber ?? ""}</Text></> : <View className="min-w-0 flex-1"><Text className="font-semibold">{p.name}</Text><Text className="text-sm/5 text-muted-foreground">{patientMarks(p)}</Text>{p.detail && <Text className="text-sm/5 text-muted-foreground">{p.detail}</Text>}</View>}<Icon icon={ChevronRightIcon} size={20} color="mutedForeground" /></Pressable> })}</View>
  return (
    <View onLayout={measure} className={cn("gap-4", className)}>
      <View className="flex-row items-center justify-between gap-3"><Text role="heading" className="shrink text-[26px]/8 font-semibold tracking-[-0.6px]">{title}</Text>{onNew && <Button className="h-11" onPress={onNew}><Icon icon={UserAddIcon} color="primaryForeground" />New patient</Button>}</View>
      <View><Input aria-label="Find a patient" placeholder="Name, birth date or number" autoCorrect={false} autoComplete="off" spellCheck={false} returnKeyType="search" value={s.words} onChangeText={s.setWords} className="pl-12" /><View aria-hidden className="pointer-events-none absolute top-3.25 left-4"><Icon icon={SearchIcon} size={22} color="mutedForeground" /></View></View>
      {s.searching ? <View aria-live="polite" className="gap-2.5">
        {s.state === "looking" && <View accessible aria-label="Looking" className="overflow-hidden rounded-card border border-border bg-card">{[0, 1, 2].map((n) => <View key={n} className="min-h-17 flex-row items-center gap-3 px-3.5"><Skeleton className="size-11 rounded-full" /><Skeleton className="h-4 w-2/5" /></View>)}</View>}
        {s.state === "failed" && <><Alert variant="destructive" title="The search didn’t work.">Check your connection and try again.</Alert><Button variant="secondary" className="h-11 self-start" onPress={s.retry}>Try again</Button></>}
        {s.found && (s.found.length ? list(s.found) : <View className="items-center gap-1 rounded-card border border-border bg-card px-4 py-8"><Text className="font-semibold">Nobody found</Text><Text className="text-center text-muted-foreground">Check the spelling, or try the birth date.</Text></View>)}
      </View> : groups.filter((g) => g.patients.length).map((g) => <View key={g.title} className="gap-2.5"><Text role="heading" className="text-lg/6 font-semibold">{g.title}</Text>{list(g.patients)}</View>)}
      {note && <Text className="text-sm/5 text-muted-foreground">{note}</Text>}
    </View>
  )
}

export { PatientFinder, type PatientFinderProps }
