import { BarsIcon } from "@/components/opensal/shared/app-icons"
import { CalendarIcon, HomeIcon, TestTubeIcon } from "@/components/opensal/shared/icons"
import { SiteBar } from "@/components/opensal/site/site-bar"
import { Button } from "@/components/opensal/ui/button"

export default function Example() {
  return (
    // The bar is fixed to the window. This box holds it in the example.
    <div className="relative h-100 w-full overflow-hidden contain-layout">
      <SiteBar
        brand="Example Clinic"
        home="#home"
        items={[
          { label: "Care", href: "#care", width: 620, links: [{ label: "Visits", detail: "Book one, or change it.", href: "#visits", icon: CalendarIcon, tone: "blue" }, { label: "Results", detail: "What your tests found.", href: "#results", icon: TestTubeIcon, tone: "rose" }, { label: "Trends", detail: "Your numbers over time.", href: "#trends", icon: BarsIcon, tone: "green" }, { label: "At home", detail: "Look after yourself.", href: "#at-home", icon: HomeIcon, tone: "amber" }] },
          { label: "Prices", href: "#prices" },
          { label: "Find us", href: "#find-us" },
        ]}
        actions={<Button className="h-11">Book a visit</Button>}
      />
    </div>
  )
}
