"use client"

import * as React from "react"

import { Segmented } from "@/components/opensal/ui/segmented"
import { buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { CalendarIcon } from "@/components/opensal/shared/icons"
import { UserAddIcon } from "@/components/opensal/shared/main-icons"
import type { Day } from "@/data/types"
import { Page, PageHead } from "../parts/page"
import { ClinicView } from "./clinic-view"
import { DeskView } from "./desk-view"
import { DayView } from "./day-view"

const VIEWS = [{ value: "day", label: "My day" }, { value: "desk", label: "Front desk" }, { value: "clinic", label: "The clinic" }] as const
type View = (typeof VIEWS)[number]["value"]

/** The first page: your own day, the front desk, or the whole clinic. */
export function Dashboard({ day }: { day: Day }) {
  const [view, setView] = React.useState<View>("day")
  return (
    <Page>
      <PageHead title={day.greeting} detail={day.date} actions={<><a href="/patients?add" className={buttonVariants({ variant: "secondary", className: "rounded-full pr-4.5 pl-3.5 no-underline max-sm:hidden" })}><Icon icon={UserAddIcon} size={18} />Add a patient</a><a href="/calendar" aria-label="Book a visit" className={buttonVariants({ className: "rounded-full pr-4.5 pl-3.5 no-underline max-sm:size-12 max-sm:p-0" })}><Icon icon={CalendarIcon} size={18} /><span className="max-sm:hidden">Book a visit</span></a></>} />
      <div className="flex"><Segmented<View> aria-label="Whose day" value={view} onValueChange={setView} options={[...VIEWS]} size="lg" className="max-sm:w-full sm:*:px-3.75 max-sm:*:h-10.5" /></div>
      {view === "day" ? <DayView day={day} /> : view === "desk" ? <DeskView day={day} /> : <ClinicView clinic={day.clinic} />}
    </Page>
  )
}
