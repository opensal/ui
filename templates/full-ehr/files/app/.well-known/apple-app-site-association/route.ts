import { appleApps } from "@/lib/phone-apps"

export const dynamic = "force-dynamic"
/** Apple reads this to see which app may use the passkeys of this address. */
export function GET() { const apps = appleApps(); return apps.length ? Response.json({ webcredentials: { apps } }) : new Response(null, { status: 404 }) }
