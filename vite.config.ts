import { existsSync } from "node:fs"
import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const edition = process.env.EDITION === "base" ? "base" : "sdk"
export default defineConfig({
  root: "demo",
  base: "./",
  define: { __EDITION__: JSON.stringify(edition) },
  build: { outDir: `../dist/${edition}`, emptyOutDir: true },
  // A specialty screen is its docs example, so there is one copy to keep right.
  resolve: { alias: [{ find: /^@\/components\/opensal\/shared\//, replacement: `${resolve("registry/shared")}/` }, { find: /^@\/components\/opensal\//, replacement: `${resolve("registry/web")}/` }] },
  plugins: [
    { name: "base-edition", enforce: "pre", resolveId(id) {
      const part = edition === "base" && /^@ui-sdk\/react\/([a-z-]+)$/.exec(id)?.[1]
      const file = part && resolve(`registry/web/base-ui/${part}.tsx`)
      return file && existsSync(file) ? file : null
    } },
    react(), tailwindcss(),
  ],
})
