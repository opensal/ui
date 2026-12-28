"use client"

import type * as React from "react"

import { Button } from "@/components/opensal/ui/button"
import type { ChartChange } from "@/data/chart"
import { AllergyIcon } from "../parts/icons"
import { Note } from "../parts/form"
import { PersonLine } from "../parts/people"
import { SidePanel } from "../parts/side-panel"
import { useChange } from "./bits"
import { useChart } from "./context"

type Props = {
  title: string; detail?: string; wide?: boolean; children?: React.ReactNode
  /** The words on the button that does it. */ label: string
  /** What the button does, in one sentence. An agent has to show it to a person first. */ agent: string
  /** For signing and for what only a clinician decides. An agent can never press it. */ person?: boolean
  risky?: boolean; off?: boolean; said?: string
  /** What the other button says, and does when it isn't only closing. */ no?: string; onNo?: () => void
  /** What to change, or something of its own to run. */ change?: ChartChange; run?: () => Promise<unknown> | unknown
  /** After it worked. The panel closes when there is nothing else. */ then?: () => void
  allergies?: boolean
}
/** A panel about this person, with one thing to do. It closes only when the server said yes. */
export function TaskPanel({ title, detail, wide, children, label, agent, person, risky, off, said, no = "Cancel", onNo, change: what, run, then, allergies }: Props) {
  const { chart, close } = useChart(), task = useChange()
  const press = async () => { const ok = what ? await task.change(what, said) : await task.run(async () => run?.(), said); if (ok) (then ?? close)() }
  return <SidePanel open onClose={close} title={title} detail={detail} wide={wide} footer={<><Button variant="secondary" onClick={onNo ?? close}>{no}</Button><Button variant={risky ? "destructive" : "default"} {...(person ? { personOnly: true } : { agentConfirm: agent })} disabled={off || task.busy} onClick={press}>{label}</Button></>}><PersonLine person={chart} />{allergies && <AllergyLine />}{children}</SidePanel>
}
export function AllergyLine() { const { chart } = useChart(); return <Note hue="rose" icon={AllergyIcon}><b className="font-semibold">Allergies:</b> {chart.allergyLine}</Note> }
/** Something to read, with only a way out. */
export function ReadPanel({ title, detail, children }: { title: string; detail?: string; children: React.ReactNode }) { const { chart, close } = useChart(); return <SidePanel open onClose={close} title={title} detail={detail} footer={<Button variant="secondary" onClick={close}>Close</Button>}><PersonLine person={chart} />{children}</SidePanel> }
