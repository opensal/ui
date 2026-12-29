import * as React from "react"
import { asset } from "./routes"

/** A picture for light and one for dark. The page only downloads the one it shows. */
export const Both = ({ src, alt, className, ...props }: Omit<React.ComponentProps<"img">, "src" | "alt"> & { src: (theme: "light" | "dark") => string; alt: string }) => <>{(["light", "dark"] as const).map((t) => <img key={t} src={asset(src(t))} alt={alt} loading="lazy" decoding="async" {...props} className={`${className ?? ""} ${t === "light" ? "dark:hidden" : "hidden dark:block"}`} />)}</>
