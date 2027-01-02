import { router } from "expo-router"
import { Platform } from "react-native"

/** Back to where they came from, or to a page that makes sense when the app was opened right here. */
export const back = (or: string) => (router.canGoBack() ? router.back() : router.replace(or as "/"))
/** To one of the main places, with nothing behind it. */
export const toRoot = (path: string) => { if (router.canDismiss()) router.dismissAll(); router.replace(path as "/") }
export const go = (path: string) => router.push(path as "/")

/**
 * A browser goes back in its own time. The router waits 100 ms for it, then writes the next address, and in a busy browser that is too soon:
 * it lands on the wrong page, and the late step back takes them away from where they are. So what comes next waits for the browser.
 * It starts here, when the app loads, because the browser tells whoever asked first and this has to hear it before the router does.
 */
function waitForTheBrowser() {
  const { history } = window, step = history.go.bind(history), next: (() => void)[] = []
  let away = false, end: ReturnType<typeof setTimeout>
  const there = () => { clearTimeout(end); away = false; while (next.length && !away) next.shift()!() }
  const leave = (by: number) => { away = true; end = setTimeout(there, 5000); step(by) }
  history.go = (by = 0) => { if (!by) step(0); else if (away) next.push(() => leave(by)); else leave(by) }
  for (const name of ["pushState", "replaceState"] as const) { const write = history[name].bind(history); history[name] = (...now) => { if (away) next.push(() => write(...now)); else write(...now) } }
  // Something waits, so the router has stopped listening for this one. It would take it for a press on Back.
  window.addEventListener("popstate", (e) => { if (!away) return; if (next.length) e.stopImmediatePropagation(); there() })
  Object.assign(history, { waits: true })
}
if (Platform.OS === "web" && typeof window !== "undefined" && !("waits" in window.history)) waitForTheBrowser()
