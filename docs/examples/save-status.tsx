import { SaveStatus } from "@/components/opensal/clinical/save-status"

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-2.5">
      <SaveStatus outcome="applied" />
      <SaveStatus outcome="pending_review" />
      <SaveStatus outcome="draft" />
      <SaveStatus outcome="queued" />
      <SaveStatus outcome="failed" />
    </div>
  )
}
