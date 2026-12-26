import { DueList } from "@/components/opensal/specialty/due-list"

export default function Example() {
  return <DueList title="Due now" onAct={() => undefined} first={{ name: "Flu vaccine", reason: "Your clinic gives it before the end of December.", onRecord: () => undefined, onDeclined: () => undefined }} items={[{ id: "eye", name: "Eye exam", detail: "Last one Nov 2025", action: "Refer" }, { id: "colon", name: "Colon cancer screening", detail: "Done 2023, next 2033", done: "Up to date" }]} />
}
