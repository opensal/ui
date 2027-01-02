import * as React from "react"
import { DeviceFrame } from "@/components/opensal/site/device-frame"
import { AgentDemo } from "../agent-demo"
import patientChart from "../samples/patient-chart.tsx?raw"
import intakeForm from "../samples/intake-form.tsx?raw"
import videoVisit from "../samples/video-visit.tsx?raw"
import esignature from "../samples/esignature.tsx?raw"
import cms1500 from "../samples/cms-1500.tsx?raw"
import { Both } from "../both"
import { Code, Facts, H2, List, P, Run } from "../ui"
import { Uses } from "../uses"

const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => <Facts head={head} columns="md:grid-cols-2" rows={rows.map(([name, ...cells]) => ({ name: <span className="font-sans text-base/6">{name}</span>, cells }))} />
function WholeApp() {
  return <>
    <H2>Create it</H2>
    <Run label="A whole clinic">{`npx @opensal/ui@latest create my-clinic --template full-ehr\ncd my-clinic\nnpm run dev`}</Run>
    <P>It asks for a name, colors, a font and extra services. Enter takes the usual answer, and Esc goes back. With `-y` it asks nothing. For a phone app too, with the same name and look, use `--template full-ehr,provider-app`.</P>
    <P>It is a preview with made-up people, and not for real patients. Before you use it for care you need the real sign-in, your own server for records, and a clinical and a security review.</P>
    <H2>Put it in Docker</H2>
    <P>Choose Docker when `create` asks where it will run, or run `npx @opensal/ui host docker` later. Then one command builds it and starts it with a database of its own, on your computer or your server.</P>
    <Run label="Start it in Docker">npm run deploy</Run>
    <P>It starts as a test app with made-up patients. The README of your app says how to serve it over https, back it up and stop it.</P>
    <H2>Put it on Vercel</H2>
    <P>Choose Vercel when `create` asks where it will run, or run `npx @opensal/ui host vercel` later. Then the same command puts it in your own Vercel account. It uses Vercel's own tool, says what it will send, and asks once. If you have no Postgres yet, it offers one there.</P>
    <Run label="Put it on Vercel">npm run deploy</Run>
    <P>Files can have up to 4 MB there, because Vercel refuses more than 4.5 MB at once. The README of your app has the rest.</P>
    <H2>What is in it</H2>
    <List items={["Sign-in with a second step, inviting staff, and what each role may see.", "The day, the calendar, patients, the chart, orders, results and a shared inbox.", "Video visits, intake forms and signing.", "Invoices, card payments, claims, patient and provider insurance, and enrollments.", "Reports, and settings for the clinic, services, hours, devices and appearance."]} />
    <P>For phones and tablets there is a template of its own: see Provider app for phones.</P>
    <H2>Make it yours</H2>
    <List items={["Every file is yours to change. `data/source.ts` lists what the screens ask for: write the same functions for your own records.", "The sample sign-in refuses to run in production. The real one waits for your database: see Staff sign-in.", "Delete a section you don't need: its folder in `app` and in `features`, and its line in `features/frame/places.ts`."]} />
    <H2>Real services</H2>
    <P>Each service is a test that reaches nobody until its keys are in `.env.local`. Settings, Connections, says which is which.</P>
    <List items={["Video visits with LiveKit: `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`.", "Card payments with Stripe: `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, and `STRIPE_WEBHOOK_SECRET` for a webhook to `/api/payments/webhook`.", "Claims and coverage with Stedi: `STEDI_API_KEY`. `STEDI_TEST_PAYER=yes` reaches only Stedi's test insurer.", "Dictation in the Provider app with AssemblyAI: `ASSEMBLYAI_API_KEY`, and `ASSEMBLYAI_BAA_SIGNED=yes` after your company signed their agreement about patient data.", "Prescriptions: write the functions in `data/prescribing.ts` for your service.", "Approvals, enrollments and joining a network are records only for now. They reach no insurer."]} />
    <H2>Connect your records</H2>
    <P>The screens only ever ask `data/source.ts`. Behind it you can use your own database, or ClinikAPI, the headless EHR API. The pages under Connect your data show both.</P>
    <H2>New versions</H2>
    <P>The template has a version of its own. Commit your work, look first, then update.</P>
    <Run>{`npx @opensal/ui@latest update --dry-run\nnpx @opensal/ui@latest update`}</Run>
    <P>Your changes and ours are combined. Where both changed the same lines, the file shows both and you choose. A file you deleted stays away.</P>
  </>
}
const PHONE = ["today", "chart", "visit"], SAYS: Record<string, string> = { today: "The day, with who comes next and what waits", chart: "A chart with a critical result on top", visit: "A visit while the app listens" }
function ProviderApp() {
  return <>
    <div className="flex h-95 items-start justify-center gap-6 overflow-hidden rounded-[26px] bg-violet-surface px-6 pt-9 md:h-120">{PHONE.map((n, i) => <DeviceFrame key={n} className={`w-55 shrink-0 ${["", "max-sm:hidden", "max-[1439px]:hidden"][i]}`}><Both src={(t) => `provider-app/${n}-${t}.webp`} alt={`${SAYS[n]}, with made-up people`} width={780} height={1688} className="h-auto w-full" /></DeviceFrame>)}</div>
    <H2>Create it</H2>
    <Run label="An app for phones">{`npx @opensal/ui@latest create my-provider-app --template provider-app\ncd my-provider-app\nnpm run dev`}</Run>
    <P>It asks for the name, and for the id your app will have in the app stores, such as `com.myclinic.app`. That id can’t change after the first release. With `-y` it asks nothing.</P>
    <P>Scan the code with a phone, or open it in a simulator or a browser. Any email, any password and any six numbers let you in.</P>
    <P>It is a preview with made-up people, and not for real patients. Before you use it for care you need your own server with real records, and a clinical, a security and a legal review.</P>
    <H2>What is in it</H2>
    <List items={["Sign-in with a passkey or a sign-in app, setting up the second step, and backup codes.", "Today: who comes next, what waits for you, and the rest of the day.", "Finding a patient, and the chart, with a critical result on top until somebody has acknowledged it.", "A visit that listens after the patient said yes, writes a draft, and waits for a person to read it and sign.", "An inbox for patients, results, refills and the team, and the calendar.", "Seven color themes, light and dark."]} />
    <H2>On a tablet</H2>
    <Both src={(t) => `provider-app/tablet-${t}.webp`} alt="A chart beside the list of patients on a tablet, with made-up people" width={1180} height={820} className="h-auto w-full rounded-[22px] border border-border" />
    <P>The five places move from the bottom to the left edge. The list of patients stays beside the chart, and the inbox beside the message.</P>
    <H2>Connect it to the Full EHR</H2>
    <P>Put the address of your Full EHR app in one line, and both work on the same records. Staff sign in with the account they have.</P>
    <Code label=".env.local" plain>{`EXPO_PUBLIC_SERVER=https://ehr.example.com`}</Code>
    <List items={["What a provider does on the phone, such as acknowledging a result, answering a message or signing a note, is there in the browser at once.", "The same second step, rights, lock and log count on both. Turning somebody off counts at once.", "The session stays in the phone's secure store. A face or a finger opens a locked app, and your server checks it too.", "Without a speech service of your own, the note is typed. Made-up words never go into a real note."]} />
    <H2>Dictate the note</H2>
    <P>The phone listens after the patient said yes, and the words appear a few seconds after each pause. It sends the sound only to your own server, and that asks the speech service. The first one is AssemblyAI, with its model for medical words.</P>
    <P>Sign their agreement about patient data first. Then, in the Full EHR:</P>
    <Code label=".env.local" plain>{`ASSEMBLYAI_API_KEY=...\nASSEMBLYAI_BAA_SIGNED=yes`}</Code>
    <List items={["The provider chooses which part of the note the words go into, and can change it while they talk.", "Your server keeps no sound, and has each recording deleted at the speech service as soon as its words are back.", "Words nobody has read stay marked, on the phone and in the browser, and the note can't be signed with them.", "With no connection it keeps listening for up to ten minutes and writes the words later. It says so when some could not be written.", "We tested it with made-up visits and a pretend service. Try it with your own account, and have a clinician judge the words.", "For another company, write one function in `data/speech.ts`."]} />
    <H2>Use passkeys on the phone</H2>
    <P>Staff can sign in with the passkey they already use in the browser, or make one on the phone. A phone hands out a passkey only to the app its website names, so this needs your own domain with https and your own build of the app.</P>
    <P>In the Provider app, then make a new build:</P>
    <Code label=".env.local" plain>{`EXPO_PUBLIC_SERVER=https://ehr.example.com\nEXPO_PUBLIC_PASSKEYS=yes`}</Code>
    <P>In the Full EHR, with the ids of your app:</P>
    <Code label=".env.local" plain>{`# Apple team id, a dot, the bundle id\nPHONE_APP_IOS=ABCDE12345.com.example.provider\n# Package name, and the SHA-256 it is signed with\nPHONE_APP_ANDROID=com.example.provider\nPHONE_APP_ANDROID_KEYS=1A:2B:3C:...`}</Code>
    <List items={["The Full EHR then answers the two small files Apple and Google read, under `/.well-known`. Both have to be open to the internet.", "An app from the Play Store is signed by Google. Use the certificate under App signing in the Play Console, and your own one beside it for test builds, with a comma between them.", "The server takes an answer only from your app, only after the phone checked the person, and only once.", "A locked app never adds a passkey. Adding and removing one asks who it is first."]} />
    <H2>Connect another server</H2>
    <P>The screens ask only two files, and your own server answers. `data/source.ts` is for records, and `data/door.ts` is for signing in. Write the same functions, and return them from `data/index.ts`.</P>
    <List items={["Your server decides who may see what, and keeps the access log.", "When it wants a fresh proof before a signature or a refill, it says `NEEDS_PROOF`. The app asks, and tries again.", "Keep the session in the phone's secure store, and never put a key in the app.", "A real build has no made-up people in it. Until it has a server, it stops."]} />
    <H2>What it does for safety</H2>
    <List items={["It locks after 5 minutes, or sooner if you say so. What was being written stays.", "It keeps no records on the device. With no connection it says so, and asks again when it is back.", "It covers itself in the list of open apps, and asks the phone to refuse screenshots.", "Only a person signs, acknowledges a critical result or answers a refill."]} />
    <H2>Its parts</H2>
    <P>Every screen is made of components you can also add one by one.</P>
    <Uses names={["next-visit", "day-list", "menu-list", "patient-finder", "patient-bar", "vital-tiles", "dictation", "inbox", "message-thread", "refill-request", "schedule", "no-connection"]} />
    <H2>New versions</H2>
    <P>Commit your work, look first, then update. Your changes and ours are combined.</P>
    <Run>{`npx @opensal/ui@latest update --dry-run\nnpx @opensal/ui@latest update`}</Run>
  </>
}
const CLERK = "// lib/session.ts\nimport { auth } from \"@clerk/nextjs/server\"\n\nexport const realSignIn = () => false\nexport const getSession = cache(async (): Promise<StaffMember | null> => {\n  const { userId, factorVerificationAge: age } = await auth()\n  // The second number is the second step, in minutes. Minus one means they have none.\n  if (!userId || !age || age[1] < 0) return null\n  const person = await staffByAccount(userId) // Your own table: who works here, and what they may do\n  if (!person || person.state !== \"working\") return null\n  return { ...person, proved: age[1] < 10 }\n})"
function StaffSignIn() {
  return <>
    <P>A new project starts with a sample sign-in, so you can look around in a minute. It lets anybody in and refuses to run in production. The real one is in the project too, and waits for a database.</P>
    <H2>Turn it on</H2>
    <P>You need a Postgres database. Put these in `.env.local`:</P>
    <Code>{`DATABASE_URL=postgres://...\nAUTH_SECRET=...        # openssl rand -base64 32\nAPP_URL=http://localhost:3000\nALLOW_SIGN_UP=yes`}</Code>
    <Run label="Make the tables">npm run db:setup</Run>
    <P>Start the app, open `/sign-up` and make your clinic. Then take `ALLOW_SIGN_UP` away, so nobody else can. Until you set `SMTP_URL`, emails are printed where the app runs.</P>
    <H2>What you get</H2>
    <List items={["Two steps for all staff: a password, and a passkey or a sign-in app. A passkey alone is enough, because the device checks the face, the finger or the PIN.", "Eight backup codes, each good for one use. No text messages and no codes by email.", "A lock after 15 minutes, or 5 if the owner says so. What was being written stays.", "Another look at who it is before signing, refills and changes to who may do what, after 10 minutes.", "Ten wrong passwords, and that account waits 15 minutes. Nobody else has to.", "Invites that work once and end after 7 days."]} />
    <H2>Who may do what</H2>
    <P>`data/rights.ts` lists every read and every save with the right it needs. It is checked on the server, whatever the screen shows, and a function without a line there doesn't build. Rights are read again for every request, so turning somebody off counts at once.</P>
    <P>Which patients a person may see is for your own `Source` to check. It gets the person, with their clinic and how far they may look.</P>
    <H2>When a phone is lost</H2>
    <List items={["They sign in with a backup code, and add a new passkey.", "Without codes, a colleague with the settings right presses Lost phone on the team page. They get an email and set up both steps again.", "For an owner with neither, run `npm run staff:reset -- owner@example.com` on your server."]} />
    <H2>Before real patients</H2>
    <List items={["Serve it over https, and keep the secret and the database out of your code.", "Your host, your database and your email company may each need an agreement about patient data, such as a BAA in the United States.", "Take security updates of Better Auth the same day.", "Have a security expert look at it. No sign-in makes an app compliant by itself."]} />
    <P>It uses Better Auth, an open source library that runs inside your app. We leave most of its add-ons out on purpose, and a browser can reach only the few addresses that signing in needs.</P>
    <H2>Build your own instead</H2>
    <P>The screens are eight components, on the web and in React Native. Your server checks the password, the code and the passkey, so they fit any sign-in service.</P>
    <Uses names={["sign-in-form", "second-step", "backup-codes", "new-password", "lock-screen", "confirm-identity", "sign-in-methods", "code-input"]} />
    <Run label="Add the screens">npx @opensal/ui@latest add sign-in-form second-step backup-codes lock-screen confirm-identity sign-in-methods</Run>
    <H2>Use Clerk or another service</H2>
    <P>Every page and every action asks `lib/session.ts` who is signed in, so that is the file to change. Give back the same person, with their rights. This is the idea with Clerk:</P>
    <Code label="With Clerk">{CLERK}</Code>
    <List items={["Require a second step in the service's own settings as well.", "Put its sign-in page in `app/sign-in`, and its own check in `features/prove/prove.tsx`.", "Keep who works here and their rights in your own database, and ask it every time.", "Such a company holds your staff's accounts. Ask whether it signs a BAA, and on which plan, before you start."]} />
  </>
}
function PatientChart() {
  return <>
    <Uses names={["patient-summary", "allergies", "lab-results"]} />
    <H2>Add the parts</H2>
    <Run label="Add items">npx @opensal/ui@latest add patient-summary allergies problems lab-results data</Run>
    <H2>Put them on a page</H2>
    <P>`ClinicalProvider` gives every part the same backend. `useRecords` loads one kind of record for one patient, and never shows one patient's records under another patient's name.</P>
    <Code label="A patient chart">{patientChart}</Code>
    <P>When a backend can't take something, `add` is missing and the form isn't there. You don't have to hide anything yourself.</P>
    <H2>Or start from a whole screen</H2>
    <P>Three finished designs show the same record in three ways: around today's visit, as a story over time, and on a drawing of the body. Each has a phone version.</P>
    <Facts head={["Screen", "When to use it"]} rows={[["chart-visit-screen", "The patient is in the room, and you need what matters today."], ["chart-story-screen", "Somebody new has to understand years in a minute."], ["chart-body-screen", "Where it hurts says more than when it started."]].map(([name, about]) => ({ name, cells: [about] }))} />
    <H2>Get it right</H2>
    <List items={["An empty list means nobody recorded anything. Say so, and ask.", "Show how old a number is. A weight from two years ago is not today's weight.", "Keep allergies in sight on every part of the chart, on a phone too.", "Only a person acknowledges a critical result. An AI agent is refused.", "Write down who opened which chart. Most places require it."]} />
  </>
}
function Intake() {
  return <>
    <Uses names={["fill-page-screen", "fill-scale-screen", "fill-body-screen"]} />
    <H2>Add it</H2>
    <Run label="Add items">npx @opensal/ui@latest add fill-page-screen</Run>
    <H2>Ask your questions</H2>
    <P>You give the questions and keep the answers. The screen handles the order, what is still missing, and moving with a keyboard.</P>
    <Code label="An intake form">{intakeForm}</Code>
    <H2>Three ways to ask</H2>
    <Facts head={["Screen", "Good for"]} rows={[["fill-page-screen", "A page of short questions, such as before a first visit."], ["fill-scale-screen", "How bad it is, from 0 to 10, with words for each end."], ["fill-body-screen", "Where it hurts, on a drawing, and as a list."]].map(([name, about]) => ({ name, cells: [about] }))} />
    <H2>Let staff write the form</H2>
    <P>`form-build-screen` is an editor for the questions. `form-paths-screen` shows which answer leads where. `form-chart-screen` says which answer goes into which part of the record.</P>
    <H2>Get it right</H2>
    <List items={["Nothing is chosen for the patient. Every yes or no starts empty.", "\"None of these\" clears the others, so an answer can't say two things.", "What was typed stays when a save fails.", "What a patient writes is a report. Show it as waiting until somebody at the clinic has read it.", "Send a link that works once and stops after a while. Never put a name in it."]} />
  </>
}
function Video() {
  return <>
    <Uses names={["call-note-screen", "call-picture-screen", "call-board-screen"]} />
    <H2>Add it</H2>
    <Run label="Add items">npx @opensal/ui@latest add call-note-screen</Run>
    <H2>Bring your own video</H2>
    <P>The screen draws the visit. The picture and the sound come from your video service: hand over its element as `video`. Until then a drawn person stands in, so you can build the page first.</P>
    <Code label="A video visit">{videoVisit}</Code>
    <H2>With LiveKit, ready to run</H2>
    <P>The Full EHR template has a whole visit on LiveKit: a waiting room, checking the camera and the microphone, letting the patient in, and the note beside the call. Set `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`.</P>
    <Run label="A whole clinic">npx @opensal/ui@latest create my-clinic --template full-ehr</Run>
    <H2>Get it right</H2>
    <List items={["Make the ticket for a room on your server, for one person and one visit.", "Ask everybody before you record. The screen has a button for it, and your app does the asking.", "What the software heard only joins the note when a person adds it.", "Give another way to reach the patient, for when the connection drops.", "Check with your video service what it keeps, and whether it signs the agreement you need."]} />
  </>
}
function Signing() {
  return <>
    <Uses names={["signature", "sign-paper-screen", "sign-fields-screen"]} />
    <H2>Add it</H2>
    <Run label="Add items">npx @opensal/ui@latest add signature</Run>
    <H2>Ask for a signature</H2>
    <P>A person draws it or types their name. Drawn lines are kept as shapes, so they stay sharp in print.</P>
    <Code label="A signature">{esignature}</Code>
    <H2>A whole paper</H2>
    <Facts head={["Screen", "What it is for"]} rows={[["sign-fields-screen", "Staff put the fields on a paper and choose who signs, and in which order."], ["sign-paper-screen", "The patient reads and signs, on their own phone."], ["sign-words-screen", "The same paper in plain words, next to the real text."], ["sign-together-screen", "Two people sign on one device at the clinic."]].map(([name, about]) => ({ name, cells: [about] }))} />
    <H2>Get it right</H2>
    <List items={["Only a person can sign. The pad refuses an AI agent.", "Take the time from your server, not from the phone.", "Keep what the paper said at that moment. If the wording changes later, the old signature belongs to the old words.", "Let people say no, and stop halfway, without losing what they did.", "Whether a signature counts in law depends on where you are and how you keep it. Ask somebody who knows."]} />
  </>
}
function Claims() {
  return <>
    <Uses names={["cms-1500", "claim-maps", "patient-insurance"]} />
    <H2>Add it</H2>
    <Run label="Add items">npx @opensal/ui@latest add cms-1500 claim-maps</Run>
    <H2>From your visit to the form</H2>
    <P>You say which of your fields goes where, once. From there the same claim becomes the form on screen and the file for a clearinghouse.</P>
    <Code label="A claim">{cms1500}</Code>
    <H2>What it checks</H2>
    <List items={["Every box that has to be filled in, and what is wrong with it in one sentence.", "NPI numbers that can't be real, dates that don't exist, and a line that points to no diagnosis.", "The member number against what you already know, when you pass `known`."]} />
    <P>A check says the form is complete. It doesn't say the insurer will pay.</P>
    <H2>Where it can go</H2>
    <Facts head={["Way out", "What for"]} rows={[["toCms1500", "The form itself, to read, fix or print over the real red one."], ["to837P", "An 837P file for any clearinghouse that takes one."], ["stediClaim", "Stedi, over its API."], ["fhirClaim", "A FHIR Claim."], ["claimMap", "Anything else. You write the map, and the types are checked."]].map(([name, about]) => ({ name, cells: [about] }))} />
    <H2>Get it right</H2>
    <List items={["Only a person sends a claim. An AI agent is refused.", "Give each claim its own number. It comes back with every answer.", "Send the same claim again with the same key, so a lost answer can't become a second claim.", "Codes and rules change every year. Keep yours up to date, and have a biller read the first ones."]} />
  </>
}
function AgentsInApp() {
  return <>
    <Table head={["An agent may", "Is it allowed?"]} rows={[["Fill in fields that aren't saved yet", "Yes"], ["Press a button", "After a person says yes"], ["Press a personOnly button", "Never"], ["Read an agentSecret field", "Never. It reads [redacted]"]]} />
    <H2>Try it</H2>
    <P>These are the real components and the real rules. The agent is pretend: it only knows the three things on its buttons.</P>
    <AgentDemo />
    <H2>Switch it on</H2>
    <Code>{`import { createClinicalAgent } from "@/components/opensal/lib/clinical-agent"\n\ncreateClinicalAgent({\n  // Show the sentence to the person and resolve with their answer.\n  confirm: (sentence, { signal }) => askThePerson(sentence, signal),\n})`}</Code>
    <H2>Mark your own controls</H2>
    <Code>{`<Button agentConfirm="Sends this allergy to the clinic for review">Send for review</Button>\n<Button personOnly>Acknowledge result</Button>\n<Field agentSecret>…</Field>`}</Code>
    <P>A tick box, switch or select that saves as soon as it changes needs an `agentConfirm` too, because an agent may fill in fields freely. Write `agentConfirm` so a person knows exactly what will happen, with the names and numbers in it. React Native has no agent support yet, so there only a person can press anything.</P>
  </>
}
/** What the two apps for patients have in common: the same way to make, connect and update them. */
type Guide = { name: string; folder: string; shots: [string, string][]; tone: string; first: string; has: string[]; wide: string; wideSays: string; server: string; yours: string[]; safety: string[]; parts: string[] }
function AppGuide({ name, folder, shots, tone, first, has, wide, wideSays, server, yours, safety, parts }: Guide) {
  return <>
    <div className={`flex h-95 items-start justify-center gap-6 overflow-hidden rounded-[26px] px-6 pt-9 md:h-120 ${tone}`}>{shots.map(([n, says], i) => <DeviceFrame key={n} className={`w-55 shrink-0 ${["", "max-sm:hidden", "max-[1439px]:hidden"][i]}`}><Both src={(t) => `${name}/${n}-${t}.webp`} alt={`${says}, with made-up people`} width={780} height={1688} className="h-auto w-full" /></DeviceFrame>)}</div>
    <H2>Create it</H2>
    <Run label="A new app">{`npx @opensal/ui@latest create ${folder} --template ${name}\ncd ${folder}\nnpm run dev`}</Run>
    <P>It asks for the name, and for the id your app will have in the app stores, such as `com.myclinic.app`. That id can’t change after the first release. With `-y` it asks nothing.</P>
    <P>{first}</P>
    <P>It is a preview with made-up people, and not for real patients. Before you use it for care you need your own server with real records, and a clinical, a security and a legal review.</P>
    <H2>What is in it</H2>
    <List items={has} />
    <H2>On a tablet and a computer</H2>
    <Both src={(t) => `${name}/tablet-${t}.webp`} alt={`${wideSays}, with made-up people`} width={1180} height={820} className="h-auto w-full rounded-[22px] border border-border" />
    <P>{wide}</P>
    <H2>Connect your server</H2>
    <P>{server}</P>
    <List items={yours} />
    <H2>What it does for safety</H2>
    <List items={safety} />
    <H2>Its parts</H2>
    <P>Every screen is made of components you can also add one by one.</P>
    <Uses names={parts} />
    <H2>New versions</H2>
    <P>Commit your work, look first, then update. Your changes and ours are combined.</P>
    <Run>{`npx @opensal/ui@latest update --dry-run\nnpx @opensal/ui@latest update`}</Run>
  </>
}
const BookADoctor = () => <AppGuide name="book-a-doctor" folder="my-booking-app" tone="bg-blue-surface" shots={[["home", "The first screen, with what to look for"], ["doctor", "A doctor with their free times and prices"], ["booked", "A visit that is booked"]]}
  first="Scan the code with a phone, or open it in a simulator or a browser. People can look around without signing in. To book, any email and any six numbers work."
  has={["First pages that ask who they look after, where they are, who pays and when they can go. Each can be skipped.", "Finding a doctor by name, by what hurts or by kind, in a list or on a map, with filters.", "A doctor’s prices, free times, languages, and what it is like to go in.", "Booking in a few steps, for themselves or for somebody they look after. When somebody was faster, it offers the closest times.", "Changing or cancelling a visit, questions before it, a video visit, the summary and the receipt.", "Saved doctors, notifications, insurance, look, language, and deleting the account."]}
  wide="The places move to the left edge, and doctors stand beside each other. On a computer the map stays beside the list." wideSays="Doctors with their free times on a tablet"
  server="The screens ask only `data/source.ts`, and your own server answers. Write the same functions, and return them from `data/index.ts`."
  yours={["Your server adds up every price. The app only shows it.", "A booking comes with a key, so the same one sent twice is booked once.", "Put your own map in `features/map.tsx`, and your video call in `features/video.tsx`.", "A real build has no made-up people in it. Until it has a server, it stops."]}
  safety={["For chest pain, trouble breathing or heavy bleeding it says to call the emergency number, before somebody books.", "What they chose stays in the phone’s memory, and is gone when the app closes.", "A calendar entry says only “Appointment”."]}
  parts={["intro-page", "doctor-card", "free-times", "who-pays", "visit-ticket", "choice-cards", "feeling-scale", "visit-list", "done-banner", "insurance-card", "waiting-room", "scene"]} />
const PatientPortal = () => <AppGuide name="patient-portal" folder="my-patient-portal" tone="bg-teal-surface" shots={[["home", "The path to the next visit, and what to do now"], ["health", "A body with the parts of the record around it"], ["result", "A test result in plain words"]]}
  first="Scan the code with a phone, or open it in a simulator or a browser. Any email and any six numbers let you in."
  has={["First pages with the code from the clinic, a passkey, family and notifications.", "Home: the path to the next visit, one thing to do next, and today’s medicines.", "Booking, checking in before the visit, signing a form, a video visit, and the summary after it.", "Results in plain words, medicines and refills, allergies, vaccines, measurements, a care plan and documents.", "Messages with the care team, bills and receipts, the insurance card, and forms.", "Family, sharing, who opened the record, a copy of it, and asking for a correction."]}
  wide="The places move to the left edge. On a computer they have their words, and a page with a lot on it has two columns." wideSays="The first screen of the portal on a tablet"
  server="The screens ask only `data/source.ts`, and your own server answers. Write the same functions, and return them from `data/index.ts`."
  yours={["Your server decides who may see what, and writes down who looked.", "The words about a result, such as “a little high”, come from your clinic. The app never decides what a number means.", "Your payment company takes the card. Card numbers never go through the app or your server.", "A real build has no made-up people in it. Until it has a server, it stops."]}
  safety={["It locks after 5 minutes, and nobody can see or read what is behind the lock.", "It keeps no records on the device.", "Only a person signs a form or agrees to something.", "A notification never says anything about health.", "Somebody who looks after another person opens one record at a time, and the app always says whose it is."]}
  parts={["care-path", "body-places", "plain-result", "trend-line", "dose-list", "goal-walk", "sign-box", "visit-ticket", "feeling-scale", "insurance-card", "waiting-room", "intro-page"]} />
export default { "/docs/build/full-ehr-app": WholeApp, "/docs/build/provider-app": ProviderApp, "/docs/build/book-a-doctor": BookADoctor, "/docs/build/patient-portal": PatientPortal, "/docs/build/staff-sign-in": StaffSignIn, "/docs/build/patient-chart": PatientChart, "/docs/build/intake-forms": Intake, "/docs/build/video-visits": Video, "/docs/build/esignature": Signing, "/docs/build/cms-1500-claims": Claims, "/docs/build/ai-agents": AgentsInApp } as Record<string, () => React.ReactNode>
