"use client"

import { buttonVariants } from "@/components/opensal/ui/button"

export default function NotFound() {
  return <main className="flex min-h-svh flex-col items-center justify-center gap-3 bg-background px-6 text-center text-foreground"><h1 className="text-3xl/9 font-semibold tracking-[-0.7px]">There is nothing here</h1><p className="text-muted-foreground">The page may have moved, or you may not be allowed to see it.</p><a href="/" className={buttonVariants({ className: "mt-2 rounded-full px-4.5 no-underline" })}>Go to the dashboard</a></main>
}
