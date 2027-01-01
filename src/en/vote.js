/* ================= v1.91.615 (Man, 30 Dec 2026, 22:54, and "go" on 31 Dec): the favourite vote =================
   Fifteen days, 18 January to 1 February 2027 Thai time. Seven faces: the five girls, Coach Daeng and Nang Tani (a shadow until this camp has met her). One vote per device.
   Voting gives ✦60. Whoever has voted sees the percentages, except in the last three days; from 2 February everybody sees the winner, who says thank you in a short scene,
   and those who picked the winner get an outfit with a crown in the winner's colour. The server counts (branch cf-server, /vote); only a random string made for this vote and the pick are sent.
   Only percentages exist here, never how many people voted. Popup and tick: evpop.js. */
const VOT={k:"fav1",from:Date.UTC(2027,0,17,17),hide:Date.UTC(2027,0,29,17),to:Date.UTC(2027,1,1,17),end:Date.UTC(2027,1,15,17),
 who:["kati","mali","rin","ploy","fah","tani","coach"],pay:60,
 col:{kati:["#e0424a",.985,.8,1],mali:["#4b86f0",.6,.72,1.05],rin:["#3fae63",.38,.62,.95],ploy:["#9a5be0",.76,.62,.95],fah:["#f2b134",.12,.82,1.1],tani:["#8fd07a",.29,.5,1.05],coach:["#c23a3a",.0,.8,.72]}};
const votNow=()=>+hnTh()-7*36e5;
const votPh=()=>{const t=votNow();return t<VOT.from?"soon":t<VOT.hide?"open":t<VOT.to?"hide":t<VOT.end?"over":"gone";};
const votGet=()=>{try{const o=JSON.parse(localStorage.getItem("mtm_vote")||"{}");return o&&o.k===VOT.k?o:{k:VOT.k};}catch(e){return null;}},votPut=o=>{try{localStorage.setItem("mtm_vote",JSON.stringify(o));return true;}catch(e){return false;}};
const votId=()=>{const o=votGet();if(!o)return null;if(!o.id){let s="v";while(s.length<24)s+=Math.random().toString(36).slice(2);o.id=s.slice(0,24);if(!votPut(o))return null;}return o.id;};
const votT=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,Object.assign({k:VOT.k,ph:votPh()},o||{}));}catch(e){}};
const votMet=id=>id!=="tani"||!!(G&&G.gh&&(G.gh.shrine||G.gh.wins>0));
const votName=id=>!votMet(id)?"???":id==="tani"?"Nang Tani":id==="coach"?"Kru Daeng":(G.F[id]||{}).name||"";
const votFace=(id,f)=>id==="tani"?ASSET+(votMet(id)?"npc_tani_face.webp":"npc_tani_smile.webp"):id==="coach"?faceSrc("coach"):faceSrc(id,f||"happy");
const votCan=G=>!!G&&!G.casual&&!G.trial&&!G.demo;
FAV_SAY.tani=["","Me? …I won the banana contest three hundred years ago, too. Not a soul remembers."];
let votSel=null,votBusy=false,votAt=0;
/* what the server knows; without it the window shows what it was told last */
function votAsk(){if(votBusy||!lbLive()||Date.now()-votAt<20000)return;const id=votId();if(!id)return;votAt=Date.now();votBusy=true;fetch(`${LB_URL}/vote?k=${VOT.k}&id=${id}`).then(r=>r.json()).then(j=>{votBusy=false;votTake(j);if(UI.modal&&UI.modal.type==="vote")render();}).catch(()=>{votBusy=false;});}
function votTake(j){if(!j||!j.ok)return;const o=votGet();if(!o)return;if(j.mine&&VOT.who.includes(j.mine))o.pick=j.mine;if(j.pc)o.pc=j.pc;if(j.win&&VOT.who.includes(j.win))o.win=j.win;votPut(o);votPaint();}
/* ---------- the prize: the kit in the winner's colour, a small crown above the head ---------- */
Object.assign(OUTFITS,{cr:{name:"Favourite's Crown outfit",h:.12,s:.82,lm:1.1,sw:"#f2b134",fx:"f_cr",hint:"Vote for a favourite who comes first",need:G=>!!(G.flags&&G.flags.crOut)}});
LOOK_GROUPS[2][1].push("cr");FEST.cr={am:["glint"],mv:"rise",hit:["glint","lamp"],c1:"#ffd34a",c2:"#fff3b0"};
/* not on the outfit page before the vote opens, nor afterwards for those who did not win it */
{const _l=lookOutfits;lookOutfits=function(f){const L=_l.apply(this,arguments);return ["open","hide","over"].includes(votPh())||G&&G.flags&&G.flags.crOut?L:L.filter(k=>k!=="cr");};}
function votPaint(){const w=typeof G!=="undefined"&&G&&G.flags&&G.flags.crOut||(votGet()||{}).win,C=VOT.col[w];if(C&&OUTFITS.cr.sw!==C[0]){OUTFITS.cr.sw=C[0];OUTFITS.cr.h=C[1];OUTFITS.cr.s=C[2];OUTFITS.cr.lm=C[3];if(typeof TINTS!=="undefined")for(const k in TINTS)if(/\|cr(\||$)/.test(k))delete TINTS[k];}}
const VOT_CR=["X..X..X","X.XXX.X","XXXXXXX","XXXXXXX",".XXXXX."];
{const _o=outfitFx;window.outfitFx=outfitFx=function(x,kind,h,cx,front){if(kind!=="f_cr")return _o.apply(this,arguments);if(!front||x.canvas.dataset&&x.canvas.dataset.sil)return;
 const t=ffCalm()?600:performance.now(),p=Math.max(1,Math.round(h/44)),X=Math.round(h*.045),Y=-h*.905+Math.round(Math.sin(t/420)*p*.8);x.save();
 invPix(x,VOT_CR,X+p*.5,Y+p*.6,p,"#7a4a10");invPix(x,VOT_CR,X,Y,p,"#ffd34a");x.fillStyle="#fff6c8";x.fillRect(Math.round(X-p*2.5),Math.round(Y),p*4,Math.max(1,p>>1));x.fillStyle=OUTFITS.cr.sw;x.fillRect(Math.round(X-p*.5),Math.round(Y+p*.5),p,p);
 const g=(t%2600)/2600;if(g<.35){const a=Math.sin(g/.35*Math.PI),gx=Math.round(X+(Math.floor(t/2600)%2?-3.5:3.5)*p),gy=Math.round(Y-p*2.5);x.globalAlpha=a;x.fillStyle="#fff";x.fillRect(gx,gy-p,p,p*3);x.fillRect(gx-p,gy,p*3,p);}x.restore();};}
/* ---------- the window ---------- */
const votLeft=()=>{const s=Math.max(0,Math.floor((VOT.to-votNow())/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),q=x=>String(x).padStart(2,"0");return d?`${d} d ${h} h left`:`${q(h)}:${q(Math.floor(s%3600/60))}:${q(s%60)}`;};
const votShade=id=>votMet(id)?"":" shd";
function votBars(o,ph){const m=o.pick,pc=o.pc||{},mx=Math.max(1,...VOT.who.map(k=>pc[k]||0)),L=ph==="hide"?VOT.who:VOT.who.slice().sort((a,b)=>(pc[b]||0)-(pc[a]||0));
 return `<ol class="vot-b l-${CUR_LANG}${ph==="hide"?" hid":""}">${L.map(id=>`<li class="${id===m?"me":""}${ph==="over"&&id===o.win?" win":""}" style="--c:${VOT.col[id][0]}"><img class="${votShade(id)}" src="${votFace(id)}" alt=""><span class="vot-n">${esc(votName(id))}</span><span class="vot-g"><i style="width:${ph==="hide"?100:Math.max(2,Math.round((pc[id]||0)/mx*100))}%"></i></span><b>${ph==="hide"?"?":(pc[id]||0)+"%"}</b></li>`).join("")}</ol>`;}
function votHTML(){const o=votGet()||{},ph=votPh(),m=UI.modal||{},over=ph==="over",W=o.win;
 const top=over?`<div class="vot-w" style="--c:${VOT.col[W]?VOT.col[W][0]:"#ffd34a"}">${W?`<img class="${votShade(W)}" src="${votFace(W)}" alt=""><div><span>Everybody’s favourite</span><h2>${esc(votName(W))}</h2><b>${(o.pc||{})[W]||0}%</b></div>`:`<div><h2>Counting the votes…</h2></div>`}</div>`
  :`<div class="vot-t"><h2>Vote for your favourite</h2><span class="vot-cd noroll">${votLeft()}</span></div>`;
 let mid="",go="";
 if(over){const hit=o.pick&&o.pick===W;mid=(W&&o.pick?`<div class="vot-p${hit?" hit":""}">${hit?invWear("kati","cr",84):""}<p>${hit?"You called it! The crown outfit is yours.":`You chose ${esc(votName(o.pick))}`}</p></div>`:"")+(W?votBars(o,ph):"");
  go=W?`<button class="btn primary" data-act="votty">${votMet(W)?"Hear the thank-you ▸":"Look behind the camp ▸"}</button>`:"";}
 else if(o.pick){const S=FAV_SAY[o.pick];mid=`<div class="favok"><img src="${votFace(o.pick,S[0])}" alt=""><p><b>${esc(votName(o.pick))}</b>${S[1]}</p></div>${m.paid?`<p class="vot-pd">✦ +${VOT.pay}</p>`:""}${ph==="hide"?`<p class="vot-h">Last 3 days: the results are hidden</p>`:""}${o.pc||ph==="hide"?votBars(o,ph):""}`;}
 else{const s=votSel;mid=`<div class="favg vot-g7">${VOT.who.map(id=>`<button data-act="votsel" data-v="${id}" aria-pressed="${s===id}" class="${s===id?"on":""}${votMet(id)?"":" un"}" style="--c:${VOT.col[id][0]}"><img class="${votShade(id)}" src="${votFace(id)}" alt=""><b>${esc(votName(id))}</b></button>`).join("")}</div><div class="vot-r"><span>A vote gives ✦${VOT.pay}</span><span>${invWear("kati","cr",44)} If your pick wins: a crown outfit</span></div>`;
  go=`<button class="btn primary" data-act="votgo"${s&&!m.wait?"":" disabled"}>${m.wait?"Sending…":s?`Vote ${esc(votName(s))}`:"Choose one"}</button>`;}
 return `<div class="vot">${top}<div class="vot-m">${mid}</div></div>${evpFoot("vote",m.auto&&!over&&!o.pick,go)}`;}
UPG_MODAL.vote=votHTML;
function votOpen(from){if(!votCan(G))return;const ph=votPh();if(ph==="soon"||ph==="gone")return;votSel=null;UI.modal={type:"vote",auto:from==="auto"?1:0};votAsk();const o=votGet()||{};
 if(ph==="over"){o.seen=1;if(o.pick&&o.win===o.pick&&G.flags&&!G.flags.crOut){G.flags.crOut=o.win;save();}votPut(o);votPaint();}votT("vote_open",{from,voted:!!o.pick,met:votMet("tani")});}
Object.assign(ACT,{vote:d=>{votOpen(d&&d.v||"settings");render();},
 votsel:d=>{if(!votMet(d.v)){AU.sfx("miss");toast("Nobody in the camp has ever seen her face.");return;}votSel=d.v;AU.sfx("ui");render();},
 votgo:()=>{const m=UI.modal,p=votSel,id=votId();if(!m||m.wait||!p)return;const no=t=>{m.wait=0;AU.sfx("miss");toast(t);render();};if(!id||!lbLive())return no("The vote didn't get through. Try again.");
  m.wait=1;render();fetch(LB_URL+"/vote",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({k:VOT.k,id,pick:p})}).then(r=>r.json().then(j=>({s:r.status,j}))).then(({s,j})=>{
   if(!j||!j.ok){votT("vote_fail",{s});return no(s===429?"This network has no votes left. Try another connection.":s===403?"Voting has closed.":"The vote didn't get through. Try again.");}
   votTake(j);m.wait=0;const o=votGet();if(!o.paid){o.paid=1;votPut(o);G.dust=(G.dust||0)+VOT.pay;save();m.paid=1;}votT("vote_pick",{pick:j.mine,met:votMet("tani")});AU.sfx("level");render();}).catch(()=>{votT("vote_fail",{s:0});no("The vote didn't get through. Try again.");});},
 votty:()=>{const o=votGet()||{};if(o.win)votScene(o.win);}});
/* ---------- the winner says thank you ---------- */
const VOT_TY={kati:[["happy","Manager! I came first! I checked three times, and I wasn't holding the paper upside down!"],"She pins the results up beside the training schedule, then steps back to see if they are straight.",["flustered","Usually I have to fight to come first. …This time I haven't done anything yet."],["happy","Then I'll do it now. Ten laps for everybody who voted! Thank you!"]],
 mali:[["happy","Mali came first?! …Is everybody who voted hungry yet?"],"That morning, trays of sweets stood in a row from the camp gate down to the road, with a sign: Help yourself.",["flustered","Mali made them before the results came out. If I lost, I'd have something to cheer myself up with."],["happy","Thank you! This piece is yours, Manager. It's only a tiny bit bigger than the others~"]],
 rin:[["happy","The results are out. I came first. …I have had someone else count them again, twice."],"She takes off her glasses and wipes them, though they are already clean.",["flustered","My notebook has a column for everything, but none for something like this."],["happy","So I have added a new column. It is called \"Thank you\", and the first line belongs to everyone."]],
 ploy:[["happy","First place? …Let me see the numbers."],"She looks at it for a long time, then folds the sheet and puts it in her pocket.",["flustered","There have been plenty of wins in the ring, but this time nobody had to get hurt. …Strange. It's nice."],["happy","Thank you, everyone. The next fight will be worth every single vote."]],
 fah:[["happy","See? See? I told you there are plenty of people with taste!"],"She runs around the camp with a towel over her shoulders like a champion. Kati runs along behind, with no idea why they are running.",["flustered","…I wasn't going to look at first, you know. I was scared I'd come last."],["happy","Thanks, everybody! If you voted for me, come and get a high five. No limit!"]],
 coach:[["","…Who on earth voted for me?"],"Nobody in the camp will meet his eye. Kati turns away and counts the ropes of the ring.",["","All those people to choose from, and you go and pick an old man holding pads."],"That evening Kru Daeng treated the whole camp to moo kratha, and claimed he had come across some pork by chance.",["","Thanks. …Five o'clock tomorrow morning, same as always."]],
 tani:["Three in the morning. On the results pinned up outside the camp, drops of dew have settled in the shape of a heart.",["smile","I have seen it. You wrote my name at the very top."],["shy","For three hundred years people have written my name only on signs that warn children."],["smile","My thanks… I shall comb my hair quietly tonight. Sleep well."]],
 dark:["At the top of the results is a name nobody in the camp can read.","The banana trees behind the camp sway a little. There is no wind."]};
function votScene(w){const k=votMet(w)?w:"dark",f=G.F[w];UI.modal=null;votT("vote_thanks",{win:w,met:votMet(w)});AU.startMusic(k==="tani"||k==="dark"?"hub":"date");
 playScene(VOT_TY[k].map(x=>typeof x==="string"?{n:"nar",t:x}:w==="tani"?{n:"npc",who:"Nang Tani",img:"tani_"+x[0],t:x[1]}:w==="coach"?{n:"coach",t:x[1]}:{n:w,f:x[0],l:"casual",t:x[1]}),()=>{AU.startMusic("hub");render();},{bg:k==="tani"||k==="dark"?"night":f&&f.camp==="player"||w==="coach"?"gym":"cafe",look:"casual"});}
/* ---------- the popup and the row in Settings ---------- */
Object.assign(EVP,{vote:{on:G=>votCan(G)&&lbLive()&&["open","hide"].includes(votPh())&&!(votGet()||{pick:1}).pick,open:()=>votOpen("auto")},votres:{on:G=>votCan(G)&&votPh()==="over"&&!!(votGet()||{}).win&&!(votGet()||{}).seen,open:()=>votOpen("auto")}});
{const _c=codeContentHTML;codeContentHTML=function(){const h=_c.apply(this,arguments),ph=votPh(),o=votGet()||{};return ph==="soon"||ph==="gone"||!votCan(G)?h:`<div class="set"><span><b>Vote for your favourite</b><small>${ph==="over"?"The result is out":votLeft()}</small></span><button class="btn sm gold" data-act="vote">${ph==="over"||o.pick?"See results":"Vote"}</button></div>${h}`;};}
/* the countdown runs without drawing the page again; after the end the result is fetched once, so the popup knows it */
setInterval(()=>{try{const c=document.querySelector(".vot-cd");if(c){const t=votLeft();if(c.textContent!==t)c.textContent=t;}if(document.visibilityState==="visible"&&typeof G!=="undefined"&&G&&votPh()==="over"&&!(votGet()||{win:1}).win&&!UI.fight)votAsk();votPaint();}catch(e){}},1000);
