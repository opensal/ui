import * as React from "react"
import { Pressable, ScrollView, TextInput, View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { COVERAGE, RELATION, type Claim } from "../../shared/claims/claim"
import { BOXES, checkCms1500, COLUMNS, electronicCopy, fromCms1500, LETTERS, LINES, type ClaimCheck, type Cms1500Form, type KnownFacts } from "../../shared/claims/cms-1500"
import { AlertCircleIcon, CheckIcon, ChevronRightIcon } from "../../shared/icons"
import { SIGN_HEIGHT, SIGN_WIDTH, type Signature } from "../../shared/signature"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Sheet } from "../ui/dialog"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { Segmented } from "../ui/segmented"
import { Text } from "../ui/text"
import { B, Bad, Part, Small, useWork } from "./insurance-parts"
import { Tag } from "./tag"

type Cms1500Props = {
  /** What each box says. Make it from a claim with `toCms1500`. */ form: Cms1500Form
  /** Printed at the top. */ payer: string; payerAddress?: string
  /** The clinician's name over box 31, and their signature when there is one. */ doctor?: string; signature?: Signature
  /** Leave it out to only show the form. */ onChange?: (key: string, value: string) => void
  /** The box to look at. On a phone its part of the form opens. */ box?: string; onBox?: (box: string) => void
  /** Boxes that need another look. */ wrong?: string[]; className?: string
}
type Spot = React.ComponentRef<typeof View>
type Places = React.RefObject<Record<string, Spot | null>>
/** The parts of the form on a phone, in the order somebody fills it in. */
const PARTS = [
  { id: "patient", name: "Patient", boxes: ["1", "1a", "2", "3", "5", "6", "12", "13"] }, { id: "plan", name: "Plan", boxes: ["4", "7", "11", "11d", "9"] }, { id: "problem", name: "Problem", boxes: ["10", "14", "15", "16", "18"] },
  { id: "care", name: "Care", boxes: ["21", "17", "19", "20", "22", "23"] }, { id: "services", name: "Services", boxes: ["24", "24J"] }, { id: "clinic", name: "Clinic", boxes: ["25", "26", "27", "28", "29", "31", "32", "33"] },
] as const
const partOf = (box?: string) => PARTS.find((p) => (p.boxes as readonly string[]).includes(box ?? ""))?.id

/** One line of the form. It is kept apart so that typing in one box draws only that box again. */
const Blank = React.memo(function Blank({ name, value, field, onChange, paper, className, width }: { name: string; value: string; field: string; onChange?: (key: string, value: string) => void; paper: boolean; className?: string; width?: number }) {
  return <TextInput accessibilityLabel={name} value={value} editable={!!onChange} maxLength={80} autoComplete="off" autoCorrect={false} spellCheck={false} autoCapitalize="characters" onChangeText={(v) => onChange?.(field, v)} style={paper && width ? { width, flexGrow: 0, flexShrink: 0, flexBasis: "auto" } : undefined} className={cn("min-w-0 flex-1 py-0 font-mono text-foreground uppercase", paper ? "h-8 rounded-[6px] px-0.5 text-[13px] font-medium focus:bg-accent" : "h-11 rounded-[12px] border border-input bg-card px-2.5 text-base font-medium focus:border-ring", !paper && !onChange && "border-border bg-background", className)} />
})
function Mark({ signature, signer }: { signature: Signature; signer: string }) {
  const theme = useTheme(), color = signature.ink === "blue" ? theme.blueForeground : theme.foreground
  return signature.kind === "drawn" ? <Svg width={150} height={44} viewBox={`20 20 ${SIGN_WIDTH - 40} ${SIGN_HEIGHT - 30}`} preserveAspectRatio="xMinYMid meet" role="img" aria-label={`Signature of ${signer}`}>{signature.strokes.map((d, i) => <Path key={i} d={d} fill={color} />)}</Svg> : <Text role="img" aria-label={`Signature of ${signer}`} className={cn("pt-1 text-lg/6.5 italic", signature.ink === "blue" && "text-blue-foreground")}>{signature.name}</Text>
}

/** The CMS-1500, version 02/12, with all 33 boxes. On a tablet they are where the paper has them. On a phone the form comes in six parts. */
function Cms1500(props: Cms1500Props) { return <Paper {...props} /> }
function Paper({ form: f, payer, payerAddress, doctor = "", signature, className, onChange, box, onBox, wrong = [], places, jump = 0, onNext }: Cms1500Props & { places?: Places; /** Changes every time somebody asks for a box, even the same one. */ jump?: number; onNext?: () => void }) {
  const [room, setRoom] = React.useState(0), paper = room >= 690, [part, setPart] = React.useState<(typeof PARTS)[number]["id"]>(partOf(box) ?? "patient"), [last, setLast] = React.useState({ box, jump })
  // Somebody asked for a box in another part of the form.
  if (box !== last.box || jump !== last.jump) { setLast({ box, jump }); const to = partOf(box); if (to) setPart(to) }
  const latest = React.useRef(onChange); React.useEffect(() => { latest.current = onChange })
  const stable = React.useCallback((k: string, v: string) => latest.current?.(k, v), []), change = onChange && stable
  const put = (k: string, l: string, width?: number, more?: string) => <Blank key={k} field={k} name={l} value={f[k] ?? ""} onChange={change} paper={paper} width={width} className={more} />
  const label = (n: string, l: string, help: string) => { const inside = <Text className={cn("text-status-draft", paper ? "text-xs/4" : "text-[13px]/4.5")}>{!!n && <Text className={cn("font-bold", paper ? "text-xs/4" : "text-[13px]/4.5")}>{n} </Text>}{l}</Text>; return onBox ? <Pressable role="button" hitSlop={paper ? 2 : 6} onPress={() => onBox(help)} aria-label={`Box ${n || help}, ${l || BOXES[help]?.name}. What goes in it`} className="active:opacity-60">{inside}</Pressable> : inside }
  const tick = (k: string, v: string) => { const on = f[k] === v, inside = <><View className={cn("shrink-0 items-center justify-center border border-status-draft bg-card", paper ? "size-4.5 rounded-[3px]" : "size-6 rounded-[5px]")}>{on && <Text className={cn("font-mono font-bold", paper ? "text-xs/4" : "text-sm/5")}>X</Text>}</View><Text className={paper ? "text-[13px]/4.5" : "text-base/5.5"}>{v}</Text></>, look = cn("flex-row items-center", paper ? "min-h-8 gap-1.25" : "min-h-11 gap-2 pr-1"); return onChange ? <Pressable key={v} role="radio" aria-label={v} aria-checked={on} accessibilityState={{ checked: on }} onPress={() => onChange(k, v)} className={cn(look, "active:opacity-60")}>{inside}</Pressable> : <View key={v} accessible aria-label={`${v}, ${on ? "chosen" : "not chosen"}`} className={look}>{inside}</View> }
  const group = (name: string, children: React.ReactNode, more?: string) => <View role={onChange ? "radiogroup" : undefined} aria-label={name} className={cn("flex-row flex-wrap", paper ? "gap-x-3" : "gap-x-4", more)}>{children}</View>, yesNo = (k: string, name: string, more?: React.ReactNode) => <View className="flex-row items-center gap-3">{group(name, <>{tick(k, "Yes")}{tick(k, "No")}</>, "shrink-0 flex-nowrap")}{more}</View>
  const tone = (help: string) => (wrong.includes(help) ? "border-status-high bg-amber-surface" : box === help ? "border-ring" : "border-transparent"), at = (id: string) => (el: Spot | null) => { if (places && id) places.current[id] = el }
  /** `span` is out of the 24 columns of the paper. `narrow` is out of the 12 columns of a phone. */
  const cell = (span: number, n: string, l: string, children: React.ReactNode, { help = n, narrow = 12, off }: { help?: string; narrow?: number; off?: boolean } = {}) => <View key={n + l} ref={at(n)} style={paper ? { flexGrow: span, flexBasis: 0 } : { width: `${(narrow / 12) * 100}%` }} className={cn("min-w-0", paper ? cn("min-h-13 border-r border-b border-input", off && "bg-muted") : "px-1 pb-2")}><View className={cn("flex-1 border-2", paper ? "px-1.25 py-0.5" : "gap-1.5 rounded-[16px] px-1.5 py-1.5", tone(help))}>{label(n, l, help)}{children}</View></View>
  const reserved = (span: number, n: string, help = n) => cell(span, n, "Reserved for NUCC use", null, { help, off: true }), word = (w: string) => <Small key={w} className={paper ? "text-xs/4" : undefined}>{w}</Small>, line = (...children: React.ReactNode[]) => <View className="flex-row items-center gap-2">{React.Children.toArray(children)}</View>, fromTo = (a: string, b: string, what: string) => line(word("From"), put(a, `${what}, from`), word("To"), put(b, `${what}, to`))
  const lines = LINES.filter((n) => f[`24.${n}.code`] || f[`24.${n}.charge`] || f[`24.${n}.from`]).length
  const place = (k: "32" | "33") => <View className={paper ? undefined : "gap-2"}>{([[k, "name"], [`${k}s`, "street"], [`${k}c`, "city, state and ZIP code"], ...(k === "33" ? [["33t", "phone"]] : [])] as const).map(([key, l]) => <View key={key} className="flex-row">{put(key, `Box ${k}, ${l}`)}</View>)}{line(<B key="a" className="text-xs/4">a.</B>, put(`${k}a`, `Box ${k}a, NPI`, 104, paper ? undefined : "flex-[2.4] px-1.5"), <B key="b" className="text-xs/4">b.</B>, put(`${k}b`, `Box ${k}b, other ID`))}</View>
  const c = {
    "1": cell(17, "1", "Kind of coverage", group("Kind of coverage", COVERAGE.map((x) => tick("1", x)))), "1a": cell(7, "1a", "Insured’s ID number", line(put("1a", "Insured’s ID number"))), "2": cell(9, "2", "Patient’s name (last, first, middle)", line(put("2", "Patient’s name"))), "3": cell(8, "3", "Patient’s birth date, sex", line(put("3", "Birth date", 100), group("Sex", <>{tick("3s", "M")}{tick("3s", "F")}</>, "shrink-0 flex-nowrap"))), "4": cell(7, "4", "Insured’s name (last, first, middle)", line(put("4", "Insured’s name"))),
    "5": cell(9, "5", "Patient’s address (number, street)", line(put("5", "Patient’s street"))), "5c": cell(6, "", "City", line(put("5c", "City")), { help: "5", narrow: 8 }), "5s": cell(3, "", "State", line(put("5s", "State")), { help: "5", narrow: 4 }), "5z": cell(4, "", "ZIP code", line(put("5z", "ZIP code")), { help: "5", narrow: 5 }), "5t": cell(5, "", "Telephone", line(put("5t", "Telephone")), { help: "5", narrow: 7 }), "6": cell(8, "6", "Patient’s relationship to insured", group("Relationship to insured", RELATION.map((r) => tick("6", r)))),
    "7": cell(7, "7", "Insured’s address (number, street)", line(put("7", "Insured’s street"))), "7c": cell(4, "", "Insured’s city", line(put("7c", "Insured’s city")), { help: "7", narrow: 8 }), "7s": cell(3, "", paper ? "State" : "Their state", line(put("7s", "Insured’s state")), { help: "7", narrow: 4 }), "7z": cell(3, "", paper ? "Their ZIP" : "Insured’s ZIP", line(put("7z", "Insured’s ZIP code")), { help: "7", narrow: 5 }), "7t": cell(4, "", "Insured’s telephone", line(put("7t", "Insured’s telephone")), { help: "7", narrow: 7 }),
    "9": cell(9, "9", "Other insured’s name", line(put("9", "Other insured’s name"))), "9a": cell(9, "9a", "Other insured’s policy or group number", line(put("9a", "Other policy number")), { help: "9" }), "9d": cell(9, "9d", "Other insurance plan name", line(put("9d", "Other plan name")), { help: "9" }),
    "10": cell(8, "10", "Is the condition related to", word("Answer all three")), "10a": cell(8, "10a", "Employment? (current or previous)", yesNo("10a", "Employment"), { help: "10" }), "10b": cell(8, "10b", "Auto accident? Place (state)", yesNo("10b", "Auto accident", put("10bs", "State of the accident", 46)), { help: "10" }), "10c": cell(8, "10c", "Other accident?", yesNo("10c", "Other accident"), { help: "10" }), "10d": cell(8, "10d", "Claim codes", line(put("10d", "Claim codes")), { help: "10" }),
    "11": cell(7, "11", "Insured’s policy, group or FECA number", line(put("11", "Group number"))), "11a": cell(7, "11a", "Insured’s date of birth, sex", line(put("11a", "Insured’s birth date", 92), group("Insured’s sex", <>{tick("11as", "M")}{tick("11as", "F")}</>, cn("shrink-0 flex-nowrap", paper && "gap-x-1.5"))), { help: "11" }), "11b": cell(7, "11b", "Other claim ID", line(put("11b", "Other claim ID")), { help: "11" }), "11c": cell(7, "11c", "Insurance plan or program name", line(put("11c", "Plan name")), { help: "11" }), "11d": cell(8, "11d", "Is there another health benefit plan?", yesNo("11d", "Another health plan")), yes: cell(7, "", "If yes, fill boxes 9, 9a and 9d", word(f["11d"] === "Yes" ? "Fill them in" : "Not needed here"), { help: "11d" }),
    "12": cell(13, "12", "Patient’s or authorized person’s signature", <View className={paper ? "flex-row gap-2.5" : "gap-2"}><View className={cn("flex-row", paper && "flex-1")}>{put("12", "Patient’s signature")}</View><View className="flex-row">{put("12d", "Date the patient signed", 96)}</View></View>), "13": cell(11, "13", "Insured’s or authorized person’s signature", line(put("13", "Insured’s signature"))),
    "14": cell(9, "14", "Date of current illness, injury or pregnancy", line(put("14", "Date it started", 96), word("Qual."), put("14q", "Qualifier of box 14", 52))), "15": cell(7, "15", "Other date", line(word("Qual."), put("15q", "Qualifier of box 15", 46), put("15", "Other date"))), "16": cell(8, "16", "Dates patient unable to work", fromTo("16f", "16t", "Unable to work")), "17": cell(8, "17", "Referring provider or other source", line(<View key="q" style={{ width: paper ? 34 : 58 }} className="flex-row">{put("17q", "Qualifier of box 17")}</View>, put("17", "Referring provider"))), "17a": cell(3, "17a", "Other ID", line(put("17a", "Other ID of the referring provider")), { help: "17", narrow: 5 }), "17b": cell(5, "17b", "NPI", line(put("17b", "NPI of the referring provider")), { help: "17", narrow: 7 }), "18": cell(8, "18", "Hospital dates for this care", fromTo("18f", "18t", "In hospital")),
    "19": cell(16, "19", "Additional claim information", line(put("19", "Additional claim information"))), "20": cell(8, "20", "Outside lab? Charges", yesNo("20", "Outside lab", put("20c", "Lab charges"))), "21": cell(16, "21", "Diagnosis or nature of illness or injury", <View className="gap-1.5">{word("ICD version 0 means ICD-10")}<View className={cn("flex-row flex-wrap", !paper && "gap-y-2")}>{LETTERS.map((l) => <View key={l} style={{ width: paper ? "25%" : "50%" }} className="flex-row items-center gap-1.5 pr-2.5"><Text className={cn("w-5.5 font-mono font-bold", paper && "text-[13px]/4.5")}>{l}.</Text>{put(`21${l}`, `Diagnosis ${l}`)}</View>)}</View></View>),
    "22": cell(8, "22", "Resubmission code, original reference", line(put("22", "Resubmission code", 46), put("22r", "Original reference number"))), "23": cell(8, "23", "Prior authorization number", line(put("23", "Prior authorization number"))),
    "25": cell(7, "25", "Federal tax ID", <View className={paper ? "flex-row items-center gap-1.5" : "gap-1"}><View className={cn("flex-row", paper && "flex-1")}>{put("25", "Federal tax ID")}</View>{group("Kind of tax ID", <>{tick("25k", "SSN")}{tick("25k", "EIN")}</>, cn("shrink-0 flex-nowrap", paper && "gap-x-1.5"))}</View>), "26": cell(5, "26", "Patient’s account no.", line(put("26", "Patient’s account number"))), "27": cell(5, "27", "Accept assignment?", yesNo("27", "Accept assignment")), "28": cell(3, "28", "Total charge", line(put("28", "Total charge")), { narrow: 6 }), "29": cell(2, "29", "Paid", line(put("29", "Amount paid")), { narrow: 6 }), "30": cell(2, "30", "NUCC", null, { off: true }),
    "31": cell(8, "31", "Signature of physician or supplier", <View className={paper ? undefined : "gap-2"}>{signature ? <Mark signature={signature} signer={doctor} /> : !!doctor && !!f["31"] && <Text className="pt-1 text-lg/6.5 text-accent-foreground italic">{doctor}</Text>}<View className={paper ? "flex-row gap-2" : "gap-2"}><View className={cn("flex-row", paper && "flex-1")}>{put("31", "Name of the clinician")}</View><View className="flex-row">{put("31d", "Date the clinician signed", 84)}</View></View></View>), "32": cell(8, "32", "Service facility location", place("32")), "33": cell(8, "33", "Billing provider info and phone", place("33")),
  }
  const row = (...children: React.ReactNode[]) => <View className="flex-row">{React.Children.toArray(children)}</View>, WEIGHT = [204, 48, 44, 84, 112, 76, 72, 46, 60, 36, 104]
  const shown = Math.min(LINES.length, lines + (onChange ? 1 : 0)), now = PARTS.findIndex((p) => p.id === part), next = PARTS[now + 1]
  return (
    <View onLayout={(e) => setRoom(e.nativeEvent.layout.width)} className={cn("min-w-0", className)}>{room > 0 && <View className={cn(paper ? "rounded-[14px] border border-input bg-card p-3.5" : "gap-3.5")}>
      <View className={cn(paper ? "flex-row items-end justify-between gap-4 pb-3" : "gap-1.5 rounded-[24px] border border-border bg-card px-4.5 py-4")}><View><Text role="heading" className="text-[19px]/6 font-bold">Health insurance claim form</Text><Small>CMS-1500, version 02/12</Small></View><View><Text className={cn("font-mono text-[13px]/4.5 font-bold", paper && "text-right")}>{payer.toUpperCase()}</Text>{!!payerAddress && <Text className={cn("font-mono text-[13px]/4.5", paper && "text-right")}>{payerAddress}</Text>}</View></View>
      {paper ? <View className="border-t border-l border-input">
        {row(c["1"], c["1a"])}{row(c["2"], c["3"], c["4"])}{row(c["5"], c["6"], c["7"])}{row(c["5c"], c["5s"], reserved(8, "8"), c["7c"], c["7s"])}{row(c["5z"], c["5t"], c["10"], c["7z"], c["7t"])}{row(c["9"], c["10a"], c["11"])}{row(c["9a"], c["10b"], c["11a"])}{row(reserved(9, "9b", "9"), c["10c"], c["11b"])}{row(reserved(9, "9c", "9"), c["10d"], c["11c"])}{row(c["9d"], c["11d"], c.yes)}
        {row(c["12"], c["13"])}{row(c["14"], c["15"], c["16"])}{row(c["17"], c["17a"], c["17b"], c["18"])}{row(c["19"], c["20"])}{row(c["21"], <View key="22" style={{ flexGrow: 8, flexBasis: 0 }}>{c["22"]}{c["23"]}</View>)}
        <View ref={at("24")} role="group" aria-label="Box 24, services" className="relative">{tone("24") !== "border-transparent" && <View aria-hidden className={cn("absolute inset-0 border-2", tone("24"))} />}<View className="flex-row">{COLUMNS.map((x, i) => <View key={x.n + x.name} style={{ flexGrow: WEIGHT[i], flexBasis: 0 }} className="min-w-0 border-r border-b border-input px-0.75 py-1">{label(x.n, x.name, x.help ?? "24")}</View>)}</View>
          {LINES.map((n) => <View key={n} role="group" aria-label={`Line ${n}`} className="flex-row">{COLUMNS.map((x, i) => <View key={x.n + x.name} style={{ flexGrow: WEIGHT[i], flexBasis: 0 }} className="min-h-10 min-w-0 flex-row items-center gap-0.5 border-r border-b border-input px-0.75">{x.n === "24A" && <B aria-hidden className="w-2.5 text-xs/4">{n}</B>}{x.keys.map(([k, l]) => put(`24.${n}.${k}`, `Line ${n}, ${l}`, undefined, cn("px-0 text-xs", k === "charge" && "text-right")))}{x.n === "I" && <Text className="text-xs/4 text-muted-foreground">NPI</Text>}</View>)}</View>)}</View>
        {row(c["25"], c["26"], c["27"], c["28"], c["29"], c["30"])}{row(c["31"], c["32"], c["33"])}
      </View> : <>
        <View ref={at("form")}><ScrollView horizontal showsHorizontalScrollIndicator={false} role="tablist" aria-label="Parts of the form" className="-mx-4 grow-0" contentContainerClassName="gap-2 px-4">{PARTS.map((p) => { const on = p.id === part, n = new Set(wrong.filter((w) => partOf(w) === p.id)).size; return <Pressable key={p.id} role="tab" aria-label={n ? `${p.name}, ${n} to fix` : p.name} aria-selected={on} accessibilityState={{ selected: on }} onPress={() => setPart(p.id)} className={cn("h-11 flex-row items-center gap-1.5 rounded-full border border-border bg-card px-4 active:bg-muted", on && "border-transparent bg-accent active:bg-accent")}><Text className={cn("font-semibold", on && "text-accent-foreground")}>{p.name}</Text>{n > 0 && <View className="flex-row items-center gap-0.5"><Icon icon={AlertCircleIcon} size={15} color="statusHigh" /><Text className="text-[13px]/4.5 font-semibold text-status-high">{n}</Text></View>}</Pressable> })}</ScrollView></View>
        <View role="region" aria-label={PARTS[now].name} className="rounded-[24px] border border-border bg-card p-2.5 pb-3">
          {part === "services" ? <View ref={at("24")} className={cn("gap-3 rounded-[16px] border-2 p-1.5", tone("24"))}>{label("24", "Services", "24")}{LINES.filter((n) => n <= shown).map((n) => <View key={n} role="group" aria-label={`Line ${n}`} className="rounded-[18px] bg-background px-2 pt-3 pb-1.5"><B className="px-1.5 pb-2">Service {n}</B><View className="flex-row flex-wrap">{COLUMNS.filter((x) => x.n !== "I").map((x) => <View key={x.n + x.name} style={{ width: `${((x.n === "D" ? 4 : Math.max(x.narrow, 4)) / 12) * 100}%` }} className="gap-1 px-1.5 pb-2.5"><Small aria-hidden numberOfLines={1}>{x.phone ?? x.name}</Small><View className="flex-row gap-1.5">{x.keys.map(([k, l]) => put(`24.${n}.${k}`, `Line ${n}, ${l}`, undefined, k.startsWith("m") ? "px-1.5 text-center" : k === "code" ? "px-1.5" : undefined))}</View></View>)}</View></View>)}{!shown && <Text className="px-1.5 pb-2 text-muted-foreground">No services.</Text>}</View>
            : <View className="flex-row flex-wrap">{part === "patient" ? <>{c["1"]}{c["1a"]}{c["2"]}{c["3"]}{c["5"]}{c["5c"]}{c["5s"]}{c["5z"]}{c["5t"]}{c["6"]}{c["12"]}{c["13"]}</> : part === "plan" ? <>{c["4"]}{c["7"]}{c["7c"]}{c["7s"]}{c["7z"]}{c["7t"]}{c["11"]}{c["11a"]}{c["11b"]}{c["11c"]}{c["11d"]}{c["9"]}{c["9a"]}{c["9d"]}</> : part === "problem" ? <>{c["10"]}{c["10a"]}{c["10b"]}{c["10c"]}{c["10d"]}{c["14"]}{c["15"]}{c["16"]}{c["18"]}</> : part === "care" ? <>{c["21"]}{c["17"]}{c["17a"]}{c["17b"]}{c["19"]}{c["20"]}{c["22"]}{c["23"]}</> : <>{c["25"]}{c["26"]}{c["27"]}{c["28"]}{c["29"]}{c["31"]}{c["32"]}{c["33"]}</>}</View>}
          {next && <View className="px-1.5 pt-1.5"><Button variant="secondary" size="lg" onPress={() => { setPart(next.id); onNext?.() }}>{`Next: ${next.name}`}<Icon icon={ChevronRightIcon} size={18} /></Button></View>}
        </View>
      </>}
    </View>}</View>
  )
}

type Cms1500EditorProps = Insets & {
  form: Cms1500Form; onFormChange?: (form: Cms1500Form) => void; payer: string; payerAddress?: string; doctor?: string; signature?: Signature
  /** What the chart and the card say, to hold the form against. */ known?: KnownFacts
  /** Your own checks, after the built-in ones. */ more?: (form: Cms1500Form) => ClaimCheck[]
  /** What the insurer said when it came back, and what you have that answers it. */ back?: { why: string; have?: string }
  /** For a claim that went out already. */ readOnly?: boolean
  /** Shows a History tab. */ history?: React.ReactNode
  onPrint?: () => void; /** Throw when it wasn't saved, and the form says so. */ onSave?: (form: Cms1500Form) => Promise<void> | void
  /** Only a person may do this, and only when every check passes. Check again on your server. */ onSend?: (claim: Claim, form: Cms1500Form) => Promise<void> | void
  /** The payer's number at your clearinghouse, which the paper form has no box for. */ payerId?: string; onBack?: () => void; title?: string
}
/** The whole job on one screen: a check of the form, the form itself, what goes in each box, and what goes out electronically. */
function Cms1500Editor({ form, onFormChange, payer, payerAddress, payerId, doctor, signature, known, more, back, readOnly, history, onPrint, onSave, onSend, onBack, title = "Claim", top, bottom = 0 }: Cms1500EditorProps) {
  const checks = [...checkCms1500(form, known), ...(more?.(form) ?? [])], wrong = checks.filter((c) => !c.ok), first = wrong[0], [came] = React.useState(first?.box), about = first && first.box === came ? back : undefined
  const [view, setView] = React.useState<"form" | "copy" | "history">("form"), [box, setBox] = React.useState(""), [explain, setExplain] = React.useState(""), [all, setAll] = React.useState(false), [seek, setSeek] = React.useState({ box: "", n: 0 }), [asked, setAsked] = React.useState(0), work = useWork(), fixed = readOnly ? undefined : onFormChange, help = BOXES[explain]
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null), start = React.useRef<Spot>(null), places = React.useRef<Record<string, Spot | null>>({})
  // Once its part of the form is on the screen, bring the box into view.
  React.useEffect(() => {
    if (!seek.box) return
    const wait = setTimeout(() => start.current?.measureInWindow((_x, from) => places.current[seek.box]?.measureInWindow((_a, y) => scroll.current?.scrollTo({ y: Math.max(0, y - from - (seek.box === "form" ? 16 : 96)), animated: true }))), 120)
    return () => clearTimeout(wait)
  }, [seek])
  const show = (b: string) => { setAll(false); setView("form"); setBox(b); setAsked((n) => n + 1); setSeek((o) => ({ box: b === "24J" ? "24" : b, n: o.n + 1 })) }
  const change = (k: string, v: string) => { const next = { ...form }; if (v) next[k] = v; else delete next[k]; onFormChange?.(next) }
  const list = <View>{checks.map((c) => <Pressable key={c.box + c.text} role="button" aria-label={`${c.text}, box ${c.box}, ${c.ok ? "passes" : "to fix"}`} onPress={() => show(c.box)} className="min-h-12 flex-row items-center gap-2.5 border-t border-border py-2 active:bg-background"><Icon icon={c.ok ? CheckIcon : AlertCircleIcon} size={20} color={c.ok ? "statusNormal" : "statusHigh"} /><Text className={cn("min-w-0 flex-1", !c.ok && "font-semibold")}>{c.text}</Text><Tag tone="neutral" className="self-center">{`Box ${c.box}`}</Tag></Pressable>)}</View>
  const send = !readOnly && onSend, save = !readOnly && onSave
  return (
    <>
      <Screen scroller={scroll} title={title} onBack={onBack} top={top} bottom={bottom} className="gap-4" footer={(onPrint || save || send) && <><Bad>{work.said}</Bad><View className="flex-row gap-2.5">{onPrint && <Button size="lg" variant="secondary" className="flex-1" onPress={onPrint}>Print</Button>}{save && <Button size="lg" variant="secondary" className="flex-1" disabled={work.busy} agentConfirm="Save this claim form" onPress={() => work.run(() => save(form))}>Save</Button>}{send && <Button size="lg" className="flex-[2]" personOnly disabled={work.busy || !!wrong.length} onPress={() => work.run(() => send(fromCms1500(form, { payer: payerId, address: payerAddress }), form), "It was not sent. Nothing went to the insurer. Try again.")}>Send claim</Button>}</View></>}>
        <View ref={start} collapsable={false} className="-mb-4 h-0" />
        <Segmented aria-label="View" value={view} onValueChange={setView} options={[{ value: "form" as const, label: "Form" }, { value: "copy" as const, label: "Electronic" }, ...(history ? [{ value: "history" as const, label: "History" }] : [])]} />
        {view === "form" && <>
          <Part title={readOnly ? "What was checked" : "Before you send"} detail={`${checks.length - wrong.length} of ${checks.length} pass`} action={<Button variant="secondary" size="sm" onPress={() => setAll(true)}>See all</Button>}>
            {first ? <View role="status" accessibilityLiveRegion="polite" className="gap-2.5 rounded-[18px] bg-amber-surface px-4 py-3.5"><View className="flex-row items-start gap-2.5"><Icon icon={AlertCircleIcon} size={20} color="amberForeground" /><B className="min-w-0 flex-1">{about?.why ?? first.why}</B></View>{!!about?.have && <Text>{about.have}</Text>}{first.fix && <Text className="font-mono text-[13px]/4.5">{first.found || "Empty"} → {Object.values(first.fix)[0]}</Text>}<View className="flex-row flex-wrap gap-2">{first.fix && fixed && <Button personOnly onPress={() => fixed({ ...form, ...first.fix })}>Use this fix</Button>}<Button variant="secondary" onPress={() => show(first.box)}>{`Go to box ${first.box}`}</Button></View></View> : <View role="status" className="flex-row items-center gap-2 border-t border-border pt-3"><Icon icon={CheckIcon} size={20} strokeWidth={2.2} color="greenForeground" /><Text className="font-semibold text-green-foreground">{readOnly ? "Every check passes" : "Ready to send"}</Text></View>}
          </Part>
          <Paper form={form} payer={payer} payerAddress={payerAddress} doctor={doctor} signature={signature} onChange={fixed ? change : undefined} box={box} onBox={(b) => { setBox(b); setExplain(b) }} wrong={wrong.map((w) => w.box)} places={places} jump={asked} onNext={() => setSeek((o) => ({ box: "form", n: o.n + 1 }))} />
          <Small>To mail a claim, print onto the official red form. Copies are not accepted by Medicare.</Small>
        </>}
        {view === "copy" && <><Text>Most claims go electronically as an 837P. It carries the same facts as the paper form. This is where each box goes.</Text><View className="rounded-[24px] border border-border bg-card px-4.5 pb-1.5">{electronicCopy(form).map((e, i) => <View key={e.box} className={cn("gap-1 py-3", i > 0 && "border-t border-border")}><View className="flex-row items-center gap-2.5"><Tag tone="neutral">{`Box ${e.box}`}</Tag><B className="min-w-0 flex-1">{e.name}</B></View><Text selectable className="font-mono text-[15px]/5.5">{e.value || "Empty"}</Text><Text className="font-mono text-[13px]/4.5 text-muted-foreground">{e.at}</Text></View>)}</View></>}
        {view === "history" && history}
      </Screen>
      {all && <Sheet open onOpenChange={setAll} title={readOnly ? "What was checked" : "Before you send"} bottomInset={bottom}><Text className="text-muted-foreground">Press one to go to its box.</Text>{list}</Sheet>}
      {help && <Sheet open onOpenChange={() => setExplain("")} title={help.name} bottomInset={bottom} footer={<Button size="lg" onPress={() => setExplain("")}>Done</Button>}><Small>Box {explain}</Small><Text>{help.what}</Text><Text className="font-mono text-[13px]/4.5 text-muted-foreground">837P: {help.at}</Text></Sheet>}
    </>
  )
}

export { Cms1500, Cms1500Editor, type Cms1500EditorProps, type Cms1500Props }
export { checkCms1500, fromCms1500, toCms1500 } from "../../shared/claims/cms-1500"
export type { Claim, ClaimCheck, Cms1500Form, KnownFacts }
