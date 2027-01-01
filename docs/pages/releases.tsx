import * as React from "react"
import { RefreshIcon } from "@/components/opensal/shared/app-icons"
import { CheckIcon } from "@/components/opensal/shared/icons"
import { DeviceFrame } from "@/components/opensal/site/device-frame"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import changes from "../../CHANGELOG.md?raw"
import { Both } from "../both"
import { Note, Say, Words } from "../ui"

const phones = (names: string[]) => <div className="flex h-75 items-start justify-center gap-9 overflow-hidden rounded-[26px] bg-amber-surface pt-9 md:h-95">{names.map((n, i) => <DeviceFrame key={n} className={`w-55 ${i ? "max-md:hidden" : ""}`}><Both src={(t) => `phones/${n}-${t}.webp`} alt="" width={780} height={1688} className="h-auto w-full" /></DeviceFrame>)}</div>
/** A name for each version, in the words of somebody who uses it. The rest comes from CHANGELOG.md. */
const ABOUT: Record<string, { title: string; picture?: React.ReactNode }> = {
  "0.12.0": { title: "Start an app by answering a few questions" },
  "0.11.0": { title: "Dictation in the Provider app" },
  "0.10.1": { title: "Passkeys in the Provider app" },
  "0.10.0": { title: "The Provider app and the Full EHR work together" },
  "0.9.1": { title: "The Provider app gets its name" },
  "0.9.0": { title: "A whole app for phones and tablets", picture: <div className="flex h-75 items-start justify-center gap-9 overflow-hidden rounded-[26px] bg-blue-surface pt-9 md:h-95">{["today", "chart", "visit"].map((n, i) => <DeviceFrame key={n} className={`w-55 ${i ? "max-md:hidden" : ""}`}><Both src={(t) => `provider-app/${n}-${t}.webp`} alt="" width={780} height={1688} className="h-auto w-full" /></DeviceFrame>)}</div> },
  "0.8.0": { title: "A real sign-in for clinic staff, an inbox, dictation and a calendar, and charts that answer", picture: phones(["inbox", "dictation", "schedule"]) },
  "0.7.0": { title: "Screens for signing in through a hospital", picture: phones(["connecthospital", "appaccess", "sessionended"]) },
  "0.6.0": { title: "Connect a FHIR server, with SMART sign-in" },
  "0.5.1": { title: "Smaller statuses on phones and tablets" },
  "0.5.0": { title: "Thirteen parts for your own website", picture: <div className="flex h-58 items-start justify-center overflow-hidden rounded-[26px] bg-violet-surface pt-9 md:h-90"><Both src={(t) => `home/site-${t}.webp`} alt="" width={1440} height={900} className="h-auto w-120 max-w-none rounded-[14px] border border-border md:w-165" /></div> },
  "0.4.0": { title: "Claims and insurance on phones and tablets", picture: phones(["cmsform", "patientinsurance", "providerenrollment"]) },
  "0.3.1": { title: "Clean builds in a new Vite app" },
  "0.3.0": { title: "A whole clinic app from one command", picture: <div className="flex h-58 items-start justify-center overflow-hidden rounded-[26px] bg-blue-surface pt-9 md:h-90"><Both src={(t) => `home/dash-${t}.webp`} alt="" width={1440} height={900} className="h-auto w-120 max-w-none rounded-[14px] md:w-165" /></div> },
  "0.2.0": { title: "A typeface you can choose, on the web and phones" },
  "0.1.0": { title: "The first release" },
}
export interface Release { version: string; date: string; title: string; intro: string[]; points: string[] }
const day = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${d}, ${y}` }
/** Links in the changelog are written for GitHub. Here only their words show. */
const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
export const RELEASES: Release[] = changes.split(/^## /m).slice(1).filter((part) => !part.startsWith("Unreleased")).map((part) => { const [first, ...lines] = part.trim().split("\n"), [, version, date] = /^(\S+) \(([\d-]+)\)/.exec(first)!; return { version, date, title: ABOUT[version]?.title ?? `Version ${version}`, intro: lines.filter((l) => l && !l.startsWith("- ")).map(plain), points: lines.filter((l) => l.startsWith("- ")).map((l) => plain(l.slice(2))) } })

export default function Releases() {
  return <>
    <Note icon={RefreshIcon}>Already using it? Run <code className="font-mono text-sm"><Say>npx @opensal/ui@latest update</Say></code>. It keeps the files you changed.</Note>
    {RELEASES.map((r, i) => <section key={r.version} aria-labelledby={`v${r.version}`} className={i ? "flex flex-col gap-4 border-t border-border pt-10" : "flex flex-col gap-4 pt-4"}>
      <p className="flex items-center gap-3 text-base/6 text-muted-foreground"><a href={`https://github.com/opensal/ui/releases/tag/v${r.version}`} className="flex h-7.5 items-center rounded-full bg-accent px-3 text-[15px] font-semibold text-accent-foreground hover:underline">{r.version}</a><time dateTime={r.date}>{day(r.date)}</time></p>
      <h2 id={`v${r.version}`} className="scroll-mt-24 text-[23px]/7.25 font-semibold tracking-[-0.5px] md:text-[26px]/8">{r.title}</h2>
      {ABOUT[r.version]?.picture}
      {r.intro.map((t) => <p key={t} className="max-w-[68ch] text-base/6.5"><Words>{t}</Words></p>)}
      <Points points={r.points} />
    </section>)}
  </>
}
function Points({ points }: { points: string[] }) {
  const [all, setAll] = React.useState(false), long = points.length > 8, row = (t: string) => <li key={t} className="flex gap-3"><Icon icon={CheckIcon} size={19} className="mt-0.75 text-status-normal" /><span><Words>{t}</Words></span></li>
  return <><ul className="flex max-w-[72ch] flex-col gap-2.5 text-base/6.5">{(long && !all ? points.slice(0, 6) : points).map(row)}</ul>{long && !all && <Button variant="secondary" size="sm" className="self-start" onClick={() => setAll(true)}>Show {points.length - 6} more</Button>}</>
}
