// Logos: the coding agents the MCP server works with, and GitHub. Each logo is its company's own picture, unchanged, and only says what works with what.
import { cn } from "../registry/web/lib/utils"
import { asset } from "./routes"

export const AGENTS = [{ id: "claude-code", name: "Claude Code" }, { id: "grok-build", name: "Grok Build" }, { id: "vscode", name: "VS Code" }, { id: "codex", name: "Codex" }]
/** A one-color logo turns white on a dark page. */
export const AgentLogo = ({ id, size = 24, className }: { id: string; size?: number; className?: string }) => <img src={asset(`logos/${id}.svg`)} alt="" width={size} height={size} className={cn("shrink-0", ["grok-build", "github"].includes(id) && "dark:invert", className)} />
