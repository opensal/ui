import * as React from "react"

import { CheckIcon } from "../../shared/icons"
import { Icon } from "../ui/icon"

/** The green tick beside something finished. The words next to it say what. */
function DoneMark() {
  return <span className="flex size-13 shrink-0 items-center justify-center rounded-[15px] bg-status-normal-surface text-status-normal"><Icon icon={CheckIcon} size={28} /></span>
}

export { DoneMark }
