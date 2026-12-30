/* v1.91.567 (Man 28 Dec: "a popup that takes feedback, so people can send it from inside the game"). Same post box as the one in Settings (ONL.send → our private Discord room);
   here it takes two taps: a face, what it is about, and words only if she feels like it. v1.91.601 (Man 30 Dec: "a feedback popup every week"): asks by itself once every seven days on this device, after two weeks played in one sitting, on a quiet camp page.
   Any time else: "ส่งความเห็น" in the camp menu. */
const FB_MOOD=[["heart","Love it"],["s_smile","Good"],["sweat","So-so"],["dizzy","Stuck"]],FB_TAG=["Fights","Training","Story","People","Four Regions","Mini-games","Screens","Bugs"],FB_NO=[0,1,2,3,6,7,4,5]; /* FB_NO: the topic numbers in the stats stay as they were before the two new ones came in */
/* what this device was last asked, and when; storage that cannot be read means never ask */
const POP_DAY=864e5,popAt=(k,t)=>{try{if(t)localStorage.setItem(k,String(Math.round(t)));return +localStorage.getItem(k)||0;}catch(e){return Infinity;}},thDay=t=>Math.floor((t+7*36e5)/POP_DAY);
const fbLast=()=>{let t=popAt("mtm_fbwk");if(!t){let old="";try{old=localStorage.getItem("mtm_fbpop")||"";}catch(e){}if(old)t=popAt("mtm_fbwk",Date.now()-4*POP_DAY);}return t;}; /* she was asked in the last patch: three more days first */
const fbNew=()=>({m:-1,t:[],x:"",st:""});
function fbPopHTML(){const f=UI.fbp=UI.fbp||fbNew();
  if(f.st==="ok")return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"Sent"}</span><h2>Thank you!</h2></div></div><p class="wn2l">Rin wrote it down. The team reads every message</p></div><div class="mfoot"><button class="btn primary" data-act="fbpclose">Keep playing ▸</button></div>`;
  return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"Rin's feedback notebook"}</span><h2>How was the game this week?</h2></div></div>
    <div class="fbp-m" role="group" aria-label="How you feel">${FB_MOOD.map(([ic,n],i)=>`<button data-act="fbpm" data-v="${i}" aria-pressed="${f.m===i}">${PIC(ic)}<b>${n}</b></button>`).join("")}</div>
    <h3>About what? (pick any)</h3><div class="fbp-t">${FB_TAG.map((n,i)=>`<button data-act="fbpt" data-v="${i}" aria-pressed="${f.t.includes(i)}">${n}</button>`).join("")}</div>
    <textarea id="fbptext" maxlength="420" rows="3" placeholder="What should we add or fix? (optional)" aria-label="Message to the team">${esc(f.x)}</textarea>
    <p class="wn2f">We only get your words, version, week, language and device type. No name</p></div>
    <div class="mfoot"><button class="btn ghost" data-act="fbpclose">Later</button><button class="btn primary" data-act="fbpsend" ${f.m<0&&!f.x.trim()||f.st==="go"?"disabled":""}>${f.st==="go"?"Sending…":"Send to Rin"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.fbpop=fbPopHTML;
const fbOpen=()=>{UI.fbp=fbNew();UI.modal={type:"fbpop"};render();};
if(typeof ACT!=="undefined"){Object.assign(ACT,{fbpopen:()=>fbOpen(),
  fbpm:d=>{const f=UI.fbp;if(!f)return;f.m=f.m===+d.v?-1:+d.v;render();},
  fbpt:d=>{const f=UI.fbp,i=+d.v;if(!f)return;f.t=f.t.includes(i)?f.t.filter(x=>x!==i):[...f.t,i];render();},
  fbpclose:()=>{UI.fbp=null;UI.modal=null;render();},
  fbpsend:async()=>{const f=UI.fbp;if(!f||f.st)return;const x=f.x.trim();if(f.m<0&&!x)return;f.st="go";render();
    const r=await ONL.send(`${f.m>=0?`[${FB_MOOD[f.m][1]}] `:""}${f.t.map(i=>"#"+FB_TAG[i]).join(" ")}${x?`\n${x}`:""}`.trim());
    if(UI.fbp!==f)return;f.st=r==="ok"?"ok":"";if(r==="ok"){try{window.MTM_STATS&&MTM_STATS.track("feedback_sent",{mood:f.m,topics:f.t.map(i=>FB_NO[i]).join(","),text:!!x});AU.sfx&&AU.sfx("level");}catch(e){}}else toast(r==="slow"?"A little too fast. Please wait a moment and send again":"Not sent. Your words are still here, please try again");render();}});}
if(typeof document!=="undefined"){document.addEventListener("input",e=>{const f=UI.fbp;if(!f||!e.target||e.target.id!=="fbptext")return;f.x=e.target.value;const b=document.querySelector('[data-act="fbpsend"]');if(b)b.disabled=f.m<0&&!f.x.trim();});}
/* v1.91.601 (Man 30 Dec: "the last one or two days before the prizes, ask people to send their camp card from inside the game"): the show-off event takes cards until XSHOW_END (campcard.js), the draw is the day after.
   In its last two days a camp that has not sent one is asked once a day; the picture is her own camp right now and one tap sends it. A later event only needs new XSHOW dates */
const XLC_DAYS=2,xlcLeft=()=>thDay(XSHOW_END-1)-thDay(Date.now()),xlcOn=()=>!!G&&!G.casual&&!G.trial&&!G.demo&&xshowOn()&&xlcLeft()<XLC_DAYS&&!(G.flags&&G.flags.xshow);
function xlcHTML(){const S=UI.xlc=UI.xlc||{},F=G.flags||{},done=!!F.xshow,pic=`<div class="xlc-pic">${S.url?`<img src="${S.url}" alt="Your camp card">`:""}</div>`;
  if(done)return `<div class="wnew wn2 xlcp"><div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>${"Camp card event"}</span><h2>Coach Daeng has your card</h2></div></div>${pic}<p class="wn2l">On 5 Jan, come spin the names in the game and see who won</p></div><div class="mfoot"><button class="btn primary" data-act="xlcclose">Keep playing ▸</button></div>`;
  return `<div class="wnew wn2 xlcp"><div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>${"Camp card event"}</span><h2>${xlcLeft()<1?"Last day to send!":"Tomorrow is the last day!"}</h2></div></div>${pic}
    <p class="wn2l">Send this camp card for a chance at 3 prizes. Results on 5 Jan ${F.xcamp?"":`<br>${"Get ✦130 right away"}`}</p>${xshowNameHTML()}</div>
    <div class="mfoot"><button class="btn ghost" data-act="xlcclose">Later</button><button class="btn" data-act="xlcedit">Edit card</button><button class="btn primary" data-act="xlcsend" ${xshowBusy||!S.url?"disabled":""}>${xshowBusy?"Sending…":"Send it"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.xlast=xlcHTML;
const popT=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,o||{});}catch(e){}};
function xlcOpen(){ccSnapTake();const S=UI.xlc={};UI.modal={type:"xlast"};render();popT("xcard_last_open",{left:xlcLeft()});
  ccPNG(0).then(im=>{const c=document.createElement("canvas");c.width=420;c.height=Math.round(420*im.height/im.width);c.getContext("2d").drawImage(im,0,0,c.width,c.height);S.url=c.toDataURL("image/png");if(UI.xlc===S&&UI.modal&&UI.modal.type==="xlast")render();}).catch(()=>{});}
if(typeof ACT!=="undefined")Object.assign(ACT,{xlcclose:()=>{popT("xcard_last",{how:G.flags&&G.flags.xshow?"sent":"later"});UI.xlc=null;UI.modal=null;render();},
  xlcedit:()=>{popT("xcard_last",{how:"edit"});UI.xlc=null;UI.modal=null;ACT.showcase({});},
  xlcsend:async()=>{if(xshowBusy)return;await xshowSend();if(G.flags&&G.flags.xshow)popT("xcard_last",{how:"send"});}});
/* v1.91.605: a camp that sent its card while the button still said "nobody sees your camp's name" is asked once whether the wheel may show it. Yes sends the card again with the name; no changes nothing */
let xnqW=0;const xnqOn=()=>!!G&&!G.casual&&!!(G.flags&&G.flags.xshow&&!G.flags.xshowQ)&&xshowOn()&&Date.now()>xnqW;
const xnqHTML=()=>`<div class="wnew wn2 xnq"><div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>${"Camp card event"}</span><h2>Show your camp's name?</h2></div></div>
    <div class="xd-reel one"><i class="xd-a l"></i><span class="xd-r">${esc((G.hof&&G.hof.name)||(G.player&&G.player.name)||"")}</span><i class="xd-a r"></i></div>
    <p class="wn2l">On 5 Jan the names will spin in the game for every camp to see<br>You're still in the draw either way</p></div>
    <div class="mfoot"><button class="btn ghost" data-act="xnqno">No thanks</button><button class="btn primary" data-act="xnqyes" ${xshowBusy?"disabled":""}>${xshowBusy?"Sending…":"Show it"}</button></div>`;
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.xname=xnqHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{xnqno:()=>{G.flags.xhide=1;save();popT("xcard_name",{show:0});UI.modal=null;AU.sfx("ui");render();},
  xnqyes:async()=>{if(xshowBusy)return;const g=G,n=G.flags.xshow;G.flags.xhide=0;await xshowSend();if(G!==g)return;const ok=G.flags.xshow>n;if(!ok){G.flags.xshowQ=0;xnqW=Date.now()+36e5;}save();popT("xcard_name",{show:1,ok});if(UI.modal&&UI.modal.type==="xname")UI.modal=null;render();}});
/* v1.91.611 (Man 30 Dec: "an invitation letter, a letter that asks about souvenirs, one that asks who they like most — is it too much? spread them out so players are not annoyed"):
   letters in the mailbox, never a popup. One at a time, at least four weeks apart, and not while another event letter is still unread; each comes once, stays two weeks and leaves by itself.
   Both questions take one tap and are asked once on this device; no names, only what was picked. The souvenir one says plainly that nothing is on sale, and all three things cost the same, so the answer is about the thing and not the price */
/* 22:54 (Man): the vote may become an event of its own — fifteen days, a countdown, results in the game, a prize if yours wins. Its letter waits for that decision */
const FAV_ON=false,PST_GAP=4,PST=[["inv",8],["fav",10],["dc",12],["want",16]].filter(x=>x[0]!=="fav"||FAV_ON),PST_KEY={fav:"mtm_fav",want:"mtm_want"},WTB_END=Date.UTC(2027,0,31,17);
const PST_L={inv:{from:"Kru Daeng",title:"Three invitations",body:"I've left you three envelopes. Use them to invite friends to open a camp with you\nWhen a friend opens one and starts playing, you both gain"},
  fav:{from:"Rin",title:"Vote for your favorite",body:"I'm counting votes\nWho do you like most? Tap one"},
  dc:{from:"Rin",title:"Come chat on Discord",body:"Our camp has a room on Discord\nGift codes land there first"},
  want:{from:"The Muay Thai Moe team",title:"Souvenirs: which would you want?",body:"If we sold them, all about $3 each\nJust asking. Nothing is on sale yet"}};
function pstWeekly(G){if(!G||G.casual||G.trial||G.demo||G.ended||typeof addMail!=="function")return;const F=G.flags=G.flags||{},w=gameWeek(G);if(w<PST[0][1]||(F.pstW&&w<F.pstW+PST_GAP)||(G.mail||[]).some(m=>m.kind==="event"&&!m.read&&!m.done&&!mailHid(m)))return;
  for(const [k,from] of PST){if(F["pst_"+k]||w<from)continue;if(PST_KEY[k]&&popAt(PST_KEY[k])||k==="want"&&Date.now()>=WTB_END||k==="inv"&&typeof invP==="function"&&invP(G)>=3){F["pst_"+k]=-1;continue;}
    F["pst_"+k]=1;F.pstW=w;addMail(G,Object.assign({kind:"event",ev:k},PST_L[k]));popT("post_letter",{k});return;}}
if(typeof mailWeekly==="function"){const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{pstWeekly(G);}catch(e){console.warn("post letter",e);}return r;};}
if(typeof EV_SHOWN!=="undefined")EV_SHOWN.push("inv","fav","dc","want");
const wtbGirl=()=>["kati","mali","rin","ploy","fah"].reduce((a,id)=>G.F[id]&&(G.F[id].bond||0)>(G.F[a]&&G.F[a].bond||0)?id:a,"kati"),
  wtbImg=(f,w)=>`<img src="${ASSET}${f}.webp" alt="" style="width:${w}%;left:${50-w*((STANDFIT[f]||[])[2]||.5)}%">`;
/* the keyring is her first standing frame; the faint dust around some sheets would turn into a white box under the outline, so it is wiped first */
const wtbK={};function wtbCut(id){if(wtbK[id]!=null)return wtbK[id];wtbK[id]="";const m=new Image();m.onload=()=>{try{const c=document.createElement("canvas"),x=c.getContext("2d");c.width=c.height=128;x.drawImage(m,0,0,128,128,0,0,128,128);const d=x.getImageData(0,0,128,128),a=d.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]<110?0:255;x.putImageData(d,0,0);wtbK[id]=c.toDataURL();if(UI.modal&&UI.modal.type==="letter")render();}catch(e){}};m.src=`${ASSET}${id}_sheet.webp`;return "";}
function wtbHTML(m){const id=m.girl=m.girl||wtbGirl(),f=G.F[id],on=m.pk||"",key=wtbCut(id),
    T=[["story","Special episode","New story and outfit",`<i class="wtb-bg" style="background-image:url(${ASSET}bg_loy_night.webp)"></i>${wtbImg(id+"_casual",150)}<i class="wtb-pl"></i>`],
       ["card","Real card","Sent to you",`<span class="wtb-cd">${wtbImg(id+"_fight_happy",165)}<b>${esc(f.name)}</b><i></i></span>`],
       ["key","Keyring","Sent to you",`<span class="wtb-ky"><i class="r"></i>${key?`<img class="c" src="${key}" alt="">`:""}</span>`]];
  return `<div class="wtb${on?" done":""}"><div class="wtb-r">${T.map(([k,n,x,p])=>`<button class="wtb-t k-${k}${on===k?" on":""}" data-act="wtbpick" data-v="${m.id}" data-k="${k}" ${on?"disabled":""}><span class="wtb-p">${p}</span><b>${n}</b><small>${x}</small></button>`).join("")}</div>
    ${on?`<p class="pstok">Noted. Thank you!</p>`:`<button class="btn wtb-no" data-act="wtbpick" data-v="${m.id}" data-k="no">None of these yet</button>`}</div>`;}
/* who do you like most: only faces she has already met, so nobody is spoiled; the one picked answers in her own words */
const FAV_SAY={kati:["happy","Really, boss?! I'll do ten extra rounds tomorrow!"],mali:["happy","Me?! Then Mali's buying snacks for the whole camp this evening"],rin:["flustered","I'm the one counting these …I promise I didn't add any for myself"],
  ploy:["happy","You've got a good eye. I'll fight like I deserve that vote"],fah:["happy","Whoa, for real?! Let Fah snap a photo of your ballot to show off to Kati"],coach:["","Picking your coach, of all people …Thanks. Now go run three laps"],
  prod_B:["happy","Me? …Then sit in the front row next time"],pailin:["happy","You're the one who picked me. I didn't ask …but thank you"],baibua:["happy","M-me?! Sorry! …I mean, thank you"],tabtim:["happy","You picked me! Then this meal gets a full ten from me, boss"],
  alicia:["happy","Cut! …Could I hear that again? I wasn't ready"],chaba:["happy","…Thanks. Chaba will remember this"]};
const favList=()=>["kati","mali","rin","ploy","fah","coach"].concat(["prod_B","pailin","baibua","tabtim","alicia","chaba"].filter(id=>G.F[id]&&(G.F[id].camp==="player"||(G.F[id].bond||0)>0)));
const favName=id=>id==="coach"?"Kru Daeng":(G.F[id]||{}).name||"";
function favHTML(m){const on=m.pk;if(on&&FAV_SAY[on])return `<div class="favok"><img src="${on==="coach"?faceSrc("coach"):faceSrc(on,FAV_SAY[on][0])}" alt=""><p><b>${esc(favName(on))}</b>${FAV_SAY[on][1]}</p></div>`;
  return `<div class="favg">${favList().map(id=>`<button data-act="favpick" data-v="${m.id}" data-k="${id}"><img src="${id==="coach"?faceSrc(id):faceSrc(id,"happy")}" alt=""><b>${esc(favName(id))}</b></button>`).join("")}</div>`;}
if(typeof evMailAct==="function"){const _a=evMailAct;evMailAct=function(m){if(!m||!PST_L[m.ev])return _a.apply(this,arguments);if(m.ev==="want")return wtbHTML(m);if(m.ev==="fav")return favHTML(m);
  if(m.ev==="dc")return `<div class="dclet"><ul><li>${PIC("g_giftbox")}${"Gift codes"}</li><li>${PIC("env")}${"Chat with other players"}</li><li>${PIC("p_medal")}${"Chat often, earn a rank"}</li></ul><a href="${GATE.url}" target="_blank" rel="noopener" data-act="dcgo" data-v="${m.id}">${"Join Discord ▸"}</a></div>`;
  return `<button class="invlet" data-act="invopen" data-v="letter"><span>${["pal","gang","star"].map(o=>invWear("kati",o,64)).join("")}</span><b>${"See the envelopes ▸"}</b></button>`;};}
if(typeof ACT!=="undefined"){const pick=(d,ev)=>{const m=(G&&G.mail||[]).find(x=>x.id===d.v);if(!m||m.ev!==ev||m.pk)return null;m.pk=d.k;m.done=true;popAt(PST_KEY[ev],Date.now());popT(ev+"_pick",ev==="want"?{pick:d.k,girl:m.girl,price:99}:{pick:d.k,met:favList().length});AU.sfx&&AU.sfx(d.k==="no"?"ui":"level");save();render();return m;};
  Object.assign(ACT,{dcgo:d=>{const m=(G&&G.mail||[]).find(x=>x.id===d.v);if(m)m.done=true;popT("discord_open",{from:"letter"});save();setTimeout(render,400);},wtbpick:d=>pick(d,"want"),favpick:d=>pick(d,"fav")});}
/* the two that open by themselves share one watch: only on a quiet camp page, and never both on the same day */
let popSit=null;
const popQuiet=()=>!(typeof G==="undefined"||!G||G.ended||G.trial||G.demo||UI.modal||UI.scene||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||UI.replay||UI.tab!=="home"||typeof onStage==="function"&&onStage()||(G.newsSeen&&G.newsSeen!==PATCH.id));
function fbTick(){if(!popQuiet())return;
  const w=gameWeek(G),now=Date.now();if(!popSit||popSit.s!==UI.slot||w<popSit.w)popSit={s:UI.slot,w};
  if(xnqOn()&&ccSnapReady()){ccSnapTake();G.flags.xshowQ=1;save();UI.modal={type:"xname"};render();popT("xcard_name_open");return;}
  if(w>=4&&xlcOn()&&ccSnapReady()&&thDay(popAt("mtm_xlast"))!==thDay(now)){if(popAt("mtm_xlast",now)===Infinity)return;xlcOpen();return;}
  if(w<6||w<popSit.w+2||now-fbLast()<7*POP_DAY||thDay(popAt("mtm_xlast"))===thDay(now))return;if(popAt("mtm_fbwk",now)===Infinity)return;fbOpen();popT("feedback_open",{from:"weekly"});}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{if(document.visibilityState==="visible")fbTick();}catch(e){}},5000);
if(typeof homeHTML==="function"){const _h=homeHTML;window.homeHTML=homeHTML=function(){return _h.apply(this,arguments).replace(/(<div class="cmenu" role="menu">)/,m=>m+`<button class="btn sm" data-act="fbpopen">${PIC("envo")} Send feedback</button>`);};}
