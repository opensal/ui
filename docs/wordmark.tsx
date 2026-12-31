// The end of the page: the library's own FooterName, with our logo.
import { FooterName, type FooterMark } from "@/components/opensal/site/site-footer"

/** The two halves of the logo in a 48 by 48 box. At 0 they are a closed ring, at 1 they are the logo. */
function halves(open: number) {
  const turn = Math.PI / 4, R = 18.8, r = 9.8, slide = 5.2 * open, gap = 1.7 * open, notch = 270 - 47.23 * open
  const at = (radius: number, angle: number, side: number, dy: number) => { const a = (angle * Math.PI) / 180 + side * Math.asin(gap / radius), x = radius * Math.cos(a), y = dy + radius * Math.sin(a); return `${(24 + x * Math.cos(turn) - y * Math.sin(turn)).toFixed(2)} ${(24 + x * Math.sin(turn) + y * Math.cos(turn)).toFixed(2)}` }
  const half = (from: number, to: number, dy: number) => `M${at(R, from, 1, dy)}A${R} ${R} 0 0 1 ${at(R, to, -1, dy)}L${at(r, to, -1, dy)}A${r} ${r} 0 0 0 ${at(r, from, 1, dy)}Z`
  return half(90, notch, -slide) + half(-90, 90, slide)
}
const LOGO: FooterMark = { draw: halves, dot: { x: 34.61, y: 7.82 } }
export const Wordmark = ({ className }: { className?: string }) => <FooterName name="OpenSal UI" mark={LOGO} className={className} />
