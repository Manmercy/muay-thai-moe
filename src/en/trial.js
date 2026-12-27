/* v1.91.533 (Man 24 Dec): "ลองเล่นศึกสี่ภาค" — a camp that is ready to fight, so someone new can play the four-region chapter at once.
   Its own save slot ("t"): never touches slots 1–3, the shared card vault, the rewind copies or the online board (G.trial).
   Shows on the title only once the chapter is open (or with #regiondev). saves/trial4.json is made by tools/mk-trial.js. */
const TRIAL_SLOT="t";
const trialOn=()=>{try{return regionOn()&&(REGION_LIVE||/regiondev/.test(location.hash||""));}catch(e){return false;}};
const trialSave=()=>{try{return loadSlot(TRIAL_SLOT);}catch(e){return null;}};
{const _t=twItems;twItems=function(sv){const it=_t(sv);if(trialOn()){const s=trialSave(),q=it.findIndex(x=>x.k==="quick"),x={k:"trial",t:"Try the Four Regions",s:s?`In progress · Year ${s.season||1} week ${s.week||1}`:"Camp ready to fight, start right away",nw:!s};it.splice(q<0?it.length:q,0,x);}return it;};
 const _g=twGo;twGo=function(k){if(k!=="trial"){_g(k);return;}if(!trialOn())return;
  if(trialSave())UI.modal={type:"confirm",title:"Try the Four Regions",text:"You have a game in progress. Continue it, or start over? (Your main saves are not affected.)",ok:"Continue",yes:"trialcont",no:"Start over",noAct:"trialnew"};
  else{trialNew();return;}render();};}
function trialEnter(){UI.slot=TRIAL_SLOT;UI.modal=null;UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};try{AU.resume();}catch(e){}}
function trialNew(){if(UI.trBusy)return;UI.trBusy=1;UI.modal=null;toast("Opening the camp…");
  Promise.all([fetch(`saves/trial4.json?v=${window.MTM_BUILD||Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}),regionLoad()]).then(([s])=>{UI.trBusy=0;if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);
    s=safeFix(s);if(!s)throw 0;const sv=loadSave();G=s;G.trial=1;G.lb={off:1};G.gid="trial"+Date.now().toString(36);G.newsSeen=PATCH.id;G.seed=Math.floor(Math.random()*1e9);if(sv&&sv.player){G.player={name:sv.player.name,gender:sv.player.gender};if(sv.avatar)G.avatar=sv.avatar;}
    /* v1.91.566: a truck stands in the yard and the first trip can leave this very week — tap it, pick a place, go */
    G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks.vehicle=[...new Set([...(G.decorUnlocks.vehicle||["none"]),"songthaew"])];G.decor={...(G.decor||{}),vehicle:"songthaew"};G.region.nextTripAbs=Math.min(G.region.nextTripAbs||0,((G.season||1)-1)*52+G.week);
    trialEnter();try{window.MTM_STATS&&MTM_STATS.track("trial_start",{});}catch(e){}
    playScene(trialIntro(),()=>{playScene(rgGala(G).filter(s=>s.tr),()=>{G.region.gala=1;G.region.galaDone=1;UI.tab="home";save();AU.startMusic("hub");render();},{bg:"gala",look:"casual"});},{bg:"camp",look:"train"});
  }).catch(e=>{UI.trBusy=0;console.error(e);if(G&&G.trial){G=null;UI.title="menu";}render();toast("Could not open the trial. Please try again.");});}
/* v1.91.553 (Man 26 Dec): a new player waited through 59 lines before the first tap of their own — now about 20; the full gala stays in Story Mode */
const trialIntro=()=>[
 {n:"coach",t:"Welcome, Manager. We just won the province title, and now we are invited to the big one: fighting our way around all four regions of Thailand."},
 {n:"kati",f:"happy",l:"train",t:"I'm Kati! Grandpa Chai's granddaughter. This is his camp. I'm ready!"},
 {n:"mali",f:"happy",l:"train",t:"I'm Mali~ Best smile in the camp. Good kicks, too!"},
 {n:"rin",f:"happy",l:"train",t:"Rin. I watch every opponent's tape and write it all in my black notebook."},
 {n:"ploy",f:"happy",l:"train",t:"Ploy. The oldest one here. Ask me anything."},
 {n:"fah",f:"happy",l:"train",t:"Fah! The best in this camp. Remember the name!"},
 {n:"coach",t:"Tap the truck in front of the camp, pick a province on the map, choose who comes along, and off you go."}];
if(typeof ACT!=="undefined")Object.assign(ACT,{trialnew:()=>trialNew(),
 trialcont:()=>{const s0=trialSave();if(!s0)return;const s=safeFix(s0);if(!s){toast("This save cannot be opened in this version");return;}G=s;G.trial=1;trialEnter();withArt(()=>{AU.startMusic("hub");if(G.ended)UI.ending=endingScene(G);render();});}});
/* the way out: a row at the top of Settings, only in the trial camp (the game stays saved) */
{const _s=settingsHTML;settingsHTML=function(){const h=_s(),r=typeof G!=="undefined"&&G&&G.trial?`<div class="set"><span><b>Trying the Four Regions</b><small>Saved apart from your main game. Come back any time.</small></span><button class="btn sm" data-act="trialexit">Back to title</button></div>`:"";return r?h.replace('<button class="set setguide"',m=>r+m):h;};}
if(typeof ACT!=="undefined")ACT.trialexit=()=>{save();UI.modal=null;UI.slot=null;ACT.restart();};
