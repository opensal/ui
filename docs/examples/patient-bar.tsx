import { PatientBar } from "@/components/opensal/staff/patient-bar"
import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE } from "@/components/opensal/shared/art/people"

export default function Example() {
  return <PatientBar name="Rowan Sample" age="58 years" recordNumber="DEMO-0042" allergies={["penicillin"]} picture={<Picture picture={PEOPLE.rowan} />} onBack={() => undefined} onCall={() => undefined} onMessage={() => undefined} onStart={() => undefined} />
}
