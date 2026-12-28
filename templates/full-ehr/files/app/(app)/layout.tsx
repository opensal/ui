import { AppFrame } from "@/features/frame/app-frame"
import { requireSession } from "@/lib/session"

export default async function AppLayout({ children, chart }: { children: React.ReactNode; chart: React.ReactNode }) {
  const me = await requireSession()
  return <AppFrame me={{ name: me.name, initials: me.initials, clinic: me.clinic }}>{children}{chart}</AppFrame>
}
