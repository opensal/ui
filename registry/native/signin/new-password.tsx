import * as React from "react"
import { View } from "react-native"

import { CheckIcon } from "../../shared/icons"
import { passwordRules } from "../../shared/staff-sign-in"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type NewPasswordProps = {
  value: string
  onChange: (password: string) => void
  label?: string
  /** Their name and email, so neither can be in it. */
  not?: string[]
  error?: string | null
  disabled?: boolean
  className?: string
}

/** A new password, with what it still needs. It can be shown, so nobody has to type it twice. */
function NewPassword({ value, onChange, label = "New password", not, error, disabled, className }: NewPasswordProps) {
  const [seen, setSeen] = React.useState(false)
  return (
    <View className={cn("w-full max-w-100 gap-2.5", className)}>
      <Field invalid={!!error} agentSecret><FieldLabel>{label}</FieldLabel><View className="justify-center"><Input secureTextEntry={!seen} textContentType="newPassword" autoComplete="new-password" autoCapitalize="none" autoCorrect={false} spellCheck={false} editable={!disabled} value={value} onChangeText={onChange} className="pr-20" /><View className="absolute right-1"><Button variant="ghost" personOnly aria-label={seen ? "Hide the password" : "Show the password"} disabled={disabled} onPress={() => setSeen(!seen)}>{seen ? "Hide" : "Show"}</Button></View></View><FieldError>{error ?? ""}</FieldError></Field>
      <View className="gap-1">{passwordRules(value, not).map((r) => <View key={r.id} accessible aria-label={`${r.words}, ${r.ok ? "done" : "not yet"}`} className="min-h-6 flex-row items-center gap-2"><View className={cn("size-4.5 shrink-0 items-center justify-center rounded-full", r.ok ? "bg-green-surface" : "border border-border-strong")}>{r.ok && <Icon icon={CheckIcon} size={12} color="greenForeground" strokeWidth={2.4} />}</View><Text className={cn("shrink text-sm", r.ok ? "text-green-foreground" : "text-muted-foreground")}>{r.words}</Text></View>)}</View>
    </View>
  )
}

export { NewPassword, type NewPasswordProps }
