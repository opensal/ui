import { HeartPulseIcon, SparklesIcon } from "@/components/opensal/shared/app-icons"
import { CalendarIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { OpeningCards } from "@/components/opensal/site/opening-cards"
import { Icon } from "@/components/opensal/ui/icon"

const picture = (icon: typeof CalendarIcon, tone: string) => <div className={`p-8 ${tone}`}><Icon icon={icon} size={96} /></div>

export default function Example() {
  return (
    <OpeningCards className="w-full" cards={[
      { id: "results", title: "Results", detail: "Every test against its range, newest first.", link: { label: "See results", href: "#results" }, tone: "rose", picture: picture(TestTubeIcon, "text-rose-foreground") },
      { id: "visits", title: "Visits", detail: "Book one, or change it.", tone: "blue", picture: picture(CalendarIcon, "text-blue-foreground") },
      { id: "health", title: "Health", detail: "Steps, sleep and heart in one place.", tone: "green", picture: picture(HeartPulseIcon, "text-green-foreground") },
      { id: "help", title: "Help", detail: "An agent can help. A person decides.", tone: "violet", picture: picture(SparklesIcon, "text-violet-foreground") },
    ]} />
  )
}
