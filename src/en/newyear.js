/* ================= v1.91.612 (Man, 30 Dec 2026, 22:51 and 23:10): "New Year gift codes on Discord, seven days, seven things — an outfit with an effect, a special present with a scene for each girl, money, stars, a card" =================
   One code a day from 1 to 7 January, posted in the Discord code room (tools/discord-promo.js); every one of them works until the 15th, so whoever joins late finds a pile waiting. Once per save.
   It comes back by itself every January: the code carries the year. The words are only lightly hidden (the repository is public); a code does nothing before its own day. */
const HN_END=15,HN_W="U1RBUiBBTkdQQU8gR0lGVCBDQVJEIENBS0UgTFVDS1kgRklSRQ==",
 HN=[null,{n:"✦ 120",ic:"sp_dust"},{n:"฿15,000",ic:"env"},{n:"Special gift",ic:"g_giftbox"},{n:"R card",ic:"packet"},{n:"Cake for all",ic:"g_khanom"},{n:"SR card",ic:"packet"},{n:"Fireworks outfit",ic:"g_shorts"}];
/* days are counted in Thailand, where the codes are posted. HN_NOW only for looking at another day on a test page */
const hnTh=()=>new Date((typeof evTest==="function"&&evTest()&&window.HN_NOW||Date.now())+7*36e5);
const hnYr=()=>{const d=hnTh();return d.getUTCFullYear()+(d.getUTCMonth()===11?1:0);};
/* 0 = the day before, 1–15 = January, -1 = not now */
const hnDay=()=>{const d=hnTh(),m=d.getUTCMonth(),n=d.getUTCDate();return m===11&&n===31?0:m===0&&n<=HN_END?n:-1;};
const hnCan=G=>!!G&&!G.casual&&!G.trial&&!G.demo&&!G.ended;
const hnOf=G=>{const y=hnYr();if(!G.hny||G.hny.y!==y)G.hny={y,g:{}};return G.hny;};
const hnGot=G=>Object.keys(hnOf(G).g).length;
const hnT=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,Object.assign({day:hnDay(),got:G?hnGot(G):0},o||{}));}catch(e){}};
/* ---------- the outfit: midnight blue with gold, small fireworks go up beside her; in the ring her blows burst like them ---------- */
Object.assign(OUTFITS,{fw:{name:"New Year fireworks outfit",h:.64,s:.78,lm:.72,sw:"#2b3f9e",fx:"f_fw",hint:"New Year gift code, day 7, on Discord",need:G=>!!(G.flags&&G.flags.fwOut)}});
LOOK_GROUPS[1][1].push("fw");LOOK_FEST.push("fw");FEST.fw={am:["glint","lamp"],mv:"rise",hit:["glint","lamp"],c1:"#ffd34a",c2:"#ff7ab8"};
/* the outfits won by inviting friends, on the ladder, in the tower and in the shadow-battle shop were never listed on the outfit page: anything without a group goes to the prizes */
{const L=LOOK_GROUPS.flatMap(g=>g[1]);LOOK_GROUPS[2][1].push(...Object.keys(OUTFITS).filter(k=>!L.includes(k)));}
const HN_FWC=["#ffd34a","#ff7ab8","#7fd8ff","#9bf08a","#ffffff"];
{const _o=outfitFx;window.outfitFx=outfitFx=function(x,kind,h,cx,front){if(kind!=="f_fw")return _o.apply(this,arguments);if(!front||ffCalm()||x.canvas.dataset&&x.canvas.dataset.sil)return;
 const t=performance.now(),p=Math.max(1,Math.round(h/64)),sd=Math.abs(Math.round(cx||0))%97,per=2300,sq=(X,Y,z,c)=>{x.fillStyle=c;x.fillRect(Math.round(X-z/2),Math.round(Y-z/2),z,z);};
 for(let i=0;i<2;i++){const T=t+i*per/2+sd*41,k=Math.floor(T/per),ph=(T%per)/per,sg=(i+k)%2?1:-1,X=sg*h*(.3+.08*sxR(k+i*5+sd)),Y=-h*(.66+.14*sxR(k*3+i+sd)),c=HN_FWC[(k+i*2)%HN_FWC.length];
  if(ph<.3){const q=ph/.3,y=Y*(.15+.85*q);x.globalAlpha=.95;sq(X,y,p*1.6,"#fff4c0");x.globalAlpha=.5;sq(X,y+p*3,p,"#ffb347");x.globalAlpha=.25;sq(X,y+p*6,p,"#ffb347");}
  else{const q=(ph-.3)/.7,R=h*.17*(1-Math.pow(1-q,3)),g=q*q*h*.05;x.globalAlpha=Math.max(0,1-q*q);if(q<.1)sq(X,Y,p*4,"#fff");
   for(let j=0;j<10;j++){const a=j*.6283+k;sq(X+Math.cos(a)*R,Y+Math.sin(a)*R+g,q<.6?p*1.7:p,j%2?c:"#fff6cf");if(q<.72)sq(X+Math.cos(a+.3)*R*.55,Y+Math.sin(a+.3)*R*.55+g*.6,p,c);}}}
 x.globalAlpha=1;};}
/* ---------- a code ---------- */
function hnRedeem(y,w){const i=atob(HN_W).split(" ").indexOf(w)+1,d=hnDay(),bad=(t,why)=>{AU.sfx("miss");toast(t);hnT("ny7_code",{code:i,ok:0,why});};
 if(!hnCan(G))return bad("This code works in your main camp","mode");if(!i||y>hnYr())return bad("Code not found. Check the spelling and try again","word");
 if(d<0||y<hnYr())return bad("This code has expired","over");if(d<i)return bad(`This code opens on ${i} Jan`,"early");
 const H=hnOf(G);if(H.g[i]){hnOpen("again");return bad("This save has already used this code.","used");}
 H.g[i]=1;const R={d:i};
 if(i===1)G.dust=(G.dust||0)+120;else if(i===2)G.cash+=15000;else if(i===3)H.pick=1;
 else if(i===4||i===6){const c=dailyCard(G,i===4?"R":"SR");if(c)R.c=c;else{R.dust=i===4?60:150;G.dust=(G.dust||0)+R.dust;}}
 else if(i===5)for(const f of roster(G)){f.fatigue=0;f.morale=clamp((f.morale||0)+10,0,100);add(G,f.id,"bond",2);}
 else if(i===7)(G.flags=G.flags||{}).fwOut=1;
 save();hnT("ny7_code",{code:i,ok:1});AU.sfx(i>=6?"cgopen3":"cgopen");UI.modal={type:"ny7",res:R};}
{const _r=redeemCode;window.redeemCode=redeemCode=function(raw){const m=/^HNY(\d{4})([A-Z]+)$/.exec(String(raw||"").toUpperCase().replace(/[\s-]+/g,""));if(!m||!G)return _r.apply(this,arguments);hnRedeem(+m[1],m[2]);};}
/* ---------- the window: seven boxes, a place for the code, the way to Discord ---------- */
function hnOpen(from){if(!hnCan(G))return;UI.modal={type:"ny7",auto:from==="auto"?1:0};hnT("ny7_open",{from});}
const hnGirls=()=>["kati","mali","rin","ploy","fah","prod_B","pailin","baibua","tabtim","alicia","chaba"].filter(id=>HN_SAY[id]&&G.F[id]&&(G.F[id].camp==="player"||G.F[id].met&&(G.F[id].bond||0)>0));
function hnResHTML(R){const p=x=>`<div class="hn-res" role="status">${x}</div>`,d=R.d;
 if(d===1)return p(`${PIC("sp_dust")}<b>✦ +120</b>`);if(d===2)return p(`${PIC("env")}<b>+฿15,000</b>`);
 if(R.c){const C=CARDS[R.c.id];return p(`<span class="hn-cd r${C.r}"><img src="${cardFaceSrc(C)}" alt=""></span><b>${esc(C.t)}</b><em>${C.r}${R.c.isNew?" · new":""}</em>`);}
 if(R.dust)return p(`${PIC("sp_dust")}<b>✦ +${R.dust}</b>`);
 if(d===5)return p(`${PIC("g_khanom")}<b>Everyone's rested</b><em>Morale +10 · closer</em>`);
 if(d===7)return p(`<span class="hn-w">${roster(G).filter(f=>f.canon&&KIT_MASK[f.id]).slice(0,3).map(f=>invWear(f.id,"fw",84)).join("")}</span><button class="btn gold sm" data-act="ny7wear">Everyone wears it</button>`);return "";}
function ny7HTML(){const m=UI.modal||{},H=hnOf(G),d=hnDay(),n=hnGot(G),R=m.res,left=HN_END-d,
  box=i=>{const o=H.g[i],s=o?"open":i<=d?"now":"soon";return `<li class="hnb ${s}${R&&R.d===i?" just":""}${i===7?" big":""}">${i===7?`<span class="hnp">${invWear("kati","fw",72,o||i<=d?undefined:false)}</span>`:PIC(o||i===3?HN[i].ic:i%2?"g_giftbox":"g_giftbox2")}<b>${HN[i].n}</b><small>${o?"Got it":i<=d?"Open now":`${i} Jan`}</small></li>`;};
 const pick=H.pick?`<h3>Who gets the present?</h3><div class="hn-g">${hnGirls().map(id=>`<button data-act="ny7give" data-id="${id}"><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(G.F[id].name)}</b></button>`).join("")}</div>`:"";
 return `<div class="wnew wn2 hny"><div class="wn2h ny" style="background-image:url(${ASSET}bg_newyear.webp)"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${d<1?"Starts tomorrow":n>=7?"All collected!":left?`Codes open: ${left} days left`:"Last day"}</span><h2>New Year: 7 days, 7 gifts</h2></div></div>
  ${R&&R.d!==3?hnResHTML(R):""}${pick||`<ol class="hn7">${[1,2,3,4,5,6,7].map(box).join("")}</ol>${n<7&&d>0?`<div class="hn-in"><input id="hncode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code from Discord" aria-label="Code"><button class="btn gold" data-act="ny7use">Open box</button></div>`:""}${n<7&&!R?`<a class="hn-dc" href="${GATE.url}" target="_blank" rel="noopener" data-act="ny7dc">${d<1?"Join Discord for the first code ▸":"Get the codes on Discord ▸"}</a>`:""}`}</div>
  ${typeof evpFoot==="function"?evpFoot("ny7",m.auto):`<div class="mfoot"><button class="btn" data-act="closeModal">Close</button></div>`}`;}
UPG_MODAL.ny7=ny7HTML;
/* ---------- day three: a calendar made by hand, with one day circled in red. What the day is for is up to the player; what she does with it is up to her ---------- */
const HN_SAY={
 kati:[["happy","Wow, you made this? …Huh, there's no fight on the circled day. I know the whole schedule by heart"],
  ["\"Your day off. No training\"",["flustered","The whole day off? …Then what do I do?"],"She thinks about it longer than she ever has about a fight plan",["happy","Then I'll watch cartoons all morning, and after that, moo kratha! And no sneaking off to work, manager"]],
  ["\"The day we go out together\"",["flustered","A trip! …What shoes do I wear? I only have running shoes"],["happy","It's okay, we can run there!"]],
  "She circles the day next to it as well, and won't say what it's for"],
 mali:[["happy","It's so pretty! For the circled day, how many people should Mali cook for?"],
  ["\"You're not allowed in the kitchen that day\"",["pout","Not allowed!? Then who's going to cook?"],"You point at yourself",["happy","Then Mali will circle the next day too …in case the whole camp needs rice porridge"]],
  ["\"The day we eat wherever you want\"",["flustered","Really, any place? Mali has fourteen on her list"],["happy","Let's start with the most expensive one …just kidding~ The second one's fine"]],
  "She checks that day three more times, then pins the calendar to the fridge with a khanom krok magnet"],
 rin:[["happy","Thank you …But the data's incomplete. This circle has no label"],
  ["\"I kept it empty for you\"",["flustered","Free …meaning no schedule at all? The whole day?"],"She picks up a pencil, then puts it down",["happy","Then I'll use that day to sleep in. Requesting approval for nine o'clock"]],
  ["\"The day we play board games\"",["happy","How many games? I need the average time per game"],["flustered","…No. Don't tell me. We'll just play until we're sleepy"]],
  "In that day's box she writes, very small: \"Free (confirmed)\""],
 ploy:[["happy","You made it yourself? The lines are crooked …but it'll do. No opponent's name on the circled day. Who's it for?"],
  ["\"A day you don't have to be strong\"",["flustered","…Only one day?"],["happy","Joking. Even one is hard. I'll try"]],
  ["\"The day we run together in the morning\"",["happy","Five o'clock. Not five thirty"],["flustered","If you can't get up …someone will wait"]],
  "She rolls it up carefully and slips her own hair tie around it"],
 fah:[["happy","Whoa, you made this! What's the red circle, your birthday?"],
  ["\"The day you own the TV remote\"",["flustered","All day!? …Wait, wait, sign it first. Fah doesn't trust empty promises"],"You sign. She takes photos from three angles as evidence",["happy","Kati's done for. Twelve hours of Fah's dramas, back to back!"]],
  ["\"The day we ride wherever you want\"",["happy","Anywhere? Then let's go until the tank's empty"],["flustered","…Kidding. Just don't forget your helmet. Fah's worried about …the bike"]],
  "She slaps a lightning sticker over the circle and raises an eyebrow at you"],
 prod_B:[["happy","Good thick paper. It'll take watercolour …Where do I need to be on the circled day?"],
  ["\"A day with good light. Let's take photos\"",["flustered","How do you know the light will be good that day?"],"You say you guessed",["happy","…Then I'll save a roll of film"]],
  ["\"The day you're number one\"",["flustered","First at what"],"You answer: of that day",["happy","…I've never been that, you know. Remember that you said it"]],
  "She washes a pale watercolour into the circle, a colour you have no name for"],
 pailin:[["happy","Thank you …But you drew one box too many in February. I counted"],
  ["\"The extra day is yours\"",["flustered","You're giving me …a day that doesn't exist?"],["happy","Fine. Nobody can chase me about work on a day like that"]],
  ["\"I'll erase it, then\"",["pout","Don't"],"She pulls the calendar back faster than she punches",["flustered","…I've checked it. It passes"]],
  "In the extra box she writes in black ink: \"No work calls\""],
 baibua:[["happy","It's so lovely! …Oh no, I held it too hard, the corner's bent. I'm sorry"],
  ["\"No saying sorry on the circled day\"",["flustered","The whole day! Sor— …mmph"],"She covers her own mouth with her hand",["happy","I'll try …If one slips out, please don't scold me"]],
  ["\"The day you sleep in\"",["flustered","I've never done that. I get up at four, even the rooster is confused"],["happy","If I wake up first, I'll lie there quietly and wait"]],
  "She smooths the folded corner flat, then puts it under her pillow to press it one more night"],
 tabtim:[["happy","Wow, it's so pretty! What's the red circle for, boss?"],
  ["\"Free food, as many plates as you like\"",["flustered","…Say that again? I'm scared I heard it wrong"],["happy","I'll bring my own pot!"]],
  ["\"The day we go to the morning market\"",["happy","Let's go! I'll teach you how to haggle"],["happy","You just stand there looking sad. Leave the rest to me"]],
  "She laughs so loud that the rooster next door crows back"],
 alicia:[["happy","Handmade! …You cut the paper crooked. I like it. And this red circle, what are we shooting? Do I need an outfit?"],
  ["\"No cameras that day\"",["flustered","No cameras …So when do I smile?"],"You tell her: whenever you feel like it",["happy","…Then how about right now"]],
  ["\"The day you're the director\"",["happy","Really! Then you play the tree"],["flustered","…A tree standing close to me"]],
  "She takes one photo of the calendar, and doesn't post it"],
 chaba:[["happy","…You made this? The red circle. What day"],
  ["\"The day you can say as many words as you like\"",["flustered","…Waste of words"],["happy","But save it. That day Chaba will tell you about the sea. It's long"]],
  ["\"The day we go to the sea\"",["happy","I'm in"],"She answered faster than she ever has",["flustered","…Chaba will teach you knots too"]],
  "She ties a thin cord to the corner of the calendar, in a knot no storm can undo"]};
function hnScene(id){const S=HN_SAY[id],f=G.F[id],H=hnOf(G);if(!S||!H.pick)return;delete H.pick;H.to=id;const b0=(f.bond||0)+(f.bondX||0);add(G,id,"bond",16);const up=Math.round(((f.bond||0)+(f.bondX||0)-b0)*2)/2;save();
 const L=x=>typeof x==="string"?{n:"nar",t:x}:{n:id,f:x[0],l:"casual",t:x[1]},C=(x,i)=>({t:x[0],fx:()=>hnT("ny7_gift",{girl:id,pick:i}),then:x.slice(1).map(L)});UI.modal=null;AU.startMusic("date");
 playScene([{n:"nar",t:"You hand her a New Year calendar you made yourself. One day is circled in red"},L(S[0]),{choice:[C(S[1],1),C(S[2],2)]},L(S[3]),{n:"nar",t:up>0?`Bond with ${f.name} +${up}`:`${f.name} Very happy.`}],
  ()=>{AU.startMusic("hub");render();},{bg:f.camp==="player"?"gym":id==="prod_B"?"river_dawn":"cafe",look:"casual"});}
Object.assign(ACT,{ny7:d=>{hnOpen(d&&d.v||"settings");render();},
 ny7use:()=>{const el=document.getElementById("hncode"),v=el&&el.value||"";if(!v.trim()){toast("Type a code in the box first, then tap Redeem");return;}redeemCode(v);render();},
 ny7dc:()=>hnT("discord_open",{from:"ny7"}),
 ny7give:d=>hnScene(d.id),
 ny7wear:()=>{let n=0;for(const x of Object.values(G.F))if(x.camp==="player"&&x.canon&&KIT_MASK[x.id]){x.outfit="fw";n++;}hnT("ny7_wear",{n});save();UI.modal=null;AU.sfx("level");render();}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="hncode"){e.preventDefault();ACT.ny7use();}});
/* in Settings, on the page for codes, while it lasts */
{const _c=codeContentHTML;codeContentHTML=function(){const h=_c.apply(this,arguments);return hnDay()<0||!hnCan(G)?h:`<div class="set"><span><b>New Year: 7 days, 7 gifts</b><small>Got ${hnGot(G)}/7</small></span><button class="btn sm gold" data-act="ny7">Open</button></div>${h}`;};}
