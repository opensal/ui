"use client"

import * as React from "react"

import { CopyIcon, DownloadIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Switch } from "../ui/switch"

type BackupCodesProps = Omit<React.ComponentProps<"section">, "children" | "title"> & {
  /** Made on your server, each good for one use. Show them once and keep only their hashes. */
  codes: string[]
  onDone: () => unknown
  title?: string
  /** The name of the text file. */
  fileName?: string
}

/** Codes for the day a phone is lost. They can be copied or kept as a file, and nobody goes on without saying they saved them. */
function BackupCodes({ codes, onDone, title = "Save these codes", fileName = "backup-codes.txt", className, ...props }: BackupCodesProps) {
  const [kept, setKept] = React.useState(false), [asked, setAsked] = React.useState(false), [said, setSaid] = React.useState(""), id = React.useId()
  const copy = () => navigator.clipboard.writeText(codes.join("\n")).then(() => setSaid("Codes copied."), () => setSaid("They were not copied. Write them down instead."))
  const download = () => { const a = document.createElement("a"), url = URL.createObjectURL(new Blob([`${codes.join("\n")}\n`], { type: "text/plain" })); a.href = url; a.download = fileName; a.click(); URL.revokeObjectURL(url); setSaid("Codes downloaded.") }
  return (
    <section aria-labelledby={id} {...props} className={cn("flex w-full max-w-100 min-w-0 flex-col gap-4.5 text-base/5.5 text-foreground", className)}>
      <div className="flex flex-col gap-1.5"><h1 id={id} className="text-[28px]/8.5 font-semibold tracking-[-0.7px] text-pretty">{title}</h1><p className="text-muted-foreground">If you lose your phone, each code gets you in once.</p></div>
      <ul data-agent-secret="" className="grid grid-cols-[repeat(auto-fit,minmax(128px,1fr))] gap-x-5 rounded-[22px] border border-border bg-card px-5 py-3.5">{codes.map((c) => <li key={c} className="font-mono text-base/8.5 tabular-nums">{c}</li>)}</ul>
      <div className="flex gap-2.5 *:flex-1"><Button variant="secondary" size="lg" personOnly onClick={copy}><Icon icon={CopyIcon} size={18} />Copy</Button><Button variant="secondary" size="lg" personOnly onClick={download}><Icon icon={DownloadIcon} size={18} />Download</Button></div>
      <p role="status" className={cn("text-sm text-muted-foreground", !said && "sr-only")}>{said}</p>
      <label className="flex min-h-14 cursor-pointer items-center gap-3"><span className="min-w-0 flex-1"><b className="block font-semibold">I saved them somewhere safe</b><span className="text-sm text-muted-foreground">Not in your email, and not only on this phone</span></span><Switch data-person-only="" agentConfirm="Only a person can do this" aria-label="I saved them somewhere safe" checked={kept} onCheckedChange={(to: boolean, details?: unknown) => { if ((details as { source?: string } | undefined)?.source === "agent") return; setKept(to); setAsked(false) }} /></label>
      {asked && <Alert variant="destructive">Save the codes first. You see them only once.</Alert>}
      <Button size="lg" personOnly className="w-full" onClick={() => (kept ? onDone() : setAsked(true))}>Continue</Button>
    </section>
  )
}

export { BackupCodes, type BackupCodesProps }
