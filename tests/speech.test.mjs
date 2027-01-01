// The sound of a visit: how the Provider app cuts it, and how the Full EHR asks the speech service and makes it forget.
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { stripTypeScriptTypes } from "node:module"

const load = async (file) => import(`data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(readFileSync(file, "utf8").replace('import "server-only"', ""), { mode: "transform" }))}`)
const { makeCutter, toLetters, RATE } = await load("templates/provider-app/files/lib/sound.ts"), speech = await load("templates/full-ehr/files/data/speech.ts")

/** Made-up sound: [seconds, loudness] after each other, with a little noise of a room. */
function sound(parts, rate = RATE) { const out = []; for (const [s, loud] of parts) for (let i = 0; i < s * rate; i++) out.push(loud * Math.sin((i / rate) * 2 * Math.PI * 220) * (0.6 + 0.4 * Math.sin((i / rate) * 2 * Math.PI * 4)) + 0.0006 * Math.sin(i * 12.9898)); return Float32Array.from(out) }
function cut(parts, { rate = RATE, chunk = 1024 } = {}) { const got = [], levels = [], c = makeCutter((s) => got.push(s), (l) => levels.push(l)), all = sound(parts, rate); for (let i = 0; i < all.length; i += chunk) c.hear(all.subarray(i, i + chunk), rate); c.cut(); return { got, levels, seconds: got.map((g) => g.sound.length / RATE) } }

test("it cuts at a pause, and sends nothing when nobody speaks", () => {
  const { got, seconds } = cut([[3, 0], [5, 0.2], [1.2, 0], [5, 0.2], [3, 0]]); assert.equal(got.length, 2)
  assert.ok(got[0].from > 2.3 && got[0].from < 3, `a first word is whole: ${got[0].from}`); assert.ok(seconds.every((s) => s >= 5 && s < 6.5), String(seconds)); assert.deepEqual(cut([[60, 0]]).got, [])
})
test("no sound of a voice is lost between two stretches, however long somebody speaks", () => {
  const { got, seconds } = cut([[1, 0], [90, 0.2], [1, 0]]); assert.ok(seconds.every((s) => s <= 34.1), String(seconds)); for (let i = 1; i < got.length; i++) assert.ok(Math.abs(got[i].from - got[i - 1].from - seconds[i - 1]) < 1e-6, "one begins where the other ended")
  assert.ok(seconds.reduce((a, b) => a + b) >= 90)
})
test("a soft voice is heard, and so is one over the noise of a room", () => { assert.equal(cut([[2, 0], [3, 0.008], [3, 0]]).got.length, 1); assert.equal(cut([[4, 0.01], [3, 0.1], [4, 0.01]]).got.length >= 1, true) })
test("any microphone ends at 16,000 samples a second", () => { for (const rate of [16_000, 44_100, 48_000]) { const { seconds, got } = cut([[1, 0], [5, 0.2], [3, 0]], { rate, chunk: 777 }); assert.equal(got.length, 1, String(rate)); assert.ok(Math.abs(seconds[0] - cut([[1, 0], [5, 0.2], [3, 0]]).seconds[0]) < 0.1, `${rate}: ${seconds}`) } })
test("the level goes from nothing to one", () => { const { levels } = cut([[1, 0], [2, 0.9]]); assert.ok(levels.length > 20 && levels.every((l) => l >= 0 && l <= 1) && Math.min(...levels) < 0.1 && Math.max(...levels) > 0.9) })
test("bytes travel as base64", () => { for (const n of [1, 2, 3, 4, 401]) { const s = Int16Array.from({ length: n }, (_, i) => (i * 7919) % 65536 - 32768); assert.equal(toLetters(s), Buffer.from(s.buffer).toString("base64")) } })

/** AssemblyAI, pretended: what the public guide says it answers, and nothing of ours. */
async function service(change = {}) {
  const seen = [], jobs = new Map(), s = createServer(async (q, r) => {
    const body = []; for await (const b of q) body.push(b); const data = Buffer.concat(body); seen.push({ method: q.method, url: q.url, key: q.headers.authorization, data }); const say = (v, code = 200) => r.writeHead(code, { "content-type": "application/json" }).end(JSON.stringify(v))
    if (q.headers.authorization !== "made-up-key") return say({ error: "no" }, 401)
    if (q.url === "/v2/upload") return say({ upload_url: "https://files.example/1" }); if (q.method === "POST") { jobs.set("job-1", 0); return say({ id: "job-1", status: "queued" }) }
    if (q.method === "DELETE") { if (change.stuck && seen.filter((x) => x.method === "DELETE").length === 1) return say({ error: "busy" }, 500); jobs.delete("job-1"); return say({ id: "job-1", text: "Deleted by user." }) }
    const n = jobs.get("job-1") + 1; jobs.set("job-1", n); return say({ id: "job-1", status: n < 2 ? "processing" : (change.ends ?? "completed"), text: change.ends ? null : " It started in October. " })
  }); await new Promise((d) => s.listen(0, d)); return { seen, jobs, url: `http://localhost:${s.address().port}`, close: () => s.close() }
}
const WAV = speech.wavOf(new Uint8Array(3200))
test("a WAV file says what it is", () => { const v = new DataView(WAV.buffer); assert.equal(Buffer.from(WAV.subarray(0, 4)).toString(), "RIFF"); assert.equal(v.getUint32(24, true), 16_000); assert.equal(v.getUint16(22, true), 1); assert.equal(v.getUint16(34, true), 16); assert.equal(v.getUint32(40, true), 3200); assert.equal(WAV.length, 3244) })
test("it asks for medical words, and has the recording deleted", async () => {
  const s = await service(); assert.equal(await speech.assemblyAI({ key: "made-up-key", url: s.url }).hear(WAV), "It started in October."); const [up, job] = s.seen
  assert.equal(up.data.length, WAV.length); const asked = JSON.parse(job.data); assert.equal(asked.domain, "medical-v1"); assert.equal(asked.audio_url, "https://files.example/1"); assert.deepEqual(s.seen.at(-1), { method: "DELETE", url: "/v2/transcript/job-1", key: "made-up-key", data: Buffer.alloc(0) }); assert.equal(s.jobs.size, 0); assert.ok(s.seen.every((x) => !x.url.includes("made-up-key")), "the key is never in an address"); s.close()
})
test("it has it deleted when hearing failed too, and tries again when deleting failed", async () => {
  const bad = await service({ ends: "error" }); await assert.rejects(speech.assemblyAI({ key: "made-up-key", url: bad.url }).hear(WAV), /could not hear/); assert.equal(bad.jobs.size, 0); bad.close()
  const stuck = await service({ stuck: true }); assert.equal(await speech.assemblyAI({ key: "made-up-key", url: stuck.url }).hear(WAV), "It started in October.", "the words don't wait for it"); await new Promise((d) => setTimeout(d, 1500)); assert.equal(stuck.jobs.size, 0); stuck.close()
  const shut = await service(); await assert.rejects(speech.assemblyAI({ key: "wrong", url: shut.url }).hear(WAV), (e) => /401/.test(e.message) && !/wrong/.test(e.message)); shut.close()
})
