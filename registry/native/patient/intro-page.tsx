import * as React from "react"
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native"

import type { Picture as Drawing } from "../../shared/art/picture"
import { ChevronLeftIcon } from "../../shared/icons"
import { cn } from "../lib/utils"
import { Picture } from "../motion/picture"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import type { Insets } from "../ui/screen"
import { Text } from "../ui/text"

type IntroPageProps = Insets & {
  picture: Drawing
  /** A small card on the picture that shows what the page is about. */
  note?: React.ReactNode
  /** Your logo and name on the picture, when there is no way back. */
  brand?: React.ReactNode
  /** Something else to stand on the picture, such as a face on a path. It can cover all of it. */
  art?: React.ReactNode
  /** Dots for pages to look through, and what pressing one does. */
  dots?: { at: number; of: number; onGo: (at: number) => unknown }
  /** Which page this is, like { at: 2, of: 5 }. Leave it out on the first and the last one. */
  step?: { at: number; of: number }
  /** Something small over the title, such as a few faces. */
  lead?: React.ReactNode
  title: string
  children?: React.ReactNode
  /** Questions, under the words. */
  ask?: React.ReactNode
  /** What went wrong. */
  error?: string | null
  next: string
  onNext: () => unknown
  skip?: string
  onSkip?: () => unknown
  onBack?: () => unknown
  /** More ways on, under the buttons. */
  more?: React.ReactNode
}

/** One page of getting started: a picture, a few words, and one thing to do. Beside each other on a tablet and a computer. */
function IntroPage({ picture, note, brand, art, dots, step, lead, title, children, ask, error, next, onNext, skip = "Skip", onSkip, onBack, more, top = 0, bottom = 0 }: IntroPageProps) {
  const { width, height } = useWindowDimensions(), wide = width >= 744, w = wide ? Math.round(Math.max(width / 2, width - 560)) : width, [words, setWords] = React.useState(0), h = wide ? height : Math.max(ask ? 210 : 300, height - words + 28)
  return (
    <ScrollView keyboardShouldPersistTaps="handled" className="flex-1 bg-background" contentContainerClassName={wide ? "min-h-full flex-row" : "min-h-full"}>
      <View style={{ width: w, height: h }}>
        <View className="absolute inset-0 overflow-hidden"><Picture picture={picture} width={w} height={h} fill="bottom" /></View>
        {art}{!onBack && brand && <View className="absolute left-4" style={{ top: top + 16 }}>{brand}</View>}
        {onBack && <Button variant="secondary" size="icon" aria-label="Back" className="absolute left-3 bg-card" style={{ top: top + 10 }} onPress={onBack}><Icon icon={ChevronLeftIcon} size={22} /></Button>}
        {note && <View className={cn("mt-auto w-full max-w-108 self-center px-4", wide ? "pb-8" : "pb-11")}><View className="flex-row items-center gap-3 rounded-card border border-border bg-card px-3.5 py-3">{note}</View></View>}
      </View>
      <View onLayout={(e) => setWords(Math.round(e.nativeEvent.layout.height))} className={cn("gap-4.5 bg-background px-5 pt-6", wide ? "flex-1 justify-center px-12" : "-mt-7 rounded-t-panel")} style={{ paddingBottom: bottom + 22 }}><View className="w-full max-w-120 gap-4.5">
        {step && <View role="progressbar" accessible aria-label={`Step ${step.at} of ${step.of}`} aria-valuemin={0} aria-valuemax={step.of} aria-valuenow={step.at} className="flex-row gap-1.5">{Array.from({ length: step.of }, (_, i) => <View key={i} className={cn("h-1.25 flex-1 rounded-full bg-border", i < step.at && "bg-primary")} />)}</View>}
        {dots && <View role="group" aria-label="Pages" className="-ml-3 flex-row">{Array.from({ length: dots.of }, (_, i) => <Pressable key={i} role="button" aria-label={`Page ${i + 1}`} aria-pressed={i + 1 === dots.at} accessibilityState={{ selected: i + 1 === dots.at }} onPress={() => void dots.onGo(i + 1)} className="size-11 items-center justify-center"><View className={cn("size-2 rounded-full bg-input", i + 1 === dots.at && "w-6.5 bg-primary")} /></Pressable>)}</View>}
        {lead}<View className="gap-2"><Text role="heading" className={cn("text-[31px]/9 font-semibold tracking-[-0.4px]", wide && "text-[38px]/11")}>{title}</Text>{children && <Text className="text-muted-foreground">{children}</Text>}</View>
        {ask}{error && <Text role="alert" className="font-medium text-destructive">{error}</Text>}
        <View className="gap-2"><Button size="lg" onPress={onNext}>{next}</Button>{onSkip && <Button variant="ghost" size="lg" onPress={onSkip}><Text className="text-accent-foreground">{skip}</Text></Button>}{more}</View>
      </View></View>
    </ScrollView>
  )
}

export { IntroPage, type IntroPageProps }
