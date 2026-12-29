/* ================= v1.91.567 (Man, 28 Dec 2026): "the decisions in the game should matter for playing too" =================
   Counted in the code: 759 decision points, 190 where no answer did anything and 87 where every answer did the same. Three layers:
   1 after any answer one short line says what it did — read off the camp before and after, so it can never say more than what happened
   2 an answer with no effect is remembered: weeks later she writes about it in her own words (one letter in the chat at a time)
   3 at the turning points the answers now pull in different directions, and what each one costs and gives is written on the button
   The numbers are small on purpose (a few points of morale, tiredness or experience); no bout rule is touched. */
const CHX_L={b:"Bond",t:"Trust",m:"Morale",f:"Fatigue",x:"Experience"};
const chxSnap=G=>{const F={};for(const id in G.F){const f=G.F[id];if(!f||!(f.camp==="player"||f.canon||f.met))continue;F[id]=[(f.bond||0)+(f.bondX||0),f.trust||0,f.morale||0,f.fatigue||0,(f.xp||0)+1e4*(f.lvl||1),f.a?{...f.a}:{}];}return {c:G.cash||0,r:G.rep||0,s:G.stu||0,F};};
const chxN=(v,d)=>`${v>0?"+":"−"}${Math.abs(Math.round(v*10)/10)}`;
/* the change in words, most useful first; people who all changed the same way are said once */
function chxDiff(G,A,B,max){const out=[],P=[];if(Math.abs(B.c-A.c)>=1)out.push(`${B.c>A.c?"+":"−"}${fmt(Math.abs(B.c-A.c))}`);if(Math.abs(B.r-A.r)>=.1)out.push(`${"Fame"} ${chxN(B.r-A.r)}`);if(B.s!==A.s)out.push(`${"Students"} ${chxN(B.s-A.s)}`);
  for(const id in B.F){const a=A.F[id],b=B.F[id];if(!a)continue;const L=[];const d=[0,1,2,3].map(i=>b[i]-a[i]),x=b[4]-a[4];if(Math.abs(d[3])>=.5)L.push(`${CHX_L.f} ${chxN(d[3])}`);if(Math.abs(d[2])>=.5)L.push(`${CHX_L.m} ${chxN(d[2])}`);if(x>0&&x<1e4)L.push(`${CHX_L.x} ${chxN(x)}`);
    for(const k in b[5]){const q=b[5][k]-(a[5][k]||0);if(Math.abs(q)>=.1)L.push(`${ATTR_LABEL[k]} ${chxN(q)}`);}if(Math.abs(d[1])>=.5)L.push(`${CHX_L.t} ${chxN(d[1])}`);if(Math.abs(d[0])>=.5)L.push(`${CHX_L.b} ${chxN(d[0])}`);if(L.length)P.push([id,L]);}
  const same=P.length>=3&&new Set(P.map(p=>p[1].join())).size===1;if(same)out.push(`${"Everyone"} ${P[0][1].slice(0,2).join(" · ")}`);else P.sort((a,b)=>b[1].length-a[1].length).forEach(([id,L])=>out.push(`${G.F[id].name} ${L.slice(0,P.length>1?1:2).join(" · ")}`));return out.slice(0,max||3).join(" · ");}
const CHX_NUM=/[+−-]\s?฿?\d|฿\s?\d/;
let CHX_A=null;
function chxBefore(){try{CHX_A=chxSnap(G);}catch(e){CHX_A=null;}}
function chxAfter(S,c){const A=CHX_A;CHX_A=null;if(!A||!S||!G)return;try{const t=String(val(c.t)||""),D=chxDiff(G,A,chxSnap(G));if(D){if(CHX_NUM.test(t)&&/\(/.test(t))return;const nx=(c.then||[]).find(x=>x&&x.n==="nar");if(nx&&CHX_NUM.test(String(val(nx.t)||"")))return;chxSay(D);return;}
  if(!c.fx)chxKeep(S,t);}catch(e){console.warn("choice",e);}}
function chxSay(t,k){if(typeof document==="undefined")return;document.querySelectorAll(".chxs").forEach(e=>e.remove());const b=document.querySelector(".vn .vbox"),e=document.createElement("div");e.className="chxs"+(k?" mem":"");e.setAttribute("role","status");e.textContent=t;const y=b?b.getBoundingClientRect().top:innerHeight*.66;e.style.top=Math.round(y-46)+"px";document.body.appendChild(e);AU.sfx&&AU.sfx(k?"tick":"whrise4");
  if(typeof mcAnim==="function"&&!mcRM()){const a=mcAnim(e,[{translate:"-50% 14px",opacity:0,scale:".9"},{translate:"-50% -3px",opacity:1,scale:"1.04",offset:.09},{translate:"-50% 0",opacity:1,scale:"1",offset:.14},{translate:"-50% 0",opacity:1,offset:.86},{translate:"-50% -10px",opacity:0}],{duration:2300,fill:"forwards"});if(a){a.onfinish=()=>e.remove();return;}}setTimeout(()=>e.remove(),2300);}
/* ---------- 2 she remembers ---------- */
const CHX_MEM={
 kati:["That day you chose “{a}”. I still think about it …It's nothing. I just wanted to say so","On my run this morning I thought of “{a}” and went a whole kilometre too far!"],
 mali:["Remember “{a}”, Manager? I told Mum. She laughed and laughed~","I just laughed by myself at the stove. I thought of “{a}” and burned two coconut cakes~"],
 rin:["I wrote that day down. One line: “{a}” …I don't usually note things that aren't boxing","I went over my old notes. “{a}” was reread seven times. The reader was me"],
 ploy:["About the other day… “{a}”. I only just understood what you meant. Thanks","I don't know why, but “{a}” came to mind while I wrapped my hands today. I finished faster than ever"],
 fah:["Hey! That “{a}” the other day, I still remember it. Don't think I forgot!","I told Gran about “{a}”. She says this manager is all right …Gran said it, not me!"],
 baibua:["I still remember that day. “{a}” …I keep it to think about before I sleep, every night"],tabtim:["I told Dad about “{a}”. He laughed so hard he dropped his khaen!"],alicia:["I still remember “{a}” …Funny, a little thing like that lasts longer than a belt"],chaba:["“{a}” …I still remember. Just saying"]};
const chxClean=t=>t.replace(/\s*\([^()]*\)\s*$/,"").replace(/^["“”']+|["“”']+$/g,"").trim();
function chxKeep(S,t){const a=chxClean(t),who=[...(S.cast||[])].reverse().find(c=>CHX_MEM[c.id]);if((S.lookOf||{})[who&&who.id]==="kid")return;/* v1.91.593: what is said to the seven-year-olds of Children's Day is not kept for later */if(!who||!a||a.length<4||a.length>54||/^\(/.test(t)||G.casual)return;const L=G.said=(G.said||[]).filter(x=>x.id!==who.id||x.w<gameWeek(G)).slice(-7);L.push({id:who.id,a,w:gameWeek(G)});if(G.F[who.id])chxSay(`${G.F[who.id].name}${"will remember this"}`,1);}
function chxWeekly(G){if(!G||G.casual||!(G.said||[]).length||typeof chatNote!=="function")return;const now=gameWeek(G);G.said=G.said.filter(x=>now-x.w<=16);if(now-(G.saidAt||-9)<3)return;const x=G.said.find(x=>now-x.w>=3&&G.F[x.id]&&(G.F[x.id].bond||0)>=8&&!isAway(G,x.id)&&!((G.chatNote||{})[x.id]||[]).length);if(!x)return;
  G.said=G.said.filter(y=>y!==x);G.saidAt=now;const P=CHX_MEM[x.id],n=G.saidN=(G.saidN||0)+1;chatNote(G,x.id,P[n%P.length].replace("{a}",x.a));add(G,x.id,"bond",1);}
{const _c=chatWeekly;chatWeekly=function(g){const r=_c.apply(this,arguments);try{chxWeekly(g);}catch(e){}return r;};}
/* ---------- 3 the turning points ---------- */
/* [who, extra for the first answer, for the second …] — m morale · f tiredness · x experience · r reputation · all everybody's morale. An empty {} only gets its label: the effect was already there, nobody could see it */
const CHX_KEY={kati_why:["kati",{m:6},{x:12,f:4}],kati_lang:["kati",{m:5},{x:12,f:5}],rival_meet:["kati",{},{r:.5,m:-3}],first_student:["kati",{},{}],early_ad:["kati",{},{}],first_loss:[null,{},{},{}],fah_visit:["kati",{},{}],first_class:["kati",{},{}],
 mali_day1:["mali",{f:-6},{x:10,f:5}],ploy_dawn:["kati",{},{x:6,f:4}],tiger_street:["kati",{f:-3},{x:8,f:3}],rin_corner:["kati",{m:4},{x:6}],ploy_ko40:["kati",{},{}],rin_sheet:["rin",{f:3},{m:5}],ploy_river:["kati",{x:8},{m:6}],kati_overwork:["kati",{},{}],
 ploy_doubt:["ploy",{},{}],ploy_fear:["kati",{x:8},{}],fah_night:["kati",{x:6},{m:3}],mali_family:["mali",{},{f:-5}],rin_plan:["rin",{},{}],kati_ourcamp:["kati",{all:4},{m:8}],rin_notebook:["kati",{},{x:10}],rin_fighter:["rin",{},{}],
 fah_settle:["fah",{},{x:8}],ploy_visit2:["kati",{x:8},{f:-5}],me_photo:["kati",{f:-3},{m:4}],fah_mali:["mali",{},{f:-4}],trust_merit_kati:["kati",{f:-4},{}],tg_gate:["fah",{},{r:.5}],coach_money:["kati",{m:3},{x:6}],mali_flowers:["mali",{x:6},{m:4}],rin_flinch:["rin",{f:-4},{x:6}],fah_hood:["fah",{m:4},{x:6}],ploy_quiet:["ploy",{f:-4},{m:4}]};
function chxPut(G,who,E){const f=who&&G.F[who];if(E.r)G.rep=(G.rep||0)+E.r;if(E.all)roster(G).forEach(q=>q.morale=clamp((q.morale||0)+E.all,0,100));if(!f)return;if(E.m)f.morale=clamp((f.morale||0)+E.m,0,100);if(E.f)f.fatigue=clamp((f.fatigue||0)+E.f,0,100);if(E.x&&f.camp==="player")gainXP(G,f,E.x);}
for(const e of EVENTS){const K=CHX_KEY[e.id];if(!K||!Array.isArray(e.steps))continue;const st=e.steps.find(s=>Array.isArray(s.choice));if(!st)continue;st.choice.forEach((o,i)=>{const E=K[i+1];if(!E||o._k)return;const old=o.fx;o._k=1;if(Object.keys(E).length)o.fx=G2=>{const r=old&&old(G2);chxPut(G2,K[0],E);return r;};});}
/* what an answer would do, tried on a copy of the save; the words on the button come from that */
function chxT(o){const t=val(o.t);if(!o._k||typeof t!=="string"||!UI.scene||/\([^()]*\)\s*$/.test(t))return t;if(!o._l||o._l.s!==UI.scene){let l="";try{const C=JSON.parse(JSON.stringify(G)),A=chxSnap(C);if(o.fx)o.fx(C);l=chxDiff(C,A,chxSnap(C),2);}catch(e){}o._l={s:UI.scene,l};}return o._l.l?`${t} (${o._l.l})`:t;}
