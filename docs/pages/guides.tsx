import * as React from "react"
import { AgentDemo } from "../agent-demo"
import { TypefaceSamples, TypefaceSwitch } from "../typeface"
import { Code, Facts, H2, List, P } from "../ui"

const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => <Facts head={head} columns="md:grid-cols-2" rows={rows.map(([name, ...cells]) => ({ name: <span className="font-sans text-base/6">{name}</span>, cells }))} />

function Safety() {
  return <>
    <H2>What a person sees</H2>
    <List items={["Every clinical status has a shape and a word. Color is never the only sign, and critical is the only solid fill.", "What is missing says so. An empty allergy list means ask, not none. An empty vital means not measured, not zero.", "Old data looks old. A stale number is grey and says how old it is.", "Doses are written one safe way: 0.5, never .5, and 5, never 5.0."]} />
    <H2>What a form does</H2>
    <List items={["It never chooses a severity, an arm or a consent answer for anyone.", "A save that fails keeps the words, and trying again can't make a second record.", "Something sent for review looks pending until a clinician accepts it."]} />
    <H2>What the kit won't do</H2>
    <List items={["Sign a note, write a prescription or delete from a chart. There is no function for any of them.", "Decide what is critical. Ranges and critical flags come from your clinic or lab.", "Give medical advice, or make your product compliant with any law or standard. That depends on your whole system."]} />
  </>
}
function Agents() {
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
function YourData() {
  return <>
    <H2>Show a list</H2>
    <Code>{`const adapter = createHttpAdapter({ url: "/api/clinical" })\n\nfunction Chart({ patientId }: { patientId: string }) {\n  const { items, add, withdraw } = useRecords(patientId, "allergies")\n  return <Allergies allergies={items} onAdd={add} onWithdraw={withdraw} />\n}\n\n<ClinicalProvider adapter={adapter}><Chart patientId={id} /></ClinicalProvider>`}</Code>
    <H2>Keep keys on your server</H2>
    <P>The browser and the phone only know your own address. Your server decides who may see which patient, in one function.</P>
    <Code>{`// app/api/clinical/route.ts\nexport const POST = createClinicalHandler({\n  authorize: async (request, { patientId }) => {\n    const user = await sessionOf(request)\n    if (!user || (patientId && !(await maySee(user, patientId)))) return null\n    return { adapter: yourAdapter, context: { user: user.id } }\n  },\n})`}</Code>
    <List items={["It only answers JSON from your own site, up to 64 KB, and only calls it knows.", "Patient ids travel in the body, never in an address, a log or a browser's history.", "A refused patient looks exactly like one that doesn't exist.", "It has no rate limit of its own. Add yours in front.", "authorize checks the patient. Your adapter has to check that a record belongs to that patient before it changes it."]} />
    <H2>Write an adapter</H2>
    <P>Start from `createMockAdapter`, which has made-up patients, and replace one function at a time. Then run the checks in your own tests, against a sandbox.</P>
    <Code>{`import { adapterChecks } from "@/components/opensal/shared/data/conformance"\n\nfor (const check of adapterChecks({ make: () => yourAdapter, patientId: "a-made-up-patient", otherPatientId: "another-one" })) test(check.name, check.run)`}</Code>
    <H2>ClinikEHR</H2>
    <P>`createClinikEhrAdapter` reads and sends allergies, problems and reported medicines, reads prescriptions, notes and visits, and books, moves and cancels visits. What you send waits for a clinician at the clinic. Vitals, lab results, immunizations, goals, care plans and consent aren't in its API yet, so those parts say they are not supported.</P>
    <Code>{`// On your server only\nconst adapter = createClinikEhrAdapter({ apiKey: process.env.CLINIKEHR_API_KEY!, clinicId: clinicOf(user) })`}</Code>
    <P>The clinic can see what your key read, but not which of your people was looking. Keep that record yourself.</P>
    <H2>FHIR</H2>
    <P>A general FHIR R4 connection is not ready yet.</P>
  </>
}
function Phones() {
  return <>
    <List items={["The same rules, because the behavior is the same code. Only the drawing differs.", "The same tokens, so light and dark match the web.", "Everything to press is at least 44 points, or has the touch area for it."]} />
    <H2>A screen</H2>
    <Code>{`import { useSafeAreaInsets } from "react-native-safe-area-context"\nimport { Allergies } from "@/components/opensal/blocks/allergies"\n\nexport default function Screen() {\n  const { top, bottom } = useSafeAreaInsets()\n  return <Allergies top={top} bottom={bottom} allergies={allergies} onAdd={add} onBack={back} />\n}`}</Code>
    <P>Phone components are styled with Tailwind classes through Uniwind. The `apps/expo-example` folder is a working Expo app with every screen.</P>
    <H2>Health apps</H2>
    <P>Thirteen apps of three screens each, from a step counter to a clinic's own app. A screen shows the data you give it and tells you what was pressed. It never fetches, saves or sends anything.</P>
    <List items={["Pictures, people and moving figures are drawn in code from the theme's colors, so there are no image files, and dark mode works.", "Everything stands still when the phone asks for less motion. What the movement says is also in words.", "Maps, photos, sound and video are yours to add. Without them a drawing stands in, so you can start with nothing.", "They need `react-native-reanimated` and `react-native-worklets`, in the versions Expo picks."]} />
    <H2>Move your own screens</H2>
    <Code>{`import { Enter, Glide, Loop } from "@/components/opensal/motion/motion"\nimport { Figure } from "@/components/opensal/motion/figure"\n\n<Enter delay={60}><Card /></Enter>\n<Glide className="h-3 rounded-full bg-green" style={{ width: \`\${percent}%\` }} />\n<Loop name="beat"><HeartIcon /></Loop>\n<Figure move="squat" width={220} />`}</Code>
    <H2>Not there yet</H2>
    <List items={["Agent support.", "The motion on a real iPhone and Android phone. It is checked in a browser so far.", "Tests with VoiceOver and TalkBack on real phones."]} />
  </>
}
function WholeApp() {
  return <>
    <Code>{`npx @opensal/ui@latest create my-clinic --template full-ehr\ncd my-clinic\nnpm run dev`}</Code>
    <P>It is a preview with made-up people, and not for real patients. Before you use it for care you need your own sign-in, your own server for records, and a clinical and a security review.</P>
    <H2>Make it yours</H2>
    <List items={["Every file is yours to change. `data/source.ts` lists what the screens ask for: write the same functions for your own records.", "`lib/session.ts` says who is signed in. The sample one refuses to run in production.", "Delete a section you don't need: its folder in `app` and in `features`, and its line in `features/frame/places.ts`."]} />
    <H2>Real services</H2>
    <P>Each service is a test that reaches nobody until its keys are in `.env.local`. Settings, Connections, says which is which.</P>
    <List items={["Video visits with LiveKit: `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`.", "Card payments with Stripe: `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, and `STRIPE_WEBHOOK_SECRET` for a webhook to `/api/payments/webhook`.", "Claims and coverage with Stedi: `STEDI_API_KEY`. `STEDI_TEST_PAYER=yes` reaches only Stedi's test insurer.", "Prescriptions: write the functions in `data/prescribing.ts` for your service.", "Approvals, enrollments and joining a network are records only for now. They reach no insurer."]} />
    <H2>New versions</H2>
    <P>The template has a version of its own. Commit your work, look first, then update.</P>
    <Code>{`npx @opensal/ui@latest update --dry-run\nnpx @opensal/ui@latest update`}</Code>
    <P>Your changes and ours are combined. Where both changed the same lines, the file shows both and you choose. A file you deleted stays away.</P>
  </>
}
export const COLORS = ["background", "card", "muted", "primary", "accent", "destructive", "status-normal", "status-high", "status-low", "status-critical-surface", "status-pending", "border-strong"]
export const Swatches = () => <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{COLORS.map((c) => <div key={c} className="flex flex-col gap-2"><span className="h-16 rounded-card border border-border" style={{ background: `var(--${c})` }} /><code className="font-mono text-[13px]">{c}</code></div>)}</div>
function Theming() {
  return <>
    <Swatches />
    <H2>Dark mode</H2>
    <P>Add the `dark` class to the page's `html` element. Nothing else changes.</P>
    <H2>Shape</H2>
    <P>Buttons, fields, switchers, navigation, tags and statuses are pills, with nothing to set. If you prefer small rounded corners, set it once around your app, on the web or in React Native.</P>
    <Code>{`import { ShapeProvider } from "@/components/opensal/shared/shape"\n\n<ShapeProvider shape="rounded"><App /></ShapeProvider>`}</Code>
    <P>Or give one component its own shape. That wins over the setting around it.</P>
    <Code>{`<Button shape="rounded">Save note</Button>`}</Code>
    <List items={["A text area is too tall for round ends, so it takes the same curve at its corners.", "Cards, notes and dialogs are the same in both shapes.", "Menus and lists that open get rounder corners, to follow the rows inside them.", "A status keeps its own shape and word. Only the ends change."]} />
    <P>Try it on any example with the Shape switch.</P>
    <H2>Typeface</H2>
    <P>The typeface is Figtree, with Geist Mono for record and lot numbers. On the web, `init` loads both for you. Hanken Grotesk, SN Pro and Geist are ready too.</P>
    <TypefaceSamples />
    <P>Try one on this whole site:</P>
    <TypefaceSwitch />
    <P>To choose one for your project, or to change it later:</P>
    <Code>{`npx @opensal/ui@latest init --typeface geist`}</Code>
    <P>The choice is kept in `opensal.json`, so updates leave it alone. A coding agent on our MCP server knows the choices, and keeps yours unless you ask.</P>
    <P>To switch while the page is open, or for one part of it, load the fonts you need and set one attribute.</P>
    <Code>{`<html data-typeface="hanken-grotesk">`}</Code>
    <List items={["For a font of your own, use `--typeface none`, load it, and set `--typeface` on `:root`.", "With `next/font`, that is `--typeface: var(--font-yours)`.", "On the web every digit is the same width, in each typeface, so columns of numbers line up. Use `proportional-nums` for a large number that stands alone.", "In Figtree a capital I and a small l look the same. Our components show member numbers, record numbers and other codes in Geist Mono, so do that with your own too: `font-mono`."]} />
    <H2>Typeface on a phone</H2>
    <P>Phones build fonts into the app. `init` adds the packages, sets `--font-sans`, and shows what to put in `app.json`. Then make a new build of your app.</P>
    <H2>Your brand</H2>
    <P>Change `primary`, `accent` and `ring` freely. Think twice before changing the status colors: they are tuned to stay apart for people who don't see red and green the same way, and critical should stay the loudest.</P>
  </>
}
function Accessibility() {
  return <>
    <List items={["Everything works with a keyboard, with a focus ring you can see.", "Every chart is read out point by point with the arrow keys, and turns into a table.", "Errors say what to do, next to the field, and are read out when they appear.", "Text and background pairs are checked in light and dark on every build.", "Movement is dropped when someone asks for less of it."]} />
    <H2>Known gaps</H2>
    <List items={["Not yet tried by people who use a screen reader every day.", "Not yet tried with VoiceOver or TalkBack on real phones."]} />
  </>
}
export default { "/docs/safety-rules": Safety, "/docs/agents-in-your-app": Agents, "/docs/your-data": YourData, "/docs/react-native": Phones, "/docs/full-ehr-app": WholeApp, "/docs/theming": Theming, "/docs/accessibility": Accessibility } as Record<string, () => React.ReactNode>
