"use client"

import { buttonVariants } from "@/components/opensal/ui/button"
import { Page, PageHead } from "../parts/page"

export function Coming({ title }: { title: string }) {
  return <Page><PageHead title={title} /><section className="flex flex-1 flex-col items-center justify-center gap-2 rounded-[24px] border border-dashed border-input px-6 py-16 text-center"><h2 className="text-lg/6 font-semibold">This section is not in this version yet</h2><p className="max-w-md text-muted-foreground">It comes with a later version of the template. Your app gets it with <code className="font-mono text-[13px]">npx @opensal/ui@latest update</code>.</p><a href="/" className={buttonVariants({ variant: "secondary", className: "mt-3 rounded-full px-4.5 no-underline" })}>Back to the dashboard</a></section></Page>
}
