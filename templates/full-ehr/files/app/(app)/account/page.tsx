import type { Metadata } from "next"

import { source } from "@/data"
import { Account, type Part } from "@/features/account/account"
import { requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Account and settings" }
export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const me = await requireSession(), [settings, team, { page }] = await Promise.all([source().settings(me), source().team(me), searchParams])
  return <Account settings={settings} team={team} part={(["profile", "security", "notifications", "clinic", "staff", "services", "hours", "templates", "connections", "log"] as Part[]).find((p) => p === page) ?? null} />
}
