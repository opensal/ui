import { toast } from "@/components/opensal/ui/toast"

// The same for a browser.
export async function saveFile(name: string, text: string, type: string) { const at = URL.createObjectURL(new Blob([text], { type })); Object.assign(document.createElement("a"), { href: at, download: name }).click(); URL.revokeObjectURL(at); toast.success("Saved to your files") }
