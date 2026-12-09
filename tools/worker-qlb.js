// Quick Mode online board — an endpoint to add to the existing mtm-online Cloudflare Worker (v1.91.404).
//
// How to add it
// 1. In Cloudflare: Workers & Pages → KV → create a namespace (e.g. "mtm-qlb").
// 2. In the mtm-online worker → Settings → Bindings → add a KV binding named QLB pointing at that namespace.
// 3. Paste this file's handleQlb() into the worker and route to it from fetch():
//      if (url.pathname === "/qlb") return handleQlb(request, env);
// 4. Deploy. The game calls GET /qlb?me=<id> and POST /qlb (text/plain JSON).
//
// What it stores: one entry per player id (their best run only) — display name, girl, grade, score, wins, losses,
// result, minutes. Kept in one KV key ("board"), at most 2000 players. Top 10 + the caller's rank are returned.
// Checks (stats live on the player's device, so these keep honest boards honest, not a guarantee):
//   - score 0–110, wins+losses ≤ 30, grade and girl from the known lists, name ≤ 16 characters, no < >
//   - a champion run must take at least 8 minutes of play
//   - one post per id every 20 seconds
//   - the score must match the grade (the game's own grade cut-offs)

const QLB_GIRLS = ["kati", "mali", "rin", "ploy", "fah", "pailin", "prod_B"];
const QLB_CUT = [["S", 95], ["A", 82], ["B", 70], ["C", 58], ["D", 46], ["E", 34], ["G", 0]];
const QLB_RES = ["champion", "final", "semi", "growth", "missed"];
const QLB_CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const qlbJson = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", ...QLB_CORS } });
const qlbGrade = sc => QLB_CUT.find(([, c]) => sc >= c)[0];
const qlbSort = (a, b) => b.sc - a.sc || (a.ms || 9e9) - (b.ms || 9e9) || a.at - b.at;

async function handleQlb(request, env) {
  if (request.method === "OPTIONS") return new Response(null, { headers: QLB_CORS });
  const url = new URL(request.url);
  let board = (await env.QLB.get("board", "json")) || {};

  if (request.method === "GET") {
    const all = Object.entries(board).map(([id, r]) => ({ id, ...r })).sort(qlbSort);
    const out = r => ({ c: r.id.slice(0, 8), name: r.name, p: r.p, g: r.g, sc: r.sc, w: r.w, l: r.l, res: r.res });
    const meId = (url.searchParams.get("me") || "").slice(0, 32);
    const i = meId ? all.findIndex(r => r.id === meId) : -1;
    return qlbJson({ ok: true, n: all.length, top: all.slice(0, 10).map(out), me: i >= 0 ? { ...out(all[i]), rank: i + 1 } : null });
  }

  if (request.method !== "POST") return qlbJson({ ok: false }, 405);
  let b;
  try { b = JSON.parse(await request.text()); } catch (e) { return qlbJson({ ok: false, err: "json" }, 400); }
  const id = String(b.id || "");
  if (!/^[a-z0-9]{12,32}$/.test(id)) return qlbJson({ ok: false, err: "id" }, 400);

  if (b.remove) { delete board[id]; await env.QLB.put("board", JSON.stringify(board)); return qlbJson({ ok: true }); }

  const now = Date.now(), prev = board[id];
  if (prev && now - (prev.t || 0) < 20000) return qlbJson({ ok: false, err: "slow down" }, 429);
  const name = String(b.name || "").replace(/[<>]/g, "").trim().slice(0, 16);
  const sc = Math.round(Number(b.sc)), w = Math.round(Number(b.w)), l = Math.round(Number(b.l)), ms = Math.round(Number(b.ms) || 0);
  const ok = name && QLB_GIRLS.includes(b.p) && QLB_RES.includes(b.res) && sc >= 0 && sc <= 110 && w >= 0 && l >= 0 && w + l <= 30
    && b.g === qlbGrade(sc) && !(b.res === "champion" && ms > 0 && ms < 8 * 60000);
  if (!ok) return qlbJson({ ok: false, err: "rejected" }, 400);

  const rec = { name, p: b.p, g: b.g, sc, w, l, res: b.res, ms, at: now, t: now };
  if (!prev || qlbSort(rec, prev) < 0) board[id] = rec; // keep only the better run
  else board[id] = { ...prev, name, t: now };            // a rename still counts
  const ids = Object.keys(board);
  if (ids.length > 2000) { // trim the weakest entries
    ids.map(k => ({ k, ...board[k] })).sort(qlbSort).slice(2000).forEach(r => delete board[r.k]);
  }
  await env.QLB.put("board", JSON.stringify(board));
  return qlbJson({ ok: true });
}

// For a quick local check: node tools/worker-qlb.js
if (typeof module !== "undefined" && require.main === module) {
  (async () => {
    const mem = {}; const env = { QLB: { get: async (k) => mem[k] ? JSON.parse(mem[k]) : null, put: async (k, v) => { mem[k] = v; } } };
    const post = b => handleQlb(new Request("https://x/qlb", { method: "POST", body: JSON.stringify(b) }), env).then(r => r.json());
    console.log(await post({ id: "abcdefghijklmnop", name: "Man", p: "kati", g: "B", sc: 75, w: 12, l: 2, res: "final", ms: 2400000 }));
    console.log(await post({ id: "bbcdefghijklmnop", name: "Cheat", p: "kati", g: "S", sc: 999, w: 99, l: 0, res: "champion", ms: 1 }));
    console.log(await post({ id: "cbcdefghijklmnop", name: "Ploy fan", p: "ploy", g: "S", sc: 98, w: 18, l: 1, res: "champion", ms: 3100000 }));
    console.log(await post({ id: "abcdefghijklmnop", name: "Man", p: "kati", g: "C", sc: 60, w: 5, l: 3, res: "missed", ms: 1200000 }));
    const g = await handleQlb(new Request("https://x/qlb?me=abcdefghijklmnop"), env).then(r => r.json());
    console.log(JSON.stringify(g));
  })();
}
if (typeof module !== "undefined") module.exports = { handleQlb };
