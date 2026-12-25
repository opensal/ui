"use client"

import { Popover as BasePopover } from "@base-ui/react/popover"

type PopoverProps = Omit<BasePopover.Root.Props, "onOpenChange"> & { onOpenChange?: (open: boolean) => void }
type Placement = Pick<BasePopover.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset">

function Popover({ onOpenChange, ...props }: PopoverProps) {
  return <BasePopover.Root onOpenChange={(open) => onOpenChange?.(open)} {...props} />
}

function PopoverTrigger(props: BasePopover.Trigger.Props) {
  return <BasePopover.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({ side, align, sideOffset, alignOffset, ...props }: BasePopover.Popup.Props & Placement) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner {...{ side, align, sideOffset, alignOffset }} className="z-50">
        <BasePopover.Popup data-slot="popover-content" {...props} />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  )
}

function PopoverTitle(props: BasePopover.Title.Props) {
  return <BasePopover.Title data-slot="popover-title" {...props} />
}

function PopoverClose(props: BasePopover.Close.Props) {
  return <BasePopover.Close data-slot="popover-close" {...props} />
}

export { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger }
