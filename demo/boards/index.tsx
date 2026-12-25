// The design boards, rebuilt with the real components. tests/design.test.mjs measures them against the design.
import { Wave1 } from "./wave1"
import { Labs } from "./labs"

export const BOARDS: Record<string, () => React.JSX.Element> = { wave1: Wave1, labs: Labs }
