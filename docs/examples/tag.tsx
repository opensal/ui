import { Tag } from "@/components/opensal/clinical/tag"

export default function Example() {
  return <div className="flex flex-wrap justify-center gap-2"><Tag>New patient</Tag><Tag tone="neutral">Room 2</Tag><Tag onRemove={() => {}}>Dr. Test</Tag></div>
}
