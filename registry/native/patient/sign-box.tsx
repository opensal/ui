import { Pressable, View } from "react-native"

import { RefreshIcon } from "../../shared/app-icons"
import { CheckIcon } from "../../shared/icons"
import { type Signing } from "../../shared/patient"
import { cn } from "../lib/utils"
import { InkPad } from "../main/parts"
import { Button } from "../ui/button"
import { Field, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { Text } from "../ui/text"

type SignBoxProps = { /** Start with NOT_SIGNED, and ask `signingProblem` before you send it. */ value: Signing; onValueChange: (value: Signing) => void; /** What they tick before signing on a screen. */ agree?: { title: string; detail?: string }; className?: string }

/** Where a patient signs: they type their name or draw it, and agree to do it on a screen. It starts empty, and only a person can fill it. */
function SignBox({ value, onValueChange, agree = { title: "I agree to sign this on a screen", detail: "It counts the same as paper. You can ask for paper instead." }, className }: SignBoxProps) {
  const set = (to: Partial<Signing>) => onValueChange({ ...value, ...to }), pad = "h-42.5 w-full rounded-card border border-input bg-card"
  return (
    <View className={cn("gap-3", className)}>
      <Segmented answer size="lg" aria-label="How to sign" options={[{ value: "type", label: "Type" }, { value: "draw", label: "Draw" }]} value={value.how} onValueChange={(how) => set({ how })} />
      {value.how === "type" ? <><Field><FieldLabel className="font-medium">Type your full name</FieldLabel><Input autoComplete="name" value={value.name} onChangeText={(name) => set({ name })} /></Field><View accessible role="img" aria-label={value.name.trim() ? `Your signature: ${value.name.trim()}` : "Your signature, empty"} className={cn(pad, "items-center justify-center px-4")}><Text numberOfLines={1} adjustsFontSizeToFit className="text-[36px]/12 italic">{value.name}</Text></View></>
        : <><InkPad value={value.ink} onValueChange={(ink) => set({ ink })} label="Your signature" hint="Sign here with your finger" hintClassName="inset-x-0 top-18 items-center" className={pad} /><Button variant="ghost" onPress={() => set({ ink: "" })} className="self-center"><Icon icon={RefreshIcon} size={18} color="accentForeground" /><Text className="text-accent-foreground">Start again</Text></Button></>}
      <Pressable role="checkbox" aria-label={[agree.title, agree.detail].filter(Boolean).join(", ")} aria-checked={value.agreed} accessibilityState={{ checked: value.agreed }} onPress={() => set({ agreed: !value.agreed })} className={cn("min-h-15 w-full flex-row items-center gap-3 rounded-inset border-2 border-border bg-card px-3.5 py-2.5", value.agreed && "border-primary bg-accent")}>
        <View className={cn("size-6 items-center justify-center rounded-md border-2 border-input bg-card", value.agreed && "border-primary bg-primary")}>{value.agreed && <Icon icon={CheckIcon} size={16} strokeWidth={2.4} color="primaryForeground" />}</View>
        <View className="min-w-0 flex-1"><Text className="font-semibold">{agree.title}</Text>{agree.detail && <Text className="text-sm/5 text-muted-foreground">{agree.detail}</Text>}</View>
      </Pressable>
    </View>
  )
}

export { SignBox, type SignBoxProps }
