import { source } from "@/data"
import { amounts, lineTotal, money } from "@/data/money"
import { longDay } from "@/lib/day"
import { fold, pdf } from "@/lib/pdf"
import { getSession } from "@/lib/session"

/** The invoice as a PDF, made on the server from what is saved there. `?save` downloads it. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await getSession(); if (!me) return new Response(null, { status: 401 })
  const i = await source().invoice(me, (await params).id); if (!i) return new Response(null, { status: 404 })
  const clinic = await source().clinicCard(), t = amounts(i), pages: Parameters<typeof pdf>[1] = [{ items: [], rules: [] }], page = () => pages[pages.length - 1]
  let y = 232; const room = (h: number) => { if (y + h > 740) { pages.push({ items: [], rules: [] }); y = 70 } }
  page().items.push({ text: clinic.name, x: 54, y: 70, size: 15, bold: true }, { text: clinic.address, x: 54, y: 87, size: 9.5 }, { text: clinic.phone, x: 54, y: 100, size: 9.5 }, { text: "Invoice", x: 558, y: 72, size: 20, bold: true, end: true }, { text: i.status === "draft" ? `Draft of ${i.id}` : `Number ${i.id}`, x: 558, y: 90, end: true }, { text: "Bill to", x: 54, y: 140, size: 9 }, { text: i.who.name, x: 54, y: 155, bold: true }, ...fold(i.who.address, 9.5, 220).map((text, k) => ({ text, x: 54, y: 169 + k * 13, size: 9.5 })), { text: "Date", x: 330, y: 140, size: 9 }, { text: longDay(i.date), x: 330, y: 155, bold: true }, { text: "Pay by", x: 450, y: 140, size: 9 }, { text: longDay(i.due), x: 450, y: 155, bold: true })
  for (const l of i.lines) { const names = fold(l.what, 10.5, 380), about = [l.code && `Code ${l.code}${l.modifier ? `, modifier ${l.modifier}` : ""}`, l.quantity > 1 && `x ${l.quantity}`, l.off > 0 && `${l.off}% off`].filter(Boolean).join("   "); room(names.length * 14 + 30); page().rules.push(y - 16); names.forEach((text, k) => page().items.push({ text, x: 54, y: y + k * 14, bold: true })); page().items.push({ text: money(lineTotal(l)), x: 558, y, end: true }); y += names.length * 14; if (about) { page().items.push({ text: about, x: 54, y, size: 9 }); y += 13 } y += 12 }
  const rows: [string, number][] = [["Services", t.services], ["Discounts", -t.linesOff - t.off], ["Tax", t.tax], [i.insurancePart === null ? "Insurance part, estimate" : "Insurance part", -t.insurance], ["Taken off", -t.takenOff], ["Paid", -t.paid]]
  room(180); page().rules.push(y - 16)
  for (const [text, v] of rows) if (v || text === "Services") { page().items.push({ text, x: 350, y }, { text: money(v), x: 558, y, end: true }); y += 19 }
  page().items.push({ text: "You pay", x: 350, y: y + 8, size: 13, bold: true }, { text: money(t.due), x: 558, y: y + 8, size: 16, bold: true, end: true }); y += 46
  for (const text of fold([i.note, `How to pay: ${[i.ways.online && "online with the secure link we send you", i.ways.desk && "at the front desk", i.ways.mail && `with a check to ${clinic.address.split(",")[0]}`].filter(Boolean).join(", or ")}. Questions? Call ${clinic.phone}.`].filter(Boolean).join("\n"), 10, 500)) { room(16); page().items.push({ text, x: 54, y, size: 10 }); y += 15 }
  return new Response(new Uint8Array(pdf(`Invoice ${i.id}`, pages)), { headers: { "content-type": "application/pdf", "content-disposition": `${new URL(request.url).searchParams.has("save") ? "attachment" : "inline"}; filename="invoice-${i.id.replace(/[^\w-]/g, "")}.pdf"`, "cache-control": "private, no-store", "x-content-type-options": "nosniff" } })
}
