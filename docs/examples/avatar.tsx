import { Avatar } from "@/components/opensal/ui/avatar"

export default function Example() {
  return (
    <div className="flex items-center gap-3">
      <Avatar name="Rowan Sample" size="lg" tone="accent" />
      <Avatar name="Dr. Test Clinician" />
      <Avatar />
    </div>
  )
}
