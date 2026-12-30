import { ConnectHospital } from "@/components/opensal/signin/connect-hospital"

const LOGO = (size: number) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13h3.5l2.5-6 4 10 2.5-4H20" /></svg>
const PLACES = [
  { id: "city", tone: "blue" as const, name: "City Hospital", town: "Rivertown", connected: true },
  { id: "lakeside", tone: "teal" as const, name: "Lakeside Clinic", town: "Rivertown" },
  { id: "maple", tone: "amber" as const, name: "Maple Street Family Health", town: "Oakfield" },
  { id: "northfield", tone: "green" as const, name: "Northfield Children’s", town: "Northfield" },
  { id: "harbor", tone: "rose" as const, name: "Harbor Heart Center", town: "Oakfield" },
]

export default function Example() {
  return <ConnectHospital app={{ name: "Daybook", mark: LOGO }} places={PLACES} onPick={(place) => console.log(place.id)} onBack={() => {}} onLater={() => {}} onMissing={() => {}} />
}
