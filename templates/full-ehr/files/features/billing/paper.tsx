import type { Invoice } from "@/data/billing"
import { amounts, lineTotal, money } from "@/data/money"
import { cn } from "@/components/opensal/lib/utils"
import { longDay } from "@/lib/day"
import { useClinic } from "../parts/clinic"
import { Logo } from "../parts/logo"

const Row = ({ label, value }: { label: string; value: string }) => <div className="flex min-h-11 items-center justify-between gap-4 border-t border-border"><span className="text-muted-foreground">{label}</span><span className="font-semibold tabular-nums">{value}</span></div>
/** The invoice as the patient gets it. */
export function InvoicePaper({ invoice: i, className }: { invoice: Invoice; className?: string }) {
  const clinic = useClinic(), t = amounts(i), small = "text-[13px]/4.5 text-muted-foreground", ways = [i.ways.online && "online with the secure link we send you", i.ways.desk && "at the front desk", i.ways.mail && `with a check to ${clinic.address.split(",")[0]}`].filter(Boolean)
  return (
    <article aria-label={`Invoice ${i.id}`} className={cn("mx-auto flex w-full max-w-205 flex-col gap-5 rounded-[24px] border border-border bg-card px-5 py-6 sm:p-10", className)}>
      <div className="flex flex-wrap items-start justify-between gap-4"><div className="flex items-center gap-2.5"><Logo /><span><b className="text-[17px]/6 font-semibold">{clinic.name}</b><span className={cn("block", small)}>{clinic.address}<br />{clinic.phone}</span></span></div><div className="sm:text-right"><b className="text-[26px]/8 font-semibold">Invoice</b><span className="block text-muted-foreground tabular-nums">Number {i.id}</span></div></div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3"><span className="max-sm:col-span-2"><span className={small}>Bill to</span><b className="block font-semibold">{i.who.name}</b><span className={small}>{i.who.address}</span></span><span><span className={small}>Date</span><b className="block font-semibold tabular-nums">{longDay(i.date)}</b></span><span><span className={small}>Pay by</span><b className="block font-semibold tabular-nums">{longDay(i.due)}</b></span></div>
      <div>{i.lines.length ? i.lines.map((l, k) => <div key={k} className="flex min-h-13.5 items-center justify-between gap-4 border-t border-border py-1.5"><span><b className="block font-semibold">{l.what || "No name yet"}</b><span className={small}>{[l.code && `Code ${l.code}${l.modifier ? `, modifier ${l.modifier}` : ""}`, l.quantity > 1 && `x ${l.quantity}`, l.off > 0 && `${l.off}% off`].filter(Boolean).join(" ")}</span></span><b className="font-semibold tabular-nums">{money(lineTotal(l))}</b></div>) : <p className="py-4 text-muted-foreground">No lines yet.</p>}</div>
      <div className="ml-auto w-full max-w-75"><Row label="Services" value={money(t.services)} />{t.linesOff + t.off > 0 && <Row label="Discounts" value={money(-t.linesOff - t.off)} />}{t.tax > 0 && <Row label="Tax" value={money(t.tax)} />}{t.insurance > 0 && <Row label={i.insurancePart === null ? "Insurance part, estimate" : "Insurance part"} value={money(-t.insurance)} />}{t.takenOff > 0 && <Row label="Taken off" value={money(-t.takenOff)} />}{t.paid > 0 && <Row label="Paid" value={money(-t.paid)} />}<div className="flex min-h-14.5 items-center justify-between border-t-2 border-foreground"><b className="text-base/6 font-semibold">You pay</b><b className="text-[26px]/8 font-bold tabular-nums">{money(t.due)}</b></div></div>
      {i.note && <p className="whitespace-pre-line">{i.note}</p>}
      <div className="rounded-[18px] bg-background px-4.5 py-4"><b className="font-semibold">How to pay</b><p>{ways.length ? `Pay ${ways.join(", or ")}. ` : ""}Questions? Call {clinic.phone}.</p></div>
    </article>
  )
}
