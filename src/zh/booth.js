/* ================= v1.91.560 (Man, 26 Dec 2026): "I hardly read the commentary any more, it isn't funny and it all sounds the same" =================
   Why it went unread: every blow replaced the line, so at x1 a call lived 1.5 s and at x3 0.4 s, and the end-of-round call only ever picked the first two of nine.
   Now the booth has its own clock: a line stays long enough to read whatever the speed, only something bigger may cut in, and plain blows in between go uncalled (the points already pop).
   What it says is new too: each call is one whole joke, it notices what is going on (a run, a run of misses, one weapon again and again, tired legs, the score),
   and every bout carries one little story from ringside that moves on a step at a time. No line twice in a bout, and the last sixty are kept out of the next ones. */
const BT={
 punch:["{a}打中了！{d}看了一眼出口牌","{a}的拳来了！{d}天没黑就看见星星","{a}一记直拳！{d}得重拍证件照了","打实了！{d}忘了晚饭吃的啥","{a}打两拳送一拳，不收钱","{a}这拳送货上门，无需签收","{a}敲门，{d}开得慢了点","{a}的直拳比前任说话还直"],
 kick:["{a}踢中了！声音像阿姨拍枕头","{a}的腿来了！{d}在问有没有备用腿","{a}又踢同一个地方，门牌号记住了","踢中腿了，{d}明天上楼梯够呛","{a}整条胫骨踢上去，我都替着疼","{a}这么踢，拳馆后面的香蕉树肯定没了","踢得这么响，整条巷子的狗都安静了","{d}抬腿去接……全接下来了"],
 knee:["{a}一膝！{d}的晚饭申请先走","膝顶肚子！{d}喘气都换语言了","抱得这么紧，可不是相爱","{a}先抱后顶，只暖了一半","又是膝！{d}想回家了","{a}的膝比考试那天的铅笔还尖"],
 elbow:["{a}的肘擦过眉毛！修眉钱省了","{a}肘中了！简短、精炼、切中要点","{a}的肘来得比电费单还快","{d}看见肘了，可头不听话","就一肘，{d}一辈子记住{a}的名字"],
 miss:["{a}打的是蚊子，蚊子没了，{d}没事","{d}躲得漂亮，像看见老师来了","呼！风大得我得穿外套","{d}躲开了还偷笑，真气人","{a}这{w}是给谁的？那边没人","{d}退一步，省下好几千医药费","差一点！差一点……这三个字不加分","{w}从脸前擦过，{d}都闻到味了"],
 counter:["{d}自己送上门，{a}当然要招待","{a}反击！找零一铢不差","问一答二，{a}真大方","{d}没关门，{a}已经进去坐下了","{a}这记反击从昨天就准备好了","{a}等这个机会比等公交还久"],
 crit:["哇！这一下我要留着睡前再看","正中！邻居打电话来问什么声音","{a}下重手！裁判都咽了口水","这一下很贵，{d}还付了现金","这么响，笛子都漏了一个音"],
 kd:["{d}躺下玩了，可脸上不像在玩","倒下！裁判数，观众数，小孩也跟着数","{d}在台中央闭目养神一下","倒了！台面凉快吗，{d}？"],
 ko:["结束！{a}九点前就把{d}哄睡了","KO！可以回家了，路上还不堵","{a}关灯了，晚安，{d}","KO！我话还没说完呢"],
 end:["回合结束！想上厕所的赶快","回合结束！冰水来了，我也想来一杯","铃响！两位都记得自己的角落，真棒","回合结束！拳停了，阿姨没停"],
 run:["{a}连连命中，{d}来不及反应","{a}打开了开关，谁去拔下插头","{d}只收不发，像个信箱"],
 air:["这回合受伤最重的是空气","两位打空气都很厉害，空气认输了","轮流打空，两位都很有礼貌"],
 same:["又是{w}！今天{a}只有一道菜","{a}一直用{w}，我都没词了","第几下{w}了？我数不过来"],
 hurt:["{x}全凭意志站着了","{x}的腿开始变粉丝了","{x}伤得不轻，嘴上还说没事"],
 tired:["{x}喘得我都跟不上了","{x}走得慢了，像星期一早上","{x}的电量已经变红了"],
 last:["{x}落后了，这回合得把家底掏空","最后一回合，{x}不用给明天留力气了"],
 even:["太接近了，裁判来借计算器了","分数一样，我紧张得忘了吃饭"]};
const BT_TALE=[
 ["阿姨带了个盆来加油，刚买的","阿姨敲盆太用力，盆都瘪了","阿姨的盆敲穿了！但还在敲","阿姨找旁边的人借饭锅去了"],
 ["前排大叔睡着了，买票来睡觉","大叔还在睡，这么吵也还在睡","大叔醒了！问打到第几场了","大叔成了全场最响的，还喊错了人"],
 ["今天就我一个人解说，搭档买丸子去了","搭档还没回来，丸子摊队伍太长了吧","搭档回来了！丸子卖完了，只有蘸酱","我们闻着蘸酱看拳，也挺香"],
 ["台边坐着只狗，看得比我还认真","裁判追狗，狗追裁判","狗坐上裁判席开始打分了","狗叫了两声，我看是判红方"],
 ["我的麦快没电了，没声音就是还在解说","喂，听得见吗……啊，一直都听得见？","换好电池了，从电扇遥控器里抠的","电扇关不掉了，我们一整排都要被吹跑"],
 ["我点了份微辣青木瓜沙拉，打完正好吃","沙拉来了，十根辣椒，我说的是微辣","真辣，不过刚才那一下更辣","我流泪了，不是感动，是青木瓜沙拉"],
 ["后排孩子问妈妈，他们在气什么呀","妈妈说他们没生气，他们在上班","孩子说长大要当裁判，不会挨打","妈妈说真好，先去写作业"],
 ["吹笛的今天第一首就脸红了","笛声更快了，吹笛的脸都紫了","吹笛的举手了……请求喘口气","终于喘上气了！笛声比刚才还响"],
 ["通知一下，有辆白色皮卡挡住了饭馆","白色皮卡的车主，店主已经举起拳架了","那辆皮卡的车主是……哎呀，是我","我说快点啊，得赶紧去挪车"],
 ["教练站得很稳，就是腿在抖","教练喊哑了嗓子，只剩手势了","教练在台下打空拳，而且已经赢了","教练旁边的人已经挪开两个座位了"]];
const BT_PRI={ko:9,wake:9,kd:8,rage:7,cut:7,skill:6};
/* reading time: about 24 Thai letters a second plus a beat, never under a second and a half */
const btHold=t=>Math.max(1500,Math.min(3000,700+String(t||"").length*42));
const btSeen=()=>UI.btSeen||(UI.btSeen=[]);
function btPick(B,L){const S=btSeen(),ok=L.filter(t=>!B.used[t]),fresh=ok.filter(t=>!S.includes(t)),P=fresh.length?fresh:ok;if(!P.length)return "";const t=P[Math.floor(Math.random()*P.length)];B.used[t]=1;S.push(t);if(S.length>60)S.shift();return t;}
function btState(F,B,e){const x=s=>({x:s.name}),A=F.A,D=F.B;
  if(B.run>=3&&!B.d1&&B.runS){B.d1=1;return [BT.run,{}];}
  if(B.air>=3&&!B.d2){B.d2=1;return [BT.air,{}];}
  if(B.same>=3&&!B.d3&&e.w){B.d3=1;return [BT.same,{}];}
  for(const s of [A,D]){if(s.hp<32&&!B["h"+s.name]){B["h"+s.name]=1;return [BT.hurt,x(s)];}if(s.sta<28&&!B["t"+s.name]){B["t"+s.name]=1;return [BT.tired,x(s)];}}
  const sc=F.cards.reduce((n,c)=>n+c[0]-c[1],0);
  if(F.rounds>1&&F.round>=F.rounds&&Math.abs(sc)>=1&&!B.d4){B.d4=1;return [BT.last,x(sc<0?A:D)];}
  if(F.round>=2&&!sc&&!B.d5){B.d5=1;return [BT.even,{}];}return null;}
function boothCall(U,e,F,sd){const now=performance.now(),B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0});
  /* keep count of what is going on, whether or not it gets said */
  if(e.ev==="hit"||e.ev==="counter"){B.run=B.runS===sd?B.run+1:1;B.runS=sd;B.air=0;const k=sd+e.w;B.same=B.sw===k?B.same+1:1;B.sw=k;}else if(e.ev==="miss")B.air++;
  const p=BT_PRI[e.ev]||(e.crit?4:1);if(U.caption&&U.capAt){const left=btHold(U.caption.text)-(now-U.capAt);if(left>0&&!(p>=6&&p>(U.caption.pri||5))&&!(p>(U.caption.pri||0)&&now-U.capAt>900&&p>=4))return null;}
  const cap=t=>({text:t,side:e.ev==="miss"?"":sd,heat:fightHeat(F),pri:p}),o={a:e.an,d:e.dn,w:WNAME[e.w]||""},fill=(t,q)=>t.replace(/\{(\w)\}/g,(m,k)=>(q||o)[k]??o[k]??"");
  const own=BT[e.ev==="hit"?(e.crit?"crit":e.w):e.ev];
  if(!own||(F.B.f&&F.B.f.grp&&CREATURE_COM[F.B.f.grp]))return cap(comLine(e,F,U.rng)); /* skills, cuts, waking up and the odd opponents keep their own lines */
  let t="",q=null;B.n++;
  if(e.ev==="ko"&&fightHeat(F)>=2&&Math.random()<.5)t=comLine(e,F,U.rng);
  else if(p>=4)t=btPick(B,own);
  else{const s=B.n>2&&btState(F,B,e);if(s){t=btPick(B,s[0]);q=s[1];}
    if(!t&&!U.b.brawl&&B.n>=3&&B.n%3===0){if(!B.tale){const L=btTale();B.tale=BT_TALE[L];}t=B.tale[B.ti++]||"";if(t)return {...cap(t),side:""};}
    if(!t)t=btPick(B,own);}
  if(!t)t=comLine(e,F,U.rng);return cap(fill(t,q));}
/* a different ringside story each bout, all ten before any comes back */
function btTale(){const D=UI.btTales&&UI.btTales.length?UI.btTales:(UI.btTales=BT_TALE.map((_,i)=>i).sort(()=>Math.random()-.5));return D.pop();}
function boothEnd(U){const B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0});return btPick(B,[...BT.end,...BT.end,...COM.end])||COM.end[0];}
{const _t=tick;tick=function(){const U=UI.fight,c=U&&U.caption,r=_t.apply(this,arguments);if(UI.fight===U&&U&&U.caption!==c)U.capAt=performance.now();return r;};}
