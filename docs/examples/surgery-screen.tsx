import { SurgeryScreen } from "@/components/opensal/screens/surgery"
import { PrinterIcon } from "@/components/opensal/shared/icons"
import { BellyMap } from "@/components/opensal/specialty/operation"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

export default function Example() {
  return (
    <SurgeryScreen
      name="Dev Testcase"
      details={<>Male, 52 years, born 3 Feb 1974. Record <span className="font-mono whitespace-nowrap">DEMO-0162</span>. Operation today at 9:30 AM</>}
      actions={<Button variant="secondary"><Icon icon={PrinterIcon} />Print wristband</Button>}
      onSend={() => undefined}
      steps={["Booked", "Pre-op visit", "Day of surgery", "Operation", "Recovery", "Follow-up"]}
      step={2}
      facts={[{ value: "Penicillin allergy", note: "confirmed" }, { value: "82 kg" }, { label: "Risk", value: "ASA 2" }]}
      day={{
        now: "08:18", note: "Room 2 is on time",
        stages: [{ name: "Arrive", from: "07:00", to: "07:45", state: "done" }, { name: "Get ready", from: "07:45", to: "08:53", state: "now" }, { name: "Anesthesia", from: "08:53", to: "09:30" }, { name: "Operation", from: "09:30", to: "10:45", state: "operation" }, { name: "Recovery room", from: "10:45", to: "12:15" }, { name: "Ward", from: "12:15", to: "15:00" }, { name: "Home", from: "15:00", to: "16:00" }],
      }}
      checklist={{
        onCheck: () => undefined,
        phases: [
          { id: "before", label: "Before", items: [
            { id: "c1", text: "Name, date of birth and wristband match", detail: "R. Nurse, 7:12 AM", state: "done" }, { id: "c2", text: "Consent form signed by the patient", detail: "Signed 11 Dec, confirmed today", state: "done" },
            { id: "c3", text: "Side and site marked by the surgeon", detail: "Not a sided operation. Marked anyway", state: "done" }, { id: "c4", text: "Allergies read out loud", detail: "Penicillin", state: "done" },
            { id: "c5", text: "Nothing to eat since midnight", detail: "Water until 6 AM", state: "done" }, { id: "c6", text: "Blood thinner stopped", detail: "Apixaban, last taken yesterday at 8 PM", state: "stopped", status: "Needs a decision" },
            { id: "c7", text: "Blood group and antibodies", detail: "Sample sent 7:40 AM", state: "waiting", status: "Waiting for lab" }, { id: "c8", text: "Jewelry, dentures and contact lenses out", state: "todo" },
          ] },
          { id: "time-out", label: "Time out", items: [{ id: "t1", text: "Everyone says their name and role", state: "todo" }, { id: "t2", text: "Patient, operation and site said out loud", state: "todo" }] },
          { id: "sign-out", label: "Sign out", items: [{ id: "s1", text: "Instruments and swabs counted", state: "todo" }, { id: "s2", text: "Samples labeled", state: "todo" }] },
        ],
      }}
      decision={{ title: "Surgeon to decide", by: "Before 9 AM", call: "Dr. Test", onCall: () => undefined, onRecord: () => undefined, children: <>He took apixaban <b className="font-semibold">12 hours ago</b>. Your clinic’s rule for this operation is <b className="font-semibold">48 hours</b>. The operation can’t start until the surgeon or anesthesia answers.</> }}
      operation={{
        title: "Gallbladder removal, keyhole",
        picture: <BellyMap where="one at the navel and three under the right ribs" cuts={[{ x: 92, y: 144, length: 12, label: [118, 144] }, { x: 94, y: 84, length: 8, label: [116, 84] }, { x: 70, y: 98, length: 8, label: [84, 112] }, { x: 54, y: 118, length: 8, label: [68, 134] }]} />,
        facts: [{ label: "Surgeon", value: "Dr. Test" }, { label: "Anesthesia", value: "Dr. Sample, general" }, { label: "Position", value: "On the back, head up" }, { label: "Expected", value: "75 minutes" }, { label: "Blood ready", value: "None ordered" }],
      }}
    />
  )
}
