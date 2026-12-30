import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// VITE_ONE_PAGE=1 builds the copy that lives in a single page, where addresses go after a #. opensal.dev never uses it.
const onePage = process.env.VITE_ONE_PAGE === "1"
// The examples import from where the components land in your own project.
export default defineConfig(({ isSsrBuild }) => ({
  root: "docs",
  base: onePage ? "./" : "/",
  build: isSsrBuild ? { outDir: "../dist/docs-server", emptyOutDir: true, copyPublicDir: false } : { outDir: onePage ? "../dist/docs-one-page" : "../dist/docs", emptyOutDir: true, manifest: !onePage, chunkSizeWarningLimit: 1500, ...(onePage && { assetsInlineLimit: 1e6, rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: "app.js", assetFileNames: "[name][extname]" } } }) },
  ssr: { noExternal: true },
  resolve: { alias: [{ find: /^@\/components\/opensal\/shared\//, replacement: `${resolve("registry/shared")}/` }, { find: /^@\/components\/opensal\//, replacement: `${resolve("registry/web")}/` }] },
  plugins: [react(), tailwindcss()],
}))
