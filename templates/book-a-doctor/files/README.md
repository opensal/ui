# Your booking app

This app was made with the Book a doctor template of [OpenSal UI](https://opensal.dev). People find a doctor in it and book a visit, on a phone, a tablet and a computer. Every file here is yours to change.

```
npm run dev
```

Scan the code with a phone, or press `i`, `a` or `w` for the iPhone simulator, Android or a browser. People can look around without signing in. Sign in with any email. In the sample app any six numbers work, and `000000` shows what wrong ones look like. Somebody else is faster for the 10:20 AM time, so you can see that too.

**It is a preview, with made-up doctors and people. It is not for real patients.** Before you use it for care you need your own server, and a clinical, a security and a legal review.

## Where things are

| Folder | What is in it |
|---|---|
| `app` | The addresses, one file for each screen. An address holds an id, and never a name |
| `features` | The screens |
| `data/source.ts` | What the screens ask your server for |
| `data/sample.ts` | The made-up answers, kept in memory |
| `data/index.ts` | Who answers, and your phone number and the emergency number |
| `lib` | What they chose so far, the connection, dates, reminders, the calendar and printing |
| `components/opensal` | The OpenSal UI components |
| `.opensal` | The original of every file, so updates can tell your changes from ours. Commit it |

## What is in it

- **First pages.** Who they look after, where they are, who pays, when they can go, and reminders. Each one can be skipped.
- **Finding.** By name, by what hurts, by kind of doctor, on a list or a map, with filters for insurance, language, video and steps at the door.
- **A doctor.** What it costs, their free times, what they speak, and what it is like to go in.
- **Booking.** The time, who it is for, the reason, who pays, and one look over everything. When somebody was faster it offers the closest times.
- **Visits.** Change or cancel, questions before the visit, the way there, a video visit, the summary and the receipt.
- **Account.** Their details, the people they book for, insurance, notifications, look, language, and deleting the account.

## Make it yours

1. **Your server.** Write your own `Source` with the functions in `data/source.ts`, and return it from `data/index.ts`. Each one is one question. The server adds up every price, decides who may see what, and books a time once for each `key`. A real build has no made-up people, so it stops until you did this.
2. **Your numbers.** Your phone number and the emergency number of your country are in `data/index.ts`.
3. **Your look.** The colors are in `global.css`, the typeface in `lib/typeface.ts`, and the logo in `features/brand.tsx`.
4. **Your app's name.** Change `name`, `slug`, `scheme` and the two ids in `app.json`, and add your icons.
5. **Your services.** Put your own map in `features/map.tsx`, and start your video call in `features/video.tsx`.

## What it does for safety

| | |
|---|---|
| Emergencies | Before somebody books for chest pain or trouble breathing it says to call the emergency number |
| Keeps nothing | What they chose and what you answered live only in memory. Nothing about a patient is written on the phone |
| Prices | Your server adds them up, and the app only shows them |
| One booking | The same booking sent twice is booked once |

## Updates

```
npx @opensal/ui@latest update --template book-a-doctor
```

It brings the new version and keeps your changes. Where both changed the same lines, it asks.
