"use client"

import * as React from "react"
import { toast } from "@/components/opensal/ui/toast"

/** Runs something on the server, and says plainly when it didn't work. True when it did. */
export function useTask() {
  const [busy, setBusy] = React.useState(false)
  const run = async (task: () => Promise<unknown>, done?: string) => {
    setBusy(true)
    try { await task(); if (done) toast.success(done); return true } catch { toast.error("It was not saved", { description: "Nothing changed. Try again." }); return false } finally { setBusy(false) }
  }
  return { busy, run }
}
