// Sends what a patient filled in, once. Trying again after a failure sends the same key, so nothing is recorded twice.
import * as React from "react"

import { newKey } from "../blocks/use-entry"
import type { SaveOptions, SaveResult } from "../clinical"

export function useSend() {
  const [state, setState] = React.useState<{ error?: string; sent?: boolean }>({}), key = React.useRef<string | null>(null), running = React.useRef(false)
  return {
    ...state,
    /** Call it when an answer changes: what is sent next is something new. */
    changed: () => { key.current = null; setState({}) },
    send: async (work: (options: SaveOptions) => SaveResult | Promise<SaveResult>) => {
      if (running.current) return false
      running.current = true
      let result: SaveResult
      try { result = await work({ idempotencyKey: (key.current ??= newKey()) }) } catch { result = { error: "Check your connection and try again." } }
      running.current = false
      if ("error" in result) { setState({ error: result.error }); return false }
      key.current = null; setState({ sent: true })
      return true
    },
  }
}
