/* Muay Thai Moe — story map (camp van) and quest book (notice board). Prototype.
   Progress is read from the save; nothing is written. Node checks here are stand-ins until they are mapped to the real story flags. */
(() => {
const A = '../a/';
const G = () => window.HUB_G || {};
const aw = () => ((G().season || 1) - 1) * 52 + (G().week || 1);
const champs = () => Object.values(G().champ || {}).length + ((G().honors || []).filter(h => /จังหวัด|prov/i.test(JSON.stringify(h))).length);
const ros = () => Object.values(G().F || {}).filter(f => f && f.camp === 'player');
const fac = k => (G().fac || {})[k] || 0;
const lvl = () => { const t = Object.values(G().fac || {}).reduce((a, b) => a + (+b || 0), 0); return t >= 13 ? 3 : t >= 5 ? 2 : 1; };

const ARCS = [
  { n: 1, t: 'จังหวัด — ฟ้า & พลอย', y: 'ปี 1–2', bg: 'bg_district', cap: '♥20 · ระดับ ตำนาน · สิ่งก่อสร้าง Lv.1–3', nodes: [
    { k: 'story', t: 'เปิดค่ายศิริชัย', d: 'เจอกะทิ ลูกสาวค่ายที่อยากเป็นแชมป์', ok: () => aw() >= 1 },
    { k: 'camp', t: 'นักมวยคนที่สอง', d: 'รับนักมวยเข้าค่ายเพิ่มอีก 1 คน', ok: () => ros().length >= 2, p: () => `${Math.min(2, ros().length)}/2`, go: 'dorm' },
    { k: 'fight', t: 'ไฟต์แรกระดับตำบล', d: 'ชนะไฟต์แรกของค่าย', ok: () => aw() >= 4, go: 'ring' },
    { k: 'story', t: 'พยัคฆ์ทองมาเยือน', d: 'ฟ้ากับพลอยโผล่ที่ตลาดนัด', ok: () => aw() >= 10 },
    { k: 'fight', t: 'แชมป์จังหวัดครั้งแรก', d: 'ชนะรายการชิงแชมป์จังหวัด รุ่น A หรือ B', ok: () => aw() >= 52, go: 'ring' },
    { k: 'story', t: 'หลังคาบ้านฟ้า', d: 'ฟ้ากับพลอยเริ่มเปิดใจ (ปี 2)', ok: () => aw() >= 70 },
    { k: 'camp', t: 'ค่ายระดับ 2', d: 'อัปเกรดสิ่งก่อสร้างรวมให้ถึงระดับค่าย 2', ok: () => lvl() >= 2, p: () => `ระดับ ${lvl()}/2`, go: 'office' },
  ] },
  { n: 2, t: 'พยัคฆ์ทอง', y: 'ปี 3–4', bg: 'bg_camp_hanuman', cap: '♥20 · ระดับ ตำนาน', nodes: [
    { k: 'story', t: 'ห้าเสือแห่งพยัคฆ์ทอง', d: 'ค่ายคู่แข่งส่งนักมวยห้าคนท้าทุกรุ่น', ok: () => aw() >= 110 },
    { k: 'fight', t: 'ล้มเสือสามตัว', d: 'ชนะนักมวยพยัคฆ์ทอง 3 ใน 5 คน', ok: () => aw() >= 150, p: () => '0/3', go: 'ring' },
    { k: 'camp', t: 'ชื่อเสียง 40', d: 'ทำให้ค่ายเป็นที่รู้จักทั้งจังหวัด', ok: () => (G().rep || 0) >= 40, p: () => `${G().rep || 0}/40`, go: 'office' },
    { k: 'story', t: 'จบศึกเสือทอง', d: 'ฟ้าหรือพลอยเลือกทางของตัวเอง', ok: () => aw() >= 200 },
  ] },
  { n: 3, t: 'ไพลิน & เวกเตอร์', y: 'ปี 4–5', bg: 'bg_hall', cap: '♥20 · ระดับ ตำนาน', nodes: [
    { k: 'story', t: 'ไพลินมาถึง', d: 'นักวิเคราะห์จากกรุงเทพฯ กับค่ายวิทยาศาสตร์', ok: () => aw() >= 160 },
    { k: 'fight', t: 'ท้าชนเวกเตอร์', d: 'ชนะนักมวยเวกเตอร์ในไฟต์ท้าชิง', ok: () => aw() >= 230, go: 'ring' },
    { k: 'camp', t: 'แชมป์จังหวัด 3 ครั้ง', d: 'นับรวมรุ่น A/B · เป็นตำนานต้นทองไปพร้อมกัน', ok: () => champs() >= 3, p: () => `${Math.min(3, champs())}/3`, go: 'ring' },
    { k: 'story', t: 'สัญญาเวกเตอร์', d: 'ปิดเรื่องกับไพลินและเวกเตอร์', ok: () => aw() >= 260 },
  ] },
  { n: 4, t: 'ศึกชิงเจ้าสี่ภาค', y: 'ปี 6–7', bg: 'bg_closing_ceremony', cap: '♥25 · ระดับ เจ้าสังเวียน · หอพัก Lv.4–5', nodes: [
    { k: 'story', t: 'จดหมายเชิญ', d: 'จบปี 5 + แชมป์จังหวัด 3 ครั้ง', ok: () => false },
    { k: 'story', t: 'งานเปิดตัว', d: 'แชมป์สี่ภาคเปิดตัวที่โรงแรม', ok: () => false },
    { k: 'fight', t: 'เข็มขัดสี่ภาค', d: 'ขับรถไปชิงเข็มขัด 16 จังหวัด', ok: () => false, p: () => '0/16', go: 'ring' },
    { k: 'fight', t: 'ไฟนอลใต้ดิน 5vs5', d: 'ล้างแค้นให้แชมป์ทั้งสี่ กับทีมนาคา', ok: () => false, go: 'ring' },
    { k: 'story', t: 'พบกันในระดับประเทศ', d: 'คุณเกริกถอย แชมป์ทยอยมาค่าย', ok: () => false },
  ] },
  { n: 5, t: 'ระดับประเทศ', y: 'เร็วๆ นี้', bg: 'bg_gala_ballroom', lock: 'เวทีใหญ่กรุงเทพฯ · ♥28', nodes: [] },
  { n: 6, t: 'อินเตอร์', y: 'เร็วๆ นี้', bg: 'bg_final', lock: 'ไพลินย้ายมาค่าย · ♥30', nodes: [] },
];
const KI = { story: ['📖', 'ฉากเรื่อง'], fight: ['🥊', 'ไฟต์บังคับ'], camp: ['🏠', 'เป้าการจัดการ'] };
const GO_N = { ring: 'หาไฟต์', dorm: 'นักมวยของค่าย', office: 'จัดการค่าย', gym: 'ฝึกซ้อม' };
function current() { for (const a of ARCS) for (const n of a.nodes) if (!n.ok()) return { a, n }; return null; }
window.storyGoal = () => { const c = current(); return c ? `บท ${c.a.n} · ${c.n.t}` : 'รอบทใหม่'; };

/* ---------- quest book ---------- */
const HER = [['kati', 'กะทิ'], ['mali', 'มะลิ'], ['rin', 'ริน'], ['ploy', 'พลอย'], ['fah', 'ฟ้า']];
const SCN = [12, 15, 20, 25, 30];
function herQuest([id, n]) { const f = (G().F || {})[id]; const b = f ? Math.round(f.bond || 0) : 0, tr = f ? Math.round(f.trust || 0) : 0, lv = Math.max(1, Math.min(30, Math.round(b / 10) || 1));
  const next = SCN.find(s => s > lv) || 30; const lover = (G().lovers || []).includes(id);
  const step = lover ? `ฉากหัวใจถัดไปที่ ♥Lv.${next}` : b < 75 || tr < 40 ? `สนิท ${Math.min(b, 75)}/75 · เชื่อใจ ${Math.min(tr, 40)}/40 → สารภาพได้` : 'พร้อมสารภาพแล้ว — ชวนออกมาเจอ';
  return { face: `${A}${id}_casual_face.webp`, t: `เส้นทางของ${n}`, s: step, p: Math.min(1, lover ? lv / next : (Math.min(b, 75) / 75 + Math.min(tr, 40) / 40) / 2), r: lover ? `ฉาก ♥${next}` : 'คำสารภาพ', go: 'chat', id }; }
const EVENTS = [
  { i: '🎄', t: 'คริสต์มาสที่ค่าย', s: 'แจกของขวัญให้ครบ 5 คน · เหลือ 16 วัน', p: .4, r: 'ชุดคริสต์มาส + การ์ด', go: 'market' },
  { i: '📻', t: 'ควิซวิทยุชุมชน', s: 'ตอบคำถามสัปดาห์นี้ (ทุกวันศุกร์)', p: 0, r: 'เงิน ฿2,000', go: 'radio' },
  { i: '🏮', t: 'ลอยกระทง', s: 'จบแล้ว — กลับมาปีหน้า', p: 1, r: 'ฉากริมน้ำ', done: 1 },
];
const SIDE = [
  { i: '👻', t: 'นางตานีกับศาล', s: 'ทำบุญให้ถึง 50 แล้วหลวงพ่อจะมา', p: .5, r: 'ศาลนางตานี', go: 'ghost' },
  { i: '🌳', t: 'ตำนานต้นทอง', s: 'แชมป์จังหวัด 3 ครั้ง', p: Math.min(1, champs() / 3), r: 'ต้นไม้ทอง + เหรียญ', go: 'ring' },
  { i: '🧳', t: 'คอร์สฝรั่ง', s: 'สร้างลานสอนคอร์สก่อน', p: fac('classroom') ? .3 : 0, r: 'รายได้คอร์ส', go: 'office' },
  { i: '💀', t: 'Death Match', s: 'จดหมายท้ามาเมื่อชื่อเสียงถึง 50', p: Math.min(1, (G().rep || 0) / 50), r: 'ชื่อเสียงก้อนใหญ่', go: 'ring' },
];

/* ---------- sheet ---------- */
let root, mode = 'map';
function build() {
  root = document.createElement('section'); root.id = 'book'; root.setAttribute('role', 'dialog');
  root.innerHTML = `<div class="ph-bar"><button class="ph-back" aria-label="ย้อนกลับ"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><button class="ph-home" aria-label="กลับหน้าค่าย"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg><span>หน้าค่าย</span></button><div class="ph-title"></div></div><div class="bk-body"></div><div class="bk-card"></div>`;
  document.body.appendChild(root); root.querySelector('.ph-home').onclick = close; root.querySelector('.ph-back').onclick = () => { const c = root.querySelector('.bk-card'); if (c.classList.contains('on')) c.classList.remove('on'); else close(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('on')) { const c = root.querySelector('.bk-card'); if (c.classList.contains('on')) c.classList.remove('on'); else close(); } });
}
function close() { root.classList.remove('on'); document.body.classList.remove('phoneon'); }
function goTo(k, id) { close(); if (k === 'chat' && window.Phone) { Phone.open('room', id); return; } if (window.hubOpen) hubOpen(k); }
function openMap() { if (!root) build(); mode = 'map'; root.className = 'on m-map'; root.querySelector('.ph-title').innerHTML = '<span class="ph-t2">เส้นทางของค่าย<small>แผนที่เนื้อเรื่องหลัก</small></span>';
  const cur = current(); let html = '<div class="bk-map">';
  [...ARCS].reverse().forEach(a => { const done = a.nodes.length && a.nodes.every(n => n.ok());
    html += `<section class="bk-arc ${a.lock ? 'lock' : ''} ${done ? 'done' : ''}"><div class="bk-ah" style="background-image:url(${A}${a.bg}.webp)"><span class="bk-an">บท ${a.n}</span><b>${a.t}</b><small>${a.y}</small>${a.cap ? `<em>เพดาน ${a.cap}</em>` : ''}</div>`;
    if (a.lock) html += `<div class="bk-lock">🔒 ${a.lock}<br><small>ยังไม่เปิดในเวอร์ชันนี้ — ระหว่างรอ ทุกอย่างอื่นเล่นได้ปกติ</small></div>`;
    html += `<ol class="bk-road">${[...a.nodes].reverse().map((n, i) => { const st = n.ok() ? 'ok' : cur && cur.n === n ? 'now' : 'todo';
      return `<li class="bk-n ${st} ${n.k}" data-a="${a.n}" data-i="${a.nodes.indexOf(n)}"><button><span class="bk-ic">${st === 'ok' ? '✓' : KI[n.k][0]}</span><span class="bk-nt"><b>${n.t}</b><small>${KI[n.k][1]}${n.p && st !== 'ok' ? ' · ' + n.p() : ''}</small></span>${st === 'now' ? '<i class="bk-van" style="background-image:url(' + A + 'camp/car_' + ((G().decor || {}).vehicle && G().decor.vehicle !== 'none' ? G().decor.vehicle : 'songthaew') + '.webp)"></i>' : ''}</button></li>`; }).join('')}</ol></section>`; });
  root.querySelector('.bk-body').innerHTML = html + '</div>';
  root.querySelectorAll('.bk-n button').forEach(b => b.onclick = () => { const li = b.parentNode, a = ARCS.find(x => x.n == li.dataset.a), n = a.nodes[+li.dataset.i]; card(a, n); });
  root.classList.add('on'); document.body.classList.add('phoneon');
  requestAnimationFrame(() => { const now = root.querySelector('.bk-n.now'); if (now) now.scrollIntoView({ block: 'center' }); else root.querySelector('.bk-body').scrollTop = 1e6; });
}
function card(a, n) { const c = root.querySelector('.bk-card'), st = n.ok() ? 'ok' : current() && current().n === n ? 'now' : 'todo';
  c.innerHTML = `<div class="bk-ci"><span class="bk-ck">${KI[n.k][0]} ${KI[n.k][1]} · บท ${a.n}</span><h3>${n.t}</h3><p>${n.d}</p>${n.p && st !== 'ok' ? `<div class="bk-pg"><i style="width:${progW(n)}%"></i></div><small>${n.p()}</small>` : ''}
    <div class="bk-cb"><button class="bk-x">ปิด</button>${st === 'ok' ? '<span class="bk-ok">ผ่านแล้ว ✓</span>' : n.go ? `<button class="bk-go" data-go="${n.go}">ไปที่ ${GO_N[n.go] || n.go} ›</button>` : '<span class="bk-wait">ฉากจะเล่นเองเมื่อถึงเวลา</span>'}</div></div>`;
  c.classList.add('on'); c.querySelector('.bk-x').onclick = () => c.classList.remove('on'); const g = c.querySelector('.bk-go'); if (g) g.onclick = () => { c.classList.remove('on'); goTo(g.dataset.go); }; }
function progW(n) { const m = String(n.p()).match(/(\d+)\/(\d+)/); return m ? Math.round(100 * m[1] / m[2]) : 0; }
function openBook(tab = 'her') { if (!root) build(); mode = 'book'; root.className = 'on m-book'; root.querySelector('.ph-title').innerHTML = '<span class="ph-t2">สมุดเควส<small>ป้ายประกาศหมู่บ้าน</small></span>';
  const T = { her: ['เส้นเรื่องนางเอก', HER.map(herQuest)], ev: ['อีเวนต์', EVENTS], side: ['เรื่องข้างทาง', SIDE] };
  root.querySelector('.bk-body').innerHTML = `<div class="bk-tabs">${Object.keys(T).map(k => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${T[k][0]}</button>`).join('')}</div><div class="bk-list">${T[tab][1].map(q => `<article class="bk-q ${q.done ? 'dn' : ''}">${q.face ? `<img src="${q.face}" alt="">` : `<span class="bk-qi">${q.i}</span>`}<div><b>${q.t}</b><p>${q.s}</p><div class="bk-pg"><i style="width:${Math.round((q.p || 0) * 100)}%"></i></div><small>รางวัล: ${q.r}</small></div>${q.go && !q.done ? `<button class="bk-go sm" data-go="${q.go}" data-id="${q.id || ''}">ไปทำ</button>` : ''}</article>`).join('')}</div>`;
  root.querySelectorAll('.bk-tabs button').forEach(b => b.onclick = () => openBook(b.dataset.t));
  root.querySelectorAll('.bk-q .bk-go').forEach(b => b.onclick = () => goTo(b.dataset.go, b.dataset.id));
  root.classList.add('on'); document.body.classList.add('phoneon');
}
window.Story = { openMap, openBook };
// the van's label says where the story is waiting
const vanTag = () => { const e = document.querySelector('.lbl[data-k="van"] small'); if (e && window.HUB_G) e.textContent = storyGoal(); else setTimeout(vanTag, 400); }; vanTag();
})();
