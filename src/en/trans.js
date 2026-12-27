/* v1.91.561 (Man, 27 Dec: "add transitions, pretty and fun"): moving between pages.
   Everything is under a quarter of a second, runs on top of a page that is already live (a tap never waits for it), moves in hard steps like the rest of the pixel art, and is off for people who ask for less motion.
   · bottom menu: a dithered sweep in the direction you went, the new page slides in behind it
   · tabs inside a page: only what is under the tabs slides
   · another fighter: her picture and page come in from the side she stands on
   · a branch of the skill tree: the moves pop up row by row
   · one window replacing another, and coming back from the ring
   · a story that moves to another place */
const TR_B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function trWipe(r,dx,dy,col,ms){if(JUICE_RM()||document.hidden||!r||r.width<40||r.height<40)return;const S=10,w=Math.ceil(r.width/S),h=Math.ceil(r.height/S),c=document.createElement("canvas");c.width=w;c.height=h;const fs=r.width>=innerWidth&&r.height>=innerHeight;if(fs)document.querySelectorAll(".trw.fs").forEach(e=>e.remove());c.className=fs?"trw fs":"trw";c.style.cssText=`left:${r.left}px;top:${r.top}px;width:${w*S}px;height:${h*S}px;clip-path:inset(0 ${w*S-r.width}px ${h*S-r.height}px 0)`;
  const x=c.getContext("2d");x.fillStyle=col||"#171128";x.fillRect(0,0,w,h);document.body.appendChild(c);const t0=performance.now(),T=ms||220;
  const step=now=>{const p=Math.min(1,(now-t0)/T);if(p>=1){c.remove();return;}x.clearRect(0,0,w,h);const e=p*1.5;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=dx?(dx>0?w-1-i:i)/w:dy?(dy>0?h-1-j:j)/h:Math.hypot(i/w-.5,j/h-.5)*1.3;if(e-a*.95<(TR_B[(j&3)*4+(i&3)]+.5)/16*.5)x.fillRect(i,j,1,1);}requestAnimationFrame(step);};requestAnimationFrame(step);setTimeout(()=>c.remove(),T+400);}
const trSlide=(L,dx,ms,dy)=>{if(JUICE_RM())return;for(const e of L)if(e&&e.getClientRects&&e.getClientRects().length)mcAnim(e,[{transform:`translate(${dx}px,${dy||0}px)`,opacity:.25},{transform:"none",opacity:1}],{duration:ms||170,easing:"steps(6)"});};
/* which way: the order of the buttons decides */
const trWay=(sel,a,b)=>{const L=[...document.querySelectorAll(sel)].map(e=>e.dataset.v||e.dataset.id);const i=L.indexOf(String(a)),j=L.indexOf(String(b));return i<0||j<0||j>=i?1:-1;};
{let P=null;const now=()=>{const M=UI.modal;return {g:G,tab:UI.tab,fs:UI.fsub,cs:UI.csub,m:M?M.type:"",id:M&&M.type==="fighter"?M.id:"",pt:UI.ptab||"over",f:!!UI.fight,s:!!UI.scene,bg:UI.scene?UI.scene.bg||"":"",mo:!!UI.montage};};
 const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(typeof G==="undefined"||!G){P=null;return r;}const a=P,b=P=now();if(!a||a.g!==b.g||JUICE_RM())return r;
   if(a.f&&!b.f&&!b.s){trWipe({left:0,top:0,width:innerWidth,height:innerHeight},0,0,"#0f0a1e",260);return r;}
   /* another place in a story, or a story opening over a page: the picture dissolves into the next one */
   if(b.s&&!b.f&&!a.f&&(!a.s||a.bg!==b.bg)){trWipe({left:0,top:0,width:innerWidth,height:innerHeight},0,0,"#0f0a1e",a.s?300:240);return r;}
   if(b.f||b.s||b.mo||UI.spot!=null&&UI.spot!==undefined&&a.tab===b.tab&&a.m===b.m)return r;
   const main=document.querySelector("main.pxscroll");
   if(!b.m){if(a.tab!==b.tab&&main&&!a.m){const w=trWay("nav.tabs [data-act=\"tab\"]",a.tab,b.tab);trSlide([...main.children],18*w,190);trWipe(main.getBoundingClientRect(),w,0,"#171128",210);}
     else if(main&&(a.fs!==b.fs&&b.tab==="fights"||a.cs!==b.cs&&b.tab==="camp")){const w=b.tab==="fights"?trWay('[data-act="fsub"]',a.fs||"offers",b.fs):1,bars=[...main.querySelectorAll(".subtabs,.csubchips")],last=bars[bars.length-1],K=[...main.children],i=last?K.findIndex(e=>e===last||e.contains(last)):-1;if(i>=0)trSlide(K.slice(i+1),16*w,170);}
     return r;}
   if(a.m&&a.m!==b.m){const m=document.querySelector(".overlay .modal");if(m&&!m.classList.contains("m-pop")&&!/^(gift|draw|pack|cardopen|album)/.test(b.m))mcAnim(m,[{transform:"translateX(14px)",opacity:.35},{transform:"none",opacity:1}],{duration:160,easing:"steps(6)"});return r;}
   if(b.m==="fighter"&&a.m==="fighter"){const bd=document.querySelector(".fpm .fp-body");if(!bd)return r;
     if(a.id!==b.id){const w=trWay(".fswitch button",a.id,b.id);trSlide(document.querySelectorAll(".fpm .fp-head>*"),22*w,190);trSlide([...bd.children],14*w,190);}
     else if(a.pt!==b.pt)trSlide([...bd.children],16*trWay(".ptabs button",a.pt,b.pt),170);}
  }catch(e){}return r;};}
/* the skill tree: the moves of a branch come up row by row, and the lines draw themselves behind them */
{const pop=()=>{if(JUICE_RM())return;const T=document.querySelector(".q-tr"),S=document.querySelector(".q-scr");if(!T||!S)return;const H=S.getBoundingClientRect().height||400;let k=0;[...T.querySelectorAll(".q-nd")].sort((a,b)=>a.offsetTop-b.offsetTop).forEach(e=>{if(e.offsetTop>H+40)return;mcAnim(e.querySelector(".q-o"),[{transform:"scale(.3)",opacity:0},{transform:"scale(1.12)",opacity:1,offset:.7},{transform:"none",opacity:1}],{duration:150,delay:Math.min(130,k++*26),easing:"steps(6)",fill:"backwards"});mcAnim(e.querySelector(".q-nn"),[{opacity:0},{opacity:1}],{duration:90,delay:60+k*26,easing:"steps(3)",fill:"backwards"});});
   T.querySelectorAll(".q-w").forEach(e=>{if(e.offsetTop<H+40)mcAnim(e,[{opacity:0},{opacity:1}],{duration:120,delay:70,easing:"steps(3)",fill:"backwards"});});};
 for(const k of ["skfam","skline"]){const o=ACT[k];if(o)ACT[k]=function(){const r=o.apply(this,arguments);pop();return r;};}
 const p=ACT.ptab;ACT.ptab=function(d){const r=p.apply(this,arguments);if(d&&d.v==="skill")pop();return r;};}
