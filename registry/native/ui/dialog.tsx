import * as React from "react"
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, useWindowDimensions, View } from "react-native"

import { CloseIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Icon } from "./icon"
import { Text } from "./text"

type OverlayProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children?: React.ReactNode
  /** The actions. In a sheet they stay in view while the body scrolls. */
  footer?: React.ReactNode
  /** Room for the phone's home bar, from your safe area library. */
  bottomInset?: number
}

function Overlay({ open, onOpenChange, place, children }: Pick<OverlayProps, "open" | "onOpenChange" | "children"> & { place: string }) {
  return (
    <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => onOpenChange(false)}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className={cn("flex-1 bg-overlay", place)}>
        <Pressable aria-hidden accessible={false} importantForAccessibility="no" onPress={() => onOpenChange(false)} className="absolute inset-0" />
        {children}
      </KeyboardAvoidingView>
    </Modal>
  )
}

/** For a short question or a small task. For a form, use a Sheet. */
function Dialog({ open, onOpenChange, title, description, children, footer }: OverlayProps & { description?: string }) {
  return (
    <Overlay open={open} onOpenChange={onOpenChange} place="items-center justify-center p-4">
      <View role="dialog" aria-modal aria-label={title} accessibilityViewIsModal className="w-full max-w-md gap-4.5 rounded-panel border border-border bg-popover p-5 shadow-floating">
        <View className="gap-1.5"><Text role="heading" className="text-lg/6 font-semibold">{title}</Text>{description && <Text className="text-muted-foreground">{description}</Text>}</View>
        {children}
        {footer && <View className="flex-row flex-wrap justify-end gap-2">{footer}</View>}
      </View>
    </Overlay>
  )
}

/** A panel from the bottom of the screen, for a form or a longer choice. */
function Sheet({ open, onOpenChange, title, children, footer, bottomInset = 0, middle }: OverlayProps & { /** With room, stand in the middle of the window instead of at its bottom. */ middle?: boolean }) {
  const { width } = useWindowDimensions(), free = !!middle && width >= 700
  return (
    <Overlay open={open} onOpenChange={onOpenChange} place={free ? "justify-center" : "justify-end"}>
      <View role="dialog" aria-modal aria-label={title} accessibilityViewIsModal className={cn("max-h-[92%] w-full self-center bg-popover", free ? "max-w-120 rounded-panel" : "max-w-170 rounded-t-panel")}>
        {!free && <View aria-hidden className="mt-2 h-1.25 w-9 self-center rounded-[3px] bg-border-strong" />}
        <View className={cn("flex-row items-center justify-between py-2 pr-2 pl-5", free && "pt-3.5 pr-3")}>
          <Text role="heading" className="shrink text-xl/6.5 font-semibold">{title}</Text>
          <Button variant="ghost" size="icon" aria-label="Close" onPress={() => onOpenChange(false)}><Icon icon={CloseIcon} size={22} /></Button>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" className="shrink" contentContainerClassName="gap-4.5 px-5 pt-2 pb-5" contentContainerStyle={footer ? undefined : { paddingBottom: 20 + bottomInset }}>{children}</ScrollView>
        {footer && <View className="gap-2.5 border-t border-border px-5 pt-3" style={{ paddingBottom: Math.max(12, bottomInset - 2) }}>{footer}</View>}
      </View>
    </Overlay>
  )
}

export { Dialog, Sheet, type OverlayProps }
