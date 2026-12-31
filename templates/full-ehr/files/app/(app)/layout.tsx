import { source } from "@/data"
import { WhileChart } from "@/features/chart/while-chart"
import { AppFrame } from "@/features/frame/app-frame"
import { ClinicProvider } from "@/features/parts/clinic"
import { lockAfter, requireSession } from "@/lib/session"

export default async function AppLayout({ children, chart }: { children: React.ReactNode; chart: React.ReactNode }) {
  const me = await requireSession(), clinic = await source().clinicCard()
  return <ClinicProvider clinic={clinic}><AppFrame me={{ name: me.name, initials: me.initials, rights: me.rights, lock: await lockAfter(), clinic: { ...me.clinic, name: clinic.name } }}>{children}<WhileChart>{chart}</WhileChart></AppFrame></ClinicProvider>
}
