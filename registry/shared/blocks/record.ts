// The rules of the record forms, shared by the web and React Native.
import { doseProblem, sameName, type Allergy, type Coded, type Problem, type ReportedMedicine, type SaveOptions, type SaveResult, type Severity } from "../clinical"
import { useEntry, type Issues } from "./use-entry"

export type NewAllergy = Pick<Allergy, "substance" | "reaction" | "severity">
export type NewProblem = Pick<Problem, "problem" | "since">
export type NewMedicine = Pick<ReportedMedicine, "medicine" | "dose" | "frequency">
type Add<T> = (item: T, options: SaveOptions) => SaveResult | Promise<SaveResult>
const text = (v: string) => v.trim() || undefined

export function useAllergyEntry(items: Allergy[], onAdd: Add<NewAllergy>, defaultOpen?: boolean) {
  return useEntry({
    defaultOpen, empty: { substance: "", reaction: "", severity: null as Severity | null }, nameOf: (d) => d.substance.trim(),
    check: (d) => ({ substance: !d.substance.trim() ? { text: "Add what the patient reacts to" } : items.some((i) => sameName(i.substance.text, d.substance)) ? { text: "Already on this list", now: true } : undefined }),
    save: (d, options) => onAdd({ substance: { text: d.substance.trim() }, reaction: text(d.reaction), severity: d.severity ?? undefined }, options),
  })
}

export function useProblemEntry(items: Problem[], onAdd: Add<NewProblem>, defaultOpen?: boolean) {
  return useEntry({
    defaultOpen, empty: { problem: null as Coded | null, typed: "", since: "" }, nameOf: (d) => d.problem?.text ?? "",
    check: (d): Issues<{ problem: 1; since: 1 }> => ({
      problem: d.problem ? (items.some((i) => sameName(i.problem.text, d.problem?.text ?? "")) ? { text: "Already on this list", now: true } : undefined) : { text: d.typed.trim() ? "Pick one from the list, so its code is kept" : "Search, then pick a problem" },
      since: !d.since.trim() ? undefined : !/^(19|20)\d{2}$/.test(d.since.trim()) ? { text: "Write the year, like 2019" } : Number(d.since) > new Date().getFullYear() ? { text: "That year is still to come" } : undefined,
    }),
    save: (d, options) => onAdd({ problem: d.problem as Coded, since: text(d.since) }, options),
  })
}

export const HOW_OFTEN = [{ value: "Once a day", label: "Daily" }, { value: "Twice a day", label: "Twice" }, { value: "Three times a day", label: "3 times" }, { value: "As needed", label: "If needed" }]
export function useMedicineEntry(onAdd: Add<NewMedicine>, unit: string, defaultOpen?: boolean) {
  return useEntry({
    defaultOpen, empty: { medicine: "", dose: "", frequency: null as string | null }, nameOf: (d) => `${d.medicine.trim()} ${d.dose.trim()} ${unit}`,
    check: (d) => { const dose = doseProblem(d.dose); return { medicine: d.medicine.trim() ? undefined : { text: "Add the name" }, dose: dose ? { text: dose, now: !!d.dose } : undefined } },
    save: (d, options) => onAdd({ medicine: { text: d.medicine.trim() }, dose: `${d.dose.trim()} ${unit}`, frequency: d.frequency ?? undefined }, options),
  })
}
