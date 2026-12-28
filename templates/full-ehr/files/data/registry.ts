import "server-only"

export type Listed = { name: string; specialty: string; state: string }
// Made-up people. The real list is public: ask the NPI Registry (npiregistry.cms.hhs.gov) here, from your server.
const LIST: Record<string, Listed> = {
  "1234567893": { name: "Test, MD", specialty: "Internal medicine", state: "New York" },
  "1987654328": { name: "Sample, MD", specialty: "Pediatrics", state: "New York" },
  "1003000126": { name: "Kim Fixture, MD", specialty: "Gynecology", state: "New York" },
}
export async function findNpi(npi: string): Promise<Listed | null> { return Object.hasOwn(LIST, npi) ? LIST[npi] : null }
