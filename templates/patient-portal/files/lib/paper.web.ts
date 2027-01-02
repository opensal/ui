import { toast } from "@/components/opensal/ui/toast"
import { pageOf, type Paper } from "./paper-page"

// The same for a browser: a page to keep, or the browser’s own printing.
export async function savePaper(paper: Paper) {
  const at = URL.createObjectURL(new Blob([pageOf(paper)], { type: "text/html" })); Object.assign(document.createElement("a"), { href: at, download: `${paper.title.toLowerCase().replace(/\W+/g, "-")}.html` }).click(); URL.revokeObjectURL(at); toast.success("Saved to your files")
}
export async function printPaper(paper: Paper) {
  const frame = Object.assign(document.createElement("iframe"), { srcdoc: pageOf(paper), title: "" }); frame.style.display = "none"; frame.onload = () => { frame.contentWindow?.print(); setTimeout(() => frame.remove(), 1000) }; document.body.append(frame)
}
