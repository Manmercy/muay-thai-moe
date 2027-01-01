/* ================= v1.91.498 (Man 16 ธ.ค.): camp growth — one ladder for camp level, activities, upgrades, fame, events and the wider world =================
   Plan: project doc claude/camp-growth-system.md
   - beauty (cleaning / repairs) now matters: Lv.4/5 need 6/8, visitors read it, and it slips by 1 after 6 weeks without care
   - five camp activities grow with the camp level (three named tiers each)
   - the camp-path page shows what the next level needs and what it opens */

/* ---- beauty: slips slowly without care ---- */
const BEAUTY_SLIP_WK=6;
function beautyWeek(G){if(!G||G.casual||!G.camp)return;const now=gameWeek(G),b=G.camp.beauty||0;
  if(G.camp.bPrev==null||b>G.camp.bPrev||G.camp.bAbs==null){G.camp.bAbs=now;G.camp.bPrev=b;return;}
  if(b>0&&now-G.camp.bAbs>=BEAUTY_SLIP_WK){G.camp.beauty=b-1;G.camp.bAbs=now;G.log.push(`拳馆开始有点破旧了，美观 ${b-1}/10 · 大家一起修一修，让它再漂亮起来`);}
  G.camp.bPrev=G.camp.beauty||0;}
{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{beautyWeek(G);}catch(e){console.error(e);}return r;};}
/* visitors (tourists, media, ticket buyers) pay more at a beautiful camp: ×0.8 at 0 → ×1.2 at 10 */
const beautyMul=G=>.8+clamp((G.camp&&G.camp.beauty)||0,0,10)*.04;

/* ---- activities grow with the camp ---- */
const ACT_TIERS={
  tourist:{lv:[1,3,4],n:["教游客泰拳","接待旅行团体验泰拳","两周泰拳课程"],
    d:["获得 ฿3,500 · 疲劳 +7","依拳馆美观约 ฿5,500 · 名望 +0.3 · 疲劳 +7","依拳馆美观约 ฿8,500 · 名望 +0.6 · 疲劳 +8"],
    fx:[null,G=>{const c=Math.round(2000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.3;return `旅行团玩得很满意，再得 ฿${c.toLocaleString()} · 评价很好，名望 +0.3`;},
        G=>{const c=Math.round(5000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.6;roster(G).forEach(f=>f.fatigue=clamp(f.fatigue+1,0,100));return `两周课程的学员含泪合十道别，再得 ฿${c.toLocaleString()} · 名望 +0.6`;}]},
  fightnight:{lv:[1,3,5],n:["在拳馆办拳赛之夜，卖票","拳赛之夜门票售罄","诗里猜拳赛之夜"],
    d:["获得 ฿4,000 · 名望 +1 · 疲劳 +6","依名望和美观约 ฿7,000 · 名望 +1.5 · 疲劳 +6","每月一次的大活动 · 约 ฿10,000 · 名望 +2.5 · 全员士气 +6 · 疲劳 +7"],
    fx:[null,G=>{const c=Math.round(3000*beautyMul(G)*(1+Math.min(G.rep,80)/200)/100)*100;G.cash+=c;G.rep+=.5;return `观众站满了广场，再得 ฿${c.toLocaleString()} · 名望 +0.5`;},
        G=>{const now=gameWeek(G);if(G.sfnAbs!=null&&now-G.sfnAbs<4){const c=Math.round(3000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=.5;return `这个月已经办过大活动，办小场再得 ฿${c.toLocaleString()} · 距下次大活动还有 ${4-(now-G.sfnAbs)} 周`;}
          G.sfnAbs=now;const c=Math.round(6000*beautyMul(G)*(1+Math.min(G.rep,90)/300)/100)*100;G.cash+=c;G.rep+=1.5;roster(G).forEach(f=>{f.morale=clamp(f.morale+6,0,100);f.fatigue=clamp(f.fatigue+1,0,100);});G.sfnN=(G.sfnN||0)+1;
          return `诗里猜拳赛之夜第${G.sfnN}届  聚光灯照满拳台，全县的人都来看，再得 ฿${c.toLocaleString()} · 名望 +1.5 · 全员士气 +6`;}]},
  clip:{lv:[1,2,4],n:["把训练影片发到社交平台","用专业级的角度拍影片","拳馆幕后影片系列"],
    d:["名望 +0.9 · 疲劳 +3","名望 +1.2 · 疲劳 +3","名望 +1.6 · 2周内拳馆周边卖得好 · 疲劳 +3"],
    fx:[null,G=>{G.rep+=.3;return "画面变美，转发更多，名望 +0.3";},
        G=>{G.rep+=.7;if(typeof merchOf==="function"){merchOf(G).promo={live:1,until:gameWeek(G)+2};}return "幕后系列有了粉丝，名望 +0.7 · 2周内拳馆商店生意兴隆";}]},
  kids:{lv:[1,3,5],n:["幼儿泰拳班","幼儿班满员","诗里猜儿童泰拳学校"],
    d:["获得 ฿1,800 · 名望 +0.4 · 疲劳 +3","฿3,000 · 名望 +0.5 · 疲劳 +3","฿4,300 · 名望 +0.7 · 全员士气 +2 · 疲劳 +3"],
    fx:[null,G=>{G.cash+=1200;G.rep+=.1;return "家长又带了更多孩子来，再得 ฿1,200";},
        G=>{G.cash+=2500;G.rep+=.3;roster(G).forEach(f=>f.morale=clamp(f.morale+2,0,100));return "孩子们站满广场，整齐地跳拜师舞，再得 ฿2,500 · 大家都笑了";}]},
  media:{lv:[1,4,5],n:["接受媒体采访","接受纪录片拍摄","全国播出的电视节目来拍摄"],
    d:["名望 +2 · 士气 +4","依美观名望约 +2.8 · 士气 +4","依美观名望约 +3.6 · 士气 +5"],
    fx:[null,G=>{const r=+(.8*beautyMul(G)).toFixed(1);G.rep+=r;return `纪录片团队称赞拳馆漂亮，名望再 +${r}`;},
        G=>{const r=+(1.6*beautyMul(G)).toFixed(1);G.rep+=r;roster(G).forEach(f=>f.morale=clamp(f.morale+1,0,100));return `在全国电视播出，名望再 +${r}`;}]}};
const actTier=(G,k)=>{const T=ACT_TIERS[k];if(!T||!G)return 0;const lv=campLevel(G);let t=0;T.lv.forEach((L,i)=>{if(lv>=L)t=i;});return t;};
for(const [k,T] of Object.entries(ACT_TIERS)){const A=CAMP_ACTIONS[k];if(!A)continue;
  Object.defineProperty(A,"name",{get(){const t=typeof G!=="undefined"&&G?actTier(G,k):0;return T.n[t]+(t?` （阶段 ${t+1})`:"");},configurable:true});
  Object.defineProperty(A,"desc",{get(){const t=typeof G!=="undefined"&&G?actTier(G,k):0,nx=T.lv[t+1];return T.d[t]+(nx?` · 拳馆 Lv.${nx} 达到下一阶段`:"");},configurable:true});}
{const _ca=doCampAction;doCampAction=function(G,k){const note=_ca.apply(this,arguments);if(note==null)return note;
  const T=ACT_TIERS[k],t=actTier(G,k);if(!T||!t||!T.fx[t])return note;let x="";try{x=T.fx[t](G)||"";}catch(e){console.error(e);}return x?`${note} · ${x}`:note;};}

/* ---- the camp path: what each level needs and opens ---- */
const CAMP_STAGE=[null,
  {area:"区赛",ev:"邻居、商家、拳馆附近的孩子",world:"区级比赛"},
  {area:"县赛",ev:"地方电视台、泰拳老观众、爆红影片",world:"县级比赛"},
  {area:"府",ev:"府尹来访、府级赞助、对手来刺探",world:"府冠军赛"},
  {area:"府级优秀拳馆",ev:"地区球探、纪录片、国外旅行团",world:"在外府也有名气"},
  {area:"北部",ev:"国家队教练、曼谷大拳馆、外国记者",world:"可以收到地区级的邀请"}];
/* v1.91.498 (Man: "ตัวหนังสือเยอะ รกมาก"): progress bars and short chips instead of sentences; only the next level is open, the rest fold into one line each */
const gBar=(v,max)=>{const ok=v>=max;return `<span class="gbar ${ok?"ok":""}"><i style="width:${Math.min(100,Math.round(v/max*100))}%"></i></span><b class="gnum ${ok?"ok":""}">${ok?"✓":`${Math.floor(v)}/${max}`}</b>`;};
const gChips=a=>a.length?`<div class="gchips">${a.map(x=>`<span class="gchip">${x}</span>`).join("")}</div>`:"";
function lvOpens(L){return [...Object.entries(ACT_TIERS).flatMap(([k,T])=>T.lv.map((x,i)=>i&&x===L?"🎯 "+T.n[i]:null).filter(Boolean)),
  ...Object.entries(CAMP_ACTIONS).filter(([k,a])=>a.clv===L).map(([k,a])=>"🎯 "+a.name),
  ...Object.entries(FACILITIES).filter(([k,F])=>F.req&&F.req.lv===L).map(([k,F])=>"🏗️ "+F.name),
  ...Object.entries(STAFF).filter(([k,S])=>S.req&&S.req.lv===L).map(([k,S])=>"👤 "+S.name),
  ...Object.entries(FAC_LV_GATE).flatMap(([k,g])=>g.filter(([f,n])=>n===L).map(([f])=>`🏗️ ${FACILITIES[k].name} ${f+1}+`)),
  ...(SPB_SLOTS[L]>SPB_SLOTS[L-1]?[`🤝 赞助 ${SPB_SLOTS[L]} 格`]:[])];}
const lvPerks=L=>[L>1?`学费 +${Math.round((CAMP_LV_FEE[L]-1)*100)}%`:"一般学费",`助手 ${CAMP_LV_STAFF[L]} 人`,...(CAMP_LV_UPKEEP[L]?[`维护费 ${fmt(CAMP_LV_UPKEEP[L])}`]:[])];
function campPathHTML(){const lv=campLevel(G),t=facTotal(G),rep=Math.max(G.rep||0,G.repBest||0),b=bty(G),nx=lv<CAMP_LV_MAX?lv+1:null;
  const dots=Array.from({length:CAMP_LV_MAX},(_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("");
  const next=nx?`<section class="gnext px" style="background-image:linear-gradient(90deg,rgba(20,16,32,.97) 0%,rgba(20,16,32,.9) 55%,rgba(20,16,32,.35) 100%),url(${ASSET}${gymPic(nx)})"><h4>升到 Lv.${nx} ${CAMP_LV_NAME[nx]}</h4>
     <div class="greq"><span>🏗️ 强化</span>${gBar(t,CAMP_LV_STEPS[nx])}${CAMP_LV_TEAM[nx]?`<span>👤 人手</span>${gBar(campTeam(G),CAMP_LV_TEAM[nx])}`:""}${rep<CAMP_LV_REP[nx]?`<span>⭐ 名望</span>${gBar(rep,CAMP_LV_REP[nx])}`:""}${b<CAMP_LV_BEAUTY[nx]?`<span>🧹 美观</span>${gBar(b,CAMP_LV_BEAUTY[nx])}`:""}${CAMP_LV_ARC[nx]?`<span>🗺️ 剧情</span><em class="garc">${CAMP_LV_ARC[nx].t}</em><b class="gnum ${campArcOk(G,nx)?"ok":""}">${campArcOk(G,nx)?"✓":"我等你"}</b>`:""}</div>
     <small class="glbl">达到后解锁</small>${gChips([...lvPerks(nx).slice(0,1),...lvOpens(nx)])}</section>`:`<section class="gnext px"><h4>${t>=facTotalMax()?"拳馆已经样样齐全":"还能继续升级，每一步都算进下一章的 Lv.6"}</h4><div class="greq"><span>🏗️ 升级</span>${gBar(t,facTotalMax())}</div></section>`;
  const rows=Array.from({length:CAMP_LV_MAX},(_,i)=>i+1).map(L=>`<details class="glv ${L===lv?"now":L<lv?"done":"lock"}"><summary><i class="gthumb" style="background-image:url(${ASSET}${gymPic(L)})"></i><b>Lv.${L}</b> ${CAMP_LV_NAME[L]}<span>${L<lv?"✓":L===lv?"现在是":"🔒"}</span></summary>${gChips([...lvPerks(L),...lvOpens(L)])}</details>`).join("");
  return `<h2>拳馆之路</h2><div class="ghead"><span class="gdots">${dots}</span><b>Lv.${lv} ${CAMP_LV_NAME[lv]}</b></div>${gChips(lvPerks(lv))}
   <div class="gbeauty"><span>🧹 美观</span><span class="pips">${Array.from({length:10},(_,i)=>`<i class="${i<b?"on":""}"></i>`).join("")}</span><b>${b}/10</b></div>
   ${next}<div class="glvs">${rows}</div><button class="btn primary" data-act="gofac">强化拳馆 ▸</button>`;}

/* ---- stage events: who comes knocking depends on how far the camp's name reaches (Lv.2–5) — each can come back a year later, never two years running ---- */
const bty=G=>(G.camp&&G.camp.beauty)||0;
const STAGE_EVENTS=[
 {id:"sg_messy",lv:2,from:6,to:46,need:G=>bty(G)<=3,bg:"camp_day",steps:[
  {n:"nar",t:"一位家长牵着孩子来到拳馆门口，看到一堆旧木头和破沙袋，停下了脚步"},
  {n:"npc",who:"男孩的妈妈",t:"那个……这间拳馆真的有在开课吧？招牌的漆都掉光了，看不清楚字"},
  {n:"coach",t:G=>`${ME(G)} 人家看拳馆，是先看门面再看拳的。这么乱糟糟的，谁敢把孩子送来学`},
  {choice:[{t:"马上把全馆收拾干净（−฿1,500 · 美观 +2）",fx:G=>{G.cash-=1500;G.camp.beauty=Math.min(10,bty(G)+2);tire(G,3);},then:[{n:"nar",t:"全馆一起打扫，重新漆了招牌，那个男孩当天下午就报名了"},{n:"kati",f:"happy",l:"train",t:"拳馆舒服多了呢，怎么不早点弄呀"}]},
   {t:"以后再说，现在训练要紧",fx:G=>{G.rep=Math.max(0,G.rep-.5);},then:[{n:"nar",t:"男孩的妈妈牵着孩子，沿着来时的路回去了"},{n:"coach",t:"……少了一个学员啊"}]}]}]},
 {id:"sg_governor",lv:3,from:10,to:44,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"一辆挂着府旗的黑色面包车停在拳馆门口，秘书捧着厚厚的文件夹先走了过来"},
  {n:"npc",who:"府尹秘书",t:"下周府尹要来视察为本府争光的泰拳馆，请让我看看准备得如何"},
  {n:"coach",t:G=>bty(G)>=6?"我们拳馆很干净，随时能接待客人。可以办得隆重点，也可以让他看平常的训练日":"我们拳馆还不太整齐，要接待的话得大扫除一番"},
  {choice:[{t:"举办盛大的欢迎会（−฿5,000 · 依拳馆美观获得名望）",fx:G=>{G.cash-=5000;G.rep+=bty(G)>=6?3:1.5;tire(G,5);},then:[{n:"nar",t:G=>bty(G)>=6?"府尹赞不绝口，当天傍晚府的页面就登出了拳馆的照片":"活动顺利结束，不过摄影师一直避开旧仓库那边"}]},
   {t:"让他看平常的训练日",fx:G=>{G.rep+=1;roster(G).forEach(f=>add(G,f.id,"trust",2));},then:[{n:"npc",who:"府尹",t:"我就是想看这个。真正的汗水，真正的拳套声"},{n:"kati",f:"happy",l:"train",t:"府尹大人，来帮我拿手靶吧！"}]}]}]},
 {id:"sg_rivalvisit",lv:3,from:8,to:44,need:G=>true,bg:"gym",steps:[
  {n:"nar",t:"别县拳馆的教练来申请参观训练，手里拿着小本子"},
  {n:"npc",who:"别县拳馆的教练",t:"听说诗里猜拳馆能让选手很快变强，能不能让我看一天你们的训练方法？"},
  {n:"coach",t:"给人看，对方肯定会带点什么回去。可是泰拳这个圈子，就是靠分享才壮大的"},
  {choice:[{t:"全部公开给他看（名望 +1.5）",fx:G=>{G.rep+=1.5;},then:[{n:"npc",who:"别县拳馆的教练",t:"没想到这么大方，我会跟全府的人说的"}]},
   {t:"只给他看热身，正式训练偷偷来（士气 +3）",fx:G=>{roster(G).forEach(f=>f.morale=clamp(f.morale+3,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"我的秘密招式，还是秘密哦！"}]}]}]},
 {id:"sg_schoolsafe",lv:3,from:6,to:40,need:G=>true,bg:"hall",steps:[
  {n:"nar",t:"府立学校的校长打电话来，想请你们去教200名女学生泰拳防身术"},
  {n:"coach",t:"这活儿赚不到钱，可是能赢得全府人的心。就是我们的选手会有点累"},
  {choice:[{t:"花一整天去教（名望 +2 · 全员疲劳 +8）",fx:G=>{G.rep+=2;tire(G,8);},then:[{n:"kati",f:"happy",l:"train",t:"孩子们都学会防守了！回来的时候还有人跑来跟我要签名呢"}]},
   {t:"只派丹师傅去（名望 +1）",fx:G=>{G.rep+=1;},then:[{n:"coach",t:"200个人……师傅的嗓子哑了三天"}]}]}]},
 {id:"sg_scout",lv:4,from:12,to:44,need:G=>roster(G).length>=2,bg:"gym",steps:[
  {n:"nar",t:"一个戴鸭舌帽的男人，已经在训练场后面默默坐了两天，第三天他走过来，递上名片"},
  {n:"npc",who:"地区大赛球探",t:"整个北部的泰拳我都看过，练得这么认真的拳馆很少见。能不能让我看看你们一位选手打靶？"},
  {inject:G=>{const R=roster(G).slice().sort((a,b)=>(b.lvl||0)-(a.lvl||0)).slice(0,2);if(R.length<2)return [];
    return [{choice:R.map(f=>({t:`${f.name}上场表演打靶：`,fx:G=>{G.rep+=2;add(G,f.id,"morale",8);add(G,f.id,"trust",3);},then:[{n:"npc",who:"地区大赛球探",t:`${f.name}……名字我记下了，过不久应该会在大舞台上见面`}]}))}];}}]},
 {id:"sg_documentary",lv:4,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"曼谷的纪录片团队扛着摄影机来了，打算拍“北部的女子泰拳馆”"},
  {n:"npc",who:"纪录片导演",t:G=>bty(G)>=7?"拳馆的光线非常美，不用布置，从哪里都能拍":"不好意思……有些地方可能不太能拍，要是能先收拾一下就好了"},
  {choice:[{t:"让他们照原样拍",fx:G=>{G.rep+=bty(G)>=7?3:1.5;},then:[{n:"nar",t:G=>bty(G)>=7?"纪录片播出，训练日的拳馆画面在全国被转发":"纪录片播出了，选手得到称赞，可是拳馆的画面几乎都被剪掉了"}]},
   {t:"花一天收拾（−฿3,000 · 美观 +1）",fx:G=>{G.cash-=3000;G.camp.beauty=Math.min(10,bty(G)+1);G.rep+=bty(G)>=7?3:2;tire(G,3);},then:[{n:"kati",f:"happy",l:"train",t:"我把腰带架擦得能照出脸来了"}]}]}]},
 {id:"sg_tourgroup",lv:4,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"双层巴士停在拳馆门口，30个外国游客下车，拿着相机，头上戴着刚在市场买的蒙空"},
  {n:"npc",who:"导游",t:"客人们想学真正的拜师舞和泰拳招式，钱不是问题"},
  {n:"coach",t:"要好好教对的。泰拳不只是拳打脚踢，拜师舞才是心"},
  {choice:[{t:"花一整天教拜师舞和招式（收入依拳馆美观 · 疲劳 +10）",fx:G=>{const c=Math.round(10000*beautyMul(G)/100)*100;G.cash+=c;G.rep+=1;tire(G,10);},then:[{n:"nar",t:"傍晚，整团人在广场中央整齐地跳起拜师舞，旧音箱里的爪哇双簧管声响遍整条巷子"}]},
   {t:"只收一半人，仔细教（名望 +1.5 · 疲劳 +4）",fx:G=>{G.cash+=4000;G.rep+=1.5;tire(G,4);},then:[{n:"kati",f:"happy",l:"train",t:"西班牙来的阿姨跟我拍了十张照片哦"}]}]}]},
 {id:"sg_national",lv:5,from:10,to:44,need:G=>true,bg:"gym",steps:[
  {n:"nar",t:"国家队教练没打招呼就来了，站在聚光灯下的拳台边默默看着训练"},
  {n:"npc",who:"国家队教练",t:"诗里猜拳馆的名字我在很多会场听过，今天亲眼看到了。你们的训练体系不输曼谷的拳馆"},
  {n:"coach",t:"……没想到我活着的时候，还能听到这种话"},
  {choice:[{t:"请他指出选手的弱点（全员经验值 +30）",fx:G=>{roster(G).forEach(f=>gainXP(G,f,30));},then:[{n:"npc",who:"国家队教练",t:"一累左手防守就掉，全部都是。改掉这点，胜场能多一半"}]},
   {t:"请他留下来和全馆一起吃晚饭（名望 +2 · 士气 +5）",fx:G=>{G.rep+=2;roster(G).forEach(f=>f.morale=clamp(f.morale+5,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"国家队教练吃了两碗阿丹姨的咖喱面耶！"}]}]}]},
 {id:"sg_bigcamp",lv:5,from:12,to:44,need:G=>roster(G).length>=3,bg:"camp",steps:[
  {n:"nar",t:"曼谷知名泰拳馆的老板穿着笔挺西装，带着合同文件来了"},
  {n:"npc",who:"曼谷拳馆老板",t:"我想和诗里猜拳馆合作，你们可以派选手去曼谷交流训练，也可以把拳馆名字的使用权卖给我们开连锁"},
  {n:"coach",t:"诗里猜这个名字不是商品。不过交流训练倒是值得考虑"},
  {choice:[{t:"全部拒绝，诗里猜属于这里（全员信任 +4）",fx:G=>{roster(G).forEach(f=>add(G,f.id,"trust",4));G.rep+=.5;},then:[{n:"kati",f:"happy",l:"train",t:"我就知道你会这么回答！"}]},
   {t:"只接受一周交流训练（+฿15,000 · 经验值 +20 · 疲劳 +10）",fx:G=>{G.cash+=15000;roster(G).forEach(f=>gainXP(G,f,20));tire(G,10);},then:[{n:"coach",t:"去学学人家的做法，可别忘了自己的家在哪里"}]}]}]},
 {id:"sg_foreignpress",lv:5,from:6,to:46,need:G=>true,bg:"camp",steps:[
  {n:"nar",t:"一位外国体育记者来采访“北部最有名的女子泰拳馆”，还带了一名翻译"},
  {n:"npc",who:"外国记者",t:"What makes Muay Thai different from other combat sports?"},
  {choice:[{t:"谈拜师舞和泰拳的敬意（名望 +3）",fx:G=>{G.rep+=3;},then:[{n:"nar",t:"诗里猜拳馆拜师舞的报道被翻译成六种语言"}]},
   {t:"让拳馆的选手讲自己的故事（全员士气 +6 · 名望 +2）",fx:G=>{G.rep+=2;roster(G).forEach(f=>f.morale=clamp(f.morale+6,0,100));},then:[{n:"kati",f:"happy",l:"train",t:"我只会说三句英语，可是他说全都听懂了"}]}]}]},
 {id:"sg_showcase",lv:5,from:8,to:46,need:G=>bty(G)>=8,bg:"camp",steps:[
  {n:"nar",t:"每个周日都有人在拳馆门口拍照，还有人专程从外府开车来看奖杯室"},
  {n:"coach",t:G=>`${ME(G)} 我们拳馆漂亮得都成观光景点了，要不要正式开放参观？`},
  {choice:[{t:"每周日开放奖杯室（+฿3,000 · 每周有一点收入 · 名望 +1）",fx:G=>{G.cash+=3000;G.rep+=1;G.flags.campTour=1;},then:[{n:"kati",f:"happy",l:"train",t:"我来当导览！奖杯的历史我全都知道"}]},
   {t:"拳馆只当训练的地方（全员士气 +4）",fx:G=>{roster(G).forEach(f=>f.morale=clamp(f.morale+4,0,100));},then:[{n:"coach",t:"那样也好，安静的泰拳馆自有它的味道"}]}]}]}];
const sgSeen=(G,e)=>{const y=(G.seenY||{})[e.id];return y!=null&&(G.season||1)-y<2;};
const sgReady=G=>!G.casual&&!G.ended?STAGE_EVENTS.filter(e=>campLevel(G)>=e.lv&&!sgSeen(G,e)&&G.week>=e.from&&G.week<=e.to&&e.need(G)&&!(typeof awaySpeaks==="function"&&awaySpeaks(G,e.steps))):[];
{const _we=weeklyExtra;weeklyExtra=function(done){try{if(G&&!G.casual){const L=sgReady(G),since=gameWeek(G)-(G.sgAbs||0),sinceD=gameWeek(G)-(G.lastDilemma||0),rng=mulberry32(G.seed+G.week*733+(G.season||1)*17);
  if(L.length&&since>=4&&sinceD>=2&&rng()<.45){const e=L[Math.floor(rng()*L.length)];G.seenY=G.seenY||{};G.seenY[e.id]=G.season||1;G.sgAbs=gameWeek(G);G.lastDilemma=gameWeek(G);
    playScene([{n:"nar",t:"好。集中练一处，很快就会上来"},...e.steps],done,{bg:e.bg,look:"train"});return;}}}catch(err){console.error(err);}return _we.apply(this,arguments);};}

/* ---- Lv.5: the camp opens its trophy room to visitors (chosen in the "showcase" event) ---- */
function tourWeek(G){if(!G.flags||!G.flags.campTour||G.casual)return;const c=Math.round((600+150*Math.min(8,(G.season||1)-1))*beautyMul(G)/100)*100;G.cash+=c;G.tourSum=(G.tourSum||0)+c;
  if(gameWeek(G)%4===0){G.log.push(`拳馆开放参观，过去4周获得 ฿${G.tourSum.toLocaleString()}`);G.tourSum=0;}}
{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{spbWeek(G);tourWeek(G);}catch(e){console.error(e);}return r;};}
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n!=null&&(k==="clip"||k==="live"||k==="media"))G.spMedia=gameWeek(G);return n;};}
/* what the next camp level still needs, in one short line */
function campNextText(lv){if(lv>=CAMP_LV_MAX)return "";const L=lv+1,t=facTotal(G),rep=Math.max(G.rep||0,G.repBest||0),b=bty(G),m=[];
  if(t<CAMP_LV_STEPS[L])m.push(`还要强化 ${CAMP_LV_STEPS[L]-t} 级`);if(campTeam(G)<CAMP_LV_TEAM[L])m.push(`再雇 ${CAMP_LV_TEAM[L]-campTeam(G)}`);if(rep<CAMP_LV_REP[L])m.push(`名望还差 ${Math.ceil(CAMP_LV_REP[L]-rep)}`);if(b<CAMP_LV_BEAUTY[L])m.push(`还要美观 ${CAMP_LV_BEAUTY[L]-b}`);if(!campArcOk(G,L))m.push(CAMP_LV_ARC[L].t);
  return `${m.join(" · ")} 就能到 Lv.${L}`;}

/* ---- more to do at a bigger camp: four activities that open at Lv.4–5 ---- */
const lvLock=L=>G=>campLevel(G)<L?`拳馆 Lv.${L}`:"";
Object.assign(CAMP_ACTIONS,{
  bootcamp:{name:"周末集训",desc:"全员经验值 +40 · 疲劳 +12",cost:2000,clv:4,lk:lvLock(4)},
  coachclinic:{name:"开新教练培训班",desc:"฿5,000 · 名望 +0.5 · 疲劳 +4",cost:0,clv:4,lk:lvLock(4)},
  charity:{name:"为学校办慈善赛",desc:"名望 +2.5 · 士气 +5 · 疲劳 +6",cost:3000,clv:5,lk:lvLock(5)},
  spa:{name:"全队草药水疗",desc:"疲劳 −20 · 士气 +5",cost:4000,clv:5,lk:lvLock(5)}});
{const _ca=doCampAction;doCampAction=function(G,k){const n=_ca.apply(this,arguments);if(n==null)return n;const R=roster(G);
  if(k==="bootcamp"){R.forEach(f=>{gainXP(G,f,40);f.fatigue=clamp(f.fatigue+12,0,100);});return "整整两天没人休息，全员经验值 +40";}
  if(k==="coachclinic"){G.cash+=5000;G.rep+=.5;R.forEach(f=>f.fatigue=clamp(f.fatigue+4,0,100));return "三个县的教练都来抄笔记，฿5,000 · 名望 +0.5";}
  if(k==="charity"){G.rep+=2.5;R.forEach(f=>{f.morale=clamp(f.morale+5,0,100);f.fatigue=clamp(f.fatigue+6,0,100);});return "收入全数捐给县里的学校，名望 +2.5 · 士气 +5";}
  if(k==="spa"){R.forEach(f=>{f.fatigue=clamp(f.fatigue-20,0,100);f.morale=clamp(f.morale+5,0,100);});return "全队做草药球热敷，疲劳 −20";}
  return n;};}

/* ---- activities sheet: grouped, folded, one short effect per row ---- */
const ACT_GRP=[["train","🥊","训练",["drum","run","spar","trail","tape","ramfuk","bootcamp"]],
  ["money","💰","赚钱",["class","somtam","live","ladies","kids","stall","tourist","fightnight","coachclinic"]],
  ["fame","📣","名望",["promo","clip","media","mask","charity"]],
  ["care","🌿","恢复和照顾拳馆",["rest","repair","merit","massage","clinicday","waikhru","spa"]]];
const actShort=a=>{const p=String(a.desc||"").split(" · ");return (/^มินิเกม/.test(p[0])&&p[1]?p[1]:p[0]).replace(/^ได้ /,"");};
const actStars=(G,k)=>{const T=ACT_TIERS[k];if(!T)return "";const t=actTier(G,k);return `<span class="astars">${"★".repeat(t+1)}${"☆".repeat(T.lv.length-1-t)}</span>`;};
/* v1.91.517 (Man: "too small to read, odd empty space, no progress bar, no categories — back to the plain two columns; just put the 4 I press most on top with a pixel clock"):
   one list — the 4 most used first (clock at the bottom right), then minigames together, the rest, and the next one to open */
const CLOCK_PX=pxIcon(["...kkkkk...","..kwwwwwk..",".kwwwrwwwk.","kwwwwrwwwwk","kwwwwrwwwwk","kwwwwrrrwwk","kwwwwwwwwwk",".kwwwwwwwk.","..kwwwwwk..","...kkkkk..."],{k:"#e8b84a",w:"#fff4d6",r:"#c8283c"}).replace('class="pxi"','class="pxi clockpx"');
/* v1.91.572 (Man, 28 Dec: "put the latest activity in front, or one that suits the camp"): when the camp has a real need the activity that answers it comes first with the reason on it, then the last one done; with no need the last one done is first */
const ACT_FIX={money:{fightnight:4000,coachclinic:5000,tourist:3500,ladies:2500,kids:1800,stall:1200,class:1000},rest:{spa:20,clinicday:15,massage:12,rest:4},mood:{waikhru:8,merit:5,massage:3,repair:3,drum:3},tape:{tape:1}};
const actCan=k=>{const a=CAMP_ACTIONS[k];return !!a&&!a.hidden&&!(a.yt&&!ytIn(G,a.yt))&&!campActLocked(G,a)&&!(a.cost>0&&G.cash<a.cost);};
function actLast(){const k=(G.actHist||[])[0];return k&&actCan(k)?k:null;}
function actRec(){if(typeof G==="undefined"||!G||G.casual)return null;const R=roster(G).filter(f=>!isAway(G,f.id));if(!R.length)return null;const av=q=>R.reduce((n,f)=>n+(f[q]||0),0)/R.length,best=(t,why)=>{const M=ACT_FIX[t],k=Object.keys(M).filter(actCan).sort((a,b)=>M[b]-M[a])[0];return k?{k,why}:null;};
  const out=Math.max(1,upkeep(G)+wages(G)),fat=av("fatigue"),soon=(G.bookings||[]).filter(b=>G.F[b.a]&&G.F[b.a].camp==="player"&&b.week-G.week<=1);
  return (fat>=50?best("rest","队伍很累"):null)||(G.cash<out*4||(weeklyNet(G)<0&&G.cash<out*10)||((G.season||1)===1&&G.week<=3)?best("money","拳馆资金不多"):null)||(av("morale")<45?best("mood","队伍士气低落"):null)||(soon.some(b=>!(G.scoutAbs&&G.scoutAbs[b.b]!=null))?best("tape","比赛将近"):null);}
const actFront=()=>{const r=actRec(),l=actLast();return [...new Set([r&&r.k,l].filter(Boolean))];};
const actTop=()=>{const H=G.actHist||[],C=G.actN||{};return [...new Set([...Object.keys(C),...H])].filter(k=>{const a=CAMP_ACTIONS[k];return a&&!a.hidden&&!(a.yt&&!ytIn(G,a.yt))&&!campActLocked(G,a);}).sort((x,y)=>(C[y]||1)-(C[x]||1)||(H.indexOf(x)<0?99:H.indexOf(x))-(H.indexOf(y)<0?99:H.indexOf(y))).slice(0,4);};
{const _cah=campActsHTML;campActsHTML=function(){if(UI.modal&&UI.modal.pick)return _cah.apply(this,arguments);
  const all=Object.entries(CAMP_ACTIONS).filter(([k,a])=>a&&!a.hidden&&!(a.yt&&!ytIn(G,a.yt))),FR=actFront(),RC=actRec(),TP=actTop(),T=[...FR,...TP.filter(k=>!FR.includes(k))];
  const card=([k,a])=>{const lock=campActLocked(G,a),poor=a.cost>0&&G.cash<a.cost;return `<button class="actbtn ${lock?"lockd":""} ${a.mg&&!lock?"mg":""}" data-act="campick" data-v="${k}" ${lock||G.campUsed||poor?"disabled":""}>${RC&&RC.k===k&&!G.campUsed?`<span class="recotag">推荐 · ${RC.why}</span>`:""}${a.mg&&!lock?`<span class="mgtag">${JOY_PX}MINIGAME</span>`:""}<b>${(ACT_TIERS[k]?ACT_TIERS[k].n[actTier(G,k)]:a.name)} ${actStars(G,k)}</b><small>${lock?`🔒 ${lock}`:(typeof actGive==="function"&&actGive(k))||actShort(a)}${a.cost&&!lock?` · <span class="goldt">${fmt(a.cost)}</span>`:""}</small>${TP.includes(k)?CLOCK_PX:""}</button>`;};
  const op=all.filter(([k,a])=>!campActLocked(G,a)&&!T.includes(k)).sort((x,y)=>(y[1].mg?1:0)-(x[1].mg?1:0)),lk=all.filter(([k,a])=>campActLocked(G,a)).sort((x,y)=>(w1Of(G,x[1])||0)-(w1Of(G,y[1])||0)||actNear(x[1])-actNear(y[1]));
  return `<h2>拳馆活动</h2><p class="meta">每周可选1项</p><div class="acts">${[...T.map(k=>[k,CAMP_ACTIONS[k]]),...op,...lk.slice(0,1)].map(card).join("")}</div>`;};}
{const _da=doCampAction;doCampAction=function(G,k){const n=_da.apply(this,arguments);if(n!=null&&G&&k){G.actHist=[k,...(G.actHist||[]).filter(x=>x!==k)].slice(0,8);G.actN=G.actN||{};G.actN[k]=(G.actN[k]||0)+1;}return n;};}

/* ================= v1.91.499 (Man 16 ธ.ค.: "อยากให้หลากหลาย ผู้เล่นต้องเลือกว่าจะรับเจ้าไหน มีดีมีเสีย") — the sponsor board =================
   slots: Lv.3 1 · Lv.4 2 · Lv.5 3 · each season 4 offers drawn from 8 sponsors (by reputation) · a deal runs the season and pays every 4 weeks
   if its condition holds; miss twice and the sponsor walks (reputation −1). No real brands. */
const SPB_SLOTS=[0,0,0,1,2,3];
/* v1.91.622: of the lines under "what it costs", the one that has to be done before pay day (the letters used to quote the wrong one) */
const spNeed=D=>D.cost[D.need||0];
const spbDev=()=>typeof location!=="undefined"&&/spdev/.test(location.hash||"");
const spbSlots=G=>spbDev()?3:SPB_SLOTS[campLevel(G)]||0;
const spbRec=G=>roster(G).reduce((a,f)=>{const r=f.rec||{};a.w+=r.w||0;a.n+=(r.w||0)+(r.l||0)+(r.d||0);return a;},{w:0,n:0});
const SPB={
 khaosoi:{n:"市场口的咖喱面店",ic:"🍜",rep:0,pay:1500,cat:"food",gain:["金额少但稳定","每周全员疲劳 −2"],cost:["没有条件"],ok:()=>true,wk:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue-2,0,100))},
 otop:{n:"通告村织布",ic:"🧵",rep:0,pay:1000,clean:1,gain:["每4周名望 +0.5","游客多付20%"],cost:["金额最少"],ok:()=>true,pd:G=>{G.rep+=.5;}},
 energy:{n:"能量饮料“铁拳头”",ic:"⚡",rep:30,pay:4500,cat:"food",gain:["金额高"],need:0,cost:["每4周要拍影片、直播或受访其中一项","不能和其他餐饮店签约"],ok:G=>gameWeek(G)-((G.spMedia)||-99)<4},
 sportswear:{n:"运动服“Runner Fight”",ic:"👕",rep:30,pay:2500,gain:["训练效果 +3%"],need:0,cost:["付款日拳馆美观要7以上"],ok:G=>bty(G)>=7,train:.03},
 fuel:{n:"加油站“豹油”",ic:"⛽",rep:30,pay:2500,gain:["每场比赛补贴车费 ฿500"],cost:["每4周拍一次广告，全员疲劳 +6"],ok:()=>true,pd:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue+6,0,100)),fight:(G,n)=>{G.cash+=500*n;}},
 gold:{n:"金店“通迪西维昂”",ic:"💰",rep:0,pay:0,gain:["每赢一场 ฿3,000"],cost:["没有固定收入，输了什么都没有"],ok:()=>true,win:(G,n)=>{G.cash+=3000*n;}},
 tv:{n:"频道“泰拳TV”",ic:"📺",rep:45,pay:4000,clean:1,gain:["金额高","每周名望 +0.3"],need:0,cost:["每4周要打3场以上"],ok:(G,S)=>spbRec(G).n-(S.n0||0)>=3,wk:G=>{G.rep+=.3;}},
 helmet:{n:"金盔集团",ic:"⛑️",rep:0,pay:7000,dirty:1,gain:["金额最高"],cost:["每4周名望 −1","每4周全员信任 −1","清白的赞助商不会来找你"],ok:()=>true,pd:G=>{G.rep=Math.max(0,G.rep-1);roster(G).forEach(f=>add(G,f.id,"trust",-1));}},
 /* v1.91.596: they come with the fame steps of Arc 4 (t = the step, REP_TIERS) */
 hotel:{n:"酒店“四区之家”",ic:"🏨",rep:110,t:5,pay:3000,gain:["地区行程每晚免费住宿"],need:0,cost:["每4周要去一次地区行程"],ok:G=>!!G.region&&(!!G.region.trip||gameWeek(G)-((G.region.nextTripAbs||0)-(G.region.g1?1:2))<=4)},
 clinic:{n:"运动医院“维昂威”",ic:"🩹",rep:140,t:6,pay:4000,gain:["全馆伤势恢复更快"],need:0,cost:["每4周要打3场以上"],ok:(G,S)=>spbRec(G).n-(S.n0||0)>=3,wk:G=>roster(G).forEach(f=>{if(f.injury>1&&Math.random()<.5)f.injury--;})}};
const spbState=G=>{const S=G.spb=G.spb||{};if(S.season!==(G.season||1)){S.season=G.season||1;S.deals=(S.deals||[]).filter(d=>d.keep);S.offers=null;}return S;};
const spbHas=(G,k)=>(spbState(G).deals||[]).some(d=>d.k===k);
function spbBlocked(G,k){const D=SPB[k],deals=spbState(G).deals||[];if(D.clean&&deals.some(d=>SPB[d.k]&&SPB[d.k].dirty))return "不跟金盔扯上关系";if(D.dirty&&deals.some(d=>SPB[d.k]&&SPB[d.k].clean))return "清白的赞助商不同意";
  if(D.cat&&deals.some(d=>d.k!==k&&SPB[d.k]&&SPB[d.k].cat===D.cat))return "和同类型的赞助商冲突";return "";}
function spbOffers(G){const S=spbState(G);if(!S.offers){const rep=Math.max(G.rep||0,G.repBest||0),pool=Object.keys(SPB).filter(k=>rep>=SPB[k].rep&&(SPB[k].t||0)<=(G.repT||0)),rng=mulberry32((G.seed||1)+(G.season||1)*977);
  const a=pool.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}const tier=a.filter(k=>SPB[k].t);S.offers=[...tier,...a.filter(k=>!SPB[k].t).slice(0,4)]; /* the ones a fame step brought are always there */}return S.offers;}
const spbTrain=G=>!G||!G.spb?0:(spbState(G).deals||[]).reduce((s,d)=>s+((SPB[d.k]&&SPB[d.k].train)||0),0);
function spbWeek(G){if(!G||G.casual||!G.spb)return;const S=spbState(G),now=gameWeek(G),rec=spbRec(G);
  for(const d of (S.deals||[]).slice()){const D=SPB[d.k];if(!D)continue;if(D.wk)D.wk(G,d);
    const nw=rec.w-(d.w||0),nn=rec.n-(d.nAll||0);if(nw>0&&D.win)D.win(G,nw);if(nn>0&&D.fight)D.fight(G,nn);d.w=rec.w;d.nAll=rec.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,d)){const c=D.pay*4;if(c){G.cash+=c;G.log.push(`${D.ic} ${D.n} 支付 ฿${c.toLocaleString()}`);}if(D.pd)D.pd(G,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;if(D.pd&&D.dirty)D.pd(G,d);G.log.push(`${D.ic} ${D.n} 这次不付款：${spNeed(D)}`);if(d.miss===1&&typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,sg:d.k,title:"注意：还没达到赞助商的条件",body:`本期暂不付款，因为这项没有做到：${spNeed(D)} 下期还没做到的话，我们将撤约`});if(d.miss>=2){S.deals=S.deals.filter(x=>x!==d);G.rep=Math.max(0,G.rep-1);G.log.push(`${D.ic} ${D.n} 解约了，名望 −1`);}}
      d.n0=rec.n;}}}
function spbCard(G,k,mode){const D=SPB[k],S=spbState(G),deal=(S.deals||[]).find(d=>d.k===k),bl=deal?"":spbBlocked(G,k),full=(S.deals||[]).length>=spbSlots(G);
  const st="";
  return `<div class="spb px ${deal?"on":""} ${D.dirty?"dirty":""}"><div class="spbh"><i>${D.ic}</i><b>${D.n}</b>${D.pay?`<span class="num pos">฿${(D.pay*4).toLocaleString()}<small>/4周</small></span>`:""}</div>
   <div class="gchips">${D.gain.map(x=>`<span class="gchip spg">+ ${x}</span>`).join("")}${D.cost.map((x,i)=>i===D.need?`<span class="gchip spn">要做：${x.replace(/^ต้อง/,"")}</span>`:`<span class="gchip spc">− ${x}</span>`).join("")}</div>${deal?spgRow(spgCamp(G,deal)):""}
   <div class="spbf">${st}${deal?`<button class="btn sm ghost" data-act="spbdrop" data-v="${k}">解约</button>`:bl?`<span class="spst no">${bl}</span>`:`<button class="btn sm gold" data-act="spbsign" data-v="${k}" ${full?"disabled":""}>签约</button>`}</div></div>`;}
function spbHTML(){const S=spbState(G),sl=spbSlots(G),deals=S.deals||[],offers=spbOffers(G).filter(k=>!deals.some(d=>d.k===k));
  return `<h2>赞助公告板</h2><div class="ahead"><small>赞助格</small><span class="gdots">${Array.from({length:3},(_,i)=>`<i class="${i<deals.length?"on":i<sl?"":"lk"}"></i>`).join("")}</span><small>${deals.length}/${sl} · 本赛季</small></div>
   ${deals.length?`<h4 class="agh"><span>🏠 拳馆合约</span><small>到赛季结束</small></h4>${deals.map(d=>spbCard(G,d.k)).join("")}`:""}
   <h4 class="agh"><span>🏠 拳馆赞助 · 本赛季邀约</span><small>${offers.length} 家</small></h4>${offers.map(k=>spbCard(G,k)).join("")||`<p class="meta">下个赛季会有新的邀约</p>`}
   <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>丹师傅：</b>钱多就有代价，挑我们拳馆真的做得到的</span></div>`;}
Object.assign(ACT,{spopen:()=>{if(!spbSlots(G))return;UI.modal={type:"sponsor"};render();},
  spbsign:d=>{const k=d.v,D=SPB[k],S=spbState(G);if(!D||spbHas(G,k)||spbBlocked(G,k)||(S.deals||[]).length>=spbSlots(G))return;const rec=spbRec(G);
    S.deals=S.deals||[];S.deals.push({k,abs:gameWeek(G),n0:rec.n,w:rec.w,nAll:rec.n});save();
    if(D.dirty){UI.modal=null;playScene([{n:"npc",who:"金盔老大",t:"哈哈哈！这么有名的拳馆，短裤上怎么能没有金盔的标志！老子的钱从来没迟过一天"},
      {n:"coach",t:"……我不拦你。不过观众会记得，谁的短裤上印过谁的标志"},{n:"nar",t:"那天傍晚，选手们穿着金盔图案的短裤，练得比平常安静"}],()=>{UI.modal={type:"sponsor"};render();},{bg:"camp",look:"train"});return;}
    toast(`签约：${D.n} `);render();},
  spbdrop:d=>{const S=spbState(G);if(!spbHas(G,d.v))return;S.deals=S.deals.filter(x=>x.k!==d.v);G.rep=Math.max(0,G.rep-.5);save();toast(`已解约，名望 −0.5`);render();}});
/* the tourist bonus from the weaving sponsor */
{const _ca=doCampAction;doCampAction=function(G,k){const c0=G.cash,n=_ca.apply(this,arguments);if(n!=null&&k==="tourist"&&spbHas(G,"otop")){const x=Math.round(Math.max(0,G.cash-c0)*.2/100)*100;if(x){G.cash+=x;return `${n} · 通告村织布寄卖，再得 ฿${x.toLocaleString()}`;}}return n;};}
function spbRowHTML(){if(!G||G.casual)return "";const sl=spbSlots(G);if(!sl)return "";const deals=spbState(G).deals||[];
  return `<div class="kv-row sprow"><span>🤝 赞助 ${deals.length}/${sl}${deals.length?` · ${deals.map(d=>SPB[d.k]?SPB[d.k].ic:"").join(" ")}`:""}${deals.some(d=>spgBad(spgCamp(G,d)))?` · <b class="spgw">还有要做的事</b>`:""}</span><button class="btn sm gold" data-act="spopen">${deals.length<sl?"选择赞助商":"查看合约"}</button></div>`;}
{const _lr=loanRowHTML;loanRowHTML=function(){return spbRowHTML()+_lr.apply(this,arguments);};}

/* ---- v1.91.499 (Man: "สปอนส่วนตัวอยู่ที่ชื่อเสียงนักมวย · ไม่ให้ได้เงินเยอะไป · แต่ละเจ้ามีข้อดีข้อเสียต่างกัน") — personal sponsors ----
   one per fighter, offered by her own record (wins); small money or goods instead of money; every deal has its own catch.
   Pays every 4 weeks; break the condition twice and the sponsor walks. They don't take camp slots. */
const fRec=f=>{const r=f.rec||{};return {w:r.w||0,n:(r.w||0)+(r.l||0)+(r.d||0)};};
const PSP={
 coffee:{n:"山上咖啡馆“蒙咖啡”",ic:"☕",wins:2,pay:2500,gain:["每周她的士气 +2"],need:0,cost:["三连败就撤回赞助"],wk:(G,f)=>{f.morale=clamp(f.morale+2,0,100);},ok:(G,f)=>!(f.form||[]).slice(0,3).every(x=>x==="L")||(f.form||[]).length<3},
 food:{n:"北部菜馆“宽芒”",ic:"🍲",wins:1,pay:0,goods:1,gain:["实物支付：每周她的疲劳 −3"],cost:["没有钱"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue-3,0,100);},ok:()=>true},
 oil:{n:"草药泰拳油“湄屏”",ic:"🧴",wins:2,pay:0,goods:1,gain:["实物支付：伤好得更快"],need:1,cost:["没有钱","每4周要出赛一次"],wk:(G,f)=>{if(f.injury>1&&Math.random()<.35)f.injury--;},ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1},
 salon:{n:"美发店“靓彩清迈”",ic:"💇",wins:3,pay:0,gain:["每出赛一次 ฿500，输了也有","每场比赛她的士气 +3"],cost:["每4周当一次模特，她的疲劳 +6"],fight:(G,f,n)=>{G.cash+=500*n;f.morale=clamp(f.morale+3*n,0,100);},pd:(G,f)=>{f.fatigue=clamp(f.fatigue+6,0,100);},ok:()=>true},
 longan:{n:"龙眼园“布瓦潘阿姨”",ic:"🌳",wins:4,pay:2000,gain:["每4周拳馆名望 +0.2"],cost:["每4周帮忙收龙眼，她的疲劳 +5"],pd:(G,f)=>{G.rep+=.2;f.fatigue=clamp(f.fatigue+5,0,100);},ok:()=>true},
 gloves:{n:"拳套店“萨维昂拳击”",ic:"🥊",wins:5,pay:0,goods:1,gain:["实物支付：她的训练效果 +6%"],need:1,cost:["没有钱","每4周要出赛一次，没出赛就收回东西"],ok:(G,f,d)=>fRec(f).n-(d.n0||0)>=1,train:.06},
 moto:{n:"展示厅“维昂平汽车”",ic:"🏍️",wins:8,pay:0,gain:["每赢一场 ฿1,500","KO胜再加 ฿1,500"],cost:["每输一场她的士气 −4"],win:(G,f,n)=>{G.cash+=1500*n;},lose:(G,f,n)=>{f.morale=clamp(f.morale-4*n,0,100);},ok:()=>true},
 condo:{n:"公寓“临屏雅居”",ic:"🏙️",wins:12,pay:6000,gain:["个人赞助中金额最高"],need:0,cost:["每4周至少要赢1场","要出席发布活动，每周她的疲劳 +2"],wk:(G,f)=>{f.fatigue=clamp(f.fatigue+2,0,100);},ok:(G,f,d)=>fRec(f).w-(d.w0||0)>=1}};
const pspOf=(G,f)=>(spbState(G).pd||{})[f.id];
const pspOn=(G,f)=>!!pspOffer(G,f);
/* who comes knocking: real wins open the door (2+), then belts and camp fame move a fighter up the shop list without paying more */
const pspPull=(G,f)=>{const w=fRec(f).w,rep=Math.max(G.rep||0,G.repBest||0);return w+3*Math.min(2,f.belts||0)+(rep>=60?2:rep>=40?1:0);};
/* v1.91.517 (Man: "ตามเรตติ้งนักมวยด้วย ยิ่งเรตมากยิ่งมีให้เลือกเยอะ"): one shop for a newcomer, up to five for a champion · a contract runs 24 weeks */
const PSP_TERM=24;
const pspN=f=>{const r=ratingOf(f);return r>=1550?5:r>=1400?4:r>=1250?3:r>=1100?2:1;};
function pspOffers(G,f,keep){const w=fRec(f).w;if(w<2||((G.season||1)===1&&G.week<8))return [];const pl=pspPull(G,f),n=pspN(f);let pool=Object.keys(PSP).filter(k=>pl>=PSP[k].wins&&k!==keep).sort((a,b)=>PSP[b].wins-PSP[a].wins).slice(0,n+1);
  if(pool.length>n){const rng=mulberry32((G.seed||1)+gameWeek(G)*131+[...f.id].reduce((a,c)=>a+c.charCodeAt(0),0)*7);pool.splice(Math.floor(rng()*pool.length),1);}return keep?[keep,...pool.slice(0,Math.max(0,n-1))]:pool;}
const pspOffer=(G,f)=>pspOffers(G,f)[0]||null;
const pspTrain=(G,f)=>{const d=G&&G.spb&&pspOf(G,f);return d&&PSP[d.k]&&PSP[d.k].train||0;};
function pspWeek(G){const S=spbState(G),P=S.pd||{},now=gameWeek(G);
  for(const id of Object.keys(P)){const d=P[id],D=PSP[d.k],f=G.F[id];if(!D||!f||f.camp!=="player"){delete P[id];continue;}
    if(d.end==null){d.end=now+PSP_TERM;d.cw=fRec(f).w;d.cn=fRec(f).n;}
    if(D.wk)D.wk(G,f,d);const r=fRec(f),nw=r.w-(d.w||0),nn=r.n-(d.n||0),nl=nn-nw;
    if(nn>0&&D.fight)D.fight(G,f,nn);if(nw>0&&D.win){D.win(G,f,nw);if(d.k==="moto"){const ko=(f.form||[]).slice(0,nw).length&&(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length-(d.ko||0);if(ko>0){G.cash+=1500*ko;}d.ko=(G.cal||[]).filter(c=>c.a===id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length;}}
    if(nl>0&&D.lose)D.lose(G,f,nl);d.w=r.w;d.n=r.n;
    if(now-d.abs>=4){d.abs=now;if(D.ok(G,f,d)){if(D.pay){G.cash+=D.pay;G.log.push(`${D.ic} ${D.n} （赞助：${f.name}）支付 ฿${D.pay.toLocaleString()}`);}if(D.pd)D.pd(G,f,d);d.miss=0;}
      else{d.miss=(d.miss||0)+1;G.log.push(`${D.ic} ${D.n} （赞助：${f.name}）不满意：${spNeed(D)}`);if(d.miss>=2){delete P[id];add(G,id,"morale",-5);G.log.push(`${D.ic} ${D.n} 解约：${f.name}`);}
        else if(typeof addMail==="function")addMail(G,{kind:"spb",from:D.n,sg:d.k,title:`注意：赞助商不满意，选手：${f.name} `,who:f.id,body:`本期还没做到：${spNeed(D)} 下期还没做到的话，我们将终止合约：${f.name}`});}
      d.n0=r.n;d.w0=r.w;}
    if(P[id]&&now>=d.end)pspEnd(G,f,d);}}
/* the contract is up: a sponsor happy with her asks to stay, in the same letter as the other shops; one that is not says goodbye. The letter comes the same week */
function pspEnd(G,f,d){const D=PSP[d.k],r=fRec(f),w=r.w-(d.cw||0),n=r.n-(d.cn||0),happy=!d.miss&&w*2>=n;delete spbState(G).pd[f.id];G.log.push(`赞助合约到期：${D.n} · ${f.name}`);pspLetter(G,f,happy?{keep:d.k}:{left:d.k});}
function pspLetter(G,f,o={}){const L=pspOffers(G,f,o.keep).filter(k=>k!==o.left),S=spbState(G);if(!L.length&&!o.left)return null;for(const m of G.mail||[])if(m.kind==="spb"&&m.psp===f.id&&!m.done)m.done=true;
  (S.mL=S.mL||{})[f.id]=gameWeek(G);const old=PSP[o.keep||o.left];if(o.left){add(G,f.id,"morale",-3);}
  return addMail(G,{kind:"spb",psp:L.length?f.id:null,sad:o.left?f.id:null,who:f.id,opts:L,keep:o.keep||null,from:o.keep?old.n:o.left?old.n:L.length>1?"丹师傅":PSP[L[0]].n,
    title:o.keep?`想续约：${f.name}`:o.left?`不续约：${f.name}`:L.length>1?`赞助商 ${L.length} 家感兴趣：${f.name}`:`想赞助：${f.name}`,
    body:o.keep?`满24周了，我们店很高兴能陪在她身边：${f.name}，想再续一次约${L.length>1?` 现在还有别的店对她感兴趣，有 ${L.length-1} 家，请自己选吧`:""}`:o.left?`满24周了，最近的成绩不如预期，我们店就不续约了：${f.name}${L.length?` 不过还有 ${L.length} 家店想要她`:""}`:
      `${(f.belts||0)>0?`看到${f.name}戴上腰带了`:`名字：${f.name}，开始被观众挂在嘴边了`} ${L.length>1?"看清楚各家的条件再选，只能签一家":PSP_WHY[L[0]]||""}`});}
const pspOpenLetter=f=>(G.mail||[]).find(m=>m.kind==="spb"&&m.psp===f.id&&!m.done&&!m.expired);
const pspPay=D=>D.pay?`฿${D.pay.toLocaleString()} 每4周`:D.goods?"用实物代替钱":"按场支付";
const pspTerms=D=>`<ul class="pspt">${D.gain.map(x=>`<li class="g">${x}</li>`).join("")}${D.cost.map((x,i)=>i===D.need?`<li class="n"><b>要做</b> ${x.replace(/^ต้อง/,"")}</li>`:`<li class="c">${x}</li>`).join("")}</ul>`;
function pspLetterHTML(m){const f=G.F[m.who];if(!f)return "";
  const sad=m.sad&&!m.sadSeen?`<button class="btn pspsad" data-act="pspsad" data-v="${m.id}">${faceImg(f,"sm")}<span>找的是：${esc(f.name)}</span></button>`:"";
  if(m.done)return `<p class="meta center">${m.signed?`签约：${esc(PSP[m.signed].n)} `:m.opts&&m.opts.length?"哪家都没有签":""}</p>${sad}`;
  if(!m.psp||pspOf(G,f))return sad;
  return `${sad}<div class="pspl">${m.opts.filter(k=>PSP[k]).map(k=>{const D=PSP[k];return `<div class="pspo"><div class="pspo-h"><b>${esc(D.n)}</b>${m.keep===k?`<span class="pill green">希望续约</span>`:""}</div><em>${pspPay(D)}</em>${pspTerms(D)}<button class="btn gold" data-act="pspsign" data-v="${f.id}" data-k="${k}" data-id="${m.id}">${m.keep===k?"续约":"和这家签约"}</button></div>`;}).join("")}</div>`;}
/* on her own page: the shop's name under her name, the whole contract in a fold on the history tab */
const pspShort=D=>(D.n.match(/"(.+?)"/)||[0,D.n])[1];
function pspChip(f){if(!G||G.casual||!G.spb)return "";const d=pspOf(G,f);return d&&PSP[d.k]?`<span class="pspchip">赞助 ${esc(pspShort(PSP[d.k]))}</span>`:"";}
function pspFold(f){if(!G||G.casual)return "";const d=pspOf(G,f),D=d&&PSP[d.k],m=pspOpenLetter(f),left=D&&d.end!=null?Math.max(0,d.end-gameWeek(G)):null;
  return `<details class="pfold" name="pf"><summary>个人赞助 <small>${D?esc(pspShort(D)):m?`等待回复 ${m.opts.length} 家`:"还没有"}</small></summary>${D?`<div class="pspo in"><div class="pspo-h"><b>${esc(D.n)}</b></div><em>${pspPay(D)}${left!=null?` · 还剩 ${left} 周`:""}</em>${pspTerms(D)}${spgRow(spgOwn(G,f,d))}<button class="btn sm ghost" data-act="pspdrop" data-v="${f.id}">解约</button></div>`
    :m?`<button class="btn gold pspgo" data-act="mopen" data-v="${m.id}">看信里的邀约</button>`:`<p class="meta">赢2场后，店家会来信邀约。积分越高，可选的店越多</p>`}</details>`;}
function pspSectionHTML(){const P=spbState(G).pd||{},R=roster(G).filter(f=>f.camp==="player");if(!R.length)return "";
  return `<h4 class="agh"><span>👤 选手个人赞助</span></h4><div class="pspw">${R.map(f=>{const d=P[f.id],D=d&&PSP[d.k],m=D?null:pspOpenLetter(f);return `<div>${faceImg(f,"sm")}<b>${esc(f.name)}</b><span>${D?`${esc(pspShort(D))} · ${spgBad(spgOwn(G,f,d))?`<b class="spgw">${spgOwn(G,f,d).s}</b>`:`还剩 ${Math.max(0,(d.end==null?PSP_TERM:d.end-gameWeek(G)))} 周`}`:m?`等待回复 ${m.opts.length} 家`:"还没有"}</span>${m?`<button class="btn sm gold" data-act="mopen" data-v="${m.id}">看信</button>`:""}</div>`;}).join("")}</div><p class="meta">新邀约会用信件寄来</p>`;}
Object.assign(ACT,{pspsign:d=>{const f=G.F[d.v];if(!f)return;const S=spbState(G);S.pd=S.pd||{};if(S.pd[f.id])return;const m=(G.mail||[]).find(x=>x.id===d.id),k=d.k;if(!PSP[k]||!m||m.done||m.psp!==f.id||!(m.opts||[]).includes(k))return;m.done=true;m.signed=k;const r=fRec(f);
    S.pd[f.id]={k,end:gameWeek(G)+PSP_TERM,cw:r.w,cn:r.n,abs:gameWeek(G),w:r.w,n:r.n,n0:r.n,w0:r.w,ko:(G.cal||[]).filter(c=>c.a===f.id&&c.res==="W"&&/KO|น็อก/.test(c.type||"")).length};add(G,f.id,"morale",4);save();toast(`${f.name}有个人赞助了`);render();},
  pspdrop:d=>{const S=spbState(G);if(S.pd&&S.pd[d.v]){delete S.pd[d.v];add(G,d.v,"morale",-3);(S.mL=S.mL||{})[d.v]=gameWeek(G);save();toast("已解约");render();}},
  pspno:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;save();UI.modal={type:"mail"};render();},
  pspsad:d=>{const m=(G.mail||[]).find(x=>x.id===d.v),f=m&&G.F[m.sad];if(!f||m.sadSeen)return;m.sadSeen=1;add(G,f.id,"morale",2);add(G,f.id,"trust",1);save();UI.modal=null;
    playScene(PSP_SAD[f.id]||[{n:"nar",t:`${f.name}把信折好收进拳套袋，在拳台边静静坐了一会儿，然后起身继续缠手`}],()=>{UI.modal={type:"letter",id:m.id,box:1};render();},{bg:"camp",look:"casual"});}});
/* personal deals ride along with the board: the board opens from Lv.3, but a fighter's own sponsor can come earlier — so the board opens once anyone has an offer */
{const _s=spbHTML;spbHTML=function(){const camp=spbSlots(G)?_s.apply(this,arguments):`<h2>赞助公告板</h2><p class="meta">拳馆到Lv.3后解锁拳馆赞助</p>`;return camp+pspSectionHTML();};}
{const _o=ACT.spopen;ACT.spopen=function(){if(spbSlots(G))return _o.apply(this,arguments);if(roster(G).some(f=>pspOpenLetter(f)||pspOf(G,f))){UI.modal={type:"sponsor"};render();}};}
{const _r=spbRowHTML;spbRowHTML=function(){const x=_r.apply(this,arguments);if(x)return x;if(!G||G.casual)return "";const n=Object.keys(spbState(G).pd||{}).length,can=roster(G).some(f=>pspOpenLetter(f));if(!can&&!n)return "";
  return `<div class="kv-row sprow"><span>🤝 选手个人赞助 ${n} 人</span><button class="btn sm gold" data-act="spopen">查看名单</button></div>`;};}

/* ---- letters: so the board isn't hidden in the finance page ---- */
/* frequency (Man: "ถ้ามาเยอะเกินคนเล่นจะมึน"): at most one sponsor letter every 4 weeks, warnings aside · a new season sends ONE letter that covers camp and personal offers
   · personal offers wait for week 8 of the first year and two wins, so a new player meets them only after the basics */
function spbMailWeek(G){if(!G||G.casual||typeof addMail!=="function")return;const S=spbState(G),sl=spbSlots(G),now=gameWeek(G),since=S.mAbs==null?99:now-S.mAbs;
  const send=(title,body)=>{addMail(G,{kind:"spb",from:"丹师傅",title,body});S.mAbs=now;};
  if(since>=4&&sl>(S.mSlots||0)){const first=!S.mSlots;S.mSlots=sl;S.mSeason=G.season||1;
    send(first?"开始有赞助商联系了":`拳馆变大了，可接赞助 ${sl} 家`,first?"我们拳馆也有名到店家和品牌都想贴标志了，每家的交换条件都不一样，去公告板选吧":`拳馆变大了，可同时接拳馆赞助 ${sl} 家`);return;}
  if(since>=4&&sl&&S.mSeason!==(G.season||1)&&G.week>=2){S.mSeason=G.season||1;send("新赛季的赞助邀约","新赛季到了，新的赞助商来邀约。之前的拳馆合约已在上赛季结束");return;}
  /* one fighter at a time, at least two weeks apart; a fighter who said no (or lost one) hears from the shops again after 12 weeks. Renewals do not wait here, they come with pspEnd */
  if(since<2)return;const f=roster(G).filter(f=>f.camp==="player"&&!pspOf(G,f)&&!pspOpenLetter(f)&&!((S.mL||{})[f.id]!=null&&now-S.mL[f.id]<12)&&pspOffers(G,f).length).sort((a,b)=>ratingOf(b)-ratingOf(a))[0];
  if(f&&pspLetter(G,f))S.mAbs=now;}

{const _wt=weekTrain;weekTrain=function(G){const r=_wt.apply(this,arguments);try{if(G.spb||spbSlots(G)||roster(G).some(f=>fRec(f).w>=0))spbState(G);pspWeek(G);spbMailWeek(G);}catch(e){console.error(e);}return r;};}
{const _lh=letterHTML;letterHTML=function(m){let h=_lh.apply(this,arguments);if(!m||m.kind!=="spb")return h;const b=`<p>${esc(m.body)}</p>`;
  if(m.who){if(m.psp&&!m.done&&!pspOf(G,G.F[m.who]||{}))h=h.replace('<div class="mfoot lact">',`<div class="mfoot lact"><button class="btn" data-act="pspno" data-v="${m.id}">谁都不签</button>`);return h.replace(b,()=>b+pspLetterHTML(m));}
  return h.replace(b,()=>b+`<button class="btn primary" data-act="spopen">查看赞助公告板 ▸</button>`);};}

/* ---- v1.91.499 flow pass (Man: "เช็คโฟลว และเนื้อเรื่องให้สนุก เข้าใจง่าย") ----
   1 the board names its two kinds plainly · 2 Kru Daeng explains it once, in three lines · 3 every personal offer letter says why that shop wants her
   4 signing gets her own reaction, in her voice · 5 a sponsor that walks away leaves a letter, not just a report line */
const PSP_WHY={coffee:"希望她早上跑过市场时拿着我们的杯子",food:"想请这一带练得最勤的选手吃饭",oil:"希望她每场上台前都用我们的泰拳油",
  salon:"想请她当我们店海报的门面，每场免费做头发",longan:"阿姨每场都听电台替那孩子加油，想请她当村里的龙眼大使",gloves:"想让她比谁都先试我们的新款拳套",
  moto:"想请她当新车的代言人，赢得越多卖得越好",condo:"想请知名选手当屏河边建案的门面"};
const PSP_REACT={
  kati:[{n:"kati",f:"happy",l:"casual",t:"我……有自己的赞助商了吗！"},
        {n:"kati",f:"flustered",l:"casual",t:"得赶紧去跟整个市场炫耀！……不对，先练到配得上这份出场费，再去炫耀"}],
  mali:[{n:"mali",f:"happy",l:"casual",t:"合约上写着大大的茉莉的名字……～这下得用全清迈最好看的笑容上镜头了"},
        {n:"mali",f:"flustered",l:"casual",t:"……这样就能多帮妈妈和弟妹一点。谢谢你，经理"}],
  rin:[{n:"rin",f:"happy",l:"casual",t:"我看了三遍，没有小字附注"},
       {n:"rin",f:"flustered",l:"casual",t:"……今天请让我在统计之外笑一次，不用记录"}],
  ploy:[{n:"ploy",f:"happy",l:"casual",t:"标志只要没有比拳馆名字大，就可以"},
        {n:"ploy",f:"flustered",l:"casual",t:"……拍宣传要笑吗？好，今晚我对着镜子练"}],
  fah:[{n:"fah",f:"pout",l:"casual",t:"哼！珐才没有心跳加速呢！"},
       {n:"fah",f:"flustered",l:"casual",t:"……你，帮珐跟合约拍张合照，要传给奶奶。不准告诉别人！"}]};
/* a contract that ended badly: a short, quiet scene the player can choose to walk into */
const PSP_SAD={
  kati:[{n:"nar",t:"卡蒂一个人坐在拳台边，一针一针地拆掉短裤上的店标"},{n:"kati",f:"sad",l:"casual",t:"线好紧哦……缝的时候太开心，拉得太用力了"},{n:"kati",f:"happy",l:"casual",t:"没关系！这里空出来了，我要赢，让人自己来想贴！"}],
  mali:[{n:"nar",t:"茉莉把店家的海报轻轻卷起来，收进箱子里"},{n:"mali",f:"sad",l:"casual",t:"舍不得丢嘛，这张照片里的茉莉笑得最好看……"},{n:"mali",f:"flustered",l:"casual",t:"让我安静一下下，经理可以待在旁边哦"}],
  rin:[{n:"nar",t:"桌上放着一封信，每一行都画了底线"},{n:"rin",f:"sad",l:"casual",t:"我确认过了，对方的理由全都正确"},{n:"rin",f:"sad",l:"casual",t:"……可是全都正确，不代表不会痛"}],
  ploy:[{n:"nar",t:"珀洛伊把印着店标的衬衫挂进柜子，慢慢关上门"},{n:"ploy",f:"sad",l:"casual",t:"不怪对方，没守住约定的是我"},{n:"ploy",f:"sad",l:"casual",t:"……谢谢你来。什么都不用说"}],
  fah:[{n:"fah",f:"pout",l:"casual",t:"哼！那种赞助商，谁稀罕啊！"},{n:"nar",t:"珐踢了沙袋三下，然后把额头抵在上面，一动不动"},{n:"fah",f:"sad",l:"fight",t:"……喂，先别告诉奶奶。珐会先找到新的"}]};
{const _s=ACT.pspsign;ACT.pspsign=function(d){const f=G&&G.F[d.v],had=!!(f&&pspOf(G,f));const r=_s.apply(this,arguments);if(!f||had||!pspOf(G,f))return r;
  const D=PSP[pspOf(G,f).k],R=PSP_REACT[f.id]||[{n:"nar",t:`${f.name}笑得灿烂，把合约抓得比拳套还紧`}];UI.modal=null;
  playScene([{n:"nar",t:`${D.n} 来签约，对象：${f.name}来信：致拳馆`},...R],()=>{UI.modal=null;render();},{bg:"camp",look:"casual"});return r;};}
{const _o=ACT.spopen;ACT.spopen=function(){const S=G&&spbState(G);if(S&&!S.intro){S.intro=1;save();UI.modal=null;
    playScene([{n:"coach",t:G=>`${ME(G)}，过来一下。赞助商有两种，可别搞混了`},
      {n:"coach",t:"第一种 🏠 是整间拳馆的，标志贴在拳馆招牌和队服上。拳馆越有名，来的牌子越大"},
      {n:"coach",t:"第二种是👤选手个人的。店家看的是实力，常赢、拿腰带，人家就会来信"},
      {n:"coach",t:"钱多，条件也多。签约前一定要看清楚橙色那一条……我有一次没看就签了，别再问了"}],()=>{_o.apply(this,[]);},{bg:"camp",look:"casual"});return;}
  return _o.apply(this,arguments);};}
{const _pw=pspWeek;pspWeek=function(G){const before=Object.assign({},(spbState(G).pd)||{});const r=_pw.apply(this,arguments);const after=spbState(G).pd||{};
  for(const id of Object.keys(before))if(!after[id]&&G.F[id]&&PSP[before[id].k]&&(before[id].miss||0)>=2&&typeof addMail==="function"){const D=PSP[before[id].k];spbState(G).mL=Object.assign(spbState(G).mL||{},{[id]:gameWeek(G)});addMail(G,{kind:"spb",who:id,sad:id,from:D.n,title:`解约：${G.F[id].name} `,body:`连续两期没有做到：${spNeed(D)} 合约到此为止。等成绩好了再谈`});}return r;};}
{const _bw=spbWeek;spbWeek=function(G){const before=((G.spb&&G.spb.deals)||[]).slice();const r=_bw.apply(this,arguments);const after=(G.spb&&G.spb.deals)||[];
  for(const d of before)if(!after.includes(d)&&SPB[d.k]&&d.miss>=2&&typeof addMail==="function")addMail(G,{kind:"spb",from:SPB[d.k].n,title:"拳馆赞助商撤出",body:`连续两期没有做到：${spNeed(SPB[d.k])} 本赛季的合约到此为止。拳馆赞助位空出来了，可以另选一家`});return r;};}

/* v1.91.499 cognitive-load pass (Man: "ถ้ามาเยอะเกินคนเล่นจะมึน")
   · a big-fight week stays about the fight: errands, quizzes and escaped animals wait one week (their deadlines move with them)
   · Kru Daeng teaches at most one new feature a week */
const BIG_TIERS={semi:1,final:1,tigerfin:1,region:1,beast:1};
function bigWeek(G){if(!G)return false;if(G.dm&&!G.dm.done&&G.dm.wk===G.week)return true;
  return (G.bookings||[]).some(b=>b.week===G.week&&BIG_TIERS[b.tier]);}
const holdable=m=>m&&(m.kind==="quiz"||m.kind==="job"||(m.kind==="quest"&&m.repeat));
{const _am=addMail;addMail=function(G,m){if(G&&!G.casual&&holdable(m)&&!m.held&&bigWeek(G)){G.mailHold=G.mailHold||[];m.held=1;m.dExp=m.exp!=null?m.exp-G.week:null;G.mailHold.push(m);return m;}
  return _am.apply(this,arguments);};}
{const _mw=mailWeekly;mailWeekly=function(G){if(G&&G.mailHold&&G.mailHold.length&&!bigWeek(G)){const H=G.mailHold;G.mailHold=[];
    for(const m of H){if(m.dExp!=null)m.exp=G.week+m.dExp;delete m.dExp;addMail(G,m);}}return _mw.apply(this,arguments);};}
/* unlock.js loads after this file, so the lessons are wrapped once the whole script has run */
(typeof queueMicrotask==="function"?queueMicrotask:setTimeout)(()=>{for(const e of EVENTS)if(/^feat_/.test(e.id)&&!e.oneAWeek){const w=e.when;e.oneAWeek=1;
  e.when=G=>!!(G&&(G.featTw==null||G.featTw!==gameWeek(G))&&w(G));e.steps=[{fx:G=>{G.featTw=gameWeek(G);}},...e.steps];}});

/* v1.91.502 (Man): the Christmas event no longer needs the Discord code — every story save gets Kru Nuch's letter once, at a week's end
   (quietly in the mailbox, never on the camp view). Discord players already had it first; the code still works the same. */
{const _mw2=mailWeekly;mailWeekly=function(G){const r=_mw2.apply(this,arguments);
  try{if(G&&!G.casual&&typeof xmasOn==="function"&&xmasOn()&&!xmasOf(G)&&!(G.flags&&G.flags.xnuch)&&evOpen(G)){
    G.flags=G.flags||{};G.flags.xnuch=1;window.__xsrc="letter";xmasRedeem();}}catch(e){}return r;};}
