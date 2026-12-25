// The words and shapes for clinical statuses, shared by the web and React Native.
// Every status has a shape and a word, so color is never the only signal.
/** solid: filled. line: outlined, at this width. cut: drawn in the chip's background color. */
type Shape = { d: string; solid?: boolean; line?: number; cut?: boolean }
const outline = (d: string): Shape => ({ d, line: 2 })
const filled = (d: string): Shape => ({ d, line: 1.5, solid: true })

export const STATUS = {
  normal: { label: "Normal", shapes: [outline("M3 8.5l3.3 3.3L13 4.7")] },
  high: { label: "High", shapes: [filled("M8 3l5.8 9.8H2.2z")] },
  low: { label: "Low", shapes: [filled("M8 13L2.2 3.2h11.6z")] },
  critical: { label: "Critical", shapes: [filled("M8 1.5L14.5 8L8 14.5L1.5 8z"), { d: "M8 5v3.3M8 10.9v.01", line: 2, cut: true }] },
  pending: { label: "Pending review", shapes: [outline("M14 8A6 6 0 1 1 2 8A6 6 0 1 1 14 8z"), { d: "M8 4.5a3.5 3.5 0 0 1 0 7z", solid: true }] },
  draft: { label: "Draft", shapes: [outline("M3 13l.8-3.3 7-7 2.5 2.5-7 7z")] },
  stale: { label: "Stale", shapes: [outline("M3 8a5 5 0 1 0 1.6-3.7L3 5.8M3 2.5v3.3h3.3")] },
} satisfies Record<string, { label: string; shapes: Shape[] }>

export type StatusKind = keyof typeof STATUS
export const statusShapes = (kind: StatusKind): Shape[] => STATUS[kind].shapes
