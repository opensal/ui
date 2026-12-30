# Rules for coding agents

- Run `npm run check` before you finish. It must pass.
- Components are written against `@ui-sdk/react` in `registry/web/ui`. Each part they use needs a Base UI adapter in `registry/web/base-ui`.
- The design is the reference. `tests/design/*.json` holds its measurements. Never edit them, or loosen the comparison, to make a test pass.
- Use token classes such as `bg-card` and `text-status-high`. Never a raw color.
- `registry/web/theme.css`, `registry/native/theme.ts`, `registry/native/theme.css` and `public/r` are generated. Change `tokens/tokens.json` or the scripts instead.
- A status always has a shape and a word.
- `personOnly` goes on anything that signs, records consent or acknowledges a result. `agentConfirm` goes on anything that saves or sends. Never weaken either to make a test pass.
- Components take data and callbacks. They never fetch, store or log patient data.
- People in demos and tests are plainly made up: Rowan Sample, DEMO-0042, Dr. Test.
- Never claim a certification or that anything is compliant.
- `registry/rules.json` holds what each item always does. Add a rule only when a test proves it. The docs site and the MCP server both read it.
- MCP tools only read the catalog. Never add one that writes, fetches, or takes a key, an address, code or anything about a patient.
- `plugin/` holds Markdown only: no hooks, commands or servers. A skill names tools and items that exist, and its code has to type-check.
- Everything is flat. Only what floats over the page has a shadow, `shadow-floating`. A `secondary` button is a grey fill, so don't put one on `bg-muted`, where it can't be seen.
- Color themes are in `tokens/tokens.json` too, under `themes`. A theme never changes a clinical status. White words on a solid color that is not `primary` use `text-on-solid`.
- The typeface comes from `--font-sans`, and `tokens/tokens.json` lists the four to choose from. Figtree is the default and the one the design is measured in. Never write a font's name in a component: use `font-sans` and `font-mono`, or `useFont()` for text in a React Native SVG. The one exception is the handwriting for typed signatures, listed in `registry/shared/signature.ts`.
- A control that can be a pill reads `usePill(shape)` from `registry/shared/shape.ts`, on the web and on phones. Pill is the default: never pass `shape` in a component, block, demo or example unless it is there to show the rounded one. Cards, notes and dialogs use `rounded-card`, `rounded-inset` and `rounded-panel` in both shapes.
