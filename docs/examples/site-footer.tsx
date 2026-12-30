import { PulseLine, SiteFooter } from "@/components/opensal/site/site-footer"

export default function Example() {
  return (
    <div className="w-full">
      <SiteFooter columns={[{ title: "Care", links: [{ label: "Visits", href: "#visits" }, { label: "Results", href: "#results" }] }, { title: "Clinic", links: [{ label: "Find us", href: "#find-us" }, { label: "Prices", href: "#prices" }] }]}>Example Clinic. Every person here is made up.</SiteFooter>
      <PulseLine className="mt-8" />
    </div>
  )
}
