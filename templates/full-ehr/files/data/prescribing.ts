import "server-only"

export type Pharmacy = { name: string; address: string; hours: string; phone: string }
/** One prescription, ready to go. */
export type Prescription = { patient: { id: string; name: string; born: string; sex: string; address: string }; medicine: string; how: string; count: string; refills: string; words: string; generic: boolean; pharmacy: string; diagnosis: string }
export type Prescriber = { id: string; name: string; npi: string }

/**
 * The connection to an electronic prescribing service. Write one of these for your own service, and return it from data/connections.ts.
 * Nothing else in the app knows which service it is.
 */
export interface Prescribing {
  name: string
  /** True for a service that sends nothing to a real pharmacy. The app says so on the screen. */
  test: boolean
  pharmacies(words: string): Promise<Pharmacy[]>
  /** Give it the same key again and it must not send twice. Throw when it was not taken, and for a controlled medicine your service may not send. */
  send(key: string, what: Prescription, by: Prescriber): Promise<{ reference: string }>
  /** Tells the pharmacy to stop filling a medicine. */
  cancel(key: string, what: { patient: string; medicine: string; pharmacy: string; why: string }, by: Prescriber): Promise<void>
}

const PLACES: Pharmacy[] = [
  { name: "Example Pharmacy, Main Street", address: "40 Main Street", hours: "8 AM to 9 PM", phone: "555-0190" },
  { name: "Sample Drugs, 2nd Avenue", address: "212 2nd Avenue", hours: "9 AM to 8 PM", phone: "555-0191" },
  { name: "Example Mail Order", address: "Sent to their home", hours: "Any time", phone: "555-0192" },
]
const place = globalThis as typeof globalThis & { samplePrescriptions?: Map<string, string> }
/** Behaves like a service, and sends nothing to anybody. */
export const testPrescribing: Prescribing = {
  name: "Test pharmacy network", test: true,
  async pharmacies(words) { const w = words.trim().toLowerCase(); return PLACES.filter((p) => `${p.name} ${p.address}`.toLowerCase().includes(w)) },
  async send(key, what) {
    if (!what.medicine || !what.how || !what.count || !what.pharmacy) throw new Error("Something is missing")
    const sent = (place.samplePrescriptions ??= new Map()), old = sent.get(key), reference = old ?? `TEST-${String(sent.size + 1).padStart(4, "0")}`
    sent.set(key, reference)
    return { reference }
  },
  async cancel() {},
}
