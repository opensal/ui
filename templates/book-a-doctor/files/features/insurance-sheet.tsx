import * as ImagePicker from "expo-image-picker"
import * as React from "react"
import { Platform } from "react-native"

import { CameraIcon } from "@/components/opensal/shared/app-icons"
import { toast } from "@/components/opensal/ui/toast"
import { useApp } from "@/lib/app"
import { Ask, Note, Over, Press, Wrong } from "./parts"

/** The company and the number on their card. */
export function InsuranceSheet({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved?: () => void }) {
  const { profile, change } = useApp(), [company, setCompany] = React.useState(profile.insurer), [member, setMember] = React.useState(profile.member), [photo, setPhoto] = React.useState(false), [wrong, setWrong] = React.useState<string | null>(null)
  const snap = async () => {
    setWrong(null)
    try { if (Platform.OS !== "web" && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return setWrong("The camera is off for this app. Type the numbers instead."); const shot = await ImagePicker.launchCameraAsync({ quality: 0.7 }); if (!shot.canceled) setPhoto(true) } catch { setWrong("The camera did not open. Type the numbers instead.") }
  }
  const save = () => { if (!company.trim() || !member.trim()) return setWrong("Fill in the company and the member number."); change({ insurer: company.trim(), member: member.trim(), paysAlone: false }); onSaved?.(); onClose(); toast.success("Insurance saved") }
  return (
    <Over open={open} onClose={onClose} title="Your insurance" footer={<Press onPress={save}>Save</Press>}>
      <Ask label="Insurance company" value={company} onChange={(t) => { setCompany(t); setWrong(null) }} placeholder="Name on your card" /><Ask label="Member number" value={member} onChange={(t) => { setMember(t); setWrong(null) }} hint="On the front of your card" autoCapitalize="characters" autoCorrect={false} />
      <Press tone="plain" icon={CameraIcon} onPress={snap}>Take a photo of the card</Press>{photo && <Note tone="good" title="Photo taken">Check the two fields above against your card.</Note>}<Wrong>{wrong}</Wrong>
    </Over>
  )
}
