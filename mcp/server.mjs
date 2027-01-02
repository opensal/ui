// The OpenSal UI MCP server. Every tool only reads the catalog: nothing is written, fetched, stored or logged,
// and no tool has a place to put a key or a patient's information.
import { McpServer } from "@modelcontextprotocol/server"
import { memorySkillFiles, SkillsExtension } from "@modelcontextprotocol/server/ext/skills"
import * as z from "zod/v4"
import { GROUPS, openLibrary, TARGETS, TOOLS } from "./library.mjs"

const target = z.enum(Object.keys(TARGETS)).describe(Object.entries(TARGETS).map(([k, v]) => `${k}: ${v}`).join(". ")), name = z.string().min(1).max(60).describe("An item's name, like lab-results")
/** What each tool takes. There is no field for a key, an address or anything about a patient. */
const INPUT = {
  list_items: { group: z.enum(GROUPS).optional(), target: target.optional() },
  search_items: { query: z.string().min(1).max(120), target: target.optional(), limit: z.number().int().min(1).max(25).optional() },
  view_item: { name },
  view_source: { name, target: target.optional(), file: z.string().max(160).optional().describe("A path from the item's file list") },
  get_add_command: { names: z.array(name).min(1).max(20), target: target.optional(), typeface: z.enum(["figtree", "hanken-grotesk", "sn-pro", "geist"]).optional().describe("Only when the person asks for another typeface. A new project gets figtree, and one that chose before keeps its own"), theme: z.enum(["default", "sand", "ocean", "forest", "grape", "terminal", "editorial"]).optional().describe("Only when the person asks for other colors. Every theme has a light and a dark side."), package_manager: z.enum(["npm", "pnpm", "yarn", "bun"]).optional().describe("The one the project uses. Its lock file says which") },
  which_adapter: { backend: z.enum(["clinikapi", "own_api", "fhir", "none_yet"]), platform: z.enum(["web", "native"]).optional() },
  clinikapi_rules: {},
  safety_checklist: { names: z.array(name).max(20).optional() },
  get_skill: { name: z.string().max(60).optional() },
  get_template: { name: z.string().max(60).optional().describe("full-ehr for a Next.js app, or a phone and tablet app in Expo: provider-app for clinicians, book-a-doctor or patient-portal for patients. Leave it out for full-ehr") },
  find_guide: { query: z.string().max(120).optional().describe("Leave it out for every guide") },
  whats_new: { since: z.string().max(20).optional().describe("The version the project has now, like 0.7.0") },
}
const INSTRUCTIONS = "OpenSal UI is a headless EHR UI: React and React Native components for building a health app on any backend. For a whole app, ask get_template. For a job with steps, such as a patient chart, a form, sign-in, charts, phones, a website or a claim, read its skill with get_skill first. Then search for an item, view it before using it, and get the add command. There are whole screens as well as parts, so look for one before building your own. Finish a clinical screen with safety_checklist, and look at it on a phone, a tablet and a desktop. For a project that already has the library, whats_new says what changed. Controls are pills by default, on the web and on phones. Leave `shape` and `ShapeProvider` out unless the person asks for small corners, and don't round corners with your own classes. The typeface is Figtree by default. Hanken Grotesk, SN Pro and Geist are the other choices: pass `typeface` to get_add_command only when the person asks, and never set a font family yourself. The library is in early development and is not for live clinical use."

/** Builds a fresh server for each connection or request, all from one catalog. */
export async function serverFactory(catalog) {
  const library = openLibrary(catalog), skills = await SkillsExtension.load(memorySkillFiles(Object.fromEntries(catalog.skills.map((s) => [`${s.name}/SKILL.md`, s.text]))))
  return () => {
    const server = new McpServer({ name: "opensal-ui", title: "OpenSal UI", version: catalog.library }, { instructions: INSTRUCTIONS, extensions: [skills] })
    for (const [id, t] of Object.entries(TOOLS)) server.registerTool(id, { title: t.title, description: t.description, inputSchema: z.strictObject(INPUT[id]), annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }, async (input) => {
      const answer = library[id](input ?? {})
      return "error" in answer ? { isError: true, content: [{ type: "text", text: answer.error }] } : { content: [{ type: "text", text: answer.text }], structuredContent: answer.data }
    })
    return server
  }
}
