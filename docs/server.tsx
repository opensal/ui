// Draws a page as HTML while the site is built. No server runs afterwards.
import { prerender } from "react-dom/static"
import { App, view } from "./app"

export async function draw(path: string) {
  const now = await view(path), failed: unknown[] = []
  const { prelude } = await prerender(<App now={now} go={() => undefined} />, { onError: (e) => { failed.push(e) } })
  const html = await new Response(prelude as unknown as BodyInit).text()
  if (failed.length) throw failed[0]
  return { html, missing: !!now.missing }
}
export { llms, llmsFull, markdown, mdOf } from "./markdown"
export { DOCS } from "./content"
export { MOVED, PATHS } from "./routes"
export { fileOf } from "./app"
export { headline, seo, SITE } from "./seo"
export { docAt } from "./content"
