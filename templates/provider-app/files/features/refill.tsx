import { useRouter } from "expo-router"

import { RefillRequest } from "@/components/opensal/staff/refill-request"
import { Button } from "@/components/opensal/ui/button"
import { source } from "@/data"
import { back } from "@/lib/go"
import { useProof } from "@/lib/prove"
import { useAsk } from "@/lib/use-ask"
import { Answer, Head, LOST, Page } from "./parts"

/** A pharmacy asks for more of a medicine. Only a person can answer, and the server asks who it is again. */
export function RefillScreen({ id }: { id: string }) {
  const ask = useAsk(() => source.refill(id), `refill ${id}`), router = useRouter(), { withProof, sheet } = useProof()
  return (
    <Answer ask={ask}>{(r) => <>
      <Page>
        <Head title="Refill request" onBack={() => back(router)} aside={<Button variant="secondary" className="h-11" onPress={() => router.push(`/patient/${r.patient}`)}>Open chart</Button>} />
        <RefillRequest name={r.name} from={r.from} refill={r.refill} checks={r.checks} answered={r.answered}
          onAnswer={async (answer, options) => { try { const said = await withProof(`One more check before you answer for ${r.name}.`, () => source.answerRefill(id, answer, options)); if (said === null) return { error: "Nothing was sent, because the check wasn’t finished." }; ask.again() } catch { return { error: LOST } } }} />
      </Page>{sheet}</>}
    </Answer>
  )
}
