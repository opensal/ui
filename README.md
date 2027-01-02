<h1 align="center">OpenSal UI</h1>

<p align="center"><b>Open-source healthcare UI components for React and React Native.</b><br>
Build a fitness app, a telehealth service, a patient portal, a pharmacy app or a whole EHR, and own every line.</p>

<p align="center">
  <a href="https://opensal.dev">Website</a> ·
  <a href="https://opensal.dev/docs">Docs</a> ·
  <a href="https://opensal.dev/components">Components</a> ·
  <a href="https://opensal.dev/react-native">React Native</a> ·
  <a href="https://opensal.dev/docs/mcp">MCP server</a> ·
  <a href="https://opensal.dev/releases">Changelog</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@opensal/ui"><img alt="npm version" src="https://img.shields.io/npm/v/%40opensal%2Fui?label=npm&color=2E6AFF"></a>
  <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-2E6AFF"></a>
  <a href="https://github.com/opensal/ui/actions"><img alt="Checks" src="https://img.shields.io/github/check-runs/opensal/ui/main?label=checks"></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/preview-dark.png">
    <img alt="Parts of OpenSal UI: a lab chart, buttons, booking, a gym app, a health app, vitals, statuses and an insurance plan" src="./.github/assets/preview-light.png">
  </picture>
</p>

You're building something for health, and you'd rather not draw another date picker, video call or lab chart from nothing. Take the parts you need, change them as you like, and ship your own product. The code lands in your project, the [shadcn](https://ui.shadcn.com) way.

## Start in a minute

In a React project with Tailwind CSS 4, or an Expo project with Uniwind:

```bash
npx @opensal/ui@latest init
npx @opensal/ui@latest add button lab-trend
```

```tsx
import { Button } from "@/components/opensal/ui/button"

export default () => <Button>Book a visit</Button>
```

pnpm, Yarn and Bun work too: `pnpm dlx @opensal/ui@latest`, `yarn dlx @opensal/ui@latest` or `bunx @opensal/ui@latest`.

Set-up for [Next.js](https://opensal.dev/docs/installation/nextjs), [Vite](https://opensal.dev/docs/installation/vite), [Expo](https://opensal.dev/docs/installation/expo) and the [shadcn CLI](https://opensal.dev/docs/installation/shadcn). `npx @opensal/ui@latest list` shows every item.

> [!IMPORTANT]
> **Early release.** Names and props will change, and no clinician has reviewed the screens yet. Build and try things with made-up people. Please don't use it in a live clinical system.

## What will you build?

<table>
<tr>
<td align="center" width="25%"><a href="https://opensal.dev/react-native/steps-app"><picture><source media="(prefers-color-scheme: dark)" srcset="./docs/public/phones/stepstoday-dark.webp"><img src="./docs/public/phones/stepstoday-light.webp" alt="Steps today: 6,420 on a round dial" width="190"></picture></a></td>
<td align="center" width="25%"><a href="https://opensal.dev/react-native/trails-app"><picture><source media="(prefers-color-scheme: dark)" srcset="./docs/public/phones/trailsfind-dark.webp"><img src="./docs/public/phones/trailsfind-light.webp" alt="A list of trails with a map" width="190"></picture></a></td>
<td align="center" width="25%"><a href="https://opensal.dev/react-native/pharmacy-app"><picture><source media="(prefers-color-scheme: dark)" srcset="./docs/public/phones/pharmacyhome-dark.webp"><img src="./docs/public/phones/pharmacyhome-light.webp" alt="A pharmacy app with medicine to pick up" width="190"></picture></a></td>
<td align="center" width="25%"><a href="https://opensal.dev/react-native/meditation-app"><picture><source media="(prefers-color-scheme: dark)" srcset="./docs/public/phones/meditationhome-dark.webp"><img src="./docs/public/phones/meditationhome-light.webp" alt="A meditation app" width="190"></picture></a></td>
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

A whole app to start from, in Next.js, with sample data:

```bash
npx @opensal/ui@latest create my-app --template full-ehr
```

Or one for phones and tablets, in Expo:

```bash
npx @opensal/ui@latest create my-provider-app --template provider-app
```

`book-a-doctor` and `patient-portal` are two more, for the people you care for.

It asks for a name, colors, a font and extra services. Add `-y` and it asks nothing.

## Why builders use it

- **You own it.** The source is in your project. Restyle it and build your product on it. Keep the MIT notice with the code, and share back what you improve.
- **Your backend.** Components take data and callbacks. They never fetch, store or log anyone's data, so they work with your API, FHIR or a plain database.
- **Your brand.** [Eight color themes](https://opensal.dev/docs/theming) or your own, light and dark, four typefaces, pill or rounded controls.
- **Web and phone.** The same names, statuses and rules in React and React Native.
- **Every screen size.** Tested from a small phone to a wide monitor.
- **Your coding agent knows it.** An [MCP server](https://opensal.dev/docs/mcp) works with Claude Code, Cursor, VS Code, Codex, Kiro and fourteen others.

### The health details are done for you

A general library doesn't know these, and they are easy to miss.

- **A status is never color alone.** Each has a shape and a word.
- **Missing isn't zero.** An empty allergy list means *ask*, not *none*. An old value looks old.
- **Nothing is chosen for a person.** Not a severity, not an arm, not an answer to a consent.
- **A failed save keeps the words.**
- **An agent can help, and a person decides.** Only a person can sign, consent or acknowledge a critical result.

## What's inside

| Group | What's in it |
| --- | --- |
| [Components](https://opensal.dev/components) | Buttons, fields, pickers, dialogs, menus, tables, dates and navigation |
| [Charts](https://opensal.dev/components#charts) | Lab trend, vitals trend, blood pressure, medication timeline, growth, line, area, bar, donut and sparkline |
| Health | Status, signature, allergies, medicines, prescriptions, booking, intake, notes, vitals, lab results, immunizations, goals, care plan and consent |
| Billing and insurance | CMS-1500 claim form, patient and provider insurance, enrollment, and maps to 837P, FHIR and Stedi |
| Screens | Dashboards, video visits, charts, forms and signing. Dentistry, mental health, urology, pediatrics, surgery, internal medicine, pregnancy care and gynecology |
| [Health apps](https://opensal.dev/react-native#health-apps) | Health hub, steps, cycle, weekly medicine, food, gym, classes, trails, self-care, meditation, yoga, pharmacy and clinic, in React Native |
| Your website | A top bar, a footer, timed tabs, opening cards and more: the parts [opensal.dev](https://opensal.dev) is made of |

## With your coding agent

```bash
# On your computer
claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp

# Or hosted
claude mcp add --transport http opensal-ui https://mcp.opensal.dev
```

It looks up every item, its props, an example and its safety rules. It also knows the templates, the guides and what each version brought, so it can update a project too. It only reads, and takes no keys or patient details. There is [a page for each of the nineteen tools](https://opensal.dev/docs/mcp), and [step by step skills](https://opensal.dev/docs/mcp/skills) such as a staff sign-in, charts, a form and connecting your backend. Every page of the docs is Markdown too: see [llms.txt](https://opensal.dev/llms.txt).

## An agent inside your app

An agent does nothing until your app switches it on. What it can read on the page goes to the model you connect, so make sure you are allowed to send it there first.

```tsx
<Button agentConfirm="Sends this allergy to the clinic for review">Send for review</Button>
<Button personOnly>Acknowledge result</Button>
<Field agentSecret>…</Field>
```

| An agent may | |
| --- | --- |
| Fill in fields that aren't saved yet | Yes |
| Press a button | After a person says yes |
| Press a `personOnly` button | Never |
| Read an `agentSecret` field | Never. It reads `[redacted]` |

[How to connect one](https://opensal.dev/docs/build/ai-agents)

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

## Two editions, one source

| | UI SDK edition | Base UI edition |
| --- | --- | --- |
| Choose it with | `init` | `init --target web-base` |
| AI agents can operate it | Yes | No |
| Foundation | [UI SDK](https://github.com/vercel-labs/ui), in beta | [Base UI](https://github.com/mui/base-ui), stable |
| React | 19 | 19 |

Both are built from the same files and pass the same browser tests. React Native has no agent support yet.

## Run it locally

You need Node 22 or later, and Google Chrome for the tests.

```bash
git clone https://github.com/opensal/ui.git
cd ui
npm install
npm run check
```

`npm run check:install` also installs every item into a new app with the shadcn CLI. It needs internet access. `npm run check:tool` does the same with our own install tool in [`cli/`](cli/README.md). `npm run check:template` makes a whole app from each template in `templates/`, builds it and works in it.

## Repository layout

| Path | What |
| --- | --- |
| `tokens/` | One file of design tokens. The web and React Native themes are generated from it |
| `registry/web/ui` | Components, written against UI SDK |
| `registry/web/base-ui` | Small adapters that swap in Base UI for the second edition |
| `registry/web/clinical` | Clinical parts, such as statuses |
| `registry/web/lib` | Helpers and the agent bridge |
| `registry/native` | React Native components |
| `registry/shared` | Status shapes and chart maths used by the web and React Native |
| `cli/` | The install tool |
| `mcp/` | The MCP server for coding agents |
| `plugin/skills` | Playbooks for coding agents |
| `apps/expo-example` | An Expo app that uses the React Native components |
| `scripts/` | Builds the tokens and the registry |
| `demo/` | The page the tests run against |
| `tests/` | Browser tests, run on both editions |
| `tests/design/` | Measurements of the design, which the components have to match |

## Contributing

Read [CONTRIBUTING.md](./CONTRIBUTING.md) first. **Never post real patient data**, in an issue, a screenshot or a test.

Found a security problem? See [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE) © 2026 Bettar Platforms, Inc. The license covers the code, not the name: see [TRADEMARKS.md](./TRADEMARKS.md). Credits are in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

*Sal*, from *salus*, is Latin for health. OpenSal UI is a set of interface components. It is not a medical device, it gives no medical advice, and it holds no certification.
