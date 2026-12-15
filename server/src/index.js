import { DurableObject } from "cloudflare:workers";

const MODES = new Set(["endless", "survival"]);
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...CORS },
  });
}

function cleanName(value) {
  return String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
}

function intIn(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const i = Math.round(n);
  return i >= min && i <= max ? i : null;
}

function parseSubmission(body) {
  if (!body || typeof body !== "object") return { error: "Invalid body." };
  const mode = body.mode;
  if (!MODES.has(mode)) return { error: "Leaderboard is only for Endless and Survival." };
  const name = cleanName(body.name);
  if (!name) return { error: "Enter a player name." };
  const wpm = intIn(body.wpm, 0, 400);
  const accuracy = intIn(body.accuracy, 0, 100);
  if (wpm == null || accuracy == null) return { error: "Invalid stats." };
  let score, wave = 0, enemies = 0, bosses = 0;
  if (mode === "endless") {
    score = intIn(body.score, 1, 10_000_000);
    wave = intIn(body.wave ?? 1, 1, 100_000);
    enemies = intIn(body.enemies ?? 0, 0, 1_000_000);
    bosses = intIn(body.bosses ?? 0, 0, 100_000);
    if ([score, wave, enemies, bosses].some((v) => v == null)) return { error: "Invalid Endless score." };
  } else {
    // Survival is ranked by enemies defeated; bosses and speed break ties.
    enemies = intIn(body.enemies, 1, 1_000_000);
    bosses = intIn(body.bosses ?? 0, 0, 100_000);
    if (enemies == null || bosses == null || bosses > enemies) return { error: "Invalid Survival run." };
    score = enemies;
  }
  return { mode, name, nameKey: name.toLowerCase(), score, wave, enemies, bosses, wpm, accuracy };
}

function betterThan(a, b) {
  return a.score > b.score || (a.score === b.score && (a.bosses > b.bosses || (a.bosses === b.bosses && a.wpm > b.wpm)));
}

export class Leaderboard extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS scores (
      mode TEXT NOT NULL,
      name TEXT NOT NULL,
      name_key TEXT NOT NULL,
      score INTEGER NOT NULL,
      wave INTEGER NOT NULL DEFAULT 0,
      enemies INTEGER NOT NULL DEFAULT 0,
      bosses INTEGER NOT NULL DEFAULT 0,
      wpm INTEGER NOT NULL DEFAULT 0,
      accuracy INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (mode, name_key)
    )`);
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "GET") {
      const mode = url.searchParams.get("mode") || "endless";
      if (!MODES.has(mode)) return json({ error: "Unknown leaderboard." }, 400);
      const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "50", 10) || 50));
      const rows = [...this.sql.exec(
        `SELECT name, score, wave, enemies, bosses, wpm, accuracy, updated_at FROM scores
         WHERE mode = ? ORDER BY score DESC, bosses DESC, wpm DESC, updated_at ASC, name_key ASC LIMIT ?`,
        mode, limit
      )];
      return json({
        mode,
        scores: rows.map((r, i) => ({
          rank: i + 1, name: r.name, score: r.score, wave: r.wave, enemies: r.enemies,
          bosses: r.bosses, wpm: r.wpm, accuracy: r.accuracy, date: r.updated_at,
        })),
      });
    }

    if (request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
      const s = parseSubmission(body);
      if (s.error) return json({ error: s.error }, 400);

      const now = new Date().toISOString();
      const existing = [...this.sql.exec(
        `SELECT score, wave, enemies, bosses, wpm, accuracy FROM scores WHERE mode = ? AND name_key = ?`,
        s.mode, s.nameKey
      )][0];
      let improved = false;
      let best = s;

      if (!existing) {
        this.sql.exec(
          `INSERT INTO scores (mode, name, name_key, score, wave, enemies, bosses, wpm, accuracy, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          s.mode, s.name, s.nameKey, s.score, s.wave, s.enemies, s.bosses, s.wpm, s.accuracy, now
        );
        improved = true;
      } else if (betterThan(s, existing)) {
        this.sql.exec(
          `UPDATE scores SET name = ?, score = ?, wave = ?, enemies = ?, bosses = ?, wpm = ?, accuracy = ?, updated_at = ?
           WHERE mode = ? AND name_key = ?`,
          s.name, s.score, s.wave, s.enemies, s.bosses, s.wpm, s.accuracy, now, s.mode, s.nameKey
        );
        improved = true;
      } else {
        best = existing;
      }

      // shortcut: no rate limit or anti-cheat beyond range checks; add Turnstile/rate limiting if the board gets abused.
      const rankRow = [...this.sql.exec(
        `SELECT COUNT(*) + 1 AS rank FROM scores WHERE mode = ? AND
         (score > ? OR (score = ? AND (bosses > ? OR (bosses = ? AND wpm > ?))))`,
        s.mode, best.score, best.score, best.bosses, best.bosses, best.wpm
      )][0];

      return json({
        ok: true,
        improved,
        rank: rankRow.rank,
        personalBest: { score: best.score, enemies: best.enemies, bosses: best.bosses, wpm: best.wpm, accuracy: best.accuracy },
      });
    }

    return json({ error: "Method not allowed." }, 405);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === "/scores") {
      const stub = env.LEADERBOARD.get(env.LEADERBOARD.idFromName("global"));
      return stub.fetch(request);
    }
    return json({ ok: true, service: "typefight-leaderboard", endpoints: ["GET /scores?mode=endless|survival", "POST /scores"] });
  },
};
