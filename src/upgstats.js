/* v1.91.504 (Man, 18 Dec: "ติด PostHog ให้ละเอียดกับฟีเจอร์ใหม่") — play statistics for the big upgrade.
   Sends through MTM_STATS.track (stats.js), so it follows the same rules: anonymous id, no names, off for local/automated pages
   and when the player turns statistics off. Every event carries upg:1 plus the feature name in `feat`.
   Events: feat_view · sp_unlock · sp_tut · dream_start/bout/boon/fork/quick/wake/end · raid_start/round/end ·
   league_fight · pvp_find/fight · shop_buy/shop_view · arc_done · story_replay */
(function(){
  if(typeof window==="undefined")return;
  const T=(ev,p)=>{try{if(window.MTM_STATS&&typeof upgOn==="function"&&upgOn())MTM_STATS.track(ev,Object.assign({upg:1,gw:typeof gameWeek==="function"&&typeof G!=="undefined"&&G?gameWeek(G):null},p||{}));}catch(e){}};
  window.upgTrack=T;
  const sty=f=>{try{return fightStyle(f);}catch(e){return null;}};
  const ov=f=>{try{return Math.round(ovr(f.a)*10)/10;}catch(e){return null;}};
  const team=ids=>(ids||[]).map(id=>G.F[id]).filter(Boolean);
  const avg=a=>a.length?Math.round(a.reduce((s,x)=>s+(x||0),0)/a.length*10)/10:null;
  /* wrap a global function declaration; extra(ret,args,before) runs after the original */
  const wrapFn=(name,pre,post)=>{const o=window[name];if(typeof o!=="function")return;
    window[name]=function(){let b;try{b=pre?pre.apply(this,arguments):null;}catch(e){}const r=o.apply(this,arguments);
      try{if(r&&typeof r.then==="function")r.then(v=>{try{post&&post(v,arguments,b);}catch(e){}});else post&&post(r,arguments,b);}catch(e){}return r;};};
  const wrapAct=(k,fn)=>{if(typeof ACT==="undefined"||typeof ACT[k]!=="function")return;const o=ACT[k];ACT[k]=function(d){let b;try{b=fn.pre?fn.pre(d):null;}catch(e){}const r=o.apply(this,arguments);try{(fn.post||fn)(d,b);}catch(e){}return r;};};

  /* ---------- which screen of which feature was opened ---------- */
  const FEAT={dream:"dream",raid:"raid",ladder:"league",ladres:"league",pvp:"pvp",pvpres:"pvp",sptut:"tutorial",shop:"shop",arcmap:"story_map",arc:"arc_card",spark:"card_spark"};
  let lastModal=null,lastSub=null,seenLog=null,lastArc=null;
  const watch=()=>{try{if(typeof G==="undefined"||!G||!G.player||!upgOn())return;
    const m=UI.modal&&UI.modal.type||null;
    if(m!==lastModal){lastModal=m;if(m&&FEAT[m]){const p={feat:FEAT[m],screen:m};
        if(m==="dream"){const D=drS(G);p.in_run=!!(D.run&&!D.run.done);p.lvl=D.lvl||1;}
        if(m==="shop")p.cur=UI.modal.cur||null;if(m==="ladder")p.tab=UI.ladTab||null;if(m==="arcmap")p.from=UI.arcFrom||"other";if(m==="sptut")p.mode=UI.modal.k||null;
        T("feat_view",p);}}
    const sub=UI.tab==="fights"?UI.fsub:null;if(sub!==lastSub){lastSub=sub;if(sub==="sp")T("feat_view",{feat:"special_hub",screen:"fights_sp"});}
    /* dream bouts: every new line in the run log is one bout */
    const R=typeof drS==="function"?drS(G).run:null;
    if(R&&R.log){const k=(R.seed||0)+":"+R.log.length;if(seenLog===null||seenLog.seed!==R.seed){seenLog={seed:R.seed,n:R.log.length};}
      else if(R.log.length>seenLog.n){R.log.slice(0,R.log.length-seenLog.n).reverse().forEach(e=>{const F=drFloors(R)[e.fl]||{};const f=G.F[e.id]||{};
          T("dream_bout",{feat:"dream",lvl:R.lvl,floor:e.fl+1,part:(F.ch|0)+1,boss:!!F.boss,school:F.sch||null,win:!!e.win,style:sty(f),ovr:ov(f),hp_left:Math.round((R.hp[e.id]||0)*100),practice:!!R.practice,wager:!!R.wager,quick:!!R.quick});});
        seenLog.n=R.log.length;}}
    else seenLog=null;
    /* story arcs finished */
    if(typeof saCurArc==="function"){const a=saCurArc(G);if(lastArc!==null&&a!==lastArc&&typeof saArcDone==="function"&&saArcDone(G,lastArc))T("arc_done",{feat:"story",arc:lastArc,next:a,season:G.season});lastArc=a;}
  }catch(e){}};
  if(typeof render==="function"){const o=render;window.render=render=function(){const r=o.apply(this,arguments);watch();return r;};}

  /* ---------- special arena: unlocks and lessons ---------- */
  wrapFn("spU",G0=>G0&&G0.spU?Object.assign({},G0.spU):{},(U,a,before)=>{if(!U||!before)return;for(const k of ["lad","raid","league","pvp"])if(U[k]!=null&&before[k]==null&&(k!=="lad"||typeof dreamOn!=="function"||dreamOn()))T("sp_unlock",{feat:k==="lad"?"dream":k,mode:k,at_gw:U[k]});});
  wrapAct("sptutnext",{pre:()=>UI.modal&&UI.modal.k,post:(d,k)=>T("sp_tut",{feat:"tutorial",mode:k,step:UI.modal&&UI.modal.type==="sptut"?UI.modal.i:"done"})});

  /* ---------- Grandpa's dream ---------- */
  wrapFn("drStart",null,(R,a)=>{if(!R||R.__tk)return;R.__tk=1;const ts=team(R.team);T("dream_start",{feat:"dream",lvl:R.lvl,practice:!!R.practice,team:ts.map(f=>f.id).join(","),styles:ts.map(sty).join(","),ovr_avg:avg(ts.map(ov)),best:(drS(G).best||{})[R.lvl]||0});});
  wrapFn("drTake",(G0,k)=>{const R=drS(G0).run;return R?{floor:R.floor}:null;},(r,a,b)=>{if(b)T("dream_boon",{feat:"dream",boon:a[1],floor:b.floor+1});});
  wrapAct("drskip",{pre:()=>{const R=drS(G).run;return R&&R.pick?R.floor:null;},post:(d,f)=>{if(f!=null)T("dream_boon",{feat:"dream",boon:"skip",floor:f+1});}});
  wrapFn("drFork",(G0,v)=>{const R=drS(G0).run;return R?R.floor:null;},(r,a,f)=>T("dream_fork",{feat:"dream",choice:a[1],floor:f!=null?f+1:null}));
  wrapFn("drQuick",G0=>{const R=drS(G0).run;return R?R.floor:null;},(r,a,f)=>{const R=drS(G).run;T("dream_quick",{feat:"dream",from:f!=null?f+1:null,to:R?R.floor+1:null});});
  wrapAct("drwake",{pre:()=>({ask:!!UI.drWakeAsk,R:drS(G).run}),post:(d,b)=>{if(b&&b.R&&!b.R.done)T("dream_wake",{feat:"dream",step:b.ask?"confirm":"ask",floor:b.R.floor+1,lvl:b.R.lvl});}});
  wrapFn("drEnd",G0=>{const R=drS(G0).run;return R&&!R.done?{lvl:R.lvl,practice:!!R.practice,boons:R.boons.length,floor:R.floor,team:R.team.length,asleep:Object.keys(R.sleep||{}).length,wake:!!UI.drWakeAsk||false}:null;},
    (r,a,b)=>{if(!b)return;const R=drS(G).run||{},res=R.res||{};T("dream_end",{feat:"dream",result:a[1]?"clear":"lose",lvl:b.lvl,practice:b.practice,floors:R.won||0,reached:b.floor+1,boons:b.boons,asleep:b.asleep,coins:res.coins||0,dust:res.dust||0,story:res.story!=null,unlock:res.unlock||null,title:res.title||null});});

  /* ---------- tag-team raid ---------- */
  wrapFn("rdStart",null,(S)=>{if(!S)return;const ts=(S.party||[]).map(x=>G.F[x.id||x]).filter(Boolean);const R=rdS(G);T("raid_start",{feat:"raid",boss:S.boss,party:ts.length,styles:ts.map(sty).join(","),ovr_avg:avg(ts.map(ov)),try_n:R.tries,tries_max:rdMax(R)});});
  wrapAct("rdgo1",d=>{const S=UI.raid;if(S)T("raid_round",{feat:"raid",boss:S.boss,round:S.round||null,live:d&&d.v==="live",id:UI.raid.sel||null});});
  wrapFn("rdEnd",null,(r,a)=>{const S=UI.raid;if(!S)return;T("raid_end",{feat:"raid",boss:S.boss,win:!!a[1],stars:a[1]?rdStars(S):0,score:S.score||0,pb:!!S.pb,rounds:S.round||null,coins:S.coins||0});});

  /* ---------- monthly league ---------- */
  wrapFn("ladResult",null,(r,a)=>{const fl=a[0]||{},res=a[1]||{},picks=a[2]||[];const ts=team(picks);
    T("league_fight",{feat:fl.monthly?"league":"ladder",floor:fl.n,monthly:!!fl.monthly,relay:!!fl.relay,win:!!res.win,stars:ladStarsOf(fl,res),ko:!!res.ko,lost:res.lost||0,picks:ts.length,styles:ts.map(sty).join(","),ovr_avg:avg(ts.map(ov)),live:!!UI.__ladLive});});
  wrapAct("ladgo",{pre:d=>{UI.__ladLive=d&&d.v==="live";}});

  /* ---------- Shadow PvP ---------- */
  wrapAct("pvpfind",()=>T("pvp_find",{feat:"pvp",rating:pvpS(G).r|0}));
  wrapFn("pvpDone",(G0,o)=>({bot:!!(o&&o.bot),opp_r:o&&o.r||null,r0:pvpS(G0).r|0}),(r,a,b)=>{const P=pvpS(G),res=a[2]||{};T("pvp_fight",{feat:"pvp",win:!!res.win,bot:b&&b.bot,opp_r:b&&b.opp_r,rating:P.r|0,delta:(P.r|0)-(b?b.r0:0),used:P.used,w:P.w||0,l:P.l||0});});

  /* ---------- shop ---------- */
  wrapFn("shopBuy",(G0,c,id)=>({bal:typeof shopBal==="function"?shopBal(G0,c):null}),(ok,a,b)=>{if(ok===false)return;const it=(SHOP_ITEMS[a[1]]||[]).find(x=>x.id===a[2])||{};T("shop_buy",{feat:"shop",cur:a[1],item:a[2],cost:it.cost||0,bal_before:b&&b.bal});});

  /* ---------- story map replays ---------- */
  wrapAct("smreplay",d=>{const [n,i]=String(d&&d.v||"").split(":").map(Number);T("story_replay",{feat:"story_map",arc:n,step:i});});
})();
