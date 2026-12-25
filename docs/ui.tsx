import * as React from "react"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { CheckIcon, CopyIcon } from "@/components/opensal/shared/icons"
import { cn } from "../registry/web/lib/utils"

const TOKEN = /((?<!:)\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|function|const|return|if|await|async|new|type|as|true|false|null|undefined)\b|(<\/?[A-Z][\w.]*)/g
/** Enough color to read code by. It only ever makes text, never markup. */
function paint(code: string) {
  const out: React.ReactNode[] = []; let at = 0
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > at) out.push(code.slice(at, m.index))
    const tone = m[1] ? "text-muted-foreground" : m[2] ? "text-status-normal" : m[3] ? "text-status-low" : "text-accent-foreground"
    out.push(<span key={m.index} className={tone}>{m[0]}</span>); at = m.index + m[0].length
  }
  return [...out, code.slice(at)]
}
export function Code({ children, className, label = "Code", plain, wrap }: { children: string; className?: string; label?: string; plain?: boolean; wrap?: boolean }) {
  const [done, setDone] = React.useState(false)
  return (
    <div className={cn("relative rounded-card border border-border bg-card", className)}>
      <pre tabIndex={0} aria-label={label} className={cn("max-h-140 overflow-auto rounded-card p-4 pr-14 font-mono text-[13px]/5.5 focus-visible:outline-3 focus-visible:outline-ring", plain && "break-words whitespace-pre-wrap", wrap && "text-base/6.5")}><code className={wrap ? "font-sans" : undefined}>{plain ? children.trim() : paint(children.trim())}</code></pre>
      <Button variant="ghost" size="icon" className="absolute top-2 right-2 bg-card" aria-label={done ? "Copied" : "Copy code"} onClick={() => { navigator.clipboard?.writeText(children.trim()).then(() => { setDone(true); setTimeout(() => setDone(false), 1500) }, () => {}) }}><Icon icon={done ? CheckIcon : CopyIcon} /></Button>
    </div>
  )
}
/** Words with `code` in them. */
export const Words = ({ children }: { children: string }) => <>{children.split("`").map((t, i) => (i % 2 ? <code key={i} className="rounded-check bg-muted px-1.25 py-0.5 font-mono text-[0.9em]">{t}</code> : t))}</>
export const H1 = ({ children }: { children: React.ReactNode }) => <h1 tabIndex={-1} className="text-4xl/11 font-semibold tracking-[-0.9px] text-balance outline-none">{children}</h1>
export const H2 = ({ children, id }: { children: string; id?: string }) => <h2 id={id ?? children.toLowerCase().replace(/[^a-z]+/g, "-")} className="pt-4 text-2xl/8 font-semibold tracking-[-0.4px]">{children}</h2>
export const P = ({ children }: { children: string }) => <p className="max-w-[68ch] text-base/6.5 text-pretty"><Words>{children}</Words></p>
export const List = ({ items }: { items: string[] }) => <ul className="flex max-w-[68ch] flex-col gap-2 text-base/6.5">{items.map((t) => <li key={t} className="flex gap-3"><Icon icon={CheckIcon} size={18} className="mt-1 shrink-0 text-status-normal" /><span><Words>{t}</Words></span></li>)}</ul>
export class Catch extends React.Component<{ children: React.ReactNode }, { broke: boolean }> {
  state = { broke: false }
  static getDerivedStateFromError() { return { broke: true } }
  render() { return this.state.broke ? <p role="alert">This example could not be shown.</p> : this.props.children }
}
