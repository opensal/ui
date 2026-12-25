import { ScrollArea } from "@/components/opensal/ui/scroll-area"

export default function Example() {
  return (
    <ScrollArea aria-label="Earlier visits" className="h-38 w-72">
      {["26 Nov 2026", "22 Oct 2026", "24 Sep 2026", "20 Aug 2026", "9 Jun 2026"].map((day) => <div key={day} className="flex h-11 items-center border-b border-border px-4">{day}</div>)}
    </ScrollArea>
  )
}
