/* ================= v1.91.587 (Man, 29 Dec: "I don't know where to go to build the shrine") =================
   Nang Tani's shrine could only be built from a cover near the end of the camp-activity shelf, and the merit number it waits for was no longer shown anywhere (the list drawn since the
   activity shelf replaced the old one left the merit bar out). It now stands with the other buildings, next to the old hermit's shrine: what is missing, the button when it is time, and four steps to tap open.
   Same price and same conditions; from here it does not use up the week's camp activity, like every other building. */
const thS=()=>typeof G!=="undefined"&&G&&!G.casual&&G.gh&&G.gh.on&&window.GHX?GHX.ghSt(G):null;
const thKey=S=>S.shrine?null:S.sq===2?"gh_wood":S.sq===4?"gh_shrine":null,TH_ART=`<img class="fu" src="${ASSET}camp/shrine_tanee.webp" alt="" draggable="false">`;
/* what she waits for, in a few words */
function thWait(S){if(S.sq===1)return "丹师傅正在找地方";if(S.sq===3)return "等她在梦里提问";const y=GHX.ghYear(G),w=dateWeek(25,9)+1; /* the week Lent is over */
  return y<=1?`明年第${w}`:S.merit<50?`拳馆功德 ${S.merit}/50`:G.week<w?`开放：第${w}`:"住持就快来了";}
function thBtn(S,big){const k=thKey(S);if(!k)return "";const c=CAMP_ACTIONS[k].cost;return `<button class="btn ${big?"primary":"sm gold"}" data-act="thbuild" data-v="${k}" ${G.cash<c?"disabled":""}>${k==="gh_wood"?"订购柚木":"建造"} ${fmt(c)}</button>`;}
function thTile(){const S=thS();if(!S)return "";const lv=S.shrine?GHX.ghSlv(G):0,go=thKey(S);
  return `<div class="cut${S.shrine?"":" new"}${S.shrine||go?"":" lock"}" data-cu="tani"><button class="cu-p" data-act="${S.shrine?"ghshrine":"thopen"}" aria-label="芭蕉娘娘的神龛">${TH_ART}${S.shrine?cuPips(lv,5):"<em>未建造</em>"}</button><b>芭蕉娘娘的神龛</b><small>${S.shrine?"守护拳馆":"不再闹鬼 · 恢复更快"}</small>
      ${S.shrine?`<button class="btn sm" data-act="ghshrine">去神龛</button>`:thBtn(S)||`<button class="cu-l" data-act="thopen">${thWait(S)}</button>`}</div>`;}
{const _f=facPageHTML;facPageHTML=function(){let h=_f.apply(this,arguments);const S=thS();if(!S)return h;
  if(thKey(S)&&G.cash>=CAMP_ACTIONS[thKey(S)].cost)h=h.replace(/(data-act="cutab" data-v="home">[^<]*)(<i class="cu-dot"[^>]*><\/i>)?/,(a,b)=>`${b}<i class="cu-dot" aria-label="可升级"></i>`);
  if(!/aria-selected="true" data-act="cutab" data-v="home"/.test(h))return h;
  return thKey(S)?h.replace('<div class="cu-grid">',a=>a+thTile()):h.replace(/<\/div><\/section>$/,a=>thTile()+a);};}
/* the way there, four short steps */
UPG_MODAL.thopen=()=>{const S=thS();if(!S)return "";const q=S.sq||0,L=[[q>=1,`解夏后拳馆功德达到50${q?"":` <em>${S.merit}/50</em>`}`],[q>=3,`订购柚木 ${fmt(CAMP_ACTIONS.gh_wood.cost)}`],[q>=4,"在梦里回答她的问题"],[!!S.shrine,`盖神龛 ${fmt(CAMP_ACTIONS.gh_shrine.cost)}`]],at=L.findIndex(x=>!x[0]);
  return `<div class="cuo"><div class="cu-st new">${TH_ART}</div><h2>芭蕉娘娘的神龛</h2><ol class="thl">${L.map(([ok,t],i)=>`<li class="${ok?"ok":i===at?"on":""}"><i>${ok?"✓":i+1}</i><span>${t}</span></li>`).join("")}</ol>${thKey(S)||!q&&GHX.ghYear(G)>1&&S.merit<50?"":`<p class="meta">${thWait(S)}</p>`}</div>
   <div class="mfoot"><button class="btn" data-act="closeModal">返回</button>${thBtn(S,1)||(q||S.merit>=50?"":`<button class="btn primary" data-act="campacts">去积功德</button>`)}</div>`;};
UPG_MODAL.thdone=m=>`<div class="cuo cuu"><div class="cu-st${m.k==="gh_wood"?" new":""}"><div class="cu-nw">${TH_ART}</div><i class="cu-ham">${PIC("p_hammer")||"🔨"}</i>${Array.from({length:9},(_,i)=>`<i class="cu-du" style="--i:${i}"></i>`).join("")}${Array.from({length:10},(_,i)=>`<i class="cu-sp" style="--i:${i}"></i>`).join("")}</div>
   <div class="cu-rs"><h2>${m.k==="gh_wood"?"柚木到了":"芭蕉娘娘的神龛盖好了！"}</h2><p class="meta">${m.k==="gh_wood"?"下周她会在梦里向你提问":"她就住在拳馆后面，在人物页可以和她说话"}</p></div></div><div class="mfoot"><button class="btn primary" data-act="closeModal">完成</button></div>`;
Object.assign(ACT,{thopen:()=>{UI.modal={type:"thopen"};AU.sfx("ui");render();},
 thbuild:d=>{const S=thS(),k=S&&thKey(S);if(!k||k!==d.v||G.cash<CAMP_ACTIONS[k].cost)return;const u=G.campUsed,n=G.campNote;G.campUsed=null;const r=doCampAction(G,k);G.campUsed=u;G.campNote=n;if(r==null)return;save();
  const M=UI.modal={type:"thdone",k};render();if(JUICE_RM()){AU.sfx("build");return;}AU.sfx("cuham");buzz([10,140,10,140,14]);setTimeout(()=>{if(UI.modal!==M)return;AU.sfx("cupop");buzz(26);const e=document.querySelector(".cu-st");if(e&&typeof grConf==="function"){const q=e.getBoundingClientRect();grConf(q.left+q.width/2,q.top+q.height*.55,24);}},640);}});
/* the merit number is back on the activity shelf, on the line that was there anyway; the shelf opens on the shrine's own cover while a step is waiting */
{const _h=campActsHTML;campActsHTML=function(){const S=thS(),M=UI.modal;if(S&&M&&!M.pick&&!M.at&&!G.campUsed){const k=thKey(S);if(k&&G.cash>=CAMP_ACTIONS[k].cost)M.at=k;}const h=_h.apply(this,arguments);
  if(!S||!M||M.pick||h.includes('class="ghbar'))return h;const c=`<button class="ghbar thm${S.merit<25?" low":""}" data-act="ghhelp">拳馆功德 <b>${S.merit}</b>/100</button>`;
  return h.includes('<div class="abrow">')?h.replace('<div class="abrow">',a=>a+c):h.replace(/<p class="meta">[^<]*<\/p>/,a=>`${a}<div class="abrow">${c}</div>`);};}
