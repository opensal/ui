// The specialty screens at the width they have beside an open sidebar. Each one is its docs example.
import * as React from "react"
import Dentistry from "../../docs/examples/dentistry-screen"
import MentalHealth from "../../docs/examples/mental-health-screen"
import Urology from "../../docs/examples/urology-screen"
import Pediatrics from "../../docs/examples/pediatrics-screen"
import Surgery from "../../docs/examples/surgery-screen"
import InternalMedicine from "../../docs/examples/internal-medicine-screen"
import Pregnancy from "../../docs/examples/pregnancy-screen"
import Gynecology from "../../docs/examples/gynecology-screen"

const at = (Screen: () => React.JSX.Element) => () => <div data-screen="" className="w-336"><Screen /></div>
export const SCREENS: Record<string, () => React.JSX.Element> = { dentistry: at(Dentistry), mental: at(MentalHealth), urology: at(Urology), pediatrics: at(Pediatrics), surgery: at(Surgery), internal: at(InternalMedicine), pregnancy: at(Pregnancy), gynecology: at(Gynecology) }
