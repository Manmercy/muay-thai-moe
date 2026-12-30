/* v1.91.556 (Man 26 Dec): Ploy's duel. A camp that did not beat Ploy in year 1 used to wait a whole year for the next provincial final.
   From year 2 she writes every four weeks: any fighter, three rounds, off the league table. One win ends Arc 1.
   A loss costs at most a week on the bench and no ranking, her words warm up with every loss, and she stops growing until she is beaten. */
const PD_GAP=4,PD_FROM=2,PD_LAST=45,PD_PRIZE=5000,PD_FEE=1500;
const pdS=G=>{const F=G.flags=G.flags||{};return F.pd=F.pd||{l:0,next:0};};
const pdOn=G=>!!(typeof upgOn==="function"&&upgOn()&&G&&G.F&&!G.casual&&(G.season||1)>=2&&typeof ployRival==="function"&&ployRival(G)&&!ployBeaten(G)&&!saArc1Won(G));
const pdHold=G=>pdOn(G); /* engine.js asks this before Ploy trains, levels up or catches up */
const pdBk=G=>(G.bookings||[]).find(b=>b.pd&&b.week>=G.week);
const pdMail=G=>(G.mail||[]).find(m=>m.kind==="pduel"&&!m.done&&!m.expired);
const pdReady=G=>pdOn(G)&&!G.F.ploy.injury&&!pdBk(G)&&G.week>=PD_FROM&&G.week<=PD_LAST;
const pdLetter=n=>[
  {t:"A duel off the schedule",b:"We're not finished yet\n\nMeet me at the district ring. Three rounds, no belt, no ranking. Send anyone you like\n\nIf you can't beat me, don't talk about bigger stages yet"},
  {t:"Again.",b:"I wasn't even tired last time\n\nIf you still want to try, I'm in the same place"},
  {t:"Round three",b:"Other people lose to me once and disappear. You're the only ones who came back\n\nI even watched the tape of our last fight again. There was one moment I almost slipped. I won't tell you which"},
  {t:"Are you free?",b:"My coach asked why I waste time on a small camp. I told him nobody there is afraid of me\n\nCome on. I'm already warming up"},
  {t:"Same place",b:"I've started counting the days to this one. Don't tell anyone\n\nThis time, make sure you beat me"}][Math.min(4,Math.max(0,n|0))];
function pdWeekly(G){if(!G||G.casual||!G.mail)return;const now=gameWeek(G);
  if(!pdOn(G)){const m=pdMail(G);if(m)m.done=m.gone=true;return;}
  const S=pdS(G);if(!pdReady(G)||now<(S.next||0))return;
  /* v1.91.607: letters in a row nobody answered (a save from before the count that never went to a duel counts as two) */
  S.skip=S.sent==null?(G.seen&&G.seen.pd_first&&!S.l?2:0):S.bk?0:(S.skip||0)+1;S.sent=1;S.bk=0;
  G.mail=G.mail.filter(m=>m.kind!=="pduel");const L=pdLetter(S.l);S.next=now+PD_GAP;
  addMail(G,{kind:"pduel",from:"Ploy, Golden Tiger Camp",title:L.t,body:L.b,exp:G.week+PD_GAP-1});}
const pdWeek=(G,id)=>[1,2,3].map(d=>G.week+d).find(w=>w<=48&&!isBooked(G,id,w)&&!isBooked(G,"ploy",w)&&!(typeof regionBlock==="function"&&regionBlock(G,w)));
const pdWhy=(G,f)=>f.injury?`Injured ${f.injury} weeks`:typeof isAway==="function"&&isAway(G,f.id)?"Away":!pdWeek(G,f.id)?"Fight schedule is full":"";
function pdBook(G,id){const f=G.F[id],m=pdMail(G);if(!f||!m||!pdReady(G)||pdWhy(G,f))return 0;const wk=pdWeek(G,id);
  G.bookings.push({id:`pd${absWeek(G)}_${id}`,a:id,b:"ploy",week:wk,tier:"special",tierName:"Duel with Ploy",rounds:3,win:PD_PRIZE,lose:PD_FEE,pd:1,bg:"bg_district.webp"});
  G.offers=(G.offers||[]).filter(o=>!(o.week===wk&&(o.a===id||o.b==="ploy")));m.done=true;m.fid=id;m.bwk=wk;const S=pdS(G);S.bk=1;S.skip=0;return wk;}
function pdRecord(G,b,res){if(!b||!b.pd)return;const S=pdS(G);if(res==="W"){S.won=absWeek(G);return;}S.l=(S.l||0)+1;if(typeof add==="function")add(G,"ploy","bond",2);}
function pdResultScene(G,b,win){const S=pdResultSteps(G,b,win);if(S)S.bg="district";return S;} /* same ring as the bout */
function pdResultSteps(G,b,win){if(!b||!b.pd)return null;const me=G.F[b.a],n=pdS(G).l||0,P=(f,t)=>({n:"ploy",f,l:"fight",t});
  if(win==="A")return [{n:"nar",t:"The referee raises the red corner's hand. Ploy sits against the ropes and looks at that hand for a long time"},
    P("flustered","…I really did lose"),
    P("happy",n?"All those letters were worth it":"In just one try? I really misjudged you all"),
    {n:"coach",t:"That settles things in this province. From here our rival isn't one fighter, it's a whole camp"}];
  const k=Math.min(4,n),tail={n:"nar",t:"(Ranking unchanged · Ploy will keep writing every 4 weeks)"};
  if(win==="D")return [{n:"nar",t:"It's a draw. Ploy stays in the middle of the ring a while longer, as if she doesn't want to leave"},P("pout","A draw doesn't count. Again"),tail];
  return [...(k===1?[{n:"nar",t:"Ploy gives the red corner a wai, then walks to the ring steps without looking back"},P("pout","Half a beat too slow. Go home and fix it")]
    :k===2?[{n:"nar",t:"Ploy is waiting by the ring steps, her hands still wrapped"},P("pout","This time none of you looked away from me. …Good")]
    :k===3?[{n:"nar",t:`Ploy hands a bottle of water to ${me.name} first, then opens her own`},P("happy","Three losses and you can still smile. You're a strange bunch")]
    :[P("shy","That was close. I mean it"),P("happy","I've kept a day free for next time. Don't you dare not show up")]),tail];}
/* the letter: pick who goes, Kru Daeng's guess for the one picked (the same verdict as the fight-offer page) */
const pdRate=id=>{try{return adviseCached(id,"ploy",3).bestRate||0;}catch(e){return 0;}};
const pdBest=G=>roster(G).filter(f=>!pdWhy(G,f)).sort((a,b)=>effOvr(G,b)-effOvr(G,a)).slice(0,3).map(f=>[f,pdRate(f.id)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0];
const pdSel=G=>{const f=G.F[UI.pdSel];if(f&&f.camp==="player"&&!pdWhy(G,f))return f.id;const b=pdBest(G);return b?b.id:null;};
function pdPickHTML(m){if(m.done||m.expired||!pdReady(G))return "";const s=pdSel(G);let v=null;if(s)try{v=verdictOf(pdRate(s),G.F[s],G.F.ploy);}catch(e){}
  return `<p class="dmask">Who goes to the duel?</p><div class="list">${roster(G).map(f=>{const w=pdWhy(G,f),on=f.id===s;
    return `<button class="dmpick ${on?"on":""}" data-act="pdsel" data-v="${f.id}" ${w?"disabled":""}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${w||`Fatigue ${Math.round(f.fatigue)} · morale ${Math.round(f.morale)}`}</small></span><i>${on?"✓":""}</i></button>`;}).join("")}</div>${v?`<p class="pdnote">Ploy: <b>${v.t}</b></p>`:""}
    <p class="pdnote">One win ends Arc 1 · A loss costs no ranking and at most 1 week of rest</p>`;}
function pdMailAct(m){if(m.done)return `<p class="meta center">${m.fid&&G.F[m.fid]?`Going to the duel · ${G.F[m.fid].name} · Week ${m.bwk}`:m.gone?"This is settled":"Next time"}</p>`;
  if(m.expired||!pdReady(G))return `<p class="meta center">Expired</p>`;const s=pdSel(G);
  return `<button class="btn" data-act="pdno">Next time</button><button class="btn primary" data-act="pdgo" ${s?"":"disabled"}>${s?`Duel · ${G.F[s].name} ▸`:"Nobody is ready"}</button>`;}
if(typeof ACT!=="undefined"){Object.assign(ACT,{
  pdsel:d=>{UI.pdSel=d.v;render();},
  pdno:()=>{const m=pdMail(G);if(m){m.done=true;m.declined=true;}UI.modal=null;save();render();},
  pdgo:()=>{const id=pdSel(G),wk=id&&pdBook(G,id);UI.modal=null;save();if(wk){AU.sfx("sign");toast(`${G.F[id].name} duels Ploy in week ${wk}`);}render();}});
  /* a plain function, not an arrow: "arguments" does not exist in an arrow, and the button did nothing since v1.91.556 */const go=ACT.arcgo;ACT.arcgo=function(d){if(d&&d.v==="pduel"){const m=pdMail(G);if(m&&pdReady(G)){ACT.mopen({v:m.id});return;}return go.call(ACT,{v:pdBk(G)?"fights":"home"});}return go.apply(ACT,arguments);};}
/* the first letter gets a short scene; the later ones just arrive */
if(typeof EVENTS!=="undefined")EVENTS.push({id:"pd_first",pri:3,look:"casual",bg:"camp",when:G=>pdOn(G)&&!!pdMail(G)&&pdReady(G),steps:[
  {n:"nar",t:"A letter is tucked into the camp fence. The handwriting is too neat to be anyone's from around here"},
  {n:"coach",t:"This is from Ploy. She wants a duel off the schedule. One win is enough, no need to wait for the title fight at the end of the year"},
  {n:"coach",t:"If we're not ready, let it pass. She'll write again"}]});
/* v1.91.607 (Man 30 Dec): a camp of Lv.18-20 fighters sat in Arc 1 for eighteen weeks with Ploy's letters unread. After two unanswered ones Kru Daeng asks once, and the answer books the duel */
const pdAsk=G=>{const f=pdBest(G);if(!f)return [];const wk=pdWeek(G,f.id),nm=f.name;let c="gold";try{c=verdictOf(pdRate(f.id),f,G.F.ploy).c;}catch(e){}
  return [{n:"nar",t:"Kru Daeng lays Ploy's letters out on the mat, one by one. Not one of them has been answered."},
    {n:"coach",t:"Look at these. She presses the pen harder in every new one."},
    {n:"coach",t:"Beat Ploy once and this camp's story moves on. No need to wait for the title bout at the end of the year."},
    c==="green"?{n:"coach",t:`${nm} can go right now. I'd say she's ready.`}:c==="gold"?{n:"coach",t:`${nm} has a real chance, if she goes now.`}:{n:"coach",t:`${nm} is the closest we have, but it's still hard. A loss won't cost any ranking.`},
    {choice:[{t:`Duel · ${nm}`,fx:G2=>{pdBook(G2,f.id);},then:[{n:"coach",t:"Good. I'll write the answer myself."},{n:"nar",t:"He writes for ten minutes. Nobody at the camp can read a word of it. Ploy will probably work it out."},{n:"nar",t:`${nm} duels Ploy in week ${wk}`}]},
      {t:"Let us get ready first",then:[{n:"coach",t:"Fine. The letter stays in the mailbox. If you'd rather send someone else, pick her from there."}]}]}];};
if(typeof EVENTS!=="undefined")EVENTS.push({id:"pd_ask",pri:4,look:"casual",bg:"camp",when:G=>pdOn(G)&&!!pdMail(G)&&pdReady(G)&&(pdS(G).skip||0)>=2&&roster(G).some(f=>!pdWhy(G,f)),steps:[{inject:G=>pdAsk(G)}]});
/* the map tells the truth: from year 2 the provincial road is a side road and Ploy's letter is the way on */
if(typeof STORY_ARCS!=="undefined"){const N=STORY_ARCS[0].nodes,late=G=>!!G&&(G.season||1)>=2,cur=()=>typeof G!=="undefined"?G:null;
  for(const x of N)if(["qual_result","ploy_river","district_mid","semi_result","final_result"].includes(x.ev))Object.defineProperty(x,"opt",{configurable:true,enumerable:true,get(){try{const g=cur();return late(g)&&!x.done(g)&&(pdOn(g)||saArc1Won(g));}catch(e){return false;}}});
  const P=N.find(x=>x.ev==="night_final");for(const x of N)if(x.ev==="final_result"||x.ev==="semi_result")x.own=1; /* never ticked for a camp that did not get there */
  if(P){const h=P.hint;Object.defineProperty(P,"hint",{configurable:true,enumerable:true,get(){const g=cur();return pdOn(g)?"Ploy writes every 4 weeks to ask for a duel. One win ends Arc 1":h;}});
    Object.defineProperty(P,"go",{configurable:true,enumerable:true,get(){return pdOn(cur())?"pduel":"fights";}});}}
if(typeof module!=="undefined")module.exports={};
