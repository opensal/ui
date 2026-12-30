// Logos: the coding agents the MCP server works with, and GitHub. Each logo is its company's own picture, unchanged, and only says what works with what.
import { cn } from "../registry/web/lib/utils"
import { toolPath, TOOLS_LIST } from "./coding-tools"
import { asset } from "./routes"

export const AGENTS = [{ id: "claude-code", name: "Claude Code" }, { id: "grok-build", name: "Grok Build" }, { id: "vscode", name: "VS Code" }, { id: "codex", name: "Codex" }]
const ONE_COLOR = ["cursor", "grok-build", "github-copilot", "windsurf", "zed", "jetbrains", "opencode", "v0", "github"]
/** A one-color logo turns white on a dark page. */
export const AgentLogo = ({ id, size = 24, className }: { id: string; size?: number; className?: string }) => <img src={asset(`logos/${id}.svg`)} alt="" loading="lazy" width={size} height={size} style={{ width: size, height: size }} className={cn("shrink-0 object-contain", ONE_COLOR.includes(id) && "dark:invert", className)} />
/** The logo in a quiet round tile, so logos of every shape line up. */
export const LogoTile = ({ id, large }: { id: string; large?: boolean }) => <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center bg-muted", large ? "size-14 rounded-[18px]" : "size-11 rounded-[14px]")}><AgentLogo id={id} size={large ? 32 : 24} /></span>
/** Every coding tool with a page of its own, as a row of logos with names. */
export const ToolLogos = ({ className }: { className?: string }) => (
  <ul aria-label="Coding tools with a setup page" className={cn("flex flex-wrap justify-center gap-2.5", className)}>
    {TOOLS_LIST.map((t) => <li key={t.id}><a href={toolPath(t)} className="flex h-11 items-center gap-2.5 rounded-full border border-border bg-card pr-4 pl-3 text-[15px] font-semibold whitespace-nowrap transition-colors hover:bg-muted"><AgentLogo id={t.id} size={20} />{t.name}</a></li>)}
  </ul>
)
/** The tool a page is about, by its address. */
export const toolAt = (path: string) => TOOLS_LIST.find((t) => toolPath(t) === path)
