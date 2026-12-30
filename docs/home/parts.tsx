// Small things the home page and the template page share.
import * as React from "react"
import { PauseIcon, PlayIcon } from "@/components/opensal/shared/app-icons"
import type { IconShape } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { cn } from "../../registry/web/lib/utils"

/** Marks an element once it has been seen, and CSS does the rest. */
export function useArrive<T extends HTMLElement>(threshold = 0.12) {
  const ref = React.useRef<T>(null)
  React.useEffect(() => { const e = ref.current; if (!e) return; const eye = new IntersectionObserver(([x]) => { if (x.isIntersecting) { eye.disconnect(); e.toggleAttribute("data-in", true) } }, { threshold, rootMargin: "0px 0px -6% 0px" }); eye.observe(e); return () => eye.disconnect() }, [threshold])
  return ref
}
export function Rise({ n = 0, className, as: Tag = "div", ...props }: React.ComponentProps<"div"> & { n?: number; as?: "div" | "li" }) {
  const ref = useArrive<HTMLElement>()
  return <Tag {...props as object} ref={ref as never} style={{ "--n": n, ...props.style } as React.CSSProperties} className={cn("rise", className)} />
}
export const WRAP = "mx-auto w-[min(1152px,calc(100%-32px))]", GAP = "pt-22 md:pt-38"
/** A heading in two tones, with a line about it. */
export function Head({ eyebrow, icon, first, second, children, middle, tone }: { eyebrow: string; icon?: IconShape; first: string; second?: string; children?: string; middle?: boolean; tone?: string }) {
  const ref = useArrive<HTMLDivElement>()
  return (
    <div ref={ref} className={middle ? "text-center" : undefined}>
      <p className={cn("flex items-center gap-2 font-semibold text-accent-foreground", middle && "justify-center", tone)}>{icon && <Icon icon={icon} size={20} />}{eyebrow}</p>
      <div className={cn("mt-3.5", !middle && "flex flex-wrap items-end justify-between gap-x-12 gap-y-6")}>
        <h2 className="text-[clamp(34px,4.6vw,48px)]/[1.1] font-semibold tracking-[-0.03em]"><span className="line"><span>{first} </span></span>{second && <span className="line text-muted-foreground" style={{ "--n": 1 } as React.CSSProperties}><span>{second}</span></span>}</h2>
        {children && <p className={cn("text-[17px]/6.5 text-pretty text-muted-foreground md:text-lg/7", middle ? "mx-auto mt-4 max-w-160" : "max-w-100")}>{children}</p>}
      </div>
    </div>
  )
}
export function PauseButton({ paused, onChange, what, className }: { paused: boolean; onChange: (paused: boolean) => void; what: string; className?: string }) {
  return <Button variant="secondary" className={cn("h-11 motion-reduce:hidden in-data-[motion=still]:hidden", className)} aria-label={`${paused ? "Play" : "Pause"} ${what}`} onClick={() => onChange(!paused)}><Icon icon={paused ? PlayIcon : PauseIcon} size={17} />{paused ? "Play" : "Pause"}</Button>
}
const TONES = { blue: "bg-blue-surface text-blue-foreground", green: "bg-green-surface text-green-foreground", amber: "bg-amber-surface text-amber-foreground", violet: "bg-violet-surface text-violet-foreground", teal: "bg-teal-surface text-teal-foreground" }
export function Reasons({ items }: { items: { icon: IconShape; tone: keyof typeof TONES; title: string; detail: string }[] }) {
  return <ul className="mt-12 grid gap-7 min-[481px]:grid-cols-2 min-[901px]:grid-cols-4">{items.map((r, i) => <Rise as="li" key={r.title} n={i}><span className={cn("badge flex size-11 items-center justify-center rounded-full", TONES[r.tone])}><Icon icon={r.icon} size={22} /></span><h3 className="mt-4 text-[17px]/6 font-semibold">{r.title}</h3><p className="mt-1 text-pretty text-muted-foreground">{r.detail}</p></Rise>)}</ul>
}
export const TEMPLATE_REASONS = [
  { tone: "blue" as const, title: "Swap any part", detail: "Video, card payments and claims each sit behind one file, with a test mode." },
  { tone: "green" as const, title: "Updates that keep your work", detail: "A new version is combined with your changes. You decide only what clashes." },
  { tone: "amber" as const, title: "Keys stay on your server", detail: "Nothing secret reaches the browser, and records are closed until you open them." },
  { tone: "violet" as const, title: "Fits every screen", detail: "Each section is checked from a small phone to a wide monitor." },
]
/** Counts up once, when it is first seen. */
export function Count({ to, more = "" }: { to: number; more?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null), text = to.toLocaleString("en-US") + more
  React.useEffect(() => {
    const e = ref.current; if (!e || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "still") return
    let frame = 0
    const eye = new IntersectionObserver(([x]) => { if (!x.isIntersecting) return; eye.disconnect(); const start = performance.now(), step = (now: number) => { const k = Math.min(1, (now - start) / 1600); e.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))).toLocaleString("en-US") + more; if (k < 1) frame = requestAnimationFrame(step) }; frame = requestAnimationFrame(step) }, { threshold: 0.4 })
    eye.observe(e); return () => { eye.disconnect(); cancelAnimationFrame(frame); e.textContent = text }
  }, [to, more, text])
  return <span ref={ref}>{text}</span>
}
