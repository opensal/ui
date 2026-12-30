# OpenSal UI

Open-source healthcare UI components for React and React Native: for a fitness app, telehealth, a patient portal, a pharmacy app or a whole EHR. This package adds them to your project. The files become yours to change, and the tool keeps track of which ones you did.

It is an early release. Names and props will change, and no clinician has reviewed the screens yet. Please don't use it in a live clinical system. It is not a medical device, and it holds no certification.

```sh
npx @opensal/ui@latest init
npx @opensal/ui@latest add button allergies
```

You need Node 22 or later, and React 19 with Tailwind CSS 4, or Expo with Uniwind.

| Command | What it does |
|---|---|
| `npx @opensal/ui create <folder> --template full-ehr` | Starts a whole app from a template, in a new folder. A preview, with made-up people |
| `npx @opensal/ui init` | Finds out what kind of project it is, writes the colors, loads the typeface and adds two lines to your CSS file |
| `npx @opensal/ui init --typeface <name>` | Changes the typeface, at the start or later: `figtree` (what you get if you say nothing), `hanken-grotesk`, `sn-pro`, `geist`, or `none` to load your own |
| `npx @opensal/ui init --theme <name>` | Changes the colors, light and dark, at the start or later: `sand`, `ocean`, `forest`, `grape`, `terminal`, `editorial`, or `default` |
| `npx @opensal/ui add <item...>` | Adds items with every file and package they need |
| `npx @opensal/ui connect <clinikapi\|fhir\|own-api\|mock>` | Writes the server route for records. It refuses everyone until you say who may see what. With `fhir` it also writes the SMART on FHIR sign-in |
| `npx @opensal/ui update` | Moves every item to the version of the tool you run. In an app made from a template it also brings the newest template, and combines your changes with it |
| `npx @opensal/ui status` | Lists what is installed and which files you changed. With `--strict` it fails if anything differs, for your own checks |
| `npx @opensal/ui list [words]` | Finds items |
| `npx @opensal/ui mcp` | The MCP server for coding agents. In Claude Code: `claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp` |

`--dry-run` works with `init`, `add`, `connect` and `update`. It shows what would happen and changes nothing.

## What it promises

- **It keeps your changes.** A file you edited is left alone and named. Only `--overwrite` replaces it.
- **It checks every file.** Each one has a SHA-256 hash. If one is wrong, nothing is written. The hashes go in `opensal.json`, which you commit.
- **It stays in your project.** A path or a link that leads outside is refused.
- **It sends nothing.** The components are inside the package, so there is no download and no tracking. Only your package manager uses the network, to add the packages the components need.
- **It never asks for a key or writes one.** The route for ClinikAPI reads `CLINIKAPI_API_KEY` from your server.

## More

Every component, with a working example, is at [opensal.dev](https://opensal.dev). The source and the place to report a problem are at [github.com/opensal/ui](https://github.com/opensal/ui). Never post real patient data there.

MIT, © 2026 Bettar Platforms, Inc.
