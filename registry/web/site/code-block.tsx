"use client"

import * as React from "react"

import { CheckIcon, ChevronDownIcon, CopyIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Button, type ButtonProps } from "../ui/button"
import { Icon } from "../ui/icon"

const TOKEN = /((?<!:)\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|function|const|return|if|await|async|new|type|as|true|false|null|undefined)\b|(<\/?[A-Z][\w.]*)/g
/** Enough color to read code by. It only ever makes text, never markup. */
function paint(code: string) {
  const out: React.ReactNode[] = []; let at = 0
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > at) out.push(code.slice(at, m.index))
    out.push(<span key={m.index} className={m[1] ? "text-muted-foreground" : m[2] ? "text-status-normal" : m[3] ? "text-status-low" : "text-accent-foreground"}>{m[0]}</span>); at = m.index + m[0].length
  }
  return [...out, code.slice(at)]
}

type CopyButtonProps = Omit<ButtonProps, "onClick" | "children"> & { /** What goes on the clipboard. A function can fetch it first. */ text: string | (() => string | Promise<string>); /** Words beside the icon. Without them it is only an icon. */ children?: string; /** What it copies, for a screen reader. */ label?: string }
/** Copies, and says whether it worked. */
function CopyButton({ text, children, label = "Copy", variant = "ghost", className, ...props }: CopyButtonProps) {
  const [state, setState] = React.useState<"idle" | "done" | "failed">("idle")
  React.useEffect(() => { if (state === "idle") return; const t = setTimeout(() => setState("idle"), 2000); return () => clearTimeout(t) }, [state])
  const copy = async () => { try { await navigator.clipboard.writeText(typeof text === "string" ? text : await text()); setState("done") } catch { setState("failed") } }
  const said = state === "done" ? "Copied" : state === "failed" ? "Couldn’t copy" : null
  return (
    <Button size={children ? "default" : "icon"} variant={variant} {...props} aria-label={children ? undefined : said ?? label} onClick={() => { void copy() }} className={className}>
      <span className="relative size-4.5"><Icon icon={CopyIcon} className={cn("transition duration-300 motion-reduce:transition-none", state === "done" && "scale-50 opacity-0")} /><Icon icon={CheckIcon} className={cn("absolute inset-0 text-status-normal transition duration-300 motion-reduce:transition-none", state !== "done" && "scale-50 opacity-0")} /></span>
      {children ? <span>{said ?? children}</span> : null}
      <span role="status" className="sr-only">{said}</span>
    </Button>
  )
}

type CodeFile = { /** The name on its tab. */ name: string; code: string; /** What this tab copies, when it is not all of the code. */ copy?: string }
type CodeBlockProps = {
  /** One piece of code, or one for each tab. */
  code: string | CodeFile[]
  /** Names the block for a screen reader. */
  label?: string
  /** The name of the open tab, when you keep the choice yourself. Several blocks can then change together. */
  tab?: string
  onTabChange?: (name: string) => void
  /** Numbers beside the lines. */
  numbers?: boolean
  /** Lines to mark, counting from 1. */
  mark?: number[]
  /** Shows only this many lines until somebody asks for the rest. 0 shows only the button. */
  fold?: number
  /** Plain words or a command: no colors, and long lines wrap. */
  plain?: boolean
  /** Shown before each line, like `$` for a command. It is never copied. */
  prompt?: string
  className?: string
}
/** Code with a copy button, and tabs, line numbers or a fold when you ask for them. */
function CodeBlock({ code, label = "Code", numbers, mark = [], fold, plain, prompt, tab, onTabChange, className }: CodeBlockProps) {
  const files = typeof code === "string" ? [{ name: "", code }] : code, [own, setOwn] = React.useState(0), at = tab === undefined ? own : Math.max(0, files.findIndex((f) => f.name === tab)), setAt = (i: number) => { setOwn(i); onTabChange?.(files[i].name) }, [open, setOpen] = React.useState(false), id = React.useId(), tabs = React.useRef<(HTMLButtonElement | null)[]>([])
  const now = files[Math.min(at, files.length - 1)] as CodeFile, text = now.code.trim(), lines = text.split("\n"), folded = fold !== undefined && lines.length > fold && !open, shown = folded ? lines.slice(0, fold).join("\n") : text, ruled = numbers || mark.length > 0
  const go = (to: number) => { setAt(to); tabs.current[to]?.focus() }
  const copy = <CopyButton text={now.copy ?? text} label="Copy code" />
  return (
    <div className={cn("relative min-w-0 overflow-hidden rounded-card border border-border bg-card text-sm text-card-foreground", className)}>
      {files.length > 1 || files[0]?.name ? (
        <div className="flex items-center justify-between gap-2 px-2 pt-2">
          {files.length > 1 ? <div role="tablist" aria-label={label} className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">{files.map((f, i) => <button key={f.name} ref={(e) => { tabs.current[i] = e }} type="button" role="tab" id={`${id}-t${i}`} aria-controls={`${id}-p`} aria-selected={i === at} tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)} onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go((i + d + files.length) % files.length) } }} className="relative h-9 shrink-0 cursor-pointer rounded-full px-3.5 font-semibold whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-selected:bg-muted aria-selected:text-foreground pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1">{f.name}</button>)}</div> : <span className="px-3.5 font-semibold">{files[0].name}</span>}
          {copy}
        </div>
      ) : !(folded && !fold) && <div className="absolute top-0 right-0 z-10 rounded-bl-card bg-card p-2">{copy}</div>}
      <pre id={`${id}-p`} role={files.length > 1 ? "tabpanel" : undefined} aria-label={label} tabIndex={0} className={cn("max-h-140 overflow-auto px-5 pt-3 pb-4.5 font-mono text-[13.5px]/6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", files.length === 1 && !files[0].name && "pt-4 pr-14", plain && "break-words whitespace-pre-wrap", folded && (fold ? "overflow-hidden pb-0" : "hidden"))}>
        {ruled ? <code className="block w-max min-w-full">{shown.split("\n").map((l, i) => <span key={i} className={cn("-mx-5 block px-5", mark.includes(i + 1) && "bg-accent")}><span aria-hidden="true" className="inline-block w-8 text-muted-foreground select-none">{i + 1}</span>{plain ? l : paint(l)}{"\n"}</span>)}</code> : <code>{prompt ? shown.split("\n").map((l, i) => <React.Fragment key={i}>{i > 0 && "\n"}<span aria-hidden="true" className="text-muted-foreground select-none">{prompt} </span>{l}</React.Fragment>) : plain ? shown : paint(shown)}</code>}
      </pre>
      {fold !== undefined && lines.length > fold ? <div className={cn("flex justify-center border-t border-border p-2.5", folded && (fold ? "relative -mt-3 bg-card" : "border-t-0"))}><Button size="sm" variant="secondary" aria-expanded={open} aria-controls={`${id}-p`} onClick={() => setOpen(!open)}>{open ? "Fold code" : "View code"}<Icon icon={ChevronDownIcon} size={16} className={cn("transition-transform motion-reduce:transition-none", open && "rotate-180")} /></Button></div> : null}
    </div>
  )
}

/** One command on a line of its own, ready to copy. */
function CommandLine({ children, before, className }: { children: string; /** In front of the command, like a menu to choose how to run it. */ before?: React.ReactNode; className?: string }) {
  return <div className={cn("inline-flex min-h-12 max-w-full items-center gap-2.5 rounded-3xl border border-border bg-card py-0.5 pr-1 pl-5 text-left text-card-foreground", before && "pl-1 max-sm:flex-wrap max-sm:justify-between", className)}>{before}<code className={cn("min-w-0 font-mono text-sm/6 break-words", before && "max-sm:order-last max-sm:basis-full max-sm:px-3 max-sm:pb-2.5")}><span aria-hidden="true" className="text-muted-foreground select-none">$ </span>{children}</code><CopyButton text={children} label="Copy the command" /></div>
}

export { CodeBlock, CommandLine, CopyButton, type CodeBlockProps, type CodeFile, type CopyButtonProps }
