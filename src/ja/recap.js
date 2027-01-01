/* ================= v1.91.617 (Man, 31 Dec 2026, 01:09): "on New Year's Day, a recap of everything you have played, fun to look at, in the spirit of Spotify's; and you can open it any time from Settings" =================
   Ten full-screen pages at the most, a tap goes on. Every number is counted from this save (G.ms, G.cal, G.cards, G.honors); a page with nothing to tell is left out, and nothing is guessed.
   The last page is one picture to save or share. Opens from the New Year greeting, once by itself in the first week of January (evpop.js), and from Settings whenever wanted. */
const WR={el:null,L:[],i:0,D:null,t0:0,url:null,from:""};
const WR_COL={kati:["#d92f45","#8e1428"],mali:["#2f74e0","#123c8c"],rin:["#2f9a55","#12522c"],ploy:["#7a3fd0","#3a1672"],fah:["#d98a12","#7c4304"],prod_B:["#3f6f8e","#17364c"],pailin:["#2f3f9a","#121a52"],baibua:["#d9558f","#80204e"],tabtim:["#c8442a","#701c0c"],alicia:["#2f9ac0","#0f4f6c"],chaba:["#128a7c","#064a44"]};
const WR_LINE={kati:"全試合、覚えててくれたんですか？…わたしもです。リングの横にいてくれた回、ぜんぶ。",mali:"このページがいちばんきれいです！お皿を洗うときに見ますね～。",rin:"数字は確認しました。全部正しいです。…これも。",ploy:"…見すぎ。次のページに行きなさい。",fah:"べ、別に嬉しくないし！スクショ撮ってるだけ！",
 prod_B:"一番？…誰かの一番になったの、初めて。",pailin:"このページのデータは正しい。再確認は不要。",baibua:"わたし…？このページ、ずっと消さへんからね。",tabtim:"えっ、うち！？今日のごはん、うちがおごるで！",alicia:"このページは編集なしで。このままが好きです。",chaba:"…うん。いい。"};
/* what kind of manager: each habit against how long the camp has been open; the strongest one wins */
const WR_TYPE=[["ko","ガンガン攻める型","早く終わって早く帰れる。ワシは好きじゃ。","",D=>D.kos/D.weeks/.2,D=>`KO勝ち ${D.kos}回`],
 ["love","気くばり型","誰が何を好きか全部覚えとる。ワシでも覚えとらんのに。","",D=>(D.talk+D.gifts)/D.weeks/1.3,D=>`いっしょに過ごした回数 ${D.talk}回`],
 ["card","コレクター型","「これが最後の一枚」って、もう十回は聞いたぞ。","",D=>D.cards.length/D.weeks/.75,D=>`アルバムのカード ${D.cards.length}`],
 ["train","猛練習型","ワシの休養表は、ただの壁飾りか？","",D=>D.train/D.weeks/3.2,D=>`練習 ${D.train}回`],
 ["deco","ジム飾り型","新しい門が先で、電気代は後じゃと？","",D=>D.deco/D.weeks/45e2,D=>`ジムの飾りに ${fmt(D.deco)}`],
 ["merit","徳積み","お布施が先、パンチは後。それでよい。","",D=>D.merit/D.weeks/.14,D=>`徳を積んだ回数 ${D.merit}回`],
 ["under","大物食い型","不利になるほど目が輝く。ワシの心臓がもたん。","",D=>D.upsets/D.weeks/.14,D=>`格上に勝利 ${D.upsets}回`],
 ["calm","どっしり型","ゆっくりでも、止まらんかった。それがいちばんじゃ。","",()=>.8,D=>`いっしょに ${D.weeks}週`]];
const wrOK=G=>!!G&&!G.casual&&!G.trial&&!G.demo&&!G.noCoach&&gameWeek(G)>=4&&((G.cal||[]).length>0||((G.ms||{}).fights||0)>0);
const wrYear=()=>{const d=hnTh();return d.getUTCFullYear()-(d.getUTCMonth()===0?1:0);},wrYr=()=>wrYear()+(CUR_LANG==="th"?543:0);
const wrT=(n,o)=>{try{MTM_STATS.track(n,o||{});}catch(e){}};
function wrData(G){const M=G.ms||{},C=(G.cal||[]).filter(x=>x&&x.a&&x.res),n=k=>C.filter(x=>x.res===k).length,ko=x=>x.res==="W"&&/KO|น็อก/.test(x.type||""),D={weeks:Math.max(1,gameWeek(G)-1)};
 D.fights=Math.max(M.fights||0,C.length);D.w=Math.max(M.wins||0,n("W"));D.d=n("D");D.l=Math.max(0,D.fights-D.w-D.d);D.kos=Math.max(M.kos||0,C.filter(ko).length);D.landed=M.landed||0;D.train=M.train||0;D.upsets=M.upsets||0;D.merit=M.merit||0;D.talk=(M.chats||0)+(M.hangs||0);
 D.earned=Math.round(Math.max(M.earned||0,M.pay||0,C.reduce((s,x)=>s+(+x.pay||0),0)));D.best=C.reduce((a,x)=>(+x.pay||0)>(a?+a.pay:0)?x:a,null);D.honors=(G.honors||[]).length;D.pulls=G.pulls||0;D.deco=G.decorSpent||0;
 /* who fought most */
 const F={};for(const x of C){const q=F[x.a]=F[x.a]||{n:0,w:0,k:0};q.n++;if(x.res==="W")q.w++;if(ko(x))q.k++;}for(const id in M.f||{}){const m=M.f[id],q=F[id]=F[id]||{n:0,w:0,k:0};q.n=Math.max(q.n,m.fights||0);q.w=Math.max(q.w,m.wins||0);q.k=Math.max(q.k,m.kos||0);}
 D.star=Object.keys(F).filter(id=>G.F[id]&&G.F[id].camp==="player"&&F[id].n).sort((a,b)=>F[b].n-F[a].n||F[b].w-F[a].w)[0]||null;D.sf=D.star?F[D.star]:null;
 /* who we met most */
 const R={};for(const x of C){const q=R[x.b]=R[x.b]||{id:x.b,nm:(G.F[x.b]||{}).name||x.bn,n:0,w:0,l:0,a:{}};q.n++;if(x.res==="W")q.w++;if(x.res==="L")q.l++;q.a[x.a]=(q.a[x.a]||0)+1;}D.riv=Object.values(R).filter(q=>q.n>1&&q.nm).sort((a,b)=>b.n-a.n||b.l-a.l)[0]||null;if(D.riv)D.riv.me=Object.keys(D.riv.a).filter(id=>G.F[id]).sort((a,b)=>D.riv.a[b]-D.riv.a[a])[0]||D.star;
 const bd=f=>(f.bond||0)+(f.bondX||0);D.love=Object.keys(WR_LINE).filter(id=>G.F[id]&&(G.F[id].camp==="player"||G.F[id].met)&&bd(G.F[id])>0).sort((a,b)=>bd(G.F[b])-bd(G.F[a]))[0]||"kati";D.gifts=Object.values(G.F).reduce((s,f)=>s+(f.giftTot||0),0);D.lg=G.F[D.love].giftTot||0;
 const RK={SSR:0,SR:1,R:2,N:3};D.cards=Object.keys(G.cards||{}).filter(k=>CARDS[k]).sort((a,b)=>(RK[CARDS[a].r]??4)-(RK[CARDS[b].r]??4)||((G.cards[b].lv||1)-(G.cards[a].lv||1)));
 D.type=WR_TYPE.map(T=>[T,T[4](D)||0]).sort((a,b)=>b[1]-a[1])[0][0];
 /* one square per week: 3 a win, 2 a draw, 1 a loss, 0 training */
 D.grid=new Uint8Array(D.weeks);for(const x of C){const i=Math.max(0,Math.min(D.weeks-1,(x.absWeek||1)-1)),v=x.res==="W"?3:x.res==="D"?2:1;D.grid[i]=Math.max(D.grid[i],v);}return D;}
/* ---------- pictures ---------- */
const wrArt=(id,fl)=>id==="prod_B"?fl?"npc_baiyok_casual_flustered":"npc_baiyok_white_happy":id==="coach"?"coach":fl?id+"_casual_flustered":id+"_fight_happy";
const wrCx=f=>(typeof STANDFIT!=="undefined"&&(STANDFIT[f]||STANDFIT[f.replace(/^npc_baiyok_(white|black)_.*/,"npc_baiyok_black")])||[])[2]||.5;
const wrPic=(id,fl)=>{if(!WR_LINE[id]&&id!=="coach")return wrSpr(id,"win",240);const f=wrArt(id,fl),src=`src="${ASSET}${f}.webp" style="--x:${-wrCx(f)*100}%"`;return `<div class="wr-p"><img ${src} alt=""></div>`;};
const wrSpr=(id,mode,px,cl)=>`<canvas class="wr-spr ${cl||""}" width="${px*2}" height="${px*2}" style="width:${px}px;height:${px}px" data-sprite="${id}" data-mode="${mode}" data-live="1" aria-hidden="true"></canvas>`;
const wrN=(n,m)=>`<b class="wr-n" data-n="${n}"${m?' data-m="1"':""}>${m?fmt(0):0}</b>`;
/* ---------- the pages ---------- */
function wrPages(G,D){const P=[],T=["kati","mali","rin","ploy","fah"].filter(id=>G.F[id]&&G.F[id].camp==="player"),nm=id=>esc(ccNm(G.F[id])),add=(k,c,ink,t,a)=>P.push({k,c,ink,t,a}),wr=D.fights?D.w/D.fights:0;
 const night=`style="background-image:url(${ASSET}bg_newyear.webp)"`;
 add("in",["#1a1450","#0b0a24"],"#fff",`<p class="wr-u">シリチャイジム</p><h2 class="wr-u">ふりかえり ${wrYr()}</h2><p class="wr-u wr-m">最初の日から、今夜まで</p>`,`<div class="wr-night" ${night}><canvas class="hy-fw" width="180" height="200"></canvas><div class="wr-row">${T.map(id=>wrSpr(id,"win",118)).join("")}</div></div>`);
 add("wk",["#ffc93d","#ff9d2e"],"#2a1405",`<p class="wr-u">いっしょに過ごした時間</p><h2 class="wr-big wr-u">${wrN(D.weeks)}<small>週間</small></h2>${D.train?`<p class="wr-u wr-m">練習した回数 ${D.train.toLocaleString("en-US")}回</p>`:""}`,`<canvas class="wr-grid" aria-hidden="true"></canvas><p class="wr-key"><i style="background:#1f9d55"></i>勝ち<i style="background:#d92f45"></i>負け<i style="background:#fff3c4"></i>練習</p>`);
 add("fi",["#e0384c","#9c1230"],"#fff",`<p class="wr-u">リングに上がった回数</p><h2 class="wr-big wr-u">${wrN(D.fights)}<small>試合</small></h2><div class="wr-vs wr-u"><span style="flex:${Math.max(.12,wr)}"><b>${D.w}</b>勝</span><span class="l" style="flex:${Math.max(.12,1-wr)}"><b>${D.l}</b>敗</span></div><p class="wr-u wr-m">${wr>=.75?"相手が「階級を変えたい」と言い始めた。":D.w>D.l?"勝ち越し。コーチがこっそり笑った。":D.w===D.l?"ちょうど五分。次の試合で決まる。":"負けは多い。でも練習は休まなかった。"}</p>`,`<div class="wr-hit">${wrSpr(D.star||"kati","punch",320)}<i></i></div>${D.kos?`<p class="wr-tag wr-u">KO ${D.kos}${D.landed?` · ヒット ${D.landed.toLocaleString("en-US")}回`:""}</p>`:""}`);
 if(D.star)add("st",WR_COL[D.star]||["#d92f45","#8e1428"],"#fff",`<p class="wr-u">いちばんリングに上がった人</p><h2 class="wr-big wr-u wr-late">${nm(D.star)}</h2><p class="wr-u wr-late">${D.sf.n}試合 · 勝ち ${D.sf.w}${D.sf.k?` · KO ${D.sf.k}`:""}</p>`,`<div class="wr-late2">${wrPic(D.star)}</div>`);
 if(D.riv&&D.riv.me){const q=D.riv,has=!!G.F[q.id];add("ri",["#2d3190","#11133f"],"#fff",`<p class="wr-u">いちばん多く戦ったライバル</p><h2 class="wr-u">${esc(q.nm)}</h2><p class="wr-u">対戦 ${q.n}回 · 勝ち ${q.w} · 敗 ${q.l}</p><p class="wr-u wr-m">${q.w>=q.l?"うちのパンチ、もう体で覚えてるはず。":"手の内はもう読まれてる。今年は作戦を変えよう。"}</p>`,`<div class="wr-duel">${wrSpr(q.me,"guard",230)}<b>VS</b>${has?wrSpr(q.id,"guard",230,"fl"):`<span class="wr-dark">${wrSpr("kati","guard",230,"fl")}</span>`}</div>`);}
 if(D.earned>0)add("mo",["#1fa468","#0b5a3c"],"#fff",`<p class="wr-u">ジムにかせいだお金</p><h2 class="wr-big wr-u money">${wrN(D.earned,1)}</h2><p class="wr-u wr-m">ムーガタにすると ${Math.max(1,Math.floor(D.earned/199)).toLocaleString("en-US")}人前</p>${D.best&&D.best.pay>0?`<p class="wr-u wr-tag">最高ファイトマネー ${fmt(D.best.pay)}</p>`:""}`,`<div class="wr-coins">${Array.from({length:16},(_,i)=>`<i style="--l:${(i*37+9)%94}%;--w:${(i*53)%19/10}s;--z:${26+(i*7)%22}px">${PIC("coin")}</i>`).join("")}</div>${wrSpr("mali","win",270,"bot")}`);
 add("lo",["#ff86b8","#e2508e"],"#3c0a26",`<p class="wr-u">あなたにいちばん近い人</p><h2 class="wr-big wr-u wr-late">${nm(D.love)}</h2><p class="wr-say wr-u wr-late">${WR_LINE[D.love]}</p>`,`<div class="wr-late2">${wrPic(D.love,1)}</div>${D.lg||D.talk?`<p class="wr-tag wr-u wr-late">${D.lg?`贈り物をした回数 ${D.lg}回`:`ジムでのおしゃべり ${D.talk}回`}</p>`:""}`);
 if(D.cards.length)add("ca",["#6a3be0","#2f1482"],"#fff",`<p class="wr-u">アルバムのカード</p><h2 class="wr-big wr-u">${wrN(D.cards.length)}<small>枚</small></h2>${D.pulls?`<p class="wr-u wr-m">引いた回数 ${D.pulls}回。誰も責めません</p>`:""}`,`<div class="wr-fan">${D.cards.slice(0,3).reverse().map((k,i,A)=>{const c=CARDS[k];return `<figure class="r${c.r}" style="--a:${(i-(A.length-1)/2)*11}deg;--dx:${(i-(A.length-1)/2)*62}px;--w:${.35+i*.22}s"><img src="${cardFaceSrc(c)}" alt=""><figcaption>${c.r}</figcaption></figure>`;}).join("")}</div>`);
 {const T2=D.type;add("ty",["#ff8a2b","#c93c0a"],"#2a0f00",`<p class="wr-u">クルー・デーンの診断。あなたは…</p><h2 class="wr-big wr-u wr-late wr-ty">${T2[1]}</h2><p class="wr-say wr-u wr-late">${T2[2]}</p>`,`<div class="wr-late2">${wrPic("coach")}</div><p class="wr-tag wr-u wr-late">${T2[5](D)}</p>`);}
 add("su",["#1a1450","#0b0a24"],"#fff","",`<div class="wr-sum"><img alt="" hidden><p>画像を作成中…</p></div><div class="wr-btn"><button data-wr="save">保存・シェア</button><button data-wr="again">もう一度</button><button data-wr="close">閉じる</button></div>`);return P;}
/* ---------- the stage ---------- */
function wrOpen(from){if(!wrOK(G)||WR.el)return;const D=WR.D=wrData(G);WR.L=wrPages(G,D);WR.i=-1;WR.url=null;WR.from=from;WR.at=Date.now();try{localStorage.setItem("mtm_wr",String(wrYear()));}catch(e){}UI.modal={type:"recap"};render();
 const el=WR.el=document.createElement("div");el.className="wrp";el.setAttribute("role","dialog");el.setAttribute("aria-label","ジムの一年をふりかえる");
 el.innerHTML=`<div class="wrp-st"><div class="wr-bar">${WR.L.map(()=>"<i><b></b></i>").join("")}</div><button class="wr-x" data-wr="close" aria-label="閉じる">✕</button><div class="wr-body"></div><p class="wr-tap">タップで次へ ▸</p></div>`;document.body.appendChild(el);
 el.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-wr]");if(b){const k=b.dataset.wr;if(k==="close")wrClose("x");else if(k==="again")wrGo(0);else if(k==="save")wrSave();return;}if(performance.now()-WR.t0<260)return;const r=el.firstChild.getBoundingClientRect();if(e.clientX<r.left+r.width*.28)wrGo(Math.max(0,WR.i-1));else if(WR.i<WR.L.length-1)wrGo(WR.i+1);});
 AU.resume();AU.startMusic("parade");wrT("recap_open",{from,pages:WR.L.length,weeks:D.weeks});wrGo(0);wrCanvas(D).then(u=>{WR.url=u;wrShow();}).catch(e=>console.warn("recap",e));}
function wrShow(){const im=WR.el&&WR.el.querySelector(".wr-sum img");if(im&&WR.url){im.src=WR.url;im.hidden=false;im.nextElementSibling.hidden=true;}}
function wrGo(i){const el=WR.el;if(!el)return;const P=WR.L[i],st=el.firstChild,B=el.querySelector(".wr-body"),back=i<WR.i;WR.i=i;WR.t0=performance.now();
 st.style.setProperty("--c",P.c[0]);st.style.setProperty("--d",P.c[1]);st.style.setProperty("--ink",P.ink);st.className="wrp-st p-"+P.k;B.className="wr-body"+(back?" back":"");
 B.innerHTML=`<div class="wr-wipe" aria-hidden="true">${"<i></i>".repeat(7)}</div>${P.t?`<div class="wr-t">${P.t}</div>`:""}<div class="wr-a">${P.a}</div>`;B.querySelectorAll(".wr-t .wr-u,.wr-a .wr-u").forEach((e,k)=>e.style.setProperty("--k",k));
 el.querySelectorAll(".wr-bar i").forEach((b,k)=>b.className=k<i?"on":k===i?"on now":"");el.querySelector(".wr-tap").hidden=i===WR.L.length-1;
 if(typeof mountCanvases==="function")mountCanvases();if(P.k==="in"){hyL=[];if(!hyRaf)hyRaf=requestAnimationFrame(hyDraw);}
 if(P.k==="su"){wrShow();AU.sfx("cgopen3");wrT("recap_end",{s:Math.round((Date.now()-WR.at)/1000),type:WR.D.type[0]});}else AU.sfx(["st","lo","ty"].includes(P.k)?"whrise6":"whup");
 if(["st","lo","ty"].includes(P.k)){const my=WR.t0;setTimeout(()=>{if(WR.el&&WR.t0===my)AU.sfx(P.k==="lo"?"gift":"cgopen");},JUICE_RM()?0:850);}
 wrCount(B);if(P.k==="wk")wrGrid(B.querySelector(".wr-grid"),WR.D);}
function wrClose(how){if(!WR.el)return;const last=WR.i;WR.el.remove();WR.el=null;UI.modal=null;AU.startMusic("hub");wrT("recap_close",{how,page:WR.L[last]?WR.L[last].k:null,s:Math.round((Date.now()-WR.at)/1000)});render();}
UPG_MODAL.recap=()=>`<p class="center">ジムの一年をふりかえる</p>`;
const wrEase=k=>1-Math.pow(1-k,4);
function wrCount(B){const L=[...B.querySelectorAll(".wr-n")],t0=performance.now(),put=(e,v)=>e.textContent=e.dataset.m?fmt(v):Math.round(v).toLocaleString("en-US");if(JUICE_RM()){L.forEach(e=>put(e,+e.dataset.n));return;}
 const f=()=>{const k=Math.min(1,(performance.now()-t0-250)/1100);if(!L.length||!L[0].isConnected)return;L.forEach(e=>put(e,+e.dataset.n*wrEase(Math.max(0,k))));if(k<1)requestAnimationFrame(f);};f();}
/* the weeks fill in one after another, oldest first */
function wrGrid(c,D){const r=c.parentElement.getBoundingClientRect(),W=Math.max(120,c.clientWidth),H=Math.max(100,Math.min(r.height-44,c.clientHeight||r.height-44)),d=Math.min(3,devicePixelRatio||1);c.width=W*d;c.height=H*d;const x=c.getContext("2d");x.scale(d,d);
 let z=Math.min(D.weeks<40?64:34,Math.floor(Math.sqrt(W*H/D.weeks)));while(z>4&&Math.ceil(D.weeks/Math.floor(W/z))*z>H)z--;const n=Math.floor(W/z),rows=Math.ceil(D.weeks/n),ox=Math.floor((W-Math.min(n,D.weeks)*z)/2),oy=Math.max(0,Math.floor((H-rows*z)/2)),C=["#fff3c4","#d92f45","#8f8a7a","#1f9d55"],t0=performance.now(),g=z>9?3:z>6?2:1;
 const f=()=>{if(!c.isConnected)return;const k=JUICE_RM()?1:Math.min(1,(performance.now()-t0-200)/1500),m=D.weeks*Math.max(0,k);x.clearRect(0,0,W,H);for(let i=0;i<D.weeks;i++){const a=Math.min(1,(m-i)/Math.max(1,D.weeks*.06));if(a<=0)break;const q=(z-g)*(.4+.6*a),X=ox+(i%n)*z+(z-g-q)/2,Y=oy+Math.floor(i/n)*z+(z-g-q)/2;x.fillStyle="rgba(70,30,0,.28)";x.fillRect(X,Y+Math.max(1,g-1),q,q);x.fillStyle=C[D.grid[i]];x.fillRect(X,Y,q,q);if(z>12&&D.grid[i]){x.fillStyle="rgba(255,255,255,.35)";x.fillRect(X,Y,q,Math.max(1,q*.18));}}if(k<1)requestAnimationFrame(f);};f();}
/* ---------- the picture to keep ---------- */
async function wrCanvas(D){const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),SF=getComputedStyle(document.body).fontFamily||"sans-serif";try{await Promise.all(["700 60px "+SF,"500 34px "+SF].map(f=>document.fonts.load(f,"あA1")));}catch(e){}
 const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s;}),id=WR_LINE[D.star]?D.star:"kati",f=wrArt(id),[bg,im,fa,sa,ca]=await Promise.all([load(ASSET+"bg_newyear.webp"),load(ASSET+f+".webp"),load(faceSrc(D.love,"happy")),load(faceSrc(id,"happy")),D.cards.length?load(cardFaceSrc(CARDS[D.cards[0]])):null]);
 const R=(a,b,w,h,q)=>{x.fillStyle=q;x.fillRect(a,b,w,h);},tx=(s,a,b,z,q,wt,mw,al)=>{x.textAlign=al||"left";x.textBaseline="alphabetic";let k=z;x.font=`${wt||700} ${k}px ${SF}`;while(mw&&x.measureText(s).width>mw&&k>16){k-=2;x.font=`${wt||700} ${k}px ${SF}`;}x.fillStyle=q;x.fillText(s,a,b);},Y1=860;
 R(0,0,W,H,"#140d30");if(bg){const s=Math.max(W/bg.width,900/bg.height);x.imageSmoothingEnabled=true;x.drawImage(bg,(W-bg.width*s)/2,0,bg.width*s,bg.height*s);}{const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,"rgba(16,9,38,.95)");g.addColorStop(.5,"rgba(16,9,38,.72)");g.addColorStop(1,"rgba(16,9,38,.1)");x.fillStyle=g;x.fillRect(0,0,W,H);}
 const col=WR_COL[id]||WR_COL.kati;if(im){const h=1480,w=im.width*h/im.height;x.save();x.beginPath();x.rect(0,0,W,Y1);x.clip();x.drawImage(im,800-wrCx(f)*w,44,w,h);x.restore();}
 tx("ふりかえり",60,96,44,"#ffe08a",700,480);tx(String(wrYr()),56,212,124,"#ffffff",700,480);R(60,238,120,10,col[0]);
 const st=(y,n,l,m)=>{tx(n,60,y,80,"#ffffff",700,m||450);tx(l,62,y+42,32,"#d6cbf8",500,450);};st(352,String(D.weeks),"週間ジムで過ごした");st(494,`${D.w}–${D.l}`,"勝ち–負け");st(636,D.kos?String(D.kos):String(D.fights),D.kos?"KO勝ち":"試合");st(778,fmt(D.earned),"ジムにかせいだお金",430);
 R(0,Y1,W,H-Y1,"#1b1240");R(0,Y1,W,118,col[0]);R(0,Y1,W,6,"rgba(255,255,255,.35)");R(0,Y1+112,W,6,"rgba(0,0,0,.35)");tx(CUR_LANG==="th"?"マネージャー"+D.type[1]:D.type[1],W/2,Y1+78,60,"#ffffff",700,980,"center");
 const nm=q=>ccNm(G.F[q]),bx=(i,l,n,pic,sub)=>{const w=322,a=40+i*339,y=1002,h=236;R(a,y,w,h,"#2a1d5e");R(a,y,w,6,"#5a45a8");R(a,y+h-6,w,6,"#0f0828");const s=128;if(pic){x.save();x.beginPath();x.rect(a+16,y+74,s,s);x.clip();const k=Math.max(s/pic.width,s/pic.height);x.drawImage(pic,a+16+(s-pic.width*k)/2,y+74,pic.width*k,pic.height*k);x.restore();x.strokeStyle="#ffd34d";x.lineWidth=5;x.strokeRect(a+16,y+74,s,s);}tx(l,a+16,y+50,32,"#d6cbf8",500,w-32);const L=a+(pic?162:20);tx(n,L,y+(sub?134:154),52,"#ffffff",700,w-(pic?176:40));if(sub)tx(sub,L,y+182,30,"#ffe08a",500,w-(pic?176:40));};
 bx(0,"いちばん近い人",nm(D.love),fa,D.lg?`贈り物 ${D.lg}`:"");bx(1,"今年の選手",D.star?nm(D.star):"–",D.star?sa:null,D.sf?`試合 ${D.sf.n}`:"");bx(2,"アルバムのカード",String(D.cards.length),ca,ca?`最高 ${CARDS[D.cards[0]].r}`:"");
 tx("MUAY THAI MOE",40,1312,40,"#ffd34d",700);tx("manmercy.github.io/muay-thai-moe",W-40,1310,28,"#d6cbf8",500,600,"right");
 return c.toDataURL("image/png");}
async function wrSave(){if(!WR.url)return;const url=WR.url,fn=`muay-thai-moe-${wrYear()}.png`;wrT("recap_save",{});AU.sfx("ui");
 try{const blob=await (await fetch(url)).blob(),file=new File([blob],fn,{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"シリチャイ・ムエタイジム",text:"うちのジムの一年。ブラウザで無料で遊べます https://manmercy.github.io/muay-thai-moe/?ref=recap"});return;}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);toast("画像を保存しました");}catch(e){if(e&&e.name==="AbortError")return;toast("画像を長押しして保存してください");}}
document.addEventListener("keydown",e=>{if(!WR.el)return;const k=e.key;if(k==="Escape"){e.preventDefault();e.stopPropagation();wrClose("esc");}else if(k==="ArrowRight"||k===" "||k==="Enter"){if(e.target&&e.target.dataset&&e.target.dataset.wr)return;e.preventDefault();e.stopPropagation();if(WR.i<WR.L.length-1)wrGo(WR.i+1);}else if(k==="ArrowLeft"){e.preventDefault();e.stopPropagation();wrGo(Math.max(0,WR.i-1));}},true);
/* ---------- the ways in ---------- */
const wrSeen=()=>{try{return +localStorage.getItem("mtm_wr")>=wrYear();}catch(e){return true;}};
Object.assign(ACT,{recap:d=>wrOpen(d&&d.v||"settings")});
EVP.recap={on:G=>hnDay()>=1&&hnDay()<=7&&wrOK(G)&&!wrSeen(),open:()=>wrOpen("auto")};
const wrRow=()=>wrOK(G)?`<button class="set setguide wr-set" data-act="recap"><span class="setguide-ic">${PIC("cam")}</span><span><b>ジムの一年をふりかえる</b><small>このセーブの記録を、1ページずつ</small></span><span class="setguide-go">›</span></button>`:"";
