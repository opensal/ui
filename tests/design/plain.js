// Runs in the page before a health app is measured, on the design and on the code alike. It takes away only what the two
// build in different ways and other tests cover: the moving figure, which is compared as a picture, and pattern fills.
// A line that is partly drawn becomes the part you can see, so it counts the same however it was cut short.
export function plain(page) {
  for (const e of page.querySelectorAll("[data-testid=figure]")) e.style.visibility = "hidden"
  for (const e of page.querySelectorAll("[fill^=url], pattern, clipPath, mask")) e.remove()
  for (const e of page.querySelectorAll("path[pathLength], circle[pathLength]")) {
    const dash = getComputedStyle(e).strokeDasharray.split(/[, ]+/).map(parseFloat), part = Math.min(1, Math.max(0, (dash[0] - (parseFloat(getComputedStyle(e).strokeDashoffset) || 0)) / Number(e.getAttribute("pathLength")))), whole = e.getTotalLength(), n = Math.max(1, Math.round(whole))
    const cut = page.createElementNS("http://www.w3.org/2000/svg", "path")
    for (const a of e.attributes) if (!["pathLength", "d", "cx", "cy", "r"].includes(a.name)) cut.setAttribute(a.name, a.value)
    cut.style.strokeDasharray = "none"; cut.style.strokeDashoffset = "0"
    cut.setAttribute("d", `M${Array.from({ length: n + 1 }, (_, i) => { const p = e.getPointAtLength((whole * part * i) / n); return `${p.x} ${p.y}` }).join("L")}`)
    e.replaceWith(cut)
  }
}
