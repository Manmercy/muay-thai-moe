// ================= MUAY THAI MOE — game guide (สารานุกรมเกม) =================
/* v1.91.201 (Man): players asked which style beats which, then Man asked for a whole in-game guide.
   Opened from Settings (pixel book) and from little "?" links next to what a chapter explains.
   A chapter is {id, t (title), ic (emoji), on (optional: shown only when true), h (returns HTML)}. */
const BOOK_PX=pxIcon([".kkkkk....kkkkk.","kwwwwwkkkkwwwwwk","kwlllwwkkwwlllwk","kwwwwwwkkwwwwwwk","kwllllwkkwllllwk","kwwwwwwkkwwwwwwk","kwlllwwkkwwlllwk","kwwwwwwkkwwwwwwk","kkkkkkkrrkkkkkkk",".bbbbbbrrbbbbbb.","........r......."],{k:"#1b1530",w:"#fff4d6",l:"#8f86b0",b:"#e8b84a",r:"#c8283c"}).replace('class="pxi"','class="pxi bookpx"');
const STY_ORDER=["power","footwork","pressure","inside","counter"];
const STY_WHY={
  power:{w:{footwork:"再怎么后退，也躲不过结结实实的一下",pressure:"自己往前撞上重拳"},l:{inside:"被贴住，拳头挥不开",counter:"大动作挥拳的空当被反击"}},
  footwork:{w:{pressure:"怎么追都追不上，白费体力",inside:"保持距离，不让对手贴上来"},l:{power:"绕得再多，挨一下重的就完了",counter:"进进出出，刚好落在反击的时机里"}},
  pressure:{w:{inside:"还没进箍颈就被推开打乱",counter:"一直施压，不给等反击的空当"},l:{power:"一冲进去，重拳就在等着",footwork:"追跑得快的对手，追到没力"}},
  inside:{w:{counter:"贴上去，抹掉反击的距离",power:"钻进怀里，不让她大动作挥拳"},l:{pressure:"还没抱住就被推回去",footwork:"缩不短距离，贴不上去"}},
  counter:{w:{power:"等她大动作，抓住空当反击",footwork:"看穿进出的节奏，刚好反击"},l:{pressure:"一直被施压，没空当可等",inside:"被贴住，没有反击的距离"}}};
const styChip=(a,b)=>{const e=styleEdge(a,b);return e>0?"<i class=\"stye up\">克制</i>":e<0?"<i class=\"stye dn\">被克</i>":"<i class=\"stye eq\">平手</i>";};
function styTableHTML(){const H=STY_ORDER.map(k=>`<th>${FSTYLE[k]}</th>`).join("");
  return `<div class="stytbl-w"><table class="stytbl"><tr><th>我方 ↓ · 对手 →</th>${H}</tr>${STY_ORDER.map(a=>`<tr><th>${FSTYLE[a]}</th>${STY_ORDER.map(b=>{const e=a===b?0:styleEdge(a,b);return `<td class="${a===b?"same":e>0?"w":"l"}">${a===b?"–":e>0?"胜":"负"}</td>`;}).join("")}</tr>`).join("")}</table></div>`;}
function styHeroLinesA(){return CANON_IDS.filter(id=>HOME_STYLE[id]&&G&&G.F[id]).map(id=>`<b>${esc(G.F[id].name)}</b><small>${styleLines(G.F[id]).map(x=>`${esc(x.name)} → ${FSTYLE[x.st]}${x.own?"（本色）":""}`).join(" · ")}${OWN_FX[id]?`<br>${OWN_FX[id].n}: ${OWN_FX[id].d}`:""}</small>`);}
const gp=t=>`<p>${t}</p>`,gh=t=>`<h3>${t}</h3>`,gl=a=>`<ul class="glist">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`,gtip=t=>`<p class="gtip">💡 ${t}</p>`,
  glink=(id,t)=>`<button class="btn sm glink" data-act="guide" data-v="${id}">${t} ›</button>`;
/* v1.91.611 (Man, 30 Dec: "update the guide, with pictures, and share the parts out so it is nice to use"): every chapter has a cover from the game itself, the index is a wall of covers in five groups,
   the lists that name things show the thing, and three chapters are new: the four regions, the side arenas, friends and codes */
const gpi=k=>typeof PIC==="function"?PIC(k):"",gim=f=>`<img src="${ASSET}${f}.webp" alt="" loading="lazy">`,
  grow=a=>`<ul class="guls">${a.map(([p,t,d])=>`<li><i>${p}</i><span><b>${t}</b>${d?`<small>${d}</small>`:""}</span></li>`).join("")}</ul>`,
  /* the same list as before, "<b>name</b> · what it does", with a picture in front of each */
  gpl=(P,L)=>{const R=[],Z=[];L.forEach((x,i)=>{const m=/^<b>([\s\S]*?)<\/b>\s*[·:：]?\s*([\s\S]*)$/.exec(x);if(m&&P[i])R.push([P[i],m[1],m[2]]);else Z.push(x);});return grow(R)+(Z.length?gl(Z):"");},
  /* one frame of a sheet: file, columns, rows, column, row */
  gfr=(f,c,r,x,y,cl)=>`<i class="gspr ${cl||""}" style="background-image:url(${ASSET}${f}.webp);background-size:${c*100}% ${r*100}%;background-position:${x/(c-1)*100}% ${y/(r-1)*100}%"></i>`;
const GUIDE=[
 {id:"week",ic:"⌛",t:"拳馆的一周",h:()=>
  gp("游戏一周一周推进，一年有<b>52周</b>。每周要做的只有这些")+
  gpl([icon("train",1),icon("fights",1),gpi("p_drum"),icon("people",1),icon("home",1)],["<b>1. 训练</b> · 给每位选手设定训练菜单","<b>2. 比赛</b> · 接受比赛报价、研究对手录像、制定比赛计划","<b>3. 拳馆活动</b> · 每周只能选一项，有的赚钱，有的对选手有益","<b>4. 角色</b> · 约选手出去玩、聊天、送礼物","<b>5. 结束本周</b> · 进行训练和比赛，查看结果和收支"])+
  gh("今年的目标")+
  gl(["第1〜20周 <b>区大赛</b> · 量级前4名晋级","第21〜40周 <b>县大赛</b> · 量级前4名晋级","第44周 <b>府大赛半决赛</b> · 第49周 <b>府冠军赛</b>"])+
  gh("小心钱")+
  gp("负数只能撑一小段时间。超过 −฿10,000 连续4周，或超过 −฿40,000，拳馆就会关门，游戏结束")+
  gtip("“结束本周”按钮上会显示还没做的事。拿不定主意时，设好训练、接一场比赛，直接结束本周就行")},
 {id:"train",ic:"💪",t:"训练和录像",h:()=>
  gp("每位选手可以选自己的训练菜单，不同菜单提升的能力不同")+
  grow(Object.entries(PRESETS).map(([k,P])=>[gpi(k),P.name,P.desc]))+
  gh("强度")+
  gl(["<b>轻量</b> · 效果少，疲劳也少","<b>普通</b> · 适中","<b>高强度</b> · 效果约多40%，疲劳也约多50%"])+
  gh("疲劳和受伤")+
  gl(["越累，训练效果越差","疲劳超过<b>70</b>就有受伤风险，需要休养2〜3周","休息到疲劳消退后，选手会自己回到原来的菜单","恢复室、厨房和草药桑拿能减少疲劳"])+
  gh("能力")+
  gp("能力上限是<b>20</b>，越接近上限越难提升。适合自己类型的菜单能练得更远")+
  gh("录像和克制训练")+
  gl(["<b>研究录像</b> · 花一点钱，就能知道对手的弱点、有利的计划和风格，情报有效8周","<b>克制训练</b> · 看过录像后，师傅会教克制对手主要武器的菜单。在比赛前一周练，比赛当天那种武器就难打中","<b>备战</b> · 比赛那周轻量练习，状态上升，还能保住克制加成"])+
  gh("对练搭档")+
  gl(["有2名以上选手时，每周可以安排1组对练（自动配对或固定搭档）","对练效果很大，越合拍（Lv.1〜3）效果越好，但疲劳会稍微增加","受伤或不在拳馆的选手不能对练","同类型、合拍度达到 Lv.3 的搭档，两人都会学到<b>合体技</b>"])+
  gtip("比赛前一周做克制训练，比赛那周备战，两种加成都能拿到")},
 {id:"fight",ic:"⚔",t:"在拳台上",h:()=>
  gh("比赛前")+
  gl([`<b>比赛计划</b> · ${Object.values(PLANS).map(P=>`${P.name} (${P.desc})`).join(" · ")}`,"<b>目标</b> · 头部威力大但难打中 · 躯干消耗对手体力 · 低扫腿让对手变慢","研究录像后，师傅推荐的计划会标上★，拿不定主意就选它"])+
  gh("回合中")+
  gl(["<b>技能</b>每回合可以用1个，用过的招式要休息1回合","技能会消耗<b>金色量条</b>的体力，越高级的招式用得越多，不够就按不了","受到重创或分数落后时，可能进入<b>爆气模式</b>，一段时间内反击更强、更容易暴击。每场1次"])+
  gh("回合间")+
  gl([`<b>角落指令</b> · ${Object.values(CORNER).map(C=>C.name).join(" · ")}`,"<b>角落按摩</b>（小游戏）· 全对体力 +20，3个对2个 +10"])+
  gh("各种武器的特色")+
  gpl([gfr("ploy_special",4,2,0,1),gfr("mali_special",4,2,1,1),gfr("rin_special",4,2,3,0),gfr("kati_special",4,2,2,1),gfr("fah_special",4,2,1,1)],["<b>拳</b> · 连打。连续命中，命中率和得分会上升（显示<i>连击 xN</i>）。打空又被反击，连击就断了","<b>腿</b> · 得分高，还能消耗对手体力。高踢能KO，但可能被胫骨挡下","<b>膝</b> · 箍颈时最强，大量消耗对手体力。躯干被暴击会让对手<i>喘不过气</i>","<b>肘</b> · 暴击最多也最重，划开伤口可能被医生终止比赛，但距离短","<b>反击</b> · 对手打空时还击。反击能力越高越容易暴击（显示<i>Critical!</i>）。会用最拿手的武器还击，暴击反击能把对手打倒"])+
  gh("胜负怎么分")+
  gp("KO或TKO（多次击倒，或医生终止）。打满最后回合就看点数")+
  gp("比赛计划和拳风是两回事")+glink("style","了解拳风")},
 {id:"style",ic:"🥊",t:"拳风 · 相克",h:()=>
  gp("每位选手都有5种<b>拳风</b>中的1种，各自<b>克制2种，被2种克制</b>")+
  styTableHTML()+
  gp(`<b>记法</b> · ${STY_ORDER.map(k=>FSTYLE[k]).join(" → ")} → ${FSTYLE.power}`)+gp("各自克制右边的2种")+
  gh("克制有什么好处？")+
  gp("克制的一方命中和闪避略升，而且依照组合<b>在拳台上真的会发生事情</b>。比赛中会出现<i>被克！</i>，告诉你发生了什么")+
  gl(["<b>等反击</b>克制重拳/步法 · 对手每次打空，都更容易被反击","<b>压迫</b>克制等反击 · 压到围绳上，几乎不让对方还手，打得比平常重","<b>内围</b>克制等反击/重拳 · 容易进入箍颈，缠抱中难还手，也挥不开大动作","<b>步法</b>克制内围/压迫 · 用蹬腿保持距离，对手难抱住。在缠抱外肘膝够不着，追的一方会耗光体力","<b>重拳</b>克制压迫/步法 · 越往前冲的对手挨得越重，还可能一拳KO"])+
  gp("实力差不多时，克制的一方10场能赢6〜8场")+
  gh("想知道对手的拳风")+
  gp("先<b>研究</b>对手的录像，比赛资料上就会出现 <i class=\"stye up\">克制</i> <i class=\"stye dn\">被克</i> <i class=\"stye eq\">平手</i> 的标签。如果被克，还会告诉你拳馆里谁能克制她")+
  gh("拳风能改吗？")+
  gp("可以。每位主力选手都能培养成<b>全部五种风格</b>。在技能页用<b>风格</b>按钮选择，再给那条线加够点数")+
  gp("每个人都有一种<b>本色</b>风格。用它打时潜能更强，还会在比赛里打出只属于她的一面")+
  gl([...styHeroLinesA(),"其他选手的拳风由最拿手的武器决定"])+
  `<details class="gmore"><summary>${"看看为什么被克"}</summary><div class="stywhy">${STY_ORDER.map(k=>{const W=STY_WHY[k];return `<div class="px"><b>${FSTYLE[k]}</b>${Object.keys(W.w).map(o=>`<small class="w">${"能克制的对手"} ${FSTYLE[o]} · ${W.w[o]}</small>`).join("")}${Object.keys(W.l).map(o=>`<small class="l">${"被克制的对手"} ${FSTYLE[o]} · ${W.l[o]}</small>`).join("")}</div>`;}).join("")}</div></details>`+
  gh("别搞混")+
  gl(["名字下面的<b>流派</b>（拳型、腿型等）· 只表示拿手武器","<b>克制训练</b> · 针对对手的主要武器，可以和拳风一起用","<b>比赛计划</b> · 比赛前选择，不会改变拳风"])},
 {id:"skill",ic:"📜",t:"技能和流派",h:()=>
  gl(["升级会获得<b>技能点</b>（主力选手每级3点）","每位主力选手都有来自自己古泰拳流派的<b>3系</b>技能树","有些招式要先升前一招，或能力达到标准才能学"])+
  gh("主动技能和被动技能")+
  gl(["<b>主动技能</b> · 带<b>3个</b>上拳台，在回合中使用","<b>被动技能</b> · 不用按，一直有效"])+
  gh("潜能")+
  gl(["主力选手有2种潜能，可以在技能页面切换","可升到 Lv.1〜10，每级5点 · Lv.3达到原本的强度，再往上还会更强一些"])+
  gl(["加入拳馆的地区冠军也各有2种潜能，每种都有优缺点"])+
  gh("其他")+
  gl(["<b>艾丽西亚</b>每4〜6周有一场乐队演出，会提前2周通知。那一周不能替她接比赛，训练也会减少，但拳馆能分到收入","加点最多的系统决定<b>拳风</b>","<b>技能重置</b> · 第一次免费，之后 ฿10,000 / ฿20,000 / ฿30,000","<b>专属决胜技</b> · 亲密度♥Lv.7解锁"])+glink("style","了解拳风")},
 {id:"career",ic:"🏆",t:"选手之路",h:()=>
  gh("排名表")+
  gl(["选手分为<b>A级和B级</b>，各有自己的排名表","赢了得3分（赢过实力差很多的对手得2分）· 赢过更强的对手再加 +1 · 平手1分","庙会比赛、特别赛、排名外的比赛能赚钱和经验值，但不算积分"])+
  gh("选手段位")+
  gp(`${TIERS.map(t=>`${t.ic} ${t.n}`).join(" → ")}`)+gp("随比赛结果升降，赢过更强的对手升得更快")+
  gh("连胜称号")+
  gp("<b>5连胜</b>会获得专属称号，稍微变强，输了或平手就会消失")+
  gtip("偶尔也接一场对手更强的比赛吧，积分、名望和经验值都更多")},
 {id:"camp",ic:"🏠",t:"拳馆和钱",h:()=>
  gh("收入")+
  gl(["学员的学费。拳馆名望越高，学员越多","比赛的出场费和胜利奖金","部分拳馆活动和赞助"])+
  gh("支出")+
  gl(["每周的选手和教练薪水","拳馆维护费，设备越多越高","研究录像的费用、宠物的饲料钱"])+
  gh("名望")+
  gp("赢比赛、打大赛、做宣传都会上升。名望高，学员更多，也会有更好的比赛报价")+
  gl(["<b>拳馆等级</b> · 0 分区小拳馆 · 20 在县里有名 · 40 在府里有名 · 60 府级优秀拳馆 · 80 闻名整个北部 · 110 闻名四地区 · 140 全国顶尖","从60级开始，要剧情推进到那里，名望才会继续上升","每个阶段都有实际好处，例如出场费提高、有专属赞助等 · 按上方的名望数字就能看到","一直赢不了，名望会慢慢下降。不过到60以上后，就不会掉到已达到的阶段以下"])+
  gh("猜爷爷的债")+
  gl(["每4周自动扣 ฿5,000，<b>没有利息</b>。一直还下去，大约第2年就能还清","也可以一次还清（在拳馆管理页面），会有名望 +2 和特别剧情，但不会省钱","第1年手头很紧，先把钱花在训练和设备上，宽裕了再还"])+
  gh("拳馆设备")+
  gpl([gim("camp/fu_gym_1"),gim("camp/fu_recovery_1"),gim("camp/fu_classroom_1"),gim("camp/fu_video_1")],["<b>训练器材</b> · 训练效果提高","<b>恢复室、厨房</b> · 疲劳消得快，受伤减少","<b>教学场、宣传招牌</b> · 学员增加","<b>录像室</b> · 研究录像半价","有些设施要到指定的周数或名望才能建造"])+
  gh("拳馆里的小事")+
  gl(["有些周会出现事件卡（漏雨、邻居送水果等），有的要二选一","新游戏的头几周，拳馆设施会一样一样开放，每次丹师傅都会来说明，刚开放的按钮上有<i>NEW</i>标签"])+
  gtip("先盖能增加学员的设施，每周都有钱进来，帮助训练的设施之后再盖")},
 {id:"heart",ic:"💖",t:"人际关系",h:()=>
  gl(["<b>亲密度♥</b> · 约出去玩、聊天、送礼物、强化她的卡片都会上升","亲密度上升会解锁特别剧情。♥Lv.7解锁<b>专属决胜技</b>，也更容易进入爆气模式","<b>信任</b> · 越高，角落指令越有效。到60以后，输了士气也不太会掉","做功德、拜师舞、不硬逼训练、拳馆不欠债，都会让信任上升","<b>士气</b> · 越高出拳越准，赢了上升，输了下降"])+
  gtip("够亲近之后，有些故事会自己开始，多跟大家相处吧")+glink("friend","了解友情")+glink("love","了解恋爱")},
 /* v1.91.475 (Man): the friendship route is a route of its own, decided by the player's answers — not a switch */
 {id:"friend",ic:"🤝",t:"友情 · 挚友",h:()=>
  gp("和每个人的关系不一定都以恋爱收场，会变成什么样子，全看你的回答")+
  gh("回答决定关系")+
  gl(["重要的场面要选择回答。有的回答让她心动，有的是温暖的朋友式回答","她会记住你所有的回答，哪种回答多，关系就会慢慢往那个方向走","每个人可以分开选，跟这个当恋人，跟那个当挚友也行"])+
  gh("分岔路（亲密度75＋信任40）")+
  gl(["往友情方向走，她会来跟你立下<b>同行的约定</b>，而不是告白","往恋爱方向走，她会来告白，那时也可以回答<b>你是我重要的挚友</b>","在约定的场面，也可以告诉她你的感情不只是朋友"])+
  gh("成为挚友之后")+
  gl(["挚友有专属的亲密度阶段，从<b>知心朋友</b>到<b>拳台搭档</b>","约定时信任 +5、士气 +10。爱心和决胜技照样能解锁","<b>角落搭档</b> · 挚友上场时，回合间恢复 +3，输了经验值也 +25%（恋爱路线有不同的好处）","<b>诗里猜大家庭</b> · 拳馆有3位挚友时，全馆因输掉而下降的士气减少15%","她不会再来告白。改变心意时，可以从角色页面主动去说出自己的感情"])+
  gtip("没有错的路，照你的感觉回答就好")+glink("love","了解恋爱")},
 {id:"love",ic:"💌",t:"恋爱 · 专一、脚踏多船、后宫",h:()=>
  gp("这里只写规则和结果，每条路的故事请自己去发现")+
  gh("交往之前")+
  gl(["够亲近、信任也够时，她会来告白","可以接受并交往，可以婉拒继续当好朋友，也可以立下挚友的约定"])+
  gh("三条可以选的路")+
  gl(["<b>专一</b> · 只跟一个人交往，她的故事最深，她上场时士气会上升","<b>脚踏多船</b> · 同时跟几个人交往。新的人会更难追，她们之间会起纷争，也没有专一的士气加成","<b>后宫</b> · 要先让所有人互相接受，才能以团队的方式在一起，很花时间。有整个团队的故事，但会失去一部分两人独处的故事"])+
  gh("分手")+
  gp("可以在聊天里提分手。她会受伤，离开拳馆一阵子，那段时间不能训练。之后如果关系还好，也许能再交往")+
  gtip("专一是深，后宫是广。不整合成团队就一直脚踏多船，两边都得不到")},
 {id:"merit",ic:"🪷",t:"拳馆功德和芭蕉娘娘",on:()=>typeof G!=="undefined"&&!!(G&&G.gh&&G.gh.on),h:()=>
  gl(["<b>拳馆功德</b> 0〜100 · 在拳馆活动列表上方查看","低于50每周减1 · 50以上不会减少","低于25，芭蕉娘娘会常常出现，也会更可怕"])+
  gh("做功德（拳馆活动）")+
  gl(["<b>早晨布施</b> ฿300 · 每周 +6","<b>拜师仪式</b> +10（需要守护神龛）","<b>请僧人到拳馆用斋</b> ฿8,000 · +16 · <b>林间布施</b> ฿4,000 · +12（间隔6周）","<b>功德衣节</b> 出夏节后 +30 · <b>少年剃度</b> 4月 +24（每年1次）"])+
  gh("梦里的鬼")+
  gl(["一名选手在梦里跟鬼打，输了会发烧一周","花 ฿6,000 请<b>驱鬼师</b>，仪式有效的话，鬼会安静一阵子（不保证）"])+
  gh("芭蕉娘娘的神龛")+
  gl(["第2年出夏节后，拳馆功德到50时，住持会来给建议","丹师傅找神龛的位置 → 从帕府订柚木 ฿15,000 → 芭蕉娘娘在梦里出题（答对2题）→ 盖神龛 ฿60,000","盖好后鬼就不再出现，选手的疲劳每周消得更快 · 彩票提示 · <b>供品</b> ฿300 功德 +4","拳馆功德连续3周低于25，芭蕉娘娘会闹别扭，又跑出来"])+
  gtip("有空的周每次都去布施，功德就会慢慢上升")},
 {id:"card",ic:"🃏",t:"防守",h:()=>
  gl(["卡片可以从故事、亲密度和<b>抽卡</b>获得","卡片等级 N · R · SR · SSR（SSR最稀有）","读完卡片故事会解锁卡面 · SSR有隐藏卡面"])+
  gh("抽卡")+
  gl(["1次 <b>30 ✦</b>（星屑）","SSR 3% · SR 22% · R 25%","抽30次都没有SSR，就必得新的SSR"])+
  gh("重复卡")+
  gl(["<b>强化卡片</b> · 最高Lv.3，故事增加，和卡片主人的亲密度稍微上升","<b>分解成星屑</b> · N 5 ✦ · R 10 ✦ · SR 25 ✦ · SSR 60 ✦"])+
  gtip("部分拳馆活动也能拿到星屑，存起来就能一直抽")},
 {id:"scard",ic:"🎴",t:"助战卡",on:()=>typeof scOn==="function"&&scOn(),h:()=>
  gl(["每位选手最多可以装备5张卡，在选手页面的<b>卡片</b>分页","格子靠选手等级和钱解锁 · 装备要手续费，卸下免费","装备本人的卡，效果 ×1.5"])+
  gh("效果")+
  gl(["<b>训练支援</b> · 卡片主题的能力成长更快，几张都能叠加（最多 +20%）","<b>比赛中的效果</b> · 暴击、闪避、反击、斗志、恢复、回合间指令 · 同类不叠加，取最强的1张"])+
  gtip("用本人的卡支援训练，再补上还没有的效果。<b>交给师傅</b>按钮就是这样选的")},
 {id:"region",ic:"🏆",t:"四地区之战",on:()=>typeof REGION_LIVE!=="undefined"&&REGION_LIVE,h:()=>
  gp("完成 Arc 1–3 一段时间后，会收到邀请信，开车去全国各地比赛")+
  grow([[gpi("p_medal"),"1. 收集4条府冠军腰带","出行打败府冠军，每府一条"],[gpi("v_glove"),"2. 争夺大区冠军","集齐4条后打3场，赢2场得奖杯"],[gpi("qz_crown"),"3. 集齐4座奖杯，成为四大区之主","从哪个地区开始都可以"]])+
  gtip("输了可以回去再打。这个赛事持续三年，不用急")},
 {id:"side",ic:"⚔",t:"特别擂台",on:()=>typeof upgOn==="function"&&upgOn(),h:()=>
  gp("不占日程的比赛，不消耗一周。拳馆准备好后会逐个开放，开放时教练会教你")+
  grow([[gpi("sp_mark"),"影子对战","挑战其他玩家拳馆的影子，每天5次。赢了能拿战印换东西"],[gfr("krahang_sheet",4,6,0,1),"组队头目讨伐战","四人合力打一个首领，要在12回合内打倒。每周3次"],[gpi("star"),"高手联赛","第2年起每年第26–29周。共12关，用星星换宝箱"]])},
 {id:"share",ic:"💌",t:"朋友、兑换码和展示",h:()=>
  grow([[typeof invEnvPic==="function"?invEnvPic(1):"","邀请朋友","共三个信封，每个一个码。朋友开始游戏后，两个人都能拿到带特效的服装"],[gpi("sp_ticket"),"输入兑换码","设置 ▸ 兑换码和活动。朋友的码和 Discord 的码都能用"],[gpi("cam"),"展示拳馆","把拳馆拍成卡片，自己收藏或发给朋友"]])+
  (typeof G!=="undefined"&&G&&!G.casual&&!G.trial&&!G.demo?`<button class="btn primary ginv" data-act="invopen" data-v="guide">${"打开邀请信封 ▸"}</button>`:"")},
 {id:"gloss",ic:"📘",t:"用语集",h:()=>`<dl class="gdl">${GLOSS.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`}
];
const guideCh=id=>GUIDE.find(c=>c.id===id&&(!c.on||c.on()));
/* v1.91.520 (Man: "open the guide with an overview: what the goal is, what the player should do — use visuals"): one picture, the year's road, the week's four steps, three things to watch */
function guideOverHTML(){if(typeof G!=="undefined"&&G&&G.casual)return "";
  const road=[[20,"进入前4名","区赛"],[40,"进入前4名","县赛"],[44,"赢下半决赛","府"],[49,"冠军赛","府"]];
  const step=[["train","训练","变强"],["fights","比赛","获得钱和名望"],["people","人物","一起度过"],["home","结束本周","然后再进入下一周"]];
  return `<section class="gov"><div class="gov-pic" style="background-image:linear-gradient(180deg,rgba(18,13,31,0) 30%,rgba(18,13,31,.92)),url(${ASSET}bg_camp_day.webp)"><div class="gov-f">${["kati","mali","rin","ploy","fah"].map(id=>`<img src="${faceSrc(id,"happy")}" alt="">`).join("")}</div><b>让爷爷的老拳馆再次扬名</b><small>和各有梦想的女孩们一起</small></div>
   <h3>一年的目标</h3><ol class="gov-road">${road.map(([w,a,b],i)=>`<li class="${i===3?"last":""}"><i>${i===3?PIX_CUP:w}</i><b>${a}</b><small>${b}</small><em>第${w}周 </em></li>`).join("")}</ol>
   <h3>每周做什么</h3><ol class="gov-week">${step.map(([k,t,d],i)=>`<li>${icon(k,1)}<b>${t}</b><small>${d}</small></li>`).join("")}</ol>
   <ul class="gov-tip"><li>太累容易受伤，偶尔要休息</li><li>现金要够付每周的薪水</li><li>输了游戏也不会结束，明年可以重新来过</li></ul></section>`;}
const PIX_CUP=pxIcon(["yyyyyyyy","y.yyyy.y","y.yyyy.y",".yyyyyy.","..yyyy..","...yy...","...yy...","..yyyy.."],{y:"#ffd34a"});
/* the covers: a place from the game and who is in it. p = portraits [file, left %, width %], s = sprites [sheet, row, left %, flipped, column], c = cards, i = one picture (focus y %) */
const G_COVER={week:{b:"bg_camp_day",s:[["mali",2,4],["kati",1,34],["rin",2,64]]},career:{i:"cg_champ_kati",y:16},train:{b:"gym3",s:[["kati",3,26,0,2]],bag:1},fight:{b:"bg_local",s:[["kati",3,14,0,2],["ploy",1,52,1]]},
  style:{b:"bg_ring_suphan",s:[["fah",1,12],["rin",4,54,1,2]]},skill:{b:"bg_final",f:["kati_special",2,1]},scard:{b:"gym5",c:["sr_g_kati_sr"],s:[["kati",3,48,0,2]]},camp:{b:"bg_camp",s:[["coach_daeng",0,36]]},
  merit:{b:"bg_temple",p:[["npc_luangpho",50,64]]},heart:{b:"bg_cafe",p:[["rin_casual",50,72]]},friend:{b:"bg_river_bike",p:[["mali_casual",30,66],["fah_casual",70,66]]},love:{b:"bg_river_night",p:[["kati_casual_flustered",50,72]]},
  card:{b:"bg_dream",c:["ssr_g_mali","ssr_g_kati","ssr_g_fah"]},region:{i:"rg_four",y:30},side:{b:"bg_final",s:[["kati",3,10,0,2],["krahang",1,52,1]]},share:{b:"bg_camp_night",e:1},gloss:{b:"bg_lecture_hall",p:[["coach",50,66]]}};
function guCover(id){const C=G_COVER[id];if(!C)return "";const U=f=>`url(${ASSET}${f}.webp)`;if(C.i)return `<span class="gcv" style="background-image:${U(C.i)};background-position:50% ${C.y}%"></span>`;
  return `<span class="gcv" style="background-image:${U(C.b)}">${(C.p||[]).map(([f,x,w])=>`<img src="${ASSET}${f==="coach"?"coach.png":f+".webp"}" alt="" loading="lazy" style="width:${w}%;left:${x-w*((STANDFIT[f]||[])[2]||.5)}%">`).join("")}${C.bag?`<img class="bag" src="${ASSET}train/bag_red.webp" alt="" loading="lazy">`:""}${(C.c||[]).map((f,i,L)=>`<i class="gcard" style="background-image:${U(f)};--i:${i-(L.length-1)/2}"></i>`).join("")}${
    (C.s||[]).map(([f,r,x,fl,c])=>`<i class="gspr${fl?" fl":""}${c!=null?"":" go"}" style="left:${x}%;background-image:${U(f+"_sheet")};--c:${c||0};--r:${r}"></i>`).join("")}${C.f?`<i class="gspr" style="left:33%;background-size:400% 200%;background-image:${U(C.f[0])};background-position:${C.f[1]/3*100}% ${C.f[2]*100}%"></i>`:""}${C.e&&typeof invEnvPic==="function"?`<span class="gcve">${[0,1,2].map(invEnvPic).join("")}</span>`:""}</span>`;}
const G_GROUP=[["开始",["week","career"]],["训练和比赛",["train","fight","style","skill","scard"]],["拳馆",["camp","merit"]],["女孩们和卡片",["heart","friend","love","card"]],["走得更远",["region","side","share","gloss"]]];
const guList=()=>G_GROUP.flatMap(g=>g[1]).filter(guideCh);
function guideHTML(ch){const C=ch&&guideCh(ch),back=UI.modal&&UI.modal.prev,end=`<button class="btn primary" data-act="guideclose">${back?"返回":"关闭"}</button>`;
  if(!C)return `<h2 class="gtitle">${BOOK_PX}游戏指南</h2>${guideOverHTML()}${G_GROUP.map(([t,L])=>{const K=L.map(guideCh).filter(Boolean);return K.length?`<h3 class="gsub">${t}</h3><div class="gwall">${K.map(c=>`<button data-act="guide" data-v="${c.id}">${guCover(c.id)}<b>${c.t}</b></button>`).join("")}</div>`:"";}).join("")}<div class="mfoot">${end}</div>`;
  const L=guList(),i=L.indexOf(C.id),nav=(d,l)=>`<button class="btn" data-act="guide" ${L[i+d]?`data-v="${L[i+d]}"`:"disabled"} aria-label="${l}">${d<0?"‹":"›"}</button>`;
  return `<div class="gutop">${guCover(C.id)}<h2>${C.t}</h2></div><div class="gbody">${typeof GUIDE_ART!=="undefined"&&GUIDE_ART[C.id]?GUIDE_ART[C.id]():""}${C.h().split(/(?=<h3>)/).map(x=>`<section class="gsec">${x}</section>`).join("")}</div><div class="mfoot gfoot">${nav(-1,"上一篇")}<button class="btn ghost" data-act="guide">目录</button>${nav(1,"下一篇")}${end}</div>`;}
/* the style line under the fight sheet: both styles, the edge, and who in the camp has the edge when ours doesn't */
function styMatchHTML(me,op){if(!me||!op)return "";const q=`<button class="gq" data-act="guide" data-v="style" aria-label="拳风是什么？">?</button>`;
  /* v1.91.517: her style is public (it was already named beside her face while this line said ???); the tape shows the numbers, the weapon, the weak point and the plan */
  const a=fightStyle(me),b=fightStyle(op),e=styleEdge(a,b);
  const alt=e>0?[]:roster(G).filter(f=>f.id!==me.id&&styleEdge(fightStyle(f),b)>0).map(f=>esc(f.name));
  return `<p class="stym">拳风 <b>${FSTYLE[a]}</b> vs <b>${FSTYLE[b]}</b> ${styChip(a,b)} ${q}${alt.length?`<small class="meta">拳馆里能克制的人：${esc(op.name)}: ${alt.join(" · ")}</small>`:""}</p>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  guide:d=>{const m=UI.modal,prev=m&&m.type==="guide"?m.prev:m;UI.modal={type:"guide",ch:(d&&d.v)||null,prev};render();const b=document.querySelector(".modal .gbody,.modal .gwall");if(b&&b.closest(".modal"))b.closest(".modal").scrollTop=0;},
  guideclose:()=>{const m=UI.modal;UI.modal=(m&&m.prev)||null;render();}});

/* v1.91.465 (Man: "a simple drawn picture for each guide chapter, so people can see it") — plain SVG, drawn in code */
const GA_C={bg:"#1d1530",ln:"#4a3d6b",tx:"#f3ead8",dim:"#a996bb",g:"#f2b233",r:"#e8432e",b:"#5fb0ff",gr:"#5fd68a",p:"#c38bff",o:"#ff8a3d"};
const gaT=(x,y,t,c,sz,a)=>`<text x="${x}" y="${y}" fill="${c||GA_C.tx}" font-size="${sz||11}" text-anchor="${a||"middle"}" font-family="MTM Num,Pixelify Sans,IBM Plex Sans Thai,sans-serif" font-weight="700" style="paint-order:stroke" stroke="#0c0816" stroke-width="3">${t}</text>`;
/* v1.91.466 (Man: "make it look pixel"): every shape snaps to a 4px grid with hard edges — circles become stepped pixel discs,
   lines become runs of square pixels, rounded corners go square, the frame is a chunky double pixel border */
const GA_PX=4,gaSn=v=>Math.round(v/GA_PX)*GA_PX;
function gaDisc(cx,cy,r,fill,stroke){let o="";const R=Math.max(GA_PX,gaSn(r));for(let y=-R;y<R;y+=GA_PX){const w=gaSn(Math.sqrt(Math.max(0,R*R-(y+GA_PX/2)**2)));if(w>0)o+=`<rect x="${gaSn(cx)-w}" y="${gaSn(cy)+y}" width="${w*2}" height="${GA_PX}" fill="${fill==="none"?"transparent":fill}"/>`;}
  if(stroke&&stroke!=="none"){for(let y=-R;y<R;y+=GA_PX){const w=gaSn(Math.sqrt(Math.max(0,R*R-(y+GA_PX/2)**2)));if(w>0){o+=`<rect x="${gaSn(cx)-w}" y="${gaSn(cy)+y}" width="${GA_PX}" height="${GA_PX}" fill="${stroke}"/><rect x="${gaSn(cx)+w-GA_PX}" y="${gaSn(cy)+y}" width="${GA_PX}" height="${GA_PX}" fill="${stroke}"/>`;}}
    o+=`<rect x="${gaSn(cx)-GA_PX*2}" y="${gaSn(cy)-R}" width="${GA_PX*4}" height="${GA_PX}" fill="${stroke}"/><rect x="${gaSn(cx)-GA_PX*2}" y="${gaSn(cy)+R-GA_PX}" width="${GA_PX*4}" height="${GA_PX}" fill="${stroke}"/>`;}return o;}
function gaLine(x1,y1,x2,y2,c,w){const sz=(w||2)>=3?GA_PX:GA_PX/2,n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/sz));let o="";for(let i=0;i<=n;i++){const x=Math.round((x1+(x2-x1)*i/n)/sz)*sz,y=Math.round((y1+(y2-y1)*i/n)/sz)*sz;o+=`<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${c}"/>`;}return o;}
const gaPix=svg=>svg.replace(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)" fill="([^"]*)"(?: stroke="([^"]*)")?[^>]*\/>/g,(m,x,y,r,f,st)=>gaDisc(+x,+y,+r,f,st))
  .replace(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)" stroke="([^"]*)" stroke-width="([\d.]+)"\/>/g,(m,a,b,c,d,col,w)=>gaLine(+a,+b,+c,+d,col,+w))
  .replace(/ rx="[\d.]+"/g,"");
const gaWrap=(inner,h)=>`<svg class="gart" viewBox="0 0 320 ${h||120}" role="img" aria-hidden="true" shape-rendering="crispEdges" style="width:100%;max-width:480px;display:block;margin:6px auto 12px;background:${GA_C.bg};box-shadow:0 0 0 4px #0c0816,0 0 0 8px ${GA_C.ln},0 0 0 12px #0c0816;image-rendering:pixelated">${gaPix(inner)}<rect x="0" y="0" width="320" height="4" fill="${GA_C.ln}"/><rect x="0" y="${(h||120)-4}" width="320" height="4" fill="#0c0816"/></svg>`;
const gaArrow=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),h=6;return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2"/><path d="M${x2} ${y2} L${x2-h*Math.cos(a-.5)} ${y2-h*Math.sin(a-.5)} L${x2-h*Math.cos(a+.5)} ${y2-h*Math.sin(a+.5)}Z" fill="${c}"/>`;};
const gaFig=(x,y,c,face)=>`<circle cx="${x}" cy="${y-30}" r="7" fill="${c}"/><line x1="${x}" y1="${y-23}" x2="${x}" y2="${y-6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-6}" x2="${x-6}" y2="${y+6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-6}" x2="${x+6}" y2="${y+6}" stroke="${c}" stroke-width="4"/><line x1="${x}" y1="${y-18}" x2="${x+12*face}" y2="${y-22}" stroke="${c}" stroke-width="4"/><circle cx="${x+14*face}" cy="${y-22}" r="4" fill="${c}"/>`;
const GUIDE_ART={
 week:()=>{const s=["训练","比赛","活动","人物","结束本周"];return gaWrap(s.map((t,i)=>{const x=34+i*63;return `${i<4?gaArrow(x+16,50,x+45,50,GA_C.dim):""}<circle cx="${x}" cy="50" r="16" fill="${i===4?GA_C.r:GA_C.ln}" stroke="${GA_C.g}" stroke-width="2"/>${gaT(x,55,i+1,GA_C.g,13)}${gaT(x,88,t,GA_C.tx,10)}`;}).join("")+gaT(160,110,"每周重复这些 · 一年52周",GA_C.dim,10));},
 train:()=>gaWrap(`${gaT(20,22,"能力",GA_C.dim,10,"start")}${[8,12,15,17,18.2,18.9].map((v,i)=>`<rect x="${20+i*22}" y="${100-v*3.6}" width="16" height="${v*3.6}" fill="${GA_C.gr}"/>`).join("")}${gaT(85,114,"越接近20越难提升",GA_C.tx,9)}
  ${gaT(190,22,"疲劳",GA_C.dim,10,"start")}<rect x="190" y="38" width="110" height="14" fill="${GA_C.ln}"/><rect x="190" y="38" width="62" height="14" fill="${GA_C.o}"/><line x1="267" y1="32" x2="267" y2="58" stroke="${GA_C.r}" stroke-width="2"/>${gaT(267,72,"到70有受伤风险",GA_C.r,9)}${gaT(245,100,"高强度＝成长多，也更累",GA_C.tx,9)}`),
 style:()=>{const K=STY_ORDER,cx=160,cy=80,R=44,P=K.map((k,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return [cx+R*Math.cos(a),cy+R*Math.sin(a),a];});
  let s="";K.forEach((k,i)=>{for(const d of [1,2]){const [x1,y1]=P[i],[x2,y2]=P[(i+d)%5],L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L;s+=gaArrow(x1+ux*16,y1+uy*16,x2-ux*17,y2-uy*17,d===1?GA_C.g:"#9a7a30");}});
  return gaWrap(s+K.map((k,i)=>{const [x,y,a]=P[i],lx=cx+(R+30)*Math.cos(a),ly=cy+(R+26)*Math.sin(a)+4;return `<circle cx="${x}" cy="${y}" r="13" fill="${GA_C.ln}" stroke="${GA_C.tx}" stroke-width="1.5"/>${gaT(lx,ly,FSTYLE[k],GA_C.tx,10)}`;}).join("")+gaT(8,152,"箭头＝能克制的对手",GA_C.g,9,"start"),160);},
 skill:()=>gaWrap(`<line x1="160" y1="105" x2="160" y2="70" stroke="${GA_C.dim}" stroke-width="3"/>${[[70,GA_C.r,"流派1"],[160,GA_C.g,"流派2"],[250,GA_C.b,"流派3"]].map(([x,c,t])=>`<line x1="160" y1="70" x2="${x}" y2="40" stroke="${c}" stroke-width="3"/>${[0,1,2].map(j=>`<circle cx="${x+(j-1)*18}" cy="${30-j%2*6}" r="6" fill="${c}"/>`).join("")}${gaT(x,58,t,c,10)}`).join("")}${gaT(160,110,"升级 → 技能点 → 提升该系招式",GA_C.tx,9)}`),
 career:()=>{const st=["区赛","县赛","府","四地区"];return gaWrap(st.map((t,i)=>`<rect x="${20+i*72}" y="${92-i*20}" width="72" height="${20+i*20}" fill="${[GA_C.ln,"#5a4a80","#7a5aa0",GA_C.g][i]}"/>${gaT(56+i*72,86-i*20,t,i===3?GA_C.g:GA_C.tx,11)}`).join(""),120);},
 camp:()=>gaWrap(`<rect x="125" y="40" width="70" height="50" fill="${GA_C.ln}" stroke="${GA_C.g}"/><path d="M118 42 L160 16 L202 42Z" fill="${GA_C.r}"/>${gaT(160,72,"拳馆",GA_C.tx,12)}
  ${gaArrow(20,45,115,55,GA_C.gr)}${gaT(60,36,"学费 · 比赛",GA_C.gr,9)}${gaArrow(205,55,300,45,GA_C.r)}${gaT(260,36,"薪水 · 维护费",GA_C.r,9)}${gaT(160,112,"收入多过支出，拳馆就会成长",GA_C.tx,9)}`),
 heart:()=>gaWrap([1,2,3,4,5].map(i=>{const x=30+i*44;return `<path d="M${x} ${58} c-10 -12 -22 0 -11 12 l11 11 l11 -11 c11 -12 -1 -24 -11 -12z" fill="${i<=3?GA_C.r:GA_C.ln}" stroke="${GA_C.r}"/>`;}).join("")+gaT(160,104,"聊天、约会、礼物 → 亲密度上升 → 解锁新剧情",GA_C.tx,10)),
 love:()=>gaWrap([[60,"专一",GA_C.r],[160,"脚踏多船",GA_C.p],[260,"后宫",GA_C.g]].map(([x,t,c])=>`<circle cx="${x}" cy="48" r="20" fill="none" stroke="${c}" stroke-width="3"/>${gaT(x,53,"♥",c,16)}${gaT(x,92,t,GA_C.tx,11)}`).join("")),
 merit:()=>gaWrap(`<path d="M130 78 Q160 100 190 78Z" fill="${GA_C.g}"/>${[0,1,2,3,4].map(i=>`<path d="M160 74 Q${140+i*10} ${40-Math.abs(i-2)*6} 160 ${30+Math.abs(i-2)*4}" fill="none" stroke="#ff9ec7" stroke-width="3"/>`).join("")}${gaT(160,112,"做功德 → 累积拳馆功德",GA_C.tx,10)}`),
 card:()=>gaWrap([["R",GA_C.dim,-12],["SR",GA_C.b,0],["SSR",GA_C.g,12]].map(([t,c,a],i)=>`<g transform="rotate(${a} ${110+i*50} 70)"><rect x="${88+i*50}" y="28" width="44" height="64" rx="4" fill="${GA_C.ln}" stroke="${c}" stroke-width="3"/>${gaT(110+i*50,66,t,c,12)}</g>`).join("")),
 scard:()=>gaWrap(`<rect x="60" y="28" width="44" height="64" rx="4" fill="${GA_C.ln}" stroke="${GA_C.g}" stroke-width="3"/>${gaArrow(115,60,180,60,GA_C.gr)}${gaT(240,52,"训练见效",GA_C.tx,11)}${gaT(240,70,"更多",GA_C.gr,12)}`),
 gloss:()=>gaWrap(`<rect x="110" y="22" width="100" height="76" fill="${GA_C.ln}" stroke="${GA_C.g}"/><line x1="160" y1="22" x2="160" y2="98" stroke="${GA_C.g}"/>${[0,1,2,3].map(i=>`<line x1="120" y1="${38+i*14}" x2="150" y2="${38+i*14}" stroke="${GA_C.dim}" stroke-width="2"/><line x1="170" y1="${38+i*14}" x2="200" y2="${38+i*14}" stroke="${GA_C.dim}" stroke-width="2"/>`).join("")}`)};
