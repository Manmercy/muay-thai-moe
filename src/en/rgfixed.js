/* ================= v1.91.606 (Man, 30 Dec: "that player tapped the demo five times and it would not open"): on iPhones older than iOS 16.4 the four-region chapter could not start from its opening until 1.91.605. =================
   Those phones cannot read a regular expression that looks behind, so the same check finds them now. Camps already running on one get a letter: it opens now, sorry, some star dust. Everybody else never sees it.
   Decided once per save, the first time this version runs it: a camp started after the repair has nothing to be sorry for. No new letters after 13 Jan */
const RGOLD={to:Date.UTC(2027,0,13,17),gift:60};
const rgOldPhone=(()=>{try{new RegExp("(?<"+"=a)b");return false;}catch(e){return true;}})();
function rgOldTick(){if(!rgOldPhone||typeof G==="undefined"||!G||!G.player||G.casual||G.trial||G.demo||G.ended||UI.title||UI.scene||UI.fight||UI.creator)return;const F=G.flags=G.flags||{};if(F.rgfix||!trialOn())return;
  if(Date.now()>=RGOLD.to||!((G.season||1)>1||G.week>=3)){F.rgfix=-1;return;}
  F.rgfix=1;addMail(G,{kind:"event",ev:"rgfix",from:"Kru Daeng",title:"The Four Regions open on your phone now",body:"On the day the Four Regions opened, some phones couldn't get in no matter how many times you tapped. I'm sorry about that.\n\nIt's fixed now, so give it another try. There's some stardust in here for you too."});save();popT("rgfix_mail",{});if(!UI.modal)render();}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{if(document.visibilityState==="visible")rgOldTick();}catch(e){}},5000);
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="rgfix")return _a(m);return `${m.done?"":`<button class="btn primary" data-act="rgotake">Take ✦${RGOLD.gift}</button>`}<button class="btn ${m.done?"primary":""}" data-act="rgogo">Try the Four Regions demo ▸</button>`;};}
/* the gift, once; trying the demo takes it along */
function rgOldTake(){const m=(G.mail||[]).find(x=>x.ev==="rgfix"&&!x.done);if(!m)return false;m.done=true;G.dust=(G.dust||0)+RGOLD.gift;save();return true;}
Object.assign(ACT,{rgotake:()=>{if(!rgOldTake())return;popT("rgfix_take",{go:0});AU.sfx("gift");render();toast(`Stardust +✦ ${RGOLD.gift}`);},
  rgogo:()=>{const got=rgOldTake();popT("rgfix_take",{go:1});save();UI.modal=null;UI.trFrom="fixmail";twGo("trial");if(got)toast(`Stardust +✦ ${RGOLD.gift}`);}});
