import { Alert } from "@/components/opensal/ui/alert"

export default function Example() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Alert title="Sent for review.">A clinician decides whether this allergy joins the record.</Alert>
      <Alert variant="destructive" title="Note not saved.">You are offline. Your text is still here.</Alert>
    </div>
  )
}
