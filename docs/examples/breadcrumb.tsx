import { Breadcrumb } from "@/components/opensal/ui/breadcrumb"

export default function Example() {
  return <Breadcrumb items={[{ label: "Patients", href: "#/breadcrumb" }, { label: "Rowan Sample", href: "#/breadcrumb" }, { label: "Potassium" }]} />
}
