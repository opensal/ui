import { ANSWER, toothName, toothNumber, type Numbering, type TreatmentStep } from "../../shared/specialty/teeth"
import { Status } from "../clinical/status"
import { VisitCard, type VisitCardProps } from "./visit"
import { cn } from "../lib/utils"

type TreatmentPlanProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; steps: TreatmentStep[]; numbering?: Numbering }

/** What happens at which visit, and what the patient said about each one. */
function TreatmentPlan({ title = "Treatment plan", steps, numbering = "universal", className, ...props }: TreatmentPlanProps) {
  return (
    <VisitCard title={title} {...props} className={cn("pb-2", className)}>
      {!steps.length ? <p className="border-t border-border py-3 text-muted-foreground">Nothing planned yet</p> : (
        <div className="@container">
          <ul className="@[520px]:hidden">{steps.map((s) => <li key={s.id} className="flex flex-col gap-1 border-t border-border py-3"><span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><b className="font-semibold whitespace-nowrap">{s.when}</b><Status kind={ANSWER[s.answer].kind}>{ANSWER[s.answer].label}</Status></span><span>{s.treatment}</span><span className="text-muted-foreground">{s.tooth ? `Tooth ${toothNumber(s.tooth, numbering)}, ${toothName(s.tooth).toLowerCase()}` : s.area}</span></li>)}</ul>
          <table className="hidden w-full @[520px]:table border-separate border-spacing-0 tabular-nums [&_td]:h-12.75 [&_td]:px-3 @[680px]:[&_td]:px-5 [&_td]:py-1 [&_th]:px-3 @[680px]:[&_th]:px-5 [&_th]:text-left [&_tr>*]:border-t [&_tr>*]:border-border [&_tr>*:first-child]:pl-0 [&_tr>*:last-child]:pr-0">
            <thead className="text-[13px] text-muted-foreground [&_th]:h-9.25 [&_th]:font-normal"><tr><th scope="col" className="w-24 @[680px]:w-31">When</th><th scope="col" className="w-24 @[680px]:w-31">Tooth</th><th scope="col">Treatment</th><th scope="col" className="w-44.5">Status</th></tr></thead>
            <tbody>{steps.map((s) => <tr key={s.id}><th scope="row" className="h-12.75 font-semibold">{s.when}</th><td>{s.tooth ? toothNumber(s.tooth, numbering) : s.area}</td><td>{s.treatment}</td><td><Status kind={ANSWER[s.answer].kind}>{ANSWER[s.answer].label}</Status></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </VisitCard>
  )
}

export { TreatmentPlan, type TreatmentPlanProps }
