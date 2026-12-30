import * as React from "react"
import { AgentDemo } from "../agent-demo"
import patientChart from "../samples/patient-chart.tsx?raw"
import intakeForm from "../samples/intake-form.tsx?raw"
import videoVisit from "../samples/video-visit.tsx?raw"
import esignature from "../samples/esignature.tsx?raw"
import cms1500 from "../samples/cms-1500.tsx?raw"
import { Code, Facts, H2, List, P, Run } from "../ui"
import { Uses } from "../uses"

const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => <Facts head={head} columns="md:grid-cols-2" rows={rows.map(([name, ...cells]) => ({ name: <span className="font-sans text-base/6">{name}</span>, cells }))} />
function WholeApp() {
  return <>
    <H2>Create it</H2>
    <Code label="A whole clinic">{`npx @opensal/ui@latest create my-clinic --template full-ehr\ncd my-clinic\nnpm run dev`}</Code>
    <P>It is a preview with made-up people, and not for real patients. Before you use it for care you need your own sign-in, your own server for records, and a clinical and a security review.</P>
    <H2>What is in it</H2>
    <List items={["Sign-in with a second step, inviting staff, and what each role may see.", "The day, the calendar, patients, the chart, orders, results and a shared inbox.", "Video visits, intake forms and signing.", "Invoices, card payments, claims, patient and provider insurance, and enrollments.", "Reports, and settings for the clinic, services, hours, devices and appearance."]} />
    <H2>Make it yours</H2>
    <List items={["Every file is yours to change. `data/source.ts` lists what the screens ask for: write the same functions for your own records.", "`lib/session.ts` says who is signed in. The sample one refuses to run in production.", "Delete a section you don't need: its folder in `app` and in `features`, and its line in `features/frame/places.ts`."]} />
    <H2>Real services</H2>
    <P>Each service is a test that reaches nobody until its keys are in `.env.local`. Settings, Connections, says which is which.</P>
    <List items={["Video visits with LiveKit: `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`.", "Card payments with Stripe: `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, and `STRIPE_WEBHOOK_SECRET` for a webhook to `/api/payments/webhook`.", "Claims and coverage with Stedi: `STEDI_API_KEY`. `STEDI_TEST_PAYER=yes` reaches only Stedi's test insurer.", "Prescriptions: write the functions in `data/prescribing.ts` for your service.", "Approvals, enrollments and joining a network are records only for now. They reach no insurer."]} />
    <H2>Connect your records</H2>
    <P>The screens only ever ask `data/source.ts`. Behind it you can use your own database, or ClinikAPI, the headless EHR API. The pages under Connect your data show both.</P>
    <H2>New versions</H2>
    <P>The template has a version of its own. Commit your work, look first, then update.</P>
    <Code>{`npx @opensal/ui@latest update --dry-run\nnpx @opensal/ui@latest update`}</Code>
    <P>Your changes and ours are combined. Where both changed the same lines, the file shows both and you choose. A file you deleted stays away.</P>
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
export default { "/docs/build/full-ehr-app": WholeApp, "/docs/build/patient-chart": PatientChart, "/docs/build/intake-forms": Intake, "/docs/build/video-visits": Video, "/docs/build/esignature": Signing, "/docs/build/cms-1500-claims": Claims, "/docs/build/ai-agents": AgentsInApp } as Record<string, () => React.ReactNode>
