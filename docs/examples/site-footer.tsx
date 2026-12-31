import { FooterName, HoldStill, SiteFooter } from "@/components/opensal/site/site-footer"

const COLUMNS = [
  { title: "Care", links: ["Visits", "Results", "Messages", "Prescriptions", "Vaccines"] },
  { title: "Clinicians", links: ["Dr. Test", "Dr. Sample", "Nurse Demo"] },
  { title: "Visit us", links: ["Main Street", "Riverside", "Opening hours", "Parking"] },
  { title: "Paying", links: ["Prices", "Insurance", "Pay a bill"] },
  { title: "Example Clinic", links: ["About us", "Jobs", "Privacy", "Accessibility"] },
].map((c) => ({ title: c.title, links: c.links.map((label) => ({ label, href: `#${label.toLowerCase().replace(/\W+/g, "-")}` })) }))

export default function Example() {
  return (
    <div className="w-full">
      <SiteFooter columns={COLUMNS} tools={<HoldStill />}><p>© Example Clinic. Every person and place here is made up.</p></SiteFooter>
      <FooterName name="Example Clinic" className="mt-14 mb-8 md:mt-20" />
    </div>
  )
}
