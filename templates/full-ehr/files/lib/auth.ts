import "server-only"

import { createHmac } from "node:crypto"
import { passkey } from "@better-auth/passkey"
import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"
import { twoFactor } from "better-auth/plugins/two-factor"
import { after } from "next/server"
import { appUrl } from "./address"
import { SESSION_FIELDS } from "./auth-fields"
import { db, rows } from "./db"
import { sendMail } from "./mail"
import { androidOrigins } from "./phone-apps"
import { note } from "./staff-log"

/*
 * Staff sign-in with Better Auth, on your own Postgres. Keep it small: the serious holes found in 2026 were mostly in add-ons we don't use.
 * On: email and password, passkeys, an authenticator app, backup codes. Off: text messages, email codes, magic links, "remember this device".
 */
const NAME = process.env.APP_NAME || "OpenSal EHR", HOURS = 3600
/** How long a signed-in day can last, whatever somebody does. */
const DAY = 12 * HOURS
/** Wrong passwords for one email before it has to wait, and for how many minutes. */
const TRIES = 10, WAIT = 15
/** For this long after a second step, nothing asks for it again. */
export const PROOF = 10 * 60_000

function need(name: string, least = 1) { const v = process.env[name]; if (!v || v.length < least) throw new Error(`Set ${name}${least > 1 ? `, at least ${least} letters long` : ""}. See the README.`); return v }
/** The email as a word nobody can read back, so the log can count tries without keeping addresses that aren't ours. */
export const mark = (email: string) => createHmac("sha256", need("AUTH_SECRET", 32)).update(email.trim().toLowerCase()).digest("hex")
export const goodPassword = (p: unknown): p is string => typeof p === "string" && p.length >= 12 && p.length <= 128 && !/password|123456|qwerty|letmein|welcome/i.test(p)

const STRONG = ["/two-factor/verify-totp", "/two-factor/verify-backup-code", "/passkey/verify-authentication"], ENROLL = ["/two-factor/enable", "/passkey/generate-register-options", "/passkey/verify-registration", "/two-factor/generate-backup-codes"]
type Extra = { strong?: boolean; provedAt?: Date | null; place?: string | null; deviceKey?: string | null }
const has = async (user: string) => (await rows<{ app: boolean; passkey: boolean }>(`select exists(select 1 from "twoFactor" where "userId" = $1 and verified) app, exists(select 1 from passkey where "userId" = $1) passkey`, [user]))[0]

function make() {
  const url = appUrl() || need("APP_URL"), passkeyHost = new URL(url)
  return betterAuth({
    appName: NAME, baseURL: url, basePath: "/api/auth", secret: need("AUTH_SECRET", 32), database: db(), telemetry: { enabled: false },
    emailAndPassword: {
      enabled: true, requireEmailVerification: true, autoSignIn: false, minPasswordLength: 12, maxPasswordLength: 128, resetPasswordTokenExpiresIn: HOURS, revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }) => { const send = () => sendMail(user.email, "Choose a new password", ["Somebody asked for a new password for your account.", `${url}/sign-in/new-password?token=${encodeURIComponent(token)}`, "The link works once, for one hour. If it wasn't you, do nothing. Your password stays as it is."]).catch((e) => console.error("Reset mail failed", e instanceof Error ? e.message : "")); after(send) },
      onPasswordReset: async ({ user }) => { await note("password-reset", { user: user.id }) },
    },
    emailVerification: { expiresIn: HOURS, sendOnSignUp: false, autoSignInAfterVerification: false, sendVerificationEmail: async ({ user, token }) => { await sendMail(user.email, "Is this your email?", ["Press this link to go on with your clinic.", `${url}/api/auth/verify-email?token=${encodeURIComponent(token)}&callbackURL=${encodeURIComponent("/sign-up/checked")}`, "It works for one hour. If it wasn't you, do nothing."]) } },
    session: { expiresIn: DAY, disableSessionRefresh: true, cookieCache: { enabled: false }, additionalFields: SESSION_FIELDS },
    verification: { storeIdentifier: "hashed" },
    // A whole clinic often shares one address, so this only slows a flood. Wrong passwords are counted per account, below.
    rateLimit: { enabled: true, storage: "database", window: 60, max: 200, customRules: { "/sign-in/email": { window: 60, max: 40 }, "/two-factor/*": { window: 60, max: 60 }, "/passkey/*": { window: 60, max: 120 }, "/request-password-reset": { window: 300, max: 10 }, "/reset-password": { window: 300, max: 20 } } },
    advanced: { cookiePrefix: "clinic", useSecureCookies: passkeyHost.protocol === "https:", defaultCookieAttributes: { sameSite: "lax", httpOnly: true }, ipAddress: { ipAddressHeaders: [process.env.IP_HEADER || "x-forwarded-for"] } },
    plugins: [
      twoFactor({ issuer: NAME, backupCodeOptions: { storeBackupCodes: "encrypted", amount: 8 }, accountLockout: { enabled: true, maxFailedAttempts: 10, durationSeconds: WAIT * 60 } }),
      // A passkey counts as two steps only when the device checked the face, the finger or the PIN. So we insist on it.
      passkey({ rpID: passkeyHost.hostname, rpName: NAME, origin: [passkeyHost.origin, ...androidOrigins()], authenticatorSelection: { userVerification: "required", residentKey: "required" } }),
      nextCookies(),
    ],
    databaseHooks: { session: { create: { before: async (session, ctx) => {
      const now = new Date(), strong = STRONG.includes(ctx?.path ?? "")
      let place: string | null = null, deviceKey: string | null = null
      // Confirming with a passkey makes a new session. It takes the place of the one before, at the same location and with the same word of the phone.
      if (ctx && strong) { const old = await ctx.getSignedCookie(ctx.context.authCookies.sessionToken.name, ctx.context.secret).catch(() => null), was = old ? (await rows<Extra & { userId: string }>(`select "userId", place, "deviceKey" from session where token = $1`, [old]))[0] : undefined; if (was?.userId === session.userId) { place = was.place ?? null; if (ctx.path === "/passkey/verify-authentication") { deviceKey = was.deviceKey ?? null; await rows(`delete from session where token = $1`, [old]) } } }
      return { data: { ...session, strong, provedAt: strong ? now : null, seenAt: now, tries: 0, place, deviceKey } }
    } } } },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/sign-in/email") {
          const [{ n }] = await rows<{ n: number }>(`select count(*)::int n from staff_log where what = 'wrong-password' and email_mark = $1 and at > now() - make_interval(mins => $2)`, [mark(String(ctx.body?.email ?? "")), WAIT])
          if (n >= TRIES) throw new APIError("TOO_MANY_REQUESTS", { code: "WAIT", message: "Too many tries. Wait a little." })
        }
        if (ctx.path === "/reset-password" && !goodPassword(ctx.body?.newPassword)) throw new APIError("BAD_REQUEST", { code: "WEAK_PASSWORD", message: "Choose a longer password." })
        if (ENROLL.includes(ctx.path)) {
          const token = await ctx.getSignedCookie(ctx.context.authCookies.sessionToken.name, ctx.context.secret), s = token ? (await rows<Extra & { userId: string; locked: boolean }>(`select s."userId", s.strong, s."provedAt", coalesce(s."seenAt", 'epoch') < now() - make_interval(mins => case when (c.rules->>'lock')::boolean then 5 else 15 end) locked from session s left join staff t on t.user_id = s."userId" left join clinic c on c.id = t.clinic_id where s.token = $1 and s."expiresAt" > now()`, [token]))[0] : undefined
          if (!s) throw new APIError("UNAUTHORIZED")
          // With only a password, somebody may set up their first second step. They may never add one beside the one that is there.
          if (!s.strong) { const h = await has(s.userId); if (h.app || h.passkey) throw new APIError("FORBIDDEN", { code: "SECOND_STEP", message: "Finish signing in first." }) } // A locked app is locked for this too, however short ago they showed that it is them.
          else if (s.locked || !s.provedAt || Date.now() - new Date(s.provedAt).getTime() > PROOF) throw new APIError("FORBIDDEN", { code: "NEEDS_PROOF", message: "Show that it is you first." })
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        const failed = ctx.context.returned instanceof APIError, user = ctx.context.newSession?.user.id
        if (ctx.path === "/sign-in/email" && failed && (ctx.context.returned as APIError).statusCode === 401) await note("wrong-password", { mark: mark(String(ctx.body?.email ?? "")), headers: ctx.headers })
        if (STRONG.includes(ctx.path) && failed) await note("wrong-second-step", { headers: ctx.headers })
        if (STRONG.includes(ctx.path) && !failed && user) { await note(ctx.path.includes("backup") ? "backup-code-used" : "signed-in", { user, headers: ctx.headers }); await rows(`delete from session where "userId" = $1 and not strong`, [user]) }
        // From now on the password alone never makes a session for them, also when the passkey is all they have. The backup codes were made with it.
        if (ctx.path === "/passkey/verify-registration" && !failed && ctx.context.session) await rows(`update "user" set "twoFactorEnabled" = true where id = $1 and exists (select 1 from "twoFactor" where "userId" = $1)`, [ctx.context.session.user.id])
        if (ctx.path === "/passkey/verify-registration" && !failed) await note("passkey-added", { user: ctx.context.session?.user.id, headers: ctx.headers })
      }),
    },
  })
}
const place = globalThis as typeof globalThis & { staffAuth?: ReturnType<typeof make> }
export const auth = () => (place.staffAuth ??= make())
/** What somebody has set up besides a password. */
export const secondSteps = has
