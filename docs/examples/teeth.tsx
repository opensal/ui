import { ToothChart, ToothPanel, useTeeth } from "@/components/opensal/specialty/teeth"

export default function Example() {
  const chart = useTeeth({ teeth: { 3: { crown: true, rootCanal: true }, 14: { surfaces: { mesial: "decay" } }, 19: { surfaces: { occlusal: "filling" } }, 32: { missing: true } }, defaultTooth: 14, onSave: () => ({ ok: true }) })
  return <div className="flex w-full min-w-0 flex-col gap-5"><ToothChart chart={chart} /><ToothPanel chart={chart} className="max-w-sm" /></div>
}
