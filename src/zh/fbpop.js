/* v1.91.567 (Man 28 Dec: "a popup that takes feedback, so people can send it from inside the game"). Same post box as the one in Settings (ONL.send → our private Discord room);
   here it takes two taps: a face, what it is about, and words only if she feels like it. v1.91.601 (Man 30 Dec: "a feedback popup every week"): asks by itself once every seven days on this device, after two weeks played in one sitting, on a quiet camp page.
   Any time else: "ส่งความเห็น" in the camp menu. */
const FB_MOOD=[["heart","超好玩"],["s_smile","不错"],["sweat","一般"],["dizzy","有问题"]],FB_TAG=["比赛","训练","剧情","人物","四地区之战","小游戏","界面","漏洞"],FB_NO=[0,1,2,3,6,7,4,5]; /* FB_NO: the topic numbers in the stats stay as they were before the two new ones came in */
/* what this device was last asked, and when; storage that cannot be read means never ask */
const POP_DAY=864e5,popAt=(k,t)=>{try{if(t)localStorage.setItem(k,String(Math.round(t)));return +localStorage.getItem(k)||0;}catch(e){return Infinity;}},thDay=t=>Math.floor((t+7*36e5)/POP_DAY);
const fbLast=()=>{let t=popAt("mtm_fbwk");if(!t){let old="";try{old=localStorage.getItem("mtm_fbpop")||"";}catch(e){}if(old)t=popAt("mtm_fbwk",Date.now()-4*POP_DAY);}return t;}; /* she was asked in the last patch: three more days first */
const fbNew=()=>({m:-1,t:[],x:"",st:""});
function fbPopHTML(){const f=UI.fbp=UI.fbp||fbNew();
  if(f.st==="ok")return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"已发送"}</span><h2>非常感谢</h2></div></div><p class="wn2l">琳已经记下来了，团队会看每一条</p></div><div class="mfoot"><button class="btn primary" data-act="fbpclose">继续玩 ▸</button></div>`;
  return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"琳的反馈本"}</span><h2>这周玩得怎么样？</h2></div></div>
    <div class="fbp-m" role="group" aria-label="感受">${FB_MOOD.map(([ic,n],i)=>`<button data-act="fbpm" data-v="${i}" aria-pressed="${f.m===i}">${PIC(ic)}<b>${n}</b></button>`).join("")}</div>
    <h3>关于什么？（可多选）</h3><div class="fbp-t">${FB_TAG.map((n,i)=>`<button data-act="fbpt" data-v="${i}" aria-pressed="${f.t.includes(i)}">${n}</button>`).join("")}</div>
    <textarea id="fbptext" maxlength="420" rows="3" placeholder="想增加或修改什么？（可不填）" aria-label="给团队的留言">${esc(f.x)}</textarea>
    <p class="wn2f">只发送内容、版本、周数、语言和设备类型，不含名字</p></div>
    <div class="mfoot"><button class="btn ghost" data-act="fbpclose">以后再说</button><button class="btn primary" data-act="fbpsend" ${f.m<0&&!f.x.trim()||f.st==="go"?"disabled":""}>${f.st==="go"?"寄送中……":"发给琳"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.fbpop=fbPopHTML;
const fbOpen=()=>{UI.fbp=fbNew();UI.modal={type:"fbpop"};render();};
if(typeof ACT!=="undefined"){Object.assign(ACT,{fbpopen:()=>fbOpen(),
  fbpm:d=>{const f=UI.fbp;if(!f)return;f.m=f.m===+d.v?-1:+d.v;render();},
  fbpt:d=>{const f=UI.fbp,i=+d.v;if(!f)return;f.t=f.t.includes(i)?f.t.filter(x=>x!==i):[...f.t,i];render();},
  fbpclose:()=>{UI.fbp=null;UI.modal=null;render();},
  fbpsend:async()=>{const f=UI.fbp;if(!f||f.st)return;const x=f.x.trim();if(f.m<0&&!x)return;f.st="go";render();
    const r=await ONL.send(`${f.m>=0?`[${FB_MOOD[f.m][1]}] `:""}${f.t.map(i=>"#"+FB_TAG[i]).join(" ")}${x?`\n${x}`:""}`.trim());
    if(UI.fbp!==f)return;f.st=r==="ok"?"ok":"";if(r==="ok"){try{window.MTM_STATS&&MTM_STATS.track("feedback_sent",{mood:f.m,topics:f.t.map(i=>FB_NO[i]).join(","),text:!!x});AU.sfx&&AU.sfx("level");}catch(e){}}else toast(r==="slow"?"发送太频繁，请稍等再试":"发送失败，内容还在，请再试一次");render();}});}
if(typeof document!=="undefined"){document.addEventListener("input",e=>{const f=UI.fbp;if(!f||!e.target||e.target.id!=="fbptext")return;f.x=e.target.value;const b=document.querySelector('[data-act="fbpsend"]');if(b)b.disabled=f.m<0&&!f.x.trim();});}
/* v1.91.601 (Man 30 Dec: "the last one or two days before the prizes, ask people to send their camp card from inside the game"): the show-off event takes cards until XSHOW_END (campcard.js), the draw is the day after.
   In its last two days a camp that has not sent one is asked once a day; the picture is her own camp right now and one tap sends it. A later event only needs new XSHOW dates */
const XLC_DAYS=2,xlcLeft=()=>thDay(XSHOW_END-1)-thDay(Date.now()),xlcOn=()=>!!G&&!G.casual&&!G.trial&&!G.demo&&xshowOn()&&xlcLeft()<XLC_DAYS&&!(G.flags&&G.flags.xshow);
function xlcHTML(){const S=UI.xlc=UI.xlc||{},F=G.flags||{},done=!!F.xshow,pic=`<div class="xlc-pic">${S.url?`<img src="${S.url}" alt="你的拳馆卡">`:""}</div>`;
  if(done)return `<div class="wnew wn2 xlcp"><div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>${"晒拳馆活动"}</span><h2>丹师傅收到卡片了</h2></div></div>${pic}<p class="wn2l">1月5日来游戏里转名单看结果</p></div><div class="mfoot"><button class="btn primary" data-act="xlcclose">继续玩 ▸</button></div>`;
  return `<div class="wnew wn2 xlcp"><div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>${"晒拳馆活动"}</span><h2>${xlcLeft()<1?"今天是最后一天！":"明天就是最后一天了！"}</h2></div></div>${pic}
    <p class="wn2l">送出这张拳馆卡，有机会赢取3份奖品，1月5日公布结果${F.xcamp?"":`<br>${"送出后立即获得 ✦130"}`}</p>${xshowNameHTML()}</div>
    <div class="mfoot"><button class="btn ghost" data-act="xlcclose">以后再说</button><button class="btn" data-act="xlcedit">装饰卡片</button><button class="btn primary" data-act="xlcsend" ${xshowBusy||!S.url?"disabled":""}>${xshowBusy?"寄送中……":"送出"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.xlast=xlcHTML;
const popT=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,o||{});}catch(e){}};
function xlcOpen(){ccSnapTake();const S=UI.xlc={};UI.modal={type:"xlast"};render();popT("xcard_last_open",{left:xlcLeft()});
  ccPNG(0).then(im=>{const c=document.createElement("canvas");c.width=420;c.height=Math.round(420*im.height/im.width);c.getContext("2d").drawImage(im,0,0,c.width,c.height);S.url=c.toDataURL("image/png");if(UI.xlc===S&&UI.modal&&UI.modal.type==="xlast")render();}).catch(()=>{});}
if(typeof ACT!=="undefined")Object.assign(ACT,{xlcclose:()=>{popT("xcard_last",{how:G.flags&&G.flags.xshow?"sent":"later"});UI.xlc=null;UI.modal=null;render();},
  xlcedit:()=>{popT("xcard_last",{how:"edit"});UI.xlc=null;UI.modal=null;ACT.showcase({});},
  xlcsend:async()=>{if(xshowBusy)return;await xshowSend();if(G.flags&&G.flags.xshow)popT("xcard_last",{how:"send"});}});
/* v1.91.605: a camp that sent its card while the button still said "nobody sees your camp's name" is asked once whether the wheel may show it. Yes sends the card again with the name; no changes nothing */
let xnqW=0;const xnqOn=()=>!!G&&!G.casual&&!!(G.flags&&G.flags.xshow&&!G.flags.xshowQ)&&xshowOn()&&Date.now()>xnqW;
const xnqHTML=()=>`<div class="wnew wn2 xnq"><div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>${"晒拳馆活动"}</span><h2>要显示拳馆名字吗？</h2></div></div>
    <div class="xd-reel one"><i class="xd-a l"></i><span class="xd-r">${esc((G.hof&&G.hof.name)||(G.player&&G.player.name)||"")}</span><i class="xd-a r"></i></div>
    <p class="wn2l">1月5日会在游戏里转动名单给所有拳馆看<br>不显示也照样参加抽奖</p></div>
    <div class="mfoot"><button class="btn ghost" data-act="xnqno">不显示</button><button class="btn primary" data-act="xnqyes" ${xshowBusy?"disabled":""}>${xshowBusy?"寄送中……":"显示"}</button></div>`;
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.xname=xnqHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{xnqno:()=>{G.flags.xhide=1;save();popT("xcard_name",{show:0});UI.modal=null;AU.sfx("ui");render();},
  xnqyes:async()=>{if(xshowBusy)return;const g=G,n=G.flags.xshow;G.flags.xhide=0;await xshowSend();if(G!==g)return;const ok=G.flags.xshow>n;if(!ok){G.flags.xshowQ=0;xnqW=Date.now()+36e5;}save();popT("xcard_name",{show:1,ok});if(UI.modal&&UI.modal.type==="xname")UI.modal=null;render();}});
/* v1.91.611 (Man 30 Dec: "an invitation letter, a letter that asks about souvenirs, one that asks who they like most — is it too much? spread them out so players are not annoyed"):
   letters in the mailbox, never a popup. One at a time, at least four weeks apart, and not while another event letter is still unread; each comes once, stays two weeks and leaves by itself.
   Both questions take one tap and are asked once on this device; no names, only what was picked. The souvenir one says plainly that nothing is on sale, and all three things cost the same, so the answer is about the thing and not the price */
/* 22:54 (Man): the vote may become an event of its own — fifteen days, a countdown, results in the game, a prize if yours wins. Its letter waits for that decision */
const FAV_ON=false,PST_GAP=4,PST=[["inv",8],["fav",10],["dc",12],["want",16]].filter(x=>x[0]!=="fav"||FAV_ON),PST_KEY={fav:"mtm_fav",want:"mtm_want"},WTB_END=Date.UTC(2027,0,31,17);
const PST_L={inv:{from:"丹师傅",title:"三个邀请信封",body:"我给你留了三个邀请信封，拿去叫朋友一起来开拳馆\n朋友打开信封开始游戏，两个人都有奖励"},
  fav:{from:"琳",title:"给你最喜欢的人投票",body:"我来统计一下票数\n最喜欢谁？点一位"},
  dc:{from:"琳",title:"来 Discord 聊聊",body:"我们拳馆在 Discord 有房间\n礼物码会最先在那里发"},
  want:{from:"Muay Thai Moe 制作组",title:"周边，你想要哪个？",body:"如果要卖，价格都一样，约20元\n现在只是问问，还没有卖"}};
function pstWeekly(G){if(!G||G.casual||G.trial||G.demo||G.ended||typeof addMail!=="function")return;const F=G.flags=G.flags||{},w=gameWeek(G);if(w<PST[0][1]||(F.pstW&&w<F.pstW+PST_GAP)||(G.mail||[]).some(m=>m.kind==="event"&&!m.read&&!m.done&&!mailHid(m)))return;
  for(const [k,from] of PST){if(F["pst_"+k]||w<from)continue;if(PST_KEY[k]&&popAt(PST_KEY[k])||k==="want"&&Date.now()>=WTB_END||k==="inv"&&typeof invP==="function"&&invP(G)>=3){F["pst_"+k]=-1;continue;}
    F["pst_"+k]=1;F.pstW=w;addMail(G,Object.assign({kind:"event",ev:k},PST_L[k]));popT("post_letter",{k});return;}}
if(typeof mailWeekly==="function"){const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{pstWeekly(G);}catch(e){console.warn("post letter",e);}return r;};}
if(typeof EV_SHOWN!=="undefined")EV_SHOWN.push("inv","fav","dc","want");
const wtbGirl=()=>["kati","mali","rin","ploy","fah"].reduce((a,id)=>G.F[id]&&(G.F[id].bond||0)>(G.F[a]&&G.F[a].bond||0)?id:a,"kati"),
  wtbImg=(f,w)=>`<img src="${ASSET}${f}.webp" alt="" style="width:${w}%;left:${50-w*((STANDFIT[f]||[])[2]||.5)}%">`;
/* the keyring is her first standing frame; the faint dust around some sheets would turn into a white box under the outline, so it is wiped first */
const wtbK={};function wtbCut(id){if(wtbK[id]!=null)return wtbK[id];wtbK[id]="";const m=new Image();m.onload=()=>{try{const c=document.createElement("canvas"),x=c.getContext("2d");c.width=c.height=128;x.drawImage(m,0,0,128,128,0,0,128,128);const d=x.getImageData(0,0,128,128),a=d.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]<110?0:255;x.putImageData(d,0,0);wtbK[id]=c.toDataURL();if(UI.modal&&UI.modal.type==="letter")render();}catch(e){}};m.src=`${ASSET}${id}_sheet.webp`;return "";}
function wtbHTML(m){const id=m.girl=m.girl||wtbGirl(),f=G.F[id],on=m.pk||"",key=wtbCut(id),
    T=[["story","特别篇","新故事和新服装",`<i class="wtb-bg" style="background-image:url(${ASSET}bg_loy_night.webp)"></i>${wtbImg(id+"_casual",150)}<i class="wtb-pl"></i>`],
       ["card","实体卡片","寄到你家",`<span class="wtb-cd">${wtbImg(id+"_fight_happy",165)}<b>${esc(f.name)}</b><i></i></span>`],
       ["key","钥匙扣","寄到你家",`<span class="wtb-ky"><i class="r"></i>${key?`<img class="c" src="${key}" alt="">`:""}</span>`]];
  return `<div class="wtb${on?" done":""}"><div class="wtb-r">${T.map(([k,n,x,p])=>`<button class="wtb-t k-${k}${on===k?" on":""}" data-act="wtbpick" data-v="${m.id}" data-k="${k}" ${on?"disabled":""}><span class="wtb-p">${p}</span><b>${n}</b><small>${x}</small></button>`).join("")}</div>
    ${on?`<p class="pstok">记下了，谢谢你！</p>`:`<button class="btn wtb-no" data-act="wtbpick" data-v="${m.id}" data-k="no">暂时都不想要</button>`}</div>`;}
/* who do you like most: only faces she has already met, so nobody is spoiled; the one picked answers in her own words */
const FAV_SAY={kati:["happy","真的吗，经理！明天我要多练十组！"],mali:["happy","是茉莉吗！那今天傍晚茉莉请全馆吃点心"],rin:["flustered","计票的人是我…我保证没有给自己加票"],
  ploy:["happy","你眼光不错。我会打得对得起这一票"],fah:["happy","哇，真的假的！让法拍张你的选票，拿去跟卡蒂炫耀"],coach:["","居然选教练…谢了。去绕拳馆跑三圈"],
  prod_B:["happy","我吗？…那下次你坐第一排吧"],pailin:["happy","是你自己选我的，我可没要求…不过，谢谢"],baibua:["happy","我、我吗！对不起！…啊不，谢谢你"],tabtim:["happy","选我啊！那这顿饭，我给经理满分十分"],
  alicia:["happy","Cut！…能再说一遍吗？刚才我没准备好"],chaba:["happy","…谢了。查芭会记住的"]};
const favList=()=>["kati","mali","rin","ploy","fah","coach"].concat(["prod_B","pailin","baibua","tabtim","alicia","chaba"].filter(id=>G.F[id]&&(G.F[id].camp==="player"||(G.F[id].bond||0)>0)));
const favName=id=>id==="coach"?"丹师傅":(G.F[id]||{}).name||"";
function favHTML(m){const on=m.pk;if(on&&FAV_SAY[on])return `<div class="favok"><img src="${on==="coach"?faceSrc("coach"):faceSrc(on,FAV_SAY[on][0])}" alt=""><p><b>${esc(favName(on))}</b>${FAV_SAY[on][1]}</p></div>`;
  return `<div class="favg">${favList().map(id=>`<button data-act="favpick" data-v="${m.id}" data-k="${id}"><img src="${id==="coach"?faceSrc(id):faceSrc(id,"happy")}" alt=""><b>${esc(favName(id))}</b></button>`).join("")}</div>`;}
if(typeof evMailAct==="function"){const _a=evMailAct;evMailAct=function(m){if(!m||!PST_L[m.ev])return _a.apply(this,arguments);if(m.ev==="want")return wtbHTML(m);if(m.ev==="fav")return favHTML(m);
  if(m.ev==="dc")return `<div class="dclet"><ul><li>${PIC("g_giftbox")}${"礼物码"}</li><li>${PIC("env")}${"和其他玩家聊天"}</li><li>${PIC("p_medal")}${"常聊天就能升级身份"}</li></ul><a href="${GATE.url}" target="_blank" rel="noopener" data-act="dcgo" data-v="${m.id}">${"进入 Discord ▸"}</a></div>`;
  return `<button class="invlet" data-act="invopen" data-v="letter"><span>${["pal","gang","star"].map(o=>invWear("kati",o,64)).join("")}</span><b>${"看看信封 ▸"}</b></button>`;};}
if(typeof ACT!=="undefined"){const pick=(d,ev)=>{const m=(G&&G.mail||[]).find(x=>x.id===d.v);if(!m||m.ev!==ev||m.pk)return null;m.pk=d.k;m.done=true;popAt(PST_KEY[ev],Date.now());popT(ev+"_pick",ev==="want"?{pick:d.k,girl:m.girl,price:99}:{pick:d.k,met:favList().length});AU.sfx&&AU.sfx(d.k==="no"?"ui":"level");save();render();return m;};
  Object.assign(ACT,{dcgo:d=>{const m=(G&&G.mail||[]).find(x=>x.id===d.v);if(m)m.done=true;popT("discord_open",{from:"letter"});save();setTimeout(render,400);},wtbpick:d=>pick(d,"want"),favpick:d=>pick(d,"fav")});}
/* the two that open by themselves share one watch: only on a quiet camp page, and never both on the same day */
let popSit=null;
const popQuiet=()=>!(typeof G==="undefined"||!G||G.ended||G.trial||G.demo||UI.modal||UI.scene||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||UI.replay||UI.tab!=="home"||typeof onStage==="function"&&onStage()||(G.newsSeen&&G.newsSeen!==PATCH.id));
function fbTick(){if(!popQuiet())return;
  const w=gameWeek(G),now=Date.now();if(!popSit||popSit.s!==UI.slot||w<popSit.w)popSit={s:UI.slot,w};
  if(xnqOn()&&ccSnapReady()){ccSnapTake();G.flags.xshowQ=1;save();UI.modal={type:"xname"};render();popT("xcard_name_open");return;}
  if(w>=4&&xlcOn()&&ccSnapReady()&&thDay(popAt("mtm_xlast"))!==thDay(now)){if(popAt("mtm_xlast",now)===Infinity)return;xlcOpen();return;}
  if(w<6||w<popSit.w+2||now-fbLast()<7*POP_DAY||thDay(popAt("mtm_xlast"))===thDay(now))return;if(popAt("mtm_fbwk",now)===Infinity)return;fbOpen();popT("feedback_open",{from:"weekly"});}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{if(document.visibilityState==="visible")fbTick();}catch(e){}},5000);
if(typeof homeHTML==="function"){const _h=homeHTML;window.homeHTML=homeHTML=function(){return _h.apply(this,arguments).replace(/(<div class="cmenu" role="menu">)/,m=>m+`<button class="btn sm" data-act="fbpopen">${PIC("envo")} 发送反馈</button>`);};}
