import * as React from "react"
import { Cms1500Editor, toCms1500, type Cms1500Form } from "../../registry/web/clinical/cms-1500"
import { SAMPLE_CLAIM } from "../../registry/shared/claims/sample"

const KNOWN = { member: "SHP 009 118 0245", name: "Sample, Rowan, J", born: "1968-03-14", street: "14 Sample Street", approval: { needed: false } }
/** A claim with a digit missing in its member number. `fail` has a server that says no. */
export function Claim() {
  const [form, setForm] = React.useState<Cms1500Form>(() => ({ ...toCms1500(SAMPLE_CLAIM), "1a": "SHP009118024" })), [log, setLog] = React.useState(""), fail = new URLSearchParams(location.search).has("fail")
  return <main className="bg-background p-4"><h1 className="pb-3 text-lg font-semibold">Claim</h1><Cms1500Editor form={form} onFormChange={setForm} payer="Sample Health PPO" payerAddress="PO Box 1000, Exampletown, NY 10001" payerId="SAMPLE1" doctor="Dana Test" known={KNOWN} back={{ why: "The member number has a digit missing.", have: "The card photo shows 10 digits. The claim has 9." }} onSave={() => setLog("saved")} onSend={(claim) => { if (fail) throw new Error("no"); setLog(JSON.stringify(claim)) }} /><output data-testid="log" className="block break-all">{log}</output></main>
}
