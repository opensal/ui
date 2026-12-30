import * as React from "react"
import route from "../samples/clinikapi-route.ts?raw"
import chart from "../samples/clinikapi-chart.tsx?raw"
import fhir from "../samples/fhir-allergies.ts?raw"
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
    <ul className="flex flex-col gap-1 text-base/6"><li><a className={go} href="/docs/data/clinikapi">ClinikAPI, the headless EHR API</a></li><li><a className={go} href="/docs/data/stedi">Stedi, for coverage and claims</a></li><li><a className={go} href="/docs/data/fhir">FHIR, and what works today</a></li></ul>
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
    <H2>What works today</H2>
    <Table head={["Part", "Where it stands"]} rows={[["Claims, to and from a FHIR R4 Claim", "Ready, in claim-maps"], ["Insurance, to and from a FHIR R4 Coverage", "Ready, in insurance-maps"], ["Codes with their system, such as RxNorm, SNOMED CT and ICD-10", "Kept as they are, in every record"], ["A ready connection to any FHIR server", "Not yet. You write the adapter"]]} columns="md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" />
    <P>FHIR servers differ in what they hold, how you sign in and what they let you write, so a connection that claims to fit all of them would let you down on the first one. The steps below get you there for yours.</P>
    <H2>Turn a resource into a record</H2>
    <P>One function for each kind of record. This one reads an AllergyIntolerance, leaves out what is over or was a mistake, and never drops an allergy because its name is missing.</P>
    <Code label="From AllergyIntolerance">{fhir}</Code>
    <H2>Which resource goes where</H2>
    <Table head={["Resource", "Record"]} rows={[["Patient", "The patient summary"], ["AllergyIntolerance", "allergies"], ["Condition", "problems"], ["MedicationStatement", "reportedMedicines"], ["MedicationRequest", "prescriptions"], ["Immunization", "immunizations"], ["DiagnosticReport with its Observations", "labs"], ["Goal", "goals"], ["Consent", "consents"], ["Appointment", "visits"], ["DocumentReference or Composition", "notes"]]} />
    <P>Put the functions in an adapter, the way the page about any backend shows, and run the same checks on it.</P>
    <H2>Signing in with SMART on FHIR</H2>
    <P>Hospital systems usually ask your app to sign in with SMART on FHIR. Do that on your server and keep the token there. The browser only ever knows your own address.</P>
    <H2>Get it right</H2>
    <List items={["Follow `next` links. A chart cut off at the first page can hide an allergy.", "Read `verificationStatus` and `clinicalStatus` before you show anything.", "Keep the code and its system together. A number alone means nothing.", "A resource you can't read is a problem to show, not an empty list."]} />
  </>
}
function StediPage() {
  return <>
    <P>Stedi is a clearinghouse with an API: it asks insurers what a plan covers, and carries claims to them. We have the maps between its API and our screens.</P>
    <H2>Add the maps</H2>
    <Run label="Add items">npx @opensal/ui@latest add patient-insurance cms-1500 claim-maps insurance-maps</Run>
    <Code label="The official client">npm install @stedi/sdk</Code>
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
export default { "/docs/data": AnyBackend, "/docs/data/clinikapi": ClinikApi, "/docs/data/clinikapi-nextjs": ClinikApiNext, "/docs/data/fhir": Fhir, "/docs/data/stedi": StediPage } as Record<string, () => React.ReactNode>
