import * as React from "react"

/**
 * When the button someone just pressed goes away, the browser forgets where they were. This puts them on what took its
 * place: whatever is marked `data-focus-next`, or the heading. Spread what it returns on the block's own element.
 */
export function useKeepFocus() {
  const last = React.useRef<HTMLElement | null>(null), root = React.useRef<HTMLElement | null>(null)
  React.useEffect(() => {
    const gone = last.current
    if (!gone || gone.isConnected || !root.current?.isConnected || document.activeElement !== document.body) return
    last.current = null
    const marked = root.current.querySelector<HTMLElement>("[data-focus-next]"), next = marked?.matches("[role=group]") ? marked.querySelector<HTMLElement>("input, textarea, button") : marked, to = next ?? root.current.querySelector<HTMLElement>("h2, h3")
    if (!to) return
    if (to.tabIndex < 0) to.tabIndex = -1
    to.focus()
  })
  return { onFocusCapture: (e: React.FocusEvent<HTMLElement>) => { last.current = e.target; root.current = e.currentTarget } }
}
