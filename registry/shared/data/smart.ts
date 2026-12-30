// Signs a person in to a record system with SMART on FHIR, from inside that system or from your own site.
// Written from the public SMART App Launch standard (2.2, and 1.0 servers too). It runs on your server only. The browser gets
// one cookie with a random number in it. The tokens stay here, sealed, and no function gives them to a page.
import { isPrivateAddress } from "./adapter"
import type { FhirOptions } from "./fhir"

export interface SmartServer {
  /** Your own short name for it, such as "city-hospital". */
  id: string
  /** What people read: "City Hospital". */
  name: string
  /** Its FHIR R4 address. Only the ones you list here are ever spoken to. */
  fhirUrl: string
  /** What this record system called your app when you registered it. */
  clientId: string
  /** If it gave you a secret. Keep it in your server's secrets. */
  clientSecret?: string
  /** If you registered a public key instead: the private one, as a JWK with its `kid`. RS384 and ES384 are the two every server has to take. */
  privateKey?: JsonWebKey & { kid: string }
  /** What to ask for here, when it differs from `scopes`. */
  scopes?: string
}
/** Where sign-ins are kept, such as Redis or a table. It only ever sees sealed text under a scrambled name. */
export interface SmartStore {
  get(key: string): Promise<string | null>
  set(key: string, value: string, seconds: number): Promise<void>
  delete(key: string): Promise<void>
}
export interface SmartOptions {
  servers: SmartServer[]
  /** The address of your `callback` route, exactly as you registered it. */
  callbackUrl: string
  /** Where people go once they are signed in. A path on your own site. */
  home: string
  /** Where they go when it didn't work. A path on your own site. It gets `?problem=` with one of `SmartProblem`. */
  failed: string
  /** What to ask for. Ask for the least you need. */
  scopes: string
  store: SmartStore
  /** At least 32 random characters from your server's secrets. It seals what the store keeps. */
  secret: string
  /** True when a record system shows your app in a frame inside its own page. */
  embedded?: boolean
  /** The longest one sign-in lasts, in hours. The default is 12. */
  hours?: number
  fetch?: typeof fetch
}
export type SmartProblem =
  /** The person, or their record system, said no. */
  | "not_allowed"
  /** It took too long, was used twice, or was started in another browser. */
  | "expired"
  /** A record system that isn't in your list. */
  | "unknown_server"
  /** It didn't answer, or not in the way the standard says. */
  | "server_trouble"

/** Who is signed in and what they allowed. Safe to send to your own page: there is no token in it. */
export interface SmartSession {
  server: { id: string; name: string }
  /** The one patient this sign-in is for. Left out when the person may open several. */
  patientId?: string
  encounterId?: string
  /** The person, as a FHIR reference: "Practitioner/123". Left out when the server didn't say. */
  user?: string
  /** What was allowed. It can be less than what you asked for. */
  scopes: string[]
  /** Whether you have to show whose chart is open. False only when the record system already does. */
  needsPatientBanner: boolean
  /** When it ends, as an instant. */
  endsAt: string
}

/** What a person chose on your own page before they go to the hospital: resources they let you see, and ones you may add to. */
interface Choice { see: Set<string>; add: Set<string>; keep: boolean }
/** Your scopes, cut down to what the person chose. It can only take away. */
export function narrowed(scopes: string[], { see, add, keep }: Choice): string[] {
  return scopes.flatMap((scope) => {
    const m = /^(patient|user|system)\/([A-Za-z]+|\*)\.([a-z*]+)(\?.*)?$/.exec(scope)
    if (!m) return scope === "offline_access" && !keep ? [] : /^[a-z]+\//.test(scope) ? [] : [scope]
    const [, level, resource, may, only = ""] = m, old = /^(read|write|\*)$/.test(may), reads = old ? may !== "write" : /[rs]/.test(may), writes = old ? may !== "read" : /[cud]/.test(may)
    // Everything is only as wide as the list the person saw.
    return (resource === "*" ? [...new Set(["Patient", ...see, ...add])] : [resource]).flatMap((one) => {
      const read = reads && (see.has(one) || one === "Patient"), write = writes && add.has(one)
      return !read && !write ? [] : [`${level}/${one}.${old ? (read && write ? "*" : read ? "read" : "write") : [...may].filter((c) => (/[rs]/.test(c) ? read : write)).join("")}${only}`]
    })
  })
}

interface Settings { authorization_endpoint: string; token_endpoint: string; revocation_endpoint?: string; issuer?: string; jwks_uri?: string }
interface Pending { server: string; aud: string; verifier: string; nonce: string; browser: string; scopes: string }
interface Held { server: string; access: string; refresh?: string; until: number; end: number; scopes: string[]; patientId?: string; encounterId?: string; user?: string; banner: boolean }
type Tokens = { access_token?: unknown; token_type?: unknown; expires_in?: unknown; scope?: unknown; refresh_token?: unknown; id_token?: unknown; patient?: unknown; encounter?: unknown; need_patient_banner?: unknown }

const text = new TextEncoder(), plain = new TextDecoder(), OWN_PATH = /^\/(?![/\\])[^\s\\]*$/, FHIR_ID = /^[A-Za-z0-9\-.]{1,200}$/
const b64 = (bytes: ArrayBuffer | Uint8Array) => { let s = ""; for (const b of new Uint8Array(bytes as ArrayBuffer)) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") }
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))
const random = () => b64(crypto.getRandomValues(new Uint8Array(32)))
const hash = async (s: string) => b64(await crypto.subtle.digest("SHA-256", text.encode(s)))
const trim = (url: string) => url.replace(/\/+$/, "")
const ALGORITHMS: Record<string, { key: RsaHashedImportParams | EcKeyImportParams; use: AlgorithmIdentifier | EcdsaParams }> = {
  RS256: { key: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, use: { name: "RSASSA-PKCS1-v1_5" } }, RS384: { key: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-384" }, use: { name: "RSASSA-PKCS1-v1_5" } },
  ES256: { key: { name: "ECDSA", namedCurve: "P-256" }, use: { name: "ECDSA", hash: "SHA-256" } }, ES384: { key: { name: "ECDSA", namedCurve: "P-384" }, use: { name: "ECDSA", hash: "SHA-384" } },
}

/** Keeps sign-ins in this process, for building and tests. They are gone when it restarts, and two servers don't share them. */
export function memoryStore(): SmartStore {
  const all = new Map<string, { value: string; until: number }>()
  return { get: async (k) => { const v = all.get(k); if (v && v.until <= Date.now()) all.delete(k); return v && v.until > Date.now() ? v.value : null }, set: async (k, value, seconds) => { all.set(k, { value, until: Date.now() + seconds * 1000 }) }, delete: async (k) => { all.delete(k) } }
}

export function createSmart({ servers, callbackUrl, home, failed, scopes, store, secret, embedded = false, hours = 12, fetch: send = (...a) => fetch(...a) }: SmartOptions) {
  if (typeof document !== "undefined" || globalThis.navigator?.product === "ReactNative") throw new Error("This holds tokens. Run it on your server.")
  if (secret.length < 32) throw new Error("Use at least 32 random characters for secret.")
  for (const path of [home, failed]) if (!OWN_PATH.test(path)) throw new Error(`"${path}" is not a path on your own site. Start it with one slash.`)
  if (!isPrivateAddress(callbackUrl)) throw new Error("Use https for callbackUrl.")
  for (const s of servers) if (!isPrivateAddress(s.fhirUrl)) throw new Error(`Use https for the address of ${s.name}.`)
  if (new Set(servers.map((s) => s.id)).size !== servers.length) throw new Error("Two servers have the same id.")
  const secure = callbackUrl.startsWith("https:"), prefix = secure ? "__Host-" : "", COOKIE = `${prefix}smart`, serverOf = (id: string) => servers.find((s) => s.id === id)

  /* ---------- What the store and the browser hold ---------- */
  const sealing = crypto.subtle.importKey("raw", text.encode(secret), "HKDF", false, ["deriveKey"]).then((k) => crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(), info: text.encode("opensal smart") }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]))
  async function put(kind: "start" | "session", id: string, value: object, seconds: number) {
    const name = `smart:${kind}:${await hash(id)}`, iv = crypto.getRandomValues(new Uint8Array(12))
    // The name is part of the seal, so one person's entry can't be moved under another's.
    await store.set(name, `${b64(iv)}.${b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: text.encode(name) }, await sealing, text.encode(JSON.stringify(value))))}`, Math.max(1, Math.ceil(seconds)))
  }
  async function take<T>(kind: "start" | "session", id: string): Promise<T | null> {
    const name = `smart:${kind}:${await hash(id)}`, kept = await store.get(name), [iv, body] = kept?.split(".") ?? []
    if (!iv || !body) return null
    try { return JSON.parse(plain.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv), additionalData: text.encode(name) }, await sealing, unb64(body)))) as T } catch { return null }
  }
  const drop = async (kind: "start" | "session", id: string) => store.delete(`smart:${kind}:${await hash(id)}`)
  const cookie = (name: string, value: string, seconds: number) => `${name}=${value}; Path=/; HttpOnly; Max-Age=${seconds}${secure ? "; Secure" : ""}; SameSite=${embedded && secure ? "None; Partitioned" : "Lax"}`
  const cookieIn = (request: Request, name: string) => request.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1)
  const go = (to: string, ...cookies: string[]) => { const headers = new Headers({ location: to, "cache-control": "no-store", "referrer-policy": "no-referrer" }); for (const c of cookies) headers.append("set-cookie", c); return new Response(null, { status: 302, headers }) }
  const sorry = (problem: SmartProblem, ...cookies: string[]) => go(`${failed}${failed.includes("?") ? "&" : "?"}problem=${problem}`, ...cookies)

  /* ---------- Talking to the record system ---------- */
  const known = new Map<string, { at: number; answer: Promise<Settings | null> }>()
  const json = async (url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; body: Record<string, unknown> } | null> => {
    try { const r = await send(url, { redirect: "error", cache: "no-store", ...init, headers: { accept: "application/json", ...(init?.headers as Record<string, string> | undefined) } }), body = (await r.json()) as unknown; return body && typeof body === "object" ? { ok: r.ok, status: r.status, body: body as Record<string, unknown> } : null } catch { return null }
  }
  function settingsOf(server: SmartServer): Promise<Settings | null> {
    const held = known.get(server.id); if (held && Date.now() - held.at < 3600000) return held.answer
    const answer = json(`${trim(server.fhirUrl)}/.well-known/smart-configuration`).then((r) => {
      const s = r?.ok ? (r.body as unknown as Settings) : null
      return s && [s.authorization_endpoint, s.token_endpoint].every((u) => typeof u === "string" && isPrivateAddress(u)) ? s : null
    })
    known.set(server.id, { at: Date.now(), answer }); void answer.then((s) => { if (!s) known.delete(server.id) })
    return answer
  }
  async function sign(claims: object, key: JsonWebKey & { kid: string }) {
    const name = key.alg ?? (key.kty === "EC" ? "ES384" : "RS384"), how = ALGORITHMS[name]; if (!how) throw new Error(`A key for ${name} can't be used here.`)
    const body = `${b64(text.encode(JSON.stringify({ alg: name, typ: "JWT", kid: key.kid })))}.${b64(text.encode(JSON.stringify(claims)))}`
    return `${body}.${b64(await crypto.subtle.sign(how.use, await crypto.subtle.importKey("jwk", { ...key, key_ops: ["sign"], use: undefined }, how.key, false, ["sign"]), text.encode(body)))}`
  }
  /** Proves to the token address that this is your app, in the way you registered it. */
  async function ask(server: SmartServer, settings: Settings, form: Record<string, string>, to = settings.token_endpoint) {
    const body = new URLSearchParams(form), headers: Record<string, string> = { "content-type": "application/x-www-form-urlencoded" }
    if (server.privateKey) { const now = Math.floor(Date.now() / 1000); body.set("client_assertion_type", "urn:ietf:params:oauth:client-assertion-type:jwt-bearer"); body.set("client_assertion", await sign({ iss: server.clientId, sub: server.clientId, aud: settings.token_endpoint, jti: random(), iat: now, exp: now + 240 }, server.privateKey)) }
    else if (server.clientSecret) headers.authorization = `Basic ${btoa(`${encodeURIComponent(server.clientId)}:${encodeURIComponent(server.clientSecret)}`)}`
    else body.set("client_id", server.clientId)
    return json(to, { method: "POST", headers, body: body.toString() })
  }
  /** Who signed in, only if the token is really from this record system, for this app and this sign-in. */
  async function userFrom(token: string, server: SmartServer, settings: Settings, nonce: string): Promise<string | undefined | null> {
    try {
      const [head, body, seal] = token.split("."), { alg, kid } = JSON.parse(plain.decode(unb64(head))) as { alg: string; kid?: string }, claims = JSON.parse(plain.decode(unb64(body))) as Record<string, unknown>, how = Object.hasOwn(ALGORITHMS, alg) ? ALGORITHMS[alg] : null, now = Date.now() / 1000
      if (!how || typeof claims.iss !== "string") return null
      const near = [server.fhirUrl, settings.authorization_endpoint, settings.token_endpoint].map((u) => new URL(u).origin)
      let issuer = settings.issuer, jwks = settings.jwks_uri
      if (!issuer || !jwks) {
        if (!isPrivateAddress(claims.iss) || !near.includes(new URL(claims.iss).origin)) return null
        const open = await json(`${trim(claims.iss)}/.well-known/openid-configuration`); issuer = open?.body.issuer as string; jwks = open?.body.jwks_uri as string
      }
      if (claims.iss !== issuer || typeof jwks !== "string" || !isPrivateAddress(jwks)) return null
      const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
      if (!audience.includes(server.clientId) || claims.nonce !== nonce || typeof claims.exp !== "number" || claims.exp < now - 60) return null
      const keys = ((await json(jwks))?.body.keys as (JsonWebKey & { kid?: string })[] | undefined) ?? [], key = keys.find((k) => k.kid === kid) ?? (keys.length === 1 && !kid ? keys[0] : undefined)
      if (!key || !(await crypto.subtle.verify(how.use, await crypto.subtle.importKey("jwk", { kty: key.kty, n: key.n, e: key.e, crv: key.crv, x: key.x, y: key.y }, how.key, false, ["verify"]), unb64(seal), text.encode(`${head}.${body}`)))) return null
      const who = (claims.fhirUser ?? claims.profile) as unknown, short = typeof who === "string" && who.startsWith(`${trim(server.fhirUrl)}/`) ? who.slice(trim(server.fhirUrl).length + 1) : who
      return typeof short === "string" && /^(Patient|Practitioner|PractitionerRole|RelatedPerson|Person)\/[A-Za-z0-9\-.]+$/.test(short) ? short : undefined
    } catch { return null }
  }

  async function begin(server: SmartServer, aud: string, launch?: string, choice?: Choice) {
    const settings = await settingsOf(server)
    if (!settings) return sorry("server_trouble")
    const state = random(), verifier = random(), nonce = random(), browser = random(), yours = (server.scopes ?? scopes).split(/\s+/).filter(Boolean), want = new Set(choice ? narrowed(yours, choice) : yours)
    // From inside the record system it already knows the patient. From outside, the person picks one, if the app reads patient by patient.
    want.delete("launch"); want.delete("launch/patient"); if (launch) want.add("launch"); else if ([...want].some((s) => s.startsWith("patient/"))) want.add("launch/patient")
    const asked = [...want].join(" ")
    await put("start", state, { server: server.id, aud, verifier, nonce, browser: await hash(browser), scopes: asked } satisfies Pending, 600)
    const to = new URL(settings.authorization_endpoint), all = { response_type: "code", client_id: server.clientId, redirect_uri: callbackUrl, scope: asked, state, aud, code_challenge: await hash(verifier), code_challenge_method: "S256", ...(launch && { launch }), ...(want.has("openid") && { nonce }) }
    for (const [k, v] of Object.entries(all)) to.searchParams.set(k, v)
    return go(to.href, cookie(`${COOKIE}-start-${state.slice(0, 8)}`, browser, 600))
  }
  const end = (held: Held) => (held.refresh ? held.end : Math.min(held.end, held.until))
  const publicPart = (held: Held): SmartSession => { const s = serverOf(held.server) as SmartServer; return { server: { id: s.id, name: s.name }, ...(held.patientId && { patientId: held.patientId }), ...(held.encounterId && { encounterId: held.encounterId }), ...(held.user && { user: held.user }), scopes: held.scopes, needsPatientBanner: held.banner, endsAt: new Date(end(held)).toISOString() } }
  const lifetime = (t: Tokens) => (typeof t.expires_in === "number" || (typeof t.expires_in === "string" && /^\d+$/.test(t.expires_in)) ? Number(t.expires_in) : 300) * 1000

  /** One new token at a time. Many servers let a refresh token be used only once. */
  const renewing = new Map<string, Promise<Held | null>>()
  async function live(id: string): Promise<Held | null> {
    const held = await take<Held>("session", id)
    if (!held || !serverOf(held.server) || end(held) <= Date.now()) { if (held) await drop("session", id); return null }
    if (held.until - Date.now() > 60000 || !held.refresh) return held
    const running = renewing.get(id); if (running) return running
    const work = (async (): Promise<Held | null> => {
      const server = serverOf(held.server) as SmartServer, settings = await settingsOf(server), r = settings && (await ask(server, settings, { grant_type: "refresh_token", refresh_token: held.refresh as string })), t = r?.body as Tokens | undefined
      if (r?.ok && typeof t?.access_token === "string") {
        const given = typeof t.scope === "string" ? t.scope.split(/\s+/).filter(Boolean) : held.scopes
        // The same patient, always. A new token for somebody else ends the sign-in.
        if (typeof t.patient === "string" && held.patientId && t.patient !== held.patientId) { await drop("session", id); return null }
        const next: Held = { ...held, access: t.access_token, until: Date.now() + lifetime(t), scopes: given, ...(typeof t.refresh_token === "string" && { refresh: t.refresh_token }) }
        // Signed out while this was on its way: it stays signed out.
        if (!(await take<Held>("session", id))) return null
        await put("session", id, next, (next.end - Date.now()) / 1000); return next
      }
      // Another of your servers may have used it a moment ago.
      const again = await take<Held>("session", id); if (again && again.access !== held.access) return again
      if (r && r.status >= 400 && r.status < 500 && r.status !== 429) { await drop("session", id); return null }
      return held.until > Date.now() ? held : null
    })().finally(() => renewing.delete(id))
    renewing.set(id, work); return work
  }
  const sessionId = (request: Request) => { const id = cookieIn(request, COOKIE); return id && /^[\w-]{43}$/.test(id) ? id : null }

  return {
    /** GET. The address you registered as the launch URL. A record system opens it with the patient already chosen. */
    async launch(request: Request): Promise<Response> {
      const q = new URL(request.url).searchParams, iss = q.get("iss") ?? "", launch = q.get("launch") ?? "", server = servers.find((s) => trim(s.fhirUrl) === trim(iss))
      return !server ? sorry("unknown_server") : !launch || launch.length > 4000 ? sorry("expired") : begin(server, iss, launch)
    },
    /** GET. Your own "Connect" link, with `?server=` and the id of one in your list. `see`, `add` and `keep` ask for less than your scopes, never for more. `startAddress` from the sign-in screens writes them. */
    async start(request: Request): Promise<Response> {
      const q = new URL(request.url).searchParams, server = serverOf(q.get("server") ?? ""), list = (name: string) => new Set((q.get(name) ?? "").split(",").filter((x) => /^[A-Za-z]{1,64}$/.test(x)))
      return server ? begin(server, trim(server.fhirUrl), undefined, q.has("see") || q.has("add") ? { see: list("see"), add: list("add"), keep: q.get("keep") === "1" } : undefined) : sorry("unknown_server")
    },
    /** GET. Where the record system sends the person back to. */
    async callback(request: Request): Promise<Response> {
      const q = new URL(request.url).searchParams, state = q.get("state") ?? "", code = q.get("code"), name = `${COOKIE}-start-${state.slice(0, 8)}`, forget = cookie(name, "", 0)
      if (!/^[\w-]{43}$/.test(state)) return sorry("expired")
      const pending = await take<Pending>("start", state), browser = cookieIn(request, name)
      // The person who comes back has to be the one who set off.
      if (!pending || !browser || (await hash(browser)) !== pending.browser) return sorry("expired")
      await drop("start", state)
      const server = serverOf(pending.server), settings = server && (await settingsOf(server))
      if (!server || !settings) return sorry("server_trouble", forget)
      if (!code) return sorry(q.get("error") === "access_denied" ? "not_allowed" : "server_trouble", forget)
      const r = await ask(server, settings, { grant_type: "authorization_code", code, redirect_uri: callbackUrl, code_verifier: pending.verifier }), t = r?.body as Tokens | undefined
      if (!r?.ok || typeof t?.access_token !== "string" || String(t.token_type).toLowerCase() !== "bearer") return sorry("server_trouble", forget)
      const given = (typeof t.scope === "string" ? t.scope : pending.scopes).split(/\s+/).filter(Boolean), patient = typeof t.patient === "string" ? t.patient : undefined
      if (patient !== undefined && !FHIR_ID.test(patient)) return sorry("server_trouble", forget)
      // Rights to one patient's records are no use, and no safe, without knowing which patient.
      if (!patient && given.some((s) => s.startsWith("patient/")) && !given.some((s) => s.startsWith("user/"))) return sorry("server_trouble", forget)
      const user = typeof t.id_token === "string" ? await userFrom(t.id_token, server, settings, pending.nonce) : undefined
      if (user === null) return sorry("server_trouble", forget)
      const id = random(), old = sessionId(request), held: Held = { server: server.id, access: t.access_token, until: Date.now() + lifetime(t), end: Date.now() + hours * 3600000, scopes: given, banner: t.need_patient_banner !== false, ...(typeof t.refresh_token === "string" && { refresh: t.refresh_token }), ...(patient && { patientId: patient }), ...(typeof t.encounter === "string" && FHIR_ID.test(t.encounter) && { encounterId: t.encounter }), ...(user && { user }) }
      const seconds = Math.floor((end(held) - Date.now()) / 1000)
      if (old) await drop("session", old)
      await put("session", id, held, seconds); return go(home, forget, cookie(COOKIE, id, seconds))
    },
    /** POST. Ends the sign-in here, and tells the record system when it has a way to be told. */
    async signOut(request: Request): Promise<Response> {
      const origin = request.headers.get("origin")
      if (request.method !== "POST" || (origin && origin !== new URL(callbackUrl).origin)) return new Response(null, { status: request.method === "POST" ? 403 : 405, headers: { allow: "POST" } })
      const id = sessionId(request), held = id && (await take<Held>("session", id))
      if (id) await drop("session", id)
      if (held) { const server = serverOf(held.server), settings = server && (await settingsOf(server)), to = settings?.revocation_endpoint; if (server && settings && typeof to === "string" && isPrivateAddress(to)) await ask(server, settings, { token: held.refresh ?? held.access }, to) }
      return new Response(null, { status: 204, headers: { "set-cookie": cookie(COOKIE, "", 0), "cache-control": "no-store" } })
    },
    /** Who is signed in, for your own page. Null when nobody is. */
    async session(request: Request): Promise<SmartSession | null> { const id = sessionId(request), held = id && (await live(id)); return held ? publicPart(held) : null },
    /** Everything `createFhirAdapter` needs for the person asking, except the clinic's time zone. Null when nobody is signed in. */
    async connection(request: Request): Promise<(Pick<FhirOptions, "baseUrl" | "scopes" | "patientId" | "user"> & { token: () => Promise<string | null> }) | null> {
      const id = sessionId(request), held = id && (await live(id)); if (!id || !held) return null
      return { baseUrl: (serverOf(held.server) as SmartServer).fhirUrl, scopes: held.scopes, ...(held.patientId && { patientId: held.patientId }), ...(held.user && { user: held.user }), token: async () => (await live(id))?.access ?? null }
    },
    /** GET. The public half of your private keys, for a record system that asks for a key address. */
    async keys(): Promise<Response> { return new Response(JSON.stringify({ keys: servers.flatMap(({ privateKey: k }) => (k ? [{ kty: k.kty, kid: k.kid, alg: k.alg ?? (k.kty === "EC" ? "ES384" : "RS384"), use: "sig", ...(k.kty === "EC" ? { crv: k.crv, x: k.x, y: k.y } : { n: k.n, e: k.e }) }] : [])) }), { headers: { "content-type": "application/json", "cache-control": "public, max-age=300" } }) },
    /** What to put on a "Connect" screen. */
    choices: () => servers.map(({ id, name }) => ({ id, name })),
  }
}
