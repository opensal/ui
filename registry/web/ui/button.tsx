"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-control border text-sm font-semibold whitespace-nowrap outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:border-muted disabled:bg-muted disabled:text-muted-foreground data-disabled:cursor-not-allowed data-disabled:border-muted data-disabled:bg-muted data-disabled:text-muted-foreground data-pending:cursor-progress [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-primary-hover bg-primary text-primary-foreground hover:bg-primary-hover",
        outline: "border-border bg-card text-foreground hover:bg-background",
        ghost: "border-transparent bg-transparent text-foreground hover:bg-muted",
        destructive: "border-border bg-card text-destructive hover:bg-destructive-surface",
      },
      size: { default: "h-10 px-3.5", lg: "h-12 px-5 text-base", icon: "size-10" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

type ButtonProps = Omit<React.ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
    /** What pressing this does, in one sentence. An agent has to show it to a person and get a yes. */
    agentConfirm?: string
    /** For signing, consent and acknowledging a critical result. An agent can never press it. */
    personOnly?: boolean
  }

function Button({ className, variant, size, onClick, agentConfirm, personOnly, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      {...props}
      className={cn(buttonVariants({ variant, size }), className)}
      data-agent-confirm={personOnly ? "Only a person can do this" : agentConfirm}
      data-person-only={personOnly ? "" : undefined}
      onClick={(event: React.MouseEvent<HTMLElement>, details?: { source?: string }) => {
        // Second lock: holds even when an app sets up its own agent with looser rules.
        if (personOnly && details?.source === "agent") return
        return onClick?.(event as React.MouseEvent<HTMLButtonElement>)
      }}
    />
  )
}

export { Button, buttonVariants, type ButtonProps }
