# Changelog

## 0.14.1 (2027-01-02)

A fix for the two patient apps in the browser.

- In a slow browser, "Skip" in Book a doctor could show the first page again, instead of home. The same could happen in the Patient portal when a button goes back to one of the main places. Now they stay where they went. Phones and tablets with the app installed never had this.
- If you made an app from one of the two, run `npx @opensal/ui@latest update` in it.
- The Book a doctor and Patient portal templates are 0.1.1. The Full EHR template is 0.10.2 and the Provider app template is 0.5.3, with the same apps inside.

## 0.14.0 (2027-01-02)

Two whole apps for the people you care for, and the pieces they are made of.

- New template `book-a-doctor`: people find a doctor, see prices and free times, and book a visit. `npx @opensal/ui@latest create my-booking-app --template book-a-doctor`.
- New template `patient-portal`: patients check in, read results in plain words, and look after medicines, messages, bills, forms and family. `npx @opensal/ui@latest create my-patient-portal --template patient-portal`.
- Both work on phones, tablets and in the browser, light and dark. They are previews with made-up people, and not for real patients. A real build has no made-up people in it, and stops until it has your server.
- `create` asks for them too. The choice for both of the older ones is now called "Full EHR and Provider app".
- We pressed every button on every screen of both, on phones, tablets and computers.
- Twenty new items in a new group, Patient apps, on the web and in React Native: `intro-page`, `scene`, `doctor-card`, `free-times`, `who-pays`, `visit-ticket`, `care-path`, `body-places`, `plain-result`, `dose-list`, `feeling-scale`, `goal-walk`, `choice-cards`, `visit-list`, `done-banner`, `insurance-card`, `trend-line`, `sign-box`, `waiting-room` and `video-visit`.
- On a wide window `tab-bar` can stand at the left edge with the words beside the icons: `side="wide"`.
- New drawings that follow light and dark: a small clinic on a hill, a family with their doctor, and wide landscapes for a tablet or a computer.
- A new agent skill, `build-an-app-for-patients`.
- Two apps made on the same computer no longer show each other’s name in a browser.
- The Book a doctor and Patient portal templates are 0.1.0. The Full EHR template is 0.10.1, and the Provider app template is 0.5.2.

## 0.13.0 (2027-01-01)

Put a Full EHR on your own computer or server with one command.

- `create` asks where your web app will run. Docker is the first choice, and `--host docker` is the flag. Then `npm run deploy` puts the app and its own Postgres on your computer or your server, with the real staff sign-in.
- New `npx @opensal/ui host docker` does the same for an app you already have from the Full EHR template. It makes the two secrets it needs on your own computer, shows them nowhere, and never changes a setting that is there.
- The Full EHR template has a `Dockerfile`, a `compose.yaml` and a health page at `/api/health`, which says only whether the app and its database answer.
- To move an app you already have, run `npx @opensal/ui@latest update` first. The new files come with it.
- We tested it with the real image, a made-up clinic and made-up patients. Real patients need more: the README of the template lists it.
- The Full EHR template is 0.10.0. The Provider app template is 0.5.1, with the same app inside.

## 0.12.0 (2027-01-01)

Start a whole app by answering a few questions, and a mark for the parts that only show an example.

- `npx @opensal/ui create my-clinic` asks what you want now: a Full EHR, a Provider app or both, then the name, the colors, the font and extra services. Enter takes the usual answer, and you can go back. With `-y` it asks nothing. In a script, in CI and for a coding agent nothing is asked either.
- Each answer also has a flag: `--template full-ehr,provider-app`, `--name`, `--app-id`, `--server`, `--theme`, `--typeface` and `--extras`. The settings a service needs are written in `.env.local`, empty, and Git ignores that file.
- In a new Provider app the typeface and the colors are set up for you, and its name and its id for the app stores are your own.
- The name of your clinic shows in both templates.
- New `sample-data`, on the web and in React Native, for an app that is only partly connected. `SampleCard` gives a part a dashed edge and a mark, `SampleNote` is one line on top of a whole page, and `SampleData` is the mark on its own. Pressing the mark says why the part is an example, in your words.
- In the docs, a quick second press keeps the Customize panel open.
- The Full EHR template is 0.9.0, and the Provider app template is 0.5.0.

## 0.11.0 (2027-01-01)

Dictation in the Provider app. The provider talks, and the words are in the note a few seconds later.

- It works when the app is connected to your Full EHR and that has a key for AssemblyAI, with its model for medical words. Without one, notes are typed as before.
- The sound goes from the phone to your own server only. The server keeps none of it, and has each recording deleted at the speech service as soon as its words are back.
- Nothing is heard before the patient's yes is in the record. With the real sign-in, nothing is sent before you say that AssemblyAI's agreement about patient data is signed.
- `dictation` has `into` and `onInto`, on the web and on phones: the provider chooses which part of the note the words go into.
- Words nobody has read stay marked after the app was closed, and in the browser too. The note can't be signed with them.
- `customize`, the panel for colors and type, stays inside the window and scrolls when there is little room.
- `vital-tiles` on phones no longer leaves half of a narrow column empty.
- We tested it with made-up visits and a pretend speech service, not with real patients.
- The Full EHR template is 0.8.0, and the Provider app template is 0.4.0. The Provider app needs a new build.

## 0.10.1 (2027-01-01)

Passkeys in the Provider app. Staff sign in on a phone with the same passkey they use in the browser.

- A passkey signs in, opens the locked app, shows that it is them before signing, and can be made, added and removed on the phone.
- Your server lets only your own app ask for one. It checks the app, the person, and that an answer is used once.
- You turn it on: set `EXPO_PUBLIC_PASSKEYS=yes` in the app and the ids of your app on the server, then make a new build. Until then the app uses six numbers.
- A locked session can't add a passkey or a sign-in app any more, in the browser too. Take this update for that alone.
- The Full EHR template is 0.7.0, and the Provider app template is 0.3.0. There is nothing to run on the database.

## 0.10.0 (2026-12-31)

The Provider app and the Full EHR work together: one sign-in, and the same patients, results, messages and notes.

- Set `EXPO_PUBLIC_SERVER` in the Provider app to the address of your Full EHR. Staff sign in with the account they have, with the same second step, rights and log.
- What a provider does on a phone, such as acknowledging a result, answering a message or signing a note, is there in the browser at once.
- The session stays in the phone's secure store. A face or a finger opens a locked app, and the server checks it too.
- Without a speech service of your own, a connected app lets you type the note. It never puts made-up words in one.
- New website part: `cookie-choice`, a slim bar that asks before analytics start.
- The Full EHR template is 0.6.0. Run `npm run db:setup` once after you update. The Provider app template is 0.2.0.
- Passkeys can't be used in the phone app yet. The sign-in app and backup codes can.

## 0.9.1 (2026-12-31)

The staff app has a better name: the Provider app.

- `npx @opensal/ui@latest create my-provider-app --template provider-app` makes it. It is for doctors, nurse practitioners and other providers. The screens are the same as in 0.9.0.
- Its package is `@opensal/template-provider-app`. The old name, `staff-app`, still works in `create` and gives you the new one.
- If you made an app from `staff-app` 0.1.0, it goes on working. To follow new versions, make a new one from `provider-app` and move your changes over.
- The guide has the new name too. Its old address sends you there.
- The Full EHR template is 0.5.2, made with this version.

## 0.9.0 (2026-12-31)

A second whole app to start from: a staff app for phones and tablets.

- `npx @opensal/ui@latest create my-staff-app --template staff-app` makes an Expo app for the people who work in a clinic: sign-in, today, patients, charts, results, visits with dictation, an inbox, refills and the calendar. It is a preview with made-up people, not for real patients.
- On a tablet the places stand at the left edge, the list of patients stays beside the chart, and the inbox beside the message.
- It locks after 5 minutes and keeps what was being written, keeps no records on the device, and covers itself in the list of open apps.
- New guide: Staff app for phones. The MCP server and the skills know both templates.
- `create` works for React Native templates too.
- `lock-screen` takes `chosen`, so it doesn’t say that nobody was there when somebody locked it themselves.
- In React Native, `sign-in-form`’s frame takes `art`, a picture for the panel on a tablet, as on the web.
- A chart’s readout closes with Escape from the very first moment it is open.
- The Full EHR template is 0.5.1, made with this version.

## 0.8.0 (2026-12-30)

A real staff sign-in, its eight screens as components, twelve components for the daily work of a clinic, and a readout on every chart.

- The Full EHR template is 0.5.0. Set `DATABASE_URL`, and staff sign in for real, with Better Auth inside your app and on your own Postgres. Without it the sample sign-in stays, so you can still try everything in a minute.
- Everybody needs a second step: a passkey or a sign-in app, with backup codes. There are no text messages and no codes by email.
- The app locks after 15 minutes, or 5 if the owner says so. What was being written stays.
- Signing, refills and changes to who may do what ask who it is again after 10 minutes.
- Every read and every save needs a right, in one list: `data/rights.ts`. The menu shows only what somebody may open.
- Owners can turn off access at once, help with a lost phone, and hand the clinic over. The log of all this can't be changed.
- New guide: Staff sign-in, with how to use Clerk or another service instead.
- Eight sign-in components, on the web and in React Native: `sign-in-form`, `second-step`, `backup-codes`, `new-password`, `code-input`, `lock-screen`, `confirm-identity` and `sign-in-methods`. They check nothing themselves: your server does. The template uses them too.
- Twelve components for the daily work of a clinic, on the web and in React Native: `inbox`, `message-thread`, `dictation`, `schedule`, `day-list`, `next-visit`, `menu-list`, `patient-finder`, `patient-bar`, `vital-tiles`, `refill-request` and `no-connection`. Each one fits a phone, a tablet and a computer by the room it has.
- The inbox stands beside the open message when there is room, and takes turns with it on a phone. A message that didn’t go keeps its words, and can’t arrive twice.
- Dictation starts only after the patient said yes, says in words whether it is listening, and marks what software wrote until a person has read it.
- In React Native, `tab-bar` takes `side`, to stand at the left edge of a tablet.
- Every chart and graph now says its values when somebody points at it, touches it or uses the arrow keys: the date, the numbers, what changed, and high, low or critical by shape and word. It never leaves the window, and no card can cut it off.
- New `chart-readout`: the same readout for your own bars and shapes.
- Small lines take `labels`, so each value can say when it was taken. `Sparkline`, `MetricList`, `ProblemTable` and three screens have them.
- `site-footer` is now the footer of our own site: the columns, a button that holds everything still, and `FooterName`, your name as wide as the page.
- Treatment plan, day plan and the other specialty blocks and charts fill the room they have. In a page that centers them they used to shrink to a strip. Day plan is one line from a tablet up.
- The donut chart puts its names under the ring on a very small phone, so they never meet their numbers.
- The MCP server has three more tools: `get_template`, `find_guide` and `whats_new`. `get_add_command` takes your package manager.
- Five more skills for coding agents: staff sign-in, the daily work of a clinic, charts, phones, and websites. The others know the whole screens, updates and every screen size.

## 0.7.0 (2026-12-30)

Four screens for signing in through a hospital, on the web and in React Native.

- `connect-hospital`: someone picks the hospital or clinic where they get care. It searches your list, or your server's.
- `app-access`: one switch for each kind of record your app may see or add. What a person turns off is never asked for: `smart-auth` cuts your scopes down to their choice, and an address can never ask for more.
- `open-chart`: a bar with whose chart is open and their allergies. It says when the record system moves on to somebody else, and when the sign-in is about to end.
- `session-ended`: covers the chart when a sign-in is over. What was being written stays.
- pnpm, Yarn and Bun are at home here. Pick one on any command of the site and every page follows. The tool adds packages with the one your project uses, in a workspace too, or in a new project with the one you started it with. `--pm` chooses another.
- `CodeBlock` can hand you its open tab, with `tab` and `onTabChange`, so several blocks change together. `CommandLine` takes something `before` the command.
- The page of the package on npm shows what you can build, with pictures, and every command.
- The Full EHR template is 0.4.3, made with this version.

## 0.6.0 (2026-12-30)

Connect a hospital's records, and sign people in through its own system.

- `data-fhir` connects the blocks to any FHIR R4 server, such as a hospital's record system. It reads the chart, with lab results and earlier values, and saves allergies, problems, reported medicines, vaccines, goals and vital signs. A save is only offered when the server and the person both allow it.
- `smart-auth` signs people in with SMART on FHIR, from inside a record system or from your own site. No token reaches the browser. Both are tested against a practice server that follows the public standard, not yet against each vendor's own system.
- `npx @opensal/ui connect fhir` writes the routes for both.
- The Full EHR template is 0.4.2, with the same small changes.
- A lab result can carry the lab's own flag, `high`, `low` or `abnormal`, for when no range was given. It can also say that earlier results aren't known, instead of saying there were none.
- A prescription can be over without a date, and a note can be on file without a claim that it was signed.
- A vaccine with a lot number and no arm no longer shows a stray word where the arm goes.
- A lab panel is only called "All in range" when every result in it has a range. Before, a panel without any ranges said so too.

## 0.5.1 (2026-12-30)

- A clinical status is smaller on a phone and a tablet: 22 px high, and 26 px on a computer as before. In React Native it is 22 everywhere. For a tight place on a computer, such as a tile, `size="sm"` keeps it small.
- In a very narrow box, 0.5.0 could cut one word in two, such as "Critica" and "l". A word now stays whole. Several words still go on to a second line.
- `FlowLines` takes a `mark` for the stop in the middle, such as a logo.
- On the site: the official MCP logo wherever the MCP server is named, the Open Source Initiative's mark beside our MIT license, and new pictures and tags for a shared link to any page.
- The README is written for anyone who builds for health, not only for clinics.
- The Full EHR template is 0.4.1, with the same change.

## 0.5.0 (2026-12-29)

- Thirteen parts for a website or a docs page, on the web: `site-bar`, `site-footer`, `opening-cards`, `timed-tabs`, `flow-lines`, `device-frame`, `look-bar`, `library-tile`, `code-block`, `example-frame`, `on-this-page`, `page-links` and `split-button`. The ones that move stop for a pause button, a hidden page and anyone who asked for less motion.
- [opensal.dev](https://opensal.dev) is new, and built from these parts. Every component has a page with an address of its own, its words are there before any script runs, and old links still arrive.
- Every page of the site has a Markdown version, at its address with `.md` after it. [llms.txt](https://opensal.dev/llms.txt) lists them all, and there is a site map. The old `/items` files send you to the new ones.
- Most props now say what they do, in the docs and to a coding agent.
- A new logo: an O, slid open into an S, with a person at its tip. It is on the site, in the browser tab, on every shared picture and in the Full EHR template's sample clinic.
- A new agent icon, `AgentIcon`, drawn for OpenSal UI: a calm face with a heartbeat along the top. It takes the place of the sparkle wherever an agent or AI wrote something.
- `DateOfBirth` is new, on the web and in React Native. Type a birthday, paste it or let the browser fill it in, and it says the date in words and the age: days, weeks and months for a baby. Its calendar starts with the year, so nobody pages back sixty years.
- `DateField` is new in `date-picker`: any day in a form, typed or picked, with a calendar that jumps to any year. It takes the place of the browser's own date box in the insurance and enrollment screens and in the Full EHR template.
- The connection to [ClinikAPI](https://opensal.dev/docs/data/clinikapi), the headless EHR API, has its own name: `data-clinikapi`, `createClinikApiAdapter` and `npx @opensal/ui connect clinikapi`. The earlier names, with ClinikEHR in them, still work. Booking now asks for the permission to see free times, and a prescription can say it was not dispensed yet or is out of stock.
- `text-on-solid` is a new color name, for white words on a solid color other than the main one.
- A wrong date now says why, such as "February 2027 has 28 days."
- A search result in `command` can have a second line, with `detail`. A choice in `segmented` can have an `icon`.
- Eight color themes: Light, Dark, Sand, Ocean, Forest, Grape, Terminal and Editorial, each with a light and a dark side. Choose one with `npx @opensal/ui init --theme sand`, or set `data-theme` on any part of a page. On a phone, call `setColorTheme`. Critical, High, Low, Normal and Pending look the same in all of them, and every text in every component is measured in every theme.
- Five new pages about design. [Design system](https://opensal.dev/docs/design-system) has the type sizes, leading, spacing, grid, corners and icon rules in pixels. [Colors](https://opensal.dev/docs/colors) shows every color in light and dark with its contrast, in each theme. Dark mode, Animation and Composition have code to copy.
- A clinical status with long words goes on to a second line, whole, and never pushes past its box. It is never stretched by what is around it. On a phone too.
- Charts in a wide card are drawn for the room they have, so their words keep their size on a tablet. Vaccine records, prescriptions, enrollments, the dashboards and the note about somebody waiting in a call fit narrow screens better.
- The logos of all nineteen coding tools are in the docs. `Command` can show a logo beside an action, with `mark`.
- `customize` is new: a panel, and a button that opens it, where somebody chooses the theme, light or dark, the shape and the typeface. `useLook` remembers it on their device. `ThemePreview` shows the themes one after the other.
- The docs have a new order: Overview, Installation, MCP server, Build and Connect your data. Nineteen coding tools have a page of their own, with setup, a check, prompts and fixes: [Claude Code](https://opensal.dev/docs/mcp/claude-code), Claude, Cursor, Grok Build, VS Code, GitHub Copilot, Codex, Windsurf, Kiro, Gemini CLI, Zed, JetBrains, OpenCode, Antigravity, v0, Lovable, Replit, Bolt and Base44. Old addresses still arrive.
- New guides: Next.js, Vite, the shadcn CLI, patient charts, intake forms, video visits, eSignature, CMS-1500 claims, FHIR, Stedi, and an EHR on ClinikAPI step by step.
- The library is in clearer groups, and screens have clearer names, such as Patient timeline and Clinic day dashboard. The names you install them by are the same.
- The Full EHR template is 0.4.0. Everyone can choose a color theme under Account and settings, and the README says how to connect ClinikAPI. - `npm run dev` shows the sign-in page again. Next.js 16.5 is stricter about routes while you develop, and answered "There is nothing here" for sign-in, sign-up and the pages patients open. Built apps were not affected. Run `npx @opensal/ui@latest update` in an app you already made.
- Every template is now checked with `npm run dev` too, so this can't come back.
- Pressing Continue on the template's sign-in or sign-up page before its script had loaded could put the email and password in the page's address. Forms no longer do that, and a check with scripts turned off proves it. Please update an app you already made.

## 0.4.0 (2026-12-29)

- The CMS-1500 claim form and the three insurance components now come in React Native: `cms-1500`, `patient-insurance`, `provider-insurance` and `provider-enrollment`. They are whole screens for a phone and a tablet, with the same checks and the same words as on the web.
- On a tablet the claim form has every box where the paper has it. On a phone it comes in six parts, and each check takes you to its box.
- They bring no camera or file picker of their own. Your app opens the one it has and gives back what somebody chose.
- On a tablet, a sheet is now as wide as a form needs, and no wider.
- An example of a phone screen in the docs and for coding agents now comes with the made-up people it uses, so it runs as it is.
- The Full EHR template is 0.3.2. Nothing looks or works differently.

## 0.3.1 (2026-12-28)

- `npm run build` works again in a new Vite app. Many components, `select` among them, had an import that nothing used, and the settings of a new Vite app refuse that. Run `npx @opensal/ui@latest update` to get the clean files. Nothing looks or works differently.
- Every component is now checked with the settings of a new Vite app, so this can't come back.
- The Full EHR template is 0.3.1, with the same small clean-up.

## 0.3.0 (2026-12-28)

- A whole app from one command: `npx @opensal/ui create my-clinic --template full-ehr`. This preview has sign-in and sign-up, a team with invites, the dashboard with check-in, patients, a full chart, the visit from rooming to closing, the calendar, inbox, orders and results, referrals, forms with a builder and signing, telehealth with a video room, billing with invoices and pay links, insurance, reports, and account settings. Video, cards, claims and prescriptions go through connections you can swap, each with a test mode. It runs on made-up people and is not for live clinical use.
- Templates have a version of their own, and `update` moves your app to a newer one. It combines your changes with ours, marks the lines only you can decide, keeps files you deleted away, and asks you to commit first.
- The CMS-1500 claim form, version 02/12, with all 33 boxes, a check of each, and maps to and from your own records, an 837P file, FHIR and Stedi.
- Three components for insurance: every plan of a patient with what it covers and who pays first, the profile insurers ask of a clinician or a clinic, and enrollments for electronic files or a place in a network. `insurance-maps` connects them to your records, Stedi and FHIR.
- The typeface is now Figtree, on the web and in React Native, with every digit the same width so columns line up. Hanken Grotesk, SN Pro and Geist stay ready to choose. A project that already has a typeface keeps it until you run `init --typeface figtree`. Figtree draws a capital I and a small l the same, so member numbers, license numbers and other codes are in Geist Mono.
- Two more skills for coding agents: starting a whole app, and billing an insurer.
- A signature component: draw it, type your name in a handwriting style, or use one you saved. Only a person can do any of it.
- Also new as items of their own: tags, and every icon shape.

## 0.2.0 (2026-12-28)

- The typeface is now Hanken Grotesk, on the web and in React Native. Every digit in it is the same width, so columns of numbers line up.
- SN Pro, Geist and Figtree are ready to choose: `npx @opensal/ui init --typeface geist`, at the start or any time later. In a page, `data-typeface="geist"` switches it. For your own font, use `--typeface none` and set `--typeface`.
- `init` now loads the typeface for you on the web. In Expo it adds the font packages and shows what to put in `app.json`. A project set up with 0.1.0 keeps SN Pro until you change it.
- The MCP server and the set-up skill tell coding agents which typeface is the default, what the choices are, and to keep yours unless you ask. `get_add_command` takes `typeface`.
- Text inside React Native charts follows your typeface too, instead of always asking for SN Pro.
- The MCP server is hosted at `https://mcp.opensal.dev`, so agents on the web can use it with nothing to install.
- The docs and the registry for the shadcn CLI are at [opensal.dev](https://opensal.dev), with headers that let only our own scripts run.

## 0.1.0 (2026-12-27)

The first release. It is early: names and props will change, no clinician has reviewed the screens yet, and it is not for live clinical use. Add it with `npx @opensal/ui init`.

- An install tool and the MCP server in one package: `npx @opensal/ui`. It adds components with everything they need, checks every file, leaves files you changed alone, and writes a server route for records that refuses everyone until you say who may see what.
- Design tokens for light and dark, with contrast checks, for the web and React Native.
- Clinical status, and the components: buttons, fields, checkboxes, radio groups, switches, sliders, selects, cards, avatars, alerts, progress, skeletons, separators and empty states.
- Dialogs, sheets, popovers, tooltips, menus, comboboxes, a command palette, tabs, segmented controls, accordions, toasts, scroll areas, pagination, breadcrumbs and navigation.
- Calendar, date, date-range and time pickers, tables, a data table, a carousel and resizable panels.
- Ten charts: lab trend, vitals trend, blood pressure, medication timeline, growth chart, line, area, bar, pie and donut, and sparkline. Each reads out by pointer or arrow keys, turns into a table, and shows missing data as missing.
- Clinical blocks: allergies, problems, reported medicine, prescriptions, patient summary, booking, intake, a note draft, vitals, lab results, immunizations, goals, a care plan and consent. New entries show as waiting for review, and a save that fails keeps the words.
- React Native versions of 31 components, all ten charts and 14 clinical screens, on the same tokens, statuses, dates, chart maths and form rules as the web.
- A data connection: the adapter interface, React hooks, a mock backend, a server proxy that keeps keys off the device, checks any adapter can run, and a ClinikEHR connection.
- A docs site with a page for every item: a working example, its code, its props read from the source, and its phone screen. Run it with `npm run docs`.
- An MCP server for coding agents with nine read-only tools, seven skills, and a Coding agents page where you can try them. Every item page can be copied for an agent, and the docs come as plain text too.
- Everything is flat: solid fills, thin lines, and one soft shadow only for what floats over the page. The `outline` button is now `secondary`, a grey fill.
- A pill shape: round ends for buttons, fields, switchers, navigation, tags, choices and statuses, on the web and in React Native. It is the default everywhere. For small rounded corners, set `ShapeProvider shape="rounded"` once around an app, or `shape="rounded"` on one component. Cards, notes and dialogs have softer corners to match.
- Tabs and links can show a count, toggles can show a tick, and a tag can have a remove button. React Native has a toggle.
- Fixes from a trial where an agent built a patient page with only the MCP server: a failed save always says what failed, focus stays put when a button goes away, buttons are 44 pixels to a finger, lab results open on the critical one, and the theme colors the page in dark mode. The docs and the server show every shape and hook.
- A new sidebar for large screens. It folds to icons with a button or the [ key, lists such as today's patients open under their row, and links can show a count, a time or a critical result. It has a patient search, a clinic switcher and the signed-in person. `SidebarProvider` goes around it. Menu items can show a logo, a second line and a tick.
- Screens for eight specialties: dentistry, mental health, urology, pediatrics, surgery, internal medicine, pregnancy care and gynecology, each with a phone screen for the patient, and 26 parts to build your own. PHQ-9 and GAD-7 are included. Every limit, schedule and milestone list comes from your clinic.
- Thirteen health apps for React Native, three screens each, with motion: health, steps, cycle, weekly medicine, food, gym, classes, trails, self-care, meditation, yoga, pharmacy and clinic. They come with the parts they are made of: things that move, lines that draw themselves, a figure that shows an exercise or a yoga pose, and pictures that follow the theme.
- Security review fixes. `createHttpAdapter` and `createClinikEhrAdapter` now refuse every address that isn't https, however it is written, and a browser only sends records to its own site. An agent asks before it ticks off a care task or gives it an owner, and can't type the name on a consent. `Checkbox`, `Switch` and `Select` take `agentConfirm`. `adapterChecks` takes `otherPatientId`, to catch a record changed under another patient. The signing screen takes `onHandedBack`.
- Fifteen main screens, three designs each for the patient chart, the video visit, the dashboard, the intake form and signing, on the web and in React Native. They fit from 320 to 1920 pixels wide. A signature always starts empty, only a person can sign, and what a patient writes waits for a person before it is in the chart.
- On a phone every section of the specialty screens has its own layout, with nothing to scroll sideways: teeth in four rows, a diary and a day plan that read from top to bottom, and tables as lists. Text fields no longer make an iPhone zoom in.
- `Segmented` can be `personOnly`, for a choice an agent must never make.
- Blocks answer to the room they have, not to the width of the window.
- Tests that measure the components against the design.
- Clinical agent: fills forms, asks before saving, never signs, consents or acknowledges a critical result.
- UI SDK and Base UI editions from one source.
