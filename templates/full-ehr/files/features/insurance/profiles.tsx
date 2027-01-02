"use client"

import * as React from "react"

import { PatientInsurance } from "@/components/opensal/clinical/patient-insurance"
import { MOST_UPLOAD_MB } from "@/lib/upload"
import { ProviderEnrollment } from "@/components/opensal/clinical/provider-enrollment"
import { ProviderInsurance } from "@/components/opensal/clinical/provider-insurance"
import type { InsuranceProfile } from "@/components/opensal/shared/insurance/coverage"
import type { ProviderProfile } from "@/components/opensal/shared/insurance/provider"
import { buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import type { Enrolling } from "@/data/profiles"
import { Slide } from "../chart/pages"
import { ChevronLeftIcon } from "../parts/icons"
import { Page, PageHead } from "../parts/page"
import { askCoverage, deleteEnrollment, finishStep, saveEnrollment, saveInsurance, saveProvider, sendEnrollment } from "./profile-actions"

const Back = ({ href, children }: { href: string; children: string }) => <a href={href} aria-label={children} className="grid size-11 shrink-0 place-content-center rounded-full text-foreground outline-ring hover:bg-muted focus-visible:outline-2"><Icon icon={ChevronLeftIcon} size={24} /></a>
/** Every plan of one patient. */
export function PatientProfile({ profile, today, me, record }: { profile: InsuranceProfile; today: string; me: string; record: string }) {
  const id = profile.patient.id, name = `${profile.patient.name.first} ${profile.patient.name.last}`
  return <Page><PageHead before={<Back href="/insurance?tab=coverage">Back to insurance</Back>} title={name} detail={`Insurance, record ${record}`} actions={<a href={`/patients/${id}`} className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })}>Open chart</a>} />
    <PatientInsurance profile={profile} fileLimit={MOST_UPLOAD_MB} today={today} me={me} onSave={(next) => saveInsurance(id, next)} onAsk={(c) => askCoverage(id, c.id)} onPicture={async (c, side, file) => { const r = await fetch(`/api/card/${encodeURIComponent(id)}/${encodeURIComponent(c.id)}/${side}`, { method: "POST", body: file, headers: { "content-type": file.type } }); if (!r.ok) throw new Error("Not saved"); return ((await r.json()) as { href: string }).href }} /></Page>
}
/** The clinicians and the clinic, the way insurers want to know them. */
export function Providers({ providers, today, me }: { providers: ProviderProfile[]; today: string; me: string }) {
  const [at, setAt] = React.useState(providers[0]?.id), one = providers.find((p) => p.id === at) ?? providers[0]
  return <>{providers.length > 1 && <div className="flex"><Slide><Segmented aria-label="Whose profile" value={one.id} onValueChange={setAt} options={providers.map((p) => ({ value: p.id, label: p.name }))} /></Slide></div>}{one && <ProviderInsurance key={one.id} fileLimit={MOST_UPLOAD_MB} profile={one} today={today} me={me} onSave={saveProvider} onJoin={() => location.assign("/insurance?tab=enrollments")} onPaper={async (_, f) => ({ name: f.name })} />}</>
}
export function Enrollments({ enrolling: e, today, me }: { enrolling: Enrolling; today: string; me: string }) {
  return <ProviderEnrollment {...e} fileLimit={MOST_UPLOAD_MB} today={today} me={me} onSave={saveEnrollment} onSend={sendEnrollment} onDelete={(x) => deleteEnrollment(x.id)} onTask={(x, t, answers) => { const form = new FormData(); for (const [k, v] of Object.entries(answers)) form.append(k, v); return finishStep(x.id, t.id, form) }} />
}
