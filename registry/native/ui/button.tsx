import * as React from "react"
import { Pressable, type GestureResponderEvent } from "react-native"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"
import { Text, TextClassContext } from "./text"

const buttonVariants = cva("flex-row items-center justify-center gap-2 rounded-control border border-border-strong bg-card shadow-control active:bg-background", {
  variants: {
    variant: {
      default: "border-primary-hover bg-primary shadow-primary active:bg-primary-hover",
      outline: "",
      ghost: "border-transparent bg-transparent shadow-none",
      destructive: "active:bg-destructive-surface",
    },
    size: { default: "h-10 px-3.5", sm: "h-8.5 px-3", lg: "h-12.5 rounded-control-lg px-3.5", icon: "size-11" },
    disabled: { true: "border-muted bg-muted shadow-none" },
  },
  defaultVariants: { variant: "default", size: "default" },
})
const buttonTextVariants = cva("font-semibold text-foreground", {
  variants: {
    variant: { default: "text-primary-foreground", outline: "", ghost: "", destructive: "text-destructive" },
    size: { default: "text-sm/5", sm: "text-sm/5", lg: "text-base/5", icon: "text-sm/5" },
    disabled: { true: "text-muted-foreground" },
  },
  defaultVariants: { variant: "default", size: "default" },
})
// The default button is 40 points tall. The extra touch area brings it to 44.
const TOUCH = { top: 2, bottom: 2 }

type ButtonProps = Omit<React.ComponentProps<typeof Pressable>, "children" | "onPress" | "disabled"> &
  Omit<VariantProps<typeof buttonVariants>, "disabled"> & {
    children?: React.ReactNode
    disabled?: boolean
    onPress?: (event: GestureResponderEvent) => unknown
    /** Same as on the web. There is no agent on React Native yet, so today only a person can press any button. */
    agentConfirm?: string
    /** Same as on the web. There is no agent on React Native yet, so today only a person can press any button. */
    personOnly?: boolean
  }

function Button({ className, variant, size, disabled = false, children, agentConfirm: _confirm, personOnly: _person, ...props }: ButtonProps) {
  return (
    <TextClassContext.Provider value={cn(buttonTextVariants({ variant, size, disabled }))}>
      <Pressable role="button" hitSlop={size === "sm" ? 5 : size === "default" || !size ? TOUCH : undefined} {...props} disabled={disabled} accessibilityState={{ disabled }} className={cn(buttonVariants({ variant, size, disabled }), className)}>
        {typeof children === "string" ? <Text>{children}</Text> : children}
      </Pressable>
    </TextClassContext.Provider>
  )
}

export { Button, buttonTextVariants, buttonVariants, type ButtonProps }
