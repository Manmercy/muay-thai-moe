/* ================= Grandpa Chai's dream stairs (Man, 31 Dec 2026: "take everybody, then choose who boxes; 50 floors, bosses from Grandpa's memory, other fighters in between, start over every month";
   "make it fun and pretty; stars between the floors, by how well it went") =================
   Fifty rings on one winding stair, five times of Grandpa's life, ten rings each. The whole camp runs up together (the picture is src/stair.js); the player picks who boxes on each ring.
   - Health carries from ring to ring; the end of each time gives it all back. A girl who loses falls asleep. Resting gives everything back at any moment, for the price of the newest lesson.
   - Losing never sends anybody down. A new REAL month (Thai time) starts the stairs again with another order of opponents, the same for every camp.
   - Three stars a ring: won, three quarters of her health left, knocked out. They lie on the steps up to the next ring and open the chests of the month.
   - Grandpa gives one lesson of three every five rings. Outfits, titles and Grandpa's stories stay for good.
   - Strength per ring is fixed; it does not follow the player's team (Man's rule).
   State: G.dstair (G.dream belongs to the girls' own dream funds and to the hidden 12-floor version of 17 Dec, which is not read any more). */
const DR_SCHOOL={
 temple:{n:"มวยวัด",d:"กติกาปกติ"},
 kad:{n:"มวยคาดเชือก",d:"ทุกอาวุธแรงขึ้น แต่ล้าเร็วทั้งสองฝั่ง",fx:{dmg:{punch:.1,kick:.1,knee:.1,elbow:.1},staCut:5},weak:"counter"},
 chaiya:{n:"มวยไชยา",d:"การ์ดแน่น โจมตีเข้ายาก",me:{hit:{punch:-.03,kick:-.03,knee:-.03,elbow:-.03}},weak:"inside"},
 korat:{n:"มวยโคราช",d:"หมัดเหวี่ยงแรง แต่เหนื่อยเร็ว",foe:{dmg:{punch:.15},staCut:6},weak:"footwork"},
 lopburi:{n:"มวยลพบุรี",d:"หลบเก่ง สวนคม",foe:{evade:.02,ctr:.03},weak:"pressure"},
 thasao:{n:"มวยท่าเสา",d:"เตะต่ำเร็ว",foe:{dmg:{kick:.12}},weak:"inside"},
 krabi:{n:"กระบี่กระบอง",d:"ระยะไกล เตะกับเข่าเราเข้ายาก",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 sumo:{n:"ซูโม่",d:"ดันติดเชือก เข่ากับศอกแรงขึ้นทั้งคู่",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 judo:{n:"ยูโด",d:"จับเหวี่ยงวงใน เข่ากับศอกแรงขึ้นทั้งคู่",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 kendo:{n:"เคนโด้",d:"ระยะไกล เตะกับเข่าเราเข้ายาก",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 capo:{n:"คาโปเอรา",d:"ท่าคาดเดายาก หลบบ่อย",foe:{evade:.03},weak:"pressure"},
 kungfu:{n:"กังฟู",d:"สวนหมัดเร็ว",foe:{ctr:.03,ctrDmg:.05},weak:"power"},
 boxing:{n:"มวยสากล",d:"หมัดหนัก ส่วนลูกเตะเบาลงทั้งสองฝั่ง",fx:{dmg:{kick:-.3}},foe:{dmg:{punch:.12}},weak:"inside"},
 karate:{n:"คาราเต้",d:"จู่โจมทีเดียวหนัก",foe:{dmg:{punch:.08,kick:.08,knee:.08,elbow:.08},hit:{punch:-.02,kick:-.02}},weak:"counter"},
 gold:{n:"ยุคทองเวทีใหญ่",d:"ยอดฝีมือ ใจไม่ยอมแพ้",foe:{prep:.03,mor:.03},weak:null},
 all4:{n:"มวยไทยสี่สาย",d:"สลับสายทุกยก การ์ดแน่นและสวนคม",foe:{evade:.015,ctr:.02,dmg:{kick:.06}},weak:null},
 mirror:{n:"เงาในใจ",d:"ชกเหมือนเจ้าตัวทุกอย่าง",weak:null},
 chai:{n:"มวยศิริชัย",d:"ปู่จำท่าหลานได้หมด",foe:{prep:.03,ctr:.02},weak:null}};
/* the five times: background, boss, and the people one meets on the way (name, school, style, sprite, new colour of a red kit) */
const DR_N=50,DR_SEG=10;
const DR_CH=[
 {n:"มวยวัดยุคปู่หนุ่ม",bg:"bg_dream_1.webp",boss:["ไอ้เสือหมัดเถื่อน","kad","pressure","dr_tiger"],foes:[["แม่แดงหมัดไม้ตะพด","temple","power","npc1"],["สาวน้อยเตะลูกมะพร้าว","temple","footwork","npc3"],["ไก่ชนวัดเหนือ","temple","pressure","rooster1"],["ไก่ชนวัดใต้","temple","counter","rooster3"],["แม่ทุยลากเกวียน","temple","inside","bull1"],["นางเอกลิเกหลังวัด","temple","counter","npc4",290],["แม่ค้าขนมครกมือหนัก","kad","power","npc5",130],["สาวตีกลองยาว","temple","pressure","npc9"],["เด็กวัดขาไว","kad","footwork","npc11"],["เจ้าทุยคู่งานวัด","kad","inside","bull2"]]},
 {n:"มวยไทยสี่สาย",bg:"bg_dream_2.webp",boss:["ครูใหญ่สี่สาย","all4","counter","dr_fourlines"],foes:[["ครูเพชรไชยา","chaiya","counter","rgp_surat"],["ครูหินโคราช","korat","power","rgp_khonkaen"],["ครูทองลพบุรี","lopburi","footwork","rgp_lopburi"],["ครูแก้วท่าเสา","thasao","pressure","rgp_uttaradit"],["ศิษย์ไชยาการ์ดเหล็ก","chaiya","inside","rgp_chumphon"],["ศิษย์โคราชหมัดเหวี่ยง","korat","pressure","rgp_ubon"],["ศิษย์ลพบุรีตัวลื่น","lopburi","counter","rgp_suphan"],["ศิษย์ท่าเสาเตะต่ำ","thasao","footwork","rgp_lampang"],["ศิษย์ไชยาศอกคู่","chaiya","counter","rgp_nakhonsi"],["ศิษย์โคราชใจร้อน","korat","power","rgp_buriram"]]},
 {n:"ศาสตร์ต่างแดน",bg:"bg_dream_3.webp",boss:["แชมป์รวมศาสตร์","kad","power","dr_allstyle"],foes:[["อาซ้อเพลงหมัดเมาไม้","kungfu","counter","dr_drunk"],["ซามูไรสาวสายดำ","karate","power","dr_karate"],["โยโกะทุยร่างยักษ์","sumo","inside","bull3"],["เปาลาคาโปเอรา","capo","footwork","dr_capo"],["เจนนี่มวยสากล","boxing","pressure","dr_boxing"],["อาจารย์กระบี่กระบอง","krabi","footwork","dr_krabi"],["อาหมวยเตะกวาด","kungfu","footwork","dr_wushu"],["ไก่ชนมะนิลา","boxing","pressure","rooster2"],["ยูโดสาวทุ่มไม่ยั้ง","judo","inside","dr_judo"],["นักดาบไม้ไผ่","kendo","counter","dr_kendo"]]},
 {n:"ยุคทองเวทีใหญ่",bg:"bg_dream_4.webp",boss:["ราชาเวทีใหญ่","gold","counter","dr_king"],foes:[["เทพธิดาเข่าลอย","gold","inside","npc13"],["ราชินีเตะคอขาด","gold","footwork","npc7"],["หมัดซ้ายหวดลม","gold","power","npc9"],["ศอกกลับสะท้านฟ้า","gold","counter","npc6"],["สิงห์สาวใจเพชร","gold","pressure","npc11"],["พญาไก่ทองเวทีใหญ่","gold","counter","rooster5"],["เจ้าดำหางแดงคู่เอก","gold","footwork","rooster4"],["นางพญาคู่เอก","gold","inside","npc8"],["ขวัญใจตั๋วข้างเวที","gold","pressure","npc2"],["จอมแตะแล้ววิ่ง","gold","footwork","npc10",280]]},
 {n:"ยอดฝัน",bg:"bg_dream_5.webp",boss:["ชัยหนุ่ม","chai","pressure","dr_chai"],foes:[]}];
/* what a boss says while she waits on her ring */
const DR_BOSS_LINE={"ไอ้เสือหมัดเถื่อน":"ไอ้ชัย! คราวก่อนแกหนีไปได้ วันนี้ส่งหลานมาแทนรึ","ครูใหญ่สี่สาย":"มวยสี่ทิศมีครบในตัวข้า เลือกเอาว่าจะแพ้ทางไหน",
 "แชมป์รวมศาสตร์":"หมัดจีน เตะญี่ปุ่น ดันแบบซูโม่ มาครบชุดเลยทีนี้","ราชาเวทีใหญ่":"ไอ้หนุ่มชัยเคยขึ้นเวทีข้าครั้งเดียว จำได้ไหมว่าใครชนะ","ชัยหนุ่ม":"มาแล้วรึหลาน ให้ปู่ดูหน่อยซิ ว่าค่ายเราไปได้ไกลแค่ไหน","ไอ้แดงวัยหนุ่ม":"ศิษย์เอกครูชัยอยู่ตรงนี้! ใครอยากเจอครู ผ่านผมไปก่อน!"};
/* strength per ring: a first-year camp gets stuck around ring 10, a fifth-year one around 35–40, the top is for those who can beat Ladda (checked with bots, tools/dream-bot.js) */
const DR_T=[[1,6.8],[5,9.8],[10,13.2],[15,15.4],[20,18],[30,23],[40,26.8],[49,28.8],[50,29.2]];
const drT=n=>{for(let i=1;i<DR_T.length;i++)if(n<=DR_T[i][0]){const [a,x]=DR_T[i-1],[b,y]=DR_T[i];return x+(y-x)*(n-a)/(b-a);}return DR_T[DR_T.length-1][1];};
/* Grandpa's lessons, one of three every five rings; they stay until the month ends or the camp takes a rest */
const DR_BOON={
 breath:{n:"หายใจลึก ๆ ลูก",d:"ทุกคนเลือดคืน 35% ทันที",ic:"s_breath",now:1},
 jab:{n:"หมัดแรกต้องเข้า",d:"หมัดแรงขึ้น 8%",ic:"punch",fx:{dmg:{punch:.08}}},
 kick:{n:"เตะให้ถึงคอ",d:"เตะแรงขึ้น 10%",ic:"kick",fx:{dmg:{kick:.1}}},
 knee:{n:"เข่าคือของรักปู่",d:"เข่าแรงขึ้น 10%",ic:"knee",fx:{dmg:{knee:.1}}},
 elbow:{n:"ศอกต้องคม",d:"ศอกแรงขึ้น 10%",ic:"elbow",fx:{dmg:{elbow:.1}}},
 counter:{n:"หลบก่อนค่อยสวน",d:"สวนกลับบ่อยขึ้น 3%",ic:"defense",fx:{ctr:.03}},
 heart:{n:"ใจไม่ล้ม ตัวก็ไม่ล้ม",d:"แพ้ครั้งแรกไม่หลับ เหลือเลือด 25%",ic:"heart",one:1},
 calm:{n:"อย่าใจร้อน",d:"ล้าสะสมช้าลงครึ่งหนึ่ง",ic:"tape",one:1},
 rice:{n:"ข้าวต้มหม้อใหญ่",d:"คนที่หลับอยู่ตื่นหมด เลือด 50%",ic:"p_bowl",now:1,need:(G,D)=>drTeam(G).some(f=>D.sl[f.id])},
 cheer:{n:"กองเชียร์ในฝัน",d:"พร้อมก่อนชกเพิ่ม 3%",ic:"p_mic",fx:{prep:.03}},
 short:{n:"ชกเร็วจบเร็ว",d:"ชั้นธรรมดาชกแค่ 2 ยก",ic:"bell",one:1},
 school:{n:"มวยสายเดียวกัน",d:"ส่งคนที่แก้ทางได้ ทุกอาวุธแรงขึ้น 8%",ic:"g_book",one:1}};
const DR_CHEST=[[30,{coin:15}],[60,{dust:20}],[90,{coin:30}],[120,{dust:40}],[150,{coin:60}]];
const DR_MILE={20:{out:"ladder"},30:{title:"หลานปู่ชัย"},40:{out:"ladgold"},50:{title:"ทายาทสังเวียนฝัน"}};
const DR_HP2=.75,DR_TRIES=3; /* a boss keeps her wounds while up to three of ours box her one after the other */
/* Man, 31 Dec 17:30: "a fun story; let us understand Grandpa Chai better, know him better". Ten chapters he tells himself, one every five rings, one line at a time,
   told against himself: every one holds something he was wrong about. They answer the scenes of src/chai.js from his side (canon: claude/character-bible-update-2026-12-30.md, part 1).
   who: p Grandpa · s Grandma Siri · otherwise the name. The last chapter asks the player a question */
const DR_WHO={p:"ปู่ชัย",s:"ย่าศิริ",t:"ไอ้เสือ",k:"ครูใหญ่",a:"แชมป์รวมศาสตร์",r:"ราชาเวที",d:"ไอ้แดงวัยหนุ่ม",y:"ชัยหนุ่ม",n:"นักข่าว"};
const DR_TALE={
 5:{t:"กางเกงยืม",pic:1,L:[["p","คืนแรกที่ปู่ขึ้นเวที ปู่อายุสิบหก ไม่ได้อยากชกหรอก เขาขาดคน"],["p","กางเกงยืมพี่ข้างบ้านมา ใหญ่ไปสองเบอร์ มือหนึ่งยกการ์ด อีกมือต้องคอยจับขอบกางเกง"],["p","คู่ชกชื่อไอ้เสือ ตัวเท่าโอ่ง มันมองกางเกงปู่แล้วหัวเราะ"],["p","ยกสามมันเลิกหัวเราะ ปู่เลยร่วง"],["p","ตื่นมามีข้าวต้มชามหนึ่งวางอยู่ข้างหัว ใครเอามาวางไว้ …ตอนนั้นปู่ยังไม่รู้"]]},
 10:{t:"ข้าวต้มชามแรก",pic:2,L:[["p","สิบปีให้หลังถึงรู้ ข้าวต้มชามนั้น ไอ้เสือนี่แหละเอามาวาง"],["t","ก็เอ็งนอนท้องร้องดังกว่าระฆัง ข้ารำคาญ"],["p","มันบอกว่า 'กินข้าวก่อน แล้วค่อยแค้น' ปู่เลยไม่เคยแค้นใครทันสักที"],["p","เช้านั้นปู่ขึ้นรถไฟชั้นสาม หอบนวมเก่าคู่เดียว อยากรู้ว่าบ้านอื่นเขาชกกันแบบไหน"],["p","ไปถึงไหนก็เจอแต่คนหิว ปู่เลยได้ใช้คำของมัน บ่อยกว่าใช้หมัดอีก"]]},
 15:{t:"ม้านั่งนอกรั้ว",pic:"fence",L:[["p","อยากเรียนมวยให้ครบสี่สาย แต่ไม่มีเงินขึ้นครู ปู่เลยเกาะรั้วดู"],["p","เขาเตะข้างใน ปู่เตะข้างนอก กล้วยเขาหักไปสามต้น"],["k","ข้าเห็นตั้งแต่วันแรก เลยสอนเสียงดังขึ้นทุกวัน"],["p","วันที่ห้า มีม้านั่งมาวางอยู่นอกรั้ว ไม่มีใครพูดอะไรสักคำ"],["p","พอมีค่ายของตัวเอง ปู่เลยไม่ใส่กลอนประตู เผื่อมีใครเกาะรั้วอยู่"]]},
 20:{t:"ข้าวเหนียวสิบเก้าถุง",pic:"mango",L:[["p","ปีที่ปู่ยี่สิบ แพ้จนไม่มีเงินกินข้าว แม่ค้าข้าวเหนียวมะม่วงยื่นมาให้ถุงหนึ่ง"],["s","ติดไว้ก่อน ชนะแล้วค่อยมาจ่าย"],["p","ปู่ก็แพ้ต่อ ติดไปติดมาสิบเก้าถุง แกผูกปมเชือกนับไว้ทุกถุง"],["p","เพื่อนถามว่าทำไมไม่ไปกินร้านอื่น ปู่บอกว่าร้านอื่นไม่ดุ"],["p","ปีต่อมาชนะ ปู่เรียกแกขึ้นไปจ่ายกลางเวที จ่ายเป็นแหวน"],["s","แล้วอีกสิบแปดถุงล่ะ"]]},
 25:{t:"เงินอยู่ในท้องเพื่อน",pic:3,L:[["p","มีคนออกทุนให้ปู่ไปชกเมืองนอก ปีละหลายหน เจอทั้งยูโด มวยจีน มวยสากล"],["p","ชกเสร็จปากแตกเท่ากันหมด เลยไปกินข้าวด้วยกัน"],["p","ทีมจากโตเกียวแพ้ แล้วไม่เหลือค่าข้าว ปู่เลยเอาค่าตัวเลี้ยงเขาทั้งทีม"],["p","หมัดมันคนละภาษา แต่เสียงท้องร้องเหมือนกันทั้งโลก"],["p","กลับถึงบ้าน ย่าถามว่าเงินล่ะ ปู่บอกว่าอยู่ในท้องเพื่อน"]]},
 30:{t:"ลูกแก้วหิมะ",pic:"home",L:[["p","รอบนั้นปู่เหลือเงินพอซื้อของฝากชิ้นเดียว ลูกแก้วหิมะ"],["s","ข้าวสารหมดตั้งแต่วันอังคาร"],["p","ปู่เพิ่งเห็นว่าคอแกไม่มีสร้อย แกเอาไปจำนำซื้อข้าวให้ลูกแล้ว"],["p","แกไม่ด่าสักคำ แกเขย่าลูกแก้ว แล้วบอกว่า 'สวยดี กินไม่ได้'"],["p","ปู่ช่วยคนมาทั้งโลก ยกเว้นวันอังคารของบ้านตัวเอง"]]},
 35:{t:"ไม้กวาดอีกด้าม",pic:"broom",L:[["p","ตอนค่ายดัง มีนักข่าวมาถามว่าเจ้าของค่ายอยู่ไหม ปู่ใส่เสื้อขาดกวาดลานอยู่"],["p","ปู่บอกว่าไม่อยู่ แล้วยื่นไม้กวาดให้เขาอีกด้าม"],["n","ผมกวาดไปครึ่งลานแล้ว ถึงรู้ว่าคุยกับใครอยู่"],["p","เขาถามว่าถ้วยแชมป์ไปไหนหมด ปู่บอกว่าอยู่บ้านแม่เด็ก คนซักกางเกงให้ควรได้ตั้ง"],["p","เขาเขียนข่าวว่าปู่ถ่อมตัว …จริง ๆ ปู่ขี้เกียจเช็ดถ้วย"]]},
 40:{t:"เวทีใหญ่ครั้งเดียวในชีวิต",pic:4,L:[["p","ปู่ได้ขึ้นเวทีใหญ่ที่กรุงเทพฯ ครั้งเดียว ไฟสว่างจนมองไม่เห็นคนดู"],["p","ครบห้ายก กรรมการชูมือเขา ปู่ยืนอยู่ตรงนั้นนานไปหน่อย"],["p","ไม่ได้เสียใจ ปู่ฟังอยู่ แถวบนสุดมีคนขายข้าวเหนียวตะโกนชื่อปู่อยู่คนเดียว"],["p","ค่าตัวคืนนั้นเป็นก้อนเดียวที่ปู่แจกไม่ทัน เพราะย่าคว้าไปก่อน"],["s","ฉันซื้อที่ริมน้ำไว้แล้ว ไปถางหญ้าซะ"],["p","ที่ตรงนั้นแหละ ที่วันนี้เป็นค่ายศิริชัย"]]},
 45:{t:"ก้าวแรกของไอ้แดง",pic:"steps",L:[["p","ไอ้แดงชอบเล่าว่า ปู่ยืนขวางโจรทั้งกลุ่มอยู่คนเดียว"],["p","มันไม่เคยเล่าว่าขาปู่สั่น จนตะเกียงในมือวูบวาบ โจรเลยนึกว่ามีหลายดวง"],["p","หมอบอกว่าขามันจะใช้ไม่ได้เหมือนเดิม ปู่เลยยกเป้าขึ้นมา 'งั้นก็ใช้แบบไม่เหมือนเดิม'"],["p","เตะแรกมันล้ม ปู่ก็ล้ม หัวเราะกันจนย่าออกมาดู"],["d","ผมถามว่าจะให้ใช้คืนยังไง ครูบอกว่า 'กินข้าวก่อน'"],["p","มันกินมาสี่สิบปีแล้ว ยังไม่อิ่มเลย"]]},
 50:{t:"คนที่ปู่ลืมถาม",pic:5,L:[["p","ปู่ถามคนมาทั้งโลก ว่ากินข้าวหรือยัง"],["p","แต่มีคนหนึ่งที่ปู่ไม่เคยถามเลย ว่าเขาอยากชกมวยไหม"],["p","เขาชนะเก้าไฟต์จากสิบเอ็ด ปู่ภูมิใจจนมองไม่เห็น ว่าเขาไม่ชอบมันเลยสักไฟต์"],["p","พ่อของหลานนั่นแหละ"],["p","คราวนี้ปู่จะถามให้ถูกคน …หลานอยากทำค่ายนี้จริงไหม",[["อยาก","งั้นปู่ก็นอนหลับสบายแล้ว"],["ยังไม่รู้เลย","ดีแล้ว ปู่เองก็เพิ่งตอบได้ตอนสี่สิบ ค่อย ๆ คิดไป"]]],["p","ไม่ว่าจะตอบว่าอะไร …กินข้าวก่อนนะหลาน"]]}};
const DR_TALES=Object.keys(DR_TALE).map(Number);
const drTalePic=q=>`dream_story_${q}.webp`;
/* the first time somebody of Grandpa's past stands in the way, the two of them talk over our heads (once for good) */
const DR_TALK={
 open:[["p","อ้าว มาแล้วรึหลาน ถอดรองเท้าก่อน บันไดเพิ่งกวาด"],["p","บนนี้มีห้าสิบชั้น แต่ละชั้นคือคนที่ปู่เคยเจอ"],["p","บางคนชกปู่ร่วง บางคนเลี้ยงข้าวปู่ บางคนทำทั้งสองอย่างในคืนเดียว"],["p","พาเด็ก ๆ ขึ้นไปทักเขาหน่อย ใช้หมัดนั่นแหละ สุภาพที่สุดแล้ว"]],
 dr_tiger:[["t","ไอ้ชัย! กางเกงตัวนั้นคืนเจ้าของหรือยัง!"],["p","คืนแล้ว …ขาดไปหน่อย"],["t","วันนี้ส่งหลานมาแทนรึ ดี! ข้าหัวเราะไม่ทันคราวก่อน"],["p","ระวังหมัดขวามันนะหลาน ปู่ยังจำรสได้อยู่เลย"]],
 dr_fourlines:[["k","มวยสี่ทิศมีครบในตัวข้า เลือกเอาว่าจะแพ้ทางไหน"],["p","ครูครับ ผมยังติดค่ากล้วยสามต้น"],["k","ข้าจดไว้แล้ว ให้หลานเอ็งใช้แทน"]],
 dr_allstyle:[["a","หมัดจีน เตะญี่ปุ่น ดันแบบซูโม่ มาครบชุดเลยทีนี้!"],["p","ไอ้หนุ่มนี่เรียนมาเก้าสำนัก จบสักสำนักไหม"],["a","…กำลังเรียนอยู่ครับ"]],
 dr_king:[["r","ไอ้ชัยเคยขึ้นเวทีข้าครั้งเดียว จำได้ไหมว่าใครชนะ"],["p","จำได้ แต่ค่าตัวคืนนั้นซื้อที่ริมน้ำได้แปลงหนึ่ง แล้วเข็มขัดของแกซื้ออะไรได้บ้าง"],["r","…"],["p","เห็นไหมหลาน แพ้ให้ถูกคืน ก็ได้ค่ายมาทั้งค่าย"]],
 dr_daeng:[["d","ศิษย์เอกครูชัยอยู่ตรงนี้! ใครอยากเจอครู ผ่านผมไปก่อน!"],["p","ไอ้แดง เข่าดีแล้วรึ"],["d","ในฝันมันไม่ปวดครับครู!"]],
 dr_chai:[["y","มาแล้วรึ ไหนดูหน่อยซิ ว่าค่ายเราไปได้ไกลแค่ไหน"],["p","นั่นปู่เอง ตอนที่ยังไม่มีใครสอนให้รู้จักออมแรง"],["y","ยิ่งเป็นหลาน ยิ่งต้องเอาจริง"],["p","หลาน …ปู่ขอโทษล่วงหน้านะ"]]};
/* lines when Young Chai borrows a fighter's move — Man 17 Dec: grandpa has met every region's muay */
const DR_CHAI_LINE={kati:"หมัดนี้…ปู่สอนหนูเองนี่นา",ploy:"หนูคือเด็กที่ปู่ส่งจดหมายไปหาใช่ไหม…มาถึงจนได้นะ",mali:"การ์ดแน่นแบบนี้ มวยไชยาบ้านหนูสินะ",
 baibua:"ศอกแบบนี้…มวยล้านนาสายเดียวกับที่ปู่เคยแลกที่เวทีข่วงเมือง",tabtim:"เตะยาวรักษาระยะ…ปู่โดนแบบนี้จนขาเขียวมาแล้ว",
 alicia:"หมัดหนักกับวงใน…มวยลพบุรีของแท้ ปู่ยังจำได้",chaba:"หลบแล้วรุกไม่หยุด…ลมทะเลใต้ ปู่เคยขึ้นเวทีที่นั่นสามคืนติด"};
const DR_CHAI_DEF="ท่านี้ไอ้แดงมันสอนมาสินะ";
/* what grandpa says to the manager (his real grandson) when the run ends */
const DR_WAKE=["ตื่นได้แล้วหลาน ไก่ขันแล้ว","หน้าร้อนปีนั้นที่หลานพากะทิตกคูน้ำ ปู่หัวเราะทั้งคืนเลยนะ","ทำบัญชีค่ายให้ดี ๆ ล่ะ ปู่ไม่เคยทำเป็นเลย","กินข้าวเช้าด้วยนะหลาน อย่าทำงานจนลืม","ไอ้แดงมันยังดื้ออยู่ไหม ฝากดูเข่ามันหน่อย","ค่ายนี้ไม่ใช่ของปู่แล้ว เป็นของหลานแล้ว",
 "หลังคาโรงยิมรั่วตรงมุมซ้ายนะ ปู่ซ่อมไม่ทันจริง ๆ","ป้าแดงยังทำขนมครกอร่อยเหมือนเดิมไหม","ฝากบอกกะทิด้วย ว่าปู่ไม่เคยเสียดายที่รับหนูมา",
 "เมื่อก่อนปู่ก็นอนไม่หลับก่อนไฟต์ใหญ่ ไม่ต้องอายหรอก","นวมเก่าในตู้ ทิ้งได้แล้วนะ…เอ้ย อย่าเพิ่งทิ้ง","ฝันดีนะหลาน คืนนี้ปู่แค่แวะมาดู",
 "อย่าบอกไอ้แดงนะ ว่าปู่เล่าเรื่องตะเกียง","นวมสี่สิบคู่นั่น ปู่ยังเสียดายรถอยู่นิดหนึ่ง","ย่าฝากถามว่า สิบแปดถุงที่เหลือใครจะจ่าย"];


/* ---------- the state ---------- */
const drMonth=()=>{const d=hnTh();return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0");};
const drDays=()=>{const d=hnTh();return Math.max(1,Math.ceil((Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)-d.getTime())/864e5));};
const drRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
function drS(G){const D=G.dstair=G.dstair||{best:0,paid:{},story:{},titles:[]},k=drMonth();
  if(D.k!==k){D.was=D.k&&D.fl?{fl:D.fl,st:drStars(D)}:null;Object.assign(D,{k,fl:0,st:{},hp:{},sta:{},sl:{},hu:{},bo:[],pick:null,hurt:null,ch:{},nb:0});}
  return D;}
const drStars=D=>Object.values(D.st||{}).reduce((n,s)=>n+s,0);
function drTeam(G){return ladRoster().filter(f=>f.canon||f.id==="prod_B").sort((a,b)=>ovr(b.a)-ovr(a.a));}
const drAwake=(G,D)=>drTeam(G).filter(f=>!D.sl[f.id]);
const drHp=(D,id)=>D.hp[id]==null?1:D.hp[id];
const drPart=n=>Math.min(DR_CH.length-1,Math.floor((Math.max(1,n)-1)/DR_SEG));
/* one ring; the order of the month is the same for every camp */
function drFloor(G,n){const D=drS(G),seed=[...D.k].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),ch=drPart(n),C=DR_CH[ch],i=(n-1)%DR_SEG,boss=i===DR_SEG-1;let f;
  if(boss)f=C.boss;
  else if(ch<4){const r=drRng(seed+ch*977),L=C.foes.slice();for(let q=L.length-1;q>0;q--){const w=Math.floor(r()*(q+1));[L[q],L[w]]=[L[w],L[q]];}f=L[i];}
  else if(i<4){const B=DR_CH[i].boss;f=[B[0]+"ขอแก้มือ",B[1],B[2],B[3]];}
  else if(i===4)f=["ไอ้แดงวัยหนุ่ม","gold","pressure","dr_daeng"];
  else{const L=CANON_IDS.filter(id=>["kati","mali","rin","ploy","fah"].includes(id)&&G.F[id]),r=drRng(seed+4e3),q=Math.floor(r()*L.length),id=L[(q+i)%L.length]||"kati";f=["เงาในใจ"+(G.F[id]||{name:"กะทิ"}).name,"mirror",G.F[id]?fightStyle(G.F[id]):"counter",id,null,1];}
  return {n,ch,boss,name:f[0],sch:f[1],sty:f[2],spr:f[3],hue:f[4],shade:f[5],t:+(drT(n)+(!boss&&i===4?.4:0)).toFixed(2),seed:(seed+n*7919)>>>0,ro:boss?5:3};}
const drCur=G=>{const D=drS(G);return UI.drRe&&UI.drRe<=D.fl?UI.drRe:Math.min(DR_N,D.fl+1);};
const drRo=(D,fl)=>fl.boss?5:D.bo.includes("short")?2:3;
/* a shadow of one of the girls: her own sheet, painted over with the night */
function drShade(id){const k="drsh_"+id+"_sheet.webp";if(IMGS[k])return "drsh_"+id;const s=img(spriteFile(id+"_sheet"));if(!s.complete||!s.naturalWidth)return id;
  const c=document.createElement("canvas");c.width=s.naturalWidth;c.height=s.naturalHeight;const x=c.getContext("2d");x.drawImage(s,0,0);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(30,12,66,.72)";x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation="lighter";x.globalAlpha=.16;x.drawImage(s,0,0);IMGS[k]=c;return "drsh_"+id;}
/* who has a painted face: the people of Grandpa's memory, and the shadows (the girl herself, darkened) */
const DR_POR={dr_tiger:1,dr_fourlines:1,dr_allstyle:1,dr_king:1,dr_chai:1,dr_daeng:1};
const drFacePic=fl=>fl.shade?fl.spr+"_angry":DR_POR[fl.spr]?"npc_"+fl.spr:"";
const drFace=fl=>{const k=drFacePic(fl);return k?`<img class="dfa${fl.shade?" shd":""}" src="${ASSET}${k}_face.webp" alt="" onerror="this.remove()">`:"";};
function drFoe(G,D,fl,last){const rng=drRng(fl.seed),t=fl.t,a={};let sty=fl.sty;if(fl.sch==="chai"&&last&&G.F[last])sty=fightStyle(G.F[last]); /* Young Chai boxes in the style of the girl we send */
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,24.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,24.5);
  const id="q_lad_dream",o=baseFighter(id,{name:fl.name,full:fl.name,div:"X",camp:"quest",color:fl.sch==="chai"?"#c8a24a":fl.shade?"#6a4bd0":"#a0784a",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  o.sprite=fl.shade?drShade(fl.spr):fl.spr;if(fl.hue!=null)o.tintHue=fl.hue;
  o.fstyle=sty;o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";o.dream=1;o.facePic=drFacePic(fl);o.lvl=powLv(o);G.F[id]=o;return id;}
function drFx(D,f,fl){const fx={dmg:{},hit:{}},S=DR_SCHOOL[fl.sch];for(const k of D.bo){const b=DR_BOON[k];if(b&&b.fx){for(const w in b.fx.dmg||{})fx.dmg[w]=(fx.dmg[w]||0)+b.fx.dmg[w];fx.ctr=(fx.ctr||0)+(b.fx.ctr||0);fx.prep=(fx.prep||0)+(b.fx.prep||0);}}
  if(D.bo.includes("school")&&S&&S.weak&&fightStyle(f)===S.weak)for(const w of ["punch","kick","knee","elbow"])fx.dmg[w]=(fx.dmg[w]||0)+.08;return fx;}
/* each school is a ring rule of the fight engine (the hook of the old tower) */
for(const [k,s] of Object.entries(DR_SCHOOL))LAD_RULES["dr_"+k]={n:s.n,d:s.d,ic:"",fx:s.fx,me:s.me,foe:s.foe};
TIER.dream={name:"บันไดฝันปู่ชัย",win:0,lose:0,rep:0,off:1};

/* ---------- one bout ---------- */
const drStarOf=(win,hp,ko)=>win?1+(hp>=DR_HP2?1:0)+(ko?1:0):0;
/* the bout itself: fills in the state and says what happened; it draws nothing */
function drSettle(G,n,id,F){const D=drS(G),fl=drFloor(G,n),win=ladWin(F)==="A",hp=win?Math.max(.05,ladHp(F,"A")):0,ko=win&&ladKO(F),st=drStarOf(win,hp,ko),E={n,id,win,ko,hp,st,got:[],cards:[],spr:fl.spr};
  D.nb=(D.nb||0)+1;D.sta[id]=Math.min(40,(D.sta[id]||0)+(D.bo.includes("calm")?3:6));
  if(win){D.hp[id]=hp;D.hurt=null;const was=D.st[n]||0,t0=drStars(D);if(st>was)D.st[n]=st;E.was=was;const t1=drStars(D);
    if(n===D.fl+1){D.fl=n;E.up=1;const c=4+2*fl.ch+(fl.boss?20:0);
      if(!D.paid[n]){D.paid[n]=1;shopGain(G,"tower",c);E.got.push(["sp_coin",c]);if(fl.boss){const u=10+5*fl.ch;G.dust=(G.dust||0)+u;E.got.push(["sp_dust",u]);}}
      if(n>(D.best||0)){D.best=n;const M=DR_MILE[n];if(M){if(M.out)E.cards.push({t:"out",k:M.out});if(M.title&&!(D.titles||[]).includes(M.title)){(D.titles=D.titles||[]).push(M.title);if(!G.ptitle)G.ptitle=M.title;E.cards.push({t:"title",v:M.title});}}}
      if(fl.boss){E.boss=1;D.hp={};D.sta={};D.sl={};D.hu={};for(const f of drTeam(G))f.morale=Math.min(100,(f.morale||70)+2);}
      if(DR_TALE[n]&&!D.story["f"+n]){D.story["f"+n]=1;E.cards.unshift({t:"story",n});}
      if(n%5===0&&n<DR_N)D.pick=drDeal(G,D,n);}
    for(const [q,g] of DR_CHEST)if(t0<q&&t1>=q&&!D.ch[q]){D.ch[q]=1;if(g.coin){shopGain(G,"tower",g.coin);E.got.push(["sp_coin",g.coin,"chest"]);}if(g.dust){G.dust=(G.dust||0)+g.dust;E.got.push(["sp_dust",g.dust,"chest"]);}}}
  else{const left=F?Math.max(.05,ladHp(F,"B")):1;
    if(D.bo.includes("heart")&&!D.hu[id]){D.hu[id]=1;D.hp[id]=.25;E.held=1;}else{D.hp[id]=0;D.sl[id]=1;}
    if(fl.boss){const H=D.hurt&&D.hurt.n===n?D.hurt:{n,k:0};H.k++;H.hp=left;D.hurt=H.k>=DR_TRIES?null:H;if(!D.hurt)E.fresh=1;}
    if(!drAwake(G,D).length)E.out=1;}
  if(E.cards.length)D.show=(D.show||[]).concat(E.cards); /* kept in the save: closing the window or the game during the run does not lose them */
  if(typeof popT==="function")popT("dream_bout",{feat:"dream",floor:n,part:fl.ch+1,boss:!!fl.boss,school:fl.sch,win,stars:st,style:G.F[id]?fightStyle(G.F[id]):null,ovr:G.F[id]?+ovr(G.F[id].a).toFixed(1):null,hp_left:Math.round(hp*100),quick:!!UI.drRunning,again:!E.up&&win,lessons:D.bo.length});
  return E;}
function drFight(G,n,id,live,cb){const D=drS(G),k0=D.k,f=G.F[id],fl=drFloor(G,n);ladClean(G);const foe=drFoe(G,D,fl,id);f.__ladHp=drHp(D,id);f.__ladSta=Math.round(D.sta[id]||0);f.__ladFx=drFx(D,f,fl);if(fl.boss&&D.hurt&&D.hurt.n===n)G.F[foe].__ladHp=D.hurt.hp;
  LAD_BG=DR_CH[fl.ch].bg;LAD_RULE="dr_"+fl.sch;const end=F=>{LAD_RULE=null;LAD_BG=null;let E=null;try{if(drS(G).k===k0)E=drSettle(G,n,id,F);/* the real month turned during the bout: that stair is gone */else{UI.drRe=null;D.was=null;toast("เดือนใหม่ บันไดใหม่!");}}finally{ladClean(G);}cb(E);};
  try{ladBout(id,foe,drRo(D,fl),!!live,"dream",end);}catch(e){console.error("dream",e);LAD_RULE=null;LAD_BG=null;ladClean(G);cb(null);}}
/* how strong one of ours really is: her stats, and from the second year the edge her skills give (the same measure the bout offers use). It takes a while to work out,
   so a girl nobody has measured yet counts by her stats until the small steps below are through */
const drPow=(G,f)=>ovr(f.a)+(f.vet||0)+((G.season||1)>=2&&_edge[f.id]?_edge[f.id].v:0);
function drWarm(G){if((G.season||1)<2||UI.drWarm)return;const L=drTeam(G).filter(f=>!_edge[f.id]);if(!L.length)return;UI.drWarm=1;let g=null,ch=0;const go=()=>{const t=performance.now();while(performance.now()-t<7){if(!g){const f=L.shift();if(!f||!UI.modal||UI.modal.type!=="dream"){UI.drWarm=0;if(ch&&UI.modal&&UI.modal.type==="dream"&&!UI.drEvs)render();return;}g=edgeRun(f);ch=1;}if(g.next().done)g=null;}setTimeout(go,16);};setTimeout(go,900);}
/* what that means for the player */
const drTag=d=>d<-1?["ง่าย","easy"]:d<1.5?["สูสี",""]:d<3.5?["ยาก","hard"]:["ยากมาก","hard"];
/* who to send when nobody is chosen: whoever has the best mix of strength, health and the right style */
function drScore(G,D,fl,f){const S=DR_SCHOOL[fl.sch]||{};return drPow(G,f)+(S.weak&&fightStyle(f)===S.weak?1:0)-(1-drHp(D,f.id))*7-(D.sta[f.id]||0)*.04;}
const drBest=(G,D,fl)=>drAwake(G,D).sort((a,b)=>drScore(G,D,fl,b)-drScore(G,D,fl,a))[0]||null;
const drSel=(G,D,fl)=>{const s=UI.drSel&&G.F[UI.drSel];return s&&s.camp==="player"&&!D.sl[s.id]&&drTeam(G).some(f=>f.id===s.id)?s:drBest(G,D,fl);};
function drGo(G,live){const D=drS(G);if(UI.drBusy||D.pick)return;const n=drCur(G),fl=drFloor(G,n),f=drSel(G,D,fl);if(!f)return;UI.drBusy=1;
  const go=()=>{if(live)UI.modal=null;
  drFight(G,n,f.id,live,E=>{UI.drBusy=0;save();UI.modal={type:"dream"};if(E)drShow(E);render();});};
  const B=live&&typeof DMV!=="undefined"&&DMV[fl.spr];if(B){dmWarm(fl.spr);dmPlay(fl.spr,B.m[B.m.length-1],{intro:1,T:1750,sub:`ชั้น ${n}`,title:fl.name,say:fl.sch==="chai"?DR_CHAI_LINE[f.id]||DR_CHAI_DEF:fl.boss?DR_BOSS_LINE[fl.name]||"":""},go);}else go();}
/* rings far below the team are run through, up to the next lesson */
const DR_EASY=2;
function drCanRun(G,D){if(D.pick||UI.drRe||D.fl>=DR_N)return false;const f=drBest(G,D,drFloor(G,D.fl+1));return !!f&&drHp(D,f.id)>=.45&&drPow(G,f)>=drFloor(G,D.fl+1).t+DR_EASY;}
function drRun(G){const D=drS(G);if(UI.drBusy||!drCanRun(G,D))return;const L=[];UI.drRunning=1;let g=0;
  while(!D.pick&&D.fl<DR_N&&g++<DR_SEG&&drCanRun(G,D)){const n=D.fl+1,f=drBest(G,D,drFloor(G,n));let E=null;drFight(G,n,f.id,false,x=>{E=x;});if(!E)break;L.push(E);if(!E.win)break;}
  UI.drRunning=0;if(typeof popT==="function")popT("dream_quick",{feat:"dream",from:L.length?L[0].n:null,to:D.fl,n:L.length});save();if(L.length)drShow(L);render();}
function drRest(G){const D=drS(G),lost=D.bo.pop()||null;D.hp={};D.sta={};D.sl={};D.hu={};D.hurt=null;if(typeof popT==="function")popT("dream_rest",{feat:"dream",floor:D.fl+1,lost});save();return lost;}
/* ---------- lessons ---------- */
function drDeal(G,D,n){const r=drRng((drFloor(G,n).seed^((G.seed||1)*2654435761))>>>0),K=Object.keys(DR_BOON).filter(k=>{const b=DR_BOON[k];if(b.need&&!b.need(G,D))return false;if(k==="breath"&&n%DR_SEG===0)return false;return !b.one||!D.bo.includes(k);}),o=[];while(o.length<3&&K.length)o.push(K.splice(Math.floor(r()*K.length),1)[0]);return o;}
function drTake(G,k){const D=drS(G);if(!D.pick||!D.pick.includes(k))return;if(k==="breath")for(const f of drTeam(G)){if(!D.sl[f.id])D.hp[f.id]=Math.min(1,drHp(D,f.id)+.35);}
  else if(k==="rice"){for(const id in D.sl)if(D.sl[id]){D.sl[id]=0;D.hp[id]=.5;D.sta[id]=0;}}
  else D.bo.push(k);D.pick=null;if(typeof popT==="function")popT("dream_boon",{feat:"dream",boon:k,floor:D.fl});try{AU.sfx("whup");}catch(e){}save();render();}

/* ---------- the window: the stair fills it, one small panel lies on it ---------- */
const drPic=(k,c)=>`<i class="dpi${c?" "+c:""}">${PIC(k)}</i>`;
/* cards that come after the run: a story of Grandpa's, an outfit, a title */
const drWait=G=>{const D=drS(G);if(D.show){D.show=D.show.filter(c=>c.t!=="story"||DR_TALE[c.n]);if(!D.show.length)delete D.show;}return D.show&&D.show.length?D.show.slice():null;};
function drShow(E){const L=[].concat(E);UI.drSel=null;UI.drEvs=L;stPlay(L,()=>{const l=L[L.length-1];UI.drEvs=null;UI.drCards=drWait(G);UI.drLn=0;UI.drAns=null;UI.drNote=l.win?(L.length>1?{t:"run",n:L.length,st:L.reduce((a,e)=>a+Math.max(0,e.st-(e.was||0)),0)}:null):{t:l.out?"out":l.held?"held":l.fresh?"fresh":"lost",id:l.id,n:l.n};if(l.win&&UI.drRe)UI.drRe=null;render();});}
/* the words over the run: the ring, the new time, what was won */
function drBig(E){const fl=drFloor(G,E.n),nx=E.up&&E.n<DR_N?drPart(E.n+1):fl.ch,got=E.got.map(([k,n,c])=>`<span>${c?s2Pic("sp_chestx","mid"):""}${s2Pic(k,"mid")}+${n}</span>`).join("");
  return `${E.up?E.n>=DR_N?"<b>ถึงยอดฝันแล้ว!</b>":nx!==fl.ch?`<small>ยุคที่ ${nx+1}</small><b>${esc(DR_CH[nx].n)}</b>`:`<b>ชั้น ${E.n}</b>`:`<b>${E.st>(E.was||0)?"ได้ดาวเพิ่ม!":"ดาวเท่าเดิม"}</b>`}${got?`<em>${got}</em>`:""}`;}
/* Grandpa looks over the edge of the panel when it is him who speaks */
const drGp=()=>`<span class="dgp" aria-hidden="true"><img src="${ASSET}npc_puchai.webp" alt=""></span>`;
const drStarRow=(s,c)=>`<span class="dst3${c?" "+c:""}">${[0,1,2].map(i=>`<i class="${i<s?"on":""}">${PIC("star")}</i>`).join("")}</span>`;
function drChip(f,D,fl,sel){const S=DR_SCHOOL[fl.sch]||{},out=!!D.sl[f.id],hp=Math.round(drHp(D,f.id)*100),good=!out&&S.weak&&fightStyle(f)===S.weak;
  return `<button class="dch${sel?" on":""}${out?" out":""}${good?" good":""}" data-act="drsel" data-v="${f.id}" aria-pressed="${sel}" ${out?"disabled":""}><span><img src="${faceSrc(f.id,out?"sad":hp<35?"flustered":"happy")}" alt="" onerror="this.onerror=null;this.src='${faceSrc(f.id,"happy")}'">${good?`<em>แก้ทาง</em>`:""}${out?`<em class="z">หลับ</em>`:""}</span><b>${esc(f.name)}</b><u class="${hp<35?"lo":hp<65?"md":""}"><s style="width:${out?0:hp}%"></s></u></button>`;}
function dreamHTML(){const D=drS(G),st=drStars(D),n=drCur(G),fl=drFloor(G,n),mv=!!UI.drEvs,top=D.fl>=DR_N&&!UI.drRe;
  if(!mv&&!UI.drInfo&&!UI.drCards&&!D.pick&&!top&&!UI.drRe){const T=D.tk||{},k=!T.open?"open":DR_TALK[fl.spr]&&(fl.boss||fl.spr==="dr_daeng")&&!T[fl.spr]?fl.spr:null;if(k){UI.drCards=[{t:"talk",k}];UI.drLn=0;UI.drAns=null;}}
  const shown=mv?UI.drEvs[0].n-1:D.fl,s0=mv?st-UI.drEvs.reduce((a,e)=>a+(e.win?Math.max(0,e.st-(e.was||0)):0),0):st;
  const head=`<div class="dst-top"><h2>${UI.drInfo?"รางวัลและเรื่องเล่า":`ชั้น <b>${Math.max(0,shown)}</b><small>/${DR_N}</small>`}</h2><button class="dst-st" data-act="drinfo" aria-label="ดูรางวัลและดาว">${drPic("star")}<b>${s0}</b><small>/150</small></button></div>`;
  let p="";
  if(mv)p="";
  else if(UI.drInfo)p=drInfoHTML(D,st);
  else if(UI.drCards&&UI.drCards.length)p=drCardHTML(UI.drCards[0]);
  else if(D.pick)p=`<div class="dsh pick">${drGp()}<h3>ปู่สอนอะไรดี</h3><div class="dbs">${D.pick.map(k=>{const b=DR_BOON[k];return `<button class="dbn" data-act="drtake" data-v="${k}">${drPic(b.ic,"big")}<b>${esc(b.n)}</b><small>${esc(b.d)}</small></button>`;}).join("")}</div></div>`;
  else if(top)p=`<div class="dsh sum">${drGp()}<p class="dq">“${esc(DR_WAKE[(D.nb||0)%DR_WAKE.length])}”</p><p class="dn">${st>=150?"เก็บครบทุกดาวแล้ว":`ขาดอีก ${150-st} ดาว แตะชั้นที่ยังไม่ครบ แล้วกลับไปเก็บได้`}</p>${st>=150?"":drMissHTML(D)}<div class="dft"><button class="btn gold" data-act="closeModal">กลับค่าย</button></div></div>`;
  else{const T=drTeam(G),aw=drAwake(G,D);
    if(!T.length)p=`<div class="dsh"><p class="dn">ตอนนี้ไม่มีใครพร้อมชก หายเจ็บหรือกลับค่ายแล้วค่อยมาฝันต่อ</p><div class="dft"><button class="btn gold" data-act="closeModal">กลับค่าย</button></div></div>`;
    else if(!aw.length)p=`<div class="dsh sum">${drGp()}<p class="dq">“${esc(DR_WAKE[(D.nb||0)%DR_WAKE.length])}”</p><p class="dn">หลับกันหมดแล้ว พักสักตื่นแล้วไต่ต่อจากชั้น ${n} ได้เลย</p><div class="dft"><button class="btn" data-act="closeModal">กลับค่าย</button><button class="btn gold" data-act="drrest">ตื่นแล้ว ลุยต่อ!</button></div>${drLostNote(D)}</div>`;
    else{const f=drSel(G,D,fl),S=DR_SCHOOL[fl.sch]||{},c=drTag(fl.t-drPow(G,f)),re=!!UI.drRe,run=drCanRun(G,D),had=D.st[n]||0,hu=fl.boss&&D.hurt&&D.hurt.n===n?D.hurt:null,N=UI.drNote,hurtAny=T.some(q=>D.sl[q.id]||drHp(D,q.id)<.995);
      const note=N&&N.t!=="run"&&G.F[N.id]?`<p class="dn bad">${N.t==="held"?`${esc(G.F[N.id].name)}ใจไม่ล้ม ยังสู้ต่อได้!`:N.t==="fresh"?`ครบ ${DR_TRIES} คนแล้ว บอสฟื้นเต็ม`:`${esc(G.F[N.id].name)}หลับไปแล้ว ส่งคนอื่นลุยต่อ`}</p>`:"";
      p=`<div class="dsh"><div class="dfo">${drFace(fl)}<div><b>${fl.boss?drPic("qz_crown"):""}${esc(fl.name)}</b><small>${esc(S.n||"")}${S.weak?` · แพ้ทาง${esc(FSTYLE[S.weak]||"")}`:""} · ${drRo(D,fl)} ยก</small></div><span class="dcp ${c[1]}">${c[0]}</span></div>
        ${hu?`<u class="dbh"><s style="width:${Math.round(hu.hp*100)}%"></s><em>เลือดบอส ${Math.round(hu.hp*100)}% · ส่งได้อีก ${DR_TRIES-hu.k} คน</em></u>`:""}
        <div class="dgo"><span class="${had>=1?"on":""}">${PIC("star")}ชนะ</span><span class="${had>=2?"on":""}">${PIC("star")}เลือดเหลือ 75%</span><span class="${had>=3?"on":""}">${PIC("star")}น็อก</span></div>${note}
        <div class="dtm" data-sk="drtm">${T.map(q=>drChip(q,D,fl,q.id===f.id)).join("")}</div>
        <div class="dft">${re?`<button class="btn" data-act="drre" data-v="0">กลับชั้นบน</button>`:hurtAny?`<button class="btn drr${UI.drRestAsk?" ask":""}" data-act="drrest">${UI.drRestAsk?`แลก “${esc(DR_BOON[D.bo[D.bo.length-1]].n)}”?`:"พัก"}</button>`:""}${run?`<button class="btn" data-act="drrun">ลุยรวดเดียว</button>`:`<button class="btn" data-act="drgo" data-v="sim">จำลองผล</button>`}<button class="btn gold" data-act="drgo" data-v="live">ขึ้นชก!</button></div></div>`;}}
  const say=!mv&&!UI.drInfo&&!UI.drCards&&!D.pick&&!top&&DR_BOSS_LINE[fl.name]&&!UI.drHush?`<p class="dsay">${DR_BOSS_LINE[fl.name].split(" ").map(w=>`<span>${esc(w)}</span>`).join(" ")}</p>`:"";
  return `<div class="dst${mv?" mv":""}${UI.drInfo?" inf":""}"><canvas data-dst aria-hidden="true"${mv?' data-act="drskip"':""}></canvas>${head}<div class="dst-big" aria-live="polite"></div>${say}${p}</div>`;}
const drLostNote=D=>D.bo.length?`<p class="dn sm">คำสอนล่าสุดจะหายไป: ${esc(DR_BOON[D.bo[D.bo.length-1]].n)}</p>`:"";
/* rings below that still miss a star */
const drMissHTML=D=>{const L=[];for(let i=D.fl;i>=1;i--)if((D.st[i]||0)<3)L.push(i);return L.length?`<div class="dms" data-sk="drms">${L.map(i=>`<button data-act="drre" data-v="${i}" aria-label="กลับไปชั้น ${i}"><b>${i}</b>${drStarRow(D.st[i]||0)}</button>`).join("")}</div>`:"";};
function drInfoHTML(D,st){const M=[[20,"ladder"],[40,"ladgold"]].map(([n,k])=>`<li class="${outfitOk(G,null,k)?"got":""}"><button data-act="opv" data-v="ladder,ladgold" data-i="${n===20?0:1}" aria-label="ดูชุดตอนชก">${`<canvas width="112" height="112" data-dro="${k}"></canvas>`}</button><b>ชั้น ${n}</b><small>${esc(OUTFITS[k].name)}</small></li>`).join("")+`<li class="${D.best>=DR_N?"got":""}"><span class="${D.best>=DR_N-1?"":"who"}"><img src="${ASSET}npc_dr_chai_fight.webp" alt=""></span><b>ชั้น ${DR_N}</b><small>${D.best>=DR_N-1?"ชัยหนุ่ม":"ใครรออยู่บนยอด?"}</small></li>`;
  return `<div class="dsh dinf"><div class="dif" data-sk="drif"><ul class="dmi">${M}</ul>
    <div class="s2ch dci"><u class="s2bar"><s style="width:${Math.min(100,Math.round(st/150*100))}%"></s></u>${DR_CHEST.map(([q,g])=>`<span class="${D.ch[q]?"got":""}" style="left:${q/150*100}%">${s2Pic(D.ch[q]?"sp_chestx":"sp_chest","mid")}<small>${q}</small><b>${s2Pic(g.coin?"sp_coin":"sp_dust")}${g.coin||g.dust}</b></span>`).join("")}</div>
    ${D.bo.length?`<h3>คำสอนที่ติดตัว</h3><div class="dbo">${D.bo.map(k=>`<span>${drPic(DR_BOON[k].ic)}${esc(DR_BOON[k].n)}</span>`).join("")}</div>`:""}
    ${drMissHTML(D)?`<h3>ชั้นที่ยังไม่ครบ 3 ดาว</h3>${drMissHTML(D)}`:""}
    <h3>เรื่องของปู่</h3><div class="dst5">${DR_TALES.map(n=>D.story["f"+n]?`<button data-act="drread" data-v="${n}">${drPic("g_book")}${esc(DR_TALE[n].t)}</button>`:`<span>${drPic("g_book")}ถึงชั้น ${n}</span>`).join("")}</div>
    <p class="dn sm">พาไปได้ทั้งค่าย ชนะแล้วเลือดไม่ฟื้น จนกว่าจะผ่านบอสทุก 10 ชั้น · แพ้ไม่ตกชั้น · บันไดเริ่มใหม่ในอีก ${drDays()} วัน</p></div>
    <div class="dft"><button class="btn gold" data-act="drinfo">กลับไปไต่</button></div></div>`;}
/* a chapter or a talk, one line at a time: who speaks, what he says, on to the next */
const drLines=c=>c.t==="story"?DR_TALE[c.n].L:DR_TALK[c.k];
function drSayHTML(c){const L=drLines(c),i=Math.min(UI.drLn||0,L.length-1),l=L[i],A=l[2],an=A&&UI.drAns!=null?A[UI.drAns]:null,w=l[0],ask=A&&!an,face=w==="p"?`<img class="dfa gp" src="${ASSET}npc_puchai.webp" alt="">`:{t:"dr_tiger",k:"dr_fourlines",a:"dr_allstyle",r:"dr_king",d:"dr_daeng",y:"dr_chai",s:"yasiri",n:"reporter"}[w]?`<img class="dfa" src="${ASSET}npc_${{t:"dr_tiger",k:"dr_fourlines",a:"dr_allstyle",r:"dr_king",d:"dr_daeng",y:"dr_chai",s:"yasiri",n:"reporter"}[w]}_face.webp" alt="" onerror="this.remove()">`:"";
  return `<div class="dsl w-${w}" aria-live="polite">${face}<div><small>${esc(DR_WHO[w])}</small><p>${esc(an?an[1]:l[1])}</p></div></div><div class="dft"><span class="dsn" aria-hidden="true">${L.map((_,q)=>`<i class="${q<=i?"on":""}"></i>`).join("")}</span>${ask?A.map((q,n)=>`<button class="btn ${n?"":"gold"}" data-act="drans" data-v="${n}">${esc(q[0])}</button>`).join(""):`${i<L.length-1?`<button class="btn dsk" data-act="drcard" data-v="skip">ข้าม</button>`:""}<button class="btn gold" data-act="drcard">${i<L.length-1?"ต่อ ▸":c.t==="talk"&&c.k!=="open"?"ขึ้นชกกัน!":"ไต่ต่อ ▸"}</button>`}</div>`;}
function drCardHTML(c){if(c.t==="story"){const q=DR_TALE[c.n];return `<div class="dsh card sto"><img class="dsp" src="${ASSET}${drTalePic(q.pic)}" alt="" onerror="this.remove()"><h3><small>เรื่องของปู่ ${DR_TALES.indexOf(c.n)+1}/${DR_TALES.length}</small>${esc(q.t)}</h3>${drSayHTML(c)}</div>`;}
  if(c.t==="talk")return `<div class="dsh card sto tlk">${drSayHTML(c)}</div>`;
  if(c.t==="out")return `<div class="dsh card"><div class="dop">${opvCv(c.k)}</div><h3>ได้${esc(OUTFITS[c.k].name)}แล้ว!</h3><p class="dn">ใส่ได้ที่หน้าตัวละคร แท็บชุด</p><div class="dft"><button class="btn gold" data-act="drcard">เยี่ยมเลย</button></div></div>`;
  return `<div class="dsh card"><h3>ฉายาใหม่ของค่าย</h3><p class="dtt">${esc(c.v)}</p><div class="dft"><button class="btn gold" data-act="drcard">ภูมิใจจัง</button></div></div>`;}
UPG_MODAL.dream=dreamHTML;
/* small still pictures of the two outfits */
function drThumbs(k){let left=0;document.querySelectorAll("canvas[data-dro]").forEach(c=>{if(c.__ok)return;const q=c.dataset.dro,f=G.F[opvWho(q)],s=f&&sheetFor({...f,outfit:q,camp:"player"});if(!s||s.complete===false||!(s.width||s.naturalWidth)){left=1;return;}const x=c.getContext("2d");x.clearRect(0,0,112,112);drawFrame(x,s,ROW.guard,0,56,107,106,false);c.__ok=1;});if(left&&(k||0)<40)setTimeout(()=>drThumbs((k||0)+1),150);}
Object.assign(ACT,{
  dreamopen:()=>{if(!dreamOn()){toast("เปิด 2 ม.ค.");return;}const D=drS(G);Object.assign(UI,{drRestAsk:0,drInfo:0,drRe:null,drSel:null,drNote:null,drLn:0,drAns:null,drCards:drWait(G),drEvs:null,drBusy:0,drHush:0});ST.ev=null;ST.cam=null;ST.free=null;if(D.was){toast(`เดือนใหม่ บันไดใหม่! เดือนก่อนถึงชั้น ${D.was.fl}`);D.was=null;save();}
    if(!D.seen){D.seen=1;if(typeof popT==="function")popT("dream_start",{feat:"dream",month:D.k,team:drTeam(G).length,best:D.best||0});}UI.modal={type:"dream"};render();drWarm(G);},
  drsel:d=>{UI.drSel=d.v;UI.drRestAsk=0;UI.drNote=null;ST.hopId=d.v;ST.hopT=performance.now();try{AU.sfx("ui");}catch(e){}render();},
  drgo:d=>{UI.drRestAsk=0;UI.drNote=null;drGo(G,d&&d.v==="live");},
  drrun:()=>{UI.drRestAsk=0;UI.drNote=null;drRun(G);},
  drskip:()=>{if(ST.ev)ST.ev.skip=1;},
  drtake:d=>drTake(G,d.v),
  drrest:()=>{const D=drS(G);if(D.bo.length&&!UI.drRestAsk&&drAwake(G,D).length){UI.drRestAsk=1;render();return;}UI.drRestAsk=0;UI.drNote=null;drRest(G);try{AU.sfx("whsoft");}catch(e){}render();},
  drinfo:()=>{UI.drInfo=UI.drInfo?0:1;UI.drRestAsk=0;render();if(UI.drInfo)drThumbs(0);},
  drre:d=>{UI.drRe=+d.v||null;UI.drInfo=0;UI.drSel=null;UI.drNote=null;ST.cam=null;render();},
  drread:d=>{UI.drInfo=0;UI.drLn=0;UI.drAns=null;UI.drCards=[{t:"story",n:+d.v,re:1}];render();},
  drans:d=>{UI.drAns=+d.v;const D=drS(G);D.ans=+d.v;try{AU.sfx("choose");}catch(e){}if(typeof popT==="function")popT("dream_answer",{feat:"dream",answer:+d.v});save();render();},
  drcard:d=>{const C=UI.drCards||[],q=C[0],D=drS(G);if(q&&(q.t==="story"||q.t==="talk")){const L=drLines(q),i=UI.drLn||0,ask=L.findIndex((l,n)=>n>=i&&l[2]&&!(n===i&&UI.drAns!=null));
      if(d&&d.v==="skip"&&ask>=0||i<L.length-1&&!(d&&d.v==="skip")){UI.drLn=d&&d.v==="skip"?ask:i+1;UI.drAns=null;try{AU.sfx("ui");}catch(e){}render();return;}}
    UI.drLn=0;UI.drAns=null;C.shift();if(q&&q.t==="talk"){(D.tk=D.tk||{})[q.k]=1;UI.drHush=1;save();}else if(q&&!q.re&&D.show){D.show.shift();if(!D.show.length)delete D.show;save();}UI.drCards=C.length?C:null;render();}});
/* the two outfits that belong to the stair: whoever had them from the old tower keeps them */
{const N={ladder:[20,15],ladgold:[40,50]};for(const k in N)if(OUTFITS[k]){OUTFITS[k].hint=`ขึ้นบันไดฝันปู่ชัยถึงชั้น ${N[k][0]}`;OUTFITS[k].need=G=>((G.dstair&&G.dstair.best)||0)>=N[k][0]||((G.ladder&&G.ladder.best)||0)>=N[k][1];}}
