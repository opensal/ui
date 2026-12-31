export type Answer = { text: string; data: Record<string, unknown>; error?: undefined } | { error: string }
export interface CatalogItem { example?: string | null; name: string; title: string; description: string; group: string }
export interface Skill { name: string; description: string; text: string }
export interface Catalog { version: string; /** The version of the library. */ library: string; items: CatalogItem[]; skills: Skill[]; sources: Record<string, string> }
export type ToolName = "list_items" | "search_items" | "view_item" | "view_source" | "get_add_command" | "which_adapter" | "clinikapi_rules" | "safety_checklist" | "get_skill" | "get_template" | "find_guide" | "whats_new"
export const GROUPS: string[]
export function groupOf(entry: string): string
export const RUN: Record<"npm" | "pnpm" | "yarn" | "bun", string>
export const TARGETS: Record<"web" | "web-base" | "native", string>
export const TOOLS: Record<ToolName, { title: string; description: string }>
export function openLibrary(catalog: Catalog): { catalog: Catalog; find(name: string): CatalogItem | undefined; markdown(item: CatalogItem): string } & Record<ToolName, (input?: Record<string, unknown>) => Answer>
