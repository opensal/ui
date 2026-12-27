import { PhoneTabs } from "@/components/opensal/main/home-frame"
import { HomeNumbersScreen, type NumbersDay, type NumbersPeriod } from "@/components/opensal/main/home-numbers"
import { CalendarIcon, DownloadIcon, HomeIcon, MessageIcon, UserIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

const NOTHING = () => undefined
const days = (all: [number, number, number][]): NumbersDay[] => all.map(([inPerson, video, missed], i) => ({ label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i], inPerson, video, missed }))
const SAME = { forms: { outOfTen: 9, note: "Filled in at home" }, results: { count: 6, note: "2 are older than 3 days", days: [5.2, 4.6, 3, 2.4, 1.4, 1.4], late: 3 } }, HOURS = [18, 34, 60, 42, 26, 30, 38, 22]
const PERIODS: NumbersPeriod[] = [
  { id: "week", label: "Last week", days: days([[16, 5, 1], [19, 4, 1], [15, 6, 2], [21, 4, 1], [13, 6, 2], [5, 2, 0]]), note: "last week, 9 more than the week before", shortNote: "9 more than before", missed: { count: 7, note: "A text the day before helps" }, wait: { minutes: 11, note: "Longest around 11 AM", hours: HOURS }, ...SAME, money: { paid: "$9,240", billed: "$11,600", card: 0.42, cash: 0.15, insurance: 0.23 }, people: [{ name: "Dr. Test", visits: 49 }, { name: "Dr. Sample", visits: 42 }, { name: "Nurse Demo", visits: 25 }] },
  { id: "month", label: "December", days: days([[72, 18, 6], [80, 20, 4], [66, 22, 8], [84, 16, 5], [58, 24, 7], [22, 6, 2]]), note: "in December", missed: { count: 32, note: "A text the day before helps" }, wait: { minutes: 14, note: "Longest around 11 AM", hours: HOURS }, ...SAME, money: { paid: "$38,400", billed: "$44,100", card: 0.46, cash: 0.17, insurance: 0.24 }, people: [{ name: "Dr. Test", visits: 201 }, { name: "Dr. Sample", visits: 174 }, { name: "Nurse Demo", visits: 113 }] },
]

export default function Example() {
  return (
    <HomeNumbersScreen
      date="Monday 28 December" title="How the clinic is doing" detail="Example Clinic, Main Street" phoneTitle="How we are doing"
      actions={<Button variant="secondary"><Icon icon={DownloadIcon} size={20} />Download</Button>}
      tabs={<PhoneTabs items={[{ label: "Home", icon: HomeIcon, href: "#home", current: true }, { label: "Visits", icon: CalendarIcon, href: "#visits" }, { label: "Messages", icon: MessageIcon, href: "#messages" }, { label: "Me", icon: UserIcon, href: "#me" }]} />}
      periods={PERIODS} unpaidHref="#billing"
      advice={{ title: "Wednesday and Friday lose the most visits.", text: "Four of the seven people who did not come had no phone number on file.", action: "See the four", onAction: NOTHING }}
    />
  )
}
