"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"
import { Spinner } from "./spinner"

const buttonVariants = cva(
  "group/button relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border border-border-strong bg-card text-sm font-semibold whitespace-nowrap text-foreground shadow-control outline-offset-2 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-ring data-pending:cursor-progress [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-primary-hover bg-primary text-primary-foreground shadow-primary hover:bg-primary-hover",
        outline: "",
        ghost: "border-transparent bg-transparent shadow-none",
        destructive: "text-destructive hover:bg-destructive-surface",
        link: "border-0 bg-transparent text-accent-foreground shadow-none hover:bg-transparent hover:underline",
      },
      // On a touch screen a finger gets 44 pixels, whatever the drawing is.
      size: { default: "h-10 px-3.5 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-0.75", sm: "h-8.5 px-3 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5", lg: "h-12.5 rounded-control-lg px-3.5 text-base/5", icon: "size-10 pointer-coarse:after:absolute pointer-coarse:after:-inset-0.75", link: "min-h-6.5 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

// Last, so it wins over every variant.
const OFF = "disabled:cursor-not-allowed disabled:border-muted disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none data-disabled:cursor-not-allowed data-disabled:border-muted data-disabled:bg-muted data-disabled:text-muted-foreground data-disabled:shadow-none"

type ButtonProps = Omit<React.ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
    /** What pressing this does, in one sentence. An agent has to show it to a person and get a yes. */
    agentConfirm?: string
    /** For signing, consent and acknowledging a critical result. An agent can never press it. */
    personOnly?: boolean
  }

function Button({ className, variant, size, onClick, agentConfirm, personOnly, children, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      {...props}
      className={cn(buttonVariants({ variant, size }), OFF, className)}
      data-agent-confirm={personOnly ? "Only a person can do this" : agentConfirm}
      data-person-only={personOnly ? "" : undefined}
      onClick={(event: React.MouseEvent<HTMLElement>, details?: { source?: string }) => {
        // Second lock: holds even when an app sets up its own agent with looser rules.
        if (personOnly && details?.source === "agent") return
        return onClick?.(event as React.MouseEvent<HTMLButtonElement>)
      }}
    >
      {/* Shows while a promise returned from onClick is still running. */}
      <Spinner className="hidden size-4.5 group-aria-busy/button:block" />
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants, type ButtonProps }
