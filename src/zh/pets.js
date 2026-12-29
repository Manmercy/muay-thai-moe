// ================= MUAY THAI MOE — camp pets, deeper (v1.91.144, Man) =================
// One button on the home screen opens the pet window. Each pet has a level (1–10), joy, and a passive that helps the camp a little
// every week — rolled each week like training, so it is never a sure thing. Playing opens the camp-activity style vignette.
// Pets have moods: some days they don't feel like playing, now and then one bolts off into the rice fields and comes back a week later.
// Old saves: the old play still works the same; existing pets start with EXP for the weeks they have lived at camp.
;(function(){
const PET_ART=new Set(window.__MTM_PETART||[]);
const PMAX=10,needXP=l=>30*l;                                       /* Lv n → n+1 needs 30·n EXP */
const pv=G=>(G.pets||[]);
function pst(G,p){if(p.lv==null){p.lv=1;p.xp=0;const age=Math.max(0,gameWeek(G)-(p.since!=null?p.since:gameWeek(G)));petXP(p,Math.min(400,age*4),true);}p.joy=p.joy??60;return p;}
function petXP(p,n,quiet){if(p.lv>=PMAX)return 0;p.xp=(p.xp||0)+n;let up=0;while(p.lv<PMAX&&p.xp>=needXP(p.lv)){p.xp-=needXP(p.lv);p.lv++;up++;}if(p.lv>=PMAX)p.xp=0;return up;}
const tier=p=>p.lv>=10?3:p.lv>=6?2:p.lv>=3?1:0;                      /* talent tiers at Lv.3 / 6 / 10 */
const away=(G,p)=>p.away!=null&&gameWeek(G)<p.away;

/* ---------- what each pet does ---------- */
const PX={
 cat:{pas:p=>`全员士气 +1${p.lv>=5?"~2":""} （每周随机）`,tal:["爱猫的学员：课程收入 +3%","爱猫的学员：课程收入 +5%","拳馆招牌猫：课程收入 +8%"],
  modes:[["挠肚子",15,10,0],["追激光笔",5,20,0],["给猫零食",25,6,60]],bg:"bg_camp_day.webp"},
 dog:{pas:p=>`全员疲劳 −1${p.lv>=5?"~2":""} （每周随机）`,tal:["看门狗：拳馆开支 −3%","看门狗：拳馆开支 −5%","传说的看门狗：开支 −8%"],
  modes:[["丢球让它捡回来",15,10,0],["一起绕拳馆跑步",5,20,0],["给它洗澡",25,6,40]],bg:"bg_farm.webp"},
 rooster:{pas:p=>`早晨叫醒：训练效果 +${p.lv>=5?4:2}%（每周随机）`,tal:["斗士之心：本周有比赛的选手士气 +3","斗士之心：士气 +5","冠军斗鸡：士气 +8"],
  modes:[["让它叫给大家听",15,10,0],["带去跟邻居炫耀",5,20,0],["撒米",25,6,30]],bg:"bg_rooster.webp"},
 turtle:{pas:p=>`全员士气 +1${p.lv>=5?"~2":""} （每周随机）`,tal:["沉稳：受伤的选手有时会提早痊愈","沉稳：更常提早痊愈","神圣乌龟：伤好得非常快"],
  modes:[["摸摸龟壳",15,10,0],["慢慢散步",5,20,0],["喂空心菜",25,6,20]],bg:"bg_camp_day.webp"},
 otter:{pas:p=>`全员疲劳 −1（每周随机）`,tal:["爆红影片：名望稍微上升","爆红影片：名望更常上升","TikTok明星水獭：每周名望上升"],
  modes:[["一起玩水",15,10,0],["练游泳",5,20,0],["喂小鱼",25,6,50]],bg:"bg_river.webp"}}; /* v1.91.151 (Man): the otter swims IN the river — bg_river is mirrored so the water is on the right; the fighter stands on the pier, not on the water */
const PLINE={
 cat:[["躺平露出肚子让人挠，呼噜声大到全馆都听得见","扑向红点，一头撞上沙袋","吃光一整包猫零食，还盯着你要更多"],"跑到丹师傅的训练包上睡觉，谁都不理","跳过围栏，去田里追老鼠了！"],
 dog:[["把球叼回来放在脚边，尾巴像螺旋桨","带头绕拳馆跑了好几圈，选手们都累瘫了","身子一抖，水溅了所有人，整个广场都湿了"],"趴在拳台前长叹一声，今天好像不想玩","看到田里的水牛，边叫边追，叫都叫不回来！"],
 rooster:[["高声叫了三次，邻居都鼓掌","挺着胸膛绕村一圈，走在队伍最前面","不愧是冠军斗鸡，优雅地啄着米"],"单脚站着闭上眼，懒得理会人间俗事","跳过围栏，去追求田那边邻居家的母鸡了！"],
 turtle:[["伸长脖子让人慢慢摸，大家的心都静下来了","走得太慢，大家都停下来等，全馆笑成一片","一片一片地吃空心菜，慢归慢，但很稳"],"把头缩进壳里，敲也不出来","慢慢朝田里走去了……没人看见它是什么时候出发的"],
 otter:[["绕着圈游泳，把水泼到你脸上","表演潜水转身，像个运动员","用两只小手接过小鱼，可爱到大家都在录影"],"仰躺着漂来漂去，好像没打算玩","追着鱼群，在运河里游到老远去了！"]};
const BACK=[["回来了，浑身是泥，嘴里还叼着一张20铢",20],["带着邻居家的小狗一起回来玩",0],["到早上才回来，喘着气，不过看起来很开心",0],["头上顶着稻草回来了。田边的农夫谢它赶跑老鼠，送了一袋米",300],["被村里的孩子抱着，一路送到拳馆门口",0]];

/* ---------- weekly: joy, passive EXP, the rolled passives ---------- */
function petsWeekly(G){const P=pv(G);if(!P.length)return;const R=roster(G),rng=mulberry32((G.seed^0x9e7)+gameWeek(G)*31),log=[];G.petLast={};
  for(const p0 of P){const p=pst(G,p0),D=PX[p.k];if(!D)continue;
    if(p.away!=null&&gameWeek(G)>=p.away){const b=BACK[Math.floor(rng()*BACK.length)];p.away=null;p.joy=Math.min(100,p.joy+10);if(b[1])G.cash+=b[1];log.push(`🐾 ${p.name}${b[0]}${b[1]?` （+฿${b[1]})`:""}`);continue;}
    if(away(G,p))continue;
    if(p.wk!==gameWeek(G))p.joy=Math.max(0,p.joy-5);                 /* no play this week */
    if(p.joy>=60)petXP(p,5);
    const lowJoy=p.joy<30,ok=rng()<.5+p.joy/200;if(!ok){G.petLast[p.k]="—";continue;}    /* the weekly roll, like training */
    const big=p.lv>=5&&rng()<.5,amt=(big?2:1)*(lowJoy?.5:1);let got="";
    if(p.k==="cat"||p.k==="turtle"){R.forEach(f=>f.morale=clamp(f.morale+amt,0,100));got=`士气 +${amt}`;}
    if(p.k==="dog"||p.k==="otter"){const a=p.k==="otter"?1*(lowJoy?.5:1):amt;R.forEach(f=>f.fatigue=clamp(f.fatigue-a,0,100));got=`疲劳 −${a}`;}
    if(p.k==="rooster")got="早晨叫醒";
    const t=tier(p);if(t){const tm=[0,1,1.7,2.7][t]*(lowJoy?.5:1);
      if(p.k==="cat"&&rng()<.6){const c=Math.round(classIncome(G)*.03*tm);if(c>0){G.cash+=c;got+=` · 课程 +฿${c}`;}}
      if(p.k==="dog"&&rng()<.6){const c=Math.round(upkeep(G)*.03*tm);if(c>0){G.cash+=c;got+=` · 省下 ฿${c}`;}}
      if(p.k==="rooster"){const add=[0,3,5,8][t]*(lowJoy?.5:1);const B=(G.bookings||[]).filter(b=>b.week===G.week+1||b.week===G.week).map(b=>G.F[b.a]).filter(f=>f&&f.camp==="player");B.forEach(f=>f.morale=clamp(f.morale+add,0,100));if(B.length)got+=` · 斗士之心 +${add}`;}
      if(p.k==="turtle"){const ch=[0,.25,.4,.6][t];R.forEach(f=>{if(f.injury>0&&rng()<ch){f.injury--;got+=` · ${f.name}痊愈加速`;}});}
      if(p.k==="otter"&&rng()<[0,.3,.5,.9][t]){G.rep+=.03*(lowJoy?.5:1);got+=" · 爆红影片 名望 +0.03";}}
    G.petLast[p.k]=got;}
  if(log.length){G.log=G.log||[];log.forEach(l=>G.log.push(l));}}
{const _w=xlWeekly;xlWeekly=function(G){_w(G);try{petsWeekly(G);}catch(e){console.error("pets",e);}};}
/* the rooster's dawn crow makes training a touch better (rolled each week) */
{const _t=trainWeek;trainWeek=function(G,f,rng){const r=_t(G,f,rng);try{const p=pv(G).find(x=>x.k==="rooster");if(p&&f.camp==="player"&&!away(G,p)&&f.gains&&G.petLast&&G.petLast.rooster&&G.petLast.rooster!=="—"){
  const pc=(p.lv>=5?.04:.02)*(p.joy<30?.5:1);for(const x of Object.keys(f.gains)){const d=f.gains[x];if(d>0){const add=d*pc;f.a[x]=Math.min(stCap(f),f.a[x]+add);f.gains[x]=d+add;}}}}catch(e){}return r;};}
/* the old one-tap play keeps its effect; it now also gives EXP, joy and moods */
function petPlayMode(G,i,mi){const p=pst(G,pv(G)[i]);if(!p||p.wk===gameWeek(G)||away(G,p))return null;const D=PX[p.k],M=D.modes[mi]||D.modes[0];
  if(M[3]&&G.cash<M[3])return {err:"钱不够"};if(M[3])G.cash-=M[3];
  const r=Math.random(),runP=["cat","dog","rooster","otter","turtle"].includes(p.k)?(p.joy<40?.08:.04):0,noP=p.joy<40?.18:.08;
  if(r<runP){p.wk=gameWeek(G);p.away=gameWeek(G)+1;p.joy=Math.max(0,p.joy-5);return {p,res:"run",line:PLINE[p.k][2]};}
  if(r<runP+noP){p.wk=gameWeek(G);petXP(p,3);return {p,res:"no",line:PLINE[p.k][1]};}
  petPlay(G,i);p.joy=Math.min(100,p.joy-10+M[1]);const up=petXP(p,M[2]);return {p,res:"ok",line:PLINE[p.k][0][mi]||PLINE[p.k][0][0],M,up};}

/* ---------- UI: one button on home, a pet window, the vignette ---------- */
petsRowHTML=function(){const P=pv(G);if(!P.length)return "";const n=P.filter(p=>p.wk!==gameWeek(G)&&!away(G,p)).length;
  return `<button class="campact petbtn" data-act="petsopen"><span class="peticons">${P.slice(0,5).map(p=>petThumb(p.k)).join("")}</span><span><small>🐾 拳馆宠物 ${P.length} 只</small><b>${n?`还能陪 ${n} 只玩`:"本周都陪玩过了 ✓"}</b></span></button>`;};
const bar=(v,m,c)=>`<i class="pbar"><b style="width:${Math.round(100*Math.min(1,v/m))}%;background:${c}"></b></i>`;
const joyC=p=>p.joy<30?"#e8434f":p.joy<60?"#f0a33a":"#5cc46a";
/* v1.91.587 (Man, 29 Dec: "there should be a way to rename a pet"): there was one, folded away under "abilities and level". It sits next to the name now, and saving comes back here */
/* v1.91.517 (Man): the pet window is a small popup. List: every pet at once, one line each — level, joy, one button.
   Then that pet's own popup: a wide gold "surprise me", the three games under it, and the rest folded. The keeper is hired in Camp › Staff. */
XMODAL.pets=m=>{const P=pv(G);if(m.i!=null&&P[m.i]){const p=pst(G,P[m.i]),D=PX[p.k],done=p.wk===gameWeek(G),aw=away(G,p),tn=[3,6,10];
    return {foot:false,body:`<div class="petdet"><div class="pdh">${petThumb(p.k,"big")}<div><h2>${esc(p.name)} <small>Lv.${p.lv}</small></h2><button class="btn sm petrn" data-act="petren" data-v="${m.i}">改名</button><div class="pcj"><small>幸福度</small>${bar(p.joy,100,joyC(p))}</div></div></div>
     ${aw?`<p class="pwarn">🏃 逃到田里去了，下周回来</p>`:done?`<p class="pkdone">${p.kw===gameWeek(G)?`${KEEPER_NAME}已经陪它玩过了 ✓`:"本周玩过了 ✓"}</p>`:`<button class="btn gold prand" data-act="petgo" data-v="${m.i}:r">随机玩</button>
     <div class="pmodes">${D.modes.map((M,j)=>`<button class="btn" data-act="petgo" data-v="${m.i}:${j}"><b>${esc(M[0])}</b><small>${M[3]?`<i>฿${M[3]}</i> · `:""}幸福度 +${M[1]} · EXP +${M[2]}</small></button>`).join("")}</div>`}
     <details class="pmore"><summary>能力和等级</summary><div class="pstat"><span>EXP</span>${bar(p.lv>=PMAX?1:p.xp,p.lv>=PMAX?1:needXP(p.lv),"#ffd34a")}<em>${p.lv>=PMAX?"MAX":`${p.xp}/${needXP(p.lv)}`}</em></div>
     <ul class="ptal"><li><b>每周</b> ${esc(D.pas(p))}</li>${p.joy<30?`<li>心情不好 · 效果减半</li>`:""}${D.tal.map((t,j)=>`<li class="${p.lv>=tn[j]?"on":"off"}"><b>Lv.${tn[j]}</b> ${esc(t)}${p.lv>=tn[j]?"":" 🔒"}</li>`).join("")}${G.petLast&&G.petLast[p.k]?`<li>上周：${G.petLast[p.k]==="—"?"今天不太想帮忙 😴":esc(G.petLast[p.k])}</li>`:""}</ul></details>
     <button class="btn sm ghost pback" data-act="petsopen">◂ 所有宠物</button></div>`};}
  return {foot:false,body:`<h2>🐾 拳馆宠物</h2><p class="meta plead">每周每只可以陪玩一次 · 越幸福，帮拳馆越多</p>
   <div class="petlist">${P.map((p0,i)=>{const p=pst(G,p0),aw=away(G,p),done=p.wk===gameWeek(G);return `<div class="petln${aw||done?" done":""}">${petThumb(p.k)}<div class="pln"><b>${esc(p.name)} <small>Lv.${p.lv}</small></b><span class="pcj"><small>幸福度</small>${bar(p.joy,100,joyC(p))}</span></div><button class="btn sm ${aw||done?"ghost":"gold"}" data-act="petdet" data-v="${i}" aria-label="${esc(p.name)}">${aw?"外出中":done?"✓ 完成":"玩"}</button></div>`;}).join("")}</div>`};};
for(const k of Object.keys(PX)){CFX["pet_"+k]={bg:PX[k].bg,cap:"",row:"idle",fx:"hearts"};CFX["pet_"+k+"_no"]={bg:PX[k].bg,cap:"",row:"idle",fx:"z"};CFX["pet_"+k+"_run"]={bg:"bg_farm.webp",cap:"",row:"idle",fx:"sparks"};}
const PIMG={};const petImg=k=>{if(!PET_ART.has(k))return null;if(!(k in PIMG)){const i=new Image();i.src=ASSET+"pet_"+k+".webp";PIMG[k]=i;}const i=PIMG[k];return i.complete&&i.naturalWidth?i:null;};
/* 8-bit sprite sheets: 4 walk frames side by side (frame sizes below) */
/* Man's sprite sheets (v1.91.144): 4 columns × 5 rows — walk(4) · idle(2) · happy(2–3) · sulk(2) · run(4); [frame w, frame h, frames per row] */
const PSZ={"cat": [86, 74, [4, 2, 2, 2, 4]], "dog": [97, 74, [4, 2, 2, 2, 4]], "turtle": [99, 74, [4, 2, 2, 2, 4]], "rooster": [84, 74, [4, 2, 3, 2, 4]], "otter": [87, 74, [4, 2, 2, 2, 4]], "mudlek": [84, 74, [4, 2, 2, 2, 4]], "stray": [97, 74, [4, 2, 2, 2, 4]], "piglet": [90, 74, [4, 2, 2, 2, 4]]};
const PROW={walk:0,idle:1,happy:2,sulk:3,run:4},PHT={cat:1,dog:1.1,rooster:1.1,turtle:.9,otter:.85,mudlek:1,stray:1.1,piglet:.85};   /* relative on-screen size */
function petSprite(x,k,cx,fy,h,fl,t,anim){const im=petImg(k),Z=PSZ[k];if(!im||!Z)return false;const [fw,fh,cnt]=Z,row=PROW[anim]??0,n=cnt[row]||1,sp=anim==="run"?110:anim==="walk"?150:anim==="happy"?420:700,fr=Math.floor(t/sp)%n,w=h*fw/fh;
  x.save();x.imageSmoothingEnabled=false;x.translate(Math.round(cx),Math.round(fy));x.scale(fl,1);x.drawImage(im,fr*fw,row*fh,fw,fh,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));x.restore();return true;}
window.petDraw=petSprite; /* v1.91.582: the driving scene borrows them (rgev.js) */
/* the camp yard on the home screen: pets walk about as sprites (pixel.js calls this) */
window.petHub=(ctx,k,cx,fy,fl,t,moving,S)=>petSprite(ctx,k,cx,fy,22*S*(PHT[k]||1),fl,t,moving?"walk":"idle");
const petThumb=(k,cls)=>PET_ART.has(k)&&PSZ[k]?`<span class="psp ${cls||""}" style="background-image:url(${ASSET}pet_${k}.webp);aspect-ratio:${PSZ[k][0]}/${PSZ[k][1]};background-size:400% 500%;background-position:0 25%" role="img" aria-label=""></span>`:`<img class="peti ${cls||""}" src="${petIcon(k)}" alt="">`;
{const _d=drawCampFx;drawCampFx=function(x,k,t){if(!k||!k.startsWith("pet_"))return _d(x,k,t);const parts=k.split("_"),pk=parts[1],res=parts[2]||"ok",C=CFX[k]||{},W=x.canvas.width,H=x.canvas.height;
  x.imageSmoothingEnabled=false;x.fillStyle="#1a1428";x.fillRect(0,0,W,H);const bg=img(C.bg||"bg_camp_day.webp");
  if(bg.complete&&bg.naturalWidth){const s=Math.max(W/bg.naturalWidth,H/bg.naturalHeight);const w=bg.naturalWidth*s,h=bg.naturalHeight*s;x.imageSmoothingEnabled=true;x.save();if(pk==="otter"&&res!=="run"){x.translate(W,0);x.scale(-1,1);} /* the otter plays where the water is */x.drawImage(bg,(W-w)/2,(H-h)/2,w,h);x.restore();x.imageSmoothingEnabled=false;}
  const fy=H*.93,fh=H*.6;const R=cfxRoster(),f=R[0];
  if(f&&res!=="run")drawFrame(x,sheetFor(f),ROW[res==="ok"?(Math.floor(t/1200)%2?"win":"idle"):"idle"],Math.floor(t/220)%4,W*.22,fy,fh,false);
  /* the pet keeps to the right half */
  let cx=W*.5,bob=0,fl=1,mv=false;
  if(res==="ok"){cx=W*.66+Math.sin(t/900)*W*.14;fl=Math.cos(t/900)>0?1:-1;mv=true;}
  if(res==="run"){cx=W*.3+((t/5)%(W*.9));fl=1;mv=true;}
  const ph=H*.4*(PHT[pk]||1);let pfy=fy;if(pk==="otter"&&res!=="run"){cx=Math.min(W*.9,cx+W*.28);pfy=H*.86;}   /* the otter swims in the river, off the pier */
  /* happy: walks about, then stops for the happy pose · sulk: lies there · run: dashes off */
  const cyc=t%3200,anim=res==="no"?"sulk":res==="run"?"run":cyc<1800?"walk":"happy";if(res==="ok"){const dir=Math.floor(t/3200)%2?-1:1;cx=(dir>0?W*.36:W*.66)+dir*Math.min(cyc,1800)/1800*W*.3;fl=dir;}
  x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.ellipse(cx,pfy,ph*.55,ph*.08,0,0,Math.PI*2);x.fill();
  if(!petSprite(x,pk,cx,pfy,ph,fl,t,anim)){const Z=Math.max(3,Math.round(ph/9)),wd=pk==="dog"?15:11,px=cx-wd*Z/2,py=fy-9*Z+bob;const Q=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(fl>0?px+a*Z:px+(wd-a-w)*Z),Math.round(py+b*Z),w*Z,h*Z);};try{drawPetQ(Q,pk,t,mv);}catch(e){}}
  const ph2=(t%1400)/1400;
  if(res==="ok"){x.globalAlpha=1-ph2;x.fillStyle="#ff6a8a";const hx=cx+8,hy=fy-ph-6-ph2*30;x.fillRect(hx,hy,4,3);x.fillRect(hx-2,hy+2,8,3);x.fillRect(hx,hy+5,4,2);x.globalAlpha=1;}
  if(res==="no"){x.globalAlpha=1-ph2;x.fillStyle="#cfe2ff";x.font=`bold ${10+ph2*8}px "Pixelify Sans",sans-serif`;x.fillText("z",cx+10+ph2*10,fy-ph-ph2*30);x.globalAlpha=1;}
  if(res==="run")for(let i=0;i<4;i++){x.globalAlpha=.6;x.fillStyle="#e8d9b0";x.fillRect(cx-20-i*9-(t/40%6),fy-4-(i%2)*4,6,4);x.globalAlpha=1;}};}
{const _c=ACT.closeModal;ACT.closeModal=function(){const m=UI.modal,q=UI.modalQ;if(m&&m.type==="petname"&&q&&q.type==="pets"){UI.modal=q;UI.modalQ=null;render();return;}return _c.apply(this,arguments);};}
Object.assign(ACT,{
  /* v1.91.471: the pet answers in its own voice when you open it or play */
  petsopen:()=>{UI.modal={type:"pets"};render();},
  petdet:d=>{UI.modal={type:"pets",i:+d.v};render();petCall(+d.v);},
  petplay:d=>{UI.modal={type:"pets",i:+d.v};render();petCall(+d.v);},            /* the old chip now opens the pet */
  petgo:d=>{let [i,mi]=String(d.v).split(":").map(Number);
    if(isNaN(mi)){const M=PX[(pv(G)[i]||{}).k].modes,F=M.map((x,j)=>j).filter(j=>!M[j][3]);mi=F[Math.floor(Math.random()*F.length)];} /* "surprise me" never spends money */
    const r=petPlayMode(G,i,mi);if(!r)return;if(r.err){toast(r.err);return;}AU.sfx&&AU.sfx(r.res==="ok"?"level":"ui");setTimeout(()=>AU.petVoice&&AU.petVoice(r.p.k),180);
    const p=r.p,fav=p.fav&&G.F[p.fav]&&G.F[p.fav].camp==="player"?[p.fav]:roster(G).slice(0,1).map(f=>f.id);UI.cfxIds=fav;
    const note=r.res==="ok"?`${p.name}${r.line} · ${PETS[p.k].eff} · 幸福度 ${p.joy} · EXP +${r.M[2]}${r.up?` · 🎉 升级！Lv.${p.lv}`:""}`
      :r.res==="no"?`${p.name}${r.line} · 今天没心情玩（EXP +3）— 下周再试试`:`${p.name}${r.line} · 下周会回来，这段时间不会帮忙拳馆`;
    UI.modal={type:"campres",k:"pet_"+p.k+(r.res==="ok"?"":"_"+r.res),title:r.res==="ok"?`${r.M[0]}和${p.name}`:r.res==="no"?`${p.name}不想玩：`:`${p.name}跑出去玩了！`,cap:r.res==="ok"?`${r.M[0]} · ${p.name}`:r.res==="no"?`${p.name}不理人：`:`${p.name}跑进田里了！`,note,back:"petsopen"};save();render();}});

/* ---------- หมัดเหล็ก: Fah's grey cat from Phayak Thong follows her when she joins the camp (v1.91.144, Man) ---------- */
PETS.mudlek={name:"穿白袜子的银色猫",food:120,eff:"全员士气 +1 · 珐的士气 +3"};PET_NAMES.mudlek=["铁拳"];
PX.mudlek={pas:p=>`全员士气 +1${p.lv>=5?"~2":""} （每周随机）`,tal:["珐的守护猫：珐的训练效果 +3%","珐的守护猫：珐的训练效果 +5%","真正的铁拳：珐的训练效果 +8%"],
  modes:[["猫拳击",5,20,0],["摸摸头",15,10,0],["给鲔鱼罐头",25,6,60]],bg:"bg_camp_day.webp"};
PLINE.mudlek=[["用两只前脚摆好防守，啪啪啪连打你的手，跟训练中的珐一模一样","把头蹭进你手里，用地盘老大的沙哑嗓子叫了一声","吃光鲔鱼罐头，跑到珐的拳套上睡觉"],"背对着你坐着，看珐一个人训练，完全不理你","跳过围栏往黄金虎拳馆那边去了……说不定是去看看老家"];
CFX.pet_mudlek={bg:"bg_camp_day.webp",cap:"",row:"idle",fx:"hearts"};CFX.pet_mudlek_no={bg:"bg_camp_day.webp",cap:"",row:"idle",fx:"z"};CFX.pet_mudlek_run={bg:"bg_farm.webp",cap:"",row:"idle",fx:"sparks"};
{const _w=petsWeekly;petsWeekly=function(G){_w(G);const p=pv(G).find(x=>x.k==="mudlek");if(!p||away(G,p)||!G.petLast||G.petLast.mudlek!=="")return;
  const R=roster(G),amt=(p.lv>=5&&Math.random()<.5?2:1)*(p.joy<30?.5:1);R.forEach(f=>f.morale=clamp(f.morale+amt,0,100));const fah=G.F.fah;if(fah&&fah.camp==="player")fah.morale=clamp(fah.morale+3,0,100);G.petLast.mudlek=`士气 +${amt} · 珐 +3`;};}
{const _t=trainWeek;trainWeek=function(G,f,rng){const r=_t(G,f,rng);try{if(f.id==="fah"&&f.camp==="player"&&f.gains){const p=pv(G).find(x=>x.k==="mudlek");if(p&&!away(G,p)&&tier(p)){
  const pc=[0,.03,.05,.08][tier(p)]*(p.joy<30?.5:1);for(const x of Object.keys(f.gains)){const d=f.gains[x];if(d>0){const add=d*pc;f.a[x]=Math.min(stCap(f),f.a[x]+add);f.gains[x]=d+add;}}}}}catch(e){}return r;};}
EVENTS.push({id:"pet_mudlek",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"fah")&&!hasPet(G,"mudlek"),steps:[
  {n:"nar",t:"珐去黄金虎拳馆拿最后的行李，回来时拖着一个行李箱，还有一个用布盖得严严实实的藤篮"},
  {n:"nar",t:"藤篮自己动了一下，用沙哑的声音“喵”了一声"},
  {n:"fah",f:"flustered",l:"casual",t:"……别用那种眼神看我！铁拳已经不是黄金虎的了。珐搬过来，它就跟着搬过来，就这样"},
  {n:"nar",t:"珐掀开布，一只跟她头发一样银色的猫跳了出来，四只脚白得像穿了袜子，一只耳朵缺了一小角。它用黄色的眼睛扫过每个人，像在掂量对手"},
  {n:"coach",t:"跟主人一个颜色……我们拳馆都变成动物园了，经理"},
  {inject:G=>hasPet(G,"cat")?[{n:"nar",t:`铁拳直直走向沙袋，那里正躺着 ${petIntro(G,"cat")}。两只猫互瞪了整整十秒……`},{n:"nar",t:` ${petName(G,"cat")} 就挪到另一边躺下，沙袋一人一半`},{n:"fah",f:"happy",l:"casual",t:"看到没！？铁拳第一回合就赢了"}]:[{n:"fah",f:"happy",l:"casual",t:"它选了中间的沙袋，那就是它的床，谁都不准抢哦"}]},
  {n:"fah",f:"pout",l:"casual",t:G=>`${CALL(G,"fah")} ……帮珐照顾它啦。它喜欢鲔鱼，还喜欢话不多的人`},
  {inject:G=>{adoptPet(G,"mudlek","铁拳","fah");return [{n:"nar",t:"🐾 铁拳加入了拳馆 — 可以从首页的宠物按钮看它"}];}}]});
/* ---------- v1.91.582 (Man, 29 Dec: "a pig or a dog runs in front of the car, you pay the vet, but you can keep it"): the two that can come home from a trip (rgev.js) ---------- */
PETS.stray={name:"路边的黑狗",food:150,eff:"全员疲劳 −1"};PET_NAMES.stray=["刹车","冰黑咖","红灯"];
PETS.piglet={name:"掉下车的小猪",food:180,eff:"全员士气 +1"};PET_NAMES.piglet=["叉烧","烧卖","胖嘟嘟"];
PX.stray={pas:p=>`全员疲劳 −1${p.lv>=5?"~2":""} （每周随机）`,tal:["看守围栏：拳馆开支 −2%","看守围栏：拳馆开支 −3%","拳馆保安：拳馆开支 −5%"],
  modes:[["玩追逐",5,20,0],["挠耳朵后面",15,10,0],["喂鸡骨架",25,6,40]],bg:"bg_farm.webp"};
PX.piglet={pas:p=>`全员士气 +1${p.lv>=5?"~2":""} （每周随机）`,tal:["一粒不剩：拳馆开支 −2%","一粒不剩：拳馆开支 −3%","会走路的垃圾桶：拳馆开支 −5%"],
  modes:[["泡泥巴",15,10,0],["绕拳台赛跑",5,20,0],["喂西瓜",25,6,40]],bg:"bg_farm.webp"};
PLINE.stray=[["绕拳馆跑三圈，然后趴在你脚边喘气","一挠对地方，后腿就对着空气连踢","把鸡骨架藏到拳馆车底下，然后一脸无辜"],"横躺在车门前，只等下一次出门","追着送冰车一直跑到巷子尾！"];
PLINE.piglet=[["在泥里打滚，只剩一个粉红鼻子","比大家想的快，已经跑赢两个拳手了","吃光半个西瓜，还来讨别人的瓜皮"],"钻进毛巾堆里睡觉，怎么都不出来","闻到隔壁的爆米花，已经跑过去了！"];
for(const k of ["stray","piglet"]){CFX["pet_"+k]={bg:PX[k].bg,cap:"",row:"idle",fx:"hearts"};CFX["pet_"+k+"_no"]={bg:PX[k].bg,cap:"",row:"idle",fx:"z"};CFX["pet_"+k+"_run"]={bg:"bg_farm.webp",cap:"",row:"idle",fx:"sparks"};}
{const _w=petsWeekly;petsWeekly=function(G){_w(G);for(const p of pv(G)){if((p.k!=="stray"&&p.k!=="piglet")||away(G,p)||!G.petLast||G.petLast[p.k]!=="")continue;
  const pig=p.k==="piglet",amt=(p.lv>=5&&Math.random()<.5?2:1)*(p.joy<30?.5:1);let got=pig?`士气 +${amt}`:`疲劳 −${amt}`;roster(G).forEach(f=>{if(pig)f.morale=clamp((f.morale||0)+amt,0,100);else f.fatigue=clamp((f.fatigue||0)-amt,0,100);});
  const t=tier(p);if(t&&Math.random()<.6){const c=Math.round(upkeep(G)*[0,.02,.03,.05][t]*(p.joy<30?.5:1));if(c>0){G.cash+=c;got+=` · 省下 ฿${c}`;}}G.petLast[p.k]=got;}};}
/* v1.91.474 (Man: "hire someone to look after the pets — they play with them automatically; higher level costs more and covers more pets; once they've played, you can't play again: 'the keeper already took her out'")
   พี่ปุ๊ก, the pet keeper. Each week (once) she plays with the pets the manager hasn't, the gloomiest first, using each pet's free game. */
const KEEPER=[null,{n:2,wage:500,cost:2500},{n:4,wage:1200,cost:6000},{n:99,wage:2200,cost:12000}],KEEPER_NAME="阿普";
const kOf=G=>G.petKeeper&&G.petKeeper.lv?G.petKeeper:null;
function keeperWeek(G){const K=kOf(G);if(!K)return;const w=gameWeek(G);if(K.wk===w)return;K.wk=w;const L=KEEPER[K.lv];
  G.cash-=L.wage;K.paid=(K.paid||0)+L.wage;
    K.last=[];keeperPlay(G);}
/* plays this week's unplayed pets up to the keeper's limit (counting the ones she already took out) */
function keeperPlay(G){const K=kOf(G);if(!K)return [];const w=gameWeek(G),L=KEEPER[K.lv];if(K.wk!==w){K.wk=w;K.last=[];}K.last=K.last||[];
  const room=L.n-pv(G).filter(p=>p.kw===w).length;if(room<=0)return [];
  const P=pv(G).map((p,i)=>({p:pst(G,p),i})).filter(o=>o.p&&PX[o.p.k]&&o.p.wk!==w&&!away(G,o.p)).sort((a,b)=>(a.p.joy||0)-(b.p.joy||0)).slice(0,room);const got=[];
  for(const {p,i} of P){const M=PX[p.k].modes.find(m=>!m[3])||PX[p.k].modes[0];petPlay(G,i);p.joy=Math.min(100,p.joy-10+M[1]);petXP(p,M[2]);p.kw=w;K.last.push(p.name);got.push(p.name);}return got;}
{const ow=endWeek;window.endWeek=endWeek=function(){const r=ow.apply(this,arguments);try{setTimeout(()=>{try{if(typeof G!=="undefined"&&G)keeperWeek(G);}catch(e){}},0);}catch(e){}return r;};}
function keeperHTML(){const K=kOf(G),L=K?KEEPER[K.lv]:null,nx=KEEPER[(K?K.lv:0)+1];const cover=n=>n>=99?"全部":`${n} 只玩`;
  return `<div class="pkeep"><span class="pk-ic" aria-hidden="true">👩</span><div class="pk-t">${K?`<b>${KEEPER_NAME} · 宠物保姆 Lv.${K.lv}</b><small>每周陪宠物们玩 ${cover(L.n)} · 薪水 ฿${L.wage.toLocaleString()}/周${K.last&&K.last.length&&K.wk===gameWeek(G)?` · 本周陪了 ${K.last.map(esc).join(", ")} 玩`:""}</small>`
    :`<b>雇用宠物保姆</b><small>${KEEPER_NAME} 会每周自动来陪宠物们玩 ${cover(KEEPER[1].n)} · 薪水 ฿${KEEPER[1].wage.toLocaleString()}/周</small>`}</div>
   <div class="pk-b">${nx?`<button class="btn sm gold" data-act="keephire">${K?`升到 Lv.${K.lv+1}`:"雇用"} ฿${nx.cost.toLocaleString()}<small>${K?`照顾 ${cover(nx.n)} · ฿${nx.wage.toLocaleString()}/周`:""}</small></button>`:""}${K?`<button class="btn sm ghost" data-act="keepfire">解雇</button>`:""}</div></div>`;}
Object.assign(ACT,{
  keephire:()=>{const K=kOf(G),lv=(K?K.lv:0)+1,L=KEEPER[lv];if(!L)return;if(G.cash<L.cost){toast("钱不够");return;}G.cash-=L.cost;
    if(K){K.lv=lv;}else G.petKeeper={lv,wk:gameWeek(G),paid:0,last:[]};  /* the hiring fee covers this week's wage */
    const got=keeperPlay(G);AU.sfx&&AU.sfx("gift");
    toast(`${K?`${KEEPER_NAME}升到 Lv.${lv} `:`雇用${KEEPER_NAME} `}${got.length?` · 马上陪 ${got.join(", ")} 玩`:""}`);got.length&&AU.petVoice&&AU.petVoice((pv(G).find(p=>p.name===got[0])||{}).k);save();render();},
  keepfire:()=>{if(!kOf(G))return;G.petKeeper=null;toast(`${KEEPER_NAME} 辞职回家了`);save();render();}});
window.keeperHTML=keeperHTML; /* v1.91.491: the camp's staff tab shows the keeper too */
{const orow=petsRowHTML;petsRowHTML=function(){try{if(typeof G!=="undefined"&&G)keeperWeek(G);}catch(e){}return orow.apply(this,arguments);};}
/* ================= v1.91.587 (Man, 29 Dec: "a pet that isn't happy makes trouble, right? and a happy one could bring a light bonus, by letter") =================
   Happy pets (joy 80+) write to the manager every 6–8 weeks: one letter for all of them, something small inside. A pet left under 30 two weeks running does a small mischief (a few hundred baht,
   never when the camp is short, one at a time, a month apart) and the letter's button goes straight to playing with it. */
const PMAIL={
 dog:{h:[["汪！我在集市捡到钱包，叼去还给了阿黛姨，她给了我奖励。路上买了根香肠，剩下的给经理。",{c:500}],["汪！昨晚我守着每一双鞋，所以大家都睡得香。不用谢，拿肉丸来就行。",{f:3}]],b:["在训练场中间挖了个坑，我正好一脚踩进去。填土的钱就这么多，我的脚踝不收费。",300]},
 cat:{h:[["喵。在柜子底下找到亮晶晶的东西，玩腻了，给你。至于你枕头上的壁虎，那才是真心送的礼物。",{d:5}],["喵。今天准许每人摸肚子三秒，第四秒不保证安全。",{m:3}]],b:["把沙袋抓破了，棉絮飞得像下雪。孩子们高兴坏了，我只好拿去缝。",400]},
 rooster:{h:[["喔喔！我给集市当了一星期闹钟，摊主们凑了钱给我，说是请我别再叫的酬劳。",{c:400}],["喔喔！今天叫得比哪天都高，全营起立鼓掌，有的人眼睛还闭着呢。",{m:3}]],b:["凌晨一点、两点、三点半各叫了一次。邻居扔来的鞋砸中我们的窗户，得换玻璃。鞋我们留下了一只。",400]},
 turtle:{h:[["……我在池边找到亮晶晶的东西，上个月就出发给你送来，现在刚走到。",{d:5}],["……我教大家跟着我慢慢呼吸。睡着了三个，算是成功。",{f:3}]],b:["整晚横睡在浴室门口，有人绊倒把水盆摔碎了，得买新的。乌龟毫发无伤。",300]},
 otter:{h:[["吱！我潜水找到一罐硬币，还洗干净了。里面有块漂亮石头，那个归我啦。",{c:500}],["吱！今天我表演抱着石头仰泳，码头上挤满了人，大家都笑着回营。",{m:3}]],b:["整晚玩水龙头，训练场变成了泳池，今早水费单就到了。",400]},
 mudlek:{h:[["喵呜。整条巷子的猫都交了保护费，一袋亮晶晶的东西。分一点给训练营，剩下的归珐。",{d:5}],["喵呜。看了珐一星期的训练，合格。其他人嘛，还过得去。",{m:3}]],b:["去挑战隔壁的猫，大获全胜，可是人家的花盆碎了三个。",300]},
 stray:{h:[["汪！我追着货车跑，车上掉下一箱货，我就守着等他们回来拿。他们给了我看守费。",{c:400}],["汪！今天我在每个人脚上各趴了十分钟，暖和吧？",{f:3}]],b:["把大家的跑鞋都叼去藏起来了，只找回左脚的，全营都得买新的。",500]},
 piglet:{h:[["哼唧！我在厨房后面拱出一个小猪存钱罐，吓我一跳，还以为是亲戚。里面还有钱呢。",{c:300}],["哼唧！我和拳手赛跑，赢了。奖品是西瓜，每人分一口。",{m:3}]],b:["把这个月的收据全吃光了，我只好一家一家店去补开。",200]}};
const PM_HAPPY=80,PM_SAD=30,pmPick=L=>L[Math.floor(Math.random()*L.length)];
function petMailWeek(G){if(!G||G.casual||typeof addMail!=="function")return;const w=gameWeek(G),M=G.petM=G.petM||{n:w+2,bad:-9},P=pv(G).filter(p=>PMAIL[p.k]&&!away(G,p));
  for(const p of P)p.sad=(p.joy??60)<PM_SAD?(p.sad||0)+1:0;
  const S=P.filter(p=>p.sad>=2);
  if(S.length&&w-M.bad>=4&&G.cash>=3000){const p=pmPick(S),[t,c]=PMAIL[p.k].b;M.bad=w;p.sad=0;G.cash-=c;
    addMail(G,{kind:"camp",ev:"pet",bad:1,pk:p.k,pn:p.name,cost:c,from:"丹师傅",title:`${p.name}闯祸了`,body:`${p.name}${t}`});return;}
  if(w<M.n)return;const H=P.filter(p=>p.joy>=PM_HAPPY);if(!H.length)return;
  const p=pmPick(H),L=PMAIL[p.k].h.map((x,i)=>i).filter(i=>p.k+i!==M.last),i=pmPick(L),[t,g]=PMAIL[p.k].h[i],O=H.filter(x=>x!==p).slice(0,3).map(x=>x.name);M.last=p.k+i;M.n=w+6+Math.floor(Math.random()*3);
  addMail(G,{kind:"camp",ev:"pet",pk:p.k,pn:p.name,gift:{...g,x:O.length*100},pals:O,from:p.name,title:`带脚印的信：${p.name}`,body:t});}
{const _w=petsWeekly;petsWeekly=function(G){_w(G);try{petMailWeek(G);}catch(e){console.error("pet mail",e);}};}
const pmGift=g=>[g.c?`+${fmt(g.c)}`:"",g.d?`星尘 ✦${g.d}`:"",g.m?`全员士气 +${g.m}`:"",g.f?`全员疲劳 −${g.f}`:"",g.x?`伙伴们也捎来 +${fmt(g.x)}`:""].filter(Boolean).join(" · ");
{const _a=campMailAct;campMailAct=function(m){if(!m||m.ev!=="pet")return _a.apply(this,arguments);const i=pv(G).findIndex(p=>p.k===m.pk),p=pv(G)[i];
  if(m.bad){m.done=true;return `<div class="ptm">${petThumb(m.pk,"big")}<p class="lamt pay">−${fmt(m.cost)}</p></div>${p?`<button class="btn primary" data-act="petgo2" data-v="${i}">去陪它玩：${esc(p.name)}</button>`:""}`;}
  return `<div class="ptm">${petThumb(m.pk,"big")}<p><small>琳帮忙翻译</small>${m.done?"已收下":pmGift(m.gift)}</p></div>${m.done?"":`<button class="btn primary" data-act="petmail" data-v="${m.id}">收下</button>`}`;};}
Object.assign(ACT,{petgo2:d=>{UI.modal={type:"pets",i:+d.v};render();petCall(+d.v);},
  petmail:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.done||!m.gift)return;const g=m.gift;m.done=true;G.cash+=(g.c||0)+(g.x||0);if(g.d)G.dust=(G.dust||0)+g.d;
    for(const f of roster(G)){if(g.m)f.morale=clamp((f.morale||0)+g.m,0,100);if(g.f)f.fatigue=clamp((f.fatigue||0)-g.f,0,100);}AU.sfx("gift");setTimeout(()=>AU.petVoice&&AU.petVoice(m.pk),200);toast(pmGift(g));save();render();}});
try{window.PETX={petsWeekly,petPlayMode,pst,petXP,PX,petMailWeek};}catch(e){}
})();

function petCall(i){const p=(typeof G!=="undefined"&&G&&G.pets||[])[i];if(p&&AU.petVoice)AU.petVoice(p.k);}
