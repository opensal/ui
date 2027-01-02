import { PlainResult } from "@/components/opensal/patient/plain-result"

export default function Example() {
  return <PlainResult className="max-w-110" says="A little high" date="January 8, 2027" value={142} unit="mg/dL" high={130} from={40} to={220} />
}
