/* ================= v1.91.577 (Man, 28 Dec 2026): "most of them are fun already, I want to be able to go back and play them again, many times" =================
   The mini-game room: every mini-game you have already met, one tap away from the camp-activity page, as often as you like.
   Nothing you do in here counts: the camp is copied before a game starts and put back when it ends, saving is off in between. Only the record stays: G.mgs = {key:{n plays, s stars}}.
   Regional games join after you have played them on the road (rgd_room.js marks them), or at once if an older save shows you did. */
const MGR={on:null,snap:null,last:null,
 L:{
  bag:{n:"Kick the Bag to the Drum",bg:"bg_camp_day",go:()=>MGR.bag("bag"),ok:G=>MG_MODES.bag.open(G)},
  somtam:{n:"Pounding som tam",bg:"bg_somtam_stall",go:()=>MGR.bag("somtam"),ok:G=>MG_MODES.somtam.open(G)},
  run:{n:"Camp Track",bg:"bg_sportsday",go:()=>MGR.bag("run"),ok:G=>MG_MODES.run.open(G)},
  live:{n:"Live Selling",bg:"bg_live_corner",go:()=>MGR.bag("live"),ok:G=>MG_MODES.live.open(G)},
  tug:{n:"Tug of war",bg:"bg_sportsday",ok:G=>!!G.sports&&Object.keys(G.sports).length>0,go:()=>{BAG.st={phase:"sports"};BAG.mount();TUG.start(r=>{const w=typeof r==="boolean"?r:!!(r&&r.win);BAG.st=null;const e=document.getElementById("minibag");if(e)e.remove();MGR.end(w?3:0);});}},
  mas:{rg:1,n:"Bone Setting: Crack!",bg:"bg_camp_buatasao",ok:G=>G.region.masBest!=null,go:()=>RG_MAS.open(MGR.two(),()=>0)},
  rkt:{rg:1,n:"Rocket Launch",bg:"bg_night_isan",ok:G=>MGR.side(G,"isan").rkt!=null,go:()=>RG_RKT.open(()=>0)},
  sail:{rg:1,n:"Sailboat",bg:"bg_andaman",ok:G=>MGR.side(G,"south").sail!=null,go:()=>RG_SAIL.open(()=>0)},
  storm:{rg:1,n:"Sailing Through the Storm",bg:"bg_andaman",ok:()=>false,go:()=>RG_SAIL.open(()=>0,{storm:true})},
  sing:{rg:1,n:"Duet with Alicia",bg:"bg_backstage",ok:G=>MGR.side(G,"central").sing!=null,go:()=>RG_SING.open(()=>0)},
  fk_north:{rg:1,n:"Rope-bound Muay (Kad Chuek)",bg:"bg_fair",ok:G=>MGR.folk(G,"north"),go:()=>RF_GAME.open("north",MGR.two()[0],()=>0)},
  fk_isan:{rg:1,n:"Tiger Drags Its Tail",bg:"bg_night_isan",ok:G=>MGR.folk(G,"isan"),go:()=>RF_GAME.open("isan",MGR.two()[0],()=>0)},
  fk_central:{rg:1,n:"Blindfold Boxing on Nipa Leaves",bg:"bg_fair_fest",ok:G=>MGR.folk(G,"central"),go:()=>RF_GAME.open("central",MGR.two()[0],()=>0)},
  fk_south:{rg:1,n:"Sea Boxing",bg:"bg_pier_south",ok:G=>MGR.folk(G,"south"),go:()=>RF_GAME.open("south",MGR.two()[0],()=>0)},
  dl1:{rg:1,n:"ถังน้ำสองใบ",bg:"bg_hill",go:()=>DL1.open(()=>0)},dl2:{rg:1,n:"หัวไหนถือซอง",bg:"bg_temple",go:()=>DL2.open(()=>0)},dl3:{rg:1,n:"ประภาคารจำเป็น",bg:"bg_pier_south",go:()=>DL3.open(()=>0)},
  dl5:{rg:1,n:"ด่านหัวโล้น",bg:"bg_farm",go:()=>DL5.open(()=>0)},dl6:{rg:1,n:"ห้ามครูทองใบ",bg:"bg_camp",go:()=>DL6.open(()=>0)}},
 side:(G,r)=>(G.region.side||{})[r]||{},folk:(G,r)=>{const f=G.region.folk||{};return !!((f.won||{})[r]||(f.tried||{})[r]!=null);},
 two(){const L=roster(G).filter(f=>f.canon&&CANON_IDS.includes(f.id)&&!f.injury).map(f=>f.id).sort(()=>Math.random()-.5);return (L.length?L:["kati"]).slice(0,2);},
 open:(G,k)=>{const X=MGR.L[k];if((G.mgs||{})[k])return !X.rg||!!G.region;try{return X.rg?!!G.region&&!!X.ok&&X.ok(G):X.ok(G);}catch(e){return false;}},
 keys:G=>Object.keys(MGR.L).filter(k=>MGR.open(G,k)),
 /* a game was finished somewhere, in the story or in here */
 mark(k,s){if(this.on){if(k===this.on||!k)this.star=Math.max(0,Math.min(3,Math.round(s||0)));return;}if(!this.L[k]||!G||G.casual)return;const M=G.mgs=G.mgs||{},o=M[k]=M[k]||{n:0,s:0};o.n++;o.s=Math.max(o.s,Math.round(s||0));},
 bag(m){BAG.openMode(m,null,null);if(!BAG.st){this.end(null);return;}BAG.st.practice=true;if(m==="live"&&LIVE.st)LIVE.st.practice=true;if(m==="run"&&RUN.st)RUN.st.practice=true;BAG.draw();},
 play(k){const X=this.L[k];if(!X||this.on||!this.open(G,k))return;if(X.rg&&typeof RG_MAS==="undefined"){if(this.busy)return;this.busy=k;render();regionLoad().then(()=>{this.busy=null;this.play(k);}).catch(()=>{this.busy=null;toast("The mini-game didn't load. Please try again.");render();});return;}
  this.snap=JSON.stringify(G);this.on=k;this.star=null;UI.modal=null;render();try{X.go();}catch(e){console.warn("mgroom",k,e);this.end(null);return;}
  clearInterval(this.iv);let n=0;this.iv=setInterval(()=>{if(!this.on){clearInterval(this.iv);return;}if(document.querySelector(".mgame"))n=0;else if(++n>2)this.end(this.star);},150);},
 end(s){const k=this.on;if(!k)return;clearInterval(this.iv);this.on=null;try{G=JSON.parse(this.snap);}catch(e){}this.snap=null;let nw=false;if(s!=null){const M=G.mgs=G.mgs||{},o=M[k]=M[k]||{n:0,s:0};nw=o.n>0&&s>o.s;o.n++;o.s=Math.max(o.s,s);try{window.MTM_STATS&&MTM_STATS.track("mg_replay",{g:k,star:s,n:o.n});}catch(e){}}
  UI.scene=null;UI.modal={type:"mgroom",last:k,s,nw};save();render();try{AU.startMusic("hub");}catch(e){}}};
const mgrStars=s=>`<span class="mgrs" aria-label="${s}/3">${[0,1,2].map(i=>`<i class="${i<s?"on":""}"></i>`).join("")}</span>`;
function mgRoomHTML(m){const K=MGR.keys(G),R=G.mgs||{},L=m.last&&MGR.L[m.last],rg=K.filter(k=>MGR.L[k].rg),cp=K.filter(k=>!MGR.L[k].rg),card=k=>{const X=MGR.L[k],o=R[k];return `<button class="mgrc${m.last===k?" on":""}" data-act="mgrplay" data-v="${k}" ${MGR.busy?"disabled":""}><span class="mgrp" style="background-image:url(${ASSET}${X.bg}.webp)"></span><b>${X.n}</b><small>${MGR.busy===k?"Loading…":o&&o.n?`${mgrStars(o.s)}<em>Played ${o.n}</em>`:"No record yet"}</small></button>`;};
 return `<div class="mgr"><h2>Mini-Game Room</h2><p class="meta center">Replay as often as you like. It doesn't use up the week's activity.</p>${L?`<div class="mgrl"><b>${L.n}</b>${m.s!=null?mgrStars(m.s):""}${m.nw?`<em>New record!</em>`:""}<button class="btn primary" data-act="mgrplay" data-v="${m.last}">Play again ▸</button></div>`:""}
  ${cp.length?`<h3>In the camp</h3><div class="mgrg">${cp.map(card).join("")}</div>`:""}${rg.length?`<h3>Found on the road</h3><div class="mgrg">${rg.map(card).join("")}</div>`:""}
  <div class="mfoot"><button class="btn ghost" data-act="closeModal">Close</button></div></div>`;}
UPG_MODAL.mgroom=mgRoomHTML;
Object.assign(ACT,{mgroom:()=>{UI.modal={type:"mgroom"};render();},mgrplay:d=>{try{AU.init&&AU.init();}catch(e){}MGR.play(d.v);}});
/* the camp's own games report their grade when the result card appears */
{const G3={S:3,A:2,B:1,C:0};for(const [O,k] of [[BAG,()=>BAG.st&&BAG.st.mode],[LIVE,()=>"live"],[RUN,()=>"run"]]){const d=O.draw;O.draw=function(){const r=d.apply(this,arguments);try{const S=this.st,g=S&&S.res&&(S.res.grade||(S.res.place===1||S.res.win?"S":S.res.place===2?"A":S.res.place?"B":""));if(g&&S.res!==this._mgr&&!(typeof DUEL!=="undefined"&&DUEL.st)&&!(typeof SPORTS!=="undefined"&&SPORTS.st)){this._mgr=S.res;MGR.mark(k(),G3[g]||0);}}catch(e){}return r;};}}
/* the door: one line on the activity page, also when this week's activity is done */
{const _h=campActsHTML;campActsHTML=function(){const h=_h.apply(this,arguments),M=UI.modal;if(!M||M.pick||!G||G.casual||MGR.keys(G).length<2)return h;const i=h.search(/<div class="(abx|acts)"/);if(i<0)return h;return `${h.slice(0,i)}<button class="btn mgrgo" data-act="mgroom">Mini-Game Room<small>Replay any time</small></button>${h.slice(i)}`;};}
(()=>{const s=document.createElement("style");s.textContent=`.mgrgo{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:6px 0 10px;min-height:46px}.mgrgo small{opacity:.8;font-weight:500}
.mgr h2{margin:0 0 2px;text-align:center}.mgr h3{margin:14px 0 8px;font-size:16px;color:#ffe9b0}.mgrg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(min-width:700px){.mgrg{grid-template-columns:repeat(4,minmax(0,1fr))}}
.mgrc{border:0;border-radius:0;padding:0 0 9px;font:inherit;color:#fff;text-align:left;cursor:pointer;touch-action:manipulation;background:#3a3064;box-shadow:0 0 0 2px #0c0818,inset 0 -4px 0 #221b42,0 3px 0 2px #0c0818;display:grid;gap:3px;align-content:start}.mgrc:active{translate:0 3px;filter:brightness(1.2)}.mgrc:disabled{opacity:.6}.mgrc.on{box-shadow:0 0 0 2px #0c0818,0 0 0 5px #ffd34d}
.mgrp{display:block;height:72px;background-size:cover;background-position:50% 60%;image-rendering:pixelated;box-shadow:inset 0 -3px 0 #0c0818}.mgrc b{padding:4px 9px 0;font-size:15px;line-height:1.25}.mgrc small{padding:0 9px;display:flex;gap:7px;align-items:center;flex-wrap:wrap;font-size:13px;color:#cfc4ee}.mgrc em{font-style:normal}
.mgrs{display:inline-flex;gap:2px}.mgrs i{width:14px;height:14px;background:#1f1838;clip-path:polygon(50% 0,64% 34%,100% 38%,73% 62%,82% 98%,50% 78%,18% 98%,27% 62%,0 38%,36% 34%)}.mgrs i.on{background:#ffd34d}
.mgrl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 12px;margin:10px 0 4px;padding:12px;background:#2a1626;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d}.mgrl .mgrs i{width:24px;height:24px}.mgrl em{font-style:normal;font-weight:700;color:#ffd34d}.mgrl .btn{width:100%;margin:2px 0 0}`;document.head.appendChild(s);})();
