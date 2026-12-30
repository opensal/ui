import { AppAccess } from "@/components/opensal/signin/app-access"
import { ACCESS, startAddress } from "@/components/opensal/shared/sign-in"

const LOGO = (size: number) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13h3.5l2.5-6 4 10 2.5-4H20" /></svg>
const PLACE = { id: "city", name: "City Hospital", tone: "blue" as const }
const SEE = [
  { ...ACCESS.allergies, why: "So it can warn you", on: true },
  { ...ACCESS.medicines, why: "To remind you to take them", on: true },
  { ...ACCESS.labs, why: "To show how they change", on: true },
  { ...ACCESS.problems, why: "To explain your results" },
]
const ADD = [{ ...ACCESS.write, why: "New allergies and medicines" }]

export default function Example() {
  return <AppAccess app={{ name: "Daybook", mark: LOGO }} place={PLACE} see={SEE} add={ADD} canKeep changeIn="Settings" onBack={() => {}} onCancel={() => {}}
    // In your app: location.assign(startAddress(...)), which goes to the hospital's own page.
    onContinue={(choice) => console.log(startAddress(PLACE, choice, { see: SEE, add: ADD }))} />
}
