import { View } from "react-native"

import { useConfirm, type ConfirmOptions } from "../../shared/staff-sign-in"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Sheet } from "../ui/dialog"
import { Text } from "../ui/text"
import { CodeInput } from "./code-input"

type ConfirmIdentityProps = ConfirmOptions & {
  open: boolean
  onClose: () => void
  /** What they are about to do: "Sign the note". */
  what: string
  /** How long it counts, when it does: "You won’t be asked again for 10 minutes." */
  note?: string
  /** What the phone asks for: "Face ID", "Fingerprint". Say "my passkey" when you don't know. */
  quick?: string
  bottom?: number
}

/** Asks for the face, the finger or six numbers once more, right before signing, prescribing or changing who may do what. Nothing happens unless it was right. */
function ConfirmIdentity({ open, onClose, bottom, ...more }: ConfirmIdentityProps) {
  return <Sheet open={open} onOpenChange={(to) => { if (!to) onClose() }} title="Is it you?" bottomInset={bottom}>{open && <Ask {...more} onClose={onClose} />}</Sheet>
}
function Ask({ what, note, quick = "my passkey", onClose, ...options }: Omit<ConfirmIdentityProps, "open" | "bottom">) {
  const c = useConfirm(options)
  return (
    <View className="gap-4.5">
      <Text className="text-muted-foreground">{what}</Text>
      {c.withPasskey && <Button size="lg" personOnly variant={c.withCode ? "secondary" : "default"} disabled={c.busy} onPress={c.withPasskey}>{`Use ${quick}`}</Button>}
      {c.withCode && <View className="gap-2.5"><Text>{`${c.withPasskey ? "Or type" : "Type"} the 6 numbers from your sign-in app.`}</Text><CodeInput value={c.code} onChange={c.setCode} invalid={!!c.wrong} disabled={c.busy} /></View>}
      {c.wrong && <Alert variant="destructive">{c.wrong}</Alert>}{note && <Text className="text-sm text-muted-foreground">{note}</Text>}
      <View className="flex-row gap-2.5"><View className="flex-1"><Button variant="secondary" size="lg" onPress={onClose}>Cancel</Button></View>{c.withCode && <View className="flex-1"><Button size="lg" personOnly disabled={c.busy} onPress={c.withCode}>Confirm</Button></View>}</View>
    </View>
  )
}

export { ConfirmIdentity, type ConfirmIdentityProps }
