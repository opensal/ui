import { FormPathsScreen } from "@/components/opensal/main/form-paths"
import { BellIcon, CalendarIcon, CapsuleIcon, HomeIcon, UserIcon } from "@/components/opensal/shared/icons"
import { BarsIcon, ChatIcon } from "@/components/opensal/shared/app-icons"
import { SignatureIcon } from "@/components/opensal/shared/main-icons"

const NOTHING = () => undefined

export default function Example() {
  return (
    <FormPathsScreen
      title="New patient form" saved="Saved"
      sections={[{ label: "Questions", href: "#questions" }, { label: "Paths", href: "#paths", current: true }, { label: "After it is sent", href: "#sent" }, { label: "Answers", href: "#answers" }, { label: "Settings", href: "#settings" }]}
      onUndo={NOTHING} onRedo={NOTHING} onShare={NOTHING} onPublish={NOTHING} onBack={NOTHING}
      steps={[
        { id: "why", icon: ChatIcon, question: "What brings you in?", at: [40, 320], answers: [{ id: "new", label: "A new problem", to: "where" }, { id: "check", label: "A check-up", to: "last" }, { id: "refill", label: "A refill", to: "which" }] },
        { id: "where", icon: UserIcon, question: "Where does it hurt?", at: [400, 100], answers: [{ id: "body", label: "Show on a body", to: "bad" }] },
        { id: "last", icon: CalendarIcon, question: "When was your last one?", at: [400, 330], answers: [{ id: "year", label: "This year", to: "home" }, { id: "longer", label: "Longer ago", to: "home" }] },
        { id: "which", icon: CapsuleIcon, question: "Which medicine?", at: [400, 560], answers: [{ id: "list", label: "Pick from the list", to: "sign" }] },
        { id: "bad", icon: BarsIcon, question: "How bad is it, 0 to 10?", at: [760, 100], answers: [{ id: "low", label: "0 to 6", to: "sign" }, { id: "high", label: "7 to 10", to: "nurse" }] },
        { id: "home", icon: HomeIcon, question: "Anything new at home?", at: [760, 330], answers: [{ id: "yes", label: "Yes", to: "sign" }, { id: "no", label: "No", to: "sign" }] },
        { id: "nurse", icon: BellIcon, question: "Tell the nurse now", at: [1120, 60], answers: [], next: "sign", urgent: "Pain of 7 or more shows on the nurse’s screen at once." },
        { id: "sign", icon: SignatureIcon, question: "Read and sign", at: [1120, 330], answers: [{ id: "signature", label: "Signature" }] },
      ]}
      defaultPicks={{ why: "new", where: "body", bad: "high" }} endsWith="a signature" tells="The nurse"
      onAddQuestion={NOTHING} onTry={NOTHING}
    />
  )
}
