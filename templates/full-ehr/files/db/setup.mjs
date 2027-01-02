// Makes the tables for staff sign-in: `npm run db:setup`. Each file in this folder runs once, in order, and all of it or none of it.
import { readdirSync, readFileSync } from "node:fs"
import pg from "pg"

// A try-out of a change at your host can be without a database. The sample sign-in stays shut there.
if (!process.env.DATABASE_URL && process.argv.includes("--if-set")) { console.log("No DATABASE_URL here, so no tables."); process.exit(0) }
if (!process.env.DATABASE_URL) { console.error("Set DATABASE_URL to your Postgres first. See the README."); process.exit(1) }
const db = new pg.Client({ connectionString: process.env.DATABASE_URL }); await db.connect()
try {
  await db.query("begin"); await db.query("select pg_advisory_xact_lock(724001)")
  await db.query("create table if not exists db_files (name text primary key, done timestamptz not null default now())")
  const done = new Set((await db.query("select name from db_files")).rows.map((r) => r.name)), here = new URL(".", import.meta.url)
  const next = readdirSync(here).filter((f) => f.endsWith(".sql") && !done.has(f)).sort()
  for (const f of next) { await db.query(readFileSync(new URL(f, here), "utf8")); await db.query("insert into db_files (name) values ($1)", [f]); console.log(`Done: ${f}`) }
  await db.query("commit"); if (!next.length) console.log("Nothing new.")
} catch (e) { await db.query("rollback"); console.error(e.message); process.exitCode = 1 } finally { await db.end() }
