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

/* v1.91.618 (Man, 31 Dec: "are the lines after a fight varied and right for each part?"): all 31 of them shouted the helmet gang's lines ("who pays for my helmet!"). Each gang now speaks of its own trade, the ones with a job of their own and the five bosses have lines nobody else says */
const FOE_BUB={
 jl:{win:["เจ้ามือกินรวบ! ตานี้ค่ายแกหมดตัว","เดิมพันต่อไหม หรือจะกลับบ้านมือเปล่า","บอกแล้วว่าอย่ามานั่งโต๊ะนี้","ง่ายกว่าแจกไพ่อีก"],lose:["ไพ่ในมือดีแท้ ๆ ทำไมแพ้ได้วะ!","เฮียหลงหักเงินเดือนข้าแน่…","เสื้อหนังข้าขาดแล้ว! ยังผ่อนไม่หมดเลยนะ","ข้าเทหมดหน้าตักแล้ว… ไม่เหลือสักแต้ม"],draw:["เสมอ… เจ้ามือไม่ชอบคำนี้เลย"]},
 ep_n4:{win:["โรงงานปิดแล้ว กลับไปซะ","ถ้วยใบไหนแตก แกจ่ายนะ"],lose:["ค่ากะดึกแค่นี้… ไม่คุ้มเจ็บเลย","เข้าไปก็เข้าไป! อย่าเหยียบถ้วยก็แล้วกัน"]},
 ep_n5:{win:["ค่าจ้างสองเท่า ก็ต้องแรงสองเท่า","งานเสร็จแล้ว โอนเงินมาด้วย"],lose:["ค่าจ้างไม่พอค่าหมอแล้ว…","คู่นี้ต้องคิดสามเท่า ทำไมไม่มีใครบอกข้าก่อน"]},
 jl3:{win:["ฮ่า! พรุ่งนี้เตรียมปากกาไว้เซ็นขายได้เลย","โต๊ะนี้ข้าเป็นเจ้ามือ แกชนะไม่ได้หรอก","สูทข้ายังไม่ทันยับเลย"],lose:["ยังไม่จบ! ข้าแค่เสียตาเดียว!","สูทตัวนี้แพงกว่าค่ายแกอีก! …โอ๊ย","ใครสลับไพ่ข้า! ข้าไม่มีทางแพ้!"]},
 ep_n6:{win:["เห็นไหม ดวงข้ากลับมาแล้ว","คราวก่อนข้าอ่อนข้อให้ คราวนี้ข้าเอาคืนครบ"],lose:["นายใหญ่… ผมทำเต็มที่แล้วครับ","ขออีกตา! ตาเดียว! …ไม่ได้เหรอ","แพ้สองรอบ… สูทใหม่ก็ไม่ช่วยอะไรเลย"]},
 fair:{win:["ได้ตุ๊กตาตัวใหญ่สุดในงานแน่ คืนนี้!","กลับไปเล่นปาโป่งเถอะไป๊","พี่เสือดูอยู่ไหมพี่! ผมชนะแล้ว!"],lose:["โอ๊ย… เห็นชิงช้าสวรรค์หมุนอยู่ในหัวเลย","เสื้อกล้ามตัวนี้แม่ซื้อให้นะโว้ย!","พี่เสือ! ค่ายนี้ไม่ได้แค่โชว์แล้วพี่!","ถอยไปที่รถก่อน! ใครถือกุญแจกระบะวะ"],draw:["เสมอ? งั้นไปวัดกันที่ซุ้มยิงปืน"]},
 wn2:{win:["แก้วเดียวก็ชนะแล้ว… เอิ๊ก","ข้าเห็นแกสองคน เลยต่อยมันทั้งสองคน"],lose:["เอิ๊ก… พื้นมันเอียงต่างหาก","แก้วข้าล่ะ… แก้วข้าอยู่ไหน"]},
 wn3:{win:["สามสมัยนะโว้ย ไม่ใช่สามไฟต์!","ผู้หญิงชกมวยได้แค่โชว์! …เหนื่อยชะมัด"],lose:["ผู้หญิงชกมวยได้แค่โชว์… ใครพูดวะ ข้าเหรอ","แชมป์สามสมัย… ปีนี้ขอข้ามไปก่อน","สร่างเมาแล้ว… เจ็บกว่าตอนเมาอีก"]},
 naka:{win:["นาคาลีกไม่ได้มาเล่น ๆ นะครับ","สนใจย้ายค่ายไหม ใบสมัครอยู่ในกระเป๋าผมครับ","จดลงรายงานแล้ว ค่ายนี้ยังไม่ผ่านเกณฑ์"],lose:["…ใบสมัครผมปลิวหมดแล้ว","ต้องเขียนรายงานว่าแพ้… หัวหน้าเอาผมตายแน่","ผมมาหาเด็กเก่ง ไม่นึกว่าจะเจอเก่งขนาดนี้","ค่ายคุณ… หลุดจากรายชื่อเราได้ยังไง"],draw:["ในรายงานไม่มีช่องให้เขียนว่าเสมอครับ"]},
 ep_i2:{win:["นกหวีดยังไม่ทันเป่าเลย","เด็กในค่ายผมซ้อมหนักกว่านี้ทุกวัน"],lose:["นกหวีดผมแตก…","ผมสั่งเด็กมาตลอด… ไม่เคยต้องขึ้นชกเอง"]},
 ep_i3:{win:["งูรัดแล้ว ไม่ปล่อยหรอก","นาคาจ่ายเป็นรายไฟต์ ขอบใจที่มาให้ชก"],lose:["เกล็ดนาคาก็กันไม่อยู่…","ในสัญญาไม่ได้บอกว่าจะเจอคนแบบนี้"]},
 ep_i4:{win:["ทุกคนมีราคา ค่ายคุณก็มีครับ","คราวหน้าอ่านตัวเล็กให้ครบก่อนขึ้นเวทีนะครับ"],lose:["…ข้อไหนในสัญญาบอกว่าผมแพ้ได้","ผมแค่ทำตามที่บริษัทสั่ง… อย่าถ่ายรูปผมนะ","สำนักงานใหญ่ต้องไม่รู้เรื่องนี้"]},
 wb:{win:["บาร์ปิดแล้ว กลับไป","หมีตื่นแล้ว พวกแกควรวิ่ง","ประตูนี้ ค่ายมวยไม่ได้เข้า"],lose:["…ลมทะเลแรงกว่าที่คิด","บอริสไม่จ้างคนแพ้…","เฝ้าประตูมาสิบปี ไม่เคยมีใครผ่าน","พอแล้ว… เปิดประตูให้ก็ได้"],draw:["…เสมอ ไปดื่มอะไรอุ่น ๆ เถอะ"]},
 ep_s1:{win:["จ่ายตรงเวลา จะได้ไม่ต้องเจ็บ","จดไว้แล้ว ค่ายศิริชัย ค้างจ่าย"],lose:["…เดือนนี้ไม่เก็บก็ได้","สมุดบัญชีฉันตกน้ำไปแล้ว…"]},
 ep_s2:{win:["ขึ้นเรือฉันก็ต้องเมาคลื่นแบบนี้แหละ","ฉันยืนบนเรือเร็วทั้งวัน แค่นี้ไม่ล้มหรอก"],lose:["…ฉันเมาบก ไม่ได้แพ้","ใครดับเครื่องเรือฉัน…"]},
 ru2:{win:["มือขวาก็พอ ไม่ต้องถึงบอริส","กอดทีเดียว ก็หายใจไม่ออกแล้ว"],lose:["…บอริสเห็นไหม อย่าบอกว่าเห็น","มือขวาของบอริส… ยกไม่ขึ้นแล้ว"]},
 ep_s3:{win:["ฉันกลับมาแล้ว พายุก็กลับมาด้วย","คราวก่อนฉันยั้งมือ"],lose:["แพ้อีกแล้ว… หนาวกว่าไซบีเรีย","บอกบอริส… ว่าฉันยืนได้นานแล้ว"]},
 ep_s3b:{win:["ฉันมาใหม่ แต่ไม่ได้มาเล่น","ตำแหน่งนี้ฉันเพิ่งได้ ไม่คืนหรอก"],lose:["…ทำงานวันแรกก็แพ้แล้ว","มิน่า ตำแหน่งนี้ถึงว่าง…"]},
 ru3:{win:["…จบ ไปเก็บเงิน","หมีไม่ไล่ตามใคร แค่รอ","อย่าทำให้ฉันเสียเวลาอีก"],lose:["…ไม่เคยมีใครทำให้ฉันล้ม","เงียบไว้ อย่าให้ใครในบาร์รู้"]},
 ep_s4:{win:["พายุเป็นของฉัน ท่าเรือก็ด้วย","…จำศีลจบแล้ว"],lose:["…ลมเปลี่ยนทิศแล้ว","หมีขาว… ไม่ควรลงมาทะเลอุ่น","…ฉันไม่ถอย ฉันแค่ยืนไม่ไหว"]},
 ss:{win:["อลิเซียเห็นไหม! เราปกป้องเธอได้!","แท่งไฟเราไม่ใช่ของเล่นนะ","ค่ายมวยอย่ามาแย่งเมนเรา!"],lose:["แท่งไฟหัก… รุ่นลิมิเต็ดด้วย","ลบคลิปนี้นะ! ห้ามอัปเด็ดขาด!","ด้อมอื่นรู้เข้า เราอายตาย","ต่อคิวข้ามคืนยังไม่เหนื่อยเท่านี้เลย…"],draw:["เสมอ? ไปโหวตกันในกลุ่มไหมล่ะ"]},
 ss2:{win:["ได้ภาพตอนล้มด้วย ชัดมาก","เลนส์นี้เห็นถึงหลังเวทีเลยนะ"],lose:["เลนส์เรา! ผ่อนอีกสิบแปดงวด!","ภาพเบลอหมดเลย… หน้าเราก็เบลอ"]},
 ep_c1:{win:["เดี๋ยวตัดต่อให้ดูแย่กว่านี้อีก","คลิปนี้ล้านวิวแน่"],lose:["เทกนี้ไม่เอา! ถ่ายใหม่!","ไม่ต้องตัดต่อเลย… แพ้จริง"]},
 ep_c3:{win:["บล็อก แล้วก็ลบออกจากกลุ่ม","กฎด้อมข้อหนึ่ง ห้ามขวางเรา"],lose:["กลุ่มเงียบเลย… ไม่มีใครปลอบเราสักคน","เราขอลาออกจากรองหัวหน้า…"]},
 ss3:{win:["เคยชกสมัครเล่นมาก่อนนะ ลืมบอกไป","ตามมาสามปี เราไม่เคยยอมใคร"],lose:["ไม่จริง… เธอต้องเลือกเราสิ","อย่าบล็อกเรา! อะไรก็ได้ แต่อย่าบล็อก!","แว่นเรา… ใครเห็นแว่นเราบ้าง"]},
 ep_c4:{win:["แบนบัญชีนี้ไป เราก็มีบัญชีใหม่","ตั้งค่าส่วนตัวไว้แล้ว ใครก็หาเราไม่เจอ"],lose:["สามปี… เราไม่เคยถามเธอสักครั้งว่าต้องการอะไร","ไม่เหลือบัญชีให้เปิดแล้ว…"]}};
const FOE_GRP={jl:/^(jl|ep_n)/,fair:/^wn/,naka:/^ep_i/,wb:/^(ru|ep_s)/,ss:/^(ss|ep_c)/};
/* the last three lines of each champion are kept in the save, so a three-bout series never hears the same one twice; the foes only avoid the one just said */
{const _p=postBubble,last={},CH=["baibua","tabtim","alicia","chaba"],pick=(L,seed,used)=>{const free=L.map((_,i)=>i).filter(i=>!used.includes(i)),P=free.length?free:L.map((_,i)=>i);return P[Math.abs(seed|0)%P.length];};
 postBubble=function(op,res,seed,me){const say=t=>t.replace(/\{foe\}/g,me&&me.name?me.name:"");
  if(op&&op.grp==="gang"&&FOE_SK[op.kind]){const k=op.kind,g=Object.keys(FOE_GRP).find(x=>FOE_GRP[x].test(k)),L=(FOE_BUB[k]||{})[res]||(FOE_BUB[g]||{})[res];if(L){const id=(FOE_BUB[k]&&FOE_BUB[k][res]?k:g)+res,i=pick(L,seed,[last[id]]);last[id]=i;return say(L[i]);}}
  if(op&&CH.includes(op.id)&&op.camp!=="player"&&res!=="draw"&&typeof G!=="undefined"&&G&&G.region){const L=POST_BUBBLE[op.id][res],S=G.region.bub=G.region.bub||{},k=op.id+"_"+res,u=S[k]=S[k]||[],i=pick(L,seed,u.slice(-3));u.push(i);if(u.length>3)u.shift();return say(L[i]);}
  return _p.apply(this,arguments);};}
