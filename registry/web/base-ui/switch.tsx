"use client"

import { Switch as BaseSwitch } from "@base-ui/react/switch"

function Switch(props: BaseSwitch.Root.Props) {
  return <BaseSwitch.Root data-slot="switch" nativeButton render={<button />} {...props} />
}

function SwitchThumb(props: BaseSwitch.Thumb.Props) {
  return <BaseSwitch.Thumb data-slot="switch-thumb" {...props} />
}

export { Switch, SwitchThumb }
