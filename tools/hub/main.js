/* Muay Thai Moe — "ค่ายทั้งค่ายคือเมนู" prototype (hub/).
   Man's camp sprites (a/camp/*.webp) stood up as paper cut-outs in a real 3D scene: camera, fog, tilt-shift, bloom,
   dust and fireflies, a canal that turns to night as you scroll down. Reads the player's save read-only; never writes. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { HorizontalTiltShiftShader } from 'three/examples/jsm/shaders/HorizontalTiltShiftShader.js';
import { VerticalTiltShiftShader } from 'three/examples/jsm/shaders/VerticalTiltShiftShader.js';

const ART = '../a/', CAMP = ART + 'camp/';
const Q = new URLSearchParams(location.search);
const LOW = Q.get('q') === 'low' || (navigator.hardwareConcurrency || 4) <= 2;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);

/* ---------------- save (read only) ---------------- */
const FAC = {"gym":["อุปกรณ์ซ้อม",3],"recovery":["ห้องฟื้นฟูและอ่างน้ำแข็ง",3],"classroom":["ลานสอนคอร์ส",10],"brand":["ป้ายและโปรโมทค่าย",4],"dorm":["ห้องพักนักมวย",5],"shop":["ร้านของที่ระลึกค่าย",3],"kitchen":["ครัวโภชนาการ",2],"hill":["ลู่วิ่งขึ้นเขาหลังค่าย",2],"video":["ห้องดูเทปวิเคราะห์",2],"ring":["เวทีมวยมาตรฐานในค่าย",2],"clinic":["คลินิกกายภาพบำบัด",2],"shrine":["ศาลพ่อแก่ประจำค่าย",1],"van":["รถสองแถวรับส่งนักเรียน",2],"sauna":["ห้องอบสมุนไพร",2],"lights":["สปอตไลท์ซ้อมกลางคืน",2],"retreat":["แคมป์เก็บตัวที่เชียงดาว",1],"airgym":["ห้องซ้อมในร่มระบบกรองฝุ่น",1],"hall":["มุมเกียรติยศปู่ชัย",2]};
const CAMP_LV = ["", "ค่ายเก่าทรุดโทรม", "ค่ายที่กำลังฟื้นตัว", "ค่ายมวยทันสมัย"];
const TIER = { exhibition: "ไฟต์โชว์", local: "รอบตำบล", district: "รอบอำเภอ", final: "ชิงแชมป์จังหวัด", belt: "ไฟต์เข็มขัด" };
let G = null, SRC = '';
function readSave() {
  let best = null, slot = 0;
  for (let i = 1; i <= 3; i++) {
    try { const g = JSON.parse(localStorage.getItem('mtm-save-v13-s' + i) || 'null'); if (g && g.F && (!best || (g.savedAt || 0) > (best.savedAt || 0))) { best = g; slot = i; } } catch (e) {}
  }
  if (best) { G = best; SRC = 'เซฟช่อง ' + slot; return Promise.resolve(); }
  return fetch('../saves/test.json').then(r => r.json()).then(j => { G = j.G || j; SRC = 'ข้อมูลตัวอย่าง'; }).catch(() => { G = { week: 1, season: 1, cash: 60000, rep: 0, fac: {}, F: {}, offers: [], bookings: [] }; SRC = 'ข้อมูลตัวอย่าง'; });
}
const gw = () => ((G.season || 1) - 1) * 52 + G.week;
const roster = () => Object.values(G.F || {}).filter(f => f.camp === 'player');
const facTotal = () => Object.keys(FAC).reduce((s, k) => s + ((G.fac || {})[k] || 0), 0) + (((G.fac || {}).daeng || 1) - 1);
const campLv = () => { const t = facTotal(); return t >= 13 ? 3 : t >= 5 ? 2 : 1; };
const name = id => (G.F[id] && G.F[id].name) || id;
const baht = n => '฿' + Math.round(n || 0).toLocaleString('en-US');
function todo() {
  const t = {};
  const R = roster().filter(f => !f.injury);
  const need = R.filter(f => f.lockWeek !== gw()).length; if (need) t.gym = need;
  if (!G.campUsed) t.dorm = 1;
  if ((G.offers || []).length && !(G.bookings || []).some(b => G.F[b.a] && G.F[b.a].camp === 'player')) t.ring = 1;
  return t;
}

/* ---------------- renderer / scene ---------------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, LOW ? 1 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, .1, 200);
scene.fog = new THREE.Fog(0xbfd8ff, 22, 70);

const loader = new THREE.TextureLoader();
const texCache = {};
function tex(path) {
  if (texCache[path]) return texCache[path];
  const t = loader.load(path); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return texCache[path] = t;
}
const tinted = []; // materials that follow the time-of-day tint
function sprite(file, { x = 0, z = 0, y = 0, w, h, px = 100, frames = 1, spot = null, label = '', shadow = true } = {}) {
  const t = tex((file.includes('/') ? file : CAMP + file) + '.webp');
  const ww = w / px, hh = h / px;
  const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .5, fog: true });
  if (frames > 1) { t.repeat.set(1 / frames, 1); t.wrapS = THREE.RepeatWrapping; }
  tinted.push(mat);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), mat);
  m.position.set(x, y + hh / 2, z);
  m.userData = { spot, label, frames, t, top: new THREE.Vector3(x, y + hh + .15, z), base: new THREE.Vector3(x, y, z), w: ww, h: hh };
  scene.add(m);
  if (shadow) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(ww * 1.05, Math.min(1.2, ww * .35)), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: .55, fog: true }));
    s.rotation.x = -Math.PI / 2; s.position.set(x + ww * .06, y + .01, z + .05); scene.add(s);
  }
  if (spot) spots.push(m);
  return m;
}
function canvasTex(w, h, draw, nearest = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (nearest) { t.magFilter = t.minFilter = THREE.NearestFilter; }
  return t;
}
const blobTex = canvasTex(64, 32, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(20,16,50,.75)'); r.addColorStop(1, 'rgba(20,16,50,0)'); g.fillStyle = r; g.save(); g.scale(1, h / w); g.fillRect(0, 0, w, w); g.restore(); });
const glowTex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,230,170,1)'); r.addColorStop(.25, 'rgba(255,190,100,.55)'); r.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const spots = [];

/* ---------------- sky (gradient by time) ---------------- */
const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, stars: { value: 0 }, time: { value: 0 } };
const sky = new THREE.Mesh(new THREE.PlaneGeometry(300, 120), new THREE.ShaderMaterial({
  uniforms: skyU, depthWrite: false, fog: false,
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 top,bot;uniform float stars,time;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec3 c=mix(bot,top,smoothstep(.0,.75,vUv.y));vec2 g=floor(vUv*vec2(900.,360.));float s=step(.9965,h(g));
  float tw=.6+.4*sin(time*2.+h(g+1.)*30.);c+=vec3(s*tw*stars*smoothstep(.15,.6,vUv.y));gl_FragColor=vec4(c,1.);}`
}));
sky.position.set(0, 18, -75); scene.add(sky);

/* ---------------- ground ---------------- */
const grass = tex(CAMP + 'ground_grass.webp'); grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(16, 18);
const groundMat = new THREE.MeshBasicMaterial({ map: grass, fog: true }); tinted.push(groundMat);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -20.75); scene.add(ground);
// hill behind the camp (a tilted slope up to the shrine)
const hillMat = new THREE.MeshBasicMaterial({ map: grass, fog: true }); tinted.push(hillMat);
const hill = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), hillMat); hill.rotation.x = -Math.PI / 2 + .32; hill.position.set(0, 2.2, -19.8); scene.add(hill);
// the dirt yard, soft edged
const dirtImg = new Image(); dirtImg.src = CAMP + 'ground_dirt.webp';
const yardTex = canvasTex(512, 512, () => {}, true);
dirtImg.onload = () => { const c = yardTex.image, g = c.getContext('2d'); for (let y = 0; y < 512; y += 351) for (let x = 0; x < 512; x += 351) g.drawImage(dirtImg, x, y);
  g.globalCompositeOperation = 'destination-in'; const r = g.createRadialGradient(256, 256, 150, 256, 256, 256); r.addColorStop(0, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); yardTex.needsUpdate = true; };
const yardMat = new THREE.MeshBasicMaterial({ map: yardTex, transparent: true, depthWrite: false, fog: true }); tinted.push(yardMat);
const yard = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), yardMat); yard.rotation.x = -Math.PI / 2; yard.position.set(0, .005, -5); scene.add(yard);

/* ---------------- canal ---------------- */
const wTex = tex('art/water.webp'); wTex.wrapS = wTex.wrapT = THREE.RepeatWrapping; wTex.magFilter = THREE.NearestFilter;
const waterU = { map: { value: wTex }, time: { value: 0 }, deep: { value: new THREE.Color() }, shine: { value: new THREE.Color() }, night: { value: 0 } };
const water = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShaderMaterial({
  uniforms: waterU, transparent: false, fog: false,
  vertexShader: 'varying vec2 vUv;varying vec3 wp;void main(){vUv=uv;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
  fragmentShader: `uniform sampler2D map;uniform float time,night;uniform vec3 deep,shine;varying vec2 vUv;varying vec3 wp;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 p=wp.xz;float r=sin(p.x*3.1+time*1.3+sin(p.y*2.2+time))*.5+sin(p.x*7.3-time*1.9+p.y*4.)*.3+sin(p.y*9.+time*2.4)*.2;
  vec2 cell=floor(vec2(p.x*5.+sin(p.y*3.+time)*.6,p.y*26.));float streak=step(.86,h(cell+vec2(0.,floor(time*1.5))))*smoothstep(.1,.8,r);
  vec3 tx=texture2D(map,vec2(p.x/5.2+time*.004,p.y/7.8)).rgb;vec3 c=mix(deep,deep*tx*2.2,.6)*(1.-.18*smoothstep(0.,14.,p.y-2.));c+=shine*streak*.28;
  vec2 g=floor(p*vec2(18.,30.));float s=step(.995,h(g))*night*(.5+.5*sin(time*3.+h(g)*40.));c+=vec3(s);
  float bank=smoothstep(-.2,-.7,p.y);c=mix(c,c*.55,bank);
  gl_FragColor=vec4(c,1.);}`
}));
water.rotation.x = -Math.PI / 2; water.position.set(0, -.12, 14); scene.add(water);
// the bank edge (a dark strip) so the camp ground ends on the water
const bank = new THREE.Mesh(new THREE.PlaneGeometry(40, .35), new THREE.MeshBasicMaterial({ color: 0x5a3a22, fog: true })); bank.position.set(0, -.06, -.85); scene.add(bank); bank.visible = false; tinted.push(bank.material);

/* ---------------- the camp (Codex HD-2D kit, hub/art) ---------------- */
let built = false, glows = [], lanterns = [], dust, flies, rays = [], canopy;
const A = n => 'art/' + n;
const PX = 150; // stored at 2x art px; 1 world unit = 75 art px
function buildCamp() {
  hill.visible = false; yard.visible = false;
  // grass all around, cut from the camp ground's own grass so the colours match
  const gi = new Image(); gi.src = A('ground_camp') + '.webp';
  gi.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(gi, 10, 1010, 128, 128, 0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 36); t.magFilter = t.minFilter = THREE.NearestFilter; groundMat.map = t; groundMat.needsUpdate = true; };
  // the camp ground (painted paths) lies flat: x -3.2..3.2, z -10..-1
  const cg = tex(A('ground_camp') + '.webp'); const cgm = new THREE.MeshBasicMaterial({ map: cg, fog: true }); tinted.push(cgm);
  const cgp = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 9), cgm); cgp.rotation.x = -Math.PI / 2; cgp.position.set(0, .004, -5.5); scene.add(cgp);
  const gx = fx => -2.9 + fx * 5.8, gz = fy => -10 + fy * 9;
  // far hills + temple on the hill + village board at its foot
  sprite(A('bg_hills'), { x: 0, z: -19, y: -.9, w: 780, h: 826, px: 58, shadow: false });
  sprite(A('temple'), { x: 1.8, z: -16.5, y: 3.4, w: 340, h: 427, px: 175, shadow: false, spot: 'shrine', label: 'วัด · ทำบุญ' });
  sprite(A('board'), { x: -2.4, z: -10.6, w: 100, h: 110, px: 150, spot: 'board', label: 'ป้ายประกาศ · ข่าว' });
  // tree behind the ring
  sprite(A('tree_trunk'), { x: gx(.86), z: gz(.16), w: 180, h: 223, px: 110 });
  canopy = sprite(A('tree_canopy'), { x: gx(.84), z: gz(.16) + .02, y: 1.55, w: 460, h: 155, px: 120, shadow: false });
  // buildings on their patches
  sprite(A('gym_1'), { x: gx(.30), z: gz(.40), w: 400, h: 371, px: PX, spot: 'gym', label: 'ยิม · ฝึก' });
  sprite(A('ring_1'), { x: gx(.80), z: gz(.40), w: 340, h: 277, px: PX, spot: 'ring', label: 'เวที · ไฟต์' });
  sprite(A('office_1'), { x: gx(.15), z: gz(.76), w: 220, h: 226, px: PX, spot: 'office', label: 'สำนักงาน · บริหาร' });
  sprite(A('bunk_1'), { x: gx(.70), z: gz(.76), w: 300, h: 228, px: PX, spot: 'dorm', label: 'บ้านพัก · ภาพรวมค่าย' });
  sprite(A('platform'), { x: gx(.62), z: gz(.47), w: 280, h: 68, px: 190 });
  sprite(A('prop_tyres'), { x: gx(.56), z: gz(.36), w: 80, h: 88, px: PX });
  sprite(A('prop_kick_post'), { x: gx(.60), z: gz(.30), w: 72, h: 114, px: PX });
  sprite(A('prop_earthen_water_jar'), { x: gx(.30), z: gz(.79), w: 76, h: 82, px: PX });
  sprite(A('prop_ice_bucket'), { x: gx(.95), z: gz(.44), w: 52, h: 56, px: PX });
  sprite(A('prop_pet_bowl_and_bed'), { x: gx(.44), z: gz(.60), w: 92, h: 50, px: PX, spot: 'pets', label: 'สัตว์เลี้ยง' });
  // canal: bank, café on the water, boat, the night market across
  sprite(A('ground_bank'), { x: 0, z: -.7, y: -.42, w: 780, h: 126, px: 120, shadow: false });
  sprite(A('cafe'), { x: -1.8, z: 1.2, y: -.35, w: 340, h: 326, px: PX, shadow: false, spot: 'cafe', label: 'คาเฟ่มะลิ · นัดเดต' });
  sprite(A('boat'), { x: 1.3, z: 2.6, y: -.18, w: 280, h: 78, px: PX, shadow: false, spot: 'boat', label: 'ท่าเรือ · เร็ว ๆ นี้' });
  const farBank = new THREE.Mesh(new THREE.PlaneGeometry(40, 8), groundMat); farBank.rotation.x = -Math.PI / 2; farBank.position.set(0, .0, 10.2); scene.add(farBank);
  sprite(A('ground_bank'), { x: 0, z: 6.15, y: -.42, w: 780, h: 126, px: 120, shadow: false });
  sprite(A('stall_1'), { x: -.6, z: 7.0, w: 180, h: 167, px: PX, spot: 'market', label: 'ตลาดนัด · ร้านค้า' });
  sprite(A('stall_2'), { x: .75, z: 7.1, w: 180, h: 180, px: PX });
  sprite(A('stall_3'), { x: 2.1, z: 7.0, w: 180, h: 189, px: PX });
  // foreground leaves framing the bottom of the screen (blurred by the tilt-shift)
  sprite(A('fg_leaves_l'), { x: -3.3, z: 3.6, y: -.2, w: 280, h: 421, px: 95, shadow: false });
  sprite(A('fg_leaves_r'), { x: 3.4, z: 4.2, y: -.2, w: 280, h: 409, px: 95, shadow: false });
  sprite(A('fg_leaves_r'), { x: 3.5, z: -1.6, w: 280, h: 409, px: 120, shadow: false });
  // night lights (windows, lamps): glows that fade in after sunset
  const glow = (x, y, z, s, k = 1) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); m.position.set(x, y, z); m.scale.set(s, s, 1); m.userData.k = k; scene.add(m); glows.push(m); return m; };
  glow(gx(.30), 1.0, gz(.40) + .1, 2.4); glow(gx(.15), .7, gz(.76) + .1, 1.4); glow(gx(.70), .7, gz(.76) + .1, 1.8);
  glow(-1.8, .6, 1.3, 2.2, 1.2); glow(-.6, .6, 7.1, 1.1); glow(.75, .6, 7.2, 1.1); glow(2.1, .6, 7.1, 1.1); glow(1.8, 4.6, -16.4, 1.8, .8);
  for (let i = 0; i < 8; i++) glow(-.4 + i * .42, 1.12 + Math.sin(i * 1.3) * .05, 7.05, .45, .9); // string lights on the stalls
  // krathong on the canal
  const kt = canvasTex(16, 12, (g) => { g.fillStyle = '#3f8a3a'; g.fillRect(2, 6, 12, 4); g.fillStyle = '#e8638c'; g.fillRect(4, 4, 8, 2); g.fillStyle = '#fff3c8'; g.fillRect(7, 1, 2, 3); }, true);
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.26, .2), new THREE.MeshBasicMaterial({ map: kt, transparent: true, alphaTest: .5 }));
    const x = -3.5 + Math.random() * 7, z = .6 + Math.random() * 4.6; m.position.set(x, .0, z);
    const g = glow(x, .18, z, .55, 1.1); lanterns.push({ m, g, x, z, v: .08 + Math.random() * .12, ph: Math.random() * 6 }); scene.add(m);
  }
  const mk = (n, col, size, box) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = box[0] + Math.random() * box[1]; p[i * 3 + 1] = Math.random() * box[2]; p[i * 3 + 2] = box[3] + Math.random() * box[4]; s[i] = Math.random() * 6; } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('ph', new THREE.BufferAttribute(s, 1));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, color: col, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, sizeAttenuation: true })); scene.add(m); return m; };
  dust = mk(LOW ? 40 : 110, 0xfff1c8, .09, [-4, 8, 3, -12, 11]);
  flies = mk(LOW ? 20 : 50, 0xd8ff8a, .16, [-4, 8, 1.6, -4, 14]);
  const rayT = canvasTex(64, 256, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(255,236,190,.9)'); l.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); const s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(.5, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = s; g.fillRect(0, 0, w, h); });
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.5 + i * .15, 5), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); m.position.set(.9 + i * .55, 2.4, -8 + i * .2); m.rotation.z = .42; scene.add(m); rays.push(m); }
  built = true;
}

/* ---------------- time of day by scroll ---------------- */
const K = { // s: 0 hills (day) → .5 camp (golden) → 1 canal (night)
  skyTop: [[0, '#2f7fe0'], [.42, '#3d7fd8'], [.62, '#f08a5b'], [.8, '#2b2f6e'], [1, '#121640']],
  skyBot: [[0, '#cfe6ff'], [.42, '#ffd9a0'], [.62, '#ffb07a'], [.8, '#6a4f8a'], [1, '#2a2d63']],
  tint: [[0, '#ffffff'], [.42, '#fff1dc'], [.62, '#ffc9a0'], [.8, '#8c86c0'], [1, '#5f66a8']],
  deep: [[0, '#2f78a8'], [.5, '#3c6f96'], [.75, '#2a3d6e'], [1, '#141a44']],
  shine: [[0, '#d9f4ff'], [.55, '#ffd49a'], [1, '#ffd48a']],
};
const _c = new THREE.Color(), _d = new THREE.Color();
function ramp(arr, s, out) { for (let i = 1; i < arr.length; i++) if (s <= arr[i][0] || i === arr.length - 1) { const a = arr[i - 1], b = arr[i], t = THREE.MathUtils.clamp((s - a[0]) / (b[0] - a[0]), 0, 1); _c.set(a[1]); _d.set(b[1]); return out.copy(_c).lerp(_d, t); } return out; }
const night = s => THREE.MathUtils.smoothstep(s, .62, .86);

/* ---------------- post: bloom + tilt-shift ---------------- */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
let bloom = null, hts = null, vts = null;
if (!LOW) {
  bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .7, .55, .72); composer.addPass(bloom);
  hts = new ShaderPass(HorizontalTiltShiftShader); vts = new ShaderPass(VerticalTiltShiftShader);
  hts.uniforms.r.value = vts.uniforms.r.value = .5; composer.addPass(hts); composer.addPass(vts);
}
composer.addPass(new OutputPass());

/* ---------------- camera rig ---------------- */
let S = .5, Sv = 0, target = .5; // scroll position 0..1
const rig = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
function rigAt(s, out) {
  const z = THREE.MathUtils.lerp(2.5, 15.5, s), y = THREE.MathUtils.lerp(9.5, 8.6, s) + Math.sin(s * Math.PI) * .4;
  out.pos.set(0, y, z); out.look.set(0, THREE.MathUtils.lerp(2.4, -.3, s), z - 14); return out;
}
let fly = null; // {from:{pos,look}, to:{pos,look}, t0, dur, back, then}
const tmpA = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w / h < .8 ? 44 : 30; camera.updateProjectionMatrix();
  if (hts) { hts.uniforms.h.value = 3.2 / w; vts.uniforms.v.value = 3.2 / h; }
}
addEventListener('resize', resize);

/* ---------------- input: drag/wheel to scroll, tap a building ---------------- */
let drag = null;
canvas.addEventListener('pointerdown', e => { if (fly || pageOpen) return; drag = { y: e.clientY, x: e.clientX, s: target, t: performance.now(), moved: 0, last: e.clientY, lt: performance.now() }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!drag) return; const dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dy), Math.abs(e.clientX - drag.x)); target = THREE.MathUtils.clamp(drag.s - dy / (innerHeight * 1.6), 0, 1); const now = performance.now(); Sv = -(e.clientY - drag.last) / (innerHeight * 1.6) / Math.max(1, now - drag.lt) * 16; drag.last = e.clientY; drag.lt = now; });
canvas.addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null; if (d.moved < 8) tapAt(e.clientX, e.clientY); });
addEventListener('wheel', e => { if (fly || pageOpen) return; target = THREE.MathUtils.clamp(target + e.deltaY / 2400, 0, 1); }, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Escape' && pageOpen) closePage(); });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tapAt(x, y) { ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(spots)[0]; if (hit) openSpot(hit.object, x, y); }

/* ---------------- labels ---------------- */
const tagsEl = $('#tags'); const tagEls = new Map();
function makeTags() {
  const T = todo();
  spots.forEach(m => { const b = document.createElement('button'); b.className = 'tag'; const n = T[m.userData.spot]; b.innerHTML = `<span class="p">${m.userData.label}${n ? `<span class="n">${n}</span>` : ''}</span><span class="s"></span>`; b.onclick = () => { const r = b.getBoundingClientRect(); openSpot(m, r.left + r.width / 2, r.bottom); }; tagsEl.appendChild(b); tagEls.set(m, b); });
}
const v3 = new THREE.Vector3();
function placeTags() {
  tagEls.forEach((el, m) => { v3.copy(m.userData.top).project(camera); const dist = camera.position.distanceTo(m.userData.base); const on = v3.z < 1 && dist < 19 && v3.y > -.75 && v3.y < .72 && Math.abs(v3.x) < 1.05 && !fly && !pageOpen;
    el.style.opacity = on ? 1 : 0; el.style.pointerEvents = on ? 'auto' : 'none'; el.style.transform = `translate(${(v3.x + 1) / 2 * innerWidth}px,${(1 - v3.y) / 2 * innerHeight}px) translate(-50%,-100%)`; });
}

/* ---------------- pages (read-only views of the save) ---------------- */
let pageOpen = false;
const PAGE = {
  gym: () => ({ title: 'ฝึก', sub: `สัปดาห์ ${G.week} · ยืนยันโปรแกรมให้ครบทุกคน`, body: roster().map(f => row(f.name, `เลเวล ${f.lvl || 1} · ล้า ${Math.round(f.fatigue || 0)}`, f.injury ? '<b class="bad">เจ็บ</b>' : f.lockWeek === gw() ? '<b class="ok">ยืนยันแล้ว</b>' : '<b class="warn">ยังไม่ยืนยัน</b>')).join('') || empty('ยังไม่มีนักมวยในค่าย') }),
  ring: () => { const B = (G.bookings || []).map(b => row(`${name(b.a)} vs ${name(b.b)}`, `${TIER[b.tier] || b.tier || ''} · สัปดาห์ ${b.week}`, '<b class="ok">ในตาราง</b>')); const O = (G.offers || []).slice(0, 6).map(o => row(`${name(o.a)} vs ${name(o.b)}`, `${TIER[o.tier] || o.tier || ''} · สัปดาห์ ${o.week}`, `<b>${baht(o.win)}</b>`));
    return { title: 'ไฟต์', sub: `ข้อเสนอ ${(G.offers || []).length} · ในตาราง ${(G.bookings || []).length}`, body: (B.length ? '<h3>ในตาราง</h3>' + B.join('') : '') + (O.length ? '<h3>ข้อเสนอ</h3>' + O.join('') : '') || empty('ยังไม่มีข้อเสนอไฟต์') }; },
  dorm: () => { const lv = campLv(), F = G.fac || {}; const built = Object.keys(FAC).filter(k => F[k] > 0);
    return { title: 'ภาพรวมค่าย', sub: `${CAMP_LV[lv]} · ระดับ ${lv} · นักเรียน ${G.stu || 0} คน`, body: '<h3>นักมวยในค่าย</h3>' + roster().map(f => row(f.full || f.name, `เลเวล ${f.lvl || 1} · ชนะ ${f.rec ? f.rec.w : 0} แพ้ ${f.rec ? f.rec.l : 0}`, '')).join('') + '<h3>สิ่งก่อสร้าง</h3>' + (built.map(k => row(FAC[k][0], `ระดับ ${F[k]} / ${FAC[k][1]}`, F[k] >= FAC[k][1] ? '<b class="ok">เต็ม</b>' : '<b>อัปเกรดได้</b>')).join('') || empty('ยังไม่ได้สร้างอะไร')) }; },
  office: () => ({ title: 'บริหาร', sub: 'เงิน · ชื่อเสียง · หนี้', body: row('เงินสด', '', `<b>${baht(G.cash)}</b>`) + row('ชื่อเสียงค่าย', '', `<b>${G.rep || 0}</b>`) + row('หนี้', '', `<b>${baht(G.debt)}</b>`) + row('ค่าจ้างนักมวยต่อสัปดาห์', '', `<b>${baht(roster().reduce((s, f) => s + (+f.wage || 0), 0))}</b>`) }),
  board: () => ({ title: 'ข่าว', sub: 'ป้ายประกาศหมู่บ้าน', body: ((G.log || []).slice(-6).reverse().map(l => row(typeof l === 'string' ? l : (l.t || l.text || ''), '', '')).join('')) || empty('ยังไม่มีข่าว') }),
  pets: () => ({ title: 'สัตว์เลี้ยง', sub: 'มุมสัตว์เลี้ยงของค่าย', body: empty('ต้นแบบ: ในเกมจริงพาไปให้อาหารและเล่นกับสัตว์เลี้ยง') }),
  boat: () => ({ title: 'ท่าเรือ', sub: 'เร็ว ๆ นี้', body: empty('ล็อกไว้สำหรับฟีเจอร์ในอนาคต') }),
  shrine: () => ({ title: 'วัดบนเขา', sub: 'ทำบุญ · ขอพร', body: empty('หน้านี้ยังเป็นตัวอย่าง ในเกมจริงจะพาไปทำบุญและอีเวนต์') }),
  cafe: () => ({ title: 'คาเฟ่มะลิ', sub: 'คนรู้จัก · นัดเดต', body: empty('ต้นแบบ: ในเกมจริงพาไปหน้าคนรู้จักและนัดเดต') }),
  market: () => ({ title: 'ตลาดนัด', sub: 'ร้านค้า · ของขวัญ', body: empty('ต้นแบบ: ในเกมจริงพาไปร้านค้าและซื้อของขวัญ') }),
};
const row = (a, b, c) => `<div class="row"><div><div class="ra">${a}</div>${b ? `<div class="rb">${b}</div>` : ''}</div><div class="rc">${c}</div></div>`;
const empty = t => `<p class="empty">${t}</p>`;
function openSpot(m, x, y) {
  if (fly || pageOpen) return;
  const u = m.userData, focus = new THREE.Vector3(u.base.x, u.base.y + u.h * .45, u.base.z);
  const to = { pos: new THREE.Vector3(u.base.x, focus.y + 1.3 + u.h * .3, u.base.z + 2.6 + u.h * .8), look: focus };
  const from = { pos: camera.position.clone(), look: rig.look.clone() };
  document.body.classList.add('flying'); fly = { from, to, t0: performance.now(), dur: REDUCED ? 1 : 650, then: () => showPage(u.spot, x, y) };
}
function showPage(k, x, y) {
  const p = PAGE[k](); const el = $('#page');
  el.querySelector('h1').textContent = p.title; el.querySelector('.sub').textContent = p.sub; el.querySelector('.body').innerHTML = p.body;
  el.style.transformOrigin = `${x}px ${y}px`; el.classList.add('open'); pageOpen = true; el.querySelector('.back').focus();
}
function closePage() {
  const el = $('#page'); el.classList.remove('open'); pageOpen = false;
  rigAt(S, tmpA); fly = { from: { pos: camera.position.clone(), look: rig.look.clone() }, to: { pos: tmpA.pos.clone(), look: tmpA.look.clone() }, t0: performance.now() + 120, dur: REDUCED ? 1 : 600, then: null, back: true };
}
$('#page .back').onclick = closePage;

/* ---------------- HUD ---------------- */
function hud() {
  $('#wk').textContent = G.week; $('#cash').textContent = baht(G.cash); $('#rep').textContent = G.rep || 0; $('#src').textContent = SRC;
  const T = todo(); const n = Object.keys(T).length;
  $('#kru').textContent = n ? (T.gym ? `ยังไม่ยืนยันโปรแกรมฝึก ${T.gym} คน` : T.dorm ? 'ยังไม่ได้เลือกกิจกรรมค่ายนะ' : 'ยังไม่มีไฟต์ในตาราง') : 'ทำครบแล้ว จบสัปดาห์ได้เลย';
}
// the girl of the day: swipe her away
(() => { const g = $('#girl'), gb = $('#girl .bub'); let sx = null, dx = 0;
  gb.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sx = e.clientX; dx = 0; gb.setPointerCapture(e.pointerId); g.style.transition = 'none'; });
  gb.addEventListener('pointermove', e => { if (sx == null) return; dx = Math.max(0, e.clientX - sx); g.style.transform = `translateX(${dx}px)`; g.style.opacity = 1 - dx / 300; });
  const end = () => { if (sx == null) return; sx = null; g.style.transition = ''; if (dx > 80) { g.classList.add('gone'); } else { g.style.transform = ''; g.style.opacity = ''; } };
  gb.addEventListener('pointerup', end); gb.addEventListener('pointercancel', end);
  $('#later').onclick = () => g.classList.add('gone'); $('#talk').onclick = () => { g.classList.add('gone'); };
})();

/* ---------------- loop ---------------- */
const clock = new THREE.Clock(); let frame = 0, slow = 0;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function tick() {
  const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime; frame++;
  if (!drag && !fly && !pageOpen) { target = THREE.MathUtils.clamp(target + Sv, 0, 1); Sv *= .92; }
  S += (target - S) * (REDUCED ? 1 : Math.min(1, dt * 8));
  rigAt(S, rig);
  if (fly) { const k = THREE.MathUtils.clamp((performance.now() - fly.t0) / fly.dur, 0, 1), e = ease(k);
    camera.position.lerpVectors(fly.from.pos, fly.to.pos, e); tmpA.look.lerpVectors(fly.from.look, fly.to.look, e); camera.lookAt(tmpA.look);
    if (k >= 1) { const f = fly; fly = null; if (f.then) f.then(); if (f.back) document.body.classList.remove('flying'); }
  } else if (!pageOpen) {
    const sway = REDUCED ? 0 : Math.sin(t * .35) * .12; camera.position.copy(rig.pos).add(v3.set(sway, Math.sin(t * .5) * .04, 0)); camera.lookAt(rig.look);
  }
  // time of day
  ramp(K.skyTop, S, skyU.top.value); ramp(K.skyBot, S, skyU.bot.value); skyU.time.value = t; const nt = night(S); skyU.stars.value = nt;
  scene.fog.color.copy(skyU.bot.value); renderer.setClearColor(skyU.bot.value);
  ramp(K.tint, S, _d); const tint = _d.clone(); tinted.forEach(m => m.color.copy(tint));
  ramp(K.deep, S, waterU.deep.value); ramp(K.shine, S, waterU.shine.value); waterU.time.value = t; waterU.night.value = nt;
  if (built) {
    glows.forEach((g, i) => { g.material.opacity = nt * g.userData.k * (REDUCED ? 1 : .85 + .15 * Math.sin(t * 6 + i * 1.7)); });
    lanterns.forEach(L => { const x = L.x + (REDUCED ? 0 : Math.sin(t * L.v + L.ph) * .4); const z = L.z + (REDUCED ? 0 : ((t * L.v * .3) % 1) * .4); L.m.position.set(x, -.02 + Math.sin(t * 1.5 + L.ph) * .02, z); L.g.position.set(x, .2, z); L.m.material.opacity = THREE.MathUtils.smoothstep(S, .55, .75); L.m.visible = S > .5; });
    const day = 1 - THREE.MathUtils.smoothstep(S, .55, .72); dust.material.opacity = .8 * day; flies.material.opacity = nt;
    if (!REDUCED) { const p = dust.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + dt * .12; if (y > 3) y = 0; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t + i) * dt * .05); } p.needsUpdate = true;
      const q = flies.geometry.attributes.position; for (let i = 0; i < q.count; i++) { q.setX(i, q.getX(i) + Math.sin(t * .8 + i * 3) * dt * .25); q.setY(i, THREE.MathUtils.clamp(q.getY(i) + Math.cos(t * 1.1 + i) * dt * .2, .2, 1.8)); } q.needsUpdate = true;
      flies.material.size = .16 * (0.7 + .3 * Math.sin(t * 5)); }
    rays.forEach((r, i) => r.material.opacity = (.10 + .06 * Math.sin(t * .7 + i)) * (1 - THREE.MathUtils.smoothstep(S, .55, .7)));
    if (canopy && !REDUCED) canopy.position.x = canopy.userData.base.x + Math.sin(t * .8) * .03;
  }
  placeTags();
  // tilt-shift band follows the focus (the middle of the screen); a frame that runs slow turns the heavy passes off
  if (dt > .045) slow++; else slow = Math.max(0, slow - 1);
  if (slow > 40 && bloom && Q.get('q') !== 'hi') { bloom.enabled = false; hts.enabled = vts.enabled = false; }
  composer.render(dt);
  requestAnimationFrame(tick);
}

readSave().then(() => { buildCamp(); makeTags(); hud(); resize(); target = S = .42; requestAnimationFrame(tick); document.body.classList.add('ready'); });
