// Muay Thai Moe online server: test build. /ping checks the Worker and the D1 database.
const ORIGINS = ["https://manmercy.github.io", "http://localhost:8766"];
const cors = req => {
  const o = req.headers.get("Origin");
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Vary": "Origin", "Content-Type": "application/json" };
};
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: { ...cors(req), "Access-Control-Allow-Methods": "GET,POST", "Access-Control-Allow-Headers": "Content-Type" } });
    if (url.pathname === "/ping") {
      let db = false, n = 0;
      try {
        await env.DB.prepare("INSERT INTO ping (t) VALUES (?)").bind(Date.now()).run();
        n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM ping").first()).n;
        db = true;
      } catch (e) { db = String(e.message || e); }
      return new Response(JSON.stringify({ ok: true, game: "muay-thai-moe", db, pings: n, t: Date.now() }), { headers: cors(req) });
    }
    return new Response(JSON.stringify({ ok: false, error: "not found" }), { status: 404, headers: cors(req) });
  },
};
