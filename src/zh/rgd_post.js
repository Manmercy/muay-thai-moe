/* ================= v1.91.577 (Man, 28 Dec 2026): "I love the pictures in Kru Daeng's letters, I want to see lots of them, they would make good Kru Daeng cards" ·
   "just use those letter pictures; clear the mini-game by its condition and you get that Kru Daeng card" =================
   Sixteen of his thirty-six letters, one in every province, each a card with its own picture. The stage of that province gives it: level 3 cleared, or the duel won.
   Every address was misread at the post office, that is why it lies there. A card joins the game only when its picture is in a/ (LET_READY), so nothing is promised that cannot be shown.
   let_surin is the card at the end of the quest. Codex brief: 01_Source_Art/Events_2027_Art_Brief/BRIEF.md, section B2 */
const LET_READY=["chiangrai","nan","lampang","uttaradit","udon","suphan","khonkaen","ubon","lopburi","phetchaburi","chanthaburi","surat","chumphon","nakhonsi","songkhla","buriram"]; /* v1.91.580: Codex drew the last fourteen */
const LET_LV=3,letId=p=>"let_"+p;
/* the stage's condition, for the one line under the levels */
const letDone=(G,p)=>{const k=RG_STG[p],s=MGR.rec(G,k).s;return MGR.L[k].lv?s.slice(LET_LV-1).some(v=>v>0):s.some(v=>v>1);};
const letHow=p=>MGR.L[RG_STG[p]].lv?`通过等级 ${LET_LV} 以上`:"赢得对决";
{const N=(t,cg)=>cg?{n:"nar",t,cg}:{n:"nar",t},T=(t,m)=>dlS("金叶师傅",t,m),D=(t,m)=>dlC(t,m),S=(t,m)=>dlS("阿橙",t,m),K=(t,f)=>({n:"kati",f:f||"happy",l:"casual",t});
/* n: which letter · t: the card's name · q: its line · a: what the post office read · l: the letter · e: what happens when somebody reads it out today */
const L={
 chiangrai:{n:1,t:"剃头第一天",q:"先别笑，会长出来的",a:"信封上写着“清凉”，邮局看成了清莱",l:["给阿金：第一天他们就把我头剃了，光溜溜的。风一吹，冷到下辈子","我找了半个钟头梳子，才想起没东西可梳。先别笑，会长出来的 — 阿丹"],e:[T("……他比我先光的头"),D("才早三个月",1),T("早就是早")]},
 nan:{n:3,t:"追着你跑",q:"我天天第一，因为我想着你在前面跑",a:"信封上写着“难分难舍”，邮局看成了难府",l:["给阿金：每天早上要跑十公里。我天天第一，因为我想着你在前面跑","中士问谁教我跑步的。我说没人教，我只是一直没追上 — 阿丹"],e:[T("我不是在躲你，我是跑去买油条",1),D("……四十年了才知道",1)]},
 lampang:{n:5,t:"名叫“背包”的枕头",q:"咔嚓一声，满树的鸟都飞了",a:"信封上写着“难办”，邮局看成了南邦",l:["给阿金：这里枕头不够，我拿包当枕头，醒来脖子就歪一边了。队伍往左走，我的脸朝右","我那大块头战友抱住我的头一扳，咔嚓一声，满树的鸟都飞了。现在能转了，我先朝你家那边转 — 阿丹"],e:[N("拜布看完，问那个朋友叫什么。她想知道他用的是哪一招"),D("名字不知道，只记得那声响")]},
 uttaradit:{n:7,t:"为一盘饭打架",q:"我赢了一盘饭，和一个朋友",a:"信封上写着“诚意”，邮局看成了程逸",l:["给阿金：这里一人一盘饭。我想添，厨子说想要就打一架。他有碗柜那么大","我缠麻绳，他举锅盖，打到饭都凉了，最后分着吃。我赢了一盘饭，和一个朋友 — 阿丹"],e:[S("那个厨子后来呢"),D("就是来爸婚礼的那个叔叔啊，吃了七桌的那位")]},
 udon:{n:9,t:"钢盔木瓜沙拉",q:"不知道这头盔能挡什么，捣出来倒是真香",a:"信封上写着“想喝乌龙”，邮局看成了乌隆",l:["给阿金：没有石臼，我就拿钢盔捣木瓜沙拉，全连都来排队","中士过来问是谁的头盔，我说是您的。不知道这头盔能挡什么，捣出来倒是真香 — 阿丹"],e:[N("塔婷连看三遍，然后去问五金店这种头盔多少钱一顶"),D("别，会生锈")]},
 suphan:{n:11,t:"阿暖每晚都抱着我睡",q:"营地新来了只狗，棕毛，耷拉耳朵，名叫阿暖",f:"let_suphan",a:"信封上写着“素林”，这种字，邮局看成了素攀",l:["给阿金：营地新来了只狗，棕毛，耷拉耳朵，名叫阿暖。毯子只有一条，它连毯子带我一起压着睡","我的床只剩十厘米，剩下全是它的。可它身上真暖，我不敢动，怕吵醒它 — 阿丹"],e:[T("要是这页先到，我就不用扫三年寺院了",1),D("……可你练出步法了啊",1),T("阿丹！",1)]},
 khonkaen:{n:13,t:"没放假的四月",q:"我用纸串了花环，给自己戴上",a:"信封上写着“空静”，邮局看成了孔敬",l:["给阿金：泼水节没放假。我爬到小山上，看远处村子放火箭，真好看，可惜听不见声音","我用纸串了花环，给自己戴上。阿暖也有一条，被它吃了。明年我给你戴 — 阿丹"],e:[N("金叶师傅什么也没说，转身剪了半个钟头彩纸，说是要贴门上的")]},
 ubon:{n:15,t:"中士的裤子",q:"它不是偷，只是跑得比主人快",a:"信封上写着“捂温”，邮局看成了乌汶",l:["给阿金：今早中士在洗澡，阿暖叼着他的裤子满场跑。我追阿暖，中士追我，全连以为是操练，也跟着跑","最后裤子找回来了，只剩一条腿。它不是偷，只是跑得比主人快 — 阿丹"],e:[K("那中士怎么办！","surprised"),D("中士就穿着一条裤腿点名啊，没人敢看")]},
 lopburi:{n:17,t:"队伍前的歌",q:"跟着唱的只有一只，就是阿暖",a:"信封上写着“话不离你”，邮局看成了华富里",l:["给阿金：我睡过头了，中士罚我在队伍前唱歌。我唱了你喜欢的那首，扯着嗓子唱的","前排全捂上了耳朵，跟着唱的只有一只，就是阿暖。可中士背过身去擦眼睛，说是进了灰 — 阿丹"],e:[N("艾丽西亚请丹师傅唱一句"),D("不要",1),T("第一句就跑调了",2)]},
 phetchaburi:{n:20,t:"十二个人加一只的合影",q:"照片里人人都睁着眼，除了我",a:"信封上写着“芙蓉比你”，邮局看成了佛丕",l:["给阿金：今天拍了合影，十二个人加一只。阿暖坐在正中间，比谁都稳","照片里人人都睁着眼，除了我。照相的说胶卷用完了，我就永远在那张照片里睡着了 — 阿丹"],e:[T("什么芙蓉？我叫阿金"),D("那是比喻！",1),T("……下回比喻，要对得上名字",1)]},
 chanthaburi:{n:22,t:"榴莲突袭食堂",q:"离鼻子就一拃",a:"信封上写着“尖，注意！”，邮局看成了尖竹汶",l:["给阿金：食堂是草顶。今天一颗榴莲砸穿屋顶，正掉进我的饭盘，离鼻子就一拃","我一动没动，战友都夸我镇定，其实是腿麻了。然后我们把它吃了，真好吃 — 阿丹"],e:[N("金叶师傅看完，就去把厨房屋顶一片一片敲了一遍"),S("妈，担心就直说嘛",1),T("我在看有没有白蚁！",1)]},
 surat:{n:24,t:"是雨，不是眼泪",q:"今天信纸有点湿，是下雨",a:"信封淋了雨，只剩一个“素”字，邮局猜是素叻他尼",l:["给阿金：你一直没回信。中士说你肯定生气了，我说你肯定在苦练","今天信纸有点湿。是下雨，不是眼泪。屋顶正好漏在我脸上，两边都漏 — 阿丹"],e:[N("金叶师傅把这封信拿到门口晒太阳，虽然它早就干了四十年")]},
 chumphon:{n:27,t:"走水路寄",q:"邮局去不了，我就试试走水路",a:"信封上写着“船篷”，邮局看成了春蓬",l:["给阿金：营地淹水了，没有船。我就把信折成船，放走了六只","邮局去不了，我就试试走水路。要是有纸船停在家门口，记得打开看看 — 阿丹"],e:[T("……那年雨季，有只纸船卡在寺门口的空心菜丛里",1),N("大家都安静了"),T("墨全化开了，我还以为是小孩玩的。……不过我留着了",1)]},
 nakhonsi:{n:30,t:"帐篷飞走的那晚",q:"别的帐篷全飞了，我的没飞",a:"信封上写着“老困”，邮局看成了洛坤",l:["给阿金：今晚刮大风，别的帐篷全飞了，我的没飞，因为我挂在绳子上","我挂到天亮，进去一看，阿暖四脚朝天睡着，什么都不知道。我给它盖好毯子，又去跑十公里了 — 阿丹"],e:[N("查芭看完，点了一下头"),{n:"chaba",f:"happy",l:"casual",t:"……绳子不错"}]},
 songkhla:{n:33,t:"第一次看海",q:"比我想的还大，可是你不在这儿",a:"信封上写着“送卡”，邮局看成了宋卡",l:["给阿金：我见到海了，比我想的还大。我在沙滩上画了你的脸，眉毛画大了点。第一个浪就把它抹掉了","我不怪那浪，它大概也想见你。以后我带你来 — 阿丹"],e:[S("那你带妈去了没有"),D("……还没",1),T("我有一件泳衣，买了三十年，还没拆封",1)]},
 buriram:{n:36,t:"清晨五点",q:"不用来接我，太早了。……不过，你要是来了，我会很高兴",f:"let_buriram",a:"邮袋在武里南从火车上掉了，离家就差一站",l:["给阿金：明天我就退伍了，火车清晨五点到素林。不用来接我，太早了，你好好睡","……不过，你要是来了，我会很高兴 — 阿丹"],e:[N("那天站台空空的，他攥着路边的花一直等到中午"),N("如今金叶师傅把闹钟定在清晨五点，尽管五点没什么事要做")]}};
const BG_={north:"mountain",isan:"night_isan",central:"river_night",south:"samila"};
for(const p of LET_READY){const X=L[p],f=letId(p);CARDS[f]={c:"coach",r:"SR",rg:1,let:1,t:X.t,q:X.q,hint:`小游戏：${ROAD_DEST[p].name} · ${letHow(p)}`,bg:BG_[ROAD_DEST[p].r],face:"coach_face",need:G=>!!(dlQ(G)&&(!DL_P.includes(p)||dlQ(G).got[p]||dlQ(G).s>1)&&letDone(G,p)),
  steps:[N(`书信：${X.n}`),N(X.a),...X.l.map(t=>N(t,f)),...X.e]};CARD_ART[f]={f,at:2};}
CARDS.let_surin={c:"coach",r:"SSR",rg:1,let:1,t:"清晨五点的素林站",q:"来接你，晚了点",hint:"把四封信送到金叶师傅手里",bg:"surin_station",face:"coach_face",need:G=>!!(dlQ(G)&&dlQ(G).s===3),steps:[
  N("还是那个站台，还是清晨五点，这回站着两个人"),D("来接你，晚了点",1),N("金叶师傅直视前方，抱着胳膊，一脸凶相，头顶却红透了","ssr_daeng_station"),T("才四十年",2),N("两人的肩膀刚好挨着，谁也没挪开","ssr_daeng_station"),D("这饭盒有几层"),T("四层。……最底下那层是阿暖的，我多做了一份",1),N("丹师傅笑得把饭盒都放下了。那趟火车晚开了两分钟")]};CARD_ART.let_surin={f:"ssr_daeng_station",at:2};}
/* the line on a stage: which letter waits here, or the card itself once it is yours */
function mgLetter(G,k){const p=Object.keys(RG_STG).find(p=>RG_STG[p]===k),id=p&&letId(p),C=id&&CARDS[id];if(!C||!dlQ(G))return "";const o=(G.cards||{})[id];
  return o?`<button class="mglt got" data-act="mgread" data-v="${id}"><img src="${ASSET}${CARD_ART[id].f}.webp" alt=""><span><small>${o.rd?"丹师傅的书信卡":"获得丹师傅的书信卡！"}</small><b>${esc(C.t)}</b></span><em>${o.rd?"再读一遍":"阅读"} ▸</em></button>`
   :`<div class="mglt"><i class="mgenv" style="background-image:url(${ASSET}letters_items.webp)"></i><span><small>这里有丹师傅的信</small><b>${letHow(p)} 可得卡片</b></span></div>`;}
ACT.mgread=d=>{const m=UI.modal,C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o)return;o.seen=true;G.cardPend=(G.cardPend||[]).filter(x=>x!==d.v);UI.modal=null;playScene(C.steps,()=>{const q=(G.cards||{})[d.v];if(q&&!q.rd)q.rd=1;save();UI.modal=m?{...m,res:null}:null;render();},{bg:C.bg,look:"casual"});};
Object.assign(BGIMG,{thong_camp:"bg_thong_camp.webp",surin_station:"bg_surin_station.webp",nan_steps:"bg_nan_steps.webp",suphan_yard:"bg_suphan_yard.webp",surat_pier:"bg_surat_pier.webp",buriram_rail:"bg_buriram_rail.webp"});
(()=>{const s=document.createElement("style");s.textContent=`.mglt{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:11px;align-items:center;width:100%;margin:12px 0 0;padding:7px 10px;text-align:left;font:inherit;color:#fff;background:rgba(0,0,0,.26);border:0;border-radius:0}.mglt span{display:grid;line-height:1.3}.mglt small{color:#cfc4ee;font-size:13px}.mglt em{font-style:normal;font-weight:700;color:#ffe9b0;white-space:nowrap}.mglt.got{cursor:pointer;touch-action:manipulation;padding:8px 10px 12px;background:#5a3a1c;box-shadow:0 0 0 2px #0c0818,inset 0 3px 0 #a8742e,inset 0 -5px 0 #38220e}.mglt.got:active{translate:0 3px}.mglt img{width:44px;height:56px;object-fit:cover;object-position:50% 20%;box-shadow:0 0 0 2px #ffd34d}.mgenv{display:block;width:44px;height:44px;background-size:400% 400%;background-position:0 33.333%}`;document.head.appendChild(s);})();
