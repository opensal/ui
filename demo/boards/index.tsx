// The design boards, rebuilt with the real components. tests/design.test.mjs measures them against the design.
import { ShapeProvider } from "../../registry/shared/shape"
import { Wave1 } from "./wave1"
import { Wave2 } from "./wave2"
import { Wave3 } from "./wave3"
import { Charts } from "./charts"
import { Record as RecordBoard } from "./record"
import { Visit } from "./visit"
import { Measure } from "./measure"
import { Care } from "./care"
import { Labs } from "./labs"
import { DAILY } from "./daily"
import { Data } from "./data"
import { Pill } from "./pill"
import { Nav } from "./nav"
import { One } from "./one"
import { SIGNIN } from "./signin"
import { STAFF } from "./staff"
import { MAIN } from "./main"
import { SCREENS } from "./screens"
import { Claim } from "./claim"
import { Enrollment, Insurance, Provider } from "./insurance"
import { Sign } from "./sign"
import { Site } from "./site"
import { Specialty } from "./specialty"

/** Everything else is pills. This is the same board with small corners. */
const Rounded = () => <ShapeProvider shape="rounded"><Wave1 /></ShapeProvider>

export const BOARDS: Record<string, () => React.JSX.Element> = { one: One, wave1: Wave1, wave2: Wave2, wave3: Wave3, charts: Charts, record: RecordBoard, visit: Visit, measure: Measure, care: Care, labs: Labs, data: Data, pill: Pill, rounded: Rounded, nav: Nav, sign: Sign, claim: Claim, insurance: Insurance, provider: Provider, enrollment: Enrollment, ...SCREENS, ...SIGNIN, ...STAFF, ...DAILY, ...MAIN, specialty: Specialty, site: Site }
