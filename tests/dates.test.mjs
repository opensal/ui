// Dates are plain days, so they must not move with the clock or the time zone. Run in three zones by the last test.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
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
if (!process.env.ZONED) test("all of it holds in Lagos, Honolulu and Kiritimati", () => {
  for (const TZ of ["Africa/Lagos", "Pacific/Honolulu", "Pacific/Kiritimati"]) { const r = spawnSync(process.execPath, ["--test", fileURLToPath(import.meta.url)], { env: { PATH: process.env.PATH, TZ, ZONED: "1" }, encoding: "utf8" }); assert.equal(r.status, 0, TZ + r.stdout) }
})
