/* v1.91.616 (Man, 30 Dec: "their moves shouldn't be the helmet gang's debt punch, all four epics need a style of their own"): every man and woman the camp meets in the four regions
   fights with moves of their own trade. One name for the small fry, a second (a guard) from the right hand up — the same count and strength as before.
   north: Jin Long's gamblers · isan: the temple fair, then Naka's scouts · south: the White Bear crew · central: the obsessed fans */
const FOE_SK={
 jl1:[["断灯柱踢","kick"]],jl2:[["掀赌桌膝","knee"],["收牌格挡"]],jl3:[["全押拳","punch"],["庄家扑克脸"]],
 ep_n1:[["庄家通吃拳","punch"]],ep_n2:[["黑皮衣拳","punch"]],ep_n3:[["清账膝","knee"],["袖里藏牌"]],ep_n4:[["窑炉肘","elbow"],["鸡公碗格挡"]],
 ep_n5:[["双倍酬劳拳","punch"],["雇佣拳手护体"]],ep_n6:[["神龙清盘拳","punch"],["再赌一把"]],
 wn1:[["摩天轮拳","punch"]],wn2:[["白酒拳","punch"],["晃而不倒"]],wn3:[["花斑虎扑膝","knee"],["三届虎皮"]],
 ep_i1:[["急招报名拳","punch"]],ep_i2:[["教练哨子踢","kick"]],ep_i3:[["巨蛇缠腰膝","knee"],["那伽之鳞"]],ep_i4:[["卖身合同拳","punch"],["合同小字"]],
 ru1:[["酒吧门口拳","punch"]],ru2:[["熊抱膝","knee"],["熊毛大衣"]],ru3:[["白熊掌","punch"],["冬日熊皮"]],
 ep_s1:[["西伯利亚寒风拳","punch"]],ep_s2:[["船尾浪膝","knee"]],ep_s3:[["暴风雪拳","punch"],["零下冷血"]],ep_s3b:[["冰锤拳","punch"],["雪墙"]],
 ep_s4:[["白熊冬眠苏醒","punch"],["双层熊毛"]],
 ss1:[["荧光棒乱拳","punch"]],ss2:[["长焦镜头踢","kick"]],ss3:[["前排门票肘","elbow"],["饭圈人墙"]],
 ep_c1:[["剪辑视频踢","kick"]],ep_c2:[["荧光棒连拳","punch"]],ep_c3:[["饭圈封杀肘","elbow"],["全部拉黑"]],ep_c4:[["小号肘击","elbow"],["设为私密"]]};
if(typeof QK!=="undefined")for(const k in FOE_SK)if(QK[k])QK[k].sk=FOE_SK[k].map(([name,w],i)=>w?{id:`fs_${k}_${i}`,name,k:"atk",w}:{id:`fs_${k}_${i}`,name,k:"def"});
/* v1.91.616: the henchmen's own faces (Codex, 31 Dec 2026, brief 01_Source_Art/Henchmen_Art_Brief): one man per gang plus Naka's scout, a second picture for when he has lost. The bosses keep theirs. */
const FOE_PIC={jl1:"jl_man",jl2:"jl_man",ep_n1:"jl_man",ep_n2:"jl_man",ep_n3:"jl_man",ep_n4:"jl_man",ep_n5:"jl_man",wn1:"fair_man",wn2:"fair_man",ep_i3:"fair_man",ep_i1:"naka_scout",ep_i2:"naka_scout",ep_i4:"naka_scout",
 ru1:"wb_man",ru2:"wb_man",ep_s1:"wb_man",ep_s2:"wb_man",ep_s3:"wb_man",ep_s3b:"wb_man",ss1:"ss_fan",ss2:"ss_fan",ep_c1:"ss_fan",ep_c2:"ss_fan",ep_c3:"ss_fan"};
{const put=(nm,p)=>{if(!nm)return;NPC_IMG.unshift([{test:w=>w===nm},p]);if(typeof NPC_TR!=="undefined")NPC_TR[nm]=p;};
 for(const k in FOE_PIC)if(QK[k])put(QK[k].name,FOE_PIC[k]);
 put("金龙手下","jl_man");put("那伽工作人员","naka_scout");
 /* the bosses under their full names: only Thai players saw them speak */
 for(const [k,p] of [["jl3","hialong"],["ep_n6","hialong"],["wn3","suea"],["ru3","boris"],["ep_s4","boris"],["ss3","sasaeng_boss"],["ep_c4","sasaeng_boss"]])if(QK[k])put(QK[k].name,p);
 /* three of them fought with their boss's body, and his face came up in the skill picture */
 for(const k of ["ep_n5","ep_i3","ep_i4"])if(QK[k])QK[k].sprite=QK[k].sprite.replace(/2$/,"1");
 const cut={jl_man:"npc_jl_man",fair_man:"npc_fair_man",naka_scout:"npc_naka_scout_angry",wb_man:"npc_wb_man",ss_fan:"npc_ss_fan"},ck=cutPortKey;cutPortKey=f=>f&&FOE_PIC[f.kind]?cut[FOE_PIC[f.kind]]:f&&(f.kind==="ss3"||f.kind==="ep_c4")?"npc_sasaeng_boss":ck(f);
 Object.assign(STAND_SCALE,{npc_jl_man:[1.23,.0744,1536],npc_jl_man_lose:[1.23,.0691,1536],npc_fair_man:[1,-.0203,1536],npc_fair_man_lose:[1,-.0203,1536],npc_wb_man:[1.42,.1267,1536],npc_wb_man_lose:[1.36,.1097,1536],npc_ss_fan:[.96,-.044,1536],npc_ss_fan_lose:[.94,-.055,1536],npc_naka_scout:[1.09,.0166,1536],npc_naka_scout_angry:[1.09,.0066,1536]});
 const F=(n,x)=>{STANDFIT["npc_"+n]=[1.333,-.46,x];};F("jl_man",.518);F("jl_man_lose",.527);F("fair_man",.507);F("fair_man_lose",.472);F("wb_man",.499);F("wb_man_lose",.489);F("ss_fan",.527);F("ss_fan_lose",.549);F("naka_scout",.494);F("naka_scout_angry",.489);}
/* the man who has just been beaten stands there while the next one gets ready */
const foeLost=k=>{const p=FOE_PIC[k];return p?{show:[{id:"npc:"+(p==="naka_scout"?"naka_scout_angry":p+"_lose")}]}:{};};
