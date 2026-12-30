;/* v1.91.165 — anonymous play statistics (PostHog capture API, no SDK, no cookies).
   Sends only: a random per-browser id, game progress (season/week), feature use, fights, story scenes seen,
   device type, language and version. No names, no save contents. Off when SETTINGS.analytics===false
   or when STATS_KEY is empty. Batches events and flushes with sendBeacon. */
const STATS_KEY="phc_C7kqHmFMTwvFsaAWp7Gk8a88YnibRorqGZMUdMEdejsY";                              /* PostHog project API key (phc_…) — public by design */
const STATS_HOST="https://us.i.posthog.com";     /* EU projects: https://eu.i.posthog.com */
(function(){
  if(typeof window==="undefined")return;
  /* v1.91.41x (Man: "screen out the odd data"): only real players count — no file:// pages, no local servers, no automated browsers (Playwright/Selenium set navigator.webdriver) */
  const on=()=>!!STATS_KEY&&SETTINGS.analytics!==false&&/^https?:$/.test(location.protocol)&&!!location.hostname&&!/localhost|127\.0\.0\.1|\.local$|^\[?::1\]?$/.test(location.hostname)&&!(navigator&&navigator.webdriver);
  const rid=()=>(crypto&&crypto.randomUUID)?crypto.randomUUID():"x"+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  let aid="",first=false;try{aid=localStorage.getItem("mtm_aid")||"";if(!aid){aid=rid();first=true;localStorage.setItem("mtm_aid",aid);}}catch(e){aid=rid();}
  const sid=rid(),t0=Date.now();let lastTab=null,lastTabT=0;let q=[],wk0=null,errs=0,lastSeen=null,timer=null;
  const ua=navigator.userAgent||"";
  const os=/iPhone|iPad|iPod/.test(ua)?"iOS":/Android/.test(ua)?"Android":/Windows/.test(ua)?"Windows":/Mac/.test(ua)?"Mac":/Linux/.test(ua)?"Linux":"Other";
  const inapp=/FBAN|FBAV|Instagram|Line\//.test(ua)?"in-app":"browser";
  const mobile=(window.matchMedia&&matchMedia("(pointer:coarse)").matches)||/Mobi|Android|iPhone/.test(ua);
  const base=()=>{const p={distinct_id:aid,$session_id:sid,v:typeof VERSION!=="undefined"?VERSION:"",lang:window.LANG||"th",
      device:mobile?"mobile":"desktop",os,app:inapp,$screen_width:screen.width,$screen_height:screen.height,$current_url:location.origin+location.pathname,$lib:"mtm"};
    if(typeof G!=="undefined"&&G&&G.player){p.season=G.season||1;p.week=G.week;p.weeks_played=typeof gameWeek==="function"?gameWeek(G):null;p.slot=UI&&UI.slot;p.mode=G.casual?"quick":G.trial?"trial":"story";if(G.demo)p.demo=G.demo.r||null; /* v1.91.587 */if(G.casual)p.girl=G.casual.pick;p.dust=G.dust||0; /* v1.91.435: star dust balance on every event */
      if(G.region){const R=G.region;p.rg_belts=Object.values(R.belts||{}).reduce((x,b)=>x+Object.keys(b||{}).length,0);p.rg_cups=(R.cups||[]).length;p.rg_joined=Object.keys(R.joined||{}).length;} /* v1.91.550 */
      /* the festival that is on: which one, its day, and the stars this save has (none = never opened) — on every event, so any chart can be split by it */
      if(typeof FEV!=="undefined")for(const k in FEV)if(fevOn(k)&&(fevIn(k)||fevOf(G,k))){const L=fevOf(G,k);p.fest=k;p.fest_day=fevDayN(G,k);p.fest_st=L?L.st:null;if(fevDev())p.fest_dev=1;break;}}
    return p;};
  const send=(beacon)=>{if(!q.length)return;const body=JSON.stringify({api_key:STATS_KEY,batch:q});q=[];
    try{if(beacon&&navigator.sendBeacon){navigator.sendBeacon(STATS_HOST+"/batch/",new Blob([body],{type:"text/plain"}));return;}
      fetch(STATS_HOST+"/batch/",{method:"POST",body,headers:{"Content-Type":"text/plain"},keepalive:true}).catch(()=>{});}catch(e){}};
  const track=(event,props)=>{if(!on())return;try{q.push({event,properties:Object.assign(base(),props||{}),timestamp:new Date().toISOString()});
      if(q.length>=20)send();else{clearTimeout(timer);timer=setTimeout(()=>send(),8000);}}catch(e){}};
  window.MTM_STATS={track,flush:()=>send(true),id:()=>aid};
  /* v1.91.550 (Man, 25 Dec): everyone the manager can grow close to — the five, Baiyok and Pailin, and the four regional champions once their chapter is open */
  const FIVE=["kati","mali","rin","ploy","fah"],GIRLS=[...FIVE,"prod_B","pailin"],CHAMPS=["baibua","tabtim","alicia","chaba"];
  const girlIds=()=>typeof G!=="undefined"&&G&&G.region?GIRLS.concat(CHAMPS.filter(id=>G.F&&G.F[id])):GIRLS;
  /* session start + pageview */
  /* v1.91.356 (Man: which channel brings players) — ?ref=tiktok|fb|discord|card|itch… on the link; the first one a player arrives with is kept */
  const ref=(()=>{try{const u=new URL(location.href),r=(u.searchParams.get("ref")||u.searchParams.get("src")||u.searchParams.get("utm_source")||"").toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,24);
    if(r&&!localStorage.getItem("mtm_ref"))localStorage.setItem("mtm_ref",r);if(r){u.searchParams.delete("ref");u.searchParams.delete("src");u.searchParams.delete("utm_source");history.replaceState(null,"",u.pathname+(u.search||"")+u.hash);}return r;}catch(e){return "";}})();
  let ref0="";try{ref0=localStorage.getItem("mtm_ref")||"";}catch(e){}
  /* v1.91.434 (Man, 10 Dec): links posted without ?ref= still get a channel from where the tap came from (fb-auto, line-auto, discord-auto…) */
  const refHost=(()=>{try{return document.referrer?new URL(document.referrer).hostname:"";}catch(e){return "";}})();
  const autoRef=/facebook\.com|fb\.com|fb\.me/.test(refHost)||/FBAN|FBAV/.test(ua)?"fb-auto":/instagram/.test(refHost)||/Instagram/.test(ua)?"ig-auto":/line\.me/.test(refHost)||/Line\//.test(ua)?"line-auto":/discord/.test(refHost)?"discord-auto":/tiktok/.test(refHost)?"tiktok-auto":/google\./.test(refHost)?"google-auto":/itch\.io/.test(refHost)?"itch-auto":/^(x|t)\.co$|twitter/.test(refHost)?"x-auto":refHost&&!/github\.io$/.test(refHost)?"other-auto":"";
  if(!ref0&&autoRef){ref0=autoRef;try{localStorage.setItem("mtm_ref",autoRef);}catch(e){}}
  setTimeout(()=>{let saves=0;try{for(let i=1;i<=3;i++)if(typeof slotKey==="function"&&localStorage.getItem(slotKey(i)))saves++;}catch(e){}
    track("$pageview",{ref,$set_once:{first_seen_v:typeof VERSION!=="undefined"?VERSION:"",first_lang:window.LANG||"th",first_ref:ref0||"(none)"},$set:{lang:window.LANG||"th",device:mobile?"mobile":"desktop",os}});
    track("session_start",{new_player:first,saves,ref:ref||autoRef,first_ref:ref0,referrer:refHost});},1500);
  /* session end */
  /* v1.91.320 (Man, 4 Dec: "where do people stop playing?"): where the player was when the session ended */
  const where=()=>{try{if(typeof UI==="undefined")return {};const g=typeof G!=="undefined"&&G&&G.player;return {rg_trip:g&&G.region&&G.region.trip?G.region.trip.dest:null,rg_final:g&&G.region&&G.region.final?(G.region.final.won?"won":"open"):null,stage:!g?(UI.creator?"creator":"title"):UI.scene?"scene":UI.fight?"fight":UI.modal?"modal":"camp",tab:g?UI.tab:null,modal:UI.modal&&UI.modal.type||null,fest_game:(document.querySelector(".mgame.fxg")||{}).id||null,scene_id:UI.scene&&(UI.scene.sid||UI.scene.id)||null,scene_step:UI.scene&&UI.scene.steps?UI.scene.i+"/"+UI.scene.steps.length:null,creator_tab:UI.creator?(UI.creator.tab||UI.creator.qtab||"quick"):null,mins_in:Math.round((Date.now()-t0)/600)/100,prologue_done:!!(g&&G.flags&&G.flags.stPro),clicks:clicks};}catch(e){return {};}};
  const end=()=>{if(!on())return;track("session_end",Object.assign({minutes:Math.round((Date.now()-t0)/600)/100,weeks_this_session:wk0===null||typeof G==="undefined"||!G?0:Math.max(0,gameWeek(G)-wk0)},where()));send(true);};
  addEventListener("pagehide",end);let hid=0;document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){if(on()&&hid++<4)track("app_hidden",where());send(true);}});
  /* v1.91.434: phones and in-app browsers often close without pagehide, so session_end goes missing — app_hidden (max 4 per session) carries the same "where were they" fields */
  /* v1.91.320: how fast the title screen shows, and what the first taps are (before a game is running) */
  let clicks=0,ready=false;const pre=[];
  const tick=setInterval(()=>{if(ready)return clearInterval(tick);if(document.querySelector('[data-act]')){ready=true;clearInterval(tick);track("title_ready",{load_ms:Math.round(performance.now())});}},250);
  document.addEventListener("click",e=>{const el=e.target&&e.target.closest&&e.target.closest("[data-act]");clicks++;if(!el)return;const g=typeof G!=="undefined"&&G&&G.player;
    if(!g&&pre.length<6){pre.push(el.dataset.act);track("pre_click",{act:el.dataset.act,n:pre.length,s:Math.round((Date.now()-t0)/1000)});}},true);
  /* errors (first 5 per session) */
  addEventListener("error",e=>{if(errs++<5)track("js_error",{msg:String(e.message||"").slice(0,160),src:String(e.filename||"").replace(/.*\//,"")+":"+(e.lineno||0)});});
  /* new game */
  const wrapAct=(k,fn)=>{if(typeof ACT==="undefined"||typeof ACT[k]!=="function")return;const o=ACT[k];ACT[k]=function(d){const r=o.apply(this,arguments);try{fn(d);}catch(e){}return r;};};
  wrapAct("beginNew",i=>track("new_game",{slot:i}));
  /* v1.91.320: the old hooks never fired (avsave is the edit-avatar button, pickslot only asks to overwrite) */
  wrapAct("startGame",()=>{if(typeof G==="undefined"||!G)return;lastSeen=Object.keys(G.seen||{}).length;wk0=gameWeek(G);track("game_start",{diff:G.diff||null});
    const t=setInterval(()=>{if(typeof G==="undefined"||!G){clearInterval(t);return;}if(!UI.scene){clearInterval(t);G.flags=G.flags||{};if(!G.flags.stPro){G.flags.stPro=1;track("prologue_done",{s:Math.round((Date.now()-t0)/1000)});}}},1000);});
  wrapAct("loadslot",()=>{if(typeof G!=="undefined"&&G&&G.player){wk0=gameWeek(G);lastSeen=Object.keys(G.seen||{}).length;track("game_loaded",{weeks:gameWeek(G)});}});
  /* feature use */
  const FEAT={minibag:"minigame",qsgo:"quiz_show",petsopen:"pets",petgo:"pet_play",giftpick:"gift_menu",give:"gift_given",sign:"sign_fighter",
    dmpick:"deathmatch_menu",dmletter:"deathmatch_menu",dmstart:"deathmatch_start",campacts:"camp_activities",date:"date",chat:"chat",tab:"tab",
    evxmas:"xmas_gifts",xgopen:"xmas_gang",xmaswalk:"xmas_walk",xdecget:"xmas_free_decor",xtumgo:"xmas_reindeer",xbget:"xmas_best_card",xdressgo:"xmas_dress"};
  for(const k in FEAT)wrapAct(k,d=>{if(k==="tab"){const now=Date.now();track("tab_open",{tab:d&&d.v,prev:lastTab,prev_s:lastTabT?Math.round((now-lastTabT)/1000):null});lastTab=d&&d.v;lastTabT=now;return;}track("feature",{name:FEAT[k],id:d&&(d.id||d.v)||null});});
  /* v1.91.320: the first fight of a save, which box is opened, codes typed (kind only) */
  if(typeof beginFight==="function"){const ob=beginFight;window.beginFight=beginFight=function(){const r=ob.apply(this,arguments);try{if(typeof G!=="undefined"&&G){G.flags=G.flags||{};if(!G.flags.stF1){G.flags.stF1=1;track("first_fight",{weeks:gameWeek(G)});}}}catch(e){}return r;};}
  wrapAct("gopen",d=>track("feature",{name:"box_"+(d&&d.v||"n")}));
  if(typeof redeemCode==="function"){const orc=redeemCode;window.redeemCode=redeemCode=function(c){const r=orc.apply(this,arguments);try{const u=String(c||"").trim().toUpperCase();track("code",{kind:/^XBEST/.test(u)?"XBEST":/^XCAMP/.test(u)?"XCAMP":/^KRU/.test(u)?"KRU":/^[A-Z0-9]{4,16}$/.test(u)?u:"other"});}catch(e){}return r;};}
  /* v1.91.365 (Man, 8 Dec: "what else can PostHog catch?"): Kru Daeng's tutorial — each step the first time it shows and when it's done (once per save) */
  const RGL=/^(rg|rs|re|rn|rk|br|fc)_/; /* v1.91.550: Kru Daeng's regional lessons */
  if(typeof gtMark==="function"){const om=gtMark;window.gtMark=gtMark=function(k){const had=typeof G!=="undefined"&&G&&G.gtF&&G.gtF[k];const r=om.apply(this,arguments);try{if(!had&&G&&(G.gt||RGL.test(k)))track(RGL.test(k)?"region_lesson":"tutorial_done",{step:k,at:"done",week:G.week});}catch(e){}return r;};}
  if(typeof gtStep==="function"){const os=gtStep;window.gtStep=gtStep=function(){const r=os.apply(this,arguments);try{if(r&&r.k&&typeof G!=="undefined"&&G&&(G.gt||RGL.test(r.k))){G.flags=G.flags||{};const S=G.flags.stGt=G.flags.stGt||{};if(!S[r.k]){S[r.k]=1;track(RGL.test(r.k)?"region_lesson":"tutorial_shown",{step:r.k,at:"shown",week:G.week});}}}catch(e){}return r;};}
  wrapAct("setopt",d=>{if(d&&d.k&&typeof SETTINGS!=="undefined")track("setting",{key:d.k,on:!!SETTINGS[d.k]});});
  /* weekly progress + story scenes (diff of G.seen) */
  if(typeof endWeek==="function"){const ow=endWeek;window.endWeek=endWeek=function(){if(typeof G!=="undefined"&&G){if(wk0===null)wk0=gameWeek(G);if(lastSeen===null)lastSeen=Object.keys(G.seen||{}).length;}const r=ow.apply(this,arguments);
    try{setTimeout(()=>{if(typeof G==="undefined"||!G)return;const w=gameWeek(G);
      const hl={};try{if(typeof heartLv==="function")for(const id of girlIds()){const f=G.F[id];if(f&&f.met&&(f.camp==="player"||!FIVE.includes(id)))hl["heart_"+id]=heartLv(f).lv;}}catch(e){}track("week_end",{...hl,loss_streak:(G.flags&&G.flags.stLs)||0,cash:Math.round(G.cash||0),rep:+(G.rep||0).toFixed(1),beauty:G.camp?G.camp.beauty||0:null,camp_lv:typeof campLevel==="function"?campLevel(G):null,fighters:typeof roster==="function"?roster(G).length:null,merit:typeof GHX!=="undefined"&&GHX.ghSt?GHX.ghSt(G).merit:null,pets:(G.pets||[]).length});
      const ks=Object.keys(G.seen||{});if(lastSeen!==null&&ks.length>lastSeen)ks.slice(lastSeen).slice(0,12).forEach(id=>track("story_scene",{id}));lastSeen=ks.length;
      if(G.ended&&!G.__endSent){G.__endSent=1;track("game_over",{reason:String(G.ended).slice(0,40),weeks:w});}
      if(w%26===0)track("milestone",{weeks:w});},0);}catch(e){}return r;};}
  if(typeof newSeason==="function"){const os2=newSeason;window.newSeason=newSeason=function(){const r=os2.apply(this,arguments);try{track("season_start",{season:(arguments[0]&&arguments[0].season)||(typeof G!=="undefined"&&G&&G.season)});}catch(e){}return r;};}
  if(typeof fightEnd==="function"){const of=fightEnd;window.fightEnd=fightEnd=function(){const U=UI.fight;const r=of.apply(this,arguments);
    try{const b=U&&U.b||{},w=U&&U.F&&U.F.result&&U.F.result.win;const res=w==="A"?"win":w==="B"?"lose":"draw";let ls=0;if(typeof G!=="undefined"&&G){G.flags=G.flags||{};G.flags.stLs=res==="lose"?(G.flags.stLs||0)+1:0;ls=G.flags.stLs;}track("fight",{loss_streak:ls,tier:b.tier||"",result:res,quest:b.ev?String(b.ev).slice(0,20):null,dm:!!b.dm,rounds:b.rounds||null});}catch(e){}return r;};}
  /* v1.91.434 (Man, 10 Dec: "track the parts of the game so we can improve it") */
  /* which scene is playing (EVENTS id), and the prologue line by line so we see where people stop reading */
  if(typeof playScene==="function"){const ops=playScene;window.playScene=playScene=function(steps,done,opts){let id=null;try{for(const e of (typeof EVENTS!=="undefined"?EVENTS:[]))if(e&&e.steps===steps){id=e.id;break;}}catch(e){}
    const r=ops.apply(this,arguments);try{if(UI.scene&&UI.scene.steps){UI.scene.sid=id||(opts&&opts.award?"award":opts&&opts.bg?"bg:"+opts.bg:"misc");UI.scene.t0=Date.now();}}catch(e){}return r;};}
  if(typeof sceneNext==="function"){const osn=sceneNext;window.sceneNext=sceneNext=function(){const r=osn.apply(this,arguments);try{const S=UI.scene;
      if(S&&S.sid==="prologue"&&typeof G!=="undefined"&&G&&!(G.flags&&G.flags.stPro)&&S.i!==S.__li){S.__li=S.i;track("prologue_step",{i:S.i,n:S.steps.length,s:Math.round((Date.now()-(S.t0||t0))/1000)});}}catch(e){}return r;};}
  /* v1.91.451: read the scene BEFORE the skip ends it (after it, UI.scene is already gone and the id came out empty) */
  if(typeof ACT!=="undefined"&&typeof ACT.vskip==="function"){const ovs=ACT.vskip;ACT.vskip=function(){try{const S=UI.scene;track("scene_skip",{id:S&&S.sid||null,at:S&&S.steps?S.i+"/"+S.steps.length:null,sp:S&&S.steps&&S.steps[0]?String(S.steps[0].n==="npc"?S.steps[0].img||"npc":S.steps[0].n||"").slice(0,24):null});}catch(e){}return ovs.apply(this,arguments);};}
  /* the character creator: how long it takes and how much is changed (the step many new players leave at) */
  let cr0=0,crN=0,crRoll=0,crTabs={};
  wrapAct("beginNew",()=>{cr0=Date.now();crN=0;crRoll=0;crTabs={};});
  for(const k of ["cset","ctab","cqtab","crfull","mgrshow","crreset"])wrapAct(k,d=>{crN++;if(k==="ctab"||k==="cqtab")crTabs[d&&d.v]=1;});
  wrapAct("crand",()=>{crRoll++;});
  let gs0=0;
  wrapAct("startGame",()=>{gs0=Date.now();track("creator_done",{s:cr0?Math.round((gs0-cr0)/1000):null,edits:crN,rolls:crRoll,tabs:Object.keys(crTabs).join(",")||null});});
  /* the first "end week" of a new camp, and how long it took to get there */
  if(typeof endWeek==="function"){const ow2=endWeek;window.endWeek=endWeek=function(){try{if(typeof G!=="undefined"&&G){G.flags=G.flags||{};if(!G.flags.stW1&&gameWeek(G)<=2){G.flags.stW1=1;track("first_week_end",{s_since_start:gs0?Math.round((Date.now()-gs0)/1000):null,s_session:Math.round((Date.now()-t0)/1000)});}}}catch(e){}return ow2.apply(this,arguments);};}
  /* every popup in a running game: which one and how long it stayed open */
  let curM=null,curMT=0,mN=0;setInterval(()=>{try{if(typeof UI==="undefined"||typeof G==="undefined"||!G||!G.player)return;const m=UI.modal&&UI.modal.type||null;if(m===curM)return;
    if(curM&&mN++<40)track("modal",{type:curM,s:Math.round((Date.now()-curMT)/1000)});curM=m;curMT=Date.now();}catch(e){}},1000);
  /* v1.91.435 (Man, 10 Dec: "track many points so we know how players behave") */
  const wrapFn=(name,fn)=>{const o=window[name];if(typeof o!=="function")return;window[name]=function(){let pre;try{pre=fn.before?fn.before.apply(this,arguments):null;}catch(e){}const r=o.apply(this,arguments);try{fn.after(r,pre,arguments);}catch(e){}return r;};};
  const nCards=()=>{try{return Object.keys(G.cards||{}).length;}catch(e){return null;}};
  /* every gacha pull: which box, what came out, new or duplicate, star dust left (dust is only ever spent here) */
  for(const [fnName,box] of [["gachaPull","n"],["xmasPull","xmas"],["loyPull","loy"]])
    wrapFn(fnName,{before:()=>({dust:G.dust||0,cards:Object.assign({},G.cards||{})}),
      after:(r,pre)=>{if(!r||!r.id)return;const C=typeof CARDS!=="undefined"&&CARDS[r.id];track("gacha_pull",{box,rarity:C?C.r:null,card:r.id,is_new:!(pre&&pre.cards[r.id]),spent:pre?pre.dust-(G.dust||0):null,dust_left:G.dust||0,cards_owned:nCards()});}});
  /* Christmas: the joy gauge (every gain, the moment it fills), each mini-game's score, the finale */
  const XWHY={"แจกของขวัญ":"gifts","ล้อมจับซานต้าปลอม":"gang","ไล่จับกวางปลอม":"reindeer"};
  const xCamp=()=>{try{return typeof G!=="undefined"&&G&&typeof hofId==="function"?hofId(G):null;}catch(e){return null;}};
  const xL=()=>{try{return typeof xmasOf==="function"&&G?xmasOf(G):null;}catch(e){return null;}};
  wrapFn("xpAdd",{before:()=>{const L=xL();return L?L.pts||0:0;},after:(r,was,a)=>{const L=xL();if(!L||!a[1])return;const now=L.pts||0,max=typeof XP_MAX!=="undefined"?XP_MAX:1300;
    track("xmas_points",{gain:a[1],why:XWHY[a[2]]||String(a[2]||"").slice(0,20),total:now,full:now>=max,days_played:(L.xw||[]).length});
    if(was<max&&now>=max)track("xmas_gauge_full",{total:now,gift_runs:L.runs||0,gang_runs:L.gruns||0,reindeer:L.tumC||0,date:new Date().toISOString().slice(0,10)});}});
  /* v1.91.450: does wearing training cards make fighters grow much faster? Average stat gain per fighter-week, with and without cards, every 4 weeks */
  wrapFn("weekTrain",{after:(r,pre,a)=>{const G0=a[0];if(!G0||G0.casual)return;G0.flags=G0.flags||{};const C=G0.flags.cgr=G0.flags.cgr||{c:0,cn:0,n:0,nn:0,w:gameWeek(G0)};
    for(const f of roster(G0)){if(!f.gains||f.plan.preset==="rest")continue;const g=Object.values(f.gains).reduce((x,v)=>x+(v||0),0);if((f.scards||[]).length){C.c+=g;C.cn++;}else{C.n+=g;C.nn++;}}
    if(gameWeek(G0)-C.w>=4){track("train_growth",{card_avg:C.cn?+(C.c/C.cn).toFixed(3):null,nocard_avg:C.nn?+(C.n/C.nn).toFixed(3):null,card_n:C.cn,nocard_n:C.nn,season:G0.season||1});G0.flags.cgr={c:0,cn:0,n:0,nn:0,w:gameWeek(G0)};}}});
  wrapFn("xmasResult",{after:(r,pre,a)=>{const S=a[0]||{},L=xL();track("xmas_gift_result",{camp:xCamp(),score:S.score||0,tier:L?L.tier:null,best:L?L.best:null,runs:L?L.runs:null,hard:!!S.hard});}});
  /* v1.91.474 (Man): the hard gift game was never tracked; every Christmas result carries the camp id (the same id the leaderboard uses) so scores can be matched to a camp name */
  wrapFn("xmasHardResult",{after:(r,pre,a)=>{const S=a[0]||{},L=xL();track("xmas_hard_result",{camp:xCamp(),score:S.score||0,best:L?L.hb||0:null,runs:L?L.hruns||0:null,decor:typeof xhGot==="function"&&G?xhGot(G):null});}});
  wrapFn("xgFinish",{after:(r,pre,a)=>{const R=a[1]||{},T=typeof xgTier==="function"?xgTier(R.score||0,R.boss):null;
    track("xmas_gang_result",{camp:xCamp(),score:R.score||0,boss_down:!!R.boss,medal:T?T[0]:null,fights_won:(R.log||[]).filter(x=>x&&x.res==="W").length,fights:(R.log||[]).length});}});
  /* v1.91.490 (Man: "track how many played the Christmas finale and how many got the outfits") — fun_new = this run gave the comedy outfits; outfits = how many of the 7 she now has */
  /* v1.91.502: who joins the Christmas event, and how — Kru Nuch's in-game letter or a Discord code */
  wrapFn("xmasRedeem",{before:()=>!!xL(),after:(r,pre)=>{try{if(!pre&&xL())track("xmas_join",{src:window.__xsrc||"code",season:G?G.season||1:null,week:G?G.week:null});}catch(e){}window.__xsrc=null;}});
  wrapFn("xmasFinaleGo",{before:()=>{const L=xL();return [!!(L&&L.fin),!!(L&&L.fun)];},after:(r,pre)=>{const L=xL(),seen=pre&&pre[0],fun0=pre&&pre[1];let n=null;try{n=typeof XFUN_IDS!=="undefined"&&G?XFUN_IDS.filter(id=>xfunOk(G,id)).length:null;}catch(e){}
    track("xmas_finale",{first:!seen,total:L?L.pts||0:null,givers:typeof xmasWalkers==="function"&&G?xmasWalkers(G).length:null,fun_new:!!(L&&L.fun)&&!fun0,has_fun:!!(L&&L.fun),outfits:n});}});
  wrapFn("xfunLetterHTML",{after:()=>{const L=xL();if(!G||!G.flags||G.flags.xfunLetterT)return;G.flags.xfunLetterT=1;track("xmas_fun_letter",{full:!!L&&(L.pts||0)>=(typeof XP_MAX!=="undefined"?XP_MAX:1e9),has_fun:!!(L&&L.fun),started:!!L});}});
  /* v1.91.435 (Man, 10 Dec: "track all of it") — story choices, hearts, money, fight detail, training, cards, side features, progress, performance */
  let ctx=null;
  window.MTM_STATS.ctx=v=>{ctx=v;}; /* v1.91.550: rgd_stats.js says which trip, story or outing a choice belongs to */
  /* 1. story choices: which option, in which scene (and whose date / gift / visit it was) */
  wrapFn("sceneChoose",{before:k=>{const S=UI.scene,c=S&&S.cur&&S.cur.choice;return c?{sid:S.sid||null,i:S.i,n:c.length,t:c[k]&&String(c[k].t||"").slice(0,48)}:null;},
    after:(r,pre,a)=>{if(pre)track("story_choice",{scene:pre.sid,ctx,step:pre.i,pick:+a[0],of:pre.n,text:pre.t});}});
  for(const n of ["dateScene","hospScene"])wrapFn(n,{before:(g,id,v)=>{ctx=n.replace("Scene","")+":"+id;},after:()=>{}});
  if(typeof giftScene==="function")wrapFn("giftScene",{before:id=>{ctx="gift:"+id;},after:()=>{}});
  wrapAct("tab",()=>{ctx=null;});
  /* v1.91.550: outings with Baiyok and Pailin go through their own button and were never counted (the champions' are in rgd_stats.js) */
  wrapFn("xlHang",{before:()=>!!(G&&G.freeUsed),after:(r,used,a)=>{if(used||!G.freeUsed)return;const f=G.F[a[0]];ctx="hang:"+a[0];track("date",{girl:a[0],activity:"hang",heart:f?heartLv(f).lv:null,n:f?f.xlDate||1:1,lover:relState(G,a[0])==="lover"});}});
  wrapFn("decorSetCheck",{before:g=>g?+(g.rep||0).toFixed(1):0,after:(got,was)=>{if(got&&got.length)track("decor_set",{sets:got.join(","),n:got.length,total:Object.keys(G.decorSets||{}).length,rep_before:was,rep_after:+(G.rep||0).toFixed(1)});}}); /* v1.91.550 */
  /* the regional chapter: the invitation, how long its file takes to arrive, and every bout in it */
  wrapFn("regionStart",{before:g=>!!g.region,after:(r,had,a)=>{const g=a[0];if(had||!g.region)return;const R=roster(g),lv=f=>typeof lvOf==="function"?lvOf(f):f.lvl||0,top=R.slice().sort((x,y)=>lv(y)-lv(x))[0];
    track("region_open",{fighters:R.length,best:top?top.id:null,best_lv:top?lv(top):null,best_ovr:top?Math.round(ovr(top.a)*10)/10:null,rep:+(g.rep||0).toFixed(1),camp_lv:campLevel(g),cash:Math.round(g.cash||0),titles:(g.honors||[]).filter(h=>h.kind==="province").length});}});
  if(typeof regionLoad==="function"){const o=regionLoad;let n=0;window.regionLoad=regionLoad=function(){const had=typeof REGION!=="undefined",t=performance.now(),p=o.apply(this,arguments);
    if(!had&&n<4){n++;p.then(()=>{if(n>0){n=99;track("region_load",{ok:true,ms:Math.round(performance.now()-t)});}},e=>track("region_load",{ok:false,ms:Math.round(performance.now()-t),msg:String(e&&e.message||e).slice(0,80)}));}return p;};}
  wrapFn("regionAfterFight",{before:(g,b)=>{const x=b&&b.region||{},R=g&&g.region;if(!R)return null;const k=x.nlfinal?"final":x.nlleg?"legend":x.series?"champ":x.local?"local":x.side?(/^rgef/.test(b.id)?"story_final":/^rge\d/.test(b.id)?"story":"way"):"belt",c=x.series&&R.champ&&R.champ[x.r]||{};
      let n=null;if(k==="belt"&&x.dest){g.flags=g.flags||{};const S=g.flags.stRg=g.flags.stRg||{t:0};S.a=S.a||{};n=S.a[x.dest]=(S.a[x.dest]||0)+1;}return {k,n,w:c.w||0,l:c.l||0,trip:R.trip?R.trip.car:null};},
    after:(r,p,a)=>{if(!p)return;const [g,b,ret,F]=a,x=b.region||{},me=g.F[b.a]||{},op=g.F[b.b]||{},lv=f=>{try{return typeof lvOf==="function"?lvOf(f):f.lvl;}catch(e){return f.lvl||null;}},ov=f=>{try{return Math.round(ovr(f.a)*10)/10;}catch(e){return null;}},rs=F&&F.result||{};
      track("region_fight",{kind:p.k,region:x.r||null,province:x.dest||null,result:ret&&ret.res==="W"?"win":ret&&ret.res==="L"?"lose":"draw",how:String(rs.type||"points").slice(0,30),round:rs.round||(F&&F.round)||null,try_n:p.n,bout_n:x.series||x.lr||null,series_w:x.series?p.w:null,series_l:x.series?p.l:null,member:x.nlfinal||x.nlleg||null,
        fighter:b.a,fighter_lv:lv(me),fighter_ovr:ov(me),fatigue:Math.round(me.fatigue||0),taped:typeof scouted==="function"?!!scouted(b.b):null,opp:String(b.b||"").slice(0,24),opp_lv:lv(op),opp_ovr:ov(op),weeks_in:gameWeek(g)-(g.region.startAbs||0)});}});
  /* 2. relationships: dates, gifts and every heart level gained */
  wrapAct("date",d=>{const f=G.F[d.id];track("date",{girl:d.id,activity:d.v,heart:f&&typeof heartLv==="function"?heartLv(f).lv:null});});
  wrapFn("giveGift",{before:(g,id,it)=>({tier:typeof giftTier==="function"?giftTier(id,it):null,bond:g.F[id]?g.F[id].bond||0:0}),
    after:(r,pre,a)=>{if(!r)return;const f=a[0].F[a[1]];track("gift",{girl:a[1],gift:a[2],reaction:pre&&pre.tier,bond_gain:f&&pre?Math.round((f.bond||0)-pre.bond):null,times_given:f&&f.giftC?f.giftC[a[2]]:null});}});
  setInterval(()=>{try{if(typeof G==="undefined"||!G||!G.player||typeof heartLv!=="function")return;G.flags=G.flags||{};const H=G.flags.stH=G.flags.stH||{};
    const RS=G.flags.stR=G.flags.stR||{};
    for(const id of girlIds()){const f=G.F&&G.F[id];if(!f||!f.met)continue;const lv=heartLv(f).lv;
      /* v1.91.550: who becomes a lover, a promise, an ex or a sworn friend, and from what */
      const st=(typeof relState==="function"&&relState(G,id))||(typeof platonic==="function"&&platonic(G,id)?"friend":"none");if(RS[id]!=null&&RS[id]!==st)track("relation",{girl:id,from:RS[id],to:st,heart:lv,lovers:girlIds().filter(k=>relState(G,k)==="lover").length,harem:!!G.harem,weeks:gameWeek(G)});RS[id]=st;
      if(H[id]==null){H[id]=lv;continue;}if(lv>H[id])track("heart_up",{girl:id,lv,from:H[id],weeks:gameWeek(G)});H[id]=lv;}}catch(e){}},3000);
  /* 3. money: what each tap cost or paid (cash and star dust), and each week's net */
  let wkCash=null;
  if(typeof endWeek==="function"){const ow3=endWeek;window.endWeek=endWeek=function(){const c0=typeof G!=="undefined"&&G?G.cash||0:0,w0=typeof G!=="undefined"&&G?gameWeek(G):null;const r=ow3.apply(this,arguments);
    try{setTimeout(()=>{if(!G||gameWeek(G)===w0)return;const c1=G.cash||0;track("week_money",{start:Math.round(c0),end:Math.round(c1),net:Math.round(c1-c0),loan:G.loan||0,broke:c1<0});},0);}catch(e){}return r;};}
  const SKIP=new Set(["vnext","vchoose","tap","tapstart","fspeed","tab","gskip","skip","cfxskip","settings","setopt","ptab","ctab","sttab","cqtab","trsel","msel","sksel","sksel x","mgre","rsort"]);
  const monied=new Set(),moneyWrap=()=>{if(typeof ACT==="undefined")return;for(const k of Object.keys(ACT)){if(SKIP.has(k)||monied.has(k)||typeof ACT[k]!=="function")continue;monied.add(k);const o=ACT[k];
    ACT[k]=function(d){const g=typeof G!=="undefined"&&G&&G.player?G:null,c0=g?g.cash||0:0,u0=g?g.dust||0:0;const r=o.apply(this,arguments);
      try{if(UI.fight&&UI.fight.stage==="playing"&&UI.fight.__acts!=null)UI.fight.__acts[k]=(UI.fight.__acts[k]||0)+1;
        if(g&&g===G){const dc=Math.round((G.cash||0)-c0),dd=(G.dust||0)-u0;if(dc||dd)track("money",{act:k,id:d&&(d.id||d.v)||null,cash_delta:dc,dust_delta:dd,cash:Math.round(G.cash||0)});}}catch(e){}return r;};}};
  window.MTM_STATS.money=moneyWrap;setTimeout(moneyWrap,50);
  /* 4. fights in detail: how it ended, round, plan and tactics, special moves, cheering, corner care, speed, frame rate */
  let fps=null,raf=0;const fpsLoop=t=>{if(!fps)return;fps.n++;if(fps.last&&t-fps.last>200)fps.long++;fps.last=t;raf=requestAnimationFrame(fpsLoop);};
  if(typeof fightStart==="function"){const ob2=fightStart;window.fightStart=fightStart=function(){const r=ob2.apply(this,arguments);try{const U=UI.fight;if(U){U.__acts={};U.__sp={A:0,B:0};}fps={n:0,long:0,t0:performance.now(),last:0};cancelAnimationFrame(raf);raf=requestAnimationFrame(fpsLoop);}catch(e){}return r;};}
  if(typeof FS!=="undefined"&&FS.special){const osp=FS.special;FS.special=function(sp){try{const U=UI.fight;if(U&&U.__sp&&sp&&U.__sp[sp.side]!=null)U.__sp[sp.side]++;}catch(e){}return osp.apply(this,arguments);};}
  if(typeof fightEnd==="function"){const of2=fightEnd;window.fightEnd=fightEnd=function(){const U=UI.fight;const r=of2.apply(this,arguments);
    try{if(U&&U.F&&U.F.result&&!U.__sent){U.__sent=1;const R=U.F.result,s=fps?(performance.now()-fps.t0)/1000:0,b=U.b||{};
      track("fight_detail",{result:R.win==="A"?"win":R.win==="B"?"lose":"draw",how:String(R.type||"points").slice(0,30),round:R.round||U.F.round||null,rounds:b.rounds||null,tier:b.tier||"",
        plan:U.plan||null,tactics:U.tac?Object.entries(U.tac).map(([k,v])=>k+":"+v).join(",").slice(0,80):null,specials_us:U.__sp?U.__sp.A:null,specials_them:U.__sp?U.__sp.B:null,
        cheered:!!U.cheer,acts:U.__acts?Object.entries(U.__acts).map(([k,v])=>k+":"+v).join(",").slice(0,120):null,speed:UI.speed||1,auto:!!U.auto,seconds:Math.round(s),fps:s>2?Math.round(fps.n/s):null,long_frames:fps?fps.long:null,
        fighter:b.a||null,opp_lv:U.F.B&&U.F.B.f?U.F.B.f.lvl||null:null,opp_vet:U.F.B&&U.F.B.f?+(U.F.B.f.vet||0).toFixed(1):null,opp_lv_shown:(()=>{try{return U.F.B&&U.F.B.f&&typeof lvOf==='function'?lvOf(U.F.B.f):null;}catch(e){return null;}})(),our_lv:U.F.A&&U.F.A.f?U.F.A.f.lvl||null:null});}fps=null;}catch(e){}return r;};}
  /* 5. training: one line per week — the plans picked, intensity, auto-training, new injuries, tiredness */
  if(typeof weekTrain==="function"){const owt=weekTrain;window.weekTrain=weekTrain=function(g){let pre=null;try{pre=roster(g).map(f=>({id:f.id,inj:f.injury||0}));}catch(e){}const r=owt.apply(this,arguments);
    try{const R=roster(g),P={},I={};let auto=0,inj=0,fat=0;for(const f of R){const p=f.plan||{};P[p.preset||"none"]=(P[p.preset||"none"]||0)+1;I[p.intensity||"normal"]=(I[p.intensity||"normal"]||0)+1;if(f.autoTr)auto++;fat+=f.fatigue||0;
        const o=pre&&pre.find(x=>x.id===f.id);if(o&&!o.inj&&f.injury>0)inj++;}
      track("week_training",{fighters:R.length,plans:Object.entries(P).map(([k,v])=>k+":"+v).join(","),intensity:Object.entries(I).map(([k,v])=>k+":"+v).join(","),auto,new_injuries:inj,avg_fatigue:R.length?Math.round(fat/R.length):0});}catch(e){}return r;};}
  /* 6–8. every 4 game weeks: cards in use, camp decor, pets, the regional chapter and Quick Mode progress */
  if(typeof endWeek==="function"){const ow4=endWeek;let snapW=null;window.endWeek=endWeek=function(){const r=ow4.apply(this,arguments);try{setTimeout(()=>{if(!G||!G.player)return;const w=gameWeek(G);if(w%4||w===snapW)return;snapW=w;
      const R=typeof roster==="function"?roster(G):[],sc={};for(const f of R)for(const c of (f.scards||[]))sc[c]=(sc[c]||0)+1;const rg=G.region||{};
      track("snapshot",{weeks:w,cards_owned:nCards(),train_cards:Object.keys(sc).join(",").slice(0,200),train_cards_used:Object.values(sc).reduce((a,b)=>a+b,0),
        decor_unlocked:G.decorUnlocks?Object.keys(G.decorUnlocks).length:0,decor_spent:G.decorSpent||0,decor_own:G.decorUnlocks?Object.values(G.decorUnlocks).reduce((n,x)=>n+(x||[]).length,0):0,decor_sets:Object.keys(G.decorSets||{}).length,pets:(G.pets||[]).length,camp_lv:typeof campLevel==="function"?campLevel(G):null,
        staff:G.staff?Object.keys(G.staff).length:null,region_joined:rg.joined?Object.keys(rg.joined).length:0,region_champ:!!rg.champ,region_final:!!rg.final,region_ep:rg.ep||null,
        quick_girl:G.casual?G.casual.pick:null,quick_fail:G.casual?G.casual.fail||0:null,ghost_on:!!(G.gh&&G.gh.on),shrine:!!(G.gh&&G.gh.shrine)});
        /* v1.91.525: how each of our fighters is being built — stats, style, trait and skills, once every 4 game weeks */
        try{for(const f of R.filter(x=>x&&x.camp==="player").slice(0,8)){const a=f.a||{},top=Object.keys(a).filter(k=>typeof a[k]==="number").sort((x,y)=>a[y]-a[x]).slice(0,3);const sk=f.skills||{};
          const P={fighter:f.id,weeks:w,lv:typeof lvOf==="function"?lvOf(f):null,ovr:typeof ovr==="function"?Math.round(ovr(a)*10)/10:null,top3:top.join(","),style:typeof mainStyle==="function"?mainStyle(f):null,
            trait:typeof traitOf==="function"?traitOf(f):null,trait_lv:f.trLv||null,skills:Object.keys(sk).filter(k=>sk[k]>0).map(k=>k+":"+sk[k]).join(",").slice(0,300),skill_pts:Object.values(sk).reduce((x,y)=>x+(y||0),0),
            sp_left:f.sp||0,equip:(f.equip||[]).join(",").slice(0,120),fatigue:Math.round(f.fatigue||0),season:G.season||1};
          for(const k of Object.keys(a))if(typeof a[k]==="number")P["a_"+k]=Math.round(a[k]*10)/10;track("fighter_build",P);}}catch(e){}},0);}catch(e){}return r;};}
  /* 7. side features opened or used */
  const FEAT2={ecor:"decor_open",ecorbuyok:"decor_buy",campact:"camp_action",hosp:"hospital_visit",scout:"scout_tape",buyfac:"facility_buy",hirestaff:"staff_hire",firestaff:"staff_fire",
    loanyes:"loan_take",repayloan:"loan_repay",merchbuy:"merch_buy",outfit:"outfit",trait:"trait",trup:"trait_up",learn:"skill_learn",coachall:"coach_all",autotr:"auto_train",preset:"train_preset",
    intensity:"train_intensity",staffcourse:"staff_course",newseason:"new_season",ghtalk:"ghost_talk",ghgift:"ghost_gift",ghhelp:"ghost_help",ghcheer:"ghost_cheer",petren:"pet_rename",
    showcase:"showcase",xshowAsk:"xshow_ask",xshowGo:"xshow_send",contestone:"camp_contest",album:"album",trophy:"trophy",souvpick:"souvenir",equip:"equip_card",rambook:"rambook",gacha:"gacha_open"};
  setTimeout(()=>{for(const k in FEAT2)wrapAct(k,d=>track("feature",{name:FEAT2[k],id:d&&(d.id||d.v)||null,v:d&&d.id&&d.v!=null?String(d.v).slice(0,60):null}));},60); /* v1.91.525: v = which skill / trait / card / facility, so we can see how players build fighters */
  /* 9. performance: device capacity once a session, and the page's frame rate on the camp screen once a minute (first 5 minutes) */
  setTimeout(()=>{try{const nc=navigator.connection||{};track("device_info",{mem_gb:navigator.deviceMemory||null,cpus:navigator.hardwareConcurrency||null,net:nc.effectiveType||null,save_data:!!nc.saveData,dpr:window.devicePixelRatio||1,
      w:innerWidth,h:innerHeight,ui2:document.documentElement.classList.contains("ui2"),heap_mb:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null});}catch(e){}},4000);
  let pN=0;const pT=setInterval(()=>{if(++pN>5)return clearInterval(pT);if(document.hidden||(typeof UI!=="undefined"&&UI.fight))return;let n=0,lg=0,last=0;const t0=performance.now();
    const f=t=>{n++;if(last&&t-last>200)lg++;last=t;if(t-t0<3000)requestAnimationFrame(f);else track("perf",{fps:Math.round(n/3),long_frames:lg,stage:typeof G!=="undefined"&&G&&G.player?(UI.scene?"scene":UI.modal?"modal":"camp"):"title",tab:typeof UI!=="undefined"?UI.tab:null});};requestAnimationFrame(f);},60000);
  /* acts defined by files loaded after this one (online.js, ui2.js) */
  setTimeout(()=>{const LATE={hofopen:"hof_open",hofon:"hof_join",hofoff:"hof_leave",lbon:"lb_show",lboff:"lb_hide",fbsend:"feedback_sent",quickmode:"quick_mode_open",qout:"quick_mode_leave"};
    for(const k in LATE)wrapAct(k,()=>track("feature",{name:LATE[k]}));},0);
})();
