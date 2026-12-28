"use client"

import { Button } from "@/components/opensal/ui/button"

export default function Failed({ reset }: { error: Error; reset: () => void }) {
  return <main role="alert" className="flex min-h-svh flex-col items-center justify-center gap-3 bg-background px-6 text-center text-foreground"><h1 className="text-3xl/9 font-semibold tracking-[-0.7px]">This page could not be opened</h1><p className="text-muted-foreground">Nothing was changed. Try again, or tell the person who runs your system.</p><Button onClick={reset} className="mt-2">Try again</Button></main>
}
