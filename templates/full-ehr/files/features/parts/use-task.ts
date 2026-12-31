"use client"

import * as React from "react"
import { toast } from "@/components/opensal/ui/toast"
import { whyRefused } from "@/lib/refused"
import { prove } from "../prove/prove"

/** Runs something on the server, and says plainly when it didn't work. True when it did. */
export function useTask() {
  const [busy, setBusy] = React.useState(false)
  const run = async (task: () => Promise<unknown>, done?: string) => {
    setBusy(true)
    try {
      // Signing and changing access may ask who it is first. Then the same thing runs once more.
      try { await task() } catch (e) { if (whyRefused(e) !== "NEEDS_PROOF") throw e; if (!(await prove())) return false; await task() }
      if (done) toast.success(done); return true
    } catch (e) { if (whyRefused(e) === "NOT_ALLOWED") toast.error("You can’t do this", { description: "Ask the owner of your clinic for the right." }); else toast.error("It was not saved", { description: "Nothing changed. Try again." }); return false } finally { setBusy(false) }
  }
  return { busy, run }
}
