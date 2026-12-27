"use client"

import * as React from "react"

import { SmartphoneIcon } from "../../shared/app-icons"
import { BellIcon, ChevronLeftIcon, ChevronRightIcon, DownloadIcon, EyeIcon, MoreIcon, PrinterIcon, UsersIcon } from "../../shared/icons"
import { nextSigner, signSays, type SignDocument, type SignEvent, type SignPerson } from "../../shared/main/sign"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { SidebarProvider, SidebarToggle } from "../ui/navigation"
import { BOTTOM, HueIcon, IconButton, Initials, Ink, InkPad, PhoneFoot, PhoneTop, POP, Press, RING, RISE, TOP, useLoop, useWide } from "./parts"

type SignTogetherScreenProps = {
  /** A Sidebar. Leave it out when your app already has one around the screen. */
  sidebar?: React.ReactNode
  title: string
  /** Out for signing. */
  documents: SignDocument[]
  document: string
  onDocumentChange: (document: SignDocument) => void
  onShowOlder?: () => void
  /** In the order they sign. */
  people: SignPerson[]
  /** What someone who signs on this device reads first. */
  handover: { role: string; text: string; action: string; date: string }
  /** Called when a person has drawn their name and pressed the button. */
  onSignHere: (person: SignPerson, ink: string) => unknown
  /** You sign with your own sign-in. Your app asks for it. */
  onSignMe: (person: SignPerson) => unknown
  /** Newest first. */
  events: SignEvent[]
  paper: { title: string; text: string }
  onRemind: () => unknown
  onChangePeople: () => void
  onStop: () => unknown
  onDownload: () => void
  onOpenPaper: () => void
  onPrint: () => void
  onSendCopies: () => unknown
  onBack: () => void
  /** Called when the handed over screen closes, signed or not. Handing over is not a lock: whoever holds the screen can close it. Ask for your own sign-in here before the rest of the app shows. */
  onHandedBack?: () => void
  onMore?: () => void
}
type Inner = SignTogetherScreenProps & { next?: SignPerson; onHand: (person: SignPerson) => void }

/** One document and everyone who signs it, in order. Someone in the room signs on this device, and sees only their own page. */
function SignTogetherScreen(props: SignTogetherScreenProps) {
  const [ref, wide] = useWide(900), [handed, setHanded] = React.useState<string>(), person = props.people.find((p) => p.id === handed && !p.signed), rest = { ...props, next: nextSigner(props.people), onHand: (p: SignPerson) => setHanded(p.id) }
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...rest} /> : <Phone {...rest} />}{person && <Handover person={person} handover={props.handover} wide={wide} onClose={() => { setHanded(undefined); props.onHandedBack?.() }} onSign={(ink) => { setHanded(undefined); props.onHandedBack?.(); return props.onSignHere(person, ink) }} />}</div>
}

/** Covers the whole app, menus included, so the person holding the device sees nothing but their own page. */
function Handover({ person, handover, wide, onClose, onSign }: { person: SignPerson; handover: SignTogetherScreenProps["handover"]; wide: boolean; onClose: () => void; onSign: (ink: string) => unknown }) {
  const ref = React.useRef<HTMLDialogElement>(null), [ink, setInk] = React.useState("")
  React.useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); return () => d?.close() }, [])
  const pad = (hint: string, line?: boolean) => <InkPad value={ink} onValueChange={setInk} label={`${person.short}’s signature`} hint="Draw your name here" hintClassName={hint} strokeWidth={wide ? 5 : 8} className={cn("min-h-45 flex-1 bg-card", wide ? "mt-6.5 mb-5.5 rounded-[32px]" : "my-5 rounded-[30px]")}>{line && <><span aria-hidden="true" className="absolute inset-x-15 bottom-18.5 h-px bg-input" /><span className="absolute bottom-9 left-15 text-muted-foreground">{person.name}, {handover.date}</span></>}</InkPad>
  return (
    <dialog ref={ref} aria-label={`${person.short}, please sign`} onCancel={(e) => { e.preventDefault(); onClose() }} className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-foreground backdrop:bg-violet-surface">
      {wide ? <div className={cn("flex h-full flex-col overflow-y-auto bg-violet-surface px-30 pt-12 pb-11 text-sm", RISE)}><div className="flex items-center justify-between"><span className="font-semibold text-violet-foreground">{handover.role}</span><Button variant="secondary" onClick={onClose} className="bg-card">Give it back</Button></div><h2 className="mt-4.5 text-[56px]/15.5 font-bold tracking-[-2px]">Hello, {person.short}.</h2><p className="mt-2 max-w-190 text-[22px]/8">{handover.text}</p>{pad("bottom-22.5 left-15 text-xl/5", true)}<div className="flex items-center gap-2.5"><Button personOnly disabled={!ink} onClick={() => onSign(ink)} className="h-14.5 px-9 text-lg/5">{handover.action}</Button><Button variant="secondary" onClick={onClose} className="h-14.5 bg-card px-6.5 text-lg/5">Not now</Button></div></div>
        : <div className={cn("flex h-full flex-col overflow-y-auto bg-violet-surface px-5 pt-[calc(var(--top)+17px)] pb-[max(16px,var(--bottom))] text-base/5.5", RISE, TOP, BOTTOM)}><span className="font-semibold text-violet-foreground">{handover.role}</span><h1 className="mt-1.5 text-[40px]/11.25 font-bold tracking-[-1.3px]">Hello, {person.short}.</h1><p className="mt-2 text-lg/6.5">{handover.text}</p>{pad("bottom-15 left-6")}<Button size="lg" personOnly disabled={!ink} onClick={() => onSign(ink)} className="shrink-0">{handover.action}</Button><Button variant="secondary" size="lg" onClick={onClose} className="mt-2.5 shrink-0 bg-card">Not now</Button></div>}
    </dialog>
  )
}

const TILT = [{ transform: "rotate(-8deg)" }, { transform: "rotate(8deg) translateX(8px)" }, { transform: "rotate(-8deg)" }]
function Hand() { const ref = useLoop<HTMLSpanElement>(TILT, 3000); return <span ref={ref} className="flex text-violet-foreground"><Icon icon={SmartphoneIcon} size={64} strokeWidth={1.2} /></span> }
const HUE_SOFT = "bg-violet-soft"

function Person({ person: p, people, next, onHand, onSignMe }: { person: SignPerson } & Pick<Inner, "people" | "next" | "onHand" | "onSignMe">) {
  const turn = next?.id === p.id, before = people[people.indexOf(p) - 1], room = "flex h-27 items-center justify-center text-center"
  return (
    <section aria-label={p.name} className={cn("flex min-w-0 flex-1 basis-55 flex-col rounded-[28px] border px-5 py-4.5 transition-colors duration-500 motion-reduce:transition-none", turn && p.here ? "border-violet bg-violet-surface" : "border-border bg-card")}>
      <div className="flex items-center gap-3"><Initials hue={p.hue} size={48} className={p.hue === "violet" ? HUE_SOFT : undefined}>{p.initials}</Initials><span className="min-w-0 flex-1"><b className="text-base/5 font-semibold">{p.name}</b><br /><span className="text-muted-foreground">{p.role}{p.here && `, here in ${p.here}`}</span></span></div>
      {p.signed ? <><div className={cn(room, POP)}><Ink value={p.signed.ink} strokeWidth={12} label={`${p.short}’s signature`} className="h-22.5 w-57.5 max-w-full" /></div><Status kind="normal" className="self-start">Signed {p.signed.when}</Status>{p.signed.note && <p className="mt-1 text-[13px]/4.5 text-muted-foreground">{p.signed.note}</p>}</>
        : turn && p.here ? <><div className={room}><Hand /></div><Button onClick={() => onHand(p)} className="h-12">Hand it to {p.short}</Button></>
          : <><div className={cn(room, "text-muted-foreground")}>{turn ? (p.me ? `Your turn. ${people.filter((x) => x.signed).map((x) => x.short).join(" and ")} have signed.` : "Waiting for them to sign.") : p.me ? `You can sign when ${before?.short} has.` : `After ${before?.short}.`}</div>{turn && p.me ? <Button personOnly onClick={() => onSignMe(p)}>Sign as {p.name}</Button> : <span><Status kind="draft">{turn ? "Next" : people.indexOf(p) === people.length - 1 ? "Signs last" : "Not yet"}</Status></span>}</>}
    </section>
  )
}
function Ring({ value }: { value: number }) {
  const v = Math.round(value * 100), done = value >= 1
  return <svg width={40} height={40} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx={20} cy={20} r={16} strokeWidth={6} className="stroke-border" />{v > 0 && <circle cx={20} cy={20} r={16} strokeWidth={6} pathLength={100} strokeDasharray={`${v} 100`} transform="rotate(-90 20 20)" className={done ? "stroke-green" : "stroke-primary"} />}{done && <path d="M14 20.5l4 4 8-9" strokeWidth={2.5} className="stroke-green" />}</svg>
}

function Large({ sidebar, title, documents, document: open, onDocumentChange, onShowOlder, people, next, onHand, onSignMe, events, paper, onRemind, onChangePeople, onStop, onDownload, onOpenPaper, onPrint, onBack }: Inner) {
  const main = (
    <main className="@container flex min-h-svh min-w-0 flex-1 gap-5 bg-background px-5 pt-6.5 pb-7 text-sm text-foreground @min-[1100px]/main:px-8">
      <Card aria-label="Out for signing" className="w-81 shrink-0 gap-0 px-2.5 pt-4.5 pb-3 @max-[1180px]:hidden"><div className="flex items-center justify-between px-2.5 pb-2.5"><h2 className="text-lg/6 font-semibold">Out for signing</h2><span className="text-muted-foreground">{documents.filter((d) => d.progress < 1).length} open</span></div>{documents.map((d) => <Press key={d.id} aria-pressed={d.id === open} onClick={() => onDocumentChange(d)} className={cn("flex min-h-17 w-full cursor-pointer items-center gap-3 rounded-[34px] pr-3.5 pl-3 text-left", RING, d.id === open ? "bg-accent" : "hover:bg-muted")}><Ring value={d.progress} /><span className="min-w-0 flex-1"><b className="font-semibold">{d.title}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{d.who}. {d.state}</span></span></Press>)}{onShowOlder && <Button variant="secondary" onClick={onShowOlder} className="mx-1.5 mt-auto mb-1">Show older ones</Button>}</Card>
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-1.5">{sidebar && <SidebarToggle className="-ml-2.5" />}<IconButton icon={ChevronLeftIcon} label="Back to everything out for signing" onClick={onBack} className="-ml-2.5 @min-[1180px]:hidden" /><div><h1 className="text-3xl/9 font-semibold tracking-[-0.7px]">{title}</h1><p aria-live="polite" className="text-base/6 text-muted-foreground">{signSays(people)}</p></div></div><div className="flex flex-wrap items-center gap-2"><Button variant="secondary" disabled={!next} agentConfirm={`Reminds ${next?.name ?? "them"} to sign`} onClick={onRemind}><Icon icon={BellIcon} size={20} />Remind</Button><Button variant="secondary" onClick={onChangePeople}><Icon icon={UsersIcon} size={20} />Change who signs</Button><Button variant="destructive" personOnly onClick={onStop}>Stop it</Button></div></div>
        <div className="flex flex-wrap items-stretch gap-2">{people.map((p, i) => <React.Fragment key={p.id}>{i > 0 && <Icon icon={ChevronRightIcon} size={26} strokeWidth={2} className="self-center text-input @max-[900px]:hidden" />}<Person person={p} {...{ people, next, onHand, onSignMe }} /></React.Fragment>)}</div>
        <div className="flex flex-1 flex-wrap items-stretch gap-5">
          <Card aria-label="What happened, and when" className="flex-1 basis-90 gap-0 px-5 pt-4.5 pb-1.5"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg/6 font-semibold">What happened, and when</h2><Button variant="secondary" onClick={onDownload}><Icon icon={DownloadIcon} size={20} />Download the record</Button></div><ol>{events.map((e) => <li key={e.id} className={cn("flex min-h-14.75 items-center gap-3 border-t border-border", RISE)}><HueIcon icon={e.icon} hue={e.hue} size={38} iconSize={18} /><span className="min-w-0 flex-1"><b className="font-semibold">{e.title}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{e.detail}</span></span><span className="text-muted-foreground tabular-nums">{e.when}</span></li>)}</ol></Card>
          <Card aria-label="The paper" className="w-79 shrink-0 gap-0 px-5 py-4.5 @max-[1000px]:w-full"><h2 className="text-lg/6 font-semibold">The paper</h2><div className="my-3 flex-1 overflow-hidden rounded-[18px] bg-background px-5.5 py-5"><b className="mb-2.5 block text-[15px]/5 font-semibold">{paper.title}</b><p className="text-[13px]/5">{paper.text}</p></div><div className="flex gap-2"><Button variant="secondary" onClick={onOpenPaper} className="flex-1"><Icon icon={EyeIcon} size={20} />Open</Button><Button variant="secondary" onClick={onPrint} className="flex-1"><Icon icon={PrinterIcon} size={20} />Print</Button></div></Card>
        </div>
      </div>
    </main>
  )
  return sidebar ? <SidebarProvider foldBelow={1500} defaultCollapsed><div className="flex min-h-svh items-stretch">{sidebar}{main}</div></SidebarProvider> : main
}

function Phone({ title, people, next, onHand, onSignMe, events, onSendCopies, onBack, onMore }: Inner) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-base/5.5 text-foreground">
      <PhoneTop title={title} detail={signSays(people)} onBack={onBack} actions={onMore && <IconButton icon={MoreIcon} label="More" onClick={onMore} className="size-11" />} className="mx-auto w-full max-w-160" />
      <main className="mx-auto flex w-full max-w-160 flex-1 flex-col gap-3 px-4 pt-1.5 pb-5">
        <section aria-label="Who signs" className="flex flex-col gap-1 rounded-[32px] border border-border bg-card px-1.5 py-2">{people.map((p, i) => { const turn = next?.id === p.id; return <div key={p.id} className={cn("flex min-h-19 items-center gap-3 rounded-[26px] px-4 transition-colors duration-500 motion-reduce:transition-none", turn && p.here && "bg-violet-surface")}><Initials hue={p.hue} size={46} className={p.hue === "violet" ? HUE_SOFT : undefined}>{p.initials}</Initials><span className="min-w-0 flex-1"><b className="font-semibold">{p.me ? "You" : p.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{p.role}{p.signed ? !p.here && `, ${p.signed.when}` : p.here && `, ${p.here}`}{p.signed && p.here && `, ${p.here}`}</span></span>{p.signed ? <Status kind="normal">Signed</Status> : turn ? <b className={cn("font-semibold", p.here ? "text-violet-foreground" : "text-accent-foreground")}>Next</b> : <span className="text-muted-foreground">{i === people.length - 1 ? "Last" : "Not yet"}</span>}</div> })}</section>
        <section aria-label="What happened" className="rounded-[28px] border border-border bg-card px-4.5 pt-4 pb-1.5"><h2 className="mb-1.5 text-base/5.5 font-semibold">What happened</h2><ol>{events.map((e) => <li key={e.id} className="flex min-h-13.75 items-center gap-3 border-t border-border"><span className="min-w-0 flex-1">{e.short ?? e.title}</span><span className="text-muted-foreground tabular-nums">{e.when}</span></li>)}</ol></section>
      </main>
      <PhoneFoot className="justify-center *:w-full *:max-w-152">{!next ? <Button size="lg" agentConfirm="Sends everyone a copy" onClick={onSendCopies}>Send everyone a copy</Button> : next.here ? <Button size="lg" onClick={() => onHand(next)}>Hand it to {next.short}</Button> : next.me ? <Button size="lg" personOnly onClick={() => onSignMe(next)}>Sign as {next.name}</Button> : <p className="py-3.5 text-center text-muted-foreground">Waiting for {next.short}</p>}</PhoneFoot>
    </div>
  )
}

export { SignTogetherScreen, type SignTogetherScreenProps }
export type { SignDocument, SignEvent, SignPerson } from "../../shared/main/sign"
