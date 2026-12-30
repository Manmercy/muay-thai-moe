/* ================= v1.91.617 (Man, 31 Dec 2026, 01:09): "from New Year's Day to 30 January, fireworks over the camp at night, and everybody excited about them" =================
   Every January, by itself. The first three nights are the big ones, the first week is full, after that three short shows a night with a single one now and then in between.
   The shells are worked out from the clock alone, so both yards and the camp card show the same sky; they go off behind the hills and light the camp up for a moment.
   People leave what they are doing and come out to watch, hop when a big one opens, and talk about it. Fah does not care for a whole sky going off at once: she stands close to somebody and never hops at the finale.
   A tap on the night sky sends one up. pixel.js and campart.js ask nfSky, nfHop, nfTalk and nfKids; nothing runs outside January. */
const NF_TO=30;
const nfDay=()=>{const d=hnTh();return d.getUTCMonth()===0&&d.getUTCDate()<=NF_TO?d.getUTCDate():0;};
let nfD=0,nfDt=-1e9;const nfOn=()=>{const n=performance.now();if(n-nfDt>4000){nfDt=n;nfD=nfDay();}return nfD;};
/* when in the night: [from, to, how thick 0..1]; 1 = a finale */
const NF_SHOW={big:[[.06,.3,.6],[.3,.4,1],[.46,.72,.6],[.72,.94,1]],week:[[.07,.24,.55],[.24,.32,1],[.44,.58,.5],[.7,.8,.6],[.8,.92,1]],rest:[[.08,.2,.5],[.2,.26,1],[.42,.5,.5],[.68,.76,.55],[.76,.83,1]]};
const nfThick=ph=>{const d=nfOn();if(!d)return 0;for(const [a,b,k] of NF_SHOW[d<=3?"big":d<=7?"week":"rest"])if(ph>=a&&ph<b)return k;return ph>.03&&ph<.95?.2:0;}; /* between the shows one goes up every few seconds; nobody stops for those */
let nfNow=0,nfSeen=-1e9; /* what the camp picture is showing at this moment */
const nfLive=()=>nfNow>0&&performance.now()-nfSeen<600;
const NF_C=[["#ffc928","#fff3b0"],["#ff4f8b","#ffc4da"],["#3fc0ff","#d0f2ff"],["#6bec5e","#e0ffd0"],["#b478ff","#ead6ff"],["#ff7a2e","#ffdca0"],["#ff4a4a","#ffd9a0"]],NF_K=["round","round","ring","willow","round","heart","double","round"];
const NF_TAP=[];
/* one shell: e = ms since it left the ground. Little squares on the picture's own grid */
function nfShell(ctx,S,s,e,LIGHTS){const UPT=820,q=(X,Y,z,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(X*2)/2*S,Math.round(Y*2)/2*S,z*S,z*S);};
 if(e<UPT){const u=e/UPT,y=84+(s.y-84)*(1-Math.pow(1-u,2)),x=s.x+(1-u)*s.d;ctx.globalAlpha=1;q(x,y,1,"#fff6d0");ctx.globalAlpha=.55;q(x+(1-u)*.4,y+2,1,"#ffb347");ctx.globalAlpha=.25;q(x+(1-u)*.8,y+4.5,1,"#ff8a3a");return;}
 const wl=s.k==="willow",T=wl?2300:1500,u=(e-UPT)/T;if(u>=1)return;const R=s.r*(1-Math.pow(1-Math.min(1,u*1.25),3)),g=u*u*(wl?17:7),fl=u<.09?1-u/.09:0,al=1-Math.pow(u,2.2);
 if(LIGHTS)LIGHTS.push([s.x,s.y+g*.6,s.r*1.8+6,2.4*Math.min(1,al*2.2)+fl],[s.x,98,96,.4*(1-u)*(1-u)+fl*.3]);
 if(fl>0){ctx.globalAlpha=fl;q(s.x-2,s.y-2,4,"#ffffff");}
 const pt=(a,k,z,c,b)=>{ctx.globalAlpha=al*(b||1);q(s.x+Math.cos(a)*R*k,s.y+Math.sin(a)*R*k*.96+g,z,c);},tw=i=>u>.55&&(Math.floor(e/90)+i)%3===0;
 if(s.k==="heart"){for(let i=0;i<26;i++){const a=i/26*6.2832,hx=16*Math.pow(Math.sin(a),3)/16,hy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;if(tw(i))continue;ctx.globalAlpha=al;q(s.x+hx*R,s.y+hy*R+g,u<.55?2:1.5,i%4?s.c[0]:s.c[1]);ctx.globalAlpha=al*.8;q(s.x+hx*R*.66,s.y+hy*R*.66+g,1,s.c[0]);}return;}
 const n=s.k==="ring"?24:wl?18:22;for(let i=0;i<n;i++){const a=i/n*6.2832+s.a;if(tw(i))continue;if(wl){for(let j=0;j<4;j++){const v=Math.max(0,u-j*.05),r=s.r*(1-Math.pow(1-Math.min(1,v*1.25),3)),gg=v*v*17;ctx.globalAlpha=al*(1-j*.24);q(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r*.8+gg,j?1:1.5,j?"#ffb03a":"#ffe48a");}continue;}
  pt(a,1,u<.45?2:u<.75?1.5:1,i%3?s.c[0]:s.c[1]);if(u>.08&&u<.7)pt(a,.86,1,s.c[0],.6);/* a short tail */if(s.k!=="ring"){pt(a+.14,.64,u<.5?1.5:1,s.k==="double"?s.c2:s.c[0],.95);if(i%2)pt(a+.07,.34,1,s.c[1],.9);}else if(i%2)pt(a,.42,1.5,s.c[1],.9);}}
/* which shells are in the air at t; the same answer for every canvas */
function nfList(t,k){const GAP=230,L=[],n=Math.floor(t/GAP);for(let i=0;i<14;i++){const m=n-i,r=mulberry32((m*7919+13)>>>0),p=k>=1?.74:k*.4;if(r()>p)continue;const h=r()<.5?98+r()*98:176+r()*134;L.push([{x:h,y:15+r()*26,d:(r()-.5)*14,r:14+r()*(k>=1?13:9),a:r()*6.28,k:NF_K[Math.floor(r()*NF_K.length)],c:NF_C[Math.floor(r()*NF_C.length)],c2:NF_C[Math.floor(r()*NF_C.length)][0]},t-m*GAP]);}return L;}
function nfSky(ctx,S,t,LIGHTS,main){const calm=typeof ffCalm==="function"&&ffCalm(),k=nfThick(campPhase());if(main){nfSeen=performance.now();const big=k>.3?k:0;if(big&&!nfNow)nfGather();nfNow=big;}
 if(!k&&!NF_TAP.length)return;ctx.save();
 if(k&&calm){nfList(6000,.6).slice(0,4).forEach(([s],i)=>nfShell(ctx,S,s,1250,LIGHTS));}
 else if(k)for(const [s,e] of nfList(t,k)){nfShell(ctx,S,s,e,LIGHTS);if(main&&e>=820&&e<900)nfBoom(s,k);}
 for(let i=NF_TAP.length-1;i>=0;i--){const q=NF_TAP[i],e=performance.now()-q.t;if(e>3200)NF_TAP.splice(i,1);else nfShell(ctx,S,q,calm?1250:e+380,LIGHTS);}
 ctx.globalAlpha=1;ctx.restore();}
/* far-off thumps: never more than one in 1.6 s, only on the home page with nothing open */
FXN.nfboom=(D,t)=>{SV.n(D,t,"lowpass",210,.8,.13,.42);SV.o(D,t,"sine",74,.09,.01,.34,38);SV.n(D,t+.09,"highpass",5200,.5,.012,.5);};
let nfBt=0,nfBig=-1e9;function nfBoom(s,k){const n=performance.now();if(s.r>17)nfBig=Math.max(nfBig,n);if(n-nfBt<1600||UI.modal||UI.scene||UI.fight||UI.tab!=="home")return;nfBt=n;try{AU.sfx("nfboom");}catch(e){}}
/* the first shell: whoever is not in the ring stops and comes */
function nfGather(){for(const S of [CAMP_FB]){const t=performance.now();for(const id in S){const q=S[id];if(q&&q.act&&q.act!=="ring"&&q.act!=="go"&&q.act!=="sky"&&q.end>t+1600)q.end=t+300+hashStr(id)%1300;}}}
{const _c=fbChoose;fbChoose=function(G,p,t,L,POS,PPL,st,mood){if(mood!=="night"||L.shelter||!nfLive()||L.fbKey!=="art"||Math.random()>.85||p.f.injury)return _c.apply(this,arguments);
 const X=L.area?[86,150,128,16]:[122,166,138,24],FB=fbStore(L),mates=PPL.filter(q=>q.f.id!==p.f.id&&FB[q.f.id]&&FB[q.f.id].act==="sky"&&FB[q.f.id].at);
 st.act="sky";st.end=t+12000+Math.random()*9000;st.onTrack=false;st.with=null;st.here=false;
 /* Fah goes and stands next to somebody */
 if(p.f.id==="fah"&&mates.length){const m=FB[mates[Math.floor(Math.random()*mates.length)].f.id].at;st.at=[Math.max(20,m[0]-15),m[1]+1];return;}
 let b=null,bd=-1;for(let i=0;i<6;i++){const c=[X[0]+Math.random()*X[1],X[2]+Math.random()*X[3]],d=mates.reduce((a,q)=>Math.min(a,Math.abs(FB[q.f.id].at[0]-c[0])+Math.abs(FB[q.f.id].at[1]-c[1])),99);if(d>bd){bd=d;b=c;}}st.at=b;};}
/* hop: a second after a big one opens; everybody has her own moment. Ploy only when nobody could notice */
function nfHop(id,t){if(!nfLive()||ffCalm()||id==="fah"&&nfNow>=1)return 0;const q=CAMP_FB[id];if(q&&!(q.act==="sky"&&q.here))return 0;const P=id==="ploy"?9000:nfNow>=1?2100:3600,k=(t+hashStr(id)%5000)%P;return k<720?Math.abs(Math.sin(k/720*Math.PI*2))*(id==="ploy"?2.5:6):0;}
const nfCheer=t=>nfLive()&&(t%9000)<2600;
/* the little ones stay up on these nights: where the j-th child stands, or null */
function nfKids(j,t){if(!nfOn())return null;const x=[38,60,82,104,48,71][j%6]+(j>5?9:0),y=[136,143,138,145,153,155][j%6],h=ffCalm()||!nfLive()?0:Math.abs(Math.sin(t/150+j*1.7))*(((t+j*700)%2600)<1300?5:0);return {x,y:y-h,dy:Math.floor(t/(nfLive()?160:600)+j)%2};}
const NF_SAY=["烟花！","哇！","再来！","好漂亮！","快看！","爱心！","好大！","砰！"];
const CTALK_NF=[
 [["k","哇！！那朵比咱们的擂台还大！"],["c","可别想着跳起来踢它。"]],
 [["m","那朵粉色的，好像发糕呀~"],["k","说得我都饿了！"]],
 [["r","光比声音早两秒，大约七百米远。"],["f","就不能好好看吗！"]],
 [["f","法没捂耳朵！只是在理头发。"],["p","……可以站我旁边。"]],
 [["p","……挺美的。"],["k","珀洛伊姐姐笑了！我看见了！"],["p","只是光太刺眼。"]],
 [["s","师傅！烟花！烟花！"],["c","看见了，我又不瞎。"]],
 [["c","烟花好看，是因为一次就拼尽全力。"],["r","照这个打法，第一回合就没力气了。"]],
 [["m","可以许愿吗？"],["r","许愿是对着流星的。"],["m","那就许两次愿~"]],
 [["k","下一朵肯定是红色！"],["f","明明是金色！"],["p","……绿色。"]],
 [["d","（钻到擂台底下）"],["m","没事的，茉莉在这儿。"]],
 [["s","刚才那个是爱心！看见没！"]],
 [["f","一下子全响了……谁都行，拉住法的袖子。"],["m","抓住啦~"]],
 [["f","拿来！只要知道什么时候响，法自己点都行。"],["c","不用！站着看就行。"]],
 [["k","经理，点一下天空试试！"]],
 [["r","今晚我已经数到三十七朵了。"],["k","琳，可以喘口气的！"]],
 [["p","跟踢靶的声音一样。"],["c","那明天就踢出这么响的声音来。"]],
 [["t","妾身那时候只有油灯。……这个更好。"]],
 [["b","相机在房间里……算了，用眼睛看就够了。"]],
 [["B","真的好美呀！"],["k","拜布跳得比烟花还高！"]],
 [["T","哎呀，太美了！再来一朵！"]],
 [["A","No camera tonight. 我想亲眼看。"]],
 [["C","在海边能看到两朵。水里还有一朵。"]]];
const CTALK_NF1=[[["k","新年快乐——！"],["s","新年快乐！"]],[["m","新年啦！谁还没抱过茉莉呀~"],["f","队排这么长！？"]],[["c","新的一年，愿大家都不受伤。"],["r","我已经记成第一条目标了。"]]];
const CTALK_NFP=[[["p","今年的生日……还有烟花。"],["c","谁放的？不知道，跟我没关系。"]]];
const nfTalk=mood=>mood==="night"&&nfLive()?CTALK_NF.concat(nfOn()<=3?[...CTALK_NF1,...CTALK_NF1]:[],nfOn()===1?[...CTALK_NFP,...CTALK_NFP]:[]):null;
const NF_W={kati:["哇，快看！","再来一下！"],mali:["好漂亮呀~","哇！"],rin:["第三十八朵。","很美。……不用计算。"],ploy:["……嗯，好看。"],fah:["法才没有吓到！","就站这儿，别动。"],c:["嗯，挺漂亮。"],d:["汪！？"]};
{const _w=ctWord;ctWord=function(id){const W=nfLive()&&NF_W[id];return W&&Math.random()<.65?W[Math.floor(Math.random()*W.length)]:_w.apply(this,arguments);};}
/* a tap on the night sky */
document.addEventListener("click",e=>{const cv=e.target&&e.target.closest&&e.target.closest('canvas.campcv[data-act="campmenu"]');if(!cv||!nfOn()||cv.__caMood!=="night"||UI.modal||UI.scene||UI.campMenu||typeof G==="undefined"||!G)return;
 const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*320,y=(e.clientY-r.top)/r.height*180;if(y>58||x<88)return;e.stopPropagation();e.preventDefault();
 const n=performance.now();if(NF_TAP.length>7)NF_TAP.shift();NF_TAP.push({t:n,x,y:Math.max(10,Math.min(44,y)),d:(Math.random()-.5)*8,r:16+Math.random()*9,a:Math.random()*6.28,k:NF_K[Math.floor(Math.random()*NF_K.length)],c:NF_C[Math.floor(Math.random()*NF_C.length)],c2:"#ffffff"});nfSeen=n;
 AU.resume();AU.sfx("hypop");if(typeof buzz==="function")buzz(8);if(!nfTap1){nfTap1=1;try{MTM_STATS.track("nyfw_tap",{day:nfOn()});}catch(x2){}}if(typeof startLoops==="function"&&ffCalm())startLoops();},true);
let nfTap1=0;
