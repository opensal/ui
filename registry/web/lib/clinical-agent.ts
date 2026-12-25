import { createAgent, type AgentAction } from "@ui-sdk/react/agent"
import { elementOf } from "@ui-sdk/react/observe"

type Options = {
  /** Shows the sentence to the person and resolves with their answer. Required: there is no default yes. */
  confirm: (sentence: string, options: { signal: AbortSignal }) => Promise<boolean>
}

// What an agent may do without asking: fill in a form that has not been saved yet, and move around.
const FILL = new Set(["setValue", "setChecked", "clear", "setQuery", "setOpen", "open", "close"])

function personOnly(step: AgentAction) {
  try {
    const el = elementOf(step.ref)
    if (el?.closest("[data-person-only]")) return true
  } catch {
    // The control has left the page. Fall through to the sentence below.
  }
  return step.confirm?.includes("Only a person can do this") ?? false
}

/**
 * The agent bridge for clinical screens. Nothing here runs until your app calls it: whatever an agent
 * reads is sent to the model you connect, so turning it on is your decision to make.
 *
 * - Fills unsaved fields freely.
 * - Asks a person before every button press.
 * - Never signs, consents or acknowledges a critical result.
 */
function createClinicalAgent({ confirm }: Options) {
  return createAgent({
    allow: (step, { signal }) => {
      if (personOnly(step)) return false
      if (step.confirm) return confirm(step.confirm, { signal })
      if (FILL.has(step.action)) return true
      if (step.action === "press") return confirm(`Press "${String(step.args[0] ?? step.label ?? "this button")}"`, { signal })
      return false
    },
  })
}

export { createClinicalAgent }
