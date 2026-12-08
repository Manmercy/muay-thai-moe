// Muay Thai Moe online server (v1): all-time counters for the title screen, and in-game feedback posted to a private Discord room.
// The game works without it: every call from the game is fire-and-forget.
const ORIGINS = ["https://manmercy.github.io", "http://localhost:8766"];
const KEYS = { fight: 20, week: 20, camp: 2 }; // most a single report may add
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
      return json(req, { ok: false, error: "not found" }, 404);
    } catch (e) {
      return json(req, { ok: false, error: "bad request" }, 400);
    }
  },
};
