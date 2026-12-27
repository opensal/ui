// Finishes dist/docs for opensal.dev: the docs, the registry under /r, and the headers every page is served with.
import { cpSync, readFileSync, writeFileSync } from "node:fs"

const OUT = "dist/docs", { homepage } = JSON.parse(readFileSync("registry.config.json", "utf8"))
if (JSON.parse(readFileSync("public/r/button.json", "utf8")).registryDependencies.some((d) => !d.startsWith(`${homepage}/r/`))) throw new Error("The registry was built for another address. Run `npm run registry` first.")
cpSync("public/r", `${OUT}/r`, { recursive: true })
// Only our own scripts run. Styles written on an element are allowed, because charts and drawings place things that way.
const POLICY = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'"
writeFileSync(`${OUT}/_headers`, `/*
  Content-Security-Policy: ${POLICY}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/r/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=300
/items/*
  Access-Control-Allow-Origin: *
/llms*
  Access-Control-Allow-Origin: *
`)
writeFileSync(`${OUT}/404.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found | OpenSal UI</title><body style="font:16px/1.5 system-ui;margin:15vh auto;max-width:32rem;padding:0 1.5rem"><h1>Page not found</h1><p>There is nothing at this address. <a href="/">Go to the docs</a>.</p></body></html>\n`)
writeFileSync(`${OUT}/robots.txt`, "User-agent: *\nAllow: /\n")
console.log(`site: docs, registry and headers for ${homepage} in ${OUT}`)
