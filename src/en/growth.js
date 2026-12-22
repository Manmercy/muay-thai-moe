/* ================= v1.91.498 (Man 16 ธ.ค.): camp growth — one ladder for camp level, activities, upgrades, fame, events and the wider world =================
   Plan: project doc claude/camp-growth-system.md
   - beauty (cleaning / repairs) now matters: Lv.4/5 need 6/8, visitors read it, and it slips by 1 after 6 weeks without care
   - five camp activities grow with the camp level (three named tiers each)
   - the camp-path page shows what the next level needs and what it opens */

/* ---- beauty: slips slowly without care ---- */
const BEAUTY_SLIP_WK=6;
function beautyWeek(G){if(!G||G.casual||!G.camp)return;const now=gameWeek(G),b=G.camp.beauty||0;
  if(G.camp.bPrev==null||b>G.camp.bPrev||G.camp.bAbs==null){G.camp.bAbs=now;G.camp.bPrev=b;return;}
  if(b>0&&now-G.camp.bAbs>=BEAUTY_SLIP_WK){G.camp.beauty=b-1;G.camp.bAbs=now;G.log.push(`The camp is getting a little run-down, beauty ${b-1}/10 · repair the camp together to make it shine again`);}
  G.camp.bPrev=G.camp.beauty||0;}
{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{beautyWeek(G);}catch(e){console.error(e);}return r;};}
/* visitors (tourists, media, ticket buyers) pay more at a beautiful camp: ×0.8 at 0 → ×1.2 at 10 */
const beautyMul=G=>.8+clamp((G.camp&&G.camp.beauty)||0,0,10)*.04;

/* ---- activities grow with the camp ---- */
const ACT_TIERS={
  tourist:{lv:[1,3,4],n:["Teach tourists Muay Thai","Host Muay Thai tour groups","Two-week Muay Thai course"],
    d:["+฿3,500 · fatigue +7","~฿5,500 with camp beauty · reputation +0.3 · fatigue +7","~฿8,500 with camp beauty · reputation +0.6 · fatigue +8"],
    fx:[null,G=>{const c=Math.round(2000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.3;return `The tour group loved it, +฿${c.toLocaleString()} · good reviews, reputation +0.3`;},
        G=>{const c=Math.round(5000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.6;roster(G).forEach(f=>f.fatigue=clamp(f.fatigue+1,0,100));return `The two-week students wai goodbye in tears, +฿${c.toLocaleString()} · reputation +0.6`;}]},
  fightnight:{lv:[1,3,5],n:["Camp fight night, sell tickets","Packed-yard ticketed fight night","Sirichai Fight Night"],
    d:["+฿4,000 · fame +1 · fatigue +6","~฿7,000 with reputation and camp beauty · reputation +1.5 · fatigue +6","The big monthly show · ~฿10,000 · reputation +2.5 · everyone's morale +6 · fatigue +7"],
    fx:[null,G=>{const c=Math.round(3000*beautyMul(G)*(1+Math.min(G.rep,80)/200)/100)*100;G.cash+=c;G.rep+=.5;return `The crowd spills over the yard, +฿${c.toLocaleString()} · reputation +0.5`;},
        G=>{const now=gameWeek(G);if(G.sfnAbs!=null&&now-G.sfnAbs<4){const c=Math.round(3000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.5;return `The big show already ran this month, so a small one adds +฿${c.toLocaleString()} · next big show in ${4-(now-G.sfnAbs)} weeks`;}
          G.sfnAbs=now;const c=Math.round(6000*beautyMul(G)*(1+Math.min(G.rep,90)/300)/100)*100;G.cash+=c;G.rep+=1.5;roster(G).forEach(f=>{f.morale=clamp(f.morale+6,0,100);f.fatigue=clamp(f.fatigue+1,0,100);});G.sfnN=(G.sfnN||0)+1;
          return `Sirichai Fight Night no. ${G.sfnN}. The spotlights fill the ring and the whole district comes to watch, +฿${c.toLocaleString()} · reputation +1.5 · everyone's morale +6`;}]},
  clip:{lv:[1,2,4],n:["Post training clips on social","Pro-angle training clips","Behind-the-scenes clip series"],
    d:["Fame +0.9 · fatigue +3","Reputation +1.2 · fatigue +3","Reputation +1.6 · camp shop sells better for two weeks · fatigue +3"],
    fx:[null,G=>{G.rep+=.3;return "Better camera angles, more shares, reputation +0.3";},
        G=>{G.rep+=.7;if(typeof merchOf==="function"){merchOf(G).promo={live:1,until:gameWeek(G)+2};}return "The behind-the-scenes series gets followers, reputation +0.7 · camp shop sells better for two weeks";}]},
  kids:{lv:[1,3,5],n:["Kids' Muay Thai class","Kids' class filling the yard","Sirichai Kids' Muay Thai School"],
    d:["+฿1,800 · fame +0.4 · fatigue +3","Earn ฿3,000 · reputation +0.5 · fatigue +3","Earn ฿4,300 · reputation +0.7 · everyone's morale +2 · fatigue +3"],
    fx:[null,G=>{G.cash+=1200;G.rep+=.1;return "Parents bring more kids, +฿1,200";},
        G=>{G.cash+=2500;G.rep+=.3;roster(G).forEach(f=>f.morale=clamp(f.morale+2,0,100));return "The kids wai the teachers together across the yard, +฿2,500 · everyone smiles";}]},
  media:{lv:[1,4,5],n:["Host a press feature","Host a documentary crew","A national TV show films here"],
    d:["Fame +2 · morale +4","Reputation ~+2.8 with camp beauty · morale +4","Reputation ~+3.6 with camp beauty · morale +5"],
    fx:[null,G=>{const r=+(.8*beautyMul(G)).toFixed(1);G.rep+=r;return `The documentary crew praises how beautiful the camp is, reputation +${r}`;},
        G=>{const r=+(1.6*beautyMul(G)).toFixed(1);G.rep+=r;roster(G).forEach(f=>f.morale=clamp(f.morale+1,0,100));return `On TV nationwide, reputation +${r}`;}]}};
const actTier=(G,k)=>{const T=ACT_TIERS[k];if(!T||!G)return 0;const lv=campLevel(G);let t=0;T.lv.forEach((L,i)=>{if(lv>=L)t=i;});return t;};
for(const [k,T] of Object.entries(ACT_TIERS)){const A=CAMP_ACTIONS[k];if(!A)continue;
  Object.defineProperty(A,"name",{get(){const t=typeof G!=="undefined"&&G?actTier(G,k):0;return T.n[t]+(t?` (tier ${t+1})`:"");},configurable:true});
  Object.defineProperty(A,"desc",{get(){const t=typeof G!=="undefined"&&G?actTier(G,k):0,nx=T.lv[t+1];return T.d[t]+(nx?` · Camp Lv.${nx} for the next tier`:"");},configurable:true});}
{const _ca=doCampAction;doCampAction=function(G,k){const note=_ca.apply(this,arguments);if(note==null)return note;
  const T=ACT_TIERS[k],t=actTier(G,k);if(!T||!t||!T.fx[t])return note;let x="";try{x=T.fx[t](G)||"";}catch(e){console.error(e);}return x?`${note} · ${x}`:note;};}

/* ---- the camp path: what each level needs and opens ---- */
const CAMP_STAGE=[null,
  {area:"subdistrict",ev:"Neighbours, shops, kids around the camp",world:"Subdistrict-level fights"},
  {area:"district",ev:"Local TV, regular fight fans, viral clips",world:"District-level fights"},
  {area:"Province",ev:"The governor visits, provincial sponsors, rival camps come to look",world:"Provincial championship"},
  {area:"Province's top camp",ev:"Regional scouts, documentary crews, foreign tour groups",world:"Known outside the province"},
  {area:"the North",ev:"National-team coaches, big Bangkok camps, foreign reporters",world:"Ready for a regional invitation"}];
/* v1.91.498 (Man: "ตัวหนังสือเยอะ รกมาก"): progress bars and short chips instead of sentences; only the next level is open, the rest fold into one line each */
const gBar=(v,max)=>{const ok=v>=max;return `<span class="gbar ${ok?"ok":""}"><i style="width:${Math.min(100,Math.round(v/max*100))}%"></i></span><b class="gnum ${ok?"ok":""}">${ok?"✓":`${Math.floor(v)}/${max}`}</b>`;};
const gChips=a=>a.length?`<div class="gchips">${a.map(x=>`<span class="gchip">${x}</span>`).join("")}</div>`:"";
function lvOpens(L){return [...Object.entries(ACT_TIERS).flatMap(([k,T])=>T.lv.map((x,i)=>i&&x===L?"🎯 "+T.n[i]:null).filter(Boolean)),
  ...Object.entries(CAMP_ACTIONS).filter(([k,a])=>a.clv===L).map(([k,a])=>"🎯 "+a.name),
  ...Object.entries(FACILITIES).filter(([k,F])=>F.req&&F.req.lv===L).map(([k,F])=>"🏗️ "+F.name),
  ...Object.entries(STAFF).filter(([k,S])=>S.req&&S.req.lv===L).map(([k,S])=>"👤 "+S.name),
  ...Object.entries(FAC_LV_GATE).flatMap(([k,g])=>g.filter(([f,n])=>n===L).map(([f])=>`🏗️ ${FACILITIES[k].name} ${f+1}+`)),
  ...(SPB_SLOTS[L]>SPB_SLOTS[L-1]?[`🤝 Sponsors ${SPB_SLOTS[L]} slots`]:[])];}
const lvPerks=L=>[L>1?`Fees +${Math.round((CAMP_LV_FEE[L]-1)*100)}%`:"Normal fees",`Assistants ${CAMP_LV_STAFF[L]} fighters in camp`,...(CAMP_LV_UPKEEP[L]?[`Upkeep ${fmt(CAMP_LV_UPKEEP[L])}`]:[])];
function campPathHTML(){const lv=campLevel(G),t=facTotal(G),rep=Math.max(G.rep||0,G.repBest||0),b=bty(G),nx=lv<CAMP_LV_MAX?lv+1:null;
  const dots=Array.from({length:CAMP_LV_MAX},(_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("");
  const next=nx?`<section class="gnext px" style="background-image:linear-gradient(90deg,rgba(20,16,32,.97) 0%,rgba(20,16,32,.9) 55%,rgba(20,16,32,.35) 100%),url(${ASSET}gym${nx}.webp)"><h4>To Lv.${nx} ${CAMP_LV_NAME[nx]}</h4>
     <div class="greq"><span>🏗️ Upgrades</span>${gBar(t,CAMP_LV_STEPS[nx])}${CAMP_LV_REP[nx]?`<span>⭐ Reputation</span>${gBar(rep,CAMP_LV_REP[nx])}`:""}${CAMP_LV_BEAUTY[nx]?`<span>🧹 Beauty</span>${gBar(b,CAMP_LV_BEAUTY[nx])}`:""}</div>
     <small class="glbl">Opens at this level</small>${gChips([...lvPerks(nx).slice(0,1),...lvOpens(nx)])}</section>`:`<p class="meta center">Top camp level for now</p>`;
  const rows=Array.from({length:CAMP_LV_MAX},(_,i)=>i+1).map(L=>`<details class="glv ${L===lv?"now":L<lv?"done":"lock"}"><summary><i class="gthumb" style="background-image:url(${ASSET}gym${L}.webp)"></i><b>Lv.${L}</b> ${CAMP_LV_NAME[L]}<span>${L<lv?"✓":L===lv?"Now":"🔒"}</span></summary>${gChips([...lvPerks(L),...lvOpens(L)])}</details>`).join("");
  return `<h2>Camp path</h2><div class="ghead"><span class="gdots">${dots}</span><b>Lv.${lv} ${CAMP_LV_NAME[lv]}</b></div>${gChips(lvPerks(lv))}
   <div class="gbeauty"><span>🧹 Beauty</span><span class="pips">${Array.from({length:10},(_,i)=>`<i class="${i<b?"on":""}"></i>`).join("")}</span><b>${b}/10</b></div>
   ${next}<div class="glvs">${rows}</div><button class="btn primary" data-act="gofac">Upgrade camp ▸</button>`;}

/* ---- stage events: who comes knocking depends on how far the camp's name reaches (Lv.2–5) — each can come back a year later, never two years running ---- */
const bty=G=>(G.camp&&G.camp.beauty)||0;
const STAGE_EVENTS=[
 {id:"sg_messy",lv:2,from:6,to:46,need:G=>bty(G)<=3,bg:"camp_day",steps:[
  {n:"nar",t:"A parent leading a child stops at the camp gate, looking at the pile of old wood and torn heavy bags."},
  {n:"npc",who:"The boy's mother",t:"Um… this camp is still open, right? The sign out front is so faded I can't read it."},
  {n:"coach",t:G=>`${ME(G)} People judge a camp by its looks before its fighting. Who'd send their kid to a mess like this?`},
  {choice:[{t:"Clean up the whole camp right now (−฿1,500 · beauty +2)",fx:G=>{G.cash-=1500;G.camp.beauty=Math.min(10,bty(G)+2);tire(G,3);},then:[{n:"nar",t:"The whole camp sweeps up and repaints the sign. The boy signs up that very afternoon."},{n:"kati",f:"happy",l:"train",t:"The camp looks so much nicer! Why didn't we do this ages ago?"}]},
   {t:"Later. Training matters more right now",fx:G=>{G.rep=Math.max(0,G.rep-.5);},then:[{n:"nar",t:"The boy's mother leads him back the way they came."},{n:"coach",t:"…That's one student gone."}]}]}]},
 {id:"sg_governor",lv:3,from:10,to:44,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"A black van with the provincial flag stops outside. The secretary walks in first with a thick folder."},
  {n:"npc",who:"Governor's secretary",t:"The governor would like to visit the camp that's put our province on the map next week. May I check the preparations?"},
  {n:"coach",t:G=>bty(G)>=6?"The camp's already looking its best for guests. A big welcome or a real training day, either works.":"The camp isn't very tidy yet. If we're putting on a show, we'll need a big clean-up."},
  {choice:[{t:"Hold a full welcome (−฿5,000 · reputation depends on camp beauty)",fx:G=>{G.cash-=5000;G.rep+=bty(G)>=6?3:1.5;tire(G,5);},then:[{n:"nar",t:G=>bty(G)>=6?"The governor can't stop praising it. Photos of the camp are on the province's page by evening.":"The day goes fine, but the photographer avoids the corner by the old shed."}]},
   {t:"Let him see an ordinary training day",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",2));},then:[{n:"npc",who:"Provincial governor",t:"This is what I wanted to see. Real sweat, real gloves."},{n:"kati",f:"happy",l:"train",t:"Governor, try holding the pads for me!"}]}]}]},
 {id:"sg_rivalvisit",lv:3,from:8,to:44,need:G=>true,bg:"gym",steps:[
  {n:"nar",t:"A Muay Thai coach from a camp in another district asks to watch training, a little notebook in hand."},
  {n:"npc",who:"Coach from another district",t:"I hear Sirichai turns out good fighters fast. Could I watch a day of training?"},
  {n:"coach",t:"If we let them watch, they'll go home knowing more. But the sport grows by sharing."},
  {choice:[{t:"Open the camp to them fully (reputation +1.5)",fx:G=>{G.rep+=1.5;},then:[{n:"npc",who:"Coach from another district",t:"Generous like this? I'll tell the whole province."}]},
   {t:"Let them watch the warm-up only, then train for real in private (morale +3)",fx:G=>{roster(G).forEach(f=>f.morale=clamp(f.morale+3,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"My secret moves are still a secret!"}]}]}]},
 {id:"sg_schoolsafe",lv:3,from:6,to:40,need:G=>true,bg:"hall",steps:[
  {n:"nar",t:"The headteacher of the provincial school calls. They'd like the camp to teach self-defence to two hundred girls."},
  {n:"coach",t:"There's no money in it, but it wins the whole province's heart. Our fighters will be a bit tired."},
  {choice:[{t:"Teach all day (reputation +2 · everyone's fatigue +8)",fx:G=>{G.rep+=2;tire(G,8);},then:[{n:"kati",f:"happy",l:"train",t:"The kids can hold a guard now! On the way out someone ran up and asked for my autograph!"}]},
   {t:"Send Kru Daeng on his own (reputation +1)",fx:G=>{G.rep+=1;},then:[{n:"coach",t:"Two hundred students… I lost my voice for three days."}]}]}]},
 {id:"sg_scout",lv:4,from:12,to:44,need:G=>roster(G).length>=2,bg:"gym",steps:[
  {n:"nar",t:"A man in a cap has sat quietly at the back of the training yard for two days. On the third he walks over and hands you his card."},
  {n:"npc",who:"Regional scout",t:"I watch fights all over the North. A camp that trains this seriously is hard to find. Could one of your fighters hit pads for me?"},
  {inject:G=>{const R=roster(G).slice().sort((a,b)=>(b.lvl||0)-(a.lvl||0)).slice(0,2);if(R.length<2)return [];
    return [{choice:R.map(f=>({t:`${f.name} steps up to hit pads`,fx:G=>{G.rep+=2;add(G,f.id,"morale",8);add(G,f.id,"trust",3);},then:[{n:"npc",who:"Regional scout",t:`${f.name}… I've written her name down. I expect we'll meet again on a big stage.`}]}))}];}}]},
 {id:"sg_documentary",lv:4,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"A documentary crew from Bangkok carries cameras into the camp, here to film \"Women's Muay Thai Camps of the North\"."},
  {n:"npc",who:"Documentary director",t:G=>bty(G)>=7?"The light in this camp is gorgeous. No set dressing needed, we can shoot from any angle.":"Sorry… some corners will have to stay off camera. It'd help a lot if you could tidy up first."},
  {choice:[{t:"Film it just as it is",fx:G=>{G.rep+=bty(G)>=7?3:1.5;},then:[{n:"nar",t:G=>bty(G)>=7?"The documentary airs, and shots of the camp on a training day are shared across the country.":"The documentary airs. People praise the fighters, but most shots of the camp were cut."}]},
   {t:"Ask for one day to tidy up (−฿3,000 · beauty +1)",fx:G=>{G.cash-=3000;G.camp.beauty=Math.min(10,bty(G)+1);G.rep+=bty(G)>=7?3:2;tire(G,3);},then:[{n:"kati",f:"happy",l:"train",t:"I polished the belt case until I could see my face in it."}]}]}]},
 {id:"sg_tourgroup",lv:4,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"A double-decker bus pulls up and thirty foreign tourists pile out with cameras and mongkhon headbands fresh from the market."},
  {n:"npc",who:"Tour guide",t:"My group wants to learn the real wai khru and mae mai. They'll pay whatever it takes."},
  {n:"coach",t:"Teach them right. Muay Thai isn't just kicking and punching. The wai khru is its heart."},
  {choice:[{t:"Teach wai khru and mae mai all day (pay depends on camp beauty · fatigue +10)",fx:G=>{const c=Math.round(10000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=1;tire(G,10);},then:[{n:"nar",t:"In the evening the whole group performs the wai khru together in the yard, pi chawa music from an old speaker ringing down the lane."}]},
   {t:"Take half the group and teach them properly (reputation +1.5 · fatigue +4)",fx:G=>{G.cash+=4000;G.rep+=1.5;tire(G,4);},then:[{n:"kati",f:"happy",l:"train",t:"A lady from Spain asked for ten photos with me!"}]}]}]},
 {id:"sg_national",lv:5,from:10,to:44,need:G=>true,bg:"gym",steps:[
  {n:"nar",t:"The national team coach drops by unannounced and watches training quietly by the ring under the spotlights."},
  {n:"npc",who:"National team coach",t:"I've heard Sirichai's name at a lot of venues. Now I've seen it myself. Your training system is as good as any camp in Bangkok."},
  {n:"coach",t:"…I never thought I'd hear those words in my life."},
  {choice:[{t:"Ask him to point out our fighters' weaknesses (everyone EXP +30)",fx:G=>{roster(G).forEach(f=>gainXP(G,f,30));},then:[{n:"npc",who:"National team coach",t:"Left guard drops when you're tired. Every one of you. Fix that and you've won half the fight."}]},
   {t:"Ask him to stay for dinner with the whole camp (reputation +2 · morale +5)",fx:G=>{G.rep+=2;roster(G).forEach(f=>f.morale=clamp(f.morale+5,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"The national coach ate two bowls of Auntie Daeng's khao soi!"}]}]}]},
 {id:"sg_bigcamp",lv:5,from:12,to:44,need:G=>roster(G).length>=3,bg:"camp",steps:[
  {n:"nar",t:"An executive from a famous Bangkok camp arrives in a crisp suit with a folder of contracts."},
  {n:"npc",who:"Bangkok camp executive",t:"We'd like to partner with Sirichai. Send your fighters to Bangkok for a training exchange, or sell us the rights to franchise the camp name."},
  {n:"coach",t:"The Sirichai name isn't for sale. A training exchange is worth a thought, though."},
  {choice:[{t:"Refuse it all. Sirichai belongs here (everyone's trust +4)",fx:G=>{roster(G).forEach(f=>add(G,f.id,"trust",4));G.rep+=.5;},then:[{n:"kati",f:"happy",l:"train",t:"I knew that's what you'd say!"}]},
   {t:"Accept only a one-week training exchange (+฿15,000 · EXP +20 · fatigue +10)",fx:G=>{G.cash+=15000;roster(G).forEach(f=>gainXP(G,f,20));tire(G,10);},then:[{n:"coach",t:"Go learn their ways, but don't forget where home is."}]}]}]},
 {id:"sg_foreignpress",lv:5,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"A foreign sports reporter asks to interview \"the most famous women's camp in the North\", with an interpreter in tow."},
  {n:"npc",who:"Foreign reporter",t:"What makes Muay Thai different from other combat sports?"},
  {choice:[{t:"Talk about the wai khru and the respect at the heart of Muay Thai (reputation +3)",fx:G=>{G.rep+=3;},then:[{n:"nar",t:"The article about Sirichai's wai khru gets translated into six languages."}]},
   {t:"Let the camp's fighters tell their own stories (everyone's morale +6 · reputation +2)",fx:G=>{G.rep+=2;roster(G).forEach(f=>f.morale=clamp(f.morale+6,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"I can only say three sentences in English, but he said he understood everything!"}]}]}]},
 {id:"sg_showcase",lv:5,from:8,to:46,need:G=>bty(G)>=8,bg:"camp",steps:[
  {n:"nar",t:"Every Sunday people stand outside taking photos. Some drive in from other provinces just to see the trophy room."},
  {n:"coach",t:G=>`${ME(G)} The camp is so beautiful it's become a tourist spot. Shall we open it to visitors properly?`},
  {choice:[{t:"Open the trophy room every Sunday (+฿3,000 · a small weekly income · reputation +1)",fx:G=>{G.cash+=3000;G.rep+=1;G.flags.campTour=1;},then:[{n:"kati",f:"happy",l:"train",t:"Can I be the guide? I know the story behind every trophy!"}]},
   {t:"Keep the camp just for training (everyone's morale +4)",fx:G=>{roster(G).forEach(f=>f.morale=clamp(f.morale+4,0,100));},then:[{n:"coach",t:"Fair enough. A quiet fight camp has its own charm."}]}]}]}];
const sgSeen=(G,e)=>{const y=(G.seenY||{})[e.id];return y!=null&&(G.season||1)-y<2;};
const sgReady=G=>!G.casual&&!G.ended?STAGE_EVENTS.filter(e=>campLevel(G)>=e.lv&&!sgSeen(G,e)&&G.week>=e.from&&G.week<=e.to&&e.need(G)&&!(typeof awaySpeaks==="function"&&awaySpeaks(G,e.steps))):[];
{const _we=weeklyExtra;weeklyExtra=function(done){try{if(G&&!G.casual){const L=sgReady(G),since=gameWeek(G)-(G.sgAbs||0),sinceD=gameWeek(G)-(G.lastDilemma||0),rng=mulberry32(G.seed+G.week*733+(G.season||1)*17);
  if(L.length&&since>=4&&sinceD>=2&&rng()<.45){const e=L[Math.floor(rng()*L.length)];G.seenY=G.seenY||{};G.seenY[e.id]=G.season||1;G.sgAbs=gameWeek(G);G.lastDilemma=gameWeek(G);
    playScene([{n:"nar",t:"— Decisions to make —"},...e.steps],done,{bg:e.bg,look:"train"});return;}}}catch(err){console.error(err);}return _we.apply(this,arguments);};}

/* ---- Lv.5: the camp opens its trophy room to visitors (chosen in the "showcase" event) ---- */
function tourWeek(G){if(!G.flags||!G.flags.campTour||G.casual)return;const c=Math.round((600+150*Math.min(8,(G.season||1)-1))*beautyMul(G)/100)*100;G.cash+=c;G.tourSum=(G.tourSum||0)+c;
  if(gameWeek(G)%4===0){G.log.push(`Camp tours earned in the last 4 weeks: ฿${G.tourSum.toLocaleString()}`);G.tourSum=0;}}
{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{spbWeek(G);tourWeek(G);}catch(e){console.error(e);}return r;};}
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n!=null&&(k==="clip"||k==="live"||k==="media"))G.spMedia=gameWeek(G);return n;};}
/* what the next camp level still needs, in one short line */
function campNextText(lv){if(lv>=CAMP_LV_MAX)return "";const L=lv+1,t=facTotal(G),rep=Math.max(G.rep||0,G.repBest||0),b=bty(G),m=[];
  if(t<CAMP_LV_STEPS[L])m.push(`Upgrade ${CAMP_LV_STEPS[L]-t} steps`);if(rep<CAMP_LV_REP[L])m.push(`Reputation +${Math.ceil(CAMP_LV_REP[L]-rep)}`);if(b<CAMP_LV_BEAUTY[L])m.push(`Beauty +${CAMP_LV_BEAUTY[L]-b}`);
  return `${m.join(" · ")} for Lv.${L}`;}

/* ---- more to do at a bigger camp: four activities that open at Lv.4–5 ---- */
const lvLock=L=>G=>campLevel(G)<L?`Camp Lv.${L}`:"";
Object.assign(CAMP_ACTIONS,{
  bootcamp:{name:"Weekend training retreat",desc:"Everyone EXP +40 · fatigue +12",cost:2000,clv:4,lk:lvLock(4)},
  coachclinic:{name:"Course for new Muay Thai coaches",desc:"Earn ฿5,000 · reputation +0.5 · fatigue +4",cost:0,clv:4,lk:lvLock(4)},
  charity:{name:"Charity fight for a local school",desc:"Reputation +2.5 · morale +5 · fatigue +6",cost:3000,clv:5,lk:lvLock(5)},
  spa:{name:"Herbal spa for the whole team",desc:"Fatigue −20 · morale +5",cost:4000,clv:5,lk:lvLock(5)}});
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n==null)return n;const R=roster(G);
  if(k==="bootcamp"){R.forEach(f=>{gainXP(G,f,40);f.fatigue=clamp(f.fatigue+12,0,100);});return "Two full days without a break, everyone EXP +40";}
  if(k==="coachclinic"){G.cash+=5000;G.rep+=.5;R.forEach(f=>f.fatigue=clamp(f.fatigue+4,0,100));return "Coaches from three districts take notes, +฿5,000 · reputation +0.5";}
  if(k==="charity"){G.rep+=2.5;R.forEach(f=>{f.morale=clamp(f.morale+5,0,100);f.fatigue=clamp(f.fatigue+6,0,100);});return "Every baht goes to a school in the district, reputation +2.5 · morale +5";}
  if(k==="spa"){R.forEach(f=>{f.fatigue=clamp(f.fatigue-20,0,100);f.morale=clamp(f.morale+5,0,100);});return "Herbal compresses for the whole team, fatigue −20";}
  return n;};}

/* ---- activities sheet: grouped, folded, one short effect per row ---- */
const ACT_GRP=[["train","🥊","Training",["drum","run","spar","trail","tape","ramfuk","bootcamp"]],
  ["money","💰","Earn money",["class","somtam","live","ladies","kids","stall","tourist","fightnight","coachclinic"]],
  ["fame","📣","Fame",["promo","clip","media","mask","charity"]],
  ["care","🌿","Rest and camp care",["rest","repair","merit","massage","clinicday","waikhru","spa"]]];
const actShort=a=>{const p=String(a.desc||"").split(" · ");return (/^มินิเกม/.test(p[0])&&p[1]?p[1]:p[0]).replace(/^ได้ /,"");};
const actStars=(G,k)=>{const T=ACT_TIERS[k];if(!T)return "";const t=actTier(G,k);return `<span class="astars">${"★".repeat(t+1)}${"☆".repeat(T.lv.length-1-t)}</span>`;};
/* v1.91.514 (Man: "the activities sheet changed too much — I can't see them all; grouping is fine but fold it, put the 4–6 I use most on top,
   give them the pixel frame again (they look unpressable), and minigames get their minigame frame like before"):
   top = the activities this camp did most recently (up to 6; first weeks: a starter set), then every group folded (tap to open), all as pixel .actbtn cards */
const ACT_START=["class","rest","drum","promo","run","merit"];
{const _cah=campActsHTML;campActsHTML=function(){if(UI.modal&&UI.modal.pick)return _cah.apply(this,arguments);
  const vis=([k,a])=>a&&!a.hidden&&!(a.yt&&!ytIn(G,a.yt));const all=Object.entries(CAMP_ACTIONS).filter(vis),openN=all.filter(([k,a])=>!campActLocked(G,a)).length;
  const known=new Set(ACT_GRP.flatMap(g=>g[3])),extra=all.filter(([k])=>!known.has(k)).map(([k])=>k);
  const groups=[...ACT_GRP,...(extra.length?[["etc","✨","Special",extra]]:[])];const opn=UI.actGrp||null;
  const card=([k,a])=>{const lock=campActLocked(G,a),poor=a.cost>0&&G.cash<a.cost;return `<button class="actbtn ${lock?"lockd":""} ${a.mg&&!lock?"mg":""}" data-act="campick" data-v="${k}" ${lock||G.campUsed||poor?"disabled":""}>${a.mg&&!lock?`<span class="mgtag">${JOY_PX}MINIGAME</span>`:""}
     <b>${(ACT_TIERS[k]?ACT_TIERS[k].n[actTier(G,k)]:a.name)} ${actStars(G,k)}</b><small>${lock?`🔒 ${lock}`:(typeof actGive==="function"&&actGive(k))||actShort(a)}${a.cost&&!lock?` · <span class="goldt">${fmt(a.cost)}</span>`:""}</small></button>`;};
  const ok=k=>{const a=CAMP_ACTIONS[k];return a&&vis([k,a])&&!campActLocked(G,a);};
  const hist=(G.actHist||[]).filter(ok),top=[...hist,...ACT_START.filter(k=>ok(k)&&!hist.includes(k))].slice(0,6);
  const sec=groups.map(([g,ic,n,keys])=>{const L=keys.map(k=>[k,CAMP_ACTIONS[k]]).filter(([k,a])=>a&&vis([k,a])),op=L.filter(([k,a])=>!campActLocked(G,a)),lk=L.filter(([k,a])=>campActLocked(G,a));if(!L.length)return "";
    return `<details class="agrp" data-grp="${g}" ${opn===g?"open":""}><summary><span>${ic} ${n}</span><small>${op.length}/${L.length}</small></summary><div class="acts">${op.map(card).join("")}${lk.slice(0,1).map(card).join("")}</div></details>`;}).join("");
  /* v1.91.516: a new camp has only a handful open — show them all, plus the next one, with no folded groups */
  if(typeof lean2==="function"&&lean2()&&(G.season||1)===1&&G.week<=8){const op=all.filter(([k,a])=>!campActLocked(G,a)&&k!=="rest"),nx=all.filter(([k,a])=>campActLocked(G,a)&&w1Of(G,a)>G.week).sort((x,y)=>w1Of(G,x[1])-w1Of(G,y[1]))[0];
    return `<h2>Camp activities</h2><p class="meta">One a week</p><div class="acts">${[...op,["rest",CAMP_ACTIONS.rest],...(nx?[nx]:[])].map(card).join("")}</div>`;}
  return `<h2>Camp activities</h2><div class="ahead"><small>Pick 1 per week</small><span class="gbar"><i style="width: ${Math.round(openN/all.length*100)}%"></i></span><small>Open ${openN}/${all.length}</small></div>
    ${top.length?`<h4 class="agtop">${hist.length?"Used often":"Suggested"}</h4><div class="acts">${top.map(k=>card([k,CAMP_ACTIONS[k]])).join("")}</div>`:""}
    <h4 class="agtop">All <small>tap a group to open</small></h4>${sec}`;};}
{const _da=doCampAction;doCampAction=function(G,k){const n=_da.apply(this,arguments);if(n!=null&&G&&k){G.actHist=[k,...(G.actHist||[]).filter(x=>x!==k)].slice(0,8);}return n;};}
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.classList&&d.classList.contains("agrp")&&typeof UI!=="undefined"){if(d.open){UI.actGrp=d.dataset.grp;document.querySelectorAll("details.agrp[open]").forEach(x=>{if(x!==d)x.open=false;});}else if(UI.actGrp===d.dataset.grp)UI.actGrp=null;}},true);
{const _cp=ACT.campick;ACT.campick=function(d){try{const g=ACT_GRP.find(x=>x[3].includes(d.v));if(g&&G)G.lastActGrp=g[0];}catch(e){}return _cp.apply(this,arguments);};}

/* ================= v1.91.499 (Man 16 ธ.ค.: "อยากให้หลากหลาย ผู้เล่นต้องเลือกว่าจะรับเจ้าไหน มีดีมีเสีย") — the sponsor board =================
   slots: Lv.3 1 · Lv.4 2 · Lv.5 3 · each season 4 offers drawn from 8 sponsors (by reputation) · a deal runs the season and pays every 4 weeks
   if its condition holds; miss twice and the sponsor walks (reputation −1). No real brands. */
const SPB_SLOTS=[0,0,0,1,2,3];
const spbDev=()=>typeof location!=="undefined"&&/spdev/.test(location.hash||"");
const spbSlots=G=>spbDev()?3:SPB_SLOTS[campLevel(G)]||0;
const spbRec=G=>roster(G).reduce((a,f)=>{const r=f.rec||{};a.w+=r.w||0;a.n+=(r.w||0)+(r.l||0)+(r.d||0);return a;},{w:0,n:0});
const SPB={
 khaosoi:{n:"Khao soi shop by the market",ic:"🍜",rep:0,pay:1500,cat:"food",gain:["Small but reliable money","Everyone fatigue −2 every week"],cost:["No conditions"],ok:()=>true,wk:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue-2,0,100))},
 otop:{n:"Ban Ton Kaeo weaving",ic:"🧵",rep:0,pay:1000,clean:1,gain:["Reputation +0.5 every 4 weeks","Tourists pay 20% more"],cost:["The least money"],ok:()=>true,pd:G=>{G.rep+=.5;}},
 energy:{n:"\"Iron Fist\" energy drink",ic:"⚡",rep:30,pay:4500,cat:"food",gain:["Big money"],cost:["A clip, live stream or media visit every 4 weeks","Can't take another food sponsor"],ok:G=>gameWeek(G)-((G.spMedia)||-99)<4},
 sportswear:{n:"\"Lanna Fight\" sportswear",ic:"👕",rep:30,pay:2500,gain:["Training +3%"],cost:["Camp beauty 7+ on payday"],ok:G=>bty(G)>=7,train:.03},
 fuel:{n:"\"Leopard Oil\" petrol station",ic:"⛽",rep:30,pay:2500,gain:["฿500 back on travel for every fight"],cost:["An ad shoot every 4 weeks, everyone fatigue +6"],ok:()=>true,pd:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue+6,0,100)),fight:(G,n)=>{G.cash+=500*n;}},
 gold:{n:"\"Thongdee Sri Wiang\" gold shop",ic:"💰",rep:0,pay:0,gain:["฿3,000 per fight won"],cost:["No regular pay, losses earn nothing"],ok:()=>true,win:(G,n)=>{G.cash+=3000*n;}},
 tv:{n:"\"Fight Arena TV\" channel",ic:"📺",rep:45,pay:4000,clean:1,gain:["Big money","Reputation +0.3 every week"],cost:["Must fight 3+ bouts every 4 weeks"],ok:(G,S)=>spbRec(G).n-(S.n0||0)>=3,wk:G=>{G.rep+=.3;}},
 helmet:{n:"Gold Helmet Group",ic:"⛑️",rep:0,pay:7000,dirty:1,gain:["The most money"],cost:["Reputation −1 every 4 weeks","Everyone's trust −1 every 4 weeks","Clean sponsors stop making offers"],ok:()=>true,pd:G=>{G.rep=Math.max(0,G.rep-1);roster(G).forEach(f=>add(G,f.id,"trust",-1));}}};
const spbState=G=>{const S=G.spb=G.spb||{};if(S.season!==(G.season||1)){S.season=G.season||1;S.deals=(S.deals||[]).filter(d=>d.keep);S.offers=null;}return S;};
const spbHas=(G,k)=>(spbState(G).deals||[]).some(d=>d.k===k);
function spbBlocked(G,k){const D=SPB[k],deals=spbState(G).deals||[];if(D.clean&&deals.some(d=>SPB[d.k]&&SPB[d.k].dirty))return "Won't deal with Gold Helmet";if(D.dirty&&deals.some(d=>SPB[d.k]&&SPB[d.k].clean))return "The clean sponsors refuse";
  if(D.cat&&deals.some(d=>d.k!==k&&SPB[d.k]&&SPB[d.k].cat===D.cat))return "Clashes with a sponsor in the same category";return "";}
function spbOffers(G){const S=spbState(G);if(!S.offers){const rep=Math.max(G.rep||0,G.repBest||0),pool=Object.keys(SPB).filter(k=>rep>=SPB[k].rep),rng=mulberry32((G.seed||1)+(G.season||1)*977);
  const a=pool.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}S.offers=a.slice(0,4);}return S.offers;}
const spbTrain=G=>!G||!G.spb?0:(spbState(G).deals||[]).reduce((s,d)=>s+((SPB[d.k]&&SPB[d.k].train)||0),0);
function spbWeek(G){if(!G||G.casual||!G.spb)return;const S=spbState(G),now=gameWeek(G),rec=spbRec(G);
  for(const d of (S.deals||[]).slice()){const D=SPB[d.k];if(!D)continue;if(D.wk)D.wk(G,d);
    const nw=rec.w-(d.w||0),nn=rec.n-(d.nAll||0);if(nw>0&&D.win)D.win(G,nw);if(nn>0&&D.fight)D.fight(G,nn);d.w=rec.w;d.nAll=rec.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,d)){const c=D.pay*4;if(c){G.cash+=c;G.log.push(`${D.ic} ${D.n} paid ฿${c.toLocaleString()}`);}if(D.pd)D.pd(G,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;if(D.pd&&D.dirty)D.pd(G,d);G.log.push(`${D.ic} ${D.n} skipped this payment: ${D.cost[0]}`);if(d.miss===1&&typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,title:"Warning: a sponsor condition isn't met yet",body:`We're not paying this time because the condition wasn't met: "${D.cost[0]}". If it isn't met next time, we'll pull out.`});if(d.miss>=2){S.deals=S.deals.filter(x=>x!==d);G.rep=Math.max(0,G.rep-1);G.log.push(`${D.ic} ${D.n} pulled out, reputation −1`);}}
      d.n0=rec.n;}}}
function spbCard(G,k,mode){const D=SPB[k],S=spbState(G),deal=(S.deals||[]).find(d=>d.k===k),bl=deal?"":spbBlocked(G,k),full=(S.deals||[]).length>=spbSlots(G);
  const st=deal?(D.ok(G,deal)?`<span class="spst ok">✓ Condition met</span>`:`<span class="spst no">⚠ Not met yet</span>`):"";
  return `<div class="spb px ${deal?"on":""} ${D.dirty?"dirty":""}"><div class="spbh"><i>${D.ic}</i><b>${D.n}</b>${D.pay?`<span class="num pos">฿${(D.pay*4).toLocaleString()}<small>/4 weeks</small></span>`:""}</div>
   <div class="gchips">${D.gain.map(x=>`<span class="gchip spg">+ ${x}</span>`).join("")}${D.cost.map(x=>`<span class="gchip spc">− ${x}</span>`).join("")}</div>
   <div class="spbf">${st}${deal?`<button class="btn sm ghost" data-act="spbdrop" data-v="${k}">Cancel contract</button>`:bl?`<span class="spst no">${bl}</span>`:`<button class="btn sm gold" data-act="spbsign" data-v="${k}" ${full?"disabled":""}>Sign</button>`}</div></div>`;}
function spbHTML(){const S=spbState(G),sl=spbSlots(G),deals=S.deals||[],offers=spbOffers(G).filter(k=>!deals.some(d=>d.k===k));
  return `<h2>Sponsor board</h2><div class="ahead"><small>Sponsor slots</small><span class="gdots">${Array.from({length:3},(_,i)=>`<i class="${i<deals.length?"on":i<sl?"":"lk"}"></i>`).join("")}</span><small>${deals.length}/${sl} · this season</small></div>
   ${deals.length?`<h4 class="agh"><span>🏠 Camp contracts</span><small>Until season end</small></h4>${deals.map(d=>spbCard(G,d.k)).join("")}`:""}
   <h4 class="agh"><span>🏠 Camp sponsors · this season's offers</span><small>${offers.length} offers</small></h4>${offers.map(k=>spbCard(G,k)).join("")||`<p class="meta">New offers next season</p>`}
   <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>Kru Daeng:</b> Big money always costs something. Pick what our camp can actually deliver.</span></div>`;}
Object.assign(ACT,{spopen:()=>{if(!spbSlots(G))return;UI.modal={type:"sponsor"};render();},
  spbsign:d=>{const k=d.v,D=SPB[k],S=spbState(G);if(!D||spbHas(G,k)||spbBlocked(G,k)||(S.deals||[]).length>=spbSlots(G))return;const rec=spbRec(G);
    S.deals=S.deals||[];S.deals.push({k,abs:gameWeek(G),n0:rec.n,w:rec.w,nAll:rec.n});save();
    if(D.dirty){UI.modal=null;playScene([{n:"npc",who:"Boss Gold Cap",t:"Ha ha! A camp this famous needs a Gold Helmet logo on its shorts! My money always comes on time."},
      {n:"coach",t:"…I won't stop you. But people remember whose logo is on whose shorts."},{n:"nar",t:"That evening everyone trains in Gold Helmet-logo shorts, quieter than usual."}],()=>{UI.modal={type:"sponsor"};render();},{bg:"camp",look:"train"});return;}
    toast(`Signed with ${D.n}`);render();},
  spbdrop:d=>{const S=spbState(G);if(!spbHas(G,d.v))return;S.deals=S.deals.filter(x=>x.k!==d.v);G.rep=Math.max(0,G.rep-.5);save();toast(`Contract cancelled, reputation −0.5`);render();}});
/* the tourist bonus from the weaving sponsor */
{const _ca=doCampAction;doCampAction=function(G,k){const c0=G.cash,n=_ca.apply(this,arguments);if(n!=null&&k==="tourist"&&spbHas(G,"otop")){const x=Math.round(Math.max(0,G.cash-c0)*.2/100)*100;if(x){G.cash+=x;return `${n} · the weaving sponsor sells extra, +฿${x.toLocaleString()}`;}}return n;};}
function spbRowHTML(){if(!G||G.casual)return "";const sl=spbSlots(G);if(!sl)return "";const deals=spbState(G).deals||[];
  return `<div class="kv-row sprow"><span>🤝 Sponsors ${deals.length}/${sl}${deals.length?` · ${deals.map(d=>SPB[d.k]?SPB[d.k].ic:"").join(" ")}`:""}${deals.some(d=>SPB[d.k]&&!SPB[d.k].ok(G,d))?" · ⚠":""}</span><button class="btn sm gold" data-act="spopen">${deals.length<sl?"Pick sponsors":"See deals"}</button></div>`;}
{const _lr=loanRowHTML;loanRowHTML=function(){return spbRowHTML()+_lr.apply(this,arguments);};}

/* ---- v1.91.499 (Man: "สปอนส่วนตัวอยู่ที่ชื่อเสียงนักมวย · ไม่ให้ได้เงินเยอะไป · แต่ละเจ้ามีข้อดีข้อเสียต่างกัน") — personal sponsors ----
   one per fighter, offered by her own record (wins); small money or goods instead of money; every deal has its own catch.
   Pays every 4 weeks; break the condition twice and the sponsor walks. They don't take camp slots. */
const fRec=f=>{const r=f.rec||{};return {w:r.w||0,n:(r.w||0)+(r.l||0)+(r.d||0)};};
const PSP={
 coffee:{n:"\"Mon Kafae\" mountain coffee",ic:"☕",wins:2,pay:2500,gain:["Her morale +2 every week"],cost:["Three losses in a row and they pull out"],wk:(G,f)=>{f.morale=clamp(f.morale+2,0,100);},ok:(G,f)=>!(f.form||[]).slice(0,3).every(x=>x==="L")||(f.form||[]).length<3},
 food:{n:"\"Khuang Mueang\" Northern Thai restaurant",ic:"🍲",wins:1,pay:0,goods:1,gain:["Goods: her fatigue −3 every week"],cost:["No money"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue-3,0,100);},ok:()=>true},
 oil:{n:"\"Mae Ping\" herbal boxing oil",ic:"🧴",wins:2,pay:0,goods:1,gain:["Goods: injuries heal faster"],cost:["No money","Must fight every 4 weeks"],wk:(G,f)=>{if(f.injury>1&&Math.random()<.35)f.injury--;},ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1},
 salon:{n:"\"Suay Sai Chiang Mai\" beauty salon",ic:"💇",wins:3,pay:0,gain:["฿500 per fight, even a loss","Her morale +3 every fight"],cost:["A photo shoot every 4 weeks, her fatigue +6"],fight:(G,f,n)=>{G.cash+=500*n;f.morale=clamp(f.morale+3*n,0,100);},pd:(G,f)=>{f.fatigue=clamp(f.fatigue+6,0,100);},ok:()=>true},
 longan:{n:"\"Auntie Bua Phan\" longan orchard",ic:"🌳",wins:4,pay:2000,gain:["Camp reputation +0.2 every 4 weeks"],cost:["Helps with the longan harvest every 4 weeks, her fatigue +5"],pd:(G,f)=>{G.rep+=.2;f.fatigue=clamp(f.fatigue+5,0,100);},ok:()=>true},
 gloves:{n:"\"Sak Wiang Boxing\" glove shop",ic:"🥊",wins:5,pay:0,goods:1,gain:["Goods: her training +6%"],cost:["No money","Must fight every 4 weeks or the gear goes back"],ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1,train:.06},
 moto:{n:"\"Wiang Ping Motors\" showroom",ic:"🏍️",wins:8,pay:0,gain:["฿1,500 per win","Another ฿1,500 for a KO win"],cost:["Each loss, her morale −4"],win:(G,f,n)=>{G.cash+=1500*n;},lose:(G,f,n)=>{f.morale=clamp(f.morale-4*n,0,100);},ok:()=>true},
 condo:{n:"\"Rim Ping Residence\" condo",ic:"🏙️",wins:12,pay:6000,gain:["The most money among personal sponsors"],cost:["Must win at least 1 fight every 4 weeks","Launch events, her fatigue +2 every week"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue+2,0,100);},ok:(G,f,d)=>fRec(f).w-(d.w0||0)>=1}};
const pspOf=(G,f)=>(spbState(G).pd||{})[f.id];
const pspOn=(G,f)=>!!pspOffer(G,f);
/* who comes knocking: real wins open the door (2+), then belts and camp fame move a fighter up the shop list without paying more */
const pspPull=(G,f)=>{const w=fRec(f).w,rep=Math.max(G.rep||0,G.repBest||0);return w+3*Math.min(2,f.belts||0)+(rep>=60?2:rep>=40?1:0);};
function pspOffer(G,f){const w=fRec(f).w;if(w<2||((G.season||1)===1&&G.week<8))return null;const pl=pspPull(G,f),pool=Object.keys(PSP).filter(k=>pl>=PSP[k].wins);if(!pool.length)return null;
  const rng=mulberry32((G.seed||1)+(G.season||1)*131+[...f.id].reduce((a,c)=>a+c.charCodeAt(0),0)*7);const top=pool.sort((a,b)=>PSP[b].wins-PSP[a].wins).slice(0,3);return top[Math.floor(rng()*top.length)];}
const pspTrain=(G,f)=>{const d=G&&G.spb&&pspOf(G,f);return d&&PSP[d.k]&&PSP[d.k].train||0;};
function pspWeek(G){const S=spbState(G),P=S.pd||{},now=gameWeek(G);
  for(const id of Object.keys(P)){const d=P[id],D=PSP[d.k],f=G.F[id];if(!D||!f||f.camp!=="player"){delete P[id];continue;}
    if(D.wk)D.wk(G,f,d);const r=fRec(f),nw=r.w-(d.w||0),nn=r.n-(d.n||0),nl=nn-nw;
    if(nn>0&&D.fight)D.fight(G,f,nn);if(nw>0&&D.win){D.win(G,f,nw);if(d.k==="moto"){const ko=(f.form||[]).slice(0,nw).length&&(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length-(d.ko||0);if(ko>0){G.cash+=1500*ko;}d.ko=(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length;}}
    if(nl>0&&D.lose)D.lose(G,f,nl);d.w=r.w;d.n=r.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,f,d)){if(D.pay){G.cash+=D.pay;G.log.push(`${D.ic} ${D.n} (sponsor of ${f.name}) paid ฿${D.pay.toLocaleString()}`);}if(D.pd)D.pd(G,f,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;G.log.push(`${D.ic} ${D.n} (sponsor of ${f.name}) is unhappy: ${D.cost[D.cost.length-1]}`);if(d.miss>=2){delete P[id];add(G,id,"morale",-5);G.log.push(`${D.ic} ${D.n} pulled out of its deal with ${f.name}`);}
        else if(typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,title:`Warning: a sponsor of ${f.name} unhappy`,body:`This time the condition wasn't met: "${D.cost[D.cost.length-1]}". If it isn't met next time, we'll cancel our contract with ${f.name}`});}
      d.n0=r.n;d.w0=r.w;}}}
function pspSectionHTML(){const R0=roster(G).filter(f=>f.camp==="player");if(!R0.length)return "";const P=spbState(G).pd||{};const R=R0.filter(f=>P[f.id]||pspOn(G,f)),wait=R0.length-R.length;
  const rows=R.map(f=>{const d=P[f.id],k=d?d.k:pspOffer(G,f),D=k&&PSP[k];const r=fRec(f);
    if(!D)return `<div class="psp px lockd"><div class="pspface">${faceImg(f,"sm")}</div><div><b>${esc(f.name)}</b><small>A few more wins and sponsors will notice</small></div></div>`;
    return `<div class="psp px ${d?"on":""}"><div class="pspface">${faceImg(f,"sm")}</div><div class="pspm"><div class="spbh"><i>${D.ic}</i><b>${D.n}</b>${D.pay?`<span class="num pos">฿${D.pay.toLocaleString()}<small>/4 weeks</small></span>`:D.goods?`<span class="pspg">Goods, not money</span>`:""}</div>
      <div class="gchips">${D.gain.map(x=>`<span class="gchip spg">+ ${x}</span>`).join("")}${D.cost.map(x=>`<span class="gchip spc">− ${x}</span>`).join("")}</div>
      <div class="spbf"><small class="pspn">${esc(f.name)} · won ${r.w}</small>${d?`${D.ok(G,f,d)?`<span class="spst ok">✓</span>`:`<span class="spst no">⚠</span>`}<button class="btn sm ghost" data-act="pspdrop" data-v="${f.id}">Cancel</button>`:`<button class="btn sm gold" data-act="pspsign" data-v="${f.id}">Sign for ${esc(f.name)}</button>`}</div></div></div>`;}).join("");
  return `<h4 class="agh"><span>👤 Personal sponsors · one fighter each</span><small>Until cancelled</small></h4>${rows}${wait?`<p class="meta">${wait} still have no offer · win more and shops will notice</p>`:""}`;}
Object.assign(ACT,{pspsign:d=>{const f=G.F[d.v];if(!f)return;const S=spbState(G);S.pd=S.pd||{};if(S.pd[f.id])return;const k=pspOffer(G,f);if(!k)return;const r=fRec(f);
    S.pd[f.id]={k,abs:gameWeek(G),w:r.w,n:r.n,n0:r.n,w0:r.w,ko:(G.cal||[]).filter(c=>c.a===f.id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length};add(G,f.id,"morale",4);save();toast(`${f.name} now has a personal sponsor`);render();},
  pspdrop:d=>{const S=spbState(G);if(S.pd&&S.pd[d.v]){delete S.pd[d.v];add(G,d.v,"morale",-3);save();toast("Contract cancelled");render();}}});
/* personal deals ride along with the board: the board opens from Lv.3, but a fighter's own sponsor can come earlier — so the board opens once anyone has an offer */
{const _s=spbHTML;spbHTML=function(){const camp=spbSlots(G)?_s.apply(this,arguments):`<h2>Sponsor board</h2><p class="meta">Camp sponsors open at camp Lv.3</p>`;return camp+pspSectionHTML();};}
{const _o=ACT.spopen;ACT.spopen=function(){if(spbSlots(G))return _o.apply(this,arguments);if(roster(G).some(f=>pspOffer(G,f)||pspOf(G,f))){UI.modal={type:"sponsor"};render();}};}
{const _r=spbRowHTML;spbRowHTML=function(){const x=_r.apply(this,arguments);if(x)return x;if(!G||G.casual)return "";const n=Object.keys(spbState(G).pd||{}).length,can=roster(G).some(f=>pspOffer(G,f));if(!can&&!n)return "";
  return `<div class="kv-row sprow"><span>🤝 Personal sponsors: ${n}</span><button class="btn sm gold" data-act="spopen">See offers</button></div>`;};}

/* ---- letters: so the board isn't hidden in the finance page ---- */
/* frequency (Man: "ถ้ามาเยอะเกินคนเล่นจะมึน"): at most one sponsor letter every 4 weeks, warnings aside · a new season sends ONE letter that covers camp and personal offers
   · personal offers wait for week 8 of the first year and two wins, so a new player meets them only after the basics */
function spbMailWeek(G){if(!G||G.casual||typeof addMail!=="function")return;const S=spbState(G),sl=spbSlots(G),now=gameWeek(G);if(S.mAbs!=null&&now-S.mAbs<4)return;
  const P=S.pd||{},newP=roster(G).filter(f=>f.camp==="player"&&!P[f.id]&&pspOffer(G,f)&&!(S.mPsp||{})[f.id+"@"+(G.season||1)]);
  const markP=()=>{S.mPsp=S.mPsp||{};newP.forEach(f=>S.mPsp[f.id+"@"+(G.season||1)]=1);},names=newP.map(f=>f.name).join(" ");
  const send=(title,body)=>{addMail(G,{kind:"spb",from:"Coach Daeng",title,body});S.mAbs=now;};
  if(sl>(S.mSlots||0)){const first=!S.mSlots;S.mSlots=sl;S.mSeason=G.season||1;markP();
    send(first?"Sponsors have started calling":`The camp has grown: sponsor slots ${sl} now`,(first?"The camp is famous enough that shops and brands want their logo on it. Each one wants something different in return — pick on the board.":`The camp has grown. You can now take camp sponsors: ${sl} at once.`)+(newP.length?` · Shops also want to personally sponsor ${names} too`:""));return;}
  if(sl&&S.mSeason!==(G.season||1)&&G.week>=2){S.mSeason=G.season||1;markP();send("New season sponsor offers",`New season: a new set of camp sponsors are offering deals. Last season's camp contracts ended with it.${newP.length?` · Shops also want to personally sponsor ${names}`:""}`);return;}
  if(newP.length){markP();const f=newP[0],k=pspOffer(G,f),D=PSP[k];
    addMail(G,{kind:"spb",from:newP.length>1?"Coach Daeng":D.n,title:newP.length>1?`Shops want to sponsor ${names}`:`Offer to sponsor ${f.name}`,body:newP.length>1?`Shops have asked to sponsor ${names} See each fighter's offer on the board.`:`${(f.belts||0)>0?`We saw ${f.name} wearing the belt now — our shop wants to get in before anyone else.`:`We've been following ${f.name} for a few fights now.`} ${PSP_WHY[k]||""} Take a look at the offer on the sponsor board.`});S.mAbs=now;}}

{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{if(G.spb||spbSlots(G)||roster(G).some(f=>fRec(f).w>=0))spbState(G);pspWeek(G);spbMailWeek(G);}catch(e){console.error(e);}return r;};}
{const _lh=letterHTML;letterHTML=function(m){const h=_lh.apply(this,arguments);if(!m||m.kind!=="spb")return h;const b=`<p>${esc(m.body)}</p>`;return h.includes(b)?h.replace(b,b+`<button class="btn primary" data-act="spopen">Open the sponsor board ▸</button>`):h;};}

/* ---- v1.91.499 flow pass (Man: "เช็คโฟลว และเนื้อเรื่องให้สนุก เข้าใจง่าย") ----
   1 the board names its two kinds plainly · 2 Kru Daeng explains it once, in three lines · 3 every personal offer letter says why that shop wants her
   4 signing gets her own reaction, in her voice · 5 a sponsor that walks away leaves a letter, not just a report line */
const PSP_WHY={coffee:"wants her holding the shop's coffee on her morning run through the market",food:"wants to feed the hardest-training fighter in the neighbourhood",oil:"wants her to use the shop's boxing oil before every fight",
  salon:"wants her on the shop poster, with free hair styling every fight",longan:"Auntie cheers every fight on the radio and wants her as the village's longan ambassador",gloves:"wants her to try the shop's new gloves before anyone else",
  moto:"wants her to front the new model — the more she wins, the more they sell",condo:"wants a famous fighter as the face of its riverside project on the Ping"};
const PSP_REACT={
  kati:[{n:"kati",f:"happy",l:"casual",t:"I… have my very own sponsor?!"},
        {n:"kati",f:"flustered",l:"casual",t:"I have to go show Noon! …No, wait. Train hard enough to earn it first, then show off."}],
  mali:[{n:"mali",f:"happy",l:"casual",t:"My name's in big letters on the contract…~ Now I have to give the camera the prettiest smile in Chiang Mai!"},
        {n:"mali",f:"flustered",l:"casual",t:"…This helps Mom and my little ones a bit more. Thank you, Manager."}],
  rin:[{n:"rin",f:"happy",l:"casual",t:"Read it three times. No fine print hiding anywhere."},
       {n:"rin",f:"flustered",l:"casual",t:"…Today I'll allow myself one smile outside the statistics. No need to write it down."}],
  ploy:[{n:"ploy",f:"happy",l:"casual",t:"Just keep the logo smaller than the camp's name."},
        {n:"ploy",f:"flustered",l:"casual",t:"…Do I have to smile for the promo shoot? Fine. I'll practise in the mirror tonight."}],
  fah:[{n:"fah",f:"pout",l:"casual",t:"Hmph! Fah is NOT excited!"},
       {n:"fah",f:"flustered",l:"casual",t:"…Boss, take a photo of Fah with the contract. It's for Grandma. Don't tell anyone!"}]};
{const _s=ACT.pspsign;ACT.pspsign=function(d){const f=G&&G.F[d.v],had=!!(f&&pspOf(G,f));const r=_s.apply(this,arguments);if(!f||had||!pspOf(G,f))return r;
  const D=PSP[pspOf(G,f).k],R=PSP_REACT[f.id]||[{n:"nar",t:`${f.name} grins, holding the contract tighter than her gloves.`}];UI.modal=null;
  playScene([{n:"nar",t:`${D.ic} ${D.n} came to sign with ${f.name} at the camp`},...R],()=>{UI.modal={type:"sponsor"};render();},{bg:"camp",look:"casual"});return r;};}
{const _o=ACT.spopen;ACT.spopen=function(){const S=G&&spbState(G);if(S&&!S.intro){S.intro=1;save();UI.modal=null;
    playScene([{n:"coach",t:G=>`${ME(G)}, come here a sec. There are two kinds of sponsor. Don't mix them up.`},
      {n:"coach",t:"First kind 🏠 is for the whole camp: logo on the front sign and the team shirts. The more famous the camp, the bigger the names that come."},
      {n:"coach",t:"Second kind 👤 belongs to one fighter. Shops watch the skill — win often, take a belt, and they'll come knocking on their own."},
      {n:"coach",t:"Bigger money, bigger conditions. Read the orange line before you sign, every time. …I signed one without reading once. Don't ask."}],()=>{_o.apply(this,[]);},{bg:"camp",look:"casual"});return;}
  return _o.apply(this,arguments);};}
{const _pw=pspWeek;pspWeek=function(G){const before=Object.assign({},(spbState(G).pd)||{});const r=_pw.apply(this,arguments);const after=spbState(G).pd||{};
  for(const id of Object.keys(before))if(!after[id]&&G.F[id]&&PSP[before[id].k]&&typeof addMail==="function"){const D=PSP[before[id].k];addMail(G,{kind:"spb",from:D.n,title:`Deal ended with ${G.F[id].name}`,body:`Missed the condition "${D.cost[D.cost.length-1]}" twice in a row. We're ending the deal. Let's talk again when results pick up.`});}return r;};}
{const _bw=spbWeek;spbWeek=function(G){const before=((G.spb&&G.spb.deals)||[]).slice();const r=_bw.apply(this,arguments);const after=(G.spb&&G.spb.deals)||[];
  for(const d of before)if(!after.includes(d)&&SPB[d.k]&&d.miss>=2&&typeof addMail==="function")addMail(G,{kind:"spb",from:SPB[d.k].n,title:"Camp sponsor pulled out",body:`Missed the condition "${SPB[d.k].cost[0]}" twice in a row. We're ending our deal for this season. The camp sponsor slot is free for a new partner.`});return r;};}

/* v1.91.499 cognitive-load pass (Man: "ถ้ามาเยอะเกินคนเล่นจะมึน")
   · a big-fight week stays about the fight: errands, quizzes and escaped animals wait one week (their deadlines move with them)
   · Kru Daeng teaches at most one new feature a week */
const BIG_TIERS={semi:1,final:1,tigerfin:1,region:1,beast:1};
function bigWeek(G){if(!G)return false;if(G.dm&&!G.dm.done&&G.dm.wk===G.week)return true;
  return (G.bookings||[]).some(b=>b.week===G.week&&BIG_TIERS[b.tier]);}
const holdable=m=>m&&(m.kind==="quiz"||m.kind==="job"||(m.kind==="quest"&&m.repeat));
{const _am=addMail;addMail=function(G,m){if(G&&!G.casual&&holdable(m)&&!m.held&&bigWeek(G)){G.mailHold=G.mailHold||[];m.held=1;m.dExp=m.exp!=null?m.exp-G.week:null;G.mailHold.push(m);return m;}
  return _am.apply(this,arguments);};}
{const _mw=mailWeekly;mailWeekly=function(G){if(G&&G.mailHold&&G.mailHold.length&&!bigWeek(G)){const H=G.mailHold;G.mailHold=[];
    for(const m of H){if(m.dExp!=null)m.exp=G.week+m.dExp;delete m.dExp;addMail(G,m);}}return _mw.apply(this,arguments);};}
/* unlock.js loads after this file, so the lessons are wrapped once the whole script has run */
(typeof queueMicrotask==="function"?queueMicrotask:setTimeout)(()=>{for(const e of EVENTS)if(/^feat_/.test(e.id)&&!e.oneAWeek){const w=e.when;e.oneAWeek=1;
  e.when=G=>!!(G&&(G.featTw==null||G.featTw!==gameWeek(G))&&w(G));e.steps=[{fx:G=>{G.featTw=gameWeek(G);}},...e.steps];}});

/* v1.91.502 (Man): the Christmas event no longer needs the Discord code — every story save gets Kru Nuch's letter once, at a week's end
   (quietly in the mailbox, never on the camp view). Discord players already had it first; the code still works the same. */
{const _mw2=mailWeekly;mailWeekly=function(G){const r=_mw2.apply(this,arguments);
  try{if(G&&!G.casual&&typeof xmasOn==="function"&&xmasOn()&&!xmasOf(G)&&!(G.flags&&G.flags.xnuch)&&((G.season||1)>1||G.week>=3)){
    G.flags=G.flags||{};G.flags.xnuch=1;window.__xsrc="letter";xmasRedeem();}}catch(e){}return r;};}
