import { OpenChart } from "@/features/chart/open-chart"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; step?: string }> }
/** A chart that was opened from inside the app. The page it was opened from stays behind it. */
export default function Page(props: Props) { return <OpenChart {...props} over /> }
