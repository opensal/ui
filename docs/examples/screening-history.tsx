import { ScreeningHistory } from "@/components/opensal/specialty/screening-history"

export default function Example() {
  return <ScreeningHistory title="Cervical screening" due={false} next={{ when: "2028", note: "From your clinic’s rules" }} tests={[{ id: "1", when: "2017", result: "Smear, borderline", followUp: true }, { id: "2", when: "2020", result: "Smear, normal" }, { id: "3", when: "2023", result: "HPV test, negative" }]} />
}
