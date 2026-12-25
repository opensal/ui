import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// The examples import from where the components land in your own project.
export default defineConfig({
  root: "docs",
  base: "./",
  build: { outDir: "../dist/docs", emptyOutDir: true, chunkSizeWarningLimit: 1500 },
  resolve: { alias: [{ find: /^@\/components\/opensal\/shared\//, replacement: `${resolve("registry/shared")}/` }, { find: /^@\/components\/opensal\//, replacement: `${resolve("registry/web")}/` }] },
  plugins: [react(), tailwindcss()],
})
