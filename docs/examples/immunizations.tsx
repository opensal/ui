import { Immunizations } from "@/components/opensal/blocks/immunizations"

export default function Example() {
  return (
    <Immunizations
      className="w-full"
      today="2026-12-24"
      vaccines={[{ text: "Flu, 2026 to 2027" }, { text: "Shingles" }]}
      records={[
        { id: "i1", vaccine: { text: "Pneumonia" }, status: "given", date: "2026-02-03", lot: "PN0457", arm: "right" },
        { id: "i2", vaccine: { text: "Shingles, first dose" }, status: "pending", date: "June 2026", place: "Example Pharmacy" },
      ]}
      onAdd={() => ({ outcome: "applied" })}
    />
  )
}
