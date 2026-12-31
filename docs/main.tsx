import * as React from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { App, view, type View } from "./app"
import { fromHash, ONE_PAGE, tidy } from "./routes"
import { Visits } from "./visits"
import "./style.css"

const root = document.getElementById("root")!, hash = () => location.hash.slice(1)
/** Where the browser is. In the single-page copy, the address is after the #, with dashes for slashes. */
const here = () => (ONE_PAGE ? hash().startsWith("/") ? tidy(hash()) : fromHash(hash()) ?? "/" : tidy(location.pathname))
const toHeading = (id: string) => { const e = id && document.getElementById(decodeURIComponent(id)); if (e) e.scrollIntoView({ block: "start" }); return !!e }

function Site({ first }: { first: View }) {
  const [now, setNow] = React.useState(first), asked = React.useRef(first.path), place = React.useRef(""), start = React.useRef(true)
  const open = React.useCallback(async (path: string, anchor = "") => {
    asked.current = path
    try { const next = await view(path); if (asked.current === path) { place.current = anchor; setNow(next) } }
    // A new version of the site has new files. Asking the server for the page gets them.
    catch { if (!ONE_PAGE) location.assign(path) }
  }, [])
  const go = React.useCallback((to: string) => { const [path, anchor = ""] = to.split("#"); if (path === asked.current) { if (anchor) toHeading(anchor); else scrollTo({ top: 0 }); return } history.pushState(null, "", ONE_PAGE ? `#${path}` : to); void open(path, anchor) }, [open])
  React.useEffect(() => {
    const back = () => { const path = here(); if (path !== asked.current) void open(path, ONE_PAGE ? "" : hash()) }
    // Every link is a plain link. The ones inside this site change the page without loading it again.
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a"); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download") || a.closest("[data-testid=example]")) return
      const to = a.getAttribute("href") ?? ""
      if (to.startsWith("#")) { if (to === "#main") { e.preventDefault(); document.getElementById("main")?.focus() } else if (toHeading(to.slice(1))) { e.preventDefault(); if (!ONE_PAGE) history.replaceState(null, "", to) } return }
      if (to.startsWith("/") && !/\.\w+$/.test(to)) { e.preventDefault(); go(to) }
    }
    addEventListener("popstate", back); if (ONE_PAGE) addEventListener("hashchange", back); document.addEventListener("click", click)
    return () => { removeEventListener("popstate", back); removeEventListener("hashchange", back); document.removeEventListener("click", click) }
  }, [go, open])
  React.useEffect(() => {
    if (start.current) { start.current = false; return }
    void import("./seo").then(({ seo }) => { const s = seo(now.path); document.title = s?.title ?? "Page not found | OpenSal UI"; document.querySelector('meta[name="description"]')?.setAttribute("content", s?.description ?? ""); document.querySelector('link[rel="canonical"]')?.setAttribute("href", `https://opensal.dev${now.path}`) })
    if (!toHeading(place.current)) { scrollTo(0, 0); document.querySelector("h1")?.focus({ preventScroll: true }) }
  }, [now])
  return <><Visits /><App now={now} go={(p) => go(p)} /></>
}

async function begin() {
  // A link from before pages had their own address, like opensal.dev/#lab-results.
  const old = !ONE_PAGE && location.pathname === "/" && hash() ? fromHash(location.hash) : undefined
  if (old) return location.replace(old)
  if (location.pathname.replace(/\.html$/, "").endsWith("/preview") || (ONE_PAGE && hash().startsWith("only-"))) { const { Preview } = await import("./preview"); createRoot(root).render(<Preview />); return }
  const first = await view(here())
  if (root.firstElementChild) hydrateRoot(root, <Site first={first} />)
  else createRoot(root).render(<Site first={first} />)
}
void begin()
