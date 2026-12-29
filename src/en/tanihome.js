/* ================= v1.91.587 (Man, 29 Dec: "I don't know where to go to build the shrine") =================
   Nang Tani's shrine could only be built from a cover near the end of the camp-activity shelf, and the merit number it waits for was no longer shown anywhere (the list drawn since the
   activity shelf replaced the old one left the merit bar out). It now stands with the other buildings, next to the old hermit's shrine: what is missing, the button when it is time, and four steps to tap open.
   Same price and same conditions; from here it does not use up the week's camp activity, like every other building. */
const thS=()=>typeof G!=="undefined"&&G&&!G.casual&&G.gh&&G.gh.on&&window.GHX?GHX.ghSt(G):null;
const thKey=S=>S.shrine?null:S.sq===2?"gh_wood":S.sq===4?"gh_shrine":null,TH_ART=`<img class="fu" src="${ASSET}camp/shrine_tanee.webp" alt="" draggable="false">`;
/* what she waits for, in a few words */
function thWait(S){if(S.sq===1)return "Kru Daeng is finding the spot";if(S.sq===3)return "She will ask you in a dream";const y=GHX.ghYear(G),w=dateWeek(25,9)+1; /* the week Lent is over */
  return y<=1?`Next year, week ${w}`:S.merit<50?`Camp merit ${S.merit}/50`:G.week<w?`Opens week ${w}`:"The abbot is on his way";}
function thBtn(S,big){const k=thKey(S);if(!k)return "";const c=CAMP_ACTIONS[k].cost;return `<button class="btn ${big?"primary":"sm gold"}" data-act="thbuild" data-v="${k}" ${G.cash<c?"disabled":""}>${k==="gh_wood"?"Order teak":"Build"} ${fmt(c)}</button>`;}
function thTile(){const S=thS();if(!S)return "";const lv=S.shrine?GHX.ghSlv(G):0,go=thKey(S);
  return `<div class="cut${S.shrine?"":" new"}${S.shrine||go?"":" lock"}" data-cu="tani"><button class="cu-p" data-act="${S.shrine?"ghshrine":"thopen"}" aria-label="Nang Tani's shrine">${TH_ART}${S.shrine?cuPips(lv,5):"<em>Not built</em>"}</button><b>Nang Tani's shrine</b><small>${S.shrine?"Watches over the camp":"No more hauntings · faster recovery"}</small>
      ${S.shrine?`<button class="btn sm" data-act="ghshrine">Visit</button>`:thBtn(S)||`<button class="cu-l" data-act="thopen">${thWait(S)}</button>`}</div>`;}
{const _f=facPageHTML;facPageHTML=function(){let h=_f.apply(this,arguments);const S=thS();if(!S)return h;
  if(thKey(S)&&G.cash>=CAMP_ACTIONS[thKey(S)].cost)h=h.replace(/(data-act="cutab" data-v="home">[^<]*)(<i class="cu-dot"[^>]*><\/i>)?/,(a,b)=>`${b}<i class="cu-dot" aria-label="Upgrade available"></i>`);
  if(!/aria-selected="true" data-act="cutab" data-v="home"/.test(h))return h;
  return thKey(S)?h.replace('<div class="cu-grid">',a=>a+thTile()):h.replace(/<\/div><\/section>$/,a=>thTile()+a);};}
/* the way there, four short steps */
UPG_MODAL.thopen=()=>{const S=thS();if(!S)return "";const q=S.sq||0,L=[[q>=1,`Camp merit 50 after Buddhist Lent ${q?"":` <em>${S.merit}/50</em>`}`],[q>=3,`Order teak ${fmt(CAMP_ACTIONS.gh_wood.cost)}`],[q>=4,"Answer her questions in a dream"],[!!S.shrine,`Build the shrine ${fmt(CAMP_ACTIONS.gh_shrine.cost)}`]],at=L.findIndex(x=>!x[0]);
  return `<div class="cuo"><div class="cu-st new">${TH_ART}</div><h2>Nang Tani's shrine</h2><ol class="thl">${L.map(([ok,t],i)=>`<li class="${ok?"ok":i===at?"on":""}"><i>${ok?"✓":i+1}</i><span>${t}</span></li>`).join("")}</ol>${thKey(S)||!q&&GHX.ghYear(G)>1&&S.merit<50?"":`<p class="meta">${thWait(S)}</p>`}</div>
   <div class="mfoot"><button class="btn" data-act="closeModal">Back</button>${thBtn(S,1)||(q||S.merit>=50?"":`<button class="btn primary" data-act="campacts">Make merit</button>`)}</div>`;};
UPG_MODAL.thdone=m=>`<div class="cuo cuu"><div class="cu-st${m.k==="gh_wood"?" new":""}"><div class="cu-nw">${TH_ART}</div><i class="cu-ham">${PIC("p_hammer")||"🔨"}</i>${Array.from({length:9},(_,i)=>`<i class="cu-du" style="--i:${i}"></i>`).join("")}${Array.from({length:10},(_,i)=>`<i class="cu-sp" style="--i:${i}"></i>`).join("")}</div>
   <div class="cu-rs"><h2>${m.k==="gh_wood"?"The teak has arrived":"Nang Tani's shrine is finished!"}</h2><p class="meta">${m.k==="gh_wood"?"Next week she will question you in a dream":"She lives behind the camp. Talk to her from the People tab"}</p></div></div><div class="mfoot"><button class="btn primary" data-act="closeModal">Done</button></div>`;
Object.assign(ACT,{thopen:()=>{UI.modal={type:"thopen"};AU.sfx("ui");render();},
 thbuild:d=>{const S=thS(),k=S&&thKey(S);if(!k||k!==d.v||G.cash<CAMP_ACTIONS[k].cost)return;const u=G.campUsed,n=G.campNote;G.campUsed=null;const r=doCampAction(G,k);G.campUsed=u;G.campNote=n;if(r==null)return;save();
  const M=UI.modal={type:"thdone",k};render();if(JUICE_RM()){AU.sfx("build");return;}AU.sfx("cuham");buzz([10,140,10,140,14]);setTimeout(()=>{if(UI.modal!==M)return;AU.sfx("cupop");buzz(26);const e=document.querySelector(".cu-st");if(e&&typeof grConf==="function"){const q=e.getBoundingClientRect();grConf(q.left+q.width/2,q.top+q.height*.55,24);}},640);}});
/* the merit number is back on the activity shelf, on the line that was there anyway; the shelf opens on the shrine's own cover while a step is waiting */
{const _h=campActsHTML;campActsHTML=function(){const S=thS(),M=UI.modal;if(S&&M&&!M.pick&&!M.at&&!G.campUsed){const k=thKey(S);if(k&&G.cash>=CAMP_ACTIONS[k].cost)M.at=k;}const h=_h.apply(this,arguments);
  if(!S||!M||M.pick||h.includes('class="ghbar'))return h;const c=`<button class="ghbar thm${S.merit<25?" low":""}" data-act="ghhelp">Camp merit <b>${S.merit}</b>/100</button>`;
  return h.includes('<div class="abrow">')?h.replace('<div class="abrow">',a=>a+c):h.replace(/<p class="meta">[^<]*<\/p>/,a=>`${a}<div class="abrow">${c}</div>`);};}
