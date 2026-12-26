/* ================= v1.91.560 (Man, 26 Dec 2026): "I hardly read the commentary any more, it isn't funny and it all sounds the same" =================
   Why it went unread: every blow replaced the line, so at x1 a call lived 1.5 s and at x3 0.4 s, and the end-of-round call only ever picked the first two of nine.
   Now the booth has its own clock: a line stays long enough to read whatever the speed, only something bigger may cut in, and plain blows in between go uncalled (the points already pop).
   What it says is new too: each call is one whole joke, it notices what is going on (a run, a run of misses, one weapon again and again, tired legs, the score),
   and every bout carries one little story from ringside that moves on a step at a time. No line twice in a bout, and the last sixty are kept out of the next ones. */
const BT={
 punch:["{a} lands! {d} glances at the exit sign","{a} connects! {d} sees stars before sunset","{a} lands it straight! {d} needs a new ID photo","Flush! {d} no longer recalls dinner","{a} throws two punches and one more on the house","{a} delivers that punch to the door, no signature needed","{a} knocks. {d} was slow to answer","{a} is straighter with the right than any ex"],
 kick:["{a} lands the kick! Sounds like auntie beating a pillow","{a} brings the shin! {d} asks for a spare leg","{a} kicks the same spot, address memorised","On the leg. Stairs will be hard for {d} tomorrow","{a} lands full shin. My own leg hurts","Kicks like that, {a} must be out of banana trees","A kick that loud, every dog in the street went quiet","{d} lifts a leg to check it… and gets all of it"],
 knee:["{a} drives a knee! The dinner of {d} asks to leave","Knee to the belly! {d} now breathes in another language","Holding each other this tight, and not in love","{a} hugs, then knees. Only half of it was warm","Another knee! {d} would like to go home","{a} has knees sharper than an exam-day pencil"],
 elbow:["{a} grazes an eyebrow! That is a free trim","{a} lands the elbow! Short, clear, to the point","The elbow of {a} arrives faster than a power bill","{d} saw the elbow. The head did not agree to move","One elbow, and {d} will remember the name {a}"],
 miss:["{a} swats a mosquito. {d} is fine","{d} ducks as if a teacher walked in","Whoosh! That wind, I need a jacket","{d} slips it, with a little smile. The nerve","Who was that {w} for, {a}? Nobody lives there","One step back saves {d} thousands in doctor bills","Almost! Almost… there are no points for that word","The {w} goes past, {d} could smell the glove"],
 counter:["{d} came to visit, so {a} opened the door","{a} counters! Exact change, not a baht short","One question, two answers. {a} is generous","{d} left the door open, {a} is already sitting down","{a} had that counter ready since yesterday","{a} waited for that longer than for a bus"],
 crit:["Wow! I am saving that one for bedtime","Flush! The neighbours rang to ask what that was","{a} goes heavy! Even the referee gulped","An expensive one, and {d} paid in cash","So loud the pi skipped a note"],
 kd:["{d} lies down as if for fun. The face says otherwise","Down! The referee counts, the crowd counts, a kid learns to count","{d} is just resting the eyes in the middle of the ring","Down! Is the canvas nice and cool, {d}?"],
 ko:["Over! {a} puts {d} to bed before nine","Knockout! Home early, and no traffic","{a} turned off the light. Sweet dreams, {d}","Knockout! I had not finished my sentence"],
 end:["End of the round! If you need the toilet, run","End of the round! Cold water. I would like one too","The bell! Both found the right corner. Well done","End of the round! The fists stop, Auntie Taew does not"],
 run:["{a} lands one after another, {d} cannot settle","{a} is warmed up. Somebody pull the plug","{d} only receives, like a letterbox"],
 air:["Nobody is more hurt than the air this round","Both are great at hitting air. The air gives up","They take turns missing. Lovely manners"],
 same:["The {w} again! {a} has a one-item menu today","{a} throws the {w} so often I have run out of words","How many {w}s is that? I lost count"],
 hurt:["{x} is standing on heart alone","{x} has legs like glass noodles now","{x} is badly hurt and still says \"I'm fine\""],
 tired:["{x} is panting so hard I am out of breath","{x} moves like a Monday morning","{x} is on red battery"],
 last:["{x} is behind. Time to empty the pockets","Last round. {x} has no need to save any for tomorrow"],
 even:["So close the judges have asked for a calculator","Level on points. I forgot to eat my dinner"]};
const BT_TALE=[
 ["Auntie Taew brought a basin to bang. Brand new","Auntie Taew hits the basin so hard it has a dent","Auntie Taew went through the basin! Still banging","Auntie Taew is borrowing the neighbour's rice pot"],
 ["A man in the front row is asleep. He paid for that seat","Still asleep. Through all of this","The man woke up! He asks which bout this is","Now he is the loudest fan here. For the wrong side"],
 ["Just me tonight, my partner went for meatballs","My partner is still gone. Long meatball queue","My partner is back! No meatballs left, only sauce","So we sniff the sauce and watch the fight. Not bad"],
 ["A dog at ringside is watching harder than I am","The referee chases the dog. The dog chases the referee","The dog is in a judge seat now, scoring","Two barks. I think that is for the red corner"],
 ["My mic is dying. If it goes quiet, I am still talking","Hello, can you hear me? Oh. You heard all of it?","New batteries in, borrowed from the fan remote","Now the fan will not turn off. We are all blowing away"],
 ["I ordered a mild papaya salad for after the bout","My papaya salad is here. Ten chillies. I said mild","Very spicy. That last shot was spicier","I am in tears. Not moved, just papaya salad"],
 ["A kid in the back asks Mum why they are so angry","Mum says they are not angry, they are at work","The kid wants to be a referee one day. No bruises","Mum says that is lovely, homework first"],
 ["The piper has been red in the face since the first tune","The pi speeds up, the piper is turning purple","The piper raises a hand… to ask for air","Air at last! The pi is louder than before"],
 ["Announcement: a white truck is blocking the rice shop","White truck, please. The shop owner has the guard up","The owner of that truck is… oh. It is mine","I will talk faster now, I have a truck to move"],
 ["The coach stands very still. The knees do not","The coach has shouted the voice away, only hand signals now","The coach is shadowboxing at ringside, and winning","The person next to the coach has moved two seats away"]];
const BT_PRI={ko:9,wake:9,kd:8,rage:7,cut:7,skill:6};
/* reading time: about 24 Thai letters a second plus a beat, never under a second and a half */
const btHold=t=>Math.max(1500,Math.min(3000,700+String(t||"").length*42));
const btSeen=()=>UI.btSeen||(UI.btSeen=[]);
function btPick(B,L){const S=btSeen(),ok=L.filter(t=>!B.used[t]),fresh=ok.filter(t=>!S.includes(t)),P=fresh.length?fresh:ok;if(!P.length)return "";const t=P[Math.floor(Math.random()*P.length)];B.used[t]=1;S.push(t);if(S.length>60)S.shift();return t;}
function btState(F,B,e){const x=s=>({x:s.name}),A=F.A,D=F.B;
  if(B.run>=3&&!B.d1&&B.runS){B.d1=1;return [BT.run,{}];}
  if(B.air>=3&&!B.d2){B.d2=1;return [BT.air,{}];}
  if(B.same>=3&&!B.d3&&e.w){B.d3=1;return [BT.same,{}];}
  for(const s of [A,D]){if(s.hp<32&&!B["h"+s.name]){B["h"+s.name]=1;return [BT.hurt,x(s)];}if(s.sta<28&&!B["t"+s.name]){B["t"+s.name]=1;return [BT.tired,x(s)];}}
  const sc=F.cards.reduce((n,c)=>n+c[0]-c[1],0);
  if(F.rounds>1&&F.round>=F.rounds&&Math.abs(sc)>=1&&!B.d4){B.d4=1;return [BT.last,x(sc<0?A:D)];}
  if(F.round>=2&&!sc&&!B.d5){B.d5=1;return [BT.even,{}];}return null;}
function boothCall(U,e,F,sd){const now=performance.now(),B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0});
  /* keep count of what is going on, whether or not it gets said */
  if(e.ev==="hit"||e.ev==="counter"){B.run=B.runS===sd?B.run+1:1;B.runS=sd;B.air=0;const k=sd+e.w;B.same=B.sw===k?B.same+1:1;B.sw=k;}else if(e.ev==="miss")B.air++;
  const p=BT_PRI[e.ev]||(e.crit?4:1);if(U.caption&&U.capAt){const left=btHold(U.caption.text)-(now-U.capAt);if(left>0&&!(p>=6&&p>(U.caption.pri||5))&&!(p>(U.caption.pri||0)&&now-U.capAt>900&&p>=4))return null;}
  const cap=t=>({text:t,side:e.ev==="miss"?"":sd,heat:fightHeat(F),pri:p}),o={a:e.an,d:e.dn,w:WNAME[e.w]||""},fill=(t,q)=>t.replace(/\{(\w)\}/g,(m,k)=>(q||o)[k]??o[k]??"");
  const own=BT[e.ev==="hit"?(e.crit?"crit":e.w):e.ev];
  if(!own||(F.B.f&&F.B.f.grp&&CREATURE_COM[F.B.f.grp]))return cap(comLine(e,F,U.rng)); /* skills, cuts, waking up and the odd opponents keep their own lines */
  let t="",q=null;B.n++;
  if(e.ev==="ko"&&fightHeat(F)>=2&&Math.random()<.5)t=comLine(e,F,U.rng);
  else if(p>=4)t=btPick(B,own);
  else{const s=B.n>2&&btState(F,B,e);if(s){t=btPick(B,s[0]);q=s[1];}
    if(!t&&!U.b.brawl&&B.n>=3&&B.n%3===0){if(!B.tale){const L=btTale();B.tale=BT_TALE[L];}t=B.tale[B.ti++]||"";if(t)return {...cap(t),side:""};}
    if(!t)t=btPick(B,own);}
  if(!t)t=comLine(e,F,U.rng);return cap(fill(t,q));}
/* a different ringside story each bout, all ten before any comes back */
function btTale(){const D=UI.btTales&&UI.btTales.length?UI.btTales:(UI.btTales=BT_TALE.map((_,i)=>i).sort(()=>Math.random()-.5));return D.pop();}
function boothEnd(U){const B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0});return btPick(B,[...BT.end,...BT.end,...COM.end])||COM.end[0];}
{const _t=tick;tick=function(){const U=UI.fight,c=U&&U.caption,r=_t.apply(this,arguments);if(UI.fight===U&&U&&U.caption!==c)U.capAt=performance.now();return r;};}
