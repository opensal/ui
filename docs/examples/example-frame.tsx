import { Status } from "@/components/opensal/clinical/status"
import { ExampleFrame } from "@/components/opensal/site/example-frame"

export default function Example() {
  return (
    <ExampleFrame title="Statuses" className="w-full max-w-2xl">
      <div className="flex flex-wrap gap-2"><Status kind="critical" /><Status kind="high" /><Status kind="low" /><Status kind="normal" /></div>
    </ExampleFrame>
  )
}
