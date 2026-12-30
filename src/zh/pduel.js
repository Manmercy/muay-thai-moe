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
  {t:"赛程外的决斗",b:"我们之间还没有结束\n\n来县里的擂台见。三回合，没有腰带，没有排名，派谁来都行\n\n要是还打不倒我，就先别提更大的舞台"},
  {t:"再来一次",b:"上次我还没觉得累就结束了\n\n还想试的话，我在老地方"},
  {t:"第三次",b:"别人输给我一次就消失了，只有你们又回来了\n\n上一场的录像我又看了一遍。有一个瞬间我差点失手，不过我不会告诉你是哪里"},
  {t:"有空吗",b:"教练问我为什么要在小拳馆身上浪费时间。我说，因为那里没有人怕我\n\n来吧，我已经在热身了"},
  {t:"老地方见",b:"我已经开始数着日子等这一场了。别告诉别人\n\n这次一定要打倒我"}][Math.min(4,Math.max(0,n|0))];
function pdWeekly(G){if(!G||G.casual||!G.mail)return;const now=gameWeek(G);
  if(!pdOn(G)){const m=pdMail(G);if(m)m.done=m.gone=true;return;}
  const S=pdS(G);if(!pdReady(G)||now<(S.next||0))return;
  /* v1.91.607: letters in a row nobody answered (a save from before the count that never went to a duel counts as two) */
  S.skip=S.sent==null?(G.seen&&G.seen.pd_first&&!S.l?2:0):S.bk?0:(S.skip||0)+1;S.sent=1;S.bk=0;
  G.mail=G.mail.filter(m=>m.kind!=="pduel");const L=pdLetter(S.l);S.next=now+PD_GAP;
  addMail(G,{kind:"pduel",from:"黄金虎拳馆的珀洛伊",title:L.t,body:L.b,exp:G.week+PD_GAP-1});}
const pdWeek=(G,id)=>[1,2,3].map(d=>G.week+d).find(w=>w<=48&&!isBooked(G,id,w)&&!isBooked(G,"ploy",w)&&!(typeof regionBlock==="function"&&regionBlock(G,w)));
const pdWhy=(G,f)=>f.injury?`受伤 ${f.injury} 周`:typeof isAway==="function"&&isAway(G,f.id)?"不在拳馆":!pdWeek(G,f.id)?"赛程已满":"";
function pdBook(G,id){const f=G.F[id],m=pdMail(G);if(!f||!m||!pdReady(G)||pdWhy(G,f))return 0;const wk=pdWeek(G,id);
  G.bookings.push({id:`pd${absWeek(G)}_${id}`,a:id,b:"ploy",week:wk,tier:"special",tierName:"与珀洛伊的决斗",rounds:3,win:PD_PRIZE,lose:PD_FEE,pd:1,bg:"bg_district.webp"});
  G.offers=(G.offers||[]).filter(o=>!(o.week===wk&&(o.a===id||o.b==="ploy")));m.done=true;m.fid=id;m.bwk=wk;const S=pdS(G);S.bk=1;S.skip=0;return wk;}
function pdRecord(G,b,res){if(!b||!b.pd)return;const S=pdS(G);if(res==="W"){S.won=absWeek(G);return;}S.l=(S.l||0)+1;if(typeof add==="function")add(G,"ploy","bond",2);}
function pdResultScene(G,b,win){const S=pdResultSteps(G,b,win);if(S)S.bg="district";return S;} /* same ring as the bout */
function pdResultSteps(G,b,win){if(!b||!b.pd)return null;const me=G.F[b.a],n=pdS(G).l||0,P=(f,t)=>({n:"ploy",f,l:"fight",t});
  if(win==="A")return [{n:"nar",t:"裁判举起红角的手。珀洛伊靠着围绳坐着，久久望着那只手"},
    P("flustered","……我真的输了"),
    P("happy",n?"写了那么多封信，值了":"才一次？我真是太小看你们了"),
    {n:"coach",t:"这个府里的心结算是了了。接下来的对手不是一个人，而是一整个拳馆"}];
  const k=Math.min(4,n),tail={n:"nar",t:"（排名不变 · 珀洛伊每4周还会来信）"};
  if(win==="D")return [{n:"nar",t:"平局。珀洛伊在擂台中央又站了一会儿，好像还不想下去"},P("pout","平局不算，再来"),tail];
  return [...(k===1?[{n:"nar",t:"珀洛伊向红角合十行礼，头也不回地走向擂台台阶"},P("pout","慢了半拍。回去改好再来")]
    :k===2?[{n:"nar",t:"珀洛伊等在擂台台阶旁，手上的绷带还没拆"},P("pout","这次你们没有躲开我的眼睛。……很好")]
    :k===3?[{n:"nar",t:`珀洛伊先把水递给${me.name}，然后才打开自己的那瓶`},P("happy","输了三次还笑得出来，你们真是怪人")]
    :[P("shy","就差一点了，我说真的"),P("happy","下一场的日子我已经空出来了，不许放我鸽子")]),tail];}
/* the letter: pick who goes, Kru Daeng's guess for the one picked (the same verdict as the fight-offer page) */
const pdRate=id=>{try{return adviseCached(id,"ploy",3).bestRate||0;}catch(e){return 0;}};
const pdBest=G=>roster(G).filter(f=>!pdWhy(G,f)).sort((a,b)=>effOvr(G,b)-effOvr(G,a)).slice(0,3).map(f=>[f,pdRate(f.id)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0];
const pdSel=G=>{const f=G.F[UI.pdSel];if(f&&f.camp==="player"&&!pdWhy(G,f))return f.id;const b=pdBest(G);return b?b.id:null;};
function pdPickHTML(m){if(m.done||m.expired||!pdReady(G))return "";const s=pdSel(G);let v=null;if(s)try{v=verdictOf(pdRate(s),G.F[s],G.F.ploy);}catch(e){}
  return `<p class="dmask">派谁去决斗？</p><div class="list">${roster(G).map(f=>{const w=pdWhy(G,f),on=f.id===s;
    return `<button class="dmpick ${on?"on":""}" data-act="pdsel" data-v="${f.id}" ${w?"disabled":""}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${w||`疲劳 ${Math.round(f.fatigue)} · 士气 ${Math.round(f.morale)}`}</small></span><i>${on?"✓":""}</i></button>`;}).join("")}</div>${v?`<p class="pdnote">珀洛伊: <b>${v.t}</b></p>`:""}
    <p class="pdnote">赢一次就完成 Arc 1 · 输了不掉排名，最多休息1周</p>`;}
function pdMailAct(m){if(m.done)return `<p class="meta center">${m.fid&&G.F[m.fid]?`已应战 · ${G.F[m.fid].name} · 第${m.bwk}周`:m.gone?"此事已了结":"下次吧"}</p>`;
  if(m.expired||!pdReady(G))return `<p class="meta center">已经过期了</p>`;const s=pdSel(G);
  return `<button class="btn" data-act="pdno">下次吧</button><button class="btn primary" data-act="pdgo" ${s?"":"disabled"}>${s?`去决斗 · ${G.F[s].name} ▸`:"还没有人能上场"}</button>`;}
if(typeof ACT!=="undefined"){Object.assign(ACT,{
  pdsel:d=>{UI.pdSel=d.v;render();},
  pdno:()=>{const m=pdMail(G);if(m){m.done=true;m.declined=true;}UI.modal=null;save();render();},
  pdgo:()=>{const id=pdSel(G),wk=id&&pdBook(G,id);UI.modal=null;save();if(wk){AU.sfx("sign");toast(`${G.F[id].name} 与珀洛伊决斗 · 周 ${wk}`);}render();}});
  /* a plain function, not an arrow: "arguments" does not exist in an arrow, and the button did nothing since v1.91.556 */const go=ACT.arcgo;ACT.arcgo=function(d){if(d&&d.v==="pduel"){const m=pdMail(G);if(m&&pdReady(G)){ACT.mopen({v:m.id});return;}return go.call(ACT,{v:pdBk(G)?"fights":"home"});}return go.apply(ACT,arguments);};}
/* the first letter gets a short scene; the later ones just arrive */
if(typeof EVENTS!=="undefined")EVENTS.push({id:"pd_first",pri:3,look:"casual",bg:"camp",when:G=>pdOn(G)&&!!pdMail(G)&&pdReady(G),steps:[
  {n:"nar",t:"拳馆的栅栏上插着一封信，字迹工整得不像附近的人写的"},
  {n:"coach",t:"是珀洛伊写的。她约我们在赛程外打一场，赢一次就够，不用等年底的冠军赛"},
  {n:"coach",t:"没准备好就先放着，她还会再写来的"}]});
/* v1.91.607 (Man 30 Dec): a camp of Lv.18-20 fighters sat in Arc 1 for eighteen weeks with Ploy's letters unread. After two unanswered ones Kru Daeng asks once, and the answer books the duel */
const pdAsk=G=>{const f=pdBest(G);if(!f)return [];const wk=pdWeek(G,f.id),nm=f.name;let c="gold";try{c=verdictOf(pdRate(f.id),f,G.F.ploy).c;}catch(e){}
  return [{n:"nar",t:"丹师傅把珀洛伊的信一封封摆在席子上，没有一封有人回过。"},
    {n:"coach",t:"你看，越后面的信，她下笔越用力。"},
    {n:"coach",t:"只要赢珀洛伊一次，拳馆的故事就能往前走，不用等年底的冠军赛。"},
    c==="green"?{n:"coach",t:`${nm}现在就能去，我看行。`}:c==="gold"?{n:"coach",t:`${nm}有机会，现在去的话。`}:{n:"coach",t:`${nm}是最接近的了，不过还是很难。输了也不掉排名。`},
    {choice:[{t:`去决斗 · ${nm}`,fx:G2=>{pdBook(G2,f.id);},then:[{n:"coach",t:"好，回信我来写。"},{n:"nar",t:"丹师傅写了十分钟，拳馆里没人认得出一个字。不过珀洛伊大概猜得到。"},{n:"nar",t:`${nm} 与珀洛伊决斗 · 周 ${wk}`}]},
      {t:"先准备一下",then:[{n:"coach",t:"行，信就放在信箱里。想派别人，从那里挑。"}]}]}];};
if(typeof EVENTS!=="undefined")EVENTS.push({id:"pd_ask",pri:4,look:"casual",bg:"camp",when:G=>pdOn(G)&&!!pdMail(G)&&pdReady(G)&&(pdS(G).skip||0)>=2&&roster(G).some(f=>!pdWhy(G,f)),steps:[{inject:G=>pdAsk(G)}]});
/* the map tells the truth: from year 2 the provincial road is a side road and Ploy's letter is the way on */
if(typeof STORY_ARCS!=="undefined"){const N=STORY_ARCS[0].nodes,late=G=>!!G&&(G.season||1)>=2,cur=()=>typeof G!=="undefined"?G:null;
  for(const x of N)if(["qual_result","ploy_river","district_mid","semi_result","final_result"].includes(x.ev))Object.defineProperty(x,"opt",{configurable:true,enumerable:true,get(){try{const g=cur();return late(g)&&!x.done(g)&&(pdOn(g)||saArc1Won(g));}catch(e){return false;}}});
  const P=N.find(x=>x.ev==="night_final");for(const x of N)if(x.ev==="final_result"||x.ev==="semi_result")x.own=1; /* never ticked for a camp that did not get there */
  if(P){const h=P.hint;Object.defineProperty(P,"hint",{configurable:true,enumerable:true,get(){const g=cur();return pdOn(g)?"珀洛伊每4周来信约战，赢一次就完成 Arc 1":h;}});
    Object.defineProperty(P,"go",{configurable:true,enumerable:true,get(){return pdOn(cur())?"pduel":"fights";}});}}
if(typeof module!=="undefined")module.exports={};
