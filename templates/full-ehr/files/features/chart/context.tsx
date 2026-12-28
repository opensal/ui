"use client"

import * as React from "react"

import type { Allergy, CatalogItem, Chart, ChartRecord, Medicine, Order, Problem } from "@/data/chart"

export const TABS = { visit: "Today’s visit", summary: "Summary", review: "Chart review", results: "Results", trends: "Trends", problems: "Problems", medications: "Medications", orders: "Orders", notes: "Notes", allergies: "Allergies", history: "History", vaccines: "Vaccines and care gaps", documents: "Documents", messages: "Messages", appointments: "Appointments", details: "Details and insurance", bills: "Bills" } as const
export type Tab = keyof typeof TABS
/** The first nine are beside each other. The rest are under More. */
export const MAIN: Tab[] = ["visit", "summary", "review", "results", "trends", "problems", "medications", "orders", "notes"], MORE: Tab[] = ["allergies", "history", "vaccines", "documents", "messages", "appointments", "details", "bills"]
export const isTab = (v: unknown): v is Tab => typeof v === "string" && Object.hasOwn(TABS, v)
export const STEPS = ["Rooming", "Note", "Plan", "Wrap-up"]

/** Every panel of the chart, and what it is about. */
export type Panel =
  | { name: "act" | "share" | "order" | "sign-orders" | "sets" | "outside" | "pharmacy" | "vaccine" | "history" | "team-note" | "team" | "details" | "access" | "upload" | "records" | "may-know" | "sign-note" | "template" | "phrase" | "draft" | "letter" | "handout" | "summary" | "close" | "task" | "message" | "call" | "form" | "answers" | "refer" | "coverage" | "reminder" }
  | { name: "book"; /** The kind of visit to start with. */ what?: string }
  | { name: "warning"; item: CatalogItem }
  | { name: "code"; order: Order }
  | { name: "refill" | "refuse" | "dose" | "stop"; medicine: Medicine }
  | { name: "problem"; problem?: Problem }
  | { name: "resolve"; problem: Problem }
  | { name: "allergy"; allergy?: Allergy }
  | { name: "document"; document: Chart["documents"][number] }
  | { name: "addendum"; record: ChartRecord }
  | { name: "copy"; about: string }
  | { name: "appointment"; appointment: Chart["appointments"][number] }

type ChartState = {
  chart: Chart
  me: { name: string; npi?: string; clinician: boolean }
  tab: Tab; go: (tab: Tab) => void
  step: number; toStep: (step: number) => void
  /** The test that is shown over time. */
  test: string | null; showTest: (name: string) => void
  open: (panel: Panel) => void; close: () => void
  /** The note as it is on the screen. It is saved when you say so, when you sign, and when you leave the step. */
  note: Chart["visit"]["note"]; setNote: React.Dispatch<React.SetStateAction<Chart["visit"]["note"]>>; saveNote: () => Promise<void>
  /** Reads the chart again. Only needed outside the chart itself: there the page does it. */
  reload?: () => Promise<void>
}
const Context = React.createContext<ChartState | null>(null)
export const ChartProvider = Context.Provider
export function useChart() { const c = React.useContext(Context); if (!c) throw new Error("Use this inside a chart"); return c }
