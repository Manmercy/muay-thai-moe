# Quick Mode routes (v1.91.400): 4 bond moments per girl + a heart epilogue for a win and for a loss.
# Each line: (speaker, face, Thai, English). Speaker "nar" = narration, "coach" = Kru Daeng, else the girl's id.
# Each event: bg, lines, choices = [(Thai, English, bond gain, reply lines)]. The better answer gives 15, the other 6.
# Run tools/qroute_build.py to write src/qroute.js and add the English to tools/i18n/extra.json.

N = "nar"
R = {}

R["kati"] = {
 "events": [
  dict(bg="gymdusk", lines=[
   (N,"","หลังไฟต์แรก กะทินั่งแกะผ้าพันมืออยู่หน้ายิมคนเดียว ผ้ายังเปียกเหงื่ออยู่เลย","After her first fight, Kati sits alone outside the gym unwinding her hand wraps. They are still damp with sweat."),
   ("kati","happy","ผู้จัดการคะ! ไฟต์เมื่อกี้… คุณปู่ดูอยู่ข้างบนคงเห็นใช่ไหมคะ","Manager! That fight just now… Grandpa must have been watching from up there, right?"),
   ("kati","flustered","หนูอยากให้มีใครสักคนบอกว่าทำได้ดีน่ะค่ะ แค่นั้นเอง","I just wanted someone to tell me I did well. That's all.")],
   choices=[
    ("ฉันดูอยู่ข้างเวที เธอทำได้ดีมาก","I was watching from the corner. You did really well.",15,[
     ("kati","happy","…ได้ยินกับหูตัวเองนี่ มันดีกว่าที่คิดไว้อีกนะคะ","…Hearing it out loud is even better than I imagined."),
     (N,"","เธอพับผ้าพันมือเก็บอย่างตั้งใจ เหมือนกลัวมันจะยับ","She folds the wraps carefully, as if afraid they might crease.")]),
    ("ปู่ชัยต้องภูมิใจแน่","Pu Chai would surely be proud.",6,[
     ("kati","happy","ใช่ไหมคะ! หนูจะเก็บผ้าพันมือคู่นี้ไว้เล่าให้ปู่ฟังตอนไหว้คืนนี้","Right? I'll keep these wraps and tell him all about it tonight.")])]),
  dict(bg="camp_night", lines=[
   (N,"","คืนก่อนศึกคัดเลือกระดับตำบล ตีสี่ มีเสียงเท้ากระทบพื้นเวทีดังมาจากห้องซ้อม","The night before the sub-district qualifier. Four a.m. Footsteps thud on the ring floor."),
   ("kati","sad","นอนไม่หลับค่ะ… ถ้าพรุ่งนี้หนูตกรอบ ทุกคนที่บอกว่าค่ายของปู่ใกล้ปิดก็พูดถูกน่ะสิ","I can't sleep… If I go out tomorrow, everyone who said Grandpa's camp is finished will be right."),
   ("kati","angry","หนูเลยมาต่อยลม ต่อยให้ความกลัวมันเหนื่อยไปก่อน","So I'm shadowboxing. Punching the fear until it gets tired first.")],
   choices=[
    ("งั้นต่อยด้วยกันสักยก แล้วค่อยไปนอน","Then let's do one round together, and then bed.",15,[
     (N,"","คุณยกเป้าล่อขึ้น เธอยิ้มกว้าง หมัดแรกหนักจนแขนชา","You raise the pads. She grins. The first punch is hard enough to numb your arm."),
     ("kati","happy","หนึ่งยกจริง ๆ นะคะ! …อาจจะสองยก","Just one round, I promise! …maybe two.")]),
    ("พักเถอะ ความกลัวไม่เหนื่อยหรอก เธอนั่นแหละจะเหนื่อย","Rest. Fear doesn't get tired. You do.",6,[
     ("kati","pout","…ผู้จัดการพูดเหมือนคุณปู่เลยค่ะ หนูไปนอนก็ได้","…You sound just like Grandpa. Fine, I'll go to bed.")])]),
  dict(bg="khaosoi", lines=[
   (N,"","ร้านข้าวซอยป้าแดงคนแน่นเหมือนทุกเย็น กะทิสั่งพิเศษสองชามโดยไม่ถาม","Auntie Daeng's khao soi shop is packed as always. Kati orders two large bowls without asking."),
   (N,"","ป้าแดงวางชามแล้วกระซิบเสียงดังพอให้ทั้งร้านได้ยิน “พามาบ่อยนะคนนี้ แฟนเหรอ”","Auntie Daeng sets the bowls down and whispers loudly enough for the whole shop: 'You bring this one a lot. Boyfriend?'"),
   ("kati","flustered","ป้า! ผู้จัดการค่ะ! ผู้จัดการ! …ใช่ไหมคะ","Auntie! He's my manager! Manager! …right?")],
   choices=[
    ("ใช่ ผู้จัดการ","Yes. Manager.",6,[
     ("kati","happy","นั่นไงป้า! …กินข้าวซอยค่ะ เย็นหมดแล้ว","See, Auntie! …Let's eat. It's getting cold.")]),
    ("คนที่ไม่ปล่อยให้เธอกินข้าวซอยคนเดียว","Someone who won't let you eat khao soi alone.",15,[
     ("kati","flustered","…ตอบแบบนั้นป้าก็ได้ใจสิคะ!","…Answer like that and Auntie will never let it go!"),
     (N,"","แต่ชามของคุณได้ไข่ต้มเพิ่มมาหนึ่งฟองโดยไม่มีใครสั่ง","But your bowl comes with an extra boiled egg nobody ordered.")])]),
  dict(bg="qgym1", lines=[
   (N,"","สัปดาห์ก่อนรอบชิง กะทิเอานวมเก่าสีซีดคู่หนึ่งออกมาจากใต้หมอน","The week before the final, Kati brings out a faded old pair of gloves from under her pillow."),
   ("kati","happy","นวมคู่แรกที่คุณปู่ซื้อให้ค่ะ หนูคุยกับมันทุกคืน","The first gloves Grandpa ever bought me. I talk to them every night."),
   ("kati","flustered","วันชิง… ผู้จัดการช่วยถือไว้ที่มุมเวทีได้ไหมคะ จะได้รู้สึกว่ามีคนสองคนอยู่ข้างหนู","On the day of the final… could you hold them at my corner? So it feels like two people are with me.")],
   choices=[
    ("ได้ ฉันจะถือไว้ตลอดไฟต์","Of course. I'll hold them the whole fight.",15,[
     ("kati","happy","สัญญานะคะ! ห้ามวางนะ!","Promise! No putting them down!"),
     (N,"","เธอยื่นนวมมาให้ด้วยสองมือ เหมือนส่งของที่สำคัญที่สุดในชีวิต","She hands them over with both hands, like the most important thing she owns.")]),
    ("เก็บไว้กับเธอดีกว่า มันเป็นของเธอกับปู่","Keep them with you. They belong to you and your grandpa.",6,[
     ("kati","happy","…ก็จริงค่ะ งั้นหนูเอาไว้ในกระเป๋าข้างเวทีนะคะ","…You're right. I'll keep them in my bag by the ring.")])])],
 "heart": {
  "win": [
   (N,"","ดึกแล้ว กะทิเรียกคุณขึ้นไปบนดาดฟ้ายิม ข้างตัวมีกล่องนวมที่แปะสติกเกอร์จากทุกเวที","Late that night, Kati calls you up to the gym roof. Beside her is the glove box covered in stickers from every ring."),
   ("kati","flustered","หนูเหลือที่ว่างแปะสติกเกอร์อีกช่องเดียว … เลยขอแปะที่คลิปบอร์ดของผู้จัดการแทนนะคะ","There's only one spot left for a sticker… so I'm putting it on your clipboard instead."),
   ("kati","happy","จะได้มีหลักฐานว่าเวทีนี้ เราไปด้วยกัน","So there's proof we went to this ring together.")],
  "lose": [
   (N,"","เช้ามืดวันต่อมา คุณมาถึงยิมก่อนตีห้า กะทิยืนรออยู่หน้าประตูแล้ว","Before five the next morning you arrive at the gym. Kati is already waiting at the gate."),
   ("kati","sad","หนูคิดว่าวันนี้จะเปิดประตูคนเดียวค่ะ","I thought I'd be opening the gate alone today."),
   ("kati","happy","…ปีหน้าก็มาเปิดด้วยกันแบบนี้นะคะ ทุกวันเลย","…Let's open it together like this next year too. Every day.")]}}

R["mali"] = {
 "events": [
  dict(bg="qgym1", lines=[
   (N,"","มะลินั่งร้อยมาลัยดอกมะลิอยู่ใต้ร่มไม้หลังไฟต์แรก ดอกสุดท้ายเพิ่งร้อยเสร็จ","After her first fight, Mali sits in the shade threading a jasmine garland. The last flower just went on."),
   ("mali","happy","มะลิร้อยแจกทุกคนในยิมเลย~ อันนี้ของผู้จัดการค่ะ อันใหญ่สุดเลยนะ","I made one for everyone at the gym~ This one's yours. The biggest one!"),
   ("mali","flustered","ไม่ได้ร้อยใหญ่เพราะอะไรหรอกนะ… ดอกมันเหลือเฉย ๆ~","It's not big for any reason… there were just leftover flowers~")],
   choices=[
    ("ใส่ให้ดูตอนนี้เลย","I'll wear it right now.",15,[
     ("mali","happy","ห้ามถอดจนกว่าจะเหี่ยวนะคะ~ กลิ่นจะได้ติดค่ายไปทั้งวัน","No taking it off until it wilts~ Then the whole camp smells like it all day.")]),
    ("เดี๋ยวแขวนไว้ที่ห้องทำงาน","I'll hang it in the office.",6,[
     ("mali","happy","ได้ค่ะ~ เวลาเหนื่อยจะได้มีกลิ่นดี ๆ","Okay~ Something nice to smell when you're tired.")])]),
  dict(bg="dorm_room", lines=[
   (N,"","ก่อนศึกคัดเลือก มะลิวิดีโอคอลกลับบ้านที่ไชยา เสียงหัวเราะดังลั่นห้องพักนักมวย","Before the qualifier, Mali video-calls home in Chaiya. Her laughter fills the fighters' room."),
   (N,"","วางสายปุ๊บ เธอก็นิ่งไป มองจอที่ดับไปแล้วนานกว่าปกติ","The moment she hangs up she goes quiet, staring at the dark screen longer than usual."),
   ("mali","sad","ค่ายาของยายแพงขึ้นอีกแล้วค่ะ… ถ้าตกรอบ เงินรางวัลก็ไม่มี","Grandma's medicine went up again… If I go out, there's no prize money.")],
   choices=[
    ("ตั้งใจชกเพื่อครอบครัวนะ","Fight hard for your family.",6,[
     ("mali","happy","อื้อ~ มะลิจะชนะให้ได้ค่ะ","Mm~ I'll win. I will.")]),
    ("เธอไม่ต้องแบกทุกอย่างคนเดียว เรื่องเงินเรามาคิดด้วยกัน","You don't have to carry all of it alone. We'll work out the money together.",15,[
     ("mali","sad","…มะลิยิ้มมาทั้งปีเพื่อไม่ให้ใครต้องห่วง","…I've smiled all year so nobody would have to worry."),
     ("mali","happy","แต่ถ้าเป็นผู้จัดการ… ให้ห่วงนิดนึงก็ได้~","But you… you can worry a little~")])]),
  dict(bg="market", lines=[
   (N,"","ตลาดนัดคืนวันเสาร์ มะลิพาคุณมาหยุดที่ร้านขนมครกร้านเดียวที่เธอบอกว่าอร่อยที่สุดในจังหวัด","Saturday night market. Mali stops you at the one khanom krok stall she swears is the best in the province."),
   ("mali","happy","ต้องกินตอนร้อน ๆ นะคะ~ เป่าก่อน! เดี๋ยวลิ้นพอง!","Eat them hot~ Blow first! You'll burn your tongue!"),
   ("mali","flustered","…มะลิไม่ได้ป้อนนะ แค่ส่งให้ใกล้ปากนิดเดียวเอง~","…I'm not feeding you. I'm just holding it a little close~")],
   choices=[
    ("กินจากมือเธอนี่แหละ","I'll eat it from your hand, then.",15,[
     ("mali","flustered","จ-จริงเหรอ! …อร่อยใช่ไหมล่ะ~","R-really?! …It's good, isn't it~"),
     (N,"","คนขายขนมครกแอบยิ้ม แล้วเติมให้อีกสองลูกฟรี","The stall owner hides a smile and adds two more for free.")]),
    ("ขอจิ้มไม้เองดีกว่า ร้อนมือเธอ","I'll take it myself. You'll burn your fingers.",6,[
     ("mali","happy","ห่วงมือมะลิด้วยเหรอ~ งั้นแบ่งครึ่งกันนะ","Worried about my hands too~? Then we'll split them.")])]),
  dict(bg="river_dawn", lines=[
   (N,"","รุ่งเช้าก่อนรอบชิง มะลิชวนคุณวิ่งเลียบแม่น้ำปิง แทนชายหาดที่บ้าน","The morning before the final, Mali takes you for a run along the Ping river, standing in for the beach back home."),
   ("mali","happy","ที่ไชยา พ่อเคยวิ่งเลียบหาดทุกเช้าก่อนชกงานวัด มะลิวิ่งตามไม่เคยทันเลย","Back in Chaiya, Dad ran the beach every morning before his temple-fair bouts. I could never keep up."),
   ("mali","sad","พรุ่งนี้… ผู้จัดการช่วยดูมะลิจากมุมเวทีทั้งสามยกนะคะ อย่าหันไปไหน","Tomorrow… watch me from the corner for all three rounds, okay? Don't look away.")],
   choices=[
    ("ไม่หันไปไหนแน่นอน ทุกยก","I won't look away. Not for a single round.",15,[
     ("mali","happy","สัญญาแล้วนะ~ มะลิจะชกให้น่าดูที่สุดเลย","You promised~ Then I'll make it the best fight you've ever watched.")]),
    ("พ่อเธอก็คงดูอยู่เหมือนกัน","Your dad will be watching too.",6,[
     ("mali","happy","…อื้อ งั้นมีคนดูสองคนเลยเนอะ~","…Mm. Then I've got two people watching~")])])],
 "heart": {
  "win": [
   (N,"","สามวันต่อมา มีข้อความจากแม่ของมะลิถึงคุณโดยตรง","Three days later, you get a message from Mali's mother, addressed to you."),
   (N,"","“มาไชยาเมื่อไหร่ แวะกินแกงไตปลาที่บ้านนะ มะลิพูดถึงแต่ผู้จัดการ”","'Whenever you come to Chaiya, stop by for kaeng tai pla. Mali talks about nothing but her manager.'"),
   ("mali","flustered","แม่! ส่งไปทำไม! …แต่มานะคะ มะลิทำแกงเองด้วย~","Mom! Why would you send that?! …But do come. I'll cook it myself~")],
  "lose": [
   (N,"","คุณขับรถไปส่งมะลิถึงไชยา ที่ท่าเรือดอนสัก เธอนั่งอยู่ที่เดิมที่เคยเล่าให้ฟัง แต่คราวนี้หันมาตอนได้ยินเสียงเท้าคุณ","You drive Mali home to Chaiya. At the Don Sak pier she sits in the spot she told you about, but this time she turns at the sound of your footsteps."),
   ("mali","sad","มะลินึกว่าจะนั่งคนเดียวจนพระอาทิตย์ตกอีกแล้วค่ะ","I thought I'd be sitting alone till sunset again."),
   ("mali","happy","มาลัยอันใหม่ค่ะ~ ปีหน้าใส่ไปดูมะลิชนะนะ","A new garland~ Wear it next year when you watch me win.")]}}

R["rin"] = {
 "events": [
  dict(bg="cafe", lines=[
   (N,"","รินหันแล็ปท็อปมาให้ดูหลังไฟต์แรก ตารางสีสวยเต็มจอ","After her first fight, Rin turns her laptop toward you. A beautifully color-coded spreadsheet fills the screen."),
   ("rin","happy","ทุกตัวแปรของไฟต์ฉันอยู่ในนี้ค่ะ ยกเว้นช่องเดียว","Every variable from my fight is in here. Except one cell."),
   ("rin","flustered","ช่อง “ผู้จัดการ” ค่ะ ฉันยังไม่รู้จะให้ค่าเท่าไหร่ดี","The one labeled 'Manager.' I don't know what value to give it yet.")],
   choices=[
    ("ใส่ 100% ไปเลย","Put 100%.",6,[
     ("rin","happy","มั่นใจตัวเองดีนะคะ …ฉันจะใส่ 82% ไปก่อน เผื่อไว้","Confident, aren't you… I'll put 82% for now. Margin of error.")]),
    ("ไม่ต้องวัดหรอก ฉันอยู่ตรงนี้ทุกไฟต์อยู่แล้ว","No need to measure it. I'll be here every fight anyway.",15,[
     ("rin","flustered","…ตัวแปรที่คงที่ ไม่ต้องวัดก็ได้ ถูกต้องตามหลักค่ะ","…A constant doesn't need measuring. That's mathematically correct."),
     (N,"","เธอพิมพ์ในช่องนั้นว่า “คงที่” แล้วรีบปิดฝาเครื่อง","She types 'constant' in the cell and shuts the laptop quickly.")])]),
  dict(bg="gym_night", lines=[
   (N,"","คืนก่อนศึกคัดเลือก รินยังนั่งดูคลิปไฟต์ซ้ำ ๆ จนเลยเที่ยงคืน","The night before the qualifier, Rin is still replaying fight clips past midnight."),
   ("rin","sad","ไฟต์แรกในชีวิต ฉันแพ้น็อกต่อหน้าพ่อแม่ค่ะ","In the first fight of my life, I got knocked out in front of my parents."),
   ("rin","sad","ตั้งแต่นั้นฉันคำนวณทุกอย่าง จะได้ไม่ต้องเห็นหน้าพวกเขาแบบนั้นอีก","Since then I calculate everything, so I never have to see their faces like that again.")],
   choices=[
    ("ข้อมูลเธอพร้อมแล้ว ไปนอนเถอะ","Your data is ready. Go to sleep.",6,[
     ("rin","happy","…การนอนก็เป็นตัวแปรเหมือนกันค่ะ รับทราบ","…Sleep is a variable too. Understood.")]),
    ("พรุ่งนี้ถ้าเกิดอะไรขึ้น หันมาดูมุมเวที ฉันจะไม่ทำหน้าแบบนั้น","If anything happens tomorrow, look at the corner. I won't make that face.",15,[
     ("rin","sad","…คุณไม่รู้หรอกว่าประโยคนั้นลดความกลัวฉันได้กี่เปอร์เซ็นต์","…You have no idea how many percent that just took off my fear."),
     ("rin","flustered","ฉันจะไม่บอกตัวเลขนะคะ มันเยอะจนน่าอาย","I won't tell you the number. It's embarrassingly high.")])]),
  dict(bg="rooftop", lines=[
   (N,"","บนดาดฟ้ายิม รินตั้งกล้องถ่ายคลิปลงช่องที่มีคนติดตาม 312 คน","On the gym rooftop, Rin sets up her camera to film for her channel of 312 followers."),
   ("rin","happy","คลิปนี้ชื่อ “ผู้จัดการวิเคราะห์ฉัน” ค่ะ ช่วยพูดอะไรสักอย่างเกี่ยวกับนักมวยคนนี้หน่อย","This one's called 'My Manager Analyzes Me.' Say something about this fighter."),
   ("rin","flustered","ไม่ต้องชมนะคะ! เอาตามข้อมูลจริง","Don't flatter me! Stick to the data.")],
   choices=[
    ("จุดอ่อน: คิดเยอะ จุดแข็ง: คิดเยอะ","Weakness: overthinks. Strength: overthinks.",6,[
     ("rin","happy","…แม่นยำจนน่าโมโหค่ะ ตัดไว้ใช้ได้","…Irritatingly accurate. That's going in the edit.")]),
    ("นักมวยที่กล้ากลับขึ้นเวที ทั้งที่รู้ว่าแพ้แล้วเจ็บแค่ไหน","A fighter who climbed back into the ring knowing exactly how much losing hurts.",15,[
     (N,"","รินลืมกดหยุดอัดไปเกือบนาที","Rin forgets to stop recording for almost a minute."),
     ("rin","flustered","…ท่อนนี้ฉันจะไม่ลงคลิปค่ะ จะเก็บไว้ดูคนเดียว","…I'm not posting that part. I'm keeping it for myself.")])]),
  dict(bg="backstage", lines=[
   (N,"","หลังเวทีก่อนรอบชิง รินปิดแล็ปท็อปเป็นครั้งแรกของปี","Backstage before the final, Rin closes her laptop for the first time all year."),
   ("rin","happy","ฉันประเมินโอกาสชนะไว้แล้วค่ะ แต่วันนี้ไม่อยากรู้ตัวเลข","I've already estimated my chances. Today I don't want to know the number."),
   ("rin","flustered","ช่วยพูดอะไรที่ไม่ใช่ตัวเลขกับฉันหน่อยได้ไหมคะ","Could you say something to me that isn't a number?")],
   choices=[
    ("ไม่ว่าผลจะออกมายังไง ฉันภูมิใจในตัวเธอ","Whatever the result, I'm proud of you.",15,[
     ("rin","happy","…ประโยคนี้ไม่ต้องการหน่วยค่ะ เข้าใจแล้ว","…That sentence doesn't need units. Understood.")]),
    ("ไปเอาชนะมาเถอะ","Go and win.",6,[
     ("rin","happy","เป็นคำสั่งที่ชัดเจนดีค่ะ รับทราบ","A clear instruction. Understood.")])])],
 "heart": {
  "win": [
   (N,"","คลิปใหม่ของริน #คำนวณไม่ได้ จบด้วยภาพมุมเวทีที่คุณยืนอยู่ ค้างไว้สามวินาที","Rin's new video, #Incalculable, ends on a shot of you standing at her corner, held for three seconds."),
   ("rin","flustered","ช็อตสุดท้ายไม่ได้ตั้งใจค่ะ กล้องมันหันไปเอง","The last shot wasn't on purpose. The camera turned by itself."),
   ("rin","happy","…โกหกค่ะ เป็นตัวแปรเดียวที่ฉันไม่อยากเลิกคำนวณ","…That's a lie. You're the one variable I never want to stop calculating.")],
  "lose": [
   (N,"","รินส่งไฟล์มาให้คุณตอนตีหนึ่ง ชื่อไฟล์ว่า “แผนปีหน้า v1”","Rin sends you a file at one a.m. It's called 'Next Year Plan v1.'"),
   (N,"","บรรทัดแรกของไฟล์เขียนว่า “ค่าคงที่: ผู้จัดการ”","The first line reads: 'Constant: Manager.'"),
   ("rin","happy","ถ้าค่านี้เปลี่ยน แผนทั้งหมดใช้ไม่ได้นะคะ อย่าเปลี่ยนล่ะ","If that value changes, the whole plan breaks. So don't change.")]}}

R["ploy"] = {
 "events": [
  dict(bg="gym_night", lines=[
   (N,"","หลังไฟต์แรก พลอยนั่งเย็บผ้าพันมืออยู่ในห้องพักนักมวย ฝีมือที่ฝึกมาตั้งแต่เย็บให้รุ่นน้องที่โรงยิมโรงเรียนของพ่อ","After her first fight, Ploy sits in the school gym her father turned into a camp, sewing hand wraps for the younger kids."),
   ("ploy","happy","คู่นี้ของผู้จัดการ พี่เย็บตะเข็บให้แน่นกว่าของเด็ก ๆ","This pair is yours. I stitched it tighter than the kids' ones."),
   ("ploy","flustered","ผู้จัดการไม่ได้ชกก็จริง แต่ถือเป้าให้พี่ทุกวัน มือก็ต้องมีอะไรพันไว้บ้าง","You don't fight, but you hold pads for me every day. Your hands need something too.")],
   choices=[
    ("พันให้หน่อยได้ไหม ฉันพันไม่เป็น","Would you wrap them for me? I don't know how.",15,[
     (N,"","เธอพันให้ช้า ๆ ทีละรอบ เงียบจนได้ยินเสียงพัดลม","She wraps them slowly, turn by turn, so quiet you can hear the fan."),
     ("ploy","happy","…ปกติพี่พันให้คนอื่นตลอด ไม่ค่อยมีใครขอแบบนี้","…I always wrap for everyone else. Nobody ever asks like that.")]),
    ("ขอบคุณ จะใช้ทุกวันเลย","Thank you. I'll use them every day.",6,[
     ("ploy","happy","ใช้จนขาดเลยนะ แล้วพี่เย็บให้ใหม่","Use them till they tear. Then I'll sew you new ones.")])]),
  dict(bg="reservoir", lines=[
   (N,"","ก่อนศึกคัดเลือก พลอยชวนคุณเดินรอบอ่างแก้วตอนเช้ามืด เหมือนที่เคยเดินรอบอ่างหลังโรงเรียนที่บ้าน","Before the qualifier, Ploy takes you on a dawn walk around Ang Kaew, the way she used to walk the reservoir behind her school back home."),
   ("ploy","sad","พ่อส่งรูปมา ทั้งโรงเรียนติดป้ายเชียร์พี่ไว้หน้าประตู พี่ไม่เคยแพ้ในรุ่นมาสามปี","Dad sent a photo. The whole school hung a cheer banner at the gate. I haven't lost in my division in three years."),
   ("ploy","sad","ทุกคนคิดว่าพี่ไม่กลัว …พี่แค่ไม่เคยบอกใคร","Everyone thinks I'm not afraid. …I've just never told anyone.")],
   choices=[
    ("งั้นบอกฉันคนเดียวก็ได้ ฉันช่วยแบกด้วย","Then tell just me. I'll help carry it.",15,[
     ("ploy","sad","…กลัวทำให้พ่อผิดหวังที่สุด","…I'm most afraid of letting Dad down."),
     ("ploy","happy","พูดออกมาแล้วเบาขึ้นจริงด้วย แปลกดี","It really does feel lighter once it's said. Strange.")]),
    ("เธอเก่งที่สุดในรุ่น ไม่ต้องกลัว","You're the best in your division. Nothing to fear.",6,[
     ("ploy","happy","ขอบคุณค่ะ พี่จะทำให้สมกับป้ายนั้น","Thank you. I'll live up to that banner.")])]),
  dict(bg="mountain", lines=[
   (N,"","วันหยุด พลอยขับรถพาคุณขึ้นดอยไปดูทะเลหมอก","On a day off, Ploy drives you up the mountain to see the sea of mist."),
   ("ploy","happy","หมอกแบบนี้เหมือนเขาใหญ่ ที่พี่ไปนั่งตอนแพ้ครั้งแรกตอนสิบสอง ร้องไห้จนหมอกหายเลย","Mist like this is like Khao Yai, where I sat after my first loss at twelve. Cried until it burned off."),
   ("ploy","flustered","ไม่เคยเล่าเรื่องนี้ให้ใครฟังเลยนะ ผู้จัดการคนแรก","I've never told anyone that. You're the first.")],
   choices=[
    ("ขอบคุณที่ให้ฉันมาด้วย จะจำที่นี่ไว้","Thank you for bringing me. I'll remember this place.",15,[
     ("ploy","happy","…ปีหน้ามาอีกนะ ไม่ต้องรอแพ้ก็มาได้","…Come again next year. We don't have to wait for a loss.")]),
    ("หมอกสวยมาก ถ่ายรูปไว้ดีไหม","The mist is beautiful. Shall we take a photo?",6,[
     ("ploy","happy","ถ่ายสิ เดี๋ยวพี่ส่งให้พ่อดูด้วย พ่อชอบเขา","Sure. I'll send it to Dad too. He loves the mountains.")])]),
  dict(bg="qgym1", lines=[
   (N,"","สัปดาห์ก่อนรอบชิง เข่าซ้ายของพลอยเริ่มบวมนิด ๆ เธอพันมันแน่นจนนิ้วขาว","The week before the final, Ploy's left knee swells a little. She wraps it so tight her fingers go white."),
   ("ploy","sad","อย่าบอกพ่อนะ พ่อจะไม่ให้พี่ชก","Don't tell Dad. He won't let me fight."),
   ("ploy","angry","พี่ไหว พี่ต้องไหว","I can handle it. I have to.")],
   choices=[
    ("ฉันไม่บอก แต่ให้ฉันพันเข่าให้ แล้วซ้อมเบาลงสองวัน","I won't tell. But let me wrap it, and we go light for two days.",15,[
     ("ploy","sad","…ผู้จัดการพันแน่นพอดีกว่าพี่อีก","…You wrap it better than I do."),
     ("ploy","happy","สองวันนะ ไม่เกินนั้น","Two days. Not one more.")]),
    ("ถ้าเจ็บจริง เราถอนตัวได้นะ","If it really hurts, we can withdraw.",6,[
     ("ploy","angry","ไม่ถอน! …แต่ขอบคุณที่ห่วง","I'm not withdrawing! …But thank you for worrying.")])])],
 "heart": {
  "win": [
   (N,"","ที่ตู้ถ้วยโรงเรียน พ่อของพลอยแขวนเข็มขัดไว้ แล้ววางผ้าพันมือที่คุณใช้ทั้งปีไว้ข้าง ๆ","At the school trophy case, Ploy's father hangs the belt and sets the hand wraps you used all year beside it."),
   (N,"","“ลูกบอกว่าเป็นคนแรกที่พลอยยอมให้ช่วยแบก” พ่อพูดสั้น ๆ แล้วเดินไป","'She says you're the first person she ever let help her carry the weight,' her father says briefly, and walks off."),
   ("ploy","flustered","พ่อ! …ก็จริงแหละ แต่ไม่ต้องพูดออกมาก็ได้","Dad! …It's true, but you didn't have to say it.")],
  "lose": [
   (N,"","พลอยยื่นกระดาษแผ่นหนึ่งให้คุณ ตารางซ้อมปีหน้าที่เธอเขียนเอง","Ploy hands you a sheet of paper: next year's training plan, in her own handwriting."),
   (N,"","ทุกช่องมีชื่อสองคน ชื่อเธอ กับชื่อคุณ","Every slot has two names. Hers, and yours."),
   ("ploy","happy","ปีนี้พี่เรียนรู้ว่าแบกคนเดียวมันหนัก ปีหน้าช่วยกันนะ","This year I learned carrying it alone is heavy. Next year, let's carry it together.")]}}

R["fah"] = {
 "events": [
  dict(bg="river_bike", lines=[
   (N,"","หลังไฟต์แรก ฟ้าบิดมอเตอร์ไซค์คันเก่าของยายมาจอดตรงหน้าคุณ","After her first fight, Fah pulls up in front of you on her grandma's old motorbike."),
   ("fah","pout","ชนะแล้วไง ก็แค่ไฟต์แรก ไม่ได้ดีใจอะไรหรอกนะ","So I won. It's only the first fight. I'm not happy or anything."),
   ("fah","flustered","…จะกลับทางเดียวกันใช่ไหม ขึ้นมาสิ ไม่ได้ชวนนะ แค่ทางผ่าน","…You're heading the same way, right? Get on. It's not an invite. You're just on the way.")],
   choices=[
    ("ซ้อนไปด้วย","I'll ride with you.",15,[
     (N,"","ฟ้าขับช้ากว่าปกติครึ่งหนึ่งตลอดทางเลียบปิง","Fah rides at half her usual speed all the way along the Ping river."),
     ("fah","flustered","ไม่ได้ขับช้าเพราะใครนะ ถนนมันขรุขระเฉย ๆ!","I'm not going slow because of anyone! The road's just bumpy!")]),
    ("เดินกลับดีกว่า เธอไปก่อนเถอะ","I'll walk. You go ahead.",6,[
     ("fah","pout","ก็ได้! …ถึงบ้านแล้วไลน์มาบอกด้วยละกัน","Fine! …Message me when you get home, then.")])]),
  dict(bg="camp_rain", lines=[
   (N,"","คืนก่อนศึกคัดเลือก พายุเข้า ฟ้าร้องดังจนกระจกยิมสั่น","The night before the qualifier, a storm hits. Thunder rattles the gym windows."),
   (N,"","คุณเจอฟ้านั่งกอดเข่าอยู่ใต้เวที ปิดหูทั้งสองข้าง","You find Fah curled under the ring, hands over both ears."),
   ("fah","angry","อย่ามองนะ! ไม่ได้กลัว! แค่… เสียงมันดังเฉย ๆ!","Don't look! I'm not scared! It's just… loud!")],
   choices=[
    ("ฉันนั่งตรงนี้จนกว่าฝนจะหยุด","I'll sit right here until the rain stops.",15,[
     (N,"","คุณนั่งลงข้าง ๆ ฟ้าขยับเข้ามาใกล้ทีละนิดทุกครั้งที่ฟ้าร้อง","You sit beside her. She shifts a little closer with every thunderclap."),
     ("fah","sad","…ยายเคยนั่งแบบนี้ให้ เกือบลืมไปแล้วว่ามันอุ่น","…Grandma used to sit with me like this. I almost forgot how warm it is.")]),
    ("ชื่อฟ้า แต่กลัวฟ้าร้องเนี่ยนะ","Your name is Fah, and you're scared of thunder?",6,[
     ("fah","pout","หุบปาก! …แต่ไม่ต้องไปไหนนะ นั่งตรงนั้นแหละ","Shut up! …But don't go anywhere. Sit right there.")])]),
  dict(bg="river_night", lines=[
   (N,"","ริมปิงตอนดึก ฟ้าเปิดสมุดสเก็ตช์ให้ดูเป็นครั้งแรก มีแต่ลายเสือ","By the Ping late at night, Fah shows you her sketchbook for the first time. It's all tigers."),
   ("fah","happy","ยายบอกว่าเสือแปลว่าปกป้อง ไม่ใช่ดุร้าย","Grandma said a tiger means protecting someone. Not being fierce."),
   ("fah","flustered","หน้าสุดท้ายเพิ่งวาด… เสือสองตัว ไม่ต้องถามว่าตัวไหนใคร!","I just drew the last page… two tigers. Don't ask which one is who!")],
   choices=[
    ("ตัวที่ยืนข้างหน้า คือเธอใช่ไหม","The one standing in front is you, right?",15,[
     ("fah","flustered","…ตัวข้างหลังต่างหากที่เป็นฟ้า ตัวข้างหน้าคือคนที่ฟ้าอยากปกป้อง","…The one behind is me. The one in front is who I want to protect."),
     ("fah","angry","ลืมไปซะ! ไม่ได้พูดอะไรทั้งนั้น!","Forget it! I didn't say anything!")]),
    ("วาดสวยดี วาดเสือเก่งนะ","It's beautiful. You're good at tigers.",6,[
     ("fah","happy","ก็แน่ล่ะ ซ้อมวาดมาทั้งชีวิต","Obviously. I've practiced my whole life.")])]),
  dict(bg="camp_night", lines=[
   (N,"","คืนก่อนรอบชิง ฟ้าเคาะประตูห้องทำงานคุณ แต่ไม่ยอมเข้ามา","The night before the final, Fah knocks on your office door but won't come in."),
   ("fah","sad","ทุกคนที่สำคัญกับฟ้า สุดท้ายก็ไปหมด พ่อ แม่ ยาย","Everyone who matters to me ends up leaving. Dad, Mom, Grandma."),
   ("fah","sad","ถ้าฟ้าแพ้พรุ่งนี้… คุณจะไปไหมคะ","If I lose tomorrow… will you leave too?")],
   choices=[
    ("ไม่ไป แพ้หรือชนะ ฉันก็อยู่","I'm not leaving. Win or lose, I'm staying.",15,[
     ("fah","flustered","…พูดแล้วต้องทำนะ ฟ้าจดไว้ในสมุดแล้ว","…You said it, so you have to keep it. I wrote it in my sketchbook."),
     (N,"","ประตูปิดลงเบา ๆ แต่ได้ยินเสียงหัวเราะเล็ก ๆ ลอดออกมา","The door closes softly, but a small laugh slips through.")]),
    ("เธอไม่แพ้หรอก นอนเถอะ","You won't lose. Get some sleep.",6,[
     ("fah","pout","…ไม่ได้ตอบคำถามเลยนะ แต่ก็ได้","…That's not an answer. But fine.")])])],
 "heart": {
  "win": [
   (N,"","ที่บ้านไม้ริมปิง ยายของฟ้าวางรูปถ่ายใบใหม่ไว้ข้างรูปเก่า","At the wooden house by the Ping, Fah's grandmother places a new photo beside the old ones."),
   (N,"","ในรูปมีฟ้าถือเข็มขัด กับคุณยืนข้าง ๆ ฟ้าแอบจับแขนเสื้อคุณไว้ในรูป","In it, Fah holds the belt with you beside her, and she's quietly holding your sleeve."),
   ("fah","flustered","ยาย! ไม่ต้องตั้งไว้ตรงนั้น! …ตั้งไว้ก็ได้ แต่ห้ามใครถาม!","Grandma! Don't put it there! …Fine, leave it. But nobody's allowed to ask!")],
  "lose": [
   (N,"","ฟ้าร้องอีกแล้วคืนนั้น คุณได้ยินเสียงเคาะประตูเบา ๆ","Thunder again that night. You hear a soft knock at your door."),
   ("fah","sad","ยังอยู่จริงด้วย…","You're really still here…"),
   ("fah","happy","งั้นปีหน้าฟ้าจะชนะให้ดู คนที่อยู่ต้องได้เห็น","Then next year I'll win where you can see it. The one who stayed deserves to see it.")]}}

R["pailin"] = {
 "events": [
  dict(bg="qgym1", lines=[
   (N,"","หลังไฟต์แรก ไพลินยื่นกระดาษพิมพ์แผ่นหนึ่งให้คุณ เป็นกราฟพยากรณ์ของแล็บเวกเตอร์","After her first fight, Pailin hands you a printout: one of the Vector lab's forecast charts."),
   ("pailin","happy","แล็บคำนวณว่าผู้จัดการจะทนพี่ได้ไม่เกินสามเดือน","The lab calculated you'd last no more than three months with me."),
   ("pailin","flustered","พี่อยากรู้ว่าโมเดลผิดได้ไหม ลองดูสักครั้ง","I want to know if the model can be wrong. Just once.")],
   choices=[
    ("งั้นมาทำให้มันผิดด้วยกัน","Then let's prove it wrong together.",15,[
     ("pailin","happy","คำตอบที่ไม่มีในตัวเลือกของโมเดลเลย ชอบนะ","That answer wasn't even in the model's options. I like it."),
     (N,"","เธอพับกราฟเป็นเครื่องบินกระดาษ แล้วร่อนออกนอกหน้าต่าง","She folds the chart into a paper plane and sends it out the window.")]),
    ("โมเดลไหนก็ผิดได้ทั้งนั้น","Every model can be wrong.",6,[
     ("pailin","happy","พูดเหมือนนักวิจัยเลย พี่จะจดไว้","Spoken like a researcher. I'll note that down.")])]),
  dict(bg="night", lines=[
   (N,"","ก่อนศึกคัดเลือก ไพลินนั่งไขลานนาฬิกาเรือนเก่าอยู่ใต้ไฟถนน","Before the qualifier, Pailin sits under a streetlight winding an old watch."),
   ("pailin","sad","นาฬิกาของพ่อ พ่อเป็นครูมวยโคราช เสียตอนพี่เข้าแล็บได้ปีเดียว","My father's watch. He taught Korat boxing. He died the year I joined the lab."),
   ("pailin","sad","พี่ไม่เคยพาไปให้พ่อดูสักไฟต์ มัวแต่อยู่กับกราฟ","I never took him to see a single fight. I was too busy with charts.")],
   choices=[
    ("ใส่ขึ้นชกพรุ่งนี้ พ่อจะได้ดูจากข้อมือเธอ","Wear it in the ring tomorrow. He can watch from your wrist.",15,[
     ("pailin","sad","…คิดแบบนั้นไม่มีเหตุผลเลยนะ","…That's not logical at all."),
     ("pailin","happy","แต่พี่จะทำ ขอบคุณที่ไม่บอกให้พี่เลิกเศร้า","But I'll do it. Thank you for not telling me to stop being sad.")]),
    ("พ่อคงรู้ว่าเธอตั้งใจทำงาน","He must have known how hard you worked.",6,[
     ("pailin","happy","คงอย่างนั้น ขอบคุณนะ","Maybe so. Thank you.")])]),
  dict(bg="mountain", lines=[
   (N,"","วันหยุด ไพลินขับรถพาคุณขึ้นดอยแต่เช้า ทะเลหมอกยังไม่จาง","On a day off, Pailin drives you up the mountain at dawn while the sea of mist is still thick."),
   ("pailin","happy","แล็บโทรมาเมื่อวาน ชวนกลับไปทำงาน เงินเดือนสองเท่า","The lab called yesterday. They want me back. Double the salary."),
   ("pailin","flustered","พี่ยังไม่ได้ตอบ อยากฟังความเห็นผู้จัดการก่อน","I haven't answered. I wanted to hear what you think first.")],
   choices=[
    ("เลือกที่ที่เธอได้ชกแบบคน ไม่ใช่แบบกราฟ","Choose the place where you get to fight as a person, not a chart.",15,[
     ("pailin","happy","…นั่นคือที่นี่ไง","…That's here, then."),
     ("pailin","flustered","พี่ตอบแล็บไปแล้วเมื่อคืน แค่อยากได้ยินผู้จัดการพูดเอง","I actually told the lab no last night. I just wanted to hear you say it.")]),
    ("เป็นการตัดสินใจของเธอ ฉันเคารพทุกทาง","It's your decision. I'll respect either way.",6,[
     ("pailin","happy","คำตอบที่ปลอดภัยดีนะ …พี่อยู่ต่อแหละ","A safe answer… I'm staying, by the way.")])]),
  dict(bg="backstage", lines=[
   (N,"","หลังเวทีก่อนรอบชิง ไพลินถอดนาฬิกาของพ่อยื่นให้คุณ","Backstage before the final, Pailin takes off her father's watch and holds it out to you."),
   ("pailin","happy","ใส่ชกไม่ได้ กรรมการไม่ให้ ฝากผู้จัดการถือไว้","I can't wear it in the ring. The referee won't allow it. Hold it for me."),
   ("pailin","flustered","แล้วอีกเรื่อง… วันนี้เรียกพี่ว่าไพลินเฉย ๆ ได้ไหม ไม่ต้องมีพี่","And one more thing… today, could you just call me Pailin? Without the 'Pi'.")],
   choices=[
    ("ได้ ไพลิน ไปชนะมานะ","Sure. Pailin, go win this.",15,[
     ("pailin","flustered","…ได้ยินแล้วใจเต้นกว่าตอนเดินขึ้นเวทีอีก","…That made my heart race more than walking out to the ring."),
     ("pailin","happy","ถือนาฬิกาไว้ให้ดี อีกสิบห้านาทีพี่กลับมาเอา","Keep that watch safe. I'll be back for it in fifteen minutes.")]),
    ("ฉันจะถือนาฬิกาไว้ให้ดี","I'll keep the watch safe.",6,[
     ("pailin","happy","ไว้ใจได้อยู่แล้ว","I knew I could count on you.")])])],
 "heart": {
  "win": [
   (N,"","แล็บเวกเตอร์ส่งกราฟมาอีกฉบับ ไพลินลบทิ้งทั้งหมด เหลือแค่ภาพเดียวในโทรศัพท์","The Vector lab sends another chart. Pailin deletes all of it and keeps only one picture on her phone."),
   (N,"","ภาพนาฬิกาของพ่อบนข้อมือคุณ ถ่ายจากมุมเวทีตอนเธอชูเข็มขัด","Her father's watch on your wrist, taken from the corner as she raised the belt."),
   ("pailin","happy","กราฟเดียวที่พี่อยากดูต่อจากนี้ คือกราฟของเราสองคน","The only chart I want to watch from now on is ours.")],
  "lose": [
   (N,"","ไพลินขอนาฬิกาคืน แล้วไขลานให้ตรงต่อหน้าคุณ","Pailin takes the watch back and winds it right in front of you."),
   ("pailin","sad","ผลไม่ตรงโมเดลอีกแล้ว ปีนี้พี่แพ้","The result missed the model again. I lost this year."),
   ("pailin","happy","แต่ข้อมูลอีกชุดตรงเป๊ะ ผู้จัดการอยู่ครบสามเดือน แล้วก็เกินมาอีกเยอะเลย","But one dataset was dead on. You lasted the three months, and a lot more besides.")]}}

R["prod_B"] = {
 "events": [
  dict(bg="qgym1", lines=[
   (N,"","หลังไฟต์แรก ใบหยกยื่นสมุดบันทึกเล่มเล็กมาให้ดู หน้าใหม่มีหัวข้อเขียนว่า “ผู้จัดการ”","After her first fight, Baiyok shows you her little notebook. A new page is headed 'Manager.'"),
   ("prod_B","happy","ใบหยกจดทุกอย่างค่ะ เตะ หมัด น้ำหนัก ชั่วโมงนอน","I write everything down. Kicks, punches, weight, hours of sleep."),
   ("prod_B","flustered","หน้านี้ยังว่างค่ะ ใบหยกไม่รู้จะจดอะไรเกี่ยวกับผู้จัดการ","This page is still empty. I don't know what to write about you.")],
   choices=[
    ("จดว่า “คนที่ไม่เป่านกหวีด”","Write: 'The one who never blows a whistle.'",15,[
     ("prod_B","flustered","…ใบหยกไม่เคยบอกว่าเกลียดเสียงนกหวีด ผู้จัดการรู้ได้ยังไงคะ","…I never said I hate whistles. How did you know?"),
     (N,"","เธอจดลงไปทันที แล้วขีดเส้นใต้สองครั้ง","She writes it down at once and underlines it twice.")]),
    ("จดผลไฟต์วันนี้ไปก่อน","Write down today's result first.",6,[
     ("prod_B","happy","รับทราบค่ะ: ชนะ ขอบคุณที่ช่วยจัดลำดับ","Understood: win. Thank you for setting the priority.")])]),
  dict(bg="gym_night", lines=[
   (N,"","ก่อนศึกคัดเลือก มีเสียงนกหวีดจากค่ายข้าง ๆ ใบหยกสะดุ้งจนทำเชือกหลุดมือ","Before the qualifier, a whistle blows at the camp next door. Baiyok flinches and drops her jump rope."),
   ("prod_B","sad","ที่พยัคฆ์ทอง นกหวีดหนึ่งครั้งคือซ้อมเพิ่มหนึ่งชั่วโมงค่ะ ไม่ว่าจะเจ็บแค่ไหน","At Golden Tiger, one whistle meant one more hour of training. No matter how hurt you were."),
   ("prod_B","sad","ใบหยกยังได้ยินมันในฝันอยู่เลยค่ะ","I still hear it in my dreams.")],
   choices=[
    ("ที่นี่เราซ้อมกันด้วยเสียงนับ ไม่ใช่นกหวีด นับด้วยกันไหม","Here we train by counting out loud, not whistles. Count with me?",15,[
     (N,"","คุณนับหนึ่ง เธอนับสอง จนครบร้อย ไม่มีใครเป่านกหวีดอีกเลยคืนนั้น","You count one, she counts two, all the way to a hundred. Nobody blows a whistle again that night."),
     ("prod_B","happy","…ร้อยครั้งที่สนุกที่สุดที่ใบหยกเคยนับค่ะ","…The most fun hundred I've ever counted.")]),
    ("ที่นี่ไม่มีใครบังคับเธอแล้ว","Nobody here will force you anymore.",6,[
     ("prod_B","happy","ใบหยกรู้ค่ะ แค่ร่างกายยังไม่รู้","I know. My body just hasn't learned yet.")])]),
  dict(bg="camp_rain", lines=[
   (N,"","ฝนตกหนักตอนบ่าย ทุกคนหลบเข้าร่ม เหลือใบหยกยืนเตะเป้าอยู่กลางลาน","Heavy afternoon rain. Everyone runs for cover except Baiyok, kicking pads in the middle of the yard."),
   ("prod_B","happy","ใบหยกชอบซ้อมตอนฝนตกค่ะ เสียงฝนกลบเสียงในหัวหมด","I like training in the rain. It drowns out the noise in my head."),
   ("prod_B","flustered","ผู้จัดการ… จะยืนเปียกเป็นเพื่อนไหมคะ","Manager… would you get wet with me?")],
   choices=[
    ("ยืนถือเป้าให้กลางฝนเลย","I'll hold the pads for you, right here in the rain.",15,[
     (N,"","เตะที่สิบเจ็ด ใบหยกหัวเราะออกมา เสียงดังจนตัวเองตกใจ","On the seventeenth kick, Baiyok laughs out loud, so loud it startles her."),
     ("prod_B","flustered","…ใบหยกหัวเราะเหรอคะ ต้องจดไว้ ครั้งแรกค่ะ","…Did I just laugh? I have to write that down. It's the first time.")]),
    ("ระวังไม่สบายนะ ซ้อมอีกสิบนาทีแล้วเข้าร่ม","Careful you don't catch a cold. Ten more minutes, then come inside.",6,[
     ("prod_B","happy","รับทราบค่ะ: สิบนาที","Understood: ten minutes.")])]),
  dict(bg="dorm_room", lines=[
   (N,"","คืนก่อนรอบชิง ใบหยกถือกล่องรองเท้าเก่ามาวางตรงหน้าคุณ","The night before the final, Baiyok sets an old shoebox in front of you."),
   ("prod_B","flustered","ตั๋วเวทีทุกไฟต์ที่ใบหยกเจอค่ายศิริชัยค่ะ ข้างหลังเขียนผลไว้หมด","Ticket stubs from every fight where I faced the Sirichai camp. The results are on the back."),
   ("prod_B","happy","ปีนี้ใบหยกเปลี่ยนวิธีจดค่ะ ข้างหลังตั๋วปีนี้ เขียนแค่ว่าไปกับใคร","This year I changed how I write them. On the back of this year's tickets, I only wrote who I went with.")],
   choices=[
    ("ขอดูใบล่าสุดได้ไหม","Can I see the latest one?",15,[
     (N,"","ด้านหลังตั๋วใบล่าสุด ลายมือเป็นระเบียบเขียนไว้คำเดียว: “ผู้จัดการ”","On the back of the newest stub, in neat handwriting, one word: 'Manager.'"),
     ("prod_B","flustered","…พรุ่งนี้ ใบหยกจะเพิ่มตั๋วอีกใบค่ะ ใบที่ชนะ","…Tomorrow I'll add one more ticket. A winning one.")]),
    ("ปีหน้าเราจะมีตั๋วเต็มกล่องเลย","Next year we'll fill this whole box.",6,[
     ("prod_B","happy","ใบหยกเตรียมกล่องใหม่ไว้แล้วค่ะ","I've already got a new box ready.")])])],
 "heart": {
  "win": [
   (N,"","ใบหยกเปิดสมุดหน้าสุดท้าย ขีดฆ่าคำว่า “เป้าหมาย: 1 เข็มขัด” ได้ในที่สุด","Baiyok opens her notebook to the last page and finally crosses out 'Goal: 1 belt.'"),
   (N,"","ข้างล่างมีบรรทัดใหม่ “เป้าหมายใหม่: ปีหน้า ยังอยู่ที่นี่ กับผู้จัดการ”","Below it, a new line: 'New goal: next year, still here, with the manager.'"),
   ("prod_B","flustered","บรรทัดนี้ใบหยกจะไม่ขีดฆ่าค่ะ ตลอดไป","This one I'm never crossing out. Ever.")],
  "lose": [
   (N,"","ใบหยกวางตั๋วใบสุดท้ายของปีลงในกล่อง ด้านหลังเขียนว่า “แพ้ แต่ไม่เสียใจ”","Baiyok puts the year's last ticket in the box. On the back: 'Lost, but no regrets.'"),
   ("prod_B","sad","ที่พยัคฆ์ทอง แพ้แล้วชื่อหายจากรายชื่อค่ะ","At Golden Tiger, if you lost, your name disappeared from the list."),
   ("prod_B","happy","ที่นี่ แพ้แล้วยังมีคนรอที่มุมเวที ใบหยกจดไว้แล้วค่ะ ตัวใหญ่ ๆ","Here, even after losing, someone's waiting at my corner. I've written that down. In big letters.")]}}
