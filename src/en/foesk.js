/* v1.91.616 (Man, 30 Dec: "their moves shouldn't be the helmet gang's debt punch, all four epics need a style of their own"): every man and woman the camp meets in the four regions
   fights with moves of their own trade. One name for the small fry, a second (a guard) from the right hand up — the same count and strength as before.
   north: Jin Long's gamblers · isan: the temple fair, then Naka's scouts · south: the White Bear crew · central: the obsessed fans */
const FOE_SK={
 jl1:[["Lamp-Post Breaker Kick","kick"]],jl2:[["Table-Flip Knee","knee"],["Hand-Close Guard"]],jl3:[["All-In Punch","punch"],["Dealer's Poker Face"]],
 ep_n1:[["House-Takes-All Punch","punch"]],ep_n2:[["Black Leather Punch","punch"]],ep_n3:[["Settle-Up Knee","knee"],["Card up the Sleeve"]],ep_n4:[["Kiln Elbow","elbow"],["Rooster-Bowl Guard"]],
 ep_n5:[["Double-Pay Punch","punch"],["Hired Fighter's Guard"]],ep_n6:[["Dragon Clean Sweep","punch"],["Bet Again"]],
 wn1:[["Ferris Wheel Punch","punch"]],wn2:[["Moonshine Punch","punch"],["Sway, Never Fall"]],wn3:[["Spotted Tiger Pounce Knee","knee"],["Three-Time Tiger Hide"]],
 ep_i1:[["Sign-Here Punch","punch"]],ep_i2:[["Coach's Whistle Kick","kick"]],ep_i3:[["Coiling-Snake Knee","knee"],["Naga Scales"]],ep_i4:[["Binding-Contract Punch","punch"],["The Fine Print"]],
 ru1:[["Bar-Door Punch","punch"]],ru2:[["Bear-Hug Knee","knee"],["Bear-Fur Coat"]],ru3:[["White Bear Paw","punch"],["Winter Bear Hide"]],
 ep_s1:[["Siberian Wind Punch","punch"]],ep_s2:[["Wake-Wave Knee","knee"]],ep_s3:[["Blizzard Punch","punch"],["Below-Zero Blood"]],ep_s3b:[["Ice Hammer Punch","punch"],["Snow Wall"]],
 ep_s4:[["White Bear Wakes","punch"],["Double-Thick Fur"]],
 ss1:[["Lightstick Flurry","punch"]],ss2:[["Long-Lens Kick","kick"]],ss3:[["Front-Row Elbow","elbow"],["Fandom Wall"]],
 ep_c1:[["Clip-Edit Kick","kick"]],ep_c2:[["Lightstick Combo","punch"]],ep_c3:[["Fandom-Ban Elbow","elbow"],["Block Every Account"]],ep_c4:[["Alt-Account Elbow","elbow"],["Set to Private"]]};
if(typeof QK!=="undefined")for(const k in FOE_SK)if(QK[k])QK[k].sk=FOE_SK[k].map(([name,w],i)=>w?{id:`fs_${k}_${i}`,name,k:"atk",w}:{id:`fs_${k}_${i}`,name,k:"def"});
/* v1.91.616: the henchmen's own faces (Codex, 31 Dec 2026, brief 01_Source_Art/Henchmen_Art_Brief): one man per gang plus Naka's scout, a second picture for when he has lost. The bosses keep theirs. */
const FOE_PIC={jl1:"jl_man",jl2:"jl_man",ep_n1:"jl_man",ep_n2:"jl_man",ep_n3:"jl_man",ep_n4:"jl_man",ep_n5:"jl_man",wn1:"fair_man",wn2:"fair_man",ep_i3:"fair_man",ep_i1:"naka_scout",ep_i2:"naka_scout",ep_i4:"naka_scout",
 ru1:"wb_man",ru2:"wb_man",ep_s1:"wb_man",ep_s2:"wb_man",ep_s3:"wb_man",ep_s3b:"wb_man",ss1:"ss_fan",ss2:"ss_fan",ep_c1:"ss_fan",ep_c2:"ss_fan",ep_c3:"ss_fan"};
{const put=(nm,p)=>{if(!nm)return;NPC_IMG.unshift([{test:w=>w===nm},p]);if(typeof NPC_TR!=="undefined")NPC_TR[nm]=p;};
 for(const k in FOE_PIC)if(QK[k])put(QK[k].name,FOE_PIC[k]);
 put("Jin Long thug","jl_man");put("Naka crew","naka_scout");
 /* the bosses under their full names: only Thai players saw them speak */
 for(const [k,p] of [["jl3","hialong"],["ep_n6","hialong"],["wn3","suea"],["ru3","boris"],["ep_s4","boris"],["ss3","sasaeng_boss"],["ep_c4","sasaeng_boss"]])if(QK[k])put(QK[k].name,p);
 /* three of them fought with their boss's body, and his face came up in the skill picture */
 for(const k of ["ep_n5","ep_i3","ep_i4"])if(QK[k])QK[k].sprite=QK[k].sprite.replace(/2$/,"1");
 const cut={jl_man:"npc_jl_man",fair_man:"npc_fair_man",naka_scout:"npc_naka_scout_angry",wb_man:"npc_wb_man",ss_fan:"npc_ss_fan"},ck=cutPortKey;cutPortKey=f=>f&&FOE_PIC[f.kind]?cut[FOE_PIC[f.kind]]:f&&(f.kind==="ss3"||f.kind==="ep_c4")?"npc_sasaeng_boss":ck(f);
 Object.assign(STAND_SCALE,{npc_jl_man:[1.23,.0744,1536],npc_jl_man_lose:[1.23,.0691,1536],npc_fair_man:[1,-.0203,1536],npc_fair_man_lose:[1,-.0203,1536],npc_wb_man:[1.42,.1267,1536],npc_wb_man_lose:[1.36,.1097,1536],npc_ss_fan:[.96,-.044,1536],npc_ss_fan_lose:[.94,-.055,1536],npc_naka_scout:[1.09,.0166,1536],npc_naka_scout_angry:[1.09,.0066,1536]});
 const F=(n,x)=>{STANDFIT["npc_"+n]=[1.333,-.46,x];};F("jl_man",.518);F("jl_man_lose",.527);F("fair_man",.507);F("fair_man_lose",.472);F("wb_man",.499);F("wb_man_lose",.489);F("ss_fan",.527);F("ss_fan_lose",.549);F("naka_scout",.494);F("naka_scout_angry",.489);}
/* the man who has just been beaten stands there while the next one gets ready */
const foeLost=k=>{const p=FOE_PIC[k];return p?{show:[{id:"npc:"+(p==="naka_scout"?"naka_scout_angry":p+"_lose")}]}:{};};

/* v1.91.618 (Man, 31 Dec: "are the lines after a fight varied and right for each part?"): all 31 of them shouted the helmet gang's lines ("who pays for my helmet!"). Each gang now speaks of its own trade, the ones with a job of their own and the five bosses have lines nobody else says */
const FOE_BUB={
 jl:{win:["House takes all! Your camp's cleaned out!","Bet again, or go home empty-handed?","I told you not to sit at this table.","Easier than dealing cards."],lose:["I had a great hand! How did I lose?!","Hia Long's going to dock my pay…","My leather jacket's ripped! I'm still paying it off!","I went all in… and I've got nothing left."],draw:["A draw… The house hates that word."]},
 ep_n4:{win:["Factory's closed. Go home.","Any bowl that breaks, you're paying."],lose:["Night shift pay… is not worth this.","Fine, go in! Just don't step on the bowls."]},
 ep_n5:{win:["Double pay, double power.","Job's done. Send the money."],lose:["The pay won't even cover the doctor…","I should've charged triple for this one. Why did nobody warn me?"]},
 jl3:{win:["Ha! Get a pen ready. Tomorrow you sign the sale.","I'm the house at this table. You can't win.","My suit isn't even creased."],lose:["It's not over! I only lost one round!","This suit costs more than your whole camp! …Ow.","Who switched my cards?! I can't lose!"]},
 ep_n6:{win:["See? My luck is back.","I went easy last time. This time I took it all back."],lose:["Boss… I did everything I could, sir.","One more hand! Just one! …No?","Lost twice… The new suit didn't help at all."]},
 fair:{win:["I'm taking home the biggest teddy at the fair tonight!","Go back to popping balloons!","Boss Seua, are you watching?! I won!"],lose:["Ow… There's a Ferris wheel spinning in my head.","My mum bought me this tank top!","Boss Seua! This camp isn't just for show!","Back to the truck! Who's got the keys?!"],draw:["A draw? Then we settle it at the shooting stall."]},
 wn2:{win:["Won it on one glass… hic.","I saw two of you, so I punched both."],lose:["Hic… The floor's tilted, that's all.","My glass… Where's my glass?"]},
 wn3:{win:["Three-time champ, not three fights!","Women's boxing is just for show! …I'm exhausted."],lose:["Women's boxing is just for show… Who said that? Me?","Three-time champ… I'll sit this year out.","I'm sober now… and it hurts more than being drunk."]},
 naka:{win:["The Naka League doesn't play around, you know.","Interested in changing camps? I have the forms in my bag.","Noted in the report: this camp does not meet the standard."],lose:["…My forms have all blown away.","I have to report a loss… The chief is going to kill me.","I came looking for talent. I didn't expect this much of it.","Your camp… How were you not on our list?"],draw:["There's no box for a draw on this form."]},
 ep_i2:{win:["I hadn't even blown the whistle yet.","The kids at my camp train harder than this every day."],lose:["My whistle's broken…","I've always given the kids orders… I never had to fight myself."]},
 ep_i3:{win:["Once the snake coils, it doesn't let go.","Naka pays by the fight. Thanks for the work."],lose:["Even the naga scales couldn't stop that…","The contract never said I'd meet someone like this."]},
 ep_i4:{win:["Everyone has a price. So does your camp.","Next time, read all the fine print before you step in the ring."],lose:["…Which clause says I'm allowed to lose?","I was only following company orders… No photos, please.","Head office must never hear about this."]},
 wb:{win:["Bar's closed. Go home.","The bear is awake. You should run.","Boxing camps don't get through this door."],lose:["…The sea wind is stronger than I thought.","Boris doesn't pay losers…","Ten years on this door. Nobody ever got past.","Enough… I'll open the door."],draw:["…A draw. Go drink something warm."]},
 ep_s1:{win:["Pay on time and nobody gets hurt.","Written down: Sirichai camp, payment overdue."],lose:["…I can skip this month.","My ledger fell in the water…"]},
 ep_s2:{win:["Get on my boat and this is how seasick you get.","I stand on a speedboat all day. That won't knock me down."],lose:["…I'm land-sick. I didn't lose.","Who cut my engine…"]},
 ru2:{win:["The right-hand man is enough. No need for Boris.","One hug and you couldn't breathe."],lose:["…Did Boris see? Don't tell me he saw.","Boris's right hand… can't lift itself anymore."]},
 ep_s3:{win:["I'm back. So is the storm.","Last time I held back."],lose:["Lost again… This is colder than Siberia.","Tell Boris… I stayed on my feet a long time."]},
 ep_s3b:{win:["I'm new here. I'm not here to play.","I only just got this job. I'm not giving it back."],lose:["…First day on the job and I lost.","So that's why this job was open…"]},
 ru3:{win:["…Done. Go collect the money.","A bear doesn't chase. It waits.","Don't waste my time again."],lose:["…Nobody has ever put me down before.","Keep quiet. Nobody in the bar hears about this."]},
 ep_s4:{win:["The storm is mine. So is the pier.","…Hibernation is over."],lose:["…The wind has turned.","A white bear… should never have come to a warm sea.","…I'm not backing off. I just can't stand."]},
 ss:{win:["Alicia, did you see?! We can protect you!","Our lightsticks aren't toys.","Boxing camp, keep your hands off our bias!"],lose:["My lightstick snapped… It was the limited edition.","Delete that clip! Don't you dare post it!","If the other fandoms hear about this, we'll die of shame.","Even queueing overnight isn't this tiring…"],draw:["A draw? Shall we put it to a vote in the group chat?"]},
 ss2:{win:["Got the fall on camera too. Very sharp.","This lens can see all the way backstage."],lose:["My lens! I've got eighteen payments left!","Every shot's blurry… and so is my face."]},
 ep_c1:{win:["Wait till I edit it. I'll make it look even worse.","This clip's getting a million views."],lose:["Not using that take! Shoot it again!","Doesn't even need editing… I really lost."]},
 ep_c3:{win:["Blocked, and removed from the group.","Fandom rule number one: don't get in our way."],lose:["The group chat's gone silent… Not one person is comforting me.","I resign as vice president…"]},
 ss3:{win:["I used to box amateur. Forgot to mention it.","Three years I've followed her. I've never given way to anyone."],lose:["No… She's supposed to choose us.","Don't block me! Anything but that!","My glasses… Has anyone seen my glasses?"]},
 ep_c4:{win:["Ban this account and I'll have a new one.","It's all set to private. Nobody will find me."],lose:["Three years… and I never once asked her what she wanted.","No accounts left to open…"]}};
const FOE_GRP={jl:/^(jl|ep_n)/,fair:/^wn/,naka:/^ep_i/,wb:/^(ru|ep_s)/,ss:/^(ss|ep_c)/};
/* the last three lines of each champion are kept in the save, so a three-bout series never hears the same one twice; the foes only avoid the one just said */
{const _p=postBubble,last={},CH=["baibua","tabtim","alicia","chaba"],pick=(L,seed,used)=>{const free=L.map((_,i)=>i).filter(i=>!used.includes(i)),P=free.length?free:L.map((_,i)=>i);return P[Math.abs(seed|0)%P.length];};
 postBubble=function(op,res,seed,me){const say=t=>t.replace(/\{foe\}/g,me&&me.name?me.name:"");
  if(op&&op.grp==="gang"&&FOE_SK[op.kind]){const k=op.kind,g=Object.keys(FOE_GRP).find(x=>FOE_GRP[x].test(k)),L=(FOE_BUB[k]||{})[res]||(FOE_BUB[g]||{})[res];if(L){const id=(FOE_BUB[k]&&FOE_BUB[k][res]?k:g)+res,i=pick(L,seed,[last[id]]);last[id]=i;return say(L[i]);}}
  if(op&&CH.includes(op.id)&&op.camp!=="player"&&res!=="draw"&&typeof G!=="undefined"&&G&&G.region){const L=POST_BUBBLE[op.id][res],S=G.region.bub=G.region.bub||{},k=op.id+"_"+res,u=S[k]=S[k]||[],i=pick(L,seed,u.slice(-3));u.push(i);if(u.length>3)u.shift();return say(L[i]);}
  return _p.apply(this,arguments);};}
