import * as React from "react"
import { CheckCircleIcon } from "@/components/opensal/shared/main-icons"
import { CheckIcon, ChevronDownIcon } from "@/components/opensal/shared/icons"
import { CodeBlock, CommandLine } from "@/components/opensal/site/code-block"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/opensal/ui/menu"
import { cn } from "../registry/web/lib/utils"
import { forPm, PMS, setPm, usePm, type Pm } from "./theme"

export const Code = ({ children, className, label = "Code", plain }: { children: string; className?: string; label?: string; plain?: boolean }) => <CodeBlock code={children} label={label} plain={plain} className={className} />
/** Commands, for the package manager somebody chose. Choosing in one place changes all of them. */
export function Run({ children, label = "Command" }: { children: string; label?: string }) { const pm = usePm(); return <CodeBlock label={label} plain prompt="$" tab={pm} onTabChange={(p) => setPm(p as Pm)} code={PMS.map((name) => ({ name, code: forPm(children, name) }))} /> }
/** One command on a line, with a menu for the package manager in front. */
export function Command({ children }: { children: string }) {
  const pm = usePm()
  return <CommandLine before={<Menu><MenuTrigger render={<Button variant="secondary" size="sm" className="h-10 shrink-0" aria-label={`Package manager: ${pm}`} />}>{pm}<Icon icon={ChevronDownIcon} size={16} /></MenuTrigger><MenuContent aria-label="Package manager" className="w-36">{PMS.map((p) => <MenuItem key={p} checked={p === pm} onSelect={() => setPm(p)}>{p}</MenuItem>)}</MenuContent></Menu>}>{forPm(children, pm)}</CommandLine>
}
/** A command inside a sentence. */
export function Say({ children }: { children: string }) { return <>{forPm(children, usePm())}</> }
/** Words with `code` in them. */
export const Words = ({ children }: { children: string }) => <>{children.split("`").map((t, i) => (i % 2 ? <code key={i} className="rounded-check bg-muted px-1.25 py-0.5 font-mono text-[0.9em]">{/^(npx|npm) /.test(t) ? <Say>{t}</Say> : t}</code> : t))}</>
export const H2 = ({ children, id, className }: { children: string; id?: string; className?: string }) => <h2 id={id ?? slug(children)} className={cn("scroll-mt-24 pt-8 text-[23px]/7.25 font-semibold tracking-[-0.5px] md:text-[26px]/8", className)}>{children}</h2>
export const H3 = ({ children, id }: { children: string; id?: string }) => <h3 id={id ?? slug(children)} className="scroll-mt-24 pt-2 text-[19px]/6.5 font-semibold">{children}</h3>
export const slug = (t: string) => t.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "")
export const P = ({ children, className }: { children: string; className?: string }) => <p className={cn("max-w-[68ch] text-base/6.5 text-pretty", className)}><Words>{children}</Words></p>
export const List = ({ items }: { items: string[] }) => <ul className="flex max-w-[68ch] flex-col gap-2.5 text-base/6.5">{items.map((t) => <li key={t} className="flex gap-3"><Icon icon={CheckIcon} size={18} className="mt-1 text-status-normal" /><span><Words>{t}</Words></span></li>)}</ul>
/** Rules an item always keeps. */
export const Promises = ({ items }: { items: string[] }) => <ul className="flex flex-col gap-3 text-base/6">{items.map((t) => <li key={t} className="flex items-start gap-3 rounded-card border border-border bg-card px-5 py-4"><Icon icon={CheckCircleIcon} size={22} className="text-status-normal" /><span><Words>{t}</Words></span></li>)}</ul>
/** Names and what they are: a table on a wide screen, a list on a phone. */
export function Facts({ head, rows, columns = "md:grid-cols-[200px_minmax(0,1fr)]" }: { head: string[]; rows: { name: React.ReactNode; note?: string; cells: React.ReactNode[] }[]; columns?: string }) {
  return (
    <div className="overflow-hidden rounded-[22px] border border-border bg-card text-base/6">
      <div aria-hidden="true" className={cn("hidden gap-5 px-5.5 py-2.5 text-sm/6 font-medium text-muted-foreground md:grid", columns)}>{head.map((h) => <span key={h}>{h}</span>)}</div>
      <dl>{rows.map((r, i) => <div key={i} className={cn("grid gap-x-5 gap-y-1 border-border px-4.5 py-3.5 md:border-t md:px-5.5", i > 0 && "border-t", columns)}><dt className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1 font-mono text-sm/6 font-semibold break-words"><span className="min-w-0">{r.name}</span>{r.note && <span className="rounded-full bg-muted px-2.5 font-sans text-[13px]/6 font-semibold">{r.note}</span>}</dt>{r.cells.map((c, j) => <dd key={j} className="min-w-0">{c}</dd>)}</div>)}</dl>
    </div>
  )
}
/** Something beside the text: a hint, or a shortcut. */
export const Note = ({ icon, tone = "violet", children, action }: { icon: React.ComponentProps<typeof Icon>["icon"]; tone?: "violet" | "blue" | "amber"; children: React.ReactNode; action?: React.ReactNode }) => <div className={cn("flex flex-col items-start gap-4 rounded-3xl px-5.5 py-5 text-base/6 sm:flex-row sm:items-center", { violet: "bg-violet-surface", blue: "bg-blue-surface", amber: "bg-amber-surface" }[tone])}><Icon icon={icon} size={24} className={{ violet: "text-violet-foreground", blue: "text-blue-foreground", amber: "text-amber-foreground" }[tone]} /><p className="min-w-0 flex-1">{children}</p>{action}</div>
export const go = "inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent-foreground underline-offset-3 hover:underline"
/** A link that looks like a button. */
export const pill = (kind: "main" | "grey" | "card" = "grey", size: "md" | "lg" = "md") => cn("inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-ring", size === "lg" ? "h-13 px-6.5 text-[17px]" : "h-11 px-5 text-[15px]", { main: "bg-primary text-primary-foreground hover:bg-primary-hover", grey: "bg-muted hover:bg-border", card: "bg-card hover:bg-muted" }[kind])
export class Catch extends React.Component<{ children: React.ReactNode }, { broke: boolean }> {
  state = { broke: false }
  static getDerivedStateFromError() { return { broke: true } }
  render() { return this.state.broke ? <p role="alert">This example could not be shown.</p> : this.props.children }
}
