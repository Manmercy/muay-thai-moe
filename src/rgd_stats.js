/* v1.91.550 (Man, 25 Dec: "keep detailed stats, above all in the regional tier") — anonymous play statistics for the regional chapter.
   Ships last inside region.js, because the chapter's own functions only exist once that file has loaded (stats.js runs long before it, so none of
   the regional buttons were ever counted). Reads the game, never changes it: the only thing kept in the save is G.flags.stRg (a few counters).
   Events: region_step · region_belt · region_cup · region_champ · region_trip · region_tap · region_story · region_final · region_duel · region_folk ·
   region_road (events, stops, skip) · region_mini · region_two · region_camp (branches, rookies' licences) · region_state (one full line every 4 game weeks) · date (activity "hang") · champ_offer / champ_join.
   The bouts themselves (region_fight) and the opening are sent from stats.js. */
(function(){
  if(typeof window==="undefined"||!window.MTM_STATS||!MTM_STATS.track||typeof REGION==="undefined")return;
  const S=window.MTM_STATS,track=S.track,E=(f,d)=>{try{return f();}catch(e){return d===undefined?null:d;}};
  const g=()=>typeof G!=="undefined"&&G&&G.region?G:null,wk=()=>E(()=>gameWeek(G)),inWk=()=>E(()=>gameWeek(G)-(G.region.startAbs||0));
  const F=()=>{G.flags=G.flags||{};return G.flags.stRg=G.flags.stRg||{t:0};};
  /* call fn before / after a method or a global function of the chapter; a mistake here must never reach the game */
  const on=(o,k,fn)=>{const f=o&&o[k];if(typeof f!=="function")return;o[k]=function(){let pre=null;try{pre=fn.before?fn.before.apply(this,arguments):null;}catch(e){}const r=f.apply(this,arguments);try{fn.after&&fn.after.call(this,r,pre,arguments);}catch(e){}return r;};};
  const lvl=f=>E(()=>typeof lvOf==="function"?lvOf(f):f.lvl);

  /* ---------- 1. what the chapter looks like now, and what changed since the last look ---------- */
  const snap=()=>{const R=G.region,o={gala:R.galaDone?1:0,ed:R.edition||1,belts:{},champ:{},visit:{},cups:(R.cups||[]).slice(),offers:(R.offers||[]).slice(),sign:R.joinPend?R.joinPend.cid:null,joined:Object.keys(R.joined||{}),ep:{},way:Object.keys((R.way&&R.way.done)||{}),two:Object.fromEntries(Object.entries(R.two||{}).map(([k,x])=>[k,x&&x.s||null])),fin:R.final?(R.final.won?"won":"open"):null};
    for(const r of RG_ORDER){for(const p in (R.belts||{})[r]||{})o.belts[p]=r;const c=(R.champ||{})[r]||{};o.champ[r]=c.state||"locked";o.visit[r]=c.visit||null;const s=(R.ep||{})[r];if(s){for(const k in s.done||{})o.ep[r+"."+k]=1;if(s.fin)o.ep[r+".fin"]=1;if(s.inv)o.ep[r+".invite"]=1;}}return o;};
  let ref=null,last=null;
  const look=()=>{const G0=g();if(!G0||!G0.player){ref=null;return;}const n=snap();if(ref!==G0){ref=G0;last=n;return;}const o=last;last=n;const R=G0.region,w={weeks_in:inWk()};
    if(n.ed!==o.ed)track("region_step",{step:"edition",n:n.ed,...w});
    if(n.gala&&!o.gala)track("region_step",{step:"gala",...w});
    for(const p in n.belts)if(!o.belts[p]&&!(G0.demo&&!F().t))/* the two belts a demo camp is lent are not wins */track("region_belt",{province:p,region:n.belts[p],belts_total:Object.keys(n.belts).length,belts_region:Object.values(n.belts).filter(x=>x===n.belts[p]).length,tries:(F().a||{})[p]||1,trips:F().t,...w});
    for(const r of RG_ORDER){const c=(R.champ||{})[r]||{};if(n.champ[r]!==o.champ[r])track("region_champ",{region:r,girl:RG_CID0[r],from:o.champ[r],to:n.champ[r],wins:c.w||0,losses:c.l||0,series_lost:c.tries||0,fighter:c.fid||null,...w});
      if(n.visit[r]!==o.visit[r])track("region_champ",{region:r,girl:RG_CID0[r],visit:n.visit[r],...w});}
    for(const r of n.cups)if(!o.cups.includes(r))track("region_cup",{region:r,n:n.cups.length,trips:F().t,...w});
    for(const c of n.offers)if(!o.offers.includes(c))track("champ_offer",{girl:c,weeks_in:w.weeks_in,cash:Math.round(G0.cash||0)});
    if(n.sign&&n.sign!==o.sign)track("champ_sign",{girl:n.sign,cash_left:Math.round(G0.cash||0),...w});
    for(const c of n.joined)if(!o.joined.includes(c))track("champ_join",{girl:c,n:n.joined.length,...w});
    for(const k in n.ep)if(!o.ep[k]){const [r,id]=k.split(".");track("region_story",{region:r,ep:id,result:id==="invite"?"invite":"won",...w});}
    for(const k of n.way)if(!o.way.includes(k))track("region_scene",{id:k,...w});
    for(const c in n.two)if(n.two[c]!==o.two[c])track("region_two",{girl:c,from:o.two[c]||null,to:n.two[c],...w}); /* two at once: calm · away · … (rgd_charm.js) */
    if(n.fin&&n.fin!==o.fin)track("region_final",{at:n.fin,tries:R.final.tries||0,...w});};
  if(typeof save==="function")on(window,"save",{after:look});
  setInterval(()=>{try{look();}catch(e){}},3000);

  /* ---------- 2. trips: where, who goes, what it costs, how long the drive holds the player ---------- */
  on(REGION,"book",{before:()=>({cash:G.cash}),after:(r,pre,a)=>{if(!r||!r.ok)return;const T=G.region.trip||{},me=G.F[a[2]]||{},D=ROAD_DEST[a[1]]||{},f=F();f.t++;f.last=wk();
    track("region_trip",{at:"book",n:f.t,province:a[1],region:D.r||null,kind:T.local?"local":"belt",try_n:((f.a||{})[a[1]]||0)+1,cost:T.cost,cash_left:Math.round(G.cash||0),car:T.car||null,now:!!a[3],quick:!!T.quick,fighter:a[2],fighter_lv:lvl(me),fatigue:Math.round(me.fatigue||0),
      party:(T.party||[]).join(","),party_n:(T.party||[]).length,coach:!T.noCoach,weeks_in:inWk()});}});
  on(REGION,"cancel",{after:r=>{if(r)track("region_trip",{at:"cancel",weeks_in:inWk()});}});
  if(typeof ROAD!=="undefined"&&typeof ROAD.open==="function"){const o=ROAD.open;ROAD.open=function(dest,opts){const t=Date.now();try{S.ctx("trip:"+dest);if(opts&&typeof opts.onArrive==="function"){const cb=opts.onArrive;opts={...opts,onArrive:function(){try{track("region_trip",{at:"arrive",province:dest,road_s:Math.round((Date.now()-t)/1000),weeks_in:inWk()});}catch(e){}return cb.apply(this,arguments);}};}}catch(e){}return opts===undefined?o.call(this,dest):o.call(this,dest,opts);};}
  /* v1.91.587 (Man, 29 Dec: "is every part of the chapter counted, the demo too?"): what happens on the road — the event and the answer, each stop played or passed, "skip" */
  if(typeof ROAD!=="undefined"){const live=S=>S&&S.phase==="drive"&&!S.demo,road=(S,at,p)=>track("region_road",{at,province:S.dest,region:S.r,car:S.plan&&S.plan.car||null,...p,weeks_in:inWk()});
    on(ROAD,"rtEvGo",{before:function(){const S=this.st,V=live(S)&&S.ev;return V&&V.ask?{id:V.E.i,pet:V.pet||null,at:V.at,cash:G.cash}:null;},after:function(r,pre,a){const S=this.st,V=pre&&S&&S.ev,j=+a[0];if(!V)return;
      if(pre.pet)road(S,"pet",{id:pre.pet,pick:j,adopted:j<((typeof PET_NAMES!=="undefined"&&PET_NAMES[pre.pet])||[]).length});else if(V.at!==pre.at)road(S,"event",{id:pre.id,pick:j,of:V.E.o.length,cash_delta:Math.round(G.cash-pre.cash)});}});
    on(ROAD,"rtPaid",{after:function(r,pre,a){if(live(this.st))road(this.st,"stop",{id:a[1],result:"play",n:(a[0]||{}).n||0,coin:Math.round((a[0]||{}).coin||0)});}});
    on(ROAD,"act",{before:function(a){const S=this.st;if(!live(S))return;if(a==="pass")road(S,"stop",{id:(S.marks[S.s]||{}).g||null,result:"pass"});else if(a==="skip")road(S,"skip",{pct:Math.round((S.f||0)*100)});}});}
  on(window,"rlBeg",{before:()=>{S.ctx("beg");}}); /* "take us travelling!": the answer itself is a story_choice */
  /* the champions' own mini-games inside their stories (on the map they are stages: mg_stage) */
  for(const [id,o,k] of [["massage",typeof RG_MAS!=="undefined"&&RG_MAS,1],["rocket",typeof RG_RKT!=="undefined"&&RG_RKT,0],["sail",typeof RG_SAIL!=="undefined"&&RG_SAIL,0],["sing",typeof RG_SING!=="undefined"&&RG_SING,0]])if(o&&typeof o.open==="function"){const f=o.open;o.open=function(){const a=[...arguments],cb=a[k],t=Date.now();
    if(typeof cb==="function"&&!(typeof MGR!=="undefined"&&MGR.on))a[k]=function(q){try{track("region_mini",{game:id,score:typeof q==="number"?+q.toFixed(2):q==null?null:+!!q,s:Math.round((Date.now()-t)/1000),weeks_in:inWk()});}catch(e){}return cb.apply(this,arguments);};return f.apply(this,a);};}
  let tripT=0;on(REGION,"hotel",{before:()=>{tripT=Date.now();}});
  on(REGION,"home",{before:(G0,T)=>T,after:(r,T)=>{if(!T||!T.shopDone||T.__stH)return;T.__stH=1;track("region_trip",{at:"home",province:T.dest,won:!!T.won,town_s:tripT?Math.round((Date.now()-tripT)/1000):null,weeks_in:inWk()});}});

  /* ---------- 3. the champions' own stories, their games, and time spent with each of them ---------- */
  const story=(name,at)=>{const o=window[name];if(typeof o!=="function")return;window[name]=function(){const a=[...arguments];try{const p=at(a),f=F(),k=p.r+"."+p.id;f.e=f.e||{};const n=f.e[k]=(f.e[k]||0)+1;S.ctx("story:"+k);track("region_story",{region:p.r,ep:p.id,result:"start",try_n:n,weeks_in:inWk()});
      const cb=a[p.cb];a[p.cb]=function(){try{const s=(G.region.ep||{})[p.r]||{};if(!(p.id==="fin"?s.fin:(s.done||{})[p.id]))track("region_story",{region:p.r,ep:p.id,result:"not_yet",lost:((p.e||{}).__lost||[]).length,way:p.e&&p.e.__way?String(p.e.__way.t||"").slice(0,48):null,try_n:n,weeks_in:inWk()});}catch(e){}return cb&&cb.apply(this,arguments);};}catch(e){}return o.apply(this,a);};};
  story("epRun",a=>({e:a[2],id:a[2].id,r:a[3],cb:4}));story("epFinal",a=>({id:"fin",r:a[1],cb:2}));
  if(typeof DUEL!=="undefined"&&typeof DUEL.open==="function"){const o=DUEL.open;DUEL.open=function(r,practice,after){const t=Date.now();return o.call(this,r,practice,function(res){try{track("region_duel",{region:r,girl:RG_CID0[r],practice:!!practice,finished:!!res,wins:res?res.w:null,losses:res?res.l:null,s:Math.round((Date.now()-t)/1000)});}catch(e){}return after&&after.apply(this,arguments);});};}
  on(window,"rfAfter",{after:(r,pre,a)=>track("region_folk",{region:a[1],girl:a[3],won:!!a[4]})});
  on(REGION,"hangC",{before:G0=>!!G0.freeUsed,after:(r,used,a)=>{if(used||!a[0].freeUsed)return;const f=a[0].F[a[1]];S.ctx("hang:"+a[1]);track("date",{girl:a[1],activity:"hang",heart:E(()=>heartLv(f).lv),n:(a[0].region.hangI||{})[a[1]]||1,lover:REGION.isLovC(a[0],a[1])});}});
  on(REGION,"confSteps",{after:(r,pre,a)=>track("confess_ask",{girl:a[1],n:(a[0].region.confN||{})[a[1]]||1,heart:E(()=>heartLv(a[0].F[a[1]]).lv)})});

  /* ---------- 4. the underground final ---------- */
  on(REGION,"finalEnd",{before:()=>{const f=G.region.final,v=Object.values(f.cur||{});return {wins:v.filter(x=>x==="W").length,losses:v.filter(x=>x==="L").length,beat_ladda:(f.cur||{}).ladda==="W",prep:f.prep||null,lineup:Object.entries(f.line||{}).map(([k,x])=>k+":"+x+":"+((f.cur||{})[k]||"-")).join(",").slice(0,160)};},
    after:(r,pre)=>track("region_final",{at:"night_end",...pre,won:!!G.region.final.won,tries:G.region.final.tries||0,weeks_in:inWk()})});

  /* ---------- 5. branch camps and rookies ---------- */
  const camp=(name,what,p)=>on(window,name,{after:(r,pre,a)=>{if(r)track("region_camp",{what,...p(a),cash_left:Math.round(G.cash||0),weeks_in:inWk()});}});
  camp("brBuy","branch_open",a=>({region:a[1],spot:a[2],n:brList(G).length}));camp("brFacBuy","branch_build",a=>({region:a[1],id:a[2]}));camp("brHire","branch_hire",a=>({region:a[1],id:a[2]}));camp("brFire","branch_fire",a=>({region:a[1],id:a[2]}));
  camp("brOrdSet","branch_order",a=>({region:a[1],id:a[3]||"none"}));camp("brVisit","branch_visit",a=>({region:a[1],girl:a[2]}));camp("rkExam","coach_licence",a=>({girl:a[1],lv:(G.F[a[1]]||{}).ml||null}));

  /* ---------- 6. taps: which doors of the chapter players open (and which they never find) ---------- */
  const TAP={rgtravel:"map",rgplan:"province",rgtravelto:"province",rgstep:"plan_step",rghow:"how_to_win",rgser:"champ_page",rgsgo:"champ_accept",rgvisit:"champ_visit",rgduel:"duel_again",rgfinopen:"region_page",rgtier:"difficulty",rgquick:"quick_trip",rgfprep:"final_prep",rgfline:"final_board",rgfgo:"final_go",rgfforfeit:"final_forfeit",rgfagain:"final_again",rglegopen:"legend_page",rglego:"legend_go",
    lbgo:"limit_break",rgjoin:"champ_sign",rgbreak:"break_up",brtour:"branch_tour",bropen:"branch_page",brtab:"branch_tab",rkset:"rookie_mentor",rkstaff:"rookie_coach",rknone:"rookie_daeng",rkfoc:"rookie_plan",rkopen:"rookie_notice",rktake:"rookie_take",rkback:"rookie_back",rkrel:"rookie_release"};
  for(const k in TAP)on(ACT,k,{after:(r,pre,a)=>{const d=a[0];track("region_tap",{name:TAP[k],id:d&&(d.v||d.id)||null,k:d&&d.k||null});}});
  on(ACT,"rgchat",{after:(r,pre,a)=>track("feature",{name:"chat",id:a[0]&&a[0].v||null,v:null})});
  if(S.money)S.money(); /* the cash and star-dust log now covers the chapter's buttons too */

  /* ---------- 7. one full line every 4 game weeks: how far, who is in the camp, how long since the last trip ---------- */
  on(REGION,"weekly",{after:(r,pre,a)=>{const G0=a[0];if(!G0||G0!==G||G0.casual)return;const w=gameWeek(G0),f=F();if(w%4||f.sw===w)return;f.sw=w;const R=G0.region,n=snap(),mine=roster(G0),top=mine.slice().sort((x,y)=>(lvl(y)||0)-(lvl(x)||0))[0];
    const P={weeks_in:inWk(),trips:f.t,since_trip:f.last!=null?w-f.last:null,trip_booked:R.trip?R.trip.dest:null,cups:n.cups.join(","),cups_n:n.cups.length,joined:n.joined.join(","),joined_n:n.joined.length,offers:n.offers.join(","),lovers:Object.keys(R.lov||{}).join(","),exes:Object.keys(R.ex||{}).join(","),
      stories:Object.keys(n.ep).length,scenes:n.way.length,final:n.fin,final_tries:R.final?R.final.tries||0:0,tier:R.tier||null,edition:R.edition||1,cash:Math.round(G0.cash||0),rep:+(G0.rep||0).toFixed(1),camp_lv:E(()=>campLevel(G0)),fighters:mine.length,best:top?top.id:null,best_lv:top?lvl(top):null,
      rookies:E(()=>rkList(G0).length),branches:E(()=>brList(G0).length)};
    for(const r of RG_ORDER){P["belts_"+r]=Object.values(n.belts).filter(x=>x===r).length;P["champ_"+r]=n.champ[r];P["bond_"+RG_CID0[r]]=G0.F[RG_CID0[r]]?Math.round(((R.joined||{})[RG_CID0[r]]?G0.F[RG_CID0[r]].bond:(R.meet||{})[RG_CID0[r]])||0):null;}
    track("region_state",P);}});
  look();
})();
