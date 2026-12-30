/* v1.91.494 (Man, 15 Dec: "a tower to climb between arcs, like Spiral Abyss" + "team combos like elemental reactions — fighters tag in one after another").
   บันไดสังเวียน — fights outside the calendar: no week passes, no fatigue, no record, nobody ages (booking.ev).
   - The ladder: 50 floors, each with its own ring rule; every 5th floor is a 3-on-3 relay. First clears pay star shards; floors 15 / 30 / 50 pay outfits and titles.
   - The league (v1.91.517, Man: too close to Grandpa's dream, make it an event): 12 stages, weeks 26–29 of every year from year 2, invited by letter, 1–3 stars a floor, star chests at 12 / 24 / 36.
   - The relay: our three against their three, one at a time; the winner stays in with what is left of her health.
     Tagging in after a team-mate of another style sets off a style combo (the fight-style "reaction"); sparring partners hand over with a bonus.
   Hidden behind upgOn() (arcs.js). Numbers wait for Man's approval. */
TIER.ladder={name:"บันไดสังเวียน",win:0,lose:0,rep:0,off:1};
TIER.mleague={name:"ลีกเซียน",win:0,lose:0,rep:0,off:1};
const LAD_FLOORS=50,LAD_RELAY_EVERY=5,LAD_M_FLOORS=12;
/* ring rules: fx applies to both corners, me to ours, foe to theirs */
const LAD_RULES={
 normal:{n:"เวทีมาตรฐาน",d:"กติกาปกติ ไม่มีอะไรพิเศษ",ic:"🥊"},
 rain:{n:"เวทีกลางฝน",d:"พื้นลื่น เตะเบาลง หลบยากขึ้น",ic:"🌧️",fx:{dmg:{kick:-.08},evade:-.01}},
 elbow:{n:"คืนแห่งศอก",d:"ศอกแรงขึ้น 12%",ic:"💥",fx:{dmg:{elbow:.12}}},
 noelbow:{n:"ห้ามศอก",d:"ศอกเบาลงครึ่งหนึ่ง ต้องพึ่งอาวุธอื่น",ic:"✕",fx:{dmg:{elbow:-.4}}},
 short:{n:"ยกสั้นสามยก",d:"ชกแค่ 3 ยก ต้องเร่งเก็บแต้ม",ic:"⏱️",rounds:3},
 clinch:{n:"สังเวียนคลุกวงใน",d:"เข่าแรงขึ้น 12%",ic:"🦵",fx:{dmg:{knee:.12}}},
 counter:{n:"เวทีเซียนสวน",d:"สวนกลับคมขึ้นทั้งสองมุม",ic:"🛡",fx:{ctr:.025,ctrDmg:.05}},
 home:{n:"เจ้าถิ่นดุ",d:"คู่ชกมีกองเชียร์ ฮึกเหิมกว่าปกติ",ic:"📣",foe:{prep:.03,mor:.025}},
 fans:{n:"แฟนคลับเต็มเวที",d:"กองเชียร์ค่ายเรามาเต็ม ใจสู้ขึ้น",ic:"💖",me:{prep:.025,mor:.025}},
 heavy:{n:"นวมหนัก",d:"หมัดแรงขึ้น 10% แต่เหนื่อยเร็ว",ic:"🥊",fx:{dmg:{punch:.1},staCut:5}},
 night:{n:"เวทีไฟสลัว",d:"มองยาก ทุกอาวุธพลาดง่ายขึ้น",ic:"🌙",fx:{hit:{punch:-.025,kick:-.025,knee:-.025,elbow:-.025}}}};
const LAD_RULE_KEYS=Object.keys(LAD_RULES).filter(k=>k!=="normal");
/* style combos (the "reactions"): the style that just fought → the style tagging in */
const LAD_COMBO={
 "pressure>counter":{n:"ล่อแล้วสวน",d:"คนแรกไล่ต้อน คนต่อมารอสวน · สวนกลับ +",fx:{ctr:.06,ctrDmg:.12}},
 "footwork>power":{n:"เปิดช่องให้หมัดหนัก",d:"คนแรกวิ่งจนคู่ชกเปิด · หมัด +15%",fx:{dmg:{punch:.15}}},
 "inside>pressure":{n:"บดไม่หยุด",d:"คู่ชกโดนคลุกจนหมดแรง · ไล่บุกได้แรงกว่าเดิม",fx:{prep:.05},foeSta:12},
 "counter>footwork":{n:"หลอกจังหวะ",d:"คู่ชกระแวงลูกสวน · หลบ +",fx:{evade:.04}},
 "power>inside":{n:"ทุบแล้วเข้าคลุก",d:"คู่ชกมึนจากหมัด · เข่าและศอก +12%",fx:{dmg:{knee:.12,elbow:.12}}},
 "pressure>inside":{n:"ดันติดเชือก",d:"คู่ชกถูกต้อนจนมุม · คลินช์ได้เปรียบ",fx:{dmg:{knee:.08},prep:.03}},
 "counter>power":{n:"สวนแล้วซ้ำ",d:"คู่ชกเสียจังหวะ · หมัดหนักเข้าง่าย",fx:{hit:{punch:.05}}},
 "footwork>counter":{n:"วนรอจังหวะ",d:"คู่ชกเหนื่อยจากการไล่ · สวนกลับ +",fx:{ctr:.04},foeSta:8},
 "inside>power":{n:"ปิดเกมระยะประชิด",d:"คู่ชกการ์ดตก · หมัด +10%",fx:{dmg:{punch:.1}}},
 "power>pressure":{n:"ไฟลุกทั้งมุม",d:"ใจสู้ของทีมพุ่ง",fx:{prep:.04,mor:.04}}};
let LAD_COMBO_K=1.5;/* our side only; rivals keep the base strength */
function ladScaleFx(fx,k){if(!fx)return fx;const o={};for(const x in fx){const v=fx[x];if(typeof v==="number")o[x]=v*k;else if(v&&typeof v==="object"){o[x]={};for(const w in v)o[x][w]=v[w]*k;}}return o;}
const LAD_PARTNER={n:"คู่หูส่งไม้",d:"คู่ซ้อมกันมา รู้ใจกัน · ฮึกเหิมขึ้นตามระดับความเข้าขา"};
let LAD_RULE=null;
const ladRng=s=>typeof mulberry32==="function"?mulberry32(s>>>0):Math.random;
function ladS(G){const L=G.ladder=G.ladder||{};L.best=L.best||0;L.paid=L.paid||{};L.m=L.m||{};return L;}
const LG_WEEKS=[26,29];
const leagueOn=G=>!!(G&&!G.casual&&typeof upgOn==="function"&&upgOn()&&(G.season||1)>=2&&G.week>=LG_WEEKS[0]&&G.week<=LG_WEEKS[1]);
const ladMonth=()=>`y${(typeof G!=="undefined"&&G&&G.season)||1}`; /* one league a year (was one a calendar month) */
function leagueMail(G){if(!leagueOn(G)||typeof addMail!=="function")return null;const S=G.season||1,m=(G.mail||[]).find(x=>x.kind==="lg"&&x.season===S);if(m||(G.flags||{}).lgMail===S)return m||null;(G.flags=G.flags||{}).lgMail=S;
  return addMail(G,{kind:"lg",from:"ชมรมเซียนมวย",title:"ชวนลงลีกเซียน",body:"กลางปีทีไร เซียนมวยจากทั่วจังหวัดมานั่งดูฝีมือค่ายดัง ปีนี้เตรียมไว้ 12 ด่าน กติกาไม่ซ้ำกัน ส่งใครลงก็ได้ ไม่เหนื่อย ไม่เสียสัปดาห์ เปิดถึงสัปดาห์ 29",exp:LG_WEEKS[1]});}
function ladMS(G){const L=ladS(G),k=ladMonth();if(L.m.key!==k)L.m={key:k,stars:{},chest:{},best:0};return L.m;}
const ladStars=M=>Object.values(M.stars||{}).reduce((n,s)=>n+s,0);
/* floor setup: target strength, rule, relay or single */
/* depth (Man 17 Dec): the tower climbs through five places, ten floors each, and every tenth floor a gang boss guards the way up */
const LAD_BAND=[{to:10,n:"มวยงานวัด",ic:"🪷",bg:"bg_temple_dusk.webp"},{to:20,n:"มวยตลาดนัด",ic:"🛒",bg:"bg_market.webp"},{to:30,n:"มวยงานแฟร์",ic:"🎟",bg:"bg_fair_fest.webp"},
 {to:40,n:"รังอันธพาล",ic:"🏘",bg:"bg_gang_hideout.webp"},{to:50,n:"สังเวียนใต้ดิน",ic:"🌃",bg:"bg_naka_underground.webp"}];
const LAD_GATE={10:"gang3",20:"gangsilver",30:"gang4",40:"gang5",50:"gang5"};
const ladBand=n=>LAD_BAND.find(b=>n<=b.to)||LAD_BAND[LAD_BAND.length-1];
let LAD_BG=null;
const ladGateB=fl=>fl&&fl.gate&&typeof RD_BOSS!=="undefined"?RD_BOSS.find(b=>b.id===fl.gate):null;
function ladFloor(G,n,monthly){const gate=!monthly&&LAD_GATE[n]?LAD_GATE[n]:null;const relay=!gate&&(monthly?n%4===0:n%LAD_RELAY_EVERY===0);
  const seed=monthly?[...ladMonth()].reduce((h,c)=>h*31+c.charCodeAt(0),7)+n*101:n*7919;
  const rule=n<=2&&!monthly?"normal":LAD_RULE_KEYS[Math.abs(seed)%LAD_RULE_KEYS.length];
  const t=monthly?9+n*.65:6.4+n*.25;
  return {n,relay,gate,rule:gate?"normal":rule,t:Math.min(19.6,t+(relay?.3:0)+(gate?.6:0)),seed:Math.abs(seed),monthly:!!monthly,band:monthly?null:ladBand(n)};}
/* opponents: a look borrowed from an NPC fighter, the stats set to the floor's strength */
const LAD_NAMES=["เพชรสายฟ้า","แสนดาว","ยอดหญิง","พลอยไพลิน","น้ำผึ้ง","ดาวเหนือ","สายรุ้ง","มณีแดง","ทองกวาว","ลำดวน","บุษบา","จำปา","ฟ้าใส","ขวัญใจ","เพชรน้อย","กุหลาบดำ","อัญชัน","ราชินีศอก","นางพญาเข่า","สิงห์สาว"];
const LAD_STY=["power","pressure","counter","footwork","inside"];
const LAD_TILT={power:{punch:1.5,power:1.5},pressure:{punch:1,elbow:1,stamina:1},counter:{counter:2,iq:1},footwork:{foot:2,kick:1},inside:{knee:1.5,clinch:1.5}};
function ladFoe(G,fl,i){const rng=ladRng(fl.seed+i*977),t=fl.t+(i?.15*i:0),GB=ladGateB(fl),sty=GB&&GB.sty&&LAD_TILT[GB.sty]?GB.sty:LAD_STY[Math.floor(rng()*5)],a={};
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const pool=Object.values(G.F||{}).filter(f=>f&&f.camp!=="player"&&!f.canon&&f.camp!=="quest"&&!/^q_/.test(f.id));
  const src=pool.length?pool[Math.floor(rng()*pool.length)]:null,id=`q_lad_${i}`,nm=LAD_NAMES[(fl.seed+i*13)%LAD_NAMES.length]+(fl.relay?["","","",""][i]||"":"");
  const o=src?Object.assign(JSON.parse(JSON.stringify(src)),{id,name:nm,full:nm,div:"X",camp:"quest",a,potential:t+2}):baseFighter(id,{name:nm,full:nm,div:"X",camp:"quest",color:"#7a3fd0",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  {const B=ladGateB(fl);if(B&&i===0){o.name=o.full=B.n;o.sprite=B.spr;o.color=B.col;o.lvl=clamp(Math.round(t-4),1,40);}}
  o.fstyle=sty;if(!o.lvl)o.lvl=clamp(Math.round(t-6),1,40);o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";G.F[id]=o;return id;}
const ladClean=G=>{for(const k of Object.keys(G.F))if(/^q_lad_/.test(k))delete G.F[k];for(const f of Object.values(G.F))if(f){delete f.__ladHp;delete f.__ladFx;delete f.__ladSta;}};
/* the fight engine hook: ring rule, carried-over health, combo bonuses */
function ladFx(S,fx){if(!fx)return;S.prep+=fx.prep||0;S.mor+=fx.mor||0;S.sk.evade+=fx.evade||0;S.sk.ctr+=fx.ctr||0;S.sk.ctrDmg+=fx.ctrDmg||0;
  for(const w in fx.dmg||{})S.sk.dmg[w]=(S.sk.dmg[w]||0)+fx.dmg[w];for(const w in fx.hit||{})S.sk.hit[w]=(S.sk.hit[w]||0)+fx.hit[w];if(fx.staCut)S.sta=Math.max(30,S.sta-fx.staCut);}
if(typeof fightSide==="function"){const o=fightSide;window.fightSide=fightSide=function(f,plan,rng){const S=o.apply(this,arguments);try{
  if(f&&f.__ladHp!=null){S.hp=Math.max(12,Math.round(S.hp0*f.__ladHp));}
  if(f&&f.__ladSta)S.sta=Math.max(30,S.sta-f.__ladSta);
  if(f&&f.__ladFx)ladFx(S,f.__ladFx);
  if(LAD_RULE){const R=LAD_RULES[LAD_RULE]||{};ladFx(S,R.fx);ladFx(S,f&&f.camp==="player"?R.me:R.foe);}}catch(e){}return S;};}
/* ---- one bout, live or simulated ---- */
function ladBout(a,b,rounds,live,tier,cb){const bk={id:"blad"+Date.now(),a,b,week:G.week,tier,rounds,ev:1,waiDone:true,bg:tier==="raid"?"bg_gang_hq.webp":(LAD_BG||"bg_naka_underground.webp"),lad:1};
  if(!live){const F=quickFight(G.F[a],G.F[b],(G.seed^0x1add)+Math.floor(Math.random()*1e6),rounds);cb(F);return;}
  openFight2(bk,()=>{cb(typeof LASTF!=="undefined"?LASTF:null);});
  /* raid rounds (Man 16 Dec): straight into the ring, no pre-fight sheet — the player picked the fighter on the raid board */
  if(tier==="raid"||tier==="dream"||tier==="evgang")setTimeout(()=>{const U=UI.fight;if(U&&U.b===bk&&U.stage==="pre")beginFight(false);},0);}
const ladWin=F=>F?(typeof dmWinFrom==="function"?dmWinFrom(F):(F.result&&F.result.win)):"B";
const ladKO=F=>!!(F&&F.result&&/KO|น็อก|TKO|ยอมแพ้|ซับ/.test(F.result.type||""));
const ladHp=(F,s)=>F&&F[s]?clamp(F[s].hp/(F[s].hp0||100),0,1):1;
/* ---- the relay: ours[] vs theirs[], winner stays in ---- */
function ladComboFor(prevF,nextF){if(!prevF||!nextF||(typeof window!=="undefined"&&window.LAD_COMBO_OFF))return null;const k=fightStyle(prevF)+">"+fightStyle(nextF);return LAD_COMBO[k]?{k,...LAD_COMBO[k]}:null;}
function ladPartner(prevF,nextF){if((typeof window!=="undefined"&&window.LAD_COMBO_OFF)||!prevF||!nextF||prevF.camp!=="player"||typeof sparRap!=="function")return 0;const line=typeof SPAR_LINE!=="undefined"&&SPAR_LINE[prevF.id]===nextF.id;
  const r=sparRap(G,prevF.id,nextF.id);if(!r&&!line)return 0;return typeof sparLv==="function"?sparLv(G,prevF.id,nextF.id)+(line?1:0):1;}
function ladRelay(ours,theirs,rounds,live,tier,done){const st={oi:0,ti:0,hp:{},log:[],prevO:null,prevT:null};
  const step=()=>{if(st.oi>=ours.length||st.ti>=theirs.length){done({win:st.ti>=theirs.length,lost:st.oi,log:st.log});return;}
    const a=ours[st.oi],b=theirs[st.ti],fa=G.F[a],fb=G.F[b];fa.__ladHp=st.hp[a]??1;fb.__ladHp=st.hp[b]??1;
    const combo=st.prevO&&st.prevO!==a?ladComboFor(G.F[st.prevO],fa):null,pl=st.prevO&&st.prevO!==a?ladPartner(G.F[st.prevO],fa):0;
    fa.__ladFx=null;fa.__ladSta=0;fb.__ladSta=0;
    if(combo||pl){const fx=combo?ladScaleFx(combo.fx,LAD_COMBO_K):{};if(pl)fx.prep=(fx.prep||0)+.025*pl;fa.__ladFx=fx;if(combo&&combo.foeSta)fb.__ladSta=Math.round(combo.foeSta*LAD_COMBO_K);}
    const tcombo=st.prevT&&st.prevT!==b?ladComboFor(G.F[st.prevT],fb):null;fb.__ladFx=tcombo?tcombo.fx:null;
    if(live&&(combo||pl))toast(`🤝 ${fa.name}ลงต่อ${combo?` · คอมโบ "${combo.n}"`:""}${pl?` · ${LAD_PARTNER.n} Lv.${pl}`:""}`);
    st.prevO=a;st.prevT=b;
    ladBout(a,b,rounds,live,tier,F=>{const w=ladWin(F);const row={a,b,w,combo:combo&&combo.n,tcombo:tcombo&&tcombo.n,pl,ko:ladKO(F)};st.log.push(row);
      if(w==="A"){st.hp[a]=Math.max(.15,ladHp(F,"A"));st.ti++;}else if(w==="B"){st.hp[b]=Math.max(.15,ladHp(F,"B"));st.oi++;}else{st.oi++;st.ti++;}
      if(live)setTimeout(step,50);else step();});};
  step();}
/* ---- play a floor ---- */
function ladPlay(n,monthly,picks,live){const fl=ladFloor(G,n,monthly),R=LAD_RULES[fl.rule],rounds=fl.gate?5:(R.rounds||(fl.relay?3:4)),tier=monthly?"mleague":"ladder";LAD_BG=fl.band?fl.band.bg:null;
  ladClean(G);const foes=fl.relay?[0,1,2].map(i=>ladFoe(G,fl,i)):[ladFoe(G,fl,0)];LAD_RULE=fl.rule;UI.modal=null;
  const end=res=>{LAD_RULE=null;LAD_BG=null;ladClean(G);ladResult(fl,res,picks);};
  if(fl.relay)ladRelay(picks.slice(0,3),foes,rounds,live,tier,end);
  else{const a=picks[0];G.F[a].__ladHp=1;ladBout(a,foes[0],rounds,live,tier,F=>{const w=ladWin(F);end({win:w==="A",ko:ladKO(F),hp:ladHp(F,"A"),log:[{a,b:foes[0],w,ko:ladKO(F)}]});});}
  if(!live)render();}
function ladStarsOf(fl,res){if(!res.win)return 0;if(fl.relay)return res.lost===0?3:res.lost===1?2:1;return res.ko?3:res.hp>=.5?2:1;}
const ladPay=n=>5+n; /* tower coins for a first clear (was star shards; shards now come from the tower shop and the monthly chests) */
const LAD_MILE={10:{coin:15},20:{dust:30},25:{coin:30},40:{dust:60},15:{outfit:"ladder",t:"ชุดนักไต่บันได"},30:{title:"นักไต่บันได"},50:{outfit:"ladgold",t:"ชุดราชันบันไดทอง",title:"ราชันบันไดสังเวียน"}};
function ladResult(fl,res,picks){const L=ladS(G),got=[];const stars=ladStarsOf(fl,res);
  if(fl.monthly){const M=ladMS(G);const was=M.stars[fl.n]||0;if(stars>was){M.stars[fl.n]=stars;const c=(stars-was)*4;shopGain(G,"tower",c);got.push(`🌟 ${c} เหรียญดาว`);}if(res.win)M.best=Math.max(M.best||0,fl.n);
    const tot=ladStars(M);for(const [need,dust] of [[12,30],[24,60],[36,90]])if(tot>=need&&!M.chest[need]){M.chest[need]=1;G.dust=(G.dust||0)+dust;got.push(`✦ ${dust} เศษดาว (หีบ ${need}★)`);if(need===36){L.mTitle=L.mTitle||{};L.mTitle[M.key]=1;got.push("ฉายา “เซียนแห่งปี”");}}}
  else if(res.win&&fl.n>L.best){L.best=fl.n;if(!L.paid[fl.n]){L.paid[fl.n]=1;const d=ladPay(fl.n);shopGain(G,"tower",d);got.push(`🌟 ${d} เหรียญดาว`);const m=LAD_MILE[fl.n];if(m){if(m.coin){shopGain(G,"tower",m.coin);got.push(`🌟 +${m.coin} โบนัสชั้น ${fl.n}`);}if(m.dust){G.dust=(G.dust||0)+m.dust;got.push(`✦ ${m.dust} เศษดาว (ชั้น ${fl.n})`);}if(m.t)got.push(m.t);if(m.title){L.title=m.title;got.push(`ฉายา “${m.title}”`);}}}}
  try{save();}catch(e){}
  UI.modal={type:"ladres",fl,res,stars,got,picks};render();if(res.win)try{AU.sfx&&AU.sfx("level");}catch(e){}}
/* ---- windows ---- */
const ladOvr=f=>Math.round(ovr(f.a)*10)/10;
function ladRoster(){return Object.values(G.F).filter(f=>f&&f.camp==="player"&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id)));}
function ladFloorCard(fl){const R=LAD_RULES[fl.rule],B=ladGateB(fl);
  if(B)return `<div class="ladfl gate" style="--gc:${B.col}"><span class="ladn">ชั้น ${fl.n}</span><img class="ladgate" src="a/${B.img}" alt="" onerror="this.remove()"><span class="ladr"><b>👑 ผู้เฝ้าด่าน: ${esc(B.n)}</b><small>“${esc(B.line)}”</small></span><span class="ladk">${fl.band?`${fl.band.ic} ${esc(fl.band.n)} · `:""}🥊 เดี่ยว 5 ยก · ความแข็ง ${fl.t.toFixed(1)}</span></div>`;
  return `<div class="ladfl${fl.relay?" relay":""}"><span class="ladn">${fl.monthly?"ด่าน":"ชั้น"} ${fl.n}</span>
  <span class="ladr"><b>${R.ic} ${esc(R.n)}</b><small>${esc(R.d)}</small></span><span class="ladk">${fl.band?`${fl.band.ic} ${esc(fl.band.n)} · `:""}${fl.relay?"⚔️ ทีมผลัด 3 ต่อ 3":"🥊 เดี่ยว"} · ความแข็ง ${fl.t.toFixed(1)}</span></div>`;}
function ladderHTML(m){const L=ladS(G),M=ladMS(G),tab=m.tab||"tower",monthly=tab==="month";
  const n=monthly?Math.min(LAD_M_FLOORS,(m.n||Math.min(LAD_M_FLOORS,(M.best||0)+1))):Math.min(LAD_FLOORS,m.n||L.best+1),fl=ladFloor(G,n,monthly),need=fl.relay?3:1;
  const ros=ladRoster(),picks=(m.picks||[]).filter(id=>ros.some(f=>f.id===id)).slice(0,need);m.picks=picks; /* v1.91.504: a fighter injured since the last pick no longer stays picked */
  const done=!monthly&&L.best>=LAD_FLOORS;
  const head=monthly?`<div class="ladhead"><b>ลีกเซียน</b><small>${ladStars(M)}/36 ★ · หีบที่ 12★ 24★ 36★ · ถึงสัปดาห์ ${LG_WEEKS[1]}</small></div>`
    :`<div class="ladhead"><b>บันไดสังเวียน</b><small>ผ่านสูงสุด ชั้น ${L.best}/${LAD_FLOORS}${L.title?` · ฉายา “${esc(L.title)}”`:""} · ไม่เสียสัปดาห์ ไม่เหนื่อย ไม่บาดเจ็บ</small></div>`;const shopB=typeof shopBal==="function"?`<button class="btn sm gold ladshop" data-act="shopopen" data-v="tower:ladopen:${monthly?"month":"tower"}">🌟 ${shopBal(G,"tower").toLocaleString("en-US")} · ร้านดาว</button>`:"";
  const floors=monthly?`<div class="ladgrid">${Array.from({length:LAD_M_FLOORS},(_,i)=>i+1).map(k=>{const s=M.stars[k]||0,open=k<=(M.best||0)+1;return `<button class="ladcell${k===n?" on":""}${open?"":" lock"}" data-act="ladpick" data-v="${k}" ${open?"":"disabled"}><b>${k}</b><i>${"★".repeat(s)}${"☆".repeat(3-s)}</i></button>`;}).join("")}</div>`
    :`<div class="ladtrack"><i style="width:${Math.round(L.best/LAD_FLOORS*100)}%"></i></div><p class="meta">ทุก 10 ชั้นมีผู้เฝ้าด่าน · ชั้น 15 ชุดนักไต่บันได · 30 ฉายา · 50 ชุดราชันบันไดทอง</p>`;
  const slot=i=>{const f=G.F[picks[i]];return `<span class="ladslot">${f?`<img src="${faceSrc(f.id,"happy")}" alt="" onerror="this.remove()"><b>${esc(f.name)}</b><small>${esc((typeof FSTYLE!=="undefined"&&FSTYLE[fightStyle(f)])||"")}</small>`:`<small>ว่าง</small>`}</span>`;};
  const combos=fl.relay&&picks.length>1?picks.slice(1).map((id,i)=>{const c=ladComboFor(G.F[picks[i]],G.F[id]),p=ladPartner(G.F[picks[i]],G.F[id]);return c||p?`<li>🤝 ${esc(G.F[picks[i]].name)} → ${esc(G.F[id].name)}: ${c?`<b>${esc(c.n)}</b> · ${esc(c.d)}`:""}${p?` ${c?"+":""} <b>${LAD_PARTNER.n} Lv.${p}</b>`:""}</li>`:"";}).join(""):"";
  return `<div class="ladder">${typeof drS==="function"?"":`<div class="seg subtabs"><button data-act="ladtab" data-v="tower" aria-pressed="${!monthly}">🌟 บันไดสังเวียน</button><button data-act="ladtab" data-v="month" aria-pressed="${monthly}">🏆 ลีกเซียน</button></div>`}
    ${head}${shopB}${floors}${done?`<p class="meta center">พิชิตครบ ${LAD_FLOORS} ชั้นแล้ว!</p>`:ladFloorCard(fl)}
    ${done?"":`<h3>${fl.relay?"เลือกนักมวย 3 คน ตามลำดับที่จะลง":"เลือกนักมวย"}</h3><div class="ladslots">${Array.from({length:need},(_,i)=>slot(i)).join(fl.relay?"<i class='ladarr'>→</i>":"")}</div>
    ${combos?`<ul class="ladcombo">${combos}</ul>`:fl.relay?`<p class="meta">ลองสลับสไตล์ต่อกัน เช่น บุกกดดัน → รอสวน จะเกิดคอมโบตอนส่งไม้</p>`:""}
    ${fl.relay?`<details class="ladguide"><summary>คอมโบสไตล์ทั้งหมด (${Object.keys(LAD_COMBO).length})</summary><ul>${Object.entries(LAD_COMBO).map(([k,c])=>{const [x,y]=k.split(">");return `<li><b>${esc(FSTYLE[x]||x)} → ${esc(FSTYLE[y]||y)}</b> “${esc(c.n)}” · ${esc(c.d)}</li>`;}).join("")}<li><b>${LAD_PARTNER.n}</b> · ${esc(LAD_PARTNER.d)}</li></ul></details>`:""}
    <div class="ladros">${ros.map(f=>{const i=picks.indexOf(f.id);return `<button class="ladf${i>=0?" on":""}" data-act="ladsel" data-v="${f.id}"><img src="${faceSrc(f.id,"happy")}" alt="" onerror="this.remove()"><b>${esc(f.name)}</b><small>${ladOvr(f)} · ${esc((typeof FSTYLE!=="undefined"&&FSTYLE[fightStyle(f)])||"")}</small>${i>=0?`<i>${i+1}</i>`:""}</button>`;}).join("")}</div>`}</div>
    <div class="mfoot">${done?"":`<button class="btn" data-act="ladgo" data-v="sim" ${picks.length<need?"disabled":""}>จำลองผล</button>${ros.length<need?`<button class="btn gold need" disabled>ต้องใช้ ${need} คน · ยังพร้อมไม่ครบ</button>`:picks.length<need?`<button class="btn gold need" disabled>เลือกอีก ${need-picks.length} คน</button>`:`<button class="btn gold" data-act="ladgo" data-v="live">ขึ้นชก!</button>`}`}<button class="btn primary" data-act="closeModal">ปิด</button></div>`;}
function ladResHTML(m){const {fl,res,stars,got}=m,R=LAD_RULES[fl.rule];
  const rows=(res.log||[]).map(r=>`<li class="${r.w==="A"?"w":r.w==="B"?"l":"d"}"><b>${esc((G.F[r.a]||{}).name||"นักมวยเรา")}</b> ${r.w==="A"?"ชนะ":r.w==="B"?"แพ้":"เสมอ"}${r.ko?" (น็อก)":""}${r.combo?` <em class="ladcb">🤝 ${esc(r.combo)}</em>`:""}${r.pl?` <em class="ladcb pl">🤝 คู่หู Lv.${r.pl}</em>`:""}${r.tcombo?` <em class="ladcb foe">⚠️ คู่แข่งคอมโบ ${esc(r.tcombo)}</em>`:""}</li>`).join("");
  const nC=(res.log||[]).filter(r=>r.combo).length,nP=(res.log||[]).filter(r=>r.pl).length;const cs=fl.relay?`<p class="ladcsum${nC||nP?" on":""}">${nC||nP?`🤝 คอมโบทำงาน ${nC} ครั้ง${nP?` · คู่หูส่งไม้ ${nP} ครั้ง`:""}`:"ไม่มีคอมโบ · ลองเรียงสไตล์ให้ต่อกัน เช่น ไล่ต้อน → สวนกลับ"}</p>`:"";
  return `<div class="ladres ${res.win?"win":"lose"}"><span class="ladn">${fl.monthly?`ลีกเซียน · ด่าน ${fl.n}`:`บันไดสังเวียน · ชั้น ${fl.n}`}</span><h2>${res.win?(fl.monthly?"ผ่านด่านนี้!":"ผ่านชั้นนี้!"):"ยังไม่ผ่าน"}</h2>
    <p class="ladstars">${"★".repeat(stars)}${"☆".repeat(3-stars)}</p><p class="meta">${R.ic} ${esc(R.n)}</p>${cs}${rows?`<ol class="ladlog">${rows}</ol>`:""}
    ${got.length?`<div class="ladgot">${got.map(g=>`<span>🎁 ${esc(g)}</span>`).join("")}</div>`:""}
    ${res.win?"":`<p class="meta">ลองเปลี่ยนนักมวย จัดการ์ด หรือเรียงลำดับใหม่ให้เกิดคอมโบ</p>`}</div>
    <div class="mfoot"><button class="btn gold" data-act="ladopen" data-v="${fl.monthly?"month":"tower"}">${res.win?(fl.monthly?"ด่านถัดไป":"ชั้นถัดไป"):"ลองอีกครั้ง"}</button><button class="btn primary" data-act="closeModal">ปิด</button></div>`;}
UPG_MODAL.ladder=ladderHTML;UPG_MODAL.ladres=ladResHTML;
/* entry: a card at the top of the Fights tab */
function ladEntryHTML(){if(!upgOn()||!G||G.casual)return "";const L=ladS(G),M=ladMS(G);
  return `<section class="px ladentry"><button data-act="ladopen" data-v="tower"><span class="ladei">🌟</span><span><b>บันไดสังเวียน</b><small>ชั้น ${L.best}/${LAD_FLOORS} · ไม่เสียสัปดาห์</small></span></button>
   <button data-act="ladopen" data-v="month"><span class="ladei">🏆</span><span><b>ลีกเซียน</b><small>${ladStars(M)}/36 ★</small></span></button></section>`;}
/* (v1.91.494 UX pass) the Ladder card now lives in the "สนามพิเศษ" hub on the Fights tab (pvp.js) */
if(typeof ACT!=="undefined")Object.assign(ACT,{
  ladopen:d=>{UI.modal={type:"ladder",tab:(d&&d.v)||"tower",picks:(UI.ladPicks||[]).slice()};render();},
  ladtab:d=>{const m=UI.modal;if(!m)return;m.tab=d.v;m.n=0;render();},
  ladpick:d=>{const m=UI.modal;if(!m)return;m.n=+d.v;render();},
  ladsel:d=>{const m=UI.modal;if(!m)return;const fl=ladFloor(G,m.tab==="month"?(m.n||Math.min(LAD_M_FLOORS,(ladMS(G).best||0)+1)):(m.n||ladS(G).best+1),m.tab==="month"),need=fl.relay?3:1;
    const P=m.picks=m.picks||[];const i=P.indexOf(d.v);if(i>=0)P.splice(i,1);else{if(P.length>=need)P.splice(need-1,1);P.push(d.v);}UI.ladPicks=P.slice();render();},
  ladgo:d=>{const m=UI.modal;if(!m)return;const monthly=m.tab==="month",n=monthly?(m.n||Math.min(LAD_M_FLOORS,(ladMS(G).best||0)+1)):(m.n||ladS(G).best+1);
    const fl=ladFloor(G,n,monthly),P=(m.picks||[]).slice(0,fl.relay?3:1);if(P.length<(fl.relay?3:1))return;ladPlay(n,monthly,P,d.v==="live");}});
/* two outfits for the ladder (pixel re-dyes like the invite ones, with an ember effect) */
if(typeof OUTFITS!=="undefined"&&upgOn())Object.assign(OUTFITS,{
  ladder:{name:"ชุดนักไต่บันได",h:.07,s:.8,lm:1.05,sw:"#e8742c",fx:"ember",hint:"ผ่านบันไดสังเวียนชั้น 15",need:G=>((G.ladder&&G.ladder.best)||0)>=15},
  ladgold:{name:"ชุดราชันบันไดทอง",h:.13,s:.85,lm:1.3,sw:"#f2c230",fx:"ember",hint:"พิชิตบันไดสังเวียนครบ 50 ชั้น",need:G=>((G.ladder&&G.ladder.best)||0)>=50}});
if(typeof module!=="undefined")module.exports={ladFloor,LAD_COMBO,LAD_RULES};
