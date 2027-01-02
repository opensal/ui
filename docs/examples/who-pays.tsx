import { WhoPays } from "@/components/opensal/patient/who-pays"

export default function Example() {
  return <WhoPays className="max-w-110" label="You pay about" amount="$45.00" insurance={13500} you={4500} lines={[{ label: "The visit", amount: "$180.00" }, { label: "Insurance pays", amount: "$135.00" }]} note="This is an estimate. The bill may be different." />
}
