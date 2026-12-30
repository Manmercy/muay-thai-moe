/* v1.91.122 (Man): Baiyok and Pailin become characters you can grow close to — chat, gifts, time together, heart scenes and love —
   once the camp has fought her often and beaten her more often than not (6 bouts, 4 wins, any of our fighters).
   Both stay in their own corner of the story: Pailin keeps running Vector in Bangkok; Baiyok, once she is yours and fighting free in white,
   can move into the camp. Their romance keeps its own track (G.xlov / G.xlex) beside the heroines' and the regional champions'. */
const XL_IDS=["prod_B","pailin"],XL_NEED={n:6,w:4};
const xlIs=id=>XL_IDS.includes(id);
const xlRec=(G,id)=>{let n=0,w=0;for(const c of G.cal||[])if(c.b===id&&G.F[c.a]){n++;if(c.res==="W")w++;}return {n,w};};
const xlOn=(G,id)=>!!(G&&G.xl&&G.xl[id]&&G.xl[id].open!=null&&G.F[id]);
const xlLov=(G,id)=>!!(G&&G.xlov&&G.xlov[id]!=null);
const xlLovN=G=>G&&G.xlov?Object.keys(G.xlov).filter(k=>G.F[k]).length:0;
const xlDue=(G,id)=>{const f=G.F[id];if(!f||xlOn(G,id))return false;if(id==="pailin"&&typeof vecSettled==="function"&&!vecSettled(G))return false;/* v1.91.249: not while she is trying to take Ploy away */if(id==="prod_B"&&!(G.prodigy&&G.prodigy.B==="prod_B"))return false;const r=xlRec(G,id);return r.n>=XL_NEED.n&&r.w>=XL_NEED.w;};
const xlWho=id=>id==="prod_B"?"白钰":"派琳";
const xlCamp=(G,f)=>f.camp==="player"?"诗里猜拳馆":f.id==="pailin"?"维克特拳馆":f.indie?"自由":"黄金虎";
function xlOpen(G,id){G.xl=G.xl||{};G.xl[id]={open:absWeek(G)};const f=G.F[id];f.met=true;f.know=f.know||{};if((f.bond||0)<12)f.bond=12;f.lastTouch=absWeek(G);G.chatIn=G.chatIn||{};G.chatIn[id]=G.week;}
function xlTake(G,id){G.xlov=G.xlov||{};G.xlov[id]=absWeek(G);if(G.xlex)delete G.xlex[id];if(G.friendz)delete G.friendz[id];if(G.mono)delete G.mono;add(G,id,"morale",12);}
function xlBreak(G,id){if(!xlLov(G,id))return;delete G.xlov[id];G.xlex=G.xlex||{};G.xlex[id]=absWeek(G);add(G,id,"bond",-20);add(G,id,"morale",-15);}
/* weekly: new chats once she is close enough (same rhythm as the heroines), a lover texts at least every other week */
function xlWeekly(G){G.chatIn=G.chatIn||{};try{xlProofWeekly(G);}catch(e){console.error("xl proof",e);}const rng=mulberry32(G.seed*37+G.week*11+5);
  for(const id of XL_IDS){if(!xlOn(G,id))continue;const f=G.F[id];if(G.chatIn[id]||isAway(G,id))continue;if(gameWeek(G)-(G.chatLastAbs?.[id]??-999)<(xlLov(G,id)?2:3))continue;
    if(xlLov(G,id)||(f.bond||0)>=CHAT_BOND&&rng()<.35+((f.bond||0)>=50?.1:0))G.chatIn[id]=G.week;}}
/* time together — five places each, in order; after that a short visit from a small pool */
function xlHang(id){const f=G.F[id];if(!f||!xlOn(G,id)||G.freeUsed||isAway(G,id))return;G.freeUsed=true;f.lastTouch=absWeek(G);f.xlDate=f.xlDate||0;
  const D=XL_DATE[id],i=f.xlDate,first=i<D.length,d=first?D[i]:XL_AGAIN[id][(i-D.length)%XL_AGAIN[id].length];f.xlDate++;
  const gain=first?7:4;save();AU.startMusic("date");
  playScene([...d.steps(G),{inject:G2=>{add(G2,id,"bond",gain);add(G2,id,"morale",4);return [{n:"nar",t:`亲密度：${f.name} +${gain}`}];}}],()=>{AU.startMusic("hub");save();render();},{bg:d.bg,look:"casual"});}
function xlHangHTML(id){const f=G.F[id],D=XL_DATE[id],i=f.xlDate||0;const nx=i<D.length?D[i].name:"随意见个面";
  return `<h2>陪伴：${esc(f.name)}</h2><p class="meta">${id==="pailin"?"派琳在曼谷 · 等她来清迈时再约吧":"配合对方的时间约见"} · 使用这周的空闲时间</p>
   <div class="acts"><button class="actbtn hspot" data-act="xhanggo" data-id="${id}" ${G.freeUsed?"disabled":""}><b>${esc(nx)}</b><small>${i<D.length?`新地点 ${i+1}/${D.length}`:"免费"}</small></button></div>`;}
function xlBreakAsk(id){const f=G.F[id];if(!xlLov(G,id))return;playScene([{n:"nar",t:`真的要跟${f.name}分手吗？`,choice:[
    {t:"分手",fx:G2=>xlBreak(G2,id),then:XL_BREAK[id]},{t:"先不要",nk:1,then:[{n:"nar",t:"收起手机之前，只打了“想你”就传了出去"}]}]}],()=>{save();render();},{bg:"night",look:"casual"});}
/* which heart scene is due (25 / 45 / 65 closeness, in order) */
const xlHeartDue=(G,id,k)=>xlOn(G,id)&&!isAway(G,id)&&(G.F[id].bond||0)>=XL_HEART_AT[k]&&(k===0||G.seen["xlh_"+id+"_"+(k-1)])&&gameWeek(G)-(G.xlHeartAbs||-99)>=2;
const XL_HEART_AT=[25,45,65];
Object.assign(ACT,{xhang:d=>{UI.modal={type:"xhang",id:d.id};render();},xhanggo:d=>{UI.modal=null;xlHang(d.id);},xbreak:d=>xlBreakAsk(d.v)});

/* ---------- Baiyok ---------- */
SPK.prod_B={name:"白钰",color:"#d9b24a"};
/* v1.91.166 (Man): Baiyok gets a full kit like everyone else — Fah's tree (her old Division B rival line, 48 skills), Lv.42 legend tips of her own,
   two hidden powers, a signature and a hot-form title. As a rival she still fights without skills (skInert in engine.js); the kit opens when she moves in. */
const BY_CAP={
 fah_0a5:["by_0a5","千手之肘","Lv.42 · 传说级 · 把抄来的千招，化成只属于自己的一肘 · 肘威力 +22% 肘命中 +4% · 白钰拿手：体力消耗 −1%",r=>({staSave:.01*r})],
 fah_0b5:["by_0b5","自由之肘","Lv.42 · 传说级 · 不映照任何人的招式，生平第一次随心而战 · 肘得分 +16% 肘威力 +12% 士气效果 +2% · 白钰拿手：士气效果 +1%",r=>({mor:.01*r})],
 fah_1a5:["by_1a5","百拳","Lv.42 · 传说级 · 一拳一拳数着，再也不会落空 · 拳威力 +18% 拳得分 +10% 体力消耗 −4% · 白钰拿手：拳命中 +1%",r=>({hit:{punch:.01*r}})],
 fah_1b5:["by_1b5","第一场大雨","Lv.42 · 传说级 · 重拳像练习时落下的第一场大雨 · 拳威力 +24% 拳命中 +3% 体力低时命中 +3% · 白钰拿手：闪避 +1%",r=>({evade:.01*r})],
 fah_2a5:["by_2a5","翡翠母招","Lv.42 · 传说级 · 没人见过的笑容，瓦解对手的架势 · 反击 +6% 反击威力 +16% 闪避 +2% · 白钰拿手：反击 +1%",r=>({ctr:.01*r})],
 fah_2b5:["by_2b5","白色翡翠","Lv.42 · 传说级 · 穿着自己的白色战袍，站到最后一回合 · 体力低时命中 +6% 体力恢复 +18% 士气效果 +2% · 白钰拿手：体力恢复 +3%",r=>({regen:.03*r})]};
const BY_NM={ /* v1.91.169 (Man): Muay Thai names — real strikes and mae mai/luk mai (only ones the five don't use), with Baiyok's story kept in the descriptions and the passives */
 tiger:["奶奶亲传劈肘","七岁时奶奶教的，由上往下劈的肘 · 肘威力 +12% 命中 +2%"],
 f_cut:["影子肘","把对手刚用过的斜肘，原样还回去 · 肘威力 +8% 肘命中 +1.5%"],
 f_flex:["木柄跳绳","被动 · 所有训练疲劳 −5%"],
 f_storm:["三拍抄招","只看一次对手的连击，就还以同样的连击：劈肘、割肘、转身肘 · 肘威力 +12% 肘命中 +3% 肘得分 +6%"],
 f_thunder:["锯齿换步","Lv.14 · 母招 · 左右换步闪躲，像跳绳换脚一样左右出肘 · 肘威力 +14% 肘命中 +4%"],
 f_sky:["台中央反射肘","Lv.22 · 宗师级 · 肘威力 +16% 拳威力 +8% 肘命中 +3%"],
 fah_rush:["数到十的直拳","边前进边在心里数，连打直拳 · 拳命中 +2% 拳得分 +8%"],
 f_blitz:["前压刺拳","整个回合安静地用刺拳逼退对手 · 拳命中 +1.5% 拳得分 +6% 体力消耗 −2%"],
 reckless:["黄金虎铁身","被动 · 进攻耗体力 −8%"],
 f_tornado:["勾拳上勾拳连打","直拳、勾拳、上勾拳，全照笔记本写的 · 拳命中 +3% 拳威力 +10% 拳得分 +8%"],
 f_hurricane:["逼角勾拳","Lv.14 · 用短勾拳不停逼近，整回合不累 · 拳命中 +4% 拳威力 +12% 体力消耗 −3%"],
 f_heaven:["穿透内围直拳","Lv.22 · 宗师级 · 拳威力 +16% 拳命中 +4% 拳得分 +8%"],
 grin:["静默架势","体力低于45时命中 +3%"],
 f_taunt:["引诱反击距离","站着不动，等对手沉不住气冲进来 · 反击 +3% 闪避 +1%"],
 f_party:["擂台高手","被动 · 所有比赛EXP +6%"],
 f_show:["引来欢呼的肘","漂亮的一肘，第一次让观众喊出她的名字 · 士气效果 +2% 拳得分 +4% 腿得分 +4% 体力低时命中 +2%"],
 f_smile:["爪哇人撒网","Lv.14 · 子招 · 张开手臂接拳，在内围还击 · 体力低时命中 +5% 反击 +4% 士气效果 +2%"],
 f_star:["奶奶的母招","Lv.22 · 宗师级 · 闪避 +3% 反击 +5% 体力低时命中 +4% 体力恢复 +10%"],
 fah_0a1:["抄招飞身肘","Lv.26 · 抄招 · 只看一次对手的飞身肘，就更准地还回去 · 肘威力 +14% 肘命中 +2%"],
 fah_0a2:["复刻之眼","被动 · Lv.30 · 肘威力 +3% · 每回合记住对手打中最多的那一招，下一回合该招命中 +1% 威力 +2%（每级）"],
 fah_0a3:["借力之肘","Lv.34 · 抄招 · 借对手冲来的力，穿过防守把肘顶回去 · 肘威力 +14% 肘得分 +8%"],
 fah_0a4:["为拳开路的肘","被动 · 强化前压拳路线 · Lv.38 · 拳威力 +2.5% 体力消耗 −0.5%"],
 fah_0b1:["镜面转身肘","Lv.26 · 镜面之肘 · 把对手刚转出的转身肘，用一样的形还回去 · 肘得分 +14% 士气效果 +1%"],
 fah_0b2:["重叠的影子","被动 · 映照回去的招式，比原版更美 · Lv.30 · 肘得分 +3% 士气效果 +0.4%"],
 fah_0b3:["双象合牙","Lv.34 · 镜面之肘 · 子招 · 轻轻移动，双肘合起砸下 · 闪避 +1.5% 肘威力 +10% 肘得分 +6%"],
 fah_0b4:["面无表情的肘","被动 · 强化静守路线 · Lv.38 · 体力低时命中 +1% 士气效果 +0.5%"],
 fah_1a1:["七拍连打","Lv.26 · 数拍之拳 · 七连打，从不数错 · 拳得分 +10% 拳威力 +10% 体力消耗 −2%"],
 fah_1a2:["跑者之肺","被动 · Lv.30 · 耗体力 −1.5% 体力恢复 +3%"],
 fah_1a3:["逼进角落","Lv.34 · 数拍之拳 · 一句话不说，把对手逼进角落 · 拳威力 +16% 拳命中 +2%"],
 fah_1a4:["施压步伐","被动 · 强化静守路线 · Lv.38 · 体力低时命中 +1% 反击 +0.6%"],
 fah_1b1:["唯一一记勾拳","Lv.26 · 自由之拳 · 不听任何人命令，随心打出的一拳 · 拳威力 +18% 体力低时命中 +2%"],
 fah_1b2:["拳手之心","被动 · Lv.30 · 体力低时命中 +1.2% 拳威力 +1%"],
 fah_1b3:["台中央对轰","Lv.34 · 自由之拳 · 在台中央一步不退地对打 · 拳威力 +14% 内围防守 +0.3"],
 fah_1b4:["为肘开路的拳","被动 · 强化映照路线 · Lv.38 · 肘威力 +3%"],
 fah_2a1:["拨臂还击","Lv.26 · 诱敌反击 · 用手臂拨开拳头，立刻还击 · 反击 +4% 闪避 +1.5%"],
 fah_2a2:["锁定对手的眼","被动 · Lv.30 · 士气效果 +0.5% 反击 +0.6%"],
 fah_2a3:["乌鸦撕巢","Lv.34 · 诱敌反击 · 子招 · 拨开拳头，在对手冲来时还击 · 反击 +3% 反击威力 +14%"],
 fah_2a4:["静默肘距","被动 · 强化映照路线 · Lv.38 · 肘命中 +1.5% 反击威力 +2%"],
 fah_2b1:["奶奶的站桩","Lv.26 · 不动之姿 · 再痛也面不改色 · 体力低时命中 +4% 体力恢复 +10%"],
 fah_2b2:["奶奶的稳膝","被动 · Lv.30 · 体力低时命中 +1.5%"],
 fah_2b3:["白衣重振","Lv.34 · 不动之姿 · 像没事一样站起来，拍掉灰尘 · 体力恢复 +15% 士气效果 +1.5%"],
 fah_2b4:["静默步伐","被动 · 强化前压拳路线 · Lv.38 · 体力消耗 −1% 拳得分 +3%"]};
const byFxAdd=(a,b)=>{const o={...a};for(const k in b){if(b[k]&&typeof b[k]==="object"){o[k]={...(a[k]||{})};for(const w in b[k])o[k][w]=(o[k][w]||0)+b[k][w];}else o[k]=(o[k]||0)+b[k];}return o;};
(function byKit(){if(SKILLS.prod_B||!SKILLS.fah)return;REQ_ALIAS.prod_B="fah";
  SK_LINES.prod_B=["映照路线","前压拳路线","静守路线"];
  SKILLS.prod_B=SKILLS.fah.map(s=>{const c=BY_CAP[s.id];if(!c){const n=BY_NM[s.id];return n?{...s,name:n[0],desc:n[1]}:s;}const [id,name,desc,ad]=c;return {...s,id,name,desc,fx:r=>byFxAdd(s.fx(r),ad(r))};});
  TRAITS.prod_B=[{id:"by_count",name:"数到一百也不落空",desc:"拳命中 +4% · 攻击体力消耗 −5%",fx:{hit:{punch:.04},staSave:.05}},
    {id:"by_grandma",name:"奶奶的拳法",desc:"反击 +4% · 局间恢复 +10%",fx:{ctr:.04,regen:.1}}];
  SIGNATURE.prod_B={name:"木柄跳绳",desc:"亲密度 ♥ Lv.7以上 · 肘威力 +12% · 体力消耗 −5%",fx:{dmg:{elbow:.12},staSave:.05}};
  SK_ROOTS.prod_B=[[{"n":"抄招","m":"看过一次，马上就能还回去"},{"n":"镜面之肘","m":"用肘把对手的招式映照回去"}],[{"n":"数拍之拳","m":"数好的连打，绝不落空"},{"n":"自由之拳","m":"随心打出每一拳"}],[{"n":"诱敌反击","m":"安静等待，在对手冲来时还击"},{"n":"不动之姿","m":"穿着白色战袍，站到最后"}]];
  HOT_TITLES.prod_B={name:"开始会笑的天才",desc:"命中和闪避略升",prep:.026,ev:.012};})();
/* in the camp she fights on Fah's lines like a main-cast fighter; her points are re-spent along her home line once (on moving in, or the first load after this update) */
function byCampKit(G){const f=G&&G.F&&G.F.prod_B;if(!f||f.camp!=="player")return;
  if(!HOME_STYLE.prod_B){HOME_LINE.prod_B=HOME_LINE.fah;HOME_STYLE.prod_B=HOME_STYLE.fah;LINE_K.prod_B=[.05,.03,.06];LINE_KR.prod_B=[0,0,0];/* v1.91.168: her own line tuning — Fah's offsets assume Fah's stronger hidden powers; with these she lands level with Fah (sim: 5 girls + Baiyok, Fah-shaped stats, Lv.25/32/42) */}
  if(f.byKit)return;f.byKit=1;f.skills={};f.equip=[];f.spv=2;f.sp=SP_PER_LV(f)*Math.max(0,(f.lvl||1)-1);if(f.trLv==null){f.trLv=3;f.trBase=3;}if(!f.trait)f.trait=TRAITS.prod_B[0].id;
  const L=HOME_LINE.prod_B,ord=[...skillList("prod_B")].sort((x,y)=>((x.line===L?0:x.school==="build"?1:2)-(y.line===L?0:y.school==="build"?1:2)));
  let go=true;for(let i=0;go&&f.sp>0&&i<400;i++){go=false;for(const sk of ord){if(f.sp>0&&learnSkill(G,"prod_B",sk.id)){go=true;break;}}}}
const XL_PROF={
 prod_B:{age:20,height:"171cm",blood:"B",bday:"2月14日",home:"清迈 · 梅卡运河边的奶奶家",heritage:"奶奶的拳法（进黄金虎拳馆之前）",
  personality:"安静话少，太诚实，看起来很冷淡。其实很温柔，只是不知道怎么表达。正在生平第一次学着享受泰拳",likes:["木柄跳绳","早上五点的粥","练习时的雨"],
  dislikes:["哨子声","黑色战袍","“按计划”这个词"],hobby:"每踢一百下就记进小笔记本。笔记本后半本是水彩画，从来没给人看过",
  story:"七岁起跟奶奶学泰拳，学校运动会每年都拿第二。十三岁进黄金虎拳馆当珀洛伊的替补。因为抄招很快，被叫作天才，自己却从不觉得厉害。直到用自己的名字出战的那一天",
  secret:"跟诗里猜拳馆打过的比赛门票，全都收在鞋盒里，背面写着结果"},
 pailin:{age:31,height:"175 cm",blood:"A",bday:"8月23日",home:"呵叻 · 现住曼谷，维克特研究室附近的公寓",heritage:"呵叻拳法（跟珀洛伊同门）+ 运动科学",
  personality:"很有自信，什么都用数字想，很会逗人。不太肯认错，但对数据永远诚实。非常重视家人和公道，最讨厌欺负女性的男人。嘴上不说，其实很担心妹妹",likes:["不加糖的黑咖啡","电子表格","考艾的云海"],
  dislikes:["说“运气”的人","没有单位的数据","被叫作珀洛伊的姐姐","看不起女性的男人"],hobby:"早上五点跑步，会带三支手表",
  story:"呵叻体育老师家的长女，比珀洛伊更早开始打拳，在曼谷读运动科学，创立了维克特拳馆。那笔资金是谁出的，她后来才知道",
  secret:"珀洛伊的第一副拳套，至今还收在工作室的架子上。珀洛伊以为早就被丢掉了"}};
Object.assign(GIFTS,{
 yb_rope:{name:"刻了名字的木柄跳绳",price:600,bond:18,only:"prod_B",cat:"keep"},yb_ribbon:{name:"金线新发带",price:1500,bond:40,only:"prod_B",cat:"wear"},
 pl_pen:{name:"刻了名字的钢笔",price:1400,bond:20,only:"pailin",cat:"keep"},pl_scarf:{name:"紫色呵叻丝巾",price:2600,bond:42,only:"pailin",cat:"wear"}});
const XL_GPREF={prod_B:{love:["yb_rope","yb_ribbon","khanom","wrap","malai"],like:["sausage","tea","photo","shorts","mongkhon"],dislike:["stickers"]},
 pailin:{love:["pl_pen","pl_scarf","coffee","book","bracelet"],like:["tea","sketch","spa","prajiad"],dislike:["doll"]}};
const XL_GLINES={prod_B:{love:"……给我的？从来没有人只因为想送，就送我东西。我会每天用",like:"谢谢……我会珍惜",ok:"谢谢",dislike:"……不知道该贴在哪里。不过，谢谢"},
 pailin:{love:"……你收集我的数据，比我想的还准。我会每天用，还会数用了几天",like:"不错，满分十分，给八分",ok:"谢谢你",dislike:"布偶……我寄给珀洛伊，那孩子喜欢假装不喜欢这种东西"}};
const XL_GAGAIN={prod_B:{food:["又是{g}……上次的，我一个晚上就吃完了","分一半给奶奶。她问是谁送的，我还没回答"],wear:["上次的还没破。不过这个，留到比赛那天用","又一个{g}……这样就能轮流用了"],keep:["又是{g}，我收到跟门票同一个盒子里","你记得我喜欢……会记得的人，不太多"],exp:["又来了……好，那天我不练习"]},
 pailin:{food:["又是{g}呢。你隔几周买一次，我开始做记录了","这次的我分给研究室的大家，让他们知道，也有人会送我礼物"],wear:["又一个{g}，我星期一和星期四轮流用","上次的还很新。不过这个我也收下，不是说我想要哦"],keep:["又是{g}。我摆在办公桌上，每天都有人问","数据再确认：你记得我喜欢的东西"],exp:["又来了？我会把时间空下来"]}};
for(const id of XL_IDS){if(typeof PROFILES!=="undefined"&&!PROFILES[id])PROFILES[id]=XL_PROF[id];if(!GIFT_PREF[id])GIFT_PREF[id]=XL_GPREF[id];if(!GIFT_LINES[id])GIFT_LINES[id]=XL_GLINES[id];if(!GIFT_AGAIN[id])GIFT_AGAIN[id]=XL_GAGAIN[id];if(typeof SOUV_LOVE!=="undefined"&&!SOUV_LOVE[id])SOUV_LOVE[id]=id==="prod_B"?["n_umbrella","p_lampang"]:["c_bencharong","i_praewa"];}
Object.assign(TELL_MEET,{prod_B:"……好。河边寺庙的广场，我先过去",pailin:"好啊。我搭傍晚六点的飞机，晚上九点，在朋友公寓楼下的咖啡馆见"});
Object.assign(TELL_SPOT,{prod_B:"河边寺庙的广场",pailin:"宁曼路中段的深夜咖啡馆"});
const XL_YES={prod_B:"……我不知道该怎么回答，没有人教过我……可是，心跳得比第五回合还快。所以，答案大概是“好”",
 pailin:"你今天会说什么，我早就算到了……可是没有算到，自己会这么高兴。我答应"};
const XL_WAIT={prod_B:"……我还不懂自己的心情，想要一点时间。不是说不行",pailin:"数据还不够……请让我再收集一点。不要误会，不是说不行"};
const XL_BREAK={prod_B:[{n:"prod_B",f:"pout",l:"casual",t:"……知道了"},{n:"prod_B",f:"pout",l:"casual",t:"我不在人前哭，奶奶是这样教的……不过今晚，我会多踢一会儿沙袋"}],
 pailin:[{n:"pailin",f:"sad",l:"casual",t:"……早就有征兆了，只是我不想相信自己的数据"},{n:"pailin",f:"sad",l:"casual",t:"谢谢你老实告诉我。请走吧，趁我还没改变主意，把你留下来"}]};

/* the opening scenes — after 6 bouts and 4 losses she comes to find out why */
EVENTS.push({id:"xl_open_prod_B",look:"casual",bg:"camp_night",pri:45,when:G=>xlDue(G,"prod_B"),steps:[
 {inject:G=>{const r=xlRec(G,"prod_B");return [{n:"nar",t:"晚上九点多，训练场的灯已经关了，拳馆门口站着一个拿着小笔记本的人影"},
  {n:"prod_B",f:"happy",l:"casual",t:`我数过了，跟这间拳馆打了 ${r.n} 场，赢 ${r.n-r.w} 负 ${r.w}`}];}},
 {n:"prod_B",f:"pout",l:"casual",t:"在黄金虎，连输两场就要加练三小时。我已经加到不知道还能加哪里了"},
 {n:"prod_B",f:"happy",l:"casual",t:"所以我来问，站在赢我的选手角落的那个人……这间拳馆，练了什么我没练的？"},
 {n:"nar",t:"你怎么回答？",choice:[
  {t:"“先练得开心，再练得辛苦”",fx:G=>add(G,"prod_B","bond",4),then:[{n:"prod_B",f:"pout",l:"casual",t:"开心……我写下来了。还不懂，不过写下来了"}]},
  {t:"“练完以后，有一起吃饭的人在等”",fx:G=>add(G,"prod_B","bond",6),then:[{n:"prod_B",f:"flustered",l:"casual",t:"……晚饭也算？我从来没想过，那也算练习"}]},
  {t:"“自己来看吧，星期天”",fx:G=>add(G,"prod_B","bond",5),then:[{n:"prod_B",f:"happy",l:"casual",t:"星期天……好，我会在大家起床前来"}]}]},
 {n:"prod_B",f:"pout",l:"casual",t:"……可以问你的号码吗？也许会有想问的事，关于泰拳的。只是泰拳"},
 {fx:G=>xlOpen(G,"prod_B")},{n:"nar",t:"跟白钰成为朋友了 · 可在角色页聊天、送礼、一起出去"}]});
EVENTS.push({id:"xl_open_pailin",look:"casual",bg:"cafe",pri:45,when:G=>xlDue(G,"pailin"),steps:[
 {n:"nar",t:"📱 没存过的曼谷号码：“明天我在清迈，大学前的咖啡馆，十点。不来的话，就当你认输咯”"},
 {inject:G=>{const r=xlRec(G,"pailin");return [{n:"nar",t:"派琳先到了，平板盖在桌上，第二杯黑咖啡已经少了一半"},
  {n:"pailin",f:"happy",l:"casual",t:`${r.n}数据说我该赢的比赛，我输了 ${r.w} 场……今天，我不是以维克特负责人的身份来的`}];}},
 {n:"pailin",f:"pout",l:"casual",t:"我只是一个想知道答案的人。我测不到的那个变数是什么，又为什么它在你的拳馆，不在我的研究室"},
 {n:"nar",t:"你怎么回答？",choice:[
  {t:"“测得到的话，就不是泰拳了”",fx:G=>add(G,"pailin","bond",4),then:[{n:"pailin",f:"pout",l:"casual",t:"这是我最讨厌的答案……不过，我还没有数据反驳"}]},
  {t:"“因为她们是为了等着她们的人而打，不是为了数字”",fx:G=>add(G,"pailin","bond",6),then:[{n:"pailin",f:"flustered",l:"casual",t:"……十年前，珀洛伊跟我说过同样的话，一字不差"}]},
  {t:"“现在说了就没意思了吧”",fx:G=>add(G,"pailin","bond",5),then:[{n:"pailin",f:"happy",l:"casual",t:"真狡猾呢。那我只好继续收集你的数据了"}]}]},
 {n:"pailin",f:"happy",l:"casual",t:"交换联系方式吧，纯粹为了研究……我来清迈的事，请不要告诉珀洛伊"},
 {fx:G=>xlOpen(G,"pailin")},{n:"nar",t:"跟派琳成为朋友了 · 可在角色页聊天、送礼、一起出去"}]});

/* ---------- chats (5 topics each · a reply moves her closeness a little) ---------- */
CHAT.prod_B=[
 {id:"yb_count",x:[
  ["左踢三百，右踢三百，结束了……没有人帮我数，所以传给你，请你数",[["数过了，刚好六百，好厉害",2,"……有人帮忙数，不知道为什么，就变轻了"],["也让腿休息一下吧",1,"从来没有人担心过我的腿，谢谢"],["怎么不是七百？",0,"好，明天七百"]]],
  ["在黄金虎，踢的次数不够，哨子就会一直吹到够为止。我现在睡觉时还听得到",[["这里没有哨子，只有阿丹姨喊吃饭的声音",2,"……喊吃饭的声音。我想听那个"],["慢慢忘掉吧",1,"我正在努力"],["那也算练出了纪律",0,"……哦"]]],
  ["我要睡了，明天五点",[["晚安，希望你别梦到哨子",2,"……要是梦到，我就改想阿丹姨的声音"],["五点在寺庙广场见",1,"好，不要迟到"],["嗯",0,"嗯"]]]]},
 {id:"yb_grandma",x:[
  ["奶奶问我，最近为什么吃饭变慢了",[["那你怎么回答？",1,"我说，有人教我，饭不是十分钟就该吃完的东西。奶奶笑到咳嗽"],["奶奶看得真仔细",2,"奶奶什么都看在眼里……她还问了，教我的人叫什么名字"],["吃快一点也不错啊",0,"……我已经比较喜欢慢慢吃了"]]],
  ["回合最后用的那一肘，是七岁时奶奶教我的。那时候，还没有人叫我天才",[["奶奶的拳法，是白钰身上最美的",2,"我会跟奶奶说，她一定很高兴"],["好想见见你奶奶",2,"奶奶也想见你，她说带你来喝粥"],["不是在黄金虎学的吗？",0,"他们叫我丢掉，我没有丢"]]],
  ["星期天奶奶要煮酸咖喱。你有空的话……",[["有空！我一定去",2,"……我会叫奶奶煮得不要太辣"],["我看看行程",1,"没关系，下次也可以"],["我不太能吃辣",0,"奶奶会帮你煮清汤……奶奶比我温柔"]]]]},
 {id:"yb_fah",x:[
  ["珐传来白底金边缠手带的照片，问我还有没有在用",[["你现在每场比赛都还在用吧？",2,"每场都用。不过不要告诉珐，她会得意"],["珐是在关心你",1,"……我知道，只是不知道怎么回关心我的人"],["跟她说说话吧",0,"我打了三次，删了三次"]]],
  ["在黄金虎的时候，每天晚上都要看珐的影片，他们说，要像珐那样打",[["可是现在，你用自己的方式打",2,"嗯。战袍是自己选的，招式是自己选的，想说话的人，也是自己选的"],["珐真的很强",1,"很强。不过总有一天，我会赢她"],["很辛苦吧",0,"已经习惯了"]]],
  ["下次我要是赢了珐，你会生气吗？",[["谁打得好，我就为谁高兴",2,"……这是我听过最公平的答案"],["我当然帮珐加油",0,"应该的，因为珐是你拳馆的人"],["试试看啊",1,"我会试"]]]]},
 {id:"yb_rain",x:[
  ["下雨了，寺庙广场都是泥，我还在练习",[["可以来拳馆的屋檐下练哦",2,"……真的？进去前我会擦脚"],["小心滑倒哦",1,"已经滑倒两次了，不痛"],["下雨天就休息吧",0,"我不知道怎么休息"]]],
  ["小时候奶奶说，雨是天使在鼓掌。所以我喜欢在下雨天练习",[["那天使是白钰的粉丝呢",2,"你会说奇怪的话。不过，我喜欢"],["奶奶说的话真美",1,"奶奶说什么都很美，除了钱的事"],["淋湿会感冒哦",0,"我没有感冒过"]]],
  ["雨停了，天空好橘……我拍了照，传给你",[["好漂亮，谢谢你传给我",2,"我第一次把天空的照片传给别人"],["拳馆的天空也是同样的颜色",1,"那，我们看的是同一片天空"],["手机的镜头很清楚呢",0,"……是奶奶买给我的"]]]]},
 {id:"yb_smile",x:[
  ["今天赢了庙会的比赛。观众说，我举起手时在笑，我自己没有发现",[["好想看，传影片来",2,"……不要笑，我不太会笑"],["恭喜！",1,"谢谢"],["在拳台上笑，会被打回来哦",1,"我知道……我会小心"]]],
  ["以前拳馆的教本里，没有写可以在拳台上笑。所以，我以为自己不会笑",[["你会笑，只是以前没有一起笑的人",2,"现在，有了"],["慢慢练习就好",1,"我对着镜子练过，奶奶说很可怕"],["不笑也很帅啊",0,"那，我不对你笑了"]]],
  ["我要是更常笑，你会高兴吗？",[["最高兴了",2,"……那，我多笑一点。只有你在的时候"],["先为自己笑吧",2,"先为自己……我写下来了"],["你喜欢就好",0,"嗯"]]]]}];
CHAT.pailin=[
 {id:"pl_data",x:[
  ["这是你们拳馆三个月的记录。丢掉第一回合的比例比平均高12%，拿下第五回合的比例却高31%。你对她们做了什么",[["我只是说，深呼吸，享受第一回合",2,"……享受第一回合。我在表格加上这一栏"],["拳馆的秘密",1,"小气。那我自己分析"],["刚好而已",0,"没有31%的巧合"]]],
  ["在我们研究室，每次开会都把你的拳馆叫作“图表外的数值”",[["听起来像夸奖",2,"……是夸奖，请先别得意"],["在图表外才好啊",1,"对你好，对我来说是头痛的根源"],["为什么那样叫？",0,"因为预测不了，这不是很明显吗"]]],
  ["今晚我要看你们拳馆的影片到两点。不用担心，我有咖啡",[["睡一下吧，影片又不会跑",2,"……你说话像珀洛伊。好吧，到一点"],["来交换笔记吧",1,"做梦去吧"],["加油！",1,"谢谢你"]]]]},
 {id:"pl_ploy",x:[
  ["珀洛伊有好好吃三餐吗？请不要说是我问的",[["有吃，连珐的香肠都偷吃",2,"……那就好。小时候，她只肯吃煎蛋配饭"],["为什么不自己问她？",1,"我问的话，她会说“姐姐不要管”。我知道的"],["还不知道",0,"你应该知道的，你是她的经理"]]],
  ["珀洛伊十岁时在第一回合KO获胜，大家都说是天赋。没有一个人问她累不累",[["第一个问的人，是派琳吧",2,"……是。结果，我还是去了曼谷，把那孩子跟那句话留在一起"],["珀洛伊比你想的还坚强",1,"我知道，坚强过头了"],["有天赋是好事啊",0,"……对看的人来说"]]],
  ["谢谢你照看我妹妹。这句话，我只说一次",[["一次就够了，我会记住",2,"……回答得好到让人生气呢"],["珀洛伊会照顾自己",1,"是啊。不过，有人帮忙更好"],["不客气",0," "]]]]},
 {id:"pl_run",x:[
  ["五点二十分，跑完十公里，平均心率148。只是想给你看",[["比昨天快呢",2,"……你连昨天的记录都记得吗"],["起得真早",1,"我比所有闹钟都早起"],["148不会太高吗？",0,"在标准内，不用担心"]]],
  ["常有人问我，明明不太比赛了，为什么还跑。你觉得呢",[["因为跑步能让脑袋清醒",2,"答对了。能替我回答的人，你是第一个"],["因为还想上场吧",2,"……你已经读得懂我了，不公平"],["不知道",0,"没关系的"]]],
  ["下次要不要一起跑？我会放慢速度……一点点",[["要！不过别丢下我",2,"每一公里我都会等你，说好了"],["我可以骑车跟吗？",1,"犯规。不过，准许"],["没办法啦",0,"那我自己跑"]]]]},
 {id:"pl_vector",x:[
  ["今天，我又解除了一份以前的投资合约，研究室一片安静",[["你做了对的事",2,"……谢谢。我想要有一个人，对我这样说"],["维克特没事吧？",1,"不知道。不过，我会找一条不用出卖自己的路"],["钱好可惜",0,"……那笔钱，附带了更高的代价"]]],
  ["大家都说，干脆搬到清迈好了。我回答，跟你们没关系",[["那跟谁有关系？",2,"……跟我。连我自己，都还没回答自己"],["曼谷也是好地方",1,"是啊，数据也这么说"],["来清迈吧，空气很好",1,"你真会推销"]]],
  ["我现在还是相信，科学能让选手更安全。只要不忘记，选手也是人",[["这就是派琳不一样的地方",2,"……等我灰心的时候，会想起这句话"],["赞成",1,"太好了，那我们是同一队的"],["人也是一组数字啊",0,"……以前我也这样想，所以才走错了路"]]]]},
 {id:"pl_korat",x:[
  ["母亲把三层便当盒寄到了公寓，我吃不完",[["寄一层来清迈吧",2,"不能邮寄……我搭飞机带去"],["你妈妈在担心你",1,"母亲担心每一个人，除了她自己"],["放冰箱吧",0,"已经放了"]]],
  ["小时候，父亲会帮我们计山路的时间。我一直赢到珀洛伊十三岁，之后就再也没赢过",[["所以才不跟妹妹比赛跑了吗？",1,"我改成比我赢得了的，例如数学"],["怀念那时候吗？",2,"……每次看到考艾的雾"],["珀洛伊真的很强",1,"因为是我妹妹，当然的"]]],
  ["要是哪天我说，等起雾的时候带你去考艾，你会来吗",[["一定去，告诉我日期",2,"……我去查过去十年的气象数据，找最好的那一天"],["全馆一起去？",1,"不，这次不是拳馆旅行"],["让我想一想",0,"不急"]]]]}];

/* ---------- time together: five places each, then short visits ---------- */
const xB=(f,t)=>({n:"prod_B",f,l:"casual",t}),xP=(f,t)=>({n:"pailin",f,l:"casual",t}),xN=t=>({n:"nar",t});
const XL_DATE={
 prod_B:[
  {name:"河边寺庙的广场，早上五点",bg:"river_dawn",steps:G=>[xN("天还没亮，白钰在罗望子树的树枝上挂了一个沙袋，脖子上挂着跳绳"),xB("happy","很准时……我以为你起不来"),
   xN("她递来一条旧跳绳，木柄磨损了，留着手指的痕迹"),xB("pout","一百下，不准停……开玩笑的，五十下就好"),xN("你跳到三十下就喘不过气停了，白钰短短地笑了一声，又慌忙转过脸"),xB("flustered","我没有笑……是风的声音")]},
  {name:"奶奶的粥店",bg:"food",steps:G=>[xN("老排屋里的粥店，白钰的奶奶帮你盛了一碗鱼片粥，碗比孙女的大一倍"),xB("pout","奶奶，你从来没有给我盛这么多"),
   xN("奶奶小声告诉你，孙女听说你要来，四点就起来切姜了"),xB("flustered","奶奶！……不用全部说出来"),xB("happy","……慢慢吃，这里没有人在计时")]},
  {name:"躲雨看旧影片",bg:"camp_rain",steps:G=>[xN("雨变大了，两个人逃到拳馆屋檐下。白钰用手机打开自己以前的比赛，黑色战袍，没有笑容"),
   xB("sad","影片里的这个人，全都赢了。可是她当时是什么感觉，我一点都想不起来"),{n:"nar",t:"要说什么？",choice:[
    {t:"“那，现在是什么感觉？”",fx:G2=>add(G2,"prod_B","bond",2),then:[xB("flustered","……冷。还有，不希望雨停")]},
    {t:"“影片里的人也很厉害，不过我更喜欢现在坐在旁边的人”",fx:G2=>add(G2,"prod_B","bond",3),then:[xB("flustered","……影片我关掉了，不用再看了")]}]}]},
  {name:"清迈的庙会",bg:"fair",steps:G=>[xN("星期六晚上的庙会，白钰站在射飞镖赢娃娃的摊子前，一动也不动"),xB("happy","我全中了，可是他没有给我大的娃娃"),
   xN("又买了一轮，结果全都没中。白钰笑得很大声，旁边的人都回头了"),xB("flustered","……对不起。好久没有笑得这么大声了"),xN("回家路上，白钰一直紧紧握着那个最小的娃娃")]},
  {name:"傍晚的素贴山",bg:"mountain",steps:G=>[xN("素贴山的观景台，清迈城里的灯火，慢慢地一盏一盏亮起来"),xB("happy","在黄金虎七年，我从来没有上来过，因为星期天也要练习"),
   xB("pout","现在，我有自己的星期天了……我想这样用"),xN("风很大，头发上的金色发带飞了起来，你伸手抓住了它"),xB("flustered","……谢谢。可以帮我绑吗？后面我看不到")]}],
 pailin:[
  {name:"宁曼路的深夜咖啡馆",bg:"cafe",steps:G=>[xN("派琳点了两杯黑咖啡，一杯给你，一杯给自己，还有一杯备用"),xP("happy","关于你的拳馆，我准备了二十个问题"),
   xN("从第三题左右开始，问题变了：喜欢吃什么，休息日怎么过，为什么会当泰拳馆的经理"),xP("flustered","……第四到第二十题，我分类错了，不回答也没关系"),xP("happy","不过，如果你想回答……到打烊还有时间")]},
  {name:"清晨绕护城河跑步",bg:"river",steps:G=>[xN("五点半，派琳戴着三支手表，在塔佩门边拉筋边等你"),xP("happy","我把速度放慢了，每公里5:30"),
   xN("跑到三公里你就开始喘，派琳边倒着跑边等你，笑了"),xP("pout","你的心率172，可以休息哦，我不会记录"),xN("两个人坐在护城河边休息，派琳递来水，是她带来的唯一一瓶"),xP("flustered","……我算错了，应该带两瓶的")]},
  {name:"还没开张的维克特清迈研究室",bg:"vector_lab",steps:G=>[xN("老大楼二楼的空房间，一台跑步机和两台动作分析摄影机，还包着塑料膜"),
   xP("happy","我三个月前就租下来了，还没告诉任何人，连珀洛伊也是"),xP("sad","我想要一个地方，不用把任何东西卖给任何人，就能用科学帮助小拳馆"),{n:"nar",t:"要说什么？",choice:[
    {t:"“诗里猜当你的第一个客人”",fx:G2=>add(G2,"pailin","bond",3),then:[xP("flustered","……没有熟人折扣哦。不过，我会给最友好的价格")]},
    {t:"“为什么比珀洛伊还先告诉我？”",fx:G2=>add(G2,"pailin","bond",2),then:[xP("flustered","……那部分的数据，还不能公开")]}]}]},
  {name:"瓦洛洛市场",bg:"market",steps:G=>[xN("派琳像早就排好路线一样，在水果摊之间走着，每一摊在她手机里都有笔记"),xP("happy","这家的龙眼，糖度比隔壁高1.5，我去年测的"),
   xN("摊子阿姨问你们是不是一对，派琳回答“是合作对象”，只是答得太快了一点"),xP("flustered","……学术上的合作对象。请不要那样笑"),xP("happy","也买一些给拳馆吧。对珀洛伊，请说是你自己买的")]},
  {name:"雨后的屋顶",bg:"camp_night",steps:G=>[xN("回曼谷的班机延误三小时，派琳打电话来说这件事，声音一点都不觉得可惜"),xP("happy","多出了计划外的空闲时间……不可思议，感觉很好"),
   xN("拳馆屋顶还湿湿的，派琳坐在唯一一张塑料椅上，一次都没有打开平板"),xP("sad","创立维克特以后，我从来没有静静坐超过五分钟"),xP("flustered","……已经过了四十分钟。我没有数，是手表自己通知的")]}]};
const XL_AGAIN={
 prod_B:[{bg:"river_dawn",steps:G=>[xN("又是寺庙广场，早上五点。白钰先数给你看，再换你帮她数"),xB("happy","两百……今天一次都没有数错")]},
  {bg:"food",steps:G=>[xN("奶奶的粥。你的碗，比上次更大了"),xB("pout","奶奶已经比较喜欢你，不是我了")]},
  {bg:"camp",steps:G=>[xN("星期天白钰来到拳馆，把拳台收拾得比之前还干净"),xB("happy","又在大家起床前来了")]}],
 pailin:[{bg:"cafe",steps:G=>[xN("同一家咖啡馆，派琳照样早到十分钟"),xP("happy","今天第三杯咖啡了，这一杯，算是你的份")]},
  {bg:"river",steps:G=>[xN("再绕护城河一圈。今天派琳带了两瓶水"),xP("happy","错误已修正")]},
  {bg:"camp_night",steps:G=>[xN("晚上十点的视频通话，派琳还在研究室，却把镜头转过去，让你看曼谷的夜景"),xP("flustered","……没什么事，只是想让你看灯火")]}]};

/* ---------- heart scenes (closeness 25 / 45 / 65) ---------- */
const XL_HEART={
 prod_B:[
  [xN("半夜，白钰传来讯息：“出来拳馆门口一下”"),xN("路灯下，白钰抱着一个旧鞋盒站着"),xB("happy","跟这间拳馆打过的比赛门票，我全都留着，背面写了结果"),
   xB("pout","一开始我写“输了，要改进”，现在写的是“开心”……我不知道是什么时候变的"),{n:"nar",t:"要说什么？",choice:[
    {t:"“是在你选了自己的打法时变的”",fx:G=>add(G,"prod_B","bond",3),then:[xB("flustered","……或者，是在我有了不用拜托，也会站在角落的人时")]},
    {t:"“一起存到盒子满吧”",fx:G=>add(G,"prod_B","bond",2),then:[xB("happy","第二个盒子，我已经买好了")]}]}],
  [xN("大赛前夜，白钰打电话来，却将近一分钟没有说话"),xB("sad","……奶奶住院了。医生说不严重。可是，我一个人坐在病房外面"),
   xN("你开车二十分钟赶到，白钰一看到你就站起来，然后，不知道自己的手该怎么办"),xB("sad","以前的拳馆说，家里的事放在拳台外面。所以，我不知道害怕该放在哪里"),
   {n:"nar",t:"要怎么做？",choice:[{t:"坐在旁边，安静地陪她到早上",fx:G=>add(G,"prod_B","bond",4),then:[xN("早上六点，医生说奶奶醒了，白钰靠在你的肩膀上睡着了")]},
    {t:"“先放在我这里吧”",fx:G=>add(G,"prod_B","bond",4),then:[xB("flustered","……很重哦"),xN("一直到早上，白钰都把头靠在你的肩膀上")]}]}],
  [xN("第三回合KO获胜的比赛，白钰走下拳台，跑到不是自己角落的诗里猜这一边"),xB("happy","看到了吗？……举手的时候，我在笑。这次我自己知道"),
   xB("flustered","会笑，是因为我在观众席找你，找到了"),xN("裁判叫了她三次回拳台，白钰还是不肯放开手"),xB("pout","……我去一下，你不要走")]],
 pailin:[
  [xN("半夜一点，派琳传来一个档案，名称是“图表外的数值_v7”"),xN("打开一看，不是拳馆的统计，是一张模糊的照片，你在拳台边跟选手们笑着"),
   xP("flustered","传错档案了，请删掉"),xP("pout","……如果你还没删，请告诉我，照片里的人，为什么都那么幸福。我找不到变数"),{n:"nar",t:"你怎么回答？",choice:[
    {t:"“因为那时候，没有人在被测量”",fx:G=>add(G,"pailin","bond",3),then:[xP("sad","……是我不想听到的结论。不过，我会写下来")]},
    {t:"“你也来坐在一起吧，坐下来就懂了”",fx:G=>add(G,"pailin","bond",3),then:[xP("flustered","……不是正确的研究方法。不过，我试试")]}]}],
  [xN("派琳在曼谷打了一场热身赛，判定输给了十九岁的选手"),xN("那天晚上，她从选手休息室打来视频，缠手带还没有拆"),
   xP("sad","照数据来看，我三年前就该退休了，速度每年下降4%"),xP("sad","可是今天，明明输了，我却很高兴自己还能站上拳台……我不懂我自己"),
   {n:"nar",t:"要说什么？",choice:[{t:"“有些事不懂也没关系，继续就好”",fx:G=>add(G,"pailin","bond",4),then:[xP("flustered","……真是从来没打开过电子表格的人会说的话。不过，我相信")]},
    {t:"“很高兴你还在打”",fx:G=>add(G,"pailin","bond",4),then:[xP("flustered","……上一个对我说这种话的人，是父亲")]}]}],
  [xN("派琳没有预告就来了清迈，夕阳西下时，只带着一个小包包，站在拳馆门口等"),xP("happy","我取消了三个会议，延后了一个研究室的测试，还骗大家说要去考察"),
   xP("flustered","全都是为了跟你一起看夕阳。统计上，没有任何用处"),xN("派琳停下话，抬头看着天空"),xP("pout","……我快控制不住变数了。而且，也不想控制")]]};
for(const id of XL_IDS)XL_HEART[id].forEach((st,k)=>EVENTS.push({id:"xlh_"+id+"_"+k,look:"casual",bg:id==="pailin"?["cafe","night","camp"][k]:["camp_night","hospital","hall"][k],pri:30,
  when:G=>xlHeartDue(G,id,k),steps:[{fx:G=>{G.xlHeartAbs=gameWeek(G);}},...st,{inject:G=>{add(G,id,"bond",3);return [{n:"nar",t:`亲密度：${G.F[id].name} +3`}];}}]}));

/* ---------- Baiyok moves in while she fights free in white and a dorm room is open: four weeks after she is yours, or (Man) as a close friend (closeness 60) eight weeks after she opened up
   — v1.91.327: if she moves in before the camp has beaten her dare, the "fight everyone" event (xl_yb_gaunt, below) stands in for it ---------- */
const xlJoinDue=G=>{const f=G.F.prod_B;return !!f&&xlOn(G,"prod_B")&&(xlLov(G,"prod_B")?absWeek(G)-G.xlov.prod_B>=4:(f.bond||0)>=60&&absWeek(G)-G.xl.prod_B.open>=8)&&f.camp!=="player"&&byFree(G)&&!(G.xlJoinNo&&absWeek(G)-G.xlJoinNo<8);};
EVENTS.push({id:"xl_join_prod_B",look:"casual",bg:"camp",pri:40,when:xlJoinDue,steps:[
 xN("星期天早上，白钰照样比谁都早到拳馆，不过今天，她带着一个旧行李箱"),xB("pout","寺庙广场的凉亭要整修，三个月不能练习"),
 xB("flustered","……骗你的，没有整修。我只是想每天在这里练习，不只是星期天"),
 {inject:G=>dormUsed(G)>=dormRooms(G)?[xN(`宿舍满了（${dormRooms(G)} 间） · 先升级宿舍，她会再来问一次`),{fx:G2=>{G2.xlJoinNo=absWeek(G2);if(G2.seen)delete G2.seen.xl_join_prod_B;}}]:[{n:"nar",t:"你怎么回答？",choice:[
  {t:"“二楼有空房间，搬过来吧”",fx:G2=>{joinCamp(G2,"prod_B",2500);const f=G2.F.prod_B;f.indie=false;f.full="白钰";xlJoinDrop(f);byCampKit(G2);add(G2,"prod_B","bond",5);add(G2,"prod_B","morale",15);},
   then:[xB("happy","……我不会让任何人失望"),xB("flustered","除了睡懒觉的事。因为我从来没有睡过懒觉"),xN("白钰搬进诗里猜拳馆了 · 作为我们拳馆的选手，在B级出战")]},
  {t:"“现在还不行”",fx:G2=>{G2.xlJoinNo=absWeek(G2);if(G2.seen)delete G2.seen.xl_join_prod_B;},then:[xB("pout","……知道了，我等。不过，星期天还是会照样来")]}]}]}]});

/* ---------- two sisters (Pailin and Ploy) ---------- */
const xlPloyNear=G=>G.F.ploy&&G.F.ploy.met&&(G.F.ploy.bond||0)>=40;
EVENTS.push({id:"xl_sis1",look:"casual",bg:"camp",pri:35,when:G=>xlOn(G,"pailin")&&(G.F.pailin.bond||0)>=45&&xlPloyNear(G)&&!isAway(G,"ploy"),steps:[
 xN("珀洛伊把手机放到你面前，画面是跟姐姐的聊天，最新一句是：“你们拳馆的经理跑得超慢，帮我转告”"),
 {n:"ploy",f:"pout",l:"casual",t:"姐姐三年没有主动联系过我，为了你的事，却连续传了三天"},{n:"ploy",f:"pout",l:"casual",t:"……你什么时候跟姐姐去跑步的"},
 {n:"nar",t:"你怎么回答？",choice:[{t:"“派琳很想你，只是不知道怎么开口”",fx:G=>{add(G,"ploy","bond",3);add(G,"pailin","bond",2);},then:[{n:"ploy",f:"sad",l:"casual",t:"……我也不知道"},{n:"ploy",f:"happy",l:"casual",t:"帮我跟姐姐说，这个星期六有空的话，来这里的山路跑步，三个人一起"}]},
  {t:"“你吃醋了？”",fx:G=>add(G,"ploy","bond",1),then:[{n:"ploy",f:"flustered",l:"casual",t:"是吃姐姐的醋，还是吃你的醋，我还没决定。现在不要问"}]}]}]});
EVENTS.push({id:"xl_sis2",look:"casual",bg:"night",pri:36,when:G=>xlOn(G,"pailin")&&G.F.ploy&&G.F.ploy.met&&!isAway(G,"ploy")&&
  ((xlLov(G,"pailin")&&(G.F.ploy.bond||0)>=45)||(isPartner(G,"ploy")&&(G.F.pailin.bond||0)>=45)),steps:[
 {inject:G=>{const withP=xlLov(G,"pailin");return [xN("那天晚上，姐妹俩面对面坐在拳馆的餐桌边，谁都没有动盘子"),
  withP?{n:"ploy",f:"sad",l:"casual",t:"姐姐总是什么都先拿走，比赛也先，曼谷也先……这次也是"}:{n:"pailin",f:"sad",l:"casual",t:"珀洛伊总是拥有我想要的一切，天赋、拳头……这次，连这个人也是"},
  withP?{n:"pailin",f:"sad",l:"casual",t:"……我没有要抢，珀洛伊。只是我以前，一直没有勇气说想要自己真正想要的东西。直到这一次"}:{n:"ploy",f:"sad",l:"casual",t:"……姐姐想要我的什么，我完全不知道。因为你什么都没说"},
  {n:"nar",t:"两个人同时看向你",choice:[
   {t:"“你们两个都很重要，只是方式不一样”",fx:G2=>{add(G2,"ploy","bond",2);add(G2,"pailin","bond",2);},then:[{n:"pailin",f:"pout",l:"casual",t:"真是外交辞令呢，满分十分，给六分"},{n:"ploy",f:"pout",l:"casual",t:"……五分。不过今天原谅你"}]},
   {t:"“你们先聊，我在外面等”",fx:G2=>{add(G2,"ploy","bond",3);add(G2,"pailin","bond",3);},then:[xN("二十分钟后，房间里传出姐妹的笑声。这是你第一次听到两个人一起笑"),{n:"ploy",f:"happy",l:"casual",t:"……谈好了，内容是秘密"}]}]}];}}]});

/* ---------- when a heroine notices (once per new romance, if she is close to you) ---------- */
const XL_TWO={kati:"经理……我早就发现了哦，你整天看着手机笑。我不会问，不过我知道的",mali:"经理，听说你早上跟别人去跑步了……茉莉才没有难过哦，只是踢得稍微用力一点点而已～",
 rin:"这三个星期，你每个星期天早上都外出，我有记录。没有要你解释",ploy:"……不用说，我已经看出来了",fah:"喂！你以为珐不知道每天晚上是谁传讯息给你！……不用回答，珐去练习了"};
const xlTwoWho=(G,id)=>{if(G.harem&&G.xlHm&&G.xlHm[id]!=null)return null;const P=partners(G).filter(k=>XL_TWO[k]&&G.F[k]&&G.F[k].camp==="player"&&!isAway(G,k));if(P.length)return P[0];
  const L=["kati","mali","rin","ploy","fah"].map(k=>G.F[k]).filter(f=>f&&f.camp==="player"&&f.met&&(f.bond||0)>=50&&!isAway(G,f.id)&&!(id==="pailin"&&f.id==="ploy")).sort((a,b)=>(b.bond||0)-(a.bond||0));return L.length?L[0].id:null;};
for(const id of XL_IDS)EVENTS.push({id:"xl_two_"+id,look:"casual",bg:"camp",pri:34,when:G=>xlLov(G,id)&&absWeek(G)-G.xlov[id]>=1&&!!xlTwoWho(G,id),
 steps:[{inject:G=>{const k=xlTwoWho(G,id);add(G,k,"bond",-2);return [{n:k,f:"pout",l:"casual",t:XL_TWO[k]},xN(`${G.F[k].name}我知道了，你跟${xlWho(id)} `)];}}]});
Object.assign(TELL_WAIT,XL_WAIT);
/* test host only (loadTestSave): Vector and Baiyok exist and the camp already has 6 bouts / 4 wins against each, so both opening scenes play at the end of the first week */
function xlTestSetup(G){try{G.arcs=G.arcs||{};if(!G.arcs.vector){G.arcs.vector=G.season||1;ensureVector(G);}if(!G.F.prod_B&&G.F.fah){makeProdigy(G,"B","fah");}G.flags=G.flags||{};if(G.flags.byFree==null)G.flags.byFree=absWeek(G);fixProdigies(G);
  for(const id of XL_IDS){if(!G.F[id]||xlRec(G,id).n>=6)continue;for(const res of ["W","W","L","W","L","W"])G.cal.push({wk:1,season:1,absWeek:1,a:"kati",b:id,bn:G.F[id].name,tier:"local",res});}}catch(e){console.error("xl test",e);}}

/* ---------- v1.91.124 (Man): a harder route — no harem, slow warm-up, the first confession is always "not yet", and she has to be beaten in a bout she asks for ---------- */
const XL_SLOW=.7,XL_TELL_CD=6;
/* like the regional champions who move in: five levels down (not below 10), stats at 90% */
function xlJoinDrop(f){f.lvl=Math.max(10,(f.lvl||14)-5);for(const k in f.a)f.a[k]=Math.round(f.a[k]*.9*100)/100;}
const xlProof=(G,id)=>G.xlProof&&G.xlProof[id];
const xlProofWon=(G,id)=>{const P=xlProof(G,id);if(!P)return false;if(P.won)return true;const w=(G.cal||[]).some(c=>c.b===id&&c.res==="W"&&(c.absWeek||0)>=P.from);if(w)P.won=absWeek(G);return w;};
function xlReady(G,id){const f=G.F[id],o=G.xl&&G.xl[id];return (f.bond||0)>=75&&!!o&&absWeek(G)-o.open>=6&&G.tellAbs&&G.tellAbs[id]!=null&&xlProofWon(G,id);}
/* the challenge: once the third heart scene has played, she asks the camp's best for a bout; reissued every six weeks until we win one against her */
function xlProofWeekly(G){G.xlProof=G.xlProof||{};for(const id of XL_IDS){const f=G.F[id];if(!xlOn(G,id)||xlLov(G,id)||!G.seen["xlh_"+id+"_2"]||f.camp==="player"||f.injury||xlProofWon(G,id))continue;
  const P=G.xlProof[id]=G.xlProof[id]||{from:absWeek(G),at:-99};if(gameWeek(G)-P.at<6)continue;if(G.offers.some(o=>o.b===id)||G.bookings.some(b=>b.b===id))continue;
  const me=roster(G).filter(x=>!x.injury&&!isAway(G,x.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0];if(!me)continue;const wk=[G.week+3,G.week+4,G.week+2].find(w=>w<=48&&!isBooked(G,id,w)&&!G.bookings.some(b=>b.a===me.id&&Math.abs(b.week-w)<=1));if(!wk)continue;
  P.at=gameWeek(G);G.offers.push({id:`o${G.week}_${me.id}_xlp`,a:me.id,b:id,week:wk,tier:"special",rv:1,xlp:1,win:Math.round(TIER.special.win*1.5/100)*100,lose:Math.round(TIER.special.lose*1.3/100)*100});
  if(typeof chatNote==="function")chatNote(G,id,XL_DARE[id](me.name));}}
const XL_DARE={prod_B:n=>`我已经把挑战书送到你们拳馆了。${n} 对我，五回合……如果有话想跟我说，先赢了我再说`,
 pailin:n=>`我已经订好拳台了。${n} 对我。如果你们拳馆赢了，我就承认自己的数据错了……并且听你把想说的话全部说完`};
Object.assign(TELL_WAIT,{prod_B:G=>G.tellAbs&&G.tellAbs.prod_B!=null&&!xlProofWon(G,"prod_B")?"……我说过了，先在拳台上赢我。不是因为不想听，是想知道，你会为此打到什么地步":XL_WAIT.prod_B,
 pailin:G=>G.tellAbs&&G.tellAbs.pailin!=null&&!xlProofWon(G,"pailin")?"最后一个变数还没有，要等你们拳馆在拳台上赢我以后……我需要的不是话，是证据":XL_WAIT.pailin});
/* on the harem route neither of them joins the group */
const XL_HAREM_NO={prod_B:[{n:"prod_B",f:"pout",l:"casual",t:"……拳馆的事我听说了。你的对象，有好几个人"},{n:"prod_B",f:"sad",l:"casual",t:"我是在教练挑选的二十个人里长大的……我不想再当好几个人里的其中一个"},{n:"prod_B",f:"pout",l:"casual",t:"如果真的希望我在那里，不需要说话。让我看到，我不是好几个人里的一个"},{n:"prod_B",f:"happy",l:"casual",t:"星期天，我还是会照样来"}],
 pailin:[{n:"pailin",f:"pout",l:"casual",t:"我分析了你们拳馆的人际关系……变数太多了"},{n:"pailin",f:"sad",l:"casual",t:"我不参加自己不是主要变数的实验，抱歉"},{n:"pailin",f:"pout",l:"casual",t:"如果在变数这么多的系统里，你还是想让我当主要变数……请用时间证明，不是用话"},{n:"pailin",f:"happy",l:"casual",t:"咖啡以后还是可以一起喝，清迈我也会照样来"}]};
{const _tell=tellSteps;tellSteps=function(G,id){if(xlIs(id)&&G.harem)return [{n:"nar",t:`那天晚上，你依约来到 ${TELL_SPOT[id]}`},{fx:G2=>{(G2.tellAbs=G2.tellAbs||{})[id]=absWeek(G2);}},...XL_HAREM_NO[id],{n:"nar",t:`${G.F[id].name}不加入后宫 · 还是可以当朋友${id==="prod_B"?" · 还能转来我们拳馆":""}`}];return _tell(G,id);};}

/* ---------- v1.91.124: chats for when she is yours, and chats that follow what happens ---------- */
const xlLast=(G,id)=>{const L=(G.cal||[]).filter(c=>c.b===id);return L[L.length-1]||null;};
const xlFresh=(G,id,res)=>{const c=xlLast(G,id);return !!c&&c.res===res&&gameWeek(G)-(c.absWeek||0)<=2;};
CHAT.prod_B.push(
 {id:"yb_lost",need:G=>xlFresh(G,"prod_B","W"),rep:4,x:[
  ["又输了……影片看了三次，还是找不到哪里错了",[["你没有错，只是今天是我们的日子",2,"……你说话像奶奶。她说，泰拳有各自的日子"],["休息一下再看吧",1,"好，明天五点看"],["再多练一点吧",0,"已经加了"]]],
  ["奇怪的是，不像以前那么难过了。只是想再跟你们拳馆打",[["那就是“开心”",2,"……开心。我开始懂这个词了"],["下次再说吧",1,"下次不会输"],["那就好",0,"嗯"]]],
  ["帮我告诉赢我的那个人，第三回合的肘，非常漂亮",[["我会告诉她，她一定很高兴",2,"不要说是我夸的，说是观众夸的"],["自己跟她说吧",1,"我不会说话"],["好",0,"谢谢"]]]]},
 {id:"yb_won",need:G=>xlFresh(G,"prod_B","L"),rep:4,x:[
  ["今天赢了……可是裁判举起我的手时，我看的是你的角落，不是观众",[["我看到了，你在笑",2,"……我自己也知道，不用说"],["恭喜，打得很好",1,"谢谢，你们也很强"],["下次还给你",0,"随时都可以"]]],
  ["去看看输的那个人。第四回合我的膝，打得很重",[["我在照顾，没什么大碍",2,"太好了，我担心了一整晚"],["你连对手都担心啊？",1,"我不想因为对手受伤才赢"],["泰拳常有的事",0,"……哦"]]],
  ["今天不用安慰我，先去安慰你们拳馆的人",[["你真温柔",2,"不是我温柔……只是我也有过，输了却没有人安慰的时候"],["好，等下再聊",1,"嗯，明天，五点"],["好",0,"嗯"]]]]},
 {id:"yb_miss",need:G=>missGap(G,"prod_B")>=4,rep:6,x:[
  ["好几个星期没见了……踢腿每天都数完了。没有人帮我数，我也能数",[["对不起，最近超级忙",1,"不用道歉，我只是说一声"],["我想你",2,"……我也在数，见不到你的日子"],["变坚强了呢",0,"……哦"]]],
  ["奶奶问起你，我说你很忙，她说，忙的人也得吃饭",[["这个星期天，我去喝粥",2,"……我去跟奶奶说，准备大碗的"],["帮我谢谢奶奶",1,"好"],["有空再说",0,"好……我可以等"]]],
  ["不是因为寂寞才传的",[["我知道，不过你传来，我很高兴",2,"好吧，有一点寂寞"],["那为什么传呢？",1,"不知道，手指自己按的"],["好",0,"嗯"]]]]},
 {id:"yb_l1",when:G=>xlLov(G,"prod_B"),x:[
  ["现在要是有人问，我是你的什么人，我该怎么回答？",[["就说是恋人",2,"……恋人。我在心里说了一次，耳朵好烫"],["照你想回答的回答吧",1,"我想回答，“帮我数踢腿的人”"],["不回答也可以啊",0,"……哦"]]],
  ["奶奶已经知道了，她煮了一大锅缅式咖喱庆祝，却没说在庆祝什么",[["奶奶太可爱了",2,"她叫你全部来吃完，不准剩下"],["她怎么知道的？",1,"因为吃饭时我在笑。她说，七年没看过了"],["那锅咖喱会辣吗？",0,"不辣"]]],
  ["……我可以叫你的名字吗？不是叫经理",[["可以啊",2,"我正在打，可是传不出去，好害羞"],["你想怎么叫就怎么叫",1,"那，先叫“你”好了"],["叫经理就好",0,"……知道了"]]]]},
 {id:"yb_l2",when:G=>xlLov(G,"prod_B"),x:[
  ["今天练习提早结束了，有空……不是在约你，只是说一声",[["那去吃点什么吧",2,"……去。打这句话之前，我就已经换好衣服在等了"],["休息吧",1,"我不会休息，不过会试试看"],["那就好",0,"……哦"]]],
  ["我买了一件不是白色的衣服，水蓝色的，不知道适不适合",[["一定适合，穿给我看",2,"……见面那天穿，不准笑"],["什么颜色都适合你",1,"回答得太快了"],["还是白色好看",0,"那，先收起来"]]],
  ["现在我五点起床，是因为想起来，不是因为必须起来",[["这是今天最好的消息",2,"我想让你第一个知道"],["好很多了呢",1,"因为你"],["偶尔睡晚一点也可以哦",0,"不行，我从来没有睡过懒觉"]]]]},
 {id:"yb_l3",when:G=>xlLov(G,"prod_B"),x:[
  ["有一天就算我不打拳了，你还会在旁边吗？",[["会啊，打不打都在",2,"……我还会打很久。不过，谢谢你这样回答"],["为什么问这个？",1,"只是想知道，不打拳的我，是什么"],["还不用想那个",0,"……哦"]]],
  ["在黄金虎，我的价值就是最近一场比赛的结果",[["这里不是那样",2,"……我已经知道了。连输两场，你还是送粥来给我"],["白钰比那个更有价值，多很多",2,"你说得太直接了，我还没做好心理准备"],["比赛结果也很重要",0,"……嗯，很重要"]]],
  ["下一张门票的背面，我要写“有人在等我”",[["写吧，一起收进盒子里",2,"已经是第三个盒子了……我买了更大的"],["怎么不写结果？",1,"因为比结果更重要"],["好",0,"嗯"]]]]});
CHAT.pailin.push(
 /* v1.91.447 (Man: justice and family first; the arm-wrestle heartbreak; she has loved men and women) */
 {id:"pl_mute",need:G=>(G.F.pailin.bond||0)>=15,x:[
  ["维克特拳馆只有一条规则不是来自数据：在门口调戏女选手的人，永远禁止进入",[["谁定的？",1,"是我，我用马克笔自己写，贴在门上的"],["非常好的规则",2,"……夸这条规则的，你是第二个。第一个是母亲"],["会不会太严格？",0,"不会。你听听那些人说的话，就会觉得我很客气了"]]],
  ["昨天有人试了。我什么都没说，只是走过去，站在他旁边，他就自己走了",[["只是站着？",1,"我身高一百七十五公分，不需要说话"],["好想看那个人当时的表情",2,"我记录了，八秒内表情变了三次"],["小心点哦",2,"……你在担心我吗？我把这当作最喜欢的数据存起来"]]]]},
 {id:"pl_arm",need:G=>(G.F.pailin.bond||0)>=40&&!!G.seen.plk_hint,x:[
  ["你跟别人比过腕力吗？我五年前就不比了",[["为什么不比了？",2,"前任在朋友面前输给我，下个星期就说要分手"],["要跟我比吗？",1,"不……现在，还不要"],["你一定赢遍天下吧",1,"几乎赢过所有人，那就是问题"]]],
  ["他说“跟你在一起，觉得自己不像男人”。一字不差，我记得，因为写下来了",[["问题在他，不在派琳的力气",2,"……当时我以为是相反的。所以什么都收着，直到下一任说，我看起来很累"],["难过吗？",2,"三个月，我数过"],["他只是觉得丢脸吧",0,"觉得丢脸是他的自由。不过，我没有做错任何事"]]],
  ["再前一任是女生，她说喜欢我力气大，什么瓶盖都打得开……我们好聚好散，她到现在每年生日都会送蛋糕来",[["听起来是个好人",2,"非常好。她是我在人生最糟的几个夜晚之一遇到的人，有一天再告诉你"],["谢谢你告诉我",2,"……比我想的好开口呢，因为你没有露出奇怪的表情"],["什么口味的蛋糕？",1,"椰子，每年都是，她记得我喜欢"]]]]},
 {id:"pl_lost",need:G=>xlFresh(G,"pailin","W"),rep:4,x:[
  ["又输给你们拳馆了。回曼谷的面包车上，研究室的大家一直很安静",[["打得很精彩，只是今天不是派琳的日子",2,"……“谁的日子”不是可以测量的变数。不过，今晚我姑且承认"],["那，你还好吗？",2,"比数据显示的还好，因为有人听我说"],["下次再加油吧",1,"当然，我已经写好了"]]],
  ["就是因为有预测不到的部分，我到现在还自己上拳台。以前说过吧",[["说过，现在也还是真的",2,"……嗯，现在也还是真的"],["还不知道",0,"说过哦，我记得"],["记得啊",1,"太好了，你有好好听我说"]]],
  ["请告诉珀洛伊，姐姐没有难过……不说也没关系，她大概已经知道了",[["我会告诉她，姐姐打得很漂亮",2,"……谢谢"],["自己跟她说吧",1,"我正在打字，已经删掉两次了"],["好",0," "]]]]},
 {id:"pl_won",need:G=>xlFresh(G,"pailin","L"),rep:4,x:[
  ["今天我的数据是对的……可是，没有想象中高兴",[["为什么？",1,"因为输的，是派琳重要的人的拳馆里的孩子"],["数据对了就好啊",0,"是啊，这样就好"],["你不想那样赢吧",2,"……又被你看穿了"]]],
  ["我传了一份档案，分析你们选手的弱点，免费",[["为什么免费？",1,"因为下次我想赢的，是你最强的选手，不是有弱点的人"],["真的谢谢你",2,"不用道谢，来赢我就行了"],["没关系，不用了",0,"已经传了，无法收回"]]],
  ["今晚我不看影片，三年来第一次",[["太好了，偶尔也休息吧",2,"……我十点睡，也不做记录"],["为什么？",1,"因为比起那个，更想跟你说话"],["真稀奇",0," "]]]]},
 {id:"pl_miss",need:G=>missGap(G,"pailin")>=4,rep:6,x:[
  ["我们没有说话的时间，超过平均的两倍了",[["对不起，我也很想你",2,"……“我也”。这两个字，我记录下来"],["最近超级忙",1,"我了解，我也很忙。不过，我一直在数"],["你在数啊？",0,"我数过了"]]],
  ["星期五有一班飞清迈的飞机……不是要去见谁，是考察",[["那考察完一起吃饭吧",2,"考察五点结束，餐厅我已经订了六点"],["考察什么？",1,"……还没想"],["路上小心",0,"谢谢你"]]],
  ["珀洛伊说你最近看起来很累。请吃饭，这不是建议，是命令",[["遵命，医生",2,"我不是医生，不过我有营养学的证照"],["你在关心我？",1,"那部分的数据未公开"],["不客气",0,"是在关心"]]]]},
 {id:"pl_l1",when:G=>xlLov(G,"pailin"),x:[
  ["我在电脑里建了一个新的文件夹，名字叫“不是工作”，人生第一次",[["里面放了什么？",2,"你们拳馆的夕阳照片，三十二张"],["很高兴你能做工作以外的事",1,"是的。大家还问我是不是生病了"],["真稀奇",0," "]]],
  ["开预算会议时，大家发现我看着手机在笑",[["你怎么回答？",1,"我说是预算图表很漂亮，没有一个人相信"],["是因为看到我才笑的吧",2,"……那个问题不在议程里"],["专心开会吧",0,"我很专心哦"]]],
  ["我还没有正式告诉珀洛伊",[["慢慢说就好",2,"……等考艾起雾的那天再说，这样她就看不清楚我的脸"],["说出来就好了啊",1,"我有点怕自己的妹妹"],["她总会自己发现的",0,"……是啊，大概"]]]]},
 {id:"pl_l2",when:G=>xlLov(G,"pailin"),x:[
  ["我买了第四支手表，不测心率也不计步，只看得到时间",[["为什么买？",1,"为了数到下次见你的时间，就这样"],["好可爱的妈妈",2,"……这条讯息，我不回了"],["戴四支不重吗？",0,"很重，不过我会戴"]]],
  ["今天我没有打开平板，就吃完了一顿饭",[["我为派琳骄傲",2,"……想象你坐在对面，就变简单了"],["饭好吃吗？",1,"不知道，因为我在想别的事"],["你怎么做到的？",0,"练习"]]],
  ["如果有一天维克特倒了，你会觉得我失败了吗",[["完全不会，你只是选了对的路",2,"……等到那一天，我会想起这句话"],["不会倒的",1,"数据不是这样说的。不过，谢谢你"],["看结果吧",0,"……好"]]]]},
 {id:"pl_l3",when:G=>xlLov(G,"pailin"),x:[
  ["以前我以为，爱情是在数据不足的时候做的决定",[["那现在呢？",2,"现在我觉得，是不需要数据的决定"],["也有道理",1,"是。而且，我已经决定好了"],["你想太多了",0,"我一直都想太多"]]],
  ["母亲问，我和珀洛伊最近看起来都很幸福，是发生什么事了",[["你怎么回答？",1,"我说“诗里猜拳馆”，母亲就笑了，说她早就知道了"],["你们两个都好，我就高兴",2,"……是我没有预料到的礼物"],["刚好而已",0,"没有巧合这回事"]]],
  ["今晚我要写今年最后一篇研究日志，标题是“无法测量的变数”",[["结论呢？",2,"结论：已找到，位于清迈，不需要再测量"],["让我看看",1,"只有一页。不过，花了三年才写出来"],["加油！",1,"谢谢你"]]]]});
{const _w=xlWeekly;xlWeekly=function(G){_w(G);for(const id of XL_IDS){if(!xlOn(G,id)||G.chatIn[id]||isAway(G,id))continue;const seen=(G.chatSeen||{})[id]||[],W=G.chatWkAbs||{};
  if((CHAT[id]||[]).some(t=>t.need&&(!t.when||t.when(G))&&t.need(G)&&(!seen.includes(t.id)||(t.rep&&gameWeek(G)-(W[id+":"+t.id]??-999)>=t.rep))))G.chatIn[id]=G.week;}};}

/* ---------- v1.91.124: three scenes once she is yours (2 / 8 / 16 weeks in) ---------- */
const XL_LOVE_AT=[2,8,16];
const xlLoveDue=(G,id,k)=>xlLov(G,id)&&!isAway(G,id)&&absWeek(G)-G.xlov[id]>=XL_LOVE_AT[k]&&(k===0||G.seen["xll_"+id+"_"+(k-1)])&&gameWeek(G)-(G.xlHeartAbs||-99)>=2;
const XL_LOVE={
 prod_B:[
  [xN("照样约早上五点在寺庙广场。不过今天没有沙袋，也没有跳绳，只有便当盒和一张小草席"),xB("flustered","奶奶说，恋人至少要一起吃一次早餐。我不知道是不是真的。不过，奶奶不会骗人"),
   xN("你慢慢吃，白钰也跟着慢慢吃，拿筷子的手有一点发抖"),xB("happy","……已经十五分钟了，还没有人吹哨子"),{n:"nar",t:"要说什么？",choice:[
    {t:"“以后也不会再响了”",fx:G=>add(G,"prod_B","bond",3),then:[xB("flustered","……我知道。不过，可以再说一次吗？我想记住这个声音来代替它")]},
    {t:"喂她吃一口饭",fx:G=>add(G,"prod_B","bond",3),then:[xN("白钰整整愣了三秒，才张嘴吃下去，然后马上转过脸"),xB("flustered","……不准在奶奶面前这样")]}]}],
  [xN("今晚是白钰的大赛，诗里猜没有人出赛，她却拜托你站在红角"),xB("pout","规则说角落一定要有人……这次不是借来的，是我选的"),
   xN("第五回合，她被踢中肋骨倒下，嘴角带血回到角落"),xB("sad","……要是输了，你会失望吗？"),{n:"nar",t:"钟响之前，要说什么？",choice:[
    {t:"“我是为白钰来的，不是为结果”",fx:G=>add(G,"prod_B","bond",4),then:[xN("钟一响她就站了起来，白钰在最后一回合赢得判定"),xB("happy","……那句话，比对手的踢腿还有用")]},
    {t:"“你数过的三百下左踢，现在用吧”",fx:G=>add(G,"prod_B","bond",4),then:[xN("第五回合中段，白钰的左踢决定了比赛，全场都站了起来"),xB("happy","你真的，全都帮我数了")]}]}],
  [xN("下雨的夜晚，白钰在房间地板上把三个鞋盒全打开，把比赛门票铺满一地"),xB("happy","我数过了，写“开心”的门票，从上个月开始，比写“输了，要改进”的多了"),
   xB("flustered","最新的那张，我写了不一样的"),xN("最新那张门票的背面，用小小的字写着：“有家可以回了”"),xB("pout","……不准念出来")]],
 pailin:[
  [xN("星期五晚上飞来清迈的派琳，在你面前打开平板，画面是接下来六个月的行程"),xP("happy","我排好行程了，每个月来清迈两次，从星期五到星期天"),
   xP("flustered","……不方便的话，每一格都可以删掉。我不想让它看起来像合约"),{n:"nar",t:"你怎么回答？",choice:[
    {t:"“不用删，再多加一格吧”",fx:G=>add(G,"pailin","bond",3),then:[xP("flustered","……我加星期三那格。大家一定会起疑的")]},
    {t:"盖上平板，握住她的手",fx:G=>add(G,"pailin","bond",3),then:[xN("派琳盯着变暗的平板，看得比必要的久，然后一整晚都没有再打开")]}]}],
  [xN("维克特在曼谷开投资人会议，派琳从二十楼的洗手间打来视频，声音小得几乎听不见"),xP("sad","他们说，不重新接受那伽的投资，维克特只能再撑八个月"),
   xP("sad","所有选项我都算得出来。可是，选哪一个才不会讨厌自己，只有这个我算不出来"),{n:"nar",t:"要说什么？",choice:[
    {t:"“有八个月，就能找到新的路，一起找吧”",fx:G=>add(G,"pailin","bond",4),then:[xP("flustered","……“一起”。我带着这个词，回会议室")]},
    {t:"“那笔钱你拒绝过一次，这次也做得到”",fx:G=>add(G,"pailin","bond",4),then:[xP("happy","……过去的数据站在你这边。我相信过去的自己")]}]}],
  [xN("早上五点，考艾笼罩在浓雾里。派琳照约定带你来了，是从过去十年气象数据里选出的那一天"),xP("happy","今天起雾的概率是83%……然后，真的起雾了"),
   xN("观景台的另一头站着珀洛伊，是派琳约来的"),{n:"ploy",f:"happy",l:"casual",t:"我听姐姐说了……恭喜。不准让姐姐哭"},
   xP("flustered","我从来没有一个计划，结果比计算的还好……直到今天")]]};
for(const id of XL_IDS)XL_LOVE[id].forEach((st,k)=>EVENTS.push({id:"xll_"+id+"_"+k,look:"casual",bg:id==="pailin"?["cafe","night","mountain"][k]:["river_dawn","hall","camp_rain"][k],pri:30,
  when:G=>xlLoveDue(G,id,k),steps:[{fx:G=>{G.xlHeartAbs=gameWeek(G);}},...st,{inject:G=>{add(G,id,"bond",3);return [{n:"nar",t:`亲密度：${G.F[id].name} +3`}];}}]}));

/* ---------- v1.91.124: birthdays (Baiyok 14 Feb — Valentine's Day too · Pailin 23 Aug), once she has opened up and is close ---------- */
const XL_BDAY={prod_B:[14,1],pailin:[23,7]};
const xlBdayDue=(G,id)=>{const x=XL_BDAY[id],w=dateWeek(x[0],x[1]);return xlOn(G,id)&&(G.F[id].bond||0)>=30&&!isAway(G,id)&&G.week>=w&&G.week<=w+1;};
EVENTS.push({id:"xl_bday_prod_B",annual:true,look:"casual",bg:"food",pri:33,when:G=>xlBdayDue(G,"prod_B"),steps:[
 {inject:G=>xlLov(G,"prod_B")?[xN("2月14日，是情人节，也是白钰的生日。她从没跟任何人说过，是奶奶偷偷告诉你的"),xB("pout","奶奶告的密"),
   xB("flustered","每年我都不喜欢这一天。满街都是玫瑰，却没有人知道是我的生日"),{n:"nar",t:"要送什么？",choice:[
    {t:"不是玫瑰，是一把茉莉花",fx:G2=>add(G2,"prod_B","bond",5),then:[xB("flustered","……你记得我比较喜欢茉莉。我明明没有说过，只是有一次，在花环摊看太久了")]},
    {t:"在奶奶的粥碗里插一根蜡烛",fx:G2=>add(G2,"prod_B","bond",5),then:[xN("白钰吹熄蜡烛，沉默了好久"),xB("happy","我许愿，明年也……不说了，说了就不灵了")]}]}]
  :[xN("白钰的奶奶传来讯息：“今天是孙女的生日，她不跟任何人说，所以奶奶来说”"),xN("你传了祝福的讯息，五分钟后收到回复"),xB("flustered","……是奶奶说的吧。谢谢。今年，记得的人变成两个了"),{fx:G2=>add(G2,"prod_B","bond",3)}]}]});
EVENTS.push({id:"xl_bday_pailin",annual:true,look:"casual",bg:"cafe",pri:33,when:G=>xlBdayDue(G,"pailin"),steps:[
 {inject:G=>xlLov(G,"pailin")?[xN("8月23日是派琳的生日。她跟大家说今天照常上班，飞清迈的机票却三个月前就订好了"),xP("happy","我不是来庆祝的，是来开会……议题只有一个，就是你"),
   {n:"nar",t:"要送什么？",choice:[{t:"插满跟岁数一样多蜡烛的蛋糕",fx:G2=>add(G2,"pailin","bond",5),then:[xP("pout","三十一根……你真的数了。从来没有人为我做过这种事"),xP("happy","……一口气吹熄了，肺的数据还很好")]},
    {t:"第一页写着“不用测量的东西”的空白笔记本",fx:G2=>add(G2,"pailin","bond",5),then:[xP("flustered","……第一页我现在就写"),xN("派琳只写了一句话，在你看到之前就合上了笔记本")]}]}]
  :[xN("📱 派琳传来一张照片，是办公桌上的小蛋糕，没有蜡烛，只有一张纸条写着“23/8”"),xN("你打电话祝她生日快乐，那头沉默了两秒"),xP("flustered","……我不是为了要你祝福才传的哦，只是传一下……不过，谢谢你"),{fx:G2=>add(G2,"pailin","bond",3)}]}]});

/* ---------- v1.91.124 (Man): her cards stay out of the album (and its count) until she has opened up and you are close (25) ---------- */
const xlShow=(G,id)=>xlOn(G,id)&&((G.F[id].bond||0)>=25||Object.keys(G.cards||{}).some(k=>CARDS[k]&&CARDS[k].c===id));
Object.assign(CARDS,{
 xl_by_n:{c:"prod_B",xl:1,r:"N",t:"数踢腿的笔记本",hint:"与白钰成为“相识”",bg:"river_dawn",need:G=>xlOn(G,"prod_B")&&(G.F.prod_B.bond||0)>=25,steps:[
  xN("寺庙广场的长椅上，落下一本棕色封面的小笔记本，里面只有数字，300 / 300，写了几百行"),xB("pout","不要看……只有数字，没有什么有趣的"),xN("最新一行的最后，用铅笔淡淡地写着：“今天有人帮我数”"),xB("flustered","……就说不要看了")]},
 xl_by_r:{c:"prod_B",xl:1,r:"R",t:"木柄跳绳",hint:"与白钰成为“亲近的关系”",bg:"river_dawn",need:G=>xlOn(G,"prod_B")&&(G.F.prod_B.bond||0)>=40,steps:[
  xN("白钰教你交叉跳绳，用的是奶奶的旧绳子，木柄上的拇指痕迹磨得很深"),xB("happy","是奶奶年轻时跳的绳子，听说跳得比我好"),xB("flustered","……我从来没有让别人碰过这条绳子，你是第一个。不用觉得特别")]},
 xl_by_sr:{c:"prod_B",xl:1,r:"SR",t:"先赢我再说",hint:"我们拳馆赢下白钰的“证明心意”挑战",bg:"hall",need:G=>xlProofWon(G,"prod_B"),steps:[
  xN("比赛后，白钰靠着围绳坐着，白底金边的缠手带还缠在手上"),xB("sad","又输了……每一回合，我都没有手下留情"),xB("happy","这样就好。要是因为我放水才赢，我就不会相信你的话"),xB("flustered","……现在，你说什么都可以了")]},
 xl_by_ssr:{rev:1,c:"prod_B",xl:1,r:"SSR",t:"有家可以回",hint:"与白钰成为恋人",bg:"camp_rain",need:G=>xlLov(G,"prod_B"),steps:[
  xN("寺庙广场下着大雨，白钰停下练习，第一次到你的车上躲雨"),xB("happy","以前下雨我也继续练，因为没有别的地方可以去"),xB("flustered","……现在有了。所以，可以停下来"),
  xN("她坐在车尾，数着车顶的雨滴，数了一会儿，然后不数了"),{choice:[{t:"递毛巾给她",then:[xB("flustered","……这条是谁的"),xN("毛巾角落绣着小小的“白钰”，你从上个月就备在车后面了")]},{t:"“数到几滴了”",then:[xB("happy","三百……你一说话，我就忘了")]}]},xN("雨停了十分钟，谁也没有先下车"),xB("pout","……还在下，那边，很远的地方")]},
 xl_pl_n:{c:"pailin",xl:1,r:"N",t:"第三杯咖啡",hint:"与派琳成为“相识”",bg:"cafe",need:G=>xlOn(G,"pailin")&&(G.F.pailin.bond||0)>=25,steps:[
  xN("窗边的位子上有三杯黑咖啡，一杯是派琳的，一杯是你的，还有一杯是“备用”"),xP("happy","备用的，是怕聊得比计算的还久"),xP("flustered","……虽然每次都会聊得更久")]},
 xl_pl_r:{c:"pailin",xl:1,r:"R",t:"三支手表",hint:"与派琳成为“亲近的关系”",bg:"river",need:G=>xlOn(G,"pailin")&&(G.F.pailin.bond||0)>=40,steps:[
  xN("派琳把手表一支一支摘下放在桌上，一支测心率，一支计步，一支是父亲的"),xP("sad","这是父亲帮我和珀洛伊计山坡时间的手表，已经慢了两分钟，十年了"),xP("happy","我从来没有修……有些东西，不准也没关系")]},
 xl_pl_sr:{c:"pailin",xl:1,r:"SR",t:"证据",hint:"我们拳馆赢下派琳的“证明心意”挑战",bg:"vector_lab",need:G=>xlProofWon(G,"pailin"),steps:[
  xN("深夜的维克特研究室，派琳把刚输掉的比赛看了十遍"),xP("pout","是我的数据错了，我承认"),xP("flustered","然后，照约定……我准备好听你说完所有的话了")]},
 xl_pl_ssr:{rev:1,c:"pailin",xl:1,r:"SSR",t:"不用测量的东西",hint:"与派琳成为恋人",bg:"mountain",need:G=>xlLov(G,"pailin"),steps:[
  xN("考艾的云海，派琳一支手表都没有戴"),xP("happy","今天我不知道几点，也不知道心率是多少"),xP("flustered","……我只知道，想在这里待得比计划更久"),
  xN("过了好一会儿，派琳习惯性地抬起手腕，却只看到手腕"),{choice:[{t:"“想知道几点了吗”",then:[xP("flustered","不要告诉我……我正在猜，而且开始觉得好玩了")]},{t:"用手盖住她的手腕",then:[xN("派琳看着你的手，没有把手腕要回去"),xP("happy","大概三十六度……没有量哦，只是感觉")]}]},xN("回到车上，她的手机有十七通未接来电，派琳只回了一通"),xP("happy","珀洛伊，姐姐没事，姐姐只是很幸福")]}});

/* ---------- v1.91.271 (Man): Baiyok and Pailin can join the harem — the hard way. The first time on the harem route she still says no
   ("not one of many"). After that: closeness 85, the camp has beaten her in her challenge, 8 weeks since the no, three more times together,
   and every heroine on the team is close to you (60). Then she asks the team herself, in front of everyone. ---------- */
const XL_HM_BOND=85,XL_HM_WK=8,XL_HM_DATES=3,XL_HM_GIRL=60;
const xlInHm=(G,id)=>!!(G&&G.harem&&xlLov(G,id)&&G.xlHm&&G.xlHm[id]!=null);
function xlHmLeft(G,id){const f=G.F[id],N=(G.xlHmNo||{})[id],L=[];if(!N)return L;
  if((f.bond||0)<XL_HM_BOND)L.push(`亲密度 ${Math.floor(f.bond||0)}/${XL_HM_BOND}`);
  if(!xlProofWon(G,id))L.push("我们拳馆还没赢下挑战");
  const d=XL_HM_DATES-((f.xlDate||0)-N.d);if(d>0)L.push(`再与她共度 ${d} 次`);
  const w=XL_HM_WK-(absWeek(G)-N.abs);if(w>0)L.push(`再等 ${w} 周`);
  const low=hmList(G).filter(k=>!isAway(G,k)&&(G.F[k].bond||0)<XL_HM_GIRL).map(k=>G.F[k].name);if(low.length)L.push(`${low.join(" ")} 与你的亲密度需达到 ${XL_HM_GIRL}`);
  return L;}
const xlHmReady=(G,id)=>!!(G.xlHmNo||{})[id]&&!xlHmLeft(G,id).length;
const XL_HM_WAIT={prod_B:"我说过了，不是用说的，让我看到……我还在看",pailin:"数据还不齐。我不急，你也不用急"};
const XL_HM_OPEN={prod_B:"傍晚练习后，白钰请经理战队全员留下来，她站在训练场中央，衣服已经换好了，头发却还带着汗",
 pailin:"派琳没有预告就飞来清迈，借了拳馆的小房间，请经理战队全员过来，桌上没有平板"};
const XL_HM_ASK={prod_B:"我不是来拜托的，是来问的……我也可以待在这里吗？大家，可以接受我吗？",
 pailin:"我准备了十二张投影片。不过，决定不用了……我就直接问，大家愿意接受我吗"};
const XL_HM_SAY={prod_B:{kati:"哪有什么接不接受。白钰跟我一样早上五点起床，光是这样，就已经是同一个拳馆的伙伴了",
  mali:"白钰姐，一起吧～ 终于有人可以帮茉莉吃第二盘椰香饼了",
  rin:"没有异议。白钰从几个月前就每个星期天都来，她待在这里的时间，比她自己以为的还久",
  ploy:"在黄金虎，他们教我们互相抢位子。这里不用那样……我保证",
  fah:"白钰！珐承认你……不过在拳台上珐还是会赢你！别以为变成同一队，珐就会放水！"},
 pailin:{kati:"没想到会跟维克特的负责人坐在同一桌……不过，经理幸福的话，我也高兴。派琳姐",
  mali:"派琳姐，欢迎～ 茉莉只有一个请求：来清迈的时候，一定要跟大家一起吃烤肉火锅，不准只喝黑咖啡",
  rin:"派琳姐跟我，用数字的方式不一样……不过，吃饭时有人可以一起讨论比赛影片，应该很有意思。欢迎",
  ploy:"姐姐……没想到会跟自己的姐姐谈这种事。不过姐姐幸福的话，我不会阻拦。只有一个条件，不准在这个人面前分析我",
  fah:"派琳是对手拳馆的老大耶！……不过，你决定了，珐就没意见。只要不在餐桌上放珐的比赛影片就好"}};
const XL_HM_PLOY="好，我答应……你长大了呢，珀洛伊";
const XL_HM_CLOSE={prod_B:"黄金虎有二十个人，没有人问过我们，想不想待在那里……在这里，大家会问我",
 pailin:"我一直在规划人生。这一次，我决定让别人来回答……没有想象中可怕呢"};
const XL_HM_CH={prod_B:[{t:"“不是二十个人里的一个，是白钰”",then:[xB("flustered","……在大家面前说这种话，我不知道该摆什么表情")]},
  {t:"伸出手",then:[xN("白钰看着那只手好久，然后在大家面前轻轻握住。练习后的手，还是暖的")]}],
 pailin:[{t:"“不用投影片，你在就够了”",then:[xP("flustered","……没有附带条件的提案呢，我接受")]},
  {t:"帮她拉开旁边空着的椅子",then:[xN("派琳没有问是谁的椅子，就坐了下来。这是她第一次没有问")]}]};
function xlHmMeet(G,id){const P=hmList(G).filter(k=>!isAway(G,k)),who=xlWho(id);
  const out=[{...xN(XL_HM_OPEN[id]),bg:id==="pailin"?"camp":"gym_night"},{n:id,f:"pout",l:"casual",t:XL_HM_ASK[id]}];
  for(const k of P)if(XL_HM_SAY[id][k])out.push({n:k,f:"happy",l:"casual",t:XL_HM_SAY[id][k],with:id});
  if(id==="pailin"&&P.includes("ploy"))out.push(xP("flustered",XL_HM_PLOY));
  out.push({n:id,f:"happy",l:"casual",t:XL_HM_CLOSE[id]},{n:"nar",t:"怎么做？",choice:XL_HM_CH[id].map(o=>({t:o.t,then:o.then}))},
    {fx:G2=>{xlTake(G2,id);(G2.xlHm=G2.xlHm||{})[id]=absWeek(G2);if(G2.xlHmNo)delete G2.xlHmNo[id];add(G2,id,"bond",3);hmList(G2).forEach(k=>add(G2,k,"bond",2));}},
    xN(`${who}加入经理战队 ♥ · 与全队亲密度 +2${id==="pailin"?" · 派琳今后也会在曼谷的维克特拳馆工作":""}`));
  return out;}
{const _t=tellSteps;tellSteps=function(G,id){if(!(xlIs(id)&&G.harem))return _t(G,id);
  const f=G.F[id],open=xN(`那天晚上，你依约来到 ${TELL_SPOT[id]}`),mark={fx:G2=>{(G2.tellAbs=G2.tellAbs||{})[id]=absWeek(G2);}};
  G.xlHmNo=G.xlHmNo||{};
  if(!G.xlHmNo[id]&&G.tellAbs&&G.tellAbs[id]!=null)G.xlHmNo[id]={abs:G.tellAbs[id],d:f.xlDate||0}; /* saves where she already said no the old way */
  if(!G.xlHmNo[id])return [open,mark,{fx:G2=>{(G2.xlHmNo=G2.xlHmNo||{})[id]={abs:absWeek(G2),d:G2.F[id].xlDate||0};}},...XL_HAREM_NO[id],
    xN(`${f.name}还未加入经理战队 · 亲密度需达到 ${XL_HM_BOND} · 赢下她的挑战 · 再与她共度 ${XL_HM_DATES} 次 · 全队与你的亲密度达到 ${XL_HM_GIRL} · 可以再次告白： ${XL_TELL_CD} 周`)];
  if(!xlHmReady(G,id))return [open,mark,{n:id,f:"pout",l:"casual",t:XL_HM_WAIT[id]},xN(`${f.name}还没准备好 · ${xlHmLeft(G,id).join(" · ")} · 可以再次告白： ${XL_TELL_CD} 周`)];
  return xlHmMeet(G,id);};} /* v1.91.327: no "that night you went to the temple" line before a scene set at the training yard after practice */
{const _b=xlBreak;xlBreak=function(G,id){_b(G,id);if(G.xlHm)delete G.xlHm[id];};}
Object.assign(ACT,{xbreak:d=>xlBreakAsk(d.v)});
/* she turns up in the group scenes: Baiyok in person, Pailin by message from Bangkok */
const XL_HM_LINE={prod_B:["迟到了……没有迟到。我从寺庙广场跑来的，好远","大家怎么能同时说话，节奏我数不过来","下次我会多说一点……不保证"],
 pailin:["我在视频里看着。大家的笑声太大，研究室的人都回头了","也请把照片传给我，要全员，一个都不能少","下个周末我会过去，请帮我留一个位子"]};
{const _h=hmSteps;hmSteps=function(G,S,rot){const out=_h(G,S,rot);try{const n=hmList(G).filter(k=>!isAway(G,k)).length,ex=[];let i=(G.hmXlN=(G.hmXlN||0)+1);
  for(const id of XL_IDS)if(xlInHm(G,id)&&!isAway(G,id)){const t=XL_HM_LINE[id][i++%3];if(id==="pailin")ex.push(xN("📱 派琳在群组传了讯息"),xP("happy",t));else ex.push(xB("happy",t));}
  if(ex.length)out.splice(1+n,0,...ex);}catch(e){console.error("xl hm",e);}return out;};}

/* ---------- v1.91.271 (Man): one love with Baiyok or Pailin —
   a title at one year, her own scene at two years and one every year after,
   a line at every year end and her own ending from year 5. (The 13/26/52-week anniversaries in baiyok.js / pailin.js play for any lover.) "One love" = she is the only one (no heroine, champion or harem). ---------- */
const xlSoloOf=G=>{if(!G||G.harem||partners(G).length)return null;const L=Object.keys(G.xlov||{}).filter(k=>G.F[k]);
  if(L.length!==1||(G.region&&G.region.lov&&Object.keys(G.region.lov).length))return null;return L[0];};
function xlSoloSync(G){const id=xlSoloOf(G);if(!id){if(G.xlSolo)delete G.xlSolo;return null;}
  if(!G.xlSolo||G.xlSolo.id!==id)G.xlSolo={id,abs:G.xlSolo==null&&!G.xlSoloInit?G.xlov[id]:absWeek(G)};G.xlSoloInit=1;return id;}
const XL_SOLO={
 prod_B:{52:[xN("早上五点，白钰传来讯息，比平常还短"),xB("flustered","不用跟任何人分的一年……不用分的东西，我以前一样都没有")],
  104:[xN("第二年的纪念日，早上五点的寺庙广场，白钰递出一个小布包，里面是一副白底、用金线缝边的缠手带"),
   xB("flustered","我七岁起每天缠手带。为了别人缠好收着，这是第一次"),xB("happy","不是要你去打，是让你收着……我上拳台那天，你在角落拿着就好"),{n:"nar",t:"怎么做？",choice:[
    {t:"这次换你帮她缠手带",then:[xN("你从第一圈就缠错了，白钰没有纠正，让你缠到最后，然后就那样练习了一整个上午")]},
    {t:"“已经两年了呢”",then:[xB("happy","第一年，我每天都在日历上做记号。今年忘了好几天……因为已经不怕它会消失了")]}]}],
  yr:[[xN("今年的纪念日，白钰没有等奶奶提醒，在最新的比赛门票背面写上第几年，递给你说，收着"),xB("happy","第四个鞋盒满了……得买第五个了")],
   [xN("纪念日早上五点，白钰用奶奶的木柄跳绳跳了三百下，然后把绳子递给你"),xB("happy","十下就好……我来数")]],
  ye:"明年也在同一个地方，五点……我不是在问，只是说一声",
  end:[xN("第五年的纪念照，白钰站在前排，白色战袍沾着晨练的泥土，她也没说要去换"),
   xB("sad","在黄金虎的时候，每张照片我都怕。因为会拍到，那天的我够不够强"),xB("happy","这张照片，不用证明什么……只有我，和帮我数踢腿的人"),
   xN("白钰要了一张照片，收进新的鞋盒，是第一个没有放比赛门票的盒子")]},
 pailin:{52:[xN("📱 一周年的晚上十一点，派琳传来的讯息"),xP("flustered","没有任何其他变数的一年，已确认……我没有确认，只是知道")],
  104:[xN("两周年的晚上，派琳打来电话，却不是要说纪念日的事"),xP("sad","珀洛伊的生日快到了。每年我都送她需要的东西，手表、跑鞋、心率计"),
   xP("flustered","今年，我想送她想要的东西……可是我不知道，妹妹想要什么"),{n:"nar",t:"你会建议什么？",choice:[
    {t:"妈妈泡的乌龙茶，和手写的卡片",then:[xP("happy","……没有规格书的礼物呢，我试试看")]},
    {t:"“直接问珀洛伊吧”",then:[xP("flustered","直接……二十六年来，我一次都没有问过"),xN("两天后，珀洛伊传来讯息：“姐姐打电话来，问我想要什么……是你教她的吧”")]}]}],
  yr:[[xN("今年的纪念日，派琳传来第四支手表的照片，就是只看得到时间的那支，指针停在五点半"),xP("happy","昨天开始没电了，我不换……五点半，是我们第一次绕护城河跑步的时间")],
   [xN("纪念日的晚上十一点，派琳打来电话，不是工作的事，也不是影片的事"),xP("flustered","没什么事，只是想听你的声音")]],
  ye:"明年飞清迈的机票，每个月的我都订好了，不能取消，我确认过了",
  end:[xN("派琳第五年来参加诗里猜拳馆的纪念照。她总是站在最旁边，今年却被人拉着手臂，站到了中间"),
   xP("happy","五年了。如果当作数据来看，是我人生里最稳定的东西"),xP("flustered","……不过，从第二年起，我就没有再数了"),
   xN("定时相机咔嚓一声，派琳看的不是镜头，是你")]}};
const XL_SOLO_T={pailin:{t:"派琳的数据",d:"全馆选手命中率 +1%（只与派琳一人交往满一年）",get:"新称号：派琳的数据 · 全馆选手命中率 +1%"}};
const xlSoloMile=r=>r>=52?Math.floor(r/52)*52:0;
function xlSoloDue(G){const id=xlSoloSync(G);if(!id||isAway(G,id)||!G.xlSolo)return null;const r=absWeek(G)-G.xlSolo.abs,m=xlSoloMile(r);
  if(!m||m<=((G.xlSoloAnn||{})[id]||0)||r-m>=13||gameWeek(G)-(G.xlHeartAbs||-99)<2)return null;return m;}
function xlSoloSteps(G){const id=xlSoloOf(G),m=xlSoloDue(G);if(!id||m==null)return [];const D=XL_SOLO[id];(G.xlSoloAnn=G.xlSoloAnn||{})[id]=m;G.xlHeartAbs=gameWeek(G);G.lvEvAbs=absWeek(G);
  const S=D[m]||D.yr[(m/52)%2],g=m===52?3:m===104?5:4,first=m===52&&!((G.flags.xlSolo1y||{})[id]!=null);
  const out=[...(m>52?[{n:"nar",t:ANNIV_LBL[m]||ANNIV_LBL[52*40]}]:[]),...S,{fx:G2=>{add(G2,id,"bond",g);if(m>=52){G2.flags.xlSolo1y=G2.flags.xlSolo1y||{};if(G2.flags.xlSolo1y[id]==null)G2.flags.xlSolo1y[id]=absWeek(G2);}}},xN(`亲密度：${G.F[id].name} +${g}`)];
  if(first)out.push(xN(id==="pailin"?XL_SOLO_T.pailin.get:LOVE_TITLE.mono_get));return out;}
EVENTS.push({id:"xl_solo",look:"casual",bg:"camp",pri:58,when:G=>xlSoloDue(G)!=null&&!lvBusyWeek(G),steps:[{inject:G=>xlSoloSteps(G)},{fx:G=>{delete G.seen.xl_solo;}}]});

/* ---------- v1.91.271 (Man): the manager who loves no one — a year in (from year 2) with nobody ever, and three heroines close to you:
   the girls hold a "meeting" and give you a hand-sewn armband. Title for every fighter in the camp, a line every year end, an ending from year 5.
   Gone for good once you are with anyone (or ever were). ---------- */
const everLov=G=>{const fl=G.flags||{},n=o=>Object.keys(o||{}).length;return !!(fl.everLov||lovList(G).length||n(G.promise)||n(G.exAbs)||n(G.xlov)||n(G.xlex)||G.harem||G.haremOK||(G.region&&(n(G.region.lov)||n(G.region.ex))));};
const singleOn=G=>!!G&&!everLov(G);
const SG_IDS=["kati","mali","rin","ploy","fah"];
const sgHere=G=>SG_IDS.filter(k=>{const f=G.F[k];return f&&f.camp==="player"&&f.met&&!isAway(G,k);});
const SG_T={t:"大家的经理",d:"全馆选手命中率 +1%、局间恢复 +2 · 有恋人后会消失"};
const SG_MEET={kati:"我就说吧，经理才不寂寞！只是忙着照顾我们全部的人而已！",
 mali:"茉莉跟珐姐打赌输了，被拿走三包椰香饼～ 茉莉赌的是经理三个月内会偷偷交到对象",
 rin:"会议开始。这一年，经理没有跟任何人交往，已确认",
 ploy:"私事就不用问了……一整年都跟拳馆在一起的人，什么都不缺",
 fah:"珐赢了！……不是因为你没有对象才高兴哦！只是喜欢赢！"};
const SG_GIFT={kati:"是大家一起绣的，上面写着“大家的经理”……不准借给任何人哦",mali:"大家一起绣的～ 歪掉的地方不是茉莉绣的哦",
 rin:"全员一人绣了一点，字的间距是我量好对齐的，除了珐的部分",ploy:"是大家一起绣的，最后一个字是我绣的。戴着吧",fah:"是大家一起绣的！最漂亮的地方是珐绣的，不用问也知道吧！"};
const SG_YE={kati:"明年，经理也是大家的哦，我会看着的",mali:"茉莉还没放弃打赌哦～ 明年一定会有人的！",
 rin:"今年的总结：经理的恋人0人，跟拳馆共度的时间52周",ploy:"臂章的颜色褪了呢，明年帮你重新绣",fah:"你还戴着那个臂章啊！……那就好"};
const SG_END={kati:"已经五年了，没有人独占过经理……我觉得对这间拳馆来说，这样最好",mali:"茉莉已经不赌了，因为五年来没有人赢过～",
 rin:"五年。数据很明显，经理已经跟这间拳馆结婚了",ploy:"我以前以为，家人就是有血缘的人。因为这间拳馆，我改变想法了",
 fah:"五年都没有对象！……不过有珐她们全部的人在，你也没吃亏吧"};
EVENTS.push({id:"lv_single",look:"casual",bg:"camp",pri:40,when:G=>(G.season||1)>=2&&singleOn(G)&&!(G.flags||{}).single1y&&!lvBusyWeek(G)&&sgHere(G).filter(k=>(G.F[k].bond||0)>=60).length>=3,
 steps:[{inject:G=>{const P=sgHere(G),g=P.includes("kati")?"kati":P[0];G.lvEvAbs=absWeek(G);
  const out=[xN("星期五傍晚，你被叫到拳馆的小房间，黑板上写着“特别议题：经理”，大家已经坐好在等了")];
  for(const k of ["rin",...P.filter(x=>x!=="rin")])if(P.includes(k))out.push({n:k,f:k==="fah"?"pout":"happy",l:"casual",t:SG_MEET[k]});
  out.push(xN(`${G.F[g].name} 递来一条红色布臂章，用好几种颜色的线绣成，一看就知道，每一段是不同人绣的`),{n:g,f:"flustered",l:"casual",t:SG_GIFT[g]},
   {n:"nar",t:"怎么做？",choice:[{t:"“那明年也请多关照咯，大家”",then:[xN("全员同时大声回答，连隔壁的阿姨都探头来看")]},
    {t:"马上戴上臂章",nk:1,then:[xN("你当场戴上臂章，有一根线松了出来，没有一个人承认那是自己缝的地方")]}]},
   {fx:G2=>{G2.flags.single1y=absWeek(G2);sgHere(G2).forEach(k=>add(G2,k,"bond",3));}},xN(`与全员亲密度 +3 · 新称号：${SG_T.t} · ${SG_T.d}`));return out;}}]});

/* titles, perks and year-end lines for the three new routes */
{const _lt=loveTitle;loveTitle=function(G,f){const T=_lt(G,f);if(T||!G||!f||!f.id)return T;const fl=G.flags||{},x=xlSoloOf(G);
  if(f.id==="prod_B"&&x==="prod_B"&&(fl.xlSolo1y||{}).prod_B!=null)return {k:"mono",t:LOVE_TITLE.mono_t,d:LOVE_TITLE.mono_d};
  if(G.harem&&fl.harem1y&&xlInHm(G,f.id))return {k:"harem",t:LOVE_TITLE.harem_t,d:LOVE_TITLE.harem_d};
  if(f.camp!=="player")return null;
  if(x==="pailin"&&(fl.xlSolo1y||{}).pailin!=null)return {k:"pdata",t:XL_SOLO_T.pailin.t,d:XL_SOLO_T.pailin.d};
  if(fl.single1y!=null&&singleOn(G))return {k:"single",t:SG_T.t,d:SG_T.d};return null;};}
{const _lp=lovePerk;lovePerk=function(f){try{if(typeof G!=="undefined"&&G&&G.F&&f&&f.camp==="player"){const T=loveTitle(G,f);
  if(T&&T.k==="single")return {prep:.01,brk:2};if(T&&T.k==="pdata")return {prep:.01,brk:0};}}catch(e){}return _lp(f);};}
{const _ye=loveYearEnd;loveYearEnd=function(G,y){const out=_ye(G,y);if(out.length)return out;const fl=G.flags||{},x=xlSoloOf(G);
  if(x&&XL_SOLO[x]){const D=XL_SOLO[x];if(y>=5&&!fl.loveEnd&&(fl.xlSolo1y||{})[x]!=null)return [...D.end,{fx:G2=>{G2.flags.loveEnd="mono_"+x;}}];
    return x==="pailin"?[xN("📱 派琳传来的讯息"),xP("happy",D.ye)]:[xB("happy",D.ye)];}
  if(fl.single1y!=null&&singleOn(G)){const P=sgHere(G);if(!P.length)return out;
    if(y>=5&&!fl.loveEnd)return [xN("第五年的纪念照，红色臂章已经褪色到接近粉红，不过拍照时你还是一定戴着"),...P.map(k=>({n:k,f:"happy",l:"casual",t:SG_END[k]})),
      xN("定时相机咔嚓一声。第五年的照片里，没有人独占经理旁边的位子，大家挤成一团，都快挤出画面了"),{fx:G2=>{G2.flags.loveEnd="single";}}];
    const k=P[y%P.length];return [{n:k,f:"happy",l:"casual",t:SG_YE[k]}];}
  return out;};}
/* weekly: once anyone has been your lover, the manager-of-everyone route is closed for good; keep the one-love clock in step */
{const _w=xlWeekly;xlWeekly=function(G){_w(G);try{G.flags=G.flags||{};if(!G.flags.everLov&&everLov(G))G.flags.everLov=absWeek(G);xlSoloSync(G);}catch(e){console.error("xl routes",e);}};}

/* ---------- v1.91.327 (Man): Baiyok's challenge when she already lives here. She moved in as a friend, so no camp can send her a dare any more
   and her route stalled (Discord). Now (Man) she may still move in as a friend, and once here she gets this —
   she came last and used to be the enemy, so (Man) she dares every one of them herself, without telling you, to prove she loves you no less than anyone; you corner each of ours against her
   (event bouts you only watch — Man: no corner, you stand at the ropes — no injury, no record) and she carries her damage from bout to bout. Win or lose, everyone takes her in — that counts as her dare. ---------- */
const YBG_IDS=["kati","mali","rin","ploy","fah"],YBG_MAX=5,YBG_WAIT=4;
function ybgFoes(G){const ok=f=>f&&f.camp==="player"&&f.id!=="prod_B"&&!f.injury&&!isAway(G,f.id);
  const L=YBG_IDS.map(k=>G.F[k]).filter(ok);for(const f of roster(G).filter(ok).sort((a,b)=>ovr(b.a)-ovr(a.a)))if(L.length<YBG_MAX&&!L.includes(f))L.push(f);return L.slice(0,YBG_MAX).map(f=>f.id);}
const ybgDue=G=>{const f=G.F.prod_B;return !!f&&f.camp==="player"&&xlOn(G,"prod_B")&&!xlProofWon(G,"prod_B")&&!f.injury&&!isAway(G,"prod_B")&&(f.bond||0)>=75&&!!G.seen["xlh_prod_B_2"]&&ybgFoes(G).length>=1;};
const YBG_PRE={kati:"这里是爷爷的拳台，我不会对任何人手下留情……对白钰姐也是",mali:"茉莉虽然小小的，可是不会逃哦！请吧～",
 rin:"你的比赛我看了十二场，今天让我从近处看",ploy:"从你还穿着白色战袍站在对面角落的时候，我就在等这一天了",fah:"来啊！从去年开始，你就欠珐一场了！"};
const YBG_AFTER={W:{kati:"……白钰姐，你还站得住吗",mali:"呜呜，赢了！……手超级痛",rin:"跟计算的一样……几乎一样",ploy:"你还有力气吧，撑到下一个对手，别倒下",fah:"看吧！珐就说了吧！"},
 L:{kati:"……你真的很强，我输了",mali:"是茉莉输了……不过，超级好玩",rin:"我的数据错了两个地方，很有意思",ploy:"很好……比我想的，还要好",fah:"哼！今天只是还没睡醒！"},
 D:{kati:"平手……那，下次再继续",mali:"平手吗？那就是两个人都很强～",rin:"平手，是公平的结果",ploy:"平手。我觉得这样就好",fah:"平手不算！下次再打！"}};
/* v1.91.327 (Man): what each of them was thinking, told only at the end, when they gather round her */
const YBG_HUG={kati:["打的时候我一直在想，这个地方，从你提着行李进来那天起，就已经是白钰姐的了","我们从第一天就接受你了，只是在等白钰姐接受自己"],
 mali:["那天的饭不用道谢哦，同一个家的人，不用说谢谢","每天傍晚桌上的第三盘青木瓜沙拉，一直都是白钰姐的份哦。茉莉在等你坐下来一起吃～"],
 rin:["我从第一个月就看出来了，你在害怕，这里会不会没有自己的位置","训练表上早就有你的名字了，少的只是你自己的签名"],
 ploy:["白衣教练的声音，我到现在也还听得到……不过，我决定改听这里的人的声音","以前是对手，那又怎样，我也是。家人不会问你从哪里来"],
 fah:["珐一直在拳台边等你耶！没回头的人是你吧！","……讨厌！珐只说一次哦！你早就是这个家的人了，笨蛋！"]};
/* her thoughts in the box during each bout */
const YBG_THINK={kati:["卡蒂……从第一天就跟经理在一起，从还没有人知道这间拳馆的时候","我很羡慕……羡慕到，连自己都不敢承认","可是我也想要，站在那个人旁边的位置"],
 mali:["茉莉……我搬来那天，第一个给我饭吃的是茉莉","我一次都没有道过谢。因为我会的，只有打","对不起……今天我不会手下留情"],
 rin:["琳……你看得懂每个人，应该早就看懂我了","知道我有多害怕，有一天，这里会没有我的位置","如果你已经看懂了……先不要跟任何人说"],
 ploy:["珀洛伊……我们两个，都站过别人的角落","你是怎么走到这一边来的？我到现在闭上眼睛，还是会听到白衣教练的声音","今天，我要打到那个声音安静下来"],
 fah:["珐……输了多少次都会站起来，而且总有人在拳台边等你","我一直在赢。可是，从来没有人在等我","……今天，经理站在拳台边。光是这样就够了"]};
const ybgThink=(G,fid)=>(YBG_THINK[fid]||[`${G.F[fid].name} ……我跟她还不够熟`,"不过，我想让大家看到，我有多认真","喜欢那个人的心情，我不会输给任何人"]).map(t=>({n:"prod_B",f:"sad",t}));
const ybgN=G=>G.F.prod_B.name||"白钰";
const yF=(f,t)=>({n:"prod_B",f,l:"fight",t});
/* she doesn't ask you — she has already dared all of them; you find out at the ropes */
EVENTS.push({id:"xl_yb_gaunt",look:"fight",bg:"gym_night",pri:38,when:ybgDue,steps:[
 xN("星期五晚上，练习早就结束了，拳台上却传来拳套碰撞的声音"),
 {inject:G=>{const L=ybgFoes(G),k=L[0],n=L.map(x=>G.F[x].name).join(" ");return [
   xN(` 全副武装站在红角等着，拳台四周有 ${n} 只手已经在等她，每一个人都到了`),
   {n:k,f:"surprised",l:"fight",t:"经理……今天早上，白钰姐向我们全部的人下了挑战书，还说绝对不能告诉经理"}];}},
 yF("angry","……谁说出去的"),
 yF("sad","我是最后来的，以前还在拳台的另一边。可是，大家都对我很好……太好了"),
 yF("angry","我要的不是大家对我好，我想证明。喜欢你的心情，我不会输给这间拳馆的任何人"),
 yF("flustered","……在那里看着。绝对不准阻止"),
 xN("你站到围绳边，谁都没有再说话。然后，钟声响起"),
 {fx:G=>{UI.evThen=ybgRun;}}]});
/* the run: our fighters in turn (you watch), she keeps her damage, a little breath between bouts */
function ybgRun(next){const ids=ybgFoes(G),R={i:0,hp:100,sta:100,res:[]};const yb=G.F.prod_B;
  const bout=()=>{const fid=ids[R.i];if(!fid||!G.F[fid]){fin();return;}const f=G.F[fid];
    const pre=[{n:"nar",bg:"gym_night",t:`第${R.i+1}场  名，共 ${ids.length} · ${f.name} 上台 · ${ybgN(G)}剩余体力 ${Math.round(R.hp)}%`},YBG_PRE[fid]?{n:fid,f:"angry",l:"fight",t:YBG_PRE[fid]}:{n:"nar",t:`${f.name}跳了简短的拜师舞，举起双手`}];
    playScene(pre,()=>openFight2({id:"bybg"+R.i,a:fid,b:"prod_B",week:G.week,tier:"evybg",rounds:2,ev:1,watch:1,waiDone:true,think:ybgThink(G,fid),carryB:{hp:R.hp,sta:R.sta},bg:"bg_gym_night.webp"},()=>{
      const F=LASTF,w=F&&F.result&&F.result.win,r=w==="A"?"W":w==="B"?"L":"D";R.res.push([fid,r]);
      if(F&&F.B){R.hp=Math.max(8,F.B.hp);R.sta=Math.max(10,F.B.sta);}
      const L=(YBG_AFTER[r]||{})[fid];playScene([L?{n:fid,f:r==="W"?"happy":r==="L"?"pout":"surprised",l:"fight",t:L}:{n:"nar",t:`${f.name}${r==="W"?"胜":r==="L"?"负":"打平："}${ybgN(G)}`}],()=>{R.i++;bout();},{bg:"gym_night",look:"fight"});}),{bg:"gym_night",look:"fight"});};
  const fin=()=>{const won=R.res.filter(x=>x[1]==="W").length,lost=R.res.filter(x=>x[1]==="L").length,she=lost>won;
    G.xlProof=G.xlProof||{};G.xlProof.prod_B=Object.assign(G.xlProof.prod_B||{from:absWeek(G),at:-99},{won:absWeek(G),gaunt:1});
    add(G,"prod_B","bond",5);yb.morale=clamp((yb.morale||0)+20,0,100);if(G.flags)delete G.flags.ybgGo;save();
    const hug=R.res.map(x=>x[0]).filter(k=>YBG_HUG[k]).flatMap(k=>YBG_HUG[k].map((t,i)=>({n:k,f:i?"happy":"sad",l:"fight",t})));
    playScene([{n:"nar",bg:"gym_night",t:`结束，共 ${R.res.length} 场 · 我方拳馆获胜 ${won} · ${ybgN(G)}先赢 ${lost}${R.res.length-won-lost?` · 平 ${R.res.length-won-lost}`:""}`},
      she?yF("sad","……赢了。可是为什么，感觉像输了"):yF("sad","……输了。这样就好，因为我知道这间拳馆有多强了"),
      xN(`还没来得及下拳台，大家就翻过围绳，在台中央围住了${ybgN(G)}，紧紧地`),...hug,
      xN(`明明还在笑，泪水却已经从${ybgN(G)}的脸上流了下来`),{n:"prod_B",f:"cry",l:"fight",t:"……你们干吗啦。我缠了一个小时的缠手带，是为了在这里哭的吗？"},
      {n:"prod_B",f:"cry",l:"fight",t:"我不想再当那个大家都对她很客气的客人了"},{n:"prod_B",f:"flustered",l:"fight",t:"我想待在这里，当家人……可以吗？"},
      xN("没有人用话回答，只是比刚才抱得更紧"),yF("flustered","……然后，你。看到了吧，我有多认真"),
      xN(`${ybgN(G)} 选择这间拳馆当家人了 · 通过挑战 · 亲密度 +5`)],()=>{AU.startMusic&&AU.startMusic("hub");next&&next();},{bg:"gym_night",look:"fight"});};
  bout();}
