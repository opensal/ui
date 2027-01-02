import { Redirect } from "expo-router"
import * as React from "react"
import { Pressable, View } from "react-native"

import { DoctorCard } from "@/components/opensal/patient/doctor-card"
import { VisitTicket } from "@/components/opensal/patient/visit-ticket"
import { CLINIC as CLINIC_ART, CLINIC_WIDE } from "@/components/opensal/shared/art/clinic"
import { ChatIcon, CloudyIcon, HeartPulseIcon, LeafIcon, SmileIcon } from "@/components/opensal/shared/app-icons"
import { AlertCircleIcon, BellIcon, CalendarIcon, ClockIcon, EyeIcon, GrowthChartIcon, InjectionIcon, PulseIcon, SearchIcon, SunIcon, VideoIcon, type IconShape } from "@/components/opensal/shared/icons"
import type { Hue } from "@/components/opensal/shared/main/hue"
import { IconSpot, TINT } from "@/components/opensal/staff/parts"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { cn } from "@/components/opensal/lib/utils"
import { source } from "@/data"
import type { FoundDoctor, Kind, Visit, When } from "@/data/source"
import { emptyDraft, useApp } from "@/lib/app"
import { dayWords, daysFrom, untilWords, whenWords } from "@/lib/days"
import { go, toRoot } from "@/lib/go"
import { useOnline } from "@/lib/online"
import { useAsk } from "@/lib/use-ask"
import { EarlierSheet } from "./earlier"
import { Answer, Cards, drawn, Faces, hueOf, Nothing, Note, Press, Round, ScenePage, Section } from "./parts"
import { Urgent } from "./sheets"

export const KINDS: { kind: Kind; label: string; icon: IconShape; hue: Hue }[] = [
  { kind: "family", label: "Family doctor", icon: SmileIcon, hue: "blue" }, { kind: "kids", label: "Children", icon: GrowthChartIcon, hue: "teal" }, { kind: "women", label: "Women’s health", icon: HeartPulseIcon, hue: "rose" }, { kind: "skin", label: "Skin", icon: LeafIcon, hue: "amber" },
  { kind: "mind", label: "Mental health", icon: ChatIcon, hue: "violet" }, { kind: "teeth", label: "Dentist", icon: InjectionIcon, hue: "green" }, { kind: "eyes", label: "Eyes", icon: EyeIcon, hue: "blue" }, { kind: "heart", label: "Heart", icon: PulseIcon, hue: "coral" },
]
const WHENS: { when: When; label: string; icon: IconShape; hue: Hue }[] = [{ when: "today", label: "Today", icon: SunIcon, hue: "amber" }, { when: "tomorrow", label: "Tomorrow", icon: CloudyIcon, hue: "blue" }, { when: "week", label: "This week", icon: CalendarIcon, hue: "violet" }]

/** "Free tomorrow" */
export const freeWords = (d: FoundDoctor) => { if (!d.next) return "No free times yet"; const n = daysFrom(d.next.day); return n === 0 ? "Free today" : n === 1 ? "Free tomorrow" : `Free ${dayWords(d.next.day)}` }
/** A doctor with their next times. A time starts a booking with that time in it. */
export function FoundCard({ doctor }: { doctor: FoundDoctor }) {
  const { setDraft } = useApp(), { next } = doctor
  return <DoctorCard name={doctor.name} picture={drawn(doctor, 58)} hue={hueOf(doctor)} detail={`${doctor.specialty}, ${doctor.miles === null ? "by video" : `${doctor.miles} mi`}`} when={freeWords(doctor)} times={next?.times.slice(0, 5)} onOpen={() => go(`/doctor/${doctor.id}`)} onTime={(time) => { setDraft({ ...emptyDraft(doctor.id), way: doctor.ways[0], day: next!.day, time, week: daysFrom(next!.day) > 6 ? 1 : 0 }); go("/book/who") }} />
}
/** A visit as its ticket, the same on every page. */
export const Ticket = ({ visit, children }: { visit: Visit; children?: React.ReactNode }) => (
  <VisitTicket name={visit.doctor.name} picture={drawn(visit.doctor, 114)} hue={hueOf(visit.doctor)} when={whenWords(visit.day, visit.time)} badge={visit.state === "cancelled" ? "Cancelled" : visit.state === "finished" ? "Finished" : untilWords(visit.day)} parts={[{ label: "Visit", value: visit.kind }, { label: "Where", value: visit.way === "video" ? "By video" : visit.doctor.clinic.split(" ")[0] }, { label: "For", value: visit.who.split(" ")[0] }]}>{children}</VisitTicket>
)

export function Home() {
  const { started, signedIn, profile, setSearch } = useApp(), online = useOnline(), [over, setOver] = React.useState<"urgent" | "earlier" | null>(null)
  const soon = useAsk("soonest", () => source.find({})), whens = useAsk("whens", () => Promise.all(WHENS.map((w) => source.find({ when: w.when })))), visits = useAsk(signedIn ? "visits" : "no visits", async () => (signedIn ? source.visits() : [])), offer = useAsk(signedIn ? "offer" : "no offer", async () => (signedIn ? source.offer() : null))
  if (!started) return <Redirect href="/welcome/1" />
  const next = visits.data?.filter((v) => v.state === "booked").sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`))[0], first = profile.name.trim().split(" ")[0], look = (s: Parameters<typeof setSearch>[0]) => { setSearch(s); toRoot("/find") }
  return <>
    <ScenePage picture={CLINIC_ART} wide={CLINIC_WIDE} title="When can you go?" top={<View className="flex-row items-center justify-between"><Text className="text-sm/5 font-medium">{signedIn && first ? `Good morning, ${first}` : "Good morning"}</Text><Round icon={BellIcon} label="Notifications" dot={!!offer.data} onPress={() => go("/notices")} /></View>}>
      <Pressable role="button" aria-label="Search for a doctor, problem or clinic" onPress={() => toRoot("/find")} className="-mt-12 min-h-14 flex-row items-center gap-3 rounded-full border border-border bg-card px-4 active:bg-muted"><Icon icon={SearchIcon} size={22} color="mutedForeground" /><Text className="text-muted-foreground">Doctor, problem or clinic</Text></Pressable>
      {!online && !soon.data ? <Offline onRetry={soon.again} /> : <>
        <View className="flex-row gap-2.5">{WHENS.map((w, i) => { const list = whens.data?.[i], hue = TINT[w.hue]; return (
          <Pressable key={w.when} role="button" aria-label={`${w.label}, ${list?.length ?? "some"} doctors`} onPress={() => look({ when: w.when })} className={cn("min-h-34.5 min-w-0 flex-1 justify-between gap-3 rounded-panel p-3.5 active:opacity-75", hue.surface)}><Icon icon={w.icon} size={22} color={hue.icon} /><View><Text className="font-semibold">{w.label}</Text><Text className="text-sm/5">{list ? `${list.length} doctors` : " "}</Text></View><Faces people={list?.slice(0, 3) ?? []} size={30} /></Pressable>
        ) })}</View>
        {next && <Section title="Your next visit"><View className="w-full"><Ticket visit={next}><View className="flex-row gap-2.5">{next.way === "video" && <View className="flex-1"><Press small icon={VideoIcon} onPress={() => go(`/visit/${next.id}/camera`)}>Join</Press></View>}<View className="flex-1"><Press small tone="plain" onPress={() => go(`/visit/${next.id}`)}>See visit</Press></View></View></Ticket></View></Section>}
        {offer.data && <Note tone="good" icon={ClockIcon} title="An earlier time opened" onPress={() => setOver("earlier")}>{`${offer.data.visit.doctor.name}, ${whenWords(offer.data.day, offer.data.time)}`}</Note>}
        <Section title="What do you need?"><Cards most={4} between={4} least={2} gap={10}>{KINDS.map((k) => <Pressable key={k.kind} role="button" aria-label={k.label} onPress={() => look({ kind: k.kind })} className="min-h-16 flex-row items-center gap-3 rounded-card border border-border bg-card p-2.5 active:bg-muted"><IconSpot icon={k.icon} hue={k.hue} size={42} /><Text className="min-w-0 flex-1 text-base/5 font-semibold">{k.label}</Text></Pressable>)}</Cards></Section>
        <Section title="Free soonest" link={{ label: "See all", onPress: () => look({}) }}><Answer ask={soon}>{(all) => <Cards>{all.slice(0, 3).map((d) => <FoundCard key={d.id} doctor={d} />)}</Cards>}</Answer></Section>
      </>}
      <Pressable role="button" aria-label={`Is it an emergency? When to call 911 instead`} onPress={() => setOver("urgent")} className="min-h-15 flex-row items-center gap-3 rounded-inset border border-border bg-card px-3.5 py-3 active:bg-muted"><IconSpot icon={AlertCircleIcon} hue="rose" size={42} /><View className="min-w-0 flex-1"><Text className="font-semibold">Is it an emergency?</Text><Text className="text-sm/5 text-muted-foreground">When to call 911 instead</Text></View></Pressable>
    </ScenePage>
    <Urgent open={over === "urgent"} onClose={() => setOver(null)} />{offer.data && <EarlierSheet offer={offer.data} open={over === "earlier"} onClose={() => setOver(null)} />}
  </>
}
/** No connection. Nothing they booked is lost, and it says so. */
export const Offline = ({ onRetry }: { onRetry: () => unknown }) => <Nothing asleep title="You are offline" action={<View className="flex-row flex-wrap justify-center gap-2.5"><Press small onPress={onRetry}>Try again</Press><Press small tone="plain" onPress={() => toRoot("/visits")}>See my visits</Press></View>}>Your visits stay booked. New times need a connection.</Nothing>
