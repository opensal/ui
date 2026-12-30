import * as React from "react"
import { Status } from "@/components/opensal/clinical/status"
import { Button } from "@/components/opensal/ui/button"
import { Card, CardTitle } from "@/components/opensal/ui/card"

interface RefillProps {
  medicine: string
  left: string
  onApprove: () => Promise<void>
}

/** Only a person can approve. An AI agent can never press that button. */
export function RefillRequest({ medicine, left, onApprove }: RefillProps) {
  const [state, setState] = React.useState<"asked" | "saving" | "sent" | "failed">("asked")
  async function approve() {
    setState("saving")
    try {
      await onApprove()
      setState("sent")
    } catch {
      setState("failed")
    }
  }
  return (
    <Card className="w-full max-w-90">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle>Refill request</CardTitle>
        {state === "sent" ? <Status kind="normal">Sent</Status> : <Status kind="pending" />}
      </div>
      <p>
        <b className="font-semibold">{medicine}</b>
        <br />
        <span className="text-muted-foreground">{left}</span>
      </p>
      {state === "failed" && <p role="alert" className="text-destructive">Not sent. Try again.</p>}
      {state !== "sent" && (
        <Button personOnly disabled={state === "saving"} onClick={approve}>Approve and send</Button>
      )}
    </Card>
  )
}
