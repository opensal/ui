// Every page has an address of its own, and its own HTML. Nothing after a # decides what a page is.
import { AdjustIcon, AgentIcon, CompassIcon, HeartPulseIcon, RefreshIcon, SmartphoneIcon, UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { CalendarIcon, DownloadIcon, EditIcon, FileIcon, HomeIcon, LinkIcon, LockIcon, MessageIcon, MoonIcon, SunIcon, UserIcon, type IconShape } from "@/components/opensal/shared/icons"
import { BrowserIcon, CodeIcon, ColumnsIcon } from "@/components/opensal/shared/main-icons"
import { toolPath, TOOLS_LIST } from "./coding-tools"
import { DOCS, WEB } from "./content"

export interface Place { path: string; title: string; icon: IconShape; detail: string }
/** Which file draws a page, so a page only brings its own. */
export type PageFile = "overview" | "design" | "install" | "mcp" | "build" | "data" | "releases" | "privacy"
export interface Section { title: string; file: PageFile; pages: Place[] }
export const SECTIONS: Section[] = [
  { title: "Overview", file: "overview", pages: [
    { path: "/docs", title: "Introduction", icon: CompassIcon, detail: "What it is, and where it stands." },
    { path: "/docs/safety-rules", title: "Safety rules", icon: LockIcon, detail: "What stays with you." },
    { path: "/docs/accessibility", title: "Accessibility", icon: UserCircleIcon, detail: "Keyboard, contrast, motion." },
    { path: "/releases", title: "Changelog", icon: RefreshIcon, detail: "What changed for you." },
  ] },
  { title: "Design", file: "design", pages: [
    { path: "/docs/design-system", title: "Design system", icon: BrowserIcon, detail: "Type, spacing, grid, shapes, icons." },
    { path: "/docs/theming", title: "Theming", icon: AdjustIcon, detail: "Color, type and shape." },
    { path: "/docs/colors", title: "Colors", icon: SunIcon, detail: "Every color, and its job." },
    { path: "/docs/dark-mode", title: "Dark mode", icon: MoonIcon, detail: "Light, dark, or the device." },
    { path: "/docs/animation", title: "Animation", icon: RefreshIcon, detail: "What moves, and what must not." },
    { path: "/docs/composition", title: "Composition", icon: ColumnsIcon, detail: "Make your own from parts." },
  ] },
  { title: "Installation", file: "install", pages: [
    { path: "/docs/installation", title: "Installation", icon: DownloadIcon, detail: "One command, any project." },
    { path: "/docs/installation/nextjs", title: "Next.js", icon: BrowserIcon, detail: "With the App Router." },
    { path: "/docs/installation/vite", title: "Vite", icon: CodeIcon, detail: "React without a framework." },
    { path: "/docs/installation/expo", title: "Expo", icon: SmartphoneIcon, detail: "React Native, on phones." },
    { path: "/docs/installation/shadcn", title: "shadcn CLI", icon: ColumnsIcon, detail: "If you already use it." },
  ] },
  { title: "MCP server", file: "mcp", pages: [
    { path: "/docs/mcp", title: "MCP server", icon: AgentIcon, detail: "Connect your coding agent." },
    { path: "/docs/mcp/skills", title: "Agent skills", icon: FileIcon, detail: "Short playbooks, step by step." },
    ...TOOLS_LIST.map((t) => ({ path: toolPath(t), title: t.name, icon: AgentIcon, detail: t.detail })),
  ] },
  { title: "Build", file: "build", pages: [
    { path: "/docs/build/full-ehr-app", title: "Full EHR app", icon: HomeIcon, detail: "A whole clinic, from one command." },
    { path: "/docs/build/provider-app", title: "Provider app for phones", icon: SmartphoneIcon, detail: "Phones and tablets, in Expo." },
    { path: "/docs/build/book-a-doctor", title: "Book a doctor app", icon: CalendarIcon, detail: "Find a doctor and book a visit." },
    { path: "/docs/build/patient-portal", title: "Patient portal app", icon: UserIcon, detail: "Patients see their own record." },
    { path: "/docs/build/staff-sign-in", title: "Staff sign-in", icon: LockIcon, detail: "Two steps, rights and a log." },
    { path: "/docs/build/patient-chart", title: "Patient chart", icon: UserIcon, detail: "The record on one page." },
    { path: "/docs/build/intake-forms", title: "Intake forms", icon: EditIcon, detail: "Ask before the visit." },
    { path: "/docs/build/video-visits", title: "Video visits", icon: HeartPulseIcon, detail: "Telehealth, with your notes." },
    { path: "/docs/build/esignature", title: "eSignature", icon: EditIcon, detail: "Drawn or typed." },
    { path: "/docs/build/cms-1500-claims", title: "CMS-1500 claims", icon: FileIcon, detail: "From a visit to a claim." },
    { path: "/docs/build/ai-agents", title: "AI agents in your app", icon: MessageIcon, detail: "Let one help, safely." },
  ] },
  { title: "Connect your data", file: "data", pages: [
    { path: "/docs/data", title: "Any backend", icon: LinkIcon, detail: "Your own API or database." },
    { path: "/docs/data/clinikapi", title: "ClinikAPI", icon: LinkIcon, detail: "The headless EHR API." },
    { path: "/docs/data/clinikapi-nextjs", title: "Build an EHR with ClinikAPI", icon: HomeIcon, detail: "Step by step, in Next.js." },
    { path: "/docs/data/fhir", title: "FHIR", icon: LinkIcon, detail: "Read and save, on any R4 server." },
    { path: "/docs/data/smart-on-fhir", title: "SMART on FHIR", icon: LockIcon, detail: "Sign in through a hospital." },
    { path: "/docs/data/stedi", title: "Stedi", icon: LinkIcon, detail: "Coverage and claims." },
  ] },
]
/** Every page that isn't an item. */
export const PLACES: Place[] = SECTIONS.flatMap((s) => s.pages)
export const LIBRARY_PLACE: Place = { path: "/components", title: "Components", icon: ColumnsIcon, detail: "Everything in the library." }
export const PRIVACY_PLACE: Place = { path: "/privacy", title: "Privacy", icon: LockIcon, detail: "What this site collects, and your choice." }
export const placeAt = (path: string) => (path === "/components" ? LIBRARY_PLACE : path === "/privacy" ? PRIVACY_PLACE : PLACES.find((p) => p.path === path))
export const sectionOf = (path: string) => SECTIONS.find((s) => s.pages.some((p) => p.path === path))
/** Every page there is, for the build, the sitemap and the tests. */
export const PATHS: string[] = ["/", "/templates/full-ehr", "/components", "/react-native", ...PLACES.map((p) => p.path), "/privacy", ...DOCS.map((d) => d.path)]
/** The order for "next" and "before". */
export const READING = [...PLACES.map((p) => p.path), "/components", ...WEB.map((d) => d.path)]
/** Pages that moved. The host sends the old address on to the new one. */
export const MOVED: Record<string, string> = { "/docs/full-ehr-app": "/docs/build/full-ehr-app", "/docs/coding-agents": "/docs/mcp", "/docs/agents-in-your-app": "/docs/build/ai-agents", "/docs/your-data": "/docs/data", "/docs/react-native": "/docs/installation/expo", "/components/data-clinikehr": "/components/data-clinikapi", "/docs/build/staff-app": "/docs/build/provider-app" }

const OLD: Record<string, string> = { start: "/docs", "whole-app": "/docs/build/full-ehr-app", "coding-agents": "/docs/mcp", safety: "/docs/safety-rules", agents: "/docs/build/ai-agents", "your-data": "/docs/data", phones: "/docs/installation/expo", theming: "/docs/theming", accessibility: "/docs/accessibility" }
/** Where a link from before the pages had addresses goes now, like `#lab-results`. */
export const fromHash = (hash: string) => { const name = decodeURIComponent(hash.replace(/^#/, "")); return OLD[name] ?? DOCS.find((d) => d.name === name)?.path }
export const tidy = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path)

/** Set for the one copy of these docs that lives in a single page. There, a page's address goes after the #. */
export const ONE_PAGE = import.meta.env.VITE_ONE_PAGE === "1"
/** A file of this site, wherever the site is. */
/** The single-page copy can carry its small pictures in one file instead of hundreds. */
const PACKED = (globalThis as { pictures?: Record<string, string> }).pictures
export const asset = (file: string) => (ONE_PAGE && PACKED?.[file]) || `${import.meta.env.BASE_URL}${file}`
