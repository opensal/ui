import { Skeleton } from "@/components/opensal/ui/skeleton"

export default function Example() {
  return (
    <div role="status" aria-label="Loading results" className="flex w-72 items-center gap-3.5">
      <Skeleton className="size-10 rounded-control-lg" />
      <div className="flex flex-1 flex-col gap-2"><Skeleton className="w-[55%]" /><Skeleton tone="soft" className="w-[85%]" /></div>
    </div>
  )
}
