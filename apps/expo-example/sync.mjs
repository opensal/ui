// Copies the components into the app, laid out the way they install.
import { cpSync, rmSync } from "node:fs"
rmSync("src", { recursive: true, force: true })
for (const folder of ["native", "shared"]) cpSync(`../../registry/${folder}`, `src/${folder}`, { recursive: true })
