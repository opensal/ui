import { PatientFinder } from "@/components/opensal/staff/patient-finder"
import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE } from "@/components/opensal/shared/art/people"
import type { FoundPatient } from "@/components/opensal/shared/staff"

const PATIENTS: FoundPatient[] = [
  { id: "rowan", name: "Rowan Sample", born: "14 Mar 1968", recordNumber: "DEMO-0042", detail: "9:40, Room 2", picture: <Picture picture={PEOPLE.rowan} /> },
  { id: "ada", name: "Ada Example", born: "2 Jul 1981", recordNumber: "DEMO-0051", detail: "10:20, video", hue: "rose", picture: <Picture picture={PEOPLE.maya} /> },
  { id: "ben", name: "Ben Placeholder", born: "9 May 1975", recordNumber: "DEMO-0103", hue: "green", picture: <Picture picture={PEOPLE.finn} /> },
]

export default function Example() {
  return (
    <PatientFinder
      groups={[{ title: "Today", patients: PATIENTS.slice(0, 2) }, { title: "Opened lately", patients: PATIENTS.slice(2) }]}
      // Search on your server, where you know who is asking.
      onSearch={async (words) => PATIENTS.filter((p) => `${p.name} ${p.born} ${p.recordNumber}`.toLowerCase().includes(words.toLowerCase()))}
      onOpen={() => undefined} onNew={() => undefined}
      note="You see the patients of your clinic. Every chart you open is recorded."
    />
  )
}
