import * as React from "react"
import { SignaturePad, SignedBlock, type Signature, type SignedMark } from "@/components/opensal/clinical/signature"

// Your own server. It answers with the time on its own clock, and keeps what the paper said at that moment.
declare function keepSignature(signature: Signature): Promise<{ at: string; when: string }>

export default function Consent({ signer }: { signer: string }) {
  const [signed, setSigned] = React.useState<{ mark: SignedMark; when: string } | null>(null)
  if (signed) return <SignedBlock mark={signed.mark} when={signed.when} />
  return <SignaturePad signer={signer} onSign={async (signature) => { const { at, when } = await keepSignature(signature); setSigned({ mark: { signer, signature, at }, when }) }} />
}
