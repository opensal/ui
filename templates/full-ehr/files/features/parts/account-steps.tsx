"use client"

import * as React from "react"

import { CopyIcon, DownloadIcon, PadlockIcon, SmartphoneIcon } from "./icons"
import { encode } from "uqr"
import { cn } from "@/components/opensal/lib/utils"
import { authClient } from "@/lib/auth-client"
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
/** A new password with its two rules. The server checks them again. */
export function NewPassword({ value, onChange }: { value: string; onChange: (password: string) => void }) {
  return <><TextBox label="Password" type="password" name="password" autoComplete="new-password" secret value={value} onChange={onChange} /><ul className="-mt-2"><Tick done={isLongEnough(value)}>12 letters or more</Tick><Tick done={value.length > 0 && !COMMON.test(value)}>Not on a list of stolen passwords</Tick></ul></>
}
export const passwordIsFine = (p: string) => isLongEnough(p) && !COMMON.test(p)

const WAYS = [{ value: "passkey", icon: PadlockIcon, hue: "blue", title: "Passkey", detail: "Your face, fingerprint or device PIN. The safest." }, { value: "app", icon: SmartphoneIcon, hue: "violet", title: "Sign-in app", detail: "Six numbers that change every 30 seconds" }] as const
type App = { link: string; key: string; codes: string[] }
/**
 * Choosing how to confirm that it is you, besides the password. There is no text message on purpose: numbers can be stolen.
 * With a `password` it is real: the passkey or the app is set up, and `onNext` gets the backup codes. Without one it is the sample.
 */
export function SecondStep({ password, onNext, onBack }: { password?: string; onNext: (codes?: string[]) => void; onBack: () => void }) {
  const [way, setWay] = React.useState("passkey"), [app, setApp] = React.useState<App | null>(null), [wrong, setWrong] = React.useState(""), [busy, setBusy] = React.useState(false), real = password !== undefined
  /** Both ways get backup codes, so both start here. */
  const start = async (): Promise<App | null> => { const { data } = await authClient.twoFactor.enable({ password: password ?? "" }); if (!data || !("totpURI" in data) || !data.totpURI) return null; const made = { link: data.totpURI, key: new URL(data.totpURI).searchParams.get("secret") ?? "", codes: data.backupCodes ?? [] }; setApp(made); return made }
  const choose = (w: string) => { setWay(w); setWrong(""); if (real && w === "app" && !app) void start().then((a) => { if (!a) setWrong("This didn’t start. Go back and try again.") }, () => setWrong("This didn’t start. Go back and try again.")) }
  const finish = async (code: string) => {
    if (way === "app" && code.length !== 6) return "Type all 6 numbers."
    if (!real) { onNext(); return "" }
    const made = app ?? (await start()); if (!made) return "This didn’t start. Go back and try again."
    if (way === "app") { const r = await authClient.twoFactor.verifyTotp({ code }); if (r.error) return "Those numbers aren’t right. Use the newest ones." } else { const added = await authClient.passkey.addPasskey({ name: "Passkey" }); if (!added || added.error) return "Your device didn’t make a passkey. Try again, or use a sign-in app."; const r = await authClient.signIn.passkey(); if (r?.error) return "Use the new passkey once, to check that it works." }
    onNext(made.codes); return ""
  }
  return <form method="post" className="contents" onSubmit={async (e) => { e.preventDefault(); const code = String(new FormData(e.currentTarget).get("code") ?? ""); setBusy(true); setWrong(await finish(code).catch(() => "That didn’t work. Try again.")); setBusy(false) }}><StepHead title="Add a second step" detail="Health records need more than a password. Choose how you confirm it is you." /><Cards label="How to confirm it is you" value={way} onChange={choose} options={[...WAYS]} />{way === "passkey" && <p className="text-muted-foreground">Your device asks for your face, fingerprint or PIN{real ? ", once to make it and once to try it" : ""}. Nothing leaves it.</p>}{way === "app" && <><div data-agent-secret="" className="flex items-center gap-4 rounded-[22px] border border-border bg-card p-3.5"><Scan link={app?.link} /><div className="min-w-0 flex-1"><b className="font-semibold">1. Scan this with your app</b><p className="text-[13px]/4.5 wrap-anywhere text-muted-foreground">Or type: {app ? app.key.match(/.{1,4}/g)?.join(" ") : "DEMO KEY1 DEMO KEY2"}</p><b className="block pt-2.5 font-semibold">2. Type its six numbers</b></div></div><Code wrong={!!wrong} /></>}{wrong && <p role="alert" className="text-destructive">{wrong}</p>}<Button type="submit" personOnly={real} disabled={busy} className={bigButton}>Continue</Button><Button variant="ghost" onClick={onBack} className="w-full">Back</Button></form>
}
/** The code to scan, always dark on white so every camera reads it. Without a link it only looks like one, and holds nothing. */
function Scan({ link }: { link?: string }) {
  const code = React.useMemo(() => { if (link) { const q = encode(link, { border: 0 }); return { size: q.size, d: q.data.flatMap((row, y) => row.flatMap((on, x) => (on ? [`M${x} ${y}h1v1h-1z`] : []))).join("") } } let d = ""; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const eye = [[3, 3], [17, 3], [3, 17]].map(([a, b]) => Math.max(Math.abs(x - a), Math.abs(y - b))).find((r) => r <= 4); if (eye === undefined ? (x * 7 + y * 11 + x * y * 3 + (x ^ y)) % 5 < 2 : eye <= 1 || eye === 3) d += `M${x} ${y}h1v1h-1z` } return { size: 21, d } }, [link])
  return <span className={cn("shrink-0 rounded-[14px] p-2", link ? "bg-white" : "bg-card")}><svg viewBox={`0 0 ${code.size} ${code.size}`} width="124" height="124" role="img" aria-label={link ? "Code to scan with your sign-in app" : "Sample code to scan with your sign-in app"} shapeRendering="crispEdges" className={cn("block", link ? "fill-black" : "fill-foreground")}><path d={code.d} /></svg></span>
}
const SAMPLE_CODES = ["4K7P", "9QRT", "B2XW", "H8LM", "T5VC", "M3ZN", "W6GD", "R1JY"].map((c) => `${c}-DEMO`)
/** Codes for the day the phone is lost, shown once. */
export function BackupCodes({ codes = SAMPLE_CODES, onNext }: { codes?: string[]; onNext: () => void }) {
  const [kept, setKept] = React.useState(false), [asked, setAsked] = React.useState(false)
  const download = () => { const a = document.createElement("a"), url = URL.createObjectURL(new Blob([codes.join("\n") + "\n"], { type: "text/plain" })); a.href = url; a.download = "backup-codes.txt"; a.click(); URL.revokeObjectURL(url); toast.success("Codes downloaded") }
  return <><StepHead title="Save these codes" detail="If you lose your phone, each code gets you in once." /><ul data-agent-secret="" className="grid grid-cols-2 gap-x-5 rounded-[22px] border border-border bg-card px-5 py-3.5">{codes.map((c) => <li key={c} className="font-mono text-base/8.5 tabular-nums">{c}</li>)}</ul><div className="flex gap-2 *:flex-1"><Button variant="secondary" onClick={() => navigator.clipboard.writeText(codes.join("\n")).then(() => toast.success("Codes copied"), () => toast.error("The codes were not copied"))}><Icon icon={CopyIcon} size={18} />Copy</Button><Button variant="secondary" onClick={download}><Icon icon={DownloadIcon} size={18} />Download</Button></div><Toggle label="I saved them somewhere safe" detail="Not in your email" checked={kept} onChange={(v) => { setKept(v); setAsked(false) }} />{asked && <p role="alert" className="text-destructive">Save the codes first. You see them only once.</p>}<Button className={bigButton} onClick={() => (kept ? onNext() : setAsked(true))}>Continue</Button></>
}
