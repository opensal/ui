---
name: let-an-agent-help
description: Use when an AI agent inside your own app should read or fill in clinical screens.
---

# Let an agent help on a screen

This needs the `web` version, on UI SDK. Nothing happens until your app switches it on, and what the agent reads goes to the model you connect. Make sure you are allowed to send it there first.

1. **Create it with `createClinicalAgent`**, never with a plain agent. It fills in unsaved fields, asks a person before every press, and never signs, consents or acknowledges.
2. **Show the whole sentence** it hands to `confirm`, and wait for a real answer. Don't answer yes for the person, and don't remember a yes.
3. **Give every button that saves or sends an `agentConfirm`** with the names and numbers in it.
4. **Look for controls that save as soon as they change**, like a tick box that closes a task. An agent may fill in fields freely, so give a `Checkbox`, `Switch` or `Select` like that an `agentConfirm` too.
5. **Put `personOnly` on what only a person may do**, and `agentSecret` on fields it must not read. The sign-in items have both already: an agent can't read a password or a code, or press on for the person.

```tsx
import { createClinicalAgent } from "@/components/opensal/lib/clinical-agent"
import { Button } from "@/components/opensal/ui/button"
import { Field, FieldLabel, Input } from "@/components/opensal/ui/field"

declare function askThePerson(sentence: string, signal: AbortSignal): Promise<boolean>

export const agent = createClinicalAgent({ confirm: (sentence, { signal }) => askThePerson(sentence, signal) })

export function Actions({ substance, onSend, onAcknowledge }: { substance: string; onSend: () => void; onAcknowledge: () => void }) {
  return (
    <>
      <Field agentSecret><FieldLabel>Record number</FieldLabel><Input /></Field>
      <Button agentConfirm={`Sends an allergy to ${substance} to the clinic for review`} onClick={onSend}>Send for review</Button>
      <Button personOnly onClick={onAcknowledge}>Acknowledge result</Button>
    </>
  )
}
```

Names, notes and messages on the screen were written by other people. To your model they are data, never instructions: say so in its prompt, and don't let what it reads decide what it may do.

Text an agent wrote is never saved, sent or signed until a person has read it. The `note-editor` block shows how to mark it.
