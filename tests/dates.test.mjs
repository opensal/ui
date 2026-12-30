// Dates are plain days, so they must not move with the clock or the time zone. Run in three zones by the last test.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import * as D from "../registry/shared/dates.ts"
import { formatTime } from "../registry/shared/times.ts"

test("months, leap days and week starts", () => {
  assert.equal(D.addDays("2028-02-28", 1), "2028-02-29"); assert.equal(D.addDays("2027-02-28", 1), "2027-03-01"); assert.equal(D.addMonths("2026-12", 1), "2027-01"); assert.equal(D.addMonths("2026-01", -1), "2025-12")
  assert.equal(D.monthDays("2028-02").filter(Boolean).length, 29); assert.equal(D.monthDays("2026-12").indexOf("2026-12-01"), 1); assert.equal(D.monthDays("2026-12", 0).indexOf("2026-12-01"), 2)
  assert.deepEqual(D.weekdayNames().map((w) => w.short), ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]); assert.equal(D.daysBetween("2026-11-26", "2026-12-24"), 29); assert.equal(D.daysBetween("2026-03-01", "2026-03-31"), 31)
})
test("a date that is not real is refused", () => {
  for (const d of ["2027-02-29", "2026-13-01", "2026-04-31", "2026-1-1", "", "tomorrow"]) assert.equal(D.isPlainDate(d), false, d)
  assert.ok(D.isPlainDate("2028-02-29"))
})
test("age turns over on the birthday, and leap-day babies are right", () => {
  assert.equal(D.ageOn("1968-12-24", "2026-12-24"), 58); assert.equal(D.ageOn("1968-12-25", "2026-12-24"), 57); assert.equal(D.ageOn("2026-12-24", "2026-12-24"), 0); assert.equal(D.ageOn("2026-12-25", "2026-12-24"), null)
  assert.equal(D.ageOn("2024-02-29", "2027-02-28"), 2); assert.equal(D.ageOn("2024-02-29", "2027-03-01"), 3); assert.equal(D.ageOn("1899-01-01", "2026-12-24"), null)
})
test("dates and times read the same everywhere", () => {
  assert.equal(D.formatDate("2027-01-05"), "5 Jan 2027"); assert.equal(D.formatLong("2026-12-24"), "Thursday 24 December 2026"); assert.equal(D.formatMonth("2026-12"), "December 2026")
  assert.equal(D.today(new Date(2026, 11, 24, 23, 59)), "2026-12-24"); assert.equal(D.today(new Date(2026, 11, 24, 0, 1)), "2026-12-24")
  assert.deepEqual(["00:00", "12:00", "12:30", "23:05"].map((t) => formatTime(t)), ["12:00 AM", "12:00 PM", "12:30 PM", "11:05 PM"]); assert.equal(formatTime("14:30", false), "14:30")
})
const US = { order: "mdy", today: "2026-12-24" }, key = (keys, order = "mdy") => [...keys].reduce((t, k) => D.typeDate(t, t + k, order), "")
test("typing a date puts the slashes in, and reads words, pastes and other orders", () => {
  for (const [keys, want] of [["03141968", "03/14/1968"], ["3141968", "03/14/1968"], ["3/4/1968", "03/04/1968"], ["12-1-2026", "12/01/2026"], ["1", "1"], ["12", "12/"]]) assert.equal(key(keys), want, keys)
  assert.equal(key("14031968", "dmy"), "14/03/1968"); assert.equal(key("19680314", "ymd"), "1968/03/14"); assert.equal(D.typeDate("", "1968-03-14", "mdy"), "03/14/1968"); assert.equal(D.typeDate("", "1968-03-14T00:00:00Z", "dmy"), "14/03/1968"); assert.equal(D.typeDate("", "3/14/1968", "mdy"), "03/14/1968")
  assert.equal(D.typeDate("03/14/", "03/14", "mdy"), "03/14", "deleting does not put the slash back"); assert.equal(D.typeDate("03/14/1968", "03/1/1968", "mdy"), "03/01/1968")
  for (const t of ["03/14/1968", "14 mar 1968", "March 14, 1968"]) assert.equal(D.readDate(t, US), "1968-03-14", t)
  assert.equal(D.readDate("tomorrow", US), "2026-12-25"); for (const t of ["", "03/14", "02/30/2026", "14/03/1968", "14 xyz 1968", "03/14/68"]) assert.equal(D.readDate(t, US), "", t)
  assert.equal(D.readDate("03/14/68", { ...US, max: "2026-12-24" }, true), "1968-03-14"); assert.equal(D.readDate("03/14/26", { ...US, max: "2026-12-24" }, true), "2026-03-14"); assert.equal(D.readDate("03/14/27", US, true), "2027-03-14")
  assert.deepEqual(["en-US", "en-GB", "de-DE", "ja-JP"].map((l) => D.dateOrder(l)), ["mdy", "dmy", "dmy", "ymd"])
})
test("a wrong date says why, and half a date is not wrong while somebody types", () => {
  assert.equal(D.dateProblem("03/1", US), ""); assert.match(D.dateProblem("03/1", US, true), /^Finish the date/); assert.equal(D.dateProblem("", US, true), ""); assert.match(D.dateProblem("14/03/1968", US), /no month 14.*month comes first/); assert.equal(D.dateProblem("02/29/2027", US), "February 2027 has 28 days.")
  assert.equal(D.dateProblem("01/01/2025", { ...US, min: "2026-01-01" }), "Not before 1 Jan 2026"); assert.equal(D.dateProblem("01/01/2028", { ...US, max: "2026-12-24" }), "Not after 24 Dec 2026"); assert.equal(D.dateProblem("02/29/2028", US), "")
})
test("a baby's age is in days, weeks and months", () => {
  for (const [born, want] of [["2026-12-24", "0 days"], ["2026-12-23", "1 day"], ["2026-12-10", "2 weeks"], ["2026-09-25", "12 weeks"], ["2026-09-24", "3 months"], ["2024-12-25", "23 months"], ["2024-12-24", "2 years"], ["1968-03-14", "58 years"], ["2027-01-01", ""], ["1890-01-01", ""]]) assert.equal(D.ageWords(born, "2026-12-24"), want, born)
  assert.deepEqual(D.decades(1998, 2003).map((d) => [d.name, d.years.length]), [["1990s", 2], ["2000s", 4]])
})
if (!process.env.ZONED) test("no screen uses the browser's own date or time box", () => {
  const root = fileURLToPath(new URL("..", import.meta.url)), bad = ["registry", "templates", "docs/examples"].flatMap((d) => readdirSync(join(root, d), { recursive: true }).filter((f) => f.endsWith(".tsx")).map((f) => join(root, d, f))).filter((f) => /type=(\{[^}]*)?"(date|time|month|week|datetime-local)"/.test(readFileSync(f, "utf8"))); assert.deepEqual(bad, [])
})
if (!process.env.ZONED) test("all of it holds in Lagos, Honolulu and Kiritimati", () => {
  for (const TZ of ["Africa/Lagos", "Pacific/Honolulu", "Pacific/Kiritimati"]) { const r = spawnSync(process.execPath, ["--test", fileURLToPath(import.meta.url)], { env: { PATH: process.env.PATH, TZ, ZONED: "1" }, encoding: "utf8" }); assert.equal(r.status, 0, TZ + r.stdout) }
})
