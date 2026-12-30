import { fail, ok, type Capabilities, type ClinicalAdapter } from "@/components/opensal/shared/data/adapter"

// Your own backend, however you reach it.
interface Row { id: string; name: string; reaction?: string }
declare const db: { patient(id: string): Promise<{ name: string; born: string } | null>; allergies(id: string): Promise<Row[]> }

/** Say what your backend can do. What you leave out shows no form. */
const can: Capabilities = { read: { allergies: true }, add: {}, withdraw: false, vitals: false, acknowledge: false, consent: false, goalsAndTasks: false, booking: false, notes: false, readAudit: "backend" }

export const yourAdapter: ClinicalAdapter = {
  capabilities: async () => ok(can),
  async patient(id) {
    const p = await db.patient(id)
    return p ? ok({ name: p.name, birthDate: p.born as `${number}-${number}-${number}` }) : fail({ kind: "not_found_or_not_permitted" })
  },
  async list(id, type) {
    if (type !== "allergies") return fail({ kind: "unsupported" })
    const rows = await db.allergies(id)
    return ok({ items: rows.map((r) => ({ id: r.id, substance: { text: r.name }, ...(r.reaction && { reaction: r.reaction }) })) as never })
  },
  add: async () => fail({ kind: "unsupported" }),
  withdraw: async () => fail({ kind: "unsupported" }),
}
