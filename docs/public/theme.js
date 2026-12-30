// Runs before the page is drawn. `?dark` or `?light`, `?theme=sand` and `?typeface=geist` win for one page.
{
  const q = new URLSearchParams(location.search), root = document.documentElement, kept = (k) => { try { return localStorage.getItem(k) } catch { return null } }
  const colors = q.get("theme") ?? kept("colors"), theme = q.has("dark") ? "dark" : q.has("light") ? "light" : kept("theme") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"), face = q.get("typeface") ?? kept("typeface")
  if (theme === "dark") root.classList.add("dark")
  if (/^(figtree|hanken-grotesk|sn-pro|geist)$/.test(face)) root.dataset.typeface = face
  if (/^(sand|ocean|forest|grape|terminal|editorial)$/.test(colors)) root.dataset.theme = colors
  if (/^(pnpm|yarn|bun)$/.test(kept("pm"))) root.dataset.pm = kept("pm")
  root.classList.add("js")
}
