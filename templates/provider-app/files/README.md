# Your provider app

This app was made with the Provider app template of [OpenSal UI](https://opensal.dev). It is for doctors, nurse practitioners and other providers, on their phone or a tablet. Every file here is yours to change.

```
npm run dev
```

Scan the code with a phone, or press `i`, `a` or `w` for the iPhone simulator, Android or a browser. Sign in with any email. In the sample app any password and any six numbers work. An email that starts with `new` shows how somebody sets up their second step.

**It is a preview, with made-up people. It is not for real patients.** Before you use it for care you need your own server with real records, and a clinical, a security and a legal review.

## Where things are

| Folder | What is in it |
|---|---|
| `app` | The addresses, one file for each screen. An address holds an id, and never a name |
| `features` | The screens |
| `data/source.ts` | What the screens ask your server for |
| `data/door.ts` | What signing in asks your server for |
| `data/server.ts` | Asks the Full EHR for both |
| `data/sample.ts` | The made-up answers to both, kept in memory |
| `lib` | The session and the lock, faces and fingers, the connection, colors, and drafts |
| `components/opensal` | The OpenSal UI components |
| `.opensal` | The original of every file, so updates can tell your changes from ours. Commit it |

## Connect it to your clinic

It works with the [Full EHR](https://opensal.dev/docs/build/full-ehr-app) template as it is. Put its address in `.env.local`, and start again:

```
EXPO_PUBLIC_SERVER=https://ehr.example.com
```

Staff sign in with the account they have there, and see the same patients, results, messages and notes. The address needs `https`. While you develop, `http://` and the address of your computer in your own network works too. It is not a secret, and nothing named `EXPO_PUBLIC_` may be one.

`data/server.ts` asks the questions, and the Full EHR answers them in `app/api/phone`. The session is in the phone's secure store, and only there. After signing in, the phone also keeps a long random word behind the face or the finger. To open a locked app or to sign, the phone gives it up only after it saw the face, and the server checks it.

Two things are still only in the browser: prescribing something new, and marking a message as read without answering it. Passkeys need a few steps first: see [Passkeys](#passkeys).

## Dictation

Without a server the app plays a made-up visit, and the microphone stays off. Connected to the Full EHR, it listens once that server has a speech service: see Dictation in its README. Until then notes are typed.

- It starts only after the patient said yes, and the yes goes into the record first.
- The phone cuts the sound at pauses and sends each stretch to your server. It keeps sound only in memory, until the words are back.
- The provider chooses which part of the note the words go into, and can change that while they talk.
- Without a connection it goes on for up to ten minutes and writes the words later. It says what could not be written.
- Leaving the app pauses it. It never listens in the background.
- Every part that came from speech has to be read by a person before the note can be signed.

The question for the microphone is in `app.json`, under `expo-audio`. In Expo Go the phone asks with other words, so look at it in a build of your own.

## Make it yours

1. **Another server.** Write your own `Source` with the functions in `data/source.ts`, and return it from `data/index.ts`. Each one is one question to your own server. The server decides who may see what, keeps the access log, and saves a thing once for each `idempotencyKey`.
2. **Sign-in.** Write your own `Door` the same way. Every check happens on your server. `data/server.ts` shows how, with the session in the secure store. A real build has no sample people and no sample sign-in, so it stops until it has a server.
3. **Your clinic.** The name, the phone number and the line on the sign-in screen are in `features/parts.tsx`, and so are the logo and the made-up faces.
4. **Dictation.** See [Dictation](#dictation). With a server of your own, answer `listens` with the note, and write `heard` in your `Source`.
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

A phone without a face or a finger set up asks for a passkey or the password, and for a passkey or the six numbers before signing. However it was opened, a session ends after the hours your server allows.

## Passkeys

Staff can sign in with the passkey they use in the browser, or make one here. A phone hands out a passkey only to the app its website names. So you need the Full EHR on your own domain with https, open to the internet, and your own build. Expo Go can't do it.

1. Put your own `bundleIdentifier` and `package` in `app.json`.
2. In `.env.local` here, set `EXPO_PUBLIC_SERVER` to that domain and `EXPO_PUBLIC_PASSKEYS=yes`. `app.config.ts` adds the domain to the iPhone app.
3. In the `.env.local` of the Full EHR, set `PHONE_APP_IOS` to your Apple team id, a dot and the bundle id. Set `PHONE_APP_ANDROID` to the package name, and `PHONE_APP_ANDROID_KEYS` to the SHA-256 of its signing certificate.
4. Start the Full EHR again, open `/.well-known/assetlinks.json` and `/.well-known/apple-app-site-association` there, and check that your ids are in them.
5. Make a new build, and install it again.

The SHA-256 is in the Play Console under App signing, or ask for it with `keytool -list -v -keystore your.keystore`. Test builds have another certificate: put both in, with a comma between them. An iPhone needs a paid Apple developer account. Apple and Android both keep an old answer for a while, so a change can take a day.

Without `EXPO_PUBLIC_PASSKEYS` the buttons go away, and the app uses six numbers and backup codes. `lib/passkey.ts` opens the phone's window, and the server checks what comes back.

## Build it

`npm run ios` and `npm run android` make a build on your computer. `npx expo export --platform web` makes a page to look at. To see the sample in a build that isn't for development, set `EXPO_PUBLIC_SAMPLE=yes`. Never set it for a real clinic.

## Update it

Commit your work, then look first:

```
npx @opensal/ui@latest update --dry-run
npx @opensal/ui@latest update
```
