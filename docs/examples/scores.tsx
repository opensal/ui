import { AnswerList, GAD7, PHQ9, ScoreTrend } from "@/components/opensal/specialty/scores"

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-5">
      <ScoreTrend dates={["3 Nov", "17 Nov", "1 Dec", "Today"]} series={[{ form: PHQ9, scores: [16, 13, null, 11] }, { form: GAD7, scores: [12, 10, 9, 8] }]} medicines={[{ name: "Sertraline 50 mg", from: 1 }]} />
      <AnswerList form={PHQ9} answers={[1, 2, 2, 2, 1, 1, 1, 0, 1]} onRecordAsked={() => undefined} />
    </div>
  )
}
