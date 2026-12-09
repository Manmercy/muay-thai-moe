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
const W = 390, WATER = 1486, H = 1680;           // WATER = the water line; the reflection hangs below it
const CAMP_TOP = 300;                            // the reflection mirrors CAMP_TOP..WATER
// [file, x, y, w, h, layer]  — a file starting with "?" is a grey placeholder
const P = [
  ['bg_hills', 0, -40, 390, 413, 'hill'],
  ['temple', 262, 96, 92, 116, 'hill'],
  ['ground_camp', 0, CAMP_TOP, 390, 585, 'ground'],
  ['ground_road', 0, 872, 390, 585, 'ground'],
  ['tree_trunk', 266, 338, 90, 111, 'camp'],
  ['tree_canopy', 196, 284, 230, 77, 'canopy'],
  ['gym_1', 16, 349, 200, 185, 'camp'],
  ['prop_kick_post', 214, 464, 36, 57, 'camp'],
  ['ring_1', 216, 392, 170, 138, 'camp'],
  ['prop_tyres', 176, 500, 40, 44, 'camp'],
  ['prop_ice_bucket', 356, 514, 26, 28, 'camp'],
  ['trophy_hut', 8, 530, 100, 101, 'camp'],
  ['platform', 128, 592, 140, 34, 'camp'],
  ['prop_pet_bowl_and_bed', 196, 652, 46, 25, 'camp'],
  ['office_1', 8, 632, 110, 113, 'camp'],
  ['prop_earthen_water_jar', 116, 706, 38, 41, 'camp'],
  ['bunk_1', 204, 631, 150, 114, 'camp'],
  ['gate', 110, 830, 170, 167, 'camp'],
  ['fan_wall', 0, 990, 200, 72, 'camp'],
  ['board', 296, 996, 46, 51, 'camp'],
  ['mailbox', 350, 978, 34, 67, 'camp'],
  ['stall_1', 2, 1118, 90, 83, 'camp'],
  ['stall_2', 72, 1112, 90, 90, 'camp'],
  ['bus_stop', 226, 1092, 150, 134, 'camp'],
  ['stall_3', 150, 1262, 90, 94, 'camp'],
  ['ground_bank', 0, 1440, 390, 63, 'bank'],
  ['banana_shrine', 262, 1300, 130, 146, 'bank'],
  ['cafe', 2, 1308, 170, 163, 'bank'],
  ['boat', 226, 1514, 140, 39, 'water'],
  ['fg_leaves_l', -56, 760, 140, 210, 'front'],
  ['fg_leaves_r', 318, 1330, 140, 204, 'front'],
];
// [spot, hit x,y,w,h, label x,y, align, Thai, English]
const SPOTS = [
  ['shrine', 262, 96, 92, 116, 252, 128, 'r', 'วัดบนเขา', 'MERIT'],
  ['gym', 16, 349, 200, 185, 22, 330, 'l', 'ยิมศิริชัย', 'TRAINING'],
  ['ring', 216, 392, 170, 138, 330, 372, 'r', 'เวทีมวย', 'FIGHTS'],
  ['trophy', 8, 530, 100, 101, 14, 522, 'l', 'ห้องถ้วยรางวัล', 'TROPHY ROOM'],
  ['yard', 128, 582, 140, 50, 376, 572, 'r', 'ลานกิจกรรม', 'CAMP ACTIVITY'],
  ['pets', 184, 636, 72, 52, 150, 676, 'l', 'มุมสัตว์เลี้ยง', 'PETS'],
  ['office', 8, 632, 110, 113, 14, 616, 'l', 'สำนักงาน', 'MANAGE CAMP'],
  ['dorm', 204, 631, 150, 114, 376, 616, 'r', 'บ้านพักนักมวย', 'FIGHTERS'],
  ['fans', 0, 990, 200, 72, 14, 980, 'l', 'กำแพงแฟนค่าย', 'FAN WALL'],
  ['board', 290, 976, 96, 70, 376, 962, 'r', 'ป้ายประกาศ', 'VILLAGE NEWS'],
  ['market', 0, 1106, 170, 100, 14, 1094, 'l', 'ตลาดนัด', 'SHOP · GIFTS'],
  ['cafe', 2, 1308, 170, 163, 14, 1294, 'l', 'คาเฟ่มะลิ', 'DATES'],
  ['ghost', 262, 1300, 130, 146, 376, 1286, 'r', 'ศาลนางตานี', 'SPIRIT SHRINE'],
];
// warm lights: windows and lamps (dusk and night) and drawn into the reflection
const LIGHTS = [[86, 1398, 70], [45, 1150, 40], [117, 1146, 40], [195, 1300, 40], [301, 1170, 34], [116, 430, 60], [279, 690, 50], [62, 700, 40], [58, 590, 36], [308, 150, 28], [195, 860, 44], [326, 1380, 30]];
// lit openings, in each piece's own 2x pixels [x, y, w, h] — the light comes out of these at dusk and night
const OPEN = {
  gym_1: [[104, 150, 244, 96, 'room']], office_1: [[38, 108, 64, 52], [142, 112, 36, 80, 'door']],
  bunk_1: [[60, 76, 40, 34], [210, 76, 40, 34], [128, 82, 44, 76, 'door']], cafe: [[80, 150, 180, 86, 'room']],
  trophy_hut: [[40, 100, 160, 76, 'room']], stall_1: [[10, 56, 160, 44, 'stall']], stall_2: [[10, 56, 160, 54, 'stall']], stall_3: [[14, 52, 152, 74, 'stall']],
};
const BULBS = [[124, 862], [146, 866], [168, 868], [190, 869], [212, 868], [234, 866], [256, 862]]; // string lights on the gate beam
// puddles that appear in the rain (on dirt)
const PUDDLES = [[150, 640, 60, 12], [90, 780, 46, 10], [196, 980, 70, 14], [170, 1120, 56, 11], [214, 1240, 80, 15], [120, 1380, 50, 10]];
const MINOR = new Set(['trophy', 'pets', 'fans', 'board', 'shrine']);

/* ---------- build ---------- */
const world = $('#world'), sizer = $('#sizer'), sc = $('#scroller');
const layers = {};
['sky', 'hill', 'ground', 'wet', 'camp', 'canopy', 'bank', 'night', 'water', 'grade', 'lit', 'fx', 'front', 'tags'].forEach(k => { const d = document.createElement('div'); d.className = 'L L-' + k; world.appendChild(d); layers[k] = d; });
const imgs = {};
P.forEach(([f, x, y, w, h, L]) => {
  const box = { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' };
  if (f[0] === '?') { const [k, t] = f.slice(1).split('|'); const d = document.createElement('div'); d.className = 'ph ph-' + k; d.textContent = t; Object.assign(d.style, box); layers[L].appendChild(d); return; }
  const i = new Image(); i.src = ART + f + '.webp'; i.alt = ''; i.decoding = 'async'; i.className = 'pc pc-' + f; Object.assign(i.style, box); layers[L === 'water' ? 'bank' : L].appendChild(i); imgs[f] = i; });
world.style.setProperty('--water', WATER + 'px'); world.style.setProperty('--H', H + 'px');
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
    Object.assign(cv.style, { left: X + 'px', top: Y + 'px', width: Wd + 'px', height: Hd + 'px', animationDelay: -(i * .9 + x % 7) + 's' }); layers.lit.appendChild(cv);
    const halo = document.createElement('i'); halo.className = 'halo'; Object.assign(halo.style, { left: X - Wd * .4 + 'px', top: Y - Hd * .5 + 'px', width: Wd * 1.8 + 'px', height: Hd * 2 + 'px' }); layers.lit.appendChild(halo);
    const spill = document.createElement('i'); spill.className = 'spill'; const by = y + h; Object.assign(spill.style, { left: X - Wd * .25 + 'px', top: by - 4 + 'px', width: Wd * 1.5 + 'px', height: Math.min(60, Wd * .45) + 'px' }); layers.lit.appendChild(spill);
  }); });
  BULBS.forEach(([bx, by], i) => { const b = document.createElement('i'); b.className = 'bulb'; Object.assign(b.style, { left: bx + 'px', top: by + 'px', animationDelay: -i * .3 + 's' }); layers.lit.appendChild(b); });
  PUDDLES.forEach(([px, py, pw, ph]) => { const d = document.createElement('i'); d.className = 'puddle'; Object.assign(d.style, { left: px + 'px', top: py + 'px', width: pw + 'px', height: ph + 'px' }); layers.wet.appendChild(d); });
}
// the old round glows stay only for lamps that have no window art
if (0) LIGHTS.forEach(([x, y, r], i) => { const g = document.createElement('i'); g.className = 'glow'; Object.assign(g.style, { left: x - r + 'px', top: y - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px', animationDelay: -i * .7 + 's' }); layers.fx.appendChild(g); });
// dust in the sun over the camp, fireflies and krathong in the night
for (let i = 0; i < 14; i++) { const d = document.createElement('i'); d.className = 'mote'; Object.assign(d.style, { left: (20 + (i * 53) % 350) + 'px', top: (340 + (i * 97) % 420) + 'px', animationDelay: -(i * .9) + 's', animationDuration: 6 + i % 4 + 's' }); layers.fx.appendChild(d); }
for (let i = 0; i < 10; i++) { const d = document.createElement('i'); d.className = 'fly'; Object.assign(d.style, { left: (10 + (i * 61) % 370) + 'px', top: (WATER + 30 + (i * 131) % 150) + 'px', animationDelay: -(i * .6) + 's' }); layers.fx.appendChild(d); }
for (let i = 0; i < 5; i++) { const d = document.createElement('i'); d.className = 'krt'; Object.assign(d.style, { left: (16 + (i * 83) % 350) + 'px', top: (WATER + 40 + (i * 157) % 140) + 'px', animationDelay: -(i * 1.3) + 's', animationDuration: 9 + i % 5 + 's' }); layers.fx.appendChild(d); }
// the dive hint just under the water line
if (0) { const d = document.createElement('div'); d.className = 'dive'; d.style.top = (WATER + 70) + 'px'; d.innerHTML = 'NIGHT IS COMING<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M6 6l6 6 6-6M6 13l6 6 6-6"/></svg>'; layers.tags.appendChild(d); }
// labels and tap areas
function buildSpots() {
  const T = todo();
  SPOTS.forEach(([k, x, y, w, h, lx, ly, al, th, en, night]) => {
    const hit = document.createElement('button'); hit.className = 'hit'; hit.setAttribute('aria-label', th); Object.assign(hit.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    const tag = document.createElement('button'); tag.className = 'tag2 ' + al + (night ? ' night' : '') + (MINOR.has(k) ? ' minor' : ''); tag.tabIndex = -1; tag.setAttribute('aria-hidden', 'true');
    Object.assign(tag.style, { top: ly + 'px', [al === 'l' ? 'left' : 'right']: (al === 'l' ? lx : W - lx) + 'px' });
    const n = T[k]; tag.innerHTML = `<span class="th">${th}${n ? `<i class="n">${n}</i>` : ''}</span><span class="en">${en}</span>`;
    const go = e => { const r = (e.currentTarget === tag ? tag : hit).getBoundingClientRect(); open(k, r.left + r.width / 2, r.top + r.height / 2); };
    hit.onclick = go; tag.onclick = go; layers.tags.append(hit, tag);
  });
}

/* ---------- the living camp: falling leaves, a swinging bag, fighters at work, coach, kids (game sprite sheets: 4 frames x 6 rows) ---------- */
const ROW = { idle: 0, guard: 1, walk: 2, punch: 3, knee: 4, win: 5 };
const A2 = '../a/';
function leaves() { const d = document.createElement('i'); d.className = 'leaves'; Object.assign(d.style, { left: '196px', top: '270px', width: '230px', height: '295px', backgroundImage: `url(${A2}camp/leaf_plain.webp)` }); layers.fx.appendChild(d); }
function sprite(sheet, x, y, size, rows, opt = {}) {
  const d = document.createElement('i'); d.className = 'spr' + (opt.cls ? ' ' + opt.cls : '');
  Object.assign(d.style, { left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px', backgroundImage: `url(${A2}${sheet}_sheet.webp)`, backgroundSize: `${size * 4}px ${size * 6}px`, '--fs': size + 'px', animationDuration: (opt.fps ? 4 / opt.fps : .6) + 's' });
  if (opt.flip) d.style.transform = 'scaleX(-1)';
  let i = 0; const set = () => { d.style.backgroundPositionY = -ROW[rows[i % rows.length]] * size + 'px'; i++; };
  set(); if (rows.length > 1 && !REDUCED) setInterval(set, opt.every || 1200);
  (opt.layer || layers.people).appendChild(d); return d;
}
function walker(sheet, x0, x1, y, size, dur, cls) { // walks across and back, turning round at each end
  const w = document.createElement('i'); w.className = 'walker ' + (cls || ''); Object.assign(w.style, { left: x0 + 'px', top: y + 'px', '--dx': (x1 - x0) + 'px', animationDuration: dur + 's', animationDelay: -Math.random() * dur + 's' });
  const s = sprite(sheet, 0, 0, size, ['walk'], { layer: w, fps: 8 }); s.classList.add('turn'); s.style.animationDelay = w.style.animationDelay; s.style.setProperty('--turn', dur + 's');
  layers.people.appendChild(w); return w;
}
function pet(file, x, y, w, cls) { const i = new Image(); i.src = A2 + file + '.webp'; i.className = 'pc petbob ' + (cls || ''); Object.assign(i.style, { left: x + 'px', top: y + 'px', width: w + 'px' }); layers.people.appendChild(i); return i; }
function buildLife() {
  layers.people = document.createElement('div'); layers.people.className = 'L L-people'; layers.canopy.before(layers.people);
  leaves();
  // bags on a beam at the yard (more bags as the gym grows, like the camp now)
  const nb = Math.min(3, 1 + ((G.fac || {}).gym || 0));
  const beam = new Image(); beam.src = A2 + 'camp/beam.webp'; beam.className = 'pc'; Object.assign(beam.style, { left: '146px', top: '540px', width: '86px', height: '73px' }); layers.people.appendChild(beam);
  for (let j = 0; j < nb; j++) { const bag = new Image(); bag.src = A2 + 'camp/bag_' + (((G.decor || {}).bags) || 'red') + '.webp'; bag.onerror = () => { bag.src = A2 + 'camp/bag_red.webp'; }; bag.className = 'pc bagswing'; Object.assign(bag.style, { left: (180 + (j - (nb - 1) / 2) * 20) + 'px', top: '552px', width: '13px', height: '39px', animationDelay: (j * .4) + 's', animationDuration: j ? '2.4s' : '1.2s' }); layers.people.appendChild(bag); }
  // the fighters do what their training plan says (same rule as the camp now)
  const PRE = { balanced: 'cycle', punch: 'bag', kick: 'bag', knee: 'bag', elbow: 'bag', defense: 'ring', cond: 'run', prep: 'ring', rest: 'bench' };
  const R = roster(); const spots = { bag: [[196, 556], [150, 560]], ring: [[262, 420], [312, 424]], run: [[30, 760, 330]], bench: [[214, 700], [244, 702]] }; const used = {};
  R.slice(0, 6).forEach((f, i) => {
    const sh = ['kati', 'mali', 'rin', 'ploy', 'fah'].includes(f.id) ? f.id : 'npc' + (1 + i % 14);
    let act = f.injury ? 'bench' : PRE[(f.plan || {}).preset] || 'ring'; if (act === 'cycle') act = ['bag', 'ring', 'run'][i % 3];
    const k = used[act] = (used[act] || 0); used[act]++; const sp = (spots[act] || spots.ring)[k % (spots[act] || spots.ring).length];
    if (act === 'run') walker(sh, sp[0], sp[2], sp[1], 42, 15 + i * 2, 'fighter');
    else if (act === 'bag') sprite(sh, sp[0] + (k ? -40 : 0), sp[1], 46, ['punch', 'knee', 'punch', 'guard'], { flip: !k, cls: 'fighter', fps: 7 });
    else if (act === 'bench') sprite(sh, sp[0], sp[1], 40, ['idle'], { cls: 'fighter' });
    else sprite(sh, sp[0], sp[1], 44, ['guard', 'knee', 'punch', 'guard'], { cls: 'fighter', every: 1500, flip: k % 2 === 1 });
  });
  // Coach Daeng leads the students' drill in rows (the class grows with the save)
  sprite('coach_daeng', 236, 556, 48, ['guard', 'punch', 'guard', 'idle'], { every: 1100, flip: true, cls: 'day' });
  const stu = Math.min(10, Math.max(3, Math.round((G.stu || 4) * .8)));
  for (let i = 0; i < stu; i++) { const col = i % 5, row = Math.floor(i / 5); sprite('npc' + (1 + (i * 3) % 14), 120 + col * 24 + row * 10, 606 + row * 18, 30, ['guard', 'punch', 'guard', 'knee'], { every: 1100, cls: 'day kid drill' }); }
  // staff the camp has hired stand at the office
  (G.staff || []).slice(0, 2).forEach((st, i) => { const id = typeof st === 'string' ? st : (st && (st.id || st.k)); if (id) sprite('staff_' + id, 96 + i * 28, 704, 42, ['idle', 'guard', 'idle'], { every: 3000, cls: 'staff' }); });
  // village life: kids running the road, people at the market and the bus stop
  for (let i = 0; i < 4; i++) walker('npc' + (2 + i * 3), 150, 250, 1000 + i * 70, 30, 10 + i * 3, 'day kid');
  sprite('npc6', 96, 1190, 34, ['idle', 'walk', 'idle'], { every: 2400, cls: 'day' });
  sprite('npc11', 268, 1196, 34, ['idle'], { cls: 'day', flip: true });
  // camp animals: the dog by the gate, hens on the yard, and the player's pets
  pet('pet_dog', 92, 950, 26, 'dog'); pet('pet_rooster', 252, 676, 20, 'day'); pet('pet_rooster', 274, 690, 18, 'day');
  (G.pets || []).slice(0, 2).forEach((pp, i) => { const id = typeof pp === 'string' ? pp : (pp && pp.id); if (id) pet('pet_' + id, 200 + i * 22, 640, 22); });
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
  P.filter(p => ['ground', 'camp', 'canopy', 'bank', 'water'].includes(p[5]) && p[0] !== 'boat').forEach(([f, x, y, w, h]) => { if (f[0] === '?') { g.fillStyle = f.includes('ground_road') ? '#b07a45' : 'rgba(150,150,170,.8)'; g.fillRect(x, y - CAMP_TOP, w, h); return; } const i = imgs[f]; if (i.complete && i.naturalWidth) g.drawImage(i, x, y - CAMP_TOP, w, h); });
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
  shrine: () => ({ t: 'วัดบนเขา', e: 'MERIT', sub: 'ทำบุญ · ขอพร', body: stub('ในเกมจริงพาไปทำบุญและอีเวนต์') }),
  pets: () => ({ t: 'มุมสัตว์เลี้ยง', e: 'CAMP PETS', sub: 'ให้อาหาร · เล่นด้วย', body: stub('ในเกมจริงพาไปหน้าสัตว์เลี้ยง') }),
  cafe: () => ({ t: 'คาเฟ่มะลิ', e: 'DATE SPOT', sub: 'คนรู้จัก · นัดเดต', body: stub('ในเกมจริงพาไปหน้าคนรู้จักและนัดเดต') }),
  market: () => ({ t: 'ตลาดนัด', e: 'NIGHT MARKET', sub: 'ร้านค้า · ของขวัญ', body: stub('ในเกมจริงพาไปร้านค้าและซื้อของขวัญ') }),
  ghost: () => ({ t: 'ศาลนางตานี', e: 'SPIRIT SHRINE', sub: 'กอกล้วยริมคลอง · เรื่องผียามค่ำ', body: stub('จุดของเนื้อเรื่องผีนางตานี') }),
  radio: () => ({ t: 'คลื่นวิทยุยามดึก', e: 'RADIO QUIZ', sub: 'รายการตอบคำถาม', body: stub('จุดของรายการวิทยุตอบคำถาม') }),
  stars: () => ({ t: 'ดูดาวริมคลอง', e: 'STARGAZING', sub: 'นัดคุยยามค่ำ', body: stub('จุดนัดคุยกับสาว ๆ ตอนกลางคืน') }),
  trophy: () => ({ t: 'ห้องถ้วยรางวัล', e: 'TROPHY ROOM', sub: 'ถ้วย เข็มขัด และมุมเกียรติยศปู่ชัย', body: stub('ในเกมจริงคือห้องถ้วยรางวัลที่มีอยู่แล้ว') }),
  yard: () => ({ t: 'ลานกิจกรรม', e: 'CAMP ACTIVITY', sub: G.campUsed ? 'สัปดาห์นี้เลือกกิจกรรมแล้ว' : 'ยังไม่ได้เลือกกิจกรรมค่ายสัปดาห์นี้', body: stub('ในเกมจริงพาไปเลือกกิจกรรมค่ายประจำสัปดาห์') }),
  fans: () => ({ t: 'กำแพงแฟนค่าย', e: 'FAN WALL', sub: 'ข้อความจากแฟน ๆ', body: stub('ในเกมจริงคือกำแพงแฟนค่าย') }),
  bus: () => ({ t: 'ป้ายรถทัวร์', e: 'TRIPS', sub: 'ทริประดับภาค', body: empty('ยังไม่เปิด') }),
  cards: () => ({ t: 'การ์ดซัพพอร์ต', e: 'SUPPORT CARDS', sub: '', body: stub('ในเกมจริงคือหน้าการ์ดซัพพอร์ต') }),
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
  $('#wk').textContent = G.week; $('#cash').textContent = baht(G.cash); $('#rep').textContent = G.rep || 0; $('#src').textContent = SRC; $('.who b').title = SRC;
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

/* ---------- time of day: the player's real clock (?h=20 to try another hour) ---------- */
let FORCE = null, RAIN = null, FORCE_NAME = null;
function rainy() { if (RAIN != null) return RAIN; const q = new URLSearchParams(location.search); if (q.has('rain')) return q.get('rain') === '1'; if (!G) return false; const wk = ((gw() - 1) % 52) + 1; if (wk < 20 || wk > 42) return false; let h = (G.seed || 1) * 7 + gw(); h = Math.imul(h ^ h >>> 15, 2246822507) >>> 0; return (h % 100) < 40; }
function phase() { if (FORCE) return FORCE; const q = new URLSearchParams(location.search); const d = new Date(); const h = q.has('h') ? +q.get('h') : d.getHours() + d.getMinutes() / 60;
  return h >= 5.5 && h < 7 ? 'dawn' : h >= 7 && h < 16.5 ? 'day' : h >= 16.5 && h < 18.5 ? 'gold' : 'night'; }
function applyTime() { document.body.classList.remove('t-dawn', 't-day', 't-gold', 't-night'); document.body.classList.add('t-' + phase()); document.body.classList.toggle('rain', !!rainy()); }
applyTime(); setInterval(applyTime, 60000);
{ const order = [null, 'dawn', 'day', 'gold', 'night', 'night+rain', 'day+rain'], NAME = { null: 'เวลาจริง', dawn: 'เช้ามืด', day: 'กลางวัน', gold: 'เย็น', night: 'กลางคืน', 'night+rain': 'คืนฝนตก', 'day+rain': 'ฝนตก' };
  const b = document.getElementById('tod'); if (b) { const show = () => { b.querySelector('span').textContent = FORCE_NAME ? NAME[FORCE_NAME] : 'เวลาจริง · ' + NAME[phase()] + (rainy() ? ' · ฝน' : ''); };
    let ix = 0; b.onclick = () => { ix = (ix + 1) % order.length; const o = order[ix]; FORCE = o ? o.split('+')[0] : null; RAIN = o && o.includes('rain') ? true : (o ? false : null); FORCE_NAME = o; applyTime(); show(); composeCamp && imgs.gym_1 && composeCamp(); }; show(); } }

/* ---------- go ---------- */
fit(); drawStars();
readSave().then(() => {
  buildSpots(); buildLife(); hud(); applyTime();
  Promise.all(Object.values(imgs).map(i => i.decode ? i.decode().catch(() => {}) : null)).then(() => { buildWindows(); composeCamp(); drawRefl(0); });
  const q = new URLSearchParams(location.search); const s0 = q.has('y') ? +q.get('y') : 186;
  sc.scrollTop = s0 * K; frame(); setTimeout(() => document.body.classList.add('ready'), 200);
});
})();
