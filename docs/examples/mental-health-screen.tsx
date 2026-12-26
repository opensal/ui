import * as React from "react"

import { MentalHealthScreen } from "@/components/opensal/screens/mental-health"
import { ClockIcon, VideoIcon } from "@/components/opensal/shared/icons"
import { GAD7, PHQ9 } from "@/components/opensal/specialty/scores"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

export default function Example() {
  const [note, setNote] = React.useState<Record<string, string>>({ said: "Slept better this week. Went back to choir on Thursday. Still worries about work on Sunday evenings.", saw: "Brighter, more eye contact. Speech at a normal pace." })
  return (
    <MentalHealthScreen
      name="Cleo Demo"
      details={<>She or her, 41 years, born 9 Mar 1985. Record <span className="font-mono whitespace-nowrap">DEMO-0077</span>. Session 6 of 12 with Dr. Test</>}
      actions={<><span className="flex items-center gap-2 px-3 tabular-nums"><Icon icon={ClockIcon} /><b className="font-semibold">24 min</b> <span className="text-muted-foreground">of 50</span></span><Button variant="secondary"><Icon icon={VideoIcon} />Join by video</Button><Button>End session</Button></>}
      steps={["Check-in", "Questionnaires", "Session", "Plan", "Note"]}
      step={2}
      facts={[{ value: "No known allergies", note: "asked 6 Oct" }, { value: "Sertraline 50 mg", note: "once a day" }, { label: "May share with", value: "Ada, sister" }]}
      scores={{ dates: ["6 Oct", "20 Oct", "3 Nov", "17 Nov", "1 Dec", "Today"], series: [{ form: PHQ9, scores: [19, 17, 16, 13, 12, 11] }, { form: GAD7, scores: [14, 14, 12, 10, 9, 8] }], medicines: [{ name: "Sertraline 50 mg", from: 1 }] }}
      answers={{ form: PHQ9, answers: [1, 2, 2, 2, 1, 1, 1, 0, 1], onRecordAsked: () => undefined }}
      note={{
        parts: [{ id: "said", label: "What they said" }, { id: "saw", label: "What you saw" }, { id: "think", label: "What you think", placeholder: "Your assessment" }, { id: "next", label: "What happens next", placeholder: "For example, what to practice before next time" }],
        values: note, onValueChange: (id, value) => setNote({ ...note, [id]: value }), saved: "Saved 2 min ago", onOpenPrivateNotes: () => undefined,
      }}
      plan={{
        read: "Last read 3 Nov", onGoThrough: () => undefined,
        parts: [
          { kind: "signs", title: "Signs it is getting harder", text: "Not answering messages, staying in all weekend" },
          { kind: "helps", title: "Things that help", text: "Walk by the river, choir, calling Ada" },
          { kind: "people", title: "People to call", text: "Ada Example, sister. Dr. Test, this clinic" },
          { kind: "urgent", title: "If it is urgent", text: "Local emergency number and crisis line" },
        ],
      }}
    />
  )
}
