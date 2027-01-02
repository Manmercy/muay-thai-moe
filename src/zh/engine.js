// ================= MUAY THAI MOE — SIM ENGINE (pure logic, no DOM) =================
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pickW=(rng,items)=>{const tot=items.reduce((s,i)=>s+Math.max(0,i[1]),0);let r=rng()*tot;for(const i of items){r-=Math.max(0,i[1]);if(r<=0)return i[0];}return items[items.length-1][0];};
const fmt=n=>(n<0?"-":"")+"฿"+Math.abs(Math.round(n)).toLocaleString("en-US");

const ATTRS=[["punch","拳"],["kick","腿"],["knee","膝"],["elbow","肘"],["clinch","箍颈"],["guard","防守"],["foot","步法"],
  ["counter","反击"],["power","威力"],["speed","速度"],["stamina","耐力"],["dur","抗打"],["iq","比赛智商"],["comp","平常心"]];
const ATTR_GROUPS=[["武器",["punch","kick","knee","elbow","clinch"]],["技巧",["guard","foot","counter"]],["体能",["power","speed","stamina","dur"]],["心理",["iq","comp"]]];
const ATTR_LABEL=Object.fromEntries(ATTRS);
const STYLES={mat:"重拳手",tae:"踢击手",khao:"膝击手",sok:"肘击手",femur:"技巧派"};

function styleOf(a){
  const s={mat:(a.punch*2+a.power+a.counter)/4,tae:(a.kick*2+a.foot+a.speed)/4,khao:(a.knee*2+a.clinch+a.stamina)/4,
    sok:(a.elbow*2+a.clinch+a.power)/4,femur:(a.iq*1.5+a.counter+a.guard*.75+a.foot*.75)/4};
  const top=Object.entries(s).sort((x,y)=>y[1]-x[1]);
  return top[0][1]-top[1][1]<.35?STYLES[top[0][0]]+" / "+STYLES[top[1][0]]:STYLES[top[0][0]];
}
function ovr(a){let s=0;for(const [k] of ATTRS)s+=a[k];return s/ATTRS.length;}

const CANON={
  kati:{name:"卡蒂",full:"卡蒂 · 诗里猜",div:"A",camp:"player",color:"#d23246",potential:19,wage:1200,
    a:{punch:11,kick:8,knee:7,elbow:6,clinch:6,guard:7,foot:9,counter:9,power:9,speed:12,stamina:9,dur:9,iq:7,comp:6}},
  mali:{name:"茉莉",full:"茉莉",div:"B",camp:"free",color:"#2f62c8",potential:19,wage:1500,fee:8000,
    a:{punch:8,kick:13,knee:8,elbow:6,clinch:6,guard:9,foot:12,counter:8,power:9,speed:12,stamina:13,dur:9,iq:9,comp:8}},
  rin:{name:"琳",full:"琳",div:"A",camp:"free",color:"#2f8a50",potential:18.5,wage:2000,fee:15000,
    a:{punch:9,kick:10,knee:8,elbow:8,clinch:8,guard:12,foot:12,counter:13,power:8,speed:10,stamina:10,dur:9,iq:15,comp:12}},
  ploy:{name:"珀洛伊",full:"珀洛伊 · 黄金虎",div:"A",camp:"rival",color:"#7a3fc0",potential:17.5,
    a:{punch:10.5,kick:10.5,knee:16,elbow:11.5,clinch:16,guard:12.5,foot:9.5,counter:9.5,power:13.5,speed:10.5,stamina:14.5,dur:13.5,iq:12.5,comp:14.5}},
  fah:{name:"珐",full:"珐 · 黄金虎",div:"B",camp:"rival",color:"#d9a21b",potential:17,
    a:{punch:11.6,kick:10.6,knee:11.1,elbow:15.1,clinch:10.1,guard:9.1,foot:10.1,counter:8.1,power:14.1,speed:12.1,stamina:10.6,dur:12.1,iq:10.1,comp:9.1}},
};
const NPC_NAMES={
  A:[["南蓬 · 威莱蓬",7],["钻星 · 湄屏之女",8],["木达 · 暹罗荣耀",8],["珮瓦 · 侬师门徒",9],["占彭 · 巴硕",10]],
  B:[["封提 · 蓬泰",8],["龙眼 · 堆坎门徒",8],["宽考 · 猜瓦",9],["布萨芭 · 盛通拳馆",10],["香兰 · 北城",10]],
};
const NPC_DISTRICT={A:[["赛珐 · 旺塔威",11],["木达 · 金钢印迪",11]],B:[["皎甘拉雅 · 吉滴",11],["阿露妮 · 诗素",11]]};
const STAGE_NPCS={
 local:{A:[["盛道 · 湄林门徒",8],["敏特拉 · 甘烹",9]],B:[["赛隆 · 屏河之女",8],["香米 · 北寺",9]]},
 district:{A:[["宁拉婉 · 湄屏门徒",11],["端彭 · 兰纳",12],["珮麦 · 山之钻",12]],B:[["瓦琳 · 瓦育",11],["屏道 · 天上拳馆",12],["金皎 · 皎城",12]]},
 province:{A:[["春提查 · 那空门徒",13],["娜帕颂 · 城中虎",14],["沙西蓬 · 金钻",14],["玛尼叻 · 旧京",15]],B:[["塔拉提 · 永门徒",13],["拉维婉 · 湄南河之女",14],["诗丽娜帕 · 朝阳之钻",14],["布萨功 · 大操场",15]]}
};
const NPC_COLORS=["#8a6f5a","#5a7a8a","#7a5a8a","#5a8a6a","#8a5a5a","#6a6a8a"];

// v1.43: the field keeps improving through the season so mid/late fights stay honest
const NPC_POT=5,NPC_RATE=w=>w>16?.055:.022;
function mkNPC(id,name,div,lvl,rng,i){
  const a={};for(const [k] of ATTRS)a[k]=clamp(Math.round(lvl+(rng()*4-2)),3,18);
  const fav=pickW(rng,[["punch",1],["kick",1],["knee",1],["elbow",1]]);a[fav]=clamp(a[fav]+3,3,19);
  return {id,name,full:name,div,camp:"npc",color:NPC_COLORS[i%NPC_COLORS.length],potential:lvl+NPC_POT,a};
}
// ---------- SKILLS (unique per canon) ----------
// v1.3: skills rooted in the old regional schools — "หมัดหนักโคราช ฉลาดลพบุรี ท่วงทีไชยา ไวกว่าท่าเสา"
const SCHOOLS={thasao:{name:"他绍流",motto:"快过他绍",color:"#e23b4e"},chaiya:{name:"猜也流",motto:"猜也的美形",color:"#4a7fe0"},
  lopburi:{name:"华富里流",motto:"聪慧的华富里",color:"#3fae6a"},korat:{name:"呵叻流",motto:"呵叻重拳",color:"#9b62e0"},modern:{name:"现代泰拳",motto:"一往无前",color:"#e7b443"}};
const SKILLS={
 // v1.29 skill trees: 3 lines × (basic → mid → mid/passive → high). row 0..3, line 0..2, req = [main stat, cross stat?], pre = skill needed first
 kati:[
  {id:"ts_fast",line:0,row:0,req:["kick"],school:"thasao",name:"龙蛇摆尾",desc:"他绍子招，刺拳后侧身起腿 · 腿命中 +3% 腿得分 +8%",fx:r=>({hit:{kick:.03*r},pts:{kick:.08*r}})},
  {id:"ts_low",line:0,row:1,pre:"ts_fast",req:["kick","power"],school:"thasao",name:"老僧扫院",desc:"子招，低身躲开高踢，扫支撑腿 · 腿威力 +8% 腿命中 +1.5%",fx:r=>({dmg:{kick:.08*r},hit:{kick:.015*r}})},
  {id:"k_shin",line:0,row:2,pre:"ts_fast",passive:1,req:["kick"],school:"thasao",name:"铁胫骨",desc:"被动 · 腿法训练疲劳 −12%",fx:r=>({}),px:r=>({fatKick:.12*r})},
  {id:"ts_croc",line:0,row:3,pre:"ts_low",req:["kick","foot"],school:"thasao",name:"鳄鱼摆尾",desc:"母招，躲开拳头，转身用脚跟甩打 · 腿命中 +3% 腿威力 +10% 腿得分 +8%",fx:r=>({hit:{kick:.03*r},dmg:{kick:.1*r},pts:{kick:.08*r}})},
  {id:"ts_jab",line:1,row:0,req:["punch"],school:"thasao",name:"他绍弩箭刺拳",desc:"他绍流快速刺拳 · 拳命中 +3% 拳得分 +6%",fx:r=>({hit:{punch:.03*r},pts:{punch:.06*r}})},
  {id:"ts_elbow",line:1,row:1,pre:"ts_jab",req:["elbow","clinch"],school:"thasao",name:"他绍割裂肘",desc:"转身近距离反肘 · 肘威力 +10% 命中 +1%",fx:r=>({dmg:{elbow:.1*r},hit:{elbow:.01*r}})},
  {id:"k_blood",line:1,row:2,pre:"ts_jab",passive:1,req:["comp"],school:"thasao",name:"斗士之血",desc:"被动 · 输掉的比赛EXP +20%",fx:r=>({}),px:r=>({lossXp:.2*r})},
  {id:"ts_ring",line:1,row:3,pre:"ts_elbow",req:["punch","elbow"],school:"thasao",name:"哈奴曼献戒",desc:"子招，蹲身躲开，双拳上击下巴 · 拳命中 +3% 拳威力 +10% 拳得分 +8%",fx:r=>({hit:{punch:.03*r},dmg:{punch:.1*r},pts:{punch:.08*r}})},
  {id:"ts_step",line:2,row:0,req:["foot"],school:"thasao",name:"他绍宽步架势",desc:"宽步站立、重心靠后 · 闪避 +1.5% 反击 +3%",fx:r=>({evade:.015*r,ctr:.03*r})},
  {id:"heart",line:2,row:1,pre:"ts_step",req:["stamina"],school:"thasao",name:"心气过百",desc:"体力低于45时命中 +4%",fx:r=>({clutch:.04*r})},
  {id:"k_grind",line:2,row:2,pre:"ts_step",passive:1,req:["stamina"],school:"thasao",name:"他绍铁筋",desc:"被动 · 所有训练疲劳 −7%",fx:r=>({}),px:r=>({fatAll:.07*r})},
  {id:"ts_iron",line:2,row:3,pre:"heart",req:["guard","iq"],school:"thasao",name:"他绍之墙",desc:"守稳再还击 · 闪避 +2% 反击 +3% 内围防守 +0.8",fx:r=>({evade:.02*r,ctr:.03*r,clDef:.8*r})}],
 mali:[
  {id:"cy_kick",line:0,row:0,req:["elbow"],school:"chaiya",name:"飞肘",desc:"猜也母招 · 肘命中 +2% 肘得分 +10%",fx:r=>({hit:{elbow:.02*r},pts:{elbow:.1*r}})},
  {id:"cy_spin",line:0,row:1,pre:"cy_kick",req:["elbow","foot"],school:"chaiya",name:"削丝瓜",desc:"子招，拨开拳头，肘上挑下巴 · 肘威力 +10% 肘命中 +1.5%",fx:r=>({dmg:{elbow:.1*r},hit:{elbow:.015*r}})},
  {id:"m_heart",line:0,row:2,pre:"cy_kick",passive:1,req:["comp"],school:"chaiya",name:"人小心大",desc:"被动 · 所有比赛EXP +8%",fx:r=>({}),px:r=>({fightXp:.08*r})},
  {id:"cy_erawan",line:0,row:3,pre:"cy_spin",req:["elbow","clinch"],school:"chaiya",name:"爱罗婆多折颈",desc:"母招，抓颈往下拉，由膝转肘 · 肘威力 +12% 肘命中 +3% 内围防守 +0.5",fx:r=>({dmg:{elbow:.12*r},hit:{elbow:.03*r},clDef:.5*r})},
  {id:"cy_tee",line:1,row:0,req:["kick"],school:"chaiya",name:"猜也开门踢",desc:"踢躯干撬开防守 · 腿命中 +3% 腿得分 +6%",fx:r=>({hit:{kick:.03*r},pts:{kick:.06*r}})},
  {id:"cy_poise",line:1,row:1,pre:"cy_tee",req:["foot"],school:"chaiya",name:"三步行",desc:"猜也师傅的三拍步 · 回合间恢复 +20% 士气效果 +1%",fx:r=>({regen:.2*r,mor:.01*r})},
  {id:"cy_breath",line:1,row:2,pre:"cy_tee",passive:1,req:["stamina"],school:"chaiya",name:"猜也师傅的呼吸",desc:"被动 · 每场回合间恢复 +8%",fx:r=>({regen:.08*r})},
  {id:"cy_hanuman",line:1,row:3,pre:"cy_poise",req:["foot","speed"],school:"chaiya",name:"哈奴曼拨浪",desc:"低身钻进防守贴入内围 · 闪避 +2.5% 反击 +3% 膝命中 +2%",fx:r=>({evade:.025*r,ctr:.03*r,hit:{knee:.02*r}})},
  {id:"cy_guard",line:2,row:0,req:["guard"],school:"chaiya",name:"护、拨、关、开",desc:"猜也防守基本功 · 内围防守 +1 闪避 +1%",fx:r=>({clDef:1*r,evade:.01*r})},
  {id:"cy_knee",line:2,row:1,pre:"cy_guard",req:["knee","clinch"],school:"chaiya",name:"猜也飞膝",desc:"中距离飞膝 · 膝威力 +10% 命中 +1%",fx:r=>({dmg:{knee:.1*r},hit:{knee:.01*r}})},
  {id:"m_smile",line:2,row:2,pre:"cy_guard",passive:1,req:["comp"],school:"chaiya",name:"猜也之魂",desc:"被动 · 输掉时士气损失 −25%",fx:r=>({}),px:r=>({moraleLoss:.25*r})},
  {id:"cy_root",line:2,row:3,pre:"cy_knee",req:["guard","dur"],school:"chaiya",name:"猜也不动架势",desc:"稳如泰山，几乎不丢分 · 闪避 +2% 内围防守 +1 回合间恢复 +10%",fx:r=>({evade:.02*r,clDef:1*r,regen:.1*r})}],
 rin:[
  {id:"lb_read",line:0,row:0,req:["counter"],school:"lopburi",name:"聪慧的华富里",desc:"不停移动，躲开再还击 · 反击 +4% 闪避 +1.5%",fx:r=>({ctr:.04*r,evade:.015*r})},
  {id:"lb_jab",line:0,row:1,pre:"lb_read",req:["punch","counter"],school:"lopburi",name:"爱罗婆多挑牙",desc:"子招，侧身躲开，拨拳反击下巴 · 反击拳威力 +12% 拳命中 +1%",fx:r=>({ctrDmg:.12*r,hit:{punch:.01*r}})},
  {id:"lb_calm",line:0,row:2,pre:"lb_read",passive:1,req:["comp"],school:"lopburi",name:"计算过的平常心",desc:"被动 · 每场体力低于45时命中 +2%",fx:r=>({clutch:.02*r})},
  {id:"lb_kris",line:0,row:3,pre:"lb_jab",req:["counter","speed"],school:"lopburi",name:"老僧托瓜",desc:"母招，上拨来拳，反击下巴 · 反击 +4% 反击拳威力 +15% 拳命中 +2%",fx:r=>({ctr:.04*r,ctrDmg:.15*r,hit:{punch:.02*r}})},
  {id:"lb_plan",line:1,row:0,req:["iq"],school:"lopburi",name:"绕招泰拳",desc:"用虚招引诱 · 回合间指令效果 +25% 基础命中 +1%",fx:r=>({corner:.25*r,prep:.01*r})},
  {id:"lb_feint",line:1,row:1,pre:"lb_plan",req:["iq"],school:"lopburi",name:"灭灯",desc:"母招，压下对手手臂反击脸部 · 闪避 +1.5% 反击 +2%",fx:r=>({evade:.015*r,ctr:.02*r})},
  {id:"r_note",line:1,row:2,pre:"lb_plan",passive:1,req:["iq"],school:"lopburi",name:"对手笔记",desc:"被动 · 每场基础命中 +0.8%",fx:r=>({prep:.008*r})},
  {id:"lb_giant",line:1,row:3,pre:"lb_feint",req:["iq","comp"],school:"lopburi",name:"巨人捉猴",desc:"母招，一步拨拳、踢、肘 · 回合间指令效果 +30% 基础命中 +1.2% 闪避 +1%",fx:r=>({corner:.3*r,prep:.012*r,evade:.01*r})},
  {id:"lb_teep",line:2,row:0,req:["kick"],school:"lopburi",name:"孟人撑柱",desc:"母招，抬臂挡拳，蹬对手胸口 · 腿命中 +2% 腿得分 +8%",fx:r=>({hit:{kick:.02*r},pts:{kick:.08*r}})},
  {id:"lb_range",line:2,row:1,pre:"lb_teep",req:["kick","foot"],school:"lopburi",name:"封锁外围",desc:"用蹬腿和步法控制距离 · 腿命中 +2% 腿得分 +8% 闪避 +1%",fx:r=>({hit:{kick:.02*r},pts:{kick:.08*r},evade:.01*r})},
  {id:"r_pace",line:2,row:2,pre:"lb_teep",passive:1,req:["stamina"],school:"lopburi",name:"数节奏",desc:"被动 · 每场攻击耗体力 −4%",fx:r=>({staSave:.04*r})},
  {id:"lb_tiger",line:2,row:3,pre:"lb_range",req:["kick","foot"],school:"lopburi",name:"猛虎拖尾",desc:"假退真踢 · 腿威力 +10% 腿命中 +3% 反击 +2%",fx:r=>({dmg:{kick:.1*r},hit:{kick:.03*r},ctr:.02*r})}],
};
// v1.82.3: deeper trees — every school line gets a Lv.14 signature move and a Lv.22 master move,
// Ploy and Fah get full trees, and three shared "build" paths (pick one per fighter)
const SKX=(id,line,row,pre,req,school,name,desc,fx,more)=>Object.assign({id,line,row,pre,req,school,name,desc,fx},more||{});
SKILLS.kati.push(
 SKX("ts_thunder",0,4,"ts_croc",["kick","power"],"thasao","他绍惊雷","Lv.14 · 转身全力踢颈 · 腿命中 +4% 腿威力 +12% 腿得分 +10%",r=>({hit:{kick:.04*r},dmg:{kick:.12*r},pts:{kick:.1*r}}),{lv:14}),
 SKX("ts_wind",0,5,"ts_thunder",["kick","speed"],"thasao","风神之胫","Lv.22 · 宗师级 · 腿威力 +16% 腿命中 +4% 闪避 +1%",r=>({dmg:{kick:.16*r},hit:{kick:.04*r},evade:.01*r}),{lv:22}),
 SKX("ts_bolt",1,4,"ts_ring",["elbow","punch"],"thasao","闪电反肘","Lv.14 · 刺拳后转身反肘 · 肘威力 +14% 肘命中 +3% 拳威力 +6%",r=>({dmg:{elbow:.14*r,punch:.06*r},hit:{elbow:.03*r}}),{lv:14}),
 SKX("ts_trunk",1,5,"ts_bolt",["punch","power"],"thasao","断象鼻","Lv.22 · 宗师级 · 母招，接住踢腿，肘击大腿根 · 拳威力 +12% 肘威力 +12% 拳命中 +3%",r=>({dmg:{punch:.12*r,elbow:.12*r},hit:{punch:.03*r}}),{lv:22}),
 SKX("ts_heart",2,4,"ts_iron",["guard","comp"],"thasao","诗里猜的台上功夫","Lv.14 · 越痛越准 · 体力低时命中 +5% 闪避 +2% 内围防守 +0.6",r=>({clutch:.05*r,evade:.02*r,clDef:.6*r}),{lv:14}),
 SKX("ts_fort",2,5,"ts_heart",["guard","dur"],"thasao","他绍铁壁","Lv.22 · 宗师级 · 闪避 +3% 反击 +5% 内围防守 +1 体力恢复 +10%",r=>({evade:.03*r,ctr:.05*r,clDef:1*r,regen:.1*r}),{lv:22}));
SKILLS.mali.push(
 SKX("cy_flash",0,4,"cy_erawan",["elbow","speed"],"chaiya","电光反肘","Lv.14 · 快到对手看不清 · 肘威力 +14% 肘命中 +3%",r=>({dmg:{elbow:.14*r},hit:{elbow:.03*r}}),{lv:14}),
 SKX("cy_soar",0,5,"cy_flash",["elbow","knee"],"chaiya","猜也飞天","Lv.22 · 宗师级 · 肘威力 +16% 膝威力 +8% 肘命中 +3%",r=>({dmg:{elbow:.16*r,knee:.08*r},hit:{elbow:.03*r}}),{lv:22}),
 SKX("cy_bloom",1,4,"cy_hanuman",["kick","foot"],"chaiya","茉莉花之舞","Lv.14 · 如舞般的连环踢 · 腿命中 +4% 腿得分 +10% 体力恢复 +10%",r=>({hit:{kick:.04*r},pts:{kick:.1*r},regen:.1*r}),{lv:14}),
 SKX("cy_gale",1,5,"cy_bloom",["speed","kick"],"chaiya","猜也旋风","Lv.22 · 宗师级 · 闪避 +2.5% 腿命中 +4% 腿威力 +10% 耗体力 −3%",r=>({evade:.025*r,hit:{kick:.04*r},dmg:{kick:.1*r},staSave:.03*r}),{lv:22}),
 SKX("cy_gate",2,4,"cy_root",["guard","clinch"],"chaiya","别上花环","Lv.14 · 子招，拨拳，肘击胸口 · 内围防守 +1 闪避 +2% 反击 +3%",r=>({clDef:1*r,evade:.02*r,ctr:.03*r}),{lv:14}),
 SKX("cy_meru",2,5,"cy_gate",["guard","dur"],"chaiya","须弥山","Lv.22 · 宗师级 · 内围防守 +1.4 闪避 +3% 体力恢复 +12% 体力低时命中 +3%",r=>({clDef:1.4*r,evade:.03*r,regen:.12*r,clutch:.03*r}),{lv:22}));
SKILLS.rin.push(
 SKX("lb_shadow",0,4,"lb_kris",["counter","speed"],"lopburi","无影反击","Lv.14 · 在对手打完之前就还击 · 反击 +5% 反击拳威力 +16%",r=>({ctr:.05*r,ctrDmg:.16*r}),{lv:14}),
 SKX("lb_proof",0,5,"lb_shadow",["counter","iq"],"lopburi","终局方程式","Lv.22 · 宗师级 · 反击 +6% 反击拳威力 +20% 拳命中 +2%",r=>({ctr:.06*r,ctrDmg:.2*r,hit:{punch:.02*r}}),{lv:22}),
 SKX("lb_three",1,4,"lb_giant",["iq","comp"],"lopburi","先看三步","Lv.14 · 提前读完整场比赛 · 回合间指令 +35% 基础命中 +1.2% 闪避 +1%",r=>({corner:.35*r,prep:.012*r,evade:.01*r}),{lv:14}),
 SKX("lb_book",1,5,"lb_three",["iq","counter"],"lopburi","华富里教本","Lv.22 · 宗师级 · 回合间指令 +45% 基础命中 +1.6% 反击 +3%",r=>({corner:.45*r,prep:.016*r,ctr:.03*r}),{lv:22}),
 SKX("lb_fold",2,4,"lb_tiger",["kick","power"],"lopburi","以脚抚脸","Lv.14 · 子招，抢在对手出拳前蹬脸 · 腿命中 +3% 腿得分 +10% 闪避 +1.5%",r=>({hit:{kick:.03*r},pts:{kick:.1*r},evade:.015*r}),{lv:14}),
 SKX("lb_circle",2,5,"lb_fold",["foot","kick"],"lopburi","华富里外围","Lv.22 · 宗师级 · 腿命中 +4% 腿威力 +12% 闪避 +2% 反击 +3%",r=>({hit:{kick:.04*r},dmg:{kick:.12*r},evade:.02*r,ctr:.03*r}),{lv:22}));
SKILLS.ploy=[
 SKX("kr_swing",0,0,null,["punch"],"korat","甩水牛拳","大幅摆动的重拳 · 拳威力 +12% 拳得分 +5%",r=>({dmg:{punch:.12*r},pts:{punch:.05*r}})),
 SKX("kr_hook",0,1,"kr_swing",["punch","power"],"korat","呵叻重拳","对手一露空就再甩一拳 · 拳威力 +8% 拳命中 +1.5%",r=>({dmg:{punch:.08*r},hit:{punch:.015*r}})),
 SKX("p_iron",0,2,"kr_swing",["dur"],"korat","呵叻铁臂","被动 · 所有训练疲劳 −6%",r=>({}),{passive:1,px:r=>({fatAll:.06*r})}),
 SKX("kr_buffalo",0,3,"kr_hook",["punch","power"],"korat","白水牛撞柱","带着重拳冲进去 · 拳命中 +3% 拳威力 +12% 拳得分 +6%",r=>({hit:{punch:.03*r},dmg:{punch:.12*r},pts:{punch:.06*r}})),
 SKX("kr_thunder",0,4,"kr_buffalo",["punch","speed"],"korat","举起须弥山","Lv.14 · 母招，低身躲拳，反击下巴 · 拳威力 +15% 拳命中 +4%",r=>({dmg:{punch:.15*r},hit:{punch:.04*r}}),{lv:14}),
 SKX("kr_genius",0,5,"kr_thunder",["punch","iq"],"korat","不败天才","Lv.22 · 宗师级 · 拳威力 +12% 拳命中 +3% 体力低时命中 +4% 反击 +3%",r=>({dmg:{punch:.12*r},hit:{punch:.03*r},clutch:.04*r,ctr:.03*r}),{lv:22}),
 SKX("kr_knee",1,0,null,["kick"],"korat","断颈踢","呵叻流踢颈 · 腿命中 +3% 腿得分 +8%",r=>({hit:{kick:.03*r},pts:{kick:.08*r}})),
 SKX("kr_sweep",1,1,"kr_knee",["kick","foot"],"korat","斜撑柱","子招，手臂挡踢，蹬支撑腿 · 腿命中 +2% 腿威力 +8%",r=>({hit:{kick:.02*r},dmg:{kick:.08*r}})),
 SKX("p_cold",1,2,"kr_knee",["comp"],"korat","冰心","被动 · 输掉时士气损失 −20%",r=>({}),{passive:1,px:r=>({moraleLoss:.2*r})}),
 SKX("kr_clinch",1,3,"kr_sweep",["knee","clinch"],"korat","呵叻箍颈","锁住脖子连续膝击 · 膝威力 +10% 命中 +2%",r=>({dmg:{knee:.1*r},hit:{knee:.02*r}})),
 SKX("kr_neck",1,4,"kr_clinch",["kick","power"],"korat","踢后颈","Lv.14 · 大幅度高踢 · 腿威力 +14% 腿命中 +4% 腿得分 +8%",r=>({dmg:{kick:.14*r},hit:{kick:.04*r},pts:{kick:.08*r}}),{lv:14}),
 SKX("kr_tiger",1,5,"kr_neck",["kick","knee"],"korat","黄金虎摆尾","Lv.22 · 宗师级 · 腿威力 +16% 膝威力 +10% 腿命中 +3%",r=>({dmg:{kick:.16*r,knee:.1*r},hit:{kick:.03*r}}),{lv:22}),
 SKX("captain",2,0,null,["guard"],"korat","缠麻及肘","能挡踢的强壮手臂 · 闪避/防守 +1% 平常心 +1% 内围防守 +0.5",r=>({evade:.01*r,mor:.01*r,clDef:.5*r})),
 SKX("p_read",2,1,"captain",["iq"],"korat","老虎读局","记住对手的所有节奏 · 反击 +3% 闪避 +1%",r=>({ctr:.03*r,evade:.01*r})),
 SKX("p_note",2,2,"captain",["iq"],"korat","野性本能","被动 · 所有比赛EXP +6%",r=>({}),{passive:1,px:r=>({fightXp:.06*r})}),
 SKX("p_wall",2,3,"p_read",["guard","iq"],"korat","罗摩满弓","子招，低身躲开，手臂挡下再反击 · 闪避 +2% 内围防守 +0.8 反击 +3%",r=>({evade:.02*r,clDef:.8*r,ctr:.03*r})),
 SKX("p_sister",2,4,"p_wall",["iq","counter"],"korat","虎影","Lv.14 · 派琳曾经教过的招 · 反击 +5% 回合间指令 +25% 闪避 +1.5%",r=>({ctr:.05*r,corner:.25*r,evade:.015*r}),{lv:14}),
 SKX("p_crown",2,5,"p_sister",["guard","comp"],"korat","虎之王冠","Lv.22 · 宗师级 · 闪避 +3% 内围防守 +1 反击 +5% 体力低时命中 +3%",r=>({evade:.03*r,clDef:1*r,ctr:.05*r,clutch:.03*r}),{lv:22})];
SKILLS.fah=[
 SKX("tiger",0,0,null,["elbow"],"modern","虎肘","肘威力 +12% 命中 +2%",r=>({dmg:{elbow:.12*r},hit:{elbow:.02*r}})),
 SKX("f_cut",0,1,"tiger",["elbow","speed"],"modern","斩天肘","斜向上切的肘 · 肘威力 +8% 肘命中 +1.5%",r=>({dmg:{elbow:.08*r},hit:{elbow:.015*r}})),
 SKX("f_flex",0,2,"tiger",["foot"],"modern","舞者的柔韧","被动 · 所有训练疲劳 −5%",r=>({}),{passive:1,px:r=>({fatAll:.05*r})}),
 SKX("f_storm",0,3,"f_cut",["elbow","clinch"],"modern","肘之风暴","内围连环肘 · 肘威力 +12% 肘命中 +3% 肘得分 +6%",r=>({dmg:{elbow:.12*r},hit:{elbow:.03*r},pts:{elbow:.06*r}})),
 SKX("f_thunder",0,4,"f_storm",["elbow","power"],"modern","惊雷双肘","Lv.14 · 左右肘连绵不断 · 肘威力 +14% 肘命中 +4%",r=>({dmg:{elbow:.14*r},hit:{elbow:.04*r}}),{lv:14}),
 SKX("f_sky",0,5,"f_thunder",["elbow","speed"],"modern","金色天空转身肘","Lv.22 · 宗师级 · 肘威力 +16% 拳威力 +8% 肘命中 +3%",r=>({dmg:{elbow:.16*r,punch:.08*r},hit:{elbow:.03*r}}),{lv:22}),
 SKX("fah_rush",1,0,null,["punch"],"modern","连击风暴","压上去连续出拳 · 拳命中 +2% 拳得分 +8%",r=>({hit:{punch:.02*r},pts:{punch:.08*r}})),
 SKX("f_blitz",1,1,"fah_rush",["punch","stamina"],"modern","一往无前","整回合往前压 · 拳命中 +1.5% 拳得分 +6% 耗体力 −2%",r=>({hit:{punch:.015*r},pts:{punch:.06*r},staSave:.02*r})),
 SKX("reckless",1,2,"fah_rush",["stamina"],"modern","不要命","被动 · 进攻耗体力 −8%",r=>({staSave:.08*r}),{passive:1}),
 SKX("f_tornado",1,3,"f_blitz",["punch","speed"],"modern","狂拳风暴","停不下来的长连击 · 拳命中 +3% 拳威力 +10% 拳得分 +8%",r=>({hit:{punch:.03*r},dmg:{punch:.1*r},pts:{punch:.08*r}})),
 SKX("f_hurricane",1,4,"f_tornado",["punch","stamina"],"modern","飓风之拳","Lv.14 · 整回合猛攻也不会没力 · 拳命中 +4% 拳威力 +12% 耗体力 −3%",r=>({hit:{punch:.04*r},dmg:{punch:.12*r},staSave:.03*r}),{lv:14}),
 SKX("f_heaven",1,5,"f_hurricane",["punch","power"],"modern","塌天直拳","Lv.22 · 宗师级 · 拳威力 +16% 拳命中 +4% 拳得分 +8%",r=>({dmg:{punch:.16*r},hit:{punch:.04*r},pts:{punch:.08*r}}),{lv:22}),
 SKX("grin",2,0,null,["comp"],"modern","嘲笑","体力低于45时命中 +3%",r=>({clutch:.03*r})),
 SKX("f_taunt",2,1,"grin",["iq"],"modern","挑衅引攻","挑衅让对手扑上来 · 反击 +3% 闪避 +1%",r=>({ctr:.03*r,evade:.01*r})),
 SKX("f_party",2,2,"grin",["comp"],"modern","赛后派对","被动 · 所有比赛EXP +6%",r=>({}),{passive:1,px:r=>({fightXp:.06*r})}),
 SKX("f_show",2,3,"f_taunt",["comp","foot"],"modern","表演时间","欢呼越响越燃 · 士气效果 +2% 拳得分 +4% 腿得分 +4% 体力低时命中 +2%",r=>({mor:.02*r,pts:{punch:.04*r,kick:.04*r},clutch:.02*r})),
 SKX("f_smile",2,4,"f_show",["comp","counter"],"modern","微笑防守","Lv.14 · 什么时候都笑着打 · 体力低时命中 +5% 反击 +4% 士气效果 +2%",r=>({clutch:.05*r,ctr:.04*r,mor:.02*r}),{lv:14}),
 SKX("f_star",2,5,"f_smile",["comp","speed"],"modern","留在天上的星星","Lv.22 · 宗师级 · 闪避 +3% 反击 +5% 体力低时命中 +4% 体力恢复 +10%",r=>({evade:.03*r,ctr:.05*r,clutch:.04*r,regen:.1*r}),{lv:22})];
// shared build paths: line 3..5; once a fighter learns one, the other two are closed until reset
const SHARED_SKILLS=[
 SKX("sh_ko1",3,0,null,["power"],"build","每一下都压上体重","KO培养路线 · 拳威力 +5% 腿威力 +4%",r=>({dmg:{punch:.05*r,kick:.04*r}}),{shared:1}),
 SKX("sh_ko2",3,1,"sh_ko1",["power","punch"],"build","速战速决","KO培养路线 · 膝威力 +5% 肘威力 +5% 拳威力 +4%",r=>({dmg:{knee:.05*r,elbow:.05*r,punch:.04*r}}),{shared:1,lv:4}),
 SKX("sh_ko3",3,2,"sh_ko1",["power"],"build","弹簧肌肉","KO培养路线 · 被动 · 训练疲劳 −4%",r=>({}),{shared:1,passive:1,lv:4,px:r=>({fatAll:.04*r})}),
 SKX("sh_ko4",3,3,"sh_ko2",["power","speed"],"build","一击放倒","KO培养路线 · Lv.10 · 拳威力 +10% 肘威力 +6% 膝威力 +6%",r=>({dmg:{punch:.1*r,elbow:.06*r,knee:.06*r}}),{shared:1,lv:10}),
 SKX("sh_tc1",4,0,null,["iq"],"build","漂亮的攻击","点数培养路线 · 拳得分 +5% 腿得分 +5%",r=>({pts:{punch:.05*r,kick:.05*r}}),{shared:1}),
 SKX("sh_tc2",4,1,"sh_tc1",["iq","foot"],"build","弹无虚发","点数培养路线 · 拳命中 +1.5% 腿命中 +1.5%",r=>({hit:{punch:.015*r,kick:.015*r}}),{shared:1,lv:4}),
 SKX("sh_tc3",4,2,"sh_tc1",["iq"],"build","每晚的功课","点数培养路线 · 被动 · 比赛EXP +6%",r=>({}),{shared:1,passive:1,lv:4,px:r=>({fightXp:.06*r})}),
 SKX("sh_tc4",4,3,"sh_tc2",["iq","comp"],"build","掌控每一回合","点数培养路线 · Lv.10 · 膝/肘得分 +6% 回合间指令 +20% 基础命中 +0.6%",r=>({pts:{knee:.06*r,elbow:.06*r},corner:.2*r,prep:.006*r}),{shared:1,lv:10}),
 SKX("sh_ir1",5,0,null,["dur"],"build","全都接下","耐战培养路线 · 内围防守 +0.6 闪避 +0.8%",r=>({clDef:.6*r,evade:.008*r}),{shared:1}),
 SKX("sh_ir2",5,1,"sh_ir1",["stamina","dur"],"build","绵长的呼吸","耐战培养路线 · 回合间恢复 +12% 耗体力 −3%",r=>({regen:.12*r,staSave:.03*r}),{shared:1,lv:4}),
 SKX("sh_ir3",5,2,"sh_ir1",["stamina"],"build","恢复得快","耐战培养路线 · 被动 · 输掉时士气损失 −15% 训练疲劳 −3%",r=>({}),{shared:1,passive:1,lv:4,px:r=>({moraleLoss:.15*r,fatAll:.03*r})}),
 SKX("sh_ir4",5,3,"sh_ir2",["dur","stamina"],"build","绝不倒下","耐战培养路线 · Lv.10 · 体力低时命中 +4% 内围防守 +0.8 体力恢复 +10%",r=>({clutch:.04*r,clDef:.8*r,regen:.1*r}),{shared:1,lv:10})];
/* v1.89 skill roots — generated by tools/skills/gen_roots.py from roots_data.py (edit those, not this block) */
const _rsch=(fid,id)=>((SKILLS[fid]||[]).find(s=>s.id===id)||{}).school;
const SK_ROOTS={"kati":[[{"n":"暴风胫","m":"沉重的胫骨，速战速决"},{"n":"师傅的腿","m":"踢得准，稳稳拿分"}],[{"n":"断骨肘","m":"近身重肘"},{"n":"他绍快拳","m":"用快拳累积点数"}],[{"n":"铁心","m":"越痛越燃"},{"n":"铁防快还","m":"稳稳挡下，立刻还击"}]],"mali":[[{"n":"飞天肘","m":"从远处飞身出肘"},{"n":"内围肘膝","m":"锁颈顶膝，以肘收尾"}],[{"n":"猜也风踢","m":"又快又轻，停不下来的踢"},{"n":"猜也之舞","m":"整场移动也不会没力"}],[{"n":"猜也堡垒","m":"封住所有破绽，绝不丢分"},{"n":"猜也花环","m":"笑着反击"}]],"rin":[[{"n":"剃刀反击","m":"又快又重的反击"},{"n":"虚招之幕","m":"骗她挥空，趁隙反击"}],[{"n":"秘传之书","m":"开钟之前就定好计划"},{"n":"诱饵一手","m":"读懂比赛，马上应对"}],[{"n":"蹬腿之墙","m":"用蹬腿守住距离，漂亮拿分"},{"n":"绕外围","m":"不停绕圈，不让对手站稳"}]],"ploy":[[{"n":"粉碎甩拳","m":"最重的一记甩拳"},{"n":"天才之拳","m":"算准的精确一拳"}],[{"n":"断颈踢","m":"又高又重的踢"},{"n":"呵叻箍颈","m":"锁住脖子就不放手"}],[{"n":"重击还手之墙","m":"稳稳挡下，重重还击"},{"n":"虎胆","m":"静下心，用气势压住对手"}]],"fah":[[{"n":"闪电肘","m":"又快又强的肘"},{"n":"华丽肘","m":"让观众尖叫的漂亮一肘"}],[{"n":"不折突进","m":"从开钟攻到敲钟"},{"n":"疯狂之血","m":"敢对拼，一步不退"}],[{"n":"挑衅之笑","m":"挑衅她出错，再还击"},{"n":"斗志之笑","m":"绝不在观众面前倒下"}]],"build":[[{"n":"速战速决","m":"越快结束越好"},{"n":"又重又扛打","m":"扛得住，所以敢对拼"}],[{"n":"全都是分","m":"把每一下都变成分数"},{"n":"掌控比赛","m":"照角落的计划推进比赛"}],[{"n":"无尽体力","m":"整场都不会没力"},{"n":"打不倒的韧性","m":"什么都扛得下"}]]};
SKILLS.kati.push(SKX("kati_0a1",0,6,"ts_wind",["kick", "power"],_rsch("kati","ts_wind"),"劈天之胫","Lv.26 · 暴风胫 · 扭腰踢躯干 · 腿威力 +14% 腿得分 +6%",r=>({dmg:{kick:0.14*r},pts:{kick:0.06*r}}),{lv:26,br:0,nd:1}));
SKILLS.kati.push(SKX("kati_0a2",0,7,"kati_0a1",["kick"],_rsch("kati","ts_wind"),"岩石胫","被动 · Lv.30 · 腿威力 +3% 耗体力 −1%",r=>({dmg:{kick:0.03*r},staSave:0.01*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.kati.push(SKX("kati_0a3",0,8,"kati_0a2",["kick", "speed"],_rsch("kati","ts_wind"),"开天三连踢","Lv.34 · 暴风胫 · 同一处连踢三下 · 腿命中 +4% 腿威力 +12%",r=>({hit:{kick:0.04*r},dmg:{kick:0.12*r}}),{lv:34,br:0,nd:3}));
SKILLS.kati.push(SKX("kati_0a4",0,9,"kati_0a3",["kick", "elbow"],_rsch("kati","ts_wind"),"胫引肘","被动 · 强化拳肘路线 · Lv.38 · 肘威力 +3% 拳命中 +1%",r=>({dmg:{elbow:0.03*r},hit:{punch:0.01*r}}),{lv:38,br:0,nd:4,passive:1,feed:1}));
SKILLS.kati.push(SKX("kati_0a5",0,10,"kati_0a4",["kick", "power"],_rsch("kati","ts_wind"),"扫台风神","Lv.42 · 传说级 · 全馆期待的一腿 · 腿威力 +20% 腿命中 +5% 腿得分 +8%",r=>({dmg:{kick:0.2*r},hit:{kick:0.05*r},pts:{kick:0.08*r}}),{lv:42,br:0,nd:5}));
SKILLS.kati.push(SKX("kati_0b1",0,6,"ts_wind",["kick", "foot"],_rsch("kati","ts_wind"),"断拍踢","Lv.26 · 师傅的腿 · 抢在对手出招前踢停她 · 腿命中 +4% 腿得分 +10%",r=>({hit:{kick:0.04*r},pts:{kick:0.1*r}}),{lv:26,br:1,nd:1}));
SKILLS.kati.push(SKX("kati_0b2",0,7,"kati_0b1",["kick"],_rsch("kati","ts_wind"),"他绍鹰眼","被动 · Lv.30 · 腿命中 +1.5% 基础命中 +0.4%",r=>({hit:{kick:0.015*r},prep:0.004*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.kati.push(SKX("kati_0b3",0,8,"kati_0b2",["kick", "iq"],_rsch("kati","ts_wind"),"他绍换腿踢","Lv.34 · 师傅的腿 · 换脚用另一条腿踢 · 腿得分 +12% 闪避 +1.5%",r=>({pts:{kick:0.12*r},evade:0.015*r}),{lv:34,br:1,nd:3}));
SKILLS.kati.push(SKX("kati_0b4",0,9,"kati_0b3",["kick", "guard"],_rsch("kati","ts_wind"),"他绍胫距","被动 · 强化铁壁冷静路线 · Lv.38 · 闪避 +1% 内围防守 +0.3",r=>({evade:0.01*r,clDef:0.3*r}),{lv:38,br:1,nd:4,passive:1,feed:2}));
SKILLS.kati.push(SKX("kati_0b5",0,10,"kati_0b4",["kick", "iq"],_rsch("kati","ts_wind"),"绍师傅之胫","Lv.42 · 传说级 · 全照师傅的教本 · 腿命中 +5% 腿得分 +12% 反击 +3%",r=>({hit:{kick:0.05*r},pts:{kick:0.12*r},ctr:0.03*r}),{lv:42,br:1,nd:5}));
SKILLS.kati.push(SKX("kati_1a1",1,6,"ts_trunk",["elbow", "power"],_rsch("kati","ts_trunk"),"希兰卷地","Lv.26 · 断骨肘 · 子招，挡下踢腿转身出肘 · 肘威力 +14% 肘命中 +2%",r=>({dmg:{elbow:0.14*r},hit:{elbow:0.02*r}}),{lv:26,br:0,nd:1}));
SKILLS.kati.push(SKX("kati_1a2",1,7,"kati_1a1",["elbow"],_rsch("kati","ts_trunk"),"铁肘","被动 · Lv.30 · 肘威力 +3% 内围防守 +0.2",r=>({dmg:{elbow:0.03*r},clDef:0.2*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.kati.push(SKX("kati_1a3",1,8,"kati_1a2",["elbow", "clinch"],_rsch("kati","ts_trunk"),"割眉肘","Lv.34 · 断骨肘 · 斜肘划向眉骨 · 肘威力 +12% 肘得分 +10%",r=>({dmg:{elbow:0.12*r},pts:{elbow:0.1*r}}),{lv:34,br:0,nd:3}));
SKILLS.kati.push(SKX("kati_1a4",1,9,"kati_1a3",["elbow", "guard"],_rsch("kati","ts_trunk"),"内围胆量","被动 · 强化铁壁冷静路线 · Lv.38 · 内围防守 +0.4 体力低时命中 +1%",r=>({clDef:0.4*r,clutch:0.01*r}),{lv:38,br:0,nd:4,passive:1,feed:2}));
SKILLS.kati.push(SKX("kati_1a5",1,10,"kati_1a4",["elbow", "punch"],_rsch("kati","ts_trunk"),"象折肘","Lv.42 · 传说级 · 终结比赛的一肘 · 肘威力 +20% 拳威力 +8% 肘命中 +4%",r=>({dmg:{elbow:0.2*r,punch:0.08*r},hit:{elbow:0.04*r}}),{lv:42,br:0,nd:5}));
SKILLS.kati.push(SKX("kati_1b1",1,6,"ts_trunk",["punch", "speed"],_rsch("kati","ts_trunk"),"闪电刺拳","Lv.26 · 他绍快拳 · 快到眼睛跟不上 · 拳命中 +4% 拳得分 +10%",r=>({hit:{punch:0.04*r},pts:{punch:0.1*r}}),{lv:26,br:1,nd:1}));
SKILLS.kati.push(SKX("kati_1b2",1,7,"kati_1b1",["punch"],_rsch("kati","ts_trunk"),"手快眼快","被动 · Lv.30 · 拳命中 +1.5% 反击 +1%",r=>({hit:{punch:0.015*r},ctr:0.01*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.kati.push(SKX("kati_1b3",1,8,"kati_1b2",["punch", "stamina"],_rsch("kati","ts_trunk"),"五连击","Lv.34 · 他绍快拳 · 不让对手重新站稳的长连击 · 拳威力 +10% 拳得分 +10% 耗体力 −2%",r=>({dmg:{punch:0.1*r},pts:{punch:0.1*r},staSave:0.02*r}),{lv:34,br:1,nd:3}));
SKILLS.kati.push(SKX("kati_1b4",1,9,"kati_1b3",["punch", "kick"],_rsch("kati","ts_trunk"),"拳为腿开路","被动 · 强化胫骨路线 · Lv.38 · 腿命中 +1.5% 腿得分 +4%",r=>({hit:{kick:0.015*r},pts:{kick:0.04*r}}),{lv:38,br:1,nd:4,passive:1,feed:0}));
SKILLS.kati.push(SKX("kati_1b5",1,10,"kati_1b4",["punch", "power"],_rsch("kati","ts_trunk"),"他绍落雷拳","Lv.42 · 传说级 · 响彻全场的一拳 · 拳威力 +18% 拳命中 +4% 拳得分 +8%",r=>({dmg:{punch:0.18*r},hit:{punch:0.04*r},pts:{punch:0.08*r}}),{lv:42,br:1,nd:5}));
SKILLS.kati.push(SKX("kati_2a1",2,6,"ts_fort",["dur", "comp"],_rsch("kati","ts_fort"),"他绍不动架势","Lv.26 · 铁心 · 体力再少也不退 · 体力低时命中 +4% 体力恢复 +10%",r=>({clutch:0.04*r,regen:0.1*r}),{lv:26,br:0,nd:1}));
SKILLS.kati.push(SKX("kati_2a2",2,7,"kati_2a1",["comp"],_rsch("kati","ts_fort"),"诗里猜之魂","被动 · Lv.30 · 士气效果 +1% 体力低时命中 +1%",r=>({mor:0.01*r,clutch:0.01*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.kati.push(SKX("kati_2a3",2,8,"kati_2a2",["stamina", "dur"],_rsch("kati","ts_fort"),"他绍再起","Lv.34 · 铁心 · 比倒下前更强地站起来 · 体力恢复 +15% 体力低时命中 +3% 耗体力 −2%",r=>({regen:0.15*r,clutch:0.03*r,staSave:0.02*r}),{lv:34,br:0,nd:3}));
SKILLS.kati.push(SKX("kati_2a4",2,9,"kati_2a3",["comp", "kick"],_rsch("kati","ts_fort"),"心撑住腿","被动 · 强化胫骨路线 · Lv.38 · 腿威力 +3%",r=>({dmg:{kick:0.03*r}}),{lv:38,br:0,nd:4,passive:1,feed:0}));
SKILLS.kati.push(SKX("kati_2a5",2,10,"kati_2a4",["comp", "stamina"],_rsch("kati","ts_fort"),"心气过百五","Lv.42 · 传说级 · 最后回合比第1回合更强 · 体力低时命中 +6% 体力恢复 +15% 士气效果 +2%",r=>({clutch:0.06*r,regen:0.15*r,mor:0.02*r}),{lv:42,br:0,nd:5}));
SKILLS.kati.push(SKX("kati_2b1",2,6,"ts_fort",["guard", "counter"],_rsch("kati","ts_fort"),"爪哇掷矛","Lv.26 · 铁防快还 · 母招，踏出外侧反击侧腹 · 反击 +4% 闪避 +1.5%",r=>({ctr:0.04*r,evade:0.015*r}),{lv:26,br:1,nd:1}));
SKILLS.kati.push(SKX("kati_2b2",2,7,"kati_2b1",["guard"],_rsch("kati","ts_fort"),"他绍铁防","被动 · Lv.30 · 闪避 +0.8% 内围防守 +0.2",r=>({evade:0.008*r,clDef:0.2*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.kati.push(SKX("kati_2b3",2,8,"kati_2b2",["guard", "elbow"],_rsch("kati","ts_fort"),"打桩","Lv.34 · 铁防快还 · 母招，竖肘挡腿再还击 · 反击 +3% 反击拳威力 +12% 内围防守 +0.4",r=>({ctr:0.03*r,ctrDmg:0.12*r,clDef:0.4*r}),{lv:34,br:1,nd:3}));
SKILLS.kati.push(SKX("kati_2b4",2,9,"kati_2b3",["guard", "punch"],_rsch("kati","ts_fort"),"防守引拳","被动 · 强化拳肘路线 · Lv.38 · 反击拳威力 +5% 拳命中 +1%",r=>({ctrDmg:0.05*r,hit:{punch:0.01*r}}),{lv:38,br:1,nd:4,passive:1,feed:1}));
SKILLS.kati.push(SKX("kati_2b5",2,10,"kati_2b4",["guard", "iq"],_rsch("kati","ts_fort"),"还天之墙","Lv.42 · 传说级 · 挨的每一下都加倍奉还 · 闪避 +3% 反击 +5% 反击拳威力 +15%",r=>({evade:0.03*r,ctr:0.05*r,ctrDmg:0.15*r}),{lv:42,br:1,nd:5}));
SKILLS.mali.push(SKX("mali_0a1",0,6,"cy_soar",["elbow", "speed"],_rsch("mali","cy_soar"),"电光飞肘","Lv.26 · 飞天肘 · 带着肘飞扑进去 · 肘威力 +14% 肘命中 +2%",r=>({dmg:{elbow:0.14*r},hit:{elbow:0.02*r}}),{lv:26,br:0,nd:1}));
SKILLS.mali.push(SKX("mali_0a2",0,7,"mali_0a1",["elbow"],_rsch("mali","cy_soar"),"猜也弹簧腿","被动 · Lv.30 · 膝威力 +2% 肘威力 +2%",r=>({dmg:{knee:0.02*r,elbow:0.02*r}}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.mali.push(SKX("mali_0a3",0,8,"mali_0a2",["elbow", "foot"],_rsch("mali","cy_soar"),"空中转身肘","Lv.34 · 飞天肘 · 人在半空转身出肘 · 肘威力 +12% 肘得分 +10%",r=>({dmg:{elbow:0.12*r},pts:{elbow:0.1*r}}),{lv:34,br:0,nd:3}));
SKILLS.mali.push(SKX("mali_0a4",0,9,"mali_0a3",["elbow", "kick"],_rsch("mali","cy_soar"),"猜也飞踢","被动 · 强化踢击速度路线 · Lv.38 · 腿命中 +1.5% 腿威力 +2%",r=>({hit:{kick:0.015*r},dmg:{kick:0.02*r}}),{lv:38,br:0,nd:4,passive:1,feed:1}));
SKILLS.mali.push(SKX("mali_0a5",0,10,"mali_0a4",["elbow", "knee"],_rsch("mali","cy_soar"),"迦楼罗之肘","Lv.42 · 传说级 · 小小身体里最重的一肘 · 肘威力 +20% 膝威力 +10% 肘命中 +3%",r=>({dmg:{elbow:0.2*r,knee:0.1*r},hit:{elbow:0.03*r}}),{lv:42,br:0,nd:5}));
SKILLS.mali.push(SKX("mali_0b1",0,6,"cy_soar",["knee", "clinch"],_rsch("mali","cy_soar"),"猜也箍颈膝","Lv.26 · 内围肘膝 · 锁颈直膝 · 膝威力 +14% 内围防守 +0.3",r=>({dmg:{knee:0.14*r},clDef:0.3*r}),{lv:26,br:1,nd:1}));
SKILLS.mali.push(SKX("mali_0b2",0,7,"mali_0b1",["clinch"],_rsch("mali","cy_soar"),"猜也硬颈","被动 · Lv.30 · 内围防守 +0.3 膝命中 +1%",r=>({clDef:0.3*r,hit:{knee:0.01*r}}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.mali.push(SKX("mali_0b3",0,8,"mali_0b2",["knee", "elbow"],_rsch("mali","cy_soar"),"由膝转肘","Lv.34 · 内围肘膝 · 膝开路，肘追击 · 膝威力 +10% 肘威力 +8% 膝得分 +8%",r=>({dmg:{knee:0.1*r,elbow:0.08*r},pts:{knee:0.08*r}}),{lv:34,br:1,nd:3}));
SKILLS.mali.push(SKX("mali_0b4",0,9,"mali_0b3",["clinch", "guard"],_rsch("mali","cy_soar"),"内围之门","被动 · 强化防守路线 · Lv.38 · 内围防守 +0.3 闪避 +0.8%",r=>({clDef:0.3*r,evade:0.008*r}),{lv:38,br:1,nd:4,passive:1,feed:2}));
SKILLS.mali.push(SKX("mali_0b5",0,10,"mali_0b4",["knee", "elbow"],_rsch("mali","cy_soar"),"爱罗婆多双折颈","Lv.42 · 传说级 · 两拍把脖子拉下来 · 膝威力 +16% 肘威力 +12% 膝命中 +3%",r=>({dmg:{knee:0.16*r,elbow:0.12*r},hit:{knee:0.03*r}}),{lv:42,br:1,nd:5}));
SKILLS.mali.push(SKX("mali_1a1",1,6,"cy_gale",["kick", "speed"],_rsch("mali","cy_gale"),"落叶风踢","Lv.26 · 猜也风踢 · 轻，却从不落空 · 腿命中 +4% 腿威力 +10%",r=>({hit:{kick:0.04*r},dmg:{kick:0.1*r}}),{lv:26,br:0,nd:1}));
SKILLS.mali.push(SKX("mali_1a2",1,7,"mali_1a1",["foot"],_rsch("mali","cy_gale"),"猜也风步","被动 · Lv.30 · 闪避 +0.8% 耗体力 −1%",r=>({evade:0.008*r,staSave:0.01*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.mali.push(SKX("mali_1a3",1,8,"mali_1a2",["kick", "foot"],_rsch("mali","cy_gale"),"茉莉绽放踢","Lv.34 · 猜也风踢 · 踢开防守，让裁判看清楚 · 腿得分 +12% 腿命中 +3%",r=>({pts:{kick:0.12*r},hit:{kick:0.03*r}}),{lv:34,br:0,nd:3}));
SKILLS.mali.push(SKX("mali_1a4",1,9,"mali_1a3",["foot", "guard"],_rsch("mali","cy_gale"),"猜也风闪","被动 · 强化防守路线 · Lv.38 · 闪避 +1.2%",r=>({evade:0.012*r}),{lv:38,br:0,nd:4,passive:1,feed:2}));
SKILLS.mali.push(SKX("mali_1a5",1,10,"mali_1a4",["kick", "speed"],_rsch("mali","cy_gale"),"茉莉风暴","Lv.42 · 传说级 · 让对手追不上的连环踢 · 腿威力 +16% 腿命中 +5% 闪避 +2%",r=>({dmg:{kick:0.16*r},hit:{kick:0.05*r},evade:0.02*r}),{lv:42,br:0,nd:5}));
SKILLS.mali.push(SKX("mali_1b1",1,6,"cy_gale",["foot", "stamina"],_rsch("mali","cy_gale"),"快三步","Lv.26 · 猜也之舞 · 三步行加快一倍 · 体力恢复 +15% 闪避 +1.5%",r=>({regen:0.15*r,evade:0.015*r}),{lv:26,br:1,nd:1}));
SKILLS.mali.push(SKX("mali_1b2",1,7,"mali_1b1",["stamina"],_rsch("mali","cy_gale"),"猜也长息","被动 · Lv.30 · 体力恢复 +5% 耗体力 −1%",r=>({regen:0.05*r,staSave:0.01*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.mali.push(SKX("mali_1b3",1,8,"mali_1b2",["foot", "kick"],_rsch("mali","cy_gale"),"猜也舞攻","Lv.34 · 猜也之舞 · 以舞迷惑再攻进去 · 腿得分 +8% 体力恢复 +10% 士气效果 +1%",r=>({pts:{kick:0.08*r},regen:0.1*r,mor:0.01*r}),{lv:34,br:1,nd:3}));
SKILLS.mali.push(SKX("mali_1b4",1,9,"mali_1b3",["stamina", "elbow"],_rsch("mali","cy_gale"),"蓄力转肘","被动 · 强化肘击路线 · Lv.38 · 肘威力 +3%",r=>({dmg:{elbow:0.03*r}}),{lv:38,br:1,nd:4,passive:1,feed:0}));
SKILLS.mali.push(SKX("mali_1b5",1,10,"mali_1b4",["foot", "stamina"],_rsch("mali","cy_gale"),"猜也战舞","Lv.42 · 传说级 · 美得像舞台的泰拳 · 体力恢复 +20% 闪避 +2.5% 耗体力 −3%",r=>({regen:0.2*r,evade:0.025*r,staSave:0.03*r}),{lv:42,br:1,nd:5}));
SKILLS.mali.push(SKX("mali_2a1",2,6,"cy_meru",["guard", "dur"],_rsch("mali","cy_meru"),"三重防守","Lv.26 · 猜也堡垒 · 叠了三层的防守 · 内围防守 +0.6 闪避 +1.5%",r=>({clDef:0.6*r,evade:0.015*r}),{lv:26,br:0,nd:1}));
SKILLS.mali.push(SKX("mali_2a2",2,7,"mali_2a1",["guard"],_rsch("mali","cy_meru"),"猜也金刚柱","被动 · Lv.30 · 内围防守 +0.3 体力恢复 +3%",r=>({clDef:0.3*r,regen:0.03*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.mali.push(SKX("mali_2a3",2,8,"mali_2a2",["guard", "elbow"],_rsch("mali","cy_meru"),"伊瑙刺剑","Lv.34 · 猜也堡垒 · 母招，拨拳，肘击侧腹 · 反击 +3% 反击拳威力 +10% 内围防守 +0.4",r=>({ctr:0.03*r,ctrDmg:0.1*r,clDef:0.4*r}),{lv:34,br:0,nd:3}));
SKILLS.mali.push(SKX("mali_2a4",2,9,"mali_2a3",["guard", "elbow"],_rsch("mali","cy_meru"),"堡垒引肘","被动 · 强化肘击路线 · Lv.38 · 肘命中 +1.5% 反击拳威力 +3%",r=>({hit:{elbow:0.015*r},ctrDmg:0.03*r}),{lv:38,br:0,nd:4,passive:1,feed:0}));
SKILLS.mali.push(SKX("mali_2a5",2,10,"mali_2a4",["guard", "dur"],_rsch("mali","cy_meru"),"须弥山巅","Lv.42 · 传说级 · 撼不动的山 · 内围防守 +1 闪避 +3% 体力恢复 +10%",r=>({clDef:1*r,evade:0.03*r,regen:0.1*r}),{lv:42,br:0,nd:5}));
SKILLS.mali.push(SKX("mali_2b1",2,6,"cy_meru",["comp", "counter"],_rsch("mali","cy_meru"),"花环反击","Lv.26 · 猜也花环 · 对她笑一笑再还击 · 反击 +4% 士气效果 +1%",r=>({ctr:0.04*r,mor:0.01*r}),{lv:26,br:1,nd:1}));
SKILLS.mali.push(SKX("mali_2b2",2,7,"mali_2b1",["comp"],_rsch("mali","cy_meru"),"大象之心","被动 · Lv.30 · 体力低时命中 +1.5% 士气效果 +0.5%",r=>({clutch:0.015*r,mor:0.005*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.mali.push(SKX("mali_2b3",2,8,"mali_2b2",["comp", "dur"],_rsch("mali","cy_meru"),"初绽茉莉","Lv.34 · 猜也花环 · 还笑得出来就打得下去 · 体力低时命中 +4% 体力恢复 +10%",r=>({clutch:0.04*r,regen:0.1*r}),{lv:34,br:1,nd:3}));
SKILLS.mali.push(SKX("mali_2b4",2,9,"mali_2b3",["comp", "foot"],_rsch("mali","cy_meru"),"猜也轻步","被动 · 强化踢击速度路线 · Lv.38 · 腿命中 +1% 体力恢复 +3%",r=>({hit:{kick:0.01*r},regen:0.03*r}),{lv:38,br:1,nd:4,passive:1,feed:1}));
SKILLS.mali.push(SKX("mali_2b5",2,10,"mali_2b4",["comp", "stamina"],_rsch("mali","cy_meru"),"黄金茉莉","Lv.42 · 传说级 · 越到后面越耀眼 · 体力低时命中 +5% 反击 +4% 士气效果 +2%",r=>({clutch:0.05*r,ctr:0.04*r,mor:0.02*r}),{lv:42,br:1,nd:5}));
SKILLS.rin.push(SKX("rin_0a1",0,6,"lb_proof",["counter", "speed"],_rsch("rin","lb_proof"),"截先反击","Lv.26 · 剃刀反击 · 在对手踏完节奏前还击 · 反击 +4% 反击拳威力 +12%",r=>({ctr:0.04*r,ctrDmg:0.12*r}),{lv:26,br:0,nd:1}));
SKILLS.rin.push(SKX("rin_0a2",0,7,"rin_0a1",["counter"],_rsch("rin","lb_proof"),"半秒时机","被动 · Lv.30 · 反击 +1.2%",r=>({ctr:0.012*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.rin.push(SKX("rin_0a3",0,8,"rin_0a2",["counter", "punch"],_rsch("rin","lb_proof"),"双重刺剑","Lv.34 · 剃刀反击 · 连续两记反击直拳 · 反击拳威力 +16% 拳命中 +2%",r=>({ctrDmg:0.16*r,hit:{punch:0.02*r}}),{lv:34,br:0,nd:3}));
SKILLS.rin.push(SKX("rin_0a4",0,9,"rin_0a3",["counter", "iq"],_rsch("rin","lb_proof"),"反击手的记忆","被动 · 强化读局路线 · Lv.38 · 回合间指令 +8% 基础命中 +0.3%",r=>({corner:0.08*r,prep:0.003*r}),{lv:38,br:0,nd:4,passive:1,feed:1}));
SKILLS.rin.push(SKX("rin_0a5",0,10,"rin_0a4",["counter", "iq"],_rsch("rin","lb_proof"),"反击教本","Lv.42 · 传说级 · 已证明任何攻击都能还手 · 反击 +6% 反击拳威力 +22% 拳命中 +3%",r=>({ctr:0.06*r,ctrDmg:0.22*r,hit:{punch:0.03*r}}),{lv:42,br:0,nd:5}));
SKILLS.rin.push(SKX("rin_0b1",0,6,"lb_proof",["counter", "foot"],_rsch("rin","lb_proof"),"飞鸟拨巢","Lv.26 · 虚招之幕 · 母招，踏入内围，拨拳还击 · 闪避 +2% 反击 +3%",r=>({evade:0.02*r,ctr:0.03*r}),{lv:26,br:1,nd:1}));
SKILLS.rin.push(SKX("rin_0b2",0,7,"rin_0b1",["counter", "guard"],_rsch("rin","lb_proof"),"封隙防守","被动 · Lv.30 · 闪避 +0.8% 内围防守 +0.2",r=>({evade:0.008*r,clDef:0.2*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.rin.push(SKX("rin_0b3",0,8,"rin_0b2",["counter", "knee"],_rsch("rin","lb_proof"),"诱膝","Lv.34 · 虚招之幕 · 引她扑进来，用膝迎接 · 反击 +3% 膝威力 +10%",r=>({ctr:0.03*r,dmg:{knee:0.1*r}}),{lv:34,br:1,nd:3}));
SKILLS.rin.push(SKX("rin_0b4",0,9,"rin_0b3",["counter", "kick"],_rsch("rin","lb_proof"),"华富里闪身蹬","被动 · 强化控距路线 · Lv.38 · 腿命中 +1.5% 腿得分 +3%",r=>({hit:{kick:0.015*r},pts:{kick:0.03*r}}),{lv:38,br:1,nd:4,passive:1,feed:2}));
SKILLS.rin.push(SKX("rin_0b5",0,10,"rin_0b4",["counter", "speed"],_rsch("rin","lb_proof"),"华富里之影","Lv.42 · 传说级 · 对手只打得到影子 · 闪避 +3% 反击 +5% 反击拳威力 +12%",r=>({evade:0.03*r,ctr:0.05*r,ctrDmg:0.12*r}),{lv:42,br:1,nd:5}));
SKILLS.rin.push(SKX("rin_1a1",1,6,"lb_book",["iq", "comp"],_rsch("rin","lb_book"),"第1回合定式","Lv.26 · 秘传之书 · 从第1回合就看穿她 · 回合间指令 +30% 基础命中 +1%",r=>({corner:0.3*r,prep:0.01*r}),{lv:26,br:0,nd:1}));
SKILLS.rin.push(SKX("rin_1a2",1,7,"rin_1a1",["iq"],_rsch("rin","lb_book"),"选手的记忆","被动 · Lv.30 · 基础命中 +0.4% 回合间指令 +5%",r=>({prep:0.004*r,corner:0.05*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.rin.push(SKX("rin_1a3",1,8,"rin_1a2",["iq", "foot"],_rsch("rin","lb_book"),"困住王棋","Lv.34 · 秘传之书 · 把对手逼进角落 · 回合间指令 +25% 闪避 +1.5% 反击 +2%",r=>({corner:0.25*r,evade:0.015*r,ctr:0.02*r}),{lv:34,br:0,nd:3}));
SKILLS.rin.push(SKX("rin_1a4",1,9,"rin_1a3",["iq", "kick"],_rsch("rin","lb_book"),"距离计算","被动 · 强化控距路线 · Lv.38 · 腿命中 +1.5% 闪避 +0.6%",r=>({hit:{kick:0.015*r},evade:0.006*r}),{lv:38,br:0,nd:4,passive:1,feed:2}));
SKILLS.rin.push(SKX("rin_1a5",1,10,"rin_1a4",["iq", "comp"],_rsch("rin","lb_book"),"将死","Lv.42 · 传说级 · 在笔记里早就赢了 · 回合间指令 +50% 基础命中 +1.8% 反击 +3%",r=>({corner:0.5*r,prep:0.018*r,ctr:0.03*r}),{lv:42,br:0,nd:5}));
SKILLS.rin.push(SKX("rin_1b1",1,6,"lb_book",["iq", "counter"],_rsch("rin","lb_book"),"双重虚招","Lv.26 · 诱饵一手 · 虚招里再藏虚招 · 反击 +3% 闪避 +1.5% 回合间指令 +10%",r=>({ctr:0.03*r,evade:0.015*r,corner:0.1*r}),{lv:26,br:1,nd:1}));
SKILLS.rin.push(SKX("rin_1b2",1,7,"rin_1b1",["iq"],_rsch("rin","lb_book"),"华富里利眼","被动 · Lv.30 · 反击 +0.8% 基础命中 +0.2%",r=>({ctr:0.008*r,prep:0.002*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.rin.push(SKX("rin_1b3",1,8,"rin_1b2",["iq", "counter"],_rsch("rin","lb_book"),"华富里之计","Lv.34 · 诱饵一手 · 露出破绽再收网 · 反击拳威力 +14% 反击 +3%",r=>({ctrDmg:0.14*r,ctr:0.03*r}),{lv:34,br:1,nd:3}));
SKILLS.rin.push(SKX("rin_1b4",1,9,"rin_1b3",["iq", "counter"],_rsch("rin","lb_book"),"华富里读反击","被动 · 强化反击路线 · Lv.38 · 反击 +1.2% 反击拳威力 +3%",r=>({ctr:0.012*r,ctrDmg:0.03*r}),{lv:38,br:1,nd:4,passive:1,feed:0}));
SKILLS.rin.push(SKX("rin_1b5",1,10,"rin_1b4",["iq", "comp"],_rsch("rin","lb_book"),"拳台上的泰国象棋","Lv.42 · 传说级 · 看到五步之后 · 回合间指令 +35% 反击 +5% 反击拳威力 +10%",r=>({corner:0.35*r,ctr:0.05*r,ctrDmg:0.1*r}),{lv:42,br:1,nd:5}));
SKILLS.rin.push(SKX("rin_2a1",2,6,"lb_circle",["kick", "foot"],_rsch("rin","lb_circle"),"断路蹬","Lv.26 · 蹬腿之墙 · 用蹬腿截断前进 · 腿命中 +4% 腿得分 +10%",r=>({hit:{kick:0.04*r},pts:{kick:0.1*r}}),{lv:26,br:0,nd:1}));
SKILLS.rin.push(SKX("rin_2a2",2,7,"rin_2a1",["kick"],_rsch("rin","lb_circle"),"长腿控台","被动 · Lv.30 · 闪避 +0.8% 腿得分 +2%",r=>({evade:0.008*r,pts:{kick:0.02*r}}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.rin.push(SKX("rin_2a3",2,8,"rin_2a2",["kick", "power"],_rsch("rin","lb_circle"),"华富里飞蹬","Lv.34 · 蹬腿之墙 · 全力飞身蹬 · 腿威力 +14% 腿命中 +2%",r=>({dmg:{kick:0.14*r},hit:{kick:0.02*r}}),{lv:34,br:0,nd:3}));
SKILLS.rin.push(SKX("rin_2a4",2,9,"rin_2a3",["kick", "counter"],_rsch("rin","lb_circle"),"华富里反击距离","被动 · 强化反击路线 · Lv.38 · 反击 +1% 反击拳威力 +3%",r=>({ctr:0.01*r,ctrDmg:0.03*r}),{lv:38,br:0,nd:4,passive:1,feed:0}));
SKILLS.rin.push(SKX("rin_2a5",2,10,"rin_2a4",["kick", "foot"],_rsch("rin","lb_circle"),"华富里城门","Lv.42 · 传说级 · 谁都越不过的蹬腿 · 腿命中 +5% 腿得分 +12% 闪避 +2%",r=>({hit:{kick:0.05*r},pts:{kick:0.12*r},evade:0.02*r}),{lv:42,br:0,nd:5}));
SKILLS.rin.push(SKX("rin_2b1",2,6,"lb_circle",["foot", "speed"],_rsch("rin","lb_circle"),"左绕闪避","Lv.26 · 绕外围 · 绕开重拳 · 闪避 +2.5% 耗体力 −2%",r=>({evade:0.025*r,staSave:0.02*r}),{lv:26,br:1,nd:1}));
SKILLS.rin.push(SKX("rin_2b2",2,7,"rin_2b1",["foot"],_rsch("rin","lb_circle"),"省力步法","被动 · Lv.30 · 耗体力 −1.5%",r=>({staSave:0.015*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.rin.push(SKX("rin_2b3",2,8,"rin_2b2",["foot", "kick"],_rsch("rin","lb_circle"),"毗楼博回首","Lv.34 · 绕外围 · 母招，躲开踢腿，脚跟还击大腿 · 腿威力 +10% 闪避 +1.5% 反击 +2%",r=>({dmg:{kick:0.1*r},evade:0.015*r,ctr:0.02*r}),{lv:34,br:1,nd:3}));
SKILLS.rin.push(SKX("rin_2b4",2,9,"rin_2b3",["foot", "iq"],_rsch("rin","lb_circle"),"安全距离","被动 · 强化读局路线 · Lv.38 · 回合间指令 +8% 基础命中 +0.2%",r=>({corner:0.08*r,prep:0.002*r}),{lv:38,br:1,nd:4,passive:1,feed:1}));
SKILLS.rin.push(SKX("rin_2b5",2,10,"rin_2b4",["foot", "speed"],_rsch("rin","lb_circle"),"华富里圆舞","Lv.42 · 传说级 · 绕到对手头晕 · 闪避 +3.5% 耗体力 −3% 腿命中 +3%",r=>({evade:0.035*r,staSave:0.03*r,hit:{kick:0.03*r}}),{lv:42,br:1,nd:5}));
SKILLS.ploy.push(SKX("ploy_0a1",0,6,"kr_genius",["punch", "power"],_rsch("ploy","kr_genius"),"水牛三连甩","Lv.26 · 粉碎甩拳 · 连续三记甩拳 · 拳威力 +14% 拳得分 +6%",r=>({dmg:{punch:0.14*r},pts:{punch:0.06*r}}),{lv:26,br:0,nd:1}));
SKILLS.ploy.push(SKX("ploy_0a2",0,7,"ploy_0a1",["punch"],_rsch("ploy","kr_genius"),"呵叻之肩","被动 · Lv.30 · 拳威力 +3%",r=>({dmg:{punch:0.03*r}}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.ploy.push(SKX("ploy_0a3",0,8,"ploy_0a2",["punch", "speed"],_rsch("ploy","kr_genius"),"甩向后颈","Lv.34 · 粉碎甩拳 · 朝后颈甩过去 · 拳威力 +14% 拳命中 +3%",r=>({dmg:{punch:0.14*r},hit:{punch:0.03*r}}),{lv:34,br:0,nd:3}));
SKILLS.ploy.push(SKX("ploy_0a4",0,9,"ploy_0a3",["punch", "kick"],_rsch("ploy","kr_genius"),"拳开颈门","被动 · 强化斩首高踢路线 · Lv.38 · 腿威力 +2.5% 腿命中 +1%",r=>({dmg:{kick:0.025*r},hit:{kick:0.01*r}}),{lv:38,br:0,nd:4,passive:1,feed:1}));
SKILLS.ploy.push(SKX("ploy_0a5",0,10,"ploy_0a4",["punch", "power"],_rsch("ploy","kr_genius"),"白水牛碎柱","Lv.42 · 传说级 · 让呵叻扬名的拳头 · 拳威力 +22% 拳命中 +3% 拳得分 +6%",r=>({dmg:{punch:0.22*r},hit:{punch:0.03*r},pts:{punch:0.06*r}}),{lv:42,br:0,nd:5}));
SKILLS.ploy.push(SKX("ploy_0b1",0,6,"kr_genius",["punch", "iq"],_rsch("ploy","kr_genius"),"呵叻决胜拳","Lv.26 · 天才之拳 · 一拳定胜负 · 拳命中 +4% 拳得分 +10%",r=>({hit:{punch:0.04*r},pts:{punch:0.1*r}}),{lv:26,br:1,nd:1}));
SKILLS.ploy.push(SKX("ploy_0b2",0,7,"ploy_0b1",["punch"],_rsch("ploy","kr_genius"),"沉稳重拳","被动 · Lv.30 · 拳命中 +1.2% 基础命中 +0.2%",r=>({hit:{punch:0.012*r},prep:0.002*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.ploy.push(SKX("ploy_0b3",0,8,"ploy_0b2",["punch", "counter"],_rsch("ploy","kr_genius"),"甩拳反击","Lv.34 · 天才之拳 · 用甩拳还击 · 反击 +3% 反击拳威力 +12%",r=>({ctr:0.03*r,ctrDmg:0.12*r}),{lv:34,br:1,nd:3}));
SKILLS.ploy.push(SKX("ploy_0b4",0,9,"ploy_0b3",["punch", "iq"],_rsch("ploy","kr_genius"),"重反击","被动 · 强化虎壁路线 · Lv.38 · 反击 +1% 回合间指令 +5%",r=>({ctr:0.01*r,corner:0.05*r}),{lv:38,br:1,nd:4,passive:1,feed:2}));
SKILLS.ploy.push(SKX("ploy_0b5",0,10,"ploy_0b4",["punch", "iq"],_rsch("ploy","kr_genius"),"不败之才","Lv.42 · 传说级 · 不知败为何物的拳头 · 拳命中 +5% 拳威力 +14% 反击 +3%",r=>({hit:{punch:0.05*r},dmg:{punch:0.14*r},ctr:0.03*r}),{lv:42,br:1,nd:5}));
SKILLS.ploy.push(SKX("ploy_1a1",1,6,"kr_tiger",["kick", "power"],_rsch("ploy","kr_tiger"),"左右踢颈","Lv.26 · 斩首高踢 · 左右轮流踢后颈 · 腿威力 +14% 腿命中 +2%",r=>({dmg:{kick:0.14*r},hit:{kick:0.02*r}}),{lv:26,br:0,nd:1}));
SKILLS.ploy.push(SKX("ploy_1a2",1,7,"ploy_1a1",["kick"],_rsch("ploy","kr_tiger"),"呵叻之胫","被动 · Lv.30 · 腿威力 +3%",r=>({dmg:{kick:0.03*r}}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.ploy.push(SKX("ploy_1a3",1,8,"ploy_1a2",["kick", "foot"],_rsch("ploy","kr_tiger"),"回首之鹿","Lv.34 · 斩首高踢 · 子招，侧踢后转身用脚跟 · 腿威力 +12% 腿得分 +10%",r=>({dmg:{kick:0.12*r},pts:{kick:0.1*r}}),{lv:34,br:0,nd:3}));
SKILLS.ploy.push(SKX("ploy_1a4",1,9,"ploy_1a3",["kick", "guard"],_rsch("ploy","kr_tiger"),"护台之胫","被动 · 强化虎壁路线 · Lv.38 · 内围防守 +0.3 闪避 +0.6%",r=>({clDef:0.3*r,evade:0.006*r}),{lv:38,br:0,nd:4,passive:1,feed:2}));
SKILLS.ploy.push(SKX("ploy_1a5",1,10,"ploy_1a4",["kick", "power"],_rsch("ploy","kr_tiger"),"黄金虎一击","Lv.42 · 传说级 · 一脚结束比赛 · 腿威力 +20% 腿命中 +4% 腿得分 +8%",r=>({dmg:{kick:0.2*r},hit:{kick:0.04*r},pts:{kick:0.08*r}}),{lv:42,br:0,nd:5}));
SKILLS.ploy.push(SKX("ploy_1b1",1,6,"kr_tiger",["knee", "clinch"],_rsch("ploy","kr_tiger"),"锁颈斜膝","Lv.26 · 呵叻箍颈 · 锁颈，斜膝顶肋骨 · 膝威力 +14% 内围防守 +0.3",r=>({dmg:{knee:0.14*r},clDef:0.3*r}),{lv:26,br:1,nd:1}));
SKILLS.ploy.push(SKX("ploy_1b2",1,7,"ploy_1b1",["clinch"],_rsch("ploy","kr_tiger"),"铁臂箍颈","被动 · Lv.30 · 内围防守 +0.3 膝命中 +1%",r=>({clDef:0.3*r,hit:{knee:0.01*r}}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.ploy.push(SKX("ploy_1b3",1,8,"ploy_1b2",["knee", "power"],_rsch("ploy","kr_tiger"),"呵叻弯膝","Lv.34 · 呵叻箍颈 · 弯膝撞侧腹 · 膝威力 +14% 膝得分 +8%",r=>({dmg:{knee:0.14*r},pts:{knee:0.08*r}}),{lv:34,br:1,nd:3}));
SKILLS.ploy.push(SKX("ploy_1b4",1,9,"ploy_1b3",["clinch", "punch"],_rsch("ploy","kr_tiger"),"拉颈送拳","被动 · 强化呵叻重拳路线 · Lv.38 · 拳威力 +3%",r=>({dmg:{punch:0.03*r}}),{lv:38,br:1,nd:4,passive:1,feed:0}));
SKILLS.ploy.push(SKX("ploy_1b5",1,10,"ploy_1b4",["knee", "clinch"],_rsch("ploy","kr_tiger"),"虎之箍颈","Lv.42 · 传说级 · 被抓住的人只会耗尽力气 · 膝威力 +20% 内围防守 +0.6 膝命中 +3%",r=>({dmg:{knee:0.2*r},clDef:0.6*r,hit:{knee:0.03*r}}),{lv:42,br:1,nd:5}));
SKILLS.ploy.push(SKX("ploy_2a1",2,6,"p_crown",["guard", "counter"],_rsch("ploy","p_crown"),"高守甩拳","Lv.26 · 重击还手之墙 · 高举防守，甩拳还击 · 反击 +4% 反击拳威力 +10%",r=>({ctr:0.04*r,ctrDmg:0.1*r}),{lv:26,br:0,nd:1}));
SKILLS.ploy.push(SKX("ploy_2a2",2,7,"ploy_2a1",["guard"],_rsch("ploy","p_crown"),"呵叻防守","被动 · Lv.30 · 闪避 +0.8% 内围防守 +0.2",r=>({evade:0.008*r,clDef:0.2*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.ploy.push(SKX("ploy_2a3",2,8,"ploy_2a2",["guard", "power"],_rsch("ploy","p_crown"),"那伽绞尾","Lv.34 · 重击还手之墙 · 母招，抓住来腿，扭转顶膝 · 反击拳威力 +18% 反击 +2%",r=>({ctrDmg:0.18*r,ctr:0.02*r}),{lv:34,br:0,nd:3}));
SKILLS.ploy.push(SKX("ploy_2a4",2,9,"ploy_2a3",["guard", "punch"],_rsch("ploy","p_crown"),"呵叻反击勾拳","被动 · 强化呵叻重拳路线 · Lv.38 · 拳威力 +2% 反击拳威力 +3%",r=>({dmg:{punch:0.02*r},ctrDmg:0.03*r}),{lv:38,br:0,nd:4,passive:1,feed:0}));
SKILLS.ploy.push(SKX("ploy_2a5",2,10,"ploy_2a4",["guard", "comp"],_rsch("ploy","p_crown"),"黄金虎之墙","Lv.42 · 传说级 · 会咬回来的墙 · 闪避 +3% 反击 +5% 反击拳威力 +15%",r=>({evade:0.03*r,ctr:0.05*r,ctrDmg:0.15*r}),{lv:42,br:0,nd:5}));
SKILLS.ploy.push(SKX("ploy_2b1",2,6,"p_crown",["iq", "comp"],_rsch("ploy","p_crown"),"潜伏之虎","Lv.26 · 虎胆 · 第一声钟响就压住对手 · 回合间指令 +30% 基础命中 +1%",r=>({corner:0.3*r,prep:0.01*r}),{lv:26,br:1,nd:1}));
SKILLS.ploy.push(SKX("ploy_2b2",2,7,"ploy_2b1",["iq"],_rsch("ploy","p_crown"),"虎眼","被动 · Lv.30 · 回合间指令 +5% 基础命中 +0.3%",r=>({corner:0.05*r,prep:0.003*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.ploy.push(SKX("ploy_2b3",2,8,"ploy_2b2",["iq", "stamina"],_rsch("ploy","p_crown"),"虎咬","Lv.34 · 虎胆 · 把剩下的力气全押在最后回合 · 回合间指令 +25% 体力低时命中 +3% 体力恢复 +8%",r=>({corner:0.25*r,clutch:0.03*r,regen:0.08*r}),{lv:34,br:1,nd:3}));
SKILLS.ploy.push(SKX("ploy_2b4",2,9,"ploy_2b3",["iq", "kick"],_rsch("ploy","p_crown"),"呵叻踢技","被动 · 强化斩首高踢路线 · Lv.38 · 腿命中 +1.5% 腿得分 +3%",r=>({hit:{kick:0.015*r},pts:{kick:0.03*r}}),{lv:38,br:1,nd:4,passive:1,feed:1}));
SKILLS.ploy.push(SKX("ploy_2b5",2,10,"ploy_2b4",["iq", "comp"],_rsch("ploy","p_crown"),"虎之遗产","Lv.42 · 传说级 · 姐姐一直想看到的东西 · 回合间指令 +45% 基础命中 +1.5% 反击 +4%",r=>({corner:0.45*r,prep:0.015*r,ctr:0.04*r}),{lv:42,br:1,nd:5}));
SKILLS.fah.push(SKX("fah_0a1",0,6,"f_sky",["elbow", "speed"],_rsch("fah","f_sky"),"电光双肘","Lv.26 · 闪电肘 · 快到看得见光的左右肘 · 肘威力 +14% 肘命中 +2%",r=>({dmg:{elbow:0.14*r},hit:{elbow:0.02*r}}),{lv:26,br:0,nd:1}));
SKILLS.fah.push(SKX("fah_0a2",0,7,"fah_0a1",["elbow"],_rsch("fah","f_sky"),"利肘","被动 · Lv.30 · 肘威力 +3%",r=>({dmg:{elbow:0.03*r}}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.fah.push(SKX("fah_0a3",0,8,"fah_0a2",["elbow", "power"],_rsch("fah","f_sky"),"破防肘","Lv.34 · 闪电肘 · 捅穿防守的一肘 · 肘威力 +14% 肘得分 +8%",r=>({dmg:{elbow:0.14*r},pts:{elbow:0.08*r}}),{lv:34,br:0,nd:3}));
SKILLS.fah.push(SKX("fah_0a4",0,9,"fah_0a3",["elbow", "punch"],_rsch("fah","f_sky"),"肘为突进开路","被动 · 强化拼命突进路线 · Lv.38 · 拳威力 +2.5% 耗体力 −0.5%",r=>({dmg:{punch:0.025*r},staSave:0.005*r}),{lv:38,br:0,nd:4,passive:1,feed:1}));
SKILLS.fah.push(SKX("fah_0a5",0,10,"fah_0a4",["elbow", "power"],_rsch("fah","f_sky"),"天打之肘","Lv.42 · 传说级 · 像落雷一样的一肘 · 肘威力 +22% 肘命中 +4%",r=>({dmg:{elbow:0.22*r},hit:{elbow:0.04*r}}),{lv:42,br:0,nd:5}));
SKILLS.fah.push(SKX("fah_0b1",0,6,"f_sky",["elbow", "foot"],_rsch("fah","f_sky"),"转身反肘","Lv.26 · 华丽肘 · 镜头追着跑的转身肘 · 肘得分 +14% 士气效果 +1%",r=>({pts:{elbow:0.14*r},mor:0.01*r}),{lv:26,br:1,nd:1}));
SKILLS.fah.push(SKX("fah_0b2",0,7,"fah_0b1",["elbow"],_rsch("fah","f_sky"),"秀技","被动 · Lv.30 · 肘得分 +3% 士气效果 +0.4%",r=>({pts:{elbow:0.03*r},mor:0.004*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.fah.push(SKX("fah_0b3",0,8,"fah_0b2",["elbow", "foot"],_rsch("fah","f_sky"),"舞肘","Lv.34 · 华丽肘 · 跳舞般移动再出肘 · 闪避 +1.5% 肘威力 +10% 肘得分 +6%",r=>({evade:0.015*r,dmg:{elbow:0.1*r},pts:{elbow:0.06*r}}),{lv:34,br:1,nd:3}));
SKILLS.fah.push(SKX("fah_0b4",0,9,"fah_0b3",["elbow", "comp"],_rsch("fah","f_sky"),"表演时间的笑容","被动 · 强化挑衅笑脸路线 · Lv.38 · 体力低时命中 +1% 士气效果 +0.5%",r=>({clutch:0.01*r,mor:0.005*r}),{lv:38,br:1,nd:4,passive:1,feed:2}));
SKILLS.fah.push(SKX("fah_0b5",0,10,"fah_0b4",["elbow", "comp"],_rsch("fah","f_sky"),"谢幕之肘","Lv.42 · 传说级 · 整个会场都是她的舞台 · 肘得分 +16% 肘威力 +12% 士气效果 +2%",r=>({pts:{elbow:0.16*r},dmg:{elbow:0.12*r},mor:0.02*r}),{lv:42,br:1,nd:5}));
SKILLS.fah.push(SKX("fah_1a1",1,6,"f_heaven",["punch", "stamina"],_rsch("fah","f_heaven"),"七连击","Lv.26 · 不折突进 · 数不清的长连击 · 拳得分 +10% 拳威力 +10% 耗体力 −2%",r=>({pts:{punch:0.1*r},dmg:{punch:0.1*r},staSave:0.02*r}),{lv:26,br:0,nd:1}));
SKILLS.fah.push(SKX("fah_1a2",1,7,"fah_1a1",["stamina"],_rsch("fah","f_heaven"),"铁肺","被动 · Lv.30 · 耗体力 −1.5% 体力恢复 +3%",r=>({staSave:0.015*r,regen:0.03*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.fah.push(SKX("fah_1a3",1,8,"fah_1a2",["punch", "power"],_rsch("fah","f_heaven"),"逼入角落","Lv.34 · 不折突进 · 追到她无路可退 · 拳威力 +16% 拳命中 +2%",r=>({dmg:{punch:0.16*r},hit:{punch:0.02*r}}),{lv:34,br:0,nd:3}));
SKILLS.fah.push(SKX("fah_1a4",1,9,"fah_1a3",["punch", "comp"],_rsch("fah","f_heaven"),"威压突进","被动 · 强化挑衅笑脸路线 · Lv.38 · 体力低时命中 +1% 反击 +0.6%",r=>({clutch:0.01*r,ctr:0.006*r}),{lv:38,br:0,nd:4,passive:1,feed:2}));
SKILLS.fah.push(SKX("fah_1a5",1,10,"fah_1a4",["punch", "stamina"],_rsch("fah","f_heaven"),"狂乱风暴","Lv.42 · 传说级 · 整场猛攻也不会没力 · 拳威力 +18% 拳得分 +10% 耗体力 −4%",r=>({dmg:{punch:0.18*r},pts:{punch:0.1*r},staSave:0.04*r}),{lv:42,br:0,nd:5}));
SKILLS.fah.push(SKX("fah_1b1",1,6,"f_heaven",["punch", "comp"],_rsch("fah","f_heaven"),"拼命一甩","Lv.26 · 疯狂之血 · 把一切赌在一拳上 · 拳威力 +18% 体力低时命中 +2%",r=>({dmg:{punch:0.18*r},clutch:0.02*r}),{lv:26,br:1,nd:1}));
SKILLS.fah.push(SKX("fah_1b2",1,7,"fah_1b1",["comp"],_rsch("fah","f_heaven"),"热血","被动 · Lv.30 · 体力低时命中 +1.2% 拳威力 +1%",r=>({clutch:0.012*r,dmg:{punch:0.01*r}}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.fah.push(SKX("fah_1b3",1,8,"fah_1b2",["punch", "dur"],_rsch("fah","f_heaven"),"沸腾对拼","Lv.34 · 疯狂之血 · 在拳台中央对拼 · 拳威力 +14% 内围防守 +0.3",r=>({dmg:{punch:0.14*r},clDef:0.3*r}),{lv:34,br:1,nd:3}));
SKILLS.fah.push(SKX("fah_1b4",1,9,"fah_1b3",["comp", "elbow"],_rsch("fah","f_heaven"),"不要命的肘","被动 · 强化虎牙肘路线 · Lv.38 · 肘威力 +3%",r=>({dmg:{elbow:0.03*r}}),{lv:38,br:1,nd:4,passive:1,feed:0}));
SKILLS.fah.push(SKX("fah_1b5",1,10,"fah_1b4",["punch", "power"],_rsch("fah","f_heaven"),"裂天之雷","Lv.42 · 传说级 · 没人敢接的拳头 · 拳威力 +24% 拳命中 +3% 体力低时命中 +3%",r=>({dmg:{punch:0.24*r},hit:{punch:0.03*r},clutch:0.03*r}),{lv:42,br:1,nd:5}));
SKILLS.fah.push(SKX("fah_2a1",2,6,"f_star",["comp", "iq"],_rsch("fah","f_star"),"整回合挑衅","Lv.26 · 挑衅之笑 · 笑着挑衅，引她扑进来 · 反击 +4% 闪避 +1.5%",r=>({ctr:0.04*r,evade:0.015*r}),{lv:26,br:0,nd:1}));
SKILLS.fah.push(SKX("fah_2a2",2,7,"fah_2a1",["comp"],_rsch("fah","f_star"),"僵住的笑","被动 · Lv.30 · 士气效果 +0.5% 反击 +0.6%",r=>({mor:0.005*r,ctr:0.006*r}),{lv:30,br:0,nd:2,passive:1}));
SKILLS.fah.push(SKX("fah_2a3",2,8,"fah_2a2",["comp", "counter"],_rsch("fah","f_star"),"指着你反击","Lv.34 · 挑衅之笑 · 指着她，等她扑进来就还击 · 反击 +3% 反击拳威力 +14%",r=>({ctr:0.03*r,ctrDmg:0.14*r}),{lv:34,br:0,nd:3}));
SKILLS.fah.push(SKX("fah_2a4",2,9,"fah_2a3",["comp", "elbow"],_rsch("fah","f_star"),"诱肘","被动 · 强化虎牙肘路线 · Lv.38 · 肘命中 +1.5% 反击拳威力 +2%",r=>({hit:{elbow:0.015*r},ctrDmg:0.02*r}),{lv:38,br:0,nd:4,passive:1,feed:0}));
SKILLS.fah.push(SKX("fah_2a5",2,10,"fah_2a4",["comp", "counter"],_rsch("fah","f_star"),"嘲笑女王","Lv.42 · 传说级 · 一个笑就让对手崩溃 · 反击 +6% 反击拳威力 +16% 闪避 +2%",r=>({ctr:0.06*r,ctrDmg:0.16*r,evade:0.02*r}),{lv:42,br:0,nd:5}));
SKILLS.fah.push(SKX("fah_2b1",2,6,"f_star",["comp", "dur"],_rsch("fah","f_star"),"染血的笑","Lv.26 · 斗志之笑 · 再痛也笑着打 · 体力低时命中 +4% 体力恢复 +10%",r=>({clutch:0.04*r,regen:0.1*r}),{lv:26,br:1,nd:1}));
SKILLS.fah.push(SKX("fah_2b2",2,7,"fah_2b1",["comp"],_rsch("fah","f_star"),"粉丝宠儿","被动 · Lv.30 · 体力低时命中 +1.5%",r=>({clutch:0.015*r}),{lv:30,br:1,nd:2,passive:1}));
SKILLS.fah.push(SKX("fah_2b3",2,8,"fah_2b2",["comp", "stamina"],_rsch("fah","f_star"),"天空之虎再起","Lv.34 · 斗志之笑 · 若无其事地站起来 · 体力恢复 +15% 士气效果 +1.5%",r=>({regen:0.15*r,mor:0.015*r}),{lv:34,br:1,nd:3}));
SKILLS.fah.push(SKX("fah_2b4",2,9,"fah_2b3",["comp", "punch"],_rsch("fah","f_star"),"笑着突进","被动 · 强化拼命突进路线 · Lv.38 · 耗体力 −1% 拳得分 +3%",r=>({staSave:0.01*r,pts:{punch:0.03*r}}),{lv:38,br:1,nd:4,passive:1,feed:1}));
SKILLS.fah.push(SKX("fah_2b5",2,10,"fah_2b4",["comp", "stamina"],_rsch("fah","f_star"),"拳台之星","Lv.42 · 传说级 · 最后回合最耀眼 · 体力低时命中 +6% 体力恢复 +18% 士气效果 +2%",r=>({clutch:0.06*r,regen:0.18*r,mor:0.02*r}),{lv:42,br:1,nd:5}));
SHARED_SKILLS.push(SKX("sh3a1",3,4,"sh_ko4",["power", "punch"],"build","第一拳就见效","Lv.16 · 速战速决 · 开场就是重击 · 拳威力 +10% 腿威力 +6%",r=>({dmg:{punch:0.1*r,kick:0.06*r}}),{lv:16,br:0,nd:1,shared:1}));
SHARED_SKILLS.push(SKX("sh3a2",3,5,"sh3a1",["power"],"build","爆发力","被动 · Lv.20 · 拳威力 +2% 腿威力 +2%",r=>({dmg:{punch:0.02*r,kick:0.02*r}}),{lv:20,br:0,nd:2,passive:1,shared:1}));
SHARED_SKILLS.push(SKX("sh3a3",3,6,"sh3a2",["power", "speed"],"build","收尾连击","Lv.26 · 速战速决 · 混合所有武器的收尾连击 · 拳威力 +10% 肘威力 +8% 膝威力 +8%",r=>({dmg:{punch:0.1*r,elbow:0.08*r,knee:0.08*r}}),{lv:26,br:0,nd:3,shared:1}));
SHARED_SKILLS.push(SKX("sh3a4",3,7,"sh3a3",["power"],"build","全武器威力","被动 · 强化门派路线 · Lv.32 · 拳威力 +1.5% 腿威力 +1.5% 肘威力 +1.5% 膝威力 +1.5%",r=>({dmg:{punch:0.015*r,kick:0.015*r,elbow:0.015*r,knee:0.015*r}}),{lv:32,br:0,nd:4,passive:1,feed:"school",shared:1}));
SHARED_SKILLS.push(SKX("sh3a5",3,8,"sh3a4",["power", "speed"],"build","第1回合KO","Lv.38 · 传说级 · 不用等第2回合 · 拳威力 +16% 腿威力 +10% 拳命中 +2%",r=>({dmg:{punch:0.16*r,kick:0.1*r},hit:{punch:0.02*r}}),{lv:38,br:0,nd:5,shared:1}));
SHARED_SKILLS.push(SKX("sh3b1",3,4,"sh_ko4",["power", "dur"],"build","对拼致胜","Lv.16 · 又重又扛打 · 挨一下，重重还一下 · 拳威力 +8% 内围防守 +0.4",r=>({dmg:{punch:0.08*r},clDef:0.4*r}),{lv:16,br:1,nd:1,shared:1}));
SHARED_SKILLS.push(SKX("sh3b2",3,5,"sh3b1",["dur"],"build","粗骨","被动 · Lv.20 · 内围防守 +0.2 体力低时命中 +0.8%",r=>({clDef:0.2*r,clutch:0.008*r}),{lv:20,br:1,nd:2,passive:1,shared:1}));
SHARED_SKILLS.push(SKX("sh3b3",3,6,"sh3b2",["power", "clinch"],"build","膝肘猛攻","Lv.26 · 又重又扛打 · 内围膝肘齐出 · 膝威力 +12% 肘威力 +12%",r=>({dmg:{knee:0.12*r,elbow:0.12*r}}),{lv:26,br:1,nd:3,shared:1}));
SHARED_SKILLS.push(SKX("sh3b4",3,7,"sh3b3",["power"],"build","全武器命中","被动 · 强化门派路线 · Lv.32 · 拳命中 +0.8% 腿命中 +0.8% 肘命中 +0.8% 膝命中 +0.8%",r=>({hit:{punch:0.008*r,kick:0.008*r,elbow:0.008*r,knee:0.008*r}}),{lv:32,br:1,nd:4,passive:1,feed:"school",shared:1}));
SHARED_SKILLS.push(SKX("sh3b5",3,8,"sh3b4",["power", "dur"],"build","KO战车","Lv.38 · 传说级 · 一旦往前，谁也挡不住 · 拳威力 +12% 膝威力 +10% 内围防守 +0.6",r=>({dmg:{punch:0.12*r,knee:0.1*r},clDef:0.6*r}),{lv:38,br:1,nd:5,shared:1}));
SHARED_SKILLS.push(SKX("sh4a1",4,4,"sh_tc4",["iq", "foot"],"build","每次都漂亮拿分","Lv.16 · 全都是分 · 让裁判看得清楚的攻击 · 拳得分 +8% 腿得分 +8%",r=>({pts:{punch:0.08*r,kick:0.08*r}}),{lv:16,br:0,nd:1,shared:1}));
SHARED_SKILLS.push(SKX("sh4a2",4,5,"sh4a1",["iq"],"build","裁判之眼","被动 · Lv.20 · 腿得分 +2% 拳得分 +2%",r=>({pts:{kick:0.02*r,punch:0.02*r}}),{lv:20,br:0,nd:2,passive:1,shared:1}));
SHARED_SKILLS.push(SKX("sh4a3",4,6,"sh4a2",["iq", "clinch"],"build","内围拿分","Lv.26 · 全都是分 · 用膝和肘拿分 · 膝得分 +10% 肘得分 +10% 内围防守 +0.3",r=>({pts:{knee:0.1*r,elbow:0.1*r},clDef:0.3*r}),{lv:26,br:0,nd:3,shared:1}));
SHARED_SKILLS.push(SKX("sh4a4",4,7,"sh4a3",["iq"],"build","全武器拿分","被动 · 强化门派路线 · Lv.32 · 拳得分 +2% 腿得分 +2% 肘得分 +2% 膝得分 +2%",r=>({pts:{punch:0.02*r,kick:0.02*r,elbow:0.02*r,knee:0.02*r}}),{lv:32,br:0,nd:4,passive:1,feed:"school",shared:1}));
SHARED_SKILLS.push(SKX("sh4a5",4,8,"sh4a4",["iq", "comp"],"build","计分表赢家","Lv.38 · 传说级 · 每回合都完胜 · 拳得分 +12% 腿得分 +12% 基础命中 +1%",r=>({pts:{punch:0.12*r,kick:0.12*r},prep:0.01*r}),{lv:38,br:0,nd:5,shared:1}));
SHARED_SKILLS.push(SKX("sh4b1",4,4,"sh_tc4",["iq", "comp"],"build","照计划推进","Lv.16 · 掌控比赛 · 每回合都照计划走 · 回合间指令 +25% 基础命中 +0.8%",r=>({corner:0.25*r,prep:0.008*r}),{lv:16,br:1,nd:1,shared:1}));
SHARED_SKILLS.push(SKX("sh4b2",4,5,"sh4b1",["iq"],"build","听角落的声音","被动 · Lv.20 · 回合间指令 +6%",r=>({corner:0.06*r}),{lv:20,br:1,nd:2,passive:1,shared:1}));
SHARED_SKILLS.push(SKX("sh4b3",4,6,"sh4b2",["iq", "foot"],"build","回合中修正","Lv.26 · 掌控比赛 · 在回合当中改变计划 · 回合间指令 +20% 闪避 +1.5% 反击 +2%",r=>({corner:0.2*r,evade:0.015*r,ctr:0.02*r}),{lv:26,br:1,nd:3,shared:1}));
SHARED_SKILLS.push(SKX("sh4b4",4,7,"sh4b3",["iq"],"build","全能拳台智商","被动 · 强化门派路线 · Lv.32 · 基础命中 +0.4% 反击 +0.6%",r=>({prep:0.004*r,ctr:0.006*r}),{lv:32,br:1,nd:4,passive:1,feed:"school",shared:1}));
SHARED_SKILLS.push(SKX("sh4b5",4,8,"sh4b4",["iq", "comp"],"build","五回合的主宰","Lv.38 · 传说级 · 五个回合全都由你掌控 · 回合间指令 +40% 基础命中 +1.5% 闪避 +2%",r=>({corner:0.4*r,prep:0.015*r,evade:0.02*r}),{lv:38,br:1,nd:5,shared:1}));
SHARED_SKILLS.push(SKX("sh5a1",5,4,"sh_ir4",["stamina", "dur"],"build","深呼吸","Lv.16 · 无尽体力 · 回合之间调匀呼吸 · 体力恢复 +15% 耗体力 −2%",r=>({regen:0.15*r,staSave:0.02*r}),{lv:16,br:0,nd:1,shared:1}));
SHARED_SKILLS.push(SKX("sh5a2",5,5,"sh5a1",["stamina"],"build","跑者之肺","被动 · Lv.20 · 体力恢复 +4% 耗体力 −0.8%",r=>({regen:0.04*r,staSave:0.008*r}),{lv:20,br:0,nd:2,passive:1,shared:1}));
SHARED_SKILLS.push(SKX("sh5a3",5,6,"sh5a2",["stamina", "foot"],"build","五回合全力","Lv.26 · 无尽体力 · 第5回合和第1回合一样 · 体力恢复 +12% 耗体力 −4%",r=>({regen:0.12*r,staSave:0.04*r}),{lv:26,br:0,nd:3,shared:1}));
SHARED_SKILLS.push(SKX("sh5a4",5,7,"sh5a3",["stamina"],"build","不掉的力气","被动 · 强化门派路线 · Lv.32 · 耗体力 −1% 体力恢复 +3%",r=>({staSave:0.01*r,regen:0.03*r}),{lv:32,br:0,nd:4,passive:1,feed:"school",shared:1}));
SHARED_SKILLS.push(SKX("sh5a5",5,8,"sh5a4",["stamina", "dur"],"build","停不下的引擎","Lv.38 · 传说级 · 打得越久越有利 · 体力恢复 +22% 耗体力 −5%",r=>({regen:0.22*r,staSave:0.05*r}),{lv:38,br:0,nd:5,shared:1}));
SHARED_SKILLS.push(SKX("sh5b1",5,4,"sh_ir4",["dur", "guard"],"build","正面硬接","Lv.16 · 打不倒的韧性 · 重击也不退，接下来 · 内围防守 +0.6 闪避 +1%",r=>({clDef:0.6*r,evade:0.01*r}),{lv:16,br:1,nd:1,shared:1}));
SHARED_SKILLS.push(SKX("sh5b2",5,5,"sh5b1",["dur"],"build","铁皮","被动 · Lv.20 · 内围防守 +0.2 体力低时命中 +0.8%",r=>({clDef:0.2*r,clutch:0.008*r}),{lv:20,br:1,nd:2,passive:1,shared:1}));
SHARED_SKILLS.push(SKX("sh5b3",5,6,"sh5b2",["dur", "comp"],"build","倒了再站","Lv.26 · 打不倒的韧性 · 不管几次都站起来 · 体力低时命中 +4% 体力恢复 +10%",r=>({clutch:0.04*r,regen:0.1*r}),{lv:26,br:1,nd:3,shared:1}));
SHARED_SKILLS.push(SKX("sh5b4",5,7,"sh5b3",["dur"],"build","折不断的心","被动 · 强化门派路线 · Lv.32 · 体力低时命中 +1% 士气效果 +0.5%",r=>({clutch:0.01*r,mor:0.005*r}),{lv:32,br:1,nd:4,passive:1,feed:"school",shared:1}));
SHARED_SKILLS.push(SKX("sh5b5",5,8,"sh5b4",["dur", "guard"],"build","不倒之山","Lv.38 · 传说级 · 谁都推不倒的山 · 内围防守 +1 体力低时命中 +5% 闪避 +2%",r=>({clDef:1*r,clutch:0.05*r,evade:0.02*r}),{lv:38,br:1,nd:5,shared:1}));
/* end v1.89 skill roots */
/* v1.91.166: Baiyok has a tree now (xlove.js) but as a rival she still fights without skills, as she always has — the tree opens when she moves into the camp */
const skInert=f=>!!f&&f.id==="prod_B"&&f.camp!=="player";
const skillList=fid=>(SKILLS[fid]||[]).concat(SKILLS[fid]&&SKILLS[fid][0]&&SKILLS[fid][0].line!=null?SHARED_SKILLS:[]);
const sharedPathOf=f=>{for(const s of SHARED_SKILLS)if((f.skills&&f.skills[s.id])>0)return s.line;return null;};
// v1.83: full skill reset — every point spent comes back so a fighter can move to another line. First reset per fighter is free.
const skPointsSpent=f=>Object.values(f.skills||{}).reduce((a,b)=>a+(b||0),0)+Math.max(0,((f&&f.trLv)||1)-((f&&f.trBase)||1))*TR_COST;
const skResetCost=f=>Math.min(3,f.skReset||0)*10000;
function resetAllSkills(G,id){const f=G.F[id];if(!f||!f.skills)return 0;const n=skPointsSpent(f);if(!n)return 0;f.skills={};if(f.trLv)f.trLv=f.trBase||1;f.sp=(f.sp||0)+n;f.equip=[];f.skReset=(f.skReset||0)+1;return n;}
function resetSharedPath(G,id){const f=G.F[id];if(!f||!f.skills)return false;let n=0;for(const s of SHARED_SKILLS){n+=f.skills[s.id]||0;delete f.skills[s.id];}if(!n)return false;f.sp+=n;if(Array.isArray(f.equip))f.equip=f.equip.filter(k=>!k.startsWith("sh_"));return n;}
// v1.12: a deep bond unlocks each heroine's signature move (bond 60+, player's camp only)
/* v1.87: every girl has two innate traits — the player picks one on the skill page */
const TRAITS={
 kati:[{id:"grit",name:"决心",desc:"每周扎实训练，就会累积比赛当天的加成：命中、闪避、开场体力都上升，最多 +10%"},{id:"surge",name:"第二股劲",desc:"训练效果快15%，但疲劳也多累积5%"}],
 mali:[{id:"flow",name:"如流水般的身手",desc:"对手的攻击难打中15%，但茉莉的命中下降5%"},{id:"wits",name:"特殊机敏",desc:"体力低于45%时，对手的攻击难打中30%"}],
 rin:[{id:"eye",name:"特殊之眼",desc:"反击增加30%，但闪避减少5%"},{id:"lib",name:"会走路的图书馆",desc:"看过对手录像或做过克制训练，攻击命中 +8%、威力 +10%"}],
 fah:[{id:"fury",name:"越痛越危险",desc:"体力越低，攻击命中最多上升15%，威力最多上升20%"},{id:"rock",name:"硬如石头",desc:"被打中时丢分 −40%、伤害 −10%，但攻击威力 −5%"}],
 ploy:[{id:"talent",name:"天生奇才",desc:"训练效果快10%，疲劳累积慢5%"},{id:"tempo",name:"神之时机",desc:"到最后回合，或体力低于50%时，珀洛伊会在比赛中自己改变节奏应对对手，让对手的主要武器难打中，完全看穿比赛"}]};
/* v1.91.458 (Man: the four regional champions must play and build differently from their lineage partners — two hidden powers each,
   same power budget as the main five: every gain has a cost). Spec: claude/sparring-pairs-and-champion-traits.md (names from draft 1) */
const CH_TRAIT_IDS=["baibua","tabtim","chaba","alicia"];
Object.assign(TRAITS,{
 baibua:[{id:"bb_bua",name:"莲花不沉",desc:"每挨一次重击叠1层（最多5层）：每层反击威力 +4%、不易倒地 +3% · 第1回合命中 −6%"},
   {id:"bb_sorry",name:"对不起肘",desc:"每回合1次，对手挥空时必定用肘还击 · 肘暴击 +8% · 拳和腿的得分 −10%"}],
 tabtim:[{id:"tt_calc",name:"步步计算",desc:"每次踢中，命中 +2%、反击 +2%，直到比赛结束（最多16%） · 第1回合命中 −5%"},
   {id:"tt_laugh",name:"一笑抹去败仗",desc:"输了士气不下降，还让拳馆伙伴士气 +3 · 回合间恢复 +10% · 防守 −5%"}],
 chaba:[{id:"cb_unread",name:"读不透",desc:"对手的录像研究和克制训练对她无效 · 对手反击 −15% · 查芭的反击 −10%"},
   {id:"cb_wave",name:"台风登陆",desc:"每场有1个风暴回合：威力 +20%、命中 +10% · 其他回合威力 −4%"}],
 alicia:[{id:"al_spot",name:"聚光灯",desc:"在大舞台（冠军赛、决赛、地区赛、直播）命中 +10%、闪避 +8%、比赛名望 +20% · 在小舞台命中 −6%"},
   {id:"al_grind",name:"一天六小时训练",desc:"训练效果 +8% · 但疲劳多累积10%"}]});
const CH_BIG=["final","champ","region","intl","dream","lab","semi"],CH_SMALL=["exhibition","local","quest"];
/* hit chance multiplier from a champion's hidden power (attacker at, defender df) */
function chTraitHit(F,at,df){let m=1;const k=S=>S.trk!=null?S.trk:1;
  if(at.trait==="bb_bua"&&F.round===1)m*=1-.06;
  if(at.trait==="tt_calc"){if(F.round===1)m*=1-.05;m*=1+Math.min(.16,.02*(at.calcN||0))*k(at);}
  if(at.trait==="cb_wave")m*=F.round===at.waveR?1+.10*k(at):1;
  if(at.trait==="al_spot")m*=CH_BIG.includes(F.tier)?1+.10*k(at):CH_SMALL.includes(F.tier)?1-.06:1;
  if(df.trait==="al_spot"&&CH_BIG.includes(F.tier))m*=1-.08*k(df);
  if(df.trait==="tt_laugh")m*=1.05;
  return m;}
let TRV={flowAtk:.95,flowDef:.85,wits:.7,witsHp:45,eyeDef:1.05,eyeCtr:1.3,lib:1.1,libHit:1.08,furyHit:.15,furyDmg:.2,rockAtk:.95,rockDef:.9,rockPts:.6};
const traitOf=f=>{const L=f&&TRAITS[f.id];if(!L)return null;if(CH_TRAIT_IDS.includes(f.id)&&f.camp!=="player")return null; /* v1.91.458: a champion's hidden powers wake once she is ours — as a rival she fights as before */return L.find(t=>t.id===f.trait)?f.trait:L[0].id;};
/* v1.91.45 (Man): hidden power has 10 levels, 5 skill points each — Lv.3 = the old full strength, then a little more each level (Lv.10 = 135%). Old saves start at Lv.1. Rivals (not in our camp) fight at the old strength */
const TR_MAX=10,TR_COST=5,TR_K=[.6,.8,1,1.1,1.2,1.3,1.4,1.5,1.6,1.7]; /* v1.91.80 (Man): past Lv.3 each level adds 10% (was 5%) — Lv.10 = 170% — so points there are worth about as much as on moves */
const traitLv=f=>clamp(Math.round((f&&f.trLv)||1),1,TR_MAX);
const traitK=f=>!f||f.camp!=="player"?1:TR_K[traitLv(f)-1]*(ownStyle(f)?STY_OWN:1);
const trm=(m,S)=>1+(m-1)*(S&&S.trk!=null?S.trk:1);
const isLvPerk=f=>!!(f&&f.pfx&&f.camp==="player"&&!TRAITS[f.id]&&hasTree(f.id)); /* a joined regional champion's signature perk levels like a hidden power */
function traitBlock(f){if(!f||!TRAITS[f.id]||f.camp!=="player")return "none";if(traitLv(f)>=TR_MAX)return "max";if((f.sp||0)<TR_COST)return "sp";return "";}
function traitUp(G,id){const f=G.F[id];if(traitBlock(f))return false;f.trLv=traitLv(f)+1;f.sp-=TR_COST;return true;}
const SIGNATURE={kati:{name:"诗里猜之魂反肘",desc:"亲密度 ♥ Lv.7以上 · 肘威力 +15% · 体力低时命中再 +3%",fx:{dmg:{elbow:.15},clutch:.03}},
  mali:{name:"茉莉绽放踢",desc:"亲密度 ♥ Lv.7以上 · 腿命中 +3% · 回合间恢复 +15%",fx:{hit:{kick:.03},regen:.15}},
  rin:{name:"胜利方程式",desc:"亲密度 ♥ Lv.7以上 · 回合间指令效果 +30% · 反击 +3%",fx:{corner:.3,ctr:.03}},
  ploy:{name:"虎之壁",desc:"亲密度 ♥ Lv.7以上 · 闪避/防守 +2% · 内围防守 +1",fx:{evade:.02,clDef:1}},
  fah:{name:"雷鸣天空的风暴",desc:"亲密度 ♥ Lv.7以上 · 拳威力 +12% · 耗体力 −6%",fx:{dmg:{punch:.12},staSave:.06}}};
const hasSignature=f=>!!SIGNATURE[f.id]&&f.camp==="player"&&(f.bond||0)>=60;
function skillMods(f){const m={hit:{},pts:{},dmg:{},ctr:0,ctrDmg:0,clutch:0,regen:0,mor:0,evade:0,corner:0,prep:0,clDef:0,staSave:0,sprawl:0,tdTry:0,gnp:0,sub:0};
  if(hasSignature(f)){const e=SIGNATURE[f.id].fx;for(const k in e){if(typeof e[k]==="object")for(const w in e[k])m[k][w]=(m[k][w]||0)+e[k][w];else m[k]+=e[k];}}
  {const T=f.camp==="player"&&TRAITS[f.id]&&TRAITS[f.id][0].fx?TRAITS[f.id].find(t=>t.id===traitOf(f)):null;const e=T?T.fx:f.pfx,pk=T?traitK(f):1;if(e){for(const k in e){if(typeof e[k]==="object")for(const w in e[k])m[k][w]=(m[k][w]||0)+e[k][w]*pk;else m[k]+=e[k]*pk;}}} /* v1.90: a regional champion's own perk */
  if(f.camp==="player"&&typeof sparMoveOf==="function"&&typeof G!=="undefined"&&G){const P=sparMoveOf(G,f.id);if(P){const e=P.fx;for(const k in e){if(typeof e[k]==="object")for(const w in e[k])m[k][w]=(m[k][w]||0)+e[k][w];else m[k]+=e[k];}}} /* v1.91.459: sparring pair move (rapport Lv.3, lineage pairs) */
  const list=skInert(f)?[]:skillList(f.id);if(!list.length||!f.skills)return m;const eq=equipped(f);
  for(const sk of list){if(!sk.passive&&!eq.includes(sk.id))continue;const r=f.skills[sk.id]||0;if(!r)continue;const e=sk.fx(r);
    for(const k in e){if(typeof e[k]==="object")for(const w in e[k])m[k][w]=(m[k][w]||0)+e[k][w];else m[k]+=e[k];}}
  return m;}
const MAX_LV=99; // v1.82.3: level cap lifted (was 10); past Lv.10 each level costs more and raises potential a little
const xpNeed=lvl=>50+lvl*30+Math.max(0,lvl-10)*20;
const lvBeyond=f=>{if(f.lvl>10)f.potential=Math.min(21,(f.potential||14)+.12);};
function gainXP(G,f,x){if(!f.canon)return;if(f.camp==="player"&&G.fac&&G.fac.ring)x=Math.round(x*(1+G.fac.ring*.15));f.xp+=x;f.xpGain=(f.xpGain||0)+x;
  while(f.lvl<MAX_LV&&f.xp>=xpNeed(f.lvl)){f.xp-=xpNeed(f.lvl);f.lvl++;f.sp+=SP_PER_LV(f);lvBeyond(f);if(f.camp==="player"){G.levelUps=G.levelUps||[];G.levelUps.push(f.id);}}}
const skillDef=(fid,sk)=>skillList(fid).find(s=>s.id===sk);
// v1.29: stat requirements scale from each fighter's starting stats, so every line asks for real training
const hasTree=fid=>!!(SKILLS[fid]&&SKILLS[fid][0]&&SKILLS[fid][0].line!=null);
const SP_PER_LV=f=>hasTree(f.id)?3:1;
/* v1.91.73 (Man): a girl who levelled outside our camp (rival/NPC weeks, Ploy's Lv.5 and Fah's Lv.3 start) never got her skill points —
   make sure every skill-tree fighter has earned at least 3 per level beyond Lv.1 (points she already has or spent are kept) */
/* v1.91.80 (Man): every 4 weeks a light record of each opponent's numbers (ovr, punch, kick, knee/elbow, guard, endurance x10; 14 points ≈ a year) — Rin reads it with a tape */
function oppRow(a){return [ovr(a),a.punch,a.kick,(a.knee+a.elbow)/2,(a.guard+a.counter)/2,(a.stamina+a.dur)/2].map(x=>Math.round(x*10));}
function oppHistTick(G,force){const w=gameWeek(G);if(w%4&&!force)return;G.oppHist=G.oppHist||{};for(const f of Object.values(G.F)){if(f.camp==="player"||!f.a)continue;
  const H=G.oppHist[f.id]=G.oppHist[f.id]||[];if(H.length&&H[H.length-1][0]===w)continue;H.push([w,...oppRow(f.a)]);if(H.length>14)H.splice(0,H.length-14);}}
function spFloor(f){if(!f||!hasTree(f.id))return 0;const need=SP_PER_LV(f)*Math.max(0,(f.lvl||1)-1),have=(f.sp||0)+(typeof skPointsSpent==="function"?skPointsSpent(f):0);
  if(have>=need)return 0;f.sp=(f.sp||0)+(need-have);return need-have;}
// thresholds are written in "weeks of focused training" and converted with each fighter's measured growth (8 / 14 weeks of the best programme)
const GROW={"kati":{"punch":[3.1,4.8],"counter":[2.6,4.5],"power":[1.8,3.2],"speed":[1.7,2.7],"kick":[3.5,5.6],"foot":[2.1,3.3],"knee":[3.5,5.9],"clinch":[3.7,5.9],"stamina":[3.2,5],"elbow":[3.7,6.1],"guard":[3.9,6.2],"iq":[2.6,4.2],"comp":[1.3,2.2],"dur":[1.7,2.8]},"mali":{"punch":[2.9,4.6],"counter":[2.3,4.1],"power":[1.5,2.7],"speed":[1.4,2.3],"kick":[2.3,3.7],"foot":[1.6,2.5],"knee":[2.8,4.8],"clinch":[3.2,5],"stamina":[2,3.1],"elbow":[3.1,5.2],"guard":[3,4.8],"iq":[2,3.2],"comp":[1,1.7],"dur":[1.4,2.3]},"rin":{"punch":[2.7,4.3],"counter":[1.7,3.1],"power":[1.5,2.8],"speed":[1.6,2.6],"kick":[2.6,4.2],"foot":[1.4,2.2],"knee":[2.8,4.7],"clinch":[2.9,4.5],"stamina":[2.5,4],"elbow":[2.8,4.7],"guard":[2.6,4.1],"iq":[1.1,1.7],"comp":[0.8,1.3],"dur":[1.4,2.3]}};
const REQ_WK={main:[[0,2,4],[3,5,7],[3,5,7],[6,8,10],[8,10,12],[10,12,14],[11,12,13],[11,12,13],[12,13,14],[12,13,14],[13,14,15]],cross:[[0,0,0],[1,2,3],[0,0,0],[2,3,4],[3,4,5],[4,5,6],[4,5,6],[4,5,6],[5,6,7],[5,6,7],[6,7,8]],scale:{kati:1,mali:.85,rin:.7,ploy:.75,fah:.8}};
const REQ_EASE=.75; /* v1.91.45 (Man): stat gates ask for 25% less training, so skill points stop piling up */
GROW.ploy=GROW.ploy||GROW.kati;GROW.fah=GROW.fah||GROW.mali;
const REQ_ALIAS={}; /* v1.91.45: a joined champion is gated like her lineage partner (set by region.js) */
function skillReqs(fid,sk,rank){const d=skillDef(fid,sk),gid=REQ_ALIAS[fid]||fid;if(!d||!d.req||!CANON[gid]||!GROW[gid])return [];const base=CANON[gid].a,r=clamp(rank,1,3)-1,sc=REQ_WK.scale[gid]||1;
  return d.req.map((k,i)=>{const w=(i?REQ_WK.cross:REQ_WK.main)[d.row][r]*sc*REQ_EASE,g=GROW[gid][k]||[2,3.2];const up=w<=8?g[0]*w/8:g[0]+(g[1]-g[0])*(w-8)/6;return {k,v:Math.min(19.5,Math.floor((base[k]+up)*2)/2)};});} // v1.89: roots (rows 6-10) never ask for more than 19.5
// why a skill can't be raised right now ([] = ok). Each entry: {t:"sp"|"max"|"lv"|"pre"|"stat", ...}
function skillBlock(f,sk){const d=skillDef(f.id,sk),r=(f.skills&&f.skills[sk])||0,B=[];if(!d)return [{t:"none"}];
  if(r>=3)return [{t:"max"}];if((d.lv||1)>f.lvl)B.push({t:"lv",v:d.lv});
  if(d.pre&&!((f.skills[d.pre]||0)>0))B.push({t:"pre",id:d.pre});
  /* v1.91.45 (Man): build lines are no longer locked to one — the player mixes them freely */
  for(const q of skillReqs(f.id,sk,r+1))if(f.a[q.k]+1e-6<q.v)B.push({t:"stat",k:q.k,v:q.v,have:f.a[q.k]});
  if(f.sp<1)B.push({t:"sp"});return B;}
function learnSkill(G,id,sk){const f=G.F[id],d=skillDef(id,sk);if(!d||skillBlock(f,sk).length)return false;f.skills[sk]=(f.skills[sk]||0)+1;f.sp--;
  if(d.passive)return true;f.equip=equipped(f);if(!f.equip.includes(sk)&&f.equip.length<3)f.equip.push(sk);return true;}
function passiveMods(f){const m={fatKick:0,fatAll:0,lossXp:0,fightXp:0,moraleLoss:0};if(skInert(f))return m;for(const sk of skillList(f.id)){const r=(f.skills&&f.skills[sk.id])||0;if(!r||!sk.px)continue;const e=sk.px(r);for(const k in e)m[k]+=e[k];}return m;}
// v1.20: only 3 techniques are carried into the ring (player picks; rivals carry their best 3)
const MAX_EQUIP=3;
function equipped(f){const pas=k=>{const d=skillDef(f.id,k);return !!(d&&d.passive);};const has=k=>(f.skills&&f.skills[k])>0&&!pas(k);if(Array.isArray(f.equip))return f.equip.filter(has).slice(0,MAX_EQUIP);
  return skillList(f.id).filter(s=>has(s.id)).sort((a,b)=>f.skills[b.id]-f.skills[a.id]).slice(0,MAX_EQUIP).map(s=>s.id);}
function toggleEquip(G,id,sk){const f=G.F[id];const dd=skillDef(id,sk);if(!(f.skills[sk]>0)||(dd&&dd.passive))return false;let e=equipped(f);if(e.includes(sk))e=e.filter(x=>x!==sk);else{if(e.length>=MAX_EQUIP)return false;e.push(sk);}f.equip=e;return true;}

function baseFighter(id,d){return {id,name:d.name,full:d.full,div:d.div,camp:d.camp,color:d.color,potential:d.potential,wage:d.wage||0,fee:d.fee||0,
  canon:!!CANON[id],a:{...d.a},fatigue:10,injury:0,morale:60,trust:id==="kati"?40:20,bond:id==="kati"?20:0,
  rec:{w:0,l:0,d:0},form:[],plan:{preset:"balanced",intensity:"normal"},lastFight:-9,gains:{},met:id==="kati",
  xp:0,lvl:1,sp:0,skills:id==="ploy"?{kr_swing:2,captain:1}:id==="fah"?{tiger:1,reckless:1}:{},know:{}};}

// One clock for effects that can survive the end of a season.
const gameWeek=G=>((G.season||1)-1)*52+G.week;
const stableHash=s=>{let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619);}return h>>>0;};
const CANON_BIRTH_DATES={kati:[13,3],mali:[2,4],rin:[9,8],ploy:[1,0],fah:[31,9]};
const CANON_AGES={kati:21,mali:20,rin:24,ploy:26,fah:22};
function fighterBirthdayWeek(id){const x=CANON_BIRTH_DATES[id];if(!x)return 1+stableHash(id+"birthday")%52;
  const start=new Date(2026,4,25),year=x[1]<4||x[1]===4&&x[0]<25?2027:2026;
  return Math.floor((new Date(year,x[1],x[0])-start)/604800000)+1;}
function syncFighterAges(G){
  const now=gameWeek(G);
  for(const f of Object.values(G.F||{})){if(!f)continue;
    if(!Number.isInteger(f.birthdayWeek)||f.birthdayWeek<1||f.birthdayWeek>52)
      f.birthdayWeek=fighterBirthdayWeek(f.id);
    if(!Number.isInteger(f.ageAnchorWeek)){f.ageAnchorWeek=now;f.ageAnchor=Number.isFinite(f.age)?f.age:
      (typeof PROFILES!=="undefined"&&PROFILES[f.id]?PROFILES[f.id].age:CANON_AGES[f.id]||18+stableHash(f.id+"age")%13);}
    const birthdays=Math.floor((now-f.birthdayWeek)/52)-Math.floor((f.ageAnchorWeek-f.birthdayWeek)/52);
    f.age=Math.max(0,f.ageAnchor+birthdays);
  }
}

// ---------- TRAINING ----------
const PRESETS={
  balanced:{name:"平衡",w:Object.fromEntries(ATTRS.map(([k])=>[k,.22])),load:2,desc:"晨跑、空击、打靶、打沙袋的拳馆基本菜单 · 全面平均，比专项慢一点"},
  punch:{name:"重点练拳",w:{punch:1,power:.5,counter:.5,speed:.3},load:2,desc:"用师傅的手靶练组合拳 · 拳、力量、反击"},
  kick:{name:"重点练腿",w:{kick:1,foot:.6,speed:.4},load:2,desc:"每天对沙袋踢百下、踢脚靶 · 腿、步法、速度"},
  knee:{name:"膝和箍颈",w:{knee:1,clinch:1,stamina:.4},load:2.5,desc:"箍颈、缠抱、对沙袋顶膝 · 箍颈、膝、耐力"},
  elbow:{name:"肘和内围",w:{elbow:1,clinch:.5,power:.5},load:2.5,desc:"用手靶练肘和内围 · 内围、爆发力"},
  defense:{name:"防守和反击",w:{guard:1,counter:.8,iq:.6,comp:.3},load:1.5,desc:"和师傅对练，挡下再还击 · 防守、判断、冷静"},
  cond:{name:"体能训练",w:{stamina:1,power:.6,speed:.6,dur:.5},load:3,desc:"凌晨5点跑步、跳绳、发汗 · 非常累"},
  prep:{name:"备战",w:{iq:.4,comp:.4},load:.7,desc:"轻量练习、空击、和师傅确认计划（下一场的状态+）"},
  rest:{name:"恢复",w:{},load:0,desc:"用泰拳油按摩、睡饱 · 疲劳消得快，士气上升"},
};
/* v1.91.384: Quick Mode is one year with one fighter — training pays off faster so the player's choices show in the results (tuned by bot runs, see pending-report) */
var QUICK_GROW=1.85;
const INTENSITY={light:{name:"轻量",g:.6,l:.6},normal:{name:"普通",g:1,l:1},heavy:{name:"高强度",g:1.4,l:1.5}};
/* v1.91.238 (Man): heavy every week stopped meaning anything once recovery rooms cancel the fatigue.
   Heavy 3 weeks in a row = the body goes stale (gains x0.8); a light / rest week before a fight = peak form on fight night */
const HEAVY_STALE=.8,PEAK={prep:.05,sta:10,fat:30};
function heavyRun(f){const L=f.intLog||[];let n=0;for(let i=L.length-1;i>=0&&L[i]==="heavy";i--)n++;return n;}
function staleNow(f,intensity){return intensity==="heavy"&&heavyRun(f)>=2;}
function peakForm(f){if(!f||f.camp!=="player"||f.injury)return false;const L=f.intLog||[],T=f.trainLog||[];const li=L[L.length-1],lp=T[T.length-1];return (li==="light"||lp==="rest")&&f.fatigue<=PEAK.fat;}
const STALE_LINES=["胳膊要掉下来了……能不能轻一周？","连着高强度训练，身体都僵了，打也打不进脑子里","师傅，我昨天靠着沙袋就睡着了","爬宿舍楼梯的时候腿都在抖，让我休息一下吧"];

// v1.32: one formula for "fatigue after this week", used by both the engine and the UI (training card, coach advice)
function fatigueAfter(G,f,preset,intensity){const fx=G.fac,clin=fx.clinic||0,hill=fx.hill||0,st=staffActive(G);let v=f.fatigue;
  if(st.includes("jan"))v-=4;v-=st.reduce((n,k)=>n+(STAFF[k].fat||0),0);if(fx.sauna)v-=3*fx.sauna;v=clamp(v,0,100);
  if(f.injury>0)return clamp(v-15-fx.recovery*5-fx.kitchen*2-clin*3,0,100);
  const p=PRESETS[preset],it=INTENSITY[intensity]||INTENSITY.normal;let load=p.load*it.l*7*(preset==="cond"?1-hill*.08-(st.includes("tong")?.1:0):1)*(1-staffCut(st,preset));
  {const pm=passiveMods(f);load*=clamp(1-pm.fatAll-(preset==="kick"?pm.fatKick:0),.4,1);}
  return clamp(v+load-(10+fx.recovery*5+fx.kitchen*2+clin*3)-(preset==="rest"?22:0),0,100);}
/* v1.90 limit break: a fighter's stat ceiling (20; 25 after the regional limit break, 30 later at national level).
   Past 20 a stat grows at LB_RATE of the normal pace, so the extra five points take years, not weeks. */
const stCap=f=>f&&f.cap>20?f.cap:20,LB_RATE=.6;
/* v1.91.12 (Man): past the 20 ceiling a point counts only LB_FIGHT in the ring (limit break still grows a fighter, but no longer runs away with fights) */
let LB_FIGHT=.35;const lbV=v=>v>20?20+(v-20)*LB_FIGHT:v;
function lbA(a){let o=null;for(const k in a)if(a[k]>20){o=o||{...a};o[k]=lbV(a[k]);}return o||a;}
function lbView(f){if(!f||!f.a)return f;const a=lbA(f.a);if(a===f.a)return f;const v=Object.create(f);v.a=a;v.__base=f;return v;}
function trainWeek(G,f,rng){
  const p=PRESETS[f.plan.preset],it=INTENSITY[f.plan.intensity];f.gains={};f.sparG=0;
  f.xpGain=0;
  const fx=G.fac,clin=fx.clinic||0,hill=fx.hill||0,st=f.camp==="player"?staffActive(G):(G.staff||[]);
  if(f.camp==="player")f.facPrep=(fx.video||0)*.008+(st.includes("wit")?.012:0)+st.reduce((n,k)=>n+(STAFF[k].prep||0),0);
  if(st.includes("jan"))f.fatigue=clamp(f.fatigue-4,0,100),f.morale=clamp(f.morale+1,0,100);
  if(f.camp==="player"){if(dreamDone(G,"ploy"))f.morale=clamp(f.morale+1,0,100);if(f.id==="fah"&&dreamDone(G,"fah"))f.morale=clamp(f.morale+2,0,100);}
  {const ft=st.reduce((n,k)=>n+(STAFF[k].fat||0),0);if(ft)f.fatigue=clamp(f.fatigue-ft,0,100);if(st.some(k=>STAFF[k].ab==="mor"))f.morale=clamp(f.morale+1,0,100);}
  if(fx.shrine)f.morale=clamp(f.morale+2*fx.shrine,0,100);
  if(fx.sauna)f.fatigue=clamp(f.fatigue-3*fx.sauna,0,100),f.morale=clamp(f.morale+fx.sauna,0,100);
  if(fx.hall)f.morale=clamp(f.morale+fx.hall,0,100);
  if(f.injury>0){f.injury--;if(f.injury>0&&clin&&rng()<.3*clin)f.injury--;if(f.injury>0&&typeof careOn==="function"&&careOn(f,"physio")&&rng()<.25)f.injury--;if(f.injury>0&&st.some(k=>STAFF[k].ab==="heal")&&rng()<.3)f.injury--;f.fatigue=clamp(f.fatigue-15-G.fac.recovery*5-G.fac.kitchen*2-clin*3,0,100);gainXP(G,f,2);if(f.injury===0)G.log.push(`${f.name} 伤好了`);return;}
  gainXP(G,f,f.plan.preset==="rest"?3:Math.round(6+8*it.g));
  const stale=f.camp==="player"&&f.plan.preset!=="rest"&&staleNow(f,f.plan.intensity);if(stale){f.morale=clamp(f.morale-2,0,100);G.log.push(`${f.name}: "${STALE_LINES[(G.week+f.name.length)%STALE_LINES.length]}”（高强度 ${heavyRun(f)+1} 周连续，训练效果下降）`);}
  f.intLog=(f.intLog||[]).concat([f.plan.preset==="rest"?"rest":f.plan.intensity]).slice(-4);
  f.trainLog=(f.trainLog||[]).concat([f.plan.preset]).slice(-4);
  // v1.15: Kati's answer to talent — every honest training week builds "grit" that shows on fight night
  if(f.id==="kati"&&traitOf(f)==="grit"&&f.plan.preset!=="rest"&&f.plan.preset!=="prep")f.grit=Math.min(.1,(f.grit||0)+(f.plan.intensity==="heavy"?.004:f.plan.intensity==="normal"?.003:.0015));
  /* v1.91.264: the best matching coach sets the bonus (local 10%, former champion 16%, foreign 20%, + training courses); foreign coaches lift every drill */
  const pr=f.plan.preset,spec=st.filter(k=>STAFF[k].pre===pr||STAFF[k].pre2===pr).reduce((m,k)=>Math.max(m,staffSp(G,k)),0),allB=st.reduce((n,k)=>n+(STAFF[k].all||0),0);
  if(st.some(k=>STAFF[k].ab==="xp"&&(STAFF[k].pre===pr||STAFF[k].pre2===pr)))gainXP(G,f,3);
  const coach=dif(G).train*(1+st.length*.02+(G.fac.daeng-1)*.05+spec+allB)+(pr==="cond"?hill*.2:0),fac=1+G.fac.gym*.1+(G.fac.lights||0)*.06+(G.fac.airgym||0)*.03+(typeof spbTrain==="function"?spbTrain(G):0)+(typeof pspTrain==="function"?pspTrain(G,f):0);
  const ms=mainStyle(f),core=pr===ms?STYLE_ATTRS[ms]:[];
  const ready=1-f.fatigue/160,mot=.8+f.morale/250;
  for(const [k,w] of Object.entries(p.w)){
    // v1.18: training your own style's core weapons fights diminishing returns less (style mastery path)
    const dim=1-Math.pow(f.a[k]/(f.potential+(core.includes(k)?CK:1.5)),2.2);
    const g=(typeof scTrainMul==="function"?scTrainMul(G,f,k):1)*.5*w*it.g*coach*fac*ready*mot*clamp(dim,.04,1)*(.75+rng()*.5)*(traitOf(f)==="surge"?1+.15*traitK(f):traitOf(f)==="talent"?1+.1*traitK(f):traitOf(f)==="al_grind"?1+.08*traitK(f):1)*(1+(f.drillBonus||0))*ytTrainMul(G,f)*(G.trouble&&absWeek(G)<G.trouble.untilAbs?G.trouble.train:1)*(stale?HEAVY_STALE:1)*(typeof careTrainMul==="function"?careTrainMul(f):1)*(typeof sparMul==="function"?sparMul(G,f,k):1)*(f.camp==="player"?sgTrainMul(G):1)*(G.casual&&f.id===G.casual.pick?QUICK_GROW:1);
    if(g>0){const g2=f.a[k]>=20?g*LB_RATE:g,b4=f.a[k];f.a[k]=Math.max(b4,Math.min(stCap(f),b4+g2));f.gains[k]=f.a[k]-b4;{const sm=typeof sparMul==="function"?sparMul(G,f,k):1;if(sm>1)f.sparG=(f.sparG||0)+f.gains[k]*(1-1/sm);}}
  }
  f.drillBonus=0;
  let load=p.load*it.l*7*(pr==="cond"?1-hill*.08-(st.includes("tong")?.1:0):1)*(1-staffCut(st,pr));{const pm=passiveMods(f);load*=clamp(1-pm.fatAll-(pr==="kick"?pm.fatKick:0),.4,1);}{const tr=traitOf(f);if(tr==="surge")load*=1+.05*traitK(f);if(tr==="talent")load*=1-.05*traitK(f);if(tr==="al_grind")load*=1.1;}
  f.fatigue=clamp(f.fatigue+load-(10+G.fac.recovery*5+G.fac.kitchen*2+clin*3)-(f.plan.preset==="rest"?22:0),0,100);
  if(typeof careOn==="function"&&careOn(f,"nutri"))f.fatigue=clamp(f.fatigue-3,0,100); /* v1.91.264 care team */
  if(f.plan.preset==="rest")f.morale=clamp(f.morale+3,0,100);
  // v1.38: a rest week is one week: once recovered she goes back to what she was training before
  if(pr!=="rest"&&pr!=="prep")f.lastWork=pr;
  else if(pr==="rest"&&f.fatigue<=25&&!f.injury){f.plan.preset=f.lastWork||"balanced";G.log.push(`${f.name}不累了，回去练“${PRESETS[f.plan.preset].name}”`);}
  f.prepBonus=f.plan.preset==="prep";
  {const nb=G.bookings.filter(b=>b.a===f.id&&b.week>=G.week).sort((x,y)=>x.week-y.week)[0];const sc=!!(nb&&G.scoutAbs&&G.scoutAbs[nb.b]!=null&&gameWeek(G)-G.scoutAbs[nb.b]<=8);const hit=!!(nb&&sc&&f.plan.preset===counterPreset(G.F[nb.b]));
   // v1.14: counter work done before fight week carries into fight night if that week is spent on fight prep
   f.counterPrep=hit||!!(nb&&nb.week===G.week&&f.plan.preset==="prep"&&f.counterPrep);}
  if(f.fatigue>70&&rng()<(f.fatigue-70)/110*(1-G.fac.kitchen*.2)*(G.waiBless&&gameWeek(G)<=G.waiBless?.5:1)*(G.diff==="easy"?.5:1)){f.injury=2+Math.floor(rng()*2);G.log.push(`⚠ ${f.name} 因高强度训练受轻伤（休息 ${f.injury} 周）`);
    if(f.plan.intensity==="heavy")f.trust=clamp(f.trust-4,0,100);}
  if(f.fatigue>80&&f.plan.intensity==="heavy")f.trust=clamp(f.trust-2,0,100);
  f.morale+=(60-f.morale)*.08;
}
function npcGrow(f,rng,rate){for(const [k] of ATTRS){if(f.a[k]<f.potential&&rng()<rate)f.a[k]=Math.min(20,f.a[k]+.5);} }
function condition(f){return clamp(Math.round(100-f.fatigue*.7-(f.injury?40:0)),0,100);}

// ---------- FIGHT ENGINE ----------
const PLANS={
  balanced:{name:"平衡",aggr:0,ctr:.04,evade:.02,desc:"随机应变"}, /* v1.87.2: adapting on the fly is worth a little */
  /* v1.91.202 (Man): plan names no longer match fight-style names (บุกกดดัน/รอสวน) */pressure:{name:"紧逼",aggr:.25,w:{punch:1.3,elbow:1.3},sta:1.25,desc:"往前压逼住对手，很耗体力"},
  counter:{name:"等反击",aggr:-.15,ctr:.12,desc:"让对手先来再还击"},
  outside:{name:"控制距离",aggr:0,w:{kick:1.6},evade:.06,desc:"用腿保持距离"},
  clinch:{name:"进入箍颈",aggr:.1,w:{knee:1.6,elbow:1.1},cl:.25,desc:"抱住顶膝"},
};
// v1.7 FM-style pre-fight tactics
const TAC={focus:{auto:"看情况",punch:"拳",kick:"腿",knee:"膝",elbow:"肘"},
  pace:{steady:"整场保持稳定",fast:"早点出手早点结束",late:"为后几回合留力"},
  target:{head:"瞄准脸部（威力大但难打中）",body:"瞄准躯干（耗对手体力）",legs:"瞄准腿部（让对手变慢）"}};
function aiTac(f,rng){const a=f.a;const w=[["punch",a.punch],["kick",a.kick],["knee",a.knee],["elbow",a.elbow]].sort((x,y)=>y[1]-x[1])[0][0];
  return {focus:rng()<.5?"auto":w,pace:["steady","steady","fast","late"][Math.floor(rng()*4)],target:["head","body","legs"][Math.floor(rng()*3)]};}
const CORNER={
  none:{name:"继续现在的计划",give:"不变"},
  push:{name:"进攻施压",aggr:.2,sta:1.2,give:"出手变多",cost:"容易累",hint:"得分增加但很快没力"},
  counter:{name:"等着反击",aggr:-.1,ctr:.1,give:"反击容易打中",cost:"出手变少",hint:"更安全，但出手变少"},
  range:{name:"保持距离，以腿为主",w:{kick:1.5},evade:.05,give:"踢得更多，也更好躲",hint:"对喜欢内围的对手有效"},
  clinch:{name:"进入箍颈",w:{knee:1.5},cl:.2,give:"抱住脖子顶膝",hint:"对腿法强的对手有效"},
  defend:{name:"防守拿分",aggr:-.25,guard:.08,sta:.8,give:"守得稳",cost:"出手变少",hint:"领先时用，恢复体力"},
};
/* v1.91.462 (Man: "each weapon should have its own feel — elbows crit and cut, counters crit, the rest stand out as much"):
   punch = combos (each punch landed in a row aims better and scores more) · kick = big points, wears down the body, head kicks can drop
   knee = owns the clinch, drains the wind, a crit to the body leaves her gasping · elbow = crits more and harder, cuts that stop fights
   counter = can crit (more with the counter stat), comes back with her best weapon, elbows included */
const WID={comboHit:.03,comboPts:.06,comboMax:4,kickSta:.45,kickFlash:.06,kneeClSta:.8,kneeCritSta:10,elbowCrit:.06,elbowQ:1.85,cutCrit:.45,cutHard:.12,cutSoft:.02,docStop:.35,docStop3:.6,ctrCrit:.04,ctrCritK:.22,ctrCritQ:1.55,ctrKD:.2,ctrDmgK:.15};
const W_INFO={punch:{imp:5,pts:2,cost:1.6},kick:{imp:6,pts:3,cost:2.4},knee:{imp:6.5,pts:3,cost:2.2},elbow:{imp:7.5,pts:2.5,cost:1.8}};
const TXT={
  punch:["朝脸部打出直拳","一记勾拳砸向下巴","连续组合拳命中","用上勾拳往上顶"],
  kick:["一脚闷响踢在躯干上","低扫腿踢中大腿","高踢擦过脖子","笔直蹬向躯干"],
  knee:["膝盖顶进心窝","锁住脖子膝撞肋骨","飞膝撞向躯干"],
  elbow:["肘砸向额头","肘切进颧骨","反肘擦过眉毛"],
  miss:["千钧一发躲开","用防守挡下","退出距离之外","侧身躲开"],
};
// v1.12: training the right counter for the next opponent pays off on fight night
let CTR_W=.12,CTR_READ=.1;
function oppTop(op){return [["punch",op.a.punch],["kick",op.a.kick],["knee",op.a.knee],["elbow",op.a.elbow]].sort((x,y)=>y[1]-x[1])[0][0];}
const COUNTER_OF={punch:"defense",kick:"knee",knee:"kick",elbow:"kick"};
// v1.15: the counter is read from the whole opponent, not just her top weapon
const COUNTER_WHY={defense:"她的拳很重，守紧再还击",knee:"她用腿控制距离，贴上去封住她的踢",kick:"她喜欢内围，用腿保持距离",elbow:"她的防守松，内围肘容易打中",cond:"她会不停施压，体力别输给她"};
function counterScores(op){const a=op.a;return {defense:(a.punch+a.power)/2,knee:a.kick*.9+(15-a.clinch)*.3,kick:(a.knee+a.clinch)/2,elbow:a.elbow*.6+(15-a.guard)*.6,cond:(a.stamina+a.power)/2*.88};}
function counterPreset(op){if(!op)return null;const S=counterScores(op);return Object.keys(S).sort((x,y)=>S[y]-S[x])[0];}
// v1.18 style mastery: once a fighter's own style weapon is good enough, it lands cleaner and harder (player camp)
const STYLE_MAIN={kati:"punch",mali:"kick",rin:"defense",ploy:"punch",fah:"elbow"}; /* v1.91.0: Ploy's mastery was on the knee while her Korat kit is all punches */
const STYLE_ATTRS={punch:["punch","power"],kick:["kick","foot"],knee:["knee","clinch"],elbow:["elbow","power"],defense:["guard","counter"]};
const STYLE_NAME={punch:"拳",kick:"腿",knee:"膝和箍颈",elbow:"肘",defense:"防守和反击"};
function styleVal(f,s){const A=STYLE_ATTRS[s];return (f.a[A[0]]*2+f.a[A[1]])/3;}
function mainStyle(f){if(STYLE_MAIN[f.id])return STYLE_MAIN[f.id];return Object.keys(STYLE_ATTRS).sort((x,y)=>styleVal(f,y)-styleVal(f,x))[0];}
const MASTERY_AT=13,MK=2,CK=3.5;
/* v1.91.0 (Man) fight styles: every fighter has one, and each style beats two others and loses to two (a five-way wheel).
   The main heroines take it from the school line they've invested in most (skills ranked + those carried into the ring), so a build can change it;
   their home line is who they are. Everyone else takes it from their best weapon. */
const FSTYLE={power:"重拳",pressure:"压迫",counter:"等反击",footwork:"步法",inside:"内围"};
const FSTYLE_BEATS={power:["pressure","footwork"],pressure:["counter","inside"],counter:["power","footwork"],footwork:["pressure","inside"],inside:["counter","power"]};
const LINE_STYLE={thasao:["footwork","inside","counter"],chaiya:["pressure","footwork","counter"],lopburi:["counter","footwork","inside"],korat:["power","footwork","inside"],modern:["inside","pressure","power"]}; /* v1.91.2: every heroine's three lines can answer any style */
const HOME_STYLE={kati:"inside",mali:"footwork",rin:"counter",ploy:"power",fah:"pressure"};
const HOME_LINE={kati:1,mali:1,rin:0,ploy:0,fah:1};
/* v1.91.2: per-line kit offset so every line of every heroine stands about level (some lines' skills were much weaker or stronger than others) */
let LINE_KR={kati:[.052,.048,-.036],mali:[.091,-.081,.004],rin:[-.033,.011,-.022],ploy:[.07,-.037,-.033],fah:[.064,-.025,-.039],baibua:[-.006,.085,-.046],tabtim:[.086,-.021,-.033],alicia:[-.015,.025,-.029],chaba:[.036,-.112,.01]},LINE_K={kati:[.158,.088,.032],mali:[.018,.025,.031],rin:[.059,.08,.198],ploy:[-.103,.132,.038],fah:[-.134,-.139,-.061],baibua:[.131,.057,.016],tabtim:[-.066,.148,.048],alicia:[.022,.129,.15],chaba:[.054,.081,.003]}, /* v1.91.45 (Man: five equal, the build decides): retuned per line with all 27 builds (5 heroines + 4 joined champions × 3 school lines) fighting each other — LINE_KR fades in from Lv.25 to Lv.32 as the roots open */STY_PAIR={"inside>power":1.8}; /* v1.91.4: the heroine offset now lives here per line (HERO_K emptied) */
const STAT_STYLE={punch:"power",kick:"footwork",knee:"inside",elbow:"pressure",defense:"counter"};
/* v1.91.0 tuning (Man: Ploy strongest, Kati next, Mali/Rin/Fah level; each beats and loses to someone; any of them can win with the right build).
   Equal builds at Lv.18/25 (stats 20, home-line skills, 300 bouts each), v1.91.2: all five 48–53% vs the other four; vs any rival's home build each heroine has a line that wins 55–76%.
   STY_K: the style-wheel edge · MDEF: Rin's defense mastery (was .04/.06/.25 — it guarded every attack and made her win 78%) · MWPN: weapon mastery
   HERO_K: heroine kit offset on landing (player camp) · HERO_D: Ploy hits harder rather than more often, so a counter-puncher can still read her */
let STY_POW=0,STY_K=.11,MDEF={ev:.015,ctr:.025,cd:.1},MWPN={hit:.05,dmg:.2},HERO_K={},HERO_D={ploy:.11}; /* v1.91.2 (Man): all five level — the build, training, level and bonuses decide */
/* the school line a main heroine has built most (skill ranks + skills carried into the ring); -1 = none yet → her home line */
/* v1.91.575 (Man, 28 Dec: "I want to build Kati as a heavy hitter and can't — every style should be open to everyone, with one that fits her hidden power and who she is"):
   her school gives three styles, the manager's own lines (สายปั้น) give the two that are missing. Such a line counts only while the player has picked it (f.skAim) and holds at least
   as many points as her best school line, so no old save changes style by itself. Her home style is her own: fighting in it, her hidden power is STY_OWN stronger.
   BUILD_K: what a pure build of that line adds on landing to stand level with her school builds; it shrinks as school points are mixed in, so mixing never beats a pure build */
const BUILD_STYLE={thasao:{3:"power",5:"pressure"},chaiya:{3:"power",5:"inside"},lopburi:{3:"power",5:"pressure"},korat:{4:"counter",5:"pressure"},modern:{4:"footwork",5:"counter"}};
let STY_OWN=1.2,BUILD_K={thasao:{3:.173,5:.098},chaiya:{3:.22,5:.093},lopburi:{3:.289,5:.2},korat:{4:.183,5:.049},modern:{4:.184,5:.12}};
const schoolOf=id=>(skillList(id).find(s=>s.school&&s.school!=="build")||{}).school;
function lineScores(f){const X=BUILD_STYLE[schoolOf(f.id)]||{},sc=[0,0,0,-1,-1,-1],eq=f.skills?equipped(f):[];for(const k in X)sc[k]=0;for(const s of skillList(f.id)){const r=(f.skills&&f.skills[s.id])||0;if(!r||!s.school||(s.school==="build")!==(s.line>2)||sc[s.line]<0)continue;sc[s.line]+=r+(eq.includes(s.id)?1:0);}return sc;}
function schoolLine(f,sc){sc=sc||lineScores(f);const h=HOME_LINE[f.id];let best=h,bv=sc[h];for(let i=0;i<3;i++)if(sc[i]>bv){best=i;bv=sc[i];}return best;}
function heroLine(f){if(!HOME_STYLE[f.id])return -1;const sc=lineScores(f),L=schoolLine(f,sc),x=f.skAim;return x>2&&sc[x]>0&&sc[x]>=sc[L]?x:L;}
const lineStyle=(f,L)=>{const sch=schoolOf(f.id);return (L>2?(BUILD_STYLE[sch]||{})[L]:(LINE_STYLE[sch]||[])[L])||HOME_STYLE[f.id];};
/* v1.91.576 (Man, 28 Dec): who each of them really is in the ring — Kati and Ploy go forward (Kati charges through a whole army alone, Ploy simply cannot be stopped),
   Fah baits, counters and loves a trade: the more they trade the stronger she gets. One thing happens in a bout only while she fights in her own style (S.own):
   kati a punch taken makes her next one surer (os 0-2, used up when it lands) · ploy each one that lands in a row is heavier (0-5, a miss ends it) · fah a trade (hit, then hits back) adds weight and counters for the whole bout (0-6)
   mali an opponent's miss makes her next one surer · rin each counter makes her harder to hit (0-5) */
const OWN_STYLE={kati:"pressure",mali:"footwork",rin:"counter",ploy:"pressure",fah:"counter"},ownOf=id=>OWN_STYLE[id]||HOME_STYLE[id];
const OWN_FX={kati:{n:"冲破拳雨",d:"挨打也不退，下一击更准"},mali:{n:"随风",d:"对手打空时，她的下一击更准"},rin:{n:"看穿",d:"每次反击命中，对手更难打中她"},ploy:{n:"猛虎追猎",d:"连续命中，一下比一下重"},fah:{n:"以拳换拳",d:"越换越强：出手更重，反击更多"}};
let OWNV={kati:.05,mali:.035,rin:.028,ploy:.11,fahD:.03,fahC:.018};
const OWN_SAY={kati:[2,"挨了也不退！迎着拳雨再进一步"],mali:[1,"随风一侧，空当自己露出来了！"],rin:[3,"轻推眼镜……对手的路数已被看穿！"],ploy:[3,"步步紧逼，一下比一下重！"],fah:[3,"在对攻中大笑，越换拳越重！"]};
const ownHit=(at,df)=>(at.own==="kati"?OWNV.kati*(at.os||0):at.own==="mali"&&at.os?OWNV.mali:0)-(df.own==="rin"?OWNV.rin*(df.os||0):0),ownDmg=S=>1+(S.own==="ploy"?OWNV.ploy*(S.os||0):S.own==="fah"?OWNV.fahD*(S.os||0):0);
function ownAdd(F,S,log,max){S.os=Math.min(max,(S.os||0)+1);const q=OWN_SAY[S.own];if(q&&!S.ownSaid&&S.os>=q[0]){S.ownSaid=1;const O=S===F.A?F.B:F.A;log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:S===F.A?"A":"B",t:`${S.name}${q[1]}`,k:"big",ev:"wake",an:S.name,dn:O.name});}}
/* at landed on df · at missed (or was checked) · df countered at */
function ownLand(F,at,df,log){if(at.own==="kati"||at.own==="mali")at.os=0;else if(at.own==="ploy")ownAdd(F,at,log,5);else if(at.own==="fah"&&at.osT){at.osT=0;ownAdd(F,at,log,6);}if(df.own==="kati")ownAdd(F,df,log,2);else if(df.own==="fah")df.osT=1;}
function ownMiss(F,at,df,log){if(at.own==="ploy")at.os=0;if(df.own==="mali")ownAdd(F,df,log,1);}
const ownStyle=f=>!!f&&!!HOME_STYLE[f.id]&&f.camp==="player"&&fightStyle(f)===ownOf(f.id);
function lineK(f){const K=LINE_K[f.id];if(!K)return 0;const H=heroLine(f),sc=H>2?lineScores(f):null,L=sc?schoolLine(f,sc):H,k=(K[L]||0)+(LINE_KR[f.id]?(LINE_KR[f.id][L]||0)*clamp(((f.lvl||1)-25)/7,0,1):0);
  if(!sc)return k;const pure=(K[0]+K[1]+K[2])/3+((BUILD_K[schoolOf(f.id)]||{})[H]||0);return pure+(k-pure)*clamp(sc[L]/sc[H],0,1);}
function fightStyle(f){if(!f)return "power";if(f.fstyle)return f.fstyle;if(f.rgSty&&f.camp!=="player")return f.rgSty; /* v1.91.9: regional opponents fight in a style their story sets */const home=HOME_STYLE[f.id];
  if(home)return lineStyle(f,heroLine(f));
  const statStyle=STAT_STYLE[Object.keys(STYLE_ATTRS).sort((x,y)=>styleVal(f,y)-styleVal(f,x))[0]]||"power";
  if(f.camp==="player")return statStyle; /* your own non-heroine fighters follow their training */
  /* v1.91.7 (Man): every other fighter keeps one style for life, set the first time she is seen — her best weapon counts double, so the field spreads
     across all five (before, late-game NPCs drifted to ~half power punchers as punching became their best stat) */
  if(!f.fstyleN){const K=Object.keys(FSTYLE),w=K.map(k=>k===statStyle?2:1),tot=w.reduce((a,b)=>a+b,0);let r=((stableHash(String(f.id))>>>0)%1000)/1000*tot,pick=K[0];for(let i=0;i<K.length;i++){r-=w[i];if(r<0){pick=K[i];break;}}f.fstyleN=pick;}
  /* v1.91.517 (Man): the style must fit what she is good at. Checked once a season: a style far from her own best is swapped for one of those close to it, still spread by her id */
  if(f.fstV!==((typeof G!=="undefined"&&G&&G.season)||1)){f.fstV=(typeof G!=="undefined"&&G&&G.season)||1;const inv=Object.fromEntries(Object.entries(STAT_STYLE).map(([k,v])=>[v,k])),val=k=>styleVal(f,inv[k]),top=Math.max(...Object.keys(FSTYLE).map(val));if(val(f.fstyleN)<top-1){const C=Object.keys(FSTYLE).filter(k=>val(k)>=top-.7);f.fstyleN=C[(stableHash(String(f.id)+"s")>>>0)%C.length];}}
  return f.fstyleN;}
/* v1.91.5 (Man) hot-form titles: win HOT_AT in a row and the fighter earns her title until she loses or draws. Each is worth roughly +3–5% to win */
const HOT_AT=5;
const HOT_TITLES={ploy:{name:"不败天才",desc:"命中和闪避略升",prep:.028,ev:.012},kati:{name:"他绍铁心",desc:"开场体力更多，更能撑",hp:14,prep:.012},
  mali:{name:"猜也之流",desc:"闪避上升",ev:.035},rin:{name:"完美理论",desc:"反击增加，把比赛读得更深",ctr:.08,prep:.01},fah:{name:"燃烧之虎",desc:"攻击更重",dmg:.12},
  _:{name:"状态绝佳",desc:"命中略升",prep:.035}};
const hotForm=f=>!!f&&f.camp==="player"&&(f.wst||0)>=HOT_AT;
const hotTitle=f=>HOT_TITLES[f&&f.id]||HOT_TITLES._;
/* v1.91.464 (Man: "every style has a weakness — wait-and-counter gets crowded and hurt, elbows can't reach a kicker, knees cut the other side's wind; make the wheel stand out"):
   half of the old flat edge stays, the rest is how the matchup actually plays in the ring, and the commentary says it once a fight.
   EDGE[winner>loser] = what the winner gets / what the loser suffers */
const STY_GEN=.7;
const EDGE={"counter>power":{ctr:.1,t:"{w}看穿了{l}的重拳，每次挥空都露出反击的破绽"},"counter>footwork":{ctr:.08,t:"{l}进进出出，刚好落在{w}的反击时机上"},
 "pressure>counter":{noCtr:.45,dmg:.12,t:"{w}把{l}压到围绳上，没有等反击的距离，挨得比平常重"},"pressure>inside":{cl:-.1,dmg:.06,t:"{w}把{l}推开，不让她箍颈"},
 "inside>counter":{cl:.12,clNoCtr:.6,t:"{w}贴上去锁住脖子，{l}在内围没有反击的距离"},"inside>power":{cl:.12,ldmg:.1,t:"{w}贴进内围，{l}甩不掉"},
 "footwork>inside":{cl:-.14,reach:.08,chase:1.2,t:"{w}用蹬腿保持距离，{l}够不着，肘膝都进不去"},"footwork>pressure":{reach:.08,chase:1.6,t:"{w}往侧面绕，{l}追得没力了"},
 "power>pressure":{dmg:.12,t:"{l}自己撞上了{w}的重拳"},"power>footwork":{flash:.08,dmg:.06,t:"{l}能绕开，可{w}的重拳一下就够了"}};
const styEW=S=>S&&S.edge?EDGE[S.edge]:null,styEL=S=>S&&S.edgeL?EDGE[S.edgeL]:null;
function edgeSay(F,W,L,log){if(F.edgeSaid||!W||!W.edge)return;F.edgeSaid=1;const E=EDGE[W.edge];log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:W===F.A?"A":"B",t:"被克！ "+E.t.replace(/\{w\}/g,W.name).replace(/\{l\}/g,L.name),k:"big",ev:"wake",an:W.name,dn:L.name});}
function styleEdge(a,b){return FSTYLE_BEATS[a].includes(b)?1:FSTYLE_BEATS[b].includes(a)?-1:0;}
/* v1.91.9: the style-wheel edge, kept as a removable bonus so a fighter can switch style mid-fight (Ladda's forms) */
function styleApply(SA,SB){for(const S of [SA,SB])if(S.styB){S.prep-=S.styB.p;S.sk.evade-=S.styB.e;S.sk.ctr-=S.styB.c;S.styB=null;S.styleUp=0;}
  const e=styleEdge(SA.fst,SB.fst),W=e>0?SA:e<0?SB:null;if(!W)return;const L=W===SA?SB:SA,k=STY_K*(STY_PAIR[W.fst+">"+L.fst]||1);
  W.styleUp=1;W.edge=W.fst+">"+L.fst;L.edgeL=W.edge;const g=STY_GEN;W.styB={p:k*.6*g,e:k*.4*g,c:W.fst==="counter"?k*.5*g:0};W.prep+=W.styB.p;W.sk.evade+=W.styB.e;W.sk.ctr+=W.styB.c;}
/* Ladda's "read": a form that switches to the style beating yours — more likely the more fights of yours are on tape; Fah's instinct can't be read */
const READ_K=60,READ_MAX=.85;
function readStyle(F,S,O,fall){if(S.readSty)return S.readSty;const n=O.f.rec?(O.f.rec.w||0)+(O.f.rec.l||0)+(O.f.rec.d||0):0,p=O.f.id==="fah"?0:Math.min(READ_MAX,n/READ_K),r=mulberry32((F.seed||1)+911);
  const beat=Object.keys(FSTYLE_BEATS).filter(k=>FSTYLE_BEATS[k].includes(O.fst));S.readHit=r()<p;const lose=(FSTYLE_BEATS[O.fst]||[]);S.readSty=S.readHit?beat[Math.floor(r()*beat.length)]:lose.length?lose[Math.floor(r()*lose.length)]:fall||S.fst; /* a wrong read leaves her in a style yours beats */return S.readSty;}
function mastery(f){if(f.camp!=="player")return 0;const v=styleVal(f,mainStyle(f));return v<MASTERY_AT?0:.3+.7*clamp((v-MASTERY_AT)/4,0,1);}
/* v1.83.3: veterans past the stat ceiling (20) keep improving through ring craft instead — f.vet is measured in stat points */
const VET_FX={hit:.08,dmg:.25,ev:.06}; // calibrated: vet 1 ≈ +1 stat point
/* v1.90.13 "the more she bleeds, the harder she gets" (Ladda): f.hpX adds starting hp; f.hurt={def,ev,sta,rec,rnd} scale with how much hp is gone (0 fresh → 1 empty) */
const VENOM0={max:4,hp:.22,sta:.5};
const hurtW=s=>s&&s.f.hurt?clamp(1-s.hp/(s.hp0||100),0,1):0;
/* v1.91.635 (Man 3 Jan): "most players should win the provincial final against Ploy comfortably" — only 3 of 10 did. Against our camp her unbeaten edge counts for .2 at most (it was .6 in year one, .42 after);
   against everybody else it stays as it was, so she is still the one nobody beats. Quick Mode was tuned on its own and keeps the full edge */
const PLOY_US=.2,auraVs=(f,foe)=>f.id==="ploy"&&foe&&foe.camp==="player"&&!(typeof G!=="undefined"&&G&&G.casual)?Math.min(f.aura||0,PLOY_US):f.aura||0;
function fightSide(f,plan,rng,foe){const aura=auraVs(f,foe),sk=skillMods(f);if(typeof scFightMods==="function")scFightMods(f,sk); /* v1.91.177 support cards */{const m=mastery(f)*MK,s=mainStyle(f);if(m){if(s==="defense"){sk.evade+=MDEF.ev*m;sk.ctr+=MDEF.ctr*m;sk.ctrDmg+=MDEF.cd*m;}else{const w=s;sk.hit[w]=(sk.hit[w]||0)+MWPN.hit*m;sk.dmg[w]=(sk.dmg[w]||0)+MWPN.dmg*m;sk.pts[w]=(sk.pts[w]||0)+.1*m;}}}if(aura)sk.evade+=aura*.5;if(f.vet>0){const v=f.vet;for(const w of ["punch","kick","knee","elbow"]){sk.hit[w]=(sk.hit[w]||0)+VET_FX.hit*v;sk.dmg[w]=(sk.dmg[w]||0)+VET_FX.dmg*v;}sk.evade+=VET_FX.ev*v;}const gr=f.id==="kati"&&traitOf(f)!=="grit"?0:(f.grit||0)*(f.id==="kati"?traitK(f):1);if(gr)sk.evade+=gr*.4;
  const hp0=100-(f.injury?15:0)+Math.round(gr*30)+(f.hpX||0),tl=f.trainLog||[];const brk=STA.brk+f.a.stamina*STA.brkK+(tl[tl.length-1]==="prep"?STA.prep:0)+(tl.slice(-2).includes("cond")?STA.cond:0)+(f.id==="fah"?STA.fah:0)+(f.camp==="player"&&typeof lovePerk==="function"?lovePerk(f).brk:0)+(f.camp==="player"&&typeof friendPerk==="function"?friendPerk(f).brk:0); /* Fah: hot-blooded and tireless, gets her breath back faster */
  return {f,id:f.id,name:f.name,plan,instr:"none",hp:hp0,hp0,brk,staMax:STA_TANK(f),sta:clamp(100-f.fatigue*.4+(peakForm(f)?PEAK.sta:0),40,100),peak:peakForm(f),pts:0,rpts:0,kd:0,cuts:0,
    own:ownStyle(f)?f.id:null,os:0,thrown:0,landed:0,dmgDealt:0,legs:0,tac:{focus:"auto",pace:"steady",target:"head"},sk,prep:(f.camp==="player"?(HERO_K[f.id]||0)+lineK(f):0)+(f.prepBonus?.04:0)+(peakForm(f)?PEAK.prep:0)+(f.counterPrep?.05:0)+sk.prep+aura+gr+(f.labPrep||0)+(f.camp==="player"?(f.facPrep||0):0)+(f.camp==="player"&&typeof lovePerk==="function"?lovePerk(f).prep:0),counterPrep:!!f.counterPrep,trait:traitOf(f),trk:traitK(f),mor:(f.morale-60)/400+sk.mor,wl:{punch:0,kick:0,knee:0,elbow:0}};
}
function aiPlan(f,opp,rng){
  const a=f.a;const opts=[["balanced",1],["pressure",(a.punch+a.elbow+a.power)/30],["counter",(a.counter+a.iq)/22],["outside",(a.kick+a.foot)/22],["clinch",(a.knee+a.clinch)/22]];
  return pickW(rng,opts.map(([k,v])=>[k,Math.pow(v,3)]));
}
function newFight(fa,fb,o){fa=lbView(fa);fb=lbView(fb);
  const rng=mulberry32(o.seed);const SA=fightSide(fa,o.planA||aiPlan(fa,fb,rng),rng,fb),SB=fightSide(fb,o.planB||aiPlan(fb,fa,rng),rng,fa);
  // v1.20: a canon rival fights a level above herself on final night
  if(o.tier==="final"){for(const S of [SA,SB])if(S.f.canon&&S.f.camp==="rival")S.prep+=.05;}
  /* v1.87: counter-training reads the opponent's best weapon — it lands less often on fight night */
  if(SA.counterPrep){SA.ctrW=oppTop(fb);SB.prep-=CTR_READ;}if(SB.counterPrep){SB.ctrW=oppTop(fa);SA.prep-=CTR_READ;}
  for(const S of [SA,SB])if(hotForm(S.f)){const T=hotTitle(S.f);S.hot=1;S.prep+=T.prep||0;S.sk.evade+=T.ev||0;S.sk.ctr+=T.ctr||0;S.titleD=T.dmg||0;if(T.hp){S.hp+=T.hp;S.hp0+=T.hp;}} /* v1.91.5 hot-form title */
  SA.fst=fightStyle(fa);SB.fst=fightStyle(fb);styleApply(SA,SB);
  for(const [S,O] of [[SA,SB],[SB,SA]])if(S.fst==="power")O.sk.ctr+=STY_POW; /* big swings leave openings: everyone counters a power puncher a little more, a counter-puncher most of all */ /* v1.91.0 style wheel: the favoured side lands cleaner, slips more, and a counter-puncher counters more */
  /* v1.87 traits: Rin's library needs a scouted or counter-trained opponent */
  const scout=(me,op)=>me.counterPrep||!!(me.f.camp==="player"&&typeof G!=="undefined"&&G&&G.scoutAbs&&G.scoutAbs[op.id]!=null&&gameWeek(G)-G.scoutAbs[op.id]<=8);
  for(const [S1,S2] of [[SA,SB],[SB,SA]])if(S1.trait==="lib"&&scout(S1,S2.f))S1.libOn=1;
  for(const [S1,S2] of [[SA,SB],[SB,SA]]){if(S1.trait==="cb_unread"){if(S2.ctrW){S2.ctrW=null;S1.prep+=CTR_READ;}S2.libOn=0;} /* v1.91.458 Chaba cannot be read */
    if(S1.trait==="cb_wave")S1.waveR=1+Math.floor(rng()*Math.max(1,o.rounds||3));}
  if(fa.ployNotes&&fb.id==="ploy")SA.prep+=.025;if(fb.ployNotes&&fa.id==="ploy")SB.prep+=.025; // Rin's notebook on Ploy
  /* v1.91.517 (Man: "Lv.14 losing to Lv.6 by this much is too much, even on a bad style"): against an ordinary fighter 4+ levels below, a losing night stays close —
     the further ahead she gets on health, the lighter her shots land. Points, accuracy and story/rival/regional opponents are untouched, so who wins hardly moves. */
  for(const [S,O] of [[SA,SB],[SB,SA]])if(S.f.camp==="player"&&O.f.camp==="npc"&&!O.f.canon)S.vetL=clamp(((S.f.lvl||1)-(O.f.lvl||1)-3)/5,0,1);
  if(o.gprepA){SA.gprep=o.gprepA;if(o.gprepA==="strike")SA.prep+=.03;} /* v1.91.20: the stand-and-trade plan sharpens the strikes instead */
  return {seed:o.seed,rng,rounds:o.rounds,round:0,tier:o.tier,A:SA,B:SB,open:!!(fa.grap||fb.grap),
    cards:[],logs:[],over:false,result:null,forceRage:!!o.forceRage};
}
function setTactics(F,tA){F.A.tac={focus:"auto",pace:"steady",target:"body",...(tA||{})};F.B.tac=aiTac(F.B.f,F.rng);}
/* v1.87.2: the fight plan still matters, but a little less than before (PLAN_K scales every plan effect) */
let PLAN_K=.75;
function mods(s,F){const p0=PLANS[s.plan],c=CORNER[s.instr]||{};const cm=1+((s.sk&&s.sk.corner)||0)+(s.crewMain||0); /* v1.91.264 corner crew */const K=PLAN_K;
  const p={aggr:(p0.aggr||0)*K,ctr:(p0.ctr||0)*K,evade:(p0.evade||0)*K,cl:(p0.cl||0)*K,sta:p0.sta?1+(p0.sta-1)*K:undefined,w:p0.w?Object.fromEntries(Object.entries(p0.w).map(([k,v])=>[k,1+(v-1)*K])):undefined};
  const w={punch:1,kick:1,knee:1,elbow:1};if(p.w)for(const k in p.w)w[k]*=p.w[k];if(c.w)for(const k in c.w)w[k]*=1+(c.w[k]-1)*cm;
  const t=s.tac||{};if(t.focus&&t.focus!=="auto")w[t.focus]*=1.7;
  let pa=0,ps=1;if(F){const r=F.round,n=F.rounds;if(t.pace==="fast"){pa=r<=2?.15:-.08;ps=r<=2?1.15:1;}if(t.pace==="late"){pa=r>=n-1?.2:-.1;ps=r>=n-1?1.1:.85;}}
  return {aggr:(p.aggr||0)+(c.aggr||0)*cm+pa,ctr:(p.ctr||0)+(c.ctr||0)*cm,evade:(p.evade||0)+(c.evade||0)*cm,cl:(p.cl||0)+(c.cl||0)*cm,guard:(c.guard||0)*cm,sta:(p.sta||1)*(c.sta?1+(c.sta-1)*cm:1)*ps,w};}
// v1.10 corner care: what the fighter needs this break, in order (water · massage · wipe · cheer)
const CARE={water:{icon:"💧",name:"水"},rub:{icon:"💆",name:"抹油按摩"},wipe:{icon:"🧻",name:"擦脸"},cheer:{icon:"💪",name:"打气"}};
function careNeeds(F){const A=F.A,B=F.B,r=mulberry32(F.seed+F.round*977);const sc=k=>({water:100-A.sta,rub:(A.sta<60?20:0)+B.rw.kick*4,wipe:B.rdmg*1.5+B.rlanded*3,cheer:(F.cards.reduce((s,c)=>s+c[1]-c[0],0))*25+(A.hp<50?20:0)}[k])+r()*30;
  return Object.keys(CARE).sort((a,b)=>sc(b)-sc(a)).slice(0,3);}
// v1.89.1: corner care on one scale — a missed mini-game still gives 60% of a normal corner, coach Daeng / quick fights give a normal corner,
// a great mini-game is a small bonus on top (not the thing that decides the fight)
const careMult=q=>q<=1?STA.cNorm*(STA.cMin+(1-STA.cMin)*Math.max(0,q)):STA.cNorm*(1+(q-1)*STA.cBonus);
const CARE_STA=20; /* v1.91.60: the corner refills the skill "mana" — perfect +20, two of three +10 (was +9/+4.5) */
function applyCare(F,q){const A=F.A;staAddPts(A,q*CARE_STA);A.hp=clamp(A.hp+q*4,0,Math.max(100,A.hp0||100));A.careMor=q>=1?.02:0;return q;} /* v1.89.1: back to the single order puzzle — a small bonus on top of the normal between-round recovery (as in v1.87.5) */
function throwTowel(F){if(F.over)return;F.over=true;F.result={win:"B",type:"角落扔了毛巾",round:F.round,towel:true};}
function aiCorner(F,me,op){ if(F.round===0)return "none";
  const lead=me.pts-op.pts;if(me.sta<35)return "defend";if(lead>4)return "defend";if(lead<-3)return "push";
  if(op.f.a.kick>op.f.a.knee+2)return "clinch";if(op.f.a.clinch>op.f.a.kick+2)return "range";return "none";}
// v1.19: a round is simulated exchange by exchange so a skill pressed mid-round changes what comes next
// a stat far above the fighter's own average gives back less accuracy/speed (power keeps its punch, and a power build lands more flash KOs)
const BAL={flashPow:.025,specPow:0,wdef:.15,spec:4,specK:.4,clGap:9,clK:.03,repFree:.5,repPen:.7,chkBase:5,chkK:.016,chkMax:.3,chkLegs:4,chkSta:5,chkHp:1.2};
function effA(s,k){const a=s.f.a,o=s.ov!=null?s.ov:(s.ov=ovr(a)),v=a[k],c=o+BAL.spec;return v>c?c+(v-c)*BAL.specK:v;}
const vetSoft=(at,df)=>df.vetL?1-.5*df.vetL*clamp((at.hp-df.hp-10)/40,0,1):1;
const EX_PER_ROUND=12;
/* v1.91.174 (Man): Baiyok's Copy Eye (ตาถอดแบบ) — after a round she takes the weapon the opponent landed most and sends it back next round: +1% accuracy and +2% power per rank on that weapon (rank 3: +3% / +6%) */
const CPY={hit:.01,dmg:.02};
function copyEye(s,o,F){const f=s.f;if(s.cpy){s.sk.hit[s.cpy.w]-=s.cpy.h;s.sk.dmg[s.cpy.w]-=s.cpy.d;s.cpy=null;}
  if(!f||f.id!=="prod_B"||skInert(f)||!f.skills||F.round<2||!o.rw)return;const r=f.skills.fah_0a2||0;if(!r)return;
  const src=["punch","kick","knee","elbow"].some(k=>o.rw[k])?o.rw:o.rtw;let w=null,n=0;for(const k of ["punch","kick","knee","elbow"])if((src[k]||0)>n){n=src[k];w=k;}if(!w)return;
  const h=CPY.hit*r,d=CPY.dmg*r;s.sk.hit[w]=(s.sk.hit[w]||0)+h;s.sk.dmg[w]=(s.sk.dmg[w]||0)+d;s.cpy={w,h,d,say:w!==s.cpyW?1:0};s.cpyW=w;} /* the booth calls it only when she switches to a new weapon */
function roundBegin(F){F.round++;F.gnd=null;
  /* v1.90: a boss changes form every round (Ladda: hood → no hood → blood mode) */
  for(const s of [F.A,F.B])if(s.f.phases){const P=s.f.phases[(s.f.phR?s.f.phR[Math.min(F.round,s.f.phR.length)-1]:Math.min(F.round,s.f.phases.length))-1];s.phNew=!s.ph||s.ph.n!==P.n;s.ph=P;
    if(s.phNew&&P.fst){const o=s===F.A?F.B:F.A;s.fst=P.fst==="read"?readStyle(F,s,o,P.fall):P.fst;styleApply(F.A,F.B);}
    if(P.fst==="read"&&s.readSty&&!s.readHit)s.ph={...P,hit:0,ev:0,ini:0};} /* a wrong read also takes the edge off her fast form: she was fast because she knew */ /* v1.91.9: 5-round bosses hold a form over several rounds (phR) and each form can fight in its own style */F.A.rpts=0;F.B.rpts=0;F.kd0={A:F.A.kd,B:F.B.kd};F.ex=0;F.rlog=[];
  for(const s of [F.A,F.B])copyEye(s,s===F.A?F.B:F.A,F);
  F.mA=mods(F.A,F);F.mB=mods(F.B,F);for(const s of [F.A,F.B]){s.rw={punch:0,kick:0,knee:0,elbow:0};s.rtw={punch:0,kick:0,knee:0,elbow:0};s.rdmg=0;s.rthrown=0;s.rlanded=0;s.skRound=false;}}
const roundDone=F=>F.over||F.ex>=EX_PER_ROUND;
function fightRound(F){roundBegin(F);while(!roundDone(F))fightEx(F);return roundFinish(F);}
// ---------- active skills (v1.19) ----------
// every learned school skill: attack burst, guard burst or second wind — max one per round; since v1.91.60 a skill rests one round after use and costs stamina
function skillKind(sk){const e=sk.fx(1);const wk=e.hit||e.pts||e.dmg;if(wk)return {k:"atk",w:Object.keys(wk)[0]};if(e.evade||e.ctr||e.clDef||e.ctrDmg)return {k:"def"};return {k:"rec"};}
const SKILL_KIND_NAME={atk:"用绝招进攻",def:"守住反击",rec:"恢复体力"};
function fightSkills(s){if(s.f.nlsk)return s.f.nlsk.map(k=>({...k,r:k.r||3}));if(skInert(s.f))return [];const L=skillList(s.f.id),eq=equipped(s.f);return L.filter(k=>eq.includes(k.id)).map(k=>({...k,r:s.f.skills[k.id],...skillKind(k)}));}
// v1.89.6: classic mae mai / look mai techniques get called by name from the booth (keyed by skill id so it works in every language)
const MAEMAI={"ts_low":"l","ts_croc":"m","ts_ring":"l","ts_trunk":"m","kati_1a1":"l","kati_2b1":"m","kati_2b3":"m","cy_spin":"l","cy_erawan":"m","cy_gate":"l","mali_2a3":"m","lb_jab":"l","lb_kris":"m","lb_feint":"m","lb_giant":"m","lb_teep":"m","lb_fold":"l","rin_0b1":"m","rin_2b3":"m","kr_thunder":"m","kr_sweep":"l","p_wall":"l","ploy_1a3":"l","ploy_2a3":"m"};
function skillCall(F,s,sk){const k=MAEMAI[sk.id];if(!k)return `${s.name} 使出“${sk.name}"!`;const kn=k==="m"?"母招":"子招";
  const L=[`${kn}! ${s.name} 使出“${sk.name}"!`,`"${sk.name}"! ${kn}正宗绝活，来自${s.name}!`,`${s.name} 亮出“${kn} "${sk.name}”！各位观众！`];
  return L[((F.round||1)+(F.ex||0))%L.length];}
/* v1.91.60 (Man): skills cost stamina like mana — the higher the rank the more it costs; not enough stamina, no skill. The corner mini-game between rounds is how it comes back */
const SK_COST={atk:[8,11,14],td:[8,11,14],sub:[8,11,14],def:[5,7,9],rec:[0,0,0]}; /* sims (5 girls × 4 player tiers, live fight with a perfect corner): main-game/belt bouts within 1–4 pts of v1.91.55, champions and Naka about level — 10/14/18 cost ~5 more */
const skCost=sk=>{const c=SK_COST[sk.k]||SK_COST.atk;return c[clamp((sk.r||1)-1,0,2)];};
/* v1.91.64 (Man): the stamina tank grows with the stamina stat — a fitter fighter (or a stronger NPC) has more "mana" for skills.
   The bar itself stays 0–100% (fatigue effects read it as a share); skill costs, the corner refill and the AI corner are in points of the tank */
const STA_TANK=f=>Math.round(clamp(100+(((f&&f.a&&f.a.stamina)||0)+((f&&f.vet)||0)-15)*2,100,140)); /* stamina stat + ring craft (strength above the stat ceiling, how the strong NPCs carry their edge) */
const staMaxOf=s=>s.staMax||100,staPts=s=>s.sta*staMaxOf(s)/100,staAddPts=(s,v)=>{s.sta=clamp(s.sta+v*100/staMaxOf(s),0,100);};
const skAfford=(s,sk)=>staPts(s)>=skCost(sk)-1e-9;
const AI_CORNER_BACK=.6; /* a side without the player's corner mini-game gets this share of the stamina it spent on skills back between rounds (an average corner) */
function aiCornerBack(s){const b=(s.skSpent||0)*AI_CORNER_BACK;s.skSpent=0;staAddPts(s,b);}
/* v1.91.60 (Man): no more "once per fight" — a skill rests one round after use (cooldown), then can fire again if the stamina is there. Still one skill per round */
const SK_CD=1;const skCdLeft=(F,s,id)=>{const r=s.skUsed&&s.skUsed[id];return r==null||r===true?(r===true?99:0):Math.max(0,r+SK_CD+1-F.round);};
function useSkill(F,s,id){const o=s===F.A?F.B:F.A;s.skUsed=s.skUsed||{};if(F.over||s.skRound||skCdLeft(F,s,id))return null;const sk=fightSkills(s).find(k=>k.id===id);if(!sk||!skAfford(s,sk))return null;
  s.skUsed[id]=F.round;s.skRound=true;const pw=(.7+.15*sk.r)*(s.f.camp==="player"?1.1:F.dai||.8);{const c=skCost(sk);staAddPts(s,-c);s.skSpent=(s.skSpent||0)+c;}
  if(sk.k==="atk")s.burst={k:"atk",w:sk.w,left:4,pw};
  if(sk.k==="def")s.burst={k:"def",left:4,pw};
  if(sk.k==="rec"){s.sta=clamp(s.sta+22*pw,0,100);s.hp=clamp(s.hp+6*pw,0,100);s.mor+=.01;s.burst=null;}
  if(sk.k==="td"||sk.k==="sub")s.burst={k:sk.k,left:sk.k==="td"?3:4,pw}; /* v1.90: grappling bursts (Naka League) */
  return {ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:s===F.A?"A":"B",t:skillCall(F,s,sk),k:"big",ev:"skill",rid:s.f.id,an:s.name,dn:o.name,skn:sk.name,skk:sk.k,w:sk.w,skid:sk.id,skrow:sk.row};}
function aiSkill(F,s,rng){if(s.skRound||F.over)return null;const L=fightSkills(s).filter(k=>!skCdLeft(F,s,k.id)&&skAfford(s,k));if(!L.length)return null;
  const o=s===F.A?F.B:F.A,ex=F.ex,last=F.round>=F.rounds;const behind=F.cards.reduce((x,c)=>x+(s===F.A?c[0]-c[1]:c[1]-c[0]),0)<0;
  const rec=L.find(k=>k.k==="rec"),atk=L.find(k=>k.k==="atk"),def=L.find(k=>k.k==="def");
  if(rec&&s.sta<38&&ex>=2)return useSkill(F,s,rec.id);
  if(def&&o.burst&&o.burst.k==="atk"&&rng()<.5)return useSkill(F,s,def.id);
  if(ex<3)return null;
  const p=(last?.3:.1)+(behind?.12:0)+(F.round>=2?.05:0);
  const gk=L.find(k=>k.k==="sub"&&F.gnd&&F.gnd.top===s)||L.find(k=>k.k==="td"&&!F.gnd);if(gk&&rng()<(gk.k==="sub"?.6:p*2.5))return useSkill(F,s,gk.id);
  if(rng()<p){const k=atk||def||rec;if(k)return useSkill(F,s,k.id);}
  return null;}
/* ---------- v1.90 open rules (Naka League underground): takedowns, ground-and-pound, submissions ----------
   Only a fighter with f.grap (takedown skill 0–20) shoots; f.sub (0–20) is her submission game. Muay Thai answers with
   the clinch, footwork, power and knees — no new stats for our fighters. A tap ends the bout like a knockout.
   s.gprep: the underground training plan ("sprawl" | "escape" | "strike"). */
const GR={tdTry:.16,tdK:.012,tdMax:.5,tdBase:.38,tdD:.035,escBase:.2,escK:.03,subTry:.3,subBase:.06,subK:.022,reset:4,gnp:1.1,knee:.2};
function grapEx(F,at,df,rng,log,md){const nm=v=>Array.isArray(v)?v[Math.floor(rng()*v.length)]:v;
  const L=(s,t,k,ev,x)=>log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:s===F.A?"A":s===F.B?"B":"x",t,k,ev,...x});
  const g=F.gnd;
  if(g){const T=g.top,B=g.bot,ta=T.f.a,ba=B.f.a;g.t++;
    const bS=T.burst&&T.burst.k==="sub"?T.burst:null;
    const esc=ba.power*.3+ba.clinch*.25+ba.iq*.2+ba.foot*.15+ba.stamina*.1+(B.gprep==="escape"?3:0),ctl=(T.f.grap||ta.clinch)*.8+ta.power*.2;
    const escP=clamp(GR.escBase+(esc-ctl)*GR.escK+(B.sta-T.sta)/400-(bS?.08:0),.06,.6);
    if(rng()<escP){F.gnd=null;B.sta=clamp(B.sta-3,0,100);L(B,`${B.name} 推开对方脱身，站了起来！`,"hit","standup",{an:B.name,dn:T.name});return true;}
    if(g.t>=GR.reset){F.gnd=null;L(null,`两人在地上僵持太久，裁判把她们分开站起`,"miss","reset",{an:T.name,dn:B.name});return true;}
    T.sta=clamp(T.sta-2,0,100);B.sta=clamp(B.sta-4,0,100);
    if(T.f.sub&&rng()<GR.subTry+(B.hp<40?.1:0)+(bS?.3:0)){const def=ba.iq*.4+ba.power*.3+ba.stamina*.3+(B.gprep==="escape"?3:0);
      const p=clamp(GR.subBase+(T.f.sub-def)*GR.subK+(100-B.sta)/600+(B.hp<40?.06:0)+(T.sk.sub||0)+(bS?.12*bS.pw:0),.02,.45);
      if(rng()<p){F.over=true;F.gnd=null;F.result={win:T===F.A?"A":"B",type:"降服（认输）",round:F.round,sub:true};
        L(T,`${T.name} ${g.sub=nm(T.f.subName)||"臂锁"}勒紧了！ ${B.name} 拍地认输！`,"big","tap",{an:T.name,dn:B.name});return true;}
      B.sta=clamp(B.sta-6,0,100);T.sta=clamp(T.sta-4,0,100);T.pts+=.5;T.rpts+=.5;
      L(T,`${T.name} 寻找机会：${nm(T.f.subName)||"臂锁"} — ${B.name} 扭身挣脱了！`,"hit","subtry",{an:T.name,dn:B.name});return true;}
    const dmg=GR.gnp*(.6+ta.power/25)*(1.25-ba.dur/40)*(.7+rng()*.6)*(1+(T.sk.gnp||0));
    B.hp-=dmg;B.sta=clamp(B.sta-dmg*STA.hit,0,100);T.pts+=.7;T.rpts+=.7;T.landed++;T.thrown++;T.dmgDealt+=dmg;T.rdmg+=dmg;T.rlanded++;T.rthrown++;
    L(T,`${T.name} 骑上去从上往下砸！`,"hit","gnp",{an:T.name,dn:B.name,w:"punch"});
    if(B.hp<=0){F.over=true;F.gnd=null;F.result={win:T===F.A?"A":"B",type:"TKO（地面砸拳）",round:F.round};L(T,`${B.name} 无法防守了，裁判上前终止！`,"big","ko",{an:T.name,dn:B.name});}
    return true;}
  if(!at.f.grap)return false;
  const a=at.f.a,d=df.f.a,bT=at.burst&&at.burst.k==="td"?at.burst:null;
  if(rng()>=clamp(GR.tdTry+at.f.grap*GR.tdK+(at.sk.tdTry||0)+(bT?.35:0),0,bT?.85:GR.tdMax))return false;
  const defv=d.clinch*.35+d.foot*.25+d.power*.2+d.iq*.2+(df.gprep==="sprawl"?3:0)+(df.sk.sprawl||0);
  const p=clamp(GR.tdBase+(at.f.grap-defv)*GR.tdD-(100-at.sta)/400+(100-df.sta)/500-(md.evade||0)+(bT?.12*bT.pw:0),.08,.85);
  at.sta=clamp(at.sta-4,0,100);at.thrown++;at.rthrown++;
  if(rng()<p){F.gnd={top:at,bot:df,t:0};const dmg=2+a.power*.15;df.hp-=dmg;df.sta=clamp(df.sta-5,0,100);/* WMC 14.3.5: a throw without a Muay Thai weapon scores nothing */at.landed++;at.rlanded++;at.dmgDealt+=dmg;at.rdmg+=dmg;
    const TN=at.f.tdName,tdi=Array.isArray(TN)?Math.floor(rng()*TN.length):-1; /* v1.91.65: the throw picked for the commentary also tells the ring how the victim flies */
    L(at,`${at.name} ${(tdi>=0?TN[tdi]:TN)||"抱摔"} 摔倒了${df.name}！`,"big","takedown",{an:at.name,dn:df.name,tdSt:(at.f.tdSty&&at.f.tdSty[tdi])||null});
    if(df.hp<=0){F.over=true;F.gnd=null;F.result={win:at===F.A?"A":"B",type:"KO",round:F.round};L(at,`${df.name} 重重摔在地上起不来！`,"big","ko",{an:at.name,dn:df.name});}
    return true;}
  /* the sprawl — and Muay Thai's answer: grab the neck and knee the shooter */
  const kneeP=clamp(GR.knee+(d.knee+d.clinch-a.clinch*1.2)*.015+(df.gprep==="sprawl"?.08:0),.05,.5);
  if(rng()<kneeP){const dmg=1.3*W_INFO.knee.imp*(.7+rng()*.5)*(.6+d.power/25)*(1.25-a.dur/40)*(1+(df.sk.dmg.knee||0));at.hp-=dmg;at.sta=clamp(at.sta-dmg*STA.hit,0,100);
    df.pts+=1;df.rpts+=1;df.landed++;df.thrown++;df.wl.knee++;df.dmgDealt+=dmg;df.rw.knee++;df.rdmg+=dmg;df.rlanded++;df.rthrown++;
    L(df,`${at.name} 冲上去抱——${df.name} 压住脖子狠狠一膝！`,"hit","counter",{an:df.name,dn:at.name,w:"knee",mw:"knee"});
    if(at.hp<=0){F.over=true;F.result={win:df===F.A?"A":"B",type:"KO",round:F.round};L(df,`${at.name} 倒下起不来！泰拳的膝终结比赛`,"big","ko",{an:df.name,dn:at.name,koSide:df===F.A?"A":"B"});}}
  else L(df,`${df.name} 撤腿防住了抱摔，来自${at.name}！`,"miss","sprawl",{an:at.name,dn:df.name});
  return true;}
function fightEx(F){const rng=F.rng,log=[],ex=F.ex,mA=F.mA,mB=F.mB;
  /* v1.91.279 (Man): Ladda's venom — she hits the same weak spot again and again; each repeat leaves a poison-like stack that drains blood and breath every exchange until the round ends (halves at the bell) */
  for(const s of [F.A,F.B])if(s.ven>0&&!F.over&&s.hp>0){const o=s===F.A?F.B:F.A,V=o.f.venom||VENOM0;s.hp-=s.ven*V.hp;s.sta=clamp(s.sta-s.ven*V.sta,0,100);
    if(s.hp<=0){s.hp=1;}}
  for(const s of [F.A,F.B])if(s.f.hurt&&!F.over&&s.hp>0){const w=hurtW(s),H=s.f.hurt;s.hp=Math.min(s.hp0,s.hp+H.rec*w);s.sta=clamp(s.sta+H.rec*w*1.5,0,100);
    if(w>.45&&!s.hurtSaid){s.hurtSaid=1;log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:s===F.A?"A":"B",t:`${s.name}越流血越冷静——守得更紧、躲得更利，呼吸恢复得快得不像人`,k:"big",ev:"wake",an:s.name,dn:s.name});}}
  for(const s of [F.A,F.B])if(s.autoSkill!==false){const e=aiSkill(F,s,rng);if(e)log.push(e);}
  {
    // v1.5 "blood boiling" mode: a canon fighter who is hurt and behind can snap once per fight
    for(const s of [F.A,F.B]){{const o=s===F.A?F.B:F.A;if(s.f.canon&&(s.f.camp==="player"||o.f.canon)&&!s.rageUsed&&ex>2){const behind=F.cards.reduce((x,c)=>x+(s===F.A?c[0]-c[1]:c[1]-c[0]),0)<0||s.kd>0;
      // v1.10: easier to trigger (hurt OR behind), and guaranteed in round 2 of the player's first fight
      const forced=F.forceRage&&s===F.A&&s.f.camp==="player"&&F.round>=2&&ex>=4;
      const need=(s.hp<62&&behind)||s.hp<45||(F.round>=2&&behind&&s.hp<75);
      if(forced||(need&&rng()<(s.f.camp==="player"?.03+(s.f.bond||0)/1500+(s.f.morale||60)/2400:.08))){s.rageUsed=true;s.rage=4;log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:s===F.A?"A":"B",t:`${s.name} 杀红了眼！爆气模式！`,k:"big",ev:"rage",rid:s.f.id,an:s.name,dn:o.name});}}}}
    for(const s of [F.A,F.B])if(s.cpy&&s.cpy.say&&!F.over){s.cpy.say=0;const o=s===F.A?F.B:F.A,wn={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"}[s.cpy.w];
      log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:s===F.A?"A":"B",k:"big",an:s.name,dn:o.name,t:`复刻之眼！ ${s.name}记住了${wn}，来自${o.name}，这回合要原样还给`});}
    for(const s of [F.A,F.B])if(s.phNew&&!F.over){s.phNew=false;const P=s.ph,o=s===F.A?F.B:F.A;if(P.self){s.hp-=P.self;s.rage=Math.max(s.rage||0,5);}
      if(P.say)log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:s===F.A?"A":"B",t:P.say,k:"big",ev:"phase",ph:P.n,an:s.name,dn:o.name});
      if(P.fst==="read"&&s.readSty)log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:s===F.A?"A":"B",k:"big",an:s.name,dn:o.name,
        t:s.readHit?`${s.name}只扫了一眼，马上改变节奏……像早就知道她的路数：${o.name} `:`${s.name}照数据移动过去等着……可是${o.name}不在那里——数据读不透${o.name}！`});}
    const ini=s=>{const a=s.f.a,m=s===F.A?mA:mB;return (s.ph&&s.ph.ini||0)-s.legs/12+effA(s,"speed")*.3+a.foot*.15+a.iq*.2+a.comp*.1+m.aggr*10+rng()*9+(s.sta-60)/12;};
    const initiativeGap=ini(F.A)-ini(F.B);const [at,df]=rng()<clamp(.5+initiativeGap/30,.2,.8)?[F.A,F.B]:[F.B,F.A];const ma=at===F.A?mA:mB,md=at===F.A?mB:mA;
    const a=at.f.a,d=df.f.a;
    if(F.gnd||at.f.grap){if(grapEx(F,at,df,rng,log,md)){for(const s of [F.A,F.B])s.sta=clamp(s.sta+STA.ex+s.f.a.stamina*STA.exK+s.sk.regen,0,100);
      for(const s of [F.A,F.B])if(s.burst&&--s.burst.left<=0)s.burst=null;F.ex++;F.rlog.push(...log);return log;}}
    // clinch?
    const eAt=styEW(at),eDf=styEW(df),lAt=styEL(at),lDf=styEL(df);
    const clinch=rng()<clamp(.12+ma.cl+(a.clinch-d.foot)*.02+Math.max(0,BAL.clGap-d.clinch)*BAL.clK+(eAt&&eAt.cl||0)+(lAt&&lAt.cl<0?lAt.cl:0),.03,.55); // v1.87.4: a fighter who never trained the clinch gets tied up more
    const items=clinch?[["knee",a.knee*ma.w.knee],["elbow",a.elbow*ma.w.elbow*.8]]:
      [["punch",a.punch*ma.w.punch],["kick",a.kick*ma.w.kick],["knee",a.knee*ma.w.knee*.5],["elbow",a.elbow*ma.w.elbow*.6]];
    const bA=at.burst&&at.burst.k==="atk"?at.burst:null,bD=df.burst&&df.burst.k==="def"?df.burst:null;
    const wpn=pickW(rng,items.map(([k,v])=>[k,Math.pow(v,1.6)*(bA&&bA.w===k?4:1)]));
    const atk=effA(at,wpn)*.7+effA(at,"speed")*.15+a.iq*.15;
    // v1.87.4: knowing a weapon helps to defend it, so dumping punches/knees/elbows leaves a hole
    const def=clinch?((d.clinch+df.sk.clDef)*.5+d.guard*.3+d.iq*.2):(d.guard*.42+d.foot*.25+d.iq*.18+d[wpn]*BAL.wdef);
    const fatA=(100-at.sta)/100*.22,fatD=(100-df.sta)/100*.12;
    const fury=at.trait==="fury"?clamp((70-at.hp)/50,0,1)*(at.trk!=null?at.trk:1):0; // v1.38 → v1.87 trait: the more she is hurt, the more dangerous
    /* v1.87 traits that fire mid-fight */
    if(df.trait==="wits"&&df.hp<TRV.witsHp&&!df.witsOn){df.witsOn=1;log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:df===F.A?"A":"B",t:`${df.name}明明伤得很重却冷静下来，特殊机敏！躲得比之前更灵巧`,k:"big",ev:"wake",an:df.name,dn:at.name});}
    for(const S of [at,df])if(S.trait==="tempo"&&!S.tempoOn&&(F.round>=F.rounds||S.hp<50)){S.tempoOn=1;const O=S===at?df:at;if(!S.ctrW){S.ctrW=oppTop(O.f);S.ctrK=S.trk;O.prep-=CTR_READ*(S.trk!=null?S.trk:1);}log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:S===F.A?"A":"B",t:`${S.name}改变节奏！神之时机，完全看穿了${O.name} `,k:"big",ev:"wake",an:S.name,dn:O.name});}
    if(fury>.4&&!at.wake){at.wake=1;log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:at===F.A?"A":"B",t:`${at.name}流着血还在笑……越痛越凶！眼神变了！`,k:"big",ev:"wake",an:at.name,dn:df.name});}
    /* v1.87.4 balance: one weapon thrown again and again gets read inside the round, and a kick can be checked by a tight guard and good feet */
    const rtw=at.rtw||(at.rtw={punch:0,kick:0,knee:0,elbow:0}),rep=at.rthrown>=3?Math.max(0,(rtw[wpn]||0)/at.rthrown-BAL.repFree)*BAL.repPen:0;
    const chkP=wpn==="kick"&&!clinch?clamp((d.guard*.55+d.foot*.45-effA(at,"speed")*.3-BAL.chkBase)*BAL.chkK+rep*.6,0,BAL.chkMax):0;
    const hitP=clamp(.42-rep+ownHit(at,df)+fury*.04+(atk-def)*.03+at.prep+at.mor+(at.careMor||0)-fatA+fatD-md.evade-md.guard-df.sk.evade-(df.ctrW===wpn?CTR_W*(df.ctrK!=null?df.ctrK:1):0)+(at.sk.hit[wpn]||0)+(at.hp<45?at.sk.clutch:0)+(at.rage?.1:0)+(at.gprep==="strike"&&F.open?.04:0)+(at.ph&&at.ph.hit||0)-(df.ph&&df.ph.ev||0)-(df.f.hurt?df.f.hurt.ev*hurtW(df):0)-(df.f.venom&&(at.ven||0)>=(df.f.venom.max||4)?(df.f.venom.prey||0):0)-(at.tac.target==="head"?.015:0)+df.legs/400+(bA&&bA.w===wpn?.12*bA.pw:0)-(bD?.12*bD.pw:0)+(wpn==="punch"?WID.comboHit*Math.min(WID.comboMax,at.combo||0):0)-(!clinch&&(wpn==="elbow"||wpn==="knee")&&eDf&&eDf.reach?eDf.reach:0),.12,.9)*(at.trait==="flow"?trm(TRV.flowAtk,at):1)*(df.trait==="flow"?trm(TRV.flowDef,df):1)*(df.witsOn?trm(TRV.wits,df):1)*(df.trait==="eye"?trm(TRV.eyeDef,df):1)*(1+fury*TRV.furyHit)*(at.libOn?trm(TRV.libHit,at):1)*chTraitHit(F,at,df);
    if(eDf&&eDf.chase)at.sta=clamp(at.sta-eDf.chase,0,100);
    at.thrown++;at.rthrown++;rtw[wpn]=(rtw[wpn]||0)+1;at.sta=clamp(at.sta-STA.drain*W_INFO[wpn].cost*(STA.cA-a.stamina/STA.cB)*ma.sta*(1+Math.max(0,ma.aggr))*(1-at.sk.staSave),0,100);
    const tx=TXT[wpn][Math.floor(rng()*TXT[wpn].length)];
    const checked=chkP>0&&rng()<chkP;
    if(checked){ownMiss(F,at,df,log);at.combo=0;at.legs=Math.min(60,at.legs+BAL.chkLegs);at.sta=clamp(at.sta-BAL.chkSta,0,100);at.hp-=BAL.chkHp;df.pts+=.3;df.rpts+=.3;
      log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:df===F.A?"A":"B",t:`${df.name} 抬胫接下踢腿，来自${at.name}！胫碰胫！`,k:"miss",ev:"miss",mk:"check",w:wpn,cl:clinch,mside:at===F.A?"A":"B",an:at.name,dn:df.name});}
    else if(rng()<hitP){
      const crit=rng()<(at.rage?.35:.07+((at.sk.scCrit&&(at.sk.scCrit[wpn]||0)+(at.sk.scCrit.all||0))||0)+(at.trait==="bb_sorry"&&wpn==="elbow"?.08*(at.trk!=null?at.trk:1):0)+(wpn==="elbow"?WID.elbowCrit:0));const scp=typeof scProc==="function"?(crit?scProc(F,at,"crit",wpn):at.hp<45?scProc(F,at,"clutch"):null):null;const q=crit?(wpn==="elbow"?WID.elbowQ:1.6):.6+rng()*.6;if(at.rage)at.rage--;
      let dmg=1.35*W_INFO[wpn].imp*q*(.6+(BAL.specPow?effA(at,"power"):a.power)/25)*(1-d.guard/70)*(1.25-d.dur/40)*(1+(at.sk.dmg[wpn]||0))*(bA&&bA.w===wpn?1+.3*bA.pw:1)*(1+fury*TRV.furyDmg)*(at.libOn?trm(TRV.lib,at):1)*(at.trait==="rock"?trm(TRV.rockAtk,at):1)*(df.trait==="rock"?trm(TRV.rockDef,df):1)*(at.ph&&at.ph.dmg||1)*(at.f.camp==="player"?1+(HERO_D[at.f.id]||0):1)*(1+(at.titleD||0))*(df.f.hurt?1-df.f.hurt.def*hurtW(df):1)*(at.trait==="cb_wave"?(F.round===at.waveR?1+.2*(at.trk!=null?at.trk:1):.96):1)*(1+(eAt&&eAt.dmg||0))*(1-(eDf&&eDf.ldmg||0))*vetSoft(at,df)*ownDmg(at);const tg=at.tac.target;if(eAt&&(eAt.dmg||eAt.cl>0&&clinch))edgeSay(F,at,df,log);if(eDf&&eDf.reach&&(wpn==="elbow"||wpn==="knee")&&!clinch)edgeSay(F,df,at,log);
      if(tg==="head")dmg*=1.1;if(tg==="body"){dmg*=.9;df.sta=clamp(df.sta-dmg*.9,0,100);}if(tg==="legs"&&(wpn==="kick"||wpn==="knee")){dmg*=.85;df.legs=Math.min(60,df.legs+dmg*.8);}
      if(wpn==="kick")df.sta=clamp(df.sta-dmg*WID.kickSta,0,100);if(wpn==="knee"&&clinch){df.sta=clamp(df.sta-dmg*WID.kneeClSta,0,100);if(crit){df.sta=clamp(df.sta-WID.kneeCritSta,0,100);df.gasp=1;}}
      if(at.f.venom){const V=at.f.venom,z=wpn+"/"+tg;if(at.venZ===z||(at.venZ&&at.venZ.split("/")[1]===tg&&rng()<.5)){const v0=df.ven||0;df.ven=Math.min(V.max,v0+1);
        if(df.ven>=2&&!df.venSaid){df.venSaid=1;log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:"x",t:`毒！ ${at.name}再打同一处——${df.name}呼吸开始不顺，旧伤像中毒一样火辣辣地痛`,k:"warn",ev:"venom",an:at.name,dn:df.name,venom:1});}
        else if(df.ven===V.max&&v0<V.max){log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:"x",t:`毒发全身！ ${df.name}双腿开始发抖，每一拍都像血在不停流走`,k:"warn",ev:"venom",an:at.name,dn:df.name,venom:1});if(V.prey&&!at.preySaid){at.preySaid=1;log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:"x",t:`${at.name}退开绕着圈，咧嘴笑着，让毒替她工作……像等猎物没力气的蛇`,k:"warn"});}}}
        at.venZ=z;}
      // v1.32 "flash knockout": a clean crit to the head can drop anyone early — rarer for durable/guarded fighters, likelier when the attacker clearly outclasses
      if(crit&&tg!=="body"&&(wpn!=="punch"||a.power>=10)&&rng()<clamp(.16+(eAt&&eAt.flash||0)+(wpn==="kick"&&tg==="head"?WID.kickFlash:0)+(ovr(a)-ovr(d))*.06-(d.dur-8)*.012+Math.max(0,a.power-12)*BAL.flashPow,.05,.45)){dmg+=10+rng()*8;at.flash=1;}
      at.rw[wpn]++;at.rdmg+=dmg;at.rlanded++;
      df.hp-=dmg;df.sta=clamp(df.sta-dmg*STA.hit*(df.f.hurt?1-df.f.hurt.sta*hurtW(df):1),0,100);at.landed++;at.wl[wpn]++;at.dmgDealt+=dmg;const p=W_INFO[wpn].pts*q*(1+(at.sk.pts[wpn]||0))*(df.trait==="rock"?trm(TRV.rockPts,df):1)*(at.trait==="bb_sorry"&&(wpn==="punch"||wpn==="kick")?.9:1)*(wpn==="punch"?1+WID.comboPts*Math.min(WID.comboMax,at.combo||0):1);at.pts+=p;at.rpts+=p;
      ownLand(F,at,df,log);if(wpn==="punch")at.combo=(at.combo||0)+1;df.combo=0; /* combo = punches landed since she last missed or got hit */
      if(at.trait==="tt_calc"&&wpn==="kick")at.calcN=(at.calcN||0)+1;if(df.trait==="bb_bua"&&(crit||dmg>6))df.buaN=Math.min(5,(df.buaN||0)+1);
      log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:at===F.A?"A":"B",t:`${at.name} ${tx}${crit?"——重重命中！":""}${wpn==="punch"&&at.combo>=3?` 组合拳 ${at.combo} 连中！`:""}${df.gasp?` ${df.name}喘了！`:""}`,k:crit?"big":"hit",ev:"hit",w:wpn,cl:clinch,crit,combo:wpn==="punch"?at.combo:0,an:at.name,dn:df.name,sc:scp});df.gasp=0;
      if(wpn==="elbow"&&rng()<(crit?WID.cutCrit:q>1.15?WID.cutHard:WID.cutSoft)){df.cuts++;log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:"x",t:`${df.name} 被肘划开，眉毛流血了`,k:"warn",ev:"cut",an:at.name,dn:df.name,cs:df===F.A?"A":"B"});
        if(df.cuts>=2&&df.crewCut&&!df.crewSaid){df.crewSaid=1;log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:"x",t:`助手赶紧按住伤口止血${df.name} 在医生上台前止住了血`,k:"rec",an:at.name,dn:df.name});}
        if(df.cuts>=2&&rng()<(df.cuts>=3?WID.docStop3:WID.docStop)*(1-(df.crewCut||0))){F.over=true;F.result={win:at===F.A?"A":"B",type:"TKO（医生终止）",round:F.round};}}
      if(!F.over&&df.hp<=0){at.flash=0;F.over=true;F.result={win:at===F.A?"A":"B",type:rng()<.5?"KO":"TKO",round:F.round};
        log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:at===F.A?"A":"B",t:`${df.name} 倒下站不起来！裁判挥手终止比赛`,k:"big",ev:"ko",an:at.name,dn:df.name});}
      else if(!F.over&&at.flash){at.flash=0;df.kd++;at.pts+=3;at.rpts+=3;
        if(df.hp<62||df.kd>=2||rng()<.18){F.over=true;F.result={win:at===F.A?"A":"B",type:"KO",round:F.round};
          log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:at===F.A?"A":"B",t:`${df.name} 立刻倒下！裁判数满十秒，KO！第${F.round}回合 !`,k:"big",ev:"ko",an:at.name,dn:df.name});}
        else log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:at===F.A?"A":"B",t:`${df.name} 倒下！在数完之前站起来了`,k:"big",ev:"kd",an:at.name,dn:df.name});}
      else if(!F.over&&df.hp<40&&dmg>6&&rng()<.35*(1-.03*(df.buaN||0))){df.kd++;df.hp+=8;at.pts+=3;at.rpts+=3;
        log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:at===F.A?"A":"B",t:`${df.name} 倒下！裁判开始数……站起来了`,k:"big",ev:"kd",an:at.name,dn:df.name});
        if(df.kd>=3){F.over=true;F.result={win:at===F.A?"A":"B",type:"TKO（3次击倒）",round:F.round};}}
    } else {
      ownMiss(F,at,df,log);const sorry=df.trait==="bb_sorry"&&df.sorryR!==F.round;
      const ctrP=sorry?1:clamp(d.counter/20*.32+(eDf&&eDf.ctr||0)+md.ctr-fatD+df.sk.ctr+(df.rage?.2:0)+(bD?.18*bD.pw:0)+(df.trait==="tt_calc"?Math.min(.16,.02*(df.calcN||0))*(df.trk!=null?df.trk:1):0)+(df.own==="fah"?OWNV.fahC*(df.os||0):0),0,.8)*(df.trait==="eye"?trm(TRV.eyeCtr,df):1)*(at.trait==="cb_unread"?1-.15*(at.trk!=null?at.trk:1):1)*(df.trait==="cb_unread"?.9:1)*(eAt&&eAt.noCtr?1-eAt.noCtr:1)*(clinch&&eAt&&eAt.clNoCtr?1-eAt.clNoCtr:1);if(eAt&&(eAt.noCtr||clinch&&eAt.clNoCtr))edgeSay(F,at,df,log);if(eDf&&eDf.ctr)edgeSay(F,df,at,log);
      if(rng()<ctrP){at.combo=0;const cw=sorry?"elbow":(clinch?[["knee",d.knee],["elbow",d.elbow]]:[["punch",d.punch],["kick",d.kick],["elbow",d.elbow*.95]]).sort((x,y)=>y[1]-x[1])[0][0];if(sorry)df.sorryR=F.round;
        const rc=!!df.rage||rng()<WID.ctrCrit+d.counter/20*WID.ctrCritK+(df.sk.scCrit&&(df.sk.scCrit.all||0)||0);if(df.rage)df.rage--;const dmg=1.3*W_INFO[cw].imp*(rc?WID.ctrCritQ:.7+rng()*.5)*(.6+(BAL.specPow?effA(df,"power"):d.power)/25)*(1-a.guard/70)*(1.25-a.dur/40)*(1+d.counter/20*WID.ctrDmgK+df.sk.ctrDmg+(df.trait==="bb_bua"?.04*(df.buaN||0)*(df.trk!=null?df.trk:1):0))*(df.libOn?trm(TRV.lib,df):1)*(df.trait==="rock"?trm(TRV.rockAtk,df):1)*(at.trait==="rock"?trm(TRV.rockDef,at):1)*vetSoft(df,at)*ownDmg(df);if(df.own==="rin")ownAdd(F,df,log,5);else ownLand(F,df,at,log);
        at.hp-=dmg;at.sta=clamp(at.sta-dmg*STA.hit,0,100);df.landed++;df.thrown++;df.wl[cw]++;df.dmgDealt+=dmg;df.rw[cw]++;df.rdmg+=dmg;df.rlanded++;df.rthrown++;const p=W_INFO[cw].pts*.9;df.pts+=p;df.rpts+=p;
        log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:df===F.A?"A":"B",t:`${at.name} 落空——${df.name} 反击，用的是${cw==="kick"?"腿":cw==="elbow"?"肘":cw==="knee"?"膝":"拳"}，结结实实命中！${rc?" 反击暴击！":""}`,k:rc?"big":"hit",ev:"counter",crit:rc,w:cw,mw:wpn,an:df.name,dn:at.name,sc:typeof scProc==="function"?scProc(F,df,"ctr"):null});
        if(at.hp<=0){F.over=true;F.result={win:df===F.A?"A":"B",type:"KO",round:F.round};log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:"x",t:`${at.name} 倒下起不来！KO胜`,k:"big",ev:"ko",an:df.name,dn:at.name,koSide:df===F.A?"A":"B"});}
        else if(rc&&cw!=="kick"&&rng()<clamp(WID.ctrKD+(ovr(d)-ovr(a))*.04-(a.dur-8)*.012,.05,.4)){at.kd++;df.pts+=3;df.rpts+=3;if(cw==="elbow"&&rng()<WID.cutHard*2)at.cuts++;
          if(at.hp<55||at.kd>=2){F.over=true;F.result={win:df===F.A?"A":"B",type:"KO",round:F.round};log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:df===F.A?"A":"B",t:`只用一拍反击 ${at.name}立刻倒下！数满十秒，KO！`,k:"big",ev:"ko",an:df.name,dn:at.name});}
          else log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:df===F.A?"A":"B",t:`${at.name}被反击打倒！在数完之前站起来了`,k:"big",ev:"kd",an:df.name,dn:at.name});}
      } else if(rng()<.45){const mi=Math.floor(rng()*4); /* v1.91.561: the picture says the same thing as the line (dodged · guarded · stepped back · slipped) */
        log.push({ha:F.A.hp,hb:F.B.hp,sa:F.A.sta,sb:F.B.sta,s:"x",t:`${at.name} ${tx} 但 ${df.name} ${TXT.miss[mi]}`,k:"miss",ev:"miss",mk:["dodge","guard","back","slip"][mi],w:wpn,cl:clinch,mside:at===F.A?"A":"B",an:at.name,dn:df.name,sc:typeof scProc==="function"?scProc(F,df,"evade"):null});}
    }
    for(const s of [F.A,F.B])s.sta=clamp(s.sta+STA.ex+s.f.a.stamina*STA.exK+s.sk.regen+(s.trait==="tt_laugh"?.1*(s.trk!=null?s.trk:1):0),0,100);
    for(const s of [F.A,F.B])if(s.burst&&--s.burst.left<=0)s.burst=null;
  }
  F.ex++;F.rlog.push(...log);return log;}
let RND_REC={b:6,d:.3},RND_REC_EV=RND_REC; /* v1.90.4: HP back between rounds is 3/4 of the old amount (KOs ~25% → ~31% in sims) — the Loy brawl uses the same rate and gets a little more back between bouts instead */
const STA={cNorm:.6,cMin:.6,cBonus:.5,qf:.4,fah:7,hit:.25,drain:1.15,cA:1.15,cB:70,ex:0,exK:1/120,brk:16,brkK:.8,prep:4,cond:3,care:20,careHp:5,ai:.3};
function careSide(s,q){s.sta=clamp(s.sta+q*STA.care,0,100);s.hp=clamp(s.hp+q*STA.careHp,0,Math.max(100,s.hp0||100));}
function roundFinish(F){const log=F.rlog,kd0=F.kd0;for(const s of [F.A,F.B])s.burst=null;
  // judges
  const dif=(F.A.rpts-F.B.rpts)+(F.B.kd-kd0.B-(F.A.kd-kd0.A))*3;
  let card=[10,10];if(dif>.4)card=[10,9];if(dif<-.4)card=[9,10];
  if(F.B.kd>kd0.B&&dif>4)card=[10,8];if(F.A.kd>kd0.A&&dif<-4)card=[8,10];
  /* v1.91.521 (Man: "score by the real Muay Thai rules"; WMC rule 14.4.7): counted twice in the round and lost it = 10–7 */
  if(F.B.kd-kd0.B>=2&&dif>4)card=[10,7];if(F.A.kd-kd0.A>=2&&dif<-4)card=[7,10];
  F.cards.push(card);F.logs.push(log);
  /* v1.87.2: a fighter gets her breath back between rounds — tougher fighters recover more — so long bouts are not just a slow knockout
     v1.88: stamina no longer refills by itself. A break gives back a little (conditioning, last week's fight prep), the corner does the rest:
     the player's corner mini-game in a live fight, an average corner for everyone else. */
  if(!F.over){aiCornerBack(F.B);if(!F.live)aiCornerBack(F.A);else F.A.skSpent=0;}
  for(const s of [F.A,F.B])if(s.ven)s.ven=Math.floor(s.ven/2); /* v1.91.279: venom halves at the bell */
  for(const s of [F.A,F.B]){s.sta=clamp(s.sta+(s.brk||0)*(1+(s.crewRub||0)),0,100);if(s.f.hurt)s.hp+=s.f.hurt.rnd*hurtW(s);s.hp=clamp(s.hp+((F.ev?RND_REC_EV:RND_REC).b+s.f.a.dur*(F.ev?RND_REC_EV:RND_REC).d)*(1+(s.crewHp||0)),0,Math.max(100,s.hp0||100));
    } /* v1.89.1: corner mini-games are off — everyone gets her breath back between rounds again (16 + stamina×0.8, plus conditioning / fight prep / Fah's bonus); careSide/applyCare stay for a mini-game later */
  if(!F.over&&F.round>=F.rounds){F.over=true;const tA=F.cards.reduce((x,c)=>x+c[0],0),tB=F.cards.reduce((x,c)=>x+c[1],0);
    const pd=F.A.pts-F.B.pts;const tie=tA===tB;
    F.result=tie&&Math.abs(pd)<1?{win:"D",type:"平",round:F.round}:tie?{win:pd>0?"A":"B",type:"点数胜（优势）",round:F.round,score:`${tA}–${tB}`}:{win:tA>tB?"A":"B",type:"点数胜",round:F.round,score:`${Math.max(tA,tB)}–${Math.min(tA,tB)}`};
    /* v1.91.514 (Man: "side-quest / hat-gang fights losing on points feels odd"): a street fight has no judges — whoever was on top at the end drives the other off.
       Same winner as before (no balance change), only the wording; no scorecard shown */
    /* v1.91.543: …but not a regional title bout, a local ring or the Naka night — those fighters carry camp "quest" too, and lost their scorecard */
    const off=f=>f.camp==="quest"&&!f.rg&&!f.rgLocal&&!f.nl;if(off(F.A.f)||off(F.B.f)){const R=F.result;R.score=null;R.street=1;R.type=R.win==="D"?"双方各退一步，散开了":R.win==="A"?"把对手赶走了":"打不过，退开了";}}
  return log;
}
function quickFight(fa,fb,seed,rounds,tacA){const F=newFight(fa,fb,{seed,rounds});F.A.tac=tacA||aiTac(fa,F.rng);F.B.tac=aiTac(fb,F.rng);
  while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);fightRound(F);}return F;}

// ---------- WORLD ----------
const TIER={local:{name:"区级",win:4000,lose:2000,rep:1.5},district:{name:"县级",win:9000,lose:4500,rep:3},
  semi:{name:"府赛半决赛",win:18000,lose:8000,rep:4},final:{name:"府冠军赛",win:50000,lose:20000,rep:8},exhibition:{name:"庙会比赛",win:2500,lose:1500,rep:.5},pro:{name:"庙会首日比赛",win:1500,lose:1000,rep:.5,off:1},evloy:{name:"水灯节夜晚的河边之战",win:0,lose:0,rep:.3,off:1},evxmas:{name:"圣诞夜之战",win:0,lose:0,rep:.3,off:1},evybg:{name:"和全馆的人对打",win:0,lose:0,rep:0,off:1},special:{name:"无差别级特别赛",win:8000,lose:4000,rep:2},
  quest:{name:"非正式比赛",win:0,lose:0,rep:.4,off:1},dm:{name:"死斗赛",win:0,lose:0,rep:.5,off:1},beast:{name:"奇葩比赛",win:7000,lose:2500,rep:1,off:1},lab:{name:"挑战维克特拳馆",win:18000,lose:8000,rep:3}};
// v1.90 (hidden): ศึกชิงเจ้าสี่ภาค — the regional chapter lives in region.js (+ road.js) and loads only once the chapter opens.
// Off for players until the whole chapter ships; #regiondev turns it on for testing on this device.
/* v1.91.568 (Man 28 Dec: "open it by itself when the countdown ends"): 30 Dec 2026, 18:00 in Thailand. rgsoon.js turns it on for a page that is already open */
const RG_AT=Date.UTC(2026,11,30,11,0);
let REGION_LIVE=Date.now()>=RG_AT;
TIER.region={name:"四地区冠军赛",win:12000,lose:5000,rep:2.5,off:1};
function regionOn(){if(REGION_LIVE)return true;try{if(typeof location!=="undefined"&&/regiondev/.test(location.hash||""))localStorage.setItem("mtm_regiondev","1");return localStorage.getItem("mtm_regiondev")==="1";}catch(e){return false;}}
const regionReady=G=>{const V=G.vec;if(V&&!V.legacy&&V.end2&&absWeek(G)>=(V.end2Abs||0)+2)return true;
  return arcDone(G,"vector")&&(!V||!!V.legacy||(G.honors||[]).filter(h=>h.kind==="province").length>=2);}; /* v1.91.567 (Man 28 Dec: "every old save past Arc 3 must get the letter"): the old two-year Vector story counts once it is over, seen to the end or run out — it still asked for two titles when its last scene had been missed */ /* v1.91.553 (Man 26 Dec): finishing Pailin's chapter is enough, won or lost, no titles asked; a very old save that never saw that ending still gets in on its third year with two titles · */ /* v1.91.248 (Man): arc 4 — once the Vector arc is over + two provincial titles */
const regionBlock=(G,wk)=>{const R=G.region;if(!R)return false;const s=G.season||1;if(R.trip&&R.trip.season===s&&R.trip.wk===wk)return true; /* the whole camp is on the road that week */
  return Object.values(R.champ||{}).some(c=>c&&c.next&&c.next.season===s&&c.next.wk===wk);}; /* …or at a regional championship bout */
let REGION_P=null;
function regionLoad(){if(typeof REGION!=="undefined")return Promise.resolve(REGION);if(REGION_P)return REGION_P;
  if(typeof window==="undefined"||!window.MTM_JS)return Promise.reject(new Error("no loader"));
  if(regionLoad.stale&&Date.now()-regionLoad.stale<60000)return Promise.reject(new Error("newer version online"));
  /* v1.91.535: a page left open for days asked for the chapter file of a newer build and broke half way — offer the update instead */
  const fresh=location.protocol!=="https:"||typeof verGT!=="function"?Promise.resolve(null):fetch("version.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).catch(()=>null);
  REGION_P=fresh.then(j=>{let tried="";try{tried=sessionStorage.getItem("mtm_upd_try")||"";}catch(e){}
    if(j&&j.v&&tried!==j.v&&verGT(j.v,VERSION)){UPD.newer=j.v;regionLoad.stale=Date.now();throw new Error("newer version online");}
    return window.MTM_JS((window.LANG==="en"?"region-en.js":window.LANG==="ja"?"region-ja.js":window.LANG==="zh"?"region-zh.js":"region.js")+"?v="+(window.MTM_BUILD||""));}).then(()=>{if(typeof REGION==="undefined")throw new Error("region.js did not run");return REGION;},e=>{REGION_P=null;throw e;});return REGION_P;}
function regionStart(G){if(G.region)return;const now=gameWeek(G),R=["north","isan","central","south"];
  G.region={edition:1,startAbs:now,belts:Object.fromEntries(R.map(r=>[r,{}])),trip:null,nextTripAbs:now+1,galaAbs:now+1,
    champ:Object.fromEntries(R.map(r=>[r,{state:"locked",fid:null,w:0,l:0}])),cups:[],meet:{},hall:[],pend:[],gc:[]};
  addMail(G,{kind:"letter",tone:"naka",rgi:1,from:"那伽能量饮料",title:"邀请函：四地区冠军赛",
    body:`诗里猜拳馆 经理 台启

诗里猜拳馆的名声已经传到曼谷，那伽能量饮料诚邀贵馆参加全国首个地区级锦标赛“四地区冠军赛”。

请在各地区集齐四府的府级腰带，再向北部、东北部、中部、南部的地区冠军挑战，争夺奖杯。

详情和远征计划请在 比赛 › 四地区冠军赛 查看。

敬祝 商祺
那伽能量饮料会长 格立`});}
/* weekly: send the invitation once the camp qualifies, tidy finished trips */
function regionWeek(G){if(typeof cupWeekly==="function")cupWeekly(G);if(typeof vecWeekly==="function")vecWeekly(G);if(typeof pdWeekly==="function")pdWeekly(G);/* v1.91.254: Arc 3 starts four weeks after the Golden Tiger */if(!regionOn()||G.casual)return;/* v1.91.567: Quick Mode has no such chapter — it opened there without a letter */if(!G.region){if(regionReady(G))regionStart(G);return;}
  if(typeof REGION!=="undefined"&&REGION.weekly)REGION.weekly(G);}
/* a regional bout just ended: queue it for region.js (it may still be loading) */
function regionAfterFight(G,b,ret,F){if(!G.region)return;G.region.pend=G.region.pend||[];G.region.lastRes={bid:b.id,res:ret?ret.res:null}; /* v1.91.93: the local-ring knockout reads the result straight after the bout */const rt=(F&&F.result&&F.result.type)||"";G.region.pend.push({bid:b.id,a:b.a,b:b.b,region:b.region,res:ret?ret.res:null,kdA:F&&F.A?F.A.kd||0:0,stop:!!rt&&!!F.result&&F.result.win!=="D"&&!F.result.score&&!F.result.street/* v1.91.543: read from the result, not from its Thai wording */});
  if(typeof REGION!=="undefined"&&REGION.flush)REGION.flush(G);}
function stageOf(w){return w<=20?"local":w<=40?"district":w<=50?"final":"off";}
const STAGE_NAME={local:"区赛",district:"县赛",final:"府冠军赛",off:"年末总结"};

function ployAura(w,G){if(G&&G.F&&G.F.ploy&&G.F.ploy.camp==="player")return 0;return G&&(G.season||1)===1?.6:.42;}
function startLv(f){if(f.id==="ploy")f.aura=ployAura(1);if(f.id==="ploy")f.lvl=5;else if(f.id==="fah")f.lvl=3;else if(f.camp==="npc")f.lvl=clamp(Math.round(ovr(f.a)-7),1,6);}
// v1.22 difficulty: easy = rivals grow slower + more class income; hard = rivals grow faster and use skills harder
const DIFF={easy:{rival:.7,ai:.6,inc:1.2,train:1.12,name:"轻松"},normal:{rival:1,ai:.8,inc:1,train:1,name:"普通"},hard:{rival:1.12,ai:.95,inc:.9,train:.97,name:"困难"}};
const dif=G=>DIFF[(G&&G.diff)||"normal"]||DIFF.normal;
// v1.48: seeded "random" for gameplay rolls outside fights, so a shared seed replays the same
function srand(G,salt){return mulberry32((((G&&G.seed)||1)+((G&&G.week)||0)*7919+(salt|0)*104729)>>>0)();}
function newGame(opts){
  const seed=(opts.seed??Math.floor(Math.random()*1e9))>>>0;const rng=mulberry32(seed);
  const G={v:1,timeV:3,snubV:2,dmSeenSeason:1,dmSeen:{},seed,week:1,diff:opts.diff||"normal",player:{name:opts.name||"通",gender:opts.gender||"m"},cash:60000,debt:120000,rep:5,lean:{v:3,nb:{},taught:{},op:{},did:{}},
    fac:{gym:0,airgym:0,recovery:0,classroom:0,brand:0,dorm:0,kitchen:0,hill:0,video:0,ring:0,clinic:0,shrine:0,van:0,sauna:0,lights:0,hall:0,daeng:1,assistants:0},stu:1,staff:[],rankMove:{A:{},B:{}},camp:{beauty:0},campUsed:null,levelUps:[],avatar:opts.avatar||null,F:{},rank:{A:{},B:{}},qual:{A:[],B:[]},finalists:{A:[],B:[]},semis:{A:[],B:[]},champ:{},
    bookings:[],offers:[],log:[],flags:{},seen:{},freeUsed:false,negWeeks:0,history:[],honors:[],awards:[],ended:null,lastReport:null,romance:null,lovers:[],lovWk:{},cardRd:2};
  for(const [id,d] of Object.entries(CANON))G.F[id]=baseFighter(id,d);
  for(const div of ["A","B"])NPC_NAMES[div].forEach(([n,l],i)=>{const id=`n${div}${i}`;G.F[id]=baseFighter(id,mkNPC(id,n,div,l,rng,i));});
  for(const f of Object.values(G.F))startLv(f);
  syncFighterAges(G);
  for(const f of Object.values(G.F))if(f.camp!=="player"&&f.camp!=="free"&&G.rank[f.div])G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};
  G.rank.A.kati={pts:0,w:0,l:0,d:0};
  ensureStageNPCs(G,"local");
  // v1.22 difficulty also moves where the two stars start
  {const d=G.diff;for(const id of ["ploy","fah"]){const adj=(d==="easy"?-.7:d==="hard"?.35:0)+(id==="ploy"?-.8:-1.5);/* v1.23: stars start lower, grow when beaten */const f=G.F[id];if(!f)continue;for(const [k] of ATTRS)f.a[k]=clamp(f.a[k]+adj,1,20);f.potential+=adj*.8;}}
  return G;
}
const roster=G=>Object.values(G.F).filter(f=>f.camp==="player");
/* v1.91.215 (Man): a fighter's purse follows her own name — rating 1000→1600 adds up to +50%, and a regional champion who joined us draws a crowd (+50%) so buying one pays for herself if she fights · wageOf: she is paid her contract, the 5,000/week the letter promised (it used to grow with level to ~8,900) */
const fameMult=f=>(1+clamp((ratingOf(f)-1000)/600,0,1)*.5+clamp((ratingOf(f)-1600)/200,0,1)*.25)* /* v1.91.217: keeps climbing to ×1.75 at 1800 */(f&&f.camp==="player"&&f.joinAbs!=null?1.5:1);
const wageOf=f=>f&&f.joinAbs!=null?f.wage:Math.round(f.wage*(1+(Math.min(f.lvl||1,15)-1)*.06)/100)*100; // v1.43: stars ask for more as they level up
const wages=G=>roster(G).reduce((s,f)=>s+wageOf(f),0)+(G.staff?G.staff.reduce((s,k)=>s+(STAFF[k]?staffWage(G,k):0),0):G.fac.assistants*2500)+(G.kids||[]).reduce((s,k)=>s+staffWage(G,k),0)+(typeof crewWeekly==="function"?crewWeekly(G):0);
// ---------- CAMP FACILITIES & STUDENTS ----------
// Fixed camp slots: rarity indicates acquisition difficulty, never an extra stat bonus.
const DECOR_RARITY={N:"#aab0ba",R:"#5ba9e8",SR:"#bd83e8",SSR:"#f4c75b",SS:"#ff8f62"};
const CAMP_DECOR={
 tree:{name:"树",items:{none:{name:"没有树",r:"N"},plain:{name:"本地树",r:"N"},blossom:{name:"喜马拉雅樱",r:"R",rep:15},sakura:{name:"樱花园",r:"SR",rep:30,year:2},champion:{name:"胜利之树",r:"SSR",honor:"province"},golden:{name:"传说的黄金树",r:"SS",titles:3},flame:{name:"凤凰木",r:"R",shop:1,price:22000},lilawadee:{name:"鸡蛋花树",r:"R",shop:1,price:28000},rachaphruek:{name:"金链花树",r:"SR",shop:1,price:55000},sritrang:{name:"蓝花楹",r:"R",shop:1,price:28000},thongkwao:{name:"紫铆",r:"R",shop:1,price:26000}}},
 gate:{name:"入口大门",items:{none:{name:"没有大门",r:"N"},plain:{name:"木门",r:"N"},painted:{name:"拳馆色大门",r:"R",fac:["brand",1]},lantern:{name:"灯笼大门",r:"SR",year:2,rep:18},trophy:{name:"奖杯大门",r:"SSR",honors:3},gold:{name:"黄金荣誉门",r:"SS",honors:8},lanna:{name:"兰纳柚木门",r:"SR",shop:1,price:60000},jade:{name:"翡翠门",r:"SR",shop:1,price:65000},indigo:{name:"蓝染布门",r:"SR",shop:1,price:58000},stucco:{name:"白灰泥门",r:"SR",shop:1,price:62000},bougain:{name:"九重葛拱门",r:"SR",shop:1,price:60000},marigold:{name:"万寿菊拱门",r:"SR",shop:1,price:60000}}},
 ring:{name:"拳台",items:{plain:{name:"原本的拳台",r:"N"},red:{name:"红色拳台",r:"R",fac:["ring",1]},blue:{name:"蓝色拳台",r:"R",fac:["ring",2]},sponsor:{name:"赞助拳台",r:"SR",rep:30},gold:{name:"冠军拳台",r:"SSR",honor:"province"},green:{name:"翡翠绿拳台",r:"R",shop:1,price:30000},purple:{name:"皇家紫拳台",r:"SR",shop:1,price:60000},black:{name:"午夜黑拳台",r:"SR",shop:1,price:75000},pink:{name:"粉彩红拳台",r:"R",shop:1,price:35000},orange:{name:"亮橙拳台",r:"R",shop:1,price:35000},yellow:{name:"向日葵黄拳台",r:"R",shop:1,price:35000}}},
 track:{name:"拳馆跑道",items:{dirt:{name:"泥土路",r:"N"},chalk:{name:"粉笔线",r:"R",fac:["hill",1]},gravel:{name:"碎石跑道",r:"SR",fac:["hill",2]},rubber:{name:"橡胶跑道",r:"SR",fac:["gym",2],rep:20},lantern:{name:"灯笼跑道",r:"SSR",year:3,rep:35},blue:{name:"蓝色跑道",r:"R",shop:1,price:30000},green:{name:"绿色跑道",r:"R",shop:1,price:30000},pink:{name:"粉色跑道",r:"R",shop:1,price:30000},yellow:{name:"黄色跑道",r:"R",shop:1,price:30000},goldcarpet:{name:"金地毯跑道",r:"SSR",beauty:1}}},
 vehicle:{name:"拳馆的车",items:{none:{name:"没有车",r:"N"},songthaew:{name:"双条车",r:"R",fac:["van",1]},minibus:{name:"面包车",r:"SR",fac:["van",2]},tourbus:{name:"拳馆巴士",r:"SR",fac:["van",2],rep:35},limo:{name:"豪华轿车",r:"SSR",fac:["van",2],rep:45,honor:"province"},goldvan:{name:"金色面包车",r:"SS",bossWins:10},rotdaeng:{name:"清迈红色双条车",r:"R",shop:1,price:40000},pinkvan:{name:"粉彩红面包车",r:"SR",shop:1,price:95000},bluevan:{name:"海洋蓝面包车",r:"SR",shop:1,price:85000},tuktuk:{name:"橙色嘟嘟车",r:"R",shop:1,price:45000},yellowthaew:{name:"黄色双条车",r:"R",shop:1,price:40000},citycar:{name:"E20轿车",r:"N",shop:1,price:60000},pickup:{name:"柴油双排皮卡",r:"R",shop:1,price:120000},vipvan:{name:"VIP柴油面包车",r:"SR",shop:1,price:180000},evsuv:{name:"电动SUV",r:"SSR",shop:1,price:380000},evvan:{name:"电动面包车",r:"SSR",shop:1,price:420000}}},
 bags:{name:"沙袋",items:{plain:{name:"旧沙袋",r:"N"},red:{name:"红色沙袋",r:"R",fac:["gym",1]},blue:{name:"蓝色沙袋",r:"R",fac:["gym",2]},team:{name:"拳馆徽章沙袋",r:"SR",rep:20},gold:{name:"冠军沙袋",r:"SSR",honors:5},green:{name:"军绿沙袋",r:"N",shop:1,price:8000},black:{name:"哑光黑沙袋",r:"R",shop:1,price:15000},pink:{name:"甜粉沙袋",r:"R",shop:1,price:15000},white:{name:"珍珠白沙袋",r:"N",shop:1,price:8000},orange:{name:"亮橙沙袋",r:"R",shop:1,price:15000},yellow:{name:"亮黄沙袋",r:"R",shop:1,price:15000}}}
};
const campWeekIndex=G=>gameWeek(G);
const goldRematchReady=G=>(G.gang&&G.gang.st>=5)&&campWeekIndex(G)>=(G.gangRematchAt||0);
const goldRematchLabel=G=>{const n=G.gangRematchAt||0;return "年 "+(Math.floor((n-1)/52)+1)+" 周"+(((n-1)%52)+1);};
const decorDefault=slot=>({tree:"plain",gate:"plain",ring:"plain",track:"dirt",vehicle:"none",bags:"plain"})[slot];
function decorUnlockReason(G,slot,key){const D=CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key];if(!D)return "未知装饰";if(G.decorUnlocks&&G.decorUnlocks[slot]&&G.decorUnlocks[slot].includes(key))return "";const need=[];
 if(D.shop)need.push("商店购买");
 if(D.rep&&G.rep<D.rep)need.push("名望 "+D.rep+"（现在 "+G.rep.toFixed(1)+")");
 if(D.fac&&(G.fac[D.fac[0]]||0)<D.fac[1])need.push("强化 "+FACILITIES[D.fac[0]].name+" 等级 "+D.fac[1]);
 if(D.year&&(G.season||1)<D.year)need.push("玩到年 "+D.year);
 if(D.honor&&!(G.honors||[]).some(h=>h.kind===D.honor))need.push("夺得府冠军");
 if(D.honors&&(G.honors||[]).length<D.honors)need.push("累积荣誉 "+D.honors+" 项（有 "+(G.honors||[]).length+")");
 if(D.titles&&(G.honors||[]).filter(h=>h.kind==="province").length<D.titles)need.push("夺得府冠军 "+D.titles+" 次");
 if(D.beauty&&(G.beautyWins||0)<D.beauty)need.push("赢得年度美丽拳馆评选");
 if(D.xq)need.push(D.xq);
 if(D.bossWins&&(G.goldHelmetWins||0)<D.bossWins)need.push("赢过金盔老大 "+D.bossWins+" 次（有 "+(G.goldHelmetWins||0)+")");
 return need.join(" · ");}
function decorUnlocked(G,slot,key){return !!(CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key])&&!decorUnlockReason(G,slot,key);}
function chooseDecor(G,slot,key){if(!decorUnlocked(G,slot,key))return false;G.decor=G.decor||{};G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);G.decor[slot]=key;return true;}
function grantDecorUnlocks(G){G.decorUnlocks=G.decorUnlocks||{};for(const [slot,D] of Object.entries(CAMP_DECOR)){G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];for(const key of Object.keys(D.items))if(!decorUnlockReason(G,slot,key)&&!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);}}
/* v1.91.550 (Man, 25 Dec: "should camp decor matter for reputation?" → yes, by collecting): in every slot the pieces you earn by playing make one set; a full set pays reputation once.
   Bought and seasonal pieces never count, so reputation can't be bought. Paid at the end of the week. */
const DECOR_SET_REP=2;
const decorSetKeys=slot=>Object.keys(CAMP_DECOR[slot].items).filter(k=>{const D=CAMP_DECOR[slot].items[k];return k!=="none"&&!D.shop&&!D.xm&&!D.fe&&!D.md;});
const decorSetHave=(G,slot)=>decorSetKeys(slot).filter(k=>!decorUnlockReason(G,slot,k)).length;
function decorSetCheck(G){if(!G||G.casual)return [];const got=[];G.decorSets=G.decorSets||{};
 for(const slot of Object.keys(CAMP_DECOR))if(!G.decorSets[slot]&&decorSetHave(G,slot)>=decorSetKeys(slot).length){G.decorSets[slot]=gameWeek(G);got.push(slot);}
 if(got.length){G.rep=(G.rep||0)+DECOR_SET_REP*got.length;G.log.push(`集齐拳馆装饰套组：${got.map(k=>CAMP_DECOR[k].name).join(" · ")} · 名望 +${DECOR_SET_REP*got.length}`);repTierCheck(G);}
 return got;}
// v1.83.1: two separate kinds — earned pieces come only from their condition; shop pieces are bought (late-game money sink)
function decorPrice(G,slot,key){const D=CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key];if(!D||!D.shop||!decorUnlockReason(G,slot,key))return 0;return D.price||0;}
function buyDecor(G,slot,key){const c=decorPrice(G,slot,key);if(!c||G.cash<c)return false;G.cash-=c;G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);G.decor=G.decor||{};G.decor[slot]=key;G.decorSpent=(G.decorSpent||0)+c;return true;}
// ===== v1.86: annual camp beauty contest =====
/* the district chief reads the year's lucky colour at new year; at week 30 he walks the camp and scores seven areas out of 10 */
const YEAR_COLORS=[{k:"red",n:"红",hex:"#d23246",luck:"今年的红是勇气，永不后退的战斗"},{k:"green",n:"绿",hex:"#3f9a4f",luck:"今年的绿是安宁和成长"},
  {k:"blue",n:"蓝",hex:"#2c5fb3",luck:"今年的蓝是平常心，大计划会成功"},{k:"pink",n:"粉",hex:"#e07aa0",luck:"今年的粉是魅力，人见人爱"},
  {k:"white",n:"白",hex:"#f2f2f2",luck:"今年的白是纯净的心，长辈的关爱"},{k:"orange",n:"橙",hex:"#e8892a",luck:"今年的橙是热情，事业兴旺"},
  {k:"yellow",n:"黄",hex:"#e0b41b",luck:"今年的黄是机敏的智慧，财运滚滚"},{k:"gold",n:"金",hex:"#f2c14e",luck:"今年的金是崇高威望，荣誉将至"}];
const DECOR_COL={tree:{plain:"green",blossom:"pink",sakura:"pink",champion:"gold",golden:"gold",flame:"red",lilawadee:"white",rachaphruek:"yellow",sritrang:"blue",thongkwao:"orange"},
  gate:{plain:"brown",painted:"red",lantern:"orange",trophy:"gold",gold:"gold",lanna:"brown",jade:"green",indigo:"blue",stucco:"white",bougain:"pink",marigold:"yellow"},
  ring:{plain:"white",red:"red",blue:"blue",sponsor:"purple",gold:"gold",green:"green",purple:"purple",black:"black",pink:"pink",orange:"orange",yellow:"yellow"},
  track:{dirt:"brown",chalk:"white",gravel:"brown",rubber:"red",lantern:"orange",blue:"blue",green:"green",pink:"pink",yellow:"yellow",goldcarpet:"gold"},
  vehicle:{songthaew:"green",minibus:"white",tourbus:"red",limo:"black",goldvan:"gold",rotdaeng:"red",pinkvan:"pink",bluevan:"blue",tuktuk:"orange",yellowthaew:"yellow"},
  bags:{plain:"brown",red:"red",blue:"blue",team:"purple",gold:"gold",green:"green",black:"black",pink:"pink",white:"white",orange:"orange",yellow:"yellow"}};
const COLOR_NAME={red:"红",green:"绿",blue:"蓝",pink:"粉",white:"白",orange:"橙",yellow:"黄",gold:"金",brown:"棕",purple:"紫",black:"黑"};
const COLOR_HEX={red:"#d23246",green:"#3f9a4f",blue:"#2c5fb3",pink:"#e07aa0",white:"#f2f2f2",orange:"#e8892a",yellow:"#e0b41b",gold:"#f2c14e",brown:"#8a5a32",purple:"#7a3fc0",black:"#24202c"};
const decorColor=(slot,key)=>(DECOR_COL[slot]||{})[key]||null;
function yearColor(G,season){const s=season||G.season||1;return YEAR_COLORS[(stableHash("ycol"+(G.seed||1))+s*3)%YEAR_COLORS.length];}
// v1.90: annual wai kru (week 37 ≈ Muay Thai Day, 6 Feb) — the whole camp pays respect to the teachers; new fighters are taken in as students (khrop khru)
const WAIKHRU_WEEK=37,WAI_SET={s:{n:"简单套组",d:"早市的花、香和蜡烛",cost:0,mor:4,bless:0},m:{n:"标准套组",d:"茉莉花盘、白布、谢师礼",cost:2500,mor:7,bless:4},l:{n:"隆重仪式",d:"巴西花盘、现场双簧管和鼓、宴请全区",cost:7000,mor:10,bless:8,rep:1}};
function runWaiKhru(G,k){const S=G.season||1;G.waikhru=G.waikhru||{};if(G.waikhru[S])return G.waikhru[S];const W=WAI_SET[k]||WAI_SET.s;if(W.cost>0&&G.cash<W.cost)return null;G.cash-=W.cost;
  const R=roster(G),krob=R.filter(f=>!f.krob&&f.id!=="kati").map(f=>f.id);R.forEach(f=>{f.morale=clamp(f.morale+W.mor,0,100);f.trust=clamp((f.trust||0)+(W.bless?2:1),0,100);f.krob=f.krob||S;});
  if(W.bless)G.waiBless=gameWeek(G)+W.bless;if(W.rep)G.rep+=W.rep;
  return G.waikhru[S]={k,ids:R.map(f=>f.id),krob,mor:W.mor,bless:W.bless,first:!Object.keys(G.waikhru).length};}
const CONTEST_WEEK=30,BEAUTY_RARITY={N:4,R:6,SR:7,SSR:8,SS:9},CONTEST_PRIZE=[30000,15000,8000];
const BEAUTY_AREAS=[["gate","入口大门"],["bags","沙袋"],["tree","树"],["ring","拳台"],["vehicle","拳馆的车"],["track","跑道"],["clean","整洁"]];
function beautyAreas(G){const yc=yearColor(G).k;return BEAUTY_AREAS.map(([k,n])=>{
  if(k==="clean"){const v=clamp(Math.round((G.camp&&G.camp.beauty)||0),1,10);return {k,n,score:v,base:v,match:false,item:v>=8?"亮晶晶的广场":v>=5?"整齐的广场":"还很乱"};}
  const key=decorChoice(G,k),D=CAMP_DECOR[k].items[key]||{},none=key==="none",base=none?1:BEAUTY_RARITY[D.r]||4,match=!none&&decorColor(k,key)===yc;
  return {k,n,score:Math.min(10,base+(match?2:0)),base,match,item:D.name||""};});}
const beautyTotal=G=>beautyAreas(G).reduce((s,a)=>s+a.score,0);
const RIVAL_CAMPS=[["黄金虎拳馆",7.1,.25],["兰纳钻拳馆",6.0,.2],["湄屏拳馆",5.4,.18],["堆坎之子拳馆",4.8,.15]];
function runContest(G){const S=G.season||1;G.contests=G.contests||{};if(G.contests[S])return G.contests[S];const rng=mulberry32((G.seed||1)*17+S*9173);
  const areas=beautyAreas(G),me=areas.reduce((s,a)=>s+a.score,0);
  const field=RIVAL_CAMPS.map(([name,mu,gr])=>{let t=0;for(let i=0;i<7;i++)t+=clamp(Math.round(mu+(S-1)*gr+(rng()-.5)*2.4),2,10);return {name,score:Math.min(t,66)};});
  field.push({name:"诗里猜拳馆",score:me,me:true});field.sort((a,b)=>b.score-a.score||(b.me?1:0)-(a.me?1:0));const rank=field.findIndex(x=>x.me)+1;
  const prize=CONTEST_PRIZE[rank-1]||0,rep=[4,2,1][rank-1]||.5;G.cash+=prize;G.rep+=rep;if(rank===1){G.beautyWins=(G.beautyWins||0)+1;}
  const unlock=rank===1&&G.beautyWins===1?"金地毯跑道":null;if(unlock)grantDecorUnlocks(G);
  const R={season:S,color:yearColor(G).k,areas,total:me,field,rank,prize,rep,unlock};G.contests[S]=R;return R;}
function decorChoice(G,slot){const key=G.decor&&G.decor[slot];return decorUnlocked(G,slot,key)?key:decorDefault(slot);}
const FACILITIES={
  gym:{name:"训练器材",cost:[20000,35000,60000],desc:"训练效果 +10%/级"},
  recovery:{name:"恢复室和冰浴",cost:[15000,30000,50000],desc:"疲劳恢复 +5/周/级"},
  classroom:{name:"教学场",cost:[8000,14000,22000,32000,45000,100000,200000,350000,550000,800000],desc:"可收学员 +3人/级"},
  brand:{name:"招牌和拳馆宣传",cost:[8000,20000,40000,50000],desc:"想来学的人 +3人/级，名望 +0.5"},
  dorm:{name:"选手宿舍",cost:[30000,80000,180000,600000,1500000],desc:"主力选手房 +1/级（5 → 10间） · 每周士气 +1.5、信任 +0.3/级"} /* v1.91.122 (Man): a fifth level, up to ten rooms; levels 4–5 still open with the regional chapter and are priced as late-game money sinks (players hold millions by then) */,
  shop:{name:"拳馆纪念品店",cost:[8000,15000,35000],desc:"每周自动卖出库存里的拳馆周边 · 1级货架 4〜8件 · 2级木屋店 10〜18件 · 3级玻璃店 20〜32件 · 库存上限 300/500/800件 · 不增加拳馆维护费"},/* v1.91.220 (Man) */
  kitchen:{name:"营养厨房",cost:[10000,25000],desc:"疲劳恢复 +2，受伤概率 −20%/级"},
  // v1.18: bigger projects that open up as the camp grows (late-game money sinks with real effects)
  hill:{name:"拳馆后山跑山道",cost:[20000,45000],desc:"体能训练效果 +20%，疲劳也减少/级",req:{week:12}},
  video:{name:"录像分析室",cost:[30000,60000],desc:"比赛状态 +0.8%/级 · 对手录像半价",req:{rep:15}},
  ring:{name:"拳馆标准拳台",cost:[45000,90000],desc:"EXP +15%/级 · 想来学的人 +3 · 可多雇1名教练",req:{lv:2}},
  clinic:{name:"理疗诊所",cost:[35000,70000],desc:"疲劳恢复 +3/周 · 伤好得更快/级",req:{week:20}},
  shrine:{name:"拳馆守护神龛",cost:[30000],desc:"每天早上拜师，全员士气 +2/周 · 名望 +1",req:{rep:22}},
  // v1.23: late-season money sinks, opened week by week so a full camp lands around week 45
  van:{name:"接送学员的双条车",cost:[20000,35000],desc:"想来学的人 +4/级",req:{week:24}},
  sauna:{name:"草药桑拿",cost:[30000,50000],desc:"疲劳恢复 +3 · 每周士气 +1/级",req:{week:28}},
  lights:{name:"夜间训练聚光灯",cost:[40000,60000],desc:"所有训练效果 +6%/级",req:{week:32}},
  retreat:{name:"清道集训营",cost:[55000],desc:"仅限1次：带全体选手上山2周。主要能力 +0.4，士气 +15，疲劳全消",req:{week:38}},
  airgym:{name:"防尘室内训练场",cost:[250000],desc:"装有空调和空气净化器的密闭空间，粉尘和酷热都不影响，可全力训练 · 所有训练效果 +3% · 粉尘季和热季电费 ฿2,500/周",req:{lv:2}},
  // v1.91.217 (Man): protection upgrades against the yearly seasons — bought once, they work every year. prot: not counted toward camp level
  floodwall:{name:"垫高拳馆和沙袋堤",cost:[60000,150000],desc:"每年雨季的淹水损失减少 · 2级就完全不会淹水，大洪水的年份也几乎能全力训练",prot:1},
  purifier:{name:"空气净化器",cost:[45000],desc:"每年粉尘季也能全力训练 · 粉尘严重的年份坏影响减半 · 粉尘季电费和滤芯费 ฿1,200/周",prot:1},
  aircon:{name:"训练场空调",cost:[150000],desc:"每年热季也能全力训练，厄尔尼诺年疲劳也不会增加 · 热季电费 ฿2,500/周",req:{week:20},prot:1},
  hall:{name:"猜爷爷荣誉角",cost:[50000,80000],desc:"名望 +1.5 · 名望不易下降 · 士气 +1/周",req:{week:36}},
};
const facLocked=(G,k)=>{const lvq=FAC_LV_GATE[k]&&FAC_LV_GATE[k].find(([from,L])=>(G.fac[k]||0)>=from&&campLevel(G)<L);if(lvq)return `拳馆 Lv.${lvq[1]}`;if(FACILITIES[k].rg){const r=FACILITIES[k].rg,n=Object.values(((G.region||{}).belts||{})[r]||{}).filter(Boolean).length;return n>=4?"":`腰带${{north:"北部",isan:"东北部（伊森）",central:"中部",south:"南部"}[r]} ${n}/4`;}const r=FACILITIES[k].req;if(!r)return "";if(r.lv&&campLevel(G)<r.lv)return `拳馆 Lv.${r.lv}`;if(r.rep&&G.rep<r.rep)return `名望 ${r.rep}`;if(r.week&&G.week<r.week&&!(G.season>1))return `第${r.week}周`;return "";};
// v1.18: hired trainers, each with a speciality and a face (pixel NPC sprite)
const STAFF={
  nok:{name:"诺师傅",role:"拳法教练",pre:"punch",fee:4000,wage:1500,desc:"练拳效果 +10%"},
  paeng:{name:"平师傅",role:"腿法教练",pre:"kick",fee:4000,wage:1500,desc:"练腿效果 +10%"},
  yai:{name:"校长",role:"内围教练",pre:"knee",pre2:"elbow",fee:5000,wage:1800,desc:"膝和箍颈、肘的训练效果 +10%",req:{rep:8}},
  ying:{name:"因师傅",role:"防守和反击教练",pre:"defense",fee:5000,wage:1800,desc:"防守和反击训练效果 +10%",req:{rep:8}},
  tong:{name:"东教练",role:"体能训练师",pre:"cond",fee:6000,wage:2000,desc:"体能训练效果 +10%，疲劳也减少",req:{rep:12}},
  jan:{name:"占姨",role:"拳馆专属按摩师",fee:6000,wage:2000,desc:"全员疲劳 −4/周 · 士气 +1",req:{rep:16}},
  wit:{name:"维师傅",role:"比赛分析师",fee:9000,wage:2500,desc:"比赛状态 +1.2% · 录像免费",req:{lv:2},tape:1},
  /* v1.91.264 (Man): coaches in three tiers — former champions and foreign coaches cost real money and do more */
  sming:{tier:"champ",name:"沙明师傅",role:"前冠军 · 拳",pre:"punch",sp:.16,ab:"xp",fee:80000,wage:9000,desc:"练拳效果 +16% · 练拳的选手多得经验值",req:{lv:2,rep:30}},
  tewan:{tier:"champ",name:"泰万师傅",role:"前冠军 · 腿",pre:"kick",sp:.16,cut:{kick:.12},fee:90000,wage:10000,desc:"练腿效果 +16% · 练腿的疲劳减少",req:{lv:2,rep:32}},
  bunruean:{tier:"champ",name:"文良师傅",role:"前冠军 · 内围",pre:"knee",pre2:"elbow",sp:.16,ab:"mor",fee:110000,wage:11000,desc:"膝和箍颈、肘的训练效果 +16% · 全员士气 +1/周",req:{lv:2,rep:36}},
  wilai:{tier:"champ",name:"薇莱婉师傅",role:"前女子冠军 · 防守和反击",pre:"defense",sp:.16,ab:"heal",fee:110000,wage:11000,desc:"防守和反击训练效果 +16% · 伤员有机会提早恢复",req:{lv:2,rep:36}},
  amnat:{tier:"champ",name:"安纳师傅",role:"前冠军 · 体能",pre:"cond",sp:.16,cut:{cond:.15},fee:120000,wage:12000,desc:"体能训练效果 +16% · 体能训练疲劳大减",req:{lv:2,rep:40}},
  chaloem:{tier:"champ",name:"差棱师傅",role:"前冠军 · 比赛节奏",pre:"prep",sp:.16,prep:.01,fee:150000,wage:13500,desc:"备战效果 +16% · 比赛状态 +1%",req:{lv:3,rep:45}},
  kenji:{tier:"intl",name:"健二教练",role:"来自日本的体能训练师",pre:"cond",sp:.2,all:.04,cut:{cond:.1},fat:3,fee:250000,wage:18000,desc:"所有训练 +4% · 体能训练 +20% · 全员疲劳 −3/周",req:{rg:1}},
  marco:{tier:"intl",name:"马可教练",role:"来自欧洲的分析师",pre:"defense",sp:.2,all:.04,prep:.015,tape:1,fee:320000,wage:21000,desc:"所有训练 +4% · 比赛状态 +1.5% · 录像免费",req:{rg:1}},
  danny:{tier:"intl",name:"丹尼教练",role:"拳击教练",pre:"punch",sp:.2,all:.05,ab:"xp",fee:400000,wage:22500,desc:"所有训练 +5% · 练拳 +20%，经验值也增加",req:{rg:1}},
};
/* v1.91.264 (Man): kid teachers — a department of their own, each one opens more seats for children */
const KIDS={
  noina:{name:"内娜老师",role:"幼儿班老师",fee:5000,wage:4000,req:{rep:15},seats:6,dem:4,desc:"可收孩子 +6人 · 想来学的人 +4"},
  pin:{name:"平老师",role:"健身类老师",fee:5000,wage:4500,req:{rep:15},seats:6,dem:2,stay:1,desc:"可收孩子 +6人 · 学员留得更久"},
  james:{name:"詹姆斯老师",role:"英语老师",fee:6000,wage:5000,seats:6,dem:3,feeUp:.05,desc:"可收孩子 +6人 · 学费 +5%（有外国学员时）",req:{rep:25}},
  oi:{name:"蔗老师",role:"儿童拜师舞老师",fee:6000,wage:4500,seats:6,dem:3,rep:.02,desc:"可收孩子 +6人 · 拳馆名望慢慢上升",req:{rep:20}},
  tui:{name:"堆老师",role:"儿童泰拳老师",fee:8000,wage:6000,seats:8,dem:3,desc:"可收孩子 +8人 · 想来学的人 +3",req:{rep:35}},
  som:{name:"柚子老师",role:"亲子班老师",fee:8000,wage:5500,seats:6,dem:5,desc:"可收孩子 +6人 · 想来学的人 +5",req:{lv:3}},
};
const STAFF_LVW=[1,1,1.25,1.5,1.8,2.2],STAFF_COURSE={2:{c:20000,w:2,b:.02},3:{c:50000,w:3,b:.04},4:{c:120000,w:4,b:.06},5:{c:250000,w:6,b:.08}};
const DEPT_MAX={coach:5,kid:3},DEPT_COST={coach:1,kid:.4};
const anyStaff=k=>STAFF[k]||KIDS[k];
const deptOf=k=>STAFF[k]?"coach":KIDS[k]?"kid":"";
const deptList=(G,d)=>d==="coach"?(G.staff||[]):(G.kids||[]);
const staffLv=(G,k)=>(G.staffLv&&G.staffLv[k])||1;
const staffAway=(G,k)=>!!(G.staffCourse&&G.staffCourse[k]&&gameWeek(G)<G.staffCourse[k].until);
const staffActive=G=>(G.staff||[]).filter(k=>STAFF[k]&&!staffAway(G,k));
const kidsActive=G=>(G.kids||[]).filter(k=>KIDS[k]&&!staffAway(G,k));
/* v1.91.268 (Man): top coaches ask for more as the camp's fighters get famous — ×1 while the best rating is ≤1300, up to ×1.6 at 1800+ (local coaches and kid teachers never change) */
const staffFameMul=G=>{let top=0;for(const f of roster(G))top=Math.max(top,ratingOf(f));return 1+clamp((top-1300)/500,0,1)*.6;};
const staffPrice=(G,k)=>{const S=anyStaff(k);return S&&S.tier?staffFameMul(G):1;};
const staffFee=(G,k)=>{const S=anyStaff(k);return S?Math.round(S.fee*staffPrice(G,k)/1000)*1000:0;};
const staffWage=(G,k)=>{const S=anyStaff(k);return S?Math.round(S.wage*staffPrice(G,k)*(STAFF[k]&&!S.pre?1:STAFF_LVW[staffLv(G,k)])*((G.staffRaise&&G.staffRaise[k])||1)/100)*100:0;};
const staffSp=(G,k)=>(STAFF[k].sp||.1)+((STAFF_COURSE[staffLv(G,k)]||{}).b||0);
function courseFor(G,k){const d=deptOf(k),nx=staffLv(G,k)+1;if(!d||nx>DEPT_MAX[d]||STAFF[k]&&!STAFF[k].pre)return null;/* v1.91.567: Aunt Jan and Ajarn Wit have no drill bonus a course could raise — it only doubled their wage */const C=STAFF_COURSE[nx];return {to:nx,c:Math.round(C.c*DEPT_COST[d]/1000)*1000,w:d==="coach"?C.w:Math.max(1,C.w-1)};}
function staffCourseGo(G,k){const d=deptOf(k),C=courseFor(G,k);if(!C||!deptList(G,d).includes(k)||staffAway(G,k)||G.cash<C.c)return false;G.cash-=C.c;G.staffCourse=G.staffCourse||{};G.staffCourse[k]={to:C.to,until:gameWeek(G)+C.w};G.log.push(`${anyStaff(k).name} 去进修升阶，阶段 ${C.to} · 回来还要 ${C.w} 周`);return true;}
function staffCourseWeek(G){const C=G.staffCourse;if(!C)return;for(const k of Object.keys(C)){if(gameWeek(G)>=C[k].until){G.staffLv=G.staffLv||{};G.staffLv[k]=C[k].to;(G.staffBackQ=G.staffBackQ||[]).push(k);delete C[k];if(anyStaff(k)){G.log.push(`${anyStaff(k).name} 进修回来，升到阶段 ${G.staffLv[k]} `);(G.staffBack=G.staffBack||[]).push(k);}}}}
const kidSeats=G=>kidsActive(G).reduce((n,k)=>n+KIDS[k].seats+(staffLv(G,k)-1)*2,0);
const kidSlots=G=>Math.min(6,1+(G.fac.classroom||0));
const staffHas=(G,prop)=>staffActive(G).some(k=>STAFF[k][prop]);
const staffCut=(st,pr)=>Math.min(.3,(st||[]).reduce((n,k)=>n+((STAFF[k]&&STAFF[k].cut&&STAFF[k].cut[pr])||0),0));
const staffSlots=G=>CAMP_LV_STAFF[campLevel(G)]+((G.fac.ring||0)>=1?1:0);
const hasStaff=(G,k)=>(G.staff||[]).includes(k);
const staffLocked=(G,k)=>{const S=anyStaff(k),r=S&&S.req;if(!r)return "";if(r.rg&&!G.region)return "四地区冠军赛 开幕";if(r.lv&&campLevel(G)<r.lv)return `拳馆 Lv.${r.lv}`;if(r.rep&&G.rep<r.rep)return `名望 ${r.rep}`;return "";};
function hireStaff(G,k){const S=STAFF[k];G.staff=G.staff||[];if(!S||hasStaff(G,k)||G.staff.length>=staffSlots(G)||staffLocked(G,k)||G.cash<staffFee(G,k))return false;G.cash-=staffFee(G,k);G.staff.push(k);G.fac.assistants=G.staff.length;return true;}
function fireStaff(G,k){G.staff=(G.staff||[]).filter(x=>x!==k);G.fac.assistants=G.staff.length;if(G.staffCourse)delete G.staffCourse[k];if(G.staffLv)delete G.staffLv[k];return true;}
function hireDept(G,k){const d=deptOf(k),S=anyStaff(k);if(d!=="kid")return false;const L=(G.kids=G.kids||[]);if(L.includes(k)||staffLocked(G,k)||G.cash<S.fee||L.length>=kidSlots(G))return false;G.cash-=S.fee;L.push(k);return true;}
function fireDept(G,k){const d=deptOf(k);if(d==="kid")G.kids=(G.kids||[]).filter(x=>x!==k);else return false;if(G.staffCourse)delete G.staffCourse[k];if(G.staffLv)delete G.staffLv[k];return true;}
function fixSave(G){try{sgMail(G);}catch(e){}try{cardAge(G);}catch(e){}/* v1.91.593: a bout already fought this week is over when the save is opened again — it used to be fought a second time (a championship series counted it twice) */if(Array.isArray(G.bookings))G.bookings=G.bookings.filter(b=>!(b&&b.fought));if(G.repBest==null)G.repBest=G.rep||0;repInit(G);/* v1.91.217: ratings over the new เจ้าสังเวียน line that were not won in the regional chapter come back under it */for(const f of Object.values(G.F||{}))if(f&&f.elo>ELO_CAP&&!f.rgFame)f.elo=ELO_CAP;/* v1.91.209 regional audit: the league's "Tabtim Kiatsiam" shared a first name with the Isan champion Tabtim — she is Mukda now */for(const f of Object.values(G.F||{}))if(f&&f.camp!=="player"&&f.id!=="tabtim"&&/^(ทับทิม เกียรติสยาม|Thapthim Kiatsiam)$/.test(f.name||"")){const en=f.name[0]==="T";f.name=en?"Mukda Kiatsiam":"木达 · 暹罗荣耀";if(f.full)f.full=f.name;}if(typeof byCampKit==="function")byCampKit(G);for(const [id,k] of [["ploy","captain"],["fah","grin"]])if(G.F&&G.F[id]&&G.F[id].skills&&(G.F[id].skills[k]||0)>3)G.F[id].skills[k]=3; /* v1.91.195: undo the old runaway yearly rank-up */ /* v1.91.166: Baiyok in the camp gets her tree *//* v1.91.42: a card counts as read only if its story was ever opened (o.seen is set only there) — v1.91.41 wrongly marked every owned card read */if(G&&(G.cardRd||0)<2){for(const k in (G.cards||{})){const o=G.cards[k];o.rd=o.seen?1:0;}G.cardRd=2;}if(G&&G.F&&typeof hmFix==="function")hmFix(G);if(G&&G.F&&typeof monoFix==="function")monoFix(G);if(G&&G.ev&&G.ev.loy&&typeof thiefFix==="function")thiefFix(G);if(G&&G.F&&G.prodigy)fixProdigies(G);if(G&&G.flags&&G.flags.beat_ploy&&G.flags.beatS_ploy==null)G.flags.beatS_ploy=G.season||1;
  // Legacy saves used week-of-season values. Infer only short, plausible effects;
  // otherwise expire them instead of resurrecting an old effect after New Year.
  const now=gameWeek(G),base=now-G.week;
  const oldExpiry=(w,max=6)=>{if(!Number.isFinite(w))return null;
    for(const t of [base+w,base-52+w])if(t>=now&&t-now<=max)return t;
    return null;};
  const oldPast=(w,max)=>{if(!Number.isFinite(w))return null;
    for(const t of [base+w,base-52+w])if(t<=now&&now-t<=max)return t;
    return null;};
  if(G.disaster){if(!Number.isFinite(G.disaster.untilAbs))G.disaster.untilAbs=oldExpiry(G.disaster.until,4);
    if(G.disaster.untilAbs==null||G.disaster.untilAbs<=now)G.disaster=null;}
  G.scout=G.scout||{};G.scoutAbs=G.scoutAbs||{};
  for(const [id,w] of Object.entries(G.scout)){if(G.scoutAbs[id]==null)G.scoutAbs[id]=oldPast(w,8);delete G.scout[id];}
  if(G.rinTapeWk!=null&&G.rinTapeAbs==null)G.rinTapeAbs=oldPast(G.rinTapeWk,3);
  G.rinTapeWk=null;
  if(G.coachAway&&G.coachAwayAbs==null)G.coachAwayAbs=oldExpiry(G.coachAway,4);
  G.coachAway=null;
  if(!G.timeV){for(const [k,w] of Object.entries(G.mem||{}))G.mem[k]=oldPast(w,52)??0;
    if(G.snap&&G.snap.week!=null)G.snap.week=oldPast(G.snap.week,52)??now;
    if(G.lastBeat)G.lastBeat=oldPast(G.lastBeat,2)??0;
    if(G.lastDilemma)G.lastDilemma=oldPast(G.lastDilemma,2)??0;
    for(const f of Object.values(G.F||{})){if(f.giftWeek!=null)f.giftWeek=oldPast(f.giftWeek,0);
      for(const [k,w] of Object.entries(f.giftL||{})){const t=oldPast(w,6);if(t==null){delete f.giftL[k];if(f.giftN)f.giftN[k]=0;}else f.giftL[k]=t;}}
    for(const p of G.pets||[])if(p.wk!=null)p.wk=oldPast(p.wk,0);
    for(const l of G.losses||[])if(l.absWeek==null)l.absWeek=oldPast(l.wk,6);
    for(const c of G.cal||[])if(c.absWeek==null)c.absWeek=oldPast(c.wk,1);
    for(const m of G.mail||[]){if(m.exp!=null&&m.expAbs==null)m.expAbs=oldExpiry(m.exp,4);
      if(m.exp!=null&&m.expAbs==null&&!m.done)m.expired=true;}
    if(G.gang&&G.gang.next!=null&&G.gang.nextAbs==null)G.gang.nextAbs=oldExpiry(G.gang.next,6);
    if(G.tamNext!=null&&G.tamNextAbs==null)G.tamNextAbs=oldExpiry(G.tamNext,6);
    G.timeV=2;}
  if((G.timeV||0)<3){for(const f of Object.values(G.F||{})){if(f.lastFightAbs==null&&f.lastFight>0)f.lastFightAbs=oldPast(f.lastFight,52);f.lockWeek=null;}
    if(G.romWk!=null)G.romWk=oldPast(G.romWk,52);
    if(G.lastBig&&!G.lastBig.shown){G.lastBig.absWeek=oldPast(G.lastBig.wk,1);if(G.lastBig.absWeek==null)G.lastBig.shown=true;}
    for(const [id,w] of Object.entries(G.tiredAt||{}))G.tiredAt[id]=oldPast(w,3);
    for(const id of ["fah","ploy"]){const key=id+"Joined",old=G.flags?.[key];if(old!=null&&G.flags[key+"Abs"]==null)G.flags[key+"Abs"]=oldPast(old,52);}
    G.seenAbs=G.seenAbs||{};for(const [id,w] of Object.entries(G.seenWk||{}))G.seenAbs[id]=oldPast(w,3);
    G.chatLastAbs=G.chatLastAbs||{};for(const [id,w] of Object.entries(G.chatLast||{}))G.chatLastAbs[id]=oldPast(w,3);
    G.chatWkAbs=G.chatWkAbs||{};for(const [id,w] of Object.entries(G.chatWk||{}))G.chatWkAbs[id]=oldPast(w,52);
    if(G.flags?.maliIn!=null&&G.flags.maliInAbs==null)G.flags.maliInAbs=oldPast(G.flags.maliIn,52);
    if(G.dm?.wk!=null&&G.dm.absWeek==null)G.dm.absWeek=oldPast(G.dm.wk,2);
    G.timeV=3;}
  /* v1.89.11: one lover became a list (several at once, Valentine can catch you) */
  if(!Array.isArray(G.lovers)){G.lovers=G.romance?[G.romance]:[];G.lovWk={};if(G.romance&&G.romWk!=null)G.lovWk[G.romance]=G.romWk;}
  if(!G.snubV){G.snub={};G.declineReason={};G.snubV=2;}
  if(G.dmSeenSeason==null){const played=G.dm&&G.dm.wk===G.week;G.dmSeen=(G.season||1)>1?{}:G.dmSeen||{};if(played)G.dmSeen[G.week]=1;G.dmSeenSeason=G.season||1;}
  syncFighterAges(G);
if(G.F)for(const id in G.F){const f=G.F[id];if(f&&hasTree(id)&&!f.spv){f.sp=(f.sp||0)+2*Math.max(0,(f.lvl||1)-1);f.spv=2;}if(f)spFloor(f);}if(!G.oppHist&&G.F)oppHistTick(G,true); /* v1.91.80: start the record */G.fac=G.fac||{};for(const k of Object.keys(FACILITIES))G.fac[k]=G.fac[k]||0;G.fac.daeng=G.fac.daeng||1;
  if(!G.staff){G.staff=["nok","paeng"].slice(0,G.fac.assistants||0);}G.fac.assistants=G.staff.length;
  if(G.stu==null)G.stu=Math.min(studentCap(G),studentDemand(G));G.mail=G.mail||[];G.cal=G.cal||[];if((G.season||1)>=2&&(!G.yt||G.yt.season!==(G.season||1))&&G.week<=3)pickYearTheme(G);
  if(!Array.isArray(G.honors)){G.honors=[];for(const t of G.titles||[])for(const [div,id] of Object.entries(t.champ||{}))if(G.F[id]?.camp==="player")G.honors.push({key:`${t.season}:province:${div}`,season:t.season,week:49,id,div,kind:"province"});
    for(const [div,id] of Object.entries(G.champ||{}))if(G.F[id]?.camp==="player")G.honors.push({key:`${G.season||1}:province:${div}`,season:G.season||1,week:49,id,div,kind:"province"});
    (G.dmLog||[]).forEach((x,i)=>{if(G.F[x.champ]?.camp==="player")G.honors.push({key:`legacy:dm:${i}`,season:null,week:x.wk,id:x.champ,div:G.F[x.champ].div,kind:"dm"});});
    for(const [div,b] of Object.entries(G.belt||{}))if(G.F[b.id]?.camp==="player")G.honors.push({key:`legacy:belt:${div}`,season:null,week:b.since||0,id:b.id,div,kind:"belt"});
    for(const f of Object.values(G.F))if(f.camp==="player"&&f.belts>0&&!G.honors.some(h=>h.kind==="belt"&&h.id===f.id))G.honors.push({key:`legacy:belt:${f.id}`,season:null,week:0,id:f.id,div:f.div,kind:"belt"});}
  G.awards=Array.isArray(G.awards)?G.awards:[];G.rank=G.rank||{A:{},B:{}};for(const d of ["A","B"])G.rank[d]=G.rank[d]||{};for(const f of Object.values(G.F))if(f.camp!=="free"&&f.camp!=="quest"&&!ourKid(f)&&(f.div==="A"||f.div==="B")&&!G.rank[f.div][f.id])G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};G.decor=G.decor||{};if(G.goldHelmetWins==null)G.goldHelmetWins=G.gang&&G.gang.st>=5?1:0;grantDecorUnlocks(G);for(const [slot,key] of Object.entries(G.decor))if(CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key]&&!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);lateSeasonOpposition(G);return G;}
function recordHonor(G,kind,id,div,week=G.week,venue=null,opp=null,oppId=null){if(!G.F[id]||G.F[id].camp!=="player")return null;G.honors=G.honors||[];G.awards=G.awards||[];
  const season=G.season||1,key=`${season}:${kind}:${div}:${venue||""}:${kind==="dm"||kind==="belt"||kind==="defense"?week:id}`;
  if(G.honors.some(h=>h.key===key))return null;const h={key,season,week,at:Date.now(),id,div,kind,...(venue?{venue}:{}),...(opp?{opp}:{}),...(oppId&&G.F[oppId]&&oppId!==id?{oppId}:{})};G.honors.push(h);G.awards.push(h);if(typeof merchHype==="function")merchHype(G,1.6);return h;}
const DAENG_COST=[0,15000,30000];
function facTotal(G){return Object.keys(FACILITIES).filter(k=>!FACILITIES[k].prot).reduce((s,k)=>s+(G.fac[k]||0),0)+(G.fac.daeng-1);}
/* v1.91.497 (Man): camp Lv.4–5 — upgrade steps plus reputation 40 / 60 (best reached, so a dip in fame never shrinks the camp) */
/* v1.91.578 (Man, 29 Dec: "28 empty steps is odd"): 18 / 23 → 26 / 38 of the 51 steps, so each level costs about as much more as the camp earns by then; Lv.4–5 belong to Arc 4 (Lv.6–7 are kept for Arc 5, Lv.8–10 for Arc 6). A level already reached is never taken back */
const CAMP_LV_ARC={4:{t:"参加四地区之战",ok:G=>!!G.region},5:{t:"击败第一位大区冠军",ok:G=>!!(G.region&&(G.region.cups||[]).length)||(G.honors||[]).some(h=>/^rg_/.test(h.kind||""))}};
const campArcOk=(G,L)=>!CAMP_LV_ARC[L]||CAMP_LV_ARC[L].ok(G);
/* people count too (Man: "the level is about buildings and people"): coaches + kids' teachers + corner team + the shop's seller */
const CAMP_LV_TEAM=[0,0,0,0,6,9];
const campTeam=G=>(G.staff||[]).length+(G.kids||[]).length+Object.keys(G.crew||{}).length+(G.seller?1:0);
/* adding Lv.6+: extend the arrays below, CAMP_LV_TEAM and CAMP_LV_ARC, then run `node tools/camp-level-check.js` — it prices every level and counts the steps left over */
const CAMP_LV_STEPS=[0,0,5,13,26,38],CAMP_LV_REP=[0,0,0,0,40,60],CAMP_LV_BEAUTY=[0,0,0,0,6,8],CAMP_LV_MAX=5;
/* v1.91.498 (Man): Lv.4/5 also need a well-kept camp (beauty 6 / 8); a level once reached is kept (beauty slips, fame dips or a sale never shrink the camp) */
function campLevelRaw(G){const t=facTotal(G),r=Math.max(G.rep||0,G.repBest||0),b=(G.camp&&G.camp.beauty)||0;let lv=1;for(let L=2;L<=CAMP_LV_MAX;L++)if(t>=CAMP_LV_STEPS[L]&&r>=CAMP_LV_REP[L]&&b>=CAMP_LV_BEAUTY[L]&&campTeam(G)>=CAMP_LV_TEAM[L]&&campArcOk(G,L))lv=L;return lv;}
const facTotalMax=()=>Object.keys(FACILITIES).filter(k=>!FACILITIES[k].prot).reduce((s,k)=>s+FACILITIES[k].cost.length,0)+DAENG_COST.length-1;
function campLevel(G){const raw=campLevelRaw(G);if(raw>(G.campLvBest||0))G.campLvBest=raw;return Math.max(raw,G.campLvBest||0);}
/* upgrade levels that wait for the camp to grow: [owned level from, camp level needed] */
const FAC_LV_GATE={classroom:[[6,4],[8,5]],brand:[[3,4]],gym:[[2,3]]};
const CAMP_LV_NAME=["","荒废的老拳馆","正在重振的拳馆","现代泰拳馆","设备齐全的泰拳馆","传说的诗里猜拳馆"];
const CAMP_LV_STAFF=[0,2,3,4,5,6],CAMP_LV_FEE=[1,1,1.2,1.4,1.5,1.6],CAMP_LV_UPKEEP=[0,0,800,1800,2200,2800];
// v1.23: the class starts with one student and grows a person or two a week; a fully built camp holds 30
const STU_MAX=45,STU_MAX_KIDS=69; /* v1.91.381 (Man): the class yard goes to level 10, so the student ceiling rises 30 → 45 (69 with kids' teachers) */
/* v1.91.379 (player feedback 8 Dec: "classroom is maxed, but it still tells me to upgrade it"): what can still raise the student cap, in order */
function capWays(G){const ks=kidSeats(G),lv=G.fac.classroom||0,stN=Math.min(5,G.staff?G.staff.length:(G.fac.assistants||0)),
    raw=6+lv*3+(G.fac.daeng-1)*2+stN+ks,hard=Math.min(STU_MAX+ks,STU_MAX_KIDS),w=[];
  if(raw<hard){if(lv<FACILITIES.classroom.cost.length&&!(typeof facLocked==="function"&&facLocked(G,"classroom")))w.push("扩建教学场");
    if((G.fac.daeng||1)<DAENG_COST.length)w.push("送丹师傅去进修");if(stN<5)w.push("雇用助理教练");}
  if(studentCap(G)<STU_MAX_KIDS&&(G.kids||[]).length<kidSlots(G))w.push("雇用儿童老师（最多可收学员 "+STU_MAX_KIDS+" 人）");
  return w;}
function capWayText(G){const w=capWays(G);return w.length?w.slice(0,2).join("，或"):"";}
function studentCap(G){const ks=kidSeats(G);return Math.min(STU_MAX+ks,STU_MAX_KIDS,6+G.fac.classroom*3+(G.fac.daeng-1)*2+Math.min(5,G.staff?G.staff.length:G.fac.assistants)+ks);}
/* v1.91.225 (Man): camp fame in named steps — each step is a real perk, and a step once reached is kept (the weekly drift stops at its floor) */
const REP_TIERS=[{min:0,n:"区里的小拳馆",p:"开始有名气"},{min:20,n:"在县里有名",p:"想学泰拳的人变多"},{min:40,n:"在府里有名",p:"出场费 +20% · 每位选手有3个比赛报价"},{min:60,n:"府级优秀拳馆",p:"赞助提高到 ฿2,500/周 · 出场费 +24%",lk:{t:"Arc 1 通关",ok:G=>typeof saArcOpen!=="function"||saArcOpen(G,2)}},{min:80,n:"闻名整个北部",p:"赞助 ฿4,000/周 · 出场费 +28% · 学员涌入",lk:{t:"进入 Arc 3",ok:G=>typeof saArcOpen!=="function"||saArcOpen(G,3)}},
 /* v1.91.596 (Man, 30 Dec: "fame should reach many systems and be capped by the arc"): a step above needs its part of the story — until then fame stops just under it.
    110 / 140 belong to Arc 4. To add an arc: put its steps here with their lk, their share in REP_MORE, and a scene (story.js fame110 / fame140) */
 {min:110,n:"闻名四地区",p:"地区行程费用 −10% · 商店销售 +10% · 酒店来当赞助商",lk:{t:"第一座地区奖杯",ok:G=>CAMP_LV_ARC[5].ok(G)}},
 {min:140,n:"全国顶尖",p:"地区行程费用 −20% · 商店销售 +20% · 医院来当赞助商",lk:{t:"Arc 4 通关",ok:G=>typeof saArcDone==="function"&&(saArcDone(G,4)||rgAwOld(G))}},
 {min:170,n:"名扬海外",p:"",lk:{t:"Arc 5 · 即将开放",ok:()=>false}}];
/* what the steps above the North add, on top of what fame itself does: purse, students, shop speed, regional travel, branches */
const REP_MORE={5:{purse:.04,stu:4,shop:.1,road:.1,br:20},6:{purse:.08,stu:8,shop:.2,road:.2,br:40}};
const repMore=(G,k)=>{const t=(G&&!G.casual&&G.repT)||0;return t>=5?REP_MORE[Math.min(6,t)][k]:0;};
/* G.repT = the highest step reached, kept for good. An older save keeps what it already had, even ahead of the story */
function repInit(G){if(G.repT!=null)return;const r=Math.max(G.rep||0,G.repBest||0);let k=0;for(let i=1;i<=4;i++)if(r>=REP_TIERS[i].min)k=i;G.repT=k;if(k>=3)G.sponsorWk=Math.max(G.sponsorWk||0,k>=4?4000:2500);if((G.rep||0)>repCap(G))G.repOver=G.rep;}
const repOpen=(G,k)=>{const T=REP_TIERS[k];return !!T&&(G.casual?k<=4:!T.lk||k<=(G.repT||0)||!!T.lk.ok(G));};
const repCap=G=>{if(G.casual)return 1e9;for(let k=(G.repT||0)+1;k<REP_TIERS.length;k++)if(!repOpen(G,k))return REP_TIERS[k].min-.1;return 1e9;};
/* fame above the cap (only an older save has it) stays, wears off as usual and never grows. What is earned at the cap is not lost: up to 15 waits (G.repBank) and is paid out when the story opens the next step */
function repClamp(G){if(!G||G.casual||G.rep==null)return;repInit(G);const c=repCap(G);if(G.repBank&&c>(G.repCapAt||c)){G.rep+=G.repBank;G.repBank=0;}G.repCapAt=c;
  if(G.rep>c){const k=Math.max(c,Math.min(G.rep,G.repOver||0));if(G.rep>k)G.repBank=Math.min(15,Math.round(((G.repBank||0)+G.rep-k)*100)/100);G.rep=k;}if(G.repOver!=null){if(G.rep<=c)delete G.repOver;else G.repOver=Math.min(G.repOver,G.rep);}}
const repIx=G=>{let i=0;for(let k=1;k<REP_TIERS.length&&repOpen(G,k);k++)if((G.rep||0)>=REP_TIERS[k].min)i=k;return i;};
const repTier=G=>REP_TIERS[repIx(G)];
/* the next step, and whether the story is what holds it back */
function repNext(G){const k=repIx(G)+1,T=G.casual&&k>4?null:REP_TIERS[k];return T?{k,T,hold:!repOpen(G,k)&&(G.rep||0)>=T.min-.15}:null;}
const repFloor=G=>{repInit(G);return G.repT>=3?REP_TIERS[G.repT].min:55;}; // drift settles at 55, or at the floor of a step from 60 up once reached
const repPurse=G=>1+Math.min(G.rep,40)/200+clamp((G.rep||0)-40,0,50)/500+repMore(G,"purse");
const repStu=G=>Math.min(G.rep,30)*.4+clamp((G.rep||0)-30,0,60)*.1+repMore(G,"stu");
function repTierCheck(G){repInit(G);repClamp(G);G.repBest=Math.max(G.repBest||0,G.rep||0);const b0=G.repT,b1=repIx(G);
  for(let k=b0+1;k<=b1;k++){const T=REP_TIERS[k];if(k===3)G.sponsorWk=Math.max(G.sponsorWk||0,2500);if(k===4)G.sponsorWk=Math.max(G.sponsorWk||0,4000);
    G.repT=k;if(k>=5&&G.spb&&G.spb.offers)for(const s of Object.keys(SPB))if(SPB[s].t===k&&!G.spb.offers.includes(s))G.spb.offers.unshift(s);
    G.log.push(`拳馆名望达到新阶段：${T.n} · ${T.p}`);(G.repNews=G.repNews||[]).push({k,week:G.week});}}
function studentDemand(G){return Math.round(campCutDem(G)*(3+repStu(G)+G.fac.brand*3+(G.fac.ring||0)*2+(G.fac.van||0)*4+campLevel(G)*2+(G.camp?G.camp.beauty:0)*.4+(G.kids?kidsActive(G).reduce((n,k)=>n+KIDS[k].dem,0):0)+(dreamDone(G,"kati")?3:0))+clFriendDem(G)+sgDem(G)+hostDem(G));}
function students(G){if(G.stu==null)G.stu=Math.min(studentCap(G),studentDemand(G));return Math.min(G.stu,studentCap(G));}
function growStudents(G){const t=Math.min(studentCap(G),studentDemand(G)),n=students(G),stay=G.kids&&kidsActive(G).some(k=>KIDS[k].stay);G.stu=n<t?n+(t-n>=8?2:1):n>t?(stay&&G.week%2?n:n-1):n;}
const studentFee=G=>Math.round(dif(G).inc*560*(1+(G.fac.daeng-1)*.12)*CAMP_LV_FEE[campLevel(G)]*(1+(G.kids?kidsActive(G).reduce((n,k)=>n+(KIDS[k].feeUp||0),0):0))*campFeeMul(G));
const classIncome=G=>Math.round(students(G)*studentFee(G)*(ytKey(G)==="tourist"?1.2:1)*(G.disaster&&gameWeek(G)<G.disaster.untilAbs?(G.disaster.inc||0):1));
function campLook(G){return clamp(Math.round(facTotal(G)+(G.camp?G.camp.beauty:0)/2+Math.min(G.rep,30)/8),0,20);}
/* v1.90: the dorm's fourth level (v1.91.122: and fifth) opens with the regional chapter · main characters get 5 + dorm level rooms */
const facMax=(G,k)=>k==="dorm"&&!G.region?3:FACILITIES[k].cost.length;
const dormRooms=G=>5+((G.fac&&G.fac.dorm)||0);
function buyFacility(G,k){const F=FACILITIES[k],lv=G.fac[k]||0;if(lv>=facMax(G,k)||facLocked(G,k))return false;const c=F.cost[lv];if(G.cash<c)return false;
  G.cash-=c;G.fac[k]=lv+1;if(k==="brand")G.rep+=.5;if(k==="shrine")G.rep+=1;if(k==="hall")G.rep+=1.5;if(k==="retreat")roster(G).forEach(f=>{["punch","kick","knee","elbow","clinch","guard","foot","stamina","power","speed"].forEach(q=>{f.a[q]=Math.min(Math.max(f.a[q],f.potential||18),f.a[q]+.4);});f.morale=Math.min(100,f.morale+15);f.fatigue=0;});return true;}
function upgradeDaeng(G){const lv=G.fac.daeng;if(lv>=3)return false;const c=DAENG_COST[lv];if(G.cash<c)return false;G.cash-=c;G.fac.daeng++;return true;}
const CAMP_ACTIONS={
  rest:{name:"拳馆休息日（没有活动）",desc:"不花钱。大家都休息，疲劳 −4",cost:0},
  // v1.68: minigames live inside camp activities — play it yourself, or skip for an average result
  drum:{name:"跟着长鼓踢沙袋",desc:"节奏小游戏 · 腿/拳、士气、星屑",skip:"腿/拳 +0.1 · 士气 +3 · ✦ +2",cost:0,mg:"bag"},
  somtam:{w1:2,name:"去阿黛姨的青木瓜沙拉店帮忙",desc:"节奏小游戏 · 打工费、名望、星屑",skip:"获得 ฿550 · 士气 +3 · ✦ +1",cost:0,mg:"somtam",hidden:true},/* v1.69: now arrives as a job letter; kept so old saves still resolve its name */
  class:{name:"开周日特别课",desc:"获得 ฿1,000，但选手也要帮忙教，疲劳 +6",cost:0},
  promo:{name:"在网上宣传拳馆",desc:"名望 +0.6",cost:1000},
  run:{w1:3,name:"在拳馆跑100米",desc:"赛跑小游戏 · 速度/耐力、士气、星屑",skip:"速度 +0.05 · 士气 +3 · ✦ +1",cost:0,mg:"run"},
  live:{name:"拳馆直播卖货",desc:"直播小游戏 · 销售利润、名望、星屑",skip:"卖得 ฿600 · ✦ +1",cost:0,mg:"live"},
  repair:{w1:4,name:"大家一起修拳馆",desc:"拳馆更漂亮，士气 +3",cost:1500},
  merit:{w1:5,name:"早晨布施做功德",desc:"全员士气 +5，信任 +1",cost:300},
  // v1.13: more activities unlock as the camp's name grows
  clip:{name:"把训练影片发到社交平台",desc:"名望 +0.9 · 疲劳 +3",cost:500,rep:10},
  spar:{name:"馆内对练大赛",desc:"全员 EXP +25 · 疲劳 +8",cost:0,rep:16},
  ladies:{name:"女子健身泰拳班",desc:"获得 ฿2,500 · 疲劳 +5",cost:0,rep:24},
  massage:{name:"请泰式古法按摩师来拳馆",desc:"疲劳 −12 · 士气 +3",cost:2500,rep:32},
  media:{name:"接受媒体采访",desc:"名望 +2 · 士气 +4",cost:0,rep:44},
  // v1.21: building the camp opens more things to do
  kids:{name:"幼儿泰拳班",desc:"获得 ฿1,800 · 名望 +0.4 · 疲劳 +3",cost:0,fac:["classroom",2]},
  stall:{name:"在市场摆椰香饼摊",desc:"获得 ฿1,500 · 名望 +0.3 · 士气 +2",cost:300,fac:["kitchen",1]},
  tourist:{name:"教游客泰拳",desc:"获得 ฿3,500 · 疲劳 +7",cost:0,fac:["brand",1]},
  trail:{name:"素贴山越野跑",desc:"全员耐力 +0.2 · 疲劳 +5 · 士气 +2",cost:200,fac:["hill",1]},
  tape:{name:"全馆老比赛录像之夜",desc:"EXP +15 · 已接比赛的对手录像全部免费看",cost:0,fac:["video",1]},
  fightnight:{name:"在拳馆办拳赛之夜，卖票",desc:"获得 ฿4,000 · 名望 +1 · 疲劳 +6",cost:0,fac:["ring",1]},
  clinicday:{name:"诊所恢复日",desc:"疲劳 −15 · 伤势提早1周痊愈",cost:1000,fac:["clinic",1]},
  mask:{name:"给村民发防尘口罩",desc:"名望 +1.5 · 士气 +2（仅限PM2.5粉尘季）",cost:3000,yt:"pm25"},
  /* v1.91.343 (Man): a camp teacher (ครูอ้อย, ครูใหญ่, a regional champion who joined) teaches the camp one wai khru posture — each teacher once a month */
  ramfuk:{name:"练拜师舞",desc:"拳馆的老师教1套新的拜师舞 · 谁都能带上台 · 全员士气 +2",cost:0,lk:G=>typeof ramTeachLock==="function"?ramTeachLock(G):"目前没有老师能教新舞步"},
  waikhru:{name:"在守护神龛办拜师仪式",desc:"全员士气 +8 · 信任 +2 · 名望 +1",cost:3000,fac:["shrine",1]},
};
/* v1.91.225 (Man): a new camp opens its activities a few at a time in the first weeks (year 1 only) */
/* v1.91.516 (playtest: "too much at once"): camps started from this version (G.lean.v 2) open one activity a week in year 1; older saves keep w1 */
const W1_V2={run:3,promo:4,merit:5,repair:6,somtam:7,live:9},W1_V3={run:3,merit:5,promo:7,repair:9,somtam:11,live:14}; /* v1.91.629: in the weeks nothing else opens */
const w1Of=(G,a)=>{if(G.lean&&G.lean.v>=2){const W=G.lean.v>=3?W1_V3:W1_V2;for(const k in W)if(CAMP_ACTIONS[k]===a)return W[k];}return a.w1;};
const campActLocked=(G,a)=>a.lk&&a.lk(G)?a.lk(G):w1Of(G,a)&&(G.season||1)===1&&G.week<w1Of(G,a)?`开放：第${w1Of(G,a)}`:a.yt&&!ytIn(G,a.yt)?"仅限PM2.5粉尘季":a.rep&&G.rep<a.rep?`名望 ${a.rep}`:a.fac&&(G.fac[a.fac[0]]||0)<a.fac[1]?`${FACILITIES[a.fac[0]].name}${a.fac[1]>1?` 等级 ${a.fac[1]}`:""}`:"";
function doCampAction(G,k){const A=CAMP_ACTIONS[k];if(!A||G.campUsed||(A.cost>0&&G.cash<A.cost)||campActLocked(G,A))return null; /* v1.91.470 (Man): a free activity works even when the camp is in the red */G.cash-=A.cost;G.campUsed=k;const R=roster(G);let note="";
  if(k==="rest"){R.forEach(f=>f.fatigue=clamp(f.fatigue-4,0,100));note="大家都松了口气，全员疲劳 −4";}
  if(k==="ramfuk"){const t=typeof ramTeachDo==="function"?ramTeachDo(G):null;G.ramLastTeach=t;note=t?`${t.who}来教舞步：${RAM[t.k].name} · 拳馆学会新舞步，大家都能选用 · 全员士气 +2`:"今天没有老师能教";}
  if(k==="class"){G.cash+=1000;R.forEach(f=>f.fatigue=clamp(f.fatigue+6,0,100));note="额外收入 ฿1,000，选手有点累";}
  if(k==="promo"){G.rep+=.6;if(typeof merchOf==="function"){merchOf(G).promo={live:1,until:gameWeek(G)+2};}note="名望 +0.6 · 下次直播观众 +30% · 拳馆商店销量 +25%（2周）";}
  if(k==="run"){const f=R.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];if(f)f.a.speed=Math.min(stCap(f),f.a.speed+.05);R.forEach(x=>x.morale=clamp(x.morale+3,0,100));G.dust=(G.dust||0)+1;note="绕着拳馆广场赛跑，速度 +0.05 · ✦ +1";}
  if(k==="live"){G.dust=(G.dust||0)+1;if(typeof merchOf==="function"){const M=merchOf(G),it=LIVE_ITEMS.filter(i=>i.open(G)).sort((a,b)=>(M.st[b.k]||0)-(M.st[a.k]||0))[0],n=Math.min(8,M.st[it.k]||0);
    if(n){M.st[it.k]-=n;const rev=n*it.price;G.cash+=rev;M.wk.rev+=rev;note=`短短直播一场，卖出${it.name}： ${n} 件，฿${rev.toLocaleString()} · ✦ +1`;}else note="短短直播了一场，可是仓库里没有东西能卖 · ✦ +1";}else{G.cash+=600;note="短短直播赚了 ฿600 · ✦ +1";}}
  if(k==="drum"){const f=R.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];if(f){f.a.kick=Math.min(stCap(f),f.a.kick+.1);f.a.punch=Math.min(stCap(f),f.a.punch+.1);}R.forEach(x=>x.morale=clamp(x.morale+3,0,100));G.dust=(G.dust||0)+2;note="跟着长鼓轻松练习，腿/拳 +0.1 · ✦ +2";}
  if(k==="somtam"){G.cash+=550;R.forEach(x=>x.morale=clamp(x.morale+3,0,100));G.dust=(G.dust||0)+1;note="帮阿黛姨做青木瓜沙拉，赚了 ฿550 · ✦ +1";}
  if(k==="repair"){G.camp.beauty=Math.min(10,G.camp.beauty+1);R.forEach(f=>f.morale=clamp(f.morale+3,0,100));note=`拳馆更漂亮了（等级 ${G.camp.beauty}/10)`;}
  if(k==="clip"){G.rep+=.9;R.forEach(f=>f.fatigue=clamp(f.fatigue+3,0,100));note="影片被转发，名望 +0.9";}
  if(k==="spar"){R.forEach(f=>{gainXP(G,f,25);f.fatigue=clamp(f.fatigue+8,0,100);});note="全员经验值 +25";}
  if(k==="ladies"){G.cash+=2500;R.forEach(f=>f.fatigue=clamp(f.fatigue+5,0,100));note="额外收入 ฿2,500";}
  if(k==="massage"){R.forEach(f=>{f.fatigue=clamp(f.fatigue-12,0,100);f.morale=clamp(f.morale+3,0,100);});note="大家的身体都轻松了，疲劳 −12";}
  if(k==="media"){G.rep+=2;R.forEach(f=>f.morale=clamp(f.morale+4,0,100));note="拳馆的采访播出了，名望 +2";}
  if(k==="merit"){R.forEach(f=>{f.morale=clamp(f.morale+5,0,100);f.trust=clamp(f.trust+1,0,100);});note="大家的心情都变好了";}
  if(k==="kids"){G.cash+=1800;G.rep+=.4;R.forEach(f=>f.fatigue=clamp(f.fatigue+3,0,100));note="孩子们的拜师舞可爱极了，获得 ฿1,800";}
  if(k==="stall"){G.cash+=1500;G.rep+=.3;R.forEach(f=>f.morale=clamp(f.morale+2,0,100));note="椰香饼全卖光了，获得 ฿1,500";}
  if(k==="tourist"){G.cash+=3500;R.forEach(f=>f.fatigue=clamp(f.fatigue+7,0,100));note="游客非常满意，获得 ฿3,500，但选手累坏了";}
  if(k==="trail"){R.forEach(f=>{f.a.stamina=Math.min(stCap(f),f.a.stamina+.2);f.fatigue=clamp(f.fatigue+5,0,100);f.morale=clamp(f.morale+2,0,100);});note="山顶的景色棒极了，耐力 +0.2";}
  if(k==="tape"){R.forEach(f=>gainXP(G,f,15));G.scoutAbs=G.scoutAbs||{};for(const b of G.bookings)if(G.F[b.a].camp==="player")G.scoutAbs[b.b]=gameWeek(G);note="把已接比赛的对手录像都看完了，EXP +15";}
  if(k==="fightnight"){G.cash+=4000;G.rep+=1;R.forEach(f=>f.fatigue=clamp(f.fatigue+6,0,100));note="门票售罄，台边挤满了人，获得 ฿4,000";}
  if(k==="clinicday"){R.forEach(f=>{f.fatigue=clamp(f.fatigue-15,0,100);if(f.injury>0)f.injury--;});note="大家身轻如燕，疲劳 −15";}
  if(k==="mask"){G.rep+=1.5;R.forEach(f=>f.morale=clamp(f.morale+2,0,100));note="全区村民都戴着诗里猜拳馆图案的口罩，名望 +1.5";}
  if(k==="waikhru"){G.rep+=1;R.forEach(f=>{f.morale=clamp(f.morale+8,0,100);f.trust=clamp(f.trust+2,0,100);});note="拜师仪式庄严肃穆，每个人都振奋起来";}
  return note;}
// advisor: estimate win chance per plan
// v1.32 corner odds: replay the rest of the fight from this break with each order, many times — the coach's "win chance" estimate
function cloneFight(F,seed){const side=s=>{const f=s.f;const c=structuredClone({...s,f:null});c.f=f;return c;};
  return {...F,rng:mulberry32(seed),A:side(F.A),B:side(F.B),cards:F.cards.map(c=>c.slice()),logs:[],rlog:[],result:null,kd0:F.kd0?{...F.kd0}:F.kd0};}
function cornerOdds(F,n=14){const out={};for(const k of Object.keys(CORNER)){let w=0;
    for(let i=0;i<n;i++){let C;try{C=cloneFight(F,(F.seed||1)*31+F.round*977+i*13);}catch(e){return null;}
      C.A.instr=k;C.B.instr=aiCorner(C,C.B,C.A);let first=true;
      while(!C.over){if(!first){C.A.instr=aiCorner(C,C.A,C.B);C.B.instr=aiCorner(C,C.B,C.A);}first=false;fightRound(C);}
      if(C.result.win==="A")w++;else if(C.result.win==="D")w+=.5;}
    out[k]=w/n;}return out;}
function adviseRate(G,a,b,rounds,plan,n,ctx){const fa=G.F[a],fb=G.F[b];let w=0;for(let i=0;i<n;i++){const F=newFight(fa,fb,{seed:40127+i*17,rounds,planA:plan});if(ctx&&(ctx.otag||ctx.cond||ctx.first))applyFlavor(F,ctx);while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);fightRound(F);}w+=F.result.win==="A"?1:F.result.win==="D"?.5:0;}return w/n;}
function advise(G,a,b,rounds,n=40,ctx=null){const fa=G.F[a],fb=G.F[b];const res={};
  for(const plan of Object.keys(PLANS)){let w=0;for(let i=0;i<n;i++){const F=newFight(fa,fb,{seed:9001+i*7,rounds,planA:plan});if(ctx&&(ctx.otag||ctx.cond||ctx.first))applyFlavor(F,ctx);
    while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);fightRound(F);}if(F.result.win==="A")w++;else if(F.result.win==="D")w+=.5;}res[plan]=w/n;}
  const best=Object.entries(res).sort((x,y)=>y[1]-x[1])[0];return {rates:res,best:best[0],bestRate:best[1],base:res.balanced};}
// v1.51: camp pets — they join through little stories, wander the yard, and cheer the team up once a week
const PETS={cat:{name:"橘猫",food:150,eff:"全员士气 +2"},dog:{name:"泰国脊背犬",food:250,eff:"全员疲劳 −3"},rooster:{name:"退役斗鸡",food:100,eff:"全员士气 +1 · 疲劳 −1"},turtle:{name:"寺庙的乌龟",food:80,eff:"全员士气 +3（心会静下来）"},otter:{name:"河边小水獭",food:0,eff:"陪大家游泳训练 · 全员疲劳 −1"}};
const PET_NAMES={cat:["柚子","面包","胖嘟嘟"],dog:["阿金","年糕","可可"],rooster:["小绿","咯咯大王","小迷糊"],turtle:["慢吞吞","麻糬","龙婆"],otter:["小屏","水灯","糯米"]};
const petFood=G=>(G&&G.pets||[]).reduce((s,p)=>s+(PETS[p.k]?PETS[p.k].food:0),0);
function petPlay(G,i){const p=(G.pets||[])[i];if(!p||p.wk===gameWeek(G))return false;p.wk=gameWeek(G);p.joy=Math.min(100,(p.joy||50)+10);const R=roster(G);
  if(p.k==="cat")R.forEach(f=>f.morale=Math.min(100,f.morale+2));if(p.k==="dog")R.forEach(f=>f.fatigue=Math.max(0,f.fatigue-3));
  if(p.k==="rooster")R.forEach(f=>{f.morale=Math.min(100,f.morale+1);f.fatigue=Math.max(0,f.fatigue-1);});if(p.k==="turtle")R.forEach(f=>f.morale=Math.min(100,f.morale+3));
  if(p.k==="otter")R.forEach(f=>f.fatigue=Math.max(0,f.fatigue-1)); /* v1.89.25: the Loy Krathong otter helps a little (Man's call) */
  if(p.k==="stray")R.forEach(f=>f.fatigue=Math.max(0,f.fatigue-1));if(p.k==="piglet")R.forEach(f=>f.morale=Math.min(100,f.morale+1)); /* v1.91.582: the two from the road */
  const fav=p.fav&&G.F[p.fav];if(fav&&fav.camp==="player")fav.morale=Math.min(100,fav.morale+3);return true;}
/* v1.91.265 (Man): year-end bonus — the manager chooses; the money goes to her dream, never into a raise she asked for */
const DREAM={kati:{n:"周六儿童班用具",goal:150000,perk:"想来学的孩子 +3"},mali:{n:"椰香饼摊",goal:150000,perk:"椰香饼摊收入 ฿1,500/周"},rin:{n:"博士班学费",goal:150000,perk:"对手录像免费"},ploy:{n:"呵叻孩子的奖学金",goal:150000,perk:"全馆士气 +1/周"},fah:{n:"修奶奶的房子",goal:150000,perk:"珐的士气 +2/周"}};
const dreamDone=(G,id)=>!!(G&&G.dreamDone&&G.dreamDone[id]);
const BONUS_BASE=[0,10000,30000,60000],bonusMul=G=>Math.min(2,1+.25*((G.season||1)-1)),bonusAmt=(G,i)=>Math.round(BONUS_BASE[i]*bonusMul(G)/1000)*1000;
/* v1.91.413 (bug hunt): in Quick Mode upgrades are paid once from prize money and add no running cost — a full gym cost 9,100 a week and could bankrupt the run */
const upkeep=G=>G&&G.casual?1800+petFood(G):1800+(G?(facTotal(G)-((G.fac&&G.fac.shop)||0))*220+CAMP_LV_UPKEEP[campLevel(G)]+petFood(G)+acBill(G):0); // v1.43: a bigger camp costs more to run (the merch shop adds no upkeep)
function weeklyNet(G){return classIncome(G)-upkeep(G)-wages(G);}

/* v1.91.617: juniors at the camp and at the branches are ours — never offered as a rival, never on the circuit's table, no second bout from the circuit's own week */
const ourKid=f=>!!f&&(f.camp==="rookie"||f.camp==="branch");
function eligible(G,f){const st=stageOf(G.week);
  if(st==="local")return true; if(st==="district")return G.qual[f.div].includes(f.id); return false;}
function isBooked(G,id,week){return !!(G.dm&&!G.dm.done&&(week==null||week===G.dm.wk)&&(G.dm.slots||[]).includes(id))||G.bookings.some(b=>(b.a===id||b.b===id)&&(week==null||b.week===week));}

const CROSS_OF={kati:"fah",mali:"ploy",rin:"fah"},SPECIAL_WEEKS=[8,13,18,23,28,33,38,42];
const RIVAL_OF={kati:"ploy",mali:"fah"},RIVAL_WEEKS=[25,29,33,36],RIVAL_EARLY={mali:[7,12,17,21]};
// v1.21: promoters keep calling even when a fight is booked (further out), more calls with fame,
// and each batch mixes an easier bout, an even one and (with fame) a step up — a real challenge curve
// v1.43: a plain difficulty label for a matchup
function diffTag(me,op){const d=effGap(typeof G!=="undefined"?G:null,me,op);return d<-.6?["easy","轻松"]:d<.35?["even","势均力敌"]:d<1.1?["hard","困难"]:["vhard","非常难"];}
const OFFER_BANDS=[-.7,.45,1.4,.9],EFF_BANDS=[-.9,-.1,.8,.3];
/* v1.83.1: our fighters are stronger than their stats show — skills, mastery, aura, grit, facilities and the corner picking the right plan.
   Measure that edge (in stat points) by sparring a mirror with none of it but a known ring-craft lead; from year 2 matchmaking, the field and rewards all use it. */
const _edge={};
function hiddenEdge(f){const g=edgeRun(f);let r;do r=g.next();while(!r.done);return r.value;}
/* v1.91.535: the same measurement in small steps, so the training menu can run it without a hitch */
function* edgeRun(f){if(!f||f.camp!=="player")return 0;const key=(traitOf(f)||"")+traitLv(f)+":"+(f.lvl||1)+":"+Object.values(f.skills||{}).reduce((s,v)=>s+v,0)+":"+(f.equip||[]).join()+":"+Math.round(ovr(f.a)*2)/2+":"+(f.aura||0)+":"+(f.grit||0)+":"+(f.facPrep||0)+":"+hasSignature(f);
  if(_edge[f.id]&&_edge[f.id].k===key)return _edge[f.id].v;
  /* v1.91.116 (Man): the cache key rounds her stats to half a point (was a tenth) — the panel costs 2.5× the old clone test, so it re-measures only when she has really grown
     v1.91.116 (Man): measured against a panel of five sparring partners, one per fight style, instead of a flat-stat clone of herself.
     The clone always fought one style (counter), so a line whose style beat it looked far stronger than it plays (Mali's elbow line 3.6 vs her kick line 1.8,
     though the kick line wins 75% of league bouts and the elbow line 47%). Panel average tracks real league results (r .88, was .52); EDGE_CAL keeps the overall level */
  const me={...f,a:{...f.a},morale:65,fatigue:0,injury:0},OFF=3,o=ovr(f.a),n=8;let lsum=0;
  for(const st of Object.keys(EDGE_PANEL)){const T=EDGE_PANEL[st],a={};for(const k of Object.keys(f.a))a[k]=o+(T[k]||0);const d=o-ovr(a);for(const k in a)a[k]+=d;
    const op={...f,id:"_panel_"+st,camp:"npc",canon:false,trait:null,fstyle:st,fstyleN:null,rgSty:null,nlsk:null,vet:OFF,a,skills:{},equip:[],aura:0,grit:0,counterPrep:false,prepBonus:false,ployNotes:false,labPrep:0,morale:65,fatigue:0,injury:0};
    let best=0;for(const plan of Object.keys(PLANS)){let w=0;for(let i=0;i<n;i++){const F=newFight(me,op,{seed:7001+i*13,rounds:3,planA:plan});
      while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);fightRound(F);}w+=F.result.win==="A"?1:F.result.win==="D"?.5:0;yield;}best=Math.max(best,w/n);}
    const r=clamp(best,.03,.97);lsum+=Math.log(r/(1-r));}
  const v=Math.max(0,OFF+lsum/5/.9-EDGE_CAL);_edge[f.id]={k:key,v};return v;}
const EDGE_PANEL={power:{punch:1.5,power:1.5,speed:-1,foot:-.5},pressure:{elbow:1,stamina:1.5,power:.5,guard:-1,counter:-.5},counter:{counter:1.5,guard:1.5,iq:1,power:-1,stamina:-.5},footwork:{foot:1.5,kick:1.5,speed:1,clinch:-1,power:-.5},inside:{knee:1.5,clinch:1.5,dur:1,foot:-1,speed:-.5}},EDGE_CAL=.55;
const edgeOf=(G,f)=>f&&f.camp!=="player"?(f.vet||0):(G&&(G.season||1)>=2)?hiddenEdge(f):0;
const effOvr=(G,f)=>ovr(lbA(f.a))+edgeOf(G,f);
/* how much harder `op` is than `me` once the hidden edge is counted (positive = tougher) */
/* v1.88: like an RPG enemy level, an opponent's level follows her real strength (stats + ring craft),
   on the same scale our own fighters reach (fitted from long bot runs: our Lv 8 ≈ 12, Lv 15 ≈ 17 effective).
   Our fighters and the five canon girls keep the level they earned. */
const LV_BASE=6,LV_STEP=.75;
function powLv(f){return clamp(Math.round((ovr(f.a)+(f.vet||0)-LV_BASE)/LV_STEP),1,MAX_LV);}
/* v1.88: read against our own camp. An even opponent sits at our best fighter's level in that division; the gap comes from
   simulated fights (the same coach advice the offers use), so hidden edges — Ploy's aura, Vector lab prep, rage — count too.
   Win 50% = same level · ~25% = about +2.5 · ~10% = about +5. The level shown never drops, so an improved opponent reads higher. */
const LV_LOGIT=.44,_lvc={};
/* v1.91.517: when she is booked or offered against one of ours, that fighter is the yardstick, so the level and the "weaker / even / stronger" tag come from the same bouts */
const lvMatch=(G,f)=>[...(G.bookings||[]),...(G.offers||[])].find(x=>x.b===f.id&&G.F[x.a]&&G.F[x.a].camp==="player")||null;
function lvRef(G,f){if(!G||!G.F)return null;{const x=lvMatch(G,f);if(x)return G.F[x.a];}const P=Object.values(G.F).filter(x=>x.camp==="player"&&x.a);const mine=P.filter(x=>x.div===f.div);const L=mine.length?mine:P;if(!L.length)return null;
  let best=null,be=-1e9;for(const x of L){const e=effOvr(G,x);if(e>be){be=e;best=x;}}return best;}
function lvRate(G,me,op){const k=(G.season||1)+"_"+G.week+"_"+me.id+"_"+op.id;if(_lvc[k]==null){try{_lvc[k]=typeof adviseCached==="function"&&typeof UI!=="undefined"?adviseCached(me.id,op.id,(lvMatch(G,op)||{}).rounds||3).bestRate:advise(G,me.id,op.id,3,24).bestRate;}catch(e){_lvc[k]=-1;}}return _lvc[k];}
function lvInfo(f){if(!f)return {lv:1,rate:null};if(f.camp==="player"||f.canon)return {lv:f.lvl||1,rate:null};
  if(f.fixLv){const g=typeof G!=="undefined"?G:null,me=lvRef(g,f);let rate=me?lvRate(g,me,f):null;if(rate!=null&&rate<0)rate=null;return {lv:f.lvl||1,rate,me};} /* v1.91.290 (Man): regional opponents show a fixed level */
  const g=typeof G!=="undefined"?G:null,me=lvRef(g,f);let v=powLv(f),rate=null;
  if(me){rate=lvRate(g,me,f);if(rate>=0){const r=clamp(rate,.03,.97);v=clamp(Math.round((me.lvl||1)-Math.log(r/(1-r))/LV_LOGIT),1,MAX_LV);}else rate=null;}
  if(f.plv&&f.plv>v)v=f.plv;
  if(rate!=null&&me){const L=me.lvl||1;let k=null;try{if(typeof strGap==="function"&&typeof UI!=="undefined"){const d=strGap(me,f);k=d>=.5?1:d<=-.5?-1:0;}}catch(e){}
    /* v1.91.522: the level follows the tag. Stronger and risky = above ours, weaker and winnable = below; when strength and chance disagree it stays next to ours */
    const lo=rate>=.6?(k===1?L:-99):rate<.4?(k===-1?L:L+1):L-1,hi=rate>=.6?(k===1?L+1:L-1):rate<.4?99:L+1;v=clamp(clamp(v,lo,hi),1,MAX_LV);}f.plv=v;return {lv:v,rate,me};}
function lvOf(f){return lvInfo(f).lv;}
/* v1.91.517 (Man: "เวล 14 แพ้เวล 6"): the ring header and the loss reasons read an ordinary opponent the same way the offer does — by how strong she really is against us. Label only, nothing in the fight changes */
const lvSeen=f=>f&&f.camp==="npc"?lvOf(f):(f&&f.lvl||1);
const effGap=(G,me,op)=>ovr(lbA(op.a))-ovr(lbA(me.a))+((op.lvl||1)-(me.lvl||1))*.15-edgeOf(G,me)+edgeOf(G,op);
/* v1.91.512 (Man: year 11-12 "lose every fight"): from year 2 the player's level already lives in hiddenEdge, so the field's keep-up must not count it twice —
   with Lv.37 vs Lv.24 the old term credited us ~2 points and the field kept training (as ring craft) until it was far stronger in the ring than it looked */
const keepGap=(G,me,op)=>effGap(G,me,op)-((G&&(G.season||1)>=2)?((op.lvl||1)-(me.lvl||1))*.15:0);
/* v1.91.266 (Man, spec §6): lower-tier offers say something about the opponent (one tag) and sometimes about the night (ring condition) — small ±3–5% effects, from year 2 */
const OPP_TAG={heavy:{n:"重拳",d:"对手的拳比平常重"},south:{n:"左撇子",d:"攻击稍微难打中"},fastk:{n:"快腿",d:"踢得比平常准"},tank:{n:"耐力惊人",d:"回合间恢复很快"},glass:{n:"心理脆弱",d:"一被施压就泄气"}};
const RING_COND={ref:{n:"严格的裁判",d:"很快分开箍颈，双方膝都难打中"},rain:{n:"下雨，拳台湿滑",d:"双方都容易踢空"},crowd:{n:"观众替对手加油",d:"我方士气 −"},heat:{n:"酷热",d:"双方都更快没力"}};
function offerFlavor(G,o,rng){if((G.season||1)<2)return;const K=Object.keys(OPP_TAG);/* v1.91.517: the tag says something true about her — picked among those her own numbers support (it was drawn at random, so a kicker could read "heavy hands") */
  const oa=(G.F[o.b]||{}).a,r0=rng();const T=oa?(()=>{const m=ovr(oa),W=["punch","kick","knee","elbow"].sort((x,y)=>oa[y]-oa[x]);return K.filter(k=>k==="heavy"?W[0]==="punch"||oa.power>=m+1:k==="fastk"?W[0]==="kick"||oa.speed>=m+1&&W[1]==="kick":k==="tank"?(oa.stamina+oa.dur)/2>=m+.4:k==="glass"?oa.comp<=m-.4:true);})():K;o.otag=T[Math.floor(r0*T.length)%T.length];if(rng()<.25){const C=Object.keys(RING_COND);o.cond=C[Math.floor(rng()*C.length)%C.length];}}
function applyFlavor(F,b){const A=F.A,B=F.B,add=(S,k,w,v)=>{S.sk[k]=S.sk[k]||{};S.sk[k][w]=(S.sk[k][w]||0)+v;};
  /* v1.91.325 (Man): the teaching show bout should end well — the fair-ground opponent is out of shape (misses more, hits softer, tires sooner) */
  if(b.first){for(const w of ["punch","kick","knee","elbow"]){add(B,"hit",w,-.07);add(B,"dmg",w,-.12);}B.mor-=.1;B.brk*=1.15;}
  if(b.otag==="heavy")add(B,"dmg","punch",.05);else if(b.otag==="south")B.sk.evade=(B.sk.evade||0)+.03;else if(b.otag==="fastk")add(B,"hit","kick",.05);else if(b.otag==="tank")B.brk*=1.1;else if(b.otag==="glass")B.mor-=.05;
  if(b.cond==="ref")for(const S of [A,B])add(S,"hit","knee",-.04);else if(b.cond==="rain")for(const S of [A,B])add(S,"hit","kick",-.05);else if(b.cond==="crowd")A.mor-=.04;else if(b.cond==="heat")for(const S of [A,B])S.brk*=.9;}
/* v1.91.323 (Man): a brand-new camp gets no event invitations or event popups before week 3 — the first weeks are for learning the camp */
const NEW_QUIET_WK=3;function newQuiet(G){return !!G&&(G.season||1)===1&&(G.week||1)<NEW_QUIET_WK;}
function genOffers(G,opt){
  const rng=mulberry32(G.seed+G.week*7919+11);G.snub=G.snub||{};const ignored=new Set();
  /* v1.82.3: only offers the NPC really sent and the player let lapse at week end count as a snub — not temple-fair or Vector bookings, not a mid-week refresh */
  /* v1.91.237 (Man): a lapse while our fighter was already booked that week or the camp was away on a regional trip is not a snub */
  if(!(opt&&opt.midweek))for(const o of G.offers||[]){if(o.beast&&G.F[o.a]?.camp==="player"&&!(opt&&opt.midweek))G.beastNextAbs=Math.max(G.beastNextAbs||0,gameWeek(G)+8);}
  if(!(opt&&opt.midweek))for(const o of G.offers||[])if(!o.beast&&!o.fair&&!o.lab&&o.status!=="conflict"&&!ignored.has(o.b)&&G.F[o.a]?.camp==="player"&&!isBooked(G,o.b)&&!isBooked(G,o.a,o.week)&&!(typeof rgTripSoon==="function"&&rgTripSoon(G,o.week))){
    ignored.add(o.b);G.snub[o.b]=(G.snub[o.b]||0)+1;}
  G.offers=[];const st=stageOf(G.week);
  const stageEnd=st==="local"?20:st==="district"?40:0;const nOff=G.week<=8?1:(2+(G.rep>=30?1:0)); // v1.32: one offer per fighter early, a third only once the camp is famous
  for(const f of roster(G)){
    if(f.injury>0||(typeof isAway==="function"&&isAway(G,f.id)))continue;
    const ranked=(st==="local"||st==="district")&&eligible(G,f);
    const myB=G.bookings.filter(b=>b.a===f.id).map(b=>b.week);
    /* v1.91.561 (Man, 27 Dec: "the second fight right the next week"): a new camp's second bout is one week away, not two; from then on as before */
    const soon=!G.casual&&(G.season||1)===1&&(G.week===2||G.week===3)&&!myB.length&&(G.cal||[]).filter(x=>x.a===f.id).length<=1;
    const weeks=[];for(let wk=G.week+(soon?1:2);wk<=Math.min(48,G.week+5);wk++)if(!myB.some(x=>Math.abs(x-wk)<=1))weeks.push(wk);
    if(!weeks.length)continue;
    const n=myB.length?1:nOff;const used=new Set(G.bookings.filter(b=>b.a===f.id).map(b=>b.b));
    for(let i=0;i<n;i++){
      const wk=myB.length?weeks[weeks.length-1-(i%weeks.length)]:weeks[Math.min(i*2,weeks.length-1)-(i===3&&weeks.length>2?1:0)];
      const tier=ranked&&wk<=stageEnd?st:"exhibition";
      const pool=Object.values(G.F).filter(o=>o.div===f.div&&o.camp!=="player"&&!ourKid(o)&&o.camp!=="free"&&o.injury===0&&!used.has(o.id)&&!isBooked(G,o.id,wk)&&(tier==="exhibition"||eligible(G,o)));
      if(!pool.length)continue;
      const weakWk=((G.week+f.id.length*7+(G.season||1))%(G.rep>=40?4:3))===0; /* v1.83.1: an easy pick is on the table only some weeks */
      const y2=(G.season||1)>=2,c=(f.mmOff||0)+(G.week<=14&&!y2?[.4,.8,.5][i%3]:y2?(i===0&&weakWk?-1.6:EFF_BANDS[i%EFF_BANDS.length]):(i===0&&!weakWk?.15:OFFER_BANDS[i%OFFER_BANDS.length]))+(i>=3?(rng()-.5)*1.6:0); // early weeks: even fights, losses happen
      const o=pickW(rng,pool.map(x=>{const d=effGap(G,f,x);return [x,Math.exp(-((d-c)**2)/(2*.45*.45))+.01];}));used.add(o.id);
      // v1.15: purse = fee (paid win or lose) + win bonus; a better opponent, a crowd-drawing name or our own fame raise it
      const mult=clamp(1+effGap(G,f,o)*.12,.7,1.6)*(o.canon?1.35:1)*(1+(Math.min(f.lvl,20)-1)*.04)*repPurse(G)*fameMult(f);
      G.offers.push({id:`o${G.week}_${f.id}_${i}`,a:f.id,b:o.id,week:wk,tier,win:Math.round(TIER[tier].win*mult/100)*100,lose:Math.round(TIER[tier].lose*mult/100)*100});offerFlavor(G,G.offers[G.offers.length-1],rng);
    }
    // v1.26: every 3 weeks a promoter offers a clearly stronger opponent for a bigger purse
    if(G.week>=9&&G.week<=42&&G.week%3===0){const wk=weeks[weeks.length-1],tier=ranked&&wk<=stageEnd?st:"exhibition";
      const hp=Object.values(G.F).filter(o=>o.div===f.div&&o.camp!=="player"&&!ourKid(o)&&o.camp!=="free"&&!o.canon&&o.injury===0&&!used.has(o.id)&&!isBooked(G,o.id,wk)&&(tier==="exhibition"||eligible(G,o)))
        .map(o=>[o,effGap(G,f,o)-(f.mmOff||0)]).filter(x=>x[1]>=.8&&x[1]<=2.1).sort((a,b)=>Math.abs(a[1]-1.4)-Math.abs(b[1]-1.4));
      if(hp.length){const o=hp[0][0];used.add(o.id);const mult=1.5*clamp(1+effGap(G,f,o)*.12,.7,1.6)*(1+(Math.min(f.lvl,20)-1)*.04)*repPurse(G)*fameMult(f);
        G.offers.push({id:`o${G.week}_${f.id}_h`,a:f.id,b:o.id,week:wk,tier,hard:1,win:Math.round(TIER[tier].win*mult/100)*100,lose:Math.round(TIER[tier].lose*mult/100)*100});}}
    // v1.16: promoters stage cross-division star bouts a few times a season, so every rival pair can meet
    const X=CROSS_OF[f.id];if(X&&SPECIAL_WEEKS.includes(G.week)){const o=G.F[X],wk=G.week+3;
      if(o&&o.camp==="rival"&&!o.injury&&!isBooked(G,o.id,wk)&&!myB.some(x=>Math.abs(x-wk)<=1)&&wk<=47)G.offers.push({id:`o${G.week}_${f.id}_sp`,a:f.id,b:o.id,week:wk,tier:"special",win:TIER.special.win,lose:TIER.special.lose});}
    // v1.23: grudge match — in the district round the promoter keeps asking for the rivalry everyone wants to see
    const RV0=RIVAL_OF[f.id],RV=RV0&&G.F[RV0]&&G.prodigy&&G.prodigy[G.F[RV0].div]?G.prodigy[G.F[RV0].div]:RV0;if(RV&&(RIVAL_WEEKS.includes(G.week)||(RIVAL_EARLY[f.id]||[]).includes(G.week))){const o=G.F[RV],wk=G.week+3;
      if(o&&o.camp==="rival"&&!o.injury&&!isBooked(G,o.id,wk)&&!myB.some(x=>Math.abs(x-wk)<=1)&&!G.offers.some(x=>x.b===RV&&x.a===f.id)){const tier=eligible(G,f)&&eligible(G,o)&&wk<=40?"district":"special";
        G.offers.push({id:`o${G.week}_${f.id}_rv`,a:f.id,b:o.id,week:wk,tier,rv:1,win:Math.round(TIER[tier].win*1.6/100)*100,lose:Math.round(TIER[tier].lose*1.4/100)*100});}}
  }
  // Bangkok's sports-science camp calls out our strongest available fighter in each division.
  if(arcYear(G,"vector")>=1&&[8,22,35].includes(G.week))for(const opId of (arcYear(G,"vector")>=2||(typeof vecNew==="function"&&vecNew(G))?["pailin","vector_A","vector_B"]:["pailin"])){const op=G.F[opId];if(op&&op.camp==="player")continue; /* v1.91.467 Pailin trains with us */if(!op||op.injury>0)continue;
    const fighters=roster(G).filter(f=>f.div===op.div&&f.injury===0&&!(op.id==="pailin"&&f.id==="ploy"&&typeof vecSettled==="function"&&!vecSettled(G)))/* v1.91.249: the sisters only meet in Korat */.sort((a,b)=>ovr(b.a)-ovr(a.a));
    for(const f of fighters){const wk=[G.week+2,G.week+3,G.week+4].find(w=>w<=48&&!isBooked(G,op.id,w)&&!G.bookings.some(b=>b.a===f.id&&Math.abs(b.week-w)<=1));
      if(wk&&!G.offers.some(o=>o.a===f.id&&o.b===op.id)){G.offers.push({id:`o${G.week}_${f.id}_${op.id}`,a:f.id,b:op.id,week:wk,tier:"lab",lab:1,win:TIER.lab.win,lose:TIER.lab.lose});break;}}}
  // v1.89.25: Baiyok's rematch letters to Fah — twice a year from her second season on, before and after she leaves Golden Tiger
  {const pb=G.prodigy&&G.prodigy.B,o=pb&&G.F[pb],fah=G.F.fah;if(o&&o.camp!=="player"/* v1.91.122: not once Baiyok trains with us */&&!(G.flags&&G.flags.tgAbs!=null&&!G.flags.tgEnd)/* v1.91.230: the Golden Tiger arc books her fights with Fah itself */&&fah&&fah.camp==="player"&&(G.season||1)>=2&&[14,30].includes(G.week)&&!o.injury&&!fah.injury&&!(typeof isAway==="function"&&isAway(G,"fah"))){
    const wk=[G.week+3,G.week+4,G.week+2].find(w=>w<=48&&!isBooked(G,o.id,w)&&!G.bookings.some(b=>b.a==="fah"&&Math.abs(b.week-w)<=1));
    if(wk){G.offers=G.offers.filter(x=>!(x.a==="fah"&&x.b===o.id));G.offers.push({id:`o${G.week}_fah_by`,a:"fah",b:o.id,week:wk,tier:"special",rv:1,by:1,win:Math.round(TIER.special.win*1.6/100)*100,lose:Math.round(TIER.special.lose*1.4/100)*100});}}}
  // v1.89.27: Petchara's yearly challenge letter to Kati (week 12; the grudge offers at 25/29/33/36 come on top)
  {const pa=G.prodigy&&G.prodigy.A,o=pa&&G.F[pa],k=G.F.kati;if(o&&o.camp==="rival"&&k&&k.camp==="player"&&(G.season||1)>=2&&G.week===12&&!o.injury&&!k.injury&&!(typeof isAway==="function"&&isAway(G,"kati"))){
    const wk=[G.week+3,G.week+4,G.week+2].find(w=>w<=48&&!isBooked(G,o.id,w)&&!G.bookings.some(b=>b.a==="kati"&&Math.abs(b.week-w)<=1));
    if(wk){G.offers=G.offers.filter(x=>!(x.a==="kati"&&x.b===o.id));G.offers.push({id:`o${G.week}_kati_pc`,a:"kati",b:o.id,week:wk,tier:"special",rv:1,pc:1,win:Math.round(TIER.special.win*1.6/100)*100,lose:Math.round(TIER.special.lose*1.4/100)*100});}}}
  grudgeOffers(G); /* v1.91.450 */
  // v1.33: temple-fair bouts every other week: off the ranking, paid later by mail, now and then a cross-division star
  if(G.week>=4&&G.week<=46&&G.week%2===0){const R=roster(G).filter(f=>!f.injury);if(R.length){const f=R[Math.floor(rng()*R.length)];
    const myB=G.bookings.filter(b=>b.a===f.id).map(b=>b.week);const wk=[G.week+1,G.week+2,G.week+3].find(w=>!myB.some(x=>Math.abs(x-w)<=1)&&!G.offers.some(x=>x.a===f.id&&x.week===w));
    if(wk){let o=null,cross=false;const X=G.F[CROSS_OF[f.id]];
      if(G.week>=8&&X&&X.camp!=="player"&&!X.injury&&!isBooked(G,X.id,wk)&&rng()<.35){o=X;cross=true;}
      else{const pool=Object.values(G.F).filter(x=>x.div===f.div&&x.camp!=="player"&&!ourKid(x)&&!x.canon&&!x.injury&&!isBooked(G,x.id,wk)).map(x=>[x,Math.abs(ovr(x.a)-ovr(f.a)-.1)]).sort((a,b)=>a[1]-b[1]).slice(0,4);if(pool.length)o=pool[Math.floor(rng()*pool.length)][0];}
      if(o){const m=(1+Math.min(G.rep,50)/80)*(cross?1.6:1);G.offers.push({id:`o${G.week}_${f.id}_fair`,a:f.id,b:o.id,week:wk,tier:"exhibition",fair:1,cross:cross?1:0,win:Math.round(TIER.exhibition.win*m/100)*100,lose:Math.round(TIER.exhibition.lose*m/100)*100});}}}}
  /* v1.91.322 (Man: new players quit in week 1 before ever seeing a fight) — a first temple-fair show bout fought at the end of week 1: off the ranking, a slightly weaker opponent */
  if((G.season||1)===1&&G.week===1&&!(G.flags&&G.flags.fair1)&&!(opt&&opt.midweek)){const f=G.F.kati;
    if(f&&f.camp==="player"&&!f.injury&&!(typeof isAway==="function"&&isAway(G,"kati"))&&!G.bookings.some(b=>b.a==="kati"&&b.week===1)){
      const pool=Object.values(G.F).filter(x=>x.div===f.div&&x.camp!=="player"&&!ourKid(x)&&!x.canon&&!x.injury&&!isBooked(G,x.id,1)).map(x=>[x,Math.abs(effGap(G,f,x)+2.2)]).sort((a,b)=>a[1]-b[1]); /* a clearly weaker opponent: the first bout is a showcase, not a test */
      if(pool.length){const o=pool[0][0];G.offers.unshift({id:`o1_kati_first`,a:"kati",b:o.id,week:1,tier:"exhibition",fair:1,first:1,win:Math.round(TIER.exhibition.win/100)*100,lose:Math.round(TIER.exhibition.lose/100)*100});}}}
  if(G.region)G.offers=G.offers.filter(o=>!regionBlock(G,o.week)); /* v1.90: no home bouts while the camp is away */
}
function acceptOffer(G,oid){const o=G.offers.find(x=>x.id===oid);
  if(!o)return {ok:false,reason:"这个报价已经没有了"};
  if(regionBlock(G,o.week))return {ok:false,reason:"本周全馆正在远征四地区冠军赛"};
  if(typeof isAway==="function"&&isAway(G,o.a)&&G.F[o.a].awayAbs>absWeek(G)+(o.week-G.week))return {ok:false,reason:`${G.F[o.a].name}还没回拳馆，那一周不能接比赛`};
  {const gb=typeof alGigBlock==="function"&&alGigBlock(G,o.a,o.week);if(gb)return {ok:false,reason:gb};}
  if(o.status==="conflict")return {ok:false,reason:o.reason};
  const clash=(G.bookings||[]).find(b=>b.week===o.week&&[o.a,o.b].some(id=>id===b.a||id===b.b));
  const duplicate=(G.bookings||[]).some(b=>b.id==="b"+oid);
  const bad=duplicate?"这个报价已经接下了":clash?`${G.F[clash.a===o.a||clash.b===o.a?o.a:o.b]?.name||"选手"}已有比赛：第${o.week}周  `:null;
  if(bad){o.status="conflict";o.reason=bad;return {ok:false,reason:bad};}
  const booking={id:"b"+oid,a:o.a,b:o.b,week:o.week,tier:o.tier,rounds:3,win:o.win,lose:o.lose,...(o.otag?{otag:o.otag}:{}),...(o.cond?{cond:o.cond}:{}),...(o.fair?{fair:1,cross:o.cross}:{}),...(o.first?{first:1}:{}),...(o.rm?{rm:1}:{})};
  G.bookings.push(booking);G.snub=G.snub||{};G.snub[o.b]=0;for(const m of G.mail||[])if(m.q==="challenge"&&m.npc===o.b&&!m.done){m.done=true;m.resolved=true;}
  G.offers=G.offers.filter(x=>!(x.a===o.a&&Math.abs(x.week-o.week)<=1)&&!(x.a===o.a&&x.b===o.b));
  for(const x of G.offers)if(x.week===o.week&&(x.a===o.b||x.b===o.b)){x.status="conflict";x.reason=`${G.F[o.b].name}已有比赛：第${o.week}周  `;}
  return {ok:true,booking};}

/* v1.84: career rating — every fighter (ours and NPCs) carries an Elo-style rating that moves with each counted bout;
   tiers turn it into a readable class. NPCs start from their strength; ours start from their stats and record. */
const TIERS=[{k:"rookie",n:"新人",min:0,ic:"🌱"},{k:"rising",n:"希望之星",min:950,ic:"⭐"},{k:"skilled",n:"技巧派",min:1100,ic:"🥊"},
  {k:"top",n:"前段班",min:1250,ic:"🔥"},{k:"elite",n:"强敌",min:1400,ic:"💎"},{k:"legend",n:"传说",min:1550,ic:"👑"},{k:"king",n:"拳台之王",min:1700,ic:""}]; /* v1.91.217 (Man): a tier above legend — reached only by winning the regional chapter (ELO_CAP keeps everything else under it) */
const ELO_CAP=1699;
const TIER_BY=Object.fromEntries(TIERS.map((t,i)=>[t.k,{...t,i}]));
function seedRating(f){const r=f.rec||{},recB=clamp(((r.w||0)-(r.l||0))*4,-100,200);
  return Math.round(Math.min(ELO_CAP,clamp(1000+(ovr(f.a)+(f.vet||0)+(f.camp==="player"?hiddenEdge(f):0)-10)*45+(f.canon&&f.camp==="rival"?120:0)+(f.lab?60:0)+(f.prodigy?80:0)+recB,700,1750))+Math.min(350,f.rgFame||0));} /* v1.91.217: what she earned in the regional chapter stays in her name — the new-year drift pulls toward it, not under it */
function ratingOf(f){if(!f)return 1000;if(f.elo==null)f.elo=seedRating(f);return f.elo;}
function tierOf(f){const r=ratingOf(f);let t=TIERS[0];for(const x of TIERS)if(r>=x.min)t=x;return TIER_BY[t.k];}
function rateBout(G,a,b,res,tierKey,rgK){const ra=ratingOf(a),rb=ratingOf(b),E=1/(1+Math.pow(10,(rb-ra)/400)),S=res==="W"?1:res==="D"?.5:0;
  const K=rgK||(tierKey==="final"||tierKey==="semi"?36:tierKey==="exhibition"?16:24),d=K*(S-E),t0=[tierOf(a),tierOf(b)];
  /* v1.91.217: only regional bouts (rgK) can lift a rating past ELO_CAP; whatever she gains there is kept as rgFame */
  const nx=(r0,dd)=>rgK?r0+dd:Math.min(r0+dd,Math.max(r0,ELO_CAP));
  if(rgK)for(const [f,dd] of [[a,d],[b,-d]])if(f.camp==="player")f.rgFame=Math.max(0,(f.rgFame||0)+dd);
  a.elo=Math.round(nx(ra,d));b.elo=Math.round(nx(rb,-d));
  [[a,t0[0]],[b,t0[1]]].forEach(([f,t])=>{const t1=tierOf(f);if(t1.k!==t.k&&f.camp==="player")G.tierNews=(G.tierNews||[]).concat([{id:f.id,from:t.k,to:t1.k,week:G.week}]).slice(-8);});}
/* tiers at the start of the year, so the ranking page and the year-end can say who moved */
function snapTiers(G){G.tierStart={season:G.season||1,t:{}};for(const f of Object.values(G.F))if(f.camp!=="free"&&f.camp!=="quest"&&(f.div==="A"||f.div==="B"))G.tierStart.t[f.id]=tierOf(f).k;}
function tierMoves(G){if(!G.tierStart||G.tierStart.season!==(G.season||1))snapTiers(G);const out=[];
  for(const [id,k] of Object.entries(G.tierStart.t)){const f=G.F[id];if(!f)continue;const t=tierOf(f),d=t.i-TIER_BY[k].i;if(d)out.push({f,from:TIER_BY[k],to:t,up:d>0});}
  return out.sort((x,y)=>(y.f.camp==="player")-(x.f.camp==="player")||y.to.i-x.to.i||ratingOf(y.f)-ratingOf(x.f));}
function applyResult(G,F,booking){
  const {A,B}=F;const fa=A.f.__base||A.f,fb=B.f.__base||B.f,r=F.result,tier=TIER[booking.tier];
  /* v1.91.217 (Man): regional bouts count now — belt 24 · local 16 · champion series and Naka 36 · Ladda 48; side bouts and dev tests stay unrated */
  const RX=booking.region,rgK=RX&&!RX.side&&!booking.nltest?(RX.nlfinal==="ladda"?48:RX.nlfinal||RX.series!=null||RX.nlleg?36:RX.local?16:24):0;
  try{const pw=r.win==="A"?fa:r.win==="B"?fb:null;if(pw&&pw.camp==="player"&&!RX&&!booking.beast&&!booking.nltest)vnMine(G,pw,pw===fa?fb:fa,r.type);if(pw&&pw.camp==="player"&&(pw===fa?fb:fa).camp!=="player")clBeat(G,pw,pw===fa?fb:fa);}catch(e){} /* v1.91.620: our own losses and draws were counted too, and the village heard that "Sirichai went quiet after losing to Sirichai" */
  try{const pw=r.win==="A"?fa:r.win==="B"?fb:null;if(pw&&!(TIER[booking.tier]||{}).off)grudgeMark(G,pw,pw===fa?fb:fa,booking);if(pw&&pw.camp!=="player"&&G.grudge&&G.grudge[pw.id])G.grudge[pw.id].done=1;else if(pw&&pw.camp==="player"){const lo=pw===fa?fb:fa;if(G.grudge&&G.grudge[lo.id]&&booking.rm)G.grudge[lo.id].due=gameWeek(G)+GRUDGE_WK+4;}}catch(e){} /* v1.91.450 */
  if((!tier.off||rgK)&&!booking.beast&&!booking.nltest&&!(booking.pd&&r.win!=="A")){if(!G.tierStart||G.tierStart.season!==(G.season||1))snapTiers(G);rateBout(G,fa,fb,r.win==="D"?"D":r.win==="A"?"W":"L",booking.tier,rgK);}
  let ret=null;
  for(const [me,op,side] of [[fa,fb,"A"],[fb,fa,"B"]]){
    const res=r.win==="D"?"D":r.win===side?"W":"L";
    const off=tier.off||!!booking.first; /* v1.91.325 (Man): the teaching show bout stays off the win-loss record */
    if(booking.ev){if(me.camp==="player")ret={pay:0,res,upset:false};continue;} /* v1.89.24: event bouts (Loy Krathong) stay inside the event — no EXP, stardust, morale, fatigue, fame or record */
    if(off&&me.camp!=="player"){me.lastFight=G.week;me.lastFightAbs=gameWeek(G);continue;}
    if(me.camp==="player"&&op.camp!=="player"&&!off){G.h2h=G.h2h||{};const h=G.h2h[op.id]=G.h2h[op.id]||{w:0,l:0,d:0};h[res==="W"?"w":res==="L"?"l":"d"]++;}
    if(me.camp==="player"&&res==="W"&&typeof merchHype==="function")merchHype(G,1.3);
    if(me.camp==="player"&&res==="W")G.dust=(G.dust||0)+(/KO|น็อก/.test(r.type||"")?4:3); /* v1.58: stardust for wins · v1.87: +1 */
    if(!off){me.rec[res==="W"?"w":res==="L"?"l":"d"]++;me.form.unshift(res);me.form=me.form.slice(0,5);}if(!off&&me.camp==="player"){const had=hotForm(me);me.wst=res==="W"?(me.wst||0)+1:0;const T=hotTitle(me);G.log=G.log||[];
      if(!had&&hotForm(me))G.log.push(`🔥 ${me.name}连胜 ${HOT_AT} 场，获得称号“${T.name}" · ${T.desc}`);else if(had&&!hotForm(me))G.log.push(`${me.name}失去称号“${T.name}” · 再连胜 ${HOT_AT} 场就能拿回来`);} /* v1.91.5 hot-form titles */me.lastFight=G.week;me.lastFightAbs=gameWeek(G);
    me.fatigue=clamp(me.fatigue+(booking.ev?4:off?14:22)-(typeof crewAfter==="function"?crewAfter(G,me,booking,"rub","fat"):0),0,100);
    const s=side==="A"?A:B;
    if(me.camp==="player"&&!booking.ev){try{const M=G.ms=G.ms||{},P=(M.f=M.f||{}),p=P[me.id]=P[me.id]||{};const ko=res==="W"&&/KO|น็อก/.test(r.type||"");M.fights=(M.fights||0)+1;p.fights=(p.fights||0)+1;if(res==="W"){M.wins=(M.wins||0)+1;p.wins=(p.wins||0)+1;}if(ko){M.kos=(M.kos||0)+1;p.kos=(p.kos||0)+1;}M.landed=(M.landed||0)+(s.landed||0);if(res==="W"&&ovr(op.a)>ovr(me.a)+.5)M.upsets=(M.upsets||0)+1;p.landed=(p.landed||0)+(s.landed||0);M.pay=(M.pay||0)+Math.max(0,+(booking.pay||0)||0);}catch(e){}} /* v1.91.486 milestone counters (Duolingo-style "500 strikes landed") */
    if(r.towel&&side==="A"){if(s.hp<20&&!off)me.injury=Math.max(me.injury,1);me.morale=clamp(me.morale-8,0,100);} /* v1.88: the towel spares her — at most a week off, but it stings */
    else if(s.hp<40&&!off&&mulberry32(F.seed+(side==="A"?1:2))()<(G.diff==="easy"&&me.camp==="player"?.25:.45)*(typeof careInjMul==="function"?careInjMul(me):1)*(1-(typeof crewAfter==="function"?crewAfter(G,me,booking,"cut","inj"):0)))me.injury=Math.max(me.injury,(G.diff==="easy"&&me.camp==="player"?1:2)+(s.hp<15?2:0)); /* v1.91.224 (Man): easy mode is the cosy one — fewer and shorter injuries for our fighters */
    if(res==="L"&&/KO|TKO/.test(r.type)&&!booking.pro&&!booking.ev)me.injury=Math.max(me.injury,booking.dm?1:G.diff==="easy"&&me.camp==="player"?2:3); // v1.37.1: a Death Match KO costs one week, not three
    if(booking.pd)me.injury=Math.min(me.injury,1); /* v1.91.556 Ploy's duel: a week off at most, for both */
    const pmods=passiveMods(me);if(traitOf(me)==="tt_laugh"&&res==="L"){pmods.moraleLoss+=1;for(const o of roster(G))if(o.id!==me.id)o.morale=clamp(o.morale+3,0,100);}if(isLov(G,me.id)&&lovSolo(G))pmods.moraleLoss+=.3;if(typeof friendPerk==="function"){const fp=friendPerk(me);pmods.lossXp+=fp.lossXp;pmods.moraleLoss+=fp.moraleLoss;}if(me.camp==="player"&&me.trust>=60)pmods.moraleLoss+=.25;if(typeof careOn==="function"&&careOn(me,"team"))pmods.moraleLoss+=.9;me.morale=clamp(me.morale+(res==="W"?10:res==="L"?-10*(1-Math.min(.9,pmods.moraleLoss)):2),0,100);
    // v1.21: beating someone stronger is worth more (ranking point, fame, EXP) — a reason to take the hard offers
    const gapR=effGap(G,me,op),upset=res==="W"&&gapR>.4;
    if(!off&&booking.tier!=="exhibition"&&booking.tier!=="special"&&!booking.tg&&!booking.vc&&!booking.cup&&booking.tier!=="lab"&&booking.tier!=="final"){const rk=G.rank[me.div][me.id];if(rk){rk.pts+=res==="W"?(gapR<-.6?2:3)+(upset?1:0):res==="D"?1:0;/* v1.47: farming weaker fighters earns fewer ranking points */rk[res==="W"?"w":res==="L"?"l":"d"]++;}}
    if(me.camp==="player"){
      const nopay=!!(booking.region&&(booking.region.nlfinal||booking.region.nlleg))||!!booking.nltest; /* v1.91.47 (playtest): underground/legend bouts pay nothing (win:0 fell back to the exhibition purse) */const W=nopay?0:booking.win||tier.win,Lo=nopay?0:booking.lose||tier.lose;const pay=res==="W"?W:res==="D"?(W+Lo)/2:Lo;if(booking.fair){G.fairPay=G.fairPay||[];G.fairPay.push({amt:pay,op:op.name,res});}else{G.cash+=pay;G.wkFight=(G.wkFight||0)+pay;}
      G.rep=Math.max(0,G.rep+(res==="W"?tier.rep*clamp(1+gapR*.5,.35,1.6)*(ytKey(G)==="tv"?1.4:1)*(traitOf(me)==="al_spot"?1.2:1):res==="L"?(ytKey(G)==="tv"?-.4:0):.5)/(1+Math.max(0,G.rep-25)/25));
      /* v1.83.1: promoters read the record — a winning streak brings tougher offers, a loss brings them back down (settles near 2 wins in 3) */
      if(!off)me.mmOff=clamp((me.mmOff||0)+(res==="W"?.2:res==="L"?-.45:0),-1,2);
      if(res==="W"&&!G.flags.firstWin)G.flags.firstWin=me.id;
      if(res==="L"&&!G.flags.firstLoss&&!booking.first)G.flags.firstLoss=me.id;
      if(op.id==="fah"||op.id==="ploy"){G.flags[`vs_${op.id}`]=res;
        if(res==="W"){op.surge=(op.surge||0)+7;op.potential=Math.min(20,op.potential+.5);G.flags[`beat_${op.id}`]=(G.flags[`beat_${op.id}`]||0)+1;G.flags[`surgeWk_${op.id}`]=G.week;G.flags[`beatS_${op.id}`]=G.season||1;if(op.id==="ploy")op.aura=ployAura(G.week,G);}}
      /* v1.83.1: a win over a much weaker opponent teaches less, a close or tougher fight teaches more */const xpm=clamp(1+gapR*.3,.5,1.45);
      gainXP(G,me,Math.round((res==="W"?45*xpm:res==="D"?35*clamp(xpm,.75,1.2):30)*(1+pmods.fightXp+(res==="L"?pmods.lossXp:0))*(booking.tier==="district"?1.3:booking.tier==="semi"?1.6:booking.tier==="final"?2:1)));
      if(booking.pd&&typeof pdRecord==="function")pdRecord(G,booking,res);/* v1.91.556 Ploy's duel */
      if(booking.tg&&typeof tgRecord==="function")tgRecord(G,booking,res);/* v1.91.230 Golden Tiger arc */
      if(booking.vc&&typeof vecRecord==="function")vecRecord(G,booking,res);/* v1.91.249 Vector arc */
      if(booking.cup&&typeof cupRecord==="function")cupRecord(G,booking,res);/* v1.91.256 District Cup */
      G.cal=G.cal||[];G.cal.push({wk:G.week,season:G.season||1,absWeek:gameWeek(G),a:me.id,b:op.id,bn:op.name,tier:booking.tier,...(booking.tierName?{tierName:booking.tierName}:{}),res,type:r.type,cards:(F.cards||[]).map(c=>[...c]),pay});
      oppRemember(G,me,op,res,r.type);
      ret={pay,res,upset};
    }
  }
  if(booking.region)regionAfterFight(G,booking,ret,F);
  return ret;
}
// v1.82.3: Kru Daeng's notebook — what we saw of an opponent last time; after a meeting they may go away and add a new weapon
const TRICK_KEYS=["punch","kick","knee","elbow","clinch","counter","guard","foot"];
const attrName=k=>(ATTRS.find(x=>x[0]===k)||[k,k])[1];
const topWeapon=a=>["punch","kick","knee","elbow"].sort((x,y)=>a[y]-a[x])[0];
function oppRemember(G,me,op,res,type){if(!op||op.camp==="player"||op.camp==="quest"||op.div==="X")return;G.oppBook=G.oppBook||{};
  const bk=G.oppBook[op.id]=G.oppBook[op.id]||{n:0};bk.n++;bk.last={season:G.season||1,wk:G.week,abs:gameWeek(G),res,type:type||"",top:topWeapon(op.a),cp:counterPreset(op),ovr:+ovr(op.a).toFixed(1),vs:me.id,
    v:[op.a.punch,op.a.kick,(op.a.knee+op.a.elbow)/2,(op.a.guard+op.a.counter)/2,(op.a.stamina+op.a.dur)/2].map(x=>Math.round(x*10)/10)}; /* v1.91.80: what she looked like in the ring (pre-fight compare, level 1) */bk.trick=null;
  const rng=mulberry32(G.seed+gameWeek(G)*13+stableHash(op.id));if(rng()<(res==="W"?.55:.3)){const top=bk.last.top,mine=topWeapon(me.a);
    const pool=TRICK_KEYS.filter(k=>k!==top&&op.a[k]<19.5);const k=res==="W"&&rng()<.5?(mine==="kick"||mine==="punch"?"guard":"counter"):pool[Math.floor(rng()*pool.length)];
    if(k&&op.a[k]<19.5){op.a[k]=Math.min(20,op.a[k]+.9);bk.trick={k,abs:gameWeek(G)};}}}
const oppKnown=(G,id)=>G.oppBook&&G.oppBook[id]&&G.oppBook[id].last?G.oppBook[id]:null;
function simNPCWeek(G){
  const st=stageOf(G.week);if(st!=="local"&&st!=="district")return;
  const rng=mulberry32(G.seed+G.week*104729);
  for(const div of ["A","B"]){
    let pool=Object.values(G.F).filter(f=>f.div===div&&f.camp!=="player"&&!ourKid(f)&&f.camp!=="free"&&f.injury===0&&(f.lastFightAbs==null||gameWeek(G)-f.lastFightAbs>=3)&&!isBooked(G,f.id)&&eligible(G,f));
    pool.sort(()=>rng()-.5);
    let n=0;while(pool.length>=2&&n<2){const a=pool.pop(),b=pool.pop();n++;
      const F=quickFight(a,b,Math.floor(rng()*1e9),3);
      // Year-one Ploy is the unbeaten rival in the story. Keep simulated NPC
      // results aligned with that arc; a player bout still uses its real result.
      if((G.season||1)===1&&G.F.ploy.camp==="rival"&&(a.id==="ploy"||b.id==="ploy")&&F.result.win!==(a.id==="ploy"?"A":"B")){
        F.result.win=a.id==="ploy"?"A":"B";F.result.type="点数胜";}
      applyResult(G,F,{tier:st});
      G.log.push(`[${div}] ${a.name} ${F.result.win==="A"?"胜":F.result.win==="B"?"负":"平"} ${b.name} (${F.result.type})`);
      if(F.result.win==="A"||F.result.win==="B")vnFight(G,F.result.win==="A"?a:b,F.result.win==="A"?b:a,F.result.type);}
  }
}
function standings(G,div){
  return Object.entries(G.rank[div]).filter(([id])=>G.F[id])
    .map(([id,r])=>({id,f:G.F[id],...r})).sort((x,y)=>y.pts-x.pts||y.w-x.w||x.l-y.l||ovr(y.f.a)-ovr(x.f.a));
}
function stageTransition(G){ // called after week's results, before week++
  const rng=mulberry32(G.seed+G.week*31);
  if(G.week===20){
    for(const div of ["A","B"]){const table=standings(G,div),lead=table[0];if(lead)recordHonor(G,"local",lead.id,div,G.week,null,lead.pts!=null?`第一名 ${lead.pts} 分`:null,table[1]?.id);}
    for(const div of ["A","B"]){const Q=(G.qqRes||{})[20];G.qual[div]=Q&&Q.div===div&&Q.top4.length===4?[...Q.top4]:storyTop4(G,div);} /* v1.91.386: Quick Mode's division takes the qualifier's last four */
    for(const div of ["A","B"]){NPC_DISTRICT[div].forEach(([n,l],i)=>{const id=`d${div}${i}`;G.F[id]=baseFighter(id,mkNPC(id,n,div,l,rng,i+3));startLv(G.F[id]);G.qual[div].push(id);});
      G.rank[div]={};G.qual[div].forEach((id,i)=>{G.rank[div][id]={pts:id.startsWith("d")?0:[4,3,2,1][i]||0,w:0,l:0,d:0};});}
    G.flags.qualDone=true;ensureStageNPCs(G,"district");
  }
  if(G.week===40){
    for(const div of ["A","B"]){const table=standings(G,div),lead=table[0];if(lead)recordHonor(G,"district",lead.id,div,G.week,null,lead.pts!=null?`第一名 ${lead.pts} 分`:null,table[1]?.id);}
    // v1.4: top 4 of the district stage go to the provincial semi-finals (1v4, 2v3, week 44); winners meet in the final (week 49)
    G.semis=G.semis||{A:[],B:[]};
    for(const div of ["A","B"]){const Q=(G.qqRes||{})[40];const t=provSeed(G,div,Q&&Q.div===div&&Q.top4.length===4?[...Q.top4]:storyTop4(G,div));G.semis[div]=t;G.finalists[div]=[];
      [[t[0],t[3]],[t[1],t[2]]].forEach(([a,b],i)=>{if(a&&b)bookBracket(G,`semi${div}${i}`,a,b,44,"semi",3);});}
    G.flags.finalDone=true;ensureStageNPCs(G,"province");
  }
}
// v1.23: the story needs its final — our lead heroine and her rival always make the cut (wildcard if needed)
// and are seeded on opposite halves, so they can only meet in the final
const LEADS={A:["kati","ploy"],B:["mali","fah"]};
// v1.53: when a Golden Tiger star joins us, their camp's new prodigy takes over as the division's top rival
const leadRival=(G,div)=>{const p=G.prodigy&&G.prodigy[div];if(p&&G.F[p]&&G.F[p].camp==="rival")return p;return LEADS[div][1];};
/* v1.89.25: the prodigies have their own art (Man) — Petchara stays Golden Tiger; Baiyok leaves and fights unattached in white */
const PROD_SPRITE={A:"petchara",B:"baiyok"};
const byFree=G=>!!(G&&G.flags&&G.flags.byFree!=null);
function fixProdigies(G){const P=G.prodigy||{};
  /* saves from before v1.89.25: count the meetings already fought, so a long rivalry doesn't restart at "first meeting" */
  if(G.flags&&!G.flags.prodN){const PP={fah:"prod_B",mali:"prod_B",ploy:"prod_A",kati:"prod_A"},N={};let last=0;
    for(const c of G.cal||[])if(PP[c.a]&&PP[c.a]===c.b){N[c.a]=(N[c.a]||0)+1;last=Math.max(last,c.absWeek||0);}
    if(Object.keys(N).length){G.flags.prodN=N;G.flags.prodLast=last;}}
  if(P.A&&G.F[P.A]){const f=G.F[P.A];f.sprite="petchara";f.full="佩查拉 · 黄金虎";}
  if(P.B&&G.F[P.B]){const f=G.F[P.B],fr=byFree(G);f.sprite=fr?"baiyok_white":"baiyok";f.full=fr?"白钰":"白钰 · 黄金虎";f.indie=fr;}}
function makeProdigy(G,div,from){G.prodigy=G.prodigy||{};if(G.prodigy[div])return G.F[G.prodigy[div]];const id="prod_"+div,src=G.F[from];
  const names={A:["佩查拉 · 黄金虎","佩查拉"],B:["白钰 · 黄金虎","白钰"]};
  const f=baseFighter(id,{name:names[div][1],full:names[div][0],div,camp:"rival",color:"#3b3f8f",potential:Math.min(20,(src?src.potential:17)+2),a:{}});
  for(const k in src.a)f.a[k]=Math.min(20,src.a[k]+.8);f.lvl=Math.max(1,(src.lvl||5));f.xp=0;f.canon=false;f.prodigy=true;f.met=true;f.sprite=PROD_SPRITE[div];f.skills={...(src.skills||{})};
  G.F[id]=f;syncFighterAges(G);G.prodigy[div]=id;G.rank=G.rank||{A:{},B:{}};G.rank[div][id]={pts:0,w:0,l:0,d:0};if((G.season||1)>=2)rivalCatchUp(G,id);return f;}
function joinCamp(G,id,wage){const f=G.F[id];if(!f)return;G.joinLog=(G.joinLog||[]).filter(x=>x.id!==id).concat([{id,season:G.season||1,wk:G.week}]);f.camp="player";f.wage=wage;f.met=true;G.bookings=G.bookings.filter(b=>!(b.b===id&&G.F[b.a]&&G.F[b.a].camp==="player"));
  if(id==="mali"){G.flags.maliIn=G.week;G.flags.maliInAbs=gameWeek(G);}
  G.offers=(G.offers||[]).filter(o=>o.b!==id&&o.a!==id);for(const m of G.mail||[])if(!m.done&&m.npc===id&&(m.q==="challenge"||m.q==="belt")){m.done=true;m.expired=true;}if(id==="ploy"){f.aura=0;f.surge=0;}G.rank[f.div]=G.rank[f.div]||{};if(!G.rank[f.div][id])G.rank[f.div][id]={pts:0,w:0,l:0,d:0};}
function storyTop4(G,div){let t=standings(G,div).slice(0,4).map(s=>s.id);const me=LEADS[div][0],rv=leadRival(G,div);G.wild=G.wild||{};
  /* v1.66: only year 1 is story-protected; from year 2 everyone qualifies on points */
  if((G.season||1)===1&&!G.casual)for(const id of [rv,me]){ /* v1.91.383: Quick Mode qualifies on points only — no story wildcard */const f=G.F[id];if(!f||t.includes(id))continue;if(id===me&&f.camp!=="player")continue;if(id===rv&&f.camp!=="rival")continue;
    const drop=[...t].reverse().find(x=>![me,rv].includes(x));if(!drop)continue;t[t.indexOf(drop)]=id;G.wild[id]=G.week;G.wildDrop=G.wildDrop||{};G.wildDrop[id]=drop;G.wildRank=G.wildRank||{};G.wildRank[id]=standings(G,div).findIndex(x=>x.id===id)+1;
    if(!G.rank[div][id])G.rank[div][id]={pts:0,w:0,l:0,d:0};}
  /* v1.91.385 Quick Mode: a merit wildcard instead of the story one — her pick makes the cut with a winning table record (at least 3 wins, more wins than losses) (bot runs: 6 bouts by week 20 made the cut a coin toss) */
  if(G.casual&&typeof casPick==="function"){const q=casPick(G),r=(G.rank[div]||{})[q];if(r&&!t.includes(q)&&r.w>=3&&r.w>r.l&&t.length){const drop=t[t.length-1];t[t.length-1]=q;G.wild=G.wild||{};G.wild[q]=G.week;G.wildDrop=G.wildDrop||{};G.wildDrop[q]=drop;G.wildRank=G.wildRank||{};G.wildRank[q]=standings(G,div).findIndex(x=>x.id===q)+1;}}
  // seeds: pairs are [0,3] and [1,2]; keep me and rival apart
  const im=t.indexOf(me),ir=t.indexOf(rv),half=i=>i===0||i===3?0:1;
  if(im>=0&&ir>=0&&half(im)===half(ir)){const j=half(ir)===0?1:0;[t[ir],t[j]]=[t[j],t[ir]];}
  return t;}
/* v1.91.494 (Man: "I met Ploy in the semi, then my own Rin in the final — not what I meant"): the province final should be our camp
   against the division's lead rival. Our fighters share one half (they settle it between themselves in the semi), the rival takes the
   other half, so the two can only meet in the final. Applies to every path into the semis (points, wildcard, quick qualifying). */
function provSeed(G,div,t){if(!t||t.length!==4||G.casual)return t;const rv=leadRival(G,div),ours=t.filter(id=>G.F[id]&&G.F[id].camp==="player");
  if(!t.includes(rv)||!ours.length||ours.length>=4)return t;const rest=t.filter(id=>id!==rv&&!ours.includes(id)),o=[null,null,null,null];
  o[0]=ours[0];o[3]=ours[1]||rest.shift();o[1]=rv;o[2]=ours[2]||rest.shift();return o.every(Boolean)?o:t;}
function bookBracket(G,id,a,b,week,tier,rounds){
  // Championship fixtures take priority over promoter bookings made earlier.
  const conflicts=G.bookings.filter(x=>x.week===week&&[a,b].some(f=>f===x.a||f===x.b));
  if(conflicts.some(x=>x.tier==="semi"||x.tier==="final"))return false;
  if(conflicts.length){G.bookings=G.bookings.filter(x=>!conflicts.includes(x));G.cancelledBookings=(G.cancelledBookings||[]).concat(conflicts.map(x=>({...x,reason:"冠军赛的日期和这场撞上了"})));
    if(typeof addMail==="function")addMail(G,{kind:"letter",from:"府泰拳协会",title:"因冠军赛调整赛程",body:"因选手同一周要打冠军赛，之前接的比赛已取消，不会扣出场费"});}
  for(const x of G.offers||[])if(x.week===week&&[a,b].some(f=>f===x.a||f===x.b)){x.status="conflict";x.reason="选手本周有冠军赛";}
  if(![a,b].some(x=>G.F[x].camp==="player"))G.bookings.push({id,a,b,week,tier,rounds,npc:true});
  else{const p=G.F[a].camp==="player"?a:b,o=p===a?b:a;G.bookings.push({id,a:p,b:o,week,tier,rounds});}return true;}
function finishBracket(G,booking,F){
  if(booking.tier==="final")return finishFinal(G,booking,F);
  if(booking.tier!=="semi")return;
  const div=G.F[booking.a].div;let w=F.result.win==="A"?booking.a:F.result.win==="B"?booking.b:(ovr(G.F[booking.a].a)>=ovr(G.F[booking.b].a)?booking.a:booking.b);
  if(booking.npc&&(G.season||1)===1){const rv=leadRival(G,div);if((booking.a===rv||booking.b===rv)&&G.F[rv].camp==="rival"&&w!==rv){w=rv;F.result.win=rv===booking.a?"A":"B";F.result.type="点数胜";}}
  if(!G.finalists[div].includes(w))G.finalists[div].push(w);
  if(G.finalists[div].length===2){const [a,b]=G.finalists[div];bookBracket(G,`final${div}`,a,b,49,"final",5);}}
function finishFinal(G,booking,F){const div=G.F[booking.a].div;const w=F.result.win==="A"?booking.a:F.result.win==="B"?booking.b:(ovr(G.F[booking.a].a)>=ovr(G.F[booking.b].a)?booking.a:booking.b);G.champ[div]=w;const lo=w===booking.a?booking.b:booking.a;recordHonor(G,"province",w,div,G.week,null,G.F[lo]?G.F[lo].name:null,lo);}

// week phase 1: training & upkeep (before fights)
function weekTrain(G){
  const rng=mulberry32(G.seed+G.week*977);G.log=[];{const L=G.region&&G.region.tlog;if(L){if(L.w===gameWeek(G))G.log.push(...L.l);G.region.tlog=null;}}/* v1.91.612: what happened on this week's road trip */
  /* v1.89.27: rivals re-check our camp mid-year and late-year too (the off-season check is in lateSeasonOpposition) */
  if((G.week===24||G.week===40)&&(G.season||1)>=2){G.flags=G.flags||{};const k=(G.season||1)+"_"+G.week;if(G.flags.rcWk!==k){G.flags.rcWk=k;const mv=rivalCatchUp(G);
    if(mv.length)G.lvNews=(G.lvNews||[]).concat([`${mv.slice(0,3).join(" · ")} 加紧苦练，想追上诗里猜拳馆`]).slice(-3);}}
  if(typeof sparWeekPre==="function")sparWeekPre(G); /* v1.91.453 sparring pairs */
  for(const f of roster(G)){if(f.id==="rin"&&G.rinSpyAbs===gameWeek(G)){/* v1.91.80: Rin was out spying this week */f.gains={};f.xpGain=0;f.fatigue=clamp(f.fatigue-5,0,100);if(f.injury>0)f.injury--;continue;}
    if(typeof isAway==="function"&&isAway(G,f.id)){/* v1.89.11: she left camp for a while — no training, just rest */f.gains={};f.xpGain=0;f.fatigue=clamp(f.fatigue-10,0,100);if(f.injury>0)f.injury--;continue;}trainWeek(G,f,rng);}
  if(typeof sparWeekPost==="function")sparWeekPost(G);
  if(typeof alGigWeek==="function")alGigWeek(G,rng); /* v1.91.461 Alicia's concert weeks (rgd_deep.js) */
  // v1.15: Ploy's raw talent makes her near-untouchable early; the edge fades by the district round
  if(G.F.ploy)G.F.ploy.aura=ployAura(G.week,G);
  for(const f of Object.values(G.F))spFloor(f); /* v1.91.73 */
  oppHistTick(G); /* v1.91.80 */
  for(const f of Object.values(G.F)){if(f.camp==="player")continue;
    if(f.injury>0){f.injury--;}f.fatigue=clamp(f.fatigue-8,0,100);
    if(f.id==="ploy"&&typeof pdHold==="function"&&pdHold(G)){f.surge=0;f.morale+=(60-f.morale)*.1;continue;} /* v1.91.556 (Man): from year 2 she waits for the camp that has not beaten her */
    // v1.23: the two stars coast until someone beats them — a loss lights a fire (surge) that carries them to the final
    const sg=f.surge>0?(f.surge--,f.id==="ploy"?.16:.13):0;
    npcGrow(f,rng,(f.canon&&f.camp==="rival"?dif(G).rival:1)*(f.id==="ploy"?(G.week>40?.07:G.week>30?.022:.012)+sg:f.id==="fah"?(G.week>40?.07:G.week>30?.03:G.week>10&&G.week<=24?.042:.026)+sg:f.camp==="rival"?.035:NPC_RATE(G.week)));f.morale+=(60-f.morale)*.1;
    // v1.15: rivals and NPCs level up too, so the opposition visibly gets stronger over the season
    if(f.camp==="rival"||f.camp==="npc"){f.xp=(f.xp||0)+(f.camp==="rival"?30:18)+Math.floor(rng()*10);
      while(f.lvl<MAX_LV&&f.xp>=xpNeed(f.lvl)){f.xp-=xpNeed(f.lvl);f.lvl++;f.sp=(f.sp||0)+SP_PER_LV(f);lvBeyond(f);if(f.camp==="rival"){const ks=Object.keys(f.a).sort((x,y)=>f.a[y]-f.a[x]).slice(0,2);ks.forEach(k=>f.a[k]=Math.min(20,f.a[k]+.2));}
        if(f.camp==="rival")G.lvNews=(G.lvNews||[]).concat([`${f.name} ${f.lab?"维克特拳馆":f.indie?"自由选手":"黄金虎拳馆"} 升级到 Lv.${f.lvl}`]).slice(-3);}}}
  npcKeepUp(G); /* v1.91.450 */
  if(typeof popWeek==="function")popWeek(G,rng); /* v1.91.457 camp happening cards */
}
// week phase 3: npc sim, economy, transitions, advance
function rankSnapshot(G){const o={};for(const d of ["A","B"]){o[d]={};standings(G,d).forEach((r,i)=>o[d][r.id]=i+1);}return o;}
// v1.82.4 (CM5): camp certificates — awarded once when the camp reaches a milestone, shown in the trophy room
const CAMP_AWARDS={
 clean:{name:"县级整洁拳馆",from:"县政府",hint:"保持拳馆整洁（打扫、布置）",ok:G=>(G.camp&&G.camp.beauty||0)>=4},
 local:{name:"区级优秀泰拳馆",from:"区自治会",hint:"名望25，选手2人以上",ok:G=>G.rep>=25&&roster(G).length>=2},
 debt:{name:"诗里猜拳馆还清债务",from:"丹师傅和拳馆的大家",hint:"还清猜爷爷的债",ok:G=>!!(G.flags&&G.flags.debtCleared)||G.debt<=0},
 pretty:{name:"今年的美丽拳馆",from:"清迈泰拳爱好会",hint:"拳馆装饰3处以上",ok:G=>typeof CAMP_DECOR!=="undefined"&&Object.keys(CAMP_DECOR).filter(k=>decorChoice(G,k)!==decorDefault(k)&&decorChoice(G,k)!=="none").length>=3},
 school:{name:"人气泰拳班",from:"区家长会",hint:"学员30人",ok:G=>students(G)>=30},
 family:{name:"诗里猜大家庭",from:"诗里猜拳馆的大家",hint:"拳馆选手到齐5人",ok:G=>roster(G).length>=5},
 province:{name:"府冠军拳馆",from:"清迈府泰拳协会",hint:"夺得府冠军",ok:G=>(G.honors||[]).some(h=>h.kind==="province")},
 legend:{name:"传说的泰拳馆",from:"清迈府泰拳协会",hint:"集满10项荣誉",ok:G=>(G.honors||[]).length>=10},
 five:{name:"诗里猜的五年",from:"区里的村民们",hint:"经营拳馆5年",ok:G=>(G.season||1)>=6}};
function checkCampAwards(G){G.campAwards=Array.isArray(G.campAwards)?G.campAwards:[];const got=[];
  for(const [id,A] of Object.entries(CAMP_AWARDS)){if(G.campAwards.some(x=>x.id===id))continue;let ok=false;try{ok=A.ok(G);}catch(e){}
    if(ok){G.campAwards.push({id,season:G.season||1,week:G.week});got.push(id);}}
  if(got.length){G.newCerts=(G.newCerts||[]).concat(got);}return got;}
/* v1.91.221 (Man): district camp table + village news ("ข่าวตำบล").
   A camp = every ranked fighter of one gym; its score is their league points added up. NPC gyms come from the ring surname. */
const GYM_TIGER="黄金虎";
const gymOf=f=>{if(!f)return "";if(f.camp==="player")return typeof G!=="undefined"&&G&&G.casual&&G.casual.camp?String(G.casual.camp).replace(/^ค่าย\s*/,""):"诗里猜";if(f.gymName)return String(f.gymName).replace(/^ค่าย\s*/,"").trim();if(f.camp==="rival")return GYM_TIGER;const n=String(f.name||""),i=n.indexOf(" ");return i>0?n.slice(i+1):n;};
function campTable(G){const M={};
  for(const d of ["A","B"])for(const [id,r] of Object.entries((G.rank&&G.rank[d])||{})){const f=G.F[id];if(!f||f.camp==="free"||f.camp==="quest")continue;
    const g=gymOf(f);if(!g)continue;const c=M[g]=M[g]||{gym:g,me:false,rival:false,n:0,pts:0,w:0,l:0,d:0,star:null};
    if(f.camp==="player")c.me=true;if(f.camp==="rival")c.rival=true;c.n++;c.pts+=r.pts||0;c.w+=r.w||0;c.l+=r.l||0;c.d+=r.d||0;if(!c.star||(f.elo||0)>(c.star.elo||0))c.star=f;}
  return Object.values(M).sort((a,b)=>b.pts-a.pts||b.w-a.w||a.l-b.l||((b.star&&b.star.elo)||0)-((a.star&&a.star.elo)||0)||(a.gym<b.gym?-1:1));}
const vnPush=(G,t,k)=>{G.vnews=G.vnews||[];if(k&&G.vnews.some(x=>x.k===k))return;G.vnews.unshift({abs:gameWeek(G),t,k:k||null});if(G.vnews.length>10)G.vnews.length=10;};
const vnThisWeek=G=>(G.vnews||[]).filter(x=>x.abs>=gameWeek(G)-1);
function vnFight(G,w,l,type){if(!w||!l||vnThisWeek(G).some(x=>x.fx))return;const up=(l.elo||1000)-(w.elo||1000)>=60,ko=/KO|TKO/.test(type||"");
  if(!up&&!(ko&&(w.camp==="rival"||l.camp==="rival")))return;
  if(!up&&(G.vnews||[]).some(x=>x.ko===w.id&&gameWeek(G)-x.abs<12))return; /* the same rival's knockouts make the news once every 12 weeks */
  vnPush(G,up?`爆冷！ ${w.name} 击败 ${l.name}，明明积分差距很大。拳馆 ${gymOf(w)} 整晚都在庆祝`:`${w.name} KO胜 ${l.name}，全场观众都站了起来`);G.vnews[0].fx=1;if(!up)G.vnews[0].ko=w.id;}
function vnMine(G,w,l,type){const ko=/KO|TKO/.test(type||""),up=(l.elo||1000)-(w.elo||1000)>=60;if(!ko&&!up)return;
  if((G.vnews||[]).some(x=>x.mine===w.id&&gameWeek(G)-x.abs<6)||vnThisWeek(G).some(x=>x.mine))return;
  vnPush(G,up?`${w.name} 来自诗里猜拳馆，击败热门 ${l.name}！市场里押对方的人整排都没声音了`:`${w.name} 来自诗里猜拳馆，KO胜 ${l.name}，市场口的海南鸡饭店已经把照片贴在门口了`);G.vnews[0].mine=w.id;}
const VN_FLAVOR=["{gym}拳馆的{star}上了社区电台，说比赛前一餐要吃两包糯米饭",
 "{gym}拳馆拿到有名的海南鸡饭店赞助，短裤后面印了一只大鸡",
 "{gym}拳馆把整个拳台漆成粉红色，教练说是算命先生推荐的",
 "{gym}拳馆的{star}宣布接受全县任何人的挑战，佛日除外",
 "{gym}拳馆绕着水库办慈善跑，给村里的孩子买了新拳套",
 "{gym}拳馆来了3个新练习生，其中1个是占农村长的孙子",
 "{gym}拳馆的教练中了彩票末两位，请全馆吃青木瓜沙拉",
 "{gym}拳馆的{star}开了教缠手带的TikTok，粉丝17人"];
/* v1.91.257: fans from the Discord community (discord/fans.json, written by tools/discord-weekly.js) appear in the village news and on the camp's fan wall */
let FANS=null;try{FANS=JSON.parse(localStorage.getItem("mtm-fans")||"null");}catch(e){}
function fansLoad(){try{if(typeof fetch!=="function")return;fetch("discord/fans.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.wall)){FANS=j;try{localStorage.setItem("mtm-fans",JSON.stringify(j));}catch(e){}}}).catch(()=>{});}catch(e){}}
const VN_FAN=["拳迷{n}从隔壁县骑摩托车来，在台边为诗里猜拳馆加油",
 "{n}画了诗里猜拳馆女孩们的画，贴在拳馆前的公告板上，丹师傅偷笑了一整天",
 "市场口的海南鸡饭店推出新菜单“{n}套餐”，灵感来自每个比赛日都来点餐的拳馆粉丝",
 "{n}连续3周猜中诗里猜拳馆的比赛结果，诗姨跑来求她算彩票号码",
 "占农村长在村里广播，感谢寺庙泰拳大会后帮忙捡垃圾的{n}",
 "{n}在市场组了诗里猜拳馆的应援团，还打起长鼓，连店家的生意都变好了"];
function vnFan(G){const L=FANS&&Array.isArray(FANS.news)?FANS.news:[];if(!L.length)return false;G.fanSeen=G.fanSeen||[];
  const n=L.find(x=>x&&x.n&&!G.fanSeen.includes(x.n+"|"+(FANS.v||0)));if(!n)return false;G.fanSeen.push(n.n+"|"+(FANS.v||0));if(G.fanSeen.length>60)G.fanSeen.shift();
  const k=(G.fanSeen.length+(G.seed||1))%VN_FAN.length;vnPush(G,VN_FAN[k].replace("{n}",n.n));G.vnews[0].fan=1;return true;}
function vnFlavor(G,T){const L=T.filter(c=>!c.me&&c.n>0&&c.gym);if(!L.length)return;const r=mulberry32((G.seed||1)*13+gameWeek(G)*977)();const c=L[Math.floor(r*Math.min(L.length,8))];
  const used=(G.vnews||[]).filter(x=>x.fl!=null).map(x=>x.fl),free=VN_FLAVOR.map((t,i)=>i).filter(i=>!used.includes(i)),k=(free.length?free:VN_FLAVOR.map((t,i)=>i))[Math.floor(r*9973)%(free.length||VN_FLAVOR.length)];
  const nm=c.star?String(c.star.name).split(" ")[0]:c.gym;vnPush(G,VN_FLAVOR[k].replace("{gym}",c.gym).replace("{star}",nm));G.vnews[0].fl=k;}
function campTick(G){const T=campTable(G),S=G.season||1,now=gameWeek(G),pos={};T.forEach((c,i)=>{pos[c.gym]=i+1;});
  const R=G.campRk;if(!R||R.season!==S){G.campRk={season:S,abs:now,prev:{},pos};return;}
  if(now-R.abs<4||T.length<3)return;const old=R.pos,me=T.find(c=>c.me),my=me?pos[me.gym]:null,mo=me?old[me.gym]:null;
  if(T[0]&&T[0].pts>0&&old[T[0].gym]!==1)vnPush(G,T[0].me?"诗里猜拳馆登上全县第1！诗姨在市场里到处免费发菜":T[0].gym===GYM_TIGER?"黄金虎拳馆登上全县拳馆排名榜首，虎老板请全馆吃烤肉火锅":`${T[0].gym} 登上全县拳馆排名榜首`);
  else if(me&&my<=3&&mo>3)vnPush(G,`诗里猜拳馆挤进全县前3，区里的人又开始议论了`);
  const rv=T.find(c=>c.gym===GYM_TIGER);if(me&&rv&&my<pos[rv.gym]&&mo>old[rv.gym])vnPush(G,"诗里猜拳馆在全县排名超过了黄金虎拳馆！虎老板的手下偷偷跑到拳馆门口看训练");
  let big=null;for(const c of T)if(!c.me&&old[c.gym]&&old[c.gym]-pos[c.gym]>=3&&(!big||old[c.gym]-pos[c.gym]>old[big.gym]-pos[big.gym]))big=c;
  if(big)vnPush(G,`${big.gym} 上升 ${old[big.gym]-pos[big.gym]} 名，仅在一个月之内`+(big.star?` ${big.star.name} 状态正在上来`:""));
  if(!vnThisWeek(G).length&&!vnFan(G))vnFlavor(G,T);
  G.campRk={season:S,abs:now,prev:old,pos};}
/* the village headman reads out what the seasons bring — every year */
function vnSeason(G){const w=G.week+1,S=G.season||1;
  if(w===(typeof rainWk==="function"?rainWk(G):18)-1)vnPush(G,"📢 占农村长广播：气象局提醒下周有大雨，屏河边的住户请把东西搬到高处","rain"+S);
  if(w===38)vnPush(G,"📢 占农村长广播：PM2.5开始超标，请不要烧落叶，在户外运动的人请戴口罩","dust"+S);
  if(w===44)vnPush(G,"📢 占农村长广播：热季到了，请多喝水。屋顶上要是煎得熟鸡蛋，也请不要惊讶","heat"+S);
  if(w===41&&ytKey(G)==="elnino")vnPush(G,"📢 占农村长广播：今年是厄尔尼诺。自治会每天傍晚派水车洒水，孩子们请不要追着车跑","nino"+S);}
/* v1.91.266 (Man): living rival camps — every 6–8 weeks one district gym makes a move of its own: a price-cut course, poaching a graded coach,
   a small camp asking for help, a feud with another gym, a billboard. No camp ever closes; they compete and talk about each other instead. */
const CL_PERS=["old","flash","family","biz"];
const clHash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};
const clPers=g=>g===GYM_TIGER?"biz":CL_PERS[clHash(g)%4];
const clCut=G=>{const C=G.cl&&G.cl.cut;return C&&gameWeek(G)<C.until?C:null;};
const campCutDem=G=>{const C=clCut(G);return C&&(!C.resp||C.resp==="none")?.8:1;};
const campFeeMul=G=>{const C=clCut(G);return C&&C.resp==="match"?.85:1;};
const clFriends=G=>Object.keys((G.cl&&G.cl.ally)||{}).filter(g=>G.cl.ally[g]==="friend");
const clFriendDem=G=>Math.min(4,clFriends(G).length*2);
const CL_FEUD={old:"{a}拳馆的馆主在社区电台说{b}拳馆只教花拳绣腿，{b}拳馆简短回应：“拳台上见”",
 flash:"{a}拳馆在直播里挑战{b}拳馆，要对方下个月庙会派选手出来，播放量突破300",
 family:"{a}拳馆和{b}拳馆的厨师在市场中央争谁的酸咖喱好吃，最后吵到谁的泰拳更强",
 biz:"{a}拳馆想挖走{b}拳馆的2个练习生，被{b}拳馆的教练赶了出来"};
const CL_BOARD={old:"{a}拳馆重新漆了门口的木招牌，写着“师傅的泰拳，不是镜头的泰拳”，路过的人都知道在讽刺谁",
 flash:"{a}拳馆在市场口挂起大横幅，{s}举着拳套笑得灿烂，整个傍晚都有人来拍照",
 family:"{a}拳馆在学校门口发传单“带弟妹来免费”，家长们排队问价钱",
 biz:"{a}拳馆雇了宣传车绕区一圈，从早上就大声放乡村歌"};
const clT=(t,a,b,s)=>t.split("{a}").join(a).split("{b}").join(b||"").split("{s}").join(s||"招牌选手");
const clPromo=G=>Math.max(8000,Math.round(classIncome(G)*.8/1000)*1000);
const clRefund=(G,k)=>{let n=0;for(let l=2;l<=staffLv(G,k);l++)n+=STAFF_COURSE[l].c;return Math.round(n*.5/1000)*1000;};
function campLifeWeek(G){const now=gameWeek(G),S=G.season||1;if(!G.cl)G.cl={next:now+(S===1?Math.max(6,16-G.week):6),ally:{}};const L=G.cl;L.ally=L.ally||{};
  /* v1.91.269 (Man, spec §5): a camp whose fighters we keep beating loses face — it goes quiet for a while, then comes back with news */
  L.heat=L.heat||{};L.quiet=L.quiet||{};{const own=gymOf({camp:"player"}),live=new Set(Object.values(G.F).map(gymOf));for(const g of Object.keys({...L.heat,...L.quiet}))if(g===own||!live.has(g)){delete L.heat[g];delete L.quiet[g];}} /* v1.91.620: never our own camp, never a camp nobody fights for any more */
  for(const g of Object.keys(L.heat)){L.heat[g]=Math.max(0,L.heat[g]-.12);
    if(L.heat[g]>=2&&!L.quiet[g]){L.quiet[g]=1;vnPush(G,`拳馆 ${g} 连输给诗里猜拳馆后沉寂了下来，馆主闭门苦练，谢绝访客`);}
    else if(L.heat[g]<.5&&L.quiet[g]){delete L.quiet[g];vnPush(G,`拳馆 ${g} 回来了，宣布“我们闭门练够了，这次没那么容易输”`);}
    if(!L.heat[g])delete L.heat[g];}
  for(const m of G.mail||[])if(m.kind==="camp"&&!m.done&&m.expAbs!=null&&now>m.expAbs)clAnswer(G,m,"def");
  if(L.cut&&!L.cut.end&&now>=L.cut.until){L.cut.end=1;vnPush(G,`打折课程，拳馆 ${L.cut.gym} 结束了 ${L.cut.resp==="none"?"一部分孩子回到诗里猜拳馆来上课了":"那边的教练抱怨，降价了学员也没增加多少"}`);}
  if(G.ended||now<L.next)return;
  if(G.week>=49||(typeof rgTripSoon==="function"&&rgTripSoon(G,G.week+1))||(G.mail||[]).filter(m=>m.wk===G.week&&m.season===S).length>=3){L.next=now+1;return;}
  const T=campTable(G).filter(c=>c.n>0),npc=T.filter(c=>!c.me&&!(L.quiet&&L.quiet[c.gym]));if(npc.length<3){L.next=now+4;return;}
  const r=mulberry32((G.seed||1)*29+now*131),pk=A=>A[Math.floor(r()*A.length)%A.length];
  L.next=now+6+Math.floor(r()*3);
  const meI=T.findIndex(c=>c.me),near=npc.filter(c=>meI<0||Math.abs(T.indexOf(c)-meI)<=3),star=c=>c.star?String(c.star.name).split(" ")[0]:"";
  const poach=(G.staff||[]).filter(k=>STAFF[k]&&staffLv(G,k)>=3&&!staffAway(G,k)&&!(G.staffRaise&&G.staffRaise[k]));
  const small=npc.filter(c=>T.indexOf(c)>=Math.floor(T.length/2)&&c.gym!==GYM_TIGER&&!L.ally[c.gym]);
  const M=[],y1=S<2; /* Man: year 1 stays untouched — only news, no letters that cost money or students */
  if(!y1&&!clCut(G)&&students(G)>=6&&(!L.cutAbs||now-L.cutAbs>=20))M.push("cut","cut","cut");
  if(!y1&&poach.length&&(!L.poAbs||now-L.poAbs>=26))M.push("poach","poach");
  if(!y1&&small.length&&(!L.helpAbs||now-L.helpAbs>=16))M.push("help","help");
  M.push("feud","feud","board");
  const mv=pk(M);
  if(mv==="cut"){const P=near.filter(c=>["biz","flash"].includes(clPers(c.gym))),a=pk(P.length?P:near.length?near:npc);
    const sm=npc.filter(c=>T.indexOf(c)>=Math.floor(T.length/2)&&c.gym!==GYM_TIGER&&c!==a&&L.ally[c.gym]!=="friend");
    if(r()<.6&&sm.length>=2&&r()<.35){const b2=sm.filter(c=>c.gym!==a.gym),x=b2[0],y=b2[1]||a,nm=`${x.gym} 和拳馆 ${y.gym}`;L.cut={gym:nm,until:now+8,resp:null,duo:1};L.cutAbs=now;
      addMail(G,{kind:"camp",ev:"cut",gym:nm,cost:clPromo(G),from:"早市摊贩",title:`两间小拳馆联手降价`,exp:G.week+2,
        body:`我从市场听来的消息，拳馆 ${x.gym} 和拳馆 ${y.gym} 联手开八周的打折课，在哪间学都一个价，市场里到处都是告示。他们说小拳馆得联合起来，才拼得过诗里猜拳馆`});
      vnPush(G,`拳馆 ${x.gym} 和拳馆 ${y.gym} 联手打折，想跟诗里猜拳馆竞争`);return;}
    if(r()<.6){L.cut={gym:a.gym,until:now+8,resp:null};L.cutAbs=now;
      addMail(G,{kind:"camp",ev:"cut",gym:a.gym,cost:clPromo(G),from:"早市摊贩",title:`拳馆 ${a.gym} 开打折课抢学员`,exp:G.week+2,
        body:`我从市场听来的消息，拳馆 ${a.gym} 贴出八周学费半价的告示，大招牌就立在我们拳馆巷口。有些孩子已经开始问我们这儿打不打折了`});
      vnPush(G,`拳馆 ${a.gym} 开了八周半价课程，招牌刚好立在诗里猜拳馆的巷口`);}
    else{const i=T.indexOf(a),b=T[i>0&&!T[i-1].me?i-1:i+1<T.length&&!T[i+1].me?i+1:-1]||pk(npc.filter(c=>c!==a));
      vnPush(G,`拳馆 ${a.gym} 开打折课，抢拳馆的学员：${b.gym} 拳馆教练 ${b.gym} 说：“便宜没好货”`);}
    return;}
  if(mv==="poach"){const k=pk(poach),a=G.flags&&G.flags.tgEnd?"维克特":T.some(c=>c.gym===GYM_TIGER)&&r()<.6?GYM_TIGER:(npc[0]||{}).gym; /* spec: Golden Tiger courts coaches only while Naka still funds it; afterwards it is Vector */L.poAbs=now;
    addMail(G,{kind:"camp",ev:"poach",gym:a,sk:k,amt:clRefund(G,k),from:STAFF[k].name,title:`拳馆 ${a} 来挖角${STAFF[k].name}`,exp:G.week+3,
      body:`我就直说了，拳馆 ${a} 派人来找我，开的薪水比这里高。我还是想留下，可家里也有负担。经理留得住我，我就留下；要是放我走，对方会把进修花的钱的一半，当作转会费付给我们拳馆`});
    vnPush(G,`市场传闻：拳馆 ${a} 正在挖角诗里猜拳馆的优秀教练`);return;}
  if(mv==="help"){const a=pk(small);L.helpAbs=now;
    addMail(G,{kind:"camp",ev:"help",gym:a.gym,from:`拳馆教练 ${a.gym}`,title:`拳馆 ${a.gym} 想借训练拳台`,exp:G.week+2,
      body:`你好，我们拳馆很小，拳台坏了两个月，还没钱修 ${a.star?star(a)+" 下个月有重要比赛 ":""}。能不能让孩子来诗里猜拳馆借拳台和对练搭档一个星期？这份恩情我不会忘的`});
    return;}
  if(mv==="board"){const P=npc.filter(c=>["flash","biz","family"].includes(clPers(c.gym))),a=pk(P.length?P:npc);vnPush(G,clT(CL_BOARD[clPers(a.gym)],a.gym,"",star(a)));return;}
  if(clStoryNews(G,r))return;
  const fr=clFriends(G),foes=Object.keys(L.ally).filter(g=>L.ally[g]==="foe"&&npc.some(c=>c.gym===g)),last=npc[npc.length-1],x=r();
  if(fr.length&&x<.25){vnPush(G,`拳馆 ${pk(fr)} 把收不下的孩子介绍到诗里猜拳馆，说“那边心地好，帮过我们”`);return;}
  if(foes.length&&x<.45){vnPush(G,`拳馆 ${pk(foes)} 派选手去给黄金虎拳馆当对练，虎老板的手下开车到门口来接`);return;}
  if(last&&x<.6){vnPush(G,`拳馆 ${last.gym} 排名垫底，但教练说绝对不会关门，今年又收了两个新孩子`);return;}
  const a=pk(npc),i=T.indexOf(a),b=(T[i-1]&&!T[i-1].me?T[i-1]:T[i+1]&&!T[i+1].me?T[i+1]:null)||pk(npc.filter(c=>c!==a));
  if(b)vnPush(G,clT(CL_FEUD[clPers(a.gym)],a.gym,b.gym));}
/* the manager's answer to a camp letter; "def" = the letter expired unanswered */
function clAnswer(G,m,k){if(m.done)return true;
  if(m.ev==="br"){if(typeof brAnswer==="function")return brAnswer(G,m,k);m.done=true;m.res="";return true;} /* v1.92: branch camps (branch.js, lazy) */
  if(m.ev==="frn"){if(k==="yes"){G.frn={lv:0,stars:null,guests:[]};m.res="已接受 · 宿舍可在 拳馆 ▸ 强化 建造";vnPush(G,"府泰拳协会来找诗里猜拳馆，商量开设外国人泰拳课程");}
    else{G.frnAskAbs=gameWeek(G)+10;m.res="先不接受 · 协会之后会再来问";}m.done=true;return true;}
  if(m.ev==="host"){if(!hostGo(G,m,k))return false;m.done=true;return true;}
  if(m.ev==="goal"){m.res=SGOAL[k]&&sgPick(G,k)?`今年的目标：${SGOAL[k].n} · 可在 拳馆 ▸ 荣誉 查看`:sgOf(G)?`今年的目标：${SGOAL[sgOf(G).k].n}`:"今年没有目标";m.done=true;return true;}
  if(m.ev==="vcut"){if(k==="ads"){if(G.cash<m.cost)return false;G.cash-=m.cost;(G.cl=G.cl||{ally:{}}).vads=1;m.res=`已刊登广告（${fmt(m.cost)}） · 预约没有减少`;}else m.res="先不管 · 接下来6周预约会减少";m.done=true;return true;}if(m.ev==="inj"){if(!injCareGo(G,m,k==="def"?"rest":k))return false;m.done=true;return true;}const L=G.cl=G.cl||{ally:{}};L.ally=L.ally||{};
  if(m.ev==="cut"){if(k==="def")k="none";if(k==="promo"){if(G.cash<m.cost)return false;G.cash-=m.cost;G.rep+=.5;}
    if(L.cut&&L.cut.gym===m.gym)L.cut.resp=k;m.res=k==="match"?"降价15%应战，直到对方课程结束":k==="promo"?`已做促销（${fmt(m.cost)}），孩子没有跑掉`:"不理会，一部分孩子去试对方的课了";
    if(k==="promo")vnPush(G,`诗里猜拳馆用免费体验课和拳馆T恤应战，巷子里的孩子又排起队来`);}
  else if(m.ev==="poach"){const s=STAFF[m.sk];if(k==="def"||k==="keep"){G.staffRaise=G.staffRaise||{};G.staffRaise[m.sk]=1.3;m.res=`${s.name}留下来了，工资涨30%`;vnPush(G,`${s.name}拒绝了邀请，拳馆 ${m.gym}。他说：“诗里猜拳馆就是我的家”`);}
    else{if((G.staff||[]).includes(m.sk))fireStaff(G,m.sk);G.cash+=m.amt;m.res=`${s.name}转去拳馆 ${m.gym}，获得转会费 ${fmt(m.amt)}`;vnPush(G,`${s.name}转去了拳馆 ${m.gym}，诗里猜拳馆的老徒弟们一直送到车边`);}}
  else if(m.ev==="help"){if(k==="help"){for(const f of roster(G))f.fatigue=clamp(f.fatigue+4,0,100);G.rep+=1;L.ally[m.gym]="friend";m.res=`已去帮忙，拳馆 ${m.gym} 成了友好拳馆`;vnPush(G,`拳馆 ${m.gym} 感谢诗里猜拳馆借拳台和对练，“这份恩情不会忘”`);}
    else if(k==="no"){L.ally[m.gym]="foe";m.res=`拒绝了，拳馆 ${m.gym} 转而和黄金虎联手`;vnPush(G,`拳馆 ${m.gym} 向诗里猜拳馆求助不成，转而和黄金虎拳馆联手`);}
    else{L.ally[m.gym]="cold";m.res="没有回复，对方去找别人帮忙了";}}
  m.done=true;return true;}
/* v1.91.266 (Man, spec §7): an injury of 2+ weeks asks how to look after her — rest at the camp, a private physio clinic, or a Thai massage. No surgery for the main fighters. */
const injPhysioCost=n=>Math.min(40000,Math.max(8000,8000*(n-1)));
const injMassageCost=G=>staffActive(G).includes("jan")?0:3000;
const injPct=(f,k)=>k==="physio"?(typeof careOn==="function"&&careOn(f,"physio")?.25:.4):k==="massage"?.2:0;
function injCareWeek(G){for(const f of roster(G)){if(!f.injury){f.injAsk=0;continue;}
    if(f.injury<2||f.injAsk)continue;f.injAsk=1;
    addMail(G,{kind:"camp",ev:"inj",fid:f.id,inj:f.injury,cost:injPhysioCost(f.injury),from:"会场医生",title:`${f.name}受伤 ${f.injury} 周，要怎么照顾？`,exp:G.week+1,
      body:`${f.name}伤得不轻，大约需要休息 ${f.injury} 周。送去私人理疗诊所会好得快很多，泰式按摩师傅也能帮上一些，或者照常在拳馆休息也行。不用手术，没什么好担心的`});}}
function injCareGo(G,m,k){const f=G.F[m.fid];if(!f||!f.injury){m.res="已经好了";return true;}
  const cost=k==="physio"?m.cost:k==="massage"?injMassageCost(G):0;if(cost>0&&G.cash<cost)return false;G.cash-=cost;
  const red=f.injury*injPct(f,k),n=Math.min(f.injury-1,k==="physio"?Math.max(1,Math.round(red)):Math.floor(red)+(Math.random()<red%1?1:0));if(n>0)f.injury-=n;
  if(k==="physio")f.morale=clamp(f.morale+3,0,100);if(k==="massage")f.fatigue=clamp(f.fatigue-10,0,100);
  m.res=k==="physio"?`带${f.name}去理疗诊所（${fmt(cost)}） · 还要休息 ${f.injury} 周`:k==="massage"?`泰式按摩，对象：${f.name}${cost?` (${fmt(cost)})`:""} · 还要休息 ${f.injury} 周`:`${f.name}在拳馆休息 · ${f.injury} 周`;
  G.log.push(m.res);return true;}
/* v1.91.266 (Man, spec §4): a season goal, chosen at the start of each year from year 2 — the rewards are never money; missing it costs nothing */
const SGOAL={star:{n:"培养希望之星",d:"今年有任意1名选手升5级",r:"该选手技能点 +3 · 明年全年全馆训练 +5%"},
 belt:{n:"腰带猎人",d:"今年拿下2条腰带",r:"名望 +3 · 摆在拳馆的奖杯 · 每位夺带选手技能点 +1"},
 brand:{n:"打造品牌",d:"今年名望 +15，或拳馆商店销售额达 ฿150,000",r:"新图案拳馆T恤 · 明年全年想来学的人 +3"}};
const sgOf=G=>{const g=G.sgoal;return g&&g.season===(G.season||1)?g:null;};
const sgCanPick=G=>(G.season||1)>=2&&!sgOf(G)&&G.week<=12&&!G.ended;
/* v1.91.529 (Man): the goal is asked by letter, never on Home; how it is going shows as one thin line under Camp ▸ Honours */
function sgMail(G){if(!G||G.casual||!sgCanPick(G)||G.sgAsk===(G.season||1)||typeof addMail!=="function")return;G.sgAsk=G.season||1;
  addMail(G,{kind:"camp",ev:"goal",from:"丹师傅",title:`第${G.season}年  想让我们拳馆往哪个方向走`,exp:12,
    body:"新的一年了。拳馆的目标，挑一个吧？做到了有奖励，做不到也不吃亏。第12周前回我就行，进度在“拳馆 ▸ 荣誉”里看"});}
function sgPick(G,k){if(!SGOAL[k]||!sgCanPick(G))return false;const lv={},bl={};for(const f of roster(G)){lv[f.id]=f.lvl||1;bl[f.id]=f.belts||0;}
  G.sgoal={season:G.season||1,k,lv,bl,rep:G.rep||0,done:0};G.log.push(`本赛季目标：${SGOAL[k].n}`);return true;}
function sgProgress(G){const g=sgOf(G);if(!g)return null;const R=roster(G);
  if(g.k==="star"){let best=null,n=0;for(const f of R){const d=(f.lvl||1)-(g.lv[f.id]||f.lvl||1);if(d>n){n=d;best=f;}}return {now:n,goal:5,who:best,ok:n>=5};}
  if(g.k==="belt"){const won=R.filter(f=>(f.belts||0)>(g.bl[f.id]||0)),n=R.reduce((s,f)=>s+Math.max(0,(f.belts||0)-(g.bl[f.id]||0)),0);return {now:n,goal:2,won,ok:n>=2};}
  const S=G.season||1,mr=(G.history||[]).filter(h=>(h.season||1)===S).reduce((s,h)=>s+(h.mr||0),0),rp=Math.max(0,(G.rep||0)-g.rep),goal=Math.round(clamp(repCap(G)-g.rep,3,15)); /* v1.91.596: never asks for more than the arc lets fame grow */
  return {now:Math.round(rp*10)/10,goal,mr,ok:rp>=goal-.05||mr>=150000};}
function sgWeek(G){const g=sgOf(G);if(!g||g.done)return;const P=sgProgress(G);if(!P||!P.ok)return;g.done=G.week;const nx=(G.season||1)+1;
  if(g.k==="star"&&P.who){P.who.sp=(P.who.sp||0)+3;g.who=P.who.id;G.sgBuff={season:nx,train:.05};}
  if(g.k==="belt"){G.rep+=3;for(const f of P.won)f.sp=(f.sp||0)+1;(G.trophies=G.trophies||[]).push({k:"sgbelt",season:g.season});}
  if(g.k==="brand"){G.sgBuff={season:nx,dem:3};G.shirtNew=g.season;}
  G.log.push(`🎯 赛季目标达成：${SGOAL[g.k].n} · ${SGOAL[g.k].r}`);vnPush(G,`诗里猜拳馆今年的目标达成了：${SGOAL[g.k].n} 丹师傅请全馆吃糯米饭配烤猪肉串`);}
const sgTrainMul=G=>{const b=G.sgBuff;return b&&b.season===(G.season||1)&&b.train?1+b.train:1;};
const sgDem=G=>{const b=G.sgBuff;return b&&b.season===(G.season||1)&&b.dem?b.dem:0;};
/* v1.91.268 (Man, spec §8 + foreigner-course-spec): "Sirichai Fight Camp Stay" — a guest house for foreign students.
   Opened by a letter from the provincial association (year 2+, reputation 50+, camp Lv.2+). Three levels: ฿300k / ฿600k / ฿1M for 4 / 8 / 12 guests.
   Guests pay ~3.5× a Thai student per week and stay 1–4 weeks; reviews (★) set how many come; high season is weeks 26–40. One heroine may help teach. */
const FRN_LV=[null,{c:300000,cap:4,up:1500},{c:600000,cap:8,up:3000},{c:1000000,cap:12,up:4500}];
const FRN_INTERP=3000,FRN_PER=800; /* per guest per week: food and room */
const FRN_HELP={rin:"琳用英文投影片讲泰拳理论，学员们拼命做笔记",mali:"外国学员抢着跟茉莉合照，评论说她的笑容就是想再来的理由",
  fah:"珐把外国学员被踢倒的影片放上网，播放量暴涨，拳馆的名字一路传到欧洲",kati:"卡蒂的蹩脚英语“sorry ka… kick!”，可是大家都听懂了，全班笑成一片",
  ploy:"珀洛伊教得太严，有学员都哭了，可评论里人人都写“life-changing”"};
const FRN_GUEST=["一个练MMA的大块头找卡蒂对练，开场10秒就被一脚蹬倒",
  "德国工程师用秒表记录每一回合，琳还跑去借他的数据",
  "日本YouTuber说，玩了泰拳游戏后想看看真的，所以就来了",
  "来减肥的背包客情侣，每一餐都被青木瓜沙拉辣得流眼泪",
  "外国学员第一次跳拜师舞，绑上护臂带拍个不停",
  "外国学员学会了“苏苏”，在台边喊加油比泰国人还大声"];
const frnOn=G=>!!G.frn;
const frnCap=G=>G.frn&&G.frn.lv?FRN_LV[G.frn.lv].cap:0;
const frnFee=G=>Math.round(studentFee(G)*3.5/100)*100;
const frnHigh=G=>G.week>=26&&G.week<=40;
const frnInterp=G=>G.kids&&kidsActive(G).includes("james")?0:FRN_INTERP;
function frnStarsNow(G){const F=G.frn,hp=F.help&&G.F[F.help]&&G.F[F.help].camp==="player"&&!G.F[F.help].injury;
  return clamp(2.2+clamp((G.camp&&G.camp.beauty)||0,0,10)*.12+(G.fac.kitchen||0)*.25+((G.fac.daeng||1)-1)*.2+(hp?.5:0)+(G.kids&&kidsActive(G).includes("james")?.3:0)-(G.cl&&G.cl.vcut&&gameWeek(G)<G.cl.vcut?.4:0),1,5);}
function frnWeek(G){const now=gameWeek(G),S=G.season||1;G.wkFrn=0;
  if(!G.frn){if(S>=2&&(G.rep||0)>=50&&campLevel(G)>=2&&!G.ended&&now>=(G.frnAskAbs||0)&&!(G.mail||[]).some(m=>m.ev==="frn"&&!m.done)){G.frnAskAbs=now+999;
      addMail(G,{kind:"camp",ev:"frn",from:"府泰拳协会",title:"外国人泰拳课程邀请",exp:G.week+3,
        body:"诗里猜拳馆 经理：我们看到贵馆让游客上台练习的活动影片被大量转发。最近有越来越多外国人在找能住下来学几周泰拳的拳馆，协会希望诗里猜拳馆开设这个课程。如有兴趣，请先建造外国学员宿舍（฿300,000起）"});}
    return;}
  const F=G.frn;if(!F.lv)return;const cap=frnCap(G);F.guests=(F.guests||[]).filter(g=>g>0);
  const st=frnStarsNow(G);F.stars=Math.round((F.stars==null?st:F.stars*.7+st*.3)*100)/100;
  const free=cap-F.guests.length,want=Math.max(0,(F.stars-1.5)*.35*F.lv*(frnHigh(G)?2:1)*(G.cl&&G.cl.vcut&&now<G.cl.vcut&&!G.cl.vads?.6:1));
  let n=Math.min(free,Math.floor(want)+(Math.random()<want%1?1:0));for(let i=0;i<n;i++)F.guests.push(1+Math.floor(Math.random()*4));
  if(n&&Math.random()<.3)vnPush(G,FRN_GUEST[Math.floor(Math.random()*FRN_GUEST.length)]);
  const hp=F.help&&G.F[F.help]&&G.F[F.help].camp==="player"&&!G.F[F.help].injury?G.F[F.help]:null;
  const inc=Math.round(F.guests.length*frnFee(G)*(hp?1.1:1)),cost=FRN_LV[F.lv].up+frnInterp(G)+F.guests.length*FRN_PER;
  G.cash+=inc-cost;G.wkFrn=inc-cost;F.tot=(F.tot||0)+inc-cost;F.served=(F.served||0)+n;
  if(hp){hp.fatigue=clamp(hp.fatigue+6,0,100);hp.morale=clamp(hp.morale+1,0,100);if(n&&Math.random()<.35)vnPush(G,FRN_HELP[hp.id]||`${hp.name}已帮忙教外国学员`);}
  if(F.stars>=4.5&&n)F.intl=(F.intl||0)+1;
  F.guests=F.guests.map(g=>g-1);}
function frnBuild(G){const F=G.frn;if(!F||F.lv>=3)return false;const L=FRN_LV[F.lv+1];if(G.cash<L.c)return false;G.cash-=L.c;F.lv++;
  G.log.push(`建造外国学员宿舍 等级 ${F.lv} （可收 ${L.cap} 人）`);vnPush(G,F.lv===1?"诗里猜拳馆开了全区第一间外国学员宿舍，村民都跑来看外国人学拜师舞":`诗里猜拳馆的外国学员宿舍扩建为 ${L.cap} 间`);return true;}

/* v1.91.268 (Man, spec §9): once a year (from year 2) the village head asks the camp to host something for the community */
const HOST={fair:{n:"主办一年一度的庙会",c:30000,rep:1,dem:2,merit:3},
  edu:{n:"为区里的孩子设立奖学金",c:60000,rep:2,dem:3,merit:5},
  ring:{n:"为学校盖一座带拳台的凉亭",c:100000,rep:3,dem:4,merit:8}};
const hostDem=G=>{const h=G.hostBuff;return h&&h.season===(G.season||1)?h.dem:0;};
function hostWeek(G){const S=G.season||1;if(S<2||G.ended||G.week<8||G.week>40||(G.hostAsk||{})[S])return;
  if((G.mail||[]).filter(m=>m.wk===G.week&&m.season===S).length>=3)return;
  (G.hostAsk=G.hostAsk||{})[S]=1;
  addMail(G,{kind:"camp",ev:"host",from:"村长",title:"今年想请拳馆帮忙办区里的活动",exp:G.week+4,
    body:"今年诗里猜拳馆的名声大涨，村里人都很骄傲。所以想请拳馆主办一项区里的活动，庙会也行，孩子的奖学金也行，学校的泰拳凉亭也行。今年不方便也没关系"});}
function hostGo(G,m,k){if(k==="def"||k==="no"){m.res="今年还没有主办";return true;}const H=HOST[k];if(!H)return false;if(G.cash<H.c)return false;
  G.cash-=H.c;G.rep+=H.rep;G.hostBuff={season:G.season||1,dem:H.dem,k};try{if(typeof ghAdd==="function")ghAdd(G,H.merit);}catch(e){}
  for(const f of roster(G))f.morale=clamp(f.morale+3,0,100);
  m.res=`${H.n} (${fmt(H.c)}） · 名望 +${H.rep} · 想来学的人 +${H.dem} 全年有效`;G.log.push(m.res);
  vnPush(G,k==="fair"?"今年的庙会由诗里猜拳馆主办，在戏台前表演儿童泰拳，寺里挤满了人，一路塞到市场":k==="edu"?"诗里猜拳馆给区里的孩子发了奖学金，很多家庭带孩子来报名学泰拳":"区里的学校落成了带拳台的新凉亭，牌子上写着“诗里猜拳馆 捐赠”");return true;}

/* v1.91.268 (Man, spec §5): rival camps talk about us when our fighter beats one of theirs; Golden Tiger after Naka cut its money; Vector's online course */
const CL_BEAT={old:"{g}拳馆的馆主说，{w}赢我们的选手只是运气好，“明年再见”",flash:"{w}赢了{l}之后，{g}拳馆在直播里向诗里猜拳馆下战书，要求再战",
  family:"{g}拳馆的厨师送了酸咖喱来恭喜{w}，还附上一句“下次可不会输”",biz:"{l}输给{w}后，{g}拳馆宣布再雇2名教练"};
function clBeat(G,w,l){try{const g=gymOf(l);if(!g||g===GYM_TIGER||(G.season||1)<2)return;const L=G.cl=G.cl||{ally:{}},now=gameWeek(G);L.heat=L.heat||{};L.heat[g]=(L.heat[g]||0)+1;if(L.beatAbs&&now-L.beatAbs<4)return;if(Math.random()>.35)return;
  L.beatAbs=now;vnPush(G,clT(CL_BEAT[clPers(g)],g).split("{g}").join(g).split("{w}").join(w.name).split("{l}").join(l.name));}catch(e){}}
const CL_TIGER_LATE=["黄金虎拳馆又贴出降学费的海报，上一张都还没褪色呢",
  "虎老板开着那辆金色轿车穿过市场，有人打趣：“金光闪闪的车还在，油加满了没？”",
  "黄金虎拳馆在电台宣布，今年一定要从诗里猜拳馆手里夺回腰带",
  "黄金虎拳馆商店的T恤半价出清。维克特拳馆的代表说：“以前用钱代替脑子，现在两样都没有”"];
const CL_VECTOR=["维克特拳馆开了网上泰拳课，几百个外国人报名。丹师傅说：“隔着屏幕挨打又不会痛”",
  "维克特拳馆发来表演赛挑战，用传感器测踢击力道，还在网上直播",
  "维克特拳馆的代表对记者说，黄金虎拳馆“用钱代替脑子”"];
function clStoryNews(G,r){const tl=G.flags&&G.flags.tgEnd,vx=(G.season||1)>=5&&(typeof upgOn!=="function"||!upgOn()||!!G.vec),x=r();
  if(tl&&x<.3){vnPush(G,CL_TIGER_LATE[Math.floor(r()*CL_TIGER_LATE.length)%CL_TIGER_LATE.length]);return true;}
  if(vx&&x<.5){const L=G.cl,now=gameWeek(G);
    if(G.frn&&G.frn.lv&&!(L.vcut>now)&&(!L.vcutAbs||now-L.vcutAbs>=26)&&r()<.5){L.vcut=now+6;L.vcutAbs=now;L.vads=0;
      addMail(G,{kind:"camp",ev:"vcut",gym:"维克特",from:"外国学员宿舍",title:"维克特拳馆抢走外国学员",exp:G.week+2,cost:20000,
        body:"维克特拳馆推出网课加便宜住宿套餐，旅游网站上的评价被推到我们前面。接下来6周外国学员预约会减少，在旅游网站刊登广告就能挡住"});
      vnPush(G,"维克特拳馆推出含住宿的网上泰拳套餐，正从府内各拳馆抢走外国学员");return true;}
    vnPush(G,CL_VECTOR[Math.floor(r()*CL_VECTOR.length)%CL_VECTOR.length]);return true;}
  return false;}
function weekFinish(G){staffCourseWeek(G);if(G.kids){const r=kidsActive(G).reduce((n,k)=>n+(KIDS[k].rep||0),0);if(r)G.rep+=r;}if(typeof merchWeek==="function"&&(G.merch||(G.fac&&G.fac.shop)))merchWeek(G);{const A=repFloor(G);if(G.rep>A)G.rep=A+(G.rep-A)*(.96+(G.fac.hall||0)*.01);}repTierCheck(G);if(G.sponsorWk)G.cash+=G.sponsorWk;if(dreamDone(G,"mali"))G.cash+=1500;
  if(ytKey(G)==="sponsor"&&G.yt.acc&&G.week<=40)G.cash+=2000;if(ytKey(G)==="tourist")for(const f of roster(G))f.fatigue=clamp(f.fatigue+1,0,100); /* v1.88 yearly themes */
  if(heatOn(G)&&!coolRoom(G)){for(const f of roster(G))f.fatigue=clamp(f.fatigue+3,0,100);} /* v1.91.217 El Niño */
 growStudents(G); // v1.22.1: fame above 40 needs upkeep

  const before=rankSnapshot(G);
  simNPCWeek(G);
  const after=rankSnapshot(G);G.rankMove={A:{},B:{}};
  try{campTick(G);vnSeason(G);}catch(e){}try{campLifeWeek(G);}catch(e){}try{injCareWeek(G);}catch(e){}try{sgWeek(G);}catch(e){}try{frnWeek(G);}catch(e){}try{hostWeek(G);}catch(e){}try{sgMail(G);}catch(e){}
  for(const d of ["A","B"])for(const id in after[d]){const b=before[d][id];if(b)G.rankMove[d][id]=b-after[d][id];}
  for(const f of roster(G)){f.morale=clamp(f.morale+G.fac.dorm*1.5,0,100);f.trust=clamp(f.trust+G.fac.dorm*.3,0,100);}
  const inc=classIncome(G),up=upkeep(G),wg=wages(G);
  G.cash+=inc-up-wg;let debtPay=0;
  if(G.week%4===0&&G.debt>0){debtPay=Math.min(5000,G.debt);G.cash-=debtPay;G.debt-=debtPay;}
  if(G.loan>0&&G.week%4===0)G.loan=Math.round(G.loan*(1+loanRate(G))/100)*100; // v1.33: the helmet gang's quick cash grows 10% every 4 weeks
  for(const f of roster(G))if(G.cash>=0)f.trust=clamp(f.trust+.5,0,100);
  G.negWeeks=G.cash<0?G.negWeeks+1:0;
  if(G.demo&&G.cash<0){G.cash=20000;G.negWeeks=0;G.log.push("主办方又给了฿20,000路费，试玩可以继续");}/* v1.91.583 (play-test): the demo could go bankrupt after a dozen idle weeks and end on "the camp has closed" */
  if(G.cash<0&&G.diff!=="easy"&&!G.casual&&!(G.flags.bustMail>=absWeek(G)-12)&&typeof addMail==="function"){G.flags.bustMail=absWeek(G);addMail(G,{kind:"letter",from:"丹师傅",title:"紧急！拳馆的钱变成负数了",body:"经理，拳馆的钱变成负数了。我直说，有两条规矩要记住。第一，负债超过4万铢，拳馆马上关门。第二，连续4周负数而且超过1万铢，也一样关门。拳馆一关，这个存档就会消失。最快弄到钱的办法，是接有奖金的比赛、借紧急贷款，或者在财务页面减少开支。画面上方的红条随时能看还剩几周 — 丹师傅"});} /* v1.91.495: one letter per spell in the red (again after 12 weeks) */
  const prog=(()=>{if(!G.snap){G.snap={week:gameWeek(G),a:Object.fromEntries(roster(G).map(f=>[f.id,{...f.a}]))};return null;}
    if(gameWeek(G)-G.snap.week<4)return null;const out=roster(G).filter(f=>G.snap.a[f.id]).map(f=>({id:f.id,before:G.snap.a[f.id]}));
    G.snap={week:gameWeek(G),a:Object.fromEntries(roster(G).map(f=>[f.id,{...f.a}]))};return out.length?out:null;})();
  grantDecorUnlocks(G);decorSetCheck(G);checkCampAwards(G);
  try{cardAge(G,1);}catch(e){}
  G.lastReport={heartUp:(()=>{const m={};for(const x of G.heartNews||[])m[x.id]=x;G.heartNews=[];return Object.values(m);})(),tierUp:(G.tierNews||[]).filter(x=>x.week===G.week),prog,week:G.week,inc,up,wg,debtPay,students:students(G),rank:after,move:G.rankMove,stage:stageOf(G.week),cash:G.cash,log:[...G.log],gains:roster(G).map(f=>({id:f.id,name:f.name,gains:{...f.gains},fatigue:f.fatigue,injury:f.injury,xp:f.xpGain||0,lvl:f.lvl,preset:f.plan.preset}))};
  stageTransition(G);
  {const pv=G.history.length?G.history[G.history.length-1].cash:60000,sp=G.sponsorWk||0;G.history.push({w:G.week,season:G.season||1,cash:Math.round(G.cash),rep:+G.rep.toFixed(1),inc,up,wg,debt:debtPay,sponsor:sp,fight:G.wkFight||0,...(G.merch?{mr:Math.round(G.merch.wk.rev||0),mc:Math.round(G.merch.wk.cost||0),ms:Math.round(G.merch.wk.shop||0)}:{}),frn:G.wkFrn||0,oth:Math.round(G.cash-pv-(inc+sp-up-wg-debtPay)-(G.wkFight||0)-(G.wkFrn||0))});G.wkFrn=0;G.wkFight=0;if(G.merch)G.merch.wk={rev:0,cost:0,shop:0};}
  if((G.negWeeks>=4&&G.cash<-10000)||G.cash<-40000){
    /* v1.91.224 (Man): easy mode never ends in bankruptcy — Kru Daeng talks the creditors round: the shortfall joins the camp debt (5,000 a month as usual) and the camp restarts with a small float */
    if(G.diff==="easy"){const roll=Math.round((5000-G.cash)/100)*100;G.debt=(G.debt||0)+roll;G.cash=5000;G.negWeeks=0;G.easyBail=(G.easyBail||0)+1;
      G.log.push(`丹师傅去跟债主谈过了，负数的部分 ฿${roll.toLocaleString()} 并入拳馆债务，还是每月还5,000 · 拳馆拿到 ฿5,000 备用金，重新站稳脚步`);}
    else G.ended="bankrupt";}
  if(G.week===21||G.week===41){G.F.ploy.skills.captain=Math.min(3,(G.F.ploy.skills.captain||0)+1);G.F.fah.skills.grin=Math.min(3,(G.F.fah.skills.grin||0)+1);} /* v1.91.195 (playtest): capped at the normal 3 ranks — it grew +2 a year forever (Ploy reached 27 ranks by year 14: +27% evade) */
  if(G.week===41){G.F.ploy.skills.kr_knee=Math.max(1,G.F.ploy.skills.kr_knee||0);} // v1.19.2: Ploy brings one more weapon to the semis/final
  G.week++;G.freeUsed=false;G.campUsed=null;
  syncFighterAges(G);
  if(G.week>52&&!G.ended)G.ended="season";
  if(G.casual&&typeof qGoalCheck==="function")qGoalCheck(G); /* v1.91.368 Quick Mode checkpoints */
  if(G.casual&&G.week>50&&!G.ended)G.ended="season"; /* v1.91.361: Casual Mode ends the week after the provincial final (and its parade) */
  genOffers(G);
  if(G.casual&&typeof qAutoBook==="function")qAutoBook(G); /* v1.91.373 Quick Mode: the camp books her fights */
}
// Late-game opponents catch up once per season. Existing saves receive the same
// one-time adjustment on load, without touching the player's fighters.
const VECTOR_SPEC={
 pailin:{name:"派琳",full:"派琳",div:"A",camp:"rival",color:"#392049",potential:20,
   a:{punch:17,kick:15,knee:16,elbow:18,clinch:16,guard:16,foot:15,counter:17,power:18,speed:16,stamina:18,dur:17,iq:16,comp:17}},
 A:{name:"奈特",full:"奈特 · 维克特拳馆",div:"A",camp:"rival",color:"#542478",potential:19,
   a:{punch:13,kick:12,knee:12,elbow:13,clinch:12,guard:15,foot:15,counter:16,power:12,speed:15,stamina:14,dur:13,iq:17,comp:16}},
 B:{name:"维嘉",full:"维嘉 · 维克特拳馆",div:"B",camp:"rival",color:"#47216b",potential:19,
   a:{punch:14,kick:16,knee:12,elbow:14,clinch:11,guard:13,foot:16,counter:13,power:16,speed:17,stamina:15,dur:13,iq:14,comp:15}}
};
/* v1.87: story arcs count their own years. Saves that were already past the arc's year when it was added
   (or that skipped it) start the arc now, so nobody misses Pailin, Vector or the second-year stories of Fah and Ploy. */
const ARCS={y2:{min:2,win:16,ev:["y2_fah_rooftop","y2_ploy_stands","y2_fah_team","y2_fah_letter","y2_ploy_rehab","y2_ploy_team"]},
  vector:{min:4,win:30,ev:["y4_pailin_arrive","y4_pailin_sister","y4_pailin_warning"],ev2:["y5_vector_arrive","y5_vector_fighters","y5_vector_contract","y5_vector_challenge","y5_vector_resolve"]}};
/* v1.91.248 (Man): the story runs arc by arc — 1 the province vs Fah & Ploy · 2 the Golden Tiger (five fighters) · 3 Pailin & Vector · 4 the regional chapter.
   Vector waits for the season after the Golden Tiger arc closes (won or lost). If Fah or Ploy never joins, Vector still comes in year 5; a stalled tiger arc holds it back three seasons at most. */
function arcGate(G,id){if(id!=="vector")return true;const S=G.season||1;if(typeof tgF!=="function")return true;const F=tgF(G),sOf=a=>Math.ceil(a/52);
  if(F.tgEnd)return S>sOf(F.tgEndAbs||1);
  if(F.tgAbs==null)return S>=5;
  return S>=sOf(F.tgAbs+1)+3;}
const arcDone=(G,id)=>id!=="vector"?true:G.vec&&!G.vec.legacy?(!!G.vec.end2&&absWeek(G)>=(G.vec.end2Abs||0)+2)||arcYear(G,"vector")>=3:!!(G.seen&&G.seen.y5_vector_resolve)||arcYear(G,"vector")>=3; /* v1.91.254: the Vector arc (vector.js) ends with vec_after / vec_back; the regional letter comes six weeks later */
function arcSync(G){G.arcs=G.arcs||{};const S=G.season||1,seen=k=>!!(G.seen&&G.seen[k]);
  for(const id in ARCS){if(G.arcs[id]!=null)continue;const A=ARCS[id];if(S<A.min||!arcGate(G,id))continue;let st;
    if(A.ev2&&A.ev2.some(seen))st=A.min;
    else if(A.ev.some(seen))st=A.ev2?Math.max(A.min,S-1):A.min;
    else if(S===A.min)st=A.min;
    else st=(G.week||1)<=A.win?S:S+1;
    G.arcs[id]=st;}}
const arcYear=(G,id)=>{const s=G.arcs&&G.arcs[id];return s==null?0:(G.season||1)-s+1;};
function ensureVector(G){arcSync(G);const vy=arcYear(G,"vector");if(vy<1)return false;G.rank=G.rank||{A:{},B:{}};let created=false;const one=typeof vecInit==="function"&&!vecInit(G).legacy;
  for(const id of (vy>=2||one?["pailin","vector_A","vector_B"]:["pailin"])){if(G.F[id]&&G.F[id].camp==="player")continue;const div=id==="vector_B"?"B":"A",spec=id==="pailin"?VECTOR_SPEC.pailin:VECTOR_SPEC[div];G.rank[div]=G.rank[div]||{};
    if(!G.F[id]){G.F[id]=baseFighter(id,spec);G.F[id].lvl=id==="pailin"?8:6;G.F[id].met=true;created=true;}
    G.F[id].lab=true;G.F[id].gymName="曼谷维克特拳馆";if(id==="pailin"){G.F[id].name=spec.name;G.F[id].full=spec.full;G.F[id].sprite="pailin";}
    if(!G.rank[div][id])G.rank[div][id]={pts:0,w:0,l:0,d:0};}syncFighterAges(G);return created;}
function liftOpponent(f,target,maxGain,vcap){const delta=Math.min(maxGain,Math.max(0,target-ovr(f.a)-(f.vet||0)));if(delta<=0)return;
  const want=ovr(f.a)+(f.vet||0)+delta,goal=Math.min(19.7,want);for(let n=0;n<4;n++){const gap=goal-ovr(f.a),room=ATTRS.filter(([k])=>f.a[k]<19.95);if(gap<=.01||!room.length)break;
    const each=gap*ATTRS.length/room.length;for(const [k] of room)f.a[k]=Math.min(20,f.a[k]+each);}
  f.potential=Math.max(f.potential||14,Math.min(20,goal));
  /* v1.83.3: whatever the stat ceiling cannot hold becomes ring craft */const short=want-ovr(f.a)-(f.vet||0);if(short>.05)f.vet=+Math.min(vcap!=null?Math.max(vcap,f.vet||0):12,(f.vet||0)+short).toFixed(2);} /* v1.90: 12 (was 8) so the field keeps up with limit-broken fighters */
function lowerOpponent(f,target,maxDrop){let drop=Math.min(maxDrop,ovr(f.a)+(f.vet||0)-target);if(drop<=.05)return;
  const v=Math.min(f.vet||0,drop);if(v>0){f.vet=+((f.vet||0)-v).toFixed(2);drop-=v;}if(drop<=.05)return;
  for(const [k] of ATTRS)f.a[k]=Math.max(3,f.a[k]-drop);}
// v1.82.3: from year 2 the district and provincial fields get fresh names each year (seeded per save);
// last year's best provincial fighter in each division comes back as a familiar face.
const NPC_GIVEN=["甘提达","宾玛妮","莲雾","拉查妮","素达叻","楠芬","格西妮","玛芭兰","朵伦","安婵","琵昆","拉丽塔","吉拉蓬","播求","通寇","朵寇","诗琳","芭丽查","金","贝蕾","妮查","翁乌玛","赛迈","法赛","温坎","暖婵","帕塔拉","玛玉丽","兰端","玉萍","芭通","罗素昆","古腊","本雅","拜布","通考"];
const NPC_CAMP=["素贴山之徒","梅登","清道之子","钻芳","南奔","帕塔之徒","屏江城","白象","讪赛之子","湄林钻","杭东","霍之徒","宗通之子","帕劳","沙孟","南邦荣光","堆道","湄占之子","翁贵钻","沙拉丕之徒"];
function stageNpcName(G,stage,div,i){const y=G.season||1;if(y<2)return null;
  if(stage==="province"&&i===0&&G.npcVet&&G.npcVet[div]&&!Object.values(G.F).some(f=>f.name===G.npcVet[div]))return G.npcVet[div];
  const names=Object.values(G.F).map(f=>f.name||""),firsts=new Set(names.map(n=>n.split(" ")[0])),rng=mulberry32(G.seed+y*131+stableHash(stage+div)+i*17);
  for(let t=0;t<40;t++){const g=NPC_GIVEN[Math.floor(rng()*NPC_GIVEN.length)];if(firsts.has(g))continue;return g+" "+NPC_CAMP[Math.floor(rng()*NPC_CAMP.length)];}return null;}
function ensureStageNPCs(G,through=stageOf(G.week)){const stages=["local",...(through==="district"||through==="final"||through==="province"?["district"]:[]),...(through==="final"||through==="province"?["province"]:[])];
  G.rank=G.rank||{A:{},B:{}};for(const stage of stages)for(const div of ["A","B"]){G.rank[div]=G.rank[div]||{};
    STAGE_NPCS[stage][div].forEach(([name,level],i)=>{const id=`${{local:"l",district:"x",province:"p"}[stage]}${div}${i}`;if(G.F[id])return;if(stage!=="local")name=stageNpcName(G,stage,div,i)||name;
      const rng=mulberry32(G.seed+stableHash(id)+((G.season||1)-1)*977),f=G.F[id]=baseFighter(id,mkNPC(id,name,div,level,rng,i+2));
      if((G.season||1)>=2){const best=Math.max(level,...roster(G).filter(x=>x.div===div).map(x=>effOvr(G,x))),gap=stage==="local"?-2:stage==="district"?-1.1:-.3;liftOpponent(f,Math.min(24.5,best+gap),20,STAGE_VET[stage]);}startLv(f);
      if(stage==="district"){G.qual=G.qual||{A:[],B:[]};G.qual[div]=G.qual[div]||[];if(!G.qual[div].includes(id))G.qual[div].push(id);}
      G.rank[div][id]={pts:0,w:0,l:0,d:0};});}syncFighterAges(G);}
/* v1.89.27: story rivals (Golden Tiger, Baiyok, Vector) track our best fighter in their division.
   gap/floor as before; how far they may climb in one check grows with how far behind they are, so a maxed-out camp still meets a real rival */
function storyRivalTarget(G,f,best,bestLab,year,d){const lab=!!f.lab,boss=f.id==="pailin";let gap,floor,max;
  if(lab){gap=d==="easy"?(boss?.5:.3):d==="hard"?(boss?1.3:1):(boss?1:.65);max=20;floor=boss?16.5+(year-4)*.3:15.5+(year-5)*.3;}
  else{gap=d==="easy"?-1.6:d==="hard"?-.2:-.8;/* v1.89.27: a step softer — a camp that built its fighters should still win most of these */floor=year>=4?11.5+(year-4)*.35:10+(year-2)*.5;
    const T=rivalT(f,Math.min(25,Math.max(floor,best+gap))),behind=T-ovr(f.a)-(f.vet||0);max=Math.max(2.4,behind*.6);}
  return {gap,floor,max};}
/* ring craft (vet) wins more fights than the same number of stat points of skills on our side — past the stat ceiling a rival only takes part of the target */
/* v1.91.450 (Man: "the game should challenge — NPCs have a history and they train too"): the field keeps up.
   Each week, in every division we have fighters, at least KEEP_N camp fighters stay clearly above our best one; if fewer, the next-best
   train harder (a little each week, never a jump). Anyone we beat goes away, trains, and comes back asking for a rematch. Story Mode only. */
var KEEP_N=3,KEEP_GAP=.9,KEEP_STEP=.3,GRUDGE_WK=5,GRUDGE_LIFT=.25,KEEP_VET=3,STAGE_VET={local:1.5,district:2.5,province:3.5};
const keepPool=(G,div)=>Object.values(G.F).filter(o=>o.div===div&&o.camp==="npc"&&!o.canon&&o.a);
function npcKeepUp(G){if(!G||G.casual||!G.F)return [];
  /* v1.91.512: older saves — field fighters who stored more ring craft than the new caps shed it gradually (up to 1 point a week), never a sudden drop */
  for(const o of Object.values(G.F)){if(o.camp!=="npc"||o.canon||!o.a||!(o.vet>0))continue;const st=/^[lxp][AB]\d/.test(o.id)?{l:"local",x:"district",p:"province"}[o.id[0]]:null,cap=st?STAGE_VET[st]:KEEP_VET;
    if(o.vet>cap+.05)lowerOpponent(o,ovr(o.a)+cap,1);}const y1=(G.season||1)===1;if(y1&&G.week<12)return []; /* the first weeks stay gentle */
  const moved=[],w=gameWeek(G),need=y1?2:KEEP_N;G.grudge=G.grudge||{};
  for(const div of ["A","B"]){const mine=roster(G).filter(f=>f.div===div);if(!mine.length)continue;const pool=keepPool(G,div);if(!pool.length)continue;
    const gapOf=o=>Math.min(...mine.map(f=>keepGap(G,f,o)));
    const ranked=pool.map(o=>[o,gapOf(o)]).sort((a,b)=>b[1]-a[1]);const above=ranked.filter(x=>x[1]>=KEEP_GAP).length;
    if(above<need)for(const [o,g] of ranked.filter(x=>x[1]<KEEP_GAP).slice(0,need-above)){const b0=ovr(o.a)+(o.vet||0);
      liftOpponent(o,b0+(KEEP_GAP+.3-g),Math.max(KEEP_STEP,(KEEP_GAP-g)*.12),KEEP_VET); /* far behind (an old save) catches up in about two months, close behind a little each week */if(ovr(o.a)+(o.vet||0)-b0>.05)moved.push(o.name);}
    /* grudges: someone we beat trains toward a rematch */
    for(const o of pool){const R=G.grudge[o.id];if(!R||R.done)continue;const f=G.F[R.vs];if(!f||f.camp!=="player"){delete G.grudge[o.id];continue;}
      const g=keepGap(G,f,o);if(g<.6){const b0=ovr(o.a)+(o.vet||0);liftOpponent(o,b0+(.7-g),GRUDGE_LIFT,KEEP_VET);}}}
  if(moved.length&&w%3===0)G.lvNews=(G.lvNews||[]).concat([`${moved.slice(0,3).join(" · ")} 加紧苦练，想追上诗里猜拳馆`]).slice(-3);
  return moved;}
function grudgeMark(G,winner,loser,booking){if(!G||G.casual||!winner||!loser||winner.camp!=="player"||loser.camp!=="npc"||loser.canon)return;
  if(booking&&(booking.ev||booking.beast||booking.region||booking.nltest||booking.first))return;
  G.grudge=G.grudge||{};const R=G.grudge[loser.id];G.grudge[loser.id]={vs:winner.id,due:gameWeek(G)+GRUDGE_WK,n:((R&&R.n)||0)+1};}
function grudgeOffers(G){if(!G||G.casual||!G.grudge)return;const w=gameWeek(G);
  for(const id in G.grudge){const R=G.grudge[id],o=G.F[id],f=G.F[R.vs];if(R.done||w<R.due||!o||!f||f.camp!=="player"||o.injury||f.injury||(typeof isAway==="function"&&isAway(G,f.id)))continue;
    if(G.offers.some(x=>x.a===f.id&&x.b===o.id)||G.bookings.some(b=>b.b===o.id&&b.a===f.id&&b.week>=G.week))continue;
    const myB=G.bookings.filter(b=>b.a===f.id).map(b=>b.week);const wk=[G.week+3,G.week+4,G.week+2].find(x=>x<=47&&!myB.some(y=>Math.abs(y-x)<=1)&&!isBooked(G,o.id,x));if(!wk)continue;
    const mult=1.4*clamp(1+effGap(G,f,o)*.12,.7,1.6)*repPurse(G)*fameMult(f);
    G.offers.push({id:`o${G.week}_${f.id}_rm`,a:f.id,b:o.id,week:wk,tier:"exhibition",rm:1,win:Math.round(TIER.exhibition.win*mult/100)*100,lose:Math.round(TIER.exhibition.lose*mult/100)*100});R.offered=G.week;R.due=w+GRUDGE_WK+3;}}
var RIVAL_VET_K=.65;const rivalT=(f,T)=>f.lab||T<=19.7?T:19.7+(T-19.7)*RIVAL_VET_K;
const divBest=(G,div,year)=>{const mine=roster(G).filter(f=>f.div===div),fl=year>=4?12+(year-4)*.6:10.5+(year-2)*.6;
  return {best:Math.max(fl,...mine.map(f=>effOvr(G,f))),bestLab:Math.max(fl,...mine.map(f=>ovr(f.a)+edgeOf(G,f)*.5))};};
/* mid-year (week 24) and late-year (week 40) re-check — rivals only climb, never drop; they get a smaller step than the off-season */
function rivalCatchUp(G,only){const year=G.season||1;if(year<2&&!only)return [];const d=G.diff||"normal",moved=[];
  for(const div of ["A","B"]){const {best,bestLab}=divBest(G,div,year);
    for(const f of Object.values(G.F)){if(f.div!==div||f.camp!=="rival"||(only&&f.id!==only)||(f.id==="ploy"&&typeof pdHold==="function"&&pdHold(G)))continue;
      const R=storyRivalTarget(G,f,best,bestLab,year,d),T=rivalT(f,Math.min(f.lab?21.5:25,Math.max(R.floor,(f.lab?bestLab:best)+R.gap))),b0=ovr(f.a)+(f.vet||0);
      liftOpponent(f,T,only?R.max:Math.max(1.2,R.max*.5));if(ovr(f.a)+(f.vet||0)-b0>.3)moved.push(f.name);}}
  return moved;}
function lateSeasonOpposition(G){arcSync(G);const year=G.season||1;ensureStageNPCs(G);if(year<2)return;G.flags=G.flags||{};const created=ensureVector(G);
  if(G.flags.oppositionSeason===year&&!created)return;
  const d=G.diff||"normal",rng=mulberry32(((G.seed||1)*31+year*7919)>>>0),back=[];
  for(const div of ["A","B"]){const mine=roster(G).filter(f=>f.div===div);const best=Math.max(year>=4?12+(year-4)*.6:10.5+(year-2)*.6,...mine.map(f=>effOvr(G,f))),bestLab=Math.max(year>=4?12+(year-4)*.6:10.5+(year-2)*.6,...mine.map(f=>ovr(f.a)+edgeOf(G,f)*.5));/* story bosses only take half the edge — their fights were tuned by hand */
    for(const f of Object.values(G.F)){if(f.div!==div||f.camp==="player"||f.camp==="free"||f.camp==="quest"||(f.id==="ploy"&&year>2&&typeof pdHold==="function"&&pdHold(G)))continue;
      const lab=!!f.lab,rival=f.camp==="rival",boss=f.id==="pailin";let gap,max,floor,comeback=false;
      if(lab||rival){const R=storyRivalTarget(G,f,best,bestLab,year,d);gap=R.gap;max=R.max;floor=R.floor;}
      else{ // v1.83.1: the field is uneven — most sit a step below our best, a few catch up or overtake us
        const base=d==="easy"?-2.2:d==="hard"?-.5:-1.2,spread=(rng()-.5)*2.4;comeback=rng()<(year>=3?.18:.12);
        gap=comeback?(d==="easy"?0:d==="hard"?1.2:.7):base+spread;max=comeback?3.5:2.2;floor=year>=4?9.5+(year-4)*.4:8.5+(year-1)*.6;
        if(comeback&&ovr(f.a)<best+gap-1&&back.length<3&&f.name)back.push(f.name);}
      const T0=Math.min(lab?21.5:rival?25:24.5,Math.max(floor,(lab?bestLab:best)+gap)),T=rival?rivalT(f,T0):T0;liftOpponent(f,T,max);
      /* v1.83.3: last year's comebacks and old veterans settle back into the pack instead of piling up above us */
      if(!lab&&!rival&&!comeback)lowerOpponent(f,T+.3,1.5);
      if(lab)f.labPrep=Math.min(boss?.09:.07,(boss?.05:.035)+Math.max(0,year-4)*.005);}}
  if(back.length)G.lvNews=(G.lvNews||[]).concat(back.map(n=>`${n} 休赛期偷偷苦练，变得比以前更强了`)).slice(-3);
  G.flags.oppositionSeason=year;}
// v1.3: keep playing after the season — new season, same camp, fighters and bonds
/* v1.88 yearly themes — from year 2 every season draws one mild theme (seeded per save, never the same twice in a row).
   They nudge money, fatigue or training for a while; they never change how fights work. */
const YEAR_THEMES={
 flood:{ic:"🌊",name:"洪水之年",desc:"雨季第14〜16周拳馆淹水，训练效果只有80%，学员也只来一半",from:14,to:16},
 sponsor:{ic:"💼",name:"赞助之年",desc:"接受邀约后，到第40周为止每周 ฿2,000。第40周前拳馆赢8场，再加奖金 ฿20,000"},
 pm25:{ic:"😷",name:"PM2.5粉尘之年",desc:"第37〜46周，雾霾笼罩清迈，训练效果下降（体能训练降最多）。有防尘室内训练场就能全力训练",from:37,to:46},
 tourist:{ic:"🧳",name:"观光热潮之年",desc:"全年学费提高20%。不过拳馆很忙，选手的疲劳每周都会多一点"},
 tv:{ic:"📺",name:"电视节目之年",desc:"全年都有电视台来拳馆拍摄。赢了名望大涨，输了会掉一点"},
 elnino:{ic:"🔥",name:"厄尔尼诺之年",desc:"热季第41〜52周酷热。训练效果 −20%，选手疲劳每周增加。训练场有空调就能全力训练（不过电费会变贵）",from:41,to:52}};
const ytKey=G=>G&&G.yt&&G.yt.season===(G.season||1)?G.yt.k:null;
const ytIn=(G,k)=>{if(ytKey(G)!==k)return false;const T=YEAR_THEMES[k];return T.from==null||(G.week>=T.from&&G.week<=T.to);};
function pickYearTheme(G){const S=G.season||1;if(S<2)return null;const last=G.yt&&G.yt.k;const keys=Object.keys(YEAR_THEMES).filter(k=>k!==last);
  const r=mulberry32((G.seed||1)*131+S*7919)();G.yt={season:S,k:keys[Math.floor(r*keys.length)]};return G.yt.k;}
/* v1.91.217: dust (weeks 38–46) and heat (weeks 44–50) come every year, mildly; PM2.5 and El Niño years are the heavy versions.
   Protection upgrades blunt them but run on electricity while their season is on (shown in camp running costs). */
const dustSeason=G=>(G.week>=38&&G.week<=46)||ytIn(G,"pm25");
const heatSeason=G=>(G.week>=44&&G.week<=50)||ytIn(G,"elnino");
const heatOn=G=>ytIn(G,"elnino");
const coolRoom=G=>!!(G.fac&&((G.fac.aircon||0)>0||(G.fac.airgym||0)>0));
const acBill=G=>{if(!G.fac)return 0;const F=G.fac,heat=heatSeason(G),dust=dustSeason(G);let b=0;
  if(heat&&((F.aircon||0)>0||(F.airgym||0)>0))b+=2500;
  if(dust&&!(heat&&(F.airgym||0)>0)){if((F.airgym||0)>0)b+=2500;else if((F.purifier||0)>0)b+=1200;}
  return b;};
function ytTrainMul(G,f){const F=G.fac||{},cond=f.plan&&f.plan.preset==="cond";let m=1;
  if(ytIn(G,"flood"))m*=(F.floodwall||0)>=2?.97:(F.floodwall||0)>=1?.9:.8;
  if(heatOn(G))m*=coolRoom(G)?1:cond?.7:.8;else if(heatSeason(G))m*=coolRoom(G)?1:cond?.9:.95;
  if(ytIn(G,"pm25"))m*=(F.airgym||0)>0?1:(F.purifier||0)>0?(cond?.8:.87):(cond?.6:.75);
  else if(dustSeason(G))m*=(F.airgym||0)>0||(F.purifier||0)>0?1:cond?.8:.9;
  return m;}
const ytSponsorWins=G=>(G.cal||[]).filter(c=>c.season===(G.season||1)&&c.res==="W"&&c.wk<=40).length;
function newSeason(G){const r=newSeasonCore(G);try{sgMail(G);}catch(e){}return r;}
function newSeasonCore(G){
  G.titles=G.titles||[];G.titles.push({season:G.season||1,champ:{...G.champ}});
  G.season=(G.season||1)+1;G.week=1;G.ended=null;G.qual={A:[],B:[]};G.finalists={A:[],B:[]};G.semis={A:[],B:[]};G.champ={};G.bookings=[];G.log=[];
  G.flags.qualDone=false;G.flags.finalDone=false;G.snub={};G.offers=[];G.dmSeen={};G.dmSeenSeason=G.season;G.dm=null;G.coachAway=null;G.coachAwayAbs=null;G.freeUsed=false;G.campUsed=null;G.rankMove={A:{},B:{}};
  G.npcVet={};for(const div of ["A","B"]){const best=Object.entries((G.rank||{})[div]||{}).filter(([id])=>/^p[AB]\d/.test(id)&&G.F[id]).sort((x,y)=>(y[1].pts||0)-(x[1].pts||0))[0];if(best)G.npcVet[div]=G.F[best[0]].name;}
  for(const id of Object.keys(G.F))if(/^[dxp][AB]\d/.test(id)){delete G.F[id];if(G.oppBook)delete G.oppBook[id];if(G.h2h)delete G.h2h[id];if(G.fam)delete G.fam[id];if(G.snub)delete G.snub[id];}
  const rng=mulberry32(G.seed+G.season*977);
  G.rank={A:{},B:{}};
  for(const f of Object.values(G.F)){f.form=[];f.injury=0;f.fatigue=Math.min(f.fatigue,20);
    // v1.50: the whole field trains through the off-season too, so year 2 is not a walkover
    if(f.camp!=="player"){f.potential=Math.min(20,(f.potential||14)+1.5);for(const k in f.a)f.a[k]=Math.min(20,f.a[k]+(f.canon?.4:.6+rng()*.5));}
    if(f.camp!=="free"&&f.camp!=="quest"&&!ourKid(f)&&G.rank[f.div])G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};} /* v1.81.1: a beast/gang bout booked over new year (div X) used to crash here and block year 6 */
  lateSeasonOpposition(G);syncFighterAges(G);
  /* v1.84: over the off-season every rating drifts part-way toward the fighter's real strength (ours count skills too), so tiers follow growth */
  for(const f of Object.values(G.F))if(f.elo!=null&&f.camp!=="free"&&f.camp!=="quest")f.elo=Math.round(f.elo*.6+seedRating(f)*.4);
  pickYearTheme(G);G.tierNews=[];snapTiers(G);genOffers(G);return G;}
// v1.7 late-game money sinks
const MASTERS={thasao:{name:"他绍流师傅",cost:18000,attrs:["speed","foot"]},chaiya:{name:"猜也流师傅",cost:18000,attrs:["guard","counter"]},
  lopburi:{name:"华富里流师傅",cost:18000,attrs:["iq","counter"]},korat:{name:"呵叻流师傅",cost:18000,attrs:["punch","power"]}};
function hireMaster(G,fid,school){const f=G.F[fid],M=MASTERS[school];if(!f||!M||G.cash<M.cost||G.week<16||f.masterSeason===(G.season||1))return false;
  G.cash-=M.cost;f.masterSeason=G.season||1;f.sp=(f.sp||0)+1;M.attrs.forEach(k=>f.a[k]=Math.max(f.a[k],Math.min(stCap(f),f.a[k]+(f.a[k]>=20?.6*LB_RATE:.6))));f.morale=Math.min(100,f.morale+6);return true;}
const SHOW_COST=25000;
function hostShow(G){const st=stageOf(G.week);if(G.cash<SHOW_COST||G.week<10||G.flags["show_"+st])return false;G.cash-=SHOW_COST;G.flags["show_"+st]=true;
  G.rep+=3;G.camp.beauty=Math.min(10,G.camp.beauty+1);roster(G).forEach(f=>f.morale=Math.min(100,f.morale+8));return true;}
// v1.33: quick loan when cash runs dry; the helmet gang lends, and keeps coming round while it is unpaid
const LOAN_AMT=20000,LOAN_RATE=.1;
const LOAN_LOW=8000; // v1.88: offer opens a bit earlier, before the camp is already scraping zero
/* v1.91.495 (Man): the helmet-gang loan scales with the camp and stacks up to 3 tiers — each tier lends 4 weeks of running costs
   (at least 20,000) and lifts the rate on the whole balance 10% → 15% → 20% every 4 weeks; the tier only resets once the balance is cleared */
const LOAN_TIERS=3,LOAN_RATES=[0,.1,.15,.2];
const loanTier=G=>G.loan>0?Math.max(1,Math.min(LOAN_TIERS,G.loanTier||1)):0;
function loanAmt(G){let w=0;try{w=upkeep(G)+wages(G);}catch(e){}return Math.max(LOAN_AMT,Math.round(w*4/1000)*1000);}
const loanRate=(G,t=loanTier(G))=>LOAN_RATES[Math.max(1,Math.min(LOAN_TIERS,t))];
const loanOk=G=>loanTier(G)<LOAN_TIERS&&G.cash<LOAN_LOW&&!G.ended;
function takeLoan(G){if(!loanOk(G))return false;const a=loanAmt(G),t=loanTier(G)+1;G.loan=(G.loan||0)+a;G.loanTier=t;G.cash+=a;G.loanN=(G.loanN||0)+1;G.gang=G.gang||{st:0,next:0};G.gang.nextAbs=Math.min(G.gang.nextAbs||Infinity,gameWeek(G)+(t>=3?1:2));return a;}
function repayLoan(G,amt){if(!(G.loan>0))return false;const a=amt==null?G.loan:Math.min(G.loan,amt);if(a<=0||G.cash<a)return false;G.cash-=a;G.loan-=a;if(G.loan<=0){G.loan=0;G.loanTier=0;}return true;}
function clearDebt(G){if(G.debt<=0||G.cash<G.debt)return false;G.cash-=G.debt;G.debt=0;G.flags.debtCleared=true;G.rep+=2;return true;}
if(typeof module!=="undefined")module.exports={STA_TANK,staPts,skCost,SK_COST,CARE_STA,takeLoan,repayLoan,loanOk,loanAmt,loanTier,loanRate,LOAN_AMT,LOAN_LOW,cornerOdds,cloneFight,trainWeek,passiveMods,skillReqs,skillBlock,hasTree,DIFF,studentCap,studentDemand,studentFee,growStudents,storyTop4,RIVAL_OF,LEADS,upkeep,campActLocked,equipped,toggleEquip,MAX_EQUIP,roundBegin,fightEx,roundDone,roundFinish,useSkill,fightSkills,SKILL_KIND_NAME,fixSave,STAFF,hireStaff,fireStaff,staffSlots,staffLocked,facLocked,mainStyle,mastery,styleVal,STYLE_NAME,STYLE_ATTRS,MASTERY_AT,aiCorner,FACILITIES,SIGNATURE,hasSignature,counterPreset,oppTop,careNeeds,applyCare,throwTowel,CARE,MASTERS,hireMaster,hostShow,clearDebt,SHOW_COST,TAC,setTactics,finishBracket,mulberry32,newGame,weekTrain,weekFinish,genOffers,acceptOffer,buyFacility,upgradeDaeng,students,campLevel,newFight,fightRound,quickFight,applyResult,standings,roster,ovr,styleOf,stageOf,finishFinal,condition,ATTRS,isBooked,PRESETS,CANON,advise,doCampAction,learnSkill,SKILLS,SCHOOLS,campLook,newSeason};
