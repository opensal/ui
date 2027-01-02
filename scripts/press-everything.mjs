// Presses every button on every screen of a made app, and follows each one to the next screen. A button that changes nothing, a screen that is wider than its phone, and an error each fail it.
import assert from "node:assert/strict"

/** Runs in the page: what can be pressed now, what the screen says, and what doesn't fit. */
const LOOK = () => {
  const w = document.documentElement.clientWidth, seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 0
  const dialogs = [...document.querySelectorAll("[role=dialog], [role=alertdialog]")].filter(seen), root = dialogs.at(-1) ?? document.body, state = (e) => ["checked", "selected", "pressed", "expanded"].map((k) => e.getAttribute(`aria-${k}`)).join()
  const slides = (e) => { for (let x = e.parentElement; x; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth + 1) return true } return false }
  const all = [...root.querySelectorAll("button, a[href], [role=button], [role=link], [role=tab], [role=radio], [role=checkbox], [role=switch], [role=option]")].filter((e) => seen(e) && !e.parentElement.closest("button, [role=button]")), count = {}, controls = []
  for (const e of all) {
    const role = e.getAttribute("role") ?? e.tagName.toLowerCase(), name = (e.getAttribute("aria-label") ?? e.textContent).trim(), key = `${role}|${name}`, off = e.disabled || e.getAttribute("aria-disabled") === "true"
    const done = /radio|tab|option/.test(role) ? e.getAttribute("aria-checked") === "true" || e.getAttribute("aria-selected") === "true" : false
    controls.push({ role, name, nth: (count[key] = (count[key] ?? -1) + 1), off, done })
  }
  const wrong = []
  if (document.documentElement.scrollWidth > w + 1) wrong.push("the page scrolls sideways")
  for (const e of root.querySelectorAll("button, [role=button], [role=tab], [role=radio], [role=checkbox], [role=switch], input, textarea, [role=heading], h1, h2")) { if (!seen(e)) continue; const r = e.getBoundingClientRect(), name = (e.getAttribute("aria-label") ?? e.textContent).slice(0, 50); if ((r.right > w + 1 || r.left < -1) && !slides(e)) wrong.push(`"${name}" goes past the edge`); if (!/^H\d|heading/.test(`${e.tagName}${e.getAttribute("role")}`) && !/^(checkbox|radio|file)$/.test(e.type) && r.height < 40) wrong.push(`"${name}" is only ${Math.round(r.height)} high`) }
  for (const c of controls) if (!c.name) wrong.push(`a ${c.role} has no name`)
  const heads = [...root.querySelectorAll("[role=heading], h1, h2")].filter(seen).map((e) => e.textContent).slice(0, 2), title = dialogs.length ? root.getAttribute("aria-label") ?? heads[0] ?? "a question" : heads[0] ?? ""
  // A screen is there when it has a title or something to press besides the places at the edge, and waits for nothing.
  const ready = (!!title || controls.some((c) => c.role !== "tab")) && ![...document.querySelectorAll("[aria-label=Loading]")].some(seen)
  return { ready, controls, wrong, place: `${location.pathname}${dialogs.length ? ` > ${title}` : ""}`, title, says: [location.pathname, globalThis.didOutside, document.body.innerText.replace(/\b\d{1,2}:\d\d\b(?! [AP]M)/g, ""), all.map(state).join(), [...document.querySelectorAll("input, textarea")].map((i) => i.value).join(), /INPUT|TEXTAREA/.test(document.activeElement?.tagName) && "writing"].join("\n") }
}
/** Runs before the page: what leaves the app is counted and goes nowhere. */
const OUTSIDE = () => {
  globalThis.didOutside = 0; const did = () => { globalThis.didOutside++ }
  globalThis.open = () => { did(); return null }; globalThis.print = did; Object.defineProperty(HTMLIFrameElement.prototype, "contentWindow", { get: () => ({ print: did }) }); HTMLAnchorElement.prototype.click = new Proxy(HTMLAnchorElement.prototype.click, { apply(t, me, a) { did(); if (!me.download && !/^(tel|mailto|sms):/.test(me.href)) Reflect.apply(t, me, a) } })
  Object.defineProperty(navigator, "share", { value: async () => did(), configurable: true }); Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => did(), readText: async () => "" }, configurable: true })
  const say = EventTarget.prototype.dispatchEvent; EventTarget.prototype.dispatchEvent = function (e) { if (this.type === "file" && e.type === "click") { did(); return true } return say.call(this, e) }
  HTMLInputElement.prototype.click = new Proxy(HTMLInputElement.prototype.click, { apply(t, me, a) { did(); if (me.type !== "file") Reflect.apply(t, me, a) } })
}
/** A calendar has a hundred years in it. A few of those say enough. */
const some = (all) => (all.length > 45 ? [...all.slice(0, 12), ...all.slice(-4)] : all), list = (look) => look.place + look.controls.map((c) => c.name + c.off + c.done).join("|")
const go = (p, path) => p.evaluate((x) => { history.pushState({}, "", x); dispatchEvent(new PopStateEvent("popstate", { state: {} })) }, path)
const marked = async (p, { role, name, nth }) => {
  const ok = await p.evaluate(([role, name, nth]) => { document.querySelector("[data-press]")?.removeAttribute("data-press"); const d = [...document.querySelectorAll("[role=dialog], [role=alertdialog]")].filter((e) => e.checkVisibility()).at(-1) ?? document.body; const e = [...d.querySelectorAll("button, a[href], [role]")].filter((e) => (e.getAttribute("role") ?? e.tagName.toLowerCase()) === role && e.checkVisibility() && (e.getAttribute("aria-label") ?? e.textContent).trim() === name)[nth]; e?.setAttribute("data-press", ""); return !!e }, [role, name, nth])
  return ok && p.locator("[data-press]")
}
/** Waits until the screen stands still. */
const still = async (p, ms = 9000) => { await p.waitForTimeout(220); let was = "", end = Date.now() + ms; for (;;) { const look = await p.evaluate(LOOK), now = look.says; if ((now === was && look.ready) || Date.now() > end) return; was = now; await p.waitForTimeout(70) } }

/**
 * `seeds` are ways in: `{ at: path }` or `{ name, go: async (page) => … }`, each from a fresh start. `start(page, seed)` opens the app and signs in.
 * `same` names the buttons that may change nothing, as `place: name` patterns with the reason next to them.
 */
export async function pressEverything({ browser, url, size, scheme = "light", seeds, start, same = [], workers = 6, most = 4000, only, log = () => {} }) {
  const queue = seeds.map((s) => ({ seed: s, steps: [] })), known = new Set(), wrong = [], pressed = new Set(); let busy = 0, presses = 0
  const work = async () => {
    let p; const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, colorScheme: scheme, reducedMotion: "reduce", hasTouch: true, timezoneId: "America/New_York", permissions: [] }); await context.addInitScript(OUTSIDE);
    const left = () => p.evaluate(() => { globalThis.didOutside++ }).catch(() => {}); await context.route((u) => u.origin !== new URL(url).origin && /^http/.test(u.protocol), (route) => { void left(); return route.fulfill({ status: 204 }) }); let errors = [], stuck = false
    // A browser that a script drives sometimes refuses to open the mail app or the phone, and says so. That is no fault of the page.
    const fresh = async ({ seed, steps }) => {
      await p?.close(); stuck = false; p = await context.newPage(); errors = []; p.setDefaultTimeout(20000); p.on("pageerror", (e) => errors.push(String(e).slice(0, 300))); p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|Not allowed to launch '(mailto|tel|sms):/.test(m.text())) errors.push(m.text().slice(0, 300)) })
      const cdp = await context.newCDPSession(p); await cdp.send("Page.enable"); for (const say of ["Page.frameRequestedNavigation", "Page.frameScheduledNavigation"]) cdp.on(say, (e) => { if (/^(tel|sms|mailto):/.test(e.url)) { stuck = true; void left() } })
      await p.goto(url); await start(p, seed); if (seed.at) await go(p, seed.at); if (seed.go) await seed.go(p); await still(p); for (const s of steps) { const e = await marked(p, s); if (!e) throw new Error(`${s.name} is not there`); await e.click(); await still(p) }
    }
    for (;;) {
      const next = queue.shift(); if (!next) { if (!busy) break; await new Promise((r) => setTimeout(r, 100)); continue }
      busy++
      try {
        try { await fresh(next) } catch { /* A busy machine is sometimes too slow to start the app. It gets a second chance, and only one. */ await fresh(next) } const here = await p.evaluate(LOOK), key = `${here.place} | ${here.title}`
        if (!known.has(key) && !(only && !only.test(here.place))) {
          known.add(key); log(`${key}: ${here.controls.map((c) => `${c.name.slice(0, 30)}${c.off ? " (off)" : c.done ? " (on)" : ""}`).join("; ")}`); for (const w of here.wrong) wrong.push(`${here.place}: ${w}`)
          let clean = true
          for (const c of some(here.controls)) {
            const id = `${here.place}: ${c.name}`; if (c.off || c.done || presses >= most) continue
            // The places at the edge are the same everywhere. Each is pressed once.
            const place = c.role === "tab" && `tab ${c.name} ${here.place.split("/")[1]}`; if (place && pressed.has(place)) continue; if (place) pressed.add(place)
            if (!clean) await fresh(next)
            clean = false; const e = await marked(p, c); if (!e) { wrong.push(`${id} is not there a second time`); continue }
            const before = (await p.evaluate(LOOK)).says; presses++
            try { await e.click() } catch (x) { wrong.push(`${id} can't be pressed: ${String(x).split("\n")[0].slice(0, 120)}`); continue }
            let after; for (let i = 0; i < 14; i++) { after = await p.evaluate(LOOK); if (after.says !== before) break; await p.waitForTimeout(80) }
            if (after.says === before) { if (same.some(([r]) => r.test(id))) clean = true; else wrong.push(`${id} changes nothing`); continue }
            await still(p); after = await p.evaluate(LOOK); const to = `${after.place} | ${after.title}`; if (/There is nothing here|That did not work|Something went wrong/.test(after.says)) wrong.push(`${id} leads to an empty screen`)
            if (!known.has(to)) queue.push({ seed: next.seed, steps: [...next.steps, c] })
            for (const x of errors.splice(0)) wrong.push(`${id}: ${x}`)
            // Back by hand is faster than a new start. It counts only when the screen is as it was.
            if (list(after) !== list(here) && after.place !== here.place) { if (after.place.includes(" > ") && !here.place.includes(" > ")) await p.keyboard.press("Escape"); else if (!after.place.includes(" > ")) await p.goBack({ timeout: 2000, waitUntil: "commit" }).catch(() => {}); try { await still(p, 2500); after = await p.evaluate(LOOK) } catch { stuck = true } }
            // Chrome asks about a phone number in a window of its own, and nothing can be pressed behind it.
            clean = !stuck && list(after) === list(here)
          }
        }
        for (const x of errors) wrong.push(`${here.place}: ${x}`)
      } catch (x) { wrong.push(`${next.seed.at ?? next.seed.name} ${next.steps.map((s) => s.name).join(" > ")}: ${String(x).slice(0, 200)}`) }
      busy--
    }
    await context.close()
  }
  await Promise.all(Array.from({ length: workers }, work)); return { wrong: [...new Set(wrong)], screens: [...known].sort(), presses }
}
export const nothingWrong = (r, where) => assert.deepEqual(r.wrong, [], `${where}: ${r.wrong.length} wrong`)
