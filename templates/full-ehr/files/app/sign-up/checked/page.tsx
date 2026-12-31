import type { Metadata } from "next"

import { SplitScreen } from "@/features/parts/split"
import { StepHead } from "@/features/parts/wizard"

export const metadata: Metadata = { title: "Your email", robots: { index: false } }
/** Where the link in the email ends. The person goes on in the window they came from. */
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) { const { error } = await searchParams; return <SplitScreen brand={process.env.APP_NAME || "OpenSal EHR"} line="Open your clinic in one afternoon.">{error ? <StepHead title="This link has ended" detail="Go back and ask for a new email." /> : <StepHead title="Thank you, that is your email" detail="Go back to the window you came from, and press Continue. You can close this one." />}</SplitScreen> }
