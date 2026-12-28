import * as React from "react"
import { SignaturePad, SignedBlock, type Signature } from "@/components/opensal/clinical/signature"
import { Button } from "@/components/opensal/ui/button"

export default function Example() {
  const [signature, setSignature] = React.useState<Signature | null>(null)
  if (signature) return <SignedBlock className="w-full max-w-sm" mark={{ signer: "Rowan Sample", signature, at: "2026-12-28T14:43:00Z" }} when="Dec 28, 2026, 9:43 AM EST" actions={<Button variant="secondary" onClick={() => setSignature(null)}>Start again</Button>} />
  return <SignaturePad className="w-full max-w-sm" signer="Rowan Sample" onSign={setSignature} />
}
