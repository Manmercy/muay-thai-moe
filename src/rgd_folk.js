/* v1.91.533 (Man 24 Dec: "go, but not so many systems it gets confusing · more variety in the win/lose popups for the province champions · more chats"):
   1) RF_CH: the 16 province champions get a habit each — a short entrance before the bout, her own line on the result card, a short scene after.
   2) RF_FOLK: one folk bout per region — boxing with corded hands, the old boxing of Sakon Nakhon, blindfold boxing on nipa leaves, sea boxing on a greased log.
      First to three. No new menu, stat or currency. Once won, it is done.
   3) four more chats for each regional champion.
   First edition only for the champions' lines (later editions have other names). Ships with region.js. */
const rfN=(t,x)=>Object.assign({n:"nar",t},x||{}),rfS=(id,f,t)=>({n:id,f,l:"casual",t});
/* e: entrance · r: second try · w: she lost (result card) · l: she won (result card) · aw/al: after the bout. "@" = she speaks, otherwise narrator */
const RF_CH={
 chiangrai:{e:["แก้วกาญจน์ถือผ้าขาวขึ้นเวทีมาผืนหนึ่ง แล้วคุกเข่าเช็ดพื้นมุมตัวเองจนเงา กรรมการยืนรออยู่สามนาที","@เวทีต้องสะอาดก่อนเจ้า… ตรงนั้นด้วย ยกเท้านิดหนึ่งเน้อ","กรรมการยกเท้าให้เช็ดแต่โดยดี"],
  r:["@มาอีกแล้วเจ้า รอบที่แล้วรอยรองเท้าค่ายปี้ ข้าเจ้าขัดอยู่สองวัน"],
  w:["แพ้แล้วเจ้า… แต่พื้นยังเงาอยู่เน้อ","ศอกข้าเจ้าขาวสะอาด หมัดปี้ก็สะอาดดีเหมือนกันเจ้า"],l:["เดี๋ยวเช็ดเหงื่อให้เน้อ… บนพื้นน่ะเจ้า","ขอบคุณที่ถอดรองเท้าก่อนขึ้นเวทีเจ้า"],
  aw:["แก้วกาญจน์ยื่นผ้าขาวผืนนั้นให้ บนผ้ามีรอยรองเท้าของค่ายศิริชัยติดอยู่รอยหนึ่ง","@รอยนี้ข้าเจ้าบ่ซักเจ้า เก็บไว้ดูว่าปีหน้าต้องยืนตรงไหน"],al:["@กลับมาใหม่เน้อเจ้า ข้าเจ้าจะถูเวทีรอ"]},
 nan:{e:["น้ำผึ้งเดินมาพร้อมพี่เลี้ยงสี่สิบคน ทั้งหมดเป็นฝีพายเรือลำเดียวกัน มุมแดงแน่นจนเชือกตึง","น้ำผึ้งพูดเบามาก กรรมการต้องเอาหูไปแนบ แล้วหันมาบอก \"เขาบอกว่ารองเท้าสวย\""],
  r:["น้ำผึ้งกระซิบอะไรอีกแล้ว กรรมการแปลให้ \"เขาบอกว่าคิดถึง\""],
  w:["(กระซิบ) เก่งมากเจ้า… ","(กระซิบ) ฝีพายสี่สิบคนร้องไห้หมดแล้วเจ้า"],l:["(กระซิบ) ขอโทษเจ้า เจ็บก่อ","(กระซิบ) ฮุย… เล… ฮุย"],
  aw:["น้ำผึ้งกระซิบข้างหูคนชนะอยู่นาน แล้วเดินกลับไปหาฝีพายสี่สิบคน","ถามกันทั้งรถว่าเขาพูดอะไร ได้คำตอบว่า \"ไม่ได้ยินเลย แต่พยักหน้าไปแล้ว\""],al:["ฝีพายสี่สิบคนปรบมือให้ฝ่ายแพ้เป็นจังหวะเดียวกันเป๊ะ เหมือนกำลังพายเรือ"]},
 uttaradit:{e:["ทองดีเดินขึ้นเวทีด้วยแว่นขาหัก ถือร่มก้านหัก ในมุมมีมือถือจอแตกตั้งถ่ายคลิปอยู่","@ของหักยังใช้ได้อยู่เจ้า ท่านพระยาพิชัยดาบหักยังรบชนะเลย","แล้วเธอก็ยิ้มให้กล้องกว้างมาก ฟันขาวจนแสงสะท้อน"],
  r:["ทองดีกลับมาพร้อมเก้าอี้มุมที่เหลือสามขา เธอนั่งได้นิ่งสนิท"],
  w:["ใจยังบ่หักเจ้า! …ขาเก้าอี้หักอย่างเดียว","แพ้ก็ยังยิ้มได้เจ้า ฟันยังอยู่ครบ"],l:["ดาบหักข้างเดียวก็พอแล้วเจ้า","ชนะแล้วเจ้า! ขอถ่ายรูปก่อน จอแตกแต่ถ่ายติดเน้อ"],
  aw:["@รู้ก่อว่าท่านเคยชื่อทองดีเหมือนข้าเจ้า คนเรียกทองดีฟันขาว เพราะไม่กินหมากเหมือนคนอื่น","@ข้าเจ้าก็เลยแปรงฟันวันละห้าครั้งเจ้า"],al:["@แพ้ก็เก็บไปซ่อมเจ้า ของหักซ่อมได้ทุกอย่าง"]},
 lampang:{e:["ถึงเวลาชกแล้วม้าเหล็กยังไม่มา โฆษกประกาศว่ารถม้าของเธอติดอยู่หน้าร้านขายหญ้า ม้าไม่ยอมเดิน","สิบนาทีต่อมา ม้าเดินเข้ามาถึงข้างเวที ม้าเหล็กกระโดดลงจากหลังรถขึ้นเวทีเลย","@ขอโทษเจ้า เปิ้นหิว …เปิ้นคือม้าเน้อ บ่ใช่ข้าเจ้า"],
  r:["คราวนี้ม้าเหล็กมาตรงเวลา เพราะซื้อหญ้ามาเผื่อไว้แล้ว"],
  w:["ม้ายังพยักหน้าให้ปี้เลยเจ้า ข้าเจ้ายอมก็ได้","ถีบเสร็จแล้วเสียหลักทุกทีเจ้า ม้าก็เป็น"],l:["ม้าดีใจจนกินพวงมาลัยไปแล้วเจ้า","ถีบแบบนี้ม้าสอนเจ้า"],
  aw:["ม้าเดินเข้ามาดมเข็มขัด แล้วกินดอกไม้ของคนชนะไปครึ่งพวง","@เปิ้นชอบปี้นะเจ้า ปกติเปิ้นกินแต่ของข้าเจ้า"],al:["ม้าเอาหัวมาซบไหล่คนแพ้อยู่นาน ไม่มีใครกล้าขยับ"]},
 udon:{e:["บัวแดงเดินหาวขึ้นเวที พี่เลี้ยงถือกาแฟตามมาสองแก้ว","@ขอโทษเด้อ บัวแดงบานตอนเช้า สายกว่าสิบเอ็ดโมงกะหุบแล้ว… นี่สองทุ่มเด้อ","เธอดื่มกาแฟหมดสองแก้ว ตาเบิกขึ้นมาทันที"],
  r:["บัวแดงมาพร้อมกาแฟสี่แก้ว ตั้งใจกว่ารอบที่แล้วเท่าตัว"],
  w:["ถ้าชกตอนเจ็ดโมงเช้า บัวแดงบ่แพ้ดอก","แพ้แล้วบ้อ… งั้นไปนอนได้แล้วเนาะ"],l:["ชนะแล้วบ้อ บัวแดงนึกว่ายังฝันอยู่","กาแฟแก้วที่สองออกฤทธิ์พอดีเด้อ"],
  aw:["ตื่นเช้ามามีคนส่งรูปมาให้ เป็นบัวแดงนั่งเรือกลางทะเลบัวตอนหกโมงเช้า ยิ้มเต็มหน้า ตาสว่างแจ๋ว","\"คราวหน้ามาตอนเช้าเด้อ จะพาไปเบิ่งบัวแดงของจริง\""],al:["บัวแดงโบกมือลาแล้วเดินชนเสา เพราะหลับไปแล้วครึ่งตัว"]},
 khonkaen:{e:["ไหมแก้วขึ้นเวทีแล้วเดินตรงมาหาคู่ชก หยิบสายวัดออกมาวัดเอวกางเกงมวยให้","@กางเกงโตนี้ตัดบ่ตรงเด้อ เดี๋ยวชกเสร็จไหมแก้วแก้ให้","ระหว่างรอระฆัง เธอนั่งมัดหมี่ต่อได้อีกสองแถว"],
  r:["@กางเกงโตเก่าอยู่เบาะ? ไหมแก้วทนเบิ่งบ่ได้แล้วเด้อ"],
  w:["แพ้ได้ แต่กางเกงยับบ่ได้เด้อ","ไหมขาดกะต่อได้ เดี๋ยวไหมแก้วต่อใหม่"],l:["เข่าถี่ ๆ แบบนี้ เรียกว่าลายทอแน่นเด้อ","มา เดี๋ยวซ่อมกางเกงให้ ชกกันแล้วกะต้องดูแลกัน"],
  aw:["เช้าวันกลับ มีกางเกงมวยผ้าไหมมัดหมี่แขวนอยู่หน้าประตูห้องพัก ขอบเอวปักชื่อค่ายศิริชัย","ไม่มีใครกล้าใส่ชก เพราะสวยเกินไป"],al:["ไหมแก้วเย็บตะเข็บที่ขาดให้คนแพ้จนเสร็จ ถึงยอมลงจากเวที"]},
 buriram:{e:["ไฟดับทั้งเวที มีเสียงฟ้าร้องครืนใหญ่ แล้วสายฟ้าก็ยืนอยู่กลางเวที","ไฟติดขึ้นมา เห็นคุณลุงคนหนึ่งยืนเขย่าแผ่นสังกะสีอยู่หลังเสา","@ลุง! บอกแล้วว่าให้หลบดี ๆ เด้อ!"],
  r:["เสียงฟ้าร้องมาอีกรอบ คราวนี้คนดูทั้งสนามปรบมือให้คุณลุงก่อนนักมวย"],
  w:["ฟ้าบ่ผ่าซ้ำที่เดิมดอก… สายฟ้าลืมไป","ลุง! เสียงฟ้าร้องตอนแพ้บ่ต้องกะได้!"],l:["เปรี้ยง! …ลุง ช้าไปวินาทีหนึ่งเด้อ","หมัดเดียวบ่พอ ต้องมีเสียงประกอบด้วย"],
  aw:["คืนนั้นฟ้าร้องจริง ๆ ขึ้นมาลูกหนึ่ง สายฟ้าเอาผ้าคลุมหัวนั่งยอง ๆ อยู่ข้างเวที","@อย่าบอกไผเด้อ… สายฟ้าย่านฟ้าร้อง"],al:["คุณลุงเดินมาขอโทษที่เขย่าสังกะสีดังไป แล้วให้ลูกอมมาถุงหนึ่ง"]},
 ubon:{e:["เทียนทองเดินขึ้นเวทีช้ามาก ช้าจนเพลงเปิดตัวจบไปสองรอบ","@ยิน… ดี… ที่… ได้…","\"รู้จัก!\" คนดูทั้งสนามช่วยพูดต่อให้ เทียนทองพยักหน้าขอบคุณ …ช้า ๆ"],
  r:["@กลับ… มา…","\"แล้วเหรอ!\" คนดูตอบแทนอย่างคล่องแคล่ว"],
  w:["แพ้… แล้ว… เด้อ…","งาม… หลาย… (หมายถึงหมัดของเรา)"],l:["ค่อย ๆ… แต่… ถึง… เด้อ","ขอบ… (คนดู: คุณ!)"],
  aw:["เทียนทองให้เทียนแกะสลักเล่มเล็กมาหนึ่งเล่ม ลายละเอียดจนต้องส่องไฟดู","ถามว่าแกะนานไหม เธอเริ่มตอบตั้งแต่หน้าเวที จบตอนถึงรถพอดี \"…สาม… เดือน\""],al:["@ไว้… มา…","\"ใหม่เด้อ!\" ทั้งสนามโบกมือให้พร้อมกัน"]},
 lopburi:{e:["จ๋อทองขึ้นเวทีพร้อมลิงตัวหนึ่งเกาะหลังมา ไม่มีใครรู้ว่าลิงของใคร รวมทั้งจ๋อทอง","ลิงฉกนกหวีดกรรมการไป แล้วเป่าเริ่มยกให้เอง","@มันไม่ได้มากับฉันนะ แต่มันตัดสินแม่นดี"],
  r:["คราวนี้กรรมการผูกนกหวีดไว้กับคอสองชั้น ลิงมองแล้วหันไปหยิบหูกระต่ายแทน"],
  w:["ลิงให้เธอสิบคะแนนเต็มเลย ฉันเถียงมันไม่ลง","โดนหลอกซะเอง! นี่มันท่าของฉันนะ"],l:["หลอกซ้าย หลอกขวา แล้วกล้วยอยู่ไหนก็ไม่รู้!","ลิงยังตบมือเลย เห็นไหม"],
  aw:["ตอนขึ้นรถกลับ ผู้จัดการหากุญแจรถไม่เจอ จ๋อทองถอนหายใจแล้วเดินไปคุยกับลิงบนหลังคา","ได้กุญแจคืน แลกกับถั่วสองถุง"],al:["ลิงเดินมาวางกล้วยครึ่งลูกไว้ข้างคนแพ้ แล้วเดินจากไปเงียบ ๆ"]},
 suphan:{e:["แม่ไม้เปิดตำราเล่มหนามาวางบนเสามุม แล้วประกาศกับคนดูทั้งสนาม","@เตะแรกของฉันอยู่หน้าสี่สิบเจ็ดนะจ๊ะ ใครมีเล่มเปิดตามได้เลย","มีคนดูเปิดตามจริง ๆ สามคน"],
  r:["แม่ไม้มาพร้อมตำราเล่มสอง ปกเขียนว่า \"ฉบับแก้ไข\""],
  w:["ท่านั้นไม่มีในตำรานี่จ๊ะ! …ขอจดก่อน","หน้าสุดท้ายเขียนว่า \"แพ้ให้ไหว้\" ไหว้จ้ะ"],l:["ตรงตามหน้าเก้าสิบสองเป๊ะเลยจ้ะ","ชนะแล้วขอร้องอีแซวให้ฟังหนึ่งท่อนนะจ๊ะ"],
  aw:["แม่ไม้ขอให้คนชนะแสดงท่าเมื่อกี้ให้ดูอีกสามรอบ จดไปวาดรูปไป","@หน้านี้ฉันจะเขียนชื่อค่ายศิริชัยไว้นะจ๊ะ พิมพ์รอบหน้าส่งไปให้เล่มหนึ่ง"],al:["แม่ไม้ฉีกกระดาษให้แผ่นหนึ่ง เขียนวิธีแก้ท่าที่เพิ่งแพ้มาครบทุกขั้น"]},
 phetchaburi:{e:["หม้อแกงถือถาดขนมหม้อแกงขึ้นเวที เดินไปหากรรมการก่อนเลย","@กินก่อนไหมจ๊ะ ตาลเมืองเพชรแท้ …ฉันติดสินบนไม่นะ แค่แบ่งกันกินเฉย ๆ","กรรมการมองถาดอยู่นาน แล้วตอบเสียงเศร้า \"ผมเป็นเบาหวาน\""],
  r:["หม้อแกงกลับมาพร้อมถาดใหม่ ติดป้ายว่า \"สูตรหวานน้อย\" กรรมการน้ำตาคลอ"],
  w:["ฉันเสียใจไม่หรอก… กินหม้อแกงไหมจ๊ะ","แพ้ก็ช่างเถอะ ขนมหมดถาดแล้ว ถือว่าชนะ"],l:["เข่าหนักเหมือนถาดขนมเลยใช่ไหมจ๊ะ","ชนะแล้วแจกขนม! …กรรมการได้แค่ดมนะ"],
  aw:["คนเมืองเพชรพูดคำว่า \"ไม่\" ไว้ข้างหลัง ทั้งค่ายหัดพูดตามกันทั้งคืน \"กินไม่\" \"ง่วงไม่\" \"แพ้ไม่\"","ขากลับ ครูแดงถามว่าใครกินขนมหมดถาด ทุกคนตอบพร้อมกันว่า \"รู้ไม่!\""],al:["@แพ้แล้วต้องเติมน้ำตาลจ้ะ เอาไปสองถาดเลย"]},
 chanthaburi:{e:["มังคุดเดินมาเคาะนวมคู่ชกเบา ๆ แล้วเอียงหูฟัง เหมือนเลือกทุเรียนอยู่ในสวน","@อืม… เสียงแน่น ยังไม่สุก อีกสองยกน่าจะกำลังดีค่ะ","ข้างมุมเธอมีลังผลไม้วางซ้อนกันสูงกว่าเสาเวที"],
  r:["มังคุดเคาะนวมอีกที แล้วทำหน้าตกใจ \"สุกแล้วนี่คะ!\""],
  w:["สุกเต็มที่เลยค่ะ ฉันเคาะพลาดเอง","เปลือกหนาแล้วนะคะ ยังเจาะเข้ามาได้อีก"],l:["ยังไม่สุกจริง ๆ ด้วยค่ะ กลับไปบ่มก่อนนะคะ","เปลือกมังคุดต้องบีบให้ถูกจุดค่ะ ไม่ใช่ทุบ"],
  aw:["มังคุดยกผลไม้ให้สามลัง มีทุเรียนลูกหนึ่งเขียนไว้ว่า \"กินวันพฤหัส ก่อนเที่ยง\"","กินวันพฤหัสตอนเที่ยงครึ่ง ทุกคนเห็นตรงกันว่าควรเชื่อตั้งแต่แรก"],al:["@ผลไม้แก้ช้ำในไม่ได้นะคะ แต่อร่อย เอาไปลังหนึ่งค่ะ"]},
 chumphon:{e:["ผู้จัดการเพิ่งแกะลูกชิ้นปิ้ง ยังไม่ทันเข้าปาก มีมือหนึ่งโฉบผ่านหน้าไป เหลือแต่ไม้","@ขอบคุณค่ะ หรอยจังฮู้ …อ้าว ยังไม่ได้ให้เหรอ","นางนวลเคี้ยวลูกชิ้นขึ้นเวทีไปหน้าตาเฉย"],
  r:["คราวนี้ผู้จัดการซื้อลูกชิ้นมาสองไม้ นางนวลโฉบไปทั้งสองไม้"],
  w:["โฉบไม่ทันจริง ๆ… ขอลูกชิ้นปลอบใจได้มั้ย","แพ้แล้วหิวนิ"],l:["โฉบเดียวได้ทั้งคะแนนทั้งลูกชิ้นแหละ","ลมดีวันนี้ บินสบาย"],
  aw:["นางนวลมาส่งถึงรถ ในมือมีถุงปลาหมึกแห้งใบใหญ่ บอกว่าใช้หนี้ค่าลูกชิ้น","พอรถออก ถึงได้รู้ว่าถุงข้าวเหนียวที่วางไว้บนหลังคาหายไปแล้ว"],al:["@เอาไปไม้หนึ่งแหละ …ลูกชิ้นของผู้จัดการนั่นแหละ"]},
 surat:{e:["นางรมขึ้นเวทีมาทั้งที่ยังห่อตัวในผ้าเช็ดตัว เห็นแต่ตา","โฆษกถามว่าพร้อมไหม ผ้าเช็ดตัวพยักหน้า","@…ค่ะ"],
  r:["ผ้าเช็ดตัวผืนเดิมเดินขึ้นเวทีมา คราวนี้เปิดกว้างขึ้นนิดหนึ่ง"],
  w:["…เก่งค่ะ","…เปิดแล้วค่ะ (หมายถึงการ์ด)"],l:["…ปิดค่ะ","…ขอโทษค่ะ"],
  aw:["นางรมค่อย ๆ โผล่หน้าออกจากผ้าเช็ดตัว แล้วเริ่มพูด","เธอเล่าเรื่องฟาร์มหอย เรื่องเรือข้ามฟาก เรื่องแมวที่บ้าน ไม่หยุดเลยสี่สิบนาที หอยเปิดฝาแล้วปิดยากมาก"],al:["ผ้าเช็ดตัวยื่นมือออกมาจับมือ แล้วหดกลับเข้าไป"]},
 nakhonsi:{e:["ตะลุงไม่พูดเอง แต่ยกตัวหนังตะลุงคางยื่นขึ้นมาพูดแทน","@\"ต่อให้มาสามคนก็ชนะไม่ได้หรอกนายหัวเหอ!\" …ขอโทษนะคะ มันปากเสียค่ะ หนูไม่ได้คิดแบบนั้นเลย","ตัวหนังหันไปด่ากรรมการต่อ ตะลุงยกมือไหว้ขอโทษตามไปทีละคน"],
  r:["@\"มาแล้วเหรอนักมวยขี้แพ้!\" …ขอโทษค่ะ ขอโทษจริง ๆ ค่ะ"],
  w:["\"กรรมการลำเอียง!\" …ไม่จริงค่ะ เขาตัดสินถูกแล้วค่ะ","\"คราวหน้าเอาคืนแน่!\" …หมายถึงซ้อมเพิ่มน่ะค่ะ"],l:["\"หมัดนี้แถมให้!\" …ขอโทษค่ะ เจ็บไหมคะ","\"กลับบ้านไปเลย!\" …ขับรถดี ๆ นะคะ"],
  aw:["ตะลุงเปิดจอผ้าขาวหลังเวที แสดงให้ดูฟรีหนึ่งตอน เรื่องค่ายมวยจากเชียงใหม่บุกเมืองคอน","ตัวหนังผู้จัดการมีพุงใหญ่มาก ทุกคนหัวเราะจนตกเสื่อ ผู้จัดการไม่ขำ"],al:["@\"สม!\" …ไม่สมค่ะ คุณเก่งมากค่ะ อย่าไปฟังมันนะคะ"]},
 songkhla:{e:["สมิหลานั่งพับเพียบหวีผมอยู่กลางเวที แสงไฟส่องพอดี นักท่องเที่ยวต่อแถวถ่ายรูปสิบสองคน","@รอแป๊บนะคะ อีกสามคนก็หมดแถวแล้วค่ะ","กรรมการไปต่อแถวด้วย เป็นคนที่สิบสาม"],
  r:["สมิหลาเปลี่ยนหวีเล่มใหม่ แถวถ่ายรูปยาวกว่าเดิม"],
  w:["แพ้ได้ค่ะ แต่ผมยุ่งไม่ได้","คลื่นลูกนี้แรงจังเลยค่ะ"],l:["ผมยังไม่ยุ่งเลยค่ะ","ขอหวีผมก่อนรับเข็มขัดนะคะ"],
  aw:["@ลูบผมฉันแล้วจะได้กลับมาสงขลาอีกค่ะ …เขาว่ากันแบบนั้นนะ","ทั้งค่ายต่อแถวลูบผมกันเงียบ ๆ ครูแดงด้วย"],al:["สมิหลาหวีผมให้คนแพ้จนเรียบ แล้วส่งกลับโรงแรม"]}};
const rfFirst=G=>rgEd(G)<=1;
const rfWho=(G,d)=>REGION.oppName(G,d);
const rfL=(G,d,L)=>(L||[]).map(t=>t[0]==="@"?{n:"npc",who:rfWho(G,d),t:t.slice(1)}:rfN(t));
const rfSt=G=>{const R=G.region;return R.folk=R.folk||{won:{},tried:{},n:{}};};
/* a province belt bout with its entrance and its after-scene */
function rfBout(b,T,cb){const G0=G,dest=b.region&&b.region.dest,C=RF_CH[dest];
  if(!C||!rfFirst(G0)||b.region.local||b.region.side||b.region.series){openFight(b,cb);return;}
  const S=rfSt(G0),n=S.n[dest]||0,bg=BGIMG["rgring_"+dest]?"rgring_"+dest:"ring";S.n[dest]=n+1;try{warm(`${ASSET}rgp_${dest}_sheet.webp`);}catch(e){}
  const after=()=>{const L=G.region&&G.region.lastRes,res=L&&L.bid===b.id?L.res:null;if(!res||res==="D"){cb();return;}
    const A=rfL(G,dest,res==="W"?C.aw:C.al);playScene(A,()=>{save();cb();},{bg,look:"casual",fig:{sheet:`rgp_${dest}_sheet.webp`,win:res!=="W"}});};
  playScene(rfL(G0,dest,n?C.r:C.e),()=>openFight(b,after),{bg,look:"fight",fig:{sheet:`rgp_${dest}_sheet.webp`}});}
/* what she says when the bout is over: in her speech bubble over the ring (v1.91.561; it used to be a row on the result card, which now has to fit one screen) */
if(typeof postBubble==="function"&&!window.__rfRes){window.__rfRes=1;const _p=postBubble;
  const wrap=function(){const t=_p.apply(this,arguments);try{const U=UI.fight,r=U.F.result,d=U.b.region&&U.b.region.dest,C=d&&RF_CH[d];
    if(!C||U.b.region.local||U.b.region.side||U.b.region.series||!rfFirst(G)||r.win==="D")return t;
    if(!U.rfSay)U.rfSay=pickR(r.win==="A"?C.w:C.l,G,(r.win==="A"?"rfw_":"rfl_")+d);return U.rfSay;}catch(e){return t;}};
  postBubble=wrap;try{window.postBubble=wrap;}catch(e){}}

/* ---------- 2) four folk bouts ---------- */
const RF_FOLK={
 north:{dest:"uttaradit",cid:"baibua",bg:"bg_fair.webp",sc:"fair",name:"มวยคาดเชือก",ev:"งานปอย",
  ask:["ใบบัววิ่งมาเคาะประตูห้องพัก ในมือมีเชือกฝ้ายขดใหญ่","baibua:happy:คืนนี้มีงานปอยเจ้า! เปิ้นจัดมวยคาดเชือกแบบโบราณ พันมือด้วยเชือกแทนใส่นวม …แต่เปิ้นชกโชว์กันเบา ๆ เน้อ บ่ได้ตีกันจริง"],
  arr:["ลุงคนหนึ่งนั่งพันเชือกให้ทีละรอบ ช้าและแน่น บอกว่าสมัยก่อนพันกันเป็นชั่วโมง คนดูกินข้าวรอได้สองจาน","baibua:happy:ทองดีมารอแล้วเจ้า เชือกข้างซ้ายเปิ้นขาดครึ่งเส้นเหมือนเดิม"],
  tip:"เธอกันได้แค่สองจุด แตะจุดสีทองที่ว่างอยู่ ก่อนวงแหวนหดหมดเจ้า",hit:["เข้าเป้า! เชือกดังปั้ก","ลุงพันเชือกพยักหน้า","ใบบัวขอโทษทองดีแทนเจ้า"],miss:["วืด! เชือกหลุดไปรอบหนึ่ง","ทองดียิ้มฟันขาว","ลุงถอนหายใจ พันใหม่ให้"],
  prize:"แคบหมูถุงยักษ์ สูงเท่าเอว",
  win:{kati:"ปู่เคยพันเชือกแบบนี้ให้ดูตอนหนูเด็ก ๆ ค่ะ …หนูจำปมสุดท้ายได้ด้วยนะ",mali:"มือมะลิเหมือนมัมมี่เลยค่ะ~ มัมมี่แชมป์!",rin:"พันเชือกใช้เวลายี่สิบสามนาที ชกสองนาทีค่ะ คุ้ม",ploy:"ไม่มีนวมแล้วต้องคิดก่อนออกหมัดทุกลูก …แบบนี้ก็ดีเหมือนกัน",fah:"เท่ไหม! ถ่ายรูปยัง! ถ่ายใหม่ เมื่อกี้หลับตา!"},
  lose:{kati:"เชือกหลุดค่ะ… หนูพันเองข้างหนึ่ง อยากลองดู",mali:"แพ้เพราะมะลิมัวแต่ดูแคบหมูค่ะ~",rin:"ฉันแกะเชือกไม่ออกค่ะ …ขอกรรไกรค่ะ",ploy:"ทองดีเขาทำแบบนี้มาทั้งชีวิต แพ้แล้วไม่อายหรอก",fah:"เชือกมันลื่น! …ไม่ใช่ข้ออ้างนะ!"}},
 isan:{dest:"ubon",cid:"tabtim",bg:"bg_night_isan.webp",sc:"fair",name:"มวยโบราณ เสือลากหาง",ev:"งานบุญ",
  ask:["เสียงแคนกับกลองดังมาจากลานวัด ทับทิมโผล่มาพร้อมไมโครโฟนอันหนึ่ง","tabtim:happy:คืนนี้งานบุญเด้อ! มีมวยโบราณสกลนคร ฟ้อนไปชกไปตามจังหวะเพลง ท่าเสือลากหางกะมี …ทับทิมเป็นคนพากย์!"],
  arr:["นักมวยสองคนฟ้อนวนรอบลาน ย่างสามขุมช้า ๆ ตามเสียงแคน คนเฒ่าคนแก่ลุกขึ้นมาฟ้อนตามเป็นแถว","tabtim:happy:โอ๊ยน้อ~ มุมนั้นเทียนทองคนงามแห่งริมโขง ฟ้อนช้าคือเต่า แต่ชกบ่เคยเบาเด้อพี่น้อง!"],
  tip:"แตะตามกลองสามก้าว แล้วออกหมัดตรงจังหวะที่สี่เด้อ",hit:["โอ๊ยน้อ~ เข้าเต็ม ๆ ป้านั่งแถวหน้าหมากกระเด็น!","เสือลากหางงามหลาย หมอแคนเป่าเพี้ยนเลยเด้อ!","ฟ้อนกะงาม ชกกะโดน ผู้ใหญ่บ้านขอไปเป็นลูกสะใภ้!"],miss:["โอ๊ยน้อ~ ชกลม! ลมยังเจ็บเลยพี่น้อง!","จังหวะหนึ่งแท้ ๆ ไปฟ้อนอยู่จังหวะสาม!","เทียนทองขยับแล้ว! …ขยับอยู่ …ยังขยับอยู่ …โดนจนได้!"],
  prize:"ปลาร้าไหใหญ่ ปิดฝาแน่นสองชั้น",
  win:{kati:"ฟ้อนไปด้วยชกไปด้วย ยากกว่าไหว้ครูอีกค่ะ แต่สนุกจัง!",mali:"มะลิฟ้อนได้แล้วค่ะ~ ยายสอนเมื่อกี้ ยายเก่งกว่ามะลิเยอะเลย",rin:"ฉันนับจังหวะแคนได้ค่ะ …ยอมรับว่าเท้าขยับเอง ไม่ได้สั่ง",ploy:"ท่าเสือลากหาง ต้องต่ำแล้วรอ …เข่าพี่บ่นนิดหน่อย แต่คุ้ม",fah:"ฟ้าฟ้อนไม่เป็นนะ! …เมื่อกี้แค่เดินเซสวย ๆ"},
  lose:{kati:"หนูมัวแต่ฟังทับทิมพากย์ค่ะ ขำจนชกไม่ออก",mali:"เทียนทองช้ามาก มะลิรอจนเผลอหลับค่ะ~",rin:"เขาช้าจนฉันคำนวณผิดไปสองวินาทีเต็มค่ะ",ploy:"แพ้คนใจเย็นกว่า …ก็สมควร",fah:"แพ้เพราะเพลงมันเพราะต่างหาก!"}},
 central:{dest:"chanthaburi",cid:"alicia",bg:"bg_fair_fest.webp",sc:"fair",name:"มวยตับจาก",ev:"งานวัด",blind:1,
  ask:["อลิเซียเดินเข้ามาในห้องทั้งที่มีผ้าปิดตาคาดอยู่บนหน้าผาก","alicia:happy:ที่งานวัดมีมวยตับจากค่ะ! ปิดตาทั้งสองคน ปูใบจากแห้งไว้เต็มพื้น แล้วฟังเสียงใบไม้เอาว่าอีกฝ่ายอยู่ไหน เขาว่าทางชลบุรีฮิตมากเลยค่ะ"],
  arr:["พื้นเวทีปูใบจากแห้งเต็มไปหมด เหยียบทีดังแกรบ คนดูทั้งงานช่วยกันบอกทิศ ผิดทุกคน","alicia:happy:มังคุดปิดตาแล้วค่ะ …เธอกำลังเคาะเสาเวทีอยู่ บอกว่าเสานี้สุกแล้ว"],
  tip:"ปิดตาแล้วมองไม่เห็นนะคะ ฟังเสียง \"แกรบ\" แล้วต่อยฝั่งที่ดังครั้งสุดท้าย",hit:["โดน! …โดนมังคุดจริง ๆ ด้วย","แกรบ… ปั้ก! คนดูเฮลั่น","หูดีมากค่ะ! อลิเซียปรบมือ"],miss:["ชกเสาเวที เสาไม่ผิดอะไรเลย","ชกถูกกรรมการ กรรมการบอกว่าชินแล้ว","มังคุดกับเราเดินสวนกันไปคนละมุม"],
  prize:"ทุเรียนลูกโต เขียนไว้ว่า \"กินพรุ่งนี้\"",
  win:{kati:"หลับตาแล้วได้ยินชัดขึ้นจริง ๆ ค่ะ ได้ยินผู้จัดการเชียร์ด้วย",mali:"มะลิกอดกรรมการไปสองรอบ นึกว่าคู่ชกค่ะ~",rin:"ใบจากหนึ่งก้าวดังประมาณครึ่งวินาทีค่ะ …ฉันชอบกีฬานี้",ploy:"มองไม่เห็นก็ดี ไม่ต้องกังวลว่าใครมองเราอยู่",fah:"ฟ้าชกถูกตั้งแต่ทีแรก! …ทีแรกหลังจากชกเสา"},
  lose:{kati:"หนูเดินออกนอกเวทีไปเลยค่ะ เจอร้านลูกชิ้น",mali:"มะลิหันหลังให้มังคุดทั้งยกเลยเหรอคะ~",rin:"ฉันขอโทษเสาเวทีแล้วค่ะ",ploy:"ใครเอาขนมไปกินแถวเวที …เสียงแกรบมาจากตรงนั้นทั้งยก",fah:"ใครบอกให้ไปซ้าย! ซ้ายของใคร!"}},
 south:{dest:"songkhla",cid:"chaba",bg:"bg_pier_south.webp",sc:"pier",name:"มวยทะเล",ev:"งานชายหาด",sea:1,
  ask:["ชบามายืนหน้าประตูห้องเงียบ ๆ ในมือถือขวดน้ำมันพืช","chaba:happy:…มวยทะเล นั่งคร่อมเสาไม้กลางน้ำ ใครตกก่อนแพ้ …ขวดนี้ไว้ทาเสา ให้ลื่น"],
  arr:["เสาไม้ท่อนเดียวพาดอยู่เหนือน้ำ ชบาทาน้ำมันอย่างตั้งใจมาก ตั้งใจเกินไป","chaba:happy:…สมิหลาอยู่อีกฝั่ง เขาใส่หมวกคลุมผมมาสามชั้น"],
  tip:"…ปุ่มเดียว รอให้ปุ่มติดไฟแล้วกด คลื่นมาให้เกาะ สมิหลาเอียงให้ต่อย",hit:["สมิหลาเอียง! แต่มือจับหมวกคลุมผมไว้ก่อน","ปลาใต้เสาว่ายหนี","ชบาพยักหน้าครั้งหนึ่ง แปลว่าดีมาก"],miss:["เสาลื่นมาก ใครทาน้ำมันเนี่ย …ชบามองไปทางอื่น","เอียงไปสี่สิบห้าองศา ยังไม่ตก!","คลื่นมาพอดี ไม่ใช่ความผิดใคร"],
  prize:"ปลาหมึกแห้งพวงยาวสองเมตร",
  win:{kati:"หนูไม่ตกค่ะ! …แต่ลงจากเสายังไงคะ ผู้จัดการช่วยด้วยค่ะ",mali:"สมิหลาตกน้ำแล้วผมยังสวยอยู่เลยค่ะ~ ขี้โกง!",rin:"ทรงตัวได้เพราะจุดศูนย์ถ่วงต่ำค่ะ …เตี้ยก็มีข้อดี",ploy:"ขาหนีบเสาไว้จนชา …พรุ่งนี้ใครก็ได้ช่วยพยุงพี่ลงบันไดที",fah:"ฟ้าไม่ตก! ฟ้าไม่ต— (ตูม) …นับหลังระฆัง ไม่นับ!"},
  lose:{kati:"น้ำอุ่นกำลังดีเลยค่ะ …ขออยู่ในนี้อีกแป๊บนะคะ",mali:"มะลิตกแบบสวย ๆ ใช่ไหมคะ~",rin:"สมุดฉันเปียกค่ะ ฉันลืมว่าอยู่ในกระเป๋ากางเกง",ploy:"ตกน้ำแล้วโล่งดี …ไม่ได้เล่นอะไรแบบนี้มานานแล้ว",fah:"ปลากัดเท้าฟ้า! จริง ๆ นะ! ทำไมไม่มีใครเชื่อ!"}}};
const rfT=(L)=>L.map(t=>{const m=/^([a-z]+):([a-z]+):([\s\S]+)$/.exec(t);return m?rfS(m[1],m[2],m[3]):rfN(t);});
function rfDue(G,T){const D=ROAD_DEST[T.dest],r=D&&D.r,X=RF_FOLK[r];if(!X||!rfFirst(G)||T.local||T.series||T.folkSeen||T.cupNight)return null;const S=rfSt(G);
  if(S.won[r]||S.tried[r]===T.abs)return null;const cid=RG_CID[r],R=G.region;if(R.joined&&R.joined[cid])return null;
  return rfBelts(G,r)>=2?{r,X}:null;}
const rfBelts=(G,r)=>Object.keys((G.region.belts||{})[r]||{}).length;
const rfRide=(G,T)=>{const P=T.party||null;return roadRiders(G).filter(f=>CANON_IDS.includes(f.id)&&(!P||P.includes(f.id))&&!(f.injury>=1));};
function rfRun(T,Q,done){const {r,X}=Q,S=rfSt(G);T.folkSeen=1;S.tried[r]=T.abs;const L=rfRide(G,T);if(!L.length){done();return;}rgTouch(G,X.cid);let pick=null;
  playScene([...rfT(X.ask),rfN(`${X.name} · ชกโชว์สนุก ๆ ไม่เจ็บตัว ไม่นับสถิติ · ส่งใครดี?`,{choice:[...L.slice(0,4).map(f=>({t:`ส่ง${f.name}`,fx:()=>{pick=f.id;}})),{t:"คืนนี้ขอพักก่อน",then:[rfN("เสียงเพลงจากงานดังแว่วมาถึงห้องพักจนดึก")]}]})],()=>{
    if(!pick){save();done();return;}
    playScene(rfT(X.arr),()=>RF_GAME.open(r,pick,won=>rfAfter(T,r,X,pick,won,done)),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});},{bg:REGION.hotelBg[r],look:"casual"});}
function rfAfter(T,r,X,id,won,done){const S=rfSt(G),f=G.F[id];if(won)S.won[r]=1;for(const x of roadRiders(G))x.morale=Math.min(100,(x.morale||0)+(won?5:3));rgMeet(G,X.cid,won?2:1);add(G,id,"bond",won?2:1);save();
  playScene([rfN(won?`${f.name}ชนะ! รางวัลคือ${X.prize}`:`${f.name}แพ้ แต่คนดูปรบมือให้ดังกว่าฝ่ายชนะ`),rfS(id,won?"happy":"flustered",(won?X.win:X.lose)[id]),rfN(`ทั้งคณะหัวเราะกันจนถึงโรงแรม · กำลังใจ +${won?5:3}`)],()=>done(),{bg:X.sc==="pier"?"pier_south":"fair",look:"casual"});}
/* v1.91.573 (Man, 28 Dec: "the folk bouts, raise the pictures a little"): each region plays its own way now, on the full-height stage the other road games use. First to three, one calm tap at a time, nothing to mash
   north   corded hands: she can only cover two of three places, tap the open one
   isan    the old dance: three steps with the drum, then strike on the fourth beat
   central blindfolds on nipa leaves: tap the side that rustled last
   south   astride a greased log: hold left or right to stay up, punch when she leans */
/* 28 Dec, after playing all four (Man: "too short, make them longer and a little more fun" for the first three; the sea "confusing, make it easier"):
   first to five; from the third exchange a hit opens a second chance ("ซ้ำ!") that is pure bonus, and the corded hands come in sets of two and three;
   the sea has ONE key that lights up: a wave comes, hold on; she leans, punch. Nothing to balance. Points are kept as a score for replays */
/* v1.91.576 (Man, 28 Dec: "sea boxing doesn't read — shouldn't they be straddling it?"): the real thing is fought sitting astride a greased log. Nobody has a sitting sprite,
   so one is cut from the knee frame (thigh forward, shin hanging) without the leg she stands on; the punch and the win keep their own chest and arms on the same seat.
   h hem of the shorts · x middle of the seat · c top of the shorts · l/t where the raised leg starts · s left edge of its shin · p, w: [cut, dx, dy] of the punch and win frames */
const RF_SEAT={kati:{h:91,x:66,c:81,l:74,t:77,s:74,p:[87,5,-6],w:[82,-3.5,-1]},mali:{h:92,x:62,c:82,l:71,t:78,s:70,p:[88,2,-6],w:[83,-4.5,-1]},rin:{h:96,x:66,c:84,l:74,t:79,s:74,r:92,p:[90,1.5,-6],w:[88,-8,-4]},
 ploy:{h:93,x:66,c:83,l:75,t:75,s:75,p:[87,5,-4],w:[83,-3,0]},fah:{h:93,x:60,c:83,l:70,t:76,s:68,p:[87,-1.5,-4],w:[81,-7.5,2]},op:{h:92,x:59,c:79,l:71,t:73,s:68,p:[86,-4.5,-7],w:[82,-10.5,-3]}};
const RF_ROPE={kati:{10:[[67.5,74],[92.5,69.5]],11:[[68,65],[96,60]],12:[[69.5,66.5],[96,60]],13:[[68.5,74],[93.5,71]],30:[[68,75],[90,71]],31:[[75,75],[100.5,70.5]],32:[[111.5,66.5],[55,75.5]],33:[[64.5,75],[85,71]],52:[[33,43],[95.5,43]],53:[[99,38],[33,43]]},
 mali:{10:[[63.5,72],[86.5,70]],11:[[62,65.5],[89.5,61]],12:[[63.5,66],[88.5,61]],13:[[63.5,72.5],[86.5,71]],30:[[61.5,73],[85.5,71]],31:[[71.5,74],[97.5,69]],32:[[108,66],[54.5,75]],33:[[61,74],[85,71]],52:[[30,42.5],[91,40.5]],53:[[28.5,41],[95.5,38.5]]},
 rin:{10:[[70,77],[95.5,70.5]],11:[[68.5,73],[97.5,67.5]],12:[[70,75.5],[98,70.5]],13:[[71.5,73],[98,68.5]],30:[[74,78.5],[91.5,76.5]],31:[[74,77],[102.5,69.5]],32:[[113,67]],33:[[73,80],[92,76]],52:[[49,57],[101.5,57.5]],53:[[38.5,46],[102,44]]},
 ploy:{10:[[65,74.5],[92.5,68.5]],11:[[67.5,66.5],[95,61.5]],12:[[67.5,65.5],[94,59]],13:[[68.5,75.5],[93,69]],30:[[67.5,75.5],[90,72.5]],31:[[74.5,74.5],[99.5,70]],32:[[112,68]],33:[[65.5,76],[88,73.5]],52:[[30.5,42.5],[95.5,42.5]],53:[[99.5,38],[31.5,42.5]]},
 fah:{10:[[65,74.5],[89,69]],11:[[65.5,68.5],[92,62]],12:[[65,68],[92,62.5]],13:[[69,75],[91.5,69]],30:[[65,74.5],[87,73.5]],31:[[70,75],[96,67.5]],32:[[55.5,75],[105,63]],33:[[65.5,75.5],[86.5,71.5]],52:[[32.5,45],[95,43]],53:[[30.5,43.5],[96.5,37.5]]},
 op:{10:[[62,70],[90,71]],11:[[60,67],[90,64]],12:[[64,70],[90,67]],13:[[64,70],[91.5,68.5]],30:[[58,77],[83,76]],31:[[63,72],[97,68]],32:[[60,70],[106,64]],33:[[64,76],[89,75]],52:[[28.5,42],[96.5,46]],53:[[29.5,38],[101.5,39]]}};
Object.assign(FXN,{fktum:(D,t)=>{SV.tum(D,t,.3);SV.ting(D,t+.01,.06,1);},fkbig:(D,t)=>{SV.tum(D,t,.42);SV.ching(D,t,.12);},
 fkleaf:(D,t)=>{for(let i=0;i<5;i++)SV.n(D,t+i*.045,"bandpass",2600+i*260,1.6,.13-.015*i,.04);},fkcrisp:(D,t)=>{for(let i=0;i<3;i++)SV.n(D,t+i*.1,"highpass",5200,.7,.05,.03);},
 fkrope:(D,t)=>{SV.n(D,t,"bandpass",900,.9,.4,.07);SV.wood(D,t,.24,0);SV.tum(D,t+.02,.26);},fkcreak:(D,t)=>{SV.o(D,t,"sawtooth",150,.03,.03,.22,110);SV.wood(D,t+.1,.05,0);}});
/* v1.91.576 (Man, 28 Dec: "music, effects, sound, scenes — varied? do they fit?"): each bout has its own tune on the road-music engine, its own hit and its own miss.
   north a festival drum and a pi nae · isan the four beats of the bout ARE the song (the game reads the song's clock) · central next to nothing while you listen, a ranat when it lands · south in six, rocking like the log */
Object.assign(RMS,{
 fknorth:{bpm:126,sw:.1,v:1.55,sc:"c",vo:"plk",ch:"C C Am Am F G Am C",
  ld:"g5 . e5 . d5 e5 g5 . | a5 - g5 e5 d5 - - . | c5 . d5 e5 g5 . e5 d5 | c5 - a4 . c5 - - . | a5 . c6 a5 g5 . e5 . | g5 a5 g5 e5 d5 - - . | e5 . d5 c5 a4 . c5 d5 | c5 - - . c5 . . .",
  f({e,b,t,h,H,D,c,m}){if([0,3,6].includes(e))SV.tum(D,t,e?.2:.4);if(e===0)SV.kick(D,t,.4);if(e===4)SV.ching(D,t,.1);if([2,5,7].includes(e))SV.chap(D,t,.05);if(e===0||e===4)SV.bas(D,t,c[0]+(e?7:0),.24,h*2.6);if(e%2)SV.plk(D,t,c[1+e%3],.06,.4);
   if(H>0){SV.shk(D,t,.04);if(e===2||e===6)SV.clap(D,t,.1);}if(H>1&&b%2&&e>4)SV.tum(D,t+h/2,.2);if(m){SV.reed(D,t,m[0],.13,Math.max(.18,m[1]*h*.95));if(H>1)SV.plk(D,t,m[0]+12,.08,.3);}}},
 fkisan:{bpm:92,sw:0,v:1.5,sc:"a",vo:"plk",ch:"Am Am C G Am Em G Am",
  ld:"a4 . c5 . d5 . e5 . | g5 . e5 . d5 . a4 . | c5 . d5 . e5 . g5 . | e5 . d5 . c5 . g4 . | a5 . g5 . e5 . a5 . | g5 . e5 . d5 . e5 . | d5 . e5 . g5 . d5 . | c5 . g4 . c5 . a4 .",
  f({e,b,t,h,H,D,c,m}){const S=RF_GAME.st;if(S&&S.phase==="play"&&S.c0!=null&&t<S.c0-.03){SV.wood(D,t,e%2?.05:.11,e%2===0);return;}/* counting in: no drum before the first step */if(e===0||e===2||e===4){SV.tum(D,t,.4);SV.ting(D,t+.01,.09,e===4);}if(e===6){SV.tum(D,t,.62);SV.kick(D,t,.5);SV.ching(D,t,.18);}if(e%2)SV.shk(D,t,.04);if(e===0)SV.bas(D,t,c[0],.3,h*5);if(e===6)SV.bas(D,t,c[0]+12,.26,h*1.4);
   if(e%2)c.slice(1).forEach(k=>SV.o(D,t,"square",scHz(k+12),.013,.012,h*.8));if(m){SV.plk(D,t,m[0],.24,.5);if(H>0)SV.plk(D,t+h,m[0],.1,.25);if(H>1)SV.plk(D,t,m[0]+12,.1,.3);}}},
 fkcentral:{bpm:100,sw:0,v:1.4,sc:"c",vo:"mal",ch:"C Am F G C Am G C",
  ld:"g5 a5 c6 a5 g5 e5 d5 e5 | g5 - e5 . g5 - - . | a5 g5 e5 g5 a5 c6 d6 c6 | a5 - g5 . d5 - - . | e5 g5 a5 g5 e5 d5 c5 d5 | e5 - c5 . a4 - - . | d5 e5 g5 e5 d5 c5 a4 g4 | c5 - - . c5 . . .",
  f({e,b,t,h,H,D,c,m}){if(e===0||e===1)SV.o(D,t,"sine",e?64:72,H<0?.34:.2,.012,.2,44);/* a heart in the dark */if(H<0){if(b%2&&e===5)[4100,4300].forEach((f,i)=>SV.o(D,t+i*.05,"sine",f,.007,.004,.06));return;}
   if(e===0)SV.ching(D,t,.1);if(e===4)SV.chap(D,t,.08);if(e===0||e===4)SV.bas(D,t,c[0]+(e?7:0),.26,h*2.4);if([2,5,6].includes(e))SV.tum(D,t,.2);if(e%4===2)SV.ting(D,t,.1);if(m){SV.mal(D,t,m[0],.22);SV.mal(D,t+h/2,m[0]-12,.09);if(H>1)SV.mal(D,t,m[0]+12,.1);}}},
 fksouth:{bpm:132,bar:6,sw:0,v:1.75,sc:"d",vo:"mal",ch:"Dm C Dm Am Dm F C Dm",
  ld:"d5 - f5 e5 - d5 | c5 - d5 e5 - . | f5 - a5 g5 - f5 | e5 - - a4 - . | a5 - a5 g5 - f5 | a5 - f5 c5 - f5 | g5 f5 e5 d5 e5 c5 | d5 - - d5 - .",
  f({n,e,b,t,h,H,D,c,m}){if(e===0){SV.bas(D,t,c[0],.34,h*2.4);SV.tum(D,t,.32);}if(e===3){SV.bas(D,t,c[0]+7,.22,h*2.2);SV.tum(D,t,.18);}if(e===2||e===5)SV.ting(D,t,.12,e===5);if(e===1||e===4)c.slice(1).forEach(k=>SV.ep(D,t,k,.045,h));if(e===0&&b%2===0)SV.n(D,t,"bandpass",520,.6,.07,1.5,1300,.5);/* a wave */
   if(H>0){SV.shk(D,t,.05);if(e===3)SV.clap(D,t,.12);if(e===0||e===3)SV.kick(D,t,.34);}if(m){SV.reed(D,t,m[0],.15,Math.max(.18,m[1]*h*.96));if(H>0)SV.mal(D,t,m[0]+12,.09);}}}});
for(const k of ["fknorth","fkisan","fkcentral","fksouth"]){const T=RMS[k];T.C=T.ch.split(" ").map(x=>FM_CH[x]);T.N=scP(T.ld);T.bar=T.bar||8;}
Object.assign(FXN,{
 fktiger(D,t){SV.tum(D,t,.55);SV.o(D,t,"sawtooth",210,.1,.02,.34,62);SV.n(D,t+.02,"bandpass",420,1.2,.24,.3,160,.02);SV.n(D,t,"highpass",3000,.7,.12,.05);},
 fkthud(D,t){SV.kick(D,t,.6);SV.n(D,t,"lowpass",700,.8,.4,.09);for(let i=0;i<6;i++)SV.n(D,t+.03+i*.04,"bandpass",2400+i*320,1.5,.15-.02*i,.05);},
 fkslap(D,t){SV.n(D,t,"bandpass",1900,1.1,.6,.05);SV.kick(D,t,.34);SV.n(D,t+.05,"bandpass",800,.7,.2,.24,2800,.01);for(let i=0;i<3;i++)SV.o(D,t+.09+i*.05,"sine",800+i*330,.04,.002,.05,1500);},
 fkpost(D,t){SV.n(D,t,"bandpass",700,.8,.16,.12,2200,.03);SV.wood(D,t+.13,.34,0);SV.wood(D,t+.2,.14,0);},
 fkoh(D,t){SV.n(D,t+.1,"bandpass",760,.9,.13,.7,380,.08);[300,360,430].forEach((f,i)=>SV.o(D,t+.1+i*.02,"triangle",f,.03,.07,.55,f*.72));}});
const FK_HIT={north:"fkrope",isan:"fktiger",central:"fkthud",south:"fkslap"},FK_MISS={north:"miss",isan:"miss",central:"fkpost",south:"fkcreak"};
const RF_GAME={st:null,get NEED(){return 5+mgK();},el(){return document.getElementById("rgfolk");},
 css(){if(document.getElementById("rgfolk-css"))return;const s=document.createElement("style");s.id="rgfolk-css";s.textContent=`
#rgfolk .rmhud img{object-fit:cover;object-position:50% 12%}#rgfolk .rmhud .sp{display:grid;gap:3px;line-height:1.1}#rgfolk .rmhud .r{text-align:right;justify-items:end}#rgfolk .rmhud .sp b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
#rgfolk .fkop{flex:none;width:40px;height:40px;background:#1a1230 -24px -92px/338px auto no-repeat;transform:scaleX(-1);box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a}#rgfolk .fpip{display:inline-flex;gap:4px}#rgfolk .fpip i{width:min(12px,2.6vw);height:9px;background:#3a2f55;box-shadow:0 0 0 2px #0c0818}#rgfolk .fpip i.on{background:#ffd34d}#rgfolk .fpip.b i.on{background:#ff6b6b}#rgfolk .fpip i.new{animation:rmst .4s steps(6) both}
#rgfolk .fkcom{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:9px;align-items:center;max-width:560px;margin:0 auto;padding:6px 10px 6px 6px;background:rgba(18,11,34,.86);box-shadow:0 0 0 2px #0c0818,0 0 0 4px #6b5a9a;pointer-events:none}#rgfolk .fkcom[hidden]{display:none}#rgfolk .fkcom img{width:42px;height:42px;flex:none;object-fit:cover}#rgfolk .fkcom p{margin:0;font-size:15px;line-height:1.35;min-height:2.7em;display:grid;align-items:center}
#rgfolk .rmctl .btn{touch-action:none;user-select:none;-webkit-user-select:none}#rgfolk .rmctl .btn.on{filter:brightness(1.35)}#rgfolk .rmpan:has(.rmstar) h3{padding:0 46px}@media (max-height:480px){#rgfolk .rmpan:has(.rmstar){display:flex;align-items:center;justify-content:center;gap:14px;padding:6px 54px 6px 12px;bottom:6px;min-height:46px;box-sizing:border-box}#rgfolk .rmpan:has(.rmstar) h3{padding:0;font-size:17px}#rgfolk .rmpan .rmstar i{width:24px;height:24px}}@media (max-height:560px){#rgfolk .fkcom p{min-height:0;font-size:14px}#rgfolk .fkcom img{width:32px;height:32px}}`;document.head.appendChild(s);},
 open(r,id,done){this.css();const el=RMK.shell("rgfolk"),X=RF_FOLK[r],c=document.createElement("div");c.className="fkcom";c.innerHTML=`<img src="${faceSrc(X.cid,"happy","casual")}" alt=""><p aria-live="polite"></p>`;el.querySelector(".rmst").appendChild(c);
  this.st={r,id,done,X,a:0,b:0,n:0,sc:0,cs:0,phase:"intro",txt:X.tip,dir:0,P:[],me:r==="north"||r==="south"?img(spriteFile(id+"_sheet")):sheetFor(G.F[id]),op:img(`rgp_${X.dest}_sheet.webp`)};img(X.bg);
  el.onclick=e=>{const b=e.target.closest("[data-rf]");if(!b||!this.st)return;const a=b.dataset.rf;if(a==="go")this.turn();else if(a==="again"){Object.assign(this.st,{a:0,b:0,n:0,z:null,sc:0,cs:0});this.turn();}else if(a==="end")this.close();};
  el.onpointerdown=e=>{const S=this.st,k=e.target.closest("[data-fk]");if(!S||S.phase!=="play")return;if(k){e.preventDefault();this.key(k.dataset.fk);}else if(e.target.closest(".rmst")){e.preventDefault();const q=RMK.q(this,".rmst").getBoundingClientRect();this.touch(e.clientX-q.left,e.clientY-q.top);}};
  el.onpointerup=el.onpointercancel=()=>{if(this.st)this.st.dir=0;};el.oncontextmenu=e=>e.preventDefault();
  if(!this.kd){this.kd=e=>{const S=this.st;if(!S||S.phase!=="play")return;const k=e.key,m=S.r==="south"?{" ":"0",Enter:"0"}:S.r==="isan"?{" ":"0",Enter:"0"}:S.r==="north"?{ArrowUp:"0",ArrowRight:"1",ArrowDown:"2",1:"0",2:"1",3:"2"}:{ArrowLeft:"0",ArrowUp:"1",ArrowDown:"1",ArrowRight:"2",1:"0",2:"1",3:"2"};if(m[k]==null)return;e.preventDefault();if(!e.repeat)this.key(m[k]);};
   this.ku=e=>{if(this.st&&/^Arrow/.test(e.key))this.st.dir=0;};document.addEventListener("keydown",this.kd);document.addEventListener("keyup",this.ku);}
  this.st.nt=RMU.nt;RMU.nt=0;RMU.H=0;RMK.music(this.st,"rm_fk"+r);this.draw();RMK.loop(this);},
 pips(n,c){const S=this.st;return `<em class="fpip ${c}" aria-label="${n}/${this.NEED}">${Array.from({length:this.NEED},(_,i)=>i).map(i=>`<i class="${i<n?"on":""}${i===n-1&&S.fresh===c?" new":""}"></i>`).join("")}</em>`;},
 say(t){const S=this.st,p=RMK.q(this,".fkcom p");S.txt=t;if(p)p.textContent=t;},
 hud(){const S=this.st;RMK.hud(this,`<img src="${faceSrc(S.id,S.mood||"happy")}" alt=""><span class="sp"><b>${esc(G.F[S.id].name)}</b>${this.pips(S.a,"a")}</span><span class="sp r"><b>${esc(rfWho(G,S.X.dest).split(" ")[0])}</b>${this.pips(S.b,"b")}</span><i class="fkop" style="background-image:url(${ASSET}rgp_${S.X.dest}_sheet.webp)"></i>`);},
 draw(){const S=this.st;if(!S)return;const X=S.X,c=RMK.q(this,".fkcom");this.hud();c.hidden=S.phase==="intro"||S.phase==="end";
  if(S.phase==="intro"){RMK.pan(this,`<h3>${esc(X.name)}</h3>`+RMK.who(X.cid,"happy",X.tip)+`<p class="center meta">ใครได้ ${this.NEED} แต้มก่อนชนะ</p>`);RMK.ctl(this,`<button class="btn primary" data-rf="go">เริ่ม ▸</button>`);}
  else if(S.phase==="end"){const win=S.a>=this.NEED;RMK.pan(this,`<h3>${win?(X.sea?"ตูม! สมิหลาตกน้ำแล้ว!":"ชนะแล้ว!"):(X.sea?"ตูม! เราตกน้ำก่อน!":"ครั้งนี้แพ้ แต่คนดูขอให้แก้มือ")}</h3>${RMK.stars(win?S.b<2?3:S.b<this.NEED-1?2:1:0)}<div class="res"><span>${S.a} : ${S.b}</span><span>คะแนน ${S.sc}</span></div>`);
   RMK.ctl(this,win?`<button class="btn primary" data-rf="end">${MGR.on?"เสร็จแล้ว ▸":"ไปรับรางวัล ▸"}</button>`:`<button class="btn" data-rf="end">พอแค่นี้</button><button class="btn primary" data-rf="again">ขอแก้มือ</button>`);}
  else{RMK.pan(this,"");const B=(L)=>L.map(([k,t,l])=>`<button class="btn" data-fk="${k}"${l?` aria-label="${l}"`:""}>${t}</button>`).join("");
   RMK.ctl(this,S.r==="north"?B([["0","บน"],["1","ตรงกลาง"],["2","ล่าง"]]):S.r==="isan"?`<button class="btn primary" data-fk="0" id="fkb">แตะตามกลอง</button>`:S.r==="central"?B([["0","◀ ซ้าย"],["1","ตรงกลาง"],["2","ขวา ▶"]]):`<button class="btn" data-fk="0" id="fkb">รอ…</button>`);}},
 /* ---------- one exchange ---------- */
 turn(){const S=this.st;if(!S)return;const first=S.phase!=="play"&&S.phase!=="show";S.n++;RMU.H=S.r==="central"?-1:S.r==="south"?0:Math.min(2,Math.ceil(Math.max(S.a,S.b)/2));S.phase="play";S.t=0;S.act=null;S.fresh=null;S.mood="happy";const K=mgK(),n=S.n+K*2;
  if(S.r==="north"){const z=[0,1,2].filter(q=>q!==S.z);S.z=z[Math.floor(Math.random()*2)];S.open=0;S.wait=.28+Math.random()*.42;S.lim=Math.max(.9-.06*K,1.3-.08*(n-1));S.set=n<2?1:n<4?2:3;S.ch=0;S.feint=S.set===1&&n>=2&&Math.random()<.55;if(first)this.say("รอดูว่าเธอเปิดตรงไหน…");}
  if(S.r==="isan"){S.beat=Math.max(.41-.02*K,.54-.02*(n-1));S.t=-S.beat*1.4;S.c0=null;if(RMU.on()&&AU.ctx.state==="running"){/* the song starts a bar where the first step falls */RMS.fkisan.bpm=AU.tempo=60/S.beat;if(RMU.m===AU.mode){RMU.n=Math.ceil(RMU.n/8)*8+5;S.c0=AU.next+S.beat*1.5;}else S.c0=AU.next+S.beat*4;S.t=AU.ctx.currentTime-S.c0;}S.good=0;S.hit=[0,0,0,0,0];S.two=n>=3;S.k=-1;if(first)this.say("ย่าง… ย่าง… ย่าง… ตี!");}
  if(S.r==="central"){const L=Math.min(4,2+Math.floor(n/2));S.seq=[];for(let i=0;i<L;i++){let q;do q=Math.floor(Math.random()*3);while(q===S.seq[i-1]);S.seq.push(q);}S.gap=Math.max(.42-.03*K,.6-.04*(n-1));S.i=-1;S.t=-.25;S.guess=0;S.sec=0;S.rip=[];S.crisp=n>=3&&Math.random()<.6?[0,1,2].filter(q=>q!==S.seq[L-1])[Math.floor(Math.random()*2)]:-1;this.say("ฟังเสียงใบจาก…");}
  if(S.r==="south"){if(first){S.th=0;S.ev="";S.evn=0;this.say("รอให้ปุ่มติดไฟ…");}S.nx=.45+Math.random()*.6;S.hot=0;S.early=0;}
  if(first){this.draw();RMK.go(this,"ชก!");}else{this.hud();this.lock(false);}},
 lock(v){const e=RMK.q(this,".rmctl");if(e&&this.st.r!=="south")e.querySelectorAll("button").forEach(b=>b.disabled=v);},
 touch(X,Y){const S=this.st;if(S.r==="isan")this.key("0");else if(S.r==="north"&&S.zp){let b=0,d=1e9;S.zp.forEach((p,i)=>{const q=Math.abs(p[1]-Y);if(q<d){d=q;b=i;}});this.key(String(b));}else if(S.r==="central")this.key(String(X<S.W*.36?0:X>S.W*.64?2:1));else if(S.r==="south")this.key("0");},
 key(k){const S=this.st;if(!S||S.phase!=="play")return;
  if(S.r==="north"){if(!S.open)return;/* a tap before anything is open costs nothing */S.pick=+k;if(+k===S.z&&++S.ch<S.set){const p=S.zp[S.z];this.mini(p[0]+10,p[1],`หมัด ${S.ch}!`);const o=S.z;S.z=[0,1,2].filter(q=>q!==o)[Math.floor(Math.random()*2)];S.t=0;S.lim=Math.max(.72,S.lim*.86);return;}this.grade(+k===S.z);}
  else if(S.r==="isan"){if(S.two&&S.hit[3]&&!S.hit[4]){const d=S.t-S.beat*3.5;if(d<-S.beat*.42)return;S.hit[4]=1;if(Math.abs(d)<.2)this.bonus(S.bx0,S.by0);this.grade(true);return;}let i=Math.round(S.t/S.beat);if(i<0||i>3||S.hit[i])return;const d=S.t-i*S.beat,a=Math.abs(d);if(a>.27)return;S.hit[i]=1;
   if(i<3){const g=a<.15;if(g)S.good++;RMK.pop(this,S.fx[i][0],S.fx[i][1]-34,g?"งาม!":d>0?"ช้าไปนิด":"เร็วไปนิด",g?"p":"m");RMK.sfx(g?"whrise"+i:"ui");if(g)RMK.burst(S,S.fx[i][0],S.fx[i][1],8,["#ffd34d","#ff9a3a","#fff3b0"],120,220,.6,5);}
   else{const ok=a<=.16+.03*S.good;if(ok&&S.two){this.mini(S.bx0,S.by0,"ตี!");return;}this.grade(ok);}}
  else if(S.r==="central"){if(!S.guess)return;S.pick=+k;const T=S.seq[S.seq.length-1],ok=+k===T;if(S.sec){if(ok)this.bonus(S.sp[T][0],S.sp[T][1]-60);this.grade(true);return;}if(ok&&S.n>=3){const q=S.sp[T];this.mini(q[0],q[1]-60,"โดน!");S.sec=1;S.guess=0;S.sq=[0,1,2].filter(z=>z!==T)[Math.floor(Math.random()*2)];S.st0=S.t+.34;return;}this.grade(ok);}
  else{if(S.hot>0){const ev=S.ev,q=S.hot/S.hot0;S.hot=0;if(ev==="wave"){S.sc+=q>.5?40:20;S.hug=performance.now();S.nx=S.t+.5+Math.random()*.4;RMK.pop(this,S.ax,S.ly-130,q>.5?"เกาะแน่น!":"ทันพอดี!","g");RMK.sfx("rgwave");RMK.sfx("whrise2");this.say("คลื่นผ่านไปแล้ว");}else if(ev==="more"){this.bonus(S.bx-20,S.ly-90);this.grade(true);}else if(S.n>=4&&Math.random()<.6){this.mini(S.bx-14,S.ly-90,"โดน!");S.ev="more";S.hot0=S.hot=.62;}else this.grade(true);}
   else if(S.hot<=0){S.early=(S.early||0)+1;S.th=(S.early%2?-1:1)*.34;S.nx=Math.max(S.nx,S.t+.45);RMK.sfx("fkcreak");RMK.pop(this,S.ax,S.ly-120,"ยังก่อน!","m");if(S.early>=3){S.early=0;this.grade(false);}}}},
 /* a hit inside the exchange: felt at once, the point comes with the last one */
 mini(X,Y,t){const S=this.st;S.mini=performance.now();S.mx=X;S.my=Y;S.sc+=30;RMK.pop(this,X,Y-46,t,"p");RMK.stop(this,38);RMK.punch(this,.6);RMK.sfx(FK_HIT[S.r]);RMK.sfx("whrise"+(2+(S.ch||1)*2));RMK.burst(S,X,Y,12,["#ffd34d","#fff","#ff9a3a"],240,380,.5,7);try{buzz(10);}catch(e){}},
 bonus(X,Y){const S=this.st;S.sc+=50;S.bon=1;RMK.pop(this,X,Y-70,"ซ้ำ! +50","p big");RMK.burst(S,X,Y,20,["#ffd34d","#fff","#ff5a5a"],320,420,.7,8);RMK.sfx("whrise8");},
 grade(ok){const S=this.st;if(!S||S.phase!=="play")return;S.phase="show";S.act={ok,t:performance.now()};if(ok){S.a++;S.cs++;S.sc+=100+Math.min(5,S.cs-1)*20;}else{S.b++;S.cs=0;}S.fresh=ok?"a":"b";S.mood=ok?"happy":"surprised";S.cheer=ok?1:.45;
  const L=ok?S.X.hit:S.X.miss;this.say(L[((ok?S.a:S.b)-1)%L.length]);this.hud();this.lock(true);if(ok&&S.cs>1)RMK.pop(this,(S.W||380)/2,(S.H||560)*.3,`ต่อเนื่อง ×${S.cs}`,"g");if(ok){RMK.punch(this,1.1);RMK.stop(this,60);}else RMK.jolt(this);RMK.sfx(ok?FK_HIT[S.r]:FK_MISS[S.r]);RMK.sfx(ok?"rgcrowd":"fkoh");if(S.r!=="isan")RMU.H=S.r==="central"?1:Math.min(2,Math.ceil(Math.max(S.a,S.b)/2));try{buzz(ok?18:8);}catch(e){}
  S.to=setTimeout(()=>{if(this.st!==S)return;if(S.a>=this.NEED||S.b>=this.NEED)this.finish();else this.turn();},S.r==="central"?(ok?900:1100):ok?640:760);},
 finish(){const S=this.st,win=S.a>=this.NEED;S.phase="out";RMU.H=2;S.fin=0;S.dir=0;S.cheer=1;this.lock(true);RMK.ctl(this,"");RMK.q(this,".rmctl").innerHTML=`<button class="btn" disabled>…</button>`;if(S.X.sea)RMK.sfx("fkcreak");else RMK.sfx(win?"win":"lose");},
 skip(){},
 step(dt,now){const S=this.st;S.dt=dt;S.cheer=Math.max(0,(S.cheer||0)-dt*.8);
  if(S.phase==="out"){const f0=S.fin;S.fin+=dt;if(S.X.sea&&f0<.62&&S.fin>=.62){const x=S.a>=this.NEED?S.bx:S.ax;RMK.sfx("rgsplash");RMK.sfx("kd");RMK.burst(S,x,S.wy,46,["#e8f7ff","#9be0ff","#5fb4e0"],420,620,1.1,9);RMK.pop(this,x,S.wy-60,"ตูม!","p big");}if(S.fin>1.35){S.phase="end";this.draw();RMK.sfx(S.a>=this.NEED?"level":"ui");}return;}
  if(S.r==="south"&&(S.phase==="play"||S.phase==="show"))this.sea(dt,now);
  if(S.phase!=="play")return;const t0=S.t;S.t+=dt;if(S.r==="isan"&&S.c0!=null){if(RMU.on()&&AU.ctx.state==="running")S.t=AU.ctx.currentTime-S.c0;else S.c0=null;}
  if(S.r==="north"){if(!S.open){if(S.t>=S.wait){S.open=1;S.t=0;RMK.sfx("tick");this.say("ช่องว่างมาแล้ว!");}}else{if(S.feint&&S.t>.36){S.feint=false;S.z=[0,1,2].filter(q=>q!==S.z)[Math.floor(Math.random()*2)];S.t=0;RMK.sfx("tick");this.say("หลอกนี่! เปลี่ยนช่องแล้ว!");}if(S.t>S.lim){S.pick=-1;this.grade(false);}}}
  else if(S.r==="isan"){const k=Math.floor(S.t/S.beat);if(S.t>=0&&k>S.k&&k<=3){S.k=k;S.bt=now;if(!RMU.on())RMK.sfx(k===3?"fkbig":"fktum");}const b=document.getElementById("fkb"),h=S.t>S.beat*2.45;if(b&&h!==S.hb){S.hb=h;b.classList.toggle("hot",h);b.textContent=h?S.two?"ตี แล้วซ้ำ!":"ออกหมัด!":"แตะตามกลอง";}if(S.two&&S.hit[3]){if(S.t>S.beat*3.5+.24)this.grade(true);}else if(S.t>S.beat*3+.3)this.grade(false);}
  else if(S.r==="central"&&S.sec){if(!S.guess&&S.t>=S.st0){const q=S.sp[S.sq];S.seq.push(S.sq);S.i=S.seq.length-1;S.guess=1;S.g0=S.t;S.rip.push({q:S.sq,t:now});RMK.sfx("fkleaf");RMK.pop(this,q[0],q[1]-46,"แกรบ! ซ้ำ!","p");RMK.burst(S,q[0],q[1],12,["#ffd34d","#a8944a","#c9b25a"],170,320,.7,6);}if(S.guess&&S.t-S.g0>1.05)this.grade(true);}
  else if(S.r==="central"){const L=S.seq.length;if(S.i<L-1&&S.t>=S.gap*(S.i+1)){S.i++;const q=S.sp[S.seq[S.i]];S.rip.push({q:S.seq[S.i],t:now});RMK.sfx("fkleaf");RMK.pop(this,q[0],q[1]-46,"แกรบ","p");RMK.burst(S,q[0],q[1],9,["#c9b25a","#a8944a","#7d6c34"],130,320,.7,6);}
   else if(S.i===L-1&&S.crisp>=0&&S.t>=S.gap*L-.12){const q=S.sp[S.crisp];S.crisp=-1;RMK.sfx("fkcrisp");RMK.pop(this,q[0],S.H-70,"กรุบ กรุบ (คนดูกินแคบหมู)","m");}
   if(S.i===L-1&&!S.guess&&S.t>=S.gap*L-.2){S.guess=1;S.g0=S.t;this.say("อยู่ฝั่งไหน! ต่อยเลย!");}
   if(S.guess&&S.t-S.g0>1.9){S.pick=-1;this.grade(false);}}},
 /* the log: one key, two things that light it. ev: wave (hold on) · lean (punch) · more (once more, bonus). No event is ever hidden: the picture, the word on the key and the ring say the same */
 sea(dt,now){const S=this.st;S.th=(S.th||0)*(1-3.2*dt);const b=document.getElementById("fkb");
  if(S.phase==="play"){if(S.hot>0){S.hot-=dt;if(S.hot<=0){if(S.ev==="more")this.grade(true);else if(S.ev==="wave"){S.th=-.95;RMK.sfx("rgsplash");RMK.burst(S,S.ax,S.ly,30,["#e8f7ff","#9be0ff"],320,520,.9,8);this.grade(false);this.say("โดนคลื่น! คราวหน้ารีบเกาะ");}else{S.oj=now;S.th=-.7;this.grade(false);this.say("เธอสวนมา! คราวหน้ารีบต่อย");}}}
   else if(S.t>=S.nx){S.evn++;S.ev=S.evn===1?"lean":S.evn===2?"wave":S.last2===S.ev?S.ev==="wave"?"lean":"wave":Math.random()<.42?"wave":"lean";S.last2=S.lastE;S.lastE=S.ev;S.hot0=S.hot=Math.max(.8-.07*mgK(),1.45-.07*(S.n+mgK()*2));RMU.H=1;RMK.sfx("tick");if(S.ev==="wave"){RMK.sfx("rgwave");this.say("คลื่นมาแล้ว เกาะไว้!");}else this.say("สมิหลาเอียงแล้ว ต่อยเลย!");}}
  const k=S.phase==="play"&&S.hot>0?S.ev:"";if(b&&b.dataset.k!==k){b.dataset.k=k;b.textContent=k==="wave"?"เกาะ!":k==="lean"?"ต่อย!":k==="more"?"ซ้ำ!":"รอ…";b.style.background=k==="wave"?"#2f7ad8":k?"#e2343a":"";b.style.color=k?"#fff":"";b.classList.toggle("on",!!k);}},
 /* ---------- pictures ---------- */
 rope(){return RMK.pix("fkrope",22,20,x=>{x.fillStyle="#e9d9b0";x.beginPath();x.roundRect(2,2,18,16,6);x.fill();x.fillStyle="#fff6dc";x.fillRect(5,4,11,3);x.fillStyle="#c2a469";for(let i=0;i<4;i++)RMK.poly(x,"#c2a469",3+i*5,17,5+i*5,17,9+i*5,3,7+i*5,3);x.fillStyle="#a8844a";x.fillRect(3,15,16,2);x.fillStyle="#fff6dc";for(let i=0;i<3;i++)x.fillRect(15,4+i*4,3,2);});},
 shield(){return RMK.pix("fkshield",26,28,x=>{RMK.poly(x,"#6d6390",3,3,23,3,23,16,13,26,3,16);RMK.poly(x,"#8f84b8",5,5,13,5,13,23,5,15);x.fillStyle="#e9d9b0";RMK.poly(x,"#e9d9b0",7,8,10,8,20,18,17,19);RMK.poly(x,"#e9d9b0",19,8,16,8,6,18,9,19);});},
 foot(on){return RMK.pix("fkfoot"+(on?1:0),14,22,x=>{x.fillStyle=on?"#ffd34d":"#e8dcff";x.beginPath();x.ellipse(7,8,5,6,0,0,7);x.fill();x.beginPath();x.ellipse(7,17,3.6,4,0,0,7);x.fill();x.fillRect(5,10,5,6);for(let i=0;i<4;i++)x.fillRect(2+i*3,0,2,3);});},
 leaf(i){return RMK.pix("fkleaf"+i,30,8,x=>{const c=[["#a8944a","#cdb867"],["#8a7a3a","#ab984e"],["#93723a","#b8924e"]][i];RMK.poly(x,c[0],1,4,8,1,24,1,29,4,24,7,8,7);x.fillStyle=c[1];x.fillRect(5,3,21,1);});},
 head(i){return RMK.pix("fkhead"+i,34,40,x=>{const c="#170e28";x.fillStyle=c;x.beginPath();x.ellipse(17,17,10,11,0,0,7);x.fill();x.beginPath();x.ellipse(17,38,16,11,0,0,7);x.fill();if(i===1){x.beginPath();x.arc(17,4,5,0,7);x.fill();}if(i===2)RMK.poly(x,c,1,14,33,14,24,3,10,3);if(i===3){x.fillRect(5,9,24,4);x.beginPath();x.ellipse(17,9,10,6,0,0,7);x.fill();}if(i===4){x.beginPath();x.ellipse(5,22,4,9,.3,0,7);x.fill();}},[64,40,78]);},
 crowd(x,W,H,now){const S=this.st,low=H<340,k=low?.62:Math.max(1,Math.min(1.7,W/360)),n=Math.ceil(W/(30*k))+1,calm=RMK.calm();for(let r=low?1:0;r<2;r++)for(let i=0;i<n;i++){const q=(i*7+r*3)%5,j=calm?0:Math.round(Math.abs(Math.sin(now/(S.cheer>0?110:430)+i*1.7+r))*(S.cheer>0?7:2)),X=(i+(r?.5:0))*30*k,Y=H+10*k-(r?0:12*k)-j;
   if(S.cheer>.25&&(i+r)%3===0){x.fillStyle="#170e28";x.fillRect(X-13*k,Y-48*k,5*k,26*k);x.fillRect(X+8*k,Y-52*k,5*k,28*k);}RMK.put(x,this.head(q),X,Y,k,{ay:1});}},
 blind(x,s,k,now){/* a pha khao ma over the eyes, its tails in the wind */const c=(X,Y,w,h,q)=>{x.fillStyle=q;x.fillRect(Math.round(X*s),Math.round(Y*s),Math.ceil(w*s),Math.ceil(h*s));},y=-79,L=k>0?-20:-22;
  for(let i=0;i<11;i++)for(let j=0;j<3;j++)c(L+i*4,y+j*4,4,4,(i+j)%2?"#d8343a":j===1?"#fff1dc":"#8f1c2a");c(L,y-1,44,1,"#2a0f16");c(L,y+12,44,1,"#2a0f16");const w=Math.round(Math.sin(now/260)*2);for(let i=0;i<4;i++){c(k*-20-(k>0?4*(i+1):-4*i),y+4+i*3+w*(i/3),4,5,i%2?"#d8343a":"#fff1dc");c(k*-20-(k>0?4*(i+1):-4*i),y+8+i*4+w*(i/2),4,4,i%2?"#8f1c2a":"#d8343a");}},
 /* one fighter: o.w who the rope table is for, o.blind the cloth, o.tilt round (cx, py), o.leg 1 only the front leg */
 fig(x,sh,row,col,cx,fy,h,flip,o={}){const s=h/128,k=flip?-1:1;x.save();x.translate(cx,o.py!=null?o.py:fy);if(o.tilt)x.rotate(o.tilt);if(o.sq)x.scale(1+o.sq*.35,1-o.sq);if(o.py!=null)x.translate(0,fy-o.py);if(o.a!=null)x.globalAlpha=o.a;
  if(o.leg){x.beginPath();x.rect(k>0?1*s:-44*s,-37*s,43*s,46*s);x.clip();}
  drawFrame(x,sh,row,col,0,0,h,flip,o.a);const R=o.w&&RF_ROPE[o.w][`${row}${col}`];if(R)for(const [gx,gy] of R)RMK.put(x,this.rope(),(gx-64)*s*k,(gy-120.3)*s,s*.98,{f:flip});if(o.blind)this.blind(x,s,k,fkNow(o));x.restore();},
 /* the one who lost: still on her feet, but the world is turning */
 star(){return RMK.pix("fkstar",11,11,x=>{x.fillStyle="#7a4a10";x.fillRect(4,0,3,11);x.fillRect(0,4,11,3);x.fillRect(2,2,7,7);x.fillStyle="#ffd34d";x.fillRect(5,1,1,9);x.fillRect(1,5,9,1);x.fillRect(3,3,5,5);x.fillStyle="#fff6c8";x.fillRect(4,4,2,2);});},
 dizzy(f,now){const c=RMK.calm();return {sq:f*(.09+(c?0:Math.sin(now/170)*.02)),tilt:c?f*.08:f*Math.sin(now/300)*.13};},
 stars(x,X,Y,h,f,now,front){const t=RMK.calm()?0:now/420;for(let i=0;i<4;i++){const a=t+i*1.571,z=Math.sin(a);if(z>0!==front)continue;RMK.put(x,this.star(),X+Math.cos(a)*h*.27,Y+z*h*.055,h/128*(1.02+z*.18),{a:f});}},
 ring(x,X,Y,r,c,w=4){const n=28;x.fillStyle="#120c22";for(let q=0;q<2;q++){for(let i=0;i<n;i++){const a=i/n*6.283,z=q?w:w+4;x.fillRect(Math.round(X+Math.cos(a)*r-z/2),Math.round(Y+Math.sin(a)*r-z/2),z,z);}x.fillStyle=c;}},
 paint(x,W,H,now){const S=this.st,X=S.X,sea=S.r==="south",dark=S.r==="central",calm=RMK.calm(),wide=W>620,A=S.act,e=A?now-A.t:9999,out=S.phase==="out"||S.phase==="end",win=S.a>=this.NEED,fr=Math.floor(now/(calm?420:240))%4;
  const h=Math.min(H*.47,W*.72,400),s=h/128,fy=Math.round(H*(dark?.84:sea?.62:H<340?.72:.76)),P={north:{g:.82,x:.45},isan:{g:.84,x:.5},central:{g:.86,x:.5},south:{g:.6,x:.55}}[S.r],bi=img(X.bg);
  x.save();if(A&&e<260&&!calm&&!out)x.translate(Math.round(Math.sin(e/18)*4*(1-e/260)),0);
  if(bi.complete&&bi.naturalWidth){const iw=bi.naturalWidth,ih=bi.naturalHeight,gy=sea?H*.7:dark?H*.8:fy,r=Math.max(W/iw,gy/(P.g*ih)),bw=iw*r;x.imageSmoothingEnabled=true;x.drawImage(bi,(W-bw)*P.x,gy-P.g*ih*r,bw,ih*r);x.imageSmoothingEnabled=false;if(!sea){const by=gy+(1-P.g)*ih*r;if(by<H)RMK.grad(x,0,by-2,W,H-by+2,...(S.r==="north"?["#5a3a22","#2a1a1c"]:["#3d2b52","#1c1230"]));}}else RMK.grad(x,0,0,W,H,"#2a1d4a","#4a2f5a");
  RMK.grad(x,0,0,W,H,"rgba(16,10,30,.30)","rgba(16,10,30,.04)","rgba(16,10,30,.30)");
  this.amb(x,W,H,now);if(sea)this.pSea(x,W,H,now,h,s,e,out,win,fr);else if(dark)this.pDark(x,W,H,now,h,s,fy,e,out,win,fr);else this.pYard(x,W,H,now,h,s,fy,e,out,win,fr,wide);
  RMK.parts(S,x,S.dt||.016);x.restore();},
 shade(x,X,Y,w){x.fillStyle="rgba(18,10,28,.42)";for(let i=0;i<3;i++)x.fillRect(Math.round(X-w/2+i*w*.08),Math.round(Y-3+i*3),Math.round(w-i*w*.16),3);},
 /* one spark for all four would make them the same bout: cord fibres · claws · palm leaves · sea water */
 hitFx(x,X,Y,e,flip){const S=this.st,q=e-110;if(q<0||q>720)return;const r=S.r,k=flip?-1:1,u=q/720,z=Math.max(.8,(S.H||600)/620),P=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a-w/2),Math.round(b-h/2),Math.round(w),Math.round(h));};
  if(q<70){P(X,Y,46*z,46*z,"#fff6dc");P(X,Y,64*z,20*z,"#fff6dc");P(X,Y,20*z,64*z,"#fff6dc");}
  if(r==="isan"){if(q<420)for(let j=0;j<3;j++){const g=Math.min(1,q/90),n=11;for(let i=0;i<n*g;i++){const v=i/n-.5,wd=(1-Math.abs(v)*1.7)*11*z*(1-Math.max(0,q-200)/240);if(wd<2)continue;const a=X+k*(v*74+(j-1)*20)*z,b=Y+(v*92-(j-1)*7)*z;P(a+3,b+3,wd+5,wd+5,"#2a1626");P(a,b,wd+2,wd+2,i%3===2?"#ffd34d":"#ff8a2a");}}try{pfxDraw(x,"crit-hit",X,Y,q,1.2*z,flip);}catch(_){}return;}
  const N=r==="central"?16:14,calm=RMK.calm();for(let i=0;i<(calm?6:N);i++){const a=i/N*6.283+i*.7,sp=(46+i*37%62)*z,d=sp*(1-Math.pow(1-u,2)),fall=(r==="south"?150:r==="central"?70:44)*u*u*z,a1=1-Math.max(0,u-.55)/.45;x.globalAlpha=a1;const PX=X+Math.cos(a)*d*1.15,PY=Y+Math.sin(a)*d*.9+fall-(r==="south"?46*u*z:0);
   if(r==="central")RMK.put(x,this.leaf(i%3),PX,PY,.72*z,{r:a+u*5*(i%2?1:-1),f:i%2});
   else if(r==="south"){const w=(i%3?6:9)*z*(1-u*.4);P(PX,PY,w+3,w+3,"#2f6fa8");P(PX,PY,w,w,i%4?"#bfe6ff":"#ffffff");}
   else{for(let n=0;n<4;n++)P(PX+Math.cos(a+u*4)*(n-1.5)*5*z,PY+Math.sin(a+u*4)*(n-1.5)*5*z,6*z,5*z,n%2?"#c2a469":"#fff1cc");}}
  x.globalAlpha=1;if(r==="south"&&q<360)for(let i=0;i<18;i++){const a=i/18*6.283,R=(18+q/6)*z;P(X+Math.cos(a)*R,Y+Math.sin(a)*R*.8,6,6,"rgba(232,247,255,.85)");}
  if(r==="north"&&q<300)this.ring(x,X,Y,(16+q/7)*z,"#e9d9b0",5);},
 /* what moves in each place */
 amb(x,W,H,now){const S=this.st,t=now/1000,r=S.r;if(RMK.calm())return;const z=Math.max(.7,H/620),P=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.ceil(w),Math.ceil(h));};
  if(r==="north")for(let i=0;i<7;i++){const v=((t*.022*(1+i%3*.35)+i*.147)%1),X=W*((i*.29+.08)%1)+Math.sin(t*.5+i)*9,Y=H*(.44-v*.5),k=(1-v*.45)*z,f=Math.sin(t*7+i*2)>0?1:0;x.globalAlpha=Math.min(1,v*8)*(1-Math.max(0,v-.8)*5);P(X-7*k,Y-10*k,14*k,16*k,"#7a2f14");P(X-5*k,Y-9*k,10*k,14*k,f?"#ffb14a":"#ff9a3a");P(X-3*k,Y,6*k,5*k,"#fff0b0");x.globalAlpha=1;}
  if(r==="isan")for(let i=0;i<14;i++){const X=W*((i*.173+.05)%1)+Math.sin(t*.7+i*2)*16,Y=H*(.3+(i*.37%1)*.5)+Math.cos(t*.9+i)*11,g=Math.max(0,Math.sin(t*1.7+i*1.9));if(g<.15)continue;x.globalAlpha=g*.35;P(X-5,Y-5,11,11,"#d9ff7a");x.globalAlpha=g;P(X-2,Y-2,4,4,"#f4ffc0");x.globalAlpha=1;}
  if(r==="central"&&(S.cheer>0||S.phase==="out"||S.phase==="end"||S.phase==="intro"))for(let i=0;i<2;i++){const T=(now+i*1900)%3800,n=Math.floor((now+i*1900)/3800);try{pfxDraw(x,"firework-burst",W*(.2+((n*37+i*53)%60)/100),H*(.13+((n*23)%14)/100),T,.7*z);}catch(_){}}
  if(r==="south")for(let i=0;i<3;i++){const X=((t*(16+i*7)+i*W*.45)%(W+90))-45,Y=H*(.16+i*.055)+Math.sin(t*1.3+i*2)*6,w=Math.sin(t*6+i)>0?1:-1,k=(3-i*.5)*z;P(X-k*3,Y-w*k,k*3,k,"#fff7ee");P(X,Y,k*1.4,k*1.3,"#fff7ee");P(X+k*1.4,Y-w*k,k*3,k,"#fff7ee");P(X+k*1.2,Y,k,k*.8,"#ff9a3a");}},
 pYard(x,W,H,now,h,s,fy,e,out,win,fr,wide){const S=this.st,A=S.act,north=S.r==="north",sp=Math.min(W*.215,h*.52),cx=W/2;let ax=cx-sp,bx=cx+sp,ra=ROW.guard,rb=ROW.guard,ca=fr,cb=(fr+1)%4,ta=0,tb=0,ya=0,yb=0,dz=null;
  x.save();x.translate(cx,fy);x.scale(1,.2);const g=x.createRadialGradient(0,0,10,0,0,W*.6);g.addColorStop(0,"rgba(255,214,140,.42)");g.addColorStop(1,"rgba(255,190,110,0)");x.fillStyle=g;x.fillRect(-W,-W,W*2,W*2);x.restore();
  if(!north){/* the old dance: sway, and a hop on every beat */const w=Math.sin(now/520);bx+=w*9;if(S.phase==="play"){S.bx0=bx-h*.1;S.by0=fy-h*.44;const q=S.k>=0&&S.bt?Math.min(1,(now-S.bt)/220):1;ax+=(S.k>=0?[-6,6,0,10][Math.min(3,S.k)]:0)*s;ya=-Math.sin(q*Math.PI)*9;ra=ROW.walk;ca=Math.max(0,S.k)%4;}
   const lo=H<340?.42:1,F=S.fx=[[cx-sp*.2,fy+20*lo],[cx+sp*.34,fy+34*lo],[cx-sp*.36,fy+48*lo]];x.fillStyle="rgba(255,226,150,.34)";for(const [p,q] of [[0,1],[1,2],[2,0]])for(let i=1;i<9;i++)x.fillRect(F[p][0]+(F[q][0]-F[p][0])*i/9-2,F[p][1]+(F[q][1]-F[p][1])*i/9-2,4,4);
   F.forEach((p,i)=>RMK.put(x,this.foot(S.hit&&S.hit[i]),p[0],p[1],s*.62,{r:[-.2,.2,0][i],a:S.phase==="play"&&S.t/S.beat>i-1.2?1:.6}));}
  if(S.phase==="play"&&S.mini&&now-S.mini<230){const m=(now-S.mini)/230;ra=north?ROW.punch:ROW.knee;ca=2;ax+=14*s*(1-m);bx+=9*s*(1-m);tb=.12*(1-m);}
  if(A&&!out&&e<1050){if(A.ok){ra=north?ROW.punch:ROW.knee;ca=e<110?1:e<620?2:3;ax+=Math.min(1,e/110)*(north?14:24)*s*(e<620?1:Math.max(0,1-(e-620)/300));if(e>110){bx+=Math.min(20,(e-110)/8);tb=.16*Math.sin(Math.min(1,(e-110)/420)*Math.PI);}}
   else{rb=ROW.punch;cb=e<140?1:e<620?2:3;bx-=Math.min(1,e/140)*12*s*(e<620?1:Math.max(0,1-(e-620)/300));if(e>140){ax-=Math.min(18,(e-140)/8);ta=-.14*Math.sin(Math.min(1,(e-140)/420)*Math.PI);}}}
  if(out){const f=S.fin>9?1:Math.min(1,(S.fin||0)/.5);dz=this.dizzy(f,now);if(win){ra=ROW.win;ca=2+fr%2;tb=dz.tilt;rb=ROW.guard;cb=0;}else{rb=ROW.win;cb=2+fr%2;ta=dz.tilt;ra=ROW.guard;ca=0;}}
  this.shade(x,ax,fy+2,h*.5);this.shade(x,bx,fy+2,h*.5);
  if(!north&&A&&A.ok&&!out&&e<620){/* the tiger drags its tail: a low striped sweep behind the strike */const q=Math.min(1,e/300);for(let i=0;i<22;i++){const u=i/22;if(u>q)break;const X0=ax-h*.42+(bx-ax+h*.1)*u,Y0=fy-6-Math.sin(u*Math.PI)*-10-u*u*h*.34,z=Math.round(6+u*12);x.globalAlpha=Math.max(0,1-(e-300)/320)*(e<300?1:1);x.fillStyle=i%3===2?"#2a1626":i%3?"#ff9a3a":"#ffd34d";x.fillRect(Math.round(X0),Math.round(Y0),z,z);}x.globalAlpha=1;}
  const lx=win?bx:ax,ly=fy-h*.88;if(dz)this.stars(x,lx,ly,h,1,now,false);this.fig(x,S.op,rb,cb,bx,fy+yb,h,true,{w:north?"op":0,tilt:tb,sq:dz&&win?dz.sq:0});this.fig(x,S.me,ra,ca,ax,fy+ya,h,false,{w:north?S.id:0,tilt:ta,sq:dz&&!win?dz.sq:0});if(dz)this.stars(x,lx,ly,h,1,now,true);
  if(north){/* three places, two of them covered */const zx=bx-h*.27,Z=S.zp=[[zx+h*.06,fy-h*.66],[zx,fy-h*.4],[zx+h*.04,fy-h*.15]];if(S.phase==="play"||(A&&!out&&e<500))Z.forEach((p,i)=>{const op=S.open&&i===S.z;if(op){const k=S.phase==="play"?1-S.t/S.lim:0;x.fillStyle="#ffd34d";x.fillRect(p[0]-7,p[1]-7,14,14);x.fillStyle="#fff6c8";x.fillRect(p[0]-4,p[1]-4,8,8);this.ring(x,p[0],p[1],15+18*Math.max(0,k),"#ffd34d",5);}else RMK.put(x,this.shield(),p[0],p[1]+Math.round(Math.sin(now/200+i)*1.5),s*.86,{a:S.open||A?1:.75});});
   if(A&&!out&&S.pick>=0)this.hitFx(x,A.ok?Z[S.pick][0]+12:ax+h*.16,A.ok?Z[S.pick][1]:fy-h*.5,e,!A.ok);else if(A&&!out)this.hitFx(x,ax+h*.16,fy-h*.5,e,true);}
  else{if(S.phase==="play"){const sc=S.two&&S.hit[3],i=sc?4:Math.max(0,Math.min(3,Math.ceil(S.t/S.beat-.35))),p=i<3?S.fx[i]:[bx-h*.1,fy-h*.42],u=(sc?3.5*S.beat-S.t:i*S.beat-S.t)/S.beat,R=(i<3?16:26);if(!S.hit[i]){this.ring(x,p[0],p[1],R,"#fff6c8",4);this.ring(x,p[0],p[1],R+Math.max(0,u)*(i<3?44:70),i<3?"#ffd34d":"#ff7a3a",5);}
     const y0=H<340?H-26:Math.round(H*.9),w=30;for(let q=0;q<4;q++){const X0=cx+(q-1.5)*(w+10),on=S.k>=q;x.fillStyle="#120c22";x.fillRect(X0-w/2-3,y0-10,w+6,16);x.fillStyle=on?(q===3?"#ff7a3a":"#ffd34d"):"#4a3f6b";x.fillRect(X0-w/2,y0-7,w,10);}}
   if(A&&!out)this.hitFx(x,A.ok?bx-h*.1:ax+h*.16,fy-h*.44,e,!A.ok);}
  this.crowd(x,W,H,now);},
 pDark(x,W,H,now,h,s,fy,e,out,win,fr){const S=this.st,A=S.act,cx=W/2,gy=Math.round(H*.66),oh=h*.84,sw=Math.min(W*.31,260,W/2-oh*.36),SP=S.sp=[[cx-sw,gy],[cx,gy-H*.05],[cx+sw,gy]],lit=out?1:A?Math.min(1,e/160)*(e>1350?Math.max(0,1-(e-1350)/250):1):S.phase==="intro"?.85:0,tr=S.seq?S.seq[S.seq.length-1]:2;
  for(let i=0;i<64;i++){const u=(i*37%100)/100,v=(i*61%100)/100,Y=gy-H*.07+v*(H*.27);RMK.put(x,this.leaf(i%3),u*W,Y,s*(.5+v*.4),{r:((i*53)%60-30)/60,f:i%2});}
  /* what a blindfold leaves: almost nothing, and the sound */x.fillStyle=`rgba(10,6,24,${(.84*(1-lit)).toFixed(3)})`;x.fillRect(-10,0,W+20,H);
  SP.forEach((p,i)=>{for(let j=0;j<5;j++)RMK.put(x,this.leaf((i+j)%3),p[0]+(j-2)*13*s*.5,p[1]+((j*7)%5)*2,s*.62,{r:(j-2)*.16,a:.35+.65*lit});});
  if(S.rip)for(const r of S.rip){const q=(now-r.t)/900;if(q>1)continue;const p=SP[r.q];for(let j=0;j<2;j++){const R=(q*70+j*20)*Math.max(1,s*.55),n=22;x.globalAlpha=(1-q)*.9;x.fillStyle=j?"#c9b25a":"#ffe07a";for(let i=0;i<n;i++){const a=i/n*6.283;x.fillRect(Math.round(p[0]+Math.cos(a)*R-3),Math.round(p[1]+Math.sin(a)*R*.34-3),6,5);}x.globalAlpha=1;}}
  let bx=SP[tr][0],by=SP[tr][1],rb=ROW.guard,cb=fr,yb=0,tb=0,fl=bx>=cx,dz=null;if(lit>.02){if(A&&!out){if(A.ok&&e>130){yb=0;tb=(fl?1:-1)*.2*Math.sin(Math.min(1,(e-130)/500)*Math.PI);}else if(!A.ok){rb=ROW.win;cb=2+fr%2;}}if(out){const f=Math.min(1,(S.fin||0)/.5);dz=this.dizzy(f,now);if(win){rb=ROW.idle;cb=0;tb=dz.tilt;}else{rb=ROW.win;cb=2+fr%2;}}
   this.shade(x,bx,by+2,oh*.5);if(dz&&win)this.stars(x,bx,by-oh*.88,oh,lit,now,false);this.fig(x,S.op,rb,cb,bx,by+yb,oh,fl,{blind:!(out&&!win),now,tilt:tb,a:lit,sq:dz&&win?dz.sq:0});if(dz&&win)this.stars(x,bx,by-oh*.88,oh,lit,now,true);}
  const mn=S.phase==="play"&&S.mini&&now-S.mini<300,pk=(A||mn)&&S.pick>=0?S.pick:-1,mf=pk===0;let mx=cx,ra=ROW.guard,ca=fr,my=fy;if(mn&&pk>=0){ra=ROW.punch;ca=2;mx+=(SP[pk][0]+(pk===0?1:-1)*oh*.42-cx);my+=SP[pk][1]+8-fy;}if(A&&!out&&pk>=0&&e<1100){ra=ROW.punch;ca=e<110?1:e<700?2:3;const q=Math.min(1,e/130)*(e<700?1:Math.max(0,1-(e-700)/300));mx+=(SP[pk][0]+(pk===0?1:-1)*oh*.42-cx)*q;my+=(SP[pk][1]+8-fy)*q;}if(out){ra=win?ROW.win:ROW.idle;ca=win?2+fr%2:0;}
  this.shade(x,mx,my+2,h*.5);if(dz&&!win)this.stars(x,mx,my-h*.81,h*.92,1,now,false);this.fig(x,S.me,ra,ca,mx,my,h*.92,mf,{blind:!(out&&win),now,a:Math.max(.62,lit),tilt:dz&&!win?dz.tilt:0,sq:dz&&!win?dz.sq:0});if(dz&&!win)this.stars(x,mx,my-h*.81,h*.92,1,now,true);
  if(A&&!out&&A.ok)this.hitFx(x,bx+(mf?1:-1)*oh*.1,by-oh*.45,e,mf);if(A&&!out&&!A.ok&&pk>=0&&e>110&&e<800)MGA.txt(x,"วืด!",SP[pk][0],SP[pk][1]-oh*.55,24,"#c9bfe6");
  if(S.phase==="play"&&S.guess&&!calmQ())SP.forEach((p,i)=>{const b=Math.round(Math.sin(now/130+i)*3);x.fillStyle="#120c22";x.fillRect(p[0]-11,p[1]-52+b,22,12);x.fillRect(p[0]-7,p[1]-40+b,14,6);x.fillStyle="#ffd34d";x.fillRect(p[0]-8,p[1]-49+b,16,6);x.fillRect(p[0]-4,p[1]-43+b,8,6);});
  this.crowd(x,W,H,now);},
 seat(sh,id){const P=RF_SEAT[id];if(!sh||!P||sh.complete===false||!(sh.naturalWidth||sh.width))return null;if(sh._seat)return sh._seat;const u=sheetK(sh),C=128*u,c=document.createElement("canvas");c.width=C*4;c.height=C;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
  const cp=(r,q,X,Y,X2,Y2,cell,dx=0,dy=0)=>{const w=(X2-X)*u,h=(Y2-Y)*u;x.drawImage(sh,(q*128+X)*u,(r*128+Y)*u,w,h,(cell*128+X+dx)*u,(Y+dy)*u,w,h);},leg=n=>{cp(4,1,P.l,P.t,P.r||102,P.t+6,n);cp(4,1,P.l,P.t+6,102,P.h+2,n);cp(4,1,P.s,P.h+2,102,109,n);};
  cp(4,1,0,0,128,P.h+2,0);leg(0);for(const [n,f,q] of [[1,3,P.p],[2,5,P.w]]){cp(4,1,P.x-12,P.c,P.l,P.h+2,n);leg(n);cp(f,n===1?2:3,0,0,128,q[0],n,Math.round(q[1]*u)/u,q[2]);}
  leg(3);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(24,12,44,.42)";x.fillRect(C*3,0,C,C);return sh._seat=c;},
 pSea(x,W,H,now,h,s,e,out,win,fr){const S=this.st,A=S.act,t=now/1000,calm=RMK.calm(),ly=S.ly=Math.round(H*.6),wy=S.wy=Math.round(H*.76),sp=Math.min(W*.22,h*.46),ax=S.ax=W/2-sp,bx=S.bx=W/2+sp,rock=calm?0:Math.sin(t*1.1)*.012;
  const band=(Y,c)=>{x.fillStyle=c;x.fillRect(-10,Math.round(Y),W+20,H);};band(H*.69,"#3f86b8");band(H*.73,"#2f6fa8");band(H*.82,"#255a92");band(H*.92,"#1c4577");
  for(let i=0;i<34;i++){const v=(i*41%100)/100,Y=H*.7+v*H*.29,w=10+v*30,X=((i*83+t*(14+v*26)*(i%2?1:-1))%(W+80)+W+80)%(W+80)-40;x.fillStyle=i%4?"rgba(190,230,255,.55)":"rgba(255,206,150,.6)";x.fillRect(Math.round(X),Math.round(Y),Math.round(w),v>.5?4:3);}
  /* two posts hold the log over the water */for(const q of [.045,.955]){const X=Math.round(W*q);x.fillStyle="#3a2412";x.fillRect(X-10,ly-14,20,H*.32);x.fillStyle="#6b4526";x.fillRect(X-7,ly-14,14,H*.32);x.fillStyle="#8a5a30";x.fillRect(X-7,ly-14,4,H*.32);x.fillStyle="#e9d9b0";x.fillRect(X-10,ly+12,20,5);x.fillRect(X-10,ly+20,20,3);}
  let ra=ROW.guard,rb=ROW.guard,ca=fr,cb=(fr+2)%4,ta=(S.th||0)*.5+(S.hug&&now-S.hug<420?.22:0)+(S.hot>0&&S.ev==="wave"?.08:0),tb=calm?0:Math.sin(t*1.7+1)*.09,ya=0,yb=0,za=0,zb=0;if(S.hot>0&&S.phase==="play"&&S.ev!=="wave")tb=.3+Math.sin(t*22)*.02;if(S.mini&&now-S.mini<240){ra=ROW.punch;ca=2;tb=.42;}if(S.oj&&now-S.oj<420){rb=ROW.punch;cb=2;tb=-.12;}
  if(A&&!out&&e<1050){if(A.ok){ra=ROW.punch;ca=e<100?1:e<560?2:3;tb=.3+.35*Math.sin(Math.min(1,e/700)*Math.PI);}else{ta=(S.th||0)*.5+Math.sin(e/60)*.09*(1-e/1050);ra=ROW.idle;}}
  if(out){const q=Math.min(1,(S.fin||0)/.62),fall=q*q;if(win){ra=ROW.win;ca=2+fr%2;ta=0;tb=.3+fall*1.7;yb=fall*(H*.36);if(S.fin>.62)zb=1;}else{rb=ROW.win;cb=2+fr%2;tb=0;ta=-(.3+fall*1.7);ya=fall*(H*.36);if(S.fin>.62)za=1;}}
  const lg=(front)=>{x.save();x.translate(W/2,ly);x.rotate(rock);const w=W*.98,k=Math.max(8,Math.round(6.4*s));if(!front){x.fillStyle="#2a180c";x.fillRect(-w/2,-k-3,w,k*2+6);x.fillStyle="#8a5a30";x.fillRect(-w/2,-k,w,k*2);x.fillStyle="#c48a50";x.fillRect(-w/2,-k,w,Math.round(k*.55));x.fillStyle="#e8b77a";x.fillRect(-w/2,-k,w,3);x.fillStyle="#5e3a1c";x.fillRect(-w/2,Math.round(k*.6),w,Math.round(k*.4));for(let i=0;i<Math.ceil(w/58);i++){x.fillRect(-w/2+i*58+8,-1,26,3);x.fillRect(-w/2+i*58+34,-Math.round(k*.35),14,2);}/* oil */x.fillStyle="rgba(255,248,214,.75)";for(let i=0;i<6;i++){const X=((i*97+t*20)%w)-w/2;x.fillRect(X,-k+4,16,3);x.fillRect(X+20,-k+4,5,3);}}x.restore();};
  /* she sits on it: the far leg hangs behind the log, the near one in front */
  const pose=r=>r===ROW.punch?1:r===ROW.win?2:0,bob=q=>calm?0:Math.round(Math.sin(t*2.3+q)*1.2)*Math.max(1,Math.round(s)),sit=(sh,id,r,X,flip,tilt,dy,far,q)=>{const c=this.seat(sh,id),P=RF_SEAT[id];if(!c)return;const u=c.height/128,d=flip?-1:1;
   x.save();x.translate(X,ly+dy);x.rotate(tilt+rock);x.scale(d,1);if(far){x.translate(-7*s,3*s);x.rotate(calm?0:Math.sin(t*2.1+q)*.07);}else x.translate(0,Math.min(0,bob(q)));
   x.imageSmoothingEnabled=false;x.drawImage(c,(far?3:pose(r))*128*u,0,128*u,128*u,-P.x*s,(-P.h+1.5)*s-k0,h,h);x.restore();},k0=Math.max(8,Math.round(6.4*s));
  if(!za)this.shade(x,ax,wy+6,h*.4);if(!zb)this.shade(x,bx,wy+6,h*.4);
  if(!zb)sit(S.op,"op",rb,bx,true,tb,yb,1,1);if(!za)sit(S.me,S.id,ra,ax,false,ta,ya,1,0);lg();if(!zb)sit(S.op,"op",rb,bx,true,tb,yb,0,1);if(!za)sit(S.me,S.id,ra,ax,false,ta,ya,0,0);
  if(out&&(za||zb)){const X=zb?bx:ax,q=Math.min(1,(S.fin-.62)/.9);x.fillStyle="#e8f7ff";for(let i=0;i<16;i++){const a=i/15*Math.PI;x.fillRect(Math.round(X+Math.cos(a)*(30+q*70)-5),Math.round(wy+8-Math.sin(a)*Math.sin(q*Math.PI)*60-4),10,8);}/* she comes up again, only the head */if(q>.75){x.save();x.beginPath();x.rect(X-h*.4,wy-h*.5,h*.8,h*.5+6);x.clip();this.fig(x,zb?S.op:S.me,ROW.idle,0,X,wy+h*.62,h,!!zb);x.restore();x.fillStyle="#bfe6ff";x.fillRect(X-h*.2,wy+4,h*.4,5);}}
  if(S.hot>0&&S.phase==="play"){const u=S.hot/S.hot0,wv=S.ev==="wave",X=wv?ax+h*.02:bx-h*.06,Y=ly-h*.42;
   if(wv){/* the wave rolls in from the side of the sea and stands higher than the log when it arrives */const q=1-u,wx=ax-h*.1+(W-ax+h*.4)*u,wh=H*(.1+.2*q),z=Math.max(5,Math.round(H/90));for(let i=-9;i<=9;i++){const c=Math.cos(i/9*1.571),hh=wh*c*c,X0=wx+i*z*2.2;x.fillStyle="#2f6fa8";x.fillRect(Math.round(X0),Math.round(wy-hh),Math.ceil(z*2.3),Math.ceil(hh+20));x.fillStyle="#5fb4e0";x.fillRect(Math.round(X0),Math.round(wy-hh),Math.ceil(z*2.3),z*2);x.fillStyle="#fff";x.fillRect(Math.round(X0),Math.round(wy-hh-z*.6),Math.ceil(z*2.3),z);}for(let i=0;i<6;i++){x.fillStyle="#e8f7ff";x.fillRect(Math.round(wx-z*3-i*z*1.6),Math.round(wy-wh*(.96-i*.07)+Math.sin(now/60+i)*3),z,z);}}
   this.ring(x,X,Y,18,"#fff6c8",4);this.ring(x,X,Y,18+u*46,wv?"#7ad0ff":"#ffd34d",6);}
  if(A&&!out)if(A.ok)this.hitFx(x,bx-h*.1,ly-h*.4,e,false);},
 close(){const S=this.st,el=this.el();this.st=null;if(el)el.remove();if(S){clearTimeout(S.to);RMU.H=0;RMU.nt=S.nt;RMK.back(S);S.done&&S.done(S.a>=this.NEED,{sc:S.sc,star:S.a>=this.NEED?S.b<2?3:S.b<this.NEED-1?2:1:0});}}};
const fkNow=o=>o.now||performance.now(),calmQ=()=>RMK.calm();

/* ---------- 3) four more chats each: the folk bouts, the province champions' group chat, small things ---------- */
const RF_CHATS={
 baibua:[
  ["rfb_group",["ทองดีตั้งกลุ่มไลน์ \"แชมป์จังหวัดภาคเหนือ\" แล้วเจ้า มีกันห้าคน",["คุยอะไรกันบ้าง",1,"ทองดีส่งรูปยิ้มวันละสามรูปเจ้า ฟันขาวขึ้นทุกวัน"],["น้ำผึ้งพิมพ์เบาไหม",2,"พิมพ์ตัวเล็กมากเจ้า! ต้องซูมดู"],["ม้าอยู่ในกลุ่มด้วยไหม",2,"อยู่เจ้า ม้าเหล็กสมัครไลน์ให้ม้า รูปโปรไฟล์กินหญ้า"]],["แก้วกาญจน์ลบข้อความเก่าทุกคืนเจ้า บอกว่ากลุ่มต้องสะอาด",["แล้วใบบัวส่งอะไร",1,"ส่งคำว่าขอโทษเจ้า …ยังบ่ได้ทำอะไรผิดเลย"],["เข้ากันดีนะ",2,"เจ้า เมื่อก่อนเปิ้นกลัวกันหมด ตอนนี้ส่งสูตรน้ำพริกให้กันแล้ว"],["ขอเข้ากลุ่มด้วย",2,"ทองดีว่าต้องส่งรูปยิ้มก่อนเจ้า"]]],
  ["rfb_rope",["หนูเก็บเชือกคาดมือของพ่อได้หนึ่งคู่เจ้า แข็งเหมือนไม้เลย",["ลองพันดูไหม",1,"พันแล้วแกะบ่ออกเจ้า ตอนนี้พิมพ์ด้วยนิ้วโป้งนิ้วเดียว"],["พ่อว่าไงบ้าง",2,"พ่อหัวเราะเจ้า บอกว่าเส้นนี้ใช้ผูกเปลให้หนูตอนเด็กด้วย"],["เดี๋ยวไปช่วยแกะ",2,"…รีบมาเน้อเจ้า หนูเข้าห้องน้ำบ่ได้"]],["แกะออกแล้วเจ้า เชือกเหลือรอยเป็นลายที่มือ สวยดี",["เจ็บไหม",1,"บ่เจ็บเจ้า เหมือนใส่ถุงมือที่มองบ่เห็น"],["เก็บเชือกไว้ดี ๆ นะ",2,"เจ้า หนูแขวนไว้หัวเตียง ข้างสมุดของพ่อ"],["ลายเหมือนอะไร",1,"เหมือนลายผ้าซิ่นของยายเจ้า …หรือไม่ก็แหนม"]]],
  ["rfb_sorry",["วันนี้หนูลองไม่พูดคำว่าขอโทษทั้งวันเจ้า",["ทำได้ไหม",1,"ได้ถึงเจ็ดโมงสิบห้าเจ้า เดินชนกระสอบ"],["ขอโทษกระสอบเหรอ",2,"กระสอบเปิ้นอยู่ของเปิ้นดี ๆ เจ้า หนูไปชนเปิ้นเอง"],["ไม่ต้องฝืนก็ได้นะ",2,"…เจ้า แต่ครูแดงว่าถ้าขอโทษคู่ชกก่อนระฆัง เปิ้นจะงง"]],["เลยเปลี่ยนเป็นพูดว่า \"ขอบคุณ\" แทนเจ้า ได้ผลดีมาก",["กระสอบว่าไง",1,"กระสอบแกว่งกลับมาชนหนูเจ้า เปิ้นรับคำขอบคุณแล้ว"],["ดีเลย",1,"เจ้า วันนี้หนูขอบคุณไปสี่สิบเจ็ดครั้ง มะลินับให้"],["ขอบคุณเหมือนกัน",2,"…เจ้า …ครั้งนี้หนูไม่รู้จะตอบว่าอะไรดี"]]],
  ["rfb_fog",["เช้านี้หมอกลงถึงลานซ้อมเจ้า มองบ่เห็นเวทีเลย",["ซ้อมได้ไหม",1,"ได้เจ้า แต่เตะเป้าไปสามที เพิ่งรู้ว่าเป็นหลังครูแดง"],["คิดถึงบ้านเหรอ",2,"นิดหน่อยเจ้า ที่บ้านหมอกลงแบบนี้ แม่จะต้มข้าวต้มรอ"],["ออกไปดูด้วยกันไหม",2,"เจ้า! หนูอยู่ตรงระเบียง …น่าจะระเบียงนะ มองบ่เห็น"]],["หมอกจางแล้วเจ้า เห็นทุกคนยืนกินข้าวต้มกันอยู่กลางลาน",["ใครต้ม",2,"พลอยต้มเจ้า รสเหมือนของแม่หนูเลย พี่พลอยแอบโทรไปถามแม่"],["เหลือไหม",1,"เหลือครึ่งหม้อเจ้า หนูเอาฝาปิดไว้ เขียนชื่อผู้จัดการแล้ว"],["ครูแดงหายเจ็บหลังยัง",1,"ครูว่าเตะหนักดีเจ้า ให้คะแนนด้วย"]]]],
 tabtim:[
  ["rft_mic",["หลังงานบุญ มีคนจ้างทับทิมไปพากย์มวยสามงานแล้วเด้อ!",["ค่าจ้างเท่าไร",1,"ปลาร้าสองไห กับส้มตำกินฟรีตลอดงาน ทับทิมรับทันที!"],["ชกหรือพากย์ดี",1,"ชกไปพากย์ไปได้บ่! \"ทับทิมเตะแล้วเด้อพี่น้อง! โอ๊ย ทับทิมโดนแล้ว!\""],["เสียงดีจริงนะ",2,"ฮ่า ๆ พ่อก็พูดแบบนี้ …พ่อพูดจริง ๆ เด้อ โทรมาเมื่อวาน"]],["แต่เทียนทองฝากมาบอกว่า ทับทิมพากย์เร็วไป เขาขยับไม่ทัน",["เขาพูดนานไหม",2,"ประโยคนั้นยาวสิบเอ็ดนาทีเด้อ ข้าวเหนียวทับทิมแข็งแล้ว"],["ลองพากย์ช้า ๆ สิ",1,"\"เทียน… ทอง… ย่าง…\" โอ๊ย ทับทิมหลับก่อน!"],["คิดถึงเวทีไหม",1,"คิดถึงคนดูเด้อ เสียงเฮมันติดหูอยู่"]]],
  ["rft_thunder",["สายฟ้าโทรมาตอนตีสอง บอกว่าฟ้าร้อง นอนบ่ได้",["แล้วทำไง",2,"ทับทิมร้องหมอลำใส่โทรศัพท์จนเขาหลับเด้อ เพื่อนบ้านก็หลับด้วย"],["เขากลัวฟ้าร้องจริงเหรอ",1,"จริงเด้อ แต่อย่าไปบอกไผ …ทับทิมบอกไปแล้วเจ็ดคน"],["ใจดีนะเรา",2,"แชมป์บุรีรัมย์หมัดหนักแท้ แต่ใจเท่าเม็ดข้าวสาร ทับทิมฮักเลย"]],["เช้ามาคุณลุงสังกะสีส่งขนมมาขอบคุณทับทิมด้วย",["ขนมอะไร",1,"กาละแมเด้อ เหนียวจนฟ้าพูดบ่ได้ไปครึ่งวัน เงียบดี!"],["ลุงเป็นใครกันแน่",2,"เป็นพ่อเขาเด้อ เขย่าสังกะสีเพราะอยากให้ลูกดูเก่ง …น่ารักบ่"],["เก็บไว้ให้บ้างไหม",1,"เก็บไว้ในตู้ เขียนว่า \"ของผู้จัดการ\" ตัวใหญ่กว่าตู้"]]],
  ["rft_plara",["ปลาร้าที่ได้จากงานบุญเด้อ… มีคนย้ายไปไว้หลังค่าย ใครน้อ",["รินมั้ง",1,"แม่นแล้ว! รินวัดกลิ่นได้ไกลสามสิบเมตร มีแผนที่ด้วย"],["ฝาปิดแน่นไหม",1,"แน่นเด้อ! …จนถึงเมื่อเช้า ตอนอลิเซียถามว่าน้ำหอมอะไร"],["ยอมรับมาเถอะ",2,"ผู้จัดการนั่นแหละ! ทับทิมเห็นรอยเท้า! ฮ่า ๆ บ่โกรธเด้อ"]],["คืนนี้ทับทิมทำส้มตำปลาร้าให้ทุกคนกิน จะได้รักกัน",["อลิเซียกินได้เหรอ",2,"กินสามจานเด้อ! แล้วขอโทษไหปลาร้าไปหนึ่งที"],["พริกกี่เม็ด",1,"ของผู้จัดการสองเม็ดเด้อ ของฟ้าเก้า ฟ้าบอกว่า \"ไม่เผ็ด\" ตาแดงเลย"],["จะรอกินนะ",2,"มานั่งข้างทับทิมเด้อ เก็บที่ไว้แล้ว ใกล้ข้าวเหนียวที่สุด"]]],
  ["rft_step",["ทับทิมสอนเด็กหน้าค่ายเตะ น้องเตะโดนหม้อข้าว",["ข้าวหกไหม",1,"บ่หก! น้องเตะแม่นจนฝาหม้อปิดพอดีเด้อ อัจฉริยะ!"],["น้องสอนยากไหม",2,"บ่ยากเด้อ แต่ก่อนพ่อก็สอนพี่นิลแบบนี้ ทับทิมแอบดูอยู่หลังเล้าไก่"],["เธอเป็นครูที่ดีนะ",2,"…แต่ก่อนบ่มีไผสอนทับทิมเด้อ เลยอยากสอนให้หมดทุกคน"]],["น้องถามว่า \"พี่ทับทิม ผู้หญิงเตะแรงกว่าผู้ชายได้ไหม\"",["ตอบว่าไง",2,"ทับทิมบอกว่า ไปถามกระสอบใบนั้นเด้อ …ใบที่แตกนั่นแหละ"],["ได้อยู่แล้ว",1,"แม่นแล้ว! น้องเลยไปถามพี่นิลในคลิป พี่นิลบล็อกน้องเฉย! ฮ่า ๆ"],["น้องโชคดีจัง",2,"ทับทิมก็โชคดีเด้อ …ที่มีลานซ้อมให้สอน"]]]],
 alicia:[
  ["rfa_blind",["ตั้งแต่ดูมวยตับจาก ฉันลองปิดตาทำอะไรหลายอย่างค่ะ",["ทำอะไรบ้าง",1,"แต่งหน้าค่ะ …มิ้นท์ยังหัวเราะไม่หยุดเลย"],["ระวังนะ",2,"ค่ะ ฉันเดินชนประตูแล้วพูดว่า \"ขอลายเซ็นไหมคะ\""],["ได้ยินอะไรบ้าง",2,"ได้ยินคนในค่ายเดินค่ะ ฟ้าวิ่ง พลอยลากเท้า รินหยุดทุกสิบก้าว …คุณเดินเบาตอนผ่านห้องฉัน"]],["พอไม่มีใครมองหน้า ฉันรู้สึกว่าชกดีขึ้นนะคะ แปลกดี",["ไม่แปลกหรอก",2,"…ค่ะ ปกติฉันนับกล้องก่อนนับคู่ชก"],["งั้นปิดไฟซ้อมไหม",1,"ลองแล้วค่ะ ครูแดงเดินตกบันได"],["หน้าเธอก็ดีนะ",1,"ปากหวานจังค่ะ ฉันปิดตาอยู่นะ ไม่เห็นว่าคุณหน้าแดง"]]],
  ["rfa_fruit",["มังคุดส่งผลไม้มาสิบสองลังค่ะ ทุกลูกมีวันกินเขียนไว้",["เชื่อเขาเถอะ",2,"ค่ะ มะลิกินเงาะก่อนกำหนดสามชั่วโมง นั่งเสียใจอยู่"],["มีของฉันไหม",1,"มีค่ะ \"ให้ผู้จัดการ กินวันที่เหนื่อยที่สุด\" ไม่ได้เขียนวันไว้"],["ลำไยต้องเคาะไหม",1,"รินเคาะไปสามร้อยลูกแล้วค่ะ บอกว่ายังไม่พบรูปแบบ"]],["ตอนเด็กฉันได้กินผลไม้แค่ในกองถ่ายค่ะ เป็นพลาสติก",["จริงเหรอ",1,"จริงค่ะ ฉันกัดไปครั้งหนึ่ง เทคนั้นได้ใช้จริงด้วย"],["วันนี้กินให้เต็มที่เลย",2,"ค่ะ! ฉันกินมังคุดจนนิ้วม่วงหมดแล้ว ช่างภาพจะตกใจไหมคะ"],["ปอกให้ไหม",2,"…ปอกให้หนึ่งลูกค่ะ ที่เหลือฉันอยากหัดเอง"]]],
  ["rfa_book",["แม่ไม้ส่งตำราพิมพ์ใหม่มาให้ค่ะ หน้า 128 มีรูปฉัน",["รูปสวยไหม",1,"เป็นลายเส้นตอนฉันโดนเตะค่ะ เขียนว่า \"ตัวอย่างที่ไม่ควรทำ\""],["ภูมิใจไหม",2,"ภูมิใจค่ะ! ปกติเขาพิมพ์แต่หน้าฉัน เล่มนี้พิมพ์เท้าฉันด้วย"],["ขอลายเซ็นหน้านั้นหน่อย",2,"ได้ค่ะ ฉันจะเซ็นว่า \"แก้แล้ว\""]],["เธอเขียนกลอนอีแซวแถมมาด้วยค่ะ ฉันอ่านไม่ทันเลย",["ให้ช่วยอ่านไหม",1,"มิ้นท์อ่านให้ฟังแล้วค่ะ มิ้นท์กลายเป็นคนสุพรรณไปสองวัน"],["ลองร้องดูสิ",2,"\"เอ่อ… เอิ้ง… เอย…\" เสียงยากกว่าเพลงป๊อปอีกค่ะ!"],["เอาไปใส่คอนเสิร์ตเลย",1,"ฉันกำลังคิดอยู่ค่ะ อีแซวรีมิกซ์ แม่ไม้ขอเป็นแดนเซอร์"]]],
  ["rfa_monkey",["จ๋อทองมาเที่ยวค่ะ แล้วแว่นกันแดดฉันหายไปหกอัน",["ลิงเหรอ",1,"ค่ะ ตอนนี้มีลิงหกตัวบนหลังคา เท่กว่าฉันทุกตัว"],["จ๋อทองว่าไง",1,"เธอว่า \"ไม่ใช่ลิงฉัน\" ค่ะ ลิงตัวหนึ่งโบกมือให้เธออยู่"],["ซื้อใหม่ให้ไหม",2,"ไม่ต้องค่ะ …แต่คุณไปเลือกเป็นเพื่อนได้นะคะ"]],["ลิงตัวหนึ่งเอาแว่นมาคืนค่ะ แล้วเอามือถือไปแทน",["แย่แล้ว",1,"มันไลฟ์ค่ะ คนดูสี่หมื่น เยอะกว่าไลฟ์ฉันเมื่อวาน"],["ใครไปเอาคืน",2,"ชบาค่ะ ยื่นกล้วยให้ แล้วจ้องกันเงียบ ๆ สองนาที ลิงยอมแพ้"],["คุยจากเครื่องไหนอยู่",1,"เครื่องมิ้นท์ค่ะ …มิ้นท์กำลังดูไลฟ์ลิงอยู่"]]]],
 chaba:[
  ["rfc_oil",["…น้ำมันพืชหมดครัว",["เอาไปทาเสาใช่ไหม",2,"…เปล่า …ใช่ …ทั้งขวด"],["เดี๋ยวซื้อให้",1,"…สองขวด …ขวดหนึ่งไว้ทำกับข้าว"],["ทาอะไรอีก",1,"…ราวบันได …ลื่นดี …อย่าเพิ่งลงมา"]],["…ฟ้าลงบันไดเร็วมาก …เร็วกว่าที่เคย",["ฟ้าเป็นอะไรไหม",1,"…ไม่เป็นไร …ขึ้นไปลงใหม่อีกหกรอบแล้ว"],["ชบา!",2,"…เช็ดแล้ว …ขอโทษ …เหลือไว้ขั้นหนึ่ง"],["ซ้อมทรงตัวเหรอ",2,"…ใช่ …ที่บ้านซ้อมบนเรือ …ที่นี่ไม่มีเรือ มีแต่บันได"]]],
  ["rfc_puppet",["…ตะลุงส่งตัวหนังมาให้ หน้าเหมือนเรา",["พูดว่าอะไร",1,"…ไม่พูด …เหมือนเราจริง ๆ"],["ขอดูหน่อย",1,"…(รูปตัวหนังหน้านิ่ง ถือปลาหมึก) …ปลาหมึกเหมือนกว่าหน้า"],["ลองเชิดดูสิ",2,"…เชิดแล้ว ตัวหนังบอกว่า 'ผู้จัดการใจดี' …เราไม่ได้พูด ตัวหนังพูด"]],["…มะลิยืมไปเล่น ตอนนี้ตัวหนังพูดทั้งวัน",["พูดอะไรบ้าง",1,"…'ชบารักทุกคน' …ไม่ได้มอบอำนาจให้พูด"],["แล้วจริงไหม",2,"…ตัวหนังพูด …ก็ไม่ได้ผิด"],["เอาคืนไหม",1,"…ให้มะลิเล่นไปก่อน …มันพูดเก่งกว่าเรา"]]],
  ["rfc_oyster",["…นางรมโทรมา …สองชั่วโมงแล้ว ยังไม่วาง",["คุยเรื่องอะไร",1,"…เรื่องหอย …แล้วก็เรื่องหอยอีกแบบ"],["เธอพูดบ้างไหม",2,"…พูด 'อือ' ไปร้อยสิบครั้ง …เขาบอกว่าคุยกับเราสนุก"],["วางได้นะ",1,"…วางไม่ลง …เขาเพิ่งเปิดฝา"]],["…เขาถามว่าอยู่ค่ายใหม่เหงาไหม",["แล้วเหงาไหม",2,"…ตอบไปว่า ที่นี่เสียงดังเหมือนคลื่น …หลับสบาย"],["ตอบว่าอะไร",1,"…'อือ' …แต่อือแบบไม่เหงา เขาฟังออก"],["ชวนเขามาเที่ยวสิ",1,"…ชวนแล้ว …เขาถามว่าเอาหอยมากี่กระสอบ"]]],
  ["rfc_hair",["…สมิหลาส่งหวีมาให้ บอกว่าผมเราน่าสงสาร",["ลองหวียัง",1,"…หวีหักแล้ว …ผมชนะ"],["ผมเธอก็ดีอยู่แล้ว",2,"…อือ …ลมทะเลหวีให้"],["ให้มะลิช่วยไหม",1,"…มะลิถักเปียให้สิบสี่เส้น …เหมือนปลาหมึก"]],["…เขาบอกว่าถ้าอยากกลับบ้านให้ลูบผมนางเงือก จะได้กลับ",["อยากกลับเหรอ",2,"…อยากไปเยี่ยม …ไม่ได้อยากกลับ …คนละคำ"],["ไปเยี่ยมด้วยกันไหม",2,"…ไป …เอารถค่าย …จะพาไปที่ที่น้ำใสที่สุด"],["ลูบแล้วหรือยัง",1,"…ลูบผมตัวเองแทน …ตอนนี้อยากอยู่ตรงนี้"]]]]};
if(typeof CHAT!=="undefined"&&typeof RW_CHATS!=="undefined")for(const c in RF_CHATS){CHAT[c]=CHAT[c]||[];RF_CHATS[c].forEach((a,i)=>{if(!CHAT[c].some(x=>x.id===a[0]))CHAT[c].push({id:a[0],need:G=>rgdIn(G,c)&&rwWk(G,c)>=2+i*2,x:a.slice(1).map(q=>[q[0],q.slice(1)])});});}
