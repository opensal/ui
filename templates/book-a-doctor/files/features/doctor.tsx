import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { cn } from "@/components/opensal/lib/utils"
import { BookmarkIcon, LocationIcon, MedalIcon, BillIcon, WalkingIcon, WheelchairIcon } from "@/components/opensal/shared/app-icons"
import { CalendarIcon, CheckIcon, ChevronLeftIcon, ClockIcon, CopyIcon, InfoIcon, PhoneIcon, ShareIcon, UserIcon, VideoIcon, type IconShape } from "@/components/opensal/shared/icons"
import { CreditCardIcon, DoorIcon, LanguageIcon } from "@/components/opensal/shared/main-icons"
import { TINT } from "@/components/opensal/staff/parts"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import type { Doctor as Who, FoundDoctor } from "@/data/source"
import { emptyDraft, useApp } from "@/lib/app"
import { daysFrom, formatTime } from "@/lib/days"
import { back, go } from "@/lib/go"
import { copy } from "@/lib/phone"
import { useAsk } from "@/lib/use-ask"
import { freeWords } from "./home"
import { TownMap } from "./map"
import { Answer, drawn, Foot, hueOf, List, Over, Page, Pairs, Press, Round, Row, Section, Tag, Two, useSize } from "./parts"
import { CallClinic, Hours, InMaps, ShareThis } from "./sheets"

function Fact({ icon, value, label, onPress }: { icon: IconShape; value: string; label: string; onPress?: () => unknown }) {
  const inside = <><Icon icon={icon} /><Text className="text-lg/6 font-semibold">{value}</Text><Text className="text-sm/5 text-muted-foreground">{label}</Text></>, look = "min-w-0 flex-1 items-center gap-0.5 rounded-card border border-border bg-card px-1 py-3.5"
  return onPress ? <Pressable role="button" aria-label={`${value} ${label}`} onPress={() => void onPress()} className={cn(look, "active:bg-muted")}>{inside}</Pressable> : <View accessible className={look}>{inside}</View>
}

export function Doctor({ id }: { id: string }) {
  const ask = useAsk(`doctor ${id}`, () => source.doctor(id))
  if (ask.data === undefined) return <Page title="Doctor" from="/find"><Answer ask={ask}>{() => null}</Answer></Page>
  return <About doctor={ask.data} />
}
function About({ doctor: d }: { doctor: FoundDoctor }) {
  const { profile, change, setDraft } = useApp(), { tablet, desk } = useSize(), { top } = useSafeAreaInsets(), [over, setOver] = React.useState<"share" | "taken" | "prices" | "hours" | "call" | null>(null), close = () => setOver(null)
  const saved = profile.saved.includes(d.id), side = desk ? 40 : tablet ? 28 : 16, week = d.next && daysFrom(d.next.day) > 6 ? 1 : 0
  const begin = (time: string | null) => { setDraft({ ...emptyDraft(d.id), way: d.ways[0], day: d.next?.day ?? null, time, week }); go(time ? "/book/who" : "/book/time") }
  return (
    <View className="flex-1 bg-background"><ScrollView showsVerticalScrollIndicator={false} className="flex-1" contentContainerStyle={{ paddingBottom: 28 }}>
      <View style={tablet && { paddingHorizontal: side, paddingTop: top + 18 }}><View className={cn("overflow-hidden", TINT[hueOf(d)].soft, tablet && "rounded-panel")} style={{ height: tablet ? 300 : 292 + top }}>
        <View aria-hidden className="absolute" style={tablet ? { right: 30, bottom: 0 } : { right: -14, bottom: 26 }}>{drawn(d, tablet ? 260 : 218)}</View>
        <View className="flex-1 justify-between" style={tablet ? { padding: 20, paddingTop: 16 } : { paddingTop: top + 8, paddingHorizontal: 16, paddingBottom: 50 }}>
          <View className="flex-row items-center justify-between"><Round icon={ChevronLeftIcon} label="Back" onPress={() => back("/find")} /><View className="flex-row gap-2"><Round icon={BookmarkIcon} label={saved ? "Remove from saved" : "Save doctor"} on={saved} pressed={saved} onPress={() => { change({ saved: saved ? profile.saved.filter((s) => s !== d.id) : [...profile.saved, d.id] }); toast.success(saved ? "Removed from saved" : "Saved") }} /><Round icon={ShareIcon} label="Share" onPress={() => setOver("share")} /></View></View>
          <View className="gap-1" style={{ maxWidth: tablet ? 360 : 190 }}><Text role="heading" className="text-[28px]/8 font-semibold tracking-[-0.4px]">{d.name}</Text><Text className="font-medium">{d.specialty}</Text><Text className="text-sm/5">{d.clinic}</Text></View>
        </View>
      </View></View>
      <View className={cn("gap-5.5 bg-background", !tablet && "-mt-6.5 rounded-t-[28px] pt-5")} style={{ paddingHorizontal: side, paddingTop: tablet ? 18 : undefined }}>
        <View className="flex-row gap-2"><Fact icon={MedalIcon} value={String(d.years)} label="years" />{d.miles === null ? <Fact icon={VideoIcon} value="Video" label="only" /> : <Fact icon={LocationIcon} value={`${d.miles} mi`} label="from you" onPress={() => go(`/way/${d.id}`)} />}<Fact icon={BillIcon} value={`$${d.price}`} label="first visit" onPress={() => setOver("prices")} /></View>
        <Two side={<Section title="The clinic"><List>
          {d.miles !== null && <Pressable role="button" aria-label={`How to get to ${d.clinic}`} onPress={() => go(`/way/${d.id}`)}><View className="-m-px overflow-hidden" pointerEvents="none"><TownMap height={124} pins={[{ id: d.id, label: d.clinic, says: d.clinic, x: 50, y: 74, on: true }]} /></View></Pressable>}
          <Row icon={PhoneIcon} title="Call the clinic" detail={CLINIC.phone} onPress={() => setOver("call")} /><Row icon={ClockIcon} hue="violet" title="Opening hours" detail="Today until 7:00 PM" onPress={() => setOver("hours")} />
        </List></Section>}>
          <Section title={freeWords(d)} link={{ label: "All times", onPress: () => begin(null) }}><ScrollView horizontal showsHorizontalScrollIndicator={false} className={tablet ? "grow-0" : "-mx-4 grow-0"} contentContainerClassName={tablet ? "gap-2" : "gap-2 px-4"}>{d.next?.times.slice(0, 5).map((t) => <Pressable key={t} role="button" aria-label={`${formatTime(t)} with ${d.name}`} onPress={() => begin(t)} className="min-h-11 justify-center rounded-full bg-accent px-3.75 active:bg-muted"><Text className="font-semibold text-accent-foreground">{formatTime(t)}</Text></Pressable>)}</ScrollView></Section>
          <Section title="About"><Text>{d.about}</Text><View className="flex-row flex-wrap gap-2">{d.ways.includes("video") && <Tag icon={VideoIcon}>Video visits</Tag>}{d.newPatients ? <Tag tone="good" icon={CheckIcon}>Takes new patients</Tag> : <Tag tone="wait" icon={InfoIcon}>Known patients first</Tag>}</View></Section>
          <List><Row icon={LanguageIcon} hue="violet" title={`Speaks ${d.languages.join(" and ")}`} /><Row icon={UserIcon} hue="green" title={`Trained at ${d.school}`} /><Row icon={CreditCardIcon} hue="amber" title="Insurance taken" detail={`${d.insurance.slice(0, 2).join(", ")}${d.insurance.length > 2 ? " and more" : ""}`} onPress={() => setOver("taken")} /></List>
        </Two>
      </View>
    </ScrollView><Foot><Press icon={CalendarIcon} onPress={() => begin(null)}>See all free times</Press></Foot>
      <ShareThis open={over === "share"} onClose={close} text={`${d.name}, ${d.specialty}, ${d.clinic}`} /><CallClinic open={over === "call"} onClose={close} /><Hours open={over === "hours"} onClose={close} />
      <Over open={over === "taken"} onClose={close} title="Insurance taken" footer={<Press tone="plain" onPress={() => setOver("prices")}>See prices</Press>}><List>{d.insurance.map((i) => <Row key={i} icon={CheckIcon} hue="green" title={i} />)}</List><Text className="text-muted-foreground">Not on the list? You can pay for the visit yourself.</Text></Over>
      <Over open={over === "prices"} onClose={close} title="Prices without insurance"><Pairs pairs={d.prices} /><Text className="text-sm/5 text-muted-foreground">Tests cost extra. The doctor tells you the price before any test.</Text></Over>
    </View>
  )
}

/** How to get to a clinic, and what it is like to go in. */
export function TheWay({ id }: { id: string }) {
  const ask = useAsk(`doctor ${id}`, () => source.doctor(id)), [maps, setMaps] = React.useState(false), at = ask.data
  return <><Page title="How to get there" from={`/doctor/${id}`} footer={at && at.miles !== null && <><Press tone="plain" icon={CopyIcon} onPress={() => copy(at.address, "Address copied")}>Copy address</Press><Press icon={LocationIcon} onPress={() => setMaps(true)}>Open in maps</Press></>}><Answer ask={ask}>{(d) => <Directions doctor={d} />}</Answer></Page>{at && <InMaps open={maps} onClose={() => setMaps(false)} address={`${at.clinic}, ${at.address}`} />}</>
}
const ARRIVING = { door: { icon: DoorIcon, hue: "violet" }, steps: { icon: WheelchairIcon, hue: "green" }, parking: { icon: WalkingIcon, hue: "amber" } } as const
const Directions = ({ doctor: d }: { doctor: Who }) => d.miles === null ? <Text>{`${d.name} sees people by video only.`}</Text> : (
  <Two side={<><View><Text className="text-xl/7 font-semibold">{d.clinic}</Text><Text className="text-muted-foreground">{d.address}</Text></View><List>{d.arriving.map((a) => <Row key={a.about} {...ARRIVING[a.about]} title={a.title} detail={a.detail} />)}</List></>}><TownMap height={360} pins={[{ id: d.id, label: d.clinic, says: d.clinic, x: 50, y: 52, on: true }]} /></Two>
)
