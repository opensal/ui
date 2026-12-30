/** The sample clinic's mark. Put your own here. */
export function Logo({ size = 36, onColor }: { size?: number; /** On a blue ground. */ onColor?: boolean }) {
  return <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" className="block shrink-0"><rect width="36" height="36" rx="9" className={onColor ? "fill-primary-deep" : "fill-primary"} /><path transform="translate(5.5 5.5) scale(.521)" className="fill-primary-foreground" d="M13.24 32.36A18.8 18.8 0 0 1 25.25 1.68L25.60 10.75A9.8 9.8 0 0 0 19.65 25.95ZM34.76 15.64A18.8 18.8 0 0 1 8.29 42.12L14.70 35.70A9.8 9.8 0 0 0 28.35 22.05ZM28.81 7.82a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0 -11.6 0Z" /></svg>
}
