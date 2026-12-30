<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/preview-dark.png">
    <img alt="A critical potassium result with an Acknowledge button, and a form for recording an allergy" src="./.github/assets/preview-light.png" width="480">
  </picture>
</p>

# OpenSal UI

Open source by Bettar Platforms, Inc.

**The headless EHR UI: components for anyone to build their own health app, safely, securely and with AI agents.** For React and React Native. Built on [UI SDK](https://ui-sdk.dev) and [Base UI](https://base-ui.com), styled with Tailwind CSS, and distributed the [shadcn](https://ui.shadcn.com) way: the source lands in your project and it is yours to change.

*Sal*, from *salus*, Latin for health.

> [!IMPORTANT]
> **Early release.** Names and props will change, and no clinician has reviewed the screens yet. Please don't use it in a live clinical system.

## Start

In a React project with Tailwind CSS 4, or an Expo project with Uniwind:

```bash
npx @opensal/ui@latest init
npx @opensal/ui@latest add button allergies
```

The files land in your project and are yours to change. `npx @opensal/ui@latest list` shows every item. See each one working at **[opensal.dev](https://opensal.dev)**. [`cli/`](./cli/README.md) explains the rest.

## Why OpenSal UI

Every clinic works in its own way, and so does every specialty. Yet most teams that build a health app start by drawing the same allergy list, lab result and vitals form from nothing.

OpenSal UI gives you those parts, ready to put together. It is headless: the interface is here, and the records, the backend and the brand are yours. Anyone can build their own health app with it.

- **Safely.** The clinical details are built in and tested. An empty allergy list means *ask*, not *none*. A save that fails keeps your words.
- **Securely.** Components never fetch, store or log patient data. Your keys stay on your server, and you decide who sees which patient.
- **With agents.** An AI agent can read a screen and help fill it in. A person says yes before anything is sent, and only a person can sign or consent.

There are fifteen main screens, three designs for each part of a health record: the patient chart, the video visit, the dashboard, the intake form, and signing. Each works from a small phone to a wide monitor, and comes in React Native too. They are free, like everything here.

There are ready-made screens for eight specialties: dentistry, mental health, urology, pediatrics, surgery, internal medicine, pregnancy care, and gynecology. Each has a screen for the clinic and one for the patient's phone. Every part of a screen also works alone.

And there are thirteen health apps for the phone, in React Native, with motion: a health hub, steps, cycle, weekly medicine, food, gym, classes, trails, self-care, meditation, yoga, pharmacy, and clinic. Each is three screens that take your data and tell you what was pressed.

No clinician has reviewed any of these screens yet, so have your own clinicians check them before you use them.

## Why another UI library

Health software has rules that a general library doesn't know about.

- **Status is never color alone.** Every clinical status has a shape and a word. Critical is the only solid fill.
- **An agent can help, but a person decides.** Agents can fill in a form. They can't save without a yes, and they can't sign, consent or acknowledge a critical result.
- **Readable by design.** The build stops if any listed text and background pair falls below its contrast minimum, in light or dark.
- **Bring your own backend.** Components take data and callbacks. They never fetch or store patient data.

## What's here now

| Group | What's in it |
| --- | --- |
| Components | Buttons, fields, pickers, dialogs, menus, tables, dates and navigation. A button can ask for a person's yes, or refuse agents entirely |
| Charts | Lab trend, vitals trend, blood pressure, medication timeline, growth chart, line, area, bar, donut and sparkline. Each is read out by pointer or arrow keys and turns into a table |
| Clinical components | Status, signature, patient summary, allergies, problems, medicines, prescriptions, booking, intake, note draft, vitals, lab results, immunizations, goals, care plan and consent |
| Billing and insurance | CMS-1500 claim form, patient insurance, provider insurance and enrollment, and maps to 837P, FHIR and Stedi |
| Screens | Patient charts, dashboards, video visits, forms and signing |
| Specialties | Dentistry, mental health, urology, pediatrics, surgery, internal medicine, pregnancy care and gynecology: a screen for each, and its parts |
| `clinical-agent` | The agent bridge, with the clinical limits built in |

A clinical component takes data and callbacks. It never picks a severity, an arm or a consent answer for anyone, and a save that fails keeps the words.

## Two editions, one source

| | UI SDK edition | Base UI edition |
| --- | --- | --- |
| Choose it with | `init` | `init --target web-base` |
| AI agents can operate it | Yes | No |
| Foundation | [UI SDK](https://github.com/vercel-labs/ui), in beta | [Base UI](https://github.com/mui/base-ui), stable |
| React | 19 | 19 tested |

Both editions are built from the same files and pass the same browser tests. The Base UI edition never installs UI SDK.

## Two shapes

Controls are pills, with nothing to set. Prefer small rounded corners? One setting changes the whole app, on the web or in React Native.

```tsx
import { ShapeProvider } from "@/components/opensal/shared/shape"

<ShapeProvider shape="rounded"><App /></ShapeProvider>
```

One component can also have its own: `<Button shape="rounded">`.

## Eight color themes

Light, Dark, Sand, Ocean, Forest, Grape, Terminal and Editorial. Each has a light and a dark side, and critical, high, low, normal and pending look the same in all of them.

```sh
npx @opensal/ui@latest init --theme sand
```

To let people choose, add the `customize` item. The [design system](https://opensal.dev/docs/design-system) has the sizes, spacing, shapes and icon rules behind it all.

## Four typefaces

It is Figtree, with Geist Mono for record and lot numbers, and `init` loads both on the web. Hanken Grotesk, SN Pro and Geist are one setting away, now or later:

```bash
npx @opensal/ui@latest init --typeface geist
```

To switch while a page is open, load the fonts and set `data-typeface="geist"` on the `html` element. See them side by side under [Theming](https://opensal.dev/docs/theming).

## Your data

Blocks don't know where records live. `data` is the interface between them and your backend, with React hooks for the web and React Native. You write one plain object, an adapter, and declare what it can do. A form only appears where your backend can take it.

- `data-mock` is a backend of made-up people, for demos and tests.
- `data-clinikapi` connects to ClinikAPI, the headless EHR API ([its reference](https://docs.clinikehr.com)). It needs an API key and runs on your server.
- `data-server` is a request handler for your own server and its client, so keys never reach a browser or a phone. You decide who may see which patient, in one function.
- `data-checks` are the rules every adapter has to keep. For example, sending the same save twice makes one record, and a refused patient looks the same as one that doesn't exist.

There is no function to sign a note, write a prescription or delete from a chart.

## React Native

The components, the statuses, every chart and the clinical blocks also come as React Native components. In an Expo project, the same commands add those. The blocks are whole screens, and they follow the same rules as the web because they run on the same code. There is no agent support on React Native yet.

The main screens have a React Native version of what you do on a phone. Building a form and setting up a paper to sign are for the web only. The CMS-1500 claim form and the three insurance components have one too, for a phone and a tablet.

The thirteen health apps are React Native only. Their pictures, moving figures and animations are drawn in code, so there are no image or video files to load, and they stand still when the phone asks for less motion. Maps, photos, sound and video are yours to add: each screen says where they go.

They are styled with Tailwind CSS 4 classes, and move with React Native Reanimated. [`apps/expo-example`](./apps/expo-example) is a working Expo app.

## Coding agents

An MCP server lets nineteen coding tools, such as Claude Code, Cursor, VS Code, Codex and Kiro, look up every item, its props, a working example and the safety rules it keeps. It only reads, and takes no keys or patient details. Run it on your own computer, or use the hosted one at `https://mcp.opensal.dev`.

```bash
# On your computer
claude mcp add opensal-ui -- npx -y @opensal/ui@latest mcp

# Or hosted
claude mcp add --transport http opensal-ui https://mcp.opensal.dev
```

`plugin/skills` has nine short playbooks, such as building a clinical form and connecting your backend. Every page of the docs is also Markdown, at its address with `.md` after it, and [llms.txt](https://opensal.dev/llms.txt) lists them. [The docs](https://opensal.dev/docs/mcp) have a page for each tool and let you try the tools.

## Agents in your app

An agent does nothing until your app switches it on. Whatever an agent can read on the page goes to the model you connect, so make sure you are allowed to send it there first.

```ts
import { createClinicalAgent } from "@/components/opensal/lib/clinical-agent"

createClinicalAgent({
  // Show the sentence to the person and resolve with their answer.
  confirm: (sentence, { signal }) => askThePerson(sentence, signal),
})
```

```tsx
<Button agentConfirm="Sends this allergy to the clinic for review">Send for review</Button>
<Button personOnly>Acknowledge result</Button>
<Field agentSecret>…</Field>
```

| An agent may | |
| --- | --- |
| Fill in fields that aren't saved yet | Yes |
| Press a button | After a person says yes |
| Press a `personOnly` button | Never, even if your app uses its own agent setup |
| Read an `agentSecret` field | Never. It reads `[redacted]` |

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

OpenSal UI is a set of interface components. It is not a medical device, it gives no medical advice, and it holds no certification.
