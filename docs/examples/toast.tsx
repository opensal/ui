import { Button } from "@/components/opensal/ui/button"
import { Toaster, toast } from "@/components/opensal/ui/toast"

export default function Example() {
  return (
    <>
      <Button variant="secondary" onClick={() => toast.success("Draft saved", { description: "A clinician still has to sign it" })}>Save draft</Button>
      <Toaster />
    </>
  )
}
