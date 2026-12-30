# Your clinic app

This app was made with the Full EHR template of [OpenSal UI](https://opensal.dev). Every file here is yours to change.

```
npm run dev
```

Open http://localhost:3000 and sign in. In the sample app any password and any six numbers work.

**It is a preview, with made-up people. It is not for real patients.** Before you use it for care you need your own sign-in, your own server for records, and a clinical and a security review.

## Where things are

| Folder | What is in it |
|---|---|
| `app` | The addresses: one folder for each page |
| `features` | The screens, one folder for each section |
| `data` | What the screens ask for (`source.ts`), and the made-up answers (`sample.ts`) |
| `lib` | Who is signed in, and checks of what a browser sends |
| `components/opensal` | The OpenSal UI components |
| `.opensal` | The original of every file, so updates can tell your changes from ours. Commit it |

## Make it yours

1. **Records.** Write your own `Source` with the functions in `data/source.ts`, and return it from `data/index.ts`. Every function gets the signed-in person: check there what they may see.
2. **Sign-in.** Replace `lib/session.ts`. The sample one refuses to run in production.
3. **Sections you don't need.** Delete the folder in `app` and in `features`, and its line in `features/frame/places.ts`.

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
| Prescriptions | Yours | Write the functions in `data/prescribing.ts` |

To use another company, write the same few functions in `data/connections.ts`. Three things are kept as records only, and reach nobody yet: approvals, enrollments with a real clearinghouse, and joining an insurer's network.

## New versions

Commit your work, then:

```
npx @opensal/ui@latest update --dry-run
npx @opensal/ui@latest update
```

Your changes and ours are combined. If both changed the same lines, the file shows both between `<<<<<<<` and `>>>>>>>`, and you choose.
