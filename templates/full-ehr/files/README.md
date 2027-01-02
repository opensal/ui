# Your clinic app

This app was made with the Full EHR template of [OpenSal UI](https://opensal.dev). Every file here is yours to change.

```
npm run dev
```

Open http://localhost:3000 and sign in. In the sample app any password and any six numbers work.

**It is a preview, with made-up people. It is not for real patients.** Before you use it for care you need the real sign-in below, your own server for records, and a clinical, a security and a legal review.

## Where things are

| Folder | What is in it |
|---|---|
| `app` | The addresses: one folder for each page |
| `features` | The screens, one folder for each section |
| `data` | What the screens ask for (`source.ts`), and the made-up answers (`sample.ts`) |
| `lib` | Who is signed in, and checks of what a browser sends |
| `db` | The tables for staff accounts, rights and the sign-in log |
| `components/opensal` | The OpenSal UI components |
| `.opensal` | The original of every file, so updates can tell your changes from ours. Commit it |

## Make it yours

1. **Records.** Write your own `Source` with the functions in `data/source.ts`, and return it from `data/index.ts`. `data/rights.ts` says which right each function needs, and refuses the rest. Which patients somebody may see is for your `Source` to check.
2. **Sign-in.** Turn on the real one, below. The sample one refuses to run in production.
3. **Sections you don't need.** Delete the folder in `app` and in `features`, and its line in `features/frame/places.ts`.

## Turn on the real sign-in

It uses [Better Auth](https://better-auth.com), inside this app and on your own Postgres. No other company holds your accounts.

1. In `.env.local`, set `DATABASE_URL`, `AUTH_SECRET` (make one with `openssl rand -base64 32`), `APP_URL`, and `ALLOW_SIGN_UP=yes`.
2. Run `npm run db:setup`, then `npm run dev`. Until you set `SMTP_URL`, emails are printed where the app runs.
3. Open `/sign-up` and make your clinic. Then take `ALLOW_SIGN_UP` away, so nobody else can.

| What it does | How |
|---|---|
| Second step for everybody | A passkey or a sign-in app, with 8 backup codes. No text messages and no codes by email |
| Locks | After 15 minutes, or 5 if the owner says so. What was being written stays |
| Asks again | Before signing, refills, and changes to who may do what, after 10 minutes |
| Stops guessing | 10 wrong passwords, and that account waits 15 minutes |
| Rights | Read again for every request. Turning somebody off counts at once |
| Log | Every sign-in and every change of access. The database refuses to change it |

Lost phone: a backup code, or a colleague with the settings right presses Lost phone on the team page. For an owner with neither, run `npm run staff:reset -- owner@example.com` where the database can be reached.

Before you go live: serve it over https, keep `AUTH_SECRET` and the database out of the code, and set `IP_HEADER` to the one your host writes itself. Your host, your database and your email company may each need an agreement about patient data. When Better Auth has a security update, take it the same day: `npm install better-auth@latest @better-auth/passkey@latest`. An account belongs to one clinic. Patients don't sign in here.

## Put it in Docker

You need [Docker](https://docs.docker.com/get-started/get-docker/). If you didn't choose it when you made the app, run `npx @opensal/ui host docker` first. Then:

```
npm run deploy
```

It builds the app, starts it with a Postgres of its own, makes the tables and waits until it is well. Open http://localhost:3000. It is a test app: the patients are made up, and emails are not sent. Read them with `docker compose --env-file .env.local logs app`, then open the link in the one for your account.

- **The settings** are in `.env.local`. After a change, run `npm run deploy` again. Keep `DB_PASSWORD` and `AUTH_SECRET`, with a copy in your password manager.
- **After your clinic is made**, take `ALLOW_SIGN_UP` away, so nobody else can make one.
- **On a server**, only that server can reach the app until you put an https proxy in front of it, such as Caddy or nginx. Set `APP_URL` to the address people open, and `IP_HEADER` to the header your proxy writes the visitor's address in.
- **Back up the database.** `docker compose --env-file .env.local exec db pg_dump -U clinic clinic > staff.sql` makes a copy. It holds your staff's accounts, so keep it somewhere safe and out of Git.
- **To stop it**: `docker compose --env-file .env.local down`. The accounts stay. With `--volumes` they are deleted for good.
- **Before real patients**, take `OPENSAL_SAMPLE` away, set `SMTP_URL`, and connect your own records. See the rest of this page.

Another host can use the same `Dockerfile`. It needs the settings above, and `DATABASE_URL`. `/api/health` tells it whether the app is well.

## Put it on Vercel

You need an account at [Vercel](https://vercel.com). If you didn't choose it when you made the app, run `npx @opensal/ui host vercel` first. Then:

```
npm run deploy
```

It runs Vercel's own tool, which asks you to sign in and to choose a project. It says what it will send and asks once. Then it sends your settings to Vercel's secret store, makes the tables, builds the app and waits until it is well. If there is no database yet, it offers one from Neon in your Vercel account. It is a test app: the patients are made up, and emails are not sent. Read them with `npx vercel logs --since 10m`, then open the link in the one for your account.

- **The settings** are in `.env.local`. After a change, run `npm run deploy` again. Keep `AUTH_SECRET`, with a copy in your password manager.
- **After your clinic is made**, take `ALLOW_SIGN_UP` away and deploy again, so nobody else can make one. Do it the same day: the address is on the internet.
- **Your own address**: add it in Vercel, set `APP_URL` to it, and deploy again. Do this before staff make passkeys, because a passkey works at one address only.
- **Files up to 4 MB.** Vercel refuses more than 4.5 MB at once, and the app says so before anybody sends. On a paid plan Vercel can take 20 MB: turn that on there, and set `UPLOAD_LIMIT=20000000`.
- **Made-up patients forget.** Vercel can run several copies of the app and stop them between visits, so a change to a made-up patient can be gone at the next page. Staff accounts are in your Postgres, and stay.
- **If a version is wrong**: `npx vercel rollback` brings the one before back. The tables stay as they are.
- **Before real patients**, take `OPENSAL_SAMPLE` away, set `SMTP_URL`, and connect your own records. Vercel and your database each need an agreement about patient data, and Vercel's is a paid extra. See the rest of this page.

## Connect the Provider app

The [Provider app](https://opensal.dev/docs/build/provider-app) is for phones and tablets. Set `EXPO_PUBLIC_SERVER` in that app to the address of this one, such as `https://ehr.example.com`. Nothing else is needed here: staff sign in with the same account and both steps, and see what their rights allow.

- `app/api/phone` answers it, `lib/phone.ts` is the sign-in, and `data/phone.ts` makes its answers from your `Source`.
- The app sends its session in a header. Cookies count for nothing there, so no website can ask in somebody's name.
- A lost phone: turn that session off in Account and settings, under the devices, or press Lost phone on the team page.
- Passkeys: set `PHONE_APP_IOS`, `PHONE_APP_ANDROID` and `PHONE_APP_ANDROID_KEYS` to the ids of your app. This app then answers `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json`, which Apple and Google read, and takes passkeys from that app only. The README of the Provider app has the steps.
- No use for it? Delete `app/api/phone`, and nothing can ask there.

To use Clerk or another service instead, see [Staff sign-in](https://opensal.dev/docs/build/staff-sign-in).

## Connect records with ClinikAPI

[ClinikAPI](https://opensal.dev/docs/data/clinikapi) is the headless EHR API. It holds patients, allergies, problems, reported medicines, prescriptions, notes and visits, with a sandbox of made-up patients to build on.

```
npx @opensal/ui@latest connect clinikapi
```

That writes a server route that refuses everyone until you say who may see what. Use the same connection in your own `Source`, and answer the rest from your own database.

## Colors

Everyone can choose light, dark and a color theme under Account and settings. To change what the clinic starts with, run `npx @opensal/ui@latest init --theme sand`.

## Connect real services

Copy `.env.example` to `.env.local` and fill in what you have. Each service is a test until then, and Account and settings, Connections, says which is which.

| For | Service | What to set |
|---|---|---|
| Video visits | LiveKit | `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` |
| Card payments | Stripe | `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, and `STRIPE_WEBHOOK_SECRET` for a webhook to `/api/payments/webhook` |
| Claims and coverage | Stedi | `STEDI_API_KEY`, and `STEDI_TEST_PAYER=yes` to reach only Stedi's test insurer |
| Dictation on phones | AssemblyAI | `ASSEMBLYAI_API_KEY`, and `ASSEMBLYAI_BAA_SIGNED=yes` after your company signed their agreement about patient data |
| Prescriptions | Yours | Write the functions in `data/prescribing.ts` |

To use another company, write the same few functions in `data/connections.ts`. Three things are kept as records only, and reach nobody yet: approvals, enrollments with a real clearinghouse, and joining an insurer's network.

### Dictation

Providers dictate in the [Provider app](https://opensal.dev/docs/build/provider-app). The phone sends each stretch of speech here, and this app asks the speech service, so the key never leaves your server. Without a key, notes are typed.

1. Make an account at [AssemblyAI](https://www.assemblyai.com) and sign their agreement about patient data (a BAA). Do this before any patient is heard.
2. Ask them to keep files for one hour at most. Each recording is deleted there as soon as its words are back, and this is the net under it.
3. Put the key in `ASSEMBLYAI_API_KEY`, and write `yes` in `ASSEMBLYAI_BAA_SIGNED`. With the real sign-in, nothing is sent before both are there.

What to know:

- This app keeps no sound. It takes sound only for an open visit, after the patient's yes is in the record, and from somebody who may write in the chart.
- Words come a few seconds after a pause. They are for medical language in English, Spanish, German and French. `ASSEMBLYAI_LANGUAGE` chooses one, such as `es`.
- Words nobody has read carry a line that says so, here and on the phone, and the note can't be signed with it.
- We tested this with made-up visits and a pretend service. Try it with your own account and made-up words first, and have a clinician judge the result.
- For another company, write the one function in `data/speech.ts`.

## New versions

Commit your work, then:

```
npx @opensal/ui@latest update --dry-run
npx @opensal/ui@latest update
```

Your changes and ours are combined. If both changed the same lines, the file shows both between `<<<<<<<` and `>>>>>>>`, and you choose.
