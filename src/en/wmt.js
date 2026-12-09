/* v1.91.360 (Man, 8 Dec): women's Muay Thai, the real story behind the game — and a proper celebration when the camp wins the province.
   Real events are told with made-up stadium and camp names, the way the rest of the game does it.
   Hooks: newsItems (ui.js) · startLine (data.js) · EV_MUST (ui.js) · quiz questions pushed into QS_Q. */

/* ---- news bar: one item every third week ---- */
const WMT_NEWS=[
 "A big Bangkok stadium opens a women's division for the first time in decades. The ticket line reaches the street",
 "This year's big tournament pays the women's champion exactly what the men's gets. Old krus say, 'Back then nobody believed this day would come'",
 "The provincial boxing association trains its first class of women referees. Seats fill in two days",
 "Camps across the province open women's Muay Thai classes. New students nearly double",
 "Some temple-fair rings still make women crawl under the ropes. Netizens argue about it all night",
 "A 70-year-old kru recalls, 'Women couldn't even touch the ring back then. Today my student is a women's champion.'",
 "Another world title for a Thai woman fighter. Her wai khru in a foreign ring is all over social media"];
function wmtNews(G){if(!G||(G.week||0)%3!==0)return null;const i=Math.floor(((G.season||1)*17+(G.week||0))/3)%WMT_NEWS.length;return WMT_NEWS[i];}

/* ---- ring call: now and then, round 1 of a proper bout ---- */
const WMT_CALL=["A women's bout, folks! Once upon a time women couldn't even touch the ring, and tonight they're the main event!",
 "Whoever said women's bouts are just undercard filler is about to see the real thing tonight!",
 "Both fighters step proudly over the ropes! These days the ring belongs to everyone, folks!"];
const WMT_TIERS={local:1,district:1,semi:1,final:1,special:1};
function wmtCall(F){if(!F||F.round!==1||!WMT_TIERS[F.tier])return "";const id=(F.A&&F.A.f&&F.A.f.id)||"",h=((F.week||0)*7+id.length*3+((F.B&&F.B.f&&F.B.f.id)||"").length)%9;
  return h===0?WMT_CALL[((F.week||0)+id.length)%WMT_CALL.length]+" ":"";}

/* ---- quiz show: real history, checked against news and the Ministry of Culture ---- */
if(typeof QS_Q!=="undefined"&&Array.isArray(QS_Q)&&QS_Q.length>=3){QS_Q[1].push(
 ["On what date is Thailand's National Muay Thai Day?",["February 6","March 17","April 13","1 May"],0,"The day King Suea, the Father of Muay Thai, came to the throne"],
 ["Which king is honored as the “Father of Muay Thai”?",["King Suea (the Tiger King)","King Ramkhamhaeng","King Taksin","King Narai"],0,""]);QS_Q[2].push(
 ["For about how long did Rajadamnern Stadium bar women fighters before letting them fight for the first time?",["About 77 years","5 years","It never banned them","200 years"],0,"Thailand's first stadium opened its ring to women at RWS"],
 ["In RWS 2023, how did the women's champion's prize compare with the men's?",["Exactly the same","Half as much","No prize money","A gift instead"],0,"Both tournament champions got 3 million baht"],
 ["By an old custom at some stadiums, how did women fighters enter the ring?",["Crawl under the bottom rope","Step over the top rope","Climb up a corner post","Leap over the whole ring"],0,"From an old belief that women shouldn't pass over the ring ropes"]);}

/* ---- the championship parade (each year the camp wins the province) ---- */
const WMT_RING={pailin:"The lab has a graph for everything except this crowd… Ploy, your big sister did it.",prod_B:"Logging… no. Baiyok's hands are shaking too much to write. Manager, please remember this for her.",kati:"Grandpa… I made it up here! Manager! We did it!",
 mali:"Mom must be watching the stream! Mom~ Mali's a champion~!",
 rin:"Everything went according to plan… except the tears. Those weren't in the plan.",
 ploy:"This belt is heavier than I thought… I'm giving it to everyone who stood beside me this year.",
 fah:"See?! Fah told you Fah's the strongest! …Manager, don't look at Fah's face right now!"};
const WMT_PARADE={pailin:"I haven't ridden in the back of a pickup since I was fifteen. I'd forgotten how good this wind feels.",prod_B:"People are waving on both sides of the road. Baiyok can't count them fast enough… She'll skip counting today.",kati:"When I was little I rode in the back of this pickup to temple-fair fights. Today I'm riding home with a belt…",
 mali:"Mali's arm is tired from waving~ Who handed me more khanom khrok?!",
 rin:"About three hundred people lining the road… no, I can't count fast enough.",
 ploy:"I'm not used to people waving at me like this. …It's not bad, though.",
 fah:"Everyone's waving at Fah! …Not at Fah? Fine. They're waving at our camp!"};
function wmtChamps(G){return Object.values(G.champ||{}).filter(id=>G.F[id]&&G.F[id].camp==="player");}
/* v1.91.362 (Man, 8 Dec): the parade is the spectacle now — the ring moment already plays in the belt award, so this is the next day:
   a flower-decked pickup, klong yao drums, the whole tambon at the temple ground, and a painted picture of her that you only see by winning */
function champParadeSteps(G){const ids=wmtChamps(G);if(!ids.length)return [];const c=ids[0],
  times=(G.honors||[]).filter(h=>h.kind==="province"&&h.id===c).length;
  const cgOf=id=>`cg_champ_${id}`,hasCG=id=>["kati","mali","rin","ploy","fah","pailin","prod_B"].includes(id);
  const out=[{inject:G=>{try{AU.startMusic("parade");}catch(e){}G.champCG=G.champCG||{};ids.forEach(id=>{if(hasCG(id))G.champCG[id]=G.season||1;});return [];}},
   G.casual?{n:"nar",bg:"market_morning",t:`Next morning, the neighbourhood around ${G.casual.camp||"Camp"} puts a loudspeaker pickup together, covered in marigolds, and comes to collect you at the camp. Kru Daeng sits in the back, looking like he didn't want to come but won't get off.`}:{n:"nar",bg:"market_morning",t:times>1?"Next morning, the pickup parade rolls into the tambon again. This year the villagers had their banners and garlands ready since last night.":"Next morning, Uncle Wang rides his motorbike taxi ahead of a pickup truck with loudspeakers, covered in marigolds from bumper to bumper. Auntie Taew waves her pha khao ma from outside the som tam stall."},
   {n:"nar",bg:"temple",t:"The parade turns into the temple grounds. A klong yao drum troupe picks up the beat, tum, tum, ting. The whole tambon lines both sides, and so many people hang garlands on her that you can barely see her face."}];
  ids.forEach((id,k)=>{const cg=hasCG(id)?cgOf(id):null,st=x=>cg?{...x,cg}:x;
   out.push(st({n:id,f:"happy",l:"fight",t:WMT_RING[id]||(k?"Two divisions, two belts, one camp!":"Thank you all for believing in me! This belt belongs to Sirichai Camp!")}),
    st({n:id,f:"flustered",l:"fight",t:WMT_PARADE[id]||"I never thought this many people in the village would come out to wait for us…"}));});
  out.push({n:"coach",t:times>1?"You can cry, but wave to everyone first… and maybe cry a bit less than last year.":"No crying yet. Wave to every last one of them first, then you can go cry behind the chapel."},
   G.casual?{n:"nar",bg:typeof qcHome==="function"?qcHome(G):"camp",t:`The parade pulls back up in front of ${G.casual.camp||"Camp"} Everyone squeezes in for a group photo. You stand at the edge, where hired trainers usually stand… but ${G.F[c].name} pulls you into the middle of the photo`}:{n:"nar",bg:"camp",t:"The parade stops at the Sirichai sign. The belt goes up in the hall of honor, and everyone squeezes in for a group photo in front of the practice ring."},
   {inject:()=>{try{if(typeof UI!=="undefined"&&UI){UI.ccard=UI.ccard||{mood:"sunset",theme:"dex",lineup:1};UI.ccard.theme="gold";UI.ccard.lineup=1;}}catch(e){}try{AU.startMusic("hub");}catch(e){}return [];}},
   {n:"nar",t:G.casual?"📸 The champion's parade picture is now in the Hall of Fame":"📸 The parade picture is now in the Hall of Fame · Tap 📸 on the camp screen to save a \"Champion Gold\" camp card to show your friends"});
  return out;}

/* ---- Grandpa Chai took in girls when no camp would ---- */
function wmtChaiSteps(){return [
 {n:"nar",bg:"night",t:"One night after training, you find Coach Daeng wiping an old photo in a wooden frame: Grandpa Chai standing beside a tiny girl in boxing shorts far too big for her."},
 {n:"coach",t:"When Grandpa Chai started training Kati, the whole district laughed at him. Camps back then didn't take girls. Some stadiums wouldn't even let a woman touch the ropes."},
 {n:"coach",t:"Some of the older fighters left the camp over it. Grandpa Chai didn't stop anyone. He just said, 'A punch doesn't ask who threw it.'"},
 {n:"kati",f:"flustered",l:"casual",t:"Coach! Not this story again…"},
 {n:"kati",f:"sad",l:"casual",t:"At my first temple-fair fight, they made me crawl under the bottom rope to get in, because girls weren't allowed over it. My face went numb, I was so ashamed."},
 {n:"kati",f:"happy",l:"casual",t:"When we got back to camp, Grandpa took my hand and walked me over the top rope of the practice ring. He said, 'In this camp, you can always step over.'"},
 {n:"coach",t:"That's why this camp is what it is. Every girl the other camps turned away, Grandpa Chai took in."},
 {choice:[
  {t:"Grandpa Chai was ahead of his time",fx:G=>add(G,"kati","bond",3),then:[{n:"kati",f:"happy",l:"casual",t:"He was! …And now that job belongs to you, Manager."}]},
  {t:"From now on, every ring lets them step over the ropes",fx:G=>add(G,"kati","trust",3),then:[{n:"coach",t:"Easy to say… but win enough titles and every stadium will open the way for us."}]}]},
 {n:"nar",t:"The old photo goes back on its nail, beside the ropes of the practice ring that no one here has ever had to crawl under."}];}

if(typeof EVENTS!=="undefined")EVENTS.push(
 {id:"champ_parade",annual:true,pri:90,look:"fight",bg:"market_morning",parade:true,when:G=>G.week>=49&&wmtChamps(G).length>0,steps:[{inject:G=>champParadeSteps(G)}]},
 {id:"chai_girls",pri:20,look:"train",bg:"night",when:G=>(G.season||1)===1&&G.week>=9&&G.week<=40&&!!(G.seen&&G.seen.prologue)&&inCamp(G,"kati"),steps:wmtChaiSteps()});
