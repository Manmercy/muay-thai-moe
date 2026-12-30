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
/* ================= v1.91.618 (Man, 31 Dec 2026, 01:10): "make camp decorations to give away in the Children's Day, Chinese New Year and Valentine events too, along the lines of Christmas" =================
   Six pieces an event, all of them won with the stars of the board and none of them sold; they stay with the camp for good. The pictures are put together from the events' own drawings (balloons, firecrackers, chocolate boxes) on the camp's own gates, rings and trees.
   [stars, slot, name, stars on the decor page] — the slot's key is f + the event */
const FEV_DEC={kid:[[2,"bags","气球沙袋","R"],[6,"track","气球跑道","R"],[11,"gate","恐龙气球门","SR"],[16,"tree","气球树","SR"],[20,"vehicle","儿童节巡游车","SR"],[24,"ring","儿童节擂台","SR"]],
 cny:[[2,"bags","梅花沙袋","R"],[6,"track","吉祥红毯跑道","R"],[11,"gate","鞭炮红灯笼门","SR"],[16,"tree","红包梅花树","SR"],[20,"vehicle","狮队红色双条车","SR"],[24,"ring","金元宝擂台","SR"]],
 val:[[2,"bags","爱心沙袋","R"],[6,"track","爱心跑道","R"],[11,"gate","爱心花门","SR"],[16,"tree","爱心樱花树","SR"],[20,"vehicle","巧克力配送车","SR"],[24,"ring","爱心礼盒擂台","SR"]]};
{const COL={kid:{ring:"blue",tree:"green",track:"blue"},cny:{tree:"pink"},val:{}},ALL={kid:"yellow",cny:"red",val:"pink"};
 for(const k in FEV_DEC)for(const [at,slot,name,r] of FEV_DEC[k]){CAMP_DECOR[slot].items["f"+k]={name,r,fe:k,xq:`活动：${FEV[k].n} ★ ${at}`};DECOR_COL[slot]=Object.assign(DECOR_COL[slot]||{},{["f"+k]:COL[k][slot]||ALL[k]});}}
/* on the decor page from the day the event opens; afterwards only for whoever has it */
{const _v=decorVis;decorVis=function(G,slot,key){const D=CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key];if(D&&D.fe&&!decorOwned(G,slot,key)&&!fevOn(D.fe))return false;return _v.apply(this,arguments);};}
const FEV_PFX={bags:"bag_",track:"track_",gate:"gate_",tree:"tree_",vehicle:"car_",ring:"ring_"},fevDecImg=(slot,k)=>"camp/"+FEV_PFX[slot]+"f"+k+".webp";
/* everything the stars have earned by now and the camp does not have yet */
function fevDecDue(G,k){const L=fevOf(G,k);return L?FEV_DEC[k].filter(([at,slot])=>L.st>=at&&!decorOwned(G,slot,"f"+k)):[];}
function fevDecGive(G,k){return fevDecDue(G,k).map(([at,slot,name])=>{xUnlockDec(slot,"f"+k);evTrack("fest_decor",{k,slot,at,day:fevDayN(G,k)});return {t:name,img:fevDecImg(slot,k),dec:slot};});}
const fevDecUse=(G,k,slot)=>{G.decor=G.decor||{};G.decor[slot]="f"+k;};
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
/* ---------- the cards of the events: never in a machine, and in the album only for whoever can win them ----------
   v1.91.594 (Man, 30 Dec: "fix them, make the stories fun to read"): each card is a scene of its own, what happened after the event, not one line under a picture.
   tm:1 = a picture of the whole camp: it works like the other group cards (every stat, half as much) and not as one girl's own card, so no girl is ahead because of an event */
const FC={N:(t,o)=>({n:"nar",t,...(o||{})}),G:(n,f,t)=>({n,f,l:"casual",t}),P:(who,t)=>({n:"npc",who,t}),C:t=>({n:"coach",t}),Q:(...L)=>({choice:L.map(([t,...then])=>({t,then}))})};
const fevCard=(id,k,c,r,t,f,bg,at,q,steps,o)=>{CARDS[id]={c,r,ev:1,fev:k,t,q,hint:`活动奖励：${FEV[k].n}`,bg,need:()=>false,steps,...(o||{})};CARD_ART[id]={f,at};};
{const {N,G:S,P,C,Q}=FC,TW="阿黛姨";
fevCard("fev_kid","kid","kati","SSR","儿童节合影","ssr_kidday","kidday",0,"前排五个七岁的孩子，后排一只恐龙，所有人刚好同时在笑，没有人数一二三",[
 N("儿童节的照片在菜橱旁挂了三天，阿黛姨凑过来仔细看，鼻子都快碰到玻璃了",{bg:"kitchen"}),
 P(TW,"前排这五个孩子，那天我铺了席子让他们睡，后来都跑哪去了，点心都还没吃呢"),
 N("正在吃饭的五个人，同时停止了咀嚼"),
 S("kati","flustered","已经回家了！家住得好远好远！"),
 P(TW,"走了多远？"),
 S("rin","flustered","大概十七年"),
 S("ploy","pout","……琳"),
 P(TW,"这个紫头发的，收了我五铢的风扇前床位费"),
 N("珀洛伊放下汤匙，掏出一枚五铢硬币，默默放在桌上"),
 S("ploy","flustered","……她托我还的"),
 P(TW,"还有后排也多了一个，这个我可没给他铺过席子"),
 N("大家都转过来看你，你低头把饭吃得更快了"),
 Q(["“明年孩子们还会来”",P(TW,"那帮我跟孩子们说一声，姨等着他们"),S("mali","happy","听到了～"),N("桌子底下，琳踢了茉莉一脚")],
   ["“您还记得孩子们的脸啊”",P(TW,"当然记得，这个整天都在笑，可是睡着的时候，紧紧抓着我的手指"),N("茉莉把脸埋进饭碗里，耳朵都红了")]),
 N("那天傍晚，照片底下挂了五袋椰香饼，还有一个小袋子，写着“给多出来的那个”"),
 S("fah","happy","这袋是珐的！……是那个银头发小孩的！珐只是帮她收着！"),
 N("阿黛姨转身去洗碗，肩膀抖了好久，没有人敢问她是什么时候知道的")],{tm:1});
fevCard("fev_cny","cny","fah","SSR","团圆饭桌","ssr_cny_table","cnytable",10,"椅子不够，就把训练垫拖来坐。春节没有家可回的人，在这里都有位子",[
 N("团圆饭前的下午，琳在擂台边贴了座位表，十个位子，刚刚好，谁都不准动",{bg:"camp"}),
 S("kati","flustered","那个……我请了银匠伯伯，他说每年都是跟电视一起吃"),
 S("rin","happy","十一个，还挪得出来"),
 S("mali","happy","茉莉也请了～ 市场的阿姨……和阿姨的朋友……和阿姨朋友的孙子"),
 S("ploy","pout","我没有请人"),
 N("有个男人抱着一箱橘子站在门口，说是紫头发的人给了他地址"),
 S("ploy","flustered","……他是百货公司的警卫，守了十年的门，过年从来没坐下来吃过饭，就这样而已"),
 N("琳划掉第七版座位表，放下了笔"),
 S("rin","happy","我不画了，谁来了就自己拖个东西坐吧"),
 N("椅子不够就用水箱，水箱不够就用训练垫，垫子也不够，丹师傅就把沙袋放倒，坐得下四个人"),
 N("那天晚上，没有一个人照着座位表坐，也没有一个人没有位子"),
 C("这沙袋被踢了十年，今天让它歇歇"),
 Q(["数数看有几个人",N("数了三遍，每次都不一样，因为一直有人走进来"),S("rin","flustered","不用数了……我自己说出来都吓一跳")],
   ["站在擂台边看着",S("fah","happy","你站着干嘛！你的位子在这里！"),N("珐拍了拍旁边的垫子两下，扬起一团灰")]),
 N("警卫大哥吃了半碗，就习惯性地起身，跑去拳馆门口站岗"),
 S("ploy","happy","坐下吧，今天门口不用人守，谁想进来就进来"),
 N("那一夜，拳馆的大门一直开到天亮，有两只狗走进来，都有位子坐")],{tm:1});
fevCard("fev_lion","cny","fah","SR","诗里猜拳馆的狮子","ssr_cny_lion","cnypoles",8,"头往左，尾往右，却一起跳到了最后一根桩",[
 N("隔天，市场的小孩挤满了拳馆门口，说想再看一次狮子跳",{bg:"camp"}),
 S("kati","happy","珐！再一次就好！一根桩也行！"),
 S("fah","pout","屁股休假中"),
 N("有个小孩绕到狮子后面，问为什么屁股没有眼睛"),
 S("fah","flustered","……因为前面已经有了啊，后面是负责把它顶上天的"),
 P("市场的小孩","那屁股比头厉害嘛，头只是飘着而已"),
 N("珐站起来穿上狮子腿，是这十天里最快的一次"),
 Q(["“不休假了？”",S("fah","happy","屁股有粉丝了！你没看到吗！")],
   ["去帮忙打鼓",N("你多打快了一拍，狮子半边往左转，半边往右转"),S("kati","surprised","经理！变成两只狮子了！")]),
 N("然后两个人同时跳起来，红布在天空中展开，整排小孩异口同声地叫了出来"),
 N("那声欢呼里，有一个声音喊着：“屁股加油！”"),
 S("fah","flustered","……明年珐不当狮头了，帮我跟卡蒂说")]);
/* the five evenings of Valentine: SR, they are given and not drawn, so an SSR from a machine keeps its worth. The first line is that night, the rest is what came of it */
fevCard("fev_val_kati","val","kati","SR","缠好这只手","ssr_val_kati","valstage",0,"卡蒂缠得特别慢，因为缠完了就没有借口继续坐着",[
 N("情人节那晚，卡蒂替你缠手缠得很慢，因为太快缠完，就没有理由继续坐着了",{bg:"camp"}),
 N("四天过去，纸割的伤口早就好了，手带还缠着"),
 C("你那只手都伤了四天了，要不要去看医生"),
 N("卡蒂这礼拜第一次踢空了沙袋"),
 S("kati","flustered","还、还没好啦师傅！是我缠的，我知道！"),
 C("这什么缠法，结都打成“卡”字了"),
 Q(["“这个结解不开”",S("kati","flustered","解得开的，拉那个线尾……不过请不要拉")],
   ["把手藏到背后",N("丹师傅看看你的手，看看卡蒂，然后抬头看天花板"),C("……嗯，这种伤好得慢")]),
 N("那天傍晚卡蒂来找你，手里拿着一卷新的缠手带"),
 S("kati","flustered","旧的脏了，我来换新的……伤好了也可以换吧？"),
 N("这次花的时间，比那晚还多了十分钟")]);
fevCard("fev_val_mali","val","mali","SR","第一口","ssr_val_mali","valstage",0,"茉莉总把第一颗馄饨喂给别人。今晚，有人喂了回来",[
 N("情人节那晚，茉莉照例把第一颗馄饨喂给别人，结果有人喂了回来",{bg:"kitchen"}),
 N("从那晚起，茉莉的规矩就乱了套"),
 N("早餐时，茉莉舀起第一口煎蛋，往卡蒂那边递过去，汤匙却停在了半空中"),
 S("kati","surprised","茉莉？不给我了吗？"),
 S("mali","flustered","给！给……等一下哦，茉莉忘记接下来要怎么做了"),
 N("她把汤匙转回来，放进自己嘴里，整桌人同时放下了汤匙"),
 S("fah","surprised","茉莉自己吃了第一口！"),
 S("mali","flustered","好好吃……原来第一口是这么烫的呀～"),
 Q(["再舀第二口给她",S("mali","flustered","经理！这样茉莉就没得给别人了啦～"),N("嘴上这么说，嘴巴已经张开等着了")],
   ["“明天的第一口是谁的”",S("mali","happy","明天是经理的～ 后天是茉莉的，我们轮流哦")]),
 N("菜橱旁贴了新规矩，是茉莉的字：“第一口轮流吃，丹师傅除外，反正他都会抢。”")]);
fevCard("fev_val_rin","val","rin","SR","还空着的一页","ssr_val_rin","valstage",0,"琳的本子里有一页还空着，是她特意留的",[
 N("情人节那晚，琳翻开一张空白页给你看，连日期都没有，她是故意留的",{bg:"kitchen"}),
 N("然后她把那本本子忘在食堂了"),
 N("隔天下午，全馆的人围着那张空白页"),
 S("fah","happy","琳姐肯定是来不及写！珐来帮她填！"),
 N("珐画了一只老虎，茉莉贴上干花，卡蒂写了“加油！”，丹师傅抄下面店的电话"),
 S("ploy","pout","……那谁去跟她说"),
 N("琳走进来，看到那一页，站着不动了四秒半"),
 S("rin","flustered","这一页……我已经写完了，空白就是完成"),
 Q(["“我帮你擦掉”",S("rin","flustered","不用擦……那张空白页，每一平方公分我都记得")],
   ["翻到下一页，把笔还给她",N("琳接过笔，看着新的一页好一会儿，什么也没写就合上了本子"),S("rin","happy","这一页也先空着，等你有空")]),
 N("那天晚上，琳打了丹师傅写下的那家面店的电话，订了两个位子")]);
fevCard("fev_val_ploy","val","ploy","SR","拿着啦","ssr_val_ploy","valstage",0,"珀洛伊说是馆里发的，可盒盖底下写着你的名字",[
 N("情人节那晚，珀洛伊递来一个盒子，说是馆里发的，可是盖子底下写着你的名字",{bg:"kitchen"}),
 N("隔天早上，琳在餐桌中间翻开拳馆的账本"),
 S("rin","happy","昨晚馆里发的东西，要记在哪个科目呢？我找不到领用单"),
 S("ploy","pout","……不用记"),
 S("kati","surprised","馆里有发东西吗！我没拿到！"),
 S("mali","happy","茉莉也没有～"),
 S("fah","surprised","珐也没有！一共发了几盒！"),
 N("珀洛伊把同一口饭嚼了好久"),
 Q(["“只发了一盒，没了”",N("整桌人同时看向你，又同时看向珀洛伊"),S("ploy","flustered","……吃你的饭")],
   ["默默吃饭",N("桌子底下，有只脚碰了碰你的脚，不是道谢就是警告")]),
 N("那天上午，冰箱里又多了四盒巧克力，贴着纸条“拳馆发的”，还是同样的字迹"),
 S("ploy","flustered","这样就能入账了……不过那四盒，盖子底下没有名字哦")]);
fevCard("fev_val_fah","val","fah","SR","最后一颗","ssr_val_fah","valstage",0,"珐在吃巧克力比赛里遥遥领先，却在最后一颗认输了",[
 N("情人节那晚，珐吃巧克力比赛遥遥领先，却在最后一颗认输了",{bg:"dorm_room"}),
 N("隔天早上，她肚子疼"),
 S("fah","sad","喂……珐要死了……帮我跟卡蒂说……我的煎蛋，不准碰……"),
 N("琳在枕边放了胃药，还附上一张糖分图表，曲线冲出了纸的边缘"),
 N("换被子的时候，一只用巧克力包装纸折的小象从帽兜里掉出来，然后又一只，又一只"),
 S("fah","flustered","别看！……那是剩下的！折着玩的！"),
 Q(["“不是说什么都不留吗”",S("fah","flustered","它们是扁的！放得进口袋！不算！")],
   ["帮她把小象排在床边",N("十二只排成一列，最后一只折得比其他的都漂亮"),S("fah","flustered","……那只，是珐认输的那颗")]),
 N("下午珐就好了，然后走去买了一个小铁盒"),
 S("fah","happy","用来装小象的！去哪儿都能一只手拿着……另一只手是空的哦，说说而已")]);}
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
