# Your provider app

This app was made with the Provider app template of [OpenSal UI](https://opensal.dev). It is for doctors, nurse practitioners and other providers, on their phone or a tablet. Every file here is yours to change.

```
npm run dev
```

Scan the code with a phone, or press `i`, `a` or `w` for the iPhone simulator, Android or a browser. Sign in with any email. In the sample app any password and any six numbers work. An email that starts with `new` shows how somebody sets up their second step.

**It is a preview, with made-up people. It is not for real patients.** Before you use it for care you need your own server, a real sign-in, and a clinical, a security and a legal review.

## Where things are

| Folder | What is in it |
|---|---|
| `app` | The addresses, one file for each screen. An address holds an id, and never a name |
| `features` | The screens |
| `data/source.ts` | What the screens ask your server for |
| `data/door.ts` | What signing in asks your server for |
| `data/sample.ts` | The made-up answers to both, kept in memory |
| `lib` | The session and the lock, faces and fingers, the connection, colors, and drafts |
| `components/opensal` | The OpenSal UI components |
| `.opensal` | The original of every file, so updates can tell your changes from ours. Commit it |

## Make it yours

1. **Records.** Write your own `Source` with the functions in `data/source.ts`, and return it from `data/index.ts`. Each one is one question to your own server. The server decides who may see what, keeps the access log, and saves a thing once for each `idempotencyKey`.
2. **Sign-in.** Write your own `Door` the same way. Every check happens on your server. Keep the session in the phone's secure store, such as `expo-secure-store`, and never in plain storage. A real build has no sample people and no sample sign-in, so it stops until you have written these two.
3. **Your clinic.** The name, the phone number and the line on the sign-in screen are in `features/parts.tsx`, and so are the logo and the made-up faces.
4. **Listening.** `lib/speech.ts` pretends to hear. Put a speech service in its place. Ask first whether it signs an agreement about patient data.
5. **Your app's name.** Change `name`, `slug` and `scheme` in `app.json`, and add your bundle ids and icons.

## What it does for safety

| | |
|---|---|
| Locks | After 5 minutes without a touch, or sooner if the clinic says so. What was being written stays |
| Second step | A passkey or a sign-in app, with backup codes. No text messages and no codes by email |
| Asks again | When your server says so, before signing a note or answering a refill |
| Keeps nothing | Charts, messages and notes live only in memory. With no connection it says so. A note that isn't saved yet is lost when the app closes, and the screen says it isn't saved |
| Hides | The app covers itself in the list of open apps, and asks the phone to refuse screenshots |
| Needs a person | To sign, to acknowledge a critical result, to answer a refill, and to say that the patient agreed to be heard |

A face or a finger only opens the app on this phone. It is a check by the phone, not by your server, so your server still decides how long a session may go on.

## Passkeys

They need a development build and your own domain: Apple's associated domains and Android's asset links. Until then leave `passkey` and `makePasskey` out of your `Door`, and the buttons go away.

## Build it

`npm run ios` and `npm run android` make a build on your computer. `npx expo export --platform web` makes a page to look at. To see the sample in a build that isn't for development, set `EXPO_PUBLIC_SAMPLE=yes`. Never set it for a real clinic.

## Update it

Commit your work, then look first:

```
npx @opensal/ui@latest update --dry-run
npx @opensal/ui@latest update
```
