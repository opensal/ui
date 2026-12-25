"use client"

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox"

// UI SDK renders a real <button>, Base UI a <span>. Keep the button so labels and :disabled work the same.
function Checkbox(props: BaseCheckbox.Root.Props) {
  return <BaseCheckbox.Root data-slot="checkbox" nativeButton render={<button />} {...props} />
}

function CheckboxIndicator(props: BaseCheckbox.Indicator.Props) {
  return <BaseCheckbox.Indicator data-slot="checkbox-indicator" {...props} />
}

export { Checkbox, CheckboxIndicator }
