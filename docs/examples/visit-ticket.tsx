import { Picture } from "@/components/opensal/main/parts"
import { VisitTicket } from "@/components/opensal/patient/visit-ticket"
import { CLINICIAN } from "@/components/opensal/shared/art/people"
import { Button } from "@/components/opensal/ui/button"

const parts = [{ label: "Visit", value: "Check-up" }, { label: "Where", value: "Example Clinic" }, { label: "For", value: "Rowan Sample" }]

export default function Example() {
  return (
    <VisitTicket className="max-w-110" when="Wed, Jan 20 at 9:00 AM" badge="In 9 days" name="Dr. Test" picture={<Picture picture={CLINICIAN} />} parts={parts}>
      <div className="flex flex-wrap gap-2"><Button size="lg" className="flex-1">Get ready</Button><Button size="lg" variant="secondary" className="flex-1">Directions</Button></div>
    </VisitTicket>
  )
}
