import { Goals } from "@/components/opensal/blocks/goals"

export default function Example() {
  return (
    <Goals
      className="w-full max-w-xl"
      patientName="Rowan"
      goals={[{ id: "g1", text: "Walk with my sister most days", progress: { from: 0, now: 3, to: 5 }, detail: "3 of 5 days last week", due: "By March 2027" }]}
      onAdd={() => ({ outcome: "applied" })}
    />
  )
}
