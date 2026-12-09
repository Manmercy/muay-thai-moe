/* Muay Thai Moe — the player's phone (prototype). Chat · Feed · Calls, profiles, video call.
   Sample content only: nothing here changes the save or the balance. Values shown as "+สนิท" are proposals from the spec. */
(() => {
const $ = s => document.querySelector(s);
const A = '../a/';
const FACE = (id, m = 'casual') => `${A}${id}_${m}_face.webp`;
const POR = id => `${A}${id}_casual.webp`;
const PORM = (id, m = '') => { m = String(m).replace('casual_', ''); return `${A}${id}_casual${['flustered', 'pout', 'sad'].includes(m) ? '_' + m : ''}.webp`; };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const P = {
  kati: { n: 'กะทิ', full: 'กะทิ ศิริชัย', c: '#d23246', bio: 'ลูกสาวค่ายศิริชัย 🥊 ตื่นตีห้า ชกกระสอบก่อนกินข้าว', cover: 'bg_camp_day' },
  mali: { n: 'มะลิ', full: 'มะลิ', c: '#3d6fd8', bio: 'เด็กบ้านนอกจากทะเล 🌊 ส่งเงินให้ยายทุกเดือน · ขนมกล้วยอร่อยที่สุดในค่าย', cover: 'bg_andaman' },
  rin: { n: 'ริน', full: 'ริน', c: '#2f8a57', bio: 'นักศึกษาวิทย์กีฬา 📊 ทุกหมัดวัดได้ · ช่อง YouTube วิเคราะห์มวย', cover: 'bg_hall' },
  ploy: { n: 'พลอย', full: 'พลอย', c: '#6c3fb0', bio: 'กัปตันพยัคฆ์ทอง 🐯 เกิดโคราช · คุณพ่อเป็นครูพละ', cover: 'bg_doisuthep' },
  fah: { n: 'ฟ้า', full: 'ฟ้า', c: '#c9a227', bio: 'ผมเงินไม่ได้ย้อม ⚡ ใครชนะฟ้าได้ ฟ้าจะยอมฟังเรื่องนึง', cover: 'bg_fair' },
  coach: { n: 'ครูแดง', c: '#8a3b12', face: `${A}coach_face.webp` },
};
const fc = (id, m) => id === 'coach' ? P.coach.face : FACE(id, m);
const G = () => window.HUB_G || {};
const bond = id => { const f = (G().F || {})[id]; return f ? Math.round(f.bond || 0) : 0; };
const lover = id => (G().lovers || []).includes(id) || G().romance === id;
const friend = id => !!P[id]; // in the prototype: the five heroines are friends; regional champions are not yet
const HEARTS = id => { const b = Math.max(0, Math.min(5, Math.round(bond(id) / 20))); return '♥'.repeat(b) + `<i>${'♥'.repeat(5 - b)}</i>`; };
const TIER = id => { const b = bond(id); return lover(id) ? 'คนรัก ♥' : b >= 75 ? 'คนพิเศษ' : b >= 40 ? 'คนสนิท' : b >= 20 ? 'เพื่อนร่วมค่าย' : 'คนรู้จัก'; };

/* ---------- sample chats: a short history + one new topic with three replies ---------- */
const CH = {
  kati: { last: '2 นาที', hist: [['her', 'ผู้จัดการคะ น้องลูกป้าแสงมาซ้อมแต่เช้าเลย ยืนรอหน้าค่ายตั้งแต่หกโมง', 'happy'], ['me', 'ขยันเหมือนใครบางคนเลยนะ'], ['her', 'หนูเหรอคะ! หนูมาห้าโมงครึ่งค่ะ ชนะขาดดด', 'happy']],
    nu: [['her', 'วันนี้หนูเตะกระสอบขาดไปหนึ่งใบ… ครูแดงยังไม่รู้ ช่วยหนูด้วยนะคะ 🙏', 'casual_flustered']],
    opt: [['เดี๋ยวพี่ซื้อใบใหม่ให้ ไม่ต้องบอกครู', 'warm', 'จริงเหรอคะ! ผู้จัดการใจดีที่สุดในโลกเลย 💕 หนูจะเตะใบใหม่ให้เบาลง… นิดนึง', 'happy'],
      ['ไปสารภาพกับครูด้วยกันไหม', 'plain', 'ฮือ… ก็ได้ค่ะ แต่ผู้จัดการต้องยืนข้างหนูนะ', 'casual'],
      ['หักค่าขนมเดือนนี้นะ', 'bad', 'ผู้จัดการใจร้าย! หนูงอนแล้ว 😤', 'casual_pout']] },
  mali: { last: '15 นาที', hist: [['her', 'ผู้จัดการ~ มะลิบันทึกชื่อคุณในโทรศัพท์ว่า ‘ขนมครกของมะลิ’ แล้วนะ', 'happy'], ['me', 'งั้นเธอคือ ‘ส้มตำของฉัน’'], ['her', 'ชื่อนี้น่ารักดีค่ะ~', 'flustered']],
    nu: [['her', 'ยายโทรมาบอกว่าหายไอแล้วค่ะ 🥹 มะลิดีใจจนร้องไห้ในห้องน้ำเลย', 'casual_sad']],
    opt: [['ดีใจด้วยนะ เย็นนี้ไปกินขนมฉลองกัน', 'warm', 'ไปค่ะ! มะลิเลี้ยงเองนะ วันนี้มะลิรวยความสุข~', 'happy'],
      ['ดีแล้ว ฝากสวัสดียายด้วย', 'plain', 'ได้ค่ะ ยายถามถึงผู้จัดการบ่อยเลยนะ', 'casual'],
      ['ร้องไห้ทำไม ไม่เห็นต้องร้อง', 'bad', '…ค่ะ มะลิแค่ดีใจเฉยๆ', 'casual_sad']] },
  rin: { last: '1 ชม.', hist: [['her', 'สรุปสถิติสัปดาห์นี้แนบไว้ในไฟล์แล้วค่ะ อัตราเข้าเป้าเตะซ้ายของกะทิ +6%', 'casual'], ['me', 'เก่งมาก ทำทั้งคืนเลยเหรอ'], ['her', 'สามชั่วโมงสิบสองนาทีค่ะ ไม่ได้นับเวลาที่เหม่อ', 'flustered']],
    nu: [['her', 'คำถามเชิงสถิติ: ถ้าคนหนึ่งดูวิดีโอไฟต์ของอีกคนซ้ำ 14 รอบ แปลว่าอะไรคะ', 'casual']],
    opt: [['แปลว่าเขาคิดถึงคนนั้นอยู่', 'warm', '…ข้อมูลไม่พอสรุปค่ะ แต่สมมติฐานของคุณ น่าจะถูก 📈', 'flustered'],
      ['แปลว่ากำลังหาจุดอ่อน', 'plain', 'สมเหตุสมผลค่ะ ฉันจะบันทึกไว้แบบนั้น', 'casual'],
      ['แปลว่าว่างมาก', 'bad', 'ฉันไม่ได้ว่างค่ะ จบข้อความ', 'angry']] },
  ploy: { last: 'เมื่อวาน', hist: [['her', 'สวัสดีค่ะ พลอยจากพยัคฆ์ทอง ขอโทษเรื่องฟ้าที่ตลาดนัดอีกครั้งนะคะ', 'casual'], ['me', 'ไม่เป็นไร ฟ้าก็แค่ปากไว']],
    nu: [['her', 'พรุ่งนี้ฉันซ้อมสามรอบค่ะ ไม่ใช่เพราะอยากชนะกะทิอย่างเดียว …แต่อยากให้วันนั้นมาถึงเร็วๆ', 'casual']],
    opt: [['ฉันก็รอวันนั้นอยู่', 'warm', 'งั้นวันนั้นอย่ามาช้านะคะ ฉันจะมองหาคุณที่มุมเวที', 'flustered'],
      ['อย่าซ้อมหนักเกินไป', 'plain', 'ขอบคุณค่ะ กัปตันต้องเป็นตัวอย่าง แต่ฉันจะพักให้พอ', 'casual'],
      ['กะทิไม่แพ้หรอก', 'bad', 'เราจะได้รู้กันบนเวทีค่ะ', 'angry']] },
  fah: { last: '3 ชม.', hist: [['her', 'เฮ้ย กระสอบค่ายนายแข็งชะมัด หน้าแข้งฟ้าม่วงไปสามวัน', 'angry'], ['me', 'มาซ้อมอีกสิ เดี๋ยวเตรียมน้ำแข็งไว้ให้']],
    nu: [['her', 'คืนนี้มีตลาดนัด ฟ้าจะไปกินหมูปิ้ง 20 ไม้ …นายไม่ได้ถูกชวนนะ แค่บอกเฉยๆ', 'casual_pout']],
    opt: [['งั้นฉันบังเอิญไปเดินแถวนั้นพอดี', 'warm', 'ฮึ่ม… ถ้าบังเอิญจริงก็ช่วยถือไม้หมูปิ้งแล้วกัน 😏', 'happy'],
      ['กินเยอะระวังน้ำหนักเกินนะ', 'plain', 'ฟ้าเผาผลาญเก่งย่ะ ไม่ต้องห่วง', 'casual'],
      ['ไม่ได้ชวนก็ไม่ไป', 'bad', 'ก็ดี! …ไม่ได้อยากให้ไปซักหน่อย', 'casual_pout']] },
};
const GROUP = { last: 'เพิ่งนี้', lines: [['kati', 'ใครเห็นผ้าพันมือสีแดงของหนูบ้างงง', 'casual'], ['rin', 'อยู่ในตะกร้าผ้า ช่องที่สามจากซ้าย ตามตารางซักผ้าค่ะ', 'casual'],
  ['mali', 'มะลิซักให้แล้วนะ~ หอมกลิ่นมะลิด้วย 🌼', 'happy'], ['kati', 'มะลิคือนางฟ้า!!', 'happy'], ['coach', 'ใครยังไม่วอร์ม ห้าโมงเย็นวิ่งรอบสนามสิบรอบ', ''],
  ['kati', '…หนูวอร์มแล้วค่ะครู', 'casual_flustered'], ['rin', 'จากข้อมูล กะทิยังไม่ได้วอร์มค่ะ', 'casual'], ['kati', 'รินนนน 😭', 'casual_sad']] };

/* ---------- sample feed ---------- */
const FEED = [
  { id: 'p1', who: 'mali', t: '20 นาที', img: 'bg_food', cap: 'ขนมกล้วยสูตรยาย 🍌 ใครอยากกินยกมือ!', likes: 23, npc: [['kati', 'ยกสองมือ!!'], ['rin', 'คำนวณแคลอรี่ให้ไหมคะ']],
    opt: [['ขอสองชิ้น เก็บไว้ให้ด้วย!', 'warm', 'เก็บไว้ให้แล้วค่ะ~ ชิ้นที่สวยที่สุดเลย'], ['หน้าตาน่ากินมาก', 'plain', 'ขอบคุณค่ะ 😊'], ['ระวังน้ำหนักขึ้นก่อนชั่งนะ', 'bad', 'ง่าาา ผู้จัดการ…']] },
  { id: 'p2', who: 'kati', t: '1 ชม.', img: 'bg_camp_day', cap: 'ซ้อมเช้า 6 โมง ☀️ วันนี้ใครมาสายต้องเลี้ยงชาเย็น #ศิริชัย', likes: 41, npc: [['coach', 'มาสายคนแรกคือกะทิ'], ['mali', '555555']],
    opt: [['ชาเย็นแก้วใหญ่นะ', 'warm', 'ผู้จัดการต้องมาเป็นพยานด้วยนะคะ! 😆'], ['ขยันมาก', 'plain', 'ขอบคุณค่าาา'], ['ครูบอกว่าเธอมาสายนี่', 'bad', 'ไม่จริงงง หนูแค่ผูกเชือกรองเท้า!']] },
  { id: 'p3', who: 'fah', t: '3 ชม.', img: 'bg_fair', cap: 'ตลาดนัดคืนนี้ หมูปิ้งร้านป้าแจ่ม 10/10 ⚡ (ไม่ได้รอใครนะ)', likes: 58, npc: [['ploy', 'ฟ้า กลับก่อนสี่ทุ่มนะ'], ['kati', 'ไม่รอใครแต่ถ่ายรูปไว้ให้ดู 🤭']],
    opt: [['ไว้ไปด้วยกันรอบหน้า', 'warm', 'ฮึ… ถ้านายจ่ายก็คิดดู'], ['น่ากินจัง', 'plain', 'แน่นอน ฟ้าเลือกร้านไม่เคยพลาด'], ['กินคนเดียวเหงาไหม', 'bad', 'ไม่เหงาย่ะ!']] },
  { id: 'p4', who: 'rin', t: 'เมื่อวาน', img: 'bg_hall', cap: 'คลิปใหม่: ทำไมเตะซ้ายถึงชนะคะแนนในยกที่ 3 📊 ลิงก์ในโปรไฟล์', likes: 112, npc: [['kati', 'มีหนูในคลิปด้วย!!'], ['fah', 'ทำไมไม่มีฟ้า']],
    opt: [['คลิปละเอียดมาก ดูจบแล้ว', 'warm', 'ดูจบจริงเหรอคะ ยาว 18 นาทีนะ …ขอบคุณค่ะ'], ['กดไลก์ให้แล้ว', 'plain', 'รับทราบค่ะ'], ['ยาวไปหน่อยนะ', 'bad', 'ข้อมูลไม่ควรถูกตัดค่ะ']] },
  { id: 'p5', who: 'ploy', t: '2 วัน', img: 'bg_doisuthep', cap: 'วิ่งขึ้นดอยกับทีม 12 กม. น้องๆ เก่งมาก 🐯', likes: 76, npc: [['fah', 'ฟ้าถึงก่อนนะ จดไว้'], ['rin', 'ความชันเฉลี่ย 7.2% ค่ะ']],
    opt: [['เก่งมาก กัปตัน', 'warm', 'ขอบคุณค่ะ …ได้ยินจากคุณแล้วเหนื่อยหายเลย'], ['วิวสวยดี', 'plain', 'ใช่ค่ะ ข้างบนลมเย็นมาก'], ['ทีมกะทิวิ่ง 15 กม.', 'bad', 'งั้นเดือนหน้าเราวิ่ง 16 ค่ะ']] },
  { id: 'p6', who: 'coach', t: '2 วัน', img: 'bg_gym_night', cap: 'ใครซ้อมดึกปิดไฟด้วย ค่าไฟเดือนนี้ไม่ใช่เล่นๆ', likes: 15, npc: [['kati', '…หนูเองค่ะ ขอโทษค่ะครู'], ['mali', 'มะลิช่วยปิดแล้วค่ะ']], opt: null },
];
const POSTS_OF = id => FEED.filter(p => p.who === id);
const HIGHLIGHT = { kati: ['นวมคู่แรก', 'ซอยหมัดตรงที่', 'สมุดเช็คชื่อ "ครอบครัว"', 'คลาสหนูศิริชัย', 'ไหว้ครูสองครู'], mali: ['พวงมาลัยลีลาวดี', 'โทรหาบ้านดึกๆ', 'วิดีโอทะเลบ้านเกิด', 'สอนน้องที่ค่าย', 'บ้านแม่ริมทะเล'],
  rin: ['ช่องกับสเปรดชีต', 'ดูไฟต์ที่แพ้', '#CANNOT_CALCULATE', 'บรรยาย 300 คน', 'ไฟต์ที่พ่อแม่มาดู'], ploy: ['ผ้าพันมือคู่ที่ 301', 'จดหมายปู่ชัย', 'ยื่นมือก่อน', 'วันเกิดที่โคราช', 'ครูพลอย'], fah: ['คืนพายุ', 'รอยสักเสือ', 'บ้านเก่าริมปิง', 'พายายดูหมอก', 'ปาร์ตี้ทั้งซอย'] };
const HL_LV = [12, 15, 20, 25, 30];
const CALL = {
  kati: [['ฮัลโหล~ ผู้จัดการยังไม่นอนเหรอคะ', 'happy'], ['หนูเพิ่งอาบน้ำเสร็จ ผมยังเปียกอยู่เลย อย่ามองนะ!', 'flustered'], [null], ['พรุ่งนี้หนูจะตื่นก่อนผู้จัดการ เดิมพันกันไหมคะ', 'happy']],
  mali: [['ผู้จัดการ~ มะลิเห็นดาวเต็มฟ้าเลย ทะเลบ้านมะลิก็เห็นแบบนี้นะ', 'happy'], ['คิดถึงบ้านนิดหน่อยค่ะ แต่ที่นี่ก็มีคนที่มะลิอยากเจอทุกวัน', 'flustered'], [null], ['ฝันดีนะคะ ขนมครกของมะลิ', 'happy']],
  rin: [['ฉันโทรมาเพื่อยืนยันตารางพรุ่งนี้ค่ะ …และอีกเหตุผลหนึ่งที่ยังไม่ได้วิเคราะห์', 'casual'], ['ได้ยินเสียงคุณแล้ว อัตราการเต้นของหัวใจฉันเพิ่มขึ้นค่ะ นี่ไม่ใช่ข้อมูลที่ต้องจด', 'flustered'], [null], ['ราตรีสวัสดิ์ค่ะ จบการโทร', 'casual']],
  ploy: [['ขอโทษที่โทรดึกค่ะ ฉันเพิ่งพาน้องๆ เข้านอนเสร็จ', 'casual'], ['บางทีกัปตันก็อยากมีคนให้เล่าเรื่องบ้างเหมือนกันนะคะ', 'flustered'], [null], ['ขอบคุณที่ฟังค่ะ ฝันดีนะคะ', 'happy']],
  fah: [['เฮ้ ยังไม่หลับใช่ไหม ฟ้านอนไม่หลับ', 'casual_pout'], ['ไม่ได้คิดถึงหรอก! แค่… เบื่อ', 'flustered'], [null], ['พรุ่งนี้มาดูฟ้าซ้อมด้วย ห้ามสาย', 'happy']],
};
const CALL_OPT = [['ฉันก็คิดถึงเหมือนกัน', 'warm'], ['เล่าให้ฟังอีกสิ', 'plain'], ['ง่วงแล้วล่ะ', 'bad']];
const GAIN = { warm: 3, plain: 1, bad: 0 };

/* ---------- state + router ---------- */
const S = { tab: 'chat', stack: [], read: {}, liked: {}, cmt: {}, done: {} };
let root;
function build() {
  root = document.createElement('section'); root.id = 'phone'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'มือถือ');
  root.innerHTML = `<div class="ph-bar"><button class="ph-back" aria-label="ย้อนกลับ"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><button class="ph-home" aria-label="กลับหน้าค่าย"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg><span>หน้าค่าย</span></button><div class="ph-title"></div></div>
  <div class="ph-body"></div><div class="ph-foot"></div>
  <nav class="ph-tabs"><button data-t="chat">${ico('chat')}<span>แชท</span><i class="ph-dot"></i></button><button data-t="feed">${ico('feed')}<span>ฟีด</span><i class="ph-dot"></i></button><button data-t="calls">${ico('call')}<span>โทร</span></button><button data-t="me"><img class="ph-meic" src="art/player_face.webp" alt=""><span>ฉัน</span></button></nav>`;
  document.body.appendChild(root);
  root.querySelector('.ph-back').onclick = back; root.querySelector('.ph-home').onclick = close;
  root.querySelectorAll('.ph-tabs button').forEach(b => b.onclick = () => { S.tab = b.dataset.t; S.stack = []; show(); });
  root.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (a && a.dataset.go) { go(a.dataset.go, a.dataset.id); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('on')) back(); });
}
function ico(k) { return { chat: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M4 5h16v11H9l-5 4z"/></svg>', feed: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 15l5-4 4 3 3-2 4 3"/></svg>', call: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>' }[k]; }
function unread() { return Object.keys(CH).filter(id => !S.read[id]).length + (S.read.group ? 0 : 1); }
function badge() { const n = unread(); document.querySelectorAll('.phone-n').forEach(e => e.textContent = n || ''); }
function open(view, id) { if (!root) build(); S.stack = []; S.tab = ['feed', 'calls', 'me'].includes(view) ? view : 'chat'; if (view && view !== S.tab) S.stack.push([view, id]); show(); root.classList.add('on'); document.body.classList.add('phoneon'); }
function close() { root.classList.remove('on'); document.body.classList.remove('phoneon'); badge(); }
function go(v, id) { S.stack.push([v, id]); show(1); }
function back() { if (S.stack.length) { S.stack.pop(); show(-1); } else close(); }
function show(dir = 0) {
  const [v, id] = S.stack[S.stack.length - 1] || [S.tab];
  root.className = 'on v-' + v + (S.stack.length ? ' deep' : '');
  root.querySelectorAll('.ph-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === S.tab));
  root.querySelectorAll('.ph-tabs .ph-dot')[0].style.display = unread() ? '' : 'none';
  root.querySelectorAll('.ph-tabs .ph-dot')[1].style.display = FEED.some(p => p.opt && !S.cmt[p.id]) ? '' : 'none';
  const body = root.querySelector('.ph-body'), foot = root.querySelector('.ph-foot'); foot.innerHTML = ''; body.scrollTop = 0;
  const T = root.querySelector('.ph-title');
  const V = VIEWS[v]; const r = V(id, body, foot); T.innerHTML = r.title; if (r.html != null) body.innerHTML = r.html; r.after && r.after(body, foot);
  if (dir) { body.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' }); }
  badge();
}
const pill = (n, tone) => `<span class="ph-gain ${tone}">${n ? '+' + n + ' สนิท' : 'สนิท +0'}</span>`;

/* ---------- views ---------- */
const VIEWS = {
  chat: () => ({ title: 'แชท', html:
    `<button class="ph-row grp" data-go="group"><span class="ph-av grp">${['kati', 'mali', 'rin'].map(i => `<img src="${FACE(i)}" alt="">`).join('')}</span><span class="ph-mid"><b>ทีมศิริชัย <small>(${4})</small></b><span>${esc(GROUP.lines[GROUP.lines.length - 1][1])}</span></span><span class="ph-meta">${GROUP.last}${S.read.group ? '' : '<i class="ph-n">8</i>'}</span></button>` +
    Object.keys(CH).map(id => { const c = CH[id], last = S.done[id] ? S.done[id] : c.nu[c.nu.length - 1][1];
      return `<button class="ph-row" data-go="room" data-id="${id}"><span class="ph-av"><img src="${FACE(id, S.read[id] ? 'casual' : 'happy')}" alt=""></span><span class="ph-mid"><b>${P[id].n}${lover(id) ? ' <em>♥</em>' : ''}</b><span>${esc(last)}</span></span><span class="ph-meta">${c.last}${S.read[id] ? '' : '<i class="ph-n">1</i>'}</span></button>`; }).join('') +
    `<div class="ph-sec">ยังไม่ได้เป็นเพื่อน</div>` + [['alicia', 'อลิเซีย', 'จะแอดมาเองหลังงานเปิดตัวศึกสี่ภาค'], ['baibua', 'ใบบัว', 'จะแอดมาเองหลังงานเปิดตัวศึกสี่ภาค']].map(([id, n, w]) =>
      `<div class="ph-row lock"><span class="ph-av"><img src="${FACE(id)}" alt=""></span><span class="ph-mid"><b>${n}</b><span>${w}</span></span><span class="ph-meta">🔒</span></div>`).join('') }),

  room: id => { const c = CH[id]; S.read[id] = 1;
    return { title: `<button class="ph-who" data-go="profile" data-id="${id}"><img src="${FACE(id)}" alt=""><span>${P[id].n}<small>${TIER(id)}</small></span></button><button class="ph-vc" data-go="call" data-id="${id}" aria-label="วิดีโอคอล">${ico('call')}</button>`,
      html: `<div class="ph-chat">${c.hist.map(m => bub(id, m)).join('')}<div class="ph-day">วันนี้</div>${c.nu.map(m => bub(id, m)).join('')}${S.done[id + '_log'] || ''}</div>`,
      after: (b, f) => { b.scrollTop = 1e5; if (S.done[id]) { f.innerHTML = '<div class="ph-wait">เธอจะทักมาอีกสัปดาห์หน้า</div>'; return; }
        f.innerHTML = `<div class="ph-opts">${c.opt.map((o, i) => `<button data-i="${i}">${esc(o[0])}</button>`).join('')}</div>`;
        f.querySelectorAll('button').forEach(bt => bt.onclick = () => reply(id, c.opt[+bt.dataset.i], b, f)); } }; },

  group: () => { S.read.group = 1; return { title: '<span class="ph-t2">ทีมศิริชัย<small>กะทิ · มะลิ · ริน · ครูแดง</small></span>',
    html: `<div class="ph-chat">${GROUP.lines.map(([w, t, m]) => `<div class="ph-msg her"><img class="ph-mf" src="${fc(w, m || 'casual')}" alt=""><div><span class="ph-nm" style="color:${P[w].c}">${P[w].n}</span><p>${esc(t)}</p></div></div>`).join('')}</div>`,
    after: (b, f) => { b.scrollTop = 1e5; f.innerHTML = `<div class="ph-opts one"><button>😂 ส่งสติกเกอร์</button></div>`; f.querySelector('button').onclick = () => { b.querySelector('.ph-chat').insertAdjacentHTML('beforeend', `<div class="ph-msg me"><p class="stk">🥊😂</p></div><div class="ph-msg her"><img class="ph-mf" src="${FACE('kati', 'happy')}" alt=""><div><span class="ph-nm" style="color:${P.kati.c}">กะทิ</span><p>ผู้จัดการอยู่ฝั่งหนูใช่ไหมคะ!</p></div></div>`); b.scrollTop = 1e5; f.innerHTML = ''; }; } }; },

  feed: () => ({ title: 'ฟีด', html: `<div class="ph-feed">${FEED.map(post).join('')}</div>`, after: b => wirePosts(b) }),

  profile: id => { const p = P[id], f = (G().F || {})[id] || {}, rec = f.rec || { w: 0, l: 0 }, lv = Math.max(1, Math.round(bond(id) / 10)), posts = POSTS_OF(id);
    return { title: p.n, html: `<div class="ph-prof"><div class="ph-cover" style="background-image:url(${A}${p.cover}.webp)"></div><img class="ph-pp" src="${FACE(id, 'happy')}" alt="">
      <div class="ph-pi"><h2>${p.full}</h2><div class="ph-tier">${TIER(id)} · <span class="ph-h">${HEARTS(id)}</span></div><p>${esc(p.bio)}</p>
      <div class="ph-stats"><span><b>${rec.w || 0}</b>ชนะ</span><span><b>${rec.l || 0}</b>แพ้</span><span><b>${f.camp === 'player' ? 'ศิริชัย' : f.camp === 'tiger' ? 'พยัคฆ์ทอง' : '—'}</b>ค่าย</span></div>
      <div class="ph-acts"><button data-go="room" data-id="${id}">${ico('chat')}แชท</button><button data-go="call" data-id="${id}" class="pri">${ico('call')}วิดีโอคอล</button></div></div>
      <div class="ph-sec">ไฮไลต์ — ฉากหัวใจที่ปลดแล้วดูซ้ำได้</div><div class="ph-hl">${HIGHLIGHT[id].map((t, i) => { const open = lv >= HL_LV[i]; return `<div class="ph-hli ${open ? '' : 'lk'}"><span>${open ? '▶' : '🔒'}</span><b>${t}</b><small>♥${HL_LV[i]}</small></div>`; }).join('')}</div>
      <div class="ph-sec">โพสต์ (${posts.length})</div><div class="ph-feed">${posts.map(post).join('') || '<p class="ph-empty">ยังไม่มีโพสต์</p>'}</div></div>`, after: b => wirePosts(b) }; },

  me: () => { const g = G(), pl = g.player || {}, ros = Object.values(g.F || {}).filter(f => f && f.camp === 'player'), fr = Object.keys(CH);
    const mine = { id: 'me1', who: 'me', t: '1 วัน', img: 'bg_camp_day', cap: 'สัปดาห์นี้ทุกคนซ้อมหนักมาก ภูมิใจในทีมศิริชัย 🥊', likes: 64, npc: [['kati', 'ผู้จัดการชมหนูด้วย!!'], ['mali', 'มะลิเห็นด้วยค่ะ~'], ['rin', 'ซ้อมหนักขึ้น 14% ค่ะ']], opt: null };
    return { title: 'ฉัน', html: `<div class="ph-prof"><div class="ph-cover" style="background-image:url(${A}bg_camp_day.webp)"></div><img class="ph-pp" src="art/player_face.webp" alt="">
      <div class="ph-pi"><h2>${esc(pl.name || 'ผู้จัดการ')}</h2><div class="ph-tier">ผู้จัดการค่ายศิริชัย</div><p>เริ่มจากค่ายเล็กๆ ริมปิง ฝันอยากพานักมวยหญิงไปถึงเวทีโลก</p>
      <div class="ph-stats"><span><b>${g.season || 1}</b>ปีที่</span><span><b>${ros.length}</b>นักมวย</span><span><b>${g.rep || 0}</b>ชื่อเสียง</span><span><b>${fr.length}</b>เพื่อน</span></div></div>
      <div class="ph-sec">เพื่อน</div><div class="ph-frs">${fr.map(id => `<button data-go="profile" data-id="${id}"><img src="${FACE(id)}" alt=""><span>${P[id].n}</span></button>`).join('')}</div>
      <div class="ph-sec">โพสต์ของฉัน</div><div class="ph-feed">${post(mine)}</div><p class="ph-note">ต้นแบบ: หน้าตาผู้เล่นใช้ภาพจำลองจากตัวสร้างผู้จัดการในเกม</p></div>` }; },
  calls: () => ({ title: 'วิดีโอคอล', html: `<p class="ph-note">ต้นแบบ: ในเกมจริงโทรได้ตอนกลางคืน คนละครั้งต่อสัปดาห์ เฉพาะคนรักหรือคนที่สนิทถึง ♥Lv.10</p>` +
    Object.keys(CH).map(id => `<div class="ph-row"><span class="ph-av"><img src="${FACE(id)}" alt=""></span><span class="ph-mid"><b>${P[id].n}${lover(id) ? ' <em>♥</em>' : ''}</b><span>${TIER(id)}</span></span><button class="ph-callbtn" data-go="call" data-id="${id}" aria-label="โทรหา${P[id].n}">${ico('call')}</button></div>`).join('') }),

  call: id => { const L = CALL[id]; let i = 0, t0 = Date.now(), gain = 0;
    return { title: '', html: `<div class="ph-call"><div class="ph-cbg" style="background-image:url(${A}bg_dorm_room.webp)"></div><div class="ph-cporw"><img class="ph-cpor" src="${POR(id)}" alt=""></div><div class="ph-ctop"><b>${P[id].n}</b><span class="ph-tm">00:00</span></div><div class="ph-self"><img src="art/player_face.webp" alt=""></div><div class="ph-cbox"><p></p><div class="ph-copts"></div></div><button class="ph-end" aria-label="วางสาย"><svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M3 15c5-5 13-5 18 0l-2 3-4-1v-3c-2-1-4-1-6 0v3l-4 1z"/></svg></button></div>`,
      after: b => { const p = b.querySelector('.ph-cbox p'), o = b.querySelector('.ph-copts'), por = b.querySelector('.ph-cpor'), tm = b.querySelector('.ph-tm');
        b.querySelector('.ph-self img').src = 'art/player_face.webp';
        const tick = setInterval(() => { if (!document.body.contains(tm)) return clearInterval(tick); const s = Math.floor((Date.now() - t0) / 1000); tm.textContent = `${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }, 1000);
        const step = () => { o.innerHTML = ''; if (i >= L.length) { p.innerHTML = `วางสายแล้ว ${pill(gain, gain >= 3 ? 'warm' : '')}`; o.innerHTML = '<button class="one">ปิด</button>'; o.querySelector('button').onclick = back; return; }
          const [t, m] = L[i];
          if (t == null) { p.textContent = '…'; o.innerHTML = CALL_OPT.map((c, k) => `<button data-k="${k}">${c[0]}</button>`).join(''); o.querySelectorAll('button').forEach(bt => bt.onclick = () => { const c = CALL_OPT[+bt.dataset.k]; gain += GAIN[c[1]]; por.src = PORM(id, c[1] === 'bad' ? 'pout' : c[1] === 'warm' ? 'flustered' : ''); i++; step(); }); return; }
          p.textContent = t; por.src = PORM(id, m);
          o.innerHTML = '<button class="one">▸</button>'; o.querySelector('button').onclick = () => { i++; step(); }; };
        b.querySelector('.ph-end').onclick = back; step(); } }; },
};
function bub(id, [w, t, m]) { return w === 'me' ? `<div class="ph-msg me"><p>${esc(t)}</p></div>` : `<div class="ph-msg her"><img class="ph-mf" src="${FACE(id, m || 'casual')}" alt=""><p>${esc(t)}</p></div>`; }
function reply(id, o, b, f) {
  const box = b.querySelector('.ph-chat'); f.innerHTML = '';
  box.insertAdjacentHTML('beforeend', `<div class="ph-msg me"><p>${esc(o[0])}</p></div><div class="ph-msg her typing"><img class="ph-mf" src="${FACE(id)}" alt=""><p><i></i><i></i><i></i></p></div>`); b.scrollTop = 1e5;
  setTimeout(() => { box.querySelector('.typing').remove(); const html = `<div class="ph-msg me"><p>${esc(o[0])}</p></div>` + bub(id, ['her', o[2], o[3]]) + `<div class="ph-sys">${pill(GAIN[o[1]], o[1])}</div>`;
    box.insertAdjacentHTML('beforeend', bub(id, ['her', o[2], o[3]]) + `<div class="ph-sys">${pill(GAIN[o[1]], o[1])}</div>`); S.done[id] = o[2]; S.done[id + '_log'] = html; b.scrollTop = 1e5; f.innerHTML = '<div class="ph-wait">เธอจะทักมาอีกสัปดาห์หน้า</div>'; }, 900);
}
function post(p) { const w = p.who === 'me' ? { n: (G().player || {}).name || 'ฉัน', c: '#1F2340' } : P[p.who]; const liked = S.liked[p.id], c = S.cmt[p.id];
  return `<article class="ph-post" data-p="${p.id}"><header><button class="ph-who sm" data-go="${p.who === 'coach' || p.who === 'me' ? '' : 'profile'}" data-id="${p.who}"><img src="${p.who === 'me' ? 'art/player_face.webp' : fc(p.who)}" alt=""><span>${w.n}<small>${p.t}</small></span></button></header>
  <div class="ph-img" style="background-image:url(${A}${p.img}.webp)"></div><p class="ph-cap">${esc(p.cap)}</p>
  <div class="ph-acts2"><button class="ph-like ${liked ? 'on' : ''}" aria-pressed="${!!liked}"><span>♥</span>${p.likes + (liked ? 1 : 0)}</button>${liked && p.who !== 'coach' ? pill(1, 'plain') : ''}</div>
  <div class="ph-cmts">${p.npc.map(([n, t]) => `<div><b style="color:${P[n].c}">${P[n].n}</b> ${esc(t)}</div>`).join('')}${c ? `<div class="me"><b>คุณ</b> ${esc(c[0])}</div><div><b style="color:${w.c}">${w.n}</b> ${esc(c[2])} ${pill(GAIN[c[1]], c[1])}</div>` : ''}</div>
  ${p.opt && !c ? `<div class="ph-copt2"><span>คอมเมนต์:</span>${p.opt.map((o, i) => `<button data-i="${i}">${esc(o[0])}</button>`).join('')}</div>` : ''}</article>`; }
function wirePosts(b) { b.querySelectorAll('.ph-post').forEach(el => { const p = FEED.find(x => x.id === el.dataset.p);
  el.querySelector('.ph-like').onclick = () => { if (S.liked[p.id]) return; S.liked[p.id] = 1; el.outerHTML = post(p); wirePosts(b); };
  el.querySelectorAll('.ph-copt2 button').forEach(bt => bt.onclick = () => { S.cmt[p.id] = p.opt[+bt.dataset.i]; el.outerHTML = post(p); wirePosts(b); }); }); }

window.Phone = { open, close, badge };
document.addEventListener('DOMContentLoaded', badge); setTimeout(badge, 500);
})();
