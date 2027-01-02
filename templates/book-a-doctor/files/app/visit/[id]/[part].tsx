import { Redirect, useLocalSearchParams } from "expo-router"

import { AskToSignIn } from "@/features/sign-in"
import { Page } from "@/features/parts"
import { Call, Camera, Ended, Waiting } from "@/features/video"
import { Questions, Receipt, Summary } from "@/features/visits"
import { useApp } from "@/lib/app"

const PARTS = { summary: Summary, receipt: Receipt, questions: Questions, camera: Camera, waiting: Waiting, call: Call, ended: Ended }
/** The parts of a visit: its summary, its receipt, and the way through a video visit. */
export default function VisitPart() {
  const { id, part } = useLocalSearchParams<{ id: string; part: string }>(), { signedIn } = useApp(), Part = PARTS[part as keyof typeof PARTS]
  if (!Part) return <Redirect href={{ pathname: "/visit/[id]", params: { id } }} />
  return signedIn ? <Part id={id} /> : <Page title="Visit" from="/visits"><AskToSignIn what="your visit" to={`/visit/${id}/${part}`} /></Page>
}
