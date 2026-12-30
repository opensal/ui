// Signing in through a hospital, on a phone or a tablet, with made-up people. The docs take each example from here, from its name to the next one. Open one with opensal://screen/<name>, or /?screen/<name> on the web.
import * as React from "react"
import { View } from "react-native"
import { Path, Svg } from "react-native-svg"
import type { Edges } from "./Apps"
import { ConnectHospital } from "./src/native/signin/connect-hospital"
import { OpenChart } from "./src/native/signin/open-chart"
import { AppAccess } from "./src/native/signin/app-access"
import { SessionEnded } from "./src/native/signin/session-ended"
import { Button } from "./src/native/ui/button"
import { Text } from "./src/native/ui/text"
import { ACCESS, startAddress } from "./src/shared/sign-in"

const NOTHING = () => {}
const SPACE = globalThis as { lastSent?: string; serverDown?: boolean }
const server = (what: string) => { if (SPACE.serverDown) throw new Error("no"); SPACE.lastSent = what }
const LOGO = (size: number) => <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M4 13h3.5l2.5-6 4 10 2.5-4H20" /></Svg>
const APP = { name: "Daybook", mark: LOGO }, CITY = { id: "city", name: "City Hospital", tone: "blue" as const }

// connect-hospital
const PLACES = [
  { ...CITY, town: "Rivertown", connected: true },
  { id: "lakeside", tone: "teal" as const, name: "Lakeside Clinic", town: "Rivertown" },
  { id: "maple", tone: "amber" as const, name: "Maple Street Family Health", town: "Oakfield" },
  { id: "northfield", tone: "green" as const, name: "Northfield Children’s", town: "Northfield" },
  { id: "harbor", tone: "rose" as const, name: "Harbor Heart Center", town: "Oakfield" },
]
function Connect(e: Edges) {
  return <ConnectHospital {...e} app={APP} places={PLACES} onBack={NOTHING} onPick={(place) => server(`picked ${place.id}`)} onMissing={(words) => server(`missing ${words}`)} />
}

// app-access
const SEE = [
  { ...ACCESS.allergies, why: "So it can warn you", on: true },
  { ...ACCESS.medicines, why: "To remind you to take them", on: true },
  { ...ACCESS.labs, why: "To show how they change", on: true },
  { ...ACCESS.problems, why: "To explain your results" },
]
const ADD = [{ ...ACCESS.write, why: "New allergies and medicines" }]
function May(e: Edges) {
  // Open this address of your own server in the phone's browser. It goes on to the hospital's page.
  return <AppAccess {...e} app={APP} place={CITY} see={SEE} add={ADD} canKeep changeIn="Settings" onBack={NOTHING} onContinue={(choice) => server(startAddress(CITY, choice, { see: SEE, add: ADD }))} />
}

// open-chart
const ROWAN = { name: "Rowan Sample", birthDate: "1984-03-14", sex: "Female", recordNumber: "DEMO-0042" }
function Bars({ top = 0 }: Edges) {
  const [soon] = React.useState(() => new Date(Date.now() + 5 * 60000 - 500).toISOString()), all = { patient: ROWAN, allergies: ["Penicillin"], place: "City Hospital", today: "2026-12-28", onClose: () => server("closed") }
  const head = (words: string) => <Text role="heading" className="font-semibold text-muted-foreground">{words}</Text>
  return (
    <View className="flex-1 gap-2.5 bg-background px-3" style={{ paddingTop: top + 7 }}>
      {head("At the top of the chart")}<OpenChart {...all} /><View aria-hidden className="h-23 rounded-3xl border border-border bg-card p-4.5"><View className="h-3 w-[45%] rounded-full bg-border" /><View className="mt-3.5 h-3 w-3/4 rounded-full bg-muted" /></View><View className="h-2" />
      {head("Another patient was opened")}<OpenChart {...all} other={{ name: "Ada Sample", onOpen: () => server("opened"), onStay: () => server("stayed") }} /><View className="h-2" />
      {head("The sign-in is about to end")}<OpenChart {...all} endsAt={soon} onStaySignedIn={() => server("kept")} />
    </View>
  )
}

// session-ended
function Ended({ top = 0, bottom }: Edges) {
  const [open, setOpen] = React.useState(true)
  return (
    <View className="flex-1 gap-4 bg-background px-4" style={{ paddingTop: top + 7 }}>
      <Text role="heading" className="text-xl/6.5 font-semibold">Potassium 6.2</Text><Button onPress={() => setOpen(true)}>End the session</Button>
      <SessionEnded open={open} bottom={bottom} place="City Hospital" minutes={30} unsaved="Your note" onSignIn={() => { server("in"); setOpen(false) }} onLeave={() => { server("out"); setOpen(false) }} />
    </View>
  )
}

export const SIGN_IN: Record<string, (e: Edges) => React.ReactNode> = { connecthospital: Connect, appaccess: May, openchart: Bars, sessionended: Ended }
