import type { Metadata } from "next"

import { source } from "@/data"
import { Team } from "@/features/team/team"
import { realSignIn, requireSession } from "@/lib/session"

export const metadata: Metadata = { title: "Team" }
export default async function Page() {
  const me = await requireSession(), [team, more] = await Promise.all([source().team(me), source().teamRules(me)])
  return <Team real={realSignIn()} team={team} {...more} />
}
