/* v1.91.561 round 5 (Man, 27 Dec): "every number should spin, flow and stop; every gauge should shoot up or drop".
   One place for the whole game. After a page is drawn: a page that has just opened spins all its numbers in and shoots its gauges out from empty;
   on a page that was already open only what changed moves, from the old value to the new one. Nothing repeats by itself, the page is never slower to use,
   and the real text is back in place in under a second. Nothing here changes the game or its numbers. */
const RL={sc:{},gs:[],raf:0,quiet:0};
const RL_SEL="header,.topbar,.hud,main,.overlay .modal,.fight,.mont";
/* left alone: clocks and countdowns, the minigames, the money in the top bar and the weekly report (they already count), long text, keys */
const rlSkip=".noroll,.m-hnyear,[data-count],.cashbtn,.cashout,kbd,.sr,.mgame,.dgauge,.vn,.rclock,.rcbar,.cdown,#minibag,.flslam,.careq,.ptpop,.dres,.obub,.hersay,.gt-ov,p:not(.rsl):not(.rsr),h1,.flog,.logd,select,option,textarea,.pet3,.mbadge";
const RL_T=/^[\p{L}\p{M}\p{N}\p{Z}\s฿+\-−–—,.:\/%()<>=×·▸★✦#!?…&]*$/u;
/* what page this is: another page = everything plays, the same page = only the changes */
function rlCtx(root){const h=e=>{const x=e&&e.querySelector("h1,h2,.fn b");return x?x.textContent.replace(/[\d.,%]+/g,"").trim().slice(0,30):"";};
  if(root.classList.contains("fight")){const U=UI.fight;return U?"f"+U.b.id+(U.stage==="done"?"done":U.stage==="pre"?"pre":"in"):"";}
  if(root.classList.contains("modal"))return "m"+(UI.modal?UI.modal.type+(UI.modal.id||""):"")+h(root);
  if(root.tagName==="MAIN")return "p"+(UI.tab||"")+(UI.sel||"")+h(root);return root.tagName+root.className.split(" ")[0];}
const rlLabel=e=>{const p=e.parentElement;return ((p&&p.textContent||"")+"|"+(p&&p.parentElement&&p.parentElement.className||"")).replace(/[\d.,]+/g,"#").slice(0,46);};
const rlHide=e=>{const r=e.getBoundingClientRect();return !r.width||r.bottom<0||r.top>innerHeight;};
/* one number: each digit is a little reel; the words around it stand still. from=undefined → a spin into place */
function rlSpin(q,to,from,el,dly,fast){const D=to.replace(/\D/g,""),n=D.length,od=String(from||"").replace(/\D/g,"").padStart(n,"0").slice(-n),nv=x=>parseFloat(String(x||"0").replace(/[^\d.]/g,""))||0,up=nv(from)<=nv(to),open=from===undefined;let k=-1,h="",mx=0;
  h=to.replace(/[\d.,]*\d|[^\d]+/g,run=>{if(!/\d/.test(run))return esc(run);let o="";for(const c of run){if(!/\d/.test(c)){o+=c;continue;}k++;const a=+od[k],b=+c;if(!open&&od.slice(0,k+1)===D.slice(0,k+1)){o+=c;continue;}
    const N=open?Math.min(16,6+k*3):Math.min(18,(((up?b-a:a-b)+10)%10+(k===n-1||n>2?10:0))||10),L=[];for(let i=N;i>=0;i--)L.push(((up?b-i:b+i)%10+10)%10);
    const d=(fast?180:320)+Math.min(k,6)*(fast?40:85);mx=Math.max(mx,d);const S=up?L:L.reverse(),f=100/S.length*(S.length-1);
    o+=`<r-l><r-s>${c}</r-s><r-i style="--a:${up?0:-f}%;--b:${up?-f:0}%;animation-duration:${d}ms;animation-delay:${dly-el}ms">${S.join("<br>")}</r-i></r-l>`;}return `<r-n>${o}</r-n>`;});
  if(!mx||el>=mx+dly)return;const w=document.createElement("r-w");w.innerHTML=h;q.replaceWith(w);setTimeout(()=>{if(w.isConnected)w.replaceWith(q);},mx+dly-el+40);}
function rlTick(){RL.raf=0;const t=performance.now();RL.gs=RL.gs.filter(g=>{if(!g.e.isConnected)return false;const k=clamp((t-g.t)/g.d,0,1),q=Math.round((1-Math.pow(1-k,3))*24)/24;g.p.forEach(([p,a,b])=>g.e.style.setProperty(p,(k>=1?b:a+(b-a)*q)+"%"));if(k>=1)g.e.style.transition=g.tr;return k<1;});if(RL.gs.length)RL.raf=requestAnimationFrame(rlTick);}
const RL_G=/(?:^|;)\s*(--v|--lo|--hi|width)\s*:\s*(-?[\d.]+)%/g;
function rlScan(root,key){const now=performance.now(),ctx=rlCtx(root),S=RL.sc[key]||(RL.sc[key]={}),U=UI.fight,live=key==="fight"&&U&&U.stage==="playing";let open=S.ctx!==ctx;if(open){S.ctx=ctx;S.n=new Map();S.at=now;}else if(now-S.at<420)open=true; /* drawn twice in a row: still the same opening */
  const hold=now<RL.quiet,seen=new Map(),keyOf=(b,m)=>{const i=m.get(b)||0;m.set(b,i+1);return b+"#"+i;},dly=e=>{const r=e.closest("[data-rd]");return r?+r.dataset.rd:0;},put=(k,v,p,e)=>{S.n.set(k,p&&p.v===v?p:{v,t:now,from:p?p.v:undefined,open:!p});return S.n.get(k);};
  /* numbers */
  const w=document.createTreeWalker(root,4);let q,L=[];while((q=w.nextNode())){const s=q.nodeValue;if(s.length>34||!/\d/.test(s)||!RL_T.test(s))continue;if((s.match(/\p{L}/gu)||[]).length>14)continue;/* a sentence with a number in it is read, not spun */const e=q.parentElement;if(!e||e.closest(rlSkip)||e.namespaceURI!=="http://www.w3.org/1999/xhtml")continue;L.push([q,s,e]);if(L.length>220)break;}
  const N=[];for(const [q,s,e] of L){const k=keyOf("n"+e.className+rlLabel(e),seen),p=S.n.get(k);let r=p;if(!p){if(!open){S.n.set(k,{v:s,t:0});continue;}r={v:s,t:S.at};S.n.set(k,r);}else if(p.v!==s){r={v:s,t:now,from:p.v};S.n.set(k,r);}
    if(hold||!r.t||now-r.t>2200)continue;N.push([q,s,r,e]);}
  N.filter(x=>!rlHide(x[3])).slice(0,90).forEach(([q,s,r,e])=>rlSpin(q,s,r.from,now-r.t,r.from===undefined?dly(e):0,live));
  /* gauges */
  const GS=[];root.querySelectorAll('[style*="--v:"],[style*="--hi:"],[style*="width:"]').forEach(e=>{if(e.closest(rlSkip)||e.classList.contains("hpg")||/--g:/.test(e.getAttribute("style")))return;const st=e.getAttribute("style"),P=[];let m;RL_G.lastIndex=0;while((m=RL_G.exec(st)))P.push([m[1],+m[2]]);if(!P.length||e.tagName==="IMG"||e.tagName==="CANVAS")return;GS.push([e,P]);});
  for(const [e,P] of GS){const k=keyOf("g"+e.className+(e.parentElement?e.parentElement.className:"")+rlLabel(e),seen),v=P.map(x=>x[1]).join("/"),p=S.n.get(k);let r=p;if(!p){if(!open){S.n.set(k,{v,t:0,P});continue;}r={v,t:S.at,P,F:P.map(x=>0)};S.n.set(k,r);}else if(p.v!==v){r={v,t:now,P,F:p.P?p.P.map(x=>x[1]):P.map(()=>0),ch:1};S.n.set(k,r);}
    const d=live?230:460,D=r.ch?0:dly(e);if(hold||!r.t||now-r.t>d+D||(live&&!r.ch))continue;if(e.offsetHeight>26||rlHide(e.parentElement||e))continue;const g={e,t:r.t+D,d,tr:e.style.transition,p:P.map((x,i)=>[x[0],r.F[i]??0,x[1]])};e.style.transition="none";g.p.forEach(([p2,a])=>e.style.setProperty(p2,a+"%"));RL.gs.push(g);}
  if(RL.gs.length&&!RL.raf)rlTick();}
{const _r=render;render=function(){const r=_r.apply(this,arguments);if(JUICE_RM()||(typeof G==="undefined")||!G||UI.scene&&!UI.fight)return r;try{const seen={};
  document.querySelectorAll(RL_SEL).forEach(e=>{if(!e.getClientRects().length||e.closest(".vn"))return;const top=UI.fight?"fight":UI.modal?"modal":"";const key=e.classList.contains("fight")?"fight":e.classList.contains("modal")?"modal":e.tagName==="MAIN"?"main":"h"+e.className.split(" ")[0]+e.tagName;if(e.parentElement&&e.parentElement.closest(RL_SEL)&&key!=="modal")return;if(top&&key!==top)return; /* covered by a sheet: it plays when it can be seen */seen[key]=1;rlScan(e,key);});
  for(const k of ["modal","fight"])if(!seen[k]&&RL.sc[k])delete RL.sc[k];}catch(e){}return r;};}
