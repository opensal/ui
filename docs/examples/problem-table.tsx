import { ProblemTable } from "@/components/opensal/specialty/problem-table"

export default function Example() {
  return (
    <ProblemTable
      onAddStep={() => undefined}
      problems={[
        { id: "dm", name: "Type 2 diabetes", since: "Since 2019", value: "7.8", unit: "%", goal: "HbA1c, goal under 7", trend: { values: [8.6, 8.3, 8.1, 7.9, 7.8], labels: ["Dec", "Mar", "Jun", "Sep", "Dec"], goal: [6.4, 7], status: "high" }, medicines: [{ name: "Metformin 500 mg", how: "twice a day" }], plan: ["Repeat HbA1c in 3 months"] },
        { id: "bp", name: "High blood pressure", since: "Since 2017", value: "126/78", unit: "mmHg", goal: "Goal under 130/80", trend: { values: [152, 144, 138, 126], labels: ["Mar", "Jun", "Sep", "Dec"], goal: [118, 130] }, medicines: [], plan: ["Home readings for 2 weeks"] },
      ]}
    />
  )
}
