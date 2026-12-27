/* v1.91.533 (Man 24 Dec): "ลองเล่นศึกสี่ภาค" — a camp that is ready to fight, so someone new can play the four-region chapter at once.
   Its own save slot ("t"): never touches slots 1–3, the shared card vault, the rewind copies or the online board (G.trial).
   Shows on the title only once the chapter is open (or with #regiondev). saves/trial4.json is made by tools/mk-trial.js. */
const TRIAL_SLOT="t";
const trialOn=()=>{try{return regionOn()&&(REGION_LIVE||/regiondev/.test(location.hash||""));}catch(e){return false;}};
const trialSave=()=>{try{return loadSlot(TRIAL_SLOT);}catch(e){return null;}};
{const _t=twItems;twItems=function(sv){const it=_t(sv);if(trialOn()){const s=trialSave(),q=it.findIndex(x=>x.k==="quick"),x={k:"trial",t:"试玩四地区之战",s:s?`上次玩到 · 第${s.season||1}年 第${s.week||1}周`:"拳馆已准备好出赛，马上就能开始",nw:!s};it.splice(q<0?it.length:q,0,x);}return it;};
 const _g=twGo;twGo=function(k){if(k!=="trial"){_g(k);return;}if(!trialOn())return;
  if(trialSave())UI.modal={type:"confirm",title:"试玩四地区之战",text:"有玩到一半的游戏，要继续还是重新开始？（与你的主存档无关）",ok:"继续游戏",yes:"trialcont",no:"重新开始",noAct:"trialnew"};
  else{trialNew();return;}render();};}
function trialEnter(){UI.slot=TRIAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};try{AU.resume();}catch(e){}}
function trialNew(){if(UI.trBusy)return;UI.trBusy=1;UI.modal=null;toast("正在打开拳馆……");
  Promise.all([fetch(`saves/trial4.json?v=${window.MTM_BUILD||Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}),regionLoad()]).then(([s])=>{UI.trBusy=0;if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);
    s=safeFix(s);if(!s)throw 0;const sv=loadSave();G=s;G.trial=1;G.lb={off:1};G.gid="trial"+Date.now().toString(36);G.newsSeen=PATCH.id;G.seed=Math.floor(Math.random()*1e9);if(sv&&sv.player){G.player={name:sv.player.name,gender:sv.player.gender};if(sv.avatar)G.avatar=sv.avatar;}
    /* v1.91.566: a truck stands in the yard and the first trip can leave this very week — tap it, pick a place, go */
    G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks.vehicle=[...new Set([...(G.decorUnlocks.vehicle||["none"]),"songthaew"])];G.decor={...(G.decor||{}),vehicle:"songthaew"};G.region.nextTripAbs=Math.min(G.region.nextTripAbs||0,((G.season||1)-1)*52+G.week);
    trialEnter();try{window.MTM_STATS&&MTM_STATS.track("trial_start",{});}catch(e){}
    playScene(trialIntro(),()=>{playScene(rgGala(G).filter(s=>s.tr),()=>{G.region.gala=1;G.region.galaDone=1;UI.tab="home";save();AU.startMusic("hub");render();},{bg:"gala",look:"casual"});},{bg:"camp",look:"train"});
  }).catch(e=>{UI.trBusy=0;console.error(e);if(G&&G.trial){G=null;UI.title="menu";}render();toast("无法打开试玩模式，请再试一次");});}
/* v1.91.553 (Man 26 Dec): a new player waited through 59 lines before the first tap of their own — now about 20; the full gala stays in Story Mode */
const trialIntro=()=>[
 {n:"coach",t:"欢迎，经理。我们拳馆刚拿下府冠军，现在受邀参加大赛，要去全国四个地区巡回出赛"},
 {n:"kati",f:"happy",l:"train",t:"我是卡蒂！拳馆创办人猜爷爷的孙女，我准备好了！"},
 {n:"mali",f:"happy",l:"train",t:"茉莉是茉莉～，全馆最会笑的，踢腿也很厉害哦～"},
 {n:"rin",f:"happy",l:"train",t:"我是琳，每个对手的录像我都看，全部写进黑色笔记本"},
 {n:"ploy",f:"happy",l:"train",t:"珀洛伊，这里最年长的，有什么都可以问我"},
 {n:"fah",f:"happy",l:"train",t:"珐！全馆最强的，名字给珐记好！"},
 {n:"coach",t:"点击拳馆门口的车，在地图上选府，挑好同行的人，就能出发。"}];
if(typeof ACT!=="undefined")Object.assign(ACT,{trialnew:()=>trialNew(),
 trialcont:()=>{const s0=trialSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("这个存档无法在此版本打开");return;}G=s;G.trial=1;trialEnter();withArt(()=>{AU.startMusic("hub");if(G.ended)UI.ending=endingScene(G);render();});}});
/* the way out: a row at the top of Settings, only in the trial camp (the game stays saved) */
{const _s=settingsHTML;settingsHTML=function(){const h=_s(),r=typeof G!=="undefined"&&G&&G.trial?`<div class="set"><span><b>正在试玩四地区之战</b><small>与主存档分开保存，可以再回来继续</small></span><button class="btn sm" data-act="trialexit">返回首页</button></div>`:"";return r?h.replace('<button class="set setguide"',m=>r+m):h;};}
if(typeof ACT!=="undefined")ACT.trialexit=()=>{save();UI.modal=null;UI.slot=null;ACT.restart();};
