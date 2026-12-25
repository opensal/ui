/** The surface every menu, list and popover opens on. */
export const floating = "rounded-xl border border-border bg-popover text-sm text-popover-foreground shadow-floating"

/** One row in a menu or list. */
export const menuItem =
  "flex min-h-9.5 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium text-foreground outline-none select-none hover:bg-accent hover:text-accent-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:hover:bg-transparent"

/** The same two when the controls are pills. The corner of the surface follows the round rows inside it. */
export const pillFloating = "rounded-[28px] p-2"
export const pillItem = "min-h-10 rounded-full px-3.5"
