import { Status } from "@/components/opensal/clinical/status"

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Status kind="normal" />
      <Status kind="high" />
      <Status kind="low" />
      <Status kind="critical" />
      <Status kind="pending" />
      <Status kind="draft" />
      <Status kind="stale">Stale, 3 h old</Status>
    </div>
  )
}
