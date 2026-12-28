import type * as React from "react"

import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE, person } from "@/components/opensal/shared/art/people"
import { Logo } from "./logo"

const DOCTOR = person({ skin: "skin1", hair: "hairBrown", clothes: "primaryForeground", shirt: "primary" })

/** A page before the app: words and faces on a blue ground, and a short form beside them. */
export function SplitScreen({ brand, line, detail, faces = ["maya", "finn"], children }: { brand: string; line: string; detail?: string; faces?: (keyof typeof PEOPLE)[]; children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-stretch bg-background text-sm text-foreground sm:flex-row">
      <div className="flex flex-col rounded-b-[32px] bg-primary px-6 pt-[max(24px,env(safe-area-inset-top))] pb-6 text-primary-foreground sm:sticky sm:top-0 sm:h-svh sm:w-[44%] sm:shrink-0 sm:overflow-hidden sm:rounded-none sm:px-8 sm:pt-9 sm:pb-0 lg:w-[52%] lg:px-12 lg:pt-11">
        <span className="flex items-center gap-3 text-lg font-semibold"><Logo size={40} onColor />{brand}</span>
        <p className="mt-auto hidden text-4xl/10.5 font-semibold tracking-[-1.6px] sm:block lg:text-[46px]/13">{line}</p>
        {detail && <p className="hidden max-w-115 pt-3 text-lg/6.5 sm:block">{detail}</p>}
        <div aria-hidden="true" className="mt-6.5 hidden shrink-0 items-end sm:flex"><Picture picture={DOCTOR} width={230} height={249} /><Picture picture={PEOPLE[faces[0]]} width={230} height={249} className="-ml-5.5 hidden lg:block" /><Picture picture={PEOPLE[faces[1]]} width={230} height={249} className="-ml-5.5 hidden min-[1360px]:block" /></div>
      </div>
      <main className="@container/page flex flex-1 flex-col items-center justify-start px-6 py-7.5 sm:justify-center sm:p-10"><div className="flex w-full max-w-100 flex-col gap-4.5">{children}</div></main>
    </div>
  )
}
export const bigButton = "h-12 w-full"
