"use client"

import * as React from "react"

import type { SaveOutcome } from "../../shared/clinical"
import { AlertCircleIcon, ClockIcon } from "../../shared/icons"
import { usePill } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { Status } from "./status"

/** What happened to a save: on the record, waiting for a clinician, a draft, on this device only, or not saved. */
function SaveStatus({ outcome, className, ...props }: React.ComponentProps<"span"> & { outcome: SaveOutcome | "failed" }) {
  if (outcome === "applied") return <Status {...props} kind="normal" className={className}>Saved</Status>
  if (outcome === "pending_review") return <Status {...props} kind="pending" className={className} />
  if (outcome === "draft") return <Status {...props} kind="draft" className={className} />
  const failed = outcome === "failed"
  return <span {...props} data-slot="status" className={cn("inline-flex h-6.5 items-center gap-1.5 rounded-chip border pr-2.25 pl-2 text-[13px]/4.5 font-semibold whitespace-nowrap", usePill() && "rounded-full pr-2.75 pl-2.25", failed ? "border-destructive text-destructive" : "border-input text-status-stale", className)}><Icon icon={failed ? AlertCircleIcon : ClockIcon} size={14} strokeWidth={2} />{failed ? "Not saved" : "Waiting to send"}</span>
}

export { SaveStatus }
