import { Booking } from "@/components/opensal/blocks/booking"

const SLOTS = ["2027-01-05", "2027-01-06"].flatMap((day) => ["09:00", "09:30", "10:00", "14:30"].map((time) => ({ id: `${day}-${time}`, start: `${day}T${time}`, clinician: { id: "test", name: "Dr. Test" }, taken: time === "09:30" })))

export default function Example() {
  return (
    <Booking
      className="w-full"
      services={[{ id: "follow-up", name: "Follow-up", minutes: 30 }, { id: "new", name: "New problem", minutes: 45 }]}
      clinicians={[{ id: "test", name: "Dr. Test" }]}
      loadSlots={() => SLOTS}
      onBook={({ slot }) => ({ id: slot.id })}
      onCancel={() => undefined}
    />
  )
}
