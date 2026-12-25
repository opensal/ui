/** "14:30" as "2:30 PM", or unchanged on a 24-hour clock. */
export function formatTime(time: string, hour12 = true) {
  if (!hour12) return time
  const [h, m] = time.split(":").map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`
}
