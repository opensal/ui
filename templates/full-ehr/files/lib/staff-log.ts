import "server-only"

import { rows } from "./db"

/** What the sign-in log can say. It never holds a password, a code, or anything about a patient. */
export const LOGGED = {
  "signed-in": "signed in", "signed-out": "signed out", "wrong-password": "typed a wrong password", "wrong-second-step": "failed the second step", "backup-code-used": "signed in with a backup code", "password-reset": "chose a new password", "password-changed": "changed the password", "passkey-added": "added a passkey", "passkey-removed": "removed a passkey", unlocked: "unlocked the app",
  "clinic-made": "opened the clinic", invited: "invited somebody", "invite-ended": "ended an invite", joined: "joined", "license-approved": "approved a license", "access-changed": "changed somebody’s access", "turned-off": "turned off somebody’s access", "turned-on": "turned access back on", "second-step-reset": "reset somebody’s sign-in", "rule-changed": "changed a rule", refused: "was refused",
} as const
export type Logged = keyof typeof LOGGED
type About = { user?: string; staff?: string; clinic?: string; to?: string; detail?: string; mark?: string; headers?: Headers }
/** Adds a line. The database refuses to change or remove one. */
export async function note(what: Logged, x: About) {
  const agent = x.headers?.get("user-agent")?.slice(0, 300) ?? null, ip = x.headers?.get(process.env.IP_HEADER || "x-forwarded-for")?.split(",")[0].trim().slice(0, 60) ?? null
  await rows(`insert into staff_log (what, user_id, staff_id, clinic_id, to_staff, detail, email_mark, ip, agent) values ($1, $2, coalesce($3, (select id from staff where user_id = $2)), coalesce($4, (select clinic_id from staff where user_id = $2 or id = $3 limit 1)), $5, $6, $7, $8, $9)`, [what, x.user ?? null, x.staff ?? null, x.clinic ?? null, x.to ?? null, x.detail?.slice(0, 500) ?? null, x.mark ?? null, ip, agent])
}
