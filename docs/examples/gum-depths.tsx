import { GumDepths } from "@/components/opensal/specialty/gum-depths"

export default function Example() {
  return <GumDepths title="Gum depths, lower left" limit={3} teeth={[{ tooth: 18, depths: [5, 4, 6], bleeding: true }, { tooth: 19, depths: [4, 3, 5] }, { tooth: 20, depths: [3, 2, 3] }, { tooth: 21, depths: [3, null, 3] }, { tooth: 22, depths: [2, 2, 3] }]} />
}
