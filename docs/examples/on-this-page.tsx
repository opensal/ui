import { OnThisPage } from "@/components/opensal/site/on-this-page"

const HEADINGS = [{ id: "before", text: "Before the visit" }, { id: "during", text: "During the visit" }, { id: "vitals", text: "Vitals", small: true }, { id: "after", text: "After the visit" }]

export default function Example() {
  return <div className="grid w-full max-w-xl gap-8 sm:grid-cols-2"><OnThisPage headings={HEADINGS} /><OnThisPage compact headings={HEADINGS} /></div>
}
