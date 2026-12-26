import { CalendarIcon, InboxIcon, LabResultIcon, ReferralIcon, SettingsIcon, UsersIcon } from "@/components/opensal/shared/icons"
import { Avatar } from "@/components/opensal/ui/avatar"
import { NavGroup, NavLink, Sidebar, SidebarAccount, SidebarFooter, SidebarLabel, SidebarNav, SidebarProvider, SidebarSearch, SidebarToggle } from "@/components/opensal/ui/navigation"

export default function Example() {
  return (
    <div className="flex h-162 w-full max-w-lg overflow-hidden rounded-card border border-border bg-background">
      <SidebarProvider>
        <Sidebar>
          <SidebarSearch keys="⌘K" />
          <SidebarNav>
            <NavLink href="#navigation" icon={CalendarIcon}>Schedule</NavLink>
            <NavLink href="#navigation" icon={InboxIcon} count={3}>Inbox</NavLink>
            <NavLink href="#navigation" icon={LabResultIcon} critical={1}>Results</NavLink>
            <NavGroup icon={UsersIcon} label="Patients today" current>
              <NavLink href="#navigation" detail="9:00">Finn Mockup</NavLink>
              <NavLink href="#navigation" detail="9:30" current>Rowan Sample</NavLink>
              <NavLink href="#navigation" detail="10:15">Iris Trial</NavLink>
            </NavGroup>
            <SidebarLabel>Clinical</SidebarLabel>
            <NavLink href="#navigation" icon={ReferralIcon} count={2}>Referrals</NavLink>
          </SidebarNav>
          <SidebarFooter account={<SidebarAccount mark={<Avatar name="Dr. Test" initials="DT" tone="accent" className="size-9 text-[13px]" />} name="Dr. Test" detail="Internist" />}>
            <NavLink href="#navigation" icon={SettingsIcon}>Settings</NavLink>
          </SidebarFooter>
        </Sidebar>
        <div className="p-3"><SidebarToggle /></div>
      </SidebarProvider>
    </div>
  )
}
