import { Picture } from "@/components/opensal/main/parts"
import { WaitingRoom } from "@/components/opensal/patient/waiting-room"
import { CLINICIANS } from "@/components/opensal/shared/art/people"

export default function Example() {
  return <WaitingRoom className="max-w-110 rounded-panel" title="Dr. Ben is getting ready" detail="Your visit is at 2:10 PM. You are next. Keep this open." picture={<Picture picture={CLINICIANS.ben} />} ready onJoin={() => undefined} onLeave={() => undefined} />
}
