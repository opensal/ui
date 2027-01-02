import * as React from "react"
import { View } from "react-native"

import { DoneBanner } from "@/components/opensal/patient/done-banner"
import { InsuranceCard } from "@/components/opensal/patient/insurance-card"
import { WhoPays } from "@/components/opensal/patient/who-pays"
import { BillIcon } from "@/components/opensal/shared/app-icons"
import { HILLS_WIDE } from "@/components/opensal/shared/art/clinic"
import { HILLS } from "@/components/opensal/shared/art/scenery"
import { DownloadIcon, EditIcon, LockIcon, MessageIcon, PlusIcon, PrinterIcon, ShareIcon } from "@/components/opensal/shared/icons"
import { CreditCardIcon } from "@/components/opensal/shared/main-icons"
import { Segmented } from "@/components/opensal/ui/segmented"
import { Text } from "@/components/opensal/ui/text"
import { toast } from "@/components/opensal/ui/toast"
import { CLINIC, source } from "@/data"
import type { Bill } from "@/data/source"
import { newKey, useApp } from "@/lib/app"
import { go, toRoot } from "@/lib/go"
import { printPaper, savePaper } from "@/lib/paper"
import { askAgain, useAsk } from "@/lib/use-ask"
import { InsuranceSheet } from "./insurance-sheet"
import { Answer, Card, List, LOST, Note, Nothing, Over, Page, Pairs, Press, RadioCards, Round, Row, Section, Tag, useSize, Wrong } from "./parts"
import { SharePaper } from "./sheets"

const useMoney = () => useAsk("money", source.money), tone = (b: Bill) => (b.status === "Paid" ? "good" as const : "wait" as const)
export function Bills() {
  const ask = useMoney(), { profile, setLetter } = useApp()
  return (
    <Page root title="Bills" narrow="read"><Answer ask={ask}>{(m) => { const next = m.bills.find((b) => b.open); return <>
      <View className="gap-3.5 rounded-panel bg-green-surface p-4.5"><Text>You owe</Text><Text className="text-3xl/9 font-semibold">{m.owed}</Text>{next ? <Press onPress={() => go(`/bill/${next.id}/pay`)}>Pay now</Press> : <Text>Nothing to pay. Thank you.</Text>}</View>
      <List>{m.bills.map((b) => <Row key={b.id} icon={BillIcon} hue="green" title={b.title} detail={b.detail} end={<Tag tone={tone(b)}>{b.status}</Tag>} says={b.status} onPress={() => go(`/bill/${b.id}`)} />)}</List>
    </> }}</Answer><List><Row icon={CreditCardIcon} hue="amber" title="Insurance card" detail={profile.insurer} onPress={() => go("/insurance")} /><Row icon={MessageIcon} hue="violet" title="Ask about a bill" onPress={() => { setLetter({ to: "billing", text: "About my bill: " }); go("/new-message") }} /></List></Page>
  )
}
/** One bill, or a page that says it is not there. */
function With({ id, title, children }: { id: string; title: string; children: (bill: Bill, money: NonNullable<ReturnType<typeof useMoney>["data"]>) => React.ReactNode }) {
  const ask = useMoney(), b = ask.data?.bills.find((x) => x.id === id)
  return b ? <>{children(b, ask.data!)}</> : <Page title={title} from="/bills">{ask.data ? <Nothing title="There is nothing here">It may be gone, or the link is old.</Nothing> : <Answer ask={ask}>{() => null}</Answer>}</Page>
}
const billPaper = (b: Bill) => ({ title: b.title, lines: [CLINIC.name, b.detail, ...b.lines, ["Left to pay", b.owed] as const] })
export const OneBill = ({ id }: { id: string }) => <With id={id} title="Bill">{(b) => <BillPage bill={b} />}</With>
function BillPage({ bill: b }: { bill: Bill }) {
  const { setLetter } = useApp(), [over, setOver] = React.useState(false), [parts, setParts] = React.useState(b.parts[b.parts.length - 1]?.id ?? ""), [wrong, setWrong] = React.useState<string | null>(null)
  const setUp = async () => { try { await source.payInParts(b.id, parts); setOver(false); askAgain(); toast.success("Set up. First part today") } catch { setWrong(LOST) } }
  return <><Page title="Bill" narrow="read" from="/bills" aside={<Round icon={DownloadIcon} label="Save a copy" onPress={() => savePaper(billPaper(b))} />} footer={b.open ? <>{!!b.parts.length && <Press tone="plain" onPress={() => setOver(true)}>Pay in parts</Press>}<Press onPress={() => go(`/bill/${b.id}/pay`)}>{`Pay ${b.owed}`}</Press></> : <Press onPress={() => go(`/bill/${b.id}/receipt`)}>See receipt</Press>}>
    <WhoPays label={b.open ? "You owe" : "Left to pay"} amount={b.owed} badge={<Tag tone={tone(b)}>{b.status}</Tag>} insurance={b.shares.insurance} you={b.shares.you} lines={b.lines.map(([label, amount]) => ({ label, amount }))} note={`${b.detail}, ${b.title}`} />
    <Section title="Why this much?"><Text>{b.why}</Text></Section><List><Row icon={MessageIcon} hue="violet" title="This does not look right" onPress={() => { setLetter({ to: "billing", text: `About my bill, ${b.title}: ` }); go("/new-message") }} /></List>
  </Page><Over open={over} onClose={() => setOver(false)} title="Pay in parts" footer={<Press onPress={setUp}>Set it up</Press>}><RadioCards label="How many parts" options={b.parts.map((p) => ({ value: p.id, label: p.label, detail: p.detail }))} value={parts} onChange={setParts} /><Text className="text-sm/5 text-muted-foreground">No extra cost. Your card is charged on the same day each month.</Text><Wrong>{wrong}</Wrong></Over></>
}
export const Pay = ({ id }: { id: string }) => <With id={id} title="Pay">{(b, m) => <PayPage bill={b} cards={m.cards} />}</With>
function PayPage({ bill: b, cards }: { bill: Bill; cards: { id: string; name: string; detail: string }[] }) {
  const [amount, setAmount] = React.useState(b.amounts[0]?.id ?? ""), [card, setCard] = React.useState(cards[0]?.id ?? ""), [adding, setAdding] = React.useState(false), [wrong, setWrong] = React.useState<string | null>(null), [busy, setBusy] = React.useState(false), key = React.useRef(newKey()), now = b.amounts.find((a) => a.id === amount)
  const pay = async () => { if (!card) return setWrong("Add a card first."); setBusy(true); try { await source.pay(b.id, amount, card, key.current); askAgain(); toRoot("/bills"); go(`/bill/${b.id}/receipt`) } catch { setWrong("The payment did not go through. Nothing was taken. Try again.") } finally { setBusy(false) } }
  const add = async () => { try { const id = await source.addCard(); askAgain(); setCard(id); setAdding(false); toast.success("Sample card added") } catch { setWrong(LOST); setAdding(false) } }
  if (!now) return <Page title="Pay" narrow="read" from="/bills"><Note tone="good" title="Nothing to pay">This bill is paid. Thank you.</Note></Page>
  return <><Page title="Pay" narrow="read" from={`/bill/${b.id}`} footer={<Press person icon={LockIcon} disabled={busy} onPress={pay}>{`Pay ${now.amount}`}</Press>}>
    <View><Text className="text-muted-foreground">{b.title}</Text><Text className="text-3xl/9 font-semibold">{now.amount}</Text></View>
    <Section title="How much"><Segmented answer size="lg" aria-label="How much" options={b.amounts.map((a) => ({ value: a.id, label: a.label }))} value={amount} onValueChange={setAmount} /></Section>
    <Section title="Pay with"><RadioCards label="Pay with" options={cards.map((c) => ({ value: c.id, label: c.name, detail: c.detail }))} value={card} onChange={setCard} /></Section><Press tone="plain" icon={PlusIcon} onPress={() => setAdding(true)}>Use another card</Press><Wrong>{wrong}</Wrong>
    <Text className="text-sm/5 text-muted-foreground">Your card details go straight to the payment company. The clinic never sees them.</Text>
  </Page><Over open={adding} onClose={() => setAdding(false)} title="Another card" footer={<><Press tone="plain" onPress={() => setAdding(false)}>Cancel</Press><Press onPress={add}>Add the sample card</Press></>}><Note icon={LockIcon} title="The payment company asks for your card">In your app its own secure form opens here. Card numbers never go through this app.</Note></Over></>
}
export const Receipt = ({ id }: { id: string }) => <With id={id} title="Receipt">{(b) => <ReceiptPage bill={b} />}</With>
function ReceiptPage({ bill: b }: { bill: Bill }) {
  const { tablet } = useSize(), r = b.receipt, paper = { title: r ? `Receipt ${r.number}` : "Receipt", lines: [CLINIC.name, ...(r ? [["Amount", r.amount], ["Paid with", r.card], ["For", b.title]] as const : [])] }
  return <Page title="Receipt" narrow="read" onBack={() => toRoot("/bills")} aside={r && <Round icon={PrinterIcon} label="Print" onPress={() => printPaper(paper)} />} footer={<>{r && <Press tone="plain" icon={DownloadIcon} onPress={() => savePaper(paper)}>Save a copy</Press>}<Press onPress={() => toRoot("/bills")}>Done</Press></>}>{r ? <><DoneBanner picture={HILLS} wide={HILLS_WIDE} title="Paid, thank you" sceneClassName={tablet ? "rounded-panel" : "-mx-4"}>We emailed your receipt to you.</DoneBanner><Card><Pairs pairs={[["Amount", r.amount], ["Paid with", r.card], ["Receipt number", r.number], ["For", b.title]]} /></Card></> : <Note title="No receipt for this bill" />}</Page>
}
export function Insurance() {
  const { profile } = useApp(), ask = useMoney(), [over, setOver] = React.useState<"edit" | "share" | null>(null), close = () => setOver(null), back = { title: "For doctors and pharmacies", lines: ["Call (555) 010-0188", "Payer number DEMO1"] }
  return <><Page title="Insurance card" narrow="read" from="/bills"><InsuranceCard company={profile.insurer} name={profile.name} member={profile.member} group={profile.group} back={back} /><Text className="text-center text-sm/5 text-muted-foreground">Press the card to turn it over</Text>
    <List><Row icon={EditIcon} title="Change insurance" onPress={() => setOver("edit")} /><Row icon={ShareIcon} hue="green" title="Show it to a pharmacy" onPress={() => setOver("share")} /></List>
    <Answer ask={ask}>{({ year }) => <Card><View className="flex-row justify-between gap-3"><Text className="shrink font-semibold">You paid this year</Text><Text>{year.words}</Text></View><View role="progressbar" accessible aria-label="You paid this year" aria-valuetext={year.words} aria-valuemin={0} aria-valuemax={year.limit} aria-valuenow={year.paid} className="h-5.5 flex-row gap-1"><View className="rounded-md bg-primary" style={{ flexGrow: year.paid, flexBasis: 0 }} /><View className="rounded-md bg-muted" style={{ flexGrow: year.limit - year.paid, flexBasis: 0 }} /></View><Text className="text-sm/5 text-muted-foreground">{year.note}</Text></Card>}</Answer>
  </Page>{over === "edit" && <InsuranceSheet open onClose={close} />}<SharePaper open={over === "share"} onClose={close} paper={{ title: "Insurance card", lines: [profile.insurer, ["Name", profile.name], ["Member", profile.member], ["Group", profile.group], ...back.lines] }} /></>
}
