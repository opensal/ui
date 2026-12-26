// Every clinical phone screen, in light and dark and in its main states, has to match the design's phone boards.
// It runs in a browser through React Native Web. .github/workflows/phones.yml runs the same screens on real phone systems.
//   cd apps/expo-example && npm ci && npm run sync && npx expo export --platform web --output-dir dist-web
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { after, before, test } from "node:test"
import { openApp } from "./phone-app.mjs"

const json = (f) => JSON.parse(readFileSync(`tests/design/${f}.json`, "utf8")), CANVAS = json("canvas-phone-blocks"), RESULT = json("canvas-phone"), MEASURE = readFileSync("tests/design/measure.js", "utf8").replace("export function", "function")
for (const mode of ["light", "dark"]) CANVAS[mode].result = RESULT[mode]
let app
before(async () => { app = await openApp() })
after(() => app?.close())

const tap = (name, at = 0) => (p) => p.getByRole("button", { name, exact: true }).nth(at).click(), pick = (name) => (p) => p.getByRole("radio", { name, exact: true }).click(), type = (label, text) => (p) => p.getByLabel(label, { exact: true }).fill(text), measured = (label, text) => (p) => p.getByRole("textbox", { name: label, exact: true }).fill(text), next = tap("Next")
const read = async (p) => { await p.getByLabel("Consent wording").evaluate((e) => { e.scrollTop = 99999 }); await p.getByRole("radio", { name: "I agree" }).and(p.locator(":not([aria-disabled=true])")).waitFor() }
/** Named "<screen>, <state>", the same as in the design file. */
const STEPS = {
  "list, pending": [(p) => p.getByRole("tab", { name: "Pending" }).click()],
  "problems, adding": [tap("Add a problem"), tap("Send for review")],
  "problems, searching": [tap("Add a problem"), type("Problem", "as")],
  "problems, sent": [tap("Add a problem"), type("Problem", "as"), tap("Asthma, J45.909"), tap("Send for review")],
  "meds, adding": [tap("Add a medicine")],
  "meds, wrong dose": [tap("Add a medicine"), type("Dose, mg", ".5"), tap("Send for review")],
  "meds, sent": [tap("Add a medicine"), type("Medicine", "Aspirin"), type("Dose, mg", "81"), tap("Send for review")],
  "book, chosen": [tap("10:30 AM")],
  "note, not checked": [tap("Add to note"), tap("Send to sign")],
  "note, sent": [(p) => p.getByRole("combobox").click(), (p) => p.getByRole("radio", { name: "Dr. Test" }).click(), tap("Send to sign")],
  "intake, you": [tap("Back")],
  "intake, medicines": [pick("No"), next, pick("Yes")],
  "intake, check": [pick("No"), next, pick("Yes"), next],
  "intake, sent": [pick("No"), next, pick("Yes"), next, tap("Send to clinic")],
  "vitals, critical": [measured("Oxygen", "85"), tap("Save vitals")],
  "vitals, wrong": [measured("Pulse", "740"), tap("Save vitals")],
  "vitals, saved": [tap("Save vitals")],
  "goals, adding": [tap("Add goal"), tap("Add goal")],
  "mental, answered": [pick("Several days")],
  "internal, answered": [pick("I miss some doses")],
  "urology, more": [tap("25 mL more"), pick("Leaked")],
  "gynecology, light day": [pick("Light"), (p) => p.getByRole("checkbox", { name: "Clots" }).click()],
  "surgery, more pain": [pick("7, Severe")],
  "consent, wrong name": [read, pick("I agree"), type("Type your full name to sign", "Rowan"), (p) => p.getByLabel("Consent wording").evaluate((e) => { e.scrollTop = 0 })],
  "consent, answered": [read, pick("I agree"), type("Type your full name to sign", "Rowan Sample"), tap("Save my answer")],
}

for (const [name] of Object.entries(CANVAS.light)) for (const mode of ["light", "dark"]) test(`${name}, ${mode}`, async () => {
  const p = await app.page(`/?screen/${name.split(",")[0]}`, { colorScheme: mode })
  try {
    for (const step of STEPS[name] ?? []) await step(p)
    await p.evaluate(() => document.activeElement?.blur()); await p.mouse.move(0, 0); await p.evaluate(() => { for (const e of document.querySelectorAll("*")) if (e.scrollTop) e.scrollTop = 0 }); await p.waitForTimeout(450)
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${name.replace(", ", "-").replaceAll(" ", "_")}-${mode}.png` })
    // Behind the allergy sheet the design shows an empty page, so only the sheet is compared.
    if (name === "allergy") await p.evaluate(() => { document.querySelector("#root").style.visibility = "hidden" })
    const page = (o) => (name === "allergy" ? o.filter((x) => !x.at || x.at[1] > 200) : o)
    const got = await p.evaluate((source) => new Function(`${source}\nreturn measure(document.body)`)(), MEASURE)
    assert.deepEqual(app.compare(page(CANVAS[mode][name]), page(got)), [])
  } finally { await p.close() }
})
