"use client"

import { Button } from "@/components/opensal/ui/button"
import { whyRefused } from "@/lib/refused"

/** Inside the app the menu stays, so somebody who may not see a page can go on to another. */
export default function Failed({ error, reset }: { error: Error; reset: () => void }) {
  const not = whyRefused(error) === "NOT_ALLOWED"
  return <main role="alert" className="flex min-h-[70svh] flex-col items-center justify-center gap-3 px-6 text-center text-foreground"><h1 className="text-3xl/9 font-semibold tracking-[-0.7px]">{not ? "This isn’t part of your job here" : "This page could not be opened"}</h1><p className="text-muted-foreground">{not ? "Ask the owner of your clinic if you need it." : "Nothing was changed. Try again, or tell the person who runs your system."}</p>{!not && <Button onClick={reset} className="mt-2">Try again</Button>}</main>
}
