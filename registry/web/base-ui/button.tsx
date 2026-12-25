"use client"

import * as React from "react"
import { Button as BaseButton } from "@base-ui/react/button"

function Button(props: React.ComponentProps<typeof BaseButton>) {
  return <BaseButton data-slot="button" type="button" {...props} />
}

export { Button }
