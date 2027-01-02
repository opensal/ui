import { VisitList } from "@/components/opensal/patient/visit-list"
import type { BookedVisit } from "@/components/opensal/shared/patient"

const visits: BookedVisit[] = [
  { id: "1", month: "Jan", day: "11", title: "Follow-up", detail: "Dr. Test, by video", time: "2:10 PM", hue: "teal", status: "Booked", tone: "good" },
  { id: "2", month: "Jan", day: "20", title: "Check-up", detail: "Dr. Sample, Example Clinic", time: "9:00 AM", hue: "blue", status: "Cancelled", tone: "bad" },
]

export default function Example() {
  return <VisitList className="max-w-110" visits={visits} onOpen={() => undefined} />
}
