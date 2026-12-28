"use client"

import * as React from "react"

import { CheckIcon, CameraIcon, FileIcon, SmartphoneIcon, PadlockIcon } from "./icons"
import { Button } from "@/components/opensal/ui/button"
import { toast } from "@/components/opensal/ui/toast"
import type { License } from "@/data/team"
import { isNpi } from "@/lib/npi"
import { Note, Picker, TextBox, Three } from "./form"
import { Line } from "./page"
import { lookUpNpi } from "./npi-action"
import { SidePanel } from "./side-panel"

export const SPECIALTIES = ["Internal medicine", "Family medicine", "Pediatrics", "Gynecology", "Mental health", "Urology", "Dentistry", "Another one"]
export const STATES = ["New York", "New Jersey", "Connecticut", "Pennsylvania", "Another state"]

/** An NPI, checked as it is typed: first the number itself, then who has it in the national list. */
export function NpiField({ value, onChange, label = "NPI number", hint }: { value: string; onChange: (npi: string) => void; label?: string; hint?: string }) {
  const [found, setFound] = React.useState<{ npi: string; who: Awaited<ReturnType<typeof lookUpNpi>> } | null>(null), full = value.length === 10, ok = isNpi(value)
  React.useEffect(() => { if (!ok) return; let current = true; lookUpNpi(value).then((who) => { if (current) setFound({ npi: value, who }) }, () => {}); return () => { current = false } }, [value, ok])
  return <div className="flex flex-col gap-2.5"><TextBox label={label} inputMode="numeric" autoComplete="off" maxLength={10} value={value} onChange={(v) => onChange(v.replace(/\D/g, ""))} placeholder="10 numbers" hint={hint} error={full && !ok ? "This can’t be an NPI. Check the numbers." : undefined} /><div aria-live="polite">{ok && found?.npi === value && (found.who ? <Note hue="green" icon={CheckIcon}><b className="font-semibold">Found: {found.who.name}</b><span className="block text-[13px]/4.5">{found.who.specialty}, {found.who.state}. Active in the national NPI list.</span></Note> : <Note hue="amber" icon={FileIcon}>We did not find this number in the national list. You can go on, and somebody checks it later.</Note>)}</div></div>
}
export const LicenseFields = ({ value, onChange }: { value: License; onChange: (license: License) => void }) => <Three><Picker label="License state" value={value.state} onChange={(state) => onChange({ ...value, state })} options={STATES} /><TextBox label="License number" value={value.number} onChange={(number) => onChange({ ...value, number })} autoComplete="off" placeholder="000000" /><TextBox label="Ends on" value={value.ends} onChange={(ends) => onChange({ ...value, ends })} placeholder="Aug 31, 2028" className="max-sm:col-span-2" /></Three>

/** What proving who you are takes. The company you choose for it does the check, on the person's own phone. */
export const IdCheck = ({ onClose }: { onClose: () => void }) => <SidePanel open onClose={onClose} title="Prove who you are" detail="About 5 minutes" footer={<><Button variant="secondary" onClick={onClose}>Later</Button><Button personOnly onClick={() => { toast.info("This is a sample", { description: "Connect the identity check of your prescribing service here." }); onClose() }}>Start on my phone</Button></>}><div><Line icon={FileIcon} title="1. Photo of your license or passport" detail="With your phone" /><Line icon={CameraIcon} hue="violet" title="2. A selfie" detail="To match the photo" /><Line icon={SmartphoneIcon} hue="teal" title="3. A code on your phone" detail="Used each time for controlled medicines" /></div><Note icon={PadlockIcon}>A separate company does this. They tell us only yes or no.</Note></SidePanel>
