import * as React from "react"

import { HomeFloorScreen, type FloorPerson, type FloorRoom } from "@/components/opensal/main/home-floor"
import { PhoneTabs } from "@/components/opensal/main/home-frame"
import { PEOPLE } from "@/components/opensal/shared/art/people"
import { CalendarIcon, CheckIcon, HomeIcon, MessageIcon, PlusIcon, UserIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

const NOTHING = () => undefined

export default function Example() {
  const [rooms, setRooms] = React.useState<FloorRoom[]>([
    { id: "1", name: "Room 1", person: { id: "ben", name: "Ben Demo", for: "Dr. Sample", minutes: 12, drawing: PEOPLE.finn } },
    { id: "2", name: "Room 2", person: { id: "rowan", name: "Rowan Sample", for: "Dr. Test", minutes: 19, drawing: PEOPLE.rowan } },
    { id: "3", name: "Room 3", person: { id: "lou", name: "Lou Mockup", for: "Nurse Demo", minutes: 4, drawing: PEOPLE.esme } },
    { id: "4", name: "Room 4" }, { id: "5", name: "Room 5" },
  ])
  const [waiting, setWaiting] = React.useState<FloorPerson[]>([
    { id: "maya", name: "Maya Placeholder", for: "Dr. Test", minutes: 14, drawing: PEOPLE.maya }, { id: "iris", name: "Iris Trial", for: "Dr. Test", minutes: 9, drawing: PEOPLE.iris },
    { id: "theo", name: "Theo Demo and mum", for: "Dr. Sample", minutes: 6, drawing: PEOPLE.theo }, { id: "noor", name: "Noor Example", for: "Nurse Demo", minutes: 2, drawing: PEOPLE.noor },
  ])
  return (
    <HomeFloorScreen
      title="Monday morning" detail="Five rooms, three people working, 15 visits booked"
      actions={<><Button variant="secondary"><Icon icon={PlusIcon} size={20} />Walk-in</Button><Button><Icon icon={CheckIcon} size={20} />Check someone in</Button></>}
      tabs={<PhoneTabs items={[{ label: "Home", icon: HomeIcon, href: "#home", current: true }, { label: "Visits", icon: CalendarIcon, href: "#visits" }, { label: "Messages", icon: MessageIcon, href: "#messages" }, { label: "Me", icon: UserIcon, href: "#me" }]} />}
      rooms={rooms} waiting={waiting}
      onBring={(person, room) => { setRooms((all) => all.map((r) => (r.id === room.id ? { ...r, person: { ...person, minutes: 0 } } : r))); setWaiting((all) => all.filter((p) => p.id !== person.id)) }}
      lab={{ name: "Lab", detail: "2 having blood taken", shortDetail: "2 people", note: "About 5 minutes", drawings: [PEOPLE.esme, PEOPLE.finn] }}
      arriving={[{ id: "1", when: "10:00", name: "Lea Sample", reason: "Growth check", forms: "in" }, { id: "2", when: "10:15", name: "Esme Fixture", reason: "Results", forms: "missing" }, { id: "3", when: "10:30", name: "Kai Trial", reason: "Fever, with dad", forms: "in" }, { id: "4", when: "10:45", name: "Ada Sample", reason: "Asthma", forms: "in" }]}
      staff={[{ id: "1", name: "Dr. Test", where: "Room 2, until about 10:00", initials: "DT", hue: "blue" }, { id: "2", name: "Dr. Sample", where: "Room 1, free at 10:05", initials: "DS", hue: "violet" }, { id: "3", name: "Nurse Demo", where: "Room 3", initials: "ND", hue: "teal" }]}
      onCheckIn={NOTHING}
    />
  )
}
