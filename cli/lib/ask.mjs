// Asks questions in a terminal: arrows to move, Enter to choose, Space to tick. It draws one question at a time over the last one.
import { emitKeypressEvents } from "node:readline"

const ESC = "\u001b[", plain = (t) => t.replace(/\u001b\[[\d;]*m/g, "")
/** False in a script, in CI, or in a terminal that can't move its cursor. Then nothing is asked. */
export const canAsk = (input = process.stdin, output = process.stdout, env = process.env) => !!(input.isTTY && output.isTTY && input.setRawMode) && !env.CI && env.TERM !== "dumb"

function paint(output, env) {
  const depth = env.NO_COLOR || !output.getColorDepth ? 1 : output.getColorDepth(), on = depth > 1, wrap = (code) => (t) => (on ? `${ESC}${code}m${t}${ESC}0m` : t)
  return { bold: wrap("1"), dim: wrap("2"), here: wrap("36"), good: wrap("32"), bad: wrap("31"), swatch: (hex) => (depth >= 24 ? `${ESC}38;2;${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(";")}m■${ESC}0m ` : "") }
}
/** Cuts a line at the edge of the window, so a narrow one never wraps and the next drawing covers this one. */
function cut(line, width) {
  if (plain(line).length <= width) return line
  let out = "", room = width - 1
  for (const part of line.split(/(\u001b\[[\d;]*m)/)) { if (part.startsWith("\u001b")) out += part; else { out += part.slice(0, room); room -= Math.min(room, part.length) } }
  return `${out}…${line.includes("\u001b") ? `${ESC}0m` : ""}`
}

/**
 * Goes through the questions. `next(answers)` gives the ones that fit the answers so far, and `words` how the answers read.
 * Gives back the answers, or null when the person stopped.
 */
export function ask({ next, words, last, start = {}, input = process.stdin, output = process.stdout, env = process.env }) {
  const c = paint(output, env); let answers = { ...start }, at = 0, row = 0, ticked = [], typing = null, wrong = "", drawn = 0
  const READY = { key: "ready", ask: "Ready?", choices: [["go", last, ""], ["again", "Change something", "Go through these questions again"]] }
  const list = () => [...next(answers), READY], now = () => list()[at]
  const enter = () => { const q = now(), had = answers[q.key]; typing = null; wrong = ""; ticked = q.many ? [...(had ?? [])] : []; const i = q.choices.findIndex(([id]) => id === had); row = i >= 0 ? i : 0 }
  const rows = (q) => [...q.choices.map(([id, name, help, color]) => ({ id, name, help, color })), ...(q.other ? [{ other: true, ...q.other }] : [])]
  function draw(done) {
    const q = now(), width = Math.max(20, (output.columns || 80) - 1), lines = [], all = list(), said = words(answers, all.slice(0, done ? all.length : at).filter((x) => x !== READY)), wide = Math.max(8, ...said.map(([l]) => l.length))
    // In a low window the oldest answers give way first.
    const room = Math.max(0, (output.rows || 24) - rows(q).length - 7), shown = done ? said : said.slice(-room || said.length)
    for (const [label, value] of shown) lines.push(`${c.good("✓")} ${c.dim(label.padEnd(wide))}  ${value}`)
    if (shown.length) lines.push("")
    if (!done) {
      lines.push(`${c.here("?")} ${c.bold(q.ask)}  ${c.dim(`${at + 1} of ${all.length}`)}`); if (q.note) lines.push(`  ${c.dim(q.note)}`)
      if (typing !== null) { lines.push(`  ${c.here("›")} ${q.other.ask}: ${typing}${c.here("▏")}`); if (wrong) lines.push(`  ${c.bad(`! ${wrong}`)}`); lines.push("", c.dim("  Enter to go on, Esc to go back")) }
      else {
        const options = rows(q), long = Math.max(...options.map((o) => o.name.length))
        options.forEach((o, i) => { const on = i === row, mark = q.many ? (ticked.includes(o.id) ? "[x] " : "[ ] ") : ""; lines.push(`  ${on ? c.here("›") : " "} ${mark}${o.color ? c.swatch(o.color) : ""}${on ? c.bold(o.name) : o.name}${o.help ? `${" ".repeat(long - o.name.length + 2)}${c.dim(o.help)}` : ""}`) })
        lines.push("", c.dim(`  ${q.many ? "Space to tick, Enter to go on" : "Arrows to move, Enter to choose"}${at ? ", Esc to go back" : ""}`))
      }
    }
    output.write(`${drawn ? `\r${drawn > 1 ? `${ESC}${drawn - 1}A` : ""}${ESC}J` : ""}${lines.map((l) => cut(l, width)).join("\n")}${done ? "\n" : ""}`); drawn = lines.length
  }
  return new Promise((resolve) => {
    const stop = (value) => { input.off("keypress", press); output.off?.("resize", resize); input.setRawMode(false); input.pause(); if (value) draw(true); else output.write("\n"); output.write(`${ESC}?25h`); resolve(value) }
    // After the window changed, old lines may have wrapped, so the question is drawn fresh under them.
    const resize = () => { output.write("\n"); drawn = 0; draw() }
    const answer = (value) => {
      const q = now(); if (q === READY) { if (value === "go") return stop(answers); at = 0; enter(); return draw() }
      answers = { ...answers, [q.key]: value }; at++; enter(); draw()
    }
    const back = () => { if (typing !== null) { typing = null; wrong = "" } else if (at) { at--; enter() } draw() }
    function press(text, key = {}) {
      if (key.ctrl && (key.name === "c" || key.name === "d")) return stop(null)
      const q = now(), options = rows(q)
      if (key.name === "escape") return back()
      if (typing !== null) {
        if (key.name === "return" || key.name === "enter") { wrong = q.other.wrong(typing); if (wrong) return draw(); return answer(typing.trim()) }
        if (key.name === "backspace") typing = [...typing].slice(0, -1).join(""); else if (key.ctrl && key.name === "u") typing = ""; else if (text && !key.ctrl && !key.meta && !/[\u0000-\u001f\u007f-\u009f]/.test(text)) typing = (typing + text).slice(0, 200)
        wrong = ""; return draw()
      }
      if (key.name === "up" || key.name === "k") row = (row + options.length - 1) % options.length
      else if (key.name === "down" || key.name === "j" || (key.name === "tab" && !key.shift)) row = (row + 1) % options.length
      else if (key.name === "left") return back()
      else if (key.name === "space" && q.many) { const { id } = options[row]; ticked = ticked.includes(id) ? ticked.filter((x) => x !== id) : [...ticked, id] }
      else if (key.name === "return" || key.name === "enter") { if (q.many) return answer(q.choices.map(([id]) => id).filter((id) => ticked.includes(id))); if (options[row].other) typing = ""; else return answer(options[row].id) }
      else return
      draw()
    }
    emitKeypressEvents(input); input.setRawMode(true); input.resume(); output.write(`${ESC}?25l`); input.on("keypress", press); output.on?.("resize", resize); enter(); draw()
  })
}
