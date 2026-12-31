import { notFound } from "next/navigation"

import { source } from "@/data"
import { requireSession } from "@/lib/session"
import { ChartSheet } from "./chart-sheet"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; step?: string }> }
/** Reads one chart and shows it. A person who may not see it gets the same page as for a chart that isn't there. */
export async function OpenChart({ params, searchParams, over }: Props & { over?: boolean }) {
  const me = await requireSession(), { id } = await params, { tab, step } = await searchParams, chart = await source().chart(me, id)
  if (!chart) notFound()
  const people = (await source().patients(me)).map((p) => ({ id: p.id, name: p.name, face: p.face })), n = Number(step)
  return <ChartSheet key={chart.id} chart={chart} people={people} me={{ name: me.name, npi: me.npi, clinician: me.rights.includes("sign") }} tab={tab} step={n >= 1 && n <= 4 ? n - 1 : 0} over={over} />
}
