// Your clinic's own server: the Full EHR template, or anything that answers the same questions. It has the accounts, the rights, the records and the log.
import * as Crypto from "expo-crypto"
import * as Store from "expo-secure-store"
import { Platform } from "react-native"

import type { AfterPassword, Said } from "@/components/opensal/shared/staff-sign-in"
import { makePasskey, openPasskey, passkeyName } from "@/lib/passkey"
import type { After, Door, Methods, Staff } from "./door"
import { Refused, type Source, type VisitNote } from "./source"

/** The address in EXPO_PUBLIC_SERVER, such as https://ehr.example.com. Empty means the made-up records. */
export const SERVER = (process.env.EXPO_PUBLIC_SERVER ?? "").trim().replace(/\/+$/, "")
if (SERVER && !/^https:\/\//.test(SERVER) && !(__DEV__ && /^http:\/\//.test(SERVER))) throw new Error("EXPO_PUBLIC_SERVER has to start with https://")
/** Passkeys need an app of your own that your server names. See Passkeys in the README. Until then the app uses six numbers. */
const PASSKEYS = process.env.EXPO_PUBLIC_PASSKEYS === "yes"

// ------------------------------------------------------------ what stays on the phone
const SESSION = "staff-session", WORD = "staff-phone-word", HAS = "staff-phone-has-word", phone = Platform.OS !== "web"
/** Only while the phone is unlocked, and never in a backup or on another phone. */
const HERE = { keychainAccessible: Store.WHEN_UNLOCKED_THIS_DEVICE_ONLY }, FACE = (why: string) => ({ ...HERE, requireAuthentication: true, authenticationPrompt: why })
let session: string | null | undefined
async function load() { if (session === undefined) session = phone ? await Store.getItemAsync(SESSION, HERE).catch(() => null) : null; return session }
async function keep(next: string) { session = next || null; if (!phone) return; if (next) await Store.setItemAsync(SESSION, next, HERE); else await forget() }
async function forget() { session = null; if (phone) await Promise.all([SESSION, WORD, HAS].map((k) => Store.deleteItemAsync(k).catch(() => undefined))) }

// ------------------------------------------------------------ asking
/** Words take longer than records: the speech service listens first. */
const HEARS = 75_000, WHY = ["NEEDS_PROOF", "NOT_ALLOWED", "SIGNED_OUT", "LOCKED", "NOT_FOUND"] as const, WAIT = 20_000
/** One question. Everything goes in the body: an address can end up in a log, and must never say who it is about. */
async function ask<T>(where: string, what: object = {}, most = WAIT): Promise<T> {
  const mine = await load(), stop = new AbortController(), timer = setTimeout(() => stop.abort(), most)
  let r: Response
  try { r = await fetch(`${SERVER}/api/phone/${where}`, { method: "POST", credentials: "omit", cache: "no-store", signal: stop.signal, headers: { "content-type": "application/json", accept: "application/json", ...(mine && { authorization: `Bearer ${mine}` }) }, body: JSON.stringify(what) }) } catch { throw new Refused("OFFLINE") } finally { clearTimeout(timer) }
  const said = (await r.json().catch(() => null)) as { it?: T; error?: string } | null
  if (r.ok && said && "it" in said) return said.it as T
  if ([502, 503, 504].includes(r.status)) throw new Refused("OFFLINE")
  const why = WHY.find((w) => w === said?.error) ?? "FAILED"; if (why === "SIGNED_OUT" && mine && mine === session) await forget()
  throw new Refused(why)
}

// ------------------------------------------------------------ signing in
type Answer = { said?: string; session?: string }
/** Keeps the new session, and gives back the words when something was wrong. */
const taken = async (r: Answer): Promise<Said> => { if (r.session !== undefined) await keep(r.session); return r.said }
/** Between the password and the second step, while somebody sets it up. In memory, and gone after that. */
let typed = "", codes: string[] = [], made = false, fresh = true
const TAKEN = "That didn’t work. Use your password."
/** A long random word behind the face or the finger. The server keeps only its hash, so a phone that opens proves itself to the server too. */
async function makeWord() {
  if (!phone || !Store.canUseBiometricAuthentication()) return
  try { const word = Array.from(Crypto.getRandomBytes(32), (b) => b.toString(16).padStart(2, "0")).join(""); await Store.setItemAsync(WORD, word, FACE("Open the app with this next time")); await ask("door/keep-phone", { key: word }); await Store.setItemAsync(HAS, "yes", HERE) } catch { /* Then they use the password and the six numbers. */ }
}
const inside = async (said: Said) => { if (!said) { fresh = false; await makeWord() } return said }, enter = async (r: Answer) => inside(await taken(r))
/** A question for a passkey, and the ticket that has to go back with the answer. Or what to tell the person. */
type Question = { question: object; ticket: string } | { said: string }
/** Opens the phone's passkey window, and lets the server check what came back. The same passkey works in the browser. */
async function withPasskey(): Promise<Said> {
  const q = await ask<Question>("door/passkey-ask"); if ("said" in q) return q.said
  const key = await openPasskey(q.question); return "said" in key ? key.said : taken(await ask<Answer>("door/passkey-in", { reply: key.reply, ticket: q.ticket }))
}
async function newPasskey(): Promise<Said> {
  const q = await ask<Question>("door/passkey-make"); if ("said" in q) return q.said
  const key = await makePasskey(q.question); return "said" in key ? key.said : (await ask<Answer>("door/passkey-keep", { reply: key.reply, ticket: q.ticket, name: passkeyName() })).said
}
/** Asks the phone for the word, which makes it look at the face or the finger, and shows it to the server. */
async function withWord(where: string, why: string): Promise<Said> {
  let key: string | null; try { key = await Store.getItemAsync(WORD, FACE(why)) } catch { return "The phone couldn’t tell it was you. Try again, or use your password." }
  if (!key) return PASSKEYS ? withPasskey() : TAKEN; return (await ask<Answer>(where, { key })).said
}
/** The phone's word when it has one, and a passkey when it has none. */
const quickly = async (where: string, why: string) => ((await serverDoor.quick!()) === "passkey" ? withPasskey() : withWord(where, why))
export const serverDoor: Door = {
  async who() {
    if (!(await load())) return null
    let me: Staff | null; try { me = await ask<Staff | null>("door/who") } catch (e) { if (e instanceof Refused && e.why === "SIGNED_OUT") return null; throw e }
    // An app that was closed opens locked, whatever the server thinks.
    if (!me) await forget(); else if (fresh) { fresh = false; return { ...me, locked: true } }; return me
  },
  quick: async () => (phone && (await Store.getItemAsync(HAS, HERE).catch(() => null)) === "yes") || (PASSKEYS && "passkey"),
  async password(email, password): Promise<After> { const r = await ask<AfterPassword & Answer | { next: "set-up" } & Answer>("door/password", { email, password, passkeys: PASSKEYS }); if ("wrong" in r) return { wrong: r.wrong }; await taken(r); made = false; typed = r.next === "set-up" ? password : ""; return { next: r.next } as After },
  code: async (code) => enter(await ask("door/code", { code })), backup: async (code) => enter(await ask("door/backup", { code: code.trim() })), forgot: (email) => ask("door/forgot", { email }),
  async startApp() { const r = await ask<{ link: string; key: string; codes: string[]; session: string }>("door/start-app", { password: typed }); await keep(r.session); codes = r.codes; return { link: r.link, key: r.key } },
  async finishApp(code) { const said = await enter(await ask("door/code", { code })); if (!said) typed = ""; return said },
  ...(PASSKEYS && {
    passkey: async () => inside(await withPasskey()), addPasskey: newPasskey,
    // The backup codes come with it. When they stop after the passkey was made, the next try only uses it.
    async makePasskey() { if (!codes.length) await serverDoor.startApp(); if (!made) { const said = await newPasskey(); if (said) return said; made = true } const said = await serverDoor.passkey!(); if (!said) typed = ""; return said },
  }),
  async backupCodes() { const all = codes; codes = []; return all },
  unlock: async (password) => (await ask<Answer>("door/unlock", { password })).said, unlockHere: () => quickly("door/unlock-here", "Open the app again"), lock: () => ask("door/lock"),
  prove: async (code) => (await ask<Answer>("door/prove", { code })).said, proveHere: () => quickly("door/prove-here", "Show that it is you"),
  async choosePlace(place) { await taken(await ask("door/choose-place", { place })) }, methods: () => ask<Methods>("door/methods"),
  removePasskey: async (id) => { await ask("door/remove-passkey", { id }) }, signOutDevice: async (id) => { await ask("door/sign-out-device", { id }) },
  async signOut() { typed = ""; codes = []; try { await ask("door/sign-out") } finally { await forget() } },
}

// ------------------------------------------------------------ records
/** What each note said besides its three parts when it was shown. The server signs only when that is still so. */
const beside = new Map<string, VisitNote["beside"]>()
export const server: Source = {
  today: () => ask("records/today"), inbox: () => ask("records/inbox"), send: async (thread, text, o) => { await ask("records/send", { thread, text, key: o.idempotencyKey }) },
  // The Full EHR keeps no mark for a message that was only opened. It counts as new until somebody answers.
  read: async () => undefined,
  refill: (id) => ask("records/refill", { id }), answerRefill: (id, answer, o) => ask("records/answer-refill", { id, answer, key: o.idempotencyKey }), calendar: (day) => ask("records/calendar", { day }),
  findPatients: (words) => ask("records/find-patients", { words }), knownPatients: () => ask("records/known-patients"), chart: (patient) => ask("records/chart", { patient }), result: (patient, id) => ask("records/result", { patient, id }),
  acknowledge: (patient, id, did, o) => ask("records/acknowledge", { patient, id, did: did ?? "", key: o.idempotencyKey }),
  async note(patient) { const n = await ask<VisitNote>("records/note", { patient }); beside.set(patient, n.beside); return n }, saveNote: async (patient, parts) => { await ask("records/save-note", { patient, parts }) }, agreed: async (patient) => { await ask("records/agreed", { patient }) },
  heard: async (patient, sound) => (await ask<{ words: string }>("records/heard", { patient, sound }, HEARS)).words,
  signNote: (patient, parts, o) => ask("records/sign-note", { patient, parts, beside: beside.get(patient) ?? [], key: o.idempotencyKey }),
}
