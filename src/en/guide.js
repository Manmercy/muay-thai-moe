// ================= MUAY THAI MOE — game guide (สารานุกรมเกม) =================
/* v1.91.201 (Man): players asked which style beats which, then Man asked for a whole in-game guide.
   Opened from Settings (pixel book) and from little "?" links next to what a chapter explains.
   A chapter is {id, t (title), ic (emoji), on (optional: shown only when true), h (returns HTML)}. */
const BOOK_PX=pxIcon([".kkkkk....kkkkk.","kwwwwwkkkkwwwwwk","kwlllwwkkwwlllwk","kwwwwwwkkwwwwwwk","kwllllwkkwllllwk","kwwwwwwkkwwwwwwk","kwlllwwkkwwlllwk","kwwwwwwkkwwwwwwk","kkkkkkkrrkkkkkkk",".bbbbbbrrbbbbbb.","........r......."],{k:"#1b1530",w:"#fff4d6",l:"#8f86b0",b:"#e8b84a",r:"#c8283c"}).replace('class="pxi"','class="pxi bookpx"');
const STY_ORDER=["power","footwork","pressure","inside","counter"];
const STY_WHY={
  power:{w:{footwork:"can back away, but can't escape one punch landing clean",pressure:"walks forward straight into the heavy punch"},l:{inside:"crowded so close the punch has no power",counter:"throws heavy and leaves openings to counter"}},
  footwork:{w:{pressure:"chases and chases but can't catch up, wasting energy",inside:"keeps the distance, never lets her get close"},l:{power:"circles away, but one heavy punch ends it",counter:"always moving in and out, right into the counter timing"}},
  pressure:{w:{inside:"shoves her off balance before she can grab the neck",counter:"presses so there is no moment to wait and counter"},l:{power:"walks into a heavy punch waiting for her",footwork:"chasing quick feet until the tank is empty"}},
  inside:{w:{counter:"so close there is no room to counter",power:"so close the big punch has no room to swing"},l:{pressure:"pushed back before she can lock up",footwork:"can't get close enough"}},
  counter:{w:{power:"waits for the big punch, then counters the opening",footwork:"reads the in-and-out rhythm and counters on the beat"},l:{pressure:"pressed so hard there is no moment to wait",inside:"crowded so close there is no room to counter"}}};
const styChip=(a,b)=>{const e=styleEdge(a,b);return e>0?"<i class=\"stye up\">Edge</i>":e<0?"<i class=\"stye dn\">Outmatched</i>":"<i class=\"stye eq\">Even</i>";};
function styTableHTML(){const H=STY_ORDER.map(k=>`<th>${FSTYLE[k]}</th>`).join("");
  return `<div class="stytbl-w"><table class="stytbl"><tr><th>You ↓ · Opponent →</th>${H}</tr>${STY_ORDER.map(a=>`<tr><th>${FSTYLE[a]}</th>${STY_ORDER.map(b=>{const e=a===b?0:styleEdge(a,b);return `<td class="${a===b?"same":e>0?"w":"l"}">${a===b?"–":e>0?"Win":"Loss"}</td>`;}).join("")}</tr>`).join("")}</table></div>`;}
function styHeroLinesA(){return CANON_IDS.filter(id=>HOME_STYLE[id]&&G&&G.F[id]).map(id=>`<b>${esc(G.F[id].name)}</b><small>${styleLines(G.F[id]).map(x=>`${esc(x.name)} → ${FSTYLE[x.st]}${x.own?" (true self)":""}`).join(" · ")}${OWN_FX[id]?`<br>${OWN_FX[id].n}: ${OWN_FX[id].d}`:""}</small>`);}
const gp=t=>`<p>${t}</p>`,gh=t=>`<h3>${t}</h3>`,gl=a=>`<ul class="glist">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`,gtip=t=>`<p class="gtip">💡 ${t}</p>`,
  glink=(id,t)=>`<button class="btn sm glink" data-act="guide" data-v="${id}">${t} ›</button>`;
/* v1.91.611 (Man, 30 Dec: "update the guide, with pictures, and share the parts out so it is nice to use"): every chapter has a cover from the game itself, the index is a wall of covers in five groups,
   the lists that name things show the thing, and three chapters are new: the four regions, the side arenas, friends and codes */
const gpi=k=>typeof PIC==="function"?PIC(k):"",gim=f=>`<img src="${ASSET}${f}.webp" alt="" loading="lazy">`,
  grow=a=>`<ul class="guls">${a.map(([p,t,d])=>`<li><i>${p}</i><span><b>${t}</b>${d?`<small>${d}</small>`:""}</span></li>`).join("")}</ul>`,
  /* the same list as before, "<b>name</b> · what it does", with a picture in front of each */
  gpl=(P,L)=>{const R=[],Z=[];L.forEach((x,i)=>{const m=/^<b>([\s\S]*?)<\/b>\s*[·:：]?\s*([\s\S]*)$/.exec(x);if(m&&P[i])R.push([P[i],m[1],m[2]]);else Z.push(x);});return grow(R)+(Z.length?gl(Z):"");},
  /* one frame of a sheet: file, columns, rows, column, row */
  gfr=(f,c,r,x,y,cl)=>`<i class="gspr ${cl||""}" style="background-image:url(${ASSET}${f}.webp);background-size:${c*100}% ${r*100}%;background-position:${x/(c-1)*100}% ${y/(r-1)*100}%"></i>`;
const GUIDE=[
 {id:"week",ic:"⌛",t:"A week at the camp",h:()=>
  gp("The game moves one week at a time and a year has <b>52 weeks</b>. Each week, do this")+
  gpl([icon("train",1),icon("fights",1),gpi("p_drum"),icon("people",1),icon("home",1)],["<b>1. Train</b> · set a training program for each fighter","<b>2. Fights</b> · take offers, scout opponents, set fight plans","<b>3. Camp activity</b> · one per week. Some earn money, some help the fighters","<b>4. People</b> · take a fighter out, talk, or give a gift","<b>5. End week</b> · training, fights, then the results and money summary"])+
  gh("Goals for the year")+
  gl(["Weeks 1–20 <b>Subdistrict stage</b> · top 4 of each division go on","Weeks 21–40 <b>District stage</b> · top 4 of each division go on","Week 44 <b>Provincial semi</b> · week 49 <b>Provincial final</b>"])+
  gh("Watch your money")+
  gp("You can't stay in the red for long. Below −฿10,000 for 4 weeks in a row, or below −฿40,000, and the camp closes and the game ends")+
  gtip("The End week button shows what's left to do. Not sure what to do? Set training, take a fight, and end the week")},
 {id:"train",ic:"💪",t:"Training and scouting",h:()=>
  gp("Pick a training program for each fighter. Each one raises different stats")+
  grow(Object.entries(PRESETS).map(([k,P])=>[gpi(k),P.name,P.desc]))+
  gh("Intensity")+
  gl(["<b>Light</b> · less gain, less fatigue","<b>Normal</b> · just right","<b>Heavy</b> · about 40% more gain but about 50% more fatigue"])+
  gh("Fatigue and injury")+
  gl(["The more tired she is, the less training pays off","Over <b>70</b> fatigue risks injury and 2–3 weeks out","After recovering, she goes back to her old program by herself","The recovery room, kitchen and herbal sauna lower fatigue"])+
  gh("Stats")+
  gp("Stats max out at <b>20</b> and grow slower near the top. Training her own fighting type goes further")+
  gh("Scouting and counter-training")+
  gl(["<b>Scout</b> · pay a little to learn the opponent's weak spots, best plan and fight style. Good for 8 weeks","<b>Counter-training</b> · after scouting, the coach names the program that answers the opponent's main weapon. Train it the week before the fight and that weapon lands on you less","<b>Fight prep</b> · light training in fight week for extra readiness, and she keeps the counter-training bonus"])+
  gh("Sparring partners")+
  gl(["With 2+ fighters, pick a sparring pair each week (auto, or pin a pair)","Sparring gives more gains, more the better the rapport (Lv.1–3), with a little extra fatigue","Injured or away fighters can't spar","Lineage pairs that reach Lv.3 learn a <b>pair move</b> both keep"])+
  gtip("Counter-train the week before the fight, then do fight prep in fight week to get both bonuses")},
 {id:"fight",ic:"⚔",t:"In the ring",h:()=>
  gh("Before the fight")+
  gl([`<b>Fight plan</b> · ${Object.values(PLANS).map(P=>`${P.name} (${P.desc})`).join(" · ")}`,"<b>Target</b> · head hits hard but lands less · body drains the opponent's stamina · legs slow the opponent down","After scouting, the plan the coach recommends has a ★. Not sure? Pick that one"])+
  gh("During the rounds")+
  gl(["Use one <b>skill</b> per round. After that, the move rests for a round","Skills use stamina from the <b>gold bar</b>. Higher ranks cost more, and you can't use one without enough","When badly hurt or behind on points she may enter <b>blood-boil mode</b>: harder counters and easier crits for a moment, once per fight"])+
  gh("Corner")+
  gl([`<b>Corner orders</b> · ${Object.values(CORNER).map(C=>C.name).join(" · ")}`,"<b>Corner massage</b> (minigame) · all correct gives +20 stamina back, 2 of 3 gives +10"])+
  gh("Each weapon")+
  gpl([gfr("ploy_special",4,2,0,1),gfr("mali_special",4,2,1,1),gfr("rin_special",4,2,3,0),gfr("kati_special",4,2,2,1),gfr("fah_special",4,2,1,1)],["<b>Punch</b> · combos: each punch landed in a row aims better and scores more (<i>COMBO xN</i>); a miss that gets countered breaks the combo","<b>Kick</b> · big points, drains stamina, head kicks can knock out, but can be checked","<b>Knee</b> · the best weapon in the clinch, drains the opponent's stamina hard; a crit to the body leaves her <i>gasping</i>","<b>Elbow</b> · crits the most and hardest, cuts that can make the doctor stop the fight, but short range","<b>Counter</b> · strikes back when the opponent misses. The higher the counter stat, the more often it's a critical (<i>Critical!</i>). Counters come back with her best weapon, and a critical counter can drop the opponent"])+
  gh("How fights are won")+
  gp("Knockout, or TKO (down too many times, or the doctor stops it). If it goes the distance, it's decided on points")+
  gp("A fight plan and a fight style are two different things")+glink("style","Read about fight styles")},
 {id:"style",ic:"🥊",t:"Fight styles · who beats whom",h:()=>
  gp("Every fighter has one <b>fight style</b> out of 5. Each style <b>beats 2 and loses to 2</b>")+
  styTableHTML()+
  gp(`<b>How to remember</b> · ${STY_ORDER.map(k=>FSTYLE[k]).join(" → ")} → ${FSTYLE.power}`)+gp("Each style beats the next two to the right")+
  gh("Why the edge matters")+
  gp("The side with the edge aims and dodges a little better, and <b>it plays out in the ring</b>: during the fight a <i>Style mismatch!</i> line says what's happening")+
  gl(["<b>Counter</b> beats Power/Footwork · every miss by the opponent is more likely to be countered","<b>Pressure</b> beats Counter · pins her on the ropes so she can barely counter, and every blow lands harder","<b>Inside</b> beats Counter/Power · clinches more easily, countering is hard in the clinch, and heavy punches can't swing at full power","<b>Footwork</b> beats Inside/Pressure · teeps keep range: the opponent struggles to clinch, elbows and knees outside the clinch fall short, and chasing burns her stamina","<b>Power</b> beats Pressure/Footwork · whoever walks in gets hit harder, and one punch can knock her out"])+
  gp("If skill is about even, the side with the edge wins roughly 6–8 fights in 10.")+
  gh("How to see the opponent's style")+
  gp("<b>Scout</b> the opponent first, then the fight info shows <i class=\"stye up\">Edge</i> <i class=\"stye dn\">Outmatched</i> or <i class=\"stye eq\">Even</i> If you're outmatched, the game tells you who in the camp has the edge on this opponent")+
  gh("Can a style change?")+
  gp("Yes. Every main fighter can be built into <b>all 5 styles</b>. Pick one with the <b>Style</b> button on the Skills page, then put enough points in that line.")+
  gp("Each of them has one style that is her <b>true self</b>. In that style her hidden power is stronger, and she shows something only she can do in a fight")+
  gl([...styHeroLinesA(),"Other fighters take the style of their best weapon"])+
  `<details class="gmore"><summary>${"See why each style loses"}</summary><div class="stywhy">${STY_ORDER.map(k=>{const W=STY_WHY[k];return `<div class="px"><b>${FSTYLE[k]}</b>${Object.keys(W.w).map(o=>`<small class="w">${"Beats"} ${FSTYLE[o]} · ${W.w[o]}</small>`).join("")}${Object.keys(W.l).map(o=>`<small class="l">${"Loses to"} ${FSTYLE[o]} · ${W.l[o]}</small>`).join("")}</div>`;}).join("")}</div></details>`+
  gh("Don't mix it up with")+
  gl(["<b>Fighting type</b> under the name (puncher, kicker, etc.) · only tells her best weapon","<b>Counter-training</b> · trains against the opponent's main weapon, works together with styles","<b>Fight plan</b> · picked before a fight, doesn't change her style"])},
 {id:"skill",ic:"📜",t:"Skills and schools",h:()=>
  gl(["Level up to get <b>skill points</b> (main fighters get 3 per level)","Each main fighter has a skill tree with <b>3 lines</b> from her old muay school","Some moves need the move before them, or certain stats first"])+
  gh("Active and passive skills")+
  gl(["<b>Active skills</b> · take <b>3</b> into the ring and use them between rounds","<b>Passive skills</b> · always work, no button"])+
  gh("Hidden power")+
  gl(["Main fighters have 2 hidden powers and can switch them on the skill page","Levels 1–10, 5 points each · Lv.3 is full strength, each level after adds a little more"])+
  gl(["Regional champions who join the camp have two hidden powers of their own too, each with an upside and a downside."])+
  gh("Others")+
  gl(["<b>Alicia</b> has a concert with her band every 4–6 weeks, announced 2 weeks ahead. That week she can't take a fight and trains less, but the camp gets a share.","The line with the most points sets her <b>fight style</b>","<b>Skill reset</b> · the first is free, then ฿10,000 / ฿20,000 / ฿30,000","<b>Signature move</b> · unlocks at ♥ Lv.7 bond"])+glink("style","Read about fight styles")},
 {id:"career",ic:"🏆",t:"The fighter's road",h:()=>
  gh("Standings")+
  gl(["Fighters are split into <b>Division A and Division B</b>, each with its own table","A win is 3 points (2 against someone much weaker) · beating someone stronger gives +1 · a draw is 1","Temple fair, special and off-the-books fights pay money and EXP but don't count for points"])+
  gh("Fighter rank")+
  gp(`${TIERS.map(t=>`${t.ic} ${t.n}`).join(" → ")}`)+gp("Goes up and down with results. Beating stronger fighters climbs fastest")+
  gh("Hot-form titles")+
  gp("Win <b>5 fights in a row</b> for a personal title that makes her a bit stronger. A loss or draw takes it away")+
  gtip("Take fights against stronger opponents sometimes for more points, fame and EXP")},
 {id:"camp",ic:"🏠",t:"Camp and money",h:()=>
  gh("Money")+
  gl(["Class fees from students. The more famous the camp, the more students come","Fight purses, plus a bonus for winning","Some camp activities, and sponsors"])+
  gh("Money out")+
  gl(["Wages for fighters and coaches every week","Camp upkeep, which grows the more you build","Scouting, pet food"])+
  gh("Fame")+
  gp("Comes from wins, big fights and promotion. High fame brings more students and better fight offers")+
  gl(["<b>Camp steps</b> · 0 small sub-district camp · 20 famous across the district · 40 famous across the province · 60 province's outstanding camp · 80 famous across the North · 110 famous in all four regions · 140 among the nation's best","From step 60 up, fame only goes on once the story gets there","Each step gives something real, like higher fight purses and a regular sponsor · tap the fame number at the top to see","Without steady wins fame slowly drifts down, but from step 60 up it never falls below a step you have reached"])+
  gh("Grandpa Chai's debt")+
  gl(["฿5,000 is taken every 4 weeks automatically, <b>no interest</b> — it pays itself off around year 2","You can clear it in one go (Camp Management) for +2 fame and a special scene, but it does not save money","Money is tight in year one — spend on training and upgrades first, then clear the debt when there's cash to spare"])+
  gh("Building the camp")+
  gpl([gim("camp/fu_gym_1"),gim("camp/fu_recovery_1"),gim("camp/fu_classroom_1"),gim("camp/fu_video_1")],["<b>Training gear</b> · training pays off more","<b>Recovery room, kitchen</b> · faster recovery, fewer injuries","<b>Class yard, promotion signs</b> · more students","<b>Tape analysis room</b> · scouting at half price","Some open only after a certain week or fame"])+
  gh("Little things around camp")+
  gl(["Some weeks a small camp-happening card pops up (a leaking roof, fruit from a neighbour…). Some let you choose between two options.","New games open camp features one by one over the first weeks. Kru Daeng teaches each one, and new buttons get a <i>New</i> tag."])+
  gtip("Build what brings students first so money comes in every week, then build what helps training")},
 {id:"heart",ic:"💖",t:"Relationships",h:()=>
  gl(["<b>Bond ♥</b> · grows from outings, talking, gifts, and leveling up her cards","More bond unlocks special scenes. At ♥ Lv.7 she unlocks her <b>signature move</b> and enters blood-boil mode more easily","<b>Trust</b> · higher makes corner orders work better. At 60, a loss hurts her morale less","Trust grows from merit-making, wai khru, not overtraining, and a camp with no debt","<b>Morale</b> · higher means she lands more. Goes up with wins, down with losses"])+
  gtip("Some things open by themselves once you're close enough. Spend time with everyone")+glink("friend","Read about friendship")+glink("love","Read about love")},
 /* v1.91.475 (Man): the friendship route is a route of its own, decided by the player's answers — not a switch */
 {id:"friend",ic:"🤝",t:"Friendship · True friends",h:()=>
  gp("A relationship doesn't have to end in romance. What it becomes depends on your answers.")+
  gh("Your answers matter")+
  gl(["Key scenes give you answers to pick: some flirt with her, some are warm and friendly","She remembers every answer. Whichever way you answer most, the relationship slowly heads that way","Choose for each girl: be lovers with one and true friends with another"])+
  gh("Crossroads (closeness 75 + trust 40)")+
  gl(["If the relationship leans towards friendship, she asks for <b>the promise to walk this road together</b> instead of confessing","If it leans towards love, she confesses, and you can answer <b>You matter to me, as my truest friend</b>","In the promise scene, you can still tell her you feel more than friendship"])+
  gh("As true friends")+
  gl(["Has her own closeness ladder, from <b>Kindred friend</b> to <b>Partners in the ring</b>","Trust +5 and morale +10 when you make the promise. Hearts and signature moves still unlock as usual.","<b>Corner Partner</b> · When a sworn friend fights: between-round recovery +3 and +25% EXP from a loss (the romance route gets accuracy instead)","<b>Sirichai Family</b> · With 3 sworn friends at camp, every camp fighter loses 15% less morale after a defeat","She won't confess again. If you change your mind, you can tell her yourself from the Characters tab."])+
  gtip("There's no wrong path. Answer the way you feel.")+glink("love","Read about love")},
 {id:"love",ic:"💌",t:"Love · one love, two-timing, harem",h:()=>
  gp("This chapter only covers the rules and what follows. The stories down each path are yours to discover")+
  gh("Getting together")+
  gl(["When you're close enough and she trusts you enough, she'll confess on her own","Say yes to be together, turn her down and stay close friends, or promise to be true friends"])+
  gh("3 paths you can take")+
  gl(["<b>One love</b> · date just one. You get the deepest story with her, and she fights with better morale","<b>Two-timing</b> · dating several at once. Winning someone new gets harder, there's drama between them, and you don't get the morale bonus of having one lover","<b>Harem</b> · everyone has to accept each other first before they can be together as a team. It takes a long time. You get stories as a whole team, but some one-on-one stories won't happen"])+
  gh("Break up")+
  gp("You can break up through chat. She'll be hurt and leave the camp for a while, and can't train meanwhile. If you're still close later, you might get back together")+
  gtip("One love goes deep, a harem goes wide. Keep two-timing without ever becoming a team, and you get neither")},
 {id:"merit",ic:"🪷",t:"Camp merit and Nang Tani",on:()=>typeof G!=="undefined"&&!!(G&&G.gh&&G.gh.on),h:()=>
  gl(["<b>Camp merit</b> 0–100, shown at the top of the camp-activity list","Under 50, merit drops by 1 a week · at 50 or more it holds","Under 25, Nang Tani haunts more often and fights harder"])+
  gh("Making merit (camp activities)")+
  gl(["<b>Morning alms</b> ฿300 · +6, every week","<b>Wai khru</b> +10 (needs the Por Gae shrine)","<b>Feed the monks at camp</b> ฿8,000 · +16 · <b>Pha pa offering</b> ฿4,000 · +12 (6 weeks apart)","<b>Kathin</b> after Lent +30 · <b>novice ordination</b> in April +24 (once a year)"])+
  gh("Haunted dreams")+
  gl(["One fighter boxes the ghost in a dream; losing means a week in bed with a fever","Hire a <b>mor phi</b> ฿6,000: the ghost goes quiet for a while if the rite works (no guarantee)"])+
  gh("Nang Tani's shrine")+
  gl(["In year two, after Buddhist Lent ends, Luang Pho comes by if camp merit has reached 50","Kru Daeng finds a spot → order teak from Phrae ฿15,000 → Nang Tani's test in a dream (2 right answers) → build the shrine ฿60,000","Once it stands: no more haunting, fighters shake off fatigue faster every week · lottery hints · <b>make an offering</b> ฿300, merit +4","If camp merit stays under 25 for 3 weeks, Nang Tani sulks and starts haunting again"])+
  gtip("Give morning alms any week you have a free slot and merit climbs slowly on its own")},
 {id:"card",ic:"🃏",t:"Guard",h:()=>
  gl(["Cards come from the story, bond, and the <b>gacha</b>","Card rarity N · R · SR · SSR (SSR is the rarest)","Finish a card's story to unlock its art · SSR cards hide a secret art too"])+
  gh("Gacha")+
  gl(["Each pull costs <b>30 ✦</b> (stardust)","Odds: SSR 3% · SR 22% · R 25%","30 pulls without an SSR guarantees an SSR you don't have yet"])+
  gh("Duplicate cards")+
  gl(["<b>Level up the card</b> · up to Lv.3 for more story, and a little more bond with the card's owner","<b>Break down into ✦</b> · N 5 ✦ · R 10 ✦ · SR 25 ✦ · SSR 60 ✦"])+
  gtip("Some camp activities give ✦ too. Save them up and keep pulling")},
 {id:"scard",ic:"🎴",t:"Support cards",on:()=>typeof scOn==="function"&&scOn(),h:()=>
  gl(["Give each fighter up to 5 cards in the <b>Cards</b> tab on her page","Slots open with the fighter's level and money · equipping costs a fee, removing is free","Her own cards are ×1.5 stronger"])+
  gh("What you get")+
  gl(["<b>Training</b> · stats in the card's theme grow faster. Several cards stack (up to +20%)","<b>Fight effects</b> · crit, dodge, counter, grit, stamina recovery or corner orders · the same kind doesn't stack, only the strongest card works"])+
  gtip("Put her own cards in for training, then add fight effects she doesn't have yet. The <b>Coach picks</b> button picks this way")},
 {id:"region",ic:"🏆",t:"Four Regions",on:()=>typeof REGION_LIVE!=="undefined"&&REGION_LIVE,h:()=>
  gp("A while after you finish Arcs 1–3, a letter invites you to drive out and fight all over the country")+
  grow([[gpi("p_medal"),"1. Collect 4 provincial belts","Travel and beat each province's champion"],[gpi("v_glove"),"2. Fight for the regional title","With 4 belts: 3 bouts, win 2 for the cup"],[gpi("qz_crown"),"3. Win all 4 cups and rule the four regions","Start with any region"]])+
  gtip("Lose one and you can come back for it. The tournament runs three years, so no rush")},
 {id:"side",ic:"⚔",t:"Special arenas",on:()=>typeof upgOn==="function"&&upgOn(),h:()=>
  gp("Fights outside the calendar; they cost no week. Each opens when your camp is ready, and the coach shows you how")+
  grow([[gpi("sp_mark"),"Shadow Battle","Challenge the shadows of other players' camps, 5 times a day. Wins earn battle marks to trade"],[gfr("krahang_sheet",4,6,0,1),"Tag-team Boss Raid","Four of yours against one boss. Bring it down within 12 rounds. 3 tries a week"],[gpi("star"),"Masters League","Weeks 26–29 every year from year 2. 12 stages; trade stars for chests"]])},
 {id:"share",ic:"💌",t:"Friends, codes and showing off",h:()=>
  grow([[typeof invEnvPic==="function"?invEnvPic(1):"","Invite","Three envelopes, one code each. When a friend starts playing, you both get an outfit with an effect"],[gpi("sp_ticket"),"Enter a code","Settings ▸ Codes & events. Takes a friend's code or one from Discord"],[gpi("cam"),"Show off your camp","Turn your camp into a card to keep or send to a friend"]])+
  (typeof G!=="undefined"&&G&&!G.casual&&!G.trial&&!G.demo?`<button class="btn primary ginv" data-act="invopen" data-v="guide">${"Open the envelopes ▸"}</button>`:"")},
 {id:"gloss",ic:"📘",t:"Glossary",h:()=>`<dl class="gdl">${GLOSS.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`}
];
const guideCh=id=>GUIDE.find(c=>c.id===id&&(!c.on||c.on()));
/* v1.91.520 (Man: "open the guide with an overview: what the goal is, what the player should do — use visuals"): one picture, the year's road, the week's four steps, three things to watch */
function guideOverHTML(){if(typeof G!=="undefined"&&G&&G.casual)return "";
  const road=[[20,"Reach the top 4","subdistrict"],[40,"Reach the top 4","district"],[44,"Win the semifinal","Province"],[49,"Final","Province"]];
  const step=[["train","Train","Get stronger"],["fights","Fights","Earn money and fame"],["people","People","Hang out"],["home","End week","Then start again"]];
  return `<section class="gov"><div class="gov-pic" style="background-image:linear-gradient(180deg,rgba(18,13,31,0) 30%,rgba(18,13,31,.92)),url(${ASSET}bg_camp_day.webp)"><div class="gov-f">${["kati","mali","rin","ploy","fah"].map(id=>`<img src="${faceSrc(id,"happy")}" alt="">`).join("")}</div><b>Make Grandpa's old Muay Thai camp famous again</b><small>Together with girls who each have a dream of their own</small></div>
   <h3>The goal in one year</h3><ol class="gov-road">${road.map(([w,a,b],i)=>`<li class="${i===3?"last":""}"><i>${i===3?PIX_CUP:w}</i><b>${a}</b><small>${b}</small><em>Week ${w}</em></li>`).join("")}</ol>
   <h3>What to do each week</h3><ol class="gov-week">${step.map(([k,t,d],i)=>`<li>${icon(k,1)}<b>${t}</b><small>${d}</small></li>`).join("")}</ol>
   <ul class="gov-tip"><li>Tired fighters get hurt easily, so let them rest</li><li>Keep enough cash for wages every week</li><li>Losing is not the end. Try again next year</li></ul></section>`;}
const PIX_CUP=pxIcon(["yyyyyyyy","y.yyyy.y","y.yyyy.y",".yyyyyy.","..yyyy..","...yy...","...yy...","..yyyy.."],{y:"#ffd34a"});
/* the covers: a place from the game and who is in it. p = portraits [file, left %, width %], s = sprites [sheet, row, left %, flipped, column], c = cards, i = one picture (focus y %) */
const G_COVER={week:{b:"bg_camp_day",s:[["mali",2,4],["kati",1,34],["rin",2,64]]},career:{i:"cg_champ_kati",y:16},train:{b:"gym3",s:[["kati",3,26,0,2]],bag:1},fight:{b:"bg_local",s:[["kati",3,14,0,2],["ploy",1,52,1]]},
  style:{b:"bg_ring_suphan",s:[["fah",1,12],["rin",4,54,1,2]]},skill:{b:"bg_final",f:["kati_special",2,1]},scard:{b:"gym5",c:["sr_g_kati_sr"],s:[["kati",3,48,0,2]]},camp:{b:"bg_camp",s:[["coach_daeng",0,36]]},
  merit:{b:"bg_temple",p:[["npc_luangpho",50,64]]},heart:{b:"bg_cafe",p:[["rin_casual",50,72]]},friend:{b:"bg_river_bike",p:[["mali_casual",30,66],["fah_casual",70,66]]},love:{b:"bg_river_night",p:[["kati_casual_flustered",50,72]]},
  card:{b:"bg_dream",c:["ssr_g_mali","ssr_g_kati","ssr_g_fah"]},region:{i:"rg_four",y:30},side:{b:"bg_final",s:[["kati",3,10,0,2],["krahang",1,52,1]]},share:{b:"bg_camp_night",e:1},gloss:{b:"bg_lecture_hall",p:[["coach",50,66]]}};
function guCover(id){const C=G_COVER[id];if(!C)return "";const U=f=>`url(${ASSET}${f}.webp)`;if(C.i)return `<span class="gcv" style="background-image:${U(C.i)};background-position:50% ${C.y}%"></span>`;
  return `<span class="gcv" style="background-image:${U(C.b)}">${(C.p||[]).map(([f,x,w])=>`<img src="${ASSET}${f==="coach"?"coach.png":f+".webp"}" alt="" loading="lazy" style="width:${w}%;left:${x-w*((STANDFIT[f]||[])[2]||.5)}%">`).join("")}${C.bag?`<img class="bag" src="${ASSET}train/bag_red.webp" alt="" loading="lazy">`:""}${(C.c||[]).map((f,i,L)=>`<i class="gcard" style="background-image:${U(f)};--i:${i-(L.length-1)/2}"></i>`).join("")}${
    (C.s||[]).map(([f,r,x,fl,c])=>`<i class="gspr${fl?" fl":""}${c!=null?"":" go"}" style="left:${x}%;background-image:${U(f+"_sheet")};--c:${c||0};--r:${r}"></i>`).join("")}${C.f?`<i class="gspr" style="left:33%;background-size:400% 200%;background-image:${U(C.f[0])};background-position:${C.f[1]/3*100}% ${C.f[2]*100}%"></i>`:""}${C.e&&typeof invEnvPic==="function"?`<span class="gcve">${[0,1,2].map(invEnvPic).join("")}</span>`:""}</span>`;}
const G_GROUP=[["The beginning",["week","career"]],["Training & fighting",["train","fight","style","skill","scard"]],["Camp",["camp","merit"]],["The girls & cards",["heart","friend","love","card"]],["Going further",["region","side","share","gloss"]]];
const guList=()=>G_GROUP.flatMap(g=>g[1]).filter(guideCh);
function guideHTML(ch){const C=ch&&guideCh(ch),back=UI.modal&&UI.modal.prev,end=`<button class="btn primary" data-act="guideclose">${back?"Back":"Close"}</button>`;
  if(!C)return `<h2 class="gtitle">${BOOK_PX} Game guide</h2>${guideOverHTML()}${G_GROUP.map(([t,L])=>{const K=L.map(guideCh).filter(Boolean);return K.length?`<h3 class="gsub">${t}</h3><div class="gwall">${K.map(c=>`<button data-act="guide" data-v="${c.id}">${guCover(c.id)}<b>${c.t}</b></button>`).join("")}</div>`:"";}).join("")}<div class="mfoot">${end}</div>`;
  const L=guList(),i=L.indexOf(C.id),nav=(d,l)=>`<button class="btn" data-act="guide" ${L[i+d]?`data-v="${L[i+d]}"`:"disabled"} aria-label="${l}">${d<0?"‹":"›"}</button>`;
  return `<div class="gutop">${guCover(C.id)}<h2>${C.t}</h2></div><div class="gbody">${typeof GUIDE_ART!=="undefined"&&GUIDE_ART[C.id]?GUIDE_ART[C.id]():""}${C.h().split(/(?=<h3>)/).map(x=>`<section class="gsec">${x}</section>`).join("")}</div><div class="mfoot gfoot">${nav(-1,"Previous topic")}<button class="btn ghost" data-act="guide">Contents</button>${nav(1,"Next topic")}${end}</div>`;}
/* the style line under the fight sheet: both styles, the edge, and who in the camp has the edge when ours doesn't */
function styMatchHTML(me,op){if(!me||!op)return "";const q=`<button class="gq" data-act="guide" data-v="style" aria-label="What are fight styles?">?</button>`;
  /* v1.91.517: her style is public (it was already named beside her face while this line said ???); the tape shows the numbers, the weapon, the weak point and the plan */
  const a=fightStyle(me),b=fightStyle(op),e=styleEdge(a,b);
  const alt=e>0?[]:roster(G).filter(f=>f.id!==me.id&&styleEdge(fightStyle(f),b)>0).map(f=>esc(f.name));
  return `<p class="stym">Style <b>${FSTYLE[a]}</b> vs <b>${FSTYLE[b]}</b> ${styChip(a,b)} ${q}${alt.length?`<small class="meta">In the camp with the edge over ${esc(op.name)}: ${alt.join(" · ")}</small>`:""}</p>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  guide:d=>{const m=UI.modal,prev=m&&m.type==="guide"?m.prev:m;UI.modal={type:"guide",ch:(d&&d.v)||null,prev};render();const b=document.querySelector(".modal .gbody,.modal .gwall");if(b&&b.closest(".modal"))b.closest(".modal").scrollTop=0;},
  guideclose:()=>{const m=UI.modal;UI.modal=(m&&m.prev)||null;render();}});

/* v1.91.465 (Man: "a simple drawn picture for each guide chapter, so people can see it") — plain SVG, drawn in code */
const GA_C={bg:"#1d1530",ln:"#4a3d6b",tx:"#f3ead8",dim:"#a996bb",g:"#f2b233",r:"#e8432e",b:"#5fb0ff",gr:"#5fd68a",p:"#c38bff",o:"#ff8a3d"};
const gaT=(x,y,t,c,sz,a)=>`<text x="${x}" y="${y}" fill="${c||GA_C.tx}" font-size="${sz||11}" text-anchor="${a||"middle"}" font-family="MTM Num,Pixelify Sans,IBM Plex Sans Thai,sans-serif" font-weight="700" style="paint-order:stroke" stroke="#0c0816" stroke-width="3">${t}</text>`;
/* v1.91.466 (Man: "make it look pixel"): every shape snaps to a 4px grid with hard edges — circles become stepped pixel discs,
   lines become runs of square pixels, rounded corners go square, the frame is a chunky double pixel border */
const GA_PX=4,gaSn=v=>Math.round(v/GA_PX)*GA_PX;
function gaDisc(cx,cy,r,fill,stroke){let o="";const R=Math.max(GA_PX,gaSn(r));for(let y=-R;y<R;y+=GA_PX){const w=gaSn(Math.sqrt(Math.max(0,R*R-(y+GA_PX/2)**2)));if(w>0)o+=`<rect x="${gaSn(cx)-w}" y="${gaSn(cy)+y}" width="${w*2}" height="${GA_PX}" fill="${fill==="none"?"transparent":fill}"/>`;}
  if(stroke&&stroke!=="none"){for(let y=-R;y<R;y+=GA_PX){const w=gaSn(Math.sqrt(Math.max(0,R*R-(y+GA_PX/2)**2)));if(w>0){o+=`<rect x="${gaSn(cx)-w}" y="${gaSn(cy)+y}" width="${GA_PX}" height="${GA_PX}" fill="${stroke}"/><rect x="${gaSn(cx)+w-GA_PX}" y="${gaSn(cy)+y}" width="${GA_PX}" height="${GA_PX}" fill="${stroke}"/>`;}}
    o+=`<rect x="${gaSn(cx)-GA_PX*2}" y="${gaSn(cy)-R}" width="${GA_PX*4}" height="${GA_PX}" fill="${stroke}"/><rect x="${gaSn(cx)-GA_PX*2}" y="${gaSn(cy)+R-GA_PX}" width="${GA_PX*4}" height="${GA_PX}" fill="${stroke}"/>`;}return o;}
function gaLine(x1,y1,x2,y2,c,w){const sz=(w||2)>=3?GA_PX:GA_PX/2,n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/sz));let o="";for(let i=0;i<=n;i++){const x=Math.round((x1+(x2-x1)*i/n)/sz)*sz,y=Math.round((y1+(y2-y1)*i/n)/sz)*sz;o+=`<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${c}"/>`;}return o;}
const gaPix=svg=>svg.replace(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)" fill="([^"]*)"(?: stroke="([^"]*)")?[^>]*\/>/g,(m,x,y,r,f,st)=>gaDisc(+x,+y,+r,f,st))
  .replace(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)" stroke="([^"]*)" stroke-width="([\d.]+)"\/>/g,(m,a,b,c,d,col,w)=>gaLine(+a,+b,+c,+d,col,+w))
  .replace(/ rx="[\d.]+"/g,"");
const gaWrap=(inner,h)=>`<svg class="gart" viewBox="0 0 320 ${h||120}" role="img" aria-hidden="true" shape-rendering="crispEdges" style="width:100%;max-width:480px;display:block;margin:6px auto 12px;background:${GA_C.bg};box-shadow:0 0 0 4px #0c0816,0 0 0 8px ${GA_C.ln},0 0 0 12px #0c0816;image-rendering:pixelated">${gaPix(inner)}<rect x="0" y="0" width="320" height="4" fill="${GA_C.ln}"/><rect x="0" y="${(h||120)-4}" width="320" height="4" fill="#0c0816"/></svg>`;
const gaArrow=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),h=6;return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"/><path d="M${x2} ${y2} L${x2-h*Math.cos(a-.5)} ${y2-h*Math.sin(a-.5)} L${x2-h*Math.cos(a+.5)} ${y2-h*Math.sin(a+.5)}Z" fill="${c}"/>`;};
const gaFig=(x,y,c,face)=>`<circle cx="${x}" cy="${y-30}" r="7" fill="${c}"/><line x1="${x}" y1="${y-23}" x2="${x}" y2="${y-6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-6}" x2="${x-6}" y2="${y+6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-6}" x2="${x+6}" y2="${y+6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-18}" x2="${x+12*face}" y2="${y-22}" stroke="${c}" stroke-width="4"/><circle cx="${x+14*face}" cy="${y-22}" r="4" fill="${c}"/>`;
const GUIDE_ART={
 week:()=>{const s=["Train","Fights","Activity","People","End week"];return gaWrap(s.map((t,i)=>{const x=34+i*63;return `${i<4?gaArrow(x+16,50,x+45,50,GA_C.dim):""}<circle cx="${x}" cy="50" r="16" fill="${i===4?GA_C.r:GA_C.ln}" stroke="${GA_C.g}" stroke-width="2"/>${gaT(x,55,i+1,GA_C.g,13)}${gaT(x,88,t,GA_C.tx,10)}`;}).join("")+gaT(160,110,"Repeat every week · 52 weeks a year",GA_C.dim,10));},
 train:()=>gaWrap(`${gaT(20,22,"Stats",GA_C.dim,10,"start")}${[8,12,15,17,18.2,18.9].map((v,i)=>`<rect x="${20+i*22}" y="${100-v*3.6}" width="16" height="${v*3.6}" fill="${GA_C.gr}"/>`).join("")}${gaT(85,114,"Slower near 20",GA_C.tx,9)}
  ${gaT(190,22,"Fatigue",GA_C.dim,10,"start")}<rect x="190" y="38" width="110" height="14" fill="${GA_C.ln}"/><rect x="190" y="38" width="62" height="14" fill="${GA_C.o}"/><line x1="267" y1="32" x2="267" y2="58" stroke="${GA_C.r}" stroke-width="2"/>${gaT(267,72,"70 = injury risk",GA_C.r,9)}${gaT(245,100,"Hard training = big gains, big fatigue",GA_C.tx,9)}`),
 style:()=>{const K=STY_ORDER,cx=160,cy=80,R=44,P=K.map((k,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return [cx+R*Math.cos(a),cy+R*Math.sin(a),a];});
  let s="";K.forEach((k,i)=>{for(const d of [1,2]){const [x1,y1]=P[i],[x2,y2]=P[(i+d)%5],L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L;s+=gaArrow(x1+ux*16,y1+uy*16,x2-ux*17,y2-uy*17,d===1?GA_C.g:"#9a7a30");}});
  return gaWrap(s+K.map((k,i)=>{const [x,y,a]=P[i],lx=cx+(R+30)*Math.cos(a),ly=cy+(R+26)*Math.sin(a)+4;return `<circle cx="${x}" cy="${y}" r="13" fill="${GA_C.ln}" stroke="${GA_C.tx}" stroke-width="1.5"/>${gaT(lx,ly,FSTYLE[k],GA_C.tx,10)}`;}).join("")+gaT(8,152,"Arrow = beats",GA_C.g,9,"start"),160);},
 skill:()=>gaWrap(`<line x1="160" y1="105" x2="160" y2="70" stroke="${GA_C.dim}" stroke-width="3"/>${[[70,GA_C.r,"Line 1"],[160,GA_C.g,"Line 2"],[250,GA_C.b,"Line 3"]].map(([x,c,t])=>`<line x1="160" y1="70" x2="${x}" y2="40" stroke="${c}" stroke-width="3"/>${[0,1,2].map(j=>`<circle cx="${x+(j-1)*18}" cy="${30-j%2*6}" r="6" fill="${c}"/>`).join("")}${gaT(x,58,t,c,10)}`).join("")}${gaT(160,110,"Level up → skill points → moves in a line",GA_C.tx,9)}`),
 career:()=>{const st=["subdistrict","district","Province","Four Regions"];return gaWrap(st.map((t,i)=>`<rect x="${20+i*72}" y="${92-i*20}" width="72" height="${20+i*20}" fill="${[GA_C.ln,"#5a4a80","#7a5aa0",GA_C.g][i]}"/>${gaT(56+i*72,86-i*20,t,i===3?GA_C.g:GA_C.tx,11)}`).join(""),120);},
 camp:()=>gaWrap(`<rect x="125" y="40" width="70" height="50" fill="${GA_C.ln}" stroke="${GA_C.g}"/><path d="M118 42 L160 16 L202 42Z" fill="${GA_C.r}"/>${gaT(160,72,"Camp",GA_C.tx,12)}
  ${gaArrow(20,45,115,55,GA_C.gr)}${gaT(60,36,"Lessons · fights",GA_C.gr,9)}${gaArrow(205,55,300,45,GA_C.r)}${gaT(260,36,"Wages · upkeep",GA_C.r,9)}${gaT(160,112,"More money in than out = the camp grows",GA_C.tx,9)}`),
 heart:()=>gaWrap([1,2,3,4,5].map(i=>{const x=30+i*44;return `<path d="M${x} ${58} c-10 -12 -22 0 -11 12 l11 11 l11 -11 c11 -12 -1 -24 -11 -12z" fill="${i<=3?GA_C.r:GA_C.ln}" stroke="${GA_C.r}"/>`;}).join("")+gaT(160,104,"Talk, date, give gifts → closeness → new scenes",GA_C.tx,10)),
 love:()=>gaWrap([[60,"One love",GA_C.r],[160,"Two at once",GA_C.p],[260,"Harem",GA_C.g]].map(([x,t,c])=>`<circle cx="${x}" cy="48" r="20" fill="none" stroke="${c}" stroke-width="3"/>${gaT(x,53,"♥",c,16)}${gaT(x,92,t,GA_C.tx,11)}`).join("")),
 merit:()=>gaWrap(`<path d="M130 78 Q160 100 190 78Z" fill="${GA_C.g}"/>${[0,1,2,3,4].map(i=>`<path d="M160 74 Q${140+i*10} ${40-Math.abs(i-2)*6} 160 ${30+Math.abs(i-2)*4}" fill="none" stroke="#ff9ec7" stroke-width="3"/>`).join("")}${gaT(160,112,"Make merit → camp merit builds",GA_C.tx,10)}`),
 card:()=>gaWrap([["R",GA_C.dim,-12],["SR",GA_C.b,0],["SSR",GA_C.g,12]].map(([t,c,a],i)=>`<g transform="rotate(${a} ${110+i*50} 70)"><rect x="${88+i*50}" y="28" width="44" height="64" rx="4" fill="${GA_C.ln}" stroke="${c}" stroke-width="3"/>${gaT(110+i*50,66,t,c,12)}</g>`).join("")),
 scard:()=>gaWrap(`<rect x="60" y="28" width="44" height="64" rx="4" fill="${GA_C.ln}" stroke="${GA_C.g}" stroke-width="3"/>${gaArrow(115,60,180,60,GA_C.gr)}${gaT(240,52,"Training pays off",GA_C.tx,11)}${gaT(240,70,"more",GA_C.gr,12)}`),
 gloss:()=>gaWrap(`<rect x="110" y="22" width="100" height="76" fill="${GA_C.ln}" stroke="${GA_C.g}"/><line x1="160" y1="22" x2="160" y2="98" stroke="${GA_C.g}"/>${[0,1,2,3].map(i=>`<line x1="120" y1="${38+i*14}" x2="150" y2="${38+i*14}" stroke="${GA_C.dim}" stroke-width="2"/><line x1="170" y1="${38+i*14}" x2="200" y2="${38+i*14}" stroke="${GA_C.dim}" stroke-width="2"/>`).join("")}`)};
