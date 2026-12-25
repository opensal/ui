"use client"

import * as React from "react"

// Base UI has no command list, so this is a small one: a search field that keeps focus while the arrow keys move
// through the commands, following the ARIA combobox pattern.
type Entry = { value: string; text: string; run: () => void }
type State = { query: string; setQuery: (query: string) => void; active: string | null; setActive: (value: string | null) => void; matches: (text: string) => boolean; entries: React.RefObject<Map<string, Entry>>; count: number; listId: string }
const Context = React.createContext<State | null>(null)
const useCommand = () => { const c = React.useContext(Context); if (!c) throw new Error("Command parts go inside a Command"); return c }
const GroupContext = React.createContext<((value: string, shown: boolean) => void) | null>(null)

function Command({ defaultQuery = "", autoHighlight: _auto, children, ...props }: React.ComponentProps<"div"> & { defaultQuery?: string; autoHighlight?: boolean }) {
  const [query, setQuery] = React.useState(defaultQuery), [active, setActive] = React.useState<string | null>(null), [count, setCount] = React.useState(0)
  const entries = React.useRef(new Map<string, Entry>()), listId = React.useId(), root = React.useRef<HTMLDivElement>(null)
  const matches = React.useCallback((text: string) => query.trim().toLowerCase().split(/\s+/).every((word) => text.toLowerCase().includes(word)), [query])
  const order = () => [...(root.current?.querySelectorAll<HTMLElement>("[data-command]") ?? [])].map((e) => e.dataset.command as string)
  React.useLayoutEffect(() => { const now = order(); setCount(now.length); setActive((a) => (a && now.includes(a) ? a : (now[0] ?? null))) }, [query, children])
  const key = (event: React.KeyboardEvent) => {
    const now = order(), at = active ? now.indexOf(active) : -1, go = { ArrowDown: (at + 1) % now.length, ArrowUp: (at - 1 + now.length) % now.length, Home: 0, End: now.length - 1 }[event.key]
    if (event.key === "Enter" && active) { event.preventDefault(); return entries.current.get(active)?.run() }
    if (event.key === "Escape" && query) { event.preventDefault(); event.stopPropagation(); return setQuery("") }
    if (go === undefined || !now.length || ((event.key === "Home" || event.key === "End") && query)) return
    event.preventDefault(); setActive(now[go]); root.current?.querySelector(`[data-command="${CSS.escape(now[go])}"]`)?.scrollIntoView({ block: "nearest" })
  }
  return <Context.Provider value={{ query, setQuery, active, setActive, matches, entries, count, listId }}><div ref={root} data-slot="command" onKeyDown={key} {...props}>{children}</div></Context.Provider>
}

function CommandInput(props: Omit<React.ComponentProps<"input">, "value" | "onChange">) {
  const c = useCommand()
  return <input data-slot="command-input" type="text" role="combobox" autoComplete="off" aria-expanded="true" aria-autocomplete="list" aria-controls={c.listId} aria-activedescendant={c.active ? `${c.listId}-${c.active}` : undefined} {...props} value={c.query} onChange={(e) => c.setQuery(e.target.value)} />
}

function CommandList(props: React.ComponentProps<"div">) {
  return <div id={useCommand().listId} role="listbox" aria-label="Commands" data-slot="command-list" {...props} />
}

function CommandEmpty(props: React.ComponentProps<"div">) {
  return useCommand().count ? null : <div role="status" data-slot="command-empty" {...props} />
}

function CommandGroup({ children, ...props }: React.ComponentProps<"div">) {
  const [shown, setShown] = React.useState<ReadonlySet<string>>(new Set())
  const report = React.useCallback((value: string, on: boolean) => setShown((s) => { if (s.has(value) === on) return s; const next = new Set(s); if (on) next.add(value); else next.delete(value); return next }), [])
  return <GroupContext.Provider value={report}><div role="group" data-slot="command-group" hidden={!shown.size} {...props}>{children}</div></GroupContext.Provider>
}

function CommandGroupLabel(props: React.ComponentProps<"div">) {
  return <div data-slot="command-group-label" {...props} />
}

function CommandItem({ value, label, keywords = [], onSelect, ...props }: Omit<React.ComponentProps<"div">, "onSelect"> & { value: string; label: string; keywords?: string[]; onSelect?: () => void }) {
  const c = useCommand(), report = React.useContext(GroupContext), text = [label, ...keywords].join(" "), shown = c.matches(text), on = c.active === value
  React.useLayoutEffect(() => { c.entries.current.set(value, { value, text, run: () => onSelect?.() }) })
  React.useLayoutEffect(() => { report?.(value, shown); return () => report?.(value, false) }, [report, value, shown])
  if (!shown) return null
  return <div id={`${c.listId}-${value}`} role="option" aria-selected={on} data-command={value} data-slot="command-item" data-highlighted={on ? "" : undefined} {...props} onPointerMove={() => c.setActive(value)} onPointerDown={(e) => e.preventDefault()} onClick={() => onSelect?.()} />
}

export { Command, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandList }
