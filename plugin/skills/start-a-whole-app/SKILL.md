---
name: start-a-whole-app
description: Use when somebody wants a complete EHR, a phone app for providers, an app to book a doctor or a patient portal to begin from, or wants to update an app made from a template.
---

# Start a whole app

There are four. `full-ehr` is a Next.js app for a whole clinic. The others are Expo apps for phones, tablets and the browser: `provider-app` for clinicians, `book-a-doctor` for finding a doctor and booking, and `patient-portal` for patients and their own record. Ask `get_template` for what one has, its version and its commands.

In a terminal `create` asks a person for the name, the look and extra services. `--yes` skips that. First ask the person what they want, and pass it on: `--name "My Clinic"`, `--theme sand`, `--typeface geist`, `--extras video,cards,claims,dictation`, and for a phone app `--app-id com.myclinic.app`. That id can't change after the first release, so never choose it for them. `--template full-ehr,provider-app` makes both. `--host docker` gets it ready for `npm run deploy`, which needs Docker. `--host vercel` does the same for the person's own Vercel account: the app is then on the open internet and may cost money, so let the person run that one, sign in and say yes. Both start a test app. Never put it on the open internet, and never take `OPENSAL_SAMPLE` away, without asking the person.

## The Full EHR

`npx @opensal/ui@latest create my-clinic --template full-ehr --yes` makes a Next.js app with sign-in, a dashboard, patients and charts, visits, calendar, inbox, orders, referrals, forms, telehealth, billing, insurance, reports and settings. It runs on made-up people. It is not for real patients until its owner has added a real sign-in and real records, and had a clinical and a security review. Say so when you hand it over.

1. **Read its README first.** It says what each folder is for.
2. **Records.** Write a `Source` with the functions in `data/source.ts` and return it from `data/index.ts`. The first argument is always who is asking. Check there what they may see.
3. **Sign-in.** The sample one lets anybody in and refuses to run in production. Leave it that way. For the real one, set `DATABASE_URL`, `AUTH_SECRET` and `APP_URL`, run `npm run db:setup`, and follow the README. Its screens are the same parts as in `add-staff-sign-in`. Never weaken the second step, the lock or `data/rights.ts`, and never add an address to `app/api/auth` without asking a person. A new function in `Source` gets a line in `data/rights.ts`.
4. **Services.** Video, cards and claims are tests until their keys are in `.env.local`. Never ask for a key in a chat, never print one, and never commit that file.
5. **Take out what isn't needed.** Delete the folder in `app` and in `features`, and its line in `features/frame/places.ts`.

## The provider app

`npx @opensal/ui@latest create my-provider-app --template provider-app --yes` makes an Expo app for doctors, nurse practitioners and other providers: sign-in, today, patients, charts, results, a visit with dictation, an inbox, refills and the calendar. It is a preview with made-up people too, and needs the same reviews.

1. **With the Full EHR.** Set `EXPO_PUBLIC_SERVER` to its address in `.env.local`. Sign-in and records then come from there, through `app/api/phone` in that app. Never widen `lib/phone.ts`, take a cookie there, or answer without `person()`.
2. **With another server.** Write a `Source` for `data/source.ts` and a `Door` for `data/door.ts`, and return them from `data/index.ts`. Both only ask the clinic's own server, which decides everything. Throw `Refused` with the word that fits: `NEEDS_PROOF` makes the app ask who it is again.
3. **Keep nothing on the device.** Not in storage, not in an address, not in a notification. The session goes in the phone's secure store.
4. **Leave the lock, the cover and `personOnly` alone.** Only a person signs, acknowledges a critical result, answers a refill, or says that the patient agreed to be heard.
5. **Never set `EXPO_PUBLIC_SAMPLE` in a build for a real clinic.** Without it a real build has no made-up people in it. Anything named `EXPO_PUBLIC_` can be read by anybody who has the app, so never put a key there.

## The apps for patients

`npx @opensal/ui@latest create my-booking-app --template book-a-doctor --yes` makes an app where people find a doctor and book. `npx @opensal/ui@latest create my-patient-portal --template patient-portal --yes` makes one where patients see their own record. Both are previews with made-up people, and need the same reviews. For a single screen, use the `build-an-app-for-patients` skill.

1. **Connect a server.** Write a `Source` with the functions in `data/source.ts` and return it from `data/index.ts`. The server decides who may see what and writes down who looked. It does a thing once for each `key` it is sent.
2. **The app decides nothing about health.** The words about a result, the prices and what somebody owes come from the server. Never work them out in the app.
3. **Keep nothing on the device**, and put nothing about health in a notification, a calendar entry or an address. Never set `EXPO_PUBLIC_SAMPLE` in a build for real people: with it any six numbers open the record.
4. **Leave the lock, the emergency words and `personOnly` alone.** Only a person signs or agrees. Change the emergency number in `data/index.ts` to the one of their country.
5. **Cards.** Start the clinic's payment company in `pay` and `addCard`. A card number never goes through the app.

## Update it

Commit first. `npx @opensal/ui@latest update --dry-run` shows what would change, and `update` does it. It combines the person's changes with ours. Where both changed the same lines, the file has both between `<<<<<<<` and `>>>>>>>`. Read both, keep what the person meant, and ask when you can't tell. Then run `npx @opensal/ui@latest status --strict`. `get_template` says what each version asks of you, such as new functions in `Source`.
