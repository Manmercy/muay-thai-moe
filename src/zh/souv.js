/* ================= v1.91.567 (Man, 28 Dec 2026): "how should the souvenir system work — do they come up in the wheel? should they be more special than ordinary gifts: a longer talk, a bonus, but limited in number?" → "make it" =================
   · the wheel stays as it is; beside its three cards lies a gold one, always there, because it was already paid for on the road
   · the shop sells one of each piece per trip, and each girl takes each piece once
   · giving one is a small scene about that province: if she was on that trip she tells it back, if not she asks to come along — and a promise can be kept on the next trip
   · the bonus is not strength: the piece goes on a shelf in the travel book, and a full region puts one keepsake up in the camp picture */
const svLeft=(G,id)=>SOUV_IDS.filter(k=>((G.souv||{})[k]||0)>0&&!((G.F[id]&&G.F[id].giftC)||{})[k]);
const svPlace=k=>GIFTS[k].pv&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[GIFTS[k].pv]?ROAD_DEST[GIFTS[k].pv].name:SOUV_RN[GIFTS[k].souv];
const svPic=(k,s)=>(typeof rtImg==="function"&&rtImg("sv_"+k,s||2))||PIC("g_giftbox");
/* was she on a trip there? kept from now on; older saves read the trip photos */
function svWent(G,k,id){const R=G.region||{},it=GIFTS[k],D=typeof ROAD_DEST!=="undefined"?ROAD_DEST:{},L=it.pv?[it.pv]:Object.keys(D).filter(d=>D[d].r===it.souv);return L.some(d=>((R.went||{})[d]||{})[id]||(((R.photos||{})[d]||{}).P||[]).some(p=>p[0]===id));}
const svHome=(k,id)=>typeof RG_CID0!=="undefined"&&RG_CID0[GIFTS[k].souv]===id;
/* the best one for her first: her favourite, then a place she has been to, then the dearer one */
const svSort=(G,id)=>svLeft(G,id).sort((a,b)=>(giftTier(id,b)==="love")-(giftTier(id,a)==="love")||svWent(G,b,id)-svWent(G,a,id)||GIFTS[b].price-GIFTS[a].price);
function svGoldHTML(id){const L=svSort(G,id);if(!L.length)return "";const n=L.length,i=((UI.svI||0)%n+n)%n,k=L[i];
  return `<div class="svg"><button class="svgb" data-act="svgive" data-id="${id}" data-v="${k}"><span class="svga">${svPic(k,2)}</span><span class="svgt"><small>特产：${esc(svPlace(k))}</small><b>${esc(GIFTS[k].name)}</b></span><em>送这件</em></button>${n>1?`<button class="svgn" data-act="svnext" aria-label="换一件">${i+1}/${n}<i>▸</i></button>`:""}</div>`;}
ACT.svnext=d=>{UI.svI=(UI.svI||0)+1;AU.sfx("ui");const e=document.querySelector(".svg"),M=UI.modal;if(!e||!M||!M.id){render();return;}e.outerHTML=svGoldHTML(M.id);const a=document.querySelector(".svga");if(a&&typeof mcAnim==="function"&&!bnCalm())mcAnim(a,[{scale:".7"},{scale:"1.18",offset:.5},{scale:"1"}],{duration:220,easing:"ease-out"});};
ACT.svgive=d=>{const M=UI.modal;if(!M||M.busy)return;const b=document.querySelector(".svga"),p=document.querySelector(".grhub");M.st="still";if(!b||!p||!b.animate||JUICE_RM()){ACT.give(d);return;}M.busy=1;AU.sfx("whup");buzz(14);
  const r=b.getBoundingClientRect(),q=p.getBoundingClientRect(),x=document.createElement("i");x.className="grfly";x.innerHTML=svPic(d.v,3);document.body.appendChild(x);b.style.visibility="hidden";const X=r.left+r.width/2-32,Y=r.top+r.height/2-32,TX=q.left+q.width/2-32,TY=q.bottom-34;
  x.animate([{transform:`translate(${X}px,${Y}px) scale(1)`},{transform:`translate(${X}px,${Y-26}px) scale(1.5)`,offset:.3},{transform:`translate(${(X+TX)/2}px,${Math.min(Y,TY)-30}px) scale(1.3) rotate(10deg)`,offset:.68},{transform:`translate(${TX}px,${TY}px) scale(.8)`}],{duration:680,easing:"steps(26)",fill:"both"}).onfinish=()=>{x.remove();p.classList.add("hop");AU.sfx("gift");AU.sfx("grrare");grConf(q.left+q.width/2,q.top+q.height*.5,20);setTimeout(()=>{if(UI.modal===M)ACT.give(d);},430);};};
/* ---------- the scene ---------- */
const SV_O={n_umbrella:"一根根伞骨撑开，油和桑皮纸的味道还很新，花是一笔画成的",n_jok:"布展开铺满整张桌子，裙边织得细到看不见线",i_pillow:"三角枕大得要双手抱，提花一排排整整齐齐",i_praewa:"深红的丝绸随光变幻，卖家说这块织了三个月",
 c_khon:"巴掌大的孔剧面具，眼神却和真的一样凶",c_bencharong:"五彩小杯，轻轻一敲，声音清脆得像第一回合的钟声",s_talung:"举到灯前，皮影就在墙上跳起舞来",s_pearl:"天鹅绒盒里排着珍珠，没有两颗颜色相同",
 p_chiangrai:"一打开袋子，美斯乐的茶香就飘到了擂台边",p_nan:"布上的流水纹随手晃动，像楠河在里面流淌",p_uttaradit:"整串兰撒果还带着叶子，卖的人叮嘱千万别咬籽",p_lampang:"一只碗裹了七层报纸，里面的公鸡依然昂首挺胸",
 p_udon:"叠得整齐的紫色提花布，还附着一张写有织工名字的纸条",p_khonkaen:"蕉叶包着的香肠还热着，丹师傅已经第三次路过了",p_buriram:"火山土染的布，红褐色，像刚下过雨的泥地擂台",p_ubon:"缩小版的守夏节蜡烛，雕得太精细，没人舍得点",
 p_lopburi:"这个猴子钥匙扣手里拿着香蕉，长得跟抢走游客眼镜的那只一模一样。",p_suphan:"一整盒松软的梨糕，手指一按就陷下去。丹师傅说他只尝一个角",p_phetchaburi:"这盘蛋奶糕烤得刚好，满屋都是炸红葱的香味",p_chanthaburi:"宝石小得像米粒，可阳光一照，整个屋子都安静了",
 p_chumphon:"一小把美人指蕉，放在拳套旁边像玩具",p_surat:"裹着泥的猜耶咸蛋，大家一起敲了好一阵",p_nakhonsi:"乌黑发亮的乌银器，银纹清晰得能照出自己的脸",p_songkhla:"一大袋鱼片，打开不到一分钟就少了一半"};
/* w = she was there · n = she was not · y = he promises to take her · p = he shows her the pictures instead · k = the promise is kept */
const SV_G={
 kati:{g:"给我的吗！我要放在每天都看得到的地方！",w:["在{c}我从这家店门口走过三次，不敢说想要。经理看到了吗？","在{c}下车时的味道我还记得。那天腿直发抖，可是特别开心"],n:["{c}怎么样？那天我绕着拳馆跑步，偷偷想着大家到哪儿了","{c}我只在巷口饭馆的电视里见过"],y:"真的吗！那我从今天起就把包收拾好！",p:"哇…可以慢慢看吗？这张我能贴在拳套箱旁边吗？",k:"我真的来了！这个包从经理说的那天起就收拾好了！"},
 mali:{g:"特产~！可以现在就打开吗？茉莉等不及了",w:["在{c}茉莉砍价砍到老板多送两个，记得吗？老板还要了茉莉的电话呢~","茉莉把在{c}的照片发给妈妈，妈妈说茉莉胖了…妈妈好坏！"],n:["那天茉莉看家，煮了一大锅咖喱等大家，结果你们回来全睡着了","{c}有早市吗~ 茉莉想逛遍每个府的市场"],y:"约好了哦~ 茉莉要记在咖喱食谱旁边，绝对忘不了！",p:"哎呀，怎么拍的全是吃的，茉莉都饿了~",k:"到啦~！经理真的没忘！点心茉莉请客，不许推辞！"},
 rin:{g:"这是你自己一路背回来的吗…分量不轻呢。谢谢",w:["在{c}我们晚了十二分钟出发，原来是你在挑这个…可以原谅","{c}之行我记了四页。最后一页与拳无关，你不许看"],n:["我在地图上跟着你们。那个点在{c}停了三个小时，我猜是去吃饭了","{c}的资料我都有：人口、气温、拳场…但我没去过"],y:"已经记下了。日期、时间，还有你说的每一个字",p:"十四张照片，九张糊了。…但你笑得最清楚的那张，请让我留着",k:"如约而至。我预留了三成你会忘记的可能…很高兴算错了"},
 ploy:{g:"给我的？…很少有人给我买特产。谢谢",w:["在{c}有个小孩找我合影，你就站在那儿替我拿包拿了好久，一句怨言都没有","在{c}那晚我睡得很沉。平时赛前我从来睡不着"],n:["以前我去过{c}两次，只见过酒店和擂台，没见过那座城","那天拳馆好安静，我不习惯"],y:"我不太信别人的承诺…但你的，我试试看",p:"每张都拍歪了…再看一次，刚才那张",k:"你真的带我来了…走慢点，我想把这座城看全"},
 fah:{g:"特产啊！也…不是很想要啦，不过既然都买了！",w:["去{c}那天珐坐在最前面，记得吗！等发现地图拿反了，都快到了","还记得在{c}吗，我和狗赛跑输了…别告诉别人！"],n:["你们去{c}玩，把我丢给丹师傅！你知道他打呼噜吗！","{c}啊…我也想去的，只是没说"],y:"你说的哦！不许反悔！前座我预定了！",p:"这张大家全闭着眼，哈哈哈！有我在会更帅！",k:"看吧！你守约了！我早就知道…从一开始就知道！"},
 baibua:{g:"真的是给我的吗…让我先拿着，还舍不得拆",w:["去{c}时我走在最后面，经理回头看了好多次，我都数着呢","在{c}有人问我和谁来的，我说和拳馆一起来的。…那是第一次"],n:["我没去过{c}。妈妈说路远，可是大家一起去，应该就不远了","那天我给大家的花浇了水，经理的那盆已经开花了"],y:"嗯…我等。我很会等的",p:"照片里经理旁边正好空着一个位置…我看到了哦",k:"到了呢…那张照片里空着的位置，这次我自己站进去",h:"这是我家乡的…经理去了那么远还想着我"},
 tabtim:{g:"哇，特产！比起礼物我更喜欢特产！",w:["去{c}的路上我唱莫兰唱到嗓子都哑了，经理还点歌呢，记得不！","在{c}我一个人吃了四盘，经理付钱时脸都白了，哈哈哈"],n:["{c}有凉拌肉末吗？没有的话我自己去开店！","那天我一个人练踢腿，寂寞得跑去跟鸡聊天"],y:"真的？！我先去告诉我爸，他会让我们带上臭鱼酱！",p:"哇，真好看！不过有我在里面会更好看！",k:"到啦！经理说到做到，真的！我就喜欢这种人！",h:"正宗我家乡的！经理挑得跟伊善人一样在行！"},
 alicia:{g:"特产？…大多数人都送我花。这个好多了",w:["在{c}没有一个人找我签名… it was the best day.","在{c}那晚，我和你们一起吃路边摊。我的经纪人打了六个电话，我没接"],n:["我去过{c}两个小时，拍完广告就走。其实还没真正去过","大家从{c}回来，都在笑同一件事。我不知道是什么事"],y:"Promise? …我不会让任何人写进行程表。这是我一个人的",p:"没有一个人看镜头…这种照片，我一张都没有",k:"你记得…没人提醒，行程表上也没有，你却记得",h:"这是我家那边的东西，可从来没人买给我… thank you."},
 chaba:{g:"…给我的？重吗？我自己拿",w:["从{c}回来的路上，大家都睡了。……我醒着陪你","{c}风很大，我喜欢"],n:["{c}我没去。…不是抱怨，只是说一声","{c}有海吗？没有…也可以去"],y:"…嗯，我信",p:"…这张照片，给我",k:"…真的来了。我很高兴。只说一次",h:"我家乡的东西…经理一路拿过来的吗"}};
const svKeep={north:"博桑大纸伞",isan:"提花三角枕凉榻",central:"孔剧面具拱门",south:"皮影戏幕布"},SV_SETN=r=>SOUV_IDS.filter(k=>GIFTS[k].souv===r);
const svGiver=(G,k)=>{const L=Object.values(G.F).filter(f=>f.giftC&&f.giftC[k]).sort((a,b)=>((a.giftL||{})[k]||0)-((b.giftL||{})[k]||0));return L.length?L[0].id:null;};
const svHave=(G,r)=>SV_SETN(r).filter(k=>svGiver(G,k)).length;
const svFx=(id,n)=>`${"亲密度"} +${n}`;
function svScene(id,res){const f=G.F[id],k=res.g,it=GIFTS[k],V=SV_G[id],c=svPlace(k),h=[...k+id].reduce((s,x)=>(s*31+x.charCodeAt(0))>>>0,7),mood=res.t==="love"?"flustered":"happy",went=svWent(G,k,id),home=svHome(k,id),L=x=>x.replace(/\{c\}/g,c),r=it.souv,have=svHave(G,r),all=SV_SETN(r).length;
  const say=(t,m)=>({n:id,f:m||mood,l:"casual",t}),st=[{n:"nar",t:SV_O[k]||`${it.name} · ${c}`},say((res.t==="love"&&SOUV_TALK[id]&&SOUV_TALK[id][k])||V.g)];
  if(home&&V.h)st.push(say(V.h,"flustered"));else st.push(say(L((went?V.w:V.n)[h%2]),"happy"));
  if(!went&&!home&&!(G.svPr&&G.svPr[id]))st.push({n:"nar",t:"怎么回答她？",choice:[{t:`下次一起去吧 (${"真的带她去的话"} ${svFx(id,4)})`,fx:G2=>{(G2.svPr=G2.svPr||{})[id]={r,w:gameWeek(G2)};},then:[say(V.y,"flustered")]},{t:`给你看照片 (${svFx(id,1)})`,fx:G2=>add(G2,id,"bond",1),then:[say(V.p,"happy")]}]});
  st.push({n:"nar",t:`${res.gain>0?`${svFx(id,res.gain)} · `:""}已放上旅行手册的架子 · ${SOUV_RN[r]} ${have}/${all}`});
  if(have>=all&&!(G.svSet||{})[r]){(G.svSet=G.svSet||{})[r]=gameWeek(G);save();st.push({n:"nar",t:`伴手礼${SOUV_RN[r]}集齐了！全馆一起动手摆好${svKeep[r]}已摆在拳馆院子里`});}
  playScene(st,()=>{AU.startMusic("hub");render();},{bg:f.camp==="player"?"gym":"cafe",look:"casual"});}
{const _s=giftScene;giftScene=function(id,res){try{if(res&&GIFTS[res.g]&&GIFTS[res.g].souv&&SV_G[id])return svScene(id,res);}catch(e){console.warn("souv",e);}return _s.apply(this,arguments);};
 const _g=giveGift;giveGift=function(g,id,k){const f=g.F[id];if(GIFTS[k]&&GIFTS[k].souv&&f&&(f.giftC||{})[k])return null;return _g.apply(this,arguments);};}
/* on the road: who came along is written down, and a promise is kept on the first evening */
function svTrip(G,T){const R=G.region;if(!R||!T||!T.dest)return;const W=(R.went=R.went||{})[T.dest]=(R.went[T.dest]||{});for(const f of roadRiders(G))W[f.id]=1;}
function svKept(G,T){const P=G.svPr,D=ROAD_DEST[T.dest];if(!P||!D)return [];const id=Object.keys(P).find(x=>P[x]&&P[x].r===D.r&&SV_G[x]&&roadRiders(G).some(f=>f.id===x));if(!id)return [];
  return [{inject:G2=>{if(!G2.svPr||!G2.svPr[id])return [];delete G2.svPr[id];add(G2,id,"bond",4);G2.F[id].morale=Math.min(100,(G2.F[id].morale||0)+6);return [{n:id,f:"flustered",l:"casual",t:SV_G[id].k},{n:"nar",t:`兑现了约定：${G2.F[id].name}完成 · ${svFx(id,4)} · 士气 +6`}];}}];}
/* ---------- the shelf in the travel book ---------- */
function svShelf(r){const L=SV_SETN(r),n=svHave(G,r),done=n>=L.length;return `<h3 class="s">${"特产架"} ${n}/${L.length}</h3><div class="svsh">${L.map(k=>{const w=svGiver(G,k),bag=(G.souv||{})[k]>0;return `<span class="${w?"on":bag?"bag":""}">${svPic(k,2)}${w?`<img src="${faceSrc(w,"happy","casual")}" alt="">`:""}<small>${w||bag?esc(GIFTS[k].name):"???"}</small></span>`;}).join("")}</div><p class="svp${done?" ok":""}">${done?`${"已获得"}: ${svKeep[r]}`:`${"集齐一套"} ▸ ${svKeep[r]}${"会摆进拳馆"}`}</p>`;}
/* ---------- the four keepsakes in the camp picture: drawn in half-unit pixels, one per finished region ---------- */
const SV_CAMP={
 north:[205,149,[[".......rr.......","....rrRRRRrr....","..rrRRyRRyRRrr..",".rRRyRRRRRRyRRr.","rRRRRRRyyRRRRRRr","kkrkkrkkkkrkkrkk",".......bb.......",".......bb.......",".......bb.......",".......bb.......",".......bb.......",".......bb.......",".......bb.......",".......bb.......",".......bb.......","......BBBB......"]]],
 isan:[268,147,[["..........rr......",".........rRRr.....","........rRyyRr....",".......rRyRRyRr...","......rRyRRRRyRr..",".....rRRRyyyyRRRr.","NNNNNNNNNNNNNNNNNN","NBnBnBnBnBnBnBnBBN","NNNNNNNNNNNNNNNNNN",".kk............kk.",".kk............kk."]]],
 central:[183,132,[["......yy......",".....yYYy.....","....yYYYYy....","...yyyyyyyy...","..gGGGGGGGGg..","..gGwwGGwwGg..","..gGwkGGkwGg..","..gGGGGGGGGg..","..gGrrrrrrGg..","...gGwwwwGg...","....gggggg....","......bb......","......bb......",".....bbbb.....","....RRRRRR....","....yRRRRy...."]]],
 south:[237,148,[["bbbbbbbbbbbbbbbbbb","bWWWWWWWWWWWWWWWWb","bWWWkkWWWWWWkkkWWb","bWWkkkkWWWWkkkWWWb","bWWWkkWkWWkWkkWWWb","bWWkkkkWWWWkkkkWWb","bWWWkkWWWWWWkkWWWb","bWWWkWkWWWWkWkWWWb","bWWWkWkWWWWkWkWWWb","bWWWWWWWWWWWWWWWWb","bbbbbbbbbbbbbbbbbb",".bb............bb.",".bb............bb.",".bb............bb."]]]};
const SV_CC={r:"#a81f34",R:"#e23b4e",y:"#ffd34d",Y:"#fff0a8",k:"#2a1626",b:"#8a5a34",B:"#5a3820",N:"#5a3820",n:"#c98a4a",g:"#1f6a42",G:"#3fae62",w:"#fff6e4",W:"#ffe2a0"};
function svCampAdd(L,S,ctx,t){const K=G&&G.svSet||{},all=typeof window!=="undefined"&&window.__svAll;for(const r in SV_CAMP){if(!K[r]&&!all)continue;const [x,bot,[M]]=SV_CAMP[r],h=M.length;L.push({y:bot-1,f:()=>{caShadow(ctx,S,x,bot,M[0].length);M.forEach((row,j)=>{for(let i=0;i<row.length;){const c=row[i];let n=1;while(row[i+n]===c)n++;if(c!=="."){ctx.fillStyle=SV_CC[c]||"#000";ctx.fillRect(Math.round((x+i)*S),Math.round((bot-h+j)*S),Math.round(n*S),Math.ceil(S));}i+=n;}});
  if(r==="south"&&Math.floor(t/700)%2){ctx.fillStyle="rgba(255,190,90,.22)";ctx.fillRect(Math.round((x+1)*S),Math.round((bot-h+1)*S),16*S,9*S);}}});}}
{const _y=campYard;campYard=function(ctx,g,t,S,P,L){try{if(g&&!L.area&&(g.svSet||window.__svAll)){L.extra=L.extra||[];svCampAdd(L.extra,S,ctx,t);}}catch(e){}return _y.apply(this,arguments);};}
