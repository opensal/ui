"use client"

import { Radio as BaseRadio } from "@base-ui/react/radio"
import { RadioGroup as BaseGroup } from "@base-ui/react/radio-group"

type RadioGroupProps = Omit<BaseGroup.Props<string>, "onValueChange"> & { onValueChange?: (value: string) => void }

function RadioGroup({ onValueChange, ...props }: RadioGroupProps) {
  return <BaseGroup data-slot="radio-group" onValueChange={(value: string) => onValueChange?.(value)} {...props} />
}

function Radio(props: BaseRadio.Root.Props<string>) {
  return <BaseRadio.Root data-slot="radio" nativeButton render={<button />} {...props} />
}

function RadioIndicator(props: BaseRadio.Indicator.Props) {
  return <BaseRadio.Indicator data-slot="radio-indicator" {...props} />
}

export { Radio, RadioGroup, RadioIndicator }
