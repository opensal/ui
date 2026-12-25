import { CalendarIcon, InboxIcon, LabResultIcon, UsersIcon } from "@/components/opensal/shared/icons"
import { NavLink, Sidebar, SidebarLabel } from "@/components/opensal/ui/navigation"

export default function Example() {
  return (
    <div className="h-72 w-60 overflow-hidden rounded-card border border-border bg-muted">
      <Sidebar title="Example Clinic" aria-label="Clinic">
        <NavLink href="#/navigation" icon={UsersIcon} current>Patients</NavLink>
        <NavLink href="#/navigation" icon={CalendarIcon}>Schedule</NavLink>
        <NavLink href="#/navigation" icon={InboxIcon} count={3}>Inbox</NavLink>
        <SidebarLabel>Clinical</SidebarLabel>
        <NavLink href="#/navigation" icon={LabResultIcon} count={12}>Results</NavLink>
      </Sidebar>
    </div>
  )
}
