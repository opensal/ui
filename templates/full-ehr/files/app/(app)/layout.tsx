import { AppFrame } from "@/features/frame/app-frame"
import { requireSession } from "@/lib/session"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireSession()
  return <AppFrame me={{ name: me.name, initials: me.initials, clinic: me.clinic }}>{children}</AppFrame>
}
