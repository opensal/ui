"use client"

import * as React from "react"

import { CopyIcon, DownloadIcon, MessageIcon, PadlockIcon, SmartphoneIcon } from "./icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { toast } from "@/components/opensal/ui/toast"
import { Cards, TextBox, Tick, Toggle } from "./form"
import { bigButton } from "./split"
import { StepHead } from "./wizard"

/** Six boxes that work as one: typing moves on, Backspace moves back, and a pasted or suggested code fills them all. */
export function Code({ wrong }: { wrong: boolean }) {
  const [code, setCode] = React.useState<string[]>(Array(6).fill("")), boxes = React.useRef<(HTMLInputElement | null)[]>([])
  const put = (at: number, text: string) => { const digits = text.replace(/\D/g, "").slice(0, 6 - at); if (!digits) return; const next = [...code]; [...digits].forEach((d, i) => { next[at + i] = d }); setCode(next); boxes.current[Math.min(5, at + digits.length)]?.focus() }
  return <div role="group" aria-label="Six-number code" data-agent-secret="" className="flex gap-2"><input type="hidden" name="code" value={code.join("")} />{code.map((d, i) => <input key={i} ref={(el) => { boxes.current[i] = el }} inputMode="numeric" autoComplete={i ? "off" : "one-time-code"} aria-label={`Number ${i + 1}`} aria-invalid={wrong || undefined} value={d} onChange={(e) => { const v = e.target.value; if (!v) { const next = [...code]; next[i] = ""; setCode(next) } else put(i, d && v.length === 2 ? v.replace(d, "") || d : v) }} onKeyDown={(e) => { if (e.key === "Backspace" && !d) boxes.current[i - 1]?.focus() }} className="h-15 w-10 min-w-0 flex-1 rounded-[18px] border border-input bg-card text-center text-2xl font-semibold text-foreground tabular-nums outline-none focus-visible:border-ring focus-visible:outline-3 focus-visible:outline-accent aria-invalid:border-destructive" />)}</div>
}
export const isLongEnough = (p: string) => p.length >= 12
const COMMON = /password|123456|qwerty|letmein|welcome/i
/** A new password with its two rules. Check the list of stolen passwords again on your server. */
export function NewPassword({ value, onChange }: { value: string; onChange: (password: string) => void }) {
  return <><TextBox label="Password" type="password" name="password" autoComplete="new-password" secret value={value} onChange={onChange} /><ul className="-mt-2"><Tick done={isLongEnough(value)}>12 letters or more</Tick><Tick done={value.length > 0 && !COMMON.test(value)}>Not on a list of stolen passwords</Tick></ul></>
}
export const passwordIsFine = (p: string) => isLongEnough(p) && !COMMON.test(p)

const WAYS = [{ value: "passkey", icon: PadlockIcon, hue: "blue", title: "Passkey", detail: "Your face, fingerprint or device PIN. The safest." }, { value: "app", icon: SmartphoneIcon, hue: "violet", title: "Sign-in app", detail: "Six numbers that change every 30 seconds" }, { value: "text", icon: MessageIcon, hue: "teal", title: "Text message", detail: "Works on any phone. Use it only if you have to." }] as const
/** Choosing how to confirm that it is you, besides the password. */
export function SecondStep({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [way, setWay] = React.useState("passkey"), [phone, setPhone] = React.useState(""), [wrong, setWrong] = React.useState("")
  return <form method="post" className="contents" onSubmit={(e) => { e.preventDefault(); if (way === "app" && String(new FormData(e.currentTarget).get("code") ?? "").length !== 6) return setWrong("Type all 6 numbers."); if (way === "text" && phone.replace(/\D/g, "").length < 7) return setWrong("Type your mobile number."); onNext() }}><StepHead title="Add a second step" detail="Health records need more than a password. Choose how you confirm it is you." /><Cards label="How to confirm it is you" value={way} onChange={(w) => { setWay(w); setWrong("") }} options={[...WAYS]} />{way === "passkey" && <p className="text-muted-foreground">Your device asks for your face, fingerprint or PIN. Nothing leaves it.</p>}{way === "app" && <><div className="flex items-center gap-4 rounded-[22px] border border-border bg-card p-3.5"><SampleCode /><div className="min-w-0 flex-1"><b className="font-semibold">1. Scan this with your app</b><p className="text-[13px]/4.5 text-muted-foreground">Or type: DEMO KEY1 DEMO KEY2</p><b className="block pt-2.5 font-semibold">2. Type its six numbers</b></div></div><Code wrong={!!wrong} /></>}{way === "text" && <TextBox label="Mobile number" type="tel" autoComplete="tel" value={phone} onChange={setPhone} />}{wrong && <p role="alert" className="text-destructive">{wrong}</p>}<Button type="submit" className={bigButton}>Continue</Button><Button variant="ghost" onClick={onBack} className="w-full">Back</Button></form>
}
/** Looks like a code to scan, and holds nothing. Draw the real one from your sign-in service. */
function SampleCode() {
  const dots = React.useMemo(() => { let d = ""; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const eye = [[3, 3], [17, 3], [3, 17]].map(([a, b]) => Math.max(Math.abs(x - a), Math.abs(y - b))).find((r) => r <= 4); if (eye === undefined ? (x * 7 + y * 11 + x * y * 3 + (x ^ y)) % 5 < 2 : eye <= 1 || eye === 3) d += `M${x} ${y}h1v1h-1z` } return d }, [])
  return <span className="shrink-0 rounded-[14px] bg-card p-2"><svg viewBox="0 0 21 21" width="124" height="124" role="img" aria-label="Sample code to scan with your sign-in app" shapeRendering="crispEdges" className="block fill-foreground"><path d={dots} /></svg></span>
}
const CODES = ["4K7P", "9QRT", "B2XW", "H8LM", "T5VC", "M3ZN", "W6GD", "R1JY"].map((c) => `${c}-DEMO`)
/** Codes for the day the phone is lost. Make them on your server, and show them once. */
export function BackupCodes({ onNext }: { onNext: () => void }) {
  const [kept, setKept] = React.useState(false), [asked, setAsked] = React.useState(false)
  const download = () => { const a = document.createElement("a"), url = URL.createObjectURL(new Blob([CODES.join("\n") + "\n"], { type: "text/plain" })); a.href = url; a.download = "backup-codes.txt"; a.click(); URL.revokeObjectURL(url); toast.success("Codes downloaded") }
  return <><StepHead title="Save these codes" detail="If you lose your phone, each code gets you in once." /><ul data-agent-secret="" className="grid grid-cols-2 gap-x-5 rounded-[22px] border border-border bg-card px-5 py-3.5">{CODES.map((c) => <li key={c} className="font-mono text-base/8.5 tabular-nums">{c}</li>)}</ul><div className="flex gap-2 *:flex-1"><Button variant="secondary" onClick={() => navigator.clipboard.writeText(CODES.join("\n")).then(() => toast.success("Codes copied"), () => toast.error("The codes were not copied"))}><Icon icon={CopyIcon} size={18} />Copy</Button><Button variant="secondary" onClick={download}><Icon icon={DownloadIcon} size={18} />Download</Button></div><Toggle label="I saved them somewhere safe" detail="Not in your email" checked={kept} onChange={(v) => { setKept(v); setAsked(false) }} />{asked && <p role="alert" className="text-destructive">Save the codes first. You see them only once.</p>}<Button className={bigButton} onClick={() => (kept ? onNext() : setAsked(true))}>Continue</Button></>
}
