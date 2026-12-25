import { Consent } from "@/components/opensal/blocks/consent"

export default function Example() {
  return (
    <Consent
      className="w-full"
      signer="Rowan Sample"
      defaultItem="share"
      items={[{ id: "share", name: "Sharing with a specialist", status: "undecided", detail: "Not decided yet" }]}
      wordingFor={() => ({ version: "3", paragraphs: ["Sample wording. Your clinic supplies its own.", "You can change your mind at any time, in the same place you agreed."] })}
      onAnswer={() => ({ ok: true })}
      onWithdraw={() => ({ ok: true })}
    />
  )
}
