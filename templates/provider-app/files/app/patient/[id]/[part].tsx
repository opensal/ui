import { Redirect, useLocalSearchParams } from "expo-router"

import { PARTS, type PartName } from "@/data/source"
import { ChartPart } from "@/features/chart"

export default function Page() { const { id, part } = useLocalSearchParams<{ id: string; part: string }>(); return Object.hasOwn(PARTS, part) ? <ChartPart id={id} part={part as PartName} /> : <Redirect href="/" /> }
