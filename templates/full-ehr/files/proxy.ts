import { NextResponse, type NextRequest } from "next/server"

/** Where the browser may connect for a video call. Only the address in LIVEKIT_URL, and in its cloud the servers near each person. */
function video() {
  try { const { host } = new URL(process.env.LIVEKIT_URL ?? ""), at = host.endsWith(".livekit.cloud") ? "*.livekit.cloud" : host; return ` https://${at} wss://${at}` } catch { return "" }
}
/** Runs before every page. It gives the page's own scripts a word that changes each time, so no other script can run. */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID()), dev = process.env.NODE_ENV === "development"
  const rules = [
    "default-src 'self'", `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:",
    `connect-src 'self'${video()}${dev ? " ws:" : ""}`, "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
  ].join("; ")
  const headers = new Headers(request.headers)
  headers.set("x-nonce", nonce); headers.set("content-security-policy", rules)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set("content-security-policy", rules)
  return response
}
export const config = { matcher: [{ source: "/((?!_next/static|_next/image|favicon.ico|icon.svg).*)", missing: [{ type: "header", key: "next-router-prefetch" }] }] }
