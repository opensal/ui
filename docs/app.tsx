// One page, whoever draws it: the build, for search engines and a fast first look, and then the browser.
import * as React from "react"
import { ShapeProvider } from "@/components/opensal/shared/shape"
import { docAt } from "./content"
import { DocsLayout, Search, SiteLayout } from "./layout"
import { TOOLS_LIST, toolPath } from "./coding-tools"
import { useSiteLook } from "./theme"
import { MOVED, type PageFile, placeAt, sectionOf, tidy } from "./routes"

/** A page with everything it needs, so it can be drawn at once. */
export interface View { path: string; title: string; lead?: string; body: React.ReactNode; missing?: boolean }
export const LEADS: Record<string, string> = {
  "/components": "Everything in the library, for the web and for phones. They share one look and the same rules.",
  "/react-native": "The same names, statuses and rules, drawn for a phone. Everything to press is at least 44 points.",
  "/docs": "Everything you need to build your own health app: the screens, the rules behind them and a way in for AI agents.",
  "/docs/safety-rules": "Health software has rules a general library doesn’t know about. These hold in every component, on the web and on phones, and each one has a test.",
  "/docs/theming": "Everything is flat: solid fills and thin lines, with one soft shadow for what floats over the page. Colors, corners and type come from one file, for the web and for phones.",
  "/docs/design-system": "The sizes, spaces, shapes and habits behind every screen, in pixels.",
  "/docs/colors": "A small set of names with a job each, in light and dark, with the contrast measured.",
  "/docs/dark-mode": "One class turns everything dark, for night shifts, dark rooms and people who like it better.",
  "/docs/animation": "Movement that explains a change, and the things in a chart that must never move.",
  "/docs/composition": "How the parts, the clinical components and the screens fit together, and how to make your own from them.",
  "/docs/accessibility": "The components are built toward WCAG 2.2 AA. That is a target we test against, not a certificate, and your own pages decide the result.",
  "/releases": "What changed for you, newest first.",
  "/privacy": "What opensal.dev collects, why, and the choices you have.",
  "/docs/installation": "From an empty project to your first clinical screen in a few minutes.",
  "/docs/installation/nextjs": "Add clinical components to a Next.js app with the App Router, and give them records from your server.",
  "/docs/installation/vite": "Add clinical components to a React app made with Vite.",
  "/docs/installation/expo": "Every phone version has `-native` after its name. The clinical components are whole screens there, with one main action at the bottom.",
  "/docs/installation/shadcn": "Add any web item from our registry with the shadcn CLI, and know what you give up.",
  "/docs/mcp": "Let your coding agent look up every component and check its own work. The server only reads the library, and takes no keys or patient details.",
  "/docs/mcp/skills": "Step by step playbooks for the jobs that go wrong most often, for your coding agent to follow.",
  "/docs/build/full-ehr-app": "The Full EHR template is a complete Next.js app made with these components, from sign-in to reports.",
  "/docs/build/provider-app": "The Provider app template is a complete Expo app for doctors, nurse practitioners and other providers. It fits a phone and a tablet, light and dark.",
  "/docs/build/book-a-doctor": "The Book a doctor template is a complete Expo app where people find a doctor and book a visit. It fits a phone, a tablet and a computer, light and dark.",
  "/docs/build/patient-portal": "The Patient portal template is a complete Expo app where patients see their own record and do what comes before a visit. It fits a phone, a tablet and a computer, light and dark.",
  "/docs/build/patient-chart": "Put a patient’s record on one page, with the parts that matter first and the rules already in them.",
  "/docs/build/intake-forms": "Ask a patient what you need to know before the visit, on their own phone, without choosing any answer for them.",
  "/docs/build/video-visits": "A telehealth visit with your notes beside it, on the video service you choose.",
  "/docs/build/esignature": "Let a patient sign a consent or a form, drawn or typed, on the web or on a phone.",
  "/docs/build/cms-1500-claims": "Fill in a CMS-1500 claim form from your own records, check it, and send it wherever you bill.",
  "/docs/build/staff-sign-in": "The Full EHR template comes with a real sign-in for clinic staff. It runs in your app and on your own database, and you can put another service in its place.",
  "/docs/build/ai-agents": "In the UI SDK edition, an agent can read the screen and help fill it in. It does nothing until your app switches it on. Whatever it can read goes to the model you connect, so make sure you are allowed to send it there first.",
  "/docs/data": "An adapter is one plain object that connects the screens to your backend. You say what it can do, and a form only appears where your backend can take it.",
  "/docs/data/clinikapi": "Use the headless EHR API as the backend of your app, with these components as its screens.",
  "/docs/data/clinikapi-nextjs": "From an empty folder to a working patient chart on ClinikAPI, with made-up patients.",
  "/docs/data/fhir": "Read a chart from a FHIR R4 server, and save to it, as far as the server and the person allow.",
  "/docs/data/smart-on-fhir": "Open your app from inside a hospital’s record system, or let people sign in from your own site. The tokens stay on your server.",
  "/docs/data/stedi": "Check a patient’s coverage and send professional claims through Stedi, from the same screens.",
  ...Object.fromEntries(TOOLS_LIST.map((t) => [toolPath(t), t.lead])),
}
const FILES: Record<PageFile, () => Promise<{ default: Record<string, () => React.ReactNode> }>> = {
  overview: () => import("./pages/overview"), design: () => import("./pages/design"), install: () => import("./pages/install"), mcp: () => import("./pages/mcp"), build: () => import("./pages/build"), data: () => import("./pages/data"),
  releases: async () => { const { default: Releases } = await import("./pages/releases"); return { default: { "/releases": Releases } } },
  privacy: async () => { const { default: Privacy } = await import("./pages/privacy"); return { default: { "/privacy": Privacy } } },
}
export const fileOf = (path: string): PageFile | undefined => (path === "/releases" ? "releases" : path === "/privacy" ? "privacy" : sectionOf(path)?.file)
export async function view(address: string): Promise<View> {
  const asked = tidy(address), path = MOVED[asked] ?? asked, doc = docAt(path), place = placeAt(path), file = fileOf(path), lead = LEADS[path]
  if (path === "/") { const { default: Home } = await import("./home/home"); return { path, title: "OpenSal UI", body: <Home /> } }
  if (path === "/templates/full-ehr") { const { default: Template } = await import("./pages/template"); return { path, title: "Full EHR template", body: <Template /> } }
  if (doc) { const { default: Item, load } = await import("./pages/item"), data = await load(doc); return { path, title: doc.title, lead: doc.description, body: <Item key={path} doc={doc} data={data} /> } }
  if (path === "/components" || path === "/react-native") { const { default: Gallery } = await import("./pages/gallery"); return { path, title: path === "/components" ? "Components" : "React Native", lead, body: <Gallery key={path} kind={path === "/components" ? "web" : "native"} /> } }
  if (place && file) { const Page = (await FILES[file]()).default[path]; return { path, title: place.title, lead, body: <Page key={path} /> } }
  return { path, title: "This page isn’t here", lead: "It may have been renamed. Try searching for it.", missing: true, body: <p><a className="font-semibold text-accent-foreground hover:underline" href="/components">See every component</a></p> }
}
export function App({ now, go }: { now: View; go: (path: string) => void }) {
  return <ShapeProvider shape={useSiteLook().shape}><Search go={go}>{now.lead === undefined ? <SiteLayout>{now.body}</SiteLayout> : <DocsLayout path={now.path} title={now.title} lead={now.lead} go={go}>{now.body}</DocsLayout>}</Search></ShapeProvider>
}
