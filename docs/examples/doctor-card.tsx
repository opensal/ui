import { Picture } from "@/components/opensal/main/parts"
import { DoctorCard } from "@/components/opensal/patient/doctor-card"
import { CLINICIAN } from "@/components/opensal/shared/art/people"

export default function Example() {
  return <DoctorCard className="max-w-110" name="Dr. Test" picture={<Picture picture={CLINICIAN} />} detail="Family medicine, 0.8 mi" when="Free today" times={["15:00", "15:40", "16:20"]} onOpen={() => undefined} onTime={() => undefined} />
}
