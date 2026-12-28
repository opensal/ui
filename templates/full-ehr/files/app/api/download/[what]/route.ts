import { source } from "@/data"
import { amounts, plain } from "@/data/money"
import { ALSO, HAVE, PERIODS, SPLIT } from "@/data/reports"
import { csv } from "@/lib/csv"
import { getSession } from "@/lib/session"

/** Lists as a spreadsheet file. Your source writes who took them, in its access log. */
export async function GET(request: Request, { params }: { params: Promise<{ what: string }> }) {
  const me = await getSession(); if (!me) return new Response(null, { status: 401 })
  const { what } = await params, ask = new URL(request.url).searchParams; let rows: (string | number)[][]
  if (what === "invoices") rows = [["Invoice", "Patient", "Record", "Date", "Pay by", "Total", "Insurance part", "Paid", "Still to pay", "Status"], ...(await source().billing(me)).invoices.map((i) => { const t = amounts(i); return [i.id, i.who.name, i.who.record, i.date, i.due, plain(t.total), plain(t.insurance), plain(t.paid), plain(t.due), i.mark.text] })]
  else if (what === "insurer-payments") rows = [["Insurer", "Payment number", "Claim", "Patient", "Billed", "Plan price", "Paid", "Patient owes"], ...(await source().insurance(me)).payments.flatMap((p) => p.claims.map((c) => [p.plan, p.trace, c.id, c.name, plain(c.billed), plain(c.price), plain(c.paid), plain(c.owes)]))]
  else if (what === "report") { const r = await source().reports(me), o = r.overview[PERIODS.find((p) => p === ask.get("period")) ?? "Month"]; rows = [["What", "Which", "Amount"], ["Visits", o.name, o.visits[0]], ["Collected, %", o.name, o.collected[0]], ["Did not come", o.name, o.missed[0]], ["New patients", o.name, o.fresh[0]], ...o.money.points.map((p) => ["Money in, thousands", p.label, p.value]), ...o.claims.bars.map((b) => ["Claims that came back", b.label, b.value]), ...o.byClinician.map((b) => ["Visits by clinician", b.label, b.value]), ...o.times.map((b) => ["Minutes", b.label, b.value]), ...r.measures.map((m) => ["Quality of care, %", m.name, m.now])] }
  else if (what === "answer") { const have = HAVE.find((x) => x === ask.get("have")), also = ALSO.find((x) => x === ask.get("also")), split = SPLIT.find((x) => x === ask.get("split")); if (!have || !also || !split) return new Response(null, { status: 400 }); const a = await source().askReport(me, { have, also, split }); rows = [[split, "People"], ...a.parts.map((p) => [p.label, p.value]), ["All", a.people]] }
  else if (what === "people") rows = [["Patient", "Record", "Born", "Clinician", "Why"], ...(await source().peopleIn(me, (ask.get("of") ?? "").slice(0, 60))).map((p) => [p.who.name, p.who.record, p.who.born, p.doctor, p.why])]
  else if (what === "log") rows = [["When", "What", "About"], ...(await source().settings(me)).opened.map((x) => [x.at, x.what, x.detail])]
  else return new Response(null, { status: 404 })
  return new Response(`\uFEFF${csv(rows)}`, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${what}.csv"`, "cache-control": "private, no-store" } })
}
