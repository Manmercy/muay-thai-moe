/* v1.91.616 (Man, 30 Dec: "their moves shouldn't be the helmet gang's debt punch, all four epics need a style of their own"): every man and woman the camp meets in the four regions
   fights with moves of their own trade. One name for the small fry, a second (a guard) from the right hand up — the same count and strength as before.
   north: Jin Long's gamblers · isan: the temple fair, then Naka's scouts · south: the White Bear crew · central: the obsessed fans */
const FOE_SK={
 jl1:[["แข้งเสาไฟหัก","kick"]],jl2:[["เข่าล้มโต๊ะพนัน","knee"],["การ์ดเก็บไพ่"]],jl3:[["หมัดเทหมดหน้าตัก","punch"],["หน้านิ่งเจ้ามือ"]],
 ep_n1:[["หมัดเจ้ามือกินรวบ","punch"]],ep_n2:[["หมัดหนังดำ","punch"]],ep_n3:[["เข่าปิดบัญชี","knee"],["ไพ่ในแขนเสื้อ"]],ep_n4:[["ศอกเตาเผา","elbow"],["การ์ดชามตราไก่"]],
 ep_n5:[["หมัดค่าจ้างสองเท่า","punch"],["เกราะมวยรับจ้าง"]],ep_n6:[["หมัดมังกรล้างกระดาน","punch"],["ขอเดิมพันใหม่"]],
 wn1:[["หมัดชิงช้าสวรรค์","punch"]],wn2:[["หมัดเหล้าขาว","punch"],["เซแต่ไม่ล้ม"]],wn3:[["เข่าเสือด่างตะปบ","knee"],["หนังเสือสามสมัย"]],
 ep_i1:[["หมัดใบสมัครด่วน","punch"]],ep_i2:[["แข้งนกหวีดโค้ช","kick"]],ep_i3:[["เข่างูรัดเอว","knee"],["เกล็ดนาคา"]],ep_i4:[["หมัดสัญญาผูกมัด","punch"],["ข้อความตัวเล็ก"]],
 ru1:[["หมัดหน้าประตูบาร์","punch"]],ru2:[["เข่ากอดหมี","knee"],["เสื้อคลุมขนหมี"]],ru3:[["อุ้งมือหมีขาว","punch"],["หนังหมีหน้าหนาว"]],
 ep_s1:[["หมัดลมไซบีเรีย","punch"]],ep_s2:[["เข่าคลื่นท้ายเรือ","knee"]],ep_s3:[["หมัดพายุหิมะ","punch"],["เลือดเย็นติดลบ"]],ep_s3b:[["หมัดค้อนน้ำแข็ง","punch"],["กำแพงหิมะ"]],
 ep_s4:[["หมีขาวตื่นจำศีล","punch"],["ขนหมีสองชั้น"]],
 ss1:[["หมัดรัวแท่งไฟ","punch"]],ss2:[["แข้งเลนส์ยาว","kick"]],ss3:[["ศอกบัตรแถวหน้า","elbow"],["กำแพงแฟนด้อม"]],
 ep_c1:[["แข้งตัดต่อคลิป","kick"]],ep_c2:[["หมัดคอมโบแท่งไฟ","punch"]],ep_c3:[["ศอกแบนจากด้อม","elbow"],["บล็อกทุกบัญชี"]],ep_c4:[["ศอกบัญชีสำรอง","elbow"],["ตั้งค่าส่วนตัว"]]};
if(typeof QK!=="undefined")for(const k in FOE_SK)if(QK[k])QK[k].sk=FOE_SK[k].map(([name,w],i)=>w?{id:`fs_${k}_${i}`,name,k:"atk",w}:{id:`fs_${k}_${i}`,name,k:"def"});
/* v1.91.616: the henchmen's own faces (Codex, 31 Dec 2026, brief 01_Source_Art/Henchmen_Art_Brief): one man per gang plus Naka's scout, a second picture for when he has lost. The bosses keep theirs. */
const FOE_PIC={jl1:"jl_man",jl2:"jl_man",ep_n1:"jl_man",ep_n2:"jl_man",ep_n3:"jl_man",ep_n4:"jl_man",ep_n5:"jl_man",wn1:"fair_man",wn2:"fair_man",ep_i3:"fair_man",ep_i1:"naka_scout",ep_i2:"naka_scout",ep_i4:"naka_scout",
 ru1:"wb_man",ru2:"wb_man",ep_s1:"wb_man",ep_s2:"wb_man",ep_s3:"wb_man",ep_s3b:"wb_man",ss1:"ss_fan",ss2:"ss_fan",ep_c1:"ss_fan",ep_c2:"ss_fan",ep_c3:"ss_fan"};
{const put=(nm,p)=>{if(!nm)return;NPC_IMG.unshift([{test:w=>w===nm},p]);if(typeof NPC_TR!=="undefined")NPC_TR[nm]=p;};
 for(const k in FOE_PIC)if(QK[k])put(QK[k].name,FOE_PIC[k]);
 put("ลูกน้องจินหลง","jl_man");put("ทีมงานนาคา","naka_scout");
 /* the bosses under their full names: only Thai players saw them speak */
 for(const [k,p] of [["jl3","hialong"],["ep_n6","hialong"],["wn3","suea"],["ru3","boris"],["ep_s4","boris"],["ss3","sasaeng_boss"],["ep_c4","sasaeng_boss"]])if(QK[k])put(QK[k].name,p);
 /* three of them fought with their boss's body, and his face came up in the skill picture */
 for(const k of ["ep_n5","ep_i3","ep_i4"])if(QK[k])QK[k].sprite=QK[k].sprite.replace(/2$/,"1");
 const cut={jl_man:"npc_jl_man",fair_man:"npc_fair_man",naka_scout:"npc_naka_scout_angry",wb_man:"npc_wb_man",ss_fan:"npc_ss_fan"},ck=cutPortKey;cutPortKey=f=>f&&FOE_PIC[f.kind]?cut[FOE_PIC[f.kind]]:f&&(f.kind==="ss3"||f.kind==="ep_c4")?"npc_sasaeng_boss":ck(f);
 Object.assign(STAND_SCALE,{npc_jl_man:[1.23,.0744,1536],npc_jl_man_lose:[1.23,.0691,1536],npc_fair_man:[1,-.0203,1536],npc_fair_man_lose:[1,-.0203,1536],npc_wb_man:[1.42,.1267,1536],npc_wb_man_lose:[1.36,.1097,1536],npc_ss_fan:[.96,-.044,1536],npc_ss_fan_lose:[.94,-.055,1536],npc_naka_scout:[1.09,.0166,1536],npc_naka_scout_angry:[1.09,.0066,1536]});
 const F=(n,x)=>{STANDFIT["npc_"+n]=[1.333,-.46,x];};F("jl_man",.518);F("jl_man_lose",.527);F("fair_man",.507);F("fair_man_lose",.472);F("wb_man",.499);F("wb_man_lose",.489);F("ss_fan",.527);F("ss_fan_lose",.549);F("naka_scout",.494);F("naka_scout_angry",.489);}
/* the man who has just been beaten stands there while the next one gets ready */
const foeLost=k=>{const p=FOE_PIC[k];return p?{show:[{id:"npc:"+(p==="naka_scout"?"naka_scout_angry":p+"_lose")}]}:{};};
