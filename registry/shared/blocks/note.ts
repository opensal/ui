// How the note draft behaves, shared by the web and React Native. It can never sign a note.
import * as React from "react"

import type { SaveOptions, SaveResult } from "../clinical"
import type { Clinician } from "./booking"
import { newKey } from "./use-entry"

export interface NoteSection { id: string; label: string }
export type NoteText = Record<string, string>
export interface NoteTemplate { id: string; name: string; text: NoteText }
/** Text a model wrote. It stays out of the note until a person adds it, and stays marked until a person has checked it. */
export interface NoteSuggestion { id: string; section: string; text: string; /** "From the visit recording, 9:04 AM." */ source: string }
export interface NoteOptions {
  sections: NoteSection[]
  defaultText?: NoteText
  templates?: NoteTemplate[]
  defaultTemplate?: string
  suggestion?: NoteSuggestion | null
  /** "Saved 9:20 AM" */
  defaultSaved?: string
  onSave: (text: NoteText, options: SaveOptions) => SaveResult | Promise<SaveResult>
  onSend: (text: NoteText, clinician: Clinician, options: SaveOptions) => SaveResult | Promise<SaveResult>
  onTakeBack?: () => { error: string } | void | Promise<{ error: string } | void>
}

export function useNote({ sections, defaultText = {}, templates = [], defaultTemplate, suggestion, defaultSaved = "Not saved yet", onSave, onSend, onTakeBack }: NoteOptions) {
  const [text, setText] = React.useState<NoteText>(defaultText), [template, setTemplate] = React.useState(defaultTemplate ?? templates[0]?.id), [saved, setSaved] = React.useState(defaultSaved), [unchecked, setUnchecked] = React.useState<string[]>([]), [used, setUsed] = React.useState<string[]>([])
  const [signer, setSigner] = React.useState<Clinician | null>(null), [sent, setSent] = React.useState(false), [error, setError] = React.useState<string | null>(null), key = React.useRef<string | null>(null), running = React.useRef(false)
  const change = (next: NoteText) => { key.current = null; setText(next); setSaved("Not saved yet"); setError(null) }
  /** `what` says what did not happen, because the reason alone doesn't. */
  const run = async (what: string, work: (options: SaveOptions) => SaveResult | Promise<SaveResult>, then: () => void) => {
    if (running.current) return
    running.current = true; setError(null)
    let result: SaveResult
    try { result = await work({ idempotencyKey: (key.current ??= newKey()) }) } catch { result = { error: "Check your connection and try again. Your words are still here." } }
    running.current = false
    if ("error" in result) return setError(`${what} ${result.error}`)
    key.current = null; then()
  }
  const at = (t: NoteTemplate | undefined, id: string) => t?.text[id] ?? ""
  return {
    text, template, saved, signer, sent, error, suggestion: suggestion && !sent && !used.includes(suggestion.id) ? suggestion : null, isUnchecked: (id: string) => !sent && unchecked.includes(id),
    write: (id: string, value: string) => { change({ ...text, [id]: value }); if (!value.trim()) setUnchecked((u) => u.filter((x) => x !== id)) },
    /** A template only fills sections nobody has written in. */
    pickTemplate: (id: string) => { const to = templates.find((t) => t.id === id), untouched = (s: string) => { const now = (text[s] ?? "").trim(); return !now || templates.some((t) => at(t, s).trim() === now) }; setTemplate(id); change(Object.fromEntries(sections.map((s) => [s.id, untouched(s.id) ? at(to, s.id) : (text[s.id] ?? "")]))) },
    addSuggestion: () => { if (!suggestion) return; const now = (text[suggestion.section] ?? "").trim(); change({ ...text, [suggestion.section]: now + (now ? " " : "") + suggestion.text }); setUnchecked((u) => [...u, suggestion.section]); setUsed((u) => [...u, suggestion.id]) },
    discardSuggestion: () => { if (suggestion) setUsed((u) => [...u, suggestion.id]) },
    /** Only ever from a person's own press. */
    markChecked: (id: string) => { setUnchecked((u) => u.filter((x) => x !== id)); setError(null) },
    pickSigner: (c: Clinician | null) => { key.current = null; setSigner(c); setError(null) },
    save: () => run("Not saved.", (o) => onSave(text, o), () => setSaved("Saved just now")),
    send: () => {
      if (unchecked.length) return setError("Check the AI text first, then mark it as checked.")
      if (!signer) return setError("Choose who signs it.")
      if (!sections.some((s) => (text[s.id] ?? "").trim())) return setError("The note is empty.")
      return run("Not sent.", (o) => onSend(text, signer, o), () => { setSent(true); setSaved("Sent just now") })
    },
    takeBack: () => run("Not taken back.", async () => (await onTakeBack?.()) ?? { outcome: "draft" }, () => setSent(false)),
  }
}
