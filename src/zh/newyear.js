/* ================= v1.91.613 (Man, 30 Dec 2026, 22:51 and 23:10): "New Year gift codes on Discord, seven days, seven things — an outfit with an effect, a special present with a scene for each girl, money, stars, a card" =================
   One code a day from 1 to 7 January, posted in the Discord code room (tools/discord-promo.js); every one of them works until the 15th, so whoever joins late finds a pile waiting. Once per save.
   It comes back by itself every January: the code carries the year. The words are only lightly hidden (the repository is public); a code does nothing before its own day. */
const HN_END=15,HN_W="U1RBUiBBTkdQQU8gR0lGVCBDQVJEIENBS0UgTFVDS1kgRklSRQ==",
 HN=[null,{n:"✦ 120",ic:"sp_dust"},{n:"฿15,000",ic:"env"},{n:"特别礼物",ic:"g_giftbox"},{n:"R 卡",ic:"packet"},{n:"全馆蛋糕",ic:"g_khanom"},{n:"SR 卡",ic:"packet"},{n:"烟花服",ic:"g_shorts"}];
/* days are counted in Thailand, where the codes are posted. HN_NOW only for looking at another day on a test page */
const hnTh=()=>new Date((typeof evTest==="function"&&evTest()&&window.HN_NOW||Date.now())+7*36e5);
const hnYr=()=>{const d=hnTh();return d.getUTCFullYear()+(d.getUTCMonth()===11?1:0);};
/* 0 = the day before, 1–15 = January, -1 = not now */
const hnDay=()=>{const d=hnTh(),m=d.getUTCMonth(),n=d.getUTCDate();return m===11&&n===31?0:m===0&&n<=HN_END?n:-1;};
const hnCan=G=>!!G&&!G.casual&&!G.trial&&!G.demo&&!G.ended;
const hnOf=G=>{const y=hnYr();if(!G.hny||G.hny.y!==y)G.hny={y,g:{}};return G.hny;};
const hnGot=G=>Object.keys(hnOf(G).g).length;
const hnT=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,Object.assign({day:hnDay(),got:G?hnGot(G):0},o||{}));}catch(e){}};
/* ---------- the outfit: midnight blue with gold, small fireworks go up beside her; in the ring her blows burst like them ---------- */
Object.assign(OUTFITS,{fw:{name:"新年烟花服",h:.64,s:.78,lm:.72,sw:"#2b3f9e",fx:"f_fw",hint:"Discord 新年礼物码第7天",need:G=>!!(G.flags&&G.flags.fwOut)}});
LOOK_GROUPS[1][1].push("fw");LOOK_FEST.push("fw");FEST.fw={am:["glint","lamp"],mv:"rise",hit:["glint","lamp"],c1:"#ffd34a",c2:"#ff7ab8"};
/* the outfits won by inviting friends, on the ladder, in the tower and in the shadow-battle shop were never listed on the outfit page: anything without a group goes to the prizes */
{const L=LOOK_GROUPS.flatMap(g=>g[1]);LOOK_GROUPS[2][1].push(...Object.keys(OUTFITS).filter(k=>!L.includes(k)));}
const HN_FWC=["#ffd34a","#ff7ab8","#7fd8ff","#9bf08a","#ffffff"];
{const _o=outfitFx;window.outfitFx=outfitFx=function(x,kind,h,cx,front){if(kind!=="f_fw")return _o.apply(this,arguments);if(!front||ffCalm()||x.canvas.dataset&&x.canvas.dataset.sil)return;
 const t=performance.now(),p=Math.max(1,Math.round(h/64)),sd=Math.abs(Math.round(cx||0))%97,per=2300,sq=(X,Y,z,c)=>{x.fillStyle=c;x.fillRect(Math.round(X-z/2),Math.round(Y-z/2),z,z);};
 for(let i=0;i<2;i++){const T=t+i*per/2+sd*41,k=Math.floor(T/per),ph=(T%per)/per,sg=(i+k)%2?1:-1,X=sg*h*(.3+.08*sxR(k+i*5+sd)),Y=-h*(.66+.14*sxR(k*3+i+sd)),c=HN_FWC[(k+i*2)%HN_FWC.length];
  if(ph<.3){const q=ph/.3,y=Y*(.15+.85*q);x.globalAlpha=.95;sq(X,y,p*1.6,"#fff4c0");x.globalAlpha=.5;sq(X,y+p*3,p,"#ffb347");x.globalAlpha=.25;sq(X,y+p*6,p,"#ffb347");}
  else{const q=(ph-.3)/.7,R=h*.17*(1-Math.pow(1-q,3)),g=q*q*h*.05;x.globalAlpha=Math.max(0,1-q*q);if(q<.1)sq(X,Y,p*4,"#fff");
   for(let j=0;j<10;j++){const a=j*.6283+k;sq(X+Math.cos(a)*R,Y+Math.sin(a)*R+g,q<.6?p*1.7:p,j%2?c:"#fff6cf");if(q<.72)sq(X+Math.cos(a+.3)*R*.55,Y+Math.sin(a+.3)*R*.55+g*.6,p,c);}}}
 x.globalAlpha=1;};}
/* ---------- a code ---------- */
function hnRedeem(y,w){const i=atob(HN_W).split(" ").indexOf(w)+1,d=hnDay(),bad=(t,why)=>{AU.sfx("miss");toast(t);hnT("ny7_code",{code:i,ok:0,why});};
 if(!hnCan(G))return bad("这个兑换码只能在主拳馆使用","mode");if(!i||y>hnYr())return bad("找不到这个兑换码，请再确认一次拼写","word");
 if(d<0||y<hnYr())return bad("这个兑换码已过期","over");if(d<i)return bad(`这个码开启于 ${i}日（1月）`,"early");
 const H=hnOf(G);if(H.g[i]){hnOpen("again");return bad("这个兑换码在此存档已经用过了","used");}
 H.g[i]=1;const R={d:i};
 if(i===1)G.dust=(G.dust||0)+120;else if(i===2)G.cash+=15000;else if(i===3)H.pick=1;
 else if(i===4||i===6){const c=dailyCard(G,i===4?"R":"SR");if(c)R.c=c;else{R.dust=i===4?60:150;G.dust=(G.dust||0)+R.dust;}}
 else if(i===5)for(const f of roster(G)){f.fatigue=0;f.morale=clamp((f.morale||0)+10,0,100);add(G,f.id,"bond",2);}
 else if(i===7)(G.flags=G.flags||{}).fwOut=1;
 save();hnT("ny7_code",{code:i,ok:1});AU.sfx(i>=6?"cgopen3":"cgopen");UI.modal={type:"ny7",res:R};}
{const _r=redeemCode;window.redeemCode=redeemCode=function(raw){const m=/^HNY(\d{4})([A-Z]+)$/.exec(String(raw||"").toUpperCase().replace(/[\s-]+/g,""));if(!m||!G)return _r.apply(this,arguments);hnRedeem(+m[1],m[2]);};}
/* ---------- the window: seven boxes, a place for the code, the way to Discord ---------- */
function hnOpen(from){if(!hnCan(G))return;UI.modal={type:"ny7",auto:from==="auto"?1:0};hnT("ny7_open",{from});}
const hnGirls=()=>["kati","mali","rin","ploy","fah","prod_B","pailin","baibua","tabtim","alicia","chaba"].filter(id=>HN_SAY[id]&&G.F[id]&&(G.F[id].camp==="player"||G.F[id].met&&(G.F[id].bond||0)>0));
function hnResHTML(R){const p=x=>`<div class="hn-res" role="status">${x}</div>`,d=R.d;
 if(d===1)return p(`${PIC("sp_dust")}<b>✦ +120</b>`);if(d===2)return p(`${PIC("env")}<b>+฿15,000</b>`);
 if(R.c){const C=CARDS[R.c.id];return p(`<span class="hn-cd r${C.r}"><img src="${cardFaceSrc(C)}" alt=""></span><b>${esc(C.t)}</b><em>${C.r}${R.c.isNew?" · 新":""}</em>`);}
 if(R.dust)return p(`${PIC("sp_dust")}<b>✦ +${R.dust}</b>`);
 if(d===5)return p(`${PIC("g_khanom")}<b>全员疲劳清零</b><em>士气 +10 · 更亲近</em>`);
 if(d===7)return p(`<span class="hn-w">${roster(G).filter(f=>f.canon&&KIT_MASK[f.id]).slice(0,3).map(f=>invWear(f.id,"fw",84)).join("")}</span><button class="btn gold sm" data-act="ny7wear">全员穿上</button>`);return "";}
function ny7HTML(){const m=UI.modal||{},H=hnOf(G),d=hnDay(),n=hnGot(G),R=m.res,left=HN_END-d,
  box=i=>{const o=H.g[i],s=o?"open":i<=d?"now":"soon";return `<li class="hnb ${s}${R&&R.d===i?" just":""}${i===7?" big":""}">${i===7?`<span class="hnp">${invWear("kati","fw",72,o||i<=d?undefined:false)}</span>`:PIC(o||i===3?HN[i].ic:i%2?"g_giftbox":"g_giftbox2")}<b>${HN[i].n}</b><small>${o?"已获得":i<=d?"已开启":`${i}日（1月）`}</small></li>`;};
 const pick=H.pick?`<h3>送给谁好呢？</h3><div class="hn-g">${hnGirls().map(id=>`<button data-act="ny7give" data-id="${id}"><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(G.F[id].name)}</b></button>`).join("")}</div>`:"";
 return `<div class="wnew wn2 hny"><div class="wn2h ny" style="background-image:url(${ASSET}bg_newyear.webp)"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${d<1?"明天开始":n>=7?"集齐了！":left?`兑换码还剩 ${left} 天`:"最后一天了"}</span><h2>新年7天7份礼物</h2></div></div>
  ${R&&R.d!==3?hnResHTML(R):""}${pick||`<ol class="hn7">${[1,2,3,4,5,6,7].map(box).join("")}</ol>${n<7&&d>0?`<div class="hn-in"><input id="hncode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Discord 的兑换码" aria-label="兑换码"><button class="btn gold" data-act="ny7use">开盒子</button></div>`:""}${n<7&&!R?`<a class="hn-dc" href="${GATE.url}" target="_blank" rel="noopener" data-act="ny7dc">${d<1?"去 Discord 等第一个码 ▸":"去 Discord 领兑换码 ▸"}</a>`:""}`}</div>
  ${typeof evpFoot==="function"?evpFoot("ny7",m.auto):`<div class="mfoot"><button class="btn" data-act="closeModal">关闭</button></div>`}`;}
UPG_MODAL.ny7=ny7HTML;
/* ---------- day three: a calendar made by hand, with one day circled in red. What the day is for is up to the player; what she does with it is up to her ---------- */
const HN_SAY={
 kati:[["happy","哇，自己做的吗！…咦，圈起来的那天没有比赛呀，赛程我全都背下来了"],
  ["“你的休息日，不许训练”",["flustered","休息一整天吗？…那我要做什么呢"],"她想了很久，比制定比赛计划时还久",["happy","那我一上午都躺着看动画，然后去吃泰式烤肉火锅！经理不许溜去工作哦"]],
  ["“一起出去玩的日子”",["flustered","去玩！…我该穿什么鞋呢？我只有跑鞋"],["happy","没关系，跑着去玩也行！"]],
  "她把旁边那天也圈了起来，却不肯说是什么日子"],
 mali:[["happy","好漂亮呀！圈起来的那天，茉莉要准备几个人的饭呢"],
  ["“那天不许你进厨房”",["pout","不许!? 那谁来做饭呢"],"你指了指自己",["happy","那茉莉把第二天也圈起来吧…万一得给全馆煮粥呢"]],
  ["“去你想去的餐馆的日子”",["flustered","真的哪家都行吗？茉莉记了十四家呢"],["happy","先从最贵的那家开始吧…开玩笑的啦~ 第二贵的也行"]],
  "她又翻看了那天三次，然后用椰子小煎饼造型的磁铁把日历贴在冰箱上"],
 rin:[["happy","谢谢…不过资料不完整，这个圆圈没有注释"],
  ["“特意给你空出来的”",["flustered","空着…是说完全没有安排吗？一整天？"],"她拿起铅笔，又放下了",["happy","那我那天就用来睡懒觉。申请批准到九点"]],
  ["“一起玩桌游的日子”",["happy","玩几局？我需要知道每局的平均时间"],["flustered","…不，不用告诉我。玩到困了就好"]],
  "在那天的格子里，她用很小的字写下：“空闲（已确认）”"],
 ploy:[["happy","自己做的？线画歪了…不过还行。圈起来的那天没写对手名字，是给谁圈的"],
  ["“不用那么厉害也可以的日子”",["flustered","…就一天吗"],["happy","开玩笑的。一天就已经很难了，我试试"]],
  ["“早上一起跑步的日子”",["happy","五点哦，不是五点半"],["flustered","你要是起不来…我等你"]],
  "她小心地把日历卷好，用自己的发圈扎了起来"],
 fah:[["happy","哇，自己做的啊！这个红圈是什么日子，你生日？"],
  ["“遥控器归你一整天的日子”",["flustered","一整天!?…等等，你先签名。法可不信空口白话"],"你签了名，她从三个角度拍照留作证据",["happy","卡蒂完蛋了。法的电视剧，连播十二小时！"]],
  ["“骑车想去哪就去哪的日子”",["happy","去哪儿都行？那就骑到没油为止"],["flustered","…开玩笑的。你别忘了戴头盔就行，法会担心的…担心车"]],
  "她在圆圈上贴了张闪电贴纸，冲你挑了挑眉"],
 prod_B:[["happy","纸挺厚的，可以上水彩…圈起来的那天，我要去哪里"],
  ["“光线很美的日子，一起去拍照”",["flustered","你怎么知道那天的光线会好"],"你说是猜的",["happy","…那我留一卷胶卷"]],
  ["“你当第一名的日子”",["flustered","什么的第一"],"你回答说，那一天的第一",["happy","…我可从来没当过。你要记住这话是你说的"]],
  "她在圆圈里淡淡地涂上水彩，是一种你叫不出名字的颜色"],
 pailin:[["happy","谢谢…不过二月你多画了一格，我数过了"],
  ["“多出来的那天，送给你”",["flustered","给我…一个并不存在的日子？"],["happy","也好。那种日子，没人能找我催工作"]],
  ["“那我把它擦掉”",["pout","别"],"她把日历抽回去的速度，比出拳还快",["flustered","…我检查过了，算合格"]],
  "在多出来的那一格里，她用黑笔写道：“不许打来谈工作”"],
 baibua:[["happy","真好看！…哎呀，我拿得太用力，角折了，对不起"],
  ["“圈起来的那天，不许说对不起”",["flustered","一整天吗！对不— …唔"],"她用手捂住了自己的嘴",["happy","我试试看…要是说漏了嘴，经理可别骂我哦"]],
  ["“睡懒觉的日子”",["flustered","我从来没有过呢。我四点就起，连公鸡都懵"],["happy","要是我先醒了，就安安静静躺着等"]],
  "她把折到的角抚平，又放到枕头底下再压一晚"],
 tabtim:[["happy","哇，好漂亮！这个红圈是哪天呀，经理"],
  ["“免费吃，不限盘数的日子”",["flustered","…你再说一遍？我怕我听错了"],["happy","那我自己带锅来！"]],
  ["“一起去逛早市的日子”",["happy","走呀！我来教你砍价"],["happy","你站在旁边装可怜就行，剩下的交给我"]],
  "她笑得太大声，隔壁的公鸡都跟着叫了"],
 alicia:[["happy","Handmade！…你把纸裁歪了呢，我喜欢。这个红圈是要拍什么？需要准备服装吗"],
  ["“那天没有镜头”",["flustered","没有镜头…那我该什么时候笑呢"],"你说，想笑的时候就笑",["happy","…那就现在吧"]],
  ["“由你当导演的日子”",["happy","真的吗！那你来演一棵树吧"],["flustered","…是站在我旁边的那棵树"]],
  "她给日历拍了一张照片，却没有发出去"],
 chaba:[["happy","…自己做的？这个红圈，是什么日子"],
  ["“想说多少话都可以的日子”",["flustered","…浪费话"],["happy","不过先留着。那天查芭给你讲海的故事，很长的"]],
  ["“一起去看海的日子”",["happy","要去"],"她答得比你以往任何一次提问都快",["flustered","…查芭还可以教你打结"]],
  "她在日历一角系上一根细绳，打的是暴风雨也吹不开的结"]};
function hnScene(id){const S=HN_SAY[id],f=G.F[id],H=hnOf(G);if(!S||!H.pick)return;delete H.pick;H.to=id;const b0=(f.bond||0)+(f.bondX||0);add(G,id,"bond",16);const up=Math.round(((f.bond||0)+(f.bondX||0)-b0)*2)/2;save();
 const L=x=>typeof x==="string"?{n:"nar",t:x}:{n:id,f:x[0],l:"casual",t:x[1]},C=(x,i)=>({t:x[0],fx:()=>hnT("ny7_gift",{girl:id,pick:i}),then:x.slice(1).map(L)});UI.modal=null;AU.startMusic("date");
 playScene([{n:"nar",t:"你把亲手做的新年日历递给她，其中一天用红笔圈了起来"},L(S[0]),{choice:[C(S[1],1),C(S[2],2)]},L(S[3]),{n:"nar",t:up>0?`亲密度：${f.name} +${up}`:`${f.name}非常高兴`}],
  ()=>{AU.startMusic("hub");render();},{bg:f.camp==="player"?"gym":id==="prod_B"?"river_dawn":"cafe",look:"casual"});}
Object.assign(ACT,{ny7:d=>{hnOpen(d&&d.v||"settings");render();},
 ny7use:()=>{const el=document.getElementById("hncode"),v=el&&el.value||"";if(!v.trim()){toast("请先在输入框里填写兑换码，再点兑换");return;}redeemCode(v);render();},
 ny7dc:()=>hnT("discord_open",{from:"ny7"}),
 ny7give:d=>hnScene(d.id),
 ny7wear:()=>{let n=0;for(const x of Object.values(G.F))if(x.camp==="player"&&x.canon&&KIT_MASK[x.id]){x.outfit="fw";n++;}hnT("ny7_wear",{n});save();UI.modal=null;AU.sfx("level");render();}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="hncode"){e.preventDefault();ACT.ny7use();}});
/* in Settings, on the page for codes, while it lasts */
{const _c=codeContentHTML;codeContentHTML=function(){const h=_c.apply(this,arguments);return hnDay()<0||!hnCan(G)?h:`<div class="set"><span><b>新年7天7份礼物</b><small>已领 ${hnGot(G)}/7</small></span><button class="btn sm gold" data-act="ny7">打开</button></div>${h}`;};}
/* ---------- v1.91.614 (Man, 31 Dec 2026, 00:01: "a Happy New Year popup too, in the game and on Discord"): the camp at midnight. 1–3 January, once a year on this device; whoever is on the camp page when the clock turns sees it right then.
   A tap on the sky lets off a firework there. The line is from the one she is closest to */
const HY_SAY={kati:["happy","今年我只有一个愿望：希望大家都能像现在这样，一个不少。"],mali:["happy","新年快乐！茉莉给经理留了两块点心哦~"],rin:["happy","去年你做得比我计算的还好。今年我已经把余量算进去了。"],
 ploy:["flustered","我的生日是1月1日。……我没告诉别人，只告诉你。"],fah:["happy","新年快乐！放烟花的时候，法才没有捂耳朵。……只是站得离你近一点而已。"]};
const hyTeam=()=>["kati","mali","rin","ploy","fah"].filter(id=>G.F[id]&&G.F[id].camp==="player"),hyWho=()=>hyTeam().reduce((a,id)=>((G.F[id].bond||0)+(G.F[id].bondX||0))>((G.F[a].bond||0)+(G.F[a].bondX||0))?id:a,"kati");
const hySeen=y=>{try{if(y)localStorage.setItem("mtm_hny",String(y));return +localStorage.getItem("mtm_hny")||0;}catch(e){return Infinity;}};
const hyDue=()=>{const d=hnDay();return d>=1&&d<=3&&hnCan(G)&&hySeen()<hnYr();};
FXN.hypop=(D,t)=>{SV.o(D,t,"sine",420,.05,.01,.2,900);SV.n(D,t+.2,"lowpass",1400,.7,.22,.09);SV.n(D,t+.26,"highpass",5200,.6,.05,.4);[86,91,95].forEach((m,i)=>SV.bell(D,t+.24+i*.06,m,.025));};
function hyHTML(){const w=hyWho(),y=hnYr()+(CUR_LANG==="th"?543:0),T=hyTeam().slice(0,5),sky=`style="background-image:url(${ASSET}bg_newyear.webp)"`;return `<div class="hyb"><div class="hy-p" data-act="hytap" role="button" tabindex="0" aria-label="放烟花" ${sky}><canvas class="hy-fw" width="180" height="110"></canvas><div class="hy-h"><h2>新年快乐 ${y}</h2><i>点击夜空放烟花</i></div>
   <div class="hy-r">${T.map(id=>`<canvas width="150" height="150" data-sprite="${id}" data-mode="win" data-live="1" aria-hidden="true"></canvas>`).join("")}</div></div>
  <div class="hy-s"><img src="${faceSrc(w,HY_SAY[w][0])}" alt=""><p><b>${esc(G.F[w].name)}</b>${HY_SAY[w][1]}</p></div></div>
  <div class="hy-f"><button class="btn" data-act="hyclose" data-v="gifts">${PIC("g_giftbox")}7份礼物</button>${wrOK(G)&&!wrSeen()?`<button class="btn primary" data-act="hyclose" data-v="recap">回顾这一年 ▸</button>`:`<button class="btn primary" data-act="hyclose" data-v="ok">新年快乐！</button>`}</div>`;}
UPG_MODAL.hnyear=hyHTML;
let hyL=[],hyRaf=0,hyN=0;
const hyFire=(x,y)=>{hyL.push({x,y,t:performance.now(),c:HN_FWC[Math.floor(Math.random()*HN_FWC.length)],r:15+Math.random()*13,k:Math.random()*6});if(hyL.length>9)hyL.shift();};
/* squares only, on a small sheet that is shown large — the same grain as the pixel sprites */
function hyDraw(){const c=document.querySelector(".hy-fw");if(!c){hyRaf=0;hyL=[];return;}hyRaf=requestAnimationFrame(hyDraw);const t=performance.now(),x=c.getContext("2d"),W=c.width,H=c.height,sq=(X,Y,z,f)=>{x.fillStyle=f;x.fillRect(Math.round(X),Math.round(Y),z,z);};
 if(!hyL.length||t-hyL[hyL.length-1].t>(JUICE_RM()?1e9:900)&&hyL.length<5)hyFire(W*(.1+.8*Math.random()),H*(.12+.34*Math.random()));
 x.clearRect(0,0,W,H);hyL=hyL.filter(f=>t-f.t<1900||JUICE_RM()&&hyL.length<4);
 for(const f of hyL){const e=JUICE_RM()?900:t-f.t;if(e<380){const q=e/380,Y=H*.8+(f.y-H*.8)*(1-Math.pow(1-q,2));x.globalAlpha=1;sq(f.x,Y,2,"#fff4c0");x.globalAlpha=.5;sq(f.x,Y+4,1,"#ffb347");sq(f.x,Y+7,1,"#ffb347");continue;}
  const q=(e-380)/1500;if(q>1)continue;const R=f.r*(1-Math.pow(1-q,3)),g=q*q*9;x.globalAlpha=1-q*q;if(q<.06){sq(f.x-2,f.y-2,5,"#fff");}
  for(let i=0;i<16;i++){const a=i*.3927+f.k;sq(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R+g,q<.55?2:1,i%2?f.c:"#fff6cf");if(q<.7)sq(f.x+Math.cos(a+.2)*R*.58,f.y+Math.sin(a+.2)*R*.58+g*.6,1,f.c);}}
 x.globalAlpha=1;}
function hyOpen(from){hySeen(hnYr());hyN=0;hyL=[];UI.modal={type:"hnyear"};hnT("hny_open",{from});AU.sfx("hypop");render();}
Object.assign(ACT,{hytap:(d,e)=>{const c=document.querySelector(".hy-fw");if(!c)return;const q=c.getBoundingClientRect(),X=e&&e.clientX?(e.clientX-q.left)/q.width:Math.random(),Y=e&&e.clientY?(e.clientY-q.top)/q.height:.3;hyN++;hyFire(X*c.width,Math.min(.62,Math.max(.08,Y))*c.height);AU.sfx("hypop");if(typeof buzz==="function")buzz(8);},
 hyclose:d=>{hnT("hny_close",{how:d.v,taps:hyN});if(d.v==="gifts")hnOpen("hny");else UI.modal=null;if(d.v==="recap"){wrOpen("hny");return;}render();}});
{const _r=render;render=function(){const r=_r.apply(this,arguments);if(!hyRaf&&UI.modal&&UI.modal.type==="hnyear")hyRaf=requestAnimationFrame(hyDraw);return r;};}
/* the night camp is fetched first, so the sky is there when the window opens */
let hyBg=null;
setInterval(()=>{try{if(document.visibilityState==="visible"&&typeof G!=="undefined"&&G&&hyDue()&&popQuiet()&&document.querySelector(".camp-wrap")){if(!hyBg){hyBg=new Image();hyBg.src=ASSET+"bg_newyear.webp";hyBg.t0=Date.now();return;}if(!hyBg.complete&&Date.now()-hyBg.t0<8000)return;evpDone=1;hyOpen("auto");}}catch(e){}},1500);
