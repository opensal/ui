import * as React from "react"

import { SignTogetherScreen, type SignEvent, type SignPerson } from "@/components/opensal/main/sign-together"
import { CheckIcon, EyeIcon } from "@/components/opensal/shared/icons"
import { MailSendIcon, PadlockIcon } from "@/components/opensal/shared/main-icons"

const NOTHING = () => undefined
// Made-up signatures, as the pad gives them back.
const ROWAN = "M130 217C180 42 239 25 247 83C255 158 147 250 189 258C239 267 264 150 305 158C339 167 289 250 330 250C372 250 380 167 414 175C447 183 397 258 447 250C497 242 505 58 547 50C580 50 505 242 547 250C589 258 614 183 655 183C689 192 639 258 697 242C730 233 764 208 830 192"
const DOCTOR = "M130 167C164 58 222 58 214 142C205 233 155 250 155 200C164 142 280 125 314 183C330 225 272 242 280 200C297 158 355 167 355 208C364 242 405 183 422 167C439 158 414 233 447 233C497 225 514 83 539 67C555 75 505 225 547 233C597 233 647 192 722 183"

export default function Example() {
  const [document, setDocument] = React.useState("knee"), [people, setPeople] = React.useState<SignPerson[]>([
    { id: "rowan", name: "Rowan Sample", short: "Rowan", role: "Patient", initials: "RS", hue: "blue", signed: { when: "9:52 AM", ink: ROWAN, note: "On her phone, after a code by text" } },
    { id: "lee", name: "Lee Sample", short: "Lee", role: "Witness", initials: "LS", hue: "violet", here: "room 2" },
    { id: "dr", name: "Dr. Test", short: "Dr. Test", role: "Doctor", initials: "DT", hue: "green", me: true },
  ])
  const [events, setEvents] = React.useState<SignEvent[]>([
    { id: "4", icon: CheckIcon, hue: "green", title: "Rowan signed", short: "Rowan signed with a finger", detail: "Drawn with a finger", when: "9:52" },
    { id: "3", icon: EyeIcon, hue: "blue", title: "Rowan read all four parts", short: "She read all four parts", detail: "Spent 3 minutes, no questions", when: "9:50" },
    { id: "2", icon: PadlockIcon, hue: "violet", title: "Rowan proved who she is", short: "Code sent to her phone", detail: "Code sent to 555 0142", when: "9:46" },
    { id: "1", icon: MailSendIcon, hue: "teal", title: "Sent to Rowan and Lee", detail: "By Dr. Test, version 3", when: "9:40" },
  ])
  const sign = (id: string, ink: string, note: string | undefined, event: Omit<SignEvent, "icon" | "hue">) => { setPeople((all) => all.map((p) => (p.id === id ? { ...p, signed: { when: "just now", ink, note } } : p))); setEvents((all) => [{ icon: CheckIcon, hue: "violet", ...event }, ...all]) }
  return (
    <SignTogetherScreen
      title="Knee injection consent" document={document} onDocumentChange={(d) => setDocument(d.id)} onShowOlder={NOTHING}
      documents={[{ id: "knee", title: "Knee injection consent", who: "Rowan Sample", state: "1 of 3", progress: 0.33 }, { id: "share", title: "Share my records", who: "Maya Placeholder", state: "Not opened", progress: 0 }, { id: "pay", title: "Payment plan", who: "Finn Mockup", state: "1 of 2", progress: 0.5 }, { id: "theo", title: "Treatment for Theo", who: "His mum", state: "All signed", progress: 1 }, { id: "privacy", title: "Privacy form", who: "Iris Trial", state: "All signed", progress: 1 }]}
      people={people} events={events}
      handover={{ role: "You are the witness", text: "You saw Rowan sign for her knee injection. Sign below to say so. You do not have to agree with her choice.", action: "Sign as witness", date: "28 December 2026" }}
      onSignHere={(p, ink) => sign(p.id, ink, "On this device, ID seen by Dr. Test", { id: "5", title: "Lee signed as witness", detail: "On this device, in room 2", when: "9:56" })}
      // Ask for your own sign-in again here, before you call it signed.
      onSignMe={(p) => sign(p.id, DOCTOR, undefined, { id: "6", title: "Dr. Test signed", detail: "Signed in, with two-step sign-in", when: "9:58" })}
      paper={{ title: "Consent for a steroid injection in the left knee", text: "A steroid will be put into my left knee with a thin needle, to bring down the swelling and the pain. I know the risks and the other choices, and I can change my mind." }}
      onRemind={NOTHING} onChangePeople={NOTHING} onStop={NOTHING} onDownload={NOTHING} onOpenPaper={NOTHING} onPrint={NOTHING} onSendCopies={NOTHING} onBack={NOTHING} onMore={NOTHING}
    />
  )
}
