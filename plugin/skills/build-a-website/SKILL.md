---
name: build-a-website
description: Use when building a landing page, a docs site or a marketing website for a health product, with a header, a footer, moving parts or code samples.
---

# Build a website

These are the parts our own site is made of. They are for the web only.

- **Top and bottom:** `site-bar` has the menus and becomes one button on a phone. `site-footer` has the links, the small print, a button that holds everything still, and your name as wide as the page.
- **The first thing people see:** `opening-cards`, `timed-tabs`, `flow-lines` and `device-frame`.
- **Asking first:** `cookie-choice` asks before analytics start. Load nothing and store nothing until `onChoose(true)`, keep the answer yourself, treat Global Privacy Control as a no, and let people change their mind on the privacy page.
- **Docs:** `code-block`, `example-frame`, `on-this-page`, `page-links`, `library-tile`, `split-button` and `look-bar`.

```tsx
import { FooterName, HoldStill, SiteFooter } from "@/components/opensal/site/site-footer"

export function Foot() {
  return (
    <>
      <SiteFooter columns={[{ title: "Care", links: [{ label: "Visits", href: "/visits" }, { label: "Prices", href: "/prices" }] }]} tools={<HoldStill />}><p>© Example Clinic</p></SiteFooter>
      <FooterName name="Example Clinic" className="mt-14 mb-8" />
    </>
  )
}
```

## What to get right

- **Movement can be stopped.** Every moving part stands still for people who ask their device for less motion, and `HoldStill` lets anyone stop it. Keep one on the page.
- **Real words, real addresses.** One main heading on a page, a title and a description of its own, and links that work without a script.
- **Never invent** a customer, a quote, a number, a badge or a certification. Leave it out until the person gives you a true one.
- **Pictures show made-up people**, and say so.
- **No tracking beside a form** that asks about somebody's health.
- Look at 390, 820 and 1440 pixels, in light and in dark.
