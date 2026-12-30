// For an owner who lost their phone and their backup codes: `npm run staff:reset -- owner@example.com`.
// It takes away the password and the second step, and signs them out everywhere. Then they press "Forgot it?" and set up both again.
import pg from "pg"

const email = process.argv[2]?.trim().toLowerCase(); if (!email || !process.env.DATABASE_URL) { console.error("Use: DATABASE_URL=... npm run staff:reset -- owner@example.com"); process.exit(1) }
const db = new pg.Client({ connectionString: process.env.DATABASE_URL }); await db.connect()
try {
  await db.query("begin")
  const [user] = (await db.query(`select u.id, s.id staff, s.clinic_id from "user" u join staff s on s.user_id = u.id where lower(u.email) = $1 and s.state <> 'off'`, [email])).rows
  if (!user) throw new Error("Nobody who works here has that email.")
  for (const t of [`"session"`, `"twoFactor"`, `"passkey"`, `"account"`]) await db.query(`delete from ${t} where "userId" = $1`, [user.id])
  await db.query(`update "user" set "twoFactorEnabled" = false where id = $1`, [user.id])
  await db.query(`insert into staff_log (what, clinic_id, to_staff, detail) values ('second-step-reset', $1, $2, 'From the command line')`, [user.clinic_id, user.staff])
  await db.query("commit"); console.log(`Done. ${email} can now press "Forgot it?" on the sign-in page.`)
} catch (e) { await db.query("rollback"); console.error(e.message); process.exitCode = 1 } finally { await db.end() }
