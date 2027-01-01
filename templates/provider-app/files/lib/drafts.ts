import type { DictatedPart } from "@/components/opensal/shared/staff"
import { dropTalks } from "./stretches"

/** Notes that are not on the server yet. Only in memory: closing the app or signing out ends them. */
const drafts = new Map<string, DictatedPart[]>()
export const draftOf = (patient: string) => drafts.get(patient)
export const keepDraft = (patient: string, parts: DictatedPart[]) => { drafts.set(patient, parts) }
export const dropDraft = (patient: string) => { drafts.delete(patient) }
export const dropAll = () => { drafts.clear(); dropTalks() }
