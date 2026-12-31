// Static regression checks for TypeFight. Run with: node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const exists = f => fs.existsSync(path.join(ROOT, f));
const html = read("index.html");

function sliceBetween(text, start, end) {
  const a = text.indexOf(start);
  assert.ok(a >= 0, "missing marker: " + start);
  const b = text.indexOf(end, a + start.length);
  assert.ok(b > a, "missing end marker: " + end);
  return text.slice(a, b);
}
const asciiTypeable = s => /^[\x20-\x7E]+$/.test(s) && !/\s{2,}/.test(s) && s === s.trim();

test("inline scripts and companion files parse", () => {
  const tags = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.ok(tags.length >= 4, "expected inline scripts");
  let jsCount = 0;
  for (const [, attrs, code] of tags) {
    if (/\bsrc=/.test(attrs)) continue;
    const type = (attrs.match(/\btype=["']([^"']+)["']/) || [])[1];
    if (type && !/javascript/i.test(type)) {
      if (/ld\+json/i.test(type)) assert.doesNotThrow(() => JSON.parse(code), "invalid JSON-LD");
      continue;
    }
    jsCount++;
    assert.doesNotThrow(() => new vm.Script(code));
  }
  assert.ok(jsCount >= 3, "expected inline JS blocks");
  assert.ok(tags.some(([, , code]) => code.includes("function renderScreen")), "main script not found");
  for (const f of ["lastorbit.js", "storyfx.js", "sw.js"]) assert.doesNotThrow(() => new vm.Script(read(f)), f);
});

test("fonts are self-hosted, no external runtime assets", () => {
  assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(html), "Google Fonts reference remains");
  assert.ok(html.includes("fonts/fonts.css"), "fonts.css not linked");
  assert.ok(!/<(?:script|img)\b[^>]*\bsrc=["']https?:/i.test(html), "external script/image referenced");
  assert.ok(!/<link\b(?![^>]*rel=["']canonical["'])[^>]*\bhref=["']https?:/i.test(html), "external stylesheet/icon/manifest referenced");
  const css = read("fonts/fonts.css");
  const urls = [...css.matchAll(/url\((["']?)([^)"']+)\1\)/g)].map(m => m[2]);
  assert.ok(urls.length >= 4, "fonts.css should reference local font files");
  for (const u of urls) assert.ok(exists(path.join("fonts", u)), "missing font file: " + u);
  assert.ok(exists("fonts/OFL.txt"), "font license missing");
});

test("web app manifest and icons are valid", () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.start_url);
  assert.ok(/^[\x20-\x7E]+$/.test(manifest.name), "manifest name should be plain ASCII");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3);
  for (const icon of manifest.icons) {
    const p = icon.src.replace(/^\//, "");
    assert.ok(exists(p), "missing icon: " + p);
    if (p.endsWith(".png")) {
      const buf = fs.readFileSync(path.join(ROOT, p));
      assert.deepEqual([...buf.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47], "not a PNG: " + p);
    }
  }
});

test("service worker precaches existing files and is registered", () => {
  const sw = read("sw.js");
  const core = [...sliceBetween(sw, "const CORE = [", "];").matchAll(/"([^"]+)"/g)].map(m => m[1]);
  assert.ok(core.includes("./index.html") && core.includes("./lastorbit.js") && core.includes("./storyfx.js") && core.includes("./fonts/fonts.css"));
  for (const entry of core) {
    const p = entry === "./" ? "index.html" : entry.replace(/^\.\//, "");
    assert.ok(exists(p), "CORE entry missing on disk: " + entry);
  }
  assert.match(html, /serviceWorker\.register\(['"]sw\.js['"]\)/);
});

test("backup and reset are wired in the right order with typed confirmation", () => {
  const settings = sliceBetween(html, "function renderSettings(){", "function renderFight(");
  for (const id of ["backupExport", "backupImport", "backupStatus", "resetConfirm", "resetBtn"]) {
    assert.ok(settings.includes("id='" + id + "'"), "settings missing #" + id);
  }
  assert.ok(settings.indexOf("id='backupExport'") < settings.indexOf("id='resetConfirm'"), "backup must appear before reset");
  assert.ok(settings.lastIndexOf("id='resetBtn'") < settings.indexOf("</section>\";", settings.lastIndexOf("id='resetBtn'")) + 40);
  assert.match(settings, /resetBtn\.disabled = resetInput\.value\.trim\(\) !== "I confirm to reset"/);
  assert.match(html, /app:"TypeFight"/);
  assert.match(html, /function exportBackup\(\)/);
  assert.match(html, /function importBackup\(/);
  const resetAt = html.indexOf("function resetAllData(){");
  assert.ok(resetAt > 0, "resetAllData missing");
  assert.match(html.slice(resetAt, resetAt + 1200), /localStorage/, "reset should clear storage");
});

test("vocabulary pools are balanced, unique, and typeable", () => {
  const code = sliceBetween(html, "const POOLS = {", "const WORD_BANK = [");
  const POOLS = new Function(code + "; return POOLS;")();
  const all = new Set();
  let total = 0;
  for (const tier of ["basic", "medium", "advanced"]) {
    const groups = POOLS[tier];
    assert.ok(Array.isArray(groups) && groups.length >= 7, "groups missing for " + tier);
    let tierCount = 0;
    for (const group of groups) {
      assert.ok(Array.isArray(group) && group.length >= 6, "group too small in " + tier);
      for (const s of group) {
        assert.ok(typeof s === "string" && s.length >= 8, "bad sentence: " + s);
        assert.ok(asciiTypeable(s), "not plain typeable text: " + s);
        assert.ok(!all.has(s), "duplicate sentence: " + s);
        all.add(s);
        tierCount++;
      }
    }
    assert.ok(tierCount >= 70, "tier too small: " + tier + " = " + tierCount);
    total += tierCount;
  }
  assert.ok(total >= 220, "vocabulary pool shrank: " + total);
});

test("speed test passage bank is large and unique", () => {
  let gp = sliceBetween(html, "function genSpeedPassage(targetWords){", "\n/* ---------------- CHARACTER IDENTITIES");
  gp = gp.replace("let bag=shuffled(sentences);", "return sentences;");
  const gen = new Function("shuffled", "typeableText", gp + "; return genSpeedPassage;")(a => a.slice(), x => x);
  const list = gen(0);
  assert.ok(Array.isArray(list) && list.length >= 210, "passage bank too small: " + list.length);
  const seen = new Set();
  for (const s of list) {
    assert.ok(asciiTypeable(s), "not plain typeable text: " + s);
    assert.ok(s.length > 25, "sentence too short: " + s);
    assert.ok(!seen.has(s), "duplicate passage sentence: " + s);
    seen.add(s);
  }
});

test("endless word bank stays unique lowercase and large", () => {
  const code = sliceBetween(html, "const ENDLESS_WORDS = [", "const ENDLESS_ENEMY_TYPES = [");
  const words = new Function(code + "; return ENDLESS_WORDS;")();
  assert.ok(words.length >= 650, "endless words shrank: " + words.length);
  assert.equal(new Set(words).size, words.length, "duplicate endless words");
  for (const w of words) assert.match(w, /^[a-z]+$/, "bad endless word: " + w);
});

test("Last Orbit word pools match their word lengths", () => {
  const lo = read("lastorbit.js");
  const body = sliceBetween(lo, "const W={", "};\n");
  const W = new Function("return {" + body.replace(/^const W=\{/, "").replace(/\};?$/, "") + "};")();
  let total = 0;
  const seen = new Set();
  for (const key of Object.keys(W)) {
    const words = W[key].trim().split(/\s+/);
    assert.ok(words.length >= 20, "pool too small for key " + key);
    for (const w of words) {
      assert.match(w, /^[a-z]+$/, "bad Last Orbit word: " + w);
      assert.ok(!seen.has(w), "duplicate Last Orbit word: " + w);
      seen.add(w);
    }
    total += words.length;
  }
  assert.ok(total >= 300, "Last Orbit word pool too small: " + total);
});

test("lessons data is complete, unique, and typeable", () => {
  const code = sliceBetween(html, "/* LESSONS_DATA_START */", "/* LESSONS_DATA_END */");
  const { LESSONS, LESSON_COURSES } = new Function(code + "; return {LESSONS, LESSON_COURSES};")();
  assert.ok(LESSONS.length >= 10, "expected at least 10 lessons");
  assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length, "duplicate lesson id");
  const courseIds = new Set(LESSON_COURSES.map(c => c.id));
  for (const c of LESSON_COURSES) assert.ok(LESSONS.some(l => l.course === c.id), "empty course: " + c.id);
  const lines = new Set();
  for (const l of LESSONS) {
    assert.ok(courseIds.has(l.course), "unknown course: " + l.course);
    assert.ok(typeof l.title === "string" && l.title.length > 2);
    assert.ok(typeof l.focus === "string" && l.focus.length > 1);
    assert.ok(Array.isArray(l.lines) && l.lines.length >= 6 && l.lines.length <= 8, "lesson line count: " + l.id);
    for (const line of l.lines) {
      assert.ok(asciiTypeable(line), "lesson line not typeable: " + line);
      assert.ok(!lines.has(line), "duplicate lesson line: " + line);
      lines.add(line);
    }
  }
});

test("key stats track letters only and feed weak-key drills", () => {
  const ks = sliceBetween(html, "function recordKeyStat(k, ok){", "function addProfileActivity(");
  const weak = sliceBetween(html, "function buildWeakKeyLesson(){", "let lessonState = null;");
  const profile = { keyStats: {} };
  const { recordKeyStat, weakestKeys, buildWeakKeyLesson } = new Function("profile", ks + weak + "; return {recordKeyStat, weakestKeys, buildWeakKeyLesson};")(profile);
  recordKeyStat("A", true); recordKeyStat("a", false); recordKeyStat("1", true); recordKeyStat("!", false); recordKeyStat("", true); recordKeyStat("ab", true);
  assert.deepEqual(Object.keys(profile.keyStats), ["a"]);
  assert.deepEqual(profile.keyStats.a, { ok: 1, bad: 1 });
  assert.equal(weakestKeys(8).length, 0, "keys need at least minAttempts samples");
  for (let i = 0; i < 10; i++) { recordKeyStat("s", true); recordKeyStat("k", i < 4); recordKeyStat("l", i < 9); }
  const weakList = weakestKeys(8);
  assert.deepEqual(weakList.map(w => w.k), ["k", "l", "s"]);
  assert.equal(weakList[0].acc, 40);
  assert.deepEqual(weakestKeys(1).map(w => w.k), ["k", "a", "l", "s"]);
  const drill = buildWeakKeyLesson();
  assert.equal(drill.id, "weak-keys");
  assert.ok(drill.lines.length >= 3 && drill.lines.length % 3 === 0, "drill line count: " + drill.lines.length);
  for (const line of drill.lines) assert.ok(asciiTypeable(line), "drill line not typeable: " + line);
  const empty = new Function("profile", ks + weak + "; return buildWeakKeyLesson;")({ keyStats: {} });
  assert.equal(empty(), null, "no drill should be offered without data");
});

test("lessons, lessons button, heatmap, and guide facts are present", () => {
  assert.match(html, /if\(state\.screen === "lessons"\) return renderLessons\(\);/);
  assert.match(html, /if\(state\.screen === "lesson"\) return renderLesson\(\);/);
  assert.match(html, /id='lessonsBtn'/);
  assert.match(html, /id='weakKeysBtn'/);
  assert.match(html, /<h3>Key accuracy<\/h3>/);
  assert.match(html, /<li><b>43<\/b><span>Achievements to earn<\/span><\/li>/);
  assert.match(html, /<li><b>18<\/b><span>Playable fighters to unlock<\/span><\/li>/);
  assert.match(html, /<li><b>6<\/b><span>Ways to play: four game modes, Lessons and a Speed Test<\/span><\/li>/);
  assert.match(html, /function recordKeyStat\(ch, true\)|recordKeyStat\(ch, ?true\)/);
  assert.match(html, /mode:"Lesson"/);
});

test("vercel.json keeps a strict CSP and no-cache HTML/service worker", () => {
  const conf = JSON.parse(read("vercel.json"));
  const headers = conf.headers.flatMap(h => h.headers.map(x => ({ source: h.source, ...x })));
  const csp = headers.find(h => h.key === "Content-Security-Policy");
  assert.ok(csp, "CSP header missing");
  for (const part of ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "font-src 'self'", "worker-src 'self'", "frame-ancestors 'none'"]) {
    assert.ok(csp.value.includes(part), "CSP missing: " + part);
  }
  assert.ok(headers.some(h => h.key === "Cache-Control" && h.value.includes("must-revalidate") && h.source === "/sw.js"));
  assert.ok(headers.some(h => h.key === "Cache-Control" && h.value.includes("immutable") && h.source.includes("fonts")));
});
