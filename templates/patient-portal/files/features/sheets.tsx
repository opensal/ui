import * as React from "react"
import { View } from "react-native"

import { CameraIcon, HeartPulseIcon, MapIcon, UserCircleIcon } from "@/components/opensal/shared/app-icons"
import { AlertCircleIcon, CalendarIcon, CopyIcon, FileIcon, LockIcon, MessageIcon, PhoneIcon, UsersIcon } from "@/components/opensal/shared/icons"
import { ImageAddIcon } from "@/components/opensal/shared/main-icons"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC } from "@/data"
import { useApp } from "@/lib/app"
import { addToCalendar } from "@/lib/calendar"
import { CALENDARS, type Entry } from "@/lib/calendar-entry"
import { go } from "@/lib/go"
import { savePaper } from "@/lib/paper"
import type { Paper } from "@/lib/paper-page"
import { call, copy, openMaps } from "@/lib/phone"
import { type From, pickFile } from "@/lib/pick-file"
import { Ask, List, Over, Press, Row, Wrong } from "./parts"

type SheetProps = { open: boolean; onClose: () => void }
/** When to call for help instead of writing. */
export const Urgent = ({ open, onClose }: SheetProps) => (
  <Over open={open} onClose={onClose} title="Is it an emergency?" footer={<><Press tone="plain" onPress={onClose}>Go back</Press><Press tone="bad" icon={PhoneIcon} onPress={() => call(CLINIC.emergency)}>{`Call ${CLINIC.emergency}`}</Press></>}>
    <Text>{`Call ${CLINIC.emergency} now for:`}</Text>
    <List><Row icon={HeartPulseIcon} hue="rose" title="Chest pain or trouble breathing" /><Row icon={AlertCircleIcon} hue="rose" title="Heavy bleeding, or passing out" /><Row icon={UserCircleIcon} hue="rose" title="A drooping face, a weak arm or unclear speech" /><Row icon={MessageIcon} hue="rose" title="Thoughts of ending your life" detail={`You can also call or text ${CLINIC.crisis}`} onPress={() => call(CLINIC.crisis)} /></List>
  </Over>
)
export const CallClinic = ({ open, onClose }: SheetProps) => <Over open={open} onClose={onClose} title="Call the clinic" footer={<><Press tone="plain" icon={CopyIcon} onPress={() => { onClose(); return copy(CLINIC.phone, "Number copied") }}>Copy number</Press><Press icon={PhoneIcon} onPress={() => call(CLINIC.phone)}>Call</Press></>}><View><Text className="text-3xl/9 font-semibold">{CLINIC.phone}</Text><Text className="text-muted-foreground">{CLINIC.hours}</Text></View></Over>
export const ToCalendar = ({ open, onClose, entry }: SheetProps & { entry: Entry }) => <Over open={open} onClose={onClose} title="Add to my calendar"><List>{CALENDARS.map((c) => <Row key={c.id} icon={CalendarIcon} title={c.name} onPress={() => { onClose(); return addToCalendar(c.id, entry) }} />)}</List><Text className="text-sm/5 text-muted-foreground">The entry says “Appointment”. It never says the doctor or the reason.</Text></Over>
export const InMaps = ({ open, onClose, address }: SheetProps & { address: string }) => <Over open={open} onClose={onClose} title="Open in maps"><List><Row icon={MapIcon} hue="green" title="Apple Maps" onPress={() => { onClose(); return openMaps("apple", address) }} /><Row icon={MapIcon} hue="green" title="Google Maps" onPress={() => { onClose(); return openMaps("google", address) }} /></List></Over>
/** Their own questions for the doctor. Nobody else sees them. */
export function Jot({ open, onClose }: SheetProps) {
  const { jot, setJot } = useApp(), [text, setText] = React.useState(jot)
  return <Over open={open} onClose={onClose} title="Your questions" footer={<Press onPress={() => { setJot(text.trim()); onClose(); toast.success("Saved, only for you") }}>Save</Press>}><Ask long label="Only you see these" value={text} onChange={setText} placeholder="What do I want to ask?" /></Over>
}
/** A photo or a file for the clinic. */
export function Attach({ open, onClose, onFile }: SheetProps & { onFile: (name: string) => unknown }) {
  const [wrong, setWrong] = React.useState<string | null>(null), pick = (from: From) => async () => { const r = await pickFile(from); if (r === "refused") return setWrong(from === "camera" ? "The camera is off for this app. Choose a photo or a file instead." : "Nothing opened. Try another way."); if (r === "closed") return; setWrong(null); onClose(); return onFile(r.name) }
  return <Over open={open} onClose={() => { setWrong(null); onClose() }} title="Add a photo or file"><List><Row icon={CameraIcon} hue="violet" title="Take a photo" onPress={pick("camera")} /><Row icon={ImageAddIcon} hue="violet" title="Choose a photo" onPress={pick("photos")} /><Row icon={FileIcon} hue="violet" title="Choose a file" onPress={pick("files")} /></List><Text className="text-sm/5 text-muted-foreground">Up to 20 MB. Only your care team can open it.</Text><Wrong>{wrong}</Wrong></Over>
}
/** Ways to give something from the record to somebody. The link and the sending are your server's work. */
export function SharePaper({ open, onClose, paper }: SheetProps & { paper: Paper }) {
  const then = (what: () => unknown) => () => { onClose(); return what() }, { setLetter } = useApp()
  return <Over open={open} onClose={onClose} title="Share"><List><Row icon={UsersIcon} hue="violet" title="Another doctor" detail="Tell us who, and we send it safely" onPress={then(() => { setLetter({ to: "desk", text: `Please send “${paper.title}” to this doctor: ` }); go("/new-message") })} /><Row icon={FileIcon} title="Save as a file" detail="To print, or to send yourself" onPress={then(() => savePaper(paper))} /><Row icon={LockIcon} hue="green" title="A whole copy of my record" detail="For another app or clinic" onPress={then(() => go("/you/copy"))} /></List></Over>
}
/** The whole text of a form. */
export const FullText = ({ open, onClose }: SheetProps) => <Over open={open} onClose={onClose} title="The full text" footer={<Press onPress={onClose}>Close</Press>}><Text>{`This form is between you and ${CLINIC.name}.`}</Text><Text>You can ask questions before you sign. You can take it back at any time. What was done before then still stands.</Text><Text>You get a copy in Documents.</Text></Over>
