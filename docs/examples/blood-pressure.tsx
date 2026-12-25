import { BloodPressure } from "@/components/opensal/charts/blood-pressure"

export default function Example() {
  return (
    <BloodPressure
      title="Blood pressure"
      summary="Falling since August. Now 136/82, still above the 130/80 target."
      target={{ systolic: 130, diastolic: 80 }}
      spacing="even"
      readings={[
        { at: "2026-08-20T09:00", systolic: 144, diastolic: 88 },
        { at: "2026-09-24T09:00", systolic: 141, diastolic: 86 },
        { at: "2026-10-22T09:00", systolic: 138, diastolic: 84 },
        { at: "2026-11-26T09:00", systolic: 142, diastolic: 88 },
        { at: "2026-12-24T09:00", systolic: 136, diastolic: 82 },
      ]}
    />
  )
}
