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
