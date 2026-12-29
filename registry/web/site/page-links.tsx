import { ChevronLeftIcon, ChevronRightIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"

type PageLink = { title: string; href: string }
type PageLinksProps = { before?: PageLink; after?: PageLink; /** Two round buttons with arrows only, for the top of a page. */ small?: boolean; className?: string }
const link = "inline-flex min-h-11 items-center gap-2 rounded-full bg-muted text-[15px]/5 font-semibold text-foreground outline-none transition-colors hover:bg-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
/** The page before and the page after, by name. */
function PageLinks({ before, after, small, className }: PageLinksProps) {
  if (!before && !after) return null
  const one = (p: PageLink | undefined, next: boolean) => p && (
    <a key={p.href} href={p.href} rel={next ? "next" : "prev"} aria-label={small ? `${next ? "Next" : "Before"}: ${p.title}` : undefined} className={cn(link, small ? "size-11 justify-center" : cn("max-w-[48%] px-5", next ? "ml-auto pr-3.5" : "pl-3.5"))}>
      {!next && <Icon icon={ChevronLeftIcon} />}{!small && <span className="min-w-0"><span className="sr-only">{next ? "Next: " : "Before: "}</span>{p.title}</span>}{next && <Icon icon={ChevronRightIcon} />}
    </a>
  )
  return <nav aria-label={small ? "Page before and after" : "Next and previous"} className={cn("flex items-center gap-2", !small && "justify-between gap-3", className)}>{one(before, false)}{one(after, true)}</nav>
}

export { PageLinks, type PageLink, type PageLinksProps }
