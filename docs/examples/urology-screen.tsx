import { UrologyScreen } from "@/components/opensal/screens/urology"
import { PlusIcon } from "@/components/opensal/shared/icons"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"

/** The flow each second, in mL a second. */
const FLOW = [0, 1.4, 2.7, 4, 5.2, 6.4, 7.4, 8.4, 9.2, 9.9, 10.5, 10.9, 11.1, 11.2, 11.1, 11.1, 11.1, 10.9, 10.5, 10.1, 10, 10.1, 10, 9.8, 9.2, 8.5, 7.9, 7.4, 7.1, 6.9, 6.6, 6.1, 5.4, 4.6, 3.8, 3.2, 2.8, 2.6, 2.3, 1.7, 1, 0.2, 0]

export default function Example() {
  return (
    <UrologyScreen
      name="Ben Placeholder"
      details={<>Male, 67 years, born 22 May 1959. Record <span className="font-mono whitespace-nowrap">DEMO-0131</span>. Follow-up today at 2:15 PM</>}
      actions={<><Button variant="secondary"><Icon icon={PlusIcon} />Order a test</Button><Button>Write plan</Button></>}
      steps={["Check-in", "Symptoms", "Tests", "Exam", "Plan", "Note"]}
      step={2}
      facts={[{ value: "No known allergies", note: "asked today" }, { value: "Tamsulosin 0.4 mg", note: "at night" }, { value: "Aspirin 81 mg" }]}
      diary={{
        title: "Bladder diary, Sunday", description: "Day 2 of 3, filled in by the patient at home", nightLimit: 33,
        day: {
          bed: { from: "23:00", to: "06:00" },
          voids: [
            { at: "06:42", ml: 310 }, { at: "08:24", ml: 180 }, { at: "10:06", ml: 140, urge: true }, { at: "11:48", ml: 160 }, { at: "13:36", ml: 150 }, { at: "15:12", ml: 120, urge: true },
            { at: "17:00", ml: 170 }, { at: "19:06", ml: 150 }, { at: "21:36", ml: 190 }, { at: "00:48", ml: 260, urge: true }, { at: "02:54", ml: 240 }, { at: "05:12", ml: 300 },
          ],
          drinks: [{ at: "07:12", ml: 250, what: "Coffee" }, { at: "09:30", ml: 200, what: "Water" }, { at: "12:30", ml: 300, what: "Water" }, { at: "15:30", ml: 250, what: "Tea" }, { at: "18:30", ml: 330, what: "Water" }, { at: "20:36", ml: 440, what: "Beer" }],
        },
      }}
      symptoms={{
        title: "Symptom score", max: 5, bother: { value: 4, max: 6 },
        bands: [{ from: 0, name: "Mild" }, { from: 8, name: "Moderate" }, { from: 20, name: "Severe" }],
        questions: ["Not empty after going", "Going again within 2 hours", "Stopping and starting", "Hard to hold on", "Weak stream", "Pushing to start", "Up at night"].map((label) => ({ id: label, label })),
        answers: [2, 3, 2, 3, 3, 1, 3],
        before: { when: "July", answers: [3, 4, 2, 3, 4, 2, 4] },
      }}
      flow={{ points: FLOW.map((v, t) => [t, v]), limit: 15, passed: 248, leftAfter: 96 }}
      result={{ title: "PSA", unit: "ng/mL", range: { high: 4 }, since: "a year", onAcknowledge: () => undefined, points: [{ when: "2022", value: 2.1 }, { when: "2023", value: 2.4 }, { when: "2024", value: 2.6 }, { when: "2025", value: 3.1 }, { when: "Today", value: 4.6, status: "high" }] }}
    />
  )
}
