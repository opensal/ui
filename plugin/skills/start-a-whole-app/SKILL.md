---
name: start-a-whole-app
description: Use when somebody wants a complete EHR app to begin from, or wants to update an app made with the Full EHR template.
---

# Start a whole app

Ask `get_template` for what it has, its version and its commands.

`npx @opensal/ui@latest create my-clinic --template full-ehr` makes a Next.js app with sign-in, a dashboard, patients and charts, visits, calendar, inbox, orders, referrals, forms, telehealth, billing, insurance, reports and settings. It runs on made-up people. It is not for real patients until its owner has added a real sign-in and real records, and had a clinical and a security review. Say so when you hand it over.

1. **Read its README first.** It says what each folder is for.
2. **Records.** Write a `Source` with the functions in `data/source.ts` and return it from `data/index.ts`. The first argument is always who is asking. Check there what they may see.
3. **Sign-in.** The sample one lets anybody in and refuses to run in production. Leave it that way. For the real one, set `DATABASE_URL`, `AUTH_SECRET` and `APP_URL`, run `npm run db:setup`, and follow the README. Its screens are the same parts as in `add-staff-sign-in`. Never weaken the second step, the lock or `data/rights.ts`, and never add an address to `app/api/auth` without asking a person. A new function in `Source` gets a line in `data/rights.ts`.
4. **Services.** Video, cards and claims are tests until their keys are in `.env.local`. Never ask for a key in a chat, never print one, and never commit that file.
5. **Take out what isn't needed.** Delete the folder in `app` and in `features`, and its line in `features/frame/places.ts`.

## Update it

Commit first. `npx @opensal/ui@latest update --dry-run` shows what would change, and `update` does it. It combines the person's changes with ours. Where both changed the same lines, the file has both between `<<<<<<<` and `>>>>>>>`. Read both, keep what the person meant, and ask when you can't tell. Then run `npx @opensal/ui@latest status --strict`. `get_template` says what each version asks of you, such as new functions in `Source`.
