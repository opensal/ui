import * as React from "react"
import { ArrowRightIcon, MoonIcon, SunIcon } from "@/components/opensal/shared/icons"
import { RefreshIcon, SmartphoneIcon } from "@/components/opensal/shared/app-icons"
import { ShapeProvider, type Shape } from "@/components/opensal/shared/shape"
import { CodeBlock } from "@/components/opensal/site/code-block"
import { DeviceFrame } from "@/components/opensal/site/device-frame"
import { ExampleFrame, type FrameWidth } from "@/components/opensal/site/example-frame"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { type Details, details, docAt, type Doc, example, nearOf, RULES, sourceOf } from "../content"
import { AgentLogo } from "../agents"
import { Both } from "../both"
import { ONE_PAGE } from "../routes"
import { setDark, useDark, useSiteLook } from "../theme"
import { EXAMPLES } from "../more-examples"
import { Tile } from "../tile"
import { Catch, Facts, go, H2, H3, Note, P, pill, Promises, Run, Words } from "../ui"

export interface ItemData { more: Details; source: string | null; Live: React.ComponentType | null; others: { title: string; detail: string; source: string; Live: React.ComponentType }[] }
export async function load(doc: Doc): Promise<ItemData> {
  const found = doc.kind === "web" ? example(doc.name) : null, [more, source, live, others] = await Promise.all([details(doc), found?.source(), found?.load(), Promise.all((doc.kind === "web" ? EXAMPLES[doc.name] ?? [] : []).map(async ([other, title, detail]) => { const e = example(other)!, [code, made] = await Promise.all([e.source(), e.load()]); return { title, detail, source: code, Live: made.default } }))])
  return { more, source: source ?? more.code, Live: live?.default ?? null, others }
}
const SHAPES: { value: Shape; label: string }[] = [{ value: "pill", label: "Pill" }, { value: "rounded", label: "Rounded" }]
const PhonePicture = ({ name, alt }: { name: string; alt: string }) => <Both src={(t) => `phones/${name}-${t}.webp`} alt={alt} width={780} height={1688} className="h-auto w-full" />

function Live({ doc, data }: { doc: Doc; data: ItemData }) {
  const dark = useDark(), site = useSiteLook(), [own, setShape] = React.useState<Shape | null>(null), shape = own ?? site.shape, [run, setRun] = React.useState(0), Now = data.Live!
  const alone = (_: FrameWidth) => { const what = `${shape === "rounded" ? "rounded-" : ""}${doc.name}`; return ONE_PAGE ? `?${dark ? "dark" : "light"}#only-${what}` : `/preview?${dark ? "dark" : "light"}#${what}` }
  return (
    <ExampleFrame titleId="live-example" fixed={!doc.wide} page={alone} stageClassName={doc.wide ? "[&>*]:w-full" : undefined}
      tools={<>{doc.pill && <Segmented size="sm" className="max-sm:hidden" aria-label="Shape" options={SHAPES} value={shape} onValueChange={setShape} />}<Button size="icon" variant="ghost" aria-label={dark ? "Use light colors" : "Use dark colors"} onClick={(e) => { void setDark(!dark, e.currentTarget) }}><Icon icon={dark ? SunIcon : MoonIcon} /></Button><Button size="icon" variant="ghost" aria-label="Start the example again" onClick={() => setRun(run + 1)}><Icon icon={RefreshIcon} /></Button></>}
      footer={data.source && <CodeBlock code={data.source} label="Example code" numbers fold={4} className="rounded-none border-0" />}>
      <div data-testid="example" data-private="" className="contents text-sm"><Catch key={`${doc.name}${run}`}><ShapeProvider shape={shape}><Now /></ShapeProvider></Catch></div>
    </ExampleFrame>
  )
}
const Other = ({ title, detail, source, Live: Now }: ItemData["others"][number]) => <section className="flex flex-col gap-3"><div><H3>{title}</H3><p className="text-base/6.5 text-muted-foreground">{detail}</p></div><ExampleFrame title={title} bare fixed stageClassName="min-h-0" footer={<CodeBlock code={source} label={`${title} code`} numbers fold={0} className="rounded-none border-0" />}><div data-private="" className="contents text-sm"><Catch><Now /></Catch></div></ExampleFrame></section>
function OnPhone({ doc, data }: { doc: Doc; data: ItemData }) {
  const pictures = doc.screens ?? (doc.phone ? [{ picture: doc.phone, name: "" }] : [])
  if (!pictures.length) return data.source ? <CodeBlock code={data.source} label="Example code" numbers fold={12} /> : null
  return (
    <ExampleFrame title="On a phone" titleId="on-a-phone" fixed tone="blue" stageClassName="flex-wrap items-start gap-8 lg:flex-nowrap lg:gap-6" footer={data.source && <CodeBlock code={data.source} label="Example code" numbers fold={4} className="rounded-none border-0" />}>
      <div data-testid="example" className="contents">{pictures.map((s) => <figure key={s.picture} className="flex min-w-0 flex-col items-center gap-3"><DeviceFrame className="w-61"><PhonePicture name={s.picture} alt={`${doc.title}${s.name && `, ${s.name.toLowerCase()}`}, on a phone, with made-up data`} /></DeviceFrame>{s.name && <figcaption className="text-base/6 font-semibold">{s.name}</figcaption>}</figure>)}</div>
    </ExampleFrame>
  )
}
const told = (props: { about?: string }[]) => props.some((p) => p.about)
function PropTables({ more, title }: { more: Details; title: string }) {
  const parts = more.parts.filter((p) => p.props.length || p.about)
  return <>
    {parts.length > 0 && <H2>Props</H2>}
    {parts.map((part) => <section key={part.name} className="flex flex-col gap-3">
      {(parts.length > 1 || part.about) && <div>{parts.length > 1 && <H3 id={`prop-${part.name}`}>{part.name}</H3>}{part.about && <P>{part.about}</P>}</div>}
      {part.props.length > 0 && <Facts head={told(part.props) ? ["Name", "Type", "What it does"] : ["Name", "Type"]} columns={told(part.props) ? "md:grid-cols-[180px_minmax(0,1fr)_minmax(0,1.3fr)]" : "md:grid-cols-[230px_minmax(0,1fr)]"} rows={part.props.map((p) => ({ name: p.name, note: p.required ? "Needed" : undefined, cells: [<code key="t" className="font-mono text-[13px]/5.5 break-words text-muted-foreground">{p.type}</code>, ...(told(part.props) ? [p.about ? <Words key="a">{p.about}</Words> : null] : [])] }))} />}
    </section>)}
    {more.functions.length > 0 && <><H2>Functions</H2>{more.functions.map((f) => <section key={f.name} className="flex flex-col gap-2"><CodeBlock plain label={f.name} code={f.signature} />{f.about && <P>{f.about}</P>}</section>)}</>}
    {more.types.length > 0 && <><H2>Shapes</H2><CodeBlock label={`${title} shapes`} code={more.types.map((t) => t.text).join("\n\n")} fold={18} /></>}
  </>
}

export default function Item({ doc, data }: { doc: Doc; data: ItemData }) {
  const twin = doc.twin ? docAt(doc.twin) : undefined, three = nearOf(doc)
  return <>
    {doc.kind === "web" ? data.Live && <Live doc={doc} data={data} /> : <OnPhone doc={doc} data={data} />}
    {doc.kind === "native" && (doc.phone || doc.screens) && <Note icon={SmartphoneIcon} tone="blue" action={<a href="/docs/installation/expo" className={pill("card")}>Set up Expo</a>}><b className="font-semibold">See it on your own phone.</b> Run the example app and open this screen from its list.</Note>}
    {RULES[doc.name] && <><H2>What you can count on</H2><Promises items={RULES[doc.name]} /></>}
    {doc.group === "Data and agents" && <a className={go} href={doc.name === "clinical-agent" ? "/docs/build/ai-agents" : doc.name === "data-clinikapi" ? "/docs/data/clinikapi" : doc.name === "data-fhir" ? "/docs/data/fhir" : doc.name === "smart-auth" ? "/docs/data/smart-on-fhir" : "/docs/data"}>How to use it: {doc.name === "clinical-agent" ? "AI agents in your app" : doc.name === "data-clinikapi" ? "ClinikAPI" : doc.name === "data-fhir" ? "FHIR" : doc.name === "smart-auth" ? "SMART on FHIR" : "Any backend"}<Icon icon={ArrowRightIcon} /></a>}
    <H2>Add it</H2>
    <Run>{`npx @opensal/ui@latest add ${doc.name}`}</Run>
    {doc.kind === "native" ? <P>In a project set up for React Native, this adds the phone version.</P> : twin && twin.name !== doc.name ? <P>{`In a React Native app, the item is \`${twin.name}\`.`}</P> : null}
    {data.others.length > 0 && <><H2>Examples</H2>{data.others.map((o) => <Other key={o.title} {...o} />)}</>}
    <PropTables more={data.more} title={doc.title} />
    <H2>Where it is</H2>
    <div className="flex flex-wrap gap-2.5"><a href={sourceOf(doc)} className={pill()}><AgentLogo id="github" size={18} />Source on GitHub</a>{twin && <a href={twin.path} className={pill()}>{doc.kind === "web" ? "React Native version" : "Web version"}</a>}</div>
    {three.length > 0 && <><H2>Goes well with</H2><div className="grid gap-x-5.5 gap-y-7 sm:grid-cols-3">{three.map((d) => <Tile key={d.path} doc={d} />)}</div></>}
  </>
}
