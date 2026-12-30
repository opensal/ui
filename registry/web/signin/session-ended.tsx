"use client"

import { LockIcon, NoteIcon } from "../../shared/icons"
import { ENDED, useEnded, type EndedOptions, type EndedReason } from "../../shared/sign-in"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog"
import { Icon } from "../ui/icon"
import { Tile } from "./parts"

type SessionEndedProps = EndedOptions & {
  open: boolean
  /** Where they were signed in: "City Hospital". */
  place: string
  reason?: EndedReason
  /** How long nobody did anything, for "idle". */
  minutes?: number
  /** What is still on the page and not saved: "Your note". Only say so when it is. */
  unsaved?: string
  className?: string
}

/** Covers the whole page, so nothing about a patient stays in sight. It can't be waved away: they sign in again, or leave. */
function SessionEnded({ open, place, reason = "idle", minutes, unsaved, onSignIn, onLeave, className }: SessionEndedProps) {
  const e = useEnded({ onSignIn, onLeave })
  if (!open) return null
  return (
    <>
      <div aria-hidden="true" data-slot="cover" className="fixed inset-0 z-50 grid auto-rows-[150px] content-start gap-4 overflow-hidden bg-background p-8 sm:auto-rows-[248px] lg:grid-cols-3">{Array.from({ length: 9 }, (_, i) => <div key={i} className="rounded-[26px] bg-muted" />)}</div>
      <Dialog open onOpenChange={() => { /* Only the two buttons close it. */ }}>
        <DialogContent className={cn("gap-4 rounded-[32px] border-0 px-5 pt-8 pb-[max(20px,env(safe-area-inset-bottom))] text-base/5.5 shadow-none max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:mx-0 max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none sm:max-w-120 sm:gap-6 sm:rounded-[36px] sm:px-8 sm:pt-9 sm:pb-6", className)}>
          <Tile tone="blue" size={72} className="self-center"><Icon icon={LockIcon} size={30} /></Tile>
          <div className="flex flex-col gap-2 text-center"><DialogTitle className="text-2xl/7.5 tracking-[-0.7px] text-pretty sm:text-[28px]/8.5">{`You’re signed out of ${place}`}</DialogTitle><DialogDescription className="text-base/5.5">{ENDED[reason](minutes)}</DialogDescription></div>
          {unsaved && <div role="note" className="flex items-center gap-3 rounded-[22px] bg-green-surface px-4 py-3.5"><Icon icon={NoteIcon} size={22} className="text-green-foreground" /><span className="min-w-0"><b className="font-semibold">{`${unsaved} is still here.`}</b> Sign in again to save it.</span></div>}
          {e.error && <Alert variant="destructive">{e.error}</Alert>}
          <div className="flex flex-col gap-2"><Button size="lg" disabled={e.busy === "out"} onClick={e.signIn}>Sign in again</Button><Button size="lg" variant="ghost" personOnly disabled={!!e.busy} onClick={e.leave}>{unsaved ? "Leave without saving" : "Leave"}</Button></div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export { SessionEnded, type SessionEndedProps }
