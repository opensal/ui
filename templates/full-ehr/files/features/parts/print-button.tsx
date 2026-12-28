"use client"

import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { PrinterIcon } from "./icons"

export const PrintButton = () => <Button onClick={() => window.print()}><Icon icon={PrinterIcon} size={18} />Print</Button>
