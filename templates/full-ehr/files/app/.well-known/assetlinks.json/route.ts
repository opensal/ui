import { androidApp } from "@/lib/phone-apps"

export const dynamic = "force-dynamic"
/** Android reads this to see which app may use the passkeys of this address. Google asks for both words, also when the app opens no links. */
export function GET() { const app = androidApp(); return app ? Response.json([{ relation: ["delegate_permission/common.handle_all_urls", "delegate_permission/common.get_login_creds"], target: { namespace: "android_app", package_name: app.name, sha256_cert_fingerprints: app.keys } }]) : new Response(null, { status: 404 }) }
