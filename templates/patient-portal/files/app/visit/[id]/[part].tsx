import { Redirect, useLocalSearchParams } from "expo-router"

import { Call, Camera, Ended, Waiting } from "@/features/video"
import { Summary } from "@/features/visits"

const PARTS = { summary: Summary, camera: Camera, waiting: Waiting, call: Call, ended: Ended }
/** The summary of a visit, and the way through a video visit. */
export default function VisitPart() {
  const { id, part } = useLocalSearchParams<{ id: string; part: string }>(), Part = PARTS[part as keyof typeof PARTS]
  return Part ? <Part id={id} /> : <Redirect href={{ pathname: "/visit/[id]", params: { id } }} />
}
