/* ================= v1.91.593 (Man, 30 Dec 2026): Children's Day, Chinese New Year and Valentine — built, and hidden =================
   "build the three of them now but keep them hidden; judge how long each should run and what it gives; a fun, new story, old ways of playing mixed with new ones"
   This file is the door: the dates, the letter, the switch and the loader. Everything a player only needs once an event is open (scenes, games, music, pictures) sits in fest.js,
   a file of its own like region.js, so nobody downloads it before. Before its first day nothing of an event shows: no letter, no card in the album, no line in Settings.
   30 Dec, Man: "let them open by themselves on their dates" — FEV_LIVE.<k>=1 means exactly that; 0 shuts one for good. To look at one before its day: …/#festdev (stays on in this browser), or …/#fest=kid | cny | val to walk straight into one. */
const FEV_LIVE={kid:1,cny:1,val:1};
/* Every event runs ten real days with two weekends in them, and comes back by itself every year.
   Children's Day = the second Saturday of January (from the Friday before). Chinese New Year follows the moon: big day from the table, eight days before it to the day after. Valentine = 12–21 February.
   Why ten days: of the players of the last ten days nine in ten came on a single day (PostHog, 30 Dec), so the first outfit is won on the first visit and whoever comes late can catch up on every day missed (fevCap). */
const FEV_MOON={2027:"02-06",2028:"01-26",2029:"02-13",2030:"02-03",2031:"01-23",2032:"02-11",2033:"01-31",2034:"02-19",2035:"02-08"};
const FEV={
 kid:{n:"儿童节",t:"全馆变成七岁的那天",img:"bg_kidday.webp",ic:"🎈",per:6,from:"寺庙前的青木瓜沙拉店，阿黛姨",say:"今年咱们拳馆向全乡的孩子开放，阿姨做了两大缸红汽水。不过谁都不许碰猜爷爷那台旧相机。阿姨可是提醒过了哦"},
 cny:{n:"春节",t:"这只狮子没有尾巴",img:"bg_cny_poles.webp",ic:"🦁",per:6,from:"阿凤（青凤舞狮团）",say:"致诗里猜拳馆经理：我叫阿凤，是舞狮团团长。我们演狮尾的人辞职去卖奶茶了，只剩几天。听说贵馆的人个个腿力好，想借两位"},
 val:{n:"情人节",t:"这个擂台有几盒",img:"bg_val_stage.webp",ic:"🎁",per:6,from:"可可（巧克力师傅，礼物三连冠）",say:"诗里猜拳馆的各位好。今年情人节擂台用观众送的礼盒计分。我已经连续三年最多了，好寂寞哦。有人敢来比一比吗？"}};
const fevDay=(y,m,d)=>{const t=new Date(y,m-1,d);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;};
function fevWin(k,y){y=y||+todayStr().slice(0,4);if(k==="kid"){const s=1+(6-new Date(y,0,1).getDay())+7;return {from:fevDay(y,1,s-1),big:fevDay(y,1,s),to:fevDay(y,1,s+8)};}
  if(k==="cny"){const [m,d]=(FEV_MOON[y]||"02-06").split("-").map(Number);return {from:fevDay(y,m,d-8),big:fevDay(y,m,d),to:fevDay(y,m,d+1)};}
  return {from:fevDay(y,2,12),big:fevDay(y,2,14),to:fevDay(y,2,21)};}
function fevDev(){try{if(/festdev|fest=/.test(location.hash||""))localStorage.setItem("mtm_festdev","1");return window.MTM_FESTGO||localStorage.getItem("mtm_festdev")==="1";}catch(e){return false;}}
const fevIn=k=>{const W=fevWin(k),t=todayStr();return t>=W.from&&t<=W.to;};
/* on = its days are here (or it is being looked at before they are) */
const fevOn=k=>!liveEvOff()&&(FEV_LIVE[k]?fevIn(k)||fevDev():fevDev());
const fevOf=(G,k)=>G&&G.ev&&G.ev[k]&&G.ev[k].got?G.ev[k]:null;
const fevShown=k=>(!!FEV_LIVE[k]&&fevIn(k))||fevDev()||!!(typeof G!=="undefined"&&fevOf(G,k));
/* stars that can be on the board by now: so many for every day the event has been running, whether the player was there or not; all of them once it is over */
function fevCap(G,k){const L=fevOf(G,k);if(!L)return 0;const W=fevWin(k,L.yr),t=todayStr();if(t<W.from||t>W.to)return 999;return FEV[k].per*(1+Math.round((new Date(t+"T00:00:00")-new Date(W.from+"T00:00:00"))/864e5));}
/* which day of the event it is, for the numbers in PostHog: 1..10, 0 before it, 99 after */
function fevDayN(G,k){const L=fevOf(G,k),W=fevWin(k,L&&L.yr),t=todayStr();return t<W.from?0:t>W.to?99:1+Math.round((new Date(t+"T00:00:00")-new Date(W.from+"T00:00:00"))/864e5);}
const fevBig=k=>todayStr()===fevWin(k).big;
let FEST_P=null;
function festLoad(){if(typeof FXG!=="undefined")return Promise.resolve(1);if(FEST_P)return FEST_P;if(typeof window==="undefined"||!window.MTM_JS)return Promise.reject(new Error("no loader"));
  const l=window.LANG;FEST_P=window.MTM_JS((l==="en"?"fest-en.js":l==="ja"?"fest-ja.js":l==="zh"?"fest-zh.js":"fest.js")+"?v="+(window.MTM_BUILD||"")).then(()=>{if(typeof FXG==="undefined")throw new Error("fest.js did not run");return 1;},e=>{FEST_P=null;throw e;});return FEST_P;}
function fevNew(G,k){G.ev=G.ev||{};const d=G.ev[k]&&G.ev[k].dress||{},y=+todayStr().slice(0,4);G.ev[k]=Object.assign({st:0,best:{},runs:{},seen:{},rw:{},won:0},G.ev[k]||{},{got:G.week||1,season:G.season||1,yr:todayStr()>fevWin(k,y).to?y+1:y,dress:d});return G.ev[k];}
/* a bout of an event dresses its fighter for the evening; if the page was closed in the middle she gets her own clothes back here */
function fevUndress(G){if(typeof UI!=="undefined"&&UI.fight)return;for(const k in FEV){const L=fevOf(G,k);if(L&&L.of){for(const [id,o] of L.of)if(G.F[id])G.F[id].outfit=o;delete L.of;}}}
function fevOpen(k){if(!G||!FEV[k])return;fevUndress(G);festLoad().then(()=>{const L=fevOf(G,k)||fevNew(G,k);evTrack("fest_open",{k,first:L.seen.a?0:1,day:fevDayN(G,k),st:L.st,week:G.week,season:G.season||1});save();if(!L.seen.a)FXG.story(k,"a",()=>fevHub(k));else fevHub(k);})
  .catch(e=>{console.warn("fest",e);evTrack("fest_fail",{k,msg:String(e&&e.message||e).slice(0,120)});toast("活动打不开，请再试一次");});}
function fevHub(k){UI.modal={type:"fev",k};render();}
UPG_MODAL.fev=m=>{if(typeof FXG==="undefined"){festLoad().then(()=>render()).catch(()=>{});return `<p class="center">正在打开活动…</p>`;}return FXG.hub(m.k);};
/* ---------- Tani, some nights later: she kept the suit on, and comes to say so in a dream (Man, 30 Dec) ---------- */
{const T=t=>({n:"npc",who:"芭蕉娘娘",img:"tani_dino",t}),R=t=>({n:"npc",who:"芭蕉娘娘",img:"tani_cny",t}),N=(t,o)=>({n:"nar",t,...(o||{})}),due=(G,k)=>{const L=fevOf(G,k);return !!(L&&L.tani&&!G.casual&&!G.trial&&typeof GHX!=="undefined"&&GHX.gnHas(G)&&absWeek(G)>=(L.twk||0)+2);};
EVENTS.push({id:"fev_tani_kid",pri:22,look:"casual",bg:"dream",when:G=>due(G,"kid"),steps:G=>[
  N("那天夜里，你梦见自己站在芭蕉丛前。明明没有风，叶子却在摇。"),
  T("睡着了吧？很好，妾身不喜欢跟打呼噜的人说话。"),
  N("芭蕉娘娘还穿着恐龙装，尾巴搭在芭蕉叶上。"),
  T("别误会，妾身穿着只是因为暖和。……芭蕉丛里夜里冷。"),
  {choice:[{t:"“很适合你。”",then:[T("……再说一遍。刚才风太大，妾身没听见。")]},{t:"“从前有儿童节吗？”",then:[T("没有。妾身那时候，孩子就是一点点长大，没有人为他们庆祝。")]}]},
  T("七岁时是什么样子，妾身已经不记得了，太久了。"),
  T("但是那天，那个白头发的孩子爬上来骑在妾身肩上时，妾身忽然想起了一点点……从前，也有人让妾身这样骑在肩上。"),
  N("一片芭蕉叶落进你手里，被折成了一只小小的恐龙。"),
  T("拿去给她们。就说是捡到的，别说是妾身折的。"),
  N("早上醒来，你手里有一片干掉的芭蕉叶，还折着原来的样子。",{bg:"camp",show:[]})]},
 {id:"fev_tani_cny",pri:22,look:"casual",bg:"dream",when:G=>due(G,"cny"),steps:G=>[
  N("你梦见一盏红灯笼挂在芭蕉丛中央，明明没有人去挂过。"),
  R("人家说鬼怕红色。妾身穿了一整晚，一点也不怕。"),
  {choice:[{t:"“红色很好看。”",then:[R("……妾身知道。不过你可以继续说。")]},{t:"“那晚吃饱了吗？”",then:[R("鬼是吃不饱的，只能闻个味道。……不过那脆皮猪肉的味道，倒是不错。")]}]},
  R("从前在那样的夜里，家家都会多摆一个盘子，留给已经不在的人。"),
  R("妾身看见了。你们桌上多了一个盘子，没有人问是谁的。"),
  N("你想起来了。那晚茉莉把盘子数了两遍，说正好，明明多了一个。"),
  R("已经六十年，没有人替妾身摆过盘子了。"),
  R("……替妾身告诉她，很好吃。"),
  N("那天早上，厨房桌上放着一个橘子，就在茉莉的盘子旁边。没有人知道是谁放的。",{bg:"camp",show:[]})]});}
/* ---------- the letter: one per event and year, from somebody who has a part in it ---------- */
const fevMail=(G,k)=>(G.mail||[]).find(m=>m.kind==="event"&&m.ev===k);
function fevWeekly(G){if(!G||G.casual||G.trial||G.ended)return;for(const k in FEV){if(!fevOn(k)||!evOpen(G))continue;const y=+todayStr().slice(0,4),F=G.flags=G.flags||{};if(F["fev_"+k]===y||fevMail(G,k))continue;F["fev_"+k]=y;
  addMail(G,{kind:"event",ev:k,from:FEV[k].from,title:`${FEV[k].n}: ${FEV[k].t}`,body:FEV[k].say});evTrack("fest_letter",{k,week:G.week,season:G.season||1});}}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{fevUndress(G);fevWeekly(G);}catch(e){console.warn("fest letter",e);}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||!FEV[m.ev])return _a.apply(this,arguments);const W=fevWin(m.ev);return `<button class="fevgo" data-act="fevgo" data-v="${m.ev}"><span style="background-image:url(${ASSET+FEV[m.ev].img})"></span><b>前往：${FEV[m.ev].n} ▸</b><small>截止 ${dayTxt(W.to)}</small></button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.kind==="event"&&FEV[m.ev]?"event":_k.apply(this,arguments);};}
{const _h=loyMailHot;loyMailHot=function(m){return m&&m.kind==="event"&&FEV[m.ev]?true:_h.apply(this,arguments);};}
EV_SHOWN.push("kid","cny","val");
/* an event that was opened is played from Settings from then on, like the older ones */
{const _c=codeContentHTML;codeContentHTML=function(){const h=_c.apply(this,arguments),B=Object.keys(FEV).filter(k=>fevOf(G,k)||(fevDev()&&!liveEvOff())).map(k=>`<button class="btn sm" data-act="fevgo" data-v="${k}">${FEV[k].n} ▸</button>`).join("");if(!B)return h;
  return h?h.replace('<span class="obtns">',`<span class="obtns">${B}`):`<div class="set"><span><b>活动</b><small>随时可以回去玩</small></span><span class="obtns">${B}</span></div>`;};}
Object.assign(ACT,{fevgo:d=>{AU.sfx&&AU.sfx("gift");UI.modal=null;fevOpen(d.v);}});
/* ---------- festival clothes in the talks: look "kid", "dino", "cny", "val" ---------- */
function festArt(id,look,mood){if(!/^(kid|dino|cny|val)$/.test(look||""))return null;const five=THAI_IDS.includes(id);if(id==="coach")return look==="cny"?"coach_cny":look==="val"?null:"coach_dino";
  if(id==="pailin")return look==="cny"?"pailin_cny":null;if(id==="prod_B")return look==="cny"?"npc_baiyok_cny":null;if(!five)return null;return `${id}_${look}${look==="val"&&/^(shy|flustered|surprised|pout|sad)$/.test(mood||"")?"_fl":""}`;}
/* read by stand() in ui.js */
/* k, dy, height — measured against the five fighting portraits; the seven-year-olds stand lower and a little smaller */
Object.assign(STAND_SCALE,{kati_kid:[.8,-.027,1536],mali_kid:[.79,-.012,1536],rin_kid:[.8,-.034,1536],ploy_kid:[.78,-.008,1536],fah_kid:[.76,-.02,1536],kati_dino:[1.1,-.004,1536],mali_dino:[1.03,-.082,1536],rin_dino:[1.15,.006,1536],ploy_dino:[1.13,.032,1536],fah_dino:[.98,-.068,1536],
 kati_cny:[1.06,.022,1536],mali_cny:[1.03,.016,1536],rin_cny:[1.13,.034,1536],ploy_cny:[1.08,.05,1536],fah_cny:[.98,.003,1536],kati_val:[1.045,.006,1536],kati_val_fl:[1.045,-.014,1536],mali_val:[.93,-.034,1536],mali_val_fl:[.95,-.044,1536],rin_val:[1.06,.001,1536],rin_val_fl:[1.03,-.022,1536],
 ploy_val:[1.02,.033,1536],ploy_val_fl:[1,.006,1536],fah_val:[1.03,.001,1536],fah_val_fl:[1.03,.013,1536],pailin_cny:[1.1,.032,1536],npc_baiyok_cny:[1,-.034,1536],npc_hong:[1.09,.039,1536],npc_hong_smile:[1.07,.024,1536],npc_koko:[1.1,.053,1536],npc_koko_laugh:[1.1,.055,1536],
 npc_tani_dino:[1.2,.017,1536],npc_tani_cny:[1.22,.076,1536],coach_cny:[1.15,-.002,1536],coach_dino:[1.12,-.004,1536]});
Object.assign(STANDFIT,{kati_kid:[1.7,-.8,.554],mali_kid:[1.7,-.8,.506],rin_kid:[1.7,-.8,.554],ploy_kid:[1.7,-.8,.469],fah_kid:[1.7,-.8,.555],kati_dino:[1.7,-.8,.566],mali_dino:[1.7,-.8,.505],rin_dino:[1.7,-.8,.559],ploy_dino:[1.7,-.8,.456],fah_dino:[1.7,-.8,.58],
 kati_cny:[1.7,-.8,.563],mali_cny:[1.7,-.8,.479],rin_cny:[1.7,-.8,.536],ploy_cny:[1.7,-.8,.47],fah_cny:[1.7,-.8,.531],kati_val:[1.7,-.8,.545],kati_val_fl:[1.7,-.8,.557],mali_val:[1.7,-.8,.486],mali_val_fl:[1.7,-.8,.501],rin_val:[1.7,-.8,.537],rin_val_fl:[1.7,-.8,.532],ploy_val:[1.7,-.8,.435],ploy_val_fl:[1.7,-.8,.456],fah_val:[1.7,-.8,.526],fah_val_fl:[1.7,-.8,.522],
 pailin_cny:[1.7,-.8,.484],npc_baiyok_cny:[1.7,-.8,.544],npc_hong:[1.7,-.8,.526],npc_hong_smile:[1.7,-.8,.538],npc_koko:[1.7,-.8,.517],npc_koko_laugh:[1.7,-.8,.518],npc_tani_dino:[1.7,-.8,.56],npc_tani_cny:[1.7,-.8,.514],coach_cny:[1.7,-.8,.515],coach_dino:[1.7,-.8,.532]});
Object.assign(BGIMG,{kidday:"bg_kidday.webp",kidstage:"bg_kidstage.webp",cnypoles:"bg_cny_poles.webp",cnytable:"bg_cny_table.webp",valstage:"bg_val_stage.webp",valkitchen:"bg_val_kitchen.webp"});
/* ---------- the cards of the events: never in a machine, and in the album only for whoever can win them ---------- */
const fevCard=(id,k,c,t,f,bg,q,look)=>{CARDS[id]={c,r:"SSR",ev:1,fev:k,t,q,hint:`活动奖励：${FEV[k].n}`,bg,need:()=>false,steps:[{n:"nar",t:q,cg:f}]};CARD_ART[id]={f,at:6};};
fevCard("fev_kid","kid","kati","儿童节合影","ssr_kidday","kidday","照片里有五个七岁小孩和一只恐龙，所有人刚好同时在笑，谁也没有数一二三");
fevCard("fev_cny","cny","fah","团圆饭桌","ssr_cny_table","cnytable","椅子不够，就把训练垫拖来坐。春节没有家可回的人，在这里都有位子");
fevCard("fev_lion","cny","kati","诗里猜拳馆的狮子","ssr_cny_lion","cnypoles","头往左，尾往右，却一起跳到了最后一根桩");
/* the five evenings of Valentine: SR, they are given and not drawn, so an SSR from a machine keeps its worth */
{const Q={kati:"卡蒂缠得特别慢，因为缠完了就没有借口继续坐着",mali:"茉莉总把第一颗馄饨喂给别人。今晚，有人喂了回来",rin:"琳的本子里有一页还空着，是她特意留的",ploy:"珀洛伊说是馆里发的，可盒盖底下写着你的名字",fah:"珐在吃巧克力比赛里遥遥领先，却在最后一颗认输了"},T={kati:"缠好这只手",mali:"第一口",rin:"还空着的一页",ploy:"拿着啦",fah:"最后一颗"};
 for(const c of THAI_IDS){fevCard("fev_val_"+c,"val",c,T[c],"ssr_val_"+c,"valstage",Q[c]);CARDS["fev_val_"+c].r="SR";}CARDS.fev_lion.r="SR";}
/* cardOpen() in story.js keeps them out of sight until the event is open or the card is owned */
/* Tani's two festival suits hang in her own wardrobe */
Object.assign(TANI_FITS,{dino:{n:"恐龙",own:()=>typeof G!=="undefined"&&!!(G&&G.ev&&G.ev.kid&&G.ev.kid.tani),pic:"npc_tani_dino",face:"npc_tani_dino_face",sheet:"tani_dino_sheet.webp",say:"店家说买两件更便宜。妾身可没说想要"},
 cny:{n:"春节",own:()=>typeof G!=="undefined"&&!!(G&&G.ev&&G.ev.cny&&G.ev.cny.tani),pic:"npc_tani_cny",face:"npc_tani_cny_face",sheet:"tani_cny_sheet.webp",say:"红色也好。……不过还是芭蕉叶更美"}});
(()=>{const s=document.createElement("style");s.textContent=`.fevgo{position:relative;display:grid;grid-template-columns:1fr auto;align-items:end;width:100%;min-height:120px;margin:10px 0 6px;padding:12px;text-align:left;font:inherit;color:#fff;border:0;cursor:pointer;overflow:hidden;background:#2a1a30;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818}.fevgo:active{translate:0 4px}
.fevgo span{position:absolute;inset:0;background:center/cover;image-rendering:auto}.fevgo span:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(12,8,24,.88))}.fevgo b{position:relative;font-size:20px}.fevgo small{position:relative;color:#ffe9b0}`;document.head.appendChild(s);})();
/* …/#fest=kid: straight into the event, in a save of its own (slot "f"), so nobody has to play up to it */
function fevDemo(k){if(!FEV[k])return;UI.modal=null;toast("正在打开活动…");Promise.all([fetch(`saves/trial4.json?v=${window.MTM_BUILD||Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}),festLoad()]).then(([s])=>{if(typeof I18N_FIX==="function")s=I18N_FIX(s);s=safeFix(s);if(!s)throw 0;const sv=typeof loadSave==="function"?loadSave():null;G=s;delete G.demo;G.trial=1;G.lb={off:1};G.gid="fest"+Date.now().toString(36);G.newsSeen=PATCH.id;if(sv&&sv.player)G.player={name:sv.player.name,gender:sv.player.gender};
  G.ev={};G.region=null;try{Object.assign(GHX.ghSt(G),{on:1,stage:3,shrine:1,shrineOK:1});}catch(e){}UI.slot="f";UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};try{AU.resume();}catch(e){}render();fevOpen(k);}).catch(e=>{console.error(e);toast("活动打不开，请再试一次");});}
try{const _h=window.MTM_FESTGO||((/fest=(kid|cny|val)/.exec(location.hash||"")||[])[1]);if(_h)setTimeout(()=>{if(fevDev()&&!(typeof G!=="undefined"&&G))fevDemo(_h);},900);}catch(e){}
