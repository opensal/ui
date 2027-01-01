import { SampleCard, SampleNote } from "@/components/opensal/ui/sample-data"

const reason = "It isn’t connected yet. With real patients, this part is hidden."

export default function Example() {
  return (
    <div className="flex w-full max-w-120 flex-col gap-4">
      <SampleNote>This page isn’t connected yet. With real patients it is hidden.</SampleNote>
      <SampleCard title="Messages" reason={reason}><p className="flex justify-between gap-3"><span>“Is the new dose right?”</span><span className="text-muted-foreground">Yesterday</span></p></SampleCard>
      <SampleCard title="Money" reason={reason}><p className="flex justify-between gap-3"><span>Left to pay</span><span className="text-muted-foreground">$40.00</span></p></SampleCard>
    </div>
  )
}
