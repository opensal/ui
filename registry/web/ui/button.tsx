"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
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
const pillVariants = cva("rounded-full border-transparent bg-muted shadow-none hover:bg-border", {
  variants: {
    variant: {
      default: "border-transparent bg-primary shadow-none hover:bg-primary-hover",
      outline: "",
      ghost: "bg-transparent hover:bg-muted",
      destructive: "bg-destructive-surface hover:bg-destructive-surface",
      link: "bg-transparent hover:bg-transparent",
    },
    size: { default: "px-4.5", sm: "px-3.5", lg: "rounded-full px-6", icon: "", link: "" },
  },
  defaultVariants: { variant: "default", size: "default" },
})
/** An icon looks further from a round end than words do, so its side gets less room. */
const SNUG = { default: ["pl-3.5", "pr-3.5"], sm: ["pl-2.75", "pr-2.75"], lg: ["pl-5", "pr-5"], icon: ["", ""], link: ["", ""] }
const isIcon = (child: React.ReactNode) => React.isValidElement(child) && child.type === Icon

// Last, so it wins over every variant.
const OFF = "disabled:cursor-not-allowed disabled:border-muted disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none data-disabled:cursor-not-allowed data-disabled:border-muted data-disabled:bg-muted data-disabled:text-muted-foreground data-disabled:shadow-none"
// A flat grey pill is a button you can press, so one you can't is only an outline.
const PILL_OFF = "disabled:border-border disabled:bg-transparent data-disabled:border-border data-disabled:bg-transparent"

type ButtonProps = Omit<React.ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
    /** What pressing this does, in one sentence. An agent has to show it to a person and get a yes. */
    agentConfirm?: string
    /** For signing, consent and acknowledging a critical result. An agent can never press it. */
    personOnly?: boolean
    /** Leave it out to follow the ShapeProvider around it. */
    shape?: Shape
  }

function Button({ className, variant, size, onClick, agentConfirm, personOnly, shape, children, ...props }: ButtonProps) {
  const pill = usePill(shape), parts = pill ? React.Children.toArray(children) : [], snug = SNUG[size ?? "default"]
  return (
    <ButtonPrimitive
      {...props}
      className={cn(buttonVariants({ variant, size }), pill && pillVariants({ variant, size }), isIcon(parts[0]) && snug[0], isIcon(parts[parts.length - 1]) && snug[1], OFF, pill && PILL_OFF, className)}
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
