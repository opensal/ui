// Photographs the phone screens for the docs, from the example app in a browser. Run `npm run check:phone` first, to build it.
// Name some screens to photograph only those.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { openApp } from "../tests/phone-app.mjs"

const app = await openApp(), OUT = "docs/public/phones"
const MAIN = Object.values((await import("../tests/phone-main.steps.mjs")).SCREENS), ONLY = process.argv.slice(2)
const APPS = Object.keys(JSON.parse(readFileSync("tests/design/canvas-phone-apps.json", "utf8")).light).filter((n) => !n.includes(","))
mkdirSync(OUT, { recursive: true })
for (const screen of ["summary", "allergy", "problems", "meds", "book", "intake", "note", "vitals", "goals", "consent", "result", "vaccines", "care", "dental", "mental", "urology", "pediatrics", "surgery", "internal", "pregnancy", "gynecology", "patientinsurance", "providerinsurance", "providerenrollment", "cmsform", "connecthospital", "appaccess", "openchart", "sessionended", "signinform", "secondstep", "backupcodes", "newpassword", "codeinput", "lockscreen", "confirmidentity", "signinmethods", "sampledata", "scene", "visitticket", "carepath", "bodyplaces", "freetimes", "doctorcard", "plainresult", "doselist", "whopays", "feelingscale", "goalwalk", "intropage", "choicecards", "visitlist", "donebanner", "insurancecard", "trendline", "signbox", "waitingroom", "videovisit", "menulist", "daylist", "nextvisit", "inbox", "messagethread", "dictation", "schedule", "patientfinder", "patientbar", "vitaltiles", "refillrequest", "noconnection", ...APPS, ...MAIN].filter((s) => !ONLY.length || ONLY.includes(s))) for (const colorScheme of ["light", "dark"]) {
  const page = await app.page(`/?screen/${screen}`, { colorScheme, deviceScaleFactor: 2 }), png = (await page.screenshot()).toString("base64")
  // The browser turns the picture into WebP, so no other tool is needed.
  const webp = await page.evaluate(async (data) => { const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode(); const c = document.createElement("canvas"); c.width = image.width; c.height = image.height; c.getContext("2d").drawImage(image, 0, 0); return c.toDataURL("image/webp", 0.86).split(",")[1] }, png)
  writeFileSync(`${OUT}/${screen}-${colorScheme}.webp`, Buffer.from(webp, "base64")); await page.close()
}
await app.close()
