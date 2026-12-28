import { source } from "@/data"
import { amounts, plain } from "@/data/money"
import { csv } from "@/lib/csv"
import { getSession } from "@/lib/session"

/** Lists as a spreadsheet file. Your source writes who took them, in its access log. */
export async function GET(_request: Request, { params }: { params: Promise<{ what: string }> }) {
  const me = await getSession(); if (!me) return new Response(null, { status: 401 })
  const { what } = await params; let rows: (string | number)[][]
  if (what === "invoices") rows = [["Invoice", "Patient", "Record", "Date", "Pay by", "Total", "Insurance part", "Paid", "Still to pay", "Status"], ...(await source().billing(me)).invoices.map((i) => { const t = amounts(i); return [i.id, i.who.name, i.who.record, i.date, i.due, plain(t.total), plain(t.insurance), plain(t.paid), plain(t.due), i.mark.text] })]
  else if (what === "insurer-payments") rows = [["Insurer", "Payment number", "Claim", "Patient", "Billed", "Plan price", "Paid", "Patient owes"], ...(await source().insurance(me)).payments.flatMap((p) => p.claims.map((c) => [p.plan, p.trace, c.id, c.name, plain(c.billed), plain(c.price), plain(c.paid), plain(c.owes)]))]
  else return new Response(null, { status: 404 })
  return new Response(`\uFEFF${csv(rows)}`, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${what}.csv"`, "cache-control": "private, no-store" } })
}
