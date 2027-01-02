import { Picture } from "@/components/opensal/main/parts"
import { GoalWalk } from "@/components/opensal/patient/goal-walk"
import { PEOPLE } from "@/components/opensal/shared/art/people"

export default function Example() {
  return <GoalWalk goal="Walk 20 minutes, 5 days a week" done={3} of={5} unit="done this week" face={<Picture picture={PEOPLE.rowan} />} />
}
