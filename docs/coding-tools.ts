// One entry for each coding tool with a page of its own. The setup follows each tool's own documentation, linked as `docs`.
export interface Step { text: string; code?: string; label?: string }
export interface Tool {
  id: string; name: string; detail: string; where: "Editors" | "Terminals and chat" | "App builders on the web"
  title: string; description: string; lead: string
  setup: Step[]
  /** Another way to do the same. */
  other?: { title: string; steps: Step[] }
  check: string; prompts: [string, string, string]; fixes: [problem: string, answer: string][]
  docs: string
}
const json = (key: string, more = {}) => JSON.stringify({ [key]: { "opensal-ui": { ...more, command: "npx", args: ["-y", "@opensal/ui@latest", "mcp"] } } }, null, 2)
export const HOSTED = "https://mcp.opensal.dev", LOCAL = "npx -y @opensal/ui@latest mcp"
const SLOW: [string, string] = ["It takes too long the first time", "npx downloads the package once. Run `npx -y @opensal/ui@latest mcp` in a terminal, wait until it stops printing, and close it. The next start is quick."]
const NODE: [string, string] = ["It says npx or node was not found", "Install Node 22 or later, then open the app again so it sees it. The hosted address needs no Node at all."]
const ASK = "What does OpenSal UI have for a lab result?"
const NO_COMMANDS: [string, string] = ["It can't run the add command", "Ask it to read the files with `view_source` and write them into the project. Every item lists the packages it needs."]

export const TOOLS_LIST: Tool[] = [
  {
    id: "claude-code", name: "Claude Code", detail: "One command in your project.", where: "Terminals and chat", docs: "https://code.claude.com/docs/en/mcp",
    title: "Claude Code MCP server for healthcare UI", description: "Add the OpenSal UI MCP server to Claude Code with one command, so it can find clinical React components, read their props and check its own work.",
    lead: "Give Claude Code a library of clinical components it can look up, instead of guessing at props.",
    setup: [{ text: "Run this in your project. Everything after the two dashes is the command that starts the server.", code: "claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp", label: "Setup for Claude Code" }, { text: "To share it with your team, put it in the project's own file. Each person approves it once.", code: "claude mcp add --scope project opensal-ui -- npx -y @opensal/ui@latest mcp", label: "For the whole team" }],
    other: { title: "Use the hosted server", steps: [{ text: "Nothing to install, and no sign-in.", code: "claude mcp add --transport http opensal-ui https://mcp.opensal.dev", label: "Hosted server" }] },
    check: "Run `claude mcp list`. It should say Connected. In a session, `/mcp` shows the same, with the tools.",
    prompts: ["Build a page for one patient with their latest lab results and allergies, using OpenSal UI. Use made-up data.", "Review my last change with the OpenSal UI safety checklist and list what fails.", "Find every badge in this app that depends on color alone, and use an OpenSal UI status in its place."],
    fixes: [["It says the server already exists", "It was added before in the same place. Run `claude mcp remove opensal-ui`, then add it again."], ["It is waiting for approval", "A server from the project's `.mcp.json` starts only after you say yes. Run `claude` in the project and approve it."], SLOW],
  },
  {
    id: "claude", name: "Claude", detail: "The app, on the web and the desktop.", where: "Terminals and chat", docs: "https://claude.com/docs/connectors/custom/add-unlisted.md",
    title: "Claude connector for healthcare UI components", description: "Add OpenSal UI to Claude as a custom connector, with no install and no sign-in, and ask it to design clinical screens from real React components.",
    lead: "Plan and draft clinical screens in a conversation, with the real component names, props and rules in front of Claude.",
    setup: [{ text: "Open Claude's settings, then Connectors, and choose Add custom connector. Give it the name OpenSal UI and this address. It needs no sign-in, so leave the rest empty. On a Team or Enterprise plan, an owner adds it first.", code: HOSTED, label: "Address" }],
    other: { title: "Run it on your own computer", steps: [{ text: "In the desktop app, open Settings, Developer, Edit Config. Add this, then start the app again.", code: json("mcpServers"), label: "Setup for Claude" }] },
    check: `Start a new conversation and ask: "${ASK}" It should name the lab results component and link to nothing it made up.`,
    prompts: ["Using OpenSal UI, sketch the screens a small clinic needs for a first visit, and name the component for each part.", "Which OpenSal UI components should a dental chart use, and which safety rules come with them?", "Write a React page for signing a consent form with the OpenSal UI signature component. Use made-up data."],
    fixes: [["The connector is there, but it isn't used", "Name it in your question: \"Use OpenSal UI\". Connectors can also be turned off for one conversation."], ["You can't add a connector", "On a Team or Enterprise plan, only an owner can. Ask them to add the address above."], NODE],
  },
  {
    id: "cursor", name: "Cursor", detail: "Now called Grok Build.", where: "Editors", docs: "https://docs.grok.com/build",
    title: "Cursor MCP server for healthcare UI", description: "Connect Cursor, now called Grok Build, to the OpenSal UI MCP server with one file, and let its agent build with tested clinical React components.",
    lead: "Cursor was renamed Grok Build on November 30, 2026. The app still reads the same file, so the same setup works in both.",
    setup: [{ text: "Put this in `.cursor/mcp.json` in your project. For every project, use `~/.cursor/mcp.json` in your home folder.", code: json("mcpServers"), label: "Setup for Cursor" }],
    other: { title: "Use the hosted server", steps: [{ text: "The same file, with an address in place of a command.", code: JSON.stringify({ mcpServers: { "opensal-ui": { url: HOSTED } } }, null, 2), label: "Hosted server" }] },
    check: `Open Customize in the app and find opensal-ui, switched on. Then ask the agent: "${ASK}"`,
    prompts: ["Add an intake form to this Next.js app with OpenSal UI. Ask for allergies and medicines, and keep what was typed when a save fails.", "Replace this hand-made table of vitals with the OpenSal UI vitals history, and keep my data as it is.", "Make this screen work on a phone and with a keyboard, following the OpenSal UI safety checklist."],
    fixes: [["The server is in the file but not in the list", "Check the file for a missing comma or bracket, then open the project again."], ["The agent writes its own component", "Say it in the prompt: \"Look in OpenSal UI first\". You can keep that sentence in the project's rules."], NODE],
  },
  {
    id: "grok-build", name: "Grok Build", detail: "The terminal and the app.", where: "Terminals and chat", docs: "https://docs.x.ai/build/features/mcp-servers",
    title: "Grok Build MCP server for healthcare UI", description: "Add the OpenSal UI MCP server to Grok Build from the terminal or one file, and build health apps from clinical React components with real rules.",
    lead: "One command in the terminal, or one file that the app and the terminal both read.",
    setup: [{ text: "In the terminal, run this once.", code: "grok mcp add opensal-ui -- npx -y @opensal/ui@latest mcp", label: "Setup for Grok Build" }, { text: "Or put it in `.cursor/mcp.json` in your project. The app and the terminal both read that file.", code: json("mcpServers"), label: "One file for both" }],
    other: { title: "Use the hosted server", steps: [{ text: "Nothing to install, and no sign-in.", code: "grok mcp add --transport http opensal-ui https://mcp.opensal.dev", label: "Hosted server" }] },
    check: "Run `grok mcp doctor opensal-ui`. It starts the server and says whether it answers. `grok mcp list` shows everything you added.",
    prompts: ["Create a dashboard for a clinic's day with OpenSal UI: who is here, who is late and what is waiting. Use made-up people.", "Show me the OpenSal UI charts that fit a blood pressure history, then add the best one to this page.", "Turn this claim object into a CMS-1500 form with the OpenSal UI claim maps."],
    fixes: [["The doctor says the folder isn't trusted", "Open the project in Grok Build once and trust it. Servers from a project's own files wait for that."], ["It starts and then stops", "The reason is in `~/.grok/logs/mcp`, in the file named after the server."], SLOW],
  },
  {
    id: "vscode", name: "VS Code", detail: "One file in your project.", where: "Editors", docs: "https://code.visualstudio.com/docs/copilot/customization/mcp-servers",
    title: "VS Code MCP server for healthcare UI", description: "Add the OpenSal UI MCP server to VS Code with one file in your project, so agent mode can look up clinical React components and their safety rules.",
    lead: "Agent mode in VS Code can read the whole library from inside your editor.",
    setup: [{ text: "Put this in `.vscode/mcp.json` in your project. VS Code calls the list `servers`, not `mcpServers`.", code: json("servers", { type: "stdio" }), label: "Setup for VS Code" }],
    other: { title: "Use the hosted server", steps: [{ text: "The same file, with an address in place of a command.", code: JSON.stringify({ servers: { "opensal-ui": { type: "http", url: HOSTED } } }, null, 2), label: "Hosted server" }] },
    check: "Open the command palette and run MCP: List Servers. Choose opensal-ui to start it, stop it or see what it printed.",
    prompts: ["In this file, use the OpenSal UI combobox for the diagnosis field, and keep the form's validation.", "Add the OpenSal UI allergies component to this patient page and wire it to my saveAllergy function.", "Explain what each prop of the OpenSal UI lab results component does, then use it here with made-up data."],
    fixes: [["Nothing starts", "Look at the first word in the file. It has to be `servers`. A file copied from another tool says `mcpServers`."], ["The tools don't show in the chat", "Change the chat to agent mode. The other modes don't use tools."], NODE],
  },
  {
    id: "github-copilot", name: "GitHub Copilot", detail: "The Copilot command line.", where: "Terminals and chat", docs: "https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers",
    title: "GitHub Copilot MCP server for healthcare UI", description: "Add the OpenSal UI MCP server to GitHub Copilot CLI with one command, and have Copilot build clinical React screens from components that exist.",
    lead: "For Copilot in the terminal. In VS Code, Copilot uses the same setup as VS Code itself.",
    setup: [{ text: "Run this once. It is kept in `~/.copilot/mcp-config.json`, for every project.", code: "copilot mcp add opensal-ui -- npx -y @opensal/ui@latest mcp", label: "Setup for GitHub Copilot" }],
    other: { title: "Use the hosted server", steps: [{ text: "Nothing to install, and no sign-in.", code: "copilot mcp add --transport http opensal-ui https://mcp.opensal.dev", label: "Hosted server" }, { text: "To share it with a team, put it in `.github/mcp.json` in the repository.", code: JSON.stringify({ mcpServers: { "opensal-ui": { type: "http", url: HOSTED, tools: ["*"] } } }, null, 2), label: "For the whole team" }] },
    check: "Run `copilot mcp list`. In a session, `/mcp` shows each server and whether it answers.",
    prompts: ["Open a branch that adds an immunization record to the patient page with OpenSal UI, using made-up data.", "Compare our own status colors with the OpenSal UI statuses and list the places where color is the only sign.", "Write tests for this form that follow the OpenSal UI safety checklist."],
    fixes: [["The team's server doesn't load", "Servers from a repository start only after you trust its folder. Open Copilot there and say yes."], ["No tools are listed", "In the file, `tools` has to be there. Use `[\"*\"]` for all nine."], SLOW],
  },
  {
    id: "codex", name: "Codex", detail: "The terminal, the editor and the app.", where: "Terminals and chat", docs: "https://developers.openai.com/codex/mcp",
    title: "Codex MCP server for healthcare UI", description: "Add the OpenSal UI MCP server to OpenAI Codex with one command. The terminal and the editor extension share it, so clinical components are at hand.",
    lead: "Set it up once. The Codex terminal and the editor extension share the same settings.",
    setup: [{ text: "Run this once.", code: "codex mcp add opensal-ui -- npx -y @opensal/ui@latest mcp", label: "Setup for Codex" }, { text: "Or write it in `~/.codex/config.toml` yourself.", code: '[mcp_servers.opensal-ui]\ncommand = "npx"\nargs = ["-y", "@opensal/ui@latest", "mcp"]', label: "config.toml" }],
    other: { title: "Use the hosted server", steps: [{ text: "Nothing to install, and no sign-in.", code: "codex mcp add opensal-ui --url https://mcp.opensal.dev", label: "Hosted server" }] },
    check: "Run `codex mcp list`, and look for opensal-ui.",
    prompts: ["Add a booking page to this app with OpenSal UI. When a time was just taken, say so and offer the others.", "Read the OpenSal UI skill for a clinical form, then review my medication form against it.", "Port this patient summary to React Native with the OpenSal UI phone version of the same component."],
    fixes: [["A project's own settings are ignored", "Codex reads `.codex/config.toml` only in a project you trust. Trust it, or use the file in your home folder."], ["The command fails with both a command and an address", "Use one or the other. An address goes after `--url`, and a command goes after the two dashes."], SLOW],
  },
  {
    id: "windsurf", name: "Windsurf", detail: "Now called Devin Desktop.", where: "Editors", docs: "https://docs.devin.ai/desktop/cascade/mcp",
    title: "Windsurf MCP server for healthcare UI", description: "Connect Windsurf, now called Devin Desktop, to the OpenSal UI MCP server and build patient screens from React components with clinical rules.",
    lead: "Windsurf is now called Devin Desktop. This setup works in it, and in a Windsurf you haven't updated.",
    setup: [{ text: "Put this in `~/.codeium/windsurf/mcp_config.json`. Then open the app again.", code: json("mcpServers"), label: "Setup for Windsurf" }],
    other: { title: "Use the hosted server", steps: [{ text: "The same file, with an address in place of a command.", code: JSON.stringify({ mcpServers: { "opensal-ui": { serverUrl: HOSTED } } }, null, 2), label: "Hosted server" }] },
    check: `In Devin Desktop, open Customize, then MCPs, and look for opensal-ui. Then ask: "${ASK}"`,
    prompts: ["Build a patient timeline page with OpenSal UI from the events in this file.", "Add a pain scale to our intake form with OpenSal UI, for the web and for a phone.", "List the OpenSal UI components that would replace the ones in our components folder, and what we would lose."],
    fixes: [["It isn't in the list", "Open the app again after changing the file. Check for a comma that is one too many."], ["You keep settings with the project", "Devin Desktop also reads `.devin/mcp_config.json` in the project, with the same words in it."], NODE],
  },
  {
    id: "kiro", name: "Kiro", detail: "The editor and the command line.", where: "Editors", docs: "https://kiro.dev/docs/mcp/configuration/",
    title: "Kiro MCP server for healthcare UI", description: "Add the OpenSal UI MCP server to the Kiro IDE and Kiro CLI with one file, and turn a spec for a health app into tested clinical React screens.",
    lead: "One file for the Kiro IDE and the Kiro CLI. Specs can then name components that exist.",
    setup: [{ text: "Put this in `.kiro/settings/mcp.json` in your project. For every project, use `~/.kiro/settings/mcp.json`. In the IDE, the command palette opens either one: search for MCP, then choose Kiro: Open workspace MCP config.", code: json("mcpServers"), label: "Setup for Kiro" }],
    other: { title: "Use the hosted server", steps: [{ text: "The same file, with an address in place of a command.", code: JSON.stringify({ mcpServers: { "opensal-ui": { url: HOSTED } } }, null, 2), label: "Hosted server" }] },
    check: "In the IDE, look at MCP Servers in the Kiro panel. In the CLI, `/mcp` shows whether it is connected. Saving the file connects it again.",
    prompts: ["Write a spec for a telehealth visit page. Name the OpenSal UI component for each part, and the rules each one keeps.", "Implement the consent task in this spec with OpenSal UI, and stop before anything that only a person may do.", "Check this design document against the OpenSal UI safety checklist before we write code."],
    fixes: [["Two settings disagree", "Kiro joins both files, and the one in the project wins. Look there first."], ["It connects in the IDE and not in the CLI", "Start the CLI in the project's folder, or put the server in the file in your home folder."], NODE],
  },
  {
    id: "gemini-cli", name: "Gemini CLI", detail: "One file, or one command.", where: "Terminals and chat", docs: "https://geminicli.com/docs/tools/mcp-server/",
    title: "Gemini CLI MCP server for healthcare UI", description: "Add the OpenSal UI MCP server to Gemini CLI, check that it is connected, and ask for patient charts, forms and claims built from real components.",
    lead: "Gemini CLI can look up every component and read its source before it writes a line.",
    setup: [{ text: "Put this in `~/.gemini/settings.json`. For one project, use `.gemini/settings.json` in it.", code: json("mcpServers"), label: "Setup for Gemini CLI" }],
    other: { title: "Use the hosted server", steps: [{ text: "Nothing to install, and no sign-in.", code: "gemini mcp add --transport http opensal-ui https://mcp.opensal.dev", label: "Hosted server" }] },
    check: "Run `gemini mcp list`. In a session, `/mcp` shows the status and the nine tools.",
    prompts: ["Make a growth chart page for a child with OpenSal UI. Use made-up measurements, and read the chart out as a table too.", "Which OpenSal UI item draws an 837P file from a claim? Show me how to call it.", "Set up OpenSal UI in this Vite project, then add the patient summary."],
    fixes: [["It says disconnected", "Gemini CLI doesn't start local servers in a folder you haven't trusted. Run `gemini trust` there."], ["The address doesn't work in the file", "In `settings.json`, a server like ours goes under `httpUrl`. `url` is for an older kind."], SLOW],
  },
  {
    id: "zed", name: "Zed", detail: "In the editor's settings.", where: "Editors", docs: "https://zed.dev/docs/ai/mcp",
    title: "Zed MCP server for healthcare UI", description: "Add OpenSal UI to Zed as a context server, locally or by address, and let the agent panel build with clinical React components and their rules.",
    lead: "Zed calls these context servers. The agent panel uses them like any other.",
    setup: [{ text: "Open Settings, AI, MCP Servers, choose Add Server, then Add Local Server. Or run `zed: open settings file` and add this.", code: json("context_servers"), label: "Setup for Zed" }],
    other: { title: "Use the hosted server", steps: [{ text: "Choose Add Remote Server, or write the address in the same place.", code: JSON.stringify({ context_servers: { "opensal-ui": { url: HOSTED } } }, null, 2), label: "Hosted server" }] },
    check: `Look at Settings, AI, MCP Servers. Then ask in the agent panel: "${ASK}"`,
    prompts: ["Put an OpenSal UI command menu in this app, with patients and pages in it.", "Rewrite this lab table with the OpenSal UI data table, sorted by date, with old values marked as old.", "Give this page a dark mode with the OpenSal UI tokens, and take out the raw colors."],
    fixes: [["The settings have a mistake", "The list is called `context_servers` in Zed. One copied from another tool has another name."], ["It asks you to sign in", "Our server has no sign-in. Check that the address is exactly https://mcp.opensal.dev."], NODE],
  },
  {
    id: "jetbrains", name: "JetBrains", detail: "WebStorm, IntelliJ IDEA and the rest.", where: "Editors", docs: "https://www.jetbrains.com/help/ai-assistant/mcp.html",
    title: "JetBrains MCP server for healthcare UI", description: "Connect AI Assistant in WebStorm or IntelliJ IDEA to the OpenSal UI MCP server and look up clinical React components without leaving the IDE.",
    lead: "For AI Assistant in WebStorm, IntelliJ IDEA and the other JetBrains IDEs.",
    setup: [{ text: "Open Settings, Tools, AI Assistant, Model Context Protocol (MCP), and choose Add. Pick STDIO, paste this, choose OK, then Apply.", code: json("mcpServers"), label: "Setup for JetBrains" }],
    other: { title: "Use the hosted server", steps: [{ text: "In the same window, pick Streamable HTTP and paste this.", code: JSON.stringify({ mcpServers: { "opensal-ui": { url: HOSTED } } }, null, 2), label: "Hosted server" }] },
    check: "The Status column on the same page says whether it is connected.",
    prompts: ["Generate a typed adapter from our REST client to the OpenSal UI data connection, starting with allergies.", "Find the OpenSal UI component for a date of birth and use it in this form in place of our own.", "Write a story for each state of the OpenSal UI booking component: loading, taken and booked."],
    fixes: [["Nothing happens after you paste it", "Choose Apply. That is what starts the server."], ["It is set up in Claude already", "Choose Import from Claude on the same page, and it brings the server over."], NODE],
  },
  {
    id: "opencode", name: "OpenCode", detail: "One command, or one file.", where: "Terminals and chat", docs: "https://opencode.ai/docs/mcp-servers/",
    title: "OpenCode MCP server for healthcare UI", description: "Add the OpenSal UI MCP server to OpenCode, for one project or all of them, and build open source health software with clinical React components.",
    lead: "An open source agent and an open source library. It works with any model you connect.",
    setup: [{ text: "Run this in your project. Add `--global` for every project.", code: "opencode mcp add opensal-ui -- npx -y @opensal/ui@latest mcp", label: "Setup for OpenCode" }, { text: "Or write it in `opencode.jsonc` yourself.", code: JSON.stringify({ $schema: "https://opencode.ai/config.json", mcp: { servers: { "opensal-ui": { type: "local", command: ["npx", "-y", "@opensal/ui@latest", "mcp"] } } } }, null, 2), label: "opencode.jsonc" }],
    other: { title: "Use the hosted server", steps: [{ text: "Nothing to install, and no sign-in.", code: "opencode mcp add opensal-ui --url https://mcp.opensal.dev", label: "Hosted server" }] },
    check: "Run `opencode mcp list`.",
    prompts: ["Build a care plan page with OpenSal UI where each task has an owner and a date.", "Add the OpenSal UI medication timeline to this page, and explain how it reads out for a screen reader.", "Make a small app with OpenSal UI that shows a patient their own results in plain words."],
    fixes: [["The server isn't found in the file", "It goes under `mcp`, then `servers`. The command is one list, with npx as its first word."], ["It asks for a sign-in", "Our server has none. Set `oauth` to `false` for it."], SLOW],
  },
  {
    id: "antigravity", name: "Antigravity", detail: "The app, the IDE and the command line.", where: "Editors", docs: "https://antigravity.google/docs/mcp",
    title: "Google Antigravity MCP server for healthcare UI", description: "Add the OpenSal UI MCP server to Google Antigravity, in the app, the IDE or the CLI, and have its agents build clinical screens that keep the rules.",
    lead: "One file for the app, the IDE and the command line.",
    setup: [{ text: "Put this in `~/.gemini/config/mcp_config.json`. For one project, use `.agents/mcp_config.json` in it. In the IDE, the menu of the agent panel opens the file: MCP Servers, Manage MCP Servers, View raw config.", code: json("mcpServers"), label: "Setup for Antigravity" }, { text: "Or run this in the terminal.", code: "agy mcp add opensal-ui -- npx -y @opensal/ui@latest mcp", label: "Antigravity CLI" }],
    other: { title: "Use the hosted server", steps: [{ text: "The address goes under `serverUrl`.", code: JSON.stringify({ mcpServers: { "opensal-ui": { serverUrl: HOSTED } } }, null, 2), label: "Hosted server" }] },
    check: "In the CLI, run `agy mcp list`. In the app, open Settings, Customizations, Installed MCP Servers.",
    prompts: ["Plan and build a surgery checklist page with OpenSal UI. Nothing may be ticked for a person.", "Open the app in the browser and check that the OpenSal UI chart can be read with the arrow keys.", "Split this clinic app into pages with the OpenSal UI navigation, and keep every address."],
    fixes: [["The project's file is ignored", "It stays blocked until you trust every folder of the project."], ["The address isn't accepted", "Use `serverUrl`. `httpUrl` and `sseUrl` don't work here."], SLOW],
  },
  {
    id: "v0", name: "v0", detail: "By address, with no sign-in.", where: "App builders on the web", docs: "https://v0.app/docs/MCP",
    title: "v0 MCP server for healthcare UI", description: "Connect v0 to the hosted OpenSal UI MCP server, with no sign-in, and generate Next.js screens for health apps from clinical components.",
    lead: "v0 makes Next.js apps, which is what most of our screens are used in.",
    setup: [{ text: "In the prompt box, open the + menu and choose MCPs. Set up a custom server, choose No Auth, and use this address.", code: HOSTED, label: "Setup for v0" }],
    check: `Start a chat with the server switched on and ask: "${ASK}"`,
    prompts: ["Using the OpenSal UI MCP server, make a patient page with a summary, allergies and lab results. Use made-up data.", "Make a sign-in and a day view for a small clinic from OpenSal UI components, and keep the pill shape.", "Make a page where a patient picks a time for a visit, with the OpenSal UI booking component."],
    fixes: [["It draws its own components", "Name the server in the prompt, and ask it to call `view_item` before it writes."], NO_COMMANDS],
  },
  {
    id: "lovable", name: "Lovable", detail: "By address, on every plan.", where: "App builders on the web", docs: "https://docs.lovable.dev/integrations/custom-mcp",
    title: "Lovable MCP server for healthcare apps", description: "Add OpenSal UI to Lovable as a custom chat connector, on any plan and with no sign-in, and build a health app from clinical React components.",
    lead: "Lovable calls an MCP server a chat connector. Custom ones work on every plan.",
    setup: [{ text: "Open Connectors, select Add custom, and choose MCP server. Name it OpenSal UI, use this address, choose No authentication, and add the server.", code: HOSTED, label: "Setup for Lovable" }],
    check: `It shows in your list of chat connectors. Then ask in a project: "${ASK}"`,
    prompts: ["With OpenSal UI, build an app where a patient fills in a form before a visit and a clinician reads it. Use made-up people.", "Restyle this app with the OpenSal UI theme file, light and dark.", "Add a page of invoices to this clinic app with OpenSal UI components."],
    fixes: [["You can't choose MCP server", "An admin of the workspace can switch custom servers off. Ask them to allow it."], ["It says the project uses other versions", "The components need React 19 and Tailwind CSS 4. Ask Lovable to check both before it starts."], NO_COMMANDS],
  },
  {
    id: "replit", name: "Replit", detail: "By address, for Replit Agent.", where: "App builders on the web", docs: "https://docs.replit.com/build/connect-via-mcp",
    title: "Replit MCP server for healthcare apps", description: "Connect Replit Agent to the hosted OpenSal UI MCP server and build a clinic app from tested React components, with nothing to install first.",
    lead: "Replit Agent can look up a component, then run the command that adds it.",
    setup: [{ text: "Open Settings, Integrations, and choose Add custom, then Add personal MCP server. Use OpenSal UI as the name and this address. Then test it and save. To share it, choose Add workspace MCP server.", code: HOSTED, label: "Setup for Replit" }],
    check: `The test says whether it answers. Then ask Agent: "${ASK}"`,
    prompts: ["Set up OpenSal UI in this project, then build a waiting room screen that a front desk can use.", "Add a page for one patient's vitals over time, with OpenSal UI charts and made-up readings.", "Make the forms in this app keep what was typed when the connection drops, the way OpenSal UI does."],
    fixes: [["Agent doesn't use it", "Say its name in the request. Agent chooses tools from what you ask for."], ["It asks before each step", "That is a setting for tools that need your yes. Ours only read, so it is safe to allow them."]],
  },
  {
    id: "bolt", name: "Bolt", detail: "By address, as a connector.", where: "App builders on the web", docs: "https://support.bolt.new/building/using-bolt/connect-mcp",
    title: "Bolt MCP server for healthcare apps", description: "Add OpenSal UI to Bolt as a custom connector over HTTP, with no sign-in, and prototype a health app from real clinical React components.",
    lead: "A quick way to try an idea for a health app with components that already know the rules.",
    setup: [{ text: "Open Settings, Connectors, and choose Custom MCP server. Name it OpenSal UI, use this address, set the transport type to HTTP and authentication to None, then add it.", code: HOSTED, label: "Setup for Bolt" }],
    check: `Switch the connector on for your project, then ask: "${ASK}"`,
    prompts: ["Prototype a therapy practice app with the OpenSal UI mental health components. Use made-up people.", "Build a page with the OpenSal UI tooth chart, and a list beside it that says the same.", "Make a phone-sized page where a patient signs a form with OpenSal UI."],
    fixes: [["It doesn't answer in a project", "Connectors are switched on for each project. Check it in the + menu of the chat box."], NO_COMMANDS],
  },
  {
    id: "base44", name: "Base44", detail: "By address, on the Builder plan.", where: "App builders on the web", docs: "https://docs.base44.com/documentation/integrations/mcp-connections",
    title: "Base44 MCP server for healthcare apps", description: "Add the hosted OpenSal UI MCP server to Base44 from Connectors, with no sign-in, and guide the AI chat with clinical components and safety rules.",
    lead: "Base44 can read our components, props and rules while it builds your app. You need its Builder plan or higher.",
    setup: [{ text: "Open Connectors in the sidebar of your workspace and choose Add custom MCP. Name it OpenSal UI, use this address, choose Not required under Authentication, then Add server. You have to be an owner or an admin of the workspace.", code: HOSTED, label: "Setup for Base44" }, { text: "If you don't see Connectors yet, open Account settings, Builder, and choose Add custom MCP under MCP Connections." }],
    check: "It shows in your list of connectors, switched on. Its Tools tab lists all nine.",
    prompts: ["Use the OpenSal UI MCP to plan the pages of a clinic app, then build the first one with made-up patients.", "Use the OpenSal UI MCP safety checklist to review this app, and fix what fails.", "Use the OpenSal UI MCP to add a list of allergies where an empty list means nobody asked yet."],
    fixes: [["It doesn't use the server", "Name it in the request: \"Use the OpenSal UI MCP\". Also look for an approval that is waiting in the chat."], ["You want your finished app to call it", "It can't. The server helps while you build. Your app uses the components themselves."], NO_COMMANDS],
  },
]
export const toolPath = (t: { id: string }) => `/docs/mcp/${t.id}`
export const TOOL = new Map(TOOLS_LIST.map((t) => [toolPath(t), t]))
