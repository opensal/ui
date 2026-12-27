import { SignPaperScreen } from "@/components/opensal/main/sign-paper"

const NOTHING = () => undefined

export default function Example() {
  return (
    <SignPaperScreen title="Knee injection consent" detail="Page 1 of 2" signer="Rowan Sample" onBack={NOTHING} onLanguage={NOTHING} onFinish={NOTHING}>
      {/* Wording for the picture only. Use your own approved text. */}
      <h2 className="mb-2.5 text-[21px]/6.75 font-semibold tracking-[-0.4px]">Consent for a steroid injection in the left knee</h2>
      <p className="mb-3 text-[15px]/6">A steroid will be put into my left knee with a thin needle, to bring down the swelling and the pain.</p>
      <p className="mb-3 text-[15px]/6">The risks are soreness for a day or two, a rise in blood sugar for some days and, rarely, an infection in the joint.</p>
      <p className="mb-3 text-[15px]/6">I can change my mind at any time before it is done.</p>
    </SignPaperScreen>
  )
}
