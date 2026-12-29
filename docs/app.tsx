// One page, whoever draws it: the build, for search engines and a fast first look, and then the browser.
import * as React from "react"
import { docAt } from "./content"
import { DocsLayout, Search, SiteLayout } from "./layout"
import { PLACES, tidy } from "./routes"

/** A page with everything it needs, so it can be drawn at once. */
export interface View { path: string; title: string; lead?: string; body: React.ReactNode; missing?: boolean }
export const LEADS: Record<string, string> = {
  "/docs": "From an empty project to your first clinical screen in a few minutes.",
  "/components": "Everything in the library, for the web and for phones. They share one look and the same rules.",
  "/react-native": "The same names, statuses and rules, drawn for a phone. Everything to press is at least 44 points.",
  "/docs/coding-agents": "Let Claude Code, Grok Build (Cursor), VS Code or Codex look up every component and check its own work.",
  "/releases": "What changed for you, newest first.",
  "/docs/safety-rules": "Health software has rules a general library doesn’t know about. These hold in every component, on the web and on phones, and each one has a test.",
  "/docs/agents-in-your-app": "In the UI SDK edition, an agent can read the screen and help fill it in. It does nothing until your app switches it on. Whatever it can read goes to the model you connect, so make sure you are allowed to send it there first.",
  "/docs/your-data": "An adapter is one plain object that connects the blocks to your backend. You say what it can do, and a form only appears where your backend can take it.",
  "/docs/react-native": "Every phone version has `-native` after its name. The clinical blocks are whole screens there, with one main action at the bottom.",
  "/docs/full-ehr-app": "The Full EHR template is a complete Next.js app made with these components, from sign-in to reports.",
  "/docs/theming": "Everything is flat: solid fills and thin lines, with one soft shadow for what floats over the page. Colors, corners and type come from one file, for the web and for phones.",
  "/docs/accessibility": "The components are built toward WCAG 2.2 AA. That is a target we test against, not a certificate, and your own pages decide the result.",
}
export async function view(address: string): Promise<View> {
  const path = tidy(address), doc = docAt(path), place = PLACES.find((p) => p.path === path), lead = LEADS[path]
  if (path === "/") { const { default: Home } = await import("./home/home"); return { path, title: "OpenSal UI", body: <Home /> } }
  if (path === "/templates/full-ehr") { const { default: Template } = await import("./pages/template"); return { path, title: "Full EHR template", body: <Template /> } }
  if (doc) { const { default: Item, load } = await import("./pages/item"), data = await load(doc); return { path, title: doc.title, lead: doc.description, body: <Item key={path} doc={doc} data={data} /> } }
  if (path === "/components" || path === "/react-native") { const { default: Gallery } = await import("./pages/gallery"); return { path, title: path === "/components" ? "Components" : "React Native", lead, body: <Gallery key={path} kind={path === "/components" ? "web" : "native"} /> } }
  if (path === "/docs") { const { default: Start } = await import("./pages/start"); return { path, title: "Start here", lead, body: <Start /> } }
  if (path === "/docs/coding-agents") { const { default: Page } = await import("./pages/coding-agents"); return { path, title: "Coding agents", lead, body: <Page /> } }
  if (path === "/releases") { const { default: Page } = await import("./pages/releases"); return { path, title: "Releases", lead, body: <Page /> } }
  if (place) { const { default: guides } = await import("./pages/guides"), Page = guides[path]; return { path, title: place.title, lead, body: <Page /> } }
  return { path, title: "This page isn’t here", lead: "It may have been renamed. Try searching for it.", missing: true, body: <p><a className="font-semibold text-accent-foreground hover:underline" href="/components">See every component</a></p> }
}
export function App({ now, go }: { now: View; go: (path: string) => void }) {
  return <Search go={go}>{now.lead === undefined ? <SiteLayout>{now.body}</SiteLayout> : <DocsLayout path={now.path} title={now.title} lead={now.lead} go={go}>{now.body}</DocsLayout>}</Search>
}
