// ================= MUAY THAI MOE v1.3 — UI =================
const VERSION="1.91.631";
const CUR_LANG=(typeof window!=="undefined"&&window.LANG)||"th";
if(typeof window!=="undefined")setTimeout(()=>{try{fansLoad();}catch(e){}},1500);
const TH_LABEL=String.fromCharCode(3652,3607,3618);
function langSwitch(cls){return `<div class="langsw ${cls||""}" role="group" aria-label="Language">${[["th",TH_LABEL],["en","EN"],["ja","日本語 β"],["zh","中文 β"]].map(([k,l])=>`<button class="lsb ${CUR_LANG===k?"on":""}" data-act="setlang" data-v="${k}" aria-pressed="${CUR_LANG===k}">${l}</button>`).join("")}</div>`;}
const SAVE_KEY="mtm-save-v13";
const CANON_IDS=["kati","mali","rin","ploy","fah"];
/* v1.91.122: main-fighter rooms in use — the five heroines in camp plus regional champions who joined */
const dormUsed=G=>[...CANON_IDS,"prod_B"].filter(id=>G.F[id]&&G.F[id].camp==="player"&&(id!=="prod_B"||G.xlov&&G.xlov.prod_B!=null||G.xl&&G.xl.prod_B)).length+Object.keys((G.region&&G.region.joined)||{}).filter(c=>G.F[c]&&G.F[c].camp==="player").length;
const REGIONAL_IDS=["baibua","tabtim","alicia","chaba"];
/* Full-resolution source portraits. Other expressions keep their approved art. */
const STAND_PNG=new Set(CANON_IDS.flatMap(id=>[`${id}_casual`,...['happy','sad','flustered'].map(m=>`${id}_fight_${m}`)]).concat(REGIONAL_IDS.flatMap(id=>[`${id}_casual`,`${id}_casual_flustered`,`${id}_casual_pout`,...['happy','sad','flustered','angry','surprised'].map(m=>`${id}_fight_${m}`)])).concat(["mali_casual_flustered", "mali_casual_pout", "fah_casual_pout", "fah_fight_angry", "kati_fight_angry", "mali_fight_angry", "ploy_fight_angry", "rin_fight_angry", "kati_thai", "rin_thai", "mali_thai", "ploy_thai", "fah_thai", "fah_thai_fl", "rin_casual_pout", "kati_casual_pout", "ploy_casual_flustered","kati_thai_fl","rin_thai_fl","mali_thai_fl","ploy_thai_fl","rin_casual_flustered","ploy_casual_pout"]));
["npc_baiyok_casual","npc_baiyok_casual_flustered","npc_baiyok_casual_pout",...["happy","sad","angry","flustered"].flatMap(m=>[`npc_baiyok_white_${m}`,`npc_baiyok_black_${m}`]),"npc_baiyok_white_surprised","npc_baiyok_white_cry","npc_baiyok_train","kati_casual_flustered","fah_casual_flustered","pailin_casual","pailin_casual_flustered","pailin_casual_pout",...['happy','sad','angry','surprised','flustered'].map(m=>`pailin_fight_${m}`)].forEach(k=>STAND_PNG.add(k));
CANON_IDS.flatMap(id=>[`${id}_thai_sad`,`${id}_thai_pout`]).forEach(k=>STAND_PNG.add(k));
/* v1.91.193 (Man): angry fight art loads as full-size WebP (same 1024x1536 picture, ~1/7 the bytes) so a special-move cut-in never waits on a 2 MB PNG */
const STAND_PNG_FORCE=new Set(["pailin_fight_angry","npc_petchara","pailin_casual_sad","npc_baiyok_casual_sad",...["kati","mali","rin","ploy"].map(k=>k+"_casual_sad"),...["kati","mali","rin","ploy","fah"].map(k=>k+"_fight_shy")]);
/* v1.91.329 (Man): a real sad face in casual clothes (sad lines used to show the sulky pout) and a shy face in fight clothes */
const CASUAL_SAD=new Set(["kati","mali","rin","ploy","pailin","prod_B"]) /* Fah keeps her squatting pout for sad lines (Man) */,SHY_IDS=new Set(["kati","mali","rin","ploy","fah"]); /* v1.91.327 audit vs Source Art: Pailin's angry .webp was her old outfit; Petchara's .png is the current art */
const standArt=key=>`${ASSET}${key}.webp`; /* v1.91.334: every portrait is high-quality WebP (about 8x smaller than the old PNGs, same look) */
const CHAMP_IDS=[...REGIONAL_IDS,"lada"];/* v1.89.14: Lada (Naka) joins the scene cast */ /* v1.90 (hidden): the four regional champions — full portraits in scenes like the heroines */
const castId=id=>CANON_IDS.includes(id)||CHAMP_IDS.includes(id);
let G=null;
const UI={tab:"home",scene:null,fight:null,modal:null,creator:null,ending:null,montage:null,speed:1,title:"tap",fsub:"offers",rdiv:"A",ptab:"over",tipIdx:0,advCache:{},toast:null,look:"fight"};
const $app=document.getElementById("app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const val=(x,...a)=>typeof x==="function"?x(G,...a):x;
// v1.5: the big portrait carries the emotion. fight: happy/sad/flustered/angry · casual: normal/flustered/pout · train: normal only (other moods fall back to the main fight outfit)
// v1.9: the fight art has no blush face — its "flustered" art is a startled face, so only real surprises use it
const SURPRISE=/^(…)?\s*(ใครน่ะ|ห้ะ|หา[!?]|เอ๊ะ|อ๊ะ|อะไรนะ|จริงเหรอ|ตะ… |เดี๋ยว|ว้าย|อุ๊ย)/;
const moodFor=(mood,look,text)=>{if(look==="thai"||look==="xmas")return mood;if(mood==="surprised")return look==="casual"?"flustered":"surprised";
  if(look!=="casual"&&mood==="flustered")return SURPRISE.test(text||"")?"surprised":"shy";return mood;};
const FMOOD=m=>m==="surprised"?"flustered":m==="pout"?"sad":["happy","sad","angry"].includes(m)?m:"happy";
/* v1.91.412 (Man): in Quick Mode the coach is Chomphu, a friend who pulls you in as manager (Kru Daeng's daughter, never said outright). Story Mode keeps Kru Daeng. */
const QCOACH_NAME="チョムプー",qCoachOn=()=>typeof casualOn==="function"&&typeof G!=="undefined"&&casualOn(G),coachNm=()=>qCoachOn()?QCOACH_NAME:"クルー・デーン";
const qCoachArt=mood=>"qcoach"+(["happy","flustered","playful"].includes(mood)?"_happy":["angry","sad","pout","serious"].includes(mood)?"_angry":mood==="surprised"?"_surprised":"");
const stand=(id,look,mood)=>{if(look&&typeof festArt==="function"){const k=festArt(id,look,mood);if(k)return `${ASSET}${k}.webp`;}/* v1.91.593: the clothes of a festival event */if(id==="coach"&&qCoachOn())return `${ASSET}${qCoachArt(mood)}.webp`;if(id==="coach"&&typeof santaOn==="function"&&santaOn()&&!opNight())look="xmas"; /* v1.91.355 (Man): Kru Daeng is Santa all through the festival */if(look==="xmas"&&typeof xmasArt==="function"){const k=xmasArt(id,mood);if(k)return `${ASSET}${k}.webp`;}if(look==="xfun"&&typeof xfunArt==="function"){const k=xfunArt(id);if(k)return `${ASSET}${k}.webp`;} /* v1.91.288 Christmas event outfits */
  if(id==="coach")return `${ASSET}coach.png`;
  // v1.81: Loy Krathong Thai dress — happy + flustered art only; gold-tier players can dress the girls in it off-stage
  /* v1.91.97 (Man): the Thai dress is for the Loy Krathong event only — no more swapping casual for it in other scenes */
  if(look==="thai"&&THAI_IDS.includes(id))return standArt(`${id}_thai${thaiSuf(mood)}`);
/* v1.91.122: Baiyok as a speaker — her own casual art, white fighting kit once she is free (black-gold before) */
  if(id==="prod_B"){if(look==="train")return standArt("npc_baiyok_train");if(look==="casual")return standArt(`npc_baiyok_casual${mood==="flustered"?"_flustered":mood==="sad"?"_sad":["angry","pout"].includes(mood)?"_pout":""}`);if(mood==="shy")mood="flustered"; /* v1.91.334: shy (fight clothes) = her own flustered art */
  const fr=typeof byFree==="function"&&byFree(G),m=["happy","sad","angry","flustered","surprised","cry","grin"].includes(mood)?mood:"happy";return standArt(`npc_baiyok_${fr?"white":"black"}_${!fr&&(m==="surprised"||m==="grin")?"happy":!fr&&m==="cry"?"sad":m}`);}
  if(id==="lada"&&mood==="glow")return standArt("lada_casual_glow"); /* v1.91.286: hood shadow, glowing eyes (her reveal) */
  if(id==="lada"&&mood==="beckon")return standArt("lada_fight_beckon");
  if(id==="pailin")return standArt(look==="casual"?`pailin_casual${mood==="flustered"?"_flustered":mood==="sad"?"_sad":["angry","pout"].includes(mood)?"_pout":""}`:`pailin_fight_${mood==="shy"?"flustered":["happy","sad","angry","surprised","flustered"].includes(mood)?mood:FMOOD(mood)}`);
  if(look==="casual"){const v=mood==="flustered"?"_flustered":mood==="sad"&&CASUAL_SAD.has(id)?"_sad":["pout","angry","sad"].includes(mood)?"_pout":"";return standArt(`${id}_casual${v}`);}
  /* v1.91.329 (Man): shy lines in fight/training clothes get a blushing picture instead of a smile */
  if(mood==="shy")return standArt(`${id}_fight_${SHY_IDS.has(id)?"shy":"happy"}`);
  /* v1.91.336 (Man): the five heroines sulk in fight/training clothes with their own pout (it used to show the sad face) */
  if(mood==="pout"&&SHY_IDS.has(id))return standArt(`${id}_fight_pout`);
  /* v1.91.328: the regional champions have their own "surprised" fight art (it used to be swapped for flustered) */
  if(mood==="surprised"&&REGIONAL_IDS.includes(id))return standArt(`${id}_fight_surprised`);
  // v1.8: one main outfit — training scenes use the fight outfit too, so clothes never flip mid-scene
  return standArt(`${id}_fight_${FMOOD(mood)}`);};
const THAI_IDS=["kati","mali","rin","ploy","fah"];
// v1.91.48: sad + pout Thai-dress art — with THAI_XP on, every mood has its own picture and the casual-clothes guard is off
const THAI_XP=true;const thaiSuf=m=>THAI_XP&&m==="sad"?"_sad":THAI_XP&&["pout","angry"].includes(m)?"_pout":["flustered","surprised","pout","sad","angry"].includes(m)?"_fl":"";
const faceSrc=(id,mood,look)=>id==="q_kh_me"?`${ASSET}npc_khing_face.webp`:id==="q_tani_ally"&&typeof taniFace==="function"?taniFace():look==="xfun"&&typeof xfunArt==="function"&&xfunArt(id)?`${ASSET}${xfunArt(id)}_face.webp`:id==="coach"&&qCoachOn()?`${ASSET}${qCoachArt(mood)}_face.webp`:(id==="coach"&&typeof santaOn==="function"&&santaOn()?look="xmas":0,look==="xmas")&&typeof xmasArt==="function"&&xmasArt(id,mood)?`${ASSET}${xmasArt(id,mood)}_face.webp`:id==="prod_B"&&look==="train"&&typeof byFree==="function"&&byFree(G)?`${ASSET}npc_baiyok_train_face.webp`:id==="prod_B"?stand(id,look==="casual"||!look?"casual":look,mood).replace(/\.(png|webp)$/,"_face.webp"):look==="thai"&&THAI_IDS.includes(id)?`${ASSET}${id}_thai${thaiSuf(mood)}_face.${["sad","pout","angry"].includes(mood)?"webp":"webp"}`:id==="coach"?`${ASSET}coach_face.webp`:id==="pailin"?`${ASSET}${look==="casual"?`pailin_casual${mood==="flustered"?"_flustered":mood==="sad"?"_sad":["angry","pout"].includes(mood)?"_pout":""}_face`:`pailin_fight_${["happy","sad","angry","surprised","flustered"].includes(mood)?mood:FMOOD(mood)}_face`}.webp`:look&&look!=="fight"&&look!=="thai"?`${ASSET}${id}_${look}_face.${REGIONAL_IDS.includes(id)||id==="fah"&&look.startsWith("casual")||id==="kati"&&look==="casual_flustered"?"webp":"webp"}`:`${ASSET}${id}_${["happy","sad","flustered"].includes(mood)||REGIONAL_IDS.includes(id)&&["angry","surprised"].includes(mood)?mood:"happy"}_face.${REGIONAL_IDS.includes(id)?"webp":"webp"}`;
const BGIMG={dm:"bg_dm.webp",boat:"bg_boat.webp",temple_dusk:"bg_temple_dusk.webp",amphawa_night:"bg_amphawa_night.webp",sea_day:"bg_sea_day.webp",gym_night:"bg_gym_night.webp",sunflower_stage:"bg_sunflower_stage.webp",reservoir:"bg_reservoir.webp",river_bike:"bg_river_bike.webp",rooftop_nan:"bg_rooftop_nan.webp",khaosoi:"bg_khaosoi.webp",river_dawn:"bg_river_dawn.webp",gang_hq:"bg_gang_hq.webp",gang_hideout:"bg_gang_hideout.webp",loy_ring:"bg_loy_ring.webp",market_morning:"bg_market_morning.webp",camp:"bg_camp.webp",night:"bg_camp_night.webp",bus:"bg_bus_rain.webp",letter:"bg_grandpa_letter.webp",fair:"bg_fair.webp",fair_ring:"bg_fair_fest.webp",fair_fest:"bg_fair_fest.webp",night_north:"bg_night_north.webp",grandma_home:"bg_grandma_home.webp",lecture_hall:"bg_lecture_hall.webp",conv_night:"bg_conv_night.webp",river_night:"bg_river_night.webp",backstage:"bg_backstage.webp",rooftop:"bg_rooftop.webp",nangtalung:"bg_nangtalung.webp",camp_day:"bg_camp_day.webp",home_baibua:"bg_home_baibua.webp",home_tabtim:"bg_home_tabtim.webp",home_chaba:"bg_home_chaba.webp",home_alicia:"bg_home_alicia.webp",phuket_beach:"bg_phuket_beach.webp",local:"bg_local.webp",district:"bg_district.webp",ring:"bg_local.webp",final:"bg_final.webp",hall:"bg_hall.webp",gym:null,gymdusk:"hall1.webp",food:"bg_food.webp",temple:"bg_temple.webp",cafe:"bg_cafe.webp",river:"bg_river.webp",market:"bg_market.webp",rooster:"bg_rooster.webp",farm:"bg_farm.webp",sea:"bg_sea.webp",mountain:"bg_mountain.webp",ayutthaya:"bg_ayutthaya.webp",amphawa:"bg_amphawa.webp",
  /* v1.89.7: new scenes, ready to use */camp_night:"bg_camp_night.webp",camp_rain:"bg_camp_rain.webp",songkran:"bg_songkran.webp",newyear:"bg_newyear.webp",kitchen:"bg_kitchen.webp",hill:"bg_hill.webp",tvstudio:"bg_tvstudio.webp",live_corner:"bg_live_corner.webp",hospital:"bg_hospital.webp",vector_lab:"bg_vector_lab.webp",loy_night:"bg_loy_night.webp",xmas_school:"bg_xmas_school.webp",xmas_gate:"bg_xmas_gate.webp",xmas_lights:"bg_xmas_lights.webp",sportsday:"bg_sportsday.webp",dorm_room:"bg_dorm_room.webp"};
/* v1.91.26 (Man): every SSR card has its own illustration — shown full-screen at its moment in the card story, viewable in the card's
   details once owned, and usable as the card face (G.cardArt[id]=1). at = the story line it appears on (it stays for the next line too). */
const CARD_ART={rgd_bb_sr:{f:"sr_rgd_bb_sr",at:0},rgd_bb_ssr:{f:"ssr_rgd_bb_ssr",f2:"ssr_rgd_bb_ssr_2",at:0},rgd2_bb_sr1:{f:"sr_rgd2_bb_sr1",at:0},rgd2_bb_sr2:{f:"sr_rgd2_bb_sr2",at:0},rgd2_bb_sr3:{f:"sr_rgd2_bb_sr3",at:1},rgd2_bb_ssr:{f:"ssr_rgd2_bb_ssr",f2:"ssr_rgd2_bb_ssr_2",at:0},rgd_tt_sr:{f:"sr_rgd_tt_sr",at:0},rgd_tt_ssr:{f:"ssr_rgd_tt_ssr",f2:"ssr_rgd_tt_ssr_2",at:3},rgd2_tt_sr1:{f:"sr_rgd2_tt_sr1",at:1},rgd2_tt_sr2:{f:"sr_rgd2_tt_sr2",at:0},rgd2_tt_sr3:{f:"sr_rgd2_tt_sr3",at:3},rgd2_tt_ssr:{f:"ssr_rgd2_tt_ssr",f2:"ssr_rgd2_tt_ssr_2",at:0},rgd_al_sr:{f:"sr_rgd_al_sr",at:0},rgd_al_ssr:{f:"ssr_rgd_al_ssr",f2:"ssr_rgd_al_ssr_2",at:4},rgd2_al_sr1:{f:"sr_rgd2_al_sr1",at:3},rgd2_al_sr2:{f:"sr_rgd2_al_sr2",at:0},rgd2_al_sr3:{f:"sr_rgd2_al_sr3",at:0},rgd2_al_ssr:{f:"ssr_rgd2_al_ssr",f2:"ssr_rgd2_al_ssr_2",at:2},rgd2_al_ssr2:{f:"ssr_rgd2_al_ssr2",f2:"ssr_rgd2_al_ssr2_2",at:2},rgd_cb_sr:{f:"sr_rgd_cb_sr",at:0},rgd_cb_ssr:{f:"ssr_rgd_cb_ssr",f2:"ssr_rgd_cb_ssr_2",at:4},rgd2_cb_sr1:{f:"sr_rgd2_cb_sr1",at:2},rgd2_cb_sr2:{f:"sr_rgd2_cb_sr2",at:0},rgd2_cb_sr3:{f:"sr_rgd2_cb_sr3",at:1},rgd2_cb_ssr:{f:"ssr_rgd2_cb_ssr",f2:"ssr_rgd2_cb_ssr_2",at:0},rgd2_bb_sr4:{f:"sr_rgd2_bb_sr4",at:0},rgd2_tt_sr4:{f:"sr_rgd2_tt_sr4",at:0},rgd2_cb_sr4:{f:"sr_rgd2_cb_sr4",at:0},rgd2_bb_sr5:{f:"sr_rgd2_bb_sr5",at:0},rgd2_tt_sr5:{f:"sr_rgd2_tt_sr5",at:0},rgd2_cb_sr5:{f:"sr_rgd2_cb_sr5",at:0},rgd2_al_sr4:{f:"sr_rgd2_al_sr4",at:0},rgd2_al_sr5:{f:"sr_rgd2_al_sr5",at:0}, /* v1.91.305 (Man): art for the four regional champions' story SR/SSR cards, to match the main cast */xl_by_sr:{f:"sr_xl_by_sr",at:0},xl_by_ssr:{f:"ssr_xl_by",f2:"ssr_xl_by_2",at:0},xl_by_sr2:{f:"sr_xl_by_sr2",at:0},xl_by_ssr2:{f:"ssr_xl_by2",f2:"ssr_xl_by2_2",at:1},xl_pl_sr:{f:"sr_xl_pl_sr",at:0},xl_pl_ssr:{f:"ssr_xl_pl",f2:"ssr_xl_pl_2",at:0},xl_pl_sr2:{f:"sr_xl_pl_sr2",at:0},xl_pl_ssr2:{f:"ssr_xl_pl2",f2:"ssr_xl_pl2_2",at:0}, /* v1.91.301 (Man): art for Baiyok's and Pailin's story SR/SSR cards */g_tani_sr:{f:"sr_g_tani_sr",at:1},g_by_sr:{f:"sr_g_by_sr",at:1},g_pl_sr:{f:"sr_g_pl_sr",at:1},g_by_sr2:{f:"sr_g_by_sr2",f2:"sr_g_by_sr2_2",at:1},g_pl_sr2:{f:"sr_g_pl_sr2",f2:"sr_g_pl_sr2_2",at:6},g_pl_sr3:{f:"sr_g_pl_sr3",at:4},g_by_sr3:{f:"sr_g_by_sr3",at:2}, /* v1.91.249 (Man): Tani's SR art */e_champ:{f:"ssr_e_champ",f2:"ssr_e_champ_2",at:1},g_kati_ssr:{f:"ssr_g_kati",f2:"ssr_g_kati_2",at:5},g_mali_ssr:{f:"ssr_g_mali",f2:"ssr_g_mali_2",at:5},g_rin_ssr:{f:"ssr_g_rin",f2:"ssr_g_rin_2",at:4},g_ploy_ssr:{f:"ssr_g_ploy_v2",f2:"ssr_g_ploy_v2_2",at:5},
  g_fah_ssr:{f:"ssr_g_fah",f2:"ssr_g_fah_2",at:3},g_team_ssr:{f:"ssr_g_team.jpg",f2:"ssr_g_team_2",at:3},lg_team_ssr:{f:"ssr_lg_team",f2:"ssr_lg_team_2",at:0},
  lv_ssr_kati:{f:"ssr_love_kati",f2:"ssr_love_kati_2",at:3},lv_ssr_mali:{f:"ssr_love_mali",f2:"ssr_love_mali_2",at:4},lv_ssr_rin:{f:"ssr_love_rin",f2:"ssr_love_rin_2",at:4},lv_ssr_ploy:{f:"ssr_love_ploy",f2:"ssr_love_ploy_2.jpg",at:3},lv_ssr_fah:{f:"ssr_love_fah",f2:"ssr_love_fah_2",at:3},lv_ssr_team:{f:"ssr_love_team.jpg",f2:"ssr_love_team_2",at:4},
  /* SR cards: one illustration each, no secret art */
  x_kati_sr1:{f:"sr_x_kati_sr1",at:1},x_rin_sr1:{f:"sr_x_rin_sr1",at:1},e_beatploy:{f:"sr_e_beatploy.jpg",at:8},e_fahjoin:{f:"sr_e_fahjoin.jpg",at:1},e_ployjoin:{f:"sr_e_ployjoin.jpg",at:1},h_kati:{f:"sr_h_kati",at:5},h_mali:{f:"sr_h_mali",at:6},h_rin:{f:"sr_h_rin",at:4},h_ploy:{f:"sr_h_ploy",at:0},h_fah:{f:"sr_h_fah",at:7},g_kati_sr:{f:"sr_g_kati_sr",at:0},g_mali_sr:{f:"sr_g_mali_sr",at:0},g_rin_sr:{f:"sr_g_rin_sr",at:3},g_ploy_sr:{f:"sr_g_ploy_sr",at:1},g_fah_sr:{f:"sr_g_fah_sr",at:0},m_baghard:{f:"sr_m_baghard",at:2},m_livehot:{f:"sr_m_livehot",at:6},lk_kati:{f:"sr_lk_kati",at:3},lk_mali:{f:"sr_lk_mali",at:8},lk_rin:{f:"sr_lk_rin",at:5},lk_ploy:{f:"sr_lk_ploy",at:6},lk_fah:{f:"sr_lk_fah",at:5},lg_kati_sr:{f:"sr_lg_kati_sr",at:4},lg_mali_sr:{f:"sr_lg_mali_sr",at:1},lg_rin_sr:{f:"sr_lg_rin_sr",at:1},lg_ploy_sr:{f:"sr_lg_ploy_sr.jpg",at:2},lg_fah_sr:{f:"sr_lg_fah_sr.jpg",at:1}};
const cardArtFile=f=>/\.(?:png|jpe?g|webp)$/i.test(f)?f:`${f}.webp`;
function cardArtOf(id){const A=CARD_ART[id];return A&&CARDS[id]?A:null;}
/* the hidden art: box cards open it at card Lv.3 (spare copies) · story cards can't be duplicated, so theirs opens a year after you got the card */
const ART2_WK=52;
function art2Open(id,o){const A=cardArtOf(id),C=CARDS[id];if(!A||!A.f2||!o||!o.rd)return false;if(C.g||C.lg||C.g4)return (o.lv||1)>=3;return absWeek(G)-(o.wk??-999)>=ART2_WK;}
/* v1.91.41 (Man): a card's picture unlocks once you've read its story to the end (it shows up mid-story first) */
function art1Open(id,o){return !!(o&&CARDS[id]&&o.rd);}
function art2Hint(id,o){const C=CARDS[id];if(C.g||C.lg||C.g4)return "カードをLv.3まで強化";const left=ART2_WK-(absWeek(G)-(o.wk??0));return `あと${Math.max(1,left)}週`;}
function cardArtSteps(id,steps){const A=cardArtOf(id);if(!A)return steps;const out=steps.map(x=>x),k=A.at,x=out[k];/* at = index of the story step it shows on */
  if(!x||!("t" in x)||x.choice)return steps;out[k]={...x,cg:A.f};const nx=out[k+1];if(nx&&("t" in nx)&&!nx.choice)out[k+1]={...nx,cg:A.f};return out;}
function cardArtInit(){const n=Object.keys(CARDS).length;if(cardArtInit.n===n)return;cardArtInit.n=n; /* v1.91.305: run again once region.js adds the champions' cards */for(const k in CARD_ART)if(CARDS[k])CARDS[k]._art={id:k,f:CARD_ART[k].f,f2:CARD_ART[k].f2||null};try{if(typeof G!=="undefined"&&G)cardAge(G);}catch(e){}/* the champions' cards are known only now */}
/* v1.91.580: a letter card wears its own picture as soon as it has been read (seventeen cards with the same old coach on them told nothing) */
const cardFaceArt=C=>{cardArtInit();const A=C._art;if(!A||!G)return null;const w=(G.cardArt||{})[A.id]||(C.let?1:0),o=(G.cards||{})[A.id];if(!w||!o||!art1Open(A.id,o))return null;
  if(w===2&&art2Open(A.id,o))return A.f2;return A.f;};
const cardFaceSrc=C=>{const fa=cardFaceArt(C);if(fa)return `${ASSET}${cardArtFile(fa)}`;if(C.face)return `${ASSET}${C.face}.webp`;const scene=(C.steps||[]).find(s=>s.n===C.c)||{},mood=scene.f||"happy",look=scene.l||"casual",cc=C.c==="prod_B"?"npc_baiyok":C.c;/* v1.91.250: Baiyok sprites are npc_baiyok_* */
  if(C.c==="prod_B")return faceSrc("prod_B",mood,look); /* v1.91.281: her faces are .png (the .webp paths below never existed → broken card art) */
  if(look==="xmas"&&typeof xmasArt==="function"&&xmasArt(C.c,mood))return faceSrc(C.c,mood,"xmas");
  if(look==="train")return `${ASSET}${cc}_train_face.webp`;
  if(look==="thai"&&THAI_IDS.includes(C.c))return `${ASSET}${cc}_thai${thaiSuf(mood)}_face.${["sad","pout","angry"].includes(mood)?"webp":"webp"}`;
  const RGP=typeof REGIONAL_IDS!=="undefined"&&REGIONAL_IDS.includes(cc); /* v1.91.308: the regional champions' current (redesigned) faces are .png — the .webp ones are the old design */
  if(look==="fight")return `${ASSET}${cc}_${["happy","sad","flustered","angry"].includes(mood)?mood:"happy"}_face.${RGP?"webp":"webp"}`;
  const suffix=mood==="sad"&&CASUAL_SAD.has(C.c)?"_sad":["pout","sad","angry"].includes(mood)?"_pout":["flustered","surprised"].includes(mood)?"_flustered":"";
  return `${ASSET}${cc}_casual${suffix}_face.${cc==="fah"||cc==="pailin"||RGP?"webp":"webp"}`;}; /* v1.91.297: Fah's and Pailin's casual faces are .png only — their memory cards showed a broken face */
/* v1.91.26 (Man): the card shows the same character picture as the dialogue (the body sprite), not the cropped face;
   falls back to the face crop if a sprite doesn't exist */
const cardBodySrc=src=>{const body=src.replace(/\/([a-z]+)_(happy|sad|flustered|angry)_face\.(?:png|webp)$/,"/$1_fight_$2.webp").replace(/_face\.(?:png|webp)$/,".webp"),key=body.startsWith(ASSET)?body.slice(ASSET.length).replace(/\.webp$/,""):null;return key&&(STAND_PNG.has(key)||STAND_PNG_FORCE.has(key))?standArt(key):body;};
const cardArtHTML=(C,lazy=false)=>{const art=cardFaceArt(C),f=cardFaceSrc(C),src=art?f:cardBodySrc(f);
  return `<span class="card-art${art?" art":" body"}" style="--card-scene:url('${ASSET}${BGIMG[C.bg]||BGIMG.camp}')"><img src="${src}" alt="" ${src!==f?`onerror="this.onerror=null;this.src='${f}';this.parentNode.classList.remove('body')"`:""} ${lazy?'loading="lazy" decoding="async"':""}></span>`;};
// v1.34: portraits for the market and helmet-gang side characters (matched by speaker name, or st.img)
const NPC_IMG=[[/ไนอา|Nia Okafor/,"nl_nia_por"],[/วาร์ยา|Varya/,"nl_varya_por"],[/เหม่ยลี่|Meili/,"nl_meili_por"],[/Corazón Rosa/,"nl_rosa_por"],[/ใบหยก|Baiyok|^バイヨック$/,()=>typeof byFree==="function"&&byFree(G)?"baiyok":"baiyok_black"],[/เพชรา|Petcha/,"petchara"],[/เถ้าแก่เสือ|เถ้าแก่พยัคฆ์ทอง|Boss Suea|Golden Tiger owner/,"tiger_boss"],[/เกริก|Krerk/,"krerk"],[/นายอำเภอ|District Chief/,"nai"],[/แม่ค้า|ป้าศรี|Auntie Sri|vendor/,"vendor_green"],[/ป้าแต๋ว|เจ๊หมวย|ป้าขาย|Auntie Taew|Jae Muay/,"vendor_red"],[/ไอ้ตุ๋ย|Tuy the Red Mask/,"thief2"],[/ไอ้ตุ่ม|โจรงมกระทง|Krathong Thief/,"thief"],[/เสี่ยหมวกทองคำ|Big Boss Golden Helmet/,"gang_boss"],[/หมวกเงิน|Silver Helmet/,"gang_silver"],[/หมวกทองดำ|ลูกน้องหมวกทอง|Gold-Black Helmet|Golden Helmet's (man|men)|Gold Helmet/,"gang_goldblack"],[/หมวก|แจ็กเก็ต|Helmet|Jacket/,"gang_group"],[/ยาย|Grandma/,"grandma"]];
NPC_IMG.unshift([/^พ่อพลอย|^พ่อของ(ไพลิน|พลอย)|^Ploy's dad|^Pailin's father/,"pailin_dad"],[/^แม่(ของ)?ใบบัว|^Baibua's mother/,"baibua_mom"],[/^แม่ทับทิม|^Tabtim's mother/,"tabtim_mom"],[/^พ่อชบา|^Chaba's father/,"chaba_dad"],[/^ลุงหมัด|^Uncle Mat/,"uncle_mat"],/* v1.91.256 (Man): five family portraits */[/^แม่มะลิ|^Mali's mom/,"mali_mom"],[/^แม่พลอย|^Ploy's mom/,"ploy_mom"],[/^นักพากย์|^Commentator|^โฆษก|announcer$/,"caster"],[/^พิธีกรขบวนแห่|^Parade announcer/,"caster"],[/^พิธีกร$|^MC$/,"gala_mc"],[/^พิธีกรสาวท้องถิ่น/,"mc_north_f"],[/^พิธีกรท้องถิ่น|^Local MC/,"mc_central"],[/^พ่อ(ของ)?ใบบัว|^Baibua's father/,"baibua_dad"],[/^พี่ชายชบา|^Chaba's brother/,"chaba_bro"],[/^พ่อทับทิม|^Tabtim's father/,"tabtim_dad"],[/^แม่(ของ)?อลิเซีย|^Alicia's mother/,"alicia_mom"],[/^มาร์ก|^Mark/,"mark_guide"]); /* v1.91.160: Man's new supporting-cast portraits */
NPC_IMG.unshift([/มาเบลล์|Mabelle/,"mabelle"],[/มินนี่|Minnie/,"minnie"],[/คุณกฤต|Mr\. Krit/,"krit"],[/มิ้นท์|Mint/,"mint"]); /* v1.91.140 (Man): Sportygal, Alicia's managers */
NPC_IMG.unshift([/เฮียหลง|Hia Long/,"hialong"],[/พี่เพชร|Brother Petch/,"phet"],[/พี่นิล|Brother Nil/,"nil"],[/บอริส|Boris/,"boris"],[/เสือด่าง|Seua Dang/,"suea"]); /* v1.91.136 (Man): portraits for the regional chapter's side characters */
/* v1.91.241 (Man): supporting people without art of their own borrow the closest existing portrait — no new drawing needed */
NPC_IMG.push([/^แม่ของไพลิน|^Pailin's mother/,"ploy_mom"],[/^ป้าสาย|^Auntie Sai/,"vendor_red"],[/ร้านข้าวมันไก่|[Cc]hicken[- ]rice/,"vendor_red"],[/^ป้าร้านประทัด|^Firecracker auntie/,"vendor_green"],[/^ผู้ใหญ่บ้านจำนงค์|^Village Headman Jamnong/,"nai"],[/^พี่ต้อม|^Phi Tom/,"nai"]);
NPC_IMG.unshift([/ไนท์|Knight/,"vector_knight"],[/เวกา|Vega/,"vector_vega"],[/เมษา|Mesa/,"vector_mesa"]);
NPC_IMG.unshift([/ป้าเจ้าของร้านข้าวแกง|curry shop/,"vendor_green"]);
NPC_IMG.unshift([/^ยายของใบหยก|^Baiyok's grand|^バイヨックのおばあちゃん|^白钰的奶奶/,"baiyok_grandma"],[/ผู้บรรยาย|[Rr]adio (host|announcer|narrator)/,null],[/^แม่ของมะลิ|^Mali's mother/,"mali_mom"],[/^หลวงพ่อ|^The abbot/,"luangpho"]); /* v1.91.507 (Man 18 Dec, speaker check): Baiyok's grandma showed Baiyok, the radio narrator showed a grandma ("บรรยาย" holds "ยาย"), Mali's mother and the abbot had no portrait */
NPC_IMG.unshift([/ยายบุญมา|Grandma Bunma/,"bunma"],[/ลุงช่วย|Uncle Chuai/,"chuay"],[/ครูโนราเพ็ญ|Kru Phen, nora/,"kru_phen"]); /* v1.91.546 (Man): the old fighter who sells eggs has her own face (she shared Fah's grandma's) */
NPC_IMG.unshift([/ผู้แทนการกีฬา|Sports official/,"sport_official"]); /* v1.91.546 (Man): the sports official has a face of his own (he used the district chief's) */
/* v1.91.526: speaker names as the EN and JA dictionaries write them — the pictures were matched on Thai names only, so Japanese players saw no side characters */
NPC_IMG.unshift([/^(?:リングアナウンサー|実況|行列の司会者)$/,"caster"],[/^(?:トムさん・地区役場職員|村長チャムノン（有線放送）|郡長)$/,"nai"],[/^(?:Auntie Taeo, the som tam stall|The veg auntie|カオマンガイ屋のおかみさん|カオマンガイ屋の主人|サーイおばさん|テーウおばさん|テーウおばさん・ジム前のソムタム屋|テーウおばさん・ソムタム屋|ムアイ姉さん・地主|八百屋のおばさん)$/,"vendor_red"],[/^(?:カノムクロック売り|シーおばさん・八百屋|爆竹屋のおばさん)$/,"vendor_green"],[/^(?:司会者)$/,"gala_mc"],[/^(?:Ploy's father|プロイの父)$/,"pailin_dad"],[/^(?:マーク（ツアーガイド）)$/,"mark_guide"],[/^(?:ミント)$/,"mint"],[/^(?:Fah's grandma|お寺の隣のペンおばあちゃん|ファーのおばあちゃん)$/,"grandma"],[/^(?:Uncle Gold Hat|赤ヘルの子分|金帽子のおじさん)$/,"gang_group"],[/^(?:金ヘルメットの手下)$/,"gang_goldblack"],[/^(?:ルアンポー)$/,"luangpho"],[/^(?:スア・タオケー・黄金虎|タオケー・スア|タオケー・スア・黄金虎ジム|虎のボス|黄金虎のタオケー)$/,"tiger_boss"],[/^(?:ペッチャラー)$/,"petchara"],[/^(?:メーサー|メーサー・ベクターのスカウト)$/,"vector_mesa"],[/^(?:ヴェガ|ヴェガ・Bクラス)$/,"vector_vega"],[/^(?:Boss Gold Cap|金ヘルメットのボス)$/,"gang_boss"],[/^(?:マリのお母さん)$/,"mali_mom"],[/^(?:プロイの母)$/,"ploy_mom"],[/^(?:Night|Night · Division A|ナイト|ナイト・Aクラス)$/,"vector_knight"],[/^(?:Tum the Reindeer|灯籠泥棒のトゥム)$/,"thief"],[/^(?:Tuy the Reindeer|赤い覆面のトゥイ)$/,"thief2"]);
NPC_IMG.unshift([/^(ขิง|Khing|キン|小姜)$/,"khing"],[/^(น้องชายทับทิม|Tabtim's little brother|タプティムの弟|塔婷的弟弟)$/,"tabtim_bro"],[/^(หัวหน้าแฟนคลับซาแซง|Sasaeng fan club leader|サセンの頭|私生饭头头)$/,"sasaeng_boss"],[/^(ปู่ชัย|Grandpa Chai|チャイじいちゃん|猜爷爷)$/,"puchai"],[/^หัวหน้าแฟนคลับซาแซง/,"sasaeng_boss"],[/ลูกน้อง.*จินหลง|^มือขวา(เฮียหลง|คนใหม่ของบอริส)/,null]/* v1.91.613: no face of their own yet — they borrowed the helmet gang's or their boss's */); /* v1.91.587: Man's portraits of 28 Dec */
NPC_IMG.unshift([/^ป้าแดง|^Auntie Daeng|^デーンおばさん|^阿丹姨/,"padaeng"],[/^ลุงนักข่าวเก่า|^Old reporter|^元記者のおじさん|^老记者/,"reporter"],[/^ชายชราต่างชาติ|^Old foreign man|^外国の老人|^外国老人/,"tokyo"],[/^โค้ชเกรียงไกร|^Coach Krai?a?ngkrai|^クラインクライ|^格莱教练/,"kriangkrai"],[/^พี่โจ้|^Jo$|^ジョー兄さん|^乔哥/,"jo"],[/^ลุงหวัง|^ワンおじさん|^旺叔/,"wang"]); /* v1.91.630 (Man, 1 Jan 2027: "is Nun missing a picture, and the others?"): thirteen portraits drawn by Codex. Nun has no lines of her own: she stands on stage while the narrator tells what she does (show:[{id:"npc:nun"}]) */
const npcByName=w=>{const t=typeof NPC_TR!=="undefined"&&Object.prototype.hasOwnProperty.call(NPC_TR,w)?NPC_TR[w]:null;if(t&&t[0]!=="=")return t;const q=t?t.slice(1):w;return (NPC_IMG.find(([r])=>r.test(q))||[])[1];}; /* v1.91.546: EN/JA/ZH speaker names go through the made table first (tools/npc-names.js) — Chinese players saw almost no side characters */
const npcImg=st=>{let v=st.img||(st.who&&npcByName(st.who))||null;if(typeof v==="function")v=v();return typeof v==="string"?(typeof taniImg==="function"?taniImg(v):v):null;}; /* v1.91.428: a non-string img (Minnie's line once passed {}) fell through to npcPortraitSrc and threw */
const npcPortraitSrc=(im,st={})=>{if(im.startsWith("vector_")||im==="petchara")return `${ASSET}npc_${im}.webp`;
  if(im==="baiyok"||im==="baiyok_black"){
    const f=st.f||"happy",look=st.l||st.look,casual=look==="casual";if(typeof festArt==="function"){const fa=festArt("prod_B",look,f);if(fa)return `${ASSET}${fa}.webp`;}if(look==="xmas"&&typeof xmasArt==="function")return `${ASSET}${xmasArt("prod_B",f)}.webp`; /* v1.91.304 (Man): her Christmas outfit in the party/walk scenes (it showed the black Golden Tiger kit) */if(look==="train"&&im==="baiyok")return `${ASSET}npc_baiyok_train.webp`;
    if(casual)return `${ASSET}npc_baiyok_casual${f==="flustered"?"_flustered":f==="sad"?"_sad":["angry","pout"].includes(f)?"_pout":""}.webp`;
    const mood=im==="baiyok_black"&&(f==="surprised"||f==="grin")?"happy":im==="baiyok_black"&&f==="cry"?"sad":["happy","sad","angry","flustered","surprised","cry","grin"].includes(f)?f:"happy";
    return `${ASSET}npc_baiyok_${im==="baiyok_black"?"black":"white"}_${mood}.webp`;
  }
  return im.startsWith("nl_")?`${ASSET}${im}.webp`:`${ASSET}npc_${im}.webp`;};
const TIER_BG={evloy:"bg_loy_ring.webp",evxmas:"bg_xmas_gate.webp",pro:"bg_fair_fest.webp",semi:"bg_hall.webp",local:"bg_local.webp",district:"bg_district.webp",final:"bg_final.webp",exhibition:"bg_fair_fest.webp",special:"bg_district.webp",lab:"bg_hall.webp",quest:"bg_food.webp",beast:"bg_fair_fest.webp",dm:"bg_hall.webp"};
// v1.91.177 (Man): rooster/bull fair bouts fight in their own arena (chicken yard / farm), not the fair ring — older saved offers too
function fightBg(b){return b.bg||(b.tier==="beast"&&b.beast&&typeof QK!=="undefined"&&QK[b.beast]&&typeof QGRP_BG!=="undefined"?QGRP_BG[QK[b.beast].grp]:null)||TIER_BG[b.tier];}

/* v1.91.138 (Man): every scene shows where it happens — per-scene backgrounds read from where and when each scene takes place */
const EV_BG={"kati_blue": "market_morning", "mali_flowers": "camp_day", "rin_flinch": "camp", "fah_hood": "market_morning", "ploy_quiet": "camp_day", "kati_why": "gymdusk", "first_loss": "backstage", "kati_ourcamp": "camp_day", "night_final": "gymdusk", "district_mid": "gymdusk", "storm": "camp_rain", "kati_knee": "camp", "daeng_past": "gymdusk", "me_photo": "letter", "ploy_ko40": "camp", "kati_overwork": "gymdusk", "rin_notebook": "camp", "bb_kati_55": "camp_rain", "bb_mali_55": "gymdusk", "bb_rin_55": "camp", "bb_ploy_55": "hall", "hs_rin_15": "camp", "hs_fah_12": "camp_rain", "hf_coach_letter": "letter", "bday_ploy": "newyear", "pet_cat": "camp_rain", "ploy_injury": "hospital", "by_leave": "market_morning", "y5_vector_contract": "camp", "vector_annual_letter": "letter", "ploy_surge": "gymdusk", "fah_surge": "hill", "xlh_pailin_1": "dorm_room", "y2_ploy_team": "camp", "rival_meet": "night_north", "coach_money": "gymdusk", "fame36": "camp_day", "fame60": "camp_day", "tiger_news": "camp", "tempt_mali": "kitchen", "tempt_rin": "cafe", "tempt_ploy": "night", "feud_mali_rin": "dorm_room", "hs_kati_12": "dorm_room", "hs_kati_15": "market_morning", "hs_mali_12": "camp_day", "hs_fah_30": "grandma_home", "mem_kati_bike": "camp_day", "mali_day1": "camp_day", "bday_kati": "songkran", "fest_newyear": "market", "fest_krathong": "camp_day", "pet_turtle": "market_morning", "petx_cat_rin": "kitchen", "bday_baibua": "loy_night", "bday_tabtim": "songkran", "bday_alicia": "newyear", "c_kati_fah": "night_north", "c_dinner": "night", "c3_trio_dinner": "night", "first_student": "camp_day", "rin_meet": "camp_day", "fah_night": "conv_night", "mali_family": "camp_day", "pre_qual": "camp", "new_sign": "camp_day", "up_full": "camp_day", "fame20": "camp_day", "fame50": "camp_day", "first_class": "camp_day", "debt_visit": "camp_day", "lv_val": "camp_day", "lv_hm2": "camp_day", "lv_hmr": "camp_day", "lv_hm3": "rooftop", "lv_hy_newyear": "rooftop", "open_day": "camp_day", "buyout": "camp_day", "tempt_kati": "dorm_room", "tempt_fah": "camp_day", "ploy_prefinal": "backstage", "fah_prefinal": "backstage", "sp_mali_share": "backstage", "fah_mali": "night_north", "bb_rin_20": "dorm_room", "bb_fah_20": "camp_day", "bb_fah_55": "grandma_home", "hs_kati_30": "camp_day", "hs_mali_25": "camp_day", "hs_rin_12": "dorm_room", "hs_rin_25": "lecture_hall", "hs_ploy_15": "river_night", "fah_trainer": "river_night", "hs_ploy_30": "hall", "sp_fah_respect": "camp_day", "rin_note": "camp_day", "poach": "camp_day", "year_open": "camp_day", "pet_dog": "camp_day", "pet_rooster": "camp_day", "petx_dog_mali": "camp_day", "petx_rooster_kati": "night", "petx_turtle_fah": "camp_day", "fah_join": "camp_day", "ploy_visit3": "camp_day", "y2_cross_fah_ploy": "gymdusk", "y2_fah_rooftop": "rooftop", "y5_vector_arrive": "camp_day", "vector_annual_return": "vector_lab", "drain_rooster": "market", "drain_banquet": "night", "drain_durian": "camp_day", "drain_flamingo": "camp_day", "camp_clean_day": "camp_day", "camp_open_house": "camp_day", "nai_color": "camp_day", "yt_intro_flood": "camp_day", "yt_flood_hit": "camp_rain", "yt_flood_end": "camp_day", "yt_intro_sponsor": "camp_day", "yt_intro_tourist": "camp_day", "xlh_pailin_2": "camp_day", "xl_join_prod_B": "camp_day", "xll_prod_B_0": "temple", "xll_prod_B_2": "dorm_room", "c_fah_ploy": "backstage", "c_fah_sulk": "fair_ring", "h_rooster": "camp_day", "h_kid": "camp_day", "d_tourists": "camp_day", "d_tiktok": "camp_day", "d_noodle": "kitchen", "d_poor_kid": "camp_day"};
/* v1.91.600: the halls are one family now (Codex, 30 Dec): everything stands off-centre like in Lv.1 so the speaker's head stays free on a phone, glass windows from Lv.2 on, richer each level; no Wing Chun dummy, this is a Muay Thai camp. The hall that was Lv.3 is Lv.4. The earlier ones stay in a/: gym1, gym3, gym4, gym4m, gym5 */
const HALLS=["hall1.webp","gym2.webp","hall3.webp","hall4.webp","hall5.webp","hall6.webp","hall7.webp","hall8.webp","hall9.webp","hall10.webp"],gymPic=L=>HALLS[Math.max(1,Math.min(HALLS.length,L|0))-1],gymBg=()=>gymPic(G?campLevel(G):1); /* v1.91.604: Lv.5 is the Lv.4 room itself, better kept (Man, 30 Dec: same warm camp, same size, nothing it owns disappears, only nicer); its earlier pictures gym5m and gym5m_day stay in a/. Lv.6-10 are ready for Arcs 5-6; the camp stops at Lv.5 today. All of Lv.5-10 keep to the quiet palette of Lv.1 and Lv.4 */
// v1.13 pixel icons — no emoji in the fight UI
function pxIcon(rows,pal){const h=rows.length,w=rows[0].length;let r="";rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=="."&&pal[c])r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[c]}"/>`;}));
  return `<svg class="pxi" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;}
// v1.69.1: pixel gamepad for minigame tags (no emoji)
const JOY_PX=pxIcon(["..kkkkkkkk..",".kggggggggk.","kggwggggrggk","kgwwwgggggrk","kggwggggrggk","kgggkkkkgggk",".kgk....kgk.","..k......k.."],{k:"#1b1530",g:"#8f86b0",w:"#ffffff",r:"#ffd34a"}).replace('class="pxi"','class="pxi joypx"');
const PIX={
  sk_atk:pxIcon(["..........",".kkkkkkk..","kydydydyk.","kyyyyyyyk.","kyyyyyyykk","kyyyyyyyyk",".kyyyyyyk.",".kyyyyyk..","..kyyyk...","..kkkkk..."],{k:"#4a1020",y:"#ff6a4d",d:"#b8322a"}),
  sk_def:pxIcon([".kkkkkkkk.",".kbbbbbbk.",".kbwbbbbk.",".kbwbbbbk.",".kbbbbbbk.",".kbbbbbbk.","..kbbbbk..","..kbbbbk..","...kbbk...","....kk...."],{k:"#16264a",b:"#4a8fe8",w:"#bfe0ff"}),
  sk_rec:pxIcon(["..........",".kk...kk..","kggk.kggk.","kgwgkgggk.","kgggggggk.",".kgggggk..","..kgggk...","...kgk....","....k.....",".........."],{k:"#123a22",g:"#3fd17a",w:"#c8ffd9"}),
  water:pxIcon(["....kk....","...kbbk...","..kbbbbk..","..kbwbbk..",".kbwbbbbk.",".kbbbbbbk.",".kbbbbbdk.","..kbbbdk..","...kkkk...",".........."],{k:"#16324f",b:"#4aa8ff",w:"#d8f0ff",d:"#2a6fc4"}),
  rub:pxIcon(["...kkkk...","...kyyk...","....kk....","...kooк...".replace("к","k"),"..koooook.","..kowoook.","..kowoook.","..koooook.","..kddddok.","...kkkkk.."],{k:"#3a2412",o:"#e8a23a",w:"#fff1c4",y:"#f7d24a",d:"#b06a1a"}),
  gift:pxIcon(["..k....k..",".kyk..kyk.","..kykkyk..","kkkkkkkkkk","krrrryrrrk","kkkkkkkkkk",".krrryrrk.",".krrryrrk.",".krrryrrk.",".kkkkkkkk."],{k:"#3a1420",r:"#e23b4e",y:"#f7d24a"}),
  wipe:pxIcon(["..........","..kkkkkk..",".kwwwwwwk.",".kwwwwwwk.",".kbbbbbbk.",".kwwwwwwk.",".kwwwwwwk.",".kwwwwwwk.",".kgwgwgwk.","..kkkkkk.."],{k:"#3a3550",w:"#f4f1ea",b:"#4a7fe0",g:"#c9c3b8"}),
  cheer:pxIcon(["..........",".kkk..kkk.","krrrkkrrrk","krwrrrrrrk","krwrrrrrrk","krrrrrrrrk",".krrrrrrk.","..krrrrk..","...krrk...","....kk...."],{k:"#4a1020",r:"#ff4d6d",w:"#ffd0da"}),
  thumb:pxIcon(["....kk....","...kssk...","...kssk...","..kkssk...",".kssssskk.",".ksssssssk",".ksssssssk",".ksssssssk","..kssssskk","...kkkkk.."],{k:"#3a2412",s:"#f7d24a"}),
  flag:pxIcon(["k.........","kwwwwww...","kwwwwwww..","kwwwwww...","kwwwwwww..","k.........","k.........","k.........","k.........","kk........"],{k:"#3a3550",w:"#f4f1ea"}),
  coach:pxIcon(["..gggggg..",".gggggggg.",".gsssssss.",".skssskss.",".sssssssss".slice(0,10),".ssgggsss.","..sgggss..","..rwwwwr..",".rrwwwwrr.",".rrrrrrrr."],{g:"#cfd3da",s:"#e2a978",k:"#2a1a10",r:"#c8283c",w:"#ffffff"})};
/* v1.88 corner games — pixel icons */
Object.assign(PIX,{
  loop:pxIcon(["...yyyy.y.","..yyyyyyy.",".yy...yyy.",".y...yyyy.","..........","..........",".yyyy...y.",".yyy...yy.",".yyyyyyy..",".y.yyyy..."],{y:"#f7d24a"}),
  cback:pxIcon([".kkkkkkkk.","kppppppppk","kpykppykpk","kppppppppk","kpkyppkypk","kppppppppk","kpykppykpk","kppppppppk","kpkyppkypk",".kkkkkkkk."],{k:"#2a1d40",p:"#5a3b8a",y:"#e7b443"}),
  star:pxIcon(["....kk....","....ky....","...kyyk...","kkkyyyykkk","kyyywyyyyk",".kyywyyyk.","..kyyyyk..",".kyykkyyk.",".kyk..kyk.",".kk....kk."],{k:"#5a3a10",y:"#f7d24a",w:"#fff6c8"}),
  cramp:pxIcon(["......kk..",".....krk..","....krrk..","...krrk...","..krrrrrk.","..kkkrrk..","...krrk...","..krrk....","..krk.....","..kk......"],{k:"#4a1020",r:"#ff5a4a"}),
  oilhand:pxIcon(["..kkkkk...",".kssssskk.",".kssssssk.","kksssssssk","kssssssssk","ksssyysssk",".kssyysssk",".ksssssk..","..kkkkkk..",".........."],{k:"#3a2412",s:"#e8b088",y:"#f2c94c"})});
/* v1.87: pixel icons for the innate traits */
const TRAIT_PX={grit:pxIcon(["....k.......", "...kok......", "...koyk..k..", "..koyyk.kok.", "..koyyokoyk.", ".koyywyooyk.", ".koyywwyoyk.", "koyyywwyyok.", "koyyywwyyok.", ".koyyyyyyok.", "..kooooook..", "...kkkkkk..."],{"k": "#4a1020", "o": "#e8432e", "y": "#ffb02e", "w": "#fff2b0"}),surge:pxIcon(["......kkkk..", ".....kyyyk..", "....kyyyk...", "...kyyyk....", "..kyyyyyyk..", "..kkkkyyyk..", "....kyyyk...", "...kyyyk....", "..kyyyk.....", "..kyyk......", "..kyk.......", "..kk........"],{"k": "#4a1020", "y": "#ffd34a"}),flow:pxIcon(["......k.....", ".....kbk....", ".....kbk....", "....kbbbk...", "...kbwbbbk..", "ll.kbwbbbk..", "..kbwbbbbbk.", "l.kbbbbbbbk.", "..kbbbbbbdk.", "...kbbbbdk..", "....kkkkk...", "............"],{"k": "#16324f", "b": "#4aa8ff", "w": "#d8f0ff", "d": "#2a6fc4", "l": "#4aa8ff"}),wits:pxIcon(["....kkkk....", "...kyyyyk...", "..kywwyyyk..", "..kywyyyyk..", "..kyyyyyyk..", "..kyyyyyyk..", "...kyyyyk...", "....kyyk....", "....kggk....", "....kggk....", ".....kk.....", "............"],{"k": "#16324f", "y": "#ffe27a", "w": "#ffffff", "g": "#8fa3c8"}),eye:pxIcon(["............", "............", "...kkkkkk...", "..kwwwwwwk..", ".kwwkggkwwk.", "kwwkgkkgkwwk", "kwwkgkkgkwwk", ".kwwkggkwwk.", "..kwwwwwwk..", "...kkkkkk...", "............", "............"],{"k": "#123a22", "w": "#e8fff0", "g": "#3fd17a"}),lib:pxIcon(["............", ".kkkk..kkkk.", "kwwwwkkwwwwk", "kwggwkkwggwk", "kwwwwkkwwwwk", "kwggwkkwggwk", "kwwwwkkwwwwk", "kwggwkkwggwk", "kwwwwkkwwwwk", ".kkkkggkkkk.", "....kkkk....", "............"],{"k": "#123a22", "w": "#e8fff0", "g": "#3fd17a"}),fury:pxIcon(["............", ".kkk...kkk..", "krrrk.krrrk.", "krwrrkrrrrrk", "krwrrkrrrrrk", "krrrrk.krrrk", ".krrrk.krrk.", "..krrk.krk..", "...krkkrk...", "....krrk....", ".....kk.....", "............"],{"k": "#4a1020", "r": "#ff4d6d", "w": "#ffd0da"}),rock:pxIcon(["............", "....kkkk....", "..kkggwgkk..", ".kgggwggggk.", ".kgggggggdk.", "kggggggggddk", "kgggdgggggdk", "kggggggggddk", ".kgggggdddk.", "..kkdddddk..", "....kkkkk...", "............"],{"k": "#2a2630", "g": "#9a94a8", "w": "#e8e4f0", "d": "#6a6478"}),talent:pxIcon([".....kk.....", ".....kyk....", "....kyyk....", "kkkkkyyykkkk", "kyyyyywyyyyk", ".kyyyywyyyk.", "..kyyyyyyk..", "..kyyyyyyk..", ".kyyykkyyyk.", ".kyyk..kyyk.", ".kkk....kkk.", "............"],{"k": "#3a1450", "y": "#c98aff", "w": "#ffffff"}),tempo:pxIcon(["......kkk...", "......kppk..", "......kpppk.", "......kkppk.", "......k..kk.", "......k.....", "..kkkkk.....", ".kpppppk....", "kpwppppk....", "kpppppk.....", ".kkkkk......", "............"],{"k": "#3a1450", "p": "#c98aff", "w": "#ffffff"})};
const coachOn=()=>SETTINGS.coach&&!(G&&G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs)&&!(G&&G.region&&G.region.trip&&G.region.trip.noCoach&&G.region.trip.abs===gameWeek(G)); /* v1.91.87 (Man): Kru Daeng left at camp = no corner advice on that trip */

// v1.6: three save slots (the old single save moves into slot 1)
const SLOTS=3;const slotKey=i=>`${SAVE_KEY}-s${i}`;
try{const old=localStorage.getItem(SAVE_KEY);if(old&&!localStorage.getItem(slotKey(1))){localStorage.setItem(slotKey(1),old);}if(old)localStorage.removeItem(SAVE_KEY);}catch(e){}
// v1.29.1: every save carries the game version; before an older save is upgraded, the untouched copy is kept as a backup
const bakKey=i=>`${slotKey(i)}-bak`;
function backupSlot(i){try{const raw=localStorage.getItem(slotKey(i));if(!raw)return;const o=JSON.parse(raw);if(o.ver===VERSION)return;
  localStorage.setItem(bakKey(i),JSON.stringify({ver:o.ver||"?",week:o.week,at:Date.now(),raw}));}catch(e){}}
function bakInfo(i){try{const b=JSON.parse(localStorage.getItem(bakKey(i))||"null");return b&&b.raw?b:null;}catch(e){return null;}}
function safeFix(s){try{return fixSave(s);}catch(e){console.error(e);return null;}}
/* v1.91.541: 1) the same save open in two tabs — the older tab used to write its old copy over the newer one. The tab that saved last owns the slot;
   any other tab stops saving and says so. 2) the browser's storage being full was swallowed: the player kept playing and lost it all on reload. */
const TAB_ID=Math.random().toString(36).slice(2,10)+Date.now().toString(36);let tabSlot=null,saveWarnAt=0;
const tabKey=i=>`${SAVE_KEY}-tab${i}`;
function tabClaim(i){tabSlot=i;try{localStorage.setItem(tabKey(i),TAB_ID);}catch(e){}tabWarn(false);}
function tabLost(i){if(tabSlot!==i)return false;try{const v=localStorage.getItem(tabKey(i));return !!v&&v!==TAB_ID;}catch(e){return false;}}
function tabWarn(on){const old=document.getElementById("tabwarn");if(!on){if(old)old.remove();return;}if(old||!document.body)return;
  const d=document.createElement("div");d.id="tabwarn";d.className="tabwarn";d.setAttribute("role","alertdialog");
  d.innerHTML=`<div class="px"><h3>このゲームは別のタブで開いています</h3><p>最新のセーブはそちらのタブにあります。上書きしないよう、このページはセーブを止めています。</p><div class="ctrl"><button class="btn primary" type="button" data-tab="load">最新のセーブを読み込む</button><button class="btn" type="button" data-tab="here">こちらで続ける</button></div></div>`;
  d.addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;e.stopPropagation();if(b.dataset.tab==="load")location.reload();else{tabClaim(UI.slot);save();}});document.body.appendChild(d);}
try{addEventListener("storage",e=>{if(typeof G!=="undefined"&&G&&UI.slot&&tabSlot===UI.slot&&e.key===tabKey(UI.slot)&&e.newValue&&e.newValue!==TAB_ID)tabWarn(true);});}catch(e){}
function saveFailed(){if(Date.now()-saveWarnAt<60000)return;saveWarnAt=Date.now();toast("セーブできません。ブラウザの保存容量がいっぱいです · 先に設定からセーブをファイルに書き出してください");try{render();}catch(e){}}
function save(){try{if(typeof MGR!=="undefined"&&MGR.on)return;/* the mini-game room: nothing in there counts */if(G)repClamp(G);if(G&&UI.slot){if(tabSlot!==UI.slot)tabClaim(UI.slot);else if(tabLost(UI.slot)){tabWarn(true);return;}if(typeof vaultOnSave==="function")vaultOnSave(UI.slot,G); /* v1.91.494 */G.savedAt=Date.now();G._lang=CUR_LANG;G.ver=VERSION;const _js=JSON.stringify(G);try{localStorage.setItem(slotKey(UI.slot),_js);}catch(e){/* v1.91.494: storage full → the rewind copies go first, the save itself must land */for(let i=1;i<=SLOTS;i++)try{localStorage.removeItem(`${slotKey(i)}-snap`);}catch(x){}try{localStorage.setItem(slotKey(UI.slot),_js);}catch(x){saveFailed();return;}}cloudPush(UI.slot);}}catch(e){}}
// v1.19 cloud save: browser storage can be wiped (other browser/device, private mode, cleared data), so each slot is
// mirrored to this viewer's private space in the artifact's database; on open, whichever copy is newer wins
const CLOUD={db:null,uid:null,ready:false,state:"off",timer:null,busy:false,again:new Set()};
const cloudDoc=i=>CLOUD.db.collection("data/users/"+CLOUD.uid).doc("slot"+i);
function cloudPush(i){if(!CLOUD.ready||!i)return;CLOUD.again.add(i);clearTimeout(CLOUD.timer);CLOUD.timer=setTimeout(cloudFlush,2500);}
async function cloudFlush(){if(CLOUD.busy){CLOUD.timer=setTimeout(cloudFlush,1500);return;}CLOUD.busy=true;
  for(const i of [...CLOUD.again]){CLOUD.again.delete(i);const raw=localStorage.getItem(slotKey(i));
    try{if(raw){const s=JSON.parse(raw);await cloudDoc(i).set({json:raw,savedAt:s.savedAt||Date.now(),v:VERSION});}else await cloudDoc(i).delete();CLOUD.state="ok";}catch(e){CLOUD.state="err";}}
  CLOUD.busy=false;}
async function cloudInit(){try{if(!window.claude||!window.claude.use)return;const db=await window.claude.use("db"),user=await window.claude.use("user");if(!db||!user)return;
  const uid=await user.id();if(!uid)return;CLOUD.db=db;CLOUD.uid=uid;let pulled=0;
  for(let i=1;i<=SLOTS;i++){const snap=await cloudDoc(i).get();const d=snap.exists?snap.data():null;const loc=loadSlot(i);
    if(d&&typeof d.json==="string"&&(!loc||(d.savedAt||0)>(loc.savedAt||0))){try{localStorage.setItem(slotKey(i),d.json);pulled++;}catch(e){}}
    else if(loc&&(!d||(loc.savedAt||0)>(d.savedAt||0)))CLOUD.again.add(i);}
  CLOUD.ready=true;CLOUD.state="ok";if(CLOUD.again.size)cloudPush([...CLOUD.again][0]);if(pulled&&!G)render();}catch(e){CLOUD.state="err";}}
setTimeout(cloudInit,0);
function exportSave(){if(!G)return;const data=JSON.stringify(G),fn=`muaythaimoe-slot${UI.slot}-wk${G.week}.json`;
  (async()=>{try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;if(dl){await dl.save({filename:fn,data});toast("セーブを書き出しました");return;}}catch(e){if(e&&e.code==="declined")return;}
    try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download=fn;document.body.appendChild(a);a.click();a.remove();toast("セーブを書き出しました");}catch(e){toast("書き出しに失敗しました");}})();}
function importSave(file){const r=new FileReader();r.onload=()=>{try{let s=JSON.parse(r.result);if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);const i=UI.slot||1;fixSave(s);G=s;UI.slot=i;tabClaim(i);save();UI.modal=null;UI.title=null;UI.tab="home";AU.startMusic("hub");render();toast(`セーブをスロット${i}に読み込みました`);}catch(e){toast("セーブファイルが正しくありません");}};r.readAsText(file);}
function loadSlot(i){try{const s=localStorage.getItem(slotKey(i));return s?(typeof I18N_FIX==="function"?I18N_FIX(JSON.parse(s)):JSON.parse(s)):null;}catch(e){return null;}}
function loadSave(){for(let i=1;i<=SLOTS;i++){if(loadSlot(i))return loadSlot(i);}return null;}
function clearSave(i=UI.slot){try{if(i)localStorage.removeItem(slotKey(i));}catch(e){}}
function slotInfo(s){if(!s)return "空き";const d=s.savedAt?new Date(s.savedAt):null;
  return `${esc(s.player.name)} · 第${Math.min(s.week,52)}週 · ${fmt(s.cash)} · ジム Lv.${campLevel(s)}${d?` · ${d.toLocaleDateString("th-TH",{day:"numeric",month:"short"})} ${d.toLocaleTimeString("th-TH",{hour:"2-digit",minute:"2-digit"})}`:""}`;}
/* v1.91.520 (Man): one save = one card = one big button; deleting is a separate mode so it can't be hit by accident */
function slotsHTML(mode){const rows=[],load=mode==="load",dm=load&&UI.slotDel;for(let i=1;i<=SLOTS;i++){const s=loadSlot(i),bk=!s&&load?bakInfo(i):null,d=s&&s.savedAt?new Date(s.savedAt):null;
    const act=load?(s?(dm?"askdelslot":"loadslot"):bk?"bakslot":""):"pickslot",lab=load?(s?(dm?"削除":"ロード"):bk?"復元":""):s?"上書き":"選ぶ";
    const info=s?`<b>${esc(s.player.name)}<em>第${Math.min(s.week,52)}週</em></b><span class="sl-m"><i class="goldt">${fmt(s.cash)}</i><i>ジム Lv.${campLevel(s)}</i></span>${d?`<small>${d.toLocaleDateString(CUR_LANG==="en"?"en-GB":CUR_LANG==="ja"?"ja-JP":CUR_LANG==="zh"?"zh-CN":"th-TH",{day:"numeric",month:"short"})} ${d.toLocaleTimeString("th-TH",{hour:"2-digit",minute:"2-digit"})}</small>`:""}`:`<b>空き</b>${bk?`<small>古いセーブ：第${bk.week}週 (v${esc(String(bk.ver))}) を復元できます</small>`:""}`;
    rows.push(`<button class="slot ${s?"":"empty"}${dm?" del":""}" ${act?`data-act="${act}" data-v="${i}"`:"disabled"}><span class="sl-i">${i}</span><span class="sl-t">${info}</span>${lab?`<span class="sl-go ${load&&!dm?"":s?"warn":""}">${lab}</span>`:""}</button>`);}
  const del=UI.delSlot?`<div class="confirm px"><b>セーブスロット ${UI.delSlot}を削除しますか？</b><p class="meta">削除すると元に戻せません</p><div class="mfoot"><button class="btn ghost" data-act="canceldel">キャンセル</button><button class="btn primary" data-act="delslot">削除する</button></div></div>`:"";
  const ow=UI.owSlot?`<div class="confirm px"><b>セーブスロット ${UI.owSlot}に上書きしますか？</b><p class="meta">このスロットのゲームは消えます</p><div class="mfoot"><button class="btn ghost" data-act="cancelow">キャンセル</button><button class="btn primary" data-act="confirmow">このスロットで新しく始める</button></div></div>`:"";
  return `<h2>${mode==="load"?"ロード":"新しいゲームのセーブスロットを選んでください"}</h2><div class="slots">${rows.join("")}</div>${del}${ow}${load&&!UI.delSlot?`<div class="slfoot"><a class="btn ghost" href="./rescue-save.html">セーブコード移行</a>${loadSave()?`<button class="btn ghost" data-act="slotdel">${dm?"やめる":"セーブを削除"}</button>`:""}</div>`:""}`;}

// ---------- small components ----------
function faceImg(f,cls=""){if(typeof G!=="undefined"&&G&&f&&f.id&&typeof isMonoT==="function"&&isMonoT(G,G.F[f.id]||f))cls+=" monoav";return f.canon||f.id==="pailin"||(f.id==="prod_B"&&typeof casualOn==="function"&&casualOn(G))||REGIONAL_IDS.includes(f.id)?`<img class="face ${cls}" style="--c:${f.color}" src="${faceSrc(f.id,"happy")}" alt="${esc(f.name)}">`:
  `<canvas class="face npcface ${cls}" width="96" height="96" data-sprite="${f.id}" data-mode="guard" style="--c:${f.color}" aria-label="${esc(f.name)}"></canvas>`;}
// v1.86: heart level — one heart, the level number, a gauge to the next level
function hearts(b,f){f=f||{bond:b};const H=heartLv(f),cap=!H.max&&!!(G&&f.id&&heartCapped(G,f)),pct=H.max||cap?100:Math.round(H.into/H.need*100),left=Math.max(0,Math.ceil((H.need-H.into)*2)/2);
  return `<span class="hearts hlv${cap?" hcap":""}${G&&f.id&&typeof isMonoT==="function"&&isMonoT(G,f)?" hmono":""}" title="親密度 ${Math.round(H.total)} · ${H.max?"最大":cap?`この章のハートは上限です（最大 Lv.${heartCapLv(G)})`:`あと${left}〜Lv.${H.lv+1}`}"><i class="hp" style="--p:1"></i><b class="hlvn">Lv.${H.lv}</b><i class="hgauge"><i style="width:${pct}%"></i></i><small class="${G&&f.id&&relIsStatus(G,f)?"hstat":""}">${G&&f.id?relLabel(G,f,H.lv,true):heartTier(H.lv)}</small></span>`;}
function bar(label,v,color,txt){return `<div class="bar"><span>${label}</span><i style="--v:${clamp(v,0,100)}%;--bc:${color}"></i><b class="num">${txt??Math.round(v)}</b></div>`;}
function mini(v,color){return `<i class="mini" style="--v:${clamp(v,0,100)}%;--bc:${color}"></i>`;}
/* v1.88: an opponent shows her strength level, coloured against our best fighter in her division (red = stronger) */
function lvTone(f){if(!G||!f||f.camp==="player")return null;const I=lvInfo(f);if(I.rate==null)return null;
  return I.me?verdictOf(I.rate,I.me,f):null;}
function xpBar(f){if(f.camp!=="player"&&!f.canon){const t=lvTone(f);return `<div class="xp"><span class="lv${t?" lt-"+t.c:""}">Lv.${lvOf(f)}</span>${t?`<span class="pill ${t.c}">${t.t}</span>`:""}</div>`;}const need=xpNeed(f.lvl);return `<div class="xp"><span class="lv">Lv.${f.lvl}</span><i style="--v:${f.lvl>=MAX_LV?100:clamp(f.xp/need*100,0,100)}%"></i><span class="num dim">${f.lvl>=MAX_LV?"MAX":`${Math.round(f.xp)}/${need}`}</span>${f.sp>0&&f.camp==="player"?`<button class="spchip" data-act="ptab" data-v="skill">★ ${f.sp} スキルpt</button>`:""}</div>`;}
function formHTML(f){return `<span class="form">${f.form.map(r=>`<i class="${r}">${r==="W"?"勝":r==="L"?"敗":"分"}</i>`).join("")||'<span class="dim">—</span>'}</span>`;}
/* v1.91.578: a province champion is drawn fresh for every trip and showed 0-0-0. A made-up past is shown with her real bouts on top; only for show, the numbers the fight reads stay hers */
const rec=f=>{const h=f.rg&&f.camp==="quest"&&f.id&&f.id.startsWith("rg_")?stableHash(f.rg+"|"+f.name+"|rec")>>>0:0,b=h?[21+h%14,3+(h>>>5)%6,(h>>>9)%3]:[0,0,0];return `${f.rec.w+b[0]}-${f.rec.l+b[1]}-${f.rec.d+b[2]}`;};
/* v1.91.514 (Man: "it's hard to find my fighters' win/loss record — it matters a lot in Muay Thai"): the record shown big on the profile and small on every fighter chip */
const recKO=f=>{try{return ((G.ms&&G.ms.f&&G.ms.f[f.id])||{}).kos||0;}catch(e){return 0;}};
const recChip=f=>{const r=f.rec||{w:0,l:0,d:0};return `<span class="frec" title="勝 ${r.w} · 敗 ${r.l} · 引き分け ${r.d}"><b class="w">${r.w}</b>-<b class="l">${r.l}</b>${r.d?`-<b>${r.d}</b>`:""}</span>`;};
const recStrip=f=>{const r=f.rec||{w:0,l:0,d:0},n=r.w+r.l+r.d,ko=f.camp==="player"?recKO(f):null,pct=n?Math.round(r.w/n*100):0;
  /* v1.91.514 (Man: "don't let the record wreck the old layout"): one line in the header's own meta style, no boxes */
  return `<div class="frecs meta">勝 <b class="w">${r.w}</b> · 敗 <b class="l">${r.l}</b> · 引き分け <b>${r.d}</b>${ko?` · KO勝ち <b class="k">${ko}</b>`:""}${n?` · 勝利 ${pct}%`:""}${(f.wst||0)>=2?` · <b class="hot">連勝 ${f.wst}</b>`:""}</div>`;};
const condColor=c=>c>=70?"var(--green)":c>=45?"var(--warn)":"var(--red)";
const stageLabel=()=>STAGE_NAME[stageOf(G.week)];
const qNameSwap=t=>String(t).replace(/ครูแดง/g,QCOACH_NAME).replace(/Coach Daeng/g,"Chomphu");
function toastPump(){clearTimeout(UI.toastT);if(!UI.toast)return;const q=UI.toastQ&&UI.toastQ.length;
  UI.toastT=setTimeout(()=>{const Q=UI.toastQ||[];UI.toast=Q.length?{msg:Q.shift(),t:Date.now()}:null;toastPump();render();},Math.max(60,(q?1300:2400)-(Date.now()-UI.toast.t)));}
function toast(msg){if(typeof G!=="undefined"&&G&&G.casual)msg=qNameSwap(msg);const n=Date.now(),cur=UI.toast;
  /* v1.91.531: a message that comes right after another waits its turn (1.3 s each, two waiting at most) instead of wiping it out */
  if(cur&&n-cur.t<1300&&cur.msg!==msg)UI.toastQ=(UI.toastQ||[]).filter(x=>x!==msg).concat(msg).slice(-2);else UI.toast={msg,t:n};try{const L=document.getElementById("live");if(L){L.textContent="";setTimeout(()=>{L.textContent=String(msg).replace(/<[^>]+>/g,"");},30);}}catch(e){}if(typeof juiceBroke==="function")juiceBroke(msg);toastPump();render();}
const ICON={home:'<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',train:'<path d="M2 10h3v4H2zM19 10h3v4h-3zM5 8h3v8H5zM16 8h3v8h-3zM8 11h8v2H8z"/>',
  fights:'<path d="M4 4h6l2 3v6l-2 2H6l-2-2zM14 9h6v6l-2 3h-4l-1-3z"/>',people:'<path d="M8 4a4 4 0 110 8 4 4 0 010-8zM2 21c0-4 3-7 6-7s6 3 6 7zM17 6a3 3 0 110 6 3 3 0 010-6zM15 14c4 0 7 2 7 7h-6"/>',
  camp:'<path d="M2 11 12 3l10 8v2h-2v8H4v-8H2zM9 21v-6h6v6"/>',gear:'<path d="M10 2h4l1 3 3 1 3-1 2 4-2 2v2l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-2L1 9l2-4 3 1 3-1zM12 8a4 4 0 100 8 4 4 0 000-8z"/>',
  up:'<path d="M12 4l7 8h-4v8H9v-8H5z"/>',down:'<path d="M12 20l-7-8h4V4h6v8h4z"/>'};
/* v1.91.522 (Man: "make the bottom menu pretty pixel art"): the five menu icons are drawn in pixels like the gift box and the mail box beside them */
const K_={k:"#120b1f",r:"#e8485a",R:"#a82a3e",w:"#fff3dc",y:"#ffd65a",o:"#d9942a",b:"#5b8de8",B:"#3b63b8",g:"#8f86b8",G:"#d9d2f5",h:"#5a3324",j:"#ffd98a",f:"#ffd9b8",d:"#7a4a2a",s:"#c98a4a"};
const PXTAB={
 home:["......k......",".....krk.....","....krrrk....","...krrrrrk...","..krrrrrrrk..",".kRRRRRRRRRk.","kkkwwwwwwwkkk","..kwwkkkwwk..","..kwwkdkwwk..","..kwwkdkwwk..","..kwwkdkwwk..","..kkkkkkkkk.."],
 train:[".kkk......kkk.","kGGgk....kGGgk","kGggkkkkkkGggk","kGggkyyyykGggk","kGggkookokGggk","kGggkkkkkkGggk","kggggk..kggggk".slice(0,5)+"...."+"kgggk",".kkk......kkk."],
 fights:["...kkkkk....","..krrrrrkk..",".krwwrrrrrk.",".krwrrrrrrk.",".krrrrrrrrkk",".krrrrrkrrrk",".kRrrrrkrrRk","..kRrrrrkkk.","..kRRRRRk...","..kwwwwwk...","..kwwwwwk...","..kkkkkkk..."],
 people:["...kkk........","..khhhk..kkk..",".khhhhhkkjjjk.",".khfffhkjjjjjk",".khfffkkjfffjk","..kfffk.kfffk.","..kkkkk.kkkkk.",".krrrrrkbbbbbk","krrrrrrrkbbbbk","krrrrrrrkbbbbk","kRRRRRRRkBBBBk","kkkkkkkkkkkkkk"],
 camp:["......kk......",".....kyyk.....","....kyyyyk....","..kkyyyyyykk..",".kooooooooook.","kkkkkkkkkkkkkk",".krk.kkkk.krk.",".krk.kddk.krk.",".krk.kddk.krk.",".krkkkddkkkrk.","kssssssssssssk","kkkkkkkkkkkkkk"]};
/* 23 Dec (Man: "the old menu tabs looked better"): the menu keeps its flat icons; the pixel ones stay in the guide */
const icon=(k,px)=>px&&PXTAB[k]?pxIcon(PXTAB[k],K_).replace('class="pxi"','class="ic pxic"'):`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const moveIcon=m=>!m?'<span class="mv eq">–</span>':m>0?`<span class="mv up">▲${m}</span>`:`<span class="mv dn">▼${-m}</span>`;

// ---------- root render ----------
/* v1.87: a loading screen when a save opens — the art this save needs downloads first, then the rest trickles in */
const LOAD_TIPS=["試合前に対策練習をすると、当日は相手の得意技が当たりにくくなる","「タフさ」＝スタミナ＋耐久力。高いほど終盤のラウンドでもバテない","先に相手の試合映像をチェックすると、どんな対策練習をすればいいか分かる","選手はそれぞれ潜在能力を2つ持っている。スキル画面で切り替えられる",
  "ダブったカードは強化に使うか、カード画面で星のかけらに分解できる","今年のラッキーカラーの飾りは、ジム美観コンテストで加点される","親密度♥Lv.7で専用の必殺技が解放される",
  "疲労が70を超えた選手は練習中にケガをしやすい。たまには休ませよう","カレンダーのマスをタップすると誕生日やお祭りが見られる"];
function saveArt(){const S=new Set(),add=u=>{if(u)S.add(u);};
  /* only what the camp screen shows first: faces, the camp sprites of girls in the camp, the gym and the camp */
  add(`${ASSET}coach_face.webp`);add(ASSET+gymBg());add(`${ASSET}bg_camp.webp`);
  /* v1.92: the sprite camp this save shows (house, dorm, decor, sky) and Kru Daeng, so the camp opens already drawn */
  try{if(typeof campArtPlan==="function")campArtFiles(campArtPlan(G),campMood(G)).forEach(n=>add(`${ASSET}camp/${n}.webp`));add(`${ASSET}coach_daeng_sheet.webp`);}catch(e){}
  for(const id of CANON_IDS){const f=G.F[id];if(!f||!(f.camp==="player"||f.met))continue;add(`${ASSET}${id}_happy_face.webp`);add(faceSrc(id,"happy","casual"));if(f.camp==="player")add(`${ASSET}${id}_sheet.webp`);}
  return [...S];}
function loadScrHTML(){const L=UI.loadScr,pc=L.total?Math.round(L.n/L.total*100):100;
  const lg=WARMED[`${ASSET}logo.webp`]||IMGS["logo.webp"];return `<div class="ldscr"><div class="ldbox">${lg&&lg.complete&&lg.naturalWidth?`<img src="${ASSET}logo.webp" alt="Muay Thai Moe">`:`<h2>MUAY THAI MOE</h2>`}<div class="ldbar"><i style="width:${pc}%"></i></div><p class="ldn">${L.scene?"シーンを読み込み中…":"ジムを準備中…"} <span>${L.n}/${L.total}</span></p><p class="ldtip">💡 ${esc(L.tip)}</p></div></div>`;}
function withArt(done){warm(`${ASSET}logo.webp`);const list=saveArt(),total=list.length;let n=0,fin=false;
  const finish=()=>{if(fin)return;fin=true;clearTimeout(to);clearTimeout(sh);UI.loadScr=null;done();setTimeout(prefetchArt,1500);};
  const sh=setTimeout(()=>{if(fin)return;UI.loadScr={n,total,tip:LOAD_TIPS[Math.floor(Math.random()*LOAD_TIPS.length)]};render();},150);
  const to=setTimeout(finish,6000);
  const tick=()=>{n++;if(UI.loadScr){UI.loadScr.n=n;const b=document.querySelector(".ldbar i"),c=document.querySelector(".ldn span");if(b)b.style.width=Math.round(n/total*100)+"%";if(c)c.textContent=`${n}/${total}`;}if(n>=total)setTimeout(finish,UI.loadScr?250:0);};
  list.forEach(u=>{if(WARMED[u]&&WARMED[u].complete){tick();return;}const i=new Image();i.decoding="async";i.onload=tick;i.onerror=tick;i.src=u;WARMED[u]=i;});
  if(!total)finish();}
/* after the camp is open, quietly fetch backgrounds and the girls' other looks — skipped on data saver or 2G */
let PREF=false;
function prefetchArt(){if(PREF||!G)return;PREF=true;const c=navigator.connection||{};if(c.saveData||/2g/.test(c.effectiveType||""))return;
  const S=new Set();(window.__MTM_CAMPART||[]).forEach(n=>S.add(ASSET+"camp/"+n)); /* v1.92: the whole camp pack first, so a new decor, vehicle or weather swaps in at once */
  Object.values(BGIMG).forEach(b=>{if(b)S.add(ASSET+b);});
  /* v1.91.38: the cards you own — their illustrations and the character picture on the card face */
  try{for(const id in (G.cards||{})){const C=CARDS[id];if(!C)continue;const A=CARD_ART[id];if(A){S.add(`${ASSET}${cardArtFile(A.f)}`);if(A.f2)S.add(`${ASSET}${cardArtFile(A.f2)}`);}const f=cardFaceSrc(C);S.add(cardBodySrc(f));}}catch(e){}
  SHEET_IDS.forEach(id=>S.add(`${ASSET}${id}_sheet.webp`));S.add(`${ASSET}coach.png`);for(const id of CANON_IDS){const f=G.F[id];if(!f||!(f.camp==="player"||f.met))continue;for(const l of ["casual","fight","train"])for(const m of ["happy","flustered","pout","sad"])S.add(stand(id,l,m));S.add(standArt(`${id}_fight_angry`));}
  /* v1.91.28: then every fight sprite, special move and NPC portrait (one-time — the service worker keeps them), so bouts and scenes don't pop in */
  const slow=/3g/.test(c.effectiveType||"");(window.__MTM_ART||[]).forEach(n=>{if(!slow||G&&Object.values(G.F||{}).some(f=>n.startsWith((f.sprite||f.id||"")+"_")))S.add(ASSET+n);});
  const q=[...S].filter(u=>!WARMED[u]&&!IMGS[u.slice(ASSET.length)]);let busy=0;const next=()=>{if(UI.loadScr&&UI.loadScr.scene){setTimeout(next,400);return;}while(busy<2&&q.length){const u=q.shift();busy++;const i=new Image();i.decoding="async";i.onload=i.onerror=()=>{busy--;setTimeout(next,60);};i.src=u;WARMED[u]=i;}};
  (window.requestIdleCallback||((f)=>setTimeout(f,300)))(next);}
let MGRP_W=0;
/* v1.91.587 (Man, 29 Dec, on his iPhone: "it flickers when I open a building"): opening a window draws the whole page again, and Safari shows a picture it has just been handed only after decoding it once more,
   so every picture on the page went blank for a moment. A picture that is on the page before and after stays the same, already decoded node; new ones are decoded together with the page. */
function picGrab(){const M=new Map();if(!G||UI.scene||UI.fight)return M;$app.querySelectorAll("img").forEach(e=>{const k=e.getAttribute("src");if(!k||!e.complete||!e.naturalWidth||e.closest(".vn,.fight")||e.hasAttribute("onload"))return;(M.get(k)||M.set(k,[]).get(k)).push(e);});return M;}
function picBack(M){if(!G||UI.scene||UI.fight)return;$app.querySelectorAll("img").forEach(n=>{const L=M.get(n.getAttribute("src")),o=L&&L.shift();if(!o){n.decoding="sync";return;}
  try{o.getAnimations&&o.getAnimations().forEach(a=>a.cancel());}catch(e){}for(const a of [...o.attributes])if(!n.hasAttribute(a.name))o.removeAttribute(a.name);for(const a of n.attributes)if(o.getAttribute(a.name)!==a.value)o.setAttribute(a.name,a.value);n.replaceWith(o);});}
function render(){{const sp=document.getElementById("bootsp");if(sp)sp.remove();} /* v1.91.321 the loading splash from build.sh */
  if(G&&UI.title)UI.title=null; /* v1.91.561: a save opened from the menu kept "on the title screen" set, so the Arc cards, swiping between tabs and the four-region guide never ran */
  try{if(!MGRP_W&&typeof G!=="undefined"&&G&&G.avatar&&typeof MGRP!=="undefined"){MGRP_W=1;setTimeout(()=>{try{MGRP.warm(G.avatar);}catch(e){}},2500);}}catch(e){} /* v1.91.68 */
  try{if(typeof G!=="undefined"&&G&&!G.ended)autoPlans();}catch(e){}
  try{if(typeof G!=="undefined"&&G&&G.region&&typeof REGION==="undefined"&&regionOn())regionLoad().then(R=>{if(R.flush&&G)R.flush(G);render();}).catch(()=>{});}catch(e){}
  document.documentElement.classList.toggle("vnopen",!!(UI&&(UI.scene||UI.fight)));
  let h="";
  if(UI.loadScr){$app.innerHTML=loadScrHTML();return;}
  if(!G)h=UI.creator?creatorHTML():titleHTML();
  else if(UI.ending)h=endingHTML();
  else h=`<div class="shell">${hubHTML()}</div>`;
  if(G&&G.pops&&G.pops.length&&!UI.scGap&&!document.getElementById("roadtrip")&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&!UI.ending&&typeof popHTML==="function")UI.modal={type:"pop"}; /* v1.91.457 */
  if(G&&UI.petName!=null&&!UI.scene&&!UI.fight){if(UI.modal&&UI.modal.type!=="petname")UI.modalQ=UI.modal;UI.modal={type:"petname",i:UI.petName};UI.petName=null;} /* v1.80: naming comes first, whatever else is waiting */
  if(G&&!UI.ending&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&typeof lottoPending==="function"){const L=lottoPending(G);if(L)UI.modal=L;} /* v1.88 lottery */
  if(G&&!UI.ending&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&!G.ended&&typeof posterDue==="function"&&!(typeof casualOn==="function"&&casualOn(G))){const pb=posterDue(G);if(pb){pb.pst=1;UI.modal={type:"poster",bid:pb.id};try{window.MTM_STATS&&MTM_STATS.track("poster_show",{tier:pb.tier});}catch(e){}}} /* v1.91.512 fight posters */
  if(UI.modal)h+=modalHTML();
  if(G&&UI.montage)h+=montageHTML();
  if(G&&UI.fight)h+=fightHTML();
  let vnKeep=null,vnNew="";
  const toastH=UI.toast&&!(UI.fight&&UI.fight.stage==="pre")?`<div class="toast${UI.toast.low?" low":""}" aria-hidden="true">${esc(UI.toast.msg)}</div>`:"";
  /* v1.91.215 (Man): tapping through a scene flickered — every line rebuilt the whole page and re-loaded the portraits. When only the scene changed, patch the scene in place */
  /* v1.91.418 (Man: "the dialogue still says Coach Daeng a lot"): in Quick Mode the coach is Chomphu — swap the name in every screen and line shown */
  if(G&&G.casual)h=qNameSwap(h);
  if(UI.scene&&!UI.fight){const vh=G&&G.casual?qNameSwap(sceneHTML()):sceneHTML(),old=document.querySelector("#app > .vn");if(old&&UI._vnBase===h+toastH&&vnPatch(old,vh)){vnType();return;}UI._vnBase=h+toastH;if(old){vnKeep=old;vnNew=vh;h+='<i id="vnslot"></i>';}else h+=vh;}
  else{UI._vnBase=null;if(UI.scene)h+=G&&G.casual?qNameSwap(sceneHTML()):sceneHTML();}
  h+=toastH;
  const keep={};document.querySelectorAll("[data-sk]").forEach(e=>keep[e.dataset.sk]=e.scrollTop);const fsEl=document.querySelector(".fight"),fsTop=fsEl?fsEl.scrollTop:0;
  const albumTop=document.querySelector(".m-album")?.parentElement.scrollTop||0;
  /* v1.91.232 (Man): the screen under a scene changed on the first tap, so the whole dialogue was rebuilt and blinked. Keep the same dialogue node and patch it */
  /* v1.91.330 (Man): …and it still blinked when a line changed money or fame — the dialogue was taken off the page while the screen under it was rebuilt. Now it never leaves the page: only the nodes around it are swapped */
  const cvOld=[...$app.querySelectorAll("canvas")]; /* v1.91.541: see cvDrop in pixel.js */
  const picOld=picGrab();
  if(vnKeep&&vnKeep.parentNode===$app){const t=document.createElement("template");t.innerHTML=h;const sl=t.content.getElementById("vnslot"),pre=[],post=[];let past=false;
    for(const n of [...t.content.childNodes]){if(n===sl){past=true;continue;}(past?post:pre).push(n);}
    for(const n of [...$app.childNodes])if(n!==vnKeep)n.remove();vnKeep.before(...pre);vnKeep.after(...post);if(!vnPatch(vnKeep,vnNew))vnKeep.outerHTML=vnNew;}
  else{$app.innerHTML=h;if(vnKeep){const sl=document.getElementById("vnslot");if(sl){sl.replaceWith(vnKeep);if(!vnPatch(vnKeep,vnNew))vnKeep.outerHTML=vnNew;}}}
  picBack(picOld);
  if(cvOld.length)cvDrop(cvOld);
  {const pp=document.querySelector(".modal .skpop-ov");if(pp)$app.appendChild(pp);} /* v1.89.2: skill details pop up in the middle of the screen, outside the scrolling modal */
  document.querySelectorAll("[data-sk]").forEach(e=>{const k=e.dataset.sk;if(keep[k]!=null&&!UI.resetScroll)e.scrollTop=keep[k];});{const f2=document.querySelector(".fight");if(f2&&fsTop)f2.scrollTop=fsTop;} /* v1.80: the fight screen re-renders every beat; keep its scroll put */UI.resetScroll=false;{const cb=document.querySelector(".cbody");if(cb)cb.scrollTop=cb.scrollHeight;}
  if(albumTop&&UI.modal?.type==="album"){const modal=document.querySelector(".m-album");if(modal)modal.parentElement.scrollTop=albumTop;}
  const fc=document.getElementById("fstage");if(fc)FS.attach(fc);
  const lg=document.querySelector(".flog");if(lg)lg.scrollTop=lg.scrollHeight;
  mountCanvases();if(typeof campCardMount==="function")campCardMount();if(UI.modal&&UI.modal.type==="whatsnew")wnVids();if(typeof mountQSprites==="function")mountQSprites();pxBars();spotPaint();cashJuice();vnType();winJuice();
  if(typeof newsSync==="function")newsSync();
  if(typeof ui2Decorate==="function")ui2Decorate(); /* v1.92 new look (src/ui2.js), off unless #newui */
}
// v1.12.1 spotlight intro: dim the screen and teach one part of it at a time
/* v1.91.322 (Man: new players met a 9-step tour all at once) — the first-day tour is three steps; older saves only; new camps get the guided weeks in gtour.js */
const SPOT=[
  {sel:".hud .stats",t:"ここが<b>所持金</b>。尽きたらジムは閉鎖！ <b>名声</b>はジムの絵のすぐ下。最初の目標：20週目までに<b>地区大会ベスト4</b>"},
  {sel:".guide",t:"<b>クルー・デーン</b>のリストを一つずつこなそう"},
  {sel:".endweek",t:"終わったら<b>週を終える</b>を押そう。最初の週は<b>お寺祭りのエキシビション</b>が待ってる。いざ出陣！"}];
function spotPaint(){document.querySelectorAll(".spot-ov").forEach(e=>e.remove());if(UI.spot==null||!G||UI.scene||UI.fight||UI.modal||!document.querySelector(".hud"))return;
  const st=SPOT[UI.spot];if(!st){UI.spot=null;G.seen.spot=true;save();return;}const el=document.querySelector(st.sel);if(!el){UI.spot++;spotPaint();return;}
  const main=document.querySelector("main");if(main&&main.contains(el)){const r0=el.getBoundingClientRect(),m0=main.getBoundingClientRect();if(r0.bottom>innerHeight-150||r0.top<m0.top)main.scrollTop+=r0.top-m0.top-60;}
  const r=el.getBoundingClientRect(),pad=6,ov=document.createElement("div");ov.className="spot-ov";
  const below=r.top+r.height/2<innerHeight/2;
  ov.innerHTML=`<div class="spot-hole" style="left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px"></div>
   <div class="spot-box px" style="${below?`top:${Math.min(innerHeight-190,r.bottom+pad+12)}px`:`bottom:${Math.min(innerHeight-190,innerHeight-r.top+pad+12)}px`}">
    <div class="spot-ic" aria-hidden="true"></div><p>${st.t}</p>
    <div class="spot-ft"><span class="meta">${UI.spot+1}/${SPOT.length}</span><button class="btn sm ghost" data-act="spotskip">スキップ</button><button class="btn sm primary" data-act="spotnext">${UI.spot===SPOT.length-1?"始めよう！":"次へ ▸"}</button></div></div>`;
  document.body.appendChild(ov);}

// v1.11: retro pixel scrollbars — the page stays put, panels scroll inside themselves
function pxBars(){document.querySelectorAll(".pxbar").forEach(b=>b.remove());if(UI.fight||UI.scene)return; /* v1.80: no hub scrollbar flickering over the fight */
  document.querySelectorAll(".pxscroll").forEach(el=>{if(el.scrollHeight<=el.clientHeight+4)return;const bar=document.createElement("div");bar.className="pxbar";bar.innerHTML="<i></i>";document.body.appendChild(bar);
    let hide=0;const upd=show=>{if(!el.isConnected){bar.remove();return;}const r=el.getBoundingClientRect();const top=Math.max(r.top,0),bot=Math.min(r.bottom,innerHeight);
      bar.style.top=(top+6)+"px";bar.style.height=Math.max(0,bot-top-12)+"px";bar.style.left=(r.right-12)+"px";
      const h=Math.max(.12,el.clientHeight/el.scrollHeight),p=el.scrollTop/Math.max(1,el.scrollHeight-el.clientHeight);
      bar.firstChild.style.height=(h*100)+"%";bar.firstChild.style.top=(p*(1-h)*100)+"%";
      if(show){bar.classList.add("on");clearTimeout(hide);hide=setTimeout(()=>bar.classList.remove("on"),1100);}};
    upd(false);el.addEventListener("scroll",()=>upd(true),{passive:true});});}
addEventListener("resize",()=>pxBars());
/* v1.91.195 (Man): a minigame's own music must not have the scene music come back on top — the watchdog leaves the music alone while a minigame is open (closing it restarts the hub track) */
setInterval(()=>{try{AU.watch();AU.nightSync();if(G&&SETTINGS.music&&!AU.playing&&!UI.fight&&!(UI.scene&&UI.scene.quiet)&&!document.getElementById("minibag"))AU.startMusic(UI.scene&&UI.scene.music||"hub");}catch(e){}},2000);

// ---------- title ----------
/* v1.91.321 (Man, 4 Dec): a third of visitors left the title screen without tapping — most came through the Facebook in-app browser (slow, and its save is separate from Chrome/Safari). Offer to open the game in the real browser; LINE and Android can do it with one tap, iPhone gets the steps */
function inAppKind(){const ua=navigator.userAgent||"";if(/Line\//.test(ua))return "line";if(/FBAN|FBAV|FB_IAB|FB4A|Instagram/.test(ua))return /Android/.test(ua)?"fb_android":"fb_ios";return "";}
function inAppHTML(){const k=inAppKind();if(!k||UI.iaClosed)return "";const here=location.origin+location.pathname;
  const go=k==="line"?`${here}?openExternalBrowser=1`:k==="fb_android"?`intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(here)};end`:"";
  return `<div class="inapp px" role="note"><b>🎮 ${k==="fb_ios"?" Safari":k==="line"?"ブラウザ":" Chrome"}で開くと動作が軽く、セーブも消えません</b>
   ${go?`<a class="btn sm gold" href="${go}" onclick="try{MTM_STATS.track('inapp_open',{k:'${k}'})}catch(e){}">今すぐ開く</a>`:`<small>右上の <b>⋯</b> をタップして <b>「ブラウザで開く」</b> を選んでください</small>`}
   <button class="inx" data-act="iaclose" aria-label="閉じる">✕</button></div>`;}
/* v1.91.578: a first visit goes straight into the story, so the menu with the demo was never seen — the way into it stands on the first page too, for people without a camp */
const taTry=sv=>!sv&&(REGION_LIVE||/regiondev/.test((typeof location!=="undefined"&&location.hash)||""))?/* the same test as trialOn(); trial.js is not read yet when the first page is drawn */`<button class="ttry px" data-act="titletry"><b>${"四地方の戦いを試す"}</b><i>NEW</i></button>`:"";
function titleHTML(){const sv=loadSave();
  return `<div class="title ${UI.title==="tap"?"t-tap":"t-menu"}" ${UI.title==="tap"?'data-act="tapstart"':""}>
   <picture class="tart" aria-hidden="true"><source media="(orientation:portrait)" srcset="${ASSET}poster_m.webp"><img src="${ASSET}poster_d.webp" alt=""></picture>
   <div class="tshade" aria-hidden="true"></div>
   <div class="sparks" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${(i*0.7)%6}s;--s:${6+(i*13)%7}s"></i>`).join("")}</div>
   <div class="tfront"><h1 class="tlogo"><img src="${ASSET}logo.webp" alt="Muay Thai Moe — The Women's Muay Thai Management Simulator"></h1>
   <div class="tmid">${UI.title==="tap"?`<button class="tapstart" data-act="tapstart">TAP TO START</button><p class="tsub">タップしてスタート</p><p class="ttag">女子ムエタイジム経営ゲーム · 選手を育てて · リングへ<br><b>ブラウザで無料プレイ・登録不要</b></p>${taTry(sv)}${typeof onlineLineHTML==="function"?onlineLineHTML():""}`:
   `<nav class="tmenu" aria-label="メインメニュー">${typeof twHTML==="function"?twHTML(sv):""}
     <div class="tm-row tm-row2"><button class="tm-sub" data-act="settings">${typeof PXI_GEAR!=="undefined"?PXI_GEAR:""}<span>設定</span></button>${typeof hofBtnHTML==="function"?hofBtnHTML(1):""}</div>${TEST_HOST?`<button class="tm-test" data-act="testsave">${UI.tsAsk?"もう一度タップでロード（スロット3に上書き）":"テスト用セーブで遊ぶ"}</button>`:""}</nav>${typeof onlineLineHTML==="function"?onlineLineHTML():""}`}</div></div>
   ${inAppHTML()}${langSwitch("tlang")}<div class="version">© 2026 Muay Thai Moe${UI.title==="tap"?"":` · <a class="tdisc" href="${GATE.url}" target="_blank" rel="noopener">Discord</a>`} · v${VERSION}</div></div>`;}
/* v1.91.326 (Man, after looking at Blaze Eleven): opening cut-in before the title — one of the five on the pixel ring lands her signature move,
   a slanted cut-in band with her portrait and the move's name, speed lines, a white flash, then the poster and the logo slamming down.
   Plays once per browser session; tap/key skips; reduced motion and automated browsers skip it (#intro forces it for checks). */
/* v1.91.360 (Man): attract loop on the title — the 2.5D camp flyover plays (a short video, a/intro_m.mp4 portrait / intro_d.mp4 landscape),
   ends on a white flash, cuts to the poster with the logo slamming down, holds, then plays again while nobody taps.
   TAP TO START stays on screen the whole time; a tap or Enter/Space starts the game from either phase.
   Reduced motion, automated browsers and a video that will not autoplay all fall back to the plain poster (#intro forces it for checks). */
const ATTRACT={el:null,vid:null,T:0,hold:10000,snd:null,on:false};
/* v1.91.574 (Man): every visit opens with the Four Regions clip (a/intro4_*, no words in it); a tap (or its end) shows the poster for a moment, then the camp flyover (a/intro_*)
   plays, then straight back to the Four Regions, round and round — on the tap screen and behind the menu alike. The second clip is only fetched when its turn is near. */
const TA_CLIPS=["intro4","intro"],TA_POSTER=2600;
const TA_SND=on=>`<svg viewBox="0 0 16 14" width="30" height="26" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M1 5h3v4H1zM4 4h1v6H4zM5 3h1v8H5zM6 2h1v10H6zM7 1h1v12H7z"/>${on?'<path fill="#ffd45a" d="M9 5h1v4H9zM11 3h1v2h-1zM12 5h1v4h-1zM11 9h1v2h-1zM13 1h1v2h-1zM14 3h1v8h-1zM13 11h1v2h-1z"/>':'<path fill="#ff6b6b" d="M9 4h2v2H9zM11 6h2v2h-2zM13 4h2v2h-2zM9 8h2v2H9zM13 8h2v2h-2z"/>'}</svg>`;

function titleAttract(){if(typeof document==="undefined"||G||UI.title!=="tap")return;
  const force=/intro/.test(location.hash||"");if(!force){if(RM&&RM.matches)return;if(navigator.webdriver)return;}
  if(ATTRACT.el)return;const land=matchMedia("(orientation:landscape)").matches,clip=(i,x)=>`${ASSET}${TA_CLIPS[i]}_${land?"d":"m"}${x}`;
  const el=document.createElement("div");el.className="tattract";el.setAttribute("aria-hidden","true");
  el.innerHTML=`<video muted playsinline preload="auto" disablepictureinpicture></video><video muted playsinline preload="auto" disablepictureinpicture poster="${clip(0,"_0.webp")}" src="${clip(0,".mp4")}"></video><div class="ta-front"><span class="tapstart ta-tap">TAP TO START</span><p class="tsub">タップしてスタート</p></div>`;
  {const t=taTry(loadSave());if(t)el.querySelector(".ta-front").insertAdjacentHTML("beforeend",t);}document.body.appendChild(el);ATTRACT.el=el;
  /* v1.91.360 (Man): pixel speaker button — browsers allow no sound before the first tap, so this one turns the title music on without starting the game */
  const sb=document.createElement("button");sb.className="ta-snd px";sb.type="button";sb.setAttribute("aria-label","BGMオン");sb.innerHTML=TA_SND(false);document.body.appendChild(sb);ATTRACT.snd=sb;
  sb.addEventListener("pointerdown",e=>e.stopPropagation());
  sb.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();ATTRACT.on=!ATTRACT.on;
    if(ATTRACT.on){if(!SETTINGS.music)SETTINGS.music=true;AU.resume();AU.startMusic("title");}else AU.stopMusic();
    sb.innerHTML=TA_SND(ATTRACT.on);sb.setAttribute("aria-label",ATTRACT.on?"BGMオフ":"BGMオン");sb.classList.toggle("on",ATTRACT.on);});
  /* try the music at once — most browsers refuse sound before the first tap (then the button stays off); a browser that allows it (Chrome for a returning visitor) plays it straight away */
  const setOn=()=>{ATTRACT.on=true;sb.innerHTML=TA_SND(true);sb.setAttribute("aria-label","BGMオフ");sb.classList.add("on");};
  try{const pol=navigator.getAutoplayPolicy&&navigator.getAutoplayPolicy("audiocontext");
    if(SETTINGS.music&&pol!=="disallowed"&&AU.init()){AU.trkFetch("title");AU.resume();setTimeout(()=>{if(ATTRACT.snd===sb&&!ATTRACT.on&&AU.ctx&&AU.ctx.state==="running"){AU.startMusic("title");setOn();}},400);}}catch(e){}const V=[...el.querySelectorAll("video")].reverse(),bad=[0,0];let ci=0;V.forEach(v=>{v.muted=true;});ATTRACT.vid=V[0];
  const gone=()=>G||(UI.title!=="tap"&&UI.title!=="menu")||!document.querySelector(".title")||ATTRACT.el!==el;
  const stop=()=>{clearTimeout(ATTRACT.T);document.removeEventListener("keydown",key,true);if(ATTRACT.snd===sb){sb.remove();ATTRACT.snd=null;}
    if(ATTRACT.el===el){ATTRACT.el=ATTRACT.vid=ATTRACT.stop=ATTRACT.menu=null;if(el.classList.contains("ta-bg")){el.classList.add("ta-fade");setTimeout(()=>el.remove(),650);}else el.remove();}document.body.classList.remove("ta-vbg");};
  ATTRACT.stop=stop;
  const other=()=>bad[1-ci]?ci:1-ci,ready=i=>{const v=V[i];if(!v.getAttribute("src")){v.poster=clip(i,"_0.webp");v.src=clip(i,".mp4");v.load();}};
  const align=()=>{const r=document.querySelector(".title .tapstart"),f=el.querySelector(".ta-front");if(r&&f){const b=r.getBoundingClientRect();if(b.height)f.style.cssText=`top:${b.top}px;bottom:auto`;}}; /* TAP TO START sits exactly where the poster's does */
  /* the poster for a moment, then clip i */
  const poster=(i,ms)=>{if(gone())return stop();const was=el.classList.contains("ta-on");el.classList.remove("ta-on");document.body.classList.remove("ta-vbg");
    const t=document.querySelector(".title");if(t&&was&&UI.title==="tap"){t.classList.remove("t-slam");void t.offsetWidth;t.classList.add("t-slam");}
    clearTimeout(ATTRACT.T);if(bad[0]&&bad[1])return;ready(i);ATTRACT.T=setTimeout(()=>play(i),ms);};
  const play=i=>{if(gone())return stop();clearTimeout(ATTRACT.T);align();const v=V[i];ready(i);try{if(v.currentTime)v.currentTime=0;}catch(e){}
    const on=()=>{if(gone())return stop();ci=i;ATTRACT.vid=v;V.forEach(x=>{x.classList.toggle("on",x===v);if(x!==v)setTimeout(()=>{if(ATTRACT.vid!==x)x.pause();},500);});el.classList.add("ta-on");if(UI.title==="menu")document.body.classList.add("ta-vbg");};
    const pr=v.play();if(pr&&pr.then)pr.then(on).catch(()=>{if(!gone()&&!bad[i])poster(i,ATTRACT.hold);});else on();}; /* a phone that refuses autoplay keeps the poster and tries again later */
  const next=()=>{if(ci===0)poster(other(),TA_POSTER);else play(other());};
  V.forEach((v,i)=>{let hop=0;
    v.addEventListener("play",()=>{hop=0;});
    v.addEventListener("timeupdate",()=>{if(ci!==i||!v.duration)return;const left=v.duration-v.currentTime;if(left<5)ready(other());if(i===1&&left<.5&&!hop&&!bad[0]){hop=1;next();}}); /* the flyover ends on a white flash: cross over just before it */
    v.addEventListener("ended",()=>{if(ci===i&&!hop&&ATTRACT.vid===v){hop=1;next();}});
    v.addEventListener("error",()=>{if(!v.getAttribute("src")||bad[i])return;bad[i]=1;if(!gone()&&!(ci!==i&&el.classList.contains("ta-on")))poster(1-i,TA_POSTER);});});
  /* a tap opens the menu: the poster shows for a moment behind the buttons and the next clip follows */
  ATTRACT.menu=()=>{const on=el.classList.contains("ta-on"),i=on?other():(V[1].getAttribute("src")?other():ci);el.classList.add("ta-bg");if(ATTRACT.snd===sb){sb.remove();ATTRACT.snd=null;}setTimeout(()=>poster(i,TA_POSTER),0);el.classList.remove("ta-on");V.forEach(v=>v.pause());};
  const start=e=>{if(e&&e.target&&e.target.closest&&e.target.closest(".ttry"))return;/* its own click opens the demo */if(e){e.preventDefault();e.stopPropagation();}if(el.classList.contains("ta-bg"))return;if(e&&e.type==="pointerdown"){/* v1.91.587: the same tap must not go on to press the menu button that appears under the finger (it opened Quick Mode) */const eat=x=>{x.preventDefault();x.stopPropagation();},off=()=>setTimeout(()=>window.removeEventListener("click",eat,true),350);window.addEventListener("click",eat,{capture:true,once:true});for(const t of ["pointerup","pointercancel"])window.addEventListener(t,off,{capture:true,once:true});}
    if(!G&&UI.title==="tap")ACT.tapstart();else stop();};
  const key=e=>{if(!ATTRACT.el||!el.classList.contains("ta-on")||el.classList.contains("ta-bg"))return;if(e.key===" "||e.key==="Enter"){start(e);}};
  el.addEventListener("pointerdown",start);document.addEventListener("keydown",key,true);
  play(0);}
/* v1.91.377: the clip kept behind the title menu goes away as soon as the title does */
{const _rt=render;render=function(){const r=_rt.apply(this,arguments);try{if(ATTRACT.el&&ATTRACT.stop&&(G||!document.querySelector(".title")||(UI.title!=="menu"&&UI.title!=="tap")))ATTRACT.stop();}catch(e){}return r;};}
const INTRO_MATCH={kati:"fah",fah:"kati",mali:"ploy",ploy:"mali",rin:"fah"};
function titleIntro(){if(typeof document==="undefined"||typeof FS==="undefined"||G||UI.title!=="tap")return;
  const force=/intro/.test(location.hash||"");
  if(!force){if(RM&&RM.matches)return;if(navigator.webdriver)return;try{if(sessionStorage.getItem("mtmIntro"))return;}catch(e){}}
  try{sessionStorage.setItem("mtmIntro","1");}catch(e){}
  const ids=Object.keys(INTRO_MATCH),id=ids[Math.floor(Math.random()*ids.length)],opp=INTRO_MATCH[id],mv=SPECIALS[id][0];
  const C=id=>CANON[id]||{},fa={id,name:C(id).name||id,color:C(id).color,canon:true,camp:"rival"},fb={id:opp,name:C(opp).name||opp,color:C(opp).color,canon:true,camp:"rival"};
  const pics=[img(spriteFile(id+"_sheet")),img(spriteFile(opp+"_sheet")),img(spriteFile(mv.img)),img("bg_final.webp")];
  const el=document.createElement("div");el.className="tintro";el.setAttribute("aria-hidden","true");
  el.innerHTML=`<div class="ti-stage"><canvas width="960" height="540"></canvas></div><div class="ti-lines"></div>
    <div class="ti-cut" style="--c:${fa.color||"#d23246"}"><div class="ti-band"><div class="ti-txt"><b>${mv.def}</b><small>必殺技 · ${fa.name}</small></div></div><div class="ti-pix" style="background-image:url(${pics[0].src})"></div></div>
    <div class="ti-flash"></div><span class="ti-skip">タップでスキップ ▸</span>`;
  document.body.appendChild(el);
  const cv=el.querySelector("canvas"),T=[];let fin=false;
  const sfx=k=>{try{AU.sfx&&AU.sfx(k);}catch(e){}};
  const end=()=>{if(fin)return;fin=true;T.forEach(clearTimeout);document.removeEventListener("keydown",key,true);
    el.classList.add("ti-out");const t=document.querySelector(".title");if(t){t.classList.remove("t-slam");void t.offsetWidth;t.classList.add("t-slam");}
    setTimeout(()=>{LOOPS.delete(FS.render);if(FS.cv===cv)FS.cv=null;el.remove();},450);};
  const key=e=>{if(e.key===" "||e.key==="Enter"||e.key==="Escape"){e.preventDefault();e.stopPropagation();end();}};
  el.addEventListener("pointerdown",e=>{e.preventDefault();end();});document.addEventListener("keydown",key,true);
  const at=(ms,fn)=>T.push(setTimeout(()=>{if(!fin)try{fn(performance.now());}catch(e){console.error(e);end();}},ms));
  /* wait (briefly) for the sheets so the fighters never pop in half-drawn */
  const ready=()=>pics.every(i=>i.complete&&i.naturalWidth);let waited=0;
  const go=()=>{if(fin)return;if(!ready()&&waited<2500){waited+=100;return void T.push(setTimeout(go,100));}if(!ready()){end();return;}
    el.classList.add("ti-on");FS.init(cv,"bg_final.webp",fa,fb);FS.A.x=FS.A.base=350;FS.B.x=FS.B.base=610;LOOPS.add(FS.render);startLoops();sfx("bell1");
    at(650,n=>{FS.play({ev:"miss",side:"B",w:"punch"},n);sfx("miss");});
    at(1100,n=>{FS.play({ev:"hit",side:"A",w:"punch"},n);sfx("punch");});
    at(1500,()=>{el.classList.add("ti-cutin");sfx("level");});
    at(2450,n=>{el.classList.remove("ti-cutin");el.classList.add("ti-go");FS.special({side:"A",mv,name:mv.def},1,n);FS.banner=null;sfx(mv.w==="elbow"?"elbow":mv.w||"punch");});
    at(3250,n=>{FS.play({ev:"ko",side:"A",w:mv.w,crit:true},n);sfx("kd");});
    at(3750,()=>el.classList.add("ti-white"));
    at(3950,end);};
  go();}
// v1.48: shareable world seeds — digits are used as-is, words are hashed
function seedFrom(v){v=String(v||"").trim();if(!v)return undefined;if(/^\d{1,10}$/.test(v))return Number(v)>>>0;let h=2166136261;for(const ch of v.toLowerCase()){h^=ch.codePointAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function crSeed(){const e=document.getElementById("pseed");if(e&&UI.creator)UI.creator.seed=e.value.trim();}
/* v1.89.28: full screen — Android/desktop get a button; iPhone Safari can't do page full screen, so it gets the Home-screen tip (manifest.webmanifest opens the installed game full screen) */
const fsOn=()=>typeof document!=="undefined"&&!!(document.fullscreenElement||document.webkitFullscreenElement);
const fsCan=()=>typeof document!=="undefined"&&!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
const fsApp=()=>{try{return matchMedia("(display-mode: fullscreen)").matches||matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;}catch(e){return false;}};
function fsHTML(){if(fsApp())return "";
  if(fsCan())return `<label class="set"><span><b>全画面</b><small>ブラウザのバーを隠します</small></span><input type="checkbox" data-act="fullscreen" ${fsOn()?"checked":""}></label>`;
  return `<details class="set setd"><summary><b>iPhoneで全画面</b></summary><small>共有ボタンから「ホーム画面に追加」・Safariのセーブは引き継がれません。先に書き出し、新しいアイコンで読み込んでください</small></details>`;}
if(typeof document!=="undefined")["fullscreenchange","webkitfullscreenchange"].forEach(ev=>document.addEventListener(ev,()=>{if(UI.modal&&UI.modal.type==="settings")render();}));
/* v1.91.212 (Man: settings were too busy to find anything) — grouped into sections; saves and "other" fold away */
function settingsHTML(){const t=(k,label,desc)=>`<label class="set"><span><b>${label}</b><small>${desc}</small></span><input type="checkbox" data-act="setopt" data-k="${k}" ${SETTINGS[k]?"checked":""}></label>`;
  const tg=(k,label)=>`<label class="settog"><input type="checkbox" data-act="setopt" data-k="${k}" ${SETTINGS[k]?"checked":""}><span>${label}</span></label>`;
  /* v1.91.611 (Man, 30 Dec: "have another go at Settings, share the parts out so it is pleasant to use; the friend code should stand out"): one screen with nothing folded — the friend code, the guide, sound and language —
     and six picture keys below; each opens its own short page (UI.setP) with a way back */
  /* v1.91.464 (Man: "tidy Settings so it's easy to use"): guide first, then what people change most (sound, screen, language),
     then play options, character/camp, code & community, and saves/other folded at the bottom */
  const guide=`<button class="set setguide" data-act="guide"><span class="setguide-ic">${BOOK_PX}</span><span><b>ゲームガイド</b><small>遊び方・スタイル相性・用語</small></span><span class="setguide-go">›</span></button>`;
  const screen=`<div class="set"><span><b>言語</b></span>${langSwitch()}</div>${fsHTML()}`;
  const code=`${G?`<div class="set"><span><b>コード入力</b><small>Discordのイベントコード、または友だちのコード</small></span><span class="obtns redeem"><input id="redeemcode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="コード" aria-label="コード"><button class="btn sm primary" data-act="redeem">使う</button></span></div>${typeof codeContentHTML==="function"?codeContentHTML():""}`:""}${typeof cgOn==="function"&&cgOn()?`<div class="set"><span><b>デイリーギフト</b><small>どの日に何がもらえるか</small></span><button class="btn sm" data-act="dgift">見る</button></div>`:""}`;
  const comm=`${commHTML()}${typeof onlineFbHTML==="function"?onlineFbHTML():""}`;
  const sound=`<div class="setsnd">${tg("music","🎵 BGM")}${tg("sfx","🔊 効果音")}</div>`;
  const play=t("coach","クルー・デーンのアドバイス","ジム画面、試合のオファー、ラウンド間でクルーが案内してくれる")+t("askEnd","週を終える前に確認","今週まだやり残したことがあると知らせる")+t("quick","高速モード","週の終わりの練習シーンを飛ばして、すぐ結果へ")+(typeof xmasOn==="function"&&xmasOn()?t("snow","雪","クリスマスイベント中、雪がちらちら降る")+t("xcamp","クリスマス仕様のジム","イベント中、ジムの建物がクリスマスのライトとリースで飾られる"):"");
  const look=`${G&&G.avatar?`<div class="set setav"><span class="setav-pic"><canvas width="48" height="64" data-chibi="player" aria-hidden="true"></canvas></span><span><b>あなたのキャラクター</b><small>${esc(G.player.name)} · 名前・見た目・服はいつでも変更できます</small></span><button class="btn sm" data-act="avedit">キャラを編集</button></div>${t("mgrShow","会話シーンに自分を表示","あなたが話すとき、アニメ風の立ち絵が女の子たちと並びます · 自分を見たくなければオフに")}`:""}${G?`<div class="set"><span><b>ジム自慢カード</b><small>ジムをステッカーにして保存、ストーリーに貼れます</small></span><button class="btn sm gold" data-act="showcase">開く</button></div>`:""}${t("classicCamp","クラシックなジム","昔のドット絵でジムを描く · オフにすると空・雨・夜がある新しいジム画面になります")}`;
  const saves=`${!G&&(loadSave()||[1,2,3].some(i=>bakInfo(i)))?`<div class="set danger"><span><b>セーブスロットの管理</b><small>各スロットを見る・ロード・削除</small></span><button class="btn sm" data-act="openload">開く</button></div>`:""}${G?`<p class="meta">プレイ中のセーブスロット ${UI.slot} · 進行があるたびに自動保存${CLOUD.ready?" · クラウドにバックアップ済み":" · クラウド未接続（このブラウザだけに保存）"}</p>
   ${G&&UI.slot&&bakInfo(UI.slot)?`<div class="set"><span><b>アップデート前のセーブ</b><small>ゲーム更新時に保存 · v${esc(String(bakInfo(UI.slot).ver))} 第${bakInfo(UI.slot).week}週</small></span><button class="btn sm" data-act="bakrestore">復元</button></div>`:""}
   <div class="set"><span><b>セーブをファイルにバックアップ</b><small>ファイルを自分で保管。端末やブラウザを変えても読み込めます</small></span><span class="obtns"><button class="btn sm" data-act="exportsave">書き出す</button><label class="btn sm">読み込む<input type="file" accept=".json,application/json" data-act="importsave" hidden></label></span></div>`:`<div class="set"><span><b>ファイルからセーブを読み込む</b><small>書き出したファイルはスロット1に入ります</small></span><label class="btn sm">読み込む<input type="file" accept=".json,application/json" data-act="importsave" hidden></label></div>`}
   <div class="set"><span><b>セーブコードを移す</b><small>FacebookとSafariの間でセーブを移動</small></span><a class="btn sm" href="./rescue-save.html">セーブコードを移す</a></div>`;
  const etc=t("analytics","プレイ統計を送る（匿名）","みんながどこまで進んだか、どこが楽しいかをチームが知る手助けに · 名前・セーブ・個人情報は集めません"),pic=k=>typeof PIC==="function"?PIC(k):"";
  const P=[["play","プレイ","v_glove",`${play}<!--diff-->`],["look","キャラとジム","cam",look],["code","コードとイベント","sp_ticket",G?code:""],["comm","コミュニティ","p_phone",comm],["save","セーブ","sp_chest",saves],["etc","その他","tape",etc]].filter(x=>x[3]),cur=P.find(x=>x[0]===UI.setP);
  if(cur)return `<div class="setback"><button class="btn sm" data-act="setpage" aria-label="設定に戻る">‹</button><h2>${cur[1]}</h2></div><div class="sets setpage">${cur[3]}</div>`;
  return `<h2>設定</h2>${typeof inviteRowHTML==="function"?inviteRowHTML():""}<div class="sets setguidewrap">${guide}${typeof wrRow==="function"?wrRow():""}</div><div class="sets">${sound+screen}</div><div class="settiles">${P.map(([k,n,i])=>`<button data-act="setpage" data-v="${k}">${pic(i)}<b>${n}</b></button>`).join("")}</div>
   <p class="meta">Muay Thai Moe v${VERSION}</p>`;}
const GLOSS=[["コンディション","試合当日の体の状態。高いほど全力で戦える。疲労やケガで下がる"],["疲労","練習で溜まる。70を超えるとケガの危険。休養・リカバリールーム・キッチンで回復"],
 ["士気","高いほど打撃が正確に。勝利・デート・タンブンで上がり、負けや練習のしすぎで下がる"],["親密度","あなたとの絆。特別なシーン、60で必殺技を解放し、血が騒ぐモードの確率も上がる"],
 ["信頼","選手があなたの指示をどれだけ信じるか。高いほどコーナーからの指示が効く（最大で命中率+4%）。60になると負けても士気が下がりにくく、告白シーンにも影響 · タンブン、ワイクルー、練習のさせすぎを避ける、借金のないジムで上がる"],["名声","ジムの知名度。高いほど生徒が集まる"],
 ["スキルpt","レベルアップごとに獲得。選手の流派の古式ムエタイ技と潜在能力の強化に使う（Lv.1–10 · 1レベル5pt）"],["対策練習","相手の映像を見たら、試合前の週に相手の得意技を封じるメニューで練習。当日は相手の得意技が当たりにくくなり、こちらも相手の動きを読みやすくなる"],
 ["スタミナ（試合中の金色ゲージ）","試合中のスタミナ＝100＋タフさが15を超えた分×2（最大140）· 試合中のスキルはスタミナを使い、上位ほど多く消費（攻撃 8/11/14 · 防御 5/7/9 · 回復は消費なし）。足りないと押せない · 1ラウンドにスキル1回、使ったスキルは1ラウンド休み · ラウンド間に自然回復、コーナーのマッサージミニゲームでさらに回復（全部正解+20 · 3問中2問+10）"],
 ["血が騒ぐモード","大ダメージを受けたときや点差によって、選手が一瞬「目の色が変わる」。カウンターとクリティカルが出やすい。1試合に1回"],["ワイクルー・ラムムアイ","デビュー戦、メインキャラとの試合、大事な試合の前に行う儀式。舞の型を選べて、型ごとに効果が違う"]];

// ---------- creator (manager look) ----------
/* v1.91.68 (Man): random Thai nicknames for the manager (none clash with the girls) and dice per section */
const MGR_NAMES={m:["トン","プーム","エーク","ボス","コン","オート","ノン","ポンド","テー","タム","パイ","ジェームズ"],f:["ダーオ","ミント","プレーウ","プラーン","ファーン","カーオホーム","ケーム","ナムワーン","プイファーイ","ベル","ジューン","プレー"]};
function crRandName(g,not){const L=MGR_NAMES[g==="f"?"f":"m"].filter(x=>x!==not);return L[Math.floor(Math.random()*L.length)];}
function crRoll(c,part){const O=CHIBI.OPT,p=a=>a[Math.floor(Math.random()*a.length)];
  if(part==="face"){c.hairStyle=p(O.hairStyle)[0];c.hair=p(Math.random()<.75?O.hair.slice(0,5):O.hair);c.skin=p(O.mskin);c.eyes=p(O.eyes);}
  if(part==="wear"){c.outfit=p(["tee","polo","suit","hoodie"]);c.outfitColor=p(O.cloth);c.pants=p(["long","long","shorts"]);c.pantsColor=p(["#1f1f24","#2c3e6b","#5a4a3a","#8a8f99","#e8dcc0"]);}
  if(part==="acc"){c.hat=p(["none","none","cap","bucket"]);c.hatColor=p(O.cloth);c.glasses=p(["none","none","glasses","sun"]);}}
const crName=()=>{const e=document.getElementById("pname");if(e&&UI.creator)UI.creator.name=e.value;};
/* v1.91.117 (Man): the Loy Krathong gold tier unlocks the manager's Thai shirt and krathong hat, worn any time */
const loyGoldOn=()=>{try{const L=typeof loyOf==="function"&&typeof G!=="undefined"&&G?loyOf(G):null;return !!(L&&L.tiers&&L.tiers.gold);}catch(e){return false;}};
function crPanels(c){const O=CHIBI.OPT;
  const sw=(prop,list)=>`<div class="sw">${list.map(v=>`<button style="background:${v}" aria-label="${v}" aria-pressed="${c[prop]===v}" data-act="cset" data-k="${prop}" data-v="${v}"></button>`).join("")}</div>`;
  const seg=(prop,list)=>`<div class="seg">${list.map(([v,t])=>`<button data-act="cset" data-k="${prop}" data-v="${v}" aria-pressed="${c[prop]===v}">${t}</button>`).join("")}</div>`;
  const F=(label,inner)=>`<div class="field"><span class="lb">${label}</span>${inner}</div>`;
  const tab=c.tab||(c.edit?"face":"base");
  const T={base:F("性別（セリフに影響）",seg("gender",[["m","男性"],["f","女性"]]))+F("難易度",seg("diff",[["easy","やさしい"],["normal","ふつう"],["hard","むずかしい"]]))+`<p class="meta">${{easy:"のんびり：ライバルの成長が遅く、収入が多く、ケガが少なく、破産なし。ストーリーを楽しみたい人向け",normal:"設計どおりのバランス",hard:"プロイとファーが手ごわくなり、スキルも強力に。お金もきびしめ"}[c.diff||"normal"]}</p>`,
   face:F("髪型",seg("hairStyle",O.hairStyle))+F("髪の色",sw("hair",O.hair))+`<div class="two">${F("肌の色",sw("skin",O.mskin))}${F("目の色",sw("eyes",O.eyes))}</div>`,
   wear:F("服",seg("outfit",[["tee","Tシャツ"],["polo","ポロシャツ"],["suit","スーツ"],["hoodie","パーカー"]].concat(loyGoldOn()?[["thai","タイの伝統衣装"]]:[]))+sw("outfitColor",O.cloth))+F("ズボン",seg("pants",[["long","長ズボン"],["shorts","短パン"]])+sw("pantsColor",["#1f1f24","#2c3e6b","#5a4a3a","#8a8f99","#e8dcc0"])),
   acc:F("帽子",seg("hat",[["none","なし"],["cap","キャップ"],["bucket","バケットハット"]].concat(loyGoldOn()?[["krathong","クラトン"]]:[]).concat(typeof xmasRew==="function"&&xmasRew("hat")?[["santa","サンタ"]]:[])))+(c.hat!=="none"&&c.hat!=="krathong"&&c.hat!=="santa"?F("帽子の色",sw("hatColor",O.cloth)):"")+F("メガネ",seg("glasses",[["none","なし"],["glasses","度付き"],["sun","サングラス"]]))};
  if(c.edit)T.base=F("性別（セリフに影響）",seg("gender",[["m","男性"],["f","女性"]]));
  return {tab,T};}
/* v1.91.326 (Man: "tabs by clothing type, tap to pick") — one picker for the creator and the mid-game editor: a strip of
   wearable categories (top · pants · hat · glasses · hair/face), the picked one opens as icon tiles plus big colour chips */
const CQ_PX={"tee":["............","...kk..kk...",".kkcckkcckk.","kcccccccccck","kcccccccccck","kkkccccccckk","..kcccccck..","..kcccccck..","..kcccccck..","..kddddddk..","..kkkkkkkk..","............"],"polo":["............","...kk..kk...",".kkwwkkwwkk.","kcccwkkwccck","kccccwwcccck","kkkccwwcckkk","..kcccccck..","..kcccccck..","..kcccccck..","..kddddddk..","..kkkkkkkk..","............"],"suit":["............","...kk..kk...",".kkckwwkckk.","kccckwwkccck","kcccckdkccck","kckcccdcccck","kckcccccckck","kckcccccckck","kkkddddddkkk","..kkkkkkkk..","............","............"],"hoodie":["...kkkkkk...","..kckkkkck..",".kkcckkcckk.","kcccckkcccck","kcccccccccck","kckcccccckck","kckcddddckck","kckcdccdckck","kkkkddddkkkk","..kkkkkkkk..","............","............"],"thai":["............","...kk..kk...",".kkyykkcckk.","kcccyyccccck","kccccyycccck","kkkcccyyckkk","..kcccyyck..","..kccccyyk..","..kcccccyk..","..kddddddk..","..kkkkkkkk..","............"],"long":["............","..kkkkkkkk..","..kddddddk..","..kcccccck..","..kcccccck..","..kcckkcck..","..kcckkcck..","..kcckkcck..","..kcckkcck..","..kcckkcck..","..kddkkddk..","..kkkkkkkk.."],"shorts":["............","............","............","..kkkkkkkk..","..kddddddk..","..kcccccck..","..kcccccck..","..kcckkcck..","..kcckkcck..","..kddkkddk..","..kkkkkkkk..","............"],"cap":["............","............","............","....kkkk....","...kcccck...","..kccwcccck.","..kcccccck..","..kkkkkkkkkk","....kddddddk","....kkkkkkk.","............","............"],"bucket":["............","............","............","....kkkk....","...kcccck...","...kcwcck...","...kddddk...",".kkkkkkkkkk.","kcccccccccck",".kkkkkkkkkk.","............","............"],"krathong":["............","............",".....kk.....","....kpwk....","..kkkppkkk..",".kppkppkppk.",".kppppppppk.","..kppppppk..","kggkkkkkkggk",".kggggggggk.","..kkkkkkkk..","............"],"santa":["..........kk","........kkwk",".......krk..","......krrk..","....kkrrk...","...krrrrk...","..krrrrrrk..","..krrrrrrk..",".kwwwwwwwwk.",".kwwwwwwwwk.","..kkkkkkkk..","............"],"none":["............","............","..kk....kk..","..kxk..kxk..","...kxkkxk...","....kxxk....","....kxxk....","...kxkkxk...","..kxk..kxk..","..kk....kk..","............","............"],"glasses":["............","............","............","............","kkkkkkkkkkkk","kllllkkllllk","klwllkkllwlk","kllllk.klllk",".kkkk...kkkk","............","............","............"],"sun":["............","............","............","............","kkkkkkkkkkkk","kbbbbkkbbbbk","kbwbbkkbwbbk","kbbbbk.kbbbk",".kkkk...kkk.","............","............","............"],"hair":["...kkkkkk...","..khhhhhhk..",".khhhhhhhhk.",".khhssssshk.","khhsssssshhk","khsskssksskk","khsssssssskk",".khsssrssk..",".khssssssk..","..kkssssk...","...kkkkk....","............"]};
const cqDark=h=>{const n=parseInt((h||"#888888").slice(1),16),f=v=>Math.round(v*.62);return "#"+[f(n>>16&255),f(n>>8&255),f(n&255)].map(v=>v.toString(16).padStart(2,"0")).join("");};
const cqLum=h=>{const n=parseInt((h||"#888888").slice(1),16);return ((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255;};
function cqIcon(k,col,ex){return pxIcon(CQ_PX[k],Object.assign({k:col&&cqLum(col)<.3?"#a79fc8":"#1b1530",c:col,d:cqDark(col),w:"#ffffff",r:"#d8283c",y:"#f2c14e",g:"#3f9a55",p:"#f29ac0",x:"#9a93b8",l:"#bfe0ff",b:"#15121f",h:"#5a3a2a",s:"#eec1a0"},ex||{})).replace('class="pxi"','class="pxi cqpx"');}
function crCatHTML(c){const O=CHIBI.OPT,lg=typeof loyGoldOn==="function"&&loyGoldOn(),xs=typeof xmasRew==="function"&&xmasRew("hat");
  const sw=(prop,list,lab)=>`<div class="sw cq-sw" role="group" aria-label="${lab}">${list.map(v=>`<button style="background:${v}" aria-label="${v}" aria-pressed="${c[prop]===v}" data-act="cset" data-k="${prop}" data-v="${v}"></button>`).join("")}</div>`;
  const tiles=(prop,list)=>`<div class="seg cq-tiles">${list.map(([v,t,i])=>`<button data-act="cset" data-k="${prop}" data-v="${v}" aria-pressed="${c[prop]===v}">${i?`<i>${i}</i>`:""}<span>${t}</span></button>`).join("")}</div>`;
  const sub=t=>`<div class="cq-sub">${t}</div>`;
  const oc=c.outfitColor||O.cloth[0],pc=c.pantsColor||"#1f1f24",hc=c.hatColor||O.cloth[0],oi=k=>cqIcon(k,oc);
  const CAT=[["top","トップス",oi(c.outfit&&CQ_PX[c.outfit]?c.outfit:"tee")],["pants","ズボン",cqIcon(c.pants==="shorts"?"shorts":"long",pc)],["hat","帽子",cqIcon("cap",hc)],["glasses","メガネ",cqIcon(c.glasses==="sun"?"sun":"glasses")],["hair","髪 · 顔",cqIcon("hair","#000",{h:c.hair||"#5a3a2a",s:c.skin||"#eec1a0"})]];
  const k=CAT.some(x=>x[0]===c.qtab)?c.qtab:"top",capC=c.hat&&c.hat!=="none"&&c.hat!=="krathong"&&c.hat!=="santa";
  const P={top:tiles("outfit",[["tee","Tシャツ",oi("tee")],["polo","ポロシャツ",oi("polo")],["suit","スーツ",oi("suit")],["hoodie","パーカー",oi("hoodie")]].concat(lg?[["thai","タイの伝統衣装",oi("thai")]]:[]))+sub("トップスの色")+sw("outfitColor",O.cloth,"トップスの色"),
   pants:tiles("pants",[["long","長ズボン",cqIcon("long",pc)],["shorts","短パン",cqIcon("shorts",pc)]])+sub("ズボンの色")+sw("pantsColor",["#1f1f24","#2c3e6b","#5a4a3a","#8a8f99","#e8dcc0"],"ズボンの色"),
   hat:tiles("hat",[["none","なし",cqIcon("none")],["cap","キャップ",cqIcon("cap",hc)],["bucket","バケットハット",cqIcon("bucket",hc)]].concat(lg?[["krathong","クラトン",cqIcon("krathong")]]:[]).concat(xs?[["santa","サンタ",cqIcon("santa")]]:[]))+(capC?sub("帽子の色")+sw("hatColor",O.cloth,"帽子の色"):""),
   glasses:tiles("glasses",[["none","なし",cqIcon("none")],["glasses","度付き",cqIcon("glasses")],["sun","サングラス",cqIcon("sun")]]),
   hair:sub("髪型")+tiles("hairStyle",O.hairStyle)+sub("髪の色")+sw("hair",O.hair,"髪の色")+sub("肌の色")+sw("skin",O.mskin,"肌の色")+sub("目の色")+sw("eyes",O.eyes,"目の色")};
  return `<div class="cq"><div class="seg cq-tabs" role="tablist" aria-label="服装の種類">${CAT.map(([v,t,i])=>`<button role="tab" data-act="cqtab" data-v="${v}" aria-selected="${k===v}" aria-pressed="${k===v}"><i>${i}</i><span>${t}</span></button>`).join("")}</div><div class="px cq-panel" role="tabpanel">${P[k]}</div></div>`;}
/* v1.91.68 (prototype): the manager's expressions (anime portrait) */
const MGRP_E=[["normal","ふつう"],["smile","笑顔"],["sad","悲しい"],["serious","真剣"],["surprised","驚き"],["flustered","照れ"]];
/* v1.91.51: change your name and look mid-game (Settings → แก้ไขตัวละคร) — difficulty and seed stay as they were */
/* v1.91.68 (Man): a cleaner editor — the anime portrait is the hero (pixel self in its corner), name + dice and gender beside it,
   three tabs (hair·face / outfit / extras) each with its own dice, and Cancel/Save always in reach at the bottom */
/* v1.91.68: the portrait for the creator/editor — while a new look is being drawn the last one stays up (no blank box) */
function mgrU(c,e){const u=typeof MGRP!=="undefined"?MGRP.url(c,e||"normal",()=>render()):"";if(u)UI.mgrLastU=u;return u||UI.mgrLastU||"";}
function avEditHTML(){const c=UI.creator;if(!c)return "";const {T}=crPanels(c);const tab=["face","wear","acc"].includes(c.tab)?c.tab:"face";
  const TABS=[["face","髪 · 顔"],["wear","服"],["acc","アクセサリー"]];const u=mgrU(c,UI.mgrE);
  return `<h2>キャラクターを編集</h2><div class="creator cr-edit ae">
   <div class="ae-hero">
    <div class="ae-port px">${u?`<img src="${u}" alt="マネージャーの絵">`:`<div class="cr-portload">描画中…</div>`}
     <div class="ae-chibi"><canvas width="240" height="320" data-chibi="creator" aria-label="ドット絵のキャラクター"></canvas></div></div>
    <div class="ae-side">
     <div class="field"><label for="pname">名前</label><input id="pname" maxlength="14" value="${esc(c.name||"")}" autocomplete="off" placeholder="${esc(G.player.name)}"></div>
     <div class="field"><span class="lb">性別 <small>· セリフに影響</small></span><div class="seg">${[["m","男性"],["f","女性"]].map(([v,t])=>`<button data-act="cset" data-k="gender" data-v="${v}" aria-pressed="${c.gender===v}">${t}</button>`).join("")}</div></div>
     <div class="ae-acts"><button class="btn sm" data-act="crand">🎲 全部ランダム</button><label class="ae-chk"><input type="checkbox" data-act="mgrshow" ${SETTINGS.mgrShow!==false?"checked":""}><span>会話シーンに自分を表示</span></label><button class="btn sm ghost" data-act="crreset">↺ 元に戻す</button><button class="btn sm ghost" data-act="mgrtest">▶ シーンで試す</button></div>
    </div>
    <div class="ae-expr" role="group" aria-label="表情を試す">${MGRP_E.map(([k,t])=>`<button data-act="mgre" data-v="${k}" aria-pressed="${(UI.mgrE||"normal")===k}">${t}</button>`).join("")}</div>
   </div>
   ${crCatHTML(c)}
   <div class="ae-foot"><small>難易度とシードは変わりません</small><button class="btn ghost" data-act="avcancel">キャンセル</button><button class="btn primary" data-act="avsave">保存</button></div></div>`;}
/* v1.91.326 (Man: 5 of 13 new players left on this screen) — a quick start: a ready-made look, name, gender and one big button; the full editor and difficulty sit behind "ปรับแต่ง" */
function creatorHTML(){const c=UI.creator;const {tab,T}=crPanels(c);const u=mgrU(c),ph=c.gender==="m"?"トン":"ダーオ";
  const nameF=`<div class="field crn"><label for="pname">名前</label><input id="pname" maxlength="14" value="${esc(c.name||"")}" autocomplete="off" placeholder="${ph}"></div>`;
  const port=u?`<img src="${u}" alt="マネージャーの絵">`:`<div class="cr-portload">描画中…</div>`;
  const head=`<header class="cr-head"><h1>新しいジムのオーナー</h1><p class="lead">あなたはチャイじいちゃんの孫。シリチャイ・ムエタイジムを継ぐことになった</p></header>`;
  const foot=`<div class="cr-foot"><button class="btn ghost" data-act="cancelCreate">戻る</button><button class="btn primary cr-go" data-act="startGame">ジムを継ぐ · スタート ▸</button></div>`;
  /* v1.91.326 (Man: "lay it out properly — and showing the outfit is better") — quick start: the anime portrait beside the full-body pixel self on a little stage,
     name · gender · dice in one row, the outfit card open below; hair, face, extras and difficulty behind "ปรับแต่งเพิ่ม" */
  if(!c.full)return `<div class="creator v2 q"><div class="cr-in">${head}
   <div class="px cr-top"><div class="ae-port nc-port">${port}<div class="ae-chibi"><canvas width="240" height="320" data-chibi="creator" aria-label="ドット絵のキャラクター"></canvas></div></div>
     <div class="cr-id">${nameF}<div class="seg cr-gq" role="group" aria-label="性別">${[["m","男性"],["f","女性"]].map(([v,t])=>`<button data-act="cset" data-k="gender" data-v="${v}" aria-pressed="${c.gender===v}">${t}</button>`).join("")}</div>
      <button class="btn sm" data-act="crand">🎲 全部ランダム</button></div></div>
   ${crCatHTML(c)}
   <div class="cr-morerow"><button class="btn ghost sm cr-more" data-act="crfull">難易度の設定 · ふつう ▾</button></div>
   ${foot}</div></div>`;
  return `<div class="creator v2"><div class="cr-in">${head}
   <div class="px cr-top"><div class="ae-port nc-port">${port}<div class="ae-chibi"><canvas width="240" height="320" data-chibi="creator" aria-label="キャラクターのプレビュー"></canvas></div></div>
     <div class="cr-id">${nameF}
      <button class="btn sm" data-act="crand">🎲 全部ランダム</button><label class="ae-chk"><input type="checkbox" data-act="mgrshow" ${SETTINGS.mgrShow!==false?"checked":""}><span>会話シーンに自分を表示</span></label></div></div>
   <div class="seg cr-tabs" role="tablist">${[["base","基本"],["face","髪 · 顔"],["wear","服"],["acc","アクセサリー"]].map(([k,t])=>`<button role="tab" data-act="ctab" data-v="${k}" aria-pressed="${tab===k}">${t}</button>`).join("")}</div>
   <div class="px cr-opts">${T[tab]}</div>
   ${foot}</div></div>`;}

// ---------- hub ----------
const TABS=[["home","ホーム"],["train","練習"],["fights","試合"],["people","人物"],["camp","ジム"]];
const QTABS=[["home","練習場"],["train","練習"],["fights","試合"],["people","人物"]]; /* v1.91.413 (Man): four tabs like Story Mode */ /* v1.91.368 Quick Mode: one fighter, no camp to run */
// v1.12: warn before the money runs out, not after
function weeksLeft(){const net=weeklyNet(G)-(G.debt>0?Math.min(5000,G.debt)/4:0);if(net>=0)return 99;return Math.max(0,Math.floor(G.cash/-net));}
// v1.13 news ticker — boxing world, rival camps, our camp
// v1.22: the ticker is mostly silly local news — it slides through once and is gone
const FUNNY_NEWS=["バイクタクシーのワンおじさんが宣言「割り込んだ奴にはチャイヤーの飛びヒザ」。新入りの運転手は路地ごと引っ越した","テーウおばさんのソムタムに「カティ級の辛さ」登場。店じゅうの客が涙","シリチャイジムの隣の闘鶏がサンドバッグをつつき破る。飼い主いわく「あいつも練習中」",
 "ジムの茶トラ猫が2キロ太る。犯人は毎晩消えるカノムクロックの袋","クルー・デーンが口の端で笑っているのが十年ぶりに目撃される。目撃者はまだ震えている","モンコンを着けたままデパートを歩く観光客。行く先々で拝まれ、館内放送が流れる事態に",
 "ジム近くのお寺でお祭り。風船割りの屋台が大赤字、メガネの女の子が十連続で命中","黄金虎ジムのタオケーが金ピカのワゴン車を購入。村人はお祭りの山車だと思った","調査結果：村人の10人中8人が朝5時にシリチャイジムのサンドバッグの音を聞き、それ以来一度も寝坊できていない",
 "地主のムアイ姉さんが日本旅行へ。路地じゅうに抹茶キットカットのおみやげ","ジム隣のカラオケ店からお願い「夜10時以降、選手のルークトゥン熱唱は禁止」","隣の子どもがぬいぐるみ相手にワイクルー教室を開講。月謝はアメ玉",
 "ロンガン農園の社長が宣言「KO勝ちしたら龍眼1トン進呈」。県じゅうのジムに激震","郡のスタジアムに新しくエアコン。ただし選手の控室には付け忘れ","あるレフェリーが断言「寝てません。目を閉じてパンチの音を聞いていただけです」",
 "ジム前のバイクタクシーが新サービス「選手をリングまで5分で配達」。運賃はサイン","黄金虎ジムのグローブ販売ライブが崩壊。視聴者の質問が「プロイは何を食べてるの」ばかり","スタジアム前のムーピンおばさんいわく「うちのムーピンを買った選手は全員勝つ」（負けた人を除く）"];
function funnyNews(n){const o=[];for(let i=0;i<n;i++)o.push(FUNNY_NEWS[(G.week*7+i*5+(G.seed%11))%FUNNY_NEWS.length]);return o;}
function newsItems(){const N=[...(G.lvNews||[]).slice(0,1)],VN=(typeof vnThisWeek==="function"?vnThisWeek(G):[]).slice(0,2).map(x=>x.t),st=standings(G,"A").slice(0,3),R=roster(G);
  if(st[0])N.push(`Aクラス順位：${G.F[st[0].id].name}が首位`);
  const rv=Object.values(G.F).filter(f=>f.camp==="rival"&&!f.lab&&!f.indie);if(rv.length)N.push(`黄金虎ジムが選手を${rv.length}人エントリー。タオケー宣言「今年のチャンピオンはうちのものだ」`);
  if(arcYear(G,"vector")>=1&&G.F.pailin)N.push(typeof vecNew==="function"&&vecNew(G)?(G.vec.end?"ベクタージム、毎年シリチャイに挑みに来ると宣言":"ベクタージム代表パイリンが、プロイにバンコク移籍を打診。返事はまだ"):arcYear(G,"vector")>=2?"パイリン率いるバンコクのベクタージム、ナイトとヴェガを連れてリングへ":"プロイの姉パイリンが、ベクタージムを率いてシリチャイに挑戦");
  for(const f of R){const h=f.rec||{w:0,l:0};if(h.w>=3)N.push(`${f.name}シリチャイジム、絶好調で${h.w}勝`);}
  if(G.rep>=10)N.push(`何年も静かだったシリチャイ・ムエタイジムが、再び話題に`);
  const nb=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week)[0];if(nb)N.push(`対戦カード 週${nb.week}: ${G.F[nb.a].name} 対 ${G.F[nb.b].name}`);
  N.unshift(...funnyNews(VN.length?1:2));N.unshift(...VN);{const w=typeof wmtNews==="function"?wmtNews(G):null;if(w)N.splice(VN.length?1:0,0,w);} /* v1.91.360: women's Muay Thai news (wmt.js) */ /* v1.91.221: village news comes first */
  if(typeof bdayWeek==="function")for(const id of (typeof BDAY_DM!=="undefined"?Object.keys(BDAY_DM):["kati","mali","rin","ploy","fah"])){const f=G.F[id];if(!f||!(f.camp==="player"||f.met))continue;const d=bdayWeek(id)-G.week;if(d>=0&&d<=2)N.unshift(d===0?`🎂 今週が誕生日${f.name}!`:`🎂 あと${d}週で誕生日${f.name}`);}
  N.push(["ムエタイオイルが5バーツ値上げ。店のおばちゃん「最近よく売れるのよ」","郡のスタジアムに新しくエアコン。観客はもう扇がなくていい","80歳のコラートのムエタイ師範、今も毎朝「水牛振り回しパンチ」を指導","女子ムエタイの人気が上昇、観客がほぼ倍に","ハイシーズンは外国人がムエタイを習いに殺到"][G.week%5]);
  return N;}
/* v1.88 yearly theme chip on the camp page; tap for what it means this year */
function ytChipHTML(){if(!obOpen("yt"))return "";const k=typeof ytKey==="function"&&ytKey(G);if(!k)return "";const T=YEAR_THEMES[k];const on=T.from==null||ytIn(G,k);
  return `<button class="ytchip ${on?"on":""}" data-act="ytinfo"><span>${T.ic}</span><b>${T.name}</b><small>${T.from!=null?(on?"いま":`週 ${T.from}–${T.to}`):k==="sponsor"&&!G.yt.acc?"オファーなし":"通年"}</small><i>▸</i></button>`;}
function ytInfoHTML(){const k=ytKey(G);if(!k)return "";const T=YEAR_THEMES[k];let st="";
  if(k==="sponsor")st=G.yt.acc?(G.week<=40?`勝利 ${ytSponsorWins(G)}/8勝 · 40週目まで毎週฿2,000`:`今年の勝利 ${ytSponsorWins(G)} 勝（締め切りまで）`):"今年はスポンサーのオファーなし";
  if(k==="pm25")st=G.fac.airgym?"防塵の練習場がある。思い切り練習できる":G.fac.purifier?"空気清浄機あり。粉じんの悪影響は半分 · 防塵の練習場なら完全に防げる":`屋内防塵練習場 ${fmt(FACILITIES.airgym.cost[0])} · ジム管理画面で確認`;
  if(k==="elnino")st=coolRoom(G)?"練習場にエアコン設置済み。思い切り練習できる（夏は電気代 ฿2,500/週）":`練習場のエアコン ${fmt(FACILITIES.aircon.cost[0])} · ジム管理画面で確認`;
  if(k==="flood")st=ytIn(G,"flood")?"ジムはまだ浸水中":G.week<T.from?`水が来るのはおよそ第${T.from}週`:"水が引いた";
  return `<h2>${T.ic} ${esc(T.name)}</h2><p class="lead">${esc(T.desc)}</p>${st?`<p class="meta goldt">${esc(st)}</p>`:""}<p class="meta">年間テーマは毎年はじめにランダムで変わります</p>`;}
function weekTodo(){const R=roster(G),todo=[];if(G.casual){const f=G.F[casPick(G)];if(f&&!f.injury&&G.casual.outWk!==gameWeek(G)&&!trLocked(f))todo.push("練習メニューが未確定");}if(!G.casual&&R.some(f=>!f.injury&&!trLocked(f)))todo.push("一部の選手の練習メニューが未確定");if(!G.campUsed&&!G.casual&&!((G.season||1)===1&&G.week===1))todo.push("ジム活動を選んでいない"); /* v1.91.482: week 1 teaches the camp activity next week, so it is not a to-do yet */
  if(!G.casual&&G.offers.length&&!G.bookings.some(b=>G.F[b.a].camp==="player"))todo.push("試合の予定がない");return todo;}
/* v1.91.395 (journey test): the end-week button names what is left, not just how many */
const TODO_SHORT={"一部の選手の練習メニューが未確定":"練習を確定","練習メニューが未確定":"練習を確定","ジム活動を選んでいない":"ジム活動を選ぶ","試合の予定がない":"試合を受ける"};
/* v1.91.41x (Man): the button is back to one line "(เหลือ N อย่าง)"; the names of what is left are its tooltip */
/* v1.91.41x (Man): the end-week warning stays, each item gets a button to its page (train tab / camp activity / fights tab) */
const TODO_GO={"一部の選手の練習メニューが未確定":["train","練習へ"],"ジム活動を選んでいない":["campact","活動を選ぶ"],"試合の予定がない":["fights","試合へ"]};
/* v1.91.516 (playtest: "what is left to do?"): one line still, but it says the names */
const TODO_BTN={"一部の選手の練習メニューが未確定":"練習","練習メニューが未確定":"練習","ジム活動を選んでいない":"活動","試合の予定がない":"試合"};
const todoBtn=()=>weekTodo().map(t=>TODO_BTN[t]||t).join(" · ");
const todoShort=()=>weekTodo().map(t=>TODO_SHORT[t]||t).join(" · ");
// v1.15: what reputation actually does, and what it unlocks next
function repSteps(){const L=Object.values(CAMP_ACTIONS).filter(a=>a.rep&&!a.fac).map(a=>[a.rep,"活動："+a.name]);L.push([14,"地元テレビがジムの取材を申し込み（イベント）"],[20,"郡の新聞にジムの記事 · 生徒が増える"],[30,"試合のオファーが1人3件に"],[36,"県のテレビがマネージャーにインタビュー"],[50,"定期スポンサー ฿1,500/週"],[60,"県の優秀ジム認定 · スポンサー ฿2,500/週"],[80,"北部じゅうに名が知れる · スポンサー ฿4,000/週"]);return L.sort((a,b)=>a[0]-b[0]);}
function repInfoHTML(){const r=G.rep;
  return `<h2>ジムの名声 ${r.toFixed(1)}</h2><ul class="fp-list"><li>高いほど生徒が増える（定期収入）</li><li>ファイトマネーが上がる（最大+28%）</li><li>上の段階では定期スポンサーがつく</li><li>ジム前の景色が立派になる</li></ul>
   <h3>上げる方法</h3><p class="meta">試合に勝つ（上のラウンドほど多い） · ジム活動 · ジムで興行を開く · 一部のイベント（悪い選択で下がることも）</p>
   <h3>解放</h3><div class="replist">${repSteps().map(([n,t])=>`<div class="${r>=n?"on":""}"><b>${r>=n?"✓":n}</b><span>${t}</span></div>`).join("")}</div>`;}
function newsHTML(){if(UI.newsWeek===G.week||!obOpen("news"))return "";const N=newsItems();if(!N.length)return "";const n=N.slice(0,3).join("   ◆   ");const dur=Math.min(24,Math.max(12,Math.round(n.length/7)));
  return `<div class="newspop" role="status" style="--d:${dur}s"><b class="nlab">ムエタイニュース</b><div class="ntrack"><span class="ncrawl">${esc(n)}</span></div><button class="nclose" data-act="newsoff" aria-label="ニュースを閉じる">×</button></div>`;}
function rinBrief(){const r=G.F.rin;if(!r||r.camp!=="player"||G.week%3!==0)return "";const R=roster(G);
  const nb=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week)[0];let t;
  if(nb){const op=G.F[nb.b];t=`対戦相手（${G.F[nb.a].name}第${nb.week}週）の得意技：${{punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"}[oppTop(op)]} ${scouted(op.id)?`「${PRESETS[counterPreset(op)].name}」の練習で対策できる`:"試合映像はタダで見ておいた。試合プランで確認してください"}`;}
  else{const w=R.map(f=>[f,RADAR_AX.map(([n,fn])=>[n,fn(f.a)]).sort((a,b)=>a[1]-b[1])[0]]).sort((a,b)=>a[1][1]-b[1][1])[0];t=`いまチームで一番の弱点は${w[1][0]}（${w[0].name}） ここを直せば勝率はかなり上がるはず`;}
  return `<div class="px rinnote"><img src="${faceSrc("rin","happy")}" alt=""><span><b>リンのデータまとめ</b>${t}</span></div>`;}
/* v1.91.560 (Man: "the button down there need not shout red all the time: grey and narrow until everything is done, it can still be pressed but gives a little warning, and it says the next step;
   once every step is done it turns into the big one that blinks — ready, let's go"). Left: the next step, and a tap goes there. Right: end the week anyway. */
const TODO_STEP={"一部の選手の練習メニューが未確定":"練習メニューを組む","ジム活動を選んでいない":"ジム活動を選ぶ","試合の予定がない":"試合を受ける"};
function endBtnHTML(){const T=weekTodo(),n=fightsNow(),qq=typeof qqDue==="function"&&qqDue(G);
  if(G.casual)return `<button class="btn primary endweek ${T.length?"":"ready"}${n?" ew-fight":""}" data-act="endweek"${T.length?` title="残り：${esc(todoShort())}"`:""}>${qq?"選考戦へ ▸":n?`${EW_GLOVE}試合へ！${n>1?` (${n} 試合)`:""} ▸${T.length?` <small>(残り：${todoBtn()})</small>`:""}`:T.length?`週を終える ▸ <small>(残り: ${todoBtn()})</small>`:"準備OK · 週を終える ▸"}</button>`;
  if(!T.length)return `<button class="btn primary endweek ready ew2${n?" ew-fight":""}" data-act="endweek">${n?EW_GLOVE:EW_OK}<span><b>${n?"試合へ！":"週を終える"}</b>${n?`<small>今夜 ${n}試合</small>`:"<small>準備完了</small>"}</span><i aria-hidden="true">▸</i></button>`;
  const g=TODO_GO[T[0]];return `<button class="ewnext" data-act="ewgo" data-v="${g?g[0]:"train"}"><small>次は</small><b>${TODO_STEP[T[0]]||T[0]}</b><i aria-hidden="true">▸</i></button><button class="btn endweek wait" data-act="endweek" title="残り：${esc(todoShort())}">${n?"試合へ！":"週を終える"}</button>`;}
function hubHTML(){
  const dots={fights:(G.offers.length&&!G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player")),people:(typeof canChat==="function"&&CANON_IDS.some(id=>canChat(G.F[id])))||!!(G.newLook&&Object.keys(G.newLook).some(id=>G.F[id])),home:G.casual?roster(G).some(f=>!f.injury&&!trLocked(f)):!G.campUsed,train:roster(G).some(f=>!f.injury&&!trLocked(f)),camp:typeof saMapNew==="function"&&saMapNew(G)};
  /* v1.91.322 (Man: a new camp lit up every tab at once) — in the first two weeks only the next thing to do gets a dot */
  if(G.casual&&typeof qTabDots==="function"&&G.F[casPick(G)])Object.assign(dots,qTabDots(G.F[casPick(G)]));
  const tlk=k=>!G.casual&&typeof tabLocked==="function"&&tabLocked(k);if(tlk(UI.tab))UI.tab="home";for(const k in dots)if(tlk(k))dots[k]=false;
  /* v1.91.480 (Man: "make it easy to understand"): every week, only the next unfinished job gets a dot (train → fights → camp activity → people) */
  if(!G.casual){const nx=["train","fights","home","people"].find(k=>dots[k]);for(const k in dots)dots[k]=k===nx;}
  return `<header class="hud"><div class="hud-in">
    <div class="brand">MUAY THAI <b>MOE</b></div>
    <div class="wk"><strong class="num">第${Math.min(G.week,52)}週<small> / ${typeof seasonWord==="function"?seasonWord():"シーズン"} ${G.season||1}</small></strong><span>${stageLabel()}</span></div>
    <div class="stats"><button class="stat cashbtn" data-act="cashflow"><span>所持金 ▸</span><b class="num ${G.cash<0||weeksLeft()<=4?"neg":""}">${fmt(G.cash)}${weeksLeft()<=6?`<i class="cashwarn" title="お金が尽きるまで約${weeksLeft()}週">⚠</i>`:""}</b></button>${G.casual?`<button class="stat repbtn" data-act="repgraph" title="${repTier(G).n}"><span>名声 ▸</span><b class="num">${G.rep.toFixed(1)}</b></button>`:""/* v1.91.550 (Man): in the story the reputation sits under the camp picture (homeRepHTML) */}</div>
    <div class="hbtns"><button class="iconbtn mailbtn ${mailBadge()?"has":""}${G.casual?" qhide":""}" data-act="mail" aria-label="郵便受け${mailBadge()?` ${mailBadge()}通の新着`:""}">${MAILBOX_PX}${mailBadge()?`<i class="mbadge">${mailBadge()}</i>`:""}</button>${flMuteHTML()}<button class="iconbtn" data-act="settings" aria-label="設定">${icon("gear")}</button></div>
    ${endBtnHTML()}
  </div>
  <nav class="tabs${G.casual?" qtabs":""}" aria-label="メニュー">${(G.casual?QTABS:TABS).map(([k,t])=>tlk(k)?`<button class="tlk" data-act="tablock" data-v="${k}" aria-label="${t} · まだ開いていません">${icon(k)}<span>${t}</span><i class="tlki" aria-hidden="true">${typeof TLOCK_PX!=="undefined"?TLOCK_PX:""}</i></button>`:`<button data-act="tab" data-v="${k}" ${UI.tab===k?'aria-current="page"':""}>${icon(k)}<span>${t}</span><kbd aria-hidden="true">${(G.casual?QTABS:TABS).findIndex(x=>x[0]===k)+1}</kbd>${dots[k]?'<i class="dot" aria-hidden="true"></i>':""}</button>`).join("")}</nav>${typeof bustBannerHTML==="function"?bustBannerHTML():""}</header>
  <main class="pxscroll" data-sk="main-${UI.tab}"><h1 class="sr">${(TABS.find(t=>t[0]===UI.tab)||["",""])[1]} · 第${Math.min(G.week,52)}週</h1>${G.casual?qhubHTML():({home:homeHTML,train:trainHTML,fights:fightsHTML,people:peopleHTML,camp:campHTML})[UI.tab]()}</main>`;}

const DONE_LINES=["今週はすべて片づいた。週を終えていいぞ","全部片づいたな。カオニャオ・ムーピンでも食ってから週を終えよう","準備万端。ワシから言うことはもう何もない。週を終えていい","仕事よし、練習よし、計画よし。週を終えに行くぞ"];
const pickDone=()=>DONE_LINES[G.week%DONE_LINES.length];
const COACH_TEACH=["「タフさ」はスタミナと耐久力の合計だ。高いほど最終ラウンドまで立っていられるし、打たれても効きにくい。後半のラウンドで負けた奴には、走り込みとスパーを増やせ",
 "試合前の比較画面の「ガード」は、ガードとカウンターの合計だ。守るなら返せなきゃいかん。ただ受けるだけじゃダメだ",
 "「ヒザ/ヒジ」はヒザとヒジの平均。接近戦の武器だ。中に入るのが好きな奴はここが高くないとな",
 "映像を見れば相手の数値は細かく分かる。だが勝たせるのは対策練習だ。相手の得意技がこっちにぐっと当たりにくくなる",
 "一度戦った相手なら、どこが強いかワシもだいたい覚えてる。だが人は強くなる。油断するな",
 "潜在能力はLv.3で説明どおりの強さになる。そこから先は一段ごとに少しずつ強くなる。余ったポイントはムエタイ技に回すのも悪くない",
 "パンチとキックは高いほど当たる。だが威力が低いと当たっても効かん。KOを狙うなら威力も鍛えろ"];
/* s: the few words the home page has room for (Man, 27 Dec: "Kru Daeng talks a lot and takes too much space"); a tip without them stays off the home page, because the bar at the bottom already says it */
function coachTips(force){const T=[],R=roster(G);if(!coachOn()&&!force)return T;
  for(const f of R){const b=G.bookings.find(x=>x.a===f.id);
    if(f.injury)T.push({p:9,s:`${f.name}はケガであと ${f.injury}週。まだ試合は受けるな`,t:`${f.name}はケガで、あと${f.injury}週。体は自動で休ませる。まだ試合は受けるな`});
    else if(f.fatigue>=52&&f.plan.preset!=="rest"&&!handLocked(f))T.push({p:9,s:`${f.name}の疲労が${Math.round(f.fatigue)}だ。まず休ませよう`,t:`${f.name}の疲労が${Math.round(f.fatigue)}になった。今週は休ませてやれ`,act:{k:"setrest",id:f.id,label:"練習へ"}});
    if(b&&b.week-G.week<=1&&f.plan.preset!=="prep"&&prOn("prep")&&!f.injury&&!trLocked(f))T.push({p:7,s:`${f.name}は試合が近い。試合準備に切り替えるか？`,t:`${f.name}は第${b.week}週に試合がある。相手は${G.F[b.b].name} 試合の準備に切り替えたらどうだ`,act:{k:"setprep",id:f.id,label:"練習へ"}});
    if(b&&scouted(b.b)){const cp=counterPreset(G.F[b.b]);if(cp&&prOn(cp)&&f.plan.preset!==cp&&b.week-G.week>1&&!trLocked(f))T.push({p:4,s:`「${PRESETS[cp].name}」で相手の対策を：${f.name}`,t:`対戦相手（${f.name}${COUNTER_WHY[cp]} 「${PRESETS[cp].name}」で対策すれば試合当日にボーナス`,act:{k:"setprep",id:f.id,label:"メニューを組む"}});}
    if(b&&!scouted(b.b)&&G.cash>=scoutCost(b.b))T.push({p:5,s:`相手の映像をまだ見ていない：${f.name}`,t:`まだ映像を見ていない：${G.F[b.b].name}（${f.name}の対戦相手） 先に見て対策を知ろう`,act:{k:"tab",v:"fights",label:"映像を見る"}});
    if(b&&!b.planSet)T.push({p:5,s:`まだ試合プランが決まっていない：${f.name}`,t:`まだ試合プランが決まっていない：${f.name}（第${b.week}週)`,act:{k:"tab",v:"train",label:"プランを決める"}});
    if(skReady(f)&&!flOk())T.push({p:6,s:`${f.name}スキルptが${f.sp}pt`,t:`${f.name}スキルptが${f.sp}pt ある。スキルを選びに行こう`,act:{k:"fighter",id:f.id,v:"skill",label:"スキルを選ぶ"}});
    if(f.plan.preset==="rest"&&f.fatigue<20&&!f.injury&&!trLocked(f))T.push({p:7,s:`${f.name}は疲れが取れた。練習に戻そう`,t:`${f.name}疲れは取れた（疲労${Math.round(f.fatigue)}）のに休養のままだ。このまま休ませると練習の一週間がムダになる`,act:{k:"tab",v:"train",label:"メニューを組む"}});
    if(f.plan.intensity==="heavy"&&f.fatigue>50)T.push({p:5,s:`${f.name}はきつい練習が続いている。ケガに注意だ`,t:`${f.name}ハードな練習が続いてる。ケガに気をつけろ`});}
  if(!G.bookings.some(b=>G.F[b.a].camp==="player")&&G.offers.length)T.push({p:5,t:"まだ試合の予定がない。オファーは見ておいた。色で楽な相手か危ない相手か分かるようにしてある",act:{k:"tab",v:"fights",label:"オファーを見る"}});
  if(G.loan>0)T.push({p:G.cash>=G.loan?8:4,s:G.cash>=G.loan?"もうローンを返せるぞ":`ローンの残り ${fmt(G.loan)}`,t:`金ヘルメットの借金がまだ残ってる ${fmt(G.loan)} 利息は4週ごとに${Math.round(loanRate(G)*100)}%ずつ増える。それに奴らが市場のあたりをうろつく回数も増えるぞ${G.cash>=G.loan?" いまなら返せるだけの金があるぞ":""}`,act:{k:"tab",v:"camp",label:"財務へ"}});
  if(loanOk(G))T.push({p:11,s:"もう払えない。借金は利息が高い",t:"支払いが足りなくなる。どうしてもなら急ぎの借金もあるが、ワシは大嫌いだ。利息は高いし、ヘルメットの連中が面倒を起こしに来る",act:{k:"loan",label:"急ぎの借金を見る"}});
  if(weeksLeft()<=6){if(true)T.push({p:10,s:`資金が尽きるまで約${weeksLeft()}週`,t:`⚠ 収入がこのままだと、お金が尽きるまで約${weeksLeft()}週！ 試合を受けるか、特別クラスを教えるか、人件費を減らそう`,act:{k:"tab",v:"fights",label:"試合を見る"}});}
  else if(weeksLeft()<=10)T.push({p:7,s:`資金が尽きるまで約${weeksLeft()}週`,t:`先に言っておく。この収入のままだと、金が尽きるまであと約${weeksLeft()}週だ。試合を増やすか、お金の入った手紙が来てないか見てみろ`,act:{k:"tab",v:"fights",label:"オファーを見る"}});
  else if(weeklyNet(G)<0&&!((G.season||1)===1&&G.week<5)){ /* v1.91.325 (Man): no money advice in a new camp's first four weeks — the week-2 report already says costs beat income for now */const full=studentDemand(G)>studentCap(G);T.push({p:6,s:`支出が収入を上回る ${fmt(-weeklyNet(G))}/週`,t:full&&capWayText(G)?`支出が収入を上回っている ${fmt(-weeklyNet(G))}/週。教えきれないほど習いたい人がいる ${capWayText(G)}収入を増やすには`:`支出が収入を上回っている ${fmt(-weeklyNet(G))}/週。特別クラスを教えるか、試合を増やしてみよう`,act:full?{k:"tab",v:"camp",sub:"staff",label:"アシスタントコーチを雇う"}:{k:"campacts",label:"ジム活動を選ぶ"}});}
  /* v1.91.271 (playtest): a new player whose class is full may not know building is the way to grow — say so once it's affordable */
  {const dem=studentDemand(G),cap=studentCap(G),lv=G.fac.classroom||0,c=FACILITIES.classroom.cost[lv];if(dem>cap&&c!=null&&G.cash>=c+15000&&!facLocked(G,"classroom"))T.push({p:6,s:`入門希望が多い。講習場を広げよう`,t:`習いたい人が${dem}人いるのに、受け入れられるのは${cap}人だけ。講習場を広げると（${fmt(c)}）さらに3人受け入れられる。月謝で数週間もあれば元が取れる`,act:{k:"tab",v:"camp",sub:"fac",label:"建てに行く"}});}
  if(G.debt>0&&G.cash>=G.debt+60000)T.push({p:4,s:"チャイじいちゃんの借金を完済できるぞ",t:`チャイじいちゃんの借金を返せるだけのお金がたまった（残り ${fmt(G.debt)}）· 無利子だから急がなくていいが、返すと名声と特別なシーンがある · ジム管理画面で返済できる`}); /* v1.91.227 (Man): tell players what clearing the debt buys them */
if(G.cash<0)T.push({p:10,s:`赤字が続いて${G.negWeeks}週目だ`,t:G.diff==="easy"?`赤字が続いて${G.negWeeks}週目。このまま赤字なら、クルー・デーンが返済の猶予を頼みに行く。赤字分はジムの借金に加算される`:`赤字が続いて${G.negWeeks}週目。4週連続の赤字で฿10,000を超えるとジムは破産する`});
  if(studentDemand(G)>studentCap(G)+2&&capWays(G).length){const w=capWays(G),cr=w[0]==="講習場を広げる";T.push({p:5,s:"生徒は満員。まだ入りたい人がいる",t:`生徒は満員。まだ習いたい人が${studentDemand(G)-studentCap(G)}人いる。${cr?"講習場を強化すると3人ずつ増やせる":capWayText(G)+"さらに受け入れられる"}`,act:{k:"tab",v:"camp",sub:cr?"fac":"staff",label:cr?"講習場を強化しに行く":"見に行く"}});}
  {const un=(G.losses||[]).filter(l=>!l.watched&&G.F[l.b]&&G.F[l.b].camp!=="quest"&&l.absWeek!=null&&gameWeek(G)-l.absWeek<=6);if(un.length)T.push({p:4,s:`まだ映像を見ていない試合がある：${G.F[un[un.length-1].a].name}負け`,t:`まだ映像を見ていない試合がある：${G.F[un[un.length-1].a].name}の負け試合。チームで見るとEXPが入り、その相手の手の内も分かる`,act:{k:"lossrev",label:"試合を振り返る"}});}
  if(dustSeason(G)&&ytKey(G)!=="pm25"&&!(G.fac.airgym||G.fac.purifier))T.push({p:6,s:"煙霧の季節で練習の効果が10%減",t:`毎年の煙害シーズン（38–46週）は練習効果が10%ダウン。空気清浄機 ${fmt(FACILITIES.purifier.cost[0])} で毎年防げるが、煙害シーズンは電気代とフィルター代がかかる`});
  if(heatOn(G)&&!coolRoom(G))T.push({p:8,s:"猛暑で練習の効果が20%減",t:`エルニーニョの猛暑。練習効果20%ダウン、毎週疲労も増える。練習場のエアコン ${fmt(FACILITIES.aircon.cost[0])} があれば防げる`});
  else if(heatSeason(G)&&!coolRoom(G))T.push({p:5,s:"暑季で練習の効果が5%減",t:`毎年の暑季（44–50週）は練習効果5%ダウン。練習場のエアコン ${fmt(FACILITIES.aircon.cost[0])} で防げるが、暑季の電気代は高い`});
  if(G.trouble&&gameWeek(G)<G.trouble.untilAbs)T.push({p:8,s:`${G.trouble.name} あと ${G.trouble.untilAbs-gameWeek(G)}週`,t:`${G.trouble.name} 練習効果が少し下がる。あと ${G.trouble.untilAbs-gameWeek(G)}週`});
  if(G.disaster&&gameWeek(G)<G.disaster.untilAbs)T.push({p:9,s:`${G.disaster.name} あと ${G.disaster.untilAbs-gameWeek(G)}週`,t:`${G.disaster.name}まだ治らない。生徒は来られる${G.disaster.inc?"半分しか来ない":"まったく来ない"} あと ${G.disaster.untilAbs-gameWeek(G)}週。試合でお金をつなごう`,act:{k:"tab",v:"fights",label:"オファーを見る"}});
  if(dmOfferOn(G))T.push({p:8,s:"デスマッチ：優勝で฿40,000",t:"プロモーターから8人階級無差別のデスマッチの誘い。今週一気に勝ち抜き、優勝は฿40,000！",act:{k:"dmletter",v:"",label:"手紙を開く"}});
  if(!G.campUsed)T.push({p:3,t:"今週のジム活動をまだ選んでいない",act:{k:"campacts",label:"活動を選ぶ"}});
  if(!G.freeUsed)T.push({p:2,t:"選手と過ごす時間も忘れずに。親密度は士気に効く",act:{k:"tab",v:"people",label:"キャラに会いに行く"}});
  /* v1.91.225 (Man): a player sitting on cash gets nudged to grow the camp — sign who is waiting, then upgrade */
  {const buf=Math.max(0,-weeklyNet(G))*8+10000;
   for(const id of ["mali","rin"])if(G.flags[id+"Recruit"]&&G.F[id]&&G.F[id].camp==="free"){const f=G.F[id],ok=G.cash>=(f.fee||0)+buf;
     T.push({p:ok?8:6,s:ok?`契約金がたまった：${f.name}`:`${f.name}が契約待ち。必要 ${fmt(f.fee||0)}`,t:ok?`契約金がたまった：${f.name}（契約金 ${fmt(f.fee||0)} · 給料 ${fmt(f.wage||0)}/週）選手が一人増えれば、試合も稼ぎもストーリーも増える`:`${f.name}契約の準備OK。契約金をためておこう ${fmt(f.fee||0)}`,act:{k:"tab",v:"camp",sub:"staff",label:"契約しに行く"}});}
   const ups=Object.keys(FACILITIES).filter(k=>k!=="shop"&&(G.fac[k]||0)<facMax(G,k)&&!facLocked(G,k)&&FACILITIES[k].cost[G.fac[k]||0]<=G.cash-buf).sort((a,b)=>FACILITIES[a].cost[G.fac[a]||0]-FACILITIES[b].cost[G.fac[b]||0]);
   if(ups.length&&G.cash>=30000&&facTotal(G)<6&&!T.some(x=>x.act&&x.act.sub==="fac")){const k=ups[0];T.push({p:5,s:`強化する資金がある：${FACILITIES[k].name}`,t:`お金が${fmt(G.cash)}余っている。ジムを強化してみては？ 例えば ${FACILITIES[k].name} (${fmt(FACILITIES[k].cost[G.fac[k]||0])}）強化するほどジムのランクが上がる`,act:{k:"tab",v:"camp",sub:"fac",label:"強化しに行く"}});}}
  if(R.some(f=>!f.injury&&!trLocked(f)))T.push({p:4,t:"今週の練習メニューをまだ確定していない選手がいる",act:{k:"tab",v:"train",label:"練習へ"}});
  // v1.21: once everything is handled, say so instead of repeating old advice
  if(!T.length&&!weekTodo().length)T.push({p:1,t:pickDone(),act:{k:"endweek",label:"週を終える"}});
  if(!T.length){const f=R[0];const w=RADAR_AX.map(([n,fn])=>[n,fn(f.a)]).sort((a,b)=>a[1]-b[1])[0];T.push({p:1,t:`${f.name}の弱点はいま${w[0]} ここを鍛えてみよう`});}
  /* v1.91.80 (Man): Coach Daeng explains a number now and then (low priority, one a week) */
  {const L=COACH_TEACH;T.push({p:.5,t:L[(G.week+(G.season||1)*7)%L.length]});}
  return T.sort((a,b)=>b.p-a.p);}
/* v1.91.517 (Man: strength, style, coach advice and the offer page must always agree): every screen reads this one answer. It plays the bout with the night's own tag and ring condition,
   and the win rate shown is measured again on fresh bouts with the best plan, so the best of several plans is not flattered by luck */
function adviseCached(a,b,rounds){const x=[...(G.bookings||[]),...(G.offers||[])].find(o=>o.a===a&&o.b===b)||null,k=`${G.season||1}_${G.week}_${a}_${b}_${rounds}_${x?(x.otag||"")+(x.cond||"")+(x.first?1:""):""}`;
  if(!UI.advCache[k]){const A=advise(G,a,b,rounds,30,x);A.bestRate=A.rates[A.best]=(adviseRate(G,a,b,rounds,A.best,60,x)*2+A.bestRate)/3;UI.advCache[k]=A;}return UI.advCache[k];}
const styName=f=>FSTYLE[fightStyle(f)]||"";
/* v1.91.80 (Man): what Coach Daeng can tell you about an opponent grows with what you know —
   0 hearsay (style, record, overall level vs ours, favourite weapon; a wide win-chance guess),
   1 our last bout with her (what she used then, where she was weak, which counter-drill we used; a narrower guess),
   2 the tape (weapons, weak spot, best plan, the counter-drill, where we are better and what to watch; his sharpest estimate) */
function coachIntel(me,op,A){const tier=scouted(op.id)||op.camp==="quest"?2:oppKnown(G,op.id)?1:0,p=A.bestRate,r5=x=>Math.round(clamp(x,.05,.95)*20)*5;
  const span=[.15,.1,0][tier],pct=tier===2?`勝てる確率は約 ${r5(p)}%。プランを正しく立てれば`:(tier?`前回の結果から、ワシの見立てでは勝率は約 ${r5(p-span)}–${r5(p+span)}%`:`ざっくりだが、勝率は約 ${r5(p-span)}–${r5(p+span)}%`);
  const news=[],adv=[];
  if(tier===0){
    news.push(`業界のうわさ：${styName(op)}${op.rec?` · 戦績 ${rec(op)}`:""}`);
    const sg=strGap(me,op);news.push(sg>=2?`総合力で上回る：${me.name}（はっきり）`:sg>=STR_T?`ちょっと上に見える：${me.name}（少し）`:sg>-STR_T?`総合力は互角：${me.name}`:sg>-2?`ちょっと下に見える：${me.name}（少し）`:`格下：${me.name}（はっきり）`);
    news.push(`得意技は${attrName(topWeapon(op.a))}`);adv.push("まだ弱点が分からない。映像を見たら作戦と対策を教えてやる");}
  else if(tier===1){const bk=oppKnown(G,op.id),L=bk.last,dv=ovr(op.a)-L.ovr;
    news.push(`対戦 ${bk.n}回 · 最後は${L.season} 第${L.wk}週 ${L.res==="W"?"勝ち":L.res==="L"?"負け":"引き分け"}${L.type?` ${esc(L.type)}`:""}`);
    let w="";if(L.v){const i=L.v.indexOf(Math.min(...L.v));w=` · ${CMP_ROWS[i][0]}が一番の弱点だった`;}
    news.push(`当時の得意技は${attrName(L.top)}${w}`);
    if(PRESETS[L.cp])adv.push(`前回は「${PRESETS[L.cp].name}」で対策した`);
    adv.push(dv>=.8?"前回よりずっと仕上がっている。新しい映像を見た方がいい":dv>=.3?"前回より少し強くなっている":"実力は前回と同じくらい");}
  else{const I=oppIntel(op),cp=counterPreset(op),T=tapeSnap(op),oa=T?T.a:op.a;
    news.push(`得意技：${I.top}`);news.push(`弱点：${I.weak}`);
    if(A.best&&PLANS[A.best])adv.push(`一番有利な作戦：${PLANS[A.best].name}`);
    if(cp&&PRESETS[cp])adv.push(`練習「${PRESETS[cp].name}」で対策した${COUNTER_WHY[cp]?` (${COUNTER_WHY[cp]})`:""}`);
    const df=CMP_ROWS.map(([n,g])=>[n,g(me.a)-g(oa)]).sort((x,y)=>y[1]-x[1]);
    if(df[0][1]>.4)adv.push(`${me.name}が上回る：${df[0][0]}`);if(df[df.length-1][1]<-.4)adv.push(`注意：${df[df.length-1][0]} 相手のほうが上`);
    if(rinIn()){const R=rinRead(op);if(!R.few){const nm=RH_ROWS[R.top.i-1];adv.push(R.pace>R.avg*1.4+.005&&R.top.dv>.3?`リンいわく、この子は${nm}伸びが速くて勢いがある。打ち合いは避けて${nm}（相手と）`:R.top.dv<=.3?"リンいわく、最近は成長が止まっている。落ち着いて作戦どおりにやれば勝てる":`リンいわく${nm}がどんどん伸びている。覚悟しておいて`);}}}
  return {tier,pct,news,adv,src:["業界のうわさ","前回の試合から","映像から"][tier]};}
// v1.14: offer advice reads fatigue, schedule, tape and money, not just the sim win-rate
function offerTipHTML(o){const me=G.F[o.a],op=G.F[o.b];const A=adviseCached(o.a,o.b,o.rounds||3);const v=verdictOf(A.bestRate,me,op);const L=[];
  const CI=coachIntel(me,op,A);L.push(CI.pct,...CI.news,...CI.adv);
  const pf=Math.round(projFatigue(me));if(me.injury)L.push(`${me.name}まだケガが ${me.injury}週残っている。再発の危険あり`);else if(pf>55)L.push(`いまの疲労は約 ${pf} 受けるなら試合前に練習を軽くしよう`);
  const near=G.bookings.find(b=>b.a===me.id&&Math.abs(b.week-o.week)<=2);if(near)L.push(`すでに第${near.week}週に試合がある。間隔が短いと体が回復しない`);
  if(op.camp==="rival")L.push(op.lab?"ベクタージムの選手に勝つと名声が大きく上がる":op.indie?"業界が注目するフリー選手バイヨックに勝つと名声が大きく上がる":"黄金虎ジムの選手に勝つと名声が大きく上がる");
  if(G.cash<8000)L.push(`お金がきびしい。ファイトマネー ${fmt(o.lose)} は負けても確実に入る`);
  // v1.82.6: the verdict now weighs why; a much weaker opponent is never "wait for the next one" without saying why
  const r=A.bestRate,gap=near?Math.abs(near.week-o.week):9,sc=scouted(op.id)||op.camp==="quest";
  const go=me.injury&&me.injury>=o.week-G.week?`まだケガが治っていない。受けるな。治るまで待て`
    :me.injury?(r>=.6?`試合までにケガは治る。しっかり休ませれば受けていい`:`試合当日にぎりぎり治るが、体はまだ万全じゃない。見送ったほうがいい`)
    :near&&gap<=1?(r>=.6?`勝つ見込みは高いが、第${near.week}週の試合と連続になる。体が回復しない。見送れ`:`第${near.week}週の試合とかぶるうえ、楽な相手でもない。見送れ`)
    :near?(r>=.6?`勝つ見込みは高く、受けていいが、第${near.week}週の試合まで${gap}週しか空かない。その間は軽めに練習`:`第${near.week}週の試合まで${gap}週しか空かない。必要なければその後の試合を待とう`)
    :pf>70?(r>=.6?`勝つ見込みは高いが、今はかなり疲れている。試合前に休ませるなら受けていい`:`いまはかなり疲れている。このレベルの相手は受けるな`)
    :r>=.6?v.k>0?"受けていい。能力は相手が上だが、勝つ見込みは高い":"受けていい。勝つ見込みは高い"
    :r>=.4?(sc?"受けていい。対策練習をしてからな":"受けていい。ただし先に映像を見て、対策練習をしろ")
    :G.cash<8000?"負けるかもしれんが、ファイトマネーは助かる。受けるなら勝ちは期待するな":"まだ早い。高いファイトマネーに賭けたいなら別だが";
  return `<h2>${coachNm()}の見立て</h2><div class="meta">${esc(me.name)} vs ${esc(op.name)} · <b class="${v.c}t vchip">${v.t}</b> · <span class="pill sm isrc lv${CI.tier}">${CI.src}</span></div>
   <ul class="fp-list">${L.map(t=>`<li>${t}</li>`).join("")}</ul><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${go}</b></span></div>
   <div class="mfoot"><button class="btn primary" data-act="closeModal">わかった</button></div>`;}
/* v1.91.522 (Man: "the tag must match the strength shown"): the words come from the same five bars the player sees (untaped = the middle of the range),
   the colour from the chance to win. When the two point different ways the tag says so. Label only, no bout changes. */
function strGap(me,op){const R=oppRead(op),oX=(op.rg||op.nl||op.camp==="region")?(op.vet||0):0;let d=0;CMP_ROWS.forEach(([,g],i)=>{const y=R.v[i];d+=(Array.isArray(y)?(y[0]+y[1])/2:y)+oX-g(me.a);});return d/CMP_ROWS.length;}
const STR_T=.5;
function verdictOf(rate,me,op){const c=rate>=.6?"green":rate>=.4?"gold":"red",d=strGap(me,op),k=d>=STR_T?1:d<=-STR_T?-1:0;
  return {c,k,t:k>0?(c==="green"?"格上・でも勝てる":c==="gold"?"格上・勝機あり":"格上"):k<0?(c==="green"?"格下":c==="gold"?"格下・油断禁物":"格下・でも苦戦"):c==="green"?"互角・やや有利":c==="gold"?"互角":"互角・やや不利"};}

function rinNoteHTML(){const n=G.rinNote;if(!n||!G.F.rin||G.F.rin.camp!=="player")return "";
  return `<button class="px rinnote" data-act="rinread"><img src="${faceSrc("rin")}" alt=""><span><b>リンからレポート</b><small>3週間のまとめ · タップで読む</small></span><i class="tdot2"></i></button>`;}
// v1.51: pets on the home card — tap once a week to play
function petsRowHTML(){const P=G.pets||[];if(!P.length)return "";return `<div class="petrow">${P.map((p,i)=>{const done=p.wk===gameWeek(G);
  return `<span class="petg"><button class="petchip ${done?"done":""}" data-act="petplay" data-v="${i}" ${done?"disabled":""} title="${esc(PETS[p.k].eff)}"><img class="peti" src="${petIcon(p.k)}" alt=""><span><b>${esc(p.name)}</b><small>${done?"プレイ済み ✓":"遊ぶ"}</small></span></button><button class="btn sm petren" data-act="petren" data-v="${i}" aria-label="名前をつける：${esc(p.name)}">名前をつける</button></span>`;}).join("")}</div>`;}
/* v1.91.529 (Man): the season goal left Home — one thin line under Camp ▸ Honours */
function sgoalHTML(){if((G.season||1)<2||G.casual)return "";const g=sgOf(G);
  if(!g)return sgCanPick(G)?`<button class="sgline" data-act="mail"><b>🎯 今年の目標</b><span>未選択 · クルー・デーンから手紙が届いています ▸</span></button>`:"";
  const S=SGOAL[g.k],P=sgProgress(G),pct=g.done?100:Math.min(100,Math.max(Math.round(P.now/P.goal*100),g.k==="brand"?Math.round(P.mr/1500):0));
  const now=g.done?"達成":g.k==="star"?`${P.who?esc(P.who.name)+" ":""}+${P.now}/5 レベル`:g.k==="belt"?`ベルト ${P.now}/2 本`:`名声 +${P.now}/15 · 売上 ${fmt(P.mr)}/${fmt(150000)}`;
  return `<div class="sgline${g.done?" ok":""}" style="--p:${pct}%"><b>🎯 ${S.n}</b><span>${now}</span></div>`;}
/* v1.91.357 (Man: weeks 1–3 felt crowded) — a new camp sees only what it needs; the rest opens in week 4 with a card saying what's new.
   Only camps started from this version (G.ob); older saves keep everything as it was. */
const OB_OPEN={tips:4,news:4,yt:4,xpop:12};
/* v1.91.516: camps on the one-thing-a-week timetable get news, the year event and the Christmas poster at week 7, and Kru Daeng's advice from the start */
const OB_OPEN2={tips:1,news:7,yt:7,xpop:12}; /* v1.91.571: the festival poster waits for week 12, like the festival letters */
function obOpen(k){try{return !(G&&G.ob&&(G.season||1)===1&&(G.week||1)<((typeof lean2==="function"&&lean2()?OB_OPEN2:OB_OPEN)[k]||1));}catch(e){return true;}}
/* v1.91.522: one week only — it used to stay four weeks until closed */
function obCardHTML(){if(!G.ob||(G.season||1)!==1||G.week!==(typeof lean2==="function"&&lean2()?7:4)||(G.flags&&G.flags.obSeen))return "";
  return `<section class="px guide obnew"><img class="gface" src="${faceSrc("coach")}" alt="クルー・デーン"><div class="gtxt"><b>🔓 ジムが落ち着いてきた。新しい要素が解放</b>
    <ul>${typeof lean2==="function"&&lean2()?"":"<li><b>クルー・デーンのアドバイス</b>が毎週ホームに出ます</li>"}<li><b>ムエタイニュース</b>が画面上に流れ、ジムの周りの動きを伝えます</li>${typeof xmasOn==="function"&&xmasOn()&&evOpen(G)?`<li><b>クリスマスイベント</b>が始まった</li>`:""}<li>マネージャーの名前と服装は <b>設定 → キャラを編集</b> で変えられる</li></ul></div>
    <button class="xbtn" data-act="obseen" aria-label="閉じる">✕</button></section>`;}
function homeHTML(){const R=roster(G);
  let guide="";const nb=coachOn()&&G.guideHidden!==G.week&&typeof nbStep==="function"?nbStep():null;
  /* v1.91.561 (Man, 27 Dec): one slim row — his face, a few words, where it leads. The whole row is the button; without a page to go to, a tap opens the long version */
  const gRow=(who,alt,x,act,full)=>`<section class="px guide gs"><button class="gsb" ${act?`data-act="tipact" data-k="${act.k}" data-id="${act.id||""}" data-v="${act.v||""}" data-sub="${act.sub||""}"`:`data-act="tipmore" aria-expanded="${!!UI.tipOpen}"`}><img class="gface" src="${who}" alt="${alt}"><span>${esc(!act&&UI.tipOpen&&full?full:x)}</span>${act?`<b>${act.label} ▸</b>`:""}</button><button class="xbtn" data-act="hideguide" aria-label="今週のアドバイスを閉じる">✕</button></section>`;
  if(coachOn()&&G.guideHidden!==G.week&&G.week<=2&&!(G.season>1)&&!(G.gt&&!G.gtOff)&&!nb)guide=gRow(faceSrc("coach"),"クルー・デーン","練習、活動、試合を決めたら「週を終える」だ");
  else if(coachOn()&&G.guideHidden!==G.week&&obOpen("tips")){const T=coachTips().filter(x=>x.s),urgent=T.find(x=>x.p>=9),t=nb&&!urgent?nb:T[0]&&(T[0].p>=8||G.week%4===0)?T[0]:null; /* v1.91.582 (Man, 29 Dec: "less teaching from Kru Daeng, not every week"): only what matters now (hurt, money, danger), ordinary advice once a month */ /* v1.91.516: a new camp sees its next step, unless something urgent (injury, money) comes first */
    if(t)guide=gRow(faceSrc("coach"),"クルー・デーン",t.s||t.t,t.act,t.t);}
  // v1.39: while Kru Daeng is on leave, Kati "runs" the camp and it shows
  if(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs&&G.guideHidden!==G.week&&rinIn()){const T=coachTips(true).filter(t=>t.p>=4&&t.s),t=T.length?T[G.week%Math.min(2,T.length)]:null;guide=t?gRow(faceSrc("rin","happy"),"リン",t.s,null,"私が集めたデータによると："+t.t):"";}
  else if(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs&&G.guideHidden!==G.week){const KS=["クルー・デーンがいないので、みんなに3周ずつ追加で走ってもらいました。…わたしも走りましたよ","クルー・デーンみたいに笛を吹いてみたら、アヒルみたいな音が出ました","クルー・デーンから電話で、みんなご飯食べたかって。今日もう4回目です","マリが練習場の音楽をこっそりルークトゥンに変えてました。止めませんでした…だってノれるから","クルー・デーンの練習表が壁に貼ってあるんですけど、字が全然読めません"];guide=gRow(faceSrc("kati","happy"),"カティ",KS[G.week%KS.length]);}
  const lv=campLevel(G);
  return `${obCardHTML()}<div class="homegrid">${(()=>{const r=[["mali",G.flags.maliRecruit],["rin",G.flags.rinRecruit]].filter(([id,ok])=>ok&&G.F[id].camp==="free").concat(G.region&&G.region.offers?G.region.offers.filter(id=>G.F[id]).map(id=>[id,1]):[]); /* v1.91.30: regional champions asking to join */
     return r.length?`<button class="px newfighter" data-act="tab" data-v="camp" data-sub="staff"><span class="newb">NEW!</span>${r.map(([id])=>`<img src="${faceSrc(id,"happy")}" alt="">`).join("")}<span><b>${r.map(([id])=>esc(G.F[id].name)).join("と")} が入門希望</b><small>タップで契約を見る</small></span><span class="chev">▸</span></button>`:"";})()}${typeof REGION!=="undefined"&&REGION.visitBanner&&G.region?REGION.visitBanner(G):""}<section class="px camp-wrap"><div class="cvbox"><canvas class="campcv" width="640" height="360" data-camp="1" data-act="campmenu" role="button" aria-label="シリチャイ・ムエタイジムの全景 · タップでジムメニュー"></canvas><button class="campcam" data-act="showcase" aria-label="ジム自慢カード">📸</button>${typeof cbBtn==="function"?cbBtn(G):""}${UI.campMenu?`<div class="cmenu" role="menu"><button class="btn sm gold" data-act="showcase">📸 ジム自慢カード</button><button class="btn sm" data-act="merchopen">📦 在庫</button><button class="btn sm" data-act="tab" data-v="camp" data-sub="hall">🏆 トロフィールーム</button><button class="btn sm" data-act="tab" data-v="camp" data-sub="decor">🎨 ジムの飾りつけ</button></div>`:""}${typeof REGION!=="undefined"&&G.region&&REGION.travelOk&&REGION.travelOk(G)?`<button class="tripvan${decorChoice(G,"vehicle")==="none"?" np":""}" data-act="rgtravel" aria-label="四地方王者戦へ出発"></button>`:""}
    </div>
    <div class="hlvrow">${homeLvHTML(lv)}${homeRepHTML()}${ytChipHTML()}</div>${homeWeekHTML()}${rinNoteHTML()}${petsRowHTML()}</section>
   <div class="side">${ofHTML()}${flBanHTML()}${guide}${fightTimelineHTML()}<div class="fgrid">${R.map(fighterChip).join("")}</div></div></div>`;}
/* v1.91.470 (Man, 15 Dec: "make it clean — which button do I press, the journey must be better"): the home page leads with one card — this week's goal in plain words, then the three weekly jobs in order, the next one lit; the camp level sits under it as a growth bar (old → modern camp) */
/* v1.91.517 (Man): the goal box is gone from Home (the Fights tab leads with it); the camp activity takes the whole row */
function homeWeekHTML(){const campOk=!!G.campUsed;
  return `<section class="hweek slim"><button class="hstep hs-camp${campOk?" ok":" next"}" data-act="campacts"><small>ジム活動</small><b>${campOk&&CAMP_ACTIONS[G.campUsed]?"✓ 選択済み":"選ぶ ▸"}</b></button></section>`;}
/* v1.91.517 (Man): a thin caption joined to the camp picture — just which level the camp is; the rest is one tap away */
function homeLvHTML(lv){return `<button class="hlv" data-act="camplv" aria-label="ジムランク Lv.${lv} ${CAMP_LV_NAME[lv]}"><span class="hlv-t"><small>ジム Lv.${lv}</small><b>${CAMP_LV_NAME[lv]}</b><i class="hlm">Lv.${lv}</i></span><span class="chev">▸</span></button>`;}
/* v1.91.550 (Man, 25 Dec): reputation on the same line as the camp level, with how much is missing for the next step; tap for what each step gives */
function homeRepHTML(){const r=G.rep||0,N=repNext(G),nx=N&&N.T,left=nx?(Math.ceil((nx.min-r)*10-1e-6)/10).toFixed(1):"",show=nx&&!N.hold?Math.min(r,nx.min-.1):r; /* 39.96 reads 39.9, never "40.0, 0.1 to go" */
  return `<button class="hrep" data-act="repgraph"><span class="hlv-t"><small>名声 <i class="num">${show.toFixed(1)}</i></small><b>${!nx?"最高段階に到達":N.hold?`あと必要：${nx.lk.t}`:`あと${left}で次の段階`}</b></span></button>`;}
/* v1.91.284 (Man): desktop — the next six weeks at a glance, like a manager's fixture list; a bout opens the fights page */
function fightTimelineHTML(){const W=[0,1,2,3,4,5].map(i=>G.week+i);const B=(G.bookings||[]).filter(b=>G.F[b.a]&&G.F[b.b]);const nx=W.find(w=>B.some(b=>b.week===w));
  return `<section class="px ftl" aria-label="6週間の試合予定"><div class="ftl-h"><b>試合予定</b><span class="meta">今後6週間</span></div><div class="ftl-row">${W.map((w,i)=>{const bs=B.filter(b=>b.week===w);
    return `<div class="ftl-c${i===0?" now":""}${bs.length?" has":""}${w===nx?" next":""}"><small>${i===0?"今週":""+w}</small>${bs.map(b=>`<button class="ftl-b" data-act="tab" data-v="fights" data-tip="${esc(G.F[b.a].name)} vs ${esc(G.F[b.b].name)} · ${esc(b.title||b.tierName||TIER[b.tier].name)}">${faceImg(G.F[b.a])}<span>vs ${esc(G.F[b.b].name)}</span></button>`).join("")||'<i class="ftl-x">·</i>'}</div>`;}).join("")}</div></section>`;}
function fighterMini(f){const c=condition(f);const nb=nextBooking(f);
  return `<button class="px fmini" data-act="fighter" data-id="${f.id}" aria-label="状態とデータを見る：${esc(f.name)}">${faceImg(f)}<b>${esc(f.name)} <span class="lv">Lv.${lvOf(f)}</span></b>
    <div class="minis" data-tip="コンディション ${c} · 疲労 ${Math.round(f.fatigue)}"><span>準備</span>${mini(c,condColor(c))}<span>疲労</span>${mini(f.fatigue,f.fatigue>=52?"var(--red)":"var(--warn)")}</div>
    <span class="meta">${f.injury?"<span class=\"redt\">ケガ</span>":nb?`試合 第${nb.week}週`:"空き"}${skReady(f)?" · <span class=\"goldt\">スキル！</span>":""}</span><span class="fmore">▸</span></button>`;}
/* v1.91.517 (Man: "too much empty space, put the status in order"): who and her next bout on the left, how tired she is in its own column on the right so the rows line up */
function fighterChip(f){const nb=G.bookings.find(b=>b.a===f.id),v=Math.round(f.fatigue),k=f.injury?4:v>70?3:v>55?2:v>30?1:0; /* v1.91.561 (Man): the label on one line, a gauge that fits, "fresh" and "hurt" easy to see */
  /* v1.91.522 (Man: "bigger picture, more detail"): a bust from her own full-size art (never enlarged), then one line each for the next bout, this week's training and how tired she is */
  const src=f.canon&&typeof STANDFIT!=="undefined"?stand(f.id,"fight","happy"):"",fit=src&&STANDFIT[src.split("/").pop().replace(/\.webp.*$/,"")],aw=isAway(G,f.id);
  return `<button class="px fchip" data-act="fighter" data-id="${f.id}" aria-label="状態とデータを見る：${esc(f.name)}" style="--fc:${f.color||"var(--line)"}"><span class="fcf${fit?" bust":""}">${fit?`<img src="${src}" alt="" loading="lazy" style="--cx:${-fit[2]*100}%">`:faceImg(f)}</span><span class="fci"><span class="nm">${esc(f.name)} <span class="lv">Lv.${f.lvl}</span>${recChip(f)}${styleBadge(f)}</span>
    <span class="fcl"><small>試合</small><span>${nb?`${nb.week===G.week?"今週":`あと${nb.week-G.week}週`} vs ${esc(G.F[nb.b].name)}`:"試合なし"}</span></span>
    <span class="fcl"><small>練習</small><span>${aw?"不在":f.injury?"療養中":PRESETS[f.plan.preset].name+(f.plan.preset==="rest"?"":" · "+INTENSITY[f.plan.intensity].name)}</span>${skReady(f)?`<em>★ ${f.sp}</em>`:""}</span>
    <span class="fcl fcx k${k}" aria-label="疲労 ${v} / 100"><small>疲労</small>${f.injury?"":`<i class="fcg" style="--v:${clamp(v,0,100)}%"></i>`}<b class="fcst">${PIC(["s_smile","sweat","sweat","dizzy","s_band"][k])}${f.injury?`ケガ · あと${f.injury}週`:fatWord(f.fatigue)}</b></span></span></button>`;}
/* v1.91.284 (Man): hover help on desktop — what each stat does */
const ATTR_TIP={punch:"パンチの技術",kick:"キックの技術",knee:"ヒザの技術",elbow:"ヒジの技術",clinch:"接近戦での首相撲",guard:"相手の攻撃の防御",foot:"フットワークと間合い",counter:"カウンターのタイミング",power:"攻撃の重さ",speed:"攻撃のスピード",stamina:"タフさ · 試合中のスタミナ量",dur:"打たれ強さ",iq:"試合の読みと技の選択",comp:"プレッシャー下の冷静さ"};
function projFatigue(f){return fatigueAfter(G,f,f.plan.preset,f.plan.intensity);}
function attrsHTML(f,showGain){const cap=stCap(f);return `<div class="attrs">${cap>20?`<p class="meta goldt lbcap">能力値の上限 ${cap} · 20を超えた分は金色</p>`:""}${ATTR_GROUPS.map(([g,ks])=>`<h4>${g}</h4>`+ks.map(k=>{const v=f.a[k],gn=f.gains&&f.gains[k];
  return `<div class="attr${cap>20?" lb":""}" data-tip="${ATTR_TIP[k]||""}"><span>${ATTR_LABEL[k]}</span><i style="--v:${v/cap*100}%;--m:${20/cap*100}%;--c:${v>20?20/v*100:100}%"></i><b class="num">${v.toFixed(1)}${showGain&&gn>=.05?`<span class="up">+${gn.toFixed(1)}</span>`:""}</b></div>${k==="stamina"?`<p class="meta statank">⚡ 試合中のスタミナ ${STA_TANK(f)} · タフさが15を超えると1ptごとに+2</p>`:""}`;}).join("")).join("")}</div>`;}
/* v1.91.389: story training pop-up in the Quick Mode hub layout — pixel menu tiles either side of her, one description under her, one intensity bar */
function fpTrainHub(f,free){const cur=f.plan.preset,lk=!free&&trLocked(f),dsc=k=>esc((PRESETS[k].desc||"").split(":").pop().trim());
  const L=[["balanced","バランス","⚖"],...QH_L],sp=k=>typeof sparPresetHit==="function"&&sparPresetHit(G,f,k),btn=([k,t,ic])=>`<button class="qh-m ${cur===k?"on":""}${sp(k)?" sup":""}" data-act="preset" data-f="${f.id}" data-v="${k}" title="${dsc(k)}${sp(k)?` · スパー相手：${esc(G.F[sparMate(G,f.id)].name)} +${Math.round(sparPresetGain(G,f,k)*100)}%`:""}" aria-pressed="${cur===k}" ${lk||f.injury&&k!=="rest"?"disabled":""}>${sp(k)?sparTag(G,f,k):""}<span class="qh-ic" aria-hidden="true">${ic}</span><b>${t}</b></button>`;
  return `<div class="fp-qh" style="--qc:${(typeof QP_COL!=="undefined"&&QP_COL[f.id])||"#d9373b"}"><div class="qh-main">
    <div class="qh-col">${L.map(btn).join("")}</div>
    <div class="qh-stage"><div class="qh-scene" style="background-image:url(${ASSET}${gymBg()})"><canvas width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas></div>
     <div class="qh-tag"><b>${esc(f.name)}</b><span>Lv.${f.lvl} · ${esc(f.camp==="player"?"シリチャイジム":"")}</span></div>
     <div class="qh-pre ${lk?"ok":""}"><b>${isAway(G,f.id)?"不在":f.injury?`療養中 · あと ${f.injury}週`:PRESETS[cur].name+(cur==="rest"?"":" · "+INTENSITY[f.plan.intensity].name)}${lk?" ✓":""}</b>${f.injury?"":`<small>${dsc(cur)}</small>`}</div></div>
    <div class="qh-col">${QH_R.map(btn).join("")}</div></div>
   ${typeof sparLineHTML==="function"&&!f.injury?sparLineHTML(G,f):""}
   <div class="qh-row">${cur==="rest"||f.injury?`<div class="qh-int off" role="group" aria-label="強度"><span class="qh-il">強度</span><span class="qh-inote">${f.injury?"ケガのため練習なし":"休養は強弱なし"}</span></div>`:`<div class="qh-int" role="group" aria-label="強度"><span class="qh-il">強度</span>${Object.entries(INTENSITY).map(([k,i])=>`<button class="int-${k}" data-act="intensity" data-f="${f.id}" data-v="${k}" aria-pressed="${f.plan.intensity===k}" ${lk?"disabled":""}>${i.name}</button>`).join("")}</div>`}${fatGauge(f.fatigue,projFatigue(f))}</div>
   ${free?"":(()=>{try{const A=trainAdvice(f);return A&&A.why?`<div class="qh-coach"><img src="${faceSrc("coach")}" alt=""><p><b>${coachNm()}</b> ${esc(A.why)}</p></div>`:"";}catch(e){return "";}})()}</div>`;}
function presetPicker(f){return `<div class="tgrid">${Object.entries(PRESETS).filter(([k])=>prOn(k)).map(([k,p])=>`<button data-act="preset" data-f="${f.id}" data-v="${k}" ${trLocked(f)?"disabled":""} aria-pressed="${f.plan.preset===k}" title="${p.desc}">${p.name}</button>`).join("")}</div>
  <div class="tgrid three" role="group" aria-label="強度">${Object.entries(INTENSITY).map(([k,i])=>`<button class="int-${k}" data-act="intensity" data-f="${f.id}" data-v="${k}" aria-pressed="${f.plan.intensity===k}">${i.name}</button>`).join("")}</div>`;}
const AX_PRESET={"パンチ":"punch","キック":"kick","ヒザ・ヒジ":"knee","防御":"defense","フィジカル":"cond","メンタル":"defense"};
// v1.14: advice follows the engine's real bonuses (prep in fight week, counter preset before it) and picks a safe intensity
function projF(f,p,i){return fatigueAfter(G,f,p,i);}
function safeInt(f,p,cap){for(const i of ["heavy","normal","light"])if(!(i==="heavy"&&heavyRun(f)>=2))if(INTENSITY[i]&&projF(f,p,i)<=cap)return i;return "light";}
function trainAdvice(f){const b=nextBooking(f);const wk=b?b.week-G.week:99;const op=b?G.F[b.b]:null;const W={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"};
  if(f.injury)return {p:"rest",i:"light",why:`まだケガが ${f.injury}週残っている。休ませろ`};
  if(f.fatigue>=52||projF(f,"cond","light")>68)return {p:"rest",i:"light",why:`疲労が ${Math.round(f.fatigue)}。無理するとケガをする。今週は休ませろ`};
  if(b&&wk===0)return {p:"prep",i:"light",why:`今週試合だ。軽めの試合準備でコンディションにボーナス${f.counterPrep?" 対策ボーナスはそのまま":""}${projF(f,"prep","light")<=PEAK.fat?" ピークの状態でリングに上がれ":""}`};
  // v1.19.2: the week before a fight, stepping into the ring fresh matters more than one more hard session
  if(b&&wk===1&&projF(f,"prep","light")>30)return {p:"rest",i:"light",why:`来週は試合だが、疲労 ${Math.round(f.fatigue)} がまだ高い。疲れたままだとすぐバテる。休ませて新鮮な状態に`};
  if(b&&wk<=2){const cp=counterPreset(op),cap=wk===1?30:50;
    if(scouted(op.id))return {p:cp,i:safeInt(f,cp,cap),why:`${op.name}${COUNTER_WHY[cp]} 練習「${PRESETS[cp].name}」で対策ボーナス。試合の週は試合準備に`};
    const bk=oppKnown(G,op.id);if(bk&&bk.last.cp)return {p:bk.last.cp,i:safeInt(f,bk.last.cp,cap),why:`ワシはまだ覚えてる：${op.name}（${bk.last.season} 週 ${bk.last.wk}年目）。あの時は${COUNTER_WHY[bk.last.cp]} 練習「${PRESETS[bk.last.cp].name}」で対策したが、相手は新しい技を持っているかもしれん。映像を見たほうが確実だ`};
    const C=twCoach(f);if(C)return {p:C.p,i:safeInt(f,C.p,cap),why:`まだ手の内が分からない：${op.name}の戦い方はまだ分からん。映像を見れば対策練習ができる。それまでは「${PRESETS[C.p].name}」を練習しておけ。${TW_WHY[C.p]}`};
    const [w,p]=weakPick(f);
    return {p,i:safeInt(f,p,cap),why:`まだ手の内が分からない：${op.name} 映像を見れば対策練習ができる。それまでは強化：${w[0]}`};}
  {const C=twCoach(f);if(C)return {p:C.p,i:safeInt(f,C.p,b?58:65),two:{pick:{p:C.p,i:safeInt(f,C.p,b?58:65)},alt:{p:C.alt,i:safeInt(f,C.alt,b?58:65)}},why:`今は「${PRESETS[C.p].name}」を練習すると勝ちやすくなる。${TW_WHY[C.p]}`};}
  const [w,p,rot]=weakPick(f);const i=safeInt(f,p,b?58:65);
  // v1.18: no fight close → coach lays out two roads (own style vs patch the hole) and lets the player choose
  const ms=mainStyle(f);if(ms!==p){const si=safeInt(f,ms,b?58:65);
    return {p,i,two:{weak:{p,i,w:w[0],v:w[1],rot},strong:{p:ms,i:si}},why:`しばらく近い試合はない。道は二つ。自分で決めろ`};}
  return {p,i,why:rot?`「${PRESETS[f.plan.preset].name}」を何週も続けている。たまには強化：${w[0]}も${i==="heavy"?" はまだ元気だ。ハードに練習していい":""}`:`いまの弱点は${w[0]} を先に鍛えろ${i==="heavy"?" はまだ元気だ。ハードに練習していい":""}`};}
// v1.17: pick the preset that actually trains the weak spot (knee vs elbow), and rotate after 2 weeks on the same thing
function weakPick(f){const a=f.a;const ax=RADAR_AX.map(([n,fn])=>[n,fn(a)]).sort((x,y)=>x[1]-y[1]);
  const pre=n=>n==="ヒザ・ヒジ"?((a.knee+a.clinch)/2<=a.elbow?"knee":"elbow"):n==="メンタル"?"defense":AX_PRESET[n];
  let k=0;const streak=(f.trainLog||[]).slice(-2);if(streak.length===2&&streak.every(x=>x===pre(ax[0][0])))k=1;
  return [ax[k],pre(ax[k][0]),k===1];}
function planTip(f){const b=nextBooking(f);if(!b||f.injury)return "";const op=G.F[b.b];
  if(!scouted(op.id)){const bk=oppKnown(G,op.id);return `<div class="kv-row"><span>試合プラン 第${b.week}週</span><b class="dim">${bk?`前回の試合から ${op.name}得意：${attrName(bk.last.top)} · 映像を見て更新`:`映像を見る${op.name}を先に。そうすればワシが作戦を教えてやれる`}</b></div>`;}
  const A=adviseCached(f.id,op.id,b.rounds||3);const a=(tapeSnap(op)||op).a;const tg=a.stamina<=Math.min(a.foot,a.guard)?"body":a.foot<=a.guard?"legs":"head";
  return `<div class="kv-row"><span>試合プラン 第${b.week}週</span><b class="goldt">${PLANS[A.best].name} · ${TGT[tg]}</b></div><p class="meta">${op.name}の弱点は${oppIntel(op).weak} · 試合の週は「試合準備」でコンディションにボーナス</p>`;}
function masteryLine(f){const s=mainStyle(f),v=styleVal(f,s),m=mastery(f);
  return m?`流派の極み：${STYLE_NAME[s]} ${Math.round(m*100)}%`:`流${STYLE_NAME[s]} ${v.toFixed(1)}/${MASTERY_AT} はまだ極めていない`;}
function twoRoads(f,T){if(T.pick){const own=mainStyle(f),[wx,wp]=weakPick(f),cur=f.plan.preset;
    const card=(r,t)=>`<div class="road ${cur===r.p?"on":""}"><b>${t}</b><span class="rp" data-tw="${r.p}" data-f="${f.id}">${planName(r.p,r.i)}</span><span class="up">+ ${TW_WHY[r.p]}</span>${r.p===own?`<span class="up">+ 本人の得意な道</span>`:r.p===wp?`<span class="up">+ ${esc(wx[0])}が今の弱点 (${wx[1].toFixed(1)})</span>`:""}</div>`;
    return `<div class="roads">${card(T.pick,"ワシのおすすめ")}${card(T.alt,"もう一つの道")}</div>`;}
  const s=T.strong,w=T.weak,m=mastery(f),v=styleVal(f,s.p);const cur=f.plan.preset;
  const pro=m>=1?`極みは最大まで達した。さらに練習しても能力は上がり続ける`:m?`得意技がさらに正確で強くなる（いま ${Math.round(m*100)}%)`:`あと${(MASTERY_AT-v).toFixed(1)} pt で「流派の極み」が解放 ${STYLE_NAME[s.p]}がより正確に、より強く`;
  return `<div class="roads">
   <div class="road ${cur===s.p?"on":""}"><b>道1 · 流派の長所を伸ばす</b><span class="rp" data-tw="${s.p}" data-f="${f.id}">${planName(s.p,s.i)}</span>
    <span class="up">+ ${pro}</span><span class="up">+ 自分の流派は練習しても頭打ちになりにくい</span><span class="dn">− ${esc(w.w)}は相手に狙われるすき間のまま</span></div>
   <div class="road ${cur===w.p?"on":""}"><b>道2 · 弱点をふさぐ</b><span class="rp" data-tw="${w.p}" data-f="${f.id}">${planName(w.p,w.i)}</span>
    <span class="up">+ ${esc(w.w)}が最低（${w.v.toFixed(1)}）低い能力は伸びが速い</span><span class="up">+ 相手がすきを見つけにくくなる</span><span class="dn">− 得意技は鋭くならない</span></div></div>`;}
const DRILL_ROW={punch:"punch",elbow:"punch",defense:"punch",balanced:"punch",kick:"knee",knee:"knee",cond:"knee"};
const DRILL_Q={perfect:"パーフェクト！",good:"グッド",ok:"まあまあ"};
/* v1.91.396 (Man: "a running bar like Pangya, wait for the moment"): a timing gauge. The needle sweeps; tap in the gold for เป๊ะ, the green for ดี.
   Tired = faster needle; strong in what she trains = wider zones; the zone moves after every hit. Bonus stays as before (4/2/0 % per hit). */
/* v1.91.450 (Man: "light / heavy — should the needle, zone and speed differ?"): heavy is fast and tight but pays more per hit;
   light is slow and wide but pays less. Tired still speeds the needle. */
/* v1.91.514 (Man: "the gauge takes too long and isn't accurate — keep the aiming gauge, just shorter and more accurate"): 2 taps for every intensity
   (same top bonus as before: 6 / 12 / 15 %), a quicker sweep, the gold zone stays put between taps, the needle's own width counts as a hit,
   and a tap no longer redraws the whole sheet (that redraw made the needle stutter right after each hit). */
const DRILL_INT={light:{per:1.15,zone:1.3,need:2,pf:3,gd:1},normal:{per:1,zone:1.05,need:2,pf:6,gd:3},heavy:{per:.85,zone:.8,need:2,pf:7.5,gd:3}};
const drillInt=f=>DRILL_INT[f&&f.plan&&f.plan.intensity]||DRILL_INT.normal;
function drillCfg(f){const P=PRESETS[f.plan.preset]||{w:{}},ks=Object.keys(P.w||{}).filter(k=>f.a[k]!=null),st=ks.length?ks.reduce((x,k)=>x+f.a[k],0)/ks.length:8;
  const rm=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const I=drillInt(f),per=Math.max(.8,(1.2-(f.fatigue||0)*.004)*I.per)*(rm?1.6:1); /* v1.91.514 round 3 (Man: "narrower gauge, needle not too fast, bigger green and gold — easy to hit, accurate, no long wait") */ /* seconds for one sweep */
  const good=Math.min(.66,.5+Math.max(0,st-6)*.008)*I.zone,perf=Math.min(.3,.22+Math.max(0,st-6)*.004)*I.zone; /* round 4 (Man: "wider green and gold still, quicker to hit") */return {per,good,perf};}
/* v1.91.409 (Man: "tapped dead on the gold, got only ดี; tapped the green, got เป๊ะ"): phones fire click 50-150 ms after the finger lands,
   by then the needle has moved on. Judge at the moment the finger touches (pointerdown time) and allow for the frame the needle was drawn in. */
const DRILL_LAG=20;
if(typeof document!=="undefined")document.addEventListener("pointerdown",e=>{if(e.target&&e.target.closest&&e.target.closest('[data-act="dtap"]'))UI.dtapT=e.timeStamp;},true);
function drillZone(D,i){return .38+srand(G,(D.seed||7)+i*53)*.24;}
function drillPos(D,t){const u=((t-D.t0)/1000)/D.cfg.per;const ph=u-Math.floor(u/2)*2;return ph<1?ph:2-ph;}
function drillLoop(){const D=UI.drill;if(!D||D.done||D.taps>=D.need){UI.drillRAF=0;return;}const n=document.querySelector(".dneedle");if(n){const p=drillPos(D,performance.now());n.style.left=(p*100).toFixed(2)+"%";}UI.drillRAF=requestAnimationFrame(drillLoop);}
function drillStart(D){D.cfg=drillCfg(G.F[D.id]);D.seed=Math.floor(srand(G,D.need*11+(G.week||0))*997)+1;D.t0=performance.now();D.zc=drillZone(D,0);if(!UI.drillRAF)UI.drillRAF=requestAnimationFrame(drillLoop);}
/* update the pips and the "เป๊ะ!" pop in place, so the running needle is never rebuilt mid-sweep */
function drillPatch(D){if(typeof document==="undefined")return false;const g=document.querySelector(".dgauge"),pp=document.querySelectorAll(".dpips i");if(!g||!pp.length)return false;
  const i=D.taps-1;if(pp[i]){pp[i].className=D.res[i];pp[i].textContent=DRILL_Q[D.res[i]];}
  g.querySelectorAll(".dpop").forEach(e=>e.remove());const em=document.createElement("em");em.className="dpop "+D.q;em.textContent=DRILL_Q[D.q];g.appendChild(em);setTimeout(()=>em.remove(),700);return true;}
function drillGaugeHTML(D){if(!D.cfg)drillStart(D);const c=D.zc,g=D.cfg.good,pf=D.cfg.perf,pct=x=>(x*100).toFixed(1)+"%";
  return `<div class="dgauge" aria-hidden="true"><i class="dz good" style="left:${pct(c-g/2)};width:${pct(g)}"></i><i class="dz perf" style="left:${pct(c-pf/2)};width:${pct(pf)}"></i><b class="dneedle" style="left:${pct(drillPos(D,performance.now()))}"></b>${D.q&&D.hitT&&performance.now()-D.hitT<700?`<em class="dpop ${D.q}">${DRILL_Q[D.q]}</em>`:""}</div>`;}
function drillHTML(){const D=UI.drill;if(!D)return "";const f=G.F[D.id],P=PRESETS[f.plan.preset];
  const at=Object.keys(P.w).map(k=>ATTR_LABEL[k]).filter(Boolean).slice(0,4).join(" · ");
  const res=D.done?`<div class="dres"><b class="${D.bonus>=8?"goldt":""}">${D.bonus>=10?"最高の練習だった！":D.bonus>=6?"いい練習だった":"なんとか乗り切った"}</b>
     <span>今週の練習効果ボーナス <b class="goldt">+${D.bonus}%</b></span><span class="meta">${esc(planName(f.plan.preset,f.plan.intensity))} → ${at}</span>
     ${(()=>{const n=!G.casual&&typeof tsNext==="function"?tsNext(f.id):null;return n?`<div class="mfoot drnx"><button class="btn" data-act="dskip">OK</button><button class="btn primary" data-act="drnext" data-id="${n.id}">次は ${esc(n.name)} ▸</button></div>`:`<div class="mfoot"><button class="btn primary" data-act="dskip">OK</button></div>`;})()}</div>`
   :`<div class="dctl">${drillGaugeHTML(D)}<span class="dcpips">${Array.from({length:D.need},(_,i)=>`<i class="${D.res[i]||""}">${D.res[i]?DRILL_Q[D.res[i]]:""}</i>`).join("")}</span>
     <button class="btn primary big dtap" data-act="dtap" ${D.taps>=D.need?"disabled":""}>${DRILL_ROW[f.plan.preset]==="knee"?"キック！":"パンチ！"}</button><button class="btn sm ghost" data-act="dskip">スキップ</button></div>`;
  return `<h2>練習 ${esc(P.name)} · ${esc(f.name)}</h2><p class="meta">針が金色のゾーンにあるときにタップ ${D.need} 回。タイミングが合うほど練習ボーナスが上がる · ${({light:"軽め：針が遅く、ゾーンが広い。パーフェクトごとに+3%",normal:"普通の練習：パーフェクトごとに+6%",heavy:"激しい練習：針が速く、ゾーンが狭い。パーフェクトごとに+7.5%"})[f.plan.intensity]||""}</p>${UI.trSay&&UI.trSay.id===f.id?trSayHTML(f):""}
   <div class="drillstage" style="background-image:url(${ASSET}${gymBg()})"><canvas width="720" height="400" data-drill="${f.id}"></canvas></div>${res}`;}
function adviceHTML(id){const f=G.F[id],A=trainAdvice(f);const same=f.plan.preset===A.p&&(A.p==="rest"||f.plan.intensity===A.i);
  if(A.two&&!A.two.pick&&!TW.bad){twAsk(f);return `<h2>${coachNm()}のおすすめ · ${esc(f.name)}</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>ちょっとフォームを見せてくれ…</span></div>
   <div class="kv-row"><span>いま</span><b>${planName(f.plan.preset,f.plan.intensity)}</b></div>
   <div class="mfoot roadbtns"><button class="btn primary" data-act="closeModal">閉じる</button></div>`;} /* v1.91.535: the first look takes a few seconds, then this sheet fills in by itself */
  if(A.two)return `<h2>${coachNm()}のおすすめ · ${esc(f.name)}</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>${esc(A.why)}</span></div>
   <div class="kv-row"><span>いま</span><b>${planName(f.plan.preset,f.plan.intensity)}</b></div>${twoRoads(f,A.two)}
   ${planTip(f)}<p class="meta">${masteryLine(f)} · ワシは意見を言うだけだ。決めるのはお前だ</p>
   <div class="mfoot roadbtns"><span class="meta">メニューは「練習メニュー」ボタンで自分で組める</span><button class="btn primary" data-act="closeModal">閉じる</button></div>`;
  return `<h2>${coachNm()}のおすすめ · ${esc(f.name)}</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>${esc(A.why)}</span></div>
   <div class="kv-row"><span>いま</span><b>${planName(f.plan.preset,f.plan.intensity)}</b></div>
   <div class="kv-row"><span>クルーのおすすめ</span><b class="goldt">${planName(A.p,A.i)}</b></div>
   ${planTip(f)}<p class="meta">${same?"いまの設定はワシの考えと同じだ":"ワシは意見を言うだけだ。決めるのはお前だ"}</p>
   <div class="mfoot roadbtns"><button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
/* v1.88: "keep this programme for 4 weeks" — a quiet per-fighter tick in the programme sheet; while on, the week counts as confirmed
   and her fight plan is filled with the coach's pick, so nothing asks to be confirmed. Untick any time. */
const autoOn=f=>!!(f&&f.autoTr&&gameWeek(G)<=f.autoTr);
const autoLeft=f=>autoOn(f)?f.autoTr-gameWeek(G)+1:0;
/* v1.91.526: how many of our fighters fight this week — the End Week button then reads "ขึ้นชก" */
const EW_OK=`<svg class="ewglove" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="#6e4a0c" d="M1 0h8v1h1v8H9v1H1V9H0V1h1z"/><path fill="#f5c34f" d="M1 1h8v8H1z"/><path fill="#ffe9a6" d="M1 1h8v1H1z"/><path fill="#5a3a08" d="M7 3h1v2H7v1H6v1H5v1H4V7H3V6H2V5h1v1h1v1h1V6h1V5h1z"/></svg>`;
const EW_GLOVE=`<svg class="ewglove" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="#7a0f18" d="M2 1h5v1h1v1h1v4H8v1H7v1H2V8H1V2h1z"/><path fill="#e23b3b" d="M2 2h5v1h1v4H7v1H2V7H1V3h1z"/><path fill="#ff8a7a" d="M3 2h2v1H3z"/><path fill="#f2ede4" d="M2 8h5v1H2z"/></svg>`;
const fightsNow=()=>{try{return (G.bookings||[]).filter(b=>b&&b.week===G.week&&G.F[b.a]&&G.F[b.a].camp==="player").length;}catch(e){return 0;}};
const trLocked=f=>f?(f.lockWeek===gameWeek(G)||autoOn(f)||isAway(G,f.id)||flLock(f)):false; /* v1.91.560: flLock = Kru Daeng sets her week (flow.js) */
const handLocked=f=>!!f&&f.lockWeek===gameWeek(G)&&!autoOn(f);
function autoPlans(){if(!G||!G.bookings)return;for(const b of G.bookings){const f=G.F[b.a];if(!f||f.camp!=="player"||b.planSet||!autoOn(f))continue;
  let pl="balanced";try{if(scouted(b.b))pl=adviseCached(b.a,b.b,b.rounds||3).best||"balanced";}catch(e){}b.plan=pl;b.planSet=true;b.autoPlan=true;}}
const planName=(p,i)=>PRESETS[p].name+(p==="rest"||!INTENSITY[i]?"":" · "+INTENSITY[i].name);
function trainHTML(){const R=roster(G);if(!R.length)return "";
  // v1.13: each fighter gets her own card with the big training animation; programmes are picked in a sheet, then the week is locked in
  const tv=UI.tview==="table"?"table":UI.tview==="spar"&&typeof sparHTML==="function"?"spar":"cards";
  return `<div class="tvbar seg" role="group" aria-label="表示"><button data-act="tview" data-v="cards" aria-pressed="${tv==="cards"}">カード</button><button data-act="tview" data-v="table" aria-pressed="${tv==="table"}">選手一覧</button><button data-act="tview" data-v="spar" aria-pressed="${tv==="spar"}">スパー相手</button></div>
   ${flOk()&&R.length>1?flBarHTML(R)+(tv==="cards"&&trAllBtn(R)?`<div class="spbar">${trAllBtn(R)}</div>`:""):R.length>1&&typeof sparHTML==="function"?`<div class="spbar"><button class="btn sm${tv==="spar"?" gold":""}" data-act="tview" data-v="${tv==="spar"?"cards":"spar"}">${tv==="spar"?"◂ 練習画面に戻る":`🤝 スパー相手 · ${sparS(G).p.length}組${sparS(G).auto?" · 自動":""}${typeof featTag==="function"?featTag("spar"):""}`}</button>${tv==="cards"?trAllBtn(R):""}</div>`:""}   <div class="trwrap tv-${tv}">${tv==="spar"?sparHTML():""}${rosterTableHTML(R)}<div class="tcards">${R.map(f=>tcard(f,trLocked(f))).join("")}</div>${tv==="cards"?trAllHTML(R):""}</div>`;}
/* v1.91.477 (journey review: confirming each fighter every week is the most repeated chore): one sticky button at the bottom of the training cards confirms everyone still unconfirmed with the programme already set */
/* v1.91.517 (Man: empty space beside "คู่ซ้อม"): on phones the confirm-all button fills that row and no longer floats over the cards */
function trAllBtn(R){if(typeof gtOn==="function"&&gtOn())return "";const n=R.filter(f=>!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f)).length;return n>1?`<button class="btn sm primary" data-act="tlockall">全員決定 (${n})</button>`:"";}
function trAllHTML(R){if(typeof gtOn==="function"&&gtOn())return "";const todo=R.filter(f=>!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f));if(todo.length<2)return "";
  return `<div class="trall"><button class="btn primary" data-act="tlockall">全員のメニューを確定（${todo.length}人）</button><small>各自の設定メニューを使用 · 練習ミニゲームはスキップ</small></div>`;}
/* v1.91.284 (Man): on desktop the fighter profile opens as a side panel; a row of faces on top switches fighter without closing it */
function fswitchHTML(id){const f=G.F[id];if(!f||f.camp!=="player")return "";const R=roster(G);if(R.length<2)return "";
  return `<div class="fswitch" role="group" aria-label="選手を切り替え">${R.map(x=>`<button data-act="fighter" data-id="${x.id}" data-v="${UI.ptab||"over"}" ${x.id===id?'aria-current="true"':""} aria-label="${esc(x.name)}">${faceImg(x)}</button>`).join("")}</div>`;}
/* v1.91.284 (Man): a squad table like a football-manager game, desktop only — every fighter in one view, click a heading to sort */
const RT_ATTR=["punch","kick","knee","elbow","clinch","guard","stamina"];
function rtVal(f,k){const nb=nextBooking(f);return k==="name"?f.name:k==="lvl"?f.lvl:k==="ovr"?ovr(f.a):k==="cond"?condition(f):k==="fat"?f.fatigue:k==="next"?(nb?nb.week:999):k==="prog"?(f.injury?"~":PRESETS[f.plan.preset].name):f.a[k];}
function rtTone(v){return v>=16?"t4":v>=13?"t3":v>=10?"t2":"t1";}
function rosterTableHTML(R){const S=UI.rsort||{k:"ovr",d:-1};const on=k=>S.k===k?" son":"";const fl=UI.rsortT&&Date.now()-UI.rsortT<600;const st=UI.stampIds||[];
  const todo=R.filter(f=>!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f));const rows=[...R].sort((x,y)=>{const a=rtVal(x,S.k),b=rtVal(y,S.k);return (typeof a==="string"?a.localeCompare(b,"th"):a-b)*S.d;});
  const tip={ovr:"全能力の平均",cond:"試合前のコンディション · 疲労やケガで下がる",fat:"疲労 · 70超でケガの危険、試合中すぐバテる",next:"次に受けた試合",prog:"今週の練習メニュー",stamina:"タフさ · 試合中のスタミナ量"};
  const H=(k,t,cls="")=>`<th class="${cls}${S.k===k?" on":""}" aria-sort="${S.k===k?(S.d>0?"ascending":"descending"):"none"}"><button data-act="rsort" data-v="${k}"${tip[k]?` data-tip="${tip[k]}"`:""}>${t}${S.k===k?(S.d>0?" ▲":" ▼"):""}</button></th>`;
  return `<div class="rtable px${fl?" flash":""}">${todo.length>1?`<div class="rt-top"><button class="btn sm gold" data-act="tlockall">全員確定（${todo.length}人）</button><span class="meta">設定済みメニューを使用 · 練習ミニゲームはスキップ</span></div>`:""}<table><thead><tr>${H("name","選手","l")}${H("lvl","Lv")}${H("ovr","総合")}${RT_ATTR.map(k=>H(k,ATTR_LABEL[k])).join("")}${H("cond","準備")}${H("fat","疲労")}${H("next","次の試合","l")}${H("prog","練習メニュー","l")}<th></th></tr></thead><tbody>
   ${rows.map(f=>{const L=trLocked(f),nb=nextBooking(f),c=condition(f),pf=projFatigue(f),op=nb&&G.F[nb.b];
    const si=st.indexOf(f.id);return `<tr class="${f.injury?"inj":""}${si>=0?" stamp":""}"${si>=0?` style="--sd:${si*.14}s"`:""}><td class="l${on("name")}"><button class="rtn" data-act="fighter" data-id="${f.id}">${faceImg(f)}<b>${esc(f.name)}</b>${f.sp>0?"<span class=\"pill gold\">スキル</span>":""}${f.injury?"<span class=\"pill red\">ケガ</span>":""}</button></td>
     <td class="num${on("lvl")}">${f.lvl}</td><td class="num rtovr ${rtTone(ovr(f.a))}${on("ovr")}">${ovr(f.a).toFixed(1)}</td>${RT_ATTR.map(k=>{const g=(f.gains&&f.gains[k])||0;return `<td class="num ${rtTone(f.a[k])}${on(k)}"${g>=.05?` data-tip="先週 +${g.toFixed(1)}"`:""}>${f.a[k].toFixed(1)}${g>=.05?'<i class="rtup">▲</i>':""}</td>`;}).join("")}
     <td class="${on("cond").trim()}"><span class="rtbar" data-tip="コンディション ${c}"><i style="--v:${c}%;--c:${condColor(c)}"></i></span></td>
     <td class="${on("fat").trim()}"><span class="rtbar" data-tip="いまの疲労 ${Math.round(f.fatigue)} · 今週の練習後 ${Math.round(pf)}${pf>70?" · ケガの危険":""}"><i style="--v:${Math.round(f.fatigue)}%;--c:${f.fatigue>70?"var(--red)":f.fatigue>=52?"var(--warn)":"var(--green)"}"></i><small class="num">${Math.round(f.fatigue)}</small></span></td>
     <td class="l${on("next")}">${nb&&op?`<span class="meta">第${nb.week}週</span> ${esc(op.name)}`:'<span class="meta">—</span>'}</td>
     <td class="l${on("prog")}">${isAway(G,f.id)?"<span class=\"meta\">不在</span>":f.injury?"<span class=\"meta\">療養中</span>":`<button class="rtp" data-act="tpick" data-id="${f.id}">${PRESETS[f.plan.preset].name}${f.plan.preset==="rest"?"":` · ${INTENSITY[f.plan.intensity].name}`}</button>`}</td>
     <td>${f.injury||isAway(G,f.id)?"":autoOn(f)?"<span class=\"tc-ok auto\">↻ 継続中</span>":flLock(f)?"<span class=\"tc-ok auto\">自動</span>":L?`<span class="tc-ok${si>=0?" stampok":""}">✓</span>`:`<button class="btn sm gold" data-act="tlock" data-id="${f.id}">確定</button>`}</td></tr>`;}).join("")}
   </tbody></table></div>`;}
/* v1.91.237 (Man): one button to do the week the way Kru Daeng suggests — fewer taps for big camps.
   Only touches fighters not yet confirmed, and fight plans not yet set; anyone can still be changed by hand. */
/* v1.91.349 (Man: one tap for the whole camp felt too easy) — the confirm-all button opens once the camp has 5 fighters and Kru Daeng is Lv.3 */
const coachAllOn=G=>roster(G).length>=5&&(G.fac.daeng||1)>=3;
function coachAllTodo(R){return R.filter(f=>!f.injury&&!trLocked(f));}
function coachAllPlans(R){const ids=new Set(R.map(f=>f.id));return (G.bookings||[]).filter(b=>ids.has(b.a)&&!b.planSet&&G.F[b.a]&&G.F[b.a].camp==="player"&&!G.F[b.a].injury&&b.week-G.week<=2);}
function coachPick(b){const op=G.F[b.b];let pl="balanced",tg="body";try{if(op&&op.a&&scouted(op.id)){pl=adviseCached(b.a,b.b,b.rounds||3).best||"balanced";const a=(tapeSnap(op)||op).a;tg=a.stamina<=Math.min(a.foot,a.guard)?"body":a.foot<=a.guard?"legs":"head";}}catch(e){}return {pl,tg};}
/* v1.91.517 (Man: "delete this, it pushes the whole UI") — the Kru strip above the training cards is gone; the end-week button, the yellow dots and the confirm-all bar already say what is left */
/* v1.91.238 (Man): a small popup like the update notes — one glanceable row per fighter (who trains what, who fights whom); tap a row for Kru's reason */
function coachSheetHTML(){const R=roster(G),T=coachAllTodo(R),P=coachAllPlans(R);const ids=[...new Set([...T.map(f=>f.id),...P.map(b=>b.a)])];
  const adv={};T.forEach(f=>adv[f.id]=trainAdvice(f));
  const rest=ids.filter(id=>adv[id]&&adv[id].p==="rest").length,blind=P.filter(b=>!scouted(b.b)).length;
  const lead=[rest?`休養 ${rest}`:"",P.length?`試合プラン ${P.length}`:"",blind?`映像未チェック ${blind}`:""].filter(Boolean).join(" · ");
  const rows=ids.map(id=>{const f=G.F[id],t=adv[id],bs=P.filter(b=>b.a===id);
    const ic=!t?"":t.p==="rest"?"😴":t.p==="prep"?"🥊":"💪";
    const prog=t?`<span class="cqp ${t.p==="rest"?"rest":""}"><i class="cico">${ic}</i>${esc(planName(t.p,t.i))}</span>`:`<span class="cqp keep">前と同じメニュー</span>`;
    const fl=bs.map(b=>{const op=G.F[b.b],c=coachPick(b);return `<span class="cqf">🥊 ${esc(op?op.name.split(" ")[0]:"")} 第${b.week}週 · ${esc(PLANS[c.pl].name)}${scouted(b.b)?"":`<em> · 映像未チェック</em>`}</span>`;}).join("");
    const det=[t?esc(t.two&&!t.two.pick?"近い試合はない。まずは弱点をふさぐ道を選んでおいた":t.why):"",...bs.map(b=>{const op=G.F[b.b],sc=scouted(b.b),cost=scoutCost(b.b);return sc?`相手の映像は見た · この作戦が一番有利だ`:`まだ映像を見ていない：${esc(op?op.name:"")} だからひとまずバランス作戦で <button class="btn sm" data-act="scout" data-v="${b.b}" ${G.cash<cost?"disabled":""}>${scoutLabel(b.b)}</button>`;})].filter(Boolean).map(x=>`<p>${x}</p>`).join("");
    return `<details class="cqrow"><summary><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(f.name)}</b><span class="cqr">${prog}${fl}</span><i>›</i></summary>${det}</details>`;}).join("");
  return `<div class="wnew cq"><div class="cqh"><img src="${faceSrc("coach")}" alt=""><div><h2>今週のプラン：${coachNm()}</h2><p class="lead">${lead}</p></div></div>
   <div class="cqlist">${rows}</div>
   <p class="meta wnhint">名前をタップで理由を表示 · 個別に変えたいときはその選手のカードをタップ</p></div>
   ${coachAllOn(G)?"":`<p class="meta wnhint">🔒 全員一括確定ボタンは選手5人＆クルー・デーンLv.3で解放（いま ${roster(G).length}人 · Lv.${G.fac.daeng||1})</p>`}
   <div class="mfoot"><button class="btn" data-act="closeModal">閉じる</button>${coachAllOn(G)?`<button class="btn gold" data-act="coachall">クルーのおすすめで確定</button>`:""}</div>`;}
/* v1.91.238 (Man): heavy/light finally matter — stale after 3 heavy weeks, peak form after a light week before a fight */
function peakSoon(f){const b=nextBooking(f);return !!(b&&b.week===G.week&&!f.injury&&(f.plan.preset==="rest"||f.plan.intensity==="light")&&projFatigue(f)<=PEAK.fat);}
function intHint(f){const n=heavyRun(f),b=nextBooking(f),wk=b?b.week-G.week:99;
  const t=f.plan.intensity==="heavy"&&n>=2?`<b class="redt">ハードが ${n}週連続</b>。体が頭打ちで練習効果は ${Math.round(HEAVY_STALE*100)}%、士気も下がる · 一度ふつうにして、それからハードに戻そう`
   :wk===0?`今週は試合 · <b>軽め</b>で練習して疲労を ${PEAK.fat} 以下に抑えれば <b class="goldt">ピーク</b>。試合でスタミナ満タン、コンディションも上がる`
   :`ハード＝効果は最大だが疲れやすい · ハードは2週連続まで · 試合の週に軽めにするとピークになる`;
  return `<p class="meta inthint">${t}</p>`;}
/* v1.91.238 (Man): the old gauge's white tick read as noise. Solid = fatigue she keeps, stripes = what this week adds, faded = what she recovers */
const fatWord=v=>v>70?"ケガの危険！":v>55?"かなり疲労":v>30?"疲れ気味":"元気";
function fatGauge(now,nx){now=Math.round(clamp(now,0,100));nx=Math.round(clamp(nx,0,100));const d=nx-now,bc=nx>70?"var(--red)":nx>55?"var(--warn)":"var(--green)";
  return `<div class="fatg2" data-tip="いまの疲労 ${now} → 今週の練習後 ${nx}${nx>70?" · 70超でケガの危険":""}"><span class="fl">疲労</span><i class="fg2 ${d>0?"up":"down"}" style="--lo:${Math.min(now,nx)}%;--hi:${Math.max(now,nx)}%;--bc:${bc}"></i><span class="fv fw ${nx>55?"redt":nx>30?"warnt":"greent"}">${fatWord(nx)}</span></div>`;}
/* v1.91.352 (Man: picking her programme yourself should feel alive) — her one-line reaction when you confirm a programme on her card */
const TR_SAY={"kati":{"rest":["お休みですか…わかりました。でもストレッチはさせてくださいね","しっかり寝て、もっと強くなって戻ってきます！"],"prep":["試合が近いです。準備できてます。じいちゃんもきっと見てます","作戦を体に叩き込みます。リングに上がったら迷いません"],"tired":["大丈夫です…たぶん","足がちょっと重いけど、マネージャーの指示なら行きます！"],"again":["また同じメニュー！ いいですね、まだやりきれてないので"],"balanced":["全部まんべんなく。じいちゃんに教わったとおりです"],"punch":["パンチはいい。でも当てどころが大事。覚えてます！"],"kick":["キックですか！ 今日のサンドバッグは覚悟したほうがいいです"],"knee":["ヒザと首相撲。誰にも首を外させません"],"elbow":["ヒジ！ 一週間ずっとこのメニューを待ってました！"],"defense":["防御とカウンター…落ち着いてやります。約束します"],"cond":["ランニングですか？ お寺の鐘より先に着いてみせます！"],"heavy":["ハード！ こういうの好きです！","全力でいきます。マネージャーは心配しないでください！"],"light":["軽めでもいいです。力をためておきます"]},"mali":{"rest":["お休みですか～？ じゃあマリはデーンおばさんのお菓子作りを手伝ってきますね","マリ、お昼寝をたっぷりしま～す"],"prep":["試合が近いので、マリは足さばきをいちばん軽くしておきます","試合準備～ マリ、作戦は絶対忘れません"],"tired":["マリは笑ってますよ…でもマリの足はもう笑ってません","いいですよ～ マリがリングで寝ちゃっても笑わないでくださいね"],"again":["前と同じメニュー～ 先週よりうまくやります！"],"balanced":["バランスですね～ マーライと同じで、どの花もそろえなきゃ"],"punch":["パンチです！ マーライを編んでるから手が速いんですよ～"],"kick":["キック～ マリは小さいけど、キックの音は大きいんです！"],"knee":["ヒザですか？ マリ、高く跳ばなきゃ～"],"elbow":["接近戦のヒジ～ 気づかれないようにそっと近づきます"],"defense":["防御とカウンター～？ マリ、もう逃げませんよ！"],"cond":["ランニング～？ 三万歩くらい楽勝です"],"heavy":["ハードですか～ はい、マリはぐずりません！","こんなにハードなら、お父さんもきっと喜びます～"],"light":["軽めで～ マリは歌いながら練習します"]},"rin":{"rest":["休養ですね。データ的にも正しいです。反論しません","休みの日は相手の映像を見ます。…それも休みに入りますか"],"prep":["作戦はノート3ページ分まとめました。この試合は計算できます","試合準備です。防げるミスは全部防ぎます"],"tired":["私の疲労は推奨値を超えています。…でもあなたが確信しているなら、信じます","やります。ただ、注意はしたと記録しておきます"],"again":["同じメニューですね。サンプルが増えます"],"balanced":["バランス。ばらつきが小さい。好きです"],"punch":["パンチ。一発ずつリズムを数えます"],"kick":["キック。腰の角度は45度。測ります"],"knee":["ヒザと首相撲。重心がすべて。低く保ちます"],"elbow":["接近戦のヒジ。最短距離、ミスも最小です"],"defense":["防御とカウンター。試合を読むのは私の一番の得意です"],"cond":["ランニング。歩数の目標はもう設定済みです"],"heavy":["ハード。文句は言いません。記録はしますが","体はこの負荷に耐えられます。確認済みです"],"light":["軽く正確に。消費あたりの効率が一番いいです"]},"ploy":{"rest":["休み…慣れないけど、休む","休んでもいい。でも朝5時には起きてる"],"prep":["試合が近い。目をつぶってもできるまで作戦を練習する","試合準備。父さんに教わったとおり、手順は飛ばさない"],"tired":["ヒザはまだ大丈夫…ちゃんと見ててね","ちょっときついけど、引かない"],"again":["もう一本。父さんみたいだね、あなた"],"balanced":["バランス。いい。基礎を固めるのが先"],"punch":["パンチ。いいよ。軽く、でも芯を入れて"],"kick":["キック。遠い間合いは得意"],"knee":["ヒザと首相撲。首はしっかり押さえておく"],"elbow":["ヒジ。いいね。接近戦は誰も好きじゃないけど、できなきゃ"],"defense":["防御とカウンター。相手のミスを待つ"],"cond":["ランニング。いいね。足は走るのを断ったことがない"],"heavy":["ハード。いいよ。がっかりはさせない","ハード…父さんが見たら笑うだろうな"],"light":["軽め。わかった。試合の日のために力をためる"]},"fah":{"rest":["休み!? …まあいいけど。べ、別に疲れてないんだからね！","休むなら休む！ ファーの寝っぷりを見せてやる！"],"prep":["試合が近い！ 作戦を頭に叩き込む。あんたに言われたからじゃないんだからね！","試合準備！ ファーの邪魔する奴は蹴っとばす！"],"tired":["ファーは平気！！ …そんな目で見ないでよ！","またハード…いいわよ！ でも晩ごはんはあんたのおごりね！"],"again":["また同じ！ 飽きてなんかないし…ちょっとだけ"],"balanced":["バランス？ 退屈！ …でもまあ、いいか"],"punch":["パンチ！ サンドバッグ破ってやる！"],"kick":["キック！ ファーの得意技！ あんた、ちゃんと見てなさいよ！"],"knee":["ヒザ！ ファーの首をつかんだ奴は後悔するわよ！"],"elbow":["ヒジ！ 虎には牙がなきゃ！"],"defense":["防御…待つのは嫌い！ でもやってみる"],"cond":["ランニング!? ファーは隣の犬だって追い抜けるんだから！"],"heavy":["ハードでしょ！ 軽いのはファーの性に合わない！","ハードならハード！ あんたのためにやるんじゃないからね！"],"light":["軽め…ファーじゃ無理だと思ってるの!? …まあいいけど"]},"any":{"rest":["まず休みます。そしたら全力で戻ります"],"prep":["試合が近い。準備OK！"],"tired":["ちょっと疲れたけど、大丈夫"],"again":["前と同じメニュー、了解！"],"balanced":["バランス、了解"],"punch":["パンチ、いきます！"],"kick":["キック、いくぞ！"],"knee":["ヒザと首相撲、了解！"],"elbow":["接近戦のヒジ、いきます！"],"defense":["防御とカウンター、落ち着いていきます"],"cond":["ランニング！ 行ってきます"],"heavy":["ハードならハード、平気です！"],"light":["軽めで、力をためておきます"]}};
function trSayPick(f){const S=TR_SAY[f.id]||TR_SAY.any,p=f.plan.preset,it=f.plan.intensity,T=f.trainLog||[],r=Math.random();
  const k=p==="rest"?"rest":p==="prep"?"prep":it==="heavy"&&(f.fatigue>=55||heavyRun(f)>=2)?"tired":T[T.length-1]===p&&r<.5?"again":it==="heavy"&&r<.4?"heavy":it==="light"&&r<.4?"light":p;
  const a=S[k]||S[p]||S.balanced;let t=a[Math.floor(Math.random()*a.length)];if(a.length>1&&t===UI.trSayLast)t=a[(a.indexOf(t)+1)%a.length];UI.trSayLast=t;return t;}
const trSayHTML=f=>`<div class="trsay"><img class="cav" src="${faceSrc(f.id,"happy")}" alt=""><p>${esc(UI.trSay.t)}</p></div>`;
/* v1.91.517 (Man: "drop the skill-up notices and everything that isn't about training; I should see 2.5–3 cards at once"): picture, name + style, fatigue, sparring partner in one line, two buttons */
function tcard(f,L){const pf=projFatigue(f),aw=isAway(G,f.id),au=autoOn(f),m=typeof sparMate==="function"&&!f.injury&&!aw?sparMate(G,f.id):null,mo=m&&sparOn(G,f.id);
  const say=UI.trSay&&UI.trSay.id===f.id&&UI.trSay.card?trSayHTML(f):"",pg=mo&&f.plan.preset!=="rest"?Math.round(sparPresetGain(G,f,f.plan.preset)*100):0;
  return `<section class="px tcard ${L?"locked":""}">${say}${!L&&!f.injury?"<i class=\"tdot\" aria-label=\"メニュー未確定\"></i>":""}<div class="tc-anim" role="button" tabindex="0" data-act="fighter" data-id="${f.id}" data-v="${skReady(f)?"skill":"train"}" aria-label="データ：${esc(f.name)}" style="background-image:url(${ASSET}${gymBg()})"><canvas width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas>${skReady(f)?`<i class="tc-star" aria-label="スキルポイントあり">★</i>`:""}<span class="tc-st">${styleBadge(f)}</span>
     <span class="tr-pre">${aw?"不在":f.injury?"療養中":PRESETS[f.plan.preset].name}</span></div>
   <div class="tc-body"><div class="tc-h"><b class="nm">${esc(f.name)}</b><span class="lv">Lv.${f.lvl}</span>${prepLine(f)}</div>
    ${fatGauge(f.fatigue,pf)}
    ${m&&G.F[m]?`<p class="tc-sp${mo?"":" off"}">${mo?`練習相手：${esc(G.F[m].name)}${pg?`・効果 +${pg}%`:""}`:`スパー相手${esc(G.F[m].name)}・今週はペア休み`}</p>`:""}
    ${aw||f.injury?`<span class="tc-ok auto">${aw?`戻るまであと${awayLeft(G,f.id)}週`:`治療中 ${f.injury}週`}</span>`:`<div class="tc-btns">${flLock(f)?`<button class="btn sm" data-act="tpick" data-id="${f.id}">変更</button>`:L&&!au?`<span class="tc-ok${f.drillBonus>0&&!G.casual?" hand":""}">${f.drillBonus>0&&!G.casual?`✓ 手動 +${Math.round(f.drillBonus*100)}%`:"✓ 確定済み"}</span>`:`<button class="btn sm${L?"":" gold"}" data-act="tpick" data-id="${f.id}">${au?`↻ あと${autoLeft(f)}週`:"練習メニュー"}</button>`}${coachOn()?`<button class="btn sm ask tcadv" data-act="advice" data-id="${f.id}">先生の助言</button>`:""}</div>`}
</div></section>`;}
// programme sheet: 4 columns, intensity hidden for rest
function tpickHTML(id){const f=G.F[id],rest=f.plan.preset==="rest"; /* v1.91.389 (Man): same layout as the Quick Mode hub */
  return `<h2>練習メニュー · ${esc(f.name)}</h2>${coachOn()?`<button class="linkbtn tpadv" data-act="advice" data-id="${f.id}">何を練習すべきかクルー・デーンに聞く ▸</button>`:""}${fpTrainHub(f,true)}
   <label class="autotr"><input type="checkbox" data-act="autotr" data-id="${f.id}" ${autoOn(f)?"checked":""}><span>この作戦を4週続ける <small>${autoOn(f)?`（残り ${autoLeft(f)})`:"（毎週確定しなくていい）"}</small></span></label>
   <div class="mfoot tpfoot"><button class="btn gold tpgo" data-act="tpickok" data-id="${f.id}">メニューを確定</button></div>`;} /* v1.91.408 (Man): the 4-week line is one line, the confirm button is big, gold and pulses */ /* v1.91.394 (journey test): picking and confirming were two separate steps; the pop-up button now confirms */
const TGT={head:"頭狙い",body:"ボディ狙い",legs:"ローキック"};
function nextBooking(f){return G.bookings.filter(b=>b.a===f.id).sort((x,y)=>x.week-y.week)[0];}
// fight plan folds to one line; the sheet holds the choices and a confirm
function prepLine(f){const b=nextBooking(f);if(!b||f.injury)return "";const op=G.F[b.b];
  return `<button class="fpbtn ${b.planSet?"set":""}" data-act="fplan" data-id="${b.id}" aria-label="試合プラン 第${b.week}週 対 ${esc(op.name)}"><b>${b.planSet?"✓ 試合プラン":"試合プランを立てる"}</b></button>`;}
/* v1.89.5: fights that come by letter (belts, challenges, gang, odd jobs) start the same day — set the plan first, like a booked fight */
function questPlan(b,go){let best="balanced";try{if(scouted(b.b))best=adviseCached(b.a,b.b,b.rounds||3).best||"balanced";}catch(e){}
  UI.qb=b;UI.fpDraft={plan:best,target:"body"};
  UI.modal={type:"fplan",id:b.id,after:()=>{if(!b.planSet){b.plan=UI.fpDraft.plan;b.tac={...(b.tac||{}),target:UI.fpDraft.target};b.planSet=true;}UI.qb=null;go();}};render();}
const fpBooking=id=>(G.bookings||[]).find(x=>x.id===id)||(UI.qb&&UI.qb.id===id?UI.qb:null);
/* v1.91.517 (Man: "fights set outside the schedule have no Kru advice like training does"): one "Kru advice" button on every plan sheet.
   Tape watched = the plan that beats her; no tape = the plan that suits our own fighter, and Kru says so (never leaks the opponent). */
function planAdvice(b){const f=G.F[b.a],op=G.F[b.b];if(op&&op.a&&scouted(op.id)){const c=coachPick(b),A=adviseCached(b.a,b.b,b.rounds||3);return {pl:c.pl,tg:c.tg,why:`相手に一番効く作戦です。勝率はおよそ${Math.round(A.bestRate*20)*5}%`};}
  const a=f.a,av=Object.values(a).reduce((x,y)=>x+y,0)/Math.max(1,Object.keys(a).length),S=[["counter",(a.counter+a.iq)/2,"body","カウンター"],["outside",(a.kick+a.foot)/2,"legs","蹴りと間合い"],["clinch",(a.knee+a.clinch)/2,"body","ヒザと組み"],["pressure",(a.punch+a.elbow+a.stamina)/3,"head","パンチとヒジ"]].sort((x,y)=>y[1]-x[1])[0];
  return S[1]-av<.4?{pl:"balanced",tg:"body",why:"相手の型がまだ分からないので、まずはバランス重視で"}:{pl:S[0],tg:S[2],why:`まだ映像を見ていないので、${f.name}の得意を活かします：${S[3]}`};}
function fplanHTML(bid){const b=fpBooking(bid);if(!b)return "";const q=b===UI.qb;const f=G.F[b.a],op=G.F[b.b];if(!f||!op||!op.a)return `<h2>試合プラン</h2><p class="meta">この試合は相手のデータがないのでプランを立てられない。ひとまずバランス作戦で</p>`; /* v1.91.126: a bout whose opponent record is missing no longer breaks the plan sheet */const pl=UI.fpDraft.plan,tg=UI.fpDraft.target;const cp=scouted(op.id)?counterPreset(op):null;
  /* v1.91.572 (Man, 28 Dec: "after watching the tape it should recommend down there too"): the advice follows the tape, and both rows of buttons carry its star */
  const adv=coachOn()&&(UI.fpDraft.adv||scouted(op.id))?planAdvice(b):null,st=on=>on?`<i class="fps" role="img" aria-label="クルーのおすすめ">★</i>`:"";
  return `<h2>試合プラン · ${esc(f.name)} vs ${esc(op.name)}</h2>
   ${/* v1.91.578 (Man, 29 Dec): the top as in v1.91.577 — style in one line, tape and Kru Daeng side by side; the plans below as players know them, three to a row with the words under them */""}<div class="fp-i">${styMatchHTML(f,op)}${scouted(op.id)?`<p class="meta">得意：${oppIntel(op).top}</p>`:""}</div>
   ${scouted(op.id)&&(adv||!coachOn())?"":`<div class="fp-b">${scouted(op.id)?"":`<button class="btn sm gold" data-act="scout" data-v="${op.id}" ${G.cash<scoutCost(op.id)?"disabled":""}>${scoutLabel(op.id)}</button>`}${coachOn()&&!adv?`<button class="btn sm fpadv" data-act="fpbest" data-id="${b.id}">先生の助言</button>`:""}</div>${scouted(op.id)?"":plScout()}`}
   ${adv?`<div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>クルーの助言：${PLANS[adv.pl].name} · ${TGT[adv.tg]}</b><br>${esc(adv.why)}</span></div>`:""}
   ${flavorHTML(b)}
   <h3>作戦</h3><div class="tgrid five">${Object.entries(PLANS).map(([k,p])=>{return `<button data-act="fpd" data-k="plan" data-v="${k}" aria-pressed="${pl===k}">${st(adv&&adv.pl===k)}${p.name}</button>`;}).join("")}</div><p class="meta tdesc">${esc(PLANS[pl].desc)}</p>
   <h3>狙い</h3><div class="tgrid three">${Object.entries(TGT).map(([k,t])=>`<button data-act="fpd" data-k="target" data-v="${k}" aria-pressed="${tg===k}">${st(adv&&adv.tg===k)}${t}</button>`).join("")}</div><p class="meta tdesc">${PL_TGT[tg]||""}</p>
   ${typeof crewPlanHTML==="function"?crewPlanHTML(b):""}
   ${cp&&!q&&!trLocked(f)?`<button class="cprep ${f.plan.preset===cp?"on":""}" data-act="preset" data-f="${f.id}" data-v="${cp}">${f.plan.preset===cp?"✓ 今週は対策練習中":"💡 対策練習："+PRESETS[cp].name}</button>`:""}
   ${q?`<p class="meta center">${b.dm?"連戦トーナメント。プランを立てたらすぐリングへ":"手紙からの試合はすぐに始まる。プランを立てたら進もう"}</p>`:""}
   <div class="mfoot">${q?"":`<button class="btn ghost" data-act="closeModal">キャンセル</button>`}<button class="btn primary" data-act="fpok" data-id="${b.id}">${q?"プランを確定 · リングへ":"プランを確定"}</button></div>`;}
/* v1.91.474 (Man: "I like Quick Mode's goal dots — use them on the fights page"): the season as four stops, the one that matters now in plain words */
function storyRoadHTML(){if(typeof casualOn==="function"&&casualOn(G))return "";const w=G.week,me=id=>G.F[id]&&G.F[id].camp==="player",any=a=>(a||[]).some(me);
  const inQ=any([...(G.qual||{}).A||[],...(G.qual||{}).B||[]]),inS=any([...(G.semis||{}).A||[],...(G.semis||{}).B||[]]),inF=any([...(G.finalists||{}).A||[],...(G.finalists||{}).B||[]]),champ=Object.values(G.champ||{}).some(me);
  const S=[{wk:20,t:"地区大会ベスト4",done:w>20&&inQ,failed:w>20&&!inQ},{wk:40,t:"郡大会ベスト4",done:w>40&&inS,failed:(w>20&&!inQ)||(w>40&&!inS)},
    {wk:44,t:"県大会準決勝に勝つ",done:inF,failed:(w>40&&!inS)||(w>44&&!inF)},{wk:49,t:"県大会決勝",done:champ,failed:(w>44&&!inF)||(w>49&&!champ)}];
  const cur=S.find(g=>!g.done&&!g.failed),left=cur?cur.wk-w:0;const rows=standings(G,"A"),i=rows.findIndex(r=>r.f.camp==="player");
  const rank=cur&&cur.wk<=40&&i>=0?`<span class="qg2-rk">いま${esc(rows[i].f.name)}順位 ${i+1}</span>`:"";
  /* v1.91.517 (Man: "เป้าหมายมีเกจ ไมล์สโตน"): the year as one gauge, four equal stretches, a milestone at the end of each */
  const stops=[0,20,40,44,49],si=stops.findIndex((x,i)=>i&&w<=x),gp=si<0?100:Math.round((si-1+(w-stops[si-1])/(stops[si]-stops[si-1]))*25);
  const lab=g=>g.failed?"✕":g.done?"✓":g.wk;
  return `<button class="qg2 sroad" data-act="goalrank">${cur?`<div class="qg2-now"><small>目標 · <em>${left>0?`残り ${left}週`:"今週決着！"}</em></small><b>${cur.t}</b>${rank}</div>`:`<div class="qg2-now"><b>${champ?"今年の県チャンピオンになった！":"今シーズンは終了 · 来年に備えよう"}</b></div>`}<ol class="qg2-road" aria-label="今年の目標" style="--gp:${gp}%">${S.map(g=>`<li class="${g.failed?"fail":g.done?"done":g===cur?"now":""}" title="第${g.wk}週: ${g.t}"><i>${lab(g)}</i><span class="sr">第${g.wk}週: ${g.t}</span></li>`).join("")}</ol></button>`;}
function fightsHTML(){
  const sub=UI.fsub;
  const rg=!(typeof casualOn==="function"&&casualOn(G))&&regionOn()&&(REGION_LIVE?!!G.region:/regiondev/.test((typeof location!=="undefined"&&location.hash)||"")); /* v1.91.517 (Man: "ศึกชิงเจ้าสี่ภาคไม่ควรโชว์"): until the chapter ships the tab needs #regiondev in the address itself, a device that was once a tester no longer keeps it · v1.90 (hidden): the regional chapter tab — players see it once the letter came; testers (#regiondev) always */
  /* v1.91.517 (Man): one row of tabs, the special arenas are the small button at its right end, then the goal on one line */
  const spOK=typeof arenaOpen==="function"&&upgOn()&&!G.casual&&arenaOpen(G).any&&(absWeek(G)>=SP_PVP_NOTE||sub==="sp")/* v1.91.629 (Benz 16): the tab arrives together with the page that explains it, not in week 1 */,cur=sub==="rank"?"rank":sub==="region"&&rg?"region":sub==="sp"&&spOK?"sp":"offers",tb=(k,n)=>`<button data-act="fsub" data-v="${k}" aria-pressed="${cur===k}">${n}</button>`;
  return `<div class="seg subtabs ftabs">${tb("offers","オファーと日程")}${tb("rank","順位")}${rg?tb("region","四地方王座戦"):""}${spOK?`<button class="fspb" data-act="fsub" data-v="sp" aria-pressed="${cur==="sp"}" aria-label="シャドウバトル（PvP）と特別アリーナ">⚔️<small>PvP・特別</small>${cur!=="sp"&&spDot(G)?`<i class="fdot" aria-label="待っているイベントがある"></i>`:""}</button>`:""}</div>${cur==="offers"?fightOverviewHTML():""}`+(cur==="rank"?rankHTML():cur==="region"?regionTabHTML():cur==="sp"?spHubHTML():offersHTML());}
function regionTabHTML(){if(typeof REGION!=="undefined")return REGION.html();
  regionLoad().then(()=>render()).catch(()=>{UI.rgErr=1;render();});
  return `<section class="px card"><p class="meta center">${UI.rgErr?"四地方王座戦を読み込めませんでした。このページを開き直してください":"四地方王座戦を読み込み中…"}</p></section>`;}
// v1.7 scouting: watch tape to see the opponent's tendencies (free when Rin is in the camp)
// v1.21: tape is always a deliberate step again — Rin (or the analyst) just makes it free
const SCOUT_COST=400;const rinIn=()=>G.F.rin.camp==="player";const RIN_GAP=3;const rinFree=()=>rinIn()&&!G.F.rin.injury&&!(typeof isAway==="function"&&isAway(G,"rin"))&&(G.rinTapeAbs==null||gameWeek(G)-G.rinTapeAbs>=RIN_GAP); /* Rin watches one tape for free every three absolute weeks. */
/* v1.91.80 (Man): a tape's price follows the bout — 8% of the win purse, her rank (rookie x0.8 · rising x1 · skilled x1.2 · top x1.5 · elite x1.8 · legend x2.2), x0.6 weaker / x1 close / x1.5 stronger / x2 much stronger,
   x1.5 for regional bouts, and sellers mark it up as the camp gets famous (+2% per point of reputation over 10); the video room halves it */
function tapeCtx(id){return [...(G.bookings||[]),...(G.offers||[])].find(x=>x.b===id)||null;}
const tapeMarkup=()=>1+Math.min(.2,Math.max(0,G.rep||0)*.002);
function tapeBase(id){const x=tapeCtx(id),op=G.F[id],me=x&&G.F[x.a],R=roster(G),level=me?.lvl||Math.max(1,...R.map(f=>f.lvl||1));const base=op?400+Math.min(600,ovr(op.a)*25):SCOUT_COST;return clamp(Math.round(base*(1+Math.min(.6,Math.max(0,level-1)*.015))*(1+Math.min(.2,Math.max(0,G.rep||0)*.002))*tapeFame(op)/50)*50,300,3000);}
/* v1.91.517 (Man: the price follows how good and how famous she is): x0.7 for a newcomer, x1 around rating 1100, up to x1.6 for a legend */
const tapeFame=op=>op?clamp(.7+(ratingOf(op)-900)*.0014,.7,1.6):1;
const scoutCost=id=>rinFree()||staffHas(G,"tape")||dreamDone(G,"rin")?0:Math.round(tapeBase(id)*((G.fac.video||0)>=1?.5:1)/50)*50;
/* the tape seller has something to say about his prices */
function tapeQuip(id){const m=tapeMarkup(),x=tapeCtx(id),reg=x&&(x.region||(G.F[id]&&(G.F[id].rg||G.F[id].camp==="region")));
  const L=reg?["他地方の映像だよ兄さん。車代もガソリン代も込みだからね","このテープは地方で撮ってきたんだ。レアだよ"]:m>=1.8?["こんなに有名なジムなのに、値切るのかい兄さん","有名人価格です。この値段には秘密も込みなんで","兄さんのジムのワゴンが店の前に停まってるのを見たら、値段も勝手に上がるさ"]:m>=1.3?["最近兄さんのジムは有名になったからね。値段もそれなりにね","この試合のテープは問い合わせが多くてね。ちょっと上げたよ"]:["友情価格。小さいジム同士だしね","最後の1本だよ兄さん。持ってきな"];
  return L[(gameWeek(G)+String(id).length)%L.length];}
const scoutLabel=id=>rinFree()?"リンが分析 · 無料":scoutCost(id)?`映像を見る ${fmt(scoutCost(id))}`:"映像を見る（無料）";
const scouted=id=>G.scoutAbs&&G.scoutAbs[id]!=null&&gameWeek(G)>=G.scoutAbs[id]&&gameWeek(G)-G.scoutAbs[id]<=8;
/* v1.91.80 (Man): three levels of what we know about an opponent before the bell —
   0 a rough read from her name and record (a 4-point window that always holds the real number),
   1 what we saw in our last fight or an old tape (±1 around those numbers, she may have grown since),
   2 the tape: exact numbers as of the week we watched it (they do not follow her training afterwards) */
const CMP_ROWS=[["パンチ",a=>a.punch],["キック",a=>a.kick],["ヒザ/ヒジ",a=>(a.knee+a.elbow)/2],["ガード",a=>(a.guard+a.counter)/2],["タフさ",a=>(a.stamina+a.dur)/2]];
function snapA(a){const o={};for(const k in a)if(typeof a[k]==="number")o[k]=Math.round(a[k]*10)/10;return o;}
function tapeSnap(op){if(!op)return null;G.scoutSnap=G.scoutSnap||{};let s=G.scoutSnap[op.id];
  if(scouted(op.id)&&(!s||s.abs<G.scoutAbs[op.id])){s=G.scoutSnap[op.id]={abs:G.scoutAbs[op.id],a:snapA(op.a)};
    const ks=Object.keys(G.scoutSnap);if(ks.length>80)ks.sort((x,y)=>G.scoutSnap[x].abs-G.scoutSnap[y].abs).slice(0,ks.length-80).forEach(k=>delete G.scoutSnap[k]);}
  return s&&s.a?s:null;}
function oppRead(op){const now=gameWeek(G);if(op.camp==="player")return {lv:2,v:CMP_ROWS.map(([,g])=>g(op.a)),ago:0};
  const t=tapeSnap(op);if(scouted(op.id)&&t)return {lv:2,v:CMP_ROWS.map(([,g])=>g(t.a)),ago:now-t.abs};
  const bk=oppKnown(G,op.id),fv=bk&&bk.last&&bk.last.v;
  const src=t&&(!fv||t.abs>=bk.last.abs)?{v:CMP_ROWS.map(([,g])=>g(t.a)),abs:t.abs,k:"tape"}:fv?{v:fv,abs:bk.last.abs,k:"fight"}:null;
  if(src)return {lv:1,v:src.v.map(x=>[Math.max(1,Math.floor(x-1)),Math.min(20,Math.ceil(x+1))]),ago:now-src.abs,k:src.k};
  const r=mulberry32(stableHash(op.id)+(G.season||1)*101);
  return {lv:0,v:CMP_ROWS.map(([,g])=>{const x=g(op.a),c=x+(r()*3-1.5);return [Math.max(1,Math.floor(c-2)),Math.min(20,Math.ceil(c+2))];})};}
function oppIntel(op){const T=scouted(op.id)?tapeSnap(op):null,a=T?T.a:op.a; /* v1.91.80: as seen on the tape */const wp=[["パンチ",a.punch],["キック",a.kick],["ヒザ",a.knee],["ヒジ",a.elbow]].sort((x,y)=>y[1]-x[1]);
  const weak=[["guard","ガードが甘い · 頭狙いが効く"],["stamina","スタミナが少ない · ボディ狙いで削れる"],["foot","フットワークが遅い · ローキックでさらに鈍らせる"],["clinch","首相撲が弱い · 接近戦が有利"],["dur","打たれ弱い"]].sort((x,y)=>a[x[0]]-a[y[0]])[0];
  return {top:`${wp[0][0]} (${wp[0][1].toFixed(0)}）と${wp[1][0]} (${wp[1][1].toFixed(0)})`,weak:weak[1]};}
function h2hText(op){const h=G.h2h&&G.h2h[op.id];return h&&(h.w+h.l+h.d)?`対戦 ${h.w+h.l+h.d}回 · 勝ち ${h.w} 負け ${h.l}${h.d?` 引き分け ${h.d}`:""}`:"";}
// v1.35: trust finally does something you can see: corner orders land better, losses hurt less
const trustBonus=f=>f&&f.camp==="player"?clamp(((f.trust||0)-40)/1000,-.02,.04):0;
function trustText(f){const t=Math.round(f.trust||0),b=Math.round(trustBonus(f)*1000)/10;
  return `信頼 ${t}: ${b>0?`コーナーの指示をよく聞く。命中率 +${b}%`:b<0?`コーナーの指示にまだ迷いがある。命中率 ${b}%`:"コーナーの指示はふつうに聞く"}${t>=60?" · 負けても士気が下がりにくい":" · 60になると負けても落ち込まない"}`;}
function personaOf(op){return !op.canon&&typeof PERSONA!=="undefined"?PERSONA[op.name]:null;}
function oppMemoHTML(op,bk){const L=bk.last,dv=+(ovr(op.a)-L.ovr).toFixed(1);
  return `<div class="memo"><b>📒 ノート：${coachNm()}</b><span>対戦 ${bk.n}回 · 最後は${L.season} 第${L.wk}週 (${L.res==="W"?"勝ち":L.res==="L"?"負け":"引き分け"}${L.type?` ${esc(L.type)}`:""}）</span><span>当時の得意技：${attrName(L.top)} · 前回の対策：練習「${PRESETS[L.cp]?PRESETS[L.cp].name:"-"}"</span><span class="dim">${dv>=.8?`前回よりずっと仕上がっている`:dv>=.3?`前回より少し強くなっている`:"実力は前回と同じくらい"} · 古いデータ。新しい技があるかも</span></div>`;}
/* v1.91.80 (Man): Rin analyses the tape — a year of the opponent's numbers (recorded every 4 weeks, plus our last bout and the tape itself),
   what rose fastest, how her pace compares, and where she'll likely be on fight night. Needs the tape AND Rin in camp. */
const RH_ROWS=["総合力","パンチ","キック","ヒザ/ヒジ","ガード","タフさ"];
function rinSeries(op){const pts=[];for(const h of (G.oppHist&&G.oppHist[op.id])||[])pts.push([h[0],...h.slice(1).map(x=>x/10)]);
  const bk=oppKnown(G,op.id);if(bk&&bk.last&&bk.last.v)pts.push([bk.last.abs,bk.last.ovr,...bk.last.v]);
  const T=tapeSnap(op);if(T)pts.push([T.abs,...oppRow(T.a).map(x=>x/10)]);
  const m=new Map();for(const p of pts.sort((a,b)=>a[0]-b[0]))m.set(p[0],p);const T0=T?T.abs:gameWeek(G);return [...m.values()].filter(p=>p[0]<=T0&&p[0]>T0-52);}
function rinRead(op){const S=rinSeries(op);if(S.length<2)return {S,few:true};const a=S[0],z=S[S.length-1],span=Math.max(1,z[0]-a[0]),d=i=>z[i]-a[i];
  let all=0,n=0;for(const id in G.oppHist||{}){const H=G.oppHist[id];if(H.length>=2){all+=(H[H.length-1][1]-H[0][1])/10/Math.max(1,H[H.length-1][0]-H[0][0]);n++;}}
  const avg=n?all/n:0,pace=d(1)/span,rows=[2,3,4,5,6].map(i=>({i,dv:d(i)})).sort((x,y)=>y.dv-x.dv),top=rows[0];
  const x=tapeCtx(op.id),ahead=x?Math.max(0,x.week-G.week):0;return {S,span,pace,avg,top,ahead,proj:z[top.i]+(top.dv/span)*ahead,z};}
function rinGraphHTML(op){if(!rinIn()||!scouted(op.id))return "";const R=rinRead(op);
  if(R.few)return `<div class="rinbox"><b>📊 リンの映像分析</b><p>${esc(op.name)}の過去データはまだ少ないです。集め始めたばかりなので、1〜2か月すれば傾向がはっきりします</p></div>`;
  const S=R.S,W=300,H=86,x0=S[0][0],x1=S[S.length-1][0],idx=[1,R.top.i],vals=S.flatMap(p=>idx.map(i=>p[i])),lo=Math.floor(Math.min(...vals)-.5),hi=Math.ceil(Math.max(...vals)+.5);
  const X=w=>8+(x1>x0?(w-x0)/(x1-x0):1)*(W-16),Y=v=>H-8-(v-lo)/Math.max(1,hi-lo)*(H-16),line=(i,c,sw)=>`<polyline fill="none" stroke="${c}" stroke-width="${sw}" points="${S.map(p=>`${X(p[0]).toFixed(1)},${Y(p[i]).toFixed(1)}`).join(" ")}"/>${S.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[i]).toFixed(1)}" r="2.4" fill="${c}"/>`).join("")}`;
  const sp=R.pace>R.avg*1.4+.005?"同じ階級の平均より速い":R.pace<R.avg*.6?"平均より遅い":"平均くらい",nm=RH_ROWS[R.top.i-1],sg=v=>(v>=0?"+":"")+v.toFixed(1);
  const L=[`${R.span}週前の映像では総合力 ${sg(R.z[1]-S[0][1])}、伸び ${sp}`,R.top.dv>.3?`一番伸びているのは${nm} ${sg(R.top.dv)}`:"ここ最近はほとんど成長していません",
    R.ahead&&R.top.dv>.3?`このまま練習すると、試合当日（あと ${R.ahead}週）には ${nm}およそ ${R.proj.toFixed(1)}`:""].filter(Boolean);
  return `<div class="rinbox"><b>📊 リンの映像分析</b><svg viewBox="0 0 ${W} ${H}" class="rinsvg" role="img" aria-label="成長グラフ"><line x1="8" x2="${W-8}" y1="${H-8}" y2="${H-8}" stroke="rgba(255,255,255,.15)"/>${line(1,"#f5cf4f",2.4)}${line(R.top.i,"#6aa8ff",1.6)}</svg>
   <div class="rinleg"><span class="lg1">総合力</span><span class="lg2">${nm}</span><span class="mutt">${R.span}週 → 映像を見た日</span></div>${L.map(t=>`<p>${t}</p>`).join("")}</div>`;}
function intelHTML(op){const bk=oppKnown(G,op.id);if(!scouted(op.id))return `${bk?oppMemoHTML(op,bk):""}<div class="intel locked"><b>${bk?"古い情報。変わっているかも":"まだ一部しか見えていない"}</b><span class="ilk">正確な能力値 <i>???</i></span><span class="ilk">今の主武器 <i>???</i></span><span class="ilk">弱点 <i>???</i></span><span class="ilk">有利な作戦 <i>???</i></span><span>映像を見ると全部わかる${rinFree()?" · リンが3週に1回無料で見てくれる":""}</span><button class="btn sm gold" data-act="scout" data-v="${op.id}" ${G.cash<scoutCost(op.id)?"disabled":""}>${scoutLabel(op.id)}</button></div>${scoutCost(op.id)?`<small class="tquip">🎞️ テープ屋：「${tapeQuip(op.id)}"</small>`:""}`;
  const I=oppIntel(op),nt=bk&&bk.trick?`<span class="newtrick">⚠️ 新しい技：練習${attrName(bk.trick.k)}（前回の対戦後に追加）</span>`:bk&&topWeapon(op.a)!==bk.last.top?`<span class="newtrick">⚠️ 得意技が変わった：${attrName(bk.last.top)}→${attrName(topWeapon(op.a))}</span>`:"";return `<div class="intel"><b>${G.F.rin.camp==="player"?"リンの分析":"映像のデータ"}</b><span>得意技：${I.top}</span><span>弱点：${I.weak}</span>${nt}${bk?`<span class="dim">対戦 ${bk.n}回</span>`:""}</div>`;}
const BK_BIG={semi:1,final:1,tigerfin:1,region:1,beast:1,special:1,dm:1}; /* an ordinary bout does not need its tier spelled out on the card */
function offersHTML(){const mine=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week);
  return `${mine.length?`<section class="px card fcsec"><h3>決まった試合</h3><div class="list">${mine.map(b=>{const o=G.F[b.b],me=G.F[b.a];
     const v=verdictOf(adviseCached(me.id,o.id,b.rounds||3).bestRate,me,o);
     return `<div class="bookcard fc"><button class="fcinfo" data-act="consider" data-v="${b.id}" aria-label="データを見る：${esc(o.name)}">情報</button><div class="vsstage"><canvas width="150" height="150" data-sprite="${me.id}" data-mode="guard"></canvas><b class="vsx">VS</b><canvas width="150" height="150" data-sprite="${o.id}" data-mode="guard" data-flip="1"></canvas></div>
       <div class="bk-info"><div class="t">${esc(me.name)} vs ${esc(o.name)}</div><div class="bk-tags"><span class="pill ${b.week===G.week?"red":"gold"}">${b.week===G.week?"今週":`あと${b.week-G.week}週`}</span><span class="pill dtag ${v.c}">${v.t}</span>${flavChips(b)}</div>
       <div class="fcm">${b.win?`<b>${fmt(b.lose)}</b><b class="goldt">勝てば+${fmt(b.win-b.lose)}</b>`:""}${b.title||BK_BIG[b.tier]?`<span class="fcsp">${b.title||(b.tierName||TIER[b.tier].name)}</span>`:""}</div></div><div class="bk-btns">${b.planSet?`<button class="btn sm done" data-act="fplan" data-id="${b.id}">✓ 作戦：${PLANS[b.plan||"balanced"].name}</button>`:`<button class="btn sm red" data-act="fplan" data-id="${b.id}">試合プランを立てる</button>`}${scouted(o.id)?`<button class="btn sm done" disabled>${G.F.rin.camp==="player"?"✓ リン分析済み":"✓ 映像チェック済み"}</button>`:`<button class="btn sm gold" data-act="scout" data-v="${o.id}" ${G.cash<scoutCost(o.id)?"disabled":""}>${scoutLabel(o.id)}</button>`}</div>${scouted(o.id)?"":plScout()}</div>`;}).join("")}</div></section>`:""}
   ${dmCardHTML()}<section class="px card fcsec"><div class="card-h"><h3>今週のオファー</h3>${G.losses&&G.losses.length?`<button class="btn sm" data-act="lossrev">敗戦を振り返る</button>`:""}</div><div class="list">${
     [...G.offers].sort((x,y)=>(y.first?2:y.rv||y.beast||y.hard||y.tier==="special"?1:0)-(x.first?2:x.rv||x.beast||x.hard||x.tier==="special"?1:0)).map(o=>{const op=G.F[o.b],me=G.F[o.a];const A=adviseCached(o.a,o.b,o.rounds||3);const v=verdictOf(A.bestRate,me,op);
       const sp=o.first?["rv","お寺祭りのエキシビション · 今週末に試合"]:o.xlp?["rv",o.b==="pailin"?"パイリンからの度胸試しの挑戦状":"バイヨックからの度胸試しの挑戦状"]:o.by?["rv","バイヨックからのリベンジの手紙"]:o.pc?["rv","ペッチャラーからの挑戦状"]:o.rv?["rv","リベンジマッチ · 県じゅうが注目"]:o.beast?["beast",QK[o.beast].grp==="rooster"?"珍試合 · 人間対闘鶏":"珍試合 · ムエタイ版・牛倒し"]:o.tier==="special"?["sp","階級無差別スペシャルマッチ"]:o.rm?["hard",`雪辱戦 · 前に負けた相手${G.F[o.a]?G.F[o.a].name:""}`]:o.hard?["hard","格上に挑戦 · ファイトマネー×1.5"]:o.fair?["fair",o.cross?"お寺祭り · 階級を超えたスター！":"お寺祭りの試合 · 順位に影響なし"]:null;
       const cf=o.status==="conflict",gap=effGap(G,me,op);
       return `<div class="item offer fc ${v.c} ${sp?"spx "+sp[0]:""}"><button class="oxbtn" data-act="declo" data-v="${o.id}" aria-label="このオファーを断る">✕</button>${faceImg(op,"sm")}
       <div class="bk-info"><div class="t">${esc(me.name)} vs ${esc(op.name)}</div><div class="bk-tags"><span class="pill ${o.week===G.week?"red":"gold"}">${o.week===G.week?"今週":`あと${o.week-G.week}週`}</span><span class="pill dtag ${v.c}">${v.t}</span>${gap>.4?`<span class="pill gold">★ボーナス</span>`:""}${flavChips(o)}</div>
       <div class="fcm"><b>${fmt(o.lose)}</b><b class="goldt">勝てば+${fmt(o.win-o.lose)}</b><span class="${sp?"fcsp":""}">${sp?sp[1]:(o.tierName||TIER[o.tier].name)}</span></div>${cf?`<div class="fcw">${esc(o.reason)}</div>`:""}</div>
       <div class="obtns3 bk-btns"><button class="btn sm" data-act="consider" data-v="${o.id}">相手のデータを見る</button><button class="btn sm gold" data-act="accept" data-v="${o.id}" ${cf?"disabled":""}>受ける</button></div></div>`;}).join("")||`<p class="lead">${G.bookings.length?"試合を受けた。新しいオファーは来週届く":G.declAbs===gameWeek(G)&&G.week<50?"オファーは断った。新しいオファーは来週届く":"オファーなし（ケガ、またはシーズン終了）"}</p>`}</div></section>${typeof plPvpRow==="function"?plPvpRow():""}`;}
// v1.84: career tier chips
const tierIc=t=>t.ic||`<i class="pxcrown" aria-hidden="true"></i>`; /* v1.91.217: the top tier wears a pixel crown, not an emoji */
function tierChip(f,full){const t=tierOf(f);return full?`<span class="tchip t-${t.k}">${tierIc(t)} <b>${t.n}</b></span>`:`<span class="tchip sm t-${t.k}" title="${t.n}" aria-label="ランク ${t.n}">${tierIc(t)}</span>`;}
function tierYearNote(f){if(!G.tierStart||G.tierStart.season!==(G.season||1))snapTiers(G);const k=G.tierStart.t[f.id];if(!k)return "";const t=tierOf(f),a=TIER_BY[k];
  return a.k===t.k?"":`<span class="meta">年初 ${tierIc(a)} ${a.n} → <b class="${t.i>a.i?"goldt":"mutt"}">${tierIc(t)} ${t.n}</b></span>`;}
function careerHTML(d){const list=Object.values(G.F).filter(f=>f.div===d&&f.camp!=="free"&&f.camp!=="quest").sort((x,y)=>ratingOf(y)-ratingOf(x));
  const mv=tierMoves(G).filter(m=>m.f.div===d);if(!G.tierStart||G.tierStart.season!==(G.season||1))snapTiers(G);
  return `${mv.length?`<div class="tmoves"><div class="ann-h">今年の動き</div>${mv.slice(0,8).map(m=>`<div class="tmv ${m.f.camp==="player"?"me":""}">${faceImg(m.f,"sm")}<b>${esc(m.f.name)}</b><span class="meta">${tierIc(m.from)} ${m.from.n}</span><span class="${m.up?"goldt":"mutt"}">${m.up?"▲":"▼"}</span>${tierChip(m.f,1)}</div>`).join("")}</div>`:`<p class="meta">今年はまだ誰もランクが変わっていない</p>`}
   <div class="tbl-wrap"><table><thead><tr><th>#</th><th>ランク</th><th>選手</th><th>レート</th><th>今年</th></tr></thead><tbody>
   ${list.map((f,i)=>{const k=G.tierStart.t[f.id],t=tierOf(f),dd=k?t.i-TIER_BY[k].i:0;return `<tr class="${f.camp==="player"?"me":f.camp==="rival"?"rival":""}"><td class="num">${i+1}</td><td>${tierChip(f,1)}</td><td>${esc(f.name)}</td><td class="num"><b>${ratingOf(f)}</b></td><td>${dd>0?'<span class="goldt">▲</span>':dd<0?'<span class="mutt">▼</span>':k?"":"<span class=\"meta\">新</span>"}</td></tr>`;}).join("")}
   </tbody></table></div>
   <p class="meta tlegend">${TIERS.map(t=>`${tierIc(t)} ${t.n} ${t.min||""}${t.min?"+":""}`).join(" · ")}</p>
   <p class="meta">レートは記録に残る試合ごとに上下する。格上に勝つと大きく、格下に勝つと少しだけ上がる。準決勝と決勝はいつもより影響が大きい</p>`;}
// v1.85: card detail page — rarity, copies, a teaser line, read the story or break spare copies into stardust
function cardBlurb(C){if(C.blurb)return C.blurb;const st=(C.steps||[]).find(x=>x&&typeof x.t==="string"&&x.n!=="nar")||(C.steps||[]).find(x=>x&&typeof x.t==="string");if(!st)return "";const t=st.t;return t.length>72?t.slice(0,70)+"…":t;}
/* v1.87: some cards continue another card's story — once both are owned, the card page links them */
const CARD_SEQ={h_mali:"g_mali_sr",h_rin:"g_rin_sr",h_fah:"g_fah_sr",g_mali_ssr:"h_mali",g_ploy_ssr:"g_ploy_sr",g_kati_ssr:"g_kati_sr"};
function cardLinkHTML(id){const own=G.cards||{},out=[];const pv=CARD_SEQ[id];if(pv&&own[pv]&&CARDS[pv])out.push(`↩ 前のお話：<button class="clinkb" data-act="cardinfo" data-v="${pv}">${esc(CARDS[pv].t)}</button>`);
  Object.keys(CARD_SEQ).filter(k=>CARD_SEQ[k]===id&&own[k]&&CARDS[k]).forEach(k=>out.push(`↪ 続きのお話：<button class="clinkb" data-act="cardinfo" data-v="${k}">${esc(CARDS[k].t)}</button>`));
  return out.length?`<p class="clink">${out.join("<br>")}</p>`:"";}
// v1.87.2: the album keeps its scroll position when a card or the gacha is opened from it and closed again
/* v1.91.29x (Man): the boxes sit in one compact strip (event boxes first), with a filter by card set under it */
/* v1.91.629 (Benz 28): the album holds cards only; the machines live on their own page (XMODAL.gboxes, plain.js). albBoxesHTML(1) = the machines, albBoxesHTML() = the album's filter */
/* v1.91.629 (Man, 1 Jan 2027: "taller, with a picture, told apart at a glance — more machines are coming"): one wide banner a machine: its own girls, its own colour.
   A new machine = a line in tools/gbanner.py (draws a/gban_<box>.webp), a line here [colour of the price button, its darker edge], and a tile() below */
/* third value = a festival machine: it glows, and snow (falls) or lanterns (rise) drift over it (Man: "festival machines should stand out with an effect") */
const GB_BAN={n:["#ffd65c","#a8741a"],xmas:["#ffffff","#9fb8a8","snow"],loy:["#ffbe5a","#a8641a","lamp"],four:["#fff4c4","#a8741a"]};
function albBoxesHTML(boxes){const P=f=>{const A=Object.keys(CARDS).filter(k=>f(CARDS[k])&&cardOpen(G,k));return [A.filter(k=>(G.cards||{})[k]).length,A.length];};const T=[];
  const tile=(box,name,l1,own,btn,soon)=>{const B=GB_BAN[box]||GB_BAN.n;const fx=!soon&&B[2];return `<button class="gbban${soon?" soon":""}${fx?" fest":""}" ${soon?"disabled":`data-act="gopen" data-v="${box}"`} style="--g1:${B[0]};--g2:${B[1]};background-image:url(${ASSET}gban_${GB_BAN[box]?box:"n"}.webp)">${fx?`<span class="gbp ${fx}" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="--x:${(i*37+11)%100}%;--s:${[3,4,6,3,5][i%5]}px;--t:${(3.4+(i*7%5)*.7).toFixed(1)}s;--d:-${(i*1.13%5).toFixed(2)}s"></i>`).join("")}</span>`:""}<b>${name}</b>${l1||own?`<small>${l1}${l1&&own?" · ":""}${own?`${own[0]}/${own[1]}`:""}</small>`:""}${own?`<u><i style="width:${own[1]?own[0]/own[1]*100:0}%"></i></u>`:""}<em>${btn}</em></button>`;};
  if(typeof xmasOn==="function"&&xmasOn()){const [o,a]=P(C=>C.xg),fr=G.xmasFree||0;T.push(tile("xmas","クリスマスガチャ","1月4日まで",[o,a],fr?`無料 ${fr}`:`引く ${XG_COST}✦`));}
  else if(typeof xmasSoon==="function"&&xmasSoon())T.push(tile("xmas","クリスマスガチャ","",null,"🔒 12月4日開始",1));
  if(typeof loyFest==="function"&&loyFest()){const [o,a]=P(C=>C.lg);T.push(tile("loy","ロイクラトンガチャ",`終了 ${dayTxt(LOY_FEST.to)}`,[o,a],`引く ${LG_COST}✦`));}
  else if(typeof loySoon==="function"&&loySoon())T.push(tile("loy","ロイクラトンガチャ","",null,`🔒 開始 ${dayTxt(LOY_FEST.from)}`,1));
  if(G.region&&typeof g4On==="function"){if(g4On(G)){const L=g4Pool(G);T.push(tile("four","四地方ガチャ","",[L.filter(k=>(G.cards||{})[k]).length,L.length],`引く ${GACHA_COST}✦`));}else T.push(tile("four","四地方ガチャ","最初の地方王者に勝つと開きます",null,"🔒",1));} /* v1.91.569 (Man): opens with the first regional cup */
  {const [o,a]=P(C=>C.g&&!C.lg&&!C.xg);T.push(tile("n","シリチャイジム","ふつう",[o,a],`引く ${GACHA_COST}✦`));}
  const has=f=>Object.keys(CARDS).some(k=>f(CARDS[k])&&cardOpen(G,k)&&((G.cards||{})[k]||UI.albAll)),F=[["all","すべて"],["n","ふつう"]].concat(has(C=>C.lg)?[["loy","ロイクラトン"]]:[]).concat(has(C=>C.xg)?[["xmas","クリスマス"]]:[]).concat(G.region&&has(C=>C.g4)?[["four","四地方"]]:[]),AF=UI.albF||"all";
  if(boxes)return `<div class="gbtiles">${T.join("")}</div>`;return `${F.length>2?`<div class="albf" role="tablist">${F.map(([k,n])=>`<button class="${AF===k?"on":""}" role="tab" aria-selected="${AF===k}" data-act="albf" data-v="${k}">${n}</button>`).join("")}</div>`:""}`;}
/* v1.91.629: one count for the People button and the album (the button used to count cards that cannot be found yet), and the normal machine counts only what is in it */
function cardCount(){const o=G.cards||{};return [Object.keys(o).filter(k=>CARDS[k]).length,Object.keys(CARDS).filter(k=>cardOpen(G,k)&&(!CARDS[k].rg||G.region)&&(!CARDS[k].xl||xlShow(G,CARDS[k].c))).length];}
/* a card that comes from a machine: which one, if it is open now */
function cardBoxNow(C){if(!C||G.casual)return null;if(C.lg)return typeof loyFest==="function"&&loyFest()?"loy":null;if(C.xg)return typeof xmasOn==="function"&&xmasOn()?"xmas":null;if(C.g4)return typeof g4On==="function"&&g4On(G)?"four":null;return C.g?"n":null;}
function albKeep(){try{const o=document.querySelector(".overlay");if(UI.modal&&UI.modal.type==="album"&&o)UI.albY=o.scrollTop;}catch(e){}}
function albRestore(){const y=UI.albY||0;if(!y)return;const go=()=>{const o=document.querySelector(".overlay");if(o)o.scrollTop=y;};go();requestAnimationFrame(go);}
function cardArtPanel(id){const A=cardArtOf(id);if(!A)return "";const o=(G.cards||{})[id]||{},w=(G.cardArt||{})[id]||0,open2=art2Open(id,o);
  if(!art1Open(id,o))return `<div class="cdart"><div class="cdartrow"><button class="cdartimg lock" data-act="cardplay" data-v="${id}"><img src="${ASSET}${cardArtFile(A.f)}" alt="" aria-hidden="true"><b>🔒</b><span>カードのお話を読むと絵が解放されます</span></button></div></div>`;
  const lab=w===2&&open2?"秘密の絵":w?"スペシャル絵":"立ち絵";
  return `<div class="cdart"><div class="cdartrow"><button class="cdartimg" data-act="cardart" data-v="${id}" aria-label="絵を全画面で見る"><img src="${ASSET}${cardArtFile(A.f)}" alt="" loading="lazy"><span>🔍 スペシャル絵</span></button>
    ${A.f2?(open2?`<button class="cdartimg s2" data-act="cardart2" data-v="${id}" aria-label="秘密の絵を見る"><img src="${ASSET}${cardArtFile(A.f2)}" alt="" loading="lazy"><span>✦ 秘密の絵</span></button>`:`<div class="cdartimg lock"><b>🔒</b><span>秘密の絵 · ${art2Hint(id,o)}</span></div>`):""}</div>
    <button class="btn sm ${w?"gold":""}" data-act="cardface" data-v="${id}">カード面：${lab} ⟳</button></div>`;}
/* v1.91.249: Kru Daeng has cards too but is not a fighter */
const cardWho=c=>c==="coach"?coachNm():c==="prov"?"県チャンピオン":c==="tani"?"ナーン・ターニー":G.F[c]?G.F[c].name:"";
function cardInfoHTML(id){const C=CARDS[id];if(!C)return "";const o=(G.cards||{})[id],R=CARD_R[C.r],who=C.who||cardWho(C.c),src=C.lg?"ロイクラトンガチャ（お祭り期間）":C.xg?"クリスマスガチャ（お祭り期間）":C.g?"カードガチャ":`${C.hint||"ストーリーを進めていく"}`;
  if(!o)return `<h2>未入手のカード</h2><div class="cdet" style="--rc:#77747d"><div class="ccard big lock" data-rarity="${C.r}">${cardArtHTML(C,true)}<span class="tstar">${"★".repeat(R.s)}</span><b>???</b><small>${C.r}</small></div>
    <div class="cdinfo"><div class="cdtop"><span class="pill">${C.r} ${"★".repeat(R.s)}</span><span class="meta">${esc(who)}</span></div><p class="meta"><b>入手方法：</b> ${esc(src)}</p></div></div>
    <div class="mfoot roadbtns">${cardBoxNow(C)?`<button class="btn" data-act="album">‹ アルバムに戻る</button><button class="btn gold" data-act="gopen" data-v="${cardBoxNow(C)}">🎰 このガチャへ</button>`:`<button class="btn primary" data-act="album">‹ アルバムに戻る</button>`}</div>`;
  const sp=o.spare||0,per=DUST_OF[C.r],fresh=cardFresh(id,o),lv=o.lv||1,up=cardCanUp(id,o),fx=UI.cardFx===id,solo=!cardBox(C)&&!sp;UI.cardFx=null;
  return `<h2>${esc(C.t)}</h2><div class="cdet" style="--rc:${R.c}"><div class="ccard big ${fx?"lvfx":""}" data-rarity="${C.r}" style="--rc:${R.c}">${cardArtHTML(C)}<span class="tstar">${"★".repeat(R.s)}</span><b>${esc(C.t)}</b><small>${C.r} · Lv.${lv}</small></div>
    <div class="cdinfo"><div class="cdtop"><span class="pill" style="box-shadow:inset 0 0 0 2px ${R.c};color:${R.c}">${C.r} ${"★".repeat(R.s)}</span><span class="meta">${esc(who)}</span>${fresh&&o.seen?"<span class=\"cnew\">✦ 今回のアップデートで追加</span>":""}</div>
    ${cardBlurb(C)?`<p class="cblurb">“${esc(cardBlurb(C))}”</p>`:""}${cardLinkHTML(id)}${cardArtPanel(id)}
    <div class="kv-row"><span>カードのレベル</span><b>${"◆".repeat(lv)}${"◇".repeat(CARD_MAX_LV-lv)} Lv.${lv}/${CARD_MAX_LV}</b></div>${solo?"":`<div class="kv-row"><span>入手した合計</span><b>${o.n||1}枚</b></div><div class="kv-row"><span>持っているダブり</span><b>${sp} 枚</b></div>`}
    ${C.lv2?`<div class="cdlv"><span class="${lv>=2?"on":""}">${lv>=2?"✓":"🔒"} ◆◆ Lv.2 · エピローグ</span><span class="${lv>=3?"on":""}">${lv>=3?"✓":"🔒"} ◆◆◆ Lv.3 · 特別シーン「${esc(C.lv3t||"")}"${C.mg?" + ミニゲーム":""}</span></div>`:""}
    <p class="meta">入手元：${esc(src)}</p>${solo?"":`<p class="meta">ダブりはカードのレベル上げに使う（最大 Lv.${CARD_MAX_LV}${G.F[C.c]?` · 親密度：${esc(who)}はレベルごとに上がる`:""}）か、1枚 ✦ ${per}</p>`}</div></div>
    <div class="cdacts"><button class="btn primary cdread" data-act="cardplay" data-v="${id}">お話を見る${lv>=2&&C.lv2?" + エピローグ":""} ▸</button>
     ${C.lv3?`<button class="btn gold cdsp" data-act="cardspecial" data-v="${id}" ${lv>=3?"":"disabled"}>${lv>=3?`✦ 特別シーン：${esc(C.lv3t||"")}${(o.lvSeen||1)<3?" · 新":""}`:`🔒 特別シーンはLv.3で解放`}</button>`:""}
     ${C.mg&&lv>=3?`<button class="btn cdmg" data-act="cardmg" data-v="${id}">${(MG_MODES[C.mg]||{}).icon||"🥁"} ミニゲーム：${esc(C.mgt||"")}<small>${o.mgDone?`前回の評価 ${o.mgGrade||"-"} · いつでも練習できる`:"初回プレイで星のかけら"}</small></button>`:""}
     ${solo?`<p class="cdage">${lv<CARD_MAX_LV?`Lv.${lv+1}に自動で上がるまで、あと ${cardAgeLeft(G,o)}週`:"◆ 最大レベル"}</p>`:`<div class="cdsub">${lv<CARD_MAX_LV?`<button class="btn" data-act="cardup" data-v="${id}" ${up?"":"disabled"}>⬆ Lv.${lv+1}<small>${up?"ダブり1枚使用":"ダブりが必要"}</small></button>`:`<button class="btn" disabled>◆ 最大レベル<small>Lv.${CARD_MAX_LV}</small></button>`}<button class="btn" data-act="carddust" data-v="${id}" data-n="1" ${sp?"":"disabled"}>1枚分解<small>+✦${per}</small></button></div>`}<button class="btn ghost cdback" data-act="album">‹ アルバムに戻る</button></div>`;}
function rankHTML(){const st=stageOf(G.week),cut=st==="local"?4:st==="district"?4:0,d=UI.rdiv;const rows=standings(G,d);const mv=(G.rankMove&&G.rankMove[d])||{};
  const rseg=v=>`<div class="seg sm"><button data-act="rview" data-v="season" aria-pressed="${v==="season"}">今シーズンの順位</button>${plRk("camps")?`<button data-act="rview" data-v="camps" aria-pressed="${v==="camps"}">ジム順位</button>`:""}${plRk("career")?`<button data-act="rview" data-v="career" aria-pressed="${v==="career"}">選手ランク</button>`:""}</div>`;
  if(UI.rview==="camps"&&plRk("camps"))return campRankHTML(rseg("camps"));
  if(UI.rview==="career"&&plRk("career"))return `<section class="px card"><div class="card-h rkbar">${rseg("career")}<div class="seg sm rdiv"><button data-act="rdiv" data-v="A" aria-pressed="${d==="A"}">Aクラス</button><button data-act="rdiv" data-v="B" aria-pressed="${d==="B"}">Bクラス</button></div></div>${careerHTML(d)}</section>`;
  return `<section class="px card">${plRkMe(d,rows,cut)}${plRk("camps")||plRk("div")?`<div class="card-h rkbar">${plRk("camps")?rseg("season"):""}${plRk("div")?`<div class="seg sm rdiv"><button data-act="rdiv" data-v="A" aria-pressed="${d==="A"}">Aクラス</button><button data-act="rdiv" data-v="B" aria-pressed="${d==="B"}">B級</button></div>`:""}</div>`:""}<div class="card-h">${G.champ[d]?`<span class="pill gold">チャンピオン：${esc(G.F[G.champ[d]].name)}</span>`:""}</div>
   <div class="rkhelp"><p class="meta">${st==="local"?"上位4人（金のライン以上）が郡大会へ · 締め切りは20週目":st==="district"?"上位4人（金のライン以上）が県大会準決勝へ · 締め切りは40週目":"準決勝は44週目 · 決勝は49週目"} · 勝ちは3pt、引き分けは1pt</p><button class="btn sm" data-act="rankhelp">順位で何が変わる？</button></div>
   ${st==="final"||st==="off"?`<p class="meta">準決勝（44週目）：${(()=>{const t=(G.semis||{})[d]||[];return t.length===4?`<b>${esc(G.F[t[0]].name)}</b> vs <b>${esc(G.F[t[3]].name)}</b> · <b>${esc(G.F[t[1]].name)}</b> vs <b>${esc(G.F[t[2]].name)}</b>`:"—";})()}<br>決勝（49週目）：${G.finalists[d].map(id=>`<b>${esc(G.F[id].name)}</b>`).join(" vs ")||"準決勝の結果待ち"}</p>`:""}
   <div class="tbl-wrap"><table><thead><tr><th>#</th><th></th><th>選手</th><th>pt</th><th>勝-敗</th><th>調子</th></tr></thead><tbody>
   ${rows.map((r,i)=>`<tr class="${r.f.camp==="player"?"me":r.f.camp==="rival"?"rival":""} ${cut&&i<cut?"zone":""} ${cut&&i===cut-1?"zcut":""}"><td class="num">${i+1}</td><td>${moveIcon(mv[r.id])}</td><td class="rnm">${tierChip(r.f)} ${esc(r.f.name)}</td><td class="num"><b>${r.pts}</b></td><td class="num nw">${r.w}-${r.l}${r.d?`<small>-${r.d}</small>`:""}</td><td>${formHTML(r.f)}</td></tr>`).join("")}
   </tbody></table></div></section>${seasonChartHTML()}`;}

/* v1.91.227 (Man): Fah and Ploy only move over through the relationship route — show how close she is in four steps, with a hint that never gives the numbers */
function joinMeter(f){if(!f||f.camp!=="rival"||!["fah","ploy"].includes(f.id)||typeof fahRival!=="function")return null;const S=G.season||1,b=f.bond||0;
  if(f.id==="fah"){const tr=!!G.seen.fah_trainer,wait=absWeek(G)<((G.flags||{}).fahRetry||0);let n=1,h=S<2?"ファーはまだ黄金虎ジムに忠実だ。来年は何か変わるかも":"最近ファーは自分のジムに飽きてるみたいだ。よく話しかけてみよう";
    if(tr){n=2;h="ファーがこっそりうちに練習に来ることが増えた。もう少し仲良くなれば、何か話してくれるかも";}
    if(tr&&b>=40){n=3;h=wait?"ファーはうちのジムの準備が整うのを待っている。お金を用意しておくのを忘れずに":G.week<10?"ファーが話したいことがあるらしい。年明けの後になりそうだ":"ファーがもうすぐ来そうだ。お金を用意しておこう";}
    return {n,h};}
  const beat=ployBeaten(G),v=(G.flags||{}).ployV||0;let n=1,h="プロイが認めるのは、リングで自分に勝った相手だけ";
  if(beat){n=2;h=ployWins(G)>=2?"プロイがうちのジムを認め始めた。もっと仲良くなるか、もう一度リングで勝とう":"あの敗北で、プロイはうちのジムを見直し始めた。もっと仲良くなるか、もう一度リングで勝とう";}
  if(beat&&(b>=60||ployWins(G)>=3)){h=ployOpen(G)?"プロイに何かが起きようとしている…":"プロイの心が開き始めた。でも、もう少し時間がかかりそうだ";n=ployOpen(G)?3:2;}
  if(v>=1){n=3;h=v>=3?"プロイが大事なことを伝えに来そうだ":"療養中のプロイにたくさん会いに行ってあげて";}
  if(v>=3)n=4;return {n,h};}
function joinMeterHTML(f){const m=joinMeter(f);if(!m)return "";
  return `<div class="jmeter" title="${esc(m.h)}"><span class="jm-l">ジムに来たい気持ち</span><span class="jm-b" role="img" aria-label="${m.n} / 4">${[1,2,3,4].map(i=>`<i class="${i<=m.n?"on":""}"></i>`).join("")}</span><small>${esc(m.h)}</small></div>`;}
/* v1.91.221 (Man): district camp table + village news history */
function campRankHTML(seg){const T=campTable(G),R=G.campRk||{},prev=R.prev||{},me=T.findIndex(c=>c.me);
  const show=T.slice(0,10);if(me>=10)show.push(T[me]);
  const mv=(c,i)=>{const p=prev[c.gym];return p?moveIcon(p-(i+1)):moveIcon(0);};
  const VN=(G.vnews||[]).slice(0,6);
  return `<section class="px card"><div class="card-h">${seg}</div>
   <div class="rkhelp"><p class="meta">郡内のムエタイジムを、今シーズンの所属選手全員の合計ptで並べたもの · 矢印は先月との比較</p>${clCut(G)?`<p class="meta warnt">ジム ${esc(clCut(G).gym)}が割引コースを開催中。あと ${clCut(G).until-gameWeek(G)}週${clCut(G).resp==="match"?" · うちも月謝を下げて対抗中":clCut(G).resp==="promo"?" · うちのキャンペーンで生徒をつなぎ止めた":" · 新しい入門者が減っている"}</p>`:""}</div>
   <div class="tbl-wrap"><table class="camptbl"><thead><tr><th>#</th><th></th><th>ジム</th><th>pt</th><th>勝-敗-分</th></tr></thead><tbody>
   ${show.map(c=>{const i=T.indexOf(c);return `<tr class="${c.me?"me":c.rival?"rival":""}"><td class="num">${i+1}</td><td>${mv(c,i)}</td><td><b>${esc(c.gym)}</b>${(G.cl&&G.cl.ally&&G.cl.ally[c.gym])==="friend"?` <span class="pill sm" title="友好ジム。生徒をうちに送ってくれる">友好ジム</span>`:(G.cl&&G.cl.ally&&G.cl.ally[c.gym])==="foe"?` <span class="pill sm red" title="黄金虎ジムと手を組んでいる">黄金虎派</span>`:""}<small class="cmeta">選手 ${c.n}${c.star?` · 注目選手 ${esc(String(c.star.name).split(" ")[0])}`:""}</small></td><td class="num"><b>${c.pts}</b></td><td class="num wld">${c.w}-${c.l}-${c.d}</td></tr>`;}).join("")}
   </tbody></table></div></section>
   <section class="px card vnews"><h3>📢 地区ニュース</h3>${VN.length?`<ul class="vnlist">${VN.map(x=>`<li><small>第${((x.abs-1)%52)+1}週${Math.floor((x.abs-1)/52)+1!==(G.season||1)?` · 昨年`:""}</small> ${esc(x.t)}</li>`).join("")}</ul>`:`<p class="meta">まだ静か。そのうちチャムノン村長が何か発表するだろう</p>`}</section>${fanWallHTML()}`;}
/* v1.91.257: the fan wall — names from the Discord community (weekly activity winners and the most active members who said yes) */
function fanWallHTML(){const W=typeof FANS!=="undefined"&&FANS&&Array.isArray(FANS.wall)?FANS.wall.filter(x=>x&&x.n).slice(0,40):[];if(!W.length)return "";
  return `<section class="px card fanwall"><h3>🧱 ジムのファンウォール</h3><p class="meta">バイヨックが壁の右隅を、まだ来ていない人のために空けておいた。いまはDiscordのファンの名前でいっぱいだ</p><ul class="fwlist">${W.map(x=>`<li><b>${esc(x.n)}</b>${x.why==="win"?"<small>クルー・デーンのイベント優勝</small>":x.why==="chat"?"<small>雑談ルームの常連</small>":""}</li>`).join("")}</ul></section>`;}
function peopleHTML(){const rgP=typeof REGION!=="undefined"&&REGION.peopleIds&&G.region?(REGION.bondSync(G),REGION.peopleIds(G)):[];const xlP=typeof XL_IDS!=="undefined"?XL_IDS.filter(id=>xlOn(G,id)).map(id=>G.F[id]):[];const met=[...CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.met),...rgP.map(id=>G.F[id]).filter(Boolean),...xlP];const xl=f=>typeof xlIs==="function"&&xlIs(f.id),rgc=f=>!CANON_IDS.includes(f.id)&&!xl(f),out=f=>rgc(f)&&f.camp!=="player"; /* v1.91.122: Baiyok and Pailin join the list once they open up */ /* v1.91.30 (Man): regional champions you know and can chat with are in the Characters tab — at her own camp until she moves in */
  const hg=typeof featOn!=="function"||featOn("hang");
  return `<div class="card-h">${hg?`<p class="meta">一緒に過ごせるのは週に1人 · 仲良くなると、ときどき向こうからチャットが来る</p>`:""}${typeof featOn!=="function"||featOn("cards")?`<button class="btn sm albbtn" data-act="album">🃏 カードアルバム ${cardCount().join("/")}${Object.entries(G.cards||{}).some(([k,c])=>cardFresh(k,c)||cardCanUp(k,c))?'<i class="ndot"></i>':""}${typeof featTag==="function"?featTag("cards"):""}</button><button class="btn sm gold albbtn" data-act="gboxes">🎰 ガチャ <b class="num">✦${G.dust||0}</b></button>`:""}${!hg?"":G.freeUsed?"<span class=\"pill\">自由時間：使用済み</span>":"<span class=\"pill gold\">自由時間：残り1</span>"}</div>
   <div class="plist">${met.map(f=>`<section class="px pcard"><button class="pthumb" data-act="fighter" data-id="${f.id}" data-v="${G.newLook&&G.newLook[f.id]&&f.camp==="player"&&f.canon&&KIT_MASK[f.id]?"look":"rel"}" aria-label="プロフィールを見る：${esc(f.name)}"><img src="${pCardSrc(f)}" alt="" loading="lazy">${G.newLook&&G.newLook[f.id]?"<i class=\"tdot2 nlk\" aria-label=\"新しい服あり\"></i>":""}${typeof rsBadge==="function"?rsBadge(G,f.id):""}</button>
     <div class="pbody"><div class="pnm"><b class="nm">${esc(f.name)}</b><span class="meta">${xl(f)?xlCamp(G,f):f.camp==="player"?(G&&G.casual&&G.casual.camp||"シリチャイジム"):out(f)?esc(REGION.campOf(f.id)):f.camp==="rival"&&!f.indie?"黄金虎":"フリー"}${relTag(G,f)}</span></div>${hearts(f.bond,f)}${joinMeterHTML(f)}
      <div class="pbtns">${typeof featOn==="function"&&!featOn("hang")?"":`<button class="btn sm primary" data-act="${xl(f)?"xhang":rgc(f)?"rghang":"hang"}" data-id="${f.id}" data-v="${f.id}" ${out(f)||G.freeUsed||isAway(G,f.id)?"disabled":""}>${out(f)?"彼女の地方に行くと会える":isAway(G,f.id)?"不在":"一緒に過ごす"}</button>`}${typeof featOn!=="function"||featOn("gift")?`<button class="btn sm gold giftb" data-act="giftpick" data-id="${f.id}" ${out(f)||f.giftWeek===gameWeek(G)||isAway(G,f.id)?"disabled":""}>${PIX.gift}<span>${f.giftWeek===gameWeek(G)?"渡した":"プレゼント"}</span>${typeof featTag==="function"?featTag("gift"):""}</button>`:""}<button class="btn sm chatb${(rgc(f)?G.chatIn&&G.chatIn[f.id]:canChat(f))||canChatTell(f)?"":" dim"}" data-act="${rgc(f)?"rgchat":"chat"}" data-id="${f.id}" data-v="${f.id}" ${rgc(f)?(G.chatIn&&G.chatIn[f.id]||canChatTell(f)?"":"disabled"):canChat(f)||canChatLov(f)||canChatTell(f)?"":"disabled"}>${(nw=>`${CHAT_PX}<span>${nw?"新着チャット":"チャット"}</span>${nw?'<i class="dot"></i><span class="twk" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>':""}`)(rgc(f)?!!(G.chatIn&&G.chatIn[f.id]):canChat(f))}</button>${rgc(f)&&REGION.isLovC&&REGION.isLovC(G,f.id)?`<button class="btn sm" data-act="rgbreak" data-v="${f.id}">別れる</button>`:""}${xl(f)&&xlLov(G,f.id)?`<button class="btn sm" data-act="xbreak" data-v="${f.id}">別れる</button>`:""}</div></div></section>`).join("")}</div>`;}
function hangHTML(id){const f=G.F[id],hlv=heartLv(f).lv;const pref=k=>f.know["act_"+k]==="like"?"<i class=\"likeb\">好き</i>":f.know["act_"+k]==="dislike"?"<i class=\"disb\">苦手</i>":"";
  return `<h2>一緒に過ごす：${esc(f.name)}</h2><p class="meta">一緒に行きたい場所を選ぼう</p><div class="acts">${typeof hospDue==="function"&&hospDue(G,f.id)?`<button class="actbtn hspot" data-act="hosp" data-id="${f.id}" ${G.freeUsed?"disabled":""}><b>病院にお見舞い</b><small>ケガはあと ${f.injury}週 · 無料</small></button>`:""}${Object.entries(ACTIVITIES).filter(([k,a])=>(!a.campOnly||f.camp==="player")&&(!a.heart||hlv>=10)).map(([k,a])=>{const lock=a.heart&&hlv<a.heart;return `<button class="actbtn${lock?" lockd":a.heart?" hspot":""}" data-act="date" data-id="${f.id}" data-v="${k}" ${lock||G.freeUsed||(a.cost>0&&G.cash<a.cost)?"disabled":""}><b>${a.heart?"♥ ":""}${a.name}${lock?"":pref(k)}</b><small>${lock?`🔒 ♥Lv.${a.heart}`:a.cost?fmt(a.cost):"無料"}</small></button>`;}).join("")}</div>`;}
// v1.33: what each camp level brings, so upgrades feel like a goal
function campLvHTML(){const lv=campLevel(G),t=facTotal(G),need=CAMP_LV_STEPS;
  const unlock=L=>[...Object.entries(FACILITIES).filter(([k,F])=>F.req&&F.req.lv===L).map(([k,F])=>F.name),...Object.entries(STAFF).filter(([k,S])=>S.req&&S.req.lv===L).map(([k,S])=>S.name)];
  const Ls=Array.from({length:CAMP_LV_MAX},(_,i)=>i+1);
  return `<h2>ジムのランク</h2><p class="meta">ジムの何を強化してもOK。段階数がそろうとジムのランクが上がる · いま ${t}段階</p><div class="clv">${Ls.map(L=>{const u=unlock(L),rq=CAMP_LV_REP[L],rs=campRepShort(L);return `<div class="clvrow px ${L===lv?"now":L<lv?"done":"lock"}" style="background-image:linear-gradient(90deg,rgba(20,16,32,.94),rgba(20,16,32,.55)),url(${ASSET}${gymPic(L)})">
    <div class="clvh"><b>Lv.${L} ${CAMP_LV_NAME[L]}</b><span class="pill ${L<=lv?"green":""}">${L<lv?"達成":L===lv?"いま":t<need[L]?`あと強化 ${need[L]}段階（残り ${need[L]-t})`:!campArcOk(G,L)?CAMP_LV_ARC[L].t:campTeam(G)<CAMP_LV_TEAM[L]?`スタッフあと ${CAMP_LV_TEAM[L]-campTeam(G)}`:`名声あと ${rs}`}</span></div>
    <ul><li>月謝 ${L>1?`+${Math.round((CAMP_LV_FEE[L]-1)*100)}%`:"ふつう"}</li><li>入門希望 +${L*2}</li><li>アシスタントコーチを ${CAMP_LV_STAFF[L]}人まで雇える</li>${L>1?"<li>練習場が新しくなる</li>":""}${CAMP_LV_UPKEEP[L]?`<li>ジムの維持費が増える ${fmt(CAMP_LV_UPKEEP[L])}/週</li>`:""}${rq?`<li>名声 ${rq}以上が必要</li>`:""}${u.length?`<li class="goldt">解放：${u.join(", ")}</li>`:""}</ul></div>`;}).join("")}</div>
   <button class="btn primary" data-act="gofac">ジム強化画面へ</button>`;}
const campRepShort=L=>Math.max(0,Math.ceil(CAMP_LV_REP[L]-Math.max(G.rep||0,G.repBest||0)));
// v1.50: the camp's hall of fame — one row per finished year, plus belts held now
// v1.82.4: trophy room — trophies, belts and certificates as pixel items on shelves; tap one for its story
const TROPHY_PX={
 cup:["..aaaaaaaaaa..","aa.abbbbbbba.aa","a..abbbbbbba..a","a..abbbbbbba..a",".a.abbbbbbba.a.","..aabbbbbbbaa..","...aabbbbbaa...",".....abbba.....","......aba......","......aba......",".....aaaaa.....","....acccccca...","....acccccca...","....aaaaaaaa..."],
 medal:["..dd.....dd..","...dd...dd...","....dd.dd....",".....ddd.....","....aaaaa....","...abbbbba...","..abbbabbba..","..abbaaabba..","..abbbabbba..","...abbbbba...","....aaaaa...."],
 belt:["..............................","aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","accccccccaaaaaaaaaaaaacccccccca","accccccaabbbbbbbbbbbbaaccccccca","acccccabbbbbbaabbbbbbbacccccca","acccccabbbbbaddabbbbbbacccccca","acccccabbbbbaddabbbbbbacccccca","acccccabbbbbbaabbbbbbbacccccca","accccccaabbbbbbbbbbbbaaccccccca","accccccccaaaaaaaaaaaaacccccccca","aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"],
 cert:["aaaaaaaaaaaaaaa","abbbbbbbbbbbbba","abccccccccccbba","abbbbbbbbbbbbba","abccccccccbbbba","abbbbbbbbbbbbba","abcccccccccbbba","abbbbbbbbbbbbba","abbbbbbbbbdddba","abbbbbbbbbdddba","abbbbbbbbbbdbba","aaaaaaaaaaaaaaa"]};
function trophySVG(kind,pal,dim){const rows=TROPHY_PX[kind],w=Math.max(...rows.map(r=>r.length)),h=rows.length;let r="";
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!==".")r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${dim?"#3a3150":pal[ch]||"#fff"}"/>`;}));
  return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;}
const BELT_PAL={tha:{a:"#2a1d10",b:"#f1c232",c:"#c8283c",d:"#c8283c"},ping:{a:"#10202a",b:"#f1c232",c:"#2c5fb3",d:"#2c5fb3"},lanna:{a:"#14261a",b:"#f1c232",c:"#2f8a4f",d:"#2f8a4f"}};
const CUP_PAL={province:{a:"#7a5a10",b:"#f1c232",c:"#5a3a2a"},district:{a:"#5d6168",b:"#d7dde4",c:"#4a3a2a"},local:{a:"#6b3d1c",b:"#d08a4a",c:"#4a3a2a"},
  rg_north:{a:"#7a2a4e",b:"#f2a2c4",c:"#4a2a3a"},rg_isan:{a:"#6a1420",b:"#e8505e",c:"#3a1a1a"},rg_central:{a:"#14306a",b:"#f1c232",c:"#1a2a4a"},rg_south:{a:"#0c4a3a",b:"#5fd0b0",c:"#1a3a2a"},rgnat:{a:"#6a1a1a",b:"#ffd34a",c:"#1a2a6a"}};
/* v1.91.78 (Man): the trophy room is split by level — general league, sub-district, district, province, region — newest first;
   tapping a belt or cup opens a popup with who won it, against whom, at what level and when */
const HALL_LV=[{k:"gen",n:"一般リーグ",d:"ムエタイ会場のベルト · デスマッチ"},{k:"local",n:"地区レベル",d:"地区大会1位"},{k:"district",n:"郡レベル",d:"郡大会1位"},{k:"province",n:"県レベル",d:"県チャンピオン · 四地方戦の県ベルト"},{k:"region",n:"地方レベル",d:"地方王者のトロフィー"},{k:"national",n:"全国レベル",d:"4つのトロフィー · 四地方王座戦"}];
const hallLevel=k=>k==="local"?"local":k==="district"?"district":k==="province"?"province":k==="rgnat"?"national":k==="rgbelt"?"province":/^rg_/.test(k)?"region":"gen"; /* v1.91.120 (Man): belts of the four-region tour count as provincial, cups as regional, all four cups as national */
function trophyItems(){const H=G.honors||[],items=[];
  for(const h of H){const who=esc(G.F[h.id]?.name||h.id),when=h.season?`第${h.season}年目 第${h.week}週`:"アップデート前",lv=hallLevel(h.kind),base={who:G.F[h.id]?.name||h.id,fid:h.id,div:h.div,opp:h.opp||null,lv,sk:(h.season||0)*100+(h.week||0)};
    if(h.kind==="rgbelt"){const D=typeof ROAD_DEST!=="undefined"&&ROAD_DEST[h.venue],col=D&&typeof RG!=="undefined"&&RG[D.r]?RG[D.r].col:"#c8283c";items.push({...base,kind:"belt",pal:{a:"#2a1d10",b:"#f1c232",c:col,d:col},title:honorLabel(h.kind,h.venue),sub:`${who} · クラス ${h.div}`,when,shelf:"belt"});continue;}
    if(h.kind==="belt"||h.kind==="defense"){const v=h.venue||"tha";items.push({...base,kind:"belt",pal:BELT_PAL[v]||BELT_PAL.tha,title:honorLabel(h.kind,h.venue),sub:`${who} · クラス ${h.div}`,when,shelf:"belt"});}
    else if(h.kind==="dm")items.push({...base,kind:"medal",pal:{a:"#5a1a22",b:"#d23246",d:"#3a6fd0"},title:"デスマッチ王者",sub:`${who} · クラス ${h.div}`,when,shelf:"cup"});
    else items.push({...base,kind:"cup",pal:CUP_PAL[h.kind]||CUP_PAL.local,title:honorLabel(h.kind,h.venue),sub:`${who} · クラス ${h.div}`,when,shelf:"cup"});}
  for(const a of (G.campAwards||[])){const A=CAMP_AWARDS[a.id];if(!A)continue;items.push({kind:"cert",pal:{a:"#c9961c",b:"#f4ead8",c:"#8a7a6a",d:"#c8283c"},title:A.name,sub:`授与：${A.from}`,when:`第${a.season}年目 第${a.week}週`,shelf:"cert",lv:"cert",sk:(a.season||0)*100+(a.week||0)});}
  return items;}
function trophyRoomHTML(){const it=trophyItems(),UA=UI.hallAll||{};
  const shelf=lv=>{const L=it.map((x,i)=>[x,i]).filter(([x])=>x.lv===lv.k).sort((a,b)=>b[0].sk-a[0].sk),all=!!UA[lv.k],show=all?L:L.slice(0,8);
    return `<div class="tshelf lv-${lv.k}"><span class="tlbl">${lv.n} <b>${L.length}</b> <small>${lv.d}</small></span><div class="trow">${L.length?show.map(([x,i])=>`<button class="tit ${x.kind}" data-act="trophy" data-v="${i}" aria-label="${esc(x.title)} · ${esc(x.sub)}">${trophySVG(x.kind,x.pal)}</button>`).join(""):`<span class="meta">まだなし</span>`}</div>
      ${L.length>8?`<button class="btn sm ghost" data-act="hallall" data-v="${lv.k}">${all?"たたむ":`すべて見る（${L.length})`}</button>`:""}</div>`;};
  const certs=it.map((x,i)=>[x,i]).filter(([x])=>x.lv==="cert");
  const certLeft=Object.entries(CAMP_AWARDS).filter(([id])=>!(G.campAwards||[]).some(a=>a.id===id));
  return `<div class="troom">${typeof rsShelf==="function"?rsShelf(G):""}${typeof pvShelf==="function"?pvShelf():""}${HALL_LV.map(shelf).join("")}
    <div class="tshelf cert"><span class="tlbl">ジムの表彰状 <b>${certs.length}</b></span><div class="trow">${certs.length?certs.map(([x,i])=>`<button class="tit cert" data-act="trophy" data-v="${i}" aria-label="${esc(x.title)}">${trophySVG("cert",x.pal)}</button>`).join(""):["cert","cert"].map(k=>`<span class="tit ghost ${k}">${trophySVG(k,{},true)}</span>`).join("")}</div></div>
    <p class="meta">ベルトやトロフィーをタップすると、どの試合で取ったか見られる</p>
    ${certLeft.length?`<details class="tnext"><summary>まだもらっていない表彰状（${certLeft.length})</summary>${certLeft.map(([id,A])=>`<div class="kv-row"><span>📜 ${A.name}</span><span class="meta">${A.hint}</span></div>`).join("")}</details>`:""}
    <button class="btn sm gold" data-act="showcase">📸 ジム自慢カード</button></div>`;}
function trophyPopHTML(i){const x=trophyItems()[i];if(!x)return `<p>この賞は見つかりません</p>`;const lv=HALL_LV.find(l=>l.k===x.lv),f=x.fid&&G.F[x.fid];
  return `<div class="tpop"><div class="tpop-art">${trophySVG(x.kind,x.pal)}</div><h2>${esc(x.title)}</h2>
    ${f?`<div class="tpop-who">${faceImg(f,"sm")}<b>${esc(f.name)}</b><small>クラス ${esc(x.div||"")}</small></div>`:`<p>${x.sub}</p>`}
    <div class="kv-row"><span>レベル</span><b>${lv?lv.n:"ジムの表彰状"}</b></div>
    ${x.opp?`<div class="kv-row"><span>${/^อันดับ/.test(x.opp)?"成績":"対戦相手"}</span><b>${esc(x.opp)}</b></div>`:x.lv!=="cert"?`<div class="kv-row"><span>対戦相手</span><b class="meta">記録なし（アップデート前に獲得）</b></div>`:""}
    <div class="kv-row"><span>時期</span><b>${x.when}</b></div></div><div class="mfoot"><button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
function showcaseHTML(){return campCardHTML();} /* v1.92 (Man): the camp card (src/campcard.js) */
/* v1.91.362: the parade pictures, one per girl, once she has won the province */
function champCgRow(){const C=Object.entries(G.champCG||{}).filter(([id])=>G.F[id]);if(!C.length)return "";
  return `<div class="hall-y"><b>優勝記念の絵</b><div class="cgrow">${C.map(([id,y])=>`<button class="cgthumb" data-act="champcg" data-v="${id}" aria-label="絵を見る：${esc(G.F[id].name)}"><img src="${ASSET}cg_champ_${id}.webp" alt="" loading="lazy"><span>${esc(G.F[id].name)} · 第${y}年目</span></button>`).join("")}</div></div>`;}
function hallHTML(){const T=(G.titles||[]).slice().reverse(),H=(G.honors||[]).slice().reverse(),belts=Object.entries(G.belt||{}).filter(([d,b])=>G.F[b.id]&&G.F[b.id].camp==="player"),venueBelts=Object.entries(G.venueBelts||{}).flatMap(([v,ds])=>Object.entries(ds).filter(([d,b])=>G.F[b.id]?.camp==="player").map(([d,b])=>({v,d,b})));
  const yr=t=>{const res=t.res||Object.entries(t.champ||{}).filter(([d,id])=>G.F[id]&&G.F[id].camp==="player").map(([d,id])=>({name:G.F[id].name,d,t:"県チャンピオン",c:"gold"}));
    return `<div class="hall-y"><b>第${t.season}年目</b>${res.length?res.map(r=>`<div class="kv-row"><span>${esc(r.name)} · クラス ${r.d}</span><span class="pill ${r.c||""}">${r.t}</span></div>`).join(""):"<p class=\"meta\">この年は地区大会を突破できなかったが、ジムはみんなそろっている</p>"}</div>`;};
  return `${typeof hofBtnHTML==="function"?`<div class="hofrow">${hofBtnHTML()}</div>`:""}${trophyRoomHTML()}${champCgRow()}${H.length?`<details class="hall-y hall-list"><summary><b>主な勝利の記録（${H.length})</b></summary>${H.map(h=>`<div class="kv-row"><span>${esc(G.F[h.id]?.name||h.id)} · クラス ${h.div} · ${h.season?`第${h.season}年目 第${h.week}週`:"アップデート前の成績"}</span><span class="pill gold">🏆 ${honorLabel(h.kind,h.venue)}</span></div>`).join("")}</details>`:""}
   ${belts.length||venueBelts.length?`<div class="hall-y"><b>保持しているベルト</b>${belts.map(([d,b])=>`<div class="kv-row"><span>${esc(G.F[b.id].name)} · クラス ${d}</span><span class="pill gold">🏆 ターペー会場チャンピオン · 防衛 ${b.def}回</span></div>`).join("")}${venueBelts.map(({v,d,b})=>`<div class="kv-row"><span>${esc(G.F[b.id].name)} · クラス ${d}</span><span class="pill gold">🏆 チャンピオン：${STADIUMS[v].name} · 防衛 ${b.def}回</span></div>`).join("")}</div>`:""}
   ${(()=>{const C=Object.values(G.contests||{}).sort((a,b)=>b.season-a.season);return C.length?`<div class="hall-y"><b>年間ジム美観コンテスト</b>${C.map(c=>`<div class="kv-row"><span>第${c.season}年目 · ${(YEAR_COLORS.find(y=>y.k===c.color)||{}).n||""} · ${c.total}/70</span><span class="pill ${c.rank===1?"gold":""}">${c.rank===1?"🏆 その年の美しいジム":`順位 ${c.rank}`}</span></div>`).join("")}</div>`:"";})()}
   ${T.length?T.map(yr).join(""):`<p class="meta">まだ1年目が終わっていない · 年が終わると、みんなの成績がここに1年1行で並ぶ</p>`}`;}
const DECOR_STARS={N:1,R:2,SR:3,SSR:4,SS:5};
const DECOR_SHORT={tree:"木",gate:"門",ring:"リング",track:"ランニングコース",vehicle:"ジムの車",bags:"サンドバッグ"};
const DECOR_ICON={tree:"🌳",gate:"⛩️",ring:"🥊",track:"🏃",vehicle:"🚐",bags:"🎯"};
/* opening the page on a phone goes straight to the picture and the pieces */
function decorSnap(){if(UI.tab!=="camp"||UI.csub!=="decor"||innerHeight>520)return;/* v1.91.616: on an upright phone the picture fits under the tabs now, so nothing scrolls away */const m=document.querySelector("main"),e=document.querySelector(".decorpane.on .dwrap");if(m&&e)m.scrollTop+=e.getBoundingClientRect().top-m.getBoundingClientRect().top-4;}
/* v1.91.550 (Man: "scroll down to pick, scroll up to see it — not convenient"): the camp picture and the six kinds stay put while the list scrolls under them */
function decorHTML(){let total=0,owned=0;const slots=Object.entries(CAMP_DECOR);const cur=CAMP_DECOR[UI.decorSlot]?UI.decorSlot:"tree";
 const vis=(slot,k)=>typeof decorVis!=="function"||decorVis(G,slot,k);
 const chips=slots.map(([slot,D])=>{const keys=Object.keys(D.items).filter(k=>vis(slot,k)),have=keys.filter(k=>!decorUnlockReason(G,slot,k)).length;total+=keys.length;owned+=have;const pick=D.items[decorChoice(G,slot)];
   return `<button class="dchip ${slot===cur?"on":""}" data-act="decorslot" data-v="${slot}" aria-pressed="${slot===cur}"><span class="dic">${DECOR_ICON[slot]||"✦"}</span><b>${DECOR_SHORT[slot]||D.name}</b><small>${esc(pick?pick.name:"")}</small><i>${have}/${keys.length}</i></button>`;}).join("");
 const D=CAMP_DECOR[cur],on=decorChoice(G,cur);
 const tiles=Object.entries(D.items).filter(([key])=>vis(cur,key)).map(([key,item])=>{const reason=decorUnlockReason(G,cur,key),sel=on===key;
   const price=reason?decorPrice(G,cur,key):0;
   return `<button class="dtile r-${item.r} ${sel?"on":""} ${reason?"lock":""} ${price?"buy":""}" data-act="${price?"decorbuy":"decor"}" data-k="${cur}" data-v="${key}" ${reason&&(!price||G.cash<price)?"disabled":""} aria-pressed="${sel}">
     <span class="dstars" aria-label="ランク ${item.r}">${"★".repeat(DECOR_STARS[item.r])}</span>${decorColor(cur,key)?`<span class="dcol${decorColor(cur,key)===yearColor(G).k?" yc":""}" style="--c:${COLOR_HEX[decorColor(cur,key)]}" title="${COLOR_NAME[decorColor(cur,key)]}">${decorColor(cur,key)===yearColor(G).k?"今年の色 +2":""}</span>`:""}<b>${esc(item.name)}</b>
     <small>${sel?"✓ 使用中":price?`🛒 購入 ${fmt(price)}`:reason?"🔒 "+esc(reason):"タップで使う"}</small></button>`;}).join("");
 const ready=goldRematchReady(G);
 const sn=decorSetKeys(cur).length,sh=decorSetHave(G,cur),full=sh>=sn,paid=!!(G.decorSets||{})[cur]; /* v1.91.550: the slot's collection */
 const setBox=G.casual?"":`<div class="dcset${full?" full":""}"><span class="dcpips" aria-hidden="true">${decorSetKeys(cur).map((k,i)=>`<i${i<sh?' class="on"':""}></i>`).join("")}</span><b>${full?"コレクション達成":`コレクション ${sh}/${sn}`}</b><small>${paid?"この分の名声は受け取り済み":full?`週の終わりに名声 +${DECOR_SET_REP}`:`全部そろうと名声 +${DECOR_SET_REP}`}</small></div>`;
 const yc=yearColor(G),cr=(G.contests||{})[G.season||1];
 const ctBox=`<div class="ctbox" style="--yc:${yc.hex}"><span class="ycdot"></span><div><b>今年のラッキーカラー：${yc.n}</b><small>${cr?`今年のコンテストは終了 · 順位 ${cr.rank} (${cr.total}/70)`:G.week>40?"今年のコンテストは終わった":`ジム美観コンテスト 第${CONTEST_WEEK}週 · いまの見込み ${beautyTotal(G)}/70`} · 同じ色の飾りは+2</small></div></div>`;
 return `<section class="px card cpane decorpane ${(UI.csub||"money")==="decor"?"on":""}"><h3>ジムの飾りつけ <span class="pill">${owned}/${total}種類</span></h3>
  <div class="dwrap"><div class="dtop"><div class="dprev"><canvas class="campcv" width="640" height="360" data-camp="1" aria-label="飾りつけ後のジムのプレビュー"></canvas></div><div class="dchips">${chips}</div></div>
  <div class="dlist">${setBox}<div class="dtiles">${tiles}</div>${ctBox}${G.casual?"":"<p class=\"meta\">コレクションに購入品と季節の品は含まれません</p>"}
  <p class="meta">★が多いほど手に入りにくい · 🔒つきは実績でのみ入手 · 値札つきは店で買える</p>
  ${cur==="vehicle"?`<div class="dgold"><p class="meta">金色のワゴン：金ヘルメットの親分に10回勝つ（初勝利済み。4週ごとに再挑戦できる）</p>
  <button class="btn sm gold" data-act="goldrematch" ${ready?"":"disabled"}>金ヘルメットの親分にもう一度挑む${!ready&&G.gangRematchAt?" · "+goldRematchLabel(G):""}</button></div>`:""}</div></div></section>`;}
/* v1.91.475 (Man: "เมนูหน้าค่ายเบียดกันสุด ๆ"): eight side-by-side sub-tabs become four groups, each with 1-3 chips underneath.
   A yellow dot marks a group with something waiting (a rookie with no coach, a coaching exam the player can now sit). */
const CAMP_GROUPS=[["money","💸","お金",[["money","収支"]]],["camp","🏠","ジム",[["fac","建物"],["decor","飾りつけ"]]],
 ["people","🥊","人材",[["staff","コーチと生徒"],["rookie","若手"]]],["biz","🛍","ビジネス",[["merch","グッズ"],["souv","おみやげ · "],["branch","支部："]]],
 /* v1.91.517 (Man: "players come to look at this and it vanished") — the camp's honours are a fifth tab of their own; the pet keeper sits with the other staff */
 ["hall","🏆","栄誉",[["hall","栄誉"]]]];
function campSubOn(k){if(k==="money")return true;if(k==="branch")return typeof brShow==="function"&&brShow(G);if(k==="rookie")return typeof rkOn==="function"&&rkOn(G);if(k==="souv")return souvHas();if(k==="keeper")return typeof keeperHTML==="function"&&(G.pets||[]).length>0;/* v1.91.491 (Man): the pet keeper is staff too */return typeof featOn!=="function"||featOn(k);}
function campSubDot(k){if(k==="rookie"&&typeof rkList==="function"&&typeof rkOn==="function"&&rkOn(G)){return rkDot(G);}
  if(k==="souv")return !!souvCount();return false;}
function campNavHTML(cs){const gs=CAMP_GROUPS.map(([g,ic,n,subs])=>[g,ic,n,subs.filter(([k])=>campSubOn(k))]).filter(x=>x[3].length);
  const cur=gs.find(x=>x[3].some(([k])=>k===cs))||gs[0];
  const tag=k=>typeof featTag==="function"?featTag(k):"";
  return `<div class="seg subtabs csubs cgroups">${gs.map(([g,ic,n,subs])=>`<button data-act="cgroup" data-v="${g}" aria-pressed="${cur===gs.find(x=>x[0]===g)}"><i class="cico">${ic}</i>${n}${subs.some(([k])=>campSubDot(k))?'<i class="tdot2"></i>':""}${subs.map(([k])=>tag(k)).join("")}</button>`).join("")}</div>
   ${cur[3].length>1?`<div class="seg sm csubchips">${cur[3].map(([k,n])=>`<button data-act="csub" data-v="${k}" aria-pressed="${cs===k}">${n.replace(/[\s:：·]+$/,"")}${campSubDot(k)?'<i class="tdot2"></i>':""}${k==="souv"&&souvCount()?` <b class="souvn">${souvCount()}</b>`:""}</button>`).join("")}</div>`:""}`;}
/* the upgrade page: one card per facility — what it does now, what the next level adds, the price */
const FAC_UI={gym:["💪","train",l=>`練習効果 +${l*10}%`],recovery:["🌊","rest",l=>`疲労回復 +${l*5}/週`],classroom:["🏫","biz",l=>`生徒の受け入れ +${l*3}人`],
 brand:["📣","biz",l=>`入門希望 +${l*3} · 名声 +${l*.5}`],dorm:["🏠","home",l=>`メイン選手の部屋 ${5+l}部屋 · 士気 +${l*1.5}/週`],shop:["🛍","biz",null],
 kitchen:["🌱","rest",l=>`疲労回復 +${l*2} · ケガが減る ${l*20}%`],hill:["💨","train",l=>`フィジカル練習の効果 +${l*20}%`],video:["📼","train",l=>`試合のコンディション +${(l*.8).toFixed(1)}% · 映像チェックが半額`],
 ring:["🥊","train",l=>`EXP +${l*15}% · 入門希望 +${l*3}`],clinic:["🛡","rest",l=>`疲労回復 +${l*3}/週 · ケガの治りが早い`],shrine:["🙏","home",l=>`全員の士気 +${l*2}/週`],
 van:["🚐","biz",l=>`入門希望 +${l*4}`],sauna:["🔥","rest",l=>`疲労回復 +${l*3} · 士気 +${l}/週`],lights:["💡","train",l=>`すべての練習効果 +${l*6}%`],
 retreat:["🌙","train",null],airgym:["🛡","train",null],floodwall:["🌊","prot",null],purifier:["😷","prot",null],aircon:["💨","prot",null],hall:["🏆","home",null]};
const FAC_GRP=[["train","練習"],["rest","リカバリー"],["biz","生徒と収入"],["home","宿舎と士気"],["prot","季節の対策"]];
/* v1.91.497 (Man: "ไม่รกหน่อย"): one compact row per upgrade — icon · name + level · what the next level gives · price; the details and current effect fold under the name; finished upgrades shrink into one line per group */
function facPageHTML(){const E=Object.entries(FACILITIES),dots=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
  const row=([k,F])=>{const l=G.fac[k]||0,m=facMax(G,k),lk=facLocked(G,k),U=FAC_UI[k]||["🏠","home",null],fx=U[2],cost=l<m?F.cost[l]:null;
    const now=l?(fx?fx(l):`所有${m>1?` レベル ${l}`:""}`):"",nx=fx?fx(l+1):m>1?`レベル ${l+1}`:"建てる";
    const extra=k==="dorm"?` · 使用中 ${dormUsed(G)}/${dormRooms(G)}部屋${l>=3&&!G.region?" · レベル4–5は地方編で解放":""}`:"";
    return `<div class="frow ${lk?"locked":""}"><i class="fr-ic">${U[0]}</i><div class="fr-main"><details><summary><b>${F.name}</b></summary><p class="meta">${now?`いま：${now} · `:""}${F.desc}${extra}${k==="shop"?` · <button class="linkbtn" data-act="merchopen">📦 在庫</button>`:""}</p></details><span class="fr-nx">${m>1?`${dots(l,m)}`:""}<span>${l?"▲ ":"+ "}${nx}</span></span></div>
     <div class="fr-act">${lk?`<span class="pill">🔒 ${lk}</span>`:`<button class="btn sm gold" data-act="buyfac" data-v="${k}" ${G.cash<cost?"disabled":""}>${fmt(cost)}</button>`}</div></div>`;};
  const done=([k])=>(G.fac[k]||0)>=facMax(G,k),open=E.filter(([k])=>!facLocked(G,k)),lk=E.filter(([k])=>facLocked(G,k)&&!done([k]));
  const lv=campLevel(G),t=facTotal(G),nxt=lv<CAMP_LV_MAX?CAMP_LV_STEPS[lv+1]:null;
  return `<section class="px card cpane on fpage"><div class="fhead"><h3>ジム強化</h3><span class="meta">${nxt?`強化済み ${t}段階 · ${campNextText(lv)}`:`強化済み ${t}段階 · ジムは最高ランク`}</span></div>
   ${FAC_GRP.map(([g,n])=>{const L=open.filter(([k])=>(FAC_UI[k]||[0,"home"])[1]===g),todo=L.filter(x=>!done(x)),fin=L.filter(done);
     return L.length?`<h4 class="fgrp">${n}</h4>${todo.length?`<div class="frows">${todo.map(row).join("")}</div>`:""}${fin.length?`<p class="fdone">✓ 完了：${fin.map(([k,F])=>F.name).join(" · ")}</p>`:""}`:"";}).join("")}
   ${lk.length?`<h4 class="fgrp">次に解放</h4><div class="frows">${lk.slice(0,1).map(row).join("")}</div>`:""}</section>`;}
/* v1.91.517 (Man): the week's money as a paper note — what comes in, what goes out, what is left */
function moneyNoteHTML(inc,up,wg){const net=weeklyNet(G);
  return `<div class="pnote"><h3>ジムの週間家計</h3><p class="pn-h">入ってくるお金</p><div class="kv-row"><span>月謝 ${students(G)}人 × ${fmt(studentFee(G))}</span><b class="num pos">+${fmt(inc)}</b></div>${incNote(G)}
    <p class="pn-h">出ていくお金</p>${kvDetails("ジムの維持費",up,upkeepParts(G))}${kvDetails("全員の給料",wg,wageParts(G))}
    <div class="pn-net"><b>毎週の残り</b><b class="num ${net<0?"neg":"pos"}">${net<0?"":"+"}${fmt(net)}</b></div></div>`;}
/* the debt: whose it is, how far it is paid, and the button. Why Grandpa borrowed stays hidden until Kati tells it (debt_visit). */
function debtHTML(){const d=G.debt||0,tot=Math.max(120000,d),paid=tot-d,pc=Math.floor(paid/tot*100),told=G.seen&&G.seen.debt_visit;
  if(d<=0)return `<div class="debtc done"><div class="dc-h"><b>チャイじいさんの借金</b><span class="goldt">完済 ✓</span></div></div>`;
  return `<div class="debtc"><div class="dc-h"><b>チャイじいさんの借金</b><span>残り <b class="goldt">${fmt(d)}</b></span></div><p>${told?"カティのひざの手術のために借りたお金":"あなたにジムを譲る前に借りたお金"} · 利息なし</p>
    <div class="dc-bar" role="img" aria-label="返済 ${pc}%"><i style="width:${Math.max(2,pc)}%"></i><em>返済 ${pc}%</em></div>
    <div class="dc-b">${d>10000?`<button class="btn sm" data-act="paydebt" ${G.cash<10000?"disabled":""}>฿10,000 返す</button>`:""}<button class="btn sm gold" data-act="cleardebt" ${G.cash<d?"disabled":""}>完済する ${fmt(d)}</button></div><small>${fmt(Math.min(5000,d))} を4週ごとに自動返済 · 一括完済で名声 +2</small></div>`;}
function cstatHTML(k){const n=students(G),cap=studentCap(G),d=studentDemand(G),want=Math.max(0,d-n),X={
   stu:["生徒",`${n}/${cap}`,"ジムに通い、毎週月謝を払う生徒",`いまの収入 ${fmt(classIncome(G))}/週`,"教室を広げるか、クルー・デーンを研修に出すと増やせる"],
   want:["入会希望",want,"習いたいけれど、まだ入れていない人",want>0&&n>=cap?"満員。席を増やすと受け入れられる":want>0?"毎週少しずつ入ってくる":"今は待っている人がいない","名声とジムの看板で希望者が増える"],
   rep:["名声",(G.rep||0).toFixed(1),"ジムがどれだけ知られているか","高いほど生徒が増え、試合の報酬も上がる","試合に勝つと上がる"]}[k]||["","","","",""];
  return `<div class="cstatm"><h2>${X[0]}</h2><b class="num cs-v">${X[1]}</b><p>${X[2]}</p><p class="goldt">${X[3]}</p><p class="meta">${X[4]}</p>${k==="want"?"":`<button class="linkbtn" data-act="${k==="rep"?"repgraph":"studinfo"}">詳しく見る ▸</button>`}</div>`;}
function campHTML(){const inc=classIncome(G),up=upkeep(G),wg=wages(G),lv=campLevel(G),cs=(c=>typeof featOn==="function"&&FEAT_WK[c]!=null&&!featOn(c)?"money":typeof campSubOn==="function"&&!campSubOn(c)?"money":c)(UI.csub==="keeper"?(UI.stTab="keeper",UI.csub="staff"):UI.csub||"money"); /* v1.91.493: a sub-tab that is not open (no pets, no branch yet) falls back to money */
  const recs=[["mali",G.flags.maliRecruit],["rin",G.flags.rinRecruit]].filter(([id,ok])=>ok&&G.F[id].camp==="free");
  const dots=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
  return `<section class="px card camphead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.6)),url(${ASSET}${gymBg()})"><div class="ch-top"><button class="pill gold lvbtn" data-act="camplv">ジム Lv.${lv} ▸</button><h3>${CAMP_LV_NAME[lv]}</h3>
    <p class="meta">${lv<CAMP_LV_MAX?campNextText(lv):`強化済み ${facTotal(G)}/${facTotalMax()} 回アップグレード`}</p></div>
    ${(()=>{/* v1.91.514 (Man: "the camp page should clearly show the camp level, how many students, how many more want to learn") */const n=students(G),cap=studentCap(G),d=studentDemand(G),want=Math.max(0,d-n),full=want>0&&n>=cap;
      const c=(k,t,v,x="")=>`<button data-act="cstat" data-v="${k}" aria-label="${t}とは"><small>${t}<i class="csq" aria-hidden="true">?</i></small><b class="num ${x}">${v}</b></button>`; /* v1.91.517 (Man): big numbers, a "?" on each that says what it is and what it does */
      return `<div class="cstats">${c("stu","生徒",`${n}<i>/${cap}</i>`)}${c("want","入会希望",want,full?"warn":"")}${c("rep","名声",(G.rep||0).toFixed(1))}</div>`;})()}</section>
   ${campNavHTML(cs)}
   ${recruitHTML(recs)}${typeof REGION!=="undefined"&&REGION.recruitHTML&&G.region?REGION.recruitHTML(G):""}
   <div class="grid g2">
   <section class="px card cpane ${cs==="money"?"on":""}">${moneyNoteHTML(inc,up,wg)}${debtHTML()}${loanRowHTML()}</section>
   <section class="px card cpane ${cs==="staff"?"on":""}"><h3>スタッフ</h3>
    <div class="kv-row"><span>入会希望 ${studentDemand(G)} · 受け入れ枠 ${studentCap(G)}</span><b class="${studentDemand(G)>studentCap(G)?"goldt":""}">${studentDemand(G)>studentCap(G)?"超過！":"ちょうど"}</b></div>
    <div class="item nw"><div class="l"><img class="face sm" src="${faceSrc("coach")}" alt=""><div><div class="t">クルー・デーン Lv.${G.fac.daeng}</div><div class="meta">生徒受け入れ +${(G.fac.daeng-1)*2}人 · 月謝 +12%/レベル · 練習 +5%/レベル</div></div></div>
     ${G.fac.daeng<3?`<button class="btn sm gold" data-act="daeng" ${G.cash<DAENG_COST[G.fac.daeng]?"disabled":""}>研修へ ${fmt(DAENG_COST[G.fac.daeng])}</button>`:"<span class=\"pill green\">最高</span>"}</div>
    ${staffHTML()}</section>
   </div>
   ${cs==="fac"?facPageHTML():""}
   <div class="cpane ${cs==="fac"?"on":""}">${frnHTML()}</div><section class="px card cpane ${cs==="fac"?"on":""}"><h3>特別な投資</h3>
    <div class="item nw"><div><div class="t">古式ムエタイの師範を招く</div><div class="meta">${fmt(18000)} · 選手のスキルpt+1と流派ごとの能力アップ · 1人1シーズン1回 · 16週目から</div></div><button class="btn sm gold" data-act="mastersOpen" ${G.week<16?"disabled":""}>選ぶ</button></div>
    <div class="item nw"><div><div class="t">シリチャイジムで興行を開く</div><div class="meta">${fmt(SHOW_COST)} · 名声+3、ジムの美観アップ、全員の士気+8 · 1サイクルに1回</div></div><button class="btn sm gold" data-act="hostshow" ${G.cash<SHOW_COST||G.week<10||G.flags["show_"+stageOf(G.week)]?"disabled":""}>${G.flags["show_"+stageOf(G.week)]?"開催済み":"開催"}</button></div>
    <div class="item nw"><div><div class="t">チャイじいちゃんの借金を完済</div><div class="meta">${G.debt>0?`残り ${fmt(G.debt)} · 無利子。4週ごとに฿5,000ずつ引かれる · 一括返済すると名声+2と特別シーン`:"借金は完済済み"}</div></div>${G.debt>0?`<button class="btn sm gold" data-act="cleardebt" ${G.cash<G.debt?"disabled":""}>完済する</button>`:"<span class=\"pill green\">完了</span>"}</div></section>
   ${cs==="rookie"&&typeof rkHTML==="function"?rkHTML():""}${cs==="branch"?(typeof brHTML==="function"?brHTML():`<section class="px card cpane on"><p class="meta center">読み込み中…</p></section>`):""}
   ${cs==="merch"?(()=>{const sel=merchItem(UI.msel||"shirt").open(G)?(UI.msel||"shirt"):"shirt";return `<section class="px card cpane on">${merchPageHTML(G,sel,k=>`data-act="msel" data-v="${k}"`,`data-act="merchbuyq" data-v="${sel}"`)}${merchMonthHTML(G)}</section>`;})():""}
   ${decorHTML()}${cs==="souv"?souvBagHTML():""}<section class="px card cpane ${cs==="hall"?"on":""}"><h3>ジムの栄誉</h3>${sgoalHTML()}${hallHTML()}${achWallHTML()}</section>
`;}

// v1.18: hired trainers with their own pixel sprite
/* v1.91.264 (Man): the camp team in departments — coaches in three tiers, kid teachers, the corner team; anyone hired can be sent on a course to level up */
function staffCard(k,S,h,lk,btn){const lv=staffLv(G,k),aw=staffAway(G,k),C=h?courseFor(G,k):null,cr=G.staffCourse&&G.staffCourse[k];
  return `<div class="staff ${h?"on":""} ${lk?"locked":""} ${S.tier?"t-"+S.tier:""}"><canvas width="84" height="84" data-staff="${k}" aria-label="${S.name}"></canvas>
   <div class="sinfo"><b>${S.name}${h?` <small class="slv">段階 ${lv}</small>`:""}</b><span class="role">${S.role}</span><span class="meta">${S.desc}</span><span class="meta">給料 ${fmt(h?staffWage(G,k):Math.round(S.wage*staffPrice(G,k)/100)*100)}/週${S.fight?` · 1試合 ${fmt(S.fight)}`:""}${h?"":` · 契約金 ${fmt(staffFee(G,k))}`}${staffPrice(G,k)>1.01?` <small class="goldt" title="ジムの選手が有名になるほど、上級コーチの報酬も高くなる">×${staffPrice(G,k).toFixed(2)} ジムの名声に応じて</small>`:""}</span>
   ${aw?`<span class="meta goldt">研修中 段階 ${cr.to} · 戻るまであと ${cr.until-gameWeek(G)}週</span>`:h&&C?`<button class="btn sm ghost" data-act="staffcourse" data-v="${k}" ${G.cash<C.c?"disabled":""}>研修 段階 ${C.to} · ${fmt(C.c)} · ${C.w}週</button>`:""}</div>${btn}</div>`;}
/* v1.91.269: a tier the camp can't hire from yet folds into one line, so a new player isn't faced with a wall of locked coaches */
function tierBlock(tier,title,coach){const K=Object.keys(STAFF).filter(k=>STAFF[k].tier===tier),st=G.staff||[];if(!K.length)return "";
  const open=K.some(k=>st.includes(k)||!staffLocked(G,k));if(open)return `<h4 class="sth">${title}</h4><div class="staffs">${coach(tier)}</div>`;
  return `<details class="sttier"><summary><b>${title}</b> ${K.length}人 · <span class="meta">解放：${staffLocked(G,K[0])}</span></summary><div class="staffs">${coach(tier)}</div></details>`;}
function staffHTML(){const st=G.staff||[],n=staffSlots(G),kd=G.kids||[],ks=kidSlots(G);
  const coach=(tier)=>Object.entries(STAFF).filter(([k,S])=>(S.tier||"local")===tier).map(([k,S])=>{const h=st.includes(k),lk=staffLocked(G,k);
    return staffCard(k,S,h,lk,h?`<button class="btn sm" data-act="firestaff" data-v="${k}">解雇</button>`:lk?`<span class="pill">解放：${lk}</span>`:`<button class="btn sm gold" data-act="hirestaff" data-v="${k}" ${G.cash<staffFee(G,k)||st.length>=n?"disabled":""}>${st.length>=n?"満員":"雇う"}</button>`);}).join("");
  const dept=(REG,L,full)=>Object.entries(REG).map(([k,S])=>{const h=L.includes(k),lk=staffLocked(G,k);
    return staffCard(k,S,h,lk,h?`<button class="btn sm" data-act="firedept" data-v="${k}">解雇</button>`:lk?`<span class="pill">解放：${lk}</span>`:`<button class="btn sm gold" data-act="hiredept" data-v="${k}" ${G.cash<staffFee(G,k)||full?"disabled":""}>${full?"満員":"雇う"}</button>`);}).join("");
  const keep=campSubOn("keeper"),tab=UI.stTab==="keeper"&&!keep?"coach":UI.stTab||"coach";
  return `<div class="seg sttabs">${[["coach","ムエタイコーチ",`${st.length}/${n}`],["kid","子ども向けコーチ",`${kd.length}/${ks}`],["crew","セコンド・ケア",`${Object.keys(G.crew||{}).length+careParts(G).length}`],...(keep?[["keeper","ペット係",G.petKeeper&&G.petKeeper.lv?"1":"0"]]:[])].map(([k,t,c])=>`<button aria-pressed="${tab===k}" data-act="sttab" data-v="${k}">${t} <small>${c}</small></button>`).join("")}</div>
   ${tab==="coach"?`<p class="meta">コーチ枠はジムのランクと公認リングで増える · 練習内容に合ったコーチは一番うまい選手にボーナス · 研修すると腕が上がるが給料も上がる</p>
     <h4 class="sth">地元のコーチ</h4><div class="staffs">${coach("local")}</div>${tierBlock("champ","元チャンピオン",coach)}${tierBlock("intl","外国人コーチ",coach)}`
   :tab==="kid"?`<p class="meta">コーチ枠は使わない · 枠は講習場に応じて増える · 1人ごとに子どもの席が増える（生徒は最大 ${STU_MAX_KIDS}人）</p><p class="meta ${studentDemand(G)>studentCap(G)?"goldt":""}">入門希望が席より多いときにお得 · いまの入門希望 ${studentDemand(G)} · 受け入れ枠 ${studentCap(G)}</p><div class="staffs">${dept(KIDS,kd,kd.length>=ks)}</div>`
   :tab==="keeper"?keeperHTML():(typeof crewHTML==="function"?crewHTML():"")}`;}
// v1.9: a fighter who wants to join is the headline of the camp tab
function recruitHTML(recs){if(!recs.length)return "";
  return `<section class="px card recruit"><h3><span class="newb">NEW!</span> 入門希望の選手</h3>${recs.map(([id])=>{const f=G.F[id];
    return `<div class="rcard"><button class="rface" data-act="fighter" data-id="${id}" aria-label="データを見る：${esc(f.name)}"><img src="${faceSrc(id,"happy")}" alt=""></button>
     <div class="rinfo"><b>${esc(f.full||f.name)}</b><span class="meta">階級 ${f.div} · ${styName(f)}</span><span class="meta">契約金 ${fmt(f.fee)} · 給料 ${fmt(f.wage)}/週</span></div>
     <div class="rbtns"><button class="btn sm" data-act="fighter" data-id="${id}">データを見る</button><button class="btn sm gold" data-act="sign" data-v="${id}" ${G.cash<f.fee?"disabled":""}>契約する</button></div></div>`;}).join("")}
   <p class="meta">給料は毎週の支出。契約前に所持金が持つか確認しよう</p></section>`;}
// ---------- fighter popup (tabs) ----------
/* v1.91.55: the profile remembers the outfit picked for each girl, and the small face in the header follows it (profile only) */
function pLooks(f){return [["fight","試合着"],...(CHAMP_IDS.includes(f.id)||f.id==="pailin"||f.id==="prod_B"&&!(typeof byFree==="function"&&byFree(G))?[]:[["train","練習着"]]),["casual","普段着"],...(typeof loyThaiLook==="function"&&loyThaiLook(G)&&THAI_IDS.includes(f.id)?[["thai","タイの伝統衣装"]]:[]),...(typeof xmasDressed==="function"&&xmasDressed(f.id)?[["xmas","クリスマス"]]:[]),...(typeof xfunOk==="function"&&xfunOk(G,f.id)?[["xfun","おもしろ衣装"]]:[])];}
function pLookOf(f){const def=f.camp==="player"?"train":"fight";if((f.camp!=="player"&&!f.canon)||!(f.canon||CHAMP_IDS.includes(f.id)||f.id==="prod_B"||f.id==="pailin"))return def; /* v1.91.302 (Man): Baiyok and Pailin keep the outfit picked in their profile (the Christmas one too) */const v=(G.pLook||{})[f.id];return v&&pLooks(f).some(x=>x[0]===v)?v:def;}
/* v1.91.96 (Man): the character-tab card follows the outfit picked in her profile (the Loy Krathong dress no longer locks it) */
function pCardSrc(f){const v=(G.pLook||{})[f.id];if(!v||!pLooks(f).some(x=>x[0]===v))return stand(f.id,"casual");if(v==="train")return f.id==="prod_B"?standArt("npc_baiyok_train"):`${ASSET}${f.id}_train.webp`;const h=THAI_HOLD;THAI_HOLD=true;try{return stand(f.id,v,"happy");}finally{THAI_HOLD=h;}}
/* v1.91.520 (Man: "เปลี่ยนตัวใครตัวมัน"): the outfit shown is always this girl's own, whichever way her page was opened */
const lookNow=f=>UI.lookId===f.id&&pLooks(f).some(x=>x[0]===UI.look)?UI.look:pLookOf(f);
function pArtSrc(f){const lk=lookNow(f);if(lk==="train"&&!CHAMP_IDS.includes(f.id)&&pLooks(f).some(x=>x[0]==="train"))return f.id==="prod_B"?standArt("npc_baiyok_train"):`${ASSET}${f.id}_train.webp`;const h=THAI_HOLD;THAI_HOLD=true;try{return stand(f.id,lk==="train"?"casual":lk,"happy");}finally{THAI_HOLD=h;}} /* "ลำลอง" stays casual here even with the Thai dress worn day to day — the dress has its own button */
function pFace(f){const lk=lookNow(f);if(lk==="fight"||!(f.canon||CHAMP_IDS.includes(f.id))||!pLooks(f).some(x=>x[0]===lk))return faceImg(f);return faceImg(f).replace(faceSrc(f.id,"happy"),faceSrc(f.id,"happy",lk));} /* v1.91.161 (player report): the face comes from faceSrc (which knows each look's real file) — deriving it from the body art broke once casual bodies moved to .png while their faces stayed .webp */
/* v1.91.357 (Man: "make the outfit UI better"): a big preview that stays on top and cycles her moves, then a grid of real
   pixel thumbnails in three groups; tap a thumbnail to wear it at once (outfits change looks only); locked ones are dark
   silhouettes that tell how to unlock; festival outfits get "everyone wear this". The header face follows the worn outfit. */
const LOOK_GROUPS=[["専用コスチューム",["base"]],["お祭り衣装",["sk","kt","ny","loy","xmas","xfun"]],["ごほうび衣装",["drum","live","tiger","heart","champ"]]];
const LOOK_FEST=["sk","kt","ny","loy","xmas","xfun"];
const LOCK_PX=pxIcon(["..kkkk..",".kwwwwk.",".kw..wk.",".kw..wk.","kkkkkkkk","kggggggk","kgg..ggk","kggg.ggk","kggggggk","kkkkkkkk"],{k:"#1b1530",w:"#cfc6e6",g:"#e8b53a"});
const CHECK_PX=pxIcon(["......kk",".....kgk","k...kgk.","kk.kgk..","kgkgk...",".kgk....","..k....."],{k:"#1b1530",g:"#ffd34a"});
function lookOutfits(f){return Object.keys(OUTFITS).filter(k=>!OUTFITS[k].art||LOY_SP.includes(f.id)&&(f.outfit===k||outfitOk(G,null,k))).filter(k=>(k!=="loy"&&k!=="xmas"&&k!=="xfun")||(typeof LOY_SP!=="undefined"&&LOY_SP.includes(f.id)));} /* v1.91.455 (Man): champions join after Loy Krathong and Christmas are over — no festival-only outfits for them until a new event */
function lookFace(f){const o=f.outfit||"base",lk=o==="xmas"&&typeof xmasArt==="function"&&xmasArt(f.id,"happy")?"xmas":o==="xfun"&&typeof xfunArt==="function"&&xfunArt(f.id)?"xfun":o==="loy"&&THAI_IDS.includes(f.id)?"thai":"fight";
  return faceImg(f).replace(faceSrc(f.id,"happy"),faceSrc(f.id,"happy",lk));}
/* v1.91.388 (Man): Baiyok and Pailin get their own "ชุด" tab — the pixel outfit (camp, training, ring) is picked here, the profile picture under the portrait; the two do not follow each other */
const XL_LOOK=["prod_B","pailin"];
function xlOutOf(id){if(!G)return "base";if(!G.xlOut){G.xlOut={};for(const k of XL_LOOK)if(G.pLook&&G.pLook[k]==="xmas")G.xlOut[k]="xmas";} /* old saves: keep what they wear now */return G.xlOut[id]||"base";}
function xlLookTabHTML(f){const cur=xlOutOf(f.id),L=[["base","専用コスチューム",true,""],["xmas","クリスマスのサンタ衣装",typeof xmasDressed==="function"&&xmasDressed(f.id),"クリスマスイベントで解放"],["xfun","クリスマスのおもしろ衣装",typeof xfunOk==="function"&&xfunOk(G,f.id),"クリスマスの夜のエンディングでもらえる"],...(OUTFITS.cny&&outfitOk(G,null,"cny")?[["cny","旧正月の衣装",festOwn(G,"cny",f),"旧正月イベントの贈り物"]]:[])],O=L.find(x=>x[0]===cur)||L[0];
  const tile=([k,n,o,h])=>{const on=cur===k;return `<button class="otile${on?" on":""}${o?"":" lock"}" data-act="${o?"xloutfit":"olock2"}" data-id="${f.id}" data-v="${k}" aria-pressed="${on}" aria-label="${o?esc(n):"未解放"}" ${o?"":`title="${esc(h)}"`}>
      <canvas width="96" height="96" data-sprite="${f.id}" data-outfit="${k}" data-mode="guard"${o?"":` data-sil="1"`}></canvas>${on?`<i class="ochk">${CHECK_PX}</i>`:""}${o?"":`<i class="olk">${LOCK_PX}</i>`}<span>${esc(n.replace(/^ชุด/,""))}</span></button>`;};
  return `<div class="olook2"><div class="olprev"><canvas width="200" height="190" data-sprite="${f.id}" data-floor="1" data-mode="cycle" aria-label="${esc(f.name)}"></canvas>
      <div class="olname"><b>${esc(O[1])}</b><small>着用中</small></div></div>
    <div class="ogrid">${L.map(tile).join("")}</div>${L.some(x=>!x[2])?`<p class="meta center">${LOCK_PX} ${L.filter(x=>!x[2]).map(x=>esc(x[1].replace(/^ชุด/,"")+": "+x[3])).join(" · ")}</p>`:""}
    <p class="meta center">絵をタップして着替え · 服はドット絵のキャラだけ変わる · 会話シーンの立ち絵はプロフィールの絵の下のボタンで別に選べる</p></div>`;}
function lookTabHTML(f){const cur=f.outfit||"base",have=lookOutfits(f),ok=k=>k==="base"||outfitOk(G,f,k),O=OUTFITS[cur]||OUTFITS.base;
  /* outfits unlocked since she last opened this tab get a NEW badge (first visit on an old save: nothing is "new") */
  G.lookSeen=G.lookSeen||{};const unl=have.filter(ok),seen=G.lookSeen[f.id];const isNew=k=>!!seen&&!seen.includes(k);G.lookSeen[f.id]=unl;
  const camp=Object.values(G.F).filter(x=>x.camp==="player"&&x.canon&&KIT_MASK[x.id]&&x.id!==f.id);
  const allBtn=LOOK_FEST.includes(cur)&&camp.some(x=>x.outfit!==cur&&outfitOk(G,x,cur))?`<button class="btn sm gold" data-act="outfitall" data-id="${f.id}" data-v="${cur}">全員にこの服を着せる</button>`:"";
  const tile=k=>{const on=cur===k,o=ok(k),N=OUTFITS[k];
    return `<button class="otile${on?" on":""}${o?"":" lock"}" data-act="${o?"outfit":"olock"}" data-id="${f.id}" data-v="${k}" aria-pressed="${on}" aria-label="${o?esc(N.name):"未解放"}">
      <canvas width="96" height="96" data-sprite="${f.id}" data-outfit="${k}" data-mode="guard"${o?"":` data-sil="1"`}></canvas>${on?`<i class="ochk">${CHECK_PX}</i>`:""}${o?"":`<i class="olk">${LOCK_PX}</i>`}${o&&!on&&isNew(k)?`<i class="onew">新</i>`:""}
      <span>${esc(N.name.replace(/^ชุด/,""))}</span></button>`;};
  return `<div class="olook2"><div class="olprev"><canvas width="200" height="190" data-sprite="${f.id}" data-floor="1" data-mode="cycle" aria-label="${esc(f.name)}"></canvas>
      <div class="olname"><b>${esc(O.name)}</b><small>着用中</small>${UI.oUndo&&UI.oUndo.by===f.id?`<span class="oundo">全員着用済み · <button class="btn sm" data-act="outfitundo">元に戻す</button></span>`:allBtn}</div></div>
    ${LOOK_GROUPS.map(([h,ks])=>{const L=ks.filter(k=>have.includes(k));if(!L.length)return "";const n=L.filter(ok).length;
      const H=UI.olockHint&&UI.olockHint.id===f.id&&L.includes(UI.olockHint.k)?`<div class="olhint px">${LOCK_PX}<span><b>未解放</b>${esc(OUTFITS[UI.olockHint.k].hint)}</span></div>`:""; /* the hint opens right under its own group */
      return `<h4 class="olh">${h} <small>${n}/${L.length}</small></h4><div class="ogrid">${L.map(tile).join("")}</div>${H}`;}).join("")}
    <p class="meta center">絵をタップして着替え · 服はジム・練習・試合のドット絵キャラだけ変わる · 能力には影響なし</p></div>`;}
function recBarHTML(f){const r=f.rec||{},w=r.w||0,l=r.l||0,d=r.d||0,n=w+l+d;if(!n)return `<div class="recb none">試合経験なし</div>`;
  return `<div class="recb"><i aria-hidden="true">${w?`<u class="w" style="flex:${w}"></u>`:""}${d?`<u class="d" style="flex:${d}"></u>`:""}${l?`<u class="l" style="flex:${l}"></u>`:""}</i><span>勝 <b class="greent">${w}</b></span><span>負 <b class="redt">${l}</b></span>${d?`<span>分 <b>${d}</b></span>`:""}</div>`;}
function fighterHTML(f){const mine=f.camp==="player";const P=PROFILES[f.id];
  const tabs=mine?[["rel","プロフィール"],["over","能力"]].concat(skTabOn()?[["skill","スキル"]]:[]).concat(typeof scOn==="function"&&scOn()?[["card","カード​"]]:[]).concat((f.canon&&KIT_MASK[f.id]||XL_LOOK.includes(f.id))&&featOn("look")?[["look","服"]]:[]):[["rel","プロフィール"],["over","能力"]].concat(f.camp==="region"&&hasTree(f.id)&&!skInert(f)?[["skill","スキル"]]:[]).concat(XL_LOOK.includes(f.id)?[["look","服"]]:[]); /* v1.91.45: a regional champion's tree can be looked at while she is still a rival */
  let t=UI.ptab;if(!tabs.some(x=>x[0]===t))t="over";
  /* v1.91.517 (Man: "these pages are so cluttered"): the head is face, name, level, the record as one bar and two tags; age, camp, rating and purse moved into a fold on the history tab */
  const bt=G.belt&&Object.values(G.belt).some(x=>x.id===f.id)?"ターペー・スタジアム王者":(()=>{const v=Object.entries(G.venueBelts||{}).find(([v,ds])=>Object.values(ds).some(b=>b.id===f.id));return v?`チャンピオン${STADIUMS[v[0]].name}`:"";})();
  const head=`<div class="fp-head">${t==="look"?lookFace(f):pFace(f)}<div><h2>${esc(f.full)}</h2>${xpBar(f)}${recBarHTML(f)}<div class="fp-tags">${styleBadge(f,true)}${tierChip(f,1)}${bt?`<span class="beltb">🏆 ${bt}</span>`:""}${mine&&typeof pspChip==="function"?pspChip(f):""}${typeof rsChip==="function"?rsChip(G,f.id):""}</div></div></div>
   <div class="seg ptabs">${tabs.map(([k,n])=>`<button data-act="ptab" data-v="${k}" aria-pressed="${t===k}">${n}${k==="skill"&&(skReady(f)||f.camp==="player"&&G.ramNew&&Object.keys(G.ramNew).length)||k==="look"&&G.newLook&&G.newLook[f.id]?'<i class="tdot2"></i>':""}</button>`).join("")}</div>`;
  let body="";
  if(t==="look")body=XL_LOOK.includes(f.id)?xlLookTabHTML(f):lookTabHTML(f); /* v1.91.357 (Man): outfit tab redesign */
  if(t==="over"){const c=condition(f);const nb=G.bookings.find(b=>b.a===f.id||b.b===f.id);
    body=`${mine&&typeof lbCardHTML==="function"?lbCardHTML(f):""}${styleCardHTML(f)}${hotStreakLine(f)}<div class="fp-over">${radarSVG(f,240)}<div><div class="bars">${bar("コンディション",c,condColor(c))}${bar("疲労",f.fatigue,"var(--warn)")}${bar("士気",f.morale,"var(--blue)")}</div>
      ${mine?`<p class="meta goldt">${masteryLine(f)}</p>`:""}${TRAITS[f.id]&&traitOf(f)?`<p class="meta trov">${TRAIT_PX[traitOf(f)]||""} 潜在能力：<b>${TRAITS[f.id].find(t=>t.id===traitOf(f)).name}</b></p>`:""}<p class="meta">調子 ${formHTML(f)}${nb?` · 次の試合 第${nb.week}週`:""}</p><h4 class="pl-h">詳しい能力</h4>${attrsHTML(f,mine)}</div></div>`;} /* v1.91.629 (Benz 13): the detailed stats are on the page, not one fold deeper */
  if(t==="train"){body=`<div class="fp-train"><div class="tr-anim big" style="background-image:url(${ASSET}${gymBg()})"><canvas width="260" height="200" data-sprite="${f.id}" data-floor="1"></canvas><span class="tr-tag">${PRESETS[f.plan.preset].name}</span></div>
     <div><p class="meta">${PRESETS[f.plan.preset].desc} · 来週の疲労 ${Math.round(projFatigue(f))}</p>${presetPicker(f)}${radarSVG(f,200)}</div></div>`;}
  const tree=t==="skill"&&hasTree(f.id);if(tree)body=skPageHTML(f,mine);else if(t==="skill")body=skillGrid(f,mine)+(SIGNATURE[f.id]?`<details class="sigcard ${hasSignature(f)?"on":""}"><summary><b>${hasSignature(f)?"✦":"🔒"} 必殺技：${SIGNATURE[f.id].name}</b></summary><span class="meta">${SIGNATURE[f.id].desc}${hasSignature(f)?"":` · いま ♥ Lv.${heartLv(f).lv}/7`}</span></details>`:"")+`<details class="skhelp"><summary>スキルの仕組みは？</summary><p class="meta">レベルアップごとにスキルpt 1 · 新しい技はレベルで解放 · 技は3段階まで強化できる · 試合で使えるのは「使用」中の3つだけ · 技名をタップで詳細</p></details>`;
  if(t==="skill"&&!tree)body=traitHTML(f,mine)+body+(mine?ramCardHTML(f):"");
  if(t==="rel")body=relHTML(f)+(mine&&typeof pspFold==="function"?pspFold(f):"")+`<details class="pfold" name="pf"><summary>選手データ</summary><div class="pf-kv">${[["年齢",f.age!=null?`${f.age}歳`:""],["ジム",f.camp==="player"?(G&&G.casual&&G.casual.camp||"シリチャイジム"):f.lab?"バンコクのベクタージム":f.camp==="rival"&&!f.indie?"黄金虎ジム":f.camp==="rookie"?"シリチャイジムの後輩":"フリーの選手"],["階級",f.div],["スタイル",styName(f)],["KO勝ち",recKO(f)],["レーティング",ratingOf(f)],["報酬",f.camp==="player"?`×${fameMult(f).toFixed(2)} 名声による`:""],["ベルト",f.belts&&!bt?"元スタジアム王者":""]].filter(x=>x[1]!=="").map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join("")}</div>${tierYearNote(f)}</details>`;
  if(t==="card"&&typeof scTabHTML==="function")body=scTabHTML(f);
  return head+`<div class="fp-body${tree?" q-page":""}"${(t==="skill"&&!tree)||t==="look"?' data-sk="fpb"':""}>${body}</div>`;}
const SK_AN=Object.fromEntries(ATTRS);
const SK_LINES={kati:["スネの系統","パンチとヒジの系統","ガードと心の系統"],mali:["ヒジの系統","キックとスピードの系統","防御の系統"],rin:["カウンターの系統","試合を読む系統","間合いの系統"],ploy:["コラート・パンチの系統","首刈りキックの系統","虎の壁の系統"],fah:["虎のヒジの系統","捨て身の突進の系統","不敵な笑みの系統"]};
const SK_SHARED=["KO型に育てる","ポイント型に育てる","タフ型に育てる"];const SK_RESET_COST=10000;
const skReady=f=>f.sp>0&&(hasTree(f.id)?(!traitBlock(f)||skillList(f.id).some(k=>!skillBlock(f,k.id).length)):true);
const fmtA=v=>(Math.floor(v*10)/10).toFixed(1).replace(/\.0$/,"");
// v1.31: skill screen — points up top, one line (สาย) at a time, a scrollable list of pixel cards with the upgrade button on each card
const skState=(f,s,mine)=>{const r=(f.skills&&f.skills[s.id])||0;if(!mine)return {r,st:r?"has":"lock"};const B=skillBlock(f,s.id);
  if(r>=3)return {r,st:"max"};if(!B.length)return {r,st:"can"};const nb=B.filter(b=>b.t!=="sp");if(!nb.length)return {r,st:"nosp"};return {r,st:"lock",B:nb};};
const skShort=n=>String(n).replace(/ (line|build)$/i,"").replace(/^(\u0e2a\u0e32\u0e22|\u0e1b\u0e31\u0e49\u0e19)/,""); // v1.89.1: "สายแข้ง"→"แข้ง", "Shin line"→"Shin" on the buttons
/* v1.91.45: hidden power Lv.1–10 · 5 skill points a level · the numbers above are Lv.3 (100%) */
/* v1.91.80 (Man): keep the percentage players know, just say plainly what it is: 100% = the numbers written above; it powers this hidden power only, not the moves */
function trStrength(lv,k){return `${lv>=TR_MAX?"最大 · ":""}この潜在能力は上の数値の ${k}% で発動`;}
function skResetBtn(f){const n=skPointsSpent(f);if(!n)return "";const c=skResetCost(f);
  return `<button class="btn sm skrbtn" data-act="skresetask" data-id="${f.id}" ${c&&G.cash<c?"disabled":""} aria-label="スキルをリセット、返却 ${n}pt" title="スキルをリセット · 返却 ${n}pt · ${c?fmt(c):"初回は無料"}">↺ リセット</button>`;}
function skResetRow(f){const n=skPointsSpent(f);if(!n)return "";const c=skResetCost(f);
  return `<div class="skreset"><span><b>スキルを全部リセット</b><small>${n}pt を返却して、新しく系統を選び直せる · ${c?`費用 ${fmt(c)}`:"初回は無料"}</small></span><button class="btn sm" data-act="skresetask" data-id="${f.id}" ${c&&G.cash<c?"disabled":""}>リセット</button></div>`;}
function skillGrid(f,mine){const L=SKILLS[f.id]||[];const sc=SCHOOLS[L[0]&&L[0].school]||{name:"",motto:""};
  // v1.23: compact — unlocked moves as short rows (tap the name for details), locked ones folded away
  const op=L.filter(s=>(s.lv||1)<=f.lvl),lk=L.filter(s=>(s.lv||1)>f.lvl),eqd=equipped(f);
  const row=s=>{const r=f.skills[s.id]||0,eq=eqd.includes(s.id),k=skillKind(s),o=UI.skOpen===f.id+s.id;
    return `<div class="skrow ${r?"has":""} ${eq?"eq":""}"><button class="skn" data-act="skdesc" data-v="${f.id+s.id}" aria-expanded="${o}">${PIX["sk_"+k.k]}<b>${s.name}</b><span class="pips">${[1,2,3].map(i=>`<i class="${i<=r?"on":""}"></i>`).join("")}</span></button>
     ${mine?`<span class="skb">${r?`<button class="btn sm eqbtn ${eq?"on":""}" data-act="equip" data-id="${f.id}" data-v="${s.id}" ${!eq&&eqd.length>=MAX_EQUIP?"disabled":""}>${eq?"使用中":"使う"}</button>`:""}<button class="plus" data-act="learn" data-id="${f.id}" data-v="${s.id}" ${f.sp<1||r>=3?"disabled":""} aria-label="強化：${s.name}">${r>=3?"MAX":"+"}</button></span>`:""}
     ${o?`<small class="skd">${s.desc}</small>`:""}</div>`;};
  return `<div class="school sm" style="--c:${sc.color}"><b>${sc.name}</b>${mine?`<span class="pill ${f.sp>0?"gold":""}">スキルpt ${f.sp}</span><span class="pill">試合で使用 ${eqd.length}/${MAX_EQUIP}</span>${skResetBtn(f)}`:""}</div>
   <div class="sklist">${op.map(row).join("")||`<p class="meta">まだ解放された技がない</p>`}</div>
   ${lk.length?`<details class="sklock"><summary>ロック中の技 ${lk.length}個 · 次は Lv.${lk[0].lv}</summary>${lk.map(s=>`<div class="sklk"><span>Lv.${s.lv}</span><b>${s.name}</b><small>${s.desc}</small></div>`).join("")}</details>`:""}`;}
// v1.41: visible relationship stages — each one changes how she treats you
const REL_TIERS=[[0,"知り合い","まだあなたを「マネージャー」と固く呼んでいる"],[20,"ジム仲間","雑談するようになり、普通の話題でチャットが来る"],[40,"親しい人","ときどきあなたの名前で呼んでしまう · 自分のことを話してくれる"],[75,"特別な人","いつも名前で呼んでくれる"]];
const relTier=b=>{let i=0;REL_TIERS.forEach((t,k)=>{if((b||0)>=t[0])i=k;});return i;};
function relTierCheck(){if(!G)return;G.relT=G.relT||{};for(const f of Object.values(G.F)){if(!(f.camp==="player"||f.met))continue;const t=relTier(f.bond),o=G.relT[f.id];if(o===undefined){G.relT[f.id]=t;continue;}
  if(t>o){G.relT[f.id]=t;UI.relUp=UI.relUp||[];UI.relUp.push(`${f.name} · ${REL_TIERS[t][1]} — ${REL_TIERS[t][2]}`);}}}
function relHTML(f){const P=PROFILES[f.id],b=f.bond;
  const L=(ok,need,v)=>ok?esc(v):`<span class="lock">🔒 ♥ Lv.${1+Math.floor(Math.min(100,need)/10)}</span>`;
  const chips=(arr,pre,all)=>arr.map((x,i)=>f.know[pre+i]||b>=all?`<span class="tchip">${esc(x)}</span>`:`<span class="tchip lock">???</span>`).join("");
  const GO={love:0,like:1,neutral:2,dislike:3},gl=Object.entries(f.know||{}).filter(([k])=>k.startsWith("gift_")&&GIFTS[k.slice(5)]).sort((x,y)=>(GO[x[1]]??2)-(GO[y[1]]??2));
  const gifts=gl.map(([k,v])=>`<span class="tchip ${v}">${GIFTS[k.slice(5)].name}${v==="love"?" ♥♥":v==="like"?" ♥":v==="dislike"?" ✕":""}</span>`).join("");
  const looks=pLooks(f),cl=lookNow(f),li=Math.max(0,looks.findIndex(x=>x[0]===cl));
  /* v1.91.517 (Man): history in folds with big headings; the two gift boxes that said the same thing are one; one outfit switch instead of six buttons */
  const fold=(t,h,o)=>h?`<details class="pfold" name="pf"${o?" open":""}><summary>${t}</summary>${h}</details>`:"";const H=heartLv(f),full=H.max||heartCapped(G,f);
  return `<div class="pf3"><div class="pf-art"><img src="${pArtSrc(f)}" alt=""></div>
   <div class="pf-sum"><b class="pf-st">${esc(relLabel(G,f,H.lv))}</b><b class="pf-hl num">♥ Lv.${H.lv}</b><div class="bars">${bar("親密度",full?100:H.into/H.need*100,full?"var(--gold)":"var(--red)",`${Math.round(H.total)}`)}${bar("信頼",f.trust,"var(--gold)")}</div>${typeof missGap==="function"&&missGap(G,f.id)>=3?`<div class="missb">💭 会いたい · 会っていない期間 ${missGap(G,f.id)}週</div>`:""}<p>“${L(b>=UNLOCK.personality,UNLOCK.personality,P.personality)}”</p>${looks.length>1?`<details class="pf-dd"><summary aria-label="絵の衣装を選ぶ"><b>${looks[li][1]}</b><i aria-hidden="true">▾</i></summary><div class="pf-ddl">${looks.map(([k,t],i)=>`<button data-act="plook" data-v="${k}" ${i===li?'aria-current="true"':""}>${t}</button>`).join("")}</div></details>`:""}</div></div>
   ${fold("人間関係",(typeof plRel==="function"?plRel(f):"")+relLadderHTML(f)+(f.camp==="player"?`<p class="meta trustx">${trustText(f)}</p>`:""),typeof plNew==="function"&&plNew())}
   ${fold("好き / 苦手",`<h4 class="greent">好き</h4><div class="tchips">${chips(P.likes,"like",UNLOCK.likesAll)}</div><h4 class="redt">苦手</h4><div class="tchips">${chips(P.dislikes,"dislike",UNLOCK.dislikesAll)}</div>`)}
   ${fold(`贈ったプレゼント <small>${gl.length}</small>`,gifts?`<div class="tchips">${gifts}</div>`:"")}
   ${fold("プロフィール",`<div class="pf-kv"><div><span>身長</span><b>${P.height}</b></div><div><span>誕生日</span><b>${L(b>=UNLOCK.bday||f.know.bday,UNLOCK.bday,P.bday)}</b></div><div><span>血液型</span><b>${L(b>=UNLOCK.blood||f.know.blood,UNLOCK.blood,P.blood)}</b></div><div><span>流派</span><b>${esc(P.heritage)}</b></div><div><span>出身</span><b>${esc(P.home)}</b></div><div><span>趣味</span><b>${L(b>=UNLOCK.hobby||f.know.hobby,UNLOCK.hobby,P.hobby)}</b></div></div>`)}
   ${fold("物語と秘密",`<p>${L(b>=UNLOCK.story,UNLOCK.story,P.story)}</p><h4>秘密</h4><p>${L(b>=UNLOCK.secret,UNLOCK.secret,P.secret)}</p>`)}`;}
/* v1.89.11: the relationship ladder — the same label as under the hearts, the current step lit */
function relLadderHTML(f){const H=heartLv(f).lv,cur=relLabel(G,f,H),k=relKind(G,f),away=isAway(G,f.id),pl=!k&&platonic(G,f.id),T=k==="lover"?LOVER_TIERS:pl?FRIEND_TIERS:HEART_TIERS,tierNow=heartTier(H,k==="lover"||k==="promise"||k==="ex"||pl?f.id:undefined);
  const lit=T.reduce((a,[lv],i)=>H>=lv?i:a,0),key=k==="friend"?"親友":tierFor(tierNow,f);
  return `<div class="reltier rlad${typeof isMonoT==="function"&&isMonoT(G,f)?" rmono":""}"><b class="${relIsStatus(G,f)?"hstat":""}">${esc(cur)}</b><small>${esc(away?"戻ってきたらラベルは自動で元に戻る":REL_DESC[key]||"")}</small>
   <ol class="rsteps">${T.map(([lv,n],i)=>`<li class="${i===lit&&k!=="friend"&&k!=="ex"?"on":H>=lv?"done":""}"><i>Lv.${lv}</i>${esc(tierFor(n,f))}</li>`).join("")}</ol>
   ${(()=>{const T=(typeof loveTitle==="function"?loveTitle(G,f):null)||(typeof friendTitle==="function"?friendTitle(G,f):null);return T?`<div class="ltitle${T.k==="mono"?" lmono":""}"><b>${T.k==="mono"?"💍":T.k==="pact"?"🤝":"✦"} ${esc(T.t)}</b><small>${esc(T.d)}</small></div>`:"";})()}
   <p class="meta rcap">この章のハートは最大 Lv.${heartCapLv(G)}${HEART_NEXT[heartCapLv(G)]?` · ${HEART_NEXT[heartCapLv(G)]}`:""}</p>
   <div class="rbranch"${H<6&&!k?" hidden":""}><small>${typeof xlIs==="function"&&xlIs(f.id)?"告白のとき（親密度75）":"分かれ道（親密度75＋信頼40）"}</small><div>${REL_BRANCH.filter(([kk])=>kk!=="pact"||LOVE_IDS.includes(f.id)).map(([kk,n])=>`<span class="${kk===(k||(isPact(G,f.id)?"pact":null))?"on":""}">${esc(n)}</span>`).join("")}</div></div></div>`;}
function giftHTML(id){const f=G.F[id];
  const E=giftsFor(id).map(k=>[k,{...GIFTS[k],bond:giftBond(id,k)}]).sort((x,y)=>(x[1].bond||0)-(y[1].bond||0)||(x[1].only?1:0)-(y[1].only?1:0));
  {const lk=E.filter(([k,g])=>(g.bond||0)>(f.bond||0));const nx=lk[0];const hid=lk.length-(nx?1:0);E.splice(0,E.length,...E.filter(([k,g])=>(g.bond||0)<=(f.bond||0)),...(nx?[nx]:[]));E.hidden=hid;}
  return `<h2>プレゼント：${esc(f.name)}</h2><p class="meta">買ったらすぐ渡す · 1人につき週1個 · 親しくなるほど選べる品が増える${E.hidden?`（あと ${E.hidden}個は隠れている）`:""} · 所持金 ${fmt(G.cash)}</p>${souvHTML(id)}<div class="gifts">${E.map(([k,g])=>{const kn=f.know["gift_"+k],lk=(g.bond||0)>(f.bond||0);
   if(lk)return `<div class="giftbtn lockg"><b>???</b><small>解放 ♥ Lv.${1+Math.floor(Math.min(100,g.bond)/10)}</small></div>`;
   const lw=f.giftL&&f.giftL[k],cd=lw&&gameWeek(G)-lw<6&&(f.giftN||{})[k]?6-(gameWeek(G)-lw):0;
   return `<button class="giftbtn gic" data-act="give" data-id="${id}" data-v="${k}" ${G.cash<g.price?"disabled":""}>${typeof PIC==="function"?PIC("g_"+k):""}<b>${g.name}</b><small>${fmt(g.price)}${cd?` · 最近渡した`:""}</small></button>`;}).join("")}</div>
   <p class="meta glegend">渡したときの反応を見るか、プロフィールで過去に渡したものを確認しよう</p>`;}
/* v1.91.78 (Man): the souvenir bag in the camp page — pick a souvenir, pick who gets it, then her reaction scene */
const souvCount=()=>Object.values(G.souv||{}).reduce((a,b)=>a+(b>0?b:0),0);
const souvHas=()=>!!(G.souv&&Object.keys(G.souv).length)||!!G.region;
function souvBagHTML(){const S=G.souv||{},L=SOUV_IDS.filter(k=>S[k]>0);
  return `<section class="px card cpane on"><h3>おみやげバッグ</h3><p class="meta">地方遠征のときにおみやげ屋で買える（ホテルの夜のメニュー、または帰りのバスの前） · プレゼントと合わせて1人週1個まで渡せる</p>
    ${L.length?`<div class="souvbag">${L.map(k=>`<div class="sv-item">${typeof svPic==="function"?svPic(k,2):""}<span><b>${esc(GIFTS[k].name)}</b><small>${GIFTS[k].pv&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[GIFTS[k].pv]?`の名物${esc(ROAD_DEST[GIFTS[k].pv].name)}`:`おみやげ · ${SOUV_RN[GIFTS[k].souv]}`} · ${S[k]}個</small></span><button class="btn sm gold" data-act="souvpick" data-v="${k}">渡す… ▸</button></div>`).join("")}</div>`:`<p class="meta">バッグは空っぽ</p>`}</section>`;}
function souvGiveHTML(k){const it=GIFTS[k];if(!it)return "";const L=roster(G).filter(f=>GIFT_LINES[f.id]&&!isAway(G,f.id));
  return `<h2>${esc(it.name)}を誰に渡す？</h2><div class="sv-who">${L.map(f=>{const hd=(f.giftC||{})[k],cd=hd||f.giftWeek===gameWeek(G);return `<button class="sv-pc" data-act="give" data-id="${f.id}" data-v="${k}" ${cd?"disabled":""}>${faceImg(f,"sm")}<b>${esc(f.name)}</b><small>${hd?"これはもう持っています":cd?"今週はもう渡した":`♥Lv.${heartLv(f).lv}`}</small></button>`;}).join("")}</div>
    <div class="mfoot"><button class="btn" data-act="closeModal">また今度</button></div>`;}
/* v1.89.23: souvenirs bought on regional trips — free to give, one gift a week like the rest */
function souvHTML(id){const S=G.souv||{},L=SOUV_IDS.filter(k=>S[k]>0&&!((G.F[id]||{}).giftC||{})[k]);if(!L.length)return "";
  return `<h3 class="souvh">遠征で買ったおみやげ</h3><div class="gifts souvg">${L.map(k=>`<button class="giftbtn souv" data-act="give" data-id="${id}" data-v="${k}"><b>${esc(GIFTS[k].name)}</b><small>おみやげ${SOUV_RN[GIFTS[k].souv]} · ${S[k]}個</small></button>`).join("")}</div>`;}
/* when the bars and the verdict point different ways, one line says what the bars leave out */
function vsWhy(me,op,A){const v=verdictOf(A.bestRate,me,op),r=A.bestRate;if(!((v.k<0&&r<.4)||(v.k>0&&r>=.6)))return "";const e=styleEdge(fightStyle(me),fightStyle(op)),hers=r<.4;
  const L=hers?[e<0?`相性：${styName(op)} ＞ ${styName(me)}`:"",(op.vet||0)-edgeOf(G,me)>.4?"相手の方が試合経験が多い":"",me.fatigue>=50?`${me.name}が疲れている`:""]:[e>0?`相性：${styName(me)} ＞ ${styName(op)}`:"",edgeOf(G,me)-(op.vet||0)>.4?`スキルが効いている：${me.name} `:""];
  const t=L.filter(Boolean);return `<p class="vswhy">${hers?"数値はこちらが上。でも ":"数値は相手が上。でも "}${t.length?t.join("と"):hers?"模擬戦ではこちらのほうが多く負ける":"模擬戦ではこちらのほうが多く勝つ"}</p>`;}
function considerHTML(o){const me=G.F[o.a],op=G.F[o.b];const A=adviseCached(o.a,o.b,o.rounds||3);const pct=x=>Math.round(x*100);const v=verdictOf(A.bestRate,me,op);const sc=scouted(op.id);const P=personaOf(op);
  return `<h2>試合データ</h2><div class="vsrow"><div class="vsc">${faceImg(me)}<b>${esc(me.name)}</b>${hotBadge(me,1)}<span class="meta">${styName(me)}</span></div><span class="vs">VS</span><div class="vsc">${faceImg(op)}<b>${esc(op.name)}</b>${hotBadge(op,1)}<span class="meta">${styName(op)} · ${rec(op)}</span></div></div>${styMatchHTML(me,op)}${flavorHTML(o)}${effGap(G,me,op)>.4?`<p class="meta goldt">★ 勝てばポイントと名声にボーナス</p>`:effGap(G,me,op)<-.6?`<p class="meta">この試合は勝っても評判はあまり上がらない</p>`:""}<div class="ocmp">${preCompare(me,op,o)}${vsWhy(me,op,A)}</div>
   ${P?`<p class="quote">“${esc(P.line)}” <span class="meta">— ${esc(P.tag)}</span></p>`:""}${h2hText(op)?`<p class="meta goldt">${h2hText(op)}</p>`:""}
   ${intelHTML(op)}${rinGraphHTML(op)}${(()=>{const CI=coachIntel(me,op,A),L=CI.tier===0?[CI.pct,...CI.news,...CI.adv]:CI.tier===1?[CI.pct]:CI.adv;return L.length?`<div class="ctip cintel"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()} <small class="pill sm isrc lv${CI.tier}">${CI.src}</small></b>${L.map(t=>`<i>${t}</i>`).join("")}</span></div>`:"";})()}
   ${sc?`<div class="planbars">${Object.entries(A.rates).sort((a,b)=>b[1]-a[1]).map(([k,x])=>`<div class="bar"><span>${PLANS[k].name}</span><i style="--v:${pct(x)}%;--bc:${k===A.best?"var(--gold)":"var(--blue)"}"></i><b class="num">${pct(x)}%</b></div>`).join("")}</div>`:""}
   <p class="meta">第${o.week}週 · ${(o.tierName||TIER[o.tier].name)}${op.camp==="rival"?op.lab?" · バンコクのベクター":op.indie?" · フリー":" · 黄金虎":""}${o.fair?" · 順位に影響なし · ファイトマネーは手紙で届く":""}${o.beast?" · 記録に残らない":""}${o.win>=0&&o.lose>=0?` · ファイトマネー ${fmt(o.lose)} · 勝利ボーナス ${fmt(o.win-o.lose)}`:""}</p>
   <div class="mfoot">${coachOn()&&G.offers.some(x=>x.id===o.id)?`<button class="btn" data-act="otip" data-v="${o.id}">クルー・デーンに聞く：受けるべき？</button>`:""}${G.offers.some(x=>x.id===o.id)?`<button class="btn gold" data-act="accept" data-v="${o.id}" ${o.status==="conflict"?"disabled":""}>試合を受ける</button>`:""}<button class="btn ghost" data-act="closeModal">閉じる</button></div>`;}
function actNear(a){let s=0;if(a.w1&&(G.season||1)===1)s+=Math.max(0,a.w1-G.week);if(a.rep)s+=Math.max(0,a.rep-G.rep)*2;if(a.week)s+=Math.max(0,a.week-G.week);if(a.fac)s+=20;if(a.lv)s+=15;return s;}
function campActsHTML(){const pk=UI.modal.pick;if(pk){const a=CAMP_ACTIONS[pk];return `<h2>活動を確定する？</h2><div class="px confirm"><b>${a.name}</b><p class="meta">${a.desc}${a.cost?` · 費用 ${fmt(a.cost)}`:""}</p><p class="meta">1週間に1つだけ</p>${a.mg?`<p class="meta">ミニゲームを自分で遊ぶと腕前しだいの結果 · スキップすると平均的な結果：${a.skip}</p>`:""}</div><div class="mfoot"><button class="btn ghost" data-act="campback">戻る</button>${a.mg?`<button class="btn" data-act="campok">スキップ（平均的な結果）</button><button class="btn primary" data-act="campmg">${JOY_PX}自分で遊ぶ</button>`:`<button class="btn primary" data-act="campok">確定</button>`}</div>`;}
  // v1.23: locked activities stay hidden except the next one to open, so the list stays short
  const all=Object.entries(CAMP_ACTIONS).filter(([k,a])=>!a.hidden&&!(a.yt&&!ytIn(G,a.yt))),open=all.filter(([k,a])=>!campActLocked(G,a)),lockd=all.filter(([k,a])=>campActLocked(G,a));
  const nx=lockd.sort((x,y)=>actNear(x[1])-actNear(y[1]))[0];
  return `<h2>今週のジム活動</h2><p class="meta">1週間に1つ選べる${lockd.length>1?` · まだ ${lockd.length-1}個の活動が隠れている`:""}</p><div class="acts">${[...open,...(nx?[nx]:[])].map(([k,a])=>{const lock=campActLocked(G,a);return `<button class="actbtn ${lock?"lockd":""} ${a.mg?"mg":""}" data-act="campick" data-v="${k}" ${lock||G.campUsed||(a.cost>0&&G.cash<a.cost)?"disabled":""}>${a.mg?`<span class="mgtag">${JOY_PX}MINIGAME</span>`:""}${k==="class"&&(G.season||1)===1&&G.week<=3&&!lock?`<span class="recotag">おすすめ</span>`:""}<b>${a.name}</b><small>${lock?`解放：${lock}`:a.desc+(a.cost?` · ${fmt(a.cost)}`:"")}</small></button>`;}).join("")}</div>`;}
function studInfoHTML(){const n=students(G),cap=studentCap(G),d=studentDemand(G),fee=studentFee(G);
  return `<h2>ムエタイ教室の生徒</h2><div class="px confirm"><img class="face sm" src="${faceSrc("coach")}" alt="" style="float:left;margin:0 10px 4px 0">
   <p>クルー・デーンにムエタイを習いに来る観光客や近所の子どもたち。試合に出る選手ではないが、<b>ジムの主な収入源</b>。毎週月謝を払ってくれる</p></div>
   <div class="kv-row"><span>いま通っている人数</span><b class="num">${n}人</b></div>
   <div class="kv-row"><span>1人あたりの月謝/週</span><b class="num">${fmt(fee)}</b></div>
   <div class="kv-row"><span>週の収入</span><b class="num pos">+${fmt(n*fee)}</b></div>
   <p class="meta">生徒は週に1〜2人ずつ増え、入門希望の数かジムの受け入れ枠まで増える。ジムが最大のときの受け入れは ${STU_MAX}人</p>
   <h3>入門希望 ${d}人の内訳</h3><ul class="mlist"><li>名声 · ジムの看板 · ソンテウ · 公認リング · ジムのランク</li></ul>
   <h3>受け入れ上限 ${cap}人</h3><ul class="mlist"><li>はじめは6 · 講習場 +3/レベル · クルー・デーン強化 +2/レベル · 雇ったコーチ +1/人（最大5）</li></ul>
   ${d>cap?`<p class="meta goldt">入門希望 ${d}人、受け入れは ${cap} · ${capWayText(G)||"ジムの生徒は満員"}</p>`:n<Math.min(d,cap)?`<p class="meta">増える予定：あと ${Math.min(d,cap)-n}人</p>`:""}`;}
function weekCards(r){const R=roster(G);if(!R.length)return "";const P={};(r.prog||[]).forEach(p=>P[p.id]=p);
  return `<div class="wkcards">${R.map(f=>{const p=P[f.id];const nb=nextBooking(f);return `<div class="wkc px">${faceImg(f,"sm")}<b>${esc(f.name)} <span class="lv">Lv.${f.lvl}</span></b>
    <div class="minis"><span>EXP</span>${mini(f.xp/Math.max(1,xpNeed(f))*100,"var(--gold)")}<span>疲労</span>${mini(f.fatigue,f.fatigue>=52?"var(--red)":"var(--warn)")}</div>
    ${p?radarSVG(f,110,p.before):""}<span class="meta">${f.injury?`<span class="redt">ケガ ${f.injury}週</span>`:nb?`試合 第${nb.week}週`:"試合なし"}${f.sp>0?" · <span class=\"goldt\">スキルptあり</span>":""}</span></div>`;}).join("")}</div>`;}
/* v1.90.7: the money tab says where the weekly costs come from (players could not tell what "camp upkeep" was) */
function upkeepParts(G){const t=facTotal(G),lv=campLevel(G),pf=petFood(G),P=[["ジムの基本維持費",1800],[`ジム強化の合計 ${t}レベル × ฿220`,t*220]];
  if(lv>1)P.push([`ジムの拡大（ジム Lv.${lv})`,[0,0,800,1800][lv]]);if(pf)P.push([`ペットのエサ（${(G.pets||[]).length}匹）`,pf]);const ac=acBill(G);if(ac)P.push(["エアコンと空気清浄機の電気代（暑季/煙害シーズン）",ac]);return P;}
function wageParts(G){const P=roster(G).map(f=>[`${f.name} (Lv.${f.lvl||1})`,wageOf(f)]).filter(x=>x[1]>0);
  if(G.staff)G.staff.forEach(k=>STAFF[k]&&P.push([`${STAFF[k].name} · ${STAFF[k].role}`,staffWage(G,k)]));else if(G.fac.assistants)P.push([`アシスタントコーチ ${G.fac.assistants}人`,G.fac.assistants*2500]);
  (G.kids||[]).forEach(k=>KIDS[k]&&P.push([`${KIDS[k].name} · ${KIDS[k].role}`,staffWage(G,k)]));if(typeof CREW!=="undefined"){for(const k in G.crew||{})P.push([`${CREW[k].name} · ${CREW[k].role}`,CREW[k].wage]);P.push(...careParts(G));}return P;}
const kvDetails=(label,total,parts)=>`<details class="kvd"><summary class="kv-row"><span>${label} <small class="meta kvarr">▾</small></span><b class="num neg">-${fmt(total)}</b></summary><div class="kv-sub">${parts.map(([n,v])=>`<div><span>${esc(n)}</span><span class="num">-${fmt(v)}</span></div>`).join("")}</div></details>`;
function incNote(G){const L=[];if(ytKey(G)==="tourist")L.push("今年のテーマは観光客が多い。生徒収入 ×1.2");if(G.disaster&&gameWeek(G)<G.disaster.untilAbs)L.push(`${G.disaster.name} 生徒収入は ${Math.round((G.disaster.inc||0)*100)}%（あと ${G.disaster.untilAbs-gameWeek(G)}週）`);
  return L.length?`<div class="kv-sub">${L.map(t=>`<div><span>${esc(t)}</span></div>`).join("")}</div>`:"";}
/* v1.91.237 (Man): one line for the four-region campaign, so the weekly report shows the province and the regions side by side */
/* v1.91.265: while a rival's price-cut course runs, the weekly report says so */
function clReportLine(){const C=typeof clCut==="function"&&clCut(G);if(!C)return "";const left=C.until-gameWeek(G);
  return `<div class="mnews">🏷️ ジム ${esc(C.gym)}が割引コースを開催。あと ${left}週 · ${C.resp==="match"?"うちも月謝を下げて対抗中（月謝 −15%）":C.resp==="promo"?"うちのキャンペーンで生徒をつなぎ止めた":"うちの入門希望 −20%"}</div>`;}
/* v1.91.517 (Man: "a full page should show 4 fight cards"): the cards carry the tag only; what it does is written in the plan sheet and the opponent sheet */
const flavChips=o=>`${o.otag&&OPP_TAG[o.otag]?`<span class="pill">🥊 ${OPP_TAG[o.otag].n}</span>`:""}${o.cond&&RING_COND[o.cond]?`<span class="pill red">⚠ ${RING_COND[o.cond].n}</span>`:""}`;
const flavorHTML=o=>!o.otag&&!o.cond?"":`<div class="oflav">${o.otag&&OPP_TAG[o.otag]?`<span class="pill sm" title="${OPP_TAG[o.otag].d}">🥊 ${OPP_TAG[o.otag].n}</span>`:""}${o.cond&&RING_COND[o.cond]?`<span class="pill sm red" title="${RING_COND[o.cond].d}">⚠ ${RING_COND[o.cond].n}</span>`:""}<small class="meta">${[o.otag&&OPP_TAG[o.otag]?OPP_TAG[o.otag].d:"",o.cond&&RING_COND[o.cond]?RING_COND[o.cond].d:""].filter(Boolean).join(" · ")}</small></div>`;
/* v1.91.268 foreign-student guest house card (camp ▸ upgrades) */
function frnHTML(){const F=G.frn;if(!F)return "";const nx=F.lv<3?FRN_LV[F.lv+1]:null,cap=frnCap(G),st=F.stars==null?frnStarsNow(G):F.stars;
  const help=roster(G).filter(f=>FRN_HELP[f.id]);
  return `<section class="px card frn"><h3>🏨 外国人生徒の宿舎${F.lv?` · レベル ${F.lv}`:""}</h3>
   ${F.lv?`<p class="meta">いまの生徒 <b>${(F.guests||[]).length}/${cap}</b>人 · レビュー <b class="goldt">${"★".repeat(Math.round(st))}${"☆".repeat(5-Math.round(st))}</b> ${st.toFixed(1)} · 月謝 ${fmt(frnFee(G))}/人/週${frnHigh(G)?" · <b class=\"goldt\">ハイシーズン、予約多数</b>":""}</p>
   <p class="meta">宿舎の維持費 ${fmt(FRN_LV[F.lv].up)} + 食費 ${fmt(FRN_PER)}/人 · 通訳 ${frnInterp(G)?fmt(FRN_INTERP):"ジェームズ先生が通訳（無料）"}/週 · 開業からの累計収支 ${fmt(F.tot||0)}</p>
   <div class="frnhelp"><span class="meta">指導を手伝ってもらう（レビュー+0.5 · 収入+10% · 本人の疲労+6/週）：</span><div class="seg sm"><button data-act="frnhelp" data-v="" aria-pressed="${!F.help}">なし</button>${help.map(f=>`<button data-act="frnhelp" data-v="${f.id}" aria-pressed="${F.help===f.id}">${esc(f.name)}</button>`).join("")}</div></div>`
   :`<p class="meta">県のムエタイ協会から講座開設の誘いが来た。外国人生徒はタイ人の約3.5倍払い、1〜4週間滞在する。レビューがいいと人が増える。26〜40週目はハイシーズン</p>`}
   ${nx?`<button class="btn gold" data-act="frnbuild" ${G.cash<nx.c?"disabled":""}>${F.lv?"拡張":"建てる"}宿舎レベル ${F.lv+1} · ${fmt(nx.c)} · 受け入れ枠 ${nx.cap}人</button>`:`<p class="meta goldt">すべてのレベルを建設済み</p>`}</section>`;}
function frnReportLine(){const F=G.frn;if(!F||!F.lv)return "";return `<div class="mnews">🏨 外国人生徒 ${(F.guests||[]).length}/${frnCap(G)}人 · レビュー ${(F.stars||0).toFixed(1)}★${G.cl&&G.cl.vcut>gameWeek(G)&&!G.cl.vads?" · ベクタージムと予約を奪い合い中":""}</div>`;}
function rgReportLine(){const R=G.region;if(!R||!R.belts)return "";const belts=Object.values(R.belts).reduce((n,v)=>n+Object.keys(v||{}).length,0),cups=(R.cups||[]).length;
  const ser=Object.values(R.champ||{}).find(c=>c&&c.state==="series"&&c.next),nx=R.trip&&R.trip.wk?`次の遠征 第${R.trip.wk}週`:ser?`地方王座戦 第${ser.next.wk}週`:"";
  return `<div class="mnews rgline">🏆 四地方王座戦 · 地方ベルト ${belts}/16 · トロフィー ${cups}/4${nx?` · ${nx}`:""}</div>`;}
function reportHTML(){const r=G.lastReport;const ann=[];
  for(const d of ["A","B"])for(const [id,pos] of Object.entries(r.rank[d]||{})){const f=G.F[id];if(!f||(f.camp!=="player"&&f.camp!=="rival"))continue;
    const m=(r.move&&r.move[d]&&r.move[d][id])||0;ann.push({f,pos,m,d});}
  ann.sort((a,b)=>(b.f.camp==="player")-(a.f.camp==="player"));
  const cut=r.stage==="local"?4:r.stage==="district"?4:0;
  /* v1.91.322 (Man: new players quit after the first weekly report — red "out of zone" and money going down read as losing) — the first weeks of a new camp read as a start, not a verdict */
  const early=(G.season||1)===1&&r.stage==="local"&&r.week<=6;
  const coachEarly=early&&r.week<=3?`<div class="ctip wkcoach"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${r.week===1?"最初の数週は能力が少しずつ上がる。それが普通だ。試合に勝てば、順位のポイントとお金は自然に入ってくる":r.week===2?"ジムは立ち上げたばかり。しばらくは支出が収入を上回る。本当のお金は試合のファイトマネーと特別クラスから入る":`まだ ${20-r.week}週ある、地区大会の締め切りまで。3、4試合勝てばベスト4に入れる`}</span></div>`:"";
  const tu=(r.tierUp||[]).filter(x=>G.F[x.id]),hu=(r.heartUp||[]).filter(x=>G.F[x.id]);
  /* v1.91.285 (Man): the week ends on the good news first — training MVP — before the ranking board */
  const gs=(r.gains||[]).map(x=>{const t=Object.values(x.gains||{}).reduce((a,b)=>a+b,0);const top=Object.entries(x.gains||{}).sort((a,b)=>b[1]-a[1])[0];return {x,t,top};}).filter(g=>G.F[g.x.id]&&g.t>=.05).sort((a,b)=>b.t-a.t);const mvp=gs[0];
  const hi=mvp&&!G.casual?`<div class="wkhi">${mvp?`<div class="wkh mvp">${faceImg(G.F[mvp.x.id],"sm")}<span><small>今週の練習MVP</small><b>${esc(G.F[mvp.x.id].name)}</b><em>総合能力 +${mvp.t.toFixed(1)}${mvp.top&&ATTR_LABEL[mvp.top[0]]?` · ${ATTR_LABEL[mvp.top[0]]} +${mvp.top[1].toFixed(1)}`:""}</em></span></div>`:""}</div>`:"";
  /* v1.91.516 (Man: "too much to read"): the first five reports of a new camp are three numbers and what opens next; the full page folds under "ดูทั้งหมด" */
  const nbR=typeof lean2==="function"&&lean2()&&(G.season||1)===1&&r.week<=5;if(nbR&&typeof plReport==="function")return plReport(r,{hi,coachEarly,hu,tu,ann,cut,early},mvp); /* v1.91.629 (Benz 8) */
  const full=reportFull(r,{hi,coachEarly,hu,tu,ann,cut,early});if(!nbR)return `<h2>週のまとめ 第${r.week}週</h2>${full}`;
  const L=[],me=ann.find(a=>a.f.camp==="player");if(mvp)L.push([`能力 · ${G.F[mvp.x.id].name}`,"",`+${mvp.t.toFixed(1)}`,true]);
  if(G.lean.c0!=null)L.push(["所持金",fmt(G.lean.c0),fmt(r.cash),r.cash>=G.lean.c0]);
  if(me&&G.lean.r1){const o=G.lean.r0,n=G.lean.r1;L.push([`順位 · ${me.f.name}`,o&&o!==n?String(o):"",String(n),!o||n<=o]);}
  return `<h2>週のまとめ 第${r.week}週</h2><div class="nbrep">${campDiffHTML(L)}<p class="goal">${nextGoalText()}</p>
   ${hu.map(x=>`<p class="cr-note">♥ ${esc(G.F[x.id].name)}と仲良くなった Lv.${x.lv}</p>`).join("")}</div><details class="nbfull"><summary>すべて見る</summary>${full}</details>`;}
function reportFull(r,{hi,coachEarly,hu,tu,ann,cut,early}){return `${typeof bustBannerHTML==="function"?bustBannerHTML():""}${weekHeroHTML(r)}${hi}${coachEarly}<p class="goal">${nextGoalText()}</p>
   ${hu.length?`<div class="heartup">${hu.map(x=>`<div class="hu">${faceImg(G.F[x.id],"sm")}<span>親密度：<b>${esc(G.F[x.id].name)}</b> が <b class="hlvn">♥ Lv.${x.lv}</b><small class="meta">${relLabel(G,G.F[x.id],x.lv,true)}</small></span></div>`).join("")}</div>`:""}
   ${tu.length?`<div class="tierup">${tu.map(x=>{const f=G.F[x.id],a=TIER_BY[x.from],b=TIER_BY[x.to],up=b.i>a.i;return `<div class="tu ${up?"up":"down"}">${faceImg(f,"sm")}<span><b>${esc(f.name)}</b> ${up?"に上がった":"に下がった"} <b>${tierIc(b)} ${b.n}</b><small class="meta">（前 ${tierIc(a)} ${a.n}</small></span></div>`;}).join("")}</div>`:""}
   ${ann.length&&cut?`<div class="announce"><div class="ann-h">順位発表 · ${STAGE_NAME[r.stage]}</div>${ann.map(a=>`<div class="ann ${a.f.camp==="player"?"me":""}">${faceImg(a.f,"sm")}<b>${esc(a.f.name)}</b><span class="meta">階級 ${a.d}</span><span class="rk">順位 ${a.pos}</span>${moveIcon(a.m)}${cut?(a.pos>cut&&a.f.camp==="player"&&early?`<span class="pill gold">締め切りまであと ${Math.max(1,20-r.week)}週</span>`:`<span class="pill ${a.pos<=cut?"green":"red"}">${a.pos<=cut?"通過圏内":"圏外"}</span>`):""}</div>`).join("")}</div>`:""}
   ${r.prog?`<details class="prog"><summary class="ann-h">4週間の成長グラフ（タップで表示）</summary><div class="progrow">${r.prog.filter(p=>G.F[p.id]).map(p=>{const f=G.F[p.id];const sum=Object.keys(p.before).reduce((s,k)=>s+(f.a[k]-p.before[k]),0);
     return `<div class="pcell">${radarSVG(f,150,p.before)}<b>${esc(f.name)}</b><span class="meta">総合 ${sum>=0?"+":""}${sum.toFixed(1)}</span></div>`;}).join("")}</div></details>`:""}
   ${rgReportLine()}${clReportLine()}${frnReportLine()}
   ${G.merch&&(G.merch.news||[]).length?`<div class="mnews">${G.merch.news.map(x=>`<div>${esc(x)}</div>`).join("")}</div>`:""}
   <div class="chips3">${G.casual?"":`<span class="chip"><small>生徒</small><b class="num pos">+${fmt(r.inc)}</b></span>`}<span class="chip"><small>支出</small><b class="num neg">-${fmt(r.up+r.wg+(r.debtPay||0))}</b></span><span class="chip"><small>所持金</small><b class="num ${r.cash<0?"neg":""}">${fmt(r.cash)}</b></span></div>
   <details><summary>業界の試合結果（${r.log.length})</summary><div class="log">${r.log.map(l=>`<div>${esc(l)}</div>`).join("")||"<div>平穏な一週間</div>"}</div></details>`;}
// v1.81.1: "what's new" popup — shows once per save after loading, for players who started before this update
/* v1.87: gacha machine popup */
/* v1.91.544: the draw itself reads this table too (gbRoll), so the odds on screen can never differ from the real ones */
const GB_RATES={n:[["SSR",3],["SR",22],["R",25],["N",50]],xmas:[["SSR",4],["SR",22],["R",34],["N",40]],loy:[["SSR",4],["SR",23],["R",38],["N",35]],four:[["SSR",3],["SR",22],["R",25],["N",50]]};
const gbRoll=(box,x)=>{let c=0;for(const [r,p] of GB_RATES[box]){c+=p;if(x<c/100)return r;}return "N";};
/* v1.91.541: Baiyok and Kru Daeng have no "<id>_casual" file — their SSR reveal asked for one that does not exist */
const CARD_FIG={prod_B:"npc_baiyok_casual",coach:"coach",tani:"npc_tani_smile"};
const cardFig=C=>`${ASSET}${C.ci||(C.xg&&typeof xmasArt==="function"&&xmasArt(C.c))||CARD_FIG[C.c]||C.c+"_casual"}.webp`;
function gbPreload(){if(GB.pre&&GB.pre[GB.box])return;GB.pre=GB.pre||{};GB.pre[GB.box]=1;const L=Object.keys(CARDS).filter(k=>CARDS[k].r==="SSR"&&(GB.box==="loy"?CARDS[k].lg:GB.box==="xmas"?CARDS[k].xg:GB.box==="four"?CARDS[k].g4:CARDS[k].g));
  L.forEach(k=>{const C=CARDS[k];const srcs=/team/.test(k)?["mali","rin","kati","ploy","fah"].map(c=>`${ASSET}${c}_${C.lg?"thai":C.xg?"xmas":"casual"}.webp`):[cardFig(C)];srcs.forEach(u=>{const im=new Image();im.src=u;});});}
function gbCost(){return GB.box==="loy"?LG_COST:GB.box==="xmas"?((G.xmasFree||0)>0?0:XG_COST):GACHA_COST;}
function gbPityLeft(){return GB.box==="loy"?Math.max(1,LG_PITY-(G.lgPity||0)):GB.box==="xmas"?Math.max(1,XG_PITY-(G.xgPity||0)):Math.max(1,GACHA_PITY-((GB.box==="four"?(G.g4||{}).pity:G.pity)||0));}
function gbCutHTML(s){const C=CARDS[s.id];const team=/team/.test(s.id)?["mali","rin","kati","ploy","fah"]:null;
  const ims=team?team.map(c=>`${ASSET}${c}_${C.lg?"thai":C.xg?"xmas":"casual"}.webp`):[cardFig(C)];const n=ims.length;
  return `<div class="gbglow"></div><div class="gbrays"></div><div class="gbteam">${ims.map((src,i)=>{const off=i-(n-1)/2,h=n>1?74-Math.abs(off)*6:92;
    return `<div class="m" style="left:${50+off*21}%;z-index:${10-Math.abs(off)}"><img src="${src}" alt="" style="height:${h}%;animation-delay:${.12*Math.abs(off)+.05}s"></div>`;}).join("")}</div>
    <div class="gbssr"><b>SSR</b><span>${esc(C.t)}</span></div>`;}
function gbMultiHTML(s){const RO={N:0,R:1,SR:2,SSR:3},L=s.multi,nw=L.filter(r=>r.isNew).length;
  return `<div class="gbmulti">${L.map((r,i)=>{const C=CARDS[r.id],RR=CARD_R[C.r],a=CARD_ART[r.id];const src=a&&a.f?`${ASSET}${a.f}${/\./.test(a.f)?"":".webp"}`:cardFig(C);
    return `<button class="gbm" data-act="cardinfo" data-v="${r.id}" data-rarity="${C.r}" style="--rc:${RR.c};animation-delay:${.06*i}s"><span class="gbmi" style="background-image:url(${src})"></span><b>${C.r}</b>${r.isNew?'<i class="gbmn">NEW</i>':""}<small>${esc(C.t)}</small></button>`;}).join("")}</div>
   <p class="gbmsum">新しいカード ${nw}枚 · ダブり ${L.length-nw}枚（強化か星のかけらに分解）</p>
   <div class="gbacts" style="animation-delay:.7s"><button class="btn gold" data-act="gok">OK</button></div>`;}
function gbRevealHTML(s){if(s.multi)return gbMultiHTML(s);const C=CARDS[s.id],RR=CARD_R[C.r],res=s.res,o=(G.cards||{})[s.id]||{},d0=.45+RR.s*.14,who=C.who||cardWho(C.c);
  const q=(C.r==="SR"||C.r==="SSR")?(C.q||cardBlurb(C)):"";
  return `<div class="ccard big gbcard" data-rarity="${C.r}" style="--rc:${RR.c}">${cardArtHTML(C)}<span class="tstar">${Array.from({length:RR.s},(_,i)=>`<i style="animation-delay:${.45+i*.14}s">★</i>`).join("")}</span><b>${esc(C.t)}</b><small>${C.r} · ${esc(who)}</small></div>
    <span class="gbtag ${res.isNew?"new":"dup"}" style="animation-delay:${d0}s">${res.isNew?"新しいカード！":res.canUp?"ダブり！ 強化できるようになった":"ダブり！ 星のかけらに分解用に取っておこう"}</span>
    ${q?`<p class="gbq" style="animation-delay:${d0+.25}s">“${esc(q)}” <em>— ${esc(who)}</em></p>`:""}
    <div class="gbacts" style="animation-delay:${d0+.4}s">${res.isNew?`<button class="btn" data-act="cardplay" data-v="${s.id}">お話を見る</button>`:`<button class="btn" data-act="cardinfo" data-v="${s.id}">${res.canUp?"⬆ 強化しに行く":"カード画面"}</button>`}<button class="btn gold" data-act="gok">OK</button></div>`;}
function gboxHTML(){const loy=GB.box==="loy",xm=GB.box==="xmas",four=GB.box==="four",s=GB.st,cost=gbCost(),ok=(G.dust||0)>=cost;
  const rates=GB_RATES[GB.box].map(([r,p])=>`<span class="rr" style="color:${CARD_R[r].c}">${r}</span><span class="bar" style="color:${CARD_R[r].c}"><i style="width:${p}%"></i></span><span class="pc">${p}%</span>`).join("");
  const pity=loy?LG_PITY:xm?XG_PITY:GACHA_PITY,left=gbPityLeft();
  return `<div class="gbhead"><h2>${loy?"ロイクラトンガチャ":xm?"クリスマスガチャ":four?"四地方ガチャ":"シリチャイジムのガチャ"}</h2><span class="gbdust">✦ ${G.dust||0}</span><button class="gbq-btn" data-act="gboxq" aria-label="排出率と天井">?</button></div>
  <div class="gbstage ${loy?"loy":xm?"loy xmas":four?"four":""}" data-act="gskip">
   <canvas width="180" height="240" data-gbox="1"></canvas>
   ${s?"":`<button class="gbhit" data-act="gpull" aria-label="ガチャを回す 使用 ${cost}星のかけら"></button>`}
   <div class="gbcut ${s&&s.fired.cut&&!s.shown?"on":""}">${s&&s.fired.cut&&!s.shown?gbCutHTML(s):""}</div>
   <div class="gbrev ${s&&s.shown?"on still":""}">${s&&s.shown?gbRevealHTML(s):""}</div>
   <div class="gbflash"></div>
   <div class="gbhint ${s||ok?"blink":""}" ${s&&s.shown?'style="display:none"':""}>${s?"タップでスキップ":ok?`マシンをタップして回す · ${cost?cost+"✦":"無料！"}`:`星のかけらが足りない · 必要 ${cost}✦`}</div>
   ${UI.gq?`<div class="gbsheet"><div class="gbsbox"><h3>カードの排出率</h3><div class="gbrt">${rates}</div>
     <div class="gbpity">SSR確定は ${pity}回ごと · 持っていないカードが出る<br>あと <b>${left}</b> 回でSSR確定<div class="gbmeter"><i style="width:${Math.min(100,(pity-left)/pity*100)}%"></i></div></div>
     <p>${loy?"このガチャはロイクラトンの期間だけ ":xm?"このガチャはクリスマス〜年末年始だけ ":""}${four&&(G.g4||{z:[]}).z.length<4?`<b>地方王者に勝つたびに、その地方のカードが10枚ずつ増えます</b><br>`:""}持っているカードが出るとダブりとして保管。カード画面で強化に使うか、星のかけらに分解できる</p>
     <button class="btn" data-act="gboxq">閉じる</button></div></div>`:""}
  </div>
  ${s?"":gbFootHTML()}`;}
const gbPool=()=>Object.keys(CARDS).filter(k=>{const C=CARDS[k];return GB.box==="loy"?C.lg:GB.box==="xmas"?(C.xg&&cardOpen(G,k)):GB.box==="four"?(C.g4&&(!C.zone||(G.g4||{z:[]}).z.includes(C.zone))):(C.g&&!C.lg&&!C.xg&&cardOpen(G,k));});
function gbFootHTML(){const P=gbPool(),own=P.filter(k=>(G.cards||{})[k]).length,RO={SSR:0,SR:1,R:2,N:3};
  const feat=P.filter(k=>CARDS[k].r==="SSR"||CARDS[k].r==="SR").sort((a,b)=>RO[CARDS[a].r]-RO[CARDS[b].r]||(!!(G.cards||{})[a])-(!!(G.cards||{})[b])).slice(0,3);
  const img=k=>{const C=CARDS[k],a=CARD_ART[k];return a&&a.f?`${ASSET}${a.f}${/\./.test(a.f)?"":".webp"}`:cardFig(C);};
  const pity=GB.box==="loy"?LG_PITY:GB.box==="xmas"?XG_PITY:GACHA_PITY,left=gbPityLeft(),base=GB.box==="loy"?LG_COST:GB.box==="xmas"?XG_COST:GACHA_COST,free=GB.box==="xmas"?(G.xmasFree||0):0,c1=free?0:base,c10=base*Math.max(0,10-Math.min(free,10)),d=G.dust||0;
  return `<div class="gbfoot ${GB.box}">
   <div class="gbbtns"><button class="btn" data-act="gpull" ${d>=c1?"":"disabled"}>1回引く · ${c1?c1+"✦":"無料！"}</button><button class="btn gold" data-act="gpull10" ${d>=c10?"":"disabled"}>10回引く · ${c10}✦</button></div>
   ${feat.length?`<div class="gbfeat"><small>このガチャの注目カード</small><div>${feat.map(k=>{const C=CARDS[k];return `<button class="gbf" data-act="cardinfo" data-v="${k}" data-rarity="${C.r}" style="--rc:${CARD_R[C.r].c}"><span style="background-image:url(${img(k)})"></span><b>${C.r}</b>${(G.cards||{})[k]?"<i>所持</i>":""}</button>`;}).join("")}</div></div>`:""}
   <div class="gbinfo"><div class="gbpb"><span>SSR確定まであと <b>${left}</b> 回</span><div class="gbmeter"><i style="width:${Math.min(100,(pity-left)/pity*100)}%"></i></div></div><span class="gbown">🃏 ${own}/${P.length}</span></div>
   <div class="gbrates"><small>排出率</small>${GB_RATES[GB.box].map(([r,p])=>`<span style="color:${CARD_R[r].c}">${r} ${p}%</span>`).join("")}</div></div>`;}
/* v1.91.71 (Man): a fresh popup for the manager's face only — the v1.90 Loy Krathong list is retired */
const PATCH_AV={id:"1.91.71",ver:"Muay Thai Moe v1.91",title:"マネージャーに見た目ができた",lead:"ドット絵キャラもアニメ風の半身絵も、自分で着せ替えできるようになった。設定 → キャラを編集 から選べる",items:[
 ["🧑‍💼","あなたのアニメ風立ち絵","マネージャーにも女の子たちと同じタッチの半身絵。性別・髪型・帽子・髪色・肌の色・目の色・服・服の色・ズボン・メガネ、選んだものがすべて反映。表情は6種類試せる"],
 ["✏️","キャラはいつでも編集可能","設定 → キャラを編集 で、名前・見た目・服をいつでも変えられる。難易度とシードは変わらない。気が変わったら「元に戻す」"],
 ["🎲","ボタン一つで全部ランダム","全部ランダムボタンで、あだ名・性別・見た目・服・アクセサリーまでまとめてランダムに。新しく始めるときもキャラ編集のときも使える"],
 ["🎬","会話シーンで女の子たちと並ぶ","「シーンで試す」でカティと並んで話す自分を見られる。自分を見たくなければ、設定の「会話シーンに自分を表示」をオフに"]],
 foot:"マネージャー、今日はおしゃれですね。誰かと約束ですか？ ✦"};
/* v1.91.80 (Man): a second popup, shown after the manager one — opponent intel, Rin, tape prices */
const PATCH_TAPE={id:"1.91.80",ver:"Muay Thai Moe v1.91",title:"対戦相手の映像、クルー・デーン、そしてリン",lead:"試合前に相手をもっと深く知れるようになった。知れば知るほど、クルー・デーンのアドバイスも的確に",items:[
 ["🎞️","クルー・デーンは分かる範囲で見立てる","映像を見ていなければ、クルーが言えるのは業界のうわさとざっくりした勝率だけ。前に戦ったことがあれば、そのときの相手を覚えている。映像を見れば、作戦、対策、気をつける点まで詳しく教えてくれる"],
 ["📊","リンの映像分析","リンがジムにいれば、映像を見たとき相手の過去の成長グラフが見られる。勢いがあるのか止まっているのか、試合当日どのくらい強いのか"],
 ["💸","映像の値段は試合しだい","大きな試合、強い相手、名選手、四地方王座戦の試合は映像が高い。ジムが有名になるほどテープ屋はふっかけてくる。映像室での半額は今までどおり"],
 ["🧑‍🏫","クルー・デーンの呼び出し","4週ごとに、クルー・デーンが弟子の弱点・潜在能力・ムエタイ技について話をしてくれる。試合前の比較画面の「スタミナ」は「タフさ」に名前が変わった"],
 ["✨","潜在能力がより強力に","潜在能力をLv.3より上に強化すると、1レベルごとに+10%（以前は5%）、最大170%。後から入った選手には、足りなかったスキルptが戻された"]],
 foot:"リンが対戦相手全員のデータを集めておきました。マネージャーはテープを買ってくるだけ。あとは私がやります ✦"};
const PATCH_FIX={id:"1.91.111",ver:"Muay Thai Moe v1.91.111",title:"シリチャイジムからのレポート",lead:"1年目の大会の流れをストーリーに合わせ、リング・手紙・ジム生活の細かいところを仕上げた",items:[
 ["🏆","1年目の決勝は脚本どおり","1年目、プロイはゲームが自動で決める試合では負けず、カティとは別の山に入る。ファーとマリも同じ。カティとマリが準決勝に勝てば、5ラウンドの決勝でライバルと当たる"],
 ["🥊","ベルトへの道がはっきり","最初のベルトはトーナメントで獲得。防衛戦は1試合だけ。ベルトを失ったらまた挑戦し直し。出場できるのは自分のクラス（AかB）だけ"],
 ["⚡","デスマッチの開催が増えた","開催週を増やし、参加者がそろわないときの組み合わせを修正。大会がちゃんと最後まで進むように"],
 ["✉️","逃げた鶏と牛が手紙を出すように","一度会ったあとは、それぞれ3週ごとに郵便受けへ挑戦状が届く。相手はうちのジムに合わせて強くなる"],
 ["🎬","優勝の絵と市場のシーン","ベルトやトロフィーをもらうとき、リングには選手2人だけでレフェリーはいない。勝者は花火の中で手を挙げる。週末市場の散歩は市場の背景に戻った"],
 ["🎞️","対戦相手の映像とリン","映像の値段を数百〜数千バーツに調整。リンが3週ごとに無料で映像を見てくれる。立ち絵の多くが、よりくっきりした元絵に変わった"]],
 foot:"クルー・デーンからの伝言：しっかり練習して、手紙は全部読んで、リングサイドで会おう！ ✦"};
/* popups queue up in order; each one is closed on its own */
const PATCH_TANI={id:"1.93",ver:"Muay Thai Moe v1.93",title:"バナナの木立から笑い声",lead:"シリチャイジムに、自分で見つける新しい物語。ほんの少しだけ教えておく",items:[
 ["🪷","ジムの功徳","ジム裏のバナナの木立で何かが目を覚ました…ときどきタンブンしておこう。ジム活動で見られる"],
 ["🐾","ペットにレベル","ホーム画面のペットボタンを押して、毎週一緒に遊ぼう。ジムにどれだけ役立つか分かってくる"],
 ["📻","ムエタイ・クイズ 七つの石臼","ラジオをよく聞いておこう。いつか番組に招待されるかも"],
 ["💖","バイヨックとパイリン","あの二人が、うちのジムを違う目で見始めた…"],
 ["🌳","新しいシーン","新しい背景。どのシーンも、ふさわしい場所で起きる"],
 ["✨","仕上げ","ドット絵アイコン、鮮やかなキャラ絵、ほかにもいろいろ。探してみて"]],
 foot:"クルー・デーンからの伝言：たまにはタンブンしろよ ✦"};
const PATCH_SKN={id:"1.94",ver:"Muay Thai Moe v1.94",title:"メーマイ・ムエタイ風のスキル名",lead:"全員のスキルに新しい名前。よりムエタイの技らしい響きに。強さは何も変わらない",items:[
 ["🥊","技名をまるごと刷新","カティ、マリ、リン、プロイ、ファーのスキル名を、メーマイ・ルークマイなどムエタイの技名風に変更。それぞれターサオ、チャイヤー、ロッブリー、コラート、虎の流儀の香りは残したまま。能力も強化したスキルもそのまま"],
 ["♟️","リンが一手を指す","リンの技の一部はタイ将棋（マークルック）から名前をもらった。「三手先を読む」「王を追い詰める」、伝説級は「詰み」"],
 ["🐯","プロイは自分自身の強さで","プロイのスキルはもう姉に頼らない。コラートの虎の力そのものの系統になった"],
 ["🪞","バイヨックのスキルツリー完成","バイヨックがうちのジムに来たら、他のヒロインと同じ3系統のスキルツリーを持つ。一度見た技を返せる反射の系統も"],
 ["👁️","写し目","バイヨックのパッシブスキル。ラウンドが終わると、相手が一番当てた攻撃を覚え、次のラウンドでその攻撃をより強く正確に返す"]],
 foot:"クルー・デーンいわく、技の名前は変わっても汗の量は同じだぞ ✦"};
const PATCH_MG={id:"1.95",ver:"Muay Thai Moe v1.95",title:"クロンケークがジムじゅうに響く",lead:"ミニゲームに新曲が加わり記録を狙える。リングの一撃もずっしり重く",items:[
 ["🥁","新曲9曲","サンドバッグとソムタムに、やさしい・ふつう・むずかしいが各3曲。曲ごとに音楽と背景が違う。譜面はいつも同じ。ベスト記録は曲ごとに保存。全曲SとFULL COMBOを目指そう。毎週入れ替わる今週の曲もある"],
 ["🥗","プラー姉さんの店が勝負を挑む","テーウおばさんの店の向かいに、プラー姉さんのソムタム屋が客を奪いに来た。正確に叩けば売上で上回れる。テーウおばさんがずっと実況してくれる"],
 ["🏃","新しい徒競走","ボタン連打だけでOK。構えて、3つの赤ランプが緑に変わったらスタート。実況が会場じゅうで応援してくれる"],
 ["💥","打撃がより重く","減った体力は跡が残る。ラウンド開始の表示。KOのときはスローで最後の一撃。賞金が財布に飛び込み、いい物が出そうなときはスマホが震える"],
 ["🎨","ミニゲーム画面を一新","背景の絵がついたカードから曲を選ぶ。終わると新記録かどうか曲のバナーで分かる。叩くボタンと混ぜるボタンはノーツと同じ色に"]],
 foot:"テーウおばさんからの伝言：プラー姉さんの店に負けるんじゃないよ ✦"};
/* v1.91.200 (Man): the running update gets its own note, so players who already read v1.95 see it too */
const PATCH_RUN={id:"1.96",ver:"Muay Thai Moe v1.96",title:"ジムのトラックと運動会",lead:"徒競走はジム仲間との100mだけじゃない。選手のスピードとタフさが一歩ごとに効いてくる",items:[
 ["🏃","ジムのトラック3種","自分の記録の影と競う100mタイムアタック · 1対1の対決 · 4人で走る400mは、まず太鼓のリズムに合わせて押し、最後にスパート"],
 ["🪜","郡の5人に挑戦","対決モードには挑戦のはしご。バイクタクシーのワンおじさんから、郡で一番速い人まで。走り方はみんな違う。1人勝つごとに次の相手が現れる"],
 ["✉️","手紙で徒競走の挑戦","郵便受けをよく見ておこう。ライバルジムの誰かが、お寺の広場で走ろうと挑戦してくる週がある。勝つとジム全体の名声と士気が上がる"],
 ["🎌","4色4レーンの運動会","年の真ん中に100mと400m、綱引き、そして円が縮むぴったりのタイミングでバトンを渡す4×100mリレー。最後は表彰台で結果発表 · 年によっては思わぬゲストが走りに来るかも"],
 ["🎨","ドット絵ゲーム風の見た目","すべてのミニゲームにドット絵の枠・ボタン・数字。ミニゲームの曲が流れている間、他の曲は止まる"]],
 foot:"クルー・デーンからの伝言：走るのが速いだけじゃダメだ。バトンも渡せなきゃな ✦"};
/* (Man): players asked which style beats which — the in-game guide and the style edge on fight sheets */
const PATCH_GUIDE={id:"1.97",ver:"Muay Thai Moe v1.97",title:"ゲームガイド登場",lead:"ジムで分からないことがあったら、ガイドを開こう。練習からリングまで全部そろってる",items:[
 ["📘","ゲームガイド","右上の歯車を押して、本の形の「ゲームガイド」ボタンを押そう。「ジムの1週間」「練習と映像」「リングの上」「スキル」「恋」「カード」「用語集」など11章。短くて読みやすい"],
 ["🥊","相性表","5つのムエタイスタイル（ハードパンチ、フットワーク、プレッシャー、接近戦、カウンター待ち）の表。それぞれ2つに強く2つに弱い。どの選手がどのスキル系統でスタイルを変えられるかも分かる"],
 ["🎞","有利・不利","相手の映像を見ると、試合データと試合プランに両者のスタイルが表示され、「有利」「不利」「互角」のラベルがつく。不利なら、ジムの中で誰がその相手に有利かも教えてくれる"],
 ["💡","スタイル横の「？」ボタン","試合中にスタイル横の「？」をタップすると、スタイルの章がすぐ開く。読み終わったら元の画面に戻れる"]],
 foot:"クルー・デーンからの伝言：ガイドを読んだら、練習も忘れるなよ ✦"};
/* (Man): the in-game popup for the camp-art update — short teasers, no spoilers */
const PATCH_CAMP={id:"1.98",ver:"Muay Thai Moe v1.98",title:"生まれ変わったジム",lead:"シリチャイジムがまるごと生き生きとした。朝、夕方、雨の日にジム画面を開いてみよう",items:[
 ["🏕️","昼も夜もジム","ジムには朝・夕方・夜があり、遊んでいる間に自然に移り変わる。暗くなるとジムに明かりがともり、雨の日は子どもたちが軒下に駆け込み、サンドバッグはパンチに合わせて揺れる · 前のジムが好きなら、設定で「クラシックなジム」をオンに"],
 ["📸","ジム自慢カード","ジム画面のジム自慢カードボタンを押して、天気とカードの柄を選び、選手を並べて手を挙げさせたら、ステッカーとして保存してストーリーに貼れる · 毎年のグローブは長く遊ぶほどかっこよくなる"],
 ["🏃","新しい400m走","円がランナーに向かって縮んだときに押して、最後の120mは全力で連打"],
 ["🐓","いたずらなペット","変な請求書がジムに届く週があるかも。誰のしわざか当ててみて"]],
 foot:"クルー・デーンにも新しい服があるんだぞ ✦"};
/* v1.91.218 (Man): popup for camp troubles and yearly seasons — short teasers */
const PATCH_TROUBLE={id:"1.99",ver:"Muay Thai Moe v1.99",title:"ジム生活は練習だけじゃない",lead:"雨、煙害、暑さ、そして地区のご近所さんが、毎年マネージャーの腕を試しに来る",items:[
 ["🌧️","年間の季節","雨季はピン川が地区にあふれ、乾季は約束どおり煙害がやって来て、暑季の練習場はオーブンのよう。年によってはエルニーニョまで寄ってくる"],
 ["🛠️","防災の強化","ジムのかさ上げ、空気清浄機、練習場のエアコンはジム強化画面にある。一度買えば毎年使える。ただし安くないし、電気も食うぞ"],
 ["🐒","村のトラブル","停電、ポンプ故障、ワゴン車の故障、村のごたごたまで。お金で解決するか、自分で汗をかくか。ジムが大きくなるほど修理代も高くなる"]],
 foot:"クルー・デーンからの伝言：お寺の犬のダーンに会ったら、バンテージに気をつけろ ✦"};
/* v1.91.222 (Man): popup for live selling and camp merch — short teasers */
const PATCH_LIVE={id:"2.0",ver:"Muay Thai Moe v2.0",title:"シリチャイジムのライブ販売",lead:"女の子たちが本格的にジムのグッズをライブ販売。ジムに自分たちの在庫もできた",items:[
 ["📱","生まれ変わったライブ配信","女の子たちは半身で画面に登場し、性格どおりにコメントに答え、表情も感情で変わる。それぞれのファンが自分の推しについて質問してくる"],
 ["⚡","ライブはいつも波乱","ライブ中の予想外の出来事と、フレームに入ってくるジム仲間に注意 · 毎回来る常連の視聴者もいる"],
 ["📦","ジムの在庫","売る物は先に発注しておく必要がある。ジム管理 ▸ グッズにある · ライブ中に売り切れたら予約を受けられるけど、発送を忘れずに"],
 ["🛍️","ジムのおみやげ屋","ジム強化画面で建てられる。毎週自動で売れる · 試合に勝つと売れ行きが上がる"]],
 foot:"金の帽子をかぶったおじさんが、まけてくれないかって聞いてたぞ ✦"};
/* v1.91.245 (Man): popup for the gift box, village news, smarter training and new stories — short teasers */
const PATCH_V21={id:"2.1",ver:"Muay Thai Moe v2.1",img:"discord/news/rin_v2.1.jpg",title:"味わい豊かなジム生活",lead:"毎日もらえる物、毎週動く地区のニュース、そして少し頭を使う練習",items:[
 ["🎁","デイリーギフト","画面上部のギフト箱を押して毎日チェックイン。プレイ時間でも何かもらえる · 28日連続でSRカードが待っている"],
 ["📰","地区ニュース · ジム順位","ジム画面のニュースは地区で本当に起きた出来事から · うちのジムの順位は 試合 ▸ 順位 で確認"],
 ["🥊","賢く練習","ハードな練習を長く続けると体が頭打ちになる · 試合の週に軽めにしてみよう。理由が分かるはず ✨"],
 ["📋","クルー・デーンがプランをまとめる","ジム全体の練習プランと試合プランを1画面で確認。ジムが大きくなったら、クルーのおすすめで一括確定できる"],
 ["🐯","新しいストーリー","黄金虎ジムには片づけるべきことがある · バイヨックとパイリンにも自分の物語が増えた"],
 ["🃏","新カード46枚","ガチャにRランクのカードが登場 · 女の子たち、クルー・デーン、ナーン・ターニー、バイヨック、パイリンに新カード。笑える話から怪談まで · SRカードの一部には隠し絵も"]],
 foot:"リンが全部ノートに書いておきました。マネージャーは遊んできてください ✦"};
/* v2.2 (4 Dec 2026): Christmas — Rin posts this to Discord; in the game the Christmas popup stands in for it */
const PATCH_V22={id:"2.2",ver:"Muay Thai Moe v2.2",postAt:"2026-12-04T12:00",img:"discord/news/rin_v2.2.jpg",title:"シリチャイジムのサンタ",lead:"クリスマスイベント開催中 12月4日〜1月4日 · 設定画面でコード XMASMOE69 を入力するとイベントに参加できます",items:[
 ["🎁","学校でプレゼント配り","何度でも遊べるミニゲーム。ドイホーム村の子どもたちに合ったプレゼントを選んであげよう · うまくいくとクリスマス衣装、無料ガチャ、女の子たちと街のイルミネーション散歩"],
 ["🦌","ニセのトナカイ","トゥムがトナカイの着ぐるみで帰ってきた。テーウおばさんが2日ごとに手紙で呼び出してくる"],
 ["🎅","ニセサンタ包囲作戦","ターペー門で9連戦 · プレゼント配りで最高段階に達すると解放（2日以上プレイ後）"],
 ["🃏","クリスマスガチャ","新カード38枚、1回ずつでも10連でも · クリスマスの幸せゲージがあり、ためるとサンタ帽、ジムカードのテーマ、SRカード選択がもらえる"],
 ["🏠","クリスマス仕様のジム","ジムは一か月じゅう自分でライトとリースで飾りつけ · クリスマスの飾り24個、週に1個無料 · 夜には誰かが空を飛んでいく"],
 ["📸","Discordでジム自慢","ジムを飾ったら 🎄 クリスマスのジム飾り部屋に写真を投稿して、ロールとプレゼントコードをもらおう · 1月5日、クルー・デーンが美しいジム3つを抽選し、金の枠とクリスマスカードを贈る"]],
 foot:"メリークリスマスです、マネージャー ✦ リンは部屋の前に靴下を吊るしておきました"};
const PATCH_V23={id:"2.3",ver:"Muay Thai Moe v2.3",img:"discord/news/rin_v2.3.jpg",title:"クリスマス完全版",lead:"クリスマスイベントの画面を一新、何を押せばいいか迷わない · ハードモード、25日の夜のシーン、そして悪霊祓いが挑戦してくる",items:[
 ["🎄","新しいクリスマス画面","進捗バーが一番上、その下に「今日できること」リスト。まだやっていないことには印、やったらいつまた来られるか表示 · ヌット先生が毎日1通リマインドの手紙をくれる"],
 ["🔥","プレゼント配り・ハードモード","プレゼント配りで900に届くと解放 · 箱は6つ、最初の子からカードは文字だけ · 端末にトップ5のスコアを保存 · 店では売っていない星明かりシリーズの飾りがもらえる"],
 ["🎁","25日の夜","幸せゲージが満タンになると、クリスマスの夜の特別シーン。女の子たちがマネージャーに一人ひとつずつプレゼントを用意している"],
 ["👗","クリスマス衣装が手に入りやすく","プレゼント配り600以上で全員分、またはイルミネーション散歩を同じ相手と3日でその子の衣装 · バイヨックとパイリンもリングでクリスマス衣装に · 新しい衣装を手に入れたら印がつき、全員一度に着せるボタンも"],
 ["🏮","イベントでもらえるジムの飾り","ニセサンタ包囲作戦のメダルで緑の松シリーズの飾り · 25日の夜のシーンでプルメリア・ホーリー"],
 ["👻","悪霊祓いが挑戦してくる","ナーン・ターニーが目覚めたあと、悪霊祓いがときどき挑戦しに戻ってくる。コーナーに立ってナーン・ターニー自身を戦わせられる · クリスマス衣装のナーン・ターニーのカードはクリスマスガチャに"],
 ["🧑","新しいキャラ作成画面","服をトップス・ズボン・帽子・メガネ・髪・顔のカテゴリで選べる"]],
 foot:"今年はリンがサンタになって記録をつけます ✦ 毎日幸せゲージをためるのを忘れずに"};
/* v1.91.344: Man approved the draft 7 Dec 14:06 */
const PATCH_V24={id:"2.4",ver:"Muay Thai Moe v2.4",postAt:"2026-12-07T14:00",img:"discord/news/rin_v2.4.jpg",title:"サポートカード × ラムムアイの教本",lead:"選手をもっと深く育てられる。アルバムのカードを一人ひとりにセット · ワイクルーの舞が47種類に。ジムのコーチや全国の師範から習う",items:[
 ["🎴","サポートカード","選手画面の「カード」タブで、アルバムのカードを最大5枚セット · 枠はその選手のレベルで開く · カードはテーマに沿った練習を助け、クリティカル・回避・カウンターなど試合での効果も上がる · 本人のカードは×1.5"],
 ["🗂","カードを選びやすく","カードの持ち主で絞り込める（バイヨックとパイリンも） · おすすめボタンあり、確定前に試せる · 外すのは無料"],
 ["📜","ワイクルーの教本","舞の型は47種類に。基本の型、専用の型、伝統的な師範の流れの型、県ごとの型、秘伝の型 · 覚えた型はジムの誰でも持っていける"],
 ["🙏","ジムでワイクルーの練習","新しいジム活動。オーイ先生、校長先生、ジムに来た地方王者が自分の流れの型を月に1つ教えてくれる · 全員の士気+2"],
 ["🏨","地元の師範に習う","地方レベル · その県で試合に勝ったら、夜にホテルからその県の型を習いに行ける"],
 ["❔","秘伝の型6つ","教本にヒントがあります。探してみてくださいね · 女の子たちの専用の型は親密度60で解放（前のセーブで使っていたものはそのまま使えます）"]],
 foot:"リンが全部の型を記録しました ✦ 秘伝の型を先に見つけた人は、Discordで自慢してくださいね"};
/* v1.91.357: outfit tab redesign · Man approved Rin's post 8 Dec 18:13 */
const PATCH_V25={id:"2.5",ver:"Muay Thai Moe v2.5",postAt:"2026-12-08T18:15",img:"discord/news/rin_v2.5.jpg",title:"生まれ変わった衣装部屋",lead:"選手画面の「服」タブを一新。選ぶ前にドット絵キャラが実際に着た姿が見られる · タップ1回で着替え",items:[
 ["👗","着る前に実際の姿を確認","どの服も、ドット絵キャラが実際に着た姿の絵。専用 · お祭り · ごほうびに分類 · 何着解放したか表示"],
 ["✨","プレビューは一番上に固定","ドット絵キャラがガード、パンチ、ヒザ、歩きを見せてくれる · 下にスクロールして選んでも見える · 顔の絵もタイ衣装/クリスマス衣装に合わせて変わる"],
 ["🔒","ロック中の服","黒いシルエットと服の名前。タップすると解放方法 · 解放したばかりの服には「新」マーク"],
 ["🎄","全員にお祭り衣装を","お祭り衣装を着て「全員にこの服を着せる」を押すと、ジム全員を一度に着替えさせられる · 元に戻すこともできる"],
 ["🎆","その他","リングの新しいクリスマス花火 · お祭り期間はクルー・デーンがサンタ衣装 · クリスマス衣装のスプライトがきれいに、通常の服と同じサイズに"]],
 foot:"リンが全部の服を試着しておきました ✦ ロック中の服は、タップして解放方法を見てくださいね"};
/* v1.91.363: 2.5D intro + music across the game · postAt 2099 = held, Rin's Discord post waits until Man approves the draft */
const PATCH_V26={id:"2.6",ver:"Muay Thai Moe v2.6",postAt:"2026-12-09T17:30",img:"discord/news/rin_v2.6.jpg",title:"新しいイントロ、ジムの曲も一新",lead:"ゲームを開くとシリチャイジムを飛び抜ける2.5Dのイントロ · ゲーム内の曲をほぼ全部作り直し · 音を出して遊ぶのがおすすめです",items:[
 ["🎬","2.5Dイントロ","カメラが空からジムへ降りてきて、練習する女の子たちを見せてからポスターに切り替わる · タップしなければループ · いつタップしてもゲームに入れる"],
 ["🔊","タイトル画面の音楽ボタン","左上のスピーカーをタップすれば、ゲームに入らなくても新しいテーマ曲が聴ける"],
 ["🎻","おなじみの曲を新アレンジ","ジム · デート · 勝利 · ライブ販売の曲。聴き慣れたメロディを本物の楽器で · ライブが盛り上がるほど曲も盛り上がる"],
 ["🥁","本物のピーとクロンの音","試合とワイクルーでは、ピー、クロンケーク、チンの本物の音 · ラウンドと試合の激しさに合わせて速くなるのは今までどおり"],
 ["🎙","新曲がもりだくさん","クイズ番組のドキドキ曲と正解/不正解の音 · クリスマスの曲 · ミニゲームの曲 · 大一番の前の画面の曲 · シーズンのエンディング曲"],
 ["🕹","新しいタイトルメニュー","女の子たちの顔を隠さない新しいドット絵ボタン · つづきからを押すと最新のセーブにすぐ入る · タイトル画面には、全国で何試合行われたかも表示"],
 ["💬","開発者に意見を送る","設定画面にある。バグを見つけた、ほしいものがある、気に入った所がある、なんでも送れる。名前はいらない"],
 ["🧓","クルー・デーンの新しい教え方","新しいジムでは、クルー・デーンが会話シーンで教えに来る。チャット、ハート、お出かけ、プレゼントまで全部"],
 ["🎯","来週の目標","週のまとめで、来週何が待っているか分かる。誰の試合か、あと少しで特別シーンか、など"],
 ["👗","その他","怒った顔のプロイの絵が、他の絵と同じ服になった"]],
 foot:"リンは全部の曲を聴きました ✦ 好きな曲はDiscordで教えてくださいね"};
/* v1.91.417 (Man): v2.7 with Quick Mode back in — Hall of Fame board, the living camp yard, timing drill, new training sheet, prologue clip, class yard Lv.10, feedback. Discord post held (postAt 2099) until Man approves */
const PATCH_V27={id:"2.7",ver:"Muay Thai Moe v2.7",postAt:"2026-12-09T17:30",img:"discord/news/rin_v2.7.jpg",title:"クイックモード登場 + 生きているジム",lead:"クイックモードなら1年で完結 · ジム画面に人が実際に行き来する · リズムで練習 · 全国のジムランキングの殿堂もあります",items:[
 ["⚡","Quick Mode","7人から選手を1人選んで、チェンマイにあるチョムプーのレッドラインジムで練習。1年契約で県チャンピオンを目指す · セーブはメインゲームとは別 · 仲間と練習し、試合は自分で選ぶ · 1年を通して彼女との絆の時間 · それぞれのエンディングとG〜Sの評価 · パイリンとバイヨックはストーリーモードで出会うと解放"],
 ["🏡","生きているジム","女の子たちがサンドバッグを打ちに行ったり、走ったり、ペットと遊んだり、リングでスパーしたり · 状況やお祭りに合わせたおもしろい吹き出し · 夕方には生徒が家に帰る · 夜は何かが飛んでいくかも… 👻"],
 ["🏆","オンラインの殿堂","全国で一番試合をしたジムのトップ10と、あなたの順位 · 前のセーブはゲームを開くと自動で登録 · クイックモードは専用のランキング · 載りたくなければ設定でオフに"],
 ["🎯","リズムで押す練習ミニゲーム","針が行き来する。金色のゾーンで押すと「パーフェクト！」 · 疲れているほど針が速い · 得意な技ほどゾーンが広い"],
 ["📋","新しい練習メニュー画面","メニュー、強度（軽め緑 · ふつう黄 · ハード赤）を選んで1画面で確定 · 週を終えるボタンがやり残しを教えてくれる"],
 ["🎬","プロローグにアニメのクリップ","シリチャイジムでサンドバッグを打つカティが、振り向いてあなたに出会う · 新しく始めると最初に見られる"],
 ["🏫","子ども教室の講習場はLv.10まで","生徒45人を受け入れられる（子ども向けコーチがいれば69人） · 後半の年のジムの新しい目標"],
 ["💬","リンに教えてね","好きなこと、嫌いなこと、ほしいもの。ゲーム内から意見を送れる（設定 › 開発者に意見を送る）し、Discordでもどうぞ · 次のアップデート計画はRoadmapの部屋で"]],
 foot:"クイックモードで何の評価をもらったか、Discordで自慢してくださいね · それと、夜にジム画面を開いたままにしてみて。何かが飛んでいっても、リンは知りませんよ"};
/* v1.91.460 (Man, 11 Dec): v2.8 — everything since v2.7 that players can see (sparring pairs, hit effects, camp happening cards, deeper girls, rivals that keep training, Quick Mode music, gentler start for new camps, faces that match the lines). Regional chapter and the hub prototype are left out on purpose. */
const PATCH_V28={id:"2.8",ver:"Muay Thai Moe v2.8",postAt:"2026-12-11T18:00",img:"discord/news/rin_v2.8.jpg",title:"スパー相手 + 手ごたえのある試合",lead:"スパー相手を組めば女の子たちがもっと早く伸びる · 当たった一撃すべてにエフェクト · ジムで小さな決断も · 女の子たちの物語がぐっと深くなりました",items:[
 ["🤝","スパー相手","練習画面に新しく「スパー相手」。2人の顔をタップしてペアにするか、毎週自動でペアに · 一緒に練習すると早く伸びて、相手のほうが上手な能力は早く身につく · 長く組むほど息が合ってレベルが上がり、ボーナスも増える · 同じ流派で息が最高に合ったペアは、全試合で使えるコンビ技を得る"],
 ["💥","手ごたえのある試合","当たった一撃にはLv.1からエフェクト · 武器ごとの色（パンチ金、スネ橙、ヒザ水色、ヒジ赤、組み技紫） · 衝撃波、飛び散る汗、跳ねる文字、リズムに合わせたズームと揺れ · 「視差効果を減らす」設定ならズームも揺れもなし"],
 ["🎴","ジムの小さな出来事","雨漏り、扇風機の故障、近所の人のマンゴーのおすそわけ、鶏小屋からの脱走、お寺の犬の訪問… 小さなイベントカードが約6週に1度。どうするか選べるカードもある"],
 ["💗","女の子たちの物語が深く","5人の過去と日常がはっきりと。親しくなると少しずつ明かされる · あまり一緒にいない2人の新しいシーン · 大事なシーンで答えを間違えても、あとで挽回のチャンス · バイヨックとパイリンにも新しいシーン"],
 ["🥊","ライバルは成長をやめない","他のジムもこっちに合わせて鍛えてくる。いつも自分より強い相手が2〜3人いる · 一度負かした相手は練習し直して雪辱に来る · 練習ミニゲームは強度で難しさが変わる：ハードは効果大だが針が速くゾーンが狭い"],
 ["⚡","Quick Mode","モードごとの新曲3曲（ジム · ミニゲーム · 大一番とエンディング） · 最初はカティ、マリ、リンを選べる · プロイとファーはストーリーモードで出会うと解放 · 夜の練習場は明かりがつく · バイヨックとパイリンをお出かけに誘えるように"],
 ["🌱","新しいジムはもっと始めやすく","新しく始めるとシステムを1つずつ解放。最初の週は練習・試合・ジム・人物・お金だけ。新しいことはクルー・デーンが1つずつ教えてくれる（まだ押したことのないボタンには「新」マーク） · 前のセーブはすべてそのまま"],
 ["😊","表情がセリフに合うように","女の子たちのセリフを1行ずつ確認し、157か所で表情をセリフに合わせた · まじめな話でほっぺをふくらませることはもうない"]],
 foot:"スパーでコンビ技を手に入れた人は、Discordで自慢してくださいね · それぞれの過去の話は、リンからは教えません。自分で仲良くなってくださいね"};
/* v1.91.490 (Man, 15 Dec): popup v2.9 — comedy Christmas outfits (finale opens 16 Dec), in-game camp-card entry, invite-a-friend outfits, friendship route, new weekly report + badges, other UI. Discord post held (postAt 2099) until Man approves the draft */
const PATCH_V29={id:"2.9",ver:"Muay Thai Moe v2.9",postAt:"2026-12-15T19:30",img:"discord/news/rin_v2.9.jpg",title:"クリスマスのプレゼント + 親友",lead:"クリスマスのおもしろ衣装はエンディングで待っている。12月16日から見られる · おもしろ衣装パーティーのSRカードがクルー・デーンの手紙で無料 · 女の子たちと親友になれるように。恋人にならなくても、それぞれの物語がある · 新しい週のまとめ画面とメダルも",items:[
 ["🎁","クリスマスのおもしろ衣装プレゼント","クリスマスの幸せゲージを満タンにすると、12月16日からクリスマスの夜のシーンが見られる。25日を待たなくていい · 新しいエンディングでは衣装のお披露目、一番おもしろい衣装の投票、タイマーで集合写真 · 女の子7人全員のおもしろ衣装（クリスマスツリー、雪だるま、トナカイ、プレゼント箱、ジンジャークッキー、ベル、ペンギン）が、会話シーンの絵にもドット絵キャラにも · クルー・デーンがプレビュー画像つきの手紙を全ジムに送る · 手紙を開けばSRカード「おもしろ衣装パーティー」がすぐ無料でもらえる"],
 ["🤝","友情ルート · 親友","関係はあなたの答えしだい。選ぶボタンはない · 大事なシーンでの答えで、友情にも恋にも傾けられる · ある程度親しくなると分かれ道のシーンがあり、親友の誓いを立てられる · 親友には恋人とは違う、デート、年末のシーン、二つ名、ボーナスがある · バイヨックとパイリンとも親友になれる · 詳しくはガイドの「友情」の章で"],
 ["📮","ゲーム内からジム自慢カードを送る","ジム画面で📸を押すと、その瞬間の本物のジムをカードに撮れる · 📮を押せばクリスマスのジム自慢イベントに送れる（1月4日まで）。Discordは不要、公開の部屋にも出ない · 初回送信で✦130 · 1月5日の抽選にDiscord投稿者と一緒に参加"],
 ["💌","友達を招待して、キラキラ衣装","設定 ▸ 友達を招待 に、あなたのジムのコードとリンク · 友達がリンクから新しいジムを始めると、2人ともラベンダー色の親友衣装（ハートのきらめき） · 第4週まで遊んだ友達が3人でスカイブルーのチーム衣装、5人で虹色の星きらめき衣装＋二つ名"],
 ["📊","新しい週のまとめ","週を終えると、ジムの力がドット絵の棒グラフで上がっていく。音ときらめきつき · 選手がどれだけ伸びたか、何勝したか、何日連続で遊んだか · ジムの記録を破るとロケットが飛びます"],
 ["🏅","12種類のメダル","各メダル10段階、ブロンズからダイヤモンドまで · 練習、勝利、KO、教室、タンブン など · 新しい段階に上がると星のかけら · 「トロフィーとメダル」の部屋で見られる · 前のセーブはさかのぼってカウント済み"],
 ["🥊","ムエタイのスタイルがリングで本当に効く","プレッシャー型はカウンター型をロープに追い詰める · 接近戦型は組んでカウンターを封じる · フットワーク型は間合いを保つ · カウンターのパンチはクリティカルになりうる · どの武器にも専用エフェクト · ガイドの全章にドット絵の図解"],
 ["🏃","運動会が遊びやすく","走るのに指が疲れるほど連打しなくていい。選手の能力が結果に本当に効く · 綱引きはボタン1つに。始める前に遊び方の説明つき"],
 ["🏠","見た目をあちこち一新","ホームは「今週」カード1枚だけに · 試合画面に全員の1年の予定表 · ジムメニューは4グループ · スマホでは左右スワイプでタブ切り替え · アイコンはゲーム全体でドット絵に · プロローグは短めに · お金がマイナスでも無料の活動はできる"]],
 foot:"クリスマスのエンディングは12月16日に開きます。ゲージがまだの人は1月4日までに急いでためてくださいね · それと、リンと友達になることを選んだ人…リンもうれしいですよ"};
/* v1.91.497 (Man, 16 Dec): small fix popup from in-game feedback — iPhone home-screen notch, quiz-show timer */
const PATCH_V291={id:"2.9.1",ver:"Muay Thai Moe v2.9.1",img:"discord/news/rin_v2.9.1.jpg",title:"マネージャーの声に合わせて修正",lead:"ゲームから送ってくれた意見、全部ありがとうございます。今回はリンが言われたとおりに直しました",items:[
 ["📱","ホーム画面に追加したiPhone","上の端が隠れなくなった。上のバー、ウィンドウの閉じるボタン、試合画面、順位画面、全部押せる · ミニゲームとクイズも画面の端を避けるように"],
 ["⏱️","クイズの考える時間が増えた","全問10秒追加。時計は問題が出てから少し間をおいて動き出す"],
 ["💬","引き続きリンに教えてね","変なところを見つけたら、ほしいものがあったら、設定画面から意見を送ってください。リンは全部読んでいます"]],
 foot:"まだ上の端が隠れている人は、一度ゲームを閉じてから開き直してみてくださいね"};
/* v3.0 (Man 19 Dec: "เตรียมโพสต์สไตล์เดิม แล้วอัปเดตในดิสคอร์ด") — the big upgrade round: special arena, camp Lv.4–5 + sponsors, fight posters, story map in the camp tab, Japanese beta */
const PATCH_V30={id:"3.0",ver:"Muay Thai Moe v3.0",img:"discord/news/rin_v3.0.jpg",title:"特別リング + ジムが大きく成長",lead:"ジムを開いてから一番大きなアップデートです。マネージャー、ひとつずつゆっくり試してみてくださいね",items:[
 ["🏟️","特別リング","試合タブ ▸ 特別リング · 4人のタッグチーム・ボスレイド · チャイじいちゃんの夢の階段50階 · マスターリーグ（26〜29週目） · ほかのマネージャーのジムとシャドウバトル · 週を使わない、疲れない、ケガしない"],
 ["🏯","ジム Lv.4–5 + スポンサー","ジムは伝説級まで成長 · レベルに応じてジム活動が増える · スポンサーがオファーに来る。どれも長所と短所がある"],
 ["🥊","試合ポスター","大きな試合には専用のポスター。画像を保存して自慢しよう"],
 ["📜","ストーリーマップ","物語の進み具合はジムタブで確認 · 新しい段階があると印がつく"],
 ["🗾","日本語 β","日本語で遊べるようになりました（設定 ▸ 言語）"],
 ["🛠️","もっと遊びやすく","インターバル中もリングが全部見える · お祭りの手紙は期間が終わると自動で消える · スマホで画面がはみ出す問題を修正"]],
 foot:"何か変なところがあったら、設定画面から私に教えてくださいね"};
/* v3.1 (Man 28 Dec): everything since the last popup, as the New Year patch — his own list: new gifts, new look, AUTO, training and skills in one go, camp activities, bouts, something strange at night */
const PATCH_V31={id:"3.1",ver:"Muay Thai Moe v3.1",img:"discord/news/rin_v3.1.jpg",flat:1,fest:"bg_newyear",title:"新年アップデート",lead:"あけましておめでとう！もっと楽しく",items:[
 ["heart","女の子を長押ししてみて","持ち上げられる。反応もみんな違う"],
 ["g_giftbox","プレゼントが新しく","ルーレットを回して3つから1つ選ぶ"],
 ["s_grid","新デザインで使いやすく","見やすいボタン、短い画面"],
 ["v_glove","AUTOボタンで自動試合","彼女に任せて応援しよう"],
 ["s_book","練習も技の強化も一度に","全員の練習も技もボタン一つ"],
 ["stall","オフラインショップ","閉じても売れる。強化で加速"],
 ["p_drum","ジム活動が新しく","表紙で選ぶ。曲もそれぞれ"],
 ["target","試合の条件を調整","プロイに負けても再戦できる"],
 ["cam","写真を残せる","試合後にカメラをタップ"],
 ["moon","新しいお化けと対戦ルール","ジムLv.3から。ナーン・ターニーが戦う"]],
 foot:"日本語・中文 全編対応。設定で切り替えできます"};
/* v3.2 (Man 29 Dec: "add a popup about what we did"): pictures from the game, one short line each */
const PATCH_V32={id:"3.2",ver:"Muay Thai Moe v3.2",img:"discord/news/rin_v3.2.jpg",flat:1,pics:1,vids:1,fest:"nw32_h",title:"表も裏もきれいなジム",lead:"まずはジムを見に行ってみてください",items:[
 ["nw32_1","裏庭オープン","絵をタップかスワイプ"],
 ["nw32_2","建つところが見える","買ったら戻って見てみて"],
 ["nw32_3","ベルトでみんな大喜び","ジム全員が整列"],
 ["nw32_4","試合の看板","受けるとポスターに"],
 ["nw32_5","自分で作るジムカード","選手・ポーズ・場面"],
 ["nw32_6","空がゆっくり変わる","灯りがひとつずつ"]],
 foot:"Lv.4–5が新デザイン · 煙霧の季節はマスク"};
const PATCHES=[PATCH_AV,PATCH_TAPE,PATCH_FIX,PATCH_TANI,PATCH_SKN,PATCH_MG,PATCH_RUN,PATCH_GUIDE,PATCH_CAMP,PATCH_TROUBLE,PATCH_LIVE,PATCH_V21,PATCH_V22,PATCH_V23,PATCH_V24,PATCH_V25,PATCH_V26,PATCH_V27,PATCH_V28,PATCH_V29,PATCH_V291,PATCH_V30,PATCH_V31,PATCH_V32],PATCH=PATCHES[PATCHES.length-1];
function nextPatch(){if(G&&G.newsSeen==="1.91.144")G.newsSeen="1.91.111"; /* v1.91.145: the 1.91.144 popup was withdrawn — those who saw it must not get the old ones again */const i=PATCHES.findIndex(p=>p.id===(G&&G.newsSeen));return PATCHES[Math.max(i+1,PATCHES.length-3)]||null;} /* v1.91.587: a camp that was away for weeks reads the last three, not twenty in a row */
function maybeWhatsNew(){if(!G||G.ended||UI.scene)return;const P=nextPatch();if(!P)return;UI.modal={type:"whatsnew",id:P.id};}
/* v1.91.578 (Man: "can the update popup show how things move, but light?"): the still picture is there at once; a tiny silent loop (40-120 KB each) comes in over it, one after the other.
   Reduced motion, data saver or a phone that refuses to play keep the still */
function wnVids(){const L=[...document.querySelectorAll(".wnp li[data-vid]")].filter(l=>!l.querySelector("video"));if(!L.length||(typeof JUICE_RM==="function"&&JUICE_RM())||(navigator.connection&&navigator.connection.saveData))return;
  const next=i=>{const l=L[i];if(!l||!l.isConnected)return;const v=document.createElement("video");let done=0;const go=()=>{if(done)return;done=1;next(i+1);};v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.disablePictureInPicture=true;v.tabIndex=-1;v.setAttribute("aria-hidden","true");
    v.onplaying=()=>{v.classList.add("on");go();};v.onerror=()=>{v.remove();go();};v.src=`${ASSET}${l.dataset.vid}.mp4`;l.querySelector(".wnv").appendChild(v);const q=v.play();if(q&&q.catch)q.catch(()=>{v.remove();go();});setTimeout(go,2500);};
  setTimeout(()=>next(0),350);}
function whatsNewHTML(){const P=PATCHES.find(p=>p.id===(UI.modal&&UI.modal.id))||nextPatch()||PATCH,n=PATCHES.length-PATCHES.indexOf(P)-1;if(P.flat)return `<div class="wnew wn2"><div class="wn2h${P.fest?" ny":""}"${P.fest?` style="background-image:url(${ASSET}${P.fest}.webp)"`:""}><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"アップデート"} · ${esc(P.ver)}</span><h2>${esc(P.title)}</h2></div></div><p class="wn2l">${esc(P.lead)}</p><ul${P.pics?' class="wnp"':""}>${P.items.map(([ic,t,b])=>P.pics?`<li${P.vids?` data-vid="${ic}"`:""}><span class="wnv"><img src="${ASSET}${ic}.webp" alt="" width="432" height="252"></span><b>${esc(t)}</b><small>${esc(b)}</small></li>`:`<li><i>${ic==="stall"&&typeof ofStall==="function"?ofStall():PIC(ic)}</i><span><b>${esc(t)}</b><small>${esc(b)}</small></span></li>`).join("")}</ul><p class="wn2f">${esc(P.foot)}</p></div><div class="mfoot"><button class="btn primary" data-act="newsok">${n>0||typeof rgSoonDue==="function"&&rgSoonDue(1)?"次へ ▸":"ジムへ ▸"}</button></div>`;return `<div class="wnew"><span class="pill gold">アップデート · ${esc(P.ver)}</span><h2>🥊 ${esc(P.title)}</h2><p class="lead">${esc(P.lead)}</p>
  <div class="wnlist">${P.items.map(([ic,t,b])=>`<details class="wnitem"><summary><span class="wnic">${ic}</span><b>${esc(t)}</b><i>▸</i></summary><p>${esc(b)}</p></details>`).join("")}</div><p class="meta wnhint">見出しをタップで詳細</p>
  <p class="meta center">${esc(P.foot)}</p></div><div class="mfoot"><button class="btn primary" data-act="newsok">${n>0?"次へ ▸":"ジムへ ▸"}</button></div>`;}
function modalHTML(){const m=UI.modal;let body="",foot=true;
  if(m.type==="fighter"){body=fighterHTML(G.F[m.id]);foot=false;}if(m.type==="branch"&&typeof brModalHTML==="function"){body=brModalHTML(m.r);foot=false;}
  if(m.type==="consider"){const o=G.offers.find(x=>x.id===m.id)||(G.bookings||[]).find(x=>x.id===m.id);if(!o){UI.modal=null;return "";}body=considerHTML(o);foot=false;}
  if(m.type==="whatsnew"){body=whatsNewHTML();foot=false;}
  if(m.type==="poster"){body=posterModalHTML(m);foot=false;}
  if(m.type==="guide"){body=guideHTML(m.ch);foot=false;}
  if(m.type==="rambook"){body=(m.back?`<button class="btn sm ghost mback" data-act="fighter" data-id="${m.back}" data-v="skill">◂ 戻る</button>`:"")+ramBookHTML();}
  if(m.type==="coachsheet"){body=coachSheetHTML();foot=false;}
  if(m.type==="skswap"){const f=G.F[m.id],nw=skillDef(m.id,m.sk);
    /* v1.91.237 (Man): the same skill buttons as in the ring, so it reads like the fight screen */
    const sb=(sk,act,lab)=>{const d0=skillDef(m.id,sk);if(!d0)return "";const d={...d0,r:f.skills[sk]||1,...skillKind(d0)},c=skCost(d);return `<button class="skbtn2 ${d.k}" ${act?`data-act="skswapdo" data-v="${sk}"`:"disabled"}>${PIX["sk_"+d.k]||""}<b>${esc(d.name)}</b><i class="skcost">${lab||(c?`⚡${c}`:"⚡+")}</i></button>`;};
    body=`<h2>スキルの入れ替え</h2><p class="meta">試合で使えるのは ${MAX_EQUIP}つ。外す技をタップすると、新しい技がその枠に入る</p>
     <div class="swapin"><small>新しい技</small>${nw?sb(m.sk,false):""}</div>
     <div class="swaparrow">▼ どの技と入れ替える？</div>
     <div class="skbar2 swapbar">${equipped(f).map(k=>sb(k,true,"タップで外す")).join("")}</div>
     <div class="mfoot"><button class="btn" data-act="skswapclose">キャンセル</button></div>`;foot=false;}
  if(m.type==="dgift"){body=dgiftHTML();foot=false;}
  if(m.type==="pop"){body=typeof popHTML==="function"?popHTML():"";foot=false;if(!body){UI.modal=null;return "";}}
  if(m.type==="skresetask"){const f=G.F[m.id],n=skPointsSpent(f),c=skResetCost(f);foot=false;
    body=`<h2>スキルをリセット：${esc(f.name)}？</h2><p>強化したスキルはすべて消え、<b class="goldt">${n}pt</b> が戻ってくる。どの系統にでも振り直せる。試合用にセットした技は外される</p>
     <p class="meta">${c?`費用 ${fmt(c)}（次回 ${fmt(Math.min(3,(f.skReset||0)+1)*10000)})`:"初回は無料、次回から ฿10,000"}</p>
     <div class="mfoot"><button class="btn ghost" data-act="skresetno">キャンセル</button><button class="btn primary" data-act="skresetgo">スキルをリセット${esc(f.name)}</button></div>`;}
  if(m.type==="showcase"){body=showcaseHTML();foot=false;}
  if(m.type==="casual"&&typeof casualHTML==="function"){body=casualHTML();foot=false;}if(m.type==="qmentor"&&typeof qmentorHTML==="function"){body=qmentorHTML();foot=false;}if(m.type==="qhall"&&typeof qhallHTML==="function"){body=qhallHTML();foot=false;}if(m.type==="qcg"&&typeof qcgHTML==="function"){body=qcgHTML();foot=false;} /* v1.91.361 Quick Mode */
  if(m.type==="merchhelp")body=merchHelpHTML();
  if(m.type==="report")body=reportHTML();
  if(m.type==="busthelp")body=bustHelpHTML();if(m.type==="sell")body=sellHTML();if(m.type==="sponsor")body=spbHTML();if(m.type==="bustwarn"){body=bustWarnHTML(m);foot=false;} /* v1.91.495 */
  if(m.type==="xmaswalk")body=typeof xmasWalkHTML==="function"?xmasWalkHTML():"";
  if(m.type==="xmasgang")body=typeof xgangHTML==="function"?xgangHTML():"";
  if(m.type==="xmastum")body=typeof xtumHTML==="function"?xtumHTML():"";
  if(m.type==="xsrpick")body=typeof xsrPickHTML==="function"?xsrPickHTML():"";
  if(m.type==="xbpick")body=typeof xbPickHTML==="function"?xbPickHTML():"";
  if(m.type==="xdress"){body=typeof xDressHTML==="function"?xDressHTML():"";foot=false;}
  if(m.type==="xpop"){body=typeof xpopHTML==="function"?xpopHTML():"";foot=false;}
  if(m.type==="ghshrine")body=typeof GHX!=="undefined"&&GHX.ghShrineHTML?GHX.ghShrineHTML():"";
  if(m.type==="repinfo")body=repInfoHTML();
  if(m.type==="otip"){const o=G.offers.find(x=>x.id===m.id);if(!o){UI.modal=null;return "";}body=offerTipHTML(o);foot=false;}
  if(m.type==="lossrev")body=lossRevHTML();
  if(m.type==="stylehelp"){body=styleHelpHTML(m.id);foot=false;}
  if(m.type==="avedit"){body=avEditHTML();foot=false;}
  if(m.type==="settings")body=settingsHTML();if(m.type==="xmhub"&&typeof xmasHubHTML==="function"){body=xmasHubHTML({gone:1});foot=false;}if(m.type==="hof")body=typeof hofHTML==="function"?hofHTML():"";if(typeof UPG_MODAL!=="undefined"&&UPG_MODAL[m.type]){body=UPG_MODAL[m.type](m);foot=false;} /* v1.91.494: the big upgrade (arcs, ladder, relay, cards) registers its own windows */if(m.type==="invite"){body=typeof inviteHTML==="function"?inviteHTML():"";if(m.hello)foot=false;}if(m.type==="ann"){body=typeof annHTML==="function"?annHTML():"";foot=false;}if(m.type==="gaunt"){body=gauntHTML();foot=false;}if(m.type==="thief"){body=thiefHTML();foot=false;}if(m.type==="loywish"){body=loyWishHTML();foot=false;}if(m.type==="loyrules"){body=loyRulesHTML();foot=false;}if(m.type==="loyhub"){body=loyHubHTML();}
  if(m.type==="slots"){body=slotsHTML(m.mode);foot=false;}
  if(m.type==="campacts"){body=campActsHTML();foot=!m.pick;}
  if(m.type==="studinfo"){body=studInfoHTML();}if(m.type==="cstat"){body=cstatHTML(m.k);foot=false;}
  if(m.type==="gift")body=giftHTML(m.id);
  if(m.type==="petname"){const p=(G.pets||[])[m.i];if(!p){UI.modal=null;return "";}body=`<h2>名前をつける：${esc(PETS[p.k].name)}</h2><div class="petnm"><img class="peti" src="${petIcon(p.k)}" alt=""><input id="petname" maxlength="12" value="${esc(p.name)}" autocomplete="off"></div><p class="meta">この名前はジムのいろいろなシーンに登場します</p><button class="btn primary" id="petnamebtn" data-act="petnamesave" data-v="${m.i}">名前をつける</button>`;}
  if(m.type==="card"){body=cardInfoHTML(m.id);foot=false;}
  if(m.type==="champcg"){const f=G.F[m.id];if(!f||!(G.champCG||{})[m.id]){UI.modal=null;return "";}body=`<div class="cdfull" data-act="closeModal"><img src="${ASSET}cg_champ_${m.id}.webp" alt=""><p class="meta center">${esc(f.name)} · 県チャンピオン · タップで戻る</p></div>`;foot=false;}
  if(m.type==="cardart"){const A=cardArtOf(m.id),C=CARDS[m.id];if(!A||!C){UI.modal=null;return "";}body=`<div class="cdfull" data-act="cardinfo" data-v="${m.id}"><img src="${ASSET}${cardArtFile(m.w===2&&A.f2?A.f2:A.f)}" alt=""><p class="meta center">${esc(C.t)} · タップで戻る</p></div>`;foot=false;}
  if(m.type==="contest"){body=contestHTML();foot=false;}
  if(m.type==="waikhru"){body=waiKhruHTML();foot=false;}
  if(m.type==="gbox"){body=gboxHTML();foot=false;}
  if(m.type==="achinfo"){body=achInfoHTML(m.k);}
  if(m.type==="qname"){const sv=typeof loadSave==="function"?loadSave():null,pre=String(m.ren&&typeof qlbName==="function"?qlbName():(sv&&sv.player&&sv.player.name)||"").slice(0,16); /* v1.91.500 */
    body=`<h2>${m.ren?"ランキングの名前を変える":"マネージャーの名前をつける"}</h2><p class="meta">この名前はクイックモードで使われ、育成を終えるとオンラインの殿堂に載ります</p><div class="qnm"><input id="qnamein" maxlength="16" value="${esc(pre)}" placeholder="マネージャーの名前" aria-label="マネージャーの名前" autocomplete="off" enterkeyhint="go" onkeydown="if(event.key==='Enter')ACT.qnameok()"><button class="btn primary" data-act="qnameok">${m.ren?"保存":"始めよう"}</button></div>${m.ren?"":`<p class="meta small">名前の変更やランキングからの削除は、あとで殿堂からできます</p>`}`;}
  if(m.type==="album"){const byC={},AF=UI.albF||"all",inSet=id=>{const C=CARDS[id];return AF==="all"||(AF==="loy"?!!C.lg:AF==="xmas"?!!C.xg:AF==="four"?!!C.g4:!C.lg&&!C.xg&&!C.g4);};for(const id in CARDS)if(cardOpen(G,id)&&inSet(id))(byC[CARDS[id].c]=byC[CARDS[id].c]||[]).push(id);const own=G.cards||{};
    body=`<h2>カードアルバム</h2><div class="albtop albhd"><p class="meta">入手 <b class="num">${cardCount().join("/")}</b>枚</p>${G.casual?"":`<button class="btn sm gold" data-act="gboxes">🎰 ガチャ <b class="num">✦${G.dust||0}</b></button>`}</div>
     ${albBoxesHTML()}
     ${[...CANON_IDS,...(G.region?CHAMP_IDS:[]),...(typeof XL_IDS!=="undefined"?XL_IDS.filter(c=>xlShow(G,c)):[])].concat(["coach","tani"]).concat(G.region?["prov"]:[]).filter(c=>(G.F[c]||c==="coach"||c==="tani"||c==="prov")&&byC[c]&&(UI.albAll||byC[c].some(id=>own[id]))).map(c=>`<h4 class="albh">${esc(cardWho(c))}${typeof rsAlb==="function"?rsAlb(G,c):""} <small>${byC[c].filter(id=>own[id]).length}/${byC[c].length}</small></h4><div class="albg">${byC[c].filter(id=>UI.albAll||own[id]).map(id=>{const C=CARDS[id],o=own[id],R=CARD_R[C.r];
       return o?`<button class="ccard pxc" data-rarity="${C.r}" style="--rc:${R.c}" data-act="cardinfo" data-v="${id}" title="${esc(C.t)}">${!o.seen?'<i class="ndot"></i>':cardFresh(id,o)?"<i class=\"cnew\">✦新</i>":""}${o.spare?`<i class="cdup">${cardCanUp(id,o)?"⬆ ":""}×${o.spare}</i>`:""}${cardArtHTML(C,true)}<i class="rr">${C.r}${(o.lv||1)>1?`<u>${o.lv}</u>`:""}</i>${typeof scHolder==="function"&&scOn()&&scHolder(G,id)?`<i class="ceq">${esc(scHolder(G,id).name)}</i>`:""}<span class="tstar">${"★".repeat(R.s)}</span><b>${esc(C.t)}</b></button>`
         :`<button class="ccard pxc lock" data-rarity="${C.r}" style="--rc:#77747d" data-act="cardinfo" data-v="${id}" aria-label="未入手のカード">${cardArtHTML(C,true)}<i class="rr">${C.r}</i><span class="tstar">${"★".repeat(R.s)}</span><b>???</b></button>`;}).join("")}</div>`).join("")}<div class="center"><button class="btn sm" data-act="albtog">${UI.albAll?"未入手のカードを隠す":"未入手のカードを表示（ヒントを見る）"}</button></div>`;}
  if(m.type==="cardnew"&&G.casual){G.cardPend=[];UI.modal=null;return "";}
  if(m.type==="cardnew"){const P=G.cardPend||[];const id=P[0];const C=CARDS[id];if(!C){G.cardPend=[];UI.modal=null;return "";}const RR=CARD_R[C.r];body=`<h2>新しいカード！</h2><div class="gres" style="--rc:${RR.c}"><div class="ccard big" data-rarity="${C.r}" style="--rc:${RR.c}">${cardArtHTML(C)}<span class="tstar">${"★".repeat(RR.s)}</span><b>${esc(C.t)}</b><small>${C.r}</small></div>
    <p class="center meta">${C.hint?esc(C.hint)+" · ":""}星のかけら <b class="goldt">✦ 5</b> 獲得${P.length>1?` · まだ新しいカードが ${P.length-1}枚`:""}</p>${typeof scOn==="function"&&scOn()&&!(G.flags||{}).scHow?"<p class=\"center meta\">💡 カードは 選手データ → 「カード」タブ で選手にセットできます</p>":""}</div>
    <div class="mfoot roadbtns"><button class="btn primary" data-act="cardplay" data-v="${id}" data-from="new">すぐにお話を見る</button><button class="btn" data-act="cardlater">あとで見る</button></div>`;foot=false;}
  if(m.type==="gacha"){const R=m.res,C=CARDS[R.id],RR=CARD_R[C.r];body=`<h2>ガチャの結果</h2><div class="gres" style="--rc:${RR.c}"><div class="ccard big" data-rarity="${C.r}" style="--rc:${RR.c}">${cardArtHTML(C)}<span class="tstar">${"★".repeat(RR.s)}</span><b>${esc(C.t)}</b><small>${C.r}</small></div>
    <p class="center">${R.isNew?"<b class=\"goldt\">新しいカード！</b>":R.canUp?`<b class="goldt">ダブり！</b> カードを強化できるようになった（ダブり ${R.spare}枚）`:`カードは最大レベル · ダブりとして保管（所持 ${R.spare}枚） <small class="meta">カード画面で星のかけらに分解できる</small>`}</p></div>
    <div class="mfoot roadbtns">${R.isNew?`<button class="btn" data-act="cardplay" data-v="${R.id}">お話を見る</button>`:`<button class="btn" data-act="cardinfo" data-v="${R.id}">${R.canUp?"⬆ 強化しに行く":"カード画面"}</button>`}<button class="btn gold" data-act="${R.loy?"loygacha":"gacha"}" ${(G.dust||0)<(R.loy?LG_COST:GACHA_COST)||(R.loy&&!loyFest())?"disabled":""}>もう一度 ${GACHA_COST}✦（所持 ${G.dust||0}）</button><button class="btn primary" data-act="album">アルバムに戻る</button></div>`;foot=false;}
  if(m.type==="masters"){body=`<h2>古式ムエタイの師範を招く</h2><p class="meta">${fmt(18000)} /回 · 各選手1シーズンに1回だけ習える</p><div class="mlist">${Object.entries(MASTERS).map(([k,M])=>`<div class="mrow"><b>${M.name}</b><small>強化 ${M.attrs.map(a=>ATTR_LABEL[a]).join(" · ")}</small><div class="obtns">${roster(G).map(f=>`<button class="btn sm" data-act="hiremaster" data-id="${f.id}" data-v="${k}" ${G.cash<M.cost||f.masterSeason===(G.season||1)?"disabled":""}>${esc(f.name)}</button>`).join("")}</div></div>`).join("")}</div>`;}
  if(m.type==="advice"){body=adviceHTML(m.id);foot=false;}
  if(m.type==="drill"){body=drillHTML();foot=false;}
  if(m.type==="tpick"){body=trSheetHTML(m.id);foot=false;} /* v1.91.561 (Man): the original sheet, easier to read (flow.js); tpickHTML is kept */
  if(m.type==="fplan"){body=fplanHTML(m.id);foot=false;}
  if(m.type==="hang"){body=hangHTML(m.id);}
  if(m.type==="qfac"&&typeof qfacHTML==="function"){body=qfacHTML();foot=false;}if(m.type==="qintro"&&typeof qintroHTML==="function"){body=qintroHTML();foot=false;}
  if(m.type==="xhang"){body=xlHangHTML(m.id);}
  if(m.type==="dm"){foot=false;body=dmBracketHTML();}
  if(m.type==="dmpick"){foot=false;body=dmPickHTML();}
  if(m.type==="camplv"){foot=false;body=typeof campPathHTML==="function"?campPathHTML():campLvHTML();}
  if(m.type==="tlmonth"){foot=true;body=tlMonthBody(m);}
  if(m.type==="loan"){foot=false;body=loanModalHTML();} /* v1.91.495: tiered loan, see vault.js */
  if(m.type==="campres"){foot=false;const a=CAMP_ACTIONS[m.k]||{name:m.title,cost:m.cost};const C=CFX[m.k];body=`<div class="campres ${m.skip||!C?"skip":""}">${C?`<div class="cfxwrap" data-act="cfxskip" role="button" aria-label="シーンをスキップ"><canvas width="320" height="180" data-campfx="${m.k}"></canvas><span class="cfxcap">${esc(m.cap||C.cap)}</span><i class="cfxbar"></i></div>`:""}
   <div class="cr-res"><h2>${esc(a.name)}</h2>${m.d&&m.d.length?campDiffHTML(m.d):""}${m.d&&m.d.length&&!CNOTE_KEEP.has(m.k)?"":`<p class="cr-note">${esc(m.d&&m.d.length?cnoteRest(m.note,m.d):m.note)}</p>`}${a.cost&&!(m.d&&m.d.length)?`<p class="meta">費用 ${fmt(a.cost)}</p>`:""}<div class="mfoot"><button class="btn primary" data-act="${m.back||"closeModal"}">すばらしい！</button></div></div></div>`;} /* v1.91.212 (Man): a pet play returns to the pet list (m.back) */
  if(m.type==="ybonus"){foot=false;body=ybonusHTML();}
  if(m.type==="endwarn"){foot=false;body=`<h2>週を終えていい？</h2><ul class="mlist ewgo">${m.todo.map(t=>{const g=TODO_GO[t];return `<li><span>${t}</span>${g?`<button class="btn sm" data-act="ewgo" data-v="${g[0]}">${g[1]} ▸</button>`:""}</li>`;}).join("")}</ul><p class="meta">${m.todo.some(t=>/ฝึก/.test(t))?"まだ練習していない選手は、いつものメニューで自動的に練習します":"スキップしても罰はないが、今週のチャンスを逃すかも"}</p><label class="endwarn-opt"><input type="checkbox" data-act="noaskend"> 次から聞かない（設定で戻せる）</label><div class="mfoot"><button class="btn ghost" data-act="closeModal">戻って続ける</button><button class="btn primary" data-act="endgo">週を終える</button></div>`;}
  if(m.type==="signwarn"){const f=G.F[m.id],net=weeklyNet(G)-f.wage;foot=false;
    body=`<h2>契約：${esc(f.name)}?</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>クルー・デーンの注意：</b> ${net<0?`いま契約すると、ジムは毎週 ${fmt(-net)}の赤字。試合のファイトマネー頼みになる。4週連続の赤字で฿10,000を超えるとジムは破産する`:`契約金 ${fmt(f.fee)}で所持金は ${fmt(G.cash-f.fee)}しか残らない。もしものためのお金も残しておけ`}</span></div>
     <div class="kv-row"><span>契約金</span><b class="num">${fmt(f.fee)}</b></div><div class="kv-row"><span>給料</span><b class="num">${fmt(f.wage)}/週</b></div><div class="kv-row"><span>契約後の週の差し引き</span><b class="num ${net<0?"neg":"pos"}">${fmt(net)}</b></div>
     <div class="mfoot"><button class="btn ghost" data-act="closeModal">待つ</button><button class="btn primary" data-act="sign" data-v="${f.id}" data-ok="1">契約する</button></div>`;}
  /* v1.91.517 (Man: "this page pops up and is a mess"): the first level-up of a save gets this small card; later ones are a toast, and the star on her training picture (Man: that alone is enough) says there are points to spend; tapping it opens her skills */
  if(m.type==="levelup"){body=`<h2 class="lvup">LEVEL UP!</h2>${m.ids.map(id=>{const f=G.F[id];return `<div class="lvrow"><div class="l">${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b>${f.sp>0?`<small>スキルポイント ★ ${f.sp}</small>`:""}</span></div>${f.sp>0?`<button class="btn gold" data-act="lvgo" data-id="${f.id}">スキルを習得</button>`:""}</div>`;}).join("")}`;}
  if(m.type==="ytinfo"){body=ytInfoHTML();foot=true;}
  if(m.type==="trophy"){body=trophyPopHTML(m.i);foot=false;}
  if(m.type==="winpop"){body=winPopHTML(m);foot=false;}
  if(m.type==="souvgive"){body=souvGiveHTML(m.k);foot=false;}
  if(typeof XMODAL!=="undefined"&&XMODAL[m.type]){const r=XMODAL[m.type](m);body=r.body;foot=r.foot;}
  return `<div class="overlay" data-act="closeModalBg" data-sk="ov-${m.type}"><div class="px modal pxscroll m-${m.type}${m.type==="fighter"?" fpm t-"+(UI.ptab||"over"):""}" data-sk="modal-${m.type}" role="dialog" aria-modal="true"><button class="xbtn" data-act="closeModal" aria-label="閉じる">✕</button>${m.type==="fighter"?fswitchHTML(m.id):""}${body}
    ${foot?`<div class="mfoot${m.type==="report"?" sticky":""}"><button class="btn ${m.type==="campacts"?"ghost":"primary"}" data-act="closeModal">${m.type==="report"||m.type==="levelup"?"進む ▸":m.type==="campacts"?"あとで":"閉じる"}</button></div>`:""}</div></div>`;}

// ---------- montage ----------
function montageHTML(){const M=UI.montage;
  return `<div class="montage" role="dialog" aria-label="今週の練習"><div class="mt-bg" style="background-image:url(${ASSET}${G&&G.casual&&typeof qcBg==="function"?qcBg(G):gymBg()})"></div>
   <h2 class="mt-h">練習 · 第${M.week}週</h2><div class="mt-row pxscroll">${M.items.map((g,i)=>{const f=G.F[g.id];const top=Object.entries(g.gains).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]>=.05);
     const need=xpNeed(f.lvl),pct=f.lvl>=MAX_LV?100:clamp(f.xp/need*100,0,100),gp=f.lvl>=MAX_LV?0:clamp(g.xp/need*100,0,pct);
     return `<div class="mt-col px" style="--d:${i*.2}s"><canvas width="160" height="150" data-sprite="${f.id}" data-floor="1"></canvas>
      <div class="mt-info"><b>${esc(f.name)} <span class="lv">Lv.${f.lvl}</span></b><span class="pill">${g.injury?"療養中":PRESETS[g.preset].name}</span>
      <div class="pops">${top.map(([k,v],j)=>`<span style="--d:${i*.2+.3+j*.2}s">${ATTR_LABEL[k]} +${v.toFixed(1)}</span>`).join("")||"<span class=\"dim\">回復</span>"}</div>
      ${g.mate&&G.F[g.mate]&&g.sp>=.01?`<div class="mt-spar" style="--d:${i*.2+.7}s">${faceImg(G.F[g.mate])}<span>スパー相手：${esc(G.F[g.mate].name)} <b>+${g.sp.toFixed(2)}</b></span></div>`:""}<div class="mt-xp"><i style="--v:${pct}%;--g:${gp}%;--d:${i*.2+.8}s"></i><small>EXP +${g.xp}${f.lvl<MAX_LV?` · ${Math.round(f.xp)}/${need}`:" · MAX"}</small></div></div></div>`;}).join("")}</div>
   <button class="btn primary mt-go" data-act="montageDone">${M.fights?"試合へ ▸":"進む ▸"}</button></div>`;}

// ---------- VN scene ----------
// v1.8: warm portraits before they are needed so scenes don't pop in late
const WARMED={};let WARM_NEED=null;function warm(src){if(!src)return;if(WARM_NEED)WARM_NEED.push(src);if(WARMED[src])return;const i=new Image();i.src=src;WARMED[src]=i;}
function warmChar(id,look){if(id==="coach"){warm(`${ASSET}coach.png`);return;}if(!castId(id)&&id!=="pailin")return;
  (look==="casual"||look==="thai"?["happy","flustered","pout"]:["happy","sad","surprised","angry"]).forEach(m=>warm(stand(id,look,m)));}
function warmSteps(steps,look){const walk=list=>(list||[]).forEach(st=>{if(!st)return;const n=typeof st.n==="function"?null:st.n;if(n==="npc"){const im=npcImg(st);if(im)warm(npcPortraitSrc(im,{...st,l:st.l||look}));}else if(n)warmChar(n,st.l==="casual"||st.l==="thai"?st.l:(look==="casual"||look==="thai")&&!st.l?look:"fight");
  if(Array.isArray(st.show))st.show.forEach(x=>{if(x&&typeof x.id==="string"&&x.id.startsWith("npc:"))warm(npcPortraitSrc(x.id.slice(4),{}));});if(st.with)warmChar(st.with,look==="casual"||look==="thai"?look:"fight");if(st.bg&&BGIMG[st.bg])warm(ASSET+BGIMG[st.bg]);if(st.choice)st.choice.forEach(c=>walk(c.then));});walk(steps);}
/* v1.91.47 (Man): the Thai dress has only happy/flustered art — a scene with a sad, angry or pouting line keeps the casual clothes all the way through */
let THAI_HOLD=false;const sceneNoThai=(steps,look)=>{if(THAI_XP)return false;const seen=new Set();const walk=(x,d)=>{if(!x||typeof x!=="object"||d>6||seen.has(x))return false;seen.add(x);if(Array.isArray(x))return x.some(y=>walk(y,d+1));
  if(THAI_IDS.includes(x.n)&&["sad","angry","pout"].includes(x.f)&&(x.l||look)==="casual")return true;return Object.values(x).some(y=>walk(y,d+1));};return walk(steps,0);}; /* choices hide their follow-up lines inside the step, so look all the way down */
/* v1.91.139 (Man): a scene that names no background reads its opening lines for where and when it happens; nothing to go on = inside the camp */
const BG_GUESS=[[/โรงพยาบาล|ห้องพักคนไข้/,"hospital"],[/ฝนตก|พายุ|ฝนเท/,"camp_rain"],[/ครัว/,"kitchen"],[/ตลาดเช้า/,"market_morning"],[/ถนนคนเดิน|ตลาดนัด|ตลาดเย็น/,"night_north"],[/ตลาด/,"market"],[/คาเฟ่|ร้านกาแฟ|ร้านชา/,"cafe"],[/งานวัด/,"fair"],[/ลานวัด|หน้าวัด|ในวัด|ไหว้พระ/,"temple"],[/ริมแม่น้ำ|ริมน้ำ|ท่าน้ำ/,"river"],[/ห้องพัก|ห้องนอน|หน้าห้อง/,"dorm_room"],[/ดาดฟ้า|บนหลังคา/,"rooftop"],[/สงกรานต์/,"songkran"],[/หลังเวที|ห้องแต่งตัว/,"backstage"]];
const BG_NIGHT=/กลางคืน|ตอนค่ำ|หัวค่ำ|คืนนั้น|คืนนี้|ดึก|เที่ยงคืน|ตีหนึ่ง|ตีสอง|ตีสาม|สองทุ่ม|สามทุ่ม|สี่ทุ่ม|ห้าทุ่ม|แสงจันทร์|พระจันทร์/,BG_DAY=/ตอนเช้า|เช้าวัน|เช้านี้|ตอนบ่าย|บ่ายวัน|บ่ายนั้น|กลางวัน|แดด|ตอนสาย|ตอนเย็น|เย็นวัน|เย็นนั้น/;
function bgGuess(steps){let T="";for(const s of (steps||[]).slice(0,3)){if(!s||typeof s!=="object")continue;if(s.bg)return null;let t=s.t;try{if(typeof t==="function")t=t(G);}catch(e){t="";}if(typeof t==="string")T+=" "+t;}
  for(const [r,b] of BG_GUESS)if(r.test(T))return b;if(BG_NIGHT.test(T))return "night";if(BG_DAY.test(T)&&/ค่าย|ลาน|รั้ว|ประตู/.test(T))return "camp_day";return "camp";}
/* v1.91.327 (Man): Baiyok's "happy" in fight kit is her calm face; every other line or so she breaks into the wide grin instead */
const ybGrin=(n,f,t,look)=>{/* v1.91.327: wide grin dropped (Man) */if(1||n!=="prod_B"||f!=="happy"||look==="casual"||look==="train"||look==="xmas")return f;let h=0;for(const c of String(t||""))h=(h*31+c.charCodeAt(0))|0;return (h&1)?"grin":f;};
/* v1.91.566 (Man 28 Dec: black background after the wai khru in a province ring): bouts name their ring by file ("ring_uttaradit"), the picture is registered as "rgring_uttaradit" — look it up by file too, so no scene opens on black */
const bgKeyFix=k=>{if(!k||typeof BGIMG==="undefined"||BGIMG[k]||k==="gym"||k==="camp")return k;const f=`bg_${k}.webp`;return Object.keys(BGIMG).find(x=>BGIMG[x]===f)||k;};
function playScene(steps,done,opts={}){if(opts.bg&&bgKeyFix(opts.bg)!==opts.bg)opts={...opts,bg:bgKeyFix(opts.bg)};if(!opts.bg){const g=bgGuess(steps);if(g)opts={...opts,bg:g};}WARM_NEED=[];const noThai=sceneNoThai(steps,opts.look||"fight");THAI_HOLD=noThai;try{warmSteps(steps,opts.look||"fight");if(opts.bg&&BGIMG[opts.bg])warm(ASSET+BGIMG[opts.bg]);}finally{}const need=[...new Set(WARM_NEED)];WARM_NEED=null;
  THAI_HOLD=false;const S=UI.scene={steps:[...steps],i:0,done,mlook:opts.mlook||null,bg:opts.bg||"night",look:opts.look||"fight",cur:null,cast:[],coachOK:!!opts.coachOK,award:opts.award||null,parade:!!opts.parade,fig:opts.fig||null,awLate:!!opts.awLate,noThai,evId:opts.evId||opts.sid||null};
  /* v1.91.30 (Man): if the scene's art isn't on the device yet, show the loading screen (bar + tip) until it is — at most 8 s, so nothing ever hangs.
     A scene whose art is already here starts at once; a short wait (<0.2 s) never flashes the loading screen. */
  const wait=need.map(u=>WARMED[u]).filter(i=>i&&!(i.complete&&i.naturalWidth));if(!wait.length){sceneNext();return;}
  const total=need.length;let n=total-wait.length,go=false;
  const start=()=>{if(go)return;go=true;clearTimeout(sh);clearTimeout(cap);const had=!!(UI.loadScr&&UI.loadScr.scene);if(had)UI.loadScr=null;if(UI.scene===S&&S.i===0&&!S.cur)sceneNext();render();};
  const sh=setTimeout(()=>{if(go||UI.loadScr)return;UI.loadScr={n,total,scene:true,tip:LOAD_TIPS[Math.floor(Math.random()*LOAD_TIPS.length)]};render();},180),cap=setTimeout(start,8000);
  wait.forEach(i=>{const f=()=>{n++;if(UI.loadScr&&UI.loadScr.scene){UI.loadScr.n=n;const b=document.querySelector(".ldbar i"),c=document.querySelector(".ldn span");if(b)b.style.width=Math.round(n/total*100)+"%";if(c)c.textContent=`${n}/${total}`;}if(n>=total)setTimeout(start,UI.loadScr?200:0);};
    i.addEventListener("load",f,{once:true});i.addEventListener("error",f,{once:true});});}
/* The winner popup calls the result, then the winning boxer celebrates beside the other fighter. */
function winPopHTML(m){const h=m.h,f=G.F[h.id];if(!f)return "";const label=honorLabel(h.kind,h.venue),ranked=h.kind==="local"||h.kind==="district";
  return `<div class="winpop"><canvas class="wincv" width="640" height="360" data-winpop="1" aria-label="リング上の2人の選手、勝者が喜んで手を挙げる"></canvas>
    <div class="wp-lines"><p class="wp-l" style="--d:200ms">${ranked?"全ラウンドの採点集計…":"判定は…"}</p><p class="wp-l" style="--d:1100ms">${esc(label)} クラス ${esc(h.div||"")}の勝者は…</p>
    <p class="wp-name" style="--d:2000ms">${esc(f.name)}！</p><p class="wp-l sm" style="--d:2400ms">シリチャイジム${!ranked&&h.opp?` · 勝利 ${esc(h.opp)}`:""}</p></div></div>
    <div class="mfoot"><button class="btn primary" data-act="winpopgo">賞を受け取る ▸</button></div>`;}
function playHonorQueue(done){while((G.awards||[]).length&&!(G.F[G.awards[0].id]))G.awards.shift();const h=(G.awards||[])[0];if(!h){AU.startMusic("hub");if(done)done();return;}AU.startMusic("victory");
  if(!h._pop){h._pop=1;UI.winNext=()=>playHonorQueue(done);UI.wpT0=0;UI.modal={type:"winpop",h};render();setTimeout(()=>{if(UI.modal&&UI.modal.type==="winpop"){AU.sfx("champ");}},2000);return;}
  AU.sfx("champ");
  buzz([40,60,40,60,160]);
  if(typeof pvWarm==="function")pvWarm(h);playScene(honorSteps(G,h),()=>{G.awards.shift();save();const nx=()=>playHonorQueue(done);if(typeof pvPop==="function")pvPop(h,nx);else nx();},{bg:h.kind==="rgbelt"&&BGIMG["rgring_"+h.venue]?"rgring_"+h.venue:"hall",look:"fight",award:h,...(h.kind==="rgbelt"&&typeof rcOpts==="function"?rcOpts(G,h):{})});if(UI.scene&&UI.scene.awLate)return; /* v1.91.544: a province belt comes out during its ceremony, fireworks with it */
  [500,1100,1900,2900,4200,5600].forEach(ms=>setTimeout(()=>{if(UI.scene&&UI.scene.award===h)AU.sfx("pop");},ms));} /* v1.91.14: fireworks pop over the ceremony */
function sceneNext(){const S=UI.scene;if(!S)return;
  while(S.i<S.steps.length){const st=S.steps[S.i];
    if(st.inject){let more=[];try{more=st.inject(G)||[];}catch(e){console.error("scene inject",e);}S.steps.splice(S.i,1,...more);continue;}/* v1.81.1: a broken step never freezes the week */
    if(st.brawl){S.i++;UI.scene=null;openBrawl(st.brawl.a,st.brawl.b,st.brawl.hard,res=>{UI.scene=S;let more=[];try{more=st.after?st.after(G,res)||[]:[];}catch(e){console.error("brawl after",e);}S.steps.splice(S.i,0,...more);sceneNext();});return;}/* v1.89.11: a live bout inside a scene */
    if(st.bg){const nb=bgKeyFix(st.bg);
      /* v1.91.566 (Man 28 Dec: Kru Daeng's portrait stayed on through the dinner with Baibua): a new place clears the coach (and any side character) off the stage unless the line is his or names him; the next speaker walks in as usual */
      if(nb!==S.bg&&S.i>0&&!st.show&&S.cast.length)S.cast=S.cast.filter(c=>c.id===st.n||!(c.id==="coach"||c.id.startsWith("npc:"))||(c.id==="coach"&&/ครูแดง|Daeng|デーン|丹师|丹老师/.test(String(val(st.t)||""))));
      S.bg=nb;}
    /* and when the narrator turns to somebody else, he is not left standing there either (he stays if the next line is his again) */
    if(st.n==="nar"&&!st.show&&S.cast.length===1&&S.cast[0].id==="coach"&&(S.steps.slice(S.i+1).find(x=>x.n&&x.n!=="nar")||{}).n!=="coach"){const t=String(val(st.t)||"");if(!/ครูแดง|Daeng|デーン|丹师/.test(t)&&[...CANON_IDS,"prod_B","pailin","baibua","tabtim","alicia","chaba"].some(id=>G&&G.F[id]&&G.F[id].name&&t.includes(G.F[id].name)))S.cast=[];}
    if(typeof st.t==="string"){if(S.bg==="amphawa"&&/หิ่งห้อย|ฟ้ามืด/.test(st.t))S.bg="amphawa_night";else if(S.bg==="temple"&&/พระอาทิตย์เพิ่งตก|สวดมนต์เย็น/.test(st.t))S.bg="temple_dusk";}/* v1.91.295 (Man: every place exact): Amphawa turns to night when the fireflies come out; the temple at dusk when the line says the sun has just set */
    if(st.n&&("t" in st)&&st.t==null&&!st.choice&&!st.choiceFn&&!st.fx){S.i++;continue;}/* v1.90.13: a character with no line in this scene (one added later) is skipped, not shown as "undefined" */
    if(st.fx&&!st.n&&!st.choice&&!st.choiceFn){try{st.fx(G);}catch(e){console.error("scene fx",e);}S.i++;continue;}
    if((st.choice||st.choiceFn)&&st.t!=null&&!st._ask){const {choice,choiceFn,...line}=st;S.steps.splice(S.i,1,line,{choice,choiceFn,_ask:1});continue;} /* v1.90: a line that carries a choice is shown first, then the options */
    if(st.choice||st.choiceFn){S.cur={choice:(st.choice||st.choiceFn(G))};render();return;}
    if(st.play){S.i++;if(!S.skp&&st.play==="pbag"&&typeof PBAG!=="undefined"){try{if(PBAG.open(sceneNext))return;}catch(e){console.warn("pbag",e);}}continue;}
    if(st.vid){S.i++;if(sceneVid(st.vid,sceneNext))return;continue;}
    if(st.card){S.i++;if(!S.skp&&typeof opCard==="function"&&opCard(st.card,sceneNext))return;continue;}
    if(st.ask==="name"){if(!(S.cur&&S.cur.ask))UI.vnameVal=null;S.cur={choice:[],ask:"name",n:"kati",f:"flustered"};render();return;} /* v1.91.358: type the manager's name inside the prologue */
    const rawN=val(st.n),npcF=G&&G.F[rawN]&&G.F[rawN].prodigy?G.F[rawN]:null,n=npcF?"npc":rawN,speakerWho=val(st.who)||(npcF&&npcF.name)||st.who;S.lookOf=S.lookOf||{};
    // v1.8: each character keeps one outfit for the whole scene
    const look=castId(n)?(S.lookOf[n]=(st.relook&&st.l)||S.lookOf[n]||(st.l==="train"?"fight":st.l)||S.look):(st.l||S.look); /* v1.91.483: relook — she changes clothes mid-scene (the Christmas costume reveal) */
    if(n==="me"&&st.mf){S.mgr=true;S.mf=st.mf;}
    S.cur={lt:st.lt||0,n,f:ybGrin(n,val(st.f)||"happy",val(st.t),st.l||S.look),t:nameCall(n,val(st.t)),look,who:speakerWho,mf:st.mf||null,cg:st.cg||null,tel:n==="coach"&&!S.coachOK&&!!(G&&((G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs)||(G.region&&G.region.trip&&G.region.trip.noCoach&&G.region.trip.abs===gameWeek(G))))}; /* v1.91.87: left at camp on a trip → he phones in */
    if(st.show)S.cast=st.show.map(x=>({id:x.id,f:x.f||"happy",look:x.relook&&x.l?(S.lookOf[x.id]=x.l):S.lookOf[x.id]||x.l||look,back:!!x.back}));
    if(n==="npc"){const im=npcImg({...st,who:speakerWho});if(im)S.cast=[{id:"npc:"+im,f:"happy",look}];}
    if(n==="coach"){S.cast=[{id:"coach",f:"happy",look}];}           // the coach always stands alone
    else if(castId(n)||n==="pailin"||n==="prod_B"){ /* v1.91.241: Baiyok stands on stage in her own scenes too, like Pailin */const w=st.with&&st.with!=="coach"?st.with:null;let cast=S.cast.filter(c=>c.id!==n&&c.id!=="coach");
      if(w){cast=cast.filter(c=>c.id===w);if(!cast.length)cast=[{id:w,f:"happy",look:S.lookOf[w]||look}];}
      else if(cast.length>1)cast=cast.slice(-1);
      if(STAND_SOLO.includes(n)&&!w)cast=[];          // v1.91.85 (Man): Ladda always takes the stage alone when she speaks
      /* v1.91.514 (Man: "portraits in dialogue jump back and forth"): someone already on stage keeps her side when she speaks again — before, the speaker was always moved to the right, so two girls swapped sides every line */
      const at=S.cast.findIndex(c=>c.id===n),keepSide=at>=0&&!STAND_SOLO.includes(n)&&S.cast.length<=2&&!S.cast.some(c=>c.id==="coach")&&(!w||S.cast.some(c=>c.id===w));
      if(keepSide){S.cast=S.cast.map(c=>c.id===n?{...c,f:S.cur.f,look}:c);}
      else{cast.push({id:n,f:S.cur.f,look});S.cast=cast.slice(-2);}}
    S.i++;render();return;}
  /* v1.91.567: a small camp popup used to slip in between two scenes of one chain (a trip's night) and lie hidden under the next one; it waits until the chain is over */
  const d=S.done;UI.scene=null;save();UI.scGap=1;try{render();}finally{UI.scGap=0;}if(d)d();if(G&&G.pops&&G.pops.length&&!UI.modal&&!UI.scene&&!UI.fight)render();}
// v1.35: once she is close she calls you by name, not by title
function nameCall(n,t){if(typeof t!=="string"||!G||!G.F[n]||!G.F[n].canon||(G.F[n].bond||0)<25)return t;const nm=G.player.name;return t.replace(/^ผู้จัดการ(?=คะ|ครับ|!|…| )/,""+nm).replace(/^Manager(?=[,!…. ])/,nm);}
function sceneChoose(k){const S=UI.scene,c=S.cur.choice[k];if(!c||c.dn)return;AU.sfx("ui");if(typeof chxBefore==="function")chxBefore();if(c.fx)c.fx(G);S.steps.splice(S.i+1,0,...(c.then||[]));S.i++;
  /* v1.91.620: the last answer of a scene also starts what comes after it (the week's bills, the circuit's bouts). The line under the answer is measured before that, so it only says what the answer did */
  const dn=S.done;let sn=null;if(dn&&typeof chxSnap==="function")S.done=function(){try{sn=chxSnap(G);}catch(e){}return dn.apply(this,arguments);};sceneNext();S.done=dn;if(typeof chxAfter==="function")chxAfter(S,c,sn);}
/* v1.91.77: art drawn crouching/sitting (not standing full height) is shown smaller so heads match everyone else */
const STAND_LOW=["npc:thief"],STAND_SOLO=["lada"];
/* Most scene portraits are 960px tall; these painted originals are about 1500px tall. */
/* v1.91.385 (Man): face-scale benchmark (portrait-face-scale skill, 2026-12-08). file: [k, dy, file height].
   k = height × so the face (eye→chin) matches the main five's median; dy = shift (× height) so the eyes sit on their eye line.
   Every outfit and expression of a character shares the character's k (all files are full-body head-to-feet on the same canvas height),
   except expressions the art draws bigger or smaller: those (>8% off the character's main file, measured with the anime face-landmark model on brows, eye centres, nose and cheeks — not the chin, which moves with the mouth) get their own k and dy. File height is the ceiling: never stretched more than 2× on any screen (see style.css). */
const STAND_SCALE={"npc_khing":[0.96,-0.061,1536],"npc_khing_angry":[0.9,-0.115,1536],"npc_khing_sad":[0.96,-0.093,1536],"npc_khing_smile":[0.96,-0.07,1536],"npc_sasaeng_boss":[1.0,0.0065,1536],"npc_tabtim_bro":[1.12,0.046,1536],"npc_puchai":[1.03,0.035,1536],"npc_baiyok_grandma":[1.03,0.008,1536],"kati_casual":[1.0,-0.0055,1536],"kati_casual_flustered":[1.0,-0.0055,1536],"kati_casual_pout":[1.0,-0.0055,1536],"kati_casual_sad":[1.0,-0.0055,1536],"kati_fight_angry":[1.0,-0.0055,1536],"kati_fight_flustered":[1.0,-0.0055,1536],"kati_fight_happy":[1.0,-0.0055,1448],"kati_fight_pout":[1.0,-0.0055,2048],"kati_fight_sad":[1.0,-0.0055,1448],"kati_fight_shy":[1.0,-0.0055,1536],"kati_thai":[1.0,-0.0055,1535],"kati_thai_fl":[1.0,-0.0055,1536],"kati_thai_pout":[1.0,-0.0055,1536],"kati_thai_sad":[1.0,-0.0055,1536],"kati_train":[1.0,-0.0055,1448],"kati_xmas":[1.0,-0.0055,1536],"kati_xmas_fl":[1.0,-0.0055,1536],"kati_xmas_pout":[1.0,-0.0055,1536],"mali_casual":[0.94,-0.024,1448],"mali_casual_flustered":[0.94,-0.024,1448],"mali_casual_pout":[0.94,-0.024,1448],"mali_casual_sad":[0.94,-0.024,1448],"mali_fight_angry":[0.94,-0.024,1536],"mali_fight_flustered":[0.94,-0.024,1536],"mali_fight_happy":[0.94,-0.024,1448],"mali_fight_pout":[0.94,-0.024,2048],"mali_fight_sad":[0.94,-0.024,1448],"mali_fight_shy":[0.94,-0.024,1448],"mali_thai":[0.94,-0.024,1536],"mali_thai_fl":[0.94,-0.024,1536],"mali_thai_pout":[0.94,-0.024,1536],"mali_thai_sad":[0.94,-0.024,1536],"mali_train":[0.94,-0.024,1448],"mali_xmas":[0.94,-0.024,1448],"mali_xmas_fl":[0.94,-0.024,1448],"mali_xmas_pout":[0.94,-0.024,1448],"rin_casual":[1.119,0.0345,1448],"rin_casual_flustered":[1.119,0.0345,1402],"rin_casual_pout":[1.119,0.0345,1536],"rin_casual_sad":[1.119,0.0345,1448],"rin_fight_angry":[1.119,0.0345,1536],"rin_fight_flustered":[1.119,0.0345,1536],"rin_fight_happy":[1.119,0.0345,1448],"rin_fight_pout":[1.119,0.0345,2048],"rin_fight_sad":[1.119,0.0345,1448],"rin_fight_shy":[1.119,0.0345,1448],"rin_thai":[1.119,0.0345,1535],"rin_thai_fl":[1.119,0.0345,1536],"rin_thai_pout":[1.119,0.0345,1536],"rin_thai_sad":[1.119,0.0345,1536],"rin_train":[1.119,0.0345,1920],"rin_xmas":[1.119,0.0345,1448],"rin_xmas_fl":[1.119,0.0345,1448],"rin_xmas_pout":[1.119,0.0345,1920],"ploy_casual":[1.056,0.0435,1448],"ploy_casual_flustered":[0.949,-0.0027,1402],"ploy_casual_pout":[1.056,0.0435,1536],"ploy_casual_sad":[1.056,0.0435,1448],"ploy_fight_angry":[1.056,0.0435,1536],"ploy_fight_flustered":[1.056,0.0435,1536],"ploy_fight_happy":[1.056,0.0435,1448],"ploy_fight_pout":[1.056,0.0435,2048],"ploy_fight_sad":[1.056,0.0435,1448],"ploy_fight_shy":[0.964,0.009,1448],"ploy_thai":[1.056,0.0435,1536],"ploy_thai_fl":[1.056,0.0435,1536],"ploy_thai_pout":[1.056,0.0435,1536],"ploy_thai_sad":[1.056,0.0435,1536],"ploy_train":[1.056,0.0435,1442],"ploy_xmas":[1.056,0.0435,1446],"ploy_xmas_fl":[1.056,0.0435,1448],"ploy_xmas_pout":[1.056,0.0435,1920],"fah_casual":[0.979,0.0085,1448],"fah_casual_flustered":[0.979,0.0085,1448],"fah_casual_pout":[0.753,-0.1922,1536],"fah_fight_angry":[0.979,0.0085,1536],"fah_fight_flustered":[0.979,0.0085,1536],"fah_fight_happy":[0.979,0.0085,1448],"fah_fight_pout":[0.979,0.0085,2048],"fah_fight_sad":[0.979,0.0085,1448],"fah_fight_shy":[0.979,0.0085,1448],"fah_thai":[0.979,0.0085,1536],"fah_thai_fl":[0.979,0.0085,1536],"fah_thai_pout":[0.979,0.0085,1536],"fah_thai_sad":[0.979,0.0085,1536],"fah_train":[0.979,0.0089,1920],"fah_xmas":[0.979,0.0026,1491],"fah_xmas_fl":[0.979,-0.0042,1491],"fah_xmas_pout":[0.979,-0.0225,1920],"pailin_casual":[1.044,-0.0076,1448],"pailin_casual_flustered":[1.044,-0.0076,1448],"pailin_casual_pout":[1.044,-0.0076,1448],"pailin_casual_sad":[1.044,-0.0076,1448],"pailin_fight_angry":[1.044,-0.0076,1448],"pailin_fight_flustered":[1.044,-0.0076,1448],"pailin_fight_happy":[1.044,-0.0076,1448],"pailin_fight_sad":[1.044,-0.0076,1448],"pailin_fight_surprised":[1.044,-0.0076,1448],"pailin_xmas":[1.238,0.0557,1920],"pailin_xmas_fl":[1.197,0.0366,1536],"pailin_xmas_pout":[1.044,-0.0076,1536],"npc_baiyok_black":[0.917,-0.0624,960],"npc_baiyok_black_angry":[0.917,-0.0598,1536],"npc_baiyok_black_flustered":[0.917,-0.0603,1536],"npc_baiyok_black_happy":[0.917,-0.0629,1536],"npc_baiyok_black_sad":[0.917,-0.0633,1536],"npc_baiyok_casual":[0.917,-0.0631,1448],"npc_baiyok_casual_flustered":[0.917,-0.0629,1448],"npc_baiyok_casual_pout":[0.917,-0.0627,1448],"npc_baiyok_casual_sad":[0.917,-0.0624,1448],"npc_baiyok_train":[0.917,-0.0659,1483],"npc_baiyok_white_angry":[0.917,-0.0589,1536],"npc_baiyok_white_cry":[0.917,-0.0634,1536],"npc_baiyok_white_flustered":[0.917,-0.0602,1536],"npc_baiyok_white_happy":[0.917,-0.0626,1536],"npc_baiyok_white_sad":[0.917,-0.0583,1536],"npc_baiyok_white_surprised":[0.917,-0.0644,1536],"npc_baiyok_xmas":[1.016,-0.0074,1920],"npc_baiyok_xmas_fl":[1.065,-0.0103,1920],"npc_baiyok_xmas_pout":[1.001,-0.0167,1536],"npc_tani_angry":[1.28,0.0892,1536],"npc_tani_angry_smile":[1.28,0.0892,1536],"npc_tani_neutral":[1.28,0.0892,1536],"npc_tani_scary":[1.28,0.0892,1536],"npc_tani_shy":[1.28,0.0892,1536],"npc_tani_smile":[1.28,0.0892,1536],"npc_tani_xmas":[1.28,0.0892,1536],"npc_coach_plain":[1.146,0.068,1448],"npc_coach_awkward":[1.12,0.045,1536],"coach":[1.146,0.068,1448],"coach_xmas":[1.07,0.0399,1448],"npc_tiger_boss":[0.89,-0.0236,1522],"npc_tiger_boss_cry":[0.89,-0.0236,1920],"npc_pailin_dad":[1.028,0.0234,1536],"npc_pailin_dad_soft":[1.028,0.0234,1536],"npc_ploy_mom":[1.146,0.0481,1536],"npc_ploy_mom_cry":[1.146,0.0481,1536],"npc_mali_mom":[1.017,0.0032,1536],"npc_mali_mom_laugh":[1.017,0.0032,1536],"npc_mali_mom_tear":[1.017,0.0032,1536],"npc_mark_guide":[1.05,0.0096,1536],"npc_mark_guide_pain":[1.05,0.0096,1536],"npc_caster":[1.084,0.0593,1536],"npc_caster_shout":[1.084,0.0593,1536],"npc_morphi":[1.136,0.0319,1400],"npc_morphi_confident":[1.136,0.0319,1400],"npc_morphi_scared":[1.136,0.0319,1400],"npc_qhost_correct":[1.133,0.051,1536],"npc_qhost_excited":[1.133,0.051,1536],"npc_qhost_smile":[1.133,0.051,1536],"npc_qhost_suspense":[1.133,0.051,1536],"npc_qhost_wrong":[1.133,0.051,1536],"npc_thief2":[0.908,-0.0214,2000],"npc_thief2_xmas":[0.908,-0.0214,1920],"npc_petchara":[1.31,0.0455,1534],"npc_vector_knight":[1.216,0.0599,1536],"npc_vector_vega":[1.312,0.0826,1536],"npc_vector_mesa":[1.216,0.0638,1536],"npc_nai":[1.143,0.0638,1920],"npc_sport_official":[1.04,0.017,1536],"npc_bunma":[1.0,-0.0158,1536],"npc_chuay":[0.94,-0.0339,1536],"npc_kru_phen":[1.0,-0.0049,1536],"npc_vendor_green":[1.143,0.0336,1920],"npc_vendor_red":[1.084,0.0391,1920],"npc_grandma":[1.146,0.0481,1536],"npc_luangpho":[1.165,0.0787,1400],"kati_xfun":[1.058,-0.0206,1536],"mali_xfun":[0.974,-0.0905,1536],"rin_xfun":[1.2,-0.0054,1536],"ploy_xfun":[1.131,0.0243,1536],"fah_xfun":[1.101,-0.0122,1536],"npc_baiyok_xfun":[1.033,-0.0508,1536],"pailin_xfun":[1.19,0.0444,1536],"npc_alicia_mom":[1.032,0.0062,1536],"npc_alicia_mom_soft":[1.033,0.0057,1536],"npc_baibua_mom":[1.082,0.0246,1536],"npc_baibua_mom_soft":[1.059,0.0166,1536],"npc_chaba_bro_sad":[0.87,-0.0665,1536],"npc_chaba_bro_stand":[1.052,0.0278,1536],"npc_chaba_dad":[1.262,0.0875,1536],"npc_chaba_dad_soft":[1.215,0.0763,1536],"npc_gala_mc":[1.086,0.0405,1536],"npc_gala_mc_hype":[1.134,0.0539,1536],"npc_hialong_angry":[1.229,0.0757,1536],"npc_krit":[1.236,0.0895,1536],"npc_krit_panic":[1.24,0.0876,1536],"npc_mabelle_excited":[0.984,-0.0386,1536],"npc_minnie":[1.145,0.0437,1536],"npc_minnie_smirk":[1.148,0.0453,1536],"npc_mint":[0.935,-0.0659,1536],"npc_mint_flustered":[0.847,-0.1196,1536],"npc_phet":[1.363,0.1352,1536],"npc_phet_smile":[1.316,0.122,1536],"npc_tabtim_dad":[1.218,0.0834,1536],"npc_tabtim_dad_laugh":[1.15,0.0638,1536],"npc_tabtim_mom":[1.034,-0.0007,1536],"npc_mc_north":[1.075,0.0363,1536],"npc_mc_south":[1.142,0.0428,1536],"npc_baibua_dad":[1.417,0.1126,1536],"npc_baibua_dad_smile":[1.248,0.0813,1536],"npc_boris":[1.348,0.1284,1536],"npc_chaba_bro":[1.052,0.0278,1536],"npc_gala_mc_awk":[1.086,0.0405,1536],"npc_hialong":[1.229,0.0757,1536],"npc_krerk":[1.236,0.0895,1536],"npc_mabelle":[0.984,-0.0386,1536],"npc_mc_central":[1.18,0.07,1536],"npc_mc_central_hype":[1.277,0.0938,1536],"npc_mc_isan":[1.021,-0.0443,1536],"npc_mc_isan_hype":[1.021,-0.0443,1536],"npc_mc_north_f":[1.227,0.0814,1536],"npc_mc_north_f_hype":[1.176,0.0632,1536],"npc_mc_north_hype":[1.037,0.027,1536],"npc_mc_south_hype":[1.142,0.0428,1536],"npc_nil":[1.363,0.1352,1536],"npc_nil_smirk":[1.363,0.1352,1536],"npc_suea":[1.022,-0.0137,1536],"npc_suea_angry":[1.022,-0.0137,1536],"npc_tabtim_mom_laugh":[1.034,-0.0007,1536],"npc_uncle_mat":[0.843,-0.094,1536],"npc_uncle_mat_smile":[0.856,-0.0881,1536],"npc_gang_group":[1.0,0.0,1312]};
/* v1.91.630 the people who had no picture: Nun, the manager's father, Grandma Siri, the old reporter, the man from Tokyo, Auntie Daeng, Coach Kriangkrai, Jo, Uncle Wang */
Object.assign(STAND_SCALE,{npc_nun:[1.02,-.012,1536],npc_nun_cheer:[1.02,-.011,1536],npc_nun_cool:[1.02,-.026,1536],npc_medad:[1.25,.069,1536],npc_medad_soft:[1.25,.062,1536],npc_yasiri:[1.07,.009,1536],npc_reporter:[1.15,.042,1536],npc_tokyo:[1.05,.026,1536],npc_tokyo_tear:[1.05,.046,1536],npc_padaeng:[1.06,.011,1536],npc_kriangkrai:[1.3,.111,1536],npc_jo:[1.1,.066,1536],npc_wang:[1.12,.055,1536]});
function standScale(key){return STAND_SCALE[key]||null;}
const STAND_HIRES=/^(?:pailin_fight_|nl_(?:meili|nia|rosa|rosa_win|varya)_por$|npc_(?:krerk|petchara|tiger_boss|hialong|hialong_angry|mabelle|mabelle_excited|minnie|minnie_smirk|krit|krit_panic|mali_mom|mali_mom_laugh|mali_mom_tear|ploy_mom|ploy_mom_cry|caster|caster_shout|gala_mc|gala_mc_awk|gala_mc_hype|mc_north|mc_north_hype|mc_north_f|mc_north_f_hype|mc_isan|mc_isan_hype|mc_south|mc_south_hype|mc_central|mc_central_hype|baibua_dad|baibua_dad_smile|chaba_bro|chaba_bro_sad|chaba_bro_stand|tabtim_dad|tabtim_dad_laugh|alicia_mom|alicia_mom_soft|pailin_dad|pailin_dad_soft|baibua_mom|baibua_mom_soft|tabtim_mom|tabtim_mom_laugh|chaba_dad|chaba_dad_soft|uncle_mat|uncle_mat_smile|mark_guide|mark_guide_pain|mint|mint_flustered|phet|phet_smile|boris|nil|nil_smirk|suea|suea_angry)$)/;
/* Portrait measurements still frame skill cut-ins; dialogue portraits use the shared scene size again. [height, bottom, face centre x] */
/* v1.91.162 (Man: some characters stood too far left) — face centres re-measured on the current art (the Nov 24 refresh moved faces) */
const STANDFIT={"npc_khing":[1.9,-1,0.543],"npc_khing_angry":[1.9,-1,0.54],"npc_khing_sad":[1.9,-1,0.457],"npc_khing_smile":[1.9,-1,0.522],"npc_sasaeng_boss":[1.9,-1,0.537],"npc_tabtim_bro":[1.9,-1,0.646],"npc_puchai":[1.9,-1,0.476],"npc_baiyok_grandma":[1.9,-1,0.581],"ploy_casual_sad":[2.095,-1.213,0.51],"kati_casual_sad":[1.692,-0.786,0.51],"kati_fight_shy":[1.692,-0.768,0.51],"mali_casual_sad":[1.571,-0.694,0.471],"mali_fight_shy":[1.571,-0.694,0.497],"rin_casual_sad":[1.76,-0.86,0.443],"rin_fight_shy":[1.705,-0.814,0.473],"ploy_fight_shy":[2.095,-1.213,0.509],"fah_fight_shy":[1.849,-0.971,0.489],"pailin_casual_sad":[2.2,-1.172,0.48],"npc_baiyok_casual_sad":[1.913,-0.94,0.465],"npc_baibua_mom":[1.333,-0.46,0.496],"npc_baibua_mom_soft":[1.333,-0.46,0.494],"npc_chaba_dad":[1.333,-0.46,0.465],"npc_chaba_dad_soft":[1.333,-0.46,0.464],"npc_pailin_dad":[1.333,-0.46,0.467],"npc_pailin_dad_soft":[1.333,-0.46,0.466],"npc_tabtim_mom":[1.333,-0.46,0.455],"npc_tabtim_mom_laugh":[1.333,-0.46,0.455],"npc_uncle_mat":[1.333,-0.46,0.514],"npc_bunma":[1.333,-0.46,0.459],"npc_chuay":[1.333,-0.46,0.515],"npc_kru_phen":[1.333,-0.46,0.518],"npc_sport_official":[1.333,-0.46,0.496],"npc_uncle_mat_smile":[1.333,-0.46,0.513],"npc_baiyok_train":[1.833,-0.838,0.495],"npc_mabelle":[1.333,-0.46,0.518],"npc_mabelle_excited":[1.333,-0.46,0.502],"npc_minnie":[1.333,-0.46,0.491],"npc_minnie_smirk":[1.333,-0.46,0.49],"npc_krit":[1.333,-0.46,0.491],"npc_mali_mom":[1.333,-0.46,0.486],"npc_mali_mom_laugh":[1.333,-0.46,0.487],"npc_mali_mom_tear":[1.333,-0.46,0.485],"npc_ploy_mom":[1.333,-0.46,0.488],"npc_ploy_mom_cry":[1.333,-0.46,0.497],"npc_caster":[1.333,-0.46,0.373],"npc_caster_shout":[1.333,-0.46,0.36],"npc_gala_mc":[1.333,-0.46,0.339],"npc_gala_mc_awk":[1.333,-0.46,0.369],"npc_gala_mc_hype":[1.333,-0.46,0.348],"npc_mc_north":[1.333,-0.46,0.427],"npc_mc_north_hype":[1.333,-0.46,0.417],"npc_mc_north_f":[1.333,-0.46,0.387],"npc_mc_north_f_hype":[1.333,-0.46,0.403],"npc_mc_isan":[1.333,-0.46,0.532],"npc_mc_isan_hype":[1.333,-0.46,0.567],"npc_mc_south":[1.333,-0.46,0.351],"npc_mc_south_hype":[1.333,-0.46,0.356],"npc_mc_central":[1.333,-0.46,0.481],"npc_mc_central_hype":[1.333,-0.46,0.521],"npc_baibua_dad":[1.333,-0.46,0.475],"npc_baibua_dad_smile":[1.333,-0.46,0.475],"npc_chaba_bro":[1.333,-0.46,0.411],"npc_chaba_bro_sad":[1.333,-0.46,0.391],"npc_chaba_bro_stand":[1.333,-0.46,0.396],"npc_tabtim_dad":[1.333,-0.46,0.471],"npc_tabtim_dad_laugh":[1.333,-0.46,0.459],"npc_alicia_mom":[1.333,-0.46,0.474],"npc_alicia_mom_soft":[1.333,-0.46,0.477],"npc_mark_guide":[1.333,-0.46,0.458],"npc_mark_guide_pain":[1.333,-0.46,0.504],"npc_krit_panic":[1.333,-0.46,0.497],"npc_mint":[1.333,-0.46,0.512],"npc_mint_flustered":[1.333,-0.46,0.449],"npc_hialong":[1.333,-0.46,0.498],"npc_hialong_angry":[1.333,-0.46,0.499],"npc_phet":[1.333,-0.46,0.492],"npc_phet_smile":[1.333,-0.46,0.495],"npc_boris":[1.333,-0.46,0.498],"npc_nil":[1.333,-0.46,0.475],"npc_nil_smirk":[1.333,-0.46,0.478],"npc_suea":[1.333,-0.46,0.476],"npc_suea_angry":[1.333,-0.46,0.487],"alicia_casual":[1.63,-0.751,0.54],"alicia_casual_flustered":[1.606,-0.728,0.505],"alicia_casual_pout":[1.63,-0.751,0.504],"alicia_fight_angry":[1.571,-0.694,0.54],"alicia_fight_flustered":[1.606,-0.728,0.502],"alicia_fight_happy":[1.549,-0.673,0.497],"alicia_fight_sad":[1.679,-0.791,0.499],"alicia_fight_surprised":[1.606,-0.728,0.505],"baibua_casual":[2.0,-1.05,0.46],"baibua_casual_flustered":[1.833,-0.893,0.457],"baibua_casual_pout":[1.897,-0.953,0.459],"baibua_fight_angry":[1.88,-0.938,0.517],"baibua_fight_flustered":[1.947,-1.0,0.457],"baibua_fight_happy":[1.964,-1.016,0.461],"baibua_fight_sad":[1.849,-0.908,0.462],"baibua_fight_surprised":[1.947,-1.0,0.452],"chaba_casual":[1.654,-0.779,0.5],"chaba_casual_flustered":[1.63,-0.756,0.5],"chaba_casual_pout":[1.654,-0.779,0.507],"chaba_fight_angry":[1.618,-0.744,0.48],"chaba_fight_flustered":[1.583,-0.713,0.53],"chaba_fight_happy":[1.654,-0.779,0.5],"chaba_fight_sad":[1.642,-0.767,0.5],"chaba_fight_surprised":[1.594,-0.724,0.5],"coach":[1.833,-0.955,0.483],"fah_casual":[1.789,-0.896,0.502],"fah_casual_flustered":[1.719,-0.829,0.5],"fah_casual_pout":[1.257,-0.358,0.542],"fah_fight_angry":[1.849,-0.971,0.525],"fah_fight_flustered":[1.849,-0.971,0.474],"fah_fight_happy":[1.849,-0.971,0.489],"fah_fight_sad":[1.849,-0.971,0.516],"fah_thai":[1.849,-0.971,0.519],"fah_thai_fl":[1.849,-0.971,0.511],"fah_thai_pout":[1.864,-0.969,0.5],"fah_thai_sad":[1.803,-0.91,0.48],"kati_casual":[1.692,-0.786,0.51],"kati_casual_flustered":[1.913,-0.987,0.53],"kati_casual_pout":[1.467,-0.556,0.454],"kati_fight_angry":[1.692,-0.768,0.573],"kati_fight_flustered":[1.692,-0.788,0.46],"kati_fight_happy":[1.692,-0.801,0.468],"kati_fight_sad":[1.692,-0.801,0.506],"kati_thai":[1.692,-0.774,0.455],"kati_thai_fl":[1.692,-0.808,0.47],"kati_thai_pout":[1.705,-0.785,0.472],"kati_thai_sad":[1.594,-0.677,0.467],"lada_casual":[1.913,-0.987,0.418],"lada_casual_flustered":[1.913,-0.987,0.417],"lada_casual_pout":[1.913,-0.987,0.417],"lada_casual_glow":[1.913,-0.987,0.418],"lada_fight_beckon":[1.549,-0.691,0.546],"lada_fight_angry":[1.549,-0.691,0.549],"lada_fight_flustered":[1.549,-0.691,0.479],"lada_fight_happy":[1.549,-0.691,0.517],"lada_fight_sad":[1.549,-0.691,0.516],"lada_fight_surprised":[1.549,-0.691,0.479],"mali_casual":[1.571,-0.694,0.471],"mali_casual_flustered":[1.419,-0.51,0.487],"mali_casual_pout":[1.419,-0.533,0.474],"mali_fight_angry":[1.571,-0.663,0.516],"mali_fight_flustered":[1.571,-0.68,0.491],"mali_fight_happy":[1.571,-0.694,0.497],"mali_fight_sad":[1.447,-0.559,0.53],"mali_thai":[1.571,-0.668,0.484],"mali_thai_fl":[1.571,-0.694,0.502],"mali_thai_pout":[1.76,-0.842,0.48],"mali_thai_sad":[1.732,-0.816,0.49],"nl_meili_por":[1.419,-0.561,0.5],"nl_nia_por":[1.294,-0.374,0.5],"nl_rosa_por":[1.571,-0.686,0.5],"nl_rosa_win_por":[1.571,-0.686,0.5],"nl_varya_por":[1.333,-0.397,0.5],"npc_baiyok":[1.913,-0.94,0.47],"npc_baiyok_black":[2.0,-0.99,0.44],"npc_gang_boss":[1.76,-0.812,0.5],"npc_gang_goldblack":[1.571,-0.672,0.5],"npc_gang_silver":[1.571,-0.672,0.45],"npc_grandma":[1.63,-0.759,0.494],"npc_krerk":[2.316,-1.421,0.55],"npc_nai":[2.095,-1.204,0.512],"npc_petchara":[1.746,-0.797,0.509],"npc_tiger_boss":[1.333,-0.46,0.5],"npc_tiger_boss_cry":[1.158,-0.263,0.4],"npc_vendor_green":[1.76,-0.868,0.398],"npc_vendor_red":[1.63,-0.759,0.445],"pailin_fight_angry":[2.2,-1.15,0.478],"pailin_fight_happy":[2.2,-1.15,0.505],"pailin_fight_sad":[2.2,-1.15,0.505],"pailin_fight_surprised":[2.2,-1.15,0.5],"ploy_casual":[2.095,-1.213,0.51],"ploy_casual_flustered":[1.56,-0.722,0.507],"ploy_casual_pout":[1.56,-0.722,0.53],"ploy_fight_angry":[2.095,-1.213,0.471],"ploy_fight_flustered":[2.095,-1.2,0.492],"ploy_fight_happy":[2.095,-1.213,0.509],"ploy_fight_sad":[2.095,-1.213,0.481],"ploy_thai":[1.833,-0.958,0.513],"ploy_thai_fl":[1.833,-0.958,0.47],"ploy_thai_pout":[1.818,-0.925,0.5],"ploy_thai_sad":[1.93,-1.032,0.5],"rin_casual":[1.76,-0.86,0.443],"rin_casual_flustered":[1.457,-0.558,0.464],"rin_casual_pout":[1.457,-0.561,0.459],"rin_fight_angry":[1.705,-0.78,0.54],"rin_fight_flustered":[1.705,-0.814,0.464],"rin_fight_happy":[1.705,-0.814,0.473],"rin_fight_sad":[1.705,-0.814,0.493],"rin_thai":[1.667,-0.777,0.456],"rin_thai_fl":[1.667,-0.777,0.471],"rin_thai_pout":[1.864,-0.951,0.454],"rin_thai_sad":[1.833,-0.921,0.455],"tabtim_casual":[1.719,-0.837,0.461],"tabtim_casual_flustered":[1.571,-0.694,0.461],"tabtim_casual_pout":[1.654,-0.775,0.48],"tabtim_fight_angry":[1.719,-0.82,0.5],"tabtim_fight_flustered":[1.594,-0.716,0.455],"tabtim_fight_happy":[1.56,-0.683,0.462],"tabtim_fight_sad":[1.467,-0.585,0.5],"tabtim_fight_surprised":[1.507,-0.632,0.46],"npc_baiyok_black_angry":[2.0,-0.99,0.44],"npc_baiyok_black_flustered":[2.0,-0.99,0.44],"npc_baiyok_black_happy":[2.0,-0.99,0.44],"npc_baiyok_casual":[1.913,-0.94,0.465],"npc_baiyok_casual_pout":[1.913,-0.94,0.465],"npc_baiyok_white_angry":[2.0,-0.99,0.509],"npc_baiyok_black_sad":[2.0,-0.99,0.44],"npc_baiyok_white_sad":[2.0,-0.99,0.44],"npc_baiyok_white_cry":[2.0,-0.99,0.44],"npc_baiyok_casual_flustered":[1.913,-0.94,0.465],"npc_baiyok_white_flustered":[2.0,-0.99,0.44],"npc_baiyok_white_surprised":[2.0,-0.99,0.44],"npc_baiyok_white_happy":[2.0,-0.99,0.44],"npc_baiyok_white_grin":[2.0,-0.99,0.44],"npc_vector_knight":[1.774,-0.9,0.47],"npc_vector_mesa":[1.719,-0.837,0.48],"npc_vector_vega":[1.833,-0.93,0.49],"pailin_casual":[2.2,-1.172,0.48],"pailin_casual_flustered":[2.2,-1.172,0.48],"pailin_casual_pout":[2.2,-1.172,0.48],"pailin_fight_flustered":[2.2,-1.15,0.505],"kati_fight_pout":[1.692,-0.801,0.468],"mali_fight_pout":[1.571,-0.694,0.497],"rin_fight_pout":[1.705,-0.814,0.473],"ploy_fight_pout":[2.095,-1.213,0.509],"fah_fight_pout":[1.849,-0.971,0.489]};
Object.assign(STANDFIT,{npc_nun:[1.9,-1,.516],npc_nun_cheer:[1.9,-1,.512],npc_nun_cool:[1.9,-1,.517],npc_medad:[1.9,-1,.523],npc_medad_soft:[1.9,-1,.522],npc_yasiri:[1.9,-1,.518],npc_reporter:[1.9,-1,.525],npc_tokyo:[1.9,-1,.494],npc_tokyo_tear:[1.9,-1,.502],npc_padaeng:[1.9,-1,.461],npc_kriangkrai:[1.9,-1,.5],npc_jo:[1.9,-1,.5],npc_wang:[1.9,-1,.496]});
/* v1.91.194 (playtest): "เอาชนะCorazón Rosa" → "เอาชนะ Corazón Rosa" — a space where Thai text meets a Latin word, only in story lines */
function thLat(s){return String(s).replace(/([\u0E01-\u0E3A\u0E40-\u0E4E])([A-Za-zÀ-ÿ]{2})/g,"$1 $2").replace(/([a-zà-ÿ])([\u0E01-\u0E2E\u0E40-\u0E44])/g,"$1 $2");}
/* v1.91.215: update the open scene without rebuilding it — the background and portraits stay put, a new face fades in only once it has loaded */
function vnPatch(old,html){try{const t=document.createElement("template");t.innerHTML=html.trim();const nv=t.content.firstElementChild;if(!nv||!nv.classList.contains("vn"))return false;
  const kids=[...nv.children],oKids=[...old.children];const ob=oKids.find(e=>e.classList.contains("vbg")),nb=kids.find(e=>e.classList.contains("vbg"));
  const oc=oKids.find(e=>e.classList.contains("cast")),nc=kids.find(e=>e.classList.contains("cast"));
  if(oc&&nc){const pool=[...oc.querySelectorAll("img")],nis=[...nc.querySelectorAll("img")],cur=e=>e.dataset.want||e.getAttribute("src"),pos=e=>e.className.replace(/\b(on|off)\b/g,"").trim(),got=new Map();
    for(const ni of nis){const o=pool.find(e=>cur(e)===ni.getAttribute("src")&&![...got.values()].includes(e));if(o)got.set(ni,o);}
    for(const ni of nis){if(got.has(ni))continue;const src=ni.getAttribute("src"),o=pool.find(e=>![...got.values()].includes(e)&&pos(e)===pos(ni));
      if(o){got.set(ni,o);o.dataset.want=src;const im=new Image();im.src=src;(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(o.dataset.want===src){/* v1.91.577 (Man: "the characters bounce a lot, sometimes off the screen"): place, size and picture change in the same frame, without sliding */o.style.transition="none";o.setAttribute("src",src);if(o._sty!=null){if(o._sty)o.setAttribute("style",o._sty+"transition:none;");else o.setAttribute("style","transition:none;");o._sty=null;}delete o.dataset.want;o.getBoundingClientRect();requestAnimationFrame(()=>requestAnimationFrame(()=>{o.style.transition="";}));}});}}
    const keep=nis.map(ni=>{const o=got.get(ni)||ni.cloneNode(true);o.className=ni.className;const sy=ni.getAttribute("style");if(o.dataset.want)o._sty=sy||"";else{o._sty=null;if(sy)o.setAttribute("style",sy);else o.removeAttribute("style");}return o;});
    if(oc.className!==nc.className)oc.className=nc.className;
    /* v1.91.330 (Man): portraits still blinked on a tap (iPhone) — replaceChildren pulled every portrait out and put it back each line. Only move what is out of place */
    keep.forEach((e,i)=>{if(oc.children[i]!==e)oc.insertBefore(e,oc.children[i]||null);});const nf=nc.querySelector(".vfig"),of=oc.querySelector(".vfig");[...oc.children].forEach(e=>{if(!keep.includes(e)&&!(nf&&e===of))e.remove();});if(nf){if(!of)oc.appendChild(nf.cloneNode(true));else if(of.outerHTML!==nf.outerHTML)of.replaceWith(nf.cloneNode(true));}/* v1.91.533 */}
  if(ob&&nb&&ob.outerHTML!==nb.outerHTML)old.replaceChild(nb,ob);
  /* v1.91.259 (Man): the box still blinked on every tap — it was taken out and put back each line. Keep each node that is
     still there (matched by its first class) and only change what is inside the dialogue box */
  const cls=e=>e.tagName+"."+(e.classList[0]||""),used=new Set(),out=[];
  for(const e of kids){if(e===nb){out.push(old.contains(ob)&&ob.outerHTML===nb.outerHTML?ob:nb);continue;}if(e===nc&&oc){out.push(oc);used.add(oc);continue;}
    const o=oKids.find(x=>!used.has(x)&&x!==ob&&x!==oc&&cls(x)===cls(e));
    if(!o){out.push(e);continue;}used.add(o);
    if(o.outerHTML===e.outerHTML){out.push(o);continue;}
    if(o.classList.contains("vbox")){for(const at of [...o.attributes])if(!e.hasAttribute(at.name))o.removeAttribute(at.name);for(const at of [...e.attributes])if(o.getAttribute(at.name)!==at.value)o.setAttribute(at.name,at.value);
      if(o.innerHTML!==e.innerHTML)o.innerHTML=e.innerHTML;out.push(o);continue;}
    out.push(e);}
  for(const e of oKids)if(!out.includes(e))e.remove();
  out.forEach((e,i)=>{if(old.children[i]!==e)old.insertBefore(e,old.children[i]||null);});
  for(const a of ["class","style"])if(nv.getAttribute(a)!==old.getAttribute(a)){if(nv.hasAttribute(a))old.setAttribute(a,nv.getAttribute(a));else old.removeAttribute(a);}
  return true;}catch(e){console.error("vnPatch",e);return false;}}
/* v1.91.374 (Man: "an anime clip of Kati hitting the bag the first time you meet her, as full-screen as a phone allows"):
   a scene step {vid:"name"} plays a/<name>_m.mp4 (portrait, re-framed per shot) or _d.mp4 (landscape) over the whole screen,
   music paused, a Skip button; it ends on its own and the scene carries on. Automated browsers, reduced motion, or a clip that
   will not play skip straight past it, so the scene never hangs. */
function vidWarm(name){try{if(typeof document==="undefined"||navigator.webdriver)return;const land=matchMedia("(orientation:landscape)").matches;
  if(document.querySelector(`link[data-vw="${name}"]`))return;const l=document.createElement("link");l.rel="preload";l.as="video";l.href=`${ASSET}${name}_${land?"d":"m"}.mp4`;l.dataset.vw=name;document.head.appendChild(l);}catch(e){}}
function sceneVid(name,next){if(typeof document==="undefined"||navigator.webdriver||(typeof RM!=="undefined"&&RM&&RM.matches))return false;
  const land=matchMedia("(orientation:landscape)").matches,k=land?"d":"m";
  const el=document.createElement("div");el.className="svid";
  el.innerHTML=`<video ${SETTINGS.mute?"muted ":""}playsinline preload="auto" disablepictureinpicture poster="${ASSET}${name}_${k}_0.webp" src="${ASSET}${name}_${k}.mp4"></video>${typeof opMust==="function"&&opMust()?"":`<button class="svid-skip" type="button">スキップ ▸</button>`}`;
  document.body.appendChild(el);const v=el.querySelector("video"),mode=AU.mode,wasOn=!!AU.playing;let done=false;
  try{AU.stopMusic();}catch(e){}
  const end=()=>{if(done)return;done=true;clearTimeout(guard);el.classList.add("out");setTimeout(()=>el.remove(),260);try{if(wasOn&&mode)AU.startMusic(mode);}catch(e){}next();};
  const guard=setTimeout(()=>{if(!(v.currentTime>0))end();},6000);
  v.addEventListener("ended",end);v.addEventListener("error",end);const sk=el.querySelector(".svid-skip");if(sk)sk.addEventListener("click",e=>{e.stopPropagation();end();});
  /* no skip button = it must never hang: a clip that stands still for 5 s lets the scene carry on */let lt=-1,still=0;const wd=setInterval(()=>{if(done){clearInterval(wd);return;}if(document.hidden)return;if(v.currentTime===lt)still++;else still=0;lt=v.currentTime;if(still>=5){clearInterval(wd);end();}},1000);
  const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(end);});
  return true;}
function sceneHTML(){const S=UI.scene,c=S.cur||{};const sp=c.n==="coach"?(qCoachOn()?{name:QCOACH_NAME,color:"#2fb7a8"}:{name:c.tel?"クルー・デーン（電話）":"クルー・デーン",color:"#d98a4a"}):c.n==="npc"?{name:c.who||"",color:"#8fbf6a"}:(SPK[c.n]||{name:""});
  const who=c.n==="me"?esc(G.player.name):c.n==="nar"?"":esc(sp.name||"");
  const spk=c.n||S.lastN;if(c.n)S.lastN=c.n;
  /* v1.91.490 (Man, 15 Dec): the camp at night wears its Christmas lights during the event (same switch as the Christmas buildings) */
  const bgKey=(S.bg==="gym"||S.bg==="camp")?gymBg():S.bg==="camp_night"&&typeof xmasOn==="function"&&xmasOn()&&!opNight()&&SETTINGS.xcamp!==false?"bg_camp_night_xmas.webp":BGIMG[S.bg];
  /* v1.91.68 (Man): the manager stands on stage at the girls' scale once he has a face line (left, the girl moves right) */
  /* v1.91.68 (Man): players can hide him (Settings) — the "try in a scene" preview always shows him */
  const mOn=S.mgr&&(S.mlook||SETTINGS.mgrShow!==false);
  const mu=mOn&&typeof MGRP!=="undefined"&&(S.mlook||(G&&G.avatar))?MGRP.url(S.mlook||G.avatar,S.mf||"normal",()=>render()):"";
  const girls0=mOn?S.cast.slice(-1):S.cast,many=girls0.length+(mOn?1:0)>3,girls=many?[]:girls0,nOn=girls.length+(mOn&&!many?1:0); /* v1.91.77 (Man): more than three on stage → text only, no portraits */
  const mst=mOn&&!many&&!c.cg?(mu?`<img class="stand mgrst ${girls.length?"l":"c"} ${spk==="me"&&!c.choice?"on":"off"}" src="${mu}" alt="">`:""):"";
  const cast=mst+girls.map((m,i)=>{const active=nOn===1&&!mOn||m.id===spk||(S.awOn&&c.n==="nar")||(spk==="npc"&&m.id.startsWith("npc:"))||(c.choice&&i===girls.length-1); /* v1.91.83: someone alone on stage is never dimmed */ /* v1.91.82: an NPC who is talking stays lit (Krerk was dimmed) */const pos=(nOn===1?"c":mOn?"r":nOn>2?"g":i===0?"l":"r")+(STAND_LOW.includes(m.id)?" st-low":"");
    const src=m.id.startsWith("npc:")?npcPortraitSrc(m.id.slice(4),{f:active&&!c.choice?c.f:m.f,look:m.look}):m.back?`${ASSET}${m.id}_back.webp`:stand(m.id,m.look,active&&!c.choice?moodFor(c.f,m.look,c.t):moodFor(m.f,m.look,""));
    const key=src.slice(ASSET.length).replace(/\.(?:webp|png)$/,"");
    const fitKey=key.replace(/^npc_baiyok_white_.*/,"npc_baiyok_black").replace(/^npc_baiyok_black_.*/,"npc_baiyok_black");
    const fk=STANDFIT[fitKey],center=fk?`--cx:${fk[2]};`:"",ss=standScale(key),native=ss?`--k:${ss[0]};--dy:${ss[1]};--src:${ss[2]};--native-h:min(1100px,120dvh);`:STAND_HIRES.test(key)?"--native-h:1500px;":"";
    const sty=center||native||nOn>2?` style="${center}${native}${nOn>2?`left:${Math.round((i+.5)/nOn*100)}%;z-index:${active?3:1}`:""}"`:"";
    return `<img class="stand ${pos} ${active&&!m.back?"on":"off"}${m.back?" back":""}"${sty} src="${src}" alt="">`;}).join("");
  const tag="";
  return `<div class="vn" role="dialog" aria-label="ストーリーシーン"><div class="vbg bg-${S.bg==="camp"?"gym":S.bg}" ${bgKey?`style="background-image:url(${ASSET}${bgKey})"`:""}></div>
   ${c.cg?`<div class="vcg" style="--cg:url(${ASSET}${cardArtFile(c.cg)})"><img src="${ASSET}${cardArtFile(c.cg)}" alt=""></div>`:`<div class="cast ${nOn>2?"grp":nOn>1?"duo":""}">${cast||(S.fig?`<i class="vfig${S.fig.win?" win":""}" style="background-image:url(${S.fig.sheet.startsWith("data:")?"":ASSET}${S.fig.sheet})"></i>`:"")}</div>`}
   ${S.parade?`<div class="paradefx" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="--i:${i}"></i>`).join("")}</div>`:""}${S.award&&(!S.awLate||S.awOn)?`<div class="awardfx${S.award.kind==="rgbelt"?" pv":/^rg(_|nat)/.test(S.award.kind)?" cup":""}"${typeof rcVars==="function"?rcVars(S.award):""} aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="--i:${i}"></i>`).join("")}${[["14%","22%","0s","#ffd45a"],["90%","20%","-.8s","#ff6b6b"],["73%","8%","-1.6s","#8fd3ff"],["27%","11%","-1.2s","#c785e6"],["5%","46%","-.4s","#9dffb0"]].map(([x,y,d,c])=>`<span class="fw" style="--x:${x};--y:${y};--d:${d};--c:${c}">${Array.from({length:12},(_,a)=>`<b style="--a:${a}"></b>`).join("")}</span>`).join("")}<div class="awardbelt${(Date.now()-(S.awT0||(S.awT0=Date.now())))>1500?" settled":""}"><span class="strap"></span><span class="seal">${typeof rcSeal==="function"?rcSeal(S.award)||"★":"★"}</span><span class="strap"></span></div><div class="awardname${(Date.now()-(S.awT0||Date.now()))>1500?" settled":""}">${esc(S.award.lb||honorLabel(S.award.kind,S.award.venue))}</div></div>`:""}
   ${typeof plPet==="function"?plPet(S,c):""}${c.choice?"":`<button class="vtap" data-act="vnext" aria-label="次へ"></button>`}
   <div class="vbox px" data-act="${c.choice?"":"vnext"}" style="--c:${sp.color||"var(--gold)"}">
    ${c.ask==="name"?`<div class="vask"><label for="vname">あなたの名前（マネージャー）</label><div class="vaskrow"><input id="vname" maxlength="14" autocomplete="off" enterkeyhint="done" placeholder="${esc(G.player.name)}" value="${esc(UI.vnameVal||"")}"><button class="btn gold" data-act="vname">OK</button></div><small>空欄でもいい。あとで設定から変えられる</small></div>${(setTimeout(()=>{const e=document.getElementById("vname");if(e&&UI.vnameFocus&&document.activeElement!==e){e.focus();const n=e.value.length;try{e.setSelectionRange(n,n);}catch(x){}}},0),"")}`:c.choice?`<div class="choices${c.choice.some(o=>o.face||o.fc)?` who n${c.choice.filter(o=>o.face||o.fc).length}`:c.choice.some(o=>o.pic||o.pim)&&typeof rtImg==="function"?" tiles":""}">${(UI._ck!==c?(UI._ck=c,UI._ct=Date.now()):0,"")}${c.choice.map((o,i)=>{if(o.face)return `<button class="cface${o.ok?" ok":""}" style="order:${o.at||0}" data-act="vchoose" data-v="${i}" ${o.ok?"disabled":""}><img src="${ASSET}${o.face}_face.webp" alt=""><b>${esc(o.t)}</b><small>${o.ok?"挨拶済み":esc(o.sub||"")}</small></button>`; /* v1.91.566: a board of people to talk to */const t=typeof chxT==="function"?chxT(o):val(o.t),m0=t.match(/^(.*?)\s*\(([^()]*)\)\s*$/),m=m0&&m0[1].trim()?m0:null,act=m0&&!m0[1].trim();
      /* v1.91.567: somebody to send or go with = her face; something to do in town = a picture */
      if(o.fc)return `<button class="cface" data-act="vchoose" data-v="${i}"><img src="${faceSrc(o.fc,"happy",o.fl)}" alt=""><b>${esc(m?m[1]:t)}</b>${m?`<small>${esc(m[2])}</small>`:""}</button>`;
      if((o.pic||o.pim)&&typeof rtImg==="function")return `<button class="ctile${o.wd?" wd":""}${o.dn?" dn":""}${o.hot?" hot":""}" data-act="vchoose" data-v="${i}"${o.dn?" disabled":""}>${o.pim?`<img class="cpim" src="${o.pim}" alt="">`:rtImg(o.pic,2)}<span>${esc(m?m[1]:t)}${m?`<small>${esc(m[2])}</small>`:""}</span></button>`;
      return `<button data-act="vchoose" data-v="${i}" ${act?'class="cact"':""}>${esc(act?m0[2]:m?m[1]:t)}${m?`<small class="cfx">${esc(m[2])}</small>`:""}</button>`;}).join("")}</div>`:
     `${who?`<div class="who">${tag}<b>${who}</b></div>`:""}<div class="txt ${c.n==="nar"?"nar":""}">${esc(thLat(c.t||""))}</div>${typeof plGloss==="function"?plGloss(c):""}<div class="nextc">タップで次へ ▸</div>`}
   </div>${typeof opMust==="function"&&opMust()?"":`<button class="btn sm vskip" data-act="vskip">シーンをスキップ</button>`}</div>`;}
function sceneSkip(){let g=0;if(UI.scene)UI.scene.skp=1;while(UI.scene&&g++<300){const s=UI.scene;if(s.cur&&s.cur.ask==="name"&&typeof ACT.vname==="function"){ACT.vname();continue;}if(s.cur&&s.cur.choice){render();return;}sceneNext();}} /* v1.91.408 (flow test): skip on the name box used to do nothing; it now keeps whatever is typed (or the default name, changeable in Settings) and carries on */ /* v1.90.15: skip fast-forwards to the next choice and stops there — it used to pick the first option for you (a skipped confession meant yes) */

// ---------- week-1 guide ----------
const TUTORIAL=()=>[
  {n:"coach",bg:"gym",t:`よし、${G.player.name}。ジムのオーナーが一週間に何をするのか、ワシが教えてやる`},
  {n:"coach",t:"一つ目：「練習」タブでカティのメニューを選べ。ハードは伸びるが疲れやすい。疲労が65を超えたら休ませろ"},
  {n:"coach",t:"二つ目：「試合」タブに試合の申し込みがある。クルーが札をつける。言葉は相手の強さ、色は勝てる見込みだ。緑は勝てる、黄色は五分、赤は危ない。強い相手ほどファイトマネーも高い。相手の戦い方を詳しく知りたければ、先に映像を見ろ"},
  {n:"coach",t:"試合前に作戦と戦術は自分で選べ。ラウンド間にはワシがそのラウンドで何が起きたか報告する。決めるのはお前だ"},
  {n:"coach",t:"三つ目：ジムの絵の下にある金色の「ジム活動を選ぶ」ボタン。週に1つだ。お金が入るものも、かかるものもある。払いたくなけりゃ「ジムの休日」を選べ"},
  {n:"coach",t:"四つ目：下の選手カード。タップで能力、スキル、関係が見られる。自由時間には選手を外に誘え。親しくなると闘志が湧く"},
  {n:"coach",t:"お金は教室の生徒とファイトマネーから入る。最初はジムがまだ知られていない。金の使い方には気をつけろ。じいさんの借金がまだ12万残ってる"},
  {n:"coach",t:"全部やったら右上の「週を終える」を押せ。ワシはジム画面の上からささやき続ける。うるさけりゃ閉じていいし、設定でずっと消してもいい"},
  {n:"kati",f:"happy",l:"train",with:"coach",t:"クルー・デーンが一年で一番長くしゃべりました！ よろしくお願いします、オーナー！"}];
function tutorialHTML(){const T=G.tut||{};const items=[["train","練習メニューを組む",T.train,"train"],["fights","試合のオファーを見る",T.fights,"fights"],["camp","ジム活動を選ぶ",!!G.campUsed,"campacts"],["free","選手を外に誘う",G.freeUsed,"people"]];
  const done=items.filter(i=>i[2]).length;
  return `<div class="tut">${items.map(([k,t,ok,go])=>`<button class="tutb ${ok?"ok":""}" data-act="tipact" data-k="${go==="campacts"?"campacts":"tab"}" data-v="${go}">${ok?"☑":"☐"} ${t}</button>`).join("")}</div>
   ${done===4?`<p class="meta">全部できた！「週を終える」を押そう</p>`:""}`;}
/* v1.91.238 (Man): once the regional tour opens, the goal bar leads with the regional goal; the province league drops to a small second line */
function rgGoal(){const R=G&&G.region;if(!R||!R.champ||typeof RG_ORDER==="undefined"||typeof REGION==="undefined")return "";const F=R.final;
  if(F&&!F.won)return "🎯 ナーガリーグ地下5対5 · 5戦3勝";
  if(F&&F.won)return "🎯 ナーガリーグ王者に · 地方ベルトを守れ";
  const ch=RG_ORDER.filter(r=>R.champ[r]&&R.champ[r].state==="won").length,tot=RG_ORDER.reduce((n,r)=>n+RG[r].prov.length,0);
  const nx=RG_ORDER.find(r=>R.champ[r]&&(R.champ[r].state==="letter"||R.champ[r].state==="series"));
  if(ch===4)return "🎯 四地方すべての王座 · ベルトを守れ";
  return `🎯 地方巡業 · ベルト ${REGION.beltTotal(G)}/${tot} · 地方王者 ${ch}/4${nx?` · 次は挑戦：${RG[nx].champ}`:""}`;}
/* v1.91.361 (Man, after playing Way of Xian's "What next" box): the weekly report's goal line names the nearest thing coming next week; the season goal stays on the home "goal" button */
function nextGoalText(){try{if(!G||G.ended)return goalText();const nw=G.week;
  if(typeof lean2==="function"&&lean2()&&(G.season||1)===1){if(nw<=10&&nextOpen(nw))return `🎯 来週開くもの: ${nextOpen(nw)}`;}
  else if(G.gt&&(G.season||1)===1){if(nw===2)return "🎯 来週：クルー・デーンがチャット、ハート、女の子とのお出かけを教えてくれる";if(nw===3)return "🎯 来週：女の子たちにプレゼントを渡せるように";if(nw===4)return "🎯 来週：業界ニュースとクルー・デーンのヒントが解放";}
  const bk=(G.bookings||[]).filter(b=>b.week===nw&&G.F[b.a]&&G.F[b.a].camp==="player"&&G.F[b.b]);
  if(bk.length)return `🥊 来週：${G.F[bk[0].a].name}の試合、相手は ${G.F[bk[0].b].name}${bk.length>1?` · ほかにも ${bk.length-1}勝`:""}`;
  if(typeof HEART_SCENES!=="undefined"&&typeof heartLv==="function"){let best=null;
    for(const f of roster(G)){const S=HEART_SCENES[f.id];if(!S||!f.met||(typeof isAway==="function"&&isAway(G,f.id)))continue;const h=heartLv(f);if(h.max)continue;
      const L=h.lv+1;if(!S[L]||(G.seen||{})[`hs_${f.id}_${L}`]||(typeof heartCapLv==="function"&&L>heartCapLv(G)))continue;const left=h.need-h.into;if(left<=0)continue;
      const r=left/h.need;if(r<=.5&&(!best||r<best.r))best={f,L,r};}
    if(best)return `💗 あと少し：${best.f.name}が ♥ Lv.${best.L} に届いて特別シーン`;}
  const st=stageOf(nw),cut=st==="local"?20:st==="district"?40:0;
  if(cut&&cut-nw>=0&&cut-nw<=3)return `⏳ ${st==="local"?"地区大会":"郡大会"}の締め切りまで ${cut-nw+1}週 · ${goalText().replace(/^🎯 /,"")}`;
  return goalText();}catch(e){return goalText();}}
function goalText(){const st=stageOf(G.week),me=roster(G);const best=d=>{const rows=standings(G,d);const i=rows.findIndex(r=>r.f.camp==="player");return i<0?null:{i:i+1,f:rows[i].f};};
  const a=best("A");
  if(st==="local")return `🎯 20週目までに地区大会ベスト4${a?` · いま${a.f.name}順位 ${a.i}`:""}`; /* v1.91.477 (Man: "ท็อป 4 ตำบล…" was confusing) plain words */
  if(st==="district"){const inQ=[...G.qual.A,...G.qual.B].some(id=>G.F[id]&&G.F[id].camp==="player");return inQ?`🎯 40週目までに郡大会ベスト4に入って県大会へ${a?` · いま${a.f.name}順位 ${a.i}`:""}`:"🎯 今年は郡大会を逃した · ジムを鍛えて来年に";}
  if(st==="final"&&G.week<=44&&[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].some(id=>G.F[id]&&G.F[id].camp==="player")&&!G.finalists.A.concat(G.finalists.B).some(id=>G.F[id]&&G.F[id].camp==="player"))return "🎯 44週目の県大会準決勝に勝つ";
  if(st==="final"){const inF=[...G.finalists.A,...G.finalists.B].some(id=>G.F[id]&&G.F[id].camp==="player");return inF?"🎯 49週目の県大会決勝（5ラウンド）":"🎯 シーズン終わりまでジムを守る";}
  return "年の締めくくり · 来年に備えよう";}

// ---------- events / extras ----------
/* v1.91.80 (Man): every 4th week Coach Daeng calls the manager over and points at one girl's weakest number —
   what it means, what it costs her in the ring, and which drill fixes it (the same girl/number is not repeated back to back) */
const CT_AX=[["パンチ",a=>a.punch,"punch","パンチは中距離の武器だ。高いほど当たる。低いと、相手は平気で打ち合ってくる"],
 ["キック",a=>a.kick,"kick","キックはきれいにポイントを取れて、間合いも支配できる。低いと、離れて戦う相手にラウンドじゅうポイントを持っていかれる"],
 ["ヒザ/ヒジ",a=>(a.knee+a.elbow)/2,"knee","ヒザとヒジは接近戦の武器だ。低いと、首相撲で組まれた瞬間に不利になる"],
 ["ガード",a=>(a.guard+a.counter)/2,"defense","ガードは防いだら返せなきゃいかん。低いと、大して痛くなくてもタダでポイントを取られる"],
 ["タフさ",a=>(a.stamina+a.dur)/2,"cond","タフさはスタミナと打たれ強さの合計だ。低いと、終盤のラウンドでバテて、ちょっと当たっただけで効く"],
 ["威力",a=>a.power,"cond","威力は攻撃の重さだ。当たっても軽けりゃ、誰もKOできん"]];
function coachTalkPick(G){let best=null;for(const f of roster(G)){if(typeof isAway==="function"&&isAway(G,f.id))continue;const v=CT_AX.map(([,g])=>g(f.a)),m=v.reduce((a,b)=>a+b,0)/v.length;
  v.forEach((x,i)=>{const d=m-x,k=f.id+":"+i;if(k!==G.coachTalkLast&&(!best||d>best.d))best={f,i,d,x,m};});}return best&&best.d>=0.5?best:null;} /* v1.91.166: no "0.0 below her average" talk when nobody has a weak spot */
/* v1.91.80 (Man): his talks vary — half the time a weak number, otherwise one girl's hidden power or one of her moves */
const CT_TRTIP={grit:"コツコツ練習を続けて空けないほど、試合の日のためのボーナスがたまる",surge:"ハードな練習の時期はぐんと伸びるが、他の子より疲れやすい。疲労に気をつけろ",
 flow:"間合いを支配する作戦か、カウンター狙いがこの子に合う。相手にたくさん打たせて、自滅させろ",wits:"体力が残り少なくてもタオルは投げるな。そのときこそこの子は一番よけるんだ",
 eye:"カウンター狙いの作戦がこの子に一番合う。相手を先に来させろ",lib:"できる限り毎試合、映像を見るか対策練習をしろ。この子は誰よりもデータを活かせる",
 fury:"打たれるほど強くなるが、打たれないと発動しない。長い試合ほどこの子が有利だ",rock:"ポイントを失いにくい。ラウンドじゅう打ち合う試合向きだ",
 talent:"人より早く伸びる。大一番の前は思い切り練習させてやれ",tempo:"リズムを読むのがうまい。ポイントで負けていても、いつでも追いつける"};
function coachTalkSteps(G){const r=mulberry32((gameWeek(G)*7919+(G.seed||1))>>>0)(),R=roster(G).filter(f=>!(typeof isAway==="function"&&isAway(G,f.id)));
  const intro=G=>`${ME(G)}、ちょっとこっちに来い。`,end=(f,lab,v)=>[{n:"me",mf:"normal",t:"わかりました、クルー"},
    {choice:[{t:`${lab}（${f.name}`,fx:()=>{try{ACT.fighter({id:f.id,v});}catch(e){}},then:[{n:"coach",t:"よく見て、使いこなせよ"}]},{t:"またあとで見ます、クルー",nk:1,then:[{n:"coach",t:"いいだろう。だが忘れるなよ。試合は誰も待っちゃくれん"}]}]}];
  if(r>=.5&&r<.75){const C=R.filter(f=>TRAITS[f.id]&&traitOf(f));if(C.length){const f=C[Math.floor(r*997)%C.length],T=TRAITS[f.id].find(t=>t.id===traitOf(f))||TRAITS[f.id][0],lv=traitLv(f),k=Math.round(traitK(f)*100);
    G.coachTalkLast="tr:"+f.id;
    return [{n:"coach",t:G=>`${intro(G)}の潜在能力のことを${f.name}話しておきたい`},{n:"coach",t:`"${T.name}" ${T.desc}`},
      {n:"coach",t:lv<3?`いまは ${k}%しか発動していない。まずスキルptでLv.3まで上げろ。そうすれば満タンだ`:`いま Lv.${lv}で ${k} %発動。もっと上げられるが、上がるのは潜在能力だけだ。ムエタイ技は上がらんぞ`},
      ...(CT_TRTIP[T.id]?[{n:"coach",t:CT_TRTIP[T.id]}]:[]),...end(f,"潜在能力を見る","skill")];}}
  if(r>=.75){const C=R.map(f=>({f,ks:Object.keys(f.skills||{}).filter(k=>f.skills[k]>0&&skillDef(f.id,k))})).filter(x=>x.ks.length);if(C.length){const x=C[Math.floor(r*991)%C.length],f=x.f,id=x.ks[Math.floor(r*9973)%x.ks.length],d=skillDef(f.id,id);
    G.coachTalkLast="sk:"+f.id+":"+id;const eq=equipped(f).includes(id);
    return [{n:"coach",t:G=>`${intro(G)}技「${d.name}」の使い方、${f.name}は分かってるか`},{n:"coach",t:d.desc},
      {n:"coach",t:d.passive?"この技はパッシブだ。試合にセットしなくても勝手に発動する":eq?"もう試合用にセットしてある。試合中に押して使える。タイミングをよく選べ":"まだ試合用にセットしていない。セットしないと試合で使えんぞ"},
      ...((f.sp||0)>=3?[{n:"coach",t:`${f.name}まだスキルptが ${f.sp}pt 残ってる。ほったらかしにするな`}]:[]),...end(f,"スキル画面へ","skill")];}}
  const P=coachTalkPick(G);if(!P)return [{n:"coach",t:"最近はみんないい練習をしてる。心配なことはない。このリズムを保て"}];G.coachTalkLast=P.f.id+":"+P.i;
  const [n,,pr,why]=CT_AX[P.i],f=P.f,Pn=PRESETS[pr]?PRESETS[pr].name:"";
  return [{n:"coach",t:G=>`${ME(G)}、ちょっと来い。今週の練習ノートを見たんだが、話したいことがある：${f.name}`},
   {n:"coach",t:`${n}（${f.name}いま ${P.x.toFixed(1)}が自分の平均より ${P.d.toFixed(1)}`},
   {n:"coach",t:why},
   {n:"coach",t:`低い${Pn}練習「`},
   {n:"me",mf:P.d>2?"serious":"normal",t:`」を2、3週やらせて、上がるか見てみろ`},
   {choice:[{t:`わかりました、クルー。見てみます${f.name}`,fx:()=>{try{ACT.tab({v:"train"});}catch(e){}},then:[{n:"coach",t:"練習メニューを組みに行く"}]},
            {t:"またあとで見ます、クルー",nk:1,then:[{n:"coach",t:"いいだろう。だが忘れるなよ。試合は誰も待っちゃくれん"}]}]}];}
let CT_CACHE=null;
EVENTS.push({id:"coach_talk",get steps(){const w=gameWeek(G)+":"+(G.seed||0);if(!CT_CACHE||CT_CACHE.w!==w)CT_CACHE={w,s:coachTalkSteps(G)};return CT_CACHE.s;},bg:"camp",pri:0,
  when:G=>G.week>=4&&gameWeek(G)-(G.coachTalkWk||0)>=4&&!G.ended&&roster(G).length>0&&typeof coachOn==="function"&&coachOn()&&!(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs)});
// v1.49: annual events can play once per year
const evSeen=e=>e.id==="coach_talk"?G.coachTalkWk===gameWeek(G):e.rep?((G.seenAbs||{})[e.id]===gameWeek(G)):e.annual?((G.seenY||{})[e.id]===(G.season||1)):!!G.seen[e.id];
/* v1.91.563 (content test, 27 Dec): two optional scenes fit in a week, but up to 40 were waiting, first come first served — a girl's scene could land
   months after its moment ("Mali's first day" in year 2, Ploy as a rival after she had moved in) and three never came up at all.
   EV_LIVE: scenes that belong to a certain time stop waiting once that time is over. evRank: the girls' own scenes go first and climb while they wait;
   jokes, pets and errands take one slot at most while a girl's scene waits. Setbacks and festivals keep their own calendar, so money events come as often as before. */
const evJoinAbs=(G,id)=>{const F=G.flags||{},l=(G.joinLog||[]).find(x=>x.id===id),t=[F[id+"JoinedAbs"],F[id+"InAbs"],l&&((l.season||1)-1)*52+(l.wk||1)].find(x=>x!=null);return t==null?null:t;};
const evNear=(id,w)=>G=>{const t=evJoinAbs(G,id);return t==null?(G.season||1)===1:gameWeek(G)-t<=w;};
const evPloyRv=G=>ployRival(G)&&!((G.flags||{}).ployV)&&!(G.F.ploy.injury>0),evFahRv=G=>fahRival(G);
const evFought=(G,a,b)=>(G.cal||[]).some(c=>(!a||c.a===a)&&c.b===b&&gameWeek(G)-(c.absWeek||0)<=2);
const evWait=(G,id)=>{const t=(G.evW||{})[id];return t==null?0:Math.max(0,gameWeek(G)-t);};
const EV_LIVE={mali_day1:evNear("mali",8),fah_settle:evNear("fah",8),ploy_back:evNear("ploy",26),
 prodigy_intro:G=>{const f=G.prodigy&&G.F[G.prodigy.B];return !!f&&f.camp==="rival"&&!byFree(G);},
 rin_corner:G=>!G.seen.rin_meet,rin_note:G=>!G.seen.rin_meet,rin_notebook:evPloyRv,
 ploy_dawn:evPloyRv,ploy_ko40:evPloyRv,ploy_fear:evPloyRv,ploy_river:evPloyRv,ploy_doubt:evPloyRv,tw_ploy_night:evPloyRv,bb_ploy_20:evPloyRv,tw_dirty:G=>ployRival(G),
 fah_mali:evFahRv,fah_visit:evFahRv,fah_night:evFahRv,tiger_news:evFahRv,bb_fah_20:evFahRv,dis_termite:evFahRv,
 sp_ploy_return:G=>evPloyRv(G)&&evFought(G,"kati","ploy"),sp_fah_respect:G=>evFahRv(G)&&evFought(G,null,"fah"),
 ploy_surge:evPloyRv,ploy_surge2:evPloyRv,
 kati_ourcamp:G=>(G.season||1)===1,hf_coach_letter:G=>absWeek(G)<=78,me_grave:G=>absWeek(G)<=104,buyout:G=>(G.flags||{}).tgEnd!=="won"};
function pendingEvents(){return EVENTS.filter(e=>{try{if(G&&G.casual&&!e.casual)return false; /* v1.91.361: Quick Mode plays only its own scenes (casual.js) */return e.when&&!evSeen(e)&&e.when(G)&&(!EV_LIVE[e.id]||EV_LIVE[e.id](G));}catch(err){console.error("event when",e.id,err);return false;}});}
const EV_DUE=/^(dis_|fest_|songkran$|loykrathong$|year_open$|early_ad$|yt_|up_)/,EV_FILL=/^(fun_|drain_|camp_|petx?_|fame|poach|lotto|mg_call|coach_|nai_)/;
function evRank(G,e){const p=e.pri||0;if(G.casual||p>=4)return p*10;if(/^mali_(meet|come|day1)$/.test(e.id))return 38.5; /* v1.91.569: the second girl of the story does not stand in the queue (her first day came up to five weeks after she had moved in) */if(EV_DUE.test(e.id))return 39;const w=evWait(G,e.id);
  return EV_FILL.test(e.id)?p*10+Math.min(9,w/6):Math.min(38,Math.max(p*10,15)+Math.min(14,w/2)+(EV_LIVE[e.id]?6:0)+(e.id==="rin_meet"?w*3:0));}/* Rin's arrival is not held back: a third fighter matters for the camp's money */
// v1.41: at most two optional story scenes a week — the rest wait for next week (main story / finals always play)
const EV_MUST=/^(champ_parade|lv_val|lv_harem|lv_back|prologue|daeng_leave|pre_qual|qual_result|final_result|semi_result|night_final|lover_final|ploy_prefinal|fah_prefinal|first_win|first_loss)/,EV_CAP=2;
/* v1.91.561 (Man, 27 Dec: "split the long scenes after the first win"): in the first weeks of a new camp one story scene opens a week, so it is never minutes of reading before the next thing to do.
   Win party → Ploy and Fah at the market → the cat → why Kati fights; whatever is left waits its turn from week 6, nothing is lost */
const evEarly=G=>typeof lean2==="function"&&lean2()&&(G.season||1)===1&&G.week<=5,EV_FIRST=["rival_meet","pet_cat","kati_why"];
const evPri=(G,e)=>{const i=evEarly(G)?EV_FIRST.indexOf(e.id):-1;return i<0?evRank(G,e):90-i;};
/* v1.91.567 (Man 28 Dec, "fix it"): a trip week was three times the reading of an ordinary one. The road, the bout and the champion's story are that week's scenes — optional camp scenes wait for the next one.
   Festivals and dated scenes, birthdays, finals and the main story still come */
const evOnRoad=G=>!!(G&&G.region&&G.region.trip&&G.region.trip.abs===gameWeek(G)),evStays=e=>EV_MUST.test(e.id)||EV_DUE.test(e.id)||(e.pri||0)>=4||e.annual||/^bday_/.test(e.id);
function runEvents(done){let list=pendingEvents();const now=gameWeek(G),fin=(G.season||1)>=2&&(G.week===44||G.week===49);{const W={};for(const e of list)W[e.id]=(G.evW||{})[e.id]??now;G.evW=W;}/* since when each scene has been waiting */if(evOnRoad(G))list=list.filter(evStays);
  list.sort((a,b)=>evPri(G,b)-evPri(G,a));let played=0,opt=0,fill=0;const girls=!G.casual&&list.some(e=>!EV_FILL.test(e.id)&&!EV_DUE.test(e.id)&&!EV_MUST.test(e.id)&&!/^(feat|bday)_/.test(e.id));
  const step=()=>{const e=list.shift();if(!e||G.ended){done&&done(played);return;}if(evSeen(e)||!(()=>{try{return e.when(G);}catch(x){return false;}})()){step();return;}
    if(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs&&!EV_MUST.test(e.id)&&!/daeng|coach/.test(e.id)&&e.steps.some(x=>x.n==="coach")){step();return;}/* v1.60: scenes where Kru Daeng talks wait until he is back */
    if(!EV_MUST.test(e.id)&&!/^lv_/.test(e.id)&&awaySpeaks(G,e.steps)){step();return;}/* v1.89.11: scenes with a girl who left camp wait until she is back */
    if(!EV_MUST.test(e.id)&&!(/^bday_/.test(e.id)&&!fin)&&!(evEarly(G)&&/^feat_/.test(e.id))){/* a birthday comes once a year and takes no slot; in a finals week it waits for the next one */const fl=EV_FILL.test(e.id)&&(e.pri||0)<4;if(opt>=(fin?0:evEarly(G)?1:EV_CAP)||(girls&&fl&&fill)){step();return;}opt++;if(fl)fill++;}
    if(e.id==="coach_talk")G.coachTalkWk=gameWeek(G);else if(e.rep){}else if(e.annual){G.seenY=G.seenY||{};G.seenY[e.id]=G.season||1;}else G.seen[e.id]=true;G.seenWk=G.seenWk||{};G.seenWk[e.id]=G.week;G.seenAbs=G.seenAbs||{};G.seenAbs[e.id]=gameWeek(G);played++;UI.evThen=null;playScene(e.steps,()=>{const t=UI.evThen;UI.evThen=null;if(t)t(step);else step();},{evId:e.id,bg:EV_BG[e.id]||e.bg,look:e.look,parade:!!e.parade,coachOK:/daeng|coach/.test(e.id)});};step();}
function weeklyExtra(done){if(G&&G.casual){done();return;} /* v1.91.375 Quick Mode: Sirichai camp chatter, happenings and dilemmas stay in Story Mode */const rng=mulberry32(G.seed+G.week*313);if(typeof questExtra==="function"&&questExtra(done,mulberry32(G.seed+G.week*59)))return;if(evOnRoad(G)){done();return;}
  const dil=(typeof DILEMMAS!=="undefined"?DILEMMAS:[]).filter(d=>!G.seen[d.id]&&G.week>=d.from&&G.week<=d.to&&d.need(G)&&!awaySpeaks(G,d.steps));
  const sinceD=gameWeek(G)-(G.lastDilemma||0);
  // v1.21: something happens most weeks — a decision every couple of weeks, chatter or a happening in between
  if(dil.length&&sinceD>=2&&rng()<.62){const d=dil[Math.floor(rng()*dil.length)];G.seen[d.id]=true;G.lastDilemma=gameWeek(G);
    playScene([{n:"nar",t:"よし。ポイントを絞って練習すれば、すぐ上がる"},...d.steps],done,{bg:EV_BG[d.id]||(d.bg==="camp"?"gym":d.bg),look:d.look||"train"});return;}
  const chats=CHATTER.filter(c=>!G.seen[c.id]&&c.need(G));const haps=HAPPENINGS.filter(h=>!G.seen[h.id]);
  const chats2=chats.filter(c=>(!c.need2||c.need2(G))&&!awaySpeaks(G,c.steps)),haps2=haps.filter(h=>(!h.need||h.need(G))&&!awaySpeaks(G,h.steps));
  let pick=null;if(chats2.length&&rng()<.6)pick=chats2[Math.floor(rng()*chats2.length)];else if(haps2.length&&rng()<.7)pick=haps2[Math.floor(rng()*haps2.length)];
  if(!pick){done();return;}G.seen[pick.id]=true;playScene(pick.steps,done,{bg:EV_BG[pick.id]||(pick.bg==="camp"?"gym":pick.bg),look:pick.look||"train"});}
function afterWeekFlow(){playHonorQueue(afterWeekFlowMain);}
function afterWeekFlowMain(){if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);}}if(typeof mailWeekly==="function"&&!G.ended)mailWeekly(G);if(typeof chatWeekly==="function"&&!G.ended)chatWeekly(G);runEvents(played=>{const fin=()=>{if(G.ended){startEnding();return;}
    if(typeof cardCheck==="function"){const g2=cardCheck(G);if(g2.length)G.cardPend=(G.cardPend||[]).concat(g2);}relTierCheck();if(G.casual)G.newCerts=[];if((G.newCerts||[]).length){const n=G.newCerts.map(k=>CAMP_AWARDS[k]?CAMP_AWARDS[k].name:k);G.newCerts=[];setTimeout(()=>toast(`— 決めなければならないこと —${n.join(", ")}📜 表彰状を獲得：`),600);}if(typeof OUTFITS!=="undefined"){G.outSeen=G.outSeen||{};const nu=Object.keys(OUTFITS).filter(k=>k!=="base"&&k!=="heart"&&!G.outSeen[k]&&outfitOk(G,null,k));nu.forEach(k=>G.outSeen[k]=1);if(nu.length)setTimeout(()=>toast(`· トロフィールームで見られる${nu.map(k=>OUTFITS[k].name).join(", ")}新しい服を解放：`),400);}if(UI.relUp&&UI.relUp.length){const m=UI.relUp.length>1?UI.relUp.map(x=>x.split(" — ")[0]).join(" / "):UI.relUp[0];UI.relUp=[];setTimeout(()=>toast("♥ "+m),300);}
    if(G.levelUps&&G.levelUps.length){const ids=[...new Set(G.levelUps)];G.levelUps=[];AU.sfx("level");G.flags=G.flags||{};if((G.season||1)===1&&!G.flags.lvPop&&ids.some(id=>G.F[id]&&G.F[id].sp>0)){G.flags.lvPop=1;UI.modal={type:"levelup",ids};}else setTimeout(()=>toast(`LEVEL UP! ${ids.filter(id=>G.F[id]).map(id=>`${G.F[id].name} Lv.${G.F[id].lvl}`).join(" · ")}`),500);}if(!UI.modal&&(G.cardPend||[]).length&&(typeof featOn!=="function"||featOn("cards"))){AU.sfx&&AU.sfx("level");UI.modal={type:"cardnew"};}render();};
    const go=()=>coachBackScene(()=>staffBackScene(()=>sgCeleScene(()=>aftermathScene(()=>tiredScene(()=>rinScene(()=>contestScene(()=>regionScenes(()=>sportsDayYear(()=>waiKhruYear(()=>yearBonus(fin)))))))))));if(played)(typeof gnLate==="function"?gnLate(go):go());else weeklyExtra(go);});}
// v1.90 (hidden): regional chapter story beats that land at the end of a week (gala, contract…) — region.js loads on demand
function regionScenes(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */if(G.ended||!G.region||!regionOn()){done();return;}regionLoad().then(R=>{if(R.weekScene)R.weekScene(G,done);else done();},()=>done());}
/* v1.91.265 (Man): year-end bonus — the manager decides; the money goes into each girl's dream fund (no one asks for a raise) */
const YB_REACT={"kati": [null, " · 選手プロフィールの「服」タブで着替えられる", "土曜日の子どもたちのミットが2つも買えます！ ありがとうございます、マネージャー！", "こんなに…？ 子どもたち全員分のグローブを買います。もう貸し借りしなくていいんです"], "mali": [null, "マ、マネージャー！ 多すぎますよ…土曜の教室を郡で一番の教室にしてみせます", "わあ～♪ マリ、お母さんが使ってたみたいな大きいカノムクロック焼き器が買える！", "…ありがと。マリ、泣かないよ～ …ちょっと目にゴミが入っただけ"], "rin": [null, "ありがとうございます。進学資金に入れます。計画どおり、あと3年でちょうどです", "…この金額で、進学の計画が1年早まります。忘れません", "計算、間違えてませんよね… 本当にありがとうございます。こういうの、言うの苦手なんです"], "ploy": [null, "ありがとう。コラートの子どもの奨学金に入れるよ。来年には1人出せそうだ", "ずいぶん多いな… コラートでムエタイをやりたい子の奨学金にするよ", "…こんなにくれなくてもいいのに。でもありがとう。1バーツも無駄にしない"], "fah": [null, "別にほしくないんだから！ …でもおばあちゃんちの屋根、ちょうど雨漏りしてて", "ふん、なんでこんなに… おばあちゃんちのベランダ直すのに使ってあげる", "あ、あんた！ …おばあちゃん絶対喜ぶ。あんたがくれたって言っとく。感動なんかしてないからね！"]},YB_NONE={"kati": "大丈夫です。今年はジムもお金がかかったし、わかってます", "mali": "大丈夫だよ～ また来年ね", "rin": "わかります。今年は予算が厳しいですから", "ploy": "気にするな。ジムが先だ", "fah": "ふん、最初からほしくなかったし"},DREAM_SCENE={"kati": [["nar", "土曜の朝、駆け込んできた子どもたちがぴたりと止まる。新品の子ども用グローブが壁いっぱいに並び、赤いミットがどの隅にも置いてある"], ["kati", "みんな！ もうグローブを貸し借りしなくていいんだよ！"], ["kati", "…マネージャー、子どもたちが友達も誘うって。うちの教室、きっと満員になります"], ["nar", "カティの土曜子ども教室に、来たい子が増えた"]], "mali": [["nar", "ジム前の路地の入り口に小さな木の屋台。手書きの看板に「マリのカノムクロック」。ココナッツの香りが路地じゅうに広がる"], ["mali", "マリの初めてのお店～♪ 日曜の夕方しか開かないけど、ちゃんとしたお店なんだよ！"], ["mali", "最初の一皿はマネージャーに… お父さんもこの香り、好きだったと思う"], ["nar", "マリのカノムクロック屋が開店。毎週少しずつ収入"]], "rin": [["nar", "リンの机に大学からの封筒。3回読み返してから、あなたに差し出した"], ["rin", "働きながら通える博士課程に受かりました。テーマは…女子ムエタイの分析です"], ["rin", "最初の研究には、うちのジムのデータを使います。…私の数字を信じてくれて、ありがとうございます"], ["nar", "リンが対戦相手の映像を無料で分析してくれるように"]], "ploy": [["nar", "プロイの母の手書きの手紙が、ウーロン茶の水筒と、グローブを持って笑うコラートの子ども3人の写真と一緒に届いた"], ["ploy", "私が作った奨学金で… 3人の子がムエタイを習えるようになった。1人は子どもの頃の私みたいにヒザがいいって、母さんが"], ["ploy", "ずっと背負ってきた… 今日は少し下ろせた気がする。ありがとう"], ["nar", "プロイの心が軽くなり、ジム全体の士気が毎週上がる"]], "fah": [["nar", "ピン川沿いのおばあちゃんの木の家に新しい屋根。ベランダももう揺れない。おばあちゃんは新しい椅子に座って、家の前に止まった車に手を振る"], ["fah", "別に見せびらかしに連れてきたんじゃないから！ …おばあちゃんがあんたに会いたいって"], ["fah", "今夜雷が鳴っても… ファーはもう怖くない。この家はもう雨漏りしないから"], ["nar", "ファーの士気が毎週上がる"]]};
const ybGirls=()=>Object.keys(DREAM).filter(id=>G.F[id]&&G.F[id].camp==="player");
function yearBonus(done){const S=G.season||1,L=ybGirls();if(G.casual||G.ended||G.week<50||(G.ybonus||{})[S]||!L.length){done();return;}
  UI.ybDone=done;UI.yb={};for(const id of L)UI.yb[id]=G.cash>bonusAmt(G,1)*L.length*2?1:0;UI.modal={type:"ybonus"};render();}
function ybonusHTML(){const L=ybGirls(),tot=L.reduce((n,id)=>n+bonusAmt(G,UI.yb[id]||0),0);
  return `<h2>年末ボーナス ${G.season||1}</h2><div class="ctip"><img src="${faceSrc("coach")}" alt=""><span>今年は子どもたちがよく頑張った。誰にいくら出すかはお前が決めろ。この金はただ財布に入るだけじゃない。みんなお金を貯めてる夢があるんだ</span></div>
   <div class="yblist">${L.map(id=>{const f=G.F[id],Dr=DREAM[id],have=(G.dream||{})[id]||0,done=dreamDone(G,id),pct=Math.min(100,Math.round(have/Dr.goal*100));
     return `<div class="ybrow"><img src="${faceSrc(id,"happy")}" alt=""><div class="ybinfo"><b>${esc(f.name)}</b><span class="meta">夢：${Dr.n}${done?" · 達成":""}</span>
      <div class="ybbar"><i style="width:${done?100:pct}%"></i></div><span class="meta">${done?"目標達成 · "+Dr.perk:`${fmt(have)} / ${fmt(Dr.goal)}`}</span>
      <div class="seg sm">${[0,1,2,3].map(i=>`<button aria-pressed="${(UI.yb[id]||0)===i}" data-act="ybset" data-id="${id}" data-v="${i}">${i?fmt(bonusAmt(G,i)):"なし"}</button>`).join("")}</div></div></div>`;}).join("")}</div>
   <p class="center">合計 <b class="goldt">${fmt(tot)}</b> · 所持金 ${fmt(G.cash)}</p>
   <div class="mfoot"><button class="btn gold" data-act="ybgo" ${tot>G.cash?"disabled":""}>ボーナスを渡す</button></div>`;}
function ybGo(){const L=ybGirls(),S=G.season||1,steps=[],dreamsNow=[];G.ybonus=G.ybonus||{};G.ybonus[S]=1;G.dream=G.dream||{};G.dreamDone=G.dreamDone||{};
  const tot=L.reduce((n,id)=>n+bonusAmt(G,UI.yb[id]||0),0);if(tot>G.cash)return;
  for(const id of L){const i=UI.yb[id]||0,amt=bonusAmt(G,i);if(i){G.cash-=amt;add(G,id,"bond",3);const f=G.F[id];f.morale=clamp(f.morale+[0,5,8,10][i],0,100); /* spec review: the same closeness whatever the amount — money never buys love */
      if(!G.dreamDone[id]){G.dream[id]=(G.dream[id]||0)+amt;if(G.dream[id]>=DREAM[id].goal){G.dreamDone[id]=S;dreamsNow.push(id);}}
      steps.push({n:id,f:i===3?"flustered":"happy",l:"casual",t:YB_REACT[id][i]});}
    else steps.push({n:id,f:"sad",l:"casual",t:YB_NONE[id]});}
  if(tot)G.log.push(`年末ボーナス 合計 ${fmt(tot)}`);
  for(const id of dreamsNow){steps.push({n:"nar",t:`— 夢：${G.F[id].name}: ${DREAM[id].n} —`});for(const [n,t] of DREAM_SCENE[id])steps.push(n==="nar"?{n,t}:{n,f:"happy",l:"casual",t});}
  const done=UI.ybDone;UI.modal=null;UI.ybDone=null;save();playScene(steps,()=>{render();done&&done();});}
// v1.90: week 37 — the camp's annual wai kru; pick the offering, then watch the rite
function waiKhruYear(done){if(G&&G.casual){done();return;} /* v1.91.418 (Man): Story scenes stay out of Quick Mode */const S=G.season||1;if(G.ended||G.week<WAIKHRU_WEEK||G.week>48||(G.waikhru||{})[S]||!roster(G).length){done();return;}
  UI.wkDone=done;UI.modal={type:"waikhru",ph:"pick"};AU.startMusic&&AU.startMusic("waikhru");render();}
function waiKhruHTML(){const S=G.season||1,R=(G.waikhru||{})[S],first=!Object.keys(G.waikhru||{}).length;
  if(UI.modal.ph==="pick")return `<h2>年に一度のワイクルー ${S}</h2>
   <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span>${first?"シリチャイジムはもう10年もワイクルーをやっていない。今年は子どもたちに、チャイじいちゃんと師匠たちにきちんと拝ませてやりたい":"またワイクルーの日が来た。新しく入った者は、今年ワシが入門の儀（クン・クルー）で弟子に迎える"} どう執り行う？</span></div>
   <div class="wkset">${Object.entries(WAI_SET).map(([k,W])=>`<button class="wkopt" data-act="waipick" data-v="${k}" ${W.cost>0&&G.cash<W.cost?"disabled":""}><b>${W.n}</b><small>${W.d}</small><span class="meta">${W.cost?fmt(W.cost):"費用なし"} · 全員の士気 +${W.mor}${W.bless?` · 師の加護 ${W.bless}週（練習でのケガが半分に）`:""}${W.rep?" · 名声 +"+W.rep:""}</span></button>`).join("")}</div>`;
  if(!R)return ""; /* v1.91.595: the rite itself is played on its own stage (waigame.js); this page only stands behind it */
  return `<h2>年に一度のワイクルー ${S}</h2><p class="center">全員のやる気 +${R.mor}</p><div class="mfoot"><button class="btn primary" data-act="waidone">次へ</button></div>`;}
// v1.86: week 30 — the district chief judges the camp, then the results night at the district office
function contestScene(done){const S=G.season||1;if(G.casual||G.ended||G.week<CONTEST_WEEK||G.week>40||(G.contests||{})[S]){done();return;}
  /* v1.91.517 (Man: "it just pops up after the fight — the district chief should talk first, and it needs a cheeky tune") */
  AU.startMusic("contest");playScene(contestIntro(),()=>{runContest(G);save();UI.contestDone=()=>{AU.startMusic("hub");done();};UI.ctSkip=false;UI.ctT0=performance.now();UI.modal={type:"contest",ph:"walk"};AU.sfx&&AU.sfx("bell1");AU.startMusic("contest");render();},{bg:"camp",look:"casual"});}
function contestIntro(){const S=G.season||1,won=((G.contests||{})[S-1]||{}).rank===1,nai=t=>({n:"npc",who:"郡長",img:"nai",t});
  return [{n:"nar",t:"きれいなジム大会の朝。郡の車のクラクションが鳴り、クルー・デーンは慌ててほうきを置いた"},
   nai(S===1?"こんにちは、マネージャー。今日はきれいなジム大会の日です。約束どおり伺いました":won?"こんにちは、前回チャンピオン。今年は郡じゅうの植木鉢がライバルに買い占められましたよ":"こんにちは、マネージャー。今年もきれいなジム大会の日が来ました。約束どおり伺いました"),
   nai(`今年のラッキーカラーは${yearColor(G).n}です。靴下もこの色にしてきましたが、点数には関係ありません`),
   {n:"coach",t:"庭は朝5時からわしが掃いた。このあと落ちた葉っぱは隣の家のもんだ"},
   nai("七か所を回り、各10点満点です。助手がすべて記録します。猫のことも"),
   {choice:[{t:"どうぞごゆっくりご覧ください",then:[nai("では、入口のアーチから始めましょう")]},{t:"先に猫をリングから降ろしたい",nk:1,then:[{n:"coach",t:"ほっとけ。あのリングは、わしらより先にあいつの寝床だ"},nai("猫で減点はしませんよ。始めましょう")]}]}];}
function contestHTML(){const S=G.season||1,R=(G.contests||{})[S];if(!R)return "";const yc=YEAR_COLORS.find(c=>c.k===R.color)||YEAR_COLORS[0],now=UI.ctSkip?" now":"";
  if(UI.modal.ph==="walk")return `<h2>年に一度の美しいジムコンテスト ${S}</h2><p class="meta">今年のラッキーカラー <b style="color:${yc.hex}">● ${yc.n}</b> 色の合う飾りは +2</p>
    <div class="cfxwrap ctwrap" data-act="contestskip" role="button" aria-label="シーンをスキップ"><canvas class="campcv" width="640" height="360" data-contest="walk"></canvas></div>
    <div class="ctscore">${R.areas.map((a,i)=>`<div class="ctrow${now}" style="--d:${CT_START+i*CT_STEP+CT_WALK+200}ms"><span>${esc(a.n)}<small>${esc(a.item)}${a.match?` · <b style="color:${yc.hex}">今年の色 +2</b>`:""}</small></span><i class="ctbar"><i style="width:${a.score*10}%"></i></i><b>${a.score}/10</b></div>`).join("")}
     <div class="ctrow tot${now}" style="--d:${CT_START+R.areas.length*CT_STEP}ms"><span>合計</span><i></i><b>${R.total}/70</b></div></div>
    <div class="mfoot"><button class="btn primary" data-act="contestaward">結果発表を聞きに行く ▸</button></div>`;
  const ord=[2,1,0].filter(k=>R.field[k]),me=R.field.find(f=>f.me);
  return `<h2>美しいジムコンテスト結果発表 ${S}</h2><div class="cfxwrap ctwrap" data-act="contestskip" role="button" aria-label="シーンをスキップ"><canvas class="campcv" width="640" height="360" data-contest="award"></canvas></div>
    <div class="ctscore">${ord.map((k,j)=>{const f=R.field[k];return `<div class="ctrow rk${k+1}${f.me?" me":""}${now}" style="--d:${[1600,4200,6800][j]}ms"><span>${["🥇","🥈","🥉"][k]} 位 ${k+1} · ${esc(f.name)}</span><i></i><b>${f.score}/70</b></div>`;}).join("")}
     <div class="ctrow tot${now}" style="--d:7600ms"><span>${R.rank===1?"🏆 シリチャイジムが優勝！":`シリチャイジムの順位は ${R.rank}位、${R.field.length} ジム中`}<small>${R.prize?`賞品 ${fmt(R.prize)} · `:""}名声 +${R.rep}${R.unlock?` · 飾りを解放「${esc(R.unlock)}"`:""}</small></span><i></i><b>${me?me.score:R.total}/70</b></div></div>
    <div class="mfoot"><button class="btn primary" data-act="contestdone">進む ▸</button></div>`;}
// v1.15: a worn-out fighter asks for a rest week herself
function tiredScene(done){G.tiredAt=G.tiredAt||{};const f=roster(G).find(x=>!x.injury&&x.fatigue>=58&&x.plan.preset!=="rest"&&(G.tiredAt[x.id]??-9)<gameWeek(G)-3);if(!f||!coachOn()&&f.fatigue<70){done();return;}
  G.tiredAt[f.id]=gameWeek(G);const ask=vary("tired_"+f.id,({kati:["クルー… 脚が全部重くて。1週間休ませてもらえませんか","今朝のランニング、昨日よりもっと遅くて… 少し休ませてください","肩がもう上がらないです、クルー… まだいけます、でも…"],mali:["うう… マリ、もう蹴りが上がらない～ 1週間ぐっすり寝かせて～","マリ、ストレッチ中に2回寝ちゃった… 休ませてください","マリの脚、ゼリーみたいにぷるぷる～ 今日は寝てていい？"],rin:["朝の脈拍が異常に高いです… 体が休みを求めています","私の疲労グラフ、赤線を超えました。1週間休ませてください","今朝、スプレッドシートに3回も打ち間違えました… 体からの警告です"]})[f.id]||["少し休ませてもらえませんか"]);
  playScene([{n:f.id,f:"sad",l:"fight",t:ask},...(coachOn()?[{n:"coach",t:`疲労が ${Math.round(f.fatigue)} に。無理すればケガのおそれがある。ワシは今週は回復させるべきだと思う`}]:[]),
    {choice:[{t:"今週は回復させる",fx:()=>{if(!trLocked(f))f.plan.preset="rest";f.morale=Math.min(100,f.morale+4);},then:[{n:f.id,f:"happy",l:"fight",t:{kati:"ありがとうございます！ 来週は100%で戻ってきます",mali:"やった～ 一日じゅうコーチくんを抱っこして寝る！",rin:"ありがとうございます。休みの日は映像の見直しもします"}[f.id]||"ありがとうございます！"}]},
     {t:"もう少し我慢だ。試合が近い",fx:()=>{f.morale=Math.max(0,f.morale-5);},then:[{n:f.id,f:"sad",l:"fight",t:{kati:"…はい。頑張ります",mali:"うう… わかった。でもマリが遅くても怒らないでね",rin:"…了解です。なぜ無理をしたのか記録しておきます"}[f.id]||"…はい"}]}]}],()=>{AU.startMusic("hub");save();done();},{bg:"gym",look:"fight"});}
function aftermathScene(done){if(G&&G.casual){done();return;} /* v1.91.418 (Man): Story scenes stay out of Quick Mode */const L=G.lastBig;if(!L||L.shown||L.absWeek==null||gameWeek(G)-L.absWeek>1){done();return;}L.shown=true;G.aftLast=gameWeek(G);const me=G.F[L.a];if(!me||me.camp!=="player"){done();return;}
  playScene(aftermathSteps(G,L),()=>{AU.startMusic("hub");save();done();},{bg:L.cup?"camp":"gym",look:L.cup?"casual":"train"});}
// v1.15: Kru Daeng comes back from his leave and checks on everyone
/* v1.91.269: short scenes — a coach back from a course, and a season goal reached */
const SG_SAY={kati:"ジムのみんなのおかげです。私はあきらめなかっただけ",mali:"マリ一人がすごいんじゃないよ～ みんなで頑張ったんだもん",rin:"今年の数字は、私が記録をつけ始めてから一番きれいです",ploy:"みんな、ありがとう。来年もまたやるぞ",fah:"ふん、できるって言ったでしょ！ …ありがと"};
function staffBackScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */const Q=(G.staffBackQ||[]).filter(k=>anyStaff(k));G.staffBackQ=[];if(!Q.length){done();return;}
  const st=[];for(const k of Q.slice(0,2)){const S=anyStaff(k),lv=staffLv(G,k);
    st.push({n:"nar",t:`${S.name}研修から戻った。手には ${lv} の修了証`},{n:"coach",t:lv>=5?`ムエタイ指導者の公式資格だ！ うちのジムには今まで一人もいなかった。今夜はワシのおごりだ`:lv>=3?`そんなに勉強してきたなら、明日は子どもたちに見本を見せてやれよ`:`おかえり。いない間、ジムが静かすぎたよ`});}
  save();playScene(st,()=>{render();done();});}
function sgCeleScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */const g=typeof sgOf==="function"&&sgOf(G);if(!g||!g.done||g.cele){done();return;}g.cele=1;const S=SGOAL[g.k],w=g.who&&G.F[g.who];
  const lead=w||roster(G).find(f=>SG_SAY[f.id]);
  const st=[{n:"nar",t:g.k==="star"?`シリチャイジムがお祝いの宴を開いた${w?w.name:"ジムの期待の星"} が1年で5レベルアップ`:g.k==="belt"?"新しいトロフィーがジムの真ん中に。隣には今年のベルト2本":"新しい柄のジムTシャツが店先いっぱいに。地区の子どもたちが着て市場を歩いている"},
    {n:"coach",t:g.k==="star"?"ワシは30年ムエタイを教えてきたが、こんなに早く伸びる子は数えるほどしか見たことがない":g.k==="belt"?"1年でベルト2本！ ここに飾って、毎朝子どもたちに見せよう":"うちのジムの名前は、ワシが思っていたよりずっと遠くまで届いた"}];
  if(lead&&SG_SAY[lead.id])st.push({n:lead.id,f:"happy",l:"casual",t:SG_SAY[lead.id]});
  st.push({n:"nar",t:`シーズン目標達成：${S.n} · ${S.r}`});save();playScene(st,()=>{render();done();});}
function coachBackScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */if(!G.coachAwayAbs||gameWeek(G)<G.coachAwayAbs||(G.flags&&G.flags.coachBack)){done();return;}G.flags=G.flags||{};G.flags.coachBack=true;const R=roster(G);const k=R[0];
  const tired=R.filter(f=>f.fatigue>=50).map(f=>f.name);
  playScene([{n:"nar",t:"月曜の朝、古いバイクの音がジムの前で止まった"},{n:"coach",t:"帰ったぞ！ 2週間いなかったが、ジムは潰れてないだろうな、はっはっ"},
    ...(k?[{n:k.id,f:"happy",l:"train",t:k.id==="kati"?"クルー・デーン！ すっごく会いたかったです！ 朝、誰も怒鳴ってくれないから、静かすぎて":"おかえりなさい、クルー！"}]:[]),
    {n:"coach",t:tired.length?`ワシが見たところ、${tired.join(", ")}はもう疲れすぎだ。今週はワシが練習メニューを管理する`:"みんな元気そうだな。マネージャー、よく面倒を見てくれた。じゃあ全力の練習に戻るぞ！"},
    {n:"nar",t:"クルーのアドバイスがまた使えるように"}],()=>{AU.startMusic("hub");save();done();},{bg:"gym",look:"train"});}
// v1.15: Rin drops by every 3 weeks with a plain-language briefing: next fight, training, money
function rinScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */const r=G.F.rin;if(!r||r.camp!=="player"||G.week%3!==0||G.rinSeen===G.week){done();return;}G.rinSeen=G.week;const R=roster(G);const W={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"};const L=[];
  const nb=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week)[0];
  if(nb){const op=G.F[nb.b],me=G.F[nb.a];L.push(`次の試合：${me.name} 対 ${op.name} 第${nb.week}週：彼女は ${COUNTER_WHY[counterPreset(op)]}`);L.push([`簡単です。試合の前は「${PRESETS[counterPreset(op)].name}」、試合の週は「試合準備」に切り替えてください`,`映像を見たなら「${PRESETS[counterPreset(op)].name}」を練習すると対策ボーナスがつきます。試合の週は試合準備を忘れずに`,`私の方程式は「${PRESETS[counterPreset(op)].name}」を先に、試合が近づいたら「試合準備」です`][Math.floor(G.week/3)%3]);}
  const tired=R.filter(f=>f.fatigue>=50);const w=R.map(f=>[f,RADAR_AX.map(([n,fn])=>[n,fn(f.a)]).sort((a,b)=>a[1]-b[1])[0]]).sort((a,b)=>a[1][1]-b[1][1])[0];
  // v1.22.1: rotate whose weakness Rin talks about, and how she says it
  const rf=R[Math.floor(G.week/3)%R.length],rw=RADAR_AX.map(([n,fn])=>[n,fn(rf.a)]).sort((a,b)=>a[1]-b[1]);const rpick=rw[Math.floor(G.week/6)%2]||rw[0];
  const RW=[`今回取り上げたいのは${rf.name}です。${rpick[0]}は、まだ彼女の中で一番低いです。少し練習を足すだけで効果が出ます`,`${rf.name}はまだ${rpick[0]}に隙があります。読める相手はそこを狙ってきます`,`今直すべきところを一つだけ選ぶなら、私は${rpick[0]}（${rf.name}です`];
  L.push(tired.length?`${tired.map(f=>f.name).join(", ")}疲労が半分を超えました。1週間回復させれば、前より強くなって戻ってきます`:RW[Math.floor(G.week/3)%RW.length]);
  const net=weeklyNet(G),wl=weeksLeft();
  L.push(net<0?`お金のこと：今は毎週の赤字が ${fmt(-net)}。あと約 ${wl}週でお金が尽きます。試合を増やすか、特別クラスの活動を選ぶと助かります`:G.cash>40000?`お金のこと：残金 ${fmt(G.cash)}。ジムの強化やクルー・デーンの研修に使ってみては。長い目で見れば貯めておくより得です`:`お金のこと：毎週の黒字が ${fmt(net)}。まだ大丈夫です。でも、まだ大きく使うのは控えてください`);
  G.rinNote={wk:G.week,steps:[{n:"rin",f:"happy",l:"casual",t:["マネージャー、3週間分のデータをまとめておきました","定例レポートです。3分で読めます。…速く読めば","マネージャー、新しいグラフができました。長くないです、約束します","夜更かしして作った表です。…褒めてほしいわけじゃないですよ","直近3週間のデータです。いい知らせが一つ、注意が一つ"][Math.floor(G.week/3)%5]},...L.map(t=>({n:"rin",f:"happy",l:"casual",t})),{n:"rin",f:"flustered",l:"casual",t:["…以上です。使えるなら使ってください","レポートは以上です。質問をどうぞ。…なければ、それで","まとめは練習場の前のボードに貼っておきました","このとおりにすれば、私の見立てでは確実に良くなります"][Math.floor(G.week/3)%4]}]};done();}

// ---------- week flow ----------
function endWeek(){if(UI.scene||UI.fight||UI.montage)return;AU.resume();UI.tipIdx=0;
  weekTrain(G);
  for(const b of G.bookings.filter(b=>b.week===G.week&&b.npc)){const F=quickFight(G.F[b.a],G.F[b.b],G.seed+G.week*97+b.id.length,b.rounds);finishBracket(G,b,F);applyResult(G,F,b);
    G.log.push(`${(b.title||(b.tierName||TIER[b.tier].name))} クラス ${G.F[b.a].div}: ${G.F[b.a].name} ${F.result.win==="A"?"勝ち":"負け"} ${G.F[b.b].name} (${F.result.type})`);}
  const queue=G.bookings.filter(b=>b.week===G.week&&!b.npc);
  UI.montage={week:G.week,items:roster(G).map(f=>({id:f.id,gains:{...f.gains},xp:f.xpGain||0,preset:f.plan.preset,injury:f.injury,sp:f.sparG||0,mate:typeof sparMate==="function"&&sparOn(G,f.id)?sparMate(G,f.id):null})),fights:queue.length,queue};if(SETTINGS.quick){montageDone();return;}render();}
function montageDoneQuick(){return SETTINGS.quick;}
function montageDone(){if(!UI.montage)return;/* v1.91.283: a second click on Continue before the screen changed threw an error */const q=[...UI.montage.queue];UI.montage=null;UI.flq={i:0,n:q.length};const next=()=>{const b=q.shift();if(!b){UI.flq=null;finishWeek();return;}UI.flq.i++;
  if(b.region&&typeof REGION!=="undefined"&&REGION.trip){REGION.trip(b,next);return;} /* v1.90 (hidden): regional trip = drive → bout → hotel */
  openFight(b,next);};next();}
function finishWeek(){G.bookings=G.bookings.filter(b=>b.week!==G.week);weekFinish(G);G.campNote=null;save();
  if(G.ended){startEnding();return;}UI.modal={type:"report",after:afterWeekFlow};render();}
function startEnding(){const E=endingScene(G);try{AU.startMusic("epic");}catch(e){}UI.modal=null;UI.fight=null;UI.montage=null;playScene(E.steps,()=>{UI.ending=E;if(G.ended==="bankrupt"||DEMO)clearSave();else save();render();},{bg:E.steps[0].bg||"camp",look:"casual"});}
const DEMO=false; // v1.50: the camp carries on into year 2+ (save is kept)
function seasonResult(){const p=id=>G.F[id]&&G.F[id].camp==="player";const out=[];
  for(const d of ["A","B"]){const ids=new Set([...(G.qual[d]||[]),...((G.semis||{})[d]||[]),...G.finalists[d]]);
    for(const id of ids){if(!p(id))continue;const f=G.F[id];
      out.push({f,d,t:G.champ[d]===id?"県チャンピオン":G.finalists[d].includes(id)?"県大会準優勝":((G.semis||{})[d]||[]).includes(id)?"県大会準決勝":"郡大会",c:G.champ[d]===id?"gold":G.finalists[d].includes(id)?"green":""});}}
  return out;}
/* v1.72: the public demo stops after year 1 until the player enters the code from the game's Discord. One code opens every slot on this device; saves already past year 1 stay open */
/* v1.90.1: community links in settings — event codes are handed out only in Discord */
const COMM={fb:"https://www.facebook.com/share/1TAk6M7Ahy/"};
function commHTML(){return `<div class="set comm"><span><b>ゲームのコミュニティ</b><small>アップデート情報、イベントコード、バグ報告、他のプレイヤーとの交流</small></span><span class="obtns"><a class="btn sm" href="${GATE.url}" target="_blank" rel="noopener">💬 Discord</a><a class="btn sm" href="${COMM.fb}" target="_blank" rel="noopener">📘 Facebook</a></span></div>`;}
const GATE={code:"U0lSSUNIQUky",url:"https://discord.gg/pgBG3cd9HD",key:"mtm-unlock"};
function gateOpen(){try{if(localStorage.getItem(GATE.key)==="1")return true;}catch(e){}return !!(G&&(G.unlocked||(G.season||1)>=2));}
/* v1.91.225 (Man): no more code wall — invite to Discord, but anyone can carry on to year 2 */
function gateHTML(){return `<section class="px card gate"><span class="pill gold">第1章 完</span><h3>ここまで遊んでくれてありがとう！</h3>
  <p>このセーブで2年目に進めます · 他のプレイヤーとの交流、アップデート情報、イベントコードはゲームのDiscordで</p>
  <div class="gatebtns"><a class="btn gatelink" href="${GATE.url}" target="_blank" rel="noopener">💬 ゲームのDiscordへ</a><button class="btn primary big" data-act="gatefree">2年目に進む ▸</button></div></section>`;}
// v1.81.1: year 1 teases the next chapter, year 5 closes the main story (demo), later years are free mode
function endTeaserHTML(){const y=G.season||1;if(G.ended==="bankrupt"||G.casual)return "";
  if(y===5)return `<section class="px card teaser demo-done"><span class="pill gold">メインストーリー 完</span><h3>Muay Thai Moe を遊んでくれてありがとう！</h3>
    <p>現在のメインストーリーは5年目で終わり。ここからは<b>フリーモード</b>。いつまでも遊べて、ライバルは毎年強くなり、パイリンとベクタージムも毎年挑戦しに戻ってくる</p>
    <p class="meta">今後の追加コンテンツをお楽しみに。新しいストーリー、キャラクター、舞台を順次追加する予定です</p></section>`;
  if(y>=6)return `<section class="px card teaser"><span class="pill red">フリーモード</span><h3>${y+1} 年目、ライバルはさらに厳しい練習を</h3><p class="meta">新しいストーリーは制作中。新章が来たら、このセーブで続きが遊べる</p></section>`;
  if(y===1)return `<section class="px card teaser"><span class="pill red">次章 · 2年目</span><h3>全国の舞台への道</h3>
    <ul><li>黄金虎ジムがバンコクからトレーナーを引き抜き、ファーはもう以前のファーではいられない</li><li>ターサオ流とコラート流の新人選手がジムを探している</li><li>チャイじいちゃんの借金には、カティがまだ話していない秘密がある</li></ul></section>`;
  return "";}
/* v1.91.271 (playtest): where this year's money went — so a big drop at year end isn't a mystery */
function yearMoneyHTML(){const S=G.season||1,H=(G.history||[]).filter(h=>(h.season||1)===S);if(H.length<4)return "";
  const sum=k=>H.reduce((n,h)=>n+(h[k]||0),0),op=H.reduce((n,h)=>n+Math.max(0,h.oth||0),0),om=H.reduce((n,h)=>n+Math.min(0,h.oth||0),0);
  const R=[["月謝",sum("inc")],["ファイトマネー",sum("fight")],["スポンサー",sum("sponsor")],["外国人生徒（純額）",sum("frn")],["その他の収入（ジムの店、イベント、賞金）",op],
    ["選手・コーチ・スタッフの給料",-sum("wg")],["ジムの維持費",-sum("up")],["借金の返済",-sum("debt")],["一回きりの支出（建設、雇用、ボーナス、イベント）",om]].filter(r=>r[1]);
  const net=R.reduce((n,r)=>n+r[1],0);
  return `<section class="px card"><h3>今年のお金</h3>${R.map(([t,v])=>`<div class="kv-row"><span>${t}</span><b class="num ${v<0?"redt":"goldt"}">${v<0?"−":"+"}${fmt(Math.abs(v))}</b></div>`).join("")}<div class="kv-row"><span><b>年間合計</b></span><b class="num ${net<0?"redt":"goldt"}">${net<0?"−":"+"}${fmt(Math.abs(net))}</b></div></section>`;}
function endingHTML(){const E=UI.ending,all=roster(G),res=seasonResult();
  return `<main class="endpage"><section class="px card end-hero"><img class="endlogo" src="${ASSET}logo.webp" alt="Muay Thai Moe">
    <span class="pill gold">${G.casual?"クイックモード · 完":G.ended==="bankrupt"?"ジム閉鎖":(G.season||1)>=2?`年目 終了 第${G.season}年目`:"第1章 完 · 1年目"}</span><h1>${(G.season||1)>=2&&G.ended!=="bankrupt"?esc(E.title):`エンディング：${E.title}`}</h1>
    <p class="lead">${(G.season||1)>=2&&G.ended!=="bankrupt"?`第${G.season}年目が終わった。${esc(G.player.name)}とシリチャイジムはまだまだ進む`:G.casual?`<b>Muay Thai Moe</b> を遊んでくれてありがとう！${esc(G.player.name)}と${esc(G.casual.camp||"")}の1年が終わった`:`<b>Muay Thai Moe</b> を遊んでくれてありがとう！ ${esc(G.player.name)}がシリチャイジムをここまで連れてきた`}</p>${typeof canRewind==="function"&&canRewind()?`<div style="margin-top:14px;display:grid;justify-items:center;gap:6px"><button class="btn gold" data-act="rewind">4週間前に戻る ▸</button><p class="meta center">セーブごとに1回だけ · ジムが潰れる前に戻って、やり直してみよう</p></div>`:""}</section>
   ${(()=>{const mv=tierMoves(G);if(!mv.length)return "";const mine=mv.filter(m=>m.f.camp==="player"),oth=mv.filter(m=>m.f.camp!=="player"&&m.up).slice(0,6);
     return `<section class="px card"><h3>今年クラスが上がった選手</h3>${mine.concat(oth).map(m=>`<div class="kv-row"><span>${faceImg(m.f,"sm")} ${esc(m.f.name)} · クラス ${m.f.div}${m.f.camp==="player"?" · うちのジム":""}</span><span>${tierIc(m.from)} ${m.from.n} <b class="${m.up?"goldt":"mutt"}">${m.up?"▲":"▼"}</b> ${tierChip(m.f,1)}</span></div>`).join("")}</section>`;})()}
   <section class="px card"><h3>今年の成績</h3>${res.length?res.map(r=>`<div class="kv-row"><span>${faceImg(r.f,"sm")} ${esc(r.f.name)} · クラス ${r.d}</span><span class="pill ${r.c}">${r.t}</span></div>`).join(""):"<p class=\"meta\">今年は地区大会を通過した選手がまだいない</p>"}</section>
   <div class="grid g3"><section class="px card"><h3>ジム</h3>${G.casual?`<div class="kv-row"><span>ジム</span><b>${esc(G.casual.camp||"")}</b></div>`:`<div class="kv-row"><span>ジムレベル</span><b>Lv.${campLevel(G)} ${CAMP_LV_NAME[campLevel(G)]}</b></div>`}<div class="kv-row"><span>所持金</span><b class="num">${fmt(G.cash)}</b></div><div class="kv-row"><span>借金の残り</span><b class="num">${fmt(G.debt)}</b></div>${G.casual?"":`<div class="kv-row"><span>生徒</span><b class="num">${students(G)}人</b></div>`}<div class="kv-row"><span>名声</span><b class="num">${G.rep.toFixed(1)}</b></div></section>
   <section class="px card"><h3>ジムの選手</h3>${all.map(f=>`<div class="kv-row"><span>${esc(f.name)} Lv.${f.lvl}</span><span class="num">${rec(f)}</span></div>`).join("")}</section>
   <section class="px card"><h3>関係</h3>${CANON_IDS.map(id=>G.F[id]).filter(f=>f.met).map(f=>`<div class="kv-row"><span>${esc(f.name)}${relTag(G,f).replace(/^ · /," ")}</span>${hearts(f.bond,f)}</div>`).join("")}</section></div>
   ${yearMoneyHTML()}
   ${endTeaserHTML()}
   <p class="meta center">Seed ${esc(G.seedText||String(G.seed))} · 第${G.season||1}年目</p>${!DEMO&&G.ended==="season"&&!gateOpen()&&!G.casual?gateHTML():""}<div class="center endbtns">${!DEMO&&G.ended==="season"&&gateOpen()&&!G.casual?`<button class="btn primary" data-act="newseason">続ける 第${(G.season||1)+1}年目 年目 ▸</button><p class="meta center">ジム、選手、関係はすべて引き継ぎ · ライバルも練習を厳しくしてくる</p>`:""}<button class="btn primary" data-act="replay">もう一度遊ぶ</button><button class="btn" data-act="restart">タイトルへ</button></div></main>`;}

// ---------- FIGHT ----------
/* v1.91.535 (Man: long-time players skip the same lines before every rematch): the first meeting, semi-finals, finals, title and cup bouts play in full;
   a rematch keeps both choices (posture + cheer, same bonuses) and drops the lines in between */
const foeKey=b=>`${b.a}_${b.b}`;
function reFoe(b){if(!b||!G||!(G.flags&&G.flags.waiSeen)||waiBig(b)||BIGFIGHT(b)||["semi","final","cup","cupfin","tiger","tigerfin"].includes(b.tier))return false;
  const k=foeKey(b);return !!((G.faceoffLast&&G.faceoffLast[k])||(G.waiMet&&G.waiMet[k]));}
function fightFaceoff(b){const me=G.F[b.a],op=G.F[b.b],key=`${b.a}_${b.b}`,h=G.h2h&&G.h2h[op.id],s=G.faceoffStats&&G.faceoffStats[key],last=G.faceoffLast&&G.faceoffLast[key];
  const met=h&&(h.w+h.l+h.d)>0;
  const tally=s&&(s.w+s.l+s.d)>=2?`。これで対戦は ${s.w+s.l+s.d}回。あなたの勝ち ${s.w}、私の勝ち ${s.l}${s.d?` 引き分け ${s.d}`:""}`:"";
  const rival={ploy:"今回は、あなたが私の試合を読めるか見せてもらう",fah:"上がってきなよ！ この試合を待ってたんだ",kati:"絶対に下がりませんから",mali:"今日のマリはきれいに戦うよ～♪",rin:"あなたの戦い方は分析済みです"};
  const opener=last?(last.win==="A"?`前回はあなたが勝った。今日は対策をしてきた`:last.win==="B"?`前回は私が勝った。でも今日のあなたは前と違う`:"前回は引き分け。今日はどちらかが勝つ")+tally
    :s?`私たちはこれまで ${s.w+s.l+s.d}回戦って、あなたの勝ちが ${s.w}、私の勝ち ${s.l}${s.d?` 引き分け ${s.d}`:""}。今日も見せてもらう`
    :met?"前にも戦ったね。今日はどっちが準備してきたか、見てみよう"
    :rival[op.id];
  const reply=last?(last.win==="A"?`前回は私が勝った。でも今日は油断しない`:last.win==="B"?`前回は私が負けた。今日は雪辱に来た`:"前回は決着がつかなかった。今日ははっきりさせよう")
    :({kati:"シリチャイジムが戻ってきました。全力で戦います！",mali:"いいよ～ マリは準備できてる！",rin:"データは頭に入っています。始めましょう",ploy:"答えはリングの上で出す",fah:"いいね！ 戦う度胸のある人は好きだ"})[me.id]||"準備はできた。始めよう";
  return [...(reFoe(b)?[]:[{n:"nar",t:`${me.name}と${op.name}ピー・チャワーが鳴る前に、リング中央で顔を合わせる`}]),
    {n:op.id,f:"angry",l:"fight",t:opener},
    {n:me.id,f:"angry",l:"fight",with:op.id,t:reply}];}
function openFight(b,done){const op=G.F[b.b],k=`taunt_${b.a}_${b.b}_${stageOf(G.week)}`;
  const lab=vectorFightScene(G,b);if(lab){playScene(lab,()=>openFight2(b,done),{bg:"vector_lab",look:"fight"});return;}
  const prod=prodigyFightScene(G,b);if(prod){playScene(prod,()=>openFight2(b,done),{bg:"ring",look:"fight"});return;}
  if(!op.canon){openFight2(b,done);return;}
  let sc=null;const key=`${b.a}_${b.b}`;
  if(op.canon&&!G.seen[k]&&!(G.faceoffLast&&G.faceoffLast[key])&&!(b.tier==="final"&&(G.seen.ploy_prefinal||G.seen.fah_prefinal))){sc=tauntScene(G,b.a,b.b);if(sc)G.seen[k]=true;}
  playScene(sc||fightFaceoff(b),()=>openFight2(b,done),{bg:fightBg(b)?fightBg(b).replace(/^bg_|\.webp$/g,""):"local",look:"fight"});}
// Wai khru opens the first bout, canon matchups, and major bouts.
/* ===== v1.91.343 (Man): ท่ารำไหว้ครู — the camp's posture book =====
   Postures are the camp's: once someone teaches one, every fighter can carry it (three each, as before). Signatures stay her own (closeness 60).
   Where they come from:
   · ครูอ้อย (kids' wai khru teacher) and ครูใหญ่ teach in camp — the weekly camp activity "ฝึกรำไหว้ครู", each teacher once a month
   · the four old schools (Chaiya, Lopburi, Tha Sao, Korat): their local kru teaches at the hotel when the camp has won a bout in that
     province on the trip, or the region's champion teaches it once she has joined the camp
   · one adapted posture in each of the other 16 provinces (the local kru's own, clearly marked as adapted, not an old-school form)
   · secret postures from people in the story
   Traditional names and meanings: Kunlakan Phothipanya & Manus Kaewbucha, "รำไหว้ครูมวยไทย: ความหมาย ความเหมือนและความต่าง",
   Burapha Univ.; Thailand Foundation, "Muay Lopburi – From Legend to the Ring". หนุมานถวายแหวน / กวางเหลียวหลัง are fighting techniques, not dance — left out.
   Effects stay small (first-round accuracy, morale at the wai, composure all fight, scouting): many postures, still three carried. */
const RAM={
  /* the first three every camp knows */
  phrom:{name:"四面梵天",cat:"base",hint:"四方を拝む · 心が静まり、第1Rの精度アップ",acc:.02},
  hong:{name:"飛翔する白鳥",cat:"base",hint:"白鳥のように優雅に · 士気 +6",mor:6},
  phra:{name:"ラーマ、弓を引く",cat:"base",hint:"弓を引き絞る · 第1Rから攻撃が激しくなる",acc:.01},
  sotsoi:{name:"ソット・ソイ・マーラー（花輪を編む）",cat:"base",hint:"師に花輪を捧げる · 士気 +3 · 第1Rの精度が少しアップ",mor:3,acc:.01},
  thepnom:{name:"テープ・パノム（天使の合掌）",cat:"base",hint:"合掌して心を集中 · 試合中ずっと平常心",fmor:.01},
  /* signatures */
  pathom:{name:"パトム（最初の一歩）",own:"kati",hint:"最初の一歩で拳を固く · 第1Rの精度アップ · 士気 +3",acc:.02,mor:3,nar:"カティは右足を前に出し、ヒザを曲げ、両拳を固く握る。ゴングを待ちきれないように相手を見すえる"},
  nokyung:{name:"ノックユーン・ラム・ペーン（孔雀が羽を広げる）",own:"mali",hint:"リング中に羽を広げて見せる · 士気 +8",mor:8,nar:"マリはくるりと回って羽を広げる。軽やかなフットワークに、観客がリズムに合わせて手拍子する"},
  dudat:{name:"ドゥー・ダッサコン（敵を見すえる）",own:"rin",hint:"相手をじっと見つめる · 相手の作戦を読む · 第1Rの精度が少しアップ",acc:.01,scout:1,nar:"リンはドゥー・ダッサコンの型で止まる。相手のあらゆる動きを静かな目で捉え、小さく自分にうなずく"},
  thepnom2:{name:"コラート風テープ・パノム",own:"ploy",hint:"ゆっくり重く · 試合中ずっと平常心（通常のテープ・パノムより強い）",fmor:.02,nar:"プロイは長いあいだ合掌したまま動かない。どの型もゆっくりで重く、リングの周りの観客まで静まり返る"},
  phayak:{name:"パヤック・ドム・クワーン（虎が鹿を狙う）",own:"fah",hint:"獲物に忍び寄る虎 · 第1Rの精度が大きくアップ",acc:.03,nar:"ファーは低く伏せ、鹿を狙う虎のようにリングを回る。右腕の虎のタトゥーがちょうど相手の方を向く"},
  yokkom:{name:"ヨック・ソン・コム（翡翠は刃を隠す）",own:"prod_B",hint:"おばあちゃんに教わった型 · 翡翠のように静か · 第1Rの精度アップ · 平常心",acc:.02,fmor:.01,nar:"バイヨックは、子どもの頃おばあちゃんに教わったとおりゆっくり舞う。見せる型は一つもない。ただ静けさがあり、相手には読めない"},
  pakchong:{name:"パークチョンの風（パークチョン・ラップ・ロム）",own:"pailin",hint:"目を閉じて秒を数える · 相手の作戦を読む · 士気 +3",mor:3,scout:1,nar:"パイリンはリング中央で静止し、目を閉じて心の中で秒を数える。手首の父の時計は相変わらず2分遅れて動いている。そして目を開けたとき、頭の中には作戦がそろっている"},
  /* the old schools */
  truatlom:{name:"風を確かめる（トゥルアット・ロム）",cat:"trad",sch:"chaiya",hint:"吸う息と吐く息を確かめて瞑想 · 試合中ずっと平常心",fmor:.01,nar:"リング中央に静かに座り、目を閉じ、チャイヤー流のやり方でゆっくり呼吸を確かめる。観客の声が自然と遠のいていく"},
  yangsam:{name:"三歩の歩み",cat:"trad",sch:"chaiya",hint:"リングを歩いて相手を観察 · 相手の作戦を読む",scout:1,nar:"三歩の歩みでリングを回る。一歩ごとに少し止まって相手を見る。あらかじめ間合いを測るように"},
  suelak:{name:"尾を引く虎",cat:"trad",sch:"chaiya",hint:"忍び寄って相手を威圧 · 第1Rの精度アップ",acc:.02,nar:"低く身をかがめ、尾を引く虎のように足をゆっくり床に滑らせる。目は相手から離さない"},
  labhok:{name:"モーカサックの槍を研ぐ",cat:"trad",sch:"lopburi",hint:"戦いの前に武器を研ぐ · 第1Rの精度アップ · 士気 +2",acc:.015,mor:2,nar:"モーカサックの槍を研ぐ型。片手でもう一方の腕をなぞり、戦いの前に刃を研ぐように"},
  narai:{name:"ナーラーイ、円盤を投げる",cat:"trad",sch:"lopburi",hint:"相手を威圧 · 第1Rの精度アップ · 平常心",acc:.01,fmor:.005,nar:"手首をくるりと回し、ナーラーイ神が円盤を投げるように相手のコーナーへ放つ。そちら側の観客が大きくどよめく"},
  saonoi:{name:"白粉をはたく乙女（サーオ・ノーイ・プラペーン）",cat:"trad",sch:"lopburi",hint:"しなやかでも腕は強い · 士気 +5",mor:5,nar:"サーオ・ノーイ・プラペーンの型。両手で頬をそっとなでる。しなやかさに観客がほほえむが、腕はどの拍子もしっかりしている"},
  thawaibang:{name:"王への拝礼（タワーイ・バンコム）",cat:"trad",sch:"lopburi",hint:"国王への敬意を表す · 試合中ずっと平常心 · 士気 +2",fmor:.01,mor:2,nar:"うやうやしく三度拝礼する。どの動きもゆっくり心を込めて。リングの周りの観客も敬意に静まる"},
  thawaimat:{name:"拳を捧げる（タワーイ・マット・クルー）",cat:"trad",sch:"lopburi",hint:"三宝と父母を思う · 試合中ずっと平常心",fmor:.015,nar:"拳を頭上に3回掲げ、師、父母、三宝に拳を捧げる"},
  khumchoeng:{name:"師の構え（クム・チューン・クルー）",cat:"trad",sch:"lopburi",hint:"構えて相手をうかがい威圧 · 第1Rの精度アップ",acc:.015,nar:"師に教わったとおりガードを上げてリングを回る。相手のコーナーを通るたび、一拍止まって見すえる"},
  taimek:{name:"雲を登る（タイ・メーク）",cat:"trad",sch:"thasao",hint:"メーク師を偲び、脚力を鍛える · 士気 +4",mor:4,nar:"雲を登るように片足ずつ高く上げる。ターサオ流のメーク師を偲んで。脚は一拍も震えない"},
  songmek:{name:"雲を見る（ソン・メーク）",cat:"trad",sch:"thasao",hint:"メーク師を偲ぶ · 第1Rの精度アップ",acc:.015,nar:"手を額にかざし、雲の上のメーク師を探すようにリングの上の空を見上げる。それからゆっくり視線を相手に下ろす"},
  krobmek:{name:"雲をすくう（コープ・メーク）",cat:"trad",sch:"thasao",hint:"リングを使わせてもらう大地の女神に許しを請う · 試合中ずっと平常心",fmor:.01,nar:"かがんで両手でリングの床をすくい、頭上に掲げる。ターサオ流のやり方で大地の女神に許しを請う"},
  thaksin:{name:"右回りの歩み（ドゥーン・タックシナーワット）",cat:"trad",sch:"korat",hint:"縁起のいい右回りで心を集中 · 平常心 · 士気 +2",fmor:.005,mor:2,nar:"コラート流のやり方で、ゆっくり右回りにリングを一周。寺の本堂を回るように一歩一歩しっかりと"},
  krobthorani:{name:"大地の女神への拝礼（コープ・プラメー・トラニー）",cat:"trad",sch:"korat",hint:"リングを使わせてもらう大地の女神に許しを請う · 試合中ずっと平常心",fmor:.015,nar:"ひざまずき、両手でうやうやしくリングの床をすくう。コラート流のやり方で大地の女神に許しを請う"},
  /* one adapted posture in each of the other provinces — the local kru's own (not an old-school form) */
  p_chiangrai:{name:"メーサロンの霧",cat:"prov",prov:"chiangrai",hint:"山の霧のように静か · 試合中ずっと平常心",fmor:.01,nar:"茶畑から霧が立ちのぼるように腕をゆっくり上げ、静かに下ろしてぴたりと止まる"},
  p_nan:{name:"世界にとどろく愛のささやき",cat:"prov",prov:"nan",hint:"愛のささやきの壁画の型 · 士気 +5",mor:5,nar:"プーミン寺の「愛のささやき」の壁画のように、コーナーポストへ顔を寄せる。会場じゅうが笑いに包まれる"},
  p_lampang:{name:"馬車の馬、リングを踏む",cat:"prov",prov:"lampang",hint:"蹄のリズムで足踏み · 第1Rの精度アップ",acc:.015,nar:"ランパーンの馬車の蹄のように、パカパカとリズムよく足踏みしてリングを回る"},
  p_chiangmai:{name:"空に昇るイーペンの灯籠",cat:"prov",prov:"chiangmai",hint:"灯籠を空へ送る · 士気 +4",mor:4,nar:"イーペンの灯籠を持つように両手で包み、ゆっくり空へ送る。腕が伸びきるまで目で追う"},
  p_udon:{name:"ノーンハーンの赤い蓮",cat:"prov",prov:"udon",hint:"手で咲いた蓮を作る · 試合中ずっと平常心",fmor:.01,nar:"両手で蓮のつぼみを作り、ゆっくりほどく。赤い蓮の海で朝日に開く花のように"},
  p_khonkaen:{name:"プーウィエンの恐竜",cat:"prov",prov:"khonkaen",hint:"恐竜のようにどしどし歩く · 士気 +5",mor:5,nar:"手を爪の形にして一歩ずつどしどし歩く。前列の子どもたちが一斉に「恐竜だ！」"},
  p_buriram:{name:"光を受ける石の遺跡",cat:"prov",prov:"buriram",hint:"遺跡の門を光が抜けるようにまっすぐ立つ · 第1Rの精度アップ",acc:.015,nar:"まっすぐ静かに立ち、腕で門の枠を作る。パノムルン遺跡の門を朝日が抜けるように。そしてゆっくり歩み出る"},
  p_ubon:{name:"道を照らす入安居のろうそく",cat:"prov",prov:"ubon",hint:"ろうそくを掲げて道を照らす · 試合中ずっと平常心",fmor:.01,nar:"大きな入安居のろうそくを抱えるように両手を添え、静かにゆっくりリングを回る"},
  p_suphan:{name:"刀を持つクンペーン",cat:"prov",prov:"suphan",hint:"クンペーンのように堂々と · 第1Rの精度アップ",acc:.015,nar:"堂々と立ち、片手は刀の柄を握るように、もう片手は相手を指す。スパンブリーの語り物のクンペーンのように"},
  p_phetchaburi:{name:"空を突くオウギヤシ",cat:"prov",prov:"phetchaburi",hint:"ヤシの木のように背を伸ばす · 士気 +4",mor:4,nar:"腕をまっすぐ空へ伸ばしきり、ペッチャブリーの田んぼに立つオウギヤシのように高く静かに立つ"},
  p_chanthaburi:{name:"宝石を磨く",cat:"prov",prov:"chanthaburi",hint:"宝石を磨くように手首を回し、すべての面を見る · 相手の作戦を読む",scout:1,nar:"ライトの下で宝石をのぞくように手首をゆっくり回し、相手をあらゆる角度から見つめる"},
  p_ayutthaya:{name:"古都の舟こぎ",cat:"prov",prov:"ayutthaya",hint:"古都の人のように舟をこいでリングを回る · 士気 +3 · 平常心",mor:3,fmor:.005,nar:"古都の島を回る舟のように、リズムよく舟をこぐしぐさでリングを回る"},
  p_chumphon:{name:"波をかすめるカモメ",cat:"prov",prov:"chumphon",hint:"腕を広げて低く滑空 · 第1Rの精度アップ",acc:.015,nar:"腕を大きく広げ、チュムポーンの河口で波をかすめるカモメのように、リングの角に沿って低く滑る"},
  p_nakhonsi:{name:"影絵芝居の幕開け",cat:"prov",prov:"nakhonsi",hint:"影絵のように腕をかくかく動かす · 士気 +5",mor:5,nar:"影絵芝居の人形が登場するように、ひじを折ってリズムよく腕を動かす。リングの幕の影もついてきて、観客が拍手"},
  p_songkhla:{name:"サミラの人魚",cat:"prov",prov:"songkhla",hint:"人魚のように座って髪をとかす · 試合中ずっと平常心",fmor:.01,nar:"リング中央に座り、サミラ岬の人魚像のようにゆっくり髪をとかすしぐさ。それから自信たっぷりに立ち上がる"},
  p_phuket:{name:"アンダマンの波",cat:"prov",prov:"phuket",hint:"波に合わせて体を揺らす · 士気 +3 · 第1Rの精度が少しアップ",mor:3,acc:.01,nar:"ピーの調べに合わせ、アンダマン海の波が岸に寄せるように体をゆっくり揺らす"},
  /* secrets */
  s_tani:{name:"バナナの葉をまくターニー",cat:"secret",hint:"バナナの木の下の幽霊娘が教える型 · 平常心 · 士気 +3",fmor:.01,mor:3,clue:"バナナの木の下の幽霊娘は、生きている人の知らない型を一つ知っている… 縁を結んだ人のために",nar:"バナナの葉をリングにまくように手を振る。どの扇風機も回っていないのに、冷たい風がコーナーをすっと抜ける"},
  s_morphi:{name:"厄払い",cat:"secret",hint:"改心した呪術師の型 · 試合中ずっと平常心 · 士気 +2",fmor:.01,mor:2,clue:"呪術師に3回勝てば、技を分けてくれるかもしれない",nar:"厄を払うように手で体の周りを3回はたく。前列の観客が一斉によける"},
  s_luangpho:{name:"五体投地",cat:"secret",trad:1,hint:"額・両手・両ひざの五点で拝み、三宝・父母・師を思う · 試合中ずっと平常心",fmor:.015,clue:"菩提樹の下の和尚さんは、寺をよく手伝う人に一番古い型を教えてくれる",nar:"五体投地。額、手のひら、ひざを同時に床につけ、ゆっくり3回"},
  s_daeng:{name:"デーン、出番を間違える",cat:"secret",hint:"クルー・デーンのおどけた型 · 士気 +6",mor:6,clue:"クルー・デーンには自分で考えた型がある。でも見せるのは、長く一緒にいるジムだけ",nar:"クルー・デーンが考えた型を舞う。一度コーナーを間違えて慌てて戻る。観客が大笑いして、選手の緊張がほぐれる"},
  s_kati:{name:"チャイじいちゃんの最初の一拳",cat:"secret",hint:"チャイじいちゃんが毎回舞った型 · 第1Rの精度アップ · 士気 +2",acc:.02,mor:2,clue:"チャイじいちゃんの孫娘は、祖父の型を一拍残らず覚えている… 親しくなれば教えてくれるかも",nar:"右拳を額に当て、空を一度指す。初代オーナーのチャイじいちゃんが毎回舞っていたように"},
  s_banana:{name:"揚げバナナ、黄金色にカリッと",cat:"secret",hint:"揚げバナナ屋のおばさんが教える型 · 士気 +4",mor:4,clue:"寺の横の朝市のおばさんには、店の名物の型がある… 誰かのバナナ代を払ってあげたことがあれば",nar:"鍋を返すように手を動かし、バナナを黄金色に揚げるしぐさ。この店を知っている観客が「揚げバナナ！」と大声で注文"}};
const RAM_PX=pxIcon(["..kkkkkkkk..",".kbbbbbbbbk.","kbwwwwwwwwk.",".kwllllllwk.",".kwwwwwwwwk.",".kwlllllwwk.",".kwwwwwwwwk.",".kwllllllwk.",".kwwwwwwwwk.","kbbbbbbbbbk.",".kkkkkkkkkk."],{k:"#1b1530",w:"#fff4d6",l:"#8f86b0",b:"#c8283c"});
const RAM_PROVN={chiangrai:"チェンライ",nan:"ナーン",uttaradit:"ウッタラディット",lampang:"ランパーン",chiangmai:"チェンマイ",udon:"ウドーンターニー",khonkaen:"コーンケン",buriram:"ブリーラム",ubon:"ウボンラーチャターニー",korat:"ナコーンラーチャシーマー",
  lopburi:"ロッブリー",suphan:"スパンブリー",phetchaburi:"ペッチャブリー",chanthaburi:"チャンタブリー",ayutthaya:"アユタヤ",chumphon:"チュムポーン",surat:"スラーターニー",nakhonsi:"ナコーンシータンマラート",songkhla:"ソンクラー",phuket:"プーケット"};
const RAM_SCH={chaiya:{name:"チャイヤー流",dest:"surat",champ:"chaba",kru:"チャイヤー流の師範"},lopburi:{name:"ロッブリー流",dest:"lopburi",champ:"alicia",kru:"ロッブリー流の師範"},
  thasao:{name:"ターサオ流",dest:"uttaradit",champ:"baibua",kru:"ターサオ流の師範"},korat:{name:"コラート流",dest:"korat",champ:"tabtim",kru:"コラート流の師範"}};
const RAM_CAMP={oi:{who:"オーイ先生",role:"子どもワイクルーの先生",list:["saonoi","thawaibang"],ok:G=>(G.kids||[]).includes("oi")},
  yai:{who:"校長先生",role:"接近戦のコーチ",list:["thawaimat","khumchoeng"],ok:G=>(G.staff||[]).includes("yai")}};
const RAM_SCHOOL_LIST=sch=>Object.keys(RAM).filter(k=>RAM[k].sch===sch&&!RAM_CAMP.oi.list.includes(k)&&!RAM_CAMP.yai.list.includes(k));
const RAM_SECRET={s_tani:G=>typeof GHX!=="undefined"&&!!(GHX.ghSt(G)||{}).kb,s_morphi:G=>typeof GHX!=="undefined"&&((GHX.ghSt(G)||{}).mpW||0)>=3,
  s_luangpho:G=>!!(G.seen&&G.seen.gh_ts4),s_daeng:G=>(G.season||1)>=3,s_kati:G=>((G.F.kati||{}).bond||0)>=80&&(G.F.kati||{}).camp==="player",s_banana:G=>!!(G.seen&&G.seen.gh_ts3)};
const WAI_ACC={},WAI_MORP={},WAI_FMOR={},WAI_SCOUT=[];
for(const k in RAM){const R=RAM[k];if(R.acc)WAI_ACC[k]=R.acc;if(R.mor)WAI_MORP[k]=R.mor;if(R.fmor)WAI_FMOR[k]=R.fmor;if(R.scout)WAI_SCOUT.push(k);}
const RAM_SIG_BOND=60;
const RAM_FN=f=>{const r=f.rec||{};return (r.w||0)+(r.l||0)+(r.d||0);};
const RAM_OLD={sotsoi:f=>RAM_FN(f)>=5,thepnom:f=>(f.lvl||1)>=10}; /* the two older postures still come the old way — any fighter of ours meeting it opens them for the camp */
function ramBook(G){G.ramBook=G.ramBook||{};
  /* v1.91.343: a save from before keeps what it had — signatures already earned (four wai on stage) stay her own */
  if(!G.ramV){G.ramV=1;for(const f of Object.values(G.F||{}))if(f.camp==="player"&&(f.waiN||0)>=4)f.ramSigKeep=1;}
  for(const k in RAM_OLD)if(!G.ramBook[k]&&Object.values(G.F||{}).some(f=>f.camp==="player"&&RAM_OLD[k](f))){G.ramBook[k]=gameWeek(G);(G.ramNew=G.ramNew||{})[k]=1;}
  for(const k in RAM_SECRET)if(!G.ramBook[k]&&RAM_SECRET[k](G))ramLearn(G,k,null,1);
  return G.ramBook;}
const ramHas=(G,k)=>!!RAM[k]&&!RAM[k].own&&(["phrom","hong","phra"].includes(k)||!!(G.ramBook||{})[k]);
const ramSigOK=f=>(f.bond||0)>=RAM_SIG_BOND||!!f.ramSigKeep;
function ramProg(f,k){const R=RAM[k];if(!R)return null;if(R.own)return R.own===f.id?{t:`親密度 ${RAM_SIG_BOND}`,n:f.ramSigKeep?RAM_SIG_BOND:(f.bond||0),need:RAM_SIG_BOND}:null;return ramHas(G,k)?{n:1,need:1}:{n:0,need:1,t:ramWhere(k)};}
function ramKnown(f){return Object.keys(RAM).filter(k=>{const R=RAM[k];return R.own?R.own===f.id&&ramSigOK(f):ramHas(G,k);});}
function ramEquip(f){const kn=ramKnown(f);let eq=(f.ramEq||[]).filter(k=>kn.includes(k));if(!eq.length){const sig=kn.find(k=>RAM[k].own);eq=[...(sig?[sig]:[]),...kn.filter(k=>!RAM[k].own)].slice(0,3);}return eq.slice(0,3);}
function ramChoices(me){ramBook(G);return ramEquip(me);}
/* where a posture is learned — shown on locked postures in the book */
function ramWhere(k){const R=RAM[k];if(!R)return "";
  for(const c in RAM_CAMP)if(RAM_CAMP[c].list.includes(k))return `${RAM_CAMP[c].who} (${RAM_CAMP[c].role}）がジムで教える · 活動「ワイクルーの練習」`;
  if(k==="sotsoi")return "ジムの誰かが5試合戦ったとき";if(k==="thepnom")return "ジムの誰かがレベル10になったとき";
  if(R.sch){const S=RAM_SCH[R.sch],D={name:RAM_PROVN[S.dest]};
    const ch={chaba:"チャバー",alicia:"アリシア",baibua:"バイブア",tabtim:"タプティム"}[S.champ];return `${S.name} · 試合に勝つ：${D.name}、夜にホテルへ習いに行く、または${ch}がジムに入ると教えてくれる`;}
  if(R.prov){const n=RAM_PROVN[R.prov]||R.prov;return `師範の創作の型${n} · 試合に勝つ：${n}、夜にホテルへ習いに行く`;}
  if(R.cat==="secret")return R.clue;return "";}
/* the camp learns k. who: who taught (for the log). quiet: no toast */
function ramLearn(G,k,who,quiet){const B=G.ramBook=G.ramBook||{};if(!RAM[k]||B[k])return false;B[k]=gameWeek(G);(G.ramNew=G.ramNew||{})[k]=1;G.log=G.log||[];
  G.log.push(`ジムが新しいワイクルーの型を習得：${RAM[k].name}${who?` · ${who}が教える`:""} · 選手画面のスキルタブで誰でも持っていける`);if(!quiet){try{toast(`新しい型：${RAM[k].name}`);}catch(e){}}return true;}
function ramNewCheck(f){ramBook(G);}
/* a school's next posture (in order), or null */
const ramSchNext=(G,sch)=>RAM_SCHOOL_LIST(sch).find(k=>!ramHas(G,k))||null;
/* camp teachers: who can teach this week, and what */
const RAM_GAP=4;
function ramTeachers(G){ramBook(G);const out=[],T=G.ramTeachAbs||{},now=gameWeek(G);
  for(const c in RAM_CAMP){const C=RAM_CAMP[c];if(!C.ok(G))continue;const k=C.list.find(x=>!ramHas(G,x));if(!k)continue;out.push({id:c,who:C.who,k,wait:Math.max(0,RAM_GAP-(now-(T[c]??-99)))});}
  for(const s in RAM_SCH){const S=RAM_SCH[s],f=G.F[S.champ];if(!f||f.camp!=="player")continue;const k=ramSchNext(G,s);if(!k)continue;out.push({id:S.champ,who:f.name,k,wait:Math.max(0,RAM_GAP-(now-(T[S.champ]??-99)))});}
  return out;}
function ramTeachLock(G){const L=ramTeachers(G);if(!L.length)return "新しい型を教えられる先生がまだいない";if(!L.some(t=>!t.wait))return `先生が次に教えられるまで ${Math.min(...L.map(t=>t.wait))}週`;return "";}
/* the teaching scene for a camp teacher */
const RAM_TEACH_LINE={oi:["オーイ先生が手を2回たたく。土曜教室の子どもたちが全員リングの端に座って見ている","オーイ先生がゆっくり一度舞って見せる。「この型はきれいに舞うだけじゃないの。腕は強くね」"],
  yai:["校長先生が熱いお茶をコーナーポストに置く。「この型はワシの師匠から教わった。ワシも伝える。一度だけだ、よく見ておけ」","校長先生は一言も話さずに一通り舞い、みんなにやってみろとうなずく"],
  chaba:["チャバーが練習場にみんなを並ばせる。「…うちの故郷の型。チャイヤー」","チャバーの教え方はとても短い。でもリズムを間違えた人がいると、正しくなるまで黙って腕を置き直してくれる"],
  alicia:["アリシアがスマホでピー・チャワーの曲を流す。「OK everyone、ロッブリー・スタイル。ワン、ツー、スリー」","アリシアはどの拍子も完璧に舞い、振り返って言う。「もう少しゆっくり… そう、それ、perfect」"],
  baibua:["バイブアがラーンナーの舞のようにゆっくり舞って見せる。「メーク師の型です。ターサオの」","バイブアは口数が少ない。でも全員が覚えるまで、一言も文句を言わずに何度も舞ってくれる"],
  tabtim:["タプティムが手をたたいてみんなを呼ぶ。「おいでおいで、うちらのコラートの型だよ！」","タプティムは全力で舞う。脚が高く上がりすぎて、クルー・デーンがよけるほど。「そこまで上げなくてもいいんだけどね、あはは」"]};
function ramTeachSteps(t){const R=RAM[t.k],L=RAM_TEACH_LINE[t.id]||[`${t.who}ジム全体に新しい型を教える`];
  const sp=G.F[t.id]&&G.F[t.id].camp==="player"?{n:t.id,f:"happy",l:RAM_SCH[Object.keys(RAM_SCH).find(x=>RAM_SCH[x].champ===t.id)]?"fight":"train"}:{n:"npc",who:t.who};
  return [{n:"nar",t:`今日は${t.who}がジム全員にワイクルーの型を教えに来た`},{...sp,t:L[0]},{n:"nar",t:L[1]||L[0]},{n:"nar",t:`${R.name} — ${R.nar||R.hint}`},{n:"nar",t:`ジムが新しい型を習得：${R.name} · ジムのワイクルー教本に記録した`}];}
function ramTeachDo(G){const t=ramTeachers(G).find(x=>!x.wait);if(!t)return null;(G.ramTeachAbs=G.ramTeachAbs||{})[t.id]=gameWeek(G);ramLearn(G,t.k,t.who,1);
  for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+2);return t;}
/* the hotel night: a local kru, once the camp has won a bout in this province on this trip */
function ramLocalOffer(G,dest){const k=Object.keys(RAM).find(x=>RAM[x].prov===dest&&!ramHas(G,x));if(k)return {k,kru:`地元の師範 ${RAM_PROVN[dest]||""}`,prov:1};
  for(const s in RAM_SCH)if(RAM_SCH[s].dest===dest){const n=ramSchNext(G,s);if(n)return {k:n,kru:RAM_SCH[s].kru,sch:s};}return null;}
function ramLocalSteps(G,dest,O,girls){const R=RAM[O.k],D={name:RAM_PROVN[dest]||""},kati=O.sch==="thasao"&&girls.some(g=>g.id==="kati");
  return [{n:"nar",t:`その夜、ジム全員で古いムエタイジムへ。場所は${D.name} ${O.kru}がリングの端で待っていた`},
    {n:"npc",who:O.kru,t:O.prov?`昨日の試合は見た… このジムは度胸がある。ワシの町の型を一つ持っていけ`:`腕前は見せてもらった。教えてやろう。この型は${RAM_SCH[O.sch].name}に昔から伝わるものだ`},
    ...(kati?[{n:"kati",f:"happy",l:"casual",t:"わたしの流派の型だ！ 先生、一緒に舞ってもいいですか"},{n:"nar",t:"カティは最初の一回で先生についていけた。ターサオ流の師範が大声で笑う。「まさにターサオの弟子だな」"}]:[]),
    {n:"nar",t:`${R.name} — ${R.nar||R.hint}`},
    {n:"nar",t:O.prov?`${O.kru}がほほえむ。「この型はワシが考えたもので、古い型じゃない。だが舞えば、この町の人は覚えている」`:`${O.kru}がみんなにサーイシンの糸を結ぶ。「教わったことに恥じないよう舞え」`},
    {inject:G2=>{ramLearn(G2,O.k,O.kru,1);return [{n:"nar",t:`ジムが新しい型を習得：${R.name} · ジムのワイクルー教本に記録した`}];}}];}
const RAM_CAT=[["base","基本の型"],["trad","流派の伝統の型"],["prov","県の創作の型"],["secret","秘伝の型"]];
function ramCardHTML(f){ramBook(G);const eq=ramEquip(f),kn=ramKnown(f),nw=G.ramNew||{};
  const sig=Object.keys(RAM).find(k=>RAM[k].own===f.id);
  const chip=k=>{const R=RAM[k],on=eq.includes(k);return `<button class="ramc ${on?"on":""}" data-act="ramq" data-id="${f.id}" data-v="${k}">${nw[k]?'<i class="tdot2 rmn"></i>':""}<b>${R.own?"★ ":""}${on?"✓ ":""}${R.name}</b><span class="meta">${R.hint}</span></button>`;};
  const learned=kn.filter(k=>!eq.includes(k));
  const allN=Object.keys(RAM).filter(k=>!RAM[k].own).length,hasN=Object.keys(RAM).filter(k=>!RAM[k].own&&ramHas(G,k)).length;
  return `<section class="ramcard"><div class="ramh"><b>ワイクルーの型</b><span class="meta">リングに持っていける ${eq.length}/3 · タップで入れ替え · ジムの教本 ${hasN}/${allN}</span></div>
    <div class="ramsec">リングに持っていく</div><div class="ramgrid on">${eq.map(chip).join("")}</div>
    ${learned.length?`<div class="ramsec">ジムが習得した型</div><div class="ramgrid">${learned.map(chip).join("")}</div>`:""}
    ${sig&&!kn.includes(sig)?`<div class="ramsec">専用の型</div><div class="ramgrid"><div class="ramc lock"><b>★ ${RAM[sig].name}</b><span class="meta">${RAM[sig].hint}</span><span class="meta ramp">親密度 ${RAM_SIG_BOND} · ${Math.min(f.bond||0,RAM_SIG_BOND)}/${RAM_SIG_BOND}</span></div></div>`:""}
    <button class="btn sm ramopen" data-act="rambook"><span class="rampx">${RAM_PX}</span>ジムのワイクルー教本を開く · ${hasN}/${allN}</button></section>`;}
function ramBookHTML(){ramBook(G);const nw=G.ramNew||{};let h="";const keys=Object.keys(RAM).filter(k=>!RAM[k].own);
  for(const [c,t] of RAM_CAT){const L=keys.filter(k=>(RAM[k].cat||"base")===c);if(!L.length)continue;const got=L.filter(k=>ramHas(G,k)).length;
    h+=`<h3 class="ramsec">${t} <span class="meta">${got}/${L.length}</span></h3><div class="ramgrid">${L.map(k=>{const R=RAM[k],has=ramHas(G,k);
      const tag=R.sch?RAM_SCH[R.sch].name:R.prov?"創作":R.cat==="secret"?(R.trad?"伝統":"創作"):"";
      if(!has&&R.cat==="secret")return `<div class="ramc lock"><b>???</b><span class="meta ramp">${R.clue}</span></div>`;
      return `<div class="ramc ${has?"":"lock"}">${has&&nw[k]?'<i class="tdot2 rmn"></i>':""}<b>${R.name}</b>${has?"":`<span class="ramtag no">未習得</span>`}${tag?`<span class="ramtag">${tag}</span>`:""}<span class="meta">${R.hint}</span>${has?"":`<span class="meta ramp">${ramWhere(k)}</span>`}</div>`;}).join("")}</div>`;}
  return `<h2><span class="rampx">${RAM_PX}</span>ジムのワイクルー教本</h2><p class="meta">ジムが習得した型は、選手一人につき3つまでリングに持っていける · 専用の型は持ち主だけのもの · 伝統の型はチャイヤー、ロッブリー、ターサオ、コラート各流派のワイクルー研究に基づく · 創作の型はゲーム内の師範が考えたもの</p>${h}`;}
const WAI_W1=["ピー・チャワーが長く甲高く鳴り、クロンケークがゆっくりリズムを刻み、チンが響く。「ワイクルー・ラム・ムエ」の時間だ", "ピー・チャワーが鳴り出すと、観客は自然と声を落とす。ワイクルーの時間だ", "クロンケークがゆっくり鳴り始め、リングが静まる。選手がゆっくりロープをくぐる", "チンが3回鳴り、ワイクルーの曲が始まる。ちょうど冷たい風がリングを吹き抜ける", "寺の祭りのリングは明かりがまぶしい。子どもたちが観覧車に乗って見物を待つ。ピー・チャワーが演奏を始める", "雨が上がったばかりで、リングの床はまだ湿っている。楽師が太鼓の面の水をぬぐい、最初の一打を鳴らす", "アナウンサーが名前を読み上げ終える。スポットライトが落ち、赤コーナーだけが照らされる", "リング横の祠の線香の香りが風に乗ってくる。ワイクルーの曲がゆっくり流れる", "前列の観客が自然と立ち上がる。ソー・サームサーイの音がピー・チャワーに寄り添い、古い調べを奏でる", "広場の中央のリングは、天井の扇風機の音が聞こえるほど静か。そしてチンが一度鳴る"],WAI_W3=["舞が終わると、クルー・デーンが頭からモンコンを外し、頭頂にそっと息を吹きかけ、肩をぽんと叩く", "クルー・デーンがモンコンを外し、耳元で短い呪文をささやく", "クルー・デーンが水を一口差し出し、ゆっくりモンコンを外す", "クルー・デーンがモンコンを外し、あごを持ち上げて顔を上げさせ、一度だけうなずく", "最後の型が終わる。クルー・デーンはモンコンを外し、自分の額にそっと触れる。祈りを託すように", "クルー・デーンがモンコンを外し、肩のほこりを払って、リングの中央を指さす", "クルー・デーンはいつものように、外したモンコンをコーナーポストにそっと置き、振り返って小さくほほえむ"],WAI_W2={"kati": ["カティは頭にモンコンをかぶり、二の腕にプラジアットを結び、リング中央で三度拝む", "カティは誰よりも速くリングを回る。大きな歩幅でプラジアットがはためき、力強く三度拝む", "カティは土曜教室の子どもたちがよくまねするターサオの型を舞う。前列の子どもたちが一列そろってまねをする", "リングを回りながら、カティは相手をちらりと見る。新しいおもちゃを見つけた子どものように目が輝く", "カティは半拍速く舞ってしまい、気づいてゆっくりにして、小さく自分で笑う", "カティはリングの上の空を一度見上げてから、心を込めて拝む"], "mali": ["マリはモンコンをかぶり、ライブ配信のカメラに甘くほほえんで、ゆっくり三度拝む", "マリはチャイヤーの型を舞う。足が床につかないような軽いフットワークに、舞い終わる前から拍手", "マリは舞いながら思わずにっこり。思い出して慌ててきりっとするけど、やっぱりまた笑ってしまう", "マリは孔雀が羽を広げる型でしなやかに回る。腰の布がピーの調べに合わせてひるがえる", "拝み終えたマリは、二の腕のお父さんのプラジアットに触れる。少し目を赤くしながらほほえむ", "マリは舞いながら前列のファンをちらり。先生に見えないように小指で小さく手を振る"], "rin": ["リンは眼鏡を外してクルー・デーンに渡し、モンコンをかぶって、きちんと三度拝む", "リンは心の中で歩数を数えながらリングを回る。どの角までもぴったり12歩", "リンは目を閉じて舞う。一度も観客を見ない。その集中に、リングの周りも静かになる", "リンは定規で測ったようにゆっくり正確に舞う。どの型も太鼓の拍子ぴったりに終わる", "リングを回り終えたリンは、相手のコーナーで半秒止まる。頭の中に何かを書き留めるように", "眼鏡がないので、リンはリングの照明に一度目を細め、それから曲のあいだずっと目を閉じて舞う"], "ploy": ["プロイはゆっくりと確かな足取りでリングを回る。点検するように、一辺ずつロープに手を滑らせる", "プロイがひざまずいて拝む。昔痛めた方のひざだけ少し遅れて床につく。でも表情は少しも変わらない", "プロイの型は少ないが重い。ヒザを上げるたび、前列の観客が思わずのけぞる", "プロイはモンコンをかぶり、しばらくリング中央に静かに立つ。長く息を吸ってから三度拝む", "前列の子どもたちが「背の高いお姉ちゃん！」と叫ぶ。プロイは振り向かないが、口の端がほんの少し上がる", "プロイは曲が終わるちょうど前に舞い終え、最後の拍子を静かに待つ"], "fah": ["ファーは銀色の髪がなびくほど速くリングを回り、どの辺のロープもバシッと叩く", "ファーは伏せる虎の型を舞う。虎のタトゥーのある右腕がちょうど観客の方を向く", "拝み終えたファーが「おばあちゃん、見てるからね」とささやく。ほとんど聞こえないほど小さな声で", "ファーは曲のあいだずっと興味なさそうな顔。でも一拍も外さない", "曲の途中、ファーは相手をちらりと見て、片眉を上げてみせる。会場がどっとわく", "ファーはモンコンを自分でかぶる。誰にも手伝わせない。結び終えるとすぐにつんと顔を上げる"], "alicia": ["アリシアはコンサートのステージに立つように優雅に舞う。でもどの型も古式どおり完璧", "ファンが一斉にペンライトを掲げる。アリシアは振り向かず、静かに心を込めて三度拝む", "アリシアはダンサーのステップでリングを回り終え、自分に「Focus.」とささやく"], "baibua": ["バイブアはラーンナー風にゆっくり舞う。指先はフォーン・レップの舞のようにしなやか", "バイブアは拝んだあと、長いあいだ合掌したまま。家族の無事を祈るように", "バイブアは曲のあいだずっとうつむいている。最後に顔を上げたとき、その静かな目に相手が目をそらす"], "tabtim": ["タプティムはコラート風に全力で舞う。脚を高く上げると観客から歓声", "タプティムは拝んだあと、旧友にあいさつするようにリングの床を一度ぽんと叩く", "タプティムは曲のあいだずっと満面の笑み。でも曲が止まった瞬間、闘士の顔に変わる"], "chaba": ["チャバーは静かにリングを回る。船の甲板を歩く人のように、小さく速い足取り", "チャバーは必要な型だけを舞い、曲より早く終えて静かに待つ", "チャバーは拝んだあと、一度南の方を見る。心を故郷に送るように"]},WAI_W2G=["選手はリングの四辺を回り、すべての角でロープに触れ、リング中央にひざまずく", "ゆっくり心を込めた舞。観客の声はだんだん小さくなり、ピーの音だけが残る"],WAI_OWN={"kati": ["相手、わたしよりずっと背が高い… いいね、見上げて打つのは好きなんだ！", "おじいちゃん、見ててね。教えてくれたとおり、全部の型を舞うから", "ターサオの型、ジムのリングに足跡がつくくらい練習したんです。今日は結果を出します！", "昨日、土曜教室の子どもたちが応援ボードを作ってくれたんです。わたしの名前、つづり間違ってたけど、あはは", "マネージャー、もし型を間違えても… 笑わないでくださいね", "胸がすごくドキドキしてる… でも打ちたくてのドキドキです。怖いんじゃないですよ"], "mali": ["まずは笑顔。どんなにドキドキしても笑顔～ …だよね？", "お母さん、配信見てるかな～ 最後の型で手を振るね！", "舞い終わったら、マリのドキドキも消える… かな～", "チャイヤーの教えは、まずきれいに舞って、それから痛く蹴ること～", "マリ、この型を鏡の前で100回は練習したもん。今日は完璧だよ～", "今日はお客さんいっぱい～ 数えきれないや。勝ったら一人ずつ手を振るね！"], "rin": ["ワイクルーはただの儀式じゃありません。集中を整えること… 準備はできました", "舞いながら、相手の立ち方を観察します。…クルー、いいですよね", "舞い終わるたび、私の脈拍は112から88に下がるんです。とても興味深いです", "ジムのみんなの応援が大きすぎたら… 思わず笑ってしまうかも。記録しないでくださいね", "…舞っているときは、何も考えなくていい。そこが好きなんです", "型の順番はノートに書いてあります。でも今日はもう見なくていいです"], "ploy": ["師はこう教えた。他人に勝つ前に、まず自分の心に勝てと", "この相手は接近戦が好きだ… いい。私のヒザがちょうどそこで待ってる", "母さんがウーロン茶を淹れて家で待ってる… 舞はいつも母さんに捧げてるんだ", "黄金虎ジムにいた頃は、ジムのために拝んでた… 今日は自分のために拝む", "ひざは大丈夫。全部の型を舞える。心配いらない", "ジムの子たちがたくさん見に来てる… お手本になるように舞うよ"], "fah": ["観客に覚えさせてやる舞を見せてあげる。見てなさいよ！", "別に緊張してないし！ ただ… ちょっと手が冷たいだけ", "昨日の夜、ファーは50匹目くらいの虎を描いた… こいつ、相手にそっくりなの。ふふっ", "よく見てなさい。ファーの虎の型、こんなふうに舞える人はいないんだから", "あんた… 試合が終わるまでこのコーナーにいてよ。どこにも行かないで", "舞ってるときに雷が鳴っても… 心配しないで。ファーは平気"], "alicia": ["Stage is stage. コンサートでもリングでも、全部の型を完璧にやるわ", "チャンタブリーのマンゴスチン売りのおばさんに、私の舞は舞より拳が重いって言われたの… 今日は両方見せてあげる", "カメラもない、台本もない… just me. いいわね"], "baibua": ["ラーンナー風にゆっくり舞います… 心が静かになるから", "バイブアはしゃべるのが苦手… だから舞で見せますね", "この型は5歳のときにお父さんが教えてくれたんです。お父さんはもうひざが悪いから、バイブアが代わりに舞います"], "tabtim": ["コラート風に舞うよ！ 父ちゃんは一度も見に来なかったけど、タプティムは毎回舞うんだ", "タプティムは脚が長いから、この型は兄ちゃん二人よりきれいなんだ。内緒だよ", "このリング、タプティムこっそり歩いて測ったんだ。ちょうど11歩！"], "chaba": ["…舞う。それから戦う", "私は話すのは好きじゃない… でも戦うのは好き", "今日のリングの風は海の風みたい。いい"]},WAI_W4={"kati": ["行ってこい。ワシはずっとこのコーナーにいる", "熱くなってもいい。だがガードは下げるな、覚えておけ", "客は前に出るムエタイが好きだ。お前はこういうリングのために生まれてきたんだ", "深く息を吸って、1から3まで数えてから飛び出せ", "勝ったら、土曜の子どもたちに話してやるのを忘れるなよ", "いい拳だ。だが正しい場所に使え。じいさんの言葉だ"], "mali": ["笑ってもいい。だが打たれたときは笑うな", "お前の脚は武器だ。第1Rで使い切るなよ", "お母さんが見てるぞ。さっきの舞みたいにきれいに戦え", "お前のチャイヤーのフットワークには、リングの誰もついてこられん", "いくら笑ってもいい。だが目は相手から離すな", "相手はまっすぐ攻めてくるのが好きだ。お前のフットワークで一晩中空振りさせてやれ"], "rin": ["データはもう頭に入ってる。あとは気持ちだ", "考えすぎるな。たまには自分を信じろ", "眼鏡がなくても、コーナーには目のいい師匠がいる", "統計はお前の代わりに戦っちゃくれん。だが、お前の味方だ", "作戦が崩れたら、直感を信じろ。ワシはお前を信じてる", "自分で測ったリズムで呼吸して、行ってこい"], "ploy": ["プロイ、全部一人で背負うな。今夜はただ楽しんで戦え", "ひざはもう大丈夫なのは確かだ。だが少しでも変だと感じたら、すぐにコーナーに合図しろ", "一年じゅうジムの子どもたちに教えてきたんだ。今日は子どもたちに、お姉さんの姿を見せてやれ", "ゆっくり、でも重く。お前らしくな。行ってこい", "もう誰にも何も証明しなくていい。自分のために戦え"], "fah": ["口が達者なのはいい。だがガードを上げるのを忘れるな", "おばあちゃんは、虎は守るって意味だと言ってたんだろ。ならガードは下げるな、覚えとけ", "このリングを選んだのはお前だ。選んだにふさわしい戦いをしろ", "最初のゴングから飛び込むな。向こうから来させろ", "一人で戦ってるんじゃない。ジム全体が後ろにいる。行ってこい"], "alicia": ["カメラもない。頭の中のファンもいない。目の前の相手だけだ", "この夜のために毎日6時間練習してきたんだ。行ってこい", "お前は戦えないと言ったやつらを黙らせてこい"], "baibua": ["心は蓮の池のように静かに。だが拳は鋭く", "しゃべらなくていい。拳に語らせろ", "家族が見てる。安心させてやれ"], "tabtim": ["お前の長い脚は武器だ。使い切れ", "陽気なのはいい。だが1ラウンドたりとも油断するな", "思いきり蹴れ。兄貴たちにその目で見せてやれ"], "chaba": ["波はリズムでやって来る。お前の拳も同じだ", "口数は少なくていい。だが手数は減らすな", "風向きは変わる。だがいい船は沈まない。行ってこい"]},WAI_ASK={"kati": ["…リングに上がる前に、何か言ってくれませんか", "マネージャー～ ちょっとだけ手を握ってくれる？ それで何か言って", "準備はできてます… でも、その前にマネージャーの声が聞きたいです"], "mali": ["マネージャー～ マリが燃えるようなこと言って", "マリ、ドキドキしてきた～ 何か言って", "行く前に… 一言だけ元気ちょうだい～"], "rin": ["…リングに上がる前に、私に言うことはありますか", "データはそろいました。残るのは… あなたの言葉だけです", "何でもいいです。覚えておきます"], "ploy": ["…言いたいことがあるなら言いな。聞いてるよ", "マネージャー、私に何か託すことはある？", "上がる前に… あなたの声を聞かせて"], "fah": ["な、何か言うことあるなら早く言いなさいよ！", "あんた… 何も言わないつもり？", "別に応援なんてほしくないんだから！ …でも言うなら言いなさいよ"]};
/* v1.91.230 (Man): she talks about what is actually happening — a rematch, a big final, her debut, a losing or winning run, the rival camp, years in */
const WAI_CTX={"kati": {"rev": ["{O}… 前回は負けました。でも全部のパンチを覚えてます", "今回は最初のゴングから打ち合いに飛び込みません… ちょっとだけ飛び込むかも"], "final": ["こんな大きな試合、舞い終わったら脚が震えてて… でも手は震えてませんよ！", "土曜の子どもたちが、わたしが勝ったらグラウンドを3周多く走るって。勝たなきゃ！"], "debut": ["シリチャイの名前で出る最初の試合… 自分の心臓の音が聞こえるくらいドキドキしてます", "ワイクルーは100回は練習したのに、本番のリングだとなんでいつもより速く感じるんだろう"], "lose2": ["2試合続けて負けて… 泣いてなんかいません。自分に怒ってるんです", "今日は自分の好きなように戦います。負けることはもう考えません"], "hot": ["{W}連勝です！ …わたしが調子に乗らないようにしてくださいね", "名前を覚えてもらえるようになったんです。今日は市場のおばさんも応援に来てくれました！"], "rival": ["また黄金虎ジム… あそこの金ピカの車、好きじゃないです。うるさいし", "大きいジムなんて、ただの大きいジムです。拳は拳ですから"], "vet": ["前は震えながら舞ってたけど、今はお客さん全員の顔が見えます", "ジムの新しい後輩たちが見てる… わたしもいい先輩にならなきゃ"]}, "mali": {"rev": ["{O}、また？～ 前回はマリ、笑えなかった。今回は笑わせてね～", "マリ、負けた試合の動画を10回見たの… 2回泣いたけど、あの子の入り方は覚えたよ～"], "final": ["大きい試合だね～ マリ、ほっぺが固まるくらい笑ってるけど、緊張してないよ… ちょっとだけ", "この賞金が入ったら、マリのカノムクロック屋がまた一歩近づくね～"], "debut": ["ここでの初試合～ マリ、最初の日からお客さんに覚えてもらえる笑顔で行くね！", "脚がすっごく軽い～ よかった、フットワークが速くなる"], "lose2": ["2試合目か… マリはまず笑っとくね。ジムのみんなが心配するから", "大丈夫～ 昨日の夜泣いたから、今日はもう涙は残ってない。残ってるのはキックだけ！"], "hot": ["{W}連勝だよ～ ファンにサイン頼まれるようになったけど、マリ、字がきれいじゃないの", "最近、脚がすっごく調子いい～ 足が浮きそうなくらい"], "rival": ["あのジム、お金持ちだね～ でもフットワークはお金じゃ買えないよ", "あっちはコーチが5人もいるんだって～ マリはクルー・デーン一人で十分"], "vet": ["覚えてる～？ 1年目、マリ、リングの真ん中で型を間違えたんだよ。今は目をつぶっても舞えるのに", "ジムの後輩たちがマリを「お姉ちゃん」って呼ぶの～ まだ慣れないや"]}, "rin": {"rev": ["{O}… 負けた試合は3回分析しました。弱点は第3Rです", "前回は作戦を信じすぎました。今回は少し自分を信じてみます"], "final": ["決着の試合… 作戦は3つ用意しました。でも心は、まだ書いてない4つ目を使いたがってます", "もし勝ったら… 一年だけ、みんなに私の誕生日を祝わせてあげます"], "debut": ["このジムでの初試合… 手がいつもより冷たいです。でも、データ上は普通のことです", "いつもリングサイドで分析してばかりでした。今日は自分がその中に立っています"], "lose2": ["2連敗… サンプルが少なすぎます。まだ何も結論は出しません", "昨日の夜はノートを一度も開きませんでした。今日は考えずに戦ってみます"], "hot": ["{W}連勝… 数字がきれいすぎて、少し怖くなってきました", "最近はどの作戦も当たっています… 私一人の力じゃありません。ジムのみんなのおかげです"], "rival": ["黄金虎ジム… 前は彼らのために分析していました。今日は彼らを分析する番です", "あのジムはうちよりデータが多い。でも、一度もそれに耳を傾けたことがないんです"], "vet": ["1年目は何でも記録していました。今は、何を記録しなくていいかわかります", "後輩がよく私のノートを借りたがるんです… 恥ずかしくないページだけ貸しています"]}, "ploy": {"rev": ["{O}… あのとき外したヒザは覚えてる。今回は外さない", "負けは負けだ。復讐に来たんじゃない。正しいやり方で取り返しに来た"], "final": ["こんな大きなリングには何度も立った… でも今回は、自分で選んだジムのシャツで立つ", "ジムの子たちがみんな応援に来てる。手ぶらで帰らせはしない"], "debut": ["シリチャイの名前で出る最初の試合… 不思議だね。ずっと反対側に立ってたから", "この色のサッシュにはまだ慣れない… でも着けると、前よりずっと心が軽い"], "lose2": ["2試合か… 慰めはいらない。やり直せるリングがあればいい", "負けると一人で背負いこむ癖があってね… 今回は少し、あなたにも持ってもらうよ"], "hot": ["{W}連勝… 子どもたちがジムじゅうで私のヒザのまねをして遊んでる", "調子がいいときほど気をつけないと。一番自信がある日が、一番倒れやすい日だ"], "rival": ["黄金虎ジム… あそこの隅々まで知ってる。隠してる隅もね", "元キャプテンが古巣と対決… 客はドラマが見たいんだろう。でも見せるのはムエタイだけだ"], "vet": ["シリチャイに来てもう何年も経つ… 自分を新入りだと思うのは、とっくにやめた", "後輩たちが私に合わせて朝5時に起きるようになってね… 強制はしてないよ、誓って"]}, "fah": {"rev": ["{O}… 別にあんたの顔なんか覚えてないんだから！ …パンチを全部覚えてるだけ", "前回のファーは熱くなりすぎた。今回は伏せて待つ虎になる"], "final": ["大きな試合ったって、これくらい。ファー、緊張なんかしてないし！ …なんでまた手が冷たいのよ", "もし勝ったら… あんたに特別な虎を一匹描いてあげる。今日だけだからね"], "debut": ["このジムの名前で出る最初の試合… ファーには、帰る場所のジムなんて今までなかった", "ふん、客はまだファーのこと知らないでしょ。試合が終わればわかるわよ"], "lose2": ["2連敗… みんなが何を考えてるかわかってる。でもファーはどこにも行かないんだから！", "あんた… まだこのコーナーにいてくれるよね。ファーがまた負けても"], "hot": ["{W}連勝！ だから言ったでしょ、この虎はただ者じゃないって", "最近、虎のタトゥーと写真撮りたいって人がいるの… 別に嬉しくないから！ 立っててあげてるだけ"], "rival": ["気取った金持ちジム… あの金ピカの車がくすむくらい噛みついてやる", "あっちは何でも持ってる。でも、ファーみたいに帰りを待ってくれるジムはない"], "vet": ["前は行く場所がないから戦ってた… 今は帰る場所があるから戦ってる", "後輩がファーは怖いって… 怖くないし！ 虎流に教えてるだけ！"]}};
/* v1.91.235 (Man): title fights get the full wai khru too — belt/Death Match finals, belt defences, province belts on regional trips */
function waiBig(b){return !!((b.dm&&G.dm&&!G.dm.done&&G.dm.r===2)||(b.quest&&b.quest.q==="belt"&&b.quest.defend)||(b.region&&b.region.dest&&!b.region.local&&!b.region.series));}
/* v1.91.374 (Man): "Kati should call her พี่พลอย" — how one girl names another, from the character bible ages.
   Younger → "พี่"+name, except: Kati and Fah are rivals (plain names both ways), everyone calls ใบบัว plainly, Alicia calls Rin plainly (one year apart), Thapthim = Ploy's age. NPCs keep their own name. */
const CALL_AGE={mali:20,prod_B:20,kati:21,fah:22,baibua:22,alicia:23,rin:24,ploy:26,tabtim:26,chaba:27,pailin:31};
const CALL_PLAIN=new Set(["kati>fah","fah>kati","alicia>rin","tabtim>ploy","ploy>tabtim"]);
function callName(me,op){const nm=op&&op.name||"",a=CALL_AGE[me],b=op&&CALL_AGE[op.id];if(a==null||b==null||b<=a||op.id==="baibua"||CALL_PLAIN.has(me+">"+op.id))return nm;return ""+nm;}
function waiCtx(me,op,b){const C=WAI_CTX[me.id];if(!C||!op)return null;const r=me.rec||{},n=(r.w||0)+(r.l||0)+(r.d||0),fm=me.form||[],hard=[],soft=[];
  if((G.losses||[]).some(x=>x.a===me.id&&x.b===op.id))hard.push("rev");const pv=!!(b.region&&b.region.dest&&!b.region.local&&!b.region.series);/* v1.91.620: sixteen provincial belts are not sixteen finals — the big-fight line is one of several there, only the regional cup keeps it every time */if(b.tier==="final"||b.tier==="semi"||(waiBig(b)&&!pv)||(b.region&&b.region.series))hard.push("final");else if(pv)soft.push("final");if(!n)hard.push("debut");if(fm[0]==="L"&&fm[1]==="L")hard.push("lose2");
  if((me.wst||0)>=3)soft.push("hot");if(op.camp==="rival")soft.push("rival");if((G.season||1)>=4)soft.push("vet");
  const k=hard[0]||(soft.length&&Math.random()<.6?soft[Math.floor(Math.random()*soft.length)]:null);b.ctx=hard[0]||(k==="final"?k:null);if(!k||!C[k])return null;
  return vary("ctx_"+k+"_"+me.id,C[k]).replace("{O}",callName(me.id,op)).replace("{W}",String(me.wst||0));}
/* v1.91.231: the right words for the moment — a rematch, a slump, a final, a debut */
const WAI_CHEER_CTX={"kati": {"rev": ["今回は相手の手はもうわかってる。あとは自分を信じるだけだ", "…はい！ 今回は同じパンチは絶対にもらいません！", 1], "lose2": ["あの2試合でお前が決まるわけじゃない。決めるのはこの試合だ", "…はい。この試合で本当のわたしを見せます", 1], "final": ["どんなに大きな試合でも、毎日ジムで戦ってるように戦え", "毎日みたいに… はい！ それが一番得意です", 1], "debut": ["一番強くなくていい。一番楽しめばいい", "一番楽しむ… それなら絶対できます！", 1]}, "mali": {"rev": ["今回はもう笑ってごまかさなくていい。すっきりするまで戦え", "…そうだね～ マリ、すっきりするまで戦う！", 1], "lose2": ["泣いてもいい、笑ってもいい。でもお前の脚はジムで一番速いんだぞ", "…ふふ、マリの脚は本当に誰にも負けたことないもんね～", 1], "final": ["大きいリング＝お前のフットワークがもっと走れる場所", "そうだね～ こんなに広かったら、マリ一晩中踊れちゃう！", 1], "debut": ["お客さんは、お前の最初の笑顔をずっと覚えてるさ", "じゃあマリ、一番きれいに笑うね～", 1]}, "rin": {"rev": ["お前はあのとき負けたお前じゃない。データも同じじゃない", "…その通りです。変数が変わったなら、結果も変わるはずです", 1], "lose2": ["数字を見てるんじゃない。お前を見てる。お前はまだいける", "…その文には単位がありません。でも、信じます", 1], "final": ["どの作戦でもいい。リングの上でお前が選んだ作戦を信じる", "…ありがとうございます。それなら4つ目は書かなくていいですね", 1], "debut": ["リングサイドとリングの上は、一歩しか違わない。踏み出せ", "…一歩。はい、踏み出しました", 1]}, "ploy": {"rev": ["今夜は証明しなくていい。ヒザに語らせろ", "…わかった。今夜はヒザに語らせるよ", 1], "lose2": ["背負ってるものを半分よこせ。それから戦ってこい", "…ありがとう。本当に体が軽くなった", 1], "final": ["このジムのシャツはお前が選んだんだ。意味のあるものにしろ", "…選んだにふさわしく着るよ。誰も後悔させない", 1], "debut": ["リングのこっち側へ、ようこそ", "…ふん、ありがと。こっち側は思ったより温かいね", 1]}, "fah": {"rev": ["伏せて待つ虎は、二度目は外さない", "…そう。今度こそファーは外さない！", 1], "lose2": ["何試合負けても、このコーナーにいる", "だ、誰も聞いてないし！ …でも覚えときなさいよ、言ったからにはやってよね", 1], "final": ["手が冷たくても大丈夫。打てばすぐ温まる", "…ふん、一生に一度くらいはあんたが正しいってことにしといてあげる", 1], "debut": ["おかえり、虎", "…感動なんかしてないから！ …目にほこりが入っただけ", 1]}};
Object.assign(WAI_ASK,{"alicia": ["Manager… say something. Anything. 聞いてるわ", "上がる前に… give me one line. 一言でいいの"], "baibua": ["マネージャー… リングに上がる前に、声を聞かせてほしいです", "バイブアに何か一言… そしたら心が落ち着くんです"], "tabtim": ["マネージャー！ タプティムが燃えるようなこと言ってよ！", "リングに上がる前に… 元気が出る一言、ちょうだい"], "chaba": ["…何か言え", "私は準備できた… あとはあなたの言葉だけ"]});
function cheerFor(me,b){const L=cheerLines(me),X=b.ctx&&(WAI_CHEER_CTX[me.id]||{})[b.ctx];if(!X)return L;const rest=L.filter(x=>!x[2]).slice(0,2);const out=[X,...rest];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function waiKhruScene(b){const me=G.F[b.a],first=!(G.flags&&G.flags.waiSeen);const away=!!(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs);
  const own=waiCtx(me,G.F[b.b],b)||vary("own_"+me.id,WAI_OWN[me.id]||["まずワイクルーをさせてください"]);
  const ram=full=>ramChoices(me).map(k=>{const r=RAM[k];return {t:(r.own?"★ 専用の型 · ":"")+`舞う型：${r.name} — ${r.hint}`,fx:()=>{b.wai=k;me.waiN=(me.waiN||0)+1;ramNewCheck(me);if(WAI_MORP[k])me.morale=Math.min(100,me.morale+WAI_MORP[k]);if(WAI_SCOUT.includes(k)){G.scoutAbs=G.scoutAbs||{};G.scoutAbs[b.b]=gameWeek(G);}},then:full&&r.nar?[{n:"nar",t:r.nar}]:undefined};});
  const ask={n:me.id,f:"happy",l:"fight",t:WAI_ASK[me.id]?vary("ask_"+me.id,WAI_ASK[me.id]):"何か言ってくれませんか"};
  const cheer=cheerFor(me,b).map(([t,rep,best])=>({t,fx:()=>{me.morale=Math.min(100,me.morale+(best?8:3));b.cheer=best?2:1;},then:[{n:me.id,f:best?"flustered":"happy",l:"fight",t:rep}]}));
  if(reFoe(b))return [{n:me.id,f:"happy",l:"fight",t:own,choice:ram(false)},{...ask,choice:cheer}];
  /* v1.91.561 (Man, 27 Dec: "shorten the wai khru before the first fight"): a new camp's very first bout keeps the ritual in three lines and one choice — what to say to her.
     The dance is the first one she carries, with its usual effect; choosing dances comes with the next full wai khru */
  if(b.first&&first&&!away){const k=(ramChoices(me)[0])||"";if(k)ram(false)[0].fx();
    return [{n:"nar",t:`ピー・チャワーが鳴り響く。${me.name}はモンコンを頭に着け、三度ひれ伏し、リング中央でワイクルーを舞う`},
      {n:"coach",t:"ワイクルーは、試合の前に師匠と両親へ感謝を伝えるものだ"},
      {n:me.id,f:"happy",l:"fight",t:own,choice:cheer}];}
  return [{n:"nar",t:vary("wai1",WAI_W1)},
    ...(first&&!away?[{n:"coach",t:"ワイクルーは、師や父母、神聖なものを思う儀式。選手はまずリングを回って「リングを閉じ」、それから舞う"}]:[]),
    {n:"nar",t:vary("wai2_"+me.id,WAI_W2[me.id]||[`${me.name}頭にモンコンをかぶり、二の腕にプラジアットを結び、リング中央で三度拝む`,...WAI_W2G])},
    {n:me.id,f:"happy",l:"fight",t:own},
    {choice:ram(true)},
    ...(away?[{n:"nar",t:"舞が終わる。クルー・デーンは休み中なので、あなたが頭からモンコンを外してあげる"}]:[{n:"nar",t:vary("wai3",WAI_W3)},
    {n:"coach",t:vary("wai4_"+me.id,WAI_W4[me.id]||["行ってこい。ワシはずっとこのコーナーにいる"])}]),
    ask,{choice:cheer}];}
const CHEER={"kati": [["チャイじいちゃんが見てるぞ。誇りに思ってもらえる戦いをしろ", "…はい！ おじいちゃんに空の上まで声援が届くように戦います！", 1], ["勝ったらムーガタ食べに行こう", "あはは、約束ですよ！ いっぱい注文しますから", 0], ["落ち着いて。作戦どおりに", "うん… 作戦どおり、作戦どおり", 0], ["お前のターサオの型、相手は見たことないはずだ", "ですよね！ じゃあ第1Rから見せちゃいます！", 1], ["土曜の子どもたちが応援ボードを持ってきてるよ", "本当ですか！ …今回はわたしの名前、正しく書いてありますよね", 0], ["ここ、このコーナーにいる。どこにも行かない", "…わかってます。わたしもどこにも行きません", 0]], "mali": [["リング中にキックを見せてこい！", "まかせて～ 今夜一番いい音で蹴るね！", 1], ["お母さん、きっと誇りに思ってるよ", "…ありがと。マリ、試合の前に泣いたりしないよ", 0], ["油断するなよ", "わかってるってば～", 0], ["お前のチャイヤーの型、このリングで舞えるやつはいない", "ほんと～？ じゃあマリ、舞と同じくらいきれいに蹴るね！", 1], ["勝ったらカノムクロックが大皿で待ってるぞ", "わっ～ 言われたらお腹すいちゃった。早く勝とう～", 0], ["その笑顔だ。相手は絶対戸惑う", "ふふっ、マリ、相手の集中が切れるまで笑っちゃう～", 0]], "rin": [["自分で分析したデータを信じろ", "…はい。全部頭に入っています。あとは実行するだけです", 1], ["頑張れ、リン！", "ありがとうございます… 頑張ります", 0], ["楽しんでこい", "楽しむ… やってみます", 0], ["お前を信じてる。数字がなくてもわかる", "…その文を裏づけるデータはありません。でも、覚えておきます", 1], ["今夜はあの第2Rとは違う", "…はい。あのときは倒れました。今回は最後まで立っています", 0], ["戻ったら統計を聞かせてくれよ", "了解です。全部のパンチのデータを取ってきます", 0]], "ploy": [["今夜は何も背負わなくていい。楽しんで戦えばいい", "…ありがとう。じゃあ今夜は、自分のために戦うよ", 1], ["ジムの子たちが応援しようと待ってるぞ", "わかってる… がっかりはさせない", 0], ["ひざに気をつけて", "心配いらない。自分のひざのことはよくわかってる", 0], ["勝ったら、お母さんのお茶を飲みに帰ろう", "…いいね。母さん、きっと多めに淹れてある", 1], ["お前のヒザ、今夜は誰も受けきれない", "…そう言われたら、やるしかないね", 0], ["背の高いお姉ちゃん、行けー！", "…誰がその名前教えたの。あとで突き止めるからね", 0]], "fah": [["行け、シリチャイジムの虎！", "ふん！ 言われなくてもわかってる。よく見てなさいよ！", 1], ["今夜はお前が選んだんだ。戦いたいように戦え", "…言われなくてもわかってる。どの試合だってファーが自分で選んでるんだから！", 1], ["落ち着いて、飛び込みすぎるなよ", "熱くなってなんかないし！ …でも気をつけてあげる", 0], ["どこにも行かない。ここで待ってる", "だ、誰も聞いてないし！ …でも、よかった", 0], ["今日の腕の虎、いつもより怖い顔してるな", "ふん、当然でしょ。今日は勝たなきゃいけないってわかってるのよ", 0], ["勝ったらイサーンソーセージ食べに行こう", "10本ね！ あんたのおごり！", 0]], "alicia": [["You got this, princess.", "…Don't call me that. でも… thank you", 1], ["もうカメラはない。戦いたいように戦え", "…I'm a fighter. I choose.", 1], ["ミントとバンドのみんなが見てるぞ", "わかってる。いい話を持って帰ってあげる", 0]], "baibua": [["バイブアならできる", "…はい。バイブア、やってみせます", 1], ["お前の家は誰にも取られない", "…ありがとうございます。バイブア、自分で戦います", 1], ["勝ったらスパでマッサージに行こう", "ふふ… バイブアがマッサージしてあげます", 0]], "tabtim": [["リング中に音が聞こえるくらい蹴ってこい！", "まかせて！ タプティム、思いっきり楽しく蹴るよ！", 1], ["お父さん、きっと見てるぞ", "…本当に見てるのかな。じゃあ思いっきり蹴るよ", 1], ["勝ったらソムタムでお祝いだ", "でっかい臼で作ってね！", 0]], "chaba": [["行け、台風の拳", "…行く", 1], ["兄さんが応援してるぞ", "…わかってる。私が勝つ", 1], ["勝ったらゲーン・タイプラー食べに行こう", "うまいやつ。決まり", 0]]};
/* v1.91.226: three lines per fight from each fighter's pool, always one best */
function cheerLines(f){const P=CHEER[f.id];if(!P)return [["お前ならできる！","はい！",1],["作戦どおりにな","了解",0],["ケガするなよ","です",0]];
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const best=sh(P.filter(x=>x[2])),rest=sh(P.filter(x=>!x[2]));return sh([best[0],...rest.slice(0,2)].filter(Boolean));}
const BIGFIGHT=b=>!!b&&(b.q==="belt"||["final","champ","region","intl","dream","lab"].includes(b.tier)); /* v1.91.362: walk-out music on the pre-fight screen */
/* v1.91.512 (Man: "make x1/x2 differ more"): x2 now runs 2.2× and a new x3 runs 3.5× */
const spdK=()=>({1:1.35,2:2.4,3:3.8})[UI.speed]||1.35; /* v1.91.560 (Man): x1 runs a third quicker; the choice is remembered (flow.js) */
function openFight2(b,done){if(BIGFIGHT(b))try{AU.startMusic("bigfight");}catch(e){}/* v1.91.203 (Man): the iris now closes when the fight starts, not when the pre-fight sheet opens */warmCut(b.a);warmCut(b.b);UI.confirmTowel=false;UI.towelCoach=false;UI.fight={b,done,stage:"pre",plan:b.plan||"balanced",tac:{focus:"auto",pace:"steady",target:(b.tac&&b.tac.target)||"body"},F:null,shown:[],pending:[],timer:null,res:null,caption:null};if(flStraight(b)){beginFight(false);return;}render();if(b.watch)setTimeout(()=>{const U=UI.fight;if(U&&U.b===b&&U.stage==="pre")beginFight(false);},350);} /* v1.91.327: watch-only bouts start by themselves */
// v1.46: side-by-side numbers before the bell (opponent hidden until scouted)
/* v1.91.0: the fighter's style and the wheel, on her profile — the main heroines can change it with the school line they build */
/* v1.91.5 hot-form title badge (win HOT_AT in a row) */
function hotBadge(f,sm){if(typeof hotForm!=="function"||!hotForm(f))return "";const T=hotTitle(f);return `<span class="pill hotb${sm?" sm":""}" title="${esc(T.desc)}">🔥 ${esc(T.name)}</span>`;}
function hotStreakLine(f){if(!f||f.camp!=="player")return "";const w=f.wst||0;if(hotForm(f)){const T=hotTitle(f);return `<p class="meta hotl">🔥 二つ名 <b>${esc(T.name)}</b> · 連勝 ${w}試合 · ${esc(T.desc)} · 負けか引き分けで二つ名は消える</p>`;}
  return w>=2?`<p class="meta hotl">連勝 ${w}試合 · あと ${HOT_AT-w}試合で二つ名</p>`:"";}
/* v1.91.514 (Man: "show the style clearly, with a ? saying it changes with how the player levels skills"): a coloured style badge, a help sheet,
   and for the main heroines each school line's points → the style it gives, and how many more points switch to it.
   Points = skill ranks in that line + 1 for each of its skills carried into the ring (same count fightStyle uses); a tie keeps the home line. */
function styleLines(f){if(!HOME_STYLE[f.id])return null;const sc=lineScores(f),h=HOME_LINE[f.id],L=heroLine(f),nm=SK_LINES[f.id]||SK_LINES[REQ_ALIAS[f.id]]||["系統1","系統2","系統3"];
  return [0,1,2,3,4,5].filter(i=>sc[i]>=0).map(i=>{const x=i>2,need=i===L?0:x?Math.max(sc[i]?0:1,Math.max(sc[0],sc[1],sc[2])-sc[i]):Math.max(0,...[0,1,2].filter(j=>j!==i).map(j=>sc[j]+(j===h||(i!==h&&j<i)?1:0)-sc[i]));
    return {i,name:skShort(x?SK_SHARED[i-3]:nm[i]),pts:sc[i],st:lineStyle(f,i),cur:i===L,home:i===h,own:lineStyle(f,i)===ownOf(f.id),need,x};});}
const styNeed=x=>x.cur?"使用中":x.need?`あと${x.need}pt`:"すぐ変更できる";
const styAt=(f,li)=>(styleLines(f)||[]).find(x=>x.i===li);
function styleBadge(f,q){const st=fightStyle(f);return `<span class="stybadge st-${st}" title="ファイトスタイル">${FSTYLE[st]}</span>${q?`<button class="gq" data-act="stylehelp" data-id="${f.id}" aria-label="スタイルはどう変わる？">?</button>`:""}`;}
function styleLinesHTML(f){const L=styleLines(f);if(!L)return "";const mx=Math.max(1,...L.map(x=>x.pts));
  return `<div class="stylines">${L.map(x=>`<div class="styl${x.cur?" cur":""}"><span class="styln">${esc(x.name)}${x.own?" <small>（本来の型）</small>":""}</span><span class="stylb"><i style="width:${Math.round(x.pts/mx*100)}%"></i><b>${x.pts}</b></span><span class="stybadge sm st-${x.st}">${FSTYLE[x.st]}</span><small class="styln2">${styNeed(x)}</small></div>`).join("")}</div>`;}
/* v1.91.517 (Man: "? should open a small pop-up: where the style comes from, what it does, who it beats and loses to, and a button to the full guide") */
function styleHelpHTML(id){const f=G.F[id];if(!f)return "";const st=fightStyle(f),L=styleLines(f),bd=k=>`<span class="stybadge sm st-${k}">${FSTYLE[k]}</span>`,win=FSTYLE_BEATS[st]||[],lose=Object.keys(FSTYLE_BEATS).filter(k=>FSTYLE_BEATS[k].includes(st));
  return `<h2>${styleBadge(f)} ${esc(f.name)}</h2>
   <p>${L?`5つの型すべてに育てられる。どの系統に振るかで決まる`:f.camp==="player"?"スタイルは<b>一番強い武器</b>で決まります":"固有のスタイル。変わりません"}</p>
   ${L?`<div class="ownb"><b><i class="q-own">本来の型</i> ${bd(ownOf(f.id))}${OWN_FX[f.id]?` ${OWN_FX[f.id].n}`:""}</b><small>${OWN_FX[f.id]?`${OWN_FX[f.id].d} · `:""}秘めた力 +${Math.round((STY_OWN-1)*100)}%</small></div>`:""}
   <div class="shw"><span>有利</span><i>${win.map(bd).join("")}</i><small>攻撃が当たりやすい</small><span>苦手</span><i>${lose.map(bd).join("")}</i><small>攻撃を受けやすい</small></div>
   ${L?`<div class="shl"><b>スタイルを変えるには</b>${L.filter(x=>!x.cur).map(x=>`<span>${esc(x.name)} ${styNeed(x)} ${bd(x.st)}</span>`).join("")}</div>`:""}
   <button class="btn shg" data-act="guide" data-v="style">ガイドを全部読む</button>`;}
/* v1.91.514 (Man: "mostly just the style badge; details only in the ? sheet, and the ? only on the profile") */
function styleCardHTML(f){return `<div class="stycard"><span class="meta">ファイトスタイル</span> ${styleBadge(f)}</div>`;}
function preCompare(me,op,b){const R=oppRead(op),v=verdictOf(adviseCached(me.id,op.id,b.rounds||3).bestRate,me,op);
  /* v1.91.10 (Man): regional opponents show their real strength — ring craft (vet) on top of the 20 stat ceiling, the part past 20 in gold.
     Main-game NPCs stay as before: your own skill edge is hidden there too, so adding only theirs would mislead */
  const oX=(op.rg||op.nl||op.camp==="region")?(op.vet||0):0;
  const rows=CMP_ROWS.map(([n,g],i)=>{const x=g(me.a),y=R.v[i];return R.lv===2?{n,x,y:y+oX}:{n,x,lo:y[0]+oX,hi:y[1]+oX};});
  const S=Math.max(20,...rows.map(r=>Math.ceil(Math.max(r.x,r.y!=null?r.y:r.hi))));
  const bar=(cls,val,on)=>`<i class="pb ${cls}${val>20.05?" ov":""}" style="--v:${on?clamp(val/S*100,0,100):0}%;--g:${clamp(20/Math.max(val,.1)*100,0,100)}%"></i>`;
  const note=R.lv===0?"映像未確認 · 名声からのざっくりした見立て":R.lv===1?(R.k==="tape"?`古い映像 ${R.ago}週前 · 見直せば詳しくわかる`:`前回の試合から ${R.ago}週前 · もう変わっているかも`):R.ago>=3?`映像から ${R.ago}週前 · もう強くなっているかも`:"";
  return `<div class="pcmp lv${R.lv}"><div class="pcmp-h"><span class="pill dtag ${v.c}">${v.t}</span>${note?`<small class="mutt">${note}</small>`:""}</div>${rows.map(r=>{
    if(r.y!=null)return `<div class="pcr"><b class="num ${r.x>r.y+.4?"goldt":""}">${r.x.toFixed(1)}</b>${bar("l",r.x,1)}<span>${r.n}</span>${bar("r",r.y,1)}<b class="num ${r.y>r.x+.4?"redt":""}">${r.y.toFixed(1)}</b></div>`;
    return `<div class="pcr"><b class="num ${r.x>r.hi?"goldt":""}">${r.x.toFixed(1)}</b>${bar("l",r.x,1)}<span>${r.n}</span>${bar("r est",(r.lo+r.hi)/2,1)}<b class="num rng ${r.lo>r.x?"redt":""}">${r.lo}–${r.hi}</b></div>`;}).join("")}</div>`;}
/* v1.91.178 juice: a pale "ghost" of the lost HP hangs on the bar for a beat, then drains to the new value — you see how big the blow was.
   The fight screen re-renders every beat, so the animation resumes from its elapsed time (negative delay) instead of restarting. */
function hpGhost(cls,hp){const U=UI.fight;if(!U||!U.F)return "";const G0=U.hpG=U.hpG||{},g=G0[cls],v=clamp(hp,0,100),now=performance.now();
  if(!g){G0[cls]={from:v,to:v,t:0};return "";}
  if(Math.abs(g.to-v)>.4){G0[cls]={from:v<g.to?Math.max(g.to,ghostNow(g,now)):v,to:v,t:now};}
  const c=G0[cls],el=now-c.t;if(c.from<=c.to+.4||el>1100)return "";
  return `<b class="hpg" style="--g:${c.from.toFixed(1)}%;--v:${c.to.toFixed(1)}%;animation-delay:-${Math.round(el)}ms"></b>`;}
function ghostNow(g,now){const el=now-g.t;if(el<350)return g.from;if(el>1000)return g.to;return g.from+(g.to-g.from)*(el-350)/650;}
/* v1.91.178 juice: "ROUND n · FIGHT!" slams in at the bell */
function roundBanner(U,F){const r=U.rban;if(!r)return "";const el=performance.now()-r.t;if(el>1500)return "";
  return `<div class="rban" style="animation-delay:-${Math.round(el)}ms" aria-hidden="true">${r.last?`<small>判定ラウンド</small>`:""}<b>第${r.n}ラウンド</b><i>ファイト！</i></div>`;}
/* v1.91.178 juice: money in → coins pop from the middle of the screen, fly into the cash readout with a climbing blip, and the number rolls up */
function cashJuice(){if(typeof document==="undefined"||!G)return;const el=document.querySelector(".cashbtn b.num");const prev=UI.cashG===G?UI.cashSeen:null;UI.cashSeen=G.cash;UI.cashG=G;
  if(el&&prev!=null&&G.cash<prev&&!UI.fight&&typeof cashSpent==="function"){cashSpent(el,prev);return;}
  if(!el||prev==null||G.cash<=prev||UI.fight)return;const gain=G.cash-prev;if(gain<50)return;
  const reduce=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const O=UI.cashFrom;UI.cashFrom=null;const r=el.getBoundingClientRect(),n=O?O.n:Math.max(4,Math.min(12,Math.round(Math.log10(gain)*3))),T=reduce?0:900; /* v1.91.561: a tapped reward says where its coins come from */
  if(!reduce)for(let i=0;i<n;i++){const c=document.createElement("i");c.className="flycoin";document.body.appendChild(c);
    const sx=O?O.x+(Math.random()-.5)*150:innerWidth*(.42+Math.random()*.16),sy=O?O.y:innerHeight*(.5+Math.random()*.1),px=sx+(Math.random()-.5)*160,py=sy-60-Math.random()*90;
    const tx=r.left+r.width*.6,ty=r.top+r.height*.5,d=i*55;
    const a=c.animate([{transform:`translate(${sx}px,${sy}px) scale(.4)`,opacity:0},{transform:`translate(${px}px,${py}px) scale(1.1)`,opacity:1,offset:.35},{transform:`translate(${tx}px,${ty}px) scale(.55)`,opacity:1}],{duration:760,delay:d,easing:"cubic-bezier(.5,0,.75,.2)",fill:"both"});
    a.onfinish=()=>{c.remove();AU.coin&&AU.coin(i);const b=document.querySelector(".cashbtn");if(b){b.classList.remove("cbump");void b.offsetWidth;b.classList.add("cbump");}};}
  const t0=performance.now()+(reduce?0:420),dur=reduce?1:T;el.textContent=fmt(prev);
  const tok=UI.cashTok=(UI.cashTok||0)+1;const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/dur));const e2=document.querySelector(".cashbtn b.num");if(!e2||UI.cashTok!==tok)return;const v=Math.round(prev+gain*(1-Math.pow(1-k,3)));
    const w=e2.querySelector(".cashwarn");e2.firstChild&&e2.firstChild.nodeType===3?e2.firstChild.nodeValue=fmt(v):e2.textContent=fmt(v);if(w&&!e2.contains(w))e2.appendChild(w);if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
/* v1.91.180 game juice 2 */
const JUICE_RM=()=>typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function buzz(p){try{if(navigator.vibrate&&!JUICE_RM())navigator.vibrate(p);}catch(_){}}
/* typewriter: a new line in a scene types itself out a grapheme at a time with a soft tick; the first tap finishes the line, the next tap moves on */
function vnType(){const el=document.querySelector(".vn .vbox .txt");const S=UI.scene;if(!el||!S||!S.cur)return;const full=el.textContent;
  if(UI.twKey===S.cur&&UI.twDone){return;}
  if(UI.twKey!==S.cur){UI.twKey=S.cur;UI.twDone=JUICE_RM()||!full;UI.twT0=performance.now();}
  if(UI.twDone)return;const seg=typeof Intl!=="undefined"&&Intl.Segmenter?[...new Intl.Segmenter("th",{granularity:"grapheme"}).segment(full)].map(x=>x.segment):[...full];
  const cps=(SETTINGS.textSpeed==="fast"?120:70)*(S.cur.lt?.5:1); /* v1.91.482: 45 → 70 a second, so one tap per line is enough more often */el.style.minHeight=el.offsetHeight+"px";
  const nx=document.querySelector(".vn .nextc");if(nx)nx.style.visibility="hidden";
  let last=-1;const step=t=>{if(UI.twKey!==S.cur||!el.isConnected)return;const n=Math.min(seg.length,Math.floor((t-UI.twT0)/1000*cps));
    if(n!==last){el.textContent=seg.slice(0,n).join("");if(n%3===0&&n>last&&n<seg.length&&AU.tick)AU.tick();last=n;}
    if(n>=seg.length){UI.twDone=true;el.textContent=full;if(nx)nx.style.visibility="";return;}requestAnimationFrame(step);};requestAnimationFrame(step);}
/* victory: count the purse and EXP up, rain confetti; the iris closes in on the ring as a fight opens */
function winJuice(){const U=UI.fight;if(!U||U.stage!=="done"||U.wj)return;const box=document.querySelector(".fight .result");if(!box)return;U.wj=1;
  const win=U.F&&U.F.result&&U.F.result.win==="A";if(!win||JUICE_RM())return;buzz([30,40,30]);AU.cheer&&AU.cheer(1);
  box.querySelectorAll("[data-count]").forEach(e=>{const to=+e.dataset.count,t0=performance.now()+250,d=900;const f=t=>{const k=Math.max(0,Math.min(1,(t-t0)/d));e.textContent=fmt(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(f);else{e.classList.add("cbump2");}};requestAnimationFrame(f);});
  const cv=document.createElement("canvas");cv.className="confetti";document.body.appendChild(cv);const W=cv.width=innerWidth,H=cv.height=innerHeight,x=cv.getContext("2d");if(!x){cv.remove();return;} /* some iPhones run out of canvas memory */
  const C=["#ffd34a","#ff4d6d","#4dd2ff","#8dff7a","#ffffff","#c77dff"],P=Array.from({length:110},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*14,vy:-8-Math.random()*10,r:Math.random()*6.3,vr:(Math.random()-.5)*.4,c:C[Math.random()*C.length|0],w:5+Math.random()*5}));
  const t0=performance.now();const fr=t=>{const e=t-t0;x.clearRect(0,0,W,H);for(const p of P){p.vy+=.35;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.globalAlpha=Math.max(0,1-e/2600);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);x.restore();}
    if(e<2600)requestAnimationFrame(fr);else cv.remove();};requestAnimationFrame(fr);}
/* v1.91.259 (Man): the black circle flashed before it started and closed over the fight screen that was already open.
   Now a ring-shaped mask (no CSS custom property, so the first frame is already transparent) closes over the old screen,
   the fight opens while it is shut, then it opens. fromBlack: after a scene, start shut and only open. */
function irisIn(cb,fromBlack){if(JUICE_RM()||typeof document==="undefined"){if(cb)cb();return;}if(UI._iris){return;}UI._iris=1;
  const d=document.createElement("div");d.className="iris"+(fromBlack?" open":"");d.innerHTML="<i></i>";document.body.appendChild(d);
  if(fromBlack){if(cb)cb();setTimeout(()=>{d.remove();UI._iris=0;},560);return;}
  setTimeout(()=>{if(cb)cb();},400);setTimeout(()=>{d.remove();UI._iris=0;},900);}
/* v1.91.555 (Man: "check the other languages on the fight screen"): in Latin letters and kana the camp surname of a circuit fighter ran off a phone; the header and the one-line caption use her first name there (Thai and Chinese fit as they are) */
const fShort=f=>(CUR_LANG==="en"||CUR_LANG==="ja")&&innerWidth<=760&&/^n[AB]\d+$/.test(f.id)?f.name.split(/[ ・]/)[0]:f.name;
/* a call too long for one line on a phone goes to two small lines, about as tall as the one-line strip, instead of losing its last words */
let capCtx=null;const capTwo=cap=>{if(!cap||innerWidth>760)return "";try{const w=document.querySelector(".stagewrap"),box=(w&&w.clientWidth||innerWidth-28)-38,b=cap.heat===4?16:cap.heat===3?15:14,cs=getComputedStyle(document.documentElement).getPropertyValue("--f-display")||getComputedStyle(document.body).fontFamily;
  capCtx=capCtx||document.createElement("canvas").getContext("2d");capCtx.font=`700 ${b}px ${cs}`;return capCtx.measureText(capShort(cap.text)).width>box?" two":"";}catch(e){return "";}};
const capShort=t=>{const F=UI.fight&&UI.fight.F;if(F)for(const x of [F.A,F.B])if(x&&x.f){const s=fShort(x.f);if(s!==x.f.name)t=String(t).split(x.f.name).join(s);}return t;};
function fightHTML(){const U=UI.fight,b=U.b,me=G.F[b.a],op=G.F[b.b],F=U.F;
  const last=U.shown.filter(x=>x.ha!=null).slice(-1)[0];const sv=(s,k)=>F?(last?last[k]:s):100;
  const side=(f,cls,hp,sta)=>`<div class="fside ${cls}"><div class="fn${f.facePic?" fp":""}">${f.canon||f.id==="pailin"||f.pvo?`<img class="face sm${f.pvo?" shd":""}" src="${faceSrc(f.pvo?f.sprite:f.id,"happy")}" alt="">`:f.facePic?`<img class="face sm${/^npc_/.test(f.facePic)?"":" shd"}" src="${ASSET}${f.facePic}_face.webp" alt="" onerror="this.remove()">`:""}<b>${esc(fShort(f))}</b><span class="meta">Lv.${lvSeen(f)}</span>${U.stage==="pre"?"":hotBadge(f,1)}${cls==="b"&&typeof finFoeMark==="function"?finFoeMark():""}</div>
    <div class="meter">${hpGhost(cls,hp)}<i style="--v:${clamp(hp,0,100)}%;--bc:${hp>50?"var(--green)":hp>25?"var(--warn)":"var(--red)"}"></i></div><div class="meter thin"><i style="--v:${clamp(sta,0,100)}%;--bc:var(--gold)"></i></div>${f.own?`<small class="fown">${esc(f.own)}</small>`:""}</div>`;
  const hpN=(S,v)=>S&&S.f.hpX?v*100/(S.hp0||100):v; /* v1.90.13: a boss with extra hp shows her bar as a share of her own max */
  const hpA=F?hpN(F.A,sv(F.A.hp,"ha")):100,hpB=F?hpN(F.B,sv(F.B.hp,"hb")):100,stA=F?sv(F.A.sta,"sa"):100,stB=F?sv(F.B.sta,"sb"):100;
  let mid="";
  if(U.stage==="pre"){const c=condition(me);const P=personaOf(op);
    mid=`<div class="pre px">${POSTER(b)?posterHTML(b,false)+weighHTML(b):""}<div class="vsrow"><div class="vsc">${op.own?pvSp(me.id):faceImg(me)}<b>${esc(me.name)}</b>${hotBadge(me,1)}<span class="meta">${styName(me)}</span></div><span class="vs">VS</span><div class="vsc">${op.own?pvSp(op.id,1):faceImg(op)}<b>${esc(op.name)}</b>${op.own?`<small class="fown">${esc(op.own)}</small>`:""}${hotBadge(op,1)}<span class="meta">${styName(op)}${op.own?"":` · ${rec(op)}`}</span></div></div>${styMatchHTML(me,op)}${typeof epPreHTML==="function"?epPreHTML(b):""}
     ${P?`<p class="quote">“${esc(P.line)}”</p>`:""}${h2hText(op)?`<p class="meta goldt center">${h2hText(op)}</p>`:""}${op.id==="ploy"&&(op.aura||0)>=.1&&(op.rec?.l||0)===0?`<p class="meta redt center">👑 無敗の天才 · 今年はまだ誰も彼女を倒せていない。誰よりも試合が読める</p>`:""}
     <div class="prebox"><div><small>作戦</small><b>${PLANS[U.plan].name}</b></div><div><small>目標</small><b>${TGT[U.tac.target]}</b></div><div><small>準備</small><b class="num">${c}</b></div></div><p class="meta center pl-plan"><b>${PLANS[U.plan].name}</b>: ${esc(PLANS[U.plan].desc)}<br><b>${TGT[U.tac.target]}</b>: ${PL_TGT[U.tac.target]||""}</p>
     ${me.fatigue>25?`<p class="meta center warnt">疲労 ${Math.round(me.fatigue)} · リングに上がる体力 ${Math.round(clamp(100-me.fatigue*.4,40,100))}%、いつもより早くバテる</p>`:""}
     ${preCompare(me,op,b)}
     <p class="meta center">${typeof rgfPre==="function"?rgfPre(b):""}${peakForm(me)?"<b class=\"goldt\">✨ ピークの調子</b> · ":""}${me.prepBonus?"作戦練習済み · ":""}${me.injury?"ケガをしている！ · ":""}${b.dm?"試合前に作戦を設定済み ✓":(G&&G.casual?"試合の前に練習画面で作戦を変えられる":"次からは試合日の前に 試合 ▸ 試合プラン で決められる")}</p>
     ${(()=>{const nl=b.region&&b.region.nlfinal;if(!nl||typeof RG_FPREP==="undefined")return "";/* v1.91.72 (Man): the underground bouts add three ways to meet the other martial arts, picked per bout */
       return `<div class="fprep3"><h4>オープンルールへの対策 · 1つ選ぶ</h4>${Object.entries(RG_FPREP).map(([k,P])=>`<button class="btn ${b.gprep===k?"gold":""}" data-act="rgfp" data-v="${k}" aria-pressed="${b.gprep===k}"><b>${esc(P.n)}</b><small>${esc(P.d)}</small></button>`).join("")}</div>`;})()}
     <div class="ctrl">${me.injury?`<button class="btn" data-act="withdraw">棄権</button>`:""}${b.region&&b.region.nlfinal?`<button class="btn" data-act="rgfswap">選手交代</button>`:""}<button class="btn primary big" data-act="fstart" ${b.region&&b.region.nlfinal&&!b.gprep?"disabled":""}>${b.region&&b.region.nlfinal&&!b.gprep?"まず対策を選ぶ":"ファイト！ ▸"}</button></div></div>`;}
  else{const cap=U.caption;
    const xfx=typeof xmasWear==="function"&&[G.F[U.b.a],G.F[U.b.b]].some(x=>xmasWear(x)); /* v1.91.288: snow + fireworks over the ring when a Santa outfit is in the fight */
    mid=`<div class="stagewrap px${F&&!F.over&&hpA<=25?" lowhp":""}${xfx?" xmasfx":""}"${xfx?` style="--xt:-${(performance.now()/1000%12).toFixed(2)}s"`:""}><canvas id="fstage" width="960" height="540" aria-label="ムエタイのリング"></canvas>${roundBanner(U,F)}
      ${F.round&&U.stage!=="playing"?`<div class="rnd">R ${F.round}/${F.rounds}</div>`:""}
      ${U.stage==="done"&&U.bubble?`<div class="obub ${U.F.result.win==="B"?"taunt":"sulk"}" role="note"><b>${esc(U.F.B.name)}</b>${esc(U.bubble)}</div>`:""}
      ${U.stage==="corner"?"":`<div class="caption ov ${cap?cap.side:""} ${cap&&cap.heat?"heat"+cap.heat:""}${capTwo(cap)}" aria-live="polite">${cap?esc(capShort(cap.text)):"…"}</div>`}</div>
     ${U.cutin?(U.cutin.fin&&typeof finCutHTML==="function"?finCutHTML(U.cutin):U.cutin.skill?`<div class="cutin sk ${U.cutin.kind} ${U.cutin.side}" aria-live="assertive" style="animation-delay:-${Math.max(0,Math.round(performance.now()-(U.cutin.t||0)))}ms"><div class="cut-band">${cutPic(U.cutin.id)}</div><b>${esc(U.cutin.skill)}</b><span>${esc(U.cutin.name)} · ${U.cutin.kind==="atk"?`${WNAME[U.cutin.w]}しばらく正確さと威力がアップ`:U.cutin.kind==="def"?"しばらく回避とカウンターがアップ":"体力回復"}</span></div>`:`<div class="cutin ${U.cutin.side}" aria-live="assertive" style="animation-delay:-${Math.max(0,Math.round(performance.now()-(U.cutin.t||0)))}ms"><div class="cut-band">${cutPic(U.cutin.id)}</div><b>闘魂モード！</b><span>${esc(U.cutin.name)} の目つきが変わる · カウンターが強くなり、クリティカルが出やすい</span></div>`):""}
     ${U.stage==="corner"?"":liveStats()}`;
    // v1.21: one compact row — speed, then the 3 carried skills
    if(U.stage==="playing")mid+=`<div class="fctl2">${autoOK(U)?'<div class="fsr">':""}<div class="seg sm">${[["1","x1"],["2","x2"],["3","x3"]].map(([v,t])=>`<button data-act="fspeed" data-v="${v}" aria-pressed="${String(UI.speed)===v}" aria-label="速さ ${t}">${t}</button>`).join("")}${flEndOk(U)?`<button class="flendb" data-act="flend" aria-label="試合をすぐ終わらせる">結果へ</button>`:""}</div>${autoOK(U)?autoBtn(U)+"</div>":""}${U.tape?`<button class="btn sm" data-act="fskip">ラウンド終了まで飛ばす ▸</button><button class="btn sm ghost" data-act="tapeend">テープを閉じる</button>`:U.brawl?`<span class="meta skhint">リングサイドで観戦中 · 両者が自分で戦っている</span>`:skillBarHTML()}</div>`; /* v1.89.3: speed and skills share one row right under the live stats again (as before v1.83 pinned them to the bottom) */
    if(U.stage==="corner")mid+=cornerHTML(F);
    if(U.stage==="talk")mid+=U.b.think?thinkHTML():brawlTalkHTML();
    if(U.tape&&/^t(pre|break|done)$/.test(U.stage))mid+=tapePanelHTML();
    if(U.stage==="done")mid+=U.brawl?brawlDoneHTML():resultHTML();
    if(U.stage!=="done"||U.brawl)mid+=`<details class="logd" ${UI.logOpen?"open":""} ontoggle="UI.logOpen=this.open"><summary>試合の全記録</summary><div class="flog">${U.shown.map(l=>l.rd?`<div class="rd">${l.rd}</div>`:`<div class="${l.s}">${esc(l.t||"")}</div>`).join("")}</div></details>`;}
  const tw=UI.confirmTowel?`<div class="tconfirm" role="alertdialog"><div class="px">${UI.towelCoach?`<div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${esc(me.name)}ひどいダメージ。体力は残り ${Math.max(1,Math.round(U.F.A.hp))}。このまま戦ってKOされたら、何週間も休むことになる。タオルを投げる？</span></div>`:""}<h3>🏳️ タオルを投げる？</h3><p>この試合はすぐ負けになる。でも選手がこれ以上ひどくケガすることはない（士気は下がる）</p><div class="ctrl"><button class="btn" data-act="towelno">続ける</button><button class="btn primary" data-act="towelyes">降参する</button></div></div></div>`:"";
  return `${tw}${fpopHTML()}<div class="fight pxscroll ${U.stage==="corner"?"incorner":U.stage==="done"?"isdone":U.stage==="pre"?"":"inring"}" data-sk="fight" role="dialog" aria-label="試合"><div class="fight-in"><div class="fhead">${side(me,"a",hpA,stA)}<div class="vsmid"><b>${b.brawl?"リングで決着をつける":b.region&&b.region.nlfinal?`地下ファイト · 第${NL_ORDER.indexOf(b.region.nlfinal)+1}試合`:(b.title||(b.tierName||TIER[b.tier].name))}</b>${U.F&&U.F.round&&U.stage==="playing"?(()=>{const s=Math.max(0,Math.round(180*(1-Math.min(U.F.ex||0,EX_PER_ROUND)/EX_PER_ROUND)));return `<span class="meta">R ${U.F.round}/${b.rounds}</span><span class="rclock num">${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}</span><i class="rcbar" style="--v:${Math.round(s/1.8)}%"></i>`;})():`<span class="meta">${b.rounds}R</span>`}</div>${side(op,"b",hpB,stB)}</div>${mid}</div></div>`;}
/* street fights and gang bouts have no judges, so no points either */
const ptStreet=F=>F.A.f.camp==="quest"||F.B.f.camp==="quest";
function liveStats(){const U=UI.fight,F=U.F;if(!F)return "";let la=0,lb=0;
  for(const e of U.shown){if(!e.ev)continue;const sd=sideOf(e,F);if(e.ev==="hit"||e.ev==="counter"){if(sd==="A")la++;else lb++;}}
  const ctl=la+lb?Math.round(la/(la+lb)*100):50;
  if(U.stage==="playing"&&!U.tape&&!U.brawl&&!ptStreet(F)){let i=U.shown.length-1;while(i>=0&&!U.shown[i].bell&&!U.shown[i].pt)i--;const p=(i>=0&&U.shown[i].pt)||[0,0],a=ptN(p[0]),b=ptN(p[1]),df=p[0]-p[1];
    const cA=F.cards.reduce((x,c)=>x+c[0],0),cB=F.cards.reduce((x,c)=>x+c[1],0),who=(df>.4?F.A.name:df<-.4?F.B.name:"").split(" ")[0],hint=(G.flags&&G.flags.ptN||0)<=3&&F.round===1;
    return `<div class="live px pts"><b class="num ptA">${a}</b><span class="ptm"><em>${who?(a===b?`${esc(who)}がわずかにリード`:`${esc(who)}がこのラウンドをリード`):"このラウンドは互角"}</em><span class="ctlbar" style="--v:${a+b?Math.round(a/(a+b)*100):50}%"><i></i></span></span><b class="num ptB">${b}</b>
      <small>${hint?"ラウンド終了時、得点が多い方がその回を取る。KOしなくても勝てる":`${F.cards.length?`前ラウンドまで ${cA}–${cB} · `:""}命中 ${la}–${lb} · 相手の脚：${F.B.legs>25?"かなり重い":F.B.legs>12?"重くなってきた":"ふつう"}`}</small></div>`;}
  return `<div class="live px"><span>命中 <b class="num">${la}</b> – <b class="num">${lb}</b></span><span class="ctlbar" style="--v:${ctl}%"><i></i></span><span>支配 <b class="num">${ctl}%</b></span><span>相手の脚 ${F.B.legs>25?"かなり重い":F.B.legs>12?"重くなってきた":"ふつう"}</span></div>`;}
// v1.10 corner: tiny care puzzle + pick an order, then confirm
const CARD_FACE={1.4:["star","完全回復！"],1:["water","普通に回復"],.6:["thumb","まずまず"],"-0.3":["cramp","足がつった！"]};
const careSum=C=>C.gain?`体力 ${C.gain.hp>=0?"+":""}${C.gain.hp} · ${C.gain.sta?`スタミナ ${C.gain.sta>0?"+":""}${C.gain.sta}`:C.q>0?"スタミナはもう満タン":"スタミナが戻らない"}`:"";
/* five cards: shown face up, flipped, shuffled around, then the player picks one */
function careCardHTML(A,C){const ph=C.phase;const msg=C.done?`${esc(CARD_FACE[String(C.q)][1])} · ${careSum(C)}`:ph==="show"?"カードを覚えて…":ph==="pick"?"カードを1枚選ぶ":"シャッフル中…";
  return `<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>${msg}</span></div>
  <div class="cshuf ${ph==="shuffle"?"spin":""}">${C.deck.map((q,k)=>{const F=CARD_FACE[String(q)],up=ph==="show"||C.done,mine=C.flip===k;
    return `<button class="cshc ${up?"up":""} ${mine?"picked":""} ${C.done&&!mine?"dim":""}" data-k="${k}" data-act="ccard" data-v="${k}" style="left:${C.pos[k]*20}%" ${ph!=="pick"||C.done?"disabled":""}><span class="cb">${PIX.cback}</span><span class="cf">${PIX[F[0]]}<small>${esc(F[1])}</small></span></button>`;}).join("")}</div></div>`;}
function cardSeq(C){const live=()=>UI.fight&&UI.fight.care===C;const q=s=>document.querySelector(s);
  setTimeout(()=>{if(!live())return;C.phase="hide";document.querySelectorAll(".cshc").forEach(e=>e.classList.remove("up"));const m=q(".care .need span");if(m)m.textContent="シャッフル中…";AU.sfx("ui");
    setTimeout(()=>{if(!live())return;C.phase="shuffle";const box=q(".cshuf");if(box)box.classList.add("spin");let n=0;
      const swap=()=>{if(!live())return;if(n++>=6){C.phase="pick";render();return;}let a=Math.floor(Math.random()*5),b=(a+1+Math.floor(Math.random()*4))%5;
        const ka=C.pos.indexOf(a),kb=C.pos.indexOf(b);C.pos[ka]=b;C.pos[kb]=a;for(const k of [ka,kb]){const e=q(`.cshc[data-k="${k}"]`);if(e)e.style.left=(C.pos[k]*20)+"%";}AU.sfx("miss");setTimeout(swap,320);};swap();},500);},2300);}
/* oil massage, two steps: slide the bottle all the way to pour the boxing oil, then tap the button as fast as you can before time runs out */
function careOilHTML(A,C){const left=C.done?0:C.t0?Math.max(0,Math.ceil(C.secs-(performance.now()-C.t0)/1000)):C.secs;const pour=C.phase==="pour";
  return `<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>${C.done?`マッサージ ${C.taps}回 · ${careSum(C)}`:pour?"瓶を右へドラッグしてムエタイオイルを垂らす":"時間切れになる前に連打でマッサージ！"}</span><div class="cslots"><span class="cslot oilcombo"><b class="num">${C.taps}</b></span><span class="cslot oiltime"><b class="num">${left}</b><small>秒</small></span></div></div>
  ${pour?`<div class="oiltrack" data-oil="1"><span class="oilhint">▸ ▸ ▸</span><i class="oilend r">${PIX.water}</i><button class="oilknob" aria-label="ドラッグしてムエタイオイルを垂らす">${PIX.rub}</button></div>`
   :`<div class="carebtns one"><button class="oilrub ${C.done?"":"go"}" data-act="coil" ${C.done?"disabled":""}>${PIX.oilhand}<small>${C.done?`マッサージ ${C.taps}回`:"もみもみ！"}</small></button></div>`}</div>`;}
/* apply a corner result and remember how much it gave back, for the summary line */
function careApply(U,C){const A=U.F.A,s0=A.sta,p0=staPts(A),h0=A.hp;applyCare(U.F,C.q);setTimeout(()=>staPop(Math.round(staPts(A)-p0)),60);C.gain={sta:Math.round(staPts(A)-p0),hp:Math.round(A.hp-h0)};if(C.q>=1)U.careOK=(U.careOK||0)+1;}
function oilFinish(){const U=UI.fight,C=U&&U.care;if(!C||C.mode!=="oil"||C.done)return;C.done=true;const target=C.secs*2.6;C.q=Math.max(.15,Math.min(1.3,C.taps/target));careApply(U,C);AU.sfx(C.q>=1?"level":"ui");render();}
function oilTick(){const U=UI.fight,C=U&&U.care;if(!C||C.mode!=="oil"||C.done||!C.t0)return;const left=Math.max(0,Math.ceil(C.secs-(performance.now()-C.t0)/1000));const el=document.querySelector(".oiltime b");if(el)el.textContent=left;if(left<=0){oilFinish();return;}setTimeout(oilTick,150);}
function oilPoured(C){C.phase="rub";C.t0=performance.now();AU.sfx("plan");render();setTimeout(oilTick,150);}
(function(){let drag=null;
  const pos=e=>{const t=document.querySelector(".oiltrack");if(!t)return null;const r=t.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left-28)/(r.width-56)));};
  document.addEventListener("pointerdown",e=>{const k=e.target.closest&&e.target.closest(".oilknob");if(!k)return;const C=UI.fight&&UI.fight.care;if(!C||C.mode!=="oil"||C.phase!=="pour")return;e.preventDefault();drag=true;});
  document.addEventListener("pointermove",e=>{if(!drag)return;const C=UI.fight&&UI.fight.care;if(!C||C.phase!=="pour"){drag=null;return;}const x=pos(e);if(x==null)return;
    const k=document.querySelector(".oilknob");if(k)k.style.left=`calc(${(x*100).toFixed(1)}% - ${(x*56).toFixed(1)}px + 6px)`;if(x>=.95){drag=null;oilPoured(C);}});
  const up=()=>{if(!drag)return;drag=null;const k=document.querySelector(".oilknob");if(k){k.style.transition="left .2s";k.style.left="6px";setTimeout(()=>{if(k)k.style.transition="";},220);}};
  document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up);})();
/* v1.91.516 (Man: "too much to read"): a new camp picks from three orders in its first weeks (attack, defend, and Kru Daeng's own pick or the counter); all six open in week 6.
   v1.91.573 (Man, 28 Dec): kept — "hide them first, open them bit by bit, that is good"; the third button now fills its row instead of leaving a hole (style.css .opts.n3) */
function nbCorner(U,F,rec){if(typeof nbq!=="function"||!nbq()||(U.b&&U.b.dream))return Object.keys(CORNER);const M=U.o3=U.o3||{};
  return M[F.round]=M[F.round]||["push","defend",["push","defend","none"].includes(rec)?"counter":rec];}
function cornerHTML(F){const U=UI.fight,C=U.care,A=F.A,B=F.B,c=F.cards[F.cards.length-1]||[10,10];const rec=aiCorner(F,A,B);
  const note=B.sta<40?"相手がバテてきた":A.sta<40?"こっちのスタミナが少ない":A.rlanded<B.rlanded-2?"このラウンドはかなり打たれた":B.legs>20?"相手の脚が重くなってきた":A.rage?"まだ闘魂モード中！":"";
  const slots=(C.need||[]).map((k,i)=>{const g=C.got[i];return `<span class="cslot ${g==null?"":g===k?"ok":"bad"}" title="${CARE[k].name}" aria-label="${i+1}. ${CARE[k].name}"><i class="cn">${i+1}</i>${PIX[k]}</span>`;}).join('<i class="arr">›</i>');
  /* v1.91.512 (Man: "I never read the score — I can't tell how"): one plain scoreboard — total, who leads and by how much, each round as a chip, punches landed this round */
  const tA=F.cards.reduce((x,k)=>x+k[0],0),tB=F.cards.reduce((x,k)=>x+k[1],0),dd=tA-tB,left=F.rounds-F.round;
  const lead=dd>0?`<b class="lead up">リード ${dd}点</b>`:dd<0?`<b class="lead dn">ビハインド ${-dd}点</b>`:`<b class="lead ev">ポイント同点</b>`;
  const rcs=F.cards.map((k,i)=>`<span class="rc ${k[0]>k[1]?"w":k[0]<k[1]?"l":"d"}"><small>R${i+1}</small>${k[0]}–${k[1]}</span>`).join("");
  /* v1.91.512 (Man): one slim line — round, score, lead; round-by-round folds away behind a tap */
  const score=`<div class="cscore"><div class="cst"><b class="crn">インターバル ${F.round}</b><b class="num big">${tA}<i>–</i>${tB}</b>${lead}${A.scN?`<span class="scchip" title="この試合で働くカード">🃏×${A.scN}</span>`:""}<button class="chip cardbtn" data-act="cshow" aria-expanded="${!!U.cshow}">${U.cshow?"閉じる ▴":"各ラウンド ▾"}</button></div>
    ${U.cshow?`<div class="crds">${rcs}<span class="meta">${left>0?`残り ${left} ラウンド`:"最終ラウンド終了"} · このラウンドの有効打 ${A.rlanded}–${B.rlanded}</span></div>`:""}</div>`;
  return `<div class="corner px">${score}
   ${C.mode==="off"?"":C.auto===2?`<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>AUTOがケア済み · ${autoGain(C)}</span></div></div>`:C.auto?`<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>${coachNm()}手当て済み · ${careSum(C)}</span></div></div>`:C.mode==="card"?careCardHTML(A,C):C.mode==="oil"?careOilHTML(A,C):`<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span class="ctxt">${C.done?(C.q>=1?"すっかりリフレッシュ！":C.q>0?"少し良くなった":"あまり良くならない"):"この順番で"}</span><div class="cslots">${slots}</div></div>
    <div class="carebtns">${Object.entries(CARE).map(([k,v])=>{const o=C.got.indexOf(k);return `<button data-act="care" data-v="${k}" ${C.done||o>=0?"disabled":""} class="${o>=0?"picked":""}">${o>=0?`<i class="ord">${o+1}</i>`:""}${PIX[k]}<small>${v.name}</small></button>`;}).join("")}</div></div>`}
   <div class="ohead"><b>次のラウンドの指示</b>${note?`<span class="onow">${note}</span>`:""}${coachOn()?`<button class="btn sm" data-act="chint">クルーの助言</button>`:""}</div>
   <div class="opts ${nbCorner(U,F,rec).length===3?"n3 ":""}${!U.pick&&U.flashOpts&&Date.now()-U.flashOpts<1800?"flash":""}">${Object.entries(CORNER).filter(([k])=>nbCorner(U,F,rec).includes(k)).map(([k,o])=>`<button data-act="cpick" data-v="${k}" aria-pressed="${U.pick===k}"><span class="cpn">${o.name}<small><em class="agv">${o.give}</em>${o.cost?` <em class="acs">${o.cost}</em>`:""}</small></span></button>`).join("")}</div>
   <div class="cfoot"><button class="towel sm" data-act="towel" aria-label="タオルを投げる" title="タオルを投げる">${PIX.flag}</button>${autoBtn(U)}<button class="btn primary ${U.pick?"":"needpick"}" data-act="cgo">${autoBar(U)}${U.pick?`開始 第${F.round+1}ラウンド ▸`:"指示を選ぶ ↑"}</button></div>
</div>`;}
// v1.13: the coach reads the actual fight (cards, stamina, what landed) before giving a hint
// v1.21: only suggest what can actually be learned now, favour the carried 3, flag fresh unlocks, and vary the pick
function skillTip(f){if(hasTree(f.id)){const L=skillList(f.id),eq=equipped(f);const ok=L.filter(k=>!skillBlock(f,k.id).length);
    if(ok.length){const pick=ok.slice().sort((a,b)=>(eq.includes(b.id)?2:0)+b.row-((eq.includes(a.id)?2:0)+a.row))[0];return `いま「${pick.name}」を強化できる（段階 ${(f.skills[pick.id]||0)+1}/3)`;}
    let best=null;for(const k of L){const B=skillBlock(f,k.id).filter(b=>b.t!=="sp");if(B.length!==1||B[0].t!=="stat")continue;const gap=B[0].v-B[0].have;if(!best||gap<best.gap)best={k,gap,st:B[0].k};}
    return best?`練習${SK_AN[best.st]}あと${fmtA(Math.ceil(best.gap*10)/10)}で「${best.k.name}」を強化できる`:"次の技には能力をもっと鍛える必要がある。技をタップで条件を確認";}
  const all=SKILLS[f.id]||[],eq=equipped(f);const ok=all.filter(k=>(k.lv||1)<=f.lvl&&(f.skills[k.id]||0)<3);
  const nxt=all.filter(k=>(k.lv||1)>f.lvl).sort((a,b)=>a.lv-b.lv)[0];const tail=nxt?` · Lv.${nxt.lv}で「${nxt.name}"`:"";
  if(!ok.length)return nxt?`いま強化できる技はすべて最大。ptは取っておこう${tail.slice(3)}`:"スキルはすべて最大";
  const fresh=ok.find(k=>(k.lv||1)===f.lvl&&!(f.skills[k.id]>0));if(fresh)return `「${fresh.name}」を解放したばかり。強化して使ってみよう${tail}`;
  const top=[["punch","パンチ"],["kick","キック"],["knee","ヒザ"],["elbow","ヒジ"]].sort((a,b)=>f.a[b[0]]-f.a[a[0]])[0];
  const sc=k=>(eq.includes(k.id)?3:0)+(k.desc.includes(top[1])?2:0)-(f.skills[k.id]||0)*1.2+((f.lvl+k.id.length)%3)*.3;
  const pick=ok.slice().sort((a,b)=>sc(b)-sc(a))[0];const why=eq.includes(pick.id)?"リングに持っていっている技":pick.desc.includes(top[1])?`${f.name}得意：${top[1]}`:"まだない部分を補う";
  return `${why} 強化してみよう「${pick.name}」（段階 ${(f.skills[pick.id]||0)+1}/3)${tail}`;}
function autoSkills(G,f){let n=0,guard=0;while(f.sp>0&&guard++<300){const L=skillList(f.id),eq=equipped(f);
    const ok=L.filter(k=>(hasTree(f.id)?!skillBlock(f,k.id).length:((k.lv||1)<=f.lvl&&(f.skills[k.id]||0)<3)));if(!ok.length)break;
    const sc=k=>(eq.includes(k.id)?100:0)+(k.passive?20:0)+(k.row||0)*3-(f.skills[k.id]||0);const pick=ok.slice().sort((a,b)=>sc(b)-sc(a))[0];
    if(!learnSkill(G,f.id,pick.id))break;n++;}return n;}
function popToast(t,kind){const el=document.createElement("div");el.className="gtoast "+(kind||"");el.textContent=t;document.body.appendChild(el);setTimeout(()=>el.remove(),1800);}
// v1.15: the coach rates every order for this moment (green/gold/red) with a reason; several can be green
function cornerRateH(F){const A=F.A,B=F.B,fa=A.f.a,fb=B.f.a,left=F.rounds-F.round;const diff=F.cards.reduce((x,c)=>x+c[0]-c[1],0);
  const kickH=(B.wl.kick||0)>=(B.wl.knee||0)+(B.wl.elbow||0)&&(B.wl.kick||0)>=2,inH=(B.wl.knee||0)+(B.wl.elbow||0)>(B.wl.kick||0)+1;
  const tired=A.sta<38,fresh=A.sta>=55,oppT=B.sta<42,ahead=diff>0,behind=diff<0,last=left<=1;const R={};
  R.push=tired?["r","攻めるスタミナが足りない"]:inH&&fb.clinch>=fa.clinch?["y","ポイントは追えるが、相手のヒザとヒジに飛び込むことになる"]:behind&&fresh?["g","ポイントを追う必要があり、スタミナもある"]:oppT&&fresh?["g","相手がバテた。押し込むチャンス"]:ahead&&last?["r","リード中。攻めるとカウンターをもらう危険"]:["y","ポイントは増えるがスタミナを食う"];
  R.counter=B.landed>A.landed+2?["g","相手がどんどん攻めてくる。カウンターを狙える"]:behind&&last?["r","最終ラウンド。待つだけでは間に合わない"]:tired?["y","スタミナは温存できるが、ポイントの伸びは遅い"]:["y","安全だが、手数が減る"];
  R.range=inH&&fa.kick>=fb.clinch-1?["g","相手は接近戦が好き。離れて蹴れ"]:kickH&&fb.kick>fa.kick?["r","相手の方がキックがうまい。離れると不利"]:["y","こっちのキックが上なら使える"];
  R.clinch=kickH&&(fa.knee+fa.clinch)/2>=fb.kick-1?["g","相手はキックで間合いを支配している。詰めてキックを封じろ"]:fb.clinch>fa.clinch+2?["r","相手の首相撲の方がこっちより強い"]:["y","こっちのヒザが良ければ効く"];
  R.defend=tired?["g","まずスタミナを戻して、次のラウンドで行く"]:ahead&&last?["g","リード中、最終ラウンド。きっちり締めろ"]:behind?["r","負けている。守るだけでは確実に負ける"]:["y","安全だが、ポイントは増えない"];
  R.none=behind&&last?["r","負けている。今の作戦では足りないかも"]:!behind&&!tired?["g","今の作戦はまだ効いている"]:["y","変更なし"];
  return R;}
// v1.82.6: colours come from simulating each order to the end; the rule-of-thumb reason is kept only when it agrees
function cornerTrue(F){const U=UI.fight;U.otrue=U.otrue||{};if(!U.otrue[F.round]){const o=typeof cornerOdds==="function"?cornerOdds(F,48):null;U.otrue[F.round]=o;}return U.otrue[F.round];}
function cornerRate(F){const H=cornerRateH(F),O=cornerTrue(F);if(!O)return H;const ks=Object.keys(O),best=Math.max(...ks.map(k=>O[k])),worst=Math.min(...ks.map(k=>O[k]));const R={};
  const flat=best-worst<.08;
  const top=ks.find(k=>O[k]===best); /* v1.89.3: when all orders are about the same, only the best one is green (was: everything green) */
  for(const k of ks){const d=best-O[k],c=flat?(k===top?"g":"y"):d<=.05?"g":d<=.15?"y":"r";
    const why=flat&&c==="y"?"一番いい手とほぼ同じ結果。これを選んでも損はない":H[k]&&H[k][0]===c?H[k][1]:c==="g"?(flat?"どれも大差ない。これがわずかにベスト":H[k]&&H[k][0]!=="r"?H[k][1]:"いろいろ考えてみたが、これが一番勝ち目がある")
      :c==="r"?(H[k]&&H[k][0]==="y"?H[k][1]+" · ワシの読みでは明らかに不利":"考えてみたが、これは他より明らかに勝ち目が低い")
      :(H[k]&&H[k][0]==="g"?"よさそうに聞こえるが、ワシの読みではまだベストじゃない":H[k]?H[k][1]:"まあまあ");
    R[k]=[c,why];}
  return R;}
// v1.32: the coach also guesses a win chance per order; how close the guess is depends on his training level
const ODDS_ERR=[0,15,10,6],ODDS_W=[0,30,20,12];
function cornerPct(F){const U=UI.fight;U.odds=U.odds||{};if(!U.odds[F.round]){const o=cornerTrue(F);if(!o)return null;
    const err=ODDS_ERR[G.fac.daeng||1]||14,r=mulberry32((F.seed||1)+F.round*101);const ks=Object.keys(o),noisy=ks.map(k=>clamp(Math.round(o[k]*100+(r()*2-1)*err),1,99)).sort((x,y)=>y-x),order=ks.slice().sort((x,y)=>o[y]-o[x]);U.odds[F.round]=Object.fromEntries(order.map((k,i)=>[k,noisy[i]]));}
  return U.odds[F.round];}
function pctRange(c){const w=ODDS_W[G.fac.daeng||1]||30,r5=v=>Math.round(v/5)*5,lo=clamp(r5(c-w/2),5,95),hi=clamp(r5(c+w/2),5,95);return lo>=85?"85%+":hi<=15?"<15%":`${lo}-${hi}%`;}
function cornerThinkHTML(F){const A=F.A,B=F.B;const diff=F.cards.reduce((x,c)=>x+c[0]-c[1],0),left=F.rounds-F.round;const R=cornerRate(F);const P=cornerPct(F),err=ODDS_ERR[G.fac.daeng||1]||14;
  const first=!(G.flags&&G.flags.pctSeen);if(first){G.flags=G.flags||{};G.flags.pctSeen=true;}
  const read=diff>1?"ワシの見立てではリードしている":diff<-1?"ワシの見立てでは負けている":"ワシの見立てではまだ互角";
  const W={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"};const top=o=>{const e=Object.entries(o).sort((x,y)=>y[1]-x[1])[0];return e&&e[1]?e:null;};const bt=top(B.wl),at=top(A.wl);const T=[];
  T.push(diff>1?`いいか、ここまでのラウンドはしっかりポイントを取れてる ${left<=1?"残り1ラウンドだ。賭ける価値があるかよく考えろ":"だが、まだ安心するな"}`:diff<-1?`深呼吸しろ… 今はこっちが劣勢だ ${left<=1?"最終ラウンドだ。何も変えなければこのまま終わる":`まだ ${left}R残ってる。まだひっくり返せる`}`:"まだ互角だ。ジャッジはどちらにも傾いていない");
  if(bt)T.push(`相手が一番ポイントを取っている武器は ${W[bt[0]]}、${bt[1]} 回目だ${bt[0]==="kick"?" 間合いを取らせてキックを打たせ続けたら、確実に苦しくなる":bt[0]==="knee"||bt[0]==="elbow"?" 相手は接近戦に入ってくるのが好きだ":""}`);
  T.push(A.sta<40?`お前のスタミナは半分を切ってる ${Math.round(A.sta)}%。ガードが下がってきてるぞ`:B.sta<45?`相手を見ろ、息が上がってる。スタミナは残り約 ${Math.round(B.sta)}%。だがこっちはまだ ${Math.round(A.sta)}%`:at?`${W[at[0]]}がよく当たってる ${at[1]}回`:"まだはっきり当たっている武器がない");
  return `<div class="fpop" role="dialog" aria-label="クルーのアドバイス"><div class="fpop-in px"><div class="fp-h"><img src="${faceSrc("coach")}" alt=""><div><b>${coachNm()}</b><div class="meta">${read} · 残り ${left}R · スタミナ ${Math.round(A.sta)}% / ${Math.round(B.sta)}%</div></div></div>
   <div class="ctalk">${T.map(t=>`<p>“${t}”</p>`).join("")}</div>
   ${first?`<p class="pctintro">それぞれの指示を出したら何％くらい勝てそうか、ワシが先読みしてみた。経験からの勘にすぎない。研修に行かせれば、もっと正確になる</p>`:""}
   <div class="rate">${Object.entries(CORNER).map(([k,o])=>`<div class="rt ${R[k][0]}"><i></i><b>${o.name}</b>${P?`<span class="pct num">${pctRange(P[k])}</span>`:""}<small>${R[k][1]}</small></div>`).join("")}</div>
   <p class="meta">緑 = 今に合う · 黄 = まあまあ · 赤 = おすすめしない${P?` · % = ワシの見立ての勝率の幅${(G.fac.daeng||1)<3?" · 研修に行かせると幅が狭まる":""}`:""}</p>
   <button class="btn primary" data-act="chint">わかった</button></div></div>`;}
function roundReport(F){const A=F.A,B=F.B,c=F.cards[F.cards.length-1]||[10,10];const W={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"};
  const top=s=>{const e=Object.entries(s.rw||{}).sort((a,b)=>b[1]-a[1])[0];return e&&e[1]?`${W[e[0]]} ${e[1]}回`:"なし";};
  const notes=[];if(B.legs>20)notes.push("相手の脚が重くなって、動きが遅くなってきた");if(B.sta<40)notes.push(`相手のスタミナは残り約 ${Math.round(B.sta)}%`);if(A.sta<40)notes.push(`こっちのスタミナは残り約 ${Math.round(A.sta)}%。終盤に気をつけろ`);
  if(A.rlanded<B.rlanded-2)notes.push("このラウンドは明らかにこっちが多く打たれた");if(A.rage)notes.push("まだ闘魂モード中！");
  return `<div class="rreport"><div><b>このラウンド</b> ${c[0]}–${c[1]}</div><div>こっちの命中 <b>${A.rlanded}/${A.rthrown}</b> · 一番効いた：${top(A)}</div><div>被弾 <b>${B.rlanded}</b> 回 · 一番もらった武器：${top(B)}</div>${notes.map(n=>`<div class="note">• ${n}</div>`).join("")}</div>`;}
function cornerAdvice(F){const A=F.A,B=F.B;const lead=F.cards.reduce((s,c)=>s+c[0]-c[1],0);
  if(A.sta<35)return "スタミナが少ない。「守ってポイント」でまず回復しろ";
  if(lead>=2)return "リード中。油断せず、安全にポイントを取れ";
  if(lead<=-2)return "負けている。もっと攻めてプレッシャーをかけろ！";
  if(B.wl.kick>B.wl.knee+2)return "相手のキックがよく当たる。首相撲で間合いを潰せ";
  if(B.wl.knee+B.wl.elbow>B.wl.kick+3)return "相手は接近戦が得意。間合いを保ってキックを使え";
  return "互角。今の作戦を続けるか、カウンターを狙え";}
// v1.12: one line that tells the player WHY the fight went the way it did
function fightInsight(F,U){const A=F.A,B=F.B,win=F.result.win==="A",W={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"};const out=[];
  const best=Object.entries(A.wl).sort((x,y)=>y[1]-x[1])[0];const tg=A.tac&&A.tac.target;
  if(tg==="legs"&&B.legs>18)out.push(["+",`ローキックが効いている。相手の脚が重くなって遅くなった`]);
  else if(tg==="body"&&B.sta<45)out.push(["+",`ボディ攻めが効いている。相手のスタミナが早く切れた`]);
  else if(tg==="head"&&A.landed>B.landed)out.push(["+",`顔への攻撃が当たって、相手にプレッシャーをかけられた`]);
  else if(tg)out.push(["−",`狙い「${TGT[tg]}」はこの相手にはあまり効いていない`]);
  if(best&&best[1]>=3)out.push(["+",`一番効いた武器：${W[best[0]]} ${best[1]}回`]);
  if(A.counterPrep)out.push(["+","相手対策の練習をしてきた。第1Rから有利"]);
  if(A.peak)out.push(["+","試合前に練習を軽くして、ピークの調子でリングへ"]);
  if(U.careOK)out.push(["+",`いいコーナーワーク ${U.careOK}回、スタミナがよく戻った`]);
  if(A.rageUsed)out.push(["+","闘魂モードで試合をひっくり返した"]);
  if(A.sta<25)out.push(["−","試合が終わる前にバテた。もっとスタミナを節約するペースを試そう"]);
  if(B.landed>A.landed+4)out.push(["−","明らかに多く打たれた。カウンター狙いか間合い支配の作戦を試そう"]);
  if(!win&&!scouted(B.f.id)&&B.f.camp!=="quest")out.push(["−","相手の手の内を知らなかった。次は映像を見て対策練習をしよう"]);
  if(!win&&B.f.a&&A.f.a&&ovr(B.f.a)>ovr(A.f.a)+3)out.push(["−","相手の能力がかなり上だった。このレベルと当たる前にもう少し鍛えよう"]);
  const pick=win?out.filter(x=>x[0]==="+").concat(out.filter(x=>x[0]==="−")):out.filter(x=>x[0]==="−").concat(out.filter(x=>x[0]==="+"));
  return pick.slice(0,2).map(([k,t])=>`<li class="${k==="+"?"pos":"neg"}">${k==="+"?"▲":"▼"} ${t}</li>`).join("");}
function resultHTML(){return resCard(UI.fight.F,UI.fight);} /* v1.91.561: one page for a win, a loss and a draw (result.js) */
function fpopHTML(){const U=UI.fight;if(!U||!U.F)return "";if(U.stage==="corner"&&U.hint)return cornerThinkHTML(U.F);
  if(U.stage==="done"&&U.rev)return resReview(U.F,U);return "";}
/* v1.91.514 (Man: "my strong fighters often lose to ones half their level and I can't tell why — say why when we lose"): the real reasons, from the fight itself —
   real ring strength (stats + ring craft / our hidden edge, the numbers the engine actually used), the style wheel, stamina, scouting, what landed. Top 3. */
/* v1.91.514 round 2 (Man: "say it so someone who knows nothing about Muay Thai gets it — why does one count make me lose?"):
   each reason = [what happened, why that loses a fight (plain words), what to try next]. Old saves stored [title, detail] — still shown. */
const fstBeats=k=>(FSTYLE_BEATS[k]||[]).map(x=>FSTYLE[x]).join("と"),fstLoses=k=>Object.keys(FSTYLE_BEATS).filter(x=>FSTYLE_BEATS[x].includes(k)).map(x=>FSTYLE[x]).join("と");
/* v1.91.514 round 4 (Man: "don't make it longer — short like before, but say it: lost on style because X loses to Y, build another style;
   knocked down because durability is low and she is an elbow fighter; hit too much because guard is low, raise it and keep range"):
   every reason = [short cause naming the stat / style / number, "", one short thing to do next time]. */
function lossWhy(F){try{const A=F.A,B=F.B,me=A.f,op=B.f,W=[],r1=x=>Math.round(x*10)/10,WN={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"},v=k=>r1(me.a[k]||0);
  const ea=r1(effOvr(G,me)),eb=r1(effOvr(G,op)),la=me.lvl||1,lb=lvSeen(op),vet=r1(op.vet||0);
  const C=F.cards||[],ga=C.reduce((x,k)=>x+k[0],0),gb=C.reduce((x,k)=>x+k[1],0);
  const bw=Object.entries(B.wl||{}).sort((a,b)=>b[1]-a[1])[0],bwn=bw&&bw[1]?WN[bw[0]]:"";
  const low=ks=>ks.slice().sort((a,b)=>(me.a[a]||0)-(me.a[b]||0))[0];
  const grp=f=>ATTR_GROUPS.map(([n,ks])=>[n,r1(ks.reduce((t,k)=>t+(f.a[k]||0),0)/ks.length)]),gm=grp(me),go=grp(op);
  const ahead=go.map(([n,x],i)=>[n,x,gm[i][1],x-gm[i][1]]).filter(x=>x[3]>=.8).map(x=>[...x,wiW(F,"up:"+x[0],x[3]/1.4)]).sort((a,b)=>b[4]-a[4]);
  if(A.fst&&B.fst&&typeof styleEdge==="function"&&styleEdge(B.fst,A.fst)>0)
    W.push([wiW(F,"style",3),`相性負け：相手の${FSTYLE[A.fst]}はこちらの負け、相手の系統：${FSTYLE[B.fst]}の`,"",`次は系統：${fstLoses(B.fst).replace("と","または")}を育てて対策`,`相性負け：${FSTYLE[A.fst]}＜${FSTYLE[B.fst]}`,{k:"style"}]);
  if(A.kd>=1){const k=low(["dur","guard"]);W.push([1.3*A.kd+(/KO/.test((F.result||{}).type||"")?3:0),`倒された ${A.kd}回、原因：${ATTR_LABEL[k]} ${v(k)}では耐えられなかった${bwn?` · 相手の得意技：${bwn}`:""}`,"",`${ATTR_LABEL[k]}をもっと鍛える${bwn?`、防御の指示：${bwn}`:""}`,`倒された ${A.kd}回 · ${ATTR_LABEL[k]}不足`,{k:"kd",s:k,h:`倒された ${A.kd}回 · ${ATTR_LABEL[k]}不足`,a:v(k),b:r1(op.a[k]||0)}]);}
  if(B.landed>A.landed*1.3&&B.landed>=6){const k=low(["guard","foot"]);W.push([(B.landed-A.landed)/B.landed*1.3,`攻撃を受けすぎた（${B.landed} 対 ${A.landed}）原因：${ATTR_LABEL[k]} ${v(k)}では防ぎきれなかった`,"",`${ATTR_LABEL[k]}をもっと鍛え、距離を保つよう指示`,`攻撃を受けすぎた · ${ATTR_LABEL[k]}不足`,{k:"hit",s:k,h:"相手のほうが多く当てた",a:A.landed,b:B.landed}]);}
  if(A.sta<30)W.push([1+(30-A.sta)/30*1.6,`最後まで体力がもたなかった（残り ${Math.round(A.sta)}%）持久力 ${v("stamina")}では足りなかった`,"","持久力をもっと鍛えるか、リード中は体力温存を指示","最後まで体力がもたなかった · 持久力不足",{k:"sta",h:"最後まで体力がもたなかった",a:Math.round(A.sta),b:Math.round(B.sta),u:"%"}]);
  /* v1.91.561 round 5: every group she was behind in counts for what it was worth, not only the widest one; experience is its own line */
  for(const g of ahead.slice(0,2))W.push([g[4],`${g[0]}で負けている：相手 ${g[1]} · こちら ${g[2]}`,"",`${g[0]}をもっと鍛えてから再戦`,`${g[0]}で負けている`,{k:"stat",g:g[0],h:`${g[0]}で負けている`,a:g[2],b:g[1]}]);
  {const vd=(op.vet||0)-(me.vet||0);if(vd>=.4)W.push([wiW(F,"vet",1),`相手のほうが試合経験が多い：経験 +${vet}で総合力がこちらを上回った（${eb} 対 ${ea})`,"","総合力が近い相手を選ぶ（受ける前に確認）","相手のほうが試合経験が多い",{k:"vet",h:"総合力で負けている",a:ea,b:eb}]);
    else if(eb-ea>=.4&&!ahead.length&&lb>la)W.push([1,`レベルが下：相手 Lv.${lb} · こちら Lv.${la}`,"","レベルを上げるか、レベルが近い相手を選ぶ","相手よりレベルが低い",{k:"lvl",h:"相手よりレベルが低い",a:la,b:lb}]);}
  if(F.wi&&F.wi.plan&&F.wi.plan!=="balanced"&&PLANS[F.wi.plan])W.push([wiW(F,"plan",0),`作戦が合わなかった：${PLANS[F.wi.plan].name}`,"","試合前に練習画面で別の作戦を試そう",`作戦が合わなかった：${PLANS[F.wi.plan].name}`,{k:"plan"}]);
  if(bw&&bw[1]>=3&&B.landed>A.landed)W.push([.4+2.4*bw[1]/B.landed*(B.landed-A.landed)/B.landed,`${WPN_HIT[bw[0]]} ${bw[1]}回`,"","この攻撃への防御を指示し、ガードも鍛えよう",`${WPN_HIT[bw[0]]} ${bw[1]}回`,{k:"wpn",w:bw[0],h:WPN_HIT[bw[0]],a:(A.wl||{})[bw[0]]||0,b:bw[1]}]);
  {const T=turnRound(F,-1);if(T)W.push([1.7,`追いつけなかった R${T} (${C[T-1][0]}–${C[T-1][1]})`,"","負けていたら最終ラウンドは攻めの指示を",`追いつけなかった R${T}`,{k:"round",h:`ラウンド${T}`,a:C[T-1][0],b:C[T-1][1]}]);}
  if(resTie(F))W.push([1.6,"ラウンドは同点。攻撃が明確だった方の勝ち","","最終ラウンド前に差をつけよう","同点、相手の方が明確だった",{k:"tie"}]);
  if(op.camp!=="quest"&&typeof scouted==="function"&&!scouted(op.id))W.push([wiW(F,"scout",1.2),`テープを見ていなかったので、相手の得意技が分からなかった：${bwn||"何"}`,"","試合前にテープを見て、対策練習をする","相手のテープを見ていなかった",{k:"tape"}]);
  else if(op.camp!=="quest"&&!A.counterPrep&&typeof scouted==="function")W.push([wiW(F,"scout",1.1),"映像は見たが、対策練習をしていない","","映像の後、先生おすすめの練習で対策しよう","映像は見たが対策練習なし",{k:"ctr"}]);
  /* v1.91.561 (Man: "the real main reasons, first ones first"): what each one was worth is measured (wiRun, result.js); two more real ones for the days there are fewer than three */
  {const ft=F.wi&&F.wi.ft||0;if(ft>=25)W.push([wiW(F,"fat",ft/25),`疲れたまま試合 ${ft}、体力切れが早かった`,"","試合の週は休むか軽めに",`疲れたまま試合 ${ft}`,{k:"fat",h:"疲れたまま試合"}]);}
  {const pa=A.thrown?A.landed/A.thrown:0,pb=B.thrown?B.landed/B.thrown:0;if(pb-pa>=.08&&A.thrown>=8)W.push([Math.min(.9,(pb-pa)*3),`攻撃が当たらない 命中率 ${Math.round(pa*100)}% 相手 ${Math.round(pb*100)}%`,"","焦らず隙を待つ指示を",`攻撃が当たらない ${Math.round(pa*100)}%`,{k:"acc",h:"命中率",a:Math.round(pa*100),b:Math.round(pb*100),u:"%"}]);}
  /* what was worth next to nothing is not a reason, even when it is true */
  for(let i=W.length;i--;)if(W[i][0]<.4)W.splice(i,1);
  if(W.length<3&&!W.some(x=>x[5].k==="hit"||x[5].k==="wpn")&&B.landed>A.landed)W.push([.35,`命中が少ない (${A.landed} 対 ${B.landed})`,"","得意な攻撃の精度を上げよう",`命中が少ない ${A.landed} : ${B.landed}`,{k:"less"}]);
  if(W.length<3&&A.sta>=30&&B.sta-A.sta>=15)W.push([.3,`残り体力で負けた (${Math.round(A.sta)}% 対 ${Math.round(B.sta)}%)`,"","持久力をもっと鍛えるか、リード中は体力温存を指示",`残り体力で負けた`,{k:"sta"}]);
  if(W.length<3&&B.landed<=A.landed&&B.pts-A.pts>=1)W.push([.33,`当てた攻撃の点数で負けた ${Math.round(A.pts)} : ${Math.round(B.pts)}`,"","キックとヒザを増やそう。点数が一番高い","当てた攻撃の点数で負けた",{k:"wpt"}]);
  {const ln=C.filter(c=>c[1]>c[0]).length;if(W.length<3&&C.length>1&&ln*2>C.length&&!/KO/.test((F.result||{}).type||""))W.push([.2,`落としたラウンドが多い ${ln}/${C.length} (${ga}–${gb})`,"","負けていたら最終ラウンドは攻めの指示を",`落としたラウンドが多い ${ln}/${C.length}`,{k:"rds"}]);}
  if(!W.length)W.push([1,`ほんの僅差の負け（${ga}–${gb}）はっきりした弱点はなし`,"","また対戦できます。先にテープを見ましょう","ほんの僅差の負け",{k:"close",h:"ほんの僅差の負け",a:ga,b:gb}]);
  return W.sort((x,y)=>y[0]-x[0]).slice(0,3).map(x=>x.slice(1));}catch(e){return [];}}
/* the result screen is a summary: one line per reason, nothing under it (Man: "details belong in the review, don't stuff the summary") */
function whyHTML(L,short){return L&&L.length?`<div class="lwhy px${short?" short":""}"><b class="lwh">負けた理由</b>${L.map(([t,d,fx,sh],i)=>`<div class="lwr"><i>${i+1}</i><span><b>${esc(short?(sh||t):t)}</b>${!short&&d?`<small>${esc(d)}</small>`:""}${!short&&fx?`<small class="lfx">次回: ${esc(fx)}</small>`:""}</span></div>`).join("")}</div>`:"";}
/* v1.91.514 round 2 (Man: "the loss review must go deeper — e.g. go over whether our style lost to theirs"): a side-by-side of the two fighters at the time of the bout */
function lossSnap(F){try{const me=F.A.f,op=F.B.f,r1=x=>Math.round(x*10)/10,g=f=>ATTR_GROUPS.map(([n,ks])=>r1(ks.reduce((s,k)=>s+(f.a[k]||0),0)/ks.length));
  return {fa:F.A.fst||"",fb:F.B.fst||"",ea:r1(effOvr(G,me)),eb:r1(effOvr(G,op)),la:me.lvl||1,lb:lvSeen(op),ga:g(me),gb:g(op),aa:ATTRS.map(([k])=>r1(me.a[k]||0)),ab:ATTRS.map(([k])=>r1(op.a[k]||0))};}catch(e){return null;}}
function lossCmpHTML(L){const X=L.x;if(!X)return L.fnum||"";const me=G.F[L.a],op=G.F[L.b];
  const bar=(a,b,lbl)=>{const m=Math.max(a,b,1),hi=b-a>=1?" lose":a-b>=1?" win":"";return `<div class="lcr${hi}"><span class="lcl">${lbl}</span><span class="lcb a"><i style="width:${Math.round(a/m*100)}%"></i><b>${a}</b></span><span class="lcb b"><i style="width:${Math.round(b/m*100)}%"></i><b>${b}</b></span></div>`;};
  const e=X.fa&&X.fb?styleEdge(X.fa,X.fb):0;
  const sty=X.fa&&X.fb?`<div class="lsty"><div><small>こちら</small><b>${FSTYLE[X.fa]}</b></div><span class="lvs ${e>0?"win":e<0?"lose":""}">${e>0?"こちらが有利":e<0?"相手が有利":"有利なし"}</span><div><small>相手</small><b>${FSTYLE[X.fb]}</b></div></div>
    <p class="meta">${FSTYLE[X.fa]}に勝ち ${fstBeats(X.fa)} · 相性不利：${fstLoses(X.fa)}${e<0?`<br><b class="goldt">相手が${FSTYLE[X.fb]}には、${fstLoses(X.fb)}が有利</b>`:e>0?"<br>スタイルはこちらが有利だった。負けた原因は別にある":"<br>どちらのスタイルも有利ではない。勝負は実力と作戦で決まった"}</p>`:"";
  const weak=ATTR_GROUPS.map(([n],i)=>[n,X.gb[i]-X.ga[i]]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]);
  /* v1.91.514 (Man: "fix the loss review" — it ran two screens): the style matchup stays open, the stat side-by-side folds */
  return `<section class="lcmp px"><b class="lwh">ファイトスタイル</b>${sty||"<p class=\"meta\">この試合のスタイル情報はありません</p>"}</section>
   <details class="lcmpd px"><summary>能力値を一対一で比較（試合時点）</summary><div class="lcmp"><div class="lch"><span></span><span>${esc(me.name)}</span><span>${esc(op.name)}</span></div>
    ${bar(X.ea,X.eb,"総合力")}${ATTR_GROUPS.map(([n],i)=>bar(X.ga[i],X.gb[i],n)).join("")}
    <p class="meta">${weak.length?`相手がはっきり上回っているのは <b>${weak.map(x=>x[0]).join(" · ")}</b>`:"各能力はほぼ互角"}${X.eb-X.ea>=.4&&!weak.length?"。ただし相手は試合経験が多く、リング経験で総合力が上がっている":""} · Lv. こちら ${X.la} · 相手 ${X.lb}</p>
    <p class="meta dim">総合力 = 全能力値 + リング経験 + 試合で実際に使われたボーナス</p>
    ${L.fnum||""}</div></details>`;}
// v1.14 loss review: Kru Daeng on the mindset/training, Rin on the numbers
function lossBody(L,tape){const me=G.F[L.a],op=G.F[L.b];if(!me||!op)return "";const W={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"};const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
  const bt=top(L.B.wl),at=top(L.A.wl);const cp=counterPreset(op);const fix=PRESETS[cp].name;
  const ring={punch:"リングではガードを高く構えてカウンターを待て。打ち合うな",kick:"リングでは距離を詰めろ。相手のキックの間合いに立つな",knee:"リングでは相手の接近戦に飛び込むな。キックで間合いを支配しろ",elbow:"リングでは相手の接近戦に飛び込むな。キックで間合いを支配しろ"}[bt[0]];
  const kru=L.od>4?`${op.name}明らかに格上だった。こういう負けは恥じゃない。総合力をもう少し上げてから、このレベルとやろう`
    :L.A.sta<30?`終わる前にバテた。体力をつけて、リードしたらポイントを守る指示も出そう`
    :!L.sc&&op.camp!=="quest"?`相手の手の内を知らずに挑んだ。次はまず映像を見て、対策練習をしよう`
    :`相手が勝った武器は ${W[bt[0]]} ${ring}。次に当たる前に「${fix}」の対策練習を1〜2週間`;
  const rin=G.F.rin.camp==="player"?`一番ポイントを失ったラウンドは第${L.cards.reduce((m,c,i,a)=>c[1]-c[0]>a[m][1]-a[m][0]?i:m,0)+1}ラウンドR · こっちの命中 ${L.A.landed}/${L.A.thrown} 相手 ${L.B.landed}/${L.B.thrown} · ${W[bt[0]]}（相手）が当たった回数 ${bt[1]}回${at&&at[1]?` 回。こっちは${W[at[0]]}が一番効いた（${at[1]})`:""}`:null;
  return `<h3>振り返り：${esc(me.name)} vs ${esc(op.name)}</h3><div class="meta">第${L.wk}週 · 敗北${esc(String(L.type||"").replace(/^ชนะ/,""))}R ${L.round}· ラウンドごとの採点 ${L.cards.map(c=>`${c[0]}-${c[1]}`).join(" / ")}</div>
   ${whyHTML(L.why)}${tape||""}${lossCmpHTML({...L,fnum:`<div class="lnum"><span>ヒット <b>${L.A.landed}</b> : <b>${L.B.landed}</b></span><span>残りスタミナ <b>${L.A.sta}%</b> : <b>${L.B.sta}%</b></span><span>ダウン <b>${L.A.kd||0}</b> : <b>${L.B.kd||0}</b></span><span>相手の一番効いた技 <b>${W[bt[0]]||"-"}</b></span></div>`})}

   <div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${kru}</span></div>
   ${rin?`<div class="ctip big"><img src="${faceSrc("rin","happy")}" alt=""><span><b>リン：</b> ${rin}</span></div>`:`<p class="meta dim">リンをジムに雇えば、詳しい数字の分析がもらえる</p>`}`;}
function lossRevHTML(){const L=(G.losses||[]).slice().reverse();const i=clamp(UI.revIdx||0,0,Math.max(0,L.length-1));
  return `<h2>敗戦を振り返る</h2>${L.length>1?`<div class="seg sm wrap">${L.map((x,k)=>`<button data-act="revpick" data-v="${k}" aria-pressed="${k===i}">第${x.wk}週 ${esc((G.F[x.a]||{}).name||"")}</button>`).join("")}</div>`:""}${L.length?lossBody(L[i],lossTapeBtn(L[i])):"<p class=\"lead\">まだ一度も負けていない</p>"}`;}
/* v1.91.515 (Man: "ดูเทป should open that fight for real — the gameplay of that bout, with Kru Daeng saying how we should have set it up, the styles,
   the stats in detail, and at each break which corner order we should have picked and why the score went that way"):
   the bout's own events are kept with the loss (last 2 losses only) and played back on the real ring; Kru speaks before the bell, at every break and at the end.
   Nothing is simulated again, so the result can never differ from what happened. */
function tapeMake(U){try{const R=[];let cur=null;const n1=x=>typeof x==="number"?Math.round(x*10)/10:x;
  for(const e of U.shown){if(e.rd){cur=[];R.push(cur);continue;}if(!cur)continue;if(e.bell||e.tired)continue;const o={};for(const k in e){if(k==="bA"||k==="bB"||k==="sc"||k==="cap")continue;const v=e[k];if(v==null||v===false)continue;o[k]=n1(v);}cur.push(o);}
  return {r:U.F.rounds,ev:R,in:(U.rdI||[]).map(x=>x.slice()),cards:U.F.cards.map(c=>[...c]),bg:fightBg(U.b)||"bg_local.webp",tier:U.b.tier||"local"};}catch(e){return null;}}
function tapeOpen(k){const L=G.losses[k];if(!L||!L.tape||!G.F[L.a]||!G.F[L.b])return;const T=L.tape,me=G.F[L.a],op=G.F[L.b];AU.resume&&AU.resume();UI.modal=null;
  const F=newFight(me,op,{seed:1,rounds:T.r,tier:T.tier});F.round=0;F.cards=[];
  UI.fight={b:{a:L.a,b:L.b,tier:T.tier,rounds:T.r,bg:T.bg,watch:true},done:()=>{},stage:"tpre",plan:L.plan||"balanced",tac:{focus:"auto",pace:"steady",target:L.tg||"body"},F,shown:[],pending:[],timer:null,res:null,caption:{text:"負けた試合のテープ · クルー・デーンが再生",side:""},rng:mulberry32(7),tape:T,loss:L,tr:0};
  FS.init(null,T.bg,me,op);AU.setTempo&&AU.setTempo(104);AU.setHeat&&AU.setHeat(0);render();}
function tapeGo(){const U=UI.fight;if(!U||!U.tape)return;const T=U.tape,n=U.tr+1,E=T.ev[U.tr];if(!E){tapeEnd();return;}const F=U.F;F.round=n;if(FS.ground)FS.ground();if(n===1)AU.startMusic();
  U.pending=[{rd:`第${n}ラウンド`,cap:{text:`テープ · ラウンド ${n}`,side:""},bell:true},...E.map(e=>({...e}))];U.rban={n,t:performance.now(),last:n===T.ev.length&&T.ev.length>1};setTimeout(()=>{if(UI.fight&&UI.fight.rban)render();},1550);
  U.stage="playing";render();tick();}
function tapeRoundEnd(){const U=UI.fight;clearTimeout(U.timer);const T=U.tape,F=U.F;U.tr++;F.cards=T.cards.slice(0,U.tr);const last=U.shown.filter(x=>x.ha!=null).slice(-1)[0];if(last){F.A.hp=last.ha;F.B.hp=last.hb;F.A.sta=last.sa;F.B.sta=last.sb;}
  AU.sfx("bell1");U.stage=U.tr>=T.ev.length?"tdone":"tbreak";U.caption={text:U.stage==="tdone"?"テープ終了":"ラウンド終了 · クルー・デーンがテープを止めた",side:""};render();}
function tapeEnd(){const U=UI.fight;if(!U)return;clearTimeout(U.timer);UI.fight=null;UI.revIdx=0;UI.modal={type:"lossrev"};render();}
/* what the tape says about one round, from our side */
function tapeRound(T,i,me){const W={punch:0,kick:0,knee:0,elbow:0},o={la:0,lb:0,kdA:0,kdB:0,wA:{...W},wB:{...W},kdBy:"",kdHp:null,kdCrit:false};let prev=null;
  for(const e of T.ev[i]||[]){if(e.ev==="hit"||e.ev==="counter"){if(e.s==="A"){o.la++;if(e.w)o.wA[e.w]=(o.wA[e.w]||0)+1;}else if(e.s==="B"){o.lb++;if(e.w)o.wB[e.w]=(o.wB[e.w]||0)+1;}prev=e;}
    if(e.ev==="kd"||e.ev==="ko"){const down=e.dn===me.name||e.s==="B";if(down){o.kdA++;if(prev&&prev.s==="B"){o.kdBy=prev.w||"";o.kdCrit=!!prev.crit||prev.ev==="counter";o.kdHp=prev.ha;}}else o.kdB++;}}
  return o;}
function tapePanelHTML(){const U=UI.fight,T=U.tape,L=U.loss,me=G.F[L.a],op=G.F[L.b],X=L.x,WN={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"};
  const kru=t=>`<div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${t}</span></div>`,row=(a,b)=>`<div class="tprow"><small>${a}</small><b>${b}</b></div>`;
  const top=o=>{const e=Object.entries(o).sort((x,y)=>y[1]-x[1])[0];return e&&e[1]?e:null;};
  if(U.stage==="tpre"){const e=X&&X.fa&&X.fb?styleEdge(X.fa,X.fb):0;let adv=null;try{adv=adviseCached(L.a,L.b,T.r);}catch(_){}
    const diff=X&&X.aa?ATTRS.map(([k,n],i)=>[n,X.aa[i],X.ab[i]]):[];
    return `<div class="tapep px"><h3>ゴング前 · ${esc(me.name)} vs ${esc(op.name)}</h3>
     ${X&&X.fa&&X.fb?kru(e<0?`流${FSTYLE[X.fb]}スタイルはこちらの${FSTYLE[X.fa]}に不利で、ゴング前から劣勢だった。次は別の系統を使おう：${fstLoses(X.fb).replace("と","または")}`:e>0?`流${FSTYLE[X.fa]}スタイルは相手の${FSTYLE[X.fb]}に有利だった。スタイルで負けたわけじゃない。能力値とコーナーの指示を見よう`:`流${FSTYLE[X.fa]}と${FSTYLE[X.fb]}に相性の差はない。この試合は能力値とコーナーの指示で決まった`):kru("相手がいつ何の技を出すか、よく見ておけ")}
     <div class="ctrl"><button class="btn" data-act="tapeend">閉じる</button><button class="btn primary big" data-act="tapego">テープを再生 ▸</button></div>
     ${X?`<div class="tpgrid">${row("総合力 こちら · 相手",`${X.ea} · ${X.eb}`)}${row("レベル こちら · 相手",`${X.la} · ${X.lb}`)}</div>`:""}
     ${diff.length?`<div class="tpstat"><div class="tph"><span></span><span>こちら</span><span>相手</span></div>${diff.map(([n,a,b])=>`<div class="${b-a>=1?"lose":a-b>=1?"win":""}"><span>${n}</span><b>${a}</b><b>${b}</b></div>`).join("")}</div><p class="meta">赤 = 相手がはっきり上 · 緑 = こちらがはっきり上</p>`:""}
     ${row("あの試合の設定",`作戦：${(PLANS[L.plan]||PLANS.balanced).name}${L.tg&&TGT[L.tg]?` · ${TGT[L.tg]}`:""}`)}
     ${adv&&PLANS[adv.best]?row("今日戦うなら先生の設定は",`作戦：${PLANS[adv.best].name} · 勝率は約 ${Math.round(adv.bestRate*100)}%${adv.best===L.plan?"（元の作戦で正しかった）":""}`):""}
</div>`;}
  const r=U.tr,c=T.cards[r-1]||[0,0],S=tapeRound(T,r-1,me),ins=T.in[r-1]||["none","none"],lead=T.cards.slice(0,r).reduce((x,k)=>x+k[0]-k[1],0);
  const wb=top(S.wB),why=S.kdA?`このラウンドはダウンで落とした：${S.kdA}回${S.kdBy&&WN[S.kdBy]?`、相手の${WN[S.kdBy]}${S.kdCrit?"クリーンヒット":""}の`:""}${S.kdHp!=null?`、体力は約 ${Math.round(S.kdHp)}%`:""} · カウント一回で相手に+3点`
    :c[1]>c[0]?`このラウンドを落とした理由：相手のヒット ${S.lb}回、こちら ${S.la}回${wb?` · ${WN[wb[0]]}が最多 ${wb[1]}回`:""}`
    :c[0]>c[1]?`このラウンドは取った。ヒット ${S.la} 対 ${S.lb}${S.kdB?`、ダウンも奪った：${S.kdB}回`:""}`:`このラウンドは互角。ヒット ${S.la} 対 ${S.lb}`;
  if(U.stage==="tbreak"){const F=U.F,cum={punch:0,kick:0,knee:0,elbow:0};for(let i=0;i<r;i++){const q=tapeRound(T,i,me);for(const k in cum)cum[k]+=q.wB[k]||0;}F.B.wl={...F.B.wl,...cum};
    const nx=T.in[r]||null,ad=cornerAdvice(F);
    return `<div class="tapep px"><h3>インターバル ${r} · このラウンド ${c[0]}–${c[1]}</h3>${kru(why)}
     <div class="tpgrid">${row("このラウンドの指示",CORNER[ins[0]]?CORNER[ins[0]].name:"今の作戦を続ける")}${row("相手のコーナー",CORNER[ins[1]]?CORNER[ins[1]].name:"今の作戦を続ける")}${row("現在の合計",lead>0?`リード ${lead}`:lead<0?`ビハインド ${-lead}`:"引き分け")}${row("残りスタミナ こちら · 相手",`${Math.round(F.A.sta)}% · ${Math.round(F.B.sta)}%`)}</div>
     ${kru(`次のラウンド、先生ならこう指示する：${ad}`)}
     ${nx?row("あの試合で実際に出した指示",`${CORNER[nx[0]]?CORNER[nx[0]].name:"今の作戦を続ける"}${CORNER[nx[0]]&&CORNER[nx[0]].hint?` (${CORNER[nx[0]].hint})`:""}`):""}
     <div class="ctrl"><button class="btn" data-act="tapeend">テープを閉じる</button><button class="btn primary big" data-act="tapego">次を見る：ラウンド ${r+1} ▸</button></div></div>`;}
  return `<div class="tapep px"><h3>テープ終了 · 負け ${esc(String(L.type||"").replace(/^ชนะ/,""))}R ${L.round}</h3>${kru(why)}
     <div class="tpgrid">${row("ラウンドごとの採点",T.cards.map(k=>`${k[0]}–${k[1]}`).join(" / ")||"-")}${row("ヒット合計 こちら · 相手",`${L.A.landed} · ${L.B.landed}`)}</div>${whyHTML(L.why)}
     <div class="ctrl"><button class="btn primary big" data-act="tapeend">振り返りに戻る</button></div></div>`;}
// v1.34: watch the lost fight with the team: EXP, and she reads that opponent a little better next time
function lossTapeBtn(L){const op=G.F[L.b],me=G.F[L.a];if(!op||!me||op.camp==="quest")return "";const k=G.losses.indexOf(L);
  return L.watched?`<p class="meta goldt center">✓ この試合の映像をチームで見た · ${esc(me.name)}の手の内が${esc(op.name)}よくわかった</p>${L.tape?`<button class="btn tapebtn" data-act="tapeopen" data-v="${k}">もう一度テープを見る ▸</button>`:""}`:`<button class="btn gold tapebtn" data-act="losstape" data-v="${k}">この試合の映像をチームで見る · EXP +25 · 相手の手の内がわかる</button>`;}
const TAPE_LINE={kati:"見えました… あのとき、わたし焦りすぎてたんです。次はこんなミスは絶対しません",mali:"あっ、マリ見つけた！ あの子、攻撃の前に肩が動くの。次はマリが待ち伏せする！",rin:"記録しました。同じパターンが3回。次はそれを逆手に取ります"};
function coachNote(F,me){const A=F.A,B=F.B,r=F.result,w=r.win==="A",d=r.win==="D",gap=(B.f.a&&A.f.a)?ovr(B.f.a)-ovr(A.f.a):0;
  // v1.82.6: draws are not losses, a clean KO is not "took a beating", and the fix names a real training program
  const W={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"},bt=Object.entries(B.wl).sort((x,y)=>y[1]-x[1])[0],cp=typeof counterPreset==="function"?counterPreset(B.f):null,fix=cp&&PRESETS[cp]?` 練習してみろ「${PRESETS[cp].name}"`:"";
  if(w&&/KO|TKO/.test(r.type))return A.hp<55?`見事だ ${me.name}！ だが結構もらったな。来週はまず回復だ`:`見事な決着だ ${me.name}！ ほとんどダメージもない。いつもどおり練習を続けていい`;
  if(w&&gap>3)return `格上に勝った。ワシは本当に誇らしいぞ ${me.name}!`;
  if(w&&F.cards.every(c=>c[0]>=c[1]))return "全ラウンド試合を支配した。ワシは誇らしい";
  if(w)return A.sta<30?"勝ったが、終盤はスタミナがほとんど残ってなかった。もう少し体力をつけよう":B.landed>A.landed?"勝ったが、もらった数の方が多い。ガードはもっと固くしないとな":"勝った。効いた武器を見て、そこから練習を続けよう";
  if(d)return "引き分け。勝ちも負けもない。ポイントを失ったラウンドが直すべきところだ。次で取り返せ";
  if(gap>4)return `${B.f.name}明らかに格上だった。こういう負けは恥じゃない。総合力をもう少し上げてから、このレベルと当たろう`;
  if(A.sta<30)return "終盤にバテた。体力メニューを増やして、リードしたらポイントを守る指示も出そう";
  if(!scouted(B.f.id)&&B.f.camp!=="quest")return `相手の手の内を${B.f.name}知らなかった。次は映像を見て、対策練習をしよう${fix}`;
  if(bt&&bt[1]>=3)return `相手の${W[bt[0]]}を ${bt[1]}回もらった。ここを対策しないと${fix}`;
  if(B.landed>A.landed*1.3)return `明らかに多く打たれた。リングではカウンター待ちか間合い支配の指示を試そう${fix}`;
  return "負けは終わりじゃない。ワシはまだお前を信じてる。作戦を直して、また戻ってこい";}
function rinNote(F){const A=F.A;const best=Object.entries(A.wl).sort((a,b)=>b[1]-a[1])[0];return `命中 ${A.landed}/${A.thrown}回。一番効いた武器は${WNAME[best[0]]} (${best[1]}回）`;}
let LASTF=null; /* v1.80: the last fight, read by the gauntlet to carry HP between bouts */
function fightStart(quick){const U=UI.fight,b=U.b;AU.resume();
  U.F=newFight(b.ev&&typeof loyBoost==="function"?loyBoost(G.F[b.a]):G.F[b.a],G.F[b.b],{seed:(G.seed+G.week*131+b.b.length*7+(b.region?stableHash(b.id):0))>>>0, /* v1.91.47 (playtest): a regional bout fought again in the same week (underground retry) is a new fight, not a replay */rounds:b.rounds,tier:b.tier,planA:U.plan,gprepA:b.gprep||null,forceRage:!quick&&!(G.flags&&G.flags.rageShown)});U.F.dai=(DIFF[G.diff||"normal"]||DIFF.normal).ai;if(b.ev)U.F.ev=1;U.F.live=!quick;
  if(WAI_ACC[b.wai])U.F.A.careMor=WAI_ACC[b.wai];if(WAI_FMOR[b.wai])U.F.A.mor+=WAI_FMOR[b.wai];if(b.cheer)U.F.A.mor+=b.cheer*.01;U.F.A.mor+=trustBonus(G.F[b.a]);{const fam=(G.fam||{})[b.b]||0;if(fam)U.F.A.mor+=fam*.015;}setTactics(U.F,U.tac);if(b.otag||b.cond)applyFlavor(U.F,b);if(b.ev)U.F.A.sta=100;if(typeof crewApply==="function")crewApply(G,U.F.A,b); /* v1.89.31: event bouts ignore camp fatigue — the ladder shows full stamina, so start from it */if(b.carry){U.F.A.hp=Math.min(U.F.A.hp,b.carry.hp);U.F.A.sta=Math.min(U.F.A.sta,b.carry.sta);}if(b.carryB){U.F.B.hp=Math.min(U.F.B.hp,b.carryB.hp);U.F.B.sta=Math.min(U.F.B.sta,b.carryB.sta);} /* v1.91.327: Baiyok keeps her damage through the run */LASTF=U.F;
  if(quick){FS.init(null,fightBg(b)||"bg_local.webp",G.F[b.a],G.F[b.b]);const F=U.F;while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);(U.rdI=U.rdI||[]).push([F.A.instr||"none",F.B.instr||"none"]);const lg=fightRound(F);U.shown.push({rd:`第${F.round}ラウンド`},...lg);}fightEnd();return;}
  FS.init(null,fightBg(b)||"bg_local.webp",G.F[b.a],G.F[b.b]);AU.setTempo(104);AU.setHeat&&AU.setHeat(0);AU.startMusic();
  if(autoOK(U)&&SETTINGS.autoFight){if(autoBig(b))toast("大一番はAUTOオフで開始");else U.auto=true;}
  playRound();}
/* v1.91.548 (Man): AUTO — uses her skills and looks after the corner, so a routine bout can just be watched. A tap still does it by hand at any time.
   Remembered between bouts, but a big fight (walk-out music, underground, cup finals) always opens with it off. The corner it gives is worth two of three right (q .5): playing the corner yourself stays better. */
const AUTO_CARE=.5,AUTO_WAIT={1:3200,2:2400,3:1800};
const autoBig=b=>!!b&&(BIGFIGHT(b)||["cupfin","tigerfin"].includes(b.tier)||!!(b.region&&b.region.nlfinal));
function autoOK(U){if(!U||!U.F||U.tape||U.brawl)return false;const b=U.b||{};if(b.watch||(b.dream&&!b.ctrl))return false;return !(typeof gtOn==="function"&&gtOn()&&b.id===GT_BOUT);}
function autoBtn(U){return autoOK(U)?`<button class="btn sm autob${U.auto?" on":""}" data-act="fauto" aria-pressed="${!!U.auto}" title="AUTOがスキルとインターバルを担当">${PIX.loop}<span>AUTO</span></button>`:"";}
const autoGain=C=>{const g=C.gain||{};return [g.hp>0?`体力 +${g.hp}`:"",g.sta>0?`スタミナ +${g.sta}`:""].filter(Boolean).join(" · ")||"スタミナはもう満タン";};
/* v1.91.622 (Man: "sometimes AUTO does not go on to the next round"): a window waiting behind the ring (the Death Match draw, a popup) cannot be seen or closed from here, so it no longer holds AUTO; only what is open on this page does */
const autoHold=U=>!!(UI.confirmTowel||U.hint||U.cshow);
const autoPick=(U,F)=>{const r=aiCorner(F,F.A,F.B),L=nbCorner(U,F,r);return L.includes(r)?r:L[L.length-1];};
/* the start button fills up while AUTO waits, so the next round never comes as a surprise; picking another order starts the wait again */
function autoBar(U){return U.auto&&U.autoT&&!autoHold(U)?`<i class="cgauto" style="animation-duration:${U.autoMs}ms;animation-delay:-${Math.round(performance.now()-U.autoT)}ms"></i>`:"";}
function autoStop(U){clearTimeout(U.autoTm);U.autoT=0;}
function autoCorner(){const U=UI.fight,F=U&&U.F;if(!U||U.stage!=="corner"||!U.auto||!autoOK(U))return;const C=U.care;
  if(C&&C.mode!=="off"&&!C.done){C.done=true;C.auto=2;C.q=AUTO_CARE;careApply(U,C);}
  if(!U.pick)U.pick=autoPick(U,F);
  autoRun(U,AUTO_WAIT[UI.speed]||AUTO_WAIT[1]);render();}
function autoRun(U,ms){autoStop(U);U.autoT=performance.now();U.autoMs=ms;
  const loop=()=>{if(UI.fight!==U||U.stage!=="corner"||!U.auto||!U.autoT)return;if(autoHold(U))U.autoT=performance.now();else if(performance.now()-U.autoT>=U.autoMs){U.autoT=0;ACT.cgo();return;}U.autoTm=setTimeout(loop,150);};
  U.autoTm=setTimeout(loop,150);}
function playRound(){const U=UI.fight,F=U.F;if(FS.ground)FS.ground();fightMusic(F);F.B.instr=aiCorner(F,F.B,F.A);F.A.autoSkill=!!(U.auto&&autoOK(U));if(U.brawl||U.b.watch){F.A.instr=aiCorner(F,F.A,F.B);F.A.autoSkill=true;}(U.rdI=U.rdI||[]).push([F.A.instr||"none",F.B.instr||"none"]);roundBegin(F);
  const rng=mulberry32(F.seed+F.round);U.rng=rng;U.tiredShown=false;
  F.tier=F.tier||U.b.tier;const sl=startLine(F,rng);U.pending=[{rd:`第${F.round}ラウンド`,cap:{text:sl.text,side:"",heat:sl.heat},bell:true}];U.rban={n:F.round,t:performance.now(),last:F.round===F.rounds&&F.rounds>1};setTimeout(()=>{if(UI.fight&&UI.fight.rban)render();},1550);
  if(F.round===1&&!U.brawl&&!U.b.watch){const fl=G.flags=G.flags||{};if((fl.ptN||0)<=3)fl.ptN=(fl.ptN||0)+1;}
  U.stage="playing";fightMusic(F);render();tick();}
/* v1.91.517 (Man: "ควรมีเลขคะแนนเด้งขึ้น… สายเก็บแต้มก็ชนะได้"): the points the judges use, live. Same sum roundFinish() turns into 10–9: points landed this round plus 3 a knockdown */
const ptNow=F=>{const k=F.kd0||{A:0,B:0};return [F.A.rpts+(F.B.kd-k.B)*3,F.B.rpts+(F.A.kd-k.A)*3];};
const ptN=v=>Math.max(0,Math.round(v)); /* v1.91.521 (Man: "it shoots past a hundred"): shown as it is, no more ×10 — a punch is 1–2, a kick or knee 2–4 */
const PT_EV={hit:1,counter:1,kd:1,ko:1,check:1};
/* the exchange's points sit on its last scoring event, so the number pops with the blow that earned it */
function ptMark(F,X,p0){const p1=ptNow(F);F.ptC=F.ptC||[0,0];const d=[p1[0]-p0[0]+F.ptC[0],p1[1]-p0[1]+F.ptC[1]];F.ptC=[0,0];if(!X.length){F.ptC=d;return;}
  let i=-1;X.forEach((q,j)=>{if(q&&PT_EV[q.ev])i=j;});if(i<0)i=X.length-1;X.forEach((q,j)=>{if(q)q.pt=j>=i?p1:p0;});X[i].pd=d;}
/* the number floats up behind the fighter who earned it (body level: render() redraws the ring) */
function ptPop(d,p){if(!d||typeof document==="undefined")return;const c=document.getElementById("fstage");if(!c)return;const r=c.getBoundingClientRect();
  d.forEach((v,i)=>{const n=ptN(p[i])-ptN(p[i]-v);if(n<1)return;const s=i?FS.B:FS.A,x=s&&s.x?s.x/960:(i?.61:.39),el=document.createElement("b");el.className="ptpop "+(i?"b":"a");el.textContent="+"+n;el.style.left=(r.left+r.width*(x+(i?.1:-.1))+scrollX)+"px";el.style.top=(r.top+r.height*.4+scrollY)+"px";document.body.appendChild(el);setTimeout(()=>el.remove(),1100);});}
// v1.19: pull the next exchange only when the last one has been shown, so a skill pressed now shapes what follows
function feedRound(){const U=UI.fight,F=U.F;if(U.tape)return U.pending.length>0;
  while(!U.pending.length&&!roundDone(F)){const bA=(F.A.burst&&F.A.burst.k)||null,bB=(F.B.burst&&F.B.burst.k)||null,p0=ptNow(F),X=fightEx(F);for(const q of X)if(q&&q.ev){q.bA=bA;q.bB=bB;}ptMark(F,X,p0);U.pending.push(...X); /* v1.91.66: events carry the guard-burst state for the ring aura */
    if(!U.tiredShown&&F.ex>=8){for(const s of [F.A,F.B])if(s.sta<30){U.pending.push({tired:true,cap:{text:COM.tired[Math.floor(U.rng()*2)].replace("{x}",s.name),side:""}});U.tiredShown=true;}}}
  return U.pending.length>0;}
function fskill(id){const U=UI.fight;if(!U||U.stage!=="playing")return;const s0=staPts(U.F.A);const e=useSkill(U.F,U.F.A,id);if(!e)return;staPop(Math.round(staPts(U.F.A)-s0));U.pending.unshift(e);clearTimeout(U.timer);tick();}
/* v1.91.60: what each rank of an active skill costs in stamina (the in-fight "mana") */
/* v1.91.60: a "−14" floats off the gold stamina bar when the player fires a skill, so the cost is seen */
function staPop(d){if(!d||typeof document==="undefined")return;const m=document.querySelector(".fside.a .meter.thin");if(!m)return;const r=m.getBoundingClientRect(),el=document.createElement("b");el.className="stapop "+(d<0?"neg":"pos");el.textContent=`${d<0?"−":"+"}${Math.abs(d)} ⚡`;el.style.left=(r.left+r.width*.5+scrollX)+"px";el.style.top=(r.top+scrollY-4)+"px";document.body.appendChild(el);setTimeout(()=>el.remove(),1300);}
/* v1.91.83: sprite-only fighters (quest foes, Naka League, prodigies) have no cut-in portrait — show the shouting frame of their sheet instead */
/* v1.91.94 (Man): the skill cut-in shows the painted portrait whenever one exists (the Naga team, Ladda, the regional champions showed a blown-up sprite) — face framed from the scene-portrait measurements */
/* v1.91.318 (Man): quest/event foes that have a painted portrait (the helmet gang, the Christmas Santa gang, Ai Tum and Ai Tuy, Nang Tani, Petchara) show it in the skill cut-in instead of a blown-up pixel sprite — sprite name → portrait, face framed from the portrait's measurements */
const CUT_PORT={dr_chai:"npc_dr_chai_fight",khing:"npc_khing_angry",rg_jinlong2:"npc_hialong_angry",rg_chaytrae2:"npc_suea_angry",rg_russian2:"npc_boris",baiyok:"npc_baiyok_black_angry",baiyok_white:"npc_baiyok_white_angry",gang4:"npc_gang_goldblack",gang5:"npc_gang_boss",gangsilver:"npc_gang_silver",petchara:"npc_petchara",tani:"npc_tani_angry",morphi:"npc_morphi_confident",gang1:"npc_gang2"}; /* v1.91.41x: the red helmets (gang1, gang2) use Man's red-helmet street fighter (a/npc_gang2.webp), the black-red helmet (gang3) is cut from his flame-riders crew art (a/npc_gang3.webp), Mor Phi his confident portrait */
const CUT_FIT={"npc_dr_tiger":[1.333,-0.496,0.49],"npc_dr_fourlines":[1.497,-0.662,0.525],"npc_dr_allstyle":[1.294,-0.455,0.528],"npc_dr_king":[1.864,-1.027,0.537],"npc_dr_daeng":[1.279,-0.439,0.5],"npc_dr_chai_fight":[1.517,-0.676,0.486],"npc_gang1_xmas":[1.692,-0.796,0.495],"npc_gang2_xmas":[1.692,-0.803,0.493],"npc_gang3_xmas":[1.692,-0.8,0.528],"npc_gang4_xmas":[1.692,-0.796,0.476],"npc_gang5_xmas":[1.692,-0.798,0.467],"npc_gangsilver_xmas":[1.692,-0.801,0.494],"npc_thief":[1.158,-0.212,0.3],"npc_thief2":[1.467,-0.578,0.4],"npc_thief_xmas":[1.375,-0.408,0.31],"npc_thief2_xmas":[1.467,-0.512,0.36],"npc_tani_angry":[2.468,-1.552,0.478],"npc_tani_xmas":[1.692,-0.798,0.466],"npc_gang2":[1.375,-0.531,0.527],"npc_gang3":[0.759,0.094,0.62],"npc_morphi_confident":[1.76,-0.895,0.5]};
function cutPortKey(f){if(!f||!f.sprite)return "";const s=String(f.sprite).replace(/_sheet$/,"");return CUT_PORT[s]||("npc_"+s);}
function cutPicArt(id){const f=typeof G!=="undefined"&&G.F&&G.F[id];let k=f&&f.nl?(f.nl==="ladda"?"lada_fight_angry":`nl_${f.nl}_por`):`${id}_fight_angry`;
  if(typeof STANDFIT==="undefined")return "";if(!STANDFIT[k]&&!CUT_FIT[k]&&f&&f.sprite&&!f.nl){const pk=cutPortKey(f);if(STANDFIT[pk]||CUT_FIT[pk])k=pk;}
  if(!STANDFIT[k]&&!CUT_FIT[k])return "";const fk=STANDFIT[k]||CUT_FIT[k],d=.22/fk[0],ch=1-(.83-.22-fk[1])/fk[0],cr=ch-d,hp=125/d;
  return `<img class="cut-art" src="${standArt(k)}" alt="" style="height:${hp.toFixed(0)}%;top:${(46-(cr+.55*d)*hp).toFixed(0)}%;left:50%;transform:translateX(${(-fk[2]*100).toFixed(1)}%) skewY(4deg)">`;}
/* v1.91.193: fetch both fighters' cut-in art while the pre-fight screen is up */
function warmCut(id){try{const h=cutPicArt(id);const m=h&&h.match(/src="([^"]+)"/);if(m)warm(m[1]);}catch(e){}}
/* retest 17 Dec (Man: "NPC skill cut-in shows nothing"): plain NPC fighters have no portrait and no sprite id — show the shouting frame of the sheet they fight with */
const CUT_SHEET_URL=new WeakMap();
function cutSheetUrl(f){try{const sh=typeof sheetFor==="function"?sheetFor(f):null;if(!sh)return "";if(sh instanceof HTMLCanvasElement){let u=CUT_SHEET_URL.get(sh);if(!u){u=sh.toDataURL();CUT_SHEET_URL.set(sh,u);}return u;}return sh.src||"";}catch(e){return "";}}
function cutPic(id){const art=cutPicArt(id);if(art)return art;const f=typeof G!=="undefined"&&G.F&&G.F[id];if(f&&f.sprite)return `<div class="cut-spr" style="background-image:url('${ASSET}${f.sprite}_sheet.webp')"></div>`;
  if(f&&!f.canon){const u=cutSheetUrl(f);if(u)return `<div class="cut-spr npc" style="background-image:url('${u}')"></div>`;}return `<img src="${standArt(id+"_fight_angry")}" alt="">`;}
function skCostLine(sk,r){const k=skillKind(sk).k,c=SK_COST[k]||SK_COST.atk;if(!c[2])return `<p class="skcost-l">⚡ スタミナ不要 · スタミナを回復</p>`;return `<p class="skcost-l">⚡ 試合中のスタミナ消費：${c.map((v,i)=>`<span class="${i+1===r?"on":""}">段階 ${i+1} · ${v}</span>`).join("")}</p>`;}
function skillBarHTML(){const U=UI.fight,F=U.F;const L=fightSkills(F.A);if(!L.length)return `<span class="meta skhint">まだスキルがない · レベルが上がったら選手データでスキルを強化しよう</span>`;const slots=[0,1,2].map(i=>L[i]);
  return `<div class="skbar2" role="group" aria-label="スキル${F.A.skRound?"（このラウンドは使用済み）":""}">${slots.map(k=>{if(!k)return `<span class="skbtn2 empty">空き</span>`;const c=skCost(k),cd=skCdLeft(F,F.A,k.id),poor=!cd&&staPts(F.A)<c-1e-9;return `<button class="skbtn2 ${k.k}${poor?" poor":""}${cd?" cd":""}" data-act="fskill" data-v="${k.id}" ${cd||F.A.skRound||F.over||poor?"disabled":""} title="${esc(k.name)} · ${esc(SKILL_KIND_NAME[k.k])}${c?` · スタミナ消費 ${c}`:""}${poor?" · スタミナが足りない":""}${cd?" · 1R休み":""}">${typeof skaPic==="function"&&hasTree(F.A.f.id)?skaPic(F.A.f.id,skillDef(F.A.f.id,k.id)||k):PIX["sk_"+k.k]}<b>${esc(k.name)}</b><i class="skcost">${cd?"1R休み":c?`⚡${c}`:"⚡+"}</i></button>`;}).join("")}</div>`;}function sideOf(e,F){if(e.s==="A"||e.s==="B")return e.s;if(e.mside)return e.mside;return e.an===F.A.name?"A":"B";}
/* v1.89.8: sarama follows the fight — slow feeling-out in round 1, fastest in the deciding round, a surge late in each round and after a knockdown.
   5-round bouts keep the stadium shape: 3–4 hottest, 5 eases off when someone is clearly ahead (dancing the round out). */
/* v1.91.514 (Man: "no piphat in the fight any more"): her mid-bout thoughts switch to the wai khru music and nothing switched back — the rest of the bout stayed slow. Any fight-music update now brings the fight band back first */
function fightMusic(F,surge){if(!F||!AU.setTempo)return;if(UI.fight&&UI.fight.F===F&&AU.mode&&AU.mode!=="fight"&&AU.startMusic){try{AU.startMusic();}catch(e){}}const R=Math.max(1,F.rounds||3),r=Math.min(F.round||1,R);
  let p=R<=1?1:(r-1)/(R-1);if(R>=5){const sc=F.cards.reduce((x,c)=>x+c[0]-c[1],0);p=[0,.25,.75,1,Math.abs(sc)>=2?.45:1][r-1];}
  const late=(F.ex||0)>=EX_PER_ROUND*.7?1:0,kd=F.musicKd&&performance.now()-F.musicKd<9000?1:0;
  AU.setTempo(Math.round(104+p*54+late*8+kd*10+(surge||0)*4));AU.setHeat&&AU.setHeat(Math.round(p*2)+(late||kd?1:0));}
function tick(){const U=UI.fight;if(!U||U.stage!=="playing")return;
  if(U.brawl&&U.brawl.asked<BRAWL_AT.length&&(U.F.ex||0)>=BRAWL_AT[U.brawl.asked]){U.stage="talk";U.brawl.q=brawlPrompt(U);AU.sfx("ui");render();return;}
  if(U.b.think&&(U.thinkI||0)<U.b.think.length&&(U.F.ex||0)>=THINK_AT[U.thinkI||0]){U.stage="talk";U.thinkI=U.thinkI||0;if(!U.thinkMus){U.thinkMus=1;AU.startMusic("waikhru");}AU.sfx("ui");render();clearTimeout(U.thinkT);U.thinkT=setTimeout(()=>{if(UI.fight===U&&U.stage==="talk")thinkNext();},7000);return;} /* v1.91.327: her thoughts, mid-bout */
  if(!U.pending.length&&!feedRound()){if(U.tape){tapeRoundEnd();return;}roundFinish(U.F);roundEnd();return;}
  const e=U.pending.shift();U.shown.push(e);const F=U.F;const now=performance.now();let wait=1500;if(e.pd&&!ptStreet(F))setTimeout(()=>{if(UI.fight===U)ptPop(e.pd,e.pt);},170);
  if(e.bell){AU.sfx("bell");U.caption=e.cap;}
  else if(e.tired){U.caption=e.cap;wait=1300;}
  else if(e.ev==="fin"&&typeof finShow==="function")wait=finShow(U,e,F,now); /* v1.91.564 finishers (rgfin.js) */
  else if(e.ev){const sd=sideOf(e,F);FS.play({...e,side:sd},now);if(e.sc&&typeof scPop==="function")scPop(e.sc);FS.burst&&FS.burst(e);if(e.ev==="skill"&&FS.skill)FS.skill(sd,e.skrow||0,e.skk,now);if(e.ev==="rage"&&FS.rage)FS.rage(sd,now);{const bl=boothCall(U,e,F,sd);if(bl)U.caption=bl;} /* v1.91.560: the booth keeps its own clock (booth.js) */
    if(e.fin)finPlay(U,e,sd,F,now);
    else if(e.ev!=="skill"){const sp=spPick({...e},sd,F,U.rng);if(sp&&sp.mv&&sp.mv.lite){FS.special(sp,F.round||1,now);AU.cheer(.6);U.spWait=900;}else if(sp){FS.special(sp,F.round||1,now);const n=F[sp.side].f.name,R=[typeof finWord==="function"&&finWord()?`出たー、大技だ!! ${sp.name}!!`:`出たー、必殺技だ!! ${sp.name}!!`,`${n}が放つ${sp.name}!! 会場総立ち!`,`これぞ${sp.name}!! 本物ですよ皆さん!!`];
      U.caption={text:R[Math.floor(U.rng()*R.length)],side:sp.side,heat:fightHeat(F)};AU.cheer(1);U.spWait=1900;}}
    if(e.ev==="hit"||e.ev==="counter"){AU.sfx(e.w||"punch");if(e.crit)AU.cheer(.8);}
    if(e.ev==="miss"){AU.sfx(e.mk==="guard"?"rfguard":e.mk==="check"?"rfcheck":"rfdodge");wait=1150;}
    const rcc=typeof rcOn==="function"&&rcOn(U,e);if(e.ev==="kd"){if(!rcc)AU.sfx("kd");wait=2300;F.musicKd=performance.now();}
    if(e.ev)fightMusic(F);
    if(e.ev==="ko"&&rcc)wait=3100;else if(e.ev==="ko"){AU.sfx("kd");AU.cheer(1);wait=3100;FS.slowmo&&FS.slowmo(now,1100);if(navigator.vibrate&&SETTINGS.sfx!==false)try{navigator.vibrate([40,60,120])}catch(_){}}
    if(e.ev==="cut"){wait=1700;if(typeof spCut==="function"&&spCut(U))wait=2300;} /* v1.91.561: the ringside sponsor pays by the stitch (spon.js) */
    if(e.ev==="wake"){AU.sfx("kd");AU.cheer(.9);wait=2200;}
    if(e.ev==="skill"&&e.skrow>=4&&SPECIALS[e.rid]){/* v1.88: a Lv.14/Lv.22 move pressed (or used by the AI) plays the heroine's special sheet */
      const mv=e.skk==="atk"?spSheet(e.rid,e.w):e.skk==="def"?spSheet(e.rid,null,"def"):null;FS.special({side:sd,mv,w:e.w,kind:e.skk,name:e.skn},F.round||1,now);
      U.caption={text:typeof finWord==="function"&&finWord()?`${e.an}が大技「${e.skn}"!!`:`${e.an}が必殺技「${e.skn}"!!`,side:sd,heat:fightHeat(F)};AU.sfx("kd");AU.cheer(1);wait=2000;}
    else if(e.ev==="skill"){U.cutin={id:e.rid,name:e.an,side:sd,t:now,skill:e.skn,kind:e.skk,w:e.w};AU.sfx(e.skk==="rec"?"level":"kd");AU.cheer(.7);wait=2000;setTimeout(()=>{if(UI.fight&&UI.fight.cutin&&UI.fight.cutin.t===now){UI.fight.cutin=null;render();}},1900);}
    if(e.ev==="rage"&&!e.fin){if(sd==="A"){G.flags=G.flags||{};G.flags.rageShown=true;}U.cutin={id:e.rid,name:e.an,side:sd,t:now};AU.sfx("kd");AU.cheer(1);wait=2200;setTimeout(()=>{if(UI.fight&&UI.fight.cutin&&UI.fight.cutin.t===now){UI.fight.cutin=null;render();}},2000);}}
  if(U.spWait){wait=Math.max(wait,U.spWait);U.spWait=0;}if(U.finW){wait=U.finW;U.finW=0;}
  if((e.ev==="kd"||e.ev==="ko")&&typeof rcStart==="function"){const ms=rcStart(U,e,sideOf(e,F),now);if(ms)wait=ms*spdK();} /* v1.91.561: slow motion, then the referee counts (refcount.js) */
  render();U.timer=setTimeout(tick,(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches?400:wait)/spdK());}
function fskip(){const U=UI.fight;clearTimeout(U.timer);if(U.tape){U.shown.push(...U.pending.filter(x=>!x.bell));U.pending=[];tapeRoundEnd();return;}while(!roundDone(U.F))U.pending.push(...fightEx(U.F));const rest=U.pending.filter(x=>!x.bell&&!x.tired);U.shown.push(...rest);U.pending=[];
  const ko=rest.find(x=>x.ev==="ko");if(ko)FS.play({...ko,side:sideOf(ko,U.F)},performance.now());roundFinish(U.F);roundEnd();}
function roundEnd(){const U=UI.fight;clearTimeout(U.timer);const F=U.F;if(U.brawl){brawlEnd();return;}
  if(F.over){fightEnd();return;}  if(U.b.watch){AU.sfx("bell1");U.caption={text:boothEnd(U),side:""};render();U.timer=setTimeout(()=>{if(UI.fight===U)playRound();},1800);return;} /* v1.91.327: no corner in a watch-only bout */
  AU.sfx("bell1");U.caption={text:boothEnd(U),side:""};U.stage="corner";U.care={mode:"order",need:careNeeds(F),got:[],done:false}; /* v1.89.1: only the order puzzle, as before v1.87.6; card / oil games stay in the code for an outside mini-game later */ /* v1.89.1: corner mini-games are off for now (too tiring every break) — coach Daeng gives a normal corner; newCare/cardSeq/oil stay for an outside mini-game later */U.pick=null;U.hint=false;if(F.A.hp<35&&!U.towelAsked&&F.round<F.rounds){U.towelAsked=true;UI.confirmTowel=true;UI.towelCoach=true;AU.sfx("miss");}render();if(U.auto)autoCorner();}
/* v1.88 corner care comes in three flavours: the order puzzle, a face-down card, or a fast oil massage */
function newCare(F){const r=Math.random(),mode=r<.5?"order":r<.75?"card":"oil";
  if(mode==="card")return {mode,deck:[1.4,1,1,.6,-.3],pos:[0,1,2,3,4],phase:"show",flip:-1,done:false};
  if(mode==="oil")return {mode,taps:0,t0:0,done:false,secs:F.round<=1?10:F.round===2?9:8,phase:"pour"};return {mode,need:careNeeds(F),got:[],done:false};}
/* v1.88: after the towel — she is safe, but it hurts her pride (morale −8 is applied in applyResult) */
function towelScene(f){const L={kati:["わたし、まだ立てます、クルー… タオルはまだ投げないで","sad"],mali:["マリ、まだいけます！ …なんで投げるの","sad"],rin:["データでは私にはまだ12%の勝機がありました。…わかります。でも、納得はしていません","sad"],ploy:["…生まれて初めて、私のためにタオルを投げた人がいた。覚えておいて","angry"],fah:["ファーはまだ負けてない!! 誰がタオル投げたの!! …クルー？ ファー、3日間クルーに怒ってるから","angry"]}[f.id];
  const R={kati:"じいさんには、こんなに心配させる孫はいなかったからな",mali:"マリが明日笑えるところを見たいからだ。病院で寝てるところじゃない",rin:"納得しなくていい。まず治してから、ワシと言い合いに来い",ploy:"覚えとけ。ワシも、プロイがまだ立ってたことを覚えておく",fah:"3日で十分だ。4日目は練習に来い"}[f.id]||"大丈夫だ。次の試合がある";
  const me=L?{n:f.id,f:L[1],l:"fight",t:L[0]}:{n:"npc",who:f.name,t:"まだいけたのに… でも、ありがとうございます"};
  return [{n:"coach",t:`すまない、${f.name}。これ以上倒れるところは見たくなかった`},me,{n:"coach",t:R},{n:"nar",t:`${f.name} ひどいケガは増えなかったが、士気が8下がった`}];}
/* v1.89.11: Valentine brawl — both sides on auto for one round; three times the player can shout from ringside */
const BRAWL_AT=[2,6,9];
function openBrawl(a,b,hard,done){AU.resume&&AU.resume();UI.modal=null;
  UI.fight={b:{a,b,tier:"exhibition",rounds:1,brawl:true,hard,bg:gymBg()},done,stage:"pre",plan:"balanced",tac:{focus:"auto",pace:"steady",target:"body"},F:null,shown:[],pending:[],timer:null,res:null,caption:null,brawl:{sc:0,asked:0,q:null,stopped:false}};
  fightStart(false);}
function brawlPrompt(U){const k=U.brawl.asked,T=BRAWL_TALK[k],who=k===0?U.b.a:k===1?U.b.b:null,rng=mulberry32((U.F.seed||1)+k*97);
  return {ctx:T[0],who,line:who?vx(G,who,BRAWL_MID):"",opts:[...T[1]].sort(()=>rng()-.5)};}
function brawlTalkHTML(){const U=UI.fight,q=U.brawl&&U.brawl.q;if(!q)return "";
  return `<div class="btalk px" role="dialog" aria-label="止めに叫ぶ"><p class="meta">${esc(q.ctx)}</p>${q.who?`<div class="btline"><img class="face sm" src="${faceSrc(q.who,"angry")}" alt=""><span><b>${esc(G.F[q.who].name)}</b>${esc(q.line)}</span></div>`:""}
   <small class="meta">リングサイドから叫ぶ（${U.brawl.asked+1}/${BRAWL_AT.length})</small><div class="btopts">${q.opts.map((o,i)=>`<button class="copt" data-act="fbrawl" data-v="${i}">${esc(o[0])}</button>`).join("")}</div></div>`;}
/* v1.91.327 (Man): a box like the quarrel box, but no choices — Baiyok's thoughts about the one in front of her, one line at a time; the fight waits */
const THINK_AT=[2,6,11];
function thinkHTML(){const U=UI.fight,L=U.b.think||[],t=L[U.thinkI||0];if(!t)return "";
  return `<div class="btalk px think" role="dialog" aria-label="心の声"><div class="btline"><img class="face sm" src="${faceSrc(t.n||"prod_B",t.f||"sad","fight")}" alt=""><span><b>${esc(G.F[t.n||"prod_B"].name)} · 心の声</b><i>${esc(t.t)}</i></span></div><button class="btn sm" data-act="fthink">タップで次へ ▸</button></div>`;}
function thinkNext(){const U=UI.fight;if(!U||U.stage!=="talk"||!U.b.think)return;clearTimeout(U.thinkT);U.thinkI=(U.thinkI||0)+1;U.stage="playing";U.thinkMus=0;fightMusic(U.F);render();U.timer=setTimeout(tick,600);}
function brawlPick(i){const U=UI.fight;if(!U||!U.brawl||!U.brawl.q)return;const o=U.brawl.q.opts[i];if(!o)return;
  U.brawl.sc+=o[1];U.brawl.q=null;U.brawl.asked++;U.caption={text:o[2],side:""};AU.sfx(o[1]>=2?"level":"ui");if(o[1]<0)AU.cheer(.8);
  if(U.brawl.asked>=BRAWL_AT.length&&U.brawl.sc>=5){U.brawl.stopped=true;U.stage="playing";render();U.timer=setTimeout(brawlEnd,1800);return;}
  U.stage="playing";render();U.timer=setTimeout(tick,1600/spdK());}
function brawlEnd(){const U=UI.fight;if(!U||U.stage==="done")return;clearTimeout(U.timer);U.stage="done";const F=U.F;AU.sfx("bell1");
  U.caption={text:U.brawl.stopped?"2人が同時にガードを下ろす。このラウンドはここまで":"ラウンド終了！ どちらも一歩も引かない",side:""};render();}
function brawlDoneHTML(){const U=UI.fight,B=U.brawl;
  return `<div class="res px brawlres"><h3>${B.sc>=5?"止められた":"止められなかった"}</h3><p class="meta">${B.sc>=5?"あなたの言葉で2人とも落ち着いた":"2人ともまったく聞いてくれない"} · この試合は結果に数えない。誰もケガしていない</p>
   <button class="btn primary big" data-act="fbrawldone">進む ▸</button></div>`;}
function fightEnd(){const U=UI.fight;if(U.brawl){brawlEnd();return;}U.stage="done";{const w=U.F.result.win;U.bubble=postBubble(U.F.B.f,w==="A"?"lose":w==="B"?"win":"draw",(U.F.seed>>>3)+G.week+[...U.F.B.f.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,0)+(G.cal||[]).length*7,U.F.A.f);}AU.startMusic("hub");if(!(FS.kw&&FS.kw.mine&&FS.kw.on))setTimeout(()=>AU.sfx(U.F.result.win==="A"?"win":U.F.result.win==="B"?"lose":"bell1"),200);
  const me=G.F[U.b.a];if(me.injury&&!U.b.ev)me.trust=clamp(me.trust-12,0,100);
  U.res=applyResult(G,U.F,U.b);if(!U.b.ev)U.b.fought=1;/* v1.91.593: see fixSave */if(U.b.dm)U.b.result=dmWinFrom(U.F);if(!U.b.ev)me.prepBonus=false;if(U.b.tier==="final"||U.b.tier==="semi")finishBracket(G,U.b,U.F);
  const r=U.F.result;if(FS.A){if(r.win==="A"){FS.A.win=true;FS.A.anim="win";}else if(r.win==="B"){FS.B.win=true;FS.B.anim="win";}}
  AU.cheer(r.win==="A"?1:.4);
  U.caption={text:r.win==="A"?`${me.name} の勝ち！ ${r.type}`:r.win==="D"?"引き分け":`${G.F[U.b.b].name} の勝ち · ${r.type}`,side:r.win==="A"?"A":"B"};
  if(!U.b.ev)G.log.push(`${me.name} ${r.win==="A"?"勝ち":r.win==="B"?"負け":"引き分け"} ${G.F[U.b.b].name} (${r.type})`);
  if(G.F[U.b.b].canon){G.faceoffLast=G.faceoffLast||{};G.faceoffLast[`${U.b.a}_${U.b.b}`]={win:r.win,week:G.week};
    G.faceoffStats=G.faceoffStats||{};const key=`${U.b.a}_${U.b.b}`,s=G.faceoffStats[key]=G.faceoffStats[key]||{w:0,l:0,d:0};s[r.win==="A"?"w":r.win==="B"?"l":"d"]++;}
  {const op=G.F[U.b.b];/* v1.91.166 (Man): the morning-after news came too often — now only semi/final, or a named rival at most once a month; trip, gang and underground bouts have their own scenes */
  const RB=U.b.region,cool=gameWeek(G)-(G.aftLast==null?-99:G.aftLast)>=4;
  if(r.win!=="D"&&!TIER[U.b.tier].off&&!U.b.ev&&(RB?(RB.dest&&!RB.local&&!RB.lr&&!RB.series&&r.win==="A"&&cool&&Math.random()<.34):(U.b.tier==="semi"||U.b.tier==="final"||op.canon&&cool)))G.lastBig={a:me.id,b:op.id,win:r.win,wk:G.week,absWeek:gameWeek(G),shown:false};}
  if(r.win==="B"&&!U.b.ev){const F=U.F,st=s=>({landed:s.landed,thrown:s.thrown,wl:{...s.wl},sta:Math.round(s.sta),kd:s.kd,legs:Math.round(s.legs)});
    G.losses=(G.losses||[]).concat([{wk:G.week,absWeek:gameWeek(G),a:me.id,b:U.b.b,type:r.type,round:r.round,cards:F.cards.map(c=>[...c]),A:st(F.A),B:st(F.B),sc:scouted(U.b.b),od:Math.round(ovr(G.F[U.b.b].a)-ovr(me.a)),plan:U.plan||"balanced",tg:(F.A.tac&&F.A.tac.target)||"",care:U.careOK||0,why:lossWhy(F),x:lossSnap(F),tape:tapeMake(U)}]).slice(-6);G.losses.slice(0,-2).forEach(l=>{delete l.tape;});}
  U.afterScene=r.towel?towelScene(me):((typeof tigerResultScene==="function"&&tigerResultScene(G,U.b,r.win))||(typeof vecResultScene==="function"&&vecResultScene(G,U.b,r.win))||(typeof pdResultScene==="function"&&pdResultScene(G,U.b,r.win))||prodigyResultScene(G,U.b,r.win)||vectorResultScene(G,U.b,r.win));
  save();render();}

// ---------- actions ----------
function giftScene(id,res){const f=G.F[id];const mood=res.t==="dislike"?"pout":res.t==="love"?"flustered":"happy";
  playScene([{n:id,f:mood,l:"casual",t:(((res.c||0)>1||res.n)&&res.t!=="dislike"&&giftAgainLine(id,res.t,Math.max(res.n||0,(res.c||1)-1),res.g))||(GIFTS[res.g].souv&&souvLine(id,res.g,res.t))||(GIFT_TALK_PERSONAL[id]&&GIFT_TALK_PERSONAL[id][res.g])||((GIFT_TALK[id]&&GIFT_TALK[id][res.g])||GIFT_LINES[id][res.t])},{n:"nar",t:res.gain>0?(res.n>=2?`親密度：${f.name} +${res.gain} · 最近もらいすぎたので、上がり方が少なめ`:`親密度：${f.name} +${res.gain}`)
      :res.t==="dislike"?`${f.name}笑顔で受け取ってくれたけど、まだお気に入りではないかも · 親密度は変わらない`:heartCapped(G,f)?`${f.name}大喜び · この章のハートが最大になった`:f.bond>=100?`${f.name}大喜び · 親密度が満タンになった`:`${f.name}喜んでるけど、最近これをもらいすぎかも。別の物にしてみよう`},
    ...((()=>{const k=f.giftTot===5?0:f.giftTot===10?1:-1;if(k<0||!GIFT_FREQ[id]||(f.giftFreq||0)>k)return [];f.giftFreq=k+1;
      return [...GIFT_FREQ[id][k].map(s=>({...s,l:"casual"})),k===1?{inject:G2=>{add(G2,id,"bond",3);G2.F[id].morale=Math.min(100,G2.F[id].morale+8);return [{n:"nar",t:`お返しのプレゼント：${f.name} · 親密度 +3 · 士気${f.name} +8`}];}}:{inject:()=>[]}];})()),
    ...(id==="fah"&&(f.giftTot||0)>=7&&G.seen&&!G.seen.fah_treat?(G.seen.fah_treat=true,FAH_TREAT.map(x=>x.choice?x:{l:"casual",...x})):[])],()=>{AU.startMusic("hub");render();},{bg:f.camp==="player"?"gym":id==="prod_B"?"river_dawn":"cafe"/* v1.91.295: a gift outside the camp no longer happens at a night temple fair — Baiyok at her riverside spot, anyone else over coffee */,look:"casual"});}
function goalHidden(){try{return localStorage.getItem("mtm-goalhide")==="1"}catch(e){return !!UI.goalHide}}
function beginFight(quick){if(!UI.fight||!UI.fight.b||UI.fight.stage!=="pre")return; /* v1.91.282: a second tap on Start while the wai khru scene holds the fight crashed; and a tap after the bout began (or ended) re-ran it and applied the result twice */const b=UI.fight.b,op=G.F[b.b],first=!(G.flags&&G.flags.waiSeen); /* v1.91.237: the iris plays right as the ring opens, after any wai khru / intro lines */
  if(!b.waiDone&&(first||b.tier==="semi"||b.tier==="final"||op.canon||op.camp==="rival"||waiBig(b))){b.waiDone=true;
    const sc=waiKhruScene(b);G.flags=G.flags||{};G.flags.waiSeen=true;(G.waiMet=G.waiMet||{})[foeKey(b)]=1;const keep=UI.fight;UI.fight=null;AU.startMusic("waikhru");
    playScene(sc,()=>{UI.fight=keep;if(!quick)flSlam(b,()=>{if(UI.fight&&UI.fight.b===b)fightStart(quick);});else fightStart(quick);},{bg:(fightBg(b)||"bg_local.webp").replace(/^bg_|\.webp$/g,""),look:"fight"});return;}
  if(!quick){if(UI._iris)return;AU.resume();flSlam(b,()=>{if(UI.fight&&UI.fight.b===b)fightStart(quick);});}else fightStart(quick);}
const ACT={
  goalrank:()=>{UI.tab="fights";UI.fsub="rank";UI.rview="season";AU.sfx&&AU.sfx("ui");render();},
  goaltog:()=>{const h=!goalHidden();UI.goalHide=h;try{localStorage.setItem("mtm-goalhide",h?"1":"0")}catch(e){}render();},
  spotnext:()=>{UI.spot++;if(UI.spot>=SPOT.length){UI.spot=null;G.seen.spot=true;save();}render();},
  spotskip:()=>{UI.spot=null;G.seen.spot=true;save();render();},
  tapstart:()=>{ /* v1.91.574 (Man): a tap opens the menu over the poster, and the clips carry on behind the buttons after a moment (v1.91.377 kept the playing clip there) */
    if(ATTRACT.menu&&loadSave())ATTRACT.menu();
    else if(ATTRACT.stop)ATTRACT.stop();else{if(ATTRACT.el){ATTRACT.el.remove();ATTRACT.el=ATTRACT.vid=null;clearTimeout(ATTRACT.T);}if(ATTRACT.snd){ATTRACT.snd.remove();ATTRACT.snd=null;}}AU.resume();AU.sfx("level");AU.startMusic("title");UI.title="menu";if(!loadSave()){ACT.beginNew(1);ACT.startGame();return;} /* v1.91.357 (Man): first visit skips the manager creator — a random look and the default name; name and look can be changed later in Settings → แก้ไขตัวละคร */render();},iaclose:()=>{UI.iaClosed=1;render();},
  newgame:()=>{UI.delSlot=null;UI.owSlot=null;UI.modal={type:"slots",mode:"new"};render();},
  pickslot:d=>{const i=+d.v;if(loadSlot(i)){UI.owSlot=i;render();return;}ACT.beginNew(i);},
  confirmow:()=>{const i=UI.owSlot;UI.owSlot=null;ACT.beginNew(i);},cancelow:()=>{UI.owSlot=null;render();},
  openload:()=>{UI.slotDel=false;UI.delSlot=null;UI.owSlot=null;UI.modal={type:"slots",mode:"load"};render();},
  loadslot:d=>{backupSlot(+d.v);const s0=loadSlot(+d.v);if(!s0)return;const s=safeFix(s0);if(!s){toast("このセーブはこのバージョンでは開けない。データは全部残っていて、消えていない");return;}G=s;const pk=G.F.ploy&&G.F.ploy.skills;if(pk&&pk.korat){G.F.ploy.skills={kr_swing:2,captain:1};}UI.slot=+d.v;tabClaim(UI.slot);UI.tab="home";UI.modal=null;UI.advCache={};withArt(()=>{if(opResume())return;AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}maybeWhatsNew();render();});},
  slotdel:()=>{UI.slotDel=!UI.slotDel;UI.delSlot=null;render();},
  askdelslot:d=>{UI.delSlot=+d.v;render();},canceldel:()=>{UI.delSlot=null;render();},
  delslot:()=>{clearSave(UI.delSlot);UI.delSlot=null;UI.slotDel=false;if(!loadSave())UI.modal=null;render();},
  beginNew:i=>{try{MGRP.warm({gender:"m"});MGRP.warm({gender:"f"});}catch(e){}UI.slot=i;UI.modal=null;AU.startMusic("hub");UI.creator={name:"",...CHIBI.randomManager(Math.random),gender:"m",diff:"normal",outfit:"tee",hat:"none",glasses:"none"};UI.modal=null;render();},
  fullscreen:()=>{const d=document,e=d.documentElement,no=()=>toast("このブラウザは全画面にできない。代わりにゲームをホーム画面に追加してみて");
    try{if(fsOn()){(d.exitFullscreen||d.webkitExitFullscreen).call(d);}else{const r=(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:"hide"});if(r&&r.catch)r.catch(no);}}catch(x){no();}},
  copyseed:()=>{const v=G.seedText||String(G.seed);const ok=()=>toast("seedをコピーした："+v);try{navigator.clipboard.writeText(v).then(ok,()=>toast("seed: "+v));}catch(e){toast("seed: "+v);}},
  petplay:d=>{const i=+d.v,p=(G.pets||[])[i];if(!p||!petPlay(G,i))return;AU.sfx&&AU.sfx("ui");const PL={cat:"仰向けになってお腹をかかせる",dog:"リングの周りでボールを追いかけ回す",rooster:"みんなが笑うまで鳴いてみせる",turtle:"頭を出して、ゆっくりなでてもらう"};
    toast(`${p.name} ${PL[p.k]} · ${PETS[p.k].eff}`);save();render();},
  petnamesave:d=>{const p=(G.pets||[])[+d.v];const v=((document.getElementById("petname")||{}).value||"").trim();if(p&&v){p.name=v.slice(0,12);toast(`名前は「${p.name}」に決めた`);}UI.modal=UI.modalQ||null;UI.modalQ=null;save();render();},
  cardhint:d=>{const C=CARDS[d.v];if(C)toast(C.g?"このカードはガチャで手に入る":`入手方法：${C.hint||"ストーリーを進めていく"}`);},
  petren:d=>{if(UI.modal&&UI.modal.type==="pets")UI.modalQ=UI.modal;UI.modal={type:"petname",i:+d.v};render();setTimeout(()=>{const el=document.getElementById("petname");if(el){el.focus();el.select();}},60);},
  gacha:()=>{const r=gachaPull(G);if(!r)return;if(CARDS[r.id]&&CARDS[r.id].r==="SSR")setTimeout(()=>buzz([60,50,60,50,200]),1400);AU.sfx&&AU.sfx(CARDS[r.id].r==="SSR"||CARDS[r.id].r==="SR"?"level":"ui");save();UI.modal={type:"gacha",res:r};render();},
  albf:d=>{UI.albF=d.v;render();},
  album:()=>{const from=UI.modal&&UI.modal.type;if(from!=="card"&&from!=="gbox")UI.albY=0;UI.modal={type:"album"};render();albRestore();},
  waipick:d=>{const R=runWaiKhru(G,d.v);if(!R)return;save();UI.modal={type:"waikhru",ph:"rite"};AU.sfx&&AU.sfx("bell");render();WKG.open(R,ok=>{const X=ok&&waiExtra(G);if(X){UI.modal=null;playScene(X,()=>ACT.waidone(),{bg:"gym_night",look:"fight"});}else ACT.waidone();});},
  waidone:()=>{if(WKG.st)WKG.kill();UI.modal=null;AU.startMusic&&AU.startMusic("hub");const d=UI.wkDone;UI.wkDone=null;save();if(d)d();else render();},
  contestskip:()=>{UI.ctSkip=true;document.querySelectorAll(".ctrow").forEach(e=>e.classList.add("now"));},
  contestaward:()=>{const R=(G.contests||{})[G.season||1];UI.ctSkip=false;UI.ctT0=performance.now();UI.modal={type:"contest",ph:"award"};render();
    if(R&&R.rank===1){setTimeout(()=>{if(UI.modal&&UI.modal.type==="contest"&&UI.modal.ph==="award"&&!UI.ctSkip)AU.sfx&&AU.sfx("champ");},6800);for(let i=0;i<6;i++)setTimeout(()=>{if(UI.modal&&UI.modal.type==="contest"&&UI.modal.ph==="award")AU.sfx&&AU.sfx("pop");},7200+i*1150);}
    else setTimeout(()=>{if(UI.modal&&UI.modal.type==="contest")AU.sfx&&AU.sfx("ui");},6800);},
  contestdone:()=>{const R=(G.contests||{})[G.season||1];UI.modal=null;UI.ctSkip=false;if(R&&R.rank===1)AU.sfx&&AU.sfx("level");const d=UI.contestDone;UI.contestDone=null;save();if(d)d();else render();},
  cardinfo:d=>{if(!CARDS[d.v])return;AU.sfx&&AU.sfx("ui");const fromAlb=UI.modal&&(UI.modal.type==="album"||UI.modal.back==="album");albKeep();UI.modal={type:"card",id:d.v,back:fromAlb?"album":null};render();},
  carddust:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o)return;const k=Math.min(+d.n||1,o.spare||0);if(!k)return;
    UI.modal={type:"confirm",title:"カードを星のかけらに分解する？",ok:`分解 +✦${DUST_OF[C.r]*k}`,no:"キャンセル",noAct:"cardinfo",noV:d.v,yes:"carddustok",id:d.v,k,
      html:`<div class="px confirm"><b>${esc(C.t)} ×${k}</b><p class="meta">星のかけら ✦ ${DUST_OF[C.r]*k} · 残りのダブり ${(o.spare||0)-k}枚</p><p class="meta">本体のカード、カードの段階、お話はそのまま残る。分解すると元に戻せない</p>${(o.lv||1)<CARD_MAX_LV?`<p class="meta goldt">このカードはダブりで、あと ${CARD_MAX_LV-(o.lv||1)}段階強化できる</p>`:""}</div>`};render();},
  cardup:d=>{const C=CARDS[d.v],F=G.F[C.c],b0=F?F.bond||0:0;const lv=levelCard(G,d.v);if(!lv)return;const db=F?Math.round(((F.bond||0)-b0)*10)/10:0;AU.sfx&&AU.sfx("skillup");save();UI.cardFx=d.v;toast(`${C.t} が Lv.${lv}${db>0?` · ${F.name} 親密度 +${db}`:""}`);UI.modal={type:"card",id:d.v};render();},
  carddustok:()=>{const m=UI.modal;if(!m||m.yes!=="carddustok")return;const d=dustCard(G,m.id,m.k);if(d){AU.sfx&&AU.sfx("gift");save();toast(`星のかけら ✦ ${d}`);}UI.modal={type:"card",id:m.id};render();},
  champcg:d=>{UI.modal={type:"champcg",id:d.v};render();},
  cardart:d=>{if(!cardArtOf(d.v)||!art1Open(d.v,(G.cards||{})[d.v]))return;UI.modal={type:"cardart",id:d.v,back:UI.modal&&UI.modal.back};render();},
  cardface:d=>{const A=cardArtOf(d.v),o=(G.cards||{})[d.v];if(!A||!o||!art1Open(d.v,o))return;G.cardArt=G.cardArt||{};const max=art2Open(d.v,o)?2:1,n=((G.cardArt[d.v]||0)+1)%(max+1);if(n)G.cardArt[d.v]=n;else delete G.cardArt[d.v];save();UI.modal={type:"card",id:d.v,back:UI.modal&&UI.modal.back};render();},
  cardart2:d=>{const A=cardArtOf(d.v),o=(G.cards||{})[d.v];if(!art2Open(d.v,o))return;UI.modal={type:"cardart",id:d.v,w:2,back:UI.modal&&UI.modal.back};render();},
  cardplay:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o)return;const bk=UI.modal&&(UI.modal.back||(UI.modal.type==="album"?"album":null));o.seen=true;o.rev=C.rev||0;const ep=(o.lv||1)>=2&&C.lv2;if(ep)o.lvSeen=Math.max(o.lvSeen||1,2);G.cardPend=(G.cardPend||[]).filter(x=>x!==d.v);save();UI.modal=null;const nw=d.from==="new";
    playScene(ep?cardArtSteps(d.v,C.steps).concat([{n:"nar",t:"✦ エピローグ · Lv.2"}],C.lv2):cardArtSteps(d.v,C.steps),()=>{const o2=(G.cards||{})[d.v];if(o2&&!o2.rd){o2.rd=1;save();}UI.modal=nw?((G.cardPend||[]).length?{type:"cardnew"}:null):{type:"card",id:d.v,back:bk};render();},{bg:C.bg,look:"casual",...(C.pv?{fig:{sheet:`rgp_${C.pv}_sheet.webp`,win:true}}:{})});},
  cardspecial:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o||!C.lv3||(o.lv||1)<3)return;const bk=UI.modal&&UI.modal.back;o.lvSeen=3;save();UI.modal=null;playScene([{n:"nar",t:`✦ 特別シーン · ${C.lv3t||""}`}].concat(C.lv3),()=>{UI.modal={type:"card",id:d.v,back:bk};render();},{bg:C.bg,look:"casual"});},
  cardmg:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o||!C.mg||(o.lv||1)<3)return;BAG.openCard(C.mg,d.v);},
  cardlater:()=>{(G.cardPend||[]).shift();save();UI.modal=(G.cardPend||[]).length?{type:"cardnew"}:null;render();},
  avedit:()=>{try{MGRP.warm(G.avatar);}catch(e){}UI.mgrLastU="";const o={...G.avatar,name:G.player.name,gender:G.player.gender||G.avatar.gender||"m"};UI.creator={...o,orig:o,edit:1,tab:"face"};UI.modal={type:"avedit"};render();},
  mgre:d=>{UI.mgrE=d.v;render();},
  mgrtest:()=>{const c=UI.creator;if(!c)return;c.name=((document.getElementById("pname")||{}).value||c.name||"").trim();const nm=c.name||G.player.name;const look={...c};UI.modal=null;
    playScene([{n:"kati",f:"happy",t:"マネージャー！ 今日は10周走りきりましたよ！"},{n:"me",mf:"smile",t:"よくやった、カティ。明日は12周に増やそう"},{n:"kati",f:"sad",t:"…12周もですか"},{n:"me",mf:"serious",t:"次の相手はリーチが長い。第5Rまでもつスタミナが必要だ"},{n:"kati",f:"angry",t:"じゃあマネージャーも一緒に走りましょうよ！"},{n:"me",mf:"surprised",t:"え、こっちも？"},{n:"kati",f:"happy",t:`はい！朝5時にジムの前で会いましょうね、${nm}!`},{n:"me",mf:"flustered",t:"…わかった。5時なら5時だ"},{n:"me",mf:"sad",t:"（さよなら、朝寝坊）"}],
      ()=>{UI.modal={type:"avedit"};render();},{bg:"gym",mlook:look,look:"casual"});},
  avcancel:()=>{UI.creator=null;UI.modal={type:"settings"};render();},
  avsave:()=>{const c=UI.creator;if(!c||!G)return;const nm=((document.getElementById("pname")||{}).value||"").trim();
    const {name,diff,seed,tab,edit,orig,...look}=c;G.avatar=look;G.player.gender=c.gender||G.player.gender;if(nm)G.player.name=nm.slice(0,14);
    UI.creator=null;UI.modal={type:"settings"};save();render();toast("キャラを保存した");},
  cancelCreate:()=>{AU.startMusic("title");UI.creator=null;render();},
  cset:d=>{if(!UI.creator)return;UI.creator.name=(document.getElementById("pname")||{}).value||UI.creator.name;crSeed();UI.creator[d.k]=d.v;render();},
  crand:()=>{const o=UI.creator||{};crName();crSeed();const c={...o};c.gender=Math.random()<.5?"m":"f";["face","wear","acc"].forEach(k=>crRoll(c,k));c.name=crRandName(c.gender,(o.name||"").trim());UI.creator=c;render();}, /* v1.91.68 (Man): one dice for everything — name, gender, face, outfit, extras */
  mgrshow:()=>{crName();crSeed();SETTINGS.mgrShow=SETTINGS.mgrShow===false;saveSettings();render();}, /* v1.91.68 (Man): the same switch as Settings, right under the dice */
  crreset:()=>{const c=UI.creator;if(!c||!c.orig)return;UI.creator={...c.orig,orig:c.orig,edit:1,tab:c.tab};render();},
  crfull:()=>{if(!UI.creator)return;crSeed();const e=document.getElementById("pname");if(e&&UI.creator)UI.creator.name=e.value;UI.creator.full=1;UI.creator.tab="base";render();},
  cqtab:d=>{if(!UI.creator)return;UI.creator.name=(document.getElementById("pname")||{}).value||UI.creator.name;UI.creator.qtab=d.v;render();},
  ctab:d=>{if(!UI.creator)return;UI.creator.name=(document.getElementById("pname")||{}).value||UI.creator.name;crSeed();UI.creator.tab=d.v;render();},
  startGame:()=>{const c=UI.creator;c.name=((document.getElementById("pname")||{}).value||"").trim()||(c.gender==="m"?"トン":"ダーオ");
    crSeed();const {name,diff,seed,...look}=c;G=newGame({name,gender:c.gender,diff:diff||"normal",avatar:look,seed:seedFrom(seed)});if(seed&&!/^\d{1,10}$/.test(seed))G.seedText=seed;G.newsSeen=PATCH.id;genOffers(G);UI.creator=null;UI.tab="home";G.seen.prologue=true;AU.resume();AU.startMusic("date");
    G.gt=1;G.ob=1;G.seen.spot=true; /* v1.91.324: new camps learn by doing (gtour.js) instead of the spotlight tour */vidWarm("kati_meet");if(!opSeen()){G.opf=1;G.opw=1;}opStart(opHome);},
  continue:()=>{let si=0;for(let i=1;i<=SLOTS;i++)if(loadSlot(i)){si=i;break;}if(!si)return;backupSlot(si);const s=safeFix(loadSlot(si));if(!s){toast("このセーブはこのバージョンでは開けない。データは全部残っていて、消えていない");return;}G=s;UI.slot=si;tabClaim(si);UI.tab="home";UI.modal=null;withArt(()=>{if(opResume())return;AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}maybeWhatsNew();render();});},
  exportsave:()=>exportSave(),
  bakslot:d=>{const i=+d.v,b=bakInfo(i);if(!b||loadSlot(i))return;UI.modal={type:"confirm",title:"このスロットの古いセーブを復元する？",text:`このセーブはゲームのアップデート時に保存されたもの（第${b.week}週 · v${b.ver}週）。復元するとそこから続きを遊ぶ`,yes:"bakslotyes"};UI.bakSlot=i;render();},
  bakslotyes:()=>{const i=UI.bakSlot,b=bakInfo(i);UI.bakSlot=null;if(!b||loadSlot(i))return;try{localStorage.setItem(slotKey(i),b.raw);}catch(e){toast("復元できなかった");return;}UI.modal=null;ACT.loadslot({v:i});toast(`セーブを復元：スロット ${i}に読み込みました`);}, /* v1.91.495: an emptied slot (bankrupt / deleted) can bring back its pre-update copy */
  bakrestore:()=>{const b=bakInfo(UI.slot);if(!b)return;UI.modal={type:"confirm",title:"アップデート前のセーブを復元する？",text:`戻る先は第${b.week}週 (v${b.ver}週）。このスロットのそれ以降の進行は消える`,yes:"bakyes"};render();},
  bakyes:()=>{const b=bakInfo(UI.slot);if(!b)return;try{const i=UI.slot;const cur=localStorage.getItem(slotKey(i));localStorage.setItem(slotKey(i),b.raw);const s=safeFix(loadSlot(i));if(!s){localStorage.setItem(slotKey(i),cur);toast("復元できなかった。今のセーブはそのまま残っている");return;}G=s;UI.modal=null;UI.tab="home";save();render();toast("セーブを復元した");}catch(e){}},
  setlang:(d)=>{const v=d.v;if(v===CUR_LANG)return;try{if(G)save();localStorage.setItem("mtm_lang",v);}catch(e){}try{location.hash="lang="+v;}catch(e){}location.reload();},
  settings:()=>{UI.confirmDel=false;UI.setP=null;UI.modal={type:"settings"};render();},setpage:d=>{UI.setP=(d&&d.v)||null;UI.modal={type:"settings"};render();const m=document.querySelector(".modal.m-settings");if(m)m.scrollTop=0;},
  setopt:d=>{SETTINGS[d.k]=!SETTINGS[d.k];saveSettings();if(d.k==="music"){if(!SETTINGS.music)AU.stopMusic();else AU.startMusic(!G?"title":UI.fight&&UI.fight.stage==="playing"?"fight":"hub");}render();},
  askdel:()=>{UI.confirmDel=true;render();},
  delsave:()=>{clearSave();UI.confirmDel=false;UI.modal=null;G=null;UI.title="menu";render();},
  trsel:d=>{UI.trSel=d.v;render();},
  tab:d=>{UI.tab=d.v;UI.campMenu=false;if(d.v!=="home"){UI.campBack=false;CB.cam=CB.from=CB.to=0;}if(d.sub)UI.csub=d.sub;if(G&&(d.v==="train"||d.v==="fights")){G.tut=G.tut||{};G.tut[d.v]=true;}UI.resetScroll=true;render();window.scrollTo(0,0);if(d.sub==="decor")decorSnap();},
  endweek:()=>{if(G.dm&&!G.dm.done&&G.dm.wk===G.week){toast("デスマッチがまだ終わっていない。先に決着をつけよう");UI.modal={type:"dm"};render();return;}const todo=weekTodo();
    if(todo.length&&!UI.skipWarn&&SETTINGS.askEnd!==false){UI.modal={type:"endwarn",todo};render();return;}UI.skipWarn=false;endWeek();},
  ewgo:d=>{UI.modal=null;if(d.v==="campact"){UI.tab="home";render();ACT.campacts&&ACT.campacts({});return;}ACT.tab({v:d.v});},
  endgo:()=>{UI.modal=null;UI.skipWarn=true;ACT.endweek();},
  noaskend:d=>{const el=document.querySelector("[data-act=noaskend]");SETTINGS.askEnd=!(el&&el.checked);saveSettings();},
  tview:d=>{UI.tview=d.v;render();},
  tlockall:()=>{const ids=[];roster(G).forEach(f=>{if(!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f)){f.lockWeek=gameWeek(G);f.drillBonus=0;ids.push(f.id);}});if(!ids.length)return;save();
    /* v1.91.285 (Man): confirm the whole squad from the table — no drill mini-game, a stamp runs down the rows instead */
    UI.stampIds=ids;AU.sfx("plan");ids.forEach((_,i)=>setTimeout(()=>AU.sfx("ui"),i*140));render();setTimeout(()=>{UI.stampIds=null;},1600);toast(`メニューを確定した ${ids.length}人`);},
  rsort:d=>{UI.rsortT=Date.now();const S=UI.rsort||{k:"ovr",d:-1};UI.rsort=S.k===d.v?{k:d.v,d:-S.d}:{k:d.v,d:d.v==="name"||d.v==="next"||d.v==="prog"||d.v==="fat"?1:-1};render();},
  fighter:d=>{{const f=G.F[d.id];if(f&&G.newLook&&G.newLook[d.id]&&(d.v==="look"||!(f.camp==="player"&&f.canon&&KIT_MASK[d.id]))){delete G.newLook[d.id];save();}}UI.ptab=d.v||"over";UI.scd=null;UI.look=pLookOf(G.F[d.id]);UI.lookId=d.id;UI.modal={type:"fighter",id:d.id};render();},
  ptab:d=>{UI.ptab=d.v;UI.skSel=null;const id=UI.modal&&UI.modal.id;if(d.v==="look"&&id&&G.newLook&&G.newLook[id]){delete G.newLook[id];save();}render();},
  plook:d=>{UI.look=d.v;const id=UI.modal&&UI.modal.id;UI.lookId=id;const f=id&&G.F[id];if(f&&(f.canon||f.camp==="player"&&CHAMP_IDS.includes(f.id)||id==="prod_B"||id==="pailin")){G.pLook=G.pLook||{};G.pLook[id]=d.v;save();} /* v1.91.388 (player report): Baiyok/Pailin picture did not stick */ /* v1.91.318 (Man): Ploy/Fah before they join keep the outfit picked in their profile too (the Christmas one did not stick on Ploy's character card) */render();},
  albtog:()=>{UI.albAll=!UI.albAll;render();},
  /* v1.91.514 (Man): one tap spends every skill point the way Kru would — carried-in skills first, then the highest row that can be learned now */
  skauto:d=>{const f=G.F[d.id];if(!f)return;const T=hasTree(d.id),P=T?skSnap(d.id):null,li=T?skAimOf(f):-1,n=T?flUp(G,f,li):autoSkills(G,f);UI.skSh=null;if(!n){popToast(li>=0?"このスタイルはまだ上げられません。能力を鍛えるか、別のスタイルを選んでください":"まだ覚えられる技がありません。先に能力を鍛えましょう");render();return;}
    UI.skSel=null;save();render();if(P)skShow(d.id,P);else{AU.sfx("skillup");popToast(`技を習得：${n} 回アップグレード`,"ok");}},
  learn:d=>{const P=hasTree(d.id)?skSnap(d.id):null,sl=document.querySelector(".sklist"),y=sl?sl.scrollTop:0;if(!learnSkill(G,d.id,d.v))return;save();if(P){UI.skSel=d.id+":"+d.v;render();skShow(d.id,P);return;}
    AU.sfx("skillup");render();skillJuice(d.id,[d.v]);const n=document.querySelector(".sklist");if(n)n.scrollTop=y;},
  rinread:()=>{const n=G.rinNote;if(!n)return;G.rinNote=null;save();playScene(n.steps,()=>{save();render();},{bg:"gym",look:"casual"});},
  skline:d=>{UI.skLine={id:d.id,li:+d.v};UI.skSel=null;AU.sfx("ui");render();},
  skresetask:d=>{const f=G.F[d.id];if(!f)return;UI.modal={type:"skresetask",id:d.id,back:UI.modal};render();},
  skresetgo:()=>{const m=UI.modal;if(!m)return;const f=G.F[m.id];const c=skResetCost(f);if(c&&G.cash<c)return;const n=resetAllSkills(G,m.id);if(!n){UI.modal=m.back||null;render();return;}G.cash-=c;save();UI.modal=m.back||null;toast(`スキルptを返却 ${n}pt：${f.name} 新しい系統を選び直せる`);render();},
  skresetno:()=>{const m=UI.modal;UI.modal=m&&m.back||null;render();},
  skreset:d=>{const f=G.F[d.id];if(!f||G.cash<SK_RESET_COST)return;const n=resetSharedPath(G,d.id);if(!n)return;G.cash-=SK_RESET_COST;save();toast(`スキルptを返却 ${n}pt。新しい育成方針を選べる`);render();},
  sksel:d=>{skAim(d.id,d.v);AU.sfx("ui");render();},
  
  newsok:()=>{const P=PATCHES.find(p=>p.id===(UI.modal&&UI.modal.id))||PATCH;G.newsSeen=P.id;UI.modal=null;save();const N=nextPatch();if(N)UI.modal={type:"whatsnew",id:N.id};render();},
  postersave:d=>{posterSave(d.v);},
  closeModal:()=>{const m=UI.modal;if(m&&m.type==="stylehelp"&&m.back){UI.modal=m.back;render();return;} /* the style help sheet goes back to where it was opened */if(m&&/^xmas(gang|tum)$/.test(m.type)&&typeof xopenHub==="function"&&xmasOf(G)){xopenHub();return;} /* v1.91.379 (Man): ✕ on the Santa siege / fake-reindeer page goes back to the Christmas event page, not the camp */if(m&&m.type==="letter"&&m.box){ACT.mail();return;} /* v1.91.517 (Man): ✕ on any letter opened from the mailbox goes back to the mailbox */if(m&&m.type==="letter"&&G){const x=(G.mail||[]).find(y=>y.id===m.id);if(x&&x.kind==="event"){ACT.mail();return;}} /* v1.91.304 (Man): ✕ on an event page goes back to the mailbox */if(m&&m.type==="winpop"){ACT.winpopgo();return;}if(m&&m.type==="cardnew"){ACT.cardlater();return;} /* v1.91.357: ✕ on "new card" = keep it for later (it used to pop up again every week) */ /* v1.91.282: closing the trophy pop-up any other way still carries on the week (it used to strand the week, and ending it again replayed the bout) */if(m&&m.type==="whatsnew"){if(G){G.newsSeen=PATCH.id;save();}UI.modal=null;render();return;} /* v1.91.192 (Man): closing the update note just closes it — no queue of older notes after */if(m&&m.type==="avedit")UI.creator=null;if(m&&m.type==="loywish"){ACT.lwclose();return;}if(m&&m.type==="waikhru"){if(m.ph==="pick")runWaiKhru(G,"s");ACT.waidone();return;}if(m&&m.type==="lotto"&&typeof ACT.lottoskip==="function"){ACT.lottoskip();return;} /* closing the ticket sheet skips the draw */if(m&&m.back==="album"&&G){ACT.album();return;}if(m&&m.back==="gboxes"&&G){ACT.gboxes();return;}if(m&&m.type==="contest"){ACT.contestdone();return;}if(m&&m.type==="whatsnew"&&G){G.newsSeen=PATCH.id;save();}UI.modal=null;render();if(m&&m.after)m.after();},
  trup:d=>{const f=G.F[d.id];if(!f)return;const P=skSnap(d.id);if(!traitUp(G,d.id))return;save();render();skShow(d.id,P);},
  trait:d=>{const f=G.F[d.id],L=TRAITS[d.id];if(!f||!L||f.camp!=="player")return;const t=L.find(x=>x.id===d.v);if(!t||traitOf(f)===t.id)return;f.trait=t.id;save();render();toast(`${f.name}が潜在能力を使用「${t.name}"`);},
  gopen:d=>{GB.box=d.v==="loy"?"loy":d.v==="xmas"?"xmas":d.v==="four"?"four":"n";if(GB.box==="four"&&!(typeof g4On==="function"&&g4On(G))){toast("四地方ガチャは、最初の地方王者に勝つと開きます");return;}if(GB.box==="xmas"&&!xmasOn()){toast(xmasSoon()?"クリスマスガチャは12月4日の正午に開く":"クリスマスガチャは終了。また来年");return;}if(GB.box==="loy"&&!loyFest()){toast(loySoon()?`ロイクラトンガチャの開始日：${dayTxt(LOY_FEST.from)}`:"ロイクラトンガチャは終了。また次のお祭りで");return;}const fromAlb=UI.modal&&UI.modal.type==="album";if(fromAlb)albKeep();GB.st=null;GB.ps=[];UI.gq=false;UI.modal={type:"gbox",back:fromAlb?"album":UI.modal&&UI.modal.type==="gboxes"?"gboxes":null};render();gbPreload();},
  gpull:()=>{if(GB.st)return;const cost=gbCost();if((G.dust||0)<cost){AU.sfx("ui");toast(`星のかけらが足りない。必要 ${cost}✦ · 試合の勝利、新しいカード、ダブりの分解で手に入る`);return;}
    const r=GB.box==="loy"?loyPull(G):GB.box==="xmas"?xmasPull(G):GB.box==="four"?g4Pull(G):gachaPull(G);if(!r)return;save();const rr=CARDS[r.id].r;
    GB.st={res:r,id:r.id,r:rr,T:gbTimeline(rr),t0:performance.now(),fired:{},upg:rr==="SSR"&&Math.random()<.5};GB.ps=[];UI.gq=false;
    if(RM&&RM.matches)GB.st.t0-=GB.st.T.card;render();},
  gpull10:()=>{if(GB.st)return;const base=GB.box==="loy"?LG_COST:GB.box==="xmas"?XG_COST:GACHA_COST,free=GB.box==="xmas"?(G.xmasFree||0):0,need=base*Math.max(0,10-Math.min(free,10));
    if((G.dust||0)<need){AU.sfx("ui");toast(`星のかけらが足りない。必要 ${need}✦`);return;}const fn=GB.box==="loy"?loyPull:GB.box==="xmas"?xmasPull:GB.box==="four"?g4Pull:gachaPull,L=[];
    for(let i=0;i<10;i++){const r=fn(G);if(!r)break;L.push(r);}if(!L.length)return;save();const RO={N:0,R:1,SR:2,SSR:3};const best=L.reduce((a,b)=>RO[CARDS[b.id].r]>RO[CARDS[a.id].r]?b:a);const rr=CARDS[best.id].r;
    const T0=gbTimeline(rr),T={};for(const k in T0)T[k]=Math.round(T0[k]*.5); /* usability: a 10-pull plays at double speed */
    GB.st={res:best,id:best.id,r:rr,T,t0:performance.now(),fired:{},upg:false,multi:L};GB.ps=[];UI.gq=false;if(RM&&RM.matches)GB.st.t0-=GB.st.T.card;render();},
  gskip:()=>{const s=GB.st;if(!s||s.shown||UI.gq)return;const now=performance.now(),t=now-s.t0;if(s.T.cut&&t<s.T.cut)s.t0=now-s.T.cut;else s.t0=now-s.T.card;},
  gok:()=>{GB.st=null;GB.ps=[];render();},
  gboxq:()=>{UI.gq=!UI.gq;render();},
  closeModalBg:(d,e)=>{if(e.target.classList.contains("overlay")&&UI.modal&&!["report","levelup","contest"].includes(UI.modal.type)){if(UI.modal.type==="cardnew"){ACT.cardlater();return;}UI.modal=null;render();}},
  ytinfo:()=>{UI.modal={type:"ytinfo"};render();},
  autotr:d=>{const f=G.F[d.id];if(!f||f.camp!=="player")return;if(autoOn(f)){delete f.autoTr;for(const b of G.bookings)if(b.a===f.id&&b.autoPlan){b.planSet=false;delete b.autoPlan;}}else{f.autoTr=gameWeek(G)+3;autoPlans();}AU.sfx("ui");save();render();},
  preset:d=>{if(handLocked(G.F[d.f]))return;const f=G.F[d.f];f.plan.preset=d.v;if(d.v==="rest")f.plan.intensity="normal";save();render();},
  intensity:d=>{if(handLocked(G.F[d.f]))return;G.F[d.f].plan.intensity=d.v;save();render();},
  consider:d=>{UI.modal={type:"consider",id:d.v};render();},
  accept:d=>{const o=G.offers.find(x=>x.id===d.v),result=acceptOffer(G,d.v);UI.modal=null;save();if(!result.ok){toast(result.reason);render();return;}if(typeof signJuice==="function"&&signJuice(o)){render();return;}AU.sfx("sign");toast(`試合を受けた：${G.F[o.a].name} vs ${G.F[o.b].name} 第${o.week}週`);render();},
  fsub:d=>{UI.fsub=d.v;if(d.v==="rank"&&G&&!(G.flags&&G.flags.rankGuide)){G.flags.rankGuide=1;UI.modal={type:"rankhelp"};save();}render();},cgroup:d=>{const g=CAMP_GROUPS.find(x=>x[0]===d.v);if(!g)return;const L=g[3].filter(([k])=>campSubOn(k));const last=(UI.cgLast||{})[d.v];UI.csub=L.some(([k])=>k===last)?last:(L[0]||[])[0]||"money";if(UI.csub==="merch")merchHelpMaybe();render();},csub:d=>{UI.csub=d.v;(UI.cgLast=UI.cgLast||{})[(CAMP_GROUPS.find(x=>x[3].some(([k])=>k===d.v))||[])[0]]=d.v;if(d.v==="merch")merchHelpMaybe();render();decorSnap();},rview:d=>{UI.rview=d.v;AU.sfx&&AU.sfx("ui");render();},rdiv:d=>{UI.rdiv=d.v;render();},
  tipnext:()=>{UI.tipIdx++;render();},tipmore:()=>{UI.tipOpen=!UI.tipOpen;render();},hideguide:()=>{G.guideHidden=G.week;save();render();},
  tipact:d=>{if(d.k==="setrest"||d.k==="setprep"){ACT.tab({v:"train"});if(!handLocked(G.F[d.id])){UI.modal={type:"tpick",id:d.id};render();}}
    else if(d.k==="tab"&&d.sub){UI.csub=d.sub;ACT.tab({v:d.v});}
    else if(d.k==="fighter")ACT.fighter({id:d.id,v:d.v});else if(d.k==="tab")ACT.tab({v:d.v});else if(d.k==="campacts")ACT.campacts();else if(d.k==="loan")ACT.loan();else if(d.k==="lossrev")ACT.lossrev();else if(d.k==="endweek")ACT.endweek();else if(d.k==="dmletter")ACT.dmletter();},
  newsoff:()=>{UI.newsWeek=G.week;const el=document.querySelector(".newspop");if(el)el.remove();},
  hang:d=>{UI.modal={type:"hang",id:d.id};render();},
  tell:d=>{if(typeof tellLove==="function")tellLove(d.v);},
  gofac:()=>{UI.modal=null;UI.csub="fac";ACT.tab({v:"camp"});},
  lvgo:d=>{ACT.fighter({id:d.id,v:"skill"});},
  camplv:()=>{UI.modal={type:"camplv"};render();},
  loan:()=>{if(!loanOk(G)){toast(loanTier(G)>=LOAN_TIERS?"借りられるのは3段階まで。先に返済しよう":"まだ借りる段階じゃない");return;}UI.modal={type:"loan"};render();},
  loanyes:()=>{if(!takeLoan(G))return;for(const m of G.mail||[])if(m.kind==="loan"&&!m.done){m.done=true;m.took=true;}UI.modal=null;save();AU.sfx("coin");playScene([{n:"npc",who:"金ヘルメットの手下",t:"ご利用ありがとうございます、兄貴。4週ごとに利息が上がりますんで。ちょくちょく市場のあたりにご挨拶に伺いますよ"},{n:"coach",t:"…まあいい。金が入ったなら、さっさと返す方法を探せ。雪だるま式に膨らませるなよ"}],()=>render(),{bg:"food",look:"casual"});},
  repayloan:d=>{const a=d&&d.v?+d.v:null;if(repayLoan(G,a)){save();AU.sfx("paid");toast(G.loan>0?`借金を返済 ${fmt(a)}。残り ${fmt(G.loan)}`:"金ヘルメットへの借金を完済。ほっと一息");render();}},
  advice:d=>{UI.modal={type:"advice",id:d.id};render();},
  coachsheet:()=>{UI.modal={type:"coachsheet"};render();},
  coachall:()=>{if(!coachAllOn(G))return;const R=roster(G),T=coachAllTodo(R),P=coachAllPlans(R);
    for(const f of T){const A=trainAdvice(f);f.plan.preset=A.p;if(A.p!=="rest")f.plan.intensity=A.i;f.lockWeek=gameWeek(G);f.drillBonus=0;}
    for(const b of P){const c=coachPick(b);b.plan=c.pl;b.tac={...(b.tac||{}),target:c.tg};b.planSet=true;b.autoPlan=true;}
    AU.sfx("plan");UI.modal=null;save();render();toast(`クルーが手配した${T.length?` · 練習 ${T.length}人`:""}${P.length?` · 試合プラン ${P.length}`:""}`);},
  mastersOpen:()=>{UI.modal={type:"masters"};render();},
  hiremaster:d=>{if(hireMaster(G,d.id,d.v)){AU.sfx("hire");const f=G.F[d.id],M=MASTERS[d.v];UI.cfxIds=[d.id];save();
    UI.modal={type:"campres",k:"master",title:`招く：${M.name}を講師に`,cost:M.cost,cap:`${M.name}が技を伝授：${f.name}`,note:`${f.name}が教わった：${M.name} · スキルpt +1 · ${M.attrs.map(k=>(ATTRS.find(a=>a[0]===k)||[k,k])[1]).join(" ")} が上がった · 士気 +6`};render();}},
  hostshow:()=>{if(hostShow(G)){AU.cheer(1);UI.cfxIds=null;save();UI.modal={type:"campres",k:"hostshow",title:"シリチャイジムで興行を開く",cost:SHOW_COST,note:"一晩じゅう広場は満員 · 名声 +3 · ジムがきれいに · 全員の士気 +8"};render();}},
  cleardebt:()=>{if(clearDebt(G)){save();playScene(DEBT_CLEAR_SCENE,()=>{add(G,"kati","bond",5);render();},{bg:"gym",look:"casual"});}},
  campacts:()=>{UI.modal={type:"campacts"};render();},
  cstat:d=>{UI.modal={type:"cstat",k:d.v};render();},
  studinfo:()=>{UI.modal={type:"studinfo"};render();},
  campick:d=>{UI.modal.pick=d.v;render();},campback:()=>{UI.modal.pick=null;render();},
  campok:()=>{ACT.campact({v:UI.modal.pick});},
  xloutfit:d=>{if(!XL_LOOK.includes(d.id))return;if(d.v==="xmas"&&!(typeof xmasDressed==="function"&&xmasDressed(d.id)))return;if(d.v==="xfun"&&!(typeof xfunOk==="function"&&xfunOk(G,d.id)))return;if(d.v==="cny"&&!festOwn(G,"cny",{id:d.id}))return;xlOutOf(d.id);G.xlOut[d.id]=d.v;AU.sfx&&AU.sfx("ui");save();render();},olock2:()=>{},
  outfit:d=>{const f=G.F[d.id];if(!f||f.camp!=="player")return;if(d.v!=="base"&&!outfitOk(G,f,d.v))return;f.outfit=d.v;UI.olockHint=null;UI.oUndo=null;AU.sfx&&AU.sfx("ui");save();render();},
  olock:d=>{UI.olockHint={id:d.id,k:d.v};render();},
  outfitundo:()=>{const U=UI.oUndo;if(!U)return;for(const [id,o] of Object.entries(U.was))if(G.F[id])G.F[id].outfit=o;UI.oUndo=null;toast("全員を元の服に戻した");save();render();},
  outfitall:d=>{const k=d.v;let n=0;const was={};for(const x of Object.values(G.F))if(x.camp==="player"&&x.canon&&KIT_MASK[x.id]&&(k==="base"||outfitOk(G,x,k))&&x.outfit!==k){was[x.id]=x.outfit||"base";x.outfit=k;n++;}if(n)UI.oUndo={by:d.id,was};
    toast(n?`${OUTFITS[k].name} · ジム全員に着せた`:"全員もうこの服を着ている");AU.sfx&&AU.sfx("wear");save();render();},
  campmg:()=>{const k=UI.modal.pick,a=CAMP_ACTIONS[k];if(!a||!a.mg||G.campUsed)return;UI.modal=null;render();BAG.openMode(a.mg,k);},
  cfxskip:()=>{if(UI.modal&&UI.modal.type==="campres"&&!UI.modal.skip){UI.modal.skip=true;const el=document.querySelector(".campres");if(el)el.classList.add("skip");}},
  campact:d=>{UI.cfxIds=null;const note=doCampAction(G,d.v);if(note==null)return;G.campNote=note;AU.sfx("gift");
    /* v1.91.343 (Man): a posture lesson plays its scene first */
    if(d.v==="ramfuk"&&G.ramLastTeach){const t=G.ramLastTeach;G.ramLastTeach=null;UI.modal=null;save();playScene(ramTeachSteps(t),()=>{UI.modal={type:"campres",k:d.v,note,skip:1};render();},{bg:"gym",look:"train"});return;}
    UI.modal={type:"campres",k:d.v,note};save();render();},
  hosp:d=>{UI.modal=null;UI.tab="people";const steps=hospScene(G,d.id);save();playScene(steps,()=>{save();render();},{bg:"hospital",look:"casual"});},
  date:d=>{UI.modal=null;UI.tab="people";const steps=dateScene(G,d.id,d.v);AU.startMusic("date");playScene(steps,()=>{AU.startMusic("hub");render();},{bg:ACTIVITIES[d.v].bg==="camp"?"gym":ACTIVITIES[d.v].bg,look:"casual"});},
  giftpick:d=>{UI.modal={type:"gift",id:d.id};render();},
  winpopgo:()=>{const n=UI.winNext;UI.winNext=null;UI.modal=null;render();if(n)n();},
  souvpick:d=>{UI.modal={type:"souvgive",k:d.v};render();},
  give:d=>{const r=giveGift(G,d.id,d.v);if(!r)return;UI.modal=null;UI.tab="people";save();AU.startMusic("date");giftScene(d.id,r);},
  decor:d=>{if(chooseDecor(G,d.k,d.v)){AU.sfx&&AU.sfx("ui");save();render();}},
  decorbuy:d=>{const c=decorPrice(G,d.k,d.v),it=CAMP_DECOR[d.k]&&CAMP_DECOR[d.k].items[d.v];if(!c||!it)return;AU.sfx&&AU.sfx("ui");
    UI.modal={type:"confirm",title:"この飾りを買う？",ok:`購入 ${fmt(c)}`,no:"キャンセル",yes:"decorbuyok",k:d.k,v:d.v,
      html:`<div class="px confirm"><b>${esc(it.name)}</b><p class="meta">${esc(CAMP_DECOR[d.k].name)} · 値段 ${fmt(c)} · 残金 ${fmt(G.cash-c)}</p><p class="meta">一度買えばずっと使える。いつでも元のデザインに戻せる</p></div>`};render();},
  decorbuyok:()=>{const m=UI.modal;if(!m||m.yes!=="decorbuyok")return;const d={k:m.k,v:m.v};UI.modal=null;const c=decorPrice(G,d.k,d.v);if(buyDecor(G,d.k,d.v)){AU.sfx&&AU.sfx("build");save();toast(`「${CAMP_DECOR[d.k].items[d.v].name}」を購入 ${fmt(c)}`);}render();},
  trophy:d=>{UI.modal={type:"trophy",i:+d.v};AU.sfx&&AU.sfx("ui");render();},hallall:d=>{UI.hallAll=UI.hallAll||{};UI.hallAll[d.v]=!UI.hallAll[d.v];render();},
  showcase:()=>{UI.campMenu=false;ccSnapTake();UI.modal={type:"showcase"};render();},
  /* v1.91.211 (Man: couldn't find the camp card) — tapping the camp scene opens a small camp menu; a 📸 chip sits on the scene too */
  campmenu:()=>{UI.campMenu=!UI.campMenu;render();},campback:()=>{cbGo(!UI.campBack);AU.sfx("whup");buzz(8);},
  merchfill:d=>{const [k]=String(d.v).split(":");if(merchBuy(G,d.v)){UI.msel=k;AU.sfx("coin");toast(`注文しました：${merchItem(k).name}。来週届きます`);}render();},
  merchopen:()=>{UI.campMenu=false;UI.modal=null;UI.csub="merch";merchHelpMaybe();ACT.tab({v:"camp"});},
  merchhelp:()=>{UI.modal={type:"merchhelp"};render();},
  msel:d=>{UI.msel=d.v;render();},
  rambook:d=>{const back=UI.modal&&UI.modal.type==="fighter"?UI.modal.id:null;UI.modal={type:"rambook",back};render();G.ramNew={};save();},
  ramq:d=>{const f=G.F[d.id];if(!f||!ramKnown(f).includes(d.v))return;if(G.ramNew)delete G.ramNew[d.v];let eq=ramEquip(f);if(eq.includes(d.v)){if(eq.length<=1){toast("少なくとも1つは持っていく必要がある");return;}eq=eq.filter(k=>k!==d.v);}else{if(eq.length>=3){toast("持っていけるのは3つまで · 持っている型をタップして先に外そう");return;}eq=[...eq,d.v];}f.ramEq=eq;save();render();},
  merchbuyq:d=>{if(merchBuyQ(G,d.v))toast("発注した。来週届く");render();},
  merchbuy:d=>{if(merchBuy(G,d.v))toast("発注した。来週届く");render();},
  showcaseSave:()=>{campCardSave();},
  xshowAsk:()=>{ccOpt().ask=1;render();},xshowNo:()=>{ccOpt().ask=0;render();},xshowName:()=>{G.flags=G.flags||{};G.flags.xhide=G.flags.xhide?0:1;save();AU.sfx("ui");render();},xshowGo:()=>{xshowSend();},
  obseen:()=>{G.flags=G.flags||{};G.flags.obSeen=1;save();render();},
  
  decorslot:d=>{UI.decorSlot=d.v;AU.sfx&&AU.sfx("ui");render();},
  buyfac:d=>{const before=campLevel(G);if(buyFacility(G,d.v)){save();const after=campLevel(G);AU.sfx(after>before?"level":"build");toast(after>before?`ジムが Lv.${after}: ${CAMP_LV_NAME[after]}!`:`強化：${FACILITIES[d.v].name}`);}},
  daeng:()=>{if(upgradeDaeng(G)){save();toast(`クルー・デーンが研修を修了 Lv.${G.fac.daeng}`);}},
  useroad:d=>{const f=G.F[d.id];if(!f||trLocked(f)||!PRESETS[d.p])return;f.plan={...f.plan,preset:d.p,intensity:d.i};UI.modal=null;save();toast(`設定：${f.name}: ${planName(d.p,d.i)}。確定ボタンを忘れずに`);},
  equip:d=>{if(toggleEquip(G,d.id,d.v)){AU.sfx("ui");save();render();return;}
    /* v1.91.237 (Man): all slots taken: ask which equipped skill to swap out instead of only a toast */
    const f=G.F[d.id];if(f&&equipped(f).length>=MAX_EQUIP&&f.skills[d.v]>0){UI.modal={type:"skswap",id:d.id,sk:d.v,prev:UI.modal};render();return;}
    toast(`選べるのは最大 ${MAX_EQUIP}つ。先に1つ外そう`);},
  skswapdo:d=>{const m=UI.modal;if(!m||m.type!=="skswap")return;const f=G.F[m.id];if(f&&toggleEquip(G,m.id,d.v)&&toggleEquip(G,m.id,m.sk)){AU.sfx("ui");save();const nm=(skillDef(m.id,m.sk)||{}).name||"";UI.modal=m.prev||null;render();toast(`セット：${nm}を代わりにセットした`);}},
  skswapclose:()=>{const m=UI.modal;UI.modal=(m&&m.prev)||null;render();},
  hirestaff:d=>{if(hireStaff(G,d.v)){AU.sfx("hire");save();toast(`${STAFF[d.v].name}がジムに加わった`);render();}},
  hiredept:d=>{if(hireDept(G,d.v)){AU.sfx("hire");save();toast(`${anyStaff(d.v).name}がジムに加わった`);render();}},
  firedept:d=>{if(fireDept(G,d.v)){save();toast(`解雇：${anyStaff(d.v).name}`);render();}},
  staffcourse:d=>{if(staffCourseGo(G,d.v)){AU.sfx("ui");save();toast(`${anyStaff(d.v).name}が研修に出発した`);render();}},
  sttab:d=>{UI.stTab=d.v;render();},
  sgpick:d=>{if(sgPick(G,d.v)){save();toast(`今シーズンの目標：${SGOAL[d.v].n}`);}render();},
  frnbuild:()=>{if(frnBuild(G)){AU.sfx("build");save();toast(`外国人生徒の宿舎 レベル ${G.frn.lv}`);}render();},
  frnhelp:d=>{if(G.frn){G.frn.help=d.v||null;if(d.v&&FRN_HELP[d.v])toast(`${G.F[d.v].name}が外国人生徒の指導を手伝う`);save();}render();},
  campans:d=>{const m=(G.mail||[]).find(x=>x.id===d.id);if(!m)return;if(!clAnswer(G,m,d.v)){toast("お金が足りない");return;}save();toast(m.res);render();},
  ybset:d=>{UI.yb[d.id]=+d.v;render();},
  ybgo:()=>ybGo(),
  firestaff:d=>{fireStaff(G,d.v);save();toast(`解雇：${STAFF[d.v].name}`);render();},
  paydebt:()=>{if(G.cash<10000)return;const p=Math.min(10000,G.debt);G.cash-=p;G.debt-=p;save();render();},
  sign:d=>{const f=G.F[d.v];if(G.cash<f.fee)return;
    if(!d.ok&&(weeklyNet(G)-f.wage<0||G.cash-f.fee<15000)){UI.modal={type:"signwarn",id:f.id};render();return;}UI.modal=null;G.cash-=f.fee;f.camp="player";f.met=true;spFloor(f);if(f.id==="mali"){G.flags.maliIn=G.week;G.flags.maliInAbs=gameWeek(G);}add(G,f.id,"trust",5);
    if(stageOf(G.week)==="local")G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};genOffers(G,{midweek:true});save();
    playScene([{n:f.id,f:"happy",l:"train",t:f.id==="mali"?"よろしくお願いします！ シリチャイジムの名前が県じゅうに響くくらい蹴りますよ～":"契約完了です。最初の週の練習計画は今夜中に送ります"},
      {n:"kati",f:"happy",l:"train",with:f.id,t:f.id==="mali"?"ようこそ、マリ！ うちのジム、もう寂しくないね！":"ようこそ、リンさん！ …わたしのガードが何回下がったか数えないでくださいね"}],()=>render(),{bg:"gym",look:"train"});},
  vname:()=>{const e=document.getElementById("vname"),v=((e&&e.value)||UI.vnameVal||"").replace(/\s+/g," ").trim().slice(0,14);if(v&&G&&G.player){G.player.name=v;save();}UI.vnameVal=null;UI.vnameFocus=false;if(UI.scene&&UI.scene.cur&&UI.scene.cur.ask){UI.scene.i++;UI.scene.cur=null;sceneNext();}},
  vnext:()=>{if(UI.scene&&UI.twKey===UI.scene.cur&&!UI.twDone){UI.twDone=true;const el=document.querySelector(".vn .vbox .txt");render();return;}sceneNext();},vchoose:d=>{if(Date.now()-(UI._ct||0)<500)return;sceneChoose(+d.v);},vskip:()=>sceneSkip(),
  montageDone:()=>montageDone(),
  plan:d=>{UI.fight.plan=d.v;render();},
  fstart:()=>beginFight(false),fquick:()=>beginFight(true),fskip:()=>fskip(),fskill:d=>fskill(d.v),
  fspeed:d=>{UI.speed=[1,2,3].includes(+d.v)?+d.v:1;render();},
  tac:d=>{UI.fight.tac[d.k]=d.v;render();},
  tpick:d=>{if(handLocked(G.F[d.id]))return;UI.modal={type:"tpick",id:d.id};render();},
  tpickok:d=>{UI.modal=null;ACT.tlock(d);},
  tlock:d=>{const f=G.F[d.id];if(!f)return;f.lockWeek=gameWeek(G);f.drillBonus=0;AU.sfx("plan");save();
    // v1.19.1: a short drill scene — tap to make her strike, then see how the session went
    const pr=f.plan.preset,drill=!d.auto&&!f.injury&&pr!=="rest"&&pr!=="prep"; /* v1.91.561 (Man): play the gauge yourself for more, or let luck decide at the week's end (flow2.js) */
    /* v1.91.352: she answers when you set her programme yourself (Kru's confirm-all stays silent) */
    const S=UI.trSay={id:f.id,t:trSayPick(f),card:!drill};if(!drill)setTimeout(()=>{if(UI.trSay===S){UI.trSay=null;render();}},3500);
    if(drill){UI.drill={id:f.id,taps:0,need:drillInt(f).need,res:[],hitT:0};UI.modal={type:"drill",id:f.id};}else UI.modal=null;render();},
  dtap:()=>{const D=UI.drill;if(!D||D.taps>=D.need)return;if(!D.cfg)drillStart(D);const tn=performance.now(),now=UI.dtapT&&tn-UI.dtapT<500?UI.dtapT-DRILL_LAG:tn-DRILL_LAG;UI.dtapT=0;const d=Math.abs(drillPos(D,now)-D.zc);const q=d<=D.cfg.perf/2+.018?"perfect":d<=D.cfg.good/2+.018?"good":"ok";D.res.push(q);D.taps++;D.hitT=now;D.q=q;
    AU.sfx(DRILL_ROW[G.F[D.id].plan.preset]==="knee"?"kick":"punch");
    if(D.taps>=D.need){const I=drillInt(G.F[D.id]),b=D.res.reduce((x,q)=>x+(q==="perfect"?I.pf:q==="good"?I.gd:0),0);try{window.MTM_STATS&&MTM_STATS.track("drill",{int:G.F[D.id].plan.intensity,preset:G.F[D.id].plan.preset,res:D.res.map(q=>q[0]).join(""),bonus:b,quick:!!G.casual,cards:(G.F[D.id].scards||[]).length});}catch(e){}G.F[D.id].drillBonus=b/100;G.F[D.id].drillWeek=gameWeek(G);D.bonus=b;save();setTimeout(()=>{if(UI.drill===D){D.done=true;AU.sfx(b>=8?"level":"ui");render();}},700);}
    if(D.taps<D.need&&drillPatch(D)){if(!UI.drillRAF)UI.drillRAF=requestAnimationFrame(drillLoop);return;}
    render();if(D.taps<D.need){if(!UI.drillRAF)UI.drillRAF=requestAnimationFrame(drillLoop);}},
  dskip:()=>{const D=UI.drill;if(D&&!D.done&&D.taps<D.need){try{window.MTM_STATS&&MTM_STATS.track("drill",{skip:1,taps:D.taps,int:G.F[D.id]&&G.F[D.id].plan.intensity,quick:!!G.casual});}catch(e){}}UI.drill=null;UI.trSay=null;UI.modal=null;render();},
  fplan:d=>{const b=G.bookings.find(x=>x.id===d.id);if(!b)return;UI.fpDraft={plan:b.plan||"balanced",target:(b.tac&&b.tac.target)||"body"};UI.modal={type:"fplan",id:d.id};render();},
  fpd:d=>{UI.fpDraft[d.k]=d.v;UI.fpDraft.hand=1;render();},
  fpok:d=>{const b=fpBooking(d.id);if(b){b.plan=UI.fpDraft.plan;b.tac={...(b.tac||{}),target:UI.fpDraft.target};b.planSet=true;if(b!==UI.qb)save();}const m=UI.modal;UI.modal=null;render();if(m&&m.after)m.after();},
  fpbest:d=>{const b=fpBooking(d.id);if(!b)return;const A=planAdvice(b);UI.fpDraft.plan=A.pl;UI.fpDraft.target=A.tg;UI.fpDraft.adv=A;AU.sfx&&AU.sfx("ui");render();},
  bplanb:d=>{const b=G.bookings.find(x=>x.id===d.id);if(!b)return;b.plan=d.v;save();render();},
  btgt:d=>{const b=G.bookings.find(x=>x.id===d.id);if(!b)return;b.tac={...(b.tac||{}),target:d.v};save();render();},ctac:d=>{UI.fight.F.A.tac[d.k]=d.v;render();},
  /* v1.91.80 (Man): send Rin to the other gym — free, a tape's worth of intel plus what she is drilling right now; Rin skips this week's training. Every 3 weeks. */
  scout:d=>{const c=scoutCost(d.v),q=c?tapeQuip(d.v):"";if(!G.F[d.v]||G.cash<c||scouted(d.v))return;const free=rinFree()&&!staffHas(G,"tape");G.cash-=c;if(free)G.rinTapeAbs=gameWeek(G);G.scoutAbs=G.scoutAbs||{};G.scoutAbs[d.v]=gameWeek(G);save();if(UI.modal&&UI.modal.type==="fplan"&&UI.fpDraft&&!UI.fpDraft.hand){/* nothing chosen by hand yet: what the tape says is set */const b=fpBooking(UI.modal.id),A=b&&b.b===d.v?planAdvice(b):null;if(A){UI.fpDraft.plan=A.pl;UI.fpDraft.target=A.tg;}}toast(q?`映像を見た · テープ屋：「${q}"`:"相手の映像を見た。クルーが弱点をメモしてくれた");render();},
  corner:d=>{AU.sfx("ui");UI.fight.F.A.instr=d.v;playRound();},
  chint:()=>{UI.fight.hint=!UI.fight.hint;render();},
  repinfo:()=>{UI.modal={type:"repinfo"};render();},
  skdesc:d=>{UI.skOpen=UI.skOpen===d.v?null:d.v;render();},
  cshow:()=>{UI.fight.cshow=!UI.fight.cshow;render();},
  frev:()=>{UI.fight.rev=!UI.fight.rev;render();},
  testsave:()=>{if(!UI.tsAsk){UI.tsAsk=1;render();return;}loadTestSave("test");},
  otip:d=>{UI.modal={type:"otip",id:d.v};render();},
  losstape:d=>{const L=G.losses[+d.v];if(!L||L.watched)return;const me=G.F[L.a],op=G.F[L.b];const W={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ"};const bt=Object.entries(L.B.wl||{}).sort((a,b)=>b[1]-a[1])[0];
    L.watched=true;UI.modal=null;
    playScene([{n:"nar",t:`その夜、ジム全員で古いテレビを囲み、試合の映像を見た。${me.name}が負けた相手は ${op.name}。真ん中にはカオニャオとムーピンが置いてある`},
      {n:"coach",t:`ここで止めろ、よく見ろ。${op.name}が打ってくる ${bt?W[bt[0]]:"武器"}、こっちが下がるたびに。${G.player.name}、わかるか？`},
      {n:L.a,f:"sad",l:"casual",t:TAPE_LINE[L.a]||"見えました。次はこんなミスはしません"},
      {inject:G2=>{gainXP(G2,me,25);G2.fam=G2.fam||{};G2.fam[L.b]=Math.min(2,(G2.fam[L.b]||0)+1);save();return [{n:"nar",t:`${me.name} EXP +25 · ${op.name}の手の内がよくわかった。次に当たる試合では攻撃が少し正確になる`}];}}],()=>{if(L.tape)tapeOpen(G.losses.indexOf(L));else render();},{bg:"gym",look:"casual"});},
  tapeopen:d=>tapeOpen(+d.v),tapego:()=>tapeGo(),tapeend:()=>tapeEnd(),
  lossrev:()=>{UI.revIdx=0;UI.modal={type:"lossrev"};render();},
  stylehelp:d=>{UI.modal={type:"stylehelp",id:d.id,back:UI.modal&&UI.modal.type!=="stylehelp"?UI.modal:null};render();},
  revpick:d=>{UI.revIdx=+d.v;render();},
  cpick:d=>{const U=UI.fight;U.pick=d.v;/* with AUTO on, another order only starts the wait again */if(U.auto&&U.stage==="corner"&&autoOK(U))autoRun(U,AUTO_WAIT[1]);else autoStop(U);render();},
  fauto:()=>{const U=UI.fight;if(!autoOK(U)||(U.stage!=="playing"&&U.stage!=="corner"))return;U.auto=!U.auto;U.F.A.autoSkill=U.auto;if(!autoBig(U.b)){SETTINGS.autoFight=U.auto;saveSettings();}AU.sfx("ui");
    if(U.auto){if(!SETTINGS.autoSeen){SETTINGS.autoSeen=1;saveSettings();toast("AUTOがスキルとインターバルを担当。いつでも自分で操作できます");}if(U.stage==="corner"){autoCorner();return;}}else autoStop(U);render();},
  cauto:()=>{const U=UI.fight,C=U&&U.care;if(!C||C.done)return;C.done=true;C.auto=true;C.q=.99;careApply(U,C);AU.sfx("ui");render();},
  cgo:()=>{const U=UI.fight;if(!U.pick){/* v1.91.41x (Man: players did not know they must pick an order) — show where to pick instead of a dead button */U.flashOpts=Date.now();render();const o=document.querySelector(".corner .opts");if(o)o.scrollIntoView({block:"center",behavior:"smooth"});AU.sfx("miss");toast("次のラウンドの指示を1つ選んでから、ラウンドを始めよう");return;}const C=U.care;if(C&&!C.done){C.q=0;C.done=true;applyCare(U.F,0);}AU.sfx("bell1");U.F.A.instr=U.pick;U.pick=null;playRound();},
  coil:()=>{const U=UI.fight,C=U&&U.care;if(!C||C.mode!=="oil"||C.phase!=="rub"||C.done)return;if(performance.now()-C.t0>C.secs*1000){oilFinish();return;}C.taps++;AU.sfx("ui");
    const b=document.querySelector(".oilcombo b");if(b){b.textContent=C.taps;const p=b.parentElement;p.classList.remove("pop");void p.offsetWidth;p.classList.add("pop");}},
  ccard:d=>{const U=UI.fight,C=U.care;if(!C||C.mode!=="card"||C.done)return;const i=+d.v;C.flip=i;C.q=C.deck[i];C.done=true;careApply(U,C);AU.sfx(C.q>1?"level":C.q<0?"miss":"ui");render();},
  care:d=>{const U=UI.fight,C=U.care;if(!C||C.done)return;const i=C.got.length;C.got.push(d.v);const ok=C.need[i]===d.v;AU.sfx(ok?"ui":"miss");
    if(C.got.length>=C.need.length){C.done=true;const n=C.got.filter((g,k)=>g===C.need[k]).length;C.q=n===3?1:n===2?.5:0;if(C.q>=1)U.careOK=(U.careOK||0)+1;{const s0=staPts(U.F.A);applyCare(U.F,C.q);setTimeout(()=>staPop(Math.round(staPts(U.F.A)-s0)),60);}if(C.q>=1){AU.sfx("level");const me=G.F[U.b.a];popToast({kati:"すっきりしました！",mali:"疲れが取れた！ 行くぞ！",rin:"体調が90%まで戻った",ploy:"ありがとうございます。気合が入りました",fah:"OK！ 思いっきり行くよ！"}[me.id]||"リフレッシュした！","good");}}render();},
  towel:()=>{UI.confirmTowel=true;render();},
  towelno:()=>{UI.confirmTowel=false;UI.towelCoach=false;render();},
  towelyes:()=>{UI.confirmTowel=false;UI.towelCoach=false;const U=UI.fight;throwTowel(U.F);U.shown.push({s:"x",t:`コーナー${G.F[U.b.a].name}タオルを投げて降参`});fightEnd();},
  withdraw:()=>{const U=UI.fight;try{AU.startMusic("hub");}catch(e){}G.bookings=G.bookings.filter(x=>x!==U.b);G.rep=Math.max(0,G.rep-1);add(G,U.b.a,"trust",3);
    G.log.push(`${G.F[U.b.a].name}がケガのため棄権`);const done=U.done;UI.fight=null;render();done();},
  fbrawl:d=>brawlPick(+d.v),fthink:()=>thinkNext(),
  fbrawldone:()=>{const U=UI.fight;if(!U||!U.brawl)return;const F=U.F,res={sc:U.brawl.sc,stopped:U.brawl.stopped,hpA:Math.round(F.A.hp),hpB:Math.round(F.B.hp)};const done=U.done;UI.fight=null;AU.startMusic("hub");render();if(done)done(res);},
  fdone:()=>{const done=UI.fight.done,after=UI.fight.afterScene;UI.fight=null;render();playHonorQueue(()=>{if(after)playScene(after,done,{bg:after.bg||"ring",look:"fight"});else done();});},
  gatefree:()=>{G.unlocked=true;try{localStorage.setItem(GATE.key,"1");}catch(e){}save();AU.sfx("level");render();},
  gatego:()=>{const v=((document.getElementById("gatecode")||{}).value||"").toUpperCase().replace(/\s+/g,"");let ok=false;try{ok=btoa(v)===GATE.code;}catch(e){}
    if(ok){G.unlocked=true;try{localStorage.setItem(GATE.key,"1");}catch(e){}UI.gateErr=false;save();AU.sfx("level");toast("解放した！ 2年目に進める");}else{UI.gateErr=true;AU.sfx("miss");}render();},
  newseason:()=>{if(!gateOpen())return;try{AU.startMusic("hub");}catch(e){}const res=seasonResult().map(r=>({id:r.f.id,name:r.f.name,d:r.d,t:r.t,c:r.c}));const snap=JSON.stringify(G);try{newSeason(G);}catch(e){console.error("newSeason",e);G=JSON.parse(snap);toast("新しい年に進めなかった。セーブはすべて残っている。もう一度試すか、Discordでスタッフに知らせてね");render();return;}const T=G.titles[G.titles.length-1];if(T)T.res=res;UI.ending=null;UI.tab="home";UI.advCache={};save();AU.startMusic("hub");
    playScene([{n:"coach",bg:"gym",t:`新しいシーズンが来た ${G.player.name}。順位はみんなリセット。でもうちのジムはもうゼロからじゃない`},
      {n:"kati",f:"happy",l:"train",with:"coach",t:"今年は誰にも抜かせませんよ！ 行きましょう！"}],()=>render(),{bg:"gym",look:"train"});},
  replay:()=>{const i=UI.slot;const cas=!!(G&&G.casual);ACT.restart();if(cas){ACT.casualmenu();return;}ACT.beginNew(i);},
  restart:()=>{AU.startMusic("title");G=null;UI.ending=null;UI.creator=null;UI.tab="home";UI.title="menu";render();},
};
const QUIET_ACTS=new Set(["gpull","gskip","vnext","vchoose","corner","tapstart","fspeed","care","cgo"]);
document.addEventListener("click",e=>{AU.resume();const el=e.target.closest("[data-act]");if(!el)return;const a=el.dataset.act;if(!a||!ACT[a])return;if(el.disabled)return;
  if(el.classList.contains("title")&&e.target.closest("button"))return;if(a==="vnext")AU.sfx("tick");else if(a==="vchoose")AU.sfx("choose");else if(!QUIET_ACTS.has(a))AU.sfx("ui");ACT[a](el.dataset,e);});
["pointerdown","touchend","keydown"].forEach(t=>document.addEventListener(t,()=>{AU.resume();if(AU.wk&&t!=="pointerdown")AU.wake(1);},{passive:true}));
document.addEventListener("visibilitychange",()=>AU.away());addEventListener("pagehide",()=>AU.away(1));addEventListener("pageshow",()=>AU.away());addEventListener("focus",()=>{if(AU.ctx&&AU.playing&&!document.hidden&&AU.ctx.state!=="running")AU.away();});try{navigator.audioSession&&navigator.audioSession.addEventListener&&navigator.audioSession.addEventListener("statechange",()=>{if(navigator.audioSession.state==="active"&&!document.hidden&&AU.ctx&&AU.ctx.state!=="running")AU.away();});}catch(e){}
document.addEventListener("change",e=>{const el=e.target;if(el.dataset&&el.dataset.act==="importsave"&&el.files&&el.files[0]){if(!G)UI.slot=1;const f0=el.files[0];/* v1.87: a save from the other language needs the dictionary first */(window.MTM_DICT?window.MTM_DICT().catch(()=>{}):Promise.resolve()).then(()=>importSave(f0));return;}if(el.dataset&&el.dataset.act==="bplan"){const b=G.bookings.find(x=>x.id===el.dataset.id);if(b){b.plan=el.value;save();AU.sfx("ui");render();}}});
/* v1.91.284 (Man): desktop tooltips — anything with data-tip shows a small label next to the mouse (mouse only; phones never see it) */
(function(){if(typeof window==="undefined"||!window.matchMedia||!matchMedia("(hover:hover) and (pointer:fine)").matches)return;let box=null,cur=null;
  const hide=()=>{cur=null;if(box)box.style.display="none";};
  document.addEventListener("mouseover",e=>{const t=e.target.closest&&e.target.closest("[data-tip]");if(t===cur)return;if(!t||!t.dataset.tip){hide();return;}cur=t;
    if(!box){box=document.createElement("div");box.className="tipbox";box.setAttribute("role","tooltip");document.body.appendChild(box);}
    box.textContent=t.dataset.tip;box.style.display="block";const r=t.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;
    let x=r.left+r.width/2-w/2,y=r.top-h-8;if(y<6)y=r.bottom+8;x=Math.max(6,Math.min(innerWidth-w-6,x));box.style.left=x+"px";box.style.top=y+"px";});
  document.addEventListener("mousedown",hide,true);document.addEventListener("scroll",hide,true);})();
document.addEventListener("keydown",e=>{
  /* v1.91.283 desktop: Esc closes the open window (same as its × button); keys 1–5 switch the main tabs */
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))){
    if(e.key==="Escape"){const ov=[...document.querySelectorAll(".overlay")].pop();const x=ov&&ov.querySelector('.xbtn,[data-act="closeModal"]');if(x){e.preventDefault();x.click();return;}}
    /* v1.91.284: number keys pick a scene choice (1 = top), Enter starts the bout on the pre-fight screen */
    if(/^[1-9]$/.test(e.key)&&UI.scene&&!document.querySelector(".overlay")){const cs=[...document.querySelectorAll('[data-act="vchoose"]')].filter(b=>b.offsetParent);const c=cs[+e.key-1];if(c){e.preventDefault();c.click();return;}}
    if(e.key==="Enter"&&!UI.scene&&!document.querySelector(".overlay")&&!(e.target&&e.target.closest&&e.target.closest("button,a,summary,[role=button]"))){const fs=document.querySelector('[data-act="fstart"]');if(fs&&!fs.disabled&&fs.offsetParent){e.preventDefault();fs.click();return;}}
    if(G&&/^[1-5]$/.test(e.key)&&!UI.modal&&!UI.scene&&!UI.fight&&!document.querySelector(".overlay,.vn,.montage,.fight")){const k=TABS[+e.key-1];if(k&&UI.tab!==k[0]){e.preventDefault();ACT.tab({v:k[0],key:1});}return;}
  }
  if(!G&&UI.title==="tap"&&(e.key===" "||e.key==="Enter")){e.preventDefault();ACT.tapstart();return;}
  if(UI.scene&&!(UI.scene.cur&&UI.scene.cur.choice)&&(e.key===" "||e.key==="Enter")){e.preventDefault();sceneNext();return;}
  if(e.key==="Enter"&&e.target&&e.target.id==="vname"){e.preventDefault();ACT.vname();return;}
  if(e.key==="Enter"&&e.target&&e.target.id){const b={petname:"petnamebtn",redeemcode:null,gatecode:null}[e.target.id];const el=b?document.getElementById(b):e.target.id==="redeemcode"?document.querySelector("[data-act=redeem]"):e.target.id==="gatecode"?document.querySelector("[data-act=gatego]"):null;if(el){e.preventDefault();el.click();}}});
preloadCore();setTimeout(()=>{if(!G){["happy","surprised","sad"].forEach(m=>warm(stand("kati","fight",m)));warm(`${ASSET}coach.png`);}},4000);render();try{titleAttract();}catch(e){} /* v1.91.360: the 2.5D attract loop replaces the one-off cut-in (titleIntro) */
/* v1.91.80 (Man): on the test link (any host but the real game) the title menu offers a mid-game test save, so a fix can be seen without starting over */
const TEST_HOST=typeof location!=="undefined"&&!/(^|\.)github\.io$/.test(location.hostname);
function loadTestSave(name){fetch(`saves/${name}.json?v=${Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}).then(s=>{if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);fixSave(s);if(typeof xlTestSetup==="function")xlTestSetup(s);G=s;UI.slot=3;save();UI.modal=null;UI.title=null;UI.tab="home";UI.tsAsk=0;
  AU.startMusic&&AU.startMusic("hub");render();toast(`テスト用セーブをスロット3に読み込んだ`);}).catch(()=>{UI.tsAsk=0;render();toast("テスト用セーブを読み込めなかった");});}
/* v1.91.71 (dev): "#demo=<name>" loads a prepared test save from saves/<name>.json into slot 3 (asks first) — for Man to play a scene without replaying the whole chapter */
(function(){const m=typeof location!=="undefined"&&(location.hash||"").match(/demo=([a-z0-9_]+)/);if(!m)return;const name=m[1];
  setTimeout(()=>{if(!window.confirm(`テスト用セーブ「${name}」をスロット3に読み込む？
スロット3の今のセーブ（あれば）は上書きされる`))return;
    fetch(`saves/${name}.json?v=${Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}).then(s=>{if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);fixSave(s);G=s;UI.slot=3;save();UI.modal=null;UI.title=null;UI.tab="home";
      try{history.replaceState(null,"",location.pathname+location.search+(/regiondev/.test(location.hash)?"#regiondev":""));}catch(e){}
      AU.startMusic&&AU.startMusic("hub");render();toast(`テスト用セーブ「${name}」をスロット3に読み込んだ`);}).catch(()=>toast("テスト用セーブを読み込めなかった"));},1800);})();

/* v1.91.358: keep what is typed in the prologue name box if the screen redraws */
if(typeof document!=="undefined"){document.addEventListener("input",e=>{if(e.target&&e.target.id==="vname")UI.vnameVal=e.target.value;});document.addEventListener("focusin",e=>{if(e.target&&e.target.id==="vname")UI.vnameFocus=true;});}
/* v1.91.472 (Man: "swipe to the next tab, it should be easier"): on a touch screen a sideways swipe on the page moves to the tab beside it — not inside a pop-up, a scene, a fight, a guided-tour step, a text box, or anything that scrolls sideways itself */
(function(){let S=null;
  const sideScroll=el=>{for(let e=el;e&&e!==document.body;e=e.parentElement){if(e.matches&&e.matches("input,textarea,select,[data-noswipe]"))return true;const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowX)&&e.scrollWidth>e.clientWidth+4)return true;}return false;};
  addEventListener("touchstart",e=>{S=null;if(e.touches.length!==1)return;const t=e.target;if(!t.closest||!t.closest(".shell>main")||sideScroll(t)||t.closest(".camp-wrap .cvbox")&&cbOn(G))return;/* on the camp picture a swipe goes to the yard behind */const p=e.touches[0];S={x:p.clientX,y:p.clientY,t:Date.now()};},{passive:true});
  addEventListener("touchend",e=>{if(!S)return;const p=e.changedTouches[0],dx=p.clientX-S.x,dy=p.clientY-S.y,dt=Date.now()-S.t;S=null;
    if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2||dt>700)return;
    if(typeof G==="undefined"||!G||UI.title||UI.modal||UI.scene||UI.fight||UI.montage||UI.ending||UI.creator)return;
    if(typeof gtStep==="function"&&gtStep())return;
    const B=[...document.querySelectorAll('nav.tabs [data-act="tab"]')];const i=B.findIndex(b=>b.getAttribute("aria-current")==="page");if(i<0)return;
    const nb=B[i+(dx<0?1:-1)];if(!nb)return;nb.click();
    const m=document.querySelector(".shell>main");if(m){m.classList.remove("swl","swr");void m.offsetWidth;m.classList.add(dx<0?"swl":"swr");setTimeout(()=>m.classList.remove("swl","swr"),260);}},{passive:true});})();
/* v1.91.474 (Man: "the calendar should be weekly — a month of 4 weeks with the pixel fighters showing whose fights are when, injuries, girls away; scroll to past and future months; a log of what happened in each past week. Players should come here often to see the camp's timeline")
   G.tl keeps one short record per finished week (camp activity, money, fights, injuries, a few log lines). The fights page gets a "ไทม์ไลน์" tab. */
{const ow=weekFinish;weekFinish=function(G){const wk=G.week,S=G.season||1,abs=gameWeek(G),act=G.campUsed&&CAMP_ACTIONS[G.campUsed]?CAMP_ACTIONS[G.campUsed].name:null,cash0=G.cash;
  const r=ow.apply(this,arguments);
  try{const R=G.lastReport||{},net=Math.round(G.cash-cash0+(R.inc||0)-(R.up||0)-(R.wg||0)-(R.debtPay||0));G.tl=G.tl||{};
    G.tl[abs]={w:wk,s:S,act,inc:Math.round(R.inc||0),out:Math.round((R.up||0)+(R.wg||0)+(R.debtPay||0)),inj:roster(G).filter(f=>f.injury>0).map(f=>f.id),away:roster(G).filter(f=>typeof isAway==="function"&&isAway(G,f.id)).map(f=>[f.id,f.awayWhy==="train"?"t":"o"]),
      log:(R.log||[]).filter(l=>typeof l==="string"&&!/^\s*$/.test(l)).slice(0,5),pw:+campPower(G).toFixed(1)};
    const keys=Object.keys(G.tl).map(Number).sort((a,b)=>a-b);while(keys.length>110)delete G.tl[keys.shift()];}catch(e){}
  return r;};}
function tlMonthStart(w){return Math.floor((w-1)/4)*4+1;}
function tlWeeksHTML(st){const S=G.season||1,now=G.week,abs0=gameWeek(G)-now;
  const mark={20:"地区大会の締め切り",40:"郡大会の締め切り",44:"県大会準決勝",49:"県大会決勝"};const R=roster(G);
  const spr=(id,mode)=>G.F[id]?`<canvas class="tlspr" width="56" height="56" data-sprite="${id}" data-mode="${mode}" aria-label="${esc(G.F[id].name)}"></canvas>`:"";
  const weeks=[st,st+1,st+2,st+3].filter(w=>w<=52).map(w=>{const past=w<now,cur=w===now,abs=abs0+w;
    const fights=past||cur?(G.cal||[]).filter(c=>c.wk===w&&(c.season||1)===S):[];
    const books=!past?(G.bookings||[]).filter(b=>b.week===w&&G.F[b.a]&&G.F[b.a].camp==="player"):[];
    const status=[];if(!past)for(const f of R){const inj=f.injury>0&&w<now+f.injury;const aw=typeof isAway==="function"&&f.awayAbs!=null&&abs<f.awayAbs&&isAway(G,f.id);
      if(inj)status.push(`<span class="tls inj">${faceImg(f,"xs")}<small>🩹 ${esc(f.name)}ケガ</small></span>`);
      else if(aw)status.push(`<span class="tls away">${faceImg(f,"xs")}<small>${f.awayWhy==="train"?"🎒 "+esc(f.name)+"修行中":"💔 "+esc(f.name)+"不在"}</small></span>`);}
    const T=G.tl&&G.tl[abs];if(past&&T&&T.inj)for(const id of T.inj)if(G.F[id])status.push(`<span class="tls inj">${faceImg(G.F[id],"xs")}<small>🩹 ${esc(G.F[id].name)}ケガ</small></span>`);
    const ev=calEvents(w);
    const fightRow=fights.map(c=>`<div class="tlf ${c.res==="W"?"w":c.res==="L"?"l":"d"}">${spr(c.a,c.res==="W"?"win":"idle")}<span><b>${esc((G.F[c.a]||{}).name||"")}</b> vs ${esc(c.bn||(G.F[c.b]||{}).name||"")}<small>${esc(c.tierName||(TIER[c.tier]||{}).name||"")}</small></span><i>${c.res==="W"?"勝ち":c.res==="L"?"負け":"引き分け"}${c.type&&c.res!=="D"?` · ${esc(c.type)}`:""}</i></div>`).join("")
      +books.map(b=>`<div class="tlf nx">${spr(b.a,"guard")}<span><b>${esc(G.F[b.a].name)}</b> vs ${esc(G.F[b.b].name)}<small>${esc(b.title||b.tierName||(TIER[b.tier]||{}).name||"")}</small></span><i>試合</i></div>`).join("");
    const log=past&&T?`<details class="tllog"><summary>${T.act?`活動：${esc(T.act)} · `:""}お金 ${T.inc-T.out>=0?"+":"−"}฿${Math.abs(T.inc-T.out).toLocaleString()}</summary>${T.log&&T.log.length?`<ul>${T.log.map(l=>`<li>${esc(l)}</li>`).join("")}</ul>`:"<p class=\"meta\">特に何もない</p>"}</details>`:past?"<p class=\"meta tlnolog\">記録なし（このアップデート以前の週）</p>":"";
    return `<section class="tlw ${past?"past":cur?"now":"fut"}"><div class="tlw-h"><b>第${w}週</b>${cur?"<span class=\"tltag\">今</span>":""}${mark[w]?`<span class="tlmark">${mark[w]}</span>`:""}${ev.map(e=>`<span class="tlev" title="${esc(e.t)}">${e.ic} ${esc(e.t)}</span>`).join("")}</div>
      ${fightRow||(!status.length&&!log?"<p class=\"meta tlempty\">試合なし</p>":"")}${status.length?`<div class="tlst">${status.join("")}</div>`:""}${log}</section>`;}).join("");
  return weeks;}
/* v1.91.477 (Man, journey review): no separate timeline tab — the year chart sits on top of the fights page with this year's goal; tapping a month opens its four weeks in a window */
function fightOverviewHTML(){if(typeof casualOn==="function"&&casualOn(G))return "";const st=tlMonthStart(G.week);
  return storyRoadHTML();}
/* v1.91.478 (Man: "the chart is busy — with ten-plus fighters it will be hard; put it on the rankings page"): the season chart lives under the standings, only fighters with something on (a bout, an injury, time away) get a row, six at most until "show everyone" */
function seasonChartHTML(){if(typeof casualOn==="function"&&casualOn(G))return "";return `<section class="px card fover"><div class="card-h"><h3>シーズンカレンダー</h3><span class="meta">月の数字をタップで週ごとに表示</span></div>${ganttHTML(-99,true)}</section>`;}
function tlMonthBody(m){let st=m.st||tlMonthStart(G.week);st=Math.max(1,Math.min(49,st));const S=G.season||1,mo=Math.floor((st-1)/4)+1;
  return `<div class="tl-nav"><button class="btn sm" data-act="tlmove" data-v="${st-4}" ${st<=1?"disabled":""} aria-label="前の月">◂</button><div class="tl-t"><b>第${mo}か月目 · 第${S}年目</b><small>週 ${st}–${Math.min(52,st+3)}</small></div><button class="btn sm" data-act="tlmove" data-v="${st+4}" ${st>=49?"disabled":""} aria-label="次の月">▸</button></div><div class="tl-weeks">${tlWeeksHTML(st)}</div>`;}
ACT.tlmove=d=>{const v=String(d.v);const st=v.startsWith("at")?+v.slice(2):+v;UI.modal={type:"tlmonth",st};AU.sfx&&AU.sfx("ui");render();};

/* v1.91.475 (Man: "the calendar still doesn't read as a calendar" + a Gantt/project-schedule picture): the whole year at a glance —
   one row per fighter, 52 weeks across in 13 months, bars for injuries and time away, dots for bouts (won / lost / booked), today's line, the three stages on top.
   Tap a month to open its four weeks below. */
function ganttHTML(st,compact){const S=G.season||1,now=G.week,abs0=gameWeek(G)-now,R0=roster(G);
  const busy=f=>(G.cal||[]).some(c=>(c.season||1)===S&&c.a===f.id)||(G.bookings||[]).some(b=>b.a===f.id)||f.injury>0||(typeof isAway==="function"&&isAway(G,f.id))||Object.keys(G.tl||{}).some(k=>{const T=G.tl[k];return T.s===S&&((T.inj||[]).includes(f.id)||(T.away||[]).some(x=>x[0]===f.id));});
  const R=compact?(UI.ganttAll?R0:R0.filter(busy).slice(0,6)):R0,more=compact?R0.length-R.length:0;const col=w=>`grid-column:${w+1}`,span=(a,b)=>`grid-column:${a+1}/${b+2}`;
  const runs=(flags)=>{const out=[];let a=null,k=null;for(let w=1;w<=53;w++){const v=w<=52?flags[w]:null;if(v!==k){if(k)out.push([a,w-1,k]);a=w;k=v;}}return out;};
  const rows=R.map((f,ri)=>{const fl={};
    for(let w=1;w<=52;w++){const abs=abs0+w;if(w<now){const T=G.tl&&G.tl[abs];if(T){if((T.inj||[]).includes(f.id))fl[w]="inj";else{const a=(T.away||[]).find(x=>x[0]===f.id);if(a)fl[w]=a[1]==="t"?"tr":"aw";}}}
      else{if(f.injury>0&&w<now+f.injury)fl[w]="inj";else if(typeof isAway==="function"&&f.awayAbs!=null&&abs<f.awayAbs&&isAway(G,f.id))fl[w]=f.awayWhy==="train"?"tr":"aw";}}
    const bars=runs(fl).map(([a,b,k])=>`<i class="gb ${k}" style="${span(a,b)};grid-row:${ri+3}" title="${k==="inj"?"ケガ":k==="tr"?"修行中":"不在"} 第${a}週${b>a?"–"+b:""}"></i>`).join("");
    const dots=(G.cal||[]).filter(c=>(c.season||1)===S&&c.a===f.id).map(c=>`<i class="gd ${c.res==="W"?"w":c.res==="L"?"l":"d"}" style="${col(c.wk)};grid-row:${ri+3}" title="第${c.wk}週: vs ${esc(c.bn||"")} · ${c.res==="W"?"勝ち":c.res==="L"?"負け":"引き分け"}"></i>`).join("")
      +(G.bookings||[]).filter(b=>b.a===f.id&&b.week>=now).map(b=>`<i class="gd nx" style="${col(b.week)};grid-row:${ri+3}" title="第${b.week}週: vs ${esc((G.F[b.b]||{}).name||"")}"></i>`).join("");
    return `<span class="gn" style="grid-row:${ri+3}">${faceImg(f,"xs")}<b>${esc(f.name)}</b></span><i class="grow" style="grid-row:${ri+3}"></i>${bars}${dots}`;}).join("");
  const n=R.length,last=n+3;
  const stages=[[1,20,"地区大会"],[21,40,"郡大会"],[41,52,"県大会"]].map(([a,b,t],i)=>`<span class="gst s${i}" style="${span(a,b)};grid-row:1">${t}</span>`).join("");
  const months=Array.from({length:13},(_,i)=>{const a=i*4+1;return `<button class="gm ${a===st?"on":""} ${now>=a&&now<a+4?"cur":""}" style="${span(a,a+3)};grid-row:2" data-act="tlmove" data-v="at${a}" aria-label="月 ${i+1}（第${a}–${a+3})">${i+1}</button>`;}).join("");
  const cuts=[20,40,44,49].map(w=>`<i class="gcut" style="${col(w)};grid-row:3/${last}"></i>`).join("");
  const sel=st>0?`<i class="gsel" style="${span(st,Math.min(52,st+3))};grid-row:2/${last}"></i>`:"";
  return `<div class="gantt" style="--rows:${n}"><span class="gn gh" style="grid-row:1/3"><small>年 ${S}</small></span>${stages}${months}${sel}${cuts}${rows}<i class="gnow" style="${col(now)};grid-row:2/${last}" title="今週（${now})"></i></div>
   ${compact&&(more>0||UI.ganttAll)?`<button class="linkbtn gmore" data-act="ganttall">${UI.ganttAll?"予定やケガのある選手だけ表示":`全員を表示（あと ${more}人）`}</button>`:""}${compact&&!R.length?"<p class=\"meta\">今シーズンはまだ試合、ケガ、不在の選手はいない</p>":""}<p class="glegend"><span><i class="gd w"></i>勝ち</span><span><i class="gd l"></i>負け</span><span><i class="gd nx"></i>試合</span><span><i class="gb inj"></i>ケガ</span><span><i class="gb tr"></i>修行</span><span><i class="gb aw"></i>ジム不在</span><span><i class="gnow"></i>今週</span></p>`;}

ACT.ganttall=()=>{UI.ganttAll=!UI.ganttAll;render();};

/* v1.91.478 (Man: "something like Duolingo when a new week starts — a graph shooting up, words like 'your camp', 'your fighters', progress"): the weekly report opens with the camp's power climbing over the last weeks, how much your fighters grew, this week's wins and a daily play streak */
function campPower(G){return roster(G).reduce((n,f)=>n+ovr(f.a),0);}
function playStreak(){try{const d=new Date(),k=d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(),y=new Date(d-864e5),yk=y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();
  const S=JSON.parse(localStorage.getItem("mtm-streak")||"{}");if(S.last!==k){S.n=S.last===yk?(S.n||0)+1:1;S.last=k;localStorage.setItem("mtm-streak",JSON.stringify(S));}return S.n||1;}catch(e){return 1;}}
/* v1.91.486 (Man: "mix all three, keep it varied and encouraging like Duolingo — 'you've trained Kati 500 times'") —
   the weekly report opens with one of four animations picked by what happened: a new camp-power record → ROCKET (charge, blast past the
   old best, "สถิติใหม่!"), a normal week → CLIMB (jelly bars, a gold line traced over the tops, "+N%" badge) or BRICKS (pixel blocks drop
   and stack, a crown lands), alternating week by week, and a week that dipped → SOFT (bars ease up, a kind line, no fanfare).
   Below it: milestone cards ("ฝึกซ้อมกะทิไปแล้ว 500 ครั้ง!") that stamp in, or — on a quiet week — how close the next one is.
   Everything that pops in stays on screen. */
/* v1.91.488 (Man: "achievements like Duolingo, with small rewards") — 12 badges × 10 levels, built on the same counters as the report's
   milestone cards. Levels go bronze → silver → gold → purple → diamond; each new level pays a little stardust (5 × level ✦) for card draws.
   New levels are announced on the weekly report; the full wall lives at the top of the camp's trophy room. */
const ACHV=[
 ["train","🥊","鉄の練習生","練習回数（ジム全体）",[30,100,250,500,1000,2000,3500,5000,7500,10000],M=>M.train||0],
 ["landed","💥","百発百中","リングで当てた攻撃",[50,200,500,1000,2500,5000,10000,20000,35000,50000],M=>M.landed||0],
 ["wins","🏆","リングの王","勝利数",[1,5,10,25,50,100,150,200,300,500],M=>M.wins||0],
 ["kos","⚡","KOの親分","KO勝ち",[1,3,5,10,20,35,50,75,100,150],M=>M.kos||0],
 ["streak","🔥","消えない炎","連続ログイン日数（最高）",[2,3,7,14,30,50,100,150,250,365],M=>M.streak||0],
 ["earned","💰","ジムの大旦那","ジムで稼いだ合計",[10000,50000,100000,250000,500000,1000000,2000000,3500000,5000000,10000000],M=>M.earned||0],
 ["upsets","🐯","巨人殺し","格上への勝利",[1,3,5,10,20,35,50,75,100,150],M=>M.upsets||0],
 ["teach","📚","惜しみなき師","特別クラスを教えた週",[1,3,5,10,20,30,50,75,100,150],M=>M.teach||0],
 ["merit","🪷","徳積み","托鉢でタンブンした週",[1,3,5,10,20,30,50,75,100,150],M=>M.merit||0],
 ["bond","💬","ジムの人気者","チャットと一緒に過ごした時間",[3,10,25,50,100,150,250,400,600,1000],M=>(M.chats||0)+(M.hangs||0)],
 ["cards","🃏","コレクター","アルバムのカード",[1,5,10,20,35,50,75,100,140,184],()=>typeof CARDS!=="undefined"?Object.keys(G.cards||{}).filter(k=>CARDS[k]).length:0],
 ["weeks","📅","閉まらないジム","ジムを運営した週",[4,10,26,52,78,104,156,208,260,520],M=>M.weeks||0]];
const ACH_TIER=["","bronze","bronze","silver","silver","gold","gold","purple","purple","diamond","diamond"];
const achDust=lv=>5*lv;
function achLv(A,v){let l=0;A[4].forEach((x,i)=>{if(v>=x)l=i+1;});return l;}
function achState(A){const M=G.ms||{},v=A[5](M),lv=achLv(A,v),nx=A[4][lv]||null,pv=lv?A[4][lv-1]:0;return {v,lv,nx,p:nx?Math.max(0,Math.min(1,(v-pv)/(nx-pv))):1};}
const achNum=n=>n>=1e6?(n/1e6).toFixed(n%1e6?1:0)+"M":n>=1e4?Math.round(n/1e3)+"k":Math.round(n).toLocaleString("en-US");
/* first time on an old save: count what the camp already did so long-time players start with their badges */
function achSeed(G){const M=G.ms=G.ms||{};if(M.seeded)return;M.seeded=1;const R=Object.values(G.F||{}).filter(f=>f.camp==="player");
  M.wins=Math.max(M.wins||0,R.reduce((n,f)=>n+((f.rec&&f.rec.w)||0),0));M.fights=Math.max(M.fights||0,R.reduce((n,f)=>n+((f.rec&&(f.rec.w+f.rec.l+f.rec.d))||0),0));
  M.weeks=Math.max(M.weeks||0,Math.max(0,gameWeek(G)-1));}
/* after each week: award new levels (stardust) and hand the report up to two announcements */
function achWeek(G,R){achSeed(G);const M=G.ms;M.ach=M.ach||{};try{M.streak=Math.max(M.streak||0,playStreak());}catch(e){}
  const out=[];for(const A of ACHV){const s=achState(A),had=M.ach[A[0]]||0;if(s.lv>had){let dust=0;for(let l=had+1;l<=s.lv;l++)dust+=achDust(l);M.ach[A[0]]=s.lv;G.dust=(G.dust||0)+dust;out.push({k:A[0],lv:s.lv,dust});}}
  out.sort((a,b)=>b.lv-a.lv);R.ach=out;}
function achBadge(A,lv,sz){return `<span class="achb t-${ACH_TIER[lv]||"none"}${sz?" "+sz:""}"><span class="achb-ic">${A[1]}</span>${lv?`<i class="achb-lv">${lv}</i>`:""}</span>`;}
function achWallHTML(){achSeed(G);const L=ACHV.map(A=>[A,achState(A)]),got=L.reduce((n,[,s])=>n+s.lv,0);
  return `<div class="achwall"><div class="achh"><b>実績メダル</b><small>${got}/${ACHV.length*10}段階 · 各段階の解放で星のかけら ✦</small></div>
   <div class="achgrid">${L.map(([A,s])=>`<button class="achc${s.lv?"":" off"}" data-act="achinfo" data-v="${A[0]}">${achBadge(A,s.lv)}<b>${A[2]}</b><span class="achbar"><i style="width:${Math.round(s.p*100)}%"></i></span><small>${s.nx?`${achNum(s.v)}/${achNum(s.nx)}`:"全段階クリア！"}</small></button>`).join("")}</div></div>`;}
function achInfoHTML(k){const A=ACHV.find(a=>a[0]===k);if(!A)return "";const s=achState(A);
  return `<div class="achinfo">${achBadge(A,s.lv,"big")}<h2>${A[2]}</h2><p class="meta">${A[3]} · 現在 ${achNum(s.v)}</p>
   <ol class="achtiers">${A[4].map((x,i)=>`<li class="${i<s.lv?"ok":i===s.lv?"next":""}"><span>段階 ${i+1}</span><b>${achNum(x)}</b><small>+${achDust(i+1)} ✦</small></li>`).join("")}</ol></div>`;}
function achCardHTML(a,k){const A=ACHV.find(x=>x[0]===a.k);if(!A)return "";
  return `<div class="whms achnew" style="--k:${k}">${achBadge(A,a.lv,"sm")}<div><b>解放 ${A[2]} レベル ${a.lv}!</b><small>${A[3]}：達成 ${achNum(A[4][a.lv-1])} · <span class="goldt">+${a.dust} ✦ 星のかけら</span></small></div></div>`;}
Object.assign(ACT,{achinfo:d=>{UI.modal={type:"achinfo",k:d.v};render();}});
const msN=n=>Math.round(n).toLocaleString("en-US");
const MS_DEF=[ /* [key, thresholds, icon, text(n, name), small line] — per-fighter keys start with "f:" */
 ["f:train",[30,60,100,200,300,500,750,1000,1500,2000,3000],"🥊",(n,nm)=>`練習${nm}の練習 ${msN(n)}回！`,"週6日の練習、全部カウント"],
 ["f:landed",[50,100,250,500,1000,2000,3500,5000,10000],"💥",(n,nm)=>`${nm}当てた攻撃 ${msN(n)}回！`,"リングで当たったパンチ、キック、ヒザ、ヒジを全部カウント"],
 ["f:wins",[1,3,5,10,15,25,50,75,100],"🏆",(n,nm)=>n===1?`${nm}が初勝利！`:`${nm}の勝利数 ${n}試合！`,"一つ一つの勝利は、毎日の練習から"],];
function msVal(key,id){const M=G.ms||{};if(key.startsWith("f:")){const k=key.slice(2);return ((M.f||{})[id]||{})[k]||0;}return M[key]||0;}
function msTier(T,v){let t=0;for(const x of T)if(v>=x)t=x;return t;}
function msNextTier(T,v){return T.find(x=>x>v)||null;} /* v1.91.489: renamed — it shadowed story.js msNext(G,id) and broke the one-love stories (since v1.91.486) */
/* called once per finished week (after the engine's own weekFinish): counts this week's training, chats, days out, gifts, money,
   then lists the milestones crossed since last week */
function msWeek(G,pre){const M=G.ms=G.ms||{};const P=M.f=M.f||{};M.seen=M.seen||{};
  for(const id of pre.trained){const p=P[id]=P[id]||{};p.train=(p.train||0)+6;M.train=(M.train||0)+6;}
  M.chats=(M.chats||0)+pre.chats;if(pre.act==='class')M.teach=(M.teach||0)+1;if(pre.act==='merit')M.merit=(M.merit||0)+1;M.hangs=(M.hangs||0)+pre.hang;M.gifts=(M.gifts||0)+pre.gifts;M.weeks=(M.weeks||0)+1;
  const R=G.lastReport||{};M.earned=(M.earned||0)+Math.max(0,Math.round(R.inc||0))+Math.max(0,Math.round((M.pay||0)-(M.payCounted||0)));M.payCounted=M.pay||0;
  const out=[];const ids=roster(G).map(f=>f.id);
  for(const [key,T,ic,txt,sub] of MS_DEF){const list=key.startsWith("f:")?ids:[null];
    for(const id of list){const v=msVal(key,id),tier=msTier(T,v),sk=key+(id?":"+id:"");if(tier>(M.seen[sk]||0)){M.seen[sk]=tier;out.push({key,id,n:tier,ic,i:T.indexOf(tier)});}}}
  /* the rarest first; at most three a week so the report stays short */
  out.sort((a,b)=>b.i-a.i);try{achWeek(G,R);}catch(e){R.ach=[];}R.ms=out.slice(0,Math.max(0,3-Math.min(2,(R.ach||[]).length)));}
{const ow=weekFinish;weekFinish=function(G){let pre=null;
  try{const wk=gameWeek(G);pre={trained:roster(G).filter(f=>!f.injury&&!(typeof isAway==="function"&&isAway(G,f.id))&&f.plan&&f.plan.preset!=="rest").map(f=>f.id),
    chats:Object.values(G.chatLast||{}).filter(w=>w===G.week).length,act:G.campUsed||null,hang:G.freeUsed?1:0,gifts:roster(G).filter(f=>f.giftWeek===wk).length};}catch(e){}
  const r=ow.apply(this,arguments);try{if(pre&&!G.casual)msWeek(G,pre);}catch(e){}return r;};}
function msCardHTML(m,k){const D=MS_DEF.find(d=>d[0]===m.key);if(!D)return "";const f=m.id?G.F[m.id]:null;
  return `<div class="whms" style="--k:${k}">${f?faceImg(f,"sm"):`<span class="whms-ic">${D[2]}</span>`}<div><b>${D[3](m.n,f?esc(f.name):"")}</b><small>${D[4]}</small></div></div>`;}
/* a quiet week: the nearest next milestone, as a progress line */
function msNearHTML(){let best=null;for(const A of ACHV){const s=achState(A);if(!s.nx||!s.v)continue;if(!best||s.p>best.s.p)best={A,s};}
  if(!best)return "";const {A,s}=best;
  return `<div class="whnear"><span>${A[1]}</span><div><small>${A[2]} レベル ${s.lv+1}：あと ${achNum(s.nx-s.v)} · ${A[3]}</small><i style="--p:${Math.round(s.p*100)}%"></i></div></div>`;}
const WH_HEAD={ko:["KO！ {n}が会場総立ちにさせた","{n}が判定を待たずに決着！ うちのジムは本物だ"],
  win:["{w}勝！ あなたのジムは勢いに乗っている","{n}が勝利をつかんだ！ ジムじゅうが沸いた","勝利！ シリチャイジムの名前がまた響き始めた"],
  record:["新記録！ ジム史上最強","記録突破！ ジムの力が過去最高","こんなに強かったことはない！"],
  big:["あなたのジムが強くなった！","今週は中身の濃い練習ができた","汗の一滴も無駄じゃない"],
  small:["あなたの選手がまた一歩成長した","小さな一歩も一歩だ","一段ずつ、ゆっくり登っていこう"],
  loss:["負けてもいい。でも止まるな。チャンピオンはみんな負けたことがある、とクルー・デーン","今日の傷は明日の教訓","倒れても立ち上がる。それがナックモエだ"],
  rest:["休むのも練習。筋肉は休んでいる間に育つ","今週は充電期間。次に飛び出すために","体は休みを求めても、心は100%戦える"]};
const whPick=(k,wk,map)=>{const L=WH_HEAD[k];return L[wk%L.length].replace("{n}",map.n||"").replace("{w}",map.w||"");};
function weekHeroHTML(r){if(!r||G.casual)return "";const S=G.season||1;
  const pts=Object.keys(G.tl||{}).map(Number).sort((a,b)=>a-b).map(k=>G.tl[k]).filter(t=>t.s===S&&t.pw!=null).slice(-8);
  const gain=(r.gains||[]).reduce((n,x)=>n+Object.values(x.gains||{}).reduce((a,b)=>a+b,0),0);
  if(pts.length<2){const now=pts.length?pts[pts.length-1].pw:campPower(G);pts.splice(0,pts.length,{w:r.week-1,pw:+(now-gain).toFixed(1)},{w:r.week,pw:now});}
  /* v1.91.514 (Man: "the week summary isn't pretty — lots of empty space and the graph looks odd"): the scale no longer blows tiny changes up to full height (min range 1.5 power), bars carry their value, a flat camp shows the one-line before → after instead of eight equal stubs */
  const lo=Math.min(...pts.map(p=>p.pw)),hi=Math.max(...pts.map(p=>p.pw)),rng=Math.max(1.5,hi-lo),H=p=>Math.round(34+62*(p.pw-lo)/rng);
  const C=(G.cal||[]).filter(c=>(c.season||1)===S&&c.wk===r.week&&G.F[c.a]&&G.F[c.a].camp==="player"),wins=C.filter(c=>c.res==="W"),kos=wins.filter(c=>/KO|น็อก/.test(c.type||"")),losses=C.filter(c=>c.res==="L");
  const now=pts[pts.length-1],prev=pts[pts.length-2],prevMax=Math.max(...pts.slice(0,-1).map(p=>p.pw)),chart=pts.length>=3&&hi-lo>=.2;
  const record=chart&&now.pw>prevMax+.05,drop=now.pw<prev.pw-.05;
  const mode=!chart?"delta":record?"rocket":drop||(gain<=0&&!wins.length)?"soft":(r.week%2?"climb":"bricks");
  const nm=id=>G.F[id]?G.F[id].name:"";
  const head=kos.length?whPick("ko",r.week,{n:nm(kos[0].a)}):wins.length?whPick("win",r.week,{n:nm(wins[0].a),w:wins.length}):record?whPick("record",r.week,{}):losses.length?whPick("loss",r.week,{}):gain>=1?whPick("big",r.week,{}):gain>0?whPick("small",r.week,{}):whPick("rest",r.week,{});
  const first=pts[0].pw,pct=first>0?Math.round((now.pw-first)/first*100):0;
  const st=playStreak();const wk=S+":"+G.week,pend=UI.whKey!==wk;if(pend)setTimeout(whPlay,60);
  const ms=(r.ms||[]).filter(m=>!m.id||G.F[m.id]),ach=(r.ach||[]).slice(0,2),achMore=Math.max(0,(r.ach||[]).length-2);
  /* the gold line over the bar tops (CLIMB), in the chart's own 0–100 box */
  const n=pts.length,line=mode==="climb"?`<svg class="wh-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline pathLength="1" points="${pts.map((p,i)=>`${((i+.5)/n*100).toFixed(1)},${100-H(p)}`).join(" ")}"/></svg>`:"";
  const ghost=mode==="rocket"?`<i class="wh-ghost" style="--g:${H({pw:prevMax})}"><small>前の記録</small></i>`:"";
  const deco=mode==="climb"&&pct>0?`<em class="wh-badge">+${pct}%</em><span class="wh-shine"></span>`:mode==="rocket"?`<em class="wh-rib">新記録！</em><span class="wh-shine"></span>`:mode==="bricks"?`<span class="wh-crown"></span><span class="wh-tw" style="--x:-14px;--y:-22px;--dl:0s"></span><span class="wh-tw" style="--x:14px;--y:-28px;--dl:.5s"></span><span class="wh-tw" style="--x:2px;--y:-36px;--dl:.9s"></span>`:"";
  return `<div class="whero m-${mode}${pend?" pend":""}" data-mode="${mode}" data-prev="${H(prev)}"><div class="wh-top"><div class="wh-t"><small>あなたのジムの力</small><b>${head}</b><em>${gain>0?`選手の合計成長 +<b class="whn" data-to="${gain.toFixed(1)}">${gain.toFixed(1)}</b>`:"今週はハードな練習をした選手がいない"}${pct>0&&chart?` · <span class="nw">成長 <b class="whn" data-to="${pct}" data-dec="0">${pct}</b>%</span> ${n-1}週`:""}</em></div>
    <span class="wh-streak${st>1?" hot":""}" title="連続ログイン ${st}日">🔥<b>${st}</b><small>日連続</small></span></div>
   ${!chart?`<div class="wh-delta">ジムの力 <b class="num">${pts[0].pw.toFixed(1)}</b><i>→</i><b class="num now whn" data-from="${pts[0].pw.toFixed(1)}" data-to="${now.pw.toFixed(1)}">${now.pw.toFixed(1)}</b><small>${pts.length>=3?"ジム戦力が何週も横ばい。もっと厳しく鍛えてみよう":"ジム戦力グラフは3週目から表示"}</small></div>`
    :`<div class="wh-chart" style="--n:${n}">${ghost}${line}${pts.map((p,i)=>`<div class="wh-bar${i===n-1?" now":""}" style="--h:${H(p)}%;--d:${i*.06}s"><i>${i===n-1?deco:""}<u class="whv">${p.pw.toFixed(1)}</u></i><small>${i===n-1?"いま":`<span class="wl">第</span>${p.w}`}</small></div>`).join("")}</div>
    <div class="wh-trend"><span>${n-1}週前 <b class="num">${pts[0].pw.toFixed(1)}</b></span><i></i><span>現在 <b class="num goldt">${now.pw.toFixed(1)}</b></span><em class="${now.pw-pts[0].pw>=0?"up":"dn"}">${now.pw-pts[0].pw>=0?"+":""}${(now.pw-pts[0].pw).toFixed(1)}</em></div>`}
   ${ach.length||ms.length?`<div class="whmsl">${ach.map(achCardHTML).join("")}${ms.map(msCardHTML).join("")}${achMore?`<small class="achmore">ほかにも ${achMore}個のメダルを解放 · トロフィールームで見られる</small>`:""}</div>`:msNearHTML()}</div>`;}
/* the show — once per week per report */
function whPlay(){const H=document.querySelector(".modal .whero");if(!H)return;const key=(G.season||1)+":"+G.week;if(UI.whKey===key)return;UI.whKey=key;
  const rm=JUICE_RM(),mode=H.dataset.mode,bars=[...H.querySelectorAll(".wh-bar")],n=bars.length,live=()=>H.isConnected,later=(ms,fn)=>setTimeout(()=>{if(live())fn();},ms);
  const sfx=k=>{if(!rm||/whup|whms|whsoft/.test(k))AU.sfx(k);};
  const count=(el,ms)=>{const to=parseFloat(el.dataset.to),fr=parseFloat(el.dataset.from||"0"),dec=el.dataset.dec!=null?+el.dataset.dec:1;if(isNaN(to))return;if(rm){el.textContent=to.toFixed(dec);return;}
    const T0=performance.now();el.textContent=fr.toFixed(dec);const t=now=>{if(!el.isConnected)return;const k=Math.min(1,(now-T0)/ms),e=1-Math.pow(1-k,3);el.textContent=(fr+(to-fr)*e).toFixed(dec);if(k<1)requestAnimationFrame(t);};requestAnimationFrame(t);};
  H.classList.add("go");let end=700;
  if(mode==="climb"){bars.forEach((b,i)=>later(120+i*90,()=>{b.classList.add("up");sfx("whrise"+i);}));end=120+(n-1)*90+420;
    later(end,()=>{H.classList.add("trace");sfx("whsweep");});end+=720;}
  else if(mode==="bricks"){bars.forEach(b=>{const i=b.querySelector("i");const h=i.getBoundingClientRect().height||parseFloat(getComputedStyle(b).getPropertyValue("--h"));const k=Math.max(1,Math.round(h/10));
      const bl=document.createElement("span");bl.className="wh-blks";bl.innerHTML=Array.from({length:k},()=>"<b></b>").join("");i.prepend(bl);});
    let at=120,c=0;bars.forEach((b,i)=>{const L=[...b.querySelectorAll(".wh-blks b")],per=i===n-1?55:24;L.forEach((x,j)=>{const idx=c++;later(at+j*per,()=>{x.classList.add("in");if(i===n-1||j===L.length-1)sfx("whrise"+Math.min(10,Math.floor(idx/3)));});});at+=L.length*per+(i===n-2?200:40);});
    later(at+80,()=>{H.classList.add("crowned");});later(at+480,()=>sfx("whthud"));end=at+480;}
  else if(mode==="rocket"){bars.slice(0,-1).forEach((b,i)=>later(60+i*40,()=>b.classList.add("up")));const nb=bars[n-1];{const hp=parseFloat(H.dataset.prev)||0,hn=parseFloat(nb.style.getPropertyValue("--h"))||100;nb.style.setProperty("--hold",Math.min(.95,hp/hn).toFixed(3));}
    later(380,()=>{nb.classList.add("hold");});later(620,()=>{nb.classList.add("charge");sfx("whcharge");});
    later(1120,()=>{nb.classList.remove("charge","hold");nb.classList.add("up","blast");sfx("whlaunch");});end=1450;
    later(end,()=>{H.classList.add("shake");sfx("whstamp");});end+=90;}
  else if(mode==="soft"){bars.forEach((b,i)=>later(100+i*70,()=>b.classList.add("up","ease")));end=100+(n-1)*70+500;}
  else end=650;
  H.querySelectorAll(".whn").forEach(el=>count(el,Math.max(500,end-120)));
  later(end,()=>{H.classList.add("burst");sfx(mode==="soft"?"whsoft":"whup");if(navigator.vibrate&&!rm&&mode!=="soft")try{navigator.vibrate(mode==="rocket"?[12,30,18]:18);}catch(e){}});
  const cards=[...H.querySelectorAll(".whms")];cards.forEach((c,k)=>later(end+200+k*320,()=>{c.classList.add("in");sfx("whms");})); /* v1.91.514: sooner, and they no longer hold an empty slot while waiting (Man: "the space waiting for the achievement sits empty") */
  const nr=H.querySelector(".whnear");if(nr)later(end+500,()=>nr.classList.add("in"));
  const fl=H.querySelector(".wh-streak.hot");if(fl)later(end+200+cards.length*320+200,()=>{fl.classList.add("pop");sfx("whflame");});
  later(end+650+cards.length*520+900,()=>{H.classList.add("done");});}


/* ---------- v1.91.512 (Man 19 Dec: "more Muay Thai"): fight posters + weigh-in ----------
   Big fights get a Thai fight poster once, when they are booked (full screen, tap to close, save the picture),
   and a small copy on the pre-fight screen. Ordinary fights get none, so a poster always means "this one matters".
   The weigh-in is atmosphere only: a scale, her weight and the class limit; she always makes weight. */
const POSTER=b=>!!b&&(BIGFIGHT(b)||["semi","tigerfin"].includes(b.tier));
const POSTER_VENUE={semi:"県のお祭りリング",final:"県のお祭りリング",champ:"タイトルマッチのリング",tigerfin:"黄金虎のリング",dream:"夢のリング",lab:"ベクターのテストリング"};
const WCLASS={A:{lb:130,kg:58.97,name:"スーパーフェザー級"},B:{lb:118,kg:53.52,name:"バンタム級"}};
const POSTER_SCALE_PX=pxIcon(["....kkkk....","....kyyk....","..kkkkkkkk..",".kwwwwwwwwk.",".kwkkkkkkwk.",".kwkyyyykwk.",".kwkkkkkkwk.",".kwwwwwwwwk.",".kwwwwwwwwk.",".kkkkkkkkkk.","..kk....kk..","............"],{"k":"#2a2140","w":"#e9e4f5","y":"#ffd34d"});
function posterDue(G){return (G.bookings||[]).find(b=>POSTER(b)&&!b.pst&&G.F[b.a]&&G.F[b.a].camp==="player"&&G.F[b.b]&&b.week>=G.week)||null;}
/* v1.91.512 (Man, with a ONE fight-night poster as the reference): a modern fight-night poster — dark arena, gold light rays,
   both fighters big and half-body as crisp pixel sprites facing each other (red corner left, blue right), ring ropes behind,
   names huge at the bottom with a VS badge, then only weight · rounds, date/time and venue (no undercard, tickets or sponsors) */
function posterCamp(f){return f.camp==="player"?"シリチャイ":f.gymName||(f.lab?"ベクター":f.canon&&f.camp==="rival"?"黄金虎":"");}
function posterSpr(f,cls,w,h){return `<canvas class="ppspr ${cls}" width="${w}" height="${h}" data-sprite="${f.id}" data-mode="guard" data-half="1" data-px="1"${cls==="b"?' data-flip="1"':""} aria-hidden="true"></canvas>`;}
function posterTitle(b){return b.title||(b.tierName)||(TIER[b.tier]&&TIER[b.tier].name)||"大一番";}
function posterHTML(b,big){const me=G.F[b.a],op=G.F[b.b];if(!me||!op)return "";const C=WCLASS[me.div]||WCLASS.A;
  const when=b.week===G.week?"今夜！":`第${b.week}週 · 第${G.season||1}年目`,ttl=esc(posterTitle(b));
  const S=big?[320,400]:[160,200];
  return `<div class="poster ${big?"big":"sm"}" role="img" aria-label="試合ポスター ${ttl} ${esc(me.name)} 対 ${esc(op.name)}">
    <div class="pprays" aria-hidden="true"></div><div class="pprope" aria-hidden="true"><i></i><i></i><i></i></div>
    ${posterSpr(me,"a",S[0],S[1])}${posterSpr(op,"b",S[0],S[1])}<div class="ppfade" aria-hidden="true"></div>
    <div class="pptop">${big?`<small>シリチャイ・プロモーション presents</small>`:""}<span class="pplogo"><i>ムエタイ興行</i><b>${ttl}</b></span></div>
    <div class="ppbot"><div class="ppnames"><b class="ppn a">${esc(me.name)}</b><span class="ppvs">VS</span><b class="ppn b">${esc(op.name)}</b></div>
      <div class="ppcls">${C.lb} ポンド · ${b.rounds||5} ラウンド · メインイベント</div>
      <div class="ppwhen">${when}${big?` · 19時`:""}</div>
      ${big?`<div class="ppven">${POSTER_VENUE[b.tier]||"リング"} · ワイクルー・ラムムエイ · ピー楽団の生演奏</div>`:""}</div></div>`;}
function posterModalHTML(m){const b=(G.bookings||[]).find(x=>x.id===m.bid);if(!b){UI.modal=null;return "";}
  return `<h2 class="sr">試合ポスター</h2>${posterHTML(b,true)}<div class="center endbtns"><button class="btn" data-act="postersave" data-v="${b.id}">画像を保存</button><button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
/* the picture for sharing: background, rays and ropes drawn here; then the live sprite canvases (pixel-crisp) and the text as laid out */
function posterBg(x,W,H){const g=x.createRadialGradient(W/2,H*.4,0,W/2,H*.4,H*.75);g.addColorStop(0,"#7a4a12");g.addColorStop(.45,"#2c1a0c");g.addColorStop(1,"#0c0810");x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.translate(W/2,H*.4);x.fillStyle="rgba(255,205,90,.10)";for(let i=0;i<24;i++){x.rotate(Math.PI/12);x.beginPath();x.moveTo(0,0);x.lineTo(H*1.2,-H*.08);x.lineTo(H*1.2,H*.08);x.closePath();x.fill();}x.restore();
  [["#d11a2a",.47],["#f2ede4",.52],["#1d47b0",.57]].forEach(([c,y])=>{x.fillStyle=c;x.globalAlpha=.55;x.fillRect(0,H*y,W,Math.max(2,H*.009));});x.globalAlpha=1;}
async function posterSave(bid){const el=document.querySelector(".poster.big");if(!el)return;const R=el.getBoundingClientRect(),k=Math.max(2,Math.ceil(1080/R.width)),cv=document.createElement("canvas");cv.width=Math.round(R.width*k);cv.height=Math.round(R.height*k);const x=cv.getContext("2d");x.scale(k,k);
  const pos=e=>{const r=e.getBoundingClientRect();return [r.left-R.left,r.top-R.top,r.width,r.height];};
  posterBg(x,R.width,R.height);
  el.querySelectorAll("canvas.ppspr").forEach(c=>{x.imageSmoothingEnabled=false;const [L,T,w,h]=pos(c);x.drawImage(c,L,T,w,h);});
  const fd=el.querySelector(".ppfade");if(fd){const [L,T,w,h]=pos(fd),g=x.createLinearGradient(0,T,0,T+h);g.addColorStop(0,"rgba(12,8,16,0)");g.addColorStop(.38,"rgba(12,8,16,.9)");g.addColorStop(.6,"rgba(12,8,16,.98)");g.addColorStop(1,"rgba(12,8,16,.98)");x.fillStyle=g;x.fillRect(L,T,w,h);}
  const paint=e=>{const cs=getComputedStyle(e);if(cs.backgroundColor&&cs.backgroundColor!=="rgba(0, 0, 0, 0)"){const [L,T,w,h]=pos(e);x.fillStyle=cs.backgroundColor;x.fillRect(L,T,w,h);}
    for(const n of e.childNodes){if(n.nodeType===1)paint(n);else if(n.nodeType===3&&n.textContent.trim()){const rg=document.createRange();rg.selectNodeContents(n);const tr=rg.getBoundingClientRect(),tx=n.textContent.trim();
      x.font=`${cs.fontStyle==="italic"?"italic ":""}${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;x.textBaseline="middle";x.textAlign="left";const X0=tr.left-R.left,Y0=tr.top-R.top+tr.height/2;
      if(cs.textShadow&&cs.textShadow!=="none"){x.lineWidth=Math.max(2,parseFloat(cs.fontSize)*.18);x.strokeStyle="#0c0810";x.lineJoin="round";x.strokeText(tx,X0,Y0);}
      x.fillStyle=cs.color;x.fillText(tx,X0,Y0);}}};
  paint(el.querySelector(".pptop"));paint(el.querySelector(".ppbot"));x.strokeStyle="#ffd34d";x.lineWidth=3;x.strokeRect(1.5,1.5,R.width-3,R.height-3);
  cv.toBlob(async bl=>{if(!bl)return;const file=new File([bl],"muaythaimoe_poster.png",{type:"image/png"});
    try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Muay Thai Moe"});return;}}catch(e){if(e&&e.name==="AbortError")return;}
    const u=URL.createObjectURL(bl),a=document.createElement("a");a.href=u;a.download="muaythaimoe_poster.png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast("ポスターを保存しました");},"image/png");
  try{const b=(G.bookings||[]).find(z=>z.id===bid);window.MTM_STATS&&MTM_STATS.track("poster_save",{tier:b&&b.tier});}catch(e){}}
/* weigh-in: a stable weight per fighter just under her class limit (Mali 49 kg per the design pack) */
function weighKg(f,c){const C=WCLASS[f.div]||c||WCLASS.A;if(f.id==="mali")return 49.0;let h=0;for(const c of String(f.id))h=(h*31+c.charCodeAt(0))%997;return Math.round((C.kg-.3-(h%12)/10)*10)/10;}
const WEIGH_LINE=["楽々パス、ご飯を食べてこい","リミットぴったり、もう汗を出さなくていい","今夜はムーガタ禁止だ","体が軽い、足が速く動くぞ"];
function weighHTML(b){if(!POSTER(b))return "";const me=G.F[b.a],op=G.F[b.b],C=WCLASS[me.div]||WCLASS.A;
  return `<div class="weigh px">${POSTER_SCALE_PX}<span><b>計量パス</b> · ${C.lb} ポンド (${C.kg.toFixed(1)} kg)<small>${esc(me.name)} ${weighKg(me).toFixed(1)} kg · ${esc(op.name)} ${weighKg(op,C).toFixed(1)} kg · ${coachNm()}: ${WEIGH_LINE[(b.week+(G.season||1))%WEIGH_LINE.length]}</small></span></div>`;}
