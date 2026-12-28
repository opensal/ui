"use client"

import * as React from "react"

import { Status } from "@/components/opensal/clinical/status"
import { Button } from "@/components/opensal/ui/button"
import { toCents, plain } from "@/data/money"
import type { Connection, Place, Priced, SettingsChange, Snippet } from "@/data/settings"
import type { DayHours } from "@/data/team"
import { MoneyPanel } from "../billing/panels"
import { useClinic } from "../parts/clinic"
import { Note, Picker, TextArea, TextBox, Toggle, Two, useAnswers, Warning } from "../parts/form"
import { Hours } from "../parts/hours"
import { CheckIcon, InfoIcon } from "../parts/icons"
import { Facts } from "../parts/page"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { changePassword, changeSettings, testConnection } from "./actions"

type Close = { onClose: () => void }
const save = (c: SettingsChange) => () => changeSettings(c)
export function Password({ who, onClose }: Close & { who: string }) {
  const a = useAnswers({ now: "", next: "", again: "" }), [wrong, setWrong] = React.useState(false), stay = React.useRef(false), short = a.v.next.length > 0 && a.v.next.length < 12, other = a.v.again.length > 0 && a.v.again !== a.v.next
  return <MoneyPanel title="Change your password" detail={who} label="Change" off={!a.v.now || a.v.next.length < 12 || a.v.again !== a.v.next} onClose={() => { if (stay.current) stay.current = false; else onClose() }} run={async () => { const ok = await changePassword(a.v.now, a.v.next); setWrong(!ok); stay.current = !ok }}><TextBox label="Current password" type="password" autoComplete="current-password" secret {...a.text("now")} error={wrong ? "That isn’t your current password" : undefined} /><TextBox label="New password" type="password" autoComplete="new-password" secret {...a.text("next")} hint="At least 12 characters" error={short ? "At least 12 characters" : undefined} /><TextBox label="New password again" type="password" autoComplete="new-password" secret {...a.text("again")} error={other ? "The two are not the same" : undefined} /><Note icon={InfoIcon}>Your other devices are signed out.</Note></MoneyPanel>
}
export function PlacePanel({ place, kind, onClose }: Close & { place: Place | null; kind: Place["kind"] }) {
  const a = useAnswers({ name: place?.name ?? "", kind: (place?.kind ?? kind) as string, detail: place?.detail ?? "" }), room = kind !== "Location"
  return <MoneyPanel title={room ? "Room" : "Location"} label="Save" agent={`Save this ${room ? "room" : "location"}`} off={!a.v.name.trim()} said="Saved" run={save({ do: "place", id: place?.id ?? null, name: a.v.name, kind: a.v.kind as Place["kind"], detail: a.v.detail })} onClose={onClose}><Two><TextBox label="Name" {...a.text("name")} />{room && <Picker label="Kind" {...a.text("kind")} options={["Exam room", "Procedure room", "Video room"]} />}</Two><TextBox label="Notes" {...a.text("detail")} placeholder={room ? "Equipment, who uses it" : "Rooms, and when it is open"} /></MoneyPanel>
}
export function ServicePanel({ service: s, onClose }: Close & { service: Priced | null }) {
  const a = useAnswers({ name: s?.name ?? "", code: s?.code ?? "", price: s ? plain(s.price) : "", minutes: s ? String(s.minutes) : "20", online: s?.online ?? false }), price = toCents(a.v.price), minutes = Number(a.v.minutes), bad = !Number.isInteger(minutes) || minutes < 5 || minutes > 480
  return <MoneyPanel title="Service" label="Save" off={!a.v.name.trim() || price === null || bad} said="Service saved" run={save({ do: "service", service: { id: s?.id ?? null, name: a.v.name, code: a.v.code, price: price ?? 0, minutes, online: a.v.online } })} onClose={onClose}><Two><TextBox label="Name" {...a.text("name")} /><TextBox label="Code" {...a.text("code")} /><TextBox label="Price" {...a.text("price")} inputMode="decimal" error={a.v.price && price === null ? "Type an amount, such as 185.00" : undefined} /><TextBox label="Length in minutes" {...a.text("minutes")} inputMode="numeric" error={bad ? "From 5 to 480" : undefined} /></Two><Toggle label="Patients can book it online" {...a.on("online")} /><Note icon={InfoIcon}>A new price counts for new invoices. Sent ones stay as they are.</Note></MoneyPanel>
}
export function HoursPanel({ hours, onClose }: Close & { hours: DayHours[] }) {
  const [week, setWeek] = React.useState(hours), bad = week.find((h) => h.open && !(/^(1[0-2]|[1-9]):[0-5]\d [AP]M$/.test(h.from) && /^(1[0-2]|[1-9]):[0-5]\d [AP]M$/.test(h.to)))
  return <MoneyPanel title="Opening hours" detail={useClinic().places[0]?.name} label="Save" agent="Change the opening hours" off={!!bad} said="Hours saved" run={save({ do: "hours", hours: week })} onClose={onClose}><Hours value={week} onChange={setWeek} />{bad && <Warning>Write the times of {bad.day} like 8:30 AM.</Warning>}</MoneyPanel>
}
const WORDS = { templates: ["Note template", "What it starts with"], phrases: ["Short phrase", "The words it puts in"], sets: ["Order set", "What is in it"] } as const
export function SnippetPanel({ list, item, onClose }: Close & { list: keyof typeof WORDS; item: Snippet | null }) {
  const a = useAnswers({ name: item?.name ?? (list === "phrases" ? "." : ""), text: item?.text ?? "" }), task = useTask(), [title, label] = WORDS[list], bad = list === "phrases" && !/^\.[a-z0-9]+$/i.test(a.v.name)
  return <MoneyPanel title={title} label="Save" agent={`Save this ${title.toLowerCase()}`} off={!a.v.name.trim() || !a.v.text.trim() || bad} said="Saved" run={save({ do: "snippet", list, id: item?.id ?? null, name: a.v.name, text: a.v.text })} onClose={onClose} extra={item ? <Button variant="destructive" disabled={task.busy} agentConfirm={`Delete ${item.name}`} onClick={async () => { if (await task.run(save({ do: "no-snippet", list, id: item.id }), "Deleted")) onClose() }}>Delete</Button> : undefined}><TextBox label="Name" {...a.text("name")} hint={list === "phrases" ? "Starts with a dot, and has no spaces" : undefined} /><TextArea label={label} {...a.text("text")} maxLength={5000} tall="min-h-32" /></MoneyPanel>
}
export function ConnectionPanel({ connection: c, onClose }: Close & { connection: Connection }) {
  const task = useTask(), [answer, setAnswer] = React.useState<{ ok: boolean; said: string } | null>(null)
  return <SidePanel open onClose={onClose} title={c.name} detail={c.detail} footer={<><Button variant="secondary" onClick={onClose}>Close</Button><Button disabled={task.busy} onClick={() => task.run(async () => setAnswer(await testConnection(c.id)))}>{task.busy ? "Testing" : "Test it"}</Button></>}><Facts items={[{ label: "Status", value: c.state === "on" ? <Status kind="normal">Connected</Status> : c.state === "test" ? <Status kind="pending">Test</Status> : <Status kind="high">Not connected</Status> }, { label: "Last used", value: c.used }, { label: "Sends", value: c.sends }, { label: "Receives", value: c.receives }]} />{answer && <div role="status">{answer.ok ? <Note hue="green" icon={CheckIcon}>{answer.said}</Note> : <Warning>{answer.said}</Warning>}</div>}{c.state !== "on" && <Note hue="amber" icon={InfoIcon}><b className="font-semibold">{c.state === "test" ? "This is a test. It reaches nobody." : "Nothing is connected."}</b> {c.setup ? `To connect it for real, put ${c.setup} in .env.local on your server.` : "To connect it for real, add your own service in data/connections.ts."}</Note>}<p className="text-[13px]/4.5 text-muted-foreground">Keys stay on the server. This screen never shows them.</p></SidePanel>
}
