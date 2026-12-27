import * as React from "react"

import { SignFieldsScreen, type SignField, type Signer } from "@/components/opensal/main/sign-fields"

const NOTHING = () => undefined
const SIGNERS: Signer[] = [
  { id: "rowan", name: "Rowan Sample", short: "Rowan", role: "Patient, first", initials: "RS", hue: "blue" },
  { id: "lee", name: "Lee Sample", short: "Lee", role: "Witness, second", initials: "LS", hue: "violet" },
  { id: "dr", name: "Dr. Test", short: "Dr. Test", role: "Doctor, last", initials: "DT", hue: "green" },
]
const TEXT = [
  "Dr. Test has explained that a steroid will be put into my left knee with a thin needle, to bring down the swelling and the pain.",
  "I know that it may help for weeks or months, that it may not help, and that it can be done again.",
  "I know the risks: soreness for a day or two, a rise in blood sugar for some days, and, rarely, an infection in the joint.",
  "I could ask questions. I know the other choices, and I can change my mind at any time before it is done.",
]

export default function Example() {
  const [page, setPage] = React.useState(1), [past, setPast] = React.useState<SignField[][]>([]), [fields, setFields] = React.useState<SignField[]>([
    { id: "f1", signer: "rowan", kind: "Signature", x: 56, y: 446 }, { id: "f2", signer: "rowan", kind: "Date signed", x: 366, y: 446 },
    { id: "f3", signer: "lee", kind: "Signature", x: 56, y: 534 }, { id: "f4", signer: "lee", kind: "Date signed", x: 366, y: 534 },
  ])
  return (
    <SignFieldsScreen
      title="Knee injection consent" pages={2} page={page} onPageChange={setPage} signers={SIGNERS}
      // Wording for the picture only. Use your own approved text.
      document={<><p className="text-[13px]/4.5 text-muted-foreground">Example Clinic, Main Street</p><h2 className="mt-1 mb-4 text-[26px]/8 font-semibold tracking-[-0.5px]">Consent for a steroid injection in the left knee</h2>{TEXT.map((t) => <p key={t} className="mb-3">{t}</p>)}</>}
      fields={fields} onFieldsChange={(next) => { setPast((all) => [...all, fields]); setFields(next) }} onUndo={past.length ? () => { setFields(past[past.length - 1]); setPast((all) => all.slice(0, -1)) } : undefined}
      delivery={[{ label: "Rowan", value: "Text message" }, { label: "Lee", value: "On this device" }, { label: "Finish by", value: "4 January" }, { label: "Language", value: "English, Spanish" }]}
      onAddSigner={NOTHING} onPreview={NOTHING} onSend={NOTHING} onBack={NOTHING}
    />
  )
}
