/* ================= v1.91.580 (Man, 29 Dec 2026): "newcomers missed the two events — a letter with both of them, take it or leave it" · "make it a New Year gift" =================
   One letter from Aunt Taew once a camp has finished its third week: a button per past event, no code to type. It never leaves the mailbox by itself (v1.91.581, Man: "whoever is not interested can delete it" — one tap on the letter; the events stay under Settings), and later events only add a button to it.
   Both events are played all year from here; the card machines stay seasonal. An event opened this way does not pull the other festival letters into a new camp early (L.old, see evOpen). */
const OEV_WK=4;
const oevNY=()=>{const t=todayStr().slice(5);return t>="12-29"||t<="01-15";};
/* the Christmas event itself (school, round-up, walk, hard mode, finale) — always open once a save has it; decorations, snow, reindeer letters and the machine keep to the real dates (xmasOn) */
function xmasPlay(){return xmasOn()||(!liveEvOff()&&typeof G!=="undefined"&&!!G&&!!xmasOf(G));}
const OEV=[
  {k:"loy",n:"Loy Krathong",s:"Fight the helmet gang",img:"bg_loy_night.webp",on:G=>loyOf(G)},
  {k:"xmas",n:"Christmas",s:"Be Santa for the kids",img:"bg_xmas_lights.webp",on:G=>xmasOf(G)}];
const oevMail=G=>(G.mail||[]).find(m=>m.kind==="event"&&m.ev==="old");
function oevSend(G){if(!G||G.casual||G.trial||oevMail(G))return null;G.flags=G.flags||{};G.flags.oev=1;
  return addMail(G,{kind:"event",ev:"old",from:"Auntie Taew, som tam stall by the temple",title:oevNY()?"A New Year gift from Auntie":"Festivals I saved for you",
    body:oevNY()?"Happy New Year, manager dear! I've saved every festival you missed. Tap one whenever you feel like going":"I've saved every festival you missed, dear. Tap one whenever you feel like going"});}
/* a save that already has both only needs it once the Christmas letter has left the mailbox */
function oevWeekly(G){if(!G||G.casual||G.trial||G.ended||oevMail(G)||(G.flags&&G.flags.oev)||gameWeek(G)<OEV_WK)return;
  if(loyOf(G)&&xmasOf(G)&&xmasOn())return;if(oevSend(G)&&typeof track==="function")try{track("oldev_letter",{week:G.week,season:G.season||1});}catch(e){}}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{oevWeekly(G);}catch(e){console.warn("oldev",e);}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="old")return _a.apply(this,arguments);
  return `<div class="oev">${OEV.map(E=>{const L=E.on(G);return `<button class="oevb" data-act="oevgo" data-v="${E.k}"><span class="oevi" style="background-image:url(${ASSET+E.img})"></span><b>${E.n}</b><small>${L&&L.runs?`Best score ${L.best||0}`:E.s}</small></button>`;}).join("")}</div>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.kind==="event"&&m.ev==="old"?(m.del?"":"event"):_k.apply(this,arguments);};}
{const _o=ACT.mdelok;ACT.mdelok=function(d){const m=G&&oevMail(G);if(m&&d&&d.v===m.id){m.del=1;try{track("oldev_delete",{week:G.week,season:G.season||1});}catch(e){}}return _o.apply(this,arguments);};}
{const _h=loyMailHot;loyMailHot=function(m){return m&&m.kind==="event"&&m.ev==="old"?true:_h.apply(this,arguments);};}
function oevOpenLoy(){let L=loyOf(G);if(!L){G.ev=G.ev||{};L=G.ev.loy={got:G.week,season:G.season||1,best:0,tiers:{},runs:0,yr:loyYr(),old:1};save();}
  if(L.runs){UI.modal={type:"loyhub"};render();}else evStartLoy();}
function oevNewXmas(G){G.ev=G.ev||{};G.ev.xmas={best:0,tier:0,runs:0,day:"",intro:0,walk:{},dress:0,tani:0,yr:xmasOn()?xmasYr():xmasYr()-(xmasSoon()?1:0),old:1};save();return G.ev.xmas;}
function oevOpenXmas(){const L=xmasOf(G)||oevNewXmas(G);if(L.runs){UI.modal={type:"xmhub"};render();}else{UI.modal=null;xmasRun();}}
Object.assign(ACT,{
  oevgo:d=>{const E=OEV.find(x=>x.k===d.v);if(!E||!G)return;try{track("oldev_open",{k:E.k,first:E.on(G)?0:1,week:G.week,season:G.season||1});}catch(e){}AU.sfx&&AU.sfx("gift");(E.k==="loy"?oevOpenLoy:oevOpenXmas)();},
  /* free pulls won out of season open here, one card at a time — the machine itself is closed until December */
  oevcard:()=>{if(!G||!(G.xmasFree>0))return;const r=xmasPull(G);if(!r)return;save();AU.sfx&&AU.sfx(["SSR","SR"].includes(CARDS[r.id].r)?"level":"gift");UI.modal={type:"card",id:r.id};render();toast(`Got the card “${CARDS[r.id].t}”`);}});
/* the Christmas code typed out of season opens the same thing instead of a letter that is swept away at once */
{const _r=xmasRedeem;xmasRedeem=function(){if(G&&!G.casual&&!xmasOn()&&!xmasSoon()&&!xmasOf(G)){oevNewXmas(G);oevSend(G);AU.sfx("level");toast("The Christmas event is open. Check Auntie Taew's letter in your mailbox");return;}return _r.apply(this,arguments);};}
