import * as React from "react"

import { PhoneIcon } from "@/components/opensal/shared/icons"
import { CLINIC, source } from "@/data"
import { Refused } from "@/data/source"
import { useApp } from "@/lib/app"
import { askAgain, useAsk } from "@/lib/use-ask"
import { Conversation } from "./conversation"
import { Page, Round } from "./parts"
import { CallClinic } from "./sheets"
import { AskToSignIn } from "./sign-in"

/** A conversation with the front desk. */
export function AskClinic() {
  const { signedIn } = useApp(), ask = useAsk("chat", source.chat), [calling, setCalling] = React.useState(false)
  if (!signedIn) return <Page title="Ask the clinic" from="/visits"><AskToSignIn what="your messages" to="/ask" /></Page>
  return <><Conversation title={CLINIC.desk} from="/visits" aside={<Round icon={PhoneIcon} label="Call the clinic" onPress={() => setCalling(true)} />} note={`For questions about your visit. In an emergency, call ${CLINIC.emergency}.`} messages={ask.data ?? []} onSend={async (text, { idempotencyKey }) => { try { await source.say(text, idempotencyKey); askAgain() } catch (e) { return { error: e instanceof Refused ? "Sign in again first." : "Check your connection." } } }} /><CallClinic open={calling} onClose={() => setCalling(false)} /></>
}
