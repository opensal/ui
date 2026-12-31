import { useRouter } from "expo-router"
import { Pressable } from "react-native"

import { CapsuleIcon, EditIcon, LabResultIcon } from "@/components/opensal/shared/icons"
import { DayList } from "@/components/opensal/staff/day-list"
import { MenuList } from "@/components/opensal/staff/menu-list"
import { NextVisit } from "@/components/opensal/staff/next-visit"
import { PersonSpot } from "@/components/opensal/staff/parts"
import { source } from "@/data"
import { useMe } from "@/lib/session"
import { useAsk } from "@/lib/use-ask"
import { goTo } from "@/lib/go"
import { Answer, Columns, face, Head, Page, useWide } from "./parts"

const KINDS = { result: { icon: LabResultIcon, hue: "rose" }, refill: { icon: CapsuleIcon, hue: "teal" }, note: { icon: EditIcon, hue: "amber" } } as const

/** The last messages, on a tablet, where there is room for them. */
function Messages() {
  const router = useRouter(), all = useAsk(source.inbox, "inbox").data?.filter((t) => t.kind === "patient" || t.kind === "team").slice(0, 3)
  return all?.length ? <MenuList title="Messages" items={all.map((t) => ({ id: t.id, title: t.name, detail: t.preview, value: t.unread ? `New, ${t.when}` : t.when, picture: <PersonSpot name={t.name} hue={t.hue} picture={face(t.face)} />, onPress: () => router.navigate({ pathname: "/inbox", params: { thread: t.id } }) }))} /> : null
}

/** Who comes next, what waits, and the rest of the day. */
export function Today() {
  const ask = useAsk(source.today, "today"), me = useMe(), router = useRouter(), wide = useWide()
  return (
    <Answer ask={ask}>{(t) => {
      const next = t.next && <NextVisit when={t.next.when} name={t.next.name} reason={t.next.reason} picture={face(t.next.face, wide ? 170 : 108)} onOpen={() => router.push(`/patient/${t.next!.patient}`)} onStart={wide ? () => router.push(`/patient/${t.next!.patient}/visit`) : undefined} />
      const needs = <MenuList title="Needs you" count={t.needs.length || undefined} empty="Nothing waits for you" items={t.needs.map((n) => ({ id: n.id, title: n.title, detail: n.detail, ...KINDS[n.kind], ...(n.critical && { status: { kind: "critical" as const } }), onPress: () => router.push(goTo(n.place)) }))} />
      const day = <DayList visits={t.visits.map((v) => ({ ...v, picture: face(v.face) }))} onOpen={(v) => router.push(`/patient/${t.visits.find((x) => x.id === v.id)!.patient}`)} />
      return (
        <Page inTabs>
          <Head title={t.hello} detail={t.date} aside={!wide && <Pressable role="button" aria-label={`${me.name}, your account`} hitSlop={4} onPress={() => router.navigate("/more")}><PersonSpot name={me.name} hue="amber" picture={face("test", 46)} size={46} /></Pressable>} />
          {wide ? <Columns left={<>{next}{day}</>} right={<>{needs}<Messages /></>} /> : <>{next}{needs}{day}</>}
        </Page>
      )
    }}</Answer>
  )
}
