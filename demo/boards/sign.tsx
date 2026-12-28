import * as React from "react"
import { SignaturePad, SignedBlock, type Signature } from "../../registry/web/clinical/signature"
import { isSignature } from "../../registry/shared/signature"

const SAVED: Signature = { kind: "typed", name: "Dr. Test", hand: "pen", ink: "blue" }
/** One pad that works, and one whose server says no. */
export function Sign() {
  const [mark, setMark] = React.useState<Signature | null>(null), [log, setLog] = React.useState("")
  return (
    <main className="flex max-w-105 flex-col gap-8 bg-background p-4 text-sm text-foreground">
      <h1 className="text-lg font-semibold">Sign</h1>
      {mark ? <SignedBlock mark={{ signer: "Dr. Test", signature: mark, at: "2026-12-28T15:12:00Z" }} when="Dec 28, 2026, 10:12 AM EST" /> : <SignaturePad signer="Dr. Test" saved={{ signature: SAVED, detail: "Saved by you on Dec 2, 2026" }} onSign={(s) => { setLog(JSON.stringify({ kind: s.kind, ink: s.ink, fine: isSignature(s) })); setMark(s) }} />}
      <SignaturePad signer="Rowan Sample" onSign={() => Promise.reject(new Error("no"))} />
      <output data-testid="log">{log}</output>
    </main>
  )
}
