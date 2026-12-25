import * as React from "react"
import { Tag } from "../../registry/web/clinical/tag"
import { Status } from "../../registry/web/clinical/status"
import { CalendarIcon, ChevronRightIcon, HomeIcon, InboxIcon, MailIcon, MenuIcon, PlusIcon, PrinterIcon, SearchIcon, UserIcon, UsersIcon } from "../../registry/shared/icons"
import { ShapeProvider } from "../../registry/shared/shape"
import { Button } from "../../registry/web/ui/button"
import { Calendar } from "../../registry/web/ui/calendar"
import { Combobox } from "../../registry/web/ui/combobox"
import { DatePicker } from "../../registry/web/ui/date-picker"
import { Field, FieldError, FieldLabel, Input } from "../../registry/web/ui/field"
import { Icon } from "../../registry/web/ui/icon"
import { NavLink } from "../../registry/web/ui/navigation"
import { Pagination } from "../../registry/web/ui/pagination"
import { Segmented } from "../../registry/web/ui/segmented"
import { Select } from "../../registry/web/ui/select"
import { Tabs, TabsList, TabsTab } from "../../registry/web/ui/tabs"
import { TimePicker } from "../../registry/web/ui/time-picker"
import { Toggle } from "../../registry/web/ui/toggle"
import { Column, Page, Spec } from "./parts"

const Row = (p: React.ComponentProps<"div">) => <div className="flex flex-wrap items-center gap-2" {...p} />
const Named = ({ name, children }: { name: string; children: React.ReactNode }) => <div className="flex flex-col gap-1.5"><span className="font-semibold">{name}</span>{children}</div>
const SEVERITY = ["Moderate", "Mild", "Severe"].map((label) => ({ value: label, label })), PLACES = [["Home", HomeIcon], ["Patients", UsersIcon], ["Schedule", CalendarIcon], ["Inbox", InboxIcon]] as const

/** Every component that can be a pill. One setting around the board makes all of them pills. */
export function Pill() {
  const [show, setShow] = React.useState("all"), [on, setOn] = React.useState<string[]>(["Compact", "Hives"]), [page, setPage] = React.useState(2), [time, setTime] = React.useState<string | null>("10:30"), [day, setDay] = React.useState<string | null>("2027-01-05"), [visit, setVisit] = React.useState<string | null>("2027-01-05"), [people, setPeople] = React.useState(["Dr. Test"]), [dose, setDose] = React.useState(".5")
  const flip = (name: string) => (now: boolean) => setOn((l) => (now ? [...l, name] : l.filter((x) => x !== name)))
  return (
    <ShapeProvider shape="pill">
      <Page>
        <Column>
          <Spec title="Button">
            <Row><Button>Save note</Button><Button variant="secondary">Cancel</Button><Button variant="ghost">Skip</Button><Button variant="destructive">Withdraw</Button></Row>
            <Row><Button size="sm">Small</Button><Button>Default</Button><Button size="lg">Large</Button></Row>
            <Row><Button variant="secondary"><Icon icon={PlusIcon} />Add allergy</Button><Button variant="secondary">Next<Icon icon={ChevronRightIcon} /></Button><Button variant="secondary" size="icon" aria-label="Print chart"><Icon icon={PrinterIcon} /></Button><Button size="icon" aria-label="New visit"><Icon icon={PlusIcon} /></Button></Row>
            <Row><Button variant="secondary" onClick={() => new Promise(() => {})}>Saving</Button><Button variant="secondary" disabled>Disabled</Button></Row>
          </Spec>
          <Spec title="Fields">
            <Field><FieldLabel>Search</FieldLabel><div className="relative"><Icon icon={SearchIcon} className="absolute top-3 left-4 text-muted-foreground" /><Input placeholder="Name or record number" className="pl-10.5" /></div></Field>
            <Field invalid><FieldLabel>Dose in mg</FieldLabel><Input className="tabular-nums" value={dose} onValueChange={setDose} /><FieldError>Write 0.5, with the zero first</FieldError></Field>
            <Field><FieldLabel>Severity</FieldLabel><Select options={SEVERITY} defaultValue="Moderate" /></Field>
            <DatePicker label="Next visit" value={visit} onValueChange={setVisit} today="2026-12-24" />
          </Spec>
          <Spec title="Pagination"><Pagination page={page} count={9} onPageChange={setPage} /></Spec>
          <Spec title="Tags"><Row><Tag>New</Tag><Tag tone="neutral">Telehealth</Tag><Tag tone="outline">In person</Tag>{people.map((n) => <Tag key={n} tone="neutral" onRemove={() => setPeople([])}>{n}</Tag>)}</Row></Spec>
          <Spec title="Clinical status"><Row>{(["critical", "high", "low", "normal", "pending", "draft"] as const).map((k) => <Status key={k} kind={k} />)}<Status kind="stale">Stale, 3 h old</Status></Row></Spec>
        </Column>
        <Column>
          <Spec title="In use">
            <div className="flex items-center justify-between"><b className="text-base/5.5 font-semibold">Potassium</b><Status kind="critical" /></div>
            <div><span className="text-[32px]/10 font-semibold tabular-nums">6.2</span> <span className="text-muted-foreground">mmol/L, taken today at 7:40 AM</span></div>
            <Field><FieldLabel>What did you do about it?</FieldLabel><Input placeholder="For example, called the patient" /></Field>
            <div className="flex gap-2.5"><Button personOnly>Acknowledge result</Button><Button variant="secondary">Call patient</Button></div>
          </Spec>
          <Spec title="Switchers">
            <Named name="Segmented control"><Segmented size="lg" aria-label="Show" options={[{ value: "all", label: "All" }, { value: "outside", label: "Outside range" }, { value: "critical", label: "Critical" }]} value={show} onValueChange={setShow} /></Named>
            <Named name="Tabs"><Tabs defaultValue="Results"><TabsList aria-label="Chart section"><TabsTab value="Overview">Overview</TabsTab><TabsTab value="Results" count={3}>Results</TabsTab><TabsTab value="Visits">Visits</TabsTab><TabsTab value="Notes">Notes</TabsTab></TabsList></Tabs></Named>
            <Named name="Toggles"><Row>{([["Compact", MenuIcon], ["Unread", MailIcon], ["Mine", UserIcon]] as const).map(([n, icon]) => <Toggle key={n} pressed={on.includes(n)} onPressedChange={flip(n)}><Icon icon={icon} />{n}</Toggle>)}</Row></Named>
            <Named name="What have you noticed?"><Row>{["Hives", "Swelling", "Nausea", "Trouble breathing"].map((n) => <Toggle key={n} tick pressed={on.includes(n)} onPressedChange={flip(n)}>{n}</Toggle>)}</Row></Named>
          </Spec>
          <Spec title="Time picker"><TimePicker className="gap-4" slots={[{ time: "09:00" }, { time: "09:30", taken: true }, { time: "10:00" }, { time: "10:30" }, { time: "14:00" }, { time: "14:30" }]} value={time} onValueChange={setTime} note="30 minutes, Eastern Time" /></Spec>
        </Column>
        <Column>
          <Spec title="Sidebar"><nav aria-label="Main" className="flex flex-col gap-0.5">{PLACES.map(([n, icon]) => <NavLink key={n} href="#side" icon={icon} current={n === "Patients"} count={n === "Inbox" ? 12 : undefined}>{n}</NavLink>)}</nav></Spec>
          <Spec title="Calendar"><Calendar className="gap-4" value={day} onValueChange={setDay} today="2026-12-24" /></Spec>
          <Spec title="Combobox"><Field><FieldLabel>Medicine</FieldLabel><Combobox defaultValue="a" options={[{ value: "a", label: "Lisinopril", detail: "20 mg" }, { value: "b", label: "Metformin", detail: "500 mg" }, { value: "c", label: "Ibuprofen", detail: "400 mg" }]} /></Field></Spec>
        </Column>
      </Page>
    </ShapeProvider>
  )
}
