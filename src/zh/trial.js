/* v1.91.533 (Man 24 Dec): "ลองเล่นศึกสี่ภาค" — a camp that is ready to fight, so someone new can play the four-region chapter at once.
   Its own save slot ("t"): never touches slots 1–3, the shared card vault, the rewind copies or the online board (G.trial).
   Shows on the title only once the chapter is open (or with #regiondev). saves/trial4.json is made by tools/mk-trial.js.
   v1.91.567 (Man 28 Dec: "isn't this unfair to people with a real save? make it a demo, simpler than their own camp"): it was the whole chapter with five girls and ฿2.5M.
   Now a demo (G.demo): one region of the player's choice, three girls on loan, two belts already on the wall, small money, no camp building — it ends with the first title series. */
const TRIAL_SLOT="t";
const trialOn=()=>{try{return regionOn()&&(REGION_LIVE||/regiondev/.test(location.hash||""));}catch(e){return false;}};
const trTrack=(n,p)=>{try{window.MTM_STATS&&MTM_STATS.track(n,p);}catch(e){}};
const trialSave=()=>{try{return loadSlot(TRIAL_SLOT);}catch(e){return null;}};
{const _t=twItems;twItems=function(sv){const it=_t(sv);if(trialOn()){const s=trialSave(),q=it.findIndex(x=>x.k==="quick"),x={k:"trial",t:"试玩四地区之战",s:s?`上次玩到 · 第${s.season||1}年 第${s.week||1}周`:"一个地区的试玩 · 队伍已就绪",nw:!s};it.splice(q<0?it.length:q,0,x);}return it;};
 const _g=twGo;twGo=function(k){if(k!=="trial"){_g(k);return;}if(!trialOn())return;trTrack("trial_door",{from:UI.trFrom||"menu",saved:!!trialSave()});UI.trFrom=null; /* v1.91.587: every door into the demo counts, not only the title's */
  if(trialSave())UI.modal={type:"confirm",title:"试玩四地区之战",text:"有玩到一半的游戏，要继续还是重新开始？（与你的主存档无关）",ok:"继续游戏",yes:"trialcont",no:"重新开始",noAct:"trialnew"};
  else UI.modal={type:"demopick"};render();};}
function trialEnter(){UI.slot=TRIAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};try{AU.resume();}catch(e){}}
function trialNew(r){r=["north","isan","central","south"].includes(r)?r:"north";if(UI.trBusy)return;UI.trBusy=1;UI.modal=null;toast("正在打开拳馆……");
  Promise.all([fetch(`saves/trial4.json?v=${window.MTM_BUILD||Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}),regionLoad()]).then(([s])=>{UI.trBusy=0;if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);
    s=safeFix(s);if(!s)throw 0;const sv=loadSave();G=s;G.trial=1;G.lb={off:1};G.gid="trial"+Date.now().toString(36);G.newsSeen=PATCH.id;G.seed=Math.floor(Math.random()*1e9);if(sv&&sv.player){G.player={name:sv.player.name,gender:sv.player.gender};if(sv.avatar)G.avatar=sv.avatar;}
    /* v1.91.566: a truck stands in the yard and the first trip can leave this very week — tap it, pick a place, go */
    G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks.vehicle=[...new Set([...(G.decorUnlocks.vehicle||["none"]),"songthaew"])];G.decor={...(G.decor||{}),vehicle:"songthaew"};G.region.nextTripAbs=Math.min(G.region.nextTripAbs||0,((G.season||1)-1)*52+G.week);
    demoSet(r);UI.demoT0=performance.now();trialEnter();try{window.MTM_STATS&&MTM_STATS.track("trial_start",{region:r});}catch(e){}
    playScene(trialIntro(),()=>{playScene(demoGala(),()=>{G.region.gala=1;G.region.galaDone=1;try{rgMeet(G,RG_CID0[G.demo.r],1);}catch(e){}demoBelts();UI.demoGo=0;playScene(demoAfter(),()=>{UI.tab="home";save();AU.startMusic("hub");render();if(UI.demoGo){UI.demoGo=0;ACT.rgtravel({});}},{bg:"camp",look:"train"});},{bg:"gala",look:"casual"});},{bg:"camp",look:"train"});
  }).catch(e=>{UI.trBusy=0;console.error(e);if(G&&G.trial){G=null;UI.title="menu";}render();toast("无法打开试玩模式，请再试一次");});}
/* v1.91.553 (Man 26 Dec): a new player waited through 59 lines before the first tap of their own; it became 23, the video, and a round of the guests that could not be left before one talk.
   v1.91.624 (Man 31 Dec, PostHog: two of six left during the gala, one after pressing skip six times): 10 lines and the video, only the champion of the region they picked, no round of the guests.
   Skip runs once through all three scenes and stops at "shall we go today?", and "let's go" opens the map at once. The full gala stays in Story Mode. */
const trialIntro=()=>{const D=DEMO_RG[(G.demo||{}).r]||DEMO_RG.north;return [
 {n:"coach",t:`欢迎，经理。我们刚收到四区争霸的邀请。今天先从${D.n}开始`},
 {n:"kati",f:"happy",l:"train",t:"我是卡蒂！拳馆创办人猜爷爷的孙女，这次茉莉和琳也一起去，我们三个都准备好了！"}];};
/* d:1 in rgGala = kept here; the champions' lines only for the region of this demo */
const demoGala=()=>{const cid=RG_CID0[(G.demo||{}).r]||"baibua";return rgGala(G).filter(s=>s.tr&&(s.d||s.vid||s.fx||s.n===cid||(s.show&&s.show[0]&&s.show[0].id===cid)));};
/* the tournament opens at the gala; two months on the road happen off screen */
const demoAfter=()=>{const D=DEMO_RG[(G.demo||{}).r]||DEMO_RG.north;return [
 {n:"nar",bg:"camp",t:"两个月后"},
 {n:"coach",t:`我们已经拿到两条腰带，还剩两个府，然后争夺奖杯的对手是${D.c}`},
 {n:"kati",f:"happy",l:"train",t:"我的包已经放上车了！今天就出发吗？",choice:[
  {t:"开车去比赛",fx:()=>{UI.demoGo=1;}},
  {t:"先看看拳馆",then:[{n:"coach",t:"点击拳馆门口的车，在地图上选府，挑好同行的人，就能出发。"}]}]}];};
if(typeof ACT!=="undefined")Object.assign(ACT,{trialnew:()=>{UI.modal={type:"demopick"};render();},demogo:d=>trialNew(d.v),
 trialcont:()=>{const s0=trialSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("这个存档无法在此版本打开");return;}G=s;G.trial=1;trialEnter();trTrack("trial_continue",{region:(G.demo||{}).r||null});withArt(()=>{AU.startMusic("hub");if(G.ended)UI.ending=endingScene(G);render();});}});
/* the way out: a row at the top of Settings, only in the trial camp (the game stays saved) */
{const _s=settingsHTML;settingsHTML=function(){const h=_s(),r=typeof G!=="undefined"&&G&&G.trial?`<div class="set"><span><b>正在玩四区争霸试玩版</b><small>与主存档分开保存，随时可以继续</small></span><button class="btn sm" data-act="trialexit">返回标题</button></div>`:"";return r?h.replace('<button class="set setguide"',m=>r+m):h;};}
if(typeof ACT!=="undefined")ACT.trialexit=()=>{trTrack("demo_exit",{how:"settings",region:(G.demo||{}).r||null,end:(G.demo||{}).end||null});save();UI.modal=null;UI.slot=null;ACT.restart();};

/* v1.91.578: straight to "which region": the button on the first page, and a link to put in posts (…/muay-thai-moe/#demo) */
if(typeof ACT!=="undefined"){ACT.titletry=()=>{if(!trialOn())return;try{if(ATTRACT.stop)ATTRACT.stop();}catch(e){}try{AU.resume();AU.sfx("level");AU.startMusic("title");}catch(e){}UI.title="menu";UI.modal=null;UI.trFrom=UI.trLink?"link":"title";twGo("trial");};
 try{if(typeof location!=="undefined"&&/(^#|&)demo(&|$)/.test(location.hash||""))setTimeout(()=>{try{if(G||!UI.title||!trialOn())return;UI.trLink=1;history.replaceState(null,"",location.pathname+location.search);ACT.titletry();}catch(e){}},700);}catch(e){}}
/* the invitation letter has a door of its own */
if(typeof ACT!=="undefined")ACT.rgfromletter=()=>{UI.modal=null;UI.tab="fights";UI.fsub="region";save();render();};
