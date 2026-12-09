/* Muay Thai Moe — "ค่ายทั้งค่ายคือเมนู" prototype, 2D version (hub/).
   One tall picture like the reference: the camp pieces (hub/art) laid out on a 390-wide column, a native scroll with
   parallax, a night world below the canal that is the camp reflected upside down (drawn on a canvas, rippling),
   tap a place → the picture zooms toward it and the page opens as a circle from there.
   No WebGL. Reads the player's save read-only; never writes. The 3D version is kept in hub3d/. */
(() => {
const $ = s => document.querySelector(s);
const ART = 'art/';
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- save (read only) ---------- */
const FAC = {"gym":["อุปกรณ์ซ้อม",3],"recovery":["ห้องฟื้นฟูและอ่างน้ำแข็ง",3],"classroom":["ลานสอนคอร์ส",10],"brand":["ป้ายและโปรโมทค่าย",4],"dorm":["ห้องพักนักมวย",5],"shop":["ร้านของที่ระลึกค่าย",3],"kitchen":["ครัวโภชนาการ",2],"hill":["ลู่วิ่งขึ้นเขาหลังค่าย",2],"video":["ห้องดูเทปวิเคราะห์",2],"ring":["เวทีมวยมาตรฐานในค่าย",2],"clinic":["คลินิกกายภาพบำบัด",2],"shrine":["ศาลพ่อแก่ประจำค่าย",1],"van":["รถสองแถวรับส่งนักเรียน",2],"sauna":["ห้องอบสมุนไพร",2],"lights":["สปอตไลท์ซ้อมกลางคืน",2],"retreat":["แคมป์เก็บตัวที่เชียงดาว",1],"airgym":["ห้องซ้อมในร่มระบบกรองฝุ่น",1],"hall":["มุมเกียรติยศปู่ชัย",2]};
const CAMP_LV = ["", "ค่ายเก่าทรุดโทรม", "ค่ายที่กำลังฟื้นตัว", "ค่ายมวยทันสมัย"];
const TIER = { exhibition: "ไฟต์โชว์", local: "รอบตำบล", district: "รอบอำเภอ", final: "ชิงแชมป์จังหวัด", belt: "ไฟต์เข็มขัด" };
let G = null, SRC = '';
function readSave() {
  let best = null, slot = 0;
  for (let i = 1; i <= 3; i++) { try { const g = JSON.parse(localStorage.getItem('mtm-save-v13-s' + i) || 'null'); if (g && g.F && (!best || (g.savedAt || 0) > (best.savedAt || 0))) { best = g; slot = i; } } catch (e) {} }
  if (best) { G = best; SRC = 'เซฟช่อง ' + slot; return Promise.resolve(); }
  return fetch('../saves/test.json').then(r => r.json()).then(j => { G = j.G || j; SRC = 'ข้อมูลตัวอย่าง'; })
    .catch(() => { G = { week: 1, season: 1, cash: 60000, rep: 0, fac: {}, F: {}, offers: [], bookings: [] }; SRC = 'ข้อมูลตัวอย่าง'; });
}
const gw = () => ((G.season || 1) - 1) * 52 + G.week;
const roster = () => Object.values(G.F || {}).filter(f => f.camp === 'player');
const facTotal = () => Object.keys(FAC).reduce((s, k) => s + ((G.fac || {})[k] || 0), 0) + (((G.fac || {}).daeng || 1) - 1);
const campLv = () => { const t = facTotal(); return t >= 13 ? 3 : t >= 5 ? 2 : 1; };
const name = id => (G.F[id] && G.F[id].name) || id;
const baht = n => '฿' + Math.round(n || 0).toLocaleString('en-US');
function todo() {
  const t = {}; const need = roster().filter(f => !f.injury && f.lockWeek !== gw()).length; if (need) t.gym = need;
  if (!G.campUsed) t.dorm = 1;
  if ((G.offers || []).length && !(G.bookings || []).some(b => G.F[b.a] && G.F[b.a].camp === 'player')) t.ring = 1;
  return t;
}

/* ---------- the picture: every piece placed on a 390-wide column (CSS px; art files are 2x) ---------- */
const W = 390, WATER = 1052, H = 1960;          // WATER = the water line; the reflection hangs below it
const CAMP_TOP = 440;                            // the camp ground starts here; the reflection mirrors CAMP_TOP..WATER
const P = [ // [file, x, y, w, h, layer]   layer: hill | camp | bank | front
  ['bg_hills', 0, 52, 390, 413, 'hill'],
  ['temple', 214, 132, 150, 188, 'hill'],
  ['board', 70, 398, 46, 51, 'hill'],
  ['ground_camp', 0, CAMP_TOP, 390, 585, 'ground'],
  ['tree_trunk', 266, 478, 90, 111, 'camp'],
  ['tree_canopy', 196, 424, 230, 77, 'canopy'],
  ['gym_1', 16, 489, 200, 185, 'camp'],
  ['prop_kick_post', 214, 604, 36, 57, 'camp'],
  ['ring_1', 216, 532, 170, 138, 'camp'],
  ['prop_tyres', 176, 640, 40, 44, 'camp'],
  ['prop_ice_bucket', 356, 654, 26, 28, 'camp'],
  ['prop_pet_bowl_and_bed', 150, 756, 46, 25, 'camp'],
  ['office_1', 8, 772, 110, 113, 'camp'],
  ['prop_earthen_water_jar', 116, 846, 38, 41, 'camp'],
  ['bunk_1', 204, 771, 150, 114, 'camp'],
  ['ground_bank', 0, 992, 390, 63, 'bank'],
  ['stall_1', 168, 944, 90, 83, 'bank'],
  ['stall_2', 228, 938, 90, 90, 'bank'],
  ['stall_3', 292, 934, 90, 94, 'bank'],
  ['cafe', 2, 922, 170, 163, 'bank'],
  ['boat', 222, 1066, 140, 39, 'water'],
  ['fg_leaves_l', -56, 840, 140, 210, 'front'],
  ['fg_leaves_r', 318, 1010, 140, 204, 'front'],
];
// places you can tap: [spot, hit box x,y,w,h, label at lx,ly, align, Thai, English, night?]
const SPOTS = [
  ['shrine', 214, 132, 150, 188, 210, 168, 'r', 'วัดบนเขา', 'TEMPLE ON THE HILL'],
  ['board', 64, 392, 60, 60, 128, 410, 'l', 'ป้ายประกาศ', 'VILLAGE NEWS'],
  ['gym', 16, 489, 200, 185, 22, 466, 'l', 'ยิมศิริชัย', 'TRAINING'],
  ['ring', 216, 532, 170, 138, 376, 512, 'r', 'เวทีมวย', 'FIGHTS'],
  ['pets', 146, 748, 54, 36, 156, 722, 'l', 'มุมสัตว์เลี้ยง', 'CAMP PETS'],
  ['office', 8, 772, 110, 113, 14, 754, 'l', 'สำนักงาน', 'MANAGEMENT'],
  ['dorm', 204, 771, 150, 114, 376, 752, 'r', 'บ้านพักนักมวย', 'CAMP OVERVIEW'],
  ['cafe', 2, 922, 170, 163, 14, 902, 'l', 'คาเฟ่มะลิ', 'DATE SPOT'],
  ['market', 168, 934, 216, 94, 376, 914, 'r', 'ตลาดนัด', 'NIGHT MARKET'],
  ['ghost', 20, 1230, 200, 110, 26, 1262, 'l', 'ศาลนางตานี', 'SPIRIT SHRINE', 1],
  ['radio', 170, 1390, 200, 110, 370, 1420, 'r', 'คลื่นวิทยุยามดึก', 'RADIO QUIZ', 1],
  ['stars', 20, 1560, 200, 110, 26, 1590, 'l', 'ดูดาวริมคลอง', 'STARGAZING', 1],
  ['boat', 170, 1720, 200, 110, 370, 1750, 'r', 'ท่าเรือ', 'COMING SOON', 1],
];
// warm lights that glow at dusk (bank) and in the reflection (windows)
const LIGHTS = [[86, 1010, 70], [210, 990, 46], [270, 986, 46], [334, 984, 46], [120, 560, 60], [300, 830, 50], [62, 840, 40], [289, 224, 44]];

/* ---------- build ---------- */
const world = $('#world'), sizer = $('#sizer'), sc = $('#scroller');
const layers = {};
['sky', 'hill', 'ground', 'camp', 'canopy', 'bank', 'night', 'water', 'grade', 'fx', 'front', 'tags'].forEach(k => { const d = document.createElement('div'); d.className = 'L L-' + k; world.appendChild(d); layers[k] = d; });
const imgs = {};
P.forEach(([f, x, y, w, h, L]) => { const i = new Image(); i.src = ART + f + '.webp'; i.alt = ''; i.decoding = 'async'; i.className = 'pc pc-' + f; Object.assign(i.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); layers[L === 'water' ? 'bank' : L].appendChild(i); imgs[f] = i; });
// dusk lights on the bank
LIGHTS.slice(0, 4).forEach(([x, y, r], i) => { const g = document.createElement('i'); g.className = 'glow'; Object.assign(g.style, { left: x - r + 'px', top: y - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px', animationDelay: -i * .7 + 's' }); layers.fx.appendChild(g); });
// dust in the sun over the camp, fireflies and krathong in the night
for (let i = 0; i < 14; i++) { const d = document.createElement('i'); d.className = 'mote'; Object.assign(d.style, { left: (20 + (i * 53) % 350) + 'px', top: (480 + (i * 97) % 420) + 'px', animationDelay: -(i * .9) + 's', animationDuration: 6 + i % 4 + 's' }); layers.fx.appendChild(d); }
for (let i = 0; i < 18; i++) { const d = document.createElement('i'); d.className = 'fly'; Object.assign(d.style, { left: (10 + (i * 61) % 370) + 'px', top: (WATER + 120 + (i * 131) % 760) + 'px', animationDelay: -(i * .6) + 's' }); layers.fx.appendChild(d); }
for (let i = 0; i < 12; i++) { const d = document.createElement('i'); d.className = 'krt'; Object.assign(d.style, { left: (16 + (i * 83) % 350) + 'px', top: (WATER + 90 + (i * 157) % 800) + 'px', animationDelay: -(i * 1.3) + 's', animationDuration: 9 + i % 5 + 's' }); layers.fx.appendChild(d); }
// the dive hint just under the water line
{ const d = document.createElement('div'); d.className = 'dive'; d.innerHTML = 'NIGHT IS COMING<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M6 6l6 6 6-6M6 13l6 6 6-6"/></svg>'; layers.tags.appendChild(d); }
// labels and tap areas
function buildSpots() {
  const T = todo();
  SPOTS.forEach(([k, x, y, w, h, lx, ly, al, th, en, night]) => {
    const hit = document.createElement('button'); hit.className = 'hit'; hit.setAttribute('aria-label', th); Object.assign(hit.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    const tag = document.createElement('button'); tag.className = 'tag2 ' + al + (night ? ' night' : ''); tag.tabIndex = -1; tag.setAttribute('aria-hidden', 'true');
    Object.assign(tag.style, { top: ly + 'px', [al === 'l' ? 'left' : 'right']: (al === 'l' ? lx : W - lx) + 'px' });
    const n = T[k]; tag.innerHTML = `<span class="th">${th}${n ? `<i class="n">${n}</i>` : ''}</span><span class="en">${en}</span>`;
    const go = e => { const r = (e.currentTarget === tag ? tag : hit).getBoundingClientRect(); open(k, r.left + r.width / 2, r.top + r.height / 2); };
    hit.onclick = go; tag.onclick = go; layers.tags.append(hit, tag);
  });
}

/* ---------- the night: stars + milky way (drawn once) and the rippling reflection ---------- */
const NH = H - WATER;
const stars = document.createElement('canvas'); stars.className = 'stars'; stars.style.top = WATER + 'px'; layers.night.appendChild(stars);
const refl = document.createElement('canvas'); refl.className = 'refl'; refl.style.top = WATER + 'px'; layers.night.appendChild(refl);
const DPR = Math.min(2, devicePixelRatio || 1);
function drawStars() {
  stars.width = W * DPR; stars.height = NH * DPR; stars.style.width = W + 'px'; stars.style.height = NH + 'px';
  const g = stars.getContext('2d'); g.scale(DPR, DPR);
  const bg = g.createLinearGradient(0, 0, 0, NH); bg.addColorStop(0, '#2a2f6e'); bg.addColorStop(.35, '#1a1e52'); bg.addColorStop(1, '#0b0d2c'); g.fillStyle = bg; g.fillRect(0, 0, W, NH);
  // milky way: soft diagonal band of tinted fog + dense small stars
  g.save(); g.translate(W * .5, NH * .55); g.rotate(-.5);
  for (let i = 0; i < 90; i++) { const x = (Math.random() - .5) * 900, y = (Math.random() - .5) * 120 * (1 - Math.abs(x) / 600), r = 30 + Math.random() * 70; const rg = g.createRadialGradient(x, y, 0, x, y, r); const c = Math.random() < .5 ? '120,150,255' : '200,140,255'; rg.addColorStop(0, `rgba(${c},.10)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 700; i++) { const x = (Math.random() - .5) * 900, y = (Math.random() - .5) * 160 * Math.random(); g.fillStyle = `rgba(255,255,255,${.3 + Math.random() * .6})`; g.fillRect(x, y, Math.random() < .9 ? 1 : 2, 1); }
  g.restore();
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${.25 + Math.random() * .7})`; const s = Math.random() < .92 ? 1 : 2; g.fillRect(Math.random() * W | 0, Math.random() * NH | 0, s, s); }
}
// the camp, composed once onto an offscreen canvas, then drawn upside down in rippling strips
const CH = WATER - CAMP_TOP; let campCanvas = null;
function composeCamp() {
  const c = document.createElement('canvas'); c.width = W * DPR; c.height = CH * DPR; const g = c.getContext('2d'); g.scale(DPR, DPR); g.imageSmoothingEnabled = false;
  P.filter(p => ['ground', 'camp', 'canopy', 'bank', 'water'].includes(p[5]) && p[0] !== 'boat').forEach(([f, x, y, w, h]) => { const i = imgs[f]; if (i.complete && i.naturalWidth) g.drawImage(i, x, y - CAMP_TOP, w, h); });
  // moonlight: darken and cool, then the windows come on
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4a4f9a'; g.fillRect(0, 0, W, CH);
  g.globalCompositeOperation = 'lighter';
  LIGHTS.forEach(([x, y, r]) => { if (y < CAMP_TOP || y > WATER + 40) return; const rg = g.createRadialGradient(x, y - CAMP_TOP, 0, x, y - CAMP_TOP, r * .7); rg.addColorStop(0, 'rgba(255,200,120,.55)'); rg.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = rg; g.fillRect(x - r, y - CAMP_TOP - r, r * 2, r * 2); });
  campCanvas = c;
}
const RH = Math.min(CH, NH - 120);
refl.width = W * DPR; refl.height = RH * DPR; refl.style.width = W + 'px'; refl.style.height = RH + 'px';
const rg = refl.getContext('2d');
function drawRefl(t) {
  if (!campCanvas) return;
  rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, refl.width, refl.height);
  const strip = 3 * DPR;
  for (let y = 0; y < refl.height; y += strip) {
    const d = y / refl.height;                                   // 0 at the water line
    const dx = REDUCED ? 0 : (Math.sin(y * .045 / DPR + t * 1.7) * (1.2 + d * 4) + Math.sin(y * .011 / DPR - t * .9) * 2) * DPR;
    const sy = campCanvas.height - y - strip;                    // upside down
    if (sy < 0) break;
    rg.drawImage(campCanvas, 0, sy, campCanvas.width, strip, dx, y, refl.width, strip);
  }
}

/* ---------- scale the 390 column to the screen, keep it centred ---------- */
let K = 1;
function fit() {
  const vw = innerWidth; K = Math.min(vw / W, vw > 700 ? 1.55 : 1.25);
  world.style.transform = `scale(${K})`; sizer.style.height = H * K + 'px'; sizer.style.width = W * K + 'px';
  document.documentElement.style.setProperty('--k', K);
}
addEventListener('resize', fit);

/* ---------- scroll: native momentum, parallax, the dive into night ---------- */
let raf = 0, lastY = -1;
function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
sc.addEventListener('scroll', onScroll, { passive: true });
const night = () => (sc.scrollTop / K + innerHeight / K * .5 - (WATER - 120)) / 240;
function frame(ts) {
  raf = 0; const y = sc.scrollTop / K;
  if (y !== lastY) { lastY = y;
    if (!REDUCED) { layers.hill.style.transform = `translate3d(0,${(y * .22).toFixed(1)}px,0)`; layers.front.style.transform = `translate3d(0,${(-y * .12).toFixed(1)}px,0)`; layers.canopy.style.transform = `translate3d(0,${(y * .03).toFixed(1)}px,0)`; }
    const n = Math.max(0, Math.min(1, night())); document.body.classList.toggle('deep', n > .6); document.body.style.setProperty('--night', n.toFixed(3));
  }
}
// the reflection ripples only while it is on screen
let rippling = false;
new IntersectionObserver(es => { rippling = es[0].isIntersecting; if (rippling) requestAnimationFrame(rip); }, { root: sc }).observe(refl);
let lastRip = 0;
function rip(ts) { if (!rippling) return; if (ts - lastRip > 33) { lastRip = ts; drawRefl(ts / 1000); } requestAnimationFrame(rip); }

/* ---------- pages ---------- */
const row = (a, b, c) => `<div class="row"><div><div class="ra">${a}</div>${b ? `<div class="rb">${b}</div>` : ''}</div><div class="rc">${c}</div></div>`;
const empty = t => `<p class="empty">${t}</p>`, stub = t => empty('ต้นแบบ: ' + t);
const PAGE = {
  gym: () => ({ t: 'ยิมศิริชัย', e: 'TRAINING', sub: `สัปดาห์ ${G.week} · ยืนยันโปรแกรมให้ครบทุกคน`, body: roster().map(f => row(f.name, `เลเวล ${f.lvl || 1} · ล้า ${Math.round(f.fatigue || 0)}`, f.injury ? '<b class="bad">เจ็บ</b>' : f.lockWeek === gw() ? '<b class="ok">ยืนยันแล้ว</b>' : '<b class="warn">ยังไม่ยืนยัน</b>')).join('') || empty('ยังไม่มีนักมวยในค่าย') }),
  ring: () => { const B = (G.bookings || []).map(b => row(`${name(b.a)} vs ${name(b.b)}`, `${TIER[b.tier] || b.tier || ''} · สัปดาห์ ${b.week}`, '<b class="ok">ในตาราง</b>')); const O = (G.offers || []).slice(0, 6).map(o => row(`${name(o.a)} vs ${name(o.b)}`, `${TIER[o.tier] || o.tier || ''} · สัปดาห์ ${o.week}`, `<b>${baht(o.win)}</b>`));
    return { t: 'เวทีมวย', e: 'FIGHTS', sub: `ข้อเสนอ ${(G.offers || []).length} · ในตาราง ${(G.bookings || []).length}`, body: (B.length ? '<h3>ในตาราง</h3>' + B.join('') : '') + (O.length ? '<h3>ข้อเสนอ</h3>' + O.join('') : '') || empty('ยังไม่มีข้อเสนอไฟต์') }; },
  dorm: () => { const lv = campLv(), F = G.fac || {}; const b = Object.keys(FAC).filter(k => F[k] > 0);
    return { t: 'ภาพรวมค่าย', e: 'CAMP OVERVIEW', sub: `${CAMP_LV[lv]} · ระดับ ${lv} · นักเรียน ${G.stu || 0} คน`, body: '<h3>นักมวยในค่าย</h3>' + roster().map(f => row(f.full || f.name, `เลเวล ${f.lvl || 1} · ชนะ ${f.rec ? f.rec.w : 0} แพ้ ${f.rec ? f.rec.l : 0}`, '')).join('') + '<h3>สิ่งก่อสร้าง</h3>' + (b.map(k => row(FAC[k][0], `ระดับ ${F[k]} / ${FAC[k][1]}`, F[k] >= FAC[k][1] ? '<b class="ok">เต็ม</b>' : '<b>อัปเกรดได้</b>')).join('') || empty('ยังไม่ได้สร้างอะไร')) }; },
  office: () => ({ t: 'สำนักงาน', e: 'MANAGEMENT', sub: 'เงิน · ชื่อเสียง · หนี้', body: row('เงินสด', '', `<b>${baht(G.cash)}</b>`) + row('ชื่อเสียงค่าย', '', `<b>${G.rep || 0}</b>`) + row('หนี้', '', `<b>${baht(G.debt)}</b>`) + row('ค่าจ้างนักมวยต่อสัปดาห์', '', `<b>${baht(roster().reduce((s, f) => s + (+f.wage || 0), 0))}</b>`) }),
  board: () => ({ t: 'ป้ายประกาศ', e: 'VILLAGE NEWS', sub: 'ผลไฟต์ล่าสุดในตำบล', body: (G.log || []).slice(-8).reverse().map(l => row(typeof l === 'string' ? l.replace(/^\[[AB]\]\s*/, '') : (l.t || l.text || ''), '', '')).join('') || empty('ยังไม่มีข่าว') }),
  shrine: () => ({ t: 'วัดบนเขา', e: 'TEMPLE ON THE HILL', sub: 'ทำบุญ · ขอพร', body: stub('ในเกมจริงพาไปทำบุญและอีเวนต์') }),
  pets: () => ({ t: 'มุมสัตว์เลี้ยง', e: 'CAMP PETS', sub: 'ให้อาหาร · เล่นด้วย', body: stub('ในเกมจริงพาไปหน้าสัตว์เลี้ยง') }),
  cafe: () => ({ t: 'คาเฟ่มะลิ', e: 'DATE SPOT', sub: 'คนรู้จัก · นัดเดต', body: stub('ในเกมจริงพาไปหน้าคนรู้จักและนัดเดต') }),
  market: () => ({ t: 'ตลาดนัด', e: 'NIGHT MARKET', sub: 'ร้านค้า · ของขวัญ', body: stub('ในเกมจริงพาไปร้านค้าและซื้อของขวัญ') }),
  ghost: () => ({ t: 'ศาลนางตานี', e: 'SPIRIT SHRINE', sub: 'เรื่องผียามค่ำ', body: stub('จุดของเนื้อเรื่องผีนางตานี') }),
  radio: () => ({ t: 'คลื่นวิทยุยามดึก', e: 'RADIO QUIZ', sub: 'รายการตอบคำถาม', body: stub('จุดของรายการวิทยุตอบคำถาม') }),
  stars: () => ({ t: 'ดูดาวริมคลอง', e: 'STARGAZING', sub: 'นัดคุยยามค่ำ', body: stub('จุดนัดคุยกับสาว ๆ ตอนกลางคืน') }),
  boat: () => ({ t: 'ท่าเรือ', e: 'COMING SOON', sub: 'ล็อกไว้', body: empty('ฟีเจอร์ในอนาคต') }),
  checkin: () => ({ t: 'เช็กอินรายวัน', e: 'DAILY CHECK-IN', sub: 'มาทุกวันรับของ', body: stub('ในเกมจริงคือระบบรางวัลรายวันที่มีอยู่แล้ว') }),
  mail: () => ({ t: 'จดหมาย', e: 'MAIL', sub: `${(G.mail || []).filter(m => !m.done).length} ฉบับยังไม่ได้อ่าน`, body: (G.mail || []).slice(-8).reverse().map(m => row(m.title || m.t || m.from || 'จดหมาย', m.body ? String(m.body).slice(0, 60) : '', m.done ? '' : '<b class="warn">ใหม่</b>')).join('') || empty('ยังไม่มีจดหมาย') }),
  people: () => ({ t: 'คนรู้จัก', e: 'PEOPLE', sub: 'นักมวยและคนที่สนิท', body: roster().map(f => row(f.name, `ความไว้ใจ ${Math.round(f.trust || 0)} · สนิท ${Math.round(f.bond || 0)}`, '')).join('') }),
  cal: () => ({ t: 'ตารางสัปดาห์', e: 'SCHEDULE', sub: `สัปดาห์ ${G.week}`, body: (G.bookings || []).map(b => row(`${name(b.a)} vs ${name(b.b)}`, `สัปดาห์ ${b.week}`, '')).join('') || empty('ยังไม่มีนัดในตาราง') }),
  settings: () => ({ t: 'ตั้งค่า', e: 'SETTINGS', sub: '', body: stub('ในเกมจริงคือหน้าตั้งค่าเดิม') }),
};
let busy = false;
function open(k, x, y, zoom = true) {
  if (busy) return; busy = true;
  const p = PAGE[k](), el = $('#page');
  el.querySelector('h1').textContent = p.t; el.querySelector('.en').textContent = p.e; el.querySelector('.sub').textContent = p.sub; el.querySelector('.body').innerHTML = p.body;
  el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
  document.body.classList.add('flying');
  if (zoom && !REDUCED) { sc.style.transformOrigin = `${x}px ${y}px`; sc.classList.add('zoom'); }
  setTimeout(() => { el.classList.add('open'); el.querySelector('.back').focus({ preventScroll: true }); }, zoom && !REDUCED ? 300 : 0);
}
function close() {
  const el = $('#page'); el.classList.remove('open');
  setTimeout(() => { sc.classList.remove('zoom'); document.body.classList.remove('flying'); busy = false; }, REDUCED ? 0 : 260);
}
$('#page .back').onclick = close;
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#page').classList.contains('open')) close(); });
document.querySelectorAll('[data-page]').forEach(b => b.addEventListener('click', () => { const r = b.getBoundingClientRect(); open(b.dataset.page, r.left + r.width / 2, r.top + r.height / 2, false); }));

/* ---------- HUD + girl of the day ---------- */
function hud() {
  $('#wk').textContent = G.week; $('#cash').textContent = baht(G.cash); $('#rep').textContent = G.rep || 0; $('#src').textContent = SRC;
  const T = todo(); const n = Object.keys(T).length;
  $('#kru-t').textContent = n ? (T.gym ? `ยังไม่ยืนยันโปรแกรมฝึก ${T.gym} คน` : T.dorm ? 'ยังไม่ได้เลือกกิจกรรมค่ายนะ' : 'ยังไม่มีไฟต์ในตาราง') : 'ทำครบแล้ว จบสัปดาห์ได้เลย';
  const mail = (G.mail || []).filter(m => !m.done).length; const mn = $('#mailn'); if (mn) mn.textContent = mail || '';
}
(() => { const g = $('#girl'), gb = $('#girl .bub'); let sx = null, dx = 0;
  const bye = () => { g.classList.add('gone'); document.body.classList.add('nogirl'); };
  gb.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sx = e.clientX; dx = 0; gb.setPointerCapture(e.pointerId); g.style.transition = 'none'; });
  gb.addEventListener('pointermove', e => { if (sx == null) return; dx = Math.max(0, e.clientX - sx); g.style.transform = `translateX(${dx}px)`; g.style.opacity = 1 - dx / 300; });
  const end = () => { if (sx == null) return; sx = null; g.style.transition = ''; if (dx > 80) bye(); else { g.style.transform = ''; g.style.opacity = ''; } };
  gb.addEventListener('pointerup', end); gb.addEventListener('pointercancel', end);
  $('#later').onclick = bye; $('#talk').onclick = bye;
})();

/* ---------- go ---------- */
fit(); drawStars();
readSave().then(() => {
  buildSpots(); hud();
  Promise.all(Object.values(imgs).map(i => i.decode ? i.decode().catch(() => {}) : null)).then(() => { composeCamp(); drawRefl(0); });
  const q = new URLSearchParams(location.search); const s0 = q.has('y') ? +q.get('y') : 430;
  sc.scrollTop = s0 * K; frame(); setTimeout(() => document.body.classList.add('ready'), 200);
});
})();
