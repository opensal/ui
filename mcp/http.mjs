// The same server for a public address. It takes a web standard Request and keeps no session, no log and no account.
import { createMcpHandler } from "@modelcontextprotocol/server"
import { serverFactory } from "./server.mjs"

const quiet = { debug() {}, info() {}, warn() {}, error() {} }, HEADERS = { "access-control-allow-origin": "*", "x-content-type-options": "nosniff", "cache-control": "no-store" }
/**
 * `addressOf` says who is asking, from your host's own trusted value. A header the caller can write is not one.
 * The counts live in this process. With several, put a shared limit in front as well.
 */
export async function createHandler(catalog, { addressOf, perMinute = 60, perDay = 2000, now = Date.now } = {}) {
  const handler = createMcpHandler(await serverFactory(catalog), { maxRequestBodySize: 32768, maxSubscriptions: 0, logger: quiet }), seen = new Map()
  const over = (who) => {
    const t = now(), s = seen.get(who) ?? { minute: t, m: 0, day: t, d: 0 }
    if (t - s.minute >= 60_000) { s.minute = t; s.m = 0 }
    if (t - s.day >= 86_400_000) { s.day = t; s.d = 0 }
    s.m++; s.d++; seen.delete(who); seen.set(who, s)
    // Forgets whoever has been quiet longest, so a flood of addresses can't fill the memory.
    if (seen.size > 10_000) seen.delete(seen.keys().next().value)
    return s.m > perMinute || s.d > perDay
  }
  const send = (status, more) => new Response(null, { status, headers: { ...HEADERS, ...more } })
  return async (request, host) => {
    if (request.method === "OPTIONS") return send(204, { "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type, accept, mcp-protocol-version, mcp-method, mcp-name", "access-control-max-age": "86400" })
    if (over(addressOf?.(request, host) ?? "unknown")) return send(429, { "retry-after": "60" })
    let response
    try { response = await handler.fetch(request) } catch { return send(500) }
    const headers = new Headers(response.headers); for (const [k, v] of Object.entries(HEADERS)) headers.set(k, v)
    return new Response(response.body, { status: response.status, headers })
  }
}
