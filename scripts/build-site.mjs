// Finishes dist/docs for opensal.dev: HTML for every page, the registry under /r, the sitemap, and the headers every page is served with.
import { createHash } from "node:crypto"
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

const OUT = "dist/docs", { homepage } = JSON.parse(readFileSync("registry.config.json", "utf8"))
if (JSON.parse(readFileSync("public/r/button.json", "utf8")).registryDependencies.some((d) => !d.startsWith(`${homepage}/r/`))) throw new Error("The registry was built for another address. Run `npm run registry` first.")
cpSync("public/r", `${OUT}/r`, { recursive: true })

// ---- HTML for every page, so a search engine and a slow phone get the words without running anything ----
const { DOCS, draw, docAt, fileOf, MOVED, llms, llmsFull, markdown, mdOf, PATHS, seo, SITE } = await import(pathToFileURL(resolve("dist/docs-server/server.js"))), shell = readFileSync(`${OUT}/index.html`, "utf8"), manifest = JSON.parse(readFileSync(`${OUT}/.vite/manifest.json`, "utf8"))
if (SITE !== homepage) throw new Error("docs/seo.ts and registry.config.json name different addresses")
const text = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
/** The scripts a page asks for next, so the browser can fetch them at once. */
function scripts(path) {
  const doc = docAt(path), wants = path === "/" ? ["home/home.tsx"] : path === "/templates/full-ehr" ? ["pages/template.tsx"] : doc ? ["pages/item.tsx", `generated/pages/${doc.kind}-${doc.name}.json`, ...(doc.kind === "web" ? [`examples/${doc.name}.tsx`] : [])] : ["/components", "/react-native"].includes(path) ? ["pages/gallery.tsx"] : [`pages/${fileOf(path)}.tsx`]
  const main = new Set(manifest["index.html"].imports), files = new Set(), add = (key) => { const m = manifest[key]; if (!m || main.has(key) || files.has(m.file)) return; files.add(m.file); (m.imports ?? []).forEach(add) }
  wants.forEach(add); return [...files].filter((f) => f.endsWith(".js"))
}
function head(path) {
  // A new picture gets a new address, so a site that kept the old one asks again.
  const s = seo(path), url = SITE + path, picture = `${SITE}${s.picture}?v=${createHash("sha256").update(readFileSync(OUT + s.picture)).digest("hex").slice(0, 8)}`, title = text(s.shared), alt = text(s.alt), about = text(s.description)
  return [`<title>${text(s.title)}</title>`, `<meta name="description" content="${text(s.description)}" />`, `<link rel="canonical" href="${url}" />`, `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta property="og:type" content="${s.type}" />`, `<meta property="og:site_name" content="OpenSal UI" />`, `<meta property="og:locale" content="en_US" />`, `<meta property="og:title" content="${title}" />`, `<meta property="og:description" content="${about}" />`, `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${picture}" />`, `<meta property="og:image:type" content="image/jpeg" />`, `<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`, `<meta property="og:image:alt" content="${alt}" />`, ...(s.type === "article" ? [`<meta property="article:section" content="${text(s.section)}" />`] : []),
    `<meta name="twitter:card" content="summary_large_image" />`, `<meta name="twitter:title" content="${title}" />`, `<meta name="twitter:description" content="${about}" />`, `<meta name="twitter:image" content="${picture}" />`, `<meta name="twitter:image:alt" content="${alt}" />`,
    `<link rel="alternate" type="text/markdown" title="This page as Markdown" href="${s.text}" />`,
    // Facts for a search engine. The browser never runs this, and "<" is written so it can't end the tag.
    `<script type="application/ld+json">${JSON.stringify(s.data).replace(/</g, "\\u003c")}</script>`,
    ...scripts(path).map((f) => `<link rel="modulepreload" href="/${f}" />`)].join("\n    ")
}
const fill = (headHtml, page) => shell.replace(/<!--head-->[\s\S]*?<!--\/head-->/, () => headHtml).replace("<!--page-->", () => page), write = (file, body) => { mkdirSync(dirname(join(OUT, file)), { recursive: true }); writeFileSync(join(OUT, file), body) }
for (const path of PATHS) {
  const { html, missing } = await draw(path)
  if (missing) throw new Error(`${path} has no page`)
  if (!existsSync(`${OUT}${seo(path)?.picture}`)) throw new Error(`${path} has no picture to share. Run \`npm run docs:pictures\`.`)
  // /components/allergies is served from components/allergies.html, with no slash at the end.
  write(path === "/" ? "index.html" : `${path.slice(1)}.html`, fill(head(path), html))
  write(mdOf(path).slice(1), await markdown(path))
}
write("404.html", fill('<title>Page not found | OpenSal UI</title>\n    <meta name="robots" content="noindex" />', (await draw("/404")).html))
write("preview.html", fill('<title>Example | OpenSal UI</title>\n    <meta name="robots" content="noindex" />', ""))
rmSync(`${OUT}/.vite`, { recursive: true })
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${PATHS.map((p) => `  <url><loc>${SITE}${p}</loc><image:image><image:loc>${SITE}${seo(p).picture}</image:loc></image:image></url>`).join("\n")}\n</urlset>\n`)
write("robots.txt", `# Everybody is welcome: search engines, and AI agents too.\n# For an agent: ${SITE}/llms.txt lists every page, and each page has a Markdown version with .md after its address.\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

// ---- For agents ----
write("llms.txt", llms()); write("llms-full.txt", await llmsFull(readdirSync("plugin/skills").sort().map((n) => readFileSync(`plugin/skills/${n}/SKILL.md`, "utf8"))))
// Pages that moved, and items, which used to be under /items.
write("_redirects", `${Object.entries(MOVED).flatMap(([from, to]) => [`${from} ${to} 301`, `${from}.md ${to}.md 301`]).join("\n")}
/r/data-clinikehr.json /r/data-clinikapi.json 301
/skills/connect-clinikehr.md /skills/connect-clinikapi.md 301
${DOCS.filter((d) => d.kind === "native" && !DOCS.some((w) => w.kind === "web" && w.name === d.name)).map((d) => `/items/${d.name}.md ${d.path}.md 301`).join("\n")}\n/items/:file /components/:file 301\n`)

// Only our own scripts run. The two outside addresses take a counted visit, after somebody allowed it (docs/visits.tsx), and give its settings. Styles written on an element are allowed, because charts and drawings place things that way.
const POLICY = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self' https://eu.i.posthog.com https://eu-assets.i.posthog.com; worker-src 'self' blob:; frame-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'"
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
  X-Robots-Tag: noindex
/*.md
  Content-Type: text/markdown; charset=utf-8
  Access-Control-Allow-Origin: *
  X-Robots-Tag: noindex
/llms*
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *
  X-Robots-Tag: noindex
`)
console.log(`site: ${PATHS.length} pages, the registry, the sitemap and headers for ${homepage} in ${OUT}`)
