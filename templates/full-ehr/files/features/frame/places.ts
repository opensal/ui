import { CalendarIcon, HomeIcon, ImmunizationIcon, InboxIcon, LabResultIcon, ReferralIcon, SettingsIcon, UsersIcon, VideoIcon, type IconShape } from "@/components/opensal/shared/icons"
import { ColumnsIcon, CreditCardIcon, SignatureIcon } from "@/components/opensal/shared/main-icons"
import type { Hue } from "@/components/opensal/main/parts"
import type { Right } from "@/data/team"

export type Place = { label: string; short?: string; href: string; icon: IconShape; hue: Hue; group: "Today" | "Care" | "Documents" | "Business"; count?: number; critical?: number; /** One of these rights is enough to see it. Without a list, everybody does. */ needs?: Right[] }
/** The sections of the app. Take a line out to remove a section from every menu. The numbers are samples. */
export const PLACES: Place[] = [
  { label: "Dashboard", short: "Home", href: "/", icon: HomeIcon, hue: "blue", group: "Today" },
  { label: "Calendar", href: "/calendar", icon: CalendarIcon, hue: "blue", group: "Today" },
  { label: "Inbox", href: "/inbox", icon: InboxIcon, hue: "blue", group: "Today", count: 5 },
  { label: "Patients", href: "/patients", icon: UsersIcon, hue: "blue", group: "Care" },
  { label: "Telehealth", href: "/telehealth", icon: VideoIcon, hue: "violet", group: "Care", count: 1, needs: ["charts", "calendar"] },
  { label: "Orders and results", href: "/orders", icon: LabResultIcon, hue: "rose", group: "Care", critical: 1, needs: ["charts"] },
  { label: "Referrals and records", href: "/referrals", icon: ReferralIcon, hue: "teal", group: "Care", count: 2, needs: ["charts", "calendar"] },
  { label: "Forms and eSignature", href: "/forms", icon: SignatureIcon, hue: "violet", group: "Documents", count: 3 },
  { label: "Billing", href: "/billing", icon: CreditCardIcon, hue: "green", group: "Business", needs: ["payments", "claims"] },
  { label: "Insurance", href: "/insurance", icon: ImmunizationIcon, hue: "blue", group: "Business", count: 3, needs: ["claims"] },
  { label: "Reports", href: "/reports", icon: ColumnsIcon, hue: "amber", group: "Business", needs: ["reports"] },
  { label: "Account and settings", href: "/account", icon: SettingsIcon, hue: "blue", group: "Business" },
]
/** The four that are always in reach on a phone. */
export const PHONE = ["/", "/calendar", "/patients", "/inbox"]
export const isAt = (path: string, href: string): boolean => (href === "/account" && isAt(path, "/team") ? true : href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`))
