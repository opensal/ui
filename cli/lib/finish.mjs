// Puts the answers into a new app: its name, its id for the stores, its look on a phone, and the settings it needs. Only in a folder that `create` just made.
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs"
import { setHost, TOP } from "./hosts.mjs"
import { EXTRAS } from "./questions.mjs"
import { expoFonts, hasFont } from "./typeface.mjs"
import { inside } from "./project.mjs"

const read = (root, path) => readFileSync(inside(root, path), "utf8")
/** For nobody but the person who made it. Git ignores it. */
function settings(root, lines) { const at = inside(root, ".env.local"); writeFileSync(at, lines.join("\n") + "\n", { mode: 0o600, flag: "wx" }); chmodSync(at, 0o600) }

export function finishWeb(root, { name, extras, host }) {
  const lines = [TOP, "# The name people see.", `APP_NAME="${name}"`]
  for (const id of extras) { const x = EXTRAS[id]; lines.push("", `# ${x.name}, with ${x.by.split(",")[0]}. Start with its test keys. README.md says where they come from.`, ...x.keys.map((k) => `${k}=`)) }
  settings(root, lines)
  if (host !== "later") setHost(root, host)
}
export function finishPhone(root, { name, id, server, theme, typeface }, typefaces) {
  const app = JSON.parse(read(root, "app.json")), face = typefaces.all[typeface]
  app.expo = { ...app.expo, name, slug: id.split(".").slice(1).join("-").toLowerCase().slice(0, 60), scheme: id.replace(/[^a-z0-9]/gi, "").toLowerCase(), ios: { ...app.expo.ios, bundleIdentifier: id }, android: { ...app.expo.android, package: id } }
  if (face && !hasFont(root, face.name)) app.expo.plugins = app.expo.plugins.map((p) => ([p].flat()[0] === "expo-font" ? expoFonts(typefaces, typeface) : p))
  writeFileSync(inside(root, "app.json"), JSON.stringify(app, null, 2) + "\n")
  let layout = read(root, "app/_layout.tsx"); const was = layout, start = "\nfunction App() {", web = "lib/typeface.web.ts"
  // A browser loads the typeface by itself, and colors are set in code.
  if (face) layout = layout.replace('Figtree: require("@expo-google-fonts/figtree/400Regular/Figtree_400Regular.ttf")', `${JSON.stringify(face.name)}: require("${face.native.slice(0, face.native.lastIndexOf("@"))}/400Regular/${face.name.replaceAll(" ", "")}_400Regular.ttf")`)
  if (face && existsSync(inside(root, web))) writeFileSync(inside(root, web), read(root, web).replaceAll("@expo-google-fonts/figtree", face.native.slice(0, face.native.lastIndexOf("@"))).replaceAll("Figtree_", `${face.name.replaceAll(" ", "")}_`).replace('"Figtree"', JSON.stringify(face.name)))
  if (theme !== "default" && layout.includes(start)) layout = layout.replace('import { Toaster } from "@/components/opensal/ui/toast"\n', 'import { setColorTheme } from "@/components/opensal/lib/use-theme"\nimport { Toaster } from "@/components/opensal/ui/toast"\n').replace(start, `\nsetColorTheme("${theme}")\n${start}`)
  if (layout !== was) writeFileSync(inside(root, "app/_layout.tsx"), layout)
  // Only an app that connects to the Full EHR asks for its address.
  if (!existsSync(inside(root, "data/server.ts"))) return
  const own = /^https:/.test(server)
  settings(root, [TOP, "# The address of your Full EHR, such as https://ehr.example.com. Without it the app shows made-up patients.", "# It goes into the app, where anybody can read it. So can anything else that starts with EXPO_PUBLIC_: never put a key there.", own ? `EXPO_PUBLIC_SERVER=${new URL(server).href.replace(/\/+$/, "")}` : "EXPO_PUBLIC_SERVER="])
}
