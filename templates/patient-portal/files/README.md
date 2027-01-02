# Your patient portal

This app was made with the Patient portal template of [OpenSal UI](https://opensal.dev). Patients see their visits, results, medicines, messages and bills in it, on a phone, a tablet and a computer. Every file here is yours to change.

```
npm run dev
```

Scan the code with a phone, or press `i`, `a` or `w` for the iPhone simulator, Android or a browser. Sign in with any email. In the sample app any six numbers work, and `000000` shows what wrong ones look like. To see the first pages again, choose **Set up my account**. Any code from the clinic works there, and `RIVER-0000` is a wrong one.

**It is a preview, with made-up people. It is not for real patients.** Before you use it for care you need your own server with real records, and a clinical, a security and a legal review.

## Where things are

| Folder | What is in it |
|---|---|
| `app` | The addresses, one file for each screen. An address holds an id, and never a name |
| `features` | The screens |
| `data/source.ts` | What the screens ask your server for |
| `data/sample.ts` | The made-up answers, kept in memory |
| `data/index.ts` | Who answers, and the name, address and numbers of your clinic |
| `lib` | The session and the lock, the connection, dates, reminders, the calendar, printing and files |
| `components/opensal` | The OpenSal UI components |
| `.opensal` | The original of every file, so updates can tell your changes from ours. Commit it |

## What is in it

- **First pages.** A code from the clinic, their birth date, a passkey, what to call them, who they look after, and notifications.
- **Home.** The path to the next visit, the one thing to do next, today's medicines, and what is new.
- **Visits.** Book, change or cancel, check in before the visit, sign a form, the way there, a video visit, and the summary after it.
- **Health.** Results in plain words, medicines and refills, allergies, conditions, vaccines, measurements, a care plan and documents.
- **Messages.** With the doctor, a nurse, the front desk or billing. It says what to do in an emergency.
- **Bills and forms.** What insurance paid, paying all or in parts, receipts, the insurance card, and forms to fill in or sign.
- **You.** Family, sharing, who opened the record, a copy of the record, and asking for a correction.

## Make it yours

1. **Your server.** Write your own `Source` with the functions in `data/source.ts`, and return it from `data/index.ts`. Each one is one question. The server decides who may see what, writes down who looked, and does a thing once for each `key`. A real build has no made-up people, so it stops until you did this.
2. **Your clinic.** The name, the address, the phone number and the emergency number are in `data/index.ts`.
3. **Your look.** The colors are in `global.css`, the typeface in `lib/typeface.ts`, and the logo in `features/brand.tsx`.
4. **Your app's name.** Change `name`, `slug`, `scheme` and the two ids in `app.json`, and add your icons.
5. **Your services.** Start your video call in `features/video.tsx`. Start your payment company in `pay` and `addCard`. Card numbers must never go through the app or your server. Put your own map in `features/map.tsx`.
6. **Notifications.** The app asks for the permission. Sending them is up to your server. They should never say anything about health: "You have something new" is enough.

## What it does for safety

| | |
|---|---|
| Locks | After 5 minutes without a touch, and what was open stays behind the lock. They can also lock it by hand |
| Keeps nothing | Records live only in memory. Nothing about a patient is written on the phone |
| Says who decides | The words "a little high" come from your clinic. The app never decides what a number means |
| Needs a person | To sign a form and to agree to something |
| Shows who looked | A list of who opened the record, and a way to report it |
| Other people | Somebody who looks after another person opens one record at a time, and the app always says whose it is |

The lock protects a phone that lies around. It doesn't replace signing in: end the session on your server too.

## Updates

```
npx @opensal/ui@latest update --template patient-portal
```

It brings the new version and keeps your changes. Where both changed the same lines, it asks.
