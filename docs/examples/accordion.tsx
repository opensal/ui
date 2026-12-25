import { Accordion, AccordionItem } from "@/components/opensal/ui/accordion"

export default function Example() {
  return (
    <Accordion defaultValue={["why"]} className="w-full max-w-md">
      <AccordionItem value="why" title="Why is this result critical?">It is far enough outside its range that someone must act on it now.</AccordionItem>
      <AccordionItem value="who" title="Who can acknowledge it?">Any clinician with access to this chart.</AccordionItem>
    </Accordion>
  )
}
