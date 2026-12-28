"use client"

import * as React from "react"

import { Button } from "@/components/opensal/ui/button"
import type { Chart } from "@/data/chart"
import { clockTime } from "@/data/tele"
import { PersonFace } from "../parts/people"

type OnCall = { patient: string; name: string; face: Chart["face"]; since: number } | null
let now: OnCall = null
const ears = new Set<() => void>()
/** The room says who is on the call, so the chart that opens over it can show the way back. */
export function setOnCall(call: OnCall) { now = call; for (const tell of ears) tell() }
export const useOnCall = () => React.useSyncExternalStore((tell) => { ears.add(tell); return () => ears.delete(tell) }, () => now, () => null)
export function useSeconds(since: number | null) { const [, tick] = React.useReducer((n: number) => n + 1, 0); React.useEffect(() => { if (since === null) return; const t = setInterval(tick, 1000); return () => clearInterval(t) }, [since]); return since === null ? 0 : Math.max(0, Math.round((Date.now() - since) / 1000)) }

/** Stays on top of the chart while a call goes on. */
export function CallBubble({ onBack }: { onBack: () => void }) {
  const call = useOnCall(), seconds = useSeconds(call?.since ?? null)
  if (!call) return null
  return <div role="status" className="absolute right-3 bottom-3 z-10 flex w-85 max-w-[calc(100%-24px)] items-center gap-2.5 rounded-full bg-foreground py-2.5 pr-3 pl-3 text-background sm:right-5 sm:bottom-5"><PersonFace person={call} size={44} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{call.name}</b><span className="block truncate text-[13px]/4.5 tabular-nums" aria-hidden="true">On the call, {clockTime(seconds)}</span></span><Button variant="secondary" onClick={onBack} className="bg-background text-foreground hover:bg-muted">Back to the call</Button></div>
}
