import * as React from "react"
import { AgentIcon } from "@/components/opensal/shared/app-icons"
import { CodeBlock, CopyButton } from "@/components/opensal/site/code-block"
import Allergies from "../examples/allergies"
import { SETUP_PROMPT } from "../prompts"
import { Code, Facts, go, H2, List, Note, P, Run } from "../ui"

const Rows = ({ rows }: { rows: [href: string, name: string, about: string][] }) => <Facts head={["For", "What it covers"]} rows={rows.map(([href, name, about]) => ({ name: <a className={`${go.replace("min-h-11 ", "")} font-sans text-base/6`} href={href}>{name}</a>, cells: [about] }))} />
function Installation() {
  return <>
    <H2>What you need</H2>
    <List items={["Node 22 or later, React 19 or newer, and Tailwind CSS 4.", "Next.js or Vite. For phones, Expo with Uniwind.", "Your own backend, sooner or later. Components take data and callbacks. They never fetch or store patient data."]} />
    <H2>Add it</H2>
    <Note icon={AgentIcon} action={<CopyButton variant="ghost" className="h-11 bg-card px-4" text={SETUP_PROMPT}>Copy the prompt</CopyButton>}><b className="font-semibold">Prefer to let your agent do it?</b> Connect it once, then paste the prompt. It looks at your project and sets everything up.</Note>
    <P>Set up your project. It adds the colors and the typeface to your CSS file.</P>
    <Run label="Set up">npx @opensal/ui@latest init</Run>
    <P>Then add what you need, with every file and package it brings. The files land in your project, and they're yours to change.</P>
    <Run label="Add items">npx @opensal/ui@latest add status allergies</Run>
    <H2>npm, pnpm, Yarn or Bun</H2>
    <P>Pick yours on any command, and the whole site follows. The tool does the same: it adds packages with the one your project already uses, in a workspace too. In a new project it uses the one you started it with.</P>
    <List items={["To choose another one, add `--pm pnpm`, `yarn`, `bun` or `npm`.", "Yarn 1 can't run a package it hasn't installed. Start the tool with npx there. It still adds packages with Yarn."]} />
    <H2>Use it</H2>
    <CodeBlock label="A page with allergies" numbers code={[{ name: "app/page.tsx", code: `import { Allergies } from "@/components/opensal/blocks/allergies"\nimport { list, save } from "@/lib/allergies"\n\nexport default async function Page() {\n  return <Allergies allergies={await list("DEMO-0042")} onAdd={save} />\n}` }]} />
    <div className="flex justify-center rounded-3xl border border-border px-4 py-8 text-sm"><div className="w-full max-w-110"><Allergies /></div></div>
    <H2>For your framework</H2>
    <Rows rows={[["/docs/installation/nextjs", "Next.js", "Server and client components, dark mode and a route for records."], ["/docs/installation/vite", "Vite", "The Tailwind plugin, the import path and a server beside it."], ["/docs/installation/expo", "Expo", "React Native, fonts, safe areas and the health apps."], ["/docs/installation/shadcn", "shadcn CLI", "Every web item from the registry, if you already work that way."]]} />
    <H2>Keep it up to date</H2>
    <P>Commit your work, look first, then update. The tool leaves the files you changed alone.</P>
    <Run label="Update">{`npx @opensal/ui@latest update --dry-run\nnpx @opensal/ui@latest update`}</Run>
    <P>`npx @opensal/ui@latest status` says which files are as they were installed, and which ones you changed.</P>
  </>
}
function NextGuide() {
  return <>
    <H2>Start a project</H2>
    <P>Skip this if you have one. Say yes to TypeScript, Tailwind CSS and the App Router.</P>
    <Run label="A new project">npx create-next-app@latest my-clinic</Run>
    <H2>Set it up</H2>
    <Run label="Set up">npx @opensal/ui@latest init</Run>
    <P>It finds your global CSS file and adds the colors, the shape and the typeface. Nothing else in the file changes.</P>
    <Run label="Add items">npx @opensal/ui@latest add allergies lab-results</Run>
    <H2>Server and client components</H2>
    <P>A page can stay a server component. The parts that need a browser already say so. Get the records on the server and hand them over.</P>
    <Code label="app/patients/[id]/page.tsx">{`import { Allergies } from "@/components/opensal/blocks/allergies"\nimport { list, save } from "@/lib/allergies"\n\nexport default async function Page({ params }: { params: Promise<{ id: string }> }) {\n  const { id } = await params\n  return <Allergies allergies={await list(id)} onAdd={save.bind(null, id)} />\n}`}</Code>
    <P>`save` is a server action of yours. Check in it who is signed in and whether they may see this patient, every time.</P>
    <H2>Dark mode</H2>
    <P>Put the `dark` class on the `html` element in `app/layout.tsx`. The Full EHR template has a small script that does it before the page is drawn, so nothing flashes.</P>
    <H2>Connect records</H2>
    <P>This writes a route at `app/api/clinical/route.ts` with made-up patients. It refuses everyone in production.</P>
    <Run label="Made-up records">npx @opensal/ui@latest connect mock</Run>
    <P>When you are ready, use `own-api` or `clinikapi` in place of `mock`. Those refuse everyone until you say who may see what.</P>
    <H2>Or start from a whole app</H2>
    <P>The Full EHR template is a Next.js app with sign-in, a patient chart, visits, billing and reports.</P>
    <Run label="A whole clinic">npx @opensal/ui@latest create my-clinic --template full-ehr</Run>
  </>
}
function ViteGuide() {
  return <>
    <H2>Start a project</H2>
    <P>Skip this if you have one.</P>
    <Run label="A new project">npx create-vite@latest my-clinic --template react-ts</Run>
    <P>Add Tailwind CSS 4 and its plugin.</P>
    <Run label="Tailwind CSS">npm install tailwindcss @tailwindcss/vite</Run>
    <H2>Tell Vite where things are</H2>
    <P>Components import from `@/`, so Vite and TypeScript both need to know that it means `src`.</P>
    <CodeBlock label="The import path" code={[{ name: "vite.config.ts", code: `import { fileURLToPath } from "node:url"\nimport tailwindcss from "@tailwindcss/vite"\nimport react from "@vitejs/plugin-react"\nimport { defineConfig } from "vite"\n\nexport default defineConfig({\n  plugins: [react(), tailwindcss()],\n  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },\n})` }, { name: "tsconfig.app.json", code: `{\n  "compilerOptions": {\n    "paths": { "@/*": ["./src/*"] }\n  }\n}` }]} />
    <P>Put `@import "tailwindcss";` at the top of `src/index.css`.</P>
    <H2>Set it up</H2>
    <Run label="Set up">npx @opensal/ui@latest init</Run>
    <Run label="Add items">npx @opensal/ui@latest add allergies lab-results</Run>
    <P>If you keep your main CSS file somewhere unusual, name it with `--css`.</P>
    <H2>Records need a server</H2>
    <P>A Vite app runs in the browser, and a key for patient records must never be there. This writes a handler that takes a Request and gives a Response, for whatever server you put beside it.</P>
    <Run label="Made-up records">npx @opensal/ui@latest connect mock</Run>
    <P>Serve it at `/api/clinical`, and give the app `createHttpAdapter` with that address.</P>
  </>
}
function ExpoGuide() {
  return <>
    <H2>Set it up</H2>
    <P>You need an Expo project with Uniwind, which brings Tailwind classes to React Native. Then:</P>
    <Run label="Set up">npx @opensal/ui@latest init --target native</Run>
    <Run label="Add items">npx @opensal/ui@latest add status allergies</Run>
    <P>It adds the colors to your CSS file and the font packages to your app, and shows what to put in `app.json`.</P>
    <H2>What you can count on</H2>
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
function ShadcnGuide() {
  return <>
    <P>Every web item is also in a registry, in the format the shadcn CLI reads. If your project already uses that CLI, you can keep using it.</P>
    <H2>Add an item</H2>
    <P>Start with the theme, which holds the colors, the shape and the typefaces.</P>
    <Run label="The theme">npx shadcn@latest add https://opensal.dev/r/theme.json</Run>
    <Run label="An item">npx shadcn@latest add https://opensal.dev/r/allergies.json</Run>
    <P>An item brings the other items it needs, and its packages.</P>
    <H2>The Base UI edition</H2>
    <P>Put `-base` after the name.</P>
    <Run label="On Base UI">npx shadcn@latest add https://opensal.dev/r/button-base.json</Run>
    <H2>What you give up</H2>
    <Facts head={["What", "Our tool", "shadcn CLI"]} columns="md:grid-cols-[230px_minmax(0,1fr)_minmax(0,1fr)]" rows={[["Updates", "One command, and your changes stay", "Add the item again and compare"], ["Checks", "Says which files you changed, or that are missing", "None"], ["Whole apps", "The Full EHR template", "No"], ["Phones", "React Native items", "The same registry, with -native after the name"]].map(([name, ours, theirs]) => ({ name: <span className="font-sans text-base/6">{name}</span>, cells: [ours, theirs] }))} />
    <P>You can change your mind. Run `npx @opensal/ui@latest init`, then add the same items with it.</P>
  </>
}
export default { "/docs/installation": Installation, "/docs/installation/nextjs": NextGuide, "/docs/installation/vite": ViteGuide, "/docs/installation/expo": ExpoGuide, "/docs/installation/shadcn": ShadcnGuide } as Record<string, () => React.ReactNode>
