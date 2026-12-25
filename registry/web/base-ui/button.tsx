"use client"

import * as React from "react"
import { Button as BaseButton } from "@base-ui/react/button"

type ButtonProps = Omit<React.ComponentProps<typeof BaseButton>, "onClick"> & {
  onClick?: (event: React.MouseEvent<HTMLElement>, details?: { source?: string }) => unknown
}

/** Returning a promise from onClick keeps the button pending until it settles, as it does on UI SDK. */
function Button({ onClick, ...props }: ButtonProps) {
  const [pending, setPending] = React.useState(false), running = React.useRef(false)
  return (
    <BaseButton
      data-slot="button"
      type="button"
      {...props}
      {...(pending && { "aria-busy": true, "aria-disabled": true, "data-pending": "" })}
      onClick={(event: React.MouseEvent<HTMLElement>) => {
        if (running.current) return event.preventDefault()
        const result = onClick?.(event)
        if (!(result instanceof Promise)) return
        running.current = true
        setPending(true)
        const done = () => { running.current = false; setPending(false) }
        result.then(done, done)
      }}
    />
  )
}

export { Button }
