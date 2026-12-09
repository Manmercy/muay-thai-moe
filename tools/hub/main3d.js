/* Muay Thai Moe — "ค่ายทั้งค่ายคือเมนู" prototype (hub/), v3.
   Day camp on top (HD-2D kit in hub/art stood up in a real 3D scene), scroll down past the canal and the camera dives
   into the water: the whole camp, reflected upside down as a night world under a milky way, with its own night menus.
   Reads the player's save read-only; never writes. Source: tools/hub/main.js → hub/hub.js (esbuild). */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { HorizontalTiltShiftShader } from 'three/examples/jsm/shaders/HorizontalTiltShiftShader.js';
import { VerticalTiltShiftShader } from 'three/examples/jsm/shaders/VerticalTiltShiftShader.js';

const Q = new URLSearchParams(location.search);
const LOW = Q.get('q') === 'low' || (navigator.hardwareConcurrency || 4) <= 2;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const A = n => '../hub/art/' + n + '.webp';

/* ================= save (read only) ================= */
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

/* ================= renderer / scene ================= */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, LOW ? 1 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, .1, 200);
scene.fog = new THREE.Fog(0xbfd8ff, 26, 80);

const loader = new THREE.TextureLoader(); const texCache = {};
function tex(path) { if (texCache[path]) return texCache[path]; const t = loader.load(path); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return texCache[path] = t; }
function canvasTex(w, h, draw, nearest = false) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (nearest) t.magFilter = t.minFilter = THREE.NearestFilter; return t; }
const blobTex = canvasTex(64, 32, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(20,16,50,.7)'); r.addColorStop(1, 'rgba(20,16,50,0)'); g.fillStyle = r; g.save(); g.scale(1, h / w); g.fillRect(0, 0, w, w); g.restore(); });
const glowTex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,230,170,1)'); r.addColorStop(.25, 'rgba(255,190,100,.55)'); r.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });

const tinted = [], spots = [];
function sprite(file, { x = 0, z = 0, y = 0, w, h, px = 150, spot = null, label = '', en = '', side = 0, shadow = true } = {}) {
  const t = tex(file); const ww = w / px, hh = h / px;
  const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .5, fog: true }); tinted.push(mat);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), mat); m.position.set(x, y + hh / 2, z);
  m.userData = { spot, label, en, side, top: new THREE.Vector3(x, y + hh * .62, z), aR: new THREE.Vector3(x + ww * .32, y + hh * .62, z), aL: new THREE.Vector3(x - ww * .32, y + hh * .62, z), base: new THREE.Vector3(x, y, z), w: ww, h: hh };
  scene.add(m);
  if (shadow) { const s = new THREE.Mesh(new THREE.PlaneGeometry(ww * 1.05, Math.min(1.2, ww * .35)), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: .5, fog: true })); s.rotation.x = -Math.PI / 2; s.position.set(x + ww * .06, y + .01, z + .05); scene.add(s); }
  if (spot) spots.push(m);
  return m;
}
// an invisible tappable spot (used on the reflection, which is a picture, not objects)
function ghost(x, y, z, w, h, spot, label, en, side) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData = { spot, label, en, side, top: new THREE.Vector3(x, y, z), aR: new THREE.Vector3(x, y, z), aL: new THREE.Vector3(x, y, z), base: new THREE.Vector3(x, y - h / 2, z), w, h, refl: true }; scene.add(m); spots.push(m); return m; }

/* ================= sky ================= */
const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, stars: { value: 0 }, time: { value: 0 } };
const sky = new THREE.Mesh(new THREE.PlaneGeometry(320, 140), new THREE.ShaderMaterial({
  uniforms: skyU, depthWrite: false, fog: false,
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 top,bot;uniform float stars,time;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec3 c=mix(bot,top,smoothstep(.0,.75,vUv.y));vec2 g=floor(vUv*vec2(900.,400.));float s=step(.9965,h(g));c+=vec3(s*(.6+.4*sin(time*2.+h(g+1.)*30.))*stars*smoothstep(.15,.6,vUv.y));gl_FragColor=vec4(c,1.);}`
}));
sky.position.set(0, 20, -80); scene.add(sky);

/* ================= ground + camp (spread out: the painted camp ground is ~2x deep so its patches read true at our camera pitch) ================= */
const groundMat = new THREE.MeshBasicMaterial({ color: 0x6f8f2a, fog: true }); tinted.push(groundMat);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -24); scene.add(ground);
const CW = 6.2, CD = 18, CZ0 = -20; // camp ground: x -3.1..3.1, z -20..-2
const gx = fx => -CW / 2 + fx * CW, gz = fy => CZ0 + fy * CD;
let glows = [], lanterns = [], dust, flies, rays = [], canopy, built = false;
function glow(x, y, z, s, k = 1, refl = false) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); m.position.set(x, y, z); m.scale.set(s, s, 1); m.userData.k = k; m.userData.refl = refl; scene.add(m); glows.push(m); return m; }
function buildCamp() {
  const gi = new Image(); gi.src = A('ground_camp');
  gi.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(gi, 10, 1010, 128, 128, 0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 34); t.magFilter = t.minFilter = THREE.NearestFilter; groundMat.map = t; groundMat.color.set(0xffffff); groundMat.needsUpdate = true; };
  const cgm = new THREE.MeshBasicMaterial({ map: tex(A('ground_camp')), fog: true }); tinted.push(cgm);
  const cg = new THREE.Mesh(new THREE.PlaneGeometry(CW, CD), cgm); cg.rotation.x = -Math.PI / 2; cg.position.set(0, .004, CZ0 + CD / 2); scene.add(cg);
  // the hill: rice terraces as a backdrop, the temple on it, the village board at its foot
  sprite(A('bg_hills'), { x: 0, z: -30, y: -1.6, w: 780, h: 826, px: 50, shadow: false });
  sprite(A('temple'), { x: 1.9, z: -27.5, y: 4.3, w: 340, h: 427, px: 150, shadow: false, spot: 'shrine', label: 'วัดบนเขา', en: 'TEMPLE ON THE HILL', side: -1 });
  sprite(A('board'), { x: -2.3, z: -22.5, w: 100, h: 110, px: 110, spot: 'board', label: 'ป้ายประกาศ', en: 'VILLAGE NEWS', side: 1 });
  sprite(A('tree_trunk'), { x: gx(.86), z: gz(.14), w: 180, h: 223, px: 95 });
  canopy = sprite(A('tree_canopy'), { x: gx(.84), z: gz(.14) + .02, y: 1.75, w: 460, h: 155, px: 105, shadow: false });
  sprite(A('gym_1'), { x: gx(.30), z: gz(.40), w: 400, h: 371, px: 135, spot: 'gym', label: 'ยิมศิริชัย', en: 'TRAINING', side: 1 });
  sprite(A('ring_1'), { x: gx(.80), z: gz(.40), w: 340, h: 277, px: 140, spot: 'ring', label: 'เวทีมวย', en: 'FIGHTS', side: -1 });
  sprite(A('platform'), { x: gx(.6), z: gz(.5), w: 280, h: 68, px: 170 });
  sprite(A('prop_tyres'), { x: gx(.56), z: gz(.36), w: 80, h: 88 });
  sprite(A('prop_kick_post'), { x: gx(.62), z: gz(.30), w: 72, h: 114 });
  sprite(A('prop_ice_bucket'), { x: gx(.95), z: gz(.44), w: 52, h: 56 });
  sprite(A('prop_pet_bowl_and_bed'), { x: gx(.45), z: gz(.60), w: 92, h: 50, spot: 'pets', label: 'มุมสัตว์เลี้ยง', en: 'CAMP PETS', side: 1 });
  sprite(A('office_1'), { x: gx(.16), z: gz(.77), w: 220, h: 226, px: 135, spot: 'office', label: 'สำนักงาน', en: 'MANAGEMENT', side: 1 });
  sprite(A('prop_earthen_water_jar'), { x: gx(.31), z: gz(.80), w: 76, h: 82 });
  sprite(A('bunk_1'), { x: gx(.70), z: gz(.77), w: 300, h: 228, px: 135, spot: 'dorm', label: 'บ้านพักนักมวย', en: 'CAMP OVERVIEW', side: -1 });
  // the canal bank: café over the water on the left, the market stalls on the right
  sprite(A('ground_bank'), { x: 0, z: -1.1, y: -.45, w: 780, h: 126, px: 115, shadow: false });
  sprite(A('cafe'), { x: -1.85, z: .5, y: -.4, w: 340, h: 326, px: 140, shadow: false, spot: 'cafe', label: 'คาเฟ่มะลิ', en: 'DATE SPOT', side: 1 });
  sprite(A('stall_1'), { x: .55, z: -1.6, w: 180, h: 167, spot: 'market', label: 'ตลาดนัด', en: 'NIGHT MARKET', side: -1 });
  sprite(A('stall_2'), { x: 1.75, z: -1.75, w: 180, h: 180 });
  sprite(A('stall_3'), { x: 2.95, z: -1.6, w: 180, h: 189 });
  sprite(A('boat'), { x: 1.4, z: 1.4, y: -.2, w: 280, h: 78, shadow: false });
  sprite(A('fg_leaves_l'), { x: -3.6, z: 2.4, y: -.3, w: 280, h: 421, px: 85, shadow: false });
  sprite(A('fg_leaves_r'), { x: 3.7, z: 2.9, y: -.3, w: 280, h: 409, px: 85, shadow: false });
  sprite(A('fg_leaves_l'), { x: -3.8, z: -9, w: 280, h: 421, px: 105, shadow: false });
  sprite(A('fg_leaves_r'), { x: 3.9, z: -15, w: 280, h: 409, px: 105, shadow: false });
  // lights that come on after sunset
  glow(gx(.30), 1.1, gz(.40) + .1, 2.6); glow(gx(.16), .8, gz(.77) + .1, 1.5); glow(gx(.70), .8, gz(.77) + .1, 1.9); glow(1.9, 5.6, -27.4, 2, .8);
  glow(-1.85, .55, .6, 2.4, 1.2); glow(.55, .6, -1.5, 1.2); glow(1.75, .6, -1.6, 1.2); glow(2.95, .6, -1.5, 1.2);
  for (let i = 0; i < 8; i++) glow(-.1 + i * .42, 1.2 + Math.sin(i * 1.3) * .05, -1.55, .45, .9);
  // fireflies over the camp, dust in the sun
  const mk = (n, col, size, box) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = box[0] + Math.random() * box[1]; p[i * 3 + 1] = box[5] + Math.random() * box[2]; p[i * 3 + 2] = box[3] + Math.random() * box[4]; } g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, color: col, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(m); return m; };
  dust = mk(LOW ? 30 : 60, 0xfff1c8, .09, [-4, 8, 3, -24, 22, 0]);
  flies = mk(LOW ? 24 : 50, 0xd8ff8a, .15, [-5, 10, 12, -1, 6, -13]); // they live in the reflection world
  const rayT = canvasTex(64, 256, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(255,236,190,.9)'); l.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); const s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(.5, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = s; g.fillRect(0, 0, w, h); });
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.5 + i * .15, 6), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); m.position.set(.7 + i * .6, 2.6, gz(.18) + i * .3); m.rotation.z = .42; scene.add(m); rays.push(m); }
  buildReflection();
  built = true;
}

/* ================= the canal surface (seen from above) ================= */
const wTex = tex(A('water')); wTex.wrapS = wTex.wrapT = THREE.RepeatWrapping;
const waterU = { map: { value: wTex }, time: { value: 0 }, deep: { value: new THREE.Color() }, shine: { value: new THREE.Color() }, night: { value: 0 } };
const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 24), new THREE.ShaderMaterial({
  uniforms: waterU, transparent: true, fog: false,
  vertexShader: 'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
  fragmentShader: `uniform sampler2D map;uniform float time,night;uniform vec3 deep,shine;varying vec3 wp;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 p=wp.xz;float r=sin(p.x*3.1+time*1.3+sin(p.y*2.2+time))*.5+sin(p.x*7.3-time*1.9+p.y*4.)*.3+sin(p.y*9.+time*2.4)*.2;
  vec2 cell=floor(vec2(p.x*5.+sin(p.y*3.+time)*.6,p.y*26.));float st=step(.86,h(cell+vec2(0.,floor(time*1.5))))*smoothstep(.1,.8,r);
  vec3 tx=texture2D(map,vec2(p.x/5.2+time*.004,p.y/7.8)).rgb;vec3 c=mix(deep,deep*tx*2.2,.6)+shine*st*.28;
  vec2 g=floor(p*vec2(18.,30.));c+=vec3(step(.995,h(g))*night*(.5+.5*sin(time*3.+h(g)*40.)));
  gl_FragColor=vec4(c,1.);}`
}));
water.rotation.x = -Math.PI / 2; water.position.set(0, -.12, 10.6); scene.add(water);

/* ================= the reflection world (a live, upside-down, night picture of the camp) ================= */
const RT = new THREE.WebGLRenderTarget(LOW ? 320 : 480, LOW ? 480 : 720, { colorSpace: THREE.SRGBColorSpace });
const rcam = new THREE.PerspectiveCamera(44, 2 / 3, .1, 200);
rcam.position.set(0, 9.5, 9); rcam.lookAt(0, 1.2, -12);
const RW = 10, RH = 15; // the reflection plane, hanging below the water line at z=0
const reflU = { map: { value: RT.texture }, time: { value: 0 }, show: { value: 0 } };
const refl = new THREE.Mesh(new THREE.PlaneGeometry(RW, RH), new THREE.ShaderMaterial({
  uniforms: reflU, fog: false, transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D map;uniform float time,show;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
    float d=1.-vUv.y; // 0 at the water line, 1 at the bottom
    vec2 uv=vec2(vUv.x,d); // flipped: the camp hangs upside down
    float wob=sin(uv.y*60.-time*1.6)*.004*(1.+d*2.)+sin(uv.y*13.+time*.7)*.006;
    uv.x+=wob; uv.y+=sin(uv.x*40.+time)*.002;
    vec3 c=texture2D(map,clamp(vec2(uv.x,uv.y),0.,1.)).rgb;
    c*=vec3(.42,.48,.9);
    float band=exp(-pow((vUv.x-.15-d*.7)*4.2,2.));
    float neb=n(vUv*vec2(6.,9.)+time*.02)*n(vUv*vec2(17.,23.));
    c+=vec3(.35,.45,.9)*band*neb*1.4*smoothstep(.25,.7,d);
    vec2 g=floor(vUv*vec2(260.,390.));float s=step(.993,h(g))*(.5+.5*sin(time*2.5+h(g)*50.));
    c+=vec3(s)*smoothstep(.2,.8,d)*(.4+band);
    c=mix(c,vec3(.07,.09,.25),smoothstep(.55,1.,d)*.55);
    float line=smoothstep(.03,.0,d);c+=vec3(1.,.85,.6)*line*.6;
    float edge=smoothstep(0.,.08,vUv.x)*smoothstep(1.,.92,vUv.x);
    gl_FragColor=vec4(c,show*edge);}`
}));
refl.position.set(0, -RH / 2 - .15, 0); scene.add(refl);
const R = (fx, fy) => new THREE.Vector3(-RW / 2 + fx * RW, -.15 - fy * RH, .05);
function buildReflection() {
  const p1 = R(.28, .30), p2 = R(.70, .46), p3 = R(.30, .64), p4 = R(.70, .82);
  ghost(p1.x, p1.y, .1, 2.6, 2, 'ghost', 'ศาลนางตานี', 'SPIRIT SHRINE', 1);
  ghost(p2.x, p2.y, .1, 2.6, 2, 'radio', 'คลื่นวิทยุยามดึก', 'RADIO QUIZ', -1);
  ghost(p3.x, p3.y, .1, 2.6, 2, 'stars', 'ดูดาวริมคลอง', 'STARGAZING', 1);
  ghost(p4.x, p4.y, .1, 2.6, 2, 'boat', 'ท่าเรือ', 'COMING SOON', -1);
  const kt = canvasTex(16, 12, g => { g.fillStyle = '#3f8a3a'; g.fillRect(2, 6, 12, 4); g.fillStyle = '#e8638c'; g.fillRect(4, 4, 8, 2); g.fillStyle = '#fff3c8'; g.fillRect(7, 1, 2, 3); }, true);
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: kt, transparent: true, depthWrite: false, opacity: 0 })); m.scale.set(.42, .32, 1);
    const x = -4 + Math.random() * 8, y = -1 - Math.random() * 16; m.position.set(x, y, .6 + Math.random() * 1.5); scene.add(m);
    const g = glow(x, y + .1, m.position.z, .9, 1.1, true); lanterns.push({ m, g, x, y, v: .1 + Math.random() * .2, ph: Math.random() * 6 });
  }
}

/* ================= time of day (by scroll) ================= */
const K = {
  skyTop: [[0, '#2f7fe0'], [.35, '#3d7fd8'], [.55, '#f08a5b'], [.7, '#2b2f6e'], [1, '#0c0f30']],
  skyBot: [[0, '#cfe6ff'], [.35, '#ffd9a0'], [.55, '#ffb07a'], [.7, '#6a4f8a'], [1, '#14173f']],
  tint: [[0, '#ffffff'], [.35, '#fff3e0'], [.55, '#ffc9a0'], [.68, '#9c90c4'], [1, '#5f66a8']],
  deep: [[0, '#2f78a8'], [.45, '#3c6f96'], [.65, '#2a3d6e'], [1, '#141a44']],
  shine: [[0, '#d9f4ff'], [.5, '#ffd49a'], [1, '#ffd48a']],
};
const _c = new THREE.Color(), _d = new THREE.Color();
function ramp(arr, s, out) { for (let i = 1; i < arr.length; i++) if (s <= arr[i][0] || i === arr.length - 1) { const a = arr[i - 1], b = arr[i], t = THREE.MathUtils.clamp((s - a[0]) / (b[0] - a[0]), 0, 1); _c.set(a[1]); _d.set(b[1]); return out.copy(_c).lerp(_d, t); } return out; }
const ss = THREE.MathUtils.smoothstep;

/* ================= post ================= */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
let bloom = null, hts = null, vts = null;
if (Q.get('fx') === '1' && !LOW) {
  bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .7, .55, .72); composer.addPass(bloom);
  hts = new ShaderPass(HorizontalTiltShiftShader); vts = new ShaderPass(VerticalTiltShiftShader); hts.uniforms.r.value = vts.uniforms.r.value = .5; composer.addPass(hts); composer.addPass(vts);
}
composer.addPass(new OutputPass());

/* ================= camera path: hill → camp → bank → dive → reflection ================= */
const KP = [
  [0.00, [0, 9.2, -13.5], [0, 2.6, -27]],
  [0.18, [0, 8.6, -7.5], [0, .6, -18]],
  [0.36, [0, 8.2, -1.5], [0, .2, -11.5]],
  [0.52, [0, 7.0, 5.5], [0, -.2, -4.5]],
  [0.64, [0, 4.2, 12], [0, -1.4, -1]],
  [0.75, [0, -2.8, 20], [0, -3.4, 0]],
  [1.00, [0, -7.4, 22], [0, -7.6, 0]],
];
const posC = new THREE.CatmullRomCurve3(KP.map(k => new THREE.Vector3(...k[1])), false, 'centripetal');
const lookC = new THREE.CatmullRomCurve3(KP.map(k => new THREE.Vector3(...k[2])), false, 'centripetal');
function sToU(s) { for (let i = 1; i < KP.length; i++) if (s <= KP[i][0]) { const t = (s - KP[i - 1][0]) / (KP[i][0] - KP[i - 1][0]); return (i - 1 + t) / (KP.length - 1); } return 1; }
const rig = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
function rigAt(s, out) { const u = sToU(THREE.MathUtils.clamp(s, 0, 1)); posC.getPoint(u, out.pos); lookC.getPoint(u, out.look); return out; }
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w / h < .8 ? 42 : 30; camera.updateProjectionMatrix();
  if (hts) { hts.uniforms.h.value = 3 / w; vts.uniforms.v.value = 3 / h; }
}
addEventListener('resize', resize);

/* ================= input: a smooth scroller (spring + inertia) ================= */
let S = .3, target = .3, vel = 0, drag = null;
const SPAN = () => innerHeight * 4.2;
const busy = () => !!fly || pageOpen;
canvas.addEventListener('pointerdown', e => { if (busy()) return; drag = { y: e.clientY, x: e.clientX, s: target, moved: 0, hist: [[performance.now(), e.clientY]] }; canvas.setPointerCapture(e.pointerId); vel = 0; });
canvas.addEventListener('pointermove', e => { if (!drag) return; const dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dy), Math.abs(e.clientX - drag.x)); target = THREE.MathUtils.clamp(drag.s - dy / SPAN(), -.03, 1.03); drag.hist.push([performance.now(), e.clientY]); if (drag.hist.length > 6) drag.hist.shift(); });
canvas.addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null;
  if (d.moved < 8) { tapAt(e.clientX, e.clientY); return; }
  const [t0, y0] = d.hist[0], [t1, y1] = d.hist[d.hist.length - 1]; const v = (y1 - y0) / Math.max(16, t1 - t0); vel = -v * 16 / SPAN(); });
addEventListener('wheel', e => { if (busy()) return; target = THREE.MathUtils.clamp(target + e.deltaY / (SPAN() * .9), 0, 1); }, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Escape' && pageOpen) closePage(); if (busy()) return; if (e.key === 'ArrowDown' || e.key === 'PageDown') target = Math.min(1, target + .08); if (e.key === 'ArrowUp' || e.key === 'PageUp') target = Math.max(0, target - .08); });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tapAt(x, y) { ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(spots)[0]; if (hit && hit.object.userData.spot) openSpot(hit.object, x, y); }

/* ================= labels: big type, Thai over English, alternating sides ================= */
const tagsEl = $('#tags'); const tagEls = new Map();
function makeTags() {
  const T = todo();
  spots.forEach(m => { const u = m.userData; const b = document.createElement('button'); b.className = 'tag ' + (u.side < 0 ? 'l' : 'r') + (u.refl ? ' night' : '');
    const n = T[u.spot]; b.innerHTML = `<span class="th">${u.label}${n ? `<i class="n">${n}</i>` : ''}</span><span class="en">${u.en}</span>`;
    b.onclick = () => { const r = b.getBoundingClientRect(); openSpot(m, r.left + r.width / 2, r.top + r.height / 2); }; tagsEl.appendChild(b); tagEls.set(m, b); });
}
const v3 = new THREE.Vector3();
const tagW = new Map();
function placeTags() {
  const W = innerWidth, H = innerHeight, L0 = W < 700 ? 96 : 120, R0 = W - (W < 700 ? 62 : 80);
  const shown = [];
  tagEls.forEach((el, m) => { const u = m.userData; v3.copy(u.side < 0 ? u.aL : u.aR).project(camera);
    const dist = camera.position.distanceTo(u.base); const near = u.refl ? S > .72 : (dist < (u.spot === 'shrine' || u.spot === 'board' ? 23 : 17) && S < .7);
    let on = v3.z < 1 && near && v3.y > -.5 && v3.y < .68 && Math.abs(v3.x) < .9 && !busy() && !(u.spot === 'pets' && !(v3.y > -.2 && v3.y < .4));
    let x = (v3.x + 1) / 2 * W; const y = (1 - v3.y) / 2 * H;
    if (!tagW.has(el) && el.offsetWidth) tagW.set(el, el.offsetWidth); const w = tagW.get(el) || 160;
    let side = u.side < 0 ? 'l' : 'r';
    if (side === 'r' && x + 14 + w > R0) side = (x - 14 - w >= L0) ? 'l' : 'r';
    if (side === 'l' && x - 14 - w < L0) side = (x + 14 + w <= R0) ? 'r' : 'l';
    if (side === 'r') x = Math.max(L0 - 14, Math.min(x, R0 - w - 14)); else x = Math.min(R0 + 14, Math.max(x, L0 + w + 14));
    el.classList.toggle('l', side === 'l'); el.classList.toggle('r', side === 'r');
    const x0 = side === 'r' ? x + 14 : x - 14 - w;
    if (on) { for (const o of shown) if (Math.abs(o.y - y) < 44 && x0 < o.x0 + o.w && o.x0 < x0 + w) { on = false; break; } }
    if (on) shown.push({ x0, w, y });
    el.classList.toggle('on', on);
    el.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; });
}

/* ================= pages ================= */
let pageOpen = false, fly = null;
const row = (a, b, c) => `<div class="row"><div><div class="ra">${a}</div>${b ? `<div class="rb">${b}</div>` : ''}</div><div class="rc">${c}</div></div>`;
const empty = t => `<p class="empty">${t}</p>`;
const stub = t => empty('ต้นแบบ: ' + t);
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
  event: () => ({ t: 'กิจกรรมคริสต์มาส', e: 'EVENT', sub: 'ถึงปลายเดือนธันวาคม', body: stub('ในเกมจริงพาไปหน้ากิจกรรมคริสต์มาส') }),
  mail: () => ({ t: 'จดหมาย', e: 'MAIL', sub: `${(G.mail || []).filter(m => !m.done).length} ฉบับยังไม่ได้อ่าน`, body: (G.mail || []).slice(-8).reverse().map(m => row(m.title || m.t || m.from || 'จดหมาย', m.body ? String(m.body).slice(0, 60) : '', m.done ? '' : '<b class="warn">ใหม่</b>')).join('') || empty('ยังไม่มีจดหมาย') }),
  people: () => ({ t: 'คนรู้จัก', e: 'PEOPLE', sub: 'นักมวยและคนที่สนิท', body: roster().map(f => row(f.name, `ความไว้ใจ ${Math.round(f.trust || 0)} · สนิท ${Math.round(f.bond || 0)}`, '')).join('') }),
  cal: () => ({ t: 'ตารางสัปดาห์', e: 'SCHEDULE', sub: `สัปดาห์ ${G.week}`, body: (G.bookings || []).map(b => row(`${name(b.a)} vs ${name(b.b)}`, `สัปดาห์ ${b.week}`, '')).join('') || empty('ยังไม่มีนัดในตาราง') }),
  bag: () => ({ t: 'กระเป๋า', e: 'ITEMS', sub: 'ของในค่าย', body: stub('ในเกมจริงคือของที่ผู้เล่นมี') }),
  settings: () => ({ t: 'ตั้งค่า', e: 'SETTINGS', sub: '', body: stub('ในเกมจริงคือหน้าตั้งค่าเดิม') }),
};
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const curLook = new THREE.Vector3(), tmp = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
function openSpot(m, x, y) {
  if (busy()) return;
  const u = m.userData; const focus = new THREE.Vector3(u.base.x, u.base.y + u.h * .45, u.base.z);
  const to = u.refl ? { pos: new THREE.Vector3(focus.x * .8, focus.y, 5.5), look: focus } : { pos: new THREE.Vector3(u.base.x, focus.y + 1.6 + u.h * .3, u.base.z + 2.8 + u.h * .7), look: focus };
  document.body.classList.add('flying');
  fly = { from: { pos: camera.position.clone(), look: curLook.clone() }, to, t0: performance.now(), dur: REDUCED ? 1 : 720, then: () => showPage(u.spot, x, y) };
}
function showPage(k, x, y) {
  const p = PAGE[k](); const el = $('#page');
  el.querySelector('h1').textContent = p.t; el.querySelector('.en').textContent = p.e; el.querySelector('.sub').textContent = p.sub; el.querySelector('.body').innerHTML = p.body;
  el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
  el.classList.add('open'); pageOpen = true; setTimeout(() => el.querySelector('.back').focus({ preventScroll: true }), 50);
}
function closePage() {
  const el = $('#page'); el.classList.remove('open'); pageOpen = false;
  if (!el.dataset.ui) { rigAt(THREE.MathUtils.clamp(S, 0, 1), tmp); fly = { from: { pos: camera.position.clone(), look: curLook.clone() }, to: { pos: tmp.pos.clone(), look: tmp.look.clone() }, t0: performance.now() + 160, dur: REDUCED ? 1 : 640, back: true }; }
  else document.body.classList.remove('flying');
  delete el.dataset.ui;
}
$('#page .back').onclick = closePage;
document.querySelectorAll('[data-page]').forEach(b => b.addEventListener('click', () => { if (busy()) return; const r = b.getBoundingClientRect(); $('#page').dataset.ui = 1; document.body.classList.add('flying'); showPage(b.dataset.page, r.left + r.width / 2, r.top + r.height / 2); }));

/* ================= HUD ================= */
function hud() {
  $('#wk').textContent = G.week; $('#cash').textContent = baht(G.cash); $('#rep').textContent = G.rep || 0; $('#src').textContent = SRC;
  const T = todo(); const n = Object.keys(T).length;
  $('#kru-t').textContent = n ? (T.gym ? `ยังไม่ยืนยันโปรแกรมฝึก ${T.gym} คน` : T.dorm ? 'ยังไม่ได้เลือกกิจกรรมค่ายนะ' : 'ยังไม่มีไฟต์ในตาราง') : 'ทำครบแล้ว จบสัปดาห์ได้เลย';
  const mail = (G.mail || []).filter(m => !m.done).length; const mn = $('#mailn'); if (mail) mn.textContent = mail; else mn.remove();
}
(() => { const g = $('#girl'), gb = $('#girl .bub'); let sx = null, dx = 0;
  gb.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sx = e.clientX; dx = 0; gb.setPointerCapture(e.pointerId); g.style.transition = 'none'; });
  gb.addEventListener('pointermove', e => { if (sx == null) return; dx = Math.max(0, e.clientX - sx); g.style.transform = `translateX(${dx}px)`; g.style.opacity = 1 - dx / 300; });
  const end = () => { if (sx == null) return; sx = null; g.style.transition = ''; if (dx > 80) { g.classList.add('gone'); document.body.classList.add('nogirl'); } else { g.style.transform = ''; g.style.opacity = ''; } };
  gb.addEventListener('pointerup', end); gb.addEventListener('pointercancel', end);
  const bye = () => { g.classList.add('gone'); document.body.classList.add('nogirl'); }; $('#later').onclick = bye; $('#talk').onclick = bye;
})();

/* ================= loop ================= */
const clock = new THREE.Clock(); let slow = 0, rtFrame = 0;
function renderReflection(nt, tint) {
  ramp(K.tint, 1, _d); tinted.forEach(m => m.color.copy(_d));
  const rv = refl.visible, wv = water.visible; refl.visible = false; water.visible = true;
  const go = glows.map(g => g.material.opacity); glows.forEach(g => g.material.opacity = g.userData.refl ? 0 : g.userData.k);
  const lo = lanterns.map(L => L.m.visible); lanterns.forEach(L => L.m.visible = false);
  const fv = flies.visible, dv = dust.visible; flies.visible = dust.visible = false;
  const st = skyU.top.value.clone(), sb = skyU.bot.value.clone(); ramp(K.skyTop, 1, skyU.top.value); ramp(K.skyBot, 1, skyU.bot.value); skyU.stars.value = 1;
  const fc = scene.fog.color.clone(), fn = scene.fog.near, ff = scene.fog.far; scene.fog.color.set('#14173f'); scene.fog.near = 26; scene.fog.far = 80;
  const cc = new THREE.Color(); renderer.getClearColor(cc);
  renderer.setRenderTarget(RT); renderer.setClearColor('#14173f'); renderer.render(scene, rcam); renderer.setRenderTarget(null); renderer.setClearColor(cc);
  refl.visible = rv; water.visible = wv; glows.forEach((g, i) => g.material.opacity = go[i]); lanterns.forEach((L, i) => L.m.visible = lo[i]); flies.visible = fv; dust.visible = dv;
  skyU.top.value.copy(st); skyU.bot.value.copy(sb); skyU.stars.value = nt; scene.fog.color.copy(fc); scene.fog.near = fn; scene.fog.far = ff; tinted.forEach(m => m.color.copy(tint));
}
function tick() {
  const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
  if (!drag && !busy()) { target += vel; vel *= Math.pow(.9, dt * 60); if (target < 0) { target += (0 - target) * .2; vel = 0; } if (target > 1) { target += (1 - target) * .2; vel = 0; } }
  const k = REDUCED ? 1 : 1 - Math.exp(-dt * 7); S += (THREE.MathUtils.clamp(target, -.03, 1.03) - S) * k;
  const s = THREE.MathUtils.clamp(S, 0, 1); rigAt(s, rig);
  if (fly) { const q = THREE.MathUtils.clamp((performance.now() - fly.t0) / fly.dur, 0, 1), e = ease(q);
    camera.position.lerpVectors(fly.from.pos, fly.to.pos, e); curLook.lerpVectors(fly.from.look, fly.to.look, e); camera.lookAt(curLook);
    if (q >= 1) { const f = fly; fly = null; if (f.then) f.then(); if (f.back) document.body.classList.remove('flying'); }
  } else if (!pageOpen) { camera.position.copy(rig.pos); if (!REDUCED) { camera.position.x += Math.sin(t * .35) * .1; camera.position.y += Math.sin(t * .5) * .03; } curLook.copy(rig.look); camera.lookAt(curLook); }
  ramp(K.skyTop, s, skyU.top.value); ramp(K.skyBot, s, skyU.bot.value); skyU.time.value = t; const nt = ss(s, .55, .72); skyU.stars.value = nt;
  const under = ss(-camera.position.y, -.4, .6);
  _c.copy(skyU.bot.value).lerp(_d.set('#0b0e2c'), under); scene.fog.color.copy(_c); renderer.setClearColor(_c);
  scene.fog.near = 26 - under * 20; scene.fog.far = 80 - under * 40;
  ramp(K.tint, s, _d); const tint = _d.clone(); tinted.forEach(m => m.color.copy(tint));
  ramp(K.deep, s, waterU.deep.value); ramp(K.shine, s, waterU.shine.value); waterU.time.value = t; waterU.night.value = nt;
  water.visible = camera.position.y > .05;
  reflU.time.value = t; reflU.show.value = ss(s, .6, .72);
  if (built) {
    glows.forEach((g, i) => { const b = g.userData.refl ? ss(s, .66, .76) : nt; g.material.opacity = b * g.userData.k * (REDUCED ? 1 : .85 + .15 * Math.sin(t * 6 + i * 1.7)); });
    lanterns.forEach(L => { const x = L.x + (REDUCED ? 0 : Math.sin(t * L.v + L.ph) * .5), y = L.y + (REDUCED ? 0 : Math.sin(t * .6 + L.ph) * .12); L.m.position.x = x; L.m.position.y = y; L.g.position.set(x, y + .12, L.m.position.z); L.m.material.opacity = ss(s, .66, .76); });
    const day = 1 - ss(s, .45, .6); dust.material.opacity = .8 * day; flies.material.opacity = ss(s, .7, .8);
    if (!REDUCED) { const p = dust.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + dt * .12; if (y > 3) y = 0; p.setY(i, y); } p.needsUpdate = true;
      const q = flies.geometry.attributes.position; for (let i = 0; i < q.count; i++) { q.setX(i, q.getX(i) + Math.sin(t * .8 + i * 3) * dt * .25); q.setY(i, q.getY(i) + Math.cos(t * 1.1 + i) * dt * .2); } q.needsUpdate = true; flies.material.size = .15 * (.7 + .3 * Math.sin(t * 5)); }
    rays.forEach((r, i) => r.material.opacity = (.1 + .06 * Math.sin(t * .7 + i)) * day);
    if (canopy && !REDUCED) canopy.position.x = canopy.userData.base.x + Math.sin(t * .8) * .03;
    if (reflU.show.value > 0 && rtFrame < 12 && (t > 1.5)) { rtFrame++; renderReflection(nt, tint); }
  }
  placeTags();
  document.body.classList.toggle('deep', s > .7);
  if (dt > .045) slow++; else slow = Math.max(0, slow - 1);
  if (slow > 40 && bloom && Q.get('q') !== 'hi') { bloom.enabled = false; hts.enabled = vts.enabled = false; }
  composer.render(dt);
  requestAnimationFrame(tick);
}
readSave().then(() => { buildCamp(); makeTags(); hud(); resize(); target = S = +(Q.get('s') || .3); rigAt(S, rig); curLook.copy(rig.look); requestAnimationFrame(tick); setTimeout(() => document.body.classList.add('ready'), 300); });
