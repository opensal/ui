// The server route that stands between the app and patient records. As written, it refuses everyone.
import { dirname, join, relative } from "node:path"
import { Problem, slash } from "./project.mjs"

export const BACKENDS = { clinikapi: ["data-server", "data-clinikapi"], fhir: ["data-server", "data-fhir", "smart-auth"], "own-api": ["data-server", "data-mock"], mock: ["data-server", "data-mock"] }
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
/** The sign-in with a hospital's record system. It does nothing until its four settings are there, and in production until it has a real store. */
const SMART = (from) => `import { createSmart, memoryStore, type SmartStore } from "${from}/smart"

/** The clinic's time zone. Times in the chart are shown on its clock. Change it to yours. */
export const TIME_ZONE = "America/New_York"

/** Where sign-ins are kept. The one in memory is for building. Before real patients, put your own here: Redis, or a table. */
function store(): SmartStore | null {
  if (process.env.NODE_ENV === "production") return null
  // One for all routes, also when the development server loads this file again.
  const shared = globalThis as { opensalSmart?: SmartStore }
  return (shared.opensalSmart ??= memoryStore())
}

const { FHIR_URL, SMART_CLIENT_ID, SMART_SECRET, APP_URL } = process.env, kept = store()
/** Null until every setting is there. Keep them in your server's secrets. */
export const smart = FHIR_URL && SMART_CLIENT_ID && SMART_SECRET && APP_URL && kept
  ? createSmart({
      servers: [{ id: "ehr", name: "Your record system", fhirUrl: FHIR_URL, clientId: SMART_CLIENT_ID, clientSecret: process.env.SMART_CLIENT_SECRET }],
      callbackUrl: \`\${APP_URL}/smart/callback\`,
      home: "/",
      failed: "/",
      // Ask for the least you need. This one only reads allergies and problems.
      scopes: "openid fhirUser patient/Patient.r patient/AllergyIntolerance.rs patient/Condition.rs",
      store: kept,
      secret: SMART_SECRET,
    })
  : null

/** Answers /smart/launch, /smart/start, /smart/callback and /smart/sign-out. */
export async function smartHandler(request: Request): Promise<Response> {
  const step = new URL(request.url).pathname.split("/").pop()
  if (!smart) return new Response("Sign-in isn't set up yet.", { status: 503 })
  if (request.method === "POST") return step === "sign-out" ? smart.signOut(request) : new Response(null, { status: 404 })
  return step === "launch" ? smart.launch(request) : step === "start" ? smart.start(request) : step === "callback" ? smart.callback(request) : new Response(null, { status: 404 })
}
`
/** The earlier name still works. */
export const backendOf = (name) => (name === "clinikehr" ? "clinikapi" : name)
export function route(project, dir, backend) {
  if (!Object.hasOwn(BACKENDS, backend ?? "")) throw new Problem(`Say what to connect to: ${Object.keys(BACKENDS).join(", ")}. For example, \`npx @opensal/ui connect clinikapi\`.`)
  if (project.phone) throw new Problem("This is a phone app, and records must go through a server. Run `npx @opensal/ui connect` in your server's project. In the app, use `createHttpAdapter` with that server's full https address.")
  const path = project.appFolder ? `${project.appFolder}/api/clinical/route.ts` : join(project.base, "server/clinical.ts")
  let from = slash(relative(dirname(path), join(dir, "shared/data"))); if (!from.startsWith(".")) from = `./${from}`
  const near = (file, to) => { const r = slash(relative(dirname(file), to)); return r.startsWith(".") ? r : `./${r}` }, signIn = join(project.base, "server/smart.ts"), also = backend !== "fhir" ? [] : [{ path: slash(signIn), text: SMART(near(signIn, join(dir, "shared/data"))) }, ...(project.appFolder ? [`${project.appFolder}/smart/[step]/route.ts`].map((p) => ({ path: slash(p), text: `import { smartHandler } from "${near(p, join(project.base, "server/smart"))}"\n\nexport const GET = smartHandler\nexport const POST = smartHandler\n` })) : [])]
  const name = project.appFolder ? "POST" : "clinicalHandler", head = `import { createClinicalHandler } from "${from}/server"\n`, open = `export const ${name} = createClinicalHandler({\n`
  const tail = "  // Called when something breaks. It never holds patient information.\n  onError: (operation) => void operation,\n})\n"
  const text = {
    clinikapi: `import { createClinikApiAdapter } from "${from}/clinikapi"\n${head}\n// Keep the key in your server's secrets. Never give it a name that starts with NEXT_PUBLIC_ or VITE_.\nconst apiKey = process.env.CLINIKAPI_API_KEY\n\n${SESSION("{ id: string; clinicId: string }")}\n${open}${AUTHORIZE("    if (!apiKey) return null\n", "createClinikApiAdapter({ apiKey, clinicId: user.clinicId })")}${tail}`,
    fhir: `import { createFhirAdapter } from "${from}/fhir"\n${head}import { smart, TIME_ZONE } from "${near(path, join(project.base, "server/smart"))}"\n\n// The record system decides who may see what. Someone who came in with one patient can open only that one.\n${open}  authorize: async (request) => {\n    const connection = await smart?.connection(request)\n    return connection ? { adapter: createFhirAdapter({ ...connection, timeZone: TIME_ZONE }), context: { user: connection.user } } : null\n  },\n${tail}`,
    "own-api": `import type { ClinicalAdapter } from "${from}/adapter"\nimport { createMockAdapter } from "${from}/mock"\n${head}\n/** Your backend. Replace the made-up answers one at a time. Say what it can do in \`capabilities\`, and leave out the rest. */\nconst yours: ClinicalAdapter = {\n  ...createMockAdapter(),\n}\n\n${SESSION("{ id: string }")}\n${open}${AUTHORIZE(NOT_LIVE.replace("screen.", "screen. Take this out once nothing above comes from the mock."), "yours")}${tail}`,
    mock: `import { createMockAdapter, MOCK_PATIENTS } from "${from}/mock"\n${head}\nconst adapter = createMockAdapter(), made_up: string[] = Object.values(MOCK_PATIENTS)\n\n// Only made-up patients, and only while you build.\n${open}  authorize: async (_request, { patientId }) => {\n${NOT_LIVE}    return !patientId || made_up.includes(patientId) ? { adapter, context: {} } : null\n  },\n${tail}`,
  }[backend]
  return { path: slash(path), name, text, also }
}
