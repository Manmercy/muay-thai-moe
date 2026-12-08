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
const WMT_RING={kati:"Grandpa… I made it up here! Manager! We did it!",
 mali:"Mom must be watching the stream! Mom~ Mali's a champion~!",
 rin:"Everything went according to plan… except the tears. Those weren't in the plan.",
 ploy:"This belt is heavier than I thought. …I'm giving it to all of Sirichai Camp.",
 fah:"See?! Fah told you Fah's the strongest! …Manager, don't look at Fah's face right now!"};
const WMT_PARADE={kati:"When I was little I rode in the back of this pickup to temple-fair fights. Today I'm riding home with a belt…",
 mali:"Mali's arm is tired from waving~ Who handed me more khanom khrok?!",
 rin:"About three hundred people lining the road… no, I can't count fast enough.",
 ploy:"I'm not used to people waving at me like this. …It's not bad, though.",
 fah:"Everyone's waving at Fah! …Not at Fah? Fine. They're waving at our camp!"};
function wmtChamps(G){return Object.values(G.champ||{}).filter(id=>G.F[id]&&G.F[id].camp==="player");}
function champParadeSteps(G){const ids=wmtChamps(G);if(!ids.length)return [];const c=ids[0],names=ids.map(id=>G.F[id].name).join(" and "),
  times=(G.honors||[]).filter(h=>h.kind==="province"&&h.id===c).length;
  const out=[{n:"nar",bg:"final",t:`The referee raises the hand of ${names}. The pi java switches to a victory tune and the whole stadium rises at once.`},
   {n:"nar",t:`${G.F[c].name} kneels in the middle of the ring, bows toward the corner where Coach Daeng stands, then turns to wai the crowd on all four sides in thanks.`},
   {n:c,f:"happy",l:"fight",t:WMT_RING[c]||"Thank you all for believing in me! This belt belongs to Sirichai Camp!"}];
  if(ids[1])out.push({n:ids[1],f:"happy",l:"fight",t:WMT_RING[ids[1]]||"Two divisions, two belts, one camp!"});
  out.push({n:"coach",t:times>1?"Cry if you want, but wai the whole crowd first. …A bit less crying than last year would be nice.":"No crying yet. Wai the whole crowd first, then you can cry in the truck."},
   {n:"nar",bg:"market_morning",t:times>1?"Next morning, the pickup parade rolls through the village again. This year the neighbors had banners ready since yesterday.":"Next morning, Uncle Wang's motorbike leads a loudspeaker pickup through the village. Auntie Taew waves a pha khao ma in front of her som tam stall."},
   {n:c,f:"flustered",l:"fight",t:WMT_PARADE[c]||"I never thought this many people in the village would come out to wait for us…"},
   {n:"nar",bg:"camp",t:`The parade stops at the Sirichai sign. The belt goes up in the hall of honor, and everyone squeezes in for a group photo in front of the practice ring.`},
   {inject:()=>{try{if(typeof UI!=="undefined"&&UI){UI.ccard=UI.ccard||{mood:"sunset",theme:"dex",lineup:1};UI.ccard.theme="gold";UI.ccard.lineup=1;}}catch(e){}return [];}},
   {n:"nar",t:"📸 This photo is in the year's album now · Tap 📸 on the camp page to save a “Champion gold” camp card and show it off."});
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
 {id:"champ_parade",annual:true,pri:90,look:"fight",bg:"final",when:G=>G.week>=49&&wmtChamps(G).length>0,steps:[{inject:G=>champParadeSteps(G)}]},
 {id:"chai_girls",pri:20,look:"train",bg:"night",when:G=>(G.season||1)===1&&G.week>=9&&G.week<=40&&!!(G.seen&&G.seen.prologue)&&inCamp(G,"kati"),steps:wmtChaiSteps()});
