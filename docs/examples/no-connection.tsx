import { ConnectionBar, NoConnection } from "@/components/opensal/staff/no-connection"

export default function Example() {
  // In your app: const online = useOnline()
  return (
    <div className="w-full overflow-hidden rounded-panel border border-border bg-background">
      <ConnectionBar online={false} />
      <NoConnection className="px-5" unsaved="Your note for Rowan" onRetry={() => undefined} phone="555 010 0100" />
    </div>
  )
}
