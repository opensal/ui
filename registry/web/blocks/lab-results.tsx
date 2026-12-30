"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"

import { changeWords, gauge, labLevel, rangeWords, useLabs, type LabsOptions, type LabValue } from "../../shared/blocks/labs"
import { shortMonth } from "../../shared/chart"
import { levelFor } from "../../shared/charts/range-plot"
import { today as todayHere } from "../../shared/dates"
import { ClockIcon, TestTubeIcon } from "../../shared/icons"
import { Marks } from "../charts/chart"
import { RangePlot } from "../charts/range-plot"
import { Status } from "../clinical/status"
import { Tag } from "../clinical/tag"
import { useKeepFocus } from "../lib/keep-focus"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Segmented } from "../ui/segmented"

type LabResultsProps = Omit<React.ComponentProps<typeof Card>, "children"> & Omit<LabsOptions, "today"> & { title?: string; /** Today as "2026-12-25". The device's own date when left out. */ today?: string }

const Preliminary = () => <Tag tone="draft" icon={ClockIcon}>Preliminary</Tag>
const Level = ({ result, preliminary }: { result: LabValue; preliminary?: boolean }) => { const level = labLevel(result); return result.flag === "abnormal" && level !== "critical" ? <Tag tone="pending" icon={TestTubeIcon}>Abnormal</Tag> : level ? <Status kind={level} /> : preliminary ? <Preliminary /> : null }

/** Results against their ranges. Only a person can acknowledge one, and a critical one needs a note about what was done. */
function LabResults({ panels, today = todayHere(), onAcknowledge, title = "Lab results", className, ...props }: LabResultsProps) {
  const keep = useKeepFocus(), l = useLabs({ panels, today, onAcknowledge }), { panel, result } = l
  if (!panel || !result) return <Card aria-label={title} {...props} className={className}><h2 className="text-lg/6 font-semibold">{title}</h2><p className="text-muted-foreground">No results yet</p></Card>
  return (
    <Card aria-label={title} {...keep} {...props} className={cn("@container w-full gap-0 overflow-hidden p-0", className)}>
      {/* It answers to the room it has, not to the window. */}
      <div className="grid grid-cols-[minmax(0,1fr)] @6xl:grid-cols-[268px_minmax(0,1fr)_336px]">
      <div className="flex flex-col gap-1.5 border-border px-3 py-4.5 @max-6xl:border-b @6xl:border-r">
        <h2 className="px-3 pb-2.5 text-lg/6 font-semibold">{title}</h2>
        {l.list.map((i) => (
          <ButtonPrimitive key={i.panel.id} aria-pressed={i.selected} onClick={() => l.pickPanel(i.panel.id)} className="flex w-full cursor-pointer flex-col gap-1 rounded-inset px-3.5 py-3 text-left outline-offset-1 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-accent">
            <span className="flex w-full justify-between gap-2"><b className="font-semibold">{i.panel.name}</b><span className="text-muted-foreground">{i.day}</span></span>
            <span className="flex min-h-6.5 items-center">{i.critical ? <Status kind="critical" /> : i.panel.preliminary ? <Preliminary /> : <span className="text-muted-foreground">{i.words}</span>}</span>
          </ButtonPrimitive>
        ))}
      </div>
      <div className="min-w-0">
        <div className="box-content flex min-h-11 flex-wrap items-center gap-3.5 px-5 py-4"><div className="flex-1"><h3 className="text-lg/6 font-semibold">{panel.name}</h3><span className="text-muted-foreground">{panel.taken}</span></div><Segmented size="lg" className="[&>button]:px-3" aria-label="Show" options={[{ value: "all", label: "All" }, { value: "outside", label: "Outside range" }]} value={l.outside ? "outside" : "all"} onValueChange={(v) => l.setOutside(v === "outside")} /></div>
        <div>
          <table className="w-full table-fixed border-separate border-spacing-0 text-left tabular-nums [&_td]:border-t [&_td]:border-border [&_td]:px-3 [&_th]:border-t [&_th]:border-border [&_th]:px-3 [&_th]:font-normal [&_th:first-child]:pl-5 [&_thead_th]:h-9.25 [&_thead_th]:text-[13px] [&_thead_th]:text-muted-foreground">
            <thead><tr><th scope="col" className="w-[27%]">Test</th><th scope="col" className="w-[24%]">Result</th><th scope="col" className="w-[26%] @max-2xl:hidden">Against range</th><th scope="col" className="w-[23%] @max-2xl:hidden">Status</th></tr></thead>
            <tbody>
              {l.rows.map((r) => (
                <tr key={r.id} onClick={() => l.pickResult(r.id)} className={cn("cursor-pointer *:h-16.25 hover:*:bg-background", r.id === result.id && "*:bg-accent hover:*:bg-accent")}>
                  <th scope="row"><ButtonPrimitive aria-pressed={r.id === result.id} className="min-h-10 cursor-pointer text-left pointer-coarse:min-h-11 font-semibold outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring">{r.name}</ButtonPrimitive>{/* On a phone the status sits under the name, so it can never be scrolled out of sight. */}<span className="block pb-2 @2xl:hidden"><Level result={r} preliminary={panel.preliminary} /></span></th>
                  <td><b className="font-semibold">{r.value}</b> <span className="text-muted-foreground">{r.unit}</span></td>
                  <td className="@max-2xl:hidden">{r.range && <><svg width="124" height="20" viewBox="0 0 124 20" aria-hidden="true" className="inline align-baseline"><Marks marks={gauge(r)} /></svg><br /><span className="text-[13px]/4.5 text-muted-foreground">{rangeWords(r.range)}</span></>}</td>
                  <td className="@max-2xl:hidden"><Level result={r} preliminary={panel.preliminary} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!l.rows.length && <p className="border-t border-border px-5 py-6 text-muted-foreground">Everything in this panel is inside its range.</p>}
      </div>
      <aside aria-label="Selected result" className="flex flex-col gap-3.5 border-border bg-background px-5 pt-4.5 pb-5 @max-6xl:border-t @6xl:border-l">
        <div className="flex min-h-6.5 items-center justify-between"><h3 className="text-base/5 font-semibold">{result.name}</h3><Level result={result} /></div>
        <div><b className="text-[32px]/10 font-semibold tabular-nums">{result.value}</b> <span className="text-muted-foreground">{result.unit}</span><br /><span className="text-muted-foreground">{changeWords(result)}</span></div>
        {result.corrected && <Alert title="Corrected by the lab." className="py-3">{result.corrected}</Alert>}
        {panel.preliminary && <Alert title="Preliminary." className="py-3">{`The lab may still change it.${panel.expected ? ` ${panel.expected}` : ""}`}</Alert>}
        {result.history && result.history.length > 0 && Number.isFinite(Number(result.value)) && <RangePlot label={result.name} range={result.range} points={[...result.history, { label: shortMonth(new Date(`${panel.date}T00:00`)), value: Number(result.value) }]} levelOf={(v, i) => (i === result.history?.length ? (labLevel(result) ?? "normal") : levelFor(v, result.range))} />}
        <div className="mt-auto flex flex-col gap-2.5">
          {panel.acknowledged ? <Alert variant="success" data-focus-next="" tabIndex={-1} className="py-3">{`Acknowledged by ${panel.acknowledged.by}, ${panel.acknowledged.when}.${panel.acknowledged.note ? ` ${panel.acknowledged.note}` : ""}`}</Alert> : panel.preliminary ? <p className="text-muted-foreground">You can acknowledge this once it is final.</p> : onAcknowledge && <>
            {l.asking && <Field invalid={!!l.noteError}><FieldLabel>What did you do about it?</FieldLabel><Input placeholder="For example, called the patient" autoComplete="off" value={l.note} onValueChange={l.write} /><FieldError>{l.noteError}</FieldError></Field>}
            {l.error && <Alert variant="destructive" title="Not acknowledged yet." className="py-3">{l.error}</Alert>}
            <Button personOnly onClick={l.acknowledge}>Acknowledge {(panel.shortName ?? panel.name).toLowerCase()}</Button>
          </>}
        </div>
      </aside>
      </div>
    </Card>
  )
}

export { LabResults, type LabResultsProps }
