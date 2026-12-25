"use client"

import * as React from "react"

import type { Prescription } from "../../shared/clinical"
import { formatDate } from "../../shared/dates"
import { cn } from "../lib/utils"
import { Segmented } from "../ui/segmented"
import { Table } from "../ui/table"
import { Block, BlockTitle, type BlockProps } from "./record-list"

/** Read only, on purpose. There is no way to write a prescription from here. */
function Prescriptions({ prescriptions, title = "Prescriptions", description = "Read only. Prescribing happens on the clinic’s own screen.", className, ...props }: Omit<BlockProps, "children"> & { prescriptions: Prescription[] }) {
  const [show, setShow] = React.useState<"active" | "ended">("active"), ended = show === "ended", rows = prescriptions.filter((p) => !!p.ended === ended)
  return (
    <Block aria-label={title} {...props} className={cn("gap-0 overflow-hidden p-0", className)}>
      <div className="flex flex-wrap items-center gap-4 px-6 pt-4.5 pb-3.5"><BlockTitle description={description} className="flex-1">{title}</BlockTitle><Segmented aria-label="Show" size="lg" className="[&>button]:px-4" value={show} onValueChange={setShow} options={[{ value: "active", label: "Active" }, { value: "ended", label: "Ended" }]} /></div>
      <Table density="list">
        <thead><tr><th scope="col" className="w-1/4">Medicine</th><th scope="col" className="w-[31%]">How to take it</th><th scope="col" className="w-[26%] max-md:hidden">Prescribed by</th><th scope="col" className="w-[18%]">{ended ? "Ended" : "Refills"}</th></tr></thead>
        <tbody>
          {rows.map((p) => <tr key={p.id}><th scope="row"><b className="font-semibold">{p.medicine.text}</b> <span>{p.strength}</span></th><td>{p.directions}<span className="block pb-1 text-muted-foreground md:hidden">{`${p.prescriber}, ${formatDate(p.date)}`}</span></td><td className="max-md:hidden">{`${p.prescriber}, ${formatDate(p.date)}`}</td><td>{p.ended ? formatDate(p.ended) : p.refills === undefined ? "Not known" : `${p.refills} left`}</td></tr>)}
          {!rows.length && <tr><td colSpan={4} className="text-muted-foreground">{ended ? "None have ended" : "None active"}</td></tr>}
        </tbody>
      </Table>
    </Block>
  )
}

export { Prescriptions }
