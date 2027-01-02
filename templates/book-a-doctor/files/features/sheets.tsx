import * as React from "react"
import { View } from "react-native"

import { HeartPulseIcon } from "@/components/opensal/shared/app-icons"
import { AlertCircleIcon, CalendarIcon, CopyIcon, MessageIcon, PhoneIcon, MailIcon, ShareIcon, UserIcon } from "@/components/opensal/shared/icons"
import { MapIcon } from "@/components/opensal/shared/app-icons"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC } from "@/data"
import { useApp } from "@/lib/app"
import { addToCalendar } from "@/lib/calendar"
import { CALENDARS, type Entry } from "@/lib/calendar-entry"
import { call, copy, email, openMaps, share } from "@/lib/phone"
import { Ask, List, Over, Pairs, Press, Row } from "./parts"

type SheetProps = { open: boolean; onClose: () => void }

/** When to call for help instead of booking. */
export const Urgent = ({ open, onClose }: SheetProps) => (
  <Over open={open} onClose={onClose} title="Is it an emergency?" footer={<><Press tone="plain" onPress={onClose}>Go back</Press><Press tone="bad" icon={PhoneIcon} onPress={() => call(CLINIC.emergency)}>{`Call ${CLINIC.emergency}`}</Press></>}>
    <Text>{`Call ${CLINIC.emergency} now for:`}</Text>
    <List><Row icon={HeartPulseIcon} hue="rose" title="Chest pain or trouble breathing" /><Row icon={AlertCircleIcon} hue="rose" title="Heavy bleeding, or passing out" /><Row icon={UserIcon} hue="rose" title="A drooping face, a weak arm or unclear speech" /><Row icon={MessageIcon} hue="rose" title="Thoughts of ending your life" detail={`You can also call or text ${CLINIC.crisis}`} onPress={() => call(CLINIC.crisis)} /></List>
  </Over>
)
export const CallClinic = ({ open, onClose }: SheetProps) => (
  <Over open={open} onClose={onClose} title="Call the clinic" footer={<><Press tone="plain" icon={CopyIcon} onPress={() => { onClose(); return copy(CLINIC.phone, "Number copied") }}>Copy number</Press><Press icon={PhoneIcon} onPress={() => call(CLINIC.phone)}>Call</Press></>}>
    <View><Text className="text-3xl/9 font-semibold">{CLINIC.phone}</Text><Text className="text-muted-foreground">Monday to Friday, 8:00 AM to 7:00 PM.</Text></View>
  </Over>
)
export const Hours = ({ open, onClose }: SheetProps) => <Over open={open} onClose={onClose} title="Opening hours"><Pairs pairs={[["Monday to Friday", "8:00 AM to 7:00 PM"], ["Saturday", "9:00 AM to 1:00 PM"], ["Sunday", "Closed"]]} /></Over>
export function ShareThis({ open, onClose, text }: SheetProps & { /** What the other person gets. Never a name or a reason. */ text: string }) {
  const then = (what: () => unknown) => () => { onClose(); what() }
  return <Over open={open} onClose={onClose} title="Share"><List><Row icon={CopyIcon} title="Copy" onPress={then(() => copy(text, "Copied"))} /><Row icon={MailIcon} hue="violet" title="Email" onPress={then(() => email("A doctor to look at", text))} /><Row icon={ShareIcon} hue="green" title="Another app" onPress={then(() => share(text))} /></List><Text className="text-sm/5 text-muted-foreground">It shows the doctor only. It never shows your name or your reason.</Text></Over>
}
export const ToCalendar = ({ open, onClose, entry }: SheetProps & { entry: Entry }) => (
  <Over open={open} onClose={onClose} title="Add to my calendar"><List>{CALENDARS.map((c) => <Row key={c.id} icon={CalendarIcon} title={c.name} onPress={() => { onClose(); return addToCalendar(c.id, entry) }} />)}</List><Text className="text-sm/5 text-muted-foreground">The entry says “Appointment”. It never says the doctor or the reason.</Text></Over>
)
export const InMaps = ({ open, onClose, address }: SheetProps & { address: string }) => (
  <Over open={open} onClose={onClose} title="Open in maps"><List><Row icon={MapIcon} hue="green" title="Apple Maps" onPress={() => { onClose(); return openMaps("apple", address) }} /><Row icon={MapIcon} hue="green" title="Google Maps" onPress={() => { onClose(); return openMaps("google", address) }} /></List></Over>
)
/** Their own questions for the doctor. Nobody else sees them. */
export function Jot({ open, onClose }: SheetProps) {
  const { jot, setJot } = useApp(), [text, setText] = React.useState(jot)
  return <Over open={open} onClose={onClose} title="Your questions" footer={<Press onPress={() => { setJot(text.trim()); onClose(); toast.success("Saved, only for you") }}>Save</Press>}><Ask long label="Only you see these" value={text} onChange={setText} placeholder="What do I want to ask?" /></Over>
}
