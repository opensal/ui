import { SafetyPlan } from "@/components/opensal/specialty/safety-plan"

export default function Example() {
  return <SafetyPlan read="Last read 3 Nov" onGoThrough={() => undefined} parts={[{ kind: "signs", title: "Signs it is getting harder", text: "Not answering messages" }, { kind: "helps", title: "Things that help", text: "Walk by the river, calling Ada" }, { kind: "people", title: "People to call", text: "Ada Example, sister. Dr. Test, this clinic" }, { kind: "urgent", title: "If it is urgent", text: "Local emergency number and crisis line" }]} />
}
