import { BladderDiary } from "@/components/opensal/specialty/bladder-diary"

export default function Example() {
  return (
    <BladderDiary
      title="Bladder diary, Sunday"
      description="Filled in by the patient at home"
      nightLimit={33}
      day={{
        bed: { from: "23:00", to: "06:00" },
        voids: [{ at: "07:10", ml: 300 }, { at: "11:00", ml: 160, urge: true }, { at: "15:20", ml: 180 }, { at: "20:05", ml: 190 }, { at: "01:30", ml: 280, urge: true }, { at: "05:00", ml: 260 }],
        drinks: [{ at: "07:45", ml: 250, what: "Coffee" }, { at: "12:30", ml: 300, what: "Water" }, { at: "18:30", ml: 330, what: "Tea" }],
      }}
    />
  )
}
