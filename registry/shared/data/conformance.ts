// The rules every adapter has to keep, for any test runner: for (const c of adapterChecks(...)) test(c.name, c.run)
// Run it against a sandbox with made-up patients. It adds records.
import { attempt, type AddableType, type ClinicalAdapter, type NewRecord, type RecordType, type Result } from "./adapter"

export interface AdapterUnderTest {
  /** A fresh adapter for each check. */
  make: () => ClinicalAdapter | Promise<ClinicalAdapter>
  /** A made-up patient with at least one accepted allergy or problem that has a code. */
  patientId: string
  /** A patient this adapter may not open, if you have one. */
  forbiddenPatientId?: string
  /** A second made-up patient this adapter may open. With one, the checks also try one patient's records under the other's id. */
  otherPatientId?: string
}
const SAMPLE: { [T in AddableType]: (n: string) => NewRecord<T> } = {
  allergies: (n) => ({ substance: { text: `Check allergy ${n}`, codings: [{ system: "http://example.org/codes", code: `C${n}` }] }, reaction: "Hives", severity: "mild" }),
  problems: (n) => ({ problem: { text: `Check problem ${n}`, codings: [{ system: "http://hl7.org/fhir/sid/icd-10-cm", code: "Z00.0" }] }, since: "2020" }),
  reportedMedicines: (n) => ({ medicine: { text: `Check medicine ${n}` }, dose: "5 mg", frequency: "Every day" }),
  immunizations: (n) => ({ vaccine: { text: `Check vaccine ${n}`, codings: [{ system: "http://hl7.org/fhir/sid/cvx", code: "140" }] }, status: "given", date: "2026-01-05", lot: "CHECK1", arm: "left" }),
  goals: (n) => ({ text: `Check goal ${n}`, detail: "A number", due: "June 2027" }),
}
const TYPES = Object.keys(SAMPLE) as AddableType[], ALL: RecordType[] = ["allergies", "problems", "reportedMedicines", "prescriptions", "immunizations", "labs", "goals", "care", "consents", "visits", "notes"]
function must(condition: unknown, words: string): asserts condition { if (!condition) throw new Error(words) }
const value = <T,>(r: Result<T>, doing: string): T => { must(r.ok, `${doing} failed${r.ok ? "" : `: ${r.error.kind}`}`); return r.value }
const refused = (r: Result<unknown>) => (r.ok ? "nothing" : r.error.kind)

export function adapterChecks({ make, patientId, forbiddenPatientId, otherPatientId }: AdapterUnderTest): { name: string; run: () => Promise<void> }[] {
  let count = 0
  const unique = () => `${Date.now().toString(36)}-${++count}`
  const everything = async (a: ClinicalAdapter, type: RecordType) => { const items: { id: string }[] = []; let cursor: string | undefined, pages = 0; do { const page = value(await a.list(patientId, type, { cursor }), `Listing ${type}`); items.push(...page.items); cursor = page.next; must(++pages < 200, `The pages of ${type} never end`) } while (cursor); return items }
  const check = (name: string, use: (a: ClinicalAdapter, can: Awaited<ReturnType<typeof capabilities>>) => Promise<void>) => ({ name, run: async () => { const a = await make(); await use(a, await capabilities(a)) } })
  const capabilities = async (a: ClinicalAdapter) => value(await a.capabilities(), "Asking what it can do")
  return [
    check("it does what it says it can, and refuses the rest", async (a, can) => {
      for (const type of ALL) { const r = await attempt(() => a.list(patientId, type)); must(can.read[type] ? r.ok : refused(r) === "unsupported", `${type}: said ${can.read[type] ? "yes" : "no"}, answered ${refused(r)}`) }
      for (const type of TYPES) if (!can.add[type]) must(refused(await attempt(() => a.add(patientId, type, SAMPLE[type](unique()) as never, { idempotencyKey: unique() }))) === "unsupported", `${type} can be added, but it says not`)
      const parts = { vitals: ["saveVitals"], acknowledge: ["acknowledge"], consent: ["consentWording", "answerConsent", "withdrawConsent"], goalsAndTasks: ["setGoalMet", "setTask"], goalMet: ["setGoalMet"], booking: ["services", "slots", "book", "cancelVisit"], notes: ["saveNote", "sendNote", "takeBackNote"] } as const
      for (const [part, names] of Object.entries(parts)) if (can[part as keyof typeof parts]) for (const n of names) must(typeof a[n] === "function", `It says it can do ${part}, but has no ${n}`)
      must(can.readAudit !== "adapter" || a.viewed, "It says it records views, but has no viewed")
    }),
    check("a patient that doesn't exist and one you may not open get the same answer", async (a, can) => {
      const type = ALL.find((t) => can.read[t]) ?? "allergies", missing = [await a.patient("no-such-patient"), await a.list("no-such-patient", type)]
      for (const r of missing) must(refused(r) === "not_found_or_not_permitted", `A missing patient answered ${refused(r)}`)
      if (forbiddenPatientId) for (const [i, r] of [await a.patient(forbiddenPatientId), await a.list(forbiddenPatientId, type)].entries()) must(JSON.stringify(r) === JSON.stringify(missing[i]), "A patient you may not open answers in another way than one that doesn't exist")
    }),
    check("every record has its own id, and codes are kept", async (a, can) => {
      let codes = 0
      for (const type of ALL) if (can.read[type]) { const items = await everything(a, type); must(new Set(items.map((i) => i.id)).size === items.length && items.every((i) => i.id), `${type} has records without their own id`); codes += (JSON.stringify(items).match(/"system":"[^"]+","code":"[^"]+"/g) ?? []).length }
      must(codes > 0, "No record kept its code and its code system")
    }),
    ...TYPES.flatMap((type) => [
      check(`${type}: sending the same save twice makes one record`, async (a, can) => {
        if (!can.add[type]) return
        const record = SAMPLE[type](unique()) as never, options = { idempotencyKey: unique() }, before = (await everything(a, type)).length
        const first = value(await a.add(patientId, type, record, options), "Adding"), again = value(await a.add(patientId, type, record, options), "Sending it again")
        must(first.outcome === again.outcome, "The second answer is not the same as the first"); must((await everything(a, type)).length === before + (first.outcome === "queued" ? 0 : 1), "The same save was recorded more than once, or not at all")
      }),
      check(`${type}: what is sent for review shows as pending, and only then can it be taken back`, async (a, can) => {
        if (!can.add[type]) return
        const saved = value(await a.add(patientId, type, SAMPLE[type](unique()) as never, { idempotencyKey: unique() }), "Adding"), found = saved.record && (await everything(a, type)).find((r) => r.id === saved.record?.id)
        must(saved.outcome === can.add[type], `It says adding is ${can.add[type]}, and answered ${saved.outcome}`)
        if (saved.outcome !== "pending_review" || !found) return
        must((found as { review?: string }).review === "pending", "It waits for review, but the list doesn't say so")
        if (!can.withdraw) return
        value(await a.withdraw(patientId, type, found.id), "Taking it back"); must(!(await everything(a, type)).some((r) => r.id === found.id), "It was taken back but is still listed"); must(refused(await a.withdraw(patientId, type, found.id)) !== "nothing", "It was taken back twice")
      }),
    ]),
    check("an accepted record can't be taken back", async (a, can) => {
      if (!can.withdraw) return
      for (const type of ["allergies", "problems"] as const) { const accepted = can.read[type] && can.add[type] && ((await everything(a, type)) as { id: string; review?: string }[]).find((r) => r.review !== "pending"); if (accepted) { must(refused(await a.withdraw(patientId, type, accepted.id)) !== "nothing", "An accepted record was removed"); must((await everything(a, type)).some((r) => r.id === accepted.id), "An accepted record is gone") } }
    }),
    check("a time can only be booked once", async (a, can) => {
      if (!can.booking || !a.services || !a.slots || !a.book || !a.cancelVisit) return
      const service = value(await a.services(), "Listing services").services[0], slots = value(await a.slots(patientId, { serviceId: service.id, clinicianId: null }), "Listing times"), free = slots.find((s) => !s.taken)
      must(free, "There is no free time to test with"); const key = unique(), request = { serviceId: service.id, slotId: free.id }, first = value(await a.book(patientId, request, { idempotencyKey: key }), "Booking")
      must(value(await a.book(patientId, request, { idempotencyKey: key }), "Sending it again").id === first.id, "The same booking was made twice")
      const second = await a.book(patientId, request, { idempotencyKey: unique() }); must(!second.ok && second.error.kind === "conflict" && second.error.reason === "taken", "A taken time was booked again")
      value(await a.cancelVisit(patientId, first.id), "Cancelling")
    }),
    check("a record's id is refused under another patient", async (a, can) => {
      if (!otherPatientId) return
      const refuse = (r: Result<unknown>, doing: string) => must(refused(r) === "not_found_or_not_permitted", `${doing} worked with another patient's record, or said it exists: ${refused(r)}`)
      if (can.withdraw) for (const type of TYPES) if (can.add[type] === "pending_review") {
        const saved = value(await a.add(otherPatientId, type, SAMPLE[type](unique()) as never, { idempotencyKey: unique() }), "Adding")
        if (saved.record) refuse(await a.withdraw(patientId, type, saved.record.id), "Taking back")
      }
      if (can.booking && a.services && a.slots && a.book && a.cancelVisit) {
        const service = value(await a.services(), "Listing services").services[0], free = value(await a.slots(otherPatientId, { serviceId: service.id, clinicianId: null }), "Listing times").filter((s) => !s.taken)
        must(free.length > 1, "There are not enough free times to test with"); const theirs = value(await a.book(otherPatientId, { serviceId: service.id, slotId: free[0].id }, { idempotencyKey: unique() }), "Booking")
        refuse(await a.book(patientId, { serviceId: service.id, slotId: free[1].id, replaces: theirs.id }, { idempotencyKey: unique() }), "Moving a visit"); refuse(await a.cancelVisit(patientId, theirs.id), "Cancelling a visit"); value(await a.cancelVisit(otherPatientId, theirs.id), "Cancelling")
      }
      const visible = async (use: boolean, type: RecordType) => (use && can.read[type] ? value(await a.list(otherPatientId, type), `Listing ${type}`).items[0]?.id : undefined), key = () => ({ idempotencyKey: unique() })
      const lab = await visible(can.acknowledge, "labs"), consent = await visible(can.consent, "consents"), goal = await visible(can.goalsAndTasks || !!can.goalMet, "goals"), note = await visible(can.notes, "notes")
      if (a.acknowledge && lab) refuse(await a.acknowledge(patientId, lab, "Checked", key()), "Acknowledging")
      if (a.withdrawConsent && consent) refuse(await a.withdrawConsent(patientId, consent, key()), "Withdrawing consent")
      if (a.setGoalMet && goal) refuse(await a.setGoalMet(patientId, goal, true), "Marking a goal")
      if (a.saveNote && note) refuse(await a.saveNote(patientId, note, {} as never, key()), "Saving a note")
    }),
    check("a critical result can't be acknowledged without a note", async (a, can) => {
      if (!can.acknowledge || !a.acknowledge) return
      const critical = ((await everything(a, "labs")) as { id: string; acknowledged?: unknown; results: { critical?: boolean }[] }[]).find((p) => !p.acknowledged && p.results.some((r) => r.critical))
      if (critical) must(refused(await a.acknowledge(patientId, critical.id, undefined, { idempotencyKey: unique() })) === "invalid", "It was acknowledged without saying what was done")
    }),
  ]
}
