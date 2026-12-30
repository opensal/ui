"use client"

import * as React from "react"

import { PlayIcon } from "../../shared/app-icons"
import { CheckIcon, ChevronLeftIcon, FileIcon } from "../../shared/icons"
import { HandIcon, LanguageIcon, TypeIcon } from "../../shared/main-icons"
import type { Hue } from "../../shared/main/hue"
import { sameName, signState } from "../../shared/main/sign"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { HUES, IconButton, InkPad, PhoneFoot, PillButton, POP, Press, RING, RISE, TOP, useWide } from "./parts"

type SignPart = { id: string; title: string; text: string; hue: Hue; /** A drawing of it, as wide as you are told. */ picture: (width: number) => React.ReactNode }
type SignWordsScreenProps = {
  title: string
  detail?: string
  logo?: React.ReactNode
  parts: SignPart[]
  signer: { name: string; short: string }
  /** Who answers questions, such as "Dr. Test". */
  doctor: string
  /** "28 December 2026", under the line. */
  date: string
  language?: string
  onLanguage?: () => void
  onReadAloud?: (part: SignPart) => void
  onFullPaper: () => void
  /** Someone they can ask right now. */
  helper?: { title: string; detail: string; action: string; onCall: () => void }
  /** A question holds the signature back until it is taken away again. */
  onQuestion?: (part: SignPart, asked: boolean) => void
  onBack: () => void
  /** Called when a person has read every part, has no open question, and signs. */
  onSign: (signature: { ink?: string; name?: string }) => unknown
  onDecline: () => unknown
}

function useSigning({ parts, signer, doctor, onQuestion, onSign }: SignWordsScreenProps) {
  const [at, setAt] = React.useState(0), [read, setRead] = React.useState<string[]>([]), [asked, setAsked] = React.useState<string[]>([]), [signed, setSigned] = React.useState(false)
  const [ink, setInk] = React.useState(""), [name, setName] = React.useState(""), [mode, setMode] = React.useState<"draw" | "type">("draw"), [wrong, setWrong] = React.useState(false)
  const part = parts[at] as SignPart | undefined, state = signState(parts.length, read.length, asked.length, doctor)
  return {
    at, setAt: (n: number) => setAt(n), part, read, asked, signed, state, ink, setInk, name, mode, setMode, wrong,
    setName: (v: string) => { setName(v); setWrong(false) }, clear: () => { setInk(""); setName(""); setWrong(false) },
    understand: () => { if (part) setRead((r) => (r.includes(part.id) ? r : [...r, part.id])); setAt(at + 1) },
    ask: () => { if (!part) return; const on = !asked.includes(part.id); setAsked(on ? [...asked, part.id] : asked.filter((a) => a !== part.id)); onQuestion?.(part, on) },
    can: state.ok && (mode === "draw" ? !!ink : !!name.trim()),
    sign: () => { if (!state.ok) return; if (mode === "type" && !sameName(name, signer.name)) return setWrong(true); setSigned(true); return onSign(mode === "draw" ? { ink } : { name: name.trim() }) },
  }
}
type Signing = ReturnType<typeof useSigning>

/** A consent in plain words: one idea at a time with a picture, then the signature. */
function SignWordsScreen(props: SignWordsScreenProps) {
  const [ref, wide] = useWide(1000), s = useSigning(props)
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...props} s={s} /> : <Phone {...props} s={s} />}</div>
}
type Inner = SignWordsScreenProps & { s: Signing }

const askLabel = (s: Signing, doctor: string) => (s.part && s.asked.includes(s.part.id) ? `We will ask ${doctor}` : "I have a question")
function TypeName({ s, signer }: { s: Signing; signer: SignWordsScreenProps["signer"] }) {
  const id = React.useId()
  return <div><label htmlFor={id} className="text-base font-semibold">Your full name</label><input id={id} data-person-only="" autoComplete="name" value={s.name} onChange={(e) => s.setName(e.target.value)} aria-invalid={s.wrong || undefined} className={cn("mt-2 h-15 w-full rounded-full border border-input bg-card px-6 text-2xl aria-invalid:border-destructive", RING)} />{s.wrong && <p role="alert" className="mt-2 text-base text-destructive">Type your name as it is on the form: {signer.name}</p>}</div>
}

function Large({ s, title, detail, logo, parts, signer, doctor, date, language, onLanguage, onReadAloud, onFullPaper, helper, onDecline }: Inner) {
  const [big, setBig] = React.useState(false), tab = (i: number, label: string, done: boolean) => { const on = s.at === i; return <Press key={label} aria-pressed={on} onClick={() => s.setAt(i)} className={cn("flex min-h-13 w-full cursor-pointer items-center gap-2.5 rounded-full pr-4 pl-2.5 text-left text-base/5.5 font-semibold transition-colors duration-500 motion-reduce:transition-none", RING, on ? "bg-accent text-accent-foreground" : "text-status-draft hover:bg-muted")}><span className={cn("flex size-8.5 shrink-0 items-center justify-center rounded-full text-on-solid", done ? "bg-green-solid" : on ? "bg-primary text-primary-foreground" : "bg-navy-light")}>{done ? <Icon icon={CheckIcon} size={17} strokeWidth={2.4} label="Read" /> : i + 1}</span>{label}</Press> }
  return (
    <div className="flex min-h-svh flex-col bg-background text-sm text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-3 px-8 pt-5 pb-4"><div className="flex items-center gap-3">{logo}<div><h1 className="text-xl/6.5 font-semibold">{title}</h1><p className="text-muted-foreground">{detail}</p></div></div><div className="flex items-center gap-2">{onLanguage && <Button variant="secondary" aria-label={`Language, ${language}`} onClick={onLanguage}><Icon icon={LanguageIcon} size={20} />{language}</Button>}<Button variant="secondary" aria-pressed={big} onClick={() => setBig(!big)}><Icon icon={TypeIcon} size={20} />{big ? "Smaller words" : "Bigger words"}</Button><Button variant="secondary" onClick={onFullPaper}><Icon icon={FileIcon} size={20} />Read the full paper</Button></div></header>
      <main className="flex min-h-0 flex-1 gap-6 px-8 pt-1 pb-8">
        <div className="flex w-59 shrink-0 flex-col gap-1"><nav aria-label="Parts" className="flex flex-col gap-1">{parts.map((p, i) => tab(i, p.title, s.read.includes(p.id)))}{tab(parts.length, "Sign", s.signed)}</nav>{helper && <div className="mt-auto rounded-[24px] border border-border bg-card px-4 py-3.5"><b className="font-semibold">{helper.title}</b><p className="mt-0.5 mb-2.5 text-[13px]/4.5 text-muted-foreground">{helper.detail}</p><Button variant="secondary" onClick={helper.onCall} className="w-full"><Icon icon={HandIcon} size={20} />{helper.action}</Button></div>}</div>
        {s.part ? <section aria-live="polite" aria-label={s.part.title} style={big ? { zoom: 1.2 } : undefined} className={cn("flex min-w-0 flex-1 gap-6 rounded-[36px] px-12 py-10 transition-colors duration-500 motion-reduce:transition-none", HUES[s.part.hue].surface)}><div className="flex min-w-0 flex-1 flex-col"><h2 className="text-[50px]/14 font-bold tracking-[-1.7px] @max-[1200px]/main:text-[42px]/12">{s.part.title}</h2><p className="mt-4 max-w-110 text-[22px]/8">{s.part.text}</p>{onReadAloud && <PillButton onClick={() => onReadAloud(s.part!)} className={cn("mt-4.5 -ml-3.5 self-start text-base/5 hover:bg-card", HUES[s.part.hue].text)}><Icon icon={PlayIcon} size={20} />Read it to me</PillButton>}<div className="mt-auto flex flex-wrap items-center gap-2.5 pt-6"><Button personOnly onClick={s.understand} className="h-14 px-7.5 text-[17px]/5">I understand</Button><Button variant="secondary" aria-pressed={s.asked.includes(s.part.id)} onClick={s.ask} className="h-14 bg-card px-6 text-[17px]/5">{askLabel(s, doctor)}</Button></div></div><div className="flex w-110 shrink-0 items-center justify-center @max-[1200px]/main:w-80"><div key={s.part.id} className={cn(RISE, "@max-[1200px]/main:origin-center @max-[1200px]/main:scale-75")}>{s.part.picture(430)}</div></div></section>
          : s.signed ? <Signed signer={signer} onRead={() => s.setAt(0)} />
            : <section aria-label="Sign" className={cn("flex min-w-0 flex-1 flex-col rounded-[36px] border border-border bg-card px-12 py-9", RISE)}><h2 className="text-[42px]/12 font-bold tracking-[-1.4px]">Sign if you agree</h2><p aria-live="polite" className="mt-2 text-lg/6.5 text-muted-foreground">{s.state.text}</p><div className="mt-5.5 flex items-center justify-between"><Segmented aria-label="How to sign" value={s.mode} onValueChange={s.setMode} options={[{ value: "draw", label: "Draw" }, { value: "type", label: "Type" }]} className="w-66.5 *:h-10" /><PillButton onClick={s.clear}>Clear</PillButton></div>
              {s.mode === "draw" ? <InkPad value={s.ink} onValueChange={s.setInk} label="Your signature" hint="Draw your name here" hintClassName="bottom-22.5 left-12 text-xl/5" strokeWidth={4} className="mt-3.5 mb-5 min-h-60 flex-1 rounded-[28px] bg-background"><span aria-hidden="true" className="absolute inset-x-12 bottom-18 h-px bg-input" /><span className="absolute bottom-9 left-12 text-muted-foreground">{signer.name}, {date}</span></InkPad> : <div className="mt-3.5 mb-5 flex-1"><TypeName s={s} signer={signer} /></div>}
              <div className="flex flex-wrap items-center gap-2.5"><Button personOnly disabled={!s.can} onClick={s.sign} className="h-14 px-8.5 text-[17px]/5">I agree and sign</Button><Button variant="secondary" personOnly onClick={onDecline} className="h-14 px-6 text-[17px]/5">I do not want this</Button></div></section>}
      </main>
    </div>
  )
}
const Done = () => <span className="flex size-28 items-center justify-center rounded-[48px] bg-green-solid text-on-solid"><Icon icon={CheckIcon} size={56} strokeWidth={2.2} /></span>
const Signed = ({ signer, onRead }: { signer: SignWordsScreenProps["signer"]; onRead: () => void }) => <section role="status" className={cn("flex min-w-0 flex-1 flex-col items-center justify-center rounded-[36px] bg-green-surface text-center", POP)}><Done /><h2 className="mt-5 text-[44px]/12.5 font-bold tracking-[-1.4px]">Signed. Thank you, {signer.short}.</h2><p className="mt-2 text-[19px]/7">Your copy is on its way to you. You can still change your mind.</p><Button variant="secondary" onClick={onRead} className="mt-5.5 h-13 bg-card px-6.5">See what I signed</Button></section>

function Phone({ s, parts, signer, doctor, onReadAloud, onFullPaper, onBack, onDecline }: Inner) {
  if (s.signed && !s.part) return <main role="status" className={cn("flex min-h-svh flex-col items-center justify-center bg-green-surface px-7 text-center text-foreground", POP)}><Done /><h1 className="mt-5 text-[34px]/10 font-bold tracking-[-1px]">Signed. Thank you, {signer.short}.</h1><p className="mt-2 text-lg/6.5">Your copy is on its way. You can still change your mind.</p><Button variant="secondary" size="lg" onClick={() => s.setAt(0)} className="mt-5.5 bg-card">See what I signed</Button></main>
  if (s.part) { const hue = HUES[s.part.hue]; return (
    <div className={cn("flex min-h-svh flex-col text-base/5.5 text-foreground transition-colors duration-500 motion-reduce:transition-none", hue.surface, TOP)}>
      <header className="flex shrink-0 items-center gap-3 pt-[calc(var(--top)+5px)] pr-5 pl-2"><IconButton icon={ChevronLeftIcon} size={24} label="Back" onClick={() => (s.at ? s.setAt(s.at - 1) : onBack())} className={cn("size-11", hue.text)} /><div role="img" aria-label={`Part ${s.at + 1} of ${parts.length}`} className={cn("flex min-w-0 flex-1 items-center gap-1.5", hue.text)}>{parts.map((p, i) => <span key={p.id} className={cn("h-2.5 flex-1 rounded-full transition-colors duration-500 motion-reduce:transition-none", i <= s.at ? "bg-current" : "bg-card")} />)}</div>{onReadAloud && <IconButton icon={PlayIcon} size={22} label="Read it to me" onClick={() => onReadAloud(s.part!)} className={cn("size-11", hue.text)} />}</header>
      <main aria-live="polite" className="mx-auto flex w-full max-w-160 flex-1 flex-col"><div className="flex flex-1 items-center justify-center overflow-hidden py-3"><div key={s.part.id} className={RISE}>{s.part.picture(258)}</div></div><div className="px-5.5 pb-5"><h1 className="text-4xl/10.25 font-bold tracking-[-1.1px]">{s.part.title}</h1><p className="mt-2 min-h-27 text-[19px]/6.75">{s.part.text}</p></div></main>
      <PhoneFoot className="flex-col items-center border-t-0 pt-3.5"><Button size="lg" personOnly onClick={s.understand} className="w-full max-w-152">I understand</Button><Button variant="secondary" size="lg" aria-pressed={s.asked.includes(s.part.id)} onClick={s.ask} className="w-full max-w-152">{askLabel(s, doctor)}</Button></PhoneFoot>
    </div>
  ) }
  return (
    <div className={cn("flex min-h-svh flex-col bg-background text-base/5.5 text-foreground", TOP)}>
      <main className={cn("mx-auto flex w-full max-w-160 flex-1 flex-col px-5 pt-[calc(var(--top)+17px)] pb-5", RISE)}><h1 className="text-[34px]/10 font-bold tracking-[-1px]">Sign if you agree</h1><p aria-live="polite" className="mt-1.5 text-muted-foreground">{s.state.text}</p>
        {s.mode === "draw" ? <InkPad value={s.ink} onValueChange={s.setInk} label="Your signature" hint="Draw your name here" hintClassName="inset-0 flex items-center justify-center" strokeWidth={8} className="mt-5 h-57.5 rounded-[28px] border border-border bg-card" /> : <div className="mt-5 min-h-57.5"><TypeName s={s} signer={signer} /></div>}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-1"><PillButton onClick={() => s.setMode(s.mode === "draw" ? "type" : "draw")} className="-ml-4 h-11 text-base/5 text-accent-foreground">{s.mode === "draw" ? "Type my name" : "Draw my name"}</PillButton><PillButton onClick={onFullPaper} className="h-11 text-base/5 text-accent-foreground">The full paper</PillButton><PillButton onClick={s.clear} className="-mr-4 h-11 text-base/5">Clear</PillButton></div><Press personOnly onClick={onDecline} className={cn("mt-1 h-11 cursor-pointer self-center rounded-full px-4 font-semibold text-muted-foreground", RING)}>I do not want this</Press></main>
      <PhoneFoot className="flex-col items-center border-t-0 pt-3.5"><Button size="lg" personOnly disabled={!s.can} onClick={s.sign} className="w-full max-w-152">I agree and sign</Button><Button variant="secondary" size="lg" onClick={() => s.setAt(0)} className="w-full max-w-152">Read it again</Button></PhoneFoot>
    </div>
  )
}

export { SignWordsScreen, type SignPart, type SignWordsScreenProps }
