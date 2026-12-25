import * as React from "react"
import { Card, CardTitle } from "../../registry/web/ui/card"

export const Spec = ({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) => <Card data-spec={title} className={className}><CardTitle>{title}</CardTitle>{children}</Card>
export const Row = (p: React.ComponentProps<"div">) => <div className="flex flex-wrap items-center gap-2.5" {...p} />
export const Column = (p: React.ComponentProps<"div">) => <div className="flex min-w-0 flex-col gap-6" {...p} />
export const Page = (p: React.ComponentProps<"main">) => <main className="grid w-360 grid-cols-3 items-start gap-6 bg-background px-16 py-14 text-sm text-foreground" {...p} />
