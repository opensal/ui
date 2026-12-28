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
| `lib` | Who is signed in |
| `components/opensal` | The OpenSal UI components |
| `.opensal` | The original of every file, so updates can tell your changes from ours. Commit it |

## Make it yours

1. **Records.** Write your own `Source` with the functions in `data/source.ts`, and return it from `data/index.ts`. Every function gets the signed-in person: check there what they may see.
2. **Sign-in.** Replace `lib/session.ts`. The sample one refuses to run in production.
3. **Sections you don't need.** Delete the folder in `app` and in `features`, and its line in `features/frame/places.ts`.

## New versions

Commit your work, then:

```
npx @opensal/ui@latest update --dry-run
npx @opensal/ui@latest update
```

Your changes and ours are combined. If both changed the same lines, the file shows both between `<<<<<<<` and `>>>>>>>`, and you choose.
