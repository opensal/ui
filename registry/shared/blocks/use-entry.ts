// The behaviour of every "add something" form, shared by the web and React Native.
import * as React from "react"

import type { SaveOptions, SaveOutcome, SaveResult } from "../clinical"

/** `now` shows the message while someone types. Otherwise it waits until they press the button. */
export type Issue = { text: string; now?: boolean }
export type Issues<D> = Partial<Record<keyof D, Issue>>

type EntryOptions<D> = {
  empty: D
  check: (draft: D) => Issues<D>
  save: (draft: D, options: SaveOptions) => SaveResult | Promise<SaveResult>
  /** What was added, for the message: "Latex". */
  nameOf: (draft: D) => string
  defaultOpen?: boolean
}

let count = 0
export const newKey = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${(++count).toString(36)}-${Math.random().toString(36).slice(2)}`

export function useEntry<D extends object>({ empty, check, save, nameOf, defaultOpen = false }: EntryOptions<D>) {
  const [open, setOpen] = React.useState(defaultOpen), [draft, setDraft] = React.useState(empty), [tried, setTried] = React.useState(false), [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null), [sent, setSent] = React.useState<{ name: string; outcome: SaveOutcome } | null>(null)
  // One key for one entry: trying again after a failure sends the same key, and changing the entry makes a new one.
  const key = React.useRef<string | null>(null), running = React.useRef(false), problems = check(draft)
  const problem = (field: keyof D) => { const p = problems[field]; return p && (tried || p.now) ? p.text : undefined }
  const reset = () => { setDraft(empty); setTried(false); setError(null); key.current = null }
  const set = (change: Partial<D>) => { key.current = null; setError(null); setDraft((d) => ({ ...d, ...change })) }
  const submit = async () => {
    if (running.current) return
    if (Object.values(problems).some(Boolean)) return setTried(true)
    running.current = true; setBusy(true); setError(null)
    let result: SaveResult
    try { result = await save(draft, { idempotencyKey: (key.current ??= newKey()) }) } catch { result = { error: "Nothing was saved. Check your connection and try again." } }
    running.current = false; setBusy(false)
    if ("error" in result) return setError(result.error)
    setSent({ name: nameOf(draft), outcome: result.outcome }); reset(); setOpen(false)
  }
  return { open, tried, problems, draft, set, problem, busy, error, sent, submit, start: () => { setSent(null); setOpen(true) }, cancel: () => { reset(); setOpen(false) }, forget: () => setSent(null) }
}
export type Entry<D extends object> = ReturnType<typeof useEntry<D>>
