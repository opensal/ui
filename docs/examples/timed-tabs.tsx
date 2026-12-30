import * as React from "react"

import { TimedTabs } from "@/components/opensal/site/timed-tabs"
import { Button } from "@/components/opensal/ui/button"

const panel = (words: string, tone: string) => <div className={`flex h-40 items-center justify-center p-4 text-center text-lg font-semibold ${tone}`}>{words}</div>

export default function Example() {
  const [paused, setPaused] = React.useState(false)
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <TimedTabs className="w-full" label="A day at the clinic" look="card" paused={paused} panelClassName="rounded-card" tabs={[
        { id: "morning", label: "Morning", detail: "Who is coming", panel: panel("Six people today", "bg-blue-surface text-blue-foreground") },
        { id: "noon", label: "Noon", detail: "What came back", panel: panel("Three results to read", "bg-amber-surface text-amber-foreground") },
        { id: "evening", label: "Evening", detail: "What is left", panel: panel("Two notes to finish", "bg-violet-surface text-violet-foreground") },
      ]} />
      <Button variant="secondary" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</Button>
    </div>
  )
}
