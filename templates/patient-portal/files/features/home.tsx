import * as React from "react"
import { Pressable, View } from "react-native"

import { cn } from "@/components/opensal/lib/utils"
import { Picture } from "@/components/opensal/motion/picture"
import { CarePath } from "@/components/opensal/patient/care-path"
import { BillIcon, ChatIcon, HeartPulseIcon, SmileIcon } from "@/components/opensal/shared/app-icons"
import { CAPSULE, TABLET, WOOD_WIDE } from "@/components/opensal/shared/art/clinic"
import { WOOD } from "@/components/opensal/shared/art/scenery"
import { BellIcon, CalendarIcon, CheckIcon, ChevronDownIcon, ChevronRightIcon, InjectionIcon, LockIcon, NoteIcon, VideoIcon, VisitIcon, type IconShape } from "@/components/opensal/shared/icons"
import { CheckCircleIcon, CheckSquareIcon, SignatureIcon } from "@/components/opensal/shared/main-icons"
import type { Hue } from "@/components/opensal/shared/main/hue"
import type { PathStep } from "@/components/opensal/shared/patient"
import { IconSpot, TINT } from "@/components/opensal/staff/parts"
import { Icon } from "@/components/opensal/ui/icon"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import type { TodayDose, Visit } from "@/data/source"
import { useApp } from "@/lib/app"
import { daysFrom, formatTime, longWeekday, monthDay, shortWeekday, untilWords, whenWords } from "@/lib/days"
import { go, toRoot } from "@/lib/go"
import { useOnline } from "@/lib/online"
import { askAgain, useAsk } from "@/lib/use-ask"
import { FamilySheet } from "./family"
import { NewsList } from "./notices"
import { Answer, Cards, Face, List, LOST, Note, Nothing, Press, Round, Row, ScenePage, Section } from "./parts"

const bySoon = (a: Visit, b: Visit) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`)
export const comingUp = (all: Visit[] | undefined) => (all ?? []).filter((v) => v.state === "booked").sort(bySoon)
/** The next visit as a path: check in, the visit, its summary and what follows. */
export function usePath(all: Visit[] | undefined): { visit: Visit; steps: PathStep[] } | null {
  const [visit, then] = comingUp(all); if (!visit) return null
  const done = !!visit.checkedIn
  return { visit, steps: [
    { id: "in", label: "Check in", detail: done ? "Done" : "5 min", icon: CheckSquareIcon, state: done ? "done" : "now", onPress: () => go(done ? "/check-in/done" : "/check-in/1") },
    { id: "visit", label: "Visit", detail: `${shortWeekday(visit.day)} ${formatTime(visit.time).split("\u00a0")[0]}`, icon: VisitIcon, state: done ? "now" : "later", onPress: () => go(`/visit/${visit.id}`) },
    { id: "summary", label: "Summary", detail: "Same day", icon: NoteIcon, state: "later", onPress: () => toast.info("It is here on the day of your visit") },
    { id: "then", label: "Follow-up", detail: then ? monthDay(then.day) : "Not booked", icon: VideoIcon, state: "later", onPress: () => go(then ? `/visit/${then.id}` : "/request") },
  ] }
}

type Todo = { id: string; title: string; detail: string; icon: IconShape; hue: Hue; to: string }
function DoseRow({ dose }: { dose: TodayDose }) {
  const take = async () => { try { await source.tookDose(dose.id, !dose.taken); askAgain() } catch { toast.error(LOST) } }
  return (
    <Pressable role="checkbox" aria-label={`${dose.name}, ${dose.detail}`} aria-checked={dose.taken} accessibilityState={{ checked: dose.taken }} onPress={take} className="min-h-18 flex-row items-center gap-3 rounded-card border border-border bg-card px-3 py-2.5 active:bg-muted">
      <Picture picture={dose.form === "capsule" ? CAPSULE : TABLET} width={48} /><View className="min-w-0 flex-1"><Text className="font-semibold">{dose.name}</Text><Text className="text-sm/5 text-muted-foreground">{dose.detail}</Text></View>
      <View className={cn("min-h-6.5 flex-row items-center gap-1 rounded-full bg-accent px-2.5", dose.taken && "bg-status-normal-surface")}>{dose.taken && <Icon icon={CheckIcon} size={15} strokeWidth={2} color="statusNormal" />}<Text className={cn("text-sm/5 font-medium text-accent-foreground", dose.taken && "text-status-normal")}>{dose.taken ? "Taken" : "Take"}</Text></View>
    </Pressable>
  )
}

export function Home() {
  const { person, profile, lock } = useApp(), online = useOnline(), [family, setFamily] = React.useState(false), adult = !!person.me
  const visits = useAsk(`visits ${person.id}`, () => source.visits(person.id)), health = useAsk(`health ${person.id}`, () => source.health(person.id)), news = useAsk(`news ${person.id}`, () => source.news(person.id)), forms = useAsk("forms", source.forms), money = useAsk("money", source.money)
  const path = usePath(visits.data), next = path?.visit, first = adult ? profile.nick : person.name.split(" ")[0], bill = money.data?.bills.find((b) => b.open)
  const todos: Todo[] = !adult ? [] : [
    ...(next && !next.checkedIn ? [{ id: "in", title: "Check in for your visit", detail: "About 5 minutes", icon: CheckSquareIcon, hue: "amber" as const, to: "/check-in/1" }] : []),
    ...(forms.data && !forms.data.mood ? [{ id: "mood", title: "Answer 3 questions", detail: "Sleep and mood", icon: SmileIcon, hue: "violet" as const, to: "/form/mood" }] : []),
    ...(forms.data && !forms.data.pharmacy ? [{ id: "sign", title: "Sign a form", detail: "Share with my pharmacy", icon: SignatureIcon, hue: "teal" as const, to: "/form/pharmacy" }] : []),
    ...(bill ? [{ id: "pay", title: `Pay ${bill.owed}`, detail: bill.title, icon: BillIcon, hue: "green" as const, to: `/bill/${bill.id}` }] : []),
  ]
  const [now, ...rest] = todos, known = visits.data && (!adult || (forms.data && money.data))
  const ways: [string, IconShape, Hue, () => void][] = [["Ask a question", ChatIcon, "violet", () => go("/new-message")], ["Book a visit", CalendarIcon, "blue", () => go("/request")], [adult ? "My health" : `${first}’s health`, HeartPulseIcon, "rose", () => toRoot("/health")], ["All visits", VisitIcon, "amber", () => toRoot("/visits")]]
  return <>
    <ScenePage picture={WOOD} wide={WOOD_WIDE} height={238} title={adult ? `Hello, ${first}` : `${first}’s care`} top={<View className="flex-row items-center justify-between">
      <Pressable role="button" aria-label={`${person.name}’s record is open. Choose another`} onPress={() => setFamily(true)} className="h-11 flex-row items-center gap-2 rounded-full bg-card pr-3.5 pl-1.5 active:bg-muted"><Face who={person} size={32} /><Text className="font-medium">{first}</Text><Icon icon={ChevronDownIcon} size={18} /></Pressable>
      <View className="flex-row gap-2"><Round icon={LockIcon} label="Lock" onPress={lock} /><Round icon={BellIcon} label="Notifications" dot={news.data?.some((n) => n.isNew)} onPress={() => go("/notices")} /></View>
    </View>}>
      <View className="-mt-11 rounded-[26px] border border-border bg-card px-3 py-4.5">{!next ? <View className="items-start gap-3 px-1.5"><Text role="heading" className="text-[17px]/6 font-semibold">No visit booked</Text><Press small onPress={() => go("/request")}>Book a visit</Press></View>
        : adult ? <CarePath title={daysFrom(next.day) < 7 ? `Your path to ${longWeekday(next.day)}` : "Your path"} badge={untilWords(next.day)} steps={path.steps} />
          : <View className="gap-4"><View className="flex-row items-center justify-between px-1.5"><Text role="heading" className="text-[17px]/6 font-semibold">{`${first}’s next visit`}</Text><View className="min-h-6.5 justify-center rounded-full bg-accent px-2.5"><Text className="text-sm/5 font-medium text-accent-foreground">{untilWords(next.day)}</Text></View></View><View className="flex-row items-center gap-3 px-1.5"><Face who={next.with} size={52} /><View className="min-w-0 flex-1"><Text className="font-semibold">{whenWords(next.day, next.time)}</Text><Text className="text-sm/5 text-muted-foreground">{`${next.with.name}, ${next.kind.toLowerCase()}`}</Text></View><Press small onPress={() => go(`/visit/${next.id}`)}>See</Press></View></View>}</View>
      {!online && !visits.data ? <Offline onRetry={visits.again} /> : <>
        {now ? <View className="gap-3.5">
          <Pressable role="button" aria-label={`Next for you: ${now.title}, ${now.detail}`} onPress={() => go(now.to)} className={cn("flex-row items-center gap-3 rounded-panel p-4.5 active:opacity-75", TINT[now.hue].surface)}><View className="size-10.5 items-center justify-center rounded-[14px] bg-card"><Icon icon={now.icon} size={22} color={TINT[now.hue].icon} /></View><View className="min-w-0 flex-1"><Text className="text-sm/5">Next for you</Text><Text className="text-lg/6 font-semibold">{now.title}</Text><Text className="text-sm/5">{now.detail}</Text></View><Icon icon={ChevronRightIcon} /></Pressable>
          {!!rest.length && <List>{rest.map((t) => <Row key={t.id} icon={t.icon} hue={t.hue} title={t.title} detail={t.detail} onPress={() => go(t.to)} />)}</List>}
        </View> : known && <Note tone="good" icon={CheckCircleIcon} title="You are all done">Nothing to do before your visit.</Note>}
        {!!health.data?.today.length && <Section title="Today’s medicines"><Cards gap={14}>{health.data.today.map((d) => <DoseRow key={d.id} dose={d} />)}</Cards></Section>}
        <Section title="New for you"><Answer ask={news}>{(all) => adult ? <NewsList news={all.slice(0, 2)} /> : <List><Row icon={InjectionIcon} hue="teal" title="Vaccine record updated" detail={`From ${first}’s check-up`} onPress={() => toRoot("/health")} /></List>}</Answer></Section>
        <Cards most={4} between={4} least={2} gap={10}>{ways.map(([label, icon, hue, onPress]) => <Pressable key={label} role="button" aria-label={label} onPress={onPress} className="min-h-16 flex-row items-center gap-3 rounded-card border border-border bg-card p-2.5 active:bg-muted"><IconSpot icon={icon} hue={hue} size={42} /><Text className="min-w-0 flex-1 text-base/5 font-semibold">{label}</Text></Pressable>)}</Cards>
      </>}
    </ScenePage><FamilySheet open={family} onClose={() => setFamily(false)} />
  </>
}
/** No connection. What they opened before is still here until the app closes. */
export const Offline = ({ onRetry }: { onRetry: () => unknown }) => <Nothing asleep title="You are offline" action={<View className="flex-row flex-wrap justify-center gap-2.5"><Press small onPress={onRetry}>Try again</Press><Press small tone="plain" onPress={() => go("/health/medicines")}>My medicines</Press></View>}>What you opened before is still here. Everything else needs a connection.</Nothing>
