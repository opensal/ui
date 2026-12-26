import * as React from "react"
import { Pressable, type GestureResponderEvent } from "react-native"
import { cva, type VariantProps } from "class-variance-authority"

import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text, TextClassContext } from "./text"

const buttonVariants = cva("flex-row items-center justify-center gap-2 rounded-control border border-transparent bg-muted active:bg-border", {
  variants: {
    variant: {
      default: "bg-primary active:bg-primary-hover",
      secondary: "",
      ghost: "bg-transparent active:bg-muted",
      destructive: "bg-destructive-surface active:border-destructive active:bg-destructive-surface",
      link: "bg-transparent active:bg-transparent",
    },
    size: { default: "h-10 px-3.5", sm: "h-8.5 px-3", lg: "h-12.5 rounded-control-lg px-3.5", icon: "size-11", link: "min-h-11 border-0 px-0" },
    // A grey button is one you can press, so one you can't is only an outline.
    disabled: { true: "border-border bg-transparent" },
  },
  defaultVariants: { variant: "default", size: "default" },
})
/** Round ends need a little more room beside the words. */
const PILL = { default: "px-4.5", sm: "px-3.5", lg: "px-6", icon: "", link: "" }
/** An icon looks further from a round end than words do, so its side gets less room. */
const SNUG = { default: ["pl-3.5", "pr-3.5"], sm: ["pl-2.75", "pr-2.75"], lg: ["pl-5", "pr-5"], icon: ["", ""], link: ["", ""] }
const isIcon = (child: React.ReactNode) => React.isValidElement(child) && child.type === Icon
const buttonTextVariants = cva("font-semibold text-foreground", {
  variants: {
    variant: { default: "text-primary-foreground", secondary: "", ghost: "", destructive: "text-destructive", link: "text-accent-foreground" },
    size: { default: "text-sm/5", sm: "text-sm/5", lg: "text-base/5", icon: "text-sm/5", link: "text-sm/5" },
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
    /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */
    shape?: Shape
  }

/** React Native only draws words inside a Text, so words next to an icon get one too. */
function worded(children: React.ReactNode) {
  const out: React.ReactNode[] = []
  for (const child of React.Children.toArray(children)) {
    const last = out.length - 1, words = typeof child === "string" || typeof child === "number"
    if (words && typeof out[last] === "string") out[last] = `${out[last]}${child}`
    else out.push(words ? String(child) : child)
  }
  return out.map((c, i) => (typeof c === "string" ? <Text key={`words-${i}`}>{c}</Text> : c))
}

function Button({ className, variant, size, disabled = false, children, agentConfirm: _confirm, personOnly: _person, shape, ...props }: ButtonProps) {
  const pill = usePill(shape), parts = pill ? React.Children.toArray(children) : [], snug = SNUG[size ?? "default"]
  return (
    <TextClassContext.Provider value={cn(buttonTextVariants({ variant, size, disabled }))}>
      <Pressable role="button" hitSlop={size === "sm" ? 5 : size === "default" || !size ? TOUCH : undefined} {...props} disabled={disabled} accessibilityState={{ disabled }} className={cn(buttonVariants({ variant, size, disabled }), pill && cn("rounded-full", PILL[size ?? "default"]), isIcon(parts[0]) && snug[0], isIcon(parts[parts.length - 1]) && snug[1], className)}>
        {worded(children)}
      </Pressable>
    </TextClassContext.Provider>
  )
}

export { Button, buttonTextVariants, buttonVariants, type ButtonProps }
