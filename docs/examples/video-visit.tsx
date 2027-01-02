"use client"

import { useState } from "react"

import { VideoVisit } from "@/components/opensal/patient/video-visit"
import { CLINICIANS, FAMILY } from "@/components/opensal/shared/art/people"

export default function Example() {
  const [media, setMedia] = useState({ microphone: true, camera: true, captions: true })
  return <VideoVisit className="max-w-110 overflow-hidden rounded-panel" person={{ id: "ben", name: "Dr. Ben Sample", drawing: CLINICIANS.ben }} self={{ id: "me", name: "Rowan", drawing: FAMILY.rowan }} seconds={252} media={media} onMediaChange={setMedia} caption="Can you show me where it itches?" onNotes={() => undefined} onLeave={() => undefined} />
}
