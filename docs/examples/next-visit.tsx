import { NextVisit } from "@/components/opensal/staff/next-visit"
import { Picture } from "@/components/opensal/main/parts"
import { PEOPLE } from "@/components/opensal/shared/art/people"

export default function Example() {
  return <NextVisit when="Next, in 12 minutes" name="Rowan Sample" reason="Blood pressure, 20 minutes, Room 2" picture={<Picture picture={PEOPLE.rowan} />} onOpen={() => undefined} onStart={() => undefined} />
}
