"use client"

import { useConfirm, type ConfirmOptions } from "../../shared/staff-sign-in"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog"
import { CodeInput } from "./code-input"

type ConfirmIdentityProps = ConfirmOptions & {
  open: boolean
  onClose: () => void
  /** What they are about to do: "Sign the note". */
  what: string
  /** How long it counts, when it does: "You won’t be asked again for 10 minutes." */
  note?: string
  className?: string
}

/** Asks for a passkey or six numbers once more, right before signing, prescribing or changing who may do what. Nothing happens unless it was right. */
function ConfirmIdentity({ open, onClose, what, note, onCode, onPasskey, onConfirmed, className }: ConfirmIdentityProps) {
  return <Dialog open={open} onOpenChange={(to: boolean) => { if (!to) onClose() }}><DialogContent className={cn("gap-4.5 rounded-panel p-5 text-base/5.5 max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:mx-0 max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none max-sm:pb-[max(20px,env(safe-area-inset-bottom))] sm:max-w-105 sm:p-6", className)}>{open && <Ask {...{ what, note, onCode, onPasskey, onConfirmed, onClose }} />}</DialogContent></Dialog>
}
function Ask({ what, note, onClose, ...options }: Omit<ConfirmIdentityProps, "open" | "className">) {
  const c = useConfirm(options)
  return (
    <form method="post" className="flex flex-col gap-4.5" onSubmit={(e) => { e.preventDefault(); c.withCode?.() }}>
      <div className="flex flex-col gap-1"><DialogTitle className="text-[22px]/7 tracking-[-0.4px]">Is it you?</DialogTitle><DialogDescription className="text-base/5.5">{what}</DialogDescription></div>
      {c.withPasskey && <Button size="lg" personOnly variant={c.withCode ? "secondary" : "default"} className="w-full" disabled={c.busy} onClick={c.withPasskey}>Use my passkey</Button>}
      {c.withCode && <div className="flex flex-col gap-2.5"><p>{c.withPasskey ? "Or type" : "Type"} the 6 numbers from your sign-in app.</p><CodeInput value={c.code} onChange={c.setCode} invalid={!!c.wrong} disabled={c.busy} /></div>}
      {c.wrong && <Alert variant="destructive">{c.wrong}</Alert>}{note && <p className="text-sm text-muted-foreground">{note}</p>}
      <div className="flex gap-2.5 *:flex-1"><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button>{c.withCode && <Button type="submit" size="lg" personOnly disabled={c.busy}>Confirm</Button>}</div>
    </form>
  )
}

export { ConfirmIdentity, type ConfirmIdentityProps }
