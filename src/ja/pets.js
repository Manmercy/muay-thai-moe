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
 cat:{pas:p=>`全員の士気 +1${p.lv>=5?"~2":""} （毎週ランダム）`,tal:["猫好きの練習生：教室の収入 +3%","猫好きの練習生：教室の収入 +5%","ジムの看板猫：教室の収入 +8%"],
  modes:[["お腹をかく",15,10,0],["レーザーポインター追いかけっこ",5,20,0],["猫のおやつをあげる",25,6,60]],bg:"bg_camp_day.webp"},
 dog:{pas:p=>`全員の疲労 −1${p.lv>=5?"~2":""} （毎週ランダム）`,tal:["番犬：ジムの経費 −3%","番犬：ジムの経費 −5%","伝説の番犬：経費 −8%"],
  modes:[["ボールを投げて取ってこさせる",15,10,0],["ジムのまわりを一緒に走る",5,20,0],["お風呂に入れる",25,6,40]],bg:"bg_farm.webp"},
 rooster:{pas:p=>`朝の目覚まし：練習効果 +${p.lv>=5?4:2}%（毎週ランダム）`,tal:["闘士の心：今週試合のある選手の士気 +3","闘士の心：士気 +5","チャンピオン闘鶏：士気 +8"],
  modes:[["鳴いて見せてもらう",15,10,0],["近所の人に見せびらかして歩く",5,20,0],["お米をまく",25,6,30]],bg:"bg_rooster.webp"},
 turtle:{pas:p=>`全員の士気 +1${p.lv>=5?"~2":""} （毎週ランダム）`,tal:["落ち着き：ケガした選手が早く治ることがある","落ち着き：早く治ることが前より多くなる","聖なるカメ：傷の治りがとても早い"],
  modes:[["甲羅をなでる",15,10,0],["ゆっくり散歩",5,20,0],["空芯菜をあげる",25,6,20]],bg:"bg_camp_day.webp"},
 otter:{pas:p=>`全員の疲労 −1（毎週ランダム）`,tal:["バズ動画：名声がちょっと上がる","バズ動画：名声が上がることが多くなる","TikTokスターのカワウソ：毎週名声アップ"],
  modes:[["一緒に水遊び",15,10,0],["泳ぎの練習",5,20,0],["小魚をあげる",25,6,50]],bg:"bg_river.webp"}}; /* v1.91.151 (Man): the otter swims IN the river — bg_river is mirrored so the water is on the right; the fighter stands on the pier, not on the water */
const PLINE={
 cat:[["仰向けになってお腹をかいてもらい、ジムじゅうに聞こえるほどゴロゴロ","赤い点に飛びかかって、サンドバッグに激突","猫のおやつを一袋たいらげて、もっとちょうだいと見つめる"],"クルー・デーンの練習バッグの上へ行って寝てしまう。誰のことも気にしない","柵を飛び越えて田んぼへネズミを追いかけに行った！"],
 dog:[["ボールを取ってきて足元に置く。しっぽはプロペラみたい","先頭に立ってジムを何周も走り、選手たちがへとへとに","体をブルブルさせて全員に水をかけ、広場じゅうびしょびしょ"],"リングの前で伏せて長いため息。今日は遊びたくないらしい","田んぼの水牛を見つけて、吠えながら追いかけて帰ってこない！"],
 rooster:[["3回高らかに鳴いて、近所の人が拍手","胸を張って村をひと回り、行列の先頭を歩く","チャンピオン闘鶏らしく、優雅にお米をついばむ"],"片足で立って目を閉じる。世の中なんて気にしない","柵を飛び越えて、田んぼのお隣のニワトリを口説きに行った！"],
 turtle:[["首を伸ばしてゆっくりなでさせてくれる。みんなの心が落ち着く","あまりにゆっくり歩くのでみんな立ち止まって待ち、ジムじゅうで笑う","空芯菜を1枚ずつ食べる。遅いけど着実"],"首を甲羅に引っこめて、たたいても出てこない","田んぼの方へゆっくり歩いて行った… 歩き出したところは誰も見ていない"],
 otter:[["ぐるぐる泳いで、あなたの顔に水をかける","アスリートみたいなターンを潜って披露","両手で小魚を受け取る。かわいすぎてみんな動画を撮る"],"仰向けでぷかぷか浮いているだけ。遊ぶ気はないらしい","魚の群れを追って、運河のずっと遠くまで泳いでいった！"]};
const BACK=[["帰ってきた。全身どろだらけで、20バーツ札をくわえている",20],["お隣の子犬を連れて遊びに帰ってきた",0],["朝になって帰ってきた。息は荒いけど、うれしそう",0],["頭にわらをつけて帰ってきた。田んぼのそばの農家さんがネズミを追い払ってくれたお礼に、お米を一袋くれた",300],["村の子どもたちに抱っこされて、ジムの前まで送ってもらった",0]];

/* ---------- weekly: joy, passive EXP, the rolled passives ---------- */
function petsWeekly(G){const P=pv(G);if(!P.length)return;const R=roster(G),rng=mulberry32((G.seed^0x9e7)+gameWeek(G)*31),log=[];G.petLast={};
  for(const p0 of P){const p=pst(G,p0),D=PX[p.k];if(!D)continue;
    if(p.away!=null&&gameWeek(G)>=p.away){const b=BACK[Math.floor(rng()*BACK.length)];p.away=null;p.joy=Math.min(100,p.joy+10);if(b[1])G.cash+=b[1];log.push(`🐾 ${p.name}${b[0]}${b[1]?` （+฿${b[1]})`:""}`);continue;}
    if(away(G,p))continue;
    if(p.wk!==gameWeek(G))p.joy=Math.max(0,p.joy-5);                 /* no play this week */
    if(p.joy>=60)petXP(p,5);
    const lowJoy=p.joy<30,ok=rng()<.5+p.joy/200;if(!ok){G.petLast[p.k]="—";continue;}    /* the weekly roll, like training */
    const big=p.lv>=5&&rng()<.5,amt=(big?2:1)*(lowJoy?.5:1);let got="";
    if(p.k==="cat"||p.k==="turtle"){R.forEach(f=>f.morale=clamp(f.morale+amt,0,100));got=`士気 +${amt}`;}
    if(p.k==="dog"||p.k==="otter"){const a=p.k==="otter"?1*(lowJoy?.5:1):amt;R.forEach(f=>f.fatigue=clamp(f.fatigue-a,0,100));got=`疲労 −${a}`;}
    if(p.k==="rooster")got="朝の目覚まし";
    const t=tier(p);if(t){const tm=[0,1,1.7,2.7][t]*(lowJoy?.5:1);
      if(p.k==="cat"&&rng()<.6){const c=Math.round(classIncome(G)*.03*tm);if(c>0){G.cash+=c;got+=` · 教室 +฿${c}`;}}
      if(p.k==="dog"&&rng()<.6){const c=Math.round(upkeep(G)*.03*tm);if(c>0){G.cash+=c;got+=` · 節約 ฿${c}`;}}
      if(p.k==="rooster"){const add=[0,3,5,8][t]*(lowJoy?.5:1);const B=(G.bookings||[]).filter(b=>b.week===G.week+1||b.week===G.week).map(b=>G.F[b.a]).filter(f=>f&&f.camp==="player");B.forEach(f=>f.morale=clamp(f.morale+add,0,100));if(B.length)got+=` · 闘士の心 +${add}`;}
      if(p.k==="turtle"){const ch=[0,.25,.4,.6][t];R.forEach(f=>{if(f.injury>0&&rng()<ch){f.injury--;got+=` · ${f.name}の回復が早まった`;}});}
      if(p.k==="otter"&&rng()<[0,.3,.5,.9][t]){G.rep+=.03*(lowJoy?.5:1);got+=" · バズ動画 名声 +0.03";}}
    G.petLast[p.k]=got;}
  if(log.length){G.log=G.log||[];log.forEach(l=>G.log.push(l));}}
{const _w=xlWeekly;xlWeekly=function(G){_w(G);try{petsWeekly(G);}catch(e){console.error("pets",e);}};}
/* the rooster's dawn crow makes training a touch better (rolled each week) */
{const _t=trainWeek;trainWeek=function(G,f,rng){const r=_t(G,f,rng);try{const p=pv(G).find(x=>x.k==="rooster");if(p&&f.camp==="player"&&!away(G,p)&&f.gains&&G.petLast&&G.petLast.rooster&&G.petLast.rooster!=="—"){
  const pc=(p.lv>=5?.04:.02)*(p.joy<30?.5:1);for(const x of Object.keys(f.gains)){const d=f.gains[x];if(d>0){const add=d*pc;f.a[x]=Math.min(stCap(f),f.a[x]+add);f.gains[x]=d+add;}}}}catch(e){}return r;};}
/* the old one-tap play keeps its effect; it now also gives EXP, joy and moods */
function petPlayMode(G,i,mi){const p=pst(G,pv(G)[i]);if(!p||p.wk===gameWeek(G)||away(G,p))return null;const D=PX[p.k],M=D.modes[mi]||D.modes[0];
  if(M[3]&&G.cash<M[3])return {err:"お金が足りない"};if(M[3])G.cash-=M[3];
  const r=Math.random(),runP=["cat","dog","rooster","otter","turtle"].includes(p.k)?(p.joy<40?.08:.04):0,noP=p.joy<40?.18:.08;
  if(r<runP){p.wk=gameWeek(G);p.away=gameWeek(G)+1;p.joy=Math.max(0,p.joy-5);return {p,res:"run",line:PLINE[p.k][2]};}
  if(r<runP+noP){p.wk=gameWeek(G);petXP(p,3);return {p,res:"no",line:PLINE[p.k][1]};}
  petPlay(G,i);p.joy=Math.min(100,p.joy-10+M[1]);const up=petXP(p,M[2]);return {p,res:"ok",line:PLINE[p.k][0][mi]||PLINE[p.k][0][0],M,up};}

/* ---------- UI: one button on home, a pet window, the vignette ---------- */
petsRowHTML=function(){const P=pv(G);if(!P.length)return "";const n=P.filter(p=>p.wk!==gameWeek(G)&&!away(G,p)).length;
  return `<button class="campact petbtn" data-act="petsopen"><span class="peticons">${P.slice(0,5).map(p=>petThumb(p.k)).join("")}</span><span><small>🐾 ジムのペット ${P.length} 匹</small><b>${n?`あと遊べるのは ${n} 匹`:"今週は全員と遊んだ ✓"}</b></span></button>`;};
const bar=(v,m,c)=>`<i class="pbar"><b style="width:${Math.round(100*Math.min(1,v/m))}%;background:${c}"></b></i>`;
const joyC=p=>p.joy<30?"#e8434f":p.joy<60?"#f0a33a":"#5cc46a";
/* v1.91.587 (Man, 29 Dec: "there should be a way to rename a pet"): there was one, folded away under "abilities and level". It sits next to the name now, and saving comes back here */
/* v1.91.517 (Man): the pet window is a small popup. List: every pet at once, one line each — level, joy, one button.
   Then that pet's own popup: a wide gold "surprise me", the three games under it, and the rest folded. The keeper is hired in Camp › Staff. */
XMODAL.pets=m=>{const P=pv(G);if(m.i!=null&&P[m.i]){const p=pst(G,P[m.i]),D=PX[p.k],done=p.wk===gameWeek(G),aw=away(G,p),tn=[3,6,10];
    return {foot:false,body:`<div class="petdet"><div class="pdh">${petThumb(p.k,"big")}<div><h2>${esc(p.name)} <small>Lv.${p.lv}</small></h2><button class="btn sm petrn" data-act="petren" data-v="${m.i}">名前を変える</button><div class="pcj"><small>ごきげん</small>${bar(p.joy,100,joyC(p))}</div></div></div>
     ${aw?`<p class="pwarn">🏃 田んぼへ逃走中、来週戻る</p>`:done?`<p class="pkdone">${p.kw===gameWeek(G)?`${KEEPER_NAME}が遊んでくれた ✓`:"今週は遊んだ ✓"}</p>`:`<button class="btn gold prand" data-act="petgo" data-v="${m.i}:r">おまかせで遊ぶ</button>
     <div class="pmodes">${D.modes.map((M,j)=>`<button class="btn" data-act="petgo" data-v="${m.i}:${j}"><b>${esc(M[0])}</b><small>${M[3]?`<i>฿${M[3]}</i> · `:""}ごきげん +${M[1]} · EXP +${M[2]}</small></button>`).join("")}</div>`}
     <details class="pmore"><summary>能力とレベル</summary><div class="pstat"><span>EXP</span>${bar(p.lv>=PMAX?1:p.xp,p.lv>=PMAX?1:needXP(p.lv),"#ffd34a")}<em>${p.lv>=PMAX?"MAX":`${p.xp}/${needXP(p.lv)}`}</em></div>
     <ul class="ptal"><li><b>毎週</b> ${esc(D.pas(p))}</li>${p.joy<30?`<li>ごきげん斜め · 効果は半分</li>`:""}${D.tal.map((t,j)=>`<li class="${p.lv>=tn[j]?"on":"off"}"><b>Lv.${tn[j]}</b> ${esc(t)}${p.lv>=tn[j]?"":" 🔒"}</li>`).join("")}${G.petLast&&G.petLast[p.k]?`<li>先週：${G.petLast[p.k]==="—"?"今日はあまり手伝う気分じゃない 😴":esc(G.petLast[p.k])}</li>`:""}</ul></details>
     <button class="btn sm ghost pback" data-act="petsopen">◂ ペット一覧</button></div>`};}
  return {foot:false,body:`<h2>🐾 ジムのペット</h2><p class="meta plead">1匹につき週1回 · ごきげんなほどジムを助ける</p>
   <div class="petlist">${P.map((p0,i)=>{const p=pst(G,p0),aw=away(G,p),done=p.wk===gameWeek(G);return `<div class="petln${aw||done?" done":""}">${petThumb(p.k)}<div class="pln"><b>${esc(p.name)} <small>Lv.${p.lv}</small></b><span class="pcj"><small>ごきげん</small>${bar(p.joy,100,joyC(p))}</span></div><button class="btn sm ${aw||done?"ghost":"gold"}" data-act="petdet" data-v="${i}" aria-label="${esc(p.name)}">${aw?"外出中":done?"✓ 済み":"遊ぶ"}</button></div>`;}).join("")}</div>`};};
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
    const note=r.res==="ok"?`${p.name}${r.line} · ${PETS[p.k].eff} · 幸せ度 ${p.joy} · EXP +${r.M[2]}${r.up?` · 🎉 レベルアップ！Lv.${p.lv}`:""}`
      :r.res==="no"?`${p.name}${r.line} · 今日は遊ぶ気分じゃない（経験値 +3）— 来週また試そう`:`${p.name}${r.line} · 来週帰ってくる。それまではジムを助けない`;
    UI.modal={type:"campres",k:"pet_"+p.k+(r.res==="ok"?"":"_"+r.res),title:r.res==="ok"?`${r.M[0]}と${p.name}`:r.res==="no"?`${p.name}は遊びたくないみたい`:`${p.name}は遊びに逃げた！`,cap:r.res==="ok"?`${r.M[0]} · ${p.name}`:r.res==="no"?`${p.name}は知らんぷり`:`${p.name}は田んぼへ走っていった！`,note,back:"petsopen"};save();render();}});

/* ---------- หมัดเหล็ก: Fah's grey cat from Phayak Thong follows her when she joins the camp (v1.91.144, Man) ---------- */
PETS.mudlek={name:"白い靴下の銀色の猫",food:120,eff:"全員の士気 +1 · ファーの士気 +3"};PET_NAMES.mudlek=["テッケン"];
PX.mudlek={pas:p=>`全員の士気 +1${p.lv>=5?"~2":""} （毎週ランダム）`,tal:["ファーの見守り猫：ファーの練習効果 +3%","ファーの見守り猫：ファーの練習効果 +5%","本物のテッケン：ファーの練習効果 +8%"],
  modes:[["猫ボクシング",5,20,0],["頭をなでる",15,10,0],["ツナ缶をあげる",25,6,60]],bg:"bg_camp_day.webp"};
PLINE.mudlek=[["前足2本でガードを構えて、あなたの手をパシパシ連打。練習中のファーみたい","頭をあなたの手に押しつけて、縄張りの主らしいかすれ声で鳴く","ツナ缶をたいらげて、ファーのグローブの上へ寝に行く"],"背中を向けて座り、一人で練習するファーを見ている。あなたには知らんぷり","柵を飛び越えて黄金虎のジムの方へ… 古巣を訪ねに行ったのかも"];
CFX.pet_mudlek={bg:"bg_camp_day.webp",cap:"",row:"idle",fx:"hearts"};CFX.pet_mudlek_no={bg:"bg_camp_day.webp",cap:"",row:"idle",fx:"z"};CFX.pet_mudlek_run={bg:"bg_farm.webp",cap:"",row:"idle",fx:"sparks"};
{const _w=petsWeekly;petsWeekly=function(G){_w(G);const p=pv(G).find(x=>x.k==="mudlek");if(!p||away(G,p)||!G.petLast||G.petLast.mudlek!=="")return;
  const R=roster(G),amt=(p.lv>=5&&Math.random()<.5?2:1)*(p.joy<30?.5:1);R.forEach(f=>f.morale=clamp(f.morale+amt,0,100));const fah=G.F.fah;if(fah&&fah.camp==="player")fah.morale=clamp(fah.morale+3,0,100);G.petLast.mudlek=`士気 +${amt} · ファー +3`;};}
{const _t=trainWeek;trainWeek=function(G,f,rng){const r=_t(G,f,rng);try{if(f.id==="fah"&&f.camp==="player"&&f.gains){const p=pv(G).find(x=>x.k==="mudlek");if(p&&!away(G,p)&&tier(p)){
  const pc=[0,.03,.05,.08][tier(p)]*(p.joy<30?.5:1);for(const x of Object.keys(f.gains)){const d=f.gains[x];if(d>0){const add=d*pc;f.a[x]=Math.min(stCap(f),f.a[x]+add);f.gains[x]=d+add;}}}}}catch(e){}return r;};}
EVENTS.push({id:"pet_mudlek",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"fah")&&!hasPet(G,"mudlek"),steps:[
  {n:"nar",t:"ファーは黄金虎のジムに最後の荷物を取りに行った。帰りはスーツケース1つと、布ですっぽり覆った籐のかごを1つ引きずってきた"},
  {n:"nar",t:"籐のかごが勝手に動いて、かすれた声で「ニャア」と鳴いた"},
  {n:"fah",f:"flustered",l:"casual",t:"…そんな目で見ないでよ！テッケンはもう黄金虎のじゃない。ファーが移ったんだから、この子も一緒に移るの。以上"},
  {n:"nar",t:"ファーが布をめくると、ファーの髪とそっくりな銀色の毛の猫が飛び出した。4本の足は靴下をはいたように白く、片耳が少し欠けている。黄色い目でみんなを見回す。まるで対戦相手を値踏みしているみたいに"},
  {n:"coach",t:"飼い主とおんなじ色… うちのジム、動物園になっちゃいましたね、マネージャー"},
  {inject:G=>hasPet(G,"cat")?[{n:"nar",t:`テッケンはまっすぐサンドバッグへ向かった。そこには${petIntro(G,"cat")}が寝ていた。2匹の猫が丸10秒にらみ合う…`},{n:"nar",t:`${petName(G,"cat")}は反対側へずれて、サンドバッグを半分ずつ分け合った`},{n:"fah",f:"happy",l:"casual",t:"見た！？テッケン、1ラウンド目で勝った"}]:[{n:"fah",f:"happy",l:"casual",t:"真ん中のサンドバッグを選んだね。あれはこの子の寝床だから。誰も取らないでよ"}]},
  {n:"fah",f:"pout",l:"casual",t:G=>`${CALL(G,"fah")} …この子の面倒みてあげてね。ツナが好きで、口数の少ない人が好きなの`},
  {inject:G=>{adoptPet(G,"mudlek","テッケン","fah");return [{n:"nar",t:"🐾 テッケンがジムに加わった — ホームのペットボタンから見られる"}];}}]});
/* ---------- v1.91.582 (Man, 29 Dec: "a pig or a dog runs in front of the car, you pay the vet, but you can keep it"): the two that can come home from a trip (rgev.js) ---------- */
PETS.stray={name:"道ばたの黒犬",food:150,eff:"全員の疲労 −1"};PET_NAMES.stray=["ブレーキ","オーリアン","赤信号"];
PETS.piglet={name:"トラックから落ちた子ブタ",food:180,eff:"全員の士気 +1"};PET_NAMES.piglet=["チャーシュー","シュウマイ","ぽっちゃり"];
PX.stray={pas:p=>`全員の疲労 −1${p.lv>=5?"~2":""} （毎週ランダム）`,tal:["柵の見張り：ジムの経費 −2%","柵の見張り：ジムの経費 −3%","ジムの警備員：ジムの経費 −5%"],
  modes:[["追いかけっこ",5,20,0],["耳のうしろをかく",15,10,0],["鶏ガラをあげる",25,6,40]],bg:"bg_farm.webp"};
PX.piglet={pas:p=>`全員の士気 +1${p.lv>=5?"~2":""} （毎週ランダム）`,tal:["残飯ゼロ：ジムの経費 −2%","残飯ゼロ：ジムの経費 −3%","歩くゴミ箱：ジムの経費 −5%"],
  modes:[["泥んこ風呂",15,10,0],["リングの周りで競走",5,20,0],["スイカをあげる",25,6,40]],bg:"bg_farm.webp"};
PLINE.stray=[["ジムを三周して、足もとでハアハア","ツボをかくと、後ろ足が連続キック","鶏ガラをジムの車の下に隠して、知らん顔"],"車のドアの前で寝そべり、次の旅を待っている","氷屋のトラックを路地の端まで追いかけた！"];
PLINE.piglet=[["泥んこで、見えるのはピンクの鼻だけ","思ったより速い。選手が二人負けた","スイカ半玉をぺろり。みんなの皮までねだる"],"タオルの山にもぐって出てこない","隣の家のポップコーンのにおい。もう走っていった！"];
for(const k of ["stray","piglet"]){CFX["pet_"+k]={bg:PX[k].bg,cap:"",row:"idle",fx:"hearts"};CFX["pet_"+k+"_no"]={bg:PX[k].bg,cap:"",row:"idle",fx:"z"};CFX["pet_"+k+"_run"]={bg:"bg_farm.webp",cap:"",row:"idle",fx:"sparks"};}
{const _w=petsWeekly;petsWeekly=function(G){_w(G);for(const p of pv(G)){if((p.k!=="stray"&&p.k!=="piglet")||away(G,p)||!G.petLast||G.petLast[p.k]!=="")continue;
  const pig=p.k==="piglet",amt=(p.lv>=5&&Math.random()<.5?2:1)*(p.joy<30?.5:1);let got=pig?`士気 +${amt}`:`疲労 −${amt}`;roster(G).forEach(f=>{if(pig)f.morale=clamp((f.morale||0)+amt,0,100);else f.fatigue=clamp((f.fatigue||0)-amt,0,100);});
  const t=tier(p);if(t&&Math.random()<.6){const c=Math.round(upkeep(G)*[0,.02,.03,.05][t]*(p.joy<30?.5:1));if(c>0){G.cash+=c;got+=` · 節約 ฿${c}`;}}G.petLast[p.k]=got;}};}
/* v1.91.474 (Man: "hire someone to look after the pets — they play with them automatically; higher level costs more and covers more pets; once they've played, you can't play again: 'the keeper already took her out'")
   พี่ปุ๊ก, the pet keeper. Each week (once) she plays with the pets the manager hasn't, the gloomiest first, using each pet's free game. */
const KEEPER=[null,{n:2,wage:500,cost:2500},{n:4,wage:1200,cost:6000},{n:99,wage:2200,cost:12000}],KEEPER_NAME="プックさん";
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
function keeperHTML(){const K=kOf(G),L=K?KEEPER[K.lv]:null,nx=KEEPER[(K?K.lv:0)+1];const cover=n=>n>=99?"全員":`${n} 匹`;
  return `<div class="pkeep"><span class="pk-ic" aria-hidden="true">👩</span><div class="pk-t">${K?`<b>${KEEPER_NAME} · ペットシッター Lv.${K.lv}</b><small>毎週ペットと遊んでくれる ${cover(L.n)} · 給料 ฿${L.wage.toLocaleString()}/週${K.last&&K.last.length&&K.wk===gameWeek(G)?` · 今週は${K.last.map(esc).join(", ")}と遊んだ`:""}</small>`
    :`<b>ペットシッターを雇う</b><small>${KEEPER_NAME}が毎週ペットと遊んでくれる ${cover(KEEPER[1].n)} · 給料 ฿${KEEPER[1].wage.toLocaleString()}/週</small>`}</div>
   <div class="pk-b">${nx?`<button class="btn sm gold" data-act="keephire">${K?`アップ → Lv.${K.lv+1}`:"雇う"} ฿${nx.cost.toLocaleString()}<small>${K?`世話：${cover(nx.n)} · ฿${nx.wage.toLocaleString()}/週`:""}</small></button>`:""}${K?`<button class="btn sm ghost" data-act="keepfire">解雇</button>`:""}</div></div>`;}
Object.assign(ACT,{
  keephire:()=>{const K=kOf(G),lv=(K?K.lv:0)+1,L=KEEPER[lv];if(!L)return;if(G.cash<L.cost){toast("お金が足りない");return;}G.cash-=L.cost;
    if(K){K.lv=lv;}else G.petKeeper={lv,wk:gameWeek(G),paid:0,last:[]};  /* the hiring fee covers this week's wage */
    const got=keeperPlay(G);AU.sfx&&AU.sfx("gift");
    toast(`${K?`${KEEPER_NAME}アップ → Lv.${lv}に読み込みました`:`雇う${KEEPER_NAME}`}${got.length?` · ${got.join(", ")}とすぐ遊んだ`:""}`);got.length&&AU.petVoice&&AU.petVoice((pv(G).find(p=>p.name===got[0])||{}).k);save();render();},
  keepfire:()=>{if(!kOf(G))return;G.petKeeper=null;toast(`${KEEPER_NAME}は家に帰った`);save();render();}});
window.keeperHTML=keeperHTML; /* v1.91.491: the camp's staff tab shows the keeper too */
{const orow=petsRowHTML;petsRowHTML=function(){try{if(typeof G!=="undefined"&&G)keeperWeek(G);}catch(e){}return orow.apply(this,arguments);};}
/* ================= v1.91.587 (Man, 29 Dec: "a pet that isn't happy makes trouble, right? and a happy one could bring a light bonus, by letter") =================
   Happy pets (joy 80+) write to the manager every 6–8 weeks: one letter for all of them, something small inside. A pet left under 30 two weeks running does a small mischief (a few hundred baht,
   never when the camp is short, one at a time, a month apart) and the letter's button goes straight to playing with it. */
const PMAIL={
 dog:{h:[["ワン！市場で拾ったお財布をテーウおばさんに返したら、ごほうびをくれた。ちょっとソーセージを買ったけど、残りはマネージャーに。",{c:500}],["ワン！ゆうべはみんなの靴を見張ってた。だからぐっすり眠れたでしょ。お礼はいいよ、肉団子で。",{f:3}]],b:["が練習場の真ん中に穴を掘って、ワシがちょうど踏み抜いた。土代はこれだけ。ワシの足首はタダでいい。",300]},
 cat:{h:[["ニャー。棚の下でキラキラを見つけた。もう飽きたからあげる。枕の上のヤモリは、本気の贈り物。",{d:5}],["ニャー。今日はお腹をなでるのを一人三秒まで許す。四秒目の安全は保証しない。",{m:3}]],b:["がサンドバッグを引っかいて、中綿が雪みたいに舞った。子どもたちは大喜び。ワシは縫いに出した。",400]},
 rooster:{h:[["コケッ！一週間、市場を起こしてあげた。店のみんながお金を集めてくれた。鳴くのをやめる代金だって。",{c:400}],["コケッ！今日はいちばん高い声が出た。みんな立ち上がって拍手してくれた。まだ目を閉じてる人もいたけど。",{m:3}]],b:["が一時、二時、三時半に鳴いた。近所の人が投げた靴がうちの窓に当たり、ガラスを交換だ。靴は片方もらっておいた。",400]},
 turtle:{h:[["…池でキラキラを見つけた。先月、届けようと歩き出した。いま着いた。",{d:5}],["…みんなにゆっくりした呼吸を教えた。三人寝た。成功とみなす。",{f:3}]],b:["が一晩中トイレの入口で寝ていた。誰かがつまずいて洗面台が割れ、買い直しだ。亀は無傷。",300]},
 otter:{h:[["キュッ！もぐったら小銭の入った缶を見つけた。きれいに洗っておいたよ。きれいな石が一つあったけど、それはもらうね。",{c:500}],["キュッ！今日は石を抱いてぷかぷか浮くショーをしたよ。桟橋は満員。みんな笑顔で帰った。",{m:3}]],b:["が一晩中蛇口で遊んだ。練習場がプールになって、今朝水道代の請求が来た。",400]},
 mudlek:{h:[["ニャウ。この通りの猫みんなから用心棒代をもらった。キラキラが一袋。少し分けてやる。残りはファーの。",{d:5}],["ニャウ。一週間ファーの練習を見てた。合格。ほかのやつらも、まあまあ。",{m:3}]],b:["が隣の猫に勝負を挑んで圧勝した。ただし、よその植木鉢が三つ割れた。",300]},
 stray:{h:[["ワフッ！配達の車を追いかけたら箱が落ちたから、取りに戻るまで見張ってた。お礼をもらったよ。",{c:400}],["ワフッ！今日はみんなの足の上で十分ずつ寝てあげた。あったかいでしょ？",{f:3}]],b:["がみんなのランニングシューズを隠した。見つかったのは左足だけ。全員分買い直しだ。",500]},
 piglet:{h:[["ブヒッ！台所の裏を掘ったらブタの貯金箱が出てきた。親戚かと思ってびっくりした。中にお金も入ってたよ。",{c:300}],["ブヒッ！選手とかけっこして勝ったよ。賞品はスイカ。みんなに一口ずつあげる。",{m:3}]],b:["が今月のレシートを全部食べた。ワシが店を一軒ずつ回って、出し直してもらったぞ。",200]}};
const PM_HAPPY=80,PM_SAD=30,pmPick=L=>L[Math.floor(Math.random()*L.length)];
function petMailWeek(G){if(!G||G.casual||typeof addMail!=="function")return;const w=gameWeek(G),M=G.petM=G.petM||{n:w+2,bad:-9},P=pv(G).filter(p=>PMAIL[p.k]&&!away(G,p));
  for(const p of P)p.sad=(p.joy??60)<PM_SAD?(p.sad||0)+1:0;
  const S=P.filter(p=>p.sad>=2);
  if(S.length&&w-M.bad>=4&&G.cash>=3000){const p=pmPick(S),[t,c]=PMAIL[p.k].b;M.bad=w;p.sad=0;G.cash-=c;
    addMail(G,{kind:"camp",ev:"pet",bad:1,pk:p.k,pn:p.name,cost:c,from:"クルー・デーン",title:`${p.name}がやらかした`,body:`${p.name}${t}`});return;}
  if(w<M.n)return;const H=P.filter(p=>p.joy>=PM_HAPPY);if(!H.length)return;
  const p=pmPick(H),L=PMAIL[p.k].h.map((x,i)=>i).filter(i=>p.k+i!==M.last),i=pmPick(L),[t,g]=PMAIL[p.k].h[i],O=H.filter(x=>x!==p).slice(0,3).map(x=>x.name);M.last=p.k+i;M.n=w+6+Math.floor(Math.random()*3);
  addMail(G,{kind:"camp",ev:"pet",pk:p.k,pn:p.name,gift:{...g,x:O.length*100},pals:O,from:p.name,title:`足あとつきの手紙：${p.name}`,body:t});}
{const _w=petsWeekly;petsWeekly=function(G){_w(G);try{petMailWeek(G);}catch(e){console.error("pet mail",e);}};}
const pmGift=g=>[g.c?`+${fmt(g.c)}`:"",g.d?`スターダスト ✦${g.d}`:"",g.m?`全員の士気 +${g.m}`:"",g.f?`全員の疲労 −${g.f}`:"",g.x?`仲間からも +${fmt(g.x)}`:""].filter(Boolean).join(" · ");
{const _a=campMailAct;campMailAct=function(m){if(!m||m.ev!=="pet")return _a.apply(this,arguments);const i=pv(G).findIndex(p=>p.k===m.pk),p=pv(G)[i];
  if(m.bad){m.done=true;return `<div class="ptm">${petThumb(m.pk,"big")}<p class="lamt pay">−${fmt(m.cost)}</p></div>${p?`<button class="btn primary" data-act="petgo2" data-v="${i}">遊んであげる：${esc(p.name)}</button>`:""}`;}
  return `<div class="ptm">${petThumb(m.pk,"big")}<p><small>リンの翻訳つき</small>${m.done?"受け取り済み":pmGift(m.gift)}</p></div>${m.done?"":`<button class="btn primary" data-act="petmail" data-v="${m.id}">受け取る</button>`}`;};}
Object.assign(ACT,{petgo2:d=>{UI.modal={type:"pets",i:+d.v};render();petCall(+d.v);},
  petmail:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.done||!m.gift)return;const g=m.gift;m.done=true;G.cash+=(g.c||0)+(g.x||0);if(g.d)G.dust=(G.dust||0)+g.d;
    for(const f of roster(G)){if(g.m)f.morale=clamp((f.morale||0)+g.m,0,100);if(g.f)f.fatigue=clamp((f.fatigue||0)-g.f,0,100);}AU.sfx("gift");setTimeout(()=>AU.petVoice&&AU.petVoice(m.pk),200);toast(pmGift(g));save();render();}});
try{window.PETX={petsWeekly,petPlayMode,pst,petXP,PX,petMailWeek};}catch(e){}
})();

function petCall(i){const p=(typeof G!=="undefined"&&G&&G.pets||[])[i];if(p&&AU.petVoice)AU.petVoice(p.k);}
