import type { NextConfig } from "next"

const config: NextConfig = {
  poweredByHeader: false,
  // The Dockerfile asks for a folder that runs without the rest of the packages.
  output: process.env.BUILD_FOR === "docker" ? "standalone" : undefined,
  // The biggest file, in the browser and on the server: see lib/upload.ts. A host that takes less says so in UPLOAD_LIMIT.
  env: { MOST_UPLOAD: process.env.UPLOAD_LIMIT || "20000000" },
  // A signed form for an insurer can have 20 MB.
  experimental: { serverActions: { bodySizeLimit: "21mb" } },
  // The rule about scripts is in proxy.ts, because it changes with every page.
  headers: async () => [{ source: "/:path*", headers: [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "same-origin" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self), geolocation=()" },
    // A shared computer must not show a patient's page again from its cache.
    { key: "Cache-Control", value: "private, no-store" },
  ] }, { source: "/_next/static/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],
}
export default config
