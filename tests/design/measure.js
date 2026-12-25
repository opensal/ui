// Runs in the page. Lists everything a person can see inside `root`, in order: painted boxes, text and drawn shapes,
// with positions from the root's corner. It ignores how the markup is built, so two builds of one design compare equal.
export function measure(root) {
  const o = root.getBoundingClientRect(), n = (v) => Math.round(v * 10) / 10, out = []
  const at = (r) => [n(r.x - o.x), n(r.y - o.y), n(r.width), n(r.height)]
  const clear = (c) => c === "transparent" || /, 0\)$/.test(c)
  const shadow = (s) => s.replace(/rgba\(0, 0, 0, 0\)( 0px){4},? ?/g, "").replace(/, $/, "") || "none"
  // Any radius past half the short side draws the same round end.
  const round = (v, r) => `${n(Math.min(v.endsWith("%") ? (parseFloat(v) / 100) * r.width : parseFloat(v), Math.min(r.width, r.height) / 2))}px`
  const text = (cs) => ({ font: cs.fontFamily.split(",")[0].replace(/["']/g, ""), size: cs.fontSize, weight: cs.fontWeight, color: cs.color })
  const seen = (cs) => cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0"
  const box = (el, cs, r, kind) => {
    const sides = ["Top", "Right", "Bottom", "Left"].map((s) => (parseFloat(cs[`border${s}Width`]) ? `${cs[`border${s}Width`]} ${cs[`border${s}Style`]} ${cs[`border${s}Color`]}` : "0"))
    const lines = sides.map((s) => (s !== "0" && clear(s.split(" ").slice(2).join(" ")) ? "0" : s)), s = shadow(cs.boxShadow)
    if (!r.width || !r.height || (clear(cs.backgroundColor) && lines.every((l) => l === "0") && s === "none")) return
    // A hairline is the same line whether it is a border or a filled box.
    if (Math.min(r.width, r.height) <= 1.01 && s === "none") return void out.push({ kind: "line", at: at(r), fill: clear(cs.backgroundColor) ? lines.find((l) => l !== "0").split(" ").slice(2).join(" ") : cs.backgroundColor })
    out.push({ kind, at: at(r), fill: clear(cs.backgroundColor) ? "none" : cs.backgroundColor, lines: lines.join(" | "), radius: round(cs.borderTopLeftRadius, r), shadow: s })
  }
  const walk = (el) => {
    const cs = getComputedStyle(el)
    if (!seen(cs) || (cs.overflow === "hidden" && cs.position === "absolute" && parseFloat(cs.width) <= 1) || el.hasAttribute("data-ticks")) return
    if (el instanceof SVGElement) {
      if (/^(path|circle|rect|text)$/.test(el.tagName) && !(clear(cs.fill) || cs.fill === "none") | (cs.stroke !== "none")) {
        if (el.tagName === "text") out.push({ kind: "text", text: el.textContent, at: at(el.getBoundingClientRect()), ...text(cs), color: cs.fill })
        else { const f = clear(cs.fill) ? "none" : cs.fill; out.push({ kind: "shape", at: at(el.getBoundingClientRect()), fill: f, stroke: cs.stroke, width: cs.stroke === "none" ? "0" : cs.strokeWidth, dash: cs.strokeDasharray }) }
      }
      if (!cs.animationName || cs.animationName === "none") for (const c of el.children) walk(c)
      else out.push({ kind: "spinner", size: [n(el.clientWidth || parseFloat(cs.width)), n(el.clientHeight || parseFloat(cs.height))], stroke: cs.stroke })
      return
    }
    // A checkmark drawn with two borders is the same mark whether it is a pseudo-element or a real one.
    if (cs.borderBottomWidth === "2px" && cs.borderLeftWidth === "2px" && cs.borderTopWidth === "0px") return void out.push({ kind: "mark", color: cs.borderBottomColor, width: cs.borderBottomWidth })
    box(el, cs, el.getBoundingClientRect(), "box")
    const mark = getComputedStyle(el, "::before")
    if (mark.content !== "none" && mark.content !== "normal") out.push({ kind: "mark", color: mark.borderBottomColor, width: mark.borderBottomWidth })
    if (el.tagName === "INPUT" && (el.type === "range" || el.getBoundingClientRect().width <= 1)) return // the hidden input that submits with a form
    if (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && el.type !== "checkbox")) { out.push({ kind: "value", text: el.value || el.placeholder, inset: n(parseFloat(cs.paddingLeft)), ...text(cs) }); return }
    for (const c of el.childNodes) {
      if (c.nodeType === 1) walk(c)
      else if (c.nodeType === 3 && c.textContent.trim()) {
        const r = document.createRange(); r.selectNodeContents(c)
        const t = { kind: "text", text: c.textContent.replace(/\s+/g, " ").trim(), at: at(r.getBoundingClientRect()), ...text(cs) }, last = out[out.length - 1]
        // Words that run on in the same style read as one, however many elements they are split into.
        if (last?.kind === "text" && ["font", "size", "weight", "color"].every((k) => last[k] === t[k]) && Math.abs(last.at[1] - t.at[1]) < 1 && Math.abs(last.at[3] - t.at[3]) < 1 && t.at[0] - last.at[0] - last.at[2] < 5) {
          last.text += (/\s$/.test(c.previousSibling?.textContent ?? "") || /^\s/.test(c.textContent) || t.at[0] - last.at[0] - last.at[2] > 1 ? " " : "") + t.text; last.at[2] = n(t.at[0] + t.at[2] - last.at[0])
        } else out.push(t)
      }
    }
  }
  walk(root)
  return out
}
