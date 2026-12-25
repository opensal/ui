import { today } from "@/components/opensal/shared/dates"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/opensal/ui/tabs"

export default function Example() {
  return (
    <Tabs defaultValue="summary" className="w-full max-w-md">
      <TabsList aria-label="Chart">
        <TabsTab value="summary">Summary</TabsTab>
        <TabsTab value="results">Results</TabsTab>
        <TabsTab value="medicines">Medicines</TabsTab>
      </TabsList>
      <TabsPanel value="summary">One critical result needs review.</TabsPanel>
      <TabsPanel value="results">Five results came back today.</TabsPanel>
      <TabsPanel value="medicines">Three prescribed, one reported by the patient.</TabsPanel>
    </Tabs>
  )
}
