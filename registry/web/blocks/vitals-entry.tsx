"use client"

import * as React from "react"

import { ROWS, useVitals, type VitalsOptions } from "../../shared/blocks/vitals"
import { AlertCircleIcon, BloodPressureIcon, BreathingIcon, OxygenIcon, PulseIcon, TemperatureIcon, WeightIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { Block, type BlockProps } from "./record-list"

const ICON = { pressure: BloodPressureIcon, pulse: PulseIcon, oxygen: OxygenIcon, temperature: TemperatureIcon, breathing: BreathingIcon, weight: WeightIcon }
type VitalsEntryProps = Omit<BlockProps, "children"> & VitalsOptions & { /** "Taken today, 9:26 AM, sitting" */ taken?: string }

/** An empty box means not measured, never zero. A critical number has to be measured again before it is saved. */
function VitalsEntry({ ranges, metric, lastWeight, defaultValues, onSave, taken, title = "Vitals", description = "Leave a box empty if you did not measure it. Ranges come from the clinic.", ...props }: VitalsEntryProps) {
  const v = useVitals({ ranges, metric, lastWeight, defaultValues, onSave }), units = { temperature: ["°F", "°C"], weight: ["lb", "kg"] } as const
  return (
    <Block title={title} description={description} {...props}>
      <div>
        {ROWS.map((r) => {
          const s = v.states[r.id], pair = r.fields.length > 1, swap = r.id === "temperature" || r.id === "weight" ? r.id : null, second = swap === "temperature" ? v.celsius : v.kilos
          return (
            <div key={r.id} role="group" aria-label={r.name} className="box-content grid min-h-15.5 grid-cols-1 items-center gap-x-4 gap-y-2 border-t border-border @max-2xl:py-3 @2xl:grid-cols-[172px_218px_minmax(0,1fr)]">
              <span className="flex items-center gap-2.5 font-semibold"><Icon icon={ICON[r.id]} size={22} className="text-muted-foreground" />{r.name}</span>
              <span className="flex items-center gap-2">{r.fields.map((f, i) => <React.Fragment key={f.id}>{i > 0 && <span className="text-muted-foreground">/</span>}<Input aria-label={f.label} aria-invalid={s.error ? true : undefined} inputMode="decimal" autoComplete="off" className={cn("tabular-nums", pair ? "w-24.5" : "w-54.5")} value={v.text[f.id]} onValueChange={(value) => v.set(f.id, value)} /></React.Fragment>)}</span>
              <span className="flex min-w-0 items-center gap-3">
                {swap ? <Segmented size="sm" aria-label={`Unit for ${r.name.toLowerCase()}`} options={units[swap].map((u, i) => ({ value: String(i), label: u }))} value={second ? "1" : "0"} onValueChange={(u) => v.swap(swap, u === "1")} /> : <span className="min-w-11 text-muted-foreground">{r.unit}</span>}
                <span aria-live="polite">{s.empty ? <span className="text-muted-foreground">Not measured</span> : s.error ? <span className="flex gap-1.5 text-destructive"><Icon icon={AlertCircleIcon} />{s.error}</span> : s.level ? <Status kind={s.level} /> : s.note && <span className="text-status-pending">{s.note}</span>}</span>
              </span>
            </div>
          )
        })}
      </div>
      {v.critical && <div role="alert" className="flex flex-wrap items-center gap-2.5 rounded-[10px] bg-destructive-surface px-3.5 py-3"><Icon icon={AlertCircleIcon} size={20} className="text-destructive" /><span className="min-w-50 flex-1"><b className="font-semibold">{v.critical}</b> Measure it again before you save.</span><Button variant="secondary" personOnly onClick={v.confirm}>Measured twice, it is right</Button></div>}
      {v.problem && <Alert variant="destructive" className="py-3">{v.problem}</Alert>}
      {v.failed && <Alert variant="destructive" title="Not saved." className="py-3">{v.failed}</Alert>}
      {v.done && <Alert variant="success" className="py-3">{v.done}</Alert>}
      <div className="flex items-center justify-between gap-4"><span className="text-muted-foreground">{taken}</span><Button agentConfirm="Saves these vitals to the record" onClick={v.save}>Save vitals</Button></div>
    </Block>
  )
}

export { VitalsEntry, type VitalsEntryProps }
