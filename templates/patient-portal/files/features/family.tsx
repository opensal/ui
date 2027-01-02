import * as React from "react"
import { View } from "react-native"

import { UsersIcon } from "@/components/opensal/shared/icons"
import { MailSendIcon, UserAddIcon } from "@/components/opensal/shared/main-icons"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { source } from "@/data"
import type { Part, Viewer } from "@/data/source"
import { useApp } from "@/lib/app"
import { go, toRoot } from "@/lib/go"
import { Ask, Face, List, looksLikeEmail, LOST, Over, Page, Press, Row, Section, SwitchRow, Tag, Wrong } from "./parts"

type SheetProps = { open: boolean; onClose: () => void }
/** The records they may open. Pressing one opens it. */
function Records({ onPick }: { onPick?: () => void }) {
  const { profile, person, openRecord } = useApp(), pick = (id: string, name: string, me?: boolean) => { onPick?.(); openRecord(id); toRoot("/"); toast.success(me ? "Your record is open" : `${name.split(" ")[0]}’s record is open`) }
  return <List>{profile.records.map((r) => <Row key={r.id} who={r} title={r.name} detail={r.detail} end={r.id === person.id ? <Tag tone="new">Open now</Tag> : <View />} says={r.id === person.id ? "Open now" : undefined} onPress={() => pick(r.id, r.name, r.me)} />)}</List>
}
export const FamilySheet = ({ open, onClose }: SheetProps) => <Over open={open} onClose={onClose} title="Whose record?"><Records onPick={onClose} /><Press tone="quiet" onPress={() => { onClose(); go("/you/family") }}>Manage family</Press></Over>

const PARTS: [Part, string][] = [["visits", "Visits"], ["results", "Test results"], ["bills", "Bills"]], WORDS: Record<Part, string> = { visits: "visits", results: "results", bills: "bills" }
const seesWords = (sees: Viewer["sees"]) => { const all = PARTS.filter(([p]) => sees[p]).map(([p]) => WORDS[p]); return !all.length ? "Sees nothing now" : all.length === 1 ? `Sees ${all[0]} only` : `Sees ${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}` }
const Sees = ({ sees, onChange }: { sees: Viewer["sees"]; onChange: (sees: Viewer["sees"]) => void }) => <List>{PARTS.map(([p, label]) => <SwitchRow key={p} title={label} on={sees[p]} onChange={(on) => onChange({ ...sees, [p]: on })} />)}</List>
/** Somebody new who may look at their record. */
export function InviteSheet({ open, onClose }: SheetProps) {
  const [email, setEmail] = React.useState(""), [sees, setSees] = React.useState<Viewer["sees"]>({ visits: true, results: false, bills: false }), [wrong, setWrong] = React.useState<string | null>(null)
  const send = async () => { if (!looksLikeEmail(email) || !Object.values(sees).some(Boolean)) return setWrong("Enter their email and pick what they can see."); try { await source.invite(email.trim(), sees); setEmail(""); onClose(); toast.success("Invite sent. It works for 7 days") } catch { setWrong(LOST) } }
  return <Over open={open} onClose={onClose} title="Invite someone" footer={<Press person icon={MailSendIcon} onPress={send}>Send invite</Press>}><Ask label="Their email" value={email} onChange={(t) => { setEmail(t); setWrong(null) }} placeholder="name@example.com" inputMode="email" autoCapitalize="none" autoComplete="off" autoCorrect={false} /><View className="gap-1.5"><Text className="font-medium">They can see</Text><Sees sees={sees} onChange={(s) => { setSees(s); setWrong(null) }} /></View><Wrong>{wrong}</Wrong></Over>
}
function ViewerSheet({ viewer, onClose }: { viewer: Viewer; onClose: () => void }) {
  const { profile, change } = useApp(), [sees, setSees] = React.useState(viewer.sees), first = viewer.name.split(" ")[0]
  return (
    <Over open onClose={onClose} title={viewer.name} footer={<><Press person tone="bad" onPress={() => { change({ viewers: profile.viewers.filter((v) => v.id !== viewer.id) }); onClose(); toast.success(`${first} can no longer see your record`) }}>Stop access</Press><Press person onPress={() => { change({ viewers: profile.viewers.map((v) => (v.id === viewer.id ? { ...v, sees } : v)) }); onClose(); toast.success("Saved") }}>Save</Press></>}>
      <View className="flex-row items-center gap-3"><Face who={viewer} size={52} /><View className="min-w-0 flex-1"><Text className="text-xl/7 font-semibold">{viewer.relation}</Text><Text className="text-muted-foreground">{`Can see parts of your record since ${viewer.since}`}</Text></View></View><Sees sees={sees} onChange={setSees} />
    </Over>
  )
}
export function Family() {
  const { profile } = useApp(), [viewer, setViewer] = React.useState<Viewer | null>(null), [inviting, setInviting] = React.useState(false)
  return <><Page title="Family" narrow="read" from="/you" footer={<Press icon={UserAddIcon} onPress={() => setInviting(true)}>Invite someone</Press>}>
    <Section title="Records you can see"><Records /></Section>
    <Section title="People who can see yours"><List>{profile.viewers.length ? profile.viewers.map((v) => <Row key={v.id} who={v} title={v.name} detail={`${v.relation}. ${seesWords(v.sees)}`} onPress={() => setViewer(v)} />) : <Row icon={UsersIcon} title="Nobody" detail="Only you and your care team" />}</List></Section>
    <Text className="text-sm/5 text-muted-foreground">When a child turns 13, some parts of their record become private to them.</Text>
  </Page><InviteSheet open={inviting} onClose={() => setInviting(false)} />{viewer && <ViewerSheet viewer={viewer} onClose={() => setViewer(null)} />}</>
}
