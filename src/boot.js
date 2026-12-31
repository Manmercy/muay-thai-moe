(function(){
/* v1.87: Thai code ships inside index.html; English code (en.js) and the dictionary (i18n.js) load only when needed */
var B="__BUILD__";
var L="";try{L=localStorage.getItem("mtm_lang")||"";}catch(e){}
try{var h=(location.hash||"").match(/lang=(th|en|ja|zh)/);if(h)L=h[1];}catch(e){}
if(L!=="th"&&L!=="en"&&L!=="ja"&&L!=="zh")L="th";
window.LANG=L;try{document.documentElement.lang=L==="zh"?"zh-Hans":L;}catch(e){}
var D=null,R=null,DP=null;
/* v1.92: XD = Thai → Japanese / Chinese save dictionaries, one small file per language, loaded only when a save or the player needs it */
var XD={},XR={},XP={},XV={ja:"__MTM_DICT_JA",zh:"__MTM_DICT_ZH"};
function fwd(){return D||{};}
function rev(){if(!D)return {};if(!R){var d=D,c={};R={};for(var k in d){var v=d[k];if(!v||v.trim().length<2||/^[a-z0-9_]+$/.test(v))continue;if(c[v]){delete R[v];continue;}c[v]=1;R[v]=k;}}return R;}
/* plain <script src> instead of fetch, so English also works when index.html is opened straight from disk */
function addJs(u){return new Promise(function(ok,no){var el=document.createElement("script");el.src=u;el.async=false;el.onload=ok;el.onerror=function(){el.remove();no(new Error("load "+u));};document.body.appendChild(el);});}
function loadDict(){if(DP)return DP;DP=addJs("i18n.js?v="+B).then(function(){D=window.__MTM_DICT||{};R=null;return D;},function(e){DP=null;throw e;});return DP;}
function loadX(k){if(XP[k])return XP[k];XP[k]=addJs("i18n-"+k+".js?v="+B).then(function(){XD[k]=window[XV[k]]||{};XR[k]=null;return XD[k];},function(e){XP[k]=null;throw e;});return XP[k];}
function revX(q){var d=XD[q];if(!d)return {};if(!XR[q]){var c={},r={};for(var k in d){var v=d[k];if(!v||v.trim().length<2)continue;if(c[v]){delete r[v];continue;}c[v]=1;r[v]=k;}
  /* v1.92: names and results that are one character long in Chinese (琳, 珐, 平) or share a translation still have to come back to Thai */
  XK.forEach(function(k){if(d[k])r[d[k]]=k;});XR[q]=r;}return XR[q];}
var XK=["ริน","ฟ้า","ต้น","เสมอ","ชนะ","แพ้","ก้อง","โอ๊ต","นนท์","ปอนด์","เต้","ตั้ม","ไผ่","ดาว","มิ้นท์","จูน"];
/* which Japanese / Chinese dictionaries the saves on this device were last written in */
function saveLangs(){var o={};try{for(var i=0;i<localStorage.length;i++){var v=localStorage.getItem(localStorage.key(i))||"";["en","ja","zh"].forEach(function(k){if(v.indexOf('"_lang":"'+k+'"')>=0)o[k]=1;});}}catch(e){}return o;}
function loadSaveX(){var o=saveLangs();return Promise.all(["ja","zh"].filter(function(k){return o[k]&&k!==L;}).map(function(k){return loadX(k).catch(function(){});}));}
window.MTM_DICT=loadDict;
/* v1.90: chapters that ship as their own file (region.js) load through the same plain <script src> */
window.MTM_JS=addJs;window.MTM_BUILD=B;
function tr(s,m,split){if(Object.prototype.hasOwnProperty.call(m,s))return m[s];
  if(split&&s.indexOf(" ")>0){var p=s.split(" ");for(var i=0;i<p.length;i++)if(!Object.prototype.hasOwnProperty.call(m,p[i]))return s;return p.map(function(x){return m[x];}).join(" ");}return s;}
function walk(o,m,split,depth){if(depth>12||!o||typeof o!=="object")return o;
  if(Array.isArray(o)){for(var i=0;i<o.length;i++){var v=o[i];o[i]=typeof v==="string"?tr(v,m,split):walk(v,m,split,depth+1);}return o;}
  var ks=Object.keys(o);for(var j=0;j<ks.length;j++){var k=ks[j],v=o[k],nv=typeof v==="string"?tr(v,m,split):walk(v,m,split,depth+1),nk=/[฀-๿]/.test(k)||split===false?tr(k,m,false):k;
    if(nk!==k&&!(nk in o)){delete o[k];o[nk]=nv;}else o[k]=nv;}return o;}
window.I18N_FIX=function(s){try{if(!s||typeof s!=="object")return s;var from=s._lang||"th";if(from===L)return s;if(!D)return s;
  /* v1.92: every save goes back to Thai first, then to the language being played */
  if(from==="en")walk(s,rev(),false,0);else if(XD[from])walk(s,revX(from),false,0);
  if(L==="en")walk(s,fwd(),true,0);else if(XD[L])walk(s,XD[L],false,0);s._lang=L;
  /* v1.91.621: news lines are written once with names inside, so no dictionary entry matches them. A save that crosses into another language drops the ones still in Thai (village news, off-season news, the rival-camp mood by gym name); they fill up again as the weeks go by */
  if(L!=="th"){var TH=/[\u0E00-\u0E7F]/,C=s.cl;if(Array.isArray(s.vnews))s.vnews=s.vnews.filter(function(x){return !(x&&typeof x.t==="string"&&TH.test(x.t));});
    if(Array.isArray(s.lvNews))s.lvNews=s.lvNews.filter(function(x){return typeof x!=="string"||!TH.test(x);});
    if(C&&typeof C==="object"){["heat","quiet","ally"].forEach(function(k){var o=C[k];if(o&&typeof o==="object")Object.keys(o).forEach(function(g){if(TH.test(g))delete o[g];});});if(C.cut&&TH.test(String(C.cut.gym||"")))delete C.cut;}}
  }catch(e){}return s;};
/* a small boot screen while English or the dictionary downloads */
function veil(t){var v=document.getElementById("mtm-veil");if(!v){v=document.createElement("div");v.id="mtm-veil";
  v.innerHTML='<div class="mv-box"><img src="a/logo.webp" alt="Muay Thai Moe"><div class="mv-bar"><i></i></div><p></p></div>';document.body.appendChild(v);}
  v.querySelector("p").textContent=t;return v;}
function unveil(){var v=document.getElementById("mtm-veil");if(v)v.remove();}
function run(src){var el=document.createElement("script");el.text=src;document.body.appendChild(el);if(!window.__MTM_RAN){try{(0,eval)(src);}catch(e){console.error(e);}}}
function runTH(){run(document.getElementById("js-th").textContent);}
if(L==="en"){veil("Loading English…");
  loadDict().then(function(){return loadSaveX();}).then(function(){return addJs("en.js?v="+B);}).then(function(){unveil();if(!window.__MTM_RAN)throw new Error("en did not run");}).catch(
    function(){if(window.__MTM_RAN)return;veil("โหลดภาษาอังกฤษไม่สำเร็จ เปิดเป็นภาษาไทยแทน · Couldn't load English, opening in Thai");L="th";window.LANG="th";try{document.documentElement.lang="th";localStorage.setItem("mtm_lang","th");}catch(e){}setTimeout(function(){unveil();runTH();},1200);});}
else if(L==="ja"||L==="zh"){var XT={ja:["読み込み中…","โหลดภาษาญี่ปุ่นไม่สำเร็จ เปิดเป็นภาษาไทยแทน · 日本語を読み込めませんでした"],zh:["加载中…","โหลดภาษาจีนไม่สำเร็จ เปิดเป็นภาษาไทยแทน · 中文加载失败"]}[L];veil(XT[0]);
  loadDict().then(function(){return loadX(L);}).then(loadSaveX).then(function(){return addJs(L+".js?v="+B);}).then(function(){unveil();if(!window.__MTM_RAN)throw new Error(L+" did not run");}).catch(
    function(){if(window.__MTM_RAN)return;veil(XT[1]);L="th";window.LANG="th";try{document.documentElement.lang="th";localStorage.setItem("mtm_lang","th");}catch(e){}setTimeout(function(){unveil();runTH();},1200);});}
else if(Object.keys(saveLangs()).length){veil("กำลังโหลด…");loadDict().then(function(){return loadSaveX();}).then(function(){unveil();runTH();},function(){unveil();runTH();});}
else runTH();
/* keep art on the device so the next visit opens instantly (GitHub Pages / any https host) */
try{if("serviceWorker" in navigator&&location.protocol==="https:"&&!/claude|claudeusercontent|anthropic/.test(location.hostname))navigator.serviceWorker.register("sw.js?v="+B).catch(function(){});}catch(e){}
})();
