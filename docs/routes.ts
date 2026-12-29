// Every page has an address of its own, and its own HTML. Nothing after a # decides what a page is.
import { AdjustIcon, CompassIcon, RefreshIcon, AgentIcon, UserCircleIcon, SmartphoneIcon } from "@/components/opensal/shared/app-icons"
import { HomeIcon, LinkIcon, LockIcon, MessageIcon, type IconShape } from "@/components/opensal/shared/icons"
import { ColumnsIcon } from "@/components/opensal/shared/main-icons"
import { DOCS, WEB } from "./content"

export interface Place { path: string; title: string; icon: IconShape; detail: string }
export const START: Place[] = [
  { path: "/docs", title: "Start here", icon: CompassIcon, detail: "From nothing to a screen." },
  { path: "/components", title: "Components", icon: ColumnsIcon, detail: "Everything in the library." },
  { path: "/docs/full-ehr-app", title: "A whole app", icon: HomeIcon, detail: "The Full EHR template." },
  { path: "/docs/coding-agents", title: "Coding agents", icon: AgentIcon, detail: "Connect the MCP server." },
  { path: "/releases", title: "Releases", icon: RefreshIcon, detail: "What changed for you." },
]
export const GUIDES: Place[] = [
  { path: "/docs/react-native", title: "React Native", icon: SmartphoneIcon, detail: "Set up an Expo app." },
  { path: "/docs/your-data", title: "Your data", icon: LinkIcon, detail: "Connect any backend." },
  { path: "/docs/agents-in-your-app", title: "Agents in your app", icon: MessageIcon, detail: "Let one help, safely." },
  { path: "/docs/safety-rules", title: "Safety rules", icon: LockIcon, detail: "What stays with you." },
  { path: "/docs/theming", title: "Theming", icon: AdjustIcon, detail: "Color, type and shape." },
  { path: "/docs/accessibility", title: "Accessibility", icon: UserCircleIcon, detail: "Keyboard, contrast, motion." },
]
export const PLACES = [...START, ...GUIDES]
/** Every page there is, for the build, the sitemap and the tests. */
export const PATHS: string[] = ["/", "/templates/full-ehr", "/react-native", ...PLACES.map((p) => p.path), ...DOCS.map((d) => d.path)]
/** The order for "next" and "before". */
export const READING = [...START.map((p) => p.path), ...GUIDES.map((p) => p.path), ...WEB.map((d) => d.path)]

const OLD: Record<string, string> = { start: "/docs", "whole-app": "/docs/full-ehr-app", "coding-agents": "/docs/coding-agents", safety: "/docs/safety-rules", agents: "/docs/agents-in-your-app", "your-data": "/docs/your-data", phones: "/docs/react-native", theming: "/docs/theming", accessibility: "/docs/accessibility" }
/** Where a link from before the pages had addresses goes now, like `#lab-results`. */
export const fromHash = (hash: string) => { const name = decodeURIComponent(hash.replace(/^#/, "")); return OLD[name] ?? DOCS.find((d) => d.name === name)?.path }
export const tidy = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path)

/** Set for the one copy of these docs that lives in a single page. There, a page's address goes after the #. */
export const ONE_PAGE = import.meta.env.VITE_ONE_PAGE === "1"
/** A file of this site, wherever the site is. */
/** The single-page copy can carry its small pictures in one file instead of hundreds. */
const PACKED = (globalThis as { pictures?: Record<string, string> }).pictures
export const asset = (file: string) => (ONE_PAGE && PACKED?.[file]) || `${import.meta.env.BASE_URL}${file}`
