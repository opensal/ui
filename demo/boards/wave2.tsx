import * as React from "react"
import { BellIcon, CalendarIcon, ChevronDownIcon, CopyIcon, EditIcon, InboxIcon, InfoIcon, LabResultIcon, NoteIcon, PrinterIcon, ReferenceRangeIcon, ReferralIcon, TestTubeIcon, TrashIcon, UsersIcon } from "../../registry/shared/icons"
import { Status } from "../../registry/web/clinical/status"
import { Accordion, AccordionItem } from "../../registry/web/ui/accordion"
import { Breadcrumb } from "../../registry/web/ui/breadcrumb"
import { Button } from "../../registry/web/ui/button"
import { Combobox } from "../../registry/web/ui/combobox"
import { Command } from "../../registry/web/ui/command"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../registry/web/ui/dialog"
import { Field, FieldLabel, Input } from "../../registry/web/ui/field"
import { Icon } from "../../registry/web/ui/icon"
import { Menu, MenuContent, MenuContextTrigger, MenuItem, MenuSeparator, MenuTrigger } from "../../registry/web/ui/menu"
import { NavAction, NavBar, NavLink, Sidebar, SidebarLabel } from "../../registry/web/ui/navigation"
import { Pagination } from "../../registry/web/ui/pagination"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "../../registry/web/ui/popover"
import { ScrollArea } from "../../registry/web/ui/scroll-area"
import { Segmented } from "../../registry/web/ui/segmented"
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "../../registry/web/ui/sheet"
import { Tabs, TabsList, TabsPanel, TabsTab } from "../../registry/web/ui/tabs"
import { toast, Toaster } from "../../registry/web/ui/toast"
import { Tooltip } from "../../registry/web/ui/tooltip"
import { Column, Page, Row, Spec } from "./parts"

const VISITS = [["Follow-up", "26 Nov 2026"], ["Blood test", "22 Oct 2026"], ["Follow-up", "24 Sep 2026"], ["Knee pain", "20 Aug 2026"], ["Yearly review", "9 Jun 2026"]]
const MEDICINES = ["Amlodipine 5 mg", "Lisinopril 10 mg", "Lisinopril 20 mg", "Lisinopril 40 mg", "Metformin 500 mg"].map((label) => ({ value: label, label }))
const Logo = () => <svg width="28" height="28" viewBox="0 0 36 36" aria-hidden="true" className="shrink-0"><rect width="36" height="36" rx="9" className="fill-primary" /><path d="M8 12.5h20M8 24h20" className="stroke-primary-foreground" strokeOpacity=".45" strokeWidth="1.5" /><path d="M7 21l6-3 5 2 5-9 6 4" fill="none" className="stroke-primary-foreground" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>

export function Wave2() {
  const [page, setPage] = React.useState(2), [log, setLog] = React.useState("nothing yet"), [medicine, setMedicine] = React.useState<string | null>("Lisinopril 20 mg")
  const did = (what: string) => () => setLog(what)
  return (
    <Page>
      <Column>
        <Spec title="Dialog">
          <Row>
            <Dialog>
              <DialogTrigger render={<Button variant="secondary" />}>Close note</DialogTrigger>
              <DialogContent className="w-[323px]">
                <DialogHeader><DialogTitle>Leave without saving?</DialogTitle><DialogDescription>Your changes to this note will be lost.</DialogDescription></DialogHeader>
                <DialogFooter><DialogClose render={<Button variant="destructive" />} onClick={did("left")}>Leave</DialogClose><DialogClose render={<Button />}>Keep writing</DialogClose></DialogFooter>
              </DialogContent>
            </Dialog>
          </Row>
        </Spec>
        <Spec title="Sheet and drawer">
          <Row>
            <Sheet>
              <SheetTrigger render={<Button variant="secondary" />}>Record allergy</SheetTrigger>
              <SheetContent title="Record allergy" className="sm:w-68" footer={<SheetClose render={<Button />} onClick={did("sent")}>Send for review</SheetClose>}>
                <Field name="allergen"><FieldLabel>Allergic to</FieldLabel><Input defaultValue="Shellfish" /></Field>
                <Field name="sheetreaction"><FieldLabel>Reaction</FieldLabel><Input defaultValue="Lip swelling" /></Field>
              </SheetContent>
            </Sheet>
          </Row>
        </Spec>
        <Spec title="Popover">
          <Row>
            <Popover>
              <PopoverTrigger render={<Button variant="secondary" />}>eGFR <span className="tabular-nums">48</span><Icon icon={InfoIcon} /></PopoverTrigger>
              <PopoverContent><div className="flex items-center justify-between"><PopoverTitle>eGFR</PopoverTitle><Status kind="low" /></div><span className="text-muted-foreground">How well the kidneys filter blood. The reference is 60 mL/min/1.73 m² or above.</span></PopoverContent>
            </Popover>
          </Row>
        </Spec>
        <Spec title="Tooltip"><div className="flex justify-center pt-8"><Tooltip content="Print chart"><Button variant="secondary" size="icon" aria-label="Print chart"><Icon icon={PrinterIcon} /></Button></Tooltip></div></Spec>
        <Spec title="Scroll area">
          <ScrollArea aria-label="Earlier visits" className="h-38">{VISITS.map(([what, when]) => <div key={when} className="flex h-11 items-center justify-between border-border px-4 not-first:h-11.25 not-first:border-t"><span>{what}</span><span className="text-muted-foreground">{when}</span></div>)}</ScrollArea>
        </Spec>
      </Column>
      <Column>
        <Spec title="Dropdown menu">
          <Row>
            <Menu>
              <MenuTrigger render={<Button variant="secondary" />}>Note actions<Icon icon={ChevronDownIcon} /></MenuTrigger>
              <MenuContent aria-label="Note actions" className="w-65">
                <MenuItem icon={EditIcon} shortcut="E" onSelect={did("edit")}>Edit draft</MenuItem><MenuItem icon={CopyIcon} onSelect={did("copy")}>Copy to new note</MenuItem><MenuItem icon={PrinterIcon} shortcut="P" onSelect={did("print")}>Print</MenuItem>
                <MenuSeparator /><MenuItem icon={TrashIcon} destructive onSelect={did("discard")}>Discard draft</MenuItem>
              </MenuContent>
            </Menu>
          </Row>
        </Spec>
        <Spec title="Context menu">
          <Menu>
            <MenuContextTrigger tabIndex={0} className="flex h-12 items-center gap-3 rounded-xl border border-border bg-popover px-3.5"><b className="flex-1 font-semibold">Potassium</b><span><b className="font-semibold tabular-nums">6.2</b> mmol/L</span><Status kind="critical" /></MenuContextTrigger>
            <MenuContent aria-label="Potassium result" className="w-59"><MenuItem icon={ReferenceRangeIcon} onSelect={did("trend")}>See the trend</MenuItem><MenuItem icon={NoteIcon} onSelect={did("note")}>Add to note</MenuItem><MenuItem icon={CopyIcon} onSelect={did("value")}>Copy value</MenuItem></MenuContent>
          </Menu>
        </Spec>
        <Spec title="Combobox"><Field name="medicine"><FieldLabel>Medicine</FieldLabel><Combobox options={MEDICINES} value={medicine} onValueChange={setMedicine} /></Field></Spec>
        <Spec title="Command palette">
          <Command defaultQuery="pot" groups={[
            { label: "Results", actions: [{ value: "potassium", label: "Potassium, today", icon: LabResultIcon, onSelect: did("potassium") }, { value: "trend", label: "Potassium trend", icon: ReferenceRangeIcon, onSelect: did("potassium trend") }, { value: "hba1c", label: "HbA1c", icon: LabResultIcon, onSelect: did("hba1c") }] },
            { label: "Actions", actions: [{ value: "order", label: "Order potassium test", icon: TestTubeIcon, onSelect: did("order") }] },
            { label: "People", actions: [{ value: "rowan", label: "Rowan Sample", icon: UsersIcon, onSelect: did("rowan") }] },
          ]} />
        </Spec>
        <Spec title="Pagination"><Pagination page={page} count={9} onPageChange={setPage} /></Spec>
      </Column>
      <Column>
        <Spec title="Tabs">
          <Tabs defaultValue="summary">
            <TabsList aria-label="Chart"><TabsTab value="summary">Summary</TabsTab><TabsTab value="results">Results</TabsTab><TabsTab value="medicines">Medicines</TabsTab></TabsList>
            <TabsPanel value="summary">One critical result needs review.</TabsPanel><TabsPanel value="results">Five results came back today.</TabsPanel><TabsPanel value="medicines">Three prescribed, one reported by the patient.</TabsPanel>
          </Tabs>
          <Segmented aria-label="Period" options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }]} defaultValue="month" />
        </Spec>
        <Spec title="Accordion">
          <Accordion defaultValue={["why"]} className="-mt-2 -mb-3.5">
            <AccordionItem value="why" title="Why is this result critical?">It is far enough outside its range that someone at the clinic must act on it now.</AccordionItem>
            <AccordionItem value="who" title="Who can acknowledge it?">Any clinician with access to this chart.</AccordionItem>
            <AccordionItem value="what" title="What gets recorded?">Your name and the time.</AccordionItem>
          </Accordion>
        </Spec>
        <Spec title="Toast"><Row><Button variant="secondary" onClick={() => toast.success("Draft saved", { description: "A clinician still has to sign it", action: { label: "Undo", onAction: did("undo") } })}>Save draft</Button><Button variant="secondary" onClick={() => toast.warning("You are offline", { description: "Showing results from 3 h ago", action: { label: "Retry", onAction: did("retry") } })}>Go offline</Button></Row></Spec>
        <Spec title="Navigation"><NavBar logo={<Logo />} aria-label="Example" actions={<NavAction icon={BellIcon} label="Alerts" unread={2} />}><NavLink href="#nav" current>Patients</NavLink><NavLink href="#nav">Schedule</NavLink><NavLink href="#nav">Notes</NavLink></NavBar></Spec>
        <Spec title="Sidebar">
          <div className="h-79 overflow-hidden rounded-[10px] border border-border bg-muted">
            <Sidebar title="Example Clinic" aria-label="Clinic"><NavLink href="#side" icon={UsersIcon} current>Patients</NavLink><NavLink href="#side" icon={CalendarIcon}>Schedule</NavLink><NavLink href="#side" icon={InboxIcon} count={3}>Inbox</NavLink><SidebarLabel>Clinical</SidebarLabel><NavLink href="#side" icon={LabResultIcon} count={12}>Results</NavLink><NavLink href="#side" icon={ReferralIcon}>Referrals</NavLink></Sidebar>
          </div>
        </Spec>
        <Spec title="Breadcrumb"><Breadcrumb items={[{ label: "Patients", href: "#bc" }, { label: "Rowan Sample", href: "#bc" }, { label: "Potassium" }]} /></Spec>
        <output data-testid="log" className="text-muted-foreground">{log}</output>
      </Column>
      <Toaster />
    </Page>
  )
}
