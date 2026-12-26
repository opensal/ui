import { Ultrasound, WombMap } from "@/components/opensal/specialty/ultrasound"

export default function Example() {
  return <Ultrasound measuredBy="Dr. Sample, 10:20 AM" picture={<WombMap where="One small fibroid in the wall on her right side" fibroids={[{ x: 104, y: 112, r: 12, label: [80, 128] }]} lining={[150, 96]} />} findings={[{ id: "1", number: 1, name: "Fibroid, 1.6 cm", detail: "In the wall" }, { id: "2", number: 2, name: "Lining, 7 mm" }, { id: "3", name: "Both ovaries", detail: "Nothing unusual seen" }]} />
}
