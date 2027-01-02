<h1 align="center">OpenSal UI</h1>

<p align="center"><b>Open-source healthcare UI components for React and React Native.</b><br>
Build a fitness app, a telehealth service, a patient portal, a pharmacy app or a whole EHR, and own every line.</p>

<p align="center">
  <a href="https://opensal.dev">Website</a> ·
  <a href="https://opensal.dev/docs">Docs</a> ·
  <a href="https://opensal.dev/components">Components</a> ·
  <a href="https://opensal.dev/react-native">React Native</a> ·
  <a href="https://opensal.dev/docs/mcp">MCP server</a> ·
  <a href="https://github.com/opensal/ui">GitHub</a>
</p>

<p align="center"><a href="https://opensal.dev"><img alt="Parts of OpenSal UI: a lab chart, buttons, booking, a gym app, a health app, vitals, statuses and an insurance plan" src="https://raw.githubusercontent.com/opensal/ui/main/.github/assets/preview-light.png"></a></p>

You're building something for health, and you'd rather not draw another date picker, video call or lab chart from nothing. Take the parts you need, change them as you like, and ship your own product. This package adds them to your project, the [shadcn](https://ui.shadcn.com) way: the files become yours, and the tool keeps track of which ones you changed.

## Start in a minute

You need Node 22 or later, and React 19 with Tailwind CSS 4, or Expo with Uniwind.

```sh
npx @opensal/ui@latest init
npx @opensal/ui@latest add button lab-trend
```

```tsx
import { Button } from "@/components/opensal/ui/button"

export default () => <Button>Book a visit</Button>
```

Or start from a whole app, in Next.js, with made-up people:

```sh
npx @opensal/ui@latest create my-app --template full-ehr
```

Or one for phones and tablets, in Expo:

```sh
npx @opensal/ui@latest create my-provider-app --template provider-app
```

`book-a-doctor` and `patient-portal` are two more, for the people you care for.

It asks for a name, colors, a font and extra services. Leave `--template` out and it asks what to make too. With `-y` it asks nothing, and `--name`, `--theme`, `--typeface`, `--extras`, `--app-id`, `--server` and `--host` give the answers.

With pnpm it is `pnpm dlx @opensal/ui@latest`, with Bun `bunx @opensal/ui@latest`, and with Yarn 2 or later `yarn dlx @opensal/ui@latest`. The tool adds packages with the one your project uses.

Set-up for [Next.js](https://opensal.dev/docs/installation/nextjs), [Vite](https://opensal.dev/docs/installation/vite) and [Expo](https://opensal.dev/docs/installation/expo).

## What will you build?

<table>
<tr>
<td align="center" width="25%"><a href="https://opensal.dev/react-native/steps-app"><img src="https://raw.githubusercontent.com/opensal/ui/main/docs/public/phones/stepstoday-light.webp" alt="Steps today: 6,420 on a round dial" width="190"></a></td>
<td align="center" width="25%"><a href="https://opensal.dev/react-native/trails-app"><img src="https://raw.githubusercontent.com/opensal/ui/main/docs/public/phones/trailsfind-light.webp" alt="A list of trails with a map" width="190"></a></td>
<td align="center" width="25%"><a href="https://opensal.dev/react-native/pharmacy-app"><img src="https://raw.githubusercontent.com/opensal/ui/main/docs/public/phones/pharmacyhome-light.webp" alt="A pharmacy app with medicine to pick up" width="190"></a></td>
<td align="center" width="25%"><a href="https://opensal.dev/react-native/meditation-app"><img src="https://raw.githubusercontent.com/opensal/ui/main/docs/public/phones/meditationhome-light.webp" alt="A meditation app" width="190"></a></td>
</tr>
</table>

| You're building | Start with |
| --- | --- |
| **A fitness or wellness app** | [Steps](https://opensal.dev/react-native/steps-app), [gym](https://opensal.dev/react-native/gym-app), [food](https://opensal.dev/react-native/food-app), [meditation](https://opensal.dev/react-native/meditation-app), [yoga](https://opensal.dev/react-native/yoga-app): thirteen phone apps with motion |
| **Telehealth** | [A video visit](https://opensal.dev/docs/build/video-visits) with notes and messages beside the call, and [booking](https://opensal.dev/components/booking) |
| **A patient portal** | [The Patient portal app](https://opensal.dev/docs/build/patient-portal), from one command. Or its parts: [intake forms](https://opensal.dev/docs/build/intake-forms), [lab results](https://opensal.dev/components/lab-results), [consent](https://opensal.dev/components/consent) and [eSignature](https://opensal.dev/docs/build/esignature) |
| **A pharmacy app** | [Refills and pickup](https://opensal.dev/react-native/pharmacy-app), and [prescriptions](https://opensal.dev/components/prescriptions) |
| **Billing or insurance software** | [The CMS-1500 claim form](https://opensal.dev/docs/build/cms-1500-claims), [coverage](https://opensal.dev/components/patient-insurance) and [enrollment](https://opensal.dev/components/provider-enrollment) |
| **A dashboard or remote monitoring** | [Eleven charts](https://opensal.dev/components#charts) you can read by keyboard or as a table |
| **An EHR or clinic software** | [A patient chart](https://opensal.dev/docs/build/patient-chart), screens for eight specialties, or [the whole app](https://opensal.dev/templates/full-ehr) from one command |
| **An app to find and book a doctor** | [The Book a doctor app](https://opensal.dev/docs/build/book-a-doctor), for phones, tablets and the browser, from one command |
| **A phone app for providers** | [The provider app](https://opensal.dev/docs/build/provider-app), for phones and tablets, from one command |
| **An AI agent for health** | [An agent bridge](https://opensal.dev/docs/build/ai-agents) that asks a person before it saves |

## Why builders use it

- **You own it.** The source is in your project. Restyle it and build your product on it. Keep the MIT notice with the code, and share back what you improve.
- **Your backend.** Components take data and callbacks. They never fetch, store or log anyone's data.
- **Your brand.** [Eight color themes](https://opensal.dev/docs/theming) or your own, light and dark, four typefaces, pill or rounded controls.
- **Web and phone.** The same names, statuses and rules in React and React Native, tested from a small phone to a wide monitor.
- **The health details are done.** A status is never color alone, an empty allergy list means *ask*, a failed save keeps the words, and only a person can sign or consent.

## Commands

| Command | What it does |
|---|---|
| `npx @opensal/ui create <folder> --template full-ehr` | Starts a whole app from a template, in a new folder. `provider-app`, `book-a-doctor` and `patient-portal` are for phones and tablets. A preview, with made-up people |
| `npx @opensal/ui init` | Finds out what kind of project it is, writes the colors, loads the typeface and adds two lines to your CSS file |
| `npx @opensal/ui init --typeface <name>` | Changes the typeface, at the start or later: `figtree` (what you get if you say nothing), `hanken-grotesk`, `sn-pro`, `geist`, or `none` to load your own |
| `npx @opensal/ui init --theme <name>` | Changes the colors, light and dark, at the start or later: `sand`, `ocean`, `forest`, `grape`, `terminal`, `editorial`, or `default` |
| `npx @opensal/ui add <item...>` | Adds items with every file and package they need |
| `npx @opensal/ui connect <clinikapi\|fhir\|own-api\|mock>` | Writes the server route for records. It refuses everyone until you say who may see what. With `fhir` it also writes the SMART on FHIR sign-in |
| `npx @opensal/ui update` | Moves every item to the version of the tool you run. In an app made from a template it also brings the newest template, and combines your changes with it |
| `npx @opensal/ui status` | Lists what is installed and which files you changed. With `--strict` it fails if anything differs, for your own checks |
| `npx @opensal/ui list [words]` | Finds items |
| `npx @opensal/ui mcp` | The MCP server for coding agents. In Claude Code: `claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp` |

`--pm <npm|pnpm|yarn|bun>` chooses the package manager, when it isn't the one your project uses. `--dry-run` works with `init`, `add`, `connect` and `update`. It shows what would happen and changes nothing.

## With your coding agent

```sh
claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp
```

It looks up every item, its props, an example and its safety rules. It also knows the templates, the guides and what each version brought, so it can update a project too. It only reads, and takes no keys or patient details. It works with [Claude Code, Cursor, VS Code, Codex, Kiro and fourteen others](https://opensal.dev/docs/mcp), and there is a hosted one at `https://mcp.opensal.dev`.

## Connect your data

You write one plain object, an adapter, and say what it can do. A form only appears where your backend can take it.

| Item | For |
| --- | --- |
| `data-mock` | Made-up people, for demos and tests |
| `data-server` | Your own server. Keys never reach a browser or a phone, and one function decides who may see what |
| `data-fhir` and `smart-auth` | Any FHIR R4 server, such as a hospital's record system, with SMART on FHIR sign-in |
| `data-clinikapi` | [ClinikAPI](https://docs.clinikehr.com), a headless EHR API, if you don't have a backend |
| `data-checks` | Tests that any adapter has to pass |

[Connect your data](https://opensal.dev/docs/data) · [FHIR](https://opensal.dev/docs/data/fhir) · [SMART on FHIR](https://opensal.dev/docs/data/smart-on-fhir) · [Stedi](https://opensal.dev/docs/data/stedi)

## What the tool promises

- **It keeps your changes.** A file you edited is left alone and named. Only `--overwrite` replaces it.
- **It checks every file.** Each one has a SHA-256 hash. If one is wrong, nothing is written. The hashes go in `opensal.json`, which you commit.
- **It stays in your project.** A path or a link that leads outside is refused.
- **It sends nothing.** The components are inside the package, so there is no download and no tracking. Only your package manager uses the network, to add the packages the components need.
- **It never asks for a key or writes one.** The route for ClinikAPI reads `CLINIKAPI_API_KEY` from your server.

## More

Every component, with a working example, is at [opensal.dev](https://opensal.dev), and what changed is in the [changelog](https://opensal.dev/releases). The source and the place to report a problem are at [github.com/opensal/ui](https://github.com/opensal/ui). Never post real patient data there.

[MIT](https://github.com/opensal/ui/blob/main/LICENSE) © 2026 Bettar Platforms, Inc.
