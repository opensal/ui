import { IntroPage } from "@/components/opensal/patient/intro-page"
import { WELCOME } from "@/components/opensal/shared/art/clinic"

export default function Example() {
  return <IntroPage className="rounded-panel border border-border" picture={WELCOME} step={{ at: 1, of: 5 }} title="A doctor, without the wait" next="Get started" onNext={() => undefined} onSkip={() => undefined}>Find somebody near you, and book in a minute.</IntroPage>
}
