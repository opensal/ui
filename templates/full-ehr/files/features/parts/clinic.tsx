"use client"

import * as React from "react"

import type { ClinicCard } from "@/data/settings"

const Clinic = React.createContext<ClinicCard | null>(null)
/** The clinic's name, address and people, once for every screen. The layout gets it from your source. */
export const ClinicProvider = ({ clinic, children }: { clinic: ClinicCard; children: React.ReactNode }) => <Clinic.Provider value={clinic}>{children}</Clinic.Provider>
export function useClinic() { const c = React.useContext(Clinic); if (!c) throw new Error("useClinic needs a ClinicProvider above it"); return c }
/** A name for a new choice: what you had, if it is still there, or the first one. */
export const firstOf = (all: string[], want?: string) => (want && all.includes(want) ? want : (all[0] ?? ""))
