/* v1.91.567 (Man 28 Dec: "put PostHog on every new spot, in detail"): what the New Year patch added. No names, no typed text — only which button, which place, how long. Loads last, so every action exists by now */
{const T=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,o||{});}catch(e){}},W=(k,f)=>{if(typeof ACT==="undefined"||typeof ACT[k]!=="function")return;const o=ACT[k];ACT[k]=function(d,e){try{f(d||{},e);}catch(x){}return o.apply(this,arguments);};},g=()=>typeof G!=="undefined"&&G&&G.player?G:null;
 /* the popups: how long they were read, and which way out */
 let pop=null;const mt=()=>UI.modal&&UI.modal.type;setInterval(()=>{try{const m=mt();if(["whatsnew","rgsoon","fbpop","want","xlast","demopick","demoend"].includes(m)){if(!pop||pop.m!==m)pop={m,t:Date.now(),id:UI.modal.id||null};}else if(pop){T("popup_read",{type:pop.m,id:pop.id,s:Math.round((Date.now()-pop.t)/1000)});pop=null;}}catch(e){}},500);
 W("newsok",()=>T("popup_ok",{type:"whatsnew",id:UI.modal&&UI.modal.id||null}));W("rgsoonok",()=>T("popup_ok",{type:"rgsoon"}));for(const k of ["rgsoonmail","rgsoonway"])W(k,()=>T("popup_ok",{type:k,arc:g()&&typeof saCurArc==="function"?saCurArc(G):null}));W("rgsoontry",()=>T("popup_ok",{type:"rgsoon_try"}));W("rgsoonopen",()=>T("rgsoon_open",{from:mt()||"page"}));
 W("fbpopen",()=>T("feedback_open",{from:mt()||UI.tab}));
 /* the truck and the map */
 /* the chapter's own file arrives later, so its buttons are wrapped when they exist */
 const late=setInterval(()=>{if(typeof ACT==="undefined"||typeof ACT.rgtravel!=="function")return;clearInterval(late);W("rgtravel",(d,e)=>T("travel_open",{from:e&&e.target&&e.target.closest&&e.target.closest(".tripvan")?"truck":mt()||UI.tab,ready:typeof tkState==="function"?tkState(G):null,belts:typeof fanBelts==="function"?fanBelts(G):null}));},2500);
 /* the demo */
 W("demogo",d=>T("demo_pick",{region:d.v}));for(const k of ["demoout","demoagain","demoretry"])W(k,()=>T("demo_exit",{how:k.slice(4),region:G&&G.demo&&G.demo.r,end:G&&G.demo&&G.demo.end||null,weeks:g()?gameWeek(G):null}));
 for(const k of ["buyfac","hirestaff","hiredept","hiremaster","crewhire","decorbuy","keephire","brhire"])W(k,d=>{if(g()&&G.demo)T("demo_locked",{what:k,id:d.v||d.id||null});});
 /* camp activities: covers turned, how it was started, what was picked */
 let flips=0,at0=0;W("campacts",()=>{flips=0;at0=Date.now();});W("abgo",()=>flips++);W("abview",d=>T("activity_view",{v:d.v}));
 for(const [k,h] of [["abdo","auto"],["abmg","play"]])W(k,d=>T("activity_start",{id:d.v,how:h,flips,s:at0?Math.round((Date.now()-at0)/1000):null,view:SETTINGS.actView||"album"}));
 /* the shop in front of the camp, gifts, AUTO */
 W("merchopen",()=>T("shop_order_open",{from:document.querySelector(".oflow")?"low_strip":mt()||UI.tab,lv:g()&&G.fac&&G.fac.shop||0}));W("buyfac",d=>{if(d.v==="shop"&&g()&&!G.demo)T("shop_upgrade",{from:G.fac.shop||0});});
 W("grpick",d=>T("gift_wheel",{pick:d.v||d.i||null,how:"wheel"}));W("grall",()=>T("gift_wheel",{how:"choose_myself"}));W("svgive",d=>T("gift_souvenir",{id:d.v,girl:d.id}));
 W("fauto",()=>T("auto_toggle",{on:!(UI.fight&&UI.fight.auto),tier:UI.fight&&UI.fight.b&&UI.fight.b.tier||null}));
 if(typeof fanWin==="function"){const o=fanWin;fanWin=function(G2,d){const n=students(G2),r=o.apply(this,arguments);T("belt_fans",{dest:d,students:students(G2)-n,belts:fanBelts(G2)+1});return r;};}}
