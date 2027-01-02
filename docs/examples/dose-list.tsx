"use client"

import { useState } from "react"

import { DoseList } from "@/components/opensal/patient/dose-list"
import type { Dose } from "@/components/opensal/shared/patient"

const morning: Dose[] = [
  { id: "1", name: "Metformin 500 mg", detail: "1 tablet, with food", taken: true },
  { id: "2", name: "Lisinopril 10 mg", detail: "1 capsule", form: "capsule", taken: false },
]

export default function Example() {
  const [doses, setDoses] = useState(morning)
  return <DoseList className="max-w-110" title="This morning" doses={doses} onTaken={(id, taken) => setDoses((all) => all.map((d) => (d.id === id ? { ...d, taken } : d)))} />
}
