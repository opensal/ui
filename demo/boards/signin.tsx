// The four screens of signing in through a hospital, in the states the design shows.
import * as React from "react"
import Access from "../../docs/examples/app-access"
import Connect from "../../docs/examples/connect-hospital"
import { ConnectHospital } from "../../registry/web/signin/connect-hospital"
import { OpenChart } from "../../registry/web/signin/open-chart"
import { SessionEnded } from "../../registry/web/signin/session-ended"

const q = new URLSearchParams(location.search), ROWAN = { name: "Rowan Sample", birthDate: "1984-03-14", sex: "Female", recordNumber: "DEMO-0042" }
const note = (what: string) => { (globalThis as { said?: string[] }).said = [...((globalThis as { said?: string[] }).said ?? []), what]; if (q.has("fail")) throw new Error("no") }
const Shapes = () => <div aria-hidden="true" className="grid gap-3.5 md:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-23 rounded-3xl border border-border bg-card p-4.5"><div className="h-3 w-[45%] rounded-full bg-border" /><div className="mt-3.5 h-3 w-3/4 rounded-full bg-muted" /></div>)}</div>
const Head = ({ children }: { children: string }) => <h2 className="text-base/5.5 font-semibold text-muted-foreground">{children}</h2>

function Bars() {
  const [soon] = React.useState(() => new Date(Date.now() + 5 * 60000 - 500).toISOString()), all = { patient: ROWAN, allergies: ["Penicillin"], place: "City Hospital", today: "2026-12-28", onClose: () => note("closed") }
  return <main className="flex min-h-svh flex-col gap-3.5 bg-background p-3 md:p-8"><Head>Always at the top of the chart</Head><OpenChart {...all} /><Shapes /><div className="h-3.5" /><Head>The record system has moved on to somebody else</Head><OpenChart {...all} other={{ name: "Ada Sample", onOpen: () => note("opened"), onStay: () => note("stayed") }} /><div className="h-3.5" /><Head>The sign-in is about to end</Head><OpenChart {...all} endsAt={soon} onStaySignedIn={() => note("kept")} /></main>
}
function Edges() {
  const [end] = React.useState(() => new Date(Date.now() + 1200).toISOString()), [over, setOver] = React.useState(0), all = { place: "City Hospital", today: "2026-12-28" }
  return <main className="flex flex-col gap-3 bg-background p-3"><OpenChart {...all} patient={{ name: "Bartholomew Longname-Placeholder" }} /><OpenChart {...all} patient={{ ...ROWAN, sex: undefined }} allergies={[]} /><OpenChart {...all} patient={ROWAN} allergies={["Penicillin", "Latex", "Peanuts", "Bee stings"]} endsAt={end} onEnded={() => setOver((n) => n + 1)} /><output data-testid="over">{over}</output></main>
}
const FAR = [{ id: "far", name: "Farside Hospital", town: "Elsewhere" }]
function Search() {
  return <ConnectHospital app={{ name: "Daybook" }} places={[]} onMissing={(w) => note(`missing ${w}`)} onPick={async (p) => { await new Promise((d) => setTimeout(d, 60)); note(`picked ${p.id}`) }} onSearch={async (w) => { note(`asked ${w}`); await new Promise((d) => setTimeout(d, w === "far" ? 400 : 20)); return w === "far" ? FAR : w.startsWith("farside") ? [{ ...FAR[0], id: "new" }] : [] }} />
}
function Ended() {
  const [open, setOpen] = React.useState(true)
  return <main className="p-8"><h1>Potassium 6.2</h1><input className="h-11" aria-label="Note" defaultValue="What I wrote" /><SessionEnded open={open} place="City Hospital" minutes={30} unsaved={q.has("bare") ? undefined : "Your note"} onSignIn={() => { note("in"); setOpen(false) }} onLeave={() => { note("out"); setOpen(false) }} /></main>
}
export const SIGNIN = { "signin-connect": Connect, "signin-may": Access, "signin-bar": Bars, "signin-edges": Edges, "signin-search": Search, "signin-end": Ended }
