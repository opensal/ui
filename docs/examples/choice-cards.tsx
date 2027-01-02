"use client"

import { useState } from "react"

import { Picture } from "@/components/opensal/main/parts"
import { ChoiceCards } from "@/components/opensal/patient/choice-cards"
import { FAMILY } from "@/components/opensal/shared/art/people"
import type { Choice } from "@/components/opensal/shared/patient"

const people: Choice[] = [
  { value: "me", label: "Me", hue: "amber", picture: <Picture picture={FAMILY.rowan} /> },
  { value: "child", label: "A child", hue: "teal", picture: <Picture picture={FAMILY.milo} /> },
  { value: "parent", label: "A parent", hue: "rose", picture: <Picture picture={FAMILY.june} /> },
]

export default function Example() {
  const [value, setValue] = useState<string[]>([])
  return <ChoiceCards className="max-w-110" label="Who do you look after?" choices={people} multiple value={value} onValueChange={setValue} />
}
