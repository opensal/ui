"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/opensal/ui/button"
import type { PayPage as PayPageOf } from "@/data/billing"
import { money } from "@/data/money"
import type { PayStart } from "@/data/payments"
import { Note } from "../parts/form"
import { CheckIcon, InfoIcon, PadlockIcon } from "../parts/icons"
import { Logo } from "../parts/logo"
import { Facts } from "../parts/page"
import { useTask } from "../parts/use-task"
import { payByLink, settleLink } from "./actions"
import { PayForm } from "./pay"

/** Where a patient pays from the link they got. The card goes into the payment company's own page. */
export function PayPage({ phone, code, page, payment }: { phone: string; code: string; page: PayPageOf; payment?: string }) {
  const router = useRouter(), task = useTask(), [going, setGoing] = React.useState<PayStart | null>(null), [state, setState] = React.useState<"" | "asking" | "paid" | "waiting">(page.paid ? "paid" : payment ? "asking" : "")
  // They came back from the payment company. Ask it what happened, a few times, because it can take a moment.
  React.useEffect(() => { if (!payment || page.paid) return; let on = true, left = 5; const ask = async () => { const s = await settleLink(code, payment).catch(() => "waiting" as const); if (!on) return; if (s === "paid") setState("paid"); else if (s === "failed") setState(""); else if (--left) setTimeout(() => { if (on) void ask() }, 2000); else setState("waiting") }; void ask(); return () => { on = false } }, [code, payment, page.paid])
  const start = () => task.run(async () => { const p = await payByLink(code); if (!p) { router.refresh(); return } if (p.kind === "page") location.assign(p.url); else setGoing(p) })
  return <main className="@container/page flex min-h-svh flex-col items-center bg-background px-3.5 py-5 text-base/6 text-foreground sm:py-10"><div className="flex w-full max-w-107.5 flex-col gap-4 rounded-[32px] border border-border bg-card p-5 sm:p-6"><div className="flex items-center gap-2.5 pb-2"><Logo /><b className="flex-1 font-semibold">{page.clinic}</b></div>
    {state === "paid" ? <><h1 className="text-[26px]/8 font-semibold tracking-[-0.5px]">Thank you, it is paid</h1><Note hue="green" icon={CheckIcon}>Invoice {page.invoice} is paid. You can close this page.</Note></>
      : state === "asking" ? <><h1 className="text-[26px]/8 font-semibold tracking-[-0.5px]">One moment</h1><p role="status">We are asking the payment company if it went through.</p></>
        : <><div><h1 className="text-[26px]/8 font-semibold tracking-[-0.5px]">Pay your invoice</h1><p className="text-muted-foreground">Hello {page.name}. You can pay here without an account.</p></div><b className="text-[42px]/12 font-bold tracking-[-1.2px] tabular-nums">{money(page.due)}</b><Facts items={[{ label: "Invoice", value: page.invoice }, { label: "Pay by", value: page.payBy }]} />{state === "waiting" && <Note hue="amber" icon={InfoIcon}><b className="font-semibold">It is still on its way.</b> Don’t pay again. We write to you when it is in.</Note>}
          {going ? <PayForm start={going} onPaid={() => { setGoing(null); setState("paid") }} onStop={() => setGoing(null)} settle={(id) => settleLink(code, id)} /> : state !== "waiting" && <Button personOnly className="h-13 w-full text-base/5" disabled={task.busy} onClick={start}>Pay {money(page.due)}</Button>}<Note icon={PadlockIcon}>Your card goes to the payment company. The clinic never sees the number.</Note><p className="text-[13px]/4.5 text-muted-foreground">Questions about this bill? Call {phone}.</p></>}</div></main>
}
