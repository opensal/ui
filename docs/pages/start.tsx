import { AgentIcon } from "@/components/opensal/shared/app-icons"
import { HomeIcon, LinkIcon, LockIcon } from "@/components/opensal/shared/icons"
import { CodeBlock, CopyButton } from "@/components/opensal/site/code-block"
import { Icon } from "@/components/opensal/ui/icon"
import Allergies from "../examples/allergies"
import { SETUP_PROMPT } from "../prompts"
import { Facts, H2, List, Note, P, Run } from "../ui"

const NEXT = [
  { icon: LinkIcon, tone: "bg-blue-surface text-blue-foreground", title: "Connect your data", detail: "Your backend, ClinikEHR or made-up records.", href: "/docs/your-data" },
  { icon: LockIcon, tone: "bg-amber-surface text-amber-foreground", title: "Read the safety rules", detail: "What the kit does, and what stays with you.", href: "/docs/safety-rules" },
  { icon: HomeIcon, tone: "bg-violet-surface text-violet-foreground", title: "Start a whole app", detail: "The Full EHR template.", href: "/templates/full-ehr" },
]
const Side = ({ name, children }: { name: string; children: string }) => <><span className="text-muted-foreground md:sr-only">{name}: </span>{children}</>
export default function Start() {
  return <>
    <H2>What you need</H2>
    <List items={["React 19 or newer, and Tailwind CSS 4.", "Next.js or Vite. For phones, Expo with Uniwind, which brings Tailwind classes to React Native.", "Your own backend, sooner or later. Components take data and callbacks. They never fetch or store patient data."]} />
    <H2>Add it</H2>
    <Note icon={AgentIcon} action={<CopyButton variant="ghost" className="h-11 bg-card px-4" text={SETUP_PROMPT}>Copy the prompt</CopyButton>}><b className="font-semibold">Prefer to let your agent do it?</b> Connect it once, then paste the prompt. It looks at your project and sets everything up.</Note>
    <P>Set up your project. It adds the colors and the typeface to your CSS file.</P>
    <Run label="Set up">npx @opensal/ui@latest init</Run>
    <P>Then add what you need, with every file and package it brings. The files land in your project, and they're yours to change. When you update, the tool leaves the ones you changed alone.</P>
    <Run label="Add items">npx @opensal/ui@latest add status allergies</Run>
    <H2>Use it</H2>
    <CodeBlock label="A page with allergies" numbers code={[{ name: "app/page.tsx", code: `import { Allergies } from "@/components/opensal/blocks/allergies"\nimport { list, save } from "@/lib/allergies"\n\nexport default async function Page() {\n  return <Allergies allergies={await list("DEMO-0042")} onAdd={save} />\n}` }]} />
    <div className="flex justify-center rounded-3xl border border-border px-4 py-8 text-sm"><div className="w-full max-w-110"><Allergies /></div></div>
    <P>To connect records, `npx @opensal/ui@latest connect mock` writes a server route with made-up patients. Use `clinikehr` or `own-api` in place of `mock` when you are ready. Those refuse everyone until you say who may see what.</P>
    <H2>Where it stands</H2>
    <P>This is an early release. Names and props will change, and no clinician has reviewed the screens yet, so have your own clinicians check them. Please don't use it in a live clinical system.</P>
    <H2>Two editions</H2>
    <P>Both editions are built from the same files and pass the same tests. Pick one when you install. The UI SDK edition is the default. For the other, add `--target web-base` to `init`.</P>
    <Facts head={["What differs", "UI SDK edition", "Base UI edition"]} columns="md:grid-cols-[230px_minmax(0,1fr)_minmax(0,1fr)]" rows={[{ name: <span className="font-sans text-base/6">AI agents can operate it</span>, cells: [<Side key="u" name="UI SDK edition">Yes</Side>, <Side key="b" name="Base UI edition">No</Side>] }, { name: <span className="font-sans text-base/6">Foundation</span>, cells: [<Side key="u" name="UI SDK edition">In beta</Side>, <Side key="b" name="Base UI edition">Stable</Side>] }]} />
    <H2>With the shadcn CLI</H2>
    <P>Every web item is in a registry too, like `npx shadcn@latest add https://opensal.dev/r/button.json`. That way there is no update command, and nothing checks the files.</P>
    <H2>What’s next</H2>
    <ul className="grid gap-4 sm:grid-cols-3">{NEXT.map((n) => <li key={n.title} className="relative rounded-3xl border border-border bg-card p-5 transition-colors hover:border-border-strong"><span className={`flex size-11 items-center justify-center rounded-full ${n.tone}`}><Icon icon={n.icon} size={22} /></span><h3 className="mt-3.5 text-[17px]/6 font-semibold"><a href={n.href} className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:outline-ring">{n.title}</a></h3><p className="mt-0.5 text-base/6 text-muted-foreground">{n.detail}</p></li>)}</ul>
  </>
}
