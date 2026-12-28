import * as React from "react"
import { View } from "react-native"
import { Circle, Path, Rect, Svg, Text as SvgText } from "react-native-svg"

import { PointerIcon } from "../../shared/main-icons"
import { boardFigure, type Agreement, type BoardPointer, type BoardReadings, type BoardStroke, type BoardWords, type InkColor } from "../../shared/main/call"
import { linePath } from "../../shared/main/trend"
import { DIGITS, useFont } from "../lib/use-font"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { Loop } from "../motion/motion"
import { Icon, type ThemeColor } from "../ui/icon"
import { Text } from "../ui/text"
import { CallControls, Feed, LeaveButton, SelfView, type CallBase } from "./call-parts"
import { Frame, type Insets } from "./parts"

type CallBoardScreenProps = Insets & Omit<CallBase, "caption" | "seconds"> & {
  board: { title: string; /** What the chart shows, in words. */ summary: string; readings: BoardReadings }
  /** Everything on the board, from both sides. Send new ink through your visit's data channel. */
  strokes: BoardStroke[]
  words: BoardWords[]
  /** Where the others are pointing. */
  pointers: BoardPointer[]
  onDraw: (stroke: Omit<BoardStroke, "id" | "by">) => void
  /** What you draw with. */
  ink?: InkColor
  agreed: Agreement[]
}
const WIDTH = 620, HEIGHT = 540
const STROKE: Record<InkColor, ThemeColor> = { rose: "rose", blue: "primary", green: "green" }, WORDS: Record<InkColor, ThemeColor> = { rose: "roseForeground", blue: "accentForeground", green: "greenForeground" }, NAME: Record<InkColor, string> = { rose: "bg-rose-solid", blue: "bg-primary", green: "bg-green-solid" }

/** A video visit where both sides look at the same picture. Draw on it with a finger. */
function CallBoardScreen({ top = 0, bottom = 0, person, self, warning, media, onMediaChange, onLeave, board, agreed, ...ink }: CallBoardScreenProps) {
  const list = agreed.filter((a) => a.on), name = (text: string) => <View className="absolute bottom-2 left-2 rounded-full bg-stage px-2.5 py-1"><Text className="text-[13px]/4.5 font-semibold text-primary-foreground">{text}</Text></View>
  return (
    <Frame contentClassName="pt-0 pb-4"
      head={<View className="w-full max-w-160 shrink-0 flex-row gap-2 self-center px-4 pb-3" style={{ paddingTop: top + 7 }}><Feed person={person} width={112} office className="h-32 min-w-0 flex-1 rounded-[24px]">{name(person.name)}</Feed>{media.camera ? <Feed person={{ ...self, name: "You" }} width={112} still className="h-32 min-w-0 flex-1 rounded-[24px]">{name("You")}</Feed> : <View className="h-32 min-w-0 flex-1 items-center justify-center rounded-[24px] bg-stage-back"><SelfView self={self} on={false} width={80} height={80} radius={20} ring="outline-transparent" />{name("You")}</View>}</View>}
      foot={<View className="w-full max-w-120 shrink-0 flex-row items-center justify-between self-center px-5 pt-3" style={{ paddingBottom: Math.max(16, bottom + 2) }}><CallControls media={media} onMediaChange={onMediaChange} /><LeaveButton onLeave={onLeave} /></View>}>
      {!!warning && <Text className="font-semibold text-destructive">{warning}</Text>}
      <View className="rounded-[24px] border border-border bg-card px-3.5 pt-3.5 pb-2"><Text role="heading" className="text-lg/6 font-semibold">{board.title}</Text><Board board={board} {...ink} /></View>
      {list.length > 0 && <View className="rounded-[24px] bg-accent px-4.5 py-3.5"><Text role="heading" className="font-semibold text-accent-foreground">What you agreed</Text>{list.map((a) => <Text key={a.id} className="mt-1">{a.text}{!!a.detail && <Text className="text-muted-foreground">{`, ${a.detail.charAt(0).toLowerCase()}${a.detail.slice(1)}`}</Text>}</Text>)}</View>}
    </Frame>
  )
}

function Board({ board, strokes, words, pointers, onDraw, ink = "rose" }: Pick<CallBoardScreenProps, "board" | "strokes" | "words" | "pointers" | "onDraw" | "ink">) {
  const theme = useTheme(), font = useFont(), f = boardFigure(board.readings, WIDTH, HEIGHT), [room, setRoom] = React.useState({ width: 0, height: 0 }), pen = React.useRef<string | null>(null), [line, setLine] = React.useState<string | null>(null), last = f.points.length - 1
  const on = (e: { nativeEvent: { locationX: number; locationY: number } }) => f.toBoard(e.nativeEvent.locationX, e.nativeEvent.locationY, room.width, room.height), up = () => { if (pen.current?.includes("L")) onDraw({ color: ink, path: pen.current }); pen.current = null; setLine(null) }
  const words22 = { ...DIGITS, fontFamily: font, fontSize: 22 } as const
  return (
    <View accessible role="img" aria-label={board.summary} className="mt-1.5 h-75" onLayout={(e) => setRoom(e.nativeEvent.layout)} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={(e) => { pen.current = `M${on(e)}`; setLine(pen.current) }} onResponderMove={(e) => { if (pen.current === null) return; pen.current += `L${on(e)}`; setLine(pen.current) }} onResponderRelease={up} onResponderTerminate={up}>
      <View pointerEvents="none" className="absolute inset-0"><Svg width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {f.goal && <><Rect x={f.goal.x} y={f.goal.y} width={f.goal.width} height={f.goal.height} rx={16} fill={theme.greenSurface} /><SvgText x={76} y={f.goal.labelAt} fill={theme.greenForeground} fontWeight="600" {...words22}>{f.goal.label}</SvgText></>}
        {f.ticks.map((t) => <SvgText key={t.value} x={46} y={t.y} textAnchor="end" fill={theme.mutedForeground} {...words22}>{t.value}</SvgText>)}
        <Path d={linePath(f.points.map((p) => [p.x, p.y]))} fill="none" stroke={theme.accentForeground} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        {f.points.map((p, i) => <React.Fragment key={p.label}><Circle cx={p.x} cy={p.y} r={8} fill={theme.accentForeground} /><SvgText x={p.x} y={p.y - 18} textAnchor="middle" fill={theme.foreground} fontWeight="600" fontFamily={font} {...DIGITS} fontSize={25}>{p.value}</SvgText>{(f.points.length < 5 || i === last || (i % 2 === 0 && i < last - 1)) && <SvgText x={p.x} y={f.labelsAt} textAnchor="middle" fill={p.now ? theme.accentForeground : theme.mutedForeground} fontWeight={p.now ? "600" : "400"} {...words22}>{p.label}</SvgText>}</React.Fragment>)}
        {[...strokes, ...(line ? [{ id: "now", by: "", color: ink, path: line } as BoardStroke] : [])].map((s) => <Path key={s.id} d={f.place(s.path)} fill="none" stroke={theme[STROKE[s.color]]} strokeWidth={s.wide ? 22 : 5} strokeOpacity={s.wide ? 0.3 : 1} strokeLinecap="round" strokeLinejoin="round" />)}
        {words.map((w) => { const [x, y] = f.place(`${w.at[0]} ${w.at[1]}`).split(" "); return <SvgText key={w.id} x={x} y={y} fill={theme[WORDS[w.color]]} fontWeight="600" fontFamily={font} {...DIGITS} fontSize={27}>{w.text}</SvgText> })}
      </Svg>
        {room.width > 0 && pointers.map((p) => <Loop key={p.name} name="point" className="absolute flex-row items-start" style={f.fromBoard(p.at, room.width, room.height)}><Icon icon={PointerIcon} size={26} strokeWidth={2} color={STROKE[p.color]} /><View className={cn("mt-4.5 rounded-full px-2.5 py-0.75", NAME[p.color])}><Text className="text-[13px]/4.5 font-semibold text-primary-foreground">{p.name}</Text></View></Loop>)}</View>
    </View>
  )
}

export { CallBoardScreen, type CallBoardScreenProps }
