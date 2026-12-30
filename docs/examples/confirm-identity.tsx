import * as React from "react"
import { ConfirmIdentity } from "@/components/opensal/signin/confirm-identity"
import { Button } from "@/components/opensal/ui/button"

export default function Example() {
  const [asking, setAsking] = React.useState(false), [signed, setSigned] = React.useState(false)
  return (
    <>
      <Button personOnly disabled={signed} onClick={() => setAsking(true)}>{signed ? "Note signed" : "Sign the note"}</Button>
      <ConfirmIdentity open={asking} onClose={() => setAsking(false)} what="One more check before you sign the note." note="You won’t be asked again for 10 minutes." onPasskey={() => {}} onCode={(code) => (code === "000000" ? "Those numbers aren’t right. Use the newest ones." : undefined)} onConfirmed={() => { setAsking(false); setSigned(true) }} />
    </>
  )
}
