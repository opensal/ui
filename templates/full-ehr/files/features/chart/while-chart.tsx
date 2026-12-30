"use client"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

/** Shows a chart opened over a page only while the address is a chart's. Next.js keeps what was in the slot when somebody goes on to another page, and this is what closes it. */
export function WhileChart({ children }: { children: ReactNode }) { return /^\/patients\/[^/]+$/.test(usePathname()) ? children : null }
