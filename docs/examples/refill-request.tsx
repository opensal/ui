import * as React from "react"
import { RefillRequest } from "@/components/opensal/staff/refill-request"

export default function Example() {
  const [answered, setAnswered] = React.useState<string>()
  return (
    <RefillRequest
      name="Ada Example" from="Asked by Main Street Pharmacy"
      refill={{ medicine: "Metformin 500 mg", directions: "One tablet, twice a day with food", amount: "180 tablets", refills: 1, lastGiven: "October 1, for 90 days" }}
      checks={[
        { id: "allergy", label: "No allergy to it", detail: "Allergies checked today", status: "normal", word: "Fine" },
        { id: "kidneys", label: "Kidneys, eGFR 74", detail: "October 12", status: "normal" },
        { id: "seen", label: "Last seen 8 months ago", detail: "Your clinic asks for every 6", status: "high", word: "Late" },
      ]}
      answered={answered}
      onAnswer={(a) => setAnswered(a.answer === "approved" ? "Approved by Dr. Test, just now." : `Declined by Dr. Test, just now. ${a.reason}`)}
    />
  )
}
