import type { Metadata, Viewport } from "next"
import { headers } from "next/headers"

import { Toaster } from "@/components/opensal/ui/toast"
import "./globals.css"

export const metadata: Metadata = { title: { default: "Example Clinic", template: "%s, Example Clinic" }, robots: { index: false, follow: false } }
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F5F6F8" }, { media: "(prefers-color-scheme: dark)", color: "#151515" }] }

/** Follows the light or dark of the computer, before anything is drawn. */
const LOOK = `(()=>{const m=matchMedia("(prefers-color-scheme: dark)"),f=()=>document.documentElement.classList.toggle("dark",m.matches);f();m.addEventListener("change",f)})()`

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: LOOK }} /></head>
      <body>{children}<Toaster className="max-sm:top-[max(12px,env(safe-area-inset-top))] max-sm:bottom-auto sm:right-auto sm:bottom-7 sm:left-1/2 sm:w-auto sm:max-w-93 sm:-translate-x-1/2" /></body>
    </html>
  )
}
