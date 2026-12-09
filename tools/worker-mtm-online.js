var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// news.json
var news_default = {
  _how: "Announcements shown in the game without a game update. Each item shows once per player, only between 'from' and 'to' (Bangkok time). Leave 'items' empty for none. Links may only point to discord.gg, discord.com or manmercy.github.io.",
  items: [
    {
      id: "yard10-2026-12-08",
      from: "2026-12-08 00:00",
      to: "2026-12-22 23:59",
      th: {
        title: "\u0E25\u0E32\u0E19\u0E2A\u0E2D\u0E19\u0E04\u0E2D\u0E23\u0E4C\u0E2A\u0E2D\u0E31\u0E1B\u0E44\u0E14\u0E49\u0E16\u0E36\u0E07 10 \u0E23\u0E30\u0E14\u0E31\u0E1A\u0E41\u0E25\u0E49\u0E27!",
        body: "\u0E02\u0E2D\u0E1A\u0E04\u0E38\u0E13\u0E1C\u0E39\u0E49\u0E40\u0E25\u0E48\u0E19\u0E17\u0E35\u0E48\u0E2A\u0E48\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2B\u0E47\u0E19\u0E21\u0E32\u0E04\u0E48\u0E30 \u0E15\u0E2D\u0E19\u0E19\u0E35\u0E49\u0E25\u0E32\u0E19\u0E2A\u0E2D\u0E19\u0E2D\u0E31\u0E1B\u0E15\u0E48\u0E2D\u0E44\u0E14\u0E49\u0E2D\u0E35\u0E01 5 \u0E23\u0E30\u0E14\u0E31\u0E1A \u0E23\u0E31\u0E1A\u0E19\u0E31\u0E01\u0E40\u0E23\u0E35\u0E22\u0E19\u0E44\u0E14\u0E49\u0E16\u0E36\u0E07 45 \u0E04\u0E19 (69 \u0E04\u0E19\u0E16\u0E49\u0E32\u0E08\u0E49\u0E32\u0E07\u0E04\u0E23\u0E39\u0E2A\u0E2D\u0E19\u0E40\u0E14\u0E47\u0E01)\n\u0E2A\u0E48\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2B\u0E47\u0E19\u0E21\u0E32\u0E44\u0E14\u0E49\u0E2D\u0E35\u0E01\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E22 \u0E46 \u0E17\u0E35\u0E48\u0E2B\u0E19\u0E49\u0E32\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E19\u0E30\u0E04\u0E30"
      },
      en: {
        title: "The class yard now goes up to level 10!",
        body: "Thank you to the player who sent us feedback. The class yard can now be upgraded 5 more levels and hold up to 45 students (69 if you hire a kids' teacher).\nKeep the feedback coming from the Settings screen!"
      }
    }
  ]
};

// src/index.js
var ORIGINS = ["https://manmercy.github.io", "http://localhost:8766"];
var KEYS = { fight: 20, week: 20, camp: 2 };
var HOF_KINDS = ["local", "district", "province", "belt", "dm", "rgbelt"];
var LB_KEYS = ["fights", "wins", "weeks", "lv", "honors"];
var BAD = /(ควย|เหี้ย|สัส|เย็ด|หี|แตด|fuck|shit|bitch|dick|porn|nazi)/i;
var int = /* @__PURE__ */ __name((v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(+v || 0))), "int");
var nameOk = /* @__PURE__ */ __name((s) => String(s || "").replace(/[<>&"'`\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 16), "nameOk");
var head = /* @__PURE__ */ __name((req, extra) => {
  const o = req.headers.get("Origin");
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Vary": "Origin", "Content-Type": "application/json", ...extra };
}, "head");
var json = /* @__PURE__ */ __name((req, body2, status = 200, extra) => new Response(JSON.stringify(body2), { status, headers: head(req, extra) }), "json");
async function who(req) {
  const ip = req.headers.get("CF-Connecting-IP") || "?";
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mtm:" + ip));
  return [...new Uint8Array(d)].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(who, "who");
async function allow(env, key, per, max) {
  const b = Math.floor(Date.now() / 1e3 / per);
  const r = await env.DB.prepare("INSERT INTO rate (k, b, n) VALUES (?, ?, 1) ON CONFLICT (k, b) DO UPDATE SET n = n + 1 RETURNING n").bind(key, b).first();
  return r.n <= max;
}
__name(allow, "allow");
async function body(req, max) {
  const t = await req.text();
  if (t.length > max) throw 0;
  return JSON.parse(t);
}
__name(body, "body");
var clean = /* @__PURE__ */ __name((s) => String(s || "").replace(/@(everyone|here)/g, "@\u200B$1").replace(/<@[!&]?\d+>/g, "@\u2026").slice(0, 600), "clean");

// Quick Mode board (game v1.91.404+): each player's best run, top 10 + your rank. Stored in KV binding QLB, key "board".
var QLB_GIRLS = ["kati", "mali", "rin", "ploy", "fah", "pailin", "prod_B"];
var QLB_CUT = [["S", 95], ["A", 82], ["B", 70], ["C", 58], ["D", 46], ["E", 34], ["G", 0]];
var QLB_RES = ["champion", "final", "semi", "growth", "missed"];
var qlbGrade = /* @__PURE__ */ __name((sc) => QLB_CUT.find(([, c]) => sc >= c)[0], "qlbGrade");
var qlbSort = /* @__PURE__ */ __name((a, b) => b.sc - a.sc || (a.ms || 9e9) - (b.ms || 9e9) || a.at - b.at, "qlbSort");
async function qlb(req, env, url) {
  if (!env.QLB) return json(req, { ok: false, error: "not set up" }, 503);
  const board = await env.QLB.get("board", "json") || {};
  if (req.method === "GET") {
    const all = Object.entries(board).map(([id, r]) => ({ id, ...r })).sort(qlbSort);
    const out = /* @__PURE__ */ __name((r) => ({ c: r.id.slice(0, 8), name: r.name, p: r.p, g: r.g, sc: r.sc, w: r.w, l: r.l, res: r.res }), "out");
    const me = String(url.searchParams.get("me") || ""), i = /^[a-z0-9]{12,40}$/.test(me) ? all.findIndex((r) => r.id === me) : -1;
    return json(req, { ok: true, n: all.length, top: all.slice(0, 10).map(out), me: i >= 0 ? { ...out(all[i]), rank: i + 1 } : null }, 200, { "Cache-Control": i >= 0 ? "no-store" : "public, max-age=30" });
  }
  if (req.method !== "POST") return json(req, { ok: false, error: "not found" }, 404);
  const b = await body(req, 1e3), ip = await who(req), id = String(b.id || "");
  if (!/^[a-z0-9]{12,40}$/.test(id)) return json(req, { ok: false, error: "bad id" }, 400);
  if (!await allow(env, "qlb:" + ip, 3600, 40)) return json(req, { ok: false, error: "slow down" }, 429);
  if (b.remove) {
    delete board[id];
    await env.QLB.put("board", JSON.stringify(board));
    return json(req, { ok: true, removed: true });
  }
  const name = nameOk(b.name);
  if (!name || BAD.test(name)) return json(req, { ok: false, error: "name" }, 400);
  const sc = int(b.sc, -1, 999), w = int(b.w, 0, 99), l = int(b.l, 0, 99), ms = int(b.ms, 0, 864e5);
  const ok = QLB_GIRLS.includes(b.p) && QLB_RES.includes(b.res) && sc >= 0 && sc <= 110 && w + l <= 30 && b.g === qlbGrade(sc) && !(b.res === "champion" && ms > 0 && ms < 8 * 6e4);
  if (!ok) return json(req, { ok: false, error: "rejected" }, 400);
  const now = Date.now(), prev = board[id], rec = { name, p: b.p, g: b.g, sc, w, l, res: b.res, ms, at: now };
  board[id] = !prev || qlbSort(rec, prev) < 0 ? rec : { ...prev, name };
  const ids = Object.keys(board);
  if (ids.length > 2e3) ids.map((k) => ({ k, ...board[k] })).sort(qlbSort).slice(2e3).forEach((r) => delete board[r.k]);
  await env.QLB.put("board", JSON.stringify(board));
  return json(req, { ok: true });
}
__name(qlb, "qlb");
var index_default = {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname;
    if (req.method === "OPTIONS") return new Response(null, { headers: head(req, { "Access-Control-Allow-Methods": "GET,POST", "Access-Control-Allow-Headers": "Content-Type" }) });
    try {
      if (p === "/ping") {
        await env.DB.prepare("INSERT INTO ping (t) VALUES (?)").bind(Date.now()).run();
        return json(req, { ok: true, game: "muay-thai-moe", db: true, t: Date.now() });
      }
      if (p === "/news" && req.method === "GET") {
        const now = Date.now(), t = /* @__PURE__ */ __name((s) => Date.parse(String(s || "").replace(" ", "T") + (/[zZ]|[+-]\d\d:?\d\d$/.test(s || "") ? "" : "+07:00")), "t");
        const items = (news_default.items || []).filter((i) => i && i.id && (!i.from || t(i.from) <= now) && (!i.to || now <= t(i.to)));
        return json(req, { ok: true, items }, 200, { "Cache-Control": "public, max-age=120" });
      }
      if (p === "/stats" && req.method === "GET") {
        const { results } = await env.DB.prepare("SELECT k, n FROM counters").all();
        const out = {};
        for (const r of results) out[r.k] = r.n;
        return json(req, { ok: true, ...out }, 200, { "Cache-Control": "public, max-age=60" });
      }
      if (p === "/ev" && req.method === "POST") {
        const b = await body(req, 300), id = await who(req);
        if (!await allow(env, "ev:" + id, 3600, 120)) return json(req, { ok: false, error: "slow down" }, 429);
        const st = [];
        for (const k in KEYS) {
          const n = Math.min(KEYS[k], Math.max(0, Math.floor(+b[k] || 0)));
          if (n) st.push(env.DB.prepare("UPDATE counters SET n = n + ? WHERE k = ?").bind(n, k));
        }
        if (st.length) await env.DB.batch(st);
        return json(req, { ok: true });
      }
      if (p === "/hof" && req.method === "GET") {
        const out = {};
        for (const k of HOF_KINDS) {
          const top = (await env.DB.prepare("SELECT camp, name, fighter, wk FROM hof WHERE kind = ? ORDER BY wk, t LIMIT 5").bind(k).all()).results;
          const first = await env.DB.prepare("SELECT camp, name FROM hof WHERE kind = ? ORDER BY t LIMIT 1").bind(k).first();
          const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM hof WHERE kind = ?").bind(k).first()).n;
          out[k] = { n, first: first ? first.camp.slice(0, 8) : null, top: top.map((r) => ({ c: r.camp.slice(0, 8), name: r.name, f: r.fighter, wk: r.wk })) };
        }
        return json(req, { ok: true, hof: out }, 200, { "Cache-Control": "public, max-age=30" });
      }
      if (p === "/hof" && req.method === "POST") {
        const b = await body(req, 3e3), id = await who(req);
        const camp = String(b.camp || "");
        if (!/^[a-z0-9]{12,40}$/.test(camp)) return json(req, { ok: false, error: "bad camp" }, 400);
        if (!await allow(env, "hof:" + id, 3600, 30)) return json(req, { ok: false, error: "slow down" }, 429);
        if (b.remove) {
          await env.DB.prepare("DELETE FROM hof WHERE camp = ?").bind(camp).run();
          return json(req, { ok: true, removed: true });
        }
        const name = nameOk(b.name);
        if (!name) return json(req, { ok: false, error: "name" }, 400);
        const now = Date.now(), st = [env.DB.prepare("UPDATE hof SET name = ? WHERE camp = ?").bind(name, camp)];
        for (const it of (Array.isArray(b.items) ? b.items : []).slice(0, 12)) {
          const wk = Math.floor(+it.wk || 0);
          if (!HOF_KINDS.includes(it.kind) || wk < 1 || wk > 5200) continue;
          st.push(env.DB.prepare("INSERT INTO hof (camp, kind, name, fighter, wk, t) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (camp, kind) DO UPDATE SET wk = MIN(wk, excluded.wk), fighter = CASE WHEN excluded.wk < wk THEN excluded.fighter ELSE fighter END").bind(camp, it.kind, name, nameOk(it.f) || "?", wk, now));
        }
        await env.DB.batch(st);
        return json(req, { ok: true });
      }
      if (p === "/lb" && req.method === "GET") {
        const me = String(url.searchParams.get("me") || "");
        const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM lb WHERE fights > 0").first()).n, out = {};
        for (const k of LB_KEYS) {
          const top = (await env.DB.prepare(`SELECT camp, name, fights, wins, weeks, lv, star, honors FROM lb WHERE ${k} > 0 ORDER BY ${k} DESC, t LIMIT 10`).all()).results;
          out[k] = top.map((r) => ({ c: r.camp.slice(0, 8), name: r.name, f: r.fights, w: r.wins, wk: r.weeks, lv: r.lv, s: r.star, h: r.honors }));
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
        const b = await body(req, 1e3), id = await who(req);
        const camp = String(b.camp || "");
        if (!/^[a-z0-9]{12,40}$/.test(camp)) return json(req, { ok: false, error: "bad camp" }, 400);
        if (!await allow(env, "lb:" + id, 3600, 60)) return json(req, { ok: false, error: "slow down" }, 429);
        if (b.remove) {
          await env.DB.prepare("DELETE FROM lb WHERE camp = ?").bind(camp).run();
          return json(req, { ok: true, removed: true });
        }
        const name = nameOk(b.name);
        if (!name || BAD.test(name)) return json(req, { ok: false, error: "name" }, 400);
        const weeks = int(b.weeks, 0, 5200), fights = int(b.fights, 0, weeks * 5 + 10), wins = int(b.wins, 0, fights);
        const lv = int(b.lv, 0, 99), honors = int(b.honors, 0, Math.max(5, Math.ceil(weeks / 2)));
        const star = BAD.test(String(b.star || "")) ? "?" : nameOk(b.star) || "?";
        await env.DB.prepare("INSERT INTO lb (camp, name, fights, wins, weeks, lv, star, honors, t) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (camp) DO UPDATE SET name = excluded.name, fights = excluded.fights, wins = excluded.wins, weeks = excluded.weeks, lv = excluded.lv, star = excluded.star, honors = excluded.honors").bind(camp, name, fights, wins, weeks, lv, star, honors, Date.now()).run();
        return json(req, { ok: true });
      }
      if (p === "/fb" && req.method === "POST") {
        const b = await body(req, 2e3), id = await who(req);
        const text = clean(b.text).trim();
        if (text.length < 2) return json(req, { ok: false, error: "empty" }, 400);
        if (!await allow(env, "fb:" + id, 600, 3)) return json(req, { ok: false, error: "slow down" }, 429);
        if (!env.DISCORD_BOT || !env.FB_CHANNEL) return json(req, { ok: false, error: "not set up" }, 503);
        const meta = [b.ver && "v" + clean(b.ver).slice(0, 12), b.week && "\u0E2A\u0E31\u0E1B\u0E14\u0E32\u0E2B\u0E4C " + (+b.week || 0), b.lang && clean(b.lang).slice(0, 4), b.dev && clean(b.dev).slice(0, 10)].filter(Boolean).join(" \xB7 ");
        const r = await fetch(`https://discord.com/api/v10/channels/${env.FB_CHANNEL}/messages`, {
          method: "POST",
          headers: { "Authorization": "Bot " + env.DISCORD_BOT, "Content-Type": "application/json" },
          body: JSON.stringify({ embeds: [{ title: "\u{1F4AC} \u0E04\u0E27\u0E32\u0E21\u0E40\u0E2B\u0E47\u0E19\u0E08\u0E32\u0E01\u0E43\u0E19\u0E40\u0E01\u0E21", description: text, color: 14240573, footer: { text: meta + " \xB7 \u0E1C\u0E39\u0E49\u0E40\u0E25\u0E48\u0E19 " + id.slice(0, 6) } }], allowed_mentions: { parse: [] } })
        });
        return json(req, { ok: r.ok }, r.ok ? 200 : 502);
      }
      if (p === "/qlb") return await qlb(req, env, url);
      return json(req, { ok: false, error: "not found" }, 404);
    } catch (e) {
      return json(req, { ok: false, error: "bad request" }, 400);
    }
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
