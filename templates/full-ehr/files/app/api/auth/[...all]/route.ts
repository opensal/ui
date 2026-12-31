import { auth } from "@/lib/auth"
import { realSignIn } from "@/lib/session"

/** The only parts of Better Auth a browser may call. Everything else goes through our own actions, or is closed. */
const OPEN = { GET: ["passkey/generate-authenticate-options", "passkey/generate-register-options", "verify-email"], POST: ["sign-in/email", "two-factor/enable", "two-factor/verify-totp", "two-factor/verify-backup-code", "two-factor/generate-backup-codes", "passkey/verify-authentication", "passkey/verify-registration", "request-password-reset", "reset-password"] }
async function answer(request: Request) {
  const path = new URL(request.url).pathname.replace(/^\/api\/auth\//, "")
  if (!realSignIn() || !OPEN[request.method as "GET" | "POST"].includes(path)) return new Response(null, { status: 404 })
  return auth().handler(request)
}
export { answer as GET, answer as POST }
