"use server"

import { findNpi, type Listed } from "@/data/registry"
import { isNpi } from "@/lib/npi"

/** The NPI list is public, so this also works before somebody has an account. Limit how often one visitor may ask. */
export async function lookUpNpi(npi: string): Promise<Listed | null> { return typeof npi === "string" && isNpi(npi) ? findNpi(npi) : null }
