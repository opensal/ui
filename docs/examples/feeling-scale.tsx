"use client"

import { useState } from "react"

import { FeelingScale } from "@/components/opensal/patient/feeling-scale"

export default function Example() {
  const [value, setValue] = useState<string | null>(null)
  return <FeelingScale className="max-w-110" label="How do you feel today?" value={value} onValueChange={setValue} />
}
