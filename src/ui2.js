/* v1.92 UI2 (Man): the new look — rounded, cream cards over a soft HD-2D scene, hybrid buttons (stripes + white sticker ring + ink outline).
   Hidden behind a switch: UI2_LIVE=false, so players see the old game. Open the site with #newui to try it (remembered on this device), #oldui to go back.
   Look only: no save data, no rules. Styles live in src/ui2.css, every rule under html.ui2 */
var UI2_LIVE=false; /* var, not const: render() runs before this file during start-up */
var UI2=(()=>{try{if(typeof location!=="undefined"&&typeof localStorage!=="undefined"){if(/(^|#|&)newui\b/.test(location.hash))localStorage.setItem("mtm-ui2","1");if(/(^|#|&)oldui\b/.test(location.hash))localStorage.removeItem("mtm-ui2");return UI2_LIVE||localStorage.getItem("mtm-ui2")==="1";}}catch(e){}return UI2_LIVE;})();
var UI2_ICON={
 home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 train:'<path d="M12 1.5v3"/><path d="M9 7l3-2.5L15 7"/><rect x="6.5" y="7" width="11" height="14" rx="3.5"/><path d="M6.5 11.5h11M6.5 16.5h11"/>',
 fights:'<path d="M7 11a5.5 5.5 0 0111 0v2.5a4.5 4.5 0 01-4.5 4.5h-2A4.5 4.5 0 017 13.5z"/><path d="M7 12.5c-1.7 0-2.8 1-2.8 2.3S5.3 17 7.2 17H9"/><path d="M9.5 18v3h6v-3"/><path d="M10.5 8.5c1.3-1 2.7-1 4 0"/>',
 people:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c.6-3.8 3-6 6-6 1.4 0 2.6.4 3.5 1.1"/><path d="M17.5 21s-4-2.3-4-5a2 2 0 014-.7 2 2 0 014 .7c0 2.7-4 5-4 5z"/>',
 camp:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2"/><path d="M3 13h18"/>'};
if(UI2&&typeof document!=="undefined"){
  document.documentElement.classList.add("ui2");
  /* fonts for the new look only — players on the old look don't download them */
  try{const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Mitr:wght@400;500&family=Noto+Sans+Thai:wght@400;500;600&family=Mali:wght@500;600&display=swap";document.head.appendChild(l);}catch(e){}
  /* shorter tab names (Thai): หน้าค่าย → ค่าย, จัดการค่าย → บริหาร */
  try{if(CUR_LANG!=="en"&&typeof TABS!=="undefined"){for(const t of TABS){if(t[0]==="home")t[1]="ค่าย";if(t[0]==="camp")t[1]="บริหาร";}}}catch(e){}
}
function ui2KruLine(){try{if(!G)return "";if(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs)return "";const T=weekTodo();if(T.length)return T[0];if(coachOn()){const C=coachTips();if(C.length)return C[(UI.tipIdx||0)%C.length].t;}return pickDone();}catch(e){return "";}}
/* after every render: swap in the new tab icons, rebuild the End Week button, add Kru Daeng's one-line guide beside it */
function ui2Decorate(){if(!UI2||typeof document==="undefined")return;
  const ew=document.querySelector(".hud .endweek");
  document.documentElement.classList.toggle("ui2-hub",!!ew);
  document.querySelectorAll(".hud .tabs button[data-v]").forEach(b=>{const k=b.dataset.v,s=b.querySelector("svg.ic");if(s&&UI2_ICON[k]&&!s.classList.contains("ui2ic"))s.outerHTML=`<svg class="ic ui2ic" viewBox="0 0 24 24" aria-hidden="true">${UI2_ICON[k]}</svg>`;});
  if(ew&&!ew.dataset.ui2){ew.dataset.ui2="1";const ready=ew.classList.contains("ready"),n=(()=>{try{return weekTodo().length}catch(e){return 0}})(),qq=typeof qqDue==="function"&&qqDue(G);
    /* short label only: the full to-do list is in Kru's line and the warning sheet */
    const fn=typeof fightsNow==="function"&&!qq?fightsNow():0; /* v1.91.526: a fight this week → "ขึ้นชก" */
    const main=qq?ew.textContent.replace(/[▸()]/g,"").trim():fn?(CUR_LANG!=="en"?"ขึ้นชก":"Fight!")+(fn>1?` (${fn})`:""):CUR_LANG!=="en"?"จบสัปดาห์":"End week",left=n?(CUR_LANG!=="en"?`เหลือ ${n} อย่าง`:`${n} left`):"";
    ew.classList.add("ui2-ew","ui2-shine");ew.setAttribute("aria-label",ew.textContent.replace(/\s+/g," ").trim());
    ew.innerHTML=`<span class="ew-t"><b>${main}</b>${ready||!left?(fn?'<small class="en">TONIGHT</small>':'<small class="en">NEXT WEEK</small>'):`<small>${esc(left)}</small>`}</span><span class="ew-go" aria-hidden="true">${fn&&typeof EW_GLOVE!=="undefined"?EW_GLOVE:'<svg viewBox="0 0 24 24"><path d="M7 4l12 8-12 8z"/></svg>'}</span>`;}
  let k=document.querySelector(".ui2-kru");const line=ew?ui2KruLine():"";
  if(ew&&line){if(!k){k=document.createElement("button");k.className="ui2-kru";k.type="button";k.addEventListener("click",()=>{document.documentElement.classList.toggle("ui2-guide");if(UI.tab!=="home"){UI.tab="home";render();}});document.querySelector(".shell")?.appendChild(k);}
    k.innerHTML=`<img src="${faceSrc("coach")}" alt=""><span>${esc(line)}</span>`;k.setAttribute("aria-label",(CUR_LANG!=="en"?"ครูแดง: ":"Kru Daeng: ")+line);}
  else if(k)k.remove();
  ui2News();setTimeout(ui2News,300);
}
/* desktop news strip: line it up with the camp card (left edge and width), just under the header */
function ui2News(){try{const nb=document.querySelector(".newsbar"),cw=document.querySelector(".camp-wrap"),hd=document.querySelector(".hud"),R=document.documentElement;if(!UI2||!nb||!cw||!hd||innerWidth<980)return;
  const r=cw.getBoundingClientRect();R.style.setProperty("--nb-left",Math.round(r.left)+"px");R.style.setProperty("--nb-w",Math.round(r.width)+"px");R.style.setProperty("--nb-top",Math.round(hd.getBoundingClientRect().bottom+12)+"px");}catch(e){}}
if(UI2&&typeof window!=="undefined")window.addEventListener("resize",()=>ui2News());
