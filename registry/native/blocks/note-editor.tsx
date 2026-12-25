import * as React from "react"
import { View } from "react-native"

import type { Clinician } from "../../shared/blocks/booking"
import { useNote, type NoteOptions } from "../../shared/blocks/note"
import { ClockIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { Tag } from "../clinical/tag"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Field, FieldLabel } from "../ui/field"
import { Screen, type Insets } from "../ui/screen"
import { Select } from "../ui/select"
import { Text } from "../ui/text"
import { Textarea } from "../ui/textarea"

type NoteEditorProps = Insets & NoteOptions & { clinicians: Clinician[]; title?: string; onBack?: () => void }

/** A draft that goes to a clinician to sign. There is no way to sign from here. */
function NoteEditor({ title = "Note", clinicians, sections, onBack, top, bottom, ...options }: NoteEditorProps) {
  const n = useNote({ sections, ...options })
  return (
    <Screen title={title} onBack={onBack} top={top} bottom={bottom} aside={n.sent ? <Tag tone="pending" icon={ClockIcon} className="self-center">Waiting for signature</Tag> : <Status kind="draft" className="self-center" />}
      footer={n.sent ? <><Text role="status" className="text-center">{`${n.signer?.name} signs it on the clinic’s screen`}</Text>{options.onTakeBack && <Button variant="secondary" size="lg" onPress={n.takeBack}>Take it back to edit</Button>}{n.error && <Alert variant="destructive">{n.error}</Alert>}</> : <>{n.error && <Alert variant="destructive">{n.error}</Alert>}<View className="flex-row items-end gap-2.5"><Field className="flex-1"><FieldLabel>Who signs it</FieldLabel><Select bottomInset={bottom} options={[{ value: "none", label: "Choose" }, ...clinicians.map((c) => ({ value: c.id, label: c.name }))]} value={n.signer?.id ?? "none"} onValueChange={(id) => n.pickSigner(clinicians.find((c) => c.id === id) ?? null)} /></Field><Button size="lg" className="flex-1 px-0" onPress={n.send}>Send to sign</Button></View></>}>
      {sections.map((s) => (
        <Field key={s.id}>
          <View className="min-h-6.5 flex-row flex-wrap content-center items-center gap-x-2.5"><FieldLabel>{s.label}</FieldLabel>{n.isUnchecked(s.id) && <><Tag className="self-center">AI text, not checked</Tag><Button variant="link" size="link" className="min-h-8.5" hitSlop={5} personOnly aria-label={`I have checked ${s.label.toLowerCase()}`} onPress={() => n.markChecked(s.id)}>I have checked it</Button></>}</View>
          <Textarea className="min-h-16.5" editable={!n.sent} value={n.text[s.id] ?? ""} onChangeText={(v) => n.write(s.id, v)} />
        </Field>
      ))}
      {n.suggestion && <Card role="group" aria-label="Suggested text" className="gap-2.5 p-4"><Tag>Written by AI</Tag><Text>{n.suggestion.text}</Text><Text className="text-muted-foreground">{`${n.suggestion.source} It is not in the note until you add it.`}</Text><View className="flex-row gap-2"><Button variant="secondary" onPress={n.addSuggestion}>Add to note</Button><Button variant="ghost" onPress={n.discardSuggestion}>Discard</Button></View></Card>}
    </Screen>
  )
}

export { NoteEditor, type NoteEditorProps }
