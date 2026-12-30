---
name: set-up-opensal
description: Use when adding OpenSal UI to a React or Expo project for the first time, updating it to a newer version, or when its colors, theme, dark mode, typeface or fonts look wrong.
---

# Set up OpenSal UI

OpenSal UI puts source files in your project, under `components/opensal/`. They are yours to change.

1. **Pick one version for the project.** Use `web` when AI agents should be able to operate the screen, `web-base` when they shouldn't, and `native` for Expo. Don't mix `web` and `web-base` in one app: they write the same files.
2. **Check the project.** Web needs React 19, and Tailwind CSS 4. Phones need Expo with Uniwind and Tailwind CSS 4.
3. **Add one small item first**, `button`, with the command from `get_add_command`. It sets the project up and adds the colors too. Begin the command the way the project runs packages: `npx`, `pnpm dlx`, `yarn dlx` or `bunx`. The tool finds the lock file and adds packages with the same one. If you changed a file, the tool leaves it alone and says so. Then add the rest.
4. **Dark mode** is the `dark` class on the `html` element. The theme colors the page itself too, so take out any background or text color your own CSS sets on `body`. To follow the device, set the class from `matchMedia("(prefers-color-scheme: dark)")`.
5. **Colors.** Keep the default ones unless the person asks. There are six more themes, each light and dark: sand, ocean, forest, grape, terminal and editorial. `npx @opensal/ui@latest init --theme sand` changes a project at any time. In Expo, call `setColorTheme("sand")` from `lib/use-theme` where the app starts. To let people choose for themselves, add the `customize` item.
6. **Shape.** Controls are pills, with nothing to set. Keep it that way unless the person asks for small corners. Then wrap the whole app in `ShapeProvider` from `shared/shape` with `shape="rounded"`, or give one component `shape="rounded"`. Don't round corners with your own classes.
7. **Typeface.** It is Figtree, with Geist Mono for record and lot numbers, and the tool loads both on the web. Keep it unless the person asks for another. The choices are Hanken Grotesk, SN Pro and Geist: `npx @opensal/ui@latest init --typeface geist` changes a project at any time, and later commands keep the choice. In Expo the tool also shows what to put in `app.json`, because phones build fonts into the app. Never set a font family or a font class of your own.
8. **Another typeface.** For a brand font, use `--typeface none`, load it yourself, and set `--typeface` on `:root`, or `--font-sans` in `@theme` for Expo. Check that capital I, small l and 1 look different, and O and 0 too: people read doses and record numbers in it.

## Update it

Commit first. `npx @opensal/ui@latest update --dry-run` says what would change, and `update` does it. A file somebody changed is left alone and named: compare it, and bring the new parts over by hand. `status` lists what is installed and what was changed. Ask `whats_new` what a version brought.

## Write styles with the theme's names

Use classes such as `bg-card`, `text-muted-foreground`, `border-border` and `rounded-card`. Never write a hex color: it will be wrong in dark mode.

```tsx
import { Status } from "@/components/opensal/clinical/status"
import { Card, CardTitle } from "@/components/opensal/ui/card"

export function LatestResult() {
  return (
    <Card>
      <CardTitle>Potassium</CardTitle>
      <p className="text-muted-foreground">Taken today, 7:40 AM</p>
      <Status kind="critical" />
    </Card>
  )
}
```

`primary`, `accent` and `ring` are safe to change for a brand. Leave the status colors: they are tuned to stay apart for people who don't see red and green the same way.
