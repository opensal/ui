import { Intake } from "@/components/opensal/blocks/intake"

export default function Example() {
  return <Intake className="w-full max-w-xl" defaultAnswers={{ phone: "555 0142" }} onSubmit={() => ({ outcome: "pending_review" })} />
}
