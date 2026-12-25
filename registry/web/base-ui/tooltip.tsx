"use client"

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip"

function Tooltip(props: BaseTooltip.Root.Props) {
  return <BaseTooltip.Root {...props} />
}

function TooltipTrigger(props: BaseTooltip.Trigger.Props) {
  return <BaseTooltip.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({ side, sideOffset, ...props }: BaseTooltip.Popup.Props & Pick<BaseTooltip.Positioner.Props, "side" | "sideOffset">) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner side={side} sideOffset={sideOffset} className="z-50">
        <BaseTooltip.Popup data-slot="tooltip-content" role="tooltip" {...props} />
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipTrigger }
