import * as React from "react"

import { HomeDayScreen, type DayPerson, type DayVisit } from "@/components/opensal/main/home-day"
import { PhoneTabs } from "@/components/opensal/main/home-frame"
import { PEOPLE } from "@/components/opensal/shared/art/people"
import { CalendarIcon, CapsuleIcon, EditIcon, FileIcon, HomeIcon, LabResultIcon, MessageIcon, UserIcon } from "@/components/opensal/shared/icons"
import { UserAddIcon } from "@/components/opensal/shared/main-icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

const NOTHING = () => undefined
const NEW: Record<string, Pick<DayVisit, "alert" | "before">> = {
  "Rowan Sample": { alert: "Potassium 6.2, critical", before: [{ id: "1", tone: "critical", text: "Potassium is 6.2, critical" }, { id: "2", tone: "warning", text: "Her form adds a shellfish allergy" }, { id: "3", tone: "note", text: "She wants to talk about her knee" }] },
  "Maya Placeholder": { alert: "Allergic to sulfa drugs", before: [{ id: "1", tone: "critical", text: "Allergic to sulfa drugs" }, { id: "2", tone: "good", text: "Pressure at home is 128/80" }, { id: "3", tone: "note", text: "Asks if she can stop the tablets" }] },
}
/** Turns a row of your schedule into a visit for the screen. */
function visit(id: string, start: number, minutes: number, name: string, reason: string, state: DayVisit["state"], by: string, face?: keyof typeof PEOPLE): DayVisit {
  const at = `${((Math.floor(start) + 11) % 12) + 1}:${String(Math.round((start % 1) * 60)).padStart(2, "0")}`
  return {
    id, start, minutes, name, reason, state, short: face && name.split(" ")[0], drawing: face && PEOPLE[face],
    lead: state === "now" ? (by === "Dr. Test" ? "With you now, room 2" : `With ${by} now`) : state === "done" ? `Done at ${at}` : `Next with ${by}, ${at}`,
    action: state === "now" ? "Start note" : state === "done" ? "Read the note" : reason.startsWith("Video") ? "Join the call" : "Call in",
    ...(NEW[name] ?? { before: [{ id: "1", tone: "good", text: "No known allergies" }, { id: "2", tone: "note", text: `Reason: ${reason}` }, { id: "3", tone: "quiet", text: "Nothing new since the last visit" }] }),
  }
}
const TEAM: DayPerson[] = [
  { id: "dt", name: "Dr. Test", role: "You", initials: "DT", hue: "blue", visits: [visit("1", 9, 30, "Finn Mockup", "Blood pressure", "done", "Dr. Test", "finn"), visit("2", 9.5, 45, "Rowan Sample", "Diabetes and pressure", "now", "Dr. Test", "rowan"), visit("3", 10.5, 30, "Maya Placeholder", "Video, headaches", "booked", "Dr. Test", "maya"), visit("4", 11.25, 45, "Iris Trial", "First visit", "booked", "Dr. Test", "iris"), visit("5", 13.5, 30, "Esme Fixture", "Results", "booked", "Dr. Test", "esme"), visit("6", 14.25, 45, "Noor Example", "Yearly check", "booked", "Dr. Test", "noor")] },
  { id: "ds", name: "Dr. Sample", role: "Pediatrics", initials: "DS", hue: "violet", visits: [visit("7", 9.25, 30, "Theo Demo", "Vaccines", "now", "Dr. Sample", "theo"), visit("8", 10, 30, "Ben Demo", "Ear pain", "booked", "Dr. Sample", "finn"), visit("9", 11, 45, "Lea Sample", "Growth check", "booked", "Dr. Sample", "iris"), visit("10", 13, 45, "Ada Sample", "Asthma", "booked", "Dr. Sample", "noor"), visit("11", 14.5, 30, "Kai Trial", "Fever", "booked", "Dr. Sample", "theo")] },
  { id: "nd", name: "Nurse Demo", role: "Room 3", initials: "ND", hue: "teal", visits: [visit("12", 9, 30, "Bloods", "4 people", "done", "Nurse Demo"), visit("13", 10.25, 30, "Wound", "Lou Mockup", "booked", "Nurse Demo"), visit("14", 12.75, 30, "Flu jabs", "6 people", "booked", "Nurse Demo"), visit("15", 14, 45, "Foot check", "Finn Mockup", "booked", "Nurse Demo")] },
]

export default function Example() {
  const [open, setOpen] = React.useState("2")
  return (
    <HomeDayScreen
      date="Monday 28 December" title="Good morning, Dr. Test" detail="Six people today. Rowan is in room 2."
      actions={<><Button variant="secondary"><Icon icon={UserAddIcon} size={20} />Add a patient</Button><Button><Icon icon={CalendarIcon} size={20} />Book a visit</Button></>}
      me={{ id: "dt", initials: "DT" }} phone={{ title: "Good morning", detail: "Monday 28 December, 9:41" }}
      tabs={<PhoneTabs items={[{ label: "Home", icon: HomeIcon, href: "#home", current: true }, { label: "Visits", icon: CalendarIcon, href: "#visits" }, { label: "Messages", icon: MessageIcon, href: "#messages" }, { label: "Me", icon: UserIcon, href: "#me" }]} />}
      team={TEAM} day={{ from: 9, to: 15, now: 9.68 }} visit={open} onVisitChange={(v) => setOpen(v.id)}
      needs={[
        { id: "1", icon: LabResultIcon, hue: "rose", title: "Potassium 6.2", detail: "Rowan, today", status: { kind: "critical" }, action: "Review" },
        { id: "2", icon: EditIcon, hue: "blue", title: "Two notes to sign", detail: "From Thursday and Friday", action: "Sign" },
        { id: "3", icon: CapsuleIcon, hue: "teal", title: "Refill, metformin", detail: "Finn Mockup, 6 days left", action: "Check" },
        { id: "4", icon: FileIcon, hue: "violet", title: "Four new intake forms", detail: "One adds an allergy", action: "Read" },
      ]}
      messages={[{ id: "1", name: "Esme Fixture", text: "Can I eat before the test?", when: "9:30", drawing: PEOPLE.esme, hue: "blue" }, { id: "2", name: "Noor Example", text: "I may be ten minutes late", when: "9:12", drawing: PEOPLE.noor, hue: "green" }, { id: "3", name: "Theo’s mum", text: "Thank you for yesterday", when: "8:50", drawing: PEOPLE.theo, hue: "amber" }]}
      unread={3} inboxHref="#inbox"
      soFar={{ done: 2, total: 15, lines: [{ value: 2, label: "in rooms" }, { value: 1, label: "waiting, 6 min" }, { value: 0, label: "no-shows" }], facts: [{ label: "Your next free time", value: "12:00 to 1:30" }, { label: "Last visit ends", value: "3:00" }] }}
      onOpenChart={NOTHING} onAction={NOTHING} onNeed={NOTHING} onShowNeeds={NOTHING}
    />
  )
}
