import * as React from "react"
import { Button } from "@/components/opensal/ui/button"
import { Combobox } from "@/components/opensal/ui/combobox"
import { Field, FieldLabel, Input } from "@/components/opensal/ui/field"
import { Select } from "@/components/opensal/ui/select"
import { Spinner } from "@/components/opensal/ui/spinner"
import { type Answer, TARGETS, TOOLS, type ToolName } from "../../mcp/library.mjs"
import { CodeBlock, CopyButton } from "@/components/opensal/site/code-block"
import { FlowLines } from "@/components/opensal/site/flow-lines"
import { AGENTS, AgentLogo, LogoTile } from "../agents"
import { HOSTED, LOCAL, type Step, type Tool, toolPath, TOOLS_LIST } from "../coding-tools"
import { WEB } from "../content"
import { loadLibrary } from "../library"
import { Mark } from "../mark"
import { asset } from "../routes"
import { Code, Facts, go, H2, H3, List, P } from "../ui"

const file = import.meta.glob<string>("../../plugin/skills/*/SKILL.md", { query: "?raw", import: "default", eager: true })
export const SKILLS = Object.values(file).map((t) => ({ name: /^name: (.+)$/m.exec(t)![1], when: /^description: (.+)$/m.exec(t)![1] }))
const COUNT = Object.keys(TOOLS).length
const TRY: ToolName[] = ["search_items", "view_item", "get_add_command", "safety_checklist", "which_adapter", "get_skill", "find_guide", "get_template", "whats_new"], NEEDS_ITEM = ["view_item", "get_add_command", "safety_checklist"]
/** Runs the real tools on the real catalog, here in the page. */
export function TryIt() {
  const [tool, setTool] = React.useState<ToolName>("search_items"), [query, setQuery] = React.useState("blood test result"), [item, setItem] = React.useState("lab-results"), [target, setTarget] = React.useState("web"), [backend, setBackend] = React.useState("own_api"), [skill, setSkill] = React.useState("check-your-work"), [answer, setAnswer] = React.useState<{ call: string; said: Answer } | null>(null), [since, setSince] = React.useState("0.7.0"), [busy, setBusy] = React.useState(false)
  const input = tool === "search_items" || tool === "find_guide" ? { query } : tool === "get_template" ? {} : tool === "whats_new" ? { since } : tool === "view_item" ? { name: item } : tool === "get_add_command" ? { names: [item], target } : tool === "safety_checklist" ? { names: [item] } : tool === "which_adapter" ? { backend } : { name: skill }
  const run = async () => { setBusy(true); const call = `${tool}(${JSON.stringify(input)})`; try { const library = await loadLibrary(); setAnswer({ call, said: library[tool](input) }) } catch { setAnswer({ call, said: { error: "The catalog didn't load. Check your connection and try again." } }) } setBusy(false) }
  return (
    <div className="flex flex-col gap-4">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); void run() }}>
        <Field className="w-full sm:w-56"><FieldLabel>Tool</FieldLabel><Select options={TRY.map((t) => ({ value: t, label: TOOLS[t].title }))} value={tool} onValueChange={(v) => setTool(v as ToolName)} /></Field>
        {(tool === "search_items" || tool === "find_guide") && <Field className="w-full sm:w-72"><FieldLabel>Looking for</FieldLabel><Input value={query} maxLength={120} onChange={(e) => setQuery(e.target.value)} /></Field>}
        {NEEDS_ITEM.includes(tool) && <Field className="w-full sm:w-64"><FieldLabel>Item</FieldLabel><Combobox options={WEB.map((d) => ({ value: d.name, label: d.title }))} value={item} onValueChange={(v) => setItem(v ?? "lab-results")} /></Field>}
        {tool === "get_add_command" && <Field className="w-full sm:w-44"><FieldLabel>Version</FieldLabel><Select options={Object.keys(TARGETS).map((t) => ({ value: t, label: { web: "React", "web-base": "React, Base UI", native: "React Native" }[t]! }))} value={target} onValueChange={(v) => setTarget(v!)} /></Field>}
        {tool === "which_adapter" && <Field className="w-full sm:w-64"><FieldLabel>Your backend</FieldLabel><Select options={[{ value: "own_api", label: "My own API" }, { value: "clinikapi", label: "ClinikAPI" }, { value: "fhir", label: "A FHIR server" }, { value: "none_yet", label: "None yet" }]} value={backend} onValueChange={(v) => setBackend(v!)} /></Field>}
        {tool === "whats_new" && <Field className="w-full sm:w-40"><FieldLabel>Since version</FieldLabel><Input value={since} maxLength={20} onChange={(e) => setSince(e.target.value)} /></Field>}
        {tool === "get_skill" && <Field className="w-full sm:w-64"><FieldLabel>Skill</FieldLabel><Select options={SKILLS.map((s) => ({ value: s.name, label: s.name }))} value={skill} onValueChange={(v) => setSkill(v!)} /></Field>}
        <Button type="submit" disabled={busy || (tool === "search_items" && !query.trim())}>{busy && <Spinner />}Run</Button>
      </form>
      <div role="status">{answer && <div className="flex flex-col gap-2"><code className="font-mono text-[13px]/5.5 break-words text-muted-foreground">{answer.call}</code><Code plain label="What the agent reads">{answer.said.error ?? (answer.said as { text: string }).text}</Code></div>}</div>
    </div>
  )
}

const SKILL_NAMES: Record<string, string> = { "add-staff-sign-in": "Add a staff sign-in", "build-the-daily-work": "Build the daily work", "build-an-app-for-patients": "Build an app for patients", "show-numbers-in-charts": "Show numbers in charts", "build-for-phones": "Build for phones", "build-a-website": "Build a website", "bill-an-insurer": "Bill an insurer", "build-a-clinical-form": "Build a clinical form", "build-a-patient-chart": "Build a patient chart", "check-your-work": "Check your work", "connect-clinikapi": "Connect ClinikAPI", "connect-fhir": "Connect a FHIR server", "connect-your-backend": "Connect your backend", "let-an-agent-help": "Let an agent help", "set-up-opensal": "Set up OpenSal", "start-a-whole-app": "Start a whole app" }
export const AgentFlow = ({ paused, className }: { paused?: boolean; className?: string }) => <FlowLines paused={paused} className={className} label={`OpenSal UI reaches Claude Code, Grok Build, VS Code and Codex through its MCP server, which has ${COUNT} tools and only reads.`} from={<Mark size={76} />} through={{ label: "MCP server", detail: `${COUNT} tools, read only`, mark: <AgentLogo id="mcp" size={20} /> }} to={AGENTS.map((a) => ({ label: a.name, mark: <AgentLogo id={a.id} /> }))} />

const HEADS = ["Editors", "Terminals and chat", "App builders on the web"] as const
/** Every coding tool with a page of its own. */
export const ToolCards = () => <>{HEADS.map((h) => <React.Fragment key={h}><H3>{h}</H3><ul className="grid gap-3.5 text-base/6 sm:grid-cols-2">{TOOLS_LIST.filter((t) => t.where === h).map((t) => <li key={t.id} className="relative flex items-center gap-4 rounded-[22px] border border-border bg-card p-4 transition-colors hover:border-border-strong"><LogoTile id={t.id} /><div className="min-w-0"><h3 className="text-[17px]/6 font-semibold"><a href={toolPath(t)} className="outline-none after:absolute after:inset-0 after:rounded-[22px] focus-visible:after:outline-2 focus-visible:after:outline-ring">{t.name}</a></h3><p className="text-[15px]/5.5 text-muted-foreground">{t.detail}</p></div></li>)}</ul></React.Fragment>)}</>
const Prompts = ({ items }: { items: string[] }) => <ul className="flex flex-col gap-3 text-base/6">{items.map((p) => <li key={p} className="flex items-center justify-between gap-4 rounded-3xl border border-border bg-card py-3 pr-3 pl-5.5"><span>{p}</span><CopyButton text={p} label="Copy the prompt" /></li>)}</ul>
const CANT = ["Change a file or run a command. It hands your agent a command, and your agent asks you as usual.", "Reach the internet, or a clinic's records. It reads one file, built from the source.", "Take a key or a patient's details. No tool has a field for them.", "Keep anything. It has no log and no memory."]

function Server() {
  return <>
    <div className="rounded-[28px] border border-border bg-card px-4 py-6 md:px-5"><AgentFlow /></div>
    <H2>Connect it</H2>
    <P>Choose what you use. Each one has its own setup, a way to check it, prompts to start with and fixes for what goes wrong.</P>
    <ToolCards />
    <H2>Two ways to run it</H2>
    <P>On your own computer, your agent starts the server by itself. It needs Node 22 or later. Or use ours, with nothing to install and no sign-in.</P>
    <CodeBlock label="The server" plain code={[{ name: "On your computer", code: LOCAL }, { name: "Hosted", code: HOSTED }]} />
    <P>With ours, what your agent asks goes to our server, which doesn't store it. Never put a patient's details in a question.</P>
    <H2>What it can do</H2>
    <Facts head={["Tool", "What it is for"]} rows={Object.entries(TOOLS).map(([id, t]) => ({ name: id, cells: [t.description] }))} />
    <H2>Try it here</H2>
    <P>These are the same tools on the same catalog, run in this page. You see exactly what your agent would read.</P>
    <TryIt />
    <H2>What it can't do</H2>
    <List items={CANT} />
    <P>Your coding agent sends what it reads to its own model, like the rest of your code. Build with made-up patients.</P>
    <H2>Without a server</H2>
    <P>The same words are plain files on this site, for an agent that can only read a page. Every page also has a "Copy for your agent" button.</P>
    <Facts head={["File", "What is in it"]} rows={[["llms.txt", "llms.txt", "An index of every page, item and skill"], ["components/lab-results.md", "Any address, then .md", "That page as Markdown, such as components/lab-results.md"], ["llms-full.txt", "llms-full.txt", "Everything in one file. It is long"], ["sitemap.xml", "sitemap.xml", "Every address on the site"]].map(([href, name, about]) => ({ name: <a className={go.replace("min-h-11 ", "")} href={asset(href)}>{name}</a>, cells: [about] }))} />
  </>
}
function Skills() {
  return <>
    <P>A skill is a short playbook: the steps, in order, with the mistakes to avoid. They are plain Markdown, and their code samples are type-checked on every build.</P>
    <H2>The skills</H2>
    <ul className="grid gap-3.5 text-base/6 sm:grid-cols-2">{SKILLS.map((s) => <li key={s.name} className="rounded-[22px] border border-border bg-card px-5 py-4.5"><h3 className="text-[17px]/6 font-semibold"><a href={asset(`skills/${s.name}.md`)} className="hover:underline">{SKILL_NAMES[s.name] ?? s.name}</a></h3><p className="mt-1 text-[15px]/5.5 text-muted-foreground">{s.when}</p></li>)}</ul>
    <H2>Read one through the server</H2>
    <P>An agent connected to the MCP server can already read them with `get_skill`. Name one in your prompt.</P>
    <Prompts items={["Read the OpenSal UI skill for a clinical form, then build a form for reported medicines.", "Follow the OpenSal UI skill check-your-work on the files I changed today.", "Read the OpenSal UI skill for staff sign-in, then add a lock screen to this app.", "Ask OpenSal UI what is new since the version this project has, and update it."]} />
    <H2>Load them in Claude Code</H2>
    <P>To have Claude Code pick them up by itself, start it with the plugin folder of our repository.</P>
    <Code label="Load the skills">claude --plugin-dir /path/to/ui/plugin</Code>
    <H2>In another agent</H2>
    <P>Copy the folders in `plugin/skills` to wherever your agent keeps its skills. Each folder has one file, and nothing in it runs.</P>
  </>
}
const Steps = ({ steps }: { steps: Step[] }) => <>{steps.map((s) => <React.Fragment key={s.text}><P>{s.text}</P>{s.code && <Code label={s.label}>{s.code}</Code>}</React.Fragment>)}</>
const toolPage = (t: Tool) => function ToolPage() {
  return <>
    <H2>Connect it</H2>
    <Steps steps={t.setup} />
    {t.other && <><H2>{t.other.title}</H2><Steps steps={t.other.steps} /></>}
    <H2>Check that it works</H2>
    <P>{t.check}</P>
    <H2>Ask for something</H2>
    <Prompts items={t.prompts} />
    <P>Your agent can also follow a step by step playbook. Read about them on the Agent skills page.</P>
    <H2>What your agent can't do with it</H2>
    <List items={CANT} />
    <H2>If something goes wrong</H2>
    {t.fixes.map(([problem, answer]) => <React.Fragment key={problem}><H3>{problem}</H3><P>{answer}</P></React.Fragment>)}
    <H2>Read more</H2>
    <ul className="flex flex-col gap-1 text-base/6"><li><a className={go} href="/docs/mcp">What each tool does</a></li><li><a className={go} href="/docs/mcp/skills">Agent skills</a></li><li><a className={go} href={t.docs}>{`MCP in the documentation of ${t.name}`}</a></li></ul>
  </>
}
export default { "/docs/mcp": Server, "/docs/mcp/skills": Skills, ...Object.fromEntries(TOOLS_LIST.map((t) => [toolPath(t), toolPage(t)])) } as Record<string, () => React.ReactNode>
