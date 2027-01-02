import { CarePath } from "@/components/opensal/patient/care-path"
import { CalendarIcon, EditIcon, UserIcon } from "@/components/opensal/shared/icons"
import type { PathStep } from "@/components/opensal/shared/patient"

const steps: PathStep[] = [
  { id: "booked", label: "Booked", detail: "Jan 11", icon: CalendarIcon, state: "done" },
  { id: "questions", label: "Questions", detail: "5 minutes", icon: EditIcon, state: "now", onPress: () => undefined },
  { id: "visit", label: "Visit", detail: "Wed, 9:00 AM", icon: UserIcon, state: "later" },
]

export default function Example() {
  return <CarePath className="max-w-110" title="Your path to Wednesday" badge="In 2 days" steps={steps} />
}
