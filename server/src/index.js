// Muay Thai Moe online server (v1): all-time counters for the title screen, in-game feedback and in-game camp cards posted to private Discord rooms.
import NEWS from "../news.json";
// The game works without it: every call from the game is fire-and-forget.
const ORIGINS = ["https://manmercy.github.io", "http://localhost:8766"];
const KEYS = { fight: 20, week: 20, camp: 2 }; // most a single report may add
const HOF_KINDS = ["local", "district", "province", "belt", "dm", "rgbelt"];
// v1.91.375 leaderboard: four simple all-time boards, filled automatically (players can switch it off in the game)
const LB_KEYS = ["fights", "wins", "weeks", "lv", "honors"]; // v1.91.376: the game shows only "fights" for now
const INV_CODE = /^[A-HJ-NP-Z2-9]{6}$/; // no I, O, 0, 1: easy to read out to a friend
// v1.91.500 Quick Mode board (was tools/worker-qlb.js on KV; now in D1 like /lb). The game's own lists and grade cut-offs:
const QLB_GIRLS = ["kati", "mali", "rin", "ploy", "fah", "pailin", "prod_B"];
const QLB_CUT = [["S", 95], ["A", 82], ["B", 70], ["C", 58], ["D", 46], ["E", 34], ["G", 0]];
const QLB_RES = ["champion", "final", "semi", "growth", "missed"];
const qlbGrade = sc => QLB_CUT.find(([, c]) => sc >= c)[0];
const QLB_OUT = r => ({ c: r.id.slice(0, 8), name: r.name, p: r.p, g: r.g, sc: r.sc, w: r.w, l: r.l, res: r.res });
const BAD = /(ควย|เหี้ย|สัส|เย็ด|หี|แตด|fuck|shit|bitch|dick|porn|nazi)/i;
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(+v || 0)));
const nameOk = s => String(s || "").replace(/[<>&"'`\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
const head = (req, extra) => {
  const o = req.headers.get("Origin");
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Vary": "Origin", "Content-Type": "application/json", ...extra };
};
const json = (req, body, status = 200, extra) => new Response(JSON.stringify(body), { status, headers: head(req, extra) });
async function who(req) { // a hash of the address, never the address itself
  const ip = req.headers.get("CF-Connecting-IP") || "?";
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mtm:" + ip));
  return [...new Uint8Array(d)].slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join("");
}
async function allow(env, key, per, max) { // fixed-window limit: max hits per `per` seconds
  const b = Math.floor(Date.now() / 1000 / per);
  const r = await env.DB.prepare("INSERT INTO rate (k, b, n) VALUES (?, ?, 1) ON CONFLICT (k, b) DO UPDATE SET n = n + 1 RETURNING n").bind(key, b).first();
  return r.n <= max;
}
async function body(req, max) { const t = await req.text(); if (t.length > max) throw 0; return JSON.parse(t); }
// width and height from a JPEG's start-of-frame marker
function jpegSize(u) {
  let i = 2;
  while (i + 9 < u.length) {
    if (u[i] !== 0xFF) return null;
    const mk = u[i + 1], len = (u[i + 2] << 8) | u[i + 3];
    if (mk >= 0xC0 && mk <= 0xCF && mk !== 0xC4 && mk !== 0xC8 && mk !== 0xCC) return [(u[i + 7] << 8) | u[i + 8], (u[i + 5] << 8) | u[i + 6]];
    i += 2 + len;
  }
  return null;
}
const clean = s => String(s || "").replace(/@(everyone|here)/g, "@​$1").replace(/<@[!&]?\d+>/g, "@…").slice(0, 600);

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname;
    if (req.method === "OPTIONS") return new Response(null, { headers: head(req, { "Access-Control-Allow-Methods": "GET,POST", "Access-Control-Allow-Headers": "Content-Type" }) });
    try {
      if (p === "/ping") {
        await env.DB.prepare("INSERT INTO ping (t) VALUES (?)").bind(Date.now()).run();
        return json(req, { ok: true, game: "muay-thai-moe", db: true, t: Date.now() });
      }
      if (p === "/news" && req.method === "GET") {
        const now = Date.now(), t = s => Date.parse(String(s || "").replace(" ", "T") + (/[zZ]|[+-]\d\d:?\d\d$/.test(s || "") ? "" : "+07:00"));
        const items = (NEWS.items || []).filter(i => i && i.id && (!i.from || t(i.from) <= now) && (!i.to || now <= t(i.to)));
        return json(req, { ok: true, items }, 200, { "Cache-Control": "public, max-age=120" });
      }
      if (p === "/stats" && req.method === "GET") {
        const { results } = await env.DB.prepare("SELECT k, n FROM counters").all();
        const out = {}; for (const r of results) out[r.k] = r.n;
        return json(req, { ok: true, ...out }, 200, { "Cache-Control": "public, max-age=60" });
      }
      if (p === "/ev" && req.method === "POST") {
        const b = await body(req, 300), id = await who(req);
        if (!(await allow(env, "ev:" + id, 3600, 120))) return json(req, { ok: false, error: "slow down" }, 429);
        const st = [];
        for (const k in KEYS) { const n = Math.min(KEYS[k], Math.max(0, Math.floor(+b[k] || 0))); if (n) st.push(env.DB.prepare("UPDATE counters SET n = n + ? WHERE k = ?").bind(n, k)); }
        if (st.length) await env.DB.batch(st);
        return json(req, { ok: true });
      }
      if (p === "/hof" && req.method === "GET") {
        const out = {};
        for (const k of HOF_KINDS) {
          const top = (await env.DB.prepare("SELECT camp, name, fighter, wk FROM hof WHERE kind = ? ORDER BY wk, t LIMIT 5").bind(k).all()).results;
          const first = await env.DB.prepare("SELECT camp, name FROM hof WHERE kind = ? ORDER BY t LIMIT 1").bind(k).first();
          const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM hof WHERE kind = ?").bind(k).first()).n;
          out[k] = { n, first: first ? first.camp.slice(0, 8) : null, top: top.map(r => ({ c: r.camp.slice(0, 8), name: r.name, f: r.fighter, wk: r.wk })) };
        }
        return json(req, { ok: true, hof: out }, 200, { "Cache-Control": "public, max-age=30" });
      }
      if (p === "/hof" && req.method === "POST") {
        const b = await body(req, 3000), id = await who(req);
        const camp = String(b.camp || "");
        if (!/^[a-z0-9]{12,40}$/.test(camp)) return json(req, { ok: false, error: "bad camp" }, 400);
        if (!(await allow(env, "hof:" + id, 3600, 30))) return json(req, { ok: false, error: "slow down" }, 429);
        if (b.remove) { await env.DB.prepare("DELETE FROM hof WHERE camp = ?").bind(camp).run(); return json(req, { ok: true, removed: true }); }
        const name = nameOk(b.name); if (!name) return json(req, { ok: false, error: "name" }, 400);
        const now = Date.now(), st = [env.DB.prepare("UPDATE hof SET name = ? WHERE camp = ?").bind(name, camp)];
        for (const it of (Array.isArray(b.items) ? b.items : []).slice(0, 12)) {
          const wk = Math.floor(+it.wk || 0);
          if (!HOF_KINDS.includes(it.kind) || wk < 1 || wk > 5200) continue;
          st.push(env.DB.prepare("INSERT INTO hof (camp, kind, name, fighter, wk, t) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (camp, kind) DO UPDATE SET wk = MIN(wk, excluded.wk), fighter = CASE WHEN excluded.wk < wk THEN excluded.fighter ELSE fighter END")
            .bind(camp, it.kind, name, nameOk(it.f) || "?", wk, now));
        }
        await env.DB.batch(st);
        return json(req, { ok: true });
      }
      if (p === "/lb" && req.method === "GET") {
        const me = String(url.searchParams.get("me") || "");
        const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM lb WHERE fights > 0").first()).n, out = {};
        for (const k of LB_KEYS) {
          const top = (await env.DB.prepare(`SELECT camp, name, fights, wins, weeks, lv, star, honors FROM lb WHERE ${k} > 0 ORDER BY ${k} DESC, t LIMIT 10`).all()).results;
          out[k] = top.map(r => ({ c: r.camp.slice(0, 8), name: r.name, f: r.fights, w: r.wins, wk: r.weeks, lv: r.lv, s: r.star, h: r.honors }));
        }
        let mine = null;
        if (/^[a-z0-9]{12,40}$/.test(me)) {
          const r = await env.DB.prepare("SELECT * FROM lb WHERE camp = ?").bind(me).first();
          if (r) {
            mine = { c: r.camp.slice(0, 8), name: r.name, f: r.fights, w: r.wins, wk: r.weeks, lv: r.lv, s: r.star, h: r.honors, rank: {} };
            for (const k of LB_KEYS) mine.rank[k] = r[k] > 0 ? 1 + (await env.DB.prepare(`SELECT COUNT(*) AS n FROM lb WHERE ${k} > ? OR (${k} = ? AND t < ?)`).bind(r[k], r[k], r.t).first()).n : 0;
          }
        }
        return json(req, { ok: true, n, lb: out, me: mine }, 200, { "Cache-Control": me ? "no-store" : "public, max-age=30" });
      }
      if (p === "/lb" && req.method === "POST") {
        const b = await body(req, 1000), id = await who(req);
        const camp = String(b.camp || "");
        if (!/^[a-z0-9]{12,40}$/.test(camp)) return json(req, { ok: false, error: "bad camp" }, 400);
        if (!(await allow(env, "lb:" + id, 3600, 60))) return json(req, { ok: false, error: "slow down" }, 429);
        if (b.remove) { await env.DB.prepare("DELETE FROM lb WHERE camp = ?").bind(camp).run(); return json(req, { ok: true, removed: true }); }
        const name = nameOk(b.name); if (!name || BAD.test(name)) return json(req, { ok: false, error: "name" }, 400);
        // keep the numbers believable: a camp can't have more wins than fights, or more fights than its weeks allow
        const weeks = int(b.weeks, 0, 5200), fights = int(b.fights, 0, weeks * 5 + 10), wins = int(b.wins, 0, fights);
        const lv = int(b.lv, 0, 99), honors = int(b.honors, 0, Math.max(5, Math.ceil(weeks / 2)));
        const star = BAD.test(String(b.star || "")) ? "?" : (nameOk(b.star) || "?");
        await env.DB.prepare("INSERT INTO lb (camp, name, fights, wins, weeks, lv, star, honors, t) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (camp) DO UPDATE SET name = excluded.name, fights = excluded.fights, wins = excluded.wins, weeks = excluded.weeks, lv = excluded.lv, star = excluded.star, honors = excluded.honors")
          .bind(camp, name, fights, wins, weeks, lv, star, honors, Date.now()).run();
        return json(req, { ok: true });
      }
      if (p === "/qlb" && req.method === "GET") {
        const me = String(url.searchParams.get("me") || "");
        const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM qlb").first()).n;
        const top = (await env.DB.prepare("SELECT * FROM qlb ORDER BY sc DESC, mk, at LIMIT 10").all()).results.map(QLB_OUT);
        let mine = null;
        if (/^[a-z0-9]{12,40}$/.test(me)) {
          const r = await env.DB.prepare("SELECT * FROM qlb WHERE id = ?").bind(me).first();
          if (r) mine = { ...QLB_OUT(r), rank: 1 + (await env.DB.prepare("SELECT COUNT(*) AS n FROM qlb WHERE sc > ? OR (sc = ? AND (mk < ? OR (mk = ? AND at < ?)))").bind(r.sc, r.sc, r.mk, r.mk, r.at).first()).n };
        }
        return json(req, { ok: true, n, top, me: mine }, 200, { "Cache-Control": me ? "no-store" : "public, max-age=30" });
      }
      if (p === "/qlb" && req.method === "POST") {
        const b = await body(req, 1000), who_ = await who(req), id = String(b.id || "");
        if (!/^[a-z0-9]{12,40}$/.test(id)) return json(req, { ok: false, error: "id" }, 400);
        if (!(await allow(env, "qlb:" + who_, 3600, 60))) return json(req, { ok: false, error: "slow down" }, 429);
        if (b.remove) { await env.DB.prepare("DELETE FROM qlb WHERE id = ?").bind(id).run(); return json(req, { ok: true, removed: true }); }
        const name = nameOk(b.name); if (!name || BAD.test(name)) return json(req, { ok: false, error: "name" }, 400);
        const sc = Math.round(+b.sc), w = Math.round(+b.w), l = Math.round(+b.l), ms = Math.max(0, Math.round(+b.ms || 0));
        const ok = QLB_GIRLS.includes(b.p) && QLB_RES.includes(b.res) && sc >= 0 && sc <= 110 && w >= 0 && l >= 0 && w + l <= 30
          && b.g === qlbGrade(sc) && !(b.res === "champion" && ms > 0 && ms < 8 * 60000);
        if (!ok) return json(req, { ok: false, error: "rejected" }, 400);
        const now = Date.now(), mk = ms > 0 ? ms : 2e9;
        const prev = await env.DB.prepare("SELECT sc, mk FROM qlb WHERE id = ?").bind(id).first();
        if (!prev || sc > prev.sc || (sc === prev.sc && mk < prev.mk)) // keep only the better run
          await env.DB.prepare("INSERT INTO qlb (id, name, p, g, sc, w, l, res, ms, mk, at, t) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name, p = excluded.p, g = excluded.g, sc = excluded.sc, w = excluded.w, l = excluded.l, res = excluded.res, ms = excluded.ms, mk = excluded.mk, at = excluded.at, t = excluded.t")
            .bind(id, name, b.p, b.g, sc, w, l, b.res, ms, mk, now, now).run();
        else await env.DB.prepare("UPDATE qlb SET name = ?, t = ? WHERE id = ?").bind(name, now, id).run(); // a rename still counts
        return json(req, { ok: true });
      }
      // v1.91.468 invite a friend: codes are 6 letters/digits; a new camp can be counted once, for one code, and only "ok" after 4 weeks of play
      if (p === "/inv" && req.method === "GET") {
        const code = String(url.searchParams.get("code") || "").toUpperCase();
        if (!INV_CODE.test(code)) return json(req, { ok: false, error: "bad code" }, 400);
        const r = await env.DB.prepare("SELECT COUNT(*) AS p, COALESCE(SUM(ok), 0) AS n FROM inv WHERE code = ?").bind(code).first();
        return json(req, { ok: true, p: r.p | 0, n: r.n | 0 }, 200, { "Cache-Control": "no-store" });
      }
      if (p === "/inv" && req.method === "POST") {
        const b = await body(req, 300), id = await who(req);
        const code = String(b.code || "").toUpperCase(), camp = String(b.camp || "");
        if (!INV_CODE.test(code) || !/^[a-z0-9]{12,40}$/.test(camp)) return json(req, { ok: false, error: "bad" }, 400);
        if (b.own && String(b.own).toUpperCase() === code) return json(req, { ok: false, error: "own code" }, 400);
        if (b.done) { // the friend's camp reached week 4
          if (!(await allow(env, "invok:" + id, 3600, 20))) return json(req, { ok: false, error: "slow down" }, 429);
          await env.DB.prepare("UPDATE inv SET ok = 1 WHERE camp = ? AND code = ?").bind(camp, code).run();
          return json(req, { ok: true });
        }
        if (!(await allow(env, "inv:" + id, 3600, 6))) return json(req, { ok: false, error: "slow down" }, 429);
        await env.DB.prepare("INSERT OR IGNORE INTO inv (camp, code, ok, t) VALUES (?, ?, 0, ?)").bind(camp, code, Date.now()).run();
        return json(req, { ok: true });
      }
      if (p === "/fb" && req.method === "POST") {
        const b = await body(req, 2000), id = await who(req);
        const text = clean(b.text).trim();
        if (text.length < 2) return json(req, { ok: false, error: "empty" }, 400);
        if (!(await allow(env, "fb:" + id, 600, 3))) return json(req, { ok: false, error: "slow down" }, 429);
        if (!env.DISCORD_BOT || !env.FB_CHANNEL) return json(req, { ok: false, error: "not set up" }, 503);
        const meta = [b.ver && "v" + clean(b.ver).slice(0, 12), b.week && "สัปดาห์ " + (+b.week || 0), b.lang && clean(b.lang).slice(0, 4), b.dev && clean(b.dev).slice(0, 10)].filter(Boolean).join(" · ");
        const r = await fetch(`https://discord.com/api/v10/channels/${env.FB_CHANNEL}/messages`, {
          method: "POST", headers: { "Authorization": "Bot " + env.DISCORD_BOT, "Content-Type": "application/json" },
          body: JSON.stringify({ embeds: [{ title: "💬 ความเห็นจากในเกม", description: text, color: 0xD94B3D, footer: { text: meta + " · ผู้เล่น " + id.slice(0, 6) } }], allowed_mentions: { parse: [] } }),
        });
        return json(req, { ok: r.ok }, r.ok ? 200 : 502);
      }
      /* v1.91.469 (Man, 15 Dec: "send the camp card from the game, private — some players are shy"):
         the camp card goes to a staff-only Discord room, never a public one. One entry per camp (a new card replaces the old one),
         at most once every 6 hours per camp and 4 a day per address. The picture must be the game's 1080×1350 JPEG. */
      if (p === "/show" && req.method === "POST") {
        const b = await body(req, 1400000), id = await who(req);
        const camp = String(b.camp || "");
        if (!/^[a-z0-9]{20}$/.test(camp)) return json(req, { ok: false, error: "camp" }, 400);
        const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.img || ""));
        if (!m) return json(req, { ok: false, error: "image" }, 400);
        const bin = Uint8Array.from(atob(m[1]), c => c.charCodeAt(0));
        if (bin.length < 20000 || bin.length > 1000000 || bin[0] !== 0xFF || bin[1] !== 0xD8) return json(req, { ok: false, error: "image" }, 400);
        const dim = jpegSize(bin);
        if (!dim || dim[0] !== 1080 || dim[1] !== 1350) return json(req, { ok: false, error: "image size" }, 400);
        if (!(await allow(env, "show:" + id, 86400, 4))) return json(req, { ok: false, error: "slow down" }, 429);
        if (!(await allow(env, "showc:" + camp, 21600, 1))) return json(req, { ok: false, error: "slow down" }, 429);
        if (!env.DISCORD_BOT || !env.SHOW_CHANNEL) return json(req, { ok: false, error: "not set up" }, 503);
        const name = BAD.test(String(b.name || "")) ? "?" : (nameOk(b.name) || "?");
        const prev = await env.DB.prepare("SELECT n FROM xshow WHERE camp = ?").bind(camp).first();
        const n = (prev ? prev.n : 0) + 1;
        const meta = ["ค่าย " + camp, b.week && "สัปดาห์ " + int(b.week, 0, 99999), b.ver && "v" + clean(b.ver).slice(0, 12), b.lang && clean(b.lang).slice(0, 4), "ผู้เล่น " + id.slice(0, 6)].filter(Boolean).join(" · ");
        const fd = new FormData();
        fd.append("payload_json", JSON.stringify({
          embeds: [{ title: "📸 อวดค่ายจากในเกม (ส่วนตัว)" + (n > 1 ? " · ส่งใหม่ครั้งที่ " + n : ""), description: "ผู้จัดการ **" + name + "**", color: 0xC8283C, image: { url: "attachment://camp.jpg" }, footer: { text: meta } }],
          allowed_mentions: { parse: [] },
        }));
        fd.append("files[0]", new Blob([bin], { type: "image/jpeg" }), "camp.jpg");
        const r = await fetch(`https://discord.com/api/v10/channels/${env.SHOW_CHANNEL}/messages`, { method: "POST", headers: { "Authorization": "Bot " + env.DISCORD_BOT }, body: fd });
        if (!r.ok) return json(req, { ok: false, error: "discord" }, 502);
        await env.DB.prepare("INSERT INTO xshow (camp, name, n, t) VALUES (?, ?, 1, ?) ON CONFLICT (camp) DO UPDATE SET name = excluded.name, n = n + 1, t = excluded.t").bind(camp, name, Date.now()).run();
        return json(req, { ok: true, n });
      }
      return json(req, { ok: false, error: "not found" }, 404);
    } catch (e) {
      return json(req, { ok: false, error: "bad request" }, 400);
    }
  },
};
