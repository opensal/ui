// The phone screens by the name of their design, and how to reach each measured state.
const press = (text) => (p) => p.locator('[role="button"], [role="tab"], button').filter({ hasText: text }).first().click(), named = (label) => (p) => p.getByLabel(label).first().click()
const draw = async (p) => { const b = await p.getByLabel(/signature, empty$/i).boundingBox(); await p.mouse.move(b.x + b.width * 0.3, b.y + b.height * 0.7); await p.mouse.down(); for (let i = 1; i < 9; i++) await p.mouse.move(b.x + b.width * (0.3 + i * 0.05), b.y + b.height * (i % 2 ? 0.3 : 0.7)); await p.mouse.up() }
export const DRAW = draw
export const SCREENS = {
  "chart-visit": "chartvisit", "chart-story": "chartstory", "chart-body": "chartbody", "call-note": "callnote", "call-picture": "callpicture", "call-board": "callboard", "home-day": "homeday", "home-floor": "homefloor", "home-numbers": "homenumbers",
  "form-build": "fillpage", "form-paths": "fillscale", "form-chart": "fillbody", "sign-fields": "signpaper", "sign-words": "signwords", "sign-together": "signtogether",
}
export const STEPS = {
  "chart-visit, one accepted": [press("Use hers")],
  "chart-story, knee pain": [press("New knee")],
  "chart-body, left knee": [named("Left knee")],
  "call-note, chart": [press("Chart")],
  "home-floor, maya in room 4": [press("Bring Maya")],
  "home-numbers, december": [press("December")],
  "sign-fields, signed": [draw, press("Use this")],
  "sign-words, part 2": [press("I understand")],
  "sign-words, part 4": Array(3).fill(press("I understand")),
  "sign-together, handed over": [press("Hand it")],
}
