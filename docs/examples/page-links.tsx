import { PageLinks } from "@/components/opensal/site/page-links"

export default function Example() {
  return <PageLinks className="w-full max-w-xl" before={{ title: "Medicines", href: "#medicines" }} after={{ title: "Vitals", href: "#vitals" }} />
}
