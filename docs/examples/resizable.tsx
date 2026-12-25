import { Resizable } from "@/components/opensal/ui/resizable"

export default function Example() {
  return <Resizable label="Resize the results list" className="h-60 w-full max-w-lg" start={<p className="p-4">Results</p>} end={<p className="p-4">Potassium 6.2 mmol/L</p>} />
}
