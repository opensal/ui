// Loaded only after somebody said yes. Everything it runs comes from this site: the address below only takes what was counted.
import posthog from "posthog-js/dist/module.no-external"
import "posthog-js/dist/posthog-recorder"
import { DAYS } from "./visits"

/** It can only add visits to one project. It reads nothing, so it may be public. */
const PROJECT = "phc_CJESR36Lb3DC2iGqTpqqfZY5BCxykuLauwrgjArjHZTZ", OURS = /(^|_)ph_|^__ph/
/** Where a page can say typed words back, such as a name under a signature. */
const PRIVATE = "[data-private], [role=dialog], [role=alertdialog]"
/** From the first key on, such a part is an empty box in a recording. This runs before the page can draw the letter. */
const hide = () => { document.querySelectorAll(PRIVATE).forEach((e) => { e.setAttribute("data-typed", "") }) }
/** The last word on what leaves. The tool's own mark for a no is taken away with everything else it kept. */
let started = false, on = false
export function start() {
  on = true
  if (started) { posthog.set_config({ disable_persistence: false }); posthog.opt_in_capturing(); posthog.startSessionRecording(); return }
  started = true; for (const what of ["beforeinput", "input", "compositionstart", "paste", "drop"]) document.addEventListener(what, hide, true)
  posthog.init(PROJECT, {
    api_host: "https://eu.i.posthog.com", ui_host: "https://eu.posthog.com",
    before_send: (e) => (on ? e : null),
    // Pages and clicks. Nobody has an account here, so nobody gets a profile.
    capture_pageview: "history_change", capture_pageleave: true, autocapture: { css_selector_ignorelist: [".ph-no-autocapture", "[data-private]", "[role=dialog]", "[role=alertdialog]"] }, person_profiles: "identified_only",
    // Recordings hide whatever is typed and wherever the page repeats it, leave out a page inside the page, and leave out the console and the network.
    session_recording: { maskAllInputs: true, maskTextSelector: PRIVATE, blockSelector: "iframe, [data-typed]", recordHeaders: false, recordBody: false }, enable_recording_console_log: false, capture_performance: false,
    persistence: "localStorage+cookie", cookie_expiration: DAYS, cross_subdomain_cookie: false, secure_cookie: true,
    disable_external_dependency_loading: true, disable_surveys: true, advanced_disable_feature_flags: true, capture_exceptions: false, capture_heatmaps: false, capture_dead_clicks: false,
  })
}
/** Stops, and takes away what it kept on this device. */
export function stop() {
  on = false
  posthog.stopSessionRecording(); posthog.opt_out_capturing(); posthog.set_config({ disable_persistence: true })
  for (const c of document.cookie.split("; ")) { const name = c.split("=")[0]; if (OURS.test(name)) document.cookie = `${name}=; path=/; max-age=0` }
  for (const s of [localStorage, sessionStorage]) for (const k of Object.keys(s)) if (OURS.test(k)) s.removeItem(k)
}
