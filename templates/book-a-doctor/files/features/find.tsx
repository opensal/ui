import * as React from "react"
import { View } from "react-native"

import { MapIcon } from "@/components/opensal/shared/app-icons"
import { ChevronDownIcon, FilterIcon, SearchIcon } from "@/components/opensal/shared/icons"
import { Input } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { source } from "@/data"
import type { FoundDoctor, Search, When } from "@/data/source"
import { useApp } from "@/lib/app"
import { daysFrom, dayWords, shortWeekday } from "@/lib/days"
import { useAsk } from "@/lib/use-ask"
import { FoundCard, KINDS } from "./home"
import { TownMap } from "./map"
import { Answer, Cards, Chips, Face, List, Nothing, Over, Page, Press, RadioCards, Round, Section, SwitchRow, useSize } from "./parts"
import { COMPANIES, SPEAKS } from "./welcome"

const WHEN: { value: When; label: string }[] = [{ value: "any", label: "Any day" }, { value: "today", label: "Today" }, { value: "tomorrow", label: "Tomorrow" }, { value: "week", label: "This week" }]
const SORTS = [{ value: "soon" as const, label: "Soonest", detail: "Next free time first" }, { value: "near" as const, label: "Nearest", detail: "From where you are" }, { value: "price" as const, label: "Lowest price", detail: "Without insurance" }]
const shortFree = (d: FoundDoctor) => (!d.next ? "Later" : daysFrom(d.next.day) === 0 ? "Today" : `${shortWeekday(d.next.day)} ${Number(d.next.day.slice(8))}`)

export function Find() {
  const { search, setSearch, profile } = useApp(), { desk, tablet } = useSize(), [over, setOver] = React.useState<"filters" | "sort" | null>(null), [map, setMap] = React.useState(false), [pin, setPin] = React.useState("ada")
  const ask = useAsk(`find ${JSON.stringify(search)}`, () => source.find(search)), set = (to: Partial<Search>) => setSearch({ ...search, ...to }), flip = <K extends keyof Search>(key: K, value: Search[K]) => set({ [key]: search[key] === value ? undefined : value })
  const { text, sort, ...only } = search, filtered = Object.values(only).some((v) => v && v !== "any"), kind = KINDS.find((k) => k.kind === search.kind), many = ask.data?.length
  const quick = [...(kind ? [{ label: kind.label, is: true, go: () => set({ kind: undefined }) }] : []), { label: "Today", is: search.when === "today", go: () => flip("when", "today") }, { label: "Video", is: search.way === "video", go: () => flip("way", "video") }, { label: "Takes my insurance", is: !!search.insurance && search.insurance === profile.insurer, go: () => flip("insurance", profile.insurer) }, { label: "Speaks Spanish", is: search.language === "Spanish", go: () => flip("language", "Spanish") }]
  const clear = () => { setSearch({}); setOver(null) }, listed = desk || !map, mapped = desk || map
  return <>
    <Page root title="Find a doctor" aside={<Round icon={FilterIcon} label={filtered ? "Filters, some are on" : "Filters"} on={filtered} onPress={() => setOver("filters")} />}>
      <View><Input role="searchbox" aria-label="Doctor, problem or clinic" placeholder="Doctor, problem or clinic" value={text ?? ""} onChangeText={(t) => set({ text: t })} autoCorrect={false} returnKeyType="search" className="h-13 pl-12" /><View pointerEvents="none" className="absolute top-3.75 left-4"><Icon icon={SearchIcon} size={22} color="mutedForeground" /></View></View>
      <Chips line label="Quick filters" options={quick.map((q) => q.label)} on={(l) => !!quick.find((q) => q.label === l)?.is} onPress={(l) => quick.find((q) => q.label === l)?.go()} />
      <View className="flex-row items-center justify-between gap-2"><Text role="status" className="text-muted-foreground">{many === undefined ? " " : `${many} ${many === 1 ? "doctor" : "doctors"}`}</Text><View className="-mr-2 flex-row"><Press small tone="quiet" icon={ChevronDownIcon} onPress={() => setOver("sort")}>{SORTS.find((s) => s.value === (sort ?? "soon"))!.label}</Press>{!desk && <Press small tone="quiet" icon={MapIcon} onPress={() => setMap(!map)}>{map ? "List" : "Map"}</Press>}</View></View>
      <Answer ask={ask}>{(all) => {
        if (!all.length) return <Nothing title="No doctor matches" action={<Press small onPress={clear}>Clear search and filters</Press>}>Try fewer filters, another day, or a video visit.</Nothing>
        const places = all.filter((d) => d.miles !== null), chosen = all.find((d) => d.id === pin) ?? places[0] ?? all[0]
        return <View className={desk ? "flex-row items-start gap-6" : undefined}>{listed && <View className={desk ? "min-w-0 flex-1" : undefined}><Cards most={2}>{all.map((d) => <FoundCard key={d.id} doctor={d} />)}</Cards></View>}{mapped && <View className={desk ? "w-85" : undefined}><TownMap height={tablet && !desk ? 560 : 480} pins={places.map((d) => ({ id: d.id, label: shortFree(d), says: `${d.name}, ${d.next ? `free ${dayWords(d.next.day)}` : "no free times yet"}`, x: d.map.x, y: d.map.y, on: d.id === chosen.id, picture: <Face who={d} size={34} />, onPress: () => setPin(d.id) }))}><FoundCard doctor={chosen} /></TownMap></View>}</View>
      }}</Answer>
    </Page>
    <Over open={over === "filters"} onClose={() => setOver(null)} title="Filters" footer={<><Press tone="plain" onPress={clear}>Clear</Press><Press onPress={() => setOver(null)}>{many === undefined ? "Show" : `Show ${many}`}</Press></>}>
      <Section title="When"><Chips one label="When" options={WHEN} on={(v) => v === (search.when ?? "any")} onPress={(when) => set({ when })} /></Section>
      <Section title="How"><Chips one label="How" options={["Any", "At a clinic", "Video"]} on={(v) => (v === "Any" ? !search.way : v === "Video" ? search.way === "video" : search.way === "clinic")} onPress={(v) => set({ way: v === "Any" ? undefined : v === "Video" ? "video" : "clinic" })} /></Section>
      <Section title="Insurance"><Chips one label="Insurance" options={["Any", ...COMPANIES]} on={(v) => v === (search.insurance ?? "Any")} onPress={(v) => set({ insurance: v === "Any" ? undefined : v })} /></Section>
      <Section title="Language"><Chips one label="Language" options={["Any", ...SPEAKS]} on={(v) => v === (search.language ?? "Any")} onPress={(v) => set({ language: v === "Any" ? undefined : v })} /></Section>
      <List><SwitchRow title="Takes new patients" on={!!search.newPatients} onChange={(on) => set({ newPatients: on || undefined })} /><SwitchRow title="Step-free clinic" on={!!search.stepFree} onChange={(on) => set({ stepFree: on || undefined })} /></List>
    </Over>
    <Over open={over === "sort"} onClose={() => setOver(null)} title="Sort by"><RadioCards label="Sort by" options={SORTS} value={sort ?? "soon"} onChange={(s) => { set({ sort: s }); setOver(null) }} /></Over>
  </>
}
