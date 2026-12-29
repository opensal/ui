import * as React from "react"
import { Button } from "@/components/opensal/ui/button"
import { Combobox } from "@/components/opensal/ui/combobox"
import { Field, FieldLabel, Input } from "@/components/opensal/ui/field"
import { Select } from "@/components/opensal/ui/select"
import { Spinner } from "@/components/opensal/ui/spinner"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/opensal/ui/tabs"
import { type Answer, TARGETS, TOOLS, type ToolName } from "../../mcp/library.mjs"
import { CodeBlock, CopyButton } from "@/components/opensal/site/code-block"
import { FlowLines } from "@/components/opensal/site/flow-lines"
import { AGENTS, AgentLogo } from "../agents"
import { WEB } from "../content"
import { loadLibrary } from "../library"
import { Mark } from "../mark"
import { asset } from "../routes"
import { Code, Facts, go, H2, List, P } from "../ui"

const file = import.meta.glob<string>("../../plugin/skills/*/SKILL.md", { query: "?raw", import: "default", eager: true })
export const SKILLS = Object.values(file).map((t) => ({ name: /^name: (.+)$/m.exec(t)![1], when: /^description: (.+)$/m.exec(t)![1] }))
const json = (key: string, more = {}) => JSON.stringify({ [key]: { "opensal-ui": { ...more, command: "npx", args: ["-y", "@opensal/ui@latest", "mcp"] } } }, null, 2)
export const CLIENTS: { id: string; name: string; how: string; code: string }[] = [
  { id: "claude-code", name: "Claude Code", how: "Run this in your project.", code: "claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp" },
  { id: "claude", name: "Claude", how: "In the desktop app, open Settings, Developer, Edit Config. Add this, then restart the app.", code: json("mcpServers") },
  { id: "grok-build", name: "Grok Build", how: "Grok Build is the new name of Cursor. Put this in `.cursor/mcp.json` in your project.", code: json("mcpServers") },
  { id: "vscode", name: "VS Code", how: "Put this in `.vscode/mcp.json` in your project.", code: json("servers", { type: "stdio" }) },
  { id: "codex", name: "Codex", how: "Run this once.", code: "codex mcp add opensal-ui -- npx -y @opensal/ui@latest mcp" },
]
const PROMPTS = [
  "Build a page for one patient with their latest lab results and allergies, using OpenSal UI. Use made-up data for now.",
  "Add a form for recording a vaccine to this screen. Use the OpenSal UI block if there is one, and tell me which safety rules it keeps.",
  "Replace the badges in this app with OpenSal UI statuses, so none of them depends on color alone.",
  "Review my last change against the OpenSal UI safety checklist and list what fails.",
]

export function Setup() {
  return <>
    <Tabs defaultValue="claude-code">
      <div className="overflow-x-auto"><TabsList aria-label="Your coding agent">{CLIENTS.map((c) => <TabsTab key={c.id} value={c.id}><AgentLogo id={c.id === "claude" ? "claude-code" : c.id} size={18} />{c.name}</TabsTab>)}</TabsList></div>
      {CLIENTS.map((c) => <TabsPanel key={c.id} value={c.id} className="flex flex-col gap-3 pt-4"><P>{c.how}</P><Code label={`Setup for ${c.name}`}>{c.code}</Code></TabsPanel>)}
    </Tabs>
  </>
}

const TRY: ToolName[] = ["search_items", "view_item", "get_add_command", "safety_checklist", "which_adapter", "get_skill"], NEEDS_ITEM = ["view_item", "get_add_command", "safety_checklist"]
/** Runs the real tools on the real catalog, here in the page. */
export function TryIt() {
  const [tool, setTool] = React.useState<ToolName>("search_items"), [query, setQuery] = React.useState("blood test result"), [item, setItem] = React.useState("lab-results"), [target, setTarget] = React.useState("web"), [backend, setBackend] = React.useState("own_api"), [skill, setSkill] = React.useState("check-your-work"), [answer, setAnswer] = React.useState<{ call: string; said: Answer } | null>(null), [busy, setBusy] = React.useState(false)
  const input = tool === "search_items" ? { query } : tool === "view_item" ? { name: item } : tool === "get_add_command" ? { names: [item], target } : tool === "safety_checklist" ? { names: [item] } : tool === "which_adapter" ? { backend } : { name: skill }
  const run = async () => { setBusy(true); const call = `${tool}(${JSON.stringify(input)})`; try { const library = await loadLibrary(); setAnswer({ call, said: library[tool](input) }) } catch { setAnswer({ call, said: { error: "The catalog didn't load. Check your connection and try again." } }) } setBusy(false) }
  return (
    <div className="flex flex-col gap-4">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); void run() }}>
        <Field className="w-full sm:w-56"><FieldLabel>Tool</FieldLabel><Select options={TRY.map((t) => ({ value: t, label: TOOLS[t].title }))} value={tool} onValueChange={(v) => setTool(v as ToolName)} /></Field>
        {tool === "search_items" && <Field className="w-full sm:w-72"><FieldLabel>Looking for</FieldLabel><Input value={query} maxLength={120} onChange={(e) => setQuery(e.target.value)} /></Field>}
        {NEEDS_ITEM.includes(tool) && <Field className="w-full sm:w-64"><FieldLabel>Item</FieldLabel><Combobox options={WEB.map((d) => ({ value: d.name, label: d.title }))} value={item} onValueChange={(v) => setItem(v ?? "lab-results")} /></Field>}
        {tool === "get_add_command" && <Field className="w-full sm:w-44"><FieldLabel>Version</FieldLabel><Select options={Object.keys(TARGETS).map((t) => ({ value: t, label: { web: "React", "web-base": "React, Base UI", native: "React Native" }[t]! }))} value={target} onValueChange={(v) => setTarget(v!)} /></Field>}
        {tool === "which_adapter" && <Field className="w-full sm:w-64"><FieldLabel>Your backend</FieldLabel><Select options={[{ value: "own_api", label: "My own API" }, { value: "clinikehr", label: "ClinikEHR" }, { value: "fhir", label: "A FHIR server" }, { value: "none_yet", label: "None yet" }]} value={backend} onValueChange={(v) => setBackend(v!)} /></Field>}
        {tool === "get_skill" && <Field className="w-full sm:w-64"><FieldLabel>Skill</FieldLabel><Select options={SKILLS.map((s) => ({ value: s.name, label: s.name }))} value={skill} onValueChange={(v) => setSkill(v!)} /></Field>}
        <Button type="submit" disabled={busy || (tool === "search_items" && !query.trim())}>{busy && <Spinner />}Run</Button>
      </form>
      <div role="status">{answer && <div className="flex flex-col gap-2"><code className="font-mono text-[13px]/5.5 break-words text-muted-foreground">{answer.call}</code><Code plain label="What the agent reads">{answer.said.error ?? (answer.said as { text: string }).text}</Code></div>}</div>
    </div>
  )
}

const SKILL_NAMES: Record<string, string> = { "bill-an-insurer": "Bill an insurer", "build-a-clinical-form": "Build a clinical form", "build-a-patient-chart": "Build a patient chart", "check-your-work": "Check your work", "connect-clinikehr": "Connect ClinikEHR", "connect-your-backend": "Connect your backend", "let-an-agent-help": "Let an agent help", "set-up-opensal": "Set up OpenSal", "start-a-whole-app": "Start a whole app" }
export const AgentFlow = ({ paused, className }: { paused?: boolean; className?: string }) => <FlowLines paused={paused} className={className} label="OpenSal UI reaches Claude Code, Grok Build, VS Code and Codex through its MCP server, which has nine tools and only reads." from={<Mark size={76} />} through={{ label: "MCP server", detail: "9 tools, read only" }} to={AGENTS.map((a) => ({ label: a.name, mark: <AgentLogo id={a.id} /> }))} />

export default function CodingAgents() {
  return <>
    <div className="rounded-[28px] border border-border bg-card px-4 py-6 md:px-5"><AgentFlow /></div>
    <H2>Connect it</H2>
    <P>Choose what you use. It only reads the library, and it takes no keys or patient details. You need Node 22 or later. Your agent starts the server by itself.</P>
    <Setup />
    <P>To check it, ask your agent: "What does OpenSal UI have for a lab result?"</P>
    <H2>Or use ours</H2>
    <P>There is nothing to install, and it works in agents on the web. Add this address as a custom connector, with no sign-in.</P>
    <CodeBlock label="Hosted server" plain code={[{ name: "Address", code: "https://mcp.opensal.dev" }, { name: "Claude Code", code: "claude mcp add --transport http opensal-ui https://mcp.opensal.dev" }]} />
    <P>What your agent asks goes to our server, which doesn't store it. Never put a patient's details in a question.</P>
    <H2>Then ask for something</H2>
    <ul className="flex flex-col gap-3 text-base/6">{PROMPTS.map((p) => <li key={p} className="flex items-center justify-between gap-4 rounded-3xl border border-border bg-card py-3 pr-3 pl-5.5"><span>{p}</span><CopyButton text={p} label="Copy the prompt" /></li>)}</ul>
    <H2>What it can do</H2>
    <Facts head={["Tool", "What it is for"]} rows={Object.entries(TOOLS).map(([id, t]) => ({ name: id, cells: [t.description] }))} />
    <H2>Try it here</H2>
    <P>These are the same tools on the same catalog, run in this page. You see exactly what your agent would read.</P>
    <TryIt />
    <H2>Skills</H2>
    <P>Step by step playbooks your agent can follow. They are plain Markdown, and their code samples are type-checked on every build. An agent connected to the server can already read them with `get_skill`.</P>
    <ul className="grid gap-3.5 text-base/6 sm:grid-cols-2">{SKILLS.map((s) => <li key={s.name} className="rounded-[22px] border border-border bg-card px-5 py-4.5"><h3 className="text-[17px]/6 font-semibold"><a href={asset(`skills/${s.name}.md`)} className="hover:underline">{SKILL_NAMES[s.name] ?? s.name}</a></h3><p className="mt-1 text-[15px]/5.5 text-muted-foreground">{s.when}</p></li>)}</ul>
    <P>To have Claude Code pick them up by itself, start it with the plugin folder. For another agent, copy the folders in `plugin/skills` to wherever it keeps its skills.</P>
    <Code label="Load the skills">claude --plugin-dir /path/to/ui/plugin</Code>
    <H2>What it can't do</H2>
    <List items={["Change a file or run a command. It hands your agent a command, and your agent asks you as usual.", "Reach the internet, or a clinic's records. It reads one file, built from the source.", "Take a key or a patient's details. No tool has a field for them.", "Keep anything. It has no log and no memory."]} />
    <P>Your coding agent sends what it reads to its own model, like the rest of your code. Build with made-up patients.</P>
    <H2>Without a server</H2>
    <P>The same words are plain files on this site, for an agent that can only read a page. Every page also has a "Copy for your agent" button.</P>
    <Facts head={["File", "What is in it"]} rows={[["llms.txt", "llms.txt", "An index of every page, item and skill"], ["components/lab-results.md", "Any address, then .md", "That page as Markdown, such as components/lab-results.md"], ["llms-full.txt", "llms-full.txt", "Everything in one file. It is long"], ["sitemap.xml", "sitemap.xml", "Every address on the site"]].map(([href, name, about]) => ({ name: <a className={go.replace("min-h-11 ", "")} href={asset(href)}>{name}</a>, cells: [about] }))} />
  </>
}
