import { CommandIcon, HomeIcon } from "@/components/opensal/shared/icons"
import { FlowLines } from "@/components/opensal/site/flow-lines"
import { Icon } from "@/components/opensal/ui/icon"

export default function Example() {
  return <FlowLines className="max-w-3xl" label="The clinic sends its records through your server to the web, a phone and a report." from={<Icon icon={HomeIcon} size={56} className="text-blue-foreground" />} through={{ label: "Your server", detail: "Keeps the keys" }} to={["Web app", "Phone app", "Reports"].map((label) => ({ label, icon: CommandIcon }))} />
}
