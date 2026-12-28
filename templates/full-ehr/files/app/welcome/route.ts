import { redirect } from "next/navigation"

import { source } from "@/data"
import { FIRST, type FirstPage } from "@/data/settings"
import { requireSession } from "@/lib/session"

/** Where somebody lands after signing in: the page they chose in their settings. */
export async function GET() { const { first } = await source().settings(await requireSession()); redirect(Object.hasOwn(FIRST, first) ? (first as FirstPage) : "/") }
