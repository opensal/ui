import * as React from "react"
import { Button } from "@/components/opensal/ui/button"
import { Combobox } from "@/components/opensal/ui/combobox"
import { Field, FieldDescription, FieldLabel, Input } from "@/components/opensal/ui/field"
import { Select } from "@/components/opensal/ui/select"
import { Spinner } from "@/components/opensal/ui/spinner"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/opensal/ui/tabs"
import { type Answer, TARGETS, TOOLS, type ToolName } from "../mcp/library.mjs"
import { DOCS } from "./content"
import { loadLibrary } from "./library"
import { Code, H1, H2, List, P } from "./ui"

const file = import.meta.glob<string>("../plugin/skills/*/SKILL.md", { query: "?raw", import: "default", eager: true })
const SKILLS = Object.values(file).map((t) => ({ name: /^name: (.+)$/m.exec(t)![1], when: /^description: (.+)$/m.exec(t)![1] }))
const json = (key: string, at: string, more = {}) => JSON.stringify({ [key]: { "opensal-ui": { ...more, command: "node", args: [`${at}/mcp/stdio.mjs`] } } }, null, 2)
const CLIENTS: { id: string; name: string; how: string; code: (at: string) => string }[] = [
  { id: "claude-code", name: "Claude Code", how: "Run this in your project.", code: (at) => `claude mcp add opensal-ui -- node ${/\s/.test(at) ? `"${at}/mcp/stdio.mjs"` : `${at}/mcp/stdio.mjs`}` },
  { id: "claude", name: "Claude", how: "In the desktop app, open Settings, Developer, Edit Config. Add this, then restart the app.", code: (at) => json("mcpServers", at) },
  { id: "cursor", name: "Cursor", how: "Put this in `.cursor/mcp.json` in your project.", code: (at) => json("mcpServers", at) },
  { id: "vscode", name: "VS Code", how: "Put this in `.vscode/mcp.json` in your project.", code: (at) => json("servers", at, { type: "stdio" }) },
  { id: "codex", name: "Codex", how: "Run this once.", code: (at) => `codex mcp add opensal-ui -- node ${/\s/.test(at) ? `"${at}/mcp/stdio.mjs"` : `${at}/mcp/stdio.mjs`}` },
]
const PROMPTS = [
  "Build a page for one patient with their latest lab results and allergies, using OpenSal UI. Use made-up data for now.",
  "Add a form for recording a vaccine to this screen. Use the OpenSal UI block if there is one, and tell me which safety rules it keeps.",
  "Replace the badges in this app with OpenSal UI statuses, so none of them depends on color alone.",
  "Review my last change against the OpenSal UI safety checklist and list what fails.",
]

function Setup() {
  const [at, setAt] = React.useState(""), folder = at.trim().replace(/[\\/]+$/, "") || "/path/to/ui"
  return <>
    <Code label="Build the server">{`git clone https://github.com/opensal/ui\ncd ui\nnpm ci\nnpm run mcp:build`}</Code>
    <Field className="max-w-lg"><FieldLabel>Where you cloned it</FieldLabel><Input value={at} placeholder="/path/to/ui" spellCheck={false} autoCapitalize="off" className="font-mono" onChange={(e) => setAt(e.target.value)} /><FieldDescription>The full path. It fills in the setup below and goes nowhere else.</FieldDescription></Field>
    <Tabs defaultValue="claude-code">
      <div className="overflow-x-auto"><TabsList aria-label="Your coding agent">{CLIENTS.map((c) => <TabsTab key={c.id} value={c.id}>{c.name}</TabsTab>)}</TabsList></div>
      {CLIENTS.map((c) => <TabsPanel key={c.id} value={c.id} className="flex flex-col gap-3 pt-4"><P>{c.how}</P><Code label={`Setup for ${c.name}`}>{c.code(folder)}</Code></TabsPanel>)}
    </Tabs>
  </>
}

const TRY: ToolName[] = ["search_items", "view_item", "get_add_command", "safety_checklist", "which_adapter", "get_skill"], NEEDS_ITEM = ["view_item", "get_add_command", "safety_checklist"]
/** Runs the real tools on the real catalog, here in the page. */
function TryIt() {
  const [tool, setTool] = React.useState<ToolName>("search_items"), [query, setQuery] = React.useState("blood test result"), [item, setItem] = React.useState("lab-results"), [target, setTarget] = React.useState("web"), [backend, setBackend] = React.useState("own_api"), [skill, setSkill] = React.useState("check-your-work"), [answer, setAnswer] = React.useState<{ call: string; said: Answer } | null>(null), [busy, setBusy] = React.useState(false)
  const input = tool === "search_items" ? { query } : tool === "view_item" ? { name: item } : tool === "get_add_command" ? { names: [item], target } : tool === "safety_checklist" ? { names: [item] } : tool === "which_adapter" ? { backend } : { name: skill }
  const run = async () => { setBusy(true); const call = `${tool}(${JSON.stringify(input)})`; try { const library = await loadLibrary(); setAnswer({ call, said: library[tool](input) }) } catch { setAnswer({ call, said: { error: "The catalog didn't load. Check your connection and try again." } }) } setBusy(false) }
  return (
    <div className="flex flex-col gap-4">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); void run() }}>
        <Field className="w-full sm:w-56"><FieldLabel>Tool</FieldLabel><Select options={TRY.map((t) => ({ value: t, label: TOOLS[t].title }))} value={tool} onValueChange={(v) => setTool(v as ToolName)} /></Field>
        {tool === "search_items" && <Field className="w-full sm:w-72"><FieldLabel>Looking for</FieldLabel><Input value={query} maxLength={120} onChange={(e) => setQuery(e.target.value)} /></Field>}
        {NEEDS_ITEM.includes(tool) && <Field className="w-full sm:w-64"><FieldLabel>Item</FieldLabel><Combobox options={DOCS.map((d) => ({ value: d.name, label: d.title }))} value={item} onValueChange={(v) => setItem(v ?? "lab-results")} /></Field>}
        {tool === "get_add_command" && <Field className="w-full sm:w-44"><FieldLabel>Version</FieldLabel><Select options={Object.keys(TARGETS).map((t) => ({ value: t, label: { web: "React", "web-base": "React, Base UI", native: "React Native" }[t]! }))} value={target} onValueChange={(v) => setTarget(v!)} /></Field>}
        {tool === "which_adapter" && <Field className="w-full sm:w-64"><FieldLabel>Your backend</FieldLabel><Select options={[{ value: "own_api", label: "My own API" }, { value: "clinikehr", label: "ClinikEHR" }, { value: "fhir", label: "A FHIR server" }, { value: "none_yet", label: "None yet" }]} value={backend} onValueChange={(v) => setBackend(v!)} /></Field>}
        {tool === "get_skill" && <Field className="w-full sm:w-64"><FieldLabel>Skill</FieldLabel><Select options={SKILLS.map((s) => ({ value: s.name, label: s.name }))} value={skill} onValueChange={(v) => setSkill(v!)} /></Field>}
        <Button type="submit" disabled={busy || (tool === "search_items" && !query.trim())}>{busy && <Spinner />}Run</Button>
      </form>
      <div role="status">{answer && <div className="flex flex-col gap-2"><code className="font-mono text-[13px]/5.5 break-words text-muted-foreground">{answer.call}</code><Code plain label="What the agent reads">{answer.said.error ?? (answer.said as { text: string }).text}</Code></div>}</div>
    </div>
  )
}

export function CodingAgents() {
  return <>
    <H1>Coding agents</H1>
    <P>Claude Code, Cursor, VS Code and Codex can look things up in OpenSal UI while they build your app: every item, its props, a working example and the safety rules it keeps. Then they don't have to guess.</P>
    <H2>Set it up</H2>
    <P>This is an MCP server that runs on your own computer. There is no hosted address yet. You need Node 22 or later.</P>
    <Setup />
    <P>To check it, ask your agent: "What does OpenSal UI have for a lab result?"</P>
    <H2>Try it here</H2>
    <P>These are the same tools on the same catalog, run in this page. You see exactly what your agent would read.</P>
    <TryIt />
    <H2>Prompts to start with</H2>
    <div className="flex flex-col gap-3">{PROMPTS.map((p) => <Code key={p} plain wrap label="Prompt">{p}</Code>)}</div>
    <H2>What it can do</H2>
    <dl className="border-t border-border">{Object.entries(TOOLS).map(([id, t]) => <div key={id} className="grid gap-x-6 gap-y-1 border-b border-border py-3 md:grid-cols-[180px_minmax(0,1fr)]"><dt className="font-mono text-sm/6 font-semibold">{id}</dt><dd className="text-base/6">{t.description}</dd></div>)}</dl>
    <H2>What it can't do</H2>
    <List items={["Change a file or run a command. It hands your agent a command, and your agent asks you as usual.", "Reach the internet, or a clinic's records. It reads one file, built from the source.", "Take a key or a patient's details. No tool has a field for them.", "Keep anything. It has no log and no memory."]} />
    <P>Your coding agent sends what it reads to its own model, like the rest of your code. Build with made-up patients.</P>
    <H2>Skills</H2>
    <P>Each skill is a short playbook for one job. They are plain Markdown, and their code samples are type-checked on every build. An agent connected to the server can already read them with `get_skill`.</P>
    <dl className="border-t border-border">{SKILLS.map((s) => <div key={s.name} className="grid gap-x-6 gap-y-1 border-b border-border py-3 md:grid-cols-[220px_minmax(0,1fr)]"><dt className="font-mono text-sm/6 font-semibold"><a className="text-accent-foreground underline underline-offset-3" href={`skills/${s.name}.md`}>{s.name}</a></dt><dd className="text-base/6">{s.when}</dd></div>)}</dl>
    <P>To have Claude Code pick them up by itself, start it with the plugin folder:</P>
    <Code label="Load the skills">claude --plugin-dir /path/to/ui/plugin</Code>
    <P>For another agent, copy the folders in `plugin/skills` to wherever it keeps its skills.</P>
    <H2>Without a server</H2>
    <P>The same words are plain files on this site, for an agent that can only read a page.</P>
    <dl className="grid gap-x-6 gap-y-2 text-base/6 sm:grid-cols-[180px_1fr]">{[["llms.txt", "llms.txt", "A short index of every item and skill"], ["llms-full.txt", "llms-full.txt", "Everything in one file"], ["items/lab-results.md", "items/<name>.md", "One item: rules, example and props"]].map(([href, name, about]) => <React.Fragment key={href}><dt><a className="font-mono text-sm/6 text-accent-foreground underline underline-offset-3" href={href}>{name}</a></dt><dd>{about}</dd></React.Fragment>)}</dl>
    <P>Every item page also has a "Copy for your agent" button.</P>
  </>
}
