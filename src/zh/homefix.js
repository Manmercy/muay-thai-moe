/* v1.91.494 (Man, 16 Dec: "the camp picture must always sit at the top, whole — it carries the mood of the game; Rin's note, the news and
   anything else not tied to the main story must not pile up above it"). Everything the home page used to put above the picture
   (Rin's note, the season goal, the "what's new" card, new-fighter and visit banners, the story-map bar) now comes right after it. */
function hfDivEnd(h,i){let d=0;const re=/<div\b|<\/div>/g;re.lastIndex=i;let m;while((m=re.exec(h))){if(m[0]==="</div>"){d--;if(d===0)return m.index+6;}else d++;}return -1;}
function hfOrder(h){try{const G0='<div class="homegrid">',a=h.indexOf(G0);if(a<0)return h;const cw=h.indexOf('<section class="px camp-wrap">',a);if(cw<0)return h;
  const cv=h.indexOf('<div class="cvbox">',cw);if(cv<0)return h;const cvEnd=hfDivEnd(h,cv);if(cvEnd<0)return h;
  const above=h.slice(0,a)+h.slice(a+G0.length,cw);if(!above.trim())return h;
  return G0+h.slice(cw,cvEnd)+`<div class="hfbelow">${above}</div>`+h.slice(cvEnd);}catch(e){return h;}}
if(typeof homeHTML==="function"){const o=homeHTML;window.homeHTML=homeHTML=function(){return hfOrder(o.apply(this,arguments));};}
/* the boxing-news strip runs across the top of the camp picture on a see-through band, then fades away — it no longer pushes the page down */
if(typeof newsSync==="function"){const o=newsSync;window.newsSync=newsSync=function(){const r=o.apply(this,arguments);try{const el=NEWS&&NEWS.el,box=document.querySelector(".camp-wrap .cvbox");
  if(el&&box){const sp=el.querySelector(".ncr");if(sp&&sp.textContent!==el._txt){el._txt=sp.textContent;el._t0=Date.now();}
    if(el.parentElement!==box){box.appendChild(el);if(sp&&el._t0)sp.style.animationDelay=`-${((Date.now()-el._t0)/1000).toFixed(2)}s`;} /* a re-drawn page re-attaches the strip without restarting the crawl */
    el.classList.add("onpic");el.style.top="";document.body.classList.remove("hasnews");}}catch(e){}return r;};}
