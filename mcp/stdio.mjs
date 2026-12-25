#!/usr/bin/env node
// Runs on your own computer, started by your coding agent.
import { serveStdio } from "@modelcontextprotocol/server/stdio"
import { loadCatalog } from "./catalog.mjs"
import { serverFactory } from "./server.mjs"

try { serveStdio(await serverFactory(loadCatalog())) } catch (e) { console.error(e instanceof Error ? e.message : "The server could not start."); process.exit(1) }
