/* v1.91.582 (Man, 29 Dec: "do the things that happen while driving repeat? make more of them, funny and varied: caught speeding at a checkpoint and fined, a pig or a dog runs out in front of the car,
   you pay the vet, but you can take it home"): something happens on the road. One a trip, never the same twice until the list has run out. It plays inside the driving scene itself (the car stops, whoever it is
   walks in), two buttons, one answer, on we go. Small money only.
   s = who stands on the road (RT_EVA) · r = regions · bus = only on the public bus (else only in our own car) · need = who must be on board · tm = time of day · w = who speaks (nar when left out)
   o = the buttons: [label, {c money, m cheer, f tiredness, p chance of this ending, L lines}, …]; when there are several endings the first whose dice come up is played. L = [[who, text], …] or a list of such
   lists under A: the first one whose people are all on board (picked at random among those) is said. {g} = whoever sits in front */
const RT_EVS=[
{i:"police",s:"police",v:3,w:"公路警察",t:"刚才开到118，路边牌子写的是90",o:[
 ["缴罚款 ฿500",{c:-500,A:[[["rin","我从112就提醒了，时间也记下来了"]],[["fah","才118？！珐还以为是40"]],[["coach","拳馆的第一张罚单……裱起来"]],[["nar","这趟的第一张罚单，大家沉默了两分钟，然后一起笑了出来"]]]}],
 ["说赶着去比赛",{p:.5,c:0,m:2,L:[["w","哪位是拳手？……那这次先警告，开慢点，也赶得上比赛"]]},{c:-800,L:[["w","我也很赶，赶着写罚单。后座也没系安全带，一共800"]]}]]},
{i:"dog",s:"dog",v:3,t:"一只黑狗冲到车前！刹住了，可它吓得扭了腿",o:[
 ["带去看医生 ฿600",{c:-600,L:[["nar","医生包好腿，它跟着上了车，自己坐到了副驾驶"]],pet:"stray"}],
 ["托给饭馆阿姨照顾 ฿200",{c:-200,L:[["nar","阿姨收下了，回程可以来看它……它已经吃上一串烤鸡了"]]}]]},
{i:"pig",s:"pig",v:3,t:"小猪从前面的皮卡上滚下来，爬起来就冲到我们车前！",o:[
 ["带去看医生 ฿800",{c:-800,L:[["nar","医生说只是擦伤，主人也追上来了，可小猪不肯离开我们的腿，大叔就把它送给我们了"]],pet:"piglet"}],
 ["按喇叭叫前面的大叔",{m:1,L:[["nar","大叔把小猪抱回车上，送来一大包炸猪皮道谢……没人敢当着它的面吃"]]}]]},
{i:"blow",s:"police",w:"检查站警察",t:"请吹一下……车里味道怎么这么冲",o:[
 ["吹气",{m:2,L:[["w","零……可我眼泪都流出来了，这是什么味道"],["nar","上个加油站就打翻了一整瓶泰拳油，没人闻到，因为大家都习惯了"]]}],
 ["打开包给他看",{m:2,L:[["w","十四副没洗过的拳套……可以走了，请快点走"]]}]]},
{i:"cows",s:"cows",r:["isan","central","north"],t:"一群牛过马路，最后一头停在路中间，坐下了",o:[
 ["坐着等它",{m:2,A:[[["ploy","不急，这条路它比我们先来"]],[["mali","它在反刍呢～跟珐吃饭的时候一样"]],[["nar","十分钟后，它站起来了，大家给它鼓掌"]]]}],
 ["按喇叭",{f:1,A:[[["rin","它躺下了，按一声喇叭，多等十四分钟"]],[["nar","牛回头看了看，直接躺下，这回是整群都躺下了"]]]}]]},
{i:"flat",s:"flat",t:"砰！后胎爆了，千斤顶呢……忘在拳馆了",o:[
 ["大家一起抬车",{f:2,m:3,A:[[["fah","要什么千斤顶，珐来抬！……帮一点忙也行"]],[["ploy","数到三就抬……三"]],[["nar","真的抬起来了，一辆已经开过去的车倒回来拍视频"]]]}],
 ["叫修车师傅 ฿400",{c:-400,L:[["nar","师傅两分钟就到，修车铺就在马路对面"]]}]]},
{i:"parade",s:"parade",t:"手机地图带我们抄近路，结果开进了剃度游行队伍正中间",o:[
 ["下去一起跳",{m:4,f:1,A:[[["mali","茉莉领舞一直跳到寺里～主人家还给了盒饭"]],[["nar","主人家以为我们是妈妈那边的亲戚，每人都有盒饭"]]]}],
 ["慢慢跟着队伍",{m:2,L:[["nar","跟了两公里，队伍里的人一直挥手，以为我们是音响车"]]}]]},
{i:"durian",s:"granny",r:["south","central"],w:"路边的奶奶",t:"孩子，载我去市场吧，奶奶只有一点点榴莲，七颗",o:[
 ["奶奶请上车",{m:2,A:[[["rin","这是我测过的最高气味值"]],[["kati","我用嘴巴呼吸……结果连味道都尝到了"]],[["nar","奶奶下车了，味道还坐在车上"]]]}],
 ["榴莲放车顶",{m:1,L:[["nar","奶奶舒服，榴莲舒服，后面那辆车的司机不太舒服"]]}]]},
{i:"monkey",s:"monkey",r:["central"],t:"猴子跳上引擎盖，把雨刷拔下来当剑拿着",o:[
 ["拿香蕉换 ฿40",{c:-40,m:2,A:[[["rin","雨刷还回来了……我的眼镜呢？"]],[["nar","它把雨刷还了回来，顺手拿走了丹师傅的帽子"]]]}],
 ["买新雨刷 ฿250",{c:-250,m:1,L:[["nar","猴子挥着雨刷，一直目送我们到看不见"]]}]]},
{i:"elephant",s:"elephant",r:["north"],t:"迎面走来一头大象，停在车旁，把鼻子伸进车窗",o:[
 ["买甘蔗给它 ฿60",{c:-60,m:3,A:[[["mali","它也牵了茉莉的手～鼻子好软！"]],[["kati","我和大象握手了！……整只手都湿了"]],[["nar","大象吃完甘蔗，免费帮每个人吹了一次头发"]]]}],
 ["关窗户",{L:[["nar","大象隔着玻璃看着，车里再也没人敢吃零食"]]}]]},
{i:"merit",s:"merit",w:"布施会工作人员",t:"先来布施吧！做了功德拳头更重，我保证",o:[
 ["一起布施 ฿100",{c:-100,m:3,A:[[["coach","拳头有没有变重不知道，心倒是轻了"]],[["nar","得到一条圣线绑在方向盘上，什么弯道都不怕了"]]]}],
 ["合掌致意，借过",{m:1,L:[["nar","工作人员合掌回礼，用能传三公里的喇叭祝福我们"]]}]]},
{i:"karaoke",s:"party",t:"旁边的大巴对着我们放卡拉OK，迪斯科灯在玻璃上转",o:[
 ["放歌回击！",{m:3,A:[[["fah","唱到他们认输！……咦，这首珐不会"]],[["mali","对面的大叔还给茉莉鼓掌呢～"]],[["nar","对唱了三首，没有人输，因为没有人在调上"]]]}],
 ["关上窗，跟着摇",{m:2,L:[["nar","没人承认在摇，可整辆车都在晃"]]}]]},
{i:"left",s:"moto",need:["coach"],t:"离开加油站十二公里，车里安静得奇怪……丹师傅不在！",o:[
 ["掉头去接 ฿120",{c:-120,m:2,L:[["coach","我就上了三分钟厕所！……冰咖啡都化光了"]]}],
 ["打给师傅",{m:3,L:[["coach","不用回来，我坐摩托车超过你们了，在下个加油站等着"]]}]]},
{i:"camera",s:"camera",t:"咔嚓！测速相机拍下了整车人……刚好大家都在笑",o:[
 ["直接网上缴费 ฿500",{c:-500,m:2,A:[[["kati","可以给我原图吗？我想裱起来"]],[["nar","拳馆拍得最好的合照，价值五百铢"]]]}],
 ["去警局看看照片 ฿500",{c:-500,m:4,f:1,L:[["nar","警察打印了两张：一张罚单，一张合照"]]}]]},
{i:"fan",s:"fan",w:"加油站小哥",t:"你们是视频里打比赛的那家拳馆吧！我看了九百遍了！",o:[
 ["一起拍合照",{m:3,A:[[["ploy","……我闭眼了，重拍"]],[["nar","拍了十二张，丹师傅每张都闭着眼"]]]}],
 ["在帽子上签名",{c:80,m:2,L:[["w","我再也不脱这顶帽子了！给你们打折，便宜80铢！"]]}]]},
{i:"khaolam",s:"seller",w:"卖竹筒饭的大叔",t:"三筒一百！第四筒大叔送，是个故事",o:[
 ["买 ฿100",{c:-100,m:3,L:[["nar","大叔的故事比红灯还长，后面整排车都在按喇叭"]]}],
 ["只听故事",{m:1,L:[["w","……这时老虎回过头来！想知道结局，三筒一百"]]}]]},
{i:"shrine",s:"shrine",tm:"night",t:"近路经过一座老神龛，木牌写着：“经过前请按三声喇叭”",o:[
 ["按三声喇叭",{m:1,A:[[["fah","有喇叭回了一声！……谁在抓珐的手！"]],[["nar","嘀、嘀、嘀……然后传来一声回应，可是根本没有别的车"]]]}],
 ["赶快开过去",{f:1,L:[["nar","车刚好在神龛前熄火，大家不约而同下车合掌"]]}]]},
{i:"chicken",s:"rooster",t:"一只鸡在过马路，走得很慢，像有约会",o:[
 ["等它过完",{m:2,A:[[["fah","为什么鸡要过马路呢"],["rin","因为烤鸡店在这一边"]],[["kati","走路好帅！像要上拳台一样"]],[["nar","到了对面，它回头叫了一声，像是说“可以走了”"]]]}],
 ["下去抱它过马路",{m:1,L:[["nar","把它好好放到对面，它又走回了原处"]]}]]},
{i:"lost",s:"view",need:["kati"],t:"卡蒂把地图拿反了，我们来到一处地图上没有的悬崖",o:[
 ["停车看风景",{m:4,L:[["kati","这样的迷路，我可以再迷一次吗"]]}],
 ["马上掉头 ฿90",{c:-90,L:[["nar","掉头了，可大家一直往后看，脖子都扭了"]]}]]},
{i:"band",s:"party",r:["isan"],w:"花车歌手",t:"借过借过！……咦，是拳手！先下来跳一段！",o:[
 ["下车跳舞",{m:4,f:2,A:[[["fah","珐跳赢了全村！……腿在抖"]],[["nar","跳了三首歌，每人一瓶红汽水，还多了一整村的新朋友"]]]}],
 ["请让我们过",{m:1,L:[["w","后面的车想超过去！大家给点掌声！"],["nar","全村人鼓掌把我们送过了弯道"]]}]]},
{i:"honest",s:"stall",t:"卖橘子的棚子没有人，只有一个钱罐和一张纸：“相信你哦”",o:[
 ["按价放钱 ฿60",{c:-60,m:2,A:[[["ploy","字写得真好看……人应该也很好"]],[["nar","比城里每一家的橘子都甜"]]]}],
 ["多放一点 ฿100",{c:-100,m:3,L:[["nar","罐子底下还有一张纸：“谢谢，早就知道你是好人”"]]}]]},
{i:"sea",s:"police",r:["south"],t:"“禁止停车看风景”的牌子，正好立在风景最美的地方",o:[
 ["就停一下",{p:.6,m:4,L:[["sp:公路警察","我也是停下来看的……再看五分钟，然后一起走"]]},{c:-400,m:2,L:[["sp:公路警察","风景免费，停车四百"]]}],
 ["尽量开慢",{m:3,L:[["nar","时速十二公里，被骑车的老爷爷超了两次"]]}]]},
{i:"train",s:"train",t:"铁轨与公路并行，火车上的孩子挥手要跟我们比赛",o:[
 ["比！",{m:3,A:[[["fah","再快点！……红灯！耍赖！火车又没有红灯！"]],[["nar","完败，火车不用等红灯"]]]}],
 ["挥手回应",{m:2,L:[["nar","一直挥到火车转弯不见，手比练拳还酸"]]}]]},
{i:"bmovie",bus:1,s:"none",t:"车上的电影正要揭晓凶手，司机关了屏幕，刚好到休息站",o:[
 ["求多看五分钟",{m:3,L:[["nar","司机答应放完，凶手是男主角，全车人一起“啊”了一声"]]}],
 ["问旁边的人",{m:2,A:[[["rin","是园丁，我第四分钟就知道了"]],[["nar","邻座阿姨告诉了我们答案，还顺便剧透了三部我们没看过的"]]]}]]},
{i:"bsleep",bus:1,s:"none",t:"邻座大叔靠在我们拳手肩上睡着了，没人敢动",o:[
 ["让大叔睡",{m:2,L:[["nar","大叔醒来夸肩膀结实，比家里的枕头还好睡"]]}],
 ["塞个枕头给他",{m:2,L:[["nar","大叔说梦话：“谢谢妈”，抱着枕头一直睡到终点"]]}]]},
{i:"bnoodle",bus:1,s:"none",t:"大巴只停十分钟，面刚上桌，还冒着烟",o:[
 ["赶紧吃完！",{m:3,L:[["nar","九分五十秒，碗碗见底，司机还帮忙倒数"]]}],
 ["打包带上车",{m:2,L:[["nar","香味让全车人都饿了，司机多停了十分钟"]]}]]},
{i:"bsnore",bus:1,s:"none",need:["coach"],t:"丹师傅的呼噜声大得全车人都回头看",o:[
 ["叫醒师傅",{m:2,L:[["coach","谁在打呼！……我在睡觉，我怎么知道"]]}],
 ["假装不认识",{m:3,L:[["nar","可师傅的衣服上也印着大大的“诗里猜拳馆”，跟我们一样"]]}]]}];
/* ---------- who stands on the road: small people and things in the same blocks as the driving scene (units of RS) ---------- */
function rtMan(F,x,y,o,t){const ol="#120c1c",b=o.wave?Math.sin(t/130)>0?-2:0:0,sk=o.sk||"#ffd9b5";F.shadow(x+6,y,8,1.6);
  F.box(x+2,y-8,3.5,8,o.pt||"#2c3350",ol);F.box(x+7,y-8,3.5,8,o.pt||"#2c3350",ol);F.box(x+1,y-18,10.5,11,o.sh||"#c8b48a",ol,o.sh2);if(o.belt)F(x+1,y-9,10.5,1.5,o.belt);
  if(o.vest){F(x+1,y-18,3,11,o.vest);F(x+8.500,y-18,3,11,o.vest);F(x+1,y-13,10.5,1.2,"#f4f4e8");}
  F.box(x+1.5,y-28,9.5,10,sk,ol);F(x+3.5,y-24,1.5,2.500,ol);F(x+7.500,y-24,1.5,2.500,ol);F(x+5,y-20.5,2.500,.8,"#b8605a");
  if(o.hat){F.box(x+.5,y-30.5,11.5,3.5,o.hat,ol);F(x-1,y-27.500,14.5,1.2,o.brim||ol);}else{F.box(x+1,y-30,10.5,4,o.hr||"#2b1a2e",ol);F(x+1,y-26,1.5,3,o.hr||"#2b1a2e");}
  const ax=o.left?x-3.5:x+11.5;F.box(ax,y-17+b,3.5,8,o.sh||"#c8b48a",ol);F.box(ax,y-10+b,3.5,2.500,sk,ol);if(o.hold)o.hold(ax+1.7,y-10+b);}
const rtSpr=(F,k,x,y,s,fl)=>{const q=rtI(k),R=RTi[k];if(!q||!R)return;const c=F.ctx,w=q.width*s,h=q.height*s;c.save();c.imageSmoothingEnabled=false;c.translate(x*RS,y*RS);if(fl)c.scale(-1,1);c.drawImage(q,-w/2,-h,w,h);c.restore();};
const rtPet=(F,k,x,y,h,fl,t,a)=>typeof petDraw==="function"&&petDraw(F.ctx,k,x*RS,y*RS,h*RS,fl,t,a);
const RT_EVA={
 police(F,e,t,dk){const X=212-Math.max(0,1-e/420)*0,bl=Math.floor(t/160)%2;for(const [a,b] of [[196,172],[246,158]]){F.shadow(a,b,5,1);for(let i=0;i<5;i++)F(a-4+i*.8,b-2-i*2,8-i*1.6,2,i%2?"#fff":dk("#ff7a2a"));}
  F.box(256,136,46,18,dk("#e9edf5"),"#120c1c");F.box(265,126,26,11,dk("#e9edf5"),"#120c1c");F(267,128,10,8,dk("#7fa6c8"));F(279,128,10,8,dk("#7fa6c8"));F(256,143,46,4,dk("#7a2440"));F(272,122,6,4,bl?"#ff3b4e":"#5a1420");F(278,122,6,4,bl?"#1b2a66":"#4a8aff");F.glow(278,122,24,bl?"rgba(255,60,80,.4)":"rgba(80,140,255,.4)");for(const w of [264,293]){F.disc(w,155,4,"#120c1c");F.disc(w,155,2,"#9aa0aa");}
  rtMan(F,X,170,{sh:dk("#a98f63"),pt:dk("#4a3b2a"),belt:"#2b1a12",hat:dk("#4a3b2a"),vest:"#d8f23a",left:1,wave:1,hold:(a,b)=>{F(a-1.2,b-12,2.4,11,"#ff3b4e");F.glow(a,b-8,9,"rgba(255,70,80,.55)");}},t);},
 dog(F,e,t){const u=Math.min(1,e/620),x=336-u*(336-214);rtPet(F,"stray",x,172,32,-1,t,u<1?"run":e<2400?"sulk":"idle");if(u<1)for(let i=0;i<4;i++)F(x+14+i*6,166-(i%2)*2,4,2.500,"rgba(235,220,190,.7)");},
 pig(F,e,t,dk){F.box(268,138,36,14,dk("#c23a4a"),"#120c1c");F.box(290,128,16,11,dk("#c23a4a"),"#120c1c");F(293,130,9,7,dk("#bfe6ff"));F(268,136,22,2,dk("#7a5a3a"));for(const w of [276,298]){F.disc(w,153,3.6,"#120c1c");F.disc(w,153,1.6,"#9aa0aa");}
  const u=Math.min(1,e/760),x=272-u*56,y=u<.45?146-Math.sin(u/.45*3.14)*22+u/.45*24:170;rtPet(F,"piglet",x,y+2,27,-1,t,u<1?"run":e<2300?"sulk":"idle");},
 cows(F,e,t){const u=Math.min(1,e/900);for(const [a,b,s] of [[272,152,1.15],[240,156,1.25]])rtSpr(F,"ev_cow",a+(1-u)*70,b,RS*s);rtSpr(F,"ev_cow",212+(1-u)*70,174+(e>1300?4:0),RS*1.6);},
 flat(F,e,t,dk){for(let i=0;i<3;i++)F.disc(108-i*5,166-((t/60+i*6)%14),1.8+i*.6,"rgba(230,225,215,.55)");F.box(206,160,14,8,dk("#3a3f55"),"#120c1c",dk("#6a7090"));F(209,157,8,3,dk("#6a7090"));F.disc(236,164,7,"#120c1c");F.disc(236,164,3.4,"#9aa0aa");},
 parade(F,e,t,dk){const u=Math.min(1,e/800),d=(1-u)*90,b=Math.abs(Math.sin(t/200))*2,q=rtI("cr_elephant"),k=2.9,top=168-(q?q.height*k:40)+7;rtSpr(F,"cr_elephant",262+d,168,RS*k,1);F.box(253+d,top,24,5,dk("#d9a21b"),"#120c1c");rtMan(F,259+d,top+1,{sh:"#fff",pt:"#fff",hat:"#ffd34d"},t);
  for(let i=0;i<3;i++)rtMan(F,186+i*16+d*.6,173-(i%2)*4-(i%2?b:2-b),{sh:dk(["#e8558f","#2f8a4f","#4a7de0"][i]),pt:dk("#5a3a7a"),wave:1,left:i%2},t+i*140);},
 granny(F,e,t,dk){rtMan(F,206,170,{sh:dk("#c87ab0"),pt:dk("#6a4a8a"),hr:"#d8d4e0",wave:1,left:1},t);for(let i=0;i<4;i++){const a=228+i*11,b=170-(i===1||i===2?0:1);F.ell(a,b-6,5.5,6.5,"#120c1c");F.ell(a,b-6,4.8,5.8,dk("#a7b83a"));for(let k=0;k<6;k++)F(a-3+k%3*2.6,b-9+Math.floor(k/3)*4,1,1.4,dk("#6a7a1c"));F(a-.6,b-14,1.4,3,"#6a4a2a");}for(let i=0;i<3;i++)F(236+i*9+Math.sin(t/300+i)*2,150-((t/50+i*9)%20),2,2,"rgba(190,220,80,.6)");},
 monkey(F,e,t){const u=Math.min(1,e/420),x=236-u*70,y=168-Math.sin(u*3.14)*40-(u>=1?25:u*25);rtSpr(F,"cr_monkey",x,y,RS*1.05,1);if(u>=1){const a=Math.sin(t/120)*3;F(x+7,y-22+a,1.6,14,"#120c1c");F(x+6.2,y-24+a,3,5,"#8a90a0");}},
 elephant(F,e){const u=Math.min(1,e/900);rtSpr(F,"cr_elephant",222+(1-u)*110,174,RS*3.4,1);},
 merit(F,e,t,dk){for(const x of [200,292]){F(x,118,2,52,dk("#6a4a2a"));}F.box(202,118,90,13,dk("#f2b134"),"#120c1c");F.text("布施功德会",247,125,8,"#7a1c2c");for(let i=0;i<7;i++){F(206+i*12.500,131,6,7-(i%2)*2,["#e23b4e","#fff","#4a7de0"][i%3]);}rtMan(F,214,171,{sh:"#fff",pt:dk("#3a3350"),wave:1,left:1},t);
  F(252,152,2,18,"#6a4a2a");for(let i=0;i<9;i++)F(246+i%3*5,140+Math.floor(i/3)*5,4,3,i%2?"#7fc46a":"#5fa0d8");F.box(243,168,20,3,dk("#d9a21b"),"#120c1c");},
 party(F,e,t,dk){const u=Math.min(1,e/600),d=(1-u)*120,c=["#ff5a8a","#ffd34d","#5ad0ff","#8aff9a"];F.box(206+d,124,100,34,dk("#6a3ab0"),"#120c1c");for(let i=0;i<7;i++){F(211+i*13+d,128,10,10,c[(Math.floor(t/180)+i)%4]);}F(206+d,142,100,3,"#ffd34d");for(const w of [222,288]){F.disc(w+d,159,5,"#120c1c");F.disc(w+d,159,2.4,"#9aa0aa");}for(let i=0;i<3;i++)F.glow(224+i*30+d,132,16,`rgba(255,${120+i*50},220,.35)`);
  for(let i=0;i<4;i++){const a=222+i*22+d,b=112-((t/22+i*17)%30);F(a,b,3,2.500,c[i]);F(a+2.200,b-6,1,7,c[i]);}},
 moto(F,e,t,dk){const S=ROAD.st,V=S&&S.ev;if(!V||V.ask){/* an empty seat: all anybody sees is three dots over the car */const b=Math.sin(t/300);F(137,107+b,30,17,"#120c1c");F(135,109+b,34,13,"#120c1c");F(141,124+b,6,4,"#120c1c");F(137,109+b,30,13,"#fff");F(139,108+b,26,15,"#fff");F(142,122+b,4,4,"#fff");for(let i=0;i<3;i++)if((t/350)%4>i)F(143+i*7,114+b,3.2,3.2,"#2b1a3a");return;}
  if(V.pick!==1)return;const x=Math.max(196,320-(performance.now()-V.at)/9),b=Math.sin(t/60)*.6;F.shadow(x+18,172,20,1.8);for(const w of [6,32]){F.disc(x+w,166,5.5,"#120c1c");F.disc(x+w,166,2.400,"#9aa0aa");}F.box(x+5,156+b,28,6,dk("#e23b4e"),"#120c1c");rtMan(F,x+19,159+b,{sh:dk("#c8283c"),pt:"#1f1f24",hr:"#c9ced8",sk:dk("#b97d55"),wave:1},t);rtMan(F,x+6,160+b,{sh:dk("#ff8a2a"),hat:dk("#ff8a2a"),pt:"#3a3350",left:1},0);F(x+1,150+b,2,9,"#5a527a");},
 camera(F,e,t,dk){F(232,96,3,74,dk("#7a7f90"));F.box(222,86,22,13,dk("#2f3548"),"#120c1c",dk("#6a7090"));F.disc(228,92.500,3.6,"#0d0818");F.disc(228,92.500,1.8,"#5ad0ff");if(e<260){F(0,0,RW,RH,`rgba(255,255,255,${(1-e/260)*.9})`);}F(239,88,2.500,2.500,Math.floor(t/400)%2?"#ff3b4e":"#5a1420");},
 fan(F,e,t,dk){F.box(246,128,20,42,dk("#e23b4e"),"#120c1c",dk("#ff8a8a"));F(249,132,14,9,"#1a2a1a");F(251,134,10,2,"#7aff9a");F.box(272,128,20,42,dk("#e23b4e"),"#120c1c",dk("#ff8a8a"));F(275,132,14,9,"#1a2a1a");rtMan(F,212,171-(Math.sin(t/110)>0?3:0),{sh:dk("#ffd34d"),pt:dk("#2c5fb3"),hat:dk("#e23b4e"),wave:1,left:1},t);},
 seller(F,e,t,dk){rtMan(F,212,171,{sh:dk("#7fae4a"),pt:"#3a3350",hat:dk("#e6c288"),brim:dk("#c9a05a"),wave:1,left:1},t);F.box(232,158,42,4,dk("#8a5a34"),"#120c1c");F(235,162,2.500,9,"#5a3a20");F(268,162,2.500,9,"#5a3a20");for(let i=0;i<8;i++)F.box(234+i*4.8,143,3.6,15,dk(i%2?"#d8c06a":"#b89a48"),"#120c1c");for(let i=0;i<3;i++)F.disc(244+i*8,140-((t/45+i*8)%16),1.6,"rgba(240,240,240,.5)");},
 shrine(F,e,t,dk){F(230,142,3,28,"#6a4a3a");F(248,142,3,28,"#6a4a3a");F.box(222,136,37,6,dk("#a8283c"),"#120c1c");F.box(228,120,25,16,dk("#d9a21b"),"#120c1c");for(let i=0;i<5;i++)F(224+i*3.4,120-i*3,33-i*6.800,3,dk(i%2?"#2f8a4f":"#e8892a"));F(237,125,7,11,"#1a0c14");F.glow(240,130,20,"rgba(255,150,60,.5)");for(const x of [226,254]){F(x,130,1.4,6,"#ff7a5a");F(x,129,1.4,1.4,Math.floor(t/200)%2?"#ffe08a":"#ff5a2a");}for(let i=0;i<3;i++)F(214+i*5+Math.sin(t/400+i*2)*4,150-i*7,9,9,`rgba(200,240,230,${.10+.05*Math.sin(t/300+i)})`);},
 rooster(F,e){const u=Math.min(1,e/3800);rtSpr(F,"cr_rooster",250-u*38,152+u*20-(Math.floor(e/220)%2)*1.500,RS*1.2,1);},
 view(F,e,t){for(let i=0;i<6;i++){const a=206+i*18+Math.sin(t/900+i)*5,b=96+Math.sin(i*2.1)*14;F(a,b,3,1,"#fff");F(a+3,b-1,2,1,"#fff");F(a-2,b-1,2,1,"#fff");}F(200,150,3,20,"#8a5a34");F(296,150,3,20,"#8a5a34");F(200,154,99,2.500,"#a9744a");F(200,162,99,2.500,"#a9744a");},
 stall(F,e,t,dk){F(206,130,3,40,"#6a4a2a");F(272,130,3,40,"#6a4a2a");for(let i=0;i<6;i++)F(200+i*13.500,124,13.500,8,i%2?"#fff":dk("#ff8a2a"));F.box(206,152,69,6,dk("#a9744a"),"#120c1c");for(let i=0;i<9;i++){F.disc(213+i*6.200,149-(i%2)*2.500,3.4,"#120c1c");F.disc(213+i*6.200,149-(i%2)*2.500,2.8,dk("#ff9a2a"));}F.box(262,141,9,10,dk("#c0c6d6"),"#120c1c");F(263,144,7,3,"#e23b4e");F.box(222,134,34,10,"#fff8e0","#120c1c");F.text("相信你哦",239,139.500,6,"#7a3a1c");},
 train(F,e,t,dk){const d=((t/9)%420)-60;F(0,129,RW,1.500,"#6a6458");for(let i=0;i<4;i++){const x=RW+30-d-(-i*58);F.box(x,110,54,17,dk(i?"#4a7de0":"#e2a020"),"#120c1c");F(x,120,54,2.500,"#fff");for(let k=0;k<4;k++){F(x+5+k*12,113,8,6,dk("#dff2ff"));F(x+7+k*12,114-(Math.sin(t/120+k+i)>0?2:0),3,3,"#ffd9b5");}}},
 none(){}};
RTi.ev_cow=[26,17,x=>{RTb(x,"#f1e6d6",[5,4,16,8],[3,5,3,6]);RTb(x,"#b5622e",[8,4,5,4],[15,6,5,5],[5,9,3,3]);RTb(x,"#d9c9b4",[5,11,16,1]);RTb(x,"#f1e6d6",[6,12,2,4],[9,12,2,4],[16,12,2,4],[19,12,2,4]);RTb(x,"#3a2418",[6,15,2,1],[9,15,2,1],[16,15,2,1],[19,15,2,1]);RTb(x,"#f1e6d6",[1,2,6,6]);RTb(x,"#e8a0a0",[0,6,4,3]);RTb(x,"#1a1026",[3,4,1,1],[1,7,1,1]);RTb(x,"#d8c08a",[2,0,1,2],[6,0,1,2]);RTb(x,"#b5622e",[7,3,2,2]);RTb(x,"#b5622e",[21,4,1,6],[21,10,2,2]);}];
/* ---------- the event itself ---------- */
const rtEvMin=o=>Math.min(...o.slice(1).map(x=>-(x.c||0)));/* v1.91.583 (play-test): a camp with no money must always have an answer it can afford */
function rtEvPick(S){const R=G&&G.region,on=new Set([...S.riders,...(!G||roadCoachIn(G)?["coach"]:[])]),said=R?(R.evSaid=R.evSaid||[]):[],bus=S.plan.car==="none",r=S.plan.D.r;
  const has=k=>typeof hasPet==="function"&&G&&hasPet(G,k),ok=RT_EVS.filter(e=>!!e.bus===bus&&(!e.r||e.r.includes(r))&&(!e.need||e.need.every(x=>on.has(x)))&&(!e.tm||S.end===e.tm)&&!(e.i==="dog"&&has("stray"))&&!(e.i==="pig"&&has("piglet"))&&(!G||S.demo||e.o.some(o=>rtEvMin(o)<=G.cash)));
  if(!ok.length)return null;let L=ok.filter(e=>!said.includes(e.i));if(!L.length){if(R)R.evSaid=said.filter(i=>!ok.some(e=>e.i===i));L=ok;}
  const w=e=>(e.v||1)+(e.r?1:0);let n=Math.random()*L.reduce((a,e)=>a+w(e),0),e=L[0];for(const q of L){n-=w(q);if(n<=0){e=q;break;}}if(R)(R.evSaid=R.evSaid||[]).push(e.i);return e.i;}
const rtEvCrew=S=>new Set([...S.riders,...(!G||roadCoachIn(G)?["coach"]:[]),"nar","w"]);
Object.assign(ROAD,{
 rtEvent(i){const S=this.st,m=S.marks[i],E=RT_EVS.find(e=>e.i===m.ev);if(!E||!document.querySelector("#roadtrip .rtw")){this.rtOn(i);return;}S.hold=1;S.f=m.i/S.road.N;S.fv=0;RMK.sfx("rgbrake");RAMB.low(.3);buzz&&buzz(24);
  S.ev={E,i,t0:performance.now(),q:[{n:E.w?"w":"nar",t:E.t}],k:0,ask:1,frz:performance.now()-S.t0};const c=document.querySelector("#roadtrip .rtscn");if(c&&!RMK.calm())mcAnim(c,[{translate:"0 0"},{translate:"9px 2px",offset:.2},{translate:"-5px -1px",offset:.5},{translate:"2px 0",offset:.8},{translate:"0 0"}],{duration:300,easing:"steps(6)"});
  /* v1.91.587: once the answer is given, a tap on the picture moves on too, not only on the text box */
  if(c)c.onclick=e=>{const V=this.st&&this.st.ev;if(!V||V.ask&&V.k===V.q.length-1/* v1.91.591: only while the question itself is up; "take it to the vet" has a line before the naming question and that line ignored the tap */||e.target.closest("[data-rd]"))return;e.stopPropagation();this.next();};
  document.getElementById("roadtrip").classList.add("rtevon");this.rtEvSay();},
 rtEvSay(){const S=this.st,V=S.ev,l=V.q[V.k],e=document.querySelector("#roadtrip .rtsay");if(!e||!l)return;const sp=l.n.startsWith("sp:"),npc=l.n==="w"||sp,who=l.n!=="nar"&&!npc,nm=npc?(sp?l.n.slice(3):V.E.w||""):who?rtNm(l.n):"",im=l.n==="coach"?faceSrc("coach","happy"):who?faceSrc(l.n,l.f||"happy","casual"):"";
  const last=V.k===V.q.length-1,O=last&&V.ask?V.opt||V.E.o.map(o=>o[0]):null;e.classList.toggle("nar",!who&&!npc);e.classList.toggle("npc",npc);e.classList.toggle("evq",!!O);
  e.innerHTML=(who?`<img src="${im}" alt=""><div><b>${esc(nm)}</b><p>${esc(l.t)}</p></div>`:npc?`<div><b>${esc(nm)}</b><p>${esc(l.t)}</p></div>`:`<p>${esc(l.t)}</p>`)+(O?`<div class="rtevo">${O.map((t,j)=>`<button class="btn${j?"":" primary"}" data-rd="ev" data-v="${j}">${esc(t)}</button>`).join("")}</div>`:`<i class="rtnx">▸</i>`);
  mcAnim(e.firstElementChild,[{transform:"translateY(8px)",opacity:0},{transform:"none",opacity:1}],{duration:130,easing:"steps(4)"});if(O&&!RMK.calm())[...e.querySelectorAll(".rtevo .btn")].forEach((b,j)=>mcAnim(b,[{transform:"scale(.7)",opacity:0},{transform:"scale(1.05)",opacity:1,offset:.7},{transform:"none"}],{duration:190,delay:120+j*70,easing:"steps(6)",fill:"backwards"}));if(who||npc)RMK.sfx("tick");},
 rtEvGo(j){const S=this.st,V=S&&S.ev;if(!V||!V.ask)return;const on=rtEvCrew(S);RMK.sfx("ui");
  if(V.pet){const k=V.pet,nm=PET_NAMES[k]||[];V.ask=0;V.opt=null;if(j<nm.length){if(G&&!S.demo){adoptPet(G,k,nm[j],S.front||S.riders[0]);save();}V.q=[{n:"nar",t:RT_EVPET[k].yes.replace("{p}",nm[j])},...(on.has("coach")?[{n:"coach",t:RT_EVPET[k].coach}]:[])];RMK.sfx("level");}else V.q=[{n:"nar",t:RT_EVPET[k].no}];V.pet=null;V.k=0;this.rtEvSay();return;}
  const o=V.E.o[j];if(!o)return;V.pick=j;V.at=performance.now();const can=x=>!G||S.demo||(x.c||0)>=0||G.cash>=-x.c,P=o.slice(1).filter(can),X=P.find(x=>x.p==null||Math.random()<x.p)||P[P.length-1]||o[o.length-1],c=X.c||0;
  if(c<0&&G&&!S.demo&&G.cash<-c){toast("钱不够");return;}V.ask=0;if(G&&!S.demo){if(c){G.cash+=c;S.cash=G.cash;}for(const f of roadRiders(G)){if(X.m)f.morale=Math.min(100,(f.morale||0)+X.m);if(X.f)f.fatigue=Math.min(100,(f.fatigue||0)+X.f);}save();}
  this.rtEvPay(c);if(X.m||X.f)toast([X.m?`${"士气"} +${X.m}`:"",X.f?`${"疲劳"} +${X.f}`:""].filter(Boolean).join(" · "));
  let L=X.L;if(!L){const K=X.A.filter(a=>a.every(l=>on.has(l[0]))),P=K.length>1?K.filter(a=>a[0][0]!=="nar"):K;L=P[Math.floor(Math.random()*P.length)]||X.A[X.A.length-1];}
  V.q=L.map(l=>({n:l[0],t:l[1]}));V.k=0;if(X.pet&&PET_NAMES[X.pet]){V.pet=X.pet;V.q.push({n:"nar",t:RT_EVPET[X.pet].ask});V.ask=1;V.opt=[...PET_NAMES[X.pet],RT_EVPET[X.pet].leave];}this.rtEvSay();},
 rtEvPay(c){if(!c)return;const S=this.st,e=document.getElementById("rtcash");if(!e)return;const b=e.querySelector("b");if(b)b.textContent=fmt(S.cash);RMK.sfx(c<0?"rgbump":"coin");mcAnim(e,[{transform:"scale(1)"},{transform:"scale(1.18)"},{transform:"none"}],{duration:240,easing:"steps(6)"});},
 rtEvNext(){const S=this.st,V=S&&S.ev;if(!V)return;if(V.k<V.q.length-1){V.k++;this.rtEvSay();return;}if(V.ask)return;const i=V.i;S.t0+=performance.now()-V.t0;S.ev=null;const el=document.getElementById("roadtrip"),e=document.querySelector("#roadtrip .rtsay");if(el)el.classList.remove("rtevon");if(e)e.classList.remove("npc","evq");this.rtOn(i);},
 rtEvDraw(){const S=this.st,V=S.ev,x=S.x,now=performance.now(),e=now-V.t0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,RW*RS,RH*RS);
  /* the camera goes in on the car and whoever stands in front of it */
  const k=V.E.s==="none"||V.E.s==="view"?0:RMK.calm()?1:Math.min(1,Math.max(0,(e-120)/300)),z=1+(V.E.s==="train"||V.E.s==="party"?.42:.72)*(k*k*(3-2*k)),cx=RW/2+(V.E.s==="camera"?34:42)*k,cy=RH-RH/z/2;x.imageSmoothingEnabled=false;x.setTransform(z,0,0,z,Math.min(0,Math.max(RW*RS*(1-z),RW*RS/2-cx*RS*z)),RH*RS/2-cy*RS*z);
  roadDraw(x,S,V.frz);const F=decorPainter(x,RS),dim=(ROAD_DIM[S.wet?"wet":S.time]||0)*.7,dk=c=>dim?shadeHex(c,-Math.min(.6,dim)):c;try{(RT_EVA[V.E.s]||RT_EVA.none)(F,RMK.calm()?9999:e,RMK.calm()?0:now,dk);}catch(err){}
  if(e<620&&V.E.s!=="none"&&V.E.s!=="camera"){const q=Math.min(1,e/120);F.box(S.carX+20,96-q*8,9,20,"#ffd34d","#120c1c");F(S.carX+23.500,98.500-q*8,2.200,10,"#120c1c");F(S.carX+23.500,111-q*8,2.200,2.500,"#120c1c");}}});
const RT_EVPET={stray:{ask:"它眼睛眨都不眨地看着我们……要收养它吗？取什么名字好",leave:"托给附近的寺庙",yes:"{p}加入拳馆了！一路上尾巴把座椅拍得啪啪响",no:"龙婆收下了它，它跑去亭子里的风扇前躺下，像是寺庙的主人",coach:"这到底是拳馆还是动物园……先给它拿水来"},
 piglet:{ask:"小猪在腿上睡着了……要收养它吗？取什么名字好",leave:"还给大叔",yes:"{p}加入拳馆了！取名的工夫，它吃光了车上两包零食",no:"大叔把它抱回车斗，小猪一直哼哼着跟我们道别，直到转弯",coach:"绝对不准在它面前说“烤猪肉”"}};
{const _a=ROAD.act;ROAD.act=function(a,v){const S=this.st;if(S&&S.phase==="drive"&&a==="ev"){this.rtEvGo(+v);return;}return _a.apply(this,arguments);};
 const _n=ROAD.next;ROAD.next=function(){if(this.st&&this.st.ev){this.rtEvNext();return;}return _n.apply(this,arguments);};
 const _s=ROAD.rtStop;ROAD.rtStop=function(i){const m=this.st&&this.st.marks[i];if(m&&m.ev){this.rtEvent(i);return;}return _s.apply(this,arguments);};
 const _t=ROAD.rtStep;ROAD.rtStep=function(dt,now){const r=_t.apply(this,arguments),S=this.st;if(S&&S.ev&&S.x&&S.x.canvas.isConnected)this.rtEvDraw();return r;};}
