import * as React from "react"
import { TextInput, View } from "react-native"

import { AlertCircleIcon } from "../../shared/icons"
import { useTheme } from "../lib/use-theme"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Icon } from "./icon"
import { Text } from "./text"

type FieldValue = { label?: string; hint?: string; invalid?: boolean; setLabel: (text?: string) => void; setHint: (text?: string) => void }
const FieldContext = React.createContext<FieldValue | null>(null)

/** The label and help text of the field around a control. */
const useField = () => React.useContext(FieldContext)

type FieldProps = React.ComponentProps<typeof View> & {
  invalid?: boolean
  /** Same as on the web. There is no agent on React Native yet, so today nothing reads the field. */
  agentSecret?: boolean
}

function Field({ className, invalid, agentSecret: _secret, ...props }: FieldProps) {
  const [label, setLabel] = React.useState<string>(), [hint, setHint] = React.useState<string>()
  const value = React.useMemo(() => ({ label, hint, invalid, setLabel, setHint }), [label, hint, invalid])
  return <FieldContext.Provider value={value}><View {...props} className={cn("gap-1.5", className)} /></FieldContext.Provider>
}

type FieldTextProps = Omit<React.ComponentProps<typeof Text>, "children"> & { children: string }

// iOS can't point an input at a separate label, so the field hands the words to its input,
// and hides the originals from screen readers to avoid reading them twice.
const SEEN_ONLY = { accessibilityElementsHidden: true, importantForAccessibility: "no" } as const

function FieldLabel({ className, children, ...props }: FieldTextProps) {
  const set = React.useContext(FieldContext)?.setLabel
  React.useEffect(() => { set?.(children); return () => set?.(undefined) }, [set, children])
  return <Text {...SEEN_ONLY} {...props} className={cn("font-semibold", className)}>{children}</Text>
}

function FieldDescription({ className, children, ...props }: FieldTextProps) {
  const set = React.useContext(FieldContext)?.setHint
  React.useEffect(() => { set?.(children); return () => set?.(undefined) }, [set, children])
  return <Text {...SEEN_ONLY} {...props} className={cn("text-muted-foreground", className)}>{children}</Text>
}

/** Shows while its field is invalid, and is read out when it appears. */
function FieldError({ className, children, ...props }: FieldTextProps) {
  const field = React.useContext(FieldContext), set = field?.setHint, shown = !!field?.invalid
  React.useEffect(() => { if (!shown) return; set?.(children); return () => set?.(undefined) }, [set, children, shown])
  if (!shown) return null
  return (
    <View role="alert" className="flex-row items-start gap-1.5">
      <Icon icon={AlertCircleIcon} color="destructive" />
      <Text {...props} className={cn("shrink text-destructive", className)}>{children}</Text>
    </View>
  )
}

function Input({ className, shape, ...props }: React.ComponentProps<typeof TextInput> & { /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape }) {
  const pill = usePill(shape), field = React.useContext(FieldContext), { mutedForeground } = useTheme()
  return (
    <TextInput
      accessibilityLabel={field?.label}
      accessibilityHint={field?.hint}
      placeholderTextColor={mutedForeground}
      {...props}
      className={cn("h-12 w-full rounded-control border border-input bg-card px-3 py-0 font-sans text-base text-foreground tabular-nums focus:border-ring", pill && "rounded-full px-4.5", field?.invalid && "border-destructive", props.editable === false && "border-border bg-muted text-status-draft", className)}
    />
  )
}

export { Field, FieldDescription, FieldError, FieldLabel, Input, useField }
