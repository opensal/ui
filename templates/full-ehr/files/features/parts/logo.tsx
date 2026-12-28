/** The sample clinic's mark. Put your own here. */
export function Logo({ size = 36, onColor }: { size?: number; /** On a blue ground. */ onColor?: boolean }) {
  return <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" className="block shrink-0"><rect width="36" height="36" rx="9" className={onColor ? "fill-primary-deep" : "fill-primary"} /><path d="M8 12.5h20M8 24h20" className="stroke-primary-foreground" strokeOpacity=".45" strokeWidth="1.5" /><path d="M7 21l6-3 5 2 5-9 6 4" fill="none" className="stroke-primary-foreground" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
