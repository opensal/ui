// Runs before the page is drawn. `?dark` or `?light`, and `?typeface=geist`, win for one page.
{
  const q = new URLSearchParams(location.search), root = document.documentElement, kept = (k) => { try { return localStorage.getItem(k) } catch { return null } }
  const theme = q.has("dark") ? "dark" : q.has("light") ? "light" : kept("theme") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"), face = q.get("typeface") ?? kept("typeface")
  if (theme === "dark") root.classList.add("dark")
  if (/^(figtree|hanken-grotesk|sn-pro|geist)$/.test(face)) root.dataset.typeface = face
  root.classList.add("js")
}
