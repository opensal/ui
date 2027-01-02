import * as React from "react"
import { AdjustIcon, RefreshIcon, SmartphoneIcon } from "@/components/opensal/shared/app-icons"
import { ArrowRightIcon } from "@/components/opensal/shared/icons"
import { CheckCircleIcon, PadlockIcon } from "@/components/opensal/shared/main-icons"
import { DeviceFrame } from "@/components/opensal/site/device-frame"
import { Icon } from "@/components/opensal/ui/icon"
import { cn } from "../../registry/web/lib/utils"
import { Both } from "../both"
import { CREATE, Screens } from "../home/home"
import { GAP, Head, PauseButton, Reasons, Rise, TEMPLATE_REASONS, useArrive, WRAP } from "../home/parts"
import { Command, pill } from "../ui"

export const SECTIONS = [
  { name: "Calendar", picture: "calendar", tone: "bg-violet-surface", title: "Plan the week", detail: "Week and day views, a waitlist, and free times you can book straight away." },
  { name: "Patient chart", picture: "chart", tone: "bg-blue-surface", title: "Open a chart over anything", detail: "It slides over the page you’re on, with fifteen sections. Close it and you’re back where you were." },
  { name: "Telehealth", picture: "telehealth", tone: "bg-teal-surface", title: "See patients on video", detail: "Who is waiting and what they need, then a full call page with notes beside the picture." },
  { name: "Billing", picture: "billing", tone: "bg-amber-surface", title: "Get paid", detail: "Invoices, card payments, and the CMS-1500 claim form with checks before it’s sent." },
]
export const LISTS = [
  { title: "Ready to run", icon: CheckCircleIcon, tone: "text-status-normal", items: ["Every page, on phones, tablets and wide screens, light and dark.", "Video, card payments and claims, each with a test mode.", "Updates that combine our changes with yours.", "A log of who opened and changed what."] },
  { title: "Yours to add", icon: ArrowRightIcon, tone: "text-accent-foreground", items: ["Your records, and a database for the sign-in.", "Your own keys for video, payments and claims.", "A review by a clinician and a security expert.", "E-prescribing stays in practice mode until you connect a certified service."] },
]
const PATIENT_APPS = [
  { name: "book-a-doctor", title: "Book a doctor", about: "People find a doctor near them, see the price and the free times, and book.", link: "See Book a doctor", tone: "bg-blue-surface", shots: ["home", "doctor"] },
  { name: "patient-portal", title: "Patient portal", about: "Patients check in, read their results in plain words, write to you and pay.", link: "See the Patient portal", tone: "bg-teal-surface", shots: ["home", "health"] },
]
export default function Template() {
  const [paused, setPaused] = React.useState(false), top = useArrive<HTMLElement>(0)
  return <>
    <section ref={top} className={cn(WRAP, "pt-28 text-center md:pt-44")}>
      <p className="font-semibold text-violet-foreground">Full EHR template</p>
      <h1 className="mt-3.5 text-[clamp(42px,6.4vw,72px)]/[1.06] font-semibold tracking-[-0.038em]"><span className="line"><span>A whole clinic, </span></span><span className="line text-muted-foreground" style={{ "--n": 1 } as React.CSSProperties}><span>from one command.</span></span></h1>
      <Rise n={3} className="mx-auto mt-5.5 max-w-155 text-[17px]/6.5 text-pretty text-muted-foreground md:text-lg/7"><p>An open source EHR template for Next.js, with sign-in, a patient chart, visits, telehealth, billing and reports. The code is yours, and so are the updates.</p></Rise>
      <Rise n={4} className="mt-8 flex flex-wrap justify-center gap-3"><Command>{CREATE}</Command><a href="/docs/build/full-ehr-app" className={cn(pill(), "h-12")}>Read the guide</a></Rise>
    </section>
    <section aria-label="Its screens" className="mx-auto mt-10 w-[min(1376px,calc(100%-16px))] rounded-[40px] bg-violet-surface px-2 pt-2 pb-7 md:mt-14 md:px-20 md:pt-6 md:pb-12"><Screens paused={paused} /><div className="mt-6 flex justify-center"><PauseButton paused={paused} onChange={setPaused} what="the screens" className="bg-card" /></div></section>
    <div className={WRAP}><Reasons items={TEMPLATE_REASONS.map((r, i) => ({ ...r, icon: [AdjustIcon, RefreshIcon, PadlockIcon, SmartphoneIcon][i] }))} /></div>
    {SECTIONS.map((s, i) => <section key={s.name} className={cn(WRAP, "flex flex-col gap-5.5 pt-16 md:flex-row md:items-center md:gap-[clamp(32px,5vw,64px)] md:pt-28", i % 2 === 1 && "md:flex-row-reverse")}>
      <Rise className={cn("h-62 w-full overflow-hidden rounded-[28px] md:h-[clamp(320px,36vw,440px)] md:w-[60%] md:shrink-0", s.tone)}><Both src={(t) => `home/${s.picture}-${t}.webp`} alt={`${s.name} in the Full EHR template, with made-up people`} width={1440} height={900} className="mt-5.5 ml-5.5 h-auto w-140 max-w-none rounded-[14px] md:mt-9 md:ml-9 md:w-[clamp(720px,68vw,980px)]" /></Rise>
      <Rise n={1}><p className="font-semibold text-accent-foreground">{s.name}</p><h2 className="mt-2.5 text-[clamp(30px,3.2vw,38px)]/[1.1] font-semibold tracking-[-1px] text-balance">{s.title}</h2><p className="mt-3 text-[17px]/6.5 text-pretty text-muted-foreground md:text-lg/7">{s.detail}</p></Rise>
    </section>)}
    <section className={cn(WRAP, GAP)}>
      <Rise className="flex flex-col items-center gap-8 overflow-hidden rounded-[32px] bg-violet-surface px-6 pt-9 md:flex-row md:justify-between md:gap-14 md:px-14 md:pt-14"><div className="max-w-110 md:pb-14"><p className="font-semibold text-violet-foreground">Provider app</p><h2 className="mt-2.5 text-[clamp(30px,3.2vw,38px)]/[1.1] font-semibold tracking-[-1px] text-balance">And one for their phones</h2><p className="mt-3 text-[17px]/6.5 text-pretty text-muted-foreground md:text-lg/7">An Expo app for your doctors and other providers, on phones and tablets: charts, results, visits, messages and refills. It has a template of its own.</p><a href="/docs/build/provider-app" className={cn(pill("card"), "mt-5")}>See the provider app</a></div><div className="flex h-75 items-start gap-6 md:h-105">{["today", "chart"].map((n, i) => <DeviceFrame key={n} className={`w-55 shrink-0 ${i ? "max-lg:hidden" : ""}`}><Both src={(t) => `provider-app/${n}-${t}.webp`} alt="" width={780} height={1688} className="h-auto w-full" /></DeviceFrame>)}</div></Rise>
    </section>
    <section className={cn(WRAP, GAP)}>
      <Head eyebrow="For your patients" first="Two apps" second="for the people you care for.">Each is a template of its own, for phones, tablets and the browser.</Head>
      <div className="mt-10 grid gap-4.5 md:grid-cols-2">{PATIENT_APPS.map((a, i) => <Rise key={a.name} n={i} className={cn("flex flex-col items-center overflow-hidden rounded-[32px] px-7 pt-9", a.tone)}><h3 className="text-[26px]/8 font-semibold tracking-[-0.5px]">{a.title}</h3><p className="mt-2 max-w-100 text-center text-pretty text-muted-foreground">{a.about}</p><a href={`/docs/build/${a.name}`} className={cn(pill("card"), "mt-5")}>{a.link}</a><div className="mt-8 flex h-85 items-start gap-6">{a.shots.map((n, j) => <DeviceFrame key={n} className={`w-55 shrink-0 ${j ? "max-lg:hidden" : ""}`}><Both src={(t) => `${a.name}/${n}-${t}.webp`} alt="" width={780} height={1688} className="h-auto w-full" /></DeviceFrame>)}</div></Rise>)}</div>
    </section>
    <section className={cn(WRAP, GAP)}>
      <Head eyebrow="Before you go live" first="What’s ready," second="and what’s yours to do.">It runs with made-up people from the first minute. It is a preview, not for real patients yet.</Head>
      <div className="mt-10 grid gap-4.5 md:grid-cols-2">{LISTS.map((l) => <Rise key={l.title} className="rounded-3xl border border-border bg-card px-7 py-6.5"><h3 className="text-[19px]/6.5 font-semibold">{l.title}</h3><ul className="mt-4 flex flex-col gap-3">{l.items.map((t) => <li key={t} className="flex gap-3"><Icon icon={l.icon} size={20} className={cn("mt-0.5", l.tone)} /><span>{t}</span></li>)}</ul></Rise>)}</div>
    </section>
  </>
}
