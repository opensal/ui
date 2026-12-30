import * as React from "react"
import { CarePlanIcon, CalendarIcon, HomeIcon, InboxIcon, LabResultIcon, MoreIcon, PlusIcon, ReferralIcon, SettingsIcon, SwitchIcon, TabletIcon, UsersIcon } from "../../registry/shared/icons"
import { Avatar } from "../../registry/web/ui/avatar"
import { Breadcrumb } from "../../registry/web/ui/breadcrumb"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../registry/web/ui/menu"
import { NavGroup, NavLink, Sidebar, SidebarAccount, SidebarFooter, SidebarLabel, SidebarNav, SidebarProvider, SidebarSearch, SidebarToggle } from "../../registry/web/ui/navigation"
import { Page, Spec } from "./parts"

const Logo = () => <svg width="36" height="36" viewBox="0 0 36 36"><rect width="36" height="36" rx="9" className="fill-primary" /><path transform="translate(5.5 5.5) scale(.521)" className="fill-primary-foreground" d="M13.24 32.36A18.8 18.8 0 0 1 25.25 1.68L25.60 10.75A9.8 9.8 0 0 0 19.65 25.95ZM34.76 15.64A18.8 18.8 0 0 1 8.29 42.12L14.70 35.70A9.8 9.8 0 0 0 28.35 22.05ZM28.81 7.82a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0 -11.6 0Z" /></svg>
const PATIENTS = [["Finn Mockup", "9:00"], ["Rowan Sample", "9:30"], ["Iris Trial", "10:15"]]

function Side({ onSearch }: { onSearch: () => void }) {
  const [clinic, setClinic] = React.useState("Example Clinic")
  return (
    <Sidebar>
      <Menu>
        <MenuTrigger render={<SidebarAccount mark={<Logo />} name={clinic} detail="Main Street" icon={SwitchIcon} aria-label={`${clinic}. Switch clinic`} />} />
        <MenuContent className="w-64">
          <MenuItem mark={<Logo />} detail="Main Street" checked={clinic === "Example Clinic"} onSelect={() => setClinic("Example Clinic")}>Example Clinic</MenuItem>
          <MenuItem mark={<Avatar name="Sample Clinic" initials="SC" shape="rounded" className="size-9 text-[13px]" />} detail="Harbor Road" checked={clinic === "Sample Clinic"} onSelect={() => setClinic("Sample Clinic")}>Sample Clinic</MenuItem>
          <MenuItem icon={PlusIcon}>Add a clinic</MenuItem>
        </MenuContent>
      </Menu>
      <SidebarSearch keys="⌘K" onClick={onSearch} />
      <SidebarNav>
        <NavLink href="#home" icon={HomeIcon}>Home</NavLink>
        <NavLink href="#schedule" icon={CalendarIcon}>Schedule</NavLink>
        <NavLink href="#inbox" icon={InboxIcon} count={3}>Inbox</NavLink>
        <NavLink href="#results" icon={LabResultIcon} critical={1}>Results</NavLink>
        <NavGroup icon={UsersIcon} label="Patients today" current>{PATIENTS.map(([name, time]) => <NavLink key={name} href="#patient" detail={time} current={name === "Rowan Sample"}>{name}</NavLink>)}</NavGroup>
        <SidebarLabel>Clinical</SidebarLabel>
        <NavLink href="#prescriptions" icon={TabletIcon}>Prescriptions</NavLink>
        <NavLink href="#referrals" icon={ReferralIcon} count={2}>Referrals</NavLink>
        <NavLink href="#care-plans" icon={CarePlanIcon}>Care plans</NavLink>
      </SidebarNav>
      <SidebarFooter account={<SidebarAccount mark={<Avatar name="Dr. Test" initials="DT" tone="accent" className="size-9 text-[13px]" />} name="Dr. Test" detail="Internist" icon={MoreIcon} />}>
        <NavLink href="#settings" icon={SettingsIcon}>Settings</NavLink>
      </SidebarFooter>
    </Sidebar>
  )
}
const Frame = ({ children }: { children: React.ReactNode }) => <div className="flex h-198 overflow-hidden rounded-inset border border-border bg-background">{children}</div>
const Top = ({ children }: { children?: React.ReactNode }) => <div className="flex min-w-0 flex-1 items-center gap-1.5 self-start p-3">{children}</div>

export function Nav() {
  const [log, setLog] = React.useState("")
  return (
    <Page>
      <Spec title="Open"><Frame><SidebarProvider><Side onSearch={() => setLog("search")} /><Top><SidebarToggle /></Top></SidebarProvider></Frame></Spec>
      <Spec title="Folded"><Frame><SidebarProvider defaultCollapsed><Side onSearch={() => setLog("search")} /><Top><SidebarToggle /><Breadcrumb items={[{ label: "Patients today", href: "#patients" }, { label: "Rowan Sample" }]} /></Top></SidebarProvider></Frame></Spec>
      <output data-testid="log" className="text-muted-foreground">{log}</output>
    </Page>
  )
}
