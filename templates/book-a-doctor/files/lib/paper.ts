import * as Print from "expo-print"
import * as Sharing from "expo-sharing"

import { toast } from "@/components/opensal/ui/toast"
import { pageOf, type Paper } from "./paper-page"

/** Makes a PDF and lets them choose where it goes. */
export async function savePaper(paper: Paper) {
  try { const { uri } = await Print.printToFileAsync({ html: pageOf(paper) }); await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: paper.title }) } catch { toast.error("The copy was not made. Try again.") }
}
export async function printPaper(paper: Paper) { try { await Print.printAsync({ html: pageOf(paper) }) } catch { /* They closed it. */ } }
