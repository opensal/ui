// The server route that stands between the app and patient records. As written, it refuses everyone.
import { dirname, join, relative } from "node:path"
import { Problem, slash } from "./project.mjs"

export const BACKENDS = { clinikapi: ["data-server", "data-clinikapi"], "own-api": ["data-server", "data-mock"], mock: ["data-server", "data-mock"] }
const SESSION = (user) => `/** Who is asking, from your own sign-in. Until you write this, everyone is refused. */
async function sessionOf(request: Request): Promise<${user} | null> {
  void request
  return null
}

/** Whether this person may open this patient. Until you write this, nobody may. */
async function maySee(user: ${user}, patientId: string): Promise<boolean> {
  void user
  void patientId
  return false
}
`
const AUTHORIZE = (first, adapter) => `  authorize: async (request, { patientId }) => {
${first}    const user = await sessionOf(request)
    if (!user || (patientId && !(await maySee(user, patientId)))) return null
    return { adapter: ${adapter}, context: { user: user.id } }
  },
`
const NOT_LIVE = `    // Made-up data must never answer a real patient's screen.
    if (process.env.NODE_ENV === "production") return null
`
/** The earlier name still works. */
export const backendOf = (name) => (name === "clinikehr" ? "clinikapi" : name)
export function route(project, dir, backend) {
  if (!Object.hasOwn(BACKENDS, backend ?? "")) throw new Problem(`Say what to connect to: ${Object.keys(BACKENDS).join(", ")}. For example, \`npx @opensal/ui connect clinikapi\`.`)
  if (project.phone) throw new Problem("This is a phone app, and records must go through a server. Run `npx @opensal/ui connect` in your server's project. In the app, use `createHttpAdapter` with that server's full https address.")
  const path = project.appFolder ? `${project.appFolder}/api/clinical/route.ts` : join(project.base, "server/clinical.ts")
  let from = slash(relative(dirname(path), join(dir, "shared/data"))); if (!from.startsWith(".")) from = `./${from}`
  const name = project.appFolder ? "POST" : "clinicalHandler", head = `import { createClinicalHandler } from "${from}/server"\n`, open = `export const ${name} = createClinicalHandler({\n`
  const tail = "  // Called when something breaks. It never holds patient information.\n  onError: (operation) => void operation,\n})\n"
  const text = {
    clinikapi: `import { createClinikApiAdapter } from "${from}/clinikapi"\n${head}\n// Keep the key in your server's secrets. Never give it a name that starts with NEXT_PUBLIC_ or VITE_.\nconst apiKey = process.env.CLINIKAPI_API_KEY\n\n${SESSION("{ id: string; clinicId: string }")}\n${open}${AUTHORIZE("    if (!apiKey) return null\n", "createClinikApiAdapter({ apiKey, clinicId: user.clinicId })")}${tail}`,
    "own-api": `import type { ClinicalAdapter } from "${from}/adapter"\nimport { createMockAdapter } from "${from}/mock"\n${head}\n/** Your backend. Replace the made-up answers one at a time. Say what it can do in \`capabilities\`, and leave out the rest. */\nconst yours: ClinicalAdapter = {\n  ...createMockAdapter(),\n}\n\n${SESSION("{ id: string }")}\n${open}${AUTHORIZE(NOT_LIVE.replace("screen.", "screen. Take this out once nothing above comes from the mock."), "yours")}${tail}`,
    mock: `import { createMockAdapter, MOCK_PATIENTS } from "${from}/mock"\n${head}\nconst adapter = createMockAdapter(), made_up: string[] = Object.values(MOCK_PATIENTS)\n\n// Only made-up patients, and only while you build.\n${open}  authorize: async (_request, { patientId }) => {\n${NOT_LIVE}    return !patientId || made_up.includes(patientId) ? { adapter, context: {} } : null\n  },\n${tail}`,
  }[backend]
  return { path: slash(path), name, text }
}
