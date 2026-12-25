import { Button } from "@/components/opensal/ui/button"
import { Field, FieldLabel, Input } from "@/components/opensal/ui/field"
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/opensal/ui/sheet"

export default function Example() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="secondary" />}>Record allergy</SheetTrigger>
      <SheetContent title="Record allergy" footer={<SheetClose render={<Button />}>Send for review</SheetClose>}>
        <Field name="allergen"><FieldLabel>Allergic to</FieldLabel><Input placeholder="Medicine, food or other" /></Field>
        <Field name="reaction"><FieldLabel>Reaction</FieldLabel><Input placeholder="For example, hives" /></Field>
      </SheetContent>
    </Sheet>
  )
}
