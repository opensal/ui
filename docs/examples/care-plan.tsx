import { CarePlan } from "@/components/opensal/blocks/care-plan"

export default function Example() {
  return (
    <CarePlan
      className="w-full"
      people={["Dr. Test", "Nurse Demo"]}
      problems={[{ id: "bp", name: "High blood pressure", aim: "Aim: below 130/80", tasks: [{ id: "t1", text: "Repeat potassium test", owner: "Dr. Test", due: "Today" }, { id: "t2", text: "Ask about ibuprofen use", due: "By 28 Dec" }] }]}
      onDone={() => undefined}
      onOwner={() => undefined}
    />
  )
}
