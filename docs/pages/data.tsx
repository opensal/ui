import * as React from "react"
import route from "../samples/clinikapi-route.ts?raw"
import chart from "../samples/clinikapi-chart.tsx?raw"
import fhirRoute from "../samples/fhir-route.ts?raw"
import smartSetup from "../samples/fhir-setup.ts?raw"
import own from "../samples/own-adapter.ts?raw"
import stedi from "../samples/stedi.ts?raw"
import { Code, Facts, go, H2, List, P, Run } from "../ui"

const Table = ({ head, rows, columns = "md:grid-cols-2" }: { head: string[]; rows: string[][]; columns?: string }) => <Facts head={head} columns={columns} rows={rows.map(([name, ...cells]) => ({ name: <span className="font-sans text-base/6">{name}</span>, cells }))} />

function AnyBackend() {
  return <>
    <H2>How it fits together</H2>
    <P>The screens talk to one small object, called an adapter. Yours can sit in front of a database, a hospital system or somebody else's API. Nothing in the library knows or cares which.</P>
    <Table head={["Piece", "Where it runs"]} rows={[["The screens and `useRecords`", "In the browser or on the phone"], ["`createHttpAdapter`", "In the browser or on the phone. It only knows your own address"], ["`createClinicalHandler`", "On your server. It asks you who may see which patient"], ["Your adapter", "On your server. It reaches your records"]].map(([a, b]) => [a.replaceAll("`", ""), b])} />
    <H2>Start with made-up records</H2>
    <Run label="Made-up records">npx @opensal/ui@latest connect mock</Run>
    <P>This writes the route and two made-up patients. Build your screens first. Changing to real records later is one line.</P>
    <H2>Show a list</H2>
    <Code>{`const adapter = createHttpAdapter({ url: "/api/clinical" })\n\nfunction Chart({ patientId }: { patientId: string }) {\n  const { items, add, withdraw } = useRecords(patientId, "allergies")\n  return <Allergies allergies={items} onAdd={add} onWithdraw={withdraw} />\n}\n\n<ClinicalProvider adapter={adapter}><Chart patientId={id} /></ClinicalProvider>`}</Code>
    <H2>Write your adapter</H2>
    <P>Say what your backend can do, and answer for that much. Everything else shows as not supported, never as empty.</P>
    <Code label="An adapter for allergies">{own}</Code>
    <P>Then run the checks in your own tests, against made-up patients.</P>
    <Code>{`import { adapterChecks } from "@/components/opensal/shared/data/conformance"\n\nfor (const check of adapterChecks({ make: () => yourAdapter, patientId: "a-made-up-patient", otherPatientId: "another-one" })) test(check.name, check.run)`}</Code>
    <H2>Keep keys on your server</H2>
    <P>Your server decides who may see which patient, in one function. `npx @opensal/ui@latest connect own-api` writes the file, and it refuses everyone until you fill it in.</P>
    <Code>{`// app/api/clinical/route.ts\nexport const POST = createClinicalHandler({\n  authorize: async (request, { patientId }) => {\n    const user = await sessionOf(request)\n    if (!user || (patientId && !(await maySee(user, patientId)))) return null\n    return { adapter: yourAdapter, context: { user: user.id } }\n  },\n})`}</Code>
    <List items={["It only answers JSON from your own site, up to 64 KB, and only calls it knows.", "Patient ids travel in the body, never in an address, a log or a browser's history.", "A refused patient looks exactly like one that doesn't exist.", "It has no rate limit of its own. Add yours in front.", "`authorize` checks the patient. Your adapter has to check that a record belongs to that patient before it changes it."]} />
    <H2>Backends we made one for</H2>
    <ul className="flex flex-col gap-1 text-base/6"><li><a className={go} href="/docs/data/clinikapi">ClinikAPI, the headless EHR API</a></li><li><a className={go} href="/docs/data/stedi">Stedi, for coverage and claims</a></li><li><a className={go} href="/docs/data/fhir">A FHIR server, such as a hospital's</a></li><li><a className={go} href="/docs/data/smart-on-fhir">SMART on FHIR sign-in</a></li></ul>
  </>
}
function ClinikApi() {
  return <>
    <P>ClinikAPI is the headless EHR API: patients, visits, notes and clinical records behind one REST API, with no screens of its own. OpenSal UI is the screens. Together they are an EHR you can shape yourself. ClinikEHR is the EHR that clinics use, and with ClinikAPI your app works with a clinic's own records there, once the clinic connects it.</P>
    <H2>Get a test key</H2>
    <P>Make an account in the developer portal and create a test key. It reaches a sandbox of made-up patients and nothing else, so you can build and break things. A live key reaches only the clinics that connected your app.</P>
    <ul className="flex flex-col gap-1 text-base/6"><li><a className={go} href="https://developer.clinikehr.com">Open the developer portal</a></li><li><a className={go} href="https://docs.clinikehr.com">Read the API reference</a></li></ul>
    <P>Get the key from that portal. A key from clinikapi.com is for another service and doesn't work with this connection.</P>
    <H2>Connect it</H2>
    <Run label="Connect ClinikAPI">npx @opensal/ui@latest connect clinikapi</Run>
    <P>It adds the connection and writes a route that refuses everyone until you write two functions: who is signed in, and who may see which patient. Put the key in your server's secrets as `CLINIKAPI_API_KEY`.</P>
    <Code label="The route">{route}</Code>
    <H2>What each component gets</H2>
    <Facts head={["Component", "Reads", "Sends"]} columns="md:grid-cols-[210px_minmax(0,1fr)_minmax(0,1.3fr)]" rows={[["Patient summary", "Name, sex, birth date and record number", "Nothing"], ["Allergies", "Yes", "New ones, and \"no known allergies\". The clinic reviews them"], ["Problems", "Yes", "New ones. The clinic reviews them"], ["Reported medicines", "Yes", "New ones. The clinic reviews them"], ["Prescriptions", "Yes, and whether each was dispensed", "Nothing. There is no way to prescribe"], ["Notes", "The title, the date and whether it is signed", "Nothing"], ["Booking", "Services, clinicians and free times", "Books, moves and cancels a visit"]].map(([name, ...cells]) => ({ name: <span className="font-sans text-base/6">{name}</span>, cells: cells.map((c, i) => <React.Fragment key={i}><span className="text-muted-foreground md:sr-only">{i ? "Sends: " : "Reads: "}</span>{c}</React.Fragment>) }))} />
    <P>For anything else, put your own backend beside it. One adapter can answer some calls from ClinikAPI and the rest from your database.</P>
    <H2>What a person should be told</H2>
    <List items={["An allergy, a problem or a medicine you send waits for the clinic. The components show it as waiting, and take it off if the clinic says no.", "A free time can be taken before it is booked. The booking component says so and books nothing.", "The clinic can see that your app read a chart, but not which of your people was looking. Keep that record yourself."]} />
    <H2>Permissions</H2>
    <P>A key and a clinic each grant permissions, and your app gets what both allow. The components only show what is allowed. If something is missing, `onProblem` tells you which permission, with nothing about a patient in it.</P>
    <P>The clinic tells the patient about a visit your app books, moves or cancels, by the messages it already uses. If your app does that itself, set `notifyPatient` to false. The clinic then sends nothing about that visit, and no reminders later.</P>
    <H2>Next</H2>
    <a className={go} href="/docs/data/clinikapi-nextjs">Build an EHR with ClinikAPI, step by step</a>
  </>
}
function ClinikApiNext() {
  return <>
    <P>At the end you have a Next.js app with a patient's chart: allergies and problems you can add to, prescriptions to read, and visits to book. Everybody in it is made up.</P>
    <H2>1. Make the app</H2>
    <Run label="A new project">npx create-next-app@latest my-ehr</Run>
    <Run label="Set up">npx @opensal/ui@latest init</Run>
    <Run label="Add the parts">npx @opensal/ui@latest add allergies problems prescriptions booking data</Run>
    <H2>2. Get a test key</H2>
    <P>Create one in the developer portal at https://developer.clinikehr.com and put it in `.env.local`. Next.js keeps that file on the server, as long as the name doesn't start with `NEXT_PUBLIC_`.</P>
    <Code label=".env.local" plain>CLINIKAPI_API_KEY=your test key</Code>
    <H2>3. Connect the records</H2>
    <Run label="Connect ClinikAPI">npx @opensal/ui@latest connect clinikapi</Run>
    <P>Open `app/api/clinical/route.ts` and write the two functions in it. `sessionOf` says who is signed in and which clinic they work at. `maySee` says whether they may open this patient. Take the clinic from your own session, never from the browser.</P>
    <Code label="app/api/clinical/route.ts">{route}</Code>
    <H2>4. Draw the chart</H2>
    <Code label="app/patients/chart.tsx">{chart}</Code>
    <P>The page itself only hands over the id. Every request for records goes to your own route, with the id in the body.</P>
    <Code label="app/patients/[id]/page.tsx">{`import { PatientChart } from "../chart"\n\nexport default async function Page({ params }: { params: Promise<{ id: string }> }) {\n  return <PatientChart patientId={(await params).id} />\n}`}</Code>
    <H2>5. Try it</H2>
    <List items={["Open one of the sandbox patients.", "Add an allergy. It shows as waiting, because a person at the clinic decides.", "Book a visit, then book the same time again. The second one is told that the time was just taken.", "Sign out and call the route. It refuses."]} />
    <H2>6. Before real patients</H2>
    <List items={["Ask the clinic to connect your app, and use a live key only on your live server.", "Put a rate limit in front of the route, and keep a record of who opened which chart.", "Have a clinician and a security reviewer look at the whole app. This library is an early release, and isn't for live clinical use yet."]} />
    <H2>Want more than a chart?</H2>
    <P>Start from the Full EHR template, which has the calendar, billing, telehealth and reports, and answer its `data/source.ts` from ClinikAPI and your own database.</P>
    <Run label="A whole clinic">npx @opensal/ui@latest create my-clinic --template full-ehr</Run>
  </>
}
function Fhir() {
  return <>
    <P>FHIR is the standard way health systems share records. This connection speaks FHIR R4, the version US hospitals have to offer. It asks the server what it can do and shows only that.</P>
    <H2>Connect it</H2>
    <Run label="Connect a FHIR server">npx @opensal/ui@latest connect fhir</Run>
    <P>It adds the connection and the sign-in, and writes the routes. Everybody is refused until they have signed in through their record system.</P>
    <Code label="app/api/clinical/route.ts">{fhirRoute}</Code>
    <P>`timeZone` is the clinic's own. FHIR times are instants, and a chart shows them on the clinic's clock.</P>
    <H2>What each component gets</H2>
    <Facts head={["Component", "Reads", "Saves"]} columns="md:grid-cols-[200px_minmax(0,1.2fr)_minmax(0,1fr)]" rows={[["Patient summary", "Patient", "Nothing"], ["Allergies", "AllergyIntolerance", "New ones, and \"no known allergies\""], ["Problems", "Condition, without what a visit was only billed for", "New ones"], ["Reported medicines", "MedicationStatement, and orders marked as reported", "New ones"], ["Prescriptions", "MedicationRequest", "Nothing. There is no way to prescribe"], ["Immunizations", "Immunization", "New ones, with lot and arm"], ["Lab results", "DiagnosticReport and Observation, with earlier results", "Nothing"], ["Vitals", "Nothing yet", "Observation, with LOINC codes and units"], ["Goals", "Goal", "New ones, and that one was met"], ["Consent", "Consent", "Nothing"], ["Visits", "Appointment and Encounter", "Nothing"], ["Notes", "DocumentReference: the title, the date and whether it is signed", "Nothing"]].map(([name, ...cells]) => ({ name: <span className="font-sans text-base/6">{name}</span>, cells: cells.map((c, i) => <React.Fragment key={i}><span className="text-muted-foreground md:sr-only">{i ? "Saves: " : "Reads: "}</span>{c}</React.Fragment>) }))} />
    <H2>When a save is offered</H2>
    <P>Three things have to be true: the server says it takes that kind of record, the person allowed it when they signed in, and you didn't set `saves` to false. If one is missing, the form doesn't show. Nobody types something that can't be kept.</P>
    <List items={["What is saved goes straight onto the record and is marked as not confirmed, so a clinician knows to check it.", "A save sent twice makes one record, even when the first answer was lost.", "A goal is only changed if nobody else changed it in the meantime.", "Nothing can be taken back or deleted from here. A clinician corrects it in the record system."]} />
    <H2>What it doesn't do</H2>
    <P>FHIR has no single way to acknowledge a result, answer a consent with its wording, find a free time or hand over a draft note. Hospitals each do these their own way, so the connection says it can't. If yours has a way, put your own function beside it.</P>
    <Code>{`const fhir = createFhirAdapter({ ...connection, timeZone })\n\nconst yours: ClinicalAdapter = {\n  ...fhir,\n  // Your hospital's own way to acknowledge a result. Say so in capabilities too.\n  acknowledge: async (patientId, panelId, note, options) => yourSystem.acknowledge(patientId, panelId, note, options),\n}`}</Code>
    <H2>What it takes care of</H2>
    <List items={["It reads every page. A chart cut off at the first page can hide an allergy.", "Mistakes and things that are over are left out. An allergy with no name is still shown.", "A lab's own digits stay: 7.0 is never shown as 7. Its flags count for more than the range.", "If two ranges could apply, none is drawn.", "The token only ever goes to your server's address, never to a link in a record."]} />
    <H2>Without a sign-in</H2>
    <P>A practice server that is open to everyone needs no token. Use one with made-up patients only.</P>
    <Code>{`createFhirAdapter({ baseUrl: "https://your-practice-server.example/r4", timeZone: "America/New_York" })`}</Code>
    <H2>Claims and insurance</H2>
    <P>`claim-maps` turns a claim into a FHIR Claim and back, and `insurance-maps` does the same for a Coverage.</P>
    <a className={go} href="/docs/data/smart-on-fhir">Next: sign in with SMART on FHIR</a>
  </>
}
function Smart() {
  return <>
    <P>SMART on FHIR is how a hospital's record system lets another app in. A clinician opens your app from inside a patient's chart, or a patient signs in from your site. Either way the record system asks who they are and what your app may see.</P>
    <H2>Register your app</H2>
    <P>Every hospital or vendor has its own page for this, and it takes time. You give them two addresses, and they give you a client id.</P>
    <Facts head={["They ask for", "You give"]} rows={[["Launch URL", "https://your-app.example/smart/launch"], ["Redirect URL", "https://your-app.example/smart/callback"], ["Kind of app", "Confidential, if they offer it: it runs on your server"], ["Key address, if they ask", "A route that answers with smart.keys()"]].map(([name, about]) => ({ name: <span className="font-sans text-base/6">{name}</span>, cells: [about] }))} />
    <H2>Set it up</H2>
    <Run label="Add the sign-in">npx @opensal/ui@latest connect fhir</Run>
    <Code label="server/smart.ts">{smartSetup}</Code>
    <P>List every record system you work with. The sign-in never speaks to one that isn't in the list, whatever a link says.</P>
    <H2>The routes</H2>
    <Facts head={["Route", "What it does"]} rows={[["GET /smart/launch", "A record system opens this, with the patient already chosen"], ["GET /smart/start?server=city", "Your own Connect button goes here. The person picks who it is about"], ["GET /smart/callback", "The way back. Then the person lands on `home`"], ["POST /smart/sign-out", "Ends it here, and tells the record system"]].map(([name, about]) => ({ name, cells: [about.replaceAll("`", "")] }))} />
    <H2>Who is signed in</H2>
    <P>`smart.session(request)` says who it is, which patient, what they allowed and when it ends. There is no token in it, so your page can have it.</P>
    <Code>{`const session = await smart.session(request)\n// { server: { id: "city", name: "City Hospital" }, patientId: "…", user: "Practitioner/…",\n//   scopes: ["patient/AllergyIntolerance.rs", …], needsPatientBanner: true, endsAt: "…" }`}</Code>
    <List items={["When `needsPatientBanner` is true, always show whose chart is open. `open-chart` does that.", "People can allow less than you asked for. The screens only offer what is left.", "Somebody who came in with one patient can open only that one."]} />
    <H2>The screens</H2>
    <P>Four components go with it, on the web and in React Native. They match, so use the ones you need.</P>
    <Run label="Add the screens">npx @opensal/ui@latest add connect-hospital app-access open-chart session-ended</Run>
    <ul className="flex flex-col gap-1 text-base/6"><li><a className={go} href="/components/connect-hospital">Connect your health record: they pick their hospital</a></li><li><a className={go} href="/components/app-access">What the app may see: one switch for each kind of record</a></li><li><a className={go} href="/components/open-chart">Whose chart is open: a bar that stays in sight</a></li><li><a className={go} href="/components/session-ended">Session ended: it covers the chart, and keeps the note</a></li></ul>
    <P>What a person turns off is never asked for. `startAddress` puts their choice in the address, and your server takes it away from your scopes. An address somebody made up can't ask for more.</P>
    <Code>{`<AppAccess app={{ name: "Daybook" }} place={place} see={SEE} add={ADD} canKeep\n  onContinue={(choice) => location.assign(startAddress(place, choice, { see: SEE, add: ADD }))} />`}</Code>
    <P>"Until I stop it" only works when `offline_access` is in your scopes, and your app needs a place to stop it. Leave `canKeep` out if it has none.</P>
    <P>In the chart, give the bar the time from your session, and show the last screen when it is up.</P>
    <Code>{`<OpenChart patient={patient} allergies={names} place={session.server.name} endsAt={session.endsAt} onEnded={() => setEnded(true)} />\n<SessionEnded open={ended} place={session.server.name} reason="expired" unsaved={note && "Your note"}\n  onSignIn={signInAgain} onLeave={leave} />`}</Code>
    <P>Signing in again leaves your page for the hospital's, and comes back to a new one. To keep the note, open the sign-in in a new window and hide the last screen when that one is done.</P>
    <H2>Inside another page</H2>
    <P>Some record systems show your app in a frame. Set `embedded` to true, so the cookie works there, and let that system's address frame your pages in your own `frame-ancestors` rule.</P>
    <H2>When it doesn't work</H2>
    <P>The person goes to `failed`, with one of four words in the address. Say it in plain words.</P>
    <Facts head={["problem", "What to say"]} rows={[["not_allowed", "You said no, or your hospital doesn't allow this app"], ["expired", "That took too long. Start again"], ["unknown_server", "We don't work with that hospital yet"], ["server_trouble", "Your hospital's system didn't answer. Try again in a minute"]].map(([name, about]) => ({ name, cells: [about] }))} />
    <H2>What it takes care of</H2>
    <List items={["Tokens stay on your server. The browser has one cookie with a random number in it.", "What your store keeps is sealed, under names that say nothing.", "It proves each sign-in with PKCE, a state and a nonce, and checks who signed the answer.", "A token is renewed before it runs out, once, even when ten requests ask at the same time."]} />
    <H2>Before real patients</H2>
    <List items={["Replace `memoryStore`. The route that `connect` writes refuses to run in production until you do.", "Try it on the record system's own test site first. We tested against the published standard, not against each vendor.", "Each hospital still has to approve your app. No library can skip that.", "Ask for the least you need. People say no to long lists."]} />
  </>
}
function StediPage() {
  return <>
    <P>Stedi is a clearinghouse with an API: it asks insurers what a plan covers, and carries claims to them. We have the maps between its API and our screens.</P>
    <H2>Add the maps</H2>
    <Run label="Add items">npx @opensal/ui@latest add patient-insurance cms-1500 claim-maps insurance-maps</Run>
    <Run label="The official client">npm install @stedi/sdk</Run>
    <H2>Ask, and send</H2>
    <P>Both run on your server, with your key.</P>
    <Code label="On your server">{stedi}</Code>
    <H2>What there is a map for</H2>
    <Facts head={["Function", "What it does"]} rows={[["stediCoverageCheck", "Asks what a plan covers today"], ["benefitsFromStedi", "Turns the answer into what the insurance screens show"], ["stediClaim.to", "A professional claim, ready to send"], ["stediProvider", "Your clinic or clinician, for enrollment"], ["stediEnrollments", "Asks an insurer to accept your electronic claims and payments"], ["enrollmentFromStedi", "Where that stands, for the enrollment screen"]].map(([name, about]) => ({ name, cells: [about] }))} />
    <H2>See it work</H2>
    <P>The Full EHR template checks coverage, sends claims and reads what came back. Without a key it uses a pretend insurer. With `STEDI_API_KEY` and `STEDI_TEST_PAYER=yes` it reaches only Stedi's own test insurer.</P>
    <H2>Get it right</H2>
    <List items={["Start with a test key. A live one sends real claims.", "Only a person sends a claim.", "Use the same key when you send the same claim again, so it can't arrive twice.", "An answer that says active is not a promise to pay. Show it with its date.", "Before you send patient details to any company, sign the agreement the law where you are asks for."]} />
  </>
}
export default { "/docs/data": AnyBackend, "/docs/data/clinikapi": ClinikApi, "/docs/data/clinikapi-nextjs": ClinikApiNext, "/docs/data/fhir": Fhir, "/docs/data/smart-on-fhir": Smart, "/docs/data/stedi": StediPage } as Record<string, () => React.ReactNode>
