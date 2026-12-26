import { Milestones } from "@/components/opensal/specialty/milestones"

export default function Example() {
  // Made-up rows. Use the list your clinic screens with.
  return <Milestones title="Milestones at 4 years" onGoThrough={() => undefined} milestones={[{ id: "1", text: "Talks in full sentences", area: "Language", answer: "yes" }, { id: "2", text: "Draws a person with a head and legs", area: "Thinking", answer: "not_yet" }, { id: "3", text: "Holds a crayon like a pencil", area: "Movement", answer: null }]} />
}
