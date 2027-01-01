// ================= MUAY THAI MOE — STORY & DATING CONTENT =================
// Scene step: {n:speaker, f:face, t:text|fn} | {choice:[{t,fx,then:[...]}]} | {fx:fn} | {bg:key}
// v1.38: rotate through variants so recurring scenes do not repeat word for word
const vary=(key,arr)=>{if(typeof G==="undefined"||!G)return arr[0];G.vary=G.vary||{};const i=G.vary[key]||0;G.vary[key]=i+1;return arr[i%arr.length];};
const ME=G=>G.player.name,
 // v1.41: the girls call you "ผู้จัดการ" — your name slips out now and then once close, and always once very close
 MEM=(G,k)=>{G.mem=G.mem||{};G.mem[k]=absWeek(G);}, HAS=(G,k,gap)=>G.mem&&G.mem[k]!==undefined&&absWeek(G)-G.mem[k]>=(gap||0),
 CALL=(G,id)=>{const f=G.F[id],b=f?f.bond||0:0;if(isLov(G,id)||b>=75)return G.player.name;if(b>=40&&Math.random()<.35)return G.player.name;return "经理";}, PR=G=>G.player.gender==="m"?"我":"我", PA=G=>G.player.gender==="m"?"哦":" ";
const SPK={kati:{name:"卡蒂",color:"#e23b4e"},mali:{name:"茉莉",color:"#4a7fe0"},rin:{name:"琳",color:"#3fae6a"},
  ploy:{name:"珀洛伊",color:"#9b62e0"},fah:{name:"珐",color:"#e7b443"},pailin:{name:"派琳",color:"#8e4ac3"},baibua:{name:"拜布",color:"#e86fa0"},tabtim:{name:"塔婷",color:"#d23246"},alicia:{name:"艾丽西亚",color:"#2f62c8"},chaba:{name:"查芭",color:"#1f9a7a"},lada:{name:"拉达",color:"#3ddc84"},coach:{get name(){return typeof coachNm==="function"?coachNm():"丹师傅";},get color(){return typeof qCoachOn==="function"&&qCoachOn()?"#2fb7a8":"#c98a5a";}},nar:{name:""},me:{name:"（你）"}};
const HONOR_LABEL={local:"区大赛冠军",district:"县大赛冠军",province:"府冠军",belt:"塔佩拳场冠军",defense:"塔佩体育馆卫冕战",dm:"死斗赛冠军",rg_north:"北部冠军杯",rg_isan:"东北部冠军杯",rg_central:"中部冠军杯",rg_south:"南部冠军杯",rgnat:"全国冠军·四地区冠军争霸战",rgbelt:"冠军腰带 · 府级 "};
function honorLabel(kind,venue){if(kind==="rgbelt"&&venue&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[venue])return "冠军腰带 · 府级 "+ROAD_DEST[venue].name;if(venue&&typeof STADIUMS!=="undefined"&&STADIUMS[venue]&&(kind==="belt"||kind==="defense"))return (kind==="belt"?"冠军：":"卫冕战")+STADIUMS[venue].name;return HONOR_LABEL[kind]||"冠军：";}
/* v1.91.14 (Man): a real award ceremony — the commentator calls the name, fireworks, the celebration song, and lines that change with
   the fighter, the kind of win and how many times she has done it. Picks are fixed per award (same save, same lines) */
const HON_GIRLS=["kati","mali","rin","ploy","fah"];
const HON_CALL={
 title:[(N,L,D)=>`到手了，各位观众！${N}! ${N}，来自诗里猜拳馆！${L} · 级别 ${D}，新主人诞生，这个名字请牢牢记住！`,
  (N,L,D)=>`结束了！今晚没有人挡得住她！请把最热烈的掌声送给 ${N} ${L} · 级别 ${D}!`,
  (N,L,D)=>`各位观众，历史就在我们眼前诞生了！${N}！诗里猜拳馆！${L}!`,
  (N,L,D)=>`欢呼声都传到场外去了！${N} 夺下 ${L} · 级别 ${D}，成功了！`,
  (N,L,D)=>`还不认识这个名字的人，请记住了……${N}! ${L} · 级别 ${D}，来自一间叫诗里猜的小拳馆！`],
 defense:[(N,L,D,k,V)=>`还是她的，各位观众！${N} 卫冕 ${V} 成功，次数 ${k}！这条腰带还不打算去别的地方！`,
  (N,L,D,k)=>`想从她手上拿走腰带的人，今晚得到答案了！${N} 卫冕成功，次数 ${k}!`,
  (N,L,D,k,V)=>`冠军就是冠军！${N} 依然站在顶点：${V} 卫冕成功 ${k} 次了！`],
 ranked:[(N,L,D,k,V,R)=>`全赛程积分总结：${R}，第一名是…… ${N}，来自诗里猜拳馆！`,
  (N,L,D)=>`打完整个赛程，没有人的积分比她更高！${N}! ${L} · 级别 ${D}!`]};
const HON_FX={title:["第一发烟火升上拳台上空，绽成金色的花，轰然作响，接着是三发、四发、五发",
  "乐队换成庆祝的曲子，红金色的烟火在体育馆屋顶上炸开，看台全体起立",
  "金色纸花随着大朵烟火飘落，台边的孩子们每响一发就欢呼一次"],
 ranked:["拳台四周点起手持烟花，长鼓咚咚响起，市场的人也停下脚步围了过来",
  "体育馆后面小烟火砰砰响了两三声，长鼓乐队奏起庆祝的曲子"]};
const HON_GIVE={belt:(N)=>`裁判把腰带系上，新主人是 ${N}，灯光之下，她用双手把它高高举过头顶`,cup:(N)=>`主席把奖杯递给 ${N}，她把奖杯举到最高，让四面的观众都看得见`};
const HON_SAY={
 kati:{first:["爷爷……我拿到腰带了！我要摆在爷爷的照片前面！","我做到了！都是大家一直支持我。这条腰带是全馆的！"],
  def:["我还不给！想要的人，先打倒我再说！","爷爷的腰带还在我们拳馆！下次也一样！"],
  rank:["第一名！？我还以为裁判念错名字了！"]},
 mali:{first:["拿到了～！妈妈一定在看直播～茉莉还要打给奶奶炫耀～","腰带比想象中重呢～不过今晚茉莉绝对不放下来～"],
  def:["还是茉莉的～每一回合都没有喘～","下次谁来挑战都行哦～茉莉在拳台边跳着舞等你们～"],
  rank:["第一名吗～？那今晚请给我两盘椰香饼～"]},
 rin:{first:["照计算……不，比计算还好了12%。谢谢大家","站在这里会有这种心情，数据没有告诉过我……谢谢你们"],
  def:["卫冕成功。纪录又多了漂亮的一行","第2回合我就看穿对手的布局了，所以腰带还在原来的地方"],
  rank:["总积分最高。每一回合我都有记录，跟裁判的评分一分不差"]},
 ploy:{first:["……沉甸甸的。以诗里猜拳馆的名义，我会不愧对它地系上","腰带我拿过很多条。可是跟喜欢的人一起拿到的这一条……完全不一样"],
  def:["还不到交出去的时候。想要的话，从头练起再来","又守住了……虎老板大概也在哪里看着吧"],
  rank:["第一名也不错，不过我更想要腰带"]},
 fah:{first:["珐做到啦！！大家都看到没！？珐就说自己行的！","太棒了！！珐今晚要系着腰带睡！谁都不准拿走！"],
  def:["还是珐的！！来几个人都不给！","珐还是冠军！明天要跑遍全镇炫耀！"],
  rank:["第一名！！珐是第一名！！谁快记下来！"]},
 _:{first:["腰带带回拳馆了！谢谢给我加油的每个人！"],def:["腰带还在我们拳馆！下次随时来挑战！"],rank:["第一名！谢谢给我加油的每个人！"]}};
const HON_CHEER={kati:["恭喜！我喊得嗓子都哑了！","上啊！再举高一点！我在帮你拍照！"],
 mali:["恭喜～茉莉跳得太高，一只鞋都飞了～","再举高一点嘛～茉莉想要漂亮的照片～"],
 rin:["恭喜。这场比赛我存进金色资料夹了","根据统计……算了，恭喜你"],
 ploy:["不坏嘛……下一条，换我去拿","恭喜。再举高一点，后面的人还没看到"],
 fah:["好厉害！！珐也一定会拿到的！","让珐也摸摸腰带！一下就好！拜托拜托"]};
const HON_COACH=[N=>`好好记住今晚吧，${N} 这场胜利已经写进诗里猜拳馆的荣誉里了`,
 (N,n)=>`我们拳馆荣誉角的东西，现在有 ${n} 件了，猜师傅一定笑得合不拢嘴`,
 N=>`今晚尽情庆祝，明天早上五点照旧啊，${N}`,
 N=>`我训练了一辈子选手，这样的夜晚从来没习惯过……好样的，${N}`];
/* v1.91.544 (Man: "accents and the way the belt is handed over must differ — they are different provinces"): province belts have their own ceremonies in src/rgd_cere.js */
function honorSteps(G,h){if(h.kind==="rgbelt"&&typeof rcSteps==="function"){const S=rcSteps(G,h);if(S)return S;}
  const f=G.F[h.id],N=f.name,label=honorLabel(h.kind,h.venue),ranked=h.kind==="local"||h.kind==="district",def=h.kind==="defense";
  let seed=0;for(const c of String(h.key||h.id+h.week))seed=(seed*31+c.charCodeAt(0))>>>0;const pick=(a,k)=>a[(seed+(k||0)*7)%a.length];
  const V=h.venue&&typeof STADIUMS!=="undefined"&&STADIUMS[h.venue]?STADIUMS[h.venue].name:(typeof STADIUMS!=="undefined"&&STADIUMS.tha?STADIUMS.tha.name:"塔佩体育馆");
  const k=(G.honors||[]).filter(x=>x.kind==="defense"&&x.id===h.id&&x.div===h.div&&(x.venue||null)===(h.venue||null)).length;
  const grp=ranked?"ranked":def?"defense":"title",R=h.kind==="local"?"区赛":"县赛";
  const S=[{n:"nar",t:ranked?`全赛程积分：${R}总结下来，${N} 登上第一名，裁判把她叫回拳台中央`:`终场钟响，裁判举起手臂：${N} 站在拳台中央，欢呼声盖过了一切`},
    {n:"npc",who:"解说员",img:"caster_shout",t:pick(HON_CALL[grp])(N,label,h.div,k,V,R)}];
  S.push({n:"nar",t:pick(HON_FX[ranked?"ranked":"title"],1)},{n:"nar",t:(ranked||h.kind==="province"||h.kind==="dm"?HON_GIVE.cup:HON_GIVE.belt)(N)});
  const L=HON_SAY[h.id]||HON_SAY._;S.push({n:h.id,f:"happy",l:"fight",t:pick(ranked?L.rank:def?L.def:L.first,2)});
  const fan=HON_GIRLS.filter(id=>id!==h.id&&G.F[id]&&G.F[id].camp==="player"&&(G.F[id].bond||0)>=40).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0))[0];
  if(fan)S.push({n:fan,f:"happy",l:"casual",t:pick(HON_CHEER[fan],3)});
  const n=(G.honors||[]).filter(x=>G.F[x.id]&&G.F[x.id].camp==="player").length;S.push({n:"coach",t:pick(HON_COACH,4)(N,n)});
  return S;}
// v1.7: bonds deepen by chapter — the ceiling rises as the season's story moves on
const bondCap=G=>100;
// v1.44: bond grows a bit faster, and the girls who join later catch up while still distant
const BOND_MUL=.3,BOND_LATE=["mali","rin"];
const absWeek=G=>((G.season||1)-1)*52+G.week;
const add=(G,id,k,v)=>{const f=G.F[id];if(!f)return;if(k==="bond"&&v>0&&typeof partners==="function"&&LOVE_IDS.includes(id)&&!isPartner(G,id)){const n=partners(G).length;if(n)v*=n>=2?.7:.85;}/* v1.89.11: courting while taken is slower · v1.90.12 (Man): softer, was .75/.6 */if(k==="bond"&&v>0)f.lastTouch=absWeek(G);if(k==="bond"&&v>0&&typeof xlIs==="function"&&xlIs(id)&&!xlLov(G,id))v*=XL_SLOW;/* v1.91.124 (Man): Baiyok and Pailin warm up slowly */if(k==="bond"&&v>0)v=Math.max(.5,Math.round(v*BOND_MUL*(BOND_LATE.includes(id)&&(f.bond||0)<50?1.6:1)*2)/2);
  if(k==="bond"){const lv0=heartLv(f).lv;/* v1.86: affection past 100 keeps counting as heart levels (bond itself stays 0–100 for every existing check) */
    if(v>=0){const tot=(f.bond||0)+(f.bondX||0),cap=heartAt(heartCapLv(G));v=tot>=cap?0:Math.min(v,cap-tot);/* v1.89.11: chapter cap, never takes away what she already has */
      const t=(f.bond||0)+v;f.bond=Math.min(100,t);if(t>100)f.bondX=(f.bondX||0)+(t-100);}
    else{let d=-v;const x=Math.min(f.bondX||0,d);if(x>0){f.bondX-=x;d-=x;}if(d>0)f.bond=Math.max(0,(f.bond||0)-d);}
    const lv1=heartLv(f).lv;if(lv1>lv0&&G.F[id].met)G.heartNews=(G.heartNews||[]).concat([{id,lv:lv1,week:G.week}]).slice(-8);return;}
  f[k]=Math.max(0,Math.min(100,f[k]+v));};
/* v1.86: heart levels — Lv.1–10 are the first 100 points (10 per level); past that each level asks a little more, with no ceiling */
/* v1.90: one ladder — the same names as the relationship tiers (คนรู้จัก / เพื่อนร่วมค่าย / คนสนิท / คนพิเศษ), carried on to ♥30; lovers climb their own ladder */
const HEART_TIERS=[[1,"认识的人"],[3,"拳馆伙伴"],[5,"亲近的人"],[8,"特别的人"],[10,"深厚情谊"],[15,"心灵相通"],[20,"难舍难分"],[25,"最重要的人"],[30,"拳台搭档"]];
const LOVER_TIERS=[[1,"恋人"],[15,"心意相通的恋人"],[20,"分不开的两个人"],[25,"未来的伴侣"],[30,"人生伴侣"]];
const hTot=f=>((f&&f.bond)||0)+((f&&f.bondX)||0);
/* v1.91.475 (Man, 15 Dec: "no switch — the player's own choices decide what each relationship becomes, and with whom"):
   every answer in a bond scene leans her a little towards love (+1) or friendship (-1) — G.lean[id], never shown.
   At closeness 75 + trust 40 a friendship lean gets the promise scene (PACT_EVENTS) instead of a confession; either scene can turn the other way.
   Once she is a sworn friend (G.rel.per[id]="friend") she climbs her own ladder (FRIEND_TIERS) and never confesses; telling her yourself still works. */
const FRIEND_TIERS=[[1,"认识的人"],[3,"拳馆伙伴"],[5,"亲近的人"],[8,"知心朋友"],[10,"拳馆姐妹"],[15,"心意相通的姐妹"],[20,"诗里猜大家庭"],[25,"挚友"],[30,"拳台搭档"]];
function relMode(G,id){const R=G&&G.rel;return (R&&id&&R.per&&R.per[id])||"love";}
const leanOf=(G,id)=>(G&&G.lean&&G.lean[id])||0;
function leanAdd(G,id,v){G.lean=G.lean||{};G.lean[id]=Math.max(-6,Math.min(6,(G.lean[id]||0)+v));}
function setFriend(G,id,on){G.rel=G.rel||{};G.rel.per=G.rel.per||{};if(on)G.rel.per[id]="friend";else delete G.rel.per[id];}
const platonic=(G,id)=>relMode(G,id)==="friend";
const isPact=(G,id)=>!!(G&&G.pact&&G.pact[id]!=null);
// relationship state, written to work with a single romance (G.romance) and with several lovers / promises / exes (G.lovers, G.promise, G.exAbs)
function relState(G,id){if(!G||!id)return null;const L=Array.isArray(G.lovers)?G.lovers:(G.romance?[G.romance]:[]);if(L.includes(id))return "lover";
  if(G.promise&&G.promise[id]!=null)return "promise";if(G.exAbs&&G.exAbs[id]!=null)return "ex";const R=G.region;if(R&&R.lov&&R.lov[id]!=null)return "lover";if(R&&R.ex&&R.ex[id]!=null)return "ex";if(G.xlov&&G.xlov[id]!=null)return "lover";if(G.xlex&&G.xlex[id]!=null)return "ex";return null;} /* v1.91.28: regional champions keep their own romance track (G.region.lov / .ex) */
/* v1.89.11: Lv.30 is the top at 1,000 points — each step past 100 asks a little more (15 → 80) */
const HEART_STEPS=[15,20,20,25,30,35,35,40,45,45,50,55,60,60,65,70,75,75,80],HEART_MAX=30,HEART_TOP=1000;
const heartStep=n=>HEART_STEPS[n-11]||0; // points from Lv.n to Lv.n+1, for 11 ≤ n < 30
const heartAt=lv=>lv<=10?(lv-1)*10:100+HEART_STEPS.slice(0,lv-11).reduce((a,b)=>a+b,0);
function heartLv(f){const b=Math.max(0,Math.min(100,(f&&f.bond)||0)),x=Math.max(0,(f&&f.bondX)||0);
  if(b<100){const lv=1+Math.floor(b/10);return {lv,into:b-(lv-1)*10,need:10,total:b};}
  let lv=11,left=x;while(lv<HEART_MAX&&left>=heartStep(lv)){left-=heartStep(lv);lv++;}
  if(lv>=HEART_MAX)return {lv:HEART_MAX,into:1,need:1,total:Math.min(HEART_TOP,100+x),max:true};
  return {lv,into:left,need:heartStep(lv),total:100+x};}
/* v1.89.11: how far hearts can go in each chapter — province Lv.20 · regional Lv.25 · national Lv.28 · international Lv.30 */
const heartCapLv=G=>G&&G.flags&&G.flags.intl?30:G&&G.flags&&G.flags.national?28:G&&G.region?25:20;
const heartCapped=(G,f)=>!!(G&&f)&&(f.bond||0)+(f.bondX||0)>=heartAt(heartCapLv(G));
const HEART_NEXT={20:"地区篇可到Lv.25",25:"全国篇可到Lv.28",28:"国际篇可到Lv.30",30:""};
const heartTier=(lv,id)=>{const st=typeof G!=="undefined"&&G?relState(G,id):null;if(st==="ex")return "前任";const T=st==="lover"?LOVER_TIERS:id&&typeof G!=="undefined"&&G&&platonic(G,id)?FRIEND_TIERS:HEART_TIERS;
  let n=T[0][1];for(const [m,t] of T)if(lv>=m)n=t;return st==="promise"&&lv>=8&&lv<15?"立下约定的人":n;};

const EVENTS=[
 {id:"prologue",look:"train",bg:"bus",steps:[
  /* v1.91.573 (Man, 28 Dec: "the opening was cut so short it lost the game's atmosphere — I want 10/10"): the grandfather's letter, the faded sign, Kru Daeng walking out and the silence after the debt are back
     (v1.91.482 had trimmed them), and the evening ends on the temple fair's loudspeakers across the fields: the reason for the first week — train, take the fight, go up. Camera, rain and sound live in opening.js */
  {n:"nar",t:"雨刚停。从曼谷坐了一整天的大巴，你终于回到了小时候住过的小镇"},
  {n:"nar",bg:"letter",t:"旁边的座位上放着爷爷的信。笔迹有些颤抖，却依然工整"},
  {n:"nar",lt:1,t:"“亲爱的孩子，如果你收到这封信，说明爷爷已经安心地走了。”"},
  {n:"nar",lt:1,t:"“爷爷用一辈子建起来的拳馆，就托付给你了。”"},
  {n:"nar",lt:1,t:"“现在只剩一个选手，名叫卡蒂。这孩子有一颗战士的心，请替我照顾她 — 猜爷爷”"},
  {n:"nar",bg:"gymdusk",t:"诗里猜拳馆的招牌已经褪色，几乎认不出字。可是里面还传来打沙袋的声音，有人还在训练"},
  {vid:"kati_meet"}, /* v1.91.374 (Man): an anime clip of Kati at the heavy bag, turning to see you */
  {n:"kati",f:"surprised",t:"谁呀！啊，对不起！听到开门声吓了我一跳"},
  /* v1.91.358 (Man): the manager creator is skipped on a first visit, so Kati asks the name here — one box, the default is already filled in */
  {n:"kati",f:"flustered",t:"等等…你是猜爷爷的孙辈吧！我是卡蒂呀！脸我记得，名字叫什么来着？"},
  {ask:"name"},
  {n:"kati",f:"happy",t:G=>`${G.player.name}！对对，爷爷就是这么叫你的！来得正好，帮我看三拳的节奏，好吗？`},
  {play:"pbag"}, /* v1.91.567: the bicycle in the ditch is told between the punches */
  {n:"kati",f:"sad",t:"现在拳馆里只剩我一个选手了，其他人都转去黄金虎了"},
  {n:"kati",f:"flustered",t:"那…你真的要留在这里吗？",choice:[
   {t:"嗯，爷爷把这间拳馆托付给我了",fx:G=>add(G,"kati","bond",4),then:[{n:"kati",f:"happy",t:"爷爷老是提起你哦！他说你总有一天一定会回来"}]},
   {t:"我想知道这间拳馆还撑不撑得下去",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",t:"撑得下去！只要再有一个人相信这间拳馆，我就证明给大家看"}]}]},
  {n:"nar",t:"一位头发花白的老人从拳馆后面走出来，肩上搭着毛巾，手臂依然结实，像是从没停过训练"},
  {n:"coach",t:"我是丹师傅，你爷爷的第一个徒弟，在这间拳馆待了四十年了"},
  {n:"coach",t:"直说吧，拳馆欠着120,000泰铢，每月还5,000"},
  {n:"nar",t:"好一会儿没有人说话。卡蒂把手上的缠手带攥得更紧，却没有移开目光"},
  {n:"kati",f:"happy",t:"你要是肯留下来，我也会继续打下去。请多指教，经理！"},
  {n:"nar",bg:"camp_night",show:[],t:"天黑了。庙会的喇叭声从田野那边飘过来"},
  {n:"kati",f:"happy",t:"经理，我想登上那个擂台！"},
  {n:"coach",t:"想上场，就得先训练。明天一早就开始"},
  {card:"arc1"}]},

 {id:"kati_why",look:"train",when:G=>G.week>=3, /* v1.91.482: week 3, so week 2 opens with one scene (rival_meet) */bg:"night",steps:[
  {n:"nar",t:"晚上九点，拳馆只亮着一盏灯，卡蒂正在踢那个用胶带补过的沙袋"},
  {n:"me",t:G=>`很晚了，怎么还不回去`},
  {n:"kati",f:"happy",t:"想再练一下……经理，你知道吗？黄金虎拳馆来邀过我三次，薪水也比这里高很多"},
  {n:"kati",f:"sad",t:"可是在谁都不相信我的时候，第一个对我说“你能打”的，就是这间拳馆"},
  {choice:[
   {t:"谢谢你留下来，不会让你后悔的",fx:G=>{add(G,"kati","trust",6);MEM(G,"kati_promise");},then:[{n:"kati",f:"happy",t:"那我把这句话记住了哦，不准反悔！"}]},
   {t:"那卡蒂自己，是为了什么而打？",fx:G=>add(G,"kati","bond",6),then:[
     {n:"kati",f:"flustered",t:"……第一次有人问我这个"},
     {n:"kati",f:"happy",t:"我想让大家看到，老拳馆的女孩也能当冠军。不要钱，不要名气，有心就够了"}]}]}]},

 /* v1.91.438 (Man, 11 Dec): Kati's charm is being ordinary — a shy child who found a friend in Muay Thai when her world broke. Grandpa Chai's first words to her, passed on to a silent kid in her Saturday class */
 {id:"kati_lang",look:"train",when:G=>G.week>=5&&inCamp(G,"kati")&&!!(G.seen&&G.seen.kati_why)&&hAt(G,"kati")>=10,bg:"gym",steps:[
  {n:"nar",t:"星期六早上，卡蒂的儿童班来了新学员。一个小女孩抱着书包，站在拳台柱子后面，整整一小时不跟任何人说话"},
  {n:"kati",f:"happy",t:"没关系，现在就让她看着吧……我以前也站过那里"},
  {n:"me",t:G=>`那里？柱子后面？`},
  {n:"kati",f:"sad",t:"爸爸妈妈第一次带我来这里的时候，我谁都不理，一整天都抱着那根柱子"},
  {n:"nar",t:"旧日的回忆浮现。一个发圈快松掉的小女孩站在柱子后面一动不动，一位白发老人走过来，在她面前蹲下，递出手靶"},
  {n:"npc",who:"猜爷爷",t:"不说话也没关系。泰拳啊，要两个人对打，才叫泰拳"},
  {n:"npc",who:"猜爷爷",t:"这也算是一种语言。要是不会用嘴说，就用你的拳来告诉我"},
  {n:"nar",t:"女孩轻轻打了手靶一下。爷爷放声大笑，在拳馆门口等着的父母都回过头来"},
  {n:"kati",f:"happy",t:"我的第一拳非常弱，可是爷爷说，那是听得最清楚的一拳"},
  {n:"nar",t:"卡蒂站起来拿起手靶，走到那孩子面前蹲下"},
  {n:"kati",f:"happy",t:"不说话也没关系哦，泰拳是两个人对打的……用拳头告诉姐姐好不好？"},
  {n:"nar",t:"咚，小小的一声。卡蒂转过头来笑了，是今天早上最灿烂的笑容"},
  {choice:[
   {t:"这句话有人接着说下去，爷爷也会高兴吧",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"flustered",t:"……我只是借爷爷的话来用。不过，要是有一天那孩子又把它告诉别人，那就不只是爷爷的话了"}]},
   {t:"那今天就用拳来聊聊吧",fx:G=>add(G,"kati","trust",3),then:[{n:"kati",f:"happy",t:"好！傍晚帮我拿三回合手靶哦，我有好多话想说"}]}]}]},
 /* v1.91.443 (Man: "let people see their charm, lots of it — tie the knots to the relationship and spread them out"): one small early moment per girl at heart 1+, hinting at the side the knot scene opens */
 {id:"kati_blue",look:"train",bg:"camp",when:G=>inCamp(G,"kati")&&G.week>=3&&hAt(G,"kati")>=1,steps:[
  {n:"nar",t:"晨跑。卡蒂绕过村子边上，在一栋褪色的水蓝色小房子前停下，门前的木秋千被风吹得轻轻摇晃"},
  {n:"nar",t:"她打开门锁，开了两扇窗，又照原样把门关上，前后不到一分钟"},
  {n:"kati",f:"happy",l:"casual",bg:"train",t:"只是顺路来开个窗，让房子透透气……走吧，还有三公里"},
  {choice:[
   {t:"什么都不问，跟她并肩跑",fx:G=>{add(G,"kati","trust",2);},then:[{n:"nar",t:"卡蒂稍微加快了脚步，却回头笑了。那是不用解释任何事的笑容"}]},
   {t:"这是谁的家？",fx:G=>{add(G,"kati","bond",1);},then:[{n:"kati",f:"flustered",l:"casual",bg:"train",t:"……下次再跟你说。今天先让我跑吧"}]}]}]},
 {id:"mali_flowers",look:"casual",bg:"camp",when:G=>inCamp(G,"mali")&&G.week>=4&&hAt(G,"mali")>=1,steps:[
  {n:"nar",t:"拳馆门口放着一束花和一封信，收件人是茉莉，这个月已经是第三次了"},
  {n:"kati",f:"surprised",l:"casual",t:"又来了！？茉莉的粉丝团都快变成军队了！"},
  {n:"mali",f:"happy",l:"casual",t:"才不是粉丝团啦～他们只是看到茉莉在笑，就以为自己认识茉莉了"},
  {n:"nar",t:"茉莉仔细把信读到最后，整整齐齐折好收起来，然后把花供在拳馆门口的神龛"},
  {choice:[
   {t:"怎么谁都不回信呢",fx:G=>{add(G,"mali","bond",1);},then:[{n:"mali",f:"happy",l:"casual",t:"……要是回了信，哪天茉莉不笑了，那个人还会喜欢我吗？开玩笑的啦～"}]},
   {t:"你都会读到最后，真温柔",fx:G=>{add(G,"mali","trust",2);},then:[{n:"mali",f:"flustered",l:"casual",t:"人家那么用心写的，茉莉也要用心读"}]}]}]},
 {id:"rin_flinch",look:"train",bg:"gym",when:G=>inCamp(G,"rin")&&G.week>=5&&hAt(G,"rin")>=1,steps:[
  {n:"nar",t:"练习生的孩子跑过来要给琳看笔记本。琳还没反应过来就举起了防守，退了半步"},
  {n:"rin",f:"flustered",l:"casual",bg:"train",t:"……抱歉，是反射动作，我的反应速度比平均快"},
  {n:"nar",t:"孩子笑着跑走了。琳推了推眼镜，手还在微微发抖"},
  {choice:[
   {t:"不用数字解释也没关系",fx:G=>{add(G,"rin","trust",2);},then:[{n:"rin",f:"sad",l:"casual",bg:"train",t:"……好。等有一天我能用言语说清楚了，就告诉你"}]},
   {t:"反射神经真好，适合打拳",fx:G=>{add(G,"rin","bond",1);},then:[{n:"rin",f:"happy",l:"casual",bg:"train",t:"是啊……用在拳台上，比用在拳台下好多了"}]}]}]},
 {id:"fah_hood",look:"casual",bg:"market",when:G=>inCamp(G,"fah")&&absWeek(G)>=(((G.flags||{}).fahJoinedAbs)??-99)+2&&hAt(G,"fah")>=1,steps:[
  {n:"nar",t:"珐带你去给拳馆厨房买菜，走不到十步就有人打招呼，卖菜阿姨、修车大叔、卖冰的小哥"},
  {n:"npc",who:"卖菜阿姨",t:"小珐！拿一把菜去吧，不收钱！"},
  {n:"fah",f:"happy",l:"casual",t:"阿姨啊，从珐在烤肉火锅店洗碗的时候就看着她长大了，这一带的人都算是一起把珐养大的"},
  {n:"nar",t:"趁阿姨转过身去，珐悄悄把钱放在菜篮底下，快步走开"},
  {choice:[
   {t:"我看到了哦，你放了钱",fx:G=>{add(G,"fah","bond",2);},then:[{n:"fah",f:"flustered",l:"casual",t:"才没有！是钱自己掉的！……不准告诉阿姨"}]},
   {t:"大家都很疼你呢",fx:G=>{add(G,"fah","trust",2);},then:[{n:"fah",f:"pout",l:"casual",t:"……老人家和小孩啦。跟珐同年的男生全都跑光了"}]}]}]},
 {id:"ploy_quiet",look:"train",bg:"camp",when:G=>inCamp(G,"ploy")&&absWeek(G)>=(((G.flags||{}).ployJoinedAbs)??-99)+2&&hAt(G,"ploy")>=1,steps:[
  {n:"nar",t:"今天早上，一个练习生在跑步途中晕倒了，听说已经三天没吃早饭，家里没有钱"},
  {n:"nar",t:"从隔天起，每天早上那孩子的书包旁边都放着一盒牛奶和面包。没人看到是谁放的"},
  {n:"nar",t:"只有某天比平常早起的你，看见珀洛伊把东西放下，若无其事地回去跑步"},
  {n:"ploy",f:"happy",l:"casual",bg:"train",t:"……不用说出来。别让那孩子难堪"},
  {choice:[
   {t:"那我明天多买一盒",fx:G=>{add(G,"ploy","bond",2);},then:[{n:"ploy",f:"happy",l:"casual",bg:"train",t:"……买两盒吧。另一个孩子也瘦了"}]},
   {t:"你真的很关心大家呢",fx:G=>{add(G,"ploy","trust",2);},then:[{n:"ploy",f:"flustered",l:"casual",bg:"train",t:"只是远远地关心。再近一点，我不擅长"}]}]}]},
 {id:"rival_meet",look:"casual",pri:3,when:G=>G.week>=(typeof lean2==="function"&&lean2()&&(G.season||1)===1?3:2),bg:"fair",steps:[ /* v1.91.322 (Man): new players met only Kati for four weeks — Ploy and Fah now show up right after week 1 (nobody joins earlier) */
  {n:"nar",t:"星期六的夜市，跟卡蒂一起来买缠手带，却碰上了不想碰到的人"},
  {n:"fah",f:"happy",t:"哎呀，卡蒂。拳馆还没倒吗？听说来了个新经理"},
  {n:"fah",f:"happy",t:G=>`这就是猜叔的孙辈？……希望你知道，泰拳可不是在Excel表格里打的`},
  {n:"kati",f:"angry",t:"珐！说话前先想一想"},
  {choice:[
   {t:"那就拳台上见",fx:G=>{add(G,"kati","morale",5);add(G,"kati","trust",3);add(G,"fah","bond",5);},then:[{n:"fah",f:"happy",t:"哼，珐不讨厌这种。够直接，挺好的。别逃哦"}]},
   {t:"你们把我们的选手全挖走了，还要来嘲笑",fx:G=>{add(G,"kati","bond",4);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"happy",t:"都是她们自己选的，我们拳馆没有逼过任何人"}]}]},
  {n:"ploy",f:"happy",t:"我是珀洛伊，黄金虎拳馆的队长。我替珐道歉，那孩子说话不经脑子"},
  {n:"ploy",f:"happy",t:"不过府级拳台的水准不低。希望阿猜师傅的拳馆，别辱没了他的名字"},
  {n:"nar",t:"两个人走远了，卡蒂的视线一直没有离开珀洛伊的背影"},
  {n:"kati",f:"sad",t:"……珀洛伊姐跟我一样是A级，三年来没输过任何人。我跟她打过两次，两次都输了"},
  {n:"kati",f:"angry",t:"姐姐是天生的强，我要练三倍才追得上……不过今年，我一定会追上！"},
  {fx:G=>{G.F.ploy.met=true;G.F.fah.met=true;}}]},

 {id:"first_student",look:"casual",when:G=>G.week>=3,bg:"camp",steps:[
  {n:"nar",t:"星期天下午，一个小男孩趴在拳馆的围栏上，手里提着满满一袋芒果"},
  {n:"coach",t:"那是咖喱店星姨的儿子，一直想学泰拳，不过家里不太宽裕"},
  {n:"nar",t:"男孩递出那袋芒果：“妈妈问，这个月能不能用芒果来付？”"},
  {n:"kati",f:"happy",t:"经理，我来教。我也是从没有钱的时候开始的"},
  {choice:[
   {t:"收他当徒弟吧，芒果也是正经学费",fx:G=>{add(G,"kati","bond",5);add(G,"kati","morale",6);G.rep+=.5;G.stu=Math.min(studentCap(G),(G.stu||1)+2);},then:[
     {n:"kati",f:"flustered",t:"太好了！这是我的第一个徒弟！"},
     {n:"nar",t:"隔周，星姨把这件事传遍了整个市场，又有两名新学员加入拳馆"}]},
   {t:"拳馆也还很吃紧，还是付钱比较好",fx:G=>{G.cash+=600;},then:[
     {n:"nar",t:"星姨跑去隔壁借钱，付了600铢。男孩低着头，默默走进了拳馆"},
     {n:"kati",f:"sad",t:"……好"}]}]}]},

 {id:"early_ad",look:"casual",when:G=>G.week>=7,bg:"camp",steps:[
  {n:"nar",t:"寺庙前青木瓜沙拉店的阿黛姨拿着手机走进拳馆"},
  {n:"nar",t:"“我要拍普帕拉青木瓜沙拉的广告片，想请你们的选手踢木臼给我拍，给你们2,500铢”"},
  {n:"kati",f:"flustered",t:"踢……木臼吗"},
  {choice:[
   {t:"接下来！拳馆需要钱",fx:G=>{G.cash+=2500;G.rep+=1;add(G,"kati","fatigue",4);},then:[
     {n:"nar",t:"卡蒂在半空中把木臼踢成两半的影片播放了二十万次，阿黛姨的青木瓜沙拉下午一点就卖光了"},
     {n:"kati",f:"happy",t:"那个木臼，比有些对手还硬"}]},
   {t:"让丹师傅去吧",fx:G=>{G.cash+=1200;add(G,"kati","bond",3);},then:[
     {n:"coach",t:"木臼我踢得破，跳舞我可不跳，先说清楚"},
     {n:"nar",t:"结果，丹师傅还是跳了"}]}]}]},

 {id:"mali_meet",look:"fight",when:G=>G.week>=4,bg:"fair_fest",steps:[
  {n:"nar",t:"一年一度的庙会，摩天轮旁边搭起临时拳台，乐队的声音响遍四周"},
  {n:"nar",t:"一个扎着丸子头、别着鸡蛋花的娇小女孩，正把大块头的对手踢得连连后退"},
  {n:"mali",f:"happy",t:"太好了～！我赢了～谢谢大家！"},
  {n:"mali",f:"happy",t:G=>`咦，你是诗里猜拳馆的人吗？我叫茉莉，从乡下来的，到处打庙会比赛，寄钱回家`},
  {n:"mali",f:"sad",t:"没有拳馆肯收茉莉啦，都说我个子太小，上不了大拳台"},
  {choice:[
   {t:"我们拳馆虽小，但会让你打真正的比赛",fx:G=>{add(G,"mali","trust",8);add(G,"mali","bond",4);MEM(G,"mali_promise");},then:[{inject:G=>maliEarly(G)?[{n:"mali",f:"flustered",t:"真的吗……那等我把答应好的庙会都打完，就直接去拳馆找你！"},{n:"nar",t:"茉莉在比赛海报背面写下“诗里猜”，还画了两道线。"}]:[{n:"mali",f:"flustered",t:"真的吗……那茉莉去看看你们拳馆哦！"},{n:"nar",t:"可以在“拳馆和钱”分页邀请茉莉加入拳馆"}]}]},
   {t:"踢得非常漂亮，下次再见",fx:G=>add(G,"mali","bond",3),then:[{n:"mali",f:"happy",t:"下次再见哦！想要小只选手的时候，就来庙会找茉莉！"}]}]},
  {fx:G=>{G.F.mali.met=true;if(maliEarly(G))G.flags.maliSoon=1;else G.flags.maliRecruit=true;}}]},
 /* v1.91.569 (Man, 28 Dec): she waited in the queue until week 15 and a player saw nobody but Kati for three months. Now she is met around week 6 and comes to the gate herself when a second wage has always been affordable */
 {id:"mali_come",look:"casual",when:G=>!!(G.flags||{}).maliSoon&&(G.week>=14||(G.season||1)>1)&&G.F.mali.camp==="free",bg:"camp_day",steps:[
  {n:"nar",t:"周六早晨，门口有个小个子踮着脚看拳馆的招牌。头上扎着小发髻，还是那朵鸡蛋花。"},
  {inject:G=>HAS(G,"mali_promise")?[{n:"mali",f:"happy",l:"casual",t:"我按约定来啦～庙会全打完了，赢了六场，还送了我两只烤鸡呢！"}]:[{n:"mali",f:"happy",l:"casual",t:"我刚好路过这里～……从两个县外路过。赢了六场，还送了我两只烤鸡呢！"}]},
  {n:"kati",f:"surprised",l:"train",t:"这么小的个子赢了六场！？……那另一只鸡呢？"},
  {n:"mali",f:"flustered",l:"casual",t:"另一只……在路上不见了"},
  {n:"nar",t:"茉莉的嘴角还有点油亮。· 可以在“拳馆和钱”分页邀请茉莉加入拳馆"},
  {fx:G=>{G.flags.maliRecruit=true;G.flags.maliSoon=0;}}]},

 {id:"rin_meet",look:"casual",when:G=>G.week>=14,bg:"camp",steps:[
  {n:"nar",t:"一位戴眼镜的女子站在拳馆门口，手上的平板正播着你们拳馆最近的比赛影片"},
  {n:"rin",f:"happy",t:"你好，我叫琳。以前在黄金虎拳馆，因为那里不听数据，所以我辞职了"},
  {inject:G=>G.seen.rin_note?[{n:"kati",f:"surprised",l:"train",t:"等等……上个月夹在信箱里那张没署名的纸条，是琳姐的字！"},{n:"rin",f:"flustered",t:"……是的。我想知道你们拳馆会不会用数据，结果你们用了，这就是我来的原因"}]:[]},
  {n:"rin",f:"flustered",t:"你们最近一场比赛，三个回合里错过了14次反击时机。改掉这点，结果就会不一样"},
  {n:"rin",f:"happy",t:"我还想上场，也想帮忙分析。如果你们拳馆付得起的话"},
  {choice:[
   {t:"我们拳馆欢迎这样想的人",fx:G=>{add(G,"rin","trust",8);},then:[{n:"rin",f:"happy",t:"那就好，我们来谈合约吧"},{n:"nar",t:"可以在“拳馆和钱”分页邀请琳加入拳馆"}]},
   {t:"先让我看看预算",fx:G=>add(G,"rin","bond",2),then:[{n:"rin",f:"happy",t:"合理。我喜欢不靠感情做决定的人"}]}]},
  {fx:G=>{G.F.rin.met=true;G.flags.rinRecruit=true;}}]},

 {id:"first_win",look:"casual",when:G=>!!G.flags.firstWin,bg:"food",steps:[
  {n:"nar",show:[{id:"npc:padaeng"}],t:"那天晚上，全馆去阿丹姨的咖喱面店庆祝，阿姨每人多送两颗水煮蛋"},
  {n:G=>G.flags.firstWin,f:"happy",t:"我赢了！真的赢了！谢谢你帮我定计划，经理"},
  {n:"coach",t:"这是拳馆两年来的第一场胜利。猜师傅在天上也在笑吧"},
  {inject:G=>G.flags.firstWin==="kati"?[{n:"nar",show:[{id:"npc:nun_cheer"}],t:"店门砰地打开，一个系着咖啡馆围裙的女孩，拿着写着“卡蒂 诗里猜”的大纸板冲了进来"},{n:"kati",f:"surprised",t:"小棉！！你直接从市场过来的？……而且你又把我的名字写错了！"},{n:"kati",f:"happy",t:"经理，这是小棉，我从小学一年级起的朋友。我每场比赛她都来加油，可是从来没写对过一次"},{fx:G=>{(G.flags=G.flags||{}).nunMet=1;}}]:[]},
  {fx:G=>{add(G,G.flags.firstWin,"bond",5);add(G,G.flags.firstWin,"trust",3);}}]},

 {id:"first_loss",look:"fight",when:G=>!!G.flags.firstLoss,bg:"night",steps:[
  {n:"nar",t:"比赛结束后，休息室安静得听得见电扇的声音"},
  {n:G=>G.flags.firstLoss,f:"sad",t:"……对不起，我没打好。明天可以加练吗？"},
  {choice:[
   {t:"先休息，然后告诉我你的感觉",fx:G=>{const id=G.flags.firstLoss;add(G,id,"bond",4);add(G,id,"morale",6);G.F[id].plan={preset:"rest",intensity:"normal"};},
    then:[{n:G=>G.flags.firstLoss,f:"flustered",t:"……谢谢你。只要有人听，我就轻松多了（已安排恢复菜单）"}]},
   {t:"好，加练吧",fx:G=>{const id=G.flags.firstLoss;G.F[id].fatigue=Math.min(100,G.F[id].fatigue+10);add(G,id,"trust",-3);add(G,id,"morale",3);G.F[id].plan={preset:"balanced",intensity:"heavy"};},
    then:[{n:G=>G.flags.firstLoss,f:"happy",t:"好！……（明明还很累，却在笑）"}]},
   {t:"和丹师傅一起看录像，找出哪里出错",fx:G=>{const id=G.flags.firstLoss;add(G,id,"trust",4);G.F[id].prepBonus=true;},
    then:[{n:"coach",t:"看到没，每次出右拳防守就掉。下一场改掉这点就能赢（下一场有状态加成）"}]}]}]},

 {id:"fatigue_warn",look:"train",when:G=>Object.values(G.F).some(f=>f.camp==="player"&&f.fatigue>=72),bg:"camp",steps:[
  {n:"coach",t:G=>{const f=Object.values(G.F).find(f=>f.camp==="player"&&f.fatigue>=72);G.flags.tiredId=f.id;return `${f.name} 累积了很多疲劳，再高强度练下去可能会受伤`;}},
  {n:G=>G.flags.tiredId,f:"happy",t:"没事，我还行！再一点点就能变强了"},
  {choice:[
   {t:"命令她休养一周",fx:G=>{const f=G.F[G.flags.tiredId];f.plan={preset:"rest",intensity:"normal"};add(G,f.id,"trust",6);},then:[{n:G=>G.flags.tiredId,f:"flustered",t:"……知道了。谢谢你为我担心"}]},
   {t:"相信你，继续练吧",fx:G=>{add(G,G.flags.tiredId,"morale",4);add(G,G.flags.tiredId,"trust",-2);},then:[{n:"coach",t:"……知道了。不过受伤了可别怪任何人"}]}]}]},

 {id:"qual_result",look:"fight",when:G=>G.week>=21,bg:"ring",steps:[
  {inject:G=>{const q=[...G.qual.A,...G.qual.B].filter(id=>G.F[id].camp==="player");const W=q.filter(id=>G.wild&&G.wild[id]&&G.wildDrop&&G.wildDrop[id]&&G.F[G.wildDrop[id]]);
   if(!q.length)return [{n:"coach",t:"区大赛结果公布……今年，我们拳馆没能进前4名"},{n:"kati",f:"happy",t:"还没结束。庙会比赛能替拳馆赚钱，我也还能变得更强。明年，我们再回来"}];
   const S=[];const ok=q.filter(id=>!W.includes(id));
   if(ok.length)S.push({n:"coach",t:`区大赛结果公布！${ok.map(id=>G.F[id].name).join("和")} 进入前4名，晋级县大赛`});
   for(const id of W){const f=G.F[id],d=G.F[G.wildDrop[id]];
    const rk=(G.wildRank&&G.wildRank[id])||5;
    S.push({n:"coach",t:rk<=5?`${ok.length||W.indexOf(id)>0?"另一方面，":"区大赛结果公布……"}${f.name} 第五名，跟第四名只差一点点……真的好可惜`:`${ok.length||W.indexOf(id)>0?"另一方面，":"区大赛结果公布……"}${f.name} 名次 ${rk} ……今年没能进前4名`},
     {n:"nar",t:`可是公布结果的早上，${d.name}拿到第四名，却在去过磅的路上摔了摩托车，脚踝扭伤。伤得不重，但要休息两个月`},
     {n:"coach",t:rk<=5?`裁判便把资格让给了第五名……${f.name}晋级县大赛。运气归运气，总之是晋级了`:`排在中间的人都另有比赛，裁判觉得我们打得精彩，就把外卡给了我们拳馆……${f.name}晋级县大赛。运气归运气，总之是晋级了`},
     {n:id,f:"flustered",t:`高兴，可又不太高兴……${d.name} 也同样练了一整年……我带橘子去探望她`},
     {n:id,f:"angry",t:`明年我要靠自己的积分晋级，不再等谁骑摩托车摔倒了！`});}
   if(q.includes("kati")&&!W.includes("kati"))S.push({n:"kati",f:"happy",t:"县大赛！我们要一路打到府大赛！"});
   return S;}}]},

 /* v1.66: from year 2 qualifying is real — the news, and a soft landing if we miss */
 {id:"qual_year",annual:true,pri:3,look:"fight",bg:"ring",when:G=>(G.season||1)>=2&&G.week>=21,steps:[
  {inject:G=>{const q=[...G.qual.A,...G.qual.B].filter(id=>G.F[id].camp==="player");const lead=["kati","mali"].filter(id=>inCamp(G,id));const miss=lead.filter(id=>!q.includes(id));const S=[];
   if(q.length)S.push({n:"coach",t:`区大赛结果公布，年度 ${yr(G)}! ${q.map(id=>G.F[id].name).join("和")} 靠自己的积分进入前4名，不用等任何人摔车`});
   if(q.includes("kati"))S.push({n:"kati",f:"happy",t:"靠自己的力量进来了！今年不用祈祷谁弃权。我们要打到府大赛！"});
   if(!miss.length)return S;
   const m=G.F[miss[0]];
   S.push({n:"coach",t:`${q.length?"另一方面，":"区大赛结果公布……"}${miss.map(id=>G.F[id].name).join("和")} 没能进前4名，今年只差几分`},
    {n:m.id,f:"sad",t:"……对不起，经理。我没能做到"},
    {n:"coach",t:"谁都不用道歉。这拳馆在猜师傅那时候，也是连着三年在区大赛就输了，第四年才拿到府冠军"},
    {n:"nar",t:"那一晚，拳馆的广场比平常安静，厨房后面飘来烤肉火锅的香味"});
   if(inCamp(G,"mali")&&m.id!=="mali")S.push({n:"mali",f:"happy",t:"茉莉中午就开始准备了～输也好赢也好，饭都要吃嘛～"});
   if(inCamp(G,"rin"))S.push({n:"rin",f:"happy",t:"今年所有对手的资料我都整理好了，明年我们比对手早三个月开始……先吃饭，其他的之后再说"});
   S.push({n:m.id,f:"happy",t:"……嗯，明年再回来。不是因为想报仇，是因为还想跟这里的大家一起打比赛"},
    {fx:G2=>{R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+5);});}},{n:"nar",t:"（全员士气 +5 · 下半年还有庙会比赛、节庆和小游戏）"});
   return S;}}]},

 {id:"ploy_river",look:"train",when:G=>G.week>=24&&G.F.ploy.met,bg:"river",steps:[
  {n:"nar",t:"某天傍晚的河边，你看到珀洛伊一个人在缠新的缠手带"},
  {n:"nar",t:"旁边倒扣着一本泰拳杂志，书页之间露出半本粉红封面的青春恋爱小说，珀洛伊慌忙把它塞了回去"},
  {n:"ploy",f:"sad",t:"……诗里猜拳馆的经理。你在这里做什么"},
  {n:"ploy",f:"sad",t:"我们老板今年无论如何都要府冠军，拿不到的话就要解散所有女子后辈。我是队长，不能输"},
  {choice:[
   {t:"一个人扛起所有人，不是只有你才该做的事",fx:G=>{add(G,"ploy","bond",9);},then:[{n:"ploy",f:"flustered",t:"……你真是个怪人。明明是对手，讲得好像在担心我一样。谢谢"}]},
   {t:"那在拳台上，我们拳馆也不会手下留情",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"happy",t:"很好，我喜欢这样。别让我失望"}]}]}]},

 {id:"loykrathong",look:"casual",when:G=>G.week>=26,bg:"loy_night",steps:[
  {n:"nar",t:"十二月满月的夜晚，河面上满是水灯和烛光。全馆只有今晚休息不训练"},
  {n:"coach",t:"走，去放水灯吧，把坏的东西都放水流走。今年我们拳馆也发生了不少事"},
  {n:"nar",t:"要约谁去放水灯？"},
  {choiceFn:G=>Object.values(G.F).filter(f=>f.canon&&f.met).map(f=>({t:`邀请 ${f.name}`,fx:G2=>{add(G2,f.id,"bond",10);G2.flags.lkWith=f.id;},then:LK_LINES[f.id]}))},
  {fx:G=>{for(const f of Object.values(G.F))if(f.camp==="player")add(G,f.id,"morale",6);}}]},

 {id:"fah_night",look:"casual",when:G=>G.week>=30&&G.F.fah.met,bg:"night",steps:[
  {n:"nar",t:"半夜，体育馆前的便利店，珐一个人在吃杯面，眼睛有点红"},
  {n:"fah",f:"sad",t:"干吗，来笑我的吗……谁说珐哭了，只是眼睛进了灰尘"},
  {n:"fah",f:"sad",t:"大家都喜欢进攻又赢的珐。可是输的那天，没有人会问珐还好吗。珐只能当拳馆里那个“不要命的”"},
  {choice:[
   {t:"那我来问，你现在心情怎么样？",fx:G=>add(G,"fah","bond",10),then:[{n:"fah",f:"flustered",t:"……你是笨蛋吗。问得这么直接，谁答得出来啊……不太好。谢啦"}]},
   {t:"你那股不要命的劲，是这个量级里最可怕的",fx:G=>{add(G,"fah","bond",6);add(G,"fah","morale",8);},then:[{n:"fah",f:"happy",t:"哈！你还知道嘛。那就小心点，下一场珐给你好看"}]}]}]},

 {id:"mali_family",look:"train",when:G=>G.week>=34&&G.F.mali.camp==="player",bg:"camp",steps:[
  {n:"nar",t:"茉莉在拳馆后面讲电话，声音小得听不见"},
  {n:"mali",f:"sad",t:"……没事啦，妈妈，我一定会寄钱的。这个月有很多比赛，真的哦"},
  {n:"mali",f:"happy",t:"啊，经理！没什么啦，啊哈哈，家里的一点事"},
  {choice:[
   {t:"拳馆先预支5,000铢薪水给你",fx:G=>{G.cash-=5000;add(G,"mali","trust",10);add(G,"mali","bond",6);},then:[{n:"mali",f:"flustered",t:"……我用赢来的钱还哦，说好了"}]},
   {t:"不用一直笑也没关系，累了就说累",fx:G=>add(G,"mali","bond",8),then:[{n:"mali",f:"sad",t:"……呜，你干吗说这种话啦，茉莉真的要哭了"}]}]}]},

 {id:"rin_plan",look:"train",when:G=>G.week>=38&&G.F.rin.camp==="player",bg:"camp",steps:[
  {n:"rin",f:"sad",t:"我的计划又落空了。数据上对手应该后退，她却往前来了"},
  {n:"rin",f:"sad",t:"如果计算不出来，我就不知道该相信什么"},
  {choice:[
   {t:"有时候也需要相信自己的直觉",fx:G=>{add(G,"rin","bond",8);G.F.rin.a.comp=Math.min(stCap(G.F.rin),G.F.rin.a.comp+1);},then:[{n:"rin",f:"flustered",t:"直觉……我试试看。要是错了，你要负责"},{n:"nar",t:"琳的平常心 +1"}]},
   {t:"那就准备两层备用计划",fx:G=>{add(G,"rin","trust",6);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+1);},then:[{n:"rin",f:"happy",t:"计划B……当然。我喜欢你的思考方式"},{n:"nar",t:"琳的拳台智商 +1"}]}]}]},

 {id:"final_result",look:"fight",when:G=>G.week>=41,bg:"hall",steps:[
  {n:"nar",t:"县政府挂满旗帜，写着各量级前4名的公告挂在拳台前"},
  {n:"coach",t:G=>{const f=[...(G.semis.A||[]),...(G.semis.B||[])].filter(id=>G.F[id].camp==="player");
    return f.length?`县大赛结果公布！${f.map(id=>G.F[id].name).join("和")} 进入最后四人，第44周打半决赛，再赢一场就能争府冠军！`:"今年的县大赛，我们没能进前4名……不过，曾经荒废的拳馆，今天名字出现在公告上了。明年再来吧";}},
  {n:"coach",t:G=>{const s=d=>{const t=G.semis[d]||[];return t.length===4?`${G.F[t[0]].name} vs ${G.F[t[3]].name} · ${G.F[t[1]].name} vs ${G.F[t[2]].name}`:"—";};return `A级半决赛：${s("A")} · B级：${s("B")}`;}},
  {n:"kati",f:G=>(G.semis.A||[]).includes("kati")?"happy":"sad",t:G=>(G.semis.A||[]).includes("kati")?"还有两场……再两场，我就能站上爷爷站过的拳台":"我还不够强……不过，剩下的比赛我都要看，全都记下来"}]},
 {id:"semi_result",look:"fight",when:G=>G.week>=45,bg:"hall",steps:[
  {n:"coach",t:G=>{const f=[...G.finalists.A,...G.finalists.B].filter(id=>G.F[id].camp==="player");
    return f.length?`半决赛结束！${f.map(id=>G.F[id].name).join("和")} 晋级府冠军赛，第49周，五个回合！`:"半决赛结束了。我们拳馆没能进决赛……不过，还有事情要做";}},
  {n:"coach",t:G=>{const s=d=>G.finalists[d].map(id=>G.F[id].name).join(" vs ")||"—";return `A级决赛对阵：${s("A")} · B级决赛对阵：${s("B")}`;}}]},

 {id:"kati_ourcamp",look:"train",when:G=>G.week>=46,bg:"night",steps:[
  {n:"nar",t:"卡蒂望着刚重新漆好的拳馆招牌，“诗里猜”三个字又变回了鲜艳的红色"},
  {n:"kati",f:"happy",t:G=>G.finalists.A.includes("kati")?"再过几天就是府大赛决赛了呢……去年这个时候，我还一个人在空荡荡的拳馆里训练":"今年虽然没能打到府大赛，可是去年这个时候，我还一个人在空荡荡的拳馆里训练"},
  {n:"kati",f:"flustered",t:"现在有人声，有笑声，还有经理你……这里已经是我们的拳馆了呢"},
  {choice:[
   {t:"嗯，是我们的拳馆",fx:G=>{add(G,"kati","bond",6);add(G,"kati","morale",8);},then:[{n:"kati",f:"happy",t:"嗯！我们的拳馆！"}]},
   {t:"而让这间拳馆一直开着的人，是你",fx:G=>{add(G,"kati","bond",9);},then:[{n:"kati",f:"flustered",t:"咦……你、你这样说，我都不知道该怎么办了"}]}]}]},

 {id:"fah_visit",look:"train",when:G=>G.week>=12&&G.F.fah.met,bg:"camp",steps:[
  {n:"nar",t:"星期一早上，旧摩托车的声音停在拳馆门口。珐踢下脚架，用藏在拳套袋里的扳手锁紧排气管的螺丝，这才走进来"},
  {n:"fah",f:"happy",t:"听说诗里猜拳馆来了新沙袋。拳台借一下啦……卡蒂也借一下"},
  {n:"kati",f:"flustered",t:"啥！？跑来对手的拳馆训练！？",with:"fah"},
  {choice:[
   {t:"好，轻松打三回合，不准来真的",fx:G=>{G.F.kati.a.guard=Math.min(stCap(G.F.kati),G.F.kati.a.guard+.5);G.F.kati.a.counter=Math.min(stCap(G.F.kati),G.F.kati.a.counter+.3);add(G,"fah","bond",5);(G.flags=G.flags||{}).fahSpar=1;G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+6);},
    then:[{n:"nar",t:"三回合变成六回合，两个人同时倒在拳台中央喘气"},{n:"fah",f:"happy",t:"不赖嘛，卡蒂，变强了"},{n:"nar",t:"卡蒂的防守和反击进步了"}]},
   {t:"不行，留到真正的拳台上再打",fx:G=>{add(G,"kati","morale",5);add(G,"fah","bond",2);},then:[{n:"fah",f:"happy",t:"哈！小气鬼。行，拳台上见"}]}]}]},
 {id:"pre_qual",look:"train",when:G=>G.week>=17,bg:"night",steps:[
  {n:"coach",t:G=>{const s=["A","B"].flatMap(d=>standings(G,d).map((r,i)=>({...r,pos:i+1}))).filter(r=>r.f.camp==="player");
    return s.length?`离区大赛截止还有三周，现在 ${s.map(r=>`${r.f.name} 名次 ${r.pos}`).join(", ")} 必须进入前4名`:"离区大赛截止还有3周，得赶快安排比赛";}},
  {n:"kati",f:"happy",t:"绝对不会掉队！经理，计划就拜托你了"},
  {n:"coach",t:"师傅的建议：如果快有比赛，比赛前一周用“备战”菜单，并在拳馆门口看对手的录像"}]},
 {id:"new_sign",look:"train",when:G=>G.camp&&G.camp.beauty>=4,bg:"camp",steps:[
  {n:"nar",t:"拳馆招牌重新漆过了，“诗里猜”又变回鲜艳的红色，还有人在门口拍照"},
  {n:"kati",f:"happy",t:"经理！你看，我们的招牌又变漂亮了！就像我第一次来这里的时候"},
  {n:"coach",t:"有活力的拳馆，想来学的人也会聚过来（课程收入依拳馆美观增加）"},{fx:G=>{G.rep+=.5;}}]},
 {id:"night_final",look:"casual",when:G=>G.week>=48&&[...G.finalists.A,...G.finalists.B].some(id=>G.F[id].camp==="player"),bg:"night",steps:[
  {n:"nar",t:"府大赛决赛前一晚，全馆的人坐在拳台边，很久都没有人开口"},
  {n:"coach",t:"不管明天怎样，今年诗里猜拳馆回来了。大家，谢谢你们"},
  {n:"kati",f:"flustered",t:"经理……谢谢你第一天没有把拳馆卖掉"},
  {choice:[{t:"谢谢你在这里等我，一直练到现在",fx:G=>{for(const f of roster(G)){add(G,f.id,"morale",10);add(G,f.id,"bond",3);}},then:[{n:"kati",f:"happy",t:"明天我们去拿腰带！"}]}]}]},
 {id:"lover_final",look:"fight",when:G=>G.week>=48&&!!lovFinal(G),bg:"ring",
  steps:[{inject:G2=>{const L=lovFinal(G2);if(!L)return [];if(lovSolo(G2))add(G2,L.b.a,"morale",8);return LOVER_FINAL[L.id]||[];}}]},
 // v1.32 fame milestones: something visible happens when the camp's name grows
 // v1.33: the camp itself nudges you toward upgrades, and the coach sits down to talk money
 {id:"up_rope",look:"train",when:G=>G.week>=7&&facTotal(G)<3,bg:"gym",steps:[
  {n:"nar",t:"啪！训练中拳台最上面的围绳断了。靠在上面的卡蒂仰面从拳台摔下，栽进一堆沙袋里"},
  {n:"kati",f:"flustered",l:"train",t:"我没事！……可是沙袋破了，地板上全是沙子"},
  {n:"coach",t:G=>`拳馆的东西比 ${ME(G)} 的年纪还老。要是有新器材，孩子们练起来效果会好很多。强化满五级，拳馆就会升级，学费也会涨`},
  {choice:[{t:"去看拳馆强化画面",fx:G=>{if(typeof UI!=="undefined"){UI.tab="camp";UI.csub="fac";}},then:[{n:"coach",t:"好，先看看，存了钱一样一样买就行"}]},
   {t:"先用胶带贴一贴",nk:1,then:[{n:"nar",t:"三卷胶带比想象中撑得久……撑到了下周"}]}]}]},
 {id:"up_full",look:"casual",when:G=>G.week>=10&&studentDemand(G)>studentCap(G)+2&&capWays(G)[0]==="扩建教学场",bg:"camp",steps:[
  {n:"nar",t:"一对母子从早上就等在拳馆门口，男孩戴着比头还大的粉红拳套"},
  {n:"npc",who:"妈妈",t:"已经满了吗？这孩子一直想跟电视上的姐姐们学拳"},
  {n:"coach",t:"想学的人已经超过我们能收的人数了。扩大教学场，每周就有学费进来"},
  {choice:[{t:"去看教学场",fx:G=>{if(typeof UI!=="undefined"){UI.tab="camp";UI.csub="fac";}},then:[{n:"nar",t:"戴粉红拳套的男孩挥手回家了，还约好会再来"}]},
   {t:"对不起，下次吧",nk:1,then:[{n:"nar",t:"男孩点点头，可是回家的路上一直对着拳馆大门打空击"}]}]}]},
 {id:"up_lv2",look:"casual",when:G=>G.week>=14&&campLevel(G)===1&&facTotal(G)>=3,bg:"gym",steps:[
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")} 我数过了，再强化 ${5-facTotal(G)} 项，我们拳馆就要升级成正在重振的拳馆了！`},
  {n:"coach",t:"升级了。学费涨两成，想学的人也会增加，可以再多雇一个助理教练，训练场也更像样了"},
  {n:"kati",f:"happy",l:"casual",t:"这样就能在不会漏雨的房间训练了！"}]},
 {id:"up_lv4",look:"casual",when:G=>campLevel(G)>=4,bg:"gym",steps:[ /* v1.91.497 (Man): camp Lv.4 */
  {n:"nar",t:"工匠把雕花木招牌钉在训练场入口上方，腰带陈列架擦得亮晶晶的，新国旗在高高的屋顶下飘着"},
  {n:"coach",t:G=>`${ME(G)} 我们拳馆升级成全方位泰拳馆了，学费再涨，想来学的人更多，可以雇五个助理教练`},
  {n:"coach",t:"不过维护费也跟着涨。大拳馆比小拳馆吃钱，财务页面要常看"},
  {n:"coach",t:"还有一件事。大赞助商开始打电话来了，每个赛季选一家，在财务页面可以选"},
  {n:"kati",f:"happy",l:"casual",t:"丹师傅，可以把我的第一副拳套摆进陈列架吗？"},
  {n:"coach",t:"放在腰带旁边。那种东西，比腰带还有价值"}]},
 {id:"up_lv5",look:"casual",when:G=>campLevel(G)>=5,bg:"gym",steps:[ /* v1.91.497 (Man): camp Lv.5 — Kru Daeng's scene */
  {n:"nar",t:"那天傍晚，新的聚光灯照在拳台中央，夕阳从大窗户照进来。丹师傅抱着胳膊站在围绳边，比平常站得更久"},
  {n:"coach",t:"……我这辈子几乎都待在这拳馆，可从没见过这么漂亮的训练场"},
  {n:"coach",t:G=>`当 ${ME(G)} 回来的时候，屋顶有三处漏水，账户里的钱连电费都付不起，我还以为得关门了`},
  {choice:[{t:"拳馆能走到这里，是因为丹师傅一直都在",then:[{n:"coach",t:"别在夕阳底下弄哭老人家"},{n:"nar",t:"丹师傅转过身，擦着一粒灰尘都没有的围绳"}]},
   {t:"这只是刚刚开始",then:[{n:"coach",t:"说话的样子跟猜师傅一模一样……好，我喜欢"}]}]},
  {n:"coach",t:"从今天起，我们就是传说的泰拳馆·诗里猜，经过的人都会回头。学费又涨，想入门的人挤破头，可以雇六个助理教练。不过维护费也是最高的"},
  {n:"coach",t:"跟孩子们说，今晚我请吃粥"}]},
 {id:"coach_money",look:"casual",when:G=>G.week>=6&&G.cash<15000&&weeklyNet(G)<0,bg:"camp",steps:[
  {n:"nar",t:"那一晚，丹师傅把猜师傅的旧账本放在桌上，页面上满是红字"},
  {n:"coach",t:G=>`${ME(G)} 听我说，我们的钱每周出去的比进来的多。放着不管，几周内拳馆就撑不下去了`},
  {n:"coach",t:"活路有三条。多接比赛，庙会比赛也行。信也要看，常常有钱寄来只等你收。还有强化教学场，让学费每周进来"},
  {n:"coach",t:"另一条路是金盔的债……可是拜托你，只有那条别走。猜师傅以前跟他们借过钱，光利息就吃掉半间拳馆"},
  {choice:[{t:"我会想办法的，别担心",fx:G=>{G.F.kati.trust=Math.min(100,(G.F.kati.trust||0)+1);},then:[{n:"coach",t:"我相信你，猜师傅也是"}]},
   {t:"师傅你也借过吗？",nk:1,then:[{n:"coach",t:"……就一次。卡蒂上初一那年，学费和校服太贵，还了三年才还清。别告诉卡蒂"}]}]}]},
 {id:"fame20",look:"casual",when:G=>G.rep>=20,bg:"camp",steps:[
  {n:"nar",t:"拳馆门口的桌上放着县里的报纸，小小的标题写着：“老牌诗里猜拳馆，重新活过来了”"},
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}！我们在第3版，就在肥料广告旁边耶！`},
  {n:"coach",t:"第3版也是版面，看的人比你想的多"},
  {inject:G=>{G.stu=Math.min(studentCap(G),(G.stu||1)+2);return [{n:"nar",t:"那一周，两组带着孩子的家长来报名入门"}];}}]},
 {id:"fame36",look:"casual",when:G=>G.rep>=36,bg:"camp",steps:[
  {n:"nar",t:"府电视台的采访队一大早就在拳馆门口架好摄影机，灯光亮得橘猫都逃上了屋顶"},
  {n:"nar",t:G=>`主持人把麦克风递过来：“${ME(G)}，诗里猜拳馆的新一代经理，请对拳迷们说几句话”`},
  {choice:[{t:"谢谢每一个相信这间小拳馆的人",fx:G=>{G.rep+=1;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+6));},then:[{n:"kati",f:"flustered",l:"casual",t:"……经理说得真好，我都差点在电视上哭出来了"}]},
   {t:"想见诗里猜拳馆的人，拳台上见！",fx:G=>{G.rep+=1.5;},then:[{n:"nar",t:"采访影片在全县流传开来，一半的留言是称赞，另一半是战书"}]}]}]},
 {id:"fame50",look:"casual",when:G=>G.rep>=50,bg:"camp",steps:[
  {n:"nar",t:"一辆金色面包车停在拳馆门口，车身上写着“三头象牌泰拳油”"},
  {n:"npc",who:"公司负责人",t:G=>`${ME(G)} 你好，我们公司想当拳馆的固定赞助，每周1,500铢，只要选手上台时涂我们的泰拳油就行`},
  {n:"rin",f:"happy",l:"casual",t:"很好的合约。14页我全都看完了，没有奇怪的条款，除了油的味道"},
  {inject:G=>{G.sponsorWk=Math.max(G.sponsorWk||0,1500);return [{n:"nar",t:"拳馆有了固定赞助商，每周 ฿1,500"}];}}]},
 {id:"fame60",look:"casual",when:G=>G.rep>=60,bg:"camp",steps:[
  {n:"nar",t:"星期一早上，一块雕花大木招牌送到了：“府级优秀泰拳馆”，县长亲自来剪彩"},
  {n:"coach",t:G=>`猜师傅梦想过要得到这块招牌，${ME(G)} 把那个梦想变成真的了`},
  {n:"kati",f:"happy",l:"casual",t:"这块招牌，我每天早上都会擦！……然后拍照传给小棉"},
  {inject:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,f.morale+10);f.trust=Math.min(100,(f.trust||0)+3);});G.camp.beauty=Math.min(10,(G.camp.beauty||0)+1);return [];}}]},
 /* v1.91.596: the fame steps of Arc 4 (REP_TIERS in engine.js) */
 {id:"fame110",look:"casual",when:G=>(G.repT||0)>=5,bg:"camp",steps:[
  {n:"nar",t:"星期六早上，四辆大巴在拳馆门前排成一排，车头牌子上写着不同的地区。粉丝们下了车，每人手里都提着一袋特产"},
  {n:"coach",t:"以前会成车成车来我们拳馆的，只有讨债的"},
  {n:"kati",f:"surprised",l:"casual",t:"北部香肠、烤鸡、棉花糖，还有一整袋臭豆……我明天要过磅的呀！"},
  {choice:[{t:"开放场地，让大家看一整天训练",fx:G=>{G.stu=Math.min(studentCap(G),(G.stu||1)+3);roster(G).forEach(f=>f.morale=Math.min(100,(f.morale||0)+6));},then:[{n:"nar",t:"来自四个地区的孩子扒着围绳看训练，一直看到傍晚。三个孩子上车前报了名"}]},
   {t:"在围栏前摆摊卖拳馆T恤",fx:G=>{G.cash+=15000;},then:[{n:"nar",t:"拳馆T恤中午前就卖光了，进账 ฿15,000。最后一件两个地区的粉丝抢着要，只好猜拳决定"}]}]}]},
 {id:"fame140",look:"casual",when:G=>(G.repT||0)>=6,bg:"camp",steps:[
  {n:"nar",t:"一个跟人一样高的木箱送到了拳馆，里面是一幅木雕泰国地图，上面只钉着一枚金钉"},
  {n:"nar",t:"金钉正钉在诗里猜拳馆的位置，地图下面写着“女子泰拳示范拳馆”"},
  {n:"coach",t:"……让我在这儿坐着看一会儿。没哭，是灰进眼睛了。"},
  {n:"kati",f:"happy",l:"casual",t:"可以挂在沙袋那边吗？哪天我懒得踢，一抬头就能看见它。"},
  {inject:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,(f.morale||0)+10);f.trust=Math.min(100,(f.trust||0)+3);});G.camp.beauty=Math.min(10,(G.camp.beauty||0)+1);return [];}}]},
 {id:"ploy_prefinal",look:"fight",when:G=>G.week>=48&&G.bookings.some(b=>b.tier==="final"&&b.a==="kati"&&b.b==="ploy"),bg:"ring",steps:[
  {n:"nar",t:"府拳台后面的选手休息室，卡蒂和珀洛伊在同一面镜子前碰上了"},
  {n:"ploy",f:"happy",l:"fight",t:"卡蒂，今年你变了好多……你的比赛影片我全都看过"},
  {n:"kati",f:"surprised",l:"fight",t:"珀洛伊姐，你看了我的影片？"},
  {n:"ploy",f:"sad",l:"fight",t:"以前我从来不需要看别人的影片，因为一切都太简单了……直到我看到每天早上五点就在训练的你"},
  {n:"kati",f:"angry",l:"fight",t:"我没有姐姐那样的天赋，我有的只是一天二十小时不放弃的心。今晚我会全部拿出来！"},
  {n:"ploy",f:"happy",l:"fight",t:"很好……我也会全力以赴。因为你是第一个让我害怕会输的人"},
  {n:"nar",t:"珀洛伊转过身，什么都没再说，走向拳台。卡蒂望着那个背影……她追了一整年的背影",show:[{id:"kati",f:"angry",l:"fight"},{id:"ploy",back:true}]},
  {n:"kati",f:"angry",l:"fight",t:"今晚……我不再看着姐姐的背影了"}]},
 {id:"fah_prefinal",look:"fight",when:G=>G.week>=48&&G.bookings.some(b=>b.tier==="final"&&b.a==="mali"&&b.b==="fah"),bg:"ring",steps:[
  {n:"fah",f:"happy",t:"猜也的小家伙，竟然撑到最后一场……珐，好像有点喜欢你了"},
  {n:"mali",f:"happy",t:"茉莉会给珐姐一记一辈子忘不掉的踢腿哦！"}]},
 {id:"first_class",look:"train",when:G=>G.week>=9,bg:"camp",steps:[
  {n:"nar",t:"星期六傍晚，五六个村里的孩子趴在拳馆围栏上，眼睛眨都不眨地看着卡蒂踢沙袋"},
  {n:"kati",f:"flustered",l:"train",t:"老板……那些孩子每天都来看。要是正式开班，拳馆收入也会增加吧？"},
  {n:"coach",with:"kati",t:"猜师傅那时候有三十个学员，那些学费养活了拳馆所有选手。名望越高，想来学的人就越多"},
  {choice:[
   {t:"那就从那些孩子开始吧",fx:G=>{G.rep+=.5;add(G,"kati","morale",5);},then:[{n:"kati",f:"happy",l:"train",t:"太好了！我先教他们拜师舞！"}]},
   {t:"想收更多人，得先强化教学场",fx:G=>{add(G,"kati","trust",3);},then:[{n:"coach",t:"越来越像个老板了嘛，去拳馆管理画面看看"}]}]},
  {n:"nar",t:"（拳馆主要收入来自学员 · 可以靠名望、教学场、宣传招牌和助理教练增加）"}]},
 {id:"debt_visit",look:"casual",when:G=>G.week>=28,bg:"camp",steps:[
  {n:"nar",t:"一辆黑色轿车停在拳馆门口，穿着笔挺衬衫的男人拿着文件下车。他来自猜师傅以前借过钱的合作社"},
  {n:"coach",t:G=>`他来催讨剩下的债 ${fmt(G.debt)} ……爷爷从没告诉过任何人，这笔钱拿去做什么了`},
  {n:"kati",f:"sad",l:"casual",with:"coach",t:"我知道……三年前我受重伤的时候，爷爷用这笔钱付了我的膝盖手术费"},
  {inject:G=>evSeen({id:"debt_page"})?[{n:"kati",f:"sad",l:"casual",with:"coach",t:"账本里不见的那一页……是我撕掉的，因为不想让任何人看到"}]:[]},
  {choice:[
   {t:"这笔债是拳馆的，我们一起还",fx:G=>{add(G,"kati","bond",6);add(G,"kati","trust",5);},then:[{n:"kati",f:"flustered",l:"casual",t:"……谢谢你。我会赢更多，早点把拳馆的债还清"}]},
   {t:"为什么谁都没说呢",fx:G=>{add(G,"kati","trust",2);},then:[{n:"kati",f:"sad",l:"casual",t:"我怕大家觉得，拳馆会变成这样都是我害的"},{n:"coach",t:"没有人会那样想。什么东西重要，是爷爷自己选的"}]}]}]},
 {id:"tiger_news",look:"fight",when:G=>G.week>=32&&G.F.fah.met,bg:"fair",steps:[
  {n:"nar",t:"地方报纸标题：“黄金虎拳馆巨额投资，从曼谷请来教练，目标横扫府级冠军”"},
  {n:"fah",f:"sad",t:"看到新闻了吧……老板雇人来监视珐的一举一动，吃了什么、几点睡，全都要报告"},
  {n:"fah",f:"happy",with:"kati",t:"不过没关系，越被施压珐就越燃。也跟卡蒂说一声，要是一路赢到碰上，珐不会手下留情"},
  {n:"kati",f:"happy",l:"train",with:"fah",t:"谁叫你手下留情啊！府大赛的拳台上见！"}]},
 {id:"district_mid",look:"train",when:G=>G.week>=36,bg:"night",steps:[
  {n:"nar",t:"离县大赛截止还有四周。拳馆的灯都熄了，只剩一盏灯，丹师傅在底下填表格"},
  {n:"coach",t:G=>{const rows=standings(G,"A");const i=rows.findIndex(r=>r.f.camp==="player");return i<0?"今年县大赛没有我们的名字，可是我每一场都记下来了，这样明年才知道该改哪里":i<4?`现在是${rows[i].f.name} 名次 ${i+1}，只要能守住前四名，就能进府半决赛，现在先别冒受伤的险`:`现在是${rows[i].f.name} 名次 ${i+1} 至少还得再赢两场，才能进最后四人`;}},
  {n:"coach",t:"猜师傅跟我说过：“泰拳馆不是用冠军的数量来衡量的，而是用输的时候还有多少人留下来陪你。”……我现在才懂"}]},
];

const LK_LINES={
 kati:[{n:"kati",f:"flustered",t:"你要约我去呀……不是因为我是第一个选手吧？开玩笑的，走吧！"},{n:"kati",f:"happy",t:"希望明年的拳馆，每天都像今晚这样充满笑声"}],
 mali:[{n:"mali",f:"happy",t:"太好了～！香蕉叶水灯是茉莉自己做的哦，漂亮吧～"},{n:"mali",f:"flustered",t:"希望家人都健健康康……还有，希望可以一直待在这间拳馆"}],
 rin:[{n:"rin",f:"happy",t:"面包水灯的分解速度比保丽龙快四十倍……抱歉，习惯了"},{n:"rin",f:"flustered",t:"今年，我许了一个没办法计算的愿望……是什么，请别问"}],
 ploy:[{n:"ploy",f:"flustered",t:"……约对手拳馆的人去放水灯，你不怕被人看到吗"},{n:"ploy",f:"happy",t:"谢谢你。当上队长以后，我就没来过这种节庆了"}],
 fah:[{n:"fah",f:"happy",t:"啥，你约珐？胆子不小嘛！……行啦，不过要请我吃东北香肠"},{n:"fah",f:"flustered",t:"珐许了什么愿？秘密！……不过，可能跟你有一点点关系"}],
};

const BOND_EVENTS={
 kati:{lv1:[{n:"kati",f:"sad",t:"经理……有时候我会害怕。怕我输了，你就会失望，像其他人一样离开拳馆"},
   {choice:[{t:"我留在这里，不是因为你会赢",fx:G=>{add(G,"kati","trust",6);leanAdd(G,"kati",2);},then:[{n:"kati",f:"flustered",t:"你要记住哦！以后每次输了，我都要你再说一遍"}]},
            {t:"要输就一起输",fx:G=>{add(G,"kati","bond",4);leanAdd(G,"kati",-2);},then:[{n:"kati",f:"happy",t:"一起！我好喜欢这句话"}]}]}]},
 mali:{lv1:[{n:"mali",f:"sad",t:"你知道吗？茉莉之所以一直笑，是因为一不笑，大家就会发现我有多害怕"},{n:"mali",f:"flustered",t:"可是跟你在一起的时候，不用勉强也没关系。好奇妙哦"},
   {choice:[{t:"那跟我在一起的时候，不笑也没关系",fx:G=>leanAdd(G,"mali",2),then:[{n:"mali",f:"flustered",t:"……你说这种话，茉莉反而笑得停不下来了啦"}]},{t:"拳馆的大家，都可以是茉莉心里歇脚的地方",fx:G=>leanAdd(G,"mali",-2),then:[{n:"mali",f:"happy",t:"嗯……这间拳馆，真的像家一样"}]}]}]},
 rin:{lv1:[{n:"rin",f:"flustered",t:"我做了一份全馆能力的试算表……你的也有"},{n:"rin",f:"happy",t:"你的“信任”那一栏，我已经填了最大值。请别让我修改"},
   {choice:[{t:"绝对不会让你改",fx:G=>leanAdd(G,"rin",2),then:[{n:"rin",f:"flustered",t:"……这个约定我也记录下来"}]},{t:"我心里你的那一栏，也是最大值",fx:G=>leanAdd(G,"rin",-2),then:[{n:"rin",f:"happy",t:"双向数据一致……很好，非常稳定的团队"}]}]}]},
 ploy:{lv1:[{n:"ploy",f:"sad",t:"有时候我会想，要是当时我选的不是黄金虎，而是诗里猜拳馆，人生会变成什么样"},{n:"ploy",f:"happy",t:"……刚才的话，忘了吧。不过，谢谢你听我说"},
   {choice:[{t:"不管在哪间拳馆，现在能遇见你真好",fx:G=>leanAdd(G,"ploy",2),then:[{n:"ploy",f:"flustered",t:"……你在说什么。我都不知道该摆什么表情了"}]},{t:"哪间拳馆都没关系，随时可以来找我说话",fx:G=>leanAdd(G,"ploy",-2),then:[{n:"ploy",f:"happy",t:"那以后我会常常打电话抱怨，准备好耳朵"}]}]}]},
 fah:{lv1:[{n:"fah",f:"flustered",t:"喂，别人看到这个刺青都会退开，你却凑近来看。这只老虎，是珐十五岁的时候奶奶带我去刺的"},{n:"fah",f:"happy",t:"奶奶说，老虎不是可怕的意思，是守护的意思……珐还做得不太好就是了"},
   {choice:[{t:"这个图案很适合你",fx:G=>leanAdd(G,"fah",2),then:[{n:"fah",f:"flustered",t:"啥！？你是在夸图案，还是在夸珐啊！"}]},{t:"你每天都在守护拳馆的后辈呀",fx:G=>leanAdd(G,"fah",-2),then:[{n:"fah",f:"happy",t:"是、是啦。那珐也把你放进要守护的名单好了"}]}]}]},
};
/* v1.91.436 (Man, 11 Dec: Fah gets the most gifts but the fewest dates per chat — give players a reason to take her out)
   FAH_TREAT: the 7th gift → Fah pays it back at her childhood sausage stall · FAH_YAI: her 2nd date → Grandma calls, Fah goes quiet, promises the old house by the Ping (the ♥15 scene) */
const FAH_TREAT=[{n:"fah",f:"flustered",t:"喂！你已经送珐七个礼物了吧！珐可是有在数的！珐最讨厌欠人情了"},
 {n:"fah",f:"happy",t:"现在就走，珐请回来。市场口摊子的东北香肠，不准拒绝！"},
 {n:"nar",bg:"market",t:"市场口小小的东北香肠摊，珐帮你点了两根，自己点了五根，然后一铢一铢仔细数着零钱付了账"},
 {n:"fah",f:"happy",t:"这个摊子，珐从这——么小的时候奶奶就带我来吃了，阿姨到现在都还记得珐……珐可从来没带过别人来"},
 {n:"fah",f:"flustered",t:"……才没有什么特别的意思！只是还人情！"},
 {choice:[{t:"那下次换我请",fx:G=>leanAdd(G,"fah",1),then:[{n:"fah",f:"flustered",l:"casual",t:"行！不过地点珐来选！还有，不准让我等！"}]},
  {t:"真的很好吃。谢谢你，珐",fx:G=>leanAdd(G,"fah",-1),then:[{n:"fah",f:"happy",l:"casual",t:"对吧！这里的香肠是清迈第一，珐就说嘛！"},
   {n:"nar",t:"回程路上，珐没看你，小声说：“下次换你约珐哦……珐才不会主动约第二次呢”"}]}]}];
const FAH_YAI=[{n:"nar",t:"回程路上，珐口袋里的手机响了，铃声是一首非常老的乡村歌"},
 {n:"fah",f:"angry",t:"奶奶！绿色按钮按一次就好，我说过不用按好几次啦……啥？不是，珐没有在凶你！"},
 {n:"nar",t:"然后珐的声音一点一点变小，小到让人不敢相信是同一个人"},
 {n:"fah",f:"happy",t:"吃过了……不痛啦……没跟人打架……奶奶你呢，膝盖的药吃了没？"},
 {n:"fah",f:"flustered",t:"奶奶别担心，珐……珐有人看着"},
 {n:"nar",t:"珐瞄了你一眼，赶紧挂掉电话"},
 {n:"fah",f:"angry",t:"我是说拳馆的前辈们！别用那种表情笑我！"},
 {n:"fah",f:"sad",t:"……奶奶不太会用手机，可是每次比赛都会打来，珐晚回家的时候也每次都打。她怕珐不回来了，因为以前有个人离开家之后，就再也没回来"},
 {n:"fah",f:"flustered",t:"珐小时候住的屏河边老房子……你要是哪儿都不消失，改天带你去看看"},
 {choice:[{t:"我哪儿都不会消失",fx:G=>leanAdd(G,"fah",1),then:[{n:"fah",f:"flustered",l:"casual",t:"你说的哦！珐记住了，不准反悔！"}]},
  {t:"替我向奶奶问好",fx:G=>leanAdd(G,"fah",-1),then:[{n:"fah",f:"happy",l:"casual",t:"奶奶一定会问“这个人是谁”，珐要怎么回答啊！"}]}]}];
/* v1.91.475 (Man): a second crossroads at closeness 60 — one answer leans towards love, the other towards friendship (G.lean, hidden) */
const FORK60={
 kati:[{n:"nar",t:"卡蒂拿着手机跑进来。好友小棉传来了学姐在早市办的婚礼照片"},{n:"kati",f:"happy",t:"小棉每天都问我，卡蒂什么时候才要带人去那家常去的海南鸡饭店呀"},{n:"kati",f:"flustered",t:"我都老实回答“还不知道”"},
  ["到了那一天，我希望你带的人是我","经理！……你这样说，我会想一整晚啦"],["介绍小棉给我认识吧，你的朋友就是我的朋友","真的吗！小棉一定会做欢迎牌……然后又把字写错"]],
 mali:[{n:"nar",t:"茉莉端来一盘包着猜也咸蛋的椰香饼，放在你面前，还冒着热气"},{n:"mali",f:"happy",t:"这是开店时的招牌菜单食谱！还没有人尝过哦，你先吃吃看～"},
  ["你要是开店，我当一辈子的常客","……一辈子吗？那茉莉要留一张窗边的桌子，专门给你"],["叫全馆的人一起来吃吧，这么好吃","好呀！珐姐一定会抢最后一个。这次茉莉可要真的生气了哦～"]],
 rin:[{n:"rin",f:"flustered",t:"最近我睡不太好，同一件事一直在脑子里转"},{n:"rin",f:"sad",t:"也不是比赛的事。对我来说，非常罕见"},
  ["什么事……该不会是，我的事？","……拒绝回答。数据不足"],["那今晚绕着拳馆散散步，慢慢聊吧","走路确实有减压效果……走吧"]],
 ploy:[{n:"ploy",f:"pout",t:"要是有一天我打倒了你的选手，你还会像现在这样跟我说话吗？"},
  ["我会跟现在一样，在拳台后面等你","……你要记住。我会去找你的"],["会啊，然后一起分析那场比赛","呵，最好的对手，就是最好的朋友吧"]],
 _ploy:[{n:"nar",t:"珀洛伊把你叫到拳馆后面，指着一棵刚开第一朵花的小辣椒树"},{n:"ploy",f:"happy",t:"这棵树，我还没取名字。爸爸每周都要看菜园的照片。我想，偶尔照片里有人也不错"},
  ["两个人并肩拍一张，传给爸爸吧","……传过去，爸爸一定会打来问“这个人是谁”。我该怎么回答"],["叫大家来，在菜园前拍张合照吧","好。珐做老虎脸，茉莉比个耶，爸爸一定会高兴"]],
 fah:[{n:"fah",f:"flustered",t:"奶奶问珐，你是谁。珐要怎么回答啊"},
  ["就说是珐的特别的人","是你自己说的哦！珐真的会跟奶奶这样讲的！"],["就说是珐一辈子的挚友","一辈子的挚友……好！奶奶一定喜欢这个说法"]]};
const fork60Due=(G,id)=>{const f=G.F[id];return !!FORK60[id]&&!!f&&(f.bond||0)>=60&&!!G.seen["b1_"+id]&&!G.seen["f60_"+id]&&!isLovAny(G,id)&&!platonic(G,id);};
function fork60Steps(G,id,look){G.seen["f60_"+id]=true;const L=pk(G,id,FORK60),lines=L.filter(x=>!Array.isArray(x)),[a,b]=L.filter(Array.isArray);
  return [...lines.map(x=>({l:look,...x})),{choice:[{t:a[0],fx:G2=>leanAdd(G2,id,2),then:[{n:id,f:"flustered",l:look,t:a[1]}]},{t:b[0],fx:G2=>leanAdd(G2,id,-2),then:[{n:id,f:"happy",l:look,t:b[1]}]}]}];}

/* v1.91.475 (Man: "real choices, not answers picked at random"): small moments at the end of some dates — every other date while she is
   closeness 20–74, not yet a lover or sworn friend. One answer leans towards love (+1), the other towards friendship (-1). Six, in turn, per girl. */
const DATE_MOM=[
 {t:n=>`回程路上下起小雨，伞只有一把`,a:["把伞撑到她那边，自己淋湿一半也没关系",n=>`${n} 瞄了一眼你淋湿的肩膀，什么也没说，又往你身边靠近了一点`],b:["在雨中一起跑回拳馆，比谁先到",n=>`到拳馆时两个人都湿透了，${n} 笑到得在走廊上坐下来`]},
 {t:n=>`路边的卖花人给你们看了玫瑰`,a:["给她买一朵",n=>`${n} 收下了，一路上都很安静，拿花拿得比拳套还小心`],b:["买一大束，摆在拳馆餐厅",n=>`${n} 帮忙拿比较大的那束，说拳馆会看起来更有朝气`]},
 {t:n=>`店里空着两张桌子，窗边的小桌，和中间的长桌`,a:["坐窗边的小桌",n=>`夕阳刚好照在桌上，${n} 话不多，却整顿饭都在微笑`],b:["坐长桌，这样拳馆的大家也能来",n=>`丹师傅真的顺路过来了，长桌上满是笑声，${n} 拳馆的事讲个不停`]},
 {t:n=>`分开之前，${n} 问你今天开不开心`,a:["开心极了，因为是跟你来的",n=>`${n} 飞快地转过脸去，可是两只耳朵都红了`],b:["很开心，下次也约其他人吧",n=>`${n} 点点头，然后掰着手指数要约哪些人`]},
 {t:n=>`回去之前，想留一张纪念照`,a:["两个人自拍",n=>`${n} 凑近了挤进镜头，然后要了那张照片当手机桌面`],b:["请路人帮忙拍，传到拳馆群组",n=>`拳馆群组的贴图响个不停，${n} 一边笑一边把每条讯息都看完`]},
 {t:n=>`冷风吹来，${n} 紧紧抱住自己的胳膊`,a:["脱下外套给她披上",n=>`${n} 把外套拉紧，虽然它比她大了好多`],b:["买热阿华田，也买大家的份",n=>`${n} 提着十杯热阿华田，得意地走回拳馆`]}];
function dateMoment(G,id){const f=G.F[id];if(!LOVE_IDS.includes(id)||isLovAny(G,id)||isPact(G,id)||platonic(G,id))return [];const b=f.bond||0;if(b<20||b>=75)return [];
  f.momN=(f.momN||0)+1;if(f.momN%2)return [];const k=(f.momI||0)%DATE_MOM.length;f.momI=(f.momI||0)+1;const M=DATE_MOM[k],n=f.name;
  return [{n:"nar",t:M.t(n)},{choice:[{t:M.a[0],fx:G2=>leanAdd(G2,id,1),then:[{n:"nar",t:M.a[1](n)}]},{t:M.b[0],fx:G2=>leanAdd(G2,id,-1),then:[{n:"nar",t:M.b[1](n)}]}]}];}
const LOVE_EVENTS={
 kati:[{n:"nar",t:"那天傍晚训练后，卡蒂叫你坐到拳台边，体育馆的灯刚关了一半"},
  {n:"kati",f:"flustered",t:"经理……我知道工作和私人要分开。可是让我老实说一次就好"},
  {n:"kati",f:"flustered",t:"我喜欢你。不是把你当经理的那种喜欢"}],
 mali:[{n:"mali",f:"flustered",t:"茉莉做了一个丝绸钱包，自己缝了一整晚……这不是谢礼。那个……茉莉喜欢你"}],
 rin:[{n:"rin",f:"flustered",t:"我计算了三周，不管哪个模型，结果都一样"},{n:"rin",f:"flustered",t:"我喜欢你……这是我人生中最有把握的结论"}],
 ploy:[{n:"ploy",f:"flustered",t:"我们在不同的拳馆，而且在拳台上，我绝对不会手下留情"},{n:"ploy",f:"flustered",t:"可是在拳台外……比赛之后，我希望我回去的地方是你身边。可以吗"}],
 fah:[{n:"fah",f:"flustered",t:"听好了，珐只说一次。敢笑就真的揍你"},{n:"fah",f:"flustered",t:"……珐喜欢你，讲完了！快回答！"}],
};
const LOVE_YES={kati:"……真的吗。那从今以后，我又多了一个赢的理由",mali:"太好了——……等等，茉莉怎么哭了！太幸福了啦",
  rin:"结果跟我期待的一样……谢谢你",ploy:"……那下一场比赛之后，我会去见你。不管输还是赢",fah:"……好、好啦！不准变心哦，珐记性可好了"};
// ---------- v1.89.11: more than one lover — Valentine catches you, the girls settle it in the ring, breakup from chat, harem route ----------
const LOVE_IDS=["kati","mali","rin","ploy","fah"];
const vx=(G,id,M)=>(G.F[id]&&G.F[id].camp==="player"&&M["_"+id])||M[id]; /* "_ploy"/"_fah": once she trains at Sirichai */
const lovList=G=>Array.isArray(G.lovers)?G.lovers:(G.romance?[G.romance]:[]);
const isLov=(G,id)=>!!id&&lovList(G).includes(id);
const isProm=(G,id)=>!!(G.promise&&G.promise[id]!=null);
const isEx=(G,id)=>!!(G.exAbs&&G.exAbs[id]!=null);
const exWait=(G,id)=>isEx(G,id)&&absWeek(G)-G.exAbs[id]<12;
const partners=G=>[...new Set([...lovList(G),...Object.keys(G.promise||{}).filter(k=>G.promise[k]!=null)])].filter(k=>G.F&&G.F[k]);
const isPartner=(G,id)=>partners(G).includes(id);
const romOf=(G,id)=>isLov(G,id)&&!inHm(G,id); // lover-only scenes; on the harem route the top scenes give way to group ones
const romFirst=G=>G.harem&&!hmOut(G).length?null:(lovList(G).find(k=>!inHm(G,k))||null);
function setLovers(G,L){G.lovers=[...new Set(L)];G.romance=G.lovers[0]||null;G.romWk=G.romance?((G.lovWk||{})[G.romance]??null):null;}
function takeLover(G,id){setFriend(G,id,false);const solo=!partners(G).some(k=>k!==id)&&!rgLovN(G);if(!solo&&G.mono)delete G.mono;if(G.friendz)delete G.friendz[id];G.lovWk=G.lovWk||{};G.lovWk[id]=absWeek(G);if(G.promise)delete G.promise[id];if(G.exAbs)delete G.exAbs[id];setLovers(G,[...lovList(G),id]);if(solo)add(G,id,"morale",15);if(typeof monoSync==="function")monoSync(G);}
const isAway=(G,id)=>{const f=G&&G.F&&G.F[id];return !!(f&&f.awayAbs!=null&&absWeek(G)<f.awayAbs);};
const awayLeft=(G,id)=>isAway(G,id)?G.F[id].awayAbs-absWeek(G):0;
const awaySpeaks=(G,steps)=>(steps||[]).some(x=>x&&typeof x.n==="string"&&isAway(G,x.n));
function sendAway(G,id,wk,why){const f=G.F[id];if(!f)return;const now=absWeek(G);f.awayAbs=Math.max(isAway(G,id)?f.awayAbs:0,now+wk);f.awayWhy=why;f.awayBack=false;}
const lovFinal=G=>{for(const id of lovList(G)){if(!romOf(G,id)||!LOVER_FINAL[id])continue;const b=G.bookings.find(b=>b.tier==="final"&&G.F[b.a].camp==="player"&&(b.a===id||id==="rin"));if(b)return {id,b};}return null;};
/* v1.89.11: one label — the closeness name until you are together, then what you are to each other (shown under the hearts) */
/* v1.91.68 (Man): one rule for every love interest — the five girls and the regional champions.
   She confesses; "not yet" makes you close friends and she asks again later (the girls on a date ≥2 weeks on, the champions every 13 weeks), up to 3 times.
   After the third "no" she steps back for 6 weeks, then reaches out once herself. And you can always tell her yourself (บอกความรู้สึก): not ready yet → 13 weeks before you can try again */
const LOVE_ASK_MAX=3,LOVE_OFF_WK=6,LOVE_TELL_CD=13;
function befriend(G,id){G.friendz=G.friendz||{};G.friendz[id]=true;G.noCnt=G.noCnt||{};G.noCnt[id]=(G.noCnt[id]||0)+1;if(G.noCnt[id]>=LOVE_ASK_MAX){G.loveOff=G.loveOff||{};G.loveOff[id]=absWeek(G);}}
const noCnt=(G,id)=>(G.noCnt&&G.noCnt[id])||0;
const loveOffLeft=(G,id)=>{const a=G.loveOff&&G.loveOff[id];return a==null?0:Math.max(0,LOVE_OFF_WK-(absWeek(G)-a));};
const isFriendz=(G,id)=>!!(G.friendz&&G.friendz[id]);
const awayWord=(G,id)=>G.F[id].camp==="player"?"逃离拳馆了":"没有联络";
/* v1.91.72 (Man): a regional champion who has not joined the camp is not a "camp-mate" yet — that rung reads "friend from another camp" for her */
const RG_CHAMP_IDS=["baibua","tabtim","alicia","chaba"];
const outChamp=f=>!!(f&&(RG_CHAMP_IDS.includes(f.id)||f.id==="prod_B"||f.id==="pailin")&&f.camp!=="player"); /* v1.91.122: Baiyok / Pailin too */
const tierFor=(n,f)=>{const out=outChamp(f)||(f&&f.camp&&f.camp!=="player");if(n==="拳馆伙伴"&&outChamp(f))return "其他拳馆的朋友";if(out&&n==="拳馆姐妹")return "其他拳馆的姐妹";if(out&&n==="诗里猜大家庭")return "像家人一样";return n;};
function relLabel(G,f,lv,short){return tierFor(relLabel0(G,f,lv,short),f);}
function relLabel0(G,f,lv,short){const id=f&&f.id;if(G&&id&&G.F&&G.F[id]&&isAway(G,id)&&G.F[id].awayWhy==="train"){const n=awayLeft(G,id);return short?"外出修行":`离馆修行（还有 ${n} 周）`;}
  if(G&&id&&G.F&&G.F[id]&&isAway(G,id)&&G.F[id].awayWhy==="branch"){const n=awayLeft(G,id),p=G.F[id].awayBr?"在分馆":"回老拳馆了";return short?p:`闹别扭 · ${p} （还有 ${n} 周）`;} /* v1.91.578 */
  if(G&&id&&G.F&&G.F[id]&&isAway(G,id)){const w=G.F[id].awayWhy==="break"?"心碎了":"在闹别扭";return short?w:`${w} · ${awayWord(G,id)} （还有 ${awayLeft(G,id)} 周）`;}
  return relBase(G,f,lv);}
/* the ladder shown in her profile: the same labels, the current step lit — lovers climb their own ladder (LOVER_TIERS) */
const REL_DESC={"知心朋友":"会告诉你没对任何人说过的事 · 几乎每天传讯息","拳馆姐妹":"同一张桌子吃饭，什么都能说","其他拳馆的姐妹":"虽然在不同拳馆，却像姐妹一样亲","心意相通的姐妹":"光看脸就知道对方今天好不好","诗里猜大家庭":"这间拳馆是家，你是她的家人","像家人一样":"不管在哪里，都把你当家人","挚友":"输也好赢也好，她第一个找的都是你","拳台搭档":"她的角落永远有你 · 老了也还是朋友","其他拳馆的朋友":"虽然在不同拳馆，偶尔会聊天","认识的人":"还客客气气地叫你“经理”","拳馆伙伴":"会跟你闲聊，也会发些日常话题过来","亲近的人":"偶尔会脱口叫你的名字 · 愿意说自己的事","特别的人":"总是叫你的名字",
  "深厚情谊":"大部分的事都能心意相通","心灵相通":"光看脸就知道对方在想什么","难舍难分":"一周没见就会想念","最重要的人":"你是她第一个想到的人","拳台搭档":"拳台上下，都站在同一个角落",
  "恋人":"交往中","心意相通的恋人":"交往久了，什么都能互相理解","分不开的两个人":"已经离不开彼此","未来的伴侣":"开始聊起未来","人生伴侣":"不管到哪里，都一起走下去",
  "立下约定的人":"立下了约定，等着能在同一间拳馆的那天","挚友":"虽然婉拒过一次，仍是彼此重要的人","前任":"曾经交往过，现在还有点尴尬"};
const REL_BRANCH=[["lover","恋人"],["promise","立下约定的人"],["pact","挚友"],["friend","挚友"],["ex","前任"]];
/* what she is to you: lover / promise / ex (relState) or a close friend after you said no */
const relKind=(G,f)=>{const id=f&&f.id;if(!G||!id||!G.F||!G.F[id])return null;const st=relState(G,id);if(st)return st;return !platonic(G,id)&&isFriendz(G,id)&&(G.F[id].bond||0)>=40?"friend":null;};
const isMonoT=(G,f)=>{try{const T=G&&f&&typeof loveTitle==="function"?loveTitle(G,f):null;return !!T&&T.k==="mono";}catch(e){return false;}}; /* v1.91.32: one love after a year — her own label, frame and ring call */
function relBase(G,f,lv){lv=lv!=null?lv:heartLv(f||{}).lv;const k=relKind(G,f);
  if(k==="lover"&&isMonoT(G,f))return "💍 命中注定的人";
  if(k==="lover")return heartTier(lv,f.id)+" ♥"+(inHm(G,f.id)?"（后宫）":"");if(k==="friend")return "挚友";if(k)return heartTier(lv,f.id);if(G&&platonic(G,f.id))return heartTier(lv,f.id)+(isPact(G,f.id)?" 🤝":"");return heartTier(lv);}
const relIsStatus=(G,f)=>!!relKind(G,f)||!!(G&&f&&f.id&&isAway(G,f.id));
/* beside the name: only where she is right now */
function relTag(G,f){return "";} /* v1.89.11: everything about the relationship now sits in the one label under the hearts */
// she confesses while you are already with someone — you can tell her the truth
const LOVE_TAKEN={kati:"……这样啊。对不起，说了这种话，请忘了吧",mali:"啊……已经有了呀。没关系，茉莉要说恭喜哦",
  rin:"谢谢你诚实告诉我，我会更新数据",ploy:"那么，今天的话我一个人收在心里",fah:"啥！？干吗不早说啊！……算了，珐说的话给我忘掉！"};
/* v1.90.3: when you last said no — counted in absolute weeks so a "no" late in the year does not block her second ask for most of the next year (old saves kept G.loveNo as the week of the year) */
function noteNo(G,id){G.loveNoAbs=G.loveNoAbs||{};G.loveNoAbs[id]=absWeek(G);if(G.loveNo)delete G.loveNo[id];}
const loveNoGap=(G,id)=>{const a=(G.loveNoAbs||{})[id];if(a!=null)return absWeek(G)-a;const w=(G.loveNo||{})[id];if(w==null)return 99;const d=G.week-w;return d<0?99:d;};
/* v1.90.4: confessions are no longer a sure thing on the next date — once she is ready each date has a 40% chance (the 3rd is certain),
   and after anyone confesses the others wait 4 weeks, so they do not come one a week like clockwork. Only rolled when everything else already says yes. */
const CONF_GAP=4,CONF_P=.4,CONF_MAX=3;
/* the first time she is ready she almost says it and backs off (G._almost) — the real confession comes on a later date: 40% each, certain on the 3rd after */
function confGo(G,id,first){if(platonic(G,id))return false;if(absWeek(G)-(G.lastConfAbs??-99)<CONF_GAP)return false;G.confTry=G.confTry||{};const n=(G.confTry[id]||0)+1;G.confTry[id]=n;
  if(first&&n===1){G._almost=id;return false;}const k=first?n-1:n;
  if(k>=CONF_MAX||Math.random()<CONF_P){G.lastConfAbs=absWeek(G);delete G.confTry[id];return true;}return false;}
const LOVE_ALMOST={kati:[["flustered","经理……我一直有话想跟你说，那个……"],["happy","……没什么！请忘了吧，我们回拳馆！"]],
  mali:[["flustered","那个……就是，茉莉……茉莉有话想说……"],["happy","……我想再吃一盘椰香饼！对对，椰香饼！"]],
  rin:[["flustered","经理，我有一个结论想告诉你……"],["pout","……不，数据不足。先保留吧"]],
  ploy:[["flustered","我有话……从前一阵子就想跟你说……"],["sad","……还是算了。等我准备得更好那天再说"]],
  fah:[["flustered","喂！珐有话要说……就是……珐……"],["angry","……没什么！别用那种眼神看珐！"]]};
const almostSteps=(G,f)=>{const L=LOVE_ALMOST[f.id];if(!L)return [];return [...L.map(([fc,t])=>({n:f.id,f:fc,l:"casual",t})),{n:"nar",t:`${f.name} 避开视线，若无其事地换了话题`}];};
const takenOpt=(G,id)=>(partners(G).some(k=>k!==id)||rgLovN(G)>0)?[{t:"对不起，我已经有喜欢的人了",fx:G3=>{befriend(G3,id);add(G3,id,"trust",3);noteNo(G3,id);},then:[{n:id,f:"sad",l:"casual",t:LOVE_TAKEN[id]}]}]:[];
// an ex who still feels the same, once she has had time
const LOVE_EX={kati:"经理……我试过了，试着只当你的一个选手。可是，我做不到",
  mali:"茉莉试着忘掉。可是每次做椰香饼，还是会想起你",
  rin:"我删除过一次数据。可是每次重新计算，都会回到同一个结论",
  ploy:"我告诉自己不要再回头了，可是还是会看",fah:"珐不是说了不在意吗！……可是，那是骗你的"};
// --- Valentine ---
const VAL_GIFT={kati:"经理！我第一次自己做巧克力，形状有点歪，可是用了很多心哦",
  mali:"情人节快乐～！茉莉做了爱心椰香饼，热腾腾的哦！",
  rin:"我选了70%黑巧克力，已经算过，最适合你",
  ploy:"我从黄金虎溜出来一个小时。这朵玫瑰……收下吧",
  fah:"拿去！巧克力！是奶奶叫我多买的，才不是特地买给你的！",
  _ploy:"今年跟你在同一间拳馆，不用躲着任何人溜出来了。这朵玫瑰……收下吧",_fah:"拿去！巧克力！全馆的份一起买的，才不是只买给你一个人！"};
const VAL_CAUGHT={kati:"……经理，可以解释一下吗？为什么今天有好几个人拿着巧克力来找你",
  mali:"咦……不是只有茉莉吗……椰香饼还热着，茉莉的心却已经冷冰冰了",
  rin:"数据不一致。在我的模型里，你的恋人是一位……请说明超出的部分",
  ploy:"这样啊……我还以为自己是特别的，原来只是排队的一个",
  fah:"啥！？这是怎么回事！你同时追好几个人！？可以先让珐揍一拳吗！？"};
const VAL_AGAIN={kati:"去年我原谅你了耶……今年又一样吗",mali:"茉莉还以为今年会跟去年不一样……是茉莉想太多了",
  rin:"这个模型我给了一年宽限期，结果相同",ploy:"我不是来听借口的，是来看看今年你会说什么",fah:"又来了！？去年还没学乖啊！"};
/* v1.91.327 (Man): "I love you all" — each of them answers in her own way: Fah tells you off, Kati sulks, Rin stops talking, Ploy goes cold, Mali can't stay angry */
const VAL_ALL={fah:[["angry","啥！？你在说什么蠢话！什么叫大家都喜欢！？"],["angry","……笨蛋！给我站好，珐来揍醒你！"]],
 kati:[["pout","……每个人，吗"],["pout","我不要再说话了，直到经理发现我在哪里为止"]],
 rin:[["pout","……"],["pout","我不回答这个问题。你其他的问题也不回答，到星期一为止"]],
 ploy:[["pout","原来是这样"],["pout","听到了，不用说第二次"]],
 mali:[["sad","每个人……吗。茉莉还以为自己是特别的……"],["sad","……可是茉莉还是没办法真的对你生气，呜呜"]]};
/* in a quarrel, "I love you both — stop it": two or three answers each, taken in turn */
const SPAT_LOVE={fah:["就是因为你这样说，才更想揍你啊！","两个都喜欢！？你是全馆脸皮最厚的！","……珐在生气的时候不准说喜欢！"],
 kati:["……你这样说，叫我怎么继续生气","经理好狡猾！我还在生气哦！","两个都……好，我听到了。不过，不代表我接受了"],
 rin:["这个提案没有依据","你转移话题这件事，我会记录下来","……请给我三天时间考虑"],
 ploy:["这种回答，我没办法给分","两个都喜欢……说得真轻松","没人问你喜欢谁，是在问你谁不对"],
 mali:["呜呜……你这样说，茉莉会心软啦","茉莉还没原谅你哦！……不过，可以对你笑一点点～","两个都……嗯，茉莉没关系哦。不过只有今天"]};
const spatLove=(G,id)=>{const L=SPAT_LOVE[id];if(!L)return null;G.spLov=G.spLov||{};const i=(G.spLov[id]=(G.spLov[id]||0)+1)-1;return L[i%L.length];};
const FIGHT_TAUNT={kati:"这座拳台是我们拳馆的，我不会让任何人随便踩上来",mali:"茉莉不想打朋友……可是今天请让我打一回合！",
  rin:"你的统计我全都研究过了，这一回合两分钟就结束",ploy:"想看黄金虎的真本事吧，好",fah:"来啊！珐等这一天等很久了，不用裁判！",_ploy:"想看前辈的真本事吧，好"};
/* v1.89.11: the ring is a live bout on auto (one round) — three times the player gets to shout something from ringside */
const BRAWL_TALK=[
 ["第一拳擦过脸颊，全馆骚动起来，围到拳台边",[["住手！你们俩都是我们拳馆的选手",2,"两个人停了半拍，却都不肯下台"],["会受伤的，下来吧",1,"没有人听，不过下一拳稍微轻了一点"],["谁赢谁先跟我约会",-1,"这句话让两个人同时转过头来，然后打得比刚才更凶"]]],
 ["不知是谁敲起了长鼓加油，事情越闹越大",[["不对的是我，要打就打我",2,"两个人停手看着你，像在考虑要不要接受提议"],["谁快把灯关掉！",0,"灯熄了三秒，又有人打开了，两个人还站在原地"],["你们俩都打得好漂亮",-1,"鼓声更响了，全馆欢声雷动"]]],
 ["两个人都喘着气，却谁都不肯先放下防守",[["我没看过你们喘成这样，别打了，拜托",2,"一个人先放下了防守，另一个也跟着放下"],["明天还有晨练哦",1,"两个人像突然想起来似的，同时叹了口气"],["平手！两个人都赢！",0,"……没有人笑"]]]];
const BRAWL_MID={kati:"不准笑！今天我不会手下留情！",mali:"茉莉不是想打你！是手自己伸出去的！",rin:"你每次一累，左手防守就会露出破绽。已记录",
  ploy:"就这点程度？诗里猜拳馆",fah:"这点痛，珐动都不会动一下！再来！",_ploy:"就这点程度？后辈。那种训练量还不够"};
const FIGHT_OK={kati:"……我累了，改天再打吧",mali:"呜呜，茉莉手好痛……不过，气消了一点",rin:"在这里停手最合适，先算平手吧",
  ploy:"身手不差……不过，这件事还没完",fah:"哼！今天先放过你！可是你，珐还没原谅！"};
const RUN_NOTE={kati:"我去寺里坐一阵子，请别跟来",mali:"茉莉先回家一趟，看看妈妈和小铜。过阵子就回来……大概",
  rin:"为了重新检视数据，我要请假。预定大约两周后回来",ploy:"我暂时不会联络你，讯息也别传",fah:"珐要去奶奶家！不准跟来！"};
const RUN_BACK={kati:[{n:"nar",t:"卡蒂在天亮前回到拳馆，手里拿着寺里的花环"},{n:"kati",f:"pout",t:"我去寺里拜拜，把心静下来了……虽然还在生气，可是训练要继续"}],
  mali:[{n:"nar",t:"茉莉抱着妈妈让她带来的糯米饭盒回来了"},{n:"mali",f:"sad",t:"妈妈说，人都会犯错，可是要自己发现……经理，你发现了吗？"}],
  rin:[{n:"nar",t:"琳照便条上写的时间，分秒不差地回来了"},{n:"rin",f:"sad",t:"我检视过了。感情还在，可是信任下降了，数据得从头收集"}],
  ploy:[{n:"nar",t:"长长的沉默之后，珀洛伊传来讯息"},{n:"ploy",f:"pout",t:"气消了一半，剩下一半，你自己想办法"}],
  fah:[{n:"nar",t:"珐骑着轰隆作响的摩托车停在拳馆门口"},{n:"fah",f:"pout",t:"是奶奶叫我回来好好谈，我才回来的！……才不是因为想见你！"}]};
function runAway(G,id,wk){const f=G.F[id];sendAway(G,id,wk,"cheat");const mine=f.camp==="player";
  return [{n:"nar",bg:"camp",t:mine?`隔天早上，${f.name} 从拳馆消失了，只留下一张纸条`:`隔天，${f.name} 传来一条短短的讯息，之后就再也没有回复`},
    {n:"nar",t:`"${RUN_NOTE[id]}"`},{n:"nar",t:mine?`${f.name}不在拳馆 ${wk} 周 · 这段时间不能训练，也不能接新比赛（已约好的比赛，她会回来打）`:`${f.name}没有联络 ${wk} 周`}];}
function ringSteps(G,a,b,hard){const A=G.F[a].name,B=G.F[b].name;
  return [{fx:()=>{if(typeof UI!=="undefined"&&UI.scene)UI.scene.lookOf={};}},/* into fight gear for the ring */
    {n:"nar",bg:"gym",t:`${A}和${B} 只对看了一秒，没人下令，就一起走上了拳台`},
    {n:a,f:"angry",l:"fight",t:ringTaunt(G,a,b),with:b},{n:b,f:"angry",l:"fight",t:ringTaunt(G,b,a),with:a},
    {n:"nar",t:"你能做的，只有站在拳台边，抓准时机喊停"},
    {brawl:{a,b,hard},after:(G2,res)=>ringAfter(G2,a,b,hard,res||{sc:0})}];}
function ringAfter(G,a,b,hard,res){const A=G.F[a].name,B=G.F[b].name,ok=res.sc>=5,r=[];addU(G,a,b,ok?15:8);addF(G,a,b);
  if(ok)r.push({n:"nar",bg:"gym",t:`${A}和${B} 在拳台中央喘着气，然后突然同时笑了出来`},{n:a,f:"pout",l:"fight",t:FIGHT_OK[a],with:b},{n:b,f:"pout",l:"fight",t:FIGHT_OK[b],with:a});
  else r.push({n:"nar",bg:"gym",t:"最后，丹师傅拎来满满一桶冷水泼在两人身上，风波才算平息"},{n:"nar",t:"两个人从不同的一边下台，谁都没有看你"});
  if(ok&&!hard)r.push({n:"nar",t:"那一晚谁都没有离开，可是也没有人肯跟你说话"});
  else if(!ok&&hard)r.push(...runAway(G,a,3),...runAway(G,b,3));
  else r.push(...runAway(G,a,hard?3:2));
  return r;}
function valSteps(G){const P=partners(G),hard=(G.valCaught||0)>=1,drop=hard?25:15;G.valCaught=(G.valCaught||0)+1;
  /* the two closest to you settle it in the ring — whichever camp they train at (anyone who already left is not there) */
  const pre=Object.fromEntries(P.map(k=>[k,(G.F[k].bond||0)+(G.F[k].bondX||0)])),byBond=[...P].sort((x,y)=>pre[y]-pre[x]),two=valPair(G,byBond.filter(k=>!isAway(G,k)));
  return [{n:"nar",bg:"camp",t:hard?"又是情人节的一年。大家同时来找你，可是今年，没有一个人在笑":"2月14日情人节。那天傍晚你有约……好几个约，在同一个时间，在诗里猜拳馆门口"},
    ...P.map(k=>({n:k,f:hard?"pout":"happy",l:"casual",t:vx(G,k,hard?VAL_AGAIN:VAL_GIFT)})),
    ...(hard?[]:[{n:"nar",t:`${P.map(k=>G.F[k].name).join(" ")} 转头互相看了看，又看向彼此手里的东西`},...P.map(k=>({n:k,f:k==="mali"?"sad":"angry",l:"casual",t:VAL_CAUGHT[k]}))]),
    {choice:[{t:"对不起，是我不对",nk:1,then:[{n:"nar",t:"没有人回答，那时候听得最清楚的，只有蟋蟀的叫声"}]},
      {t:"我是真的喜欢大家，没有骗任何人",fx:G2=>{G2.haremOK=true;for(const x of P)for(const y of P)if(x<y)addU(G2,x,y,10);},then:[...P.filter(k=>VAL_ALL[k]&&!isAway(G,k)).flatMap(k=>VAL_ALL[k].map(([f,t])=>({n:k,f,l:"casual",t}))),{n:"nar",t:"那一晚没有人跟你说话……可是，也没有人先回去"}]},
      {t:"冷静一下，先让我解释",nk:1,then:[{n:"nar",t:"一句话都还没解释完，点心袋就飞过来砸在脸上"}]}]},
    {fx:G2=>{P.forEach(k=>add(G2,k,"bond",-drop));G2.pairV=G2.pairV||{};for(const x of P)for(const y of P)if(x<y)G2.pairV[pairKey(x,y)]=(G2.pairV[pairKey(x,y)]||0)+1;G2.valAbs=absWeek(G2);G2.valFloor=Object.fromEntries(P.map(k=>[k,bondTot(G2.F[k])]));}},{n:"nar",t:`和所有交往对象的亲密度 −${drop}`},
    ...(two.length>=2?ringSteps(G,two[0],two[1],hard):[{n:"nar",t:"没有人上拳台，大家各自默默回去了，比打架还难受"},{inject:G2=>runAway(G2,byBond[0],hard?3:2)}])];}
const backDue=(G,id)=>{const f=G.F[id];return !!(f&&f.met&&f.awayAbs!=null&&!f.awayBack&&f.awayWhy!=="train"&&absWeek(G)>=f.awayAbs);}; /* v1.90: the limit-break trip has its own homecoming (region.js) */
// --- breakup (from the chat menu) ---
const BREAK={kati:[{n:"nar",t:"你说有话要跟卡蒂谈，地点是拳台边，就是她向你告白的地方"},{n:"kati",f:"surprised",t:"意思是……要分手吗"},{n:"kati",f:"sad",t:"我不会哭哦，拳手不可以在拳台上哭"},{n:"kati",f:"sad",t:"请给我一点时间，之后我会再变回以前那个，你的选手"}],
  mali:[{n:"nar",t:"平常说个不停的茉莉，默默地听着"},{n:"mali",f:"sad",t:"啊……好，茉莉知道了。茉莉笑得出来哦，你看，我在笑吧"},{n:"nar",t:"那个笑容颤抖了一会儿，然后眼泪自己掉了下来"},{n:"mali",f:"sad",t:"茉莉先回家一趟，看看妈妈"}],
  rin:[{n:"nar",t:"你说话的时候，琳慢慢合上了笔记本电脑"},{n:"rin",f:"sad",t:"能不能把理由条列出来……还是算了，其实我不想听"},{n:"rin",f:"sad",t:"今晚，我会把写着我们两个人名字的文件改名。然后，请让我休息一阵子"}],
  ploy:[{n:"nar",t:"珀洛伊听到最后，像什么都没发生一样继续缠缠手带"},{n:"ploy",f:"sad",t:"我输过很多次，这次不过是其中一次"},{n:"ploy",f:"sad",t:"暂时别来找我，我不想让任何人看到我软弱的样子"}],
  fah:[{n:"nar",t:"珐一动不动地站着，站得比平常久"},{n:"fah",f:"angry",t:"啥？行啊！我一——点都不在意！"},{n:"fah",f:"sad",t:"……珐会在奶奶家待一阵子。别跟来，敢来我真的会揍你"}]};
const BREAK_BACK={kati:[{n:"nar",t:"卡蒂像什么都没发生一样回来晨练"},{n:"kati",f:"happy",t:"早安，经理……今天要练什么呢"},{n:"nar",t:"她叫你“经理”，就像第一次见面的那天"}],
  mali:[{n:"nar",t:"茉莉带着一大盒椰香饼回来，分给全馆的人，也包括你"},{n:"mali",f:"happy",t:"妈妈说，分手了也可以当彼此的好人……茉莉会努力看看"}],
  rin:[{n:"nar",t:"琳带着新的文件夹回来，封面写着“职业关系”"},{n:"rin",f:"sad",t:"以后只谈工作吧……至少，暂时是这样"}],
  ploy:[{n:"nar",t:"沉默了一个月后，珀洛伊传来讯息"},{n:"ploy",f:"happy",t:"我没事了。在拳台碰到，就照常打招呼吧"}],
  fah:[{n:"nar",t:"一个月没消息的珐，传来了一张猫咪贴图"},{n:"fah",f:"pout",t:"只是想让你知道猫很好，才不是想见你"}]};
function doBreak(G,id){setLovers(G,lovList(G).filter(k=>k!==id));if(G.promise)delete G.promise[id];if(G.lovWk)delete G.lovWk[id];
  G.exAbs=G.exAbs||{};G.exAbs[id]=absWeek(G);add(G,id,"bond",-35);sendAway(G,id,4,"break");hmSet(G,hmList(G));}
function breakSteps(G,id){const f=G.F[id],mine=f.camp==="player";
  return [...BREAK[id].map(x=>({l:"casual",...x})),{fx:G2=>doBreak(G2,id)},
    {n:"nar",t:mine?`${f.name} 不在拳馆4周 · 亲密度 −35 · 这段时间不能训练，也不能接新比赛`:`${f.name} 4周没有联络 · 亲密度 −35`}];}
// --- harem route: after Valentine, if you told the truth and win every one of them back ---
const HAREM_YES={kati:"我们谈了整整一个星期……谁都不肯退一步",
  mali:"可是谁都不想让别人伤心，所以茉莉提议……那大家就一起在一起嘛！",
  rin:"我草拟了规则。第一，约会日用表格分配。第二，不准再对任何人说谎",
  ploy:"我不喜欢跟人分享。可是，既然是大家喜欢的人……我可以忍",
  fah:"还有！你要是再把谁弄哭，珐第一个揍你！听到没！"};
const bondTot=f=>(f.bond||0)+(f.bondX||0);
/* winning them back: a few weeks after Valentine, everyone at lover level again and at least +10 over where the scene left them */
const haremReady=G=>{const P=partners(G),fl=G.valFloor||{};return !!G.haremOK&&hmOut(G).length>0&&P.length>=2&&G.valAbs!=null&&absWeek(G)-G.valAbs>=3&&P.every(k=>bondTot(G.F[k])>=Math.max(75,(fl[k]??0)+10)&&!isAway(G,k));};
function haremForm(G){const P=partners(G);
  return [{n:"nar",bg:"food",t:"情人节过了好几周的一个晚上，你被叫到市场口的烤肉火锅店"},
    {n:"nar",t:`${P.map(k=>G.F[k].name).join(" ")} 坐在同一张桌子等着，中间放着一张纸`},
    ...P.map(k=>({n:k,f:"flustered",l:"casual",t:HAREM_YES[k]})),
    {choice:[{t:"我答应你们，会尽全力珍惜每一个人",then:[{n:"nar",t:"大家同时举起红色汽水碰杯，声音大到隔壁桌都回头看"}]},
      {t:"……大家，真的都可以吗",then:[{n:"nar",t:"大家一起点头，然后被自己的害羞逗笑了"}]}]},
    {fx:G2=>{const P2=partners(G2);hmSet(G2,P2);G2.pairSt=G2.pairSt||{};for(const x of P2)for(const y of P2)if(x<y)G2.pairSt[pairKey(x,y)]=3;}},
    {n:"nar",t:"全员保持恋人 ♥ · 情人节不会再有人生气 · 每个人爱心的最终剧情，会换成大家一起的可爱剧情"}];}
const HAREM_SCENES=[
 {wk:2,bg:"market",open:"第一次大家一起去夜市约会，先吃什么，谁都不肯让",close:"结果大家把每家店都逛了，你帮所有人提东西，胳膊都快断了",
  say:{kati:"是那家常去的海南鸡饭店！我从小吃到大的",mali:"先吃椰香饼啦～要用甜的开胃！",rin:"我照距离把店家排好了，可以用最少的步数吃到最多的东西",ploy:"我一杯泰式奶茶就够了……还有，让我走在你旁边",fah:"东北香肠！没人吃的话珐来吃！"}},
 {wk:5,bg:"camp",open:"休假的早上，大家穿着同款上衣来到拳馆，胸口写着“经理战队”",close:"路过的丹师傅看到衣服，叹了这辈子最长的一口气",
  say:{kati:"不是我想的哦！……不过颜色是我选的",mali:"是茉莉自己印的～经理那件写着“队长”哦",rin:"我照每个人的尺寸订的，你的尺寸是目测，准确度97%",ploy:"只有休假日能穿。被老板看到一定会挨骂",_ploy:"现在每天都能穿了，会骂人的老板已经不在了",fah:"穿起来超蠢的啦！……给我拍张照留着"}},
 {wk:9,bg:"night",open:"月光明亮的夜晚，大家爬上拳馆屋顶，一条毯子盖不住所有人",close:"一颗星星都没看到。可是那一晚，成了你记得最清楚的一晚",
  say:{kati:"再挤过来一点，我的脚跑出毯子外面了",mali:"茉莉觉得，这样比一个人看星星好太多了",rin:"那颗最亮的星是天狼星……为什么大家不看星星，都在看我？",ploy:"小时候，没有人会这样陪我坐着",fah:"下次谁再乱动掀掉毯子，珐就把她从屋顶踢下去！"}}];
const HAREM_VAL={kati:"今年的巧克力不歪了哦，我练习了一个星期",mali:"今年的爱心椰香饼，茉莉也做了大家的份～",
  rin:"今年每个人的巧克力我都秤过，重量相同，最公平",ploy:"今年我不再偷偷溜出来了，我跟老板说清楚了",_ploy:"今年哪里都不用偷偷去了，因为就在同一间拳馆",fah:"巧克力！今年可是好好买给你的哦！……这下满意了吧！？"};
const HAREM_END={kati:"明年也要像这样大家在一起哦",mali:"过年茉莉要带大家去妈妈家，妈妈一定吓一跳～",
  rin:"明年的行程表我做好了，每个人的约会天数都一样",ploy:"明年我也会在这里……跟大家一起",fah:"明年你要请大家吃香肠！不准只请珐一个！"};
const haremYearEnd=G=>[{n:"nar",bg:"camp",t:"除夕夜，大家在拳馆围成一圈吃烤肉火锅，你被不由分说地按坐在正中间"},...hmList(G).map(k=>({n:k,f:"flustered",l:"casual",t:HAREM_END[k]}))];
/* v1.90.13 (Man): harem scenes grow — everyone speaks twice, two pair exchanges (whichever pairs are in the harem), one choice, +2 bond;
   plus a yearly loop: sports day · Loy Krathong · New Year · Songkran, two versions each alternating by year. Lines are per character, so a new
   character only needs her own entries; a missing one is skipped in the scene (sceneNext). */
Object.assign(HAREM_SCENES[0],{"react": {"kati": "茉莉，这已经是你第三盘椰香饼了！……也给我一个好不好", "mali": "经理，东西重不重呀～？点心茉莉帮你拿，绝对不会偷吃哦", "rin": "照计划，47分钟可以攻下所有店家。前提是没有人在射击摊停下来", "ploy": "慢慢走就好，又不赶……能一起走，就够了", "fah": "是射击摊！珐去打最大的那只！……只是要送人，才不是送你！"}, "banter": [["kati", "rin", [["rin", "卡蒂，海南鸡饭店不在我排的路线里"], ["kati", "那请重新排。爷爷说过，这家店一定要第一个来"]]], ["mali", "fah", [["fah", "茉莉！那边的椰香饼，是珐先看上的耶！"], ["mali", "你是用眼睛预约的吗～？茉莉已经吃掉两个了"]]], ["ploy", "kati", [["ploy", "卡蒂，走累了吗？要不要我背你"], ["kati", "我可是拳手耶，珀洛伊姐！……不过要是姐姐非要背的话……"]]], ["rin", "fah", [["rin", "珐，那只玩偶的价钱，比你射击花掉的钱还便宜"], ["fah", "不是要买！是要打中！……再一枪就好！"]]], ["mali", "ploy", [["mali", "珀洛伊姐，那杯泰式奶茶是少糖的吗？给我喝一口～"], ["ploy", "尝一口可以……不过那根吸管不给你"]]]], "ask": {"q": "点心袋里只剩最后一个，大家同时看着你", "o": [{"t": "平均分给大家", "r": "一人只有一点点。大家都抱怨太少，可是没有人肯还回来"}, {"t": "一个人全吃掉", "r": "整个市场都安静了……然后你被大家挠痒，点心掉在地上"}]}});
Object.assign(HAREM_SCENES[1],{"react": {"kati": "经理穿起来，真的好像队长……我拍照留着哦", "mali": "我把照片传给妈妈，她一定会问，这是什么队呀～", "rin": "我计算过了，全队最害羞的人是经理你", "ploy": "穿着这个去市场，全县都会知道吧……算了，省得解释", "fah": "为什么只有珐的是粉红色！……谁选的颜色！……我可没说讨厌！"}, "banter": [["kati", "mali", [["mali", "卡蒂选红色，是因为像拳套吧～"], ["kati", "不是啦！……嗯，也有一点点"]]], ["rin", "ploy", [["ploy", "琳，这件肩膀好紧"], ["rin", "珀洛伊姐的肩宽比平均多8%，是我目测失误，抱歉"]]], ["fah", "kati", [["fah", "卡蒂！衣服跟我换！"], ["kati", "不行，你那件上面写着超大的“珐”耶"]]], ["mali", "rin", [["mali", "琳，可以帮我做家里弟妹的份吗～"], ["rin", "可以，我去把印刷费再杀10%"]]], ["ploy", "fah", [["fah", "珀洛伊姐穿起来最帅……我才没在夸你！"], ["ploy", "谢谢。珐也很适合"]]]], "ask": {"q": "丹师傅大声咳了一下：“那，我的呢？”", "o": [{"t": "也订丹师傅的份", "r": "丹师傅面无表情，可是隔天他一整天都穿着它来训练"}, {"t": "说这个队伍只限特别成员", "r": "大家爆笑。丹师傅命令所有人加跑十圈，连你也算"}]}});
Object.assign(HAREM_SCENES[2],{"react": {"kati": "爷爷说过，每颗星星都是守护着我们的人……今晚爷爷一定也在笑", "mali": "小时候，茉莉都在猜也家的屋顶看星星……没想到有一天会这么多人躺在一起", "rin": "我忘了带望远镜……不过今晚，我什么都不想测量", "ploy": "不冷吗？我多带了缠手带……虽然不是毯子，总比没有好吧", "fah": "流星！大家快许愿！……珐许了什么，不准问！"}, "banter": [["kati", "ploy", [["ploy", "卡蒂，我的肩膀空着哦"], ["kati", "……那，借我靠一下下"]]], ["rin", "mali", [["mali", "琳姐，那颗星星叫什么名字呀～"], ["rin", "那是飞机，茉莉"]]], ["fah", "kati", [["fah", "卡蒂，珐这边的毯子全被抢走了！"], ["kati", "不是我，是经理啦"]]], ["ploy", "rin", [["rin", "珀洛伊姐，你对流星许了什么愿？"], ["ploy", "希望明年也能这样坐着……这样的数据够了吗？"]]], ["mali", "fah", [["fah", "茉莉，你怎么睡在正中间！"], ["mali", "因为正中间最暖和嘛～"]]]], "ask": {"q": "又一颗流星划过天空，大家都转过来问你许了什么愿", "o": [{"t": "希望大家在拳台上都不受伤", "r": "大家都安静下来，各自握住你的手……可是你的手不够所有人握"}, {"t": "秘密", "r": "嘘声大到丹师傅开了灯，把所有人都赶去睡觉"}]}});
/* v1.91.11: a third variant per festival (HAREM_Y3), so team festivals rotate over three years */
const HAREM_YEAR=[{"k": "sports", "wk": 25, "bg": "sportsday", "v": [{"open": "县运动会之后，大家把经理拉进特别项目接力赛“经理战队”", "close": "丹师傅说第一次看到这么乱七八糟的接力，却一直在笑", "say": {"kati": "第一棒是我！经理，要从我手上接棒哦", "mali": "茉莉会喊得最大声～有喉咙哑掉的觉悟了", "rin": "我测过时间，经理比队上任何人都慢4.2秒", "ploy": "不用急，最后一棒的我会追回来", "fah": "要是输给黄金虎队，珐一整天都不跟你说话！"}, "react": {"kati": "棒子要好好交给我哦，别像去年那样掉了", "mali": "茉莉做了写着经理名字的发光牌～", "rin": "第二棒要是再快一点，胜率是61%", "ploy": "累了就抓住我的手，一起跑就好", "fah": "……赢了，就给你一个拥抱！只有一个！"}, "banter": [["kati", "fah", [["fah", "卡蒂，第一棒是珐吧！"], ["kati", "珐你每年都在鸣枪前就偷跑嘛"]]], ["mali", "ploy", [["mali", "珀洛伊姐，你太快了啦～茉莉追不上"], ["ploy", "那我在终点等你"]]], ["rin", "kati", [["rin", "卡蒂，你起跑比去年慢了0.3秒"], ["kati", "因为我在看经理！"]]], ["ploy", "fah", [["fah", "珀洛伊姐，最后一棒让珐来！"], ["ploy", "行，不过输了就珐请大家吃烤肉火锅"]]]], "ask": {"q": "终点就在眼前，黄金虎队紧追在后", "o": [{"t": "全力冲刺，跌跌撞撞扑进终点", "r": "以半个身位获胜。你仰面倒在跑道中央，大家冲过来叠在你身上，压得你喘不过气"}, {"t": "放慢脚步，和大家一起过终点", "r": "只差一点点输了。可是大家手牵手过终点的照片，成了拳馆墙上挂最久的一张"}]}}, {"open": "今年，经理战队在运动会后报名了特别拔河赛，对手只有丹师傅一个人", "close": "那一晚，大家在各个角落互相揉胳膊，没有一个人说累", "say": {"kati": "只有丹师傅一个人耶！……可是，怎么觉得会输", "mali": "大家要用力拉哦～茉莉在最后面拉", "rin": "丹师傅的体重是我们平均的2.1倍，建议在他吐气的瞬间一起拉", "ploy": "大家跟着我的节奏，一、二……", "fah": "丹师傅！珐可不会输！"}, "react": {"kati": "经理，只要拉就好，不准挠我痒！", "mali": "赢了的话，丹师傅要请大家吃椰香饼哦～", "rin": "拉力总和足够，缺的只有默契", "ploy": "别放手。先放手的人洗碗一星期", "fah": "你干吗站在珐后面！……算了，要站就站吧"}, "banter": [["kati", "mali", [["mali", "卡蒂，你踩到茉莉的绳子了～"], ["kati", "对不起！……这条绳子怎么这么短"]]], ["rin", "fah", [["rin", "珐，等我数了再拉"], ["fah", "珐已经在拉了！"]]], ["ploy", "kati", [["kati", "珀洛伊姐在前面，那我跟着姐姐拉"], ["ploy", "拉吧，力道我来扛"]]], ["mali", "rin", [["mali", "琳姐，你数得是不是有点慢呀～"], ["rin", "我是配合队伍的平均心跳在数"]]]], "ask": {"q": "丹师傅嘴角一笑，猛地拉了一把，全队都往前滑出去", "o": [{"t": "大喊“一、二，拉！”", "r": "所有人第一次默契一致。丹师傅一屁股坐倒，全场鼓掌"}, {"t": "放开绳子跑去扶丹师傅", "r": "你的队伍像山一样垮下来，丹师傅笑出了这一年里最大的声音"}]}}]}, {"k": "loy", "wk": 27, "bg": "loy_night", "v": [{"open": "水灯节的夜晚，大家一起只做了一个大水灯，没有人想分开做", "close": "大水灯漂到远得看不见，还是没有人想先回去", "say": {"kati": "香蕉叶是我折的，隔壁的奶奶在我小时候教过我", "mali": "茉莉插了好多茉莉花～整个码头都香香的", "rin": "这个水灯一定会浮，我在水盆里测试过三次了", "ploy": "我剪了一点头发放进去。在呵叻都这么做……祈求好运", "fah": "珐来点蜡烛！……打火机在哪！"}, "react": {"kati": "希望大家都不受伤，希望我们拳馆永远都像现在这样", "mali": "茉莉希望妈妈、奶奶，还有这里的每个人都健健康康～", "rin": "我的愿望是秘密，不过实现的概率非常高", "ploy": "我没有什么要求的了，想要的都在这里", "fah": "谁敢偷听珐的愿望，就把她踢进河里！"}, "banter": [["kati", "rin", [["rin", "卡蒂，香蕉叶叠三层，能多浮40%的时间"], ["kati", "奶奶只叠两层，也漂到了河口哦"]]], ["mali", "ploy", [["ploy", "茉莉，花太多了，水灯歪了"], ["mali", "那珀洛伊姐扶着另一边啦～"]]], ["fah", "mali", [["fah", "茉莉，打火机！"], ["mali", "不就在珐姐你手里吗～"]]], ["rin", "ploy", [["rin", "珀洛伊姐，把头发放进水灯，源自流走厄运的信仰"], ["ploy", "我知道。不过我放进去，是希望以前的苦也一起流走"]]]], "ask": {"q": "水灯漂向河中央，大家都转过来问你许了什么愿", "o": [{"t": "希望大家都能打到最后", "r": "大家默默点头，往你身边挤近了一点"}, {"t": "希望水灯离开码头之前别沉", "r": "大家笑到差点真的把水灯弄翻"}]}}, {"open": "今年大家各做一个水灯，约好在码头一起放", "close": "那一晚，河面上的水灯排成一列漂去，就像一家人一起走着", "say": {"kati": "我的水灯是拳套形状……不是故意的，折着折着就变这样了", "mali": "茉莉的是用面包做的，鱼也能吃哦～", "rin": "我的有两根蜡烛，一根是熄灭时的备用", "ploy": "我的很朴素，可是漂得最直。你看", "fah": "珐的最大！……可是怎么沉了一半"}, "react": {"kati": "经理，你的水灯……怎么是便当盒？", "mali": "鱼在啄茉莉的水灯～好可爱", "rin": "水灯都往同一个方向漂，是水流的关系……也许是因为想在一起", "ploy": "要是有卡在岸边的，我下去推一把", "fah": "不准看珐的水灯！给我看星星！"}, "banter": [["kati", "fah", [["fah", "卡蒂的水灯追过珐的了！"], ["kati", "水灯又不是在比赛，珐"]]], ["mali", "rin", [["rin", "茉莉，面包十分钟就会吸水泡烂"], ["mali", "鱼五分钟就吃完啦～"]]], ["ploy", "kati", [["kati", "珀洛伊姐，帮我把水灯推出去一点"], ["ploy", "走了，漂远了"]]], ["fah", "ploy", [["fah", "珀洛伊姐，快救珐的水灯！"], ["ploy", "不用救，让它漂到能漂的地方吧"]]]], "ask": {"q": "水灯全聚到河中央，你的也刚好漂到正中间", "o": [{"t": "指给大家看", "r": "大家同时安静下来，有人轻轻吸了吸鼻子。是谁，没有人问"}, {"t": "开玩笑说是故意放到正中间的", "r": "大家嘘声四起，说你从水灯到心都狡猾"}]}}]}, {"k": "newyear", "wk": 33, "bg": "newyear", "v": [{"open": "跨年夜，大家爬上拳馆屋顶，一起等倒数", "close": "最后一发烟火熄灭很久了，还是没有人想从屋顶下来", "say": {"kati": "去年只有我跟爷爷两个人倒数，今年人多到屋顶都要塌了", "mali": "茉莉准备了新年椰香饼～也有玉米口味哦", "rin": "还有3分12秒，时钟我已经跟海军水文厅的报时对过了", "ploy": "冷的话就靠过来，不用客气", "fah": "新年祝福珐要抢第一个！谁都不让！"}, "react": {"kati": "明年我会赢更多，让经理为我骄傲", "mali": "新年茉莉要给大家寄卡片，是手工做的哦～", "rin": "明年的计划我已经做好了，每个月至少有一天全员同时休假", "ploy": "明年怎样都好，只要能像今晚这样，就好", "fah": "……明年也要在一起哦。不是拜托你！只是说说！"}, "banter": [["kati", "mali", [["mali", "卡蒂，今年最后一个椰香饼给你～"], ["kati", "那明年的第一个给茉莉"]]], ["rin", "fah", [["rin", "珐，你的祝福早了两秒"], ["fah", "不管！珐第一！"]]], ["ploy", "mali", [["ploy", "茉莉，椰香饼会不会太甜了？"], ["mali", "新年就是要甜呀～希望一整年的日子都甜甜的"]]], ["kati", "rin", [["kati", "琳姐，明年我的训练计划也拜托你了"], ["rin", "已经做好了，放在“卡蒂·明年”的资料夹里"]]]], "ask": {"q": "新年的第一发烟火在空中绽开，大家都看着你", "o": [{"t": "谢谢你们陪了我一整年", "r": "没有人说话，只有烟火的声音，和搭在你肩上的好几只手"}, {"t": "开玩笑说忘了买新年礼物", "r": "大家齐心推你，差点把你推下屋顶，然后各自拿出准备好的礼物"}]}}, {"open": "今年新年，大家约好天亮前一起去寺里布施，再回拳馆喝粥", "close": "一大锅粥八点前就见底了，新的一年，从饱肚和笑声开始", "say": {"kati": "我带你们去爷爷喜欢的寺庙。布施之后，一整年心里都会满满的", "mali": "茉莉早上四点就起来，准备了大家布施用的饭～", "rin": "好困……不过数据显示，元旦布施的人幸福度高出12%", "ploy": "我习惯了。在呵叻，每年元旦爸爸都四点叫我起床", "fah": "珐还没醒……珐是边睡边走的，别跟我说话"}, "react": {"kati": "希望今年谁都不受伤……我每年都许这个愿", "mali": "这锅粥茉莉放了好多姜，肚子会暖一整天哦～", "rin": "龙婆的话我全都记下来了，给忘记的人看", "ploy": "大家能这样聚在一起，就什么都不用求了", "fah": "……醒了。粥两碗，不要姜！"}, "banter": [["mali", "fah", [["fah", "茉莉，珐碗里有姜！"], ["mali", "只有一点点啦～闭着眼睛吃就不知道"]]], ["kati", "ploy", [["kati", "珀洛伊姐布施的样子好美"], ["ploy", "爸爸教过我，布施要像出拳一样用心"]]], ["rin", "kati", [["rin", "卡蒂，布施超出预算30铢"], ["kati", "功德哪有超出预算的啦，琳姐"]]], ["ploy", "fah", [["ploy", "珐，醒醒，已经有三位僧人走过去了"], ["fah", "珐每一位都有好好合十！……在心里！"]]]], "ask": {"q": "龙婆祝福完，笑眯眯地问，这些孩子是你的什么人", "o": [{"t": "回答“是家人”", "r": "龙婆慢慢点头，比平常多念了两段祝福"}, {"t": "回答“都是我们拳馆的选手”", "r": "龙婆笑了，你被每个人各掐了一下，一直痛到泼水节"}]}}]}, {"k": "songkran", "wk": 48, "bg": "songkran", "v": [{"open": "今年泼水节，大家约好集中火力，只泼经理一个人", "close": "全馆都是水。丹师傅抱怨擦地要花三天，却偷偷自己留了照片", "say": {"kati": "先跟你说声对不起哦，经理！……珐，快加水！", "mali": "茉莉在桶里放了冰～保证凉快", "rin": "泼水角度我已经算好了，经理逃不掉的", "ploy": "先洒水致敬，再泼你……照规矩来", "fah": "市场最大的水枪！珐就是为了今天买的！"}, "react": {"kati": "经理全身都湿透了，对不起……可是超级好玩", "mali": "茉莉还带了粉来抹，经理的脸白得像鬼一样～", "rin": "攻击成功率100%，这份数据明年会用上", "ploy": "湿了先擦头发，会感冒的……对了，明年由我先泼", "fah": "谁最没湿！……没有吧！很好！"}, "banter": [["kati", "fah", [["kati", "珐！你泼错人了，那是我！"], ["fah", "谁叫你站在经理前面！"]]], ["rin", "mali", [["mali", "琳姐，小心手机哦～"], ["rin", "我套了三层防水袋……最外面那层漏了"]]], ["ploy", "kati", [["ploy", "卡蒂，低头，我洒水祝福你"], ["kati", "谢谢珀洛伊姐……这水怎么这么冰"]]], ["fah", "rin", [["rin", "珐，你的水枪水压超过安全标准"], ["fah", "越强越好啦！"]]]], "ask": {"q": "你被逼到沙袋后面，大家提着水桶围了上来", "o": [{"t": "干脆投降", "r": "大家一起把水泼过来，然后湿淋淋地抱住了你"}, {"t": "抓起水管反击", "r": "泼水战变成全员对你的总攻击，最后丹师傅只好把拳馆的总水阀关掉"}]}}, {"open": "今年泼水节，玩水之前，大家先在拳馆门口给丹师傅洒水致敬", "close": "今年没有人能回老家，可是大家都说，这里也是家", "say": {"kati": "我准备了洒在丹师傅手上的香水，就像以前为爷爷做的那样", "mali": "茉莉也带了花环～花了一整晚自己编的哦", "rin": "顺序我排好了，按年龄洒水", "ploy": "给丹师傅行完礼，也可以给经理洒水吗？", "fah": "丹师傅也在笑！珐看到了！"}, "react": {"kati": "丹师傅祝福我，今年能打得更好……我会记住的", "mali": "丹师傅，你在哭吗～……不是吗，是香水进了眼睛才红的？", "rin": "丹师傅十分钟里笑了4次，今年的最高纪录", "ploy": "像这样给师傅洒水，就好像回到了家", "fah": "洒水礼结束！来吧，泼水时间！"}, "banter": [["kati", "mali", [["mali", "卡蒂，那个香水好香，我也可以抹吗～"], ["kati", "请用，还剩很多"]]], ["rin", "ploy", [["rin", "珀洛伊姐，你的顺序在我后面"], ["ploy", "我年纪比你大哦，琳"], ["rin", "……我修正顺序"]]], ["fah", "kati", [["fah", "卡蒂，你在哭！"], ["kati", "是香水进眼睛了啦！"]]], ["mali", "fah", [["fah", "茉莉，没有珐的花环吗！"], ["mali", "有啦～最漂亮的那个，一开始就留给珐姐了"]]]], "ask": {"q": "丹师傅祝福完，看了看你和大家，把盛水的钵递给你", "o": [{"t": "恭敬地把水洒在丹师傅手上", "r": "丹师傅轻轻拍了拍你的肩：“这些孩子就好好拜托你了。”大家都装作没听见，可是每个人脸都红了"}, {"t": "把整钵水泼向丹师傅", "r": "安静了三秒，然后丹师傅拿起了水管，拳馆史上最大的泼水战就此开打"}]}}]}];
function hmSteps(G,S,rot){const P=hmList(G).filter(k=>!isAway(G,k));const out=[{n:"nar",t:S.open}];
  for(const k of P)out.push({n:k,f:"happy",l:"casual",t:vx(G,k,S.say)});
  const B=(S.banter||[]).filter(b=>P.includes(b[0])&&P.includes(b[1]));const o=B.length?(rot??(G.season||1))%B.length:0;
  for(const b of B.slice(o).concat(B.slice(0,o)).slice(0,2))b[2].forEach(([n,t],i)=>out.push({n,f:i%2?"happy":"pout",l:"casual",t,with:n===b[0]?b[1]:b[0]}));
  if(S.react)for(const k of P)out.push({n:k,f:"flustered",l:"casual",t:vx(G,k,S.react)});
  if(S.ask)out.push({n:"nar",t:S.ask.q,choice:S.ask.o.map(x=>({t:x.t,then:[{n:"nar",t:x.r}]}))});
  out.push({n:"nar",t:S.close});
  if(S.react)out.push({fx:G2=>hmList(G2).forEach(k=>add(G2,k,"bond",2))},{n:"nar",t:"和所有人的亲密度 +2"});
  return out;}
EVENTS.push(
 {id:"lv_val",annual:true,look:"casual",bg:"camp",pri:95,when:G=>G.week>=38&&G.week<=39&&(hmList(G).length?1:0)+hmOut(G).length>=2,steps:[{inject:G=>valSteps(G)}]},
 {id:"lv_valh",annual:true,look:"casual",bg:"camp",pri:95,when:G=>G.week>=38&&G.week<=39&&hmList(G).length>=2&&!hmOut(G).length,steps:[{inject:G=>[
   {n:"nar",t:"今年情人节，大家一起来到你面前，没有人在生谁的气"},...hmList(G).map(k=>({n:k,f:"happy",l:"casual",t:vx(G,k,HAREM_VAL)})),
   {fx:G2=>hmList(G2).forEach(k=>add(G2,k,"bond",3))},{n:"nar",t:"和所有人的亲密度 +3"}]}]},
 {id:"lv_back",look:"casual",bg:"camp",pri:80,when:G=>LOVE_IDS.some(k=>backDue(G,k)),steps:[{inject:G=>{const id=LOVE_IDS.find(k=>backDue(G,k));if(!id)return [];const f=G.F[id];f.awayBack=true;
   return [...((f.awayWhy==="break"?BREAK_BACK:RUN_BACK)[id]||[]).map(x=>({l:"casual",...x})),{fx:G2=>{delete G2.seen.lv_back;}}];}}]},
 ...HAREM_SCENES.map((S,i)=>({id:"lv_hm"+(i+1),look:"casual",bg:S.bg,when:G=>!!G.harem&&G.haremAbs!=null&&absWeek(G)-G.haremAbs>=S.wk&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k)),
   steps:[{inject:G=>hmSteps(G,S)}]})),
 ...HAREM_YEAR.map(Y=>({id:"lv_hy_"+Y.k,annual:true,look:"casual",bg:Y.bg,pri:30,when:G=>!!G.harem&&G.haremAbs!=null&&absWeek(G)-G.haremAbs>=3&&G.week>=Y.wk&&G.week<=Y.wk+2&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k)),
   steps:[{inject:G=>{const y=G.haremAbs!=null?Math.floor((absWeek(G)-G.haremAbs)/52):0;return [...(y>0?[{n:"nar",t:MEM_LINE.team.replace("{n}",y)}]:[]),...hmSteps(G,Y.v[(G.season||1)%Y.v.length])];}}]})));
// --- v1.89.11: every pair has its own quarrel — in the Valentine ring and in the spats while you see more than one ---
const pairKey=(a,b)=>[a,b].sort((x,y)=>LOVE_IDS.indexOf(x)-LOVE_IDS.indexOf(y)).join("_");
const PAIR={
 kati_mali:{ring:{kati:"茉莉，芒果糯米饭可以让给你，这个可不让！",mali:"不用卡蒂姐让！茉莉会靠自己赢！"},
  spat:[["mali","pout","卡蒂姐，你已经连续三天吃饭都坐经理旁边了，今天轮到茉莉！"],["kati","angry","因为我先来的呀！我比你早就在这间拳馆了！"],["mali","angry","先来也不代表能预约一辈子哦！"]]},
 kati_rin:{ring:{kati:"琳姐就算什么都算得出来，也算不出经理的心！",rin:"算得出来，结果是对你不利"},
  spat:[["rin","pout","卡蒂，昨天经理跟你说了40分钟，跟我说了20分钟。有记录"],["kati","angry","干吗要记录啊！要跟谁告状！"],["rin","pout","不告状，只是数据不均衡。而我讨厌不均衡的数据"]]},
 kati_ploy:{ring:{kati:"珀洛伊姐一直教我，今天让你看看我毕业的样子！",ploy:"还早十年呢，卡蒂"},
  spat:[["ploy","happy","卡蒂，星期六借一下经理，去县体育馆看比赛"],["kati","angry","经理又不是出借品，珀洛伊姐！而且星期六跟我有约了！"],["ploy","flustered","那三个人一起去……开玩笑的，我一个人去也行"]]},
 kati_fah:{ring:{kati:"珐！这座拳台不是游乐场！",fah:"才不是来玩的！是来还手的！"},
  spat:[["fah","pout","卡蒂！昨天是谁把奶奶的香肠给了经理！"],["kati","pout","我给的是爷爷店里的绿豆饼，你的香肠我碰都没碰！"],["fah","angry","……也就是说，你也送那家伙东西了！不可原谅！"]]},
 mali_rin:{ring:{mali:"琳姐！琳姐的约会表上没有茉莉的名字耶！",rin:"那张表是在查明你是对手之前做的"},
  spat:[["mali","pout","琳，你偷偷改表，让自己每个星期天都有份对吧！"],["rin","flustered","……星期天是全员最有空的一天，这是根据数据的判断"],["mali","angry","什么数据啊！是琳自己想去的数据吧！"]]},
 mali_ploy:{ring:{mali:"珀洛伊姐什么都会，可是只有这个茉莉不让！",ploy:"不用让，我也没拜托你"},
  spat:[["mali","sad","珀洛伊姐又漂亮又强，连经理都要带走吗……"],["ploy","sad","……茉莉，在这件事上，我并不想赢你"],["mali","pout","可是你也没打算输对吧！"]]},
 mali_fah:{ring:{mali:"珐姐！那晚的卡拉OK，经理是跟茉莉合唱的哦！",fah:"那又怎样！那家伙可是坐过珐的摩托车后座三次！"},
  spat:[["fah","angry","茉莉！一天传十个爱心贴图给经理，你是笨蛋吗！"],["mali","happy","珐姐你也一天传二十个猫咪贴图嘛～"],["fah","flustered","那、那是猫啊！不一样！"]]},
 rin_ploy:{ring:{rin:"我分析了前辈三年的比赛，今天终于能用上了",ploy:"台边的三年，跟台上的三分钟可不一样"},
  spat:[["rin","pout","珀洛伊姐，根据统计，经理看你的讯息时笑的次数，是我的1.4倍"],["ploy","happy","你连人家看讯息都在数？有点可怕"],["rin","angry","……不是数，只是观察到。还有，请让我换个话题"]]},
 rin_fah:{ring:{rin:"你打拳毫无计划，第一步我就全看穿了",fah:"才不需要计划！心往哪里去，珐的拳头就往哪里飞！"},
  spat:[["fah","angry","琳！文件里写着“珐：高风险”是什么意思！"],["rin","happy","就是你风险很高的意思。在拳台上是，在经理心里也是"],["fah","flustered","……啥、啥！？后半句到底是夸珐还是损珐啊！"]]},
 ploy_fah:{ring:{ploy:"对练了这么多年，珐还没赢过我一次吧",fah:"就是今天！珐要赢前辈，在拳台上赢，这件事也要赢！"},
  spat:[["fah","pout","珀洛伊姐！昨天你跟经理坐在河边对吧！那是珐的位子！"],["ploy","happy","屏河的河岸有好几公里，全都是珐预约的？"],["fah","angry","对！全部！谁都不准坐！"]]}};
const pairOf=(a,b)=>PAIR[pairKey(a,b)];
const PAIR_TALK={"kati_mali":[{"open":"为了抢经理旁边的位子吵完架后，卡蒂和茉莉被丹师傅罚两个人一起打扫拳台，你刚好从那里经过","lines":[{"n":"kati","f":"pout","l":"casual","t":"茉莉，那边你都擦三遍了，这边还没擦耶"},{"n":"mali","f":"pout","l":"casual","t":"因为卡蒂姐挡在那里呀！叫我怎么擦嘛"},{"n":"kati","f":"angry","l":"casual","t":"经理，你跟茉莉说，地板要从里面往外面擦"}],"q":"两个人同时看着你，等你怎么说","good":{"t":"拿拖把来，三个人一起擦","then":[{"n":"nar","t":"拳台十分钟就亮晶晶了。趁你转身，茉莉偷偷对卡蒂笑了一下"},{"n":"mali","f":"happy","l":"casual","t":"卡蒂姐，你真的擦得比茉莉快呢"}]},"bad":{"t":"说先擦完的人可以坐你旁边","then":[{"n":"nar","t":"两个人抢着擦，水花溅得你全身湿透，而且还在争是谁先擦完的"}]},"close":"丹师傅过来一看，命令再擦一遍，因为拳台上留下了三组脚印"},{"open":"深夜。赢了比赛之后，茉莉躲在厕所后面压低声音哭，卡蒂比你先找到她","lines":[{"n":"kati","f":"surprised","l":"casual","t":"茉莉……明明赢了，怎么在哭"},{"n":"mali","f":"sad","l":"casual","t":"爸爸一次都没看过茉莉赢。每次赢了，茉莉还是会在观众席找爸爸"},{"n":"kati","f":"sad","l":"casual","t":"……我每次上拳台也会找爷爷，明明知道他已经不在了。我还以为只有我会这样"}],"q":"你站在走廊上，两个人还没发现你","good":{"t":"悄悄退回去，让她们两个人聊","then":[{"n":"nar","t":"那一晚，卡蒂和茉莉聊到半夜两点。聊爸爸，聊爷爷，聊那些没跟你说过的事"}]},"bad":{"t":"马上走过去安慰茉莉","then":[{"n":"mali","f":"flustered","l":"casual","t":"经理……！我没哭！只是烟熏到眼睛了！"},{"n":"nar","t":"卡蒂站起来，默默回了房间"}]}},{"open":"星期天早上，卡蒂和茉莉在老位子的餐桌等你，中间摆着一盘芒果糯米饭和三支汤匙","lines":[{"n":"kati","f":"flustered","l":"casual","t":"我跟茉莉谈过了，关于经理旁边的位子"},{"n":"mali","f":"happy","l":"casual","t":"我们决定一左一右各坐一个～左边是卡蒂姐，右边是茉莉，不再抢了"},{"n":"kati","f":"pout","l":"casual","t":"不过有条件。不准私下只跟其中一个人偷偷坐，永远是三个人一起"}],"q":"两个人各递出一支汤匙，等着你","good":{"t":"接过两支汤匙，坐到中间","then":[{"n":"mali","f":"happy","l":"casual","t":"就这么定了。这个队伍不准解散！"},{"n":"kati","f":"happy","l":"casual","t":"爷爷，我又多了一个妹妹"}]},"bad":{"t":"问她们真的可以吗，不会再吃醋了吗","then":[{"n":"kati","f":"pout","l":"casual","t":"被你这样一问，突然没自信了"},{"n":"mali","f":"sad","l":"casual","t":"茉莉觉得，我们可能要改天再谈一次"}]},"bold":{"t":"用两支汤匙同时吃下第一口芒果糯米饭","win":[{"n":"mali","f":"happy","l":"casual","t":"你怎么做到的！嘴巴有那么大吗！"},{"n":"kati","f":"happy","l":"casual","t":"爷爷，就是这个人。我没有选错"}],"lose":[{"n":"nar","t":"两支汤匙都掉了糯米饭，芒果在你衣服上划出一道痕"},{"n":"kati","f":"pout","l":"casual","t":"等经理学会好好吃饭，我们再谈吧"}]}}],"kati_rin":[{"open":"时间图表事件两天后，卡蒂拿着一张蜡笔画走进分析室，纸上写着“琳跟经理谈工作的时间（其实根本不是谈工作）”","lines":[{"n":"kati","f":"pout","l":"casual","t":"我也会做图表好吗！这根最高，昨天琳姐讲“刺拳的统计”讲了40分钟！"},{"n":"rin","f":"pout","l":"casual","t":"这张图没有纵轴，也没有单位，而且第三根是爱心形状"},{"n":"kati","f":"angry","l":"casual","t":"因为那就是爱心啊！"}],"q":"两个人各把图表递给你，等你判断哪张才对","good":{"t":"说两张图都忘了三个人在一起的时间","then":[{"n":"rin","f":"surprised","l":"casual","t":"……遗漏的变数。那段时间我完全没有算进去"},{"n":"kati","f":"happy","l":"casual","t":"那段时间明明最多！那根柱子应该高到穿出纸外才对！"}]},"bad":{"t":"指着琳的图说比较准确","then":[{"n":"kati","f":"pout","l":"casual","t":"……好啦，我的图是幼儿园小朋友画的"},{"n":"nar","t":"卡蒂把纸揉成一团走了出去，琳什么都没说，目送她的背影"}]},"bold":{"t":"把两张都撕掉，说以后什么都不用数了","win":[{"n":"rin","f":"surprised","l":"casual","t":"……你刚刚撕掉了我三个月的数据"},{"n":"kati","f":"happy","l":"casual","t":"啊哈哈哈哈！琳姐现在的表情！"},{"n":"rin","f":"happy","l":"casual","t":"……真奇怪，我一点都不生气，反而觉得轻松了"}],"lose":[{"n":"rin","f":"angry","l":"casual","t":"那是我三个月的数据，没有备份"},{"n":"kati","f":"pout","l":"casual","t":"……我那张也画了两个晚上耶"}]}},{"open":"琳拿来比赛影片的文件，在拳馆放到卡蒂面前，文件名是“卡蒂·弱点”","lines":[{"n":"kati","f":"angry","l":"casual","t":"你要让我当众出丑吗！"},{"n":"rin","f":"sad","l":"casual","t":"不是。这份文件是我们吵架的时候做的，本来是为了赢你"},{"n":"rin","f":"flustered","l":"casual","t":"可是看着看着，我找到了每个弱点的改法……拿去用吧，你能打得更好"}],"q":"卡蒂久久看着手里的文件，然后抬头看你","good":{"t":"告诉卡蒂，琳是在用琳的方式和好","then":[{"n":"kati","f":"happy","l":"casual","t":"琳姐的方式真是全世界最怪的。谢谢你，琳姐"},{"n":"rin","f":"flustered","l":"casual","t":"不用谢，你赢了就够了"}]},"bad":{"t":"说这份文件应该自己先看","then":[{"n":"rin","f":"pout","l":"casual","t":"……这是为卡蒂做的，不是为经理"},{"n":"nar","t":"卡蒂收下文件，却没再对琳说什么"}]}},{"open":"琳把印好的行程表交给你，上面写着“三人行程表·第7版”，卡蒂抱着胳膊站在旁边","lines":[{"n":"rin","f":"happy","l":"casual","t":"是跟卡蒂一起做的。星期一到三，三个人训练，星期四是卡蒂的日子，星期五是我的日子"},{"n":"kati","f":"pout","l":"casual","t":"周末我请琳姐空着，不排行程……为了这个，琳姐跟我争了两个小时"},{"n":"rin","f":"flustered","l":"casual","t":"然后我让步了。这是我第一次同意在行程表上留空白"}],"q":"两个人等着你在行程表最后签名","good":{"t":"签名，并写上“空着的日子，三个人一起出门”","then":[{"n":"kati","f":"happy","l":"casual","t":"这样写的话，琳姐就真的能接受了吧"},{"n":"rin","f":"happy","l":"casual","t":"接受。这张行程表，是我至今做过最完美的一张"}]},"bad":{"t":"请她们改成星期四和星期五可以看你心情对调","then":[{"n":"rin","f":"pout","l":"casual","t":"……那行程表就完全失去意义了"},{"n":"kati","f":"pout","l":"casual","t":"琳姐，这个先放着吧"}]}}],"kati_ploy":[{"open":"吵完架后，珀洛伊找卡蒂对练三回合，不戴拳套，不来真的，只练招式","lines":[{"n":"ploy","f":"happy","l":"casual","t":"第1回合结束。卡蒂还是跟十五岁那时一样，左边防守空着呢"},{"n":"kati","f":"angry","l":"casual","t":"珀洛伊姐，你还记得我十五岁的时候！"},{"n":"ploy","f":"happy","l":"casual","t":"记得。程逸的庙会，唯一一个输给我却没有哭的女孩"}],"q":"两个人在回合中途停手，转头看向正在计时的你","good":{"t":"叫她们别管自己，再打两回合","then":[{"n":"nar","t":"剩下的两回合，两个人什么都没说，却一直对着彼此笑"},{"n":"kati","f":"happy","l":"casual","t":"珀洛伊姐，还是跟以前一样强"}]},"bad":{"t":"说这一回合是卡蒂赢","then":[{"n":"ploy","f":"pout","l":"casual","t":"……你偏心得真明显"},{"n":"nar","t":"珀洛伊解下缠手带，回合还没结束就离开了拳馆"}]}},{"open":"黄昏时，珀洛伊坐在拳台上读一封发黄的旧信，卡蒂走了过来","lines":[{"n":"kati","f":"surprised","l":"casual","t":"那是爷爷的字吧！"},{"n":"ploy","f":"sad","l":"casual","t":"猜爷爷邀我来过这间拳馆，可是黄金虎给我奖学金，我家需要钱……我一直很羡慕你，能让爷爷带大"},{"n":"kati","f":"sad","l":"casual","t":"……我还以为珀洛伊姐不会羡慕任何人"}],"q":"两个人安静下来，转头看向站在拳台边的你","good":{"t":"爬上拳台坐到两人旁边，一起读信","then":[{"n":"kati","f":"happy","l":"casual","t":"爷爷写着，不用一个人打……珀洛伊姐现在也不是一个人了哦"},{"n":"ploy","f":"flustered","l":"casual","t":"……卡蒂，你说的话跟你爷爷一样"}]},"bad":{"t":"对珀洛伊说，要是那时候就来就好了","then":[{"n":"ploy","f":"sad","l":"casual","t":"……我知道，不用你说"},{"n":"nar","t":"珀洛伊把信折好收起来，走下了拳台"}]},"bold":{"t":"告诉珀洛伊，比起十一年前，爷爷一定更希望你今天来，因为今天有卡蒂在","win":[{"n":"ploy","f":"sad","l":"casual","t":"……我从来没这样想过"},{"n":"kati","f":"happy","l":"casual","t":"爷爷喜欢人在准备好的时候相遇，他常常这样跟我说"}],"lose":[{"n":"ploy","f":"sad","l":"casual","t":"……别替他说话。你又不认识那时候的他"},{"n":"nar","t":"卡蒂沉默下来，珀洛伊把信折好收了起来"}]}},{"open":"天亮前，小小的拜师日。爷爷的祭坛前，卡蒂和珀洛伊并排跪着，摆着两个花环","lines":[{"n":"kati","f":"flustered","l":"casual","t":"我请珀洛伊姐一起来拜爷爷。因为爷爷从很久以前就希望姐姐在这里"},{"n":"ploy","f":"happy","l":"casual","t":"我告诉爷爷，我来了。我说，不会从他养大的孩子手里抢走任何东西……只是，请让我站在经理的另一边。如果卡蒂愿意的话"},{"n":"kati","f":"happy","l":"casual","t":"我在左边，珀洛伊姐在右边，这样爷爷也能看清楚两个人"}],"q":"两个人在爷爷的照片前等着你的回答","good":{"t":"向爷爷合十，发誓会好好珍惜两个人","then":[{"n":"ploy","f":"happy","l":"casual","t":"爷爷听到了哦……不能违背约定"},{"n":"kati","f":"happy","l":"casual","t":"爷爷一定在笑，因为爷爷的拳馆又多了一个伙伴"}]},"bad":{"t":"说想再考虑一下","then":[{"n":"kati","f":"sad","l":"casual","t":"……在爷爷面前耶"},{"n":"ploy","f":"sad","l":"casual","t":"好，我能等。都等了十一年了"}]}}],"kati_fah":[{"open":"庙会的早上，卡蒂骑着爷爷的旧自行车到拳馆门口接你。就在这时，珐骑着奶奶的摩托车停在旁边","lines":[{"n":"fah","f":"happy","l":"casual","t":"坐珐的摩托车！早到十分钟，可以赶在名店的香肠卖光前吃到！"},{"n":"kati","f":"angry","l":"casual","t":"爷爷的自行车比较安全！而且庙会又不是先到先赢，珐！"},{"n":"fah","f":"angry","l":"casual","t":"昨天香肠的事还没完呢，卡蒂！今天珐一定要赢一样！"}],"q":"两个人同时拍了拍自己的后座","good":{"t":"让卡蒂坐珐的摩托车，自己骑自行车跟着","then":[{"n":"nar","t":"一路上，卡蒂紧抱着珐的腰，每个转弯都尖叫，珐笑到得停在路边"},{"n":"kati","f":"flustered","l":"casual","t":"……珐，你骑得真好。不过我尖叫的事，不准跟爷爷说"}]},"bad":{"t":"因为快，所以选摩托车","then":[{"n":"fah","f":"happy","l":"casual","t":"哈！赢了！"},{"n":"nar","t":"卡蒂一个人骑自行车去庙会，一整晚都不肯跟你逛同一个摊子"}]},"bold":{"t":"让自行车和摩托车比赛，先到庙会的人先选吃的，你自告奋勇当裁判","win":[{"n":"nar","t":"珐在三岔路口被红灯拦住，卡蒂钻进跟爷爷跑过的田间近路，终点只差一个车身"},{"n":"fah","f":"happy","l":"casual","t":"田间近路！？好狡猾！……不过好帅"},{"n":"kati","f":"happy","l":"casual","t":"是爷爷的路，下次也教珐走"}],"lose":[{"n":"nar","t":"珐大获全胜。卡蒂到的时候香肠刚好卖光，两个人一点都不开心"},{"n":"fah","f":"sad","l":"casual","t":"明明赢了，怎么一点都不好玩"}]}},{"open":"倾盆大雨，雷响了一整晚。卡蒂经过珐的房间，听见了啜泣声","lines":[{"n":"kati","f":"sad","l":"casual","t":"珐……你怕打雷？"},{"n":"fah","f":"angry","l":"casual","t":"不怕！……怕啦。小时候，妈妈就是在这种暴风雨的晚上走的。爸爸抱了珐一整晚"},{"n":"kati","f":"sad","l":"casual","t":"……我八岁的时候，爷爷收养了我。我有爷爷，你有外婆，我们是一样长大的"}],"q":"你拿着手电筒站在门口，两个人发现了你","good":{"t":"坐在地板上，听她们说爷爷奶奶的故事，直到暴风雨过去","then":[{"n":"fah","f":"flustered","l":"casual","t":"……你坐着就好。可是不准走"},{"n":"kati","f":"happy","l":"casual","t":"珐，我爷爷跟你奶奶要是能见面，一定聊得来"}]},"bad":{"t":"说不用怕，打雷不会怎样","then":[{"n":"fah","f":"angry","l":"casual","t":"我知道啦！不用你教！"},{"n":"nar","t":"珐用毯子蒙住头，一整晚谁都不理"}]}},{"open":"佛日早上，珐带卡蒂和你去郊外的奶奶家吃饭。卡蒂提着绿豆饼，珐拿着用香蕉叶包的香肠","lines":[{"n":"fah","f":"flustered","l":"casual","t":"奶奶，这是卡蒂，珐的对手……不过今天不是来比赛的，是来一起陪奶奶吃饭的"},{"n":"kati","f":"happy","l":"casual","t":"奶奶你好，我是卡蒂。珐我会照顾的，就算她很顽固也一样"},{"n":"fah","f":"flustered","l":"casual","t":"……珐才不顽固！还有……奶奶，珐没有赢卡蒂，可是也没有输。我们两个一起站在这个人旁边，奶奶要当证人哦"}],"q":"奶奶笑眯眯地看着你，两个人也跟着转过头来，等你给奶奶合十","good":{"t":"向奶奶合十，在奶奶面前发誓会珍惜两个人","then":[{"n":"npc","who":"珐的奶奶","t":"奶奶记住了，敢违约就拿杵打你"},{"n":"fah","f":"flustered","l":"casual","t":"……你是在奶奶面前说的哦，不能违约。奶奶比珐还可怕"},{"n":"kati","f":"happy","l":"casual","t":"我们两个，都是爷爷奶奶带大的孩子呢，珐"}]},"bad":{"t":"打趣说，两个对手居然一起来看奶奶","then":[{"n":"fah","f":"angry","l":"casual","t":"不准在奶奶面前取笑！……不跟你说话了！"},{"n":"kati","f":"pout","l":"casual","t":"我觉得，今天经理说话的地点和时机都不对"}]}}],"mali_rin":[{"open":"星期一早上，琳打开自己的在线日历，整年的星期天，五十二格全被贴上了粉红色的“茉莉”贴图","lines":[{"n":"rin","f":"surprised","l":"casual","t":"你是怎么进到我的文件里的"},{"n":"mali","f":"happy","l":"casual","t":"密码是经理的生日嘛～很好猜呀"},{"n":"rin","f":"flustered","l":"casual","t":"……那是私事！密码也是，还有……选它的理由也是"}],"q":"两个人看着你，一个笑容满面，另一个连耳朵都通红","good":{"t":"提议三个人共用同一个日历，一人一个颜色","then":[{"n":"rin","f":"flustered","l":"casual","t":"……一份文件，三种颜色，编辑权限平等。这样可以"},{"n":"mali","f":"happy","l":"casual","t":"太好了，茉莉要粉红色！还有新密码要用茉莉的生日！"}]},"bad":{"t":"叫琳把密码改掉","then":[{"n":"mali","f":"pout","l":"casual","t":"……茉莉只是希望日历上有我的名字而已"},{"n":"nar","t":"琳慢慢地把五十二个贴图一个一个删掉，一次都没有看茉莉"}]}},{"open":"茉莉在厨房里敲着计算器，表情凝重，旁边堆着奶奶医药费的收据，琳刚好经过","lines":[{"n":"rin","f":"surprised","l":"casual","t":"茉莉，加法有三行算错了"},{"n":"mali","f":"sad","l":"casual","t":"……茉莉不会算数。可是每个月都要寄钱回家。我不想让任何人知道不够"},{"n":"rin","f":"flustered","l":"casual","t":"可以让我看看吗……我不擅长跟人相处，可是擅长数字"}],"q":"两个人还没发现你站在厨房门口","good":{"t":"悄悄退回去，让琳帮茉莉","then":[{"n":"nar","t":"那一晚，琳为茉莉家做了一份家计表，全部用粉彩色。茉莉扑上去抱她，把眼镜都撞歪了"}]},"bad":{"t":"走进去，说自己来出钱","then":[{"n":"mali","f":"flustered","l":"casual","t":"……不要！茉莉不想变成经理的负担！"},{"n":"nar","t":"茉莉急忙把收据收进盒子里，琳看着你，轻轻摇了摇头"}]}},{"open":"琳和茉莉邀你到分析室，屏幕上是一张叫“我们的星期天”的表，每一格都写着三个人的名字","lines":[{"n":"mali","f":"happy","l":"casual","t":"琳姐教茉莉做表格了，粉红色的格子是茉莉自己涂的哦"},{"n":"rin","f":"happy","l":"casual","t":"茉莉教会我，不用什么都计算，有些日子只要一起吃饭就好"},{"n":"rin","f":"flustered","l":"casual","t":"最后一格还空着，是你的格子……如果你愿意待在我们两个人的每一格里"}],"q":"两个人等着你的回答，茉莉抓着琳的胳膊","good":{"t":"亲手把最后的空格涂成粉红色","then":[{"n":"mali","f":"happy","l":"casual","t":"太好了～表格满了！不准删掉哦！"},{"n":"rin","f":"happy","l":"casual","t":"已保存……还备份在三个地方"}]},"bad":{"t":"说想先看计算公式，看分得公不公平","then":[{"n":"rin","f":"pout","l":"casual","t":"……这不是公式的问题"},{"n":"mali","f":"pout","l":"casual","t":"茉莉还以为经理会高兴的说"}]},"bold":{"t":"把整张表删掉，在一格里打上“每天，三个人一起”","win":[{"n":"rin","f":"surprised","l":"casual","t":"……这是我看过最短的公式"},{"n":"mali","f":"happy","l":"casual","t":"太好了～！这一格茉莉要涂成粉红色！"}],"lose":[{"n":"rin","f":"angry","l":"casual","t":"那份文件，我没有备份"},{"n":"mali","f":"pout","l":"casual","t":"……茉莉涂的粉红格子全都不见了"}]}}],"mali_ploy":[{"open":"说完比不上珀洛伊之后几天，茉莉扎着高马尾、穿着黑色长袖，一身跟珀洛伊一模一样的打扮来训练","lines":[{"n":"mali","f":"flustered","l":"casual","t":"茉莉来表演珀洛伊姐的飞膝连招！经理喜欢这招对吧！"},{"n":"nar","t":"茉莉飞膝出去，转了半圈，一屁股坐在拳台中央"},{"n":"ploy","f":"surprised","l":"casual","t":"……茉莉，你怎么跟我穿得一样"}],"q":"茉莉瘫坐在拳台中央，满脸通红，不敢看任何人","good":{"t":"说更喜欢茉莉自己的连招","then":[{"n":"ploy","f":"happy","l":"casual","t":"对，茉莉的反肘，我到现在还挡不住"},{"n":"mali","f":"happy","l":"casual","t":"真的吗？那茉莉把发型换回来哦"}]},"bad":{"t":"称赞说那套连招还是珀洛伊打得最漂亮","then":[{"n":"mali","f":"sad","l":"casual","t":"……好。茉莉早就知道了"},{"n":"nar","t":"茉莉解开发圈，默默走下了拳台"}]},"bold":{"t":"说新发型也很可爱，不过刚才跌倒的样子更可爱","win":[{"n":"mali","f":"flustered","l":"casual","t":"经理！……啊哈哈，茉莉屁股还在痛"},{"n":"ploy","f":"happy","l":"casual","t":"我第一次练这招也跌倒了，跌得比你更夸张。过来，我教你怎么护身"}],"lose":[{"n":"mali","f":"pout","l":"casual","t":"……不用取笑我也可以啦"},{"n":"ploy","f":"pout","l":"casual","t":"现在不是取笑的时候"}]}},{"open":"早晨的拳馆，珀洛伊在教茉莉缠缠手带，茉莉两只手都缠得歪歪扭扭","lines":[{"n":"ploy","f":"happy","l":"casual","t":"别急，一圈一圈慢慢缠。爸爸是这样教我的"},{"n":"mali","f":"sad","l":"casual","t":"从来没有人帮茉莉缠过缠手带。爸爸说，女孩子打泰拳没有前途。所以爸爸走了以后，我看影片自己学的……一次都没缠好看过"},{"n":"ploy","f":"flustered","l":"casual","t":"……那以后我帮你缠，每一场都缠。你不用再自己缠了"}],"q":"两个人转头看向端来两杯热茶的你","good":{"t":"把茶递给两人，坐着看珀洛伊把茉莉的缠手带缠完","then":[{"n":"mali","f":"happy","l":"casual","t":"这是我打泰拳以来最漂亮的一次……谢谢珀洛伊姐"},{"n":"ploy","f":"happy","l":"casual","t":"你是我的妹妹，当然要缠得比拳馆里谁都漂亮"}]},"bad":{"t":"主动说自己来帮茉莉缠","then":[{"n":"ploy","f":"sad","l":"casual","t":"……这样啊，那我走了"},{"n":"mali","f":"flustered","l":"casual","t":"茉莉想要珀洛伊姐帮我缠的说……"}]}},{"open":"茉莉比赛前一天，珀洛伊在休息室帮她缠缠手带，你刚好走进来","lines":[{"n":"mali","f":"happy","l":"casual","t":"经理，茉莉跟珀洛伊姐决定了，以后不再较劲了"},{"n":"ploy","f":"happy","l":"casual","t":"我把茉莉当妹妹照顾，茉莉给我做不烤焦的椰香饼……还有，你要待在我们两个人的角落，不准去别处"},{"n":"mali","f":"flustered","l":"casual","t":"不过经理也要同意才行哦，不然无效"}],"q":"珀洛伊系紧缠手带最后一个结，两个人把拳头伸向你","good":{"t":"和两个人同时碰拳","then":[{"n":"mali","f":"happy","l":"casual","t":"队伍成立～！明天茉莉一定会赢！"},{"n":"ploy","f":"happy","l":"casual","t":"拳都碰了，不准反悔。在泰拳馆，这就是约定"}]},"bad":{"t":"说比赛之后再谈","then":[{"n":"mali","f":"pout","l":"casual","t":"……好，比赛之后也可以"},{"n":"ploy","f":"pout","l":"casual","t":"我觉得，你错过了最好的时机"}]}}],"mali_fah":[{"open":"星期五晚上的卡拉OK，茉莉和珐在店中央抢麦克风。明明是预约好的对唱曲，麦克风却只有两支","lines":[{"n":"fah","f":"angry","l":"casual","t":"这首歌珐预约了要跟经理合唱！"},{"n":"mali","f":"pout","l":"casual","t":"茉莉两首歌以前就预约了～"},{"n":"fah","f":"happy","l":"casual","t":"那就三个人唱！麦克风一支就够！谁都不准跑！"}],"q":"两个人把麦克风递过来，让你拿在中间","good":{"t":"不管走音多严重都不停，三个人唱到最后","then":[{"n":"nar","t":"全店回荡着五音不全的歌声，评分却是98分，全店都鼓掌"},{"n":"mali","f":"happy","l":"casual","t":"珐姐，你唱得比我想的好听耶～"},{"n":"fah","f":"flustered","l":"casual","t":"……茉莉也是！我没在夸你！只是说事实！"}]},"bad":{"t":"把麦克风交给珐，坐到茉莉旁边","then":[{"n":"fah","f":"angry","l":"casual","t":"我自己唱就好！"},{"n":"nar","t":"珐连唱了三首失恋歌，死都不肯把麦克风让给别人"}]}},{"open":"茉莉发现珐一个人静静坐在拳馆后面的码头上，手里拿着一张旧照片","lines":[{"n":"mali","f":"surprised","l":"casual","t":"珐姐……是谁的照片呀"},{"n":"fah","f":"sad","l":"casual","t":"妈妈在珐很小的时候就走了，再也没回来。爸爸也……不在了。我没告诉过任何人……不准同情我！"},{"n":"mali","f":"sad","l":"casual","t":"才不会同情呢。茉莉的爸爸，也在茉莉十四岁的时候走了。虽然不一样……茉莉只是想坐在你旁边"}],"q":"两个人默默坐在河边，这时你走了过来","good":{"t":"坐在稍远的地方，什么都不说，让她们一起安静着","then":[{"n":"fah","f":"flustered","l":"casual","t":"……茉莉，一天传二十个贴图也可以，我不会再抱怨了"},{"n":"mali","f":"happy","l":"casual","t":"那从今晚开始哦"}]},"bad":{"t":"对珐说，都是以前的事了，别放在心上","then":[{"n":"fah","f":"angry","l":"casual","t":"你什么都不懂！"},{"n":"nar","t":"珐站起来，骑上摩托车走了。茉莉目送她，失望地看着你"}]},"bold":{"t":"邀两个人一起对着河放声大喊","win":[{"n":"fah","f":"angry","l":"casual","t":"珐——已经不怪任何人了——！"},{"n":"mali","f":"sad","l":"casual","t":"爸爸——！茉莉已经赢了好多场了哦——！"},{"n":"nar","t":"两个人又哭又笑，对岸人家的狗回叫了三声"}],"lose":[{"n":"nar","t":"河边人家的大叔打开窗大吼，两个人吓得立刻安静"},{"n":"fah","f":"pout","l":"casual","t":"算了，气氛都没了"}]}},{"open":"茉莉和珐骑着奶奶的摩托车等着，茉莉坐在后面，两个人戴着同款安全帽","lines":[{"n":"fah","f":"happy","l":"casual","t":"三顶安全帽！珐买的！茉莉的是粉红色，珐的是虎纹，你的是黑色。买都买了，不准退！"},{"n":"mali","f":"happy","l":"casual","t":"还有，贴图可以无限传了～珐姐准许的"},{"n":"fah","f":"flustered","l":"casual","t":"……摩托车坐得下三个人，你坐中间的话！虽然违法！管它的！"}],"q":"两个人同时拍了拍中间的座位","good":{"t":"邀她们改用走的，三个人一起，比较安全","then":[{"n":"fah","f":"happy","l":"casual","t":"行！走就走！先去香肠店再去卡拉OK！"},{"n":"mali","f":"happy","l":"casual","t":"这个队伍，不准解散哦"}]},"bad":{"t":"照她们说的坐到中间","then":[{"n":"nar","t":"才骑了十米就被交警吹哨拦下，这是队伍的第一张罚单"},{"n":"fah","f":"pout","l":"casual","t":"算了！改天重新来过！"}]}}],"rin_ploy":[{"open":"琳在珀洛伊的训练包上放了一份薄薄的报告，封面写着“珀洛伊 vs 琳·结果预测”","lines":[{"n":"ploy","f":"surprised","l":"casual","t":"琳……你做了一份预测自己会输的报告？62%"},{"n":"rin","f":"pout","l":"casual","t":"数据不会说谎。前辈又高又强，而且那个人看前辈的讯息时常常笑，我数过了"},{"n":"ploy","f":"sad","l":"casual","t":"……在黄金虎的时候，你每场比赛前都会替我做这种报告，却从没替自己做过一份"}],"q":"两个人转头看向拿着报告的你","good":{"t":"说这份报告少了一个重要变数：选的人并不想选","then":[{"n":"rin","f":"flustered","l":"casual","t":"……加入那个变数的话，结果会变成没有人输"},{"n":"ploy","f":"happy","l":"casual","t":"那就重写一份，这次我跟你一起写"}]},"bad":{"t":"问62这个数字是怎么来的","then":[{"n":"rin","f":"pout","l":"casual","t":"……附录B，第14页"},{"n":"nar","t":"琳收起报告走了出去，珀洛伊长长地叹了口气"}]}},{"open":"下雨的夜晚，琳和珀洛伊在拳馆屋檐下躲雨，很久都没有人开口","lines":[{"n":"rin","f":"sad","l":"casual","t":"……离开黄金虎的时候，我没有跟前辈道别"},{"n":"rin","f":"sad","l":"casual","t":"那里从来不听我的数据。有一天，老板命令让受伤的后辈上场。我看不下去，就辞职了，留下前辈一个人"},{"n":"ploy","f":"sad","l":"casual","t":"……我知道。我从没生过你的气，只是不甘心那时候没能跟你一起走"}],"q":"你撑着伞走过来，两个人抬起头","good":{"t":"把伞给两个人一起撑，自己淋雨回去","then":[{"n":"ploy","f":"happy","l":"casual","t":"……就是这个人啊。你没选错，琳"},{"n":"rin","f":"flustered","l":"casual","t":"前辈也没选错……我已经记录下来了"}]},"bad":{"t":"问当时是谁不对","then":[{"n":"rin","f":"sad","l":"casual","t":"……这个我不想计算"},{"n":"nar","t":"珀洛伊冒着雨先跑回房间，屋檐下只剩琳一个人"}]}},{"open":"琳和珀洛伊把一份厚厚的文件放在你面前，封面写着“珀洛伊训练计划·琳制作·诗里猜拳馆版”","lines":[{"n":"rin","f":"happy","l":"casual","t":"在黄金虎的时候我也替前辈做过计划，可是老板一次都没用过。这次真的能用上了"},{"n":"ploy","f":"happy","l":"casual","t":"我照琳的计划训练，琳每场比赛都在台边……还有你，我们一人一半"},{"n":"rin","f":"flustered","l":"casual","t":"不是一半。我计算过了，爱不是用除法……是用乘法"}],"q":"两个人等着你翻开文件的最后一页","good":{"t":"翻开最后一页，以队伍经理的身份签名","then":[{"n":"ploy","f":"happy","l":"casual","t":"签名完成。前黄金虎的队伍，全员转队完毕"},{"n":"rin","f":"happy","l":"casual","t":"已确认……这是我待过最棒的队伍"}]},"bad":{"t":"说真正的数学里没有那种乘法","then":[{"n":"rin","f":"pout","l":"casual","t":"……除了你，大家都懂我想说什么"},{"n":"ploy","f":"sad","l":"casual","t":"文件先收起来吧，琳"}]},"bold":{"t":"在文件最后的空白页亲手写上：“计划第二章：经理带两个人去海边”","win":[{"n":"rin","f":"flustered","l":"casual","t":"这项计划毫无根据……批准"},{"n":"ploy","f":"happy","l":"casual","t":"海？我游泳比打拳还厉害哦"}],"lose":[{"n":"rin","f":"pout","l":"casual","t":"这是我花了三年做的文件，你却用圆珠笔在上面写字"},{"n":"ploy","f":"sad","l":"casual","t":"文件先收起来吧，琳"}]}}],"rin_fah":[{"open":"“高风险”事件之后，珐在琳的桌上放了一份红色文件，封面用马克笔写着“琳：无聊度高”","lines":[{"n":"rin","f":"pout","l":"casual","t":"“聊”字写错了，还有第三条情报不足"},{"n":"fah","f":"angry","l":"casual","t":"不用你批改！看第四条啦！"},{"n":"rin","f":"surprised","l":"casual","t":"第四条……“冰茶不加冰喝，因为讨厌变淡，全世界最怪”"}],"q":"两个人看着你，珐抱着胳膊，琳拿着文件僵在原地","good":{"t":"指出珐其实比她自己想的还要仔细观察琳","then":[{"n":"fah","f":"flustered","l":"casual","t":"……只是观察！拳手本来就要观察对手！"},{"n":"rin","f":"happy","l":"casual","t":"全部正确……除了错字"}]},"bad":{"t":"看着珐的文件笑出来","then":[{"n":"fah","f":"angry","l":"casual","t":"笑什么笑！珐是很认真写的！"},{"n":"nar","t":"珐一把抢过文件，在房间中央撕掉。琳默默捡起纸屑，收进信封里"}]},"bold":{"t":"提议两个人互换一天生活，琳骑摩托车，珐排行程表","win":[{"n":"nar","t":"珐的行程表只有三格：吃、打、吃。琳骑摩托车骑了十米就停下来尖叫，却说还想再骑一次"},{"n":"rin","f":"happy","l":"casual","t":"……珐的三格行程表，运作得比我想的好"},{"n":"fah","f":"happy","l":"casual","t":"琳骑得比奶奶八十岁的时候还慢！不过不赖！"}],"lose":[{"n":"nar","t":"琳骑着摩托车冲进拳馆门口的稻草堆，珐的行程表早上十点就不见了"},{"n":"rin","f":"pout","l":"casual","t":"……请让我变回自己"},{"n":"fah","f":"pout","l":"casual","t":"珐也是！"}]}},{"open":"深夜，珐一个人在分析室看自己输掉的比赛影片，琳走了进来","lines":[{"n":"fah","f":"sad","l":"casual","t":"……珐来看影片的事，不准告诉别人。珐是用心打的，不是用计划"},{"n":"rin","f":"happy","l":"casual","t":"你的心，已经连好几场都比我的计划还准。我很羡慕"},{"n":"fah","f":"surprised","l":"casual","t":"琳，羡慕珐？"}],"q":"琳继续播放影片，两个人并肩看了起来，你站在房间门口","good":{"t":"轻轻关上门，让她们继续看","then":[{"n":"nar","t":"隔天早上，珐有了人生第一份比赛计划，上面有两个人的字迹"}]},"bad":{"t":"走进去，指出珐犯的错","then":[{"n":"fah","f":"angry","l":"casual","t":"知道啦！不用一直讲！"},{"n":"rin","f":"pout","l":"casual","t":"……刚才明明聊得很好的"}]}},{"open":"琳和珐站在拳台边，珐拿着写有两人字迹的计划，琳拿着珐奶奶的安全帽","lines":[{"n":"fah","f":"happy","l":"casual","t":"琳教珐制定计划，珐教琳坐摩托车后座，很公平吧！"},{"n":"rin","f":"flustered","l":"casual","t":"我已经坐了三次。心跳太快，忘了记录……是我人生最开心的一次"},{"n":"fah","f":"happy","l":"casual","t":"总结！你在琳的计划里，也在珐的后座上！两边都不准有意见！"}],"q":"两个人同时把计划和安全帽递给你","good":{"t":"两样都收下，戴上安全帽读计划","then":[{"n":"rin","f":"happy","l":"casual","t":"两样都收下了，跟最佳模型一致"},{"n":"fah","f":"happy","l":"casual","t":"队伍成立！全员高风险！"}]},"bad":{"t":"只收下计划，说不坐摩托车","then":[{"n":"fah","f":"angry","l":"casual","t":"又只选琳的！"},{"n":"rin","f":"sad","l":"casual","t":"……这个模型失败了"}]}}],"ploy_fah":[{"open":"珐找珀洛伊比赛跑拳馆后山，先到山顶的人独占河边。这是上次吵架后还没分出胜负的赌局","lines":[{"n":"fah","f":"happy","l":"casual","t":"珐的河边！谁赢就是谁的！不准放水！"},{"n":"ploy","f":"happy","l":"casual","t":"从我十岁起，爸爸每天都给我计时跑这座山。珐，你确定？"},{"n":"fah","f":"angry","l":"casual","t":"确定！你在山顶等着！"}],"q":"两个人在起跑线蹲下，等你的信号","good":{"t":"让她们认真比，自己拿两瓶水在山顶等","then":[{"n":"nar","t":"珀洛伊以一步之差先到，回头向珐伸出手，把她拉了上来"},{"n":"fah","f":"pout","l":"casual","t":"再来一次！明天！"},{"n":"ploy","f":"happy","l":"casual","t":"每天都行，我帮你计时"}]},"bad":{"t":"因为河边对珐很重要，在起跑前就宣布珐赢","then":[{"n":"fah","f":"angry","l":"casual","t":"白送的珐才不要！你觉得珐靠自己赢不了吗！"},{"n":"nar","t":"珐一个人往山上跑去，珀洛伊看着你摇了摇头"}]}},{"open":"珐输掉比赛之后，珀洛伊在选手休息室里给珐的手绑冰块","lines":[{"n":"fah","f":"sad","l":"casual","t":"……对练了这么多年，珐一次都没赢过前辈。重要的事，一次都没赢过"},{"n":"ploy","f":"sad","l":"casual","t":"你知道吗？每次跟珐对练，我都得把所有本事用上。没有别人能让我那么累"},{"n":"ploy","f":"happy","l":"casual","t":"珐是我最重要的对练搭档，从以前到现在都是"}],"q":"珐抬头看了珀洛伊好久，然后发现站在门口的你","good":{"t":"对两个人竖起大拇指，让她们继续聊","then":[{"n":"fah","f":"flustered","l":"casual","t":"……珀洛伊姐，明天也对练吧。绝对赢你"},{"n":"ploy","f":"happy","l":"casual","t":"我等你，每天都等"}]},"bad":{"t":"走进去对珐说，输了也没关系","then":[{"n":"fah","f":"angry","l":"casual","t":"才不是没关系！你不会懂的！"},{"n":"ploy","f":"pout","l":"casual","t":"……刚才珐都快笑了"}]},"bold":{"t":"跟珐打赌，哪天赢了珀洛伊，就一个月毫无怨言地坐她的后座","win":[{"n":"fah","f":"happy","l":"casual","t":"你说的哦！明天就赢！珀洛伊姐，不准放水！"},{"n":"ploy","f":"happy","l":"casual","t":"那我也得比以前更认真了"}],"lose":[{"n":"fah","f":"sad","l":"casual","t":"你以为珐是为了奖励才打的吗？"},{"n":"ploy","f":"sad","l":"casual","t":"刚才珐都快笑了"}]}},{"open":"天亮前，珀洛伊和珐在拳馆后面的码头等你。一张长椅，中间空着","lines":[{"n":"fah","f":"happy","l":"casual","t":"珐连续三个月爬山都输！所以河边分一半给珀洛伊姐！可是这张长椅是三个人的！"},{"n":"ploy","f":"happy","l":"casual","t":"我不是想要河边，我是想一直跟这个对练搭档在一起……还有，跟你一起"},{"n":"fah","f":"flustered","l":"casual","t":"……你不坐中间，椅子会歪！珐算过了！像琳那样！"}],"q":"两个人把中间的空位又挪大了一点","good":{"t":"坐到中间，一起看日出","then":[{"n":"ploy","f":"happy","l":"casual","t":"刚刚好。你坐下的那一刻，太阳升起来了"},{"n":"fah","f":"happy","l":"casual","t":"椅子不歪了！珐说得没错！"}]},"bad":{"t":"坐到边上，让珐坐中间","then":[{"n":"fah","f":"pout","l":"casual","t":"不是这样啦！珐是想要你坐中间！"},{"n":"ploy","f":"sad","l":"casual","t":"明天再来就好"}]}}]};
const HM_FORM={"open":"晨跑之后，天还没亮，吵得最凶的两个人约你去市场口的豆浆店，中间摆着一盘油条","say":{"kati":"没想到会跟吵过架的人这样一起吃油条……不过，要是每天早上都这样就好了","mali":"茉莉她们聊到豆浆都凉了～结论是……经理不用再选了","rin":"我计算了所有情况，没有人会伤心的路只有一条，就是这一条","ploy":"我不喜欢平手。不过如果是跟你平手，我接受","fah":"不用选！不用逃！三个人待在这里就好！……不过最后一根油条是珐的！"},"q":"两个人把手放在桌上，等着看你会不会把手叠上来","yes":"把自己的手叠在两个人的手上","yes_r":"豆浆店的阿姨又送了一盘油条，说她从去年就看着这两个人在店门口吵架了","shy":"……你们两个，真的可以吗","shy_r":"两个人同时点头，然后被自己的害羞逗笑了","no":"再给我一点时间，我还没准备好","no_r":"两个人对看一眼，慢慢把手收了回去。没有人生气，可是那盘油条，再也没有人动过","note":"两个人接受了彼此 · 你有了后宫。正在交往但还没加入团队的人，照旧算脚踏多船","no_note":"照旧算脚踏多船 · 过一阵子，两个人会再来问"};
const HM_JOIN={"v":{"3":{"open":"休假日，团队约你去河边野餐。野餐垫多了一张，还没加入团队的人在那里等着","yes_r":"大家把野餐垫拉在一起，拼成一大张。一盘青木瓜沙拉已经不够了"},"4":{"open":"庙会的夜晚，团队带你去飞镖摊，刚好赢了五只玩偶，还没加入团队的人抱着最后一只等着","yes_r":"五个人抱着五只玩偶离开庙会，飞镖摊的大叔说，明年要涨价了"},"5":{"open":"深夜，拳馆拳台的灯还亮着。团队并排坐在拳台边晃着腿，只空着一个位子，最后一个人在围绳下等着","yes_r":"拳台边坐满了。没有人说话，可是谁都不想去睡"}},"newbie":{"kati":"我跟大家一个一个谈过了，虽然吵过好多次……我也可以加入团队吗？","mali":"茉莉跟大家谈过了，哭了两次，笑了十次。大家都说可以……经理呢？","rin":"我已获得全体成员的书面同意，只差你的签名","ploy":"我跟大家一个一个谈过了，也有人要先打一架才说得通……让我加入吧","fah":"珐跟大家谈过了！没有人反对！……你也不准反对！"},"welcome":{"3":{"kati":"请坐这里，我的垫子够大","mali":"茉莉多做了糯米饭来～","rin":"我已经把名字加进表格了，每一格都照旧是粉红色","ploy":"来了的话，回去也要帮忙提篮子，这是队规","fah":"进来了就不准退出！这是珐的规矩！"},"4":{"kati":"那只玩偶是你的哦，是我自己射中的","mali":"刚好五只、五个人，好像早就知道一样","rin":"刚好赢五只的概率是4%……今晚就是那个晚上","ploy":"欢迎。明天早上五点，大家一起跑山","fah":"珐的熊最大！不准抢！……不过可以借你抱一下"},"5":{"kati":"这个位子，从一开始就是留给你的","mali":"这样就到齐了～五个人，一个都不少","rin":"五个人的数据齐了，再也不用计算什么了","ploy":"上来坐吧，不用再站着等谁了","fah":"到齐了！不准比珐先下台！"}},"q":"大家转向你，一起等着你的回答","yes":"欢迎新成员加入团队","shy":"感谢大家接纳了彼此","shy_r":"没有人说话，可是正中间叠起了好几只手","no":"再给我一点时间，我还没准备好让团队变大","no_r":"没有人生气，可是那天回去的路，比平常安静","note":"经理战队增加了成员","no_note":"还没加入团队 · 照旧算脚踏多船，过一阵子会再来问"};
const PT_NOTE={"st_up":"两个人稍微互相理解了一点","st_down":"两个人还没准备好，还需要一些时间","accept":"两个人接受了彼此","bold_win":"说得好！两个人稍微互相理解了一点","bold_lose":"有点弄拧了……还需要一些时间"};
const MONO_STORY={"kati":[{"bg":"camp","open":"丹师傅发烧了，周六儿童班第一次交给卡蒂一个人。十二个孩子绕着拳台乱跑，没有一个肯听话","lines":[{"n":"kati","f":"flustered","l":"casual","t":"小朋友——！排队！……拜托啦！"},{"n":"nar","t":"最小的男孩被围绳绊倒，哭声响遍全馆"},{"n":"kati","f":"sad","l":"casual","t":"……爷爷教的时候，为什么看起来那么简单呢"}],"q":"卡蒂转头看向站在拳台边的你","good":{"t":"戴上手靶当孩子们的陪练，每挨一拳就倒下去","then":[{"n":"nar","t":"孩子们笑到忘了哭，为了打你排起长长的队伍"},{"n":"kati","f":"happy","l":"casual","t":"爷爷以前也会这样在我面前倒下……我都忘了，爷爷这样陪过我"}]},"bad":{"t":"吼孩子们，叫他们安静","then":[{"n":"nar","t":"孩子们安静了一秒，然后三个人同时哭了出来"},{"n":"kati","f":"sad","l":"casual","t":"爷爷从来没有吼过小孩子"}]},"bold":{"t":"宣布踢手靶踢得最用力的孩子有冰淇淋吃","win":[{"n":"nar","t":"十二个孩子像打冠军赛一样踢手靶，直到下课都没有人再乱跑"},{"n":"kati","f":"happy","l":"casual","t":"经理，你欠十二根冰淇淋哦，我记下来了"}],"lose":[{"n":"nar","t":"偏偏冰淇淋车刚好从拳馆门口经过，十二个孩子全追着车跑了"},{"n":"kati","f":"pout","l":"casual","t":"今天提早四十分钟下课了"}]}},{"bg":"night","open":"庙会表演赛的三天前，你发现卡蒂深夜还在打沙袋，身体发烫，脸色惨白","lines":[{"n":"kati","f":"flustered","l":"casual","t":"我没事！只是流了很多汗"},{"n":"nar","t":"她又打出一套连拳，抓住围绳才没有倒下"},{"n":"kati","f":"sad","l":"casual","t":"爷爷说过，拳手不可以因为发烧就弃权……爷爷一次都没弃权过"}],"q":"卡蒂看着你，眼神像在害怕你会说什么","good":{"t":"带她去看医生，陪在旁边直到她睡着","then":[{"n":"kati","f":"sad","l":"casual","t":"……我生病的时候，爷爷也会坐在那里，就坐那张椅子"},{"n":"nar","t":"烧两天就退了，庙会的表演赛轻松获胜"}]},"bad":{"t":"因为她自己要求，就让她继续练","then":[{"n":"nar","t":"隔天早上，丹师傅发现卡蒂瘫倒在拳台上，把你骂得全馆都听得见"},{"n":"kati","f":"sad","l":"casual","t":"……对不起，是我害经理挨骂了"}]},"bold":{"t":"把她抱下拳台，说今晚由自己替爷爷决定","win":[{"n":"kati","f":"flustered","l":"casual","t":"……十三岁那年，爷爷也是这样把我抱下拳台，说了一模一样的话"}],"lose":[{"n":"kati","f":"angry","l":"casual","t":"我已经不是小孩子了！放我下来！"},{"n":"nar","t":"她闹了两天别扭，不过还是去看了医生"}]}},{"bg":"camp","open":"卡蒂在办公室抽屉里找到了爷爷的旧账本，最后一页写着还没还清的债务数字","lines":[{"n":"kati","f":"sad","l":"casual","t":"我知道拳馆有债，可是没想到这么多……爷爷一次都没跟我说过"},{"n":"kati","f":"flustered","l":"casual","t":"我存了一点奖金，请拿去还债。这间拳馆也是我的家"}],"q":"她递出装着钱的信封，手微微发抖","good":{"t":"只收下当作压岁钱的份，说债是自己的，拳馆是两个人的","then":[{"n":"kati","f":"happy","l":"casual","t":"压岁钱对吧，知道了。我去爷爷常去的店买好多绿豆饼回来"}]},"bad":{"t":"说钱的事跟你无关","then":[{"n":"kati","f":"sad","l":"casual","t":"……好。对不起，我多嘴了"},{"n":"nar","t":"她把账本放回原处，再也没提起这件事"}]},"bold":{"t":"翻开账本新的一页，写上标题“我们的账本”，让她写第一行","win":[{"n":"kati","f":"happy","l":"casual","t":"第一行是……“阿丹姨的咖喱面两碗，经理请客”"},{"n":"nar","t":"两个人笑得太大声，阿丹姨都探头来看怎么了"}],"lose":[{"n":"kati","f":"sad","l":"casual","t":"……写不下去。前一页就是爷爷的字"},{"n":"nar","t":"那一晚，她翻着旧页面看爷爷的字，看到很晚"}]}},{"bg":"kitchen","open":"卡蒂挑战爷爷每次比赛前一晚都会做的肉末煎蛋，拳馆的厨房里满是烟","lines":[{"n":"kati","f":"flustered","l":"casual","t":"为什么每次都会焦！爷爷到底加了什么……"},{"n":"kati","f":"sad","l":"casual","t":"我从来没问过爷爷怎么做，因为我以为会一直有人做给我吃"}],"q":"卡蒂满脸煤灰，把锅铲递给你","good":{"t":"站在炉子旁边，让她把记得的步骤一个一个说出来","then":[{"n":"kati","f":"happy","l":"casual","t":"爷爷先把蛋和鱼露搅匀，然后等到油冒出一点点烟……对！爷爷说过：“别急，蛋自己知道”"},{"n":"nar","t":"第四盘煎蛋蓬松金黄，卡蒂笑眯眯地吃掉了"}]},"bad":{"t":"提议去拳馆门口的店买煎蛋","then":[{"n":"kati","f":"pout","l":"casual","t":"那不一样"},{"n":"nar","t":"她默默洗了锅，把剩下的蛋收进冰箱"}]},"bold":{"t":"加一大把小辣椒，做成我们自己的食谱","win":[{"n":"kati","f":"surprised","l":"casual","t":"超级辣！可是好吃！跟爷爷的完全不一样……这是我们的食谱"}],"lose":[{"n":"nar","t":"煎蛋辣得两个人都流眼泪，阿丹姨给你们一人端来一杯牛奶"},{"n":"kati","f":"pout","l":"casual","t":"爷爷一定在笑我们吧"}]}},{"bg":"camp","open":"从卡蒂第一堂课就跟着学的女孩，赢下了人生第一场比赛，在拳台中央抱住了卡蒂","lines":[{"n":"kati","f":"happy","l":"casual","t":"……老师，我赢了。那孩子，叫我老师了"},{"n":"kati","f":"happy","l":"casual","t":"我第一次赢的时候，爷爷什么都没说，只是笑着站在那里……我终于懂了，爷爷当时是什么心情"}],"q":"女孩在拳台边等着，卡蒂转头看向你","good":{"t":"先让卡蒂回到女孩身边，拥抱等一下再说","then":[{"n":"nar","t":"卡蒂带着女孩，去爷爷以前带她去的那家店买油条"},{"n":"kati","f":"happy","l":"casual","t":"这拳打得好，可是别用错地方哦……我也会说爷爷的话了"}]},"bad":{"t":"打趣说，都当上老师了，真的老了","then":[{"n":"kati","f":"pout","l":"casual","t":"我现在正感动着耶"},{"n":"nar","t":"女孩看着你笑了，卡蒂却没有笑"}]},"bold":{"t":"邀她去第一次赢了之后爷爷带她去的海鲜餐厅庆祝","win":[{"n":"nar","t":"卡蒂只点了一只螃蟹，整只都给了女孩，自己只吃白饭，就像爷爷以前对她那样"},{"n":"kati","f":"happy","l":"casual","t":"今晚的白饭，是全世界最好吃的"}],"lose":[{"n":"nar","t":"那家店去年就关了，旧招牌褪色到看不清楚字"},{"n":"kati","f":"sad","l":"casual","t":"……没关系，去别家吧"}]}},{"bg":"camp","open":"卡蒂在你房门口贴了新的行程表，从早上五点到晚上九点，“和卡蒂吃饭”一天有三格。原本打算睡一整天的星期天被画掉，改成了“和卡蒂上儿童班”","lines":[{"n":"kati","f":"happy","l":"casual","t":"我帮你排好了！这样就不会再忘记吃饭了"},{"n":"nar","t":"你叹了口气，忍不住说：“卡蒂，我不是班上的小孩子”"},{"n":"kati","f":"pout","l":"casual","t":"我只是想多跟你在一起而已，从来没有把你当小孩子的意思"}],"q":"卡蒂把行程表撕下来折好，不肯看你的脸","good":{"t":"把行程表要回来，星期天改成“和卡蒂睡懒觉”","then":[{"n":"kati","f":"flustered","l":"casual","t":"……可以睡懒觉吗？什么都不用做？"},{"n":"nar","t":"那个星期天，两个人九点起床，悠闲地吃了一顿迟来的咖喱面早餐。然后卡蒂再也没给任何人排行程表……维持了三天"}]},"bad":{"t":"说下次先问一声，然后回房间","then":[{"n":"kati","f":"sad","l":"casual","t":"……好"},{"n":"nar","t":"那天晚上，折起来的行程表从门缝塞了进来，只有一格：“和卡蒂吃饭（有空的话）”"}]},"bold":{"t":"回送一份自己替卡蒂排的行程表，每天都有“休息”这一格","win":[{"n":"kati","f":"angry","l":"casual","t":"每天都休息！我又不是懒鬼！"},{"n":"nar","t":"这时她注意到格子下面的小字：“和经理一起休息”"},{"n":"kati","f":"flustered","l":"casual","t":"……我知道了，这份行程表，采用"}],"lose":[{"n":"kati","f":"pout","l":"casual","t":"你是在讽刺我吧"},{"n":"nar","t":"花了三十分钟才解开误会，最后两张行程表并排贴在冰箱上"}]}},{"bg":"camp","open":"下午三点，跟丹师傅吃完海南鸡饭回来，发现桌上放着用拳套花纹布包着的便当，贴着纸条：“经理的份，禁止外食♥”","lines":[{"n":"kati","f":"pout","l":"casual","t":"我早上五点起来做的。蒜香猪肉，跟阿丹姨学了一个星期"},{"n":"nar","t":"说真的没注意到纸条"},{"n":"kati","f":"angry","l":"casual","t":"那么大一张粉红色的纸条耶！连丹师傅都看到了，还是带你去吃海南鸡饭！"}],"q":"卡蒂紧紧抱着便当，准备拿去给班上的孩子们吃","good":{"t":"把便当要回来，明明很饱，还是当场全部吃完","then":[{"n":"kati","f":"flustered","l":"casual","t":"……你都那么饱了还全部吃光，不用勉强的"},{"n":"nar","t":"那天傍晚，你撑着肚子躺在沙发上，卡蒂在旁边偷笑，在本子上写下：明天饭量减半"}]},"bad":{"t":"说已经吃过了，明天再吃","then":[{"n":"kati","f":"sad","l":"casual","t":"……放了一晚的蒜香猪肉会变硬"},{"n":"nar","t":"隔天，新便当十点就摆好了，这次纸条贴在电脑屏幕上，字大到从门口就看得见"},{"n":"kati","f":"happy","l":"casual","t":"这次总看到了吧！"}]},"bold":{"t":"说本来打算留到晚餐，两个人一起吃","win":[{"n":"kati","f":"flustered","l":"casual","t":"……真的吗？那我去热蒜香猪肉！"},{"n":"nar","t":"那顿晚餐，卡蒂把大块的蒜香猪肉全都夹给了你"}],"lose":[{"n":"kati","f":"pout","l":"casual","t":"丹师傅跟我说了哦，你点了两份大碗海南鸡饭"},{"n":"nar","t":"看着被逼到绝路的你，卡蒂笑到把便当放下，罚你再吃一块蒜香猪肉"}]}}],"mali":[{"bg":"camp","open":"训练中，茉莉的妈妈打来视频通话，茉莉只来得及接起来，把拳套藏到背后","lines":[{"n":"mali","f":"flustered","l":"casual","t":"妈妈！我现在在咖啡馆打工啦～超级忙的！"},{"n":"npc","who":"茉莉的妈妈","t":"哪里的咖啡馆会有拳台围绳呀。还有，站在后面的是谁？"},{"n":"mali","f":"sad","l":"casual","t":"（小声）经理……救命"}],"q":"镜头正正对着你","good":{"t":"自我介绍是同事，替茉莉保守秘密，直到她准备好自己说","then":[{"n":"npc","who":"茉莉的妈妈","t":"真是个好同事呢，茉莉就拜托你照顾了"},{"n":"mali","f":"happy","l":"casual","t":"（挂断后）茉莉会自己跟妈妈说的，下次过年的时候……谢谢你没有替我说"}]},"bad":{"t":"直接告诉妈妈，茉莉是个非常强的拳手","then":[{"n":"mali","f":"sad","l":"casual","t":"（立刻挂断）……茉莉还没准备好"},{"n":"nar","t":"茉莉三天没接妈妈的电话"}]},"bold":{"t":"把拳套拿到镜头前，说我们咖啡馆卖的是拳手特调咖啡","win":[{"n":"npc","who":"茉莉的妈妈","t":"好特别的店呀，下次妈妈也去买一杯"},{"n":"mali","f":"happy","l":"casual","t":"（挂断后）啊哈哈哈，经理！妈妈真的会来啦！……算了，这样就能当面说了"}],"lose":[{"n":"npc","who":"茉莉的妈妈","t":"茉莉……那个，不是拳套吗？"},{"n":"mali","f":"flustered","l":"casual","t":"好像讯号不好耶，妈妈！（挂断）"}]}},{"bg":"camp","open":"茉莉的弟妹们一声不响，从猜也坐长途巴士跑来拳馆玩，抱着满满一袋奶奶让带来的点心","lines":[{"n":"npc","who":"茉莉的弟妹们","t":"茉莉姐在打泰拳！好帅！妈妈知道吗！"},{"n":"mali","f":"flustered","l":"casual","t":"等……等一下！姐姐只是在这里工作而已！……虽然有时候，也会打一下人"}],"q":"三个弟妹同时看着你","good":{"t":"对弟妹们说，这是茉莉姐的秘密，让她自己说","then":[{"n":"npc","who":"茉莉的弟妹们","t":"秘密！？我发誓！……不过先给我们茉莉姐的签名"},{"n":"mali","f":"happy","l":"casual","t":"姐姐的签名，只有奶奶的医院收据上才有哦"}]},"bad":{"t":"说茉莉姐是拳馆里最强的","then":[{"n":"npc","who":"茉莉的弟妹们","t":"真的！？要回去告诉妈妈！"},{"n":"mali","f":"sad","l":"casual","t":"……不要——！"}]},"bold":{"t":"给弟妹们戴上拳套，让他们一人踢一次手靶","win":[{"n":"nar","t":"最小的那个用力踢中手靶，你后退了半步"},{"n":"mali","f":"happy","l":"casual","t":"跟姐姐小时候一样厉害呢……你们三个，要一起保密哦"}],"lose":[{"n":"nar","t":"最小的那个踢偏了，结结实实踢在你的小腿上，自己吓得哭了出来"},{"n":"mali","f":"flustered","l":"casual","t":"没事没事！……经理也没事吧"}]}},{"bg":"night","open":"茉莉最近的比赛影片在全县传开了。那天深夜，妈妈只传来一句话：“看到了”","lines":[{"n":"mali","f":"sad","l":"casual","t":"……妈妈从来没看过茉莉的比赛。她说看不下去，就好像在看爸爸一样。这是第一次"},{"n":"mali","f":"sad","l":"casual","t":"茉莉已经打了十次回复，全都删掉了"}],"q":"茉莉久久握着手机，一点都没有笑","good":{"t":"在旁边等，等到她自己能回复为止","then":[{"n":"nar","t":"半夜两点，茉莉打下“妈妈，你看到最后了吗？”，没有删掉，直接传了出去"},{"n":"nar","t":"十分钟后，妈妈回了讯息：“你打拳的样子，跟爸爸一模一样”"},{"n":"mali","f":"sad","l":"casual","t":"……经理，明明很高兴，可以哭吗"}]},"bad":{"t":"说不回也没关系，妈妈大概只是想告诉你她看了","then":[{"n":"mali","f":"sad","l":"casual","t":"……可是妈妈以前一次都没看过啊。茉莉要是不出声，她会以为我不想让她看"},{"n":"nar","t":"她关上手机，隔天一整天都笑得特别用力"}]},"bold":{"t":"帮她打下“下一场比赛是星期六，第一排有一个空位哦”","win":[{"n":"nar","t":"十分钟后妈妈回了：“我去看，穿漂亮的衣服哦”"},{"n":"mali","f":"flustered","l":"casual","t":"……什么漂亮衣服啦，妈妈，是泰拳的比赛服！……经理，妈妈真的要来了"}],"lose":[{"n":"nar","t":"整晚都没有回复"},{"n":"mali","f":"happy","l":"casual","t":"没事啦～妈妈可能已经睡了嘛～"},{"n":"nar","t":"那个笑容，有点太灿烂了"}]}},{"bg":"market","open":"茉莉第一次在庙会摆椰香饼摊，队伍长到晚上八点面糊就用完了","lines":[{"n":"mali","f":"flustered","l":"casual","t":"面糊没有了！可是大家还在排队！"},{"n":"mali","f":"happy","l":"casual","t":"可是茉莉好开心，梦想中的店，真的有人排队了"}],"q":"茉莉看着队伍，然后转头看你","good":{"t":"跑遍市场所有店家，买面粉和椰奶回来","then":[{"n":"nar","t":"你抱着三袋面粉回来，茉莉一直烤椰香饼烤到庙会结束"},{"n":"mali","f":"happy","l":"casual","t":"卖光啦！茉莉真正的店，要在炉子正前方留一个经理的座位"}]},"bad":{"t":"说人太多了，先收摊吧","then":[{"n":"mali","f":"sad","l":"casual","t":"……好，知道了"},{"n":"nar","t":"茉莉一直到最后一个人，一个一个向客人道歉"}]},"bold":{"t":"卖新菜单：撒上糖、做成拳套形状的椰香饼，名叫“茉莉拳”","win":[{"n":"nar","t":"“茉莉拳”二十分钟就卖光，孩子们又排起第二轮"},{"n":"mali","f":"happy","l":"casual","t":"这个名字，我要留到真正开店的时候用"}],"lose":[{"n":"nar","t":"拳套形状的糖变成像六根手指的手，被客人问是不是鬼怪点心"},{"n":"mali","f":"pout","l":"casual","t":"还是换回平常的比较好呢"}]}},{"bg":"camp","open":"第一次看到茉莉没有笑。她默默坐在拳馆后面的长椅上，拳套都还没脱","lines":[{"n":"mali","f":"sad","l":"casual","t":"今天茉莉累了。弟弟们的学费、奶奶的医药费，家里的屋顶又漏雨了"},{"n":"mali","f":"sad","l":"casual","t":"……只有一天，可以不笑吗？"}],"q":"茉莉低头看着地面，等你会说什么","good":{"t":"默默坐在她旁边，不用笑也没关系","then":[{"n":"nar","t":"两个人坐到太阳下山，谁都没有说话"},{"n":"mali","f":"flustered","l":"casual","t":"……跟你在一起，茉莉真的什么都不用努力"}]},"bad":{"t":"说个笑话逗她笑","then":[{"n":"mali","f":"happy","l":"casual","t":"啊哈哈，好好笑哦～"},{"n":"nar","t":"她笑了，眼睛却没有在笑"}]},"bold":{"t":"递出手靶，问她今天想打什么","win":[{"n":"mali","f":"angry","l":"casual","t":"学费！医药费！屋顶！爸爸说的话！……还有，一直在笑的自己！"},{"n":"nar","t":"最后一拳太重，你一屁股坐倒，茉莉那天第一次真的笑了"}],"lose":[{"n":"mali","f":"sad","l":"casual","t":"……茉莉什么都不想打，只想坐着"},{"n":"nar","t":"你放下手靶，改坐到她旁边"}]}},{"bg":"camp","open":"今天早上，拳馆的大家都看着你偷笑。茉莉把你张着嘴趴在桌上睡觉的照片贴了出去，写着“茉莉的对象是全世界最努力的人”，已经有三千个赞","lines":[{"n":"mali","f":"happy","l":"casual","t":"很可爱嘛～大家都夸可爱哦！"},{"n":"nar","t":"你用比自己想的更重的语气说：“下次可以先问我一声吗？”"},{"n":"mali","f":"sad","l":"casual","t":"……茉莉只是想炫耀自己有对象了，没有想让你丢脸"}],"q":"茉莉紧握着手机，手指停在删除键上","good":{"t":"邀她重拍一张两个人都睁着眼的合照","then":[{"n":"mali","f":"flustered","l":"casual","t":"正式的合照吗？可以给大家看吗？"},{"n":"nar","t":"新照片的赞只有之前的一半，可是茉莉把它当了一整年的头像"}]},"bad":{"t":"叫她马上删掉","then":[{"n":"mali","f":"pout","l":"casual","t":"……删掉了"},{"n":"nar","t":"那天下午，茉莉贴了新照片，是你的两只拖鞋并排放着，写着“这个人很害羞”"}]},"bold":{"t":"回敬一张，贴出茉莉趴在沙袋上流口水睡觉的照片","win":[{"n":"mali","f":"angry","l":"casual","t":"经理！！"},{"n":"nar","t":"然后她笑到眼泪都流出来了"},{"n":"mali","f":"happy","l":"casual","t":"很公平，平手。不过不准删哦，因为茉莉很喜欢"}],"lose":[{"n":"mali","f":"flustered","l":"casual","t":"……家里的弟弟们看到了，妈妈传来十个大笑贴图"},{"n":"nar","t":"两个人同时删掉自己的照片，约好以后每张照片都先问过对方"}]}},{"bg":"market","open":"在约好的青木瓜沙拉店等了两小时后，你发现茉莉正在对面摊子上大声叫卖椰香饼。摊子的阿姨身体不舒服，她就接下来帮忙顾店了","lines":[{"n":"mali","f":"flustered","l":"casual","t":"茉莉本来要说的！……只是还没说而已"},{"n":"nar","t":"你什么都没说，走回原来的座位"},{"n":"mali","f":"sad","l":"casual","t":"阿姨拜托的话，茉莉没办法拒绝……不管谁拜托，茉莉都没办法拒绝"}],"q":"炉子上的椰香饼还剩半盘","good":{"t":"站到她旁边帮忙卖到光，然后很晚才一起吃青木瓜沙拉","then":[{"n":"mali","f":"happy","l":"casual","t":"经理，你比茉莉还会招揽客人耶"},{"n":"nar","t":"那盘青木瓜沙拉早就不新鲜了，可是茉莉说，这是她来拳馆以后吃过最好吃的"}]},"bad":{"t":"说没关系，先回拳馆","then":[{"n":"mali","f":"sad","l":"casual","t":"……经理的“没关系”，跟茉莉的“没关系”是一样的"},{"n":"nar","t":"那天晚上，茉莉捧着整盒剩下的椰香饼来敲门，没有笑，说了声“对不起”"}]},"bold":{"t":"把剩下的椰香饼全买下来，让茉莉能马上收摊","win":[{"n":"mali","f":"flustered","l":"casual","t":"你要全部包下来吗！"},{"n":"nar","t":"两个人坐在路边长椅上，吃椰香饼吃到肚子快撑破，茉莉每吃一个就笑一次"}],"lose":[{"n":"mali","f":"pout","l":"casual","t":"茉莉才不是为了让自己的对象买才在卖的，是阿姨托付给我的"},{"n":"nar","t":"结果你也一起站到卖完为止，之后整整六盘椰香饼的时间，她的抱怨都没停过"}]}}],"rin":[{"bg":"camp","open":"你请琳试试看一天没有计划的假日。从踏出拳馆第一步起，琳就紧紧握着黑色笔记","lines":[{"n":"rin","f":"flustered","l":"casual","t":"完全没有计划吗？连吃饭时间也是？"},{"n":"rin","f":"flustered","l":"casual","t":"由于不确定性，我的心跳上升到110了"}],"q":"到了第一个岔路口，琳用求救的眼神看着你","good":{"t":"允许计划只写一行，其他随遇而安","then":[{"n":"rin","f":"happy","l":"casual","t":"只有一行：“跟你在一起”……这样的话，剩下的就不可怕了"},{"n":"nar","t":"那一天，最后停在一家拳馆没人知道的运河边船面店"}]},"bad":{"t":"没收黑色笔记一整天","then":[{"n":"rin","f":"sad","l":"casual","t":"……请还给我，一点都不好玩"},{"n":"nar","t":"琳一整天都默默跟在你后面"}]},"bold":{"t":"每个岔路口都抛硬币决定","win":[{"n":"nar","t":"硬币把你们带到寺庙后面，一处地图上没有的小瀑布"},{"n":"rin","f":"happy","l":"casual","t":"概率从来没有带我来过这种地方……可以再抛一次吗"}],"lose":[{"n":"nar","t":"因为硬币，三次都绕回拳馆门口"},{"n":"rin","f":"pout","l":"casual","t":"……所以世界才需要计划"}]}},{"bg":"camp","open":"琳的爸爸没有事先联络就来到拳馆，穿着笔挺的衬衫，提着公事包","lines":[{"n":"npc","who":"琳的爸爸","t":"我想直接请教经理，我女儿在这里，能有什么前途？"},{"n":"rin","f":"flustered","l":"casual","t":"爸！……我没叫你来"}],"q":"琳的爸爸看着你等待回答，琳紧紧揪着衬衫下摆","good":{"t":"让琳带爸爸参观分析室，看她自己做的统计","then":[{"n":"npc","who":"琳的爸爸","t":"……这些全是你自己做的？比我们学校的硕士生、公司的新人工程师都更有系统"},{"n":"rin","f":"happy","l":"casual","t":"……被爸爸称赞，是十九岁以后第一次"}]},"bad":{"t":"替琳回答，她会留在这里","then":[{"n":"rin","f":"pout","l":"casual","t":"……我自己能回答"},{"n":"npc","who":"琳的爸爸","t":"看吧，没有人问过她本人的意见"}]},"bold":{"t":"邀琳的爸爸看比赛，让他跟琳比谁猜得准","win":[{"n":"nar","t":"琳把胜负和回合都猜中了，爸爸两样都没中"},{"n":"npc","who":"琳的爸爸","t":"……没想到是你猜得准。爸爸可是做了二十年结构计算"},{"n":"rin","f":"happy","l":"casual","t":"爸爸是乱猜，我是分析"}],"lose":[{"n":"nar","t":"爸爸靠运气猜中，琳却因为选手在回合中扭了脚踝而猜错"},{"n":"rin","f":"pout","l":"casual","t":"爸爸那是乱猜！不是分析！"}]}},{"bg":"night","open":"琳的分析大失准，拳馆选手第1回合就被KO。琳把电脑里的文件删掉了一半","lines":[{"n":"rin","f":"sad","l":"casual","t":"因为我，她输了。我的数据错了"},{"n":"rin","f":"sad","l":"casual","t":"……就像黄金虎那边说的，我的数据没有用"}],"q":"琳又删掉一个文件，手在发抖","good":{"t":"坐到她旁边，一起找出哪里的数据不足","then":[{"n":"rin","f":"surprised","l":"casual","t":"……对手上个月换了拳馆，我用的是旧数据。不是数据没有意义，只是漏看了一个变数"},{"n":"nar","t":"琳花了一整晚，把文件一个一个复原"}]},"bad":{"t":"说没关系，数据只是数据","then":[{"n":"rin","f":"sad","l":"casual","t":"……对我来说，不只是那样"},{"n":"nar","t":"琳合上笔记本电脑，三天都没有打开分析室"}]},"bold":{"t":"关掉屏幕，一起绕着拳馆跑到精疲力尽","win":[{"n":"rin","f":"happy","l":"casual","t":"心跳170……我忘了自己在气自己什么"}],"lose":[{"n":"nar","t":"琳跑了半圈就被树根绊倒，擦破了膝盖"},{"n":"rin","f":"pout","l":"casual","t":"……今天真的不是我的日子"}]}},{"bg":"night","open":"琳给你看黑色笔记的第一页，那是她十九岁第一场比赛的记录，第2回合被KO的那天","lines":[{"n":"rin","f":"sad","l":"casual","t":"那场比赛的影片我一次都没看过，已经五年了"},{"n":"rin","f":"flustered","l":"casual","t":"……今晚我想看。如果你愿意坐在旁边的话"}],"q":"琳按下播放键，画面上最先出现的，是站在红角的短发女孩","good":{"t":"一起看到最后，在她被KO的瞬间握住她的手","then":[{"n":"rin","f":"sad","l":"casual","t":"……我以为自己会哭，可是没有。那个孩子，只是没有人替她制定计划而已"},{"n":"rin","f":"happy","l":"casual","t":"现在有了"}]},"bad":{"t":"不想让她难过，邀她看别的","then":[{"n":"rin","f":"pout","l":"casual","t":"……我花了五年才做好心理准备"},{"n":"nar","t":"琳停下影片，把笔记收进抽屉"}]},"bold":{"t":"让她把那场比赛当成别的选手来分析","win":[{"n":"rin","f":"pout","l":"casual","t":"左手防守掉下来、距离太远、第2回合没有计划……"},{"n":"rin","f":"sad","l":"casual","t":"……这个孩子什么都没做错。只是还没遇到愿意听她说话的人"}],"lose":[{"n":"rin","f":"sad","l":"casual","t":"……做不到，她不是别的选手"},{"n":"nar","t":"琳合上笔记本电脑，你坐在旁边，直到她睡着"}]}},{"bg":"camp","open":"琳收到曼谷一所研究所运动科学博士班的录取通知。爸爸打来电话，沉默许久后说，如果你选了那条路，公司的事我就不再提了","lines":[{"n":"rin","f":"flustered","l":"casual","t":"是来拳馆之前申请的，我都忘了"},{"n":"rin","f":"sad","l":"casual","t":"……去的话，就要搬到曼谷四年。你怎么想？"}],"q":"琳拿着信和黑色笔记，看着你","good":{"t":"说希望她选自己想做的事，自己随时都在这里","then":[{"n":"rin","f":"happy","l":"casual","t":"……我已经申请改成远距了，论文题目就是这间拳馆。我只是想知道，你会不会留我"},{"n":"rin","f":"happy","l":"casual","t":"你不留我啊，了解"}]},"bad":{"t":"拜托她不要去","then":[{"n":"rin","f":"sad","l":"casual","t":"……我本来就没打算去。可是，我希望你先问问我想做什么"},{"n":"nar","t":"那一晚，琳跟爸爸讲电话讲得比平常久"}]},"bold":{"t":"提议用这间拳馆当论文题目，把自己当受试者","win":[{"n":"rin","f":"happy","l":"casual","t":"只有一位受试者，审查不会通过……不过那个题目，我今天早上已经交出去了"}],"lose":[{"n":"rin","f":"sad","l":"casual","t":"这不是玩笑，是我人生的四年"},{"n":"nar","t":"琳把信收进文件夹，说想一个人想两天"}]}},{"bg":"camp","open":"琳把黑色笔记忘在你桌上，摊开的那一页写着“经理：累积数据”，底下密密麻麻写了几十行小字","lines":[{"n":"nar","t":"“咖啡一天三杯，有压力时四杯”·“只有听丹师傅的笑话才会大笑”·“说梦话叫爷爷，第2次”"},{"n":"nar","t":"还没读完那一页，琳回来了，在门口僵住"},{"n":"rin","f":"angry","l":"casual","t":"……那是我的私人笔记！你看到哪里了！"}],"q":"琳抢回笔记紧紧抱住，从耳朵红到脖子","good":{"t":"为偷看道歉，说咖啡那一行完全正确","then":[{"n":"rin","f":"flustered","l":"casual","t":"……当然正确，我数了三个月"},{"n":"rin","f":"pout","l":"casual","t":"不过作为交换，请告诉我一件我还没记录的事"},{"n":"nar","t":"那一晚，黑色笔记多了一行，字比其他行都大：“经理本人表示，喜欢我耳朵变红的样子”"}]},"bad":{"t":"说你把我全看透了，好狡猾","then":[{"n":"rin","f":"sad","l":"casual","t":"……我不是为了挑毛病才记录的。是因为我不知道别的方法去了解喜欢的人，才记录的"},{"n":"nar","t":"两天后，你桌上放着一本小小的白色笔记，第一页写着“琳：累积数据（请你也记录）”"}]},"bold":{"t":"拿起笔，拜托让自己写下一行","win":[{"n":"nar","t":"琳犹豫了很久才把笔记递出来，你写下：“经理喜欢把自己的一切都记下来的人”"},{"n":"rin","f":"flustered","l":"casual","t":"……这笔数据没有出处……不过我不会删"}],"lose":[{"n":"rin","f":"pout","l":"casual","t":"不行！这本笔记只有我一个人能写"},{"n":"nar","t":"可是趁你转身，琳偷偷补上一句“试图在我的笔记上写字，第1次”，一个人笑了起来"}]}},{"bg":"camp","open":"琳传来周末旅行的文件，三个分页，七家候选旅馆，你只简短回了一句“哪里都行”","lines":[{"n":"rin","f":"pout","l":"casual","t":"“哪里都行”，意思就是你没打开文件吧"},{"n":"rin","f":"sad","l":"casual","t":"我做了三个晚上……不是因为我喜欢排行程表，是因为想让我们的旅行变成最棒的"},{"n":"nar","t":"她啪地一声合上笔记本电脑"}],"q":"你的手机上文件还开着，第一个分页一次都没有滑动过","good":{"t":"坐到旁边，一个分页一个分页地读，再加上自己的一行","then":[{"n":"rin","f":"flustered","l":"casual","t":"你在我的表里加了“半夜一点吃清迈香肠”……毫无根据"},{"n":"nar","t":"可是那天半夜一点，走在前头找店的却是她"}]},"bad":{"t":"又说一次：“所以我才说哪里都行嘛”","then":[{"n":"rin","f":"sad","l":"casual","t":"……那就取消"},{"n":"nar","t":"两天后来了新文件，名叫“旅行·你一定要读的版本”，你把每个分页都读完了"}]},"bold":{"t":"说今晚要做一份自己的行程表来比比看","win":[{"n":"nar","t":"到了早上，你的行程表只有一行：“周末整天，跟琳在一起”"},{"n":"rin","f":"flustered","l":"casual","t":"……没有一格是详细的……不过，这是我看过最棒的行程表"}],"lose":[{"n":"nar","t":"你的行程表从星期一开始，可是旅行是周末"},{"n":"rin","f":"flustered","l":"casual","t":"这就是我要做行程表的理由……不过你的我会留着，说不定星期一也能一起去"}]}}],"ploy":[{"bg":"camp","open":"训练后，你发现珀洛伊走路有点跛，可是只要有人看，她立刻就走得正常","lines":[{"n":"ploy","f":"pout","l":"casual","t":"不是受伤，只是脚踝的贴布松了"},{"n":"ploy","f":"sad","l":"casual","t":"……在黄金虎，说自己受伤的人会被换下场。所以我从没跟任何人说过"}],"q":"珀洛伊坐在长椅上，以为没有人在看，偷偷揉着脚踝","good":{"t":"什么都不说，把冰块和缠手带放在她旁边","then":[{"n":"ploy","f":"flustered","l":"casual","t":"……谢谢，别告诉别人"},{"n":"nar","t":"珀洛伊自己包好脚踝，让你坐在旁边直到冰块融化"}]},"bad":{"t":"告诉大家珀洛伊受伤了，请大家多注意","then":[{"n":"ploy","f":"angry","l":"casual","t":"……我说了不是受伤"},{"n":"nar","t":"珀洛伊为了证明，又多练了一小时，脚踝肿得更厉害"}]},"bold":{"t":"不听借口，把珀洛伊抱到医护室","win":[{"n":"ploy","f":"flustered","l":"casual","t":"放、放我下来！……好啦，去医护室。不过别让任何人看到"}],"lose":[{"n":"ploy","f":"angry","l":"casual","t":"马上放我下来！"},{"n":"nar","t":"被珀洛伊拍打胳膊，只好放她下来。她跛着脚一个人回了房间"}]}},{"bg":"river","open":"你让珀洛伊整整一天不训练，这是她三年来第一次休假","lines":[{"n":"ploy","f":"pout","l":"casual","t":"那，休假的时候，大家都在做什么"},{"n":"ploy","f":"flustered","l":"casual","t":"我照样五点起床，跑到半山腰才想起今天休息"}],"q":"珀洛伊抱着胳膊，等你说今天要做什么","good":{"t":"整个下午就坐在河边咖啡馆","then":[{"n":"ploy","f":"happy","l":"casual","t":"……就只是坐着吗？没有人计时，也没有人在看"},{"n":"nar","t":"珀洛伊在椅子上睡了一个小时，睡脸稚嫩得前所未见"}]},"bad":{"t":"去县体育馆看泰拳比赛","then":[{"n":"ploy","f":"pout","l":"casual","t":"……这也是我的工作嘛"},{"n":"nar","t":"珀洛伊把每位选手的弱点一路记到最后一场"}]},"bold":{"t":"带她去卡拉OK","win":[{"n":"nar","t":"珀洛伊唱起怀旧乡村歌，唱得全店鸦雀无声，就这样连唱了七首"},{"n":"ploy","f":"flustered","l":"casual","t":"……是爸爸让我跑山时常放的歌。我会唱歌的事，别告诉别人"}],"lose":[{"n":"ploy","f":"pout","l":"casual","t":"我不唱"},{"n":"nar","t":"珀洛伊抱着胳膊听了你三首走音的歌，说想回去了"}]}},{"bg":"hill","open":"三个黄金虎的孩子天亮前偷偷跑到拳馆门口找珀洛伊，想请她教她当队长时用的起手架势","lines":[{"n":"ploy","f":"sad","l":"casual","t":"你们不能来这里吧，被那边知道会挨骂的"},{"n":"ploy","f":"flustered","l":"casual","t":"……不过刚才的架势，你们全都肩膀往下掉。谁教的，这个"}],"q":"珀洛伊像在等谁允许似地转头看你","good":{"t":"说每天早上可以用拳馆后院教孩子们","then":[{"n":"ploy","f":"happy","l":"casual","t":"……谢谢。我会好好教对的，不会像我被教的那样"},{"n":"nar","t":"从那以后，每天早上孩子都多一个"}]},"bad":{"t":"说这已经跟她无关，让孩子们回去","then":[{"n":"ploy","f":"sad","l":"casual","t":"……也对"},{"n":"nar","t":"珀洛伊一直目送孩子们，直到看不见背影"}]},"bold":{"t":"像珀洛伊的爸爸那样，替孩子们计时跑山","win":[{"n":"nar","t":"珀洛伊拿起粉笔，照时间顺序把三个人的名字写在黑板上，就像爸爸的黑板一样"},{"n":"ploy","f":"happy","l":"casual","t":"谁要是破了我的纪录，我就擦掉自己的名字……就像爸爸为我做的那样"}],"lose":[{"n":"nar","t":"两个孩子半路就没力了，珀洛伊只好把两个人都背下山"},{"n":"ploy","f":"pout","l":"casual","t":"这些孩子还没准备好，你也知道吧"}]}},{"bg":"camp","open":"珀洛伊的爸爸照样在星期天同一时间打来，不过今天说想跟你说话","lines":[{"n":"npc","who":"珀洛伊的爸爸","t":"我女儿还能跑山吗？我每周都问，她只会回“没事”"},{"n":"ploy","f":"flustered","l":"casual","t":"爸！……你不用回答"}],"q":"珀洛伊站在电话旁边，脸都红了","good":{"t":"告诉爸爸，珀洛伊每天早上都跑，自己一次都追不上","then":[{"n":"npc","who":"珀洛伊的爸爸","t":"哈哈，好！我女儿就该这样"},{"n":"ploy","f":"happy","l":"casual","t":"……爸爸笑了。我超过一年没听过他的笑声了"}]},"bad":{"t":"告诉爸爸，珀洛伊该稍微休息一下","then":[{"n":"npc","who":"珀洛伊的爸爸","t":"拳手不休息"},{"n":"ploy","f":"pout","l":"casual","t":"……看吧，我就说不用回答"}]},"bold":{"t":"放话说，要跑出跟爸爸年轻时一样的跑山时间","win":[{"n":"npc","who":"珀洛伊的爸爸","t":"有胆量！来呵叻的话，我帮你计时"},{"n":"ploy","f":"happy","l":"casual","t":"……爸爸邀你去家里了。我还没带过任何人回家"}],"lose":[{"n":"npc","who":"珀洛伊的爸爸","t":"我的时间没人跑得出来，除了我女儿"},{"n":"nar","t":"电话挂了，珀洛伊忍笑忍得肩膀直抖"}]}},{"bg":"night","open":"某天晚上，珀洛伊在拳馆后面的长椅上靠着你的肩，没什么自信地小声说","lines":[{"n":"ploy","f":"sad","l":"casual","t":"我一直都是大家的姐姐。队长，最大的姐姐，不哭的人"},{"n":"ploy","f":"flustered","l":"casual","t":"……有时候，也会希望有人照顾我。一个晚上就好"}],"q":"珀洛伊不肯看你的脸，等着看你会怎么做","good":{"t":"让她枕在腿上，讲一个什么都没发生的童话给她听","then":[{"n":"ploy","f":"happy","l":"casual","t":"……那是什么，没有结局，也没有人赢的童话"},{"n":"nar","t":"珀洛伊在故事讲完前就睡着了，手还抓着你的衣角"}]},"bad":{"t":"说珀洛伊已经是最棒的姐姐了","then":[{"n":"ploy","f":"flustered","l":"casual","t":"……谢啦"},{"n":"nar","t":"珀洛伊挺直背，又变回平常那个姐姐"}]},"bold":{"t":"不加“姐”，只叫她的名字","win":[{"n":"ploy","f":"flustered","l":"casual","t":"……再说一次"},{"n":"nar","t":"那一晚，你叫了她的名字十几次，她每次都红了脸"}],"lose":[{"n":"ploy","f":"happy","l":"casual","t":"哈哈，怎么好像在叫后辈一样"},{"n":"nar","t":"珀洛伊笑了，站起来又变回了姐姐"}]}},{"bg":"night","open":"半夜一点，办公室的灯还亮着。珀洛伊正在填你堆在那里的税务文件和收据，已经做完一大半","lines":[{"n":"ploy","f":"happy","l":"casual","t":"你看起来很累，我就帮了，不用谢"},{"n":"nar","t":"你用比自己想的更大的声音说：“你不用连我的份都扛下来”"},{"n":"ploy","f":"sad","l":"casual","t":"……我做过头了？我不知道，不帮人的话，要怎么喜欢一个人"}],"q":"珀洛伊放下笔，手还压着最后一张纸","good":{"t":"把那堆分成两半，这边你的，这边我的，一起做完再去吃东西","then":[{"n":"ploy","f":"happy","l":"casual","t":"……分工。我从来没想过这种事"},{"n":"nar","t":"两点半文件做完了，两个人在刚开的早市小店喝了粥"}]},"bad":{"t":"把文件全拿回来，叫她去睡","then":[{"n":"ploy","f":"sad","l":"casual","t":"……知道了"},{"n":"nar","t":"早上，文件堆上贴着纸条：“第14栏填错了。我没碰，只是说一声”"}]},"bold":{"t":"把文件堆藏到桌子底下，带珀洛伊去夜市","win":[{"n":"ploy","f":"flustered","l":"casual","t":"现在半夜一点耶！……香肠两根"},{"n":"nar","t":"那一晚文件一张都没进展，可是珀洛伊这个月来第一次在三点前睡着"}],"lose":[{"n":"ploy","f":"pout","l":"casual","t":"截止日是明天早上哦"},{"n":"nar","t":"结果两个人又回去填到天亮，你写数字，珀洛伊签名"}]}},{"bg":"camp","open":"早上五点，珀洛伊连续第十二天敲你的房门，穿着跑步服，连你的鞋带都绑好了，你用毯子蒙住头","lines":[{"n":"ploy","f":"pout","l":"casual","t":"昨天不是说想增强体力吗？"},{"n":"nar","t":"你忍不住脱口而出：“我不是你们拳馆的选手”"},{"n":"ploy","f":"sad","l":"casual","t":"……我在做跟爸爸一样的事呢。爸爸也是每天早上五点这样叫我起床"}],"q":"珀洛伊的脚步声往训练场那边远去","good":{"t":"追上去，拜托她每周跑三天，剩下四天慢慢走，一起去吃早餐","then":[{"n":"ploy","f":"happy","l":"casual","t":"走路去吃早餐……那算训练吗？"},{"n":"nar","t":"走路的那几天，成了珀洛伊一周里最喜欢的日子，虽然她自己不承认"}]},"bad":{"t":"继续睡","then":[{"n":"nar","t":"隔天早上没有敲门声，门口只有一壶姜茶，和一张写着“不再叫你了”的纸条"},{"n":"ploy","f":"sad","l":"casual","t":"……想跑的时候跟我说，我等你"}]},"bold":{"t":"隔天，四点半先去敲珀洛伊的房门","win":[{"n":"ploy","f":"flustered","l":"casual","t":"……四点半！被人叫醒，这辈子头一次"},{"n":"nar","t":"她笑到坐在楼梯上，然后用平常一半的速度跑，好让你跟得上"}],"lose":[{"n":"nar","t":"珀洛伊穿着跑步服满身大汗地开了门，她已经跑完一圈回来了"},{"n":"ploy","f":"happy","l":"casual","t":"四点半对我来说还算晚……不过很可爱。来跑第二圈吧"}]}}],"fah":[{"bg":"farm","open":"黄昏时分，珐奶奶的摩托车在乡间小路中央熄火了，离最近的修车店还有三公里","lines":[{"n":"fah","f":"angry","l":"casual","t":"怎么偏偏现在停！奶奶骑了三十年，一次都没在半路停过！"},{"n":"fah","f":"sad","l":"casual","t":"……还是说，它想要奶奶骑，不想要珐骑"}],"q":"珐轻轻踢了轮胎一下，转头看你","good":{"t":"一起把摩托车推到最近的修车店","then":[{"n":"fah","f":"happy","l":"casual","t":"跟你推三公里，没有想象中那么糟嘛"},{"n":"nar","t":"修车师傅说，这是全县他见过保养得最好的摩托车，珐回程一路都在笑"}]},"bad":{"t":"说先放在这里，叫车吧","then":[{"n":"fah","f":"angry","l":"casual","t":"把奶奶的摩托车丢在田中央！？不可能！"},{"n":"nar","t":"珐一个人推着车走，你隔着一段距离跟在后面"}]},"bold":{"t":"看着修车影片，当场自己修修看","win":[{"n":"nar","t":"拧紧第三颗螺帽时，引擎发动了，声音响遍整片田野"},{"n":"fah","f":"happy","l":"casual","t":"你修好了耶！……奶奶一定会喜欢你，她喜欢不放弃的人"}],"lose":[{"n":"nar","t":"你拧错了螺帽，机油漏出来，两个人的裤子都脏了"},{"n":"fah","f":"pout","l":"casual","t":"推去修车店吧。还有，不准再碰奶奶的摩托车"}]}},{"bg":"night","open":"下雨的夜晚，珐敲了你的房门，雨衣里有一只湿透的小猫在细细地叫","lines":[{"n":"fah","f":"flustered","l":"casual","t":"在桥下捡到的。怎么能丢下它！下这么大的雨！"},{"n":"fah","f":"sad","l":"casual","t":"……珐小时候，也有人在这样的雨夜里，没有丢下珐"}],"q":"小猫钻进珐的衣服里，珐转头看你","good":{"t":"让珐给它取名","then":[{"n":"fah","f":"happy","l":"casual","t":"叫“小虎”。就算小，也要能保护自己，像奶奶说的那样"},{"n":"nar","t":"那一晚珐传来的猫咪贴图，第一次附上了真的照片"}]},"bad":{"t":"说没办法养，送去寺庙吧","then":[{"n":"fah","f":"angry","l":"casual","t":"你说的话，跟丢下珐的那个人一样！"},{"n":"nar","t":"珐抱着小猫回房，两天没回你的讯息"}]},"bold":{"t":"提议叫它“香肠”","win":[{"n":"fah","f":"happy","l":"casual","t":"啊哈哈哈哈！“香肠”！奶奶一定会笑！行！就叫这个！"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"用食物给猫取名！？会被人吃掉啦！"},{"n":"nar","t":"珐自己给它取名“小虎”，一整晚都不让你抱"}]}},{"bg":"kitchen","open":"珐试着照奶奶的食谱从头做香肠，不用现成的肠衣，拳馆厨房的桌上一片狼藉","lines":[{"n":"fah","f":"angry","l":"casual","t":"怎么全都破了！奶奶一次做一百根，一根都没破过！"},{"n":"fah","f":"sad","l":"casual","t":"珐看奶奶做了一辈子，自己却从来没动过手"}],"q":"珐把破得最少的一根香肠递给你尝","good":{"t":"帮忙把珐记得的食谱一样一样写下来","then":[{"n":"fah","f":"happy","l":"casual","t":"蒜头要再多！还有奶奶会晒一整天太阳！我完全忘了！"},{"n":"nar","t":"第二次味道还是不一样，不过接近了。珐把食谱本收在枕头底下"}]},"bad":{"t":"说买现成的香肠就好","then":[{"n":"fah","f":"angry","l":"casual","t":"那就不是奶奶的了！"},{"n":"nar","t":"珐把围裙丢给你，一个人做到半夜"}]},"bold":{"t":"尝了一口，老实说跟奶奶的味道还是不一样","win":[{"n":"fah","f":"happy","l":"casual","t":"对！还是不一样！你舌头很灵嘛！那每次都来帮珐试吃！"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"我知道！不用你说！不然你自己做做看！"},{"n":"nar","t":"珐关掉炉火，走出了厨房"}]}},{"bg":"temple","open":"奶奶希望珐去刺一个龙达的油刺经文当护身符。不用墨，用草药油刺，刺完也看不见图案。珐跟龙达约好了，却在僧房门口僵住了","lines":[{"n":"fah","f":"flustered","l":"casual","t":"……珐才不是怕针呢！"},{"n":"fah","f":"sad","l":"casual","t":"第一次刺老虎的时候，奶奶一直握着珐的手……这次奶奶膝盖不好，来不了"}],"q":"珐把手伸出一半，又缩了回去","good":{"t":"刺的时候，一直握着她的手","then":[{"n":"fah","f":"happy","l":"casual","t":"你的手比奶奶的大，不过一样暖"},{"n":"nar","t":"龙达说，这次的人完全没有动，所以每一条线都刺得端端正正"},{"n":"fah","f":"flustered","l":"casual","t":"一条线都看不见，不过珐知道它就在这里"}]},"bad":{"t":"录下珐痛得龇牙咧嘴的影片来取笑","then":[{"n":"fah","f":"angry","l":"casual","t":"马上给我删掉！"},{"n":"nar","t":"珐乱动起来，龙达只好中途停手"}]},"bold":{"t":"刺的时候一直讲笑话给她听","win":[{"n":"fah","f":"happy","l":"casual","t":"啊哈哈，不要讲了！笑到都忘记痛了！"},{"n":"nar","t":"龙达骂了你们两个，自己却在偷笑"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"不要讲话！经文会刺歪啦！"},{"n":"nar","t":"龙达把你赶出去，叫你在外面等"}]}},{"bg":"camp","open":"大赛之前，珐拿着对手的统计文件来找你，表情像是要跟你借钱","lines":[{"n":"fah","f":"flustered","l":"casual","t":"……这些数字怎么看，教我。珐可从来没求过人哦，这是第一次"},{"n":"fah","f":"pout","l":"casual","t":"没去问琳，是因为……想要你教。没有别的理由！"}],"q":"珐把文件递出来，不肯跟你对上眼","good":{"t":"用香肠代替数字，一点一点教她","then":[{"n":"fah","f":"happy","l":"casual","t":"刺拳六十根香肠，被踢中三根香肠！懂了！琳为什么不这样教我！"},{"n":"nar","t":"那一晚，珐第一次把文件读到最后"}]},"bad":{"t":"说琳比较清楚，去问琳吧","then":[{"n":"fah","f":"sad","l":"casual","t":"……行。以后什么都不求你了"},{"n":"nar","t":"珐把文件放在桌上，走了出去"}]},"bold":{"t":"说照平常那样用心去打就好，数字由自己来看","win":[{"n":"fah","f":"flustered","l":"casual","t":"……珐就是想听这句。珐才不想看什么数字，只要知道有人在看着就好了"}],"lose":[{"n":"fah","f":"angry","l":"casual","t":"珐都特地来求你教了！你觉得珐学不会吗！"},{"n":"nar","t":"珐抢过文件，一个人拿去看了"}]}},{"bg":"camp","open":"旧牛仔外套找不到了。珐若无其事地说：“哦，那件破破烂烂的？珐丢进寺庙的捐衣箱了”","lines":[{"n":"nar","t":"你沉默了很久，然后说，那是猜爷爷的外套"},{"n":"fah","f":"angry","l":"casual","t":"珐又不知道！破成那样，谁知道是重要的东西啊！"},{"n":"fah","f":"sad","l":"casual","t":"……珐把你重要的东西弄丢了"}],"q":"珐咬着嘴唇，盯着地板","good":{"t":"邀她一起去寺庙找","then":[{"n":"nar","t":"两个人花了一小时在捐赠衣物堆里翻找，最后珐一把拉出外套，像奖杯一样高高举起"},{"n":"fah","f":"flustered","l":"casual","t":"口袋破了，珐来帮你缝。奶奶教过我……珐会针线活的事，不准告诉别人"}]},"bad":{"t":"严厉地质问，为什么不先问一声","then":[{"n":"fah","f":"angry","l":"casual","t":"就说了不知道嘛！"},{"n":"nar","t":"珐跑了出去，晚上九点满身泥巴地回来，手上拿着那件外套"},{"n":"fah","f":"sad","l":"casual","t":"……珐一个人把整堆都翻过一遍了。对不起"}]},"bold":{"t":"说那就当作赔罪，穿着它跟自己约会","win":[{"n":"fah","f":"flustered","l":"casual","t":"啥！？……穿就穿！太大了，珐整个人都埋在里面了啦！"},{"n":"nar","t":"可是那一晚，珐连吃香肠的时候都没有脱下外套"}],"lose":[{"n":"fah","f":"sad","l":"casual","t":"别开玩笑。那是重要的东西，珐也知道"},{"n":"nar","t":"那天晚上，珐跟你一起在寺庙的衣服堆里翻找，终于找到了。回程一路沉默，到了拳馆门口，才牵起你的手"}]}},{"bg":"night","open":"倾盆大雨中，珐骑着奶奶的摩托车从市场回来，那个速度让站在拳馆门口的你心都凉了","lines":[{"n":"nar","t":"你说，下雨天这样骑太危险了"},{"n":"fah","f":"angry","l":"casual","t":"你又不是珐的奶奶！珐从十三岁就开始骑了！"},{"n":"fah","f":"pout","l":"casual","t":"奶奶都没你这么啰嗦"}],"q":"珐抱着胳膊站着，雨滴从银色的头发上落下来","good":{"t":"拜托她下次买菜骑慢一点，载自己一起去","then":[{"n":"fah","f":"flustered","l":"casual","t":"……行。不过珐不会骑慢车哦。不准抱怨，也不准抱太紧"},{"n":"nar","t":"那一天，珐骑出了这辈子最慢的速度，连走路的人都超过她，她却一句抱怨都没有"}]},"bad":{"t":"没收摩托车钥匙","then":[{"n":"fah","f":"angry","l":"casual","t":"还给我！"},{"n":"nar","t":"隔天，珐为了证明自己不需要摩托车，冒雨走了三公里去市场，回来后打了一整晚喷嚏"},{"n":"fah","f":"pout","l":"casual","t":"……哈啾！……才不是因为你！"}]},"bold":{"t":"提议比赛骑自行车去市场，输的人慢速骑车一个月","win":[{"n":"nar","t":"珐笑到踩不动，你大获全胜"},{"n":"fah","f":"pout","l":"casual","t":"行，慢速一个月。不过下个月再比一次！"}],"lose":[{"n":"nar","t":"珐把你远远甩在后面，连背影都看不到了"},{"n":"fah","f":"happy","l":"casual","t":"珐赢了！……不过你要是喘成那样，珐也可以骑慢一点。才不是为了你哦！"}]}}]};
const LV_CARE={"kati":{"bg":"night","open":"你发高烧起不了床，卡蒂端着一碗热粥坐到床边","lines":[{"n":"kati","f":"happy","l":"casual","t":"这是爷爷的食谱，放了很多姜。我生病的时候，爷爷总是这样煮给我吃"},{"n":"nar","t":"你用沙哑的声音说，小时候爷爷也给自己做过一样的"},{"n":"kati","f":"happy","l":"casual","t":"那我们就是一直吃着同一份食谱的粥长大的，爷爷的孩子呢"}],"a":{"t":"请卡蒂讲爷爷的故事，讲到自己睡着","then":[{"n":"nar","t":"卡蒂讲了三十分钟爷爷砍拳套价钱的故事，还没讲完，你就睡着了"},{"n":"nar","t":"早上，她睡在床边的椅子上，手里还拿着湿毛巾"}]},"b":{"t":"说会传染，叫卡蒂去训练","then":[{"n":"kati","f":"pout","l":"casual","t":"发烧才没胆子传染给我呢，我比较强"},{"n":"nar","t":"她真的去训练了，不过每小时都回来量一次体温，一边报告今天沙袋的名字叫“发烧”"}]},"close":"三天后烧退了，这次换卡蒂感冒。你照爷爷的食谱煮了粥给她"},"mali":{"bg":"night","open":"半夜，你还在记拳馆的账，快闭上眼时，椰香饼的香味飘进房间","lines":[{"n":"mali","f":"happy","l":"casual","t":"我偷偷借了阿丹姨的炉子。工作到这么晚的人，需要甜甜的东西"},{"n":"nar","t":"你对着一堆账单叹气，说不知道爷爷是怎么打理整间拳馆的，自己连一本账都搞不定"},{"n":"mali","f":"flustered","l":"casual","t":"爷爷也不是一个人顾着拳馆呀，有丹师傅，也有阿丹姨帮忙……现在，你有茉莉嘛～"}],"a":{"t":"吃椰香饼的时候，请茉莉帮忙揉肩膀","then":[{"n":"mali","f":"happy","l":"casual","t":"你的肩膀硬得像沙袋一样。在家的时候，茉莉每晚都帮妈妈揉肩，手艺很好吧"},{"n":"nar","t":"账本最后一页还没写完，你就趴在桌上睡着了，身上盖着茉莉的毯子"}]},"b":{"t":"邀茉莉一起加总数字","then":[{"n":"mali","f":"flustered","l":"casual","t":"茉莉加得很慢哦，可是很准"},{"n":"nar","t":"账本在半夜两点完成。茉莉在自己加的数字旁边，全都画上了星星"}]},"close":"那天早上，丹师傅发现办公室里有阿丹姨的椰香饼炉子，却假装没看到"},"rin":{"bg":"camp","open":"一整天都对着屏幕，水费、电费、选手的车费，数字就是对不上。琳走过来，默默合上你的笔记本电脑","lines":[{"n":"rin","f":"pout","l":"casual","t":"今天你已经工作十四个小时了，我数过"},{"n":"nar","t":"你说爷爷把这间馆撑了四十年，不能倒在你手里"},{"n":"rin","f":"sad","l":"casual","t":"爷爷留下拳馆，不是为了让你生病。丹师傅说，爷爷走之前只留下一句话：“别让我的孙辈忙到忘了吃饭”"}],"a":{"t":"跟琳去吃饭，然后回去睡觉","then":[{"n":"nar","t":"琳帮你点了两盘，盯着你直到吃完"},{"n":"rin","f":"flustered","l":"casual","t":"数字明天还在，可是你也得在。后者比较重要"}]},"b":{"t":"请琳帮忙看三十分钟数字，保证之后就停手","then":[{"n":"nar","t":"琳十分钟就找到了错误，你少写了一位数"},{"n":"rin","f":"happy","l":"casual","t":"还剩二十分钟，刚好够吃冰淇淋。我已经订好店了"}]},"close":"那一晚，琳在你手机上设了每两小时一次的闹钟，名称是“起来喝水”"},"ploy":{"bg":"night","open":"猜爷爷忌日的夜晚，你在漆黑的拳馆里，望着爷爷挂在墙上的旧拳套。珀洛伊什么都没问，坐到你旁边","lines":[{"n":"ploy","f":"sad","l":"casual","t":"十五岁的时候，爷爷邀请我的那封信，我还没给任何人看过"},{"n":"ploy","f":"sad","l":"casual","t":"爷爷写了好长一段拳馆的事，其中有一行：“从前每到夏天，我孙儿都会从曼谷过来，替孩子们拿手靶，明明自己一拳都不会打。”"},{"n":"ploy","f":"happy","l":"casual","t":"这一行我看了十几年，到今年才知道，那个连手靶都拿不好的孩子就是你"}],"a":{"t":"牵起珀洛伊的手，就这样一起静静坐着","then":[{"n":"nar","t":"两个人就那样坐到外面的路灯熄灭，珀洛伊一次都没有放开手"},{"n":"ploy","f":"flustered","l":"casual","t":"爷爷大概也没想到，那个连手靶都拿不好的孩子，有一天会在这里牵着我的手"}]},"b":{"t":"邀珀洛伊把灯打开，照爷爷教的方式打一套手靶给他看","then":[{"n":"nar","t":"你拿手靶，珀洛伊踢，声音像爷爷还在时那样响遍拳馆"},{"n":"ploy","f":"happy","l":"casual","t":"现在拿得很好了嘛。左手肘稍微斜一点的地方，跟爷爷一模一样"}]},"close":"隔天，珀洛伊把那封信裱了框，挂在爷爷的拳套旁边"},"fah":{"bg":"camp","open":"从外府的拳台淋着雨回来，到早上你发了高烧。珐门也不敲就走了进来，手里拿着保温壶，还有正在视频通话的手机","lines":[{"n":"npc","who":"珐的奶奶","t":"给人家煮加了香茅的姜茶，还有，用薄荷膏抹在后颈上哦"},{"n":"fah","f":"angry","l":"casual","t":"知道啦，奶奶！……你，不准看珐的脸！是奶奶硬逼珐来的！"},{"n":"fah","f":"flustered","l":"casual","t":"……珐生病的时候，奶奶总是这样照顾珐。珐只是照着做而已，才不是在担心你"}],"a":{"t":"拜托珐待到退烧","then":[{"n":"fah","f":"flustered","l":"casual","t":"……行。不过珐只是在打游戏，才不是来照顾你的"},{"n":"nar","t":"每隔三十分钟，珐就把手放在你额头上，然后慌忙把视线转回早就没电的游戏机屏幕"}]},"b":{"t":"告诉奶奶，珐比想象中会照顾人","then":[{"n":"npc","who":"珐的奶奶","t":"从小就很会哦。奶奶生病的时候，她照顾了我整整一个月呢"},{"n":"fah","f":"angry","l":"casual","t":"奶奶！不要讲啦！……我挂了哦！"}]},"close":"烧傍晚就退了。珐把薄荷膏留在你枕边，盖子上用马克笔写着：“珐的，不准弄丢”"}};
const MS_NOTE={"win":"说得好！有效果","lose":"踩得太深了……这次没有效果"};
/* v1.91.4 two-timing route: G.hm = members of the harem (a team where every pair accepted each other) · everyone else you see is still two-timing
   pair understanding G.pairU[pairKey] 0–100 grows through spats, clashes and the Valentine ring · G.pairSt[pairKey] 0..3 (3 = accepted) */
/* v1.91.26 (Man): the harem team is capped to the first five heroines. Anyone who joins the camp later (the regional champions)
   can be loved one-on-one, or seen alongside the team (two-timing), but never joins the team itself. */
const HM_IDS=["kati","mali","rin","ploy","fah"];
const hmOK=k=>HM_IDS.includes(k);
const hmList=G=>{const P=partners(G).filter(hmOK);if(G.hm)return G.hm.filter(k=>P.includes(k));return G.harem?P:[];};
const inHm=(G,id)=>hmList(G).includes(id);
const hmOut=G=>{const H=hmList(G);return partners(G).filter(k=>!H.includes(k));};
function hmSet(G,L){L=[...new Set(L)].filter(k=>hmOK(k)&&isPartner(G,k));if(L.length>=2){if(!G.harem||G.haremAbs==null)G.haremAbs=absWeek(G);G.hm=L;G.harem=true;}else{G.hm=[];G.harem=false;}}
const pairU=(G,a,b)=>(G.pairU||{})[pairKey(a,b)]||0;
const pairSt=(G,a,b)=>(G.pairSt||{})[pairKey(a,b)]||0;
function addU(G,a,b,n){if(!a||!b||a===b)return;const k=pairKey(a,b);G.pairU=G.pairU||{};G.pairU[k]=Math.max(0,Math.min(100,(G.pairU[k]||0)+n));}
const outPairs=G=>{const P=lvPresent(G),o=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(!(inHm(G,P[i])&&inHm(G,P[j])))o.push([P[i],P[j]]);return o;};
/* Valentine ring: the two closest who have not both joined the team */
const valPair=(G,L)=>{for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(!(inHm(G,L[i])&&inHm(G,L[j])))return [L[i],L[j]];return L.slice(0,2);};
const PT_NEED=[15,45,75];
/* v1.91.4: the last talk waits until the pair was caught together on Valentine's and has fought at least twice (spats + the ring) */
const pairF=(G,a,b)=>(G.pairF||{})[pairKey(a,b)]||0;
const pairV=(G,a,b)=>(G.pairV||{})[pairKey(a,b)]||0;
const addF=(G,a,b)=>{const k=pairKey(a,b);G.pairF=G.pairF||{};G.pairF[k]=(G.pairF[k]||0)+1;};
const ptReady=(G,a,b)=>{const st=pairSt(G,a,b);return st<3&&pairU(G,a,b)>=PT_NEED[st]&&(st<2||(pairV(G,a,b)>=PT_CATCH&&pairF(G,a,b)>=PT_FIGHTS));};
let PT_FIGHTS=2,PT_CATCH=2;
const ptPairs=G=>outPairs(G).filter(([a,b])=>ptReady(G,a,b)&&PAIR_TALK[pairKey(a,b)]).sort((x,y)=>pairU(G,y[0],y[1])-pairU(G,x[0],x[1]));
function ptSteps(G){const [a,b]=ptPairs(G)[0]||[];if(!a)return [];const k=pairKey(a,b),st=pairSt(G,a,b),D=PAIR_TALK[k][st];G.ptAbs=absWeek(G);
  const L=x=>({...x,...(x.n!=="nar"?{with:x.n===a?b:a}:{})});
  const good={t:D.good.t,fx:G2=>{G2.pairSt=G2.pairSt||{};G2.pairSt[k]=st+1;addU(G2,a,b,10);add(G2,a,"bond",2);add(G2,b,"bond",2);},then:[...D.good.then.map(L),{n:"nar",t:st+1>=3?PT_NOTE.accept:PT_NOTE.st_up}]};
  const bad={t:D.bad.t,fx:G2=>{if(st>=2)addU(G2,a,b,-25);else{G2.pairSt=G2.pairSt||{};G2.pairSt[k]=st+1;addU(G2,a,b,-5);}},then:[...D.bad.then.map(L),{n:"nar",t:st>=2?PT_NOTE.st_down:PT_NOTE.st_up}]};
  const win=lvRoll(G,23)<.5,bold=D.bold?{t:D.bold.t,bold:1,fx:G2=>{G2.pairSt=G2.pairSt||{};if(win){G2.pairSt[k]=st+1;addU(G2,a,b,15);add(G2,a,"bond",3);add(G2,b,"bond",3);}else if(st>=2)addU(G2,a,b,-15);else{G2.pairSt[k]=st+1;addU(G2,a,b,-5);}},
    then:[...(win?D.bold.win:D.bold.lose).map(L),{n:"nar",t:win?(st+1>=3?PT_NOTE.accept:PT_NOTE.bold_win):(st>=2?PT_NOTE.bold_lose:PT_NOTE.st_up)}]}:null;
  good.ok=1;const O=[good,bad,...(bold?[bold]:[])],r=lvRoll(G,17),sh=O.map((o,i)=>[o,(i*7+Math.floor(r*97))%O.length]).sort((x,y)=>x[1]-y[1]||O.indexOf(x[0])-O.indexOf(y[0])).map(x=>x[0]);
  return [{n:"nar",bg:"camp",t:D.open},...D.lines.map(L),{n:"nar",t:D.q},{choice:sh},...(D.close?[{n:"nar",t:D.close}]:[])];}
/* who can join: with no team yet, an accepted pair forms it · otherwise someone accepted by every member */
const hmJoinable=G=>{if(absWeek(G)-(G.hjNo??-99)<((G.hjNoN||0)>=2?26:13))return null;const H=hmList(G),O=hmOut(G).filter(k=>hmOK(k)&&!isAway(G,k));if(H.length<2){for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++)if(pairSt(G,O[i],O[j])>=3)return {form:[O[i],O[j]]};return null;}
  if(H.some(k=>isAway(G,k)))return null;const n=O.find(k=>H.every(h=>pairSt(G,k,h)>=3));return n?{join:n}:null;};
function hmJoinSteps(G){const J=hmJoinable(G);if(!J)return [];const no=(F)=>({t:F.no,fx:G2=>{G2.hjNo=absWeek(G2);G2.hjNoN=(G2.hjNoN||0)+1;},then:[{n:"nar",t:F.no_r},{n:"nar",t:F.no_note}]});
  if(J.form){const [a,b]=J.form,F=HM_FORM,ok=G2=>{hmSet(G2,[a,b]);};return [{n:"nar",bg:"market",t:F.open},{n:a,f:"flustered",l:"casual",t:F.say[a],with:b},{n:b,f:"flustered",l:"casual",t:F.say[b],with:a},{n:"nar",t:F.q},
    {choice:[{t:F.yes,fx:ok,then:[{n:"nar",t:F.yes_r},{n:"nar",t:F.note}]},{t:F.shy,fx:ok,then:[{n:"nar",t:F.shy_r},{n:"nar",t:F.note}]},no(F)]}];}
  const n=J.join,F=HM_JOIN,H=hmList(G).filter(k=>!isAway(G,k)),sz=Math.min(5,Math.max(3,H.length+1)),V=F.v[sz],bg={3:"river",4:"fair",5:"night"}[sz];
  const ok=G2=>{hmSet(G2,[...hmList(G2),n]);hmList(G2).forEach(k=>add(G2,k,"trust",2));};
  return [{n:"nar",bg,t:V.open},{n,f:"flustered",l:"casual",t:F.newbie[n]},...H.map(k=>({n:k,f:"happy",l:"casual",t:F.welcome[sz][k],with:n})),{n:"nar",t:F.q},
    {choice:[{t:F.yes,fx:ok,then:[{n:"nar",t:V.yes_r},{n:"nar",t:F.note}]},{t:F.shy,fx:ok,then:[{n:"nar",t:F.shy_r},{n:"nar",t:F.note}]},no(F)]}];}
/* v1.91.4: silly squabbles for pairs that already accepted each other (same team, accepted, or both maxed and done fighting) — no closeness lost */
const sillyPairs=G=>{const P=lvPresent(G),o=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];
  if((inHm(G,a)&&inHm(G,b))||pairSt(G,a,b)>=3||(bondTot(G.F[a])>=100&&bondTot(G.F[b])>=100&&pairF(G,a,b)>=PT_FIGHTS))o.push([a,b]);}return o;};
function sillySteps(G){const Q=sillyPairs(G),[a,b]=Q[Math.floor(lvRoll(G,41)*Q.length)]||[];if(!a)return [];G.sillyAbs=absWeek(G);const D=SILLY[(G.sillyN=(G.sillyN||0)+1)%SILLY.length];
  const side=(x,y)=>({t:`站在她这边：${G.F[x].name}`,fx:G2=>{add(G2,x,"bond",1);},then:[{n:x,f:"happy",l:"casual",t:SILLY_WIN[x],with:y},{n:y,f:"pout",l:"casual",t:SILLY_LOSE[y],with:x}]});
  return [{n:"nar",bg:"camp",t:D.open},{n:a,f:"pout",l:"casual",t:D.say[a],with:b},{n:b,f:"pout",l:"casual",t:D.say[b],with:a},
    {choice:[side(a,b),side(b,a),{t:D.silly,fx:G2=>{add(G2,a,"bond",1);add(G2,b,"bond",1);},then:[{n:"nar",t:D.silly_r}]}]},{n:"nar",t:SILLY_NOTE}];}
/* v1.91.15: two small-spat stories per girl join the one-love pool, played between the older ones; msDone tracks which were seen (old saves: the first msN) */
const MS_ORDER=[0,1,5,2,3,6,4];
function msNext(G,id){G.msDone=G.msDone||{};let D=G.msDone[id];if(!D){const n=(G.msN||{})[id]||0;D=G.msDone[id]=[...Array(n).keys()];}
  const i=MS_ORDER.find(x=>x<MONO_STORY[id].length&&!D.includes(x));return i==null?-1:i;}
function msSteps(G){const id=monoOf(G);if(!id)return [];G.msN=G.msN||{};const i=msNext(G,id),D=MONO_STORY[id][i];if(!D)return [];G.msAbs=absWeek(G);
  const L=x=>x,win=lvRoll(G,29)<.5,next=G2=>{G2.msN=G2.msN||{};G2.msN[id]=(G2.msN[id]||0)+1;G2.msDone=G2.msDone||{};(G2.msDone[id]=G2.msDone[id]||[]).push(i);};
  const good={t:D.good.t,ok:1,fx:G2=>{next(G2);add(G2,id,"bond",4);add(G2,id,"trust",2);},then:D.good.then.map(L)};
  const bad={t:D.bad.t,fx:G2=>{next(G2);add(G2,id,"bond",-2);},then:D.bad.then.map(L)};
  const bold={t:D.bold.t,bold:1,fx:G2=>{next(G2);if(win){add(G2,id,"bond",6);add(G2,id,"trust",3);}else add(G2,id,"bond",-1);},then:[...(win?D.bold.win:D.bold.lose).map(L),{n:"nar",t:win?MS_NOTE.win:MS_NOTE.lose}]};
  const O=[good,bad,bold],r=Math.floor(lvRoll(G,31)*6),P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]][r];
  return [{n:"nar",bg:D.bg,t:D.open},...D.lines,{n:"nar",t:D.q},{choice:P.map(x=>O[x])}];}
/* v1.91.15: once per girl on any lover route — the manager (Grandpa Chai's grandchild) is sick or worn out and she looks after him; 8+ weeks after she became a lover */
function careCand(G){const D=G.careDone||{},w=absWeek(G);G.careSeen=G.careSeen||{};
  return lovList(G).filter(g=>G.F&&G.F[g]&&LV_CARE[g]&&!D[g]&&!isAway(G,g)).filter(g=>{if(G.careSeen[g]==null)G.careSeen[g]=w;return w-G.careSeen[g]>=8;});}
function careSteps(G){const C=careCand(G);if(!C.length)return [];const g=C[Math.floor(lvRoll(G,47)*C.length)],D=LV_CARE[g];G.careAbs=absWeek(G);
  const fx=G2=>{G2.careDone=G2.careDone||{};G2.careDone[g]=1;add(G2,g,"bond",3);add(G2,g,"trust",2);};
  return [{n:"nar",bg:D.bg,t:D.open},...D.lines,{choice:[{t:D.a.t,fx,then:D.a.then},{t:D.b.t,fx,then:D.b.then}]},{n:"nar",t:D.close}];}
/* v1.91.4: old saves count what already happened — past spats as fights + understanding, past Valentine catches (max 2) for every current pair, +10 if they already said "I love everyone" */
function ptFix(G){if(G.ptInit)return;G.ptInit=1;if(G.pairF||G.pairU||G.pairV)return;const P=partners(G),sd=G.spatDone||{},vc=Math.min(2,G.valCaught||0);
  for(const x of P)for(const y of P){if(x>=y)continue;const k=pairKey(x,y),n=sd[k]||0,u=Math.min(70,n*10+vc*10+(G.haremOK&&!G.harem?10:0));
    if(n){G.pairF=G.pairF||{};G.pairF[k]=n;}if(vc){G.pairV=G.pairV||{};G.pairV[k]=vc;}if(u){G.pairU=G.pairU||{};G.pairU[k]=u;}}}
function hmFix(G){ptFix(G);if(G.hmInit)return;G.hmInit=1;if(G.harem&&!G.hm){const P=partners(G);hmSet(G,P);G.pairSt=G.pairSt||{};for(const x of P)for(const y of P)if(x!==y)G.pairSt[pairKey(x,y)]=3;}}
const ringTaunt=(G,me,other)=>{const P=pairOf(me,other);return (P&&P.ring[me])||vx(G,me,FIGHT_TAUNT);};
// a pair already argued once — later spats use a short line each
const SPAT_AGAIN={kati:"又是这件事！我不会让步哦！",mali:"茉莉有好好说过了！可是都没有人听！",rin:"我记录下来了，这个月是第三次",
  ploy:"我不想吵架。不过我不会退",fah:"又来了！珐都吵腻了！……不过还是要吵！",baibua:"又是以前的事……我不会让步的",tabtim:"又是那件事！塔婷可不会退哦！",alicia:"Again？我没空像重播同一段影片一样吵架",chaba:"……同一件事。不退",pailin:"这件事已经讨论过三次，结论不变",prod_B:"这件事说过了，不重复",lada:"又为同样的事吵架？好无聊～……不过我不让哦"};
const SIDE_WIN={kati:"……看吧，经理站在我这边",mali:"太好了！经理最懂茉莉了～",rin:"谢谢你，我的数据又是正确的",ploy:"谢谢……我没拜托你站我这边，不过，我很高兴",fah:"哈！谁对谁错，大家都知道吧！",baibua:"谢谢你……我就知道经理会懂",tabtim:"你看你看！经理替塔婷说话了！真的多谢啦",alicia:"Thank you。你站在哪一边，我不会忘记",chaba:"……谢啦",pailin:"谢谢你，我的数据没有错",prod_B:"……谢谢。没想到你会选我这边",lada:"选了我呀……虽然我早就知道"};
const SIDE_LOSE={kati:"……好，我知道了",mali:"啊……好，是茉莉不对呢",rin:"了解，这件事我不会再提",ploy:"原来是这样。我记住了",fah:"哼！行啊！我才没有受伤呢！",baibua:"……好，知道了",tabtim:"……嗯，塔婷知道了",alicia:"……知道了，不用解释",chaba:"……知道了",pailin:"了解，我会再检视一次",prod_B:"……知道了",lada:"……哎呀，不选我？我会记住的"};
const CLASH_ASK={kati:"今晚要不要去寺里拜拜？灯光特别漂亮",mali:"今晚卡拉OK半价！一起去吧～",rin:"今晚我订了茶馆的位子，七点整",
  ploy:"今晚有空。要不要去河边散步？",fah:"今晚坐后座去吃香肠！不准拒绝！",baibua:"今晚寺庙广场有夜市，我想带你去吃咖喱面",tabtim:"今晚庙会有莫兰表演哦，经理要不要跟塔婷坐第一排？",alicia:"今晚我在屋顶直播，想请你坐在镜头外面……只要坐着就好",chaba:"……今晚坐船去看鱿鱼。来吗？",pailin:"今晚八点到十点我有空。体育馆旁边那家安静的咖啡馆，要去吗？",prod_B:"……今晚风很凉。我要去拳馆后面的河边坐，有空就来",lada:"今晚我闲得很……陪我玩一下嘛。不来会后悔哦～"};
const CLASH_YES={kati:"你真的来了！……我还以为你会去别处",mali:"太好了！第一首要合唱哦！",rin:"准时。我喜欢",ploy:"你选了我，我很高兴",fah:"哈！珐就知道你会选珐！",baibua:"真的来了！……我先占好位子了哦",tabtim:"真的来了！啊哈哈，塔婷先铺好草席了",alicia:"准时。Good。今晚的内容不用剪辑了",chaba:"……快上船，潮水正好",pailin:"正好在我计算的时间到呢……我很高兴",prod_B:"……真的来了。可以坐这里",lada:"真的来了呀～好乖好乖"};
const CLASH_NO={kati:"没关系，拜拜我一个人也能去",mali:"啊……你忙呀。那茉莉一个人唱",rin:"我已经取消预约了",ploy:"知道了",fah:"哼！忙就忙，随便你！",baibua:"没关系，咖喱面我一个人也能吃",tabtim:"没关系！塔婷一个人去台前跳舞，啊哈哈",alicia:"Okay。我一个人也能直播，习惯了",chaba:"……忙就算了",pailin:"了解，那两个小时我拿来看影片",prod_B:"……知道了",lada:"不来呀……真可惜。下次吧～"};
const CLASH_V={"kati":[["寺庙后面的市场今晚开到十点。我想带你去吃爷爷喜欢的泰式可丽饼","店还开着！快点，最后一盘了！","最后一盘泰式可丽饼，那我一个人吃掉咯"],["今晚县体育馆有比赛，我拿到两张免费票","是台边的位子耶！选手的汗都飞到我身上了！","另一张票，我送给体育馆门口的小孩了"],["我练好新招式了，想第一个给你看。今晚，拳台上","看好哦！……怎么样，爷爷一定会喜欢","没关系，我给丹师傅看过了"],["雨停了，要不要到屋顶看星星？那是拳馆的VIP席哦","星星比平常多，我觉得是因为你来了才出来的","我一个人在看星星，今年星星好少哦"]],"mali":[["市场口的煎饼大叔开新店了～我们去当第一个客人吧！","第一个客人免费加蛋～两颗蛋！","茉莉一个人当第一个客人啦～"],["妈妈从猜也寄来鱼干，今晚茉莉炸给你吃","多吃一点哦。妈妈说，要好好对待茉莉喜欢的人","鱼干炸好了……我分给全馆吃咯"],["茉莉要拍新的舞蹈影片，经理不一起跳，播放量就上不去啦！","你整首歌都没跟上拍子哦～不过播放量真的涨了！","茉莉一个人跳了……播放量也还不错哦"],["今晚寺里有露天电影～茉莉已经铺好草席占位子了！","这张草席是只有我们两个的哦～不让别人坐","茉莉一个人看到最后，是很悲伤的故事"]],"rin":[["大学图书馆开到晚上九点。我想给你看1987年的泰拳统计书","第84页。你看，这个数字从来没有人分析过","书我借回来了，一个人也能看"],["今晚我要用计算过的食谱做冬阴汤，需要试吃员","酸60、咸20、辣20……好喝吗？请用数字回答","剩下一锅冬阴汤，我当作数据保存起来"],["我用app找到彗星了，据说今晚九点十二分看得到","九点十二分整……你看！跟数据一样！","彗星准时来了，时间我已经记录下来"],["新开了一家桌游咖啡馆，我想知道你策略游戏有多强","三连败……不过最后一局很可惜。已记录","我改跟店主对战，五胜"]],"ploy":[["我买到末班火车的票了，要不要去吃铁路边的粥","火车一晃，我就在你肩上睡着了……别告诉别人","我一个人坐火车去了，粥很好喝"],["爸爸从呵叻寄来咖啡豆，今晚我自己烘，来闻闻香味吧","很香吧。小时候，爸爸每天早上都这样烘豆子","烘好了，给你留了一包"],["我想试一次夜里跑山，帮我计时","比白天快三秒。没有人看得到我累的样子，就不用硬撑","我自己计时了，没关系"],["听说转角的青木瓜沙拉店今晚是最后一天，阿姨要回乡下了。要不要一起去吃","阿姨说，三年来总是一个人来吃的我，第一次带了人来","我一个人去跟阿姨道别了"]],"fah":[["听说后山的瀑布现在是一年里水最多的时候！骑车去！","冷死人了！可是很漂亮吧！对吧！对吧！","瀑布很漂亮……一个人看也是"],["有新开的香肠店要跟奶奶的食谱较劲！得去分个高下！","比不上奶奶的食谱！珐就知道！……不过你全吃光了耶","珐吃过了！比不上奶奶！不用担心！"],["今晚要洗奶奶的摩托车，需要一个人拿水管！","你敢泼珐！……行！泼水大战！","洗好了。水管珐自己也拿得动"],["珐一整天都踢不中手靶！来帮珐拿手靶！今晚！","踢中了！看到没！？是因为你帮珐拿手靶！","踢中了！手靶珐自己也拿得了！……才怪，不过反正做到了！"]]};
const SPAT_V={"kati":["又来了！都数不清是第几次了！","我不想吵架……可是今天也不会让步","经理，你笑什么！我是认真的！"],"mali":["茉莉每次都笑着过去了！可是这次不笑了！","为什么每次都是茉莉要让！","我要告诉妈妈……不对，妈妈还不知道茉莉在打泰拳"],"rin":["这是第几次吵架了呢，我有表格","我的数据是正确的。我的感情……还没分析","争论陷入循环了，得有人先跳出循环"],"ploy":["趁我还好好说话的时候听进去，别逼我用队长的身份讲","这件事我不退，就算对方是你也一样","……都这个年纪了，为什么还得为这种事吵架"],"fah":["珐还没完！昨天的事还没完呢！","这次要是珐输了，下次绝对赢回来！","不用拦！珐吵架比打架还厉害！"]};
const CLASH_OPEN=["星期五傍晚，两则讯息同时传来，约的是一模一样的时间","星期六晚上，手机连续震了两次。两个名字、两个邀约、同一个时间","傍晚训练后，房门上贴了两张纸条，字迹不同，约的时间却一样","午休时，两个人从不同方向同时走来，同时开了口","雨刚停，两则讯息相隔不到一秒送到"];
const SILLY=[{"open":"晚餐时，烤猪肉串只剩最后一串，两只手同时伸了过去","say":{"kati":"是我先看到的！我从第三串就开始数了！","mali":"是茉莉烤的耶～烤的人应该拿最后一串！","rin":"我才吃了两串，全员平均是三串半","ploy":"今天我练得比较重，需要更多蛋白质","fah":"最后一串是珐的！谁碰我就踢谁！"},"silly":"折成两半，自己吃掉中间那段","silly_r":"两个人默默看着你吃掉中间，互看一眼，然后同时猛拍你的胳膊"},{"open":"共用的休息室又闷又热，一支空调遥控器在25度和27度之间抢来抢去","say":{"kati":"27度！爷爷说空调太冷会伤身体！","mali":"25度～。猜也比这里还热，茉莉偶尔也想冷一下嘛！","rin":"最适合肌肉恢复的温度是26度，两个人都错了","ploy":"几度我都能睡，可是我睡着的时候不准碰遥控器","fah":"18度！要冰冰凉凉！盖毯子不就好了！"},"silly":"关掉空调，打开会摇头的电扇对着两个人吹","silly_r":"电扇左右摇着头，两个人鼓着脸等风，等着等着就一起在沙发上睡着了"},{"open":"出发去别县拳台前，两个人一左一右抓着拳馆面包车副驾驶座的门","say":{"kati":"我会晕车！得坐前面！","mali":"茉莉要帮司机大哥放音乐～得坐前面！","rin":"我需要看地图，这辆车的GPS每次都偏三百米","ploy":"我最年长，前面是我的位子","fah":"珐腿很长！后面放不下！"},"silly":"自己坐前面，让两个人并排坐后面","silly_r":"一路上，后面两个人轮流踢你的椅背。可是回程时，她们靠着肩膀睡着了"},{"open":"一只棕色小狗在拳馆门口睡了三天，两个人为了取名争执不下","say":{"kati":"叫“糯米”！颜色就像芒果糯米饭！","mali":"叫“椰香饼”～。圆滚滚又暖暖的，一模一样！","rin":"叫“变数”，因为还不确定它会不会一直在","ploy":"叫“队长”，它每晚都帮我们守门","fah":"叫“香肠”！……知道已经给猫取过了，狗也叫这个有什么关系！"},"silly":"两个名字都叫叫看，看它对哪个回头","silly_r":"小狗从两个人面前直接走过，躺在你的脚上。两个人一致同意叫它“小经理”"},{"open":"从拳台回来的面包车上，两个人在抢谁的手机连车上音响","say":{"kati":"要听乡村歌！爷爷每次赢了都在车上放这首！","mali":"要舞曲啦～赢了就要跳舞！不准放悲伤的歌！","rin":"我做了配合赛后心跳的歌单，从快歌排到慢歌","ploy":"爸爸喜欢的老歌。1997年以后的歌我不听","fah":"摇滚！开大声！窗户也打开！"},"silly":"关掉音乐，邀大家一起唱一首从没有人写过的拳馆之歌","silly_r":"即兴歌词里全是“诗里猜”和“烤肉火锅”，可是大家唱到拳馆，嗓子都哑了"},{"open":"星期天早上，你在炉子前煎荷包蛋，后面两个人在争论","say":{"kati":"蛋黄要流心的才行！戳破流到饭上才好吃！","mali":"边边要脆脆的～像蕾丝那样！","rin":"请煎到全熟，生蛋有0.03%的沙门氏菌风险","ploy":"两颗荷包蛋，几分熟都行，我饿了","fah":"煎蛋卷！干吗是荷包蛋啦！"},"silly":"煎一颗大大的，一半流心一半全熟，让两个人分","silly_r":"那颗蛋的样子是全世界最怪的，可是两个人干干净净地分着吃完，还要求再来一颗"}];
const SILLY_WIN={"kati":"看吧！我就说我对！","mali":"太好了～经理站在茉莉这边！","rin":"数据可以佐证","ploy":"谢谢，下次请你吃饭","fah":"哈！赢了！"};const SILLY_LOSE={"kati":"不公平！……不过，算了啦","mali":"我只闹五分钟别扭，就五分钟","rin":"我会把异议记录下来","ploy":"这次我让，下次不会了","fah":"给我记住！下次珐会还回来！"};const SILLY_NOTE="这种无聊小事可以吵一整年 · 谁的亲密度都不会减少";
const lvRoll=(G,salt)=>mulberry32(((G.seed||1)*7+absWeek(G)*131+salt)>>>0)();
const lvPresent=G=>partners(G).filter(k=>!isAway(G,k));
/* one spat pair: the two who are not both very close to you — the lowest pair first */
const spatPair=G=>{const P=lvPresent(G);let best=null,inner=null;const need=(a,b)=>pairSt(G,a,b)<3&&pairF(G,a,b)<PT_FIGHTS?0:1;
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],ta=bondTot(G.F[a]),tb=bondTot(G.F[b]);if(ta>=100&&tb>=100&&need(a,b))continue;const both=inHm(G,a)&&inHm(G,b),c={a,b,s:ta+tb,n:need(a,b),inner:both};
    const better=(x,y)=>!y||x.n<y.n||(x.n===y.n&&x.s<y.s);if(both){if(better(c,inner))inner=c;}else if(better(c,best))best=c;}return best||inner;}; /* v1.91.4: pairs not on the same team argue first, the ones still short of fights before the rest; team members only when nobody else is left */
const sideOpts=(a,b,G)=>[{t:`站在她这边：${G.F[a].name}`,fx:G2=>{add(G2,a,"bond",3);add(G2,b,"bond",-5);addU(G2,a,b,4);},then:[{n:a,f:"happy",l:"casual",t:SIDE_WIN[a],with:b},{n:b,f:"sad",l:"casual",t:SIDE_LOSE[b],with:a}]},
  {t:`站在她这边：${G.F[b].name}`,fx:G2=>{add(G2,b,"bond",3);add(G2,a,"bond",-5);addU(G2,a,b,4);},then:[{n:b,f:"happy",l:"casual",t:SIDE_WIN[b],with:a},{n:a,f:"sad",l:"casual",t:SIDE_LOSE[a],with:b}]},
  {t:"两个我都喜欢，别再吵了",fx:G2=>{add(G2,a,"bond",-2);add(G2,b,"bond",-2);addU(G2,a,b,12);},then:[...[a,b].map(k=>{const t=spatLove(G,k);return t?{n:k,f:"pout",l:"casual",t,with:k===a?b:a}:null;}).filter(Boolean),{n:"nar",t:"两个人停止了争吵，可是谁都对你不满意"}]}];
function spatSteps(G){const p=spatPair(G);if(!p)return [];const {a,b}=p,k=pairKey(a,b);G.spatDone=G.spatDone||{};const first=!G.spatDone[k];addF(G,a,b);G.spatDone[k]=(G.spatDone[k]||0)+1;G.spatAbs=absWeek(G);
  const lines=first&&pairOf(a,b)?pairOf(a,b).spat.map(([n,f,t])=>({n,f,l:"casual",t,with:n===a?b:a})):(()=>{const r=(G.spatDone[k]-2)%(1+(SPAT_V[a]||[]).length),t=x=>r&&SPAT_V[x]&&SPAT_V[x][r-1]?SPAT_V[x][r-1]:SPAT_AGAIN[x];return [{n:a,f:"angry",l:"casual",t:t(a),with:b},{n:b,f:"angry",l:"casual",t:t(b),with:a}];})(); /* v1.91.4: repeat spats rotate through 4 lines each */
  return [{n:"nar",bg:"camp",t:`拳馆后面传来争吵声，${G.F[a].name}和${G.F[b].name} 一转头，刚好看见你`},...lines,{choice:sideOpts(a,b,G)},{n:"nar",t:"被支持的一方亲密度 +3，另一方 −5 · 说两个都喜欢则两人都 −2，不过两个人会稍微互相理解"}];}
function clashSteps(G){const Q=outPairs(G),[a,b]=Q[Math.floor(lvRoll(G,9)*Q.length)]||[];if(!a)return [];G.clashAbs=absWeek(G);
  /* v1.91.4: each girl's invitation rotates through 5 versions, the opening line through 5 */G.clashV=G.clashV||{};const V={};for(const x of [a,b]){const r=(G.clashV[x]||0)%5;G.clashV[x]=(G.clashV[x]||0)+1;V[x]=r&&CLASH_V[x]?CLASH_V[x][(r-1)%CLASH_V[x].length]:[CLASH_ASK[x],CLASH_YES[x],CLASH_NO[x]]; /* v1.91.336: Pailin, Baiyok, Lada and the regional four only have one invitation each */}
  const op=CLASH_OPEN[(G.clashN=(G.clashN||0)+1)%CLASH_OPEN.length];
  const go=(x,y)=>({t:`一起去：${G.F[x].name}`,fx:G2=>{add(G2,x,"bond",3);add(G2,y,"bond",-5);addU(G2,x,y,2);},then:[{n:x,f:"happy",l:"casual",t:V[x][1]},{n:"nar",t:`讯息来自 ${G.F[y].name}: "${V[y][2]}"`}]});
  return [{n:"nar",bg:"night",t:op},{n:a,f:"happy",l:"casual",t:V[a][0]},{n:b,f:"happy",l:"casual",t:V[b][0]},
    {choice:[go(a,b),go(b,a),{t:"向两个人道歉，今晚哪里都不去",fx:G2=>{add(G2,a,"bond",-1);add(G2,b,"bond",-1);addU(G2,a,b,5);},then:[{n:"nar",t:"你一整晚独自看着天花板，谁都没有得到什么"}]}]},
    {n:"nar",t:"约会撞期：去赴约的一方亲密度 +3 · 另一方 −5"}];}
const lvBusyWeek=G=>G.lvEvAbs===absWeek(G);
EVENTS.push(
 {id:"lv_clash",look:"casual",bg:"night",when:G=>outPairs(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.clashAbs??-99)>=3&&lvRoll(G,3)<.25,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return clashSteps(G);}},{fx:G=>{delete G.seen.lv_clash;}}]},
 {id:"lv_spat",look:"casual",bg:"camp",when:G=>lvPresent(G).length>=2&&!lvBusyWeek(G)&&absWeek(G)-(G.spatAbs??-99)>=4&&!!spatPair(G)&&!spatPair(G).inner&&lvRoll(G,5)<.2,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return spatSteps(G);}},{fx:G=>{delete G.seen.lv_spat;}}]},
 {id:"lv_care",look:"casual",bg:"camp",pri:18,when:G=>careCand(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.careAbs??-99)>=12&&lvRoll(G,43)<.25,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return careSteps(G);}},{fx:G=>{delete G.seen.lv_care;}}]},
 {id:"lv_silly",look:"casual",bg:"camp",pri:15,when:G=>sillyPairs(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.sillyAbs??-99)>=6&&lvRoll(G,37)<.15,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return sillySteps(G);}},{fx:G=>{delete G.seen.lv_silly;}}]},
 {id:"lv_pt",look:"casual",bg:"camp",pri:20,when:G=>ptPairs(G).length>0&&!lvBusyWeek(G)&&absWeek(G)-(G.ptAbs??-99)>=3,
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return ptSteps(G);}},{fx:G=>{delete G.seen.lv_pt;}}]},
 {id:"lv_ms",look:"casual",bg:"camp",pri:22,when:G=>(G.season||1)>=2&&!!monoOf(G)&&!!MONO_STORY[monoOf(G)]&&((G.msN||{})[monoOf(G)]||0)<MONO_STORY[monoOf(G)].length&&monoWk(G)>=13&&absWeek(G)-(G.msAbs??-99)>=10&&!lvBusyWeek(G)&&!isAway(G,monoOf(G)),
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return msSteps(G);}},{fx:G=>{delete G.seen.lv_ms;}}]},
 {id:"lv_hjoin",look:"casual",bg:"food",pri:60,when:G=>!!hmJoinable(G)&&!lvBusyWeek(G),
  steps:[{inject:G=>{G.lvEvAbs=absWeek(G);return hmJoinSteps(G);}},{fx:G=>{delete G.seen.lv_hjoin;}}]});
// warn before a second "yes"
const cheatWarn=(G,id)=>(partners(G).some(k=>k!==id)||rgLovN(G)>0)?[{n:"nar",t:"⚠ 你已经有恋人了。接受的话就是脚踏多船……这种事，没办法一直瞒下去"}]:[];
const yesTxt=(G,id,t)=>(partners(G).some(k=>k!==id)||rgLovN(G)>0)?t+" （脚踏多船）":t;
const rgLovN=G=>(G&&G.region&&G.region.lov?Object.keys(G.region.lov).length:0)+(typeof xlLovN==="function"?xlLovN(G):0); /* v1.91.122: Baiyok / Pailin count too */ /* v1.91.28: a regional champion you are seeing counts as someone else */
const lovSolo=G=>partners(G).length===1&&!rgLovN(G);
const topLock=(G,id)=>isPartner(G,id)&&partners(G).length+rgLovN(G)>1; /* the top heart scene and the Lv.27/30 chats wait while you see more than one person (harem too) */ /* the lover bonus only holds while you see one person */
// v1.30: lovers get their own dates/scenes; Ploy & Fah make a promise instead (romance with them waits for season 2)
const RIVAL_LOVE=["ploy","fah"];
const LOVER_DATES={"kati": [[{"n": "nar", "t": "星期天早上，卡蒂带你去村尾的寺庙，手里拿着花环，还有爷爷喜欢的绿豆饼", "bg": "camp"}, {"n": "kati", "t": "爷爷，这就是我常跟你说的那个人……今天是以恋人的身份来的哦", "f": "happy", "l": "casual"}, {"n": "kati", "t": "爷爷一定在笑。他以前老是笑我，踢得那么重，交不到男朋友的", "f": "flustered", "l": "casual"}, {"choice": [{"t": "我会好好珍惜您的孙女", "sc": 3, "then": [{"n": "kati", "t": "……你很认真地跟爷爷说了呢。爷爷听到了哦，不可以违约", "f": "flustered", "l": "casual"}]}, {"t": "踢得重是好事，让人安心", "sc": 2, "then": [{"n": "kati", "t": "啊哈哈，爷爷一定会喜欢你", "f": "happy", "l": "casual"}]}]}], [{"n": "nar", "t": "晚上十点，拳馆只亮着一盏灯，卡蒂一个人在踢沙袋", "bg": "gym"}, {"n": "kati", "t": "经理……不对，亲爱的……我还不习惯，要怎么叫你才好？", "f": "flustered", "l": "casual", "bg": "casual"}, {"choice": [{"t": "叫你觉得自在的就好", "sc": 3, "then": [{"n": "kati", "t": "那在拳馆里叫经理，在外面叫亲爱的。工作和感情分开", "f": "happy", "l": "casual"}]}, {"t": "亲爱的也不错", "sc": 2, "then": [{"n": "kati", "t": "……别说那么大声！茉莉还没睡呢！", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "茉莉房间的窗户里，传来咯咯的笑声"}]}]}], [{"n": "nar", "t": "卡蒂带你去市场旁边的旧拳台，那是四十年前猜师傅打过的地方，现在已经没人用了", "bg": "ring"}, {"n": "kati", "t": "听说爷爷就是在这里，当着所有观众的面向奶奶求婚的", "f": "happy", "l": "casual"}, {"n": "kati", "t": "……我没有别的意思哦！只是讲讲而已！", "f": "flustered", "l": "casual"}, {"choice": [{"t": "那总有一天，我们再一起来这里吧", "sc": 3, "then": [{"n": "kati", "t": "……好，说定了哦。今天的事，我会一直记得", "f": "flustered", "l": "casual"}]}, {"t": "爷爷好有胆量", "sc": 2, "then": [{"n": "kati", "t": "就是啊。奶奶说，那时候害羞到想钻到拳台底下，啊哈哈", "f": "happy", "l": "casual"}]}]}]], "mali": [[{"n": "nar", "t": "茉莉把手机递过来，是从猜也打来的视频通话，画面里一位女性背对着海，笑容满面", "bg": "camp"}, {"n": "mali", "t": "妈妈，这个人……是茉莉的对象！还有，妈妈后面那只是小铜，快打招呼", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "茉莉的妈妈用南部方言讲了一大串，你只听懂一句：“吃饱了没？”"}, {"choice": [{"t": "吃过了！谢谢您把茉莉教得这么好", "sc": 3, "then": [{"n": "mali", "t": "妈妈哭了！她说过年一定要来家里", "f": "happy", "l": "casual"}]}, {"t": "对小铜挥手", "sc": 2, "then": [{"n": "mali", "t": "小铜在摇尾巴！它好像喜欢你，第一关通过！", "f": "happy", "l": "casual"}]}]}], [{"n": "nar", "t": "茉莉照以前说的订了最大间的卡拉OK包厢，来的却只有两个人", "bg": "night"}, {"n": "mali", "t": "对唱哦！不准逃避高音！", "f": "happy", "l": "casual"}, {"choice": [{"t": "用尽全力唱", "sc": 3, "then": [{"n": "nar", "t": "两个人把乡村歌唱得太投入，店员三次敲门请你们小声一点"}, {"n": "mali", "t": "这是茉莉人生最棒的夜晚！", "f": "happy", "l": "casual"}]}, {"t": "说比较想听她唱", "sc": 2, "then": [{"n": "mali", "t": "那这首歌，茉莉只唱给你一个人听……要好好听哦", "f": "flustered", "l": "casual"}]}]}], [{"n": "nar", "t": "茉莉带你去市场后面的一间小椰香饼店，就像她说总有一天要自己开的那种店", "bg": "food"}, {"n": "mali", "t": "茉莉想了新的店名。想把“冠军椰香饼”改成“我们的椰香饼”", "f": "happy", "l": "casual"}, {"n": "mali", "t": "……“我们”就是你和茉莉哦。如果你愿意的话", "f": "flustered", "l": "casual"}, {"choice": [{"t": "洗烤模的活儿我来", "sc": 3, "then": [{"n": "mali", "t": "说定了！约好了哦，一辈子的洗烤模担当！", "f": "happy", "l": "casual"}]}, {"t": "我觉得以前的名字也不错", "sc": 2, "then": [{"n": "mali", "t": "那就叫“我们的冠军椰香饼”，两个合在一起吧～", "f": "happy", "l": "casual"}]}]}]], "rin": [[{"n": "nar", "t": "琳三天前就传来行程表文件，主旨是“第1次约会（正式）”，精细到以分钟计", "bg": "cafe"}, {"n": "rin", "t": "14:00 喝茶、14:20 闲聊、14:35 牵手（如果合适）……我预留了十分钟余裕", "f": "flustered", "l": "casual"}, {"choice": [{"t": "现在几点了", "sc": 3, "then": [{"n": "rin", "t": "……刚好14:35", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "琳分秒不差地把手放到了桌上"}]}, {"t": "要不要丢开行程表一天试试？", "sc": 2, "then": [{"n": "rin", "t": "没有行程……好，我试试看。心跳要是超出预期，由你负责", "f": "flustered", "l": "casual"}]}]}], [{"n": "nar", "t": "琳戴着圆框眼镜来晨练，全馆安静了五秒", "bg": "camp"}, {"n": "rin", "t": "……请不要那样盯着看。我只是根据以前收集的数据选的，因为有人喜欢圆框", "f": "flustered", "l": "casual"}, {"choice": [{"t": "最适合你了", "sc": 3, "then": [{"n": "rin", "t": "已记录。满意度100%……也包括我自己的", "f": "happy", "l": "casual"}]}, {"t": "喜欢圆框的是谁来着", "sc": 2, "then": [{"n": "rin", "t": "……请别装不记得，这笔数据的来源就是你", "f": "flustered", "l": "casual"}]}]}], [{"n": "nar", "t": "星期五晚上，琳在分析室的电脑前画着什么图表", "bg": "night"}, {"n": "rin", "t": "这是我转来诗里猜后的幸福度图表，纵轴是幸福度，横轴是周", "f": "happy", "l": "casual"}, {"n": "rin", "t": "图表上升最多的那一周……是你接受我的那一周。数据不会说谎", "f": "flustered", "l": "casual"}, {"choice": [{"t": "那以后也让它一直往上升吧", "sc": 3, "then": [{"n": "rin", "t": "很好的目标，我会每周追踪进度", "f": "happy", "l": "casual"}]}, {"t": "很漂亮的图表", "sc": 2, "then": [{"n": "rin", "t": "……你是在称赞图表，还是在称赞我？请说清楚", "f": "flustered", "l": "casual"}]}]}]]};
const LOVER_WK=[1,4,8];
const PROMISE_EVENTS={"ploy": [{"n": "ploy", "t": "我们在不同的拳馆，而且在拳台上，我绝对不会手下留情", "f": "flustered", "l": "casual"}, {"n": "ploy", "t": "我对你是什么心情，我自己知道……可是现在说出口，我跟卡蒂每一次交手，每一拳都会变得不纯粹", "f": "sad", "l": "casual"}, {"n": "ploy", "t": "等有一天我不再穿黄金虎的衣服……请再问我一次", "f": "flustered", "l": "casual"}, {"choice": [{"t": "我等那一天", "sc": 3, "then": [{"n": "ploy", "t": "……好。那我会全力去打。这样那天来的时候，就不会有任何遗憾", "f": "happy", "l": "casual"}]}, {"t": "在拳台上也要全力以赴哦", "sc": 2, "then": [{"n": "ploy", "t": "当然。这是现在的我，唯一能向你表示敬意的方式", "f": "happy", "l": "casual"}]}]}], "fah": [{"n": "fah", "t": "听好了，珐只说一次。敢笑就真的揍你", "f": "flustered", "l": "casual"}, {"n": "fah", "t": "……珐喜欢你。不过不准回答！现在绝对不准回答！", "f": "flustered", "l": "casual"}, {"n": "fah", "t": "珐还在黄金虎，你是敌对拳馆的经理。在珐赢过珀洛伊姐之前，这件事不准提！……之后再说", "f": "pout", "l": "casual"}, {"choice": [{"t": "知道了，我等你", "sc": 3, "then": [{"n": "fah", "t": "……好！别忘了哦，珐也会写在笔记本上！", "f": "flustered", "l": "casual"}]}, {"t": "那得快点赢过珀洛伊才行", "sc": 2, "then": [{"n": "fah", "t": "当然！！你果然最懂珐了……啊，刚才那句我没说！", "f": "happy", "l": "casual"}]}]}]};
const LOVER_FINAL={"kati": [{"n": "nar", "t": "决赛前的休息室，卡蒂默默缠着缠手带，右手微微颤抖"}, {"n": "kati", "t": "经理，右手的缠手带，可以帮我缠吗？今天，我想拜托你", "f": "flustered", "l": "casual", "bg": "fight"}, {"n": "nar", "t": "你一圈一圈地缠着，外面的欢呼声隔着墙传来"}, {"n": "kati", "t": "已经不抖了……一边胸口有爷爷，另一边有你。我不怕了", "f": "happy", "l": "casual", "bg": "fight"}], "mali": [{"n": "nar", "t": "茉莉在休息室门口跳绳，小声哼着乡村歌来放松紧张"}, {"n": "mali", "t": "经理～可以抱一下吗？充电的抱抱，三秒就好", "f": "flustered", "l": "casual", "bg": "fight"}, {"n": "nar", "t": "三秒变成了十秒，丹师傅大声咳了一下"}, {"n": "mali", "t": "充电完成！珐，茉莉来啦！", "f": "happy", "l": "casual", "bg": "fight"}], "rin": [{"n": "nar", "t": "决赛之前，琳没有拿平常那种厚厚的文件，而是递给你一张折得小小的纸"}, {"n": "rin", "t": "比赛计划在给丹师傅的文件里。这个……不是计划", "f": "flustered", "l": "casual"}, {"n": "nar", "t": "纸上用工整的字写着：“不管结果如何，我都会跟你站在同一个角落”"}, {"n": "rin", "t": "看完请马上收起来，禁止念出声", "f": "flustered", "l": "casual"}]};
const LOVER_END={"kati": [{"n": "kati", "t": "……还有，明年我想再带你去爷爷的旧拳台一次，以爷爷再也不用担心的两个人的身份", "f": "flustered", "l": "casual"}], "mali": [{"n": "mali", "t": "妈妈说家里又多了一个人睡的地方，过年一起去吧～", "f": "flustered", "l": "casual"}], "rin": [{"n": "rin", "t": "我把文件改名了，从“诗里猜拳馆三年计划”改成“我们的三年计划”", "f": "flustered", "l": "casual"}]};
const PROMISE_END={"ploy": [{"n": "nar", "t": "分别时，珀洛伊慢慢解下缠手带，放在你手上"}, {"n": "ploy", "t": "这个，请替我保管。等我不再穿黄金虎衣服的那天，我会来跟答案一起要回来", "f": "flustered", "l": "casual"}], "fah": [{"n": "fah", "t": "珐的笔记本，那一页还翻开着呢。别以为珐忘了！", "f": "pout", "l": "casual"}]};
// choices inside these scenes: {t,sc,then} → {t,fx,then} (sc only adds to the date score)
function lvSteps(arr,D,G,id,promise){return arr.map(x=>x.choice?{choice:x.choice.map(o=>({t:o.t,fx:G2=>{if(D)D.score+=o.sc;if(promise){if(G2.mono&&G2.mono.id!==id)delete G2.mono;G2.promise=G2.promise||{};G2.promise[id]=G2.week;add(G2,id,"trust",3);}},then:o.then}))}:x);}
const LOVE_AGAIN={kati:"经理……那天的事，我没有忘记。不是在等新的答案……其实，有一点点在等",
  mali:"茉莉那天说的话……现在也是一样的心情，只是没有勇气再说一次",
  rin:"我重新检视过你那天的回答。我的结论不变。不过除非你先开口，我不会再问了",
  ploy:"那天，你好好地回答了我。那个答案我尊重……可是我的心情，还在同一个地方",
  fah:"那天的事给我忘掉！……忘不掉的话，也行啦。珐也还没忘"};
const LOVE_NO={kati:"……嗯，我知道了。谢谢你清楚地回答我。明天我也还是你的选手",mali:"没事！我还在这间拳馆，以后也是同一队的",
  rin:"了解。有新数据就修正模型，仅此而已",ploy:"知道了。拳台上见",fah:"哈！……行啦行啦。不过在拳台上珐可不会手下留情！"};
/* v1.91.475 (Man): the friendship route's big moment — at closeness 75 + trust 40 she asks for a promise to walk the road together, instead of confessing.
   Both answers keep the promise; it lights 🤝 on her ladder, trust +5, morale +10. */
const PACT_EVENTS={
 kati:[{n:"nar",t:"晚上十点，拳馆的屋顶上，看得见清迈市区的灯火和素贴山。卡蒂抱着膝盖坐在你旁边"},
  {n:"kati",f:"sad",t:"经理，我以前每晚练习，是因为害怕一停下来，一切又会消失。拳馆也好，人也好……就像那一晚一样"},
  {n:"kati",f:"happy",t:"可是你回来了。那年夏天，你把我弄进水沟后就回曼谷去了，这次你回来，而且哪儿都没去"},
  {n:"kati",f:"flustered",t:"可以跟我约定一件事吗？我每一场都会全力去打，所以你也要留在这里。我们一起走到对岸吧"}],
 mali:[{n:"nar",t:"茉莉把什么东西藏在背后，是茉莉花手环，编得密密实实，香味飘满整个阳台"},
  {n:"mali",f:"happy",t:"茉莉自己编的哦。虽然从五岁就开始编了，不过这个花了我这辈子最久的时间～"},
  {n:"mali",f:"flustered",t:"妈妈教过我，花手环要送给希望一直陪在身边的人。茉莉没有哥哥姐姐，只有弟弟妹妹……我想请你当我的另一个家人"}],
 rin:[{n:"nar",t:"琳给你看平板，那是分析全馆成员的表格，只有一格空着"},
  {n:"rin",f:"happy",t:"那一格是你的。不是我忘了填。你不是变数，你是常数"},
  {n:"rin",f:"flustered",t:"不管比赛结果如何，你都会在那里。人生中能百分之百信任的人，用一只手的手指都数得完。我想让你知道，你就是其中一个"},
  {n:"rin",f:"happy",t:"请让我约定一件事就好。不管发生什么，我们永远对彼此说真话"}],
 ploy:[{n:"nar",t:"深夜，珀洛伊拿着两瓶水，在体育馆前等你"},
  {n:"ploy",f:"pout",t:"圈里人都叫我天才。听起来，就好像我从来没努力过一样"},
  {n:"ploy",f:"happy",t:"而你，明明在不同的拳馆，却看见了我的早上五点"},
  {n:"ploy",f:"flustered",t:"我们立两个约定吧。就算有一天站在拳台相反的角落，我们也不互相憎恨。还有，也不手下留情"}],
 _ploy:[{n:"nar",t:"早上五点，珀洛伊把妈妈的乌龙茶保温壶放在田边的你身旁，什么都没问，坐了下来"},
  {n:"ploy",f:"happy",t:"孩子们常说，姐姐能练得那么重是因为天才，我从来没反驳过"},
  {n:"ploy",f:"flustered",t:"可是你看见我每天早上四点五十五分起床……光是有人看见，就不用再一个人扛了"},
  {n:"ploy",f:"happy",t:"约定吧。谁扛得太多的那天，另一个人就说出来。不要等到倒下"}],
 fah:[{n:"nar",t:"珐把你拉到拳馆后面，像是有什么重要的事要说"},
  {n:"fah",f:"angry",t:"听好，珐只说一次。不准摆那种表情"},
  {n:"fah",f:"flustered",t:"奶奶说，真正的朋友，就是半夜两点打电话也会接的人"},
  {n:"fah",f:"happy",t:"你每次都接珐的电话。所以珐决定了，你是珐的挚友，不准反对！"}]};
const PACT_CH={
 kati:[["我答应你，一起走到拿腰带的那天","那来打勾勾！……我才不是小孩子，这是仪式"],["这间拳馆就是家，我哪儿都不会去","家……吗。嗯，我好喜欢这个词"]],
 mali:[["伸出手腕，让她系上","花谢了就来找茉莉要新的哦，我每周都编给你～"],["那教我编一个给茉莉吧","手这么笨……好啊！茉莉来教你，不管多歪我都会戴的"]],
 rin:[["我答应你，以后也会一直是常数","太好了，这样就不用重新计算"],["琳也是我的常数","……这笔数据已记录，绝对不删"]],
 ploy:[["知道了，两个都答应","好。这样就算在不同的角落，我们也能并肩站着了"],["还有，比赛之后一起去吃饭","……店我来选，你请客"]],
 _ploy:[["我答应你。还有明天早上五点，一起跑步","四点五十五。别迟到，我不会叫你"],["从今天开始吧，田沟我来挖","……知道了。锄头在仓库后面，我泡好茶等你"]],
 fah:[["不反对，挚友就是挚友","好！那来碰拳"],["半夜两点打来也可以","谁会打啊！……不过珐记住了"]]};
/* in her confession: "you matter to me — as my truest friend" turns it into the promise, and she does not ask again */
const PACT_TURN={kati:"……真正的朋友吗。嗯，是你的话，我可以接受。说出口好害羞就是了",mali:"我的脸好红……不过，这个词我很喜欢。真正的朋友，好呀",
  rin:"了解。我修正了模型，结果依然良好。真正的朋友",ploy:"……好。真正的朋友也一样珍贵。别让我后悔接受",fah:"……行！不过当珐真正的朋友，半夜两点的电话一定要接哦，不准抱怨！"};
const pactOpt=(G,id)=>({t:"你是我重要的人，作为真正的朋友",fx:G3=>{swear(G3,id);if(G3.noCnt)delete G3.noCnt[id];},then:[{n:id,f:"flustered",l:"casual",t:PACT_TURN[id]},{n:"nar",t:`🤝 ${G.F[id].name}：同行的约定 · 信任 +5 · 士气 +10`}]});
/* old saves too: a girl you already turned down ("stay by my side") gets the promise scene once she is close enough */
const pk=(G,id,M)=>(G.F[id]&&G.F[id].camp==="player"&&M["_"+id])||M[id]; /* "_ploy": once she trains at Sirichai she says "พี่" */
const pactDue=(G,id)=>{const f=G.F[id];return !!f&&!!f.met&&(platonic(G,id)||leanOf(G,id)<0||isFriendz(G,id))&&!!PACT_EVENTS[id]&&!isPact(G,id)&&!isLovAny(G,id)&&!isAway(G,id)&&(f.bond||0)>=75&&(f.trust||0)>=40&&!G.seen["pact_"+id];};
function pactSteps(G,id){G.seen["pact_"+id]=true;const f=G.F[id];
  return [...pk(G,id,PACT_EVENTS).map(x=>({l:"casual",...x})),{choice:[...pk(G,id,PACT_CH).map(([t,r])=>({t,fx:G2=>{swear(G2,id);},
    then:[{n:id,f:"happy",l:"casual",t:r},{n:"nar",t:`🤝 ${f.name}：同行的约定 · 信任 +5 · 士气 +10`}]})),
    ...(typeof xlIs==="function"&&xlIs(id)||!PACT_MORE[id]?[]:[{t:"“其实，我的感情不只是朋友”",fx:G2=>{if(G2.lean)delete G2.lean[id];},then:[{n:id,f:"flustered",l:"casual",t:PACT_MORE[id]},...cheatWarn(G,id),{choice:[
      {t:yesTxt(G,id,"不是当朋友的那种，我喜欢你"),fx:G3=>takeAny(G3,id),then:[{n:id,f:"flustered",l:"casual",t:yesLine(G,id)}]},
      {t:"刚才的话忘了吧，像这样当朋友最好",fx:G3=>swear(G3,id),then:[{n:id,f:"happy",l:"casual",t:pk(G,id,PACT_CH)[0][1]},{n:"nar",t:`🤝 ${f.name}：同行的约定`}]}]}]}])]}];}
function swear(G,id){(G.pact=G.pact||{})[id]=absWeek(G);setFriend(G,id,true);if(G.friendz)delete G.friendz[id];add(G,id,"trust",5);add(G,id,"morale",10);}
const PACT_MORE={kati:"咦……经理，你这样说，我会误会的啦",mali:"不只是朋友……是什么意思？心跳好快，我都听不清楚了",
  rin:"……这个变数不在我的模型里，可以再说明一下吗？",ploy:"……再说一次。我想确认没有听错",fah:"啥！？等、等一下，你在说什么啊！"};

function pickTalk(f,rng){const pool=TALK[f.id];f.talked=f.talked||[];
  const c=pool.map((_,i)=>i).filter(i=>!f.talked.includes(i));if(!c.length)return null;
  const i=c[Math.floor(rng()*c.length)];f.talked.push(i);return pool[i];}
function freshLine(f,key,arr,rng){f.used=f.used||{};const u=f.used[key]=f.used[key]||[];let c=arr.map((_,i)=>i).filter(i=>!u.includes(i));
  if(!c.length){f.used[key]=[];c=arr.map((_,i)=>i).filter(i=>i!==u[u.length-1]);if(!c.length)c=[0];}
  const i=c[Math.floor(rng()*c.length)];f.used[key].push(i);return arr[i];}
function freshOnce(f,key,arr,rng){f.used=f.used||{};const u=f.used[key]=f.used[key]||[];const c=arr.map((_,i)=>i).filter(i=>!u.includes(i));if(!c.length)return null;const i=c[Math.floor(rng()*c.length)];u.push(i);return arr[i];}
function revealFact(G,f,key){if(!key||f.know[key])return null;f.know[key]=true;const P=PROFILES[f.id];
  if(key==="hobby")return `兴趣：${P.hobby}`;if(key==="bday")return `生日：${P.bday}`;if(key==="blood")return `血型：${P.blood}`;
  const m=key.match(/^(like|dislike)(\d)$/);if(!m)return null;
  return `${m[1]==="like"?"喜欢的":"不喜欢的"}: ${P[m[1]+"s"][+m[2]]}`;}
// v1.88: heart-level date spots play their own little scene, a different one each visit
function spotSteps(f,act){const L=typeof HEART_SPOT!=="undefined"&&HEART_SPOT[f.id]&&HEART_SPOT[f.id][act];if(!L||!L.length)return [];
  f.spotN=f.spotN||{};const k=f.spotN[act]||0;f.spotN[act]=k+1;return L[k%L.length];}
function dateScene(G,id,act){
  const f=G.F[id],A=ACTIVITIES[act],P=ACT_PREF[id]||{like:[],dislike:[]};const rng=Math.random; /* v1.91.451: anyone without a preference list counts every outing as "ok" instead of crashing */
  const pref=P.like.includes(act)?"like":P.dislike.includes(act)?"dislike":"ok";
  G.cash-=A.cost;G.freeUsed=true;f.hangWk=G.week;const D={score:pref==="like"?3:pref==="dislike"?-2:0,facts:[]};G._date=D;
  if(pref!=="ok"){const key="act_"+act;if(!f.know[key]){f.know[key]=pref;}}
  const look=act==="spar"?"train":"casual";
  /* v1.91.451 (Man, 11 Dec): Quick Mode lets you take Baiyok / Pailin out, but the date talk, moments and bond scenes are only written for the five girls — they get a short outing instead of a crash */
  if(typeof TALK==="undefined"||!TALK[id]){D.score+=2; /* stands in for the talk the five girls get, so the bond gain lands in the same range */const intro0=A.intro&&A.intro.length?freshLine(f,"inr_"+act,A.intro,rng):A.name;
    const mood={like:`${f.name} 看起来很喜欢这里 — 走得慢了，看得久了，笑容也比在拳馆时多`,ok:`你和 ${f.name} 静静地度过一段时光，不用多说什么，这样就够了`,dislike:`${f.name} 好像对这里没什么感觉，不过还是待到最后，一句抱怨都没有`}[pref];
    return [{n:"nar",bg:A.bg,t:intro0},{n:"nar",t:mood},{inject:G2=>{const gain=Math.max(0,1+Math.round(D.score*.7)),b0=hTot(f);add(G2,id,"bond",gain);const real=Math.round((hTot(f)-b0)*2)/2;
      if(act==="spar"){f.a.iq=Math.min(stCap(f),f.a.iq+.3);f.a.guard=Math.min(stCap(f),f.a.guard+.3);f.fatigue=Math.min(100,f.fatigue+4);}
      return [{n:"nar",t:`亲密度：${f.name} ${(real>=0?"+":"")+real}`}];}}];}
  const shuffle=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;};
  const talkStep=(T)=>[{n:id,f:"happy",l:look,t:T.q},{choice:shuffle(T.o).map(([t,sc,rep])=>({t,fx:G2=>{D.score+=sc;
       if(sc>=2){const fact=revealFact(G2,f,T.know);if(fact)D.facts.push(fact);}else if(T.know&&!f.know[T.know])D.missed=true;},
     then:[{n:id,f:sc>=2?"happy":sc<0?"sad":"flustered",l:look,t:rep}]}))}];
  const T1=pickTalk(f,rng);
  let mid;
  if(T1)mid=talkStep(T1);
  else{f.momentIdx=f.momentIdx||0;const M=MOMENTS[id];
    const quiet=[`你和 ${f.name} 一起度过一段不用多说什么的时光，这样就够了`,`${f.name} 滔滔不绝地讲着今天训练的事，你听到了最后`,`回去的路上，${f.name} 放慢了一点脚步，像是不想让今天太快结束`,`${f.name} 为你讲的小事笑了出来，说今天真好`];
    mid=f.momentIdx<M.length?[{n:"nar",t:M[f.momentIdx++]}]:[{n:"nar",t:typeof HANG_QUIET!=="undefined"&&HANG_QUIET[id]?[...HANG_QUIET[id],...M][(f.quietN=(f.quietN||0)+1,f.quietN-1)%(HANG_QUIET[id].length+M.length)]:freshLine(f,"quiet",quiet,rng)}];D.score+=1;}
  const intro=freshOnce(f,"in_"+act,A.intro,rng)||(A.intro&&A.intro.length?freshLine(f,"inr_"+act,A.intro,rng):null), /* v1.91.176 (Man): once every opening of a spot has been seen, they come round again instead of only the spot name */opener=freshOnce(f,"op_"+pref,OPENERS[id][pref],rng);
  const steps=[{n:"nar",bg:A.bg,t:intro||`${A.name}`},...(opener?[{n:id,f:pref==="dislike"?"sad":"happy",l:look,t:opener}]:[]),
    ...spotSteps(f,act),...mid,...dateTwist(G,f,D,look),
    {inject:G2=>{const gain=Math.max(0,1+Math.round(D.score*.7));const capped=false,b0=hTot(f);add(G2,id,"bond",gain);const real=Math.round((hTot(f)-b0)*2)/2,HL=heartLv(f),hleft=Math.max(0,Math.ceil((HL.need-HL.into)*2)/2);if(gain>=4)add(G2,id,"morale",4);
      if(act==="spar"){f.a.iq=Math.min(stCap(f),f.a.iq+.3);f.a.guard=Math.min(stCap(f),f.a.guard+.3);f.fatigue=Math.min(100,f.fatigue+4);}
      const tier=gain>=5?"great":gain>=2?"ok":"meh";
      f.closed=f.closed||{};const firstClose=!f.closed[tier];f.closed[tier]=true;
      const out=[...(firstClose?[{n:id,f:tier==="meh"?"sad":"happy",l:look,t:DATE_CLOSE[tier][id]}]:[]),
        {n:"nar",t:`亲密度：${f.name} ${(real>=0?"+":"")+real}${HL.max?"，爱心满了":heartCapped(G2,f)?"，已达本章爱心上限":` · 还差 ${hleft} 到 ♥${HL.lv+1}`}${pref==="like"?"，是她喜欢的约会！":pref==="dislike"?"，她好像不太喜欢这里":""}${D.facts.length?" · 个人资料新情报："+D.facts.join(" / "):D.missed?"，回答能打动她的话，也许会告诉你更多":""}`}];
      if(typeof hasSignature!=="undefined"&&hasSignature(f)&&!G2.seen["sig_"+id]){G2.seen["sig_"+id]=true;out.push({n:"nar",t:`✦ 羁绊解锁了决胜技：${f.name}: "${SIGNATURE[id].name}" — ${SIGNATURE[id].desc}`});}
      if(f.bond>=40&&!G2.seen["b1_"+id]){G2.seen["b1_"+id]=true;out.push(...BOND_EVENTS[id].lv1.map(x=>({l:look,...x})));}
      else if(fork60Due(G2,id))out.push(...fork60Steps(G2,id,look));
      if(id==="fah"){f.fahDates=(f.fahDates||0)+1;const b1now=out.some(x=>x.n==="fah"&&BOND_EVENTS.fah.lv1.some(y=>y.t===x.t));
        if(f.fahDates>=2&&!b1now&&!G2.seen.fah_yai&&heartLv(f).lv<12){G2.seen.fah_yai=true;out.push(...FAH_YAI.map(x=>x.choice?x:({l:look,...x})));}}
      if(pactDue(G2,id))out.push(...pactSteps(G2,id));
      else if(f.bond>=75&&f.trust>=40&&RIVAL_LOVE.includes(id)&&f.camp==="player"&&(G2.season||1)>=2&&!isLov(G2,id)&&!exWait(G2,id)&&!G2.seen["love2_"+id]&&confGo(G2,id,1)){G2.seen["love2_"+id]=true;
        out.push(...LOVE_EVENTS[id].map(x=>({l:"casual",...x})),...cheatWarn(G2,id),{choice:[
          {t:yesTxt(G2,id,"我也是同样的心情"),fx:G3=>takeLover(G3,id),then:[{n:id,f:"flustered",l:"casual",t:LOVE_YES[id]}]},
          {t:"谢谢你。不过，我想像这样当陪在你身边的人",fx:G3=>{befriend(G3,id);add(G3,id,"trust",5);},then:[{n:id,f:"sad",l:"casual",t:LOVE_NO[id]||"……知道了"}]},pactOpt(G2,id),...takenOpt(G2,id)]});}
      else if(f.bond>=75&&f.trust>=40&&RIVAL_LOVE.includes(id)&&f.camp==="rival"&&!G2.seen["love_"+id]&&confGo(G2,id,1)){G2.seen["love_"+id]=true;out.push(...lvSteps(PROMISE_EVENTS[id],null,G2,id,true).flatMap(x=>x.choice?[...cheatWarn(G2,id),{choice:[...x.choice,...takenOpt(G2,id)]}]:[{l:"casual",...x}]),{inject:G3=>isProm(G3,id)?[{n:"nar",t:`和她的关系：${f.name}：立下约定 ♡ · 这个故事会在第二季继续`}]:[]});}
      else if(f.bond>=75&&f.trust>=40&&!isLov(G2,id)&&!RIVAL_LOVE.includes(id)&&!G2.seen["love_"+id]&&confGo(G2,id,1)){G2.seen["love_"+id]=true;
        out.push(...LOVE_EVENTS[id].map(x=>({l:"casual",...x})),...cheatWarn(G2,id),{choice:[
          {t:yesTxt(G2,id,"我也是同样的心情"),fx:G3=>takeLover(G3,id),then:[{n:id,f:"flustered",l:"casual",t:LOVE_YES[id]}]},
          {t:"谢谢你。不过，我想像这样当陪在你身边的人",fx:G3=>{befriend(G3,id);add(G3,id,"trust",5);noteNo(G3,id);},then:[{n:id,f:"sad",l:"casual",t:LOVE_NO[id]}]},pactOpt(G2,id),...takenOpt(G2,id)]});}
      // v1.29.3: a second chance — she won't ask twice, but after a while she lets you know the door is still open
      else if(f.bond>=75&&f.trust>=40&&!isLov(G2,id)&&!exWait(G2,id)&&(RIVAL_LOVE.includes(id)?f.camp==="player"&&G2.seen["love2_"+id]:G2.seen["love_"+id])&&(isEx(G2,id)||noCnt(G2,id)<LOVE_ASK_MAX)&&loveNoGap(G2,id)>=2&&confGo(G2,id)){noteNo(G2,id); /* v1.91.68: Ploy and Fah get their second chances too once they train here (they had none — "close friend" for good) */
        out.push({n:id,f:"flustered",l:"casual",t:isEx(G2,id)?LOVE_EX[id]:LOVE_AGAIN[id]},...cheatWarn(G2,id),{choice:[
          {t:yesTxt(G2,id,isEx(G2,id)?"我还是想着你，我们再交往吧":"那天我回答得太快了，我跟你是一样的心情"),fx:G3=>takeLover(G3,id),then:[{n:id,f:"flustered",l:"casual",t:LOVE_YES[id]}]},
          {t:"以后也让我像这样待在你身边",fx:G3=>{befriend(G3,id);add(G3,id,"trust",2);},then:[{n:"nar",t:`${f.name} 微笑着点点头，没有再说什么`}]}]});}
      /* v1.90.3: hearts are there but trust is not — say so, players could not tell why nobody confessed */
      else if(platonic(G2,id)&&f.bond>=75&&(f.trust||0)<40&&LOVE_IDS.includes(id)&&!isPact(G2,id))out.push({n:"nar",t:`${f.name} 还有从未对任何人说过的心事 · 信任 ${Math.floor(f.trust||0)}/40`});
      else if(!platonic(G2,id)&&f.bond>=75&&(f.trust||0)<40&&!isLov(G2,id)&&!exWait(G2,id)&&LOVE_IDS.includes(id)&&(!RIVAL_LOVE.includes(id)||(f.camp==="rival"?!G2.seen["love_"+id]:(G2.season||1)>=2&&!G2.seen["love2_"+id])))
        out.push({n:"nar",t:`${f.name} 好像还不敢说出某件事 · 信任 ${Math.floor(f.trust||0)}/40`});
      if(G2._almost===id){delete G2._almost;out.push(...almostSteps(G2,f));}
      if(!out.some(x=>x.choice||x.inject))out.push(...dateMoment(G2,id));
      return out;}}];
  if(romOf(G,id)&&LOVER_DATES[id]){f.lovIdx=f.lovIdx||0;const lw=(G.lovWk||{})[id],since=absWeek(G)-(lw!=null?lw:absWeek(G)-1);
    if(f.lovIdx<LOVER_DATES[id].length&&since>=LOVER_WK[f.lovIdx]){const sc=lvSteps(LOVER_DATES[id][f.lovIdx++],D,G,id,false);D.score+=2;return [...sc,steps[steps.length-1]];}}
  if(isPact(G,id)&&!romOf(G,id)&&PACT_DATES[id]&&f.camp==="player"){f.pactIdx=f.pactIdx||0;const since=absWeek(G)-G.pact[id];
    if(f.pactIdx<PACT_DATES[id].length&&since>=PACT_WK[f.pactIdx]){const sc=lvSteps(PACT_DATES[id][f.pactIdx++],D,G,id,false);D.score+=2;return [...sc,steps[steps.length-1]];}}
  return steps;
}


/* v1.91.475 (Man: "the friendship route needs a story just as beautiful"): two dates of their own after the promise (3 and 10 weeks on),
   built like LOVER_DATES (choices score the date) — everyday life, the third layer of each girl, no romance */
const PACT_WK=[3,10];
const PC=(t,sc,then)=>({t,sc,then});
const PACT_DATES={
 kati:[[{n:"nar",bg:"market",t:"早上七点，卡蒂把你拉到早市一个小小的咖啡摊前，手写招牌上写着“小棉的咖啡”"},
   {n:"nar",show:[{id:"npc:nun"}],t:"卡蒂从小学一年级起的好友小棉，把你从头打量到脚，然后大声问卡蒂"},
   {n:"kati",f:"happy",l:"casual",t:"才不是那种关系啦！是我们拳馆的伙伴，让拳馆能继续开下去的人"},
   {n:"nar",t:"小棉慢慢点了点头，给你冲了一杯比卡蒂那杯还大的咖啡：“那你要好好看着阿蒂哦，这家伙练起来会忘了吃饭”"},
   {choice:[PC("每天训练后，我都会拖她去吃海南鸡饭",3,[{n:"kati",f:"flustered",l:"casual",t:"你们两个联手了！好啦，不过小棉也要一起来哦"}]),
     PC("跟小棉碰杯",2,[{n:"kati",f:"happy",l:"casual",t:"啊哈哈，小棉从来没跟谁碰过杯耶，她认可你了"}])]}],
  [{n:"nar",bg:"gym",t:"晚上十一点，拳馆只剩一盏灯，卡蒂跟每晚一样踢着沙袋"},
   {n:"kati",f:"sad",l:"casual",t:"经理……我知道该休息了。可是一关灯，就好像让一天就这么结束了一样"},
   {n:"nar",t:"你没有回答，走过去扶住沙袋，一下一下数她的踢腿，数到一百"},
   {n:"kati",f:"happy",l:"casual",t:"一百下！那今晚，我们一起关灯吧"},
   {choice:[PC("一起按下开关",3,[{n:"nar",t:"最后一盏灯熄了，外面的月光亮得看得见路"},{n:"kati",f:"happy",l:"casual",t:"从八岁以来，今晚是我第一次不是一个人关灯"}]),
     PC("明天我也来帮你数",2,[{n:"kati",f:"happy",l:"casual",t:"那明天七十下就好，我会努力学着好好休息"}])]}]],
 mali:[[{n:"nar",bg:"market",t:"茉莉拿着阿丹姨写的长长购物清单，带你去给拳馆厨房买菜"},
   {n:"nar",t:"卖菜阿姨多收了37铢，茉莉心算得比计算器还快，笑眯眯地要她退钱，一铢都不让"},
   {n:"mali",f:"happy",l:"casual",t:"我从五岁就开始卖花环了，找钱错一铢都会被妈妈发现"},
   {choice:[PC("这么快的心算，教教我吧",3,[{n:"mali",f:"happy",l:"casual",t:"好呀！以后拳馆的账茉莉免费帮你查，用一盘椰香饼来换"}]),
     PC("真精明",2,[{n:"mali",f:"pout",l:"casual",t:"就是精明呀～而且也不道歉，因为全都是我们拳馆的钱"}])]}],
  [{n:"nar",bg:"camp",t:"星期四晚上，新闻后的那部剧大结局。茉莉和珐挤坐在草席上，中间刚好空出一个人的位子"},
   {n:"mali",f:"happy",l:"casual",t:"请坐这里！珐姐偷偷在看的事，不准告诉别人哦"},
   {n:"nar",t:"男主角在港口回到女主角身边的那一幕，茉莉哭了，珐说是眼睛进了灰尘，你往两边各递了纸巾"},
   {n:"mali",f:"flustered",l:"casual",t:"在猜也家的时候，每晚都跟妈妈和弟弟们这样挤在一起看剧……今晚好像回到了家一样"},
   {choice:[PC("那星期四晚上，就是三个人的夜晚了",3,[{n:"mali",f:"happy",l:"casual",t:"说定了！茉莉每周都会准备椰香饼"}]),
     PC("再递一张纸巾给珐",2,[{n:"nar",t:"珐一声不吭地接过去，茉莉又哭又笑"}])]}]],
 rin:[[{n:"nar",bg:"camp",t:"每月一次的桌游之夜。琳在大富翁里，被全凭运气掷骰子的茉莉打得三连败"},
   {n:"rin",f:"pout",l:"casual",t:"这种概率不可能连续发生三次，我要求再战"},
   {n:"nar",t:"琳让你坐到自己这边，在你耳边讲了整整两张纸的计划"},
   {choice:[PC("全都照琳的计划做",3,[{n:"nar",t:"第四局，你和琳的队伍赢了，琳用比平常更工整的字，把结果记进黑色笔记"},{n:"rin",f:"happy",l:"casual",t:"这个队伍胜率百分之百，设为常设队伍吧"}]),
     PC("要不要像茉莉那样靠运气掷掷看？",2,[{n:"nar",t:"琳犹豫了三秒，什么都不想就掷了出去，连续两次双六"},{n:"rin",f:"flustered",l:"casual",t:"……这笔数据没有显著性。不过，很好玩"}])]}],
  [{n:"nar",bg:"night",t:"琳给你看黑色笔记，翻开的是刚写好的新一页"},
   {n:"rin",f:"flustered",l:"casual",t:"这一项是“不需要计算的人”，有普蕾，还有你"},
   {n:"rin",f:"happy",l:"casual",t:"跟别人说话之前，我一定会先想过。跟这两个人，我是说完才想。非常奇怪，不过并不危险"},
   {choice:[PC("也让我在我的笔记里写下琳的名字吧",3,[{n:"rin",f:"flustered",l:"casual",t:"……你没有这种笔记吧。我买给你，一样是黑色的"}]),
     PC("普蕾知道自己在这一页上吗？",2,[{n:"rin",f:"happy",l:"casual",t:"我传照片给她了。普蕾回了三张梗图，我就用图表回她"}])]}]],
 ploy:[[{n:"nar",bg:"camp",t:"早上五点，珀洛伊照样绕着村子跑步，不过今天的速度只有平常的一半"},
   {n:"ploy",f:"happy",l:"casual",t:"跟上来，不用急。不是跑在后面，是跑在旁边"},
   {n:"nar",t:"第一圈跑完，珀洛伊的爸爸照样打来，电话那头隐约听得见按下秒表的咔嗒声"},
   {choice:[PC("告诉爸爸，您女儿在等朋友，所以放慢了速度",3,[{n:"ploy",f:"flustered",l:"casual",t:"……爸爸笑了。早上五点听到爸爸的笑声，好久没有了"}]),
     PC("再跑一圈",2,[{n:"ploy",f:"happy",l:"casual",t:"没问题吗？……好，这一圈先到的人请吃糯米饭配烤猪肉串"}])]}],
  [{n:"nar",bg:"night",t:"拳馆的卡拉OK之夜，珀洛伊照样坐在房间角落，珐把麦克风递过去，她摇了摇头"},
   {n:"ploy",f:"flustered",l:"casual",t:"妈妈的歌……我没办法在这么多人面前唱"},
   {choice:[PC("那我们合唱吧，我用走音的歌声盖过你",3,[{n:"nar",t:"你第一句就走音，全场都笑了。珀洛伊的声音一点一点变大，最后完全盖过了你的"},{n:"ploy",f:"happy",l:"casual",t:"……这段影片我要传给妈妈。这次不用珐威胁我也会传"}]),
     PC("不唱也没关系，我们一起在这里听吧",2,[{n:"ploy",f:"happy",l:"casual",t:"谢谢……不过最后的副歌我会跟着哼，别看我"}])]}]],
 fah:[[{n:"nar",bg:"camp",t:"奶奶的摩托车发动不起来，珐蹲在车旁边，让你拿着扳手"},
   {n:"fah",f:"pout",l:"casual",t:"什么都不用量！听声音就好。这里漏气了，听到没？"},
   {n:"nar",t:"你什么都没听到，还是点了头。珐一眼就看穿，笑到坐在地上"},
   {choice:[PC("教到我听得出来为止",3,[{n:"fah",f:"happy",l:"casual",t:"行！乔哥花三个月教会珐，你要三年，啊哈哈"}]),
     PC("那我来拿手电筒",2,[{n:"fah",f:"happy",l:"casual",t:"嗯，拿稳哦。你是珐有过的助手里最棒的，虽然只有一个"}])]}],
  [{n:"nar",bg:"river",t:"珐的奶奶邀你去屏河边的木屋吃晚饭，珐抱着胳膊站在门口，像个守关的人"},
   {n:"nar",t:"奶奶给你盛了满满一碗缅式咖喱炖肉，悄悄问珐，这个人是谁"},
   {n:"fah",f:"flustered",l:"casual",t:"就说了嘛，奶奶！是珐的挚友！没有别的！挚友！"},
   {n:"nar",t:"奶奶笑了，又让你带一个便当回拳馆：“孙女的挚友，就是奶奶的另一个孙辈”"},
   {choice:[PC("向奶奶合十，约好会再来",3,[{n:"fah",f:"happy",l:"casual",t:"喂，奶奶除了珐，从来没给别人盛过那么大碗，你知道吗？"}]),
     PC("问奶奶缅式咖喱炖肉的做法",2,[{n:"fah",f:"happy",l:"casual",t:"奶奶说只教一半，剩下一半，要你来看她做才行"}])]}]]};

/* v1.91.475 (Man: "the four champions, Baiyok and Pailin — the same standard"): crossroads at 60, the promise at 75, two scenes after it.
   Champions once they train at Sirichai; Baiyok and Pailin once their arc is open. Their scenes play as camp events, not on dates. */
Object.assign(FORK60,{
 baibua:[{n:"nar",t:"拜布在莲花池边教你推筋按摩，手很轻，却每一下都按准穴位"},{n:"baibua",f:"happy",t:"经理，你的肩膀好硬……以后哪里累了，要跟我说哦"},
  ["拜布的按摩，请让我包下来","包下来吗……那我写在预约本的第一页"],["把这个方法也教给全馆的人吧","好主意！以后我们拳馆的选手，大家都能自己按摩了"]],
 tabtim:[{n:"tabtim",f:"happy",t:"经理！塔婷做了新的火箭烟花，可是想不出名字，一起想嘛"},
  ["取我们两个的名字吧，塔婷和经理","哎哟！取那种名字，整个披迈都会知道啦！"],["就叫“诗里猜全员”吧","这个好！全馆的火箭烟花，一定飞得比佩哥的还高"]],
 chaba:[{n:"nar",t:"晚上十点，查芭传来讯息：“有空？”接着是“没事”，十分钟后，“……下来一下”"},{n:"chaba",f:"sad",t:"今晚风很大。查芭睡不着"},
  ["那就一起坐在这里，等风停下来","……别动"],["打开餐厅的电视，大家一起看比赛重播","……好。这场会输，查芭第1回合就知道了"]],
 alicia:[{n:"alicia",f:"happy",t:"嘿，Vlog团队说想上传今天的幕后影片，标题要写什么？"},
  ["只写“最棒的一天”就好","……That's too cute。虽然不能发布，不过我会留在草稿里"],["写“Team Sirichai”，标记全馆的人","Perfect！梅贝尔和米妮已经留言了"]],
 prod_B:[{n:"nar",t:"白钰给你看小小的素描本，最新一页是水彩画，两个人坐在拳台边"},{n:"prod_B",f:"happy",t:"还没画完。中间不知道该涂什么颜色"},
  ["那里就涂上两个人的颜色吧","……两个颜色混在一起会变成什么颜色，我不知道。我试试看"],["把全馆的人也画进去，把页面填满吧","填满……知道了。需要很多水"]],
 pailin:[{n:"pailin",f:"happy",t:"嘿，我有两张90年代金曲演唱会的票，珀洛伊没空。要约谁好呢？"},
  ["我去，两个人就够了","……你回答得太快，我都来不及计时"],["再买一张，也约珀洛伊，三个人一起去","有珀洛伊在的提议，我随时都接受"]]});
Object.assign(PACT_EVENTS,{
 baibua:[{n:"nar",t:"拜布递给你一小块傣泐花纹的织布，边上还留着线头"},
  {n:"baibua",f:"happy",t:"奶奶教过我，一块布要有经线和纬线，少了哪一边都不成布"},
  {n:"baibua",f:"flustered",t:"我说话小声，又总是先道歉……可是跟经理在一起，就不用道歉了"},
  {n:"baibua",f:"happy",t:"请让我跟你约定。不管哪一家发生了什么，我们都当彼此的经线"}],
 tabtim:[{n:"nar",t:"塔婷在拳馆后面大家围坐吃饭的正中央，用大木臼捣青木瓜沙拉，把第一盘推到你面前"},
  {n:"tabtim",f:"happy",t:"我们家啊，第一盘是给家人的"},
  {n:"tabtim",f:"sad",t:"佩哥和宁哥都是不会说出口、默默疼我的那种，所以从来没有哥哥把我的牢骚听到最后"},
  {n:"tabtim",f:"flustered",t:"经理，说好了哦。塔婷倒下了，经理来拉我；经理倒下了，塔婷来拉你"}],
 chaba:[{n:"nar",t:"查芭带你到拳馆后面的码头，打了很久的绳结"},
  {n:"chaba",f:"happy",t:"这个打法，哥哥教我的。打上了就不会松开，暴风雨也不会松"},
  {n:"chaba",f:"sad",t:"查芭话很少，别人说不知道我在想什么……经理懂我"},
  {n:"chaba",f:"flustered",t:"约定吧。不用说很多话，像这个结一样，待在这里就好"}],
 alicia:[{n:"nar",t:"拍摄结束后的华富里向日葵田，艾丽西亚摘下墨镜，周围一台摄影机都没有"},
  {n:"alicia",f:"sad",t:"当上偶像之后，每个人都想从我身上得到什么。影片、照片、播放量"},
  {n:"alicia",f:"happy",t:"可是你从来没要求过什么……you just stay"},
  {n:"alicia",f:"flustered",t:"Promise me。不管我红了还是过气了，都当我没有剧本的朋友"}],
 prod_B:[{n:"nar",t:"白钰递给你一张底片照片，拍的是站在拳台边的你，背面写着“1”"},
  {n:"prod_B",f:"happy",t:"每张照片我都会写编号。这是第一张不是手靶也不是沙袋的"},
  {n:"prod_B",f:"sad",t:"我一直是第二名，一直是候补"},
  {n:"prod_B",f:"flustered",t:"你从来没有用那种眼光看过我。要不要约定？从今以后，是彼此的第一好朋友"}],
 pailin:[{n:"nar",t:"派琳把爸爸的手表放在桌上，按下秒表，没有让它停"},
  {n:"pailin",f:"sad",t:"爸爸教我们姐妹，不可以欺负比自己弱的人。我守了一辈子，每一次都付出了代价"},
  {n:"pailin",f:"happy",t:"你从来没有叫我温和一点"},
  {n:"pailin",f:"flustered",t:"请答应我一件事。要是又有一天，我得一个人站在正确的那一边，我希望你站在我旁边"}]});
Object.assign(PACT_CH,{
 baibua:[["我答应你，永远当拜布的经线","……谢谢你。织到布的尽头，两家各留一半吧"],["那教我织一排就好","经理的手，硬得跟我刚开始的时候一样……我会教到你织成布为止"]],
 tabtim:[["我答应你，倒下了就互相拉起来","就是这样！来吃第一盘。不管多辣都要全部吃完哦"],["那以后每晚，我都听塔婷发牢骚","哎哟，塔婷可以讲一整晚耶，经理一定会先睡着，啊哈哈"]],
 chaba:[["用同样的打法系在手腕上","……很牢，绝对不会松"],["这种打法，教我","错了三次……没关系，查芭会教到你会"]],
 alicia:[["Promise，没有剧本","Deal！……今天的事我会记得，不用拍影片也一样"],["那我以朋友的身份，当你的头号粉丝","不用门票的粉丝……第一排的位子，永远给你留着"]],
 prod_B:[["我答应你，第一好朋友","……第一。我从来没当过第一，我会珍惜的"],["也让我给你拍张照吧，编号2","……可以。不过不准叫我笑"]],
 pailin:[["我答应你，会站在你旁边","……刚好计时三分钟，是今年最好的三分钟"],["来比一次掰手腕吧，当作约定的仪式","……我不会手下留情。胳膊，请做好准备"]]});
Object.assign(PACT_MORE,{baibua:"咦……？经理刚才说了什么？我没听清楚……",tabtim:"咦！经理你说什么啊……是辣椒让我耳朵出问题了，再说一次",
  chaba:"……能再说一次吗？查芭没听清楚",alicia:"Wait… what？你刚才说什么？请用慢动作再说一次"});
Object.assign(PACT_TURN,{baibua:"真正的朋友……好，我知道了。我也很高兴，虽然脸很红",tabtim:"真正的朋友……行！塔婷虽然爱闹，可是这句话绝对不会忘",
  chaba:"……真正的朋友。不错，查芭觉得这样很好",alicia:"Best friend… okay。我收下了。这句话比你想的更有价值哦"});
Object.assign(PACT_DATES,{
 baibua:[[{n:"nar",bg:"camp",t:"拜布带你去她妈妈在他绍的水疗馆，草药球的香味飘满凉亭"},{n:"baibua",f:"happy",l:"casual",t:"我们拳馆的选手恢复得快，是因为妈妈配方的草药球，今天我教经理怎么包"},
   {choice:[PC("先包一个给拜布",3,[{n:"baibua",f:"flustered",l:"casual",t:"歪得好厉害……不过我会留着，下一场比赛前用"}]),PC("也包给丹师傅带回去，让他的膝盖好起来",2,[{n:"baibua",f:"happy",l:"casual",t:"你真的好温柔。妈妈说，要再包十个给丹师傅"}])]}],
  [{n:"nar",bg:"market",t:"市区寺庙的庙会上有给小孩骑的小马，拜布突然停下脚步，躲到了你身后"},{n:"baibua",f:"flustered",l:"casual",t:"不可以告诉塔婷哦……我从小就怕马"},
   {choice:[PC("站在前面替她挡住，直到走过去",3,[{n:"baibua",f:"happy",l:"casual",t:"……经理完全挡住了，我一匹都没看到"}]),PC("这个秘密我会守住，绝对不让塔婷知道",2,[{n:"baibua",f:"happy",l:"casual",t:"说好了哦。要是塔婷知道了，我马上就知道是谁说的"}])]}]],
 tabtim:[[{n:"nar",bg:"market",t:"塔婷在早市摆起青木瓜沙拉的木臼做生意，你帮忙削木瓜"},{n:"tabtim",f:"happy",l:"casual",t:"你那样削，木瓜都要哭了啦，经理！"},
   {choice:[PC("教到我会做为止",3,[{n:"tabtim",f:"happy",l:"casual",t:"行！第一臼放十根辣椒，经理要是没哭，木臼送你"}]),PC("我比较适合管账",2,[{n:"tabtim",f:"happy",l:"casual",t:"好。算错的话，薪水用木瓜扣哦"}])]}],
  [{n:"nar",bg:"camp",t:"塔婷的妈妈从披迈打来视频通话，后面是织丝绸的织布机"},{n:"tabtim",f:"happy",l:"casual",t:"妈妈！这就是经理，我说过像另一个哥哥一样的人"},{n:"nar",t:"塔婷的妈妈用东北方言讲得飞快，举起一块丝绸给你们看"},
   {choice:[PC("向妈妈合十，称赞布非常漂亮",3,[{n:"tabtim",f:"happy",l:"casual",t:"妈妈说要给经理织一块！不准拒绝哦，妈妈只织给家人的"}]),PC("告诉妈妈，塔婷在拳馆非常努力",2,[{n:"tabtim",f:"flustered",l:"casual",t:"哎哟，妈妈哭了……不要在妈妈面前说那种话啦，连我都要哭了"}])]}]],
 chaba:[[{n:"nar",bg:"camp",t:"查芭的哥哥从拉威打来视频通话，他坐在栈桥尽头的轮椅上"},{n:"chaba",f:"happy",l:"casual",t:"哥，这是经理。查芭的朋友"},{n:"nar",t:"哥哥慢慢点了点头：“你也交到朋友啦”"},
   {choice:[PC("告诉哥哥，查芭是拳馆里最强的",3,[{n:"chaba",f:"flustered",l:"casual",t:"……哥哥笑了。没见过哥哥笑这么久"}]),PC("邀请哥哥来拳馆看查芭比赛",2,[{n:"chaba",f:"happy",l:"casual",t:"……哥哥来的话，查芭会赢。不用担心"}])]}],
  [{n:"nar",bg:"market",t:"市场的玩偶店前，查芭难得在橱窗前停了很久，表情照样是面无表情"},{n:"chaba",f:"pout",l:"casual",t:"不想要"},
   {choice:[PC("买下她盯着看的那一只",3,[{n:"chaba",f:"flustered",l:"casual",t:"……不想要。不过会收着"}]),PC("那就摆在拳馆，给大家看吧",2,[{n:"chaba",f:"happy",l:"casual",t:"……好。放在查芭看得到的地方"}])]}]],
 alicia:[[{n:"nar",bg:"gym",t:"半夜一点，艾丽西亚叫你到练习室，梅贝尔和米妮也在视频通话里"},{n:"alicia",f:"happy",l:"casual",t:"是新的编舞，我需要不是镜头的观众"},
   {choice:[PC("站起来一起跳",3,[{n:"alicia",f:"happy",l:"casual",t:"Oh my god，你跳得像泰拳机器人！米妮笑到从椅子上摔下来了"}]),PC("坐着看到最后，大力鼓掌",2,[{n:"alicia",f:"flustered",l:"casual",t:"……Thank you。练习的时候，从来没有人这样为我鼓掌"}])]}],
  [{n:"nar",bg:"market",t:"花店门口，艾丽西亚犹豫了很久"},{n:"alicia",f:"happy",l:"casual",t:"每年生日，妈妈都会买一朵向日葵给我。今年我想买给妈妈，帮我选吧"},
   {choice:[PC("选最朝着太阳的那一朵",3,[{n:"alicia",f:"happy",l:"casual",t:"跟妈妈说的一样……You remembered"}]),PC("买下一整束，把以前每一年的份都送给妈妈",2,[{n:"alicia",f:"flustered",l:"casual",t:"……I'm gonna cry。这么大一束，妈妈一定会打来"}])]}]],
 prod_B:[[{n:"nar",bg:"market",t:"市区的老照相馆里，白钰在等在拳馆拍的第一卷底片冲洗好"},{n:"prod_B",f:"happy",l:"casual",t:"这卷有三十六张……你出现在十张里。不是故意的"},
   {choice:[PC("剩下二十六张是谁？",3,[{n:"prod_B",f:"happy",l:"casual",t:"大家。卡蒂、茉莉、珐……丹师傅睡觉的有两张"}]),PC("放大来，挂在拳馆的墙上吧",2,[{n:"prod_B",f:"flustered",l:"casual",t:"……一整面墙。我的照片，从来没有挂在哪面墙上过"}])]}],
  [{n:"nar",bg:"camp",t:"佛日早上，白钰在木桌上铺开水彩纸，把另一支画笔递给你"},{n:"prod_B",f:"happy",l:"casual",t:"一起画吧。画哪里都行，我会把它接成画"},
   {choice:[PC("在纸中央涂上一笔水蓝色",3,[{n:"prod_B",f:"happy",l:"casual",t:"这个颜色，我会混进画里的每个颜色"}]),PC("像小孩子那样画全馆的人的脸",2,[{n:"prod_B",f:"flustered",l:"casual",t:"……一点都不好。我喜欢，会留着"}])]}]],
 pailin:[[{n:"nar",bg:"cafe",t:"派琳带你去宁曼路的咖啡馆，在平板上打开维克特拳馆的账目表"},{n:"pailin",f:"happy",l:"casual",t:"清迈分馆需要一位信得过的审计员。你记过账吧？"},
   {choice:[PC("免费帮你看，不过每个月要请我吃饭",3,[{n:"pailin",f:"happy",l:"casual",t:"成交。每个月一顿饭，换每个月的审计，是我赚了"}]),PC("也教珀洛伊记账吧，让姐妹俩不用依靠任何人",2,[{n:"pailin",f:"flustered",l:"casual",t:"……珀洛伊一定会抱怨。不过学费由我来付"}])]}],
  [{n:"nar",bg:"camp",t:"派琳打电话给呵叻的爸爸，开了免提让你也听见"},{n:"pailin",f:"happy",l:"casual",t:"爸爸，这是我的朋友……不是从数据来的朋友"},{n:"nar",t:"爸爸沉默了一下，然后问，这个朋友能不能跑山"},
   {choice:[PC("告诉爸爸自己能跑，也谢谢他把派琳教得这么好",3,[{n:"pailin",f:"flustered",l:"casual",t:"……爸爸说也要给你计时。也就是说，他把你算成家里的一员了"}]),PC("告诉爸爸，派琳现在也还是力气很大",2,[{n:"pailin",f:"happy",l:"casual",t:"爸爸说：“力气大是好事，她可是我女儿”……这句话，我隔了十年才又听到"}])]}]]});
const XFR=["baibua","tabtim","chaba","alicia","prod_B","pailin"];
const xfOn=(G,id)=>{const f=G.F[id];if(!f||isAway(G,id))return false;if(id==="prod_B"||id==="pailin")return typeof xlOn==="function"&&xlOn(G,id);return !!(G.region&&G.region.joined&&G.region.joined[id]!=null&&f.camp==="player");};
for(const id of XFR){
  EVENTS.push({id:"xf60_"+id,look:"casual",bg:"camp",pri:30,when:G=>xfOn(G,id)&&(G.F[id].bond||0)>=60&&(G.F[id].bond||0)<75&&!isLovAny(G,id)&&!platonic(G,id)&&!G.seen["f60_"+id],steps:[{inject:G=>fork60Steps(G,id,"casual")}]});
  EVENTS.push({id:"xpact_"+id,look:"casual",bg:"camp_night",pri:40,when:G=>xfOn(G,id)&&pactDue(G,id),steps:[{inject:G=>pactSteps(G,id)}]});
  [4,10].forEach((wk,k)=>EVENTS.push({id:"xpd_"+id+"_"+k,look:"casual",bg:"camp",pri:25,when:G=>xfOn(G,id)&&isPact(G,id)&&!isLovAny(G,id)&&absWeek(G)-G.pact[id]>=wk&&(k===0||!!G.seen["xpd_"+id+"_0"]),steps:[{inject:G=>lvSteps(PACT_DATES[id][k],null,G,id,false)}]}));}
/* the year-end line for a sworn friend, after her own year-end scene */
const PACT_END={kati:[{n:"kati",f:"happy",l:"casual",t:"明年我们也一起关拳馆的灯吧。我已经不是因为害怕才训练了，是因为有人在拳台边等我，才训练的"}],
 mali:[{n:"mali",f:"happy",l:"casual",t:"茉莉的椰香饼店，窗边的位子给你留好了哦。因为是家人，一铢都不用付～"}],
 rin:[{n:"rin",f:"happy",l:"casual",t:"三年计划的每一页上都有你的名字，在唯一一个我不需要计算的栏位里"}],
 ploy:[{n:"ploy",f:"happy",l:"casual",t:"明年也一起早上五点跑步吧。多慢都没关系，只要跑在我旁边"}],
 fah:[{n:"fah",f:"happy",l:"casual",t:"奶奶说明年除夕也要你来。才不是珐约你的！是奶奶约的！不过珐会在家门口等"}]};
Object.assign(PACT_END,{baibua:[{n:"baibua",f:"happy",l:"casual",t:"明年也一起织布吧，我们的布还没织完呢"}],
 tabtim:[{n:"tabtim",f:"happy",l:"casual",t:"明年青木瓜沙拉的第一盘也是经理的，已经先预约好了"}],
 chaba:[{n:"chaba",f:"happy",l:"casual",t:"……明年，这个结还是会跟现在一样紧。查芭确认过了"}],
 alicia:[{n:"alicia",f:"happy",l:"casual",t:"Happy New Year。明年我们也继续没有剧本吧"}],
 prod_B:[{n:"prod_B",f:"happy",l:"casual",t:"今年你的照片有十二张，明年再从一开始数"}],
 pailin:[{n:"pailin",f:"happy",l:"casual",t:"今年我给很多事情计了时。最好的那些时间里，全都有你"}]});

// ---------- ENDINGS ----------
// v1.50: from year 2 on, the year closes with a recap instead of the story ending
// v1.82.2: year-end memory album — built from what the save already records (fights, honors, joins, pets, festivals, birthdays)
const memSeasonOf=abs=>Math.floor((abs-1)/52)+1,memWeekOf=abs=>((abs-1)%52)+1;
const MEM_BIG=new Set(["ploy","fah","pailin","vector_A","vector_B","prod_A","prod_B"]);
function yearMemories(G,y){const M=[],nm=id=>(G.F[id]&&G.F[id].name)||"";
  for(const h of (G.honors||[]))if(h.season===y&&G.F[h.id])M.push({pri:100,wk:h.week,bg:"hall",txt:`${nm(h.id)} 夺得 ${honorLabel(h.kind,h.venue)} · 级别 ${h.div}`});
  const joins=(G.joinLog||[]).slice();const fl=G.flags||{};
  if(fl.fahJoinedAbs!=null&&!joins.some(j=>j.id==="fah"))joins.push({id:"fah",season:memSeasonOf(fl.fahJoinedAbs),wk:memWeekOf(fl.fahJoinedAbs)});
  if(fl.ployJoinedAbs!=null&&!joins.some(j=>j.id==="ploy"))joins.push({id:"ploy",season:memSeasonOf(fl.ployJoinedAbs),wk:memWeekOf(fl.ployJoinedAbs)});
  for(const j of joins)if(j.season===y&&G.F[j.id]&&G.F[j.id].camp==="player")M.push({pri:90,wk:j.wk,bg:"camp",txt:`${nm(j.id)} 搬进了诗里猜拳馆`});
  for(const [k,w] of Object.entries(G.lovWk||{}))if(w!=null&&isLov(G,k)&&memSeasonOf(w)===y)M.push({pri:85,wk:memWeekOf(w),bg:"night",txt:`${nm(k)} 与经理决定交往`});
  const cal=(G.cal||[]).filter(c=>(c.season||1)===y);
  const allW=(G.cal||[]).filter(c=>c.res==="W").sort((a,b)=>(a.absWeek||0)-(b.absWeek||0));
  if(allW[0]&&(allW[0].season||1)===y)M.push({pri:78,wk:allW[0].wk,bg:"ring",txt:`拳馆的第一场胜利 · ${nm(allW[0].a)}胜${allW[0].bn||"对手"}`});
  const seenBig=new Set();
  for(const c of cal)if(c.res==="W"&&MEM_BIG.has(c.b)&&!seenBig.has(c.b)){seenBig.add(c.b);M.push({pri:c.b==="ploy"||c.b==="pailin"?82:72,wk:c.wk,bg:"final",txt:`${nm(c.a)}打倒${c.bn||nm(c.b)}，成功了`});}
  const ko=cal.filter(c=>c.res==="W"&&/KO|น็อก/.test(c.type||"")).length;if(ko>=3)M.push({pri:50,wk:null,bg:"ring",txt:`今年我们拳馆KO胜 ${ko} 场`});
  for(const p of (G.pets||[]))if(p.since!=null&&memSeasonOf(p.since)===y)M.push({pri:60,wk:memWeekOf(p.since),bg:"camp",txt:`${p.name} 成为拳馆的新成员`});
  const SY=G.seenY||{};
  if(SY.fest_songkran===y)M.push({pri:40,wk:47,bg:"temple",txt:"泼水节，全馆互相泼水，连丹师傅都湿透了"});
  if(SY.fest_krathong===y)M.push({pri:40,wk:26,bg:"river",txt:"在河边一起放水灯，许了什么愿，谁都不肯说"});
  if(SY.fest_newyear===y)M.push({pri:38,wk:32,bg:"market",txt:"和全馆的人一起迎接新年"});
  for(const id of ["kati","mali","rin","ploy","fah"])if(SY["bday_"+id]===y&&G.F[id])M.push({pri:36,wk:bdayWeek(id),bg:"cafe",txt:`生日：${nm(id)}`});
  const vr=(G.vecRec||{})[y];if(vr&&vr.w+vr.l>0)M.push({pri:65,wk:null,bg:"hall",txt:`今年和维克特拳馆的对决，诗里猜获胜 ${vr.w} 负 ${vr.l}`});
  return M;}
function pickMemories(M,n){return M.slice().sort((a,b)=>b.pri-a.pri).slice(0,n).sort((a,b)=>(a.wk||99)-(b.wk||99));}
function memStep(m,y){return {n:"nar",bg:m.bg,t:`📷 ${m.wk?`第${y}年  第${m.wk}周`:`第${y}年 `} · ${m.txt}`};}
function yearAlbumSteps(G){const y=G.season||1,mem=pickMemories(yearMemories(G,y),6),cal=(G.cal||[]).filter(c=>(c.season||1)===y);
  const w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length,hon=(G.honors||[]).filter(h=>h.season===y).length;
  const out=[{n:"nar",bg:"camp",t:`拍年度合照之前，卡蒂翻开拳馆厚厚的相簿，翻到第${y}年 `}];
  if(mem.length)out.push(...mem.map(m=>memStep(m,y)));else out.push({n:"nar",bg:"gym",t:`📷 第${y}年  · 每天早上静静训练的一年，没有人受重伤，也没有人灰心`});
  out.push({n:"nar",bg:"camp",t:`总结：第${y}年 ：胜 ${w} 负 ${l}${hon?` · 荣誉 ${hon} 项`:""} · 学员 ${students(G)} 人 · 拳馆资金 ${fmt(G.cash)}`});
  return out;}
// Year 5 closes the main story: one memory per year, totals, and a word for Grandpa Chai
function fiveYearSteps(G){const out=[{n:"nar",bg:"camp",t:"五张年度合照排在拳馆的墙上，大家看得比哪一年都久"}];
  for(let y=1;y<=5;y++){const top=pickMemories(yearMemories(G,y),1)[0];out.push(top?{...memStep(top,y),t:`🖼️ 第${y}年  · ${top.txt}`}:{n:"nar",bg:"gym",t:`🖼️ 第${y}年  · 大家每天早上一起训练的一年`});}
  const cal=G.cal||[],w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length,hon=(G.honors||[]).length;
  const R=roster(G),top=R.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
  out.push({n:"nar",bg:"camp",t:`诗里猜拳馆的五年：出赛 ${w+l} 场，胜 ${w} · 荣誉 ${hon} 项 · 拳馆选手 ${R.length} 人`});
  out.push({n:"coach",bg:"letter",t:"五年前，这间拳馆只有一身债、会漏雨的屋顶，和一个不肯停止训练的女孩……猜师傅一定在某个地方笑着"});
  if(R.some(f=>f.id==="kati"))out.push({n:"kati",f:"happy",l:"casual",t:`爷爷，我们拳馆再也不会关门了。而且，我也不再是一个人了`});
  if(top&&top.id!=="kati")out.push({n:top.id,f:"happy",l:"casual",t:`${CALL(G,top.id)}，第六年也要像这样在一起哦`});
  return out;}
/* v1.91.543: a year spent winning regional belts and cups used to end with "no trophy this year" */
function rgYear(G,y){const H=(G.honors||[]).filter(h=>(h.season||1)===y&&G.F[h.id]&&G.F[h.id].camp==="player"),c=H.filter(h=>/^rg_/.test(h.kind)).length,b=H.filter(h=>h.kind==="rgbelt").length;
  return c?[{n:"coach",t:`今年咱们拳馆拿了${c}座地区奖杯，都摆在猜师傅的照片旁边了，我到现在还看不腻`}]:b?[{n:"coach",t:`今年咱们从外府带回了${b}条腰带，咱们的孩子打给全国人看了`}]:[];}
function yearEndScene(G){const y=G.season||1,R=roster(G),pChamp=Object.entries(G.champ).filter(([d,id])=>G.F[id]&&G.F[id].camp==="player").map(([d,id])=>G.F[id]);
  const top=R.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
  const steps=[{n:"nar",t:`五月底，诗里猜拳馆的第${y}年  落下了帷幕，大家在拳馆招牌前排成一排，拍下年度合照`},
    ...rgYear(G,y),
    rgYear(G,y).length&&!pChamp.length?{n:"coach",t:"明天还是五点起来跑步。……不过今晚先吃饱"}:pChamp.length?{n:"coach",t:`${pChamp.map(f=>f.name).join(" 和 ")} 拿下今年的府冠军，新奖杯已经摆进荣誉角，就在猜爷爷的照片旁边`}
      :{n:"coach",t:"今年还没拿到奖杯。可是大家都在，每天早上一起训练……泰拳馆要用这个来衡量"},
    G.debt>0?{n:"nar",t:`猜爷爷的债还剩 ${fmt(G.debt)}，一年一年慢慢还吧`}:{n:"nar",t:"诗里猜拳馆已经没有债了，拳馆的招牌完完全全属于大家"}];
  if(top)steps.push({n:top.id,f:"happy",l:"casual",t:`${CALL(G,top.id)}，明年也要像这样在一起哦`});
  if((G.pets||[]).length)steps.push({n:"nar",t:`${G.pets.map(p=>p.name).join(" ")} 也得入镜，帮宠物摆姿势，花的时间比人还久`});
  if(typeof loveYearEnd==="function")steps.push(...loveYearEnd(G,y)); /* v1.90.17: the route's year-end lines, and its ending from year 5 */
  steps.push({n:"nar",t:`定时相机咔嚓一声，照片：第${y}年 ，挂在拳馆墙上，就在去年那张旁边`});
  steps.unshift(...yearAlbumSteps(G));if(y===5)steps.push(...fiveYearSteps(G));
  return {key:"year",title:pChamp.length?`第${y}年  · 再次夺冠`:`第${y}年  · 拳馆继续前进`,steps,bg:"camp",look:"casual"};}
function endingScene(G){if(G.casual&&G.ended!=="bankrupt"&&typeof casualEnding==="function")return casualEnding(G); /* v1.91.361 Quick Mode */if((G.season||1)>=2&&G.ended!=="bankrupt")return yearEndScene(G);
  const pChamp=Object.entries(G.champ).filter(([d,id])=>G.F[id]&&G.F[id].camp==="player").map(([d,id])=>G.F[id]);
  const pFinal=[...G.finalists.A,...G.finalists.B].some(id=>G.F[id].camp==="player");
  const pQual=[...G.qual.A,...G.qual.B].some(id=>G.F[id].camp==="player");
  let key,title,steps=[];
  if(G.ended==="bankrupt"){key="bankrupt";title="拳馆暂时关闭";
    steps=[{n:"nar",bg:"camp",t:"账户连续好几周都是负数，银行寄来通知，要查封拳馆的土地"},
      {n:"kati",f:"sad",t:"……没关系。我去打庙会比赛赚钱，总有一天，我们再把这间拳馆开起来"},
      {n:"nar",t:"“诗里猜”的招牌被拆了下来。可是卡蒂把它收在床底下，每晚依旧缠好缠手带，继续训练"}];}
  else if(pChamp.length){key="champion";title="府大赛冠军！";
    steps=[{n:"nar",bg:"ring",t:`鼓声响彻拳台，${pChamp.map(f=>f.name).join("和")} 高举府冠军腰带，诗里猜泰拳馆再次回到了版图上`},
      {n:"coach",t:"猜师傅……您看到了吗。您的孙女，做到了"},
      {n:pChamp[0].id,f:"happy",t:"我们做到了！这是我们的拳馆！"}];}
  else if(pFinal||pQual){key="growth";title="虽然错过冠军，拳馆却成长了";
    steps=[{n:"nar",bg:"camp",t:"今年没有冠军腰带。可是诗里猜拳馆的名字，又在府里的泰拳界被人谈起了"},
      {n:"kati",f:"happy",t:"明年我们会走得更远，我答应你们"}];}
  else {key="survive";title="咬着牙守住了拳馆";
    steps=[{n:"nar",bg:"camp",t:"拳馆还开着。债还没还完，成绩也还不好，可是拳馆的灯没有熄"},
      {n:"kati",f:"happy",t:"第一年是最辛苦的，明年一定会更好"}];}
  if(key!=="bankrupt"&&typeof personalEnding==="function")steps.push(...personalEnding(G));
  if(G.harem&&key!=="bankrupt")steps.push(...haremYearEnd(G));
  else if(romFirst(G)&&key!=="bankrupt")steps.push({n:romFirst(G),f:"flustered",t:{kati:"明年也……像这样在一起吧。在拳馆里，在拳馆外，都一样",mali:"过年我带你回家，妈妈想见你呢～",
    rin:"明年的计划我已经做好了，每一页都有你的名字",ploy:"明年我们还是对手……也还是彼此重要的人",fah:"明年也要你请珐吃香肠，一直一直都要！"}[romFirst(G)]});
  steps.push(...y1Close(G,key));
  steps.push(...season2Hooks(G,key));
  steps.push(...y1Tease(G,key));
  return {key,title,steps};
}

// v1.5: face-off before a canon vs canon fight (angry portraits), once per opponent per stage
const TAUNTS={
 kati_fah:[["fah","来得好啊，废拳馆的徒弟。今晚让你一辈子记住黄金虎的名字"],["kati","我们拳馆已经不是废拳馆了！还有，该记住名字的人……是你，记住诗里猜的名字！"]],
 kati_ploy:[["ploy","卡蒂，你的拳不错，就是性子太急。今晚我教你呵叻的打法"],["kati","教得了就来教教看，珀洛伊姐！我已经不是那个只会站着挨打的孩子了！"]],
 mali_fah:[["fah","爱哭鬼猜也小妹，还敢上来啊？小心头上的花别被打掉了"],["mali","别看不起人！护、拨、闭、开……我会打到你眼冒金星！"]],
 mali_ploy:[["ploy","茉莉，猜也流的架势很漂亮。不过，光漂亮赢不了"],["mali","那今天就让姐姐看看，茉莉赢得漂漂亮亮！"]],
 rin_fah:[["fah","眼镜妹，自己上来打啦？你的试算表有没有告诉你第几回合会被KO？"],["rin","有。第3回合……是你被KO，概率72%"]],
 rin_ploy:[["ploy","没想到会跟曾经是我们拳馆工作人员的琳……站在相反的角落"],["rin","我从很久以前就在想了，要怎么赢，也都计划好了"]],
};
function tauntScene(G,me,op){const T=TAUNTS[`${me}_${op}`];if(!T)return null;
  return [{n:"nar",t:vary("face",["拳台中央，爪哇双簧管响起之前，两位选手面对面站着","裁判把两人叫到中央，距离不到一尺","聚光灯照着拳台中央，两位选手互相瞪视，谁都不移开视线","开赛前，观众一片寂静，两位选手在拳台中央相对而立"])},
    {n:T[0][0],f:"angry",l:"fight",t:T[0][1]},{n:T[1][0],f:"angry",l:"fight",with:T[0][0],t:T[1][1]},
    {n:"nar",t:vary("face2",["欢声雷动，裁判让两人回到角落","裁判把两人隔开。两人的视线都没移开，各自退回角落","播报员压过欢呼声大喊，两人同时转身回到角落","观众一阵骚动，裁判不得不举手把两人分开"])}];}

// ---------- v1.7: mid-season dilemmas (one decision, real trade-offs, each once) ----------
const DILEMMAS=[
 {id:"d_sponsor",from:10,to:40,need:G=>true,bg:"camp",look:"train",steps:[
  {n:"nar",t:"市场金店的老板来到拳馆，递来一个红包"},
  {n:"coach",t:"他说新店开幕，我们选手去打一场表演赛，就赞助 ฿15,000。累是肯定累的，不过这笔钱可不少"},
  {choice:[{t:"接受，钱很重要（+฿15,000 · 全员疲劳 +15）",fx:G=>{G.cash+=15000;roster(G).forEach(f=>f.fatigue=Math.min(100,f.fatigue+15));add(G,"kati","morale",-4);},then:[{n:"kati",f:"pout",l:"train",t:"在金店门口打表演赛……好，为了拳馆"}]},
   {t:"婉拒，不想让选手累着（名望 +0.5）",fx:G=>{G.rep+=.5;add(G,"kati","trust",4);},then:[{n:"kati",f:"happy",l:"train",t:"谢谢你先替我们着想"}]}]}]},
 {id:"d_roof",from:12,to:44,need:G=>!(G.seen&&G.seen.h_roof),bg:"gym",look:"train",steps:[
  {n:"nar",t:"昨晚的暴风雨让训练场东边的屋顶漏水，水滴在拳台正中央"},
  {n:"coach",t:"马上修要 ฿6,000。放着不管，地板湿滑没法专心练，拳馆也显得破旧"},
  {choice:[{t:"马上修（-฿6,000）",fx:G=>{G.cash-=6000;},then:[{n:"coach",t:"好。这种事越放越贵"}]},
   {t:"先等等（拳馆损坏 · 士气 -5）",fx:G=>{G.camp.beauty=Math.max(0,G.camp.beauty-2);roster(G).forEach(f=>f.morale=Math.max(0,f.morale-5));},then:[{n:"kati",f:"pout",l:"train",t:"一边打滑一边练……没关系，我忍得住"}]}]}]},
 {id:"d_bet",from:16,to:46,need:G=>G.bookings.some(b=>G.F[b.a].camp==="player"),bg:"night",look:"fight",steps:[
  {n:"nar",t:"晚上九点，一个戴墨镜的男人在拳馆门口等着，小声说自己是镇上赌场派来的"},
  {n:"nar",t:"“下一场，让你们选手第3回合输掉。给你两万，没人会知道”"},
  {choice:[{t:"把他赶出拳馆（名望 +1）",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",5));},then:[{n:"coach",t:"猜师傅也赶走过三个这种人。你像他，我很高兴"}]},
   {t:"收下钱（+฿20,000 · 名望 -4 · 信任大幅下降）",fx:G=>{G.cash+=20000;G.rep=Math.max(0,G.rep-4);roster(G).forEach(f=>{add(G,f.id,"trust",-15);add(G,f.id,"morale",-10);});G.flags.tookBribe=true;},then:[{n:"kati",f:"sad",l:"fight",t:"……我全都听到了。我们拳馆，怎么会……"}]}]}]},
 {id:"d_tv",from:14,to:42,need:G=>G.rep>=14,bg:"camp",look:"train",steps:[
  {n:"nar",t:"当地纪录片节目的工作人员打电话来，说想花三天拍摄女子泰拳馆的生活"},
  {choice:[{t:"允许拍摄（名望 +1.5 · 全员疲劳 +6）",fx:G=>{G.rep+=1.5;roster(G).forEach(f=>f.fatigue=Math.min(100,f.fatigue+6));},then:[{n:"kati",f:"flustered",l:"train",t:"要、要对着镜头笑吗？我不太会笑啦！"}]},
   {t:"婉拒，想安静训练",fx:G=>{roster(G).forEach(f=>f.morale=Math.min(100,f.morale+2));},then:[{n:"coach",t:"也好，等我们当上冠军再让他们来拍"}]}]}]},
 {id:"d_mali_leave",from:12,to:40,need:G=>G.F.mali.camp==="player",bg:"camp",look:"casual",steps:[
  {n:"mali",f:"sad",l:"casual",t:"老板……妈妈打电话来，说田里的稻子熟了，却没人帮忙收割。我可以回家一个星期吗？"},
  {choice:[{t:"去吧，家人很重要（茉莉休息1周）",fx:G=>{const f=G.F.mali;f.plan.preset="rest";f.fatigue=0;add(G,"mali","bond",5);add(G,"mali","trust",8);},then:[{n:"mali",f:"flustered",l:"casual",t:"谢谢你！我会带新米回来给全馆当伴手礼～"}]},
   {t:"现在是重要时期，希望你留下来训练",fx:G=>{add(G,"mali","morale",-12);add(G,"mali","bond",-3);},then:[{n:"mali",f:"sad",l:"casual",t:"好，我知道了"}]}]}]},
 {id:"d_rin_poach",from:20,to:44,need:G=>G.F.rin.camp==="player",bg:"camp",look:"casual",steps:[
  {n:"nar",t:"琳把一封信放在桌上，说黄金虎开三倍薪水，邀她回去当分析师"},
  {n:"rin",f:"happy",l:"casual",t:"我只是想让你知道，不是来要求加薪的"},
  {choice:[{t:"直接问她想待在哪里",fx:G=>{add(G,"rin","bond",5);add(G,"rin","trust",6);},then:[{n:"rin",f:"flustered",l:"casual",t:"……这里。根据数字，在这里成长得更快……而且，不只是数字的问题"}]},
   {t:"跟着加薪（+฿1,000/周）",fx:G=>{G.F.rin.wage+=1000;add(G,"rin","trust",3);},then:[{n:"rin",f:"flustered",l:"casual",t:"我说了不是来要钱的……不过，谢谢你"}]}]}]},
 {id:"d_poor_kid",from:9,to:46,need:G=>true,bg:"camp",look:"train",steps:[
  {n:"nar",t:"一个瘦瘦的女孩每天傍晚趴在围栏上。今天她鼓起勇气走进来，问能不能免费学"},
  {choice:[{t:"免费教她（名望 +0.8）",fx:G=>{G.rep+=.8;add(G,"kati","bond",3);},then:[{n:"kati",f:"happy",l:"train",t:"我来教！就像当初这间拳馆收留我那样"}]},
   {t:"拳馆还没有余力免费收人",fx:G=>{},then:[{n:"kati",f:"happy",l:"train",t:"好。那我午休时间偷偷教她"}]}]}]},
 {id:"d_fah_night",from:24,to:46,need:G=>G.F.fah.met,bg:"night",look:"casual",steps:[
  {n:"nar",t:"晚上十一点，有人敲拳馆的门。珐站在门口，浑身发抖，嘴唇发白"},
  {n:"fah",f:"sad",l:"casual",t:"老板叫我五天瘦三公斤……今晚借我训练场就好。我们拳馆有人盯着"},
  {choice:[{t:"让她进来，煮粥给她喝",fx:G=>{add(G,"fah","bond",6);add(G,"kati","bond",-2);},then:[{n:"fah",f:"flustered",l:"casual",t:"……你是笨蛋吗，干吗帮对手……谢啦"},{n:"kati",f:"pout",l:"casual",with:"fah",t:"那是我的粥耶！"}]},
   {t:"不插手别家拳馆的事",fx:G=>{add(G,"fah","bond",-4);},then:[{n:"fah",f:"pout",l:"casual",t:"哼，行。反正珐本来就没指望什么"}]}]}]},
 {id:"d_ankle",from:8,to:46,need:G=>G.bookings.some(b=>G.F[b.a].camp==="player"&&b.week-G.week<=2),bg:"gym",look:"train",steps:[
  {n:"nar",t:G=>{const b=G.bookings.find(b=>G.F[b.a].camp==="player"&&b.week-G.week<=2);G.tmpAnkle=b.a;return `${G.F[b.a].name} 晨练后走路一拐一拐，左脚踝有点肿，离比赛不到两周`;}},
  {choice:[{t:"照预定出赛（疲劳 +15）",fx:G=>{const f=G.F[G.tmpAnkle];f.fatigue=Math.min(100,f.fatigue+15);add(G,f.id,"morale",4);},then:[{n:"coach",t:"贴布缠紧一点，少用左脚踢"}]},
   {t:"让她休息，退出比赛（名望 -1）",fx:G=>{const id=G.tmpAnkle;G.bookings=G.bookings.filter(b=>b.a!==id);G.rep=Math.max(0,G.rep-1);add(G,id,"trust",8);G.F[id].plan.preset="rest";},then:[{n:"coach",t:"正确的判断。选手的身体只有一个"}]}]}]},
];
// v1.7: recurring NPC rivals — a line of personality before the bell
const PERSONA={
 "占彭 · 巴硕":{tag:"前区冠军 · 毒舌",line:"废拳馆又开了？那我就再把它拆一次"},
 "珮瓦 · 侬师门徒":{tag:"技术派 · 有礼貌",line:"来打一场好比赛吧。侬师傅向丹师傅问好"},
 "木达 · 暹罗荣耀":{tag:"爱表演 · 喜欢煽动观众",line:"镜头在哪！今天得KO得漂漂亮亮！"},
 "钻星 · 湄屏之女":{tag:"清迈姑娘 · 硬骨头",line:"屏河从来没停过，我也一步都不退！"},
 "南蓬 · 威莱蓬":{tag:"新人 · 怯场",line:"请、请多指教！不准放水哦！"},
 "赛珐 · 旺塔威":{tag:"全县最快",line:"先跟得上我，再来想怎么赢"},
 "木达 · 金钢印迪":{tag:"冷淡 · 从来不笑",line:"…"},
 "布萨芭 · 盛通拳馆":{tag:"去年的B级冠军",line:"那条腰带还在我们拳馆，以后也会是"},
 "香兰 · 北城":{tag:"膝击型 · 高个子",line:"我的距离……你进不来"},
 "宽考 · 猜瓦":{tag:"农家女儿 · 耐打",line:"我一整年都在割稻，这点程度不会累"},
};
const DEBT_CLEAR_SCENE=[
 {n:"nar",bg:"camp",t:"合作社寄来的最后一张收据，摆在架子上，就在猜师傅旧照片的旁边"},
 {n:"coach",t:"猜师傅背了三年的债……结束了。他一定在天上哈哈大笑吧"},
 {n:"kati",f:"sad",l:"casual",with:"coach",t:"爷爷……我不再是拳馆的负担了"},
 {n:"kati",f:"flustered",l:"casual",t:"谢谢你，老板……真的，谢谢你"}];

// ================= v1.12 mid-season events (weeks 20–43) =================
const R_ALL=(G,fn)=>roster(G).forEach(fn);
EVENTS.push(
 {id:"open_day",look:"fight",when:G=>G.week>=22,bg:"gym",steps:[
  {n:"nar",t:"星期天早上，巷子里的孩子在拳馆围栏上趴成一排，还有家长拿手机录影"},
  {n:"kati",f:"surprised",t:G=>y1Qual(G)?"老板！来看我们训练的人比平常多，自从区大赛赢了以后":"老板！来看训练的人比平常多好多！明明区大赛才刚输！"},
  {n:"coach",t:"开放拳馆一天，让大家免费体验也不错。会有点累，可是能赢得这一带的人心"},
  {choice:[{t:"举办儿童泰拳日（名望 +1 · 选手疲劳 +8）",fx:G=>{G.rep+=1;R_ALL(G,f=>f.fatigue=Math.min(100,f.fatigue+8));add(G,"kati","morale",5);},
      then:[{n:"kati",f:"happy",t:"小朋友，像这样摆好防守！手抬高～好棒！"},{n:"nar",t:"傍晚，三位家长来询问定期课程"}]},
    {t:"各位抱歉，现在想专心训练（士气 +3）",fx:G=>R_ALL(G,f=>f.morale=Math.min(100,f.morale+3)),then:[{n:"kati",f:"happy",t:"等我们当上冠军，再把拳馆大大敞开吧"}]}]}]},

 {id:"storm",look:"fight",when:G=>G.week>=25,bg:"night",steps:[
  {n:"nar",t:"半夜来了暴风雨，风大得像要掀掉铁皮屋顶，水开始流进训练场"},
  {n:"kati",f:"surprised",t:"咦！沙袋全都泡在水里了！快帮忙搬到高处！"},
  {n:"coach",t:"以前水从没淹到这里过。不修好排水槽，还会再发生"},
  {choice:[{t:"马上叫工人来修排水槽（−฿6,000 · 拳馆更漂亮）",fx:G=>{G.cash-=6000;G.camp.beauty=Math.min(10,G.camp.beauty+1);},then:[{n:"nar",t:"工人一早就来了，拳馆一天就干了"}]},
    {t:"请巷子里的人帮忙（免费 · 名望 +0.5 · 全员疲劳 +6）",fx:G=>{G.rep+=.5;R_ALL(G,f=>f.fatigue=Math.min(100,f.fatigue+6));add(G,"kati","bond",3);},
      then:[{n:"nar",t:"海南鸡饭店的大叔、青木瓜沙拉店的阿姨、巷子里的孩子们，一起帮忙舀水舀到天亮"},{n:"kati",f:"happy",t:"我们拳馆……比我想的还要受更多人喜爱呢"}]}]}]},

 {id:"temple_fair_fight",look:"fight",when:G=>G.week>=29,bg:"fair",steps:[
  {n:"nar",t:"拳馆附近的寺庙举办一年一度的庙会，住持派人来，邀请诗里猜拳馆在庙会拳台打表演赛"},
  {n:"coach",t:"猜师傅那时候，我们拳馆每年都在这个庙会打。赚不到钱，可是全区的人都记住了拳馆的名字"},
  {choice:[{t:"接受表演赛（名望 +1.2 · +฿2,000 · 疲劳 +10）",fx:G=>{G.rep+=1.2;G.cash+=2000;R_ALL(G,f=>f.fatigue=Math.min(100,f.fatigue+10));},
      then:[{n:"nar",t:"笛声和鼓声响遍寺庙，诗里猜拳馆的选手每出一招，观众就欢呼一次"},{n:"kati",f:"happy",t:"我人生的第一场比赛，就是在这个庙会拳台上打的！"}]},
    {t:"只派丹师傅去表演拜师舞（名望 +0.5）",fx:G=>{G.rep+=.5;},then:[{n:"coach",t:"年纪大了，舞可没退步。谁说我跳得不好看，就来看看"}]}]}]},

 {id:"kati_knee",look:"fight",when:G=>G.week>=31&&G.F.kati.camp==="player",bg:"night",steps:[
  {n:"nar",t:"训练后，你看到卡蒂一个人在拳馆角落，往那个老毛病的膝盖上贴贴布"},
  {n:"kati",f:"surprised",t:"啊！老板……没什么，只是有点紧绷"},
  {n:"coach",t:"是动过手术的那边膝盖。现在硬撑，可能整个赛季都泡汤"},
  {choice:[{t:"让她休息两周，不接受反驳（信任 +6 · 疲劳 −20）",fx:G=>{const f=G.F.kati;f.fatigue=Math.max(0,f.fatigue-20);add(G,"kati","trust",6);f.plan.preset="rest";},
      then:[{n:"kati",f:"sad",t:"……知道了。不过我要坐着看大家训练，请别叫我回家"}]},
    {t:"相信她，降低强度继续训练（士气 +6）",fx:G=>{add(G,"kati","morale",6);G.F.kati.plan.intensity="light";},
      then:[{n:"kati",f:"happy",t:"谢谢你相信我。我不会勉强的，我保证！"}]}]}]},

 {id:"ploy_doubt",look:"casual",when:G=>G.week>=33&&G.F.ploy.met&&G.F.ploy.camp!=="player",bg:"river",steps:[
  {n:"nar",t:"太阳下山的河边，你看到珀洛伊一个人坐着，拳套放在旁边"},
  {n:"ploy",f:"sad",t:"老板说，今年没当上冠军就要换队长……我为那间拳馆付出了十年，价值却只等于一场比赛"},
  {choice:[{t:"你的价值不是由冠军腰带决定的",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",t:"……对对手说这种话，不怕我赢吗？"}]},
    {t:"那就赢给他看。不过不是为了他，是为了你自己",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","morale",8);},then:[{n:"ploy",f:"happy",t:"为了自己……从来没有人对我说过这种话。谢谢你"}]}]}]},

 {id:"daeng_past",look:"fight",when:G=>G.week>=35,bg:"night",steps:[
  {n:"nar",t:"那天晚上，丹师傅在拳馆唯一的一盏灯下，擦拭一个褪色的旧蒙空"},
  {n:"coach",t:"这个蒙空，是我还年轻的时候，府冠军赛那天猜师傅给我戴上的。那晚我的膝盖废了，可是我从没后悔踏上拳台"},
  {n:"coach",t:"拜师舞不只是漂亮的舞，是用来告诉自己，自己不是一个人在打"},
  {choice:[{t:"请他教大家拜师舞（全员士气 +6）",fx:G=>R_ALL(G,f=>f.morale=Math.min(100,f.morale+6)),then:[{n:"nar",t:"那一周，大家每天早上跑步前都练习“四面梵天”的舞步"}]},
    {t:"请他把这个蒙空留给进决赛的选手（全员信任 +4）",fx:G=>R_ALL(G,f=>f.trust=Math.min(100,f.trust+4)),then:[{n:"coach",t:"……好。今年我们要是有人进决赛，我就亲手给她戴上"}]}]}]},

 {id:"buyout",look:"fight",when:G=>G.week>=37,bg:"gym",steps:[
  {n:"nar",show:[{id:"npc:tiger_boss"}],t:"一辆金色轿车停在拳馆门口，黄金虎的老板拿着厚厚的牛皮纸信封走了进来"},
  {n:"nar",t:"“五十万，我买下这间拳馆的名字。选手转来我们这儿，薪水加倍。你也没债了，大家都开心吧”"},
  {n:"kati",f:"angry",t:"…"},
  /* v1.91.526: the debt is her knee — she hears the price and blames herself */
  {inject:G=>G.debt>0&&evSeen({id:"debt_visit"})&&inCamp(G,"kati")?[{n:"kati",f:"sad",t:"五十万……爷爷的债，全都还得清了耶"},{n:"kati",f:"sad",t:"要不是因为我的膝盖，拳馆的大家就不用被那种人说这些话了"}]:[]},
  {choice:[{t:"这间拳馆不卖（全员士气 +10 · 信任 +5）",fx:G=>R_ALL(G,f=>{f.morale=Math.min(100,f.morale+10);f.trust=Math.min(100,f.trust+5);}),
      then:[{n:"kati",f:"happy",t:"听到没，老板！诗里猜拳馆不卖！请回吧！"}]},
    {t:"说要考虑一下（获得时间补偿 ฿10,000 · 全员信任 −6）",fx:G=>{G.cash+=10000;R_ALL(G,f=>f.trust=Math.max(0,f.trust-6));},
      then:[{n:"kati",f:"sad",t:"……老板，你真的打算卖掉我们拳馆吗？"},{n:"nar",t:"隔天你把信封退了回去。可是拳馆的沉默，又持续了好几天"}]}]}]},

 {id:"songkran",look:"casual",when:G=>G.week>=47&&(G.season||1)===1,bg:"songkran",steps:[
  {n:"nar",t:"泼水节到了，拳馆停练半天，大家一起用加了泰式香水的水洒在丹师傅手上致敬"},
  {n:"coach",t:"愿大家平安健康、不受伤不生病，打出不愧对诗里猜这个名字的比赛……"},
  {n:"nar",t:"阿丹姨捧着银钵从店里出来，第一个给卡蒂的手洒水，就像奶奶以前每年做的那样。今天也是卡蒂的生日"},
  {n:"kati",f:"flustered",t:"阿丹姨每年都替我祈求不要受伤……今年，我会努力让阿姨的祈祷实现"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"happy",t:"泼完水要快点擦干哦～七点新闻后的那部剧大结局！还不知道男主角会不会求婚呢！"}]:[]},
  {n:"kati",f:"happy",t:"仪式结束了吧。那么——泼水啦！！！"},
  {choice:[{t:"用满满一钵水泼回去（全员士气 +8 · 疲劳 −10）",fx:G=>R_ALL(G,f=>{f.morale=Math.min(100,f.morale+8);f.fatigue=Math.max(0,f.fatigue-10);}),
      then:[{n:"kati",f:"flustered",t:"冰得要冻僵了！可是……今年最开心就是现在"}]},
    {t:"躲到丹师傅身后（换丹师傅全身湿透）",fx:G=>{add(G,"kati","bond",3);},then:[{n:"coach",t:"喂！……老板！给我记住！"},{n:"kati",f:"happy",t:"啊哈哈哈，丹师傅全身都湿透了！"}]}]}]}
);

// ================= v1.12 date twists — something unexpected on some outings =================
const DATE_TWISTS=[
 {id:"rain",t:f=>`突然下起大雨，你和 ${f.name} 跑到同一家店的屋檐下躲雨，肩膀不经意地靠在一起`,
  choice:[{t:"脱下外套，盖在她头上",sc:3,rep:"……谢谢你。换你湿掉了呢"},{t:"邀她一起在雨中跑回去",sc:2,rep:"好像笨蛋！可是……好好玩"}]},
 {id:"fan",t:f=>`一个小女孩跑过来要签名，对象是 ${f.name}：“姐姐的比赛我每场都看！”`,
  choice:[{t:"帮两个人拍照",sc:3,rep:"我居然有粉丝……紧张到手都在抖"},{t:"告诉女孩，姐姐现在在休息",sc:-1,rep:"……没关系，签个名很快的"}]},
 {id:"vendor",t:f=>`路边的小贩阿姨叫住你们：“哎呀，是情侣吗？真可爱。送她一个花环嘛”`,
  choice:[{t:"买花环送给她",sc:3,rep:"不、不是情侣啦，阿姨！……不过花环好香哦"},{t:"笑着否认",sc:1,rep:"阿姨只是在开玩笑吧……对吧？"}]},
 {id:"cat",t:f=>`一只胖橘猫走过来蹭脚：${f.name}，然后在两个人面前躺下，露出了肚皮`,
  choice:[{t:"蹲下来一起摸猫",sc:2,rep:"你看，它好像也喜欢你。真神奇，猫很少跟人亲近的"},{t:"打趣说猫的脸跟你很像",sc:-1,rep:"哪里像了！……是说胖胖的地方吗！？"}]},
 {id:"rival",t:f=>`路上碰到两个黄金虎的选手，他们嘲笑说：“经理带选手到处玩，都不用训练啊”`,
  choice:[{t:"不回嘴，默默站在她旁边",sc:2,rep:"谢谢你没让我一个人站着。拳台上见"},{t:"狠狠地回嘴",sc:0,rep:"冷静一点……不过，好爽快"}]},
];
function dateTwist(G,f,D,look){const r=srand(G,(f.twists||[]).length*13+f.id.charCodeAt(0));if(r>.4)return [];f.twists=f.twists||[];
  const pool=DATE_TWISTS.filter(x=>!f.twists.includes(x.id));if(!pool.length)return [];const T=pool[Math.floor(srand(G,f.id.charCodeAt(1)+97)*pool.length)];f.twists.push(T.id);
  return [{n:"nar",t:T.t(f)},{choice:T.choice.map(c=>({t:c.t,fx:()=>{D.score+=c.sc;},then:[{n:f.id,f:c.sc>=2?"flustered":c.sc<0?"pout":"happy",l:look,t:c.by&&c.by[f.id]||c.rep}]}))}];}

// ================= v1.13 temptations — someone else wants your time =================
const topBond=G=>Math.max(...CANON_IDS.map(id=>G.F[id].met?G.F[id].bond:0));
const tempt=(id,wk,steps)=>({id:"tempt_"+id,look:"casual",when:G=>G.week>=wk&&G.F[id].met&&!G.freeUsed&&topBond(G)-G.F[id].bond>=12,bg:"food",steps:[
  ...steps,{choice:[{t:"一起去（用掉本周的空闲时间）",fx:G=>{G.freeUsed=true;add(G,id,"bond",6);add(G,id,"trust",2);},then:[{n:id,f:"flustered",t:{kati:"太好了！那走吧！",mali:"真的吗！怕你走丢，茉莉牵着你的手！",rin:"……太好了，我准备了三种出游方案",ploy:"谢谢你……我很高兴",fah:"哼，早知道就早点约了！"}[id]}]},
    {t:"抱歉，这周已经有约了",fx:G=>add(G,id,"morale",-2),then:[{n:id,f:"pout",t:{kati:"……嗯，没关系。下次吧",mali:"呜……下次要空出来哦！",rin:"了解，这笔数据我会记录下来",ploy:"没关系，我习惯了",fah:"谁说想跟你一起去了！……我才没有失落呢"}[id]}]}]}]});
EVENTS.push(
 tempt("kati",16,[{n:"nar",t:"卡蒂站在你房门口捏着衣角，手里拿着两张电影票"},{n:"kati",f:"flustered",t:"那个……朋友给了我两张票，没有人可以一起去……要是老板你有空的话……"}]),
 tempt("mali",18,[{n:"nar",t:"厨房里飘来绿咖喱的香味，茉莉拿着汤勺探出头来"},{n:"mali",f:"happy",t:"经理！茉莉照妈妈的食谱做，做太多了……要不要一起去河边吃？"}]),
 tempt("rin",20,[{n:"nar",t:"琳递来一台满是图表的平板"},{n:"rin",f:"happy",t:"县大赛对手的分析做完了。不过我想听听你的意见……今天傍晚，咖啡馆，如果你没有安排的话"}]),
 tempt("ploy",24,[{n:"nar",t:"深夜，珀洛伊传来LINE讯息"},{n:"ploy",f:"flustered",t:"“明天我们拳馆附近有庙会……想一起逛的话，就来吧。不勉强”"}]),
 tempt("fah",22,[{n:"nar",t:"珐骑着小摩托车出现在拳馆门口"},{n:"fah",f:"angry",t:"喂！有空吗？去吃烤肉火锅，珐请客！……别误会，只是不想一个人吃！"}]));

// v1.13: Kru Daeng goes home for a short break — no coach hints while he is away
// v1.35: trust scenes, and the coach spells out what trust is for
EVENTS.push(
 {id:"trust_explain",look:"train",when:G=>G.week>=5,bg:"gym",steps:[
  {n:"coach",t:G=>`${ME(G)} 你知道吗，为什么有的选手，师傅从角落一喊就马上照做，有的却愣在那里`},
  {n:"coach",t:"是信任。选手信任我们，角落的指令才能成为武器，输了心也不会垮。去看看选手资料里那条金色的量条"},
  {n:"kati",f:"happy",l:"train",t:G=>`我早就相信 ${CALL(G,"kati")} 了！……除了说“再跑一圈就好”的时候`},
  {n:"coach",t:"信任，是靠一起做功德、拜师舞、不练到坏掉、不让拳馆赤字，一点一点累积起来的"},{fx:G=>add(G,"kati","trust",2)}]},
 {id:"trust_merit_kati",look:"casual",when:G=>G.week>=9&&inCamp(G,"kati"),bg:"temple",steps:[
  {n:"nar",t:"早上五点半，卡蒂端着一钵刚煮好的饭来敲门。今天是猜师傅的生日"},
  {n:"npc",who:"寺庙旁边的平奶奶",t:"哎呀，小卡蒂！那这位是……哦，阿猜托付拳馆的新经理吧。阿猜以前常夸你呢"},
  {n:"kati",f:"flustered",l:"casual",t:G=>`奶奶说得太夸张了啦！……不过我很高兴 ${CALL(G,"kati")} 也来了，以前每年都是我一个人布施`},
  {choice:[{t:"明年再一起来吧",fx:G=>{add(G,"kati","trust",6);add(G,"kati","bond",2);},then:[{n:"kati",f:"happy",l:"casual",t:"说好了哦！我写在日历上"},{n:"npc",who:"寺庙旁边的平奶奶",t:"真好真好。家里芒果糯米饭有多，带回拳馆吃吧"}]},
   {t:"猜师傅一定以你为荣",fx:G=>{add(G,"kati","trust",4);add(G,"kati","morale",6);},then:[{n:"kati",f:"happy",l:"casual",t:"……谢谢你。我会让爷爷看更多更多的比赛"}]}]},
  {n:"nar",t:"（卡蒂的信任上升了）"}]},
 {id:"trust_fish_mali",look:"casual",when:G=>G.week>=12&&inCamp(G,"mali"),bg:"river",steps:[
  {n:"nar",t:"茉莉从市场买回三条鳝鱼装在袋子里，说要放生积功德"},
  {n:"mali",f:"happy",l:"casual",t:G=>`在猜也家的时候，妈妈每年都带茉莉放生。今年妈妈来不了…… ${CALL(G,"mali")} 可以代替妈妈一起来吗？`},
  {n:"nar",t:"第三条鳝鱼不肯下水，缠上了茉莉的脚，尖叫声一直传到桥上"},
  {choice:[{t:"（冷静地帮她抓住鳝鱼）",fx:G=>{add(G,"mali","trust",6);},then:[{n:"mali",f:"flustered",l:"casual",t:G=>`${CALL(G,"mali")} 好厉害……茉莉要告诉妈妈，有人帮茉莉抓鳝鱼`}]},
   {t:"（笑到肚子痛）",fx:G=>{add(G,"mali","trust",3);add(G,"mali","bond",3);},then:[{n:"mali",f:"pout",l:"casual",t:"不好笑啦！……呵呵，虽然是有点好笑"}]}]},
  {n:"nar",t:"（茉莉的信任上升了）"}]},
 {id:"trust_plan_rin",look:"casual",when:G=>G.week>=16&&inCamp(G,"rin"),bg:"cafe",steps:[
  {n:"rin",f:"happy",l:"casual",t:G=>`${CALL(G,"rin")}，我自己写了三页比赛计划，这是第一次没让丹师傅检查。你愿意让我用吗？`},
  {n:"nar",t:"纸上画满箭头、数字，还有像肉包一样圆滚滚的选手图"},
  {choice:[{t:"我相信你的计划，就照这样用吧",fx:G=>{add(G,"rin","trust",8);add(G,"rin","morale",5);},then:[{n:"rin",f:"flustered",l:"casual",t:"……“相信”这个词没办法量化，不过感觉得到。谢谢你"}]},
   {t:"再让丹师傅看一次吧",fx:G=>{add(G,"rin","trust",1);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+.2);},then:[{n:"rin",f:"sad",l:"casual",t:"好，谨慎是合理的……我会改得更好"},{n:"nar",t:"（丹师傅改了两处，琳一字不漏地记下来，读比赛的能力稍微提升了）"}]}]}]});
// v1.37: more of Rin between joining and the late-season arc
EVENTS.push(
 {id:"rin_sheet",look:"train",when:G=>G.week>=18&&inCamp(G,"rin"),bg:"gym",steps:[
  {n:"nar",t:"星期一早上，练习室的墙上贴满了四十张A4纸，每张都有图表、箭头和拳馆选手的名字"},
  {n:"kati",f:"surprised",l:"train",t:"琳姐……这是什么？为什么我那张图的左手肘上，指着十一个箭头？"},
  {n:"rin",f:"happy",l:"train",t:"卡蒂的左手肘一累就会掉，平均每回合三次。挨了几次反击，我就画了几个箭头"},
  {n:"coach",t:"我教了二十年泰拳，头一次知道手肘掉下来也能做成图表"},
  {n:"nar",t:"墙的最底下角落有第四十一张，是星期六晚上琳输给普蕾的大富翁计分表，用红笔圈着“要求再战”"},
  {n:"rin",f:"flustered",l:"train",t:G=>`${CALL(G,"rin")}，我做得太过火了吗？在以前的拳馆，这些纸都被拿去包炸香蕉`},
  {choice:[{t:"继续做吧，我们拳馆需要这种东西",fx:G=>{add(G,"rin","trust",4);add(G,"rin","bond",3);G.F.kati.a.guard=Math.min(stCap(G.F.kati),G.F.kati.a.guard+.3);},then:[{n:"rin",f:"happy",l:"train",t:"……谢谢你。我也会做彩色版"},{n:"nar",t:"（卡蒂的防守稍微进步了）"}]},
   {t:"能不能减到十张左右？墙快要塌了",fx:G=>{add(G,"rin","bond",2);},then:[{n:"rin",f:"happy",l:"train",t:"十张吗……字会变小一点哦"},{n:"nar",t:"隔天，纸变成了十张，字跟蚂蚁一样大"}]}]}]},
 {id:"rin_glasses",look:"train",when:G=>G.week>=22&&inCamp(G,"rin"),bg:"gym",steps:[
  {n:"nar",t:"啪！打靶打到一半，琳的眼镜飞出去，砸在茉莉脚上，左边镜片裂出蜘蛛网般的纹路"},
  {n:"rin",f:"sad",l:"train",t:"没关系……我看得见……那个是茉莉吧"},
  {n:"mali",f:"flustered",l:"train",t:"那是沙袋，琳姐！茉莉在这里！"},
  {n:"rin",f:"flustered",l:"train",t:G=>`${CALL(G,"rin")}……我坦白吧。我近视三百度，正式比赛要摘眼镜，所以上台前必须把一切都记住。那就是所有数据的由来`},
  {choice:[{t:"（带她去镇上的眼镜店，自掏腰包付 ฿1,500）",fx:G=>{G.cash-=1500;add(G,"rin","bond",5);add(G,"rin","trust",4);MEM(G,"rin_glasses");},then:[{n:"rin",f:"flustered",l:"casual",t:"……这副镜框只有以前的一半重。钱我会还你，可以分期吗？"},{n:"nar",t:"回程路上，琳走得比平常更靠近你，因为眼睛还没习惯……大概"},{n:"rin",f:"flustered",l:"casual",t:"普蕾传讯息来了：“戴着新眼镜笑得满张照片都是”……我才没有笑"}]},
   {t:"那就更厉害了，因为你是靠记忆在打",fx:G=>{add(G,"rin","morale",6);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+.3);MEM(G,"rin_memory");},then:[{n:"rin",f:"happy",l:"train",t:"……从来没有人这样看我。谢谢你，这句话我也会记住"},{n:"nar",t:"（琳读比赛的能力稍微提升了）"}]}]}]},
 {id:"rin_dad",look:"casual",when:G=>G.week>=26&&inCamp(G,"rin")&&hAt(G,"rin")>=8,bg:"night",steps:[
  {n:"nar",t:"晚上九点，琳坐在拳馆门口，手机震个不停，屏幕上显示着“爸爸（教授·博士）”"},
  {n:"rin",f:"sad",l:"casual",t:"爸爸是工学院教授，也有自己的公司。他希望我回去继承，而不是在外府打泰拳"},
  {n:"rin",f:"sad",l:"casual",t:G=>`爸爸说，别把时间花在无聊的事上 ${CALL(G,"rin")} 觉得……爸爸说得对吗？`},
  {choice:[{t:"把你比赛的统计传给爸爸看，让数字说话",fx:G=>{add(G,"rin","trust",5);add(G,"rin","bond",3);},then:[{n:"nar",t:"琳花了二十分钟打字，附上三个文件传了出去"},{n:"nar",t:"十分钟后收到回复：“第三张表的标准差算错了。不过……很有意思。下一场给我看直播”"},{n:"rin",f:"flustered",l:"casual",t:"……爸爸说要看直播。他以前从来没看过跟我有关的任何东西"}]},
   {t:"你不需要向任何人证明什么，只要你在这里就好",fx:G=>{add(G,"rin","morale",8);add(G,"rin","bond",4);},then:[{n:"rin",f:"flustered",l:"casual",t:"……那句话没有可以分析的变数。不过，我懂"}]}]}]},
 {id:"rin_cook",look:"casual",when:G=>G.week>=33&&inCamp(G,"rin")&&inCamp(G,"mali"),bg:"kitchen",steps:[
  {n:"nar",t:"拳馆厨房，电子秤、烧杯和温度计，并排摆在青木瓜沙拉的木臼旁边"},
  {n:"rin",f:"happy",l:"casual",t:"今天做打抛肉。鱼露12.5ml、糖4克，大火3分20秒"},
  {n:"mali",f:"happy",l:"casual",t:"琳姐，打抛肉不用量的啦，要用心……还有手来做，像这样～（把鱼露哗啦哗啦倒进去）"},
  {n:"rin",f:"surprised",l:"casual",t:"茉莉！那是40ml！超过食谱220%！"},
  {choice:[{t:"先尝琳做的",fx:G=>{add(G,"rin","bond",4);},then:[{n:"nar",t:"味道完全符合标准……也是这辈子吃过最淡的"},{n:"rin",f:"pout",l:"casual",t:"明明照着食谱做的，为什么是那种表情"}]},
   {t:"先尝茉莉做的",fx:G=>{add(G,"mali","bond",3);add(G,"rin","bond",1);},then:[{n:"nar",t:"咸到眼睛都斗在一起，可是莫名地好吃"},{n:"rin",f:"happy",l:"casual",t:"……我记录下来。“心和手”，是我还没办法测量的变数"}]}]}]});
// v1.37: when the camp is flush, bad luck comes for the money (students stay home, repairs cost)
EVENTS.push(
 {id:"dis_storm",pri:1,look:"casual",when:G=>G.week>=44&&G.week<=52&&G.cash>=45000,bg:"camp_rain",steps:[
  {n:"nar",t:"半夜两点来了夏季暴风雨，拳馆屋顶的铁皮被掀飞，传来撞上隔壁芒果树的声音"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`${CALL(G,"kati")}！训练场的屋顶不见一半了！雨全淋在沙袋上！`},
  {n:"coach",t:"总不能在没有屋顶的地方教孩子们，要怎么修"},
  {choice:[{t:G=>"好好修，早点完工（"+trbB(G,25000)+")",fx:G=>{G.cash-=trbC(G,25000);},then:[{n:"nar",t:"工人出动全队，两天就完工了。新屋顶亮晶晶的，课程也顺利恢复"}]},
   {t:G=>"先临时修一修（"+trbB(G,8000)+")",fx:G=>{G.cash-=trbC(G,8000);G.disaster={name:"应急屋顶",untilAbs:absWeek(G)+3,inc:.5};roster(G).forEach(f=>f.morale=Math.max(0,f.morale-5));},then:[{n:"nar",t:"屋顶盖上蓝色帆布，每次下雨都有水滴在拳台中央，三周内学员只来一半"}]}]}]},
 {id:"dis_termite",pri:1,look:"train",when:G=>G.week>=36&&G.cash>=55000&&G.F.fah.met,bg:"gym",steps:[
  {n:"nar",t:"啪！珐靠着的拳台角柱断了……等等，珐在我们拳馆做什么"},
  {n:"fah",f:"surprised",l:"casual",t:"珐只是路过！才不是来偷看训练的！……还有，这根柱子里面是空的，全被白蚁吃掉了！"},
  {n:"coach",t:G=>"整间拳馆的木架都被白蚁吃了，得拆掉重做 "+trbB(G,18000)+"，施工的两周内学员只来一半"},{fx:G=>{G.cash-=trbC(G,18000);G.disaster={name:"除白蚁",untilAbs:absWeek(G)+2,inc:.5};}},
  {n:"fah",f:"happy",l:"casual",t:G=>`活该！……开玩笑的 ${ME(G)}，黄金虎拳馆有个很厉害的除蚁师傅，珐帮你要电话，不用谢！`},{fx:G=>add(G,"fah","bond",2)}]});
/* v1.91.205 (Man): more camp troubles, and every trouble can come back in later years.
   Rules for all of them (TROUBLE_IDS): at most one trouble every 6 weeks, the same one not again within 2 years,
   about 1 chance in 4 per eligible week, never in the semi/final weeks. G.trouble = a short training slowdown. */
const TROUBLE_IDS=["dis_storm","dis_termite","dis_power","dis_pump","dis_snake","dis_van","dis_neighbor","dis_dog","dis_ordain","dis_pa","dis_monkey","dis_funeral","dis_somtam","dis_tiktok","dis_sign"];
/* v1.91.217 (Man): trouble costs grow with the camp — against a 3,500/week class income or ฿50k in the bank (square root), whichever is bigger, up to 8× */
const trbK=G=>{let inc=3500;try{inc=students(G)*studentFee(G);}catch(e){}return Math.max(1,Math.min(8,Math.max(inc/3500,Math.sqrt(Math.max(0,G.cash)/50000))));};
const trbC=(G,b)=>Math.round(b*trbK(G)/100)*100;
const trbB=(G,b)=>fmt(trbC(G,b));
const trbSet=(G,name,train,wks)=>{G.trouble={name,train,untilAbs:absWeek(G)+wks};};
const trbNear=G=>roster(G).filter(f=>!f.injury);
EVENTS.push(
 {id:"dis_power",pri:1,look:"casual",when:G=>G.week>=38&&G.week<=52&&G.cash>=15000,bg:"camp_night",steps:[
  {n:"nar",t:"盛夏下午两点，全区停电，电扇全停了，训练场热得像烤箱"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`${CALL(G,"kati")}，电力公司说变压器爆炸了，要修好几天！`},
  {n:"coach",t:"这种热度，白天没法训练，孩子们会倒下的。要租发电机，还是把训练改到清晨和傍晚"},
  {choice:[{t:G=>"租发电机（"+trbB(G,6000)+")",fx:G=>{G.cash-=trbC(G,6000);},then:[{n:"nar",t:"发电机的声音响遍整条巷子，不过电扇又转了起来，能照常训练"}]},
   {t:"改成清晨和傍晚训练",fx:G=>{trbSet(G,"停电",.85,2);trbNear(G).forEach(f=>{f.fatigue=Math.min(100,f.fatigue+8);f.morale=Math.min(100,f.morale+4);});["kati","mali","rin"].forEach(id=>{if(inCamp(G,id))add(G,id,"bond",1);});},then:[
    {n:"nar",t:"晚上，大家在拳馆广场围成一圈，在烛光下吃饭。没有人滑手机，因为大家的电池都没电了"},
    {n:"kati",f:"happy",l:"casual",t:"想起小时候全村停电，妈妈点着油灯给我讲故事"}]}]}]},
 {id:"dis_pump",pri:1,look:"casual",when:G=>G.week>=5&&G.week<=40&&G.cash>=10000,bg:"camp_day",steps:[
  {n:"nar",t:"星期一早上，拧开水龙头只出来空气。拳馆的水泵喀啦喀啦响了几声，就安静了"},
  {n:"kati",f:"pout",l:"casual",t:"练完全身都是汗，却没有水洗澡……"},
  {n:"coach",t:"水泵坏了。买新的也行，暂时去寺里借水洗澡也行，龙婆是个好人"},
  {choice:[{t:G=>"买新水泵（"+trbB(G,4500)+")",fx:G=>{G.cash-=trbC(G,4500);},then:[{n:"nar",t:"水电工一天就换好了，水势比以前还强"}]},
   {t:"暂时去寺里借水洗澡",fx:G=>{trbNear(G).forEach(f=>{f.trust=Math.min(100,(f.trust||0)+3);f.fatigue=Math.min(100,f.fatigue+9);});},then:[
    {n:"nar",t:"每天傍晚，拳馆全体选手走到寺里，打扫完院子再洗澡，回去前龙婆会给大家祝福"},
    {n:"kati",f:"happy",l:"casual",t:"有点累，可是心很平静。龙婆说，再重的拳头，也得配上平静的心"}]}]}]},
 {id:"dis_snake",pri:1,look:"casual",when:G=>G.week>=6&&G.week<=24&&G.cash>=8000&&inCamp(G,"mali"),bg:"camp_rain",steps:[
  {n:"nar",t:"大雨过后，茉莉打开拳套柜，心爱的拳套里盘着一条又长又黑、像尾巴一样的东西"},
  {n:"mali",f:"flustered",l:"casual",t:"是、是蛇！茉莉的拳套里有蛇！而且脖子都张开了！"},
  {n:"kati",f:"surprised",l:"casual",t:"是眼镜蛇！全都后退，别靠近！"},
  {n:"coach",t:"叫救援队，还是我自己来？我年轻时就抓过蛇，不过仓库得关一个星期"},
  {choice:[{t:G=>"打电话叫救援队（捐给基金会 "+trbB(G,1500)+")",fx:G=>{G.cash-=trbC(G,1500);G.rep+=1;},then:[{n:"nar",t:"救援义工二十分钟就赶到，把蛇装进袋子，温柔地放回森林，全馆都鼓掌"},{n:"mali",f:"happy",l:"casual",t:"真的谢谢你们！……不过茉莉要把拳套洗三遍"}]},
   {t:"交给丹师傅",fx:G=>{trbSet(G,"仓库关闭",.85,1);if(inCamp(G,"mali"))add(G,"mali","bond",1);},then:[{n:"nar",t:"丹师傅用叉子和旧米袋，五分钟就抓到了蛇，可是为了找蛇窝，仓库翻了整整一个星期"},{n:"coach",t:"看到没，我还没老……呃，扭到腰了"}]}]}]},
 {id:"dis_van",pri:1,look:"casual",when:G=>G.week>=6&&G.cash>=8000&&(G.bookings||[]).some(b=>b.week===G.week&&inCamp(G,b.a)),bg:"bus",steps:[
  {n:"nar",t:"比赛那天，拳馆的面包车在半路冒出滚滚浓烟，在田边完全停了下来"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`${CALL(G,"kati")}！再过一小时就要过磅了耶！`},
  {n:"coach",t:"拦辆双条车包下来赶过去，还是我在路边修？大概修得好，不过肯定会迟到"},
  {choice:[{t:G=>"包双条车赶过去（"+trbB(G,2500)+")",fx:G=>{G.cash-=trbC(G,2500);},then:[{n:"nar",t:"双条车大叔开得像赛车一样，勉强赶上过磅，大家的头发都乱成一团"}]},
   {t:"在路边自己修",fx:G=>{const ids=(G.bookings||[]).filter(b=>b.week===G.week).map(b=>b.a);ids.forEach(id=>{const f=G.F[id];if(f)f.fatigue=Math.min(100,f.fatigue+15);});},then:[{n:"nar",t:"丹师傅钻到车底下三十分钟，引擎终于发动了。大家气喘吁吁赶到会场，热身也不够，今天要比赛的选手比平常累"}]}]}]},
 {id:"dis_neighbor",pri:1,look:"casual",when:G=>G.week>=8&&G.cash>=8000,bg:"camp_day",steps:[
  {n:"nar",t:"早上五点半，踢沙袋的咚咚声响遍巷子，隔壁大叔裹着格子浴布就跑来敲门"},
  {n:"npc",who:"隔壁的皮亚大叔",t:"我孙子每天早上都被沙袋声吵醒，哭得全家不得安宁，能不能小声一点？"},
  {n:"coach",t:G=>`${ME(G)} 要把训练时间往后移，还是好好去跟大叔道歉`},
  {choice:[{t:G=>"带着礼物去道歉（"+trbB(G,2000)+")",fx:G=>{G.cash-=trbC(G,2000);G.rep+=2;},then:[{n:"nar",t:"看到一大篮水果和女孩们的笑容，大叔的心也软了"},{n:"npc",who:"隔壁的皮亚大叔",t:"好啦好啦，我去买耳塞。还有，附近有比赛的话告诉我，我带孙子去加油"}]},
   {t:"把训练时间往后移",fx:G=>{trbSet(G,"为了邻居延后训练",.88,3);},then:[{n:"nar",t:"晚一点训练太阳更烈，比以前更快累。不过巷子安静了，皮亚大叔每天早上都会跟大家挥手"}]}]}]});
/* v1.91.217 (Man): Thai village troubles — funny, small, and the player still has to choose */
const trbRoster=(G,fn)=>trbNear(G).forEach(fn);
EVENTS.push(
 {id:"dis_dog",pri:1,look:"casual",when:G=>G.week>=3&&G.cash>=3000,bg:"temple",steps:[
  {n:"nar",t:"巷子里的寺庙狗阿丹偷溜进来，叼走晾着的卡蒂的缠手带，竖着尾巴从拳馆大门跑掉了"},
  {n:"kati",f:"angry",l:"casual",t:"阿丹！那是我的护身缠手带！马上还给我！"},
  {n:"coach",t:"阿丹跑得比我们一半的选手还快。要追，还是认了买新的"},
  {choice:[{t:G=>"买新的缠手带，再送阿丹一根骨头（"+trbB(G,800)+")",fx:G=>{G.cash-=trbC(G,800);trbRoster(G,f=>{f.morale=Math.min(100,f.morale+2);});},then:[{n:"nar",t:"阿丹叼着骨头趴在拳馆门口。从那天起，它每天早上都免费当看门狗"}]},
   {t:"全馆出动去追",fx:G=>{trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+8);if(f.a&&f.a.stamina!=null)f.a.stamina=Math.min(stCap(f),f.a.stamina+.15);});},then:[
    {n:"nar",t:"绕村子追了三圈，穿过市场、穿过寺庙、穿过剃度队伍，最后阿丹累了，自己停了下来。大家都喘得要命，不过体力稍微变好了"},
    {n:"kati",f:"happy",l:"casual",t:"抢回来了！……虽然沾满口水湿答答的，还是我的护身符"}]}]}]},
 {id:"dis_ordain",pri:1,look:"casual",when:G=>((G.week>=1&&G.week<=8)||(G.week>=21&&G.week<=30))&&G.cash>=3000,bg:"camp_night",steps:[
  {n:"nar",t:"赛姨家办儿子的剃度礼，晚上八点起花车就停在拳馆门口，两层楼高的音箱不停放着乡村歌混音"},
  {n:"kati",f:"pout",l:"casual",t:"低音重得沙袋都自己在晃……明天还得五点起来训练耶"},
  {n:"coach",t:G=>`${ME(G)} 要买耳塞发给大家睡觉，还是干脆去跟人家一起热闹`},
  {choice:[{t:G=>"买耳塞发给全馆（"+trbB(G,500)+")",fx:G=>{G.cash-=trbC(G,500);},then:[{n:"nar",t:"大家都睡着了……除了摘下耳塞、听着爱歌的丹师傅"}]},
   {t:"一起加入剃度队伍",fx:G=>{G.rep+=2;vnPush(G,"诗里猜拳馆的选手在赛姨家剃度队伍最前面跳舞的影片，在区里的群组被转发了一百多次");trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+9);f.morale=Math.min(100,f.morale+4);});},then:[
    {n:"nar",t:"诗里猜拳馆的选手在队伍最前面跳到半夜一点，赛姨高兴得流下眼泪，村民还把影片传上区里的群组"},
    {n:"npc",who:"赛姨",t:"这间拳馆的孩子，跳舞比打拳还厉害呢！……哎呀开玩笑的，打拳也很厉害"}]}]}]},
 {id:"dis_pa",pri:1,look:"casual",when:G=>G.week>=4&&G.cash>=2000,bg:"camp_day",steps:[
  {n:"nar",t:"早上六点，村里的广播响了：“喂喂，测试，测试”"},
  {n:"npc",who:"占农村长（广播）",t:"恭喜昨天获胜的“诗猜”泰拳馆！祝诗猜拳馆越来越兴旺，诗猜，诗猜！"},
  {n:"kati",f:"surprised",l:"casual",t:"是诗里猜！诗、里、猜！村长已经念错三次了！"},
  {n:"coach",t:"全区都听到了。去请他更正，还是留着当村里的笑话"},
  {choice:[{t:G=>"带咖啡去给村长，请他重新广播（"+trbB(G,300)+")",fx:G=>{G.cash-=trbC(G,300);G.rep+=1;},then:[{n:"npc",who:"占农村长（广播）",t:"更正一下，泰拳馆叫诗里猜，不是诗猜，失礼了。不过咖啡很好喝，谢谢你们带来"}]},
   {t:"不管它，挺好笑的",fx:G=>{vnPush(G,"📢 占农村长广播：恭喜诗……诗里猜拳馆！这次念对了");trbRoster(G,f=>{f.morale=Math.min(100,f.morale+3);});},then:[{n:"nar",t:"从那天起，拳馆的大家都自称“诗猜战队”，谁把拳馆名字念对，就要请大家吃刨冰"}]}]}]},
 {id:"dis_monkey",pri:1,look:"casual",when:G=>G.week>=5&&G.cash>=4000,bg:"kitchen",steps:[
  {n:"nar",t:"山上寺庙的猴群袭击了拳馆厨房，给选手买的三串香蕉吃得干干净净，香蕉皮还像在嘲笑人似地排成一排"},
  {n:"kati",f:"angry",l:"casual",t:"那只猴子，围着我的毛巾坐在屋顶上！"},
  {n:"coach",t:"这帮家伙记住路了，不防着，天天都会来。要拉网子，还是轮流守厨房"},
  {choice:[{t:G=>"在厨房四周拉防猴网（"+trbB(G,3000)+")",fx:G=>{G.cash-=trbC(G,3000);},then:[{n:"nar",t:"猴子们盯着网子看了两天，然后改去袭击隔壁的粿条店。对不起了，粿条店大叔"}]},
   {t:"轮流守厨房",fx:G=>{trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+6);f.morale=Math.max(0,f.morale-3);});},then:[{n:"nar",t:"选手们轮流拿着扫帚守了厨房一个星期，对猴子两败一胜"}]}]}]},
 {id:"dis_funeral",pri:1,look:"casual",when:G=>G.week>=6&&G.cash>=4000,bg:"temple",steps:[
  {n:"nar",t:"巷子里的老街坊老叔，以前每到傍晚都来看选手训练，如今以九十岁高龄安详离世，守夜就办在拳馆隔壁"},
  {n:"coach",t:"老叔是猜师傅的朋友，这三晚吵吵闹闹地训练不好。去帮忙，还是做功德、在屋里安静训练"},
  {choice:[{t:G=>"做功德，送花圈和帛金（"+trbB(G,2000)+")",fx:G=>{G.cash-=trbC(G,2000);G.rep+=1;},then:[{n:"nar",t:"花圈上写着“诗里猜泰拳馆 满怀爱与哀悼”，老叔的儿孙们向丹师傅合十道谢"}]},
   {t:"停止吵闹的训练，去帮忙三晚",fx:G=>{trbSet(G,"帮忙巷子里的丧事",.85,1);G.rep+=2;trbRoster(G,f=>{f.trust=Math.min(100,(f.trust||0)+2);});},then:[
    {n:"nar",t:"选手们搬桌子、洗盘子、端水，还被巷子里的阿姨们拉着做木花做到深夜，一直夸这间拳馆的孩子手巧"},
    {n:"kati",f:"sad",l:"casual",t:"老叔说过，我赢了就请我吃椰香饼……我会赢给他看的"}]}]}]},
 {id:"dis_somtam",pri:1,look:"casual",when:G=>G.week>=4&&G.cash>=3000,bg:"market_morning",steps:[
  {n:"nar",t:"拳馆门口开了阿黛姨的青木瓜沙拉店，发酵鱼露的香味阵阵飘来。从那以后，选手们练完就一个接一个不见，回来时嘴巴全都红红的"},
  {n:"coach",t:"今天早上过磅，几乎全员超重！一个人三包糯米饭！"},
  {n:"kati",f:"flustered",l:"casual",t:"我吃的是……咸蟹青木瓜沙拉、半只烤鸡，还有糯米饭……两包"},
  {choice:[{t:G=>"跟阿黛姨说好，做选手菜单（"+trbB(G,1500)+")",fx:G=>{G.cash-=trbC(G,1500);trbRoster(G,f=>{f.morale=Math.min(100,f.morale+3);});},then:[{n:"npc",who:"阿黛姨 · 拳馆门口的青木瓜沙拉店",t:"行啊！选手专用青木瓜沙拉，少糖、辣度自选，糯米饭半包，炸鸡改成水煮蛋，我把“冠军菜单”的招牌挂出来"}]},
   {t:"绝对禁止吃，跑步减重",fx:G=>{trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+8);f.morale=Math.max(0,f.morale-5);});},then:[{n:"nar",t:"全馆穿着雨衣绕水库跑步，每一圈都会经过阿黛姨的店，鱼露香味像考验一样飘来"}]}]}]},
 {id:"dis_tiktok",pri:1,look:"casual",when:G=>G.week>=6&&G.cash>=3000,bg:"camp",steps:[
  {n:"nar",t:"村里的金发小伙子拿着手机走进拳馆，还带着三个正在直播的伙伴"},
  {n:"npc",who:"阿波 · TikTok派",t:"我看了三百支泰拳教学影片！我要挑战拳馆里最强的人！大家好，直播中，请给爱心！"},
  {n:"coach",t:"没训练过的人我不让打，受伤就麻烦了。让他免费上课，还是让卡蒂拿手靶试他五分钟"},
  {choice:[{t:G=>"让他免费上课一个月（不收学费 "+trbB(G,1500)+")",fx:G=>{G.cash-=trbC(G,1500);G.rep+=1;},then:[{n:"nar",t:"阿波天天来，从没缺席，每次都直播，观众开始问这间拳馆在哪里"}]},
   {t:"让卡蒂拿手靶，试五分钟",fx:G=>{G.rep+=3;vnPush(G,"“TikTok小伙挑战诗里猜拳馆，五分钟躺平”的影片播放二十万次，超过了粿条店猫咪的影片");const k=G.F.kati;if(k&&k.camp==="player")k.fatigue=Math.min(100,k.fatigue+6);},then:[
    {n:"nar",t:"头两分钟阿波全力猛踢，第三分钟动作变慢，第四分钟坐到地上，第五分钟四脚朝天躺平。影片播放了二十万次"},
    {n:"npc",who:"阿波 · TikTok派",t:"姐姐……真正的泰拳……有这么累吗……请收我当徒弟"}]}]}]},
 {id:"dis_sign",pri:1,look:"casual",when:G=>G.week>=10&&G.cash>=5000,bg:"camp_day",steps:[
  {n:"nar",t:"区公所的职员骑着摩托车带着卷尺来，把拳馆招牌量了三次，写了一大堆东西"},
  {n:"npc",who:"阿汤 · 区公所职员",t:"招牌比登记的大，招牌税从猜师傅时代就欠到现在，而且“猜”字还掉了一个，念起来变成“诗里 泰拳馆”了"},
  {n:"kati",f:"flustered",l:"casual",t:"“猜”字去年暴风雨的时候掉了……我还以为没有人发现"},
  {choice:[{t:G=>"补缴招牌税，把字修好（"+trbB(G,3000)+")",fx:G=>{G.cash-=trbC(G,3000);},then:[{n:"nar",t:"新招牌每个字都齐了，阿汤拍了照贴在区公所页面：“优良泰拳馆，已完税”"}]},
   {t:"请求分期付款，带孩子们去帮忙区公所的运动会",fx:G=>{G.rep+=1;trbRoster(G,f=>{f.fatigue=Math.min(100,f.fatigue+8);});},then:[{n:"nar",t:"选手们搭帐篷、画场地线、当拔河裁判。阿汤不但答应分三期，还跟卡蒂要了一张合照"}]}]}]});
/* v1.91.217 (Man): seasons that come back every year at the same time. Protection upgrades (floodwall, purifier, aircon) soften them. */
const rainWk=G=>17+(((G.seed||1)*31+(G.season||1)*7)>>>0)%4;
EVENTS.push(
 {id:"dis_flood",annual:true,pri:2,look:"casual",when:G=>G.week>=rainWk(G)&&G.week<=23&&ytKey(G)!=="flood",bg:"camp_rain",steps:[
  {n:"nar",t:"雨季末尾，雨下了三天三夜，屏河跟每年一样溢出来，涌进了区里"},
  {inject:G=>{const L=(G.fac&&G.fac.floodwall)||0;
   if(L>=2)return [{fx:G=>{G.rep+=1;vnPush(G,"屏河淹了整个区，诗里猜拳馆却干爽爽的，成了整条巷子猫狗鸡鸭的避难所");}},{n:"nar",t:"这次水到拳馆门口就停了，垫高的地板和沙袋堤全挡住了。村民们把猫狗鸡鸭都带来拳馆避难"},{n:"kati",f:"happy",l:"casual",t:"我们拳馆变成避难所了！连鸡都来看我训练"}];
   if(L>=1)return [{fx:G=>{G.cash-=trbC(G,2000);}},{n:"nar",t:G=>"水只淹到脚踝，沙袋堤帮了大忙，只花了清洗拳馆的钱 "+trbB(G,2000)+""},{n:"coach",t:"地板再垫高一级，明年水就进不来了"}];
   return [inCamp(G,"mali")?{n:"mali",f:"surprised",l:"casual",t:"茉莉的拳套被冲走了！……啊，有鱼游进拳馆了！"}:{n:"kati",f:"surprised",l:"casual",t:"训练垫漂走卡在门口了！……啊，有鱼游进拳馆了！"},
    {n:"coach",t:G=>`${ME(G)} 水又淹到膝盖了，村民的家也淹了。先带孩子们去帮忙，还是先赶修我们拳馆`},
    {choice:[{t:G=>"先帮村民搬东西（修拳馆 "+trbB(G,6000)+")",fx:G=>{G.cash-=trbC(G,6000);G.rep+=2;G.disaster={name:"洪水",untilAbs:absWeek(G)+3,inc:.5};trbRoster(G,f=>{f.trust=Math.min(100,(f.trust||0)+3);f.fatigue=Math.min(100,f.fatigue+9);});},then:[{n:"nar",t:"诗里猜拳馆的选手扛了一整天沙袋，地方报纸把照片登在头版"},{n:"npc",who:"诗姨 · 卖菜的",t:"这间拳馆是全县最好心的！等水退了，我叫三个孙子来学！"}]},
     {t:G=>"赶修拳馆，尽快重新开门（"+trbB(G,12000)+")",fx:G=>{G.cash-=trbC(G,12000);G.disaster={name:"洪水",untilAbs:absWeek(G)+2,inc:.5};},then:[{n:"nar",t:"租了三台抽水机，拳馆比哪里都早干。不过接下来两周，学员只来一半"}]}]},
    {n:"coach",t:"水每年都这样来。垫高地板和沙袋堤做一次，每年都用得上，在拳馆管理画面里就有"}];}}]},
 {id:"ss_dust",annual:true,pri:2,look:"casual",when:G=>G.week>=38&&G.week<=42&&ytKey(G)!=="pm25",bg:"camp",steps:[
  {n:"nar",t:"干季来了，素贴山开始消失在橙色的雾气里，粉尘季照例又到了"},
  {n:"kati",f:"pout",l:"casual",t:"鼻涕都变灰色了……"},
  {n:"coach",t:G=>(G.fac.airgym||0)>0||(G.fac.purifier||0)>0?"今年有空气净化器，可以尽情训练，只是电费贵一点":"粉尘从第38周持续到第46周左右，训练效果会掉一成。空气净化器每年都用得上，不过吃电，滤芯也得换，好好想想"}]},
 {id:"yt_intro_elnino",annual:true,pri:2,look:"casual",bg:"camp_day",when:G=>ytKey(G)==="elnino"&&G.week>=1,steps:[
  {n:"nar",t:"气象局宣布今年厄尔尼诺很强，会是十年来最热的夏天"},
  {n:"coach",t:"第41到52周左右，训练场会热得像烤箱，训练效果下降，孩子们很快就没力。先给训练场装空调会轻松些，可是电费很贵"},
  {n:"kati",f:"happy",l:"casual",t:"我会在拳台边放一个装冰的保冷箱！"},
  {n:"nar",t:"🔥 厄尔尼诺之年：第41〜52周训练效果下降、疲劳增加。训练场空调可以在拳馆管理画面安装"}]},
 {id:"yt_heat_start",annual:true,pri:2,look:"casual",bg:"camp_day",when:G=>ytIn(G,"elnino"),steps:[
  {n:"nar",t:"四十二度，拳馆门口的摩托车轮胎软到脚架都立不起来，放在铁皮屋顶上的蛋变成了荷包蛋"},
  {n:"kati",f:"surprised",l:"casual",t:"师傅！拳台围绳烫得不能靠了！"},
  {n:"coach",t:G=>coolRoom(G)?"幸好装了空调，可以在里面尽情训练。电费只能认了":"练轻一点，多喝水，眼前一黑就马上跟我说。这种热还要持续好几个星期"}]});
(()=>{const Y2=104;for(const e of EVENTS){if(!TROUBLE_IDS.includes(e.id))continue;const w0=e.when;e.annual=true;
  e.when=G=>{if(!w0(G)||G.week===44||G.week===49)return false;const now=absWeek(G),A=G.seenAbs||{};
    const own=A[e.id]!=null?A[e.id]:(G.seen&&G.seen[e.id])?now-52:null;if(own!=null&&now-own<Y2)return false;
    if(TROUBLE_IDS.some(id=>A[id]!=null&&now-A[id]<6))return false;
    let h=0;for(const c of e.id)h=(h*31+c.charCodeAt(0))>>>0;return mulberry32(((G.seed||1)*7+now*131+h)>>>0)()<.25;};}})();
// v1.39: the player's own story: grandpa's real grandchild who left a good office job in Bangkok
EVENTS.push(
 {id:"me_photo",look:"casual",when:G=>G.week>=5,bg:"night",steps:[
  {n:"nar",t:"收拾爷爷房间时，翻出一个旧鞋盒，里面装满褪色的照片"},
  {n:"nar",t:"其中一张里，一个小孩戴着大得离谱的拳套，站在擂台前的猜爷爷身边。后面有个扎辫子的女孩比着剪刀手，旁边靠着两辆儿童自行车。"},
  {n:"kati",f:"surprised",l:"casual",t:G=>`这是我！那这个就是 ${CALL(G,"kati")}！那时候您还没有最上面那根围绳高呢`},
  {n:"kati",f:"happy",l:"casual",t:"那天我们绕着寺庙骑车比了一下午。到了傍晚，奶奶就做好芒果糯米饭等我们俩。"},
  {choice:[{t:"没想到会再回到这里生活",fx:G=>{add(G,"kati","bond",4);add(G,"kati","trust",3);},then:[{n:"kati",f:"flustered",l:"casual",t:"我想到了哦……我一直都觉得，总有一天你会回来"}]},
   {t:"那天到底谁骑赢了？",fx:G=>{add(G,"kati","bond",3);MEM(G,"kati_bike");},then:[{n:"kati",f:"happy",l:"casual",t:"平手！两个人一起掉进水沟，都被奶奶打了屁股"}]}]},
  {n:"nar",t:"那天晚上，照片摆到了架子上，就在猜爷爷的照片旁边"}]},
 {id:"me_office",look:"casual",when:G=>G.week>=11,bg:"camp",steps:[
  {n:"nar",t:"正看着孩子们练踢腿，曼谷的号码打了进来，屏幕上写着“老板（假日别接）”"},
  {n:"npc",who:"曼谷的前上司",t:G=>`${ME(G)} 这季的结算没有人做得比你准，回来吧，公司给你加薪30%，还配车`},
  {n:"nar",t:"电话那头传来会议室空调的声音、敲键盘的声音，还有人在抱怨KPI"},
  {n:"nar",t:"拳馆门口，卡蒂大声数着踢腿，茉莉在笑，丹师傅吹着破音的哨子"},
  {choice:[{t:G=>`谢谢您 ${PA(G)}，不过现在，这里才是我真正的工作`,fx:G=>{roster(G).forEach(f=>{f.trust=Math.min(100,f.trust+3);f.morale=Math.min(100,f.morale+4);});},then:[{n:"kati",f:"flustered",l:"casual",t:"……我听到了！不是偷听哦，只是刚好站在这里！"}]},
   {t:G=>`请让我考虑一下 ${PA(G)}（然后挂断）`,fx:G=>{add(G,"kati","morale",-3);},then:[{n:"coach",t:"不用急着回答。不过我想让你知道，孩子们每天早上都会看向拳馆门口，怕你哪天就不见了"}]}]},
  {n:"nar",t:"（你整理的拳馆账目，谁看了都懂，当地人的信任上升了，名望 +1）"},{fx:G=>{G.rep+=1;}}]},
 {id:"me_grave",look:"casual",when:G=>G.week>=40,bg:"temple",steps:[
  {n:"nar",t:"佛日早上，你和卡蒂去寺庙后面的佛塔祭拜猜爷爷和奶奶，供上花环，还有爷爷的第一副旧拳套"},
  {n:"kati",f:"sad",l:"casual",t:G=>`爷爷，奶奶， ${ME(G)} 回来了哦，而且不只是夏天才来`},
  {choice:[{t:G=>`爷爷 ${PA(G)}，我会和卡蒂一起，尽全力把拳馆顾好`,fx:G=>{add(G,"kati","trust",6);add(G,"kati","bond",3);},then:[{n:"nar",t:"风吹动菩提树，一片叶子刚好落在那副拳套上"},{n:"kati",f:"happy",l:"casual",t:"爷爷听到了。我是这么相信的"}]},
   {t:"（什么都不说，只是坐在卡蒂旁边）",fx:G=>{add(G,"kati","bond",5);},then:[{n:"nar",t:"两个人静静地坐了很久，直到正午的钟声响起"}]}]}]});
// v1.40: Kru Daeng takes leave more than once; while he is away only Rin's remarks are left
const leaveSteps=(G,why,wk,post)=>[{inject:G2=>{G2.coachAwayAbs=absWeek(G2)+wk;G2.flags.coachBack=false;if(typeof addMail==="function")addMail(G2,{kind:"letter",from:"丹师傅",title:post[0],body:post[1]});return [];}},
  {n:"nar",t:`丹师傅请假 ${wk} 周 · 这段时间没有师傅的建议${inCamp(G,"rin")?"，只有琳的看法":""}`}];
EVENTS.push(
 {id:"daeng_leave_monk",look:"fight",when:G=>G.week>=17&&G.week<=19&&!(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs),bg:"camp",steps:[
  {n:"coach",t:"老板，我侄子要剃度，我得去寺里帮忙两周。走剃度队伍、剃头、听诵经"},
  {n:"kati",f:"surprised",l:"casual",t:"丹师傅也要剃头吗！？"},
  {n:"coach",t:"剃度的又不是我！……不过要是跟新戒的爸爸赌足球赌输了，说不定得剃"},
  {n:"rin",f:"happy",l:"casual",t:"这段时间我会把一切记录下来。不过我没办法替你做决定，只负责分析"},
  {inject:G=>leaveSteps(G,"monk",2,["剃度礼来信","侄子的剃度礼顺利结束了。跟他爸赌足球赌输，我也被剃了光头，回去的时候别笑。孩子们的晨跑就拜托了 — 丹师傅"])}]},
 {id:"daeng_leave_knee",look:"fight",when:G=>G.week>=40&&G.week<=42&&!(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs),bg:"camp",steps:[
  {n:"coach",t:"医生劝我动个膝盖小手术，要住院两周。别担心，医生说我的膝盖跟五十岁的人一样结实"},
  {n:"mali",f:"pout",l:"casual",t:"丹师傅，你六十八岁了吧……"},
  {n:"coach",t:"所以才说啊，比实际年龄年轻十八岁！现在是重要时期，你们自己好好拿主意，我在病床上看直播"},
  {inject:G=>leaveSteps(G,"knee",2,["来自病床","护士不准我看直播时大喊，只好在心里加油，结果血压升高了。不用来探病，有那时间就去训练。要来的话，带青木瓜沙拉来 — 丹师傅"])}]});
EVENTS.push({id:"daeng_leave",look:"fight",when:G=>G.week>=29&&G.week<=31&&!(G.coachAwayAbs&&absWeek(G)<G.coachAwayAbs),bg:"camp",steps:[
  {n:"coach",t:"老板，让我回素林老家两周吧，外甥女要结婚"},
  {n:"coach",t:"训练菜单贴在墙上了，这段时间你们自己决定，我信得过你们"},
  {n:"kati",f:"surprised",t:"咦！两周吗！……没关系，我来盯大家训练！"},{inject:G=>{G.coachAwayAbs=absWeek(G)+2;G.flags.coachBack=false;if(typeof addMail==="function")addMail(G,{kind:"letter",from:"丹师傅（素林）",title:"来自素林的明信片",body:"给诗里猜拳馆的孩子们：外甥女的婚礼很开心，我在客人面前表演泰拳舞，扭到了腰。训练前一定要缠缠手带。别让卡蒂一天跑超过十圈。还有，别让茉莉把乡村歌放得震天响 — 丹师傅（附注：记得给芒果树浇水）"});return [];}},
  {n:"nar",t:"丹师傅暑休2周 · 回来之前没有师傅的建议"}]});

// ================= v1.13.1 longer outings: a small shared moment at each place =================
const DATE_BEATS={
 eat:[{n:"两碗咖喱面摆在面前，热气里飘着咖喱酱的香味",q:"这家的咖喱面是真的辣哦……经理，你能吃辣吗？",o:[["没问题，再加一匙辣椒",2,"啊哈哈，好有胆量。流眼泪我可不管哦"],["再来一杯冰水……",1,"啊哈哈，脸都红了，好可爱"]]},
      {n:"阿丹姨来加汤，小声问：“跟对象来的？”",q:"……阿姨，你刚刚说什么！？我完全没听到！",o:[["阿姨说我们很相配",2,"阿、阿姨你在说什么啦……"],["阿姨问你要不要水煮蛋",1,"啊……什么嘛，原来是这样"]]}],
 market:[{n:"夜市热闹非凡，摊贩的吆喝声响遍街道",q:"你看，飞镖摊可以赢玩偶耶！要不要试试？",o:[["我来射，拿最大的那只",2,"真的拿到了！我要摆在枕头边"],["你自己射吧，拳手应该很准",1,"看好哦！……射偏了，啊哈哈"]]},
      {n:"烤肉丸和椰香饼的香味直钻鼻子",q:"要吃什么？烤肉丸，还是椰香饼？",o:[["两种都买，一起分",2,"这样分着吃，好吃加倍呢"],["你来选",1,"那就椰香饼！热腾腾的最好吃"]]}],
 temple:[{n:"寺庙的钟声响起，菩提叶在风中摇曳",q:"经理许了什么愿？",o:[["希望全馆的人都平平安安",2,"……一样耶，我也许了这个"],["秘密，不能说",1,"小气！下次一定要告诉我哦"]]},
         {n:"两个人在寺庙后面的池塘放生鱼",q:"这条鱼好会挣扎，好像被丹师傅骂的时候的我",o:[["要像这样温柔地放",2,"你的手好暖……啊，我是说鱼！"],["快放，它要喘不过气了",1,"要健康哦，小鱼～"]]}],
 cafe:[{n:"咖啡馆的屏幕上，放着去年府冠军的旧比赛",q:"你看这个时机，你觉得我会在这里反击吗？",o:[["对手防守掉下来的时候，用肘回敬",2,"没错！经理的眼光越来越好了呢"],["等到对手累了再说",1,"安全第一啊……嗯，也有道理"]]},
      {n:"一大杯泰奶刨冰摆在桌子中央，汤匙两支",q:"两个人吃一杯……第一口谁先吃？",o:[["你先请",2,"那……啊——！超级好吃，经理也吃吃看"],["来比谁先吃完",1,"不愧是泰拳馆！头好像要裂开了啊！"]]}],
 river:[{n:"河面吹来凉风，橘色的夕阳长长地映在水上",q:"要不要骑车比赛到桥那边？输的请喝饮料！",o:[["好啊，让你三个车身",2,"这么好心，输了我可不管哦！"],["我要来真的了",1,"呼……呼……腿都在抖了"]]},
       {n:"两个人停好车，坐在码头休息，脚在水面上晃来晃去",q:"……这里很安静吧，我常常一个人来",o:[["那以后就两个人一起来吧",2,"……嗯，说好了哦"],["谢谢你带我来你的秘密基地",1,"我的秘密基地……现在也是经理的了"]]}],
 spar:[{n:"两个人站在练习拳台中央，手靶一副，拳套一副",q:"经理，帮我拿手靶，小心手哦！",o:[["稳稳架好，让她尽情打",2,"声音真好听！再来一组！"],["请手下留情……",1,"啊哈哈，别担心，我会控制力道的"]]}]};
const _dateScene=dateScene;
dateScene=function(G,id,act){const steps=_dateScene(G,id,act);const L=DATE_BEATS[act];if(!L&&!(typeof HANG_BEATS!=="undefined"&&HANG_BEATS[id])||typeof TALK==="undefined"||!TALK[id])return steps; /* v1.91.451: the shared date questions are written in the five girls' voice (คะ) — Baiyok / Pailin skip them */const f=G.F[id];f.beats=f.beats||{};const kb=f.beats[act]||0,own=typeof hangBeat==="function"&&HANG_BEATS[id];/* v1.91.523: the shared lines are written in Kati's voice, so they stay hers (each once, then her own rows); the other four have their own */
  let B;if(own&&(id!=="kati"||!L||kb>=L.length||romOf(G,id)&&Math.random()<.5))B=hangBeat(G,f,act);if(!B){if(!L)return steps;f.beats[act]=kb+1;B=L[kb%L.length];}
  const look=act==="spar"?"train":"casual";const D=G._date;
  const beat=[{n:"nar",t:B.n},{n:id,f:"happy",l:look,t:B.q},{choice:B.o.map(([t,sc,rep])=>({t,fx:()=>{if(D)D.score+=sc;},then:[{n:id,f:sc>=2?"flustered":"happy",l:look,t:rep}]}))}];
  const at=steps.findIndex(s=>s&&s.inject);steps.splice(at<0?steps.length:at,0,...beat);return steps;};
// v1.15: camp-mates squabble over something silly and ask to settle it in the ring; the manager decides
function sparBout(G,a,b){const A=G.F[a],B=G.F[b];const s=x=>Object.values(x.a).reduce((p,v)=>p+v,0)/14+(x.morale-60)/30;const r=mulberry32(G.seed+G.week*71)();
  const w=s(A)+(r-.5)*3>=s(B)?A:B,l=w===A?B:A;[A,B].forEach(f=>{gainXP(G,f,22);f.fatigue=Math.min(100,f.fatigue+8);});add(G,w.id,"morale",4);add(G,l.id,"morale",-1);return {w,l};}
const SPAR_FEUD=[
 {id:"feud_kati_mali",a:"kati",b:"mali",from:14,lines:[
  {n:"nar",t:"星期三傍晚，拳馆后面传来吵闹声"},
  {n:"mali",f:"pout",l:"train",t:"卡蒂姐！茉莉留着的最后一份芒果糯米饭，是谁吃掉的！"},
  {n:"kati",f:"surprised",l:"train",t:"上面又没写名字……肚子饿了就会吃嘛！"},
  {n:"mali",f:"angry",l:"train",t:"那就到拳台上分胜负！输的赔两份！"}],
  win:{kati:"两份糯米饭，先跟你说声谢谢啦，茉莉～",mali:"唔！明天两份哦，姐姐别忘了！"},
  stop:[{n:"kati",f:"sad",l:"train",t:"……对不起，茉莉，我明天去买"},{n:"mali",f:"happy",l:"train",t:"两份哦！……开玩笑的，一份就好"}]},
 {id:"feud_mali_rin",a:"mali",b:"rin",from:20,lines:[
  {n:"nar",t:"晚上十一点，选手宿舍传来震天响的乡村歌"},
  {n:"rin",f:"angry",l:"casual",t:"茉莉，作息表写的是十点就寝，早上的脉搏会乱掉的"},
  {n:"mali",f:"pout",l:"casual",t:"作息表作息表作息表！琳姐有没有享受过人生啊"},
  {n:"rin",f:"angry",l:"casual",t:"……好吧，明天早上拳台上见真章。我赢了，你就得照作息表睡觉"}],
  win:{rin:"数据不会骗人……十点哦，茉莉",mali:"太好了！今晚音乐继续～（小声一点也行啦）"},
  stop:[{n:"rin",f:"sad",l:"casual",t:"……我话说得太重了，对不起。可以请你改用耳机吗"},{n:"mali",f:"happy",l:"casual",t:"好好好。不过琳姐也要听一首茉莉喜欢的歌哦"}]},
 {id:"feud_kati_rin",a:"kati",b:"rin",from:24,lines:[
  {n:"rin",f:"happy",l:"train",t:"卡蒂，我数过了，今天练习你的防守掉下来十七次"},
  {n:"kati",f:"angry",l:"train",t:"干吗数啊！我又没拜托你！"},
  {n:"rin",f:"happy",l:"train",t:"不信的话，来打一回合。你每次防守掉下来，我就瞄准头打"},
  {n:"kati",f:"angry",l:"train",t:"好啊！经理，借我们用拳台！"}],
  win:{kati:"看到没！？就算防守掉下来，我的拳头也先到！",rin:"第十八次了，卡蒂"},
  stop:[{n:"rin",f:"sad",l:"train",t:"……我只是不想看到你在正式比赛受伤"},{n:"kati",f:"happy",l:"train",t:"我知道啦……那就继续数吧，不过小声一点说哦"}]}];
EVENTS.push(...SPAR_FEUD.map(E=>({id:E.id,look:"train",bg:"gym",when:G=>G.week>=E.from&&G.F[E.a].camp==="player"&&G.F[E.b].camp==="player"&&!G.F[E.a].injury&&!G.F[E.b].injury,steps:[...E.lines,
  {choice:[{t:"准了，对练一回合（两人经验值 +22 · 疲劳 +8）",then:[{n:"nar",t:"两个人戴上拳套，走上拳馆后面的拳台，学员们挤得满满地来看"},{inject:G=>{const r=sparBout(G,E.a,E.b);
      return [{n:"nar",t:`第一回合结束 ${r.w.name} 明显占上风`},{n:r.w.id,f:"happy",l:"train",t:E.win[r.w.id]},{n:r.l.id,f:"pout",l:"train",t:"……下次我一定报仇！"}];}}]},
   {t:"拦下来，让她们好好谈（信任 +3）",fx:G=>{add(G,E.a,"trust",3);add(G,E.b,"trust",3);},then:E.stop}]}]})));
// v1.15: Kati (effort) vs Ploy (talent) — the season's spine
EVENTS.push(
 {id:"ploy_dawn",look:"train",when:G=>G.week>=10&&G.F.ploy.met,bg:"camp",steps:[
  {n:"nar",t:"早上五点，天还黑着。卡蒂绕着村子跑到第六圈时，一个穿紫色运动服的人从对面跑了过来"},
  {n:"ploy",f:"surprised",l:"casual",t:"……卡蒂？你每天都这么早练吗"},
  {n:"kati",f:"happy",l:"train",t:"每天！我没有姐姐那样的天分，所以得比姐姐早起"},
  {n:"ploy",f:"sad",l:"casual",t:"……我从来不需要早上五点起床。有时候会羡慕，羡慕有东西可以追的人"},
  {choice:[{t:"珀洛伊也有人在后面追哦，小心点",fx:G=>{add(G,"kati","morale",5);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"happy",l:"casual",t:"呵……不错。我等着看她什么时候追上来"}]},
   {t:"要不要三个人一起跑？",fx:G=>{add(G,"ploy","bond",6);add(G,"kati","bond",2);},then:[{n:"nar",t:"三圈后，第一个喘着气停下来的是珀洛伊。卡蒂回过头，露出灿烂的笑容"},{n:"ploy",f:"flustered",l:"casual",t:"……跑步输了这件事，不准告诉任何人"}]}]}]},
 {id:"ploy_ko40",look:"casual",when:G=>G.week>=17&&G.F.ploy.met,bg:"night",steps:[
  {n:"nar",t:"地方广播播报今晚的比赛结果：“珀洛伊·黄金虎，第1回合KO胜，只用了40秒”"},
  {n:"kati",f:"sad",l:"casual",t:"四十秒……我练了一辈子，姐姐只要四十秒"},
  {choice:[{t:"天分把她带到了顶点，可是努力能带你走得更远",fx:G=>{add(G,"kati","morale",8);add(G,"kati","bond",3);},then:[{n:"kati",f:"flustered",l:"casual",t:"……更远。嗯，这句话我记住了"}]},
   {t:"那明天多练一个小时吧",fx:G=>{gainXP(G,G.F.kati,15);G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+6);},then:[{n:"kati",f:"angry",l:"casual",t:"两个小时！"}]}]}]},
 {id:"kati_overwork",look:"train",when:G=>G.week>=28&&G.F.kati.camp==="player",bg:"night",steps:[
  {n:"nar",t:"半夜，训练场的灯还亮着。卡蒂靠着沙袋，手上还缠着缠手带，不知不觉睡着了"},
  {n:"nar",t:"沙袋旁的手机亮了，是小棉的讯息：“小蒂，训练场的灯还亮着哦，从我家门口看得到，快睡啦”"},
  {inject:G=>nunIntro(G)},
  {n:"kati",f:"sad",l:"train",show:[],t:"……啊，经理。我只是……想再踢一下。珀洛伊姐不用练这么多，就已经比我强了"},
  {choice:[{t:"休息也是训练的一部分，快去睡",fx:G=>{G.F.kati.fatigue=Math.max(0,G.F.kati.fatigue-10);add(G,"kati","trust",5);add(G,"kati","bond",4);},then:[{n:"kati",f:"flustered",l:"train",t:"……好。不过明天早上五点哦！"}]},
   {t:"那我来拿手靶，再练二十分钟就睡",fx:G=>{gainXP(G,G.F.kati,18);add(G,"kati","bond",6);G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+5);},then:[{n:"nar",t:"二十分钟变成一小时，手靶的声音响遍巷子"},{n:"kati",f:"happy",l:"train",t:"今天踢出了最好的一脚，因为有人帮我拿手靶"}]}]}]},
 {id:"ploy_fear",look:"casual",when:G=>G.week>=38&&G.F.ploy.met,bg:"river",steps:[
  {n:"nar",t:"县大赛之后，珀洛伊第一次只以些微差距判定获胜。你发现她坐在河边"},
  {n:"ploy",f:"sad",l:"casual",t:"昨晚第3回合，我累到手在抖。以前从来没有过这种事"},
  {n:"ploy",f:"sad",l:"casual",t:"大家都叫我天才。可是有一天我输了的话……我还剩下什么"},
  {choice:[{t:"会剩下一个真正开始努力的自己，这是第一次",fx:G=>{add(G,"ploy","bond",7);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",l:"casual",t:"……第一次努力。很可怕，不过也有点想试试看"}]},
   {t:"别担心，卡蒂没打算从你身上抢走什么，除了腰带",fx:G=>{add(G,"ploy","bond",4);add(G,"kati","morale",4);},then:[{n:"ploy",f:"happy",l:"casual",t:"哈哈……跟她说，我在决赛等她"}]}]}]},
 {id:"fah_mali",look:"casual",when:G=>G.week>=16&&G.F.mali.camp==="player"&&G.F.fah.met,bg:"fair",steps:[
  {n:"nar",t:"傍晚的市场，茉莉正要拿最后一条香肠，一只有刺青的手从旁边抢先拿走了"},
  {n:"fah",f:"happy",l:"casual",t:"慢了一拍哦，猜也小妹。在拳台上也是这样慢吞吞的吧"},
  {n:"mali",f:"pout",l:"casual",t:"珐！同样是B级，连香肠都要抢！"},
  {choice:[{t:"在拳台上讨回来就好，茉莉",fx:G=>{add(G,"mali","morale",6);add(G,"fah","bond",3);},then:[{n:"fah",f:"happy",l:"casual",t:"眼神不错嘛。拳台上见"}]},
   {t:"请两个人都吃香肠",fx:G=>{G.cash-=120;add(G,"mali","bond",4);add(G,"fah","bond",5);},then:[{n:"fah",f:"flustered",l:"casual",t:"……你真是怪人，连对手都请。谢啦"}]}]}]});
// v1.15: the camp talks about last week's big fight
const LOSS_SELF={kati:"……对不起，明明练了那么多……",mali:"呜……茉莉的踢腿，一脚都没踢中",rin:"我的数据，是哪里错了……一定要查出来"};
// v1.22.1: rotate so the morning-after talk doesn't repeat word for word
const WIN_TEASE={kati:[a=>`看到没！ ${a} 昨晚太厉害了，我们拳馆可不简单！`,a=>`${a}！我在角落看得鸡皮疙瘩都起来了，再一起训练吧`,a=>`我们拳馆连胜了哦 ${a}，全区一定都在谈论我们`],
  mali:[a=>`${a} 昨晚好帅～茉莉喊到嗓子都哑了！`,a=>`来一大盘椰香饼庆祝！ ${a} 请客哦，嘻嘻`,a=>`${a}～阿黛姨说要用你的名字来取菜名耶！`],
  rin:[a=>`我记下来了，准确度方面， ${a} 昨晚是今年最高的`,a=>`${a}，第二回合你的距离控制比平均好很多，我有图表`,a=>`这次获胜，前四强的几率上升了一点，对象是 ${a}，继续保持`]};
const pickR=(L,G,k=0)=>{if(!Array.isArray(L))return L;G.rot=G.rot||{};const n=G.rot[k]=(G.rot[k]||0)+1;return L[n%L.length];};
const WIN_SELF={kati:["可是还不够！我的目标，还在很远很远的前面","谢谢你……不过我还看到很多自己的失误","赢了！今晚早点睡，明天也照常早上五点","昨晚小棉又举了把我名字写错的应援牌……不过，我最喜欢那块牌子了"],
  mali:["太好了～。不过茉莉还没满足！请给我下一场比赛","脚有点肿，不过很值得～谁来做椰香饼给茉莉吃！","昨晚在聊天视频里，看到妈妈笑了呢～","这场奖金怎么花，茉莉已经决定了～一半寄回家，另一半买咸蛋来做椰香饼实验"],
  rin:["照计算获胜了……可是分差还太小，得再改进","结果符合模型，我会继续提高精准度","……我很高兴，只是不擅长表现出来","我把比赛结果传给普蕾了，她回了一个跳舞猫咪的贴图，我正在解读"]};
const COACH_WIN=["赢了也别得意忘形，明天照常早上五点","很好。不过第二回合防守掉下来了，我都看到了","猜师傅在看着。赢成这样，他也会满意吧","好好吃饭，好好睡觉，然后回来训练","有赢就有输，别忘了今天是靠什么赢的"];
/* v1.91.166 (Man): a regional title — the whole village hears, the aunties bring breakfast; up to four cups per edition, so every line rotates */
const CUP_ME={kati:["谢谢各位阿姨……爷爷，我把奖杯带回家了哦","阿姨，我真的吃不下了！……不过烤鸡我不会拒绝哦"],
  mali:["阿姨～，茉莉把全部的提盒便当都吃光了！……可以包一份带回去给妈妈吗","又是椰香饼～。茉莉最喜欢这个村子了！"],
  rin:["谢谢各位……三箱糯米饭，不在我的计划里","我会记录下来。每拿一座奖杯，提盒便当平均增加两层"],
  fah:["阿姨们！珐来帮大家跟奖杯拍照！排好排好，快点快点","来直播吧！阿姨们挥挥手，观众说想看珐真正的粉丝！"],
  ploy:["……谢谢你们。在黄金虎的时候，从来没有人这样提着便当来看我","阿姨，不用给我盛那么多……好吧，再一碗就好"]};
const CUP_ARRIVE=["还不到八点，村里的阿姨们就提着便当在拳馆门口排成一列",
  "这次阿姨们来得比平常早，还有人骑着带边车的摩托车，把整锅咖喱都载来了",
  "早上六点起，拳馆门口就摆了折叠桌，没有人知道是谁放的",
  "第四座奖杯。村里的广播早上五点半就响了起来，阿姨们比选手起床还早到"];
const CUP_TAEW=[n=>`${n}！阿姨看了一整晚直播，敲脸盆敲到凹了一个！不放螃蟹的青木瓜沙拉、烤鸡、糯米饭，要全部吃完哦`,
  n=>`${n}！上次把脸盆敲凹了，这次阿姨改敲锅盖……结果还是凹了`,
  n=>`阿姨取了新菜名哦，“凉拌 ${n}”，三根辣椒，跟我们拳馆的奖杯数一样`,
  n=>`${n}……阿姨在寺庙前卖了三十年青木瓜沙拉，从来没有哪个消息像你们拳馆的消息这么带动生意`];
const CUP_AUNT=[["本咪阿姨 · 早市",r=>`冠军：${r}，真不得了！猜师傅年轻的时候，阿姨只在电视上看过，今天就在我们家门口呢`],
  ["洽留奶奶 · 椰香饼店",r=>`奶奶做了两盘椰香饼，一盘给冠军 ${r}，另一盘给还没拿到奖杯的人，吃了才有力气`],
  ["萨蒙阿姨 · 卖水果的",r=>`整个摊子最漂亮的水仙芒果，阿姨特地留给冠军 ${r} 一个人，其他人不准抢哦`],
  ["阿竹姨 · 古早味咖啡店",r=>`这杯泰奶阿姨不收钱，冠军 ${r} 免费喝一整年……不过每天早上要来跟阿姨讲比赛的事哦`]];
const CUP_COACH=["就算当了地区冠军，明天也照常早上五点……不过今天早上，先吃","吃饱了就去跟阿姨们一个一个道谢。我们的泰拳，是靠这一带的人撑起来的",
  "猜师傅跟我说过，阿姨们提着便当来拳馆门口的那天，拳馆就成了全村的拳馆","称霸四大地区了……今天早上我没有什么可教的了。吃吧"];
const CUP_END=["那天早上，全馆的人在练习拳台上吃饭。阿黛姨借走奖杯一天，摆在青木瓜沙拉店门口",
  G=>`剩下的饭够全馆再吃两餐 ${hasPet(G,"dog")?petIntro(G,"dog"):"拳馆隔壁的狗"} 分到一大袋鸡骨头`,
  "阿姨们中午前就回去了，留下满桌的提盒便当，还有一张小纸条写着“洗好再还哦”",
  "四座奖杯跟猜师傅的照片摆在同一个架子上，阿姨们回去前，都向爷爷的照片合十行礼"];
function cupNewsSteps(G,L,me,m){const rn=(typeof RG!=="undefined"&&RG[L.cup]&&RG[L.cup].name)||L.cupName||"区域";
  const k=Math.max(0,Math.min(3,((G.region&&G.region.cups||[]).length||1)-1)),A=CUP_AUNT[k],own=CUP_ME[me.id];
  return [
  {n:"nar",t:`隔天早上，消息传开了： ${me.name} 夺得冠军，头衔是 ${rn}，从寺庙前的青木瓜沙拉店一直传到早市，全村都知道了`},
  {n:"nar",t:CUP_ARRIVE[k]},
  {n:"npc",who:"阿黛姨",t:CUP_TAEW[k](me.name)},
  {n:"npc",who:A[0],t:A[1](rn)},
  {n:me.id,f:"happy",l:"casual",t:own?pickR(own,G,"cup_"+me.id):"谢谢各位阿姨！"},
  ...(m?[{n:m.id,f:"happy",l:"casual",t:WIN_TEASE[m.id]?pickR(WIN_TEASE[m.id],G,"t_"+m.id)(me.name):`恭喜你 ${me.name}!`}]:[]),
  ...(coachOn()?[{n:"coach",t:CUP_COACH[k]}]:[]),
  {n:"nar",t:typeof CUP_END[k]==="function"?CUP_END[k](G):CUP_END[k]}];}
function aftermathSteps(G,L){const me=G.F[L.a],op=G.F[L.b];const mates=roster(G).filter(f=>f.id!==me.id);const m=mates[0];if(L.cup)return cupNewsSteps(G,L,me,m);const steps=[];
  if(L.win==="A"){steps.push({n:"nar",t:`隔天早上，消息传开了： ${me.name} 战胜了 ${op.name} 的消息，传遍全村`});
    if(m)steps.push({n:m.id,f:"happy",l:"train",t:WIN_TEASE[m.id]?pickR(WIN_TEASE[m.id],G,"t_"+m.id)(me.name):`恭喜你 ${me.name}!`});
    if(op.id==="ploy")steps.push({n:me.id,f:"flustered",l:"train",t:"我……真的赢了珀洛伊姐吗？每天早上五点，没有白费"});
    else steps.push({n:me.id,f:"happy",l:"train",t:WIN_SELF[me.id]?pickR(WIN_SELF[me.id],G,"s_"+me.id):"可是还不够！"});
    if(coachOn())steps.push({n:"coach",t:pickR(COACH_WIN,G,"c")});}
  else{if(op.id==="ploy")steps.push({n:"nar",t:"那天晚上，珀洛伊一次也没回头，就走下了拳台",show:[{id:"ploy",back:true}]});
    steps.push({n:"nar",t:`输了之后，对手是 ${op.name} ${me.name} 一整个早上静静坐在训练场角落`});
    steps.push({n:me.id,f:"sad",l:"train",t:op.id==="ploy"&&me.id==="kati"?"珀洛伊姐还太遥远……还是说，我真的到不了那里":LOSS_SELF[me.id]||"……对不起"});
    if(m)steps.push({n:m.id,f:"sad",l:"train",t:m.id==="rin"?`${me.name}，第二回合你是领先的，我有数字可以证明，没有你想的那么糟`:m.id==="mali"?`${me.name}～茉莉做好椰香饼了，先吃完再继续难过吧`:`${me.name}……明天早上五点，我等你一起训练哦`});
    steps.push({choice:[{t:"这次失败告诉了我们该改什么，一起改吧",fx:G=>{add(G,me.id,"morale",6);add(G,me.id,"trust",3);},then:[{n:me.id,f:"happy",l:"train",t:{kati:"……好！下次不会再输在同样的地方",mali:"嗯！下次茉莉的踢腿，要全部踢中！",rin:"改正弱点的时间表，我今晚就做好"}[me.id]||"……好！"}]},
      {t:"今天休息吧，去吃点好吃的",fx:G=>{add(G,me.id,"bond",4);add(G,me.id,"morale",3);me.fatigue=Math.max(0,me.fatigue-5);},then:[{n:me.id,f:"flustered",l:"casual",t:{kati:"……谢谢你。今天这样就够了",mali:"烤肉火锅也可以吗～。茉莉马上就有精神了",rin:"……没有统计数据证明好吃的东西有用。不过我去"}[me.id]||"……谢啦"}]}]});}
  return steps;}
// v1.16: year-end hooks — beating them is what makes Ploy and Fah look at Sirichai
/* ---------- v1.91.526 (Man, 23 Dec: "tighter is good, add but never cut") — year one pulled together: Boss Suea shows his face early,
   the torn page sets up the debt, he starts taking notes on us, and the year closes on both. Nothing old was removed. ---------- */
const y1Mine=(G,L)=>[...((L||{}).A||[]),...((L||{}).B||[])].some(id=>G.F[id]&&G.F[id].camp==="player");
const y1Qual=G=>(G.season||1)>1||y1Mine(G,G.qual);
const y1KatiIn=G=>{const F=((G.finalists||{}).A||[]).length?G.finalists.A:((G.semis||{}).A||[]);return F.includes("kati");};
EVENTS.push(
 {id:"tiger_street",pri:1,look:"casual",bg:"market_morning",when:G=>(G.season||1)===1&&G.week>=8&&G.week<=20&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"市集的早晨，你和卡蒂顺路去买拳馆的冰块，一辆金色轿车停下来挡在店门口，车窗降了一半"},
  {n:"npc",who:"虎老板",t:"哦，是阿猜的孙女啊。……我还以为那间拳馆早就倒了"},
  {n:"kati",f:"angry",l:"casual",t:"才没有倒！我们每天都开着！"},
  {n:"npc",who:"虎老板",t:"有干劲很好，我喜欢有干劲的人。不过啊，拳馆不是光靠干劲就撑得下去的"},
  {n:"nar",t:"他看了看卡蒂破旧的缠手带，关上车窗，金色的车缓缓开走"},
  {choice:[
   {t:"刚才那是谁？",fx:G=>{add(G,"kati","trust",2);},then:[{n:"kati",f:"sad",l:"casual",t:"虎老板，黄金虎的老板。就是他叫我转去他们那里。……他看我们拳馆的眼神，好像在看打折商品"}]},
   {t:"回去训练吧",fx:G=>{add(G,"kati","morale",3);},then:[{n:"kati",f:"happy",l:"casual",t:"好！今天我要踢沙袋，踢到他的拳馆都听得见！"}]}]}]},
 {id:"debt_page",pri:1,look:"casual",bg:"gymdusk",when:G=>(G.season||1)===1&&G.week>=13&&G.week<=26&&G.debt>0&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"星期五傍晚，你一页一页翻着爷爷的旧账本。这是在曼谷做了好多年的工作，每一行都对得分毫不差"},
  {n:"nar",t:"只有三年前的某一个月例外，整页被撕掉，装订处只剩下纸屑"},
  {n:"coach",t:"那是他跟合作社借钱的月份。问了好几次，他只说“用来修重要的东西”"},
  {n:"nar",t:"在拳台边折缠手带的卡蒂停下了手，然后把同一条又重新折了一遍"},
  {choice:[
   {t:"卡蒂，你知道爷爷修了什么吗？",fx:G=>{add(G,"kati","bond",2);},then:[{n:"kati",f:"flustered",l:"casual",t:"不、不知道！我去扫院子！"},{n:"nar",t:"院子傍晚才刚扫过"}]},
   {t:"合上账本，帮她一起折",fx:G=>{add(G,"kati","trust",2);},then:[{n:"kati",f:"sad",l:"casual",t:"……经理，如果修好的东西非常贵，还能说修了是值得的吗"},{n:"nar",t:"她没有看你的眼睛，一只手放在自己的膝盖上"}]}]}]},
 {id:"tiger_notice",pri:2,look:"casual",bg:"local",when:G=>(G.season||1)===1&&G.week>=21&&G.week<=26&&evSeen({id:"qual_result"}),steps:[
  {inject:G=>y1Qual(G)?[
    {n:"nar",t:"区大赛成绩公告栏前，虎老板背着手，把诗里猜的名字念了两遍"},
    {n:"npc",who:"虎老板",t:"年初我跟手下说，那间拳馆不用管，迟早自己会倒。……看来我得重新想想了"}]:[
    {n:"nar",t:"区大赛成绩公告栏上没有诗里猜的名字，虎老板却还是在那里等着你"},
    {n:"npc",who:"虎老板",t:"就算预赛就淘汰了，明天你们还是会五点起来训练吧。……输了也不停下来的拳馆，比会赢的拳馆更麻烦"}]},
  {n:"nar",t:"他拿出一张名片，在背面一个一个写下你选手的名字，收进胸前口袋"},
  {n:"coach",t:"那种男人，不会写名字写好玩的。……这阵子，好好看着那些孩子"}]}
);
/* the year's books: the torn page goes back in */
function y1Close(G,key){if(key==="bankrupt")return [];const S=[{n:"nar",bg:"gymdusk",t:G.debt>0?`那天晚上，你在爷爷的旧账本里记下第一年的账，债还剩 ${fmt(G.debt)}`:"那天晚上，你在爷爷的旧账本里写下第一年的结算，债务那一栏三年来第一次归零"}];
  if(evSeen({id:"debt_page"})&&evSeen({id:"debt_visit"})&&inCamp(G,"kati"))S.push(
    {n:"nar",t:"卡蒂把一张皱巴巴折起来的纸，刚好对齐撕破的地方放上去。翻过来一看，是没见过的爷爷的字迹"},
    {n:"npc",who:"猜爷爷",t:"“卡蒂的膝盖，这辈子花过最贵的一笔……也是最值得的一笔”"},
    {n:"kati",f:"flustered",l:"casual",t:"……真是的，爷爷。为什么一开始不告诉我嘛"});
  return S;}
function y1Tease(G,key){return key==="bankrupt"?[]:[{n:"nar",bg:"night",t:"县的另一头，黄金虎拳馆的办公室还亮着灯，虎老板挺直背脊讲着电话"},{n:"npc",who:"虎老板",t:"……是。那间拳馆还没倒。请再给我一年时间"}];}
/* v1.91.569: before week 14 of the first year Mali is only met; she comes to the gate herself later (mali_come) */
const maliEarly=G=>(G.season||1)===1&&G.week<14;
function season2Hooks(G,key){if(key==="bankrupt")return [];const S=[];
  const beatPloy=G.champ.A==="kati"&&G.finalists.A.includes("ploy"),beatFah=G.champ.B==="mali"&&G.finalists.B.includes("fah");
  if(beatPloy||G.F.ploy.bond>=50){S.push({n:"nar",bg:"camp",t:"决赛三天后，早上五点就有人站在拳馆门口，穿着大家都认得的紫色泰拳短裤，一副马上就能开始训练的样子",show:[{id:"ploy",back:true}]},
    ...(beatPloy?[{n:"ploy",f:"sad",l:"casual",t:"三年来第一次输……真奇怪，那晚的心跳比每次赢的时候都快"},
      {n:"ploy",f:"flustered",l:"casual",t:"我和金虎的合约还有一年，我还是那边的队长……但凌晨五点是我自己的。这家拳馆，收一起跑步的人吗？"}]:
     [{n:"ploy",f:"flustered",l:"casual",t:"我和金虎的合约还有一年……这段时间，早上可以来跟你们一起跑步吗？"}]),
    {choice:[{t:"这间拳馆的门，已经为你打开了",fx:G=>{add(G,"ploy","bond",6);G.s2=Object.assign(G.s2||{},{ploy:"yes"});},then:[{n:"ploy",f:"happy",l:"casual",t:"……谢谢。那我明天早上五点，来跟卡蒂一起跑步"}]},
     {t:"先想清楚吧，你还是那边的队长",fx:G=>{G.s2=Object.assign(G.s2||{},{ploy:"later"});},then:[{n:"ploy",f:"happy",l:"casual",t:"很公平……我会再来的"}]}]});}
  if(beatFah||G.F.fah.bond>=50)S.push({n:"fah",f:beatFah?"angry":"happy",l:"casual",t:beatFah?"那个猜也小妹，踢得珐耳朵嗡嗡响！……明年让我在这里练，不然没办法报仇":"喂，明年珐可以转来你们拳馆吗！？黄金虎已经好无聊了"});
  if(!S.length&&inCamp(G,"kati")&&!inCamp(G,"ploy")&&G.F.ploy.met)S.push({n:"nar",bg:"river_dawn",t:"隔天早上5点，卡蒂照常出去跑步。对面跑来一个穿紫色运动服的人，这一次，她没有擦身而过"},
    {n:"ploy",f:"flustered",l:"casual",t:"卡蒂……明年，可以一起跑吗？"},{n:"kati",f:"happy",l:"casual",with:"ploy",t:"早上5点整哦，珀洛伊姐，不准迟到！"}); /* v1.91.526: nobody closes year one without a door to year two */
  else if(S.length)S.push({n:"nar",t:"明年的诗里猜拳馆，也许会有比任何人想象中更多的选手……"});
  return S;}
// v1.16: Rin's own arc — the analyst who left Payak Thong and has to decide whether she is a fighter
EVENTS.push(
 {id:"rin_notebook",look:"casual",when:G=>G.week>=30&&G.F.rin.camp==="player"&&G.F.ploy.met,bg:"night",steps:[
  {n:"nar",t:"琳把一本厚厚的黑色笔记本放在桌上，第一页写着“珀洛伊 · 2年 · 41场”"},
  {n:"rin",f:"sad",l:"casual",t:"在黄金虎的时候，珀洛伊姐的比赛我全都记录了……他们叫我分析她的对手，可是我偷偷连她本人也分析了"},
  {n:"rin",f:"happy",l:"casual",t:"珀洛伊姐唯一的弱点是后段回合。她从来没有真正累过，所以不知道累了该怎么办"},
  {choice:[{t:"把这本笔记给卡蒂看",fx:G=>{G.F.kati.ployNotes=true;add(G,"kati","morale",5);add(G,"rin","trust",3);},then:[{n:"kati",f:"surprised",l:"train",t:"琳姐……这根本就是宝藏嘛！我一定把珀洛伊姐拖到第5回合！"},{n:"nar",t:"（对上珀洛伊时，卡蒂的准确度提升）"}]},
   {t:"收起来吧，让卡蒂靠自己的力量赢",fx:G=>{add(G,"rin","bond",5);add(G,"kati","trust",3);},then:[{n:"rin",f:"flustered",l:"casual",t:"……我明白了。有些事数据帮不上忙，需要的是心呢"}]}]}]},
 {id:"rin_fighter",look:"fight",when:G=>G.week>=36&&G.F.rin.camp==="player",bg:"gym",steps:[
  {n:"nar",t:"练习后，琳久久地看着自己缠着缠手带的手"},
  {n:"rin",f:"sad",l:"fight",t:"经理……大家都叫我“眼镜分析师”。我真的是拳手吗，还是只是个喜欢数字的人"},
  {choice:[{t:"你是我见过最会读比赛的拳手",fx:G=>{add(G,"rin","morale",8);add(G,"rin","bond",4);},then:[{n:"rin",f:"flustered",l:"fight",t:"……这句话，我要写在笔记本的第一页"}]},
   {t:"下一场比赛，试一次不看笔记上场吧",fx:G=>{const f=G.F.rin;f.a.comp=Math.min(stCap(f),f.a.comp+.5);f.a.iq=Math.min(stCap(f),f.a.iq+.3);add(G,"rin","trust",4);},then:[{n:"rin",f:"angry",l:"fight",t:"不看笔记……好可怕，不过我想试试看。我要试！"},{n:"nar",t:"（琳的冷静和读比赛的能力提升了）"}]}]}]});

// ---------- v1.21: opponent's parting words, shown in a bubble over her head after the bell ----------
const POST_BUBBLE={
 ploy:{win:["还没到你的时候呢，{foe}","我练得没有比你多，只是天生就强","你练一整年的东西，我第一次试就会了","别露出那种表情，我们之间的差距，不是努力能填满的","诗里猜拳馆只能教出这种程度？太可惜了，{foe}","还早十年呢","我不必记住你的名字，输给我的人太多了","帮我跟{me}经理说，我在决赛等着，如果那间拳馆的孩子到得了的话","已经累了？我还没流汗呢"],lose:["……不错。下次我会加倍奉还","好好记住今天，{foe}。不会有第二次了","天分输给努力……我不相信","……我不会在你面前哭。不过今晚也许会","别得意。我只输了一次，你输给我几次？"],winKati:["还没到你的时候，卡蒂……不过，快了","每次倒下，你都爬起来得更快……真让人火大，卡蒂"],loseKati:["你真的变强了，恭喜","卡蒂……今年的决赛，我一拳都不会手下留情"]},
 fah:{win:["看到没！？这就是珐！名字给我记好了！","弱爆了，回去重练吧！"],lose:["不算！不算！刚才是珐脚滑！","……啧，变强了嘛。给我记住，下次不会放过你！"]}};
const POST_GENERIC={
 win:["废拳馆果然就是废拳馆！","练了半天，就这样？","谢谢你送分哦～","去告诉丹师傅，你是输给谁的","打得不错。不过今天是我的日子"],
 lose:["不公平！裁判的眼睛是瞎了吗！","昨晚没睡饱嘛……","再战！让我再战！","好痛……脚……下次再见！","你真的很强，我承认，请受我一礼"],
 draw:["平手……这还没完呢","下次一定分出胜负！"]};
const QBUB={gang:{win:["哈！回去叫你们准备付高利贷的利息吧！","泰拳馆不过如此！回去重练吧！"],lose:["给我记住！安全帽帮还没完！","好痛……安全帽凹了，谁要赔啊！","去告诉老大……这间拳馆是真家伙！"],draw:["今天就先放过你们！"]},
 rooster:{win:["喔喔喔——！！（站在围绳上连叫三分钟）","（像在数自己的点数一样，啄了拳台地板三下）"],lose:["……咯（垂头丧气地走下拳台）","咕咕……（掉了两根羽毛，还是挺着胸膛）"],draw:["咯？"]},
 bull:{win:["哞——！！（绕拳台一圈，边走边甩尾巴）","（用角把拳台角柱顶歪）"],lose:["哞……（趴在拳台正中央，没给草就不肯动）","（回牛棚去了，牛铃不再响）"],draw:["哞？"]}};
// v1.35: a lot more (and sillier) parting words; {me} becomes the player's name
POST_GENERIC.win.push("帮我跟{me}经理说，最好买副新拳套","今天吃了两盘海南鸡饭才来，火力全开！","输了也别哭哦……来，面纸","妈妈在看直播！妈妈！我赢了！",
 "诗里猜拳馆……名字不错，我会记住的","让我自拍一张，我要在专页上写赢了谁","下次再来吧，不过要先好好练习","{me}！要是待腻了那间拳馆，也可以来我们拳馆哦",
 "今天会赢，是因为早上去土地神龛拜了两次","好，去吃烤肉火锅庆祝！……没有邀你哦");
POST_GENERIC.lose.push("不是我输，是拳套滑掉了！","{me}经理对吧……帮我转告，你家那孩子拳头重得要命","刚才我可是手下留情了哦……真的啦……你不信？",
 "妈妈在看直播……妈妈，先把直播关掉","可以借点冰块冰敷吗？我们拳馆忘记带了","我要回家跟妈妈卖青木瓜沙拉了……开玩笑的，再见面吧！",
 "谁在拳台上装了空调！冷到拳头都打不出来！","等等，已经第5回合了？我只数到第三","你吃了什么来的，食谱告诉我","不……不错嘛……可以帮我叫救护车吗，不要鸣笛那种");
POST_GENERIC.draw.push("平手……那出场费一人一半？开玩笑的","没有人输也没有人赢，不过比较累的是我");
POST_BUBBLE.fah.win.push("哈！区里的女王是谁？当然是珐！","去跟{me}说，珐要吃香肠庆祝，没有那家伙的份！","铁拳在家里看着！它一定很为我骄傲！");
POST_BUBBLE.fah.lose.push("……珐没有哭！是灰尘跑进眼睛！拳台灰尘很多！","再战！明天！现在！……先让我坐一下","跟{me}说，下次不准派这么强的人来！");
QBUB.gang.win.push("老大一定会发奖金，哈哈！","去跟{me}说，这个月利息再涨百分之十！");
QBUB.gang.lose.push("妈妈！安全帽凹了！……不是，不是妈妈，是老大！","我只是来买菜的，不是来讨债的，真的","给我拳馆的电话……我想报名");
QBUB.rooster.win.push("（像选美皇后一样绕拳台一圈）","咯！（对着播报员的麦克风叫，全场响起刺耳的回音）");QBUB.rooster.lose.push("（在拳台中央装死，却偷偷睁开一只眼）","（跳上帐篷顶，再也不下来）");
QBUB.bull.win.push("（带着胜利者的风范反刍）","哞！（站在帆布上，把拳台一角踩凹了）");QBUB.bull.lose.push("（用屁股对着裁判，扬长而去）","哞……（走到主人身边，央求带它回家）");
// v1.38: teammates meeting in the Death Match say something friendly, not a taunt
const TEAM_BUB={kati:{win:["呼……跟拳馆的伙伴打，比跟珀洛伊姐打还紧张。去吃饭吧","对不起！踢太重了？我帮你冰敷！"],lose:["好厉害！输给自己拳馆的伙伴，我很骄傲","下次我会讨回来的哦！……明天练习就讨"]},
 mali:{win:["呵呵，茉莉赢了～。不过今晚的烤肉火锅茉莉请客","对不起～，茉莉的脚自己跑出去了！"],lose:["超级强，茉莉真的服了～","呜……不过赢的是自己拳馆的伙伴，太好了！"]},
 rin:{win:["谢谢你全力跟我打，这场比赛的数据非常珍贵","你中招的位置我会整理好传给你，今晚之内"],lose:["……我算错了一个地方。你成长得比图表还快","恭喜。能赢我，表示我们拳馆真的很强"]}};
/* v1.88: more parting words, funny and serious, plus lines that remember your history together (h2h before this fight) */
POST_GENERIC.win.push(...["回去再练练吧，火候还不够","有潜力，不过今天不是你的日子","第1回合不错，可是泰拳有5个回合","你一累防守就会掉，把那里改好再来","向你致敬，打得很有骨气。不过经验的差距还很大","别沮丧，我以前也这样输过","记住这种感觉，发泄在训练上","回去再练练吧，还有，记得带点心当伴手礼","赢了，所以多吃一块炸鸡，太好了！","帮我跟{me}说，下次把王牌派出来","我觉得你打得也很好，只是我更强一点，呵呵","奶奶坐在最前排，全场就她拍手最大声","别忘了追踪我们拳馆的专页哦","今晚我要把奖牌放在枕头边睡"]);POST_GENERIC.lose.push(...["我承认……你真的比较强","谢谢你没有手下留情，我会回去练得更狠","今天完全读不出你的招，你有个好师傅呢","那一拳我会记住。明年再见","输给这么强的人，没有遗憾","是谁在拳台上放香蕉皮的！","我只是想确认拳台地板软不软……挺软的","帮我跟主办人说，我要改行当东北民谣歌手","没关系，出场费照拿，去买杯珍珠奶茶安慰自己","回家妈妈一定会问，脸怎么肿起来了","连星星都看到了……好漂亮的星星"]);
const POST_CTX={"loseAgain":["又是你！？这是我第{n}次输给你了耶！","一整年，能打赢我的只有诗里猜拳馆，其他人我都没输过！","我开始做梦都梦到你的脸了","第{n}次……师傅叫我换量级，好避开你","为什么主办人每次都把我跟你排在一起！","第{n}次……我要把你的名字贴在沙袋上","输给你{n}次，我得从头重练泰拳了"],"upset":["平常都是我赢你的！今天只是……算了","进步很多嘛，以前你不是这样的","我的时代结束了……？不，只是今天而已"],"revenge":["我等这一天等了{n}场！终于！","谁说我赢不了你的！妈妈！我做到了！","大仇得报……去吃烤肉火锅庆祝","我就是为了这一天才训练的"],"winAgain":["回去再练练吧，这是第{n}次了","再打几次，结果都一样","跟{me}说，偶尔也可以派别人来嘛","已经第{n}次了，连我都有点不好意思","你变强了，不过还追不上我"]};
function postCtx(op,res){const h=typeof G!=="undefined"&&G&&G.h2h&&G.h2h[op.id];if(!h)return null;
  if(res==="lose"){if(h.w>=2&&h.w>=h.l)return [POST_CTX.loseAgain,h.w+1];if(h.l>=2&&h.l>h.w)return [POST_CTX.upset,h.l];}
  if(res==="win"){if(h.l>=1&&h.l>=h.w)return [POST_CTX.winAgain,h.l+1];if(h.w>=2&&h.w>=2*h.l)return [POST_CTX.revenge,h.w];}return null;}
/* v1.88: Vector camp looks down on the provincial camp — until the contract is torn up (y5_vector_resolve), then it turns into rivals' banter */
const VECTOR_BUB={"pailin":{"win":["还在用闹钟计时的拳馆，要怎么赢过连每一下心跳都能测的对手","去芒果树下练吧，这个拳台是职业选手的","跟{me}说，乡下式的努力是有天花板的","真可爱，把性命托付给护身符和泰拳油的小拳馆","你的数据，上台之前我就全都有了"],"lose":["……是误差。我要叫人把器材全部检查一遍","别高兴得太早，乡下拳馆走运，一年总有一次","数字绝对不会错，一定还有什么没测到……"]},"vector_A":{"win":["我以前也是像你这样的乡下拳馆孩子，看师傅心情训练，靠运气输赢","乌汶教会我忍耐，曼谷教会我怎么赢。你还停在第一个阶段","跟{me}说，别再用手写笔记了，也不看看现在是哪一年"],"lose":["……乡下拳馆怎么可能赢，系统一定有盲点","别以为我们是一样的，我早就从那种地方走出来了"]},"vector_B":{"win":["好慢！你是在晒谷场练的吗？","你的拳跟双条车一样，每一站都停","等训练场装了空调再来挑战吧，乡下孩子"],"lose":["等等！机器明明说我会赢的！","算你走运，这个拳台离你家的田很近嘛"]}},VECTOR_BUB_LATE={"pailin":{"win":["还是一样土气……不过每年要赢你，需要的数据越来越多了"],"lose":["今年我承认，诗里猜不只是乡下拳馆"]},"vector_A":{"win":["可惜了，乡下孩子……这是夸奖"],"lose":["{me}的手写笔记，原来真的还管用呢"]},"vector_B":{"win":["还是一样慢，不过慢得开始让人害怕了"],"lose":["OK，晒谷场也能养出拳手。我服了！"]}};
/* v1.88: `me` is our fighter — Ploy only names Kati when she actually fought Kati; {foe} becomes our fighter's name */
function postBubble(op,res,seed,me){const R=a=>a[Math.abs(seed)%a.length].replace(/\{me\}/g,typeof G!=="undefined"&&G?G.player.name:"").replace(/\{foe\}/g,me&&me.name?me.name:"");
  if(op.id==="ploy"&&op.camp!=="player"&&res!=="draw"&&me&&me.id==="kati"&&Math.abs(seed>>1)%3===0)return R(POST_BUBBLE.ploy[res+"Kati"]);
  if(op.camp==="player"&&TEAM_BUB[op.id]&&res!=="draw")return R(TEAM_BUB[op.id][res]);
  if(op.grp&&QBUB[op.grp])return R(QBUB[op.grp][res]||QBUB[op.grp].draw);
  if(VECTOR_BUB[op.id]&&res!=="draw"){const late=typeof G!=="undefined"&&G&&G.seen&&G.seen.y5_vector_resolve;return R((late?VECTOR_BUB_LATE:VECTOR_BUB)[op.id][res]);}
  if(POST_BUBBLE[op.id]&&res!=="draw")return R(POST_BUBBLE[op.id][res]);
  {const c=!op.canon&&postCtx(op,res);if(c&&Math.abs(seed>>2)%10<7)return R(c[0]).replace(/\{n\}/g,c[1]);}
  const P=typeof PERSONA!=="undefined"&&PERSONA[op.name];if(P&&res==="win"&&seed%3===0)return P.line;
  return R(POST_GENERIC[res]);}

// =====================================================================================
// v1.21 CONTENT PACK — decisions with real trade-offs, two-girls-one-evening choices,
// closeness milestones, heartfelt and sportsmanship moments, and a lot more silly neighbours
// =====================================================================================
const inCamp=(G,id)=>G.F[id]&&G.F[id].camp==="player";
const metR=(G,id)=>G.F[id]&&G.F[id].met;
const tire=(G,v)=>roster(G).forEach(f=>f.fatigue=Math.max(0,Math.min(100,f.fatigue+v)));
const cheer=(G,v)=>roster(G).forEach(f=>f.morale=Math.max(0,Math.min(100,f.morale+v)));

DILEMMAS.push(
 {id:"d_tourists",from:6,to:46,need:G=>true,bg:"gym",look:"train",steps:[
  {n:"nar",t:"一辆白色面包车停在拳馆门口，走下来十二个带着相机、穿着大象花衬衫的观光客"},
  {n:"npc",who:"马克（导游）",t:"萨瓦迪卡！我们这团想学真正的泰拳，一个人五百铢，可以麻烦教一整天吗"},
  {n:"coach",t:"是笔好钱。不过教十二个外国人一整天，我们的孩子不用练就先累垮了"},
  {choice:[{t:"教一整天（+฿6,000 · 全员疲劳 +12）",fx:G=>{G.cash+=6000;tire(G,12);},then:[{n:"npc",who:"马克（导游）",img:"mark_guide_pain",t:"我的腿已经没知觉了……可是五颗星！我一定写评论！"},{n:"nar",t:"当天晚上，旅游网站就出现了五星评论"}]},
   {t:"丹师傅教半天，选手稍微帮忙（+฿2,500 · 疲劳 +4）",fx:G=>{G.cash+=2500;tire(G,4);},then:[{n:"coach",t:"先跳拜师舞！不是击掌！……好吧，击掌也行"}]},
   {t:"只让选手表演拜师舞（+฿1,500 · 名望 +0.3）",fx:G=>{G.cash+=1500;G.rep+=.3;cheer(G,2);},then:[{n:"nar",t:"观光客安静地看完拜师舞，掌声持续了将近一分钟"}]},
   {t:"抱歉，现在正是训练的关键时期（士气 +2）",fx:G=>cheer(G,2),then:[{n:"npc",who:"马克（导游）",t:"OK！那我们就在拳馆招牌前自拍一张～"}]}]}]},
 {id:"d_tiktok",from:10,to:46,need:G=>G.rep>=8&&inCamp(G,"mali")&&inCamp(G,"rin"),bg:"gym",look:"train",steps:[
  {n:"nar",t:"“一脚踢破椰子”的影片正在全国爆红，每一支都有几百万播放"},
  ...[{n:"mali",f:"happy",t:"茉莉会！在猜也，我们从小就踢椰子玩～快拍快拍！"}],
  {n:"rin",f:"pout",t:"成熟的椰子跟人的膝盖差不多硬，小腿受伤的几率非常高"},
  {choice:[{t:"让茉莉踢！（名望 +1.5 · 茉莉疲劳 +6）",fx:G=>{G.rep+=1.5;if(inCamp(G,"mali"))G.F.mali.fatigue=Math.min(100,G.F.mali.fatigue+6);add(G,"mali","bond",3);},then:[{n:"nar",t:"啪！椰子裂成两半，椰汁喷到镜头上，一个晚上就突破两百万播放"},{n:"mali",f:"happy",t:"可是茉莉的小腿……呜……也请给我冰块～"}]},
   {t:"先让琳计算安全的踢击点（名望 +0.8）",fx:G=>{G.rep+=.8;add(G,"rin","bond",3);},then:[{n:"rin",f:"happy",t:"对准壳的接缝，四十五度……OK，安全"},{n:"nar",t:"播放量普普通通，不过被转发时写着“这就是理工系的泰拳”"}]},
   {t:"不跟风，会受伤（信任 +2）",fx:G=>roster(G).forEach(f=>add(G,f.id,"trust",2)),then:[{n:"mali",f:"pout",t:"呜……知道了。那茉莉就喝椰子水"}]}]}]},
 {id:"d_drink",from:14,to:46,need:G=>G.rep>=12,bg:"gym",look:"train",steps:[
  {n:"npc",who:"金牛能量饮料的业务员",t:"您好！想请这间拳馆的选手拍广告，台词是：“金牛，公牛的力量，不是小孩的力量！”"},
  {n:"kati",f:"surprised",t:"真的非说那句不可吗"},
  {choice:[{t:"合约全部接受（+฿8,000 · 卡蒂有点害羞）",fx:G=>{G.cash+=8000;add(G,"kati","morale",-3);},then:[{n:"kati",f:"flustered",t:"金牛……公牛的力量……不是小孩的力量……！（好想找个洞钻进去）"}]},
   {t:"谈判换标语（+฿5,000 · 名望 +0.3）",fx:G=>{G.cash+=5000;G.rep+=.3;},then:[{n:"npc",who:"金牛能量饮料的业务员",t:"“喝了继续练”也不错……市场反应应该会好"}]},
   {t:"拒绝，拳馆形象更重要",fx:G=>add(G,"kati","trust",3),then:[{n:"kati",f:"happy",t:"呼……谢谢你救我一命"}]}]}]},
 {id:"d_poach",from:18,to:44,need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),bg:"night",look:"casual",steps:[
  {n:"nar",t:"曼谷某知名拳馆的经理传讯息给茉莉和琳，说出场费可以加倍"},
  {n:"coach",t:"消息也传到我耳朵里了。孩子们还没回复，在等我们开口"},
  {choice:[{t:"先给全员涨出场费（−฿5,000 · 信任 +6）",fx:G=>{G.cash-=5000;roster(G).forEach(f=>add(G,f.id,"trust",6));},then:[{n:"rin",f:"flustered",t:"本来就没打算走啦……不过谢谢你这么看重我们"}]},
   {t:"今晚全馆坐下来坦白聊聊",fx:G=>roster(G).forEach(f=>add(G,f.id,"bond",4)),then:[{n:"mali",f:"happy",t:"茉莉哪里都不去～。因为这里有椰香饼，还有大家"},{n:"kati",f:"happy",t:"这间拳馆不大，可是它是家"}]},
   {t:"让她们自己决定，我尊重（士气 +3）",fx:G=>cheer(G,3),then:[{n:"rin",f:"happy",t:"……我想过了，所有数据都说，要留在这里"}]}]}]},
 {id:"d_rival_hurt",from:12,to:46,need:G=>Object.keys(G.h2h||{}).length>=2,bg:"night",look:"casual",steps:[
  {n:"nar",t:"晚上九点，一辆皮卡停在拳馆门口，最近跟我们交手过的对手拳馆的女选手，拖着脚走下车"},
  {n:"npc",who:"珮瓦 · 侬师门徒",t:"不好意思打扰了……跑步扭到脚踝，拳馆的车又坏了，医院又远……"},
  {choice:[{t:"自己开车送她去医院（名望 +1 · 信任 +3）",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",3));},then:[{n:"npc",who:"珮瓦 · 侬师门徒",t:"在拳台上是对手，可是今晚……真的谢谢你们"},{n:"coach",t:"这就是运动精神，猜师傅也是这么教的"}]},
   {t:"先让拳馆的按摩师看看脚踝（−฿500 · 名望 +0.5）",fx:G=>{G.cash-=500;G.rep+=.5;},then:[{n:"kati",f:"happy",t:"这样缠着就会好了。好了以后，再来打一场吧！"}]},
   {t:"帮她叫救护车，回去休息",fx:G=>{},then:[{n:"nar",t:"救护车二十分钟就到了，普蕾瓦在担架上挥手道谢"}]}]}]},
 {id:"d_landlord",from:8,to:48,need:G=>G.cash<9000,bg:"gym",look:"casual",steps:[
  {n:"npc",who:"梅姐 · 地主",t:"下一期地租，麻烦提前一个月给，姐姐要去日本玩"},
  {n:"coach",t:"（小声）户头里没剩多少了哦"},
  {choice:[{t:"提前付（−฿3,000）",fx:G=>{G.cash-=3000;},then:[{n:"npc",who:"梅姐 · 地主",t:"真好！我会买抹茶巧克力回来给你们"}]},
   {t:"让丹师傅去谈（丹师傅年轻时追过梅姐）",fx:G=>{add(G,"kati","morale",3);},then:[{n:"coach",t:"阿梅……还记得吗，1987年的庙会"},{n:"npc",who:"梅姐 · 地主",t:"……好啦好啦，不用提前付了。别在孩子们面前讲那件事！"},{n:"mali",f:"surprised",t:"丹师傅，你有故事！？"}]},
   {t:"让选手去市场前打表演赛赚钱（+฿2,000 · 疲劳 +10）",fx:G=>{G.cash+=2000;tire(G,10);},then:[{n:"nar",t:"整个市场都挤满了人，摊贩们往钵里丢钱，丢到满出来"}]}]}]},
 {id:"d_fanart",from:16,to:48,need:G=>G.rep>=25&&inCamp(G,"mali"),bg:"gym",look:"casual",steps:[
  {n:"nar",t:"粉丝寄来的包裹送到了拳馆，里面是卡蒂的等身纸板，笑容满面，高举拳头"},
  {n:"kati",f:"flustered",t:"这……这是我吗。怎么笑成这样啊！"},
  {n:"mali",f:"happy",t:"好像哦～。跟卡蒂姐看到芒果糯米饭的脸一模一样！"},
  {choice:[{t:"立在拳馆门口（名望 +0.6）",fx:G=>{G.rep+=.6;},then:[{n:"nar",t:"每天都有路人停车跟纸板合照，摩的大叔还以为是神龛，天天早上来拜"}]},
   {t:"给卡蒂自己收着",fx:G=>{add(G,"kati","bond",4);},then:[{n:"kati",f:"flustered",t:"我要藏在衣柜后面……不准给任何人看哦！"}]},
   {t:"拿去拍卖当拳馆资金（+฿3,500）",fx:G=>{G.cash+=3500;add(G,"kati","morale",-2);},then:[{n:"kati",f:"pout",t:"把我卖了三千五百铢……也太便宜了吧！"}]}]}]},
 {id:"d_uncle",from:20,to:48,need:G=>G.rep>=20,bg:"gym",look:"casual",steps:[
  {n:"npc",who:"陌生男子",t:"卡蒂！我的侄女！我是猜师傅同父异母的弟弟啊！我丢了工作，能不能借我五千……"},
  {n:"kati",f:"surprised",t:"爷爷没有弟弟哦，爷爷是独生子"},
  {n:"npc",who:"陌生男子",t:"……独生子……有弟弟的独生子……对对！"},
  {choice:[{t:"叫丹师傅把他赶走",fx:G=>{},then:[{n:"coach",t:"这家伙！上个月还来说是珀洛伊的叔叔！"},{n:"nar",t:"男子只穿着一只拖鞋就跑掉了"}]},
   {t:"给他一份便当（−฿60 · 名望 +0.2）",fx:G=>{G.cash-=60;G.rep+=.2;},then:[{n:"npc",who:"陌生男子",t:"……打抛饭……谢谢啊，丫头。我不会再骗你们拳馆了"}]}]}]},
 {id:"d_noodle",from:6,to:48,need:G=>G.cash<6000&&inCamp(G,"mali")&&inCamp(G,"rin"),bg:"gym",look:"casual",steps:[
  {n:"nar",t:"月底，拳馆冰箱里只剩十包泡面和两颗蛋"},
  {n:"rin",f:"pout",t:"每人的蛋白质，比运动员需要的量少了百分之六十"},
  {n:"mali",f:"happy",t:"没问题～。茉莉会做猜也风味的炒泡面！"},
  {choice:[{t:"全馆泡面派对（士气 +4）",fx:G=>cheer(G,4),then:[{n:"kati",f:"happy",t:"比店里还好吃！茉莉要开店了"}]},
   {t:"出钱买烤鸡给大家（−฿600 · 疲劳 −4）",fx:G=>{G.cash-=600;tire(G,-4);},then:[{n:"rin",f:"happy",t:"蛋白质恢复到安全水平了，谢谢你"}]},
   {t:"去跟阿黛姨赊青木瓜沙拉",fx:G=>cheer(G,2),then:[{n:"npc",who:"阿黛姨 · 青木瓜沙拉店",t:"赊账可以！不过比赛赢了，要来跟阿姨合照哦！"}]}]}]}
);

// ---------- two of them want the same evening (the one you don't pick drops a little) ----------
DILEMMAS.push(
 {id:"j_loykrathong",from:30,to:40,need:G=>inCamp(G,"kati")&&inCamp(G,"mali"),bg:"loy_night",look:"casual",steps:[
  {n:"nar",t:"水灯节的夜晚，屏河边灯火闪烁"},
  {n:"kati",f:"flustered",t:"经理……今晚要不要一起去放水灯？我先做好了香蕉叶水灯",with:"mali"},
  {n:"mali",f:"happy",t:"咦！茉莉也正想约你耶～。我做了连鱼都能吃的面包水灯哦！"},
  {choice:[{t:"跟卡蒂去",fx:G=>{add(G,"kati","bond",5);add(G,"mali","bond",-1);},then:[{n:"kati",f:"happy",t:"希望明年能当上冠军……还有，希望还能再一起来放水灯"},{n:"mali",f:"pout",t:"（从远处偷看）……唉，小鱼，你们来吃茉莉的水灯吧"}]},
   {t:"跟茉莉去",fx:G=>{add(G,"mali","bond",5);add(G,"kati","bond",-1);},then:[{n:"mali",f:"happy",t:"你看！好多鱼围着茉莉的水灯～。许的愿是……秘密！"},{n:"kati",f:"sad",t:"（一个人静静地放水灯）……没关系"}]},
   {t:"三个人一起去",fx:G=>{add(G,"kati","bond",2);add(G,"mali","bond",2);},then:[{n:"kati",f:"happy",t:"好啊！全队一起去"},{n:"mali",f:"happy",t:"诗里猜战队，一起放水灯，一、二、三！"}]}]}]},
 {id:"j_ploy_coffee",from:18,to:44,need:G=>inCamp(G,"kati")&&metR(G,"ploy"),bg:"cafe",look:"casual",steps:[
  {n:"nar",t:"县大赛记者会结束后，珀洛伊当着卡蒂的面走到你面前"},
  {n:"ploy",f:"happy",t:"有空吗？我想跟把废拳馆救起来的经理聊聊泰拳，去喝杯茶吧",with:"kati"},
  {n:"kati",f:"pout",t:"经理，我们不是说好要一起看录像吗"},
  {choice:[{t:"跟珀洛伊去喝茶",fx:G=>{add(G,"ploy","bond",5);add(G,"kati","bond",-1);},then:[{n:"ploy",f:"happy",t:"你们拳馆有某种黄金虎没有的东西……我还不知道该怎么称呼它"},{n:"kati",f:"pout",t:"（一个人看录像，按倒带键比平常更用力）"}]},
   {t:"婉拒，跟卡蒂有约了",fx:G=>{add(G,"kati","bond",5);add(G,"ploy","bond",-1);},then:[{n:"kati",f:"happy",t:"（飞快地走在前面）走吧！录像在等我们！"},{n:"ploy",f:"sad",t:"……那就下次吧"}]},
   {t:"邀卡蒂三个人一起去",fx:G=>{add(G,"kati","bond",2);add(G,"ploy","bond",2);},then:[{n:"nar",t:"整桌安静了足足五分钟，两个人都盯着自己的茶杯"},{n:"ploy",f:"happy",t:"……你的刺拳进步了，卡蒂"},{n:"kati",f:"flustered",t:"……姐姐的后肘也……变得可怕了"}]}]}]},
 {id:"j_rin_fah",from:22,to:46,need:G=>inCamp(G,"rin")&&metR(G,"fah"),bg:"fair",look:"casual",steps:[
  {n:"nar",t:"一年一度的庙会，气球射击摊"},
  {n:"fah",f:"angry",t:"你！跟珐比射击，输了就请珐吃饭！",with:"rin"},
  {n:"rin",f:"happy",t:"经理，照计划要去那边的摊位买旧录影带，剩下十二分钟"},
  {choice:[{t:"接受珐的挑战",fx:G=>{add(G,"fah","bond",5);add(G,"rin","bond",-1);},then:[{n:"fah",f:"happy",t:"啊哈哈，你输了！烤肉火锅！走走走！"},{n:"rin",f:"pout",t:"（一个人去买录影带）……我到的前一分钟，店关门了"}]},
   {t:"跟琳去买录影带",fx:G=>{add(G,"rin","bond",5);add(G,"fah","bond",-1);},then:[{n:"rin",f:"happy",t:"找到了！1992年猜师傅的比赛……我找了三年"},{n:"fah",f:"angry",t:"啧！不陪珐玩就算了！"}]},
   {t:"让琳跟珐比射击",fx:G=>{add(G,"rin","bond",2);add(G,"fah","bond",2);},then:[{n:"rin",f:"happy",t:"弹道已计算完毕"},{n:"nar",t:"琳连续射破十个气球，珐看得目瞪口呆"},{n:"fah",f:"surprised",t:"太赖皮了！……也教教珐嘛"}]}]}]}
);

// ---------- closeness milestones as weekly events (not only on dates) — heartfelt beats ----------
const BOND_BEATS={
 kati:{20:[{n:"nar",t:"早上五点，你比预定时间早到拳馆，看到卡蒂正在擦架子上猜师傅的照片"},{n:"kati",f:"happy",l:"train",t:"我早就习惯五点起床了。小时候妈妈一大早就出门工作，所以每天都跟她一起起来……到现在都改不掉"},{n:"kati",f:"flustered",l:"train",t:"……不过最近，不是一个人醒着了，真好"}],
   55:[{n:"nar",t:"下大雨没法训练，卡蒂坐在屋檐下，帮你卷缠手带"},{n:"kati",f:"sad",l:"casual",t:"我一个人练习的那段日子，拳馆好安静。我以为这里再也不会有笑声了"},{n:"kati",f:"happy",l:"casual",t:"谢谢你没让拳馆一直安静下去……也没让我一直安静"},
     {choice:[{t:"我也不想看到你安安静静的",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"……那我每天要说更多话哦，不准抱怨！"}]},{t:"这间拳馆有笑声，是因为有你",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",l:"casual",t:"……你这样说，我会哭的"}]}]}]},
 mali:{20:[{n:"nar",t:"茉莉跟猜也的妈妈视频通话，突然把镜头转向你"},{n:"mali",f:"happy",l:"casual",t:"妈妈～，这就是我说的经理！买椰香饼给茉莉的人！"},{n:"nar",t:"茉莉的妈妈隔着屏幕合十：“女儿就拜托你了。这孩子很会笑，可是其实很怕寂寞”"},{n:"mali",f:"flustered",l:"casual",t:"妈妈！！那个不用说啦！"}],
   55:[{n:"nar",t:"半夜，你发现茉莉抱着膝盖坐在拳台边"},{n:"mali",f:"sad",l:"casual",t:"爸爸说，女孩子打泰拳没有前途……然后，他一次也没看到茉莉赢，就走了"},{n:"mali",f:"sad",l:"casual",t:"所以茉莉才一直笑。总觉得只要不笑了，就等于爸爸说对了"},
     {choice:[{t:"决赛那天，我会在最前排给你爸爸留一个座位",fx:G=>{add(G,"mali","bond",3);add(G,"mali","morale",8);},then:[{n:"mali",f:"flustered",l:"casual",t:"……那茉莉会踢给坐在那里的爸爸看，告诉他，前途就在这里"}]},{t:"不用一直笑，在这里可以哭的",fx:G=>add(G,"mali","trust",5),then:[{n:"nar",t:"茉莉第一次在别人面前哭，一边哭，一边笑"},{n:"mali",f:"happy",l:"casual",t:"微笑先请假一下下……明天会再笑的哦～"}]}]}]},
 rin:{20:[{n:"nar",t:"半夜一点，琳在做试算表，笔电屏幕把她的脸映成蓝色"},{n:"rin",f:"happy",l:"casual",t:"别担心，我一向睡得少，数据可不等人"},{n:"rin",f:"flustered",l:"casual",t:"……不过，你要坐在那里陪我也可以。不是拜托，只是说可以"}],
   55:[{n:"nar",t:"琳递来一本旧笔记本，里面是她从八岁起用孩子的字迹记下的泰拳统计"},{n:"rin",f:"sad",l:"casual",t:"小时候没有人选我进队伍，所以我就坐着记录，那支队伍为什么会赢"},{n:"rin",f:"flustered",l:"casual",t:"现在我在队伍里了……不是为了数字，而是看着我这个人选我的，你是第一个"},
     {choice:[{t:"你的数字，也是你的一部分",fx:G=>add(G,"rin","trust",5),then:[{n:"rin",f:"happy",l:"casual",t:"……这句话，我要写在新笔记本的第一页"}]},{t:"这支队伍里，不会少了你",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"我现在哭出来的几率……非常高，请别看我"}]}]}]},
 ploy:{20:[{n:"nar",t:"在黄金虎训练场边，珀洛伊没看你的脸，递来一瓶水"},{n:"ploy",f:"happy",l:"casual",t:"大家来找我都是为了签名，你却是来看我怎么训练……真怪"}],
   55:[{n:"nar",t:"夜深了，珀洛伊一个人坐在空荡荡的体育馆观众席上"},{n:"ploy",f:"sad",l:"casual",t:"从十三岁起，大家都叫我天才，却没有一个人问过我练了多少"},{n:"ploy",f:"sad",l:"casual",t:"输了就说我天分用完了，赢了就说是因为天分……我从来没能当一个只是努力的人"},
     {choice:[{t:"在我眼里，你一直都是个努力的人",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",l:"casual",t:"……这句话，我等了十年"}]},{t:"卡蒂也是这样看你的，她非常尊敬你",fx:G=>add(G,"ploy","trust",5),then:[{n:"ploy",f:"happy",l:"casual",t:"卡蒂她……那今年的决赛，我得打得配得上这份尊敬"}]}]}]},
 fah:{20:[{n:"nar",t:"珐提着一袋香肠出现在诗里猜拳馆门口"},{n:"fah",f:"flustered",l:"casual",t:"奶奶叫我拿来分的，才不是来看你！……要一起吃吗？"}],
   55:[{n:"nar",t:"珐让你坐在摩托车后座，载你去郊外的奶奶家。小木屋的墙上，贴满珐小时候戴着拳套的照片"},{n:"fah",f:"sad",l:"casual",t:"珐是奶奶一个人带大的，她卖香肠供珐学泰拳……珐对谁都逞强，就是从来没赢过奶奶"},{n:"fah",f:"flustered",l:"casual",t:"这里是珐的秘密基地。敢说出去，珐就踢你！……路要记好哦"},
     {choice:[{t:"奶奶一定非常以你为荣",fx:G=>add(G,"fah","trust",5),then:[{n:"fah",f:"flustered",l:"casual",t:"……别在奶奶面前说那种话啦，奶奶会哭，珐也会跟着哭的"}]},{t:"可以给我们拳馆的人带点奶奶的香肠当伴手礼吗",fx:G=>{add(G,"fah","bond",3);G.cash+=0;},then:[{n:"nar",t:"珐的奶奶笑到流眼泪，塞给你三大袋香肠"},{n:"fah",f:"happy",l:"casual",t:"奶奶喜欢上你了，这下糟了，啊哈哈"}]}]}]}};
for(const id of Object.keys(BOND_BEATS))for(const th of [20,55]){
  EVENTS.push({id:`bb_${id}_${th}`,look:"casual",bg:th===55?"night":id==="ploy"||id==="fah"?"camp":"gym",
    when:G=>G.F[id]&&G.F[id].met&&(G.F[id].bond||0)>=th&&(id==="ploy"||id==="fah"||G.F[id].camp==="player")&&!isAway(G,id)&&absWeek(G)-(G.lastBeat||0)>=2,
    steps:[{fx:G=>{G.lastBeat=absWeek(G);}},...BOND_BEATS[id][th]]});}

// ---------- v1.88: heart-level scenes (no gameplay effect — story only) ----------
const hAt=(G,id)=>G.F[id]?heartLv(G.F[id]).lv:0;
const HEART_SCENES={
 kati:{
 12:{bg:"camp",steps:[{n:"nar",t:"晚上十点，卡蒂房间的灯还亮着，听得到她一个人小声说话的声音"},{n:"kati",f:"flustered",l:"casual",t:"经理！……你听到了？我没有疯啦，我是在跟拳套说话"},{n:"nar",t:"她给你看一副褪色的红色小拳套，皮都裂了，绳子也换过好几次"},{n:"kati",f:"happy",l:"casual",t:"这是我十二岁的时候，爷爷买给我的第一副拳套。爷爷在店里杀价杀了三十分钟，才便宜二十铢"},{n:"kati",f:"sad",l:"casual",t:"我每晚都跟它说话，说今天练了什么、被丹师傅骂了什么……好像有人在听我说一样"},{n:"kati",f:"flustered",l:"casual",t:"最近……说的几乎都是经理的事。它搞不好已经听腻你的名字了"},{choice:[{t:"那帮我告诉拳套，我会好好守护你",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"flustered",l:"casual",t:"……你自己跟它说。来，给你"},{n:"nar",t:"你对着旧拳套说了话。卡蒂把脸别开，可是看得很清楚，她的耳朵红通通的"}]},{t:"今晚要说什么？我也可以听吗？",fx:G=>add(G,"kati","trust",3),then:[{n:"kati",f:"happy",l:"casual",t:"说今天的事啊。经理买椰子水给大家，却忘了买自己的那份……拳套笑得好大声"}]},{t:"从这副拳套开始，你真的长得很好了",fx:G=>add(G,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"……我还没变成自己想要的那么强"},{n:"kati",f:"happy",l:"casual",t:"不过我还在练，每一天都练。而且现在，不是一个人在练了"}]}]}]},
 15:{bg:"market",steps:[{n:"nar",t:"卡蒂带你来到早市后面、布店旁边的小巷，在一根电线杆前停了下来"},{n:"kati",f:"happy",l:"casual",t:"就是这里。八岁的时候，我跟三个男生打架，因为他们抢走我朋友的鞋子"},{n:"kati",f:"pout",l:"casual",t:"我赢了哦！……不过黑眼圈挂了两个星期，还被老师叫去问话"},{n:"nar",t:"她指着对面的古早味咖啡店"},{n:"kati",f:"happy",l:"casual",t:"爷爷就坐在那里看着。打完以后他走过来说：“拳打得不错，可是别用错地方”，然后买了油条给我"},{n:"kati",f:"sad",l:"casual",t:"小时候我以为“用对地方”就是在拳台上，只要全部打赢，大家就会以我为荣"},{n:"kati",f:"flustered",l:"casual",t:"可是输了好多次，经理和大家还是都在……我就开始想，也许是别的意思"},{n:"kati",f:"happy",l:"casual",t:"经理觉得呢？我的拳头，现在用对地方了吗"},{choice:[{t:"用对了，不只是赢的时候，还有你用它保护别人的时候",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"happy",l:"casual",t:"对。我想爷爷也一定会这么回答。或者说得更短，然后买油条给我"}]},{t:"答案你早就知道了吧，自己回答看看",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",l:"casual",t:"……我知道。只是想听它被说出口，一次就好"},{n:"kati",f:"happy",l:"casual",t:"那我自己回答：用对了。现在的我，不是为了证明自己有价值，而是为了拳馆在打"}]},{t:"还没，你还有很多要学的",fx:G=>add(G,"kati","bond",1),then:[{n:"kati",f:"pout",l:"casual",t:"坏心眼！……不过也对，我会继续学的。但是教我的人，得是经理哦"}]}]},{n:"nar",t:"回去的路上，卡蒂绕到那家店买了两袋油条，一袋给你，另一袋放在拳馆里爷爷的照片前"}]},
 20:{bg:"camp",steps:[{n:"nar",t:"放假的早晨，卡蒂从仓库搬出一个旧木箱，里面是一本厚厚的红色硬皮笔记本"},{n:"kati",f:"happy",l:"casual",t:"这是诗里猜拳馆的门生名册。从四十年前开馆起，在这里练过的人，爷爷全都写下了名字"},{n:"nar",t:"最后一页，爷爷潦草的字迹写着“卡蒂 — 最后的门生”，页面剩下的部分一片空白"},{n:"kati",f:"sad",l:"casual",t:"因为爷爷写了“最后”，我好几年都没有勇气打开它"},{inject:G=>[{n:"kati",f:"happy",l:"casual",t:roster(G).length>1?"可是现在，我已经不是最后一个了。我接着把拳馆大家的名字都写上去了":"来过拳馆的新选手，不管待得多短，全都补上了名字"}]},{n:"kati",f:"flustered",l:"casual",t:"不过有一个名字，我不知道该写在哪一栏……不是门生栏，跟师傅栏也有点不一样"},{n:"kati",f:"happy",l:"casual",t:"所以我做了一个新的栏位"},{n:"nar",t:"她翻开那一页给你看，红笔大大写着新的标题“家人”，下面只有一个名字，就是你的名字"},{choice:[{t:"可以把你的名字也写在旁边吗？",fx:G=>add(G,"kati","bond",3),then:[{inject:G=>romOf(G,"kati")?[{n:"kati",f:"flustered",l:"casual",t:"……可以啊。挤过去一点，栏位很小"}]:[{n:"kati",f:"happy",l:"casual",t:"可以啊！家人至少要有两个人嘛"}]}]},{t:"这间拳馆，也是我的家了",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"happy",l:"casual",t:"嗯……是有人等着我回来的家。爸爸妈妈不在以后，我没想过还能有这种感觉"}]},{t:"爷爷一定很想看到这一页吧",fx:G=>add(G,"kati","bond",2),then:[{n:"kati",f:"sad",l:"casual",t:"……我会在爷爷的照片前放一个晚上，让爷爷先看"}]}]},{inject:G=>romOf(G,"kati")?[{n:"kati",f:"flustered",l:"casual",t:"以后……这一栏的标题，说不定得改呢。现在不用回答！"}]:[{n:"kati",f:"happy",l:"casual",t:"说好了哦，不管拳馆以后变成什么样，这一页的名字都不能擦掉"}]}]},
 25:{bg:"camp",steps:[{n:"nar",t:"星期六早上，诗里猜拳馆的训练场来了七个小女孩，拳套有她们的手两倍大"},{n:"kati",f:"happy",l:"casual",t:"你们好！我是卡蒂老师，欢迎来到“诗里猜少年班”！"},{n:"nar",t:"有个孩子躲在柱子后面，不肯戴拳套，一直盯着地板。卡蒂在她面前蹲了下来"},{n:"kati",f:"happy",l:"casual",t:"害怕吗？没关系哦，老师每场比赛也都会怕，可是还是会走上拳台"},{n:"kati",f:"sad",l:"casual",t:"老师像你这么大的时候，跟欺负我朋友的男生打过架。那时候有一位老爷爷对我说：“拳打得不错，可是别用错地方”"},{n:"kati",f:"happy",l:"casual",t:"今天老师就来教你，那个地方在哪里"},{n:"nar",t:"那孩子怯生生地伸出手，让卡蒂帮她戴上拳套。下课以后，她跑过来紧紧抱住了卡蒂的腰"},{n:"kati",f:"flustered",l:"casual",t:"……经理，你看到了吗？那句话，我好好传下去了"},{choice:[{t:"爷爷现在一定笑得最开心",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"happy",l:"casual",t:"而且，他会给七个人都买油条"}]},{t:"你真的是个好老师",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"flustered",l:"casual",t:"卡蒂老师……还是有点不好意思。不过我会习惯给你看的"}]}]}]},
 30:{bg:"camp",steps:[{n:"nar",t:"诗里猜拳馆一年一度的拜师日，今年训练场站满了选手，拳台一角传来爪哇双簧管的声音"},{n:"nar",t:"卡蒂最后一个行礼。她在爷爷的照片前叩拜三次，然后转向你，又拜了一次"},{n:"kati",f:"happy",l:"casual",t:"今年我拜了两位师傅。第一位师傅，教我泰拳"},{n:"kati",f:"flustered",l:"casual",t:"第二位师傅教会我，输了也有家可回，不赢我也有价值"},{n:"kati",f:"happy",l:"casual",t:"爷爷的最后一个门生，已经不是最后一个了。而且，也不再是一个人了"},{choice:[{t:"你是我最大的骄傲",fx:G=>add(G,"kati","bond",3),then:[{inject:G=>romOf(G,"kati")?[{n:"nar",t:"卡蒂解下自己编的红白发绳，诚心诚意地系在你的手腕上"},{n:"kati",f:"flustered",l:"casual",t:"以前的人把这叫作系手线（祝福的棉绳）……什么都不用说，不过不准解开哦"}]:[{n:"kati",f:"happy",l:"casual",t:"我的第二位师傅，每年都要来看我拜师，说好了！"}]}]},{t:"是爷爷把你送到我身边的，还是把我送到你身边的？",fx:G=>add(G,"kati","trust",4),then:[{n:"kati",f:"happy",l:"casual",t:"两边都是。爷爷可是最聪明的"}]}]},{n:"kati",f:"happy",l:"casual",t:"走吧！大家都在等阿丹姨的咖喱面，今天我请客，全馆都有份！"}]}},
 mali:{
 12:{bg:"camp",steps:[{n:"nar",t:"假日下午，茉莉盘腿坐在宿舍前，膝上堆满了鸡蛋花，编了又拆，拆了又编"},{n:"mali",f:"flustered",l:"casual",t:"啊！经理来得太早了！这个还没做好……又散掉了，第四个了"},{n:"mali",f:"happy",l:"casual",t:"妈妈教过茉莉，给重要的人编的花环，不能放进任何一朵受伤的花。所以茉莉挑花挑得有点久"},{n:"mali",f:"sad",l:"casual",t:"小时候，茉莉早上四点就跟妈妈在市场前编花环。卖不完的就供给和尚，一个都没扔过"},{n:"mali",f:"happy",l:"casual",t:"做好了！头低一点……经理太高了，茉莉够不着"},{choice:[{t:"低下头让她戴上",fx:G=>add(G,"mali","bond",3),then:[{n:"nar",t:"茉莉帮你戴上花环，花了比需要更久的时间，调整正中央那朵花的方向"},{n:"mali",f:"flustered",l:"casual",t:"……香吗？茉莉可是用满满的心意编的哦"}]},{t:"坐下来，让她好戴",fx:G=>add(G,"mali","trust",3),then:[{n:"mali",f:"happy",l:"casual",t:"经理最懂茉莉了！别人都会使坏，踮起脚来躲"}]},{t:"让我也给你编一个",fx:G=>add(G,"mali","bond",2),then:[{n:"nar",t:"你编的花环往左歪，还有两朵受伤的花"},{n:"mali",f:"happy",l:"casual",t:"这个最漂亮！……花受伤没关系，编的人心没有受伤就好"}]}]}]},
 15:{bg:"night",steps:[{n:"nar",t:"深夜，拳馆后面传来茉莉讲电话的声音，跟平常一样开朗"},{n:"mali",f:"happy",l:"casual",t:"没事的，妈妈，弟弟的学费茉莉会想办法。下一场的出场费很不错……嗯，晚安"},{n:"nar",t:"挂了电话，茉莉抱着膝盖盯着地板，笑容完全消失了"},{n:"mali",f:"flustered",l:"casual",t:"……经理，你全都听到了？茉莉没事的，真的"},{n:"mali",f:"sad",l:"casual",t:"只是……有的月份会有点太多。学费、奶奶的医药费、家里漏雨。茉莉想让这些都停在茉莉这里，不想让任何人陪着累"},{choice:[{t:"在这里不用笑，全部说给我听",fx:G=>add(G,"mali","trust",4),then:[{n:"nar",t:"茉莉一件一件慢慢说，一直说到快半夜一点，你只是坐着听"},{n:"mali",f:"happy",l:"casual",t:"轻松好多，好像把沙袋从肩膀上卸下来一样"}]},{t:"你不是一个人，有事就说",fx:G=>add(G,"mali","bond",3),then:[{n:"mali",f:"flustered",l:"casual",t:"……茉莉答应你，太重的话会说的，不会再一个人偷偷扛了"}]},{t:"你妈妈一定很以你为荣",fx:G=>add(G,"mali","bond",2),then:[{n:"mali",f:"sad",l:"casual",t:"妈妈每次都这么说。不过茉莉比起让妈妈骄傲，更想让妈妈不用担心"}]}]},{n:"mali",f:"happy",l:"casual",t:"明天茉莉也会照常笑的，不过这次是真心的笑"}]},
 20:{bg:"camp",steps:[{n:"nar",t:"茉莉把手机递给你看，是妈妈传来的影片，家门前的海上，清晨的小浪一波一波打上岸"},{n:"mali",f:"happy",l:"casual",t:"这就是茉莉家的海。从小每天早上都在这片沙滩上跑步，踢着浪玩，脚就变强了"},{n:"mali",f:"sad",l:"casual",t:"刚来这里的时候，每晚都看这个影片，想家想到睡不着"},{n:"mali",f:"flustered",l:"casual",t:"可是茉莉发现，这个月一次都没打开过……因为这里已经不寂寞了"},{n:"mali",f:"happy",l:"casual",t:"明年泼水节，跟茉莉一起回家吧。想让妈妈见见茉莉每天提到的人"},{choice:[{t:"我去，我想看看让你的踢腿变得这么强的那片海",fx:G=>add(G,"mali","bond",3),then:[{inject:G=>romOf(G,"mali")?[{n:"mali",f:"flustered",l:"casual",t:"……妈妈一定会问，跟茉莉是什么关系。经理要自己回答哦！"}]:[{n:"mali",f:"happy",l:"casual",t:"太好了！早上一起在沙滩上跑步吧，输的请吃米线！"}]}]},{t:"这里也是你的家了",fx:G=>add(G,"mali","trust",4),then:[{n:"mali",f:"happy",l:"casual",t:"嗯……茉莉有两个家，一个有海，另一个有大家"}]}]},{inject:G=>romOf(G,"mali")?[{n:"mali",f:"flustered",l:"casual",t:"请多多关照哦，亲爱的～……茉莉可是对着镜子练习了三天怎么叫的"}]:[{n:"mali",f:"happy",l:"casual",t:"不管什么时候，经理累了就来找茉莉哦。点心和笑容，随时都有"}]}]},
 25:{bg:"camp",steps:[{n:"nar",t:"学校放假，茉莉的大妹提着比自己还大的包包来到拳馆，头发扎成跟姐姐一样的双丸子"},{n:"mali",f:"happy",l:"casual",t:"这是茉莉的妹妹！今天由茉莉来教，谁都不准抢哦！"},{n:"nar",t:"茉莉一整个上午都在教妹妹踢腿，耐心得谁都没见过。妹妹每次踢空，她就笑着让妹妹再来一次"},{n:"mali",f:"sad",l:"casual",t:"……茉莉小时候，没有人这样教茉莉踢腿。茉莉是偷看庙会的泰拳，再去踢香蕉树的"},{n:"mali",f:"happy",l:"casual",t:"今天的茉莉，变成了小时候的茉莉最想要的那种人"},{choice:[{t:"有这样的姐姐，妹妹真幸福",fx:G=>add(G,"mali","bond",3),then:[{n:"mali",f:"flustered",l:"casual",t:"……两个人都很幸福。因为有妹妹，茉莉才想变得更强"}]},{t:"我看到未来的茉莉老师了",fx:G=>add(G,"mali","trust",4),then:[{n:"mali",f:"happy",l:"casual",t:"茉莉老师～。引退以后，茉莉要在妈妈家隔壁开一间海边的小拳馆，经理也要来帮忙哦"}]}]}]},
 30:{bg:"sea",steps:[{n:"nar",t:"泼水节，茉莉妈妈的海边两层木屋完工了。你站在以前只在素描本里看过的房子前面"},{n:"nar",t:"茉莉的妈妈在面海的阳台上编花环，三个弟弟妹妹跑出来，一起朝你泼水"},{n:"mali",f:"happy",l:"casual",t:"欢迎来到茉莉的家！是茉莉一脚一脚踢出来的家"},{n:"nar",t:"茉莉的妈妈走下来，给你戴上鸡蛋花花环，按照习俗，轻轻把水淋在你的手上"},{n:"mali",f:"flustered",l:"casual",t:"妈妈说“谢谢你照顾我女儿”……茉莉告诉妈妈，我们是互相照顾的"},{choice:[{t:"谢谢你们让我成为这个家的一员",fx:G=>add(G,"mali","bond",3),then:[{inject:G=>romOf(G,"mali")?[{n:"mali",f:"flustered",l:"casual",t:"……茉莉隔壁的房间，是留给经理的。还是说……哪天想搬到同一间，妈妈说可以"}]:[{n:"mali",f:"happy",l:"casual",t:"不管茉莉在哪里，这个家永远都有经理的房间"}]}]},{t:"你下一个梦想是什么？",fx:G=>add(G,"mali","trust",4),then:[{n:"mali",f:"happy",l:"casual",t:"是这个家隔壁的小泰拳馆，让村里的小孩子不用再踢香蕉树"}]}]},{n:"mali",f:"happy",l:"casual",t:"走吧！一大锅鱼肠咖喱在等我们，今晚大家坐在阳台上，看着海吃饭"}]}},
 rin:{
 12:{bg:"cafe",steps:[{n:"nar",t:"半夜一点，琳房间的灯还亮着，从半开的门看得到她正用三个屏幕剪辑影片"},{n:"rin",f:"flustered",l:"casual",t:"经理……我不是在加班，这是“结构化的休闲活动”"},{n:"rin",f:"happy",l:"casual",t:"这是我的比赛分析频道，订阅者313人。这支影片做了三个星期"},{n:"nar",t:"屏幕上是一张长长的表，栏目标题写着“经理的决策 · 本季”"},{n:"rin",f:"flustered",l:"casual",t:"……这个不会上传到频道。我只是想弄懂你是怎么想的，因为你的决策不符合任何公式"},{choice:[{t:"那弄懂了吗？",fx:G=>add(G,"rin","trust",3),then:[{n:"rin",f:"happy",l:"casual",t:"还没有。不过我知道了，你总是先选对人好的，再选对统计好的……这大概是整个文件里我最喜欢的数据"}]},{t:"去睡吧，表格会等你的",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"……数据可以等。这句话，我要写在笔记本第一页"},{n:"nar",t:"琳按下保存，关掉屏幕，几个月来第一次在半夜两点前睡着"}]},{t:"频道上的影片，可以给我看看吗？",fx:G=>add(G,"rin","bond",2),then:[{n:"nar",t:"琳播放了影片。影片里她的声音比平常快了一倍，充满热情"},{n:"rin",f:"flustered",l:"casual",t:"……看的时候，请不要看我的脸，拜托了"}]}]}]},
 15:{bg:"night",steps:[{n:"nar",t:"琳递来一个U盘，手冰得像冰块"},{n:"rin",f:"sad",l:"casual",t:"这是我的第一场比赛，十九岁的时候。爸爸妈妈坐在最前排，我第2回合就被KO了"},{n:"rin",f:"sad",l:"casual",t:"我从来没看到最后，每次到7分12秒就会按停"},{n:"rin",f:"flustered",l:"casual",t:"今天我想看到最后，可是不想一个人看……"},{choice:[{t:"一起看吧，想停的时候随时说",fx:G=>add(G,"rin","trust",4),then:[{n:"nar",t:"7分12秒过去了，一拳结结实实打中下巴，画面里的琳倒了下去。你身边的琳没有闭上眼睛"},{n:"rin",f:"sad",l:"casual",t:"……你看。中拳的半秒前，我看的是观众席。我怕的不是对手，是让妈妈失望"},{n:"rin",f:"happy",l:"casual",t:"那天的战术没有错，只是我没有真正站在拳台上……五年来，我一直想靠计算让这种事不再发生，可是答案根本不在公式里"}]},{t:"今天不看也没关系",fx:G=>add(G,"rin","bond",2),then:[{n:"rin",f:"sad",l:"casual",t:"……我得看。如果不是有你在身边的这一天，我一辈子都不会有勇气"},{n:"nar",t:"琳按下播放键，直到影片结束都抓着你的袖子"}]}]},{n:"rin",f:"flustered",l:"casual",t:"谢谢你。这个文件我会删掉，不是因为害怕，是因为已经不需要了"}]},
 20:{bg:"cafe",steps:[{n:"nar",t:"琳说想在安静的咖啡馆谈谈。她打开笔电，一本正经地把屏幕转向你"},{n:"rin",f:"happy",l:"casual",t:"这是诗里猜拳馆的成功模型，变数214个，从来到拳馆的第一天开始做的"},{n:"nar",t:"每一栏都有数值，只有最后一栏例外，那一栏写着“经理”，数值：#无法计算"},{n:"rin",f:"flustered",l:"casual",t:"以前的我，看到这种格子会睡不着，非得把它修好不可"},{n:"rin",f:"happy",l:"casual",t:"可是这一格，我是故意留着的。有些东西无法计算，而且，我也不想计算"},{choice:[{t:"可以在隔壁那一格写上你的名字吗？",fx:G=>add(G,"rin","bond",3),then:[{inject:G=>romOf(G,"rin")?[{n:"rin",f:"flustered",l:"casual",t:"……我会用公式把这两格连起来，一格变了，另一格也会跟着变，一直到永远"}]:[{n:"rin",f:"happy",l:"casual",t:"可以。两格我都填同样的值：#无法计算"}]}]},{t:"你也是个无法计算的人",fx:G=>add(G,"rin","trust",4),then:[{n:"rin",f:"flustered",l:"casual",t:"……第一次有人这样说我，大家都说我是全世界最好预测的人"}]}]},{inject:G=>romOf(G,"rin")?[{n:"rin",f:"happy",l:"casual",t:"文件名我改了，从“成功模型”改成“我们”"}]:[{n:"rin",f:"happy",l:"casual",t:"这一格我不会删，不管文件更新几次"}]}]},
 25:{bg:"hall",steps:[{n:"nar",t:"大学讲堂，三百位听众。琳站在台上，背后是48张投影片，拿着遥控器的手微微发抖"},{n:"rin",f:"flustered",l:"casual",t:"……大家好。今天……那个……我要说的是……"},{n:"nar",t:"琳看向最前排正中央，你竖起了大拇指，她深深吸了一口气"},{n:"rin",f:"happy",l:"casual",t:"今天我要谈的，是能测量的泰拳，和无法测量的泰拳"},{n:"nar",t:"琳讲了四十分钟，一次也没有卡住。最后一张投影片，是五个女选手在旧拳馆前勾肩搭背的照片"},{n:"rin",f:"happy",l:"casual",t:"我找到的最重要的变数，是在数据还不相信你的时候，有人相信你。谢谢大家"},{n:"nar",t:"全场起立鼓掌，最前排正中央，比谁都早开始拍手"},{choice:[{t:"你做到了呢，在大舞台上",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",l:"casual",t:"……我一直害怕的大舞台，今天一点都不可怕，因为我知道该看哪里"}]},{t:"最后一张投影片，是我们拳馆吧",fx:G=>add(G,"rin","trust",4),then:[{n:"rin",f:"happy",l:"casual",t:"是的，那是我拥有的最棒的数据"}]}]}]},
 30:{bg:"local",steps:[{n:"nar",t:"琳人生中最重要的比赛，全场爆满，爸爸妈妈坐在最前排，这是被KO那天以来的第一次"},{n:"nar",t:"上拳台前，琳照例把眼镜交给你，不过这次，她没有复诵战术"},{n:"rin",f:"happy",l:"casual",t:"今天没有战术。我要用身体记得的一切去打，而且不看观众席，只看这个角落"},{n:"nar",t:"第5回合，琳闪过了谁都以为闪不掉的一拳，在从没练过的时机回以反击，全场都站了起来"},{n:"nar",t:"终场钟声响起，琳没看计分板就跑回角落，然后望向最前排，妈妈在哭，这次是含着泪笑了"},{n:"rin",f:"flustered",l:"casual",t:"……我不知道是赢还是输，我也没看分数"},{choice:[{t:"戴上眼镜，去你爸妈那里吧",fx:G=>add(G,"rin","bond",3),then:[{inject:G=>romOf(G,"rin")?[{n:"rin",f:"flustered",l:"casual",t:"……请跟我一起去。我要介绍你是“我无法计算的人”，妈妈已经懂那是什么意思了"}]:[{n:"rin",f:"happy",l:"casual",t:"……请跟我一起去。我想让妈妈认识，那个让我再次站上拳台的人"}]}]},{t:"不管计分板怎么说，都是你赢了",fx:G=>add(G,"rin","trust",4),then:[{n:"rin",f:"happy",l:"casual",t:"……这个数据，我不验证就相信"}]}]}]}},
 ploy:{
 12:{bg:"temple",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"早上五点半，寺院里还黑着。珀洛伊坐在石凳上缝缠手带，手比比赛时还稳"},{n:"ploy",f:"happy",l:"casual",t:"很准时嘛……快缝好了，先坐"},{n:"nar",t:"那条缠手带是深灰色的，边缘用紫线绣着小小的名字，是你的名字"},{n:"ploy",f:"flustered",l:"casual",t:"我给后辈们缝过三百副，这是第三百零一副。虽然我知道你不上场"},{n:"ploy",f:"happy",l:"casual",t:"不过站在拳台边的人，得会给选手缠手带。你每次都缠得太松，我都看到了"},{choice:[{t:"教我正确的缠法",fx:G=>add(G,"ploy","trust",3),then:[{n:"nar",t:"珀洛伊拉过你的手，一圈一圈慢慢缠，一步一步说明，远处传来龙达扫地的声音"},{n:"ploy",f:"flustered",l:"casual",t:"……你的手比我想的暖。别在意，好好看"}]},{t:"我会好好收藏的",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"happy",l:"casual",t:"别收着，要用。不用的缠手带只是一块布"}]},{t:"为什么用紫色绣我的名字",fx:G=>add(G,"ploy","bond",2),then:[{n:"ploy",f:"flustered",l:"casual",t:"……我的颜色。这样就知道是谁缝的。别再问了"}]}]}]},
 15:{bg:"night",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"深夜，珀洛伊把你叫到河边，手里拿着一个泛黄的旧信封，不知打开过多少次，边缘都磨毛了"},{n:"ploy",f:"sad",l:"casual",t:"十五岁的时候，猜师傅寄了这封信到呵叻，问我要不要来诗里猜拳馆"},{n:"nar",t:"颤抖潦草的字迹写着：“我们拳馆没有钱，也没有名气。不过这里有人不会让受伤的你上场，也有人在你输的时候站在你身边”"},{n:"ploy",f:"sad",l:"casual",t:"我没有来。黄金虎给了我奖学金，我们家需要钱。我选了对的路，可是这封信，我留了十一年"},{n:"ploy",f:"flustered",l:"casual",t:"那时候我不相信，真的有爷爷写的那种拳馆……直到我看见你站在输了的卡蒂身边"},{choice:[{t:"爷爷知道你还留着，一定很高兴",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"sad",l:"casual",t:"……这封信我没能回。爷爷先走了"}]},{t:"不管在哪间拳馆，信里的那句话对你来说都是真的",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"flustered",l:"casual",t:"……我不知道该怎么回答。所以信还是照旧折好收起来，不过这次，不难过了"}]}]},{inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"晚了十一年，我终于走到了爷爷写的那间拳馆"}]:[{n:"ploy",f:"happy",l:"casual",t:"也许有一天……我会回这封信，不是用纸，是用我自己"}]}]},
 20:{bg:"river",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"珀洛伊在河边坐到你身边，手里没有信，她伸出了空着的那只手"},{n:"ploy",f:"happy",l:"casual",t:"我终于明白了。我一直怕输，不是因为痛，是怕输了以后身边一个人都没有"},{n:"ploy",f:"flustered",l:"casual",t:"可是现在我知道，有人会在。不管输赢，那个人都会站在这里"},{n:"ploy",f:"happy",l:"casual",t:"我不再只是“天才”了，我是能选择自己的路的珀洛伊"},{choice:[{t:"握住她的手",fx:G=>add(G,"ploy","bond",3),then:[{inject:G=>romOf(G,"ploy")?[{n:"ploy",f:"flustered",l:"casual",t:"……你的手，跟教你缠手带那天一样暖。我不会放开的，就算跟训练无关"}]:[{n:"ploy",f:"happy",l:"casual",t:"……谢谢。我平常可不会自己伸出手的"}]}]},{t:"我一直都在这里，不管输赢",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"happy",l:"casual",t:"我记住了。总觉得，这是第一次能不怕输地走上拳台"}]}]},{inject:G=>romOf(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"这次新年，我生日那天陪我，别的什么都不要"}]:[{n:"ploy",f:"happy",l:"casual",t:"谢谢你，让爷爷信里的话变成了真的"}]}]},
 25:{bg:"farm",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"呵叻的新年，珀洛伊家的木屋在稻田尽头，爸爸穿着旧运动服，分秒不差地等在门口"},{n:"ploy",f:"flustered",l:"casual",t:"爸，这就是我说的那个人"},{n:"nar",t:"珀洛伊的爸爸看了你很久，然后伸出手来握，手劲跟女儿一样大"},{n:"nar",t:"1月1日半夜，珀洛伊带你去她小时候跑步的花田，镇上的新年烟火在远处闪耀"},{n:"ploy",f:"happy",l:"casual",t:"小时候我以为烟火是为我放的，长大才知道不是。今年，我想再像小孩一样相信一次"},{choice:[{t:"生日快乐，珀洛伊。今年的烟火，真的是为你放的",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"flustered",l:"casual",t:"……刚好是午夜前一秒。你抓时间比我还准"}]},{t:"谢谢你带我来你家",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"happy",l:"casual",t:"爸说“这个人守时，合格”。那是他最高的夸奖"}]}]}]},
 30:{bg:"temple",need:G=>!!G.F.ploy.met,steps:[{n:"nar",t:"泰拳教练资格考试那天，珀洛伊在考官面前指导后辈，不吼也不命令，每个人却都听得入神"},{n:"nar",t:"有个后辈踢空跌倒了，珀洛伊没有骂她，只是坐到旁边，把松掉的缠手带重新缠好"},{n:"ploy",f:"happy",l:"casual",t:"跌倒没关系，再站起来，我在这里等你"},{n:"nar",t:"不用等结果，考官当场就宣布合格。珀洛伊静静站着，然后转头看向你"},{n:"ploy",f:"flustered",l:"casual",t:"刚才那句话，是从猜师傅的信里来的，也是从你那里来的"},{n:"ploy",f:"happy",l:"casual",t:"现在的我选好了自己的路，要当一个不让任何人独自倒下的教练"},{choice:[{t:"恭喜你，珀洛伊老师",fx:G=>add(G,"ploy","bond",3),then:[{inject:G=>romOf(G,"ploy")?[{n:"ploy",f:"flustered",l:"casual",t:"……珀洛伊老师有个请求，不是以老师的身份。每天早上五点，我想一直待在你身边，每天都准时"}]:[{n:"ploy",f:"happy",l:"casual",t:"珀洛伊老师……比“天才”好听多了。你可以多叫几次"}]}]},{t:"猜师傅有这样的徒弟，一定很高兴",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"sad",l:"casual",t:"……我从来不是爷爷的徒弟。不过只有今天，让我算作他的徒弟之一吧"}]}]},{inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"happy",l:"casual",t:"走吧，回拳馆去。明天起，我来教诗里猜的后辈们"}]:[{n:"ploy",f:"happy",l:"casual",t:"我会回黄金虎教后辈，用爷爷信里写的方式，不是我被教的那种方式"}]}]}},
 fah:{
 12:{bg:"night",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"晚上十点，暴风雨来了，闪电照亮整个镇。你的手机响了，是珐"},{n:"fah",f:"flustered",l:"casual",t:"没事！！珐只是……想问你吃饭了没"},{n:"nar",t:"雷声轰隆响起，电话那头沉默了三秒，传来颤抖的呼吸声"},{n:"fah",f:"sad",l:"casual",t:"……OK，珐承认，珐怕打雷。名字明明是“天空”的意思，却怕打雷，很好笑吧，你笑啊"},{n:"fah",f:"sad",l:"casual",t:"小时候，爸妈离开的那天晚上也下这么大的雨，打了一整夜的雷，奶奶抱着珐抱到天亮。从那以后，珐就超讨厌这个声音"},{choice:[{t:"我不会笑你，电话就开着，直到暴风雨停",fx:G=>add(G,"fah","trust",4),then:[{n:"nar",t:"你跟珐东拉西扯聊了好久，聊香肠、聊虎纹、聊奶奶的摩托车。半夜一点，雨小了下来"},{n:"fah",f:"flustered",l:"casual",t:"……雨停了，珐已经不怕了……谢啦，不准跟别人说哦"}]},{t:"把音乐开大声，盖过雷声吧，我陪你",fx:G=>add(G,"fah","bond",3),then:[{n:"fah",f:"happy",l:"casual",t:"这什么歌啊！！是爸妈那一辈的乡村歌嘛！啊哈哈哈，害珐都忘了害怕"}]},{t:"一点都不好笑，谁都有害怕的东西",fx:G=>add(G,"fah","bond",2),then:[{n:"fah",f:"flustered",l:"casual",t:"……你跟奶奶说一样的话。奶奶说，害怕没关系，可是不要一个人害怕"}]}]}]},
 15:{bg:"market",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"珐把你拉进市场小巷里的小刺青店，把画着虎纹的素描本甩在桌上"},{n:"fah",f:"happy",l:"casual",t:"今天珐要在老虎上加新图案！不准反对！奶奶已经答应了！"},{n:"fah",f:"flustered",l:"casual",t:"这是十五岁时跟奶奶一起去刺的老虎。今天要把你选的东西，藏进它的毛里"},{n:"nar",t:"草图里，老虎前掌下的毛中藏着一间小木屋和一间小泰拳馆，小到不把脸凑近就看不见"},{n:"fah",f:"sad",l:"casual",t:"奶奶的家，还有……珐想守护的地方。这只老虎，以后要看守两个地方了"},{choice:[{t:"刺的时候，我会一直坐在你旁边",fx:G=>add(G,"fah","bond",3),then:[{n:"nar",t:"珐咬紧牙关一声不吭，可是握着你的那只手，用力到指节发白"},{n:"fah",f:"flustered",l:"casual",t:"……珐不是因为痛才握的，握着是因为……算了啦！！"}]},{t:"你的老虎，一定两个地方都守得住",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"happy",l:"casual",t:"对啊，因为这只老虎，不是自己一只在看守了"}]}]},{inject:G=>inCamp(G,"fah")?[{n:"fah",f:"happy",l:"casual",t:"刺好了！诗里猜拳馆会一直在珐的手臂上，你要负责哦！"}]:[{n:"fah",f:"happy",l:"casual",t:"刺好了！别问图里的拳馆是哪间拳馆啦！……你早就知道了吧"}]}]},
 20:{bg:"river",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"早上五点半，珐骑奶奶的旧摩托车载着你沿屏河跑，来到一处荒废的码头，那里有一栋快要腐朽的木屋"},{n:"fah",f:"sad",l:"casual",t:"这是珐以前的家，妈妈离开之前的。七岁的时候，珐跟爸爸离开了这里。从来没带别人来过"},{n:"fah",f:"sad",l:"casual",t:"珐一直都知道，珐对大家嘴巴坏，是因为害怕。只要不让任何人靠近，就没有人会离开"},{n:"fah",f:"flustered",l:"casual",t:"可是你靠得太近，近到珐赶都赶不走……所以才带你来。珐想把害怕，跟你一起留在这里"},{choice:[{t:"我哪里都不去，害怕就留在这里吧",fx:G=>add(G,"fah","bond",3),then:[{n:"nar",t:"珐捡起石头，用力丢进河里，水花溅得老高，她笑了"},{inject:G=>romOf(G,"fah")?[{n:"fah",f:"flustered",l:"casual",t:"……亲爱的……打字打不出来，可是说得出口了。亲爱的！这样满意了吧！！"}]:[{n:"fah",f:"happy",l:"casual",t:"留在这里了！以后珐嘴巴坏是因为好玩，不是因为害怕！"}]}]},{t:"谢谢你带我来",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"flustered",l:"casual",t:"……不用道谢！该道谢的是珐……谢啦，谢谢你在"}]}]},{n:"fah",f:"happy",l:"casual",t:"回去吧，奶奶煮了粥在等我们，说今天得庆祝。奶奶怎么会知道啊"}]},
 25:{bg:"mountain",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"早上五点，考艾。珐照以前说过的，带奶奶来看云海。奶奶裹着厚毯子坐在轮椅上，孙女一步都没离开，站在她身边"},{n:"fah",f:"pout",l:"casual",t:"奶奶不冷吗？肚子饿不饿？要不要上厕所？……奶奶，你倒是说句话嘛！"},{n:"nar",t:"奶奶笑着牵起珐的手。第一道光照进云海时，奶奶沉默了，眼泪慢慢滑落"},{n:"nar",t:"奶奶小声说：“我还以为再也看不到了。云海也是，孙女这样的笑容也是”"},{n:"fah",f:"flustered",l:"casual",t:"……奶奶！！别在这个人面前说那种话！！珐没有哭，是雾跑进眼睛了！"},{choice:[{t:"我帮你们两个拍照",fx:G=>add(G,"fah","bond",3),then:[{n:"nar",t:"照片里，奶奶笑容满面，珐脸红眼睛也红，却笑得比奶奶还灿烂"},{n:"fah",f:"happy",l:"casual",t:"珐要把这张照片，画成第五十三只老虎"}]},{t:"谢谢你带奶奶来，你做到了",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"happy",l:"casual",t:"是两个人做到的！你开车，珐推奶奶，团队合作！"}]}]}]},
 30:{bg:"river",need:G=>!!G.F.fah.met,steps:[{n:"nar",t:"10月31日，珐的生日。珐跟往年一样扮成银发魔女，不过今年，奶奶家里挤满了人"},{n:"nar",t:"巷子里的孩子来讨糖果，市场的摊贩带来香肠，刺青店的客人带来蛋糕，没有人去别的万圣节派对"},{n:"fah",f:"flustered",l:"casual",t:"……为什么大家都来这里。以前珐的生日，从来没有人来"},{n:"nar",t:"奶奶悄悄说：“从上星期开始，有人在巷子里一家一家地去邀请”，然后看向了你"},{n:"fah",f:"sad",l:"casual",t:"……你干吗做这种事。不是说了不要礼物吗，只要你待到蜡烛熄掉就好了"},{choice:[{t:"我会待到蜡烛熄掉，之后也会在",fx:G=>add(G,"fah","bond",3),then:[{inject:G=>romOf(G,"fah")?[{n:"nar",t:"珐吹熄最后一根蜡烛，拉着你的袖子，把你带到屋后的码头"},{n:"fah",f:"flustered",l:"casual",t:"……亲爱的。珐说得出口了，每天都说得出来。以后珐不会再怕你不见了，因为你答应过。不准反悔，一辈子！"}]:[{n:"fah",f:"happy",l:"casual",t:"你这个人真是的！！OK！人生最棒的生日！这样满意了吧！！……谢啦"}]}]},{t:"你的生日，从一开始就该有这么多人来",fx:G=>add(G,"fah","trust",4),then:[{n:"fah",f:"happy",l:"casual",t:"以前没有，不过以后会有，这样就够了"}]}]},{n:"fah",f:"happy",l:"casual",t:"走！……不对，走吧！把整袋糖果都分给孩子们，今年的银发魔女是全世界最善良的！"}]}}};
for(const id in HEART_SCENES)for(const lv in HEART_SCENES[id]){const S=HEART_SCENES[id][lv];
  EVENTS.push({id:`hs_${id}_${lv}`,look:"casual",bg:S.bg,
    when:G=>{const f=G.F[id];return !!(f&&f.met&&hAt(G,id)>=+lv&&(S.need?S.need(G):f.camp==="player")&&!isAway(G,id)&&!(+lv>=30&&topLock(G,id))&&absWeek(G)-(G.lastBeat||0)>=2);},/* v1.89.11: on the harem route the top scene gives way to the group ones */
    steps:[{fx:G=>{G.lastBeat=absWeek(G);}},...S.steps]});}

// ---------- sportsmanship ----------
EVENTS.push(
 {id:"sp_ploy_return",look:"casual",bg:"gym",when:G=>G.flags&&G.flags.vs_ploy&&G.week<48&&metR(G,"ploy")&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"比赛两天后，珀洛伊拿着一个旧蒙空来到诗里猜拳馆"},
  {n:"ploy",f:"happy",t:"那天晚上，你的蒙空掉在拳台角落，我帮你收着了。这种东西不能弄丢",with:"kati"},
  {n:"kati",f:"surprised",t:"我的蒙空……我以为不见了。谢谢你，珀洛伊姐"},
  {n:"ploy",f:"happy",t:"在拳台上我不会手下留情。不过下了拳台，我们都是拳手"},
  {n:"coach",t:"（嘟囔）也不知道是谁的徒弟，这么有礼貌……除了挖角那件事"}]},
 {id:"sp_kati_wai",look:"fight",bg:"local",when:G=>G.week>=12&&inCamp(G,"kati")&&(G.F.kati.rec.w||0)>=3,steps:[
  {n:"nar",t:"上一场比赛，卡蒂的对手倒下后爬不起来，裁判还没读完秒，卡蒂就跑过去扶住她"},
  {n:"npc",who:"地方广播的播报员",t:"赢了却不举手，先去扶对手……各位听众，这就是泰拳！"},
  {n:"kati",f:"flustered",t:"拳台上的对手，我可以打赢。可是不能踩着别人去赢得人心"},
  {choice:[{t:"猜师傅一定非常以你为荣",fx:G=>{add(G,"kati","morale",5);G.rep+=.5;},then:[{n:"kati",f:"happy",t:"但愿如此"}]},{t:"所以大家才喜欢你啊",fx:G=>{add(G,"kati","bond",3);G.rep+=.5;},then:[{n:"kati",f:"flustered",t:"喜……喜欢，你是说粉丝吧！"}]}]}]},
 {id:"sp_fah_respect",look:"casual",bg:"camp",when:G=>G.flags&&G.flags.vs_fah==="W"&&metR(G,"fah"),steps:[
  {n:"nar",t:"比赛隔天早上，珐从五点就在拳馆门口等着"},
  {n:"fah",f:"flustered",t:"才不是来道谢的！珐是来说……昨晚那场，是珐打过最开心的一场"},
  {n:"fah",f:"flustered",t:"珐输了，可是不甘心的感觉一点都没有……莫名其妙吧，珐自己也搞不懂"},
  {n:"coach",t:"我懂，那就叫运动精神"}]},
 {id:"sp_mali_share",look:"train",bg:"gym",when:G=>G.week>=18&&inCamp(G,"mali"),steps:[
  {n:"nar",t:G=>(G.season||1)===1&&G.week<=20?"区大赛过磅日，小拳馆的选手忘了带缠手带，躲在房间后面哭":"县大赛过磅日，小拳馆的选手忘了带缠手带，躲在房间后面哭"},
  {n:"mali",f:"happy",t:"用茉莉的吧～，茉莉有两副。用茉莉花图案的那副哦，这副比较可爱！"},
  {n:"npc",who:"小拳馆的选手",t:"可是……我们比赛会碰上的哦"},
  {n:"mali",f:"happy",t:"对啊！你没有缠手带的话，茉莉赢了也不开心嘛～"},
  {choice:[{t:"在大家面前夸奖茉莉",fx:G=>{add(G,"mali","morale",6);G.rep+=.4;},then:[{n:"mali",f:"flustered",t:"别夸得那么大声啦！大家都在看了～"}]},{t:"悄悄把拳馆备用的缠手带给她",fx:G=>{add(G,"mali","bond",3);},then:[{n:"mali",f:"happy",t:"经理比茉莉还善良～"}]}]}]}
);

// ---------- heartfelt camp moments ----------
EVENTS.push(
 {id:"hf_coach_letter",look:"casual",bg:"night",when:G=>G.week>=34&&G.rep>=10&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"丹师傅递给你一个旧的黄色信封，封面是猜师傅的字迹：“给孙辈，半年后再给”"},
  {n:"coach",t:"这是猜师傅的吩咐，他说要是你撑不到半年，就把它烧掉……很高兴不用烧"},
  {n:"nar",t:"“给我的孙辈：泰拳馆不是用拳台撑起来的，是用不放开彼此的手的人撑起来的。卡蒂除了这间拳馆，没有别人了。谢谢你没有放开那孩子的手 — 爷爷”"},
  {choice:[{t:"把信裱起来挂在拳馆（全员士气 +6）",fx:G=>cheer(G,6),then:[{n:"coach",t:"……好，让孩子们每天都看得到"}]},{t:"给卡蒂看（卡蒂 信任 +）",fx:G=>{add(G,"kati","trust",6);add(G,"kati","morale",6);},then:[{n:"kati",f:"sad",t:"爷爷的字……（哭）谢谢你没有放开我的手"}]}]}]},
 {id:"hf_team_photo",look:"casual",bg:"gym",when:G=>G.week>=26&&inCamp(G,"kati")&&inCamp(G,"mali")&&inCamp(G,"rin"),steps:[
  {n:"nar",t:"附近的孩子说，想用爸爸的旧底片相机，帮我们全队拍照"},
  {n:"mali",f:"happy",t:"大家再靠近一点～。丹师傅，笑一个！",with:"kati"},
  {n:"rin",f:"happy",t:"我站在画面边缘，这里光线比较好"},
  {n:"kati",f:"happy",t:"不行！琳姐要到中间来，我们队里没有边缘的人！"},
  {n:"nar",t:"咔嚓！照片有点糊，丹师傅还闭着眼睛，可是每个人都在笑"},
  {fx:G=>{cheer(G,5);G.camp.beauty=Math.min(10,(G.camp.beauty||0)+1);}},
  {n:"nar",t:"照片挂在猜师傅的照片旁边，拳馆变漂亮了一点，全员士气 +5"}]}
);

// ---------- silly neighbours (chatter and happenings) ----------
HAPPENINGS.push(
 {id:"h_win",need:G=>inCamp(G,"mali"),bg:"camp",steps:[{n:"npc",who:"旺叔 · 摩的司机",t:"老板！教叔叔踢腿吧，巷口来了新的摩的，客人都被抢走了"},{n:"coach",t:"泰拳不是用来抢客人的啦，叔叔！"},
  {choice:[{t:"改教他拜师舞的动作（名望 +0.2）",fx:G=>{G.rep+=.2;},then:[{n:"npc",who:"旺叔 · 摩的司机",t:"拜一拜，心真的静下来了……明天去跟新来的摩的打个招呼吧"}]},{t:"让茉莉踢沙袋给他看",fx:G=>cheer(G,2),then:[{n:"nar",t:"砰！沙袋晃得铁链哐啷作响，旺叔默默走回自己的摩托车"}]}]}]},
 {id:"h_somtam",bg:"camp",steps:[{n:"npc",who:"阿黛姨 · 青木瓜沙拉店",t:"阿姨给辣度取了新名字哦！微辣叫“茉莉”，中辣叫“琳”，大辣叫“卡蒂”！"},
  {n:"kati",f:"pout",t:"为什么我是大辣啊！"},{n:"npc",who:"阿黛姨 · 青木瓜沙拉店",t:"就是你的拳头啊！吃下去会流眼泪，跟中了你的拳一样！"},{fx:G=>{cheer(G,3);G.rep+=.2;}},{n:"nar",t:"新菜单的青木瓜沙拉卖翻了，阿黛姨整整一个星期免费请全馆吃"}]},
 {id:"h_rooster",need:G=>inCamp(G,"rin"),bg:"camp",steps:[{n:"nar",t:"隔壁家的斗鸡每天早上飞过围墙来啄沙袋"},{n:"rin",f:"happy",t:"比我们选手前手拳的平均速度快0.3秒，我量过了"},
  {choice:[{t:"当拳馆吉祥物，取名叫“小丹”",fx:G=>{cheer(G,3);},then:[{n:"coach",t:"为什么叫丹啊！……算了，脾气跟我年轻时一样火爆"}]},{t:"拜托主人把它关起来",fx:G=>{},then:[{n:"npc",who:"鸡的主人",t:"关不得啊！它在为下个月的大赛做训练呢，跟你们家选手一样"}]}]}]},
 {id:"h_mark_back",need:G=>G.seen&&G.seen.d_tourists,bg:"camp",steps:[{n:"npc",who:"马克（导游）",t:"我又来了！这次还戴了蒙空！我戴着它在普吉岛的购物中心走，大家一直朝我合十呢！"},
  {n:"coach",t:"蒙空是比赛时戴的，不是逛购物中心用的！"},{n:"npc",who:"马克（导游）",t:"下次我带两辆大巴的新团来！"},{fx:G=>{G.rep+=.4;}}]},
 {id:"h_karaoke",bg:"night",need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),steps:[{n:"nar",t:"星期五晚上，拳馆隔壁的卡拉OK店有歌唱比赛，奖品是一袋米"},
  {n:"mali",f:"happy",t:"茉莉会唱乡村歌！让茉莉参加！"},{n:"rin",f:"pout",t:"茉莉的音量超过100分贝，上个月被邻居检举过"},
  {choice:[{t:"让茉莉参加",fx:G=>{cheer(G,3);G.cash+=500;},then:[{n:"nar",t:"茉莉拿了冠军，赢得一袋米，拳馆省下一个月的米钱（+฿500）"}]},{t:"全馆组乐队参加",fx:G=>{cheer(G,5);},then:[{n:"nar",t:"诗里猜乐队得了最后一名，却拿到观众奖。丹师傅整首歌打的鼓都不在拍子上"}]}]}]},
 {id:"h_rich_fan",need:G=>G.rep>=28,bg:"camp",steps:[{n:"npc",who:"通先生 · 龙眼园老板",t:"我是这间拳馆的粉丝！想请卡蒂在我儿子的剃度礼上打表演赛，报酬是五吨龙眼！"},
  {n:"coach",t:"……五吨？"},
  {choice:[{t:"可以改付现金吗（+฿4,000）",fx:G=>{G.cash+=4000;tire(G,5);},then:[{n:"npc",who:"通先生 · 龙眼园老板",t:"可以！不过再送十箱龙眼，不准不收哦！"}]},{t:"收下五吨龙眼（全员士气 +4）",fx:G=>{cheer(G,4);G.rep+=.5;},then:[{n:"nar",t:"十轮大卡车把龙眼倒在拳馆门口，大家吃太多龙眼，半个拳馆都拉肚子，却笑了整整一个星期"}]}]}]},
 {id:"h_ghost",bg:"night",need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),steps:[{n:"nar",t:"半夜，空无一人的训练场传来咚咚打沙袋的声音"},{n:"mali",f:"surprised",t:"鬼、鬼……猜师傅的鬼在练拳！！茉莉再也睡不着了！"},{n:"rin",f:"pout",t:"鬼没有质量，不可能让沙袋动起来"},
  {n:"nar",t:"大家拿着手电筒蹑手蹑脚过去看……原来是一只胖橘猫挂在沙袋上玩"},{n:"coach",t:"什么嘛！原来是阿橘！是谁把它喂得这么胖！"},{n:"mali",f:"flustered",t:"（悄悄把椰香饼的袋子藏到背后）"},{fx:G=>cheer(G,3)}]},
 {id:"h_broke_pawn",need:G=>G.cash<5000,bg:"camp",steps:[{n:"nar",t:"丹师傅消失了半天，带着三千铢回来，手表却不见了"},{n:"coach",t:"旧表了，反正每天都慢十分钟，别担心"},
  {choice:[{t:"先收下，答应一定赎回来（+฿3,000）",fx:G=>{G.cash+=3000;G.flags.watchDebt=true;},then:[{n:"coach",t:"等我们当上冠军再赎，好让我戴着在拳台上拍照"}]},{t:"不收，现在就去赎回来",fx:G=>{roster(G).forEach(f=>add(G,f.id,"trust",3));},then:[{n:"coach",t:"……跟猜师傅一个样，死脑筋"}]}]}]},
 {id:"h_tv_quiz",need:G=>G.rep>=22&&inCamp(G,"rin"),bg:"camp",steps:[{n:"nar",t:"地方电视台的益智节目来邀琳参加常识问答"},{n:"rin",f:"flustered",t:"我全部都答得出来……除了新闻后那部剧的问题"},
  {choice:[{t:"让琳参加（名望 +1 · +฿2,000）",fx:G=>{G.rep+=1;G.cash+=2000;add(G,"rin","bond",3);},then:[{n:"nar",t:"琳大获全胜，主持人问她“为什么不当科学家”，琳回答“泰拳就是科学”"}]},{t:"不参加，比赛快到了",fx:G=>add(G,"rin","trust",2),then:[{n:"rin",f:"happy",t:"……太好了。我有点怕镜头"}]}]}]}
);
CHATTER.push(
 {id:"c3_kati_rin_math",need:G=>inCamp(G,"rin"),bg:"camp",look:"train",steps:[{n:"rin",f:"happy",t:"卡蒂，你的直拳比年初快了百分之十二",with:"kati"},{n:"kati",f:"surprised",t:"百分之十二……算多吗"},{n:"rin",f:"happy",t:"这个数字，足够让不相信你的人闭嘴"},{n:"kati",f:"flustered",t:"……琳姐原来也会说温柔的话呢！"},{fx:G=>{add(G,"kati","morale",3);add(G,"rin","morale",3);}}]},
 {id:"c3_mali_coach",need:G=>inCamp(G,"mali"),bg:"camp",look:"train",steps:[{n:"mali",f:"happy",t:"丹师傅，为什么你一次都不笑啊～"},{n:"coach",t:"我在笑啊"},{n:"mali",f:"surprised",t:"哪里啊"},{n:"coach",t:"心里"},{n:"nar",t:"茉莉笑到从拳台上掉下去，丹师傅其实真的偷偷扬起了嘴角"},{fx:G=>cheer(G,2)}]},
 {id:"c3_trio_dinner",need:G=>inCamp(G,"mali")&&inCamp(G,"rin"),bg:"camp",look:"casual",steps:[{n:"nar",t:"练完后的晚餐，三个人围着烤肉火锅"},{n:"mali",f:"happy",t:"谁烤焦就谁洗碗哦～",with:"rin"},{n:"rin",f:"pout",t:"锅子温度不均匀，不是我的错"},{n:"kati",f:"happy",t:"琳姐，你已经烤焦三片了！"},
  {choice:[{t:"帮琳洗碗",fx:G=>add(G,"rin","bond",3),then:[{n:"rin",f:"flustered",t:"……不用帮我。不过你要帮的话，我不会阻止"}]},{t:"自己来烤给大家吃（全员士气 +3）",fx:G=>cheer(G,3),then:[{n:"mali",f:"happy",t:"经理烤得比丹师傅还好～"}]}]}]}
);

// ---------- v1.22 mid-season turning points ----------
EVENTS.push(
 {id:"tw_injury",look:"train",bg:"gym",when:G=>G.week>=22&&G.week<=27&&inCamp(G,"kati")&&!G.F.kati.injury,steps:[
  {n:"nar",t:"傍晚的对练，卡蒂换步太快，脚踝咔地一扭，倒在地上"},
  {n:"kati",f:"sad",t:"没事！只是……只是稍微扭到。县大赛才刚开始，现在不能停"},
  {n:"coach",t:"肿成这样还硬打，可能会痛一整年。你决定吧"},
  {choice:[{t:"休息两周，不冒险（信任 +）",fx:G=>{G.F.kati.injury=Math.max(G.F.kati.injury,2);add(G,"kati","trust",5);},then:[{n:"kati",f:"pout",t:"两周……知道了。不过我要坐在椅子上练手，不准拦我！"}]},
   {t:"带她去找有名的泰式古法按摩师（−฿3,000 · 休息1周）",fx:G=>{G.cash-=3000;G.F.kati.injury=Math.max(G.F.kati.injury,1);add(G,"kati","bond",3);},then:[{n:"npc",who:"星师傅 · 泰式古法按摩师",t:"只是稍微扭到筋。按三天，敷四天，就能跑了！"},{n:"kati",f:"happy",t:"已经不痛了！经理花了很多钱吧……我会打回本的"}]},
   {t:"让卡蒂自己决定",fx:G=>{G.F.kati.fatigue=Math.min(100,G.F.kati.fatigue+12);G.F.kati.grit=Math.min(.12,(G.F.kati.grit||0)+.015);add(G,"kati","trust",3);},then:[{n:"kati",f:"angry",t:"请帮我把脚踝缠紧，我继续练。这点小事，用不着停下来"},{n:"coach",t:"……跟猜师傅一个样，死脑筋。我会盯着的"},{n:"nar",t:"卡蒂变得容易累很多，决心却又更坚定了一层"}]}]}]},
 {id:"tw_dirty",look:"casual",bg:"camp",when:G=>G.week>=30&&G.week<=36&&G.rep>=10,steps:[
  {n:"nar",t:"星期一早上，知名泰拳新闻专页发文说“诗里猜拳馆使用禁药”，消息来源匿名，不过谁都知道背后是谁"},
  {n:"npc",who:"虎老板 · 黄金虎拳馆",t:"（受访时）我可没说，我只是“提出疑问”。废拳馆这么快就变得能赢，不是很奇怪吗"},
  {n:"kati",f:"angry",t:"我每天早上五点就起来练啊！怎么可以说那种话！"},
  {choice:[{t:"开记者会，全馆接受药检（−฿2,000 · 名望 +1.5）",fx:G=>{G.cash-=2000;G.rep+=1.5;G.flags.payakShamed=true;},then:[{n:"nar",t:"检查结果，全员都没有问题。记者反过来追问虎老板，专页一个晚上就删了文章"}]},
   {t:G=>inCamp(G,"rin")?"让琳收集证据，查出是谁散播谣言":"请丹师傅打听是谁散播的",fx:G=>{if(inCamp(G,"rin")){G.rep+=2;G.flags.payakShamed=true;add(G,"rin","bond",3);}else{G.rep+=.5;}},then:[{inject:G=>inCamp(G,"rin")?[{n:"rin",f:"happy",t:"发文的账号，是从黄金虎的Wi-Fi登录的，我存了十二张截图"},{n:"nar",t:"琳的证据传遍全府，虎老板被逼得出面道歉"}]:[{n:"coach",t:"网吧的小子说，发文的家伙穿着黄金虎的衣服。……不过光凭嘴上说的，拿到哪里都站不住脚"},{n:"nar",t:"不过，消息从丹师傅口中传遍了市场，那一带的人开始斜眼看那辆金色的车"}]}]},
   {t:"不反驳，让拳头说话（全员士气 +6）",fx:G=>cheer(G,6),then:[{n:"coach",t:"很好。需要大声嚷嚷的，都是对自己选手没自信的人"}]}]},
  {n:"nar",t:"那天晚上，有人站在拳馆门口……是珀洛伊"},
  {n:"ploy",f:"sad",t:"这件事我完全不知情，也不赞成。我代表我们拳馆道歉"},
  {n:"ploy",f:"happy",t:"要赢你们，我想在拳台上赢，不是在新闻专页上"},
  {fx:G=>{G.F.ploy.met=true;add(G,"ploy","trust",4);}}]},
 {id:"tw_ploy_night",look:"casual",bg:"night",when:G=>G.week>=43&&G.week<=47&&metR(G,"ploy")&&(G.F.ploy.bond||0)>=10,steps:[
  {n:"nar",t:"决赛前三天的晚上，你的手机震动了，是珀洛伊的讯息：“有空吗？我在寺庙旁边的空地”"},
  {n:"ploy",f:"sad",t:G=>y1KatiIn(G)?"老板叫我一定要KO卡蒂，要是输了，明年就不用待在拳馆了":"老板叫我无论如何都要把腰带带回去，要是输了，明年就不用待在拳馆了"},
  {n:"ploy",f:"sad",t:"我是因为喜欢泰拳才打的……现在，我不知道自己是为了什么在打"},
  {choice:[{t:"为自己打就好，不是为老板",fx:G=>{add(G,"ploy","trust",5);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"happy",t:"为自己……说得也是。决赛那晚，我要打人生中最开心的一场"},{n:"nar",t:"（珀洛伊会带着轻松的心情上拳台，可是，依旧可怕）"}]},
   {t:G=>y1KatiIn(G)?"卡蒂也在等这场比赛，她非常尊敬你":"卡蒂看过你所有的比赛，她真的很尊敬你",fx:G=>{add(G,"ploy","trust",3);add(G,"kati","morale",4);},then:[{n:"ploy",f:"happy",t:"……那我不会手下留情，因为那是最大的敬意"}]},
   {t:"要是那边不需要你，这里永远有你的位置",fx:G=>{add(G,"ploy","bond",5);G.flags.ployInvite=true;},then:[{n:"ploy",f:"flustered",t:"……别在决赛前三天说这种话，我会打不下手的"},{n:"ploy",f:"happy",t:"决赛以后……我再回答你"}]}]}]}
);

// ---------- v1.22 personal ending: the person closest to you gets the last word of the season ----------
const PERSONAL_END={
 kati:[{n:"nar",t:"一年的最后一晚，卡蒂带你爬上拳馆屋顶，清迈城的灯火尽收眼底"},{n:"kati",f:"happy",l:"casual",t:"去年这个时候，我一个人坐在这里，以为拳馆只能关掉了"},{n:"kati",f:"flustered",l:"casual",t:"今年有你在旁边……今年不寂寞了"}],
 mali:[{n:"nar",t:"一年的最后一晚，茉莉拉着你去夜市，在一家小小的椰香饼摊前停了下来"},{n:"mali",f:"happy",l:"casual",t:"总有一天，茉莉也要开这样的店，店名叫“冠军椰香饼”，呵呵"},{n:"mali",f:"flustered",l:"casual",t:"你是第一位客人哦……不，还是当合伙人比较好～"}],
 rin:[{n:"nar",t:"琳递来一个厚厚的文件夹，封面写着“诗里猜拳馆三年计划”"},{n:"rin",f:"happy",l:"casual",t:"我一直计划到第三年，每一页都有你的名字"},{n:"rin",f:"flustered",l:"casual",t:"……不只是因为你是经理。这个变数，我还没找到解释"}],
 ploy:[{n:"nar",t:"决赛后，珀洛伊在停车场等着，缠手带都还没拆"},{n:"ploy",f:"happy",l:"casual",t:"今年我学会了，什么叫享受比赛，多亏了你们拳馆"},{n:"ploy",f:"flustered",l:"casual",t:"明年再见。是当对手……还是当别的什么，就看你了"}],
 fah:[{n:"nar",t:"珐骑着旧摩托车出现：“上车，奶奶煮好饭在等了”"},{n:"fah",f:"flustered",l:"casual",t:"奶奶说，除夕要跟重要的人一起吃饭。所以珐才……那个……是奶奶硬逼的！"},{n:"fah",f:"flustered",l:"casual",t:"……明年也要来吃哦。不是拜托，珐只是说一声"}]};
function personalEnding(G){if(G.harem&&!hmOut(G).length)return [];let id=romFirst(G);if(!id){const c=["kati","mali","rin","ploy","fah"].filter(k=>G.F[k]&&G.F[k].met&&(G.F[k].bond||0)>=40).sort((a,b)=>G.F[b].bond-G.F[a].bond);id=c[0];}
  if(!romFirst(G)){const sw=["kati","mali","rin","ploy","fah",...XFR].filter(k=>isPact(G,k)&&!isLovAny(G,k)&&G.F[k]&&G.F[k].met&&PACT_END[k]).sort((a,b)=>G.F[b].bond-G.F[a].bond);if(sw.length)id=sw[0];} /* v1.91.475: no lover → the truest friend closes the year (champions, Baiyok and Pailin too — Man, 15 Dec) */
  const base=id&&PERSONAL_END[id]?PERSONAL_END[id]:[];if(romOf(G,id)&&LOVER_END[id])return [...base,...LOVER_END[id]];
  if(isPact(G,id)&&PACT_END[id])return [...base,...PACT_END[id]];
  const pr=G.promise?Object.keys(G.promise).find(k=>PROMISE_END[k]):null;return [...base,...(pr&&pr!==id?[]:pr?PROMISE_END[pr]:[])];}

// v1.41: they remember what you said — callbacks to earlier choices
EVENTS.push(
 {id:"mem_kati_bike",look:"casual",when:G=>G.week>=20&&HAS(G,"kati_bike",12)&&inCamp(G,"kati"),bg:"camp",steps:[
  {n:"nar",t:"傍晚练习后，卡蒂从仓库后面推出一辆锈迹斑斑的脚踏车，换了两个新轮胎，价签都还没撕"},
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}还记得吗？我们翻到老照片那次，您问那天比赛谁赢了。所以我去换了轮胎……再比一场！这次不许掉进水沟！`},
  {choice:[{t:"（不着痕迹地让她赢）",fx:G=>{add(G,"kati","bond",4);},then:[{n:"kati",f:"pout",l:"casual",t:"你放水了吧！我都看到了！……不过赢就是赢，太好了！"}]},
   {t:"（全力踩，绝不认输）",fx:G=>{add(G,"kati","bond",3);add(G,"kati","morale",5);},then:[{n:"nar",t:"寺庙前的最后一个弯，两辆脚踏车就跟十五年前一样，一起滑进了水沟"},{n:"kati",f:"happy",l:"casual",t:"啊哈哈，又是平手！可惜已经没有打我们屁股的奶奶了……"}]}]}]},
 {id:"mem_mali_promise",look:"train",when:G=>G.week>=30&&HAS(G,"mali_promise")&&inCamp(G,"mali")&&(G.F.mali.rec.w||0)>=4,bg:"gym",steps:[
  {n:"mali",f:"flustered",l:"train",t:G=>`${CALL(G,"mali")}……在庙会遇见的那天， ${CALL(G,"mali")} 说拳馆虽小，但会让我认真打比赛`},
  {n:"mali",f:"happy",l:"train",t:"现在已经赢过好多场了，妈妈每个星期都打电话来问，下一场是什么时候……谢谢你说到做到"},
  {fx:G=>{add(G,"mali","trust",5);add(G,"mali","bond",3);}},{n:"nar",t:"（茉莉记得那天的约定 · 信任上升了）"}]},
 {id:"mem_rin_repay",look:"casual",when:G=>HAS(G,"rin_glasses",8)&&inCamp(G,"rin"),bg:"camp",steps:[
  {n:"nar",t:"星期一早上，咖啡杯底下压着一个白色信封，字迹工工整整"},
  {n:"rin",f:"flustered",l:"casual",t:"眼镜的钱，刚好 ฿1,500。我说过会还的……不准拒绝，连你会不收这一步我都算好了"},
  {choice:[{t:"（收下）",fx:G=>{G.cash+=1500;add(G,"rin","trust",4);},then:[{n:"rin",f:"happy",l:"casual",t:"太好了，跟计划一样"}]},
   {t:"拿去买分析用的录像吧",fx:G=>{add(G,"rin","bond",5);},then:[{n:"rin",f:"flustered",l:"casual",t:"……这不在计划里，得全部重算了"}]}]}]},
 {id:"mem_rin_memory",look:"train",when:G=>HAS(G,"rin_memory",10)&&inCamp(G,"rin"),bg:"gym",steps:[
  {n:"rin",f:"happy",l:"train",t:G=>`${CALL(G,"rin")}你说过，我是靠记忆在打。现在我全都记得，我们拳馆的每一场，谁在第几回合出了什么拳`},
  {n:"rin",f:"flustered",l:"train",t:"……包括那天你对我说的那句话"},
  {fx:G=>{add(G,"rin","bond",3);G.F.rin.a.iq=Math.min(stCap(G.F.rin),G.F.rin.a.iq+.2);}},{n:"nar",t:"（琳记得那天的话 · 读比赛的能力又提升了一点）"}]},
 {id:"mem_kati_promise",look:"casual",when:G=>G.week>=44&&HAS(G,"kati_promise")&&inCamp(G,"kati"),bg:"night",steps:[
  {n:"nar",t:"重要比赛的前一晚，卡蒂在拳馆门口慢慢地缠着缠手带"},
  {n:"kati",f:"flustered",l:"casual",t:G=>`${CALL(G,"kati")}，还记得吗？来这里的第二个星期，你跟我说，不会让我伤心`},
  {n:"kati",f:"happy",l:"casual",t:"我说过会记住这句话的吧……明天不管输赢，你一次都没有失约过"},
  {fx:G=>{add(G,"kati","trust",6);add(G,"kati","bond",3);}},{n:"nar",t:"（卡蒂记得第一天的约定 · 信任上升了）"}]});

// v1.44: Rin shows up before she joins (as the Tiger camp's quiet analyst), Mali gets a proper first day
EVENTS.push(
 {id:"rin_corner",look:"casual",when:G=>G.week>=7&&G.F.rin.camp!=="player",bg:"ring",steps:[
  {n:"nar",t:"区里的拳台，黄金虎比赛的回合休息时间，红角那位戴眼镜的女生谁都没加油，只顾着在笔记本上写数字"},
  {n:"ploy",f:"angry",l:"fight",t:"琳！别光顾着写，告诉我该怎么办啊！"},
  {n:"rin",f:"flustered",l:"casual",t:"……第3回合以后，你的左踢会慢百分之十。我从上个月就说过了"},
  {n:"nar",t:"比赛后，她从在拳台边观战的卡蒂身旁走过，停了半步"},
  {n:"rin",f:"happy",l:"casual",t:"你是诗里猜拳馆的吧。上一场你后退的时候防守抬太高，所以腹部挨了三次踢"},
  {n:"kati",f:"surprised",l:"train",t:"你数过吗"},
  {choice:[{t:"谢谢，你观察得真仔细",fx:G=>{add(G,"rin","bond",4);},then:[{n:"rin",f:"flustered",l:"casual",t:"……在我们拳馆，没有人会对我这么说"}]},
   {t:"为什么要告诉对手拳馆的人",fx:G=>{add(G,"rin","trust",3);add(G,"rin","bond",2);},then:[{n:"rin",f:"happy",l:"casual",t:"数据没有阵营，只有会用的人和不用的人"}]}]},
  {n:"nar",t:"她没有回头，走回了黄金虎的角落"}]},
 {id:"rin_note",look:"casual",when:G=>G.week>=11&&G.seen.rin_corner&&G.F.rin.camp!=="player"&&G.bookings.some(b=>G.F[b.a].camp==="player"&&b.week>G.week),bg:"camp",steps:[
  {n:"nar",t:"星期一早上，信箱里插着一张折成三折的纸，没有署名，小小的字跟印刷一样工整"},
  {inject:G=>{const b=G.bookings.filter(b=>G.F[b.a].camp==="player"&&b.week>G.week).sort((x,y)=>x.week-y.week)[0];G.scoutAbs=G.scoutAbs||{};G.scoutAbs[b.b]=absWeek(G);const op=G.F[b.b];
   return [{n:"nar",t:`"${op.name} · ${(FSTYLE[fightStyle(op)]||"")} · 擅长在回合开头出招，后段回合明显变慢”，密密麻麻的数字写满整张纸`},{n:"coach",t:"这是谁写的……比我自己看录像还细"},{n:"nar",t:"（免费得到了下一个对手的数据）"}];}},
  {fx:G=>{add(G,"rin","bond",3);}}]},
 {id:"mali_day1",look:"casual",when:G=>inCamp(G,"mali")&&G.week>=5&&!G.demo,bg:"camp",steps:[ /* v1.91.620: in the demo she has been here all along */
  {n:"nar",t:"茉莉背着比自己还大的背包，抱着一盆茉莉花和一袋从家里带来的糯米，来到了拳馆"},
  {n:"mali",f:"happy",l:"casual",t:G=>`${CALL(G,"mali")}！茉莉来了！妈妈托我带糯米给全馆，她说女儿要是不听话，尽管打！`},
  {n:"kati",f:"happy",l:"casual",t:"你的房间在我隔壁哦，有扇窗晒得到早上的太阳，茉莉花也会喜欢的"},
  {n:"nar",t:"帮忙把东西搬进厨房时，茉莉注意到贴在冰箱上的菜钱账单"},
  {n:"mali",f:"surprised",l:"casual",t:"菜摊多收了37铢！……对不起，这是卖花环时留下的习惯"},
  {n:"mali",f:"flustered",l:"casual",t:"……第一次有自己的房间"},
  {choice:[{t:"欢迎回家",fx:G=>{add(G,"mali","bond",5);add(G,"mali","trust",3);},then:[{n:"mali",f:"flustered",l:"casual",t:"……欢迎回家……这句话，茉莉会记住的"}]},
   {t:"明天早上五点，第一次练习",fx:G=>{add(G,"mali","bond",3);add(G,"mali","morale",6);},then:[{n:"mali",f:"happy",l:"casual",t:"五点！茉莉四点就起床！"}]}]}]});

// v1.45: mid-season stakes — Golden Tiger tries to poach one of your girls; trust decides
const POACH_WHY={mali:"虎老板说给我双倍薪水……这样就能给妈妈寄更多钱了",rin:"虎老板说，这次会听我的数据，还会给我专用的分析室……那是以前在那里从来没有过的东西"};
const POACH_L={mali:{wait:"我还没回复……想先跟你谈谈",pay:"……谢谢你。我不是想走，只是想知道，这里是不是还想要我留下",ok:"……明明可以留我，你却不留呢。我会留在这里，不用再考虑了",think:"……请让我考虑两个星期",stay:"我决定了，我要留在诗里猜拳馆……别问我理由哦",stay2:"我会留在这里……只是，差点就走了的感觉还有点怪，给我一点时间"},
 rin:{wait:"我还没回复……想先跟你谈谈",pay:"……谢谢你。我不是想要钱，只是想知道，这间拳馆是不是还看重我的数据",ok:"……明明可以留我，你却不留。这个变数我没有算进去。我会留在这里",think:"……请给我两个星期分析",stay:"我决定了，我要留在诗里猜拳馆……数字并不站在这边。不过，有些事不用计算",stay2:"我会留在这里……不过思绪还没整理好，请再给我一点时间"}};
const POACH_REFUSE={mali:"谢谢您，虎老板。不过我的家已经在这里了，我的茉莉花也种在这里的房间门口，搬不走的",rin:"您的条件比这里高百分之三十八。可是您的拳馆从来没有过的变数，是愿意听我数据的人……谢谢您的关心"};
const POACH_AFTER={mali:"……我没跟任何人商量就回复了。我做得对吧",rin:"我完全没有犹豫，连计算都没做……真不可思议"};
const POACH_THX={mali:"不用道谢。住在同一个家的家人，不会丢下彼此的！",rin:"不用道谢。数据清楚地显示，这里对我来说是最好的……对我想在一起的人来说，也是"};
const POACH_RAISE={mali:"茉、茉莉不是为了钱才留下的！……不过妈妈会非常高兴，谢谢你",rin:"完全没有必要……不过我会记录下来：这间拳馆会回报忠诚"};
const poachTarget=G=>["mali","rin"].filter(id=>inCamp(G,id)).sort((a,b)=>G.F[a].trust-G.F[b].trust)[0];
EVENTS.push(
 {id:"poach",pri:1,look:"casual",when:G=>G.week>=24&&G.week<=34&&!!poachTarget(G),bg:"camp",steps:[
  // v1.57: the girls are loyal — the offer comes, and she turns it down on her own
  {inject:G=>{const id=poachTarget(G),f=G.F[id];return [
   {n:"nar",show:[{id:"npc:tiger_boss"}],t:`星期六下午，黄金虎的老板把豪车停在拳馆门口等着，递来印着老虎纹章的金色信封，对象是 ${f.name}，就当着大家的面`},
   {n:"nar",t:`${f.name} 只打开看了一行，就把信封撕成两半，双手递还给老板`},
   {n:id,f:"happy",l:"casual",t:POACH_REFUSE[id]},
   {n:"npc",who:"黄金虎的老板",t:"……诗里猜拳馆到底是怎么养人的"},
   {n:id,f:"flustered",l:"casual",t:POACH_AFTER[id]},
   {choice:[{t:"谢谢你选择这间拳馆（信任 +）",fx:G2=>{add(G2,id,"trust",8);add(G2,id,"bond",4);},then:[{n:id,f:"happy",l:"casual",t:POACH_THX[id]}]},
    {t:"涨薪奖励忠诚（薪水 +฿600/周）",fx:G2=>{f.wage+=600;add(G2,id,"bond",6);add(G2,id,"trust",4);},then:[{n:id,f:"flustered",l:"casual",t:POACH_RAISE[id]}]}]}];}}]},
 {id:"poach_end",look:"casual",when:G=>false,bg:"camp",steps:[{n:"nar",t:""}]}
);

// ===== v1.49: the year loop — calendar, birthdays and festivals that come back every year =====
const CAL_START=[4,25]; // week 1 starts 25 May
const TH_MON=["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"];
function weekDate(w){const d=new Date(2026,CAL_START[0],CAL_START[1]+(Math.max(1,w)-1)*7);return {d:d.getDate(),m:d.getMonth()};}
const weekDateLabel=w=>{const x=weekDate(w);return `${x.d} ${TH_MON[x.m]}`;};
function dateWeek(d,m){const a=new Date(2026,CAL_START[0],CAL_START[1]);let b=new Date(2026,m,d);if(b<a)b=new Date(2027,m,d);return Math.floor((b-a)/864e5/7)+1;}
const BDAY_DM={kati:[13,3],mali:[2,4],rin:[9,8],ploy:[1,0],fah:[31,9]}; // matches PROFILES bday
function bdayWeek(id){const x=BDAY_DM[id];return x?dateWeek(x[0],x[1]):0;}
const yr=G=>G.season||1;
const annualWhen=(w,extra)=>G=>G.week>=w&&G.week<=w+1&&(!extra||extra(G));
const BDAY_CAMP={
 kati:{bg:"gym",y1:[{n:"nar",t:"泼水节那天，刚好是卡蒂的生日。班上的孩子们一大早就跑来，朝她泼水"},{n:"kati",f:"happy",l:"casual",t:"小时候，妈妈总是第一个给我泼水，说：“你是在泰国新年出生的，所以人生随时都能重新开始”"},{n:"kati",f:"flustered",l:"casual",t:"到现在，每年都还听得到妈妈说那句话的声音……而且今年，有大家在，还有没有关掉的拳馆"}],
   y2:[{n:"nar",t:G=>`又是一年泼水节，卡蒂的生日已经第 ${21+yr(G)-1} 年了，诗里猜拳馆全馆都湿透了`},{n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}！今年换我帮你洒水祝福吧，去年一整年，都是你在照顾拳馆`}]},
 mali:{bg:"camp",y1:[{n:"nar",t:"星期六傍晚，茉莉的妈妈打来视频通话，屏幕前挤了十几个亲戚，各唱各的调，唱着生日快乐歌"},{n:"mali",f:"flustered",l:"casual",t:"今天生日的事，茉莉没跟这里的任何人说……不想给大家添麻烦"},{n:"kati",f:"happy",l:"casual",t:"来不及了，香蕉蛋糕中午就买好了！"}],
   y2:[{n:"nar",t:"又到了茉莉的生日，今年妈妈寄了两箱粽子给全馆"},{n:"mali",f:"happy",l:"casual",t:G=>`${CALL(G,"mali")}，今年茉莉自己告诉大家今天生日了！……因为这里已经是家了嘛`}]},
 rin:{bg:"camp",y1:[{n:"nar",t:"琳跟平常一样，一个人填着统计表"},{n:"kati",f:"surprised",l:"casual",t:"（小声）今天是琳姐的生日，我在报名表上看到的，可是姐姐什么都没说"},{n:"rin",f:"flustered",l:"casual",t:"……生日不过是三百六十五天里的一天，没有统计上的显著性"}],
   y2:[{n:"nar",t:"又到了琳的生日，今年她自己把蛋糕放到桌上，还附了一张牌子：“禁止装作不知道”"},{n:"rin",f:"flustered",l:"casual",t:"……去年因为你们，我的数据变了。生日开始有显著性了"}]},
 /* v1.91.563: once they live with us their birthdays had vanished — only the message to a rival existed */
 ploy:{bg:"kitchen",y1:[{n:"nar",t:"1月1日，拳馆的大家还在收拾跨年夜的盘子。桌上有个小蛋糕，上面写的不是新年快乐"},{n:"ploy",f:"surprised",l:"casual",t:"……这个蛋糕上写的是“珀洛伊”？平常今天大家都在庆祝新年，几乎没有人会想起来"},{n:"kati",f:"happy",l:"casual",t:"姐姐搬进来那天我就记下来了！新年是大家的，可是这个蛋糕是姐姐一个人的"}],
   y2:[{n:"nar",t:"又是元旦，桌上有两个蛋糕，大的写着新年，小的写着珀洛伊……大家都还没起床，珀洛伊就已经坐在那里等了"},{n:"ploy",f:"flustered",l:"casual",t:"……我不是在等蛋糕。我平常就起得早"}]},
 fah:{bg:"camp_night",y1:[{n:"nar",t:"10月31日晚上，珐扮成银发女巫，在拳馆门口给周六班的孩子们发糖。帽子上贴着一张纸：“今天是我生日，不许忘记”"},{n:"fah",f:"happy",l:"casual",t:"小时候大家都去万圣节派对了，没有人来过珐的生日。所以今年珐先把告示贴好了！"},{n:"nar",t:"珐的外婆端着一盘烤香肠走进拳馆大门，上面插着一根蜡烛。全拳馆的人拿着手电筒，排成一列跟在后面"},{n:"fah",f:"flustered",l:"casual",t:"外婆！？……是谁去接外婆来的……不许看！只是香肠的烟熏到眼睛啦！"}],
   y2:[{n:"nar",t:"又到万圣节，全拳馆都扮成了鬼怪，丹师傅从下午起就被戴上猫耳朵。珐却穿着普通T恤走了出来"},{n:"fah",f:"flustered",l:"casual",t:"……今年不用扮鬼去别人的派对了嘛，派对就在珐自己家里"}]}};
const BDAY_GIFT_LINE={kati:["去年的礼物，我现在每天都还在用哦","去年的派对超开心的，今年让我吹蜡烛吹久一点！","去年大家的祝福，我全都记得"],
 mali:["去年的礼物，茉莉每天都放在茉莉花旁边","去年大家唱得太大声，隔壁的狗都跟着嚎叫了呢，现在想起来还是会笑","去年你的祝福很短很短，不过茉莉写在本子里了哦"],
 rin:["去年的礼物我每天都在用，使用率100%","去年的派对，音量超过了标准值……不过我很喜欢","去年的祝福，我存在“重要”文件夹里"],
 ploy:["去年的礼物还在我的拳套包里，一直没有拿出来过","去年吵到我以为又放了一轮烟花……今年可以再吵一点","去年你对我说的祝福，我写下来当书签了……不告诉你夹在哪本书里"],
 fah:["去年的礼物珐收在特别的盒子里……盒子开始寂寞了哦。只是说说而已","去年唱歌唱得太大声，隔壁阿姨都跑来要糖了，今年要比去年更大声！","去年的祝福，珐才不是故意记住的呢！是它自己粘在脑袋里！"]};
const BDAY_RE={ploy:["……是你自己挑的吧？我看得出来。已经很久没有人这样为我挑东西了","……谢谢。今年有人先说了“生日快乐”，才说“新年快乐”"],
 fah:["真的是自己挑的！？……珐才没有那么高兴呢！只是要放在枕头旁边而已！","……再说一遍好不好，刚才没听清楚。是真的没听清楚啦！"]};
const bdayChoice=id=>({choice:[
  {t:"用心挑选的礼物（฿800）",fx:G=>{G.cash-=800;add(G,id,"bond",8);add(G,id,"trust",2);(G.bday=G.bday||{})[id]={y:yr(G),c:0};},then:[{n:id,f:"flustered",l:"casual",t:BDAY_RE[id]?BDAY_RE[id][0]:"……是你亲自挑的吗？我好高兴"}]},
  {t:"全馆一起办派对（฿2,000 · 全员士气 +6）",fx:G=>{G.cash-=2000;add(G,id,"bond",5);R_ALL(G,f=>{f.morale=Math.min(100,f.morale+6);});(G.bday=G.bday||{})[id]={y:yr(G),c:1};},then:[{n:"nar",t:"那天晚上，诗里猜拳馆的灯亮到很晚，生日快乐歌一直传到市场"}]},
  {t:"真心祝福她",fx:G=>{add(G,id,"bond",3);(G.bday=G.bday||{})[id]={y:yr(G),c:2};},then:[{n:id,f:"happy",l:"casual",t:BDAY_RE[id]?BDAY_RE[id][1]:"谢谢你……这样真的就够了"}]}]});
for(const id of Object.keys(BDAY_CAMP)){const B=BDAY_CAMP[id];
  const rv=id==="ploy"||id==="fah";/* they also have the message to a rival (bday_ploy / bday_fah), so the scene in camp needs its own name */
  EVENTS.push({id:"bday_"+id+(rv?"_in":""),annual:true,pri:1,look:"casual",bg:B.bg,when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&inCamp(G,id)&&!isAway(G,id)&&!(rv&&(G.seenY||{})["bday_"+id]===yr(G));},steps:[
    {inject:G=>{const last=G.bday&&G.bday[id];const lines=last&&last.y<yr(G)?B.y2.concat([{n:id,f:"happy",l:"casual",t:BDAY_GIFT_LINE[id][last.c]}]):B.y1;return lines.concat([bdayChoice(id)]);}}]});}
// rivals: a short message on their birthday
const BDAY_RIVAL={ploy:{t:"1月1日，大家都在庆祝新年，没有人记得，这天也是珀洛伊的生日",reply:["……你怎么知道的。从来没有人记得，因为大家都忙着过新年……谢谢","蛋糕？寄到黄金虎来？……会全被后辈们抢光的。不过，谢谢"]},
 fah:{t:"10月31日，万圣节的夜晚是珐的生日，她的动态全是自己扮成吸血鬼的照片",reply:["什么！？敌对拳馆的经理传来生日讯息！？……才、才没有高兴！只是……截个图而已","南瓜蛋糕！珐要一个人全部吃完！……才没有感动，完——全没有"]}};
for(const id of Object.keys(BDAY_RIVAL)){const B=BDAY_RIVAL[id];
  EVENTS.push({id:"bday_"+id,annual:true,pri:1,look:"casual",bg:"night",when:G=>{const w=bdayWeek(id);return w>0&&G.week>=w&&G.week<=w+1&&G.F[id]&&G.F[id].met&&!inCamp(G,id);},steps:[
    {n:"nar",t:B.t},
    {choice:[{t:"传祝福讯息",fx:G=>{add(G,id,"bond",3);},then:[{n:id,f:"flustered",l:"casual",t:B.reply[0]}]},
      {t:"送蛋糕（฿600）",fx:G=>{G.cash-=600;add(G,id,"bond",6);},then:[{n:id,f:"happy",l:"casual",t:B.reply[1]}]},
      {t:"（什么都不送）",fx:G=>{}}]}]});}
// v1.60: longer festival nights — every girl in camp gets a moment, pets join in, each festival ends on a quiet beat
const FIN=(G,id)=>inCamp(G,id);
const petOf=(G,k)=>(G.pets||[]).find(p=>p.k===k);
const festTop=G=>roster(G).filter(f=>f.canon).slice().sort((x,y)=>(y.bond||0)-(x.bond||0))[0]||roster(G)[0];
EVENTS.push(
 {id:"fest_newyear",annual:true,pri:1,look:"casual",bg:"market",when:annualWhen(32,G=>roster(G).length>0),steps:[
  {inject:G=>{const S=[],y=yr(G),T=festTop(G);
   S.push({n:"nar",t:y===1?"12月31日傍晚，瓦洛洛市场的巷子里全都挤满了人，全馆一起出动，来采买跨年庆祝的东西":`又到了12月31日，瓦洛洛市场照样挤满了人，不过今年诗里猜拳馆的人排成了一队，这是第 ${y} 年一起来买东西了`});
   if(FIN(G,"kati"))S.push({n:"kati",f:"happy",l:"casual",t:"清迈香肠、炸猪皮、青辣椒酱……这套每年都是为了爸爸供给和尚的，全是爸爸爱吃的"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"经理，这个公鸡气球！绑在拳馆门口吧，一点都不贵，才二十铢～"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"pout",l:"casual",t:"……我写了清单，十二样，现在推车里有二十七样。公鸡气球是谁放进来的"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"flustered",l:"casual",t:"烟火！没有烟火怎么行！珐只买了……三袋，不算多吧！"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"happy",l:"casual",t:"珐，退两袋……剩下的一袋我来拿，这样比较安全"});
   S.push({n:"nar",bg:"camp_night",t:"那天晚上，拳馆广场成了宴会场，中间摆着一锅东北火锅。丹师傅搬来猜师傅的旧椅子放在上座，没有人去坐"});
   S.push({n:"coach",t:"这张椅子，每年除夕都是老师傅在坐……就放这里吧，让他也一起庆祝"});
   const dog=petOf(G,"dog"),cat=petOf(G,"cat"),roo=petOf(G,"rooster");
   if(dog)S.push({n:"nar",t:`${dog.name} 守在火锅旁寸步不离，尾巴把半个广场的灰尘都扫干净了`});
   if(cat)S.push({n:"nar",t:`${cat.name} 当着大家的面偷走一颗肉丸，然后若无其事地坐在猜师傅的椅子上吃`});
   if(roo)S.push({n:"nar",t:`${roo.name} 晚上九点就叫了，好像在说新年到了，明明还有三个小时`});
   S.push({n:"nar",t:"晚上十点多，大家围成一圈聊这一年的事，有人提议，每个人说一件明年想做的事"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"flustered",l:"casual",t:y===1?"我想把府大赛的冠军腰带放在爷爷的照片前……还有，希望拳馆的人越来越多":"我想打得比去年更远……还有，希望大家都像现在这样，一个都不少"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"希望妈妈能来看一次比赛！妈妈还没看过茉莉现在能踢多高"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"flustered",l:"casual",t:"我想把第3回合以后全员防守掉落的比率降低百分之二十……还有，想去一次海边。后半句不用记"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"happy",l:"casual",t:"珐要让全国都看到珐的打法！还有……每个星期都想跟大家在老地方吃咖喱面"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"sad",l:"casual",t:"我想过过看，不用当天才的日子，一年就好……在这里，好像做得到"});
   S.push({n:"coach",t:"明年，只要没人伤到膝盖、没人折断手腕，我就满足了。剩下的，你们自己做得到"});
   S.push({n:"nar",bg:"newyear",t:"十一点五十分，大家爬上铁皮屋顶，清迈城的灯火在远处闪烁，背后的素贴山一片漆黑"});
   S.push({n:T.id,f:"happy",l:"casual",t:"十！九！八！……三！二！一！新年快乐！"});
   S.push({n:"nar",t:"市区的烟火开成金色的花，铺满整片天空"+(FIN(G,"fah")?" 另一边，珐的三袋烟火只点着了一发，不过却是整条巷子最响的":"")});
   if(dog)S.push({n:"nar",t:`${dog.name} 第一发就钻到丹师傅的床底下，到早上都不肯出来`});
   S.push({choice:[{t:"许愿大家都平平安安不受伤（全员士气 +5）",fx:G2=>R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+5);})},
     {t:`许愿，希望 ${T.name} 梦想成真（亲密度 +）`,fx:G2=>add(G2,T.id,"bond",5),then:[{n:T.id,f:"flustered",l:"casual",t:`……刚才 ${CALL(G,T.id)} 是在替我许愿吧？我听到了哦，谢谢你`}]}]});
   S.push({n:"nar",t:"半夜一点，大家都睡着了，只剩下你和 "+T.name+" 还坐在屋顶上"});
   S.push({n:T.id,f:"happy",l:"casual",t:y===1?"去年这个时候，我还不知道会遇见 "+CALL(G,T.id)+"……明年也请多多关照哦":"一起倒数，已经第 "+y+" 年了呢……明年旁边的位子，我先预约了哦"});
   S.push({fx:G2=>{G2.flags.fc_ny=(G2.flags.fc_ny||0)+1;}});
   return S;}}]},
 {id:"fest_krathong",annual:true,pri:1,look:"casual",bg:"camp",when:annualWhen(26,G=>yr(G)>=2&&roster(G).length>0),steps:[
  {inject:G=>{const S=[],T=festTop(G);
   S.push({n:"nar",t:"又到了天灯节。那天下午，拳馆广场摆满了香蕉叶、香蕉茎、万寿菊和香烛，丹师傅宣布，今年不准买水灯，全都自己做"});
   S.push({n:"coach",t:"猜师傅那时候，每年全馆都一起折香蕉叶。当拳手的，花瓣总得折得好，不然缠手带也缠不漂亮"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"happy",l:"casual",t:"我折的是八层玫瑰花瓣……第八层每年都会掉"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"茉莉的，花是不是太多了……好像还没漂就要沉了，呜呜"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"pout",l:"casual",t:"我的是面包做的，鱼可以吃，三小时就会分解……请不要用那种眼神看我，这也有它的美"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"flustered",l:"casual",t:"珐的水灯是全馆最大的！……用掉半根香蕉茎，不知道会不会浮，可是漂亮是肯定的！"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"happy",l:"casual",t:"……（珀洛伊默默把一盏每层花瓣都整整齐齐的水灯放在桌上，开始帮忙修茉莉的）"});
   const cat=petOf(G,"cat"),tur=petOf(G,"turtle");
   if(cat)S.push({n:"nar",t:`${cat.name} 睡在万寿菊堆上不肯起来，大家只好绕着它折水灯`});
   S.push({n:"nar",bg:"river",t:"天黑了，全馆的人走到屏河边。河面被几千支烛光映成一条光带，天灯缓缓升满清迈的夜空"});
   if(tur)S.push({n:"nar",t:`有人抱着 ${tur.name} 一起来了，它伸长脖子看着漂过的水灯看了很久，好像还记得自己曾经是河边寺庙的乌龟`});
   if(FIN(G,"fah"))S.push({n:"fah",f:"surprised",l:"casual",t:"浮起来了！浮起来了！……咦，歪了！歪掉了！谁来帮忙！"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"happy",l:"casual",t:"鱼来吃我的了……三条，不，五条。我就说会有用吧"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"希望妈妈的疲累都消失……今年茉莉寄的钱比去年多哦"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"pout",l:"casual",t:"第八层又掉了……今年也不行，这一层我放弃了"});
   S.push({n:"coach",t:"来，全馆一起放天灯。有什么想捎给老师傅的，趁现在"});
   S.push({n:"nar",t:"纸天灯从大家手中一起升起，越来越小，变成了几百颗星星里的一颗"});
   S.push({n:T.id,f:"flustered",l:"casual",t:`${CALL(G,T.id)}，去年我们许了什么愿，还记得吗？……今年我再许一次同样的愿望哦`});
   S.push({choice:[{t:"两个人再放一盏天灯",fx:G2=>add(G2,T.id,"bond",6),then:[{n:"nar",t:"第二盏天灯追着第一盏升上去，两双手直到最后一秒都还抓着灯的边缘"},{n:T.id,f:"happy",l:"casual",t:"……许了什么愿不用告诉我，我猜得到"}]},
     {t:"全馆再为猜师傅放一盏天灯（全员士气 +4）",fx:G2=>R_ALL(G2,x=>{x.morale=Math.min(100,x.morale+4);}),then:[{n:"coach",t:"……谢了，经理。老师傅一定也很高兴"}]}]});
   S.push({n:"nar",bg:"night",t:"晚上十点，大家走路回拳馆，偶尔还听得到烟火声。每个人都走得很慢，好像谁都不想让这一夜结束"});
   S.push({fx:G2=>{G2.flags.fc_kt=(G2.flags.fc_kt||0)+1;}});
   return S;}}]},
 {id:"fest_songkran",annual:true,pri:1,look:"casual",bg:"temple",when:annualWhen(47,G=>yr(G)>=2&&roster(G).length>0),steps:[
  {inject:G=>{const S=[],y=yr(G),T=festTop(G);
   S.push({n:"nar",t:"又到了泼水节。十三日早上，全馆的人穿上花衬衫，先去寺里做功德，排成一排堆沙塔"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"happy",l:"casual",t:"我的沙塔高42厘米，结构最牢固……珐的已经塌了两次"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"angry",l:"casual",t:"不是自己塌的！是狗撞的！……对吧，狗狗？"});
   S.push({n:"nar",bg:"songkran",t:"回到拳馆，大家排成一列，给丹师傅洒水致敬，经理站在最前面"});
   S.push({n:"coach",t:G2=>`这间拳馆撑了第 ${yr(G2)} 年，跟着这位经理……我许愿，还有明年、后年，一直一直下去`});
   if(FIN(G,"kati"))S.push({n:"kati",f:"sad",l:"casual",t:"（卡蒂洒水洒得比谁都慢）师傅……谢谢你一直待在我们拳馆"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"happy",l:"casual",t:"丹师傅，失礼了……在黄金虎的时候，我从来没有这样给师傅洒过水"});
   S.push({n:"nar",t:"最后一钵水还没从丹师傅手上干掉，就有人往卡蒂背上泼水，水战马上开打"});
   if(FIN(G,"fah"))S.push({n:"fah",f:"happy",l:"casual",t:"三连发的新型水枪！射程十米！被打中也不准生气哦！"});
   if(FIN(G,"rin"))S.push({n:"rin",f:"happy",l:"casual",t:"我们队已经拿到有冰块的水桶。我队的人请站到沙袋后面。这不是游戏，是战略"});
   if(FIN(G,"mali"))S.push({n:"mali",f:"happy",l:"casual",t:"来抹白泥粉哦～。经理，让茉莉抹一下……脸颊一点点，这里也一点点……再一点点～"});
   if(FIN(G,"ploy"))S.push({n:"ploy",f:"angry",l:"casual",t:"珐！别瞄准脸！……OK，好啊。你想这样玩，那我也要认真了"});
   if(FIN(G,"kati"))S.push({n:"kati",f:"surprised",l:"casual",t:"冰——死——了！谁把冰块放进桶里的！是琳姐吧！"});
   const dog=petOf(G,"dog"),roo=petOf(G,"rooster");
   if(dog)S.push({n:"nar",t:`${dog.name} 追着水枪喷出的水柱咬，度过这辈子最幸福的一天，比馆里谁都湿`});
   if(roo)S.push({n:"nar",t:`${roo.name} 躲在训练场屋顶上往下看，用一种无法理解人类的公鸡眼神`});
   S.push({n:"coach",t:"弄湿沙袋的家伙，明天自己拿去晒！……喂，是谁泼我水！"});
   S.push({choice:[{t:"加入队伍： "+T.name+"（亲密度 +）",fx:G2=>add(G2,T.id,"bond",5),then:[{n:T.id,f:"happy",l:"casual",t:"太好了！ "+CALL(G,T.id)+" 站在我后面，我来保护你……咦，怎么只有我一个人被泼啊！"}]},
     {t:"宣布中场休息，请大家吃冰镇香米饭（全员士气 +3）",fx:G2=>R_ALL(G2,x=>{x.morale=Math.min(100,x.morale+3);}),then:[{n:"nar",t:"冰镇香米饭配炸虾酱丸，让战争刚好停了十五分钟，然后第二回合开始"}]}]});
   S.push({n:"nar",bg:"night",t:"那天傍晚，大家坐在拳馆门口晾干，湿花衬衫挂满晒衣绳，没有一个人提到训练"});
   S.push({n:T.id,f:"happy",l:"casual",t:"明年也一起过泼水节吧……后年也是，大后年也是"});
   S.push({fx:G2=>{R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+6);f.fatigue=Math.max(0,f.fatigue-8);});G2.flags.fc_sk=(G2.flags.fc_sk||0)+1;}},{n:"nar",t:"（全员士气 +6 · 疲劳 −8）"});
   return S;}}]});

// v1.50: a new year opens — ties last year's result, the debt and the rivals into the fresh start
function lastYear(G){const t=(G.titles||[]).slice(-1)[0];return t||null;}
EVENTS.push({id:"year_open",annual:true,pri:1,look:"casual",bg:"camp",when:G=>(G.season||1)>=2&&G.week<=2,steps:[
 {inject:G=>{const y=G.season,L=lastYear(G),res=(L&&L.res)||[],champ=res.filter(r=>r.c==="gold"),fin=res.filter(r=>r.c==="green"),k=inCamp(G,"kati")?"kati":(roster(G)[0]||{}).id;
  const out=[{n:"nar",t:`年初，诗里猜拳馆的第 ${y} 年。拳馆的招牌又重新刷了一次漆，去年的照片还挂在入口`},
   {n:"coach",t:champ.length?`去年我们拿下了府大赛，今年每间拳馆都会冲着我们来，老面孔新面孔都一样。一场都不能大意`
     :fin.length?"去年打到决赛，就差一步。今年一定要到达那里":"去年还没够到梦想。府大赛又要开始了，从区大赛重新出发"},
   {n:"coach",t:"还有一件事。听说别的拳馆在休赛期也一直狠狠地练，今年的对手全都变强了"}];
  if(k)out.push({n:k,f:"happy",l:"casual",t:`${CALL(G,k)}，已经 ${y===2?"满一年了呢，":`满 ${y-1} 年了呢`} 了，自从你来到这里……我还记得第一天，我以为你是银行派来讨债的人`});
  if(G.F.ploy&&G.F.ploy.met&&!inCamp(G,"ploy"))out.push({n:"ploy",f:"angry",l:"fight",t:champ.length?"今年府冠军腰带会回到黄金虎，给我记着":"新的一年了。诗里猜拳馆会不会有点长进呢，很快就知道了"});
  out.push({choice:[{t:"今年只要大家不受伤就好（全员士气 +5）",fx:G2=>R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+5);})},
   {t:"今年的目标是冠军（全员士气 +8 · 疲劳 +5）",fx:G2=>R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+8);f.fatigue=Math.min(100,f.fatigue+5);})}]});
  return out;}}]});

// ===== v1.51: camp pets — each joins through a small story, then has a moment with one of the girls =====
const hasPet=(G,k)=>(G.pets||[]).some(p=>p.k===k);
const petName=(G,k)=>{const p=(G.pets||[]).find(x=>x.k===k);return p?p.name:PETS[k].name;};
/* v1.91.206 (Man: who is "Jao Khiao"? — players name their pets, so a scene's first mention says what the pet is) */
const PET_TAG={cat:"拳馆的橘猫",dog:"拳馆的狗",rooster:"拳馆的斗鸡",turtle:"拳馆的乌龟",otter:"拳馆的水獭"};
const petIntro=(G,k)=>`${petName(G,k)} ${PET_TAG[k]||PETS[k].name} `;
function adoptPet(G,k,name,fav){G.pets=G.pets||[];if(hasPet(G,k))return;G.pets.push({k,name:name||PET_NAMES[k][0],joy:60,wk:-1,fav,since:G.week+((G.season||1)-1)*52});}
const nameChoice=(k,fav,then)=>({choice:PET_NAMES[k].map(n=>({t:`已取名为“${n}"`,fx:G=>adoptPet(G,k,n,fav),then})).concat([{t:"自己取名……",fx:G=>{adoptPet(G,k,null,fav);UI.petName=(G.pets.length-1);},then}])});
const petAge=(G,k)=>{const p=(G.pets||[]).find(x=>x.k===k);return p?G.week+((G.season||1)-1)*52-p.since:0;};
const favOr=(G,id)=>inCamp(G,id)?id:"kati";
/* v1.62: adoptions jump the queue on late saves, one new pet every few weeks */
const petGate=G=>!["pet_cat","pet_dog","pet_rooster","pet_turtle"].some(id=>G.seen[id]&&G.seenAbs&&G.seenAbs[id]!=null&&gameWeek(G)-G.seenAbs[id]>=0&&gameWeek(G)-G.seenAbs[id]<3);/* one new pet every 3 weeks at most */
EVENTS.push(
 {id:"pet_cat",look:"casual",bg:"night",pri:2,when:G=>G.week>=3&&petGate(G),steps:[
  {n:"nar",t:"大雨倾盆的夜晚，拳馆的门打开，卡蒂浑身湿透地跑进来，怀里抱着一只比她还湿的胖橘猫"},
  {n:"kati",f:"flustered",l:"casual",t:"是寺庙后面的橘猫！凉亭的屋顶刚好塌在它睡觉的地方……从它还是小猫的时候，我和小棉就每晚偷偷喂它"},
  {n:"coach",t:"我们拳馆养人都勉强了，还养猫……（可是师傅的手已经拿起毛巾在擦猫了）"},
  {n:"kati",f:"happy",l:"casual",t:G=>`${CALL(G,"kati")}，让它一起住吧，帮它取个名字！`},
  nameChoice("cat","kati",[{n:"nar",t:"橘猫把水甩了大家一身，然后趴到沙袋上，好像从一开始就是拳馆的主人"}])]},
 {id:"pet_dog",look:"casual",bg:"camp",pri:2,when:G=>G.week>=9&&petGate(G),steps:[
  {n:"nar",t:"三天前起，一只背上有一道逆毛的泰国脊背犬就睡在拳馆门口，不叫也不讨东西，只是每天早上跟着选手晨跑"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"flustered",l:"train",t:"茉、茉莉怕狗……小时候在田里被咬过。可是这只……每天早上都会放慢速度，等茉莉"},{n:"kati",f:"happy",l:"train",t:"你看，它选了茉莉呢"}]
    :[{n:"kati",f:"happy",l:"train",t:"每天早上都跟着我跑到桥那边，好像免费的跑步教练"}]},
  {n:"coach",t:"脊背犬是战士的品种，正适合泰拳馆"},
  {inject:G=>[nameChoice("dog",favOr(G,"mali"),[{n:"nar",t:"新来的狗转了三圈，在老位置的门口趴下，这次脖子上多了红色项圈"}])]}]},
 {id:"pet_rooster",look:"casual",bg:"camp",pri:2,when:G=>G.week>=18&&petGate(G),steps:[
  {n:"nar",t:"市场边斗鸡场的大叔把一个木笼放在拳馆门口，里面是一只长尾巴泛着绿光的斗鸡，一只眼睛上有疤"},
  {n:"npc",who:"斗鸡大叔",t:"这家伙最后一场打输了，留在我那儿也没人要看了……战士就该跟战士在一起，就拜托你们拳馆了"},
  {n:"kati",f:"surprised",l:"casual",t:"它瞪着我，一脸想跟我打的样子！"},
  nameChoice("rooster","kati",[{n:"nar",t:"隔天早上四点整，拳馆的斗鸡高声啼叫，全馆都跳了起来……这间拳馆，再也不需要闹钟了"}])]},
 {id:"pet_turtle",look:"casual",bg:"camp",pri:2,when:G=>G.week>=30&&petGate(G),steps:[
  {inject:G=>{const w=favOr(G,"rin");return [
   {n:"nar",t:"佛日的早市，有人在卖放生用的乌龟，其中一只龟壳上有长长的裂痕，没有人选它"},
   w==="rin"?{n:"rin",f:"flustered",l:"casual",t:"我是买来放生的，可是龟壳裂成这样，放走的存活率不到百分之三十……可以先养在拳馆后面的水盆里，等它好起来吗"}
     :{n:"kati",f:"sad",l:"casual",t:"茉莉本来是要买来放生的，可是龟壳裂了，放走好像也活不下去……让我们先养一阵子吧"},
   nameChoice("turtle",w,[{n:"nar",t:"新来的乌龟慢慢伸出头，看了看拳馆，又缩了回去，似乎还不确定这里安不安全"}])];}}]},
 // a moment with each pet
 {id:"petx_cat_rin",look:"casual",bg:"camp",when:G=>hasPet(G,"cat")&&inCamp(G,"rin")&&petAge(G,"cat")>=4,steps:[
  {n:"nar",t:G=>`半夜一点，你下楼喝水，看到琳蹲在冰箱前，正在喂鱼给 ${petIntro(G,"cat")}，一小块一小块地喂`},
  {n:"rin",f:"flustered",l:"casual",t:G=>`……不是你想的那样。我只是在收集体重数据， ${petName(G,"cat")} 每周都记录，这个月增加了三百克……其中一部分可能是我的错`},
  {choice:[{t:"（在旁边坐下，一起喂）",fx:G=>{add(G,"rin","bond",5);},then:[{n:"rin",f:"happy",l:"casual",t:"……那责任就一人一半吧"}]},
   {t:"取笑她偷偷地很温柔",fx:G=>{add(G,"rin","bond",3);add(G,"rin","morale",4);},then:[{n:"rin",f:"flustered",l:"casual",t:"别、别跟任何人说！尤其是卡蒂！"}]}]}]},
 {id:"petx_dog_mali",look:"casual",bg:"camp",when:G=>hasPet(G,"dog")&&inCamp(G,"mali")&&petAge(G,"dog")>=5,steps:[
  {n:"nar",t:G=>`某天傍晚，附近的小孩在拳馆门口捉弄茉莉，抢走了她的包包， ${petIntro(G,"dog")} 冲出来挡在前面，只叫了一声，孩子们就四散跑光了`},
  {n:"mali",f:"flustered",l:"casual",t:G=>`${petName(G,"dog")}……你在保护茉莉吗？茉莉以前明明那么怕你`},
  {n:"nar",t:"茉莉战战兢兢地伸出手，脊背犬轻轻把头蹭进她的掌心"},
  {fx:G=>{add(G,"mali","bond",3);add(G,"mali","morale",8);}},{n:"mali",f:"happy",l:"casual",t:"以后早上一起跑步吧，茉莉不会再落后了！"}]},
 {id:"petx_rooster_kati",look:"train",bg:"gym",when:G=>hasPet(G,"rooster")&&inCamp(G,"kati")&&petAge(G,"rooster")>=3,steps:[
  {n:"nar",t:G=>`凌晨四点， ${petIntro(G,"rooster")} 在卡蒂房门口大声啼叫，已经连续第十天了`},
  {n:"kati",f:"angry",l:"train",t:G=>`${petName(G,"rooster")}！！！今天是假日耶！……好啦好啦，我起来了，练就练`},
  {n:"nar",t:"三十分钟后，卡蒂在唯一的一盏灯下独自踢着沙袋，斗鸡停在拳台围绳上，一动不动地看着"},
  {choice:[{t:"（下去帮忙拿手靶）",fx:G=>{add(G,"kati","bond",4);add(G,"kati","morale",5);},then:[{n:"kati",f:"happy",l:"train",t:"经理也被叫醒了，啊哈哈。那我们就组成凌晨四点队吧！"}]},
   {t:"（让她跟斗鸡搭档一起练）",fx:G=>{add(G,"kati","morale",6);G.F.kati.fatigue=Math.max(0,G.F.kati.fatigue-3);},then:[{n:"nar",t:"沙袋声和鸡啼声轮流响起，直到天空泛白"}]}]}]},
 {id:"petx_turtle_fah",look:"casual",bg:"camp",when:G=>hasPet(G,"turtle")&&G.F.fah&&G.F.fah.met&&!inCamp(G,"fah")&&petAge(G,"turtle")>=3,steps:[
  {n:"nar",t:"星期天傍晚，有个把帽子压得低低的人蹲在拳馆后面，拿空心菜喂乌龟"},
  {n:"fah",f:"surprised",l:"casual",t:"珐才不是来看乌龟！是来侦察敌对拳馆的！……不过乌龟吃空心菜，超可爱的"},
  {choice:[{t:"随时都可以来看它",fx:G=>{add(G,"fah","bond",5);},then:[{n:"fah",f:"flustered",l:"casual",t:G=>`……珐会来看 ${petName(G,"turtle")}，才没有要来看谁呢！记好了！`}]},
   {t:"抓到你了，间谍",fx:G=>{add(G,"fah","bond",3);},then:[{n:"fah",f:"angry",l:"casual",t:"才没有被抓到！是珐故意让你发现的！……掰掰！"}]}]}]}
);

// ===== v1.53: year 2 — Fah, Golden Tiger's new Bangkok coach, and the prodigy who replaces her =====
const fahRival=G=>G.F.fah&&G.F.fah.camp==="rival";
EVENTS.push(
 {id:"fah_trainer",look:"casual",bg:"night",when:G=>(G.season||1)>=2&&G.week>=4&&fahRival(G)&&G.F.fah.met,steps:[
  {n:"nar",t:"晚上九点，拳馆后面的河边，有人用力往河里扔石头，水花四溅，是那头眼熟的乱糟糟银发"},
  {n:"fah",f:"angry",l:"casual",t:"黄金虎从曼谷请了新教练，叫格莱！不准在拳台上笑、不准耍花样、赢了不准跳舞、不准珐当珐！"},
  {n:"fah",f:"sad",l:"casual",t:"他说珐的打法是小孩子的把戏……要是不改，就让他自己带的新人代替珐上场"},
  {choice:[{t:"珐的风格是优势，不能丢掉",fx:G=>{add(G,"fah","bond",5);add(G,"fah","trust",3);},then:[{n:"fah",f:"flustered",l:"casual",t:"……明明是别家拳馆的人，还说这种话，你真的很怪"}]},
   {t:"（静静坐着听，直到她把话全部吐完）",fx:G=>{add(G,"fah","trust",6);add(G,"fah","bond",2);},then:[{n:"fah",f:"happy",l:"casual",t:"谢谢你没有说教，今天珐已经被训了一整天"}]}]},
  {inject:G=>G.F.fah.bond<40?[{n:"nar",t:"（跟珐更亲近的话，这件事说不定会有后续）"}]:[]}]},
 /* v1.91.195 (playtest): a long run with the camp's two rivals left out never brought them in — Kru Daeng points the way once, in year 2 */
 {id:"coach_rival_hint",look:"casual",bg:"camp",when:G=>(G.season||1)>=2&&G.week>=24&&G.week<=40&&((G.F.ploy&&G.F.ploy.camp==="rival"&&G.F.ploy.met&&(G.F.ploy.bond||0)<40)||(fahRival(G)&&G.F.fah.met&&(G.F.fah.bond||0)<30)),steps:[
  {n:"coach",t:G=>`${G.player&&G.player.name||"通"}，师傅问你一句，我们拳馆就这么几个人，以后要是得同时派好几个选手上场，够吗`},
  {n:"coach",t:"珀洛伊和珐现在在黄金虎，可是没有人会一辈子待在同一间拳馆"},
  {n:"coach",t:G=>G.F.ploy&&G.F.ploy.camp==="rival"?"珀洛伊只认在实战中赢过自己的人，而且，得亲近到她愿意听你说话才行。偶尔带她出去走走吧":"珀洛伊已经是我们的人了，好好待她就是"},
  {n:"coach",t:G=>fahRival(G)?"珐嘴巴坏，心却不硬。够亲近的话，说不定哪天她自己会说想转过来":"珐已经是我们的人了，那孩子不用担心"},
  {n:"coach",t:"我不是叫你去抢谁，只要别把拳馆的门关上就好"}]},
 {id:"fah_join",pri:4,look:"casual",bg:"camp",when:G=>(G.season||1)>=2&&G.week>=10&&(G.seen.fah_trainer||(G.season||1)>=3)&&fahRival(G)&&((G.F.fah.bond||0)>=40||(G.season||1)>=3)&&absWeek(G)>=((G.flags||{}).fahRetry||0)&&(typeof cupLetJoin!=="function"||cupLetJoin(G)),/* v1.91.256: waits for the District Cup final; from year 3 she comes whatever the closeness */steps:[
  {inject:G=>(G.flags||{}).fahAsk?[{n:"nar",t:"珐又来到拳馆门口。这次没带行李，手里拿着两串东北香肠。"},
   {n:"fah",f:"flustered",l:"casual",t:(G.cup&&G.cup.fahFree)||G.flags.fahFree?"金虎把珐的合约撕了！……现在一铢赎金都不用，你怎么说？":G.flags.fahAsk==="cash"?"珐只是路过！……那个，珐的赎金攒够了没有？":"满一个月了！……珐才没有数日子，是外婆帮忙数的"},
   {n:"fah",f:"pout",l:"casual",t:"这串是你的。别多想，珐买多了而已"}]:[
  {n:"nar",t:"星期一早上，雨刚停，拳馆门口放着一个大帆布包，包的主人蹲在旁边，假装在看天空"},
  {n:"fah",f:"flustered",l:"casual",t:"珐不是逃训练才来的……今天五点就起床，跑到雨停，才终于有勇气过来"},
  {n:"nar",t:"珐把边角湿掉的合约信封放在桌上。那双曾经对着全场高举拳套挑衅的手，现在紧紧抓着包包的带子"},
  {n:"fah",f:"sad",l:"casual",t:"在黄金虎，珐一定要赢，一定要对镜头笑，不可以说累……输的那天，好像谁都不想听到珐的声音"},
  {n:"coach",t:"在拳台上，就得打。可是下了拳台，也该有个能休息的地方，而不是全都是挑毛病的人"},
  {n:"fah",f:"sad",l:"casual",t:"珐还想当拳手，师傅。想踢出让全场惊呼的一脚……只是希望回到拳馆的时候，有人会问一声：吃饭了没"},
  {n:"nar",t:"拳馆后面的沙袋声停了，珐回头看了一眼，然后深吸一口气，直直看着经理"},
  {n:"fah",f:"flustered",l:"casual",t:"如果这里有空位，可以让珐重新开始吗？珐可以练得很苦、可以早起，连碗都可以洗……只有一个请求，希望不用一直假装没事"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"surprised",l:"casual",t:"珐姐！？你带包包来……是要跟我们一起住吗？"},...((G.cal||[]).some(c=>(c.a==="mali"&&c.b==="fah")||(c.a==="fah"&&c.b==="mali"))?[{n:"mali",f:"pout",l:"casual",t:"可是珐姐，你在拳台中间把茉莉踢倒过耶，茉莉到现在都还记得哦"},{n:"fah",f:"happy",l:"casual",t:"然后你不是爬起来，把珐的眼睛也打青了吗！算扯平啦！"}]:[{n:"fah",f:"happy",l:"casual",t:"对啊！以后不用等比赛那天了，你每天都能跟珐一起练！"}])]:[]}]},
  {choice:[
   {t:G=>(G.cup&&G.cup.fahFree)||(G.flags&&G.flags.fahFree)?"欢迎（黄金虎已解约 · 薪水 ฿1,800/周）":"欢迎（买断合约 ฿60,000 · 薪水 ฿1,800/周）",fx:G=>{const free=!!((G.cup&&G.cup.fahFree)||(G.flags&&G.flags.fahFree));if(free||G.cash>=60000){if(!free)G.cash-=60000;joinCamp(G,"fah",1800);makeProdigy(G,"B","fah");if(typeof cupMend==="function")cupMend(G);add(G,"fah","trust",8);G.flags.fahJoinedAbs=absWeek(G);}else{G.flags.fahRetry=absWeek(G)+4;G.flags.fahAsk="cash";G.seen.fah_join=false;}},
    then:[{inject:G=>G.F.fah.camp==="player"?[{n:"fah",f:"happy",l:"casual",t:"真的！？……不准再反悔了哦！珐在这里也会是原来的珐，在拳台上会笑，赢了会跳舞！"},{n:"fah",f:"flustered",l:"casual",t:"还有，房间的一面墙给珐，要贴画好的老虎，已经超过五十只了……总有一天，珐要开一家自己的泰式图腾刺青店"},{n:"nar",t:"（珐加入了诗里猜拳馆）"}]
      :[{n:"nar",t:"珐的合约买断金要 ฿60,000，黄金虎不会轻易放走明星。拳馆的资金还不够，珐说她会等，答应之后再来问"},{n:"fah",f:"pout",l:"casual",t:"没关系，珐可以等。不过别让珐等太久哦！"}]}]},
   {t:"需要时间让拳馆做准备",fx:G=>{G.flags.fahRetry=absWeek(G)+6;G.flags.fahAsk="wait";G.seen.fah_join=false;add(G,"fah","trust",2);},then:[{n:"fah",f:"pout",l:"casual",t:"可以啊！又不急！……过一个月珐再来问哦"}]}]}]},
 {id:"prodigy_intro",look:"fight",bg:"ring",when:G=>!!(G.prodigy&&G.prodigy.B)&&G.flags.fahJoinedAbs!=null&&absWeek(G)>G.flags.fahJoinedAbs,steps:[
  {n:"nar",t:"县里的拳台，黄金虎推出了新人选手，跟珐以前一样高高束起的银发，金边黑衣，面无表情，一脚踢得沙袋的铁链都在震动"},
  {n:"npc",who:"格莱教练",t:"白钰，黄金虎门生。一天练十个小时，不笑、不炫耀、不输……我会让丢下拳馆的人知道，她失去了什么"},
  {n:"fah",f:"sad",l:"casual",t:"白钰……珐还在那里的时候，那孩子一天都没得休息，也没有人约她去吃饭"},{n:"fah",f:"angry",l:"casual",t:"而且教练还叫她染成跟珐一样的银发！银发是珐的！……又不是制服"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"angry",l:"train",t:"所以是我的新对手咯……好啊。我才不会输给打得不开心的人！"}]:[]},
  {n:"nar",t:"（白钰取代珐，成为B级的头号对手）"}]},
 {id:"fah_settle",look:"casual",bg:"camp",when:G=>inCamp(G,"fah")&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+2,steps:[
  {n:"nar",t:"珐来到诗里猜拳馆的第一个星期，拳馆的吵闹程度变成了两倍"},
  {inject:G=>{const o=[];if(inCamp(G,"mali"))o.push({n:"mali",f:"angry",l:"train",t:"珐姐！那是茉莉的毛巾！"},{n:"fah",f:"happy",l:"train",t:"先拿先赢！这是黄金虎的规矩！"},{n:"kati",f:"pout",l:"train",t:"这里是诗里猜拳馆！"});
   if(hasPet(G,"turtle"))o.push({n:"fah",f:"happy",l:"casual",t:`${petName(G,"turtle")}！珐搬来一起住了哦，这下不用再偷偷带空心菜来了！`});
   o.push({n:"nar",t:"那天下午，珐在拳馆旁边给奶奶的摩托车锁螺丝，星期六班的孩子们围成一圈看着"});
   o.push({n:"fah",f:"flustered",l:"casual",t:"……在这里，没有人叫珐不要笑。真怪"});return o;}},
  {choice:[{t:"尽情笑吧，这里已经是你的家了",fx:G=>{add(G,"fah","bond",5);add(G,"fah","morale",10);},then:[{n:"fah",f:"happy",l:"casual",t:"那珐就笑到大家都受不了！"}]},
   {t:"不过不准再拿茉莉的毛巾哦",fx:G=>{add(G,"fah","bond",3);if(G.F.mali)add(G,"mali","bond",2);},then:[{n:"fah",f:"happy",l:"casual",t:"好啊～，那珐改拿卡蒂的！"}]}]}]}
);

// ===== v1.54: Ploy — hard to win over. Needs bond 60+, at least one official win over her, and year 3 (or year 2 with bond 70+) =====
const ployRival=G=>G.F.ploy&&G.F.ploy.camp==="rival";
const ployBeaten=G=>((G.h2h||{}).ploy||{}).w>0;
const ployWins=G=>((G.h2h||{}).ploy||{}).w||0;
/* v1.91.228 (Man): a manager's road to Ploy too — she respects whoever beats her; three official wins over her open the same injury arc without the bond route (from year 2) */
const ployOpen=G=>ployRival(G)&&G.F.ploy.met&&((G.cup&&G.cup.done&&(G.season||1)===G.cup.season&&absWeek(G)>=(G.cup.doneAbs||0)+2)||(G.season||1)>=3||/* v1.91.256: after the District Cup final, or from year 3, Ploy's story moves on whatever the closeness */(G.F.ploy.bond||0)>=60&&ployBeaten(G)&&((G.season||1)>=3||((G.season||1)>=2&&(G.F.ploy.bond||0)>=70))||ployWins(G)>=3&&(G.season||1)>=2);
const pv=G=>(G.flags||{}).ployV||0;
EVENTS.push(
 {id:"ploy_respect",look:"fight",bg:"ring",when:G=>(G.season||1)>=2&&G.week>=8&&ployRival(G)&&G.F.ploy.met&&(G.F.ploy.bond||0)>=50&&!ployBeaten(G),steps:[
  {n:"nar",t:"县里拳台的比赛后，珀洛伊在出口与你擦身而过，在你身旁停留了一会儿"},
  {n:"ploy",f:"angry",l:"fight",t:"你最近常来跟我说话呢……不过记住，没在拳台上打倒过我的拳馆，我是不会敞开心房的"},
  {n:"nar",t:"（珀洛伊真的只认赢过自己的人 · 需要在正式比赛中至少赢珀洛伊一次）"}]},
 {id:"ploy_injury",look:"casual",bg:"night",when:G=>ployOpen(G)&&G.week>=6&&G.week<=40&&(typeof cupLetJoin!=="function"||cupLetJoin(G)),steps:[
  {n:"nar",t:"消息传遍了市场，说珀洛伊在对练中膝盖韧带断裂，是格莱教练要她带伤继续练的缘故，医生命令她长期休养"},
  {n:"nar",t:"隔天黄金虎马上宣布，改推新人“佩查拉”上场"},
  {n:"nar",t:"县医院，长长的安静走廊上，珀洛伊一个人坐着轮椅，待在复健室门口"},
  {inject:G=>(G.s2||{}).ploy==="yes"?[{n:"ploy",f:"sad",l:"casual",t:"……明天凌晨五点，我大概没办法去跑步了"}]:[{n:"ploy",f:"sad",l:"casual",t:"……你来干什么？来看对手变得破破烂烂的样子？"}]}, /* v1.91.569: what the player answered at the end of year one is remembered here, at the cup and when she joins */
  {choice:[{t:"（什么都不说，递上她喜欢的热茶）",fx:G=>{add(G,"ploy","bond",4);add(G,"ploy","trust",4);},then:[{n:"ploy",f:"flustered",l:"casual",t:"……你还记得我喝什么茶"}]},
   {t:"因为你是我最尊敬的对手，所以我来了",fx:G=>{add(G,"ploy","trust",6);},then:[{n:"ploy",f:"sad",l:"casual",t:"尊敬……在我们拳馆，没有人会对受伤的人用这个词"}]}]},
  {fx:G=>{const f=G.F.ploy;f.injury=Math.max(f.injury||0,12);G.bookings=G.bookings.filter(b=>b.a!=="ploy"&&b.b!=="ploy");makeProdigy(G,"A","ploy");G.flags.ployV=1;G.flags.ployW=absWeek(G);if(typeof cupMend==="function")cupMend(G);}},
  {n:"nar",t:"（珀洛伊疗养中 · 黄金虎门生佩查拉取而代之，成为A级的头号对手）"}]},
 {id:"ploy_visit2",look:"casual",bg:"river",when:G=>pv(G)===1&&ployRival(G)&&absWeek(G)>=G.flags.ployW+3,steps:[
  {n:"nar",t:"傍晚的屏河边，珀洛伊膝盖戴着护具，慢慢抬腿想对着空气踢，却又坐了下去"},
  {n:"ploy",f:"sad",l:"casual",t:"我从十岁打到现在，大家都说我是为了这个而生的……膝盖要是好不了，我就什么都不剩了"},
  {choice:[{t:"你有的不只是膝盖，你还有全府最会读比赛的头脑",fx:G=>{add(G,"ploy","trust",6);add(G,"ploy","bond",3);},then:[{n:"ploy",f:"flustered",l:"casual",t:"……你夸起人来，还真是不害臊"}]},
   {t:"（坐在旁边，一起看着河水流到天黑）",fx:G=>{add(G,"ploy","bond",5);},then:[{n:"ploy",f:"sad",l:"casual",t:"……谢谢你没有说“很快就会好”，大家都那么说"}]}]},
  {fx:G=>{G.flags.ployV=2;G.flags.ployW=absWeek(G);}}]},
 {id:"ploy_visit3",look:"casual",bg:"gym",when:G=>pv(G)===2&&ployRival(G)&&absWeek(G)>=G.flags.ployW+3,steps:[
  {n:"nar",t:"星期六早上，有个拄着拐杖的人站在诗里猜拳馆的围栏外，久久看着卡蒂踢沙袋"},
  {n:"kati",f:"surprised",l:"train",t:"珀洛伊姐！？……请进来吧，外面太阳很大"},
  {n:"ploy",f:"sad",l:"casual",t:"黄金虎没有跟我续约。对格莱教练来说，受伤的人没有价值……我只是顺路来看看，打倒我的小拳馆是怎么训练的"},
  {n:"kati",f:"happy",l:"train",t:"那请靠近一点看！也请帮我挑毛病。姐姐的膝击，我到现在每次都还会想起来"},
  {fx:G=>{add(G,"ploy","bond",4);if(G.F.kati)add(G,"kati","bond",2);G.flags.ployV=3;G.flags.ployW=absWeek(G);}},
  {n:"nar",t:"珀洛伊一直看到傍晚，挑出十几处毛病，卡蒂一个不漏地全记了下来"}]},
 {id:"ploy_join",look:"casual",bg:"camp",when:G=>pv(G)===3&&ployRival(G)&&absWeek(G)>=Math.max(G.flags.ployW+2,(G.flags||{}).ployRetry||0),steps:[
  {n:"nar",t:"珀洛伊来到经理室，已经不用拐杖也能走了，不过脚还有点跛"},
  {inject:G=>(G.flags||{}).ployAsk?[{n:"ploy",f:"flustered",l:"casual",t:"跟大家谈过了吗？……不管答案是什么，我都能接受"}]:(G.s2||{}).ploy==="yes"?[{n:"ploy",f:"flustered",l:"casual",t:"去年你说这家拳馆的门为我开着……现在还开着吗？"}]:(G.s2||{}).ploy==="later"?[{n:"ploy",f:"flustered",l:"casual",t:"去年你让我想清楚……我想了整整一年"}]:[]},
  {n:"ploy",f:"flustered",l:"casual",t:"能不能让我在这里复原……不是因为软弱，而是因为这里是唯一不把我当成统计数字的地方"},
  {n:"ploy",f:"angry",l:"casual",t:"然后，等我又能打了，我会以诗里猜拳馆的名义上场……别让我后悔这个选择"},
  {choice:[
   {t:"欢迎（无须买断合约 · 薪水 ฿2,200/周）",fx:G=>{joinCamp(G,"ploy",2200);add(G,"ploy","trust",10);G.flags.ployJoinedAbs=absWeek(G);},then:[{n:"ploy",f:"happy",l:"casual",t:"……谢谢，经理"},{n:"ploy",f:"flustered",l:"casual",t:"拳馆后面的一角可以给我吗？膝盖休养的时候，我想种空心菜和辣椒……植物比人简单"},{n:"nar",t:"（珀洛伊加入了诗里猜拳馆 · 膝盖仍在休养）"}]},
   {t:"想先跟全馆的人谈谈",fx:G=>{G.flags.ployRetry=absWeek(G)+4;G.flags.ployAsk=1;G.seen.ploy_join=false;},then:[{n:"ploy",f:"sad",l:"casual",t:"……我懂。我以前是这里所有人的敌人，理所当然"}]}]}]},
 {id:"ploy_back",look:"fight",bg:"gym",when:G=>inCamp(G,"ploy")&&G.flags.ployJoinedAbs!=null&&!(G.F.ploy.injury>0),steps:[
  {n:"nar",t:"某天早上，膝盖重击沙袋的声音响遍拳馆，大家都冲了出来"},
  {n:"ploy",f:"happy",l:"fight",t:"……回来了。我的膝盖回来了！"},
  {inject:G=>inCamp(G,"kati")?[{n:"kati",f:"happy",l:"train",t:"珀洛伊姐！那今天跟我对练吧，不准放水！"},{n:"ploy",f:"angry",l:"fight",t:"放水？我的字典里没有这个词。上来吧，我的对练搭档"}]:[]},
  {fx:G=>{add(G,"ploy","morale",20);add(G,"ploy","bond",4);if(G.F.kati&&inCamp(G,"kati"))add(G,"kati","morale",8);}},
  {n:"nar",t:"（去年一整年的对手，成了拳馆的专属对练搭档）"}]}
);

// Year 2: give Fah and Ploy room between the recruitment beats and the finals.
const year2Pair=(G,a,b)=>arcYear(G,"y2")===1&&metR(G,a)&&metR(G,b)&&(G.F[a].bond||0)>=15&&(G.F[b].bond||0)>=15;
EVENTS.push(
 {id:"y2_fah_rooftop",pri:2,look:"casual",bg:"night",when:G=>arcYear(G,"y2")===1&&G.week>=6&&G.week<=16&&fahRival(G)&&metR(G,"fah"),steps:[
  {n:"nar",t:"比赛后，珐坐在旧拳馆的屋顶上，跟着庙会传来的音乐晃着腿，一发现你，就慌忙关掉手机"},
  {n:"nar",t:"她膝上摊着素描本，新的老虎还没上完墨"},
  {n:"fah",f:"sad",t:"新教练说，珐要是还打得那么开心，就换白钰上场。所以珐练了一整晚他要的招式……可是那根本不是珐"},
  {choice:[{t:"就用你原本的样子上拳台吧",fx:G=>add(G,"fah","bond",4),then:[{n:"fah",f:"happy",t:"等珐能再上台，珐要笑到全场都看得见，你等着看！"}]},{t:"哪天想换个方式练，我们拳馆的门开着",fx:G=>add(G,"fah","trust",5),then:[{n:"fah",f:"flustered",t:"讲得好像在挖珐一样……珐可什么都还没答应哦！"}]}]}]},
 {id:"y2_ploy_stands",pri:2,look:"casual",bg:"ring",when:G=>arcYear(G,"y2")===1&&G.week>=14&&G.week<=30&&ployRival(G)&&metR(G,"ploy"),steps:[
  {n:"nar",t:"比赛后，珀洛伊还坐在观众席上，场内的灯已经熄了一半，她仍在笔记本上写着新人选手们的节奏"},
  {n:"ploy",f:"sad",t:"黄金虎只问输赢，没有人问我在拳台上看到了什么……你会听吗？"},
  {choice:[{t:"听珀洛伊把分析说完",fx:G=>{add(G,"ploy","bond",4);add(G,"ploy","trust",2);},then:[{n:"ploy",f:"happy",t:"好。那我下次再带一本笔记来，不准先回去"}]},{t:"邀珀洛伊来拳馆看录像",fx:G=>add(G,"ploy","trust",5),then:[{n:"ploy",f:"flustered",t:"这么轻易就邀对手去拳馆？……好吧，只看录像哦"}]}]}]},
 {id:"y2_fah_team",pri:3,look:"casual",bg:"gym",when:G=>arcYear(G,"y2")===1&&inCamp(G,"fah")&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+5,steps:[
  {n:"nar",t:"珐在镜子前偷偷练习胜利之舞，旁边贴着从旧拳馆海报上剪下来的白钰的照片"},
  {n:"fah",f:"sad",t:"大家都说，白钰可以取代珐，好像珐只是个空出来的位置……可是现在，珐是真的在这支队伍里吧"},
  {choice:[{t:"在这里，没有人能取代你",fx:G=>{add(G,"fah","bond",5);add(G,"fah","morale",5);},then:[{n:"fah",f:"happy",t:"那珐要狠狠练，打到大家记住的是珐的名字，不是旧拳馆的名字！"}]},{t:"邀大家跟珐一起练胜利之舞",fx:G=>{add(G,"fah","trust",4);if(inCamp(G,"mali"))add(G,"mali","bond",2);},then:[{n:"nar",t:"笑声一直传到拳馆门口。丹师傅在一旁看着，最后还是跟着跳了一拍"}]}]}]},
 {id:"y2_fah_letter",pri:2,look:"casual",bg:"camp",when:G=>arcYear(G,"y2")===1&&inCamp(G,"fah")&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+11,steps:[
  {n:"nar",t:"珐的奶奶寄信到拳馆，里面是珐还是练习生的时候，第一次跟白钰对打的照片"},
  {n:"fah",f:"sad",t:"白钰是珐的训练伙伴，不是坏人……在拳台上遇到，珐会全力打。然后钟声一响，珐会约她去吃饭"},
  {n:"nar",t:"珐把照片收进拳套袋里，没有把过去留在旧拳馆"}]},
 {id:"y2_ploy_rehab",pri:3,look:"casual",bg:"gym",when:G=>arcYear(G,"y2")===1&&inCamp(G,"ploy")&&G.flags.ployJoinedAbs!=null&&absWeek(G)>=G.flags.ployJoinedAbs+2,steps:[
  {n:"nar",t:"珀洛伊比谁都早到拳馆，练习用受伤的那条腿承重。卡蒂搬来椅子，珀洛伊却摇了摇头"},
  {n:"ploy",f:"sad",t:"以前的拳馆，走路一慢，训练就会被佩查拉顶替。在这里，应该还有时间吧"},
  {inject:G=>inCamp(G,"rin")?[{n:"rin",f:"happy",t:"珀洛伊姐，我朋友普蕾是物理治疗师，她写了十二种膝盖复健动作，我做成表贴在墙上了"},{n:"ploy",f:"flustered",t:"……你朋友的字，比你漂亮"}]:[]},
  {choice:[{t:"慢慢回来就好，我们会等你",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",3);},then:[{n:"ploy",f:"flustered",t:"……“会等你”，听起来比我想的还不错"}]},{t:"休养期间，请珀洛伊帮忙拟训练计划",fx:G=>{add(G,"ploy","trust",5);add(G,"kati","morale",4);},then:[{n:"kati",f:"happy",t:"珀洛伊姐，也帮我看看膝击的时机吧！"},{n:"ploy",f:"happy",t:"可以。不过我说的话，要全部记下来"}]}]}]},
 {id:"y2_ploy_team",pri:2,look:"casual",bg:"night",when:G=>arcYear(G,"y2")===1&&inCamp(G,"ploy")&&G.flags.ployJoinedAbs!=null&&absWeek(G)>=G.flags.ployJoinedAbs+8&&!(G.F.ploy.injury>0),steps:[
  {n:"nar",t:"练习后，珀洛伊翻开比赛计划笔记的新一页，标题是“诗里猜”，卡蒂的名字和自己的名字并排写着"},
  {n:"ploy",f:"happy",t:"第一次不是为自己，而是为队伍拟计划……哪天遇上佩查拉，我想让她看看，有队伍是怎么回事"},
  {n:"kati",f:"happy",t:"我和大家都在姐姐的角落，不管输赢"}]},
 {id:"y2_cross_kati_mali",pri:2,look:"casual",bg:"market",when:G=>year2Pair(G,"kati","mali")&&G.week>=11&&G.week<=18,steps:[
  {n:"nar",t:"卡蒂约你去市场挑新拳套，同一时间茉莉拿来两张庙会门票，两个人都在等你回答"},
  {choice:[{t:"跟卡蒂去挑拳套",fx:G=>{add(G,"kati","bond",5);add(G,"mali","bond",-4);},then:[{n:"mali",f:"pout",t:"没关系哦～。茉莉可以一个人去"}]},{t:"跟茉莉去庙会",fx:G=>{add(G,"mali","bond",5);add(G,"kati","bond",-4);},then:[{n:"kati",f:"sad",t:"好……拳套我自己挑"}]}]}]},
 {id:"y2_cross_rin_fah",pri:2,look:"casual",bg:"fair",when:G=>year2Pair(G,"rin","fah")&&G.week>=19&&G.week<=26,steps:[
  {n:"nar",t:"琳约好今晚一起看对手的录像，珐这时回来，约你去看同一时间开始的庙会现场比赛"},
  {choice:[{t:"跟琳看录像",fx:G=>{add(G,"rin","bond",5);add(G,"fah","bond",-4);},then:[{n:"fah",f:"pout",t:"是哦，录影带比活生生的人重要就是了！"}]},{t:"跟珐去看比赛",fx:G=>{add(G,"fah","bond",5);add(G,"rin","bond",-4);},then:[{n:"rin",f:"sad",t:"我明白了……录像我一个人看"}]}]}]},
 {id:"y2_cross_kati_ploy",pri:2,look:"casual",bg:"cafe",when:G=>year2Pair(G,"kati","ploy")&&G.week>=27&&G.week<=34,steps:[
  {n:"nar",t:"珀洛伊约你去茶店谈比赛战术，卡蒂却打电话来，说在等你帮忙练角落配合"},
  {choice:[{t:"去找珀洛伊",fx:G=>{add(G,"ploy","bond",5);add(G,"kati","bond",-4);},then:[{n:"kati",f:"sad",t:"我可以自己练的……"}]},{t:"回去跟卡蒂练习",fx:G=>{add(G,"kati","bond",5);add(G,"ploy","bond",-4);},then:[{n:"ploy",f:"pout",t:"知道了，比赛的事我自己想"}]}]}]},
 {id:"y2_cross_fah_ploy",pri:2,look:"casual",bg:"night",when:G=>year2Pair(G,"fah","ploy")&&G.week>=35&&G.week<=42,steps:[
  {n:"nar",t:"出发前一晚，珐求你再帮她拿一会儿手靶，珀洛伊则递来比赛计划笔记，说想两个人单独谈谈"},
  {choice:[{t:"留下来陪珐练习",fx:G=>{add(G,"fah","bond",5);add(G,"ploy","bond",-4);},then:[{n:"ploy",f:"sad",t:"……那战术我自己拟"}]},{t:"去跟珀洛伊谈",fx:G=>{add(G,"ploy","bond",5);add(G,"fah","bond",-4);},then:[{n:"fah",f:"sad",t:"手靶珐自己也拿得了！……可是，珐还以为你会留下来"}]}]}]}
);

// The replacement bouts have their own exchange, including a first-fight aftermath.
const prodigyMatch=(G,b)=>G.season>=2&&PROD_PAIRS[b.a]===b.b&&inCamp(G,b.a)&&G.F[b.b];
function prodigyFightScene(G,b){if(!prodigyMatch(G,b))return null;if(b.a==="mali"||b.a==="kati"||(b.a==="fah"&&byFree(G))){if(b.a==="fah")G.seen.prod_face_fah=true;return byFightScene(G,b);}const fah=b.a==="fah",key=`prod_face_${b.a}`;const first=!G.seen[key];G.seen[key]=true;
 return fah?[
  {n:"nar",t:first?"珐从诗里猜这边走上拳台，白钰站在黄金虎那边，穿着珐曾经穿过的服装，格莱教练在拳台边盯着":"珐和白钰再次交手，这次，两人对彼此的招式都了如指掌"},
  {n:"npc",who:"白钰",t:first?"教练说，想上拳台，就要打得跟你一样":"今天我不照教练的命令，用我自己的方式打"},
  {n:"fah",f:"angry",l:"fight",t:first?"不用当什么新的珐！用白钰的样子全力打就好！":"好啊！那就来比比看，谁练得更多！"}]:[
  {n:"nar",t:first?"珀洛伊带着痊愈的膝盖走上拳台，佩查拉站在曾经属于珀洛伊的旧拳馆角落":"珀洛伊和佩查拉，再次在拳台中央面对面"},
  {n:"npc",who:"佩查拉",t:first?"他们叫我取代姐姐，可是没有人问过，我想成为谁":"上一场之后姐姐对我说的话，我全都记得。这次我准备好了"},
  {n:"ploy",f:"angry",l:"fight",t:first?"不必取代任何人，让我看看你自己的泰拳":"那就再让我看一次，你为自己而打的样子"}];}
function prodigyResultScene(G,b,win){if(!prodigyMatch(G,b))return null;const key=`prod_result_${b.a}`;if(b.a==="mali"||b.a==="kati"||G.seen[key]){const r=byResultScene(G,b,win);prodCount(G,b.a);return r;}G.seen[key]=true;prodCount(G,b.a);const fah=b.a==="fah";
 return fah?[
  {n:"nar",t:"钟声过后，珐和白钰各自在角落喘气，不久后走向彼此，碰了碰拳套"},
  {n:"fah",f:win==="A"?"happy":"sad",l:"fight",t:win==="A"?"看到没？珐没有停下笑容，也赢了！不过下一场再打一次吧，白钰":"今天是你比较强。珐回去重新练，再见面吧！"},
  {n:"npc",who:"白钰",t:"以后我用自己的名字打……谢谢你那天跟我说的话"},
  {n:"fah",f:"happy",l:"fight",t:"别板着脸了，跟我们去吃饭，诗里猜请客！"}]:[
  {n:"nar",t:"珀洛伊弯腰摸了摸自己的膝盖，然后转头看向在拳台中央等着的佩查拉"},
  {n:"ploy",f:win==="A"?"happy":"sad",l:"fight",t:win==="A"?"我回来了。不过你也打得很好，不必当我的影子":"今天我输了，可是膝盖不是借口，你是靠自己的力量赢的"},
  {n:"npc",who:"佩查拉",t:"我以为姐姐回来以后，就没有我站的地方了……现在我知道，拳台上有我们两个人的位置"},
  {n:"ploy",f:"happy",l:"fight",t:"记住，下一场我们还是对手。下了拳台再说话"}];}

// ===== v1.89.25: Baiyok leaves Golden Tiger and fights in white, unattached — she keeps coming back (visits, Fah's rematch letters, Mali's yearly grudge) · Petchara stays Golden Tiger and gets her own exchanges with Kati =====
const PROD_PAIRS={fah:"prod_B",mali:"prod_B",ploy:"prod_A",kati:"prod_A"};
const prodN=(G,a)=>((G.flags||{}).prodN||{})[a]||0;
const byPick=(G,L)=>L[((G.season||1)*3+prodN(G,"fah")+prodN(G,"mali"))%L.length];
function byFightScene(G,b){const free=byFree(G),n=prodN(G,b.a),me=b.a;G.flags=G.flags||{};
  if(me==="mali"){
    if(n===0)return free?[{n:"nar",t:"茉莉在拳台中央，第一次面对穿白衣的白钰，全场的目光都落在那件没有虎纹的衣服上"},
        {n:"mali",f:"happy",l:"fight",t:"穿白衣的白钰姐！超帅的……不过就算衣服漂亮，茉莉也不会让你哦！"},{n:"npc",who:"白钰",t:"不用让，全力来"}]
      :[{n:"nar",t:"茉莉和白钰第一次在拳台中央见面，白钰没看对手的脸，而是盯着格莱教练的角落"},
        {n:"mali",f:"angry",l:"fight",t:"茉莉在这里！看着茉莉！姐姐的对手是茉莉，不是教练！"},{n:"npc",who:"白钰",t:"……教练说你常用低扫，叫我瞄准你的腿"}];
    if(n===1)return [{n:"mali",f:"happy",l:"fight",t:"上次白钰姐都没有对茉莉笑，这次茉莉要再挑战一次！"},{n:"npc",who:"白钰",t:free?"……试试看":"教科书里没有写，在拳台上要笑"}];
    if(n===2)return [{n:"npc",who:"白钰",t:"你的影片我每晚都看……不是因为有人叫我看，是我自己想看"},{n:"mali",f:"flustered",l:"fight",t:"每、每晚都看！？茉莉会害羞啦！"}];
    return byPick(G,[
      [{n:"mali",f:"happy",l:"fight",t:"又见面了！今年茉莉带了新的低扫来哦"},{n:"npc",who:"白钰",t:free?"知道，星期天看到你在拳馆练":"知道，影片里看到了"},{n:"mali",f:"pout",l:"fight",t:"啊！好诈！"}],
      free?[{n:"npc",who:"白钰",t:"茉莉……不管输赢，今天要不要一起去吃饭？"},{n:"mali",f:"happy",l:"fight",t:"要！输的人请客哦！"}]
        :[{n:"npc",who:"白钰",t:"今天教练没来，所以我不知道该看哪里"},{n:"mali",f:"happy",l:"fight",t:"看茉莉就好啦！很简单吧！"}],
      [{n:"mali",f:"angry",l:"fight",t:"白钰姐，今天不准放水哦！"},{n:"npc",who:"白钰",t:"我没有放过水"}]]);}
  if(me==="fah"){
    if(free&&!G.flags.byWhite){G.flags.byWhite=1;return [{n:"nar",t:"白钰穿着一身纯白的服装走上拳台，没有虎纹，也没有拳馆标志，她的角落只有一条毛巾"},
        {n:"npc",who:"白钰",t:"这是我的衣服。珐，看清楚"},{n:"fah",f:"happy",l:"fight",t:"比黑色的好看多了！不过珐可不会放水！"}];}
    if(!free)return null;
    return byPick(G,[
      [{n:"npc",who:"白钰",t:"因为你，我的左踢每天多练一百下"},{n:"fah",f:"angry",l:"fight",t:"那珐每天多练两百下！"}],
      [{n:"npc",who:"白钰",t:"今天奶奶来看了，在最前排……别让我丢脸"},{n:"fah",f:"happy",l:"fight",t:"珐会让你奶奶看到最棒的比赛！"}],
      [{n:"npc",who:"白钰",t:"跟你打几次都不会腻"},{n:"fah",f:"happy",l:"fight",t:"那是因为你打得开心，是珐传染给你的！"}]]);}
  if(me==="kati"){
    if(n===0)return [{n:"nar",t:"佩查拉穿着跟珀洛伊以前一样的金边黑衣走上拳台，虎老板坐在最前排，叼着没点燃的雪茄"},
      {n:"npc",who:"佩查拉",t:"你就是珀洛伊姐的对手……我得取代姐姐的一切，包括对手"},{n:"kati",f:"angry",l:"fight",t:"我才不是谁来顶就行的位置！请用你自己的名字打！"}];
    const L=[[{n:"npc",who:"佩查拉",t:"老板说，再输给你，就要我剪头发"},{n:"kati",f:"surprised",l:"fight",t:"咦！那……我会全力打。不过比赛后，我去帮你跟虎老板说情"}],
      [{n:"npc",who:"佩查拉",t:"今年我打了二十场，每一场都以为会遇到你"},{n:"kati",f:"happy",l:"fight",t:"我也一直在等你"}]];
    if(free)L.push([{n:"npc",who:"佩查拉",t:"我看到白钰去你们拳馆练……那里是什么样的地方"},{n:"kati",f:"happy",l:"fight",t:"先赢过我，我就告诉你！"}]);
    return L[n%L.length];}
  return null;}
function byResultScene(G,b,win){const me=b.a,W=win==="A",n=prodN(G,me),free=byFree(G);
  if(me==="mali"){
    if(n===0)return W?[{n:"npc",who:"白钰",t:"……你脸上结结实实挨了反击，还笑着打，我不懂"},{n:"mali",f:"happy",l:"fight",t:"因为开心啊！下次一起笑笑看吧"}]
      :[{n:"mali",f:"sad",l:"fight",t:"输了……不过白钰姐真的好强，下次茉莉要讨回来！"},{n:"npc",who:"白钰",t:"下次……我等着"}];
    return W?(n%2?[{n:"npc",who:"白钰",t:"那记低扫，明年之前我一定找出对策"},{n:"mali",f:"happy",l:"fight",t:"那茉莉来想对策的对策！"}]
        :[{n:"npc",who:"白钰",t:free?"……谢谢你赢了，却没有瞧不起我":"又输了，教练会生气吧"},{n:"mali",f:"happy",l:"fight",t:free?"茉莉从来没有瞧不起姐姐！":"那就来我们拳馆练嘛，没有人会生气！"}])
      :(n%2?[{n:"mali",f:"happy",l:"fight",t:"白钰姐笑了！裁判举手的时候，茉莉看到了！"},{n:"npc",who:"白钰",t:"……没有笑"}]
        :[{n:"mali",f:"happy",l:"fight",t:"又输了。不过茉莉从姐姐那里偷学了两个新招！"},{n:"npc",who:"白钰",t:"要用得比我好哦"}]);}
  if(me==="fah"){if(!free)return null;
    return W?[{n:"fah",f:"happy",l:"fight",t:"珐赢了！输的人要去买烤猪肉串！"},{n:"npc",who:"白钰",t:"十串……还有，训练多加十回合"}]
      :[{n:"fah",f:"pout",l:"fight",t:"今天是你真的比较强……不过珐才没有沮丧！回去练习！"},{n:"npc",who:"白钰",t:"你教会了我享受。今天真的很开心，珐"}];}
  if(me==="kati")return W?[{n:"npc",who:"佩查拉",t:"……黄金虎不会输第二次，给我记住"},{n:"kati",f:"happy",l:"fight",t:"我会记住的，每一次我都等你"}]
    :[{n:"kati",f:"happy",l:"fight",t:"佩查拉，每次见到你，你都变得更强了呢"},{n:"npc",who:"佩查拉",t:"因为我一直在追你"}];
  return null;}
const prodCount=(G,a)=>{G.flags=G.flags||{};const P=G.flags.prodN=G.flags.prodN||{};P[a]=(P[a]||0)+1;G.flags.prodLast=absWeek(G);};

/* the night she leaves: after she has met our camp twice (or the first Fah bout), or a season after she appeared */
const byMet=G=>prodN(G,"fah")+prodN(G,"mali");
EVENTS.push(
 {id:"by_leave",pri:3,look:"casual",bg:"night",when:G=>!!(G.prodigy&&G.prodigy.B&&G.F[G.prodigy.B])&&!byFree(G)&&(G.season||1)>=2&&G.flags.fahJoinedAbs!=null
    &&(G.flags.tgAbs!=null?/* v1.91.230 (Man): inside the Golden Tiger arc she leaves only after the reckoning with Fah */!!G.flags.tgEnd&&absWeek(G)>=(G.flags.tgEndAbs||0)+3:byMet(G)>=3&&absWeek(G)>=G.flags.fahJoinedAbs+20&&absWeek(G)>=((G.flags.prodLast||0)+2)||absWeek(G)>=G.flags.fahJoinedAbs+52),steps:[ /* v1.91.228 (Man): "Baiyok left before I knew who she was" — she now needs three meetings in the ring and at least 20 weeks after her debut (a year at most) */
  {n:"nar",t:"一大早，消息就传遍了市场，说白钰练习到一半离开了黄金虎，那件金边黑衣叠得整整齐齐，放在拳台上"},
  {inject:G=>G.flags.tgEnd?[{n:"nar",t:G.flags.tgEnd==="won"?"决胜战三周后，佩查拉选择留下来当黄金虎的队长，白钰选了另一条路":"就算黄金虎赢了决胜战，白钰的决心也没有改变。佩查拉选择留下来当队长，白钰选了另一条路"},{n:"npc",who:"佩查拉",t:"（在黄金虎门口）我不会拦她。白钰跟珐打了两次，我看到她打完时的脸……她已经不想再用以前的方式赢了"}]:[]},
  {n:"npc",who:"虎老板 · 黄金虎拳馆",t:"（在拳馆门口受访）我亲手栽培的孩子……既然走了，就别想再用黄金虎的名号，爱去哪就去哪吧"},
  {n:"nar",t:"那天晚上下着小雨，诗里猜拳馆的门灯下站着一个人，高高束起的银发，一身纯白的衣服，只带着一个拳套袋"},
  {fx:G=>{G.flags.byFree=absWeek(G);fixProdigies(G);}},
  {n:"npc",who:"白钰",t:"我不是来求你们收留的……只是想告诉一个人，我今天走出来了"},
  {inject:G=>inCamp(G,"fah")?[{n:"fah",f:"surprised",l:"casual",t:"白钰！？白色的衣服……完全没有虎纹！"},{n:"npc",who:"白钰",t:"这是我第一次自己选的衣服，没有人命令我"},{n:"fah",f:"happy",l:"casual",t:"比黑色的适合你多了！"}]:[]},
  {n:"coach",t:"那以后你要在哪里练呢"},
  {n:"npc",who:"白钰",t:"早上在河边的寺院跑步、踢沙袋，下午去各家拳馆借练。这个月在昌普阿一带的拳击馆，下个月去湄林的小拳馆"},{n:"npc",who:"白钰",t:"三年的出场费我全都存着，练习的钱我自己付得起……我想学各种地方的泰拳，然后找出，哪一个才是真正属于我的"},{n:"coach",t:"这孩子，比外头那些大人还有计划"},
  {choice:[
   {t:"告诉她这里的拳台每周日早上都空着，可以来用",fx:G=>{G.flags.byRing=1;},then:[{n:"npc",who:"白钰",t:"……我会比谁都早到，把拳台收拾得比原来还干净"},{n:"coach",t:"这孩子话不多，可是说到做到，我喜欢"}]},
   {t:"干脆邀她加入诗里猜拳馆",fx:G=>{G.flags.byAsked=1;},then:[{n:"npc",who:"白钰",t:"谢谢……可是现在加入哪间拳馆，都只是换个人来命令我。我想先知道，真正属于我的泰拳是什么样子"}]},
   {t:"（默默递上一把伞）",then:[{n:"nar",t:"白钰接过伞，久久地看着它，然后微微鞠躬，消失在雨中"}]}]},
  {n:"nar",t:"（白钰离开了黄金虎 · 今后以自由选手身份，在各地拳馆练习、比赛 · 拳台上照样会遇到她）"}]});

/* visits: five story beats, then short drop-ins every ~10 weeks for as long as the save runs */
const BY_GAP=[3,6,7,8,9],BY_DROP_GAP=10;
function byVisitSteps(G){const F=G.flags,fah=inCamp(G,"fah"),mali=inCamp(G,"mali");
  const V=[
   ()=>fah&&[{n:"nar",bg:"gym",t:"早上五点半，拳馆传来踢沙袋的声音，白钰已经独自练了一个小时，鞋子整整齐齐摆在墙边"},
     {n:"fah",f:"surprised",l:"casual",t:"白钰！又在早餐前练习，跟黄金虎一样嘛。在这里要先吃饭！"},{n:"npc",who:"白钰",t:"不饿"},
     {n:"nar",t:"白钰的肚子叫了，响得整间拳馆都听得到"},{n:"fah",f:"happy",l:"casual",t:"你看！走，阿黛姨的粥在等我们"},
     ...(inCamp(G,"kati")?[{n:"kati",f:"happy",l:"casual",t:"茉莉帮你多盛一点皮蛋哦。来拳馆练习的人，一定要吃饱饱"}]:[]),
     {n:"nar",t:"白钰挺直背脊吃着粥，像在等待命令，珐用汤匙轻敲她的头，让她放松"},{n:"npc",who:"白钰",t:"……以前的拳馆，早餐十分钟，禁止说话"},
     {choice:[{t:"在这里可以说话，慢慢吃",fx:G2=>{G2.F.fah.morale=Math.min(100,(G2.F.fah.morale||0)+3);},then:[{n:"npc",who:"白钰",t:"慢慢……我不知道要吃多慢才行"},{n:"fah",f:"happy",l:"casual",t:"想聊多久，就吃多慢！"}]},
       {t:"说说看今天早上练了什么",then:[{n:"npc",who:"白钰",t:"左踢三百，右踢三百……没有人帮我数，所以我自己数"},{n:"coach",t:"明天我来帮你数"}]}]}],
   ()=>mali&&[{n:"nar",bg:"ring",t:"练习后，茉莉叉着腰站在拳台中央，对面是白钰，全馆的人都围过来看"},
     {n:"mali",f:"angry",l:"train",t:"白钰姐！我们打了那么多次，你在拳台上一次都没笑过。今天茉莉一定要让你笑出来！"},
     {n:"npc",who:"白钰",t:"笑了就能赢吗"},{n:"mali",f:"happy",l:"train",t:"不知道！不过输了也可以很开心哦。茉莉输给珐姐好多次，每次都很开心"},
     ...(fah?[{n:"fah",f:"pout",l:"casual",t:"等一下，干吗把珐扯进来！"}]:[]),
     {n:"nar",t:"用大拳套对练三回合。茉莉每次中了反击都笑着回一记低扫，白钰好几次停下动作，好像不知道该摆出什么表情"},
     {choice:[{t:"让白钰跳自己的拜师舞看看",then:[{n:"nar",t:"白钰静静站了很久，然后慢慢合起双手……那套舞既不是黄金虎的，也不是珐的。茉莉拍手拍得最大声"},{n:"npc",who:"白钰",t:"……这套，是进拳馆之前奶奶教我的"}]},
       {t:"让两个人比赛打沙袋，直到有人先笑",fx:G2=>{G2.F.mali.morale=Math.min(100,(G2.F.mali.morale||0)+5);},then:[{n:"nar",t:"第5回合，茉莉被自己的绳子绊倒，一屁股坐在地上。白钰第一次笑出声来，慌忙用手捂住嘴"},{n:"mali",f:"happy",l:"train",t:"看到了！茉莉看到了！白钰姐笑了！"}]}]}],
   ()=>[{n:"nar",bg:"camp",t:"离白钰在县里拳台的比赛还有两天，她在拳馆门口等着，手上报名表的“助手”栏还空着"},
     {n:"npc",who:"白钰",t:"规定角落一定要有人，可是我没有人……能借我一个吗？只要站着就好"},
     {choice:[{t:"派丹师傅当助手",then:[{n:"coach",t:"只站着我可办不到，我只会吼"},{n:"nar",t:"比赛当晚，丹师傅吼到嗓子都哑了。白钰判定获胜，生平第一次向自己的角落鞠躬"}]},
       ...(fah?[{t:"让珐当助手",fx:G2=>add(G2,"fah","bond",3),then:[{n:"fah",f:"happy",l:"casual",t:"包在珐身上！珐帮你拿毛巾，赢了就跳舞给你看！"},{n:"nar",t:"白钰判定输了，珐却真的跳了舞"},{n:"npc",who:"白钰",t:"输了还有人为我跳舞……真怪"}]}]:[]),
       {t:"自己站到角落",then:[{n:"nar",t:"你站在红角，站在一个不属于自己拳馆的选手身旁。回合休息时，白钰简短地问“该怎么做”，你简短地回答“用你自己的方式打”。最后一回合，她KO获胜"},{n:"npc",who:"白钰",t:"那句话……我一直在等"}]}]}],
   ()=>[{n:"nar",bg:"camp",show:[{id:"npc:tiger_boss"}],t:"金色轿车堵在拳馆门口，虎老板拿着厚厚的信封走下来。正在帮忙拿手靶的白钰，动作一下子停住了"},
     {n:"npc",who:"虎老板",t:"回来吧，白钰。出场费三倍，新的黑色服装也做好了，格莱教练我也开除了"},
     {n:"npc",who:"白钰",t:"老板开除教练不是为了我，是因为输了吧"},
     {n:"npc",who:"虎老板",t:"诗里猜拳馆还真喜欢捡我们家剩下的。珀洛伊、珐，这次连白钰也是"},
     ...(fah?[{n:"fah",f:"angry",l:"casual",t:"珐才不是剩下的！白钰也不是！"}]:[]),...(inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"虎老板还是只会说同样的话呢"}]:[]),
     {choice:[{t:"白钰不属于任何人，由她自己决定",then:[{n:"npc",who:"白钰",t:"我不回去。我要以白钰的身份打，不是老虎的名字"},{n:"nar",t:"虎老板放声大笑，把信封扔回车里，扬起一阵尘土开走了"},{n:"npc",who:"虎老板",t:"好啊！那就拳台上见，黄金虎的孩子每个都等着打倒你！"}]},
       {t:"想把人要回去，就先在拳台上赢过她吧",then:[{n:"npc",who:"虎老板",t:"哈！佩查拉，听到没！今年有事可做了"},{n:"npc",who:"白钰",t:"佩查拉不是我的敌人……不过在拳台上遇到，我不会退"}]}]},
     {n:"npc",who:"白钰",t:"……抱歉，把麻烦带到拳馆来"},{n:"coach",t:"这间拳馆从第一年就跟那个虎老板较劲到现在，早就习惯了"}],
   ()=>fah&&[{n:"nar",bg:"river",t:"拳馆后面的河边，白钰缠着一条磨得破破烂烂的白色缠手带，旁边的珐拿着一个纸袋"},
     {n:"fah",f:"flustered",l:"casual",t:"拿去！才不是特地买给你的，只是……店里刚好打折"},
     {n:"nar",t:"袋子里是一条镶金边的全新白色缠手带，边缘用小小的字绣着“白钰”"},
     {n:"npc",who:"白钰",t:"……为什么有我的名字"},{n:"fah",f:"happy",l:"casual",t:"你也不想再被人叫什么新的珐了吧。你就是白钰，只有一个"},
     {n:"npc",who:"白钰",t:"选白色，是因为什么花纹都没有，想着总有一天画上自己的花纹……这样，第一道花纹就有了"},
     {choice:[{t:"（静静坐着，让她们两个聊）",fx:G2=>add(G2,"fah","bond",3),then:[{n:"nar",t:"珐和白钰一直争到露水都下来了，争的是练习生时期谁的踢腿比较快"}]},
       {t:"问她明年最想跟谁打",then:[{n:"npc",who:"白钰",t:"珐……再来是茉莉，然后是这间拳馆的每一个人。我想一个一个输给你们，再一个一个赢回来"},{n:"fah",f:"angry",l:"casual",t:"不准赢回去！"}]}]},
     {n:"nar",t:"（白钰偶尔会顺路来拳馆，每年两次寄复仇战的信给珐）"}]];
  const D=[
   ()=>[{n:"nar",bg:"camp",t:"拳馆门口放着一袋芒果，附了一张字迹工整的纸条：“来自河边的寺院 白钰”"},{n:"coach",t:"这孩子从来不敲门，总是放下东西就走"},{fx:G2=>{for(const f of roster(G2))f.morale=Math.min(100,(f.morale||0)+2);}},{n:"nar",t:"（全员士气 +2）"}],
   ()=>[{n:"nar",bg:"camp",t:"地方报纸登了一篇“无所属的白衣选手连战连胜”的报道，照片里白钰站在拳台边，背景模模糊糊拍到了诗里猜拳馆的招牌"},
     ...(fah?[{n:"fah",f:"happy",l:"casual",t:"出名了！不过照片里怎么会有我们的招牌……啊，因为她每个星期都来这里练嘛"}]:[]),{fx:G2=>{G2.rep+=.5;}},{n:"nar",t:"（拳馆名望 +0.5）"}],
   ()=>fah&&[{n:"nar",bg:"gym",t:"下了一整夜大雨，白钰来拳馆躲雨，大家就一起看旧比赛的录像，里面也有珐和白钰还是练习生时的比赛"},
     {n:"npc",who:"白钰",t:"那场我输了……不过，那是第一次有人喊着我的名字加油，那个人就是珐"},{n:"fah",f:"flustered",l:"casual",t:"珐才不记得！"}],
   ()=>[{n:"nar",bg:"gym",t:"傍晚，白钰顺路来对练，跟拳馆选手打了三回合，回去前把手靶一副不漏地放回原位"},{n:"npc",who:"白钰",t:"谢谢你们借我拳台，下次我会自己带冰块来"},
     ...(mali?[{n:"mali",f:"happy",l:"train",t:"下次也带冰淇淋来嘛！"}]:[])],
   /* v1.91.428 (Man): Baiyok's everyday side — a second-hand film camera, a menu she can't choose from, a bicycle she never learned to ride */
   ()=>[{n:"nar",bg:"camp",t:"白钰带着跳蚤市场买来的二手底片相机顺路过来，对着蜷在沙袋上睡觉的猫看了很久，才终于按下快门"},
     {n:"npc",who:"白钰",t:"第十七张。照片背面我还是全都写了编号……不过现在数的不是踢腿，是照片"},
     ...(fah?[{n:"fah",f:"happy",l:"casual",t:"干吗拍猫！拍珐啊，珐比较帅吧！"},{n:"npc",who:"白钰",t:"猫不会动，你一直在动"}]:[]),
     {n:"nar",t:"回去之前，白钰在拳馆门口夹了一张照片，拍的是中间破了的旧手靶，夕阳正好从那个破洞照进来"}],
   ()=>[{n:"nar",bg:"food",t:"巷口的船面店，白钰在菜单看板前僵了好久，后面三个人都先点完了"},
     {n:"npc",who:"白钰",t:"在黄金虎，每一餐都有人帮我盛好，我从来没自己选过"},
     ...(mali?[{n:"mali",f:"happy",l:"casual",t:"那白钰姐，闭上眼睛随便指一个吧～。指到什么就吃什么！"},{n:"nar",t:"白钰闭着眼睛指到的是细面牛血汤粉，吃完一整碗，在小本子上写：“好吃。自己选的（茉莉帮忙指）”"}]
       :[{n:"nar",t:"结果白钰点了跟前面那个人一样的，吃完一整碗，在小本子上写：“好吃。下次自己选”"}])],
   ()=>fah&&[{n:"nar",bg:"camp",t:"星期天傍晚，珐抓着拳馆旧脚踏车的后座，白钰在坐垫上浑身僵硬"},
     {n:"npc",who:"白钰",t:"小时候，我每天早上都追着拳馆的皮卡跑，从来没有人让我骑脚踏车"},
     {n:"fah",f:"happy",l:"casual",t:"看前面！不要看脚！珐扶着，不会放手的！"},
     {n:"nar",t:"珐在广场一半的地方就放了手。白钰没发现，一个人骑到围栏边，回头时露出了谁都没见过的表情"},
     {n:"npc",who:"白钰",t:"……骗子"},{n:"fah",f:"happy",l:"casual",t:"你会骑了嘛！珐的奶奶也是这样骗珐的！"}]];
  let k=F.byV||0;
  if(k<V.length){while(k<V.length){const s=V[k]();k++;if(s){F.byV=k;F.byNext=absWeek(G)+(BY_GAP[k]||BY_DROP_GAP);return s;}}}
  const d=F.byD||0;for(let i=0;i<D.length;i++){const s=D[(d+i)%D.length]();if(s){F.byV=Math.max(k,V.length);F.byD=d+i+1;F.byNext=absWeek(G)+BY_DROP_GAP;return s;}}
  F.byNext=absWeek(G)+BY_DROP_GAP;return [{n:"nar",t:"白钰天亮前来用拳台，在任何人起床之前就回去了"}];}
EVENTS.push(
 {id:"by_visit",pri:2,look:"casual",bg:"gym",when:G=>byFree(G)&&!!(G.prodigy&&G.F[G.prodigy.B])&&G.F[G.prodigy.B].camp!=="player"&&absWeek(G)>=(G.flags.byNext!=null?G.flags.byNext:G.flags.byFree+BY_GAP[0])&&!(G.F[G.prodigy.B].injury>0),
  steps:[{inject:G=>byVisitSteps(G)},{fx:G=>{delete G.seen.by_visit;}}]});

/* v1.89.27: Petchara stays Golden Tiger — she becomes its captain, keeps an eye on Kati, takes the boss's anger, and sends Kati a challenge letter every year */
const PC_GAP=[0,6,7,8],PC_DROP_GAP=11;
function pcVisitSteps(G){const F=G.flags,kati=inCamp(G,"kati"),ploy=inCamp(G,"ploy");
  const V=[
   ()=>[{n:"nar",bg:"market",t:"正午，虎老板在市场中央为新招牌揭幕。整面都是佩查拉的照片，下面写着“黄金虎 · 队长”"},
     {n:"npc",who:"虎老板",t:"（对着话筒）谁来谁走都无所谓！黄金虎只要有佩查拉一个就够了！"},
     {n:"nar",t:"佩查拉在太阳底下对着镜头笑了快两个小时，满脸是汗，拳馆里却没有一个人递给她一杯水"},
     ...(kati?[{n:"kati",f:"sad",l:"casual",t:"那种笑我见过……跟第一年的珀洛伊姐一模一样"}]:[]),
     ...(ploy?[{n:"ploy",f:"sad",l:"casual",t:"那块招牌以前是我的脸……每场活动都这样站在太阳底下，从来没有人问过我一句撑不撑得住"}]:[]),
     {choice:[{t:"买瓶冰水给佩查拉",mem:{ploy:"我在那个拳馆的时候，从来没有人为我这么做过……我替佩查拉谢谢你",kati:"佩查拉姐跟我说有人给她送了水。我一听就知道是谁"},then:[{n:"nar",t:"佩查拉一口气喝完整瓶，赶在老板回头前把空瓶藏进了拳套袋里"},{n:"npc",who:"佩查拉",t:"……谢谢，别跟任何人说"}]},
       {t:"走过去，那是他们拳馆的事",nk:1,then:[{n:"coach",t:"这样就好，各家拳馆有各家的事……不过，那孩子的脸我记住了"}]}]}],
   ()=>kati&&[{n:"nar",bg:"camp",t:"天亮前，拳馆后面的小山坡上，有人拿着小本子躲在草丛后，金边黑衣露出了一半"},
     {n:"kati",f:"surprised",l:"train",t:"佩查拉！？你是来偷看我练习的吗"},{n:"npc",who:"佩查拉",t:"老板叫我来记录你在练什么"},
     {n:"kati",f:"happy",l:"train",t:"那下来靠近一点看不就好了！在山坡上看不到脚啦"},
     {n:"nar",t:"佩查拉犹豫了很久，才下来站在拳台边，把卡蒂踢的每一招都记了下来。可是卡蒂失手跌倒时，她忍不住笑了出来"},
     {n:"npc",who:"佩查拉",t:"……你每天都这样练。跌倒了，也有人陪着一起笑"},
     {choice:[{t:"邀佩查拉一起踢一回合手靶",fx:G2=>{const k=G2.F.kati;k.morale=Math.min(100,(k.morale||0)+3);},then:[{n:"nar",t:"两个人轮流踢丹师傅拿的手靶，踢到满身大汗。丹师傅抱怨手臂要断了，却一直没把手靶放下"},{n:"npc",who:"佩查拉",t:"别跟老板说，我跟敌人一起练习"},{n:"kati",f:"happy",l:"train",t:"我不是敌人，是对手！"}]},
       {t:"告诉佩查拉，想记什么都行，我们拳馆没有秘密",then:[{n:"npc",who:"佩查拉",t:"没有秘密的拳馆……在我们拳馆，连吃饭都要得到允许"}]}]}],
   ()=>prodN(G,"kati")>=1&&[{n:"nar",bg:"market",t:"星期一的早市，虎老板在咖啡店门口大骂佩查拉，声音大到整个市场的人都回头看"},
     ...(ploy&&byFree(G)?[{n:"npc",who:"虎老板",t:"又输给小拳馆的孩子！珀洛伊走了，白钰走了，下一个是你吗！"},{n:"npc",who:"佩查拉",t:"我哪里都不会去，老板"}]:ploy?[{n:"npc",who:"虎老板",t:"又输给那个小馆的丫头！珀洛伊已经走了，下一个就是你吗！"},{n:"npc",who:"佩查拉",t:"我哪里都不会去，老板"}]:[{n:"npc",who:"虎老板",t:"又输给那个小馆的丫头！你知道我在你身上花了多少钱吗！"},{n:"npc",who:"佩查拉",t:"……对不起，老板。"}]),/* v1.91.600: he only names the ones who have really left */
     ...(kati?[{n:"kati",f:"angry",l:"casual",t:"虎老板！佩查拉打得非常好，我都差点输了！"}]:[]),
     {choice:[{t:"走上前说，胜败是拳台上的常事",then:[{n:"npc",who:"虎老板",t:"诗里猜拳馆少来教训我！"},{n:"nar",t:"老板跺着脚走了。佩查拉静静站了一会儿，然后向你微微低头"}]},
       {t:"邀佩查拉一起吃早餐",then:[{n:"nar",t:"佩查拉摇摇头，肚子却咕噜一声，整间店都听见了。"},{n:"npc",who:"佩查拉",t:"……我们馆得先跑完十公里才有早饭吃。今天我还没跑完。"}]}]}],
   ()=>(ploy||kati)&&[{n:"nar",bg:"river",t:ploy?"庙会之后，河边的雨树下，佩查拉在等珀洛伊":"庙会之后，河边的雨树下，佩查拉在等卡蒂"},
     ...(ploy?[{n:"npc",who:"佩查拉",t:"珀洛伊姐……离开以后，你幸福吗"},{n:"ploy",f:"sad",l:"casual",t:"幸福。可是也会痛，因为那里的每个人，都曾经是我的队友"},
         {n:"npc",who:"佩查拉",t:"我不能走。拳馆还有十一个练习生，得有人带她们晨跑。我走了，就没有人照顾那些孩子"},{n:"ploy",f:"happy",l:"casual",t:"那你是比我更好的队长。我连练习生有几个人都没数过"}]
       :[{n:"npc",who:"佩查拉",t:"你想过换拳馆吗？"},{n:"kati",f:"happy",l:"casual",t:"没有，因为这间拳馆是我的家"},
         {n:"npc",who:"佩查拉",t:"我也不换。还有十一个练习生，需要有人带她们晨跑"},{n:"kati",f:"happy",l:"casual",t:"那佩查拉就是你们拳馆的心脏呢"}]),
     {n:"nar",t:"（佩查拉以队长身份留在黄金虎 · 每年都会寄挑战书给卡蒂）"}]];
  const D=[
   ()=>kati&&[{n:"nar",bg:"camp",t:"拳馆门口夹着一张纸条：“下次我有对付你回旋踢的办法了 — 佩查拉”，角落用孩子的字迹补了一句：“佩查拉姐姐练了一整晚哦”"},{n:"kati",f:"happy",l:"casual",t:"那边拳馆的练习生又偷偷来通风报信了！"}],
   ()=>[{n:"nar",bg:"fair",t:"星期六晚上的庙会，佩查拉带着十几个黄金虎的练习生，一个个让她们排队买点心。一看到诗里猜拳馆的人，她就摆出凶巴巴的脸，手上却还拿着棉花糖"}],
   ()=>byFree(G)&&[{n:"nar",bg:"market",t:"市场里流传一个消息，说佩查拉和白钰，虽然其中一个已经离开拳馆，却还偷偷在河边的寺院一起练习"},{n:"coach",t:"那个老板大概还不知道吧，可别说出去"}]];
  let k=F.pcV||0;
  if(k<V.length){while(k<V.length){const s=V[k]();k++;if(s){F.pcV=k;F.pcNext=absWeek(G)+(PC_GAP[k]||PC_DROP_GAP);return s;}}}
  const d=F.pcD||0;for(let i=0;i<D.length;i++){const s=D[(d+i)%D.length]();if(s){F.pcV=Math.max(k,V.length);F.pcD=d+i+1;F.pcNext=absWeek(G)+PC_DROP_GAP;return s;}}
  F.pcNext=absWeek(G)+PC_DROP_GAP;return [{n:"nar",t:"早上五点就听到黄金虎的哨声，佩查拉又带着练习生，从诗里猜拳馆门口跑了过去"}];}
EVENTS.push(
 {id:"pc_visit",pri:2,look:"casual",bg:"market",when:G=>{const id=G.prodigy&&G.prodigy.A,f=id&&G.F[id];if(!f||f.camp!=="rival"||(G.season||1)<2)return false;G.flags=G.flags||{};
    if(G.flags.pcNext==null)G.flags.pcNext=absWeek(G)+(G.flags.ployW!=null&&absWeek(G)-G.flags.ployW>6?0:6);return absWeek(G)>=G.flags.pcNext&&!(f.injury>0);},
  steps:[{inject:G=>pcVisitSteps(G)},{fx:G=>{delete G.seen.pc_visit;}}]});

// Year 4: Pailin, Ploy's older sister, brings Vector Gym to the province.
// Year 5 closes the main story. From year 6 Pailin returns every year (free mode) and her lines follow the year and the record.
const vecRec=(G,s)=>((G.vecRec||{})[s==null?(G.season||1):s])||{w:0,l:0};
const vecAll=G=>Object.values(G.vecRec||{}).reduce((a,r)=>({w:a.w+(r.w||0),l:a.l+(r.l||0)}),{w:0,l:0});
const vecPick=(G,arr)=>{const k=(G.season||1)-(G.arcs&&G.arcs.vector||1)-(vecLeg(G)?2:1);return arr[((k%arr.length)+arr.length)%arr.length];}; /* v1.91.249: counted from the arc, not the calendar */
EVENTS.push(
 {id:"y4_pailin_arrive",pri:3,look:"fight",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===1&&G.week>=3&&!!G.F.pailin,steps:[
  {n:"nar",t:"从曼谷来的黑紫色面包车停在府里的拳台前，先下来的是一个穿黑色大衣的女人，后面跟着搬比赛分析摄影机的工作人员"},
  {n:"pailin",f:"happy",t:"我是派琳，维克特拳馆的负责人。我们每个阶段都运用运动科学……不过数字从来没有替我们上场打过。到最后，还是需要有勇气站上拳台的人"},
  {inject:G=>G.F.ploy&&G.F.ploy.met?[{n:"ploy",f:"surprised",t:"派琳姐姐……你不是说过，再也不回清迈了吗"},{n:"pailin",f:"angry",t:"我回来，是想知道妹妹成长了多少，珀洛伊"}]:[{n:"kati",f:"angry",t:"诗里猜拳馆接受挑战。不过选手可不是小白鼠哦"},{n:"pailin",f:"happy",t:"挺会说的嘛。那就在拳台上证明吧"}]},
  {n:"nar",t:"派琳的名字不到一个星期就出现在A级排名上，维克特拳馆的第一封挑战书也送到了诗里猜"}]},
 {id:"y4_pailin_sister",pri:2,look:"casual",bg:"river",when:G=>vecLeg(G)&&arcYear(G,"vector")===1&&G.week>=17&&G.seen.y4_pailin_arrive&&!!G.F.ploy?.met,steps:[
  {n:"nar",t:"珀洛伊在手机上打开一张旧照片，是姐姐搬去曼谷之前，十几岁的派琳在帮妹妹缠手带"},
  {n:"ploy",f:"sad",t:"姐姐以前每场比赛都站在我的角落。可是进了大拳馆以后，她开始把人当成数字来谈……是真的变了，还是只是害怕输，我还不知道"},
  {choice:[{t:"让珀洛伊自己去跟姐姐谈",fx:G=>add(G,"ploy","trust",4),then:[{n:"ploy",f:"happy",t:"对，这件事得由我自己去问姐姐，不是让谁来替我决定"}]},{t:"告诉她，在拳台上，珀洛伊不必当姐姐的影子",fx:G=>add(G,"ploy","bond",4),then:[{n:"ploy",f:"angry",t:"我会用我的方式打，让姐姐亲眼看到"}]}]}]},
 {id:"y4_pailin_warning",pri:2,look:"casual",bg:"camp",when:G=>vecLeg(G)&&arcYear(G,"vector")===1&&G.week>=34&&G.seen.y4_pailin_arrive,steps:[
  {n:"nar",t:"曼谷来的消息：维克特拳馆明年会再回来，还会带着派琳亲自从地方拳馆挑选的选手"},
  {n:"pailin",f:"angry",t:"今年只是来看看实力，明年我会把奈特和维嘉也带来。到时候就看诗里猜跟不跟得上了"},
  {n:"kati",f:"angry",t:"我们拳馆不会逃，明年拳台上见"}]}
);

// Year 5: Vector comes back with a full team. The technology is useful; the conflict is the
// gym treating provincial fighters as test subjects. The arc resolves before the year ends.
EVENTS.push(
 {id:"y5_vector_arrive",pri:3,look:"casual",bg:"camp",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=3&&!!G.F.vector_A,steps:[
  {inject:G=>G.seen.y4_pailin_arrive?[{n:"nar",t:"年初，派琳说到做到地回来了。这次她亲自走进诗里猜拳馆的大门，身后跟着一个穿黑紫色训练服、拿着厚厚文件夹的女人"},{n:"pailin",f:"happy",t:"我说过会回来的吧。今年的维克特是全员到齐"}]:[{n:"nar",t:"从曼谷来的黑紫色面包车停在诗里猜拳馆门口，一个穿黑色大衣的女人带着工作人员走了进来"},{n:"pailin",f:"happy",t:"我是派琳，珀洛伊的姐姐，也是维克特拳馆的负责人。今年我是来看看，诗里猜拳馆有多能打的"}]},
  {n:"npc",who:"梅莎 · 维克特的星探",t:"你好，我是梅莎，以前是维克特的选手，现在是星探，寻找地方上有潜力的选手，邀请她们参加我们的运动科学计划。交通费和健康检查费都由我们负担"},
  {n:"kati",f:"pout",t:"可是为什么申请书上，“实验参与者”的字比“选手”还大"},
  {n:"pailin",f:"angry",t:"准确的数据能让选手更安全。可是要做到准确，就需要愿意让我们测量一切的人"},
  {choice:[{t:"想先看看合约和选手的权利",fx:G=>{add(G,"kati","trust",4);G.flags.vectorContract=1;},then:[{n:"npc",who:"梅莎",t:"……我明白了。其实，有一页连我自己都希望你们能看一看"}]},{t:"告诉她，我们拳馆自己做决定，选手不是小白鼠",fx:G=>{add(G,"kati","bond",4);G.rep+=.5;},then:[{n:"kati",f:"happy",t:"我以诗里猜拳馆的名义上台"}]}]}]},
 {id:"y5_vector_fighters",pri:2,look:"fight",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=9&&!!G.F.vector_B,steps:[
  {n:"nar",t:"维克特拳馆的记者会上，A级的奈特和B级的维嘉正式亮相，两人都穿着黑紫色大衣，背后的屏幕不停播着心跳曲线"},
  {n:"npc",who:"奈特 · A级",t:"我来自乌汶的小拳馆。用了分析仪器以后，我才第一次看到，以前的师傅没时间教我的那些错误"},
  {n:"npc",who:"维嘉 · B级",t:"我喜欢数据。可是机器警告该休息的时候，拳馆却说继续练……没有人看那个数字"},
  {n:"nar",t:"两人的名字都登上了今年的赛程，维克特拳馆的挑战书又陆续寄到诗里猜"}]},
 {id:"y5_vector_contract",pri:3,look:"casual",bg:"night",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=18&&G.seen.y5_vector_arrive,steps:[
  {n:"nar",t:"梅莎带着新合约回来，有一行用红笔圈了起来：“选手离开后，拳馆仍可继续保留选手的身体数据”"},
  {n:"npc",who:"梅莎",t:"我一直以为，带地方上的孩子去曼谷是在帮她们。可是也有孩子测试结果一差，名字马上就被删掉……我不想在没说清楚这件事的情况下，再邀请任何人了"},
  {n:"pailin",f:"angry",t:"那条规定是我定的。如果它会伤害选手，就得由我来改……不过别以为我会因此停止为胜利而战"},
  {inject:G=>inCamp(G,"rin")?[{n:"rin",f:"angry",t:"数据对战术真的有帮助。不过数据的主人应该是选手，不是拳馆"}]:[{n:"kati",f:"angry",t:"身体是上场的人自己的，不属于任何拳馆"}]},
  {choice:[{t:"请梅莎修改合约，让选手自己决定",fx:G=>{G.flags.vectorEthics=1;add(G,"rin","trust",5);},then:[{n:"npc",who:"梅莎",t:"谢谢你，那句话我会转告派琳"}]},{t:"提醒府里的选手们注意合约条款",fx:G=>{G.flags.vectorEthics=2;G.rep+=1;},then:[{n:"kati",f:"angry",t:"我们拳馆不会叫任何人不准去哪里，只是希望大家先知道，自己签的是什么"}]}]}]},
 {id:"y5_vector_challenge",pri:2,look:"casual",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=36&&G.seen.y5_vector_fighters,steps:[
  {n:"nar",t:"年底，维克特抱着一叠厚厚的报告书回到府里的拳台。派琳宣布，靠统计预测对了几乎所有的比赛结果"},
  {n:"pailin",f:"happy",t:"几乎所有，对。没能预测到的那部分，才是我现在还亲自上场的理由"},
  {n:"kati",f:"happy",t:"那拳台上，还是有数字不懂的事呢"},
  {inject:G=>G.h2h&&((G.h2h.vector_A||{}).w||(G.h2h.vector_B||{}).w)?[{n:"npc",who:"奈特",t:"我输给过你们一次。数字没有告诉我，你们能在回合中途那样改变战术"}]:[{n:"npc",who:"维嘉",t:"下次再遇上，我想打一场不用担心赛后检查结果会让名字被删掉的比赛"}]}]},
 {id:"y5_vector_resolve",pri:3,look:"casual",bg:"hall",when:G=>vecLeg(G)&&arcYear(G,"vector")===2&&G.week>=41&&G.seen.y5_vector_contract,steps:[
  {n:"nar",t:"年末决战前夜，梅莎在维克特的角落旁贴了新公告：“选手有权停止检查、停止训练，并带走自己的数据”"},
  {n:"npc",who:"维嘉",t:"派琳当着大家的面撕了旧合约。现在我们可以自己选比赛，也可以自己选休息日了"},
  {n:"pailin",f:"sad",t:"我以为只要赢，一切自然就会变得正确。其实，如果上场的人没有选择的权利，再好的数据也会被用错"},
  {inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"happy",t:"派琳姐姐……这才是我认识的姐姐"},{n:"pailin",f:"happy",t:"感动还太早了，珀洛伊。我还没赢过你呢"}]:[{n:"kati",f:"happy",t:"这样打起来，才有意思"}]},
  {n:"pailin",f:"angry",t:"不过记住，维克特不会就这样永远回曼谷。明年、后年，每一年都会回来挑战诗里猜，直到赢过你们为止"},
  {n:"coach",t:"啊哈哈，拳馆有宿敌了。那我们也得每年练得更狠才行"}]}
);

// Year 6 onward (free mode): Pailin returns every year. Lines follow the year, last year's record and who is in camp.
EVENTS.push(
 {id:"vector_annual_return",annual:true,pri:2,look:"casual",bg:"camp",when:G=>vecPost(G)&&G.week>=5&&!!G.F.pailin,steps:[
  {inject:G=>{const y=G.season,last=vecRec(G,y-1),all=vecAll(G);
    const open=vecPick(G,[`第${y}年  同一辆黑紫色面包车又停在拳馆门口，这次奈特和维嘉比工作人员先下车，各自拿着自己修改过的训练计划`,
      `第${y}年  第一个月都还没过，黑紫色信封就照例摆在拳馆门口，里面是派琳亲笔写的挑战书`,
      `第${y}年  派琳早上五点就到了诗里猜拳馆，在跑道边等着，不像来下战书，倒像是来一起练习的`,
      `第${y}年  维克特拳馆在清迈开了一间小分馆，门口招牌写着“选手复健中心 · 开放所有拳馆使用”`]);
    const rec=last.w+last.l===0?"去年你们一场都没接受我的挑战，今年可别想逃"
      :last.w>last.l?`前年诗里猜赢了维克特 ${last.w} 场，我每一场都记着。今年轮到我讨回来了`
      :last.w<last.l?`前年维克特赢了 ${last.l} 场，该不会诗里猜拳馆已经没斗志了吧`
      :"去年刚好平手。我讨厌没有答案的数字，今年一定分出胜负";
    const out=[{n:"nar",t:open},{n:"pailin",f:last.w>last.l?"angry":"happy",t:rec}];
    if(all.w+all.l>=6)out.push({n:"npc",who:"梅莎",t:`目前历年总成绩，诗里猜赢 ${all.w} 负 ${all.l} ……派琳把这个数字贴在床头呢`});
    out.push(inCamp(G,"ploy")?{n:"ploy",f:"happy",t:vecPick(G,["姐姐，比去年来得还早呢","今年姐姐头发变长了。不过拳头应该还是一样重吧","派琳姐姐，今年下战书之前，先在我们拳馆吃个饭吧","记录姐姐泰拳的新笔记本，我已经准备好了"])}
      :{n:"kati",f:"happy",t:vecPick(G,["我们接受挑战。不过要让大家照计划休息哦","又来啦！……好吧，我也一直在等着","今年我们拳馆变强很多哦，请不要大意","诗里猜拳馆随时准备好了"])});
    return out;}}]},
 {id:"vector_annual_plan",annual:true,pri:2,look:"casual",bg:"hall",when:G=>vecPost(G)&&G.week>=28&&!!G.F.vector_B,steps:[
  {inject:G=>[{n:"nar",t:vecPick(G,["中期决战前，维克特寄来了奈特和维嘉的比赛录像，想交换看看我们拳馆的训练计划","维克特的研究员惠勒博士，把新的恢复研究结果寄到诗里猜拳馆，希望交换训练数据","维嘉一个人顺路来到拳馆，递来维克特的训练计划文件夹，说也想看看我们的计划","奈特直接打电话来，说想在中期决战前交换比赛录像，还说派琳知道，也没有反对"])}]},
  {choice:[{t:"先征得选手同意，再交换训练数据",fx:G=>roster(G).forEach(f=>add(G,f.id,"trust",2)),then:[{inject:G=>inCamp(G,"rin")?[{n:"rin",f:"happy",t:"大家都同意的数据，才真的有用"}]:[{n:"kati",f:"happy",t:"是大家自己选的，这样就放心了"}]}]},{t:"计划各自收好，拳台上见",fx:G=>roster(G).forEach(f=>add(G,f.id,"morale",4)),then:[{n:"npc",who:"奈特",t:"好啊，我也比较喜欢在拳台上看真本事"}]}]}]},
 {id:"vector_annual_letter",annual:true,pri:1,look:"casual",bg:"night",when:G=>vecPost(G)&&G.week>=46&&(G.seenY||{}).vector_annual_return===G.season,steps:[
  {inject:G=>{const r=vecRec(G),y=G.season;const body=r.w+r.l===0?"今年在拳台上一次都没碰上，真可惜。明年我会更早寄挑战书"
     :r.w>r.l?`今年诗里猜赢了维克特 ${r.w} 对 ${r.l} 我承认。不过第 ${y+1} 年我会带着新计划回来`
     :r.w<r.l?`今年维克特赢了 ${r.l} 对 ${r.w} 可别就这样没力了。第 ${y+1} 年，我想遇到比现在更强的诗里猜`
     :`今年平手 ${r.w} 对 ${r.l} 第 ${y+1} 年，一定要有人赢`;
    return [{n:"nar",t:"年底，一封黑紫色信封的信送到拳馆，锐利工整的字迹，谁都认得出来"},{n:"pailin",f:"happy",t:body},
      ...(inCamp(G,"ploy")?[{n:"ploy",f:"happy",t:"姐姐写的信，又比往年更长了……明年，等你来"}]:[])];}}]}
);
function vectorFightScene(G,b){const op=G.F[b.b];if(arcYear(G,"vector")<1||!op||!op.lab||b.vc==="fin")return null;G.seenY=G.seenY||{};
  const key="vector_face_"+op.id,first=G.seenY[key]!==G.season;G.seenY[key]=G.season;const y=G.season||1,late=arcYear(G,"vector")>=3;
  if(op.id==="pailin")return [{n:"nar",t:first?(late?`第${y}年  派琳穿着新的黑紫色服装走上拳台，欢呼声立刻响起，因为大家都知道，这是一年一度的大战`:"派琳穿着黑紫色服装走上拳台，看都没看分析屏幕，直直盯着诗里猜的角落"):"派琳同一年里再次挑战诗里猜拳馆，严厉的笑容依旧"},
    {n:"pailin",f:"angry",l:"fight",t:b.a==="ploy"?(first?(late?"珀洛伊，今年我也不会手下留情，上来吧！":"珀洛伊，别躲在拳馆的名字后面，让我看看你的泰拳！"):"上次那样还不够，我想再看一次你打拳"):(first?(late?`第${y}年  次了，你还没输腻啊……开玩笑的，来吧！`:"数据说我会赢，不过我想亲眼确认"):"上一场的节奏我全都记下来了，上来吧！")},
    {n:b.a,f:"angry",l:"fight",t:b.a==="ploy"?"我用自己的名字打。姐姐，好好看着":"诗里猜拳馆准备好了"}];
  return [{n:"nar",t:first?`维克特拳馆的选手穿着黑紫色服装走上拳台，背后的屏幕显示着动作曲线： ${G.F[b.a].name}`:`${op.name} 再次对上诗里猜，这次分析屏幕在钟声响起前就熄了`},
    {n:"npc",who:op.name,t:op.id==="vector_A"?(first?"你的影片我每一回合都看过了。不过要怎么打，上了拳台才决定":"这次我不只看图表，还要用自己的眼睛读你"):(first?"昨天机器叫我休息，我就休息了。今天我准备好了":"数据会帮忙，可是最后的答案在拳套里")},
    {n:b.a,f:"angry",l:"fight",t:"那就在拳台上互相测量吧"}];}
function vectorResultScene(G,b,win){const op=G.F[b.b];if(arcYear(G,"vector")<1||!op||!op.lab)return null;G.seenY=G.seenY||{};
  G.vecRec=G.vecRec||{};const R=G.vecRec[G.season]=G.vecRec[G.season]||{w:0,l:0};if(win==="A")R.w++;else if(win==="B")R.l++;
  const key="vector_result_"+op.id;if(G.seenY[key]===G.season)return null;G.seenY[key]=G.season;
  if(op.id==="pailin")return [{n:"nar",t:"终场钟声响起，派琳摘下一只拳套，主动穿过拳台，走向对手"},
    {n:"pailin",f:win==="A"?"surprised":"happy",l:"fight",t:b.a==="ploy"?(win==="A"?"珀洛伊……你真的用自己的泰拳赢了我":"今天输了，不代表你就结束了。再回来跟我打"):(win==="A"?"好啊！今天我输了，不过明年我会更强":"不准停止练习，我想遇到更强的你")},
    {inject:G=>b.a==="ploy"?[{n:"ploy",f:"happy",l:"fight",t:"明年再见，姐姐。这次下了拳台，也说说话吧"}]:[{n:b.a,f:"happy",l:"fight",t:"接受挑战，明年再会"}]}];
  return [{n:"nar",t:"比赛后，维克特的选手自己摘下心率带，来跟诗里猜的选手碰拳套"},
    {n:"npc",who:op.name,t:win==="A"?"今天被你读透了。新的数据，得从这场开始":"今天是我赢。不过我不认为下一场你还会用同样的打法"},
    {n:b.a,f:"happy",l:"fight",t:"再见面吧，一样要全力以赴"}];}

// ===== v1.55: character cards (round 1) — earned in play, collected in an album, each one replays a side story =====
const CARD_R={N:{s:1,c:"#9aa3b5"},R:{s:2,c:"#4a9be0"},SR:{s:3,c:"#c46be0"},SSR:{s:4,c:"#f2c94c"}};
const CARDS={
 k_n1:{c:"kati",r:"N",t:"贴满胶带的沙袋",hint:"卡蒂首胜",bg:"gym",need:G=>(G.F.kati.rec||{}).w>=1,steps:[
  {n:"nar",t:"拳馆最旧的沙袋，用胶带补了十七个地方"},{n:"kati",f:"happy",l:"train",t:"每个补丁我都记得。这个是十二岁时踢破的，这个是爷爷说我可以上拳台的那天"},
  {n:"kati",f:"flustered",l:"train",t:"今天，我第一次在经理带领下赢了……得去找胶带来贴第十八个了"}]},
 k_r1:{c:"kati",r:"R",t:"半夜一点的海南鸡饭",hint:"与卡蒂的亲密度到达“好朋友”",bg:"night",need:G=>(G.F.kati.bond||0)>=40,steps:[
  {n:"nar",t:"半夜一点，只有市场前的海南鸡饭店还开着，卡蒂连点了两盘大份的"},{n:"kati",f:"happy",l:"casual",t:"爷爷常在比赛后带我来这家店，不管输赢都一样。他说，先吃饱，再去想别的"},
  {n:"kati",f:"flustered",l:"casual",t:"……这是我和爷爷的秘密小店，现在多了一个成员。不准跟任何人说哦"}]},
 m_n1:{c:"mali",r:"N",t:"第一个花环",hint:"茉莉来拳馆两周",bg:"camp",need:G=>inCamp(G,"mali")&&(G.flags.maliInAbs!=null?gameWeek(G)-G.flags.maliInAbs>=2:true)&&G.week>=6,steps:[
  {n:"nar",t:"佛日早上，经理桌上放着一个茉莉花环，编得又密又漂亮，不像新手的手艺"},{n:"mali",f:"flustered",l:"casual",t:"是茉莉编的！五岁起就跟妈妈学，家里每天早上都在寺庙前编来卖"},
  {n:"mali",f:"happy",l:"casual",t:"这个不是卖的，是免费的！……接下来是丹师傅和卡蒂姐的，还有架子上猜师傅的份"}]},
 m_r1:{c:"mali",r:"R",t:"老家打来的视频通话",hint:"与茉莉的亲密度到达“好朋友”",bg:"camp",need:G=>(G.F.mali.bond||0)>=40,steps:[
  {n:"nar",t:"手机屏幕上挤着三个孩子的脸，齐声大喊：“茉莉姐姐赢了吗！？”"},{n:"mali",f:"happy",l:"casual",t:"赢了哦！奖金汇给妈妈了，不准全部拿去买零食哦！"},
  {n:"mali",f:"flustered",l:"casual",t:"（把手机递给你）……弟弟妹妹说想跟经理打招呼，还问你是不是真的很好，茉莉说是最好的"}]},
 r_n1:{c:"rin",r:"N",t:"黑色笔记本",hint:"琳入馆",bg:"gym",need:G=>inCamp(G,"rin"),steps:[
  {n:"nar",t:"琳的黑色笔记本摊开放在拳台边的椅子上，每一行都密密麻麻写满数字"},{n:"rin",f:"flustered",l:"casual",t:"禁止阅读！……好吧，只能看一页。这一页是卡蒂最近三十天的踢腿统计"},
  {n:"rin",f:"happy",l:"casual",t:"在以前的拳馆就开始记录了，可是从来没有人说想看……谢谢你感兴趣"}]},
 r_r1:{c:"rin",r:"R",t:"第三杯咖啡",hint:"与琳的亲密度到达“好朋友”",bg:"cafe",need:G=>(G.F.rin.bond||0)>=40,steps:[
  {n:"nar",t:"寺庙附近的小咖啡店，琳点了当天的第三杯美式咖啡"},{n:"rin",f:"happy",l:"casual",t:"第一杯用来清醒，第二杯用来分析，第三杯……"},
  {n:"rin",f:"flustered",l:"casual",t:"……第三杯没有统计上的理由。只是想跟眼前的人，再多坐一会儿"}]},
 p_n1:{c:"ploy",r:"N",t:"珀洛伊的左膝",hint:"与珀洛伊首次对战",bg:"backstage",need:G=>{const h=(G.h2h||{}).ploy;return !!h&&(h.w+h.l+h.d)>=1;},steps:[
  {n:"nar",t:"第一次对上的比赛之后，珀洛伊在选手休息室角落，给左膝缠着贴布"},{n:"ploy",f:"angry",l:"fight",t:"看什么……这左膝我练了十年，中过的人都忘不了"},
  {n:"ploy",f:"flustered",l:"fight",t:"诗里猜拳馆的吧……明年派更强的孩子来。赢得太轻松，我不喜欢"}]},
 p_r1:{c:"ploy",r:"R",t:"拳台后的热茶",hint:"与珀洛伊的亲密度到达“好朋友”",bg:"river",need:G=>(G.F.ploy.bond||0)>=40,steps:[
  {n:"nar",t:"体育馆后面的河边，珀洛伊把保温瓶里的茶倒进两个杯子，没看这边，递来了一杯"},{n:"ploy",f:"happy",l:"casual",t:"乌龙茶。每天早上练习前，妈都会泡给我……住进拳馆以后，就自己泡了"},
  {n:"ploy",f:"flustered",l:"casual",t:"……不是特地泡你的份，只是泡多了。喝吧"}]},
 f_n1:{c:"fah",r:"N",t:"贴图十张",hint:"珐开始传讯息给你",bg:"night",need:G=>G.F.fah.met&&(G.F.fah.bond||0)>=15,steps:[
  {n:"nar",t:"半夜两点，手机连震十下，全都是生气的猫咪贴图"},{n:"fah",f:"angry",l:"casual",t:"为什么不回！珐都传了十张！"},
  {n:"fah",f:"flustered",l:"casual",t:"……只是想知道你睡了没，没什么事。晚安！不准梦到珐哦！"}]},
 f_r1:{c:"fah",r:"R",t:"河边的吸血鬼",hint:"与珐的亲密度到达“好朋友”",bg:"river_night",need:G=>(G.F.fah.bond||0)>=40,steps:[
  {n:"nar",t:"万圣节的夜晚，珐戴着塑胶吸血鬼牙，在码头边踢水玩"},{n:"fah",f:"happy",l:"casual",t:"小时候，珐的生日只有奶奶和珐两个人。奶奶八点就想睡了，珐就扮成鬼，一个人继续庆祝！"},
  {n:"fah",f:"flustered",l:"casual",t:"……今年有人陪珐坐着。这样的话，说不定不用再扮鬼了"}]}};

/* v1.88 funny-condition cards — helpers read the fight log (G.cal holds our camp's bouts) */
const funCal=(G,id)=>(G.cal||[]).filter(c=>!id||c.a===id).slice().sort((x,y)=>(x.absWeek||0)-(y.absWeek||0));
const funKO1=(G,id)=>funCal(G,id).filter(c=>c.res==="W"&&/KO/.test(c.type||"")&&(c.cards||[]).length===1).length;
const funCount=(G,id,r)=>funCal(G,id).filter(c=>c.res===r).length;
function funStreak(G,id,r){let best=0,cur=0;for(const c of funCal(G,id)){if(c.res===r){cur++;best=Math.max(best,cur);}else cur=0;}return best;}
const funByOne=(G,id)=>funCal(G,id).filter(c=>c.res==="W"&&!/KO/.test(c.type||"")&&(c.cards||[]).length&&Math.abs(c.cards.reduce((s,x)=>s+x[0]-x[1],0))===1).length;
Object.assign(CARDS,{
 x_kati_r1:{c:"kati",r:"R",t:"第1回合就结束，粿条还没煮好",hint:"卡蒂第1回合KO胜2次",bg:"local",need:G=>funKO1(G,"kati")>=2,steps:[{"n":"nar","t":"第1回合的钟声余音都还没散，对手就已经在帆布上听十秒读数了。拳台前卖粿条的阿姨，面才煮到一半"},{"n":"npc","who":"拳台前卖粿条的阿姨","t":"上一场第1回合，这一场又是第1回合！我说你啊，打久一点嘛，阿姨都没时间做生意"},{"n":"kati","f":"flustered","l":"fight","t":"对不起，阿姨！……那我来帮忙煮面，当作收操"},{"n":"nar","t":"那天晚上，观众吃的是冠军煮的粿条。汤有点咸，可是谁都不敢说"}]},
 x_kati_sr1:{c:"kati",r:"SR",t:"输了五次的对手来信",hint:"战胜同一对手5次",bg:"night",need:G=>Object.values(G.h2h||{}).some(h=>h.w>=5),steps:[{"n":"nar","t":"一封字迹潦草的信寄到拳馆，收件人写着“给让我放弃泰拳的诗里猜拳馆”"},{"n":"nar","t":"“我输给你们拳馆五次，所以改行开船面店了，赚得比打泰拳还多。有空来吃，算你们半价……不过不准在店里比赛”"},{"n":"kati","f":"flustered","l":"casual","t":"有点过意不去……不过船面我一定去吃"},{"n":"coach","t":"听说那家店的客人，比我们比赛的观众还多"}]},
 x_mali_r1:{c:"mali",r:"R",t:"全馆的特辣青木瓜沙拉庆功",hint:"茉莉5连胜",bg:"food",need:G=>funStreak(G,"mali","W")>=5,steps:[{"n":"mali","f":"happy","l":"casual","t":"五连胜！茉莉来做青木瓜沙拉给大家庆祝哦。辣椒跟比赛场数一样，五根！"},{"n":"nar","t":"茉莉的“五根”，是五把朝天椒。丹师傅吃了第一口，整整三分钟没说话"},{"n":"coach","t":"……水，谁去，拿水来"},{"n":"mali","f":"flustered","l":"casual","t":"冠军一定要能吃辣！……不过经理可以吃不辣的哦，茉莉偷偷做了一盘"}]},
 x_mali_n1:{c:"mali",r:"N",t:"安慰派对",hint:"拳馆4连败",bg:"night",need:G=>inCamp(G,"mali")&&funStreak(G,null,"L")>=4,steps:[{"n":"nar","t":"四连败。拳馆静到听得见壁虎叫，这时茉莉把烤肉火锅拖到了广场中央"},{"n":"mali","f":"happy","l":"casual","t":"新规则！输的人吃第一块肉，赢的人帮输的人烤肉……现在没有人赢，所以茉莉来烤！"},{"n":"nar","t":"夜深了，广场还传来笑声，再也没有人提起输掉的比赛"}]},
 x_rin_r1:{c:"rin",r:"R",t:"照计划的1分",hint:"琳以1分之差判定获胜",bg:"local",need:G=>funByOne(G,"rin")>=1,steps:[{"n":"nar","t":"裁判宣布结果，琳以1分之差判定获胜，全馆的人这才松了一口气"},{"n":"rin","f":"happy","l":"fight","t":"跟计划一样。为了保存体力，我计算好要赢1分"},{"n":"coach","t":"那为什么第5回合手在发抖"},{"n":"rin","f":"flustered","l":"fight","t":"……那是演技，为了让对手大意。这个问题我不再回答了"}]},
 x_rin_sr1:{c:"rin",r:"SR",t:"第十五卷录影带",hint:"琳在馆期间看完15名对手的录像",bg:"night",need:G=>inCamp(G,"rin")&&Object.keys(G.scoutAbs||{}).length>=15,steps:[{"n":"nar","t":"半夜两点，录像室的灯还亮着，琳坐在十五卷录影带和十五本笔记中间"},{"n":"rin","f":"happy","l":"casual","t":"第十五卷了。我找到规律了：这个府的选手，全都会在左踢之前眨眼"},{"n":"rin","f":"flustered","l":"casual","t":"……除了你。你看我的时候会眨眼，我还不知道那代表什么。不过一定会找出答案"}]},
 x_ploy_r1:{c:"ploy",r:"R",t:"猫让她抱了",hint:"珀洛伊在馆期间凑齐4只宠物（包括猫）",bg:"camp",need:G=>inCamp(G,"ploy")&&(G.pets||[]).length>=4&&(G.pets||[]).some(p=>p.k==="cat"),steps:[{"n":"nar","t":G=>`拳馆有四只宠物了，今天早上， ${petIntro(G,"cat")} 走过每个人身边，然后若无其事地跳到珀洛伊腿上`},{"n":"ploy","f":"flustered","l":"casual","t":"……别动。谁动我打谁"},{"n":"nar","t":"珀洛伊一动不动坐了两个小时，整个晨练都错过了，连丹师傅都不敢叫她"},{"n":"ploy","f":"happy","l":"casual","t":"好暖……你拍照了吧。也传给我，不准放到任何地方"}]},
 x_ploy_r2:{c:"ploy",r:"R",t:"才没有紧张",hint:"珀洛伊以诗里猜拳馆选手身份赢得冠军战",bg:"final",need:G=>(G.cal||[]).some(c=>c.a==="ploy"&&c.tier==="final"&&c.res==="W"),steps:[{"n":"nar","t":"腰带系上了珀洛伊的腰，观众起立鼓掌，珀洛伊却面无表情地站着"},{"n":"ploy","f":"happy","l":"fight","t":"才没有紧张。这种赢法，我经历过好多次了"},{"n":"nar","t":"可是走下拳台时，珀洛伊撞了一下角柱，还小声跟柱子道歉"},{"n":"ploy","f":"flustered","l":"fight","t":"……你什么都没看到，懂吗"}]},
 x_fah_n1:{c:"fah",r:"N",t:"没有赢家，珐暴怒",hint:"珐以诗里猜拳馆选手身份打成平手",bg:"local",need:G=>funCount(G,"fah","D")>=1,steps:[{"n":"nar","t":"裁判举起两个人的手，平手。珐在拳台中央气得直跺脚"},{"n":"fah","f":"angry","l":"fight","t":"平手是什么！？珐听不懂！那奖牌给谁！烤鸡给谁！"},{"n":"coach","t":"烤鸡一人分半只"},{"n":"fah","f":"happy","l":"fight","t":"……半只也行，不过珐要鸡腿！"}]},
 x_fah_r1:{c:"fah",r:"R",t:"珐没有哭",hint:"珐3连败",bg:"night",need:G=>funStreak(G,"fah","L")>=3,steps:[{"n":"nar","t":"三连败。珐一整个傍晚都不见人影，最后被发现躲在沙袋后面，把脸埋在膝盖里"},{"n":"fah","f":"pout","l":"casual","t":"珐没有哭！只是灰尘跑进眼睛！这间拳馆灰尘很多！"},{"n":"nar","t":"你什么都没说，在她旁边坐下，珐慢慢把头靠到你的肩上"},{"n":"fah","f":"flustered","l":"casual","t":"……明天可以加练吗？两倍。还有，不准告诉别人珐坐在这里"}]}});
// v1.90 (hidden): regional champions — an R card the first time the camp beats each of them in the visit duel
const RG_DUEL_W=(G,c)=>!!(G.region&&(G.region.duelWon||{})[c]);
Object.assign(CARDS,{
 rg_baibua_r:{c:"baibua",r:"R",rg:1,t:"最后的碗盘",hint:"拜布顺路来访时赢下对决",bg:"kitchen",need:G=>RG_DUEL_W(G,"baibua"),steps:[
  {n:"nar",t:"夜深了，大家都各自去睡，厨房却还有水声，拜布一个人在洗最后一堆碗盘"},
  {n:"baibua",f:"happy",l:"casual",t:"不用帮忙没关系，洗着洗着很开心呢……我们拳馆，吃饭的只有我和爸爸两个人"},
  {n:"baibua",f:"flustered",l:"casual",t:"碗盘这么多，表示这间拳馆有很多人住在一起呢……好不想回去哦"}]},
 rg_tabtim_r:{c:"tabtim",r:"R",rg:1,t:"安慰奖",hint:"塔婷顺路来访时赢下对决",bg:"night",need:G=>RG_DUEL_W(G,"tabtim"),steps:[
  {n:"tabtim",f:"happy",l:"casual",t:"输了当然要有安慰奖啊！今晚经理要带我去吃烤肉火锅"},
  {n:"nar",t:"那天晚上，全馆围着烤肉火锅，塔婷把烤得最好的那块肉，比谁都先放进经理的盘子"},
  {n:"tabtim",f:"flustered",l:"casual",t:"……别想太多哦，那块只是有点焦而已，啊哈哈"}]},
 rg_alicia_r:{c:"alicia",r:"R",rg:1,t:"没有镜头的五分钟",hint:"艾丽西亚顺路来访时赢下对决",bg:"camp",need:G=>RG_DUEL_W(G,"alicia"),steps:[
  {n:"nar",t:"赞助商的摄影团队一路跟到拳馆门口，艾丽西亚抓住经理的手腕，把人拉进办公室，锁上了门"},
  {n:"alicia",f:"flustered",l:"casual",t:"嘘——！……Five minutes, please。给我五分钟，不会被任何人拍到的五分钟"},
  {n:"alicia",f:"happy",l:"casual",t:"输给小拳馆，是我人生第一次。好奇怪，完全不会不甘心……Don't get me wrong"}]},
 rg_chaba_r:{c:"chaba",r:"R",rg:1,t:"修好的围栏",hint:"查芭顺路来访时赢下对决",bg:"gymdusk",need:G=>RG_DUEL_W(G,"chaba"),steps:[
  {n:"nar",t:"夕阳落到查芭修完一整排的围栏后面，查芭坐在木材堆上休息，什么都没说"},
  {n:"nar",t:"经理在旁边坐下，查芭没看这边，把水瓶滑了过来"},
  {n:"chaba",f:"happy",l:"casual",t:"……这间拳馆，跑得很快"},
  {n:"chaba",f:"flustered",l:"casual",t:"这围栏还能撑十年……是不是真的，你来看就知道"}]}});
function cardCheck(G){if(G&&(G.casual||G.demo))return []; /* v1.91.578: the demo opened with seven card windows in a row */ /* v1.91.418 (Man): no story cards in Quick Mode */G.cards=G.cards||{};const got=[];for(const id in CARDS){if(G.cards[id])continue;const C=CARDS[id];if(C.g)continue;try{if(C.need(G)){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};got.push(id);G.dust=(G.dust||0)+5;}}catch(e){}}return got;}


// v1.60: cards round 3 — festival nights and the first pet
Object.assign(CARDS,{
 f_pet:{c:"kati",r:"N",t:"第一位毛茸茸的成员",hint:"迎来第一只宠物",bg:"camp",need:G=>(G.pets||[]).length>=1,steps:[
  {n:"nar",t:"某天早上，卡蒂起床后，发现新来的拳馆成员蜷在晾着的缠手带上睡觉"},
  {n:"kati",f:"pout",l:"casual",t:"那是我的缠手带！……好吧，今天给你，不过明天要还我哦"},
  {n:"coach",t:"猜师傅那时候，这间拳馆的广场上全是猫狗。老师傅说过，动物愿意待的拳馆，就是心地善良的拳馆"},
  {n:"kati",f:"happy",l:"casual",t:"那我们拳馆，又变回善良的拳馆了呢……经理，我去买它的饭碗"}]},
 f_ny:{c:"kati",r:"R",t:"屋顶上的一发烟火",hint:"全馆一起跨年",bg:"rooftop",need:G=>(G.flags.fc_ny||0)>=1,steps:[
  {n:"nar",t:"铁皮屋顶还留着白天太阳的余温，清迈城的灯火在远处闪烁"},
  {n:"kati",f:"happy",l:"casual",t:"小时候，爷爷每年都抱着我爬上来看烟火，说这里是拳馆的贵宾席"},
  {n:"kati",f:"flustered",l:"casual",t:"爷爷不在的那一年，我一个人坐在这里……好安静"},
  {n:"nar",t:"她转过头的那一刻，一发烟火刚好绽放成金色"},
  {n:"kati",f:"happy",l:"casual",t:"今年不安静了，贵宾席坐满了"}]},
 f_kt:{c:"kati",r:"R",t:"第八层花瓣",hint:"与拳馆伙伴在屏河放水灯",bg:"loy_night",need:G=>(G.flags.fc_kt||0)>=1||!!G.seen.loykrathong,steps:[
  {n:"nar",t:"卡蒂的香蕉叶水灯，七层花瓣整整齐齐，可是第八层总是比水灯先漂走"},
  {n:"kati",f:"pout",l:"casual",t:"我这样折了十年，第八层一次都没粘牢过"},
  {n:"kati",f:"sad",l:"casual",t:"爷爷说，第八层是给还没来的人的，让它先漂过去等着"},
  {n:"kati",f:"flustered",l:"casual",t:"……今年，它刚好漂到经理那边去了呢。哈、哈，好巧哦"}]},
 f_sk:{c:"kati",r:"R",t:"拳馆门口的水战",hint:"与拳馆众人欢度泼水节",bg:"songkran",need:G=>(G.flags.fc_sk||0)>=1||!!G.seen.songkran,steps:[
  {n:"nar",t:"卡蒂埋伏在沙袋后面，双手抱着全馆最大的水桶"},
  {n:"kati",f:"happy",l:"casual",t:"嘘——，经理，丹师傅要来了。我要泼师傅水，今年一定要成功！"},
  {n:"coach",t:"卡蒂，我看到了。那么大一个桶，沙袋后面哪藏得住"},
  {n:"nar",t:"下一秒，卡蒂和经理就都被丹师傅的水管喷得浑身湿透"},
  {n:"kati",f:"surprised",l:"casual",t:"好诈！师傅用水管！……经理，你笑什么，你也湿透了耶！"}]}});

// v1.63: cards round 3 — the big moments (SR/SSR), full hearts and birthdays
const wonTitle=(G,id)=>Object.values(G.champ||{}).includes(id)||(G.titles||[]).some(t=>Object.values(t.champ||{}).includes(id));
const bdGot=(G,id)=>!!(G.bday&&G.bday[id])||!!(G.seenY&&G.seenY["bday_"+id]);
Object.assign(CARDS,{
 e_champ:{c:"kati",r:"SSR",t:"爷爷照片前的腰带",hint:"夺得府冠军",bg:"camp",need:G=>wonTitle(G,"kati")||wonTitle(G,"mali"),steps:[
  {n:"nar",t:"那天深夜，大家都睡着了，猜师傅照片的供桌前，只点着一根蜡烛"},
  {n:"nar",t:"冠军腰带就摆在那里，旁边是爷爷开馆那天画的腰带铅笔画，像得让人起鸡皮疙瘩"},
  {n:"kati",f:"sad",l:"casual",t:"爷爷……我带来了。来得有点晚，对不起"},
  {n:"kati",f:"flustered",l:"casual",t:"经理怎么也起来了……没关系，一起坐吧。爷爷一定也想看看，是谁陪我把它带回家的"},
  {n:"coach",t:"（黑暗中，丹师傅一直靠在门边）……阿猜，你看到没，你孙女做到了"},
  {n:"kati",f:"happy",l:"casual",t:"这间拳馆，已经不是爷爷一个人的拳馆了，是我们大家的……也是经理的"}]},
 e_beatploy:{c:"ploy",r:"SR",t:"天才输的那天",hint:"在正式比赛中打倒珀洛伊",bg:"ring",need:G=>(G.flags.beat_ploy||0)>=1,steps:[
  {n:"nar",t:"拳台后的选手休息室，珀洛伊慢慢拆着缠手带。黄金虎没有一个人敢靠近，只有卡蒂走过去，默默帮她拆另一只手"},
  {n:"ploy",f:"sad",l:"fight",t:"……诗里猜拳馆的经理，来看输掉的人吗"},
  {n:"ploy",f:"happy",l:"fight",t:"别那种表情，我没有不甘心。真奇怪……反而很痛快"},
  {n:"ploy",f:"happy",l:"fight",t:"从十二岁起，大家就跟我说不能输。今晚我输了，可是世界并没有结束"},
  {n:"ploy",f:"flustered",l:"fight",t:"帮我告诉那孩子，下一次的我，不是不能输的天才，而是真心想赢她的对手"}]},
 e_fahjoin:{c:"fah",r:"SR",t:"银发搬家记",hint:"珐转入诗里猜拳馆",bg:"camp",need:G=>inCamp(G,"fah"),steps:[
  {n:"nar",t:"珐在诗里猜拳馆的第一天，搬来三个包包，两个装衣服，另一个装发胶和水枪"},
  {n:"fah",f:"happy",l:"casual",t:"珐的房间在哪！……这里？好小！……不过窗户看得到山。OK，就这里了！"},
  {n:"fah",f:"flustered",l:"casual",t:"在黄金虎，珐总是一个人吃饭，教练说明星选手不要跟任何人亲近"},
  {n:"fah",f:"flustered",l:"casual",t:"在这里，大家一起吃饭，还会抢煎蛋卷……珐喜欢这样，不准跟别人说哦"},
  {n:"fah",f:"happy",l:"casual",t:"银发是珐的！谁敢学着染，珐就踢谁！……经理例外，可以染"}]},
 e_ployjoin:{c:"ploy",r:"SR",t:"在诗里猜的第一杯茶",hint:"珀洛伊转到诗里猜拳馆疗养",bg:"camp",need:G=>inCamp(G,"ploy"),steps:[
  {n:"nar",t:"第一天天亮前，珀洛伊比谁都早起，拄着拐杖慢慢走到拳馆的小厨房烧水"},
  {n:"ploy",f:"happy",l:"casual",t:"你也起得早……这是我妈让我带来的乌龙茶，一起喝？"},
  {n:"ploy",f:"sad",l:"casual",t:"在黄金虎，早上五点是跑十公里的时间，不是泡茶的时间。我都忘了，早晨可以这么安静"},
  {n:"ploy",f:"flustered",l:"casual",t:"谢谢你收留我……不是当作天才，而是当作一个受伤的人"},
  {n:"ploy",f:"happy",l:"casual",t:"膝盖好了以后，我来带卡蒂练习，当作房租"}]},
 h_kati:{c:"kati",r:"SR",t:"可以叫你的名字吗",hint:"与卡蒂的亲密度到达 ♥ Lv.11",bg:"night",need:G=>(G.F.kati.bond||0)>=100,steps:[
  {n:"nar",t:"某天晚上，傍晚练习结束后，传来轻轻的敲门声。卡蒂把门推开一点，露出半张脸，脸颊比练习时还红"},
  {n:"kati",f:"flustered",l:"casual",t:"经理……可以拜托你一件事吗"},
  {n:"kati",f:"flustered",l:"casual",t:G=>`只有我们两个人的时候，我可以叫你“${G.player.name}”吗？……叫经理的话，有点太远了`},
  {n:"kati",f:"happy",l:"casual",t:G=>`${G.player.name} …${G.player.name} ……嗯，叫了以后，心跳怪怪的。我先去睡了！`}]},
 h_mali:{c:"mali",r:"SR",t:"真的寄出去的信",hint:"与茉莉的亲密度到达 ♥ Lv.11",bg:"camp",need:G=>(G.F.mali.bond||0)>=100,steps:[
  {n:"nar",t:"茉莉递来一个信封，还没封口，封面写着“给妈妈”"},
  {n:"mali",f:"flustered",l:"casual",t:"寄出去之前可以帮我看看吗？怕有写错字……不，不对。茉莉是想给经理看"},
  {n:"nar",t:"“妈妈，茉莉过得很好。这间拳馆里，有个人让茉莉觉得，自己多了一个家。总有一天，会带那个人去见妈妈”"},
  {n:"mali",f:"happy",l:"casual",t:"最后一段不准改哦！……因为是真心想那样写的"}]},
 h_rin:{c:"rin",r:"SR",t:"X的值",hint:"与琳的亲密度到达 ♥ Lv.11",bg:"night",need:G=>(G.F.rin.bond||0)>=100,steps:[
  {n:"nar",t:"琳把第十三本统计笔记放在你面前，最后一页只有一道算式，画了两条底线"},
  {n:"rin",f:"flustered",l:"casual",t:"还记得“X = ?”那道式子吗，我解出来了。"},
  {n:"rin",f:"flustered",l:"casual",t:G=>`X = ${G.player.name} ……明明有更好的条件，我却还留在这间拳馆，唯一的理由，就是这个变数`},
  {n:"rin",f:"flustered",l:"casual",t:"我验算了十七次，没有误差……现在不用回答，这份数据没有有效期限"}]},
 h_ploy:{c:"ploy",r:"SR",t:"叫我珀洛伊就好",hint:"与珀洛伊的亲密度到达 ♥ Lv.11",bg:"river",need:G=>(G.F.ploy.bond||0)>=100,steps:[
  {n:"nar",t:"黄昏的屏河边，珀洛伊丢出一颗扁石头，在水面上刚好跳了七下"},
  {n:"ploy",f:"happy",l:"casual",t:"大家都叫我珀洛伊姐、天才珀洛伊、珀洛伊队长……没有人只叫我珀洛伊"},
  {n:"ploy",f:"flustered",l:"casual",t:"你能叫叫看吗？……就叫“珀洛伊”"},
  {n:"ploy",f:"happy",l:"casual",t:"……嗯，这样就好。比我得过的任何外号都好"}]},
 h_fah:{c:"fah",r:"SR",t:"真正的雨后天空",hint:"与珐的亲密度到达 ♥ Lv.11",bg:"camp",need:G=>(G.F.fah.bond||0)>=100,steps:[
  {n:"nar",t:"雨刚停，珐跑过来，地还湿着，就拉着你的手臂到拳馆广场中央"},
  {n:"fah",f:"happy",l:"casual",t:"你看！双彩虹！妈妈说过，跟谁一起看到双彩虹，就能跟那个人一直在一起"},
  {n:"fah",f:"flustered",l:"casual",t:"……才不是珐编的！妈妈真的说过！……大概一半是真的"},
  {n:"fah",f:"happy",l:"casual",t:"所以不准逃哦。珐跟你一起看到彩虹了，照妈妈的规矩，你得一直跟珐在一起"}]},
 b_kati:{c:"kati",r:"R",t:"插一根蜡烛的椰香饼",hint:"庆祝卡蒂生日",bg:"camp",need:G=>bdGot(G,"kati"),steps:[
  {n:"nar",t:"桌上放着一小盘椰香饼，正中央只插了一根蜡烛，因为蛋糕来不及准备"},
  {n:"kati",f:"happy",l:"casual",t:"爷爷每年也都是这样在椰香饼上插蜡烛。小时候我还以为，大家生日都是吹椰香饼的"},
  {n:"kati",f:"flustered",l:"casual",t:"我要许愿了哦……我不会说，不过里面也有经理"}]},
 b_mali:{c:"mali",r:"R",t:"寄回老家的第二块蛋糕",hint:"庆祝茉莉生日",bg:"camp",need:G=>bdGot(G,"mali"),steps:[
  {n:"nar",t:"茉莉切开自己的生日蛋糕，急急忙忙把最大的一块包进盒子"},
  {n:"mali",f:"happy",l:"casual",t:"这块要寄给家里的弟弟妹妹，寄邮局两天就到，应该还没坏……大概吧"},
  {n:"mali",f:"flustered",l:"casual",t:"这块是经理的，草莓最多的地方哦，是茉莉挑的～"}]},
 b_rin:{c:"rin",r:"R",t:"没有记录的生日",hint:"庆祝琳生日",bg:"cafe",need:G=>bdGot(G,"rin"),steps:[
  {n:"nar",t:"琳盯着手里的礼物看了超过十秒，对什么都马上做决定的她来说，长得异常"},
  {n:"rin",f:"surprised",l:"casual",t:"我没跟任何人说过生日……你怎么知道的，数据是从哪里泄漏的"},
  {n:"rin",f:"flustered",l:"casual",t:"……不用说。今天我会归类为“好日子”，画上两条底线"}]},
 b_ploy:{c:"ploy",r:"R",t:"珀洛伊的新年",hint:"庆祝珀洛伊生日",bg:"temple",need:G=>bdGot(G,"ploy"),steps:[
  {n:"nar",t:"珀洛伊的生日正好是元旦，大家都忙着庆祝新年，从出生到现在，没有人记得过"},
  {n:"ploy",f:"surprised",l:"casual",t:"……你记得？1月1日，大家都会忘记，有些年连我自己也是"},
  {n:"ploy",f:"happy",l:"casual",t:"今年我会真的当成自己的生日，不是别人的假日。谢谢"}]},
 b_fah:{c:"fah",r:"R",t:"银发万圣节",hint:"庆祝珐生日",bg:"market",need:G=>bdGot(G,"fah"),steps:[
  {n:"nar",t:"珐的生日是万圣节，她扮成银发魔女，走遍市场分糖果"},
  {n:"fah",f:"happy",l:"casual",t:"今天是珐的日子！全世界都为了珐变装庆祝！……不是？算了，反正珐是这么想的"},
  {n:"fah",f:"flustered",l:"casual",t:"你送的礼物，珐会收进特别的盒子……别想太多哦，那个盒子里只有一样东西而已"}]}});

// ===== v1.57: when the camp gets rich, funny little disasters eat some of the money =====
const DRAIN_MIN=70000;
const drainAmt=G=>Math.max(3000,Math.round(Math.min(20000,G.cash*.12)/100)*100);
const drainOk=(G,salt)=>G.cash>=DRAIN_MIN&&G.week>=4&&absWeek(G)>=(((G.flags||{}).drainWk)||0)+5&&srand(G,salt)<.35;
const drainPay=(G,mul)=>{const a=Math.round(drainAmt(G)*mul/100)*100;G.cash-=a;G.flags.drainWk=absWeek(G);return a;};
const DRAINS=[
 {id:"drain_cat",need:G=>hasPet(G,"cat"),steps:G=>[{n:"nar",t:`${petIntro(G,"cat")} 追着飞蚁，一头扑向拳馆的新电视，屏幕裂成蜘蛛网，猫却坐着舔爪子，好像什么事都没发生过`},{n:"coach",t:"……这台电视，我才刚付第一期分期付款"}],cul:G=>petName(G,"cat")},
 {id:"drain_rooster",need:G=>hasPet(G,"rooster"),steps:G=>[{n:"nar",t:`${petIntro(G,"rooster")} 从拳馆溜出去，闯进市场前的海南鸡饭店，把挂着展示的白斩鸡啄得整排掉下来`},{n:"npc",who:"海南鸡饭店老板娘",t:"活鸡跟白斩鸡打起来了！谁要负责啊！"}],cul:G=>petName(G,"rooster")},
 {id:"drain_roof",need:G=>inCamp(G,"kati"),steps:G=>[{n:"nar",t:"轰！卡蒂踢沙袋踢得太用力，挂钩脱落，沙袋冲破铁皮屋顶，掉到隔壁人家"},{n:"kati",f:"flustered",l:"train",t:"我、我只是试试昨天师傅教的踢法！没想到这么有用！"}],cul:G=>"卡蒂"},
 {id:"drain_banquet",need:G=>true,steps:G=>[{n:"nar",t:"丹师傅办了猜师傅时代的门生同学会，订了十桌中式合菜，账单签的是拳馆的名字"},{n:"coach",t:"喂……我以为就三桌左右。是谁把全县都请来了"}],cul:G=>"丹师傅"},
 {id:"drain_durian",need:G=>inCamp(G,"mali"),steps:G=>[{n:"nar",t:"一辆皮卡载着三篓金枕头榴莲停在拳馆门口，单子上的订购人：茉莉"},{n:"mali",f:"happy",l:"casual",t:"现在是榴莲季嘛！想让大家都吃到！……不过没想到一篓这么大"}],cul:G=>"茉莉"},
 {id:"drain_flamingo",need:G=>inCamp(G,"fah")||inCamp(G,"kati"),steps:G=>{const w=inCamp(G,"fah")?"fah":"kati";return [{n:"nar",t:"半夜两点，有人边看直播购物边用拳馆的卡下单。隔天早上，四十个粉红火烈鸟泳圈堆在拳馆门口"},{n:w,f:"flustered",l:"casual",t:w==="fah"?"因为降到一个九铢嘛！……啊，是九十九。珐看错了":"我以为一个九铢！……是九十九吗，看错了"}];},cul:G=>inCamp(G,"fah")?"珐":"卡蒂"}];
DRAINS.forEach((D,k)=>{
  const optPay={t:"付钱，大家一起笑（全员士气 +4）",fx:G2=>{G2._drain=drainPay(G2,1);R_ALL(G2,f=>{f.morale=Math.min(100,f.morale+4);});},
    then:[{inject:G2=>[{n:"nar",t:`付了 ${fmt(G2._drain)} · 全馆笑了一整晚，这件事成了拳馆的传说`}]}]};
  const optHalf=G=>({t:`讨价还价，并让 ${D.cul(G)} 去帮忙干活抵债（只付一半）`,fx:G2=>{G2._drain=drainPay(G2,.5);},
    then:[{inject:G2=>[{n:"nar",t:`付了 ${fmt(G2._drain)} · ${D.cul(G2)} 帮忙到还清为止，不过抱怨了一整个星期`}]}]});
  EVENTS.push({id:D.id,annual:true,look:"casual",bg:"camp",when:G=>D.need(G)&&drainOk(G,301+k*17),
    steps:[{inject:G=>D.steps(G).concat([{n:"nar",t:`损失大约 ${fmt(drainAmt(G))}`},{choice:[optPay,optHalf(G)]}])}]});});

// ===== v1.58: cards round 2 — gacha cards, stardust (✦), pity, duplicates upgrade then turn to dust =====
Object.assign(CARDS,{
 g_kati_n:{g:1,c:"kati",r:"N",t:"晒太阳的缠手带",bg:"camp",steps:[{n:"nar",t:"拳馆后面的晒衣绳上，红色缠手带排成一列，卡蒂仔细地夹上一个个晒衣夹"},{n:"kati",f:"happy",l:"casual",t:"不好好晒干，会有味道的。爷爷说，不好好照顾缠手带的选手，也不会好好照顾自己"}]},
 g_mali_n:{g:1,c:"mali",r:"N",t:"口袋里的糖果",bg:"gym",steps:[{n:"nar",t:"茉莉把手伸进短裤口袋，掏出一把糖，分给拳台边的每个人"},{n:"mali",f:"happy",l:"train",t:"是老家的罗望子糖！吃了会清醒，还能再练3回合……是茉莉随便说的，不过好吃是真的！"}]},
 g_rin_n:{g:1,c:"rin",r:"N",t:"三色圆珠笔",bg:"gym",steps:[{n:"nar",t:"琳用三色圆珠笔记录统计，红色是失误，蓝色是命中，绿色是……"},{n:"rin",f:"flustered",l:"casual",t:"绿色，是你对选手笑的时间……我只是在测试那会不会影响成绩。结果，会影响"}]},
 g_ploy_n:{g:1,c:"ploy",r:"N",t:"不让抱的猫",bg:"river",steps:[{n:"nar",t:"一只野猫路过，珀洛伊蹲下来慢慢伸出手，猫却把头一扭"},{n:"ploy",f:"sad",l:"casual",t:"……你不喜欢我啊。没关系，我习惯了。太硬的人，没什么人想靠近"}]},
 g_fah_n:{g:1,c:"fah",r:"N",t:"自拍三十张",bg:"fair",steps:[{n:"nar",t:"庙会上，珐把手机递给你叫你拍照，一分钟内换了三十个姿势"},{n:"fah",f:"happy",l:"casual",t:"要珐最帅的那张！……不对，最可爱的那张！……不对，全部都要！"}]},
 g_kati_sr:{g:1,c:"kati",r:"SR",t:"爷爷梦想的腰带",bg:"night",steps:[{n:"nar",t:"卡蒂打开爷爷床底下的旧木箱，里面是一张铅笔画，画着不存在的冠军腰带"},{n:"kati",f:"sad",l:"casual",t:"是爷爷开馆的时候画的，说总有一天这间拳馆会拿到这条腰带……爷爷没能看到"},{n:"kati",f:"happy",l:"casual",t:"不过经理会带我去把它拿回来，给爷爷看吧。爷爷一定看着呢"}]},
 g_mali_sr:{g:1,c:"mali",r:"SR",t:"给妈妈的信",bg:"camp",steps:[{n:"nar",t:"茉莉趴在桌上睡着了，写到一半的信有半页"},{n:"nar",t:"“妈妈，这里有一位非常温柔的经理，从来不生气，会买点心给茉莉，每次赢了都会夸茉莉。已经不寂寞了哦，妈妈……”"},{n:"mali",f:"flustered",l:"casual",t:"（醒过来）啊！不准看！！……你看到哪里了！？"}]},
 g_rin_sr:{g:1,c:"rin",r:"SR",t:"解不开的方程式",bg:"cafe",steps:[{n:"nar",t:"琳桌上的纸写满了方程式，最后一行是“变数 X = ?”"},{n:"rin",f:"flustered",l:"casual",t:"X是明明有更好的条件，我却还留在这间拳馆的理由……我解了三个月"},{n:"rin",f:"happy",l:"casual",t:"可是你一坐到这里，答案就自然变得清楚……请别问是什么"}]},
 g_ploy_sr:{g:1,c:"ploy",r:"SR",t:"钱包里唯一的照片",bg:"river",steps:[{n:"nar",t:"珀洛伊的钱包掉在地上打开了，里面只有一张旧照片，戴着比头还大的拳套的短发女孩，站在一个女人身边"},{n:"ploy",f:"sad",l:"casual",t:"是我妈，我第一次上拳台的那天。比赛的时候她一直在哭……明明是我赢了"},{n:"ploy",f:"flustered",l:"casual",t:"那时候我不懂，现在懂了……看着重要的人上拳台，比自己上去还可怕"}]},
 g_fah_sr:{g:1,c:"fah",r:"SR",t:"雨后的天空",bg:"river",steps:[{n:"nar",t:"雨停了，珐跑到广场中央指着天空，河上挂着一道彩虹"},{n:"fah",f:"happy",l:"casual",t:"看！珐的名字，不只是天空的意思哦。妈妈说，是雨后的天空，是最漂亮的那种天空！"},{n:"fah",f:"flustered",l:"casual",t:"……这件事珐从来没跟别人说过，很不好意思嘛"}]},
 /* v1.87: an SSR for every girl — gacha only, each with its own epilogue, special scene and minigame */
 g_mali_ssr:{g:1,c:"mali",r:"SSR",t:"带你去见妈妈",bg:"farm",ci:"mali_casual",q:"茉莉的第二个家，见到第一个家了",steps:[{n:"nar",t:"末班长途巴士早上五点到了巷口，茉莉先跳下车，频频回头挥手，好像怕你会掉头回去"},{n:"mali",f:"happy",l:"casual",t:"到了！茉莉家在那片田的最里面，有大芒果树的那栋。那棵树是妈妈在茉莉出生那天种的"},{n:"nar",t:"一望无际的绿色稻田，尽头有一栋高脚木屋，一个女人用手遮着阳光，远远望着这边"},{n:"npc",who:"茉莉的妈妈",img:"mali_mom_tear",t:"来啦！茉莉，妈妈的宝贝……是不是瘦了？在那间拳馆有好好吃饭吗？"},{n:"mali",f:"flustered",l:"casual",t:"妈妈！茉莉胖了两公斤哦，因为每次赢了，经理都请茉莉吃饭……"},{n:"nar",t:"茉莉拉着你的手臂让你坐到凉台上，然后双手合十，深深拜了妈妈，你也不用谁开口，跟着一样拜了下去"},{n:"npc",who:"茉莉的妈妈",t:"每封信写的都是经理的事，妈妈就想见一见你了……我女儿就拜托你了，这孩子，心比身体还大呢"},{choice:[{t:"答应会尽全力照顾茉莉",then:[{n:"mali",f:"flustered",l:"casual",t:"经理！！……在妈妈面前说这种话，叫茉莉摆什么表情嘛"},{n:"npc",who:"茉莉的妈妈",img:"mali_mom_laugh",t:"啊哈哈，跟小时候一样满脸通红，这孩子"}]},{t:"说照顾整间拳馆的，反而是茉莉",then:[{n:"mali",f:"happy",l:"casual",t:"才不是啦，妈妈！……嗯，也有一点点是真的，茉莉每个星期六都做饭给大家吃"},{n:"npc",who:"茉莉的妈妈",t:"妈妈教的没有白费呢"}]}]},{n:"nar",t:"傍晚，全村的人在高脚屋下围成一圈吃饭，孩子们挤过来，想摸摸茉莉的蓝色拳套"},{n:"mali",f:"happy",l:"casual",t:"小时候，大家都说茉莉太小只，打不了泰拳……今天孩子们叫茉莉“拳手姐姐”了"},{n:"mali",f:"flustered",l:"casual",t:"谢谢你陪茉莉一起来。茉莉的第二个家，见到第一个家了"}]},
 g_rin_ssr:{g:1,c:"rin",r:"SSR",t:"没有数字的一页",bg:"local",ci:"rin_fight_happy",face:"rin_happy_face",q:"今天我赢了，因为我相信了一个人，一个先相信我的人",steps:[{n:"nar",t:"第3回合，对手换成了左撇子架势，琳在三十页笔记里记下的一切，全都派不上用场了"},{n:"nar",t:"琳喘着气回到角落，伸手想推一推并没有戴着的眼镜"},{n:"rin",f:"sad",l:"fight",t:"数据全部失准，没有备用战术……我不知道接下来该怎么做"},{choice:[{t:"告诉她，忘掉笔记，照着心去打",then:[{n:"rin",f:"flustered",l:"fight",t:"照着心……那不是可以测量的变数……不过，好吧，就这一次"}]},{t:"告诉她，比起任何一本笔记，更相信琳",then:[{n:"rin",f:"flustered",l:"fight",t:"你说对的几率是……不，我不算了。我相信"}]}]},{n:"nar",t:"第4回合，琳没有数步数，也没有读肩膀的节奏，只是看到空隙，就踢了进去"},{n:"nar",t:"左高踢结结实实命中脖子，对手倒在拳台中央，裁判的读秒没有数到十"},{n:"coach",t:"那一招，哪本笔记里都没有呢，琳"},{n:"rin",f:"happy",l:"fight",t:"是的，没有……那一刻我脑袋一片空白，一个数字都没有"},{n:"nar",t:"那天晚上，琳翻开新的笔记本，第一页没有表格，也没有数字，只有一行字"},{n:"nar",t:"“今天我赢了，因为我相信了一个人，一个先相信我的人”"},{n:"rin",f:"flustered",l:"casual",t:"请不要念出来！……语法没有错吧？不用回答"}]},
 g_ploy_ssr:{g:1,c:"ploy",r:"SSR",t:"妈妈的最前排",bg:"final",ci:"ploy_fight_happy",face:"ploy_happy_face",q:"这张票是我自己寄的，因为你给了我勇气",steps:[{n:"nar",t:"决赛之夜，拳台边的1号座位上，一个女人挺直背脊坐着，没有戴帽子，也没有遮住脸"},{n:"npc",who:"珀洛伊的妈妈",t:"女儿自己寄了最前排的票给我。二十年来，我从没坐过这里……手还在抖呢"},{n:"nar",t:"拳台后面，珀洛伊早就缠好了缠手带，却还没有要站起来的意思"},{n:"ploy",f:"flustered",l:"fight",t:"妈真的来了……我要是被踢到流血，妈又会哭吧"},{choice:[{t:"告诉她，让妈妈看看珀洛伊享受泰拳的样子",then:[{n:"ploy",f:"happy",l:"fight",t:"享受……对啊。我都忘了泰拳是开心的事，自从只剩裁判在看我以后"}]},{t:"告诉她，比赛时会一直站在角落，哪里都不去",then:[{n:"ploy",f:"happy",l:"fight",t:"就是那个角落，不准动。我会回头看很多次"}]}]},{n:"nar",t:"每次箍颈，珀洛伊都偷偷看向最前排。妈妈没有遮住眼睛，而是喊到嗓子都哑了"},{n:"nar",t:"那晚的第十七记膝击，结结实实打中躯干，对手举手认输。珀洛伊静静站在拳台中央，然后做了一件谁都没见过的事"},{n:"nar",t:"她笑了，笑得眼睛都眯起来，指着最前排"},{n:"npc",who:"珀洛伊的妈妈",img:"ploy_mom_cry",t:"珀洛伊！妈的孩子笑了！二十年来，第一次看到她在拳台上笑！"},{n:"ploy",f:"flustered",l:"fight",t:"……现在别看我的脸。我没有哭，是汗跑进眼睛了"},{n:"ploy",f:"happy",l:"casual",t:"最先寄票给我妈的，是你……这张票是我自己寄的，因为你给了我勇气"}]},
 g_fah_ssr:{g:1,c:"fah",r:"SSR",t:"拳馆来暴风雨的夜晚",bg:"night",ci:"fah_casual",q:"珐已经什么都不怕了！！……除了打雷。不过，有人陪在珐旁边嘛！！",steps:[{n:"nar",t:"珐的大赛前夜，暴风雨来到清迈，全馆停电，雷声震得铁皮屋顶直发抖"},{n:"nar",t:"办公室的门被轻轻敲响，珐站在门口，从头到脚裹着虎纹毯子，只露出一张脸"},{n:"fah",f:"flustered",l:"casual",t:"才不是害怕！……只是珐的房间漏水而已"},{n:"nar",t:"雷就打在附近，珐冲了过来，紧紧抱住你的手臂"},{n:"fah",f:"flustered",l:"casual",t:"……OK，珐怕，从小就一直怕。名字明明是“天空”的意思，却怕打雷，很好笑吧，你可以笑"},{choice:[{t:"点上蜡烛，邀她一起聊到暴风雨过去",then:[{n:"fah",f:"happy",l:"casual",t:"……你真的很温柔耶。这样的话，珐会上瘾的"}]},{t:"告诉她，自己也怕打雷",then:[{n:"fah",f:"happy",l:"casual",t:"骗人！……不过谢谢你骗珐，真的好多了"}]}]},{n:"nar",t:"烛光下，珐说，她之所以嚣张、跟谁都呛，是因为只要自己的声音够大，就没有人听得到她心里在发抖"},{n:"fah",f:"sad",l:"casual",t:"上拳台之前，珐每次都跟打雷时一样怕……可是从来没跟别人说过"},{n:"nar",t:"暴风雨在凌晨四点停了，珐不知不觉靠在你肩上睡着了"},{n:"nar",t:"那天早上，天空晴朗得能清楚看见素贴山。那天晚上，珐第2回合KO获胜，在会场中央一把抓过麦克风"},{n:"fah",f:"happy",l:"fight",t:"珐已经什么都不怕了！！……除了打雷。不过，有人陪在珐旁边嘛！！"}]},
 g_kati_ssr:{"g":1,"c":"kati","r":"SSR","t":"新的蒙空","bg":"temple","ci":"kati_thai","face":"kati_thai_face","q":"爷爷，我跳完拜师舞了……而且，我的师傅也在这里哦","steps":[{"n":"nar","t":"猜师傅忌日法会的清晨，天还没亮，卡蒂抱着木箱来到寺里，里面是爷爷的旧蒙空，线已经褪色到几乎全白"},{"n":"kati","f":"flustered","l":"thai","t":"龙婆说这个蒙空太旧了，上拳台不能戴……可是跳拜师舞的时候，我想让爷爷陪在身边"},{"n":"npc","who":"龙婆","t":"旧线也可以跟新线编在一起，就跟那间拳馆一样，老一辈传给新一辈。经理，帮我拿着线的一端好吗"},{"n":"nar","t":"你静静拿着线的一端，龙婆把新的红线缠上旧的白线，一圈一圈编下去。卡蒂一直默默合十，直到编完"},{"choice":[{"t":"请卡蒂在寺院里跳拜师舞","then":[{"n":"kati","f":"flustered","l":"thai","t":"在这里吗……那经理要坐在爷爷以前坐的地方看哦"}]},{"t":"告诉她，留到真正的拳台上再跳","then":[{"n":"kati","f":"happy","l":"casual","t":"好！那天经理要在红角哦，离我最近的地方"}]}]},{"n":"nar","t":"傍晚，卡蒂穿着泰式传统服装，戴着新的蒙空，在寺院里慢慢绕着跳拜师舞。风吹得菩提叶沙沙作响，听起来就像掌声"},{"n":"kati","f":"flustered","l":"thai","t":"爷爷，我跳完拜师舞了……而且，我的师傅也在这里哦"}]},
 g_team_ssr:{g:1,c:"kati",r:"SSR",t:"诗里猜拳馆，合照",bg:"camp",steps:[{n:"nar",t:"佛日早上，全馆的人站在重新刷过漆的招牌前，丹师傅把猜师傅的旧相机架上三脚架"},{n:"coach",t:"大家笑一个！这台相机从第一代就开始拍这间拳馆。这是最后一卷底片了，别浪费！"},{n:"kati",f:"happy",l:"casual",t:"经理请站中间！就是那里，爷爷以前总是站的地方"},{n:"nar",t:"咔嚓。全新诗里猜拳馆的第一张合照裱了框，挂在猜师傅的照片旁边"}]}});
/* v1.91.249 (Man): more gacha cards — a second N and a first R for every girl (stories about herself, not her family),
   plus two N and two R of Kru Daeng, played for laughs. Gacha now has an R tier. */
Object.assign(CARDS,{
 g_kati_n2:{g:1,c:"kati",r:"N",t:"第一次手冲咖啡",bg:"camp",steps:[{n:"nar",t:"天亮前，卡蒂站在水壶前，架好刚从网上买来的滤杯，像在计算回合时间一样，认真地慢慢绕圈注水"},{n:"kati",f:"happy",l:"casual",t:"帮我尝尝看！影片说要分三次注水，结果我注了五次……是不是浓得像被肘击一样"}]},
 g_mali_n2:{g:1,c:"mali",r:"N",t:"戴拳套的大象贴图",bg:"camp",steps:[{n:"nar",t:"茉莉把手机递给你看，是她自己画的LINE贴图，戴着拳套的小象，一共十六种"},{n:"mali",f:"happy",l:"casual",t:"是茉莉画的！已经卖出三套了……两套是琳姐买的，另一套是茉莉按错，自己买的"}]},
 g_rin_n2:{g:1,c:"rin",r:"N",t:"睡眠图表",bg:"night",steps:[{n:"nar",t:"琳房间的墙上，贴着自己最近三个月的睡眠图表，红点是睡不到六小时的夜晚"},{n:"rin",f:"flustered",l:"casual",t:"大部分红点不是比赛前夜，而是看小说的夜晚……这个数据请不要告诉任何人"}]},
 g_ploy_n2:{g:1,c:"ploy",r:"N",t:"早上的体重计",bg:"camp",steps:[{n:"nar",t:"珀洛伊早上站上体重计，看了看数字，摘下手表，又站上去一次"},{n:"ploy",f:"pout",l:"casual",t:"那两百克是手表，不是昨天的海南鸡饭……不用记下来"}]},
 g_fah_n2:{g:1,c:"fah",r:"N",t:"三个闹钟",bg:"night",steps:[{n:"nar",t:"珐的房间有三个闹钟，各差五分钟，分别放在房间不同的角落"},{n:"fah",f:"flustered",l:"casual",t:"才不是珐爬不起来！珐只是……喜欢闹钟的声音！……不要用那种眼神看珐！"}]},
 g_kati_r:{g:1,c:"kati",r:"R",t:"第三双跑鞋",bg:"camp_day",steps:[{n:"nar",t:"早上五点半，卡蒂穿着荧光橘的新跑鞋，在拳馆门口等着"},{n:"kati",f:"happy",l:"train",t:"这是今年第三双了。前两双鞋底都破洞了，所以我存钱买了店里最好的一双。经理，一起去跑步吧，才五公里而已"},{n:"nar",t:"到了第三公里，你开始喘不过气，卡蒂一边倒着跑等你，一边唱着没有旋律的自编加油歌"},{n:"kati",f:"flustered",l:"train",t:"对不起，我忘了不是每个人都天天跑步……那走路回去吧，回去的路上有粥店开着哦"},{n:"nar",t:"粥两碗，卡蒂胡椒撒太多，打了三个喷嚏，笑到汤匙都掉了"},{n:"kati",f:"happy",l:"train",t:"明天四公里就好，我会慢慢跑……不过不准睡回笼觉哦！"}]},
 g_mali_r:{g:1,c:"mali",r:"R",t:"乡村歌舞台的人气王",bg:"fair",steps:[{n:"nar",t:"庙会有乡村歌歌唱比赛，茉莉偷偷用“茉莉 · 诗里猜门生”的名字报了名"},{n:"mali",f:"flustered",l:"casual",t:"没有想拿第一啦，只是偶尔想在不会挨打的舞台上唱歌……经理可以坐最前排吗？让茉莉只看着一个人就好"},{n:"nar",t:"第一首歌，她忘了第二段歌词，却笑容满面地一路哼到最后，观众以为是编排好的，拍手叫好"},{n:"npc",who:"庙会主持人",t:"观众奖！茉莉小姐，送你一台桌上型电风扇！"},{n:"mali",f:"happy",l:"casual",t:"是电风扇！！要放在训练场哦。下次茉莉会好好记歌词……还有，选一首慢一点的歌"}]},
 g_rin_r:{g:1,c:"rin",r:"R",t:"没算到的升变兵",bg:"temple",steps:[{n:"nar",t:"寺院的木桌上摆着泰国象棋的棋盘，一个小男孩向琳下了战帖"},{n:"rin",f:"happy",l:"casual",t:"九岁，从马先走……有意思。我要认真了，不会放水"},{n:"nar",t:"三十分钟过去，琳眼睛眨都不眨地盯着棋盘，男孩已经吃完两支冰棒了"},{n:"rin",f:"flustered",l:"casual",t:"……我输了。他用升变的兵攻过来，那步棋不在我算好的三步之内"},{choice:[{t:"告诉她，输给小孩也不丢脸",nk:1,then:[{n:"rin",f:"happy",l:"casual",t:"不丢脸。不过我记下他的名字了，下星期要雪耻……你也来，当我没有放水的证人"}]},{t:"邀她去买冰淇淋当安慰",then:[{n:"rin",f:"flustered",l:"casual",t:"冰淇淋不会让人思考得更快……不过椰子口味的可以。我不会说，是因为买的人才好吃的"}]}]}]},
 g_ploy_r:{g:1,c:"ploy",r:"R",t:"做多了的奶茶",bg:"cafe",steps:[{n:"nar",t:"巷口的珍珠奶茶店贴出征打工的告示，珀洛伊难得看了那么久"},{n:"ploy",f:"flustered",l:"casual",t:"除了泰拳，我没做过别的工作……让我做一天看看，只是想知道普通人是什么感觉"},{n:"nar",t:"那天下午，珀洛伊摇杯摇得太用力，盖子飞掉两次，有个客人认出她是拳手，请她合照"},{n:"ploy",f:"flustered",l:"casual",t:"店长说，我摇杯子像要KO对手一样……不过今天的营业额，听说是这个月最高"},{n:"ploy",f:"happy",l:"casual",t:"这杯是我做的，少糖，珍珠多……不是特地为谁做的，只是多做了一杯"}]},
 g_fah_r:{g:1,c:"fah",r:"R",t:"抓娃娃机里的老虎",bg:"market",steps:[{n:"nar",t:"购物中心前的抓娃娃机，一堆娃娃里只有一只灰色老虎，珐已经投了十二枚硬币"},{n:"fah",f:"pout",l:"casual",t:"这台机器好诈！抓起来的时候爪子会变松，珐看得出来！……再一枚就好，真的最后一次"},{choice:[{t:"说让自己来试试",then:[{n:"nar",t:"你只按了一次按钮，爪子就像机器故意似的，把老虎夹了起来"},{n:"fah",f:"flustered",l:"casual",t:"……为什么！？好诈！……不过这已经是珐的了，送出去的就不准要回去！"}]},{t:"在旁边加油",then:[{n:"nar",t:"第十三枚，爪子勾住老虎的尾巴，把它吊了起来，珐跳得老高，整层楼的人都回头看"},{n:"fah",f:"happy",l:"casual",t:"看到没！不放弃就抓得到！名字叫“小珐”……不准笑！"}]}]}]},
 g_coach_n:{g:1,c:"coach",face:"coach_face",r:"N",t:"遥控器去哪了",bg:"night",steps:[{n:"nar",t:"晚上九点，丹师傅的声音响遍拳馆，全馆只好一起找电视遥控器"},{n:"coach",t:"电视剧再五分钟就开始了！有没有人看到遥控器……别看我，不是我弄丢的，是它自己走掉的"},{n:"nar",t:"最后在丹师傅自己的衬衫口袋里找到了，没有人敢说话"}]},
 g_coach_n2:{g:1,c:"coach",face:"coach_face",r:"N",t:"丹师傅挑战TikTok",bg:"camp_day",steps:[{n:"nar",t:"珐在拳台前架好手机，说这支影片一定要丹师傅也来跳，播放量绝对会涨"},{n:"coach",t:"我踢得动石臼，可是不会跳舞！……三十秒就好是吧。一开始手是这样举吗"},{n:"nar",t:"影片播放了二十万次，留言全都在问同一件事：“这位大叔是谁”"}]},
 g_coach_r:{g:1,c:"coach",face:"coach_face",r:"R",t:"星期三的有氧舞蹈",bg:"market",steps:[{n:"nar",t:"丹师傅每星期三傍晚都会不见，今天偷偷跟过去，发现师傅站在购物中心广场有氧舞蹈班的最前排"},{n:"coach",t:"别笑！医生叫我做点新运动，免得膝盖变硬……这一带的阿姨们，动得比我们拳馆的选手还好"},{n:"npc",who:"有氧舞蹈老师",t:"丹哥，左边，左边啦！你已经连着三首都往右边转了"},{n:"nar",t:"最后一首歌，丹师傅刚好踩着拍子踢出一记高踢，整个广场响起掌声"},{n:"coach",t:"……看到没，泰拳的动作什么都用得上。去跟孩子们说，下星期三我没空"}]},
 g_coach_r2:{g:1,c:"coach",face:"coach_face",r:"R",t:"十铢的卡拉OK",bg:"fair",steps:[{n:"nar",t:"庙会上有一首十铢的卡拉OK小包厢，丹师傅去换了一把零钱"},{n:"coach",t:"这首歌，是我二十岁比赛拿冠军的歌，奖品是一顶蚊帐。好好听着"},{n:"nar",t:"丹师傅的声音冲破音箱，没有一句在调上，整条摊位的人却都跟着打拍子"},{choice:[{t:"上去一起合唱",then:[{n:"coach",t:"跟我一样五音不全，好！同一间拳馆的，就得一起走音"}]},{t:"把影片录下来",then:[{n:"nar",t:"十分钟后，影片出现在拳馆的LINE群组，收到四十七个大笑贴图"},{n:"coach",t:"谁传的！？……算了，也传给快餐饭店的星姨吧，她喜欢这首歌"}]}]},{n:"coach",t:"评分62分……这台机器不懂什么叫转音"}]}});
/* v1.91.249 (Man): round 2 — Nang Tani's own cards, funny ghost cards, and more funny cards.
   gh:1 = only in the gacha/album once Tani has woken (no spoilers) · gh:2 = once her shrine stands */
const cardOpen=(G,k)=>{const C=CARDS[k];if(!C)return true;if(C.fev&&typeof fevShown==="function"&&!fevShown(C.fev)&&!((G&&G.cards)||{})[k])return false;if(C.xlg&&!(typeof xlOn==="function"&&xlOn(G,C.c)))return false;if(!C.gh)return true;/* v1.91.326 (Man: new and old players should both see Tani's Christmas look) — her festival cards sit in the machine for everyone while it runs, and stay in the album for whoever drew them */
if(C.xg&&C.gh===1&&((typeof xmasOn==="function"&&xmasOn())||(G&&G.cards&&G.cards[k])))return true;const S=G&&G.gh;return !!(S&&S.on&&(C.gh<2||S.shrine));};
const TNC=(img,t)=>({n:"npc",who:"芭蕉娘娘",img:"tani_"+img,t});
Object.assign(CARDS,{
 g_tani_n:{g:1,gh:1,c:"tani",face:"npc_tani_smile",r:"N",t:"新闻后的电视剧",bg:"night",steps:[{n:"nar",t:"晚上八点，公共休息室的电视播着新闻后的那部剧，窗边从一开始就贴着一道绿色的影子，一动也不动"},TNC("angry_smile","妾身没有在看！……不过男主角是个傻瓜，女主角都说了三次喜欢，他竟还没发觉")]},
 g_tani_n2:{g:1,gh:1,c:"tani",face:"npc_tani_angry",r:"N",t:"吸不上来的珍珠",bg:"night",steps:[{n:"nar",t:"有人在芭蕉丛放了一杯珍珠奶茶，明明没有风，吸管却自己微微晃动"},TNC("angry","为何珍珠上不来！……妾身已吸得整丛芭蕉都在摇晃了")]},
 g_tani_r:{g:1,gh:1,c:"tani",face:"npc_tani_shy",r:"R",t:"消失三天的梳子",bg:"camp",steps:[{n:"nar",t:"茉莉那把茉莉花图案的梳子不见了三天，又回到芭蕉丛前，齿缝间缠着芭蕉茎的纤维"},{n:"mali",f:"flustered",l:"casual",t:"茉莉的梳子回来了！……不过怎么有香蕉的味道"},TNC("shy","只借了三日罢了。妾身的头发长及地面，生人的梳子，可比椰叶梗好梳多了"),{choice:[{t:"买把新梳子供奉",then:[TNC("shy","……要绿色的。粉红的不要，妾身可不是那样的小丫头")]},{t:"请茉莉继续借给她",then:[{n:"mali",f:"happy",l:"casual",t:"借给你！不过芭蕉姐姐，要帮茉莉编辫子哦"},TNC("smile","……妾身从没有电的时代就会编辫子了。坐到这儿来")]}]}]},
 g_tani_r2:{g:1,gh:1,c:"tani",face:"npc_tani_smile",r:"R",t:"夜露里的数字",bg:"camp_day",steps:[{n:"nar",t:"早上五点，丹师傅低着头站在芭蕉丛前，手里拿着纸笔"},{n:"coach",t:"给我一个好数字吧，一半捐给寺里，说话算话"},TNC("smile","今早芭蕉叶上的夜露是……二、七……还有一个记不得了，被风吹落了"),{n:"nar",t:"那期开出的号码是二、七、四，丹师傅买的是二、七、九"},{n:"coach",t:"可惜！下一期我凌晨四点就来"}]},
 g_tani_sr:{g:1,gh:2,c:"tani",face:"npc_tani_shy",r:"SR",t:"神龛屋顶的雨声",bg:"night",steps:[{n:"nar",t:"神龛完工后的第一个夜晚，下着小雨，全馆的人都睡了，只点着一根蜡烛"},TNC("shy","妾身在芭蕉皮下睡得太久，都忘了雨打在屋顶上，是这样的声音"),TNC("neutral","……你不必守着，妾身哪儿也不去了。去睡吧"),{n:"nar",t:"你转身要走时，小小的声音追了上来"},TNC("smile","明日……带椰丝糯米球来，三颗便好。妾身可不贪吃")]},
 g_kati_gh:{g:1,gh:1,c:"kati",r:"N",t:"扫帚搭档",bg:"night",steps:[{n:"nar",t:"卡蒂在巡视夜里的拳馆，把椰叶梗扫帚像剑一样举在身前"},{n:"kati",f:"flustered",l:"casual",t:"才不是害怕哦。这把扫帚是……为了清蜘蛛网，很大的蜘蛛网"}]},
 g_mali_gh:{g:1,gh:1,c:"mali",r:"R",t:"半夜两点的三条毯子",bg:"night",steps:[{n:"nar",t:"半夜两点，茉莉敲了你的房门，身上裹着三条毯子，只露出一双眼睛"},{n:"mali",f:"flustered",l:"casual",t:"厕所好远……经理可以陪茉莉去吗？在门口等就好，哪里都不准去哦"},{n:"nar",t:"半路上芭蕉叶沙沙一响，茉莉连人带毯子扑到你背上"},{n:"mali",f:"flustered",l:"casual",t:"刚才是风吧！快说是风！"},{choice:[{t:"告诉她，是风",nk:1,then:[{n:"mali",f:"happy",l:"casual",t:"是风……对，绝对是风，茉莉早就知道了（还不肯从背上下来）"}]},{t:"告诉她，芭蕉姐姐也在送你哦",then:[{n:"mali",f:"pout",l:"casual",t:"不好笑啦！！……谢谢你，芭蕉姐姐（小声）"}]}]}]},
 g_rin_gh:{g:1,gh:1,c:"rin",r:"R",t:"第1,283支影片",bg:"night",steps:[{n:"nar",t:"琳在芭蕉丛周围装了四台红外线摄影机，打算科学地收集证据"},{n:"rin",f:"happy",l:"casual",t:"三个晚上，一千两百八十四支影片，我全部分析过了"},{n:"nar",t:"每支影片都只有同一只橘猫经过，唯独一支画面紊乱，摄影机自己转了方向"},{n:"rin",f:"flustered",l:"casual",t:"第1,283支，还无法解释……先归类为器材故障。今晚我不会再重看"}]},
 g_ploy_gh:{g:1,gh:1,c:"ploy",r:"N",t:"是谁在帮我数",bg:"night",steps:[{n:"nar",t:"半夜一点，训练场传来哑铃落地的声音，珀洛伊一个人在举重"},{n:"ploy",f:"pout",l:"train",t:"从第五十下开始，有人在帮我数，是女人的声音，不是拳馆的人……算了，数得很准，刚好一百"}]},
 g_fah_gh:{g:1,gh:1,c:"fah",r:"R",t:"跟飘头鬼赛跑",bg:"night",steps:[{n:"nar",t:"珐在晚餐时宣布，今晚要跟飘头鬼（只有头的女鬼）绕着拳馆赛跑"},{n:"fah",f:"happy",l:"casual",t:"珐是全馆跑得最快的！什么鬼都追不上！"},{n:"nar",t:"半夜，珐用这辈子最快的速度跑回公共休息室"},{n:"fah",f:"flustered",l:"casual",t:"它……它用飘的！根本不用跑！好诈！……珐才没有输，只是回来拿水"}]},
 g_coach_gh:{g:1,gh:1,c:"coach",face:"coach_face",r:"N",t:"八方护身符纸",bg:"night",steps:[{n:"nar",t:"丹师傅照着市场买来的书，在床的四周贴了八张符"},{n:"coach",t:"八方，全方位。什么鬼都过不来"},{n:"nar",t:"隔天早上，每张符都被重新贴正了方向，枕头上还放着一小片香蕉皮"}]},
 g_coach_r3:{g:1,c:"coach",face:"coach_face",r:"R",t:"丹师傅与银行App",bg:"camp",steps:[{n:"nar",t:"丹师傅瞪着手机三十分钟，拇指按得太用力，整支手机都在抖"},{n:"coach",t:"都按了转账，怎么什么都没发生！……再按一次"},{n:"nar",t:"五百铢的冰块钱，汇了三次到巷口粥店的户头"},{n:"npc",who:"粥店阿姨",t:"丹师傅，到泼水节为止的粥都算我请哦"},{n:"coach",t:"……算了，就当预付。我是故意的"}]},
 g_mali_n3:{g:1,c:"mali",r:"N",t:"歪掉的椰香饼",bg:"camp",steps:[{n:"nar",t:"茉莉烤了椰香饼给全馆，每一格都是爱心形状，只有一个歪得像马铃薯"},{n:"mali",f:"flustered",l:"casual",t:"那个是丹师傅的，是故意……不是故意的！……那个，味道是一样的！"}]},
 g_rin_n3:{g:1,c:"rin",r:"N",t:"午餐投票表",bg:"camp",steps:[{n:"nar",t:"琳做了决定拳馆午餐的投票表，依照每个人的饥饿程度加权计分"},{n:"rin",f:"pout",l:"casual",t:"结果是打抛饭加荷包蛋，跟平常一样……这张表花了我四十分钟"}]},
 g_ploy_n3:{g:1,c:"ploy",r:"N",t:"一把伞",bg:"market",steps:[{n:"nar",t:"便利店前大雨倾盆，珀洛伊带着一把伞，旁边两个拳馆学员在等雨停"},{n:"ploy",f:"pout",l:"casual",t:"拿去。我跑回去……顺便做有氧。才不是对你们好"}]},
 g_fah_n3:{g:1,c:"fah",r:"N",t:"虎纹美甲",bg:"market",steps:[{n:"nar",t:"比赛两天前，珐请美甲师把十根手指全画成虎纹"},{n:"fah",f:"happy",l:"casual",t:"缠上缠手带就没人看得到，可是珐知道它在里面，这样打起来才有自信！"}]}});
/* v1.91.250 (Man): gacha cards for Baiyok and Pailin — in the gacha/album only once the camp has grown close to her (xlOn) */
const gB=(f,t)=>({n:"prod_B",f,l:"casual",t}),gT=(f,t)=>({n:"prod_B",f,l:"train",t}),gP=(f,t)=>({n:"pailin",f,l:"casual",t}),gN=t=>({n:"nar",t});
Object.assign(CARDS,{
 g_by_n:{g:1,xlg:1,c:"prod_B",r:"N",t:"三百零二阶",bg:"temple",steps:[gN("白钰爬着山上寺庙的石阶，从第一阶开始出声数着"),gT("happy","三百零二阶，下面的牌子写三百……我去告诉住持")]},
 g_by_n2:{g:1,xlg:1,c:"prod_B",r:"N",t:"星期三的袜子",bg:"camp",steps:[gN("白钰有七双白袜子，脚踝处用油性笔写着星期一到星期日"),gB("pout","星期三的上个月不见了一只。从那以后，我的星期三就跟以前不一样了")]},
 g_by_r:{g:1,xlg:1,c:"prod_B",r:"R",t:"八拍重复四次",bg:"camp",steps:[gN("白钰顺路来到拳馆，珐正在公共休息室放舞蹈影片。她站在门口盯着看，只动嘴巴，默默数着拍子"),gT("flustered","八拍重复四次，第三个动作要抬膝，跟膝击一样……我不是想跳，只是在分析"),gN("五分钟后，白钰站在最前排，每一拍都准得分毫不差，表情却像在等钟声一样面无表情"),gT("happy","只慢了一拍。珐说，是因为我笑得太慢……笑也需要练习呢")]},
 g_by_r2:{g:1,xlg:1,c:"prod_B",r:"R",t:"剪两厘米",bg:"market",steps:[gN("白钰三年来第一次坐上市场前理发店的椅子，理发师问她想剪什么发型"),gB("pout","不用想的发型"),{n:"npc",who:"理发师",t:"就算不用想，也得选一个啊，有三种哦"},{choice:[{t:"建议她试试新发型",then:[gB("flustered","……要是变得很怪，你要连续三天跟我说好看")]},{t:"告诉她，现在的发型就很好",then:[gB("happy","现在的发型，剪两厘米。跟我数的刚好一样")]}]}]},
 g_by_sr:{g:1,xlg:1,c:"prod_B",r:"SR",t:"第一千下",bg:"temple",steps:[gN("晚上十点，空无一人的寺院里，白钰在唯一的路灯下跳绳，绳子打在地上的声音，跟飞蚁盘旋的节奏一样"),gT("happy","这是我一天里最喜欢的时间，没有人数，也不用赢谁"),gT("flustered","……你可以看，不过不准数出声，我自己数"),gN("跳到第一千下，她停了下来，微微喘着气，回头笑了"),gT("happy","一千……今天的第一千下，有人看着")]},
 g_pl_n:{g:1,xlg:1,c:"pailin",r:"N",t:"橘猫贴纸",bg:"cafe",steps:[gN("派琳平板的背面，歪歪地贴着唯一一张橘猫贴纸"),gP("flustered","奈特贴的，说这样我看起来可怕的程度会减少百分之十……效果我还没有测量")]},
 g_pl_n2:{g:1,xlg:1,c:"pailin",r:"N",t:"中午前的第三杯",bg:"cafe",steps:[gN("派琳点了一杯无糖的三份浓缩美式，在App里记下了喝的时间"),gP("happy","最专注的时候，是喝下第一杯的四十分钟后……第三杯以后会心悸。这个数据，是吃过苦头才得来的")]},
 g_pl_r:{g:1,xlg:1,c:"pailin",r:"R",t:"拉玛四世路上四个半小时",bg:"night",steps:[gN("派琳打来视频通话，背景是拉玛四世路上一望无际的红色车尾灯"),gP("pout","我算过，车程四十分钟，现在已经一个半小时了。曼谷不尊重任何人的模型"),{choice:[{t:"趁等的时候，邀她聊点别的",then:[gN("直到车子动起来，两个人都在聊清迈的咖喱面店"),gP("happy","……动了。我二十分钟没看手表，真不可思议")]},{t:"建议她下车改搭轻轨",nk:1,then:[gP("flustered","我正打算这么做……不是因为你说的。不过，谢谢你")]}]}]},
 g_pl_r2:{g:1,xlg:1,c:"pailin",r:"R",t:"对照组的仙人掌",bg:"cafe",steps:[gN("派琳传来办公桌的照片，三盆仙人掌，附有名牌和浇水表"),gP("happy","左边是Alpha，右边是Beta，中间是对照组，一次都没浇过水"),gP("sad","……对照组长得最好。我正在重新思考人生"),gN("接着又传来一行讯息"),gP("flustered","如果要养仙人掌，小心别浇太多水。有些东西，只是想被放在窗边而已")]},
 g_pl_sr:{g:1,xlg:1,c:"pailin",r:"SR",t:"闪烁的O",bg:"night",steps:[gN("晚上九点，维克特拳馆门口，灯箱招牌的灯泡全换新了，只有字母O还在闪烁"),gP("happy","大家都叫我把整块招牌换掉，我却请他们只留下那个O"),gP("flustered","它闪得没有规律，任何模型都预测不了……思绪理不清的时候，我喜欢看着它"),gN("字母O熄了一秒，又亮了起来"),gP("happy","你看，它还在吧……这个字的电费，是我自己付的")]},
 g_by_r3:{g:1,xlg:1,c:"prod_B",r:"R",t:"第十二本素描本",bg:"camp",steps:[gN("白钰拿着茶色封面的素描本坐在拳台角落，铅笔已经短到得套上笔盖才能用"),gB("happy","已经第十二本了。第一本是九岁时奶奶买的，因为我把家里的墙全画满了"),gN("素描本里全是拳馆的人，踢腿的卡蒂、微笑的茉莉、手插口袋的丹师傅，每张都只有寥寥几条线，却一眼就认得出是谁"),gB("pout","要画一个人，得看到能看出他的习惯为止。卡蒂右踢之前，每次都会放下左手，我画完才发现"),{choice:[{t:"给我看看我的画",then:[gN("最后一页画的是你，站在拳台边双手抱胸，微微皱着眉头"),gB("flustered","……还没画完，我还没看够")]},{t:"让她去告诉卡蒂左手的事",then:[gB("happy","说了。卡蒂叫我再画一张手没放下来的……新的那张比较好")]}]}]},
 g_by_sr2:{g:1,xlg:1,c:"prod_B",r:"SSR",t:"金箔殿的墙",bg:"temple",steps:[gN("星期天早上，帕辛寺的金箔殿，白钰跪坐在古老的壁画前，膝上放着素描本"),gB("happy","小时候，奶奶每个星期都带我来这里。奶奶拜佛的时候，我就临摹墙上的画"),gN("壁画里的人穿着古代兰纳的服装，手脚抬到一半就停住了，看起来像在跳舞，又像正要出招"),gB("happy","我最早学会的招式，不是来自拳台，而是来自这面墙。我一直画到手记住，然后身体才记住"),gB("flustered","大家都说我很会模仿……其实，我只是比别人看得久一点而已"),gN("她撕下一张递给你，画的是坐在旁边的你，铅笔一次都没离开纸，一笔画成"),gB("happy","刚好在你打哈欠的时候画完了……收着吧。同一个人，我不画第二次")]},
 g_pl_r3:{g:1,xlg:1,c:"pailin",r:"R",t:"星期四晚上八点的课",bg:"vector_lab",steps:[gN("维克特拳馆开了新班，教室门口的牌子上是派琳的字迹：“女子防身术 · 免费”"),gP("happy","第一个报名的，是那晚在巷子里遇到的女人，她还带了八个朋友来"),gP("flustered","我教的不是怎么赢人。先找逃生的路，先看对方的手，然后跑……能逃掉，就是赢"),{choice:[{t:"我也想上这门课",then:[gP("happy","这门课只收女性……不过如果想当练习靶，星期四有空位哦")]},{t:"问她珀洛伊知不知道这件事",then:[gP("pout","知道。珀洛伊每个星期都来到教室门口，每个星期都假装只是路过……我妹妹不会说谎")]}]}]},
 g_pl_sr2:{g:1,xlg:1,c:"pailin",r:"SSR",t:"三燕后面的巷子",bg:"conv_night",steps:[gN("晚上十一点，从咖啡馆回来的路上，派琳走在三燕后面的窄巷里，听到一个女人说了两次“放手”"),gN("唯一的路灯下，四个男人围着一个女人，中间那个正想抢走她的包包"),gP("happy","四个人。左边的喝醉了，中间的拿着包包，右边两个脚步不稳。逃生路线在我身后……OK"),gN("派琳走过去站到中间，用念会议报告似的平淡声音说"),gP("happy","便利店前的摄影机正对着这里，另一台在电线杆上，191我已经报警了，警察四分钟就到。这四分钟，你们要用来做什么"),gN("中间的男人想抓她的手臂，派琳退了半步，侧过身，一肘准准地回在他的下巴上，男人倒在垃圾桶上"),gN("剩下三个人一起扑过来。十秒后，四个人全叠在巷子中央，派琳连手机都还没放下"),gP("flustered","……我这辈子在平板上记录过的各种时机，今晚第一次自己试了。慢了两拍，得修正模型"),gN("派琳捡起包包还给她，把自己的外套披在还在发抖的女人肩上"),gP("happy","已经没事了，我陪你走到车站。我走靠马路那边，你走里面"),gN("派琳的手机震动了，是你问她到家了没的讯息"),gP("flustered","还没……今晚会晚一点，不过我没事")]},
 g_pl_sr3:{g:1,xlg:1,c:"pailin",r:"SR",t:"星期四的练习靶",bg:"vector_lab",steps:[gN("星期四晚上八点，你站在维克特训练室中央，穿着全身护垫的靶衣，戴着只露出眼睛的头盔"),gP("happy","各位，这位是今天的练习靶，是自愿报名的，我有讯息为证"),gN("十个学员一起咧嘴笑了，最前排卖肉丸的阿姨笑得最灿烂"),gP("happy","第一招，手腕被抓住的时候，朝大拇指的方向一扭挣脱，然后推……一开始请轻轻推哦"),gN("没有一个人是轻轻推的。肉丸阿姨第一个就用过肩摔把你摔到垫子上"),{choice:[{t:"请求暂停",nk:1,then:[gP("flustered","歹徒可不会给你暂停哦……不过我会，十秒")]},{t:"站起来，让她们继续练",then:[gN("整间教室响起掌声，肉丸阿姨大喊：“这个练习靶不错嘛”"),gP("happy","我记录下来了，练习靶比预期耐用百分之三十")]}]},gN("下课后，派琳递来一瓶水，在训练室地板上挨着你坐下"),gP("flustered","谢谢你。今天大家整堂课都在笑……开课以来第一次")]},
 g_by_sr3:{g:1,xlg:1,c:"prod_B",r:"SR",t:"拳馆的墙",bg:"camp",steps:[gN("星期六早上，拳馆后面那面剥落了好几年油漆的墙，被磨得平平整整。白钰站在木梯上，旁边放着五罐油漆"),gB("happy","丹师傅答应了。他说要是画得不好看，就照风水师说的，整面涂成粉红色"),gN("三天后，墙上排开了一列女拳手，每一个的架势，拳馆的人一眼就认得出是谁"),gB("pout","卡蒂说我把手臂画短了一厘米。我量过，没有短，是她练太多，手臂变长了"),{choice:[{t:"问她为什么不画自己",then:[gB("flustered","因为我才刚来……在这间拳馆里，我还不知道哪一个才是我的招式")]},{t:"指着右边角落，说那里还空着",then:[gB("happy","那是留给还没来的人的。这间拳馆，人不是一直在变多吗")]}]},gN("傍晚，巷子里的孩子们来看墙，一个个模仿着摆起防守架势"),gB("happy","你看，画可以教人。我也一直都是这样学过来的")]}});
const GACHA_COST=30,GACHA_PITY=30,DUST_OF={N:5,R:10,SR:25,SSR:60};
function gachaPull(G){if((G.dust||0)<GACHA_COST)return null;G.dust-=GACHA_COST;G.pity=(G.pity||0)+1;G.cards=G.cards||{};
  const pool=Object.keys(CARDS).filter(k=>CARDS[k].g&&cardOpen(G,k));const by=r=>pool.filter(k=>CARDS[k].r===r);const x=srand(G,(G.pity*131+(G.pulls||0)*7)|0);G.pulls=(G.pulls||0)+1;
  const pity=G.pity>=GACHA_PITY;let r=pity?"SSR":gbRoll("n",x); /* v1.91.249 (Man): R tier — SSR 3 · SR 22 · R 25 · N 50 */if(r==="SSR")G.pity=0;let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;} /* v1.87: the guaranteed SSR is one you do not own yet */const id=L[Math.floor(srand(G,G.pulls*97+11)*L.length)];
  const o=G.cards[id];let res;if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};res={id,isNew:true};}
  else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;res={id,spare:o.spare,canUp:(o.lv||1)<3};} /* v1.85.1: every duplicate is kept — the player levels the card up or breaks it down on the card page */
  return res;}
/* v1.85.1: spend one spare copy to raise the card a level (max 3) — the character warms to you a little */
const CARD_MAX_LV=3,CARD_UP_BOND=3;
const cardCanUp=(id,o)=>!!o&&(o.lv||1)<CARD_MAX_LV&&(o.spare||0)>0;
function levelCard(G,id){const o=(G.cards||{})[id],C=CARDS[id];if(!C||!cardCanUp(id,o))return 0;o.spare--;o.lv=(o.lv||1)+1;if(G.F[C.c])add(G,C.c,"bond",CARD_UP_BOND);return o.lv;}
/* v1.91.598 (Man, 30 Dec: "let the story and event cards go up by themselves"): a card from the story, an event or a letter can't be drawn twice, so it could never leave Lv.1 and the hardest cards
   to get were the weakest. They now grow with the time you keep them: Lv.2 after half a year, Lv.3 after a year, the week the hidden picture opens. Box cards still go up with copies.
   o.ag = the level came from time (the "card maker" trophy counts only the ones levelled by hand). No date on an old save's card = kept long enough, the same rule as the hidden picture. */
const CARD_AGE=[26,52];
const cardBox=C=>!!(C&&(C.g||C.lg||C.xg||C.g4));
const cardHeld=(G,o)=>absWeek(G)-(o.wk??-999);
function cardAge(G,say){if(!G||G.casual||!G.cards)return [];const up=[];for(const id in G.cards){const C=CARDS[id],o=G.cards[id];if(!C||!o||cardBox(C))continue;const w=cardHeld(G,o)+(say?1:0)/* called as the week closes: the week that is about to start counts */,lv=w>=CARD_AGE[1]?3:w>=CARD_AGE[0]?2:1;if(lv>(o.lv||1)){o.lv=lv;o.ag=1;up.push(id);}}
  if(say&&up.length&&Array.isArray(G.log))G.log.push(up.length<3?up.map(id=>`卡牌“${CARDS[id].t}”升到 Lv.${G.cards[id].lv}`).join(" · "):`故事卡 ${up.length} 张升级了`);return up;}
const cardAgeLeft=(G,o)=>Math.max(1,CARD_AGE[Math.min(1,(o.lv||1)-1)]-cardHeld(G,o));
/* v1.85: break spare copies into stardust (the card itself is never lost) */
function dustCard(G,id,count){const o=(G.cards||{})[id],C=CARDS[id];if(!o||!C)return 0;const k=Math.min(count||1,o.spare||0);if(k<=0)return 0;
  const d=DUST_OF[C.r]*k;o.spare-=k;G.dust=(G.dust||0)+d;G.dustMade=(G.dustMade||0)+d;return d;}
/* a card whose story was rewritten in an update carries rev:n — owners who already read it see a "new" star until they read it again */
const cardFresh=(id,o)=>{if(!o)return false;const C=CARDS[id];if(!o.seen)return true;if(C&&(C.rev||0)>(o.rev||0))return true;
  /* v1.86: a level reached whose epilogue / special scene hasn't been read yet */const lv=o.lv||1,sn=o.lvSeen||1;return !!C&&((C.lv2&&lv>=2&&sn<2)||(C.lv3&&lv>=3&&sn<3));};

// v1.82.4 (CM3/CM4): small annual camp moments — clean-up day, dinner after a hard loss,
// open house, community fair. Choices state their cost or payoff; lines follow who is in camp and the year.
const campVoice=(G,id,lines)=>inCamp(G,id)?[{n:id,f:"happy",l:"casual",t:lines[id]||lines.any}]:[];
EVENTS.push(
 {id:"camp_clean_day",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=7&&G.week<=9&&roster(G).length>=2,steps:[
  {n:"nar",t:G=>yr(G)>=3?`假日早上，第 ${yr(G)} 年，少年班的学员也来帮忙扫拳馆广场，扫帚都不够发`:"假日早上，大家一起扫广场、擦沙袋、洗拳套"},
  {inject:G=>[...campVoice(G,"kati",{kati:"拳台我来擦，谁都不准抢哦"}),...campVoice(G,"mali",{mali:"茉莉来放音乐哦，照着节奏扫会更快～"}),...campVoice(G,"rin",{rin:"我做了打扫轮值表，每个人的工作量都一样"}),...campVoice(G,"fah",{fah:"扫得最快的人免费吃冰！珐请客！"}),...campVoice(G,"ploy",{ploy:"……拖地也像在练步法"})].slice(0,3)},
  {choice:[{t:"自己也一起帮忙",fx:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,f.morale+3);add(G,f.id,"bond",1);});G.camp.beauty=(G.camp.beauty||0)+1;},then:[{n:"nar",t:"广场干净得认不出来，大家坐下来喝椰子水休息"}]},
   {t:"买新的打扫用具（฿800）",fx:G=>{G.cash-=800;G.camp.beauty=(G.camp.beauty||0)+1;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+1));},then:[{n:"nar",t:"多亏新拖把，只花了以前一半的时间就做完了"}]}]}]},
 {id:"camp_after_loss",annual:true,pri:1,look:"casual",bg:"night",when:G=>G.week>=6&&G.week<=46&&roster(G).length>=2&&(G.cal||[]).some(c=>(c.season||1)===yr(G)&&c.res==="L"&&c.absWeek!=null&&gameWeek(G)-c.absWeek<=2),steps:[
  {inject:G=>{const L=(G.cal||[]).filter(c=>(c.season||1)===yr(G)&&c.res==="L").slice(-1)[0],f=L&&G.F[L.a];return [{n:"nar",t:f?`比赛后的夜晚，输掉的是 ${f.name}，没有人让她一个人吃饭，大家都端着菜，在拳馆广场中央围坐成一圈`:"难熬的比赛之后，晚上大家带着菜来，在拳馆广场中央围成一圈"},...(f?[{n:f.id,f:"sad",l:"casual",t:"对不起，让大家失望了……"}]:[])];}},
  {inject:G=>{const others=roster(G).filter(x=>{const L=(G.cal||[]).filter(c=>c.res==="L").slice(-1)[0];return !L||x.id!==L.a;}).slice(0,2);return others.map(o=>({n:o.id,f:"happy",l:"casual",t:{kati:"输一次，不代表会一直输。明天早上五点，跑道见！",mali:"多吃一点哦，茉莉做了特制煎蛋卷～",rin:"录像我看过了，有三个地方，两周就能改好",fah:"珐也这样输过，后来又能赢了哦。相信珐！",ploy:"我第一次输是十四岁，哭了一整晚……然后继续练"}[o.id]||"我们都站在你这边"}));}},
  {n:"coach",t:"好好吃，好好睡，然后重来。这间拳馆，没有人是一个人输的"},
  {inject:G=>{roster(G).forEach(f=>{f.morale=Math.min(100,f.morale+4);});return [{n:"nar",t:"（全员士气上升了）"}];}}]},
 {id:"camp_open_house",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=17&&G.week<=19&&roster(G).length>0,steps:[
  {n:"nar",t:G=>yr(G)>=5?`拳馆年度开放日，第 ${yr(G)} 年，家长的队伍排到了巷口，还有人从别的县开车过来`:yr(G)>=3?"今年的开放日，好几个县的孩子都来参观，诗里猜拳馆的名字，开始在这一带传开了":"村民们顺路来看刚重新开张的拳馆，孩子们趴在围栏上，看哥哥姐姐们练习"},
  {inject:G=>campVoice(G,"kati",{kati:yr(G)>=3?"爷爷还在的时候，开放日也是这么多人":"爷爷看到一定很高兴，孩子们又对泰拳感兴趣了"})},
  {choice:[{t:"开免费体验课",fx:G=>{G.rep+=yr(G)>=3?1:.6;},then:[{n:"nar",t:"孩子们试着缠缠手带、踢手靶，很多家庭记下拳馆的名字才回去（名望上升）"}]},
   {t:"卖参观训练的票",fx:G=>{const v=yr(G)>=5?4000:yr(G)>=3?2500:1000;G.cash+=v;},then:[{inject:G=>[{n:"nar",t:`卖票赚了 ${fmt(yr(G)>=5?4000:yr(G)>=3?2500:1000)} ，进了拳馆的账`}]}]}]}]},
 {id:"camp_community_fair",annual:true,pri:1,look:"casual",bg:"fair",when:G=>G.week>=35&&G.week<=37&&roster(G).length>=2,steps:[
  {n:"nar",t:G=>yr(G)>=3?"今年社区庆典又来了，广场上挤满来看诗里猜拳馆的人，还有人举着选手名字的应援牌":"社区庆典第一次邀请诗里猜拳馆来摆摊，旁边是炸肉丸和射飞镖的摊位"},
  {inject:G=>[...campVoice(G,"mali",{mali:"摊位前的吆喝交给茉莉吧，茉莉是全馆声音最大的～"}),...campVoice(G,"fah",{fah:"珐在空中踢破西瓜给大家看！大家绝对会尖叫"})].slice(0,1)},
  {choice:[{t:"为孩子们示范泰拳",fx:G=>{G.rep+=yr(G)>=3?1.2:.6;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+3));},then:[{n:"nar",t:"一个小女孩来要签名签在衣服上，大家都笑得合不拢嘴（名望和士气上升）"}]},
   {t:"卖拳馆周边",fx:G=>{G.cash+=yr(G)>=3?3000:1200;},then:[{inject:G=>[{n:"nar",t:`拳馆花纹的缠手带中午前就卖光了，赚了 ${fmt(yr(G)>=3?3000:1200)}`}]}]}]}]}
);
// v1.86: the district chief reads the year's lucky colour and announces the camp beauty contest
EVENTS.push({id:"nai_color",annual:true,pri:2,look:"casual",bg:"camp",when:G=>G.week>=((G.season||1)===1?4:2)&&G.week<CONTEST_WEEK,steps:[
  {n:"nar",t:G=>(G.season||1)===1?"县公所的皮卡停在拳馆门口，一位穿卡其制服的男士拿着茶色皮革文件夹走了下来":`年初，诗里猜拳馆的第 ${G.season} 县公所的车又停在拳馆门口，县长跟每年一样，笑容满面地走下来`},
  {n:"npc",who:"县长",img:"nai",t:G=>(G.season||1)===1?"各位好，我是这个县的县长。听说诗里猜拳馆重新开张了，恭喜恭喜":"各位好，今年诗里猜拳馆还是一样热闹呢"},
  {n:"npc",who:"县长",img:"nai",t:G=>`今年县里的算命师已经翻过书了，年度幸运色是“${yearColor(G).n}" ${yearColor(G).luck}`},
  {n:"npc",who:"县长",img:"nai",t:`第${CONTEST_WEEK}周 ”。我会亲自走访每一间拳馆，这是年度最美拳馆评选，七个项目打分，每项十分`},
  {n:"npc",who:"县长",img:"nai",t:G=>`摆设如果是 ${yearColor(G).n} 有额外加分哦，还有，别忘了打扫广场。去年 ${(G.contests&&G.contests[(G.season||1)-1]&&G.contests[(G.season||1)-1].rank===1)?" 这间拳馆做得非常好":"黄金虎从年初就开始准备了哦"}`},
  {n:"coach",t:G=>`${yearColor(G).n}是吗……经理，要不要去看看拳馆布置画面？颜色对的东西会有标示`}]});

/* v1.88 yearly theme scenes (annual — play once in the year that drew the theme) */
EVENTS.push(
{id:"yt_intro_flood",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="flood"&&G.week>=1,steps:[{"n": "nar", "t": "气象预报说，今年的雨会比哪一年都猛。拳馆隔壁的大叔从年初就开始把东西往高处搬"},{n:"coach",t:G=>`我们拳馆地势是全区最低的，水一来总是我们先遭殃，大概第14周左右，要小心 ${ME(G)}`},{"n": "kati", "f": "happy", "l": "casual", "t": "没问题！爷爷以前让我在水里练习，说对锻炼腿有好处……搞不好是被他骗了"},{n:"nar",t:"🌊 洪水之年：雨季第14〜16周训练效果80%，学员也只能来一半"}]},
{id:"yt_flood_hit",annual:true,pri:3,look:"casual",bg:"camp",when:G=>ytIn(G,"flood"),steps:[{fx:G=>{const L=(G.fac&&G.fac.floodwall)||0;G.cash-=trbC(G,L>=2?1500:L>=1?3000:6000);if(L<2)G.disaster={name:"洪水",untilAbs:absWeek(G)+(L>=1?2:3),inc:.5};}},{"n": "nar", "t": "一夜之间屏河泛滥，拳馆淹到膝盖。沙袋像浮标一样漂着，斗鸡跳上拳台，一脸不满地往下看"},{n:"coach",t:G=>{const L=(G.fac&&G.fac.floodwall)||0;return L>=2?"今年的水真的很猛，不过垫高的地方帮了大忙，只花了清洗费 "+trbB(G,1500)+" 几乎可以照常训练":L>=1?"沙袋堤挡住了一半，修理费 "+trbB(G,3000)+" 这两周学员只来一半":"修理费 "+trbB(G,6000)+" 这三周没法好好训练，学员也只来一半";}},{"n": "kati", "f": "happy", "l": "casual", "t": "说不定练出了踢水的力气！……好像安慰不到什么呢"}]},
{id:"yt_flood_end",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="flood"&&G.week>=17&&G.week<=19,steps:[{fx:G=>{roster(G).forEach(f=>f.morale=Math.min(100,f.morale+3));}},{"n": "nar", "t": "水退了以后，全区的人都拿着扫帚来帮忙打扫拳馆，还有人请大家吃糯米饭和炸猪肉"},{"n": "npc", "who": "诗姨 · 卖菜的", "t": "去年，这间拳馆的孩子帮阿姨把菜从水里搬出来，今年换阿姨来帮忙还人情"},{n:"nar",t:"全员士气 +3"}]},
{id:"yt_intro_sponsor",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="sponsor"&&G.week>=1,steps:[{"n": "nar", "t": "一个西装男子拿着文件夹走下面包车，说是新的能量饮料品牌派来的"},{"n": "npc", "who": "“再撑一下”品牌经理", "t": "到第40周为止，每周付两千铢，只要在短裤上放标志。第40周前拳馆拿到8胜，再加奖金两万"},{choice:[{t:"接受提案，放上“再撑一下”的标志",fx:G=>{G.yt.acc=1;},then:[{"n": "kati", "f": "flustered", "l": "casual", "t": "标志好大……比我的名字还大"}]},{t:"礼貌地婉拒",nk:1,then:[{"n": "coach", "t": "这样就好。猜师傅的短裤上，从来没放过标志"}]}]}]},
{id:"yt_sponsor_end",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="sponsor"&&G.yt.acc&&G.week>=41,steps:[{fx:G=>{const w=ytSponsorWins(G);G.yt.win=w;if(w>=8)G.cash+=20000;}},{n:"npc",who:"“再撑一下”品牌经理",t:G=>G.yt.win>=8?`今年拳馆赢了 ${G.yt.win} 场！照合约付奖金两万，明年我们再重新谈`:`今年已赢 ${G.yt.win!=null?G.yt.win:ytSponsorWins(G)} 场，还不到八场，奖金只能等明年了。谢谢你们一整年都放着标志`}]},
{id:"yt_intro_pm25",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="pm25"&&G.week>=1,steps:[{"n": "nar", "t": "年初的新闻说，今年干季的山火会很严重，粉尘季会比往年来得早"},{"n": "coach", "t": "第37周到46周左右，烟会笼罩整个镇，户外训练效果会下降。有钱的话，装有空气净化的室内训练场会有用，不过很贵"},{n:"nar",t:"😷 PM2.5之年：第37〜46周训练效果下降。净化训练场在拳馆管理画面里"}]},
{id:"yt_pm_start",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytIn(G,"pm25"),steps:[{"n": "nar", "t": "今天早上看不到素贴山，天空是混浊的橙色，大家都戴着口罩来训练"},{"n": "kati", "f": "pout", "l": "casual", "t": "一吸气，就像在吃烧焦的饭……"},{n:"coach",t:G=>G.fac.airgym?"幸好有净化训练场，可以在里面尽情训练":"这阵子练轻一点。想帮村民的，可以在拳馆活动里去发口罩"}]},
{id:"yt_intro_tourist",annual:true,pri:2,look:"casual",bg:"market",when:G=>ytKey(G)==="tourist"&&G.week>=1,steps:[{"n": "nar", "t": "航空公司开了新的直飞航线，镇上到处都是观光客，每天都有人在拳馆门口拍照"},{"n": "coach", "t": "今年学费可以涨20%。不过拳馆会变忙，孩子们每周都会累一点"},{"n": "kati", "f": "happy", "l": "casual", "t": "得重新练习“How are you”了"}]},
{id:"yt_intro_tv",annual:true,pri:2,look:"casual",bg:"camp",when:G=>ytKey(G)==="tv"&&G.week>=1,steps:[{"n": "nar", "t": "《为生活而战的泰拳馆》节目组来申请跟拍一整年，摄影机哪里都跟，连丹师傅吃饭的时候也不例外"},{"n": "coach", "t": "赢了会在电视上出名，输了也会在电视上出名，小心点"},{"n": "kati", "f": "flustered", "l": "casual", "t": "可以让我先化个妆吗……"},{n:"nar",t:"📺 电视节目之年：赢了名望大幅上升，输了稍微下降"}]});

/* v1.88 camp lottery — Coach Daeng asks for a number three times a year (the ticket picker opens right after) */
EVENTS.push(
{id:"lotto_ask_0",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=LOTTO_WK[0]&&G.week<=LOTTO_WK[0]+2&&!lottoDraw(G,0)&&(G.week===LOTTO_WK[0]+2||!(G.region&&G.region.trip&&G.region.trip.wk===G.week)),steps:[{n:"coach",t:"经理，这期彩票帮我选号码吧。我自己选了三十年，只中过一次尾数，还是在征兵抽签那年"},{fx:G=>{lottoSt(G).ask=0;}}]},
{id:"lotto_ask_1",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=LOTTO_WK[1]&&G.week<=LOTTO_WK[1]+2&&!lottoDraw(G,1)&&(G.week===LOTTO_WK[1]+2||!(G.region&&G.region.trip&&G.region.trip.wk===G.week)),steps:[{n:"coach",t:"我去拜了寺庙后面的老坡垒树，树仙没给号码，只给了蚊子……经理，你替我选吧"},{fx:G=>{lottoSt(G).ask=1;}}]},
{id:"lotto_ask_2",annual:true,pri:1,look:"casual",bg:"camp",when:G=>G.week>=LOTTO_WK[2]&&G.week<=LOTTO_WK[2]+2&&!lottoDraw(G,2)&&(G.week===LOTTO_WK[2]+2||!(G.region&&G.region.trip&&G.region.trip.wk===G.week)),steps:[{n:"coach",t:"今年最后一次开奖了。听说拳馆的孩子们每人凑了二十铢，要请经理来选。没中的话，孩子们会怪经理，不是怪我哦"},{fx:G=>{lottoSt(G).ask=2;}}]});
const MONO_FEST={"kati":{"sports":[{"n":"nar","t":"运动会结束了，县里学校的操场上，只剩下还没人收的彩色旗子。卡蒂拉着你的手，回到那条熟悉的跑道"},{"n":"kati","f":"happy","l":"casual","t":"小时候，爷爷每晚都陪我在这个操场跑步。明明跑得很慢，却从来不肯输给我"},{"n":"kati","f":"flustered","l":"casual","t":"所以我想跟你跑一次。就我们两个人，没有人计时，也没有人加油"},{"n":"nar","t":"卡蒂在起跑线上压低身子，眼睛亮得像个十岁的孩子"},{"choice":[{"t":"全力跑，不放水","b":2,"then":[{"n":"nar","t":"你输了三个车身的距离，卡蒂喘着气跑回你身边"},{"n":"kati","f":"happy","l":"casual","t":"跟爷爷一样，不放水呢！……不过爷爷可从来没输过这么多"}]},{"t":"牵起她的手一起跑","b":3,"then":[{"n":"nar","t":"两个人同时冲过终点，谁先到没有人知道，也没有人想知道"},{"n":"kati","f":"flustered","l":"casual","t":"……这样也很好呢。我从来没有跟谁一起冲过终点"}]}]},{"n":"kati","f":"happy","l":"casual","t":"明年也再跑一次吧，这样每年都有事可以跟爷爷说"},{"n":"nar","t":"操场的灯一盏一盏熄灭，两个人慢慢走回拳馆，谁都不赶时间"}],"loy":[{"n":"nar","t":"天灯节的夜晚，清迈的天空满是天灯。卡蒂拿着一盏天灯，带你来到远离人声的拳馆屋顶"},{"n":"kati","f":"happy","l":"casual","t":"爷爷喜欢从这里放天灯，他说拳馆的屋顶是全县离天空最近的地方"},{"n":"nar","t":"卡蒂在天灯边缘，系上了一小截褪色的旧缠手带"},{"n":"kati","f":"flustered","l":"casual","t":"这是爷爷第一次帮我缠的缠手带……今年，我想让爷爷知道，我已经不是一个人了"},{"n":"nar","t":"天灯的火亮了起来，风吹过，天灯开始拉着两个人的手往天空去"},{"choice":[{"t":"大声说出愿望，让爷爷听到","b":3,"then":[{"n":"nar","t":"你告诉猜师傅，会尽全力照顾好他的孙女。声音很小，却很清楚"},{"n":"kati","f":"flustered","l":"casual","t":"……爷爷绝对听到了，我看到天灯晃了一下"}]},{"t":"默默地一起放手","b":2,"then":[{"n":"nar","t":"天灯一直往上升，直到混进其他灯火里分不出来，卡蒂久久地看着它"},{"n":"kati","f":"happy","l":"casual","t":"不说话爷爷也听得到哦，因为爷爷不喜欢话多的人"}]}]},{"n":"nar","t":"那天晚上，卡蒂靠在你肩上，一直看到最后一盏天灯消失在空中"}],"newyear":[{"n":"nar","t":"1月1日早上六点整，阿丹姨的咖喱面店才刚端出咖喱锅，卡蒂已经在店门口等着了"},{"n":"kati","f":"happy","l":"casual","t":"每年新年，我和爷爷都是阿丹姨的第一组客人。爷爷说，一年从好吃的开始，一整年都不愁吃"},{"n":"npc","who":"阿丹姨","t":"今年是两个人来啊，卡蒂……两碗我都给你们大块的肉"},{"n":"kati","f":"flustered","l":"casual","t":"阿丹姨！不用说得那么大声啦！"},{"n":"nar","t":"两碗咖喱面摆在面前，热气在清晨的冷空气里升起"},{"choice":[{"t":"把大块鸡肉夹给她","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"……爷爷每年也都是这样。你怎么知道的"}]},{"t":"问她今年想要什么","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"再一条腰带！……还有，明年也想两个人来这里吃。可以许两个愿望吗"}]}]},{"n":"kati","f":"happy","l":"casual","t":"新年快乐。今年从两样好东西开始了呢，咖喱面，还有你"},{"n":"nar","t":"阿丹姨在咖喱锅后面偷笑，卡蒂红着耳朵低头继续吃"}],"songkran":[{"n":"nar","t":"4月13日，是泼水节，也是卡蒂的生日。天亮前，卡蒂端着一钵香水，带你来到猜师傅照片的供桌前"},{"n":"kati","f":"happy","l":"casual","t":"先给爷爷洒水吧，爷爷第一个"},{"n":"nar","t":"卡蒂慢慢把香水淋在爷爷照片的手上，然后转过身，把水钵递给你"},{"n":"kati","f":"flustered","l":"casual","t":"还有……今天是我的生日。爷爷每年都会给我洒水祝福。今年……可以请你代替爷爷吗"},{"choice":[{"t":"洒水祝福她，能一直打到最后","b":3,"then":[{"n":"kati","f":"sad","l":"casual","t":"……爷爷每年也都是这样祝福我的，一字不差"},{"n":"nar","t":"卡蒂红着眼眶笑了，赶在有人看到之前急忙擦掉"}]},{"t":"洒水祝福她，每天都幸福","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"每天吗……那你得每天都在才行，不然不会实现哦"}]}]},{"n":"nar","t":"你一放下水钵，卡蒂就抓起藏在供桌后面的水枪"},{"n":"kati","f":"happy","l":"casual","t":"仪式结束了！现在开始，才是真正的泼水节！"},{"n":"nar","t":"那天还没到中午，两个人就从头湿到脚了。路过的丹师傅，假装什么都没看见"}]},"mali":{"sports":[{"n":"nar","t":"运动会的最后一项，是给村民参加的两人三脚。你还没回答，茉莉就用格子浴布把自己的脚踝和你的绑在一起了"},{"n":"mali","f":"happy","l":"casual","t":"左、右、左、右～，要跟上茉莉哦，茉莉可是幼儿园的两人三脚冠军"},{"n":"nar","t":"你和茉莉跌倒了两次，两次都笑着爬起来，第四名冲过终点"},{"n":"mali","f":"flustered","l":"casual","t":"……小时候，陪茉莉玩两人三脚的是爸爸，每年都是"},{"n":"mali","f":"sad","l":"casual","t":"爸爸不在以后，茉莉一次都没参加过这个项目，直到今天"},{"choice":[{"t":"那明年也一起参加吧","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"说好了哦！茉莉会练习，让你明年只跌倒一次"}]},{"t":"布解开了，也没有放开她的手","b":2,"then":[{"n":"nar","t":"茉莉看着还牵在一起的手，沉默了好久，一点都不像她"},{"n":"mali","f":"flustered","l":"casual","t":"……这条浴布，茉莉收着哦，不洗了"}]}]},{"n":"nar","t":"茉莉拿到了第四名的缎带，一整年都系在包包上"}],"loy":[{"n":"nar","t":"水灯节前，茉莉在拳馆后面的树下做鸡蛋花水灯，两盏小小的水灯并排放着"},{"n":"mali","f":"happy","l":"casual","t":"这是我们的。这个小的是……爸爸的"},{"n":"mali","f":"flustered","l":"casual","t":"在猜也的家，茉莉和妈妈每年都给爸爸放水灯。今年回不去，所以想在这里放，跟你一起"},{"n":"nar","t":"那天晚上的河边，茉莉先把爸爸的水灯放到水上，接着再放两个人的"},{"n":"mali","f":"flustered","l":"casual","t":"爸爸，这就是茉莉常说的那个人哦……比茉莉说的还要温柔呢"},{"choice":[{"t":"告诉爸爸，茉莉由我来照顾","b":3,"then":[{"n":"mali","f":"sad","l":"casual","t":"……茉莉没有哭哦，没有哭，只是线香的烟跑进眼睛了"},{"n":"nar","t":"四周一根点着的线香都没有"}]},{"t":"默默坐在旁边，直到水灯看不见为止","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"谢谢你什么都没问……茉莉偶尔也有想安静一下的时候"}]}]},{"n":"nar","t":"两盏水灯一起漂走，消失在河弯的另一头。小的那盏在前面，大的紧紧跟在后面"}],"newyear":[{"n":"nar","t":"离半夜还有五分钟，茉莉让你坐到手机镜头前。屏幕另一头是猜也的木屋，三个孩子把画面挤得满满的"},{"n":"npc","who":"茉莉的弟妹们","t":"茉莉姐姐！那是你对象吧！比照片还好看！"},{"n":"mali","f":"flustered","l":"casual","t":"大家先安静一下！……妈妈，这就是我说的那个人"},{"n":"npc","who":"茉莉的妈妈","t":"茉莉就拜托你了，我女儿很会吃，可是从来不喊累"},{"n":"nar","t":"第一发烟火在空中绽开，孩子们大喊新年快乐，喊得喇叭都快破了"},{"choice":[{"t":"告诉妈妈，明年会带茉莉回家","b":3,"then":[{"n":"npc","who":"茉莉的妈妈","t":"那妈妈先多准备一个睡觉的地方"},{"n":"mali","f":"flustered","l":"casual","t":"妈妈！……被子要分开哦，妈妈，分开！"}]},{"t":"告诉弟弟妹妹，茉莉姐姐是全馆最强的","b":2,"then":[{"n":"npc","who":"茉莉的弟妹们","t":"太好了！茉莉姐姐最强！"},{"n":"mali","f":"happy","l":"casual","t":"谢谢你。他们会在学校炫耀一整个学期哦～"}]}]},{"n":"nar","t":"挂了电话，茉莉还把手机紧紧抱在胸前，好像整个家都在里面"},{"n":"mali","f":"happy","l":"casual","t":"今年新年，茉莉已经收到礼物了。茉莉的家人认识你了"}],"songkran":[{"n":"nar","t":"泼水节，茉莉早上五点就开始编茉莉花环，摆满了整张桌子"},{"n":"mali","f":"happy","l":"casual","t":"这是丹师傅的，这是拳馆隔壁奶奶的，这是供在猜师傅照片前的～。还有，这个是……"},{"n":"mali","f":"flustered","l":"casual","t":"你的。编了双层，茉莉从来没有这样给谁编过哦"},{"n":"nar","t":"你伸出手，茉莉却收了回去，亲手戴在你的手腕上"},{"n":"mali","f":"happy","l":"casual","t":"仪式完成。那接下来……"},{"n":"nar","t":"茉莉从桌子底下拿出全市场最大的水枪，笑容比平常甜了一倍"},{"choice":[{"t":"逃跑","b":2,"then":[{"n":"nar","t":"才跑三步，就发现茉莉比想象中准得多"},{"n":"mali","f":"happy","l":"casual","t":"猜也派泰拳教的是，把力量存起来，一发命中～"}]},{"t":"乖乖站着挨喷，抱住花环不让它湿","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"……你怎么先担心花环，不担心自己啦。这样茉莉就喷不下手了"}]}]},{"n":"nar","t":"那天傍晚，你手腕上的花环已经蔫了，茉莉却挑出最漂亮的一朵，压在本子里做成押花"}]},"rin":{"sports":[{"n":"nar","t":"运动会早就结束了，琳还坐在帐篷下，脖子上挂着码表。明明讨厌人多，今天却一直忍到最后"},{"n":"rin","f":"flustered","l":"casual","t":"我有一个请求。请帮我计时一次100米，现在操场空了"},{"n":"rin","f":"sad","l":"casual","t":"从被KO的那天起，我在别人面前做任何事，一定会先计算……这次我想试试看"},{"n":"nar","t":"琳起跑很慢，姿势也不漂亮，却一步都没放慢，一路跑到终点"},{"n":"rin","f":"flustered","l":"casual","t":"……几秒？"},{"choice":[{"t":"老实告诉她成绩","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"比拳馆平均慢1.8秒……真不可思议，我一点都不觉得讨厌"}]},{"t":"告诉她，没看码表，只顾着看她","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"这个跑姿很糟糕……不过，我不会删掉"}]}]},{"n":"nar","t":"琳在黑色笔记本上写了些什么，偷偷瞄到的，只有行末的两个字：“开心”"}],"loy":[{"n":"nar","t":"水灯节的夜晚，琳没有去拥挤的码头，而是带你来到寺庙后面她常坐着看书的安静池塘"},{"n":"rin","f":"happy","l":"casual","t":"这个池塘没有水流，水灯哪里都不会去，会一直浮在近处。我比较喜欢这样"},{"n":"nar","t":"琳把小小的水灯放到水上，里面有一张折得小小的纸"},{"n":"rin","f":"sad","l":"casual","t":"每年我都会为那天倒在拳台上的十九岁女孩放水灯，想告诉她，已经没事了"},{"n":"rin","f":"flustered","l":"casual","t":"今年的纸上，我写的是“真的已经没事了”……因为有人站在旁边"},{"choice":[{"t":"请她让自己在纸的最后加一行","b":3,"then":[{"n":"nar","t":"你短短写下“我在这里”，把纸折好放回水灯"},{"n":"rin","f":"flustered","l":"casual","t":"……多了一个人帮我确认。现在，我可以相信了"}]},{"t":"在池边的水里，握住她的手","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"你的手，大概比水高三度……请不要放开"}]}]},{"n":"nar","t":"小小的水灯一整晚都在池塘中央漂着，哪里都没去，就跟琳说的一样"}],"newyear":[{"n":"nar","t":"跨年夜，全县都响着烟火声。琳溜出拳馆的宴会，带着一壶黑咖啡，邀你去后山的山丘"},{"n":"rin","f":"happy","l":"casual","t":"从这里看得到全县的烟火，我找这个地方走了三个晚上"},{"n":"nar","t":"琳打开平板，是一张粉彩色的试算表，标题写着“我们的一年”"},{"n":"rin","f":"flustered","l":"casual","t":"一格是一个星期，粉红色是有一起度过的星期。今年……几乎全是粉红色"},{"n":"nar","t":"只有三格是灰色，琳一格一格指着，每一格的原因她都说得出来"},{"choice":[{"t":"答应她，明年不会再有灰色的格子","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"这个约定，我会用粗体记录在明年表格的A1"}]},{"t":"请她给你看最喜欢哪一格","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"这一格，第32周。没有什么特别的，只是一起吃了饭……我自己也不知道为什么"}]}]},{"n":"nar","t":"那晚最后一发烟火绽放成粉红色，琳轻轻笑了，好像在说，跟自己的表格正好相配"}],"songkran":[{"n":"nar","t":"泼水节，全县都在吵吵闹闹地泼水，琳一大早带你去安静的寺庙，用自己按精确比例调配的香水浴佛"},{"n":"rin","f":"happy","l":"casual","t":"在曼谷的时候，每年泼水节我都关在房间里。是隆路的人，比我能承受的多太多了"},{"n":"rin","f":"flustered","l":"casual","t":"不过今年，我想试试泼水，只跟你。计划我已经拟好了"},{"n":"nar","t":"回到拳馆，你才刚踏进训练场的门半步，一整桶冷水就从正上方分毫不差地淋了下来"},{"n":"rin","f":"happy","l":"casual","t":"照计划进行！角度45度，水量8升，用沙袋测试过五次"},{"choice":[{"t":"用整条水管反击","b":2,"then":[{"n":"rin","f":"surprised","l":"casual","t":"等一下！这不在模型里！……不公平！"},{"n":"nar","t":"十分钟后，琳比你还湿，笑得比来到拳馆以后的任何时候都大声"}]},{"t":"夸她，计划完美无缺","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"……谢谢。我没有预想过会被夸奖，不知道该摆什么表情"}]}]},{"n":"nar","t":"那天傍晚，琳在笔记本里把今年的泼水节写成“人太多：一个人”，画上了两条底线"}]},"ploy":{"sports":[{"n":"nar","t":"运动会后，珀洛伊还没回去，在空荡荡的操场上，用石灰把跑道的白线重新画得更直"},{"n":"ploy","f":"happy","l":"casual","t":"我爸是体育老师，运动会是爸的日子。我是跟着这些石灰线长大的"},{"n":"ploy","f":"happy","l":"casual","t":"过来，我教你正确的起跑姿势。你今天早上的起跑，很糟"},{"n":"nar","t":"珀洛伊一处一处调整你的膝盖、肩膀、指尖，跟缝缠手带时一样，安静又有耐心"},{"n":"ploy","f":"flustered","l":"casual","t":"……小时候，爸就是这样帮我调姿势的。没想到会有换我帮别人的一天"},{"choice":[{"t":"照她教的起跑，全力冲刺","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"好了百分之三十……我讲话怎么像琳了。算了，真的变好了"}]},{"t":"请她再帮你调一次姿势","b":3,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"姿势已经对了，不用再调……好吧，再一次就好"}]}]},{"n":"ploy","f":"happy","l":"casual","t":"明天打电话跟爸说吧，他绝对会问起跑几秒"},{"n":"nar","t":"珀洛伊画的石灰线每条都笔直，只有你站的那一条，故意弯了一点点"}],"loy":[{"n":"nar","t":"珀洛伊不喜欢拥挤的码头，她约你早上五点，在还笼着薄雾的寺庙码头一起放水灯"},{"n":"ploy","f":"happy","l":"casual","t":"很准时，不错……水灯我准备好了，只有一盏，一起放"},{"n":"nar","t":"水灯里，叠好放着黄金虎黑金色的队长臂章"},{"n":"ploy","f":"sad","l":"casual","t":"我戴了三年。每天早上绑上它，都告诉自己不能输，因为后辈们在看"},{"n":"ploy","f":"flustered","l":"casual","t":"现在我想打，是因为想打，不是因为不能输……陪我一起放吧？"},{"choice":[{"t":"跟她一起放水灯","b":3,"then":[{"n":"nar","t":"水灯消失在雾里，珀洛伊一直目送到看不见，一直紧绷的肩膀慢慢放了下来"}]},{"t":"问她真的放手没关系吗","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"没关系。要是还犹豫，我不会凌晨四点起来"},{"n":"nar","t":"她自己把水灯放到水上，然后改握住了你的手"}]}]},{"n":"ploy","f":"happy","l":"casual","t":"好轻……没想到这只手臂可以变得这么轻"},{"n":"nar","t":"回去的路上，珀洛伊从保温瓶倒了一杯热茶给你。这次，她没有说是泡多了"}],"newyear":[{"n":"nar","t":"1月1日，是大家的新年，也是珀洛伊的生日。零点过五分，你端着一杯热茶敲了她的房门"},{"n":"ploy","f":"surprised","l":"casual","t":"……你怎么知道的。我没跟拳馆任何人说过"},{"n":"ploy","f":"sad","l":"casual","t":"我的生日每年都跟新年撞在一起，大家都在庆祝新年，没有人记得，所以我习惯一大早一个人去练习"},{"n":"nar","t":"珀洛伊双手接过茶，看着冒起的热气，看了比平常更久"},{"choice":[{"t":"告诉她，今年会陪她去晨练","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"早上五点整哦。迟到一分钟，我就自己先跑一圈"},{"n":"nar","t":"早上五点整，你已经在拳馆门口等着。珀洛伊停下脚步，露出你见过最灿烂的笑容"}]},{"t":"请她许一个生日愿望","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"希望眼前的人，每年都准时来……就这样，不准笑"}]}]},{"n":"ploy","f":"happy","l":"casual","t":"新年快乐……还有，谢谢你记得我的生日"}],"songkran":[{"n":"nar","t":"泼水节，珀洛伊不肯出去玩水，在拳馆静静缝着缠手带。这时你端着一钵香水走了进来"},{"n":"ploy","f":"happy","l":"casual","t":"来得正好。我年纪比较大，照习俗，你得给我洒水，然后领我的祝福"},{"n":"nar","t":"珀洛伊一本正经地伸出双手，嘴角却微微抽动"},{"choice":[{"t":"诚心诚意地把水淋在她手上","b":3,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"……祝你守时，祝你不受伤，祝你一直待在这里"},{"n":"ploy","f":"happy","l":"casual","t":"我的祝福很灵的，我爸说的"}]},{"t":"恶作剧，把整钵水从她头上淋下去","b":2,"then":[{"n":"nar","t":"拳馆安静了两秒"},{"n":"ploy","f":"sad","l":"casual","t":"……你会后悔的"},{"n":"nar","t":"珀洛伊一点都不着急，朝洗拳台用的水管走去"}]}]},{"n":"nar","t":"那天傍晚，珀洛伊缝到一半的缠手带里，又多了一副用紫线绣着你名字的"}]},"fah":{"sports":[{"n":"nar","t":"珐在100米赛跑输给黄金虎半步，抱着膝盖坐在观众席，已经三十分钟没跟任何人说话"},{"n":"fah","f":"angry","l":"casual","t":"不用来安慰珐！珐才没有不甘心！只是……有点生气而已！"},{"n":"fah","f":"happy","l":"casual","t":"你，跟珐比赛跑步，从这里到巷口的7-11，输的请吃香肠"},{"n":"nar","t":"珐没等数完就冲了出去，可是快到店门口的时候，明显放慢了速度"},{"choice":[{"t":"从她让出来的路冲过终点","b":2,"then":[{"n":"fah","f":"pout","l":"casual","t":"你看！是你赢了！才不是放水！只是脚抽筋！"},{"n":"nar","t":"珐吃了三根你请的香肠，每吃一根，心情就好一点"}]},{"t":"放慢脚步，跟她一起走进店里","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"……为什么不超过去！这样到底谁请客啦！"},{"n":"fah","f":"happy","l":"casual","t":"好啦，珐请。一人一半哦，才不是珐人好！"}]}]},{"n":"fah","f":"happy","l":"casual","t":"明年不会再输给黄金虎！……你要来看哦。不来也没差啦！可是要来哦！"}],"loy":[{"n":"nar","t":"水灯节的夜晚，珐把奶奶的旧摩托车推到拳馆门口，扔了一顶安全帽给你"},{"n":"fah","f":"happy","l":"casual","t":"上车！镇上的码头挤死了，珐知道更好的地方"},{"n":"nar","t":"珐载着你沿屏河骑，来到离她第一个家不远的旧木码头，手里拿着两盏水灯"},{"n":"fah","f":"sad","l":"casual","t":"这盏是奶奶的，希望奶奶健健康康。这盏……不是给谁的，是为还在等人的人放的"},{"n":"fah","f":"flustered","l":"casual","t":"……珐已经没有在等了！只是以防万一才放的！"},{"choice":[{"t":"告诉她，以后一直都会有人在等珐","b":3,"then":[{"n":"fah","f":"sad","l":"casual","t":"……不要说那种话啦，人家还没有心理准备"},{"n":"nar","t":"珐把脸转向河面，可是回去的路上，一直没有把手收回去"}]},{"t":"帮忙点亮奶奶水灯上的蜡烛","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"奶奶绝对会高兴，她一直想见你！……是奶奶说的，不是珐哦！"}]}]},{"n":"nar","t":"两盏水灯漂向屏河中央，烛火摇晃着，却没有熄灭"}],"newyear":[{"n":"nar","t":"跨年夜，大家都上屋顶看烟火。珐说困了要先睡，你却在屋顶水塔后面，发现她捂着耳朵"},{"n":"fah","f":"angry","l":"casual","t":"不要用那种眼神看珐！才不是怕烟火！只是声音很像打雷！"},{"n":"fah","f":"sad","l":"casual","t":"自己放的鞭炮没关系，因为知道什么时候会响……可是全镇的烟火一起响，就不知道下一发什么时候来"},{"n":"nar","t":"一发大烟火轰然炸开，珐吓得一抖，肩膀撞上了你"},{"choice":[{"t":"用手捂住她的耳朵","b":3,"then":[{"n":"nar","t":"烟火声变小了，珐好久都没有动，然后把脸埋进你的手臂"},{"n":"fah","f":"flustered","l":"casual","t":"……不准跟别人说，说了珐踢你"}]},{"t":"邀她比赛数烟火，让她忘掉声音","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"十七！十八！……珐数得比较多！珐赢了！"},{"n":"nar","t":"不知不觉，珐已经忘了要捂耳朵"}]}]},{"n":"fah","f":"flustered","l":"casual","t":"新年快乐！……今年珐没有一个人躲起来哦。你可以高兴，珐准了"},{"n":"nar","t":"最后一发烟火熄灭好久了，珐还是没有放开你的袖子"}],"songkran":[{"n":"nar","t":"泼水节，珐拿着两把水枪、一桶冰块，还有一副策划了整整一星期的眼神，在拳馆门口等着"},{"n":"fah","f":"happy","l":"casual","t":"一对一！先湿的人输！输的人要跟珐去奶奶家！"},{"n":"nar","t":"十分钟后，两个人同时湿透，分不出胜负"},{"n":"fah","f":"happy","l":"casual","t":"平手，那两个人都去奶奶家！这是珐的规则！"},{"n":"nar","t":"河边的木屋，奶奶坐在凉台上等着。珐给奶奶的手洒水，动作比你见过的任何时候都温柔"},{"n":"npc","who":"珐的奶奶","t":"珐嘴巴坏，心却比谁都软……这孩子就拜托你了"},{"choice":[{"t":"亲口答应奶奶","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"奶奶！不用拜托啦！珐自己会照顾自己！……不过既然都拜托了，就不准反悔哦！"}]},{"t":"自己也给奶奶洒水，领奶奶的祝福","b":2,"then":[{"n":"npc","who":"珐的奶奶","t":"祝你们俩一直在一起，直到像奶奶一样白发苍苍"},{"n":"fah","f":"flustered","l":"casual","t":"……珐的头发早就是银色了啦，奶奶！不算！"}]}]},{"n":"nar","t":"回去的路上，珐骑车的速度只有来时的一半"}]}};
const MONO_AGAIN={"kati":{"sports":"今年可不会像去年那样轻易让你赢哦！","loy":"今年的天灯，我写上了我们两个人的名字，这样爷爷才知道是同一个人","newyear":"阿丹姨已经记住了，今年从昨晚就准备好了两块大鸡肉","songkran":"今年你已经知道该做什么了吧……我等了一年呢"},"mali":{"sports":"去年跌倒了两次，所以今年茉莉做了特训，最多只能跌倒一次哦～","loy":"今年可以跟爸爸聊更久了，因为我们的故事又多了一年份～","newyear":"今年弟弟妹妹在镜头前做了欢迎你的牌子哦，要有心理准备～","songkran":"今年编了三层，明年四层，编到手动不了为止～"},"rin":{"sports":"今年我练习过起跑，预计快0.4秒……还是说，你又打算不看码表？也可以","loy":"今年的纸写得很短，因为已经没有要跟自己道歉的事了","newyear":"今年的表格，粉红色比去年多6.3%，我确认了三次","songkran":"今年我换了战术，水会从哪里来，你绝对不知道"},"ploy":{"sports":"今年我多画了两条线，我的线，还有你的线","loy":"今年已经没有要放手的东西了，只是早上想跟你放水灯","newyear":"早上五点整，跟平常一样呢……今年，不用再担心我会一个人先跑了","songkran":"今年我已经把手伸好等着了。要好好洒水，还是再吃一次水管，你选"},"fah":{"sports":"今年珐没有输给黄金虎！……不过跟你的比赛还是要继续，这是传统嘛！","loy":"奶奶跟你问好，说今年想要更大的水灯","newyear":"……今年没有躲起来哦，是在这里等你，完全不一样吧！","songkran":"去年平手，今年一定分出胜负！不过不管谁赢，都要去奶奶家哦！"}};
const MONO_VAL={"kati":[{"n":"kati","f":"flustered","l":"casual","t":"今年的巧克力是我亲手做的，样子不太好看……不过全馆收得到的，只有你一个"},{"n":"kati","f":"happy","l":"casual","t":"爷爷说情人节不是拳手的节日。……可奶奶偷偷告诉过我，爷爷每年都买玫瑰回家"}],"mali":[{"n":"mali","f":"happy","l":"casual","t":"爱心椰香饼，整整一盘哦～。没有分给别人，全部都是你一个人的"},{"n":"mali","f":"flustered","l":"casual","t":"……其实茉莉试味道吃掉了两个，就当作工钱吧～"}],"rin":[{"n":"rin","f":"flustered","l":"casual","t":"72%黑巧克力。我试吃了十二个牌子，这个牌子的苦味最适合你"},{"n":"rin","f":"happy","l":"casual","t":"以前的情人节晚上，我都一个人分析比赛。今年，请让我休息一晚"}],"ploy":[{"n":"ploy","f":"flustered","l":"casual","t":"我从来没给过谁巧克力……所以缝了新的缠手带代替，内侧绣着两个人的名字"},{"n":"ploy","f":"happy","l":"casual","t":"每天练习都能用。这样你每次缠缠手带，都会想起我……我就是这么打算才缝的"}],"fah":[{"n":"fah","f":"pout","l":"casual","t":"拿去！巧克力！只是多买了一盒，才不是特地为你买的！"},{"n":"fah","f":"flustered","l":"casual","t":"……盒子上有你的名字，只是怕被别人拿走而已，懂了吗！"}]};
Object.assign(LOVER_DATES,{"ploy":[[{"n":"nar","t":"星期天早上六点整，珀洛伊拿着两壶茶在拳馆门口等着","bg":"camp"},{"n":"ploy","f":"flustered","l":"casual","t":"第一次约会……我不知道大家都做些什么，就照自己喜欢的排了计划：跑上寺庙，吃粥，回来"},{"choice":[{"t":"我觉得这是最棒的约会","sc":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"……真的？那就不用改计划了。我担心了一整晚"}]},{"t":"问她可不可以也去一趟咖啡馆","sc":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"计划里没有……不过，好。我记下来，下次约会加上咖啡馆"}]}]}],[{"n":"nar","t":"晚上十点，珀洛伊房间的灯还亮着，她坐在地板上缝新的缠手带","bg":"night"},{"n":"ploy","f":"happy","l":"casual","t":"进来吧，我正在缝你的。你的手比我长大概一个半指节，昨天牵手的时候量的"},{"n":"ploy","f":"flustered","l":"casual","t":"……我不知道该怎么表达感情，只会为重要的人缝缠手带"},{"choice":[{"t":"坐到旁边，请她教你怎么缝","sc":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"慢慢下针……不用急，我们有一整晚的时间"}]},{"t":"告诉她，这也是好好地在表达感情","sc":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"……那我从交往之前就一直在表达了。伤脑筋，原来早就露馅了"}]}]}],[{"n":"nar","t":"珀洛伊把手机递给你，是呵叻打来的视频通话，一位穿运动服的男士挺直背脊坐着","bg":"camp"},{"n":"npc","who":"珀洛伊的爸爸","t":"你好，我是珀洛伊的父亲，听女儿说她有对象了。我只问一件事：你守时吗"},{"choice":[{"t":"守时，跟珀洛伊的约定，我从来没有迟到过","sc":3,"then":[{"n":"npc","who":"珀洛伊的爸爸","t":"很好，那我没有别的问题了"},{"n":"ploy","f":"happy","l":"casual","t":"……这就是爸喜欢你的意思。他只对喜欢的人才会只说这么多"}]},{"t":"老实回答，曾经迟到过两分钟","sc":2,"then":[{"n":"npc","who":"珀洛伊的爸爸","t":"很诚实，好。两分钟可以原谅。三分钟的话，就来呵叻的操场跑步"},{"n":"ploy","f":"flustered","l":"casual","t":"爸！"}]}]}]],"fah":[[{"n":"nar","t":"珐把奶奶的旧摩托车停在拳馆门口，连按三声喇叭","bg":"camp"},{"n":"fah","f":"happy","l":"casual","t":"第一次约会！地点珐选好了！不准抱怨！我们去全府最好吃的香肠店！"},{"n":"fah","f":"flustered","l":"casual","t":"……珐从来没带人来过这家店，这是珐跟奶奶的店。你是第一个，给珐高兴一点"},{"choice":[{"t":"非常高兴","sc":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"那珐请客！只有今天哦！不要习惯了！"}]},{"t":"取笑她，第一次约会竟然是香肠店","sc":1,"then":[{"n":"fah","f":"angry","l":"casual","t":"这家店的香肠，比全府的高级餐厅都好吃！……吃了再说啦！"}]}]}],[{"n":"nar","t":"晚上八点，珐在选手休息室的素描本上画老虎，看到你进来，慌忙合上本子","bg":"night"},{"n":"fah","f":"angry","l":"casual","t":"不准看！……好啦，只能看一页！"},{"n":"nar","t":"那一页上，两只老虎并肩坐着，其中一只回头看着另一只"},{"n":"fah","f":"flustered","l":"casual","t":"奶奶说，老虎代表守护……这只是珐，这只是你。谁守护谁还不知道哦！"},{"choice":[{"t":"请她画一张让你收着","sc":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"可以！不过不准给任何人看！要收在钱包里！"}]},{"t":"告诉她，这两只是在互相守护","sc":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"……你这样回答，珐就没话说了嘛，好诈"}]}]}],[{"n":"nar","t":"那天晚上来了暴风雨，全馆停电，你的房门被轻轻敲了三下","bg":"night"},{"n":"fah","f":"pout","l":"casual","t":"……才不怕！只是珐房间的屋顶漏水！……一点点而已"},{"n":"nar","t":"雷声轰隆作响，珐冲进来，抱着膝盖坐到你的床边，把毯子盖过头顶"},{"choice":[{"t":"一直坐在旁边，直到暴风雨过去","sc":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"……小时候，奶奶也是这样陪珐坐着，什么都不说，只是坐着……谢啦"}]},{"t":"讲好笑的事，盖过雷声","sc":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"一点都不好笑！……再来！再讲一个！"}]}]}]]});
Object.assign(LOVER_FINAL,{"ploy":[{"n":"nar","t":"决赛前的休息室，珀洛伊平常总是比谁都先缠好缠手带，今天却坐着等，右手的缠手带还卷着放在膝上"},{"n":"ploy","f":"flustered","l":"casual","t":"帮我缠好吗？这条缠手带是我缝的，内侧绣着你的名字……我想要你亲手缠上"},{"n":"nar","t":"你一圈一圈缠着，珀洛伊静静坐着，像在清晨的寺庙里一样，呼吸又深又慢"},{"n":"ploy","f":"happy","l":"casual","t":"不管输赢，今晚我都会回到你身边……不是因为不能输，是因为想回来"}],"fah":[{"n":"nar","t":"决赛前的休息室，珐走来走去，已经轻轻踢了置物柜的门三次"},{"n":"fah","f":"angry","l":"casual","t":"才没有紧张！……好啦，有一点点紧张！"},{"n":"fah","f":"flustered","l":"casual","t":"你，坐这里，握一下珐的手，一下下就好。不准说话，也不准看，只能握着"},{"n":"nar","t":"珐的手冰得像冰块，微微发抖，不久后慢慢暖起来，平静了下来"},{"n":"fah","f":"happy","l":"casual","t":"OK！准备好了！你要在拳台角落好好看着珐哦，今天珐是为了你一个人打的！"}]});
Object.assign(LOVER_END,{"ploy":[{"n":"ploy","f":"flustered","l":"casual","t":"茶壶的密码锁，我设成开始交往的那天了……谁都猜不到"}],"fah":[{"n":"fah","f":"flustered","l":"casual","t":"明年也要坐珐的摩托车后座哦！奶奶那辆车的后座已经是你的了！预约好了！"}]});
const MONO_ANNIV={"kati":{"13":[{"n":"nar","t":"星期一早上，你的训练菜单夹板右上角，贴着一张小小的爱心贴纸","bg":"camp"},{"n":"kati","f":"flustered","l":"casual","t":"那张贴纸是我贴的……我们交往三个月了"},{"n":"kati","f":"happy","l":"casual","t":"去打过的拳台，贴纸我全都贴在拳套盒上。不过这张不是哪个拳台的，是专门为今天买的"},{"n":"nar","t":"卡蒂打开拳套盒给你看，盖子上贴满了贴纸，正中央只空着一张的位置"},{"n":"kati","f":"flustered","l":"casual","t":"这个位置，我是留给我们的贴纸的。你来帮我贴好吗"},{"choice":[{"t":"贴在正中央","b":3,"then":[{"n":"kati","f":"happy","l":"casual","t":"正中间……这样我的拳套盒就完整了"}]},{"t":"故意贴歪一点，逗她笑","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"歪了啦！……没关系，这样每次打开盒子，都会想起是谁贴的"}]}]},{"n":"nar","t":"从那天起，卡蒂每次赛前打开拳套盒，都会摸一下那张贴纸"}],"26":[{"n":"nar","t":"满六个月，卡蒂请了一天假，带你搭火车去程逸。古老的寺院里，立着一座快要腐朽的木头拳台","bg":"temple"},{"n":"kati","f":"happy","l":"casual","t":"就是这个拳台，爷爷最后一次比赛的拳台。爷爷每晚都讲给我听，所以每一回合我都记得"},{"n":"nar","t":"一位老人从凉亭里走出来，久久看着卡蒂，然后微笑了"},{"n":"npc","who":"看守寺庙的老爷爷","t":"你是阿猜的孙女吧，站的样子一模一样……那家伙每次来这里，说的都是这个孙女"},{"n":"kati","f":"sad","l":"casual","t":"……爷爷来过这里吗？我完全不知道"},{"n":"npc","who":"看守寺庙的老爷爷","t":"最后那一年常常来，说担心孙女会变成一个人……今天，他也可以放心了"},{"choice":[{"t":"向老人合十，谢谢他告诉你们这些事","b":2,"then":[{"n":"npc","who":"看守寺庙的老爷爷","t":"不用谢我，去跟阿猜说吧。他把孙女送到好人手里了"}]},{"t":"邀卡蒂一起走上爷爷的拳台","b":3,"then":[{"n":"nar","t":"卡蒂站在每走一步就嘎吱作响的木头拳台中央，照爷爷教的，向四方合十行礼"},{"n":"kati","f":"happy","l":"casual","t":"爷爷，我把这个人带来了哦……你已经不用再担心我了"}]}]},{"n":"nar","t":"回去的火车上，卡蒂从第一站就靠在你肩上睡着了，手里还紧紧握着火车票"}],"52":[{"n":"nar","t":"纪念日的晚上，卡蒂双手抱着一个旧布包，敲了你的房门","bg":"night"},{"n":"kati","f":"flustered","l":"casual","t":"这里面，是我从来没跟任何人说过的秘密"},{"n":"nar","t":"布包里是一副褪色的红色小拳套，皮面到处都剥落了"},{"n":"kati","f":"sad","l":"casual","t":"这是我十二岁时，爷爷买给我的第一副拳套。我一直放在枕头底下，爷爷走了以后，每晚都跟它说话"},{"n":"kati","f":"flustered","l":"casual","t":"我想让你拿着其中一只，我拿另一只……这样，不能在一起的夜晚，另一半也会陪在身边"},{"n":"kati","f":"happy","l":"casual","t":"我答应你，在这副拳套破掉之前，我都会在你身边……爷爷挑的是好皮，没那么容易破哦"},{"choice":[{"t":"接过左手的拳套，回以承诺","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"左手，是心脏那边……你选对了呢"}]},{"t":"连同布包一起抱住她","b":3,"then":[{"n":"nar","t":"卡蒂把脸埋进你的肩膀，小小的拳套夹在两个人中间，一起被抱住"},{"n":"kati","f":"flustered","l":"casual","t":"……今年，是第一个不用自己跟拳套说话的夜晚"}]}]}],"104":[{"n":"nar","t":"今年的纪念日，卡蒂在爷爷的供桌前办了一场小小的拜师礼，让你坐在猜师傅当年坐过的同一个位置，那是她入门的那一天","bg":"temple"},{"n":"kati","f":"flustered","l":"casual","t":"照规矩，坐在这里的必须是家人。爷爷是我唯一的家人……现在，有你了"},{"n":"nar","t":"爪哇双簧管响起，卡蒂用爷爷教的动作慢慢跳起拜师舞，在你面前跪下行礼"},{"n":"coach","t":"……阿猜，你看看，你的孙女"},{"n":"kati","f":"happy","l":"casual","t":"我想跟你一起把这间拳馆经营下去，直到我打不动的那天。然后教孩子们，直到教不动的那天"},{"n":"kati","f":"flustered","l":"casual","t":"到那时候……我们就在这里，一起看孩子们拜师吧，就我们两个"},{"choice":[{"t":"代替爷爷，在她手腕上系上圣线","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"……入门那天，是爷爷帮我系的。爷爷手的重量，我到现在都还记得。你的手，也是一样的重量"}]},{"t":"答应她，每年都会坐在这里","b":3,"then":[{"n":"kati","f":"happy","l":"casual","t":"每年哦……要是哪年你没来，我就没办法拜师了"}]}]},{"n":"nar","t":"那一年，挂在拳馆墙上的拜师照片里，隔了好多年，爷爷的位置上终于又有人坐着了"}]},"mali":{"13":[{"n":"nar","t":"星期六晚上，拳馆门口摆了一张小折叠桌，纸招牌上用马克笔写着“冠军椰香饼 · 只开一晚”","bg":"camp"},{"n":"mali","f":"happy","l":"casual","t":"是茉莉梦想的店哦～。今天是我们满三个月，所以茉莉为了让你当第一位客人，把店开起来了"},{"n":"nar","t":"菜单上有五种椰香饼，最后一种用的是你的名字"},{"n":"mali","f":"flustered","l":"casual","t":"这个是玉米芋头口味的，因为你喜欢这两样……从第一次约会起，茉莉就记下来了哦"},{"choice":[{"t":"每种口味都点一盘","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"大客户！茉莉要变有钱人了……不用付钱，请用抱抱付"}]},{"t":"请她让自己当店里的第一位员工","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"……录取！职位是翻椰香饼的，薪水是每天的椰香饼～"}]}]},{"n":"nar","t":"店在晚上十点打烊，椰香饼全部卖光。丹师傅买走两盘，说自己也不是特别喜欢"}],"26":[{"n":"nar","t":"满六个月，茉莉带你搭夜车去猜也。海边那栋两层木屋里，三个孩子一路跑到巷口来","bg":"sea"},{"n":"npc","who":"茉莉的弟妹们","t":"茉莉姐姐回来了！真的带对象回来了！"},{"n":"nar","t":"茉莉的妈妈围裙都没脱，在家门口等着。身后的墙上，裱着一张穿庙会泰拳服的男人的照片"},{"n":"npc","who":"茉莉的妈妈","t":"到了就先吃饭。在这个家，远道来的人，说话之前要先吃"},{"n":"mali","f":"flustered","l":"casual","t":"妈妈用最大的锅在煮鱼肠咖喱……表示连脸都还没见到，就已经喜欢你了"},{"n":"nar","t":"夜深了，大家都睡了，茉莉带你到爸爸的照片前，点上一炷香"},{"n":"mali","f":"sad","l":"casual","t":"爸爸，这就是每年水灯节说的那个人哦……都来到家里了呢"},{"choice":[{"t":"向爸爸合十，自我介绍","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"……爸爸一定会喜欢你，爸爸喜欢合十合得跟拳手一样漂亮的人"}]},{"t":"默默握住她的手","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"这个家到了晚上好安静……不过今晚，茉莉一点都不怕安静"}]}]},{"n":"nar","t":"回去那天早上，茉莉的妈妈把虾酱和鱼干往你的包包里塞，塞到拉链都拉不上"}],"52":[{"n":"nar","t":"纪念日，茉莉邀你去黎明的沙滩，手里紧紧握着一条旧红布护臂带","bg":"sea"},{"n":"mali","f":"sad","l":"casual","t":"这是爸爸的护臂带。茉莉第一次上拳台那天，是爸爸帮茉莉绑的。他说，绑的人，必须是一直在拳台边的人"},{"n":"mali","f":"sad","l":"casual","t":"爸爸不在以后，茉莉每次赢了，都躲在厕所后面偷偷哭，因为好想让爸爸看到……从来没跟别人说过"},{"n":"mali","f":"flustered","l":"casual","t":"以后，茉莉想请你帮茉莉绑护臂带。然后茉莉赢了，就在你面前哭，这样就不用再躲了"},{"choice":[{"t":"把护臂带绑在她手臂上，答应会一直在拳台边","b":3,"then":[{"n":"mali","f":"sad","l":"casual","t":"……绑得跟爸爸一样紧……你看，茉莉哭了，明明都还没赢"}]},{"t":"告诉她，不用等到赢，什么时候想哭都可以","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"那茉莉现在就哭，是高兴才哭的"}]}]},{"n":"nar","t":"太阳从海上升起，茉莉靠在你肩上，又哭又笑，直到阳光洒满整片沙滩"}],"104":[{"n":"nar","t":"今年的纪念日，茉莉带你去县里的市场，在一间空着的店面前停下来，铁卷门还生着锈","bg":"market"},{"n":"mali","f":"happy","l":"casual","t":"从交往开始，茉莉就偷偷存下一部分出场费，今天付了订金～。真正的“冠军椰香饼”店哦！"},{"n":"mali","f":"flustered","l":"casual","t":"现在还不会开，等茉莉引退了再开……不过招牌已经订好了"},{"n":"nar","t":"茉莉撕开木招牌的包装纸，店名底下有两个老板的名字，其中一个就是你的"},{"n":"mali","f":"flustered","l":"casual","t":"……合伙人，五五分。不用出资，只要负责洗椰香饼的铁盘就好"},{"choice":[{"t":"立刻答应当合伙人","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"合约请用抱抱签名～。合约是茉莉自己写的，只有一条：“不可以丢下彼此”"}]},{"t":"问她妈妈是不是已经知道了","b":2,"then":[{"n":"mali","f":"flustered","l":"casual","t":"妈妈比你还早知道哦！她说你要是不答应，就自己搭巴士过来"}]}]},{"n":"nar","t":"那块木招牌挂在茉莉的房间里，等着市场的店面亮起灯的那一天"}]},"rin":{"13":[{"n":"nar","t":"琳把你叫到分析室，关了灯，打开投影机，第一张投影片写着“第1季度报告 · 我们的关系”","bg":"night"},{"n":"rin","f":"happy","l":"casual","t":"三个月纪念日。我准备了十七页报告，十五分钟内结束"},{"n":"nar","t":"每张投影片的曲线都一路往上，项目是“没来由笑出来的次数”“因为想念而失去的睡眠时间”“牵手时的心跳”"},{"n":"rin","f":"flustered","l":"casual","t":"最后一页。建议事项……第2季度续约"},{"choice":[{"t":"批准续约，没有期限","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"没有期限……横轴得全部重做了，长度不够"}]},{"t":"请她再放一次心跳那一页","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"……不行。那页是最高机密，我不小心放进去的"}]}]},{"n":"nar","t":"报告档案存进了新文件夹，文件夹名称是“下一季度也一直在一起”"}],"26":[{"n":"nar","t":"满六个月，琳带你搭火车去曼谷，来到霓虹灯闪烁的窄巷里，一座小小的拳台","bg":"local"},{"n":"rin","f":"sad","l":"casual","t":"就是这个拳台，我的第一场比赛。十九岁，爸妈坐在最前排，我在第2回合2分钟被KO"},{"n":"rin","f":"sad","l":"casual","t":"从那以后，我就没办法再看这个拳台。每次回曼谷，都叫出租车绕开这条巷子"},{"n":"npc","who":"琳以前的泰拳老师","t":"……是琳啊，长这么大了。老师一直用手机看你的每一场比赛呢"},{"n":"rin","f":"surprised","l":"casual","t":"老师……您都看了吗"},{"n":"npc","who":"琳以前的泰拳老师","t":"那天太早让你上台，老师一直很自责……要不要上拳台看看？让我再看一次你站在这里的样子"},{"choice":[{"t":"走上拳台，站在她旁边","b":3,"then":[{"n":"nar","t":"琳站在曾经倒下的拳台中央，腿微微发抖，然后停了下来"},{"n":"rin","f":"happy","l":"casual","t":"……这里，比我记忆中小多了"}]},{"t":"在下面等，让她一个人上去","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"我能上去，是因为知道你就站在那里……请哪里都别去"}]}]},{"n":"nar","t":"那天晚上，琳第一次搭出租车直直穿过了那条巷子"}],"52":[{"n":"nar","t":"纪念日，琳把一本厚厚的黑色笔记本放在你面前，就是从来到拳馆第一天起，她一直带在身边的那本","bg":"cafe"},{"n":"rin","f":"flustered","l":"casual","t":"这里面有我计算过的一切：每一场比赛、每一个风险、所有让自己不再倒下的路"},{"n":"rin","f":"happy","l":"casual","t":"我想把它交给你。因为自从有了你，我就不用再一个人计算全部了"},{"n":"nar","t":"笔记本的最后一页，原本的标题“诗里猜拳馆三年计划”被划掉，改写成“一辈子的计划”，下面一片空白"},{"n":"rin","f":"flustered","l":"casual","t":"这一页还没有数字……我想跟你一起，一行一行写下去。不用先知道结果"},{"choice":[{"t":"一起写下第一行","b":3,"then":[{"n":"nar","t":"第一行写着“没有任何事需要计算”，两个人的字迹混在一起"},{"n":"rin","f":"happy","l":"casual","t":"……这一行没有任何根据，却是我最相信的一行"}]},{"t":"把笔记本还给她，说一起保管吧","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"……这个选项，在我做的模型里完全没有。为什么它比我想过的任何一个都好"}]}]}],"104":[{"n":"nar","t":"今年的纪念日，琳在星期天晚上带你去曼谷，一栋小小的联排屋里，餐桌上摆着四个盘子","bg":"night"},{"n":"rin","f":"flustered","l":"casual","t":"爸爸和妈妈想见你……自从那场比赛以后，这是我第一次带人回家"},{"n":"npc","who":"琳的爸爸","t":"琳在拳台上倒下那天，我就坐在最前排，什么都做不了，只能看着"},{"n":"npc","who":"琳的爸爸","t":"从那以后，女儿就不让任何人帮她了……直到遇见你"},{"n":"rin","f":"sad","l":"casual","t":"爸爸……"},{"n":"npc","who":"琳的妈妈","t":"琳每个星期都打电话来说你的事，说得比泰拳还久。妈妈全都记下来了，跟这孩子一样"},{"choice":[{"t":"告诉琳的父母，琳的每一场比赛自己都会在旁边","b":3,"then":[{"n":"npc","who":"琳的爸爸","t":"……谢谢你。这句话，我等了五年"},{"n":"rin","f":"sad","l":"casual","t":"……今晚会哭，我完全没有计算到"}]},{"t":"把妈妈做的菜一盘不剩地吃光，边吃边夸","b":2,"then":[{"n":"npc","who":"琳的妈妈","t":"吃得这么香，妈妈好高兴。要常常回来哦"},{"n":"rin","f":"happy","l":"casual","t":"妈妈叫你“我们家孩子”了……意思是合格了"}]}]},{"n":"nar","t":"回去的路上，琳翻开黑色笔记本，在下一行写下：“一起回家”"}]},"ploy":{"13":[{"n":"nar","t":"星期一早上，珀洛伊房间的月历上有一个红圈，下面写着“13”","bg":"camp"},{"n":"ploy","f":"happy","l":"casual","t":"十三周，刚好三个月。我每周都数，一次都没漏"},{"n":"nar","t":"珀洛伊递来一副新的缠手带，布料比以前缝过的都软"},{"n":"ploy","f":"flustered","l":"casual","t":"以后每十三周，我就缝一副新的……我想知道，能缝到几副"},{"choice":[{"t":"告诉她，想要多到架子都放不下","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"放不下就买新架子，我不会停下来的"}]},{"t":"请她让自己也缝一副给她","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"你又不会缝……我教你。不过别扎到自己的手指"}]}]},{"n":"nar","t":"那副缠手带被仔细叠好，贴上一张小纸条：“第1副”"}],"26":[{"n":"nar","t":"满六个月，珀洛伊带你搭巴士去呵叻。县里学校的操场上，她的爸爸拿着码表，站在跑道中央等着","bg":"farm"},{"n":"npc","who":"珀洛伊的爸爸","t":"很准时，好。去跑一圈400米给我看看。我想知道，女儿选的人有几分骨气"},{"n":"ploy","f":"flustered","l":"casual","t":"爸……从我十岁以后，你就没叫谁试跑过了吧"},{"n":"nar","t":"你气喘吁吁地跑完了，珀洛伊的爸爸按停码表，盯着数字看了很久，然后只点了一次头"},{"n":"npc","who":"珀洛伊的爸爸","t":"很慢，可是不停下来，跟十岁的珀洛伊一样……我喜欢"},{"n":"nar","t":"那天晚上在家里，珀洛伊拿出一个旧的黄色信封，放在爸爸面前，是她十五岁时收到的，猜师傅的信"},{"n":"ploy","f":"sad","l":"casual","t":"爸，还记得这封信吗？那时候我没有去。我怕小拳馆，也怕输"},{"n":"npc","who":"珀洛伊的爸爸","t":"记得，我后悔了十年……不过今天，已经不后悔了。你好好地走到了该去的地方"},{"choice":[{"t":"告诉爸爸，会好好珍惜珀洛伊","b":3,"then":[{"n":"npc","who":"珀洛伊的爸爸","t":"不用太费心，她很会照顾自己……只要约好的时间不迟到就行"}]},{"t":"问爸爸，珀洛伊小时候是什么样的孩子","b":2,"then":[{"n":"npc","who":"珀洛伊的爸爸","t":"成绩比前一天慢，每次都会哭。可是从来没有停止跑步"},{"n":"ploy","f":"flustered","l":"casual","t":"爸！干吗讲那个！"}]}]}],"52":[{"n":"nar","t":"纪念日早上五点半，寺院里还黑着，珀洛伊坐在老位置的石凳上，手里拿着那封黄色的信","bg":"temple"},{"n":"ploy","f":"happy","l":"casual","t":"今天，我想把猜师傅的信全部念给你听。这是我第一次念出声来"},{"n":"ploy","f":"sad","l":"casual","t":"“我们拳馆不大，没有空调，也没有钱请有名的教练。不过你要是来了，我答应你，不会让你一个人打”"},{"n":"ploy","f":"flustered","l":"casual","t":"那时候我没有来。过了十年，我才懂爷爷这句话的意思……让爷爷的承诺兑现的人，是你"},{"n":"ploy","f":"happy","l":"casual","t":"我哪里都不会去了，不离开这间拳馆，也不离开你……我答应你。我从来没有违背过承诺"},{"choice":[{"t":"回以承诺，再也不会让她一个人打","b":3,"then":[{"n":"ploy","f":"sad","l":"casual","t":"……跟猜师傅说的一样。这句话，我等了十年"}]},{"t":"说把信裱起来，供在爷爷的供桌上吧","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"好。让爷爷读到，我来了。虽然迟了十年"}]}]},{"n":"nar","t":"朝阳照进寺院，珀洛伊把信折好收起，牵起你的手，跟平常的早晨一样准时，慢慢走回拳馆"}],"104":[{"n":"nar","t":"今年，珀洛伊考取了泰拳教练资格。纪念日的早上，她在拳馆开了第一堂儿童班，十二个孩子整整齐齐排成一列","bg":"gym"},{"n":"ploy","f":"happy","l":"casual","t":"大家，缠手带要缠紧，不过不用紧到手发麻。我们打，是因为想打，不是因为不能输。记住这一点"},{"n":"nar","t":"孩子们全都缠着珀洛伊亲手缝的缠手带，边缘用紫线绣着各自的名字"},{"n":"ploy","f":"flustered","l":"casual","t":"这个班叫“我们的教室”……我把你的名字写成共同讲师了。没问你就写，抱歉"},{"n":"ploy","f":"happy","l":"casual","t":"我想跟你一起教孩子们，教到老，教到这些孩子带着自己的孩子来学……这个计划，会不会太长"},{"choice":[{"t":"一点都不长，就这么定了","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"好。那明天早上五点，共同讲师不准迟到"}]},{"t":"请她今天就给下一副缠手带","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"……你也在数？我还以为只有我一个人在数"}]}]},{"n":"nar","t":"下课后，一个孩子问，珀洛伊老师跟经理是什么关系。珀洛伊平淡地回答：“一辈子的对练搭档”"}]},"fah":{"13":[{"n":"nar","t":"深夜一点，连续传来十三张生气的猫咪贴图，接着是一条讯息：“珐才没有在数！”","bg":"night"},{"n":"fah","f":"pout","l":"casual","t":"十三张、十三周，只是刚好！谁会去数啊！"},{"n":"nar","t":"隔天早上，珐在你房门口放了一个纸盒，里面是她自己做的小老虎钥匙圈"},{"n":"fah","f":"flustered","l":"casual","t":"做得有点歪，一只眼睛比较大……不准丢！丢了珐会知道的！"},{"choice":[{"t":"马上挂到拳馆钥匙上","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"真的挂了！会被全馆的人看到耶！……算了，没差啦！"}]},{"t":"问她是不是也有一个","b":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"有啊！这个两只眼睛一样大，珐的比较漂亮！……才不是做一对的，是刚好！"}]}]},{"n":"nar","t":"那个星期，有人看到奶奶的摩托车钥匙上，挂着一个两眼对称的老虎钥匙圈"}],"26":[{"n":"nar","t":"满六个月，珐把奶奶的摩托车停在拳馆后面的空地，把钥匙扔给你","bg":"camp"},{"n":"fah","f":"happy","l":"casual","t":"今天换你骑！珐来教！不准摔！奶奶的车要是刮到，你就完了！"},{"n":"fah","f":"flustered","l":"casual","t":"……珐从来没坐过别人的后座。奶奶骑不了以后，一直都是珐在骑"},{"n":"nar","t":"摔了一次、差点撞上花盆两次之后，你学会了。珐坐上后座，紧紧抱住你的腰，紧到你喘不过气"},{"n":"fah","f":"happy","l":"casual","t":"原来坐后座这么好，不用看路，什么都不怕"},{"choice":[{"t":"沿着屏河，一路载她到奶奶家","b":3,"then":[{"n":"npc","who":"珐的奶奶","t":"第一次看到珐坐别人的后座呢。奶奶等这一天，等了十五年哦"},{"n":"fah","f":"flustered","l":"casual","t":"奶奶！不要在本人面前讲那种话啦！"}]},{"t":"绕去第一次约会的香肠店","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"你还记得！……今天你请客，因为是你骑的。新传统！"}]}]}],"52":[{"n":"nar","t":"纪念日，珐带你去奶奶家，凉台上摊开一本素描本，奶奶笑眯眯地等着","bg":"river"},{"n":"npc","who":"珐的奶奶","t":"珐一整年都在画老虎，说要送给一个人，奶奶就想看看，收到的人会是什么表情"},{"n":"nar","t":"素描本上画的，是跟珐手臂刺青一样的老虎，旁边又添上了另一只老虎，朝着同一个方向"},{"n":"fah","f":"flustered","l":"casual","t":"奶奶说，老虎代表守护，所以珐画了第二只。因为现在，有珐想守护的人，也有守护珐的人了"},{"n":"fah","f":"flustered","l":"casual","t":"珐一直很怕被丢下……不过珐不会再逃了，珐答应你。你也不准丢下珐，快答应！"},{"choice":[{"t":"在奶奶面前勾手指约定","b":3,"then":[{"n":"npc","who":"珐的奶奶","t":"奶奶来当证人。谁要是失约，奶奶就从凉台上站起来打人哦"},{"n":"fah","f":"happy","l":"casual","t":"奶奶真的站得起来，你给珐小心点！"}]},{"t":"伸出手臂，请她用笔画上第二只老虎","b":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"……叫珐画在你手臂上？……好啊！在自己褪掉之前不准洗哦！"}]}]}],"104":[{"n":"nar","t":"今年纪念日那个星期，奶奶家收到一封信，贴着外国邮票，是珐一眼就认得出来的字迹","bg":"night"},{"n":"fah","f":"sad","l":"casual","t":"……是妈妈寄来的。说在网上看到了珐的比赛新闻，每一场都有看"},{"n":"fah","f":"sad","l":"casual","t":"小时候，珐每天都在等她，每晚在码头等，每年连她的水灯也一起放"},{"n":"nar","t":"珐把信放在桌上，手在发抖，却没有哭"},{"n":"fah","f":"flustered","l":"casual","t":"珐要回信……说已经没有在等了。不是因为生气，是因为珐已经有家了，有奶奶，有拳馆，还有你"},{"choice":[{"t":"坐在旁边，直到她写完信","b":3,"then":[{"n":"fah","f":"sad","l":"casual","t":"……最后一行，可以帮珐写吗？珐写不出来。“想见珐的话，就来诗里猜拳馆看珐的比赛”"}]},{"t":"告诉她，不管发生什么，都会在她身边","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"知道啦！不用你说珐也知道！……可以再说一次吗？"}]}]},{"n":"nar","t":"那天晚上，雷响了整整一夜，珐一点都没害怕，握着你的手睡着了"}]}};
const HAREM_ANNIV={"open":"经理战队的纪念日，大家盛装站在拳馆招牌前，丹师傅被拉来当摄影师","say":{"kati":"这是拳馆第一张全家福……除了跟爷爷的合照，我从来没有过全家福","mali":"茉莉要寄给妈妈，挂在猜也的家里～。妈妈一定会问，怎么这么多人","rin":"我依照身高和光线，决定了每个人的站位……经理在正中间，没有别的选项","ploy":"已经是纪念日了？真快……到现在还没有人迟到过一次约定，不错","fah":"珐要站经理旁边！……大家也都要！？那就挤成一团！"},"react":{"kati":"明年也在这里拍吧，每年都拍，拍到拳馆的墙挂满为止","mali":"大家要笑得开开的哦。闭眼睛的人，茉莉会修图修成睁开的","rin":"我设定了连拍三十张，至少有一张应该是全员睁眼","ploy":"站好，别动……是谁在搔经理痒，停下来","fah":"珐没有哭！只是太阳太刺眼！重拍！"},"ask":{"q":"丹师傅喊“一、二……”，大家同时转向了你","o":[{"t":"照常对着镜头笑","r":"拍出来的照片里，没有一个人看镜头，全都在看你。丹师傅说，这是他拍过最好的一张"},{"t":"尽量张开手臂，抱住所有人","r":"大家一起失去平衡，倒在广场中央。照片全糊了，每个人却都说想裱起来"}]},"close":"那张照片挂在拳馆墙壁的正中央，猜师傅的照片旁边，框下写着“经理战队”"};
const HAREM_FULL={"open":"五个人都成了你的恋人的那一晚，市场前的烤肉火锅店第一次并了三张桌子","say":{"kati":"五个人到齐了！……是我自己数的哦，不是叫琳数的","mali":"茉莉点了十盘猪肉～。五个人就是五倍，加上经理再五倍","rin":"我计算过了，这支队伍吵架的几率降到几乎为零，因为已经没有可以吃醋的对象了","ploy":"我年纪最大，以后有什么事先跟我说……经理也是","fah":"别以为珐最后来，就比较少哦！……对吧！大家回答啊！"},"react":{"kati":"以后，再也没有人要在拳馆一个人吃饭了呢","mali":"珐没有输给任何人哦～。茉莉把最大的肉给珐，当作欢迎","rin":"珐作为第五个人加入，队伍在统计上完整了……在心情上也是","ploy":"珐，来坐我旁边……不是在安慰你，只是这里空着","fah":"……大家都这么温柔，珐会哭啦！不准看！"},"ask":{"q":"大家一起举起红色汽水的杯子，等着你说句话","o":[{"t":"为全世界最齐全的队伍干杯","r":"六个杯子碰在一起，全店响起掌声，老板还多送了两盘猪肉"},{"t":"谢谢选择在一起的每一个人","r":"谁都没有说话，可是桌子中央，五只手叠在了你的手背上"}]},"close":"那天晚上，大家排成一横排走回拳馆，你在正中间，就跟队伍的每张照片一样"};
const MONO_FINALE={"kati":[{"n":"nar","t":"每年例行的合照拍完后，大家都散了，卡蒂还站在诗里猜拳馆的招牌前，那是爷爷四十年前亲手刷的招牌"},{"n":"kati","f":"happy","l":"casual","t":"你来的第一天，我一个人站在这里，手里只有一副旧拳套，以为明天就得关掉拳馆了"},{"n":"kati","f":"flustered","l":"casual","t":"然后你来了……你救的，不只是爷爷的拳馆，你也救了我"},{"n":"nar","t":"卡蒂从包包里拿出旧拳套的右手，左手一直都在你那里"},{"n":"kati","f":"happy","l":"casual","t":"爷爷说过，拳套要两只凑齐才能上场……我想让这副拳套，一直一起打下去"},{"choice":[{"t":"答应她，直到引退那天，每一场都会在拳台边","b":5,"then":[{"n":"kati","f":"sad","l":"casual","t":"……我没有哭哦。爷爷不准拳手在拳馆招牌前哭……不过今天，他一定会特别准我一次吧"},{"n":"kati","f":"flustered","l":"casual","t":"还有，引退以后也要一直在哦。我可没说过，你可以去别的地方"}]},{"t":"把两只拳套合在一起，答应再也不让它们分开","b":5,"then":[{"n":"kati","f":"happy","l":"casual","t":"这副拳套，凑齐了……我也是，完整了"}]}]},{"n":"nar","t":"拳馆门口的灯亮了，诗里猜的招牌在黑暗中浮现出来，好像从今以后，都会这样一直亮着"},{"n":"nar","t":"— 卡蒂 · 最爱的人 —"}],"mali":[{"n":"nar","t":"除夕夜，拳馆厨房只亮着一盏灯，茉莉正在倒今年最后一次椰香饼的面糊，椰香飘满整间拳馆"},{"n":"mali","f":"happy","l":"casual","t":"这一盘不卖、不送，也不分给任何人哦～。这是你一个人的"},{"n":"mali","f":"sad","l":"casual","t":"刚来这间拳馆的时候，茉莉为了寄钱回家，在庙会打比赛，每次赢了都躲在厕所后面哭……现在，这里有家，有你，不用再躲起来哭了"},{"n":"npc","who":"茉莉的妈妈","t":"（猜也打来的视频通话）茉莉，给了没？妈妈在看哦"},{"n":"mali","f":"flustered","l":"casual","t":"妈妈！……现在正要给啦！……正中间那格没有包馅哦，打开看看"},{"n":"nar","t":"盘子正中间那格里，放着两条茉莉花手链，用真花编成，像刚摘下来一样新鲜"},{"choice":[{"t":"把一条戴在她手腕上，再请她帮自己戴上另一条","b":5,"then":[{"n":"mali","f":"sad","l":"casual","t":"……茉莉在你面前哭了哦，照约定。这是人生最高兴的一次哭"},{"n":"npc","who":"茉莉的弟妹们","t":"茉莉姐姐又在哭了！"},{"n":"mali","f":"happy","l":"casual","t":"可以哭！今天可以哭！"}]},{"t":"请她让自己一辈子当负责吃掉每年最后一份椰香饼的人","b":5,"then":[{"n":"mali","f":"happy","l":"casual","t":"一辈子的钱，请用每天待在身边来付。不准讨价还价哦～"}]}]},{"n":"nar","t":"厨房的灯一直亮到早上，那一盘椰香饼，一个都没剩"},{"n":"nar","t":"— 茉莉 · 最爱的人 —"}],"rin":[{"n":"nar","t":"除夕夜，琳翻开黑色笔记本的最后一页“一辈子的计划”，每一行都交错着两个人的字迹"},{"n":"rin","f":"happy","l":"casual","t":"第一行，没有任何事需要计算……从那一行开始，就没有一行有数字了"},{"n":"rin","f":"flustered","l":"casual","t":"我以为只要什么都能算出来，就不会再倒下……可是让我没有倒下的，是我唯一算不出来的东西"},{"n":"rin","f":"flustered","l":"casual","t":"下一行，我想请你来写。因为我不想先知道"},{"choice":[{"t":"写下“明年：你曾经害怕的地方，全部一起去”","b":5,"then":[{"n":"nar","t":"琳把那一行读了三遍，笔从手里掉到地上"},{"n":"rin","f":"flustered","l":"casual","t":"……这是我这辈子一直都写不出来的计划……我接受"}]},{"t":"写下“从明年到最后一年：在一起”","b":5,"then":[{"n":"rin","f":"happy","l":"casual","t":"数据范围没有终点……我最喜欢这个模型"}]}]},{"n":"nar","t":"黑色笔记本合上了，放到书架上每年的照片旁边，还剩下好多空白页"},{"n":"nar","t":"— 琳 · 最爱的人 —"}],"ploy":[{"n":"nar","t":"一年最后的早晨，五点整，寺院里还黑着。珀洛伊在老位置的石凳上等着，旁边叠好的缠手带堆得高高的"},{"n":"ploy","f":"happy","l":"casual","t":"从第一天开始缝给你的，我全部拿回来数过了……一副不少，全都在"},{"n":"ploy","f":"flustered","l":"casual","t":"下一副，我用了跟其他不一样的缝法，把我的名字和你的名字，绣在同一条上"},{"n":"ploy","f":"flustered","l":"casual","t":"遇见你之前，我不知道输是什么感觉。后来我懂了，只要有人在拳台边等着，输就不可怕"},{"n":"ploy","f":"happy","l":"casual","t":"猜师傅答应过，不会让我一个人打……我想让那个承诺，一直是真的，直到最后一天"},{"choice":[{"t":"像她做过的那样，慢慢把新的缠手带缠在她手上","b":5,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"……十一圈，我数了。跟我第一次帮你缠的时候一样"},{"n":"ploy","f":"happy","l":"casual","t":"以后互相帮对方缠吧，再也没有人要自己缠缠手带了"}]},{"t":"答应她，每天早上都会准时来，直到变老","b":5,"then":[{"n":"ploy","f":"happy","l":"casual","t":"直到变老……我会每天计时哦。迟到的那天，自己去操场跑一圈"}]}]},{"n":"nar","t":"朝阳照进寺院，诗里猜拳馆新的一年就要开始了。而珀洛伊，再也不用一个人跑了"},{"n":"nar","t":"— 珀洛伊 · 最爱的人 —"}],"fah":[{"n":"nar","t":"除夕夜，屏河边的木屋灯火通明。奶奶坐在凉台上，珐坐在旁边，另一边空着的位置，是留给你的"},{"n":"fah","f":"pout","l":"casual","t":"等好久了呢！珐才没有数！……每个星期都在数，只是刚好全部记得而已！"},{"n":"fah","f":"sad","l":"casual","t":"小时候，珐每晚都在码头等，等一个从来没有回来的人。所以珐以为，自己就是会被人丢下的那种人"},{"n":"fah","f":"flustered","l":"casual","t":"可是你哪里都没去，一天都没有……珐已经不去码头等了，因为珐等的人，就坐在这里"},{"n":"npc","who":"珐的奶奶","t":"珐，还有一句，快说啊，跟奶奶练习了一个星期的那句"},{"n":"fah","f":"angry","l":"casual","t":"奶奶！不是叫你不要说嘛！……好啦！"},{"n":"fah","f":"flustered","l":"casual","t":"……你要跟珐在一起，直到你的头发变得跟珐一样白！不是拜托！是命令！"},{"choice":[{"t":"接受命令，再反过来命令珐，直到她也白发苍苍都要在","b":5,"then":[{"n":"fah","f":"angry","l":"casual","t":"哪有人反过来命令的！是珐先命令的耶！"},{"n":"npc","who":"珐的奶奶","t":"命令来命令去，意思就是两个人都答应了。奶奶听到了哦"},{"n":"fah","f":"happy","l":"casual","t":"好啦！两个人都答应了！这样满意了吧！？……珐，超级满意"}]},{"t":"再一次在奶奶面前勾手指，约定哪里都不去","b":5,"then":[{"n":"fah","f":"happy","l":"casual","t":"这是第二次约定了哦。违约的话要加倍，奶奶会打两倍！"}]}]},{"n":"nar","t":"那天晚上，再也没有人替谁放水灯了。珐等的人，全都在这个家里到齐了"},{"n":"nar","t":"— 珐 · 最爱的人 —"}]};
const HAREM_FINALE={"open":"除夕夜，经理战队的照片在拳馆墙上排成一列，大家在一串小灯泡下，在拳馆广场围成一圈坐着","say":{"kati":"一开始，这间拳馆只有我一个人。现在，饭桌每年都得再接一张才坐得下","mali":"茉莉以为爱分出去就会变少，可是在这里，越分越多呢～。跟椰香饼一样，越做越多","rin":"我以为这个方程式绝对解不开……可是过了这么久，结果却比我测量过的任何东西都稳定","ploy":"我是这个家最大的姐姐。没有一个人迟到过一次约定……我以大家为荣","fah":"珐以前很怕被丢下，现在不会丢下珐的人，多到数不清！……数得清，五个！连珐一起算！"},"react":{"kati":"爷爷，我们的拳馆不只是撑下来了哦，它变成家了","mali":"明年大家一起去猜也吧，妈妈准备了五床被子。不对，六床","rin":"我开了新的笔记本，标题是“我们的家”，第一页有所有人的名字","ploy":"明天早上五点，全家一起跑步。迟到的人洗碗","fah":"珐才没有哭！在哭的是你们！……好啦，一起哭总行了吧！"},"ask":{"q":"大家同时转向你，等着你说句话，为这一年收尾","o":[{"t":"谢谢大家，选择成为同一家人","r":"没有人回答，只是五双手伸过来，握住了你的手，一只空着的手都不剩"},{"t":"答应大家，明年，还有以后的每一年，都在这里一起拍照","r":"丹师傅立刻举起相机拍了一张。照片里每个人都在笑，没有一个人是准备好的"}]},"close":"— 经理战队 · 诗里猜一家 —"};
const LOVE_SSR_TXT={"kati":{"t":"第一副拳套","hint":"与卡蒂专一相恋，满一周年","bg":"night","steps":[{"n":"nar","t":"纪念日的隔天夜里，门轻轻响了三下，卡蒂抱着那只旧的右手拳套站在门口"},{"n":"kati","f":"flustered","l":"casual","t":"这只拳套说它好寂寞……不是我哦，是拳套说的"},{"choice":[{"t":"“左手那只也这么抱怨”","then":[{"n":"kati","f":"happy","l":"casual","t":"真的吗！它都说了什么？"},{"n":"nar","t":"你给左手拳套配了半个钟头的音，卡蒂笑到拿枕头捂住脸"}]},{"t":"从床头拿来左手那只，摆在一起","then":[{"n":"kati","f":"flustered","l":"casual","t":"……真的放在床头呢，我还以为您收进箱子里了"}]}]},{"n":"nar","t":"褪色的红色小拳套并排放在枕头上，一只是你的，一只是卡蒂的"},{"n":"kati","f":"flustered","l":"casual","t":"今晚，拳套可以凑成一对了……我也一样"},{"n":"nar","t":"第二天早上，丹师傅吹了三遍哨子，卡蒂跑出来时穿着两只不一样的鞋，其中一只是你的"}],"rev":1},"mali":{"t":"爸爸的护臂带","hint":"与茉莉专一相恋，满一周年","bg":"sea","steps":[{"n":"nar","t":"上场前，茉莉像每一场那样伸出手臂让你绑护臂带，今天她还带了三条手帕"},{"n":"mali","f":"happy","l":"casual","t":"第一条是赢了用的～ 第二条是赢得漂亮用的，第三条是给经理的"},{"choice":[{"t":"“我不会哭的”","then":[{"n":"mali","f":"happy","l":"casual","t":"好～ 上一场您也是这么说的～"}]},{"t":"把第三条接过来拿着","then":[{"n":"nar","t":"丹师傅也伸手要一条，说是擦汗用"}]}]},{"n":"nar","t":"第四回合，茉莉闪过最后一拳，一记膝击正中中路，裁判数到了十"},{"n":"nar","t":"红布护臂带紧紧绑在茉莉的上臂，绑上它的人，跟每一场比赛时一样站在拳台边"},{"n":"mali","f":"sad","l":"casual","t":"茉莉赢了……茉莉可以在你面前哭了，不用再躲起来"},{"n":"nar","t":"三条手帕全湿了，最先湿的是第三条"}],"rev":1},"rin":{"t":"黑色笔记本的最后一页","hint":"与琳专一相恋，满一周年","bg":"cafe","steps":[{"n":"nar","t":"还是那家咖啡馆，琳照例早到十二分钟，不过今天她没有摊开时间表"},{"n":"rin","f":"flustered","l":"casual","t":"第一行，我试写了六个版本，划掉了五个"},{"n":"nar","t":"第一版写了两页，还有脚注，第六版只剩一行"},{"choice":[{"t":"想看划掉的那五版","then":[{"n":"rin","f":"flustered","l":"casual","t":"不行！……第二版有图表"}]},{"t":"借支笔，把后半句写完","then":[{"n":"nar","t":"你的字往上斜了三度，琳用眼睛量了量，没有改"}]}]},{"n":"nar","t":"黑色笔记本的最后一页写着“一辈子的计划”，第一行混着两个人的字迹"},{"n":"rin","f":"happy","l":"casual","t":"这一行一个数字都没有……却是我最确定的一行"},{"n":"nar","t":"那一行写着：“能一起吃早餐的日子，每天都一起吃。”琳马上举手点了两份早餐，下午三点"}],"rev":1},"ploy":{"t":"猜师傅的信","hint":"与珀洛伊专一相恋，满一周年","bg":"temple","steps":[{"n":"nar","t":"清晨五点，大家还没醒。珀洛伊拿着锤子站在猜师傅的供桌旁，新钉的木板歪了十度，钉子已经弯了四根"},{"n":"ploy","f":"pout","l":"casual","t":"……这钉子不合格"},{"choice":[{"t":"把木板扶正，让她来敲","then":[{"n":"nar","t":"第五根钉子笔直地进去了，珀洛伊看着锤子，像刚赢了一场KO"}]},{"t":"“要叫丹师傅起来帮忙吗”","then":[{"n":"ploy","f":"pout","l":"casual","t":"别叫他……这个我想自己来"}]}]},{"n":"nar","t":"褪色的黄色信裱在木框里，放在猜师傅的供桌旁，框下是绣着两个名字的缠手带"},{"n":"ploy","f":"happy","l":"casual","t":"爷爷，我来了。虽然晚了十几年……我哪里都不会去了"},{"n":"nar","t":"珀洛伊一直坐到香烧完，才又抬头看了看那块木板"},{"n":"ploy","f":"flustered","l":"casual","t":"……还是歪的吧"},{"n":"nar","t":"歪了一点点。可是从那天起，馆里谁都不准别人去扶正它"}],"rev":1},"fah":{"t":"两只老虎","hint":"与珐专一相恋，满一周年","bg":"river","steps":[{"n":"nar","t":"你手臂上的老虎每三天就褪一次色，珐备了四支笔专门用来补，第四支叫“紧急用”"},{"n":"fah","f":"pout","l":"casual","t":"你昨天洗了几次澡！老虎少了一只耳朵！"},{"choice":[{"t":"“两次，天热嘛”","then":[{"n":"fah","f":"flustered","l":"casual","t":"那以后洗澡把手举起来！……我说真的！"}]},{"t":"安静地伸出手臂让她补","then":[{"n":"nar","t":"笔尖走得很慢，你没动，她也不急，一只老虎耳朵画了十五分钟"}]}]},{"n":"nar","t":"水边并排着两只手臂，珐的手臂上是那只老虎刺青，你的手臂上是珐用笔画的第二只老虎，每次变淡，她就重新画上"},{"n":"fah","f":"flustered","l":"casual","t":"这只是你，这只是珐……谁守护谁，现在知道了，是互相守护！"},{"n":"nar","t":"回程下雨了，珐脱下外套，只盖住你那条手臂，自己淋得湿透"},{"n":"fah","f":"happy","l":"casual","t":"老虎不能淋湿！人可以！"}],"rev":1},"team":{"t":"第一张全家福","hint":"后宫满一周年","bg":"camp","steps":[{"n":"coach","t":"给我站好！高的站后面！珐，从招牌上下来！"},{"n":"rin","f":"happy","l":"casual","t":"位置我都排好了，每个人间隔四十公分"},{"n":"nar","t":"四十公分只维持了三秒。茉莉先挪过来，卡蒂跟着挪，珀洛伊说她没动"},{"choice":[{"t":"乖乖站在中间","then":[{"n":"nar","t":"有五只手抓着你的袖子，往不同方向拉"}]},{"t":"退后一步，给大家让位置","then":[{"n":"fah","f":"angry","l":"casual","t":"你要去哪！中间是你的位置！"}]}]},{"n":"nar","t":"咔嚓。拳馆招牌前的合照，摔倒了三个，没有一个人看镜头，全都望着站在正中间的那个人"},{"n":"nar","t":"丹师傅说这是他拍过最好的一张，不准任何人重拍"},{"n":"mali","f":"flustered","l":"casual","t":"可是茉莉坐在地上呢～"},{"n":"coach","t":"对，所以我才说好"}],"rev":1}};
const LOVE_TITLE={"mono_t":"最爱的人","mono_d":"最爱的人出赛时，命中率+3% · 回合间体力恢复+5","harem_t":"经理战队","harem_d":"战队成员出赛时，命中率+0.75%，回合间体力恢复+1 · 依在馆战队成员人数再增加（最多+1.75% · +3）","mono_get":"💍 新称号：最爱的人 · 最爱的人出赛时，命中率+3%，回合间体力恢复+5 · 她的名牌和相框会变成最爱的人专属颜色","harem_get":"✦ 新称号：经理战队 · 全体战队成员的命中率和回合间体力恢复提升，队伍越大效果越强"};
const ANNIV_NOTE2={"3/2":"亲密度 +3 · 信任 +2","4/3":"亲密度 +4 · 信任 +3","5/5":"亲密度 +5 · 信任 +5","6/4":"亲密度 +6 · 信任 +4"};
const HAREM_LBL={"1":"— 经理战队成立1周年 —","2":"— 经理战队成立2周年 —","3":"— 经理战队成立3周年 —","4":"— 经理战队成立4周年 —","5":"— 经理战队成立5周年 —","6":"— 经理战队成立6周年 —","7":"— 经理战队成立7周年 —","8":"— 经理战队成立8周年 —","9":"— 经理战队成立9周年 —","10":"— 经理战队成立10周年 —","11":"— 经理战队成立11周年 —","12":"— 经理战队成立12周年 —","13":"— 经理战队成立13周年 —","14":"— 经理战队成立14周年 —","15":"— 经理战队成立15周年 —","16":"— 经理战队成立16周年 —","17":"— 经理战队成立17周年 —","18":"— 经理战队成立18周年 —","19":"— 经理战队成立19周年 —","20":"— 经理战队成立20周年 —","21":"— 经理战队成立21周年 —","22":"— 经理战队成立22周年 —","23":"— 经理战队成立23周年 —","24":"— 经理战队成立24周年 —","25":"— 经理战队成立25周年 —","26":"— 经理战队成立26周年 —","27":"— 经理战队成立27周年 —","28":"— 经理战队成立28周年 —","29":"— 经理战队成立29周年 —","30":"— 经理战队成立30周年 —","31":"— 经理战队成立31周年 —","32":"— 经理战队成立32周年 —","33":"— 经理战队成立33周年 —","34":"— 经理战队成立34周年 —","35":"— 经理战队成立35周年 —","36":"— 经理战队成立36周年 —","37":"— 经理战队成立37周年 —","38":"— 经理战队成立38周年 —","39":"— 经理战队成立39周年 —","40":"— 经理战队成立40周年 —"};
const ANNIV_LBL={"13":"— 满3个月 —","26":"— 满6个月 —","52":"— 1周年 —","104":"— 2周年 —","156":"— 3周年 —","208":"— 4周年 —","260":"— 5周年 —","312":"— 6周年 —","364":"— 7周年 —","416":"— 8周年 —","468":"— 9周年 —","520":"— 10周年 —","572":"— 11周年 —","624":"— 12周年 —","676":"— 13周年 —","728":"— 14周年 —","780":"— 15周年 —","832":"— 16周年 —","884":"— 17周年 —","936":"— 18周年 —","988":"— 19周年 —","1040":"— 20周年 —","1092":"— 21周年 —","1144":"— 22周年 —","1196":"— 23周年 —","1248":"— 24周年 —","1300":"— 25周年 —","1352":"— 26周年 —","1404":"— 27周年 —","1456":"— 28周年 —","1508":"— 29周年 —","1560":"— 30周年 —","1612":"— 31周年 —","1664":"— 32周年 —","1716":"— 33周年 —","1768":"— 34周年 —","1820":"— 35周年 —","1872":"— 36周年 —","1924":"— 37周年 —","1976":"— 38周年 —","2028":"— 39周年 —","2080":"— 40周年 —"};
const MONO_YEARLY={"kati":[[{"n":"nar","t":"纪念日的傍晚，卡蒂带你去阿丹姨的咖喱面店，窗边的老位置，是爷爷最喜欢的座位","bg":"food"},{"n":"npc","who":"阿丹姨","t":"又是你们俩啊。阿姨记得哦，每年的这一天，两碗加大块鸡肉"},{"n":"kati","f":"happy","l":"casual","t":"阿丹姨把我们的纪念日，记得比我还准呢"},{"choice":[{"t":"说明年也来坐这张桌子","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"每年都要哦……来到这张桌子非得写上我们的名字为止"}]},{"t":"跟每年一样，把大块鸡肉夹进她碗里","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"你又这么贴心……今年我分一半还你"}]}]}],[{"n":"nar","t":"纪念日，卡蒂在诗里猜拳馆的招牌前架好相机，跟每年一样拍下两个人的合照，摆到爷爷的供桌旁","bg":"camp"},{"n":"kati","f":"happy","l":"casual","t":"爷爷，今年我们也在一起哦。照片越来越多，供桌快要放不下了"},{"choice":[{"t":"邀她一起加装相框架","b":3,"then":[{"n":"kati","f":"happy","l":"casual","t":"做长一点吧，一直做到拳馆墙壁的尽头"}]},{"t":"指着说，今年的照片笑得最灿烂","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"……因为今年最幸福嘛。虽然每年都这么说，可是每年都是真的"}]}]}],[{"n":"nar","t":"纪念日，卡蒂带你去早市，绕到第一场比赛后爷爷带她来过的油条店","bg":"market_morning"},{"n":"kati","f":"happy","l":"casual","t":"我每年都买两根，一根是我的，一根是爷爷的……自从你来了，就变成买三根了"},{"choice":[{"t":"把爷爷的那份一人一半吃掉","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"……爷爷绝对不会生气，因为他总是把吃的分给我"}]},{"t":"再买一袋给丹师傅和阿丹姨","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"那明年就是六根了，我们家每年都越来越大呢"}]}]}]],"mali":[[{"n":"nar","t":"纪念日，茉莉烤了一盘爱心椰香饼，每一格都是爱心形状，只有一个歪掉了","bg":"kitchen"},{"n":"mali","f":"happy","l":"casual","t":"歪掉的是你的哦～。茉莉每年都故意弄歪一个，这样才知道哪个是你的"},{"choice":[{"t":"吃掉歪掉的那个，说它最好吃","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"……因为那个放了最多心意嘛"}]},{"t":"反过来把漂亮的爱心喂给她吃","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"要是经理都这样喂茉莉，茉莉可以吃掉一整盘哦～"}]}]}],[{"n":"nar","t":"纪念日，茉莉的手机一早就响了，是猜也的家打来的，跟每年一样，大家全挤在镜头前，弟弟妹妹又比去年长高了","bg":"camp"},{"n":"npc","who":"茉莉的妈妈","t":"又过了一年呢，妈妈每年都写在月历上。有好好照顾茉莉吗？"},{"choice":[{"t":"告诉妈妈，每天都有好好照顾","b":3,"then":[{"n":"npc","who":"茉莉的妈妈","t":"那就好，妈妈已经不担心了……新年要来家里吃饭哦"}]},{"t":"说负责照顾的是茉莉","b":2,"then":[{"n":"mali","f":"flustered","l":"casual","t":"妈妈！你听到没！？……茉莉很会照顾人哦，妈妈"}]}]}],[{"n":"nar","t":"纪念日，茉莉翻开旧相册，里面贴着每年洗出来的照片，第一页是开始交往那天拍糊的照片","bg":"camp"},{"n":"mali","f":"happy","l":"casual","t":"第一年手抖，照片都拍糊了。今年要拍得最清楚"},{"choice":[{"t":"跟第一年一样，再故意拍一张糊的合照","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"……跟第一年糊得一模一样。茉莉贴在最后一页哦，让第一年和今年面对面"}]},{"t":"照她说的，拍得最清楚","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"超级清楚～。连经理脸上沾到的椰香饼粉都看得到！"}]}]}]],"rin":[[{"n":"nar","t":"纪念日，琳照例在分析室打开投影机，不过今年只有一张投影片","bg":"night"},{"n":"rin","f":"happy","l":"casual","t":"年度总结……没有建议事项，因为一切都很顺利。能写出这样的投影片，不管对什么事都是第一次"},{"choice":[{"t":"请她每年都放这一张","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"好，我存成范本……希望一次都不用修改"}]},{"t":"问她，被删掉的投影片上有什么","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"……你的优点，一共十六张。因为超时，所以留到明年"}]}]}],[{"n":"nar","t":"纪念日，琳打开试算表“我们的一年”，下方的分页每年多一个，排得长长的","bg":"cafe"},{"n":"rin","f":"happy","l":"casual","t":"我加了新分页，还全是空白……我最喜欢这个空白的时刻，因为知道它会变成粉红色"},{"choice":[{"t":"一起涂上新一年的第一格","b":3,"then":[{"n":"rin","f":"flustered","l":"casual","t":"第一格变成粉红色了……今年是历年来最好的开始"}]},{"t":"请她给你看第一年的分页","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"第一年有三格灰色……每一格的原因我都记得。不过一格都不后悔"}]}]}],[{"n":"nar","t":"纪念日，琳递来一个封好的信封，封面写着“明年纪念日之前不可打开”","bg":"night"},{"n":"rin","f":"flustered","l":"casual","t":"里面是对明年的我们的预测。明年再打开，确认有没有说中"},{"choice":[{"t":"也写下自己的预测，放进同一个信封","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"两份预测，一个信封。明年就能知道，谁比较了解我们了"}]},{"t":"说想猜猜里面写了什么","b":2,"then":[{"n":"rin","f":"pout","l":"casual","t":"……要是猜中了，明年就没有打开的意义了。禁止猜测"}]}]}]],"ploy":[[{"n":"nar","t":"纪念日的早上，五点整，珀洛伊拿着爸爸的旧码表，在拳馆门口等着","bg":"camp"},{"n":"ploy","f":"happy","l":"casual","t":"一起绕寺庙跑一圈吧。我每年都计时，想知道两个人一起跑，变快了多少"},{"choice":[{"t":"在她旁边跑，直到跑完一圈","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"比去年慢三秒……不过没有人丢下谁，比哪一年都好"}]},{"t":"在最后一个弯超过她","b":2,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"……你变快了嘛。谁教你的，是我啊。算了，我很骄傲"}]}]}],[{"n":"nar","t":"纪念日，珀洛伊在拳馆门口的长椅上帮你缠好缠手带，然后跟每年一样，伸出自己的手让你缠回来","bg":"camp"},{"n":"ploy","f":"flustered","l":"casual","t":"今年的新缠手带，两个人的名字绣在同一条上……每年我都把名字绣得靠近一点"},{"choice":[{"t":"一圈一圈，用心缠在她手上","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"松紧刚好……已经不用我教了呢"}]},{"t":"问她还要几年，名字才会连在一起","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"再几年……到时候就叠在一起绣"}]}]}],[{"n":"nar","t":"纪念日，珀洛伊深夜带你来到安静的拳馆，只有拳台上方亮着一盏灯","bg":"night"},{"n":"ploy","f":"happy","l":"casual","t":"来对练一回合吧。不计分，不计时，打到有人先笑为止"},{"choice":[{"t":"还没举起防守就笑出来","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"……史上输最快的一次……害我也跟着笑了，平手"}]},{"t":"认真对练，直到珀洛伊先笑","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"你认真的表情太好笑了……我认输，今年是你赢"}]}]}]],"fah":[[{"n":"nar","t":"纪念日，珐跟每年一样，在拳馆门口按了三声奶奶摩托车的喇叭","bg":"camp"},{"n":"fah","f":"pout","l":"casual","t":"上车！香肠店！这是传统！才不是记得什么纪念日！只是肚子饿！"},{"choice":[{"t":"说这次由自己来骑，请她坐后座","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"……好啦！只有今天坐后座！……每年都是今天就是了"}]},{"t":"取笑她，今天是纪念日吧","b":2,"then":[{"n":"fah","f":"angry","l":"casual","t":"谁会记得啊！……只是珐房间的月历上有画红圈而已，刚好的！"}]}]}],[{"n":"nar","t":"纪念日，奶奶叫你们俩去河边的家吃饭，桌上跟每年一样，摆着一大锅北部咖喱炖肉","bg":"river"},{"n":"npc","who":"珐的奶奶","t":"今年是第几年了啊，奶奶已经数不清了"},{"n":"fah","f":"flustered","l":"casual","t":"没在数！……有在数！可是不告诉你！"},{"choice":[{"t":"请奶奶以后也一直帮忙数下去","b":3,"then":[{"n":"npc","who":"珐的奶奶","t":"那奶奶可得长命百岁才行……好，奶奶会活得久久的"}]},{"t":"先给奶奶和珐盛咖喱","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"每年都这样，奶奶说不定已经喜欢你多过喜欢珐了"}]}]}],[{"n":"nar","t":"纪念日，珐骑奶奶的摩托车，载你去黄昏的山上观景台，那是小时候奶奶带她来过的地方","bg":"mountain"},{"n":"fah","f":"happy","l":"casual","t":"珐每年都在这里大喊！今年一起喊！不准害羞！"},{"choice":[{"t":"用尽全力大喊珐的名字","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"……为什么喊珐的名字啦！整座山都听到了！……再喊一次！"}]},{"t":"大喊“谢谢奶奶”","b":2,"then":[{"n":"fah","f":"sad","l":"casual","t":"……奶奶绝对听得到，因为奶奶家就在这座山脚下"}]}]}]]};
// ---------- v1.90.17 (Man): rewards for both routes ----------
/* One love = depth: a private festival loop with the one you chose, a Valentine of your own, four anniversaries (13 / 26 / 52 / 104 weeks),
   a title + fight perk at one year and her own ending. Harem = breadth: the group loop, a first-anniversary photo, a scene when all five are
   together, a team title + perk and a group ending. Seeing two people without a harem earns neither.
   "One love" = she has been the only one since a given day (G.mono={id,abs}); the clock restarts if you see someone else in between. */
function monoSync(G){const P=partners(G);if(G.harem||P.length!==1||rgLovN(G)||!isLov(G,P[0])){if(G.mono)delete G.mono;return null;}
  if(!G.mono||G.mono.id!==P[0])G.mono={id:P[0],abs:absWeek(G)};return G.mono;}
const monoOf=G=>{const m=monoSync(G);return m?m.id:null;};
const monoWk=G=>{const m=monoSync(G);return m?absWeek(G)-m.abs:-1;};
/* saves from before v1.90.17: a single lover counts from the day you got together */
function monoFix(G){if(G.monoInit)return;G.monoInit=1;const P=partners(G);if(!G.harem&&P.length===1&&isLov(G,P[0])){const w=(G.lovWk||{})[P[0]];G.mono={id:P[0],abs:w!=null?w:absWeek(G)};}}
const rwSteps=(arr,id)=>(arr||[]).map(x=>x.choice?{choice:x.choice.map(o=>({t:o.t,fx:G2=>{if(o.b&&id)add(G2,id,"bond",o.b);},then:rwSteps(o.then,id)}))}:x);
const monoHere=(G,id)=>!!id&&!!G.F[id]&&G.F[id].camp==="player"&&!isAway(G,id);
/* the private festival loop — same weeks as the harem loop; from the second year she says one line about last time */
const MONO_FEST_WK=[["sports",25,"sportsday"],["loy",27,"loy_night"],["newyear",33,"newyear"],["songkran",48,"songkran"]];
const MONO_FEST2={"kati":{"sports":[{"n":"nar","t":"今年运动会，诗里猜拳馆参加拔河。卡蒂站在绳子最前面，回头叫你去最后面当压阵的人","bg":"sportsday"},{"n":"kati","f":"happy","l":"casual","t":"爷爷说过，绳子最后面的人最重要。不用拉得很用力，只要不放手就好"},{"n":"nar","t":"绳子绷紧，手心发烫，黄金虎那边一点一点把你们这队拖过去"},{"choice":[{"t":"大喊，跟着长鼓的节奏一起拉","b":3,"then":[{"n":"nar","t":"诗里猜队整齐地拉了三拍，绳子滑回你们这边，旗子越过了线"},{"n":"kati","f":"happy","l":"casual","t":"赢了！……爷爷，今年有人帮我守住绳子的后面了哦"}]},{"t":"就算脚滑，也紧紧抱住绳子不放","b":2,"then":[{"n":"nar","t":"队伍输了，可是裁判吹响终场哨之后，你还抱着绳子"},{"n":"kati","f":"happy","l":"casual","t":"你真的没有放手呢……我想要的，就只有这个"}]}]},{"n":"nar","t":"你的手心被绳子勒得通红，卡蒂用冰毛巾一根一根包住你的手指"}],"loy":[{"n":"nar","t":"今年卡蒂没有买水灯，她折了拳馆后面芭蕉树的叶子，照爷爷教的做了两盏","bg":"loy_night"},{"n":"kati","f":"flustered","l":"casual","t":"大的是爷爷的，小的是……我们的。爷爷说，成对的水灯要往同一个方向漂才行"},{"n":"nar","t":"两盏都漂走了，小的那盏却在码头边打转，哪里都不肯去"},{"choice":[{"t":"用手拨水，把小的送向大的","b":3,"then":[{"n":"nar","t":"小水灯碰到大水灯，就这样依偎着，一直漂到看不见"},{"n":"kati","f":"happy","l":"casual","t":"爷爷接住它了。爷爷以前常常这样牵着我的手过马路"}]},{"t":"就让它这样转着","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"它一定是想再多陪我们一会儿吧。没关系，爷爷会等的"}]}]},{"n":"nar","t":"小水灯的蜡烛在半夜熄了，卡蒂却还望着码头"}],"newyear":[{"n":"nar","t":"跨年夜，卡蒂带你来到拳馆屋顶的“贵宾席”，手里拿着一卷新缠手带和一支马克笔","bg":"newyear"},{"n":"kati","f":"happy","l":"casual","t":"爷爷喜欢把明年想做的事写在缠手带上，说缠着它打到磨破，愿望就会实现"},{"n":"kati","f":"flustered","l":"casual","t":"我已经写好了……不准偷看哦"},{"choice":[{"t":"在另一条写上自己的愿望，把两只手都帮她缠好","b":3,"then":[{"n":"kati","f":"flustered","l":"casual","t":"两条都缠吗……那今年得快点打到磨破才行"},{"n":"nar","t":"第一发烟火绽放，卡蒂对着天空打了两拳，笑了"}]},{"t":"趁烟火绽放的空当，偷看她的愿望","b":2,"then":[{"n":"kati","f":"flustered","l":"casual","t":"经理！……看到了也不准说哦，因为写的是你的名字"}]}]},{"n":"nar","t":"新年随着全城的烟火来临，卡蒂的膝上，放着两卷缠手带"}],"songkran":[{"n":"nar","t":"泼水节也是卡蒂的生日。她请你一起去给丹师傅和阿丹姨洒水领祝福，爷爷走后，是他们把她带大的","bg":"songkran"},{"n":"kati","f":"flustered","l":"casual","t":"今年我想两个人一起去……师傅和阿姨会说什么呢"},{"n":"npc","who":"阿丹姨","t":"两个人一起来啊。从你连缠手带都还不会自己缠的时候，阿姨就在等这一天了"},{"choice":[{"t":"求丹师傅和阿丹姨祝福，让自己能像他们一样珍惜卡蒂","b":3,"then":[{"n":"coach","t":"……跟我一样还不够，得比我更好才行。阿猜那家伙拜托过我的"},{"n":"kati","f":"sad","l":"casual","t":"师傅……师傅从来没有在我面前提过爷爷的名字"}]},{"t":"洒完水之后，偷偷往卡蒂身上泼水","b":2,"then":[{"n":"kati","f":"happy","l":"casual","t":"经理！今天是我生日耶！……那我要报仇了！"},{"n":"nar","t":"丹师傅摇摇头，阿丹姨笑到把香水都洒了出来"}]}]},{"n":"nar","t":"那天傍晚，阿丹姨为卡蒂的生日烤了椰香饼，插上一根蜡烛，还给你也准备了一盘"}]},"mali":{"sports":[{"n":"nar","t":"今年运动会，茉莉不参加比赛，当了拳馆的啦啦队，彩球是用红色塑料袋剪成细条做的","bg":"sportsday"},{"n":"mali","f":"happy","l":"casual","t":"诗里猜加油～！经理也一起跳！第三个动作是茉莉想的哦！"},{"n":"nar","t":"第三个动作是转一圈，指向天空，整个观众席都回头看了"},{"choice":[{"t":"不管别人的眼光，全力跟她一起跳第三个动作","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"跳得真好～！连黄金虎的啦啦队都在模仿呢！"},{"n":"nar","t":"那一年，诗里猜拳馆第一次拿到了最佳啦啦队奖"}]},{"t":"改成拿彩球，在后面帮忙加油","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"你只要在茉莉后面就好～。因为茉莉知道，那里有人在"}]}]},{"n":"nar","t":"塑料袋彩球断了一半，茉莉却把碎条一根不漏地收进包包"}],"loy":[{"n":"nar","t":"水灯节前，茉莉跟猜也老家视频通话，弟弟妹妹拿着面包水灯，在屏幕前等着","bg":"loy_night"},{"n":"mali","f":"happy","l":"casual","t":"今年一起放吧，猜也和这边，数一、二、三同时放手哦！"},{"n":"nar","t":"最小的弟弟还没数到三就放手了，茉莉笑到手机都在晃"},{"choice":[{"t":"帮她拿手机，让茉莉放自己的水灯","b":3,"then":[{"n":"mali","f":"happy","l":"casual","t":"你看～，两个家的水灯一起漂着呢，虽然不是同一条河"},{"n":"npc","who":"茉莉的弟妹们","t":"经理，明年来猜也放水灯嘛！"}]},{"t":"跟屏幕里的弟弟妹妹一起，放自己的水灯","b":2,"then":[{"n":"npc","who":"茉莉的弟妹们","t":"经理的水灯歪歪的！"},{"n":"mali","f":"happy","l":"casual","t":"歪歪的也浮得起来哦，跟茉莉一样"}]}]},{"n":"nar","t":"通话在晚上九点断了，茉莉却一直笑到半夜"}],"newyear":[{"n":"nar","t":"跨年夜，茉莉端着一盘椰香饼来到拳馆后面的长椅，一共十二个，一个一个愿望","bg":"newyear"},{"n":"mali","f":"happy","l":"casual","t":"是妈妈教的哦～。吃一个，许一个愿，十二个就是十二个月"},{"n":"mali","f":"flustered","l":"casual","t":"分六个给经理……最后一个一起吃吧"},{"choice":[{"t":"把自己那份愿望全部许给茉莉","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"……六个都是吗？那今年茉莉的愿望有十八个，超过一年份了！"}]},{"t":"许愿猜也老家的屋顶不要再漏水","b":2,"then":[{"n":"mali","f":"happy","l":"casual","t":"啊哈哈，许的是屋顶啊……谢谢你，茉莉每年也都许这个"}]}]},{"n":"nar","t":"最后一个刚好掰成两半，最后一口和午夜，不偏不倚地撞在一起"}],"songkran":[{"n":"nar","t":"泼水节，茉莉端着一钵白泥粉躲在门后，你还没打招呼，她就在你脸上画了图案","bg":"songkran"},{"n":"mali","f":"happy","l":"casual","t":"这个图案的意思是“茉莉的”哦～。看到的人都懂！"},{"n":"nar","t":"一整天，大家都指着你的脸笑，丹师傅还问是不是被猫抓的"},{"choice":[{"t":"在茉莉脸颊上也画上同样的图案","b":3,"then":[{"n":"mali","f":"flustered","l":"casual","t":"……一样的图案吗？这样全市场都会知道我们两个……"},{"n":"nar","t":"茉莉到晚上都没有洗脸"}]},{"t":"用水冲掉自己的脸，然后逃跑","b":2,"then":[{"n":"mali","f":"pout","l":"casual","t":"为什么要洗掉啦！茉莉要再画上去哦！"},{"n":"nar","t":"茉莉端着粉钵，追着你跑遍整间拳馆"}]}]},{"n":"nar","t":"那天晚上，茉莉把你满脸白粉的照片，连同二十个爱心贴图，传回了猜也的家"}]},"rin":{"sports":[{"n":"nar","t":"今年运动会，琳在拳馆帐篷后面打开笔电，比赛前把接力棒次重排了四十次","bg":"sportsday"},{"n":"rin","f":"pout","l":"casual","t":"根据数据，你应该跑最后一棒。因为你最慢，这样谁都不用追你"},{"n":"rin","f":"flustered","l":"casual","t":"……而且，我会在终点等着"},{"choice":[{"t":"跑最后一棒，全力奔向琳","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"比数据快了1.8秒……新的变数，是我站在这里吧"}]},{"t":"请她改让自己跑第一棒","b":2,"then":[{"n":"rin","f":"pout","l":"casual","t":"第四十一种……我明白了，那我改到交棒的地方"}]}]},{"n":"nar","t":"诗里猜队得了第二名。琳把结果记进电脑，后面打上了“不重要”"}],"loy":[{"n":"nar","t":"水灯节的夜晚，琳带来方格纸，已经算好了水流，知道水灯会往哪边漂","bg":"loy_night"},{"n":"rin","f":"happy","l":"casual","t":"根据模型，我们的水灯会在十二米处被布袋莲丛勾住"},{"n":"rin","f":"flustered","l":"casual","t":"……如果不计算，我想知道它会漂到哪里"},{"choice":[{"t":"把方格纸折成船，跟水灯一起放","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"……我的模型跟着水灯漂走了。会漂到哪里，我已经不知道了……真好"}]},{"t":"一起看看琳算得对不对","b":2,"then":[{"n":"nar","t":"水灯分毫不差，在十二米处被布袋莲勾住了"},{"n":"rin","f":"sad","l":"casual","t":"……答对了。不过我偷偷希望它不准"}]}]},{"n":"nar","t":"回去的路上，琳一次都没有拿出笔电"}],"newyear":[{"n":"nar","t":"跨年夜，琳计算着烟火与烟火之间的时间，记在黑色笔记本上","bg":"newyear"},{"n":"rin","f":"happy","l":"casual","t":"平均每四秒一发。不过午夜大家会一起放，数据就全乱了"},{"n":"rin","f":"flustered","l":"casual","t":"……我喜欢数据这样乱掉的时候"},{"choice":[{"t":"帮她合上笔记本，邀她一起大声倒数","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"三……二……一……　……我什么都没记。今年，从没有数据开始"}]},{"t":"当另一个计时员帮忙","b":2,"then":[{"n":"rin","f":"happy","l":"casual","t":"两个人一起计时，误差会减半……以后每年都一起吧"}]}]},{"n":"nar","t":"黑色笔记本今年的第一页只有日期，剩下的都空着"}],"songkran":[{"n":"nar","t":"今年泼水节，琳出来玩水了，黑色笔记本套上三层防水袋，挂在脖子上","bg":"songkran"},{"n":"rin","f":"flustered","l":"casual","t":"笔记本弄湿的风险是零，我弄湿的风险是百分之百"},{"n":"nar","t":"不到五分钟，琳就全身湿透，眼镜起雾，笑得比你听过的任何一次都大声"},{"choice":[{"t":"帮她擦眼镜，然后再泼水","b":3,"then":[{"n":"rin","f":"happy","l":"casual","t":"……擦完眼镜马上又泼水，完全不合逻辑……再来一次！"}]},{"t":"借她的防水袋，把自己的手机也放进去","b":2,"then":[{"n":"rin","f":"flustered","l":"casual","t":"第三个是备用袋……可以，本来就是帮你准备的"}]}]},{"n":"nar","t":"黑色笔记本完全没湿，只有最新的一页沾上了一滴水痕，琳说不会擦掉"}]},"ploy":{"sports":[{"n":"nar","t":"今年运动会有家长接力，珀洛伊什么都没问，就拉着你一起报名","bg":"sportsday"},{"n":"ploy","f":"happy","l":"casual","t":"我不是谁的家长。不过工作人员看到我的脸，好像不敢拦"},{"n":"ploy","f":"pout","l":"casual","t":"不准放水。被放水而输，比真的输还让人火大"},{"choice":[{"t":"全力跑，以一个身位之差输掉","b":3,"then":[{"n":"ploy","f":"happy","l":"casual","t":"好，你是真的全力，我看得出来……明年把差距减到一半"},{"n":"nar","t":"工作人员的孩子来跟珀洛伊要签名，她在自己的名字后面，也写上了你的名字"}]},{"t":"快到终点时故意绊倒，让她轻松获胜","b":2,"then":[{"n":"ploy","f":"pout","l":"casual","t":"……你是绊到什么？地是平的"},{"n":"ploy","f":"happy","l":"casual","t":"明年再跑一次，下次我会一直盯着你的脚"}]}]},{"n":"nar","t":"最佳家长的奖牌是金色塑料的，珀洛伊把它挂在房间里，跟真正的奖牌并排"}],"loy":[{"n":"nar","t":"水灯节的夜晚，珀洛伊做了一盏小水灯，放进一小块爸爸旧护膝的布","bg":"loy_night"},{"n":"ploy","f":"sad","l":"casual","t":"每年冬天，爸的膝盖就会痛。他不抱怨，可是我听得出来，他从椅子上站起来的声音，一年比一年慢"},{"n":"ploy","f":"flustered","l":"casual","t":"我要把爸的厄运放走……帮我点蜡烛，我手会抖"},{"choice":[{"t":"点上蜡烛，当场打电话给珀洛伊的爸爸","b":3,"then":[{"n":"npc","who":"珀洛伊的爸爸","t":"……为爸的膝盖放水灯？傻孩子……今年去看看医生好了"},{"n":"ploy","f":"happy","l":"casual","t":"爸说要去看医生！我讲了三年都没用，你一通电话就成了"}]},{"t":"点上蜡烛，握住她的手，直到水灯看不见","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"……手已经不抖了，谢谢"}]}]},{"n":"nar","t":"小水灯往北漂去，跟呵叻同一个方向。珀洛伊说只是巧合"}],"newyear":[{"n":"nar","t":"1月1日，新年，也是珀洛伊的生日。今年你订了餐厅，蛋糕的牌子上只写着“生日快乐”，没有“新年”两个字","bg":"night"},{"n":"ploy","f":"surprised","l":"casual","t":"……没有写“新年”的生日蛋糕。从懂事以来，我一次都没收到过"},{"n":"ploy","f":"flustered","l":"casual","t":"每年大家都说“新年快乐，还有生日快乐”。我一直都是新年的附赠品"},{"choice":[{"t":"用全店都听得到的音量唱生日快乐歌","b":3,"then":[{"n":"nar","t":"全店的人都跟着一起唱，隔壁桌还送来一碗刨冰"},{"n":"ploy","f":"flustered","l":"casual","t":"……够了！……再唱一次也可以，不准跟别人说"}]},{"t":"什么都不说，递上一份小礼物","b":2,"then":[{"n":"ploy","f":"happy","l":"casual","t":"这样安安静静的，我最喜欢"}]}]},{"n":"nar","t":"今年，珀洛伊在新年第一发烟火升空的五分钟前，吹熄了生日蜡烛"}],"songkran":[{"n":"nar","t":"泼水节，珀洛伊从呵叻带来爸爸的旧银钵，边缘的凹痕，在珀洛伊出生前就有了","bg":"songkran"},{"n":"ploy","f":"happy","l":"casual","t":"到我十八岁为止，爸每年都用这个钵给我洒水。今年，我想用它给你洒水"},{"n":"nar","t":"银钵里的香水比想象中冰，珀洛伊诚心诚意，慢慢淋在你的手上"},{"choice":[{"t":"接过银钵，用同一个钵给她洒水","b":3,"then":[{"n":"ploy","f":"flustered","l":"casual","t":"……隔了十年，才又有人用这个钵给我洒水……你的手在抖"},{"n":"ploy","f":"happy","l":"casual","t":"明年也轮流吧。一个钵，两个人"}]},{"t":"说因为她年纪比较大，求珀洛伊祝福","b":2,"then":[{"n":"ploy","f":"pout","l":"casual","t":"……又提年纪！……好吧。祝你总有一天，能在上坡路追上我"}]}]},{"n":"nar","t":"从那天起，银钵就摆在珀洛伊房间的架子上，再也没有回呵叻"}]},"fah":{"sports":[{"n":"nar","t":"今年运动会有滚轮胎赛跑，珐挑了最大的轮胎，把小的扔给你","bg":"sportsday"},{"n":"fah","f":"happy","l":"casual","t":"来比赛！先到的人决定今晚去哪家香肠店！"},{"n":"nar","t":"珐的轮胎滚出赛道，撞上区公所的帐篷两次"},{"choice":[{"t":"停下来等她，跟珐一起推轮胎冲过终点","b":3,"then":[{"n":"fah","f":"flustered","l":"casual","t":"……为什么不先走！明明是你赢的！……香肠店一起选就好了嘛！"}]},{"t":"先冲过终点","b":2,"then":[{"n":"fah","f":"happy","l":"casual","t":"你赢就你赢！今晚你选！不过珐要多加两根香肠哦！"}]}]},{"n":"nar","t":"区公所的帐篷把大轮胎还了回来，附上一张书面警告，珐把它留作纪念"}],"loy":[{"n":"nar","t":"水灯节的夜晚，珐用香蕉叶做了老虎形状的水灯，耳朵歪歪的，尾巴太长","bg":"loy_night"},{"n":"fah","f":"pout","l":"casual","t":"不准笑！这是老虎！奶奶说老虎代表守护，所以放它去保护奶奶！"},{"n":"nar","t":"老虎水灯漂走了，叶子尾巴慢慢松开，往一边漂，老虎的身体往另一边漂去"},{"choice":[{"t":"说尾巴和身体，正从两个方向保护奶奶","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"对啊！从两个方向保护！珐本来就是这样打算的！"}]},{"t":"帮忙做一盏尾巴牢牢粘住的新老虎水灯","b":2,"then":[{"n":"fah","f":"flustered","l":"casual","t":"……第二盏尾巴粘住了，头却掉了！你折得比珐还烂嘛！"}]}]},{"n":"nar","t":"珐在码头一直看到最后一根蜡烛熄灭，说没有哭，只是烟跑进眼睛"}],"newyear":[{"n":"nar","t":"跨年夜，珐在晚上十一点敲了你的房门，手里拿着两副隔音耳罩","bg":"newyear"},{"n":"fah","f":"flustered","l":"casual","t":"今年珐要看烟火！好好地看！不过要戴着这个，你要握着珐的手，不准放开！"},{"n":"nar","t":"第一发烟火炸开，珐把你的手握到指甲都陷进去，可是没有闭上眼睛"},{"choice":[{"t":"摘下自己一边的耳罩，一发一发告诉她烟火的颜色","b":3,"then":[{"n":"fah","f":"happy","l":"casual","t":"这是金色，那是红色……比珐记忆里的，漂亮多了"}]},{"t":"每发烟火都陪她一起倒数","b":2,"then":[{"n":"fah","f":"pout","l":"casual","t":"只要一直数就好了嘛！知道什么时候会响，就不怕了！……只怕一点点"}]}]},{"n":"nar","t":"今年，珐从小时候以来第一次，看完了最后一发烟火"}],"songkran":[{"n":"nar","t":"泼水节，珐在奶奶的摩托车后面装上水箱，绕着市场，见到认识的人就攻击","bg":"songkran"},{"n":"fah","f":"happy","l":"casual","t":"上车！你管水管，珐来骑！水箱战车队！"},{"n":"nar","t":"第三圈，丹师傅拿着区公所的消防水管，在拳馆门口等着"},{"choice":[{"t":"朝丹师傅正面冲过去","b":3,"then":[{"n":"nar","t":"两个人都湿透了，摩托车熄火停在广场中央，丹师傅笑出了那年最大的笑声"},{"n":"fah","f":"happy","l":"casual","t":"输了！不过超级好玩！明年战车要装两个水箱！"}]},{"t":"叫珐躲进巷子里","b":2,"then":[{"n":"fah","f":"pout","l":"casual","t":"要逃吗！？……好吧，这次就逃。奶奶说过，聪明的老虎懂得看时机"}]}]},{"n":"nar","t":"那天晚上，珐把奶奶的摩托车擦得亮晶晶，叫你坐到停着的车后座，一起坐了好久"}]}};
const HAREM_Y3={"sports":{"open":"今年，经理战队参加了多人绑腿跑，五个人加上中间的经理，所有人的脚连成一排","close":"队伍跌倒四次，爬起来五次，最后一名冲过终点，全场观众给了最热烈的掌声","say":{"kati":"左、右、左、右！我来喊口令！","mali":"绳子茉莉全都绑成粉红蝴蝶结了～","rin":"全队的平均步幅不一致，会在十二米处跌倒","ploy":"跌倒没关系，不过要一起站起来，这是我的规矩","fah":"再快一点！为什么大家都那么慢！……咦，跌倒的是珐！"},"react":{"kati":"每跌倒一次就忍不住笑出来","mali":"粉红蝴蝶结全部平安～","rin":"真的在十二米处跌倒了，预测命中","ploy":"没有一个人放手的最后一名，比第一名还骄傲","fah":"明年雪耻！珐才不会第一个跌倒！"},"banter":[["kati","fah",[["kati","珐，每次我喊右，你都出左脚啦！"],["fah","因为卡蒂的右边是珐的左边嘛！"]]],["rin","mali",[["rin","茉莉，因为蝴蝶结，步幅短了三厘米"],["mali","不过可爱度增加百分之三十哦～"]]],["ploy","kati",[["ploy","卡蒂，口令请再喊慢一点"],["kati","珀洛伊姐，你的步子比大家大了一整个身位！"]]],["fah","rin",[["fah","琳！要跌倒的话，为什么不先说啊！"],["rin","我说了哦，从两米处就开始说了"]]]],"ask":{"q":"离终点还有三米，全员一起第五次跌倒，然后都看向中间的你","o":[{"t":"数一、二、三，一起站起来","r":"全员第一次分毫不差地同时站起来，六双脚整齐地越过了终点线"},{"t":"就这样排成一排，爬过终点","r":"大家笑个不停地一起往前爬，裁判认定，这是符合规则的完赛"}]}},"loy":{"open":"今年，全队租了一艘小长尾船，远离码头的人群，在河中央放水灯","close":"熄了引擎的船静静浮在河中央，水灯像星星一样围绕着船","say":{"kati":"第一次从河中央放水灯，好像浮在天空上","mali":"茉莉也带了船夫大叔的份，椰香饼哦～","rin":"这艘船的载客上限刚好六个人，请谁都不要再吃了","ploy":"风好舒服，我从小时候以来就没坐过船了","fah":"珐想开船！……不行吗！？……那珐坐船头！"},"react":{"kati":"希望明年也能这样一起放水灯，大家都在","mali":"茉莉许愿，希望这条河一直流到猜也～","rin":"今年的愿望我不计算，只是许愿","ploy":"希望这里的每一个人，都不用再等谁","fah":"希望明年珐能开船！"},"banter":[["mali","rin",[["mali","琳姐，一个椰香饼几克啊～？"],["rin","十二克。船还没问题，可以再吃三个"]]],["fah","ploy",[["fah","珀洛伊姐你看，珐像船长一样坐在船头！"],["ploy","船长，别探出去探到船都歪了"]]],["kati","mali",[["kati","茉莉，我的蜡烛熄了，借我一点火"],["mali","从茉莉的点过去吧～。同样的火，就能一起漂走"]]],["rin","fah",[["rin","珐，请不要站起来，船的重心会变"],["fah","珐只是想跟水灯挥手嘛！"]]]],"ask":{"q":"船夫问，要回去，还是继续浮在这里，大家都转向了你","o":[{"t":"浮在这里，直到最后一根蜡烛熄灭","r":"没有人再说什么，可是也没有一个人想回去"},{"t":"慢慢开船，跟着水灯","r":"船跟着水灯一直到河弯，大家一起向水灯挥手道别"}]}},"newyear":{"open":"今年跨年，全队搭拳馆的面包车上山，在云海里倒数，所有人睡同一顶帐篷","close":"1号早上，大家一起看了云海。没有人顾得上拍照，因为都在看着彼此的脸","say":{"kati":"好冷哦，我可以坐中间吗","mali":"茉莉带了六条毯子～，一人一条，不准抢哦","rin":"半夜气温最低九度，我穿了两层袜子来","ploy":"火我来生，冷的人靠过来","fah":"山上的烟火声音比下面小！珐不用戴耳罩了！"},"react":{"kati":"希望今年大家也一直都这么温暖","mali":"六条毯子变成一条了～","rin":"半夜的气温，我没有记录，忘记了……","ploy":"火还没熄，今年也一定不会熄","fah":"珐看完了全部的烟火！一次都没闭眼睛！"},"banter":[["ploy","fah",[["ploy","珐，别用树枝戳火堆"],["fah","珐是在帮忙让火变旺啦！"]]],["rin","kati",[["rin","卡蒂，你每五分钟就往中间靠近十厘米"],["kati","琳姐，你连这种事都记录吗！都这么冷了！"]]],["mali","ploy",[["mali","珀洛伊姐～，你的毯子可以分茉莉一半吗～"],["ploy","全部拿去吧，我有火"]]],["fah","mali",[["fah","茉莉！椰香饼还有吗！？"],["mali","还剩六个哦～，早上一人一个"]]]],"ask":{"q":"离午夜还有五分钟，营火小了下来，大家都转向你，问你今年要许什么愿","o":[{"t":"希望明年大家也能全员到齐，坐在这里","r":"没有人事先约好，却全都一起点了头"},{"t":"许愿凌晨三点帐篷不要漏水","r":"大家都笑了。然后凌晨三点，帐篷真的漏水了"}]}},"songkran":{"open":"今年泼水节，全队带你去猜也的茉莉家，不泼水桶，改在海里玩水，晚餐跟茉莉的妈妈一起吃","close":"茉莉的妈妈数了数桌上的盘子，七个，微笑着说，这个家从来没有这么温暖过","say":{"kati":"猜也的海，水比我想的还暖！","mali":"欢迎来到茉莉家～。虽然屋顶还是有点漏水","rin":"海水的盐分是百分之三点五，请不要弄进眼睛","ploy":"我跟海浪比了三次游泳，三次都是海浪赢","fah":"珐用海水泼了每一个人！比桶里的水咸多了！珐喜欢！"},"react":{"kati":"茉莉妈妈的鱼肠咖喱，全世界最好吃","mali":"妈妈都没有问泰拳的事，只是一直给大家添饭","rin":"我吃了三碗饭，而且没有记录","ploy":"茉莉的妈妈也叫我“我们家孩子”……好久没听到这句话了","fah":"珐帮忙洗碗了！……打破一个盘子，对不起，阿姨！"},"banter":[["mali","kati",[["mali","卡蒂姐，客房只睡得下三个人哦～"],["kati","那大家一起在阳台并排睡吧，风很舒服"]]],["fah","rin",[["fah","琳！下海啦！站在那里记什么！"],["rin","我在记录，珐泼了我十七次水"]]],["ploy","mali",[["ploy","茉莉，屋顶哪里漏水？明天我来修"],["mali","珀洛伊姐……茉莉要哭了啦～"]]],["kati","ploy",[["kati","珀洛伊姐输给海浪三次了吧，我都看到了"],["ploy","猜也的海浪太诈了"]]]],"ask":{"q":"晚饭后，茉莉的妈妈把一钵香水递给你，说带女儿回家的人，要第一个洒水领祝福","o":[{"t":"给茉莉的妈妈洒水领祝福，再把水钵传给大家","r":"大家一个个洒了水。茉莉的妈妈给了比哪一年都长的祝福，叫每个人都是“我们家孩子”"},{"t":"把水钵递给茉莉，让她第一个洒","r":"茉莉给妈妈的手洒水，悄悄说了些什么，妈妈哭了出来，抱着女儿好久好久"}]}}};
for(const Y of HAREM_YEAR)if(HAREM_Y3[Y.k]&&Y.v.length<3)Y.v.push(HAREM_Y3[Y.k]);
const MEM_LINE={"years":{"kati":"第{n}年了呢，我每年都在数哦","mali":"第{n}年了哦～。茉莉还是跟第一年一样，心扑通扑通的","rin":"第{n}年了，这是我收集过最长的一组数据","ploy":"第{n}年。我从来没有跟谁一起跑坡道跑这么久","fah":"第{n}年了！……不要用那种脸笑啦，珐只是刚好记得！"},"belts":{"kati":"我的{n}条腰带，每一条的时候，你都在拳台边","mali":"{n}条腰带哦，茉莉全部都拍照传给妈妈了","rin":"拿下了{n}条腰带，每一条里面，都有我们两个人的战术","ploy":"在这里拿到的{n}条腰带，比黄金虎的任何一条都有价值","fah":"{n}条腰带！奶奶绝对很骄傲！"},"team":"我们这支队伍，在一起{n}年了呢"};
/* v1.91.11: later years alternate two scenes per festival, and repeats carry a line from the save (years together / belts she won) */
const memLine=(G,id,n)=>{const y=Math.floor(Math.max(0,monoWk(G))/52),b=(G.honors||[]).filter(h=>h.id===id).length;
  const k=(n%2&&b)||!y?"belts":"years",v=k==="belts"?b:y;return v>0&&MEM_LINE[k][id]?{n:id,f:"happy",l:"casual",t:MEM_LINE[k][id].replace("{n}",v)}:null;};
function monoFestSteps(G,k){const id=monoOf(G);G.monoFestN=G.monoFestN||{};const key=id+"_"+k,n=G.monoFestN[key]||0,alt=n%2===1&&(MONO_FEST2[id]||{})[k],S=alt||(MONO_FEST[id]||{})[k];if(!S)return [];G.monoFestN[key]=n+1;G.lvEvAbs=absWeek(G);
  const out=rwSteps(S,id);if(n>1&&!alt&&(MONO_AGAIN[id]||{})[k])out.splice(1,0,{n:id,f:"happy",l:"casual",t:MONO_AGAIN[id][k]});const ml=n>0&&memLine(G,id,n);if(ml)out.splice(out.length-1,0,ml);
  out.push({fx:G2=>{add(G2,id,"bond",3);add(G2,id,"morale",4);}},{n:"nar",t:"亲密度 +3 · 士气 +4"});return out;}
/* anniversaries — real time (Man): counted from the day you got together (lovWk), at 3 months, 6 months, then every year.
   The label says the real count; the story scenes play in order (3 m → 6 m → 1 y → 2 y), then a yearly scene, two versions alternating.
   A save that loads late plays the latest one only if it passed in the last half year (3 months for the 3/6-month ones), otherwise waits for the next real date.
   A milestone that falls while you see someone else is celebrated late once you are hers alone again (same window). */
const ANNIV_STORY=[13,26,52,104],ANNIV_GAIN={13:[3,2],26:[4,3],52:[5,5],104:[6,4]};
const annRel=(G,id)=>{const w=(G.lovWk||{})[id];return absWeek(G)-(w!=null?w:(G.mono&&G.mono.id===id?G.mono.abs:absWeek(G)));};
const annMile=r=>r>=52?Math.floor(r/52)*52:r>=26?26:r>=13?13:0;
const annState=(G,id)=>{G.monoAnn=G.monoAnn||{};const A=G.monoAnn[id];if(A&&typeof A==="object"&&A.last!=null)return A;return G.monoAnn[id]={last:0,st:0};};
function annDue(G){const id=monoOf(G);if(!id||!MONO_ANNIV[id]||!monoHere(G,id))return null;if(absWeek(G)-(G.monoAnnAbs??-99)<3)return null;
  const r=annRel(G,id),m=annMile(r);if(!m||m<=annState(G,id).last||r-m>=(m>=52?26:13))return null;return m;}
function annSteps(G){const m=annDue(G),id=monoOf(G);if(m==null)return [];const A=annState(G,id);G.monoAnnAbs=absWeek(G);G.lvEvAbs=absWeek(G);
  if(m>=52&&A.st<2)A.st=2;else if(m===26&&A.st<1)A.st=1;const st=A.st,story=st<4;
  const g=story?ANNIV_GAIN[ANNIV_STORY[st]]:[4,3],S=story?MONO_ANNIV[id][ANNIV_STORY[st]]:MONO_YEARLY[id][(st-4)%MONO_YEARLY[id].length];
  A.last=m;A.st=st+1;
  const out=[{n:"nar",t:ANNIV_LBL[m]||ANNIV_LBL[52*40]},...rwSteps(S,id)];
  out.push({fx:G2=>{add(G2,id,"bond",g[0]);add(G2,id,"trust",g[1]);if(st>=2){G2.flags.mono1y=G2.flags.mono1y||{};if(G2.flags.mono1y[id]==null)G2.flags.mono1y[id]=absWeek(G2);}}},{n:"nar",t:ANNIV_NOTE2[g[0]+"/"+g[1]]});
  if(st===2&&!((G.flags.mono1y||{})[id]!=null))out.push({n:"nar",t:LOVE_TITLE.mono_get});return out;}
/* title + fight perk: one love — only her, a bigger edge · harem — everyone on the team, more the bigger the team */
function loveTitle(G,f){if(!G||!f||!f.id)return null;const fl=G.flags||{};
  if(!G.harem&&fl.mono1y&&fl.mono1y[f.id]!=null&&G.mono&&G.mono.id===f.id&&partners(G).length===1)return {k:"mono",t:LOVE_TITLE.mono_t,d:LOVE_TITLE.mono_d};
  if(G.harem&&fl.harem1y&&inHm(G,f.id))return {k:"harem",t:LOVE_TITLE.harem_t,d:LOVE_TITLE.harem_d};return null;}
/* v1.91.483 (Man: "a bonus that is not the same as the romance one"): romance sharpens her aim (accuracy); friendship keeps her going.
   A sworn friend in the ring: between-round recovery +3 and +25% EXP from a loss ("we learn from it together").
   Three or more sworn friends at camp ("ครอบครัวศิริชัย"): every camp fighter loses 15% less morale after a defeat. */
const pactCamp=G=>Object.keys(G.pact||{}).filter(k=>G.F[k]&&G.F[k].camp==="player"&&!isAway(G,k)&&!isLovAny(G,k)).length;
function friendPerk(f){const z={brk:0,lossXp:0,moraleLoss:0};if(typeof G==="undefined"||!G||!G.F||!f||f.camp!=="player")return z;
  if(isPact(G,f.id)&&!isLovAny(G,f.id)){z.brk=3;z.lossXp=.25;}if(pactCamp(G)>=3)z.moraleLoss=.15;return z;}
function friendTitle(G,f){if(!G||!f||!isPact(G,f.id)||isLovAny(G,f.id))return null;const fam=pactCamp(G)>=3;
  return {k:"pact",t:fam?"荣誉角 · 诗里猜一家":"荣誉角",d:"她出赛时，回合间体力恢复 +3 · 输了也多得25%经验值"+(fam?" · 拳馆有3位挚友时，战败造成的全员士气下降减少15%":" · 拳馆有3位挚友时，获得称号“诗里猜一家”")};}
function lovePerk(f){const z={prep:0,brk:0};if(typeof G==="undefined"||!G||!G.F||!f||f.camp!=="player")return z;const T=loveTitle(G,f);if(!T)return z;
  if(T.k==="mono"){z.prep=.03;z.brk=5;return z;}
  const o=hmList(G).filter(k=>k!==f.id&&G.F[k]&&G.F[k].camp==="player"&&!isAway(G,k)).length;z.prep=.0075+.0025*o;z.brk=1+.5*o;return z;} /* v1.91.32 (Man): the team perk stays below one love even with all five (1.75% / +3 vs 3% / +5) */
/* year end: her line every year (one love) · the group's lines (harem) · from year 5, the route's ending once (after a year on the route) */
function loveYearEnd(G,y){const fl=G.flags||{},id=monoOf(G);
  if(y>=5&&!fl.loveEnd){
    if(id&&MONO_FINALE[id]&&(fl.mono1y||{})[id]!=null)return [...rwSteps(MONO_FINALE[id],id),{fx:G2=>{G2.flags.loveEnd="mono_"+id;}}];
    if(G.harem&&fl.harem1y&&hmList(G).length>=2)return [...hmSteps(G,HAREM_FINALE),{fx:G2=>{G2.flags.loveEnd="harem";}}];}
  if(id&&LOVER_END[id])return LOVER_END[id];if(hmList(G).length>=2)return haremYearEnd(G);return [];}
EVENTS.push(
 ...MONO_FEST_WK.map(([k,wk,bg])=>({id:"lv_mf_"+k,annual:true,look:"casual",bg,pri:30,when:G=>{const id=monoOf(G);return !!id&&!!(MONO_FEST[id]||{})[k]&&monoWk(G)>=3&&G.week>=wk&&G.week<=wk+2&&monoHere(G,id);},
   steps:[{inject:G=>monoFestSteps(G,k)}]})),
 {id:"lv_valm",annual:true,look:"casual",bg:"camp",pri:95,when:G=>{const id=monoOf(G);return !!id&&!!MONO_VAL[id]&&G.week>=38&&G.week<=39&&monoHere(G,id);},
  steps:[{inject:G=>{const id=monoOf(G);if(!id)return [];return [{n:"nar",t:"今年情人节，没有人需要躲，也没有人需要生气，只有你们两个人"},...MONO_VAL[id],{fx:G2=>add(G2,id,"bond",3)},{n:"nar",t:"亲密度 +3"}];}}]},
 {id:"lv_ma",look:"casual",bg:"camp",pri:60,when:G=>annDue(G)!=null&&!lvBusyWeek(G),steps:[{inject:G=>annSteps(G)},{fx:G=>{delete G.seen.lv_ma;}}]},
 {id:"lv_hann",look:"casual",bg:"camp",pri:60,when:G=>!!G.harem&&G.haremAbs!=null&&absWeek(G)-G.haremAbs>=52&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k)),
  steps:[{inject:G=>[{n:"nar",t:HAREM_LBL[Math.min(40,Math.max(1,Math.floor((absWeek(G)-G.haremAbs)/52)))]},...hmSteps(G,HAREM_ANNIV),{fx:G2=>{G2.flags.harem1y=G2.flags.harem1y||absWeek(G2);hmList(G2).forEach(k=>add(G2,k,"trust",3));}},{n:"nar",t:"全员信任 +3"},{n:"nar",t:LOVE_TITLE.harem_get}]}]},
 /* Man: the 3 group scenes (market · team shirts · stargazing) come back — one at random every 13 weeks after the third, never the same twice in a row, with different pairs teasing each other each time */
 {id:"lv_hmr",look:"casual",bg:"night",pri:25,when:G=>!!G.harem&&!!G.seen.lv_hm3&&hmList(G).length>=2&&!hmList(G).some(k=>isAway(G,k))&&!lvBusyWeek(G)&&absWeek(G)-(G.hmLoopAbs??((G.haremAbs??0)+9))>=13,
  steps:[{inject:G=>{const n=(G.hmLoopN||0)+1,ix=[0,1,2].filter(i=>i!==G.hmLoopLast),i=ix[Math.floor(Math.random()*ix.length)],S=HAREM_SCENES[i];
    G.hmLoopN=n;G.hmLoopLast=i;G.hmLoopAbs=absWeek(G);G.lvEvAbs=absWeek(G);const out=hmSteps(G,S,n+(G.season||1));if(out[0])out[0]={...out[0],bg:S.bg};return out;}},{fx:G=>{delete G.seen.lv_hmr;}}]},
 {id:"lv_hfull",look:"casual",bg:"food",pri:65,when:G=>!!G.harem&&hmList(G).length>=5&&!hmList(G).some(k=>isAway(G,k)),
  steps:[{inject:G=>[...hmSteps(G,HAREM_FULL),{fx:G2=>{G2.flags.harem5=G2.flags.harem5||absWeek(G2);}}]}]});
/* SSR cards for the two routes (5 soulmates + the team) — the stories are written; Man is drawing the art, so they stay out of the game,
   the album and the gacha until LOVE_SSR_LIVE is true. The conditions are already saved (flags.mono1y / flags.harem1y), so they arrive at once. */
const LOVE_SSR_LIVE=true; /* v1.91.26: art is in (a/ssr_love_*.webp) */
if(LOVE_SSR_LIVE)for(const k in LOVE_SSR_TXT){const C=LOVE_SSR_TXT[k];
  CARDS["lv_ssr_"+k]={c:k==="team"?"kati":k,r:"SSR",t:C.t,hint:C.hint,bg:C.bg,need:k==="team"?(G=>(G.flags||{}).harem1y!=null):(G=>((G.flags||{}).mono1y||{})[k]!=null),steps:C.steps,rev:C.rev||0};}

/* ---------- v1.91.68: she reaches out once after stepping back · you tell her yourself ---------- */
const LOVE_DOOR={kati:"经理……这六个星期，我试着假装什么感觉都没有，可是做不到。请让我真的最后再问一次",
  mali:"茉莉打了又删，已经十次了……直接传出去！茉莉的心意跟之前一样，这次是最后一次，茉莉保证～",
  rin:"六周总结：我的心意完全没有减少。最后再问一次，不管什么答案我都接受",
  ploy:"我不是会把同样的话说两次的人……不过让我说最后一次。我还在等你",
  fah:"喂！珐才不是想你哦！……骗你的，很想你。最后再问一次，要好好回答哦",
  baibua:G=>`${G.player.gender==="f"?"姐姐":"哥哥"}……我去拜了佛，求心能静下来，可是一点都静不下来呢。让我再问最后一次哦`,
  tabtim:"，塔婷假装忘记假装了六个星期，可是忘不了啦！这是最后一次问了哦",
  alicia:"，别以为我在死缠烂打……Just once more，我只想知道最后的答案。没有镜头，没有人在看，只有我们",
  chaba:"……还在等。最后一次"};
const TELL_WAIT={kati:"经理……我非常高兴。可是，请再给我一点时间，我想好好确认自己的心意",
  mali:"咦！真的吗……茉莉吓了一跳，心理准备都跟不上了。让茉莉想一想，不是拒绝哦！",
  rin:"要得出答案，数据还不够……请给我时间再收集一点",
  ploy:"……谢谢你说得这么清楚。不过我还没准备好，给我一点时间",
  fah:"啊！？你在说什么啊！……珐还不知道该怎么回答。先保留！",
  baibua:G=>`${G.player.gender==="f"?"姐姐":"哥哥"}……我好高兴呢，不过先让我想一想哦`,
  tabtim:"哇！吓死我了……让塔婷想一下，不是拒绝哦！",
  alicia:"……Not now，不是现在。我还没准备好，别误会，不是No的意思",
  chaba:"……还没"};
const loveLine=(L,G,id)=>{const v=L[id];return typeof v==="function"?v(G):v||"…";};
const isChampLove=(G,id)=>!LOVE_IDS.includes(id)&&!!(G.region&&G.region.joined&&G.region.joined[id]!=null);
const isLovAny=(G,id)=>isLov(G,id)||(typeof REGION!=="undefined"&&REGION.isLovC&&REGION.isLovC(G,id))||!!(G.xlov&&G.xlov[id]!=null);
const twoFor=(G,id)=>partners(G).some(k=>k!==id)||(G.region&&G.region.lov?Object.keys(G.region.lov).some(k=>k!==id):false)||(G.xlov?Object.keys(G.xlov).some(k=>k!==id&&G.F[k]):false);
function takeAny(G,id){if(G.friendz)delete G.friendz[id];setFriend(G,id,false);if(typeof xlIs==="function"&&xlIs(id)){xlTake(G,id);}else if(isChampLove(G,id)){REGION.takeC(G,id);}else takeLover(G,id);}
const yesLine=(G,id)=>typeof xlIs==="function"&&xlIs(id)?XL_YES[id]:isChampLove(G,id)?(RG_JOIN[id]&&RG_JOIN[id].yes(G))||"…":LOVE_YES[id];
/* who is due to reach out (third "no" + 6 weeks, still close, still here) */
function doorWho(G){const ids=[...LOVE_IDS,...Object.keys((G.region&&G.region.joined)||{})];
  return ids.find(id=>{const f=G.F[id];return f&&!platonic(G,id)&&f.camp==="player"&&G.loveOff&&G.loveOff[id]!=null&&!loveOffLeft(G,id)&&!(G.doorDone&&G.doorDone[id])&&!isLovAny(G,id)&&!isAway(G,id)&&(f.bond||0)>=60;})||null;}
function doorSteps(G){const id=doorWho(G);if(!id)return [];const f=G.F[id],two=twoFor(G,id);
  return [{n:"nar",t:`📱 讯息来自 ${f.name}`},{n:id,f:"flustered",l:"casual",t:loveLine(LOVE_DOOR,G,id)},...(two?[{n:"nar",t:"⚠ 你已经有恋人了，接受的话会变成脚踏两条船"}]:[]),
    {n:"nar",t:"你怎么回答？",choice:[{t:two?"“我也有同样的心意”（脚踏两条船）":"“我也有同样的心意”",fx:G2=>takeAny(G2,id),then:[{n:id,f:"happy",l:"casual",t:yesLine(G,id)}]},
      {t:"“对不起，心意还是没有变”",nk:1,then:[{n:"nar",t:`${f.name} 简短地回复说明白了，之后不再提起这件事 · 如果改变心意，你可以在角色分页自己去告诉她`}]}]},
    {fx:G2=>{(G2.doorDone=G2.doorDone||{})[id]=1;if(G2.seen)delete G2.seen.lv_door;}}];}
EVENTS.push({id:"lv_door",look:"casual",bg:"camp",pri:70,when:G=>!!doorWho(G),steps:[{inject:G=>doorSteps(G)}]});
/* the button in the Characters tab */
function tellState(G,f){const id=f&&f.id;if(!id||!G.F[id])return null;const champ=isChampLove(G,id);
  /* v1.91.70 (Man): the button is not always there — it shows only once the hearts are really there (closeness 75), and stays hidden while she is away, just broken up, stepping back, or after a "not yet" until the 13 weeks are up */
  const xl=typeof xlIs==="function"&&xlIs(id)&&xlOn(G,id); /* v1.91.122: Baiyok and Pailin — wherever they train */
  if(!(LOVE_IDS.includes(id)||champ||xl)||f.camp!=="player"&&!xl||!f.met&&!champ||isLovAny(G,id)||(f.bond||0)<75)return null;
  if(xl&&G.xlex&&G.xlex[id]!=null&&absWeek(G)-G.xlex[id]<12)return null;
  if(isAway(G,id)||(champ?(G.region.ex&&G.region.ex[id]!=null&&gameWeek(G)-G.region.ex[id]<12):exWait(G,id))||loveOffLeft(G,id))return null;
  const t=G.tellAbs&&G.tellAbs[id];if(t!=null&&absWeek(G)-t<(xl?XL_TELL_CD:LOVE_TELL_CD))return null;
  return {ok:true};}
function tellReady(G,f){const id=f.id;if(typeof xlIs==="function"&&xlIs(id))return xlReady(G,id);if(isChampLove(G,id)){const J=G.region.joined||{};return (f.bond||0)>=75&&gameWeek(G)-(J[id]||gameWeek(G))>=6;}return (f.bond||0)>=75&&(f.trust||0)>=40;}
function tellSteps(G,id){const f=G.F[id],two=twoFor(G,id),ready=tellReady(G,f);
  const yes=[{fx:G2=>takeAny(G2,id)},{n:id,f:"flustered",l:"casual",t:yesLine(G,id)},{n:"nar",t:`和她的关系：${f.name}：恋人 ♥`}];
  const wait=[{fx:G2=>{(G2.tellAbs=G2.tellAbs||{})[id]=absWeek(G2);add(G2,id,"bond",1);}},{n:id,f:"flustered",l:"casual",t:loveLine(TELL_WAIT,G,id)},
    {n:"nar",t:typeof xlIs==="function"&&xlIs(id)?`${f.name}还没准备好 · ${G.tellAbs&&G.tellAbs[id]!=null&&!xlProofWon(G,id)?"得先以拳馆的身份，在拳台上赢下她的挑战":"一开始总是还没准备好，再告诉她一次试试"} · 可以再次告白： ${XL_TELL_CD} 周`:`${f.name}还没准备好 · 得更亲近才行${!isChampLove(G,id)&&!(typeof xlIs==="function"&&xlIs(id))&&(f.trust||0)<40?` · 信任 ${Math.floor(f.trust||0)}/40`:""}${isChampLove(G,id)&&(f.bond||0)>=75?" · 让她在拳馆再待久一点吧":""} · 可以再次告白： ${LOVE_TELL_CD} 周`}];
  const spot=(typeof TELL_SPOT!=="undefined"&&TELL_SPOT[id])||"拳馆后面",open=[{n:"nar",t:`那天晚上，你依约来到 ${spot} · ${f.name} 已经在等着了`},{n:"nar",t:"你老实说出了自己的心意"}];
  if(!ready)return [...open,...wait];
  if(two)return [open[0],{n:"nar",t:"⚠ 你已经有恋人了，说出口的话会变成脚踏两条船",choice:[{t:"老实告诉她（脚踏两条船）",nk:1,then:[open[1],...yes]},{t:"先不说",nk:1,then:[{n:"nar",t:"你把话收在心里，改聊起了训练"}]}]}];
  return [...open,...yes];}
function tellLove(id){const f=G.F[id],T=tellState(G,f);if(!T||!T.ok)return;save();playScene(tellSteps(G,id),()=>{save();render();},{bg:"night",look:"casual"});}
/* v1.91.138 (Man): when a fighter is badly hurt, time together can be a visit to her at the hospital */
const HOSP_VISIT={
 kati:{in:"三楼的病房，卡蒂靠着枕头躺着，一条腿缠着弹性绷带，手却还是不停握着握力球",
  a:"经理！你怎么来了，完全没什么大不了的，只是医生太爱操心",
  q:"……经理别担心哦，我会尽快回去练习的",
  o:[["“不用急，拳馆可以等”","……拳馆可以等，我可等不了哦。嘿嘿，知道了，我会好好休息"],["帮她剥橘子","你剥得比我好耶……我剥的话，皮每次都碎成一小片一小片"],["“你硬撑的话，爷爷会生气的”","……也是呢。爷爷绝对会敲我的头，我会听医生的话"]],
  out:"你回去时，卡蒂一直从床上偷偷挥手，连护士都回头看了"},
 mali:{in:"多人病房，茉莉靠着床坐着，枕边放着不知是谁留下的茉莉花环",
  a:"经理～！真的来看茉莉了！茉莉就跟护士说，今天一定会有人来",
  q:"医院的饭好没味道哦……好想念妈妈做的辣椒酱",
  o:[["偷偷从包包里拿出辣椒酱","！！！经理是茉莉的英雄！嘘——～，不要被护士发现哦"],["“好了以后带你去吃”","说好了哦～。茉莉一字一句都记住了！"],["“要照医生说的吃才行”","……好——。经理讲话好像琳姐哦"]],
  out:"回去的路上，听得见茉莉在唱乡村歌给隔壁床的阿姨听"},
 rin:{in:"病房里，琳靠着床头，膝上的平板满是恢复曲线",
  a:"……你为什么来了？从统计上看，这种程度的伤不需要探病",
  q:"我计算过了，明天开始轻度训练的话，可以提早四天复出",
  o:[["帮她合上平板","……我不听医生话的几率，刚才被你消除了，百分之十……谢谢你"],["“用四天换旧伤复发，划不来”","……那个数字，我没有放进方程式。你说得对"],["默默坐在旁边","……什么都不用说，你在这里就够了"]],
  out:"离开病房时，你看见琳把屏幕从曲线图，换成了全馆的合照"},
 ploy:{in:"单人病房，珀洛伊像在等比赛一样，在床上挺直背脊坐着。明明不需要，手上却缠着缠手带",
  a:"……你来了。不来也没关系，我没事",
  q:"在以前的拳馆受伤时，没有人来看过我，只问我什么时候能打",
  o:[["“在这里，我们问的是什么时候会好”","……你这样说……我明明不可以在别人面前哭的"],["帮她拆掉缠手带","……是习惯。害怕的时候，我总会缠上。谢谢"],["“卡蒂托我带了慰问品来”","老店的绿豆饼……那孩子还记得啊"]],
  out:"你离开时，珀洛伊没有用目光追着你，不过护士说，她微笑了好一阵子"},
 fah:{in:"病房里，珐用被子盖住整颗头，只有银色的头发露在外面",
  a:"……谁准你来的！珐现在不想给任何人看到！",
  q:"珐最讨厌医院了……小时候，奶奶在这里住了三个月",
  o:[["“那我就待到你睡着”","……哪里都不准去哦。醒来的时候你不在，珐会生气"],["讲拳馆里好笑的事","啊哈哈！茉莉真的做了那种事……痛痛痛，笑起来会痛。不要讲了！……再多讲一点"],["“奶奶知道了吗？”","……还没说，奶奶会担心。你也不准说，约好了"]],
  out:"你回去前，珐把被子拉到露出半张脸，刚好看得出她已经没在哭了"},
 baibua:{in:"病房里，拜布在床上端端正正地侧坐着，旁边是妈妈让她带来的一壶热茶",
  a:"经理……你来看我了呀，不用特地跑一趟的",
  q:"爸爸每个小时都打电话来，我说没事，他就是不信呢",
  o:[["“我会告诉你爸爸，你非常努力”","……经理说的话，爸爸就会信了呢，谢谢你"],["帮她倒茶","妈妈的茶……你倒得比我还好呢，呵呵"],["帮她按肩膀的穴位","……你还记得呀。那里，要轻轻的"]],
  out:"护士叫她要静养，拜布却还是送你到病房门口"},
 tabtim:{in:"病房里，塔婷的手机小声放着东北民谣，她把腿抬得高高的，跟着节奏晃脖子",
  a:"经理！来得正好！人家快无聊死了啦，又不能跳舞！",
  q:"妈妈说要从呵叻搭长途巴士来，跟她说不用来……就是不听啦",
  o:[["“让她来吧，妈妈是担心你”","……嗯，人家也想看看妈妈的脸，只是说不出口"],["代替她跳手舞给她看","啊哈哈哈哈！经理跳得跟电线杆一样硬！笑得伤口好痛啦！"],["“通知姐姐们了吗？”","佩姐传了贴图，宁姐……传了一条讯息，“快点好起来”。这样就够了啦"]],
  out:"回去的路上，走廊里还一直回荡着塔婷跟妈妈讲电话的声音"},
 alicia:{in:"顶楼的病房，窗帘全部拉上，艾丽西亚在床上也戴着帽子和口罩",
  a:"……谁告诉你我在这里的。照片绝对不能外流",
  q:"唱片公司要我开记者会，说自己很好。I don't want to lie，我不想对粉丝说谎",
  o:[["“老实说受伤了，然后告诉大家会回来，就好了”","……Honest。真正的粉丝会懂的，我自己写"],["拉开窗帘，让光照进来","……外面没有镜头吧……OK。阳光好暖"],["“今天不用当任何人，好好休息就好”","……从来没有人对我说过这种话。Thank you"]],
  out:"那天晚上，艾丽西亚发了一张缠着绷带的手的照片，附上短短一句：“休息一下，马上回来”"},
 chaba:{in:"病房里，查芭望着看不到海的窗户，拐杖靠在床边",
  a:"……你干吗来",
  q:"这拐杖，是姐姐以前用的。现在换查芭用……怪怪的",
  o:[["“你会比姐姐更早走路的”","……嗯。姐姐也这么说，今天早上，电话里"],["默默坐到旁边","查芭稍微把肩膀靠过来一点，就再也没说话"],["带贝壳风铃来，帮她挂上","……有家的声音……不错"]],
  out:"离开病房时，风铃声从身后轻轻传来"}};
function hospDue(G,id){const f=G.F[id];return !!(f&&HOSP_VISIT[id]&&(f.injury||0)>=2&&f.camp==="player");}
function hospScene(G,id){const f=G.F[id],H=HOSP_VISIT[id];G.freeUsed=true;f.hangWk=G.week;
  return [{n:"nar",bg:"hospital",t:H.in},{n:id,f:"flustered",l:"casual",t:H.a},{n:id,f:"sad",l:"casual",t:H.q},
   {choice:H.o.map(([t,r])=>({t,fx:G2=>{add(G2,id,"bond",6);add(G2,id,"morale",6);},then:[{n:/^ชบาเอียง/.test(r)?"nar":id,f:"happy",l:"casual",t:r}]}))},
   {n:"nar",t:H.out}];}

/* v1.91.422 (Man 9 ธ.ค.: "เพิ่มมิติ ก ข ค"): each main girl gets
   (ข) one scene where her everyday side causes real trouble — the worse choice leaves something unsettled (a flag), and
   (ค) one later scene that shows how she has changed, shown rather than said (only Kati says it out loud), which also settles that flag.
   v1.91.424 (Man: "the regional chapter is where each of them grows"): the growth scenes happen ON the road, the first trip she rides along to her
   partner region (RG_WARM *_grow in region.js · Kati central = her mother from Rayong · Mali south · Rin central · Ploy Isan = her mother from Korat);
   Fah's comes after the Naka underground final. A camp that never takes her on the road sees it at the camp (kcLate: year 2 without the chapter, else year 3). Characters' third layer: claude/character-bible.md. */
const kcCup=(G,r)=>!!(G.region&&G.region.cups&&G.region.cups.includes(r));
/* v1.91.437 (Man, 11 Dec): Kati is an orphan again — a shy child whose parents brought her to Grandpa Chai's camp, then died in a road accident when she was 8; Grandpa and Grandma took her in.
   Her growth scene (name kept: KATI_MOM, trip id kati_mom): o.place = a sleepless night away from camp on a regional trip (any trip — v1.91.563: she has travelled before, so never "the first night"); else she takes you to her parents' ashes at the village temple */
function KATI_MOM(G,o){o=o||{};G.seen=G.seen||{};G.seen.kati_grown=1;const K=(f,t)=>({n:"kati",f,l:"casual",t});
 return [
  o.place?{n:"nar",t:`半夜一点，饭店，地点是 ${o.place} 卡蒂房间的灯还亮着。你敲了门，卡蒂抱着第一副拳套坐在床上`}
         :{n:"nar",bg:"temple",t:"星期天下午，卡蒂请你陪她去村子边上的寺庙。她拿着两个花环，走在前面，来到大殿后面的骨灰墙"},
  o.place?K("sad",!o.fought?"我睡不着……今天明明没有比赛。可是只要睡在拳馆外面，我每次都这样，从八岁开始就是了"
                 :o.won?"我睡不着……今天明明赢了。可是只要睡在拳馆外面，我每次都这样，从八岁开始就是了"
                 :"我睡不着……不是因为输了哦。只要睡在拳馆外面，我每次都这样，从八岁开始就是了")
         :K("sad","我第一次带人来这里……这是我的爸爸和妈妈"),
  K("sad","小时候，我不跟任何人说话。所以爸爸妈妈带我到猜爷爷那里学泰拳，我喜欢得不得了，哭着说每天都要来"),
  K("sad","那一年，爸爸妈妈开车去外地送货，说一个晚上就回来……然后就再也没有回来"),
  K("happy","爷爷和奶奶收留了我。明明我都不吃，奶奶还是每晚都做芒果糯米饭……我第一次笑出来的那天，就是爷爷家的那个孩子骑车载我，一起掉进水沟的那天"),
  K("sad","从那以后，我一天都没有停下练习。因为总觉得一停下来，拳馆就会不见，人也会不见，就像那天晚上一样"),
  {inject:G=>{if(!(G.flags&&G.flags.nunCold))return [];G.flags.nunCold=0;return o.place?[
   {n:"nar",t:"半夜，卡蒂的手机震动了，屏幕上的名字是小棉"},
   K("surprised","……小棉？已经一点了耶"),
   {n:"nar",t:"小棉的大嗓门，连房间另一头的你都听得到。她说早知道小蒂今晚会睡不着，因为这是小蒂第一次远征，就算还在为咖啡摊开张那天的事生气，也非打来不可"},
   K("sad","小棉……对不起。那天，我真的忘记了"),
   {n:"nar",t:"挂电话时，小棉传来三十个表情符号，还是像平常一样叫她“小蒂”"}]:[
   {n:"nar",show:[{id:"npc:nun_cool"}],t:"寺院里传来拖鞋的声音，小棉拿着两杯冰咖啡，喘着气站在不远处"},
   K("surprised","……小棉？你怎么来了"),
   {n:"nar",t:"小棉说，这个星期天是忌日，小蒂每年都会来这里。就算还在为咖啡摊开张那天的事生气，也非来不可"},
   K("sad","小棉……对不起。那天，我真的忘记了"),
   {n:"nar",show:[{id:"npc:nun"}],t:"小棉递来一杯咖啡，还是像平常一样叫她“小蒂”"}];}},
  K("happy","经理，我一直都是怕着打拳的。拳馆的第一年，我是为了证明小拳馆的孩子也能打，才在打"),
  K("flustered","……不过现在，我已经不用再证明什么了。我打，是因为开心，还因为有我最喜欢的人在看着"),
  {choice:[
   {t:"那以后，就为了开心而练习吧",fx:G=>{add(G,"kati","bond",4);add(G,"kati","trust",3);},then:[K("flustered","好！……不过练习量不变哦，不准减少菜单")]},
   o.place?{t:"陪在她身边，直到她睡着",fx:G=>{add(G,"kati","bond",3);add(G,"kati","morale",4);},then:[{n:"nar",t:"卡蒂在两点前睡着了，手还紧紧握着第一副拳套，眉头却已经不皱了"}]}
          :{t:"一起向她的爸爸妈妈合十",fx:G=>{add(G,"kati","bond",3);add(G,"kati","morale",4);},then:[{n:"nar",t:"你也合十行礼。卡蒂小声对爸爸妈妈说，这就是爷爷托付拳馆的人哦……还有，也把我托付给了这个人"}]}]}];}
/* fallback timing for a camp that never takes the girl on the road: year 2 without a regional chapter, or year 3 anyway */
/* v1.91.427: the first time Nun turns up, a line says who she is (the introduction in first_win only plays when Kati wins the camp's first fight) */
function nunIntro(G){G.flags=G.flags||{};if(G.flags.nunMet)return [];G.flags.nunMet=1;return [{n:"nar",show:[{id:"npc:nun"}],t:"小棉是卡蒂从小学一年级以来的好朋友，在早市推着咖啡摊，家跟拳馆在同一个巷口，会叫卡蒂“小蒂”的，只有她一个"}];}
const kcLate=(G,wk)=>(!G.region&&(G.season||1)>=2&&G.week>=wk)||((G.season||1)>=3&&G.week>=10);
const kcMet=(G,r)=>!!(G.region&&G.region.arrived&&G.region.arrived[r]);
/* Mali — on a southern trip (RG_WARM mali_grow), else at the camp. o.has(id) = that girl is here */
function MALI_GROWN(G,o){o=o||{};G.seen=G.seen||{};G.seen.mali_grown=1;const has=o.has||(id=>inCamp(G,id));
 return [
  o.place?{n:"nar",t:`那天晚上，地点是 ${o.place} 茉莉来敲经理的房门，没有像平常那样笑，外面听得见海浪声`}
         :{n:"nar",t:"星期一早上，茉莉敲了经理的房门，脸上没有平常的笑容"},
  ...(kcMet(G,"south")?[{n:"mali",f:"sad",l:"casual",t:"查芭姐跟茉莉说，一直笑的人也是会累的……茉莉一路上都在想这句话"}]:[]),
  {n:"mali",f:"sad",l:"casual",t:"经理，茉莉累了。奶奶的医药费、弟弟妹妹的学费，还有两条腿都肿肿的"},
  {n:"nar",t:"这是茉莉第一次说“累了”，后面没有接上笑声"},
  {n:"mali",f:"flustered",l:"casual",t:"高强度的训练，可以让茉莉休息一个星期吗"},
  {inject:G=>{if(!(G.flags&&G.flags.maliFierceCold))return [];G.flags.maliFierceCold=0;G.flags.maliWhole=1;return [
   {n:"mali",f:"sad",l:"casual",t:"去市场那天，茉莉又用笑混过去了。明明心里还在生气"},
   {n:"mali",f:"angry",l:"casual",t:"今晚茉莉不笑……茉莉也会生气，也会骂人。茉莉不会再为这个道歉了"},
   {n:"nar",t:"那声音很硬，句尾没有平常的柔软，却一点都没有颤抖"},
   {n:"mali",f:"flustered",l:"casual",t:"……笑的是茉莉，骂人的也是茉莉，全部加起来才是茉莉"}];}},
  {inject:G=>{if(!(G.flags&&G.flags.maliRinCold)||!has("rin"))return [];G.flags.maliRinCold=0;return [
   {n:"nar",t:"门稍微开了一点，琳拿着文件夹站在外面，全都听到了"},
   {n:"rin",f:"flustered",l:"casual",t:"……我做好了猜也家的支出表。从吃烤肉火锅那天就开始做了，只是没有勇气拿给你"},
   {n:"mali",f:"surprised",l:"casual",t:"琳姐……"}];}},
  {choice:[
   {t:"可以。谢谢你老实说出来",fx:G=>{const f=G.F.mali;f.fatigue=Math.max(0,f.fatigue-15);add(G,"mali","trust",5);add(G,"mali","bond",4);},then:[
    {n:"mali",f:"happy",l:"casual",t:"说出来以后，比茉莉想的还要轻松好多～。茉莉做咸蛋椰香饼谢谢你哦，这个食谱已经不会失败了！"}]},
   {t:"钱的事一起想办法，你不用一个人扛",fx:G=>{add(G,"mali","trust",6);add(G,"mali","bond",3);add(G,"mali","morale",5);},then:[
    {n:"nar",t:"猜也家的支出整理成了一张纸。茉莉还是算得比计算机快，不过这次，不是一个人算了"},
    {n:"mali",f:"happy",l:"casual",t:"你看～。分担了以后，真的变轻了"}]}]}];}
/* Rin — on a central trip (RG_WARM rin_grow), else in the camp kitchen */
function RIN_GROWN(G,o){o=o||{};G.seen=G.seen||{};G.seen.rin_grown=1;
 return [
  o.place?{n:"nar",t:`那天早上，地点是 ${o.place} 饭店旁的粥店还没开门，老板答应借锅子给琳用。没有电子秤，没有烧杯，只有三颗蛋`}
         :{n:"nar",t:"早晨的拳馆厨房，没有电子秤，也没有烧杯，只有琳、一口平底锅，和三颗蛋"},
  {n:"rin",f:"happy",l:"casual",t:"今天我不量，阿丹姨叫我自己尝味道"},
  ...(kcMet(G,"central")?[{n:"rin",f:"happy",l:"casual",t:"艾丽西亚说过，直播没有剧本，搞砸了也要继续……我先从鸡蛋开始试"}]:[]),
  {n:"nar",t:"琳尝了一口，皱起眉头，加了半匙鱼露，再尝一口，然后对自己轻轻点头。琳这辈子第一份金黄色的煎蛋，放到了你面前的盘子上"},
  {inject:G=>{if(!(G.flags&&G.flags.rinScarCold))return [];G.flags.rinScarCold=0;G.flags.rinStrong=1;return [
   {n:"rin",f:"sad",l:"casual",t:"在后台那天，我说我忘了……是骗你的，我全都记得"},
   {n:"rin",f:"happy",l:"casual",t:"可是今天，我没有量就尝了蛋的味道，而且不害怕。校舍后面的那个女孩，并不软弱，只是还不知道自己有多强"}];}},
  {inject:G=>{if(!(G.flags&&G.flags.rinKidGone))return [];G.flags.rinKidGone=0;return o.place?[
   {n:"nar",t:"琳打讯息给卡蒂，问了星期六班那个小女孩妈妈的号码，然后打了又删，花了好久"},
   {n:"rin",f:"flustered",l:"casual",t:"“我回去以后，再来下跳棋吧。这次我小声告诉你，由你来走”……传出去了"}]:[
   {n:"nar",t:"星期六班的小女孩从厨房门口探出头来，手里拿着跳棋棋盘，后面的卡蒂微笑着"},
   {n:"rin",f:"flustered",l:"casual",t:"……来得正好。先吃煎蛋，然后这次我小声告诉你，由你来走"}];}},
  {choice:[
   {t:"超级好吃，再做给我吃",fx:G=>{add(G,"rin","bond",5);add(G,"rin","morale",5);},then:[{n:"rin",f:"happy",l:"casual",t:"……我要传照片给普蕾，她一定不会相信"}]},
   {t:"不把食谱记下来吗？",fx:G=>{add(G,"rin","bond",3);add(G,"rin","trust",3);},then:[{n:"rin",f:"happy",l:"casual",t:"记了，只有一行：“一直尝味道，直到眼前的人笑出来”"}]}]}];}
/* Ploy — on an Isan trip her mother comes over from Korat (RG_WARM ploy_grow) — she stopped coming to fights, she comes to hear her sing; else at the camp */
function PLOY_GROWN(G,o){o=o||{};G.seen=G.seen||{};G.seen.ploy_grown=1;const PM=t=>({n:"npc",who:"珀洛伊的妈妈",t});
 return [
  ...(o.place?[{n:"nar",t:`那天晚上，地点是 ${o.place} 饭店旁的卡拉OK店放着九十年代的歌，珀洛伊的妈妈从呵叻搭车来，跟每次一样带着一壶乌龙茶`},
     PM("妈不是来看比赛的，心脏受不了……是来听你唱歌的")]
   :[{n:"nar",t:"拳馆隔壁的卡拉OK店响起九十年代的歌，大家都转头看向珀洛伊"}]),
  {n:"ploy",f:"flustered",l:"casual",t:o.place?"……不用勉强我，我自己会唱":"……不用勉强我，我自己来唱"},
  {n:"nar",t:o.place?"珀洛伊第一次主动拿起麦克风，唱了小时候妈妈常放的那首歌。妈妈用颤抖的声音跟着唱副歌，全店的人也跟着唱了起来"
                    :"珀洛伊第一次主动拿起麦克风，唱了小时候妈妈常放的那首歌。店里静了下来，然后大家一起唱起副歌"},
  {n:"nar",t:"歌唱完了，珀洛伊没有像想赶快结束时那样，把麦克风放到桌上，而是递给下一个人，说“换你了”，端冰块的事也交给了别人"},
  {inject:G=>{if(!(G.flags&&G.flags.ployProud))return [];G.flags.ployProud=0;return [
   {n:"ploy",f:"flustered",l:"casual",t:"……我腰痛那次，你帮忙浇水的空心菜，活下来的那两株，开花了"},
   {n:"ploy",f:"sad",l:"casual",t:"那天我是在生你的气……其实，是在气撑不住的自己"}];}},
  {choice:[
   {t:"再唱一首吧",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","morale",6);},then:[{n:"ploy",f:"flustered",l:"casual",t:"……只有一首，如果你跟我合唱的话"}]},
   {t:"谢谢你，让我们也一起分担",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","trust",5);},then:[{n:"ploy",f:"happy",l:"casual",t:"谢谢你没让我一个人扛着，明明我只会说“我行”。"}]}]}];}
EVENTS.push(
 {id:"kati_nun_cart",look:"casual",bg:"food",when:G=>absWeek(G)>=22&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"星期天傍晚，卡蒂一个人踢着沙袋，长椅上的手机一直在震动"},
  {inject:G=>nunIntro(G)},
  {n:"kati",f:"surprised",l:"train",show:[],t:"糟了！今天是小棉新咖啡摊开张的日子。我答应她早上七点去当第一个客人的"},
  {n:"kati",f:"sad",l:"train",t:"小棉传讯息来说“没关系，小蒂练习吧”……可是没有表情符号。小棉每条讯息都会加表情符号的"},
  {choice:[
   {t:"现在马上一起去找小棉，我开车送你",fx:G=>{add(G,"kati","bond",5);add(G,"kati","morale",6);},then:[
    {n:"nar",t:"咖啡摊停在市场前，“小棉咖啡”的招牌上，还绑着两个气球"},
    {n:"kati",f:"sad",l:"casual",t:"小棉……对不起，我忘了。我每次都这样，除了泰拳，什么都记不住"},
    {n:"nar",show:[{id:"npc:nun"}],t:"小棉沉默了一会儿，然后递来两杯冰咖啡，一杯写着“小蒂”，另一杯写着“经理”"},
    {n:"kati",f:"happy",l:"casual",t:"小棉从早上就帮我们准备好了……经理，我要设小棉的闹钟"}]},
   {t:"先把练习做完，明天早上再去道歉",fx:G=>{add(G,"kati","bond",1);add(G,"kati","morale",-3);(G.flags=G.flags||{}).nunCold=1;},then:[
    {n:"kati",f:"sad",l:"train",t:"……好，经理说得对"},
    {n:"nar",show:[{id:"npc:nun_cool"}],t:"隔天早上，卡蒂拿着一盒椰香饼去市场，小棉的摊子前排着长长的队。小棉接过盒子笑了，是跟对客人一样的笑容"},
    {n:"kati",f:"sad",l:"casual",t:"小棉叫我别在意……可是今天早上，她没有叫我“小蒂”"}]}]}]},
 {id:"kati_grown",look:"casual",bg:"market",when:G=>inCamp(G,"kati")&&!!G.seen.kati_nun_cart&&kcLate(G,30),steps:[{inject:G=>KATI_MOM(G,{})}]},

 {id:"mali_split",look:"casual",bg:"food",when:G=>absWeek(G)>=28/* v1.91.563: not only in year 1 — these three open the "grown" scenes later, and nobody had ever seen them */&&inCamp(G,"mali")&&inCamp(G,"rin"),steps:[
  {n:"nar",t:"练习后的烤肉火锅，桌上堆满空盘，账单有手臂那么长"},
  {n:"mali",f:"happy",l:"casual",t:"各付各的哦～，一个人三百四十二铢，茉莉已经算好了"},
  {n:"rin",f:"pout",l:"casual",t:"不公平。我只吃了蔬菜和三片猪肉，茉莉吃了两盘虾，我有记录"},
  {n:"mali",f:"angry",l:"casual",t:"琳姐连茉莉吃虾都记下来了吗！？……那茉莉也记下来了哦，琳姐点了四杯只有冰块的杯子，一杯三铢！"},
  {n:"nar",t:"桌上静了下来。大家第一次看到茉莉和琳为了钱认真争执"},
  {choice:[
   {t:"说不够的由自己付，结束这个话题",fx:G=>{add(G,"mali","bond",1);add(G,"rin","bond",1);add(G,"mali","morale",-2);(G.flags=G.flags||{}).maliRinCold=1;},then:[
    {n:"mali",f:"sad",l:"casual",t:"……茉莉不是想叫经理付钱，只是一铢都不想浪费。这个月，弟弟的学费还没凑齐"},
    {n:"rin",f:"sad",l:"casual",t:"……学费的事，我不知道"},
    {n:"nar",t:"回去的车上，茉莉和琳坐在不同排。没有人再提虾的事，可是也没有人聊别的事"}]},
   {t:"让茉莉和琳一起想分账的算法",fx:G=>{add(G,"mali","bond",3);add(G,"rin","bond",3);add(G,"mali","morale",3);add(G,"rin","morale",3);},then:[
    {n:"nar",t:"十分钟后，茉莉用心算，琳用试算表，两个人的答案连一铢都不差"},
    {n:"rin",f:"happy",l:"casual",t:"……结果一致。茉莉比我快了四秒"},
    {n:"mali",f:"happy",l:"casual",t:"还有，琳姐已经帮茉莉付了虾的钱哦～，说不用还……那茉莉请琳姐四杯冰块杯子当回礼！"}]}]}]},
 /* v1.91.439 (Man, 11 Dec): Mali — the school beauty who never believed she was that cute; strong, fierce, and scared people will hate that side. Knot: she snaps at bullies at the market and runs. Untied: "the angry one and the smiling one are both you" */
 {id:"mali_fierce",look:"casual",bg:"market_morning",when:G=>inCamp(G,"mali")&&G.week>=9&&hAt(G,"mali")>=6&&!!(G.seen&&G.seen.mali_flowers),steps:[
  {n:"nar",bg:"market_morning",t:"星期六早上，茉莉带星期六班的孩子们去市场买水果，走道边有一位老奶奶摆的花环摊"},
  {n:"nar",t:"三个年轻男人推开人群走过，其中一个把花环盘子打翻，还笑着说，谁叫老太婆在走道上摆摊碍事"},
  {n:"nar",t:"老奶奶一个个捡起沾了泥土的花环，手在发抖"},
  {n:"mali",f:"angry",l:"casual",t:"给我站住"},
  {n:"nar",t:"那声音里没有句尾的柔软，也没有笑容，整句话都带着南部腔"},
  {n:"mali",f:"angry",l:"casual",t:"一个不剩地捡起来。然后赔踩烂的钱，一个二十铢，七个一百四十铢，少一铢都不行"},
  {n:"nar",t:"男人想回嘴，跟茉莉对上眼就不说话了，把钱放到盘子上，匆匆走掉"},
  {n:"nar",t:"市场的一角静了下来，班上的孩子们张大了嘴。茉莉回过头，大家都在看她"},
  {n:"mali",f:"sad",l:"casual",t:"……对、对不起，茉莉不是故意那样的"},
  {n:"nar",t:"然后她把水果袋丢在原地，快步走出了市场"},
  {n:"nar",bg:"river",t:"你追上去，发现茉莉坐在市场后面的河边，紧紧抓着衣角"},
  {n:"mali",f:"sad",l:"casual",t:"你看到了吧，那样的茉莉。小时候，茉莉骂过欺负弟弟的人，整间教室就像刚才那样静下来，然后整整一个月，都没有人跟茉莉说话"},
  {n:"mali",f:"sad",l:"casual",t:"所以茉莉才一直笑，因为笑了就会被喜欢……追过茉莉的人很多，可是大家喜欢的都是笑着的茉莉。没有人知道，不笑的茉莉是什么样子"},
  {choice:[
   {t:"刚才生气的是你，笑着的也是你，两个我都喜欢",fx:G=>{add(G,"mali","bond",4);add(G,"mali","trust",4);(G.flags=G.flags||{}).maliWhole=1;},then:[{n:"mali",f:"surprised",l:"casual",t:"……两个都喜欢吗"},{n:"mali",f:"flustered",l:"casual",t:"茉莉可以不用选吗？可爱，还是可怕"},{n:"nar",bg:"market_morning",t:"回到市场，卖花环的老奶奶递给茉莉最漂亮的花环，不肯收钱。孩子们跑过来，有个孩子说，茉莉姐姐是全世界最帅的"},{n:"mali",f:"happy",l:"casual",t:"……很帅？不是很可怕吗？"}]},
   {t:"不像平常的你呢",fx:G=>{add(G,"mali","bond",1);add(G,"mali","morale",-2);(G.flags=G.flags||{}).maliFierceCold=1;},then:[{n:"mali",f:"happy",l:"casual",t:"就是说嘛～。茉莉才不是那样的，请忘掉哦～"},{n:"nar",t:"那笑容回来得太快，也稍微太大了一点"}]}]}]},
 {id:"mali_fierce2",look:"casual",bg:"food",when:G=>!!(G.flags&&G.flags.maliWhole)&&!!(G.seen&&G.seen.mali_fierce)&&inCamp(G,"mali")&&inCamp(G,"fah")&&pairAfter(G,"mali_fierce",2),steps:[
  {n:"nar",t:"盘子上最后一根香肠，珐和茉莉同时伸出了手"},
  {n:"fah",f:"happy",l:"casual",t:"是珐的！"},
  {n:"mali",f:"angry",l:"casual",t:"珐姐已经吃了五根，茉莉有在数。现在马上放下"},
  {n:"nar",t:"珐真的把香肠放了下来，桌上静了半秒"},
  {n:"fah",f:"surprised",l:"casual",t:"……茉莉生气了！？"},
  {n:"mali",f:"happy",l:"casual",t:"生气了哦～，而且不会道歉"},
  {n:"nar",t:"茉莉大口咬下香肠，朝你挑了挑眉"}]},
 {id:"mali_grown",look:"casual",bg:"camp",when:G=>inCamp(G,"mali")&&!!G.seen.mali_split&&kcLate(G,20),steps:[{inject:G=>MALI_GROWN(G,{})}]},

 /* v1.91.440 (Man, 11 Dec): Rin — scholarship honours kid, beaten and mocked as all brains and a weak body; she learned Muay Thai and stood up to them, and never told her parents. Knot: an old schoolmate at a weigh-in; untie: "you were never weak — they were rotten — strong, squared" */
 {id:"rin_scar",look:"train",bg:"backstage",when:G=>inCamp(G,"rin")&&G.week>=11&&hAt(G,"rin")>=10&&!!(G.seen&&G.seen.rin_flinch),steps:[
  {n:"nar",bg:"backstage",t:"过磅前的后台，赞助商那群人里，一个衣着光鲜的女人在琳面前停下了脚步"},
  {n:"npc",who:"以前学校的女生",t:"哎呀，这不是领奖学金的眼镜妹吗！还是只会读书啊？就那种身体，推一下就倒了吧？"},
  {n:"nar",t:"琳一动不动地站着，紧紧抓住包包的背带，然后用平淡的声音开口"},
  {n:"rin",f:"sad",l:"casual",bg:"train",t:"再十二分钟就要过磅，到休息室要走四十三步……我先失陪了"},
  {n:"nar",t:"女人在后面笑，琳一次都没回头，一路走到休息室"},
  {n:"nar",bg:"rooftop",t:"那天晚上，你在拳馆屋顶找到了琳，黑色笔记本合着放在膝上，什么都没写"},
  {n:"rin",f:"sad",l:"casual",t:"高中的时候，我领成绩优秀奖学金，每学期都是第一名，有些人看不顺眼"},
  {n:"rin",f:"sad",l:"casual",t:"她们在校舍后面堵我，推倒我，踩碎了我的眼镜，然后说了跟今天一样的话：只会读书，就那种身体，推一下就倒"},
  {n:"rin",f:"sad",l:"casual",t:"我跟爸妈说，眼镜是打篮球撞坏的，他们到现在都还不知道"},
  {n:"rin",f:"flustered",l:"casual",t:"从那以后，我每晚补习完，都偷偷去市场后面的小拳馆学拳。过了一年多，又被她们堵住……那次，我没有倒下"},
  {n:"rin",f:"sad",l:"casual",t:"从那以后，我就不让任何人看到我的弱点。身体要强，一切都要算得出来……可是今天，只凭一句话，我就变回校舍后面的那个女孩了"},
  {choice:[
   {t:"你一次都没有软弱过，错的是那些人。而且你站起来反抗，就证明了你是“强的平方”",fx:G=>{add(G,"rin","bond",4);add(G,"rin","trust",4);(G.flags=G.flags||{}).rinStrong=1;},then:[{n:"rin",f:"surprised",l:"casual",t:"……平方"},{n:"rin",f:"flustered",l:"casual",t:"这个方程式，我从来没想过要写。因为我一直以为，错的变数是我"},{n:"nar",t:"琳翻开黑色笔记本，在第一页只写了一行，给你看：强²，不用再证明了"},{n:"rin",f:"happy",l:"casual",t:"明天要是再遇到她，我会主动打招呼……只是打招呼，不计算"}]},
   {t:"忘了那种人吧，都是过去的事了",fx:G=>{add(G,"rin","bond",1);add(G,"rin","morale",-2);(G.flags=G.flags||{}).rinScarCold=1;},then:[{n:"rin",f:"sad",l:"casual",t:"……好，我早就忘了"},{n:"nar",t:"可是那天晚上，分析室的灯一直亮到凌晨三点"}]}]}]},
 {id:"rin_kidgame",look:"casual",bg:"camp",when:G=>absWeek(G)>=34&&inCamp(G,"rin"),steps:[
  {n:"nar",t:"星期六的课结束后，琳在跟班上最小的女孩下跳棋"},
  {n:"rin",f:"happy",l:"casual",t:"第五局，我五比零。你走棋跟茉莉一样，全靠运气呢"},
  {n:"nar",t:"女孩瘪着嘴，眼眶都湿了，琳还是一脸认真地摆着第六局的棋子"},
  {n:"rin",f:"pout",l:"casual",t:"如果我故意输，这孩子会学到错误的事。比赛就是比赛"},
  {choice:[
   {t:"琳，与其赢，不如教教她？",fx:G=>{add(G,"rin","bond",4);add(G,"rin","trust",3);},then:[
    {n:"rin",f:"surprised",l:"casual",t:"……教她，吗"},
    {n:"nar",t:"第六局，琳每一步都小声告诉女孩该走哪里。女孩赢了，扑过去紧紧抱住琳，抱到眼镜都歪了"},
    {n:"rin",f:"flustered",l:"casual",t:"明明输了，心情却比连赢五局的时候还好……这个数据，我得好好想很久"}]},
   {t:"就让琳那样做，比赛就是比赛",fx:G=>{add(G,"rin","morale",-3);(G.flags=G.flags||{}).rinKidGone=1;},then:[
    {n:"nar",t:"琳第六局也赢了，女孩哭着跑去找卡蒂"},
    {n:"kati",f:"angry",l:"casual",t:"琳姐！那孩子才七岁耶！"},
    {n:"nar",t:"下个星期六，那孩子没有来上课，她妈妈告诉卡蒂，女儿说不想再来了"},
    {n:"rin",f:"sad",l:"casual",t:"……赢了六局，失去一个学生"}]}]}]},
 {id:"rin_grown",look:"casual",bg:"kitchen",when:G=>inCamp(G,"rin")&&!!G.seen.rin_kidgame&&kcLate(G,30),steps:[{inject:G=>RIN_GROWN(G,{})}]},

 /* v1.91.442 (Man, 11 Dec): Ploy — the all-sports "genius" who actually worked for it; good at everything until it felt empty, chose Muay Thai because the ring makes her heart race; chill underneath, cares from a distance, and the one who makes the first move */
 {id:"ploy_genius",look:"train",bg:"camp",when:G=>inCamp(G,"ploy")&&!!(G.seen&&G.seen.ploy_quiet)&&absWeek(G)>=(((G.flags||{}).ployJoinedAbs)??-99)+6&&hAt(G,"ploy")>=6,steps:[
  {n:"nar",bg:"camp",t:"星期五傍晚，珀洛伊帮后辈们看完十回合对练后，两个练习生喘着气坐在沙袋后面，没发现你和珀洛伊就站在柱子后面"},
  {n:"npc",who:"拳馆练习生",t:"哪可能练得跟珀洛伊姐一样啊，人家是天才，天生就会的"},
  {n:"npc",who:"拳馆练习生",t:"就是说啊，我们再怎么练，也不可能变成那样"},
  {n:"nar",t:"珀洛伊什么都没说，把毛巾搭上肩膀，往菜园走去"},
  {n:"nar",t:"你追过去，发现珀洛伊又在给今天早上才浇过水的辣椒浇水"},
  {n:"ploy",f:"happy",l:"casual",t:"我没生气，她们说的有一半是对的。我学得真的很快，身体也长得早"},
  {n:"ploy",f:"sad",l:"casual",t:"可是另一半，是我从五岁起每天早上五点起床，十岁时跑坡道跑到吐。那一半没有人看到"},
  {n:"ploy",f:"sad",l:"casual",t:"而且什么都做得到，有时候反而觉得空空的。不知道自己是真的有喜欢的东西，还是只是做得到而已"},
  {n:"ploy",f:"flustered",l:"casual",t:"只有泰拳，一上拳台心就会怦怦跳，从第一场到今天都是……所以我选了它"},
  {choice:[
   {t:"她们没看到的那一半，我看到了。每天早上五点",fx:G=>{add(G,"ploy","bond",3);add(G,"ploy","trust",3);(G.flags=G.flags||{}).ployEffort=1;},then:[{n:"ploy",f:"surprised",l:"casual",t:"……你也在数啊"},{n:"ploy",f:"happy",l:"casual",t:"那明天早上五点，我去把那两个人叫起来，让她们亲眼看看那一半"},{n:"nar",t:"隔天早上，两个练习生跟着珀洛伊跑坡道跑到上气不接下气，从此再也没说过“天才”两个字"}]},
   {t:"要不要我叫她们别再说那种话",fx:G=>add(G,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"不用，让她们那样想吧，我自己知道就好"},{n:"nar",t:"珀洛伊继续给辣椒浇水，嘴角微微扬起"}]}]}]},
 {id:"ploy_move",look:"casual",bg:"night",when:G=>inCamp(G,"ploy")&&!!(G.seen&&G.seen.ploy_genius)&&hAt(G,"ploy")>=12&&(!lovList(G).length||isLov(G,"ploy")),steps:[
  {n:"nar",bg:"night",t:"晚上十点，你还在办公室记账。珀洛伊敲了两下门，没等回答就走进来，把一杯热牛奶放在笔电旁边"},
  {n:"ploy",f:"happy",l:"casual",t:"这个房间每晚都亮灯到很晚。我数过，连续十二晚"},
  {n:"ploy",f:"happy",l:"casual",t:"你照顾全馆的人……那谁来照顾你"},
  {n:"nar",t:"她拉过椅子坐到你旁边，比平常更近，歪着头一直盯着你看"},
  {n:"ploy",f:"happy",l:"casual",t:"为什么把眼睛移开？脸也红了，我只是问问而已"},
  {choice:[
   {t:"因为你坐得这么近",fx:G=>add(G,"ploy","bond",3),then:[{n:"ploy",f:"happy",l:"casual",t:"啊，太近了？"},{n:"nar",t:"她一厘米都没有挪开"},{n:"ploy",f:"happy",l:"casual",t:"先把牛奶喝完，然后告诉我，我可不可以继续坐在这里"}]},
   {t:"脸才没有红",fx:G=>add(G,"ploy","bond",2),then:[{n:"ploy",f:"happy",l:"casual",t:"那看着我的脸，再说一次"},{n:"nar",t:"你撑了三秒，珀洛伊轻轻笑出声来。你第一次听到她那样笑"},{n:"ploy",f:"happy",l:"casual",t:"三秒……改天练到五秒吧"}]}]},
  {n:"nar",t:"离开前，珀洛伊合上你的笔电，说账本可以等，叫你去睡"}]},
 {id:"ploy_alone",look:"train",bg:"camp",when:G=>inCamp(G,"ploy")&&absWeek(G)>=(((G.flags||{}).ployJoinedAbs)??-99)+14,steps:[
  {n:"nar",t:"雨刚停，拳馆后面的菜园一半泡在水里，珀洛伊从早上五点就一个人在挖排水沟"},
  {n:"nar",t:"卡蒂、茉莉、珐拿着锄头等在菜园边，珀洛伊却叫大家都去练习"},
  {n:"ploy",f:"angry",l:"train",t:"我一个人可以，这是我的菜园。你们比赛快到了吧"},
  {n:"nar",t:"珀洛伊手里的锄头停在半空，一只手按着腰，装作没事的样子"},
  {choice:[
   {t:"再拿一把锄头，在她旁边开始挖",fx:G=>{add(G,"ploy","bond",5);add(G,"ploy","trust",4);const f=G.F.ploy;f.fatigue=Math.min(100,f.fatigue+4);},then:[
    {n:"ploy",f:"pout",l:"casual",t:"……不是说了我一个人可以"},
    {n:"nar",t:"不过她没有再赶任何人走。一个接一个加入，珐挖得最快，茉莉边挖边唱歌，排水沟中午前就挖好了"},
    {n:"ploy",f:"flustered",l:"casual",t:"……大家一起做，比想象的快呢"}]},
   {t:"命令珀洛伊让腰休息，说菜园由自己来照顾",fx:G=>{add(G,"ploy","bond",1);const f=G.F.ploy;f.fatigue=Math.max(0,f.fatigue-8);add(G,"ploy","morale",-3);(G.flags=G.flags||{}).ployProud=1;},then:[
    {n:"ploy",f:"angry",l:"casual",t:"……你会种菜吗"},
    {n:"nar",t:"两天后，你的空心菜蔫了三株，珀洛伊连腰都还挺不直，就自己回来浇水了"},
    {n:"nar",t:"那一整个星期，珀洛伊对你只回答“嗯”，却每天早上都跟空心菜说话"}]}]}]},
 {id:"ploy_grown",look:"casual",bg:"night",when:G=>{const j=(G.flags||{}).ployJoinedAbs;return inCamp(G,"ploy")&&!!G.seen.ploy_alone&&j!=null&&absWeek(G)>=j+(G.region?80:40);},steps:[{inject:G=>PLOY_GROWN(G,{})}]},

 /* v1.91.441 (Man, 11 Dec): Fah — confidence covering sadness; boys look away; her eighth-grade crush called her scary. Untie: "you're already cute, I've always known" */
 {id:"fah_cute",look:"casual",bg:"food",when:G=>inCamp(G,"fah")&&!!(G.seen&&G.seen.fah_hood)&&absWeek(G)>=(((G.flags||{}).fahJoinedAbs)??-99)+8&&hAt(G,"fah")>=12&&!!((G.chatSeen||{}).fah||[]).includes("f_dad"),steps:[
  {n:"nar",bg:"food",t:"珐把你拉到路边的烤肉火锅店，老板娘一看到珐，就放下汤勺跑过来抱住她"},
  {n:"npc",who:"烤肉火锅店老板娘",t:"小珐！都长成大姑娘了！小时候在这里帮忙洗碗，个子才到阿姨的腰呢。今天阿姨请客！"},
  {n:"nar",t:"隔壁桌也有人打招呼，卖冰的、对面酒铺的大哥，每个人都认识珐"},
  {n:"nar",t:"这时，一个男人跟女朋友走了进来。他一看到珐就僵住，移开视线，要求换到最远的一桌"},
  {n:"fah",f:"happy",l:"casual",t:"阿姨！再来三盘猪肉！今天珐要吃到店倒掉！"},
  {n:"nar",t:"那天晚上珐一直大声笑着，比平常还要大声"},
  {n:"nar",bg:"river_night",t:"回去的路上，沿着屏河走着，珐沉默了好久"},
  {n:"fah",f:"sad",l:"casual",t:"看到没？那家伙避开珐的眼睛。男生几乎全都是这样"},
  {n:"fah",f:"sad",l:"casual",t:"初二的时候，珐喜欢他，写了信告白。他只回了一行：“珐很可怕”"},
  {n:"fah",f:"sad",l:"casual",t:"那一年，珐为了救被飙车混混缠上的朋友，被一群人围殴，头上缝了七针。然后珐就开始学泰拳"},
  {n:"fah",f:"angry",l:"casual",t:"珐跟自己发誓，再也不让任何人那样伤害……结果，就没有人敢正眼看珐的脸了"},
  {n:"fah",f:"sad",l:"casual",t:"有时候会问自己，为什么会生成这种人生"},
  {n:"fah",f:"flustered",l:"casual",t:"珐也想变可爱啊，也想当能对喜欢的人温柔的女生……可是，要珐怎么办嘛"},
  {choice:[
   {t:"你已经很可爱了。你是个可爱的人，我一直都知道",fx:G=>{add(G,"fah","bond",4);add(G,"fah","trust",4);(G.flags=G.flags||{}).fahCute=1;},then:[{n:"fah",f:"surprised",l:"casual",t:"……啊？"},{n:"fah",f:"flustered",l:"casual",t:"你、你在说什么啦！……可以再说一次吗？没听清楚"},{n:"nar",t:"珐贴着你的手臂走，一直到拳馆门口都没有说话"},{n:"fah",f:"happy",l:"casual",t:"珐才没有哭哦，只是河边风很大"}]},
   {t:"像你这样的老虎，谁敢正眼看啊",fx:G=>{add(G,"fah","bond",1);add(G,"fah","morale",-2);(G.flags=G.flags||{}).fahCuteCold=1;},then:[{n:"fah",f:"happy",l:"casual",t:"……就是说嘛！珐可是老虎！"},{n:"nar",t:"她大声笑了，可是回去的一路上，都没有看你一眼"}]}]}]},
 {id:"fah_jo",look:"casual",bg:"camp",when:G=>inCamp(G,"fah")&&absWeek(G)>=(((G.flags||{}).fahJoinedAbs)??-99)+10,steps:[
  {n:"nar",show:[{id:"npc:jo"}],t:"刺青店的乔哥拿着珐忘在店里的图稿本，顺路来到拳馆"},
  {n:"npc",who:"乔哥",t:"你们看看珐画的老虎，比我画的还好。我想贴在店门口"},
  {n:"fah",f:"angry",l:"casual",t:"谁准你给别人看的！乔哥不要多管闲事！珐画得又不好！还给珐！"},
  {n:"nar",t:"乔哥的笑容僵在脸上，默默把本子放回桌上，往摩托车走去"},
  {choice:[
   {t:"一起去追乔哥吧，珐不是那个意思",fx:G=>{add(G,"fah","bond",5);add(G,"fah","trust",4);},then:[
    {n:"fah",f:"flustered",l:"casual",t:"……人家不好意思嘛！大家都在看！"},
    {n:"nar",t:"珐在门口追上了他，双手把本子递给乔哥"},
    {n:"fah",f:"flustered",l:"casual",t:"……可以贴啦，第三十张图。不过不准写珐的名字哦！"},
    {n:"npc",who:"乔哥",t:"就写“清迈嘴巴最坏的艺术家的设计”就好"}]},
   {t:"等珐冷静下来，让她自己去道歉",fx:G=>{add(G,"fah","morale",-3);(G.flags=G.flags||{}).fahJoCold=1;},then:[
    {n:"nar",t:"三天后，珐去了刺青店，一句话都没说，免费修好了乔哥的摩托车"},
    {n:"nar",t:"乔哥接过摩托车，只说了句谢谢。店门口为老虎图稿空出来的那面墙，一直空着"},
    {n:"fah",f:"pout",l:"casual",t:"珐又没有很想贴"}]}]}]},
 {id:"fah_grown",look:"casual",bg:"night",when:G=>{const j=(G.flags||{}).fahJoinedAbs,F=G.region&&G.region.final;return inCamp(G,"fah")&&!!G.seen.fah_jo&&((F&&F.won&&absWeek(G)>(F.wonAbs||0))||(j!=null&&absWeek(G)>=j+(G.region?80:40)));},steps:[
  {n:"nar",t:"暴风雨的夜晚，拳馆停电，大家聚在训练场坐着，珐在中间，借着手电筒的光画老虎"},
  {n:"nar",t:"不知哪里落了雷，大家都吓了一跳，卡蒂抓住茉莉的手臂，珐的笔却没有停"},
  {inject:G=>G.region&&G.region.warm&&G.region.warm.fah_storm?[{n:"nar",t:"已经不用像远征时的暴风雨夜那样，抱着枕头钻到谁的旁边了"}]:[]},
  {n:"kati",f:"surprised",l:"casual",t:"珐，你已经不怕了吗？"},
  {n:"fah",f:"pout",l:"casual",t:"怕啊！……没看到珐在画吗？不要晃"},
  {n:"fah",f:"flustered",l:"casual",t:"六只小老虎围着一只大老虎……第六只没有条纹，因为你不是老虎。没有什么特别的意思哦！"},
  {inject:G=>{if(!(G.flags&&G.flags.fahCuteCold))return [];G.flags.fahCuteCold=0;G.flags.fahCute=1;return [
   {n:"fah",f:"flustered",l:"casual",t:"你……烤肉火锅店那晚，珐又用笑混过去了。其实珐是想听你说别的话"},
   {n:"nar",t:"你告诉她，她早就很可爱了，自己一直都知道。珐的笔停了半秒"},
   {n:"fah",f:"happy",l:"casual",t:"……晚了好几个月。不过，算你说过了"}];}},
  {inject:G=>{if(!(G.flags&&G.flags.fahJoCold))return [];G.flags.fahJoCold=0;return [
   {n:"fah",f:"flustered",l:"casual",t:"……这张图，珐要给乔哥贴在店门口，写上珐的名字"},
   {n:"nar",t:"三天后，刺青店门口空着的墙上，贴上了六只老虎的图，右下角小小地写着“珐”"}];}},
  {choice:[
   {t:"这张图，留着当刺青店的第一张作品吧",fx:G=>{add(G,"fah","bond",5);add(G,"fah","trust",4);},then:[{n:"fah",f:"happy",l:"casual",t:"既然预约了就不准反悔！珐的店第一张作品，是我们拳馆的"}]},
   {t:"再递给她一支手电筒",fx:G=>{add(G,"fah","bond",3);add(G,"fah","morale",5);},then:[{n:"fah",f:"happy",l:"casual",t:"谢啦。这样就能好好涂尾巴的颜色了"}]}]}]}
);

/* v1.91.428 (Man: "fill every thin pair"): Mali × Ploy had no story scene of their own, Rin × Fah and Mali × Fah only gags.
   One quiet scene per pair, built on their everyday side (Ploy's hidden romance novel + Mali's TV drama, Ploy's garden + Mali's house for her mother,
   Fah's motorbike + Rin's burnt eggs, Mali's late father + Fah's parents who never came back). Each waits a few weeks after the last one. */
const pairAfter=(G,id,w)=>!!G.seen[id]&&gameWeek(G)-((G.seenAbs||{})[id]||0)>=w;
const sinceJoin=(G,id,w)=>{const a=(G.flags||{})[id+"JoinedAbs"],b=(G.seenAbs||{})[id+"_join"],t=a!=null?a:b!=null?b:-999;return gameWeek(G)-t>=w;};
EVENTS.push(
 {id:"mp_novel",look:"casual",bg:"night",when:G=>inCamp(G,"mali")&&inCamp(G,"ploy")&&sinceJoin(G,"ploy",3),steps:[
  {n:"nar",t:"星期五晚上，新闻后的那部剧，演到男主角追赶末班火车的一集，茉莉抱着枕头坐在电视前"},
  {n:"nar",t:"后面的沙发传来吸鼻子的声音，珀洛伊拿着泰拳杂志坐着，可是杂志上下颠倒了"},
  {n:"mali",f:"surprised",l:"casual",t:"珀洛伊姐……你在哭吗！？"},
  {n:"ploy",f:"flustered",l:"casual",t:"……灰尘跑进眼睛了"},
  {n:"nar",t:"杂志从膝上滑落，掉出一本藏在里面的粉红封面小说，书名跟电视上的剧一样"},
  {n:"mali",f:"happy",l:"casual",t:"这部剧就是这本小说改编的～。茉莉这三个星期，一直好在意结局！"},
  {n:"ploy",f:"pout",l:"casual",t:"……我已经看完了，不过不告诉你，自己看"},
  {n:"mali",f:"happy",l:"casual",t:"那下星期五一起看吧。茉莉去买大盒的面纸～，便宜十二铢哦"},
  {choice:[
   {t:"默默陪她们一起看完大结局",fx:G=>{add(G,"mali","bond",2);add(G,"ploy","bond",3);add(G,"ploy","morale",4);},then:[
    {n:"nar",t:"直到剧演完，谁都没有说话，只有沙发两边轮流抽面纸的声音"},
    {n:"ploy",f:"happy",l:"casual",t:"……下星期五，晚上八点整，不准迟到"}]},
   {t:"答应不会告诉珐",fx:G=>{add(G,"ploy","trust",4);add(G,"mali","bond",2);},then:[
    {n:"mali",f:"happy",l:"casual",t:"星期五秘密俱乐部哦～。成员三个人，禁止第四个！"},
    {n:"ploy",f:"flustered",l:"casual",t:"……为什么连你也是成员"}]}]}]},

 {id:"mp_backfoot",look:"train",bg:"camp",when:G=>inCamp(G,"mali")&&inCamp(G,"ploy")&&pairAfter(G,"mp_novel",5),steps:[
  {n:"nar",t:"茉莉使尽全力踢手靶，第四次又往前踉跄，每次后脚都离开了地面"},
  {n:"mali",f:"pout",l:"train",t:"又来了！茉莉明明很用力，力气却不知道跑到哪里去了～"},
  {n:"ploy",f:"happy",l:"train",t:"因为你后脚没有踩在地上，力量没有来源。跟我来一下"},
  {n:"nar",t:"珀洛伊带茉莉到拳馆后面的菜园，递给她一株辣椒苗"},
  {n:"ploy",f:"happy",l:"casual",t:"种种看。种浅了，浇一次水就倒；种深了，再大的风也站得住"},
  {n:"mali",f:"flustered",l:"casual",t:"跟房子的柱子一样呢。猜也的木工跟妈妈说，柱子要埋一米半才行，茉莉已经付了四根柱子的工钱"},
  {n:"ploy",f:"happy",l:"casual",t:"那，你的后脚就是第五根柱子"},
  {n:"nar",t:"那天傍晚，茉莉又踢了二十次手靶，只踉跄了一次，然后指着菜园里站得直直的辣椒"},
  {n:"mali",f:"happy",l:"casual",t:"珀洛伊姐，那株是茉莉的哦，谁都不准摘！结果了，要寄给妈妈～"},
  {choice:[
   {t:"夸她们是默契十足的师徒",fx:G=>{add(G,"mali","bond",2);add(G,"ploy","bond",2);add(G,"mali","morale",4);},then:[
    {n:"ploy",f:"flustered",l:"casual",t:"……我不是老师，只是不想看人在同一个地方跌倒好几次"}]},
   {t:"问珀洛伊，是什么时候开始种菜的",fx:G=>{add(G,"ploy","bond",4);add(G,"ploy","trust",2);},then:[
    {n:"ploy",f:"sad",l:"casual",t:"第一次膝盖受伤的时候。三个月不能练习，就改成每天早上起来种苗"},
    {n:"ploy",f:"happy",l:"casual",t:"……植物从来没有问过我，什么时候回去打"}]}]}]},

 {id:"rf_bike",look:"casual",bg:"camp",when:G=>inCamp(G,"rin")&&inCamp(G,"fah")&&sinceJoin(G,"fah",4),steps:[
  {n:"nar",t:"星期天早上，珐的摩托车发不动，珐蹲在车旁边，琳拿着夹板站在一旁"},
  {n:"rin",f:"happy",l:"casual",t:"我都记录了。这个星期珐踩了四十七次启动杆，发动九次，成功率百分之十九"},
  {n:"fah",f:"pout",l:"casual",t:"琳姐不用数啦！帮珐拿螺丝起子就好！"},
  {n:"nar",t:"珐把耳朵贴近引擎，一点一点转油门，连说明书都没翻，就指着其中一根管子"},
  {n:"fah",f:"happy",l:"casual",t:"这里！有奇怪的咻咻声，漏气了。奶奶说，摩托车跟人一样，要先听声音，再来修"},
  {n:"rin",f:"surprised",l:"casual",t:"……珐什么都没有测量吧"},
  {n:"fah",f:"happy",l:"casual",t:"不用量！用听的！"},
  {n:"rin",f:"flustered",l:"casual",t:"阿丹姨也说一样的话，菜是用尝的，不是用量的……我的煎蛋，已经烧焦十四份了"},
  {n:"fah",f:"happy",l:"casual",t:"那明天跟珐一起煎蛋吧，珐教你听油的声音！不过琳姐要帮珐做摩托车保养表，珐老是忘记换机油"},
  {choice:[
   {t:"说想当煎蛋的评审",fx:G=>{add(G,"rin","bond",3);add(G,"fah","bond",3);add(G,"rin","morale",4);},then:[
    {n:"nar",t:"隔天，琳的第十五份煎蛋，整片煎成漂亮的金黄色。珐吃得精光，还要再来一份"},
    {n:"rin",f:"happy",l:"casual",t:"我记录下来了……油热好时的声音，很像下小雨的声音"}]},
   {t:"也让琳试着踩踩启动杆",fx:G=>{add(G,"rin","morale",5);add(G,"fah","bond",2);},then:[
    {n:"nar",t:"琳只踩了一下，引擎就发动了，她呆住了好一会儿"},
    {n:"fah",f:"angry",l:"casual",t:"好诈！！珐可是踩了四十七次耶！"},
    {n:"rin",f:"happy",l:"casual",t:"我的成功率是百分之百。我不会再踩第二次了，想让这个数字一直保持漂亮"}]}]}]},

 {id:"mf_drama",look:"casual",bg:"night",when:G=>inCamp(G,"mali")&&inCamp(G,"fah")&&sinceJoin(G,"fah",8),steps:[
  {n:"nar",t:"下雨的夜晚，新闻后的那部剧，演到女主角的爸爸在医院去世，茉莉一个人抱着枕头坐在电视前"},
  {n:"nar",t:"珐说来拿水，经过了三次，第四次就在沙发边上坐了下来"},
  {n:"fah",f:"pout",l:"casual",t:"干吗看这么难过的剧啦！看了会哭耶！"},
  {n:"mali",f:"sad",l:"casual",t:"茉莉的爸爸，也是这样走的。茉莉十四岁的时候。爸爸帮茉莉绑了护臂带，却没能看到茉莉赢"},
  {n:"nar",t:"珐沉默了，然后拉过虎纹毯子，分了一半盖到茉莉身上"},
  {n:"fah",f:"sad",l:"casual",t:"珐的爸爸已经不在了，妈妈还活着，可是在暴风雨的晚上离开以后，就没有再回来。珐没办法想念妈妈，因为一想起来，就会生气"},
  {n:"fah",f:"sad",l:"casual",t:"有时候很羡慕像茉莉这样的人，可以不生气地想念爸爸"},
  {n:"fah",f:"flustered",l:"casual",t:"等一下！珐说了过分的话！不是说茉莉没有爸爸比较好的意思哦！"},
  {n:"mali",f:"happy",l:"casual",t:"茉莉知道啦～。那茉莉的爸爸，分一半给珐姐一起想念哦。爸爸喜欢说话直的人，一定会喜欢珐姐"},
  {n:"nar",t:"剧早就演完了，两个人还裹在同一条毯子里，把洗衣粉广告看到最后"},
  {choice:[
   {t:"泡两杯热可可端过去",fx:G=>{add(G,"mali","bond",3);add(G,"fah","bond",3);},then:[
    {n:"fah",f:"happy",l:"casual",t:"珐的要加棉花糖！茉莉的也要！"}]},
   {t:"邀她们改天三个人一起去看珐的奶奶",fx:G=>{add(G,"fah","trust",4);add(G,"mali","bond",2);add(G,"fah","morale",4);},then:[
    {n:"fah",f:"surprised",l:"casual",t:"奶奶绝对会高兴！她老是抱怨，说珐从来没带过女生朋友回家"},
    {n:"mali",f:"happy",l:"casual",t:"茉莉做米线和鱼肠咖喱带去给奶奶～。奶奶能吃辣吗"},
    {n:"fah",f:"happy",l:"casual",t:"奶奶比珐还能吃辣哦！"}]}]}]}
);

/* v1.91.446 (Man: "more ways back, please, sometimes I pick wrong and it's sad"): every bad choice in a knot scene now gets a second
   chance at camp a few weeks later, on top of the fix in her growth scene. Both choices here mend it. */
EVENTS.push(
 {id:"kati_nun2",look:"casual",bg:"market",pri:2,when:G=>inCamp(G,"kati")&&!!(G.flags&&G.flags.nunCold)&&pairAfter(G,"kati_nun_cart",5),steps:[
  {n:"nar",t:"星期天早上，卡蒂在早市来回走了三趟，每次都在离小棉咖啡摊刚好十步的地方停下来"},
  {n:"kati",f:"sad",l:"casual",t:"小棉还是不肯叫我小蒂。像外人一样，叫我的全名“卡蒂”"},
  {n:"nar",t:"卡蒂转头看向你",choice:[{t:"“一起去吧，去买今天的第一杯”",fx:G=>{(G.flags=G.flags||{}).nunCold=0;add(G,"kati","bond",2);},then:[{n:"nar",show:[{id:"npc:nun_cool"}],t:"卡蒂用颤抖的声音点单：“一杯冰拿铁……还有，一份对不起。”小棉沉默了一会儿，用马克笔在杯子上写了名字"},{n:"kati",f:"happy",l:"casual",show:[{id:"npc:nun"}],t:"……上面写着“小蒂”，经理，是小蒂！"}]},{t:"“像小棉为你做的那样，来帮小棉的店做应援牌吧”",fx:G=>{(G.flags=G.flags||{}).nunCold=0;add(G,"kati","bond",2);},then:[{n:"nar",show:[{id:"npc:nun"}],t:"卡蒂亲手写了牌子，不知是不是故意的，写错了一个字。小棉笑到不得不把杯子放下来"},{n:"kati",f:"happy",l:"casual",t:"小棉说：“会写错成这样，绝对是小蒂”"}]}]}]},
 {id:"mali_rin2",look:"casual",bg:"kitchen",pri:2,when:G=>inCamp(G,"mali")&&inCamp(G,"rin")&&!!(G.flags&&G.flags.maliRinCold)&&pairAfter(G,"mali_split",5),steps:[
  {n:"nar",t:"深夜，茉莉一个人在厨房烤椰香饼，做了两盘，其中一盘没有放葱，照琳喜欢的口味"},
  {n:"mali",f:"sad",l:"casual",t:"烤肉火锅那天以后，茉莉就没有好好跟琳姐说过话……不知道该怎么开口"},
  {n:"nar",t:"茉莉盯着没有放葱的那盘",choice:[{t:"“要不要一起端过去”",fx:G=>{(G.flags=G.flags||{}).maliRinCold=0;add(G,"mali","bond",2);add(G,"rin","bond",2);},then:[{n:"rin",f:"surprised",l:"casual",t:"……没有放葱。茉莉还记得吗"},{n:"mali",f:"happy",l:"casual",t:"当然记得啊～。还有，对不起，茉莉太小气了。弟弟学费的事，茉莉应该老实说的"}]},{t:"“写张纸条贴在盘子上也不错”",fx:G=>{(G.flags=G.flags||{}).maliRinCold=0;add(G,"mali","bond",2);add(G,"rin","bond",1);},then:[{n:"nar",t:"到了早上，茉莉的纸条不见了，换成一张新的纸，是费用分担表，茉莉那一栏写着“免费”"},{n:"mali",f:"happy",l:"casual",t:"琳姐用表格道歉了～"}]}]}]},
 {id:"mali_fierce3",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"mali")&&!!(G.flags&&G.flags.maliFierceCold)&&pairAfter(G,"mali_fierce",4),steps:[
  {n:"nar",t:"珐当着茉莉的面拿走最后一根香肠，茉莉还没想就用硬邦邦的声音说：“珐姐，请放下”"},
  {n:"mali",f:"flustered",l:"casual",t:"……对、对不起，不是故意的，平常的茉莉不是这样的"},
  {n:"nar",t:"茉莉低下头，像那天一样，等着你说些什么",choice:[{t:"“不用道歉，那天是我错了。生气的也是你”",fx:G=>{(G.flags=G.flags||{}).maliFierceCold=0;G.flags.maliWhole=1;add(G,"mali","bond",3);},then:[{n:"mali",f:"surprised",l:"casual",t:"……经理，你还记得吗"},{n:"fah",f:"pout",l:"casual",t:"珐放下了！你真的生气了！"},{n:"mali",f:"happy",l:"casual",t:"生气了哦～，而且不会道歉"}]},{t:"从珐手上拿走香肠，交给茉莉",fx:G=>{(G.flags=G.flags||{}).maliFierceCold=0;G.flags.maliWhole=1;add(G,"mali","bond",3);},then:[{n:"mali",f:"flustered",l:"casual",t:"……经理也站在生气的茉莉这边呢"},{n:"mali",f:"happy",l:"casual",t:"那以后，茉莉要更常生气给你看哦～"}]}]}]},
 {id:"rin_scar2",look:"casual",bg:"night",pri:2,when:G=>inCamp(G,"rin")&&!!(G.flags&&G.flags.rinScarCold)&&pairAfter(G,"rin_scar",4),steps:[
  {n:"nar",t:"深夜两点，分析室的灯还亮着，琳反复看着自己十九岁被KO的影片，黑色笔记本摊在空白的一页"},
  {n:"rin",f:"sad",l:"casual",t:"那天你叫我忘掉。我试过了……忘不掉"},
  {n:"nar",t:"琳没有回头",choice:[{t:"“是我错了。你一次都没有软弱过，错的是那些人。你站起来反抗，那就是强的平方”",fx:G=>{(G.flags=G.flags||{}).rinScarCold=0;G.flags.rinStrong=1;add(G,"rin","bond",3);},then:[{n:"nar",t:"琳拿起笔，在黑色笔记本的第一页写下“强²，不用再证明了”，然后关掉影片"},{n:"rin",f:"flustered",l:"casual",t:"……我没有计算。不过，我相信"}]},{t:"关掉屏幕，默默坐在旁边直到早上",fx:G=>{(G.flags=G.flags||{}).rinScarCold=0;G.flags.rinStrong=1;add(G,"rin","bond",3);},then:[{n:"nar",t:"天亮时，琳只说了一句：“谢谢你”，然后在笔记本上写下：“强²——有人整晚坐在旁边”"}]}]}]},
 {id:"rin_kid2",look:"casual",bg:"market",pri:2,when:G=>inCamp(G,"rin")&&!!(G.flags&&G.flags.rinKidGone)&&pairAfter(G,"rin_kidgame",4),steps:[
  {n:"nar",t:"琳在市场发现了那个女孩，她在木箱上跟自己的奶奶下跳棋"},
  {n:"rin",f:"sad",l:"casual",t:"因为我，那孩子已经不来星期六班了"},
  {n:"nar",t:"琳站在那里犹豫不前",choice:[{t:"“请她们让你下一局，换那孩子来教你吧”",fx:G=>{(G.flags=G.flags||{}).rinKidGone=0;add(G,"rin","bond",2);},then:[{n:"nar",t:"女孩照奶奶教的，教琳怎么吃棋子。琳不是故意的，却整整输了一局"},{n:"rin",f:"happy",l:"casual",t:"这个星期六，那孩子说要来，来继续教我"}]},{t:"“直接道歉吧”",fx:G=>{(G.flags=G.flags||{}).rinKidGone=0;add(G,"rin","bond",2);},then:[{n:"rin",f:"flustered",l:"casual",t:"对不起，我太认真了。这个星期六，要不要再一起下棋"},{n:"nar",t:"女孩点点头，给了琳一颗棋子当订金"}]}]}]},
 {id:"fah_jo2",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"fah")&&!!(G.flags&&G.flags.fahJoCold)&&pairAfter(G,"fah_jo",5),steps:[
  {n:"nar",t:"珐在拳馆门口画老虎，画了又撕，重画了又撕，纸堆得快到膝盖高了"},
  {n:"fah",f:"pout",l:"casual",t:"珐想拿去给乔哥，可是之前吼了他……才不是害怕！"},
  {n:"nar",t:"珐紧紧抓着最好的那张图",choice:[{t:"“一起去吧，我站在你旁边”",fx:G=>{(G.flags=G.flags||{}).fahJoCold=0;add(G,"fah","bond",2);},then:[{n:"nar",t:"乔哥看着图看了很久，然后用胶带贴到店门口空着的墙上：“这里一直在等你呢”"},{n:"fah",f:"flustered",l:"casual",t:"……对不起。乔哥明明是在夸珐，珐却吼了你"}]},{t:"“在纸角写上名字和对不起，夹在店门上吧”",fx:G=>{(G.flags=G.flags||{}).fahJoCold=0;add(G,"fah","bond",2);},then:[{n:"nar",t:"两天后，乔哥传来照片，珐的老虎图贴在墙壁正中央，下面写着“专属艺术家”"},{n:"fah",f:"happy",l:"casual",t:"专属耶！看到没！？是专属！"}]}]}]},
 {id:"fah_cute2",look:"casual",bg:"market",pri:2,when:G=>inCamp(G,"fah")&&!!(G.flags&&G.flags.fahCuteCold)&&pairAfter(G,"fah_cute",4),steps:[
  {n:"nar",t:"珐在小摊上拿起星星形状的发夹，对着镜子照了照，一发现你，就慌忙放回去"},
  {n:"fah",f:"pout",l:"casual",t:"才没有要买！老虎不戴什么星星发夹的，是你自己说的"},
  {n:"nar",t:"珐转过身，正要走开",choice:[{t:"“那天是我错了。你已经很可爱了，我一直都知道”",fx:G=>{(G.flags=G.flags||{}).fahCuteCold=0;G.flags.fahCute=1;add(G,"fah","bond",3);},then:[{n:"fah",f:"surprised",l:"casual",t:"……可以再说一次吗？没听清楚"},{n:"nar",t:"你又说了一次，珐就走回去拿星星发夹，自己付了钱，戴在头发底下，只有你看得到的地方"}]},{t:"买下发夹，帮她戴上",fx:G=>{(G.flags=G.flags||{}).fahCuteCold=0;G.flags.fahCute=1;add(G,"fah","bond",3);},then:[{n:"fah",f:"flustered",l:"casual",t:"……你！老虎可以戴星星发夹吗"},{n:"nar",t:"你回答，这只老虎可以戴，而且很可爱。回去的一路上，珐一句话都没有回嘴"}]}]}]},
 {id:"ploy_proud2",look:"casual",bg:"camp",pri:2,when:G=>inCamp(G,"ploy")&&!!(G.flags&&G.flags.ployProud)&&pairAfter(G,"ploy_alone",4),steps:[
  {n:"nar",t:"珀洛伊又一个人扛着两袋肥料往菜园搬，不管谁问，都只回答“嗯”"},
  {n:"ploy",f:"pout",l:"casual",t:"……那天我是在气自己，不是气你。可是不知道该怎么说"},
  {n:"nar",t:"珀洛伊把袋子放下来一会儿",choice:[{t:"什么都不说，扛起另一袋",fx:G=>{(G.flags=G.flags||{}).ployProud=0;add(G,"ploy","bond",3);},then:[{n:"nar",t:"两个人默默走到菜园，珀洛伊递给你一把铲子。这是她第一次把铲子分给别人"},{n:"ploy",f:"happy",l:"casual",t:"……那边的沟归你，这边归我"}]},{t:"“不用一个人扛也没关系”",fx:G=>{(G.flags=G.flags||{}).ployProud=0;add(G,"ploy","bond",3);},then:[{n:"ploy",f:"flustered",l:"casual",t:"……爸教我要自己扛。从来没有人教过我，可以拜托别人"},{n:"ploy",f:"happy",l:"casual",t:"那，拜托你，帮我一起搬"}]}]}]});
