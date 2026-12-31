/* v1.91.468 (Man, 15 Dec: "invite codes are interesting" → outfits with an effect, no new art):
   every save has a 6-letter invite code and a link. A friend who opens the link and starts a new story camp gets the lavender
   "best friends" outfit at once, and so does the inviter. The server counts a friend only after 4 weeks of play:
   1 friend = 90 star shards (3 pulls), 3 = the sky-blue dotted "our gang" outfit, 5 = the silver "starlight" outfit and a title.
   The outfits are re-dyes of each girl's own kit (pixel sprites only, like the Songkran outfit) with a small pixel effect.
   Only the code and the new camp's random id go to the server. The game runs the same when the server is down.
   v1.91.611 (Man, 30 Dec: "the invite we already had has vanished — bring it back, better: a letter, three codes each"): it sat third in a closed fold at the foot of Settings, and nobody ever came through it.
   Now: three envelopes, one code each (the first is the old code, so links already sent still work), a letter from Kru Daeng, a card at the top of Settings and a line in the camp menu.
   Both sides gain: the friend gets the lavender outfit and 90 star dust at once; the inviter the outfit when a friend starts, 90 star dust for every friend who plays 4 weeks, the second outfit at two, the third and the title at three */
const INV_AB="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",INV_RE=/^[A-HJ-NP-Z2-9]{6}$/,INV_WK=4,INV_SHARDS=90,INV_MAX=3,INV_PRE="MOE-",INV_LATE=12;
const INV_URL=()=>typeof LB_URL!=="undefined"?LB_URL:"https://mtm-online.muaythaimoe.workers.dev";
const INV_GAME="https://manmercy.github.io/muay-thai-moe/";
const INV_TITLE="Golden-Handed Camp Owner";
const invP=G=>(G&&G.inv&&G.inv.p)||0,invN=G=>(G&&G.inv&&G.inv.n)||0;
/* the three outfits: re-dyes like the Songkran one, each with its own pixel effect */
if(typeof OUTFITS!=="undefined")Object.assign(OUTFITS,{
  pal:{name:"Best Friends lavender outfit",h:.76,s:.55,lm:1.25,sw:"#b79cf0",fx:"heart",hint:"Invite a friend, or start with a friend's code",need:G=>!!G.invBy||invP(G)>=1},
  gang:{name:"Our Gang sky-blue outfit",h:.55,s:.75,lm:1.1,sw:"#3fb4e8",fx:"spark",hint:"2 friends you invited reach week 4",need:G=>invN(G)>=2},
  star:{name:"Rainbow Starlight outfit",h:.62,s:.62,lm:1.32,rb:1,sw:"linear-gradient(90deg,#ff9ccf,#ffd27a,#9be89b,#7fd0ff,#b99cff)",fx:"star",hint:"3 friends you invited reach week 4",need:G=>invN(G)>=3}});
/* pixel effects, drawn inside drawFrame's transform (origin = the feet, up is negative y, h = sprite height) */
const INV_HEART=[".X.X.","XXXXX","XXXXX",".XXX.","..X.."];
function invPix(ctx,rows,x,y,p,col){ctx.fillStyle=col;for(let r=0;r<rows.length;r++)for(let c=0;c<rows[r].length;c++)if(rows[r][c]==="X")ctx.fillRect(Math.round(x+(c-rows[r].length/2)*p),Math.round(y+(r-rows.length/2)*p),p,p);}
function outfitFx(ctx,kind,h,cx,front){if(front===undefined)front=1; /* front=0: drawn behind the sprite, 1: in front */
  if(!front&&kind!=="spark"&&kind!=="ember")return;const rm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t=rm?600:(typeof performance!=="undefined"?performance.now():Date.now()),p=Math.max(1,Math.round(h/46)),seed=Math.abs(Math.round(cx||0))%97;
  ctx.save();ctx.globalAlpha*=1;
  if(kind==="heart"){ /* small lavender and pink hearts float up from the shoulders */
    for(let i=0;i<3;i++){const per=2100,ph=((t+i*per/3+seed*37)%per)/per,x=(i-1)*h*.2+Math.sin(ph*6.3+i)*h*.04,y=-h*(.55+ph*.45);
      ctx.globalAlpha=Math.sin(ph*Math.PI)*.9;invPix(ctx,INV_HEART,x,y,p,i===1?"#ff9ccf":"#c9a3ff");}}
  else if(kind==="spark"){ /* our gang: thin sky-blue aura rings rise around her legs — the far half behind her, the near half faint in front */
    if(!front){ctx.globalAlpha=.28+.08*Math.sin(t/300);ctx.fillStyle="#5fd3ff";ctx.beginPath();ctx.ellipse(0,0,h*.26,h*.05,0,0,Math.PI*2);ctx.fill();}
    ctx.globalCompositeOperation="lighter";
    for(let i=0;i<2;i++){const per=1700,ph=((t+i*per/2+seed*53)%per)/per,y=-ph*h*.38,rx=h*(.26-ph*.05),ry=h*.045*(1-ph*.3);
      ctx.globalAlpha=(1-ph)*(front?.35:.85);ctx.strokeStyle="#6fdcff";ctx.lineWidth=p;ctx.beginPath();ctx.ellipse(0,y,rx,ry,0,front?0:Math.PI,front?Math.PI:Math.PI*2);ctx.stroke();}
    if(front)for(let i=0;i<5;i++){ /* soap-bubble pixels drift up and wobble */
      const per=2600,ph=((t+i*per/5+seed*17)%per)/per,x=Math.round((((i*41+seed)%9)/8-.5)*h*.62+Math.sin(ph*9+i)*h*.03),y=Math.round(-h*(.08+ph*.9)),r=Math.max(2,Math.round(p*(1.6+(i%3)*.7)));
      if(Math.abs(x)<h*.1&&y<-h*.25)continue;ctx.globalAlpha=Math.sin(ph*Math.PI)*.85;ctx.strokeStyle="#bff3ff";ctx.lineWidth=Math.max(1,p*.6);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle="rgba(120,215,255,.18)";ctx.fill();ctx.fillStyle="#ffffff";ctx.fillRect(x-r*.45,y-r*.55,Math.max(1,p*.7),Math.max(1,p*.7));}
    if(front)for(let i=0;i<4;i++){const per=1700,ph=((t+i*per/4+seed*31)%per)/per,ang=i*1.57+ph*2.2,x=Math.round(Math.cos(ang)*h*.26),y=Math.round(-h*(.05+ph*.55));
      if(Math.abs(x)<h*.12)continue;ctx.globalAlpha=Math.sin(ph*Math.PI)*.9;ctx.fillStyle="#bff3ff";ctx.fillRect(x-p/2,y-p/2,p,p);}
    ctx.globalCompositeOperation="source-over";}
  else if(kind==="ember"){ /* v1.91.494 ladder outfits: warm embers drift up from her feet, a low fire glow */
    if(!front){ctx.globalAlpha=.3+.1*Math.sin(t/260);ctx.fillStyle="#ff7a2c";ctx.beginPath();ctx.ellipse(0,0,h*.24,h*.045,0,0,Math.PI*2);ctx.fill();}
    else{ctx.globalCompositeOperation="lighter";for(let i=0;i<7;i++){const per=1500,ph=((t+i*per/7+seed*23)%per)/per,x=Math.round((((i*29+seed)%11)/10-.5)*h*.5+Math.sin(ph*7+i)*h*.04),y=Math.round(-h*(.02+ph*.7));
      if(Math.abs(x)<h*.1&&y<-h*.3)continue;ctx.globalAlpha=(1-ph)*.95;ctx.fillStyle=i%3?"#ffb347":"#ff6a1a";ctx.fillRect(x,y,p*(ph<.5?2:1),p*(ph<.5?2:1));}ctx.globalCompositeOperation="source-over";}}
  else if(kind==="star"){ /* starlight: soft glowing ✦ sparkles bloom and fade around her, fine star dust drifts up, a pale halo at her feet */
    ctx.globalCompositeOperation="lighter";
    const S=[[-.26,-.8],[.24,-.66],[-.2,-.4],[.28,-.3],[.04,-1.0],[-.32,-.16],[.14,-.9],[.3,-.08]];
    S.forEach(([sx,sy],i)=>{const per=1900,ph=((t+i*per/S.length*1.7+seed*41)%per)/per;if(ph>.62)return;const a=Math.sin(ph/.62*Math.PI),x=Math.round(sx*h),y=Math.round(sy*h);
      const g=ctx.createRadialGradient(x,y,0,x,y,h*.07*a+1);g.addColorStop(0,"rgba(255,250,235,"+(.5*a)+")");g.addColorStop(1,"rgba(255,250,235,0)");ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(x-h*.08,y-h*.08,h*.16,h*.16);
      const r=Math.max(1,Math.round(a*3.4));const RB=["#ffb3d9","#ffd59a","#fff3a6","#b5f2b5","#a6e1ff","#cdb6ff"],rc=RB[(i+Math.floor(t/1900))%RB.length];ctx.globalAlpha=a;ctx.fillStyle="#fffaf0";ctx.fillRect(x-p,y-p,p*2,p*2);
      for(let k=1;k<=r;k++){const w=k<r?p:Math.max(1,p>>1);ctx.fillStyle=k<2?"#fffaf0":rc;ctx.fillRect(x-w/2,y-p-k*p,w,p);ctx.fillRect(x-w/2,y+p+(k-1)*p,w,p);ctx.fillRect(x-p-k*p,y-w/2,p,w);ctx.fillRect(x+p+(k-1)*p,y-w/2,p,w);}
      if(a>.7){ctx.globalAlpha=a*.6;ctx.fillStyle="#ffffff";[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([dx,dy])=>ctx.fillRect(x+dx*p*2-p/2,y+dy*p*2-p/2,p,p));}});
    for(let i=0;i<7;i++){const per=2600,ph=((t+i*per/7+seed*29)%per)/per,x=Math.round((((i*53+seed)%13)/12-.5)*h*.6+Math.sin(ph*6+i)*h*.03),y=Math.round(-h*(.05+ph*.95));
      ctx.globalAlpha=Math.sin(ph*Math.PI)*.8;ctx.fillStyle=["#ffb3d9","#ffd59a","#fff3a6","#b5f2b5","#a6e1ff","#cdb6ff"][i%6];ctx.fillRect(x,y,p,p);}
    ctx.globalCompositeOperation="source-over";
    const hg=ctx.createLinearGradient(-h*.28,0,h*.28,0),sh=(t/2400)%1;["#ff9ccf","#ffd27a","#fff08a","#9be89b","#7fd0ff","#b99cff"].forEach((c,j)=>hg.addColorStop(((j/5)+sh)%1,c));
    ctx.globalAlpha=.3+.08*Math.sin(t/420);ctx.save();ctx.scale(1,.18);ctx.fillStyle=hg;ctx.beginPath();ctx.arc(0,0,h*.28,0,Math.PI*2);ctx.fill();ctx.restore();}
  ctx.restore();}
/* this save's own code (made once, kept in the save); every code made on this device is remembered so a player can't invite herself */
function invMine(){try{return JSON.parse(localStorage.getItem("mtm_invmine")||"[]");}catch(e){return [];}}
const invNew=()=>{let s="";for(let i=0;i<6;i++)s+=INV_AB[Math.floor(Math.random()*INV_AB.length)];return s;};
/* the three codes of this camp; the first is the one it already had */
function invCodes(G){const I=G.inv=G.inv||{};if(!INV_RE.test(I.code||""))I.code=invNew();if(!Array.isArray(I.cs)||I.cs.length!==INV_MAX||I.cs[0]!==I.code)I.cs=[I.code,...Array.from({length:INV_MAX-1},invNew)];
  try{const m=invMine(),add=I.cs.filter(c=>!m.includes(c));if(add.length)localStorage.setItem("mtm_invmine",JSON.stringify(m.concat(add).slice(-60)));}catch(e){}return I.cs;}
const invCode=(G,i)=>invCodes(G)[i||0];
/* what each envelope shows: 0 waiting, 1 a friend has started, 2 the friend reached week 4. Friends beyond the first on one code fill the next empty envelope */
function invEnv(G){const cs=invCodes(G),I=G.inv,cp=I.cp||[],cn=I.cn||[],st=cs.map((c,i)=>cn[i]>0?2:cp[i]>0?1:0),n0=st.filter(x=>x===2).length,p0=st.filter(x=>x>0).length;let n=Math.min(INV_MAX,invN(G))-n0,p=Math.min(INV_MAX,invP(G))-p0;
  for(let i=0;i<INV_MAX&&p>0;i++)if(!st[i]){st[i]=1;p--;}for(let i=0;i<INV_MAX&&n>0;i++)if(st[i]===1){st[i]=2;n--;}return cs.map((c,i)=>({c,st:st[i]}));}
const invLink=(G,i)=>INV_GAME+"?inv="+invCode(G,i)+"&ref=invite";
const invT=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,o||{});}catch(e){}};
/* a friend's link: remember the code until she starts a new story camp */
(()=>{try{if(typeof location==="undefined")return;const u=new URL(location.href),c=(u.searchParams.get("inv")||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(INV_RE.test(c)&&!invMine().includes(c))localStorage.setItem("mtm_invin",c);}catch(e){}})();
const invLive=()=>typeof lbLive==="function"?lbLive():!!(typeof ONL!=="undefined"&&ONL.live);
async function invPost(b){if(!invLive())return false;try{const r=await fetch(INV_URL()+"/inv",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(b)});return r.ok;}catch(e){return false;}}
/* new story camp: if it came through a friend's link, tie it to that code and hand out the outfit */
function invOnNew(G){if(!G||G.casual)return;let c=null;try{c=localStorage.getItem("mtm_invin");}catch(e){}
  if(!c||!INV_RE.test(c)||invMine().includes(c))return;try{localStorage.removeItem("mtm_invin");}catch(e){}invTake(G,c,"link");}
function invTake(G,c,how){G.invBy=c;G.invHello=0;G.dust=(G.dust||0)+INV_SHARDS;if(typeof hofId==="function")hofId(G);invCode(G);invPost({code:c,camp:G.hofId,own:G.inv.code});invT("invite_used",{how});try{save();}catch(e){}}
/* "MOE-" in front keeps it apart from event codes; only a camp in its first weeks can take one */
if(typeof redeemCode==="function"){const _r=redeemCode;redeemCode=function(raw){const m=/^MOE-?([A-Z0-9]{6})$/.exec(String(raw||"").toUpperCase().replace(/\s+/g,""));if(!m)return _r.apply(this,arguments);
  if(!G||G.casual||G.trial||G.demo)return toast("A friend's code works in story mode");if(!INV_RE.test(m[1]))return toast("That code isn't right. Have another look");if(invMine().includes(m[1]))return toast("That's your own code. Send it to a friend");
  if(G.invBy)return toast("This camp has already opened a friend's envelope");if(typeof gameWeek==="function"&&gameWeek(G)>INV_LATE)return toast(`A friend's code is for a new camp, no later than week ${INV_LATE}`);
  invTake(G,m[1],"code");G.invHello=1;UI.modal={type:"invite",hello:1};try{AU.sfx&&AU.sfx("gift");}catch(e){}render();};}
if(typeof ACT!=="undefined"&&typeof ACT.startGame==="function"){const o=ACT.startGame;ACT.startGame=function(){const r=o.apply(this,arguments);try{invOnNew(G);}catch(e){}return r;};}
/* the friend's camp reached week 4 (checked at the end of each week; retried until the server answers) */
function invWeekCheck(G){if(!G||!G.invBy||G.invOk||G.casual||typeof gameWeek!=="function"||gameWeek(G)<=INV_WK)return;if(G.invTry&&Date.now()-G.invTry<60000)return;G.invTry=Date.now();
  if(typeof hofId==="function")hofId(G);invPost({code:G.invBy,camp:G.hofId,done:1}).then(ok=>{if(ok){G.invOk=1;try{save();}catch(e){}}});}
if(typeof endWeek==="function"){const ow=endWeek;window.endWeek=endWeek=function(){const r=ow.apply(this,arguments);try{invWeekCheck(G);}catch(e){}return r;};}
/* the inviter: fetch the count, then hand out what was reached (shards once; the outfits unlock by themselves) */
let invBusy=false;
function invRefresh(G,quiet){if(!G||!G.inv||!INV_RE.test(G.inv.code||"")||invBusy||!invLive())return;invBusy=true;
  Promise.all(invCodes(G).map(c=>fetch(INV_URL()+"/inv?code="+c).then(r=>r.ok?r.json():null).catch(()=>null))).then(L=>{invBusy=false;if(L.some(j=>!j||!j.ok))return;
    const I=G.inv,before={p:invP(G),n:invN(G)},old=(a,i)=>(a&&a[i])||0;I.cp=L.map((j,i)=>Math.max(old(I.cp,i),j.p|0));I.cn=L.map((j,i)=>Math.max(old(I.cn,i),j.n|0));
    I.p=Math.max(before.p,I.cp.reduce((a,b)=>a+b,0));I.n=Math.max(before.n,I.cn.reduce((a,b)=>a+b,0));I.at=Date.now();
    const got=[];if(I.p>=1&&before.p<1&&!G.invBy)got.push(OUTFITS.pal.name);
    const paid=I.pd!=null?I.pd:I.d1?1:0,due=Math.min(INV_MAX,I.n);if(due>paid){G.dust=(G.dust||0)+INV_SHARDS*(due-paid);I.d1=1;got.push(`✦ ${INV_SHARDS*(due-paid)} star shards`);}I.pd=Math.max(paid,due);
    if(I.n>=2&&before.n<2)got.push(OUTFITS.gang.name);if(I.n>=3&&before.n<3)got.push(OUTFITS.star.name+` · Title “${INV_TITLE}”`);
    if(I.p>before.p||I.n>before.n)invT("invite_count",{p:I.p,n:I.n});
    if(got.length){toast("🎁 Invite reward: "+got.join(" · "));try{AU.sfx&&AU.sfx("gift");}catch(e){}}
    try{save();}catch(e){}if(UI.modal&&["invite","settings","letter"].includes(UI.modal.type)||got.length)render();}).catch(()=>{invBusy=false;});}
/* a quiet check every 10 minutes once the player has shared her link */
if(typeof setInterval!=="undefined")setInterval(()=>{try{if(typeof G!=="undefined"&&G&&G.inv&&G.inv.sh&&(!G.inv.at||Date.now()-G.inv.at>600000))invRefresh(G,true);}catch(e){}},60000);
/* the welcome window for a friend who came in through a link: once, on the camp screen, not over a scene or the first quiet weeks' guides */
function invHelloTick(){if(typeof G==="undefined"||!G||!G.invBy||G.invHello||G.ended||UI.scene||UI.modal||UI.fight||UI.montage||UI.creator||UI.chat||onStage())return;
  if(typeof obOpen==="function"&&!obOpen("news"))return;G.invHello=1;try{save();}catch(e){}UI.modal={type:"invite",hello:1};render();}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{invHelloTick();}catch(e){}},4000);
const invTitle=G=>invN(G)>=3?INV_TITLE:"";
const invShareText=(G,i)=>`Come open a Muay Thai camp with me! Muay Thai Moe is free in your browser. Tap this link, start a new game and get an outfit with an effect plus ${INV_SHARDS} star dust right away (code ${INV_PRE}${invCode(G,i)})`;
/* an envelope: waiting, opened, and with the wax star once the friend has played four weeks */
const INV_ENV=[[".kkkkkkkkkkkkkk.","kWWWWWWWWWWWWWWk","kwWwwwwwwwwwwWwk","kwwWwwwwwwwwWwwk","kwwwWwwwwwwWwwwk","kwwwwWwrrwWwwwwk","kwwwwwrRRrwwwwwk","kwwwwwrrrrwwwwwk","kwwwwwwrrwwwwwwk","kwwwwwwwwwwwwwwk","kddddddddddddddk",".kkkkkkkkkkkkkk."],
  [".....kkkkkk.....","...kkwwwwwwkk...",".kkwwppwwppwwkk.","kddwpppppppppddk","kwdwpppppppppdwk","kwwdwpppppppdwwk","kwwwdwpppppdwwwk","kwwwwdwpppdwwwwk","kwwwwwdwpdwwwwwk","kwwwwwwddwwwwwwk","kddddddddddddddk",".kkkkkkkkkkkkkk."]].map(R=>R.map(r=>r.slice(0,16)));
const invEnvPic=st=>pxIcon(INV_ENV[st?1:0],{k:"#2a1a10",W:"#fffaf0",w:st===2?"#ffe08a":"#f4ead8",d:st===2?"#d9a520":"#cdb58a",r:"#c8283c",R:"#ff7d8a",p:st===2?"#c8283c":"#b79cf0"});
const INV_ST=["Not sent yet","Friend started","All done"];
const invWear=(id,o,px,on)=>`<canvas width="${px*2}" height="${px*2}" data-sprite="${id}" data-outfit="${o}" data-mode="guard" data-live="1"${on===false?' class="off"':""} aria-hidden="true"></canvas>`;
/* the window: pick an envelope, send it; what both sides get */
function inviteHTML(){if(!G)return "";const m=UI.modal||{};
  if(m.hello)return `<div class="invh"><span class="pill gold">A gift from a friend</span><h2>A friend invited you to this camp</h2>
    <div class="invpv">${["kati","mali","rin"].filter(id=>G.F[id]).map(id=>invWear(id,"pal",96)).join("")}</div>
    <p>You got <b>${esc(OUTFITS.pal.name)}</b><br>and star dust <b>✦ ${INV_SHARDS}</b></p><p class="meta">Play to week ${INV_WK} and your friend is rewarded too</p></div>
    <div class="mfoot"><button class="btn gold" data-act="invwearall">Put it on everyone</button><button class="btn primary" data-act="closeModal">Great!</button></div>`;
  const E=invEnv(G),n=invN(G),p=invP(G),i=UI.invI!=null?UI.invI:Math.max(0,E.findIndex(e=>!e.st)),e=E[i];
  const rw=(k,on,o,t,s)=>`<li class="${on?"got":""}"><i>${on?"✓":k}</i>${invWear("kati",o,72,on)}<b>${t}</b><small>${s}</small></li>`;
  return `<div class="inv"><h2>Invite a friend</h2>${invTitle(G)?`<span class="pill gold">${INV_TITLE}</span>`:""}
    <p class="invlead">Your friend opens one and starts playing: <b>you both gain</b></p>
    <div class="invenv" role="tablist">${E.map((x,j)=>`<button role="tab" aria-selected="${j===i}" class="s${x.st}" data-act="invpick" data-v="${j}">${invEnvPic(x.st)}<b>${"Envelope"} ${j+1}</b><small>${INV_ST[x.st]}</small></button>`).join("")}</div>
    <div class="invcode"><b>${INV_PRE}${e.c}</b></div>
    <div class="invgo"><button class="btn${typeof navigator!=="undefined"&&navigator.share?"":" primary"}" data-act="invcopy" data-v="${i}">Copy the invite</button>${typeof navigator!=="undefined"&&navigator.share?`<button class="btn primary" data-act="invshare" data-v="${i}">Send to a friend</button>`:""}</div>
    <input id="invlink" readonly value="${esc(invLink(G,i))}" aria-label="Invite link" tabindex="-1">
    <p class="invfr">${invWear("mali","pal",44)}<span>Your friend gets the heart outfit and <b>✦ ${INV_SHARDS}</b> right away</span></p>
    <h3>You get</h3><ol class="invl">${rw(1,p>=1||!!G.invBy,"pal","Heart outfit","A friend starts")}${rw(2,n>=2,"gang","Blue aura outfit",`2 friends at week ${INV_WK}`)}${rw(3,n>=3,"star","Starlight + title",`3 friends at week ${INV_WK}`)}</ol>
    <p class="invdust">plus <b>✦ ${INV_SHARDS}</b> for each friend who reaches week ${INV_WK}</p>
    ${invLive()?`<button class="btn sm ghost invck" data-act="invcheck">Check the count</button>`:`<p class="meta">Can't reach the server right now. The count updates when you play on the game's website</p>`}</div>`;}
/* the card at the top of Settings */
function inviteRowHTML(){if(typeof G==="undefined"||!G||G.casual||G.trial||G.demo)return "";const E=invEnv(G),k=E.filter(e=>e.st).length;
  return `<button class="invhero" data-act="invopen" data-v="settings"><span class="invhp">${invWear("kati","pal",76)}</span><span class="invht"><b>Invite a friend, get an outfit</b><small>${invTitle(G)||(k?`Friends in: ${k}/${INV_MAX} fighters in camp`:"For you and your friend")}</small><em>${INV_PRE}${(E.find(e=>!e.st)||E[0]).c}</em></span><span class="invhe">${E.map(e=>invEnvPic(e.st)).join("")}</span></button>`;}
async function invCopy(text){try{await navigator.clipboard.writeText(text);return true;}catch(e){}
  try{const el=document.getElementById("invlink");if(el){el.select();return document.execCommand("copy");}}catch(e){}return false;}
if(typeof ACT!=="undefined"){
  ACT.invopen=d=>{if(!G||G.casual)return;invCodes(G);UI.invI=null;const L=(G.mail||[]).find(x=>x.ev==="inv"&&!x.done);if(L)L.done=true;invT("invite_open",{from:(d&&d.v)||"menu",p:invP(G),n:invN(G)});UI.modal={type:"invite"};G.inv.at=0;invRefresh(G);render();};
  ACT.invpick=d=>{UI.invI=+d.v;render();};
  ACT.invcheck=()=>{if(!G)return;G.inv.at=0;invRefresh(G);toast("Checking the latest count…");};
  ACT.invcopy=async d=>{if(!G)return;const i=+((d&&d.v)||0),ok=await invCopy(invShareText(G,i)+"\n"+invLink(G,i));G.inv.sh=1;invT("invite_share",{how:"copy",slot:i+1});try{save();}catch(e){}toast(ok?"Copied. Paste it to your friend":"Could not copy. Give your friend the code instead");};
  ACT.invshare=async d=>{if(!G)return;const i=+((d&&d.v)||0);G.inv.sh=1;try{save();}catch(e){}try{await navigator.share({title:"Muay Thai Moe",text:invShareText(G,i),url:invLink(G,i)});invT("invite_share",{how:"share",slot:i+1});}catch(e){}};
  ACT.invwearall=()=>{if(!G)return;let n=0;for(const x of Object.values(G.F))if(x.camp==="player"&&x.canon&&typeof KIT_MASK!=="undefined"&&KIT_MASK[x.id]&&outfitOk(G,x,"pal")){x.outfit="pal";n++;}
    try{save();}catch(e){}UI.modal=null;toast(n?`Best Friends outfit on ${n} girls`:"No one in the camp can wear this outfit yet");render();};}
if(typeof homeHTML==="function"){const _h=homeHTML;window.homeHTML=homeHTML=function(){const h=_h.apply(this,arguments);return typeof G==="undefined"||!G||G.casual||G.trial||G.demo?h:h.replace(/(<div class="cmenu" role="menu">)/,m=>m+`<button class="btn sm" data-act="invopen" data-v="camp">${invEnvPic(0)} Invite a friend</button>`);};}
if(typeof module!=="undefined")module.exports={invCode,INV_RE,outfitFx};
