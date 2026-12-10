/* Muay Thai Moe — "ค่ายทั้งค่ายคือเมนู" prototype, 2D version (hub/).
   One tall picture like the reference: the camp pieces (hub/art) laid out on a 390-wide column, a native scroll with
   parallax, a night world below the canal that is the camp reflected upside down (drawn on a canvas, rippling),
   tap a place → the picture zooms toward it and the page opens as a circle from there.
   No WebGL. Reads the player's save read-only; never writes. The 3D version is kept in hub3d/. */
(() => {
const $ = s => document.querySelector(s);
const ART = 'art/';
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* v2 fix: Object.assign(el.style, {'--dx': …}) silently drops custom properties — walkers never moved, pet frames and sprite sizes were lost. */
const sty = (el, o) => { for (const k in o) { if (k.startsWith('--')) el.style.setProperty(k, o[k]); else el.style[k] = o[k]; } return el.style; };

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
/* SCALE: one rule for everything — an adult stands ~36 art px (frame 64), a child ~25 (frame 44); a door ~42, a one-storey
   hut ~110 tall, the gym (raised, two roofs) ~185, the ring 170 wide. Small props are sized to that. On phones the camera
   sits closer (≈300 of the 390 columns show), so the edges of some buildings run off screen on purpose. */
const W = 390, CAMP_TOP = 380, WATER = 1549, H = 1770;
const TOP = 150; // v2 (Man): the hills above the camp are cropped — the map is ~2.5 phone screens tall, not 3.5
const VIS_L = 48, VIS_R = 342;                   // the part of the column a phone always sees — labels live at these edges
const TREES = { // the tree kit: trunk + canopy (sizes and offsets from Codex's manifest, art px)
  big:  { t: 'tree_trunk', c: 'tree_canopy', tw: 90, th: 111, cw: 230, ch: 77, cx: -70, cy: -54 },
  mango: { t: 'tree2_trunk', c: 'tree2_canopy', tw: 60, th: 90, cw: 140, ch: 100, cx: -39, cy: -62 },
  gold: { t: 'tree3_trunk', c: 'tree3_canopy', tw: 50, th: 90, cw: 120, ch: 110, cx: -36, cy: -73 },
  frangi: { t: 'tree4_trunk', c: 'tree4_canopy', tw: 50, th: 70, cw: 110, ch: 80, cx: -33, cy: -39 },
  palm: { t: 'palm_trunk', c: 'palm_crown', tw: 30, th: 150, cw: 110, ch: 70, cx: -28, cy: -43 },
};
let TREE_EL = [], HERO_HI = null, RINGROPES = null, RINGBUSY = false, SPK = {};
let P = [], SPOTS = [], LAMPS = [], OPEN_AT = [], LAMPS_X = [];
const CARS = { songthaew: 'รถสองแถว', minibus: 'รถตู้', tourbus: 'รถบัสค่าย', limo: 'ลีมูซีน', goldvan: 'รถตู้สีทอง', rotdaeng: 'รถแดงเชียงใหม่', pinkvan: 'รถตู้ชมพูพาสเทล', bluevan: 'รถตู้น้ำเงินทะเล', tuktuk: 'รถตุ๊กตุ๊กส้ม', yellowthaew: 'รถสองแถวเหลือง', citycar: 'รถเก๋ง E20', pickup: 'กระบะแคปดีเซล', vipvan: 'รถตู้ดีเซลวีไอพี', evsuv: 'รถยนต์ไฟฟ้า SUV', evvan: 'รถตู้ไฟฟ้า' };
const FULL = new URLSearchParams(location.search).get('full') !== '0';
const FULL_FAC = { gym: 3, ring: 1, dorm: 2, van: 1, recovery: 1, kitchen: 1, sauna: 1, clinic: 1, video: 1, classroom: 1, shop: 1, shrine: 1, brand: 1, hill: 1, lights: 1 };
function carOf() { const qc = new URLSearchParams(location.search).get('car'); if (qc) return qc === 'none' ? '' : qc; const d = (G.decor || {}).vehicle; if (d && d !== 'none' && CARS[d]) return d; if (FULL) return 'songthaew'; const v = (G.fac || {}).van || 0; return v >= 2 ? 'minibus' : v >= 1 ? 'songthaew' : ''; }
// where the camp grows: [facility, x, ground y, width]  — a staked-out plot until it is built
// [facility, x, ground y, w, h] — Codex round-4 buildings (fac_<k>_1), level 1
const PLOTS = [['recovery', 150, 912, 95, 58], ['kitchen', 250, 912, 95, 53], ['sauna', 88, 912, 60, 65], ['clinic', 56, 1372, 95, 64], ['video', 236, 1376, 96, 80],
  ['classroom', 100, 404, 110, 80], ['shop', 22, 404, 70, 61], ['shrine', 156, 826, 40, 85], ['brand', 48, 1046, 80, 72]];
const plotArt = k => 'fac_' + (k === 'shrine' ? 'shrine_porkae' : k) + '_1';
const FX = { sauna: ['เรือนอบสมุนไพร', 'ฟื้นความล้าเพิ่ม'], classroom: ['ลานสอนคอร์ส', 'รับนักเรียนคอร์สได้มากขึ้น'], shop: ['ร้านของที่ระลึก', 'รายได้จากของที่ระลึกทุกสัปดาห์'], shrine: ['ศาลพ่อแก่ประจำค่าย', 'ไหว้ครูทุกเช้า ใจนักมวยนิ่งขึ้น'], brand: ['ป้ายค่าย', 'คนรู้จักค่ายมากขึ้น'], recovery: ['ห้องฟื้นฟู · อ่างน้ำแข็ง', 'ฟื้นความล้า +5/สัปดาห์ ต่อระดับ'], kitchen: ['ครัวโภชนาการ', 'ฟื้นความล้าเพิ่ม · นักมวยอิ่มท้อง'], clinic: ['คลินิกกายภาพ', 'หายเจ็บเร็วขึ้น'], video: ['ห้องดูเทปวิเคราะห์', 'ความพร้อมก่อนไฟต์ดีขึ้น'] };
function plan() {
  const F = FULL ? Object.assign({}, G.fac, FULL_FAC) : (G.fac || {}), lv = FULL ? 3 : campLv();
  const gym = ['gym_1', 'gym_2', 'gym_3'][lv - 1], GS = { gym_1: [200, 185], gym_2: [205, 193], gym_3: [230, 235] }[gym];
  const ring = 'ring_1', RS = [119, 97]; // open ring, no roof (Man) — upgrades show in the ring's colours later
  const bunk = (F.dorm || 0) >= 2 ? 'bunk_2' : 'bunk_1', BS = bunk === 'bunk_2' ? [160, 117] : [150, 114];
  const base = { gym: 614, ring: 608, low: 826 };     // ground lines of the camp patches
  const RB = { x: 302 - RS[0] / 2, y: base.ring - RS[1], w: RS[0], h: RS[1], floor: ring === 'ring_2' ? .8 : .64 };
  P = [
    ['bg_hills', 0, 0, 390, 413, 'hill'],
    ['temple', 150, 262, 92, 116, 'hill'], // smaller, sits on the last ridge just above the camp
    ['ground_camp', 0, CAMP_TOP, 390, 585, 'ground'],
    ['grass_edge_top', 0, CAMP_TOP - 26, 390, 39, 'ground'],
    ['ground_road', 0, 952, 390, 585, 'ground'],
    [gym, 112 - GS[0] / 2 + 8, base.gym - GS[1], GS[0], GS[1], 'camp'],
    ['prop_kick_post', 214, 548, 36, 57, 'camp'],
    [ring, 302 - RS[0] / 2, base.ring - RS[1], RS[0], RS[1], 'camp'],
    [ring + '_ropes', 302 - RS[0] / 2, base.ring - RS[1], RS[0], RS[1], 'camp'],
    ['prop_tyres', 172, 580, 40, 44, 'camp'],
    ['prop_ice_bucket', 360, 592, 26, 28, 'camp'],
    ['trophy_hut', 10, 612, 100, 101, 'camp'],
    ['platform', 128, 672, 140, 34, 'camp'],
    ['prop_pet_bowl_and_bed', 196, 732, 46, 25, 'camp'],
    ['office_1', 10, base.low - 113, 110, 113, 'camp'],
    ['prop_earthen_water_jar', 122, 790, 38, 41, 'camp'],
    [bunk, 278 - BS[0] / 2, base.low - BS[1], BS[0], BS[1], 'camp'],
    ['fence_bamboo', -20, 930, 120, 24, 'camp'], ['fence_bamboo', 290, 930, 120, 24, 'camp'],
    ['gate', 135, 932, 120, 118, 'camp'],
    ['fan_wall', 44, 1066, 170, 61, 'camp'],
    ['board', 290, 1072, 46, 51, 'camp'],
    ['mailbox', 344, 1084, 21, 42, 'camp'],
    ['stall_1', 46, 1176, 76, 70, 'camp'],
    ['stall_2', 112, 1170, 76, 76, 'camp'],
    ['bus_stop', 226, 1150, 120, 107, 'camp'],
    ['lamp_post', 126, 1000, 16, 56, 'camp'], ['lamp_post', 250, 1000, 16, 56, 'camp'], ['lamp_post', 196, 1330, 16, 56, 'camp'],
    ['ground_bank', 0, 1512, 390, 56, 'pier'],
    ['banana_shrine', 226, 1382, 130, 146, 'camp'],
    ['cafe', 40, 1372, 170, 163, 'camp'],
    ['boat', 70, 1630, 140, 39, 'water'], ['boat', 230, 1700, 120, 33, 'water'],
  ];
  // trees and plants: [kind, x of the trunk's foot, y of the ground]  (the canopy sways, leaves fall)
  P.ringBox = RB;
  const car = carOf(); P.car = car;
  if (car) { const W0 = { songthaew: 193, minibus: 214, tourbus: 196, pickup: 228, tuktuk: 162 }[car] || 200, w = Math.min(86, W0 * .5), h = w * 105 / W0; P.push(['../../a/camp/car_' + car, 344 - w, 1050 - h, w, h, 'camp']); LAMPS_X.push([348, 1050 - h * .5, 1050, .7]); }
  else P.push(['?van|ที่จอดรถ', 280, 1012, 74, 36, 'camp']);
  P.plots = PLOTS.map(([k, x, gy, w, h]) => ({ k, x, gy, w, h, lv: F[k] || 0 }));
  P.plots.forEach(o => { if (o.lv) P.push([plotArt(o.k), o.x, o.gy - o.h, o.w, o.h, 'camp']); });
  P.trees = [['big', 302, 506], ['mango', 18, 520], ['gold', 372, 830], ['frangi', 34, 930], ['mango', 20, 1010], ['gold', 372, 1060], ['frangi', 22, 1300], ['palm', 368, 1520], ['palm', 18, 1530]];
  P.plants = [['bush_3', 366, 990, 52, 38], ['banana_clump', 344, 860, 80, 85], ['banana_clump', -26, 1380, 80, 85], ['bush_2', 160, 470, 60, 30]];
  // in front of everything, blurred, moving faster than the scene
  // v2 (Man): foreground leaves only at the very edges, never over a building, a label or a tap area
  P.front = [['fg_leaves_l', -128, 700, 170, 255], ['fg_leaves_r', 352, 1180, 160, 233]];
  const L = VIS_L, R = VIS_R;
  SPOTS = [ // [spot, hit x,y,w,h, label edge y, side, Thai, English]
    ['shrine', 150, 262, 92, 116, 290, 'r', 'ทำบุญ', 'MERIT'],
    ['gym', 12, base.gym - GS[1], GS[0], GS[1], base.gym - GS[1] + 30, 'l', 'ฝึกซ้อม', 'TRAINING'],
    ['ring', 302 - RS[0] / 2, base.ring - RS[1], RS[0], RS[1], base.ring - RS[1] * .35, 'r', 'หาไฟต์', 'FIGHTS'],
    ['trophy', 10, 612, 100, 101, 636, 'l', 'ถ้วยรางวัล', 'TROPHIES'],
    ['yard', 128, 650, 140, 70, 664, 'r', 'กิจกรรมค่าย', 'ACTIVITY'],
    ['pets', 184, 716, 72, 52, 0, '', 'สัตว์เลี้ยง', 'PETS'],
    ['office', 10, base.low - 113, 110, 113, base.low - 62, 'l', 'จัดการค่าย', 'MANAGE CAMP'],
    ['dorm', 278 - BS[0] / 2, base.low - BS[1], BS[0], BS[1], base.low - 62, 'r', 'นักมวยของค่าย', 'FIGHTERS'],
    ['fans', 44, 1066, 170, 61, 1058, 'l', 'แฟนคลับ', 'FANS'],
    ['van', 262, 990, 110, 64, 1000, 'r', 'รถค่าย', 'CAMP VAN'],
    ['board', 284, 1066, 90, 64, 1094, 'r', 'สมุดเควส', 'QUESTS'],
    ['market', 46, 1164, 142, 82, 1166, 'l', 'ซื้อของ', 'SHOP · GIFTS'],
    ['cafe', 40, 1372, 170, 163, 1400, 'l', 'คาเฟ่มะลิ', 'CAFE'],
    ['ghost', 226, 1382, 130, 146, 1404, 'r', 'ศาลนางตานี', 'SPIRIT SHRINE'],
  ];
  // night lights, as a rural camp has them: bare bulbs hanging under the eaves, lamp posts, string lights.
  // [x, y of the bulb, y of the ground below it, strength (near = stronger)]
  const gx = 112 + 8, gy = base.gym - GS[1];
  LAMPS = [
    [gx - 60, gy + GS[1] * .5, base.gym, 1], [gx + 2, gy + GS[1] * .48, base.gym, 1.1], [gx + 62, gy + GS[1] * .5, base.gym, 1],
    [302, base.ring - RS[1] * .9, base.ring, .9],
    [64, 630 + 34, 713, .8], [70, base.low - 74, base.low, .9], [246, base.low - 80, base.low, .9], [314, base.low - 80, base.low, .9],
    [134, 1004, 1052, 1.2], [258, 1004, 1052, 1.2], [204, 1334, 1386, 1.1],
    [86, 1186, 1246, .9], [148, 1180, 1246, .9], [286, 1170, 1257, .8],
    [86, 1422, 1535, 1.2], [168, 1422, 1535, 1.2], [292, 1430, 1528, .7],
    [196, 326, 378, .4], ...LAMPS_X,
  ];
}
// lit openings, in each piece's own 2x pixels [x, y, w, h, kind]
const OPEN = {
  office_1: [[38, 108, 64, 52], [142, 112, 36, 80, 'door']],
  bunk_1: [[60, 76, 40, 34], [210, 76, 40, 34], [128, 82, 44, 76, 'door']],
};
const BULBS = [];
const PUDDLES = [[150, 720, 60, 12], [90, 862, 46, 10], [196, 1060, 70, 14], [170, 1200, 56, 11], [214, 1320, 80, 15], [140, 1460, 50, 10]];
const MINOR = new Set(['trophy', 'pets', 'fans', 'board', 'shrine', 'yard', 'ghost', 'cafe']);

/* ---------- build ---------- */
const world = $('#world'), sizer = $('#sizer'), sc = $('#scroller');
const layers = {};
['sky', 'hill', 'ground', 'wet', 'camp', 'canopy', 'bank', 'night', 'water', 'pier', 'grade', 'lit', 'fx', 'front', 'tags'] /* the boardwalk stays above the water; the people on it are moved onto it after depth sorting */.forEach(k => { const d = document.createElement('div'); d.className = 'L L-' + k; world.appendChild(d); layers[k] = d; });
const imgs = {};
function place(f, x, y, w, h, L, cls) { const i = new Image(); i.src = ART + f + '.webp'; i.alt = ''; i.decoding = 'async'; i.className = 'pc pc-' + f + (cls ? ' ' + cls : ''); sty(i, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); layers[L].appendChild(i); return i; }
const PETAL = { big: ['#6f9a3a', 2, 'leaf'], mango: ['#5e8f33', 2, 'leaf'], gold: ['#f6cf3a', 6, 'petal'], frangi: ['#fff6e6', 5, 'petal'], palm: [null, 0] };
function petals(t, kind) { // a few soft pieces drifting down from the canopy only, smooth, no sprite steps
  layers.fx.querySelectorAll(`.ptl[data-t="${t.n}"]`).forEach(e => e.remove());
  const K0 = kind || t.k, T = TREES[K0] || TREES.big, [col, num, shape] = PETAL[K0] || PETAL.big; if (!col) return;
  const cx = t.x - T.tw / 2 + T.cx, cy = t.gy - T.th + T.cy;
  for (let i = 0; i < num; i++) { const e = document.createElement('i'); e.className = 'ptl day ' + shape; e.dataset.t = t.n;
    sty(e, { left: (cx + 12 + Math.random() * (T.cw - 24)) + 'px', top: (cy + T.ch * .45) + 'px', background: col, '--fall': (T.ch * .9 + 40) + 'px', '--sway': (8 + Math.random() * 12) * (Math.random() < .5 ? -1 : 1) + 'px', animationDuration: (6 + Math.random() * 4) + 's', animationDelay: -(Math.random() * 9) + 's' });
    layers.fx.appendChild(e); }
}
function motes() { // by day: dust in the sun near the yard; by night: fireflies by the trees and the water
  const add = (cls, x, y, n, sp) => { for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = cls; sty(e, { left: (x + Math.random() * sp) + 'px', top: (y + Math.random() * 90) + 'px', animationDuration: (5 + Math.random() * 5) + 's', animationDelay: -(Math.random() * 8) + 's' }); layers.lit.appendChild(e); } };
  add('mote day', 110, 600, 6, 180); add('mote day', 40, 1140, 4, 280);
  add('ffly nite', 260, 420, 6, 120); add('ffly nite', 0, 860, 6, 140); add('ffly nite', 300, 1040, 5, 80); add('ffly nite', 20, 1420, 6, 350);
}
function buildScene() {
  plan();
  P.forEach(([f, x, y, w, h, L], n) => {
  const box = { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' };
  if (f[0] === '?') { const [k, t] = f.slice(1).split('|'); const d = document.createElement('div'); d.className = 'ph ph-' + k; d.textContent = t; sty(d, box); layers[L].appendChild(d); return; }
  const i = place(f, x, y, w, h, L === 'water' ? 'bank' : L, L === 'water' ? 'drift' : ''); if (L === 'water') i.style.animationDelay = -n + 's'; if (!imgs[f]) imgs[f] = i; });
  // trees: trunk on the ground, canopy on top; each sways on its own beat and drops leaves
  P.trees.forEach(([k, x, gy], n) => { const T = TREES[k]; const tx = x - T.tw / 2, ty = gy - T.th;
    const layer = gy < 700 ? 'camp' : 'camp';
    place(T.t, tx, ty, T.tw, T.th, layer); const c = place(T.c, tx + T.cx, ty + T.cy, T.cw, T.ch, 'canopy', 'sway'); c.style.animationDelay = -(n * 1.7) + 's'; c.style.animationDuration = (5 + (n % 3)) + 's';
    TREE_EL.push({ k, x, gy, n }); if (0) { const lf = document.createElement('i'); lf.className = 'leaves'; sty(lf, { left: tx + T.cx + 'px', top: ty + T.cy + 'px', width: T.cw + 'px', height: T.ch * 2.4 + 'px', backgroundImage: `url(${A2}camp/leaf_plain.webp)`, animationDelay: -(n * .5) + 's' }); layers.fx.appendChild(lf);
    } if (!imgs[T.t]) imgs[T.t] = layers.camp.lastChild; });
  TREE_EL.forEach(t => petals(t));
  motes();
  P.plants.forEach(([f, x, y, w, h], n) => { const i = place(f, x, y, w, h, 'camp', 'breeze'); i.style.animationDelay = -(n * .8) + 's'; });
  P.front.forEach(([f, x, y, w, h], n) => { const i = place(f, x, y, w, h, 'front', 'breeze'); i.style.animationDelay = -(n * 1.1) + 's'; });
  [...layers.camp.children].sort((a, b) => (parseFloat(a.style.top) + parseFloat(a.style.height)) - (parseFloat(b.style.top) + parseFloat(b.style.height))).forEach(e => layers.camp.appendChild(e));
  world.style.setProperty('--water', WATER + 'px'); world.style.setProperty('--H', H + 'px');
}
// lit windows and doors: a warm fill that keeps the texture (colour-dodge), a halo, and light spilling onto the ground
function buildWindows() {
  P.forEach(([f, x, y, w, h]) => { (OPEN[f] || []).forEach(([ox, oy, ow, oh, kind], i) => {
    const k = w / (imgs[f] && imgs[f].naturalWidth ? imgs[f].naturalWidth : w * 2); // css px per 2x px
    const X = x + ox * k, Y = y + oy * k, Wd = ow * k, Hd = oh * k;
    // the lit opening is the piece's own pixels there, warmed and brightened, so frames, bars and things inside still show
    const img = imgs[f], cv = document.createElement('canvas'); cv.width = ow; cv.height = oh; cv.className = 'win ' + (kind || 'w');
    const g = cv.getContext('2d'); g.drawImage(img, ox, oy, ow, oh, 0, 0, ow, oh);
    g.globalCompositeOperation = 'source-atop'; const lg = g.createLinearGradient(0, 0, 0, oh); lg.addColorStop(0, 'rgba(255,214,150,.72)'); lg.addColorStop(1, 'rgba(255,150,70,.62)'); g.fillStyle = lg; g.fillRect(0, 0, ow, oh);
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = 'rgba(255,176,90,.9)'; g.fillRect(0, 0, ow, oh); // dark gaps glow too
    sty(cv, { left: X + 'px', top: Y + 'px', width: Wd + 'px', height: Hd + 'px', animationDelay: -(i * .9 + x % 7) + 's' }); layers.lit.appendChild(cv);
    const halo = document.createElement('i'); halo.className = 'halo'; sty(halo, { left: X - Wd * .4 + 'px', top: Y - Hd * .5 + 'px', width: Wd * 1.8 + 'px', height: Hd * 2 + 'px' }); layers.lit.appendChild(halo);
    const spill = document.createElement('i'); spill.className = 'spill'; const by = y + h; sty(spill, { left: X - Wd * .25 + 'px', top: by - 4 + 'px', width: Wd * 1.5 + 'px', height: Math.min(60, Wd * .45) + 'px' }); layers.lit.appendChild(spill);
  }); });
  // each bulb: a hot core, a bloom around it, a soft cone of light down to the ground and a pool where it lands; it sways a little on its wire and flickers
  LAMPS.forEach(([lx, ly, gy, k], i) => {
    const L = document.createElement('i'); L.className = 'lamp'; sty(L, { left: lx + 'px', top: ly + 'px', '--k': k, '--drop': (gy - ly) + 'px', animationDelay: -(i * .37) + 's', animationDuration: (2.6 + (i % 5) * .45) + 's' });
    L.innerHTML = '<b class="cone"></b><b class="bloom"></b><b class="core"></b>'; layers.lit.appendChild(L);
    const pool = document.createElement('i'); pool.className = 'pool'; sty(pool, { left: lx - 34 * k + 'px', top: gy - 9 * k + 'px', width: 68 * k + 'px', height: 18 * k + 'px', animationDelay: L.style.animationDelay, animationDuration: L.style.animationDuration }); layers.lit.appendChild(pool);
  });
  PUDDLES.forEach(([px, py, pw, ph]) => { const d = document.createElement('i'); d.className = 'puddle'; sty(d, { left: px + 'px', top: py + 'px', width: pw + 'px', height: ph + 'px' }); layers.wet.appendChild(d); });
}
// the old round glows stay only for lamps that have no window art
if (0) LIGHTS.forEach(([x, y, r], i) => { const g = document.createElement('i'); g.className = 'glow'; sty(g, { left: x - r + 'px', top: y - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px', animationDelay: -i * .7 + 's' }); layers.fx.appendChild(g); });
// dust in the sun over the camp, fireflies and krathong in the night
for (let i = 0; i < 14; i++) { const d = document.createElement('i'); d.className = 'mote'; sty(d, { left: (20 + (i * 53) % 350) + 'px', top: (340 + (i * 97) % 420) + 'px', animationDelay: -(i * .9) + 's', animationDuration: 6 + i % 4 + 's' }); layers.fx.appendChild(d); }
for (let i = 0; i < 10; i++) { const d = document.createElement('i'); d.className = 'fly'; sty(d, { left: (10 + (i * 61) % 370) + 'px', top: (WATER + 30 + (i * 131) % 150) + 'px', animationDelay: -(i * .6) + 's' }); layers.fx.appendChild(d); }
for (let i = 0; i < 5; i++) { const d = document.createElement('i'); d.className = 'krt'; sty(d, { left: (16 + (i * 83) % 350) + 'px', top: (WATER + 40 + (i * 157) % 140) + 'px', animationDelay: -(i * 1.3) + 's', animationDuration: 9 + i % 5 + 's' }); layers.fx.appendChild(d); }
// the dive hint just under the water line
if (0) { const d = document.createElement('div'); d.className = 'dive'; d.style.top = (WATER + 70) + 'px'; d.innerHTML = 'NIGHT IS COMING<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M6 6l6 6 6-6M6 13l6 6 6-6"/></svg>'; layers.tags.appendChild(d); }
// labels and tap areas
function buildSpots() {
  const T = todo();
  // every label sits on its own building: main menus are cream pills, small places are quiet chips, pets just a paw bubble
  const placed = [];
  SPOTS.forEach(([k, x, y, w, h, ly, al, th, en]) => {
    const hit = document.createElement('button'); hit.className = 'hit'; hit.setAttribute('aria-label', th); sty(hit, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    const go = e => { const r = (e && e.currentTarget || hit).getBoundingClientRect(); open(k, r.left + r.width / 2, r.top + r.height / 2); };
    hit.onclick = go;
    const tag = document.createElement('button'); tag.dataset.k = k; tag.tabIndex = -1; tag.setAttribute('aria-hidden', 'true'); tag.onclick = go;
    const n = T[k], minor = MINOR.has(k) || !al;
    if (k === 'pets') { tag.className = 'lbl paw'; tag.innerHTML = '<svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="9" r="2.4"/><circle cx="10" cy="5" r="2.4"/><circle cx="14" cy="5" r="2.4"/><circle cx="18" cy="9" r="2.4"/><path d="M12 11c-3 0-6 4-6 6.5 0 1.6 1.4 2.5 3 2.5 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.6 0 3-.9 3-2.5 0-2.5-3-6.5-6-6.5z"/></svg>'; }
    else if (minor) { tag.className = 'lbl minor'; tag.innerHTML = `<b>${th}</b>${n ? `<i class="n">${n}</i>` : ''}`; }
    else { tag.className = 'lbl tag2 c'; tag.innerHTML = `<span class="th">${th}${n ? `<i class="n">${n}</i>` : ''}</span><span class="en">${en}</span>`; }
    const cx = Math.max(VIS_L + 34, Math.min(VIS_R - 34, x + w / 2));
    const cy = k === 'ring' ? y - 20 : k === 'van' ? y - 4 : k === 'pets' ? y + 30 : y + (minor ? 8 : 12); // the name always sits on the roof / top of its building
    sty(tag, { left: cx + 'px', top: cy + 'px' });
    layers.tags.append(hit, tag); placed.push(tag);
  });
  // keep labels from touching: walk down the page and nudge any label that overlaps one above it
  const settle = () => { const box = t => ({ l: parseFloat(t.style.left) - t.offsetWidth / 2, r: parseFloat(t.style.left) + t.offsetWidth / 2, t: parseFloat(t.style.top) - t.offsetHeight / 2, b: parseFloat(t.style.top) + t.offsetHeight / 2 });
    placed.forEach(t => { const half = t.offsetWidth / 2, x = parseFloat(t.style.left); t.style.left = Math.max(VIS_L + half + 4, Math.min(VIS_R - half - 4, x)) + 'px'; }); // keep every label fully on a phone screen
    placed.sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top));
    for (let i = 0; i < placed.length; i++) for (let j = 0; j < i; j++) { const A = box(placed[j]), B = box(placed[i]); if (B.l < A.r + 4 && B.r > A.l - 4 && B.t < A.b + 3 && B.b > A.t - 3) placed[i].style.top = (parseFloat(placed[i].style.top) + (A.b + 3 - B.t)) + 'px'; } };
  requestAnimationFrame(settle); setTimeout(settle, 700); if (document.fonts) document.fonts.ready.then(settle);
}

/* ---------- the living camp: falling leaves, a swinging bag, fighters at work, coach, kids (game sprite sheets: 4 frames x 6 rows) ---------- */
const ROW = { idle: 0, guard: 1, walk: 2, punch: 3, knee: 4, win: 5 };
const A2 = '../a/';
function leaves() { const d = document.createElement('i'); d.className = 'leaves'; sty(d, { left: '196px', top: '270px', width: '230px', height: '295px', backgroundImage: `url(${A2}camp/leaf_plain.webp)` }); layers.fx.appendChild(d); }
function sprite(sheet, x, y, size, rows, opt = {}) {
  const d = document.createElement('i'); d.className = 'spr' + (opt.cls ? ' ' + opt.cls : '');
  sty(d, { left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px', backgroundImage: `url(${A2}${sheet}_sheet.webp)`, backgroundSize: `${size * 4}px ${size * 6}px`, '--fs': size + 'px', animationDuration: (opt.fps ? 4 / opt.fps : .6) + 's' });
  if (opt.flip) d.style.transform = 'scaleX(-1)';
  let i = 0; const set = () => { d.style.backgroundPositionY = -ROW[rows[i % rows.length]] * size + 'px'; i++; };
  set(); if (rows.length > 1 && !REDUCED) setInterval(set, opt.every || 1200);
  (opt.layer || layers.people).appendChild(d); return d;
}
let KIDN = 0; const kidRng = (() => { let a = 4242; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
function kidStrip() { if (typeof CHIBI === 'undefined') return null; const look = CHIBI.random(kidRng); const c = document.createElement('canvas'); c.width = 48; c.height = 32; const g = c.getContext('2d'); g.drawImage(CHIBI.canvasFor(look, { dy: 0 }), 0, 0); g.drawImage(CHIBI.canvasFor(look, { dy: 1 }), 24, 0); return c.toDataURL(); }
function kid(x, y, opt = {}) { const src = kidStrip(); const w = opt.w || 22, h = w * 32 / 24; const d = document.createElement('i'); d.className = 'kidc ' + (opt.cls || ''); sty(d, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', backgroundImage: src ? `url(${src})` : 'none', backgroundSize: `${w * 2}px ${h}px`, animationDuration: (opt.fps ? 2 / opt.fps : .5) + 's', animationDelay: -(KIDN++ * .13) + 's' }); if (opt.flip) d.style.transform = 'scaleX(-1)'; (opt.layer || layers.people).appendChild(d); return d; }
function kidWalker(x0, x1, y, dur, cls) { if (x1 < x0) [x0, x1] = [x1, x0]; const w = document.createElement('i'); w.className = 'walker ' + (cls || ''); sty(w, { left: x0 + 'px', top: y + 'px', '--dx': (x1 - x0) + 'px', animationDuration: dur + 's', animationDelay: -Math.random() * dur + 's' });
  const k = kid(0, 0, { layer: w, fps: 6 }); k.classList.add('turn'); k.style.setProperty('--turn', dur + 's'); k.style.animationDuration = `${2 / 6}s, ${dur}s`; k.style.animationDelay = '0s, ' + w.style.animationDelay; layers.people.appendChild(w); return w; }
const ADULTS = ['staff_som', 'staff_wit', 'staff_noina', 'staff_tong', 'staff_yai', 'staff_paeng', 'staff_oi', 'staff_tui', 'staff_wilai', 'staff_nok'];
/* ---------- v3 (Man): routines like the living camp in the main game ----------
   Everyone wanders their own patch the way src/pixel.js wander() does — walk to a spot, stop, look around, walk on —
   people who meet stop, turn to each other and chat; fighters rotate bag → ring → road → bench; at night a krasue
   sometimes floats across the field and whoever sees it yelps. One requestAnimationFrame drives it all. */
const ACTORS = []; window.HUB_ACTORS = ACTORS;
function actor(sheet, size, zone, cls, extra = {}) {
  const w = document.createElement('i'); w.className = 'actor ' + (cls || '');
  const s = sprite(sheet, 0, 0, size, ['idle'], { layer: w, fps: 8 });
  const a = Object.assign({ el: w, spr: s, size, zone, x: zone.x0 + Math.random() * (zone.x1 - zone.x0), y: zone.y0 + Math.random() * (zone.y1 - zone.y0), tx: 0, ty: 0, mode: 'pause', until: performance.now() + Math.random() * 3000, face: Math.random() < .5 ? 1 : -1, row: 'idle', speed: 20 + Math.random() * 10, talkT: 0 }, extra);
  layers.people.appendChild(w); ACTORS.push(a); placeA(a); return w;
}
function rowA(a, r) { if (a.row === r) return; a.row = r; a.spr.style.backgroundPositionY = -ROW[r] * a.size + 'px'; }
function placeA(a) { a.el.style.left = a.x.toFixed(1) + 'px'; a.el.style.top = a.y.toFixed(1) + 'px'; a.el.style.zIndex = Math.round(a.y); a.spr.style.transform = a.face < 0 ? 'scaleX(-1)' : '';
  if (a.mark) { a.mark.style.left = (a.x - a.size / 2 - 4) + 'px'; a.mark.style.top = (a.y - a.size - 14) + 'px'; } }
function walker(sheet, x0, x1, y, size, dur, cls) { if (x1 < x0) [x0, x1] = [x1, x0]; return actor(sheet, size, { x0, x1, y0: y - 5, y1: y + 5 }, cls); }
function goA(a, x, y) { a.tx = x; a.ty = y; a.mode = 'walk'; rowA(a, 'walk'); a.face = x >= a.x ? 1 : -1; }
function pauseA(a, ms, row) { a.mode = 'pause'; a.until = performance.now() + ms; rowA(a, row || (Math.random() < .25 ? 'guard' : 'idle')); }
// fighters: a little training day — stations in world feet coordinates
let STN = null;
function stations() { if (STN) return STN; const rb = P.ringBox, fy = rb.y + rb.h * rb.floor;
  STN = { bag: [{ x: 232, y: 706, face: -1, rows: ['knee', 'punch'] }, { x: 172, y: 710, face: 1, rows: ['punch', 'knee'] }],
    ring: [{ x: rb.x + rb.w * .38, y: fy, face: 1, rows: ['guard', 'punch', 'guard', 'knee'], ring: 1 }, { x: rb.x + rb.w * .62, y: fy, face: -1, rows: ['guard', 'knee', 'guard', 'punch'], ring: 1 }],
    road: [{ x: 60, y: 880, run: [60, 320] }], bench: [{ x: 268, y: 854, face: -1, rows: ['idle'] }, { x: 302, y: 856, face: -1, rows: ['idle', 'win', 'idle'] }] };
  STN.all = Object.entries(STN).flatMap(([k, L]) => L.map(v => (v.kind = k, v))); return STN; }
const PLAN = ['bag', 'ring', 'road', 'bench', 'bag', 'ring'];
function fighterActor(sheet, size, first, cls, her) { const S = stations(); const a = { fighter: 1, plan: (PLAN.indexOf(first) + 6) % 6, at: null };
  actor(sheet, size, { x0: 40, x1: 340, y0: 700, y1: 900 }, cls, a); const A0 = ACTORS[ACTORS.length - 1]; nextJob(A0); A0.x = A0.tx; A0.y = A0.ty; placeA(A0); return A0; }
function freeStn(kind) { const L = stations()[kind]; return L.find(st => !ACTORS.some(o => o.at === st || o.going === st)); }
function nextJob(a) { for (let i = 0; i < 6; i++) { const kind = PLAN[(a.plan + i) % 6]; const st = kind === 'road' ? stations().road[0] : freeStn(kind); if (st) { a.plan = (a.plan + i + 1) % 6; a.going = st; a.at = null; goA(a, st.run ? st.run[0] : st.x, st.y); return; } } pauseA(a, 3000); }
function stepA(a, now, dt) {
  if (a.mode === 'talk') { if (now > a.until) { a.mode = 'pause'; a.until = now + 800; } return; }
  if (a.mode === 'walk') { const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), v = (a.run ? 46 : a.speed) * dt;
    if (d <= v) { a.x = a.tx; a.y = a.ty;
      if (a.fighter) { const st = a.going; if (st && st.run && !a.run) { a.run = 2 + Math.floor(Math.random() * 2); a.at = st; a.going = null; goA(a, st.run[1], st.y); return; }
        if (a.run) { a.run--; if (a.run > 0) { goA(a, a.x < 190 ? st_run()[1] : st_run()[0], a.y); return; } a.at = null; a.mode = 'next'; a.until = now + 600; rowA(a, 'idle'); return; }
        if (st) { a.at = st; a.going = null; a.mode = 'work'; a.face = st.face || a.face; a.until = now + 9000 + Math.random() * 7000; a.ri = 0; a.rowAt = 0; return; } }
      pauseA(a, 1500 + Math.random() * 4500); }
    else { a.x += dx / d * v; a.y += dy / d * v; a.face = dx >= 0 ? 1 : -1; }
    return; }
  if (a.mode === 'work') { const st = a.at; if (now > a.rowAt) { rowA(a, st.rows[a.ri++ % st.rows.length]); a.rowAt = now + (st.ring ? 1300 : 650); }
    if (now > a.until) { a.mode = 'next'; a.until = now + 400; rowA(a, 'idle'); } return; }
  if (a.mode === 'next') { if (now > a.until) nextJob(a); return; }
  if (a.mode === 'pause' && now > a.until) { if (a.fighter) { a.mode = 'next'; return; }
    if (Math.random() < .2) { a.face = -a.face; pauseA(a, 900 + Math.random() * 1400, 'idle'); return; }
    const z = a.zone; goA(a, z.x0 + Math.random() * (z.x1 - z.x0), z.y0 + Math.random() * (z.y1 - z.y0)); }
}
const st_run = () => stations().road[0].run;
// meeting and chatting: two people close together stop, turn to each other and trade a couple of lines
const MEET = {
  day: [['วันนี้ร้อนจัง', 'ไปกินน้ำแข็งใสกันไหม'], ['เห็นมะลิเตะกระสอบเมื่อเช้าไหม', 'กระสอบแทบขาด!'], ['ไฟต์ศุกร์นี้ใครขึ้นนะ', 'ได้ข่าวว่ากะทิ'], ['ขนมครกร้านป้าเปิดยัง', 'ยัง ป้าไปตลาด'],
    ['ครูแดงดุอีกแล้ว', 'ก็ใครให้มาสายล่ะ'], ['ช่วยยกกระสอบหน่อย', 'อีกแล้วเหรอ'], ['เด็ก ๆ ซ้อมกันเสียงดังจัง', 'ค่ายคึกคักดีออก'], ['ลอตเตอรี่งวดนี้ซื้อเลขอะไร', 'เลขทะเบียนรถค่าย!'], ['ฝนจะตกไหมเนี่ย', 'เมฆดำมาแล้ว']],
  nite: [['ได้ยินเสียงคิก ๆ ไหม…', 'อย่าพูดเลย ขนลุก'], ['เมื่อคืนเห็นแสงลอยข้ามทุ่ง', 'กระสือแน่ ๆ!'], ['ไปไหว้ศาลก่อนนอนนะ', 'ไหว้แล้ว ฝากนางตานีด้วย'], ['ลอยกระทงปีนี้ไปด้วยกันไหม', 'ไปสิ'],
    ['ก๋วยเตี๋ยวเรือยังเปิดไหม', 'ถึงห้าทุ่มจ้ะ'], ['ดาวเยอะจัง', 'พรุ่งนี้แดดแรงแน่'], ['ใครเปิดไฟห้องซ้อมทิ้งไว้', 'ผีมั้ง…']],
  rain: [['ฝนตกอีกแล้ว', 'ซ้อมใต้หลังคาแทน'], ['ผ้าที่ตากไว้!', 'เก็บให้แล้ว']] };
function meetTick() { const now = performance.now(); const night = document.body.classList.contains('t-night'), rain = document.body.classList.contains('rain');
  const vis = ACTORS.filter(a => !a.fighter && a.mode !== 'talk' && now - a.talkT > 20000 && a.el.offsetParent && onScreen(a.spr));
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const A = vis[i], B = vis[j]; if (Math.abs(A.x - B.x) < 120 && Math.abs(A.y - B.y) < 40) {
    const pool = MEET[rain && !night ? 'rain' : night ? 'nite' : 'day'], L = pool[Math.floor(Math.random() * pool.length)];
    const [l, r] = A.x < B.x ? [A, B] : [B, A]; [l, r].forEach(o => { o.mode = 'talk'; o.until = now + 5200; o.talkT = now; rowA(o, 'idle'); }); l.face = 1; r.face = -1;
    if (Math.abs(r.x - l.x) < 34) { l.x -= 12; r.x += 12; } placeA(l); placeA(r);
    say(l.spr, L[0]); setTimeout(() => say(r.spr, L[1]), 2300); return; } } }
// night: a krasue drifts across the field now and then; whoever is close yelps
function krasue() { const k = document.createElement('i'); k.className = 'spr nite ghost krasue'; const sz = 46;
  sty(k, { width: sz + 'px', height: sz + 'px', backgroundImage: `url(${A2}krasue_sheet.webp)`, backgroundSize: `${sz * 4}px ${sz * 6}px`, '--fs': sz + 'px', backgroundPositionY: -ROW.walk * sz + 'px', animationDuration: '.7s' });
  layers.lit.appendChild(k); const y0 = 760 + Math.random() * 420, t0 = performance.now(), dir = Math.random() < .5 ? 1 : -1, D = 14000; let yelled = false;
  const f = now => { const p = (now - t0) / D; if (p >= 1) { k.remove(); return; } const x = dir > 0 ? -50 + p * 480 : 430 - p * 480; const y = y0 + Math.sin(p * 18) * 10;
    k.style.left = x + 'px'; k.style.top = y + 'px'; k.style.transform = dir < 0 ? 'scaleX(-1)' : ''; k.style.opacity = Math.min(1, p * 6, (1 - p) * 6) * .95;
    if (!yelled && p > .35) { const near = ACTORS.find(a => a.el.offsetParent && Math.abs(a.x - x) < 140 && Math.abs(a.y - y) < 160); if (near) { yelled = true; say(near.spr, ['กระสือ!!', 'ว้ายยย! ไฟลอยได้!', 'อย่ามองตามันนะ!'][Math.floor(Math.random() * 3)]); } }
    requestAnimationFrame(f); }; requestAnimationFrame(f); }
function runLife() { if (REDUCED) return; let last = performance.now();
  const loop = now => { const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (!document.hidden && !document.body.classList.contains('flying')) ACTORS.forEach(a => { if (a.el.offsetParent || a.fighter) { stepA(a, now, dt); placeA(a); } });
    requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  setInterval(() => { if (!document.hidden) meetTick(); }, 2500);
  setInterval(() => { if (!document.hidden && document.body.classList.contains('t-night') && Math.random() < .5) krasue(); }, 22000); }
// pets use the game's own sheets (4 cols × 5 rows: walk · idle · happy · sulk · run)
const PSZ = { cat: [86, 74, [4, 2, 2, 2, 4]], dog: [97, 74, [4, 2, 2, 2, 4]], turtle: [99, 74, [4, 2, 2, 2, 4]], rooster: [84, 74, [4, 2, 3, 2, 4]], otter: [87, 74, [4, 2, 2, 2, 4]], mudlek: [84, 74, [4, 2, 2, 2, 4]] };
const PROW = { walk: 0, idle: 1, happy: 2, sulk: 3, run: 4 };
function petSpr(k, h, anim, layer) { const [fw, fh, cnt] = PSZ[k], w = Math.round(h * fw / fh), row = PROW[anim], n = cnt[row];
  const d = document.createElement('i'); d.className = 'petspr'; sty(d, { width: w + 'px', height: h + 'px', backgroundImage: `url(${A2}pet_${k}.webp)`, backgroundSize: `${w * 4}px ${h * 5}px`, backgroundPositionY: -row * h + 'px', '--pw': -(w * n) + 'px', animation: `pfr ${anim === 'run' ? .45 : anim === 'walk' ? .7 : 1.4}s steps(${n}) infinite` });
  (layer || layers.people).appendChild(d); return d; }
function petWalk(k, x0, x1, y, h, dur, anim, cls) { if (x1 < x0) [x0, x1] = [x1, x0]; const w = document.createElement('i'); w.className = 'walker ' + (cls || ''); sty(w, { left: x0 + 'px', top: y + 'px', '--dx': (x1 - x0) + 'px', animationDuration: dur + 's', animationDelay: -Math.random() * dur + 's' });
  const s = petSpr(k, h, anim, w); s.classList.add('turn'); s.style.animation += `, turn ${dur}s steps(1) infinite`; s.style.animationDelay = `0s, ${w.style.animationDelay}`; layers.people.appendChild(w); return w; }
function petStay(k, x, y, h, anim, cls, flip) { const s = petSpr(k, h, anim); s.classList.add(...(cls || '').split(' ').filter(Boolean)); sty(s, { position: 'absolute', left: x + 'px', top: y + 'px' }); if (flip) s.style.transform = 'scaleX(-1)'; return s; }
function pet(file, x, y, w, cls) { const i = new Image(); i.src = A2 + file + '.webp'; i.className = 'pc petbob ' + (cls || ''); sty(i, { left: x + 'px', top: y + 'px', width: w + 'px' }); layers.people.appendChild(i); return i; }
function toast(msg) { let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.innerHTML = msg; t.classList.add('on'); clearTimeout(toast.k); toast.k = setTimeout(() => t.classList.remove('on'), 2600); }
function buildPlots() {
  const qa0 = new URLSearchParams(location.search).get('built'), qa = qa0 === 'all' ? PLOTS.map(p => p[0]).join(',') : qa0; // test: ?built=recovery,video or ?built=all
  P.plots.forEach(o => {
    const built = o.lv || (qa && qa.split(',').includes(o.k));
    if (!built) return; // not built yet: just open ground, nothing to tap
    if (!o.lv) place(plotArt(o.k), o.x, o.gy - o.h, o.w, o.h, 'camp');
    if (o.k === 'brand') { const t = document.createElement('i'); t.className = 'brandname'; t.textContent = G.campName || 'ค่ายศิริชัย'; sty(t, { left: (o.x + 14) + 'px', top: (o.gy - o.h + 30) + 'px', width: (o.w - 28) + 'px' }); layers.camp.appendChild(t); }
    const b = document.createElement('button'); b.className = 'hit'; b.setAttribute('aria-label', FX[o.k][0]); sty(b, { left: o.x + 'px', top: (o.gy - o.h) + 'px', width: o.w + 'px', height: o.h + 'px' });
    b.onclick = () => toast(`<b>${FX[o.k][0]} Lv.${o.lv || 1}</b>${FX[o.k][1]}`);
    layers.tags.prepend(b);
  });
}
/* the heroines live in the camp: by day they train, at night they hang out somewhere. Tap one → chat or ask her out. */
const HER = new Set(['kati', 'mali', 'rin', 'ploy', 'fah', 'pailin', 'baiyok', 'petchara']);
const HANG = [[78, 1478, 'คาเฟ่'], [204, 1200, 'ตลาด'], [252, 760, 'บ้านพัก'], [300, 1480, 'ริมน้ำ'], [326, 548, 'เวที']];
let HSEL = null;
function herTap(f, el) { HSEL = f; const r = el.getBoundingClientRect(); open('her', r.left + r.width / 2, r.top + r.height / 2); }
function herTapOld(f, el) {
  let pop = document.getElementById('hpop'); if (!pop) { pop = document.createElement('div'); pop.id = 'hpop'; document.body.appendChild(pop); document.addEventListener('pointerdown', e => { if (!pop.contains(e.target) && !e.target.closest('.herhit')) pop.classList.remove('on'); }); sc.addEventListener('scroll', () => pop.classList.remove('on'), { passive: true }); }
  HSEL = f; const lover = (G.lovers || []).includes(f.id) || G.romance === f.id; const b = Math.max(0, Math.min(5, Math.round((f.bond || 0) / 20)));
  pop.innerHTML = `<div class="hp-h"><span class="hp-n">${f.name}</span><span class="hp-b">${'♥'.repeat(b)}<i>${'♥'.repeat(5 - b)}</i></span>${lover ? '<span class="hp-l">คนรัก</span>' : ''}</div><div class="hp-a"><button data-k="chat"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>แชท</button><button data-k="date" class="pri"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>ชวนไปเที่ยว</button></div>`;
  const r = el.getBoundingClientRect(); const x = Math.max(110, Math.min(innerWidth - 110, r.left + r.width / 2)); const below = r.top < 200;
  sty(pop, { left: x + 'px', top: (below ? r.bottom + 8 : r.top - 8) + 'px' }); pop.classList.toggle('below', below); pop.classList.add('on');
  pop.querySelectorAll('button').forEach(bt => bt.onclick = () => { pop.classList.remove('on'); if (bt.dataset.k === 'chat' && window.Phone && ['kati', 'mali', 'rin', 'ploy', 'fah'].includes(f.id)) { Phone.open('room', f.id); return; } const q = bt.getBoundingClientRect(); open(bt.dataset.k, q.left + q.width / 2, q.top + q.height / 2); });
}
function herMark(f, x, y, size, cls) { // a tap target with her name, in the tag layer so buildings never cover her
  const b = document.createElement('button'); b.className = 'herhit ' + cls; b.setAttribute('aria-label', f.name); sty(b, { left: (x - 4) + 'px', top: (y - 14) + 'px', width: (size + 8) + 'px', height: (size + 14) + 'px' });
  b.innerHTML = `<span>${f.name}</span>`; if ((G.lovers || []).includes(f.id) || G.romance === f.id) b.classList.add('lover'); b.setAttribute('aria-label', f.name + ' — แตะเพื่อคุย'); b.onclick = e => { e.stopPropagation(); herTap(f, b); }; layers.tags.appendChild(b);
}
function depthSort() {
  const rb = P.ringBox; layers.camp.querySelectorAll('img').forEach(i => { if (/ring_\d\.webp$/.test(i.src)) i.dataset.z = Math.round(rb.y); if (/ring_\d_ropes\.webp$/.test(i.src)) { i.dataset.z = Math.round(rb.y + rb.h + 1); i.classList.add('ropes'); RINGROPES = i; } }); // nearer the bottom = in front: people walk behind buildings, not over their roofs
  [...layers.people.children].forEach(e => layers.camp.appendChild(e));
  // v2: whoever walks or stands on the riverside boardwalk lives in the boardwalk layer — above the planks and the water, never under them
  [...layers.camp.children].filter(e => (e.classList.contains('walker') || e.classList.contains('spr') || e.classList.contains('petspr')) && (parseFloat(e.style.top) || 0) >= 1490).forEach(e => layers.pier.appendChild(e));
  [...layers.camp.children].forEach(e => { if (e.dataset.z) { e.style.zIndex = e.dataset.z; return; } const t = parseFloat(e.style.top) || 0; let h = parseFloat(e.style.height); if (!h) { const c = e.firstElementChild; h = c ? parseFloat(c.style.height) || 40 : (e.offsetHeight || 20); } e.style.zIndex = Math.round(t + h); });
}
/* little speech bubbles, from the same pools the living camp uses (src/pixel.js CTALK_*) */
const WHO = { k: 'kati', m: 'mali', r: 'rin', f: 'fah', p: 'ploy' };
function spEl(k) { const o = SPK[WHO[k] || k]; if (!o) return null; for (const v of ['rain', 'nite', 'day']) { const e = o[v]; if (e && e.offsetParent) return e; } return null; }
function onScreen(e) { const r = e.getBoundingClientRect(); return r.bottom > 90 && r.top < innerHeight - 120 && r.right > 0 && r.left < innerWidth; }
function say(e, text) { const b = document.createElement('i'); b.className = 'say'; b.textContent = text;
  const host = e.parentElement && (e.parentElement.classList.contains('walker') || e.parentElement.classList.contains('actor')) ? e.parentElement : null;
  if (host) sty(b, { left: (parseFloat(e.style.width) / 2) + 'px', top: '-10px' }); else sty(b, { left: (parseFloat(e.style.left) + parseFloat(e.style.width || 30) / 2) + 'px', top: (parseFloat(e.style.top) - 2) + 'px' });
  (host || layers.fx).appendChild(b); setTimeout(() => b.classList.add('out'), 2500); setTimeout(() => b.remove(), 2900); }
const SOLO_N = [[['k', 'ง่วงแล้ววว แต่อยากซ้อมอีกยก']], [['m', 'มะลิหิวอีกแล้ว~']], [['r', 'ดาวคืนนี้ 61 ดวงค่ะ']], [['p', 'ปิดไฟห้องซ้อมหรือยังนะ']], [['f', 'ฟ้าไม่ได้กลัวผีนะ!']],
  [['t', '…']], [['t', 'ใครอยู่ตรงนั้น…']], [['t', 'ขนมครกหอมจัง…']], [['k', 'นางตานีมาอีกแล้ว!!'], ['t', '…ชู่ว']], [['m', 'ว้ายยย!'], ['t', 'ข้าแค่มานั่งเล่น']]];
function talkLoop() {
  const T = window.CTALK; if (!T) return setTimeout(talkLoop, 1000);
  const tick = () => {
    if (!document.hidden && !document.body.classList.contains('flying') && !document.body.classList.contains('phoneon')) {
      const night = document.body.classList.contains('t-night'), rain = document.body.classList.contains('rain');
      let pool = rain ? T.CTALK_RAIN : night ? T.CTALK_NIGHT.concat(SOLO_N, SOLO_N) : T.CTALK_DAY.concat(RINGBUSY ? T.CTALK_RING : []);
      const ok = pool.filter(c => c.every(([k]) => spEl(k)) && onScreen(spEl(c[0][0])));
      const c = ok[Math.floor(Math.random() * ok.length)];
      if (c) c.forEach(([k, t], i) => setTimeout(() => { const e = spEl(k); if (e) say(e, t); }, i * 2300));
    }
    setTimeout(tick, 6500 + Math.random() * 3500);
  };
  setTimeout(tick, 2500);
}
function buildLife() {
  layers.people = document.createElement('div'); layers.people.className = 'L L-people'; layers.canopy.before(layers.people);
  const A = 64, C = 44; // frame sizes: adult, child (see SCALE)
  const nb = Math.min(3, 1 + ((G.fac || {}).gym || 0));
  const beam = new Image(); beam.src = A2 + 'camp/beam.webp'; beam.className = 'pc'; sty(beam, { left: '142px', top: '612px', width: '100px', height: '85px' }); layers.people.appendChild(beam);
  for (let j = 0; j < nb; j++) { const bag = new Image(); bag.src = A2 + 'camp/bag_' + (((G.decor || {}).bags) || 'red') + '.webp'; bag.onerror = () => { bag.src = A2 + 'camp/bag_red.webp'; }; bag.className = 'pc bagswing'; sty(bag, { left: (184 + (j - (nb - 1) / 2) * 22) + 'px', top: '624px', width: '15px', height: '45px', animationDelay: (j * .4) + 's', animationDuration: j ? '2.4s' : '1.2s' }); layers.people.appendChild(bag); }
  const PRE = { balanced: 'cycle', punch: 'bag', kick: 'bag', knee: 'bag', elbow: 'bag', defense: 'ring', cond: 'run', prep: 'ring', rest: 'bench' };
  let nh = 0, nr = 0; const RAINSPOT = [[44, 548], [84, 552], [124, 548], [164, 552]]; const R = roster(); const spots = { bag: [[200, 642], [140, 646]], ring: 'stage', run: [[60, 880, 320]], bench: [[236, 790], [270, 792]] }; const used = {};
  R.slice(0, 6).forEach((f, i) => {
    const her = HER.has(f.id), sh = her ? f.id : 'npc' + (1 + i % 14);
    let act = f.injury ? 'bench' : PRE[(f.plan || {}).preset] || 'ring'; if (act === 'cycle') act = ['bag', 'ring', 'run'][i % 3]; if (her && act === 'run') act = 'bag';
    const k = used[act] = (used[act] || 0); used[act]++; const list = act === 'ring' ? [[0, 0]] : (spots[act] || spots.bag), sp = [...list[k % list.length]];
    // v3: a training day, not a frozen pose — they start at their programme's station and rotate bag → ring → road → bench
    const fa = fighterActor(sh, A, act === 'run' ? 'road' : act, 'fighter day', her); if (act === 'ring' && RINGROPES !== false) RINGBUSY = true;
    SPK[f.id] = SPK[f.id] || {}; SPK[f.id].day = fa.spr;
    if (her) { herMark(f, fa.x - A / 2, fa.y - A, A, 'day'); fa.mark = layers.tags.lastElementChild; }
    if (her) {
      const hg = HANG[nh++ % HANG.length]; SPK[f.id].nite = sprite(sh, hg[0], hg[1], A - 4, ['idle', 'idle', 'win', 'idle'], { cls: 'nite', every: 2600, flip: nh % 2 === 0 }); herMark(f, hg[0], hg[1], A - 4, 'nite');
      const rs = RAINSPOT[nr++ % RAINSPOT.length]; SPK[f.id].rain = sprite(sh, rs[0], rs[1], A - 6, ['idle', 'idle', 'guard', 'idle'], { cls: 'rainonly', every: 2200, flip: nr % 2 === 0 }); herMark(f, rs[0], rs[1], A - 6, 'rainonly'); }
  });
  // v3: two camp boys train all day too, so the bags and the ring are never empty
  fighterActor('npc3', A, used.bag ? 'ring' : 'bag', 'fighter day'); fighterActor('npc5', A, 'bag', 'fighter day');
  SPK.c = { day: sprite('coach_daeng', 236, 644, A, ['guard', 'punch', 'guard', 'idle'], { every: 1100, flip: true, cls: 'day norain' }), rain: sprite('coach_daeng', 186, 548, A - 6, ['idle'], { cls: 'rainonly', flip: true }) };
  // Nang Tani drifts out beside her shrine at night
  SPK.t = { nite: sprite('tani', 236, 1420, 50, ['idle'], { cls: 'nite ghost', fps: 4, layer: layers.lit }) };
  const stu = Math.min(4, Math.max(2, Math.round((G.stu || 4) * .4)));
  for (let i = 0; i < stu; i++) { const col = i % 4, row = Math.floor(i / 4); kid(150 + col * 24, 704, { cls: 'day drill norain punchkid', fps: 3, w: 22 }); if (!SPK.s) SPK.s = { day: layers.people.lastElementChild }; }
  (G.staff || []).slice(0, 2).forEach((st, i) => { const id = typeof st === 'string' ? st : (st && (st.id || st.k)); if (id) sprite('staff_' + id, 110 + i * 30, 780, A - 6, ['idle', 'guard', 'idle'], { every: 3000, cls: 'staff' }); });
  for (let i = 0; i < 4; i++) kidWalker(170, 236, 1110 + i * 80, 9 + i * 3, 'day kid');
  walker('staff_wit', 120, 300, 1300, A - 6, 22, 'day');
  walker('staff_noina', 60, 330, 1250, A - 8, 26, 'day');
  // the riverside boardwalk: people stroll along the bank in front of the cafe and the shrine
  walker('staff_tong', 0, 360, 1530, A - 8, 28, 'day'); kidWalker(20, 340, 1503, 16, 'day kid'); walker('staff_yai', 20, 350, 1530, A - 8, 36, 'nite'); walker('staff_paeng', 300, 140, 1352, A - 8, 19, 'day');
  kidWalker(40, 150, 780, 11, 'day kid'); kidWalker(230, 330, 918, 14, 'day kid'); kidWalker(60, 200, 1180, 12, 'day kid');
  // v2.2 (Man): more schoolkids — they run the lanes and the yard
  kidWalker(150, 240, 700, 10, 'day kid'); kidWalker(250, 340, 1000, 13, 'day kid'); kidWalker(90, 170, 1290, 9, 'day kid'); kidWalker(200, 300, 1400, 12, 'day kid'); kidWalker(120, 260, 860, 15, 'day kid'); kidWalker(30, 110, 1050, 10, 'day kid');
  sprite('staff_oi', 20, 1236, A - 8, ['idle', 'guard', 'idle'], { every: 2600, cls: 'day' }); walker('staff_tui', 290, 350, 1344, A - 10, 14, 'day');
  // night: someone walks home with a torch, a couple sit on the pier, the noodle cart stays open
  walker('staff_wilai', 110, 300, 1180, A - 8, 30, 'nite'); walker('staff_nok', 300, 100, 1330, A - 8, 34, 'nite');
  walker('staff_chaloem', 150, 240, 1530, A - 10, 18, 'nite'); walker('staff_ying', 110, 200, 1274, A - 8, 16, 'nite');
  sprite('staff_som', 96, 1220, A - 8, ['idle', 'walk', 'idle'], { every: 2400, cls: 'day' });
  walker('staff_wit', 250, 320, 1270, A - 8, 15, 'day');
  walker('staff_noina', 128, 176, 1552, A - 8, 12, 'day'); // someone pacing the pier by day
  SPK.d = { day: petWalk('dog', 60, 320, 1024, 28, 12, 'run', 'day'), nite: petStay('dog', 214, 1030, 24, 'sulk', 'nite') };
  petWalk('dog', 150, 260, 834, 26, 16, 'walk', 'day'); petWalk('cat', 40, 190, 898, 22, 20, 'walk', 'day'); petStay('cat', 96, 806, 20, 'sulk', 'nite');
  petWalk('rooster', 196, 270, 736, 24, 14, 'walk', 'day'); petStay('rooster', 250, 748, 22, 'idle', 'day', true); petWalk('rooster', 20, 120, 1256, 22, 18, 'walk', 'day');
  petWalk('turtle', 200, 260, 1520, 18, 40, 'walk', ''); petWalk('otter', 40, 330, 1590, 22, 30, 'walk', 'day'); 
  (G.pets || []).slice(0, 2).forEach((pp, i) => { const id = typeof pp === 'string' ? pp : (pp && (pp.id || pp.k)); if (id && PSZ[id]) petWalk(id, 170 + i * 30, 250, 724 + i * 8, 16, 15 + i * 4, 'walk', 'day'); });
  // birds over the hills by day
  for (let i = 0; i < 3; i++) { const b = document.createElement('i'); b.className = 'bird day'; sty(b, { top: (60 + i * 34) + 'px', animationDelay: -(i * 6) + 's', animationDuration: (18 + i * 5) + 's' }); layers.fx.appendChild(b); }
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
  g.save(); g.translate(W * .5, NH * .5); g.rotate(-1.18); // the milky way runs down the length of the river
  for (let i = 0; i < 220; i++) { const x = (Math.random() - .5) * 1300, y = (Math.random() - .5) * 120 * (1 - Math.abs(x) / 600), r = 30 + Math.random() * 70; const rg = g.createRadialGradient(x, y, 0, x, y, r); const c = Math.random() < .5 ? '120,150,255' : '200,140,255'; rg.addColorStop(0, `rgba(${c},.10)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 2000; i++) { const x = (Math.random() - .5) * 1300, y = (Math.random() - .5) * 170 * Math.random(); g.fillStyle = `rgba(255,255,255,${.3 + Math.random() * .6})`; g.fillRect(x, y, Math.random() < .9 ? 1 : 2, 1); }
  g.restore();
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${.25 + Math.random() * .7})`; const s = Math.random() < .92 ? 1 : 2; g.fillRect(Math.random() * W | 0, Math.random() * NH | 0, s, s); }
}
// the camp, composed once onto an offscreen canvas, then drawn upside down in rippling strips
const CH = WATER - CAMP_TOP; let campCanvas = null;
function composeCamp() {
  const c = document.createElement('canvas'); c.width = W * DPR; c.height = CH * DPR; const g = c.getContext('2d'); g.scale(DPR, DPR); g.imageSmoothingEnabled = false;
  P.filter(p => ['ground', 'camp', 'canopy', 'bank', 'water'].includes(p[5]) && p[0] !== 'boat').forEach(([f, x, y, w, h]) => { if (f[0] === '?') return; const i = imgs[f]; if (i.complete && i.naturalWidth) g.drawImage(i, x, y - CAMP_TOP, w, h); });
  [...layers.camp.querySelectorAll('img'), ...layers.canopy.querySelectorAll('img')].forEach(i => { const y = parseFloat(i.style.top); if (!i.complete || !i.naturalWidth || y + parseFloat(i.style.height) < CAMP_TOP) return; g.drawImage(i, parseFloat(i.style.left), y - CAMP_TOP, parseFloat(i.style.width), parseFloat(i.style.height)); });
  // moonlight: darken and cool, then the windows come on
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4a4f9a'; g.fillRect(0, 0, W, CH);
  g.globalCompositeOperation = 'lighter';
  P.forEach(([f, x, y, w]) => (OPEN[f] || []).forEach(([ox, oy, ow, oh]) => { const i = imgs[f]; const k = w / (i && i.naturalWidth || w * 2); g.fillStyle = 'rgba(255,190,100,.55)'; g.fillRect(x + ox * k, y - CAMP_TOP + oy * k, ow * k, oh * k); }));
  campCanvas = c;
}
const RH = NH;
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
  const keep = K ? sc.scrollTop / K : null; // stay on the same spot of the camp when the phone resizes
  const vw = innerWidth; K = vw > 700 ? Math.min(vw / W, 1.6) : vw / (VIS_R - VIS_L + 10);
  world.style.transform = `translateY(${-TOP * K}px) scale(${K})`; sizer.style.height = (H - TOP) * K + 'px'; sizer.style.width = W * K + 'px'; sizer.style.marginLeft = Math.min(0, (vw - W * K) / 2) + 'px'; if (vw - W * K > 0) sizer.style.marginLeft = 'auto';
  document.documentElement.style.setProperty('--k', K);
  if (keep != null && keep > 0) sc.scrollTop = keep * K;
}
addEventListener('resize', fit);

/* ---------- scroll: native momentum, parallax, the dive into night ---------- */
let raf = 0, lastY = -1;
function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
sc.addEventListener('scroll', onScroll, { passive: true });
const night = () => (sc.scrollTop / K + TOP + innerHeight / K * .5 - (WATER - 120)) / 240;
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
  office: () => ({ t: 'สำนักงาน', e: 'MANAGEMENT', sub: 'เงิน · ชื่อเสียง · หนี้', body: `<button class="go deco" data-go="decor">🌸 ตกแต่งค่าย — ลองเปลี่ยนต้นไม้ รถ กระสอบ</button>` + row('เงินสด', '', `<b>${baht(G.cash)}</b>`) + row('ชื่อเสียงค่าย', '', `<b>${G.rep || 0}</b>`) + row('หนี้', '', `<b>${baht(G.debt)}</b>`) + row('ค่าจ้างนักมวยต่อสัปดาห์', '', `<b>${baht(roster().reduce((s, f) => s + (+f.wage || 0), 0))}</b>`) }),
  board: () => ({ t: 'ป้ายประกาศ', e: 'VILLAGE NEWS', sub: 'ผลไฟต์ล่าสุดในตำบล', body: (G.log || []).slice(-8).reverse().map(l => row(typeof l === 'string' ? l.replace(/^\[[AB]\]\s*/, '') : (l.t || l.text || ''), '', '')).join('') || empty('ยังไม่มีข่าว') }),
  shrine: () => ({ t: 'วัดบนเขา', e: 'MERIT', sub: 'ทำบุญ · ขอพร', body: stub('ในเกมจริงพาไปทำบุญและอีเวนต์') }),
  pets: () => ({ t: 'มุมสัตว์เลี้ยง', e: 'CAMP PETS', sub: 'ให้อาหาร · เล่นด้วย', body: stub('ในเกมจริงพาไปหน้าสัตว์เลี้ยง') }),
  cafe: () => ({ t: 'คาเฟ่มะลิ', e: 'DATE SPOT', sub: 'ชวนใครมานั่งด้วยกัน', body: roster().filter(f => HERO[f.id]).map(f => `<div class="tap" data-her="${f.id}">${row(`<span class="rowface"><img src="../a/${f.id}_casual_face.webp" alt="">${f.name}</span>`, HERO[f.id].tag, 'ชวน ›')}</div>`).join('') + stub('เลือกคนแล้วไปหน้าของเธอ กด "ชวนไปเที่ยว" ได้เลย') }),
  market: () => ({ t: 'ตลาดนัด', e: 'NIGHT MARKET', sub: 'ร้านค้า · ของขวัญ', body: stub('ในเกมจริงพาไปร้านค้าและซื้อของขวัญ') }),
  ghost: () => ({ t: 'ศาลนางตานี', e: 'SPIRIT SHRINE', sub: 'กอกล้วยริมคลอง · เรื่องผียามค่ำ', body: stub('จุดของเนื้อเรื่องผีนางตานี') }),
  radio: () => ({ t: 'คลื่นวิทยุยามดึก', e: 'RADIO QUIZ', sub: 'รายการตอบคำถาม', body: stub('จุดของรายการวิทยุตอบคำถาม') }),
  stars: () => ({ t: 'ดูดาวริมคลอง', e: 'STARGAZING', sub: 'นัดคุยยามค่ำ', body: stub('จุดนัดคุยกับสาว ๆ ตอนกลางคืน') }),
  trophy: () => ({ t: 'ห้องถ้วยรางวัล', e: 'TROPHY ROOM', sub: 'ถ้วย เข็มขัด และมุมเกียรติยศปู่ชัย', body: stub('ในเกมจริงคือห้องถ้วยรางวัลที่มีอยู่แล้ว') }),
  yard: () => ({ t: 'ลานกิจกรรม', e: 'CAMP ACTIVITY', sub: G.campUsed ? 'สัปดาห์นี้เลือกกิจกรรมแล้ว' : 'ยังไม่ได้เลือกกิจกรรมค่ายสัปดาห์นี้', body: stub('ในเกมจริงพาไปเลือกกิจกรรมค่ายประจำสัปดาห์') }),
  fans: () => ({ t: 'กำแพงแฟนค่าย', e: 'FAN WALL', sub: 'ข้อความจากแฟน ๆ', body: stub('ในเกมจริงคือกำแพงแฟนค่าย') }),
  bus: () => ({ t: 'ป้ายรถทัวร์', e: 'TRIPS', sub: 'ทริประดับภาค', body: empty('ยังไม่เปิด') }),
  cards: () => ({ t: 'การ์ดซัพพอร์ต', e: 'SUPPORT CARDS', sub: '', body: stub('ในเกมจริงคือหน้าการ์ดซัพพอร์ต') }),
  van: () => { const c = P.car, v = (G.fac || {}).van || 0;
    return { t: 'รถค่าย', e: 'CAMP VAN', sub: c ? CARS[c] + ' · ระดับรถ ' + v : 'ยังไม่มีรถประจำค่าย', body: c ? row('รถที่ใช้อยู่', CARS[c], '<b class="ok">พร้อมวิ่ง</b>') + row('นักเรียนสนใจค่ายเพิ่ม', 'รถรับส่งช่วยดึงนักเรียน', '<b>+' + v * 4 + '</b>') + row('ไปต่อยต่างจังหวัด', 'ไฟต์ไกลเหนื่อยน้อยลง', '') + stub('ในเกมจริง: เปลี่ยนรถ · อัปเกรด · ออกทริป') : empty('ซื้อรถในเมนูจัดการค่าย') }; },
  chat: () => { const f = HSEL || roster()[0]; return { t: f.name, e: 'CHAT', sub: `ความไว้ใจ ${Math.round(f.trust || 0)} · สนิท ${Math.round(f.bond || 0)}`, body: stub(`เปิดห้องแชทกับ${f.name} (เหมือนแชทในเกมเดิม)`) + `<button class="go" data-go="date">ชวน${f.name}ไปเที่ยว</button>` }; },
  date: () => { const f = HSEL || roster()[0]; return { t: 'ชวน' + f.name + 'ไปเที่ยว', e: 'DATE', sub: 'เลือกที่ไป', body: [['คาเฟ่มะลิ', 'นั่งชิลริมน้ำ'], ['ตลาดนัด', 'เดินเล่น ซื้อขนม'], ['วัดบนเขา', 'ไหว้พระ ดูวิว'], ['ริมน้ำ', 'ลอยกระทง · ดูดาว']].map(([a, b]) => `<div data-go="dateplace" data-p="${a}" class="tap">${row(a, b, '›')}</div>`).join('') + stub('ในเกมจริงคือระบบเดตเดิม') }; },
  dateplace: () => { const f = HSEL || roster()[0]; return { t: 'เดตกับ' + f.name, e: 'DATE', sub: 'ชั้นที่ 3 — ลองกด ย้อนกลับ กับ หน้าค่าย', body: stub('ฉากเดต') }; },
  her: () => { const f = HSEL || roster()[0], id = f.id, H = HERO[id] || {}; const b = Math.round(f.bond || 0), tr = Math.round(f.trust || 0), lover = (G.lovers || []).includes(id) || G.romance === id;
    const bar = (n, v, max, c) => `<div class="hst"><span>${n}</span><div class="hbar"><i style="width:${Math.min(100, v / max * 100)}%;background:${c}"></i></div><b>${v}</b></div>`;
    return { t: f.name, e: lover ? 'คนรัก ♥' : (b >= 75 ? 'คนพิเศษ' : b >= 40 ? 'คนสนิท' : b >= 20 ? 'เพื่อนร่วมค่าย' : 'คนรู้จัก'), sub: H.tag || '', body: `<div class="hero" data-id="${id}">
      <div class="hero-pic" style="background-image:url(../a/${H.bg || 'bg_camp_day'}.webp)"><img class="hero-por" src="../a/${id}_casual.webp" alt=""><div class="hero-say"><p>${(HERO_HI && (HERO_HI = HERO_HI, true) ? (() => { const t = HERO_HI; HERO_HI = null; return t; })() : H.hi) || 'หวัดดีค่ะ'}</p></div></div>
      <div class="hero-stats">${bar('สนิท', b, 100, '#E8638C')}${bar('เชื่อใจ', tr, 100, '#E3A83B')}${bar('ล้า', Math.round(f.fatigue || 0), 100, '#8A8DA6')}${bar('กำลังใจ', Math.round(f.morale || 0), 100, '#2f8a57')}</div>
      <div class="hero-likes"><span>ชอบ</span>${(H.likes || []).map(x => `<em>${x}</em>`).join('')}</div>
      <div class="hero-acts"><button data-h="chat"><b>💬</b>แชท</button><button data-h="hang"><b>🕐</b>ใช้เวลาด้วยกัน</button><button data-h="date" class="pri"><b>💗</b>ชวนไปเที่ยว</button><button data-h="gift"><b>🎁</b>ให้ของขวัญ</button><button data-h="prof"><b>📋</b>โปรไฟล์</button></div>
      <div class="hero-panel"></div></div>` }; },
  decor: () => { const D = decorNow(); const chip = (grp, k, n, img) => `<button class="dchip ${D[grp] === k ? 'on' : ''}" data-dg="${grp}" data-dk="${k}">${img ? (img.startsWith('sw:') ? `<i class="sw" style="background:${img.slice(3)}"></i>` : `<i style="background-image:url(${img})"></i>`) : ''}<span>${n}</span></button>`;
    return { t: 'ตกแต่งค่าย', e: 'DECORATE', sub: 'ลองเปลี่ยนแล้วดูที่หน้าค่ายได้ทันที', body:
      `<h3>ต้นไม้ใหญ่หลังเวที</h3><div class="dgrid">${Object.entries(TREEKIT_REAL).map(([k, t]) => chip('tree', k, t[0], 'art/' + TREES[t[1]].c + '.webp')).join('')}${TREE_SOON.map(n => `<button class="dchip soon" disabled><span>${n}</span><small>รอ Codex วาด</small></button>`).join('')}</div>` +
      `<h3>รถค่าย</h3><div class="dgrid">${Object.entries(CARS).filter(([k]) => ['songthaew', 'minibus', 'tourbus', 'pickup', 'tuktuk', 'pinkvan', 'bluevan', 'rotdaeng', 'yellowthaew', 'evvan'].includes(k)).map(([k, n]) => chip('car', k, n, `../a/camp/car_${k}.webp`)).join('')}</div>` +
      `<h3>กระสอบทราย</h3><div class="dgrid">${['red', 'blue', 'black', 'gold', 'pink', 'green', 'white', 'orange'].map(k => chip('bags', k, { red: 'แดง', blue: 'น้ำเงิน', black: 'ดำ', gold: 'ทอง', pink: 'ชมพู', green: 'เขียว', white: 'ขาว', orange: 'ส้ม' }[k], `../a/camp/bag_${k}.webp`)).join('')}</div>` +
      `<button class="go" data-go-home="1">กลับไปดูที่หน้าค่าย</button>` }; },
  boat: () => ({ t: 'ท่าเรือ', e: 'COMING SOON', sub: 'ล็อกไว้', body: empty('ฟีเจอร์ในอนาคต') }),
  checkin: () => ({ t: 'เช็กอินรายวัน', e: 'DAILY CHECK-IN', sub: 'มาทุกวันรับของ', body: stub('ในเกมจริงคือระบบรางวัลรายวันที่มีอยู่แล้ว') }),
  mail: () => ({ t: 'จดหมาย', e: 'MAIL', sub: `${(G.mail || []).filter(m => !m.done).length} ฉบับยังไม่ได้อ่าน`, body: (G.mail || []).slice(-8).reverse().map(m => row(m.title || m.t || m.from || 'จดหมาย', m.body ? String(m.body).slice(0, 60) : '', m.done ? '' : '<b class="warn">ใหม่</b>')).join('') || empty('ยังไม่มีจดหมาย') }),
  people: () => ({ t: 'คนรู้จัก', e: 'PEOPLE', sub: 'นักมวยและคนที่สนิท', body: roster().map(f => row(f.name, `ความไว้ใจ ${Math.round(f.trust || 0)} · สนิท ${Math.round(f.bond || 0)}`, '')).join('') }),
  cal: () => ({ t: 'ตารางสัปดาห์', e: 'SCHEDULE', sub: `สัปดาห์ ${G.week}`, body: (G.bookings || []).map(b => row(`${name(b.a)} vs ${name(b.b)}`, `สัปดาห์ ${b.week}`, '')).join('') || empty('ยังไม่มีนัดในตาราง') }),
  settings: () => ({ t: 'ตั้งค่า', e: 'SETTINGS', sub: '', body: stub('ในเกมจริงคือหน้าตั้งค่าเดิม') }),
};
let busy = false;
/* pages stack up: Back goes one level up, Home goes straight back to the camp */
const HERO = {
  kati: { tag: 'ลูกสาวค่ายศิริชัย · มวยเข่า', bg: 'bg_camp_day', hi: 'ผู้จัดการ! วันนี้หนูเตะกระสอบไปสามร้อยลูกแล้วนะคะ ชมหนูหน่อยสิ~', likes: ['ข้าวซอยไก่ร้านป้าแดง', 'ซ้อมเช้ามืด', 'เสียงปี่ชวา'],
    hang: ['ไปวิ่งรอบทุ่งด้วยกันไหมคะ แข่งกันใครถึงต้นมะม่วงก่อน!', [['แข่งเลย ใครแพ้เลี้ยงชาเย็น', 'warm', 'หนูชนะแน่นอน! …เอ๊ะ ผู้จัดการแกล้งวิ่งช้าใช่ไหม 😆', 'flustered'], ['เดินชมวิวดีกว่า', 'plain', 'ก็ได้ค่ะ ลมเย็นดีเนอะ', ''], ['ไม่ไหว เหนื่อย', 'bad', 'ผู้จัดการแก่แล้วเหรอคะ~', 'pout']]],
    fav: ['wrap', 'stickers', 'k_album'] },
  mali: { tag: 'เด็กทะเลจากไชยา · มวยเท้า', bg: 'bg_cafe', hi: 'ผู้จัดการ~ มะลิเพิ่งทำขนมครกเสร็จพอดีเลย กินด้วยกันไหมคะ', likes: ['ตลาดนัดกลางคืน', 'ขนมครก', 'ดอกลั่นทม'],
    hang: ['ช่วยมะลิชิมขนมสูตรใหม่หน่อยค่ะ ใส่ใบเตยกับ… ความลับ~', [['อร่อยที่สุดที่เคยกินเลย', 'warm', 'จริงเหรอคะ! มะลิจะทำให้ทุกวันเลย~', 'flustered'], ['ใส่อะไรเหรอ', 'plain', 'ความลับค่ะ~ บอกไม่ได้', ''], ['หวานไปนะ', 'bad', 'ง่าาา มะลิตั้งใจทำแท้ๆ', 'sad']]],
    fav: ['khanom', 'malai', 'm_pan'] },
  rin: { tag: 'นักศึกษาวิทย์กีฬา · มวยฝีมือ', bg: 'bg_hall', hi: 'มาพอดีค่ะ ฉันเพิ่งทำกราฟความล้าของทุกคนเสร็จ …ดูด้วยกันไหมคะ', likes: ['กาแฟดำ', 'สเปรดชีตสีสวย', 'ห้องสมุด'],
    hang: ['ช่วยฉันจับเวลาซ้อมเตะหน่อยค่ะ แล้วบอกตัวเลขตามจริงนะคะ', [['ทำได้ดีขึ้นทุกรอบเลย', 'warm', 'ข้อมูลตรงกันค่ะ …แต่ได้ยินจากคุณดีกว่าอ่านตัวเลข', 'flustered'], ['1.8 วินาที', 'plain', 'ขอบคุณค่ะ บันทึกแล้ว', ''], ['ช้ากว่าเมื่อวาน', 'bad', '…ฉันจะซ้อมเพิ่มค่ะ', 'sad']]],
    fav: ['coffee', 'book', 'r_drip'] },
  ploy: { tag: 'กัปตันพยัคฆ์ทอง · มวยฝีมือ', bg: 'bg_doisuthep', hi: 'สวัสดีค่ะ ฉันเพิ่งพาน้องๆ วิ่งเสร็จ …มีอะไรให้ช่วยไหมคะ', likes: ['วัดเงียบๆ ตอนเช้า', 'ชาร้อน', 'ความตรงต่อเวลา'],
    hang: ['ไปไหว้พระที่วัดบนเขากันไหมคะ ตอนเช้าเงียบดี', [['ไปสิ แล้วนั่งดูวิวด้วยกัน', 'warm', 'ค่ะ …แบบนี้ฉันไม่ต้องเป็นกัปตันสักพัก', 'flustered'], ['ไปไหว้พระก็ดี', 'plain', 'ขอบคุณที่มาด้วยกันค่ะ', ''], ['ขอนอนต่อ', 'bad', 'ไม่เป็นไรค่ะ ฉันไปเองได้', 'sad']]],
    fav: ['tea', 'p_teaset', 'doll'] },
  fah: { tag: 'ผมเงินแห่งพยัคฆ์ทอง · มวยบุก', bg: 'bg_fair', hi: 'มองอะไร! …ไม่ได้มาหานายหรอก แค่ผ่านมา', likes: ['ไส้กรอกอีสาน', 'มอเตอร์ไซค์ของยาย', 'ท้าแข่งทุกเรื่อง'],
    hang: ['แข่งกินหมูปิ้งกันไหม ใครแพ้ต้องเรียกอีกคนว่า "ลูกพี่"', [['ได้ ลูกพี่ฟ้าเตรียมตัวไว้', 'warm', 'ฮะ! นายเรียกฟ้าว่าลูกพี่แล้วนะ จดไว้แล้ว 😏', 'flustered'], ['แข่งกินแต่อย่าท้องแตกนะ', 'plain', 'ฟ้าไม่แพ้หรอก!', ''], ['ไม่เอา เด็กๆ', 'bad', 'ฮึ! นายมันขี้แพ้!', 'pout']]],
    fav: ['sausage', 'f_buds', 'sketch'] },
};
const GIFT = [['wrap', 'ผ้าพันมือลายกนก', 350], ['stickers', 'สติกเกอร์มวยลิมิเต็ด', 180], ['khanom', 'ขนมครกถุงใหญ่', 80], ['malai', 'พวงมาลัยดอกมะลิ', 120], ['coffee', 'เมล็ดกาแฟดอย', 280], ['sausage', 'ไส้กรอกอีสาน', 150], ['tea', 'ชาอู่หลงดอยแม่สลอง', 260], ['sketch', 'สมุดสเก็ตช์', 320], ['doll', 'ตุ๊กตาเสือนุ่มนิ่ม', 290], ['book', 'หนังสือวิทย์กีฬา', 300]];
const GIFT_SAY = { love: ['ของที่ชอบที่สุดเลย! ขอบคุณมากนะ 💕', 'flustered', 5], ok: ['ขอบคุณนะ เก็บไว้อย่างดีเลย', '', 2], meh: ['…ขอบคุณค่ะ', 'sad', 1] };
function heroFace(id, m) { const mm = String(m || '').replace('casual_', ''); return `../a/${id}_casual${['flustered', 'pout', 'sad'].includes(mm) ? '_' + mm : ''}.webp`; }
function heroSay(root, id, text, mood, gain) { const s = root.querySelector('.hero-say'); s.innerHTML = `<p>${text}</p>${gain != null ? `<span class="hgain ${gain >= 3 ? 'warm' : gain ? 'plain' : ''}">${gain ? '+' + gain + ' สนิท' : 'สนิท +0'}</span>` : ''}`; s.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); root.querySelector('.hero-por').src = heroFace(id, mood); }
function heroAct(k, root) { const id = root.dataset.id, H = HERO[id], pan = root.querySelector('.hero-panel'), f = HSEL;
  if (k === 'chat') { if (window.Phone) Phone.open('room', id); return; }
  if (k === 'prof') { if (window.Phone) Phone.open('profile', id); return; }
  if (k === 'date') { open('date', 0, 0); return; }
  setTimeout(() => pan.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  if (k === 'hang') { const [q, opts] = H.hang; heroSay(root, id, q, ''); pan.innerHTML = `<div class="hp-ttl">ใช้เวลาด้วยกัน · สัปดาห์ละ 1 ครั้ง</div>${opts.map((o, i) => `<button class="hopt" data-i="${i}">${o[0]}</button>`).join('')}`;
    pan.querySelectorAll('.hopt').forEach(b => b.onclick = () => { const o = opts[+b.dataset.i]; heroSay(root, id, o[2], o[3], { warm: 3, plain: 1, bad: 0 }[o[1]]); pan.innerHTML = '<div class="hp-done">ใช้เวลาด้วยกันแล้วสัปดาห์นี้</div>'; }); return; }
  if (k === 'gift') { pan.innerHTML = `<div class="hp-ttl">ให้ของขวัญ · สัปดาห์ละ 1 ชิ้น</div><div class="gift-grid">${GIFT.map(([g, n, pr]) => `<button class="gft" data-g="${g}"><b>${n}</b><span>฿${pr}</span></button>`).join('')}</div>`;
    pan.querySelectorAll('.gft').forEach(b => b.onclick = () => { const g = b.dataset.g, kind = H.fav.includes(g) ? 'love' : ['wrap', 'khanom', 'malai', 'doll'].includes(g) ? 'ok' : 'meh'; const [t, m, n] = GIFT_SAY[kind]; heroSay(root, id, t, m, n); pan.innerHTML = `<div class="hp-done">ให้ ${b.querySelector('b').textContent} แล้ว</div>`; }); }
}
// tree kit: name, canopy tint (the HD canopies are green; this shifts them toward the tree's flowers), what falls
const TREEKIT_REAL = { plain: ['ต้นไม้ใหญ่', 'big'], mango: ['มะม่วง', 'mango'], rachaphruek: ['ราชพฤกษ์', 'gold'], lilawadee: ['ลีลาวดี', 'frangi'], palm: ['มะพร้าว', 'palm'] };
const TREE_SOON = ['หางนกยูง', 'ซากุระ', 'ศรีตรัง', 'ทองกวาว', 'ต้นทอง'];
const TREEKIT = { plain: ['ต้นไม้พื้นบ้าน', ''], flame: ['หางนกยูง', 'sepia(1) saturate(5) hue-rotate(-40deg) brightness(.92)'], rachaphruek: ['ราชพฤกษ์', 'sepia(1) saturate(4) hue-rotate(8deg) brightness(1.15)'],
  golden: ['ต้นทองแห่งตำนาน', 'sepia(1) saturate(3.2) hue-rotate(-4deg) brightness(1.22)'], sakura: ['ซากุระ', 'sepia(.7) saturate(1.6) hue-rotate(-62deg) brightness(1.35)'], blossom: ['พญาเสือโคร่ง', 'sepia(.8) saturate(2.4) hue-rotate(-58deg) brightness(1.15)'],
  lilawadee: ['ลีลาวดี', 'saturate(.35) brightness(1.3)'], sritrang: ['ศรีตรัง', 'sepia(.8) saturate(2.2) hue-rotate(-128deg) brightness(1.1)'], thongkwao: ['ทองกวาว', 'sepia(1) saturate(4.5) hue-rotate(-22deg) brightness(1.02)'] };
const TSW = { plain: '#4f8a2b', flame: '#e2462c', rachaphruek: '#f2c230', golden: '#e7b820', sakura: '#f5a9c8', blossom: '#f08bb0', lilawadee: '#f4efe2', sritrang: '#8b6fd6', thongkwao: '#f28a2e' };
function decorNow() { let D = {}; try { D = JSON.parse(localStorage.getItem('hub-decor') || '{}'); } catch (_) {} return Object.assign({ tree: ((G.decor || {}).tree) || 'plain', car: P.car || 'songthaew', bags: ((G.decor || {}).bags) || 'red' }, D); }
function swapMainTree(kit) { const t = TREE_EL[0]; if (!t) return; const T = TREES[kit], tx = t.x - T.tw / 2, ty = t.gy - T.th;
  if (!t.trunk) { t.trunk = layers.camp.querySelector(`img[src*="${TREES[t.k].t}"]`); t.crown = layers.canopy.querySelector(`img[src*="${TREES[t.k].c}"]`); }
  sty(t.trunk, { left: tx + 'px', top: ty + 'px', width: T.tw + 'px', height: T.th + 'px' }); t.trunk.src = ART + T.t + '.webp';
  sty(t.crown, { left: tx + T.cx + 'px', top: ty + T.cy + 'px', width: T.cw + 'px', height: T.ch + 'px' }); t.crown.src = ART + T.c + '.webp'; petals(t, kit); }
function applyDecor(D) {
  const kit = (TREEKIT_REAL[D.tree] || TREEKIT_REAL.plain)[1]; swapMainTree(kit);
  const car = layers.camp.querySelector('img[src*="car_"]'); if (car && D.car) { const W0 = { songthaew: 193, minibus: 214, tourbus: 196, pickup: 228, tuktuk: 162 }[D.car] || 200, w = Math.min(86, W0 * .5), h = w * 105 / W0; car.src = A2 + 'camp/car_' + D.car + '.webp'; sty(car, { width: w + 'px', height: h + 'px', left: (344 - w) + 'px', top: (1050 - h) + 'px' }); }
  document.querySelectorAll('.bagswing').forEach(b => { b.src = A2 + 'camp/bag_' + D.bags + '.webp'; });
  P.car = D.car; if (window.composeCamp) try { composeCamp(); } catch (_) {}
}
const STACK = []; let CUR = null;
function render(k) { const p = PAGE[k](), el = $('#page'); CUR = k;
  el.querySelector('h1').textContent = p.t; el.querySelector('.en').textContent = p.e; el.querySelector('.sub').textContent = p.sub; el.querySelector('.body').innerHTML = p.body;
  el.querySelector('.back').setAttribute('aria-label', STACK.length ? 'ย้อนกลับ' : 'กลับหน้าค่าย'); el.classList.toggle('deep2', STACK.length > 0); el.querySelector('.in').scrollTop = 0; }
function open(k, x, y, zoom = true) {
  if (k === 'board' && window.Story) return Story.openBook();
  if (k === 'fans' && window.Phone) return Phone.open('feed');
  const el = $('#page');
  if (el.classList.contains('open')) { STACK.push(CUR); swap(() => render(k), 1); return; }
  if (busy) return; busy = true; STACK.length = 0; render(k);
  el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
  document.body.classList.add('flying');
  if (zoom && !REDUCED) { sc.style.transformOrigin = `${x}px ${y}px`; sc.classList.add('zoom'); }
  setTimeout(() => { el.classList.add('open'); el.querySelector('.back').focus({ preventScroll: true }); }, zoom && !REDUCED ? 300 : 0);
}
function swap(fn, dir) { const inn = $('#page .in'); if (REDUCED) { fn(); return; } inn.style.transition = 'opacity .14s, transform .14s'; inn.style.opacity = 0; inn.style.transform = `translateX(${dir * -24}px)`;
  setTimeout(() => { fn(); inn.style.transition = 'none'; inn.style.transform = `translateX(${dir * 24}px)`; requestAnimationFrame(() => { inn.style.transition = 'opacity .22s, transform .26s var(--ease)'; inn.style.opacity = 1; inn.style.transform = 'none'; }); }, 140); }
function close() {
  const el = $('#page'); el.classList.remove('open'); STACK.length = 0;
  setTimeout(() => { sc.classList.remove('zoom'); document.body.classList.remove('flying'); busy = false; }, REDUCED ? 0 : 260);
}
function back() { if (STACK.length) { const k = STACK.pop(); swap(() => render(k), -1); } else close(); }
$('#page .back').onclick = back; $('#page .home').onclick = close;
$('#page .body').addEventListener('click', e => { const dc = e.target.closest('[data-dg]'); if (dc) { const D = decorNow(); D[dc.dataset.dg] = dc.dataset.dk; try { localStorage.setItem('hub-decor', JSON.stringify(D)); } catch (_) {} applyDecor(D); dc.parentNode.querySelectorAll('.dchip').forEach(x => x.classList.toggle('on', x === dc)); return; } if (e.target.closest('[data-go-home]')) { close(); return; } const hr = e.target.closest('[data-her]'); if (hr) { HSEL = G.F[hr.dataset.her]; open('her', 0, 0); return; } const h = e.target.closest('[data-h]'); if (h) { heroAct(h.dataset.h, h.closest('.hero')); return; } const g = e.target.closest('[data-go]'); if (g) open(g.dataset.go, 0, 0); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#page').classList.contains('open')) back(); });
document.querySelectorAll('[data-page]').forEach(b => b.addEventListener('click', () => { const r = b.getBoundingClientRect(); open(b.dataset.page, r.left + r.width / 2, r.top + r.height / 2, false); }));

/* ---------- HUD + girl of the day ---------- */
function hud() {
  $('#wk').textContent = G.week; $('#cash').textContent = baht(G.cash); $('#rep').textContent = Math.round((G.rep || 0) * 10) / 10; /* v2.2: the real save carries a long float */ $('#src').textContent = SRC; $('.who b').title = SRC;
  const T = todo(); const n = Object.keys(T).length;
  $('#kru-t').textContent = n ? (T.gym ? `ยังไม่ยืนยันโปรแกรมฝึก ${T.gym} คน` : T.dorm ? 'ยังไม่ได้เลือกกิจกรรมค่ายนะ' : 'ยังไม่มีไฟต์ในตาราง') : 'ทำครบแล้ว จบสัปดาห์ได้เลย';
  const mail = (G.mail || []).filter(m => !m.done).length; const mn = $('#mailn'); if (mn) mn.textContent = mail || '';
}
(() => { const g = $('#girl'); let sx = null, sy = 0, dx = 0, moved = false, host = null;
  const bye = () => { g.style.transition = ''; g.classList.add('gone'); document.body.classList.add('nogirl'); };
  // swipe right anywhere on her: the bubble, the hint, or her body
  const zone = document.createElement('div'); zone.className = 'gzone'; zone.setAttribute('aria-hidden', 'true'); g.appendChild(zone);
  const down = e => { if (e.target.closest('#talk')) return; host = e.currentTarget; sx = e.clientX; sy = e.clientY; dx = 0; moved = false; try { host.setPointerCapture(e.pointerId); } catch (_) {} g.style.transition = 'none'; };
  const move = e => { if (sx == null) return; dx = Math.max(0, e.clientX - sx); if (Math.abs(e.clientX - sx) > 6) moved = true; g.style.transform = `translateX(${dx}px)`; g.style.opacity = 1 - dx / 320; };
  const up = e => { if (sx == null) return; const wasTap = !moved; sx = null; g.style.transition = ''; if (dx > 70) bye(); else { g.style.transform = ''; g.style.opacity = ''; if (wasTap && host && host.id === 'later') bye(); } };
  [$('#girl .bub'), $('#later'), zone].forEach(el => { el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); });
  $('#talk').onclick = () => { bye(); const f = (G.F || {}).mali; if (f) { HSEL = f; HERO_HI = 'พี่คะ เย็นนี้ว่างไหม… มะลิทำขนมกล้วยมาฝากค่ะ ชิมหน่อยนะคะ~'; const r = $('#talk').getBoundingClientRect(); open('her', r.left + r.width / 2, r.top + r.height / 2); } };
  $('#later').onclick = bye;
})();

/* ---------- time of day: the player's real clock (?h=20 to try another hour) ---------- */
let FORCE = null, RAIN = null, FORCE_NAME = null;
function rainy() { if (RAIN != null) return RAIN; const q = new URLSearchParams(location.search); if (q.has('rain')) return q.get('rain') === '1'; if (!G) return false; const wk = ((gw() - 1) % 52) + 1; if (wk < 20 || wk > 42) return false; let h = (G.seed || 1) * 7 + gw(); h = Math.imul(h ^ h >>> 15, 2246822507) >>> 0; return (h % 100) < 40; }
function phase() { if (FORCE) return FORCE; const q = new URLSearchParams(location.search); const d = new Date(); const h = q.has('h') ? +q.get('h') : d.getHours() + d.getMinutes() / 60;
  return h >= 5.5 && h < 7 ? 'dawn' : h >= 7 && h < 16.5 ? 'day' : h >= 16.5 && h < 18.5 ? 'gold' : 'night'; }
function applyTime() { document.body.classList.remove('t-dawn', 't-day', 't-gold', 't-night'); document.body.classList.add('t-' + phase()); document.body.classList.toggle('rain', !!rainy()); }
applyTime(); setInterval(applyTime, 60000);
{ const order = ['day', 'gold', 'night', 'day+rain', null], CAP = { day: 'กลางวัน', gold: 'ตอนเย็น', night: 'กลางคืน', 'day+rain': 'ฝนตก', null: 'เวลาจริง' };
  const ICO = { day: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>', gold: '<path d="M3 17h18M6 17a6 6 0 0 1 12 0M12 5v3M5 9l2 2M19 9l-2 2"/>', night: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', rain: '<path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 15z"/><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2"/>' };
  const b = document.getElementById('tod'); if (b) { let ix = order.length - 1;
    const show = () => { const o = order[ix], ph = o ? o.split('+')[0] : phase(), rn = o ? o.includes('rain') : rainy(); b.querySelector('svg').innerHTML = rn ? ICO.rain : ICO[ph === 'dawn' ? 'gold' : ph] || ICO.day; b.querySelector('.cap').textContent = o ? CAP[o] : 'เวลาจริง'; b.setAttribute('aria-label', 'เปลี่ยนเวลา: ตอนนี้ ' + (o ? CAP[o] : 'เวลาจริง')); };
    b.onclick = () => { ix = (ix + 1) % order.length; const o = order[ix]; FORCE = o ? o.split('+')[0] : null; RAIN = o && o.includes('rain') ? true : (o ? false : null); FORCE_NAME = o; applyTime(); show(); composeCamp && composeCamp(); }; show(); } }

/* ---------- go ---------- */
fit(); drawStars();
readSave().then(() => {
  window.HUB_G = G; window.HUB_AVATAR = 'art/player_face.webp'; { const av = $('.ava img'); if (av) av.src = 'art/player_face.webp'; const ava = $('.ava'); if (ava) { ava.style.cursor = 'pointer'; ava.onclick = () => window.Phone && Phone.open('me'); } } buildScene(); buildSpots(); buildPlots(); buildLife(); depthSort(); applyDecor(decorNow()); if (RINGROPES && RINGBUSY) RINGROPES.classList.add('busy'); talkLoop(); runLife(); hud(); applyTime();
  Promise.all(Object.values(imgs).map(i => i.decode ? i.decode().catch(() => {}) : null)).then(() => { buildWindows(); composeCamp(); drawRefl(0); });
  const q = new URLSearchParams(location.search); const s0 = q.has('y') ? +q.get('y') : 240; // open on the camp: gym and ring in view, the temple is a scroll up
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  let touched = false; ['touchstart', 'wheel', 'keydown'].forEach(ev => sc.addEventListener(ev, () => { touched = true; }, { passive: true, once: true }));
  const start = () => { if (!touched) sc.scrollTop = Math.max(0, s0 - TOP) * K; };
  start(); requestAnimationFrame(start); setTimeout(start, 250); setTimeout(start, 900); addEventListener('load', start); frame(); setTimeout(() => document.body.classList.add('ready'), 200);
});
window.hubOpen = k => open(k, innerWidth / 2, innerHeight / 2);
{ const mb = $('#morebtn'), mp = $('#morepop'); const shut = () => { mp.classList.remove('on'); mb.setAttribute('aria-expanded', 'false'); };
  mb.onclick = e => { e.stopPropagation(); const on = !mp.classList.contains('on'); mp.classList.toggle('on', on); mb.setAttribute('aria-expanded', on); syncTodRow(); };
  document.addEventListener('pointerdown', e => { if (!mp.contains(e.target) && e.target !== mb && !mb.contains(e.target)) shut(); });
  mp.querySelectorAll('[data-page]').forEach(b => b.addEventListener('click', shut));
  const syncTodRow = () => { const t = $('#tod'); $('#todrow .todn').textContent = t.querySelector('.cap').textContent; $('#todrow .todi').innerHTML = t.querySelector('svg').outerHTML; };
  $('#todrow').onclick = () => { $('#tod').click(); syncTodRow(); };
  $('#tourbtn').onclick = () => { shut(); tour(true); }; }

/* ---------- v2 (Man): the ☰ menu — every place in one sheet, grouped, with the same counters as the map ---------- */
{ const M = $('#allmenu'), B = $('#menubtn');
  const GROUPS = [['งานหลัก', ['gym', 'ring', 'office', 'dorm', 'market', 'board']], ['ชีวิตในค่าย', ['yard', 'trophy', 'pets', 'fans', 'van', 'cafe', 'ghost', 'shrine']]];
  const shut = () => { M.classList.remove('on'); B.setAttribute('aria-expanded', 'false'); B.focus({ preventScroll: true }); };
  const fill = () => { const T = todo(), S = {}; SPOTS.forEach(r => S[r[0]] = r);
    let h = GROUPS.map(([g, ks]) => `<h4>${g}</h4><div class="list">${ks.filter(k => S[k]).map(k => `<button data-k="${k}">${S[k][7]}${T[k] ? `<i class="n">${T[k]}</i>` : ''}<small>${S[k][8]}</small></button>`).join('')}</div>`).join('');
    const girls = roster().filter(f => HER.has(f.id));
    if (girls.length) h += `<h4>คุยกับสาว ๆ</h4><div class="list">${girls.map(f => `<button data-her="${f.id}"><img src="../a/${f.id}_casual_face.webp" alt="" onerror="this.style.visibility='hidden'">${f.name}</button>`).join('')}</div>`;
    h += `<h4>อื่น ๆ</h4><div class="list"><button data-x="story">เนื้อเรื่อง<small>STORY</small></button><button data-x="phone">มือถือ<small>PHONE</small></button><button data-x="cal">ปฏิทิน<small>CALENDAR</small></button><button data-x="cards">การ์ด<small>CARDS</small></button><button data-x="mail">จดหมาย<small>MAIL</small></button><button data-x="settings">ตั้งค่า<small>SETTINGS</small></button></div>`;
    M.querySelector('.body').innerHTML = h; };
  B.onclick = e => { e.stopPropagation(); fill(); M.classList.add('on'); B.setAttribute('aria-expanded', 'true'); setTimeout(() => { const f = M.querySelector('.list button'); if (f) f.focus({ preventScroll: true }); }, 50); };
  M.querySelector('.x').onclick = shut; M.addEventListener('click', e => { if (e.target === M) shut(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && M.classList.contains('on')) shut(); });
  M.querySelector('.body').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; M.classList.remove('on'); B.setAttribute('aria-expanded', 'false');
    const cx = innerWidth / 2, cy = innerHeight / 2;
    if (b.dataset.k) return open(b.dataset.k, cx, cy, false);
    if (b.dataset.her) { HSEL = G.F[b.dataset.her]; return open('her', cx, cy, false); }
    const x = b.dataset.x; if (x === 'story' && window.Story) return Story.openMap(); if (x === 'phone' && window.Phone) return Phone.open('chat'); open(x, cx, cy, false); }); }
/* Kru's note: visible for a few seconds, then it steps aside */
{ const k = $('#kru'); const w = setInterval(() => { if (document.body.classList.contains('nogirl')) { clearInterval(w); setTimeout(() => k.classList.add('away'), 6000); } }, 500); }
/* first-visit tour: four steps, once per device (replay from the ••• menu) */
function tour(force) { let seen = false; try { seen = !!localStorage.getItem('hub-tour'); } catch (_) {} if (seen && !force) return;
  const steps = [
    [() => document.querySelector('.lbl[data-k="gym"]'), 'แตะชื่อบนหลังคา', 'ทุกอาคารคือเมนู แตะชื่อหรือตัวอาคารเพื่อเข้าไป เช่น ฝึกซ้อม หาไฟต์ จัดการค่าย'],
    [() => document.querySelector('.herhit.day') || document.querySelector('.herhit'), 'จุดชมพูคือตัวละคร', 'แตะเธอเพื่อคุย ใช้เวลาด้วยกัน ให้ของขวัญ หรือชวนไปเที่ยว'],
    [() => $('#storybtn'), 'เนื้อเรื่องหลัก', 'ดูว่าบทต่อไปต้องทำอะไร แล้วกด "ไปที่…" เพื่อไปทำได้ทันที'],
    [() => $('.ew'), 'พร้อมแล้วจบสัปดาห์', 'เลื่อนขึ้นจะเห็นวัดบนเขา เลื่อนลงจะเจอตลาด คาเฟ่ และแม่น้ำ']];
  let i = 0; const T = document.createElement('div'); T.id = 'tour'; T.innerHTML = '<div class="hole"></div><div class="tip"><b></b><span></span><div class="row"><div class="dots">' + steps.map(() => '<i></i>').join('') + '</div><div><button class="skip">ข้าม</button><button class="nx">ถัดไป</button></div></div></div>'; document.body.appendChild(T);
  const end = () => { T.remove(); try { localStorage.setItem('hub-tour', '1'); } catch (_) {} };
  const show = () => { const [get, t, d] = steps[i]; const el = get(); if (!el) { i++; return i < steps.length ? show() : end(); }
    if (i === 1) el.scrollIntoView ? null : null;
    const r = el.getBoundingClientRect(), pad = 8, h = T.querySelector('.hole'), tip = T.querySelector('.tip');
    sty(h, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
    tip.querySelector('b').textContent = t; tip.querySelector('span').textContent = d; T.querySelectorAll('.dots i').forEach((x, k) => x.classList.toggle('on', k === i));
    T.querySelector('.nx').textContent = i === steps.length - 1 ? 'เริ่มเลย' : 'ถัดไป';
    const below = r.bottom + 170 < innerHeight; tip.style.top = (below ? r.bottom + 16 : Math.max(90, r.top - 16 - tip.offsetHeight)) + 'px'; };
  T.querySelector('.nx').onclick = () => { i++; i < steps.length ? show() : end(); }; T.querySelector('.skip').onclick = end; show(); }
setTimeout(() => { if (!document.body.classList.contains('nogirl')) { const g = $('#girl'); const wait = setInterval(() => { if (document.body.classList.contains('nogirl')) { clearInterval(wait); setTimeout(() => tour(new URLSearchParams(location.search).get('tour') === '1'), 600); } }, 400); } else tour(new URLSearchParams(location.search).get('tour') === '1'); }, 1500);
})();

