/* ================= v1.91.616 (Man, 30 Dec 2026): "when someone wins a province I want a poster to come up, like a certificate, and it is kept in the hall of honour, to open and enjoy: which day, who, which province" =================
   One picture per provincial title: the winner in the ring of that province, and under her the paper that says who, where, against whom and on which day of the camp's year. Drawn here from art the game already has. */
const PVC={W:900,H:1200,th:{},big:{},q:Promise.resolve()};
const pvIs=h=>!!h&&(h.kind==="rgbelt"||h.kind==="province")&&!!(G&&G.F[h.id]),pvAll=()=>(G&&G.honors||[]).filter(pvIs).slice().sort((a,b)=>((b.season||0)*100+(b.week||0))-((a.season||0)*100+(a.week||0)));
function pvInfo(h){const D=h.kind==="rgbelt"&&typeof ROAD_DEST!=="undefined"?ROAD_DEST[h.venue]:null,R=D&&typeof RG!=="undefined"?RG[D.r]:null,C=D&&typeof RC!=="undefined"&&RC[h.venue]?RC[h.venue].c:["#ffd34a","#e23b4e","#fff6e0"];
  return {pv:D?D.name:h.kind==="province"?"清迈":"",ev:R?`四地区冠军赛 · ${R.name[0].toUpperCase()+R.name.slice(1)}`:"府冠军赛",bg:D?(h.venue==="chanthaburi"?"bg_region_east.webp":`bg_ring_${h.venue}.webp`):BGIMG.ring||"bg_ring.webp",col:R?R.col:"#c8283c",c:C};}
const pvDate=w=>{const d=weekDate(w);return /^(ja|zh)/.test(window.LANG||"")?`${d.m+1}\u6708${d.d}\u65e5`:weekDateLabel(w);},pvDay=h=>h.season?`${pvDate(h.week)} · 第${h.season}年`:"更新前",pvReal=h=>{if(!h.at)return "";try{return new Date(h.at).toLocaleDateString({en:"en-GB",ja:"ja-JP",zh:"zh-CN"}[window.LANG]||"th-TH",{day:"numeric",month:"long",year:"numeric"});}catch(e){return "";}};
const pvImg=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u;});
const pvSvg=s=>pvImg("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" ')));
async function pvDraw(h){try{if(document.fonts){await Promise.all(['700 40px "Chakra Petch"','600 30px "IBM Plex Sans Thai"'].map(f=>document.fonts.load(f,String.fromCharCode(3585,3657,65))));await document.fonts.ready;}}catch(e){}
  const W=PVC.W,H=PVC.H,I=pvInfo(h),f=G.F[h.id],c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),B=(X,Y,w,q,k)=>{x.fillStyle=k;x.fillRect(Math.round(X),Math.round(Y),Math.round(w),Math.round(q));};
  const F=(p,w)=>`${w||700} ${p}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`,txt=(s,X,Y,p,k,al,w,mw,ol)=>{x.font=F(p,w);if(mw){const m=x.measureText(s).width;if(m>mw){p=Math.floor(p*mw/m);x.font=F(p,w);}}x.textAlign=al||"center";x.textBaseline="alphabetic";if(ol){x.lineJoin="round";x.strokeStyle=ol;x.lineWidth=p*.2;x.strokeText(s,X,Y);}x.fillStyle=k;x.fillText(s,X,Y);return p;};
  const [bg,me,seal,belt]=await Promise.all([pvImg(ASSET+I.bg),pvImg(stand(h.id,"fight","happy")),typeof rcSeal==="function"&&h.kind==="rgbelt"?pvSvg(rcSeal(h)):pvSvg(trophySVG("cup",CUP_PAL.province)),pvSvg(trophySVG("belt",{a:"#2a1d10",b:"#f1c232",c:I.col,d:I.col}))]);
  /* the ring, at its own size, darker toward the paper */
  B(0,0,W,H,"#140d24");if(bg){const w=Math.min(bg.width,W),k=Math.min(bg.height,800);x.drawImage(bg,(bg.width-w)/2,0,w,k,0,0,W,k*W/w);}
  {const g=x.createLinearGradient(0,0,0,820);g.addColorStop(0,"rgba(12,8,26,.86)");g.addColorStop(.26,"rgba(12,8,26,.34)");g.addColorStop(.7,"rgba(12,8,26,.12)");g.addColorStop(1,"rgba(12,8,26,.96)");x.fillStyle=g;x.fillRect(0,0,W,820);}
  x.save();x.translate(W/2,430);x.globalCompositeOperation="lighter";for(let i=0;i<20;i++){x.rotate(Math.PI/10);const g=x.createLinearGradient(0,0,700,0);g.addColorStop(0,"rgba(255,214,110,.34)");g.addColorStop(1,"rgba(255,214,110,0)");x.fillStyle=g;x.beginPath();x.moveTo(60,-6);x.lineTo(760,-58);x.lineTo(760,58);x.lineTo(60,6);x.closePath();x.fill();}x.restore();
  {let s=7;for(const q of String(h.key||h.id))s=(s*31+q.charCodeAt(0))>>>0;const rnd=()=>(s=(s*16807+11)%2147483647)/2147483647;for(let i=0;i<70;i++){const z=6+Math.floor(rnd()*3)*3,X=rnd()*W,Y=190+rnd()*560;x.globalAlpha=.55+rnd()*.45;B(X,Y,z,rnd()<.5?z:z*2,[...I.c,"#ffd34a"][Math.floor(rnd()*4)]);}x.globalAlpha=1;}
  /* the champion: never larger than her own file, her head right under the name of the province */
  if(me){const s=document.createElement("canvas"),k=100/me.width;s.width=100;s.height=Math.round(me.height*k);const y=s.getContext("2d");y.drawImage(me,0,0,s.width,s.height);let top=0;try{const d=y.getImageData(0,0,s.width,s.height).data;for(let i=3;i<d.length;i+=4)if(d[i]>60){top=Math.floor(i/4/s.width)/s.height;break;}}catch(e){}
    const mh=Math.min(me.height,1230),mw=me.width*mh/me.height,cx=((typeof STANDFIT!=="undefined"&&STANDFIT[`${h.id}_fight_happy`])||[0,0,.5])[2];x.save();x.beginPath();x.rect(0,0,W,806);x.clip();x.shadowColor="rgba(255,206,92,.85)";x.shadowBlur=34;x.drawImage(me,W/2-mw*cx,240-top*mh,mw,mh);x.shadowBlur=0;x.restore();
    const g=x.createLinearGradient(0,690,0,812);g.addColorStop(0,"rgba(18,11,34,0)");g.addColorStop(1,"rgba(18,11,34,.95)");x.fillStyle=g;x.fillRect(0,690,W,124);}
  /* the name of the province */
  txt("府冠军",W/2,82,42,"#ffe7a6","center",700,W-150,"#1a0f28");{const g=x.createLinearGradient(0,122,0,216);g.addColorStop(0,"#fffbe6");g.addColorStop(.5,"#ffd34a");g.addColorStop(1,"#f09a1e");txt(I.pv,W/2,206,108,g,"center",700,W-150,"#1a0f28");}
  /* the paper */
  const PX=64,PY=806,PW=W-128,PH=332;B(PX-10,PY-4,PW+20,PH+14,"#120a1c");B(PX,PY,PW,PH,"#f7ecd2");for(let j=0;j<PH/12;j++)for(let i=0;i<PW/12;i++)if((i*5+j*7)%11===0)B(PX+i*12,PY+j*12,4,4,"#efe0bd");x.strokeStyle="#c9961c";x.lineWidth=6;x.strokeRect(PX+14,PY+14,PW-28,PH-28);x.lineWidth=2;x.strokeRect(PX+24,PY+24,PW-48,PH-48);
  for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){const X=a?PX+PW-36:PX+8,Y=b?PY+PH-36:PY+8;B(X,Y,28,28,"#f7ecd2");B(X+4,Y+4,20,20,I.col);B(X+9,Y+9,10,10,"#ffd34a");}
  x.imageSmoothingEnabled=false;if(belt)x.drawImage(belt,W/2-120,PY-132,240,240);
  const q=!!seal,L=q?W/2-70:W/2;txt(I.ev,W/2,PY+72,29,"#8a2434","center",700,PW-90);txt(f.name,L,PY+168,96,"#3a1420","center",700,PW-(q?300:100));if(h.opp)txt(`击败 ${h.opp}`,L,PY+214,30,"#6b4a3a","center",600,PW-(q?290:100));
  B(L-150,PY+232,300,3,"#d9b66a");txt(pvDay(h),L,PY+272,33,"#3a1420","center",700,PW-(q?290:100));const rl=pvReal(h);if(rl)txt(rl,L,PY+302,21,"#94775c","center",600,PW-(q?290:100));
  if(q){const X=PX+PW-196,Y=PY+112;x.save();x.translate(X+72,Y+72);x.rotate(-.12);x.fillStyle="#a51d2d";x.beginPath();for(let i=0;i<32;i++){const r=i%2?82:92,a=i*Math.PI/16;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.closePath();x.fill();x.fillStyle="#fff3d6";x.beginPath();x.arc(0,0,68,0,7);x.fill();x.drawImage(seal,-48,-48,96,96);x.restore();}
  /* the frame, and whose camp */
  for(const [o,w,k] of [[0,12,"#120a1c"],[12,10,I.col],[22,6,"#ffd34a"],[28,3,"#120a1c"]]){x.strokeStyle=k;x.lineWidth=w;x.strokeRect(o+w/2,o+w/2,W-2*o-w,H-2*o-w);}
  txt(`诗里猜泰拳馆 · Muay Thai Moe`,W/2,H-40,24,"#ffe7a6","center",600,W-140);return c;}
const pvBlob=c=>new Promise(r=>c.toBlob(b=>r(b),"image/jpeg",.92));
/* one at a time: a wall of twenty must not load twenty rings at once */
function pvMake(h){return PVC.q=PVC.q.then(async()=>{const k=h.key;if(PVC.big[k])return PVC.big[k];const c=await pvDraw(h),b=await pvBlob(c),o=PVC.big[k]={b,u:URL.createObjectURL(b)},s=document.createElement("canvas");s.width=240;s.height=320;const x=s.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(c,0,0,240,320);PVC.th[k]=s.toDataURL("image/jpeg",.86);
   const K=Object.keys(PVC.big);if(K.length>6){URL.revokeObjectURL(PVC.big[K[0]].u);delete PVC.big[K[0]];}return o;}).catch(e=>{console.error("poster",e);return null;});}
/* pictures land in their places when they are ready */
function pvFill(){document.querySelectorAll("img[data-pv]:not([data-on])").forEach(e=>{const h=pvAll().find(q=>q.key===e.dataset.pv);if(!h)return;const big=e.dataset.big==="1",put=()=>{const u=big?PVC.big[h.key]&&PVC.big[h.key].u:PVC.th[h.key];if(u&&document.contains(e)){e.src=u;e.dataset.on="1";e.classList.add("in");}};
   if(big?PVC.big[h.key]:PVC.th[h.key]){put();return;}if(e._pv)return;e._pv=1;if(big){pvMake(h).then(put);return;}
   const go=()=>pvMake(h).then(put);if(typeof IntersectionObserver==="undefined"){go();return;}const io=new IntersectionObserver(L=>{if(L.some(q=>q.isIntersecting)){io.disconnect();go();}},{rootMargin:"60px"});io.observe(e);});}
if(typeof document!=="undefined"&&typeof MutationObserver!=="undefined"){let t=0;new MutationObserver(()=>{if(t)return;t=setTimeout(()=>{t=0;try{pvFill();}catch(e){}},60);}).observe(document.documentElement,{childList:true,subtree:true});}
/* the hall: a strip of posters, newest first */
function pvShelf(){const L=pvAll(),n=new Set(L.map(h=>h.kind+(h.venue||""))).size,all=G.region?17:1;if(!L.length&&!G.region)return "";
  return `<div class="tshelf pv-shelf"><span class="tlbl">府冠军海报 <b>${n}/${all}</b></span>${L.length?`<div class="pv-row">${L.map(h=>{const I=pvInfo(h);return `<button class="pv-t" data-act="pvopen" data-v="${esc(h.key)}" aria-label="${esc(I.pv)} · ${esc(G.F[h.id].name)}"><img data-pv="${esc(h.key)}" alt="" ${PVC.th[h.key]?`src="${PVC.th[h.key]}" data-on="1" class="in"`:""}><b>${esc(I.pv)}</b></button>`;}).join("")}</div>`:`<p class="meta">赢下府冠军后，海报会贴在这里</p>`}</div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.pvcert=m=>{const L=pvAll(),i=L.findIndex(h=>h.key===m.key),h=L[i];if(!h)return "";const I=pvInfo(h);
  return `<div class="pvc${m.pop?" pop":""}"><h2 class="sr">府冠军海报 ${esc(I.pv)}</h2><div class="pvc-f"><img data-pv="${esc(h.key)}" data-big="1" alt="${esc(G.F[h.id].name)} · ${esc(I.pv)} · ${esc(pvDay(h))}" ${PVC.big[h.key]?`src="${PVC.big[h.key].u}" data-on="1" class="in"`:""}>${m.pop?'<i class="pvc-s" aria-hidden="true"></i>':""}</div>
   <div class="mfoot pvc-b">${m.pop||L.length<2?"":`<button class="btn" data-act="pvflip" data-v="-1" aria-label="上一张" ${i<=0?"disabled":""}>◂</button>`}<button class="btn" data-act="pvsave">保存图片</button><button class="btn primary" data-act="closeModal">${m.pop?"收进荣誉殿堂 ▸":"关闭"}</button>${m.pop||L.length<2?"":`<button class="btn" data-act="pvflip" data-v="1" aria-label="下一张" ${i>=L.length-1?"disabled":""}>▸</button>`}</div></div>`;};
/* after the ceremony: the poster drops in at once (no gap for another window to slip into), and whatever comes next waits until it is put away — by the button, the ✕ or a tap outside */
function pvPop(h,next){if(!pvIs(h)||G.casual||UI.modal||UI.scene||UI.fight){next();return;}const g=G,m={type:"pvcert",key:h.key,pop:1};UI.modal=m;AU.sfx&&AU.sfx("champ");render();
  pvMake(h).then(o=>{if(!o&&UI.modal===m){UI.modal=null;render();}});try{window.MTM_STATS&&MTM_STATS.track("pv_poster",{venue:h.venue||"chiangmai"});}catch(e){}
  const iv=setInterval(()=>{if(UI.modal===m&&G===g)return;clearInterval(iv);if(G===g)next();},60);}
/* drawn while the ceremony is still talking, so it is ready when the last line is read */
const pvWarm=h=>{if(pvIs(h)&&!G.casual)setTimeout(()=>pvMake(h),1200);};
if(typeof ACT!=="undefined")Object.assign(ACT,{pvopen:d=>{UI.modal={type:"pvcert",key:d.v};AU.sfx&&AU.sfx("ui");render();},pvflip:d=>{const L=pvAll(),m=UI.modal,i=L.findIndex(h=>h.key===(m&&m.key))+(+d.v||0);if(L[i]){UI.modal={type:"pvcert",key:L[i].key};AU.sfx&&AU.sfx("ui");render();}},
  pvsave:()=>{const o=UI.modal&&PVC.big[UI.modal.key];if(!o){toast("正在绘制海报…");return;}SHP.blob=o.b;SHP.url=o.u;SHP.k="champion";shpSend(false);}});
