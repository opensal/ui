# Contributing to OpenSal UI

Thanks for helping. Bug reports, accessibility fixes and component ideas are all welcome.

## Never post real patient data

No names, dates of birth, record numbers, notes or screenshots from a real system, even with parts blurred. Use obviously made-up people, like Rowan Sample, record DEMO-0042. We delete anything that looks real.

## Before you start

- Open an issue first for anything bigger than a small fix, so we can agree on the approach.
- Search the existing issues.

## Making a change

```bash
npm install
npm run check
```

`npm run check` builds the tokens, checks types for both editions, builds the registry and runs the browser tests.

- Write components against UI SDK in `registry/web/ui`. If you use a new part, add its Base UI adapter in `registry/web/base-ui`.
- Use the tokens. No raw colors in a component.
- Colors live in `tokens/tokens.json`. Never edit a generated theme file.
- Match the design. `tests/design.test.mjs` measures the components against it, box by box. If the design itself should change, say so in an issue first, and don't edit the measurements to make a test pass.
- Give every status a shape and a word, never color alone.
- Buttons that sign, record consent or acknowledge a result take `personOnly`. Buttons that save or send take `agentConfirm`, with a sentence that says what happens.
- A missing value shows as missing, never as zero.
- Check light and dark, a 390 px wide screen, and the keyboard.
- If a component looks different, run `npm run docs:build` and `npm run docs:pictures -- its-name`, and commit its new pictures. The docs gallery and shared links use them.
- Add a test that fails without your change.

## Sign off your commits

We use the [Developer Certificate of Origin](https://developercertificate.org). Add a sign-off line to each commit to confirm you have the right to contribute it:

```bash
git commit -s -m "Fix the focus ring on Checkbox"
```

There is no contributor agreement to sign.

## Releases

For maintainers. The main package, `@opensal/ui`, holds the install tool and the MCP server. `cli/` is marked private, and `npm run release:pack` puts together what npm gets in `dist/npm`.

1. Set the version in `cli/package.json`, and in `plugin/.claude-plugin/plugin.json`. Give the changelog a heading for it, like `## 0.1.0 (2026-12-27)`.
2. Merge that to `main` with a pull request. CI has to pass first.
3. Tag the commit `v0.1.0` and push the tag, or make a release with that tag on GitHub. For a trial, use `v0.1.0-rc.1`. It goes to npm as `next`.
4. The Release workflow runs every check again and builds the package. Then it waits for a maintainer to approve the `npm` environment. It asks twice: once for the tool, then for the whole-app templates, `@opensal/template-full-ehr`, `-provider-app`, `-book-a-doctor` and `-patient-portal`. Each has its own version in its `template.json`, and one without a new version is left as it is.

npm trusts that workflow, so there is no npm token to keep. A version on npm can't be replaced. If one is wrong, deprecate it and release the next.

## License

Your contribution is licensed under the [MIT License](./LICENSE).
