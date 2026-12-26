import { CDC_HEIGHT_GIRLS, GrowthTrack } from "@/components/opensal/specialty/growth-track"

export default function Example() {
  return <GrowthTrack from={24} to={72} measures={[{ id: "height", label: "Height", unit: "cm", reference: CDC_HEIGHT_GIRLS, points: [{ months: 24, value: 84.6 }, { months: 36, value: 93.5 }, { months: 48, value: 101.6 }] }, { id: "weight", label: "Weight", unit: "kg", points: [{ months: 24, value: 12 }, { months: 36, value: 14.2 }, { months: 48, value: 16.2 }] }]} />
}
