"use client"

import { useState } from "react"

import { FreeTimes } from "@/components/opensal/patient/free-times"

const times = ["09:00", "09:40", "10:20", "11:00", "13:20", "14:40", "17:00"]

export default function Example() {
  const [time, setTime] = useState<string | null>(null)
  return <FreeTimes className="max-w-110" times={times} value={time} onValueChange={setTime} />
}
