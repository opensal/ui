import { Separator } from "@/components/opensal/ui/separator"

export default function Example() {
  return (
    <div className="flex h-5 items-center gap-3.5">
      <span>Female</span>
      <Separator orientation="vertical" />
      <span>58 years</span>
    </div>
  )
}
