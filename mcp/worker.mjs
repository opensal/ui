// The hosted server, on Cloudflare Workers at mcp.opensal.dev. It only reads its own catalog. Nothing about a caller is stored or logged.
import { createHandler } from "./http.mjs"
import catalog from "../dist/mcp/catalog.json" with { type: "json" }

// Made once for each running copy, not for each request. Many people can share one address, as they do with Claude on the web, so the limits are high.
const ready = createHandler(catalog, { perMinute: 600, perDay: 200_000, addressOf: (request) => request.headers.get("cf-connecting-ip") ?? undefined })
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname !== "/" && pathname !== "/mcp") return new Response("There is nothing at this address. The server is at https://mcp.opensal.dev/\n", { status: 404 })
    // A person who opens the address in a browser gets the instructions.
    if (request.method === "GET" && request.headers.get("accept")?.includes("text/html")) return Response.redirect("https://opensal.dev/docs/coding-agents", 302)
    // Cloudflare sets this address itself, so a caller can't make one up. The count is shared by every copy in one location.
    const { success } = await env.PER_MINUTE.limit({ key: request.headers.get("cf-connecting-ip") ?? "unknown" })
    if (!success) return new Response(null, { status: 429, headers: { "retry-after": "60", "access-control-allow-origin": "*" } })
    return (await ready)(request)
  },
}
