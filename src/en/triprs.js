/* v1.91.633 (Man, 2 Jan: a game closed on the way should go on with the rest of the trip).
   G.region.mid = how far the trip got: st undefined (still driving; the trip stays booked and can leave again) · "bout" (arrived, the bout not over) · "night" (night n at the hotel) · "home" · "quick" (a quick trip, only a waiting chapter left).
   It is written and saved at the start of each of those steps, so what is opened again is always a whole step, never half of one. */
Object.assign(REGION,{
  midAt(st,o){const M=G&&G.region&&G.region.mid;if(!M||this.live!==G)return;Object.assign(M,JSON.parse(JSON.stringify(o)),{st,wm:{...(G.region.warm||{})}});save();},
  midDue(G){const M=G&&G.region&&G.region.mid;return !!M&&this.live!==G&&M.now===gameWeek(G);},
  resume(){const R=G.region,M=R.mid,T=M.T,P=M.P,D=T&&ROAD_DEST[T.dest];if(!M.st||!D||!P||!M.b||!G.F[M.b.a]){delete R.mid;save();render();return;}
    this.css();this.live=G;window.__rgHotelR=D.r;UI.tab="home";if(!R.trip&&M.trip)R.trip={...M.trip}; /* opening the save settles the bout and lets the trip go; the party is still needed */
    /* an evening's story that was cut off is told from its start again */
    const sd=(R.side||{})[D.r],fk=R.folk;if(sd&&!sd.won&&!T.sideSeen&&sd.triedAbs===T.abs)delete sd.triedAbs;if(fk&&fk.tried&&!(fk.won||{})[D.r]&&!T.folkSeen&&fk.tried[D.r]===T.abs)delete fk.tried[D.r];if(M.wm)R.warm={...M.wm};
    const end=()=>this.leaveEnd(G,M.id,M.now,M.inj||{},M.n0||0),after=()=>T.series?this.afterBout(T,P,end):T.qk?this.quickEnd(T,P,()=>this.midEp(T,end)):this.night(T,P,1,end);
    const bk=M.st==="bout"?(G.bookings||[]).find(x=>x.id===M.b.id&&!x.fought):null,bg=T.series?"rg_"+RG_CH[D.r].ring:this.hotelBg[D.r];
    const go=()=>{if(M.st==="home"){this.home(T,end);return;}if(M.st==="quick"){this.midEp(T,end);return;}if(M.st==="night"){this.night(T,P,M.n||1,end);return;}
      if(!bk){if(T.local){this.localRun(M.b,T,after,1);return;}if(T.series&&!R.just)this.flush(G);after();return;}
      if(T.series){playScene(this.preBout(D.r,bk),()=>openFight2(bk,after),{bg,look:"fight"});return;}
      const ring=()=>this.boutRun(bk,T,after);if(T.qk||T.local&&(bk.region.lr||1)>1)ring();else this.hotel(bk,T,ring,M.hs?1:0);};
    if(T.qk){go();return;}
    let home=0;playScene([{n:"nar",t:`The trip to ${D.name} isn't over. The whole camp is still waiting there`,...(bk?{}:{choice:[{t:"Carry on from there ▸",pic:"ic_wheel",hot:1,wd:1},{t:"Head back to camp",pic:"ic_bed",wd:1,fx:()=>{home=1;}}]})}],()=>{if(home)this.home(T,end);else go();},{bg,look:"casual"});},
  /* the chapter that was waiting after a quick local trip */
  midEp(T,end){const e=T.local&&typeof epDueAt==="function"?epDueAt(G,T.dest):null;if(e)epRun(G,T,e,ROAD_DEST[T.dest].r,end);else end();}});
function midTick(){if(typeof G==="undefined"||!G||!REGION.midDue(G)||document.visibilityState!=="visible"||UI.modal||UI.scene||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||UI.replay||typeof onStage==="function"&&onStage())return;
  try{REGION.resume();}catch(e){console.error(e);if(G.region)delete G.region.mid;REGION.live=null;UI.scene=null;save();render();}}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(midTick,500);
