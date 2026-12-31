import * as React from "react"
import { KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions, View } from "react-native"

import { initialsOf } from "../../shared/names"
import { useSignIn, type SignInOptions } from "../../shared/staff-sign-in"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Field, FieldLabel, Input } from "../ui/field"
import type { Insets } from "../ui/screen"
import { Text } from "../ui/text"
import { CodeInput } from "./code-input"
import type { SignInApp } from "./parts"

type SignInFormProps = SignInOptions & {
  title?: string
  /** Under the button: "Only for staff of this clinic. Every sign-in is recorded." Only say what is true. */
  note?: string
  className?: string
}

/** Signing in with two steps: the password, then a passkey or six numbers, with backup codes for a lost phone. */
function SignInForm({ title = "Sign in", note, onPassword, onCode, onPasskey, onBackupCode, onForgot, defaultEmail, className }: SignInFormProps) {
  const s = useSignIn({ onPassword, onCode, onPasskey, onBackupCode, onForgot, defaultEmail })
  const head = (words: string, more?: string) => <View className="gap-1.5"><Text role="heading" className="text-[28px]/8.5 font-semibold tracking-[-0.7px]">{words}</Text>{more && <Text className="text-muted-foreground">{more}</Text>}</View>
  const oops = s.wrong && <Alert variant="destructive">{s.wrong}</Alert>, back = <Button variant="ghost" size="lg" disabled={s.busy} onPress={() => s.go("password")}>Back</Button>
  const mail = <Field><FieldLabel>Work email</FieldLabel><Input keyboardType="email-address" textContentType="username" autoComplete="email" autoCapitalize="none" autoCorrect={false} editable={!s.busy} value={s.email} onChangeText={s.setEmail} /></Field>
  return (
    <View className={cn("w-full max-w-100 gap-4.5 self-center", className)}>
      {s.step === "password" && <>{head(title)}{s.note && <Alert variant="success">{s.note}</Alert>}{mail}<Field agentSecret><FieldLabel>Password</FieldLabel><Input secureTextEntry textContentType="password" autoComplete="current-password" autoCapitalize="none" editable={!s.busy} value={s.password} onChangeText={s.setPassword} onSubmitEditing={s.signIn} returnKeyType="go" /></Field>{oops}<View className="gap-2.5"><Button size="lg" disabled={s.busy} onPress={s.signIn}>Continue</Button>{s.passkey && <Button variant="secondary" size="lg" personOnly disabled={s.busy} onPress={s.passkey}>Use a passkey</Button>}{onForgot && <Button variant="ghost" size="lg" disabled={s.busy} onPress={() => s.go("forgot")}>Forgot your password?</Button>}</View>{note && <Text className="text-sm text-muted-foreground">{note}</Text>}</>}
      {s.step === "code" && <>{head("Check your phone", "Type the 6 numbers from your sign-in app.")}<CodeInput autoFocus value={s.code} onChange={s.setCode} invalid={!!s.wrong} disabled={s.busy} />{oops}<View className="gap-2.5"><Button size="lg" personOnly disabled={s.busy} onPress={s.withCode}>Continue</Button>{onBackupCode && <Button variant="secondary" size="lg" disabled={s.busy} onPress={() => s.go("backup")}>Use a backup code</Button>}{back}</View></>}
      {s.step === "passkey" && <>{head("Use your passkey", "Your account needs it as well as the password.")}{oops}<View className="gap-2.5"><Button size="lg" personOnly disabled={s.busy} onPress={s.passkey}>Use my passkey</Button>{onBackupCode && <Button variant="secondary" size="lg" disabled={s.busy} onPress={() => s.go("backup")}>Use a backup code</Button>}{back}</View></>}
      {s.step === "backup" && <>{head("Use a backup code", "One of the codes you saved when you set up your account. Each works once.")}<Field agentSecret><FieldLabel>Backup code</FieldLabel><Input autoCapitalize="none" autoCorrect={false} spellCheck={false} editable={!s.busy} value={s.code} onChangeText={s.setCode} onSubmitEditing={s.withBackup} className="font-mono" /></Field>{oops}<View className="gap-2.5"><Button size="lg" personOnly disabled={s.busy} onPress={s.withBackup}>Continue</Button><Button variant="ghost" size="lg" disabled={s.busy} onPress={() => s.go(s.second)}>Back</Button></View></>}
      {s.step === "forgot" && <>{head("Reset your password", "We send a link to your work email.")}{mail}{oops}<View className="gap-2.5"><Button size="lg" disabled={s.busy} onPress={s.forgot}>Send the link</Button>{back}</View></>}
    </View>
  )
}

type SignInFrameProps = Insets & {
  app: SignInApp
  /** One line about your app, on a tablet. */
  line?: string
  detail?: string
  /** A picture for the bottom of the panel, on a tablet. It is only a decoration. */
  art?: React.ReactNode
  children: React.ReactNode
}
/** A screen for it. On a phone your name is at the top. On a tablet it has a panel of its own beside the form. */
function SignInFrame({ app, line, detail, art, top = 0, bottom = 0, children }: SignInFrameProps) {
  const wide = useWindowDimensions().width >= 672
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className={cn("flex-1 bg-background", wide && "flex-row")}>
      <View className={cn("rounded-b-[32px] bg-primary px-6 pb-6", wide && "w-[44%] overflow-hidden rounded-none px-8", wide && (art ? "pb-0" : "pb-10"))} style={{ paddingTop: top + (wide ? 32 : 14) }}>
        <View className="flex-row items-center gap-3"><View aria-hidden className="size-10 items-center justify-center rounded-[14px] bg-primary-foreground/15">{app.mark?.(24) ?? <Text className="text-sm font-semibold text-primary-foreground">{initialsOf(app.name)}</Text>}</View><Text className="shrink text-lg/6 font-semibold text-primary-foreground">{app.name}</Text></View>
        {wide && <View className="mt-auto gap-3">{line && <Text className="text-4xl/10.5 font-semibold tracking-[-1.4px] text-primary-foreground">{line}</Text>}{detail && <Text className="text-lg/6.5 text-primary-foreground">{detail}</Text>}</View>}
        {wide && art && <View aria-hidden importantForAccessibility="no-hide-descendants" className="mt-9 flex-row items-end">{art}</View>}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" className="flex-1" contentContainerClassName={cn("grow px-5 pt-7.5", wide && "justify-center px-10")} contentContainerStyle={{ paddingBottom: Math.max(24, bottom) }}>{children}</ScrollView>
    </KeyboardAvoidingView>
  )
}

export { SignInForm, SignInFrame, type SignInFormProps, type SignInFrameProps }
