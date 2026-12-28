"use client"

import * as React from "react"
import type { Stripe, StripeElements } from "@stripe/stripe-js"

import { Status } from "@/components/opensal/clinical/status"
import { Button } from "@/components/opensal/ui/button"
import { toast } from "@/components/opensal/ui/toast"
import { PAY_FOR, PAY_HOW, type Invoice, type PayFor, type PayHow } from "@/data/billing"
import { amounts, money, plain, toCents } from "@/data/money"
import type { PayStart } from "@/data/payments"
import { Note, Picker, Pills, TextBox, Toggle, Two } from "../parts/form"
import { CheckIcon, InfoIcon, PadlockIcon } from "../parts/icons"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { finishTest, savedCard, settlePayment, startPayment, stopPayment } from "./actions"
import { Person } from "./bits"

/** Takes a payment for one invoice. Only a person can start one. */
export function TakePayment({ invoice, service, onClose }: { invoice: Invoice; service: { reader: boolean; test: boolean; name: string }; onClose: () => void }) {
  const due = amounts(invoice).due, task = useTask(), [amount, setAmount] = React.useState(plain(due)), [what, setWhat] = React.useState<PayFor>(invoice.plan ? "Payment plan" : /late/.test(invoice.mark.text) ? "Older balance" : "Copay, today"), [how, setHow] = React.useState<PayHow>(service.reader ? "reader" : "typed"), [check, setCheck] = React.useState(""), [receipt, setReceipt] = React.useState(true), [keep, setKeep] = React.useState(false), [saved, setSaved] = React.useState<string | null>(null), [going, setGoing] = React.useState<PayStart | null>(null), [paid, setPaid] = React.useState(false)
  React.useEffect(() => { let on = true; savedCard(invoice.patient).then((c) => { if (on) setSaved(c) }, () => {}); return () => { on = false } }, [invoice.patient])
  const cents = toCents(amount), wrong = cents === null || cents < 50 ? "Type an amount, such as 25.00" : cents > due ? `They owe ${money(due)}` : undefined, ways = (Object.keys(PAY_HOW) as PayHow[]).filter((w) => (w !== "reader" || service.reader) && (w !== "saved" || saved)), card = how === "reader" || how === "typed"
  const done = () => { setPaid(true); setGoing(null) }, away = () => { if (going) void stopPayment(going.id).catch(() => {}); onClose() }
  const start = () => task.run(async () => { const p = await startPayment(invoice.id, { amount: cents ?? 0, how, for: what, receipt, keep: how === "typed" && keep, check }); if (p) setGoing(p); else done() })
  return (
    <SidePanel open onClose={away} title="Take payment" detail={`Invoice ${invoice.id}`} footer={paid ? <Button onClick={onClose}>Done</Button> : going ? <Button variant="secondary" onClick={away}>Stop this payment</Button> : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button personOnly disabled={task.busy || !!wrong || (how === "check" && !check.trim())} onClick={start}>{card ? "Start payment" : how === "saved" ? `Charge ${cents ? money(cents) : ""}` : "Record it"}</Button></>}>
      <Person who={invoice.who} />
      {paid ? <Note hue="green" icon={CheckIcon}><b className="font-semibold">{money(cents ?? 0)} paid.</b>{receipt && " The receipt is on its way."}</Note>
        : going ? <><div className="flex items-center justify-between gap-3"><b className="text-[34px]/10 font-bold tracking-[-1px] tabular-nums">{money(going.amount)}</b>{going.kind === "test" ? <Status kind="pending">Test</Status> : <Status kind="pending">Waiting for the card</Status>}</div><PayForm start={going} onPaid={done} onStop={() => setGoing(null)} /></>
          : <><Two><TextBox label="Amount" value={amount} onChange={setAmount} inputMode="decimal" error={amount && wrong ? wrong : undefined} autoComplete="off" /><Picker label="For" value={what} onChange={(v) => setWhat(v as PayFor)} options={PAY_FOR} /></Two><Pills quiet label="How they pay" value={how} onChange={(v) => setHow(v as PayHow)} options={ways.map((w) => ({ value: w, label: PAY_HOW[w] }))} />
            {card ? <Note icon={PadlockIcon}>The card is tapped or typed on the payment company’s own form. This clinic never sees the number.</Note> : how === "saved" ? <Note icon={PadlockIcon}><b className="font-semibold">{saved}.</b> They agreed to keep it. Ask before you charge it.</Note> : how === "check" ? <TextBox label="Check number" value={check} onChange={setCheck} maxLength={20} inputMode="numeric" /> : <Note hue="green" icon={CheckIcon}>Count it first. It goes into today’s drawer.</Note>}
            {service.test && card && <Note hue="amber" icon={InfoIcon}><b className="font-semibold">Test payments.</b> No money moves.</Note>}
            <div>{how === "typed" && <Toggle label="Keep this card for next time" detail="Only if they said yes. The payment company keeps it, not you" person checked={keep} onChange={setKeep} />}<Toggle label="Send a receipt" detail={`To ${invoice.who.email}`} checked={receipt} onChange={setReceipt} /></div></>}
    </SidePanel>
  )
}
type FormProps = { start: PayStart; onPaid: () => void; onStop: () => void; /** How to ask whether it was paid. A pay link asks in its own way. */ settle?: (payment: string) => Promise<"paid" | "waiting" | "failed"> }
/** The payment company's form, its reader, or the stand-in for a test. */
export function PayForm({ start, onPaid, onStop, settle = settlePayment }: FormProps) {
  const task = useTask(), ask = React.useCallback(async () => { const s = await settle(start.id); if (s === "paid") onPaid(); if (s === "failed") { toast.error("The payment didn’t go through", { description: "Nothing was charged. Try again." }); onStop() } return s }, [settle, start.id, onPaid, onStop])
  const latest = React.useRef(ask); latest.current = ask
  // A reader says nothing to this page, so ask what happened until something did.
  React.useEffect(() => { if (start.kind !== "reader") return; const t = setInterval(() => void latest.current().catch(() => {}), 2500); return () => clearInterval(t) }, [start.kind])
  if (start.kind === "test") return <div className="flex flex-col gap-3 rounded-[24px] border-2 border-dashed border-border-strong p-5"><b className="text-base/6 font-semibold">This stands in for the payment company’s form</b><p className="text-muted-foreground">With your own Stripe keys, the card form or the reader shows here. Say how this test ends.</p><div className="flex flex-wrap gap-2"><Button personOnly disabled={task.busy} onClick={() => task.run(async () => { await finishTest(start.id, true); await ask() })}>The card works</Button><Button variant="secondary" disabled={task.busy} onClick={() => task.run(async () => { await finishTest(start.id, false); await ask() })}>The card is refused</Button></div></div>
  if (start.kind === "reader") return <Note icon={PadlockIcon}><b className="font-semibold">The reader is ready.</b> Ask them to tap, insert or swipe their card.</Note>
  if (start.kind === "form") return <CardForm clientKey={start.key} secret={start.secret} amount={start.amount} ask={ask} />
  return null
}
/** Stripe's own form, in Stripe's own frame. What is typed there never passes through this page. */
function CardForm({ clientKey, secret, amount, ask }: { clientKey: string; secret: string; amount: number; ask: () => Promise<string> }) {
  const box = React.useRef<HTMLDivElement>(null), kit = React.useRef<{ stripe: Stripe; elements: StripeElements } | null>(null), [ready, setReady] = React.useState(false), [busy, setBusy] = React.useState(false), [said, setSaid] = React.useState("")
  React.useEffect(() => {
    let on = true
    void (async () => {
      const { loadStripe } = await import("@stripe/stripe-js/pure"), stripe = await loadStripe(clientKey); if (!on || !box.current) return; if (!stripe) throw new Error("No form")
      const c = getComputedStyle(box.current), v = (n: string) => c.getPropertyValue(n).trim(), elements = stripe.elements({ clientSecret: secret, appearance: { theme: "flat", variables: { fontFamily: c.fontFamily, borderRadius: "16px", colorPrimary: v("--primary"), colorText: v("--foreground"), colorBackground: v("--card"), colorDanger: v("--destructive") } } }), form = elements.create("payment", { layout: "tabs" })
      form.on("ready", () => { if (on) setReady(true) }); form.mount(box.current); kit.current = { stripe, elements }
    })().catch(() => { if (on) setSaid("The card form didn’t open. Check the connection and try again.") })
    return () => { on = false; kit.current = null }
  }, [clientKey, secret])
  const pay = async () => { if (!kit.current) return; setBusy(true); setSaid(""); try { const r = await kit.current.stripe.confirmPayment({ elements: kit.current.elements, redirect: "if_required", confirmParams: { return_url: location.href } }); if (r.error) setSaid(r.error.message ?? "The card was refused."); else await ask() } catch { setSaid("We couldn’t see if it went through. Look at the invoice before you try again.") } finally { setBusy(false) } }
  return <div className="flex flex-col gap-4"><div ref={box} className="min-h-60" />{!ready && !said && <p className="text-muted-foreground">Opening the card form</p>}{said && <p role="alert" className="font-semibold text-destructive">{said}</p>}<Button personOnly disabled={!ready || busy} className="h-11.5" onClick={pay}>{busy ? "Paying" : `Pay ${money(amount)}`}</Button></div>
}
