import { useRouter } from "expo-router"
import * as React from "react"

import { today } from "@/components/opensal/shared/dates"
import { Schedule } from "@/components/opensal/staff/schedule"
import { connected, source } from "@/data"
import { DAY } from "@/data/sample"
import { useAsk } from "@/lib/use-ask"
import { Answer, face, Page } from "./parts"

/** The first day to show. The made-up records have one day of visits. */
const START = connected ? today() : DAY

/** A day by clinician. A phone shows one at a time, a tablet all of them. */
export function Calendar() {
  const [day, setDay] = React.useState(START), ask = useAsk(() => source.calendar(day), `calendar ${day}`), router = useRouter(), last = React.useRef(ask.data)
  React.useEffect(() => { if (ask.data) last.current = ask.data })
  // A phone in another time zone, or with a wrong clock, starts on the clinic's own day.
  const chosen = React.useRef(false), clinicDay = ask.data?.today; React.useEffect(() => { if (clinicDay && !chosen.current) { chosen.current = true; setDay(clinicDay) } }, [clinicDay])
  // The day before stays while the next one is asked for, without its visits, so nothing jumps.
  const shown = ask.data || ask.failed ? ask : { ...ask, data: last.current && { ...last.current, visits: [], now: undefined } }
  return (
    <Answer ask={shown}>{(d) => (
      <Page inTabs><Schedule date={day} onDateChange={(d) => { chosen.current = true; setDay(d) }} start={d.start} end={d.end} now={d.now} columns={d.columns.map((c) => ({ ...c, picture: face(c.face, 32) }))} visits={d.visits} onOpen={(v) => { const patient = d.visits.find((x) => x.id === v.id)?.patient; if (patient) router.push(`/patient/${patient}`) }} /></Page>
    )}</Answer>
  )
}
