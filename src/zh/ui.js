// ================= MUAY THAI MOE v1.3 — UI =================
const VERSION="1.91.633";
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
const QCOACH_NAME="莲雾",qCoachOn=()=>typeof casualOn==="function"&&typeof G!=="undefined"&&casualOn(G),coachNm=()=>qCoachOn()?QCOACH_NAME:"丹师傅";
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
function art2Hint(id,o){const C=CARDS[id];if(C.g||C.lg||C.g4)return "把卡牌升到Lv.3";const left=ART2_WK-(absWeek(G)-(o.wk??0));return `还差 ${Math.max(1,left)} 周`;}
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
  d.innerHTML=`<div class="px"><h3>游戏已在另一个窗口打开</h3><p>最新存档在那个窗口。本页已停止保存，以免覆盖新存档</p><div class="ctrl"><button class="btn primary" type="button" data-tab="load">读取最新存档</button><button class="btn" type="button" data-tab="here">改在本页玩</button></div></div>`;
  d.addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;e.stopPropagation();if(b.dataset.tab==="load")location.reload();else{tabClaim(UI.slot);save();}});document.body.appendChild(d);}
try{addEventListener("storage",e=>{if(typeof G!=="undefined"&&G&&UI.slot&&tabSlot===UI.slot&&e.key===tabKey(UI.slot)&&e.newValue&&e.newValue!==TAB_ID)tabWarn(true);});}catch(e){}
function saveFailed(){if(Date.now()-saveWarnAt<60000)return;saveWarnAt=Date.now();toast("保存失败，浏览器的存储空间已满 · 请先到设置里把存档备份成文件");try{render();}catch(e){}}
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
  (async()=>{try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;if(dl){await dl.save({filename:fn,data});toast("存档已导出");return;}}catch(e){if(e&&e.code==="declined")return;}
    try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download=fn;document.body.appendChild(a);a.click();a.remove();toast("存档已导出");}catch(e){toast("导出失败");}})();}
function importSave(file){const r=new FileReader();r.onload=()=>{try{let s=JSON.parse(r.result);if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);const i=UI.slot||1;fixSave(s);G=s;UI.slot=i;tabClaim(i);save();UI.modal=null;UI.title=null;UI.tab="home";AU.startMusic("hub");render();toast(`已把存档导入栏位 ${i} `);}catch(e){toast("存档文件不正确");}};r.readAsText(file);}
function loadSlot(i){try{const s=localStorage.getItem(slotKey(i));return s?(typeof I18N_FIX==="function"?I18N_FIX(JSON.parse(s)):JSON.parse(s)):null;}catch(e){return null;}}
function loadSave(){for(let i=1;i<=SLOTS;i++){if(loadSlot(i))return loadSlot(i);}return null;}
function clearSave(i=UI.slot){try{if(i)localStorage.removeItem(slotKey(i));}catch(e){}}
function slotInfo(s){if(!s)return "空";const d=s.savedAt?new Date(s.savedAt):null;
  return `${esc(s.player.name)} · 第${Math.min(s.week,52)}周 · ${fmt(s.cash)} · 拳馆 Lv.${campLevel(s)}${d?` · ${d.toLocaleDateString("th-TH",{day:"numeric",month:"short"})} ${d.toLocaleTimeString("th-TH",{hour:"2-digit",minute:"2-digit"})}`:""}`;}
/* v1.91.520 (Man): one save = one card = one big button; deleting is a separate mode so it can't be hit by accident */
function slotsHTML(mode){const rows=[],load=mode==="load",dm=load&&UI.slotDel;for(let i=1;i<=SLOTS;i++){const s=loadSlot(i),bk=!s&&load?bakInfo(i):null,d=s&&s.savedAt?new Date(s.savedAt):null;
    const act=load?(s?(dm?"askdelslot":"loadslot"):bk?"bakslot":""):"pickslot",lab=load?(s?(dm?"删除":"读取"):bk?"恢复":""):s?"覆盖":"选择";
    const info=s?`<b>${esc(s.player.name)} <em>第${Math.min(s.week,52)}周</em></b><span class="sl-m"><i class="goldt">${fmt(s.cash)}</i><i>拳馆 Lv.${campLevel(s)}</i></span>${d?`<small>${d.toLocaleDateString(CUR_LANG==="en"?"en-GB":CUR_LANG==="ja"?"ja-JP":CUR_LANG==="zh"?"zh-CN":"th-TH",{day:"numeric",month:"short"})} ${d.toLocaleTimeString("th-TH",{hour:"2-digit",minute:"2-digit"})}</small>`:""}`:`<b>空</b>${bk?`<small>有旧存档：第${bk.week}周 (v${esc(String(bk.ver))}）可以恢复</small>`:""}`;
    rows.push(`<button class="slot ${s?"":"empty"}${dm?" del":""}" ${act?`data-act="${act}" data-v="${i}"`:"disabled"}><span class="sl-i">${i}</span><span class="sl-t">${info}</span>${lab?`<span class="sl-go ${load&&!dm?"":s?"warn":""}">${lab}</span>`:""}</button>`);}
  const del=UI.delSlot?`<div class="confirm px"><b>删除存档栏位 ${UI.delSlot}？</b><p class="meta">删除后无法恢复</p><div class="mfoot"><button class="btn ghost" data-act="canceldel">取消</button><button class="btn primary" data-act="delslot">删除</button></div></div>`:"";
  const ow=UI.owSlot?`<div class="confirm px"><b>覆盖存档栏位 ${UI.owSlot}？</b><p class="meta">这个栏位里原来的游戏会消失</p><div class="mfoot"><button class="btn ghost" data-act="cancelow">取消</button><button class="btn primary" data-act="confirmow">在这个栏位开始新游戏</button></div></div>`:"";
  return `<h2>${mode==="load"?"读取游戏":"请选择新游戏的存档栏位"}</h2><div class="slots">${rows.join("")}</div>${del}${ow}${load&&!UI.delSlot?`<div class="slfoot"><a class="btn ghost" href="./rescue-save.html">转移存档码</a>${loadSave()?`<button class="btn ghost" data-act="slotdel">${dm?"取消":"删除存档"}</button>`:""}</div>`:""}`;}

// ---------- small components ----------
function faceImg(f,cls=""){if(typeof G!=="undefined"&&G&&f&&f.id&&typeof isMonoT==="function"&&isMonoT(G,G.F[f.id]||f))cls+=" monoav";return f.canon||f.id==="pailin"||(f.id==="prod_B"&&typeof casualOn==="function"&&casualOn(G))||REGIONAL_IDS.includes(f.id)?`<img class="face ${cls}" style="--c:${f.color}" src="${faceSrc(f.id,"happy")}" alt="${esc(f.name)}">`:
  `<canvas class="face npcface ${cls}" width="96" height="96" data-sprite="${f.id}" data-mode="guard" style="--c:${f.color}" aria-label="${esc(f.name)}"></canvas>`;}
// v1.86: heart level — one heart, the level number, a gauge to the next level
function hearts(b,f){f=f||{bond:b};const H=heartLv(f),cap=!H.max&&!!(G&&f.id&&heartCapped(G,f)),pct=H.max||cap?100:Math.round(H.into/H.need*100),left=Math.max(0,Math.ceil((H.need-H.into)*2)/2);
  return `<span class="hearts hlv${cap?" hcap":""}${G&&f.id&&typeof isMonoT==="function"&&isMonoT(G,f)?" hmono":""}" title="亲密度 ${Math.round(H.total)} · ${H.max?"最大":cap?`本章的爱心已满（最高 Lv.${heartCapLv(G)})`:`还差 ${left} 到 Lv.${H.lv+1}`}"><i class="hp" style="--p:1"></i><b class="hlvn">Lv.${H.lv}</b><i class="hgauge"><i style="width:${pct}%"></i></i><small class="${G&&f.id&&relIsStatus(G,f)?"hstat":""}">${G&&f.id?relLabel(G,f,H.lv,true):heartTier(H.lv)}</small></span>`;}
function bar(label,v,color,txt){return `<div class="bar"><span>${label}</span><i style="--v:${clamp(v,0,100)}%;--bc:${color}"></i><b class="num">${txt??Math.round(v)}</b></div>`;}
function mini(v,color){return `<i class="mini" style="--v:${clamp(v,0,100)}%;--bc:${color}"></i>`;}
/* v1.88: an opponent shows her strength level, coloured against our best fighter in her division (red = stronger) */
function lvTone(f){if(!G||!f||f.camp==="player")return null;const I=lvInfo(f);if(I.rate==null)return null;
  return I.me?verdictOf(I.rate,I.me,f):null;}
function xpBar(f){if(f.camp!=="player"&&!f.canon){const t=lvTone(f);return `<div class="xp"><span class="lv${t?" lt-"+t.c:""}">Lv.${lvOf(f)}</span>${t?`<span class="pill ${t.c}">${t.t}</span>`:""}</div>`;}const need=xpNeed(f.lvl);return `<div class="xp"><span class="lv">Lv.${f.lvl}</span><i style="--v:${f.lvl>=MAX_LV?100:clamp(f.xp/need*100,0,100)}%"></i><span class="num dim">${f.lvl>=MAX_LV?"MAX":`${Math.round(f.xp)}/${need}`}</span>${f.sp>0&&f.camp==="player"?`<button class="spchip" data-act="ptab" data-v="skill">★ ${f.sp} 技能点</button>`:""}</div>`;}
function formHTML(f){return `<span class="form">${f.form.map(r=>`<i class="${r}">${r==="W"?"胜":r==="L"?"负":"平"}</i>`).join("")||'<span class="dim">—</span>'}</span>`;}
/* v1.91.578: a province champion is drawn fresh for every trip and showed 0-0-0. A made-up past is shown with her real bouts on top; only for show, the numbers the fight reads stay hers */
const rec=f=>{const h=f.rg&&f.camp==="quest"&&f.id&&f.id.startsWith("rg_")?stableHash(f.rg+"|"+f.name+"|rec")>>>0:0,b=h?[21+h%14,3+(h>>>5)%6,(h>>>9)%3]:[0,0,0];return `${f.rec.w+b[0]}-${f.rec.l+b[1]}-${f.rec.d+b[2]}`;};
/* v1.91.514 (Man: "it's hard to find my fighters' win/loss record — it matters a lot in Muay Thai"): the record shown big on the profile and small on every fighter chip */
const recKO=f=>{try{return ((G.ms&&G.ms.f&&G.ms.f[f.id])||{}).kos||0;}catch(e){return 0;}};
const recChip=f=>{const r=f.rec||{w:0,l:0,d:0};return `<span class="frec" title="胜 ${r.w} · 负 ${r.l} · 平 ${r.d}"><b class="w">${r.w}</b>-<b class="l">${r.l}</b>${r.d?`-<b>${r.d}</b>`:""}</span>`;};
const recStrip=f=>{const r=f.rec||{w:0,l:0,d:0},n=r.w+r.l+r.d,ko=f.camp==="player"?recKO(f):null,pct=n?Math.round(r.w/n*100):0;
  /* v1.91.514 (Man: "don't let the record wreck the old layout"): one line in the header's own meta style, no boxes */
  return `<div class="frecs meta">胜 <b class="w">${r.w}</b> · 负 <b class="l">${r.l}</b> · 平 <b>${r.d}</b>${ko?` · KO胜 <b class="k">${ko}</b>`:""}${n?` · 胜 ${pct}%`:""}${(f.wst||0)>=2?` · <b class="hot">连胜 ${f.wst}</b>`:""}</div>`;};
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
const LOAD_TIPS=["比赛前做克制训练，当天对手的拿手招就更难打中我们","“韧性”＝耐力＋抗打。越高，后几个回合越不容易没力","先看对手的比赛录像，就知道该做哪种克制训练","每位选手都有两种潜能，可以在技能页切换",
  "重复的卡可以拿来强化，也可以在卡牌页分解成星屑","用今年幸运色的装饰，拳馆美化比赛会加分","亲密度♥Lv.7会解锁专属决胜技",
  "疲劳超过70的选手训练时容易受伤，偶尔也让她休息吧","点日历上的格子，可以看生日和节日"];
function saveArt(){const S=new Set(),add=u=>{if(u)S.add(u);};
  /* only what the camp screen shows first: faces, the camp sprites of girls in the camp, the gym and the camp */
  add(`${ASSET}coach_face.webp`);add(ASSET+gymBg());add(`${ASSET}bg_camp.webp`);
  /* v1.92: the sprite camp this save shows (house, dorm, decor, sky) and Kru Daeng, so the camp opens already drawn */
  try{if(typeof campArtPlan==="function")campArtFiles(campArtPlan(G),campMood(G)).forEach(n=>add(`${ASSET}camp/${n}.webp`));add(`${ASSET}coach_daeng_sheet.webp`);}catch(e){}
  for(const id of CANON_IDS){const f=G.F[id];if(!f||!(f.camp==="player"||f.met))continue;add(`${ASSET}${id}_happy_face.webp`);add(faceSrc(id,"happy","casual"));if(f.camp==="player")add(`${ASSET}${id}_sheet.webp`);}
  return [...S];}
function loadScrHTML(){const L=UI.loadScr,pc=L.total?Math.round(L.n/L.total*100):100;
  const lg=WARMED[`${ASSET}logo.webp`]||IMGS["logo.webp"];return `<div class="ldscr"><div class="ldbox">${lg&&lg.complete&&lg.naturalWidth?`<img src="${ASSET}logo.webp" alt="Muay Thai Moe">`:`<h2>MUAY THAI MOE</h2>`}<div class="ldbar"><i style="width:${pc}%"></i></div><p class="ldn">${L.scene?"正在加载场景…":"正在准备拳馆…"} <span>${L.n}/${L.total}</span></p><p class="ldtip">💡 ${esc(L.tip)}</p></div></div>`;}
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
  {sel:".hud .stats",t:"这里是<b>现金</b>，花光了拳馆就关门！<b>名望</b>在拳馆画面下方。第一个目标：第20周前打进<b>区赛四强</b>"},
  {sel:".guide",t:"把<b>丹师傅</b>的清单一件件做完吧"},
  {sel:".endweek",t:"做完就按<b>结束本周</b>。第一周有<b>庙会表演赛</b>等着你，上吧！"}];
function spotPaint(){document.querySelectorAll(".spot-ov").forEach(e=>e.remove());if(UI.spot==null||!G||UI.scene||UI.fight||UI.modal||!document.querySelector(".hud"))return;
  const st=SPOT[UI.spot];if(!st){UI.spot=null;G.seen.spot=true;save();return;}const el=document.querySelector(st.sel);if(!el){UI.spot++;spotPaint();return;}
  const main=document.querySelector("main");if(main&&main.contains(el)){const r0=el.getBoundingClientRect(),m0=main.getBoundingClientRect();if(r0.bottom>innerHeight-150||r0.top<m0.top)main.scrollTop+=r0.top-m0.top-60;}
  const r=el.getBoundingClientRect(),pad=6,ov=document.createElement("div");ov.className="spot-ov";
  const below=r.top+r.height/2<innerHeight/2;
  ov.innerHTML=`<div class="spot-hole" style="left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px"></div>
   <div class="spot-box px" style="${below?`top:${Math.min(innerHeight-190,r.bottom+pad+12)}px`:`bottom:${Math.min(innerHeight-190,innerHeight-r.top+pad+12)}px`}">
    <div class="spot-ic" aria-hidden="true"></div><p>${st.t}</p>
    <div class="spot-ft"><span class="meta">${UI.spot+1}/${SPOT.length}</span><button class="btn sm ghost" data-act="spotskip">跳过</button><button class="btn sm primary" data-act="spotnext">${UI.spot===SPOT.length-1?"开始！":"下一步 ▸"}</button></div></div>`;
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
  return `<div class="inapp px" role="note"><b>🎮 用${k==="fb_ios"?" Safari":k==="line"?"浏览器":" Chrome"}打开会更流畅，存档也不会丢</b>
   ${go?`<a class="btn sm gold" href="${go}" onclick="try{MTM_STATS.track('inapp_open',{k:'${k}'})}catch(e){}">马上打开</a>`:`<small>点右上角的 <b>⋯</b>，选择<b>“在浏览器中打开”</b></small>`}
   <button class="inx" data-act="iaclose" aria-label="关闭">✕</button></div>`;}
/* v1.91.578: a first visit goes straight into the story, so the menu with the demo was never seen — the way into it stands on the first page too, for people without a camp */
const taTry=sv=>!sv&&(REGION_LIVE||/regiondev/.test((typeof location!=="undefined"&&location.hash)||""))?/* the same test as trialOn(); trial.js is not read yet when the first page is drawn */`<button class="ttry px" data-act="titletry"><b>${"试玩四地区之战"}</b><i>NEW</i></button>`:"";
function titleHTML(){const sv=loadSave();
  return `<div class="title ${UI.title==="tap"?"t-tap":"t-menu"}" ${UI.title==="tap"?'data-act="tapstart"':""}>
   <picture class="tart" aria-hidden="true"><source media="(orientation:portrait)" srcset="${ASSET}poster_m.webp"><img src="${ASSET}poster_d.webp" alt=""></picture>
   <div class="tshade" aria-hidden="true"></div>
   <div class="sparks" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${(i*0.7)%6}s;--s:${6+(i*13)%7}s"></i>`).join("")}</div>
   <div class="tfront"><h1 class="tlogo"><img src="${ASSET}logo.webp" alt="Muay Thai Moe — The Women's Muay Thai Management Simulator"></h1>
   <div class="tmid">${UI.title==="tap"?`<button class="tapstart" data-act="tapstart">TAP TO START</button><p class="tsub">点击开始游戏</p><p class="ttag">女子泰拳馆经营游戏 · 培养选手 · 登上拳台<br><b>网页免费玩，不用注册</b></p>${taTry(sv)}${typeof onlineLineHTML==="function"?onlineLineHTML():""}`:
   `<nav class="tmenu" aria-label="主菜单">${typeof twHTML==="function"?twHTML(sv):""}
     <div class="tm-row tm-row2"><button class="tm-sub" data-act="settings">${typeof PXI_GEAR!=="undefined"?PXI_GEAR:""}<span>设置</span></button>${typeof hofBtnHTML==="function"?hofBtnHTML(1):""}</div>${TEST_HOST?`<button class="tm-test" data-act="testsave">${UI.tsAsk?"再点一次读取（会覆盖栏位3）":"用测试存档游玩"}</button>`:""}</nav>${typeof onlineLineHTML==="function"?onlineLineHTML():""}`}</div></div>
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
  el.innerHTML=`<video muted playsinline preload="auto" disablepictureinpicture></video><video muted playsinline preload="auto" disablepictureinpicture poster="${clip(0,"_0.webp")}" src="${clip(0,".mp4")}"></video><div class="ta-front"><span class="tapstart ta-tap">TAP TO START</span><p class="tsub">点击开始游戏</p></div>`;
  {const t=taTry(loadSave());if(t)el.querySelector(".ta-front").insertAdjacentHTML("beforeend",t);}document.body.appendChild(el);ATTRACT.el=el;
  /* v1.91.360 (Man): pixel speaker button — browsers allow no sound before the first tap, so this one turns the title music on without starting the game */
  const sb=document.createElement("button");sb.className="ta-snd px";sb.type="button";sb.setAttribute("aria-label","音乐：开");sb.innerHTML=TA_SND(false);document.body.appendChild(sb);ATTRACT.snd=sb;
  sb.addEventListener("pointerdown",e=>e.stopPropagation());
  sb.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();ATTRACT.on=!ATTRACT.on;
    if(ATTRACT.on){if(!SETTINGS.music)SETTINGS.music=true;AU.resume();AU.startMusic("title");}else AU.stopMusic();
    sb.innerHTML=TA_SND(ATTRACT.on);sb.setAttribute("aria-label",ATTRACT.on?"音乐：关":"音乐：开");sb.classList.toggle("on",ATTRACT.on);});
  /* try the music at once — most browsers refuse sound before the first tap (then the button stays off); a browser that allows it (Chrome for a returning visitor) plays it straight away */
  const setOn=()=>{ATTRACT.on=true;sb.innerHTML=TA_SND(true);sb.setAttribute("aria-label","音乐：关");sb.classList.add("on");};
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
    <div class="ti-cut" style="--c:${fa.color||"#d23246"}"><div class="ti-band"><div class="ti-txt"><b>${mv.def}</b><small>决胜技 · ${fa.name}</small></div></div><div class="ti-pix" style="background-image:url(${pics[0].src})"></div></div>
    <div class="ti-flash"></div><span class="ti-skip">点击跳过 ▸</span>`;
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
  if(fsCan())return `<label class="set"><span><b>全屏</b><small>隐藏浏览器工具栏</small></span><input type="checkbox" data-act="fullscreen" ${fsOn()?"checked":""}></label>`;
  return `<details class="set setd"><summary><b>在iPhone上全屏</b></summary><small>点分享按钮，选“添加到主屏幕”· Safari里的存档不会带过去，请先导出，再从新图标导入</small></details>`;}
if(typeof document!=="undefined")["fullscreenchange","webkitfullscreenchange"].forEach(ev=>document.addEventListener(ev,()=>{if(UI.modal&&UI.modal.type==="settings")render();}));
/* v1.91.212 (Man: settings were too busy to find anything) — grouped into sections; saves and "other" fold away */
function settingsHTML(){const t=(k,label,desc)=>`<label class="set"><span><b>${label}</b><small>${desc}</small></span><input type="checkbox" data-act="setopt" data-k="${k}" ${SETTINGS[k]?"checked":""}></label>`;
  const tg=(k,label)=>`<label class="settog"><input type="checkbox" data-act="setopt" data-k="${k}" ${SETTINGS[k]?"checked":""}><span>${label}</span></label>`;
  /* v1.91.611 (Man, 30 Dec: "have another go at Settings, share the parts out so it is pleasant to use; the friend code should stand out"): one screen with nothing folded — the friend code, the guide, sound and language —
     and six picture keys below; each opens its own short page (UI.setP) with a way back */
  /* v1.91.464 (Man: "tidy Settings so it's easy to use"): guide first, then what people change most (sound, screen, language),
     then play options, character/camp, code & community, and saves/other folded at the bottom */
  const guide=`<button class="set setguide" data-act="guide"><span class="setguide-ic">${BOOK_PX}</span><span><b>游戏指南</b><small>玩法 · 风格相克 · 名词解释</small></span><span class="setguide-go">›</span></button>`;
  const screen=`<div class="set"><span><b>语言</b></span>${langSwitch()}</div>${fsHTML()}`;
  const code=`${G?`<div class="set"><span><b>输入兑换码</b><small>Discord 的活动码，或朋友的邀请码</small></span><span class="obtns redeem"><input id="redeemcode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="兑换码" aria-label="兑换码"><button class="btn sm primary" data-act="redeem">使用</button></span></div>${typeof codeContentHTML==="function"?codeContentHTML():""}`:""}${typeof cgOn==="function"&&cgOn()?`<div class="set"><span><b>每日礼物</b><small>看每天能拿到什么</small></span><button class="btn sm" data-act="dgift">查看</button></div>`:""}`;
  const comm=`${commHTML()}${typeof onlineFbHTML==="function"?onlineFbHTML():""}`;
  const sound=`<div class="setsnd">${tg("music","🎵 音乐")}${tg("sfx","🔊 音效")}</div>`;
  const play=t("coach","丹师傅的建议","在拳馆、比赛报价和回合之间，由师傅带着你")+t("askEnd","结束本周前确认","提醒你这周还有事没做完")+t("quick","快速模式","跳过每周结束时的训练画面，直接看结果")+(typeof xmasOn==="function"&&xmasOn()?t("snow","下雪","圣诞活动期间会飘小雪")+t("xcamp","圣诞版拳馆","活动期间，拳馆会挂上圣诞灯和花环"):"");
  const look=`${G&&G.avatar?`<div class="set setav"><span class="setav-pic"><canvas width="48" height="64" data-chibi="player" aria-hidden="true"></canvas></span><span><b>你的角色</b><small>${esc(G.player.name)} · 名字、外貌和衣服随时可以改</small></span><button class="btn sm" data-act="avedit">编辑角色</button></div>${t("mgrShow","在对话场景里显示自己","轮到你说话时，你的动漫立绘会和女孩们站在一起 · 不想看到自己就关掉")}`:""}${G?`<div class="set"><span><b>拳馆展示卡</b><small>把拳馆存成贴纸，贴到动态里</small></span><button class="btn sm gold" data-act="showcase">打开</button></div>`:""}${t("classicCamp","经典拳馆画面","用以前的像素画显示拳馆 · 关掉就是有天空、雨和夜晚的新版画面")}`;
  const saves=`${!G&&(loadSave()||[1,2,3].some(i=>bakInfo(i)))?`<div class="set danger"><span><b>管理存档栏位</b><small>查看、读取或删除各个栏位</small></span><button class="btn sm" data-act="openload">打开</button></div>`:""}${G?`<p class="meta">正在使用存档栏位 ${UI.slot} · 每有进展都会自动保存${CLOUD.ready?" · 已备份到云端":" · 尚未连接云端（只存在这个浏览器里）"}</p>
   ${G&&UI.slot&&bakInfo(UI.slot)?`<div class="set"><span><b>更新前的存档</b><small>游戏更新时保留的 · v${esc(String(bakInfo(UI.slot).ver))} 第${bakInfo(UI.slot).week}周</small></span><button class="btn sm" data-act="bakrestore">恢复</button></div>`:""}
   <div class="set"><span><b>把存档备份成文件</b><small>文件自己保管，换手机或浏览器时可以导入</small></span><span class="obtns"><button class="btn sm" data-act="exportsave">导出</button><label class="btn sm">导入<input type="file" accept=".json,application/json" data-act="importsave" hidden></label></span></div>`:`<div class="set"><span><b>从文件导入存档</b><small>导出过的文件会放进栏位1</small></span><label class="btn sm">导入<input type="file" accept=".json,application/json" data-act="importsave" hidden></label></div>`}
   <div class="set"><span><b>转移存档码</b><small>在 Facebook 和 Safari 之间搬存档</small></span><a class="btn sm" href="./rescue-save.html">转移存档码</a></div>`;
  const etc=t("analytics","发送游玩数据（匿名）","帮团队了解大家玩到哪里、哪里好玩 · 不收集姓名、存档或个人资料"),pic=k=>typeof PIC==="function"?PIC(k):"";
  const P=[["play","游玩","v_glove",`${play}<!--diff-->`],["look","角色和拳馆","cam",look],["code","兑换码和活动","sp_ticket",G?code:""],["comm","社区","p_phone",comm],["save","存档","sp_chest",saves],["etc","其他","tape",etc]].filter(x=>x[3]),cur=P.find(x=>x[0]===UI.setP);
  if(cur)return `<div class="setback"><button class="btn sm" data-act="setpage" aria-label="返回设置">‹</button><h2>${cur[1]}</h2></div><div class="sets setpage">${cur[3]}</div>`;
  return `<h2>设置</h2>${typeof inviteRowHTML==="function"?inviteRowHTML():""}<div class="sets setguidewrap">${guide}${typeof wrRow==="function"?wrRow():""}</div><div class="sets">${sound+screen}</div><div class="settiles">${P.map(([k,n,i])=>`<button data-act="setpage" data-v="${k}">${pic(i)}<b>${n}</b></button>`).join("")}</div>
   <p class="meta">Muay Thai Moe v${VERSION}</p>`;}
const GLOSS=[["状态","比赛当天的身体状况。越高越能全力发挥，疲劳和受伤会让它下降"],["疲劳","训练会累积，超过70容易受伤。休息、恢复室和厨房能减轻"],
 ["士气","越高打得越准。赢比赛、约会、做功德会上升，输了或练得太狠会下降"],["亲密度","你和她的感情。会解锁特别场景，到60解锁决胜技，也更容易进入爆气模式"],
 ["信任","她有多相信你的指令。越高，回合之间的指令越有效（命中率最多+4%）。到60后，输了士气也不会掉太多，还会影响告白场景 · 做功德、拜师舞、别把人练垮、拳馆不欠债，都会提升"],["名望","拳馆的知名度。越高，来学拳的人越多"],
 ["技能点","每次升级获得。用来强化她流派的古泰拳招式和潜能（Lv.1–10 · 每级5点）"],["克制训练","看过对手录像后，在比赛前一周练习破解对手拿手招的项目。当天对手的拿手招更难打中，我们也更容易看穿她的动作"],
 ["体力（比赛中的金色条）","比赛中的体力＝100＋耐力超过15的部分×2（最多140）· 用技能会消耗体力，越高级消耗越多（攻击 8/11/14 · 防守 5/7/9 · 恢复不消耗）。体力不够就按不了 · 每回合最多用1次技能，用过的技能要休息1回合 · 回合之间会自然恢复，按摩小游戏能恢复更多（全对+20 · 3题对2题+10）"],
 ["爆气模式","挨了重击，或比分到了某个差距，选手有机会短时间“杀红眼”，更容易打出反击和暴击。每场最多1次"],["拜师舞","首次登台、对上主要角色或重要比赛前的仪式。可以选舞步，每种效果不同"]];

// ---------- creator (manager look) ----------
/* v1.91.68 (Man): random Thai nicknames for the manager (none clash with the girls) and dice per section */
const MGR_NAMES={m:["通","普姆","艾克","波斯","康","奥","侬","邦","特","谭","派","詹姆"],f:["星","敏","普蕾","珀兰","小雨","香米","凯姆","蜜糖","棉花","贝儿","珍","普蕾儿"]};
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
  const T={base:F("性别（影响台词）",seg("gender",[["m","男"],["f","女"]]))+F("难度",seg("diff",[["easy","轻松"],["normal","普通"],["hard","困难"]]))+`<p class="meta">${{easy:"轻松：对手成长慢，收入多，受伤少，不会破产。适合想看剧情的人",normal:"设计时的标准平衡",hard:"珀洛伊和珐更强，技能更猛，钱也更紧"}[c.diff||"normal"]}</p>`,
   face:F("发型",seg("hairStyle",O.hairStyle))+F("发色",sw("hair",O.hair))+`<div class="two">${F("肤色",sw("skin",O.mskin))}${F("瞳色",sw("eyes",O.eyes))}</div>`,
   wear:F("服装",seg("outfit",[["tee","T恤"],["polo","Polo衫"],["suit","西装"],["hoodie","连帽衫"]].concat(loyGoldOn()?[["thai","泰式传统装"]]:[]))+sw("outfitColor",O.cloth))+F("裤子",seg("pants",[["long","长裤"],["shorts","短裤"]])+sw("pantsColor",["#1f1f24","#2c3e6b","#5a4a3a","#8a8f99","#e8dcc0"])),
   acc:F("帽子",seg("hat",[["none","无"],["cap","鸭舌帽"],["bucket","渔夫帽"]].concat(loyGoldOn()?[["krathong","水灯"]]:[]).concat(typeof xmasRew==="function"&&xmasRew("hat")?[["santa","圣诞帽"]]:[])))+(c.hat!=="none"&&c.hat!=="krathong"&&c.hat!=="santa"?F("帽子颜色",sw("hatColor",O.cloth)):"")+F("眼镜",seg("glasses",[["none","无"],["glasses","近视眼镜"],["sun","墨镜"]]))};
  if(c.edit)T.base=F("性别（影响台词）",seg("gender",[["m","男"],["f","女"]]));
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
  const CAT=[["top","上衣",oi(c.outfit&&CQ_PX[c.outfit]?c.outfit:"tee")],["pants","裤子",cqIcon(c.pants==="shorts"?"shorts":"long",pc)],["hat","帽子",cqIcon("cap",hc)],["glasses","眼镜",cqIcon(c.glasses==="sun"?"sun":"glasses")],["hair","头发 · 脸",cqIcon("hair","#000",{h:c.hair||"#5a3a2a",s:c.skin||"#eec1a0"})]];
  const k=CAT.some(x=>x[0]===c.qtab)?c.qtab:"top",capC=c.hat&&c.hat!=="none"&&c.hat!=="krathong"&&c.hat!=="santa";
  const P={top:tiles("outfit",[["tee","T恤",oi("tee")],["polo","Polo衫",oi("polo")],["suit","西装",oi("suit")],["hoodie","连帽衫",oi("hoodie")]].concat(lg?[["thai","泰式传统装",oi("thai")]]:[]))+sub("上衣颜色")+sw("outfitColor",O.cloth,"上衣颜色"),
   pants:tiles("pants",[["long","长裤",cqIcon("long",pc)],["shorts","短裤",cqIcon("shorts",pc)]])+sub("裤子颜色")+sw("pantsColor",["#1f1f24","#2c3e6b","#5a4a3a","#8a8f99","#e8dcc0"],"裤子颜色"),
   hat:tiles("hat",[["none","无",cqIcon("none")],["cap","鸭舌帽",cqIcon("cap",hc)],["bucket","渔夫帽",cqIcon("bucket",hc)]].concat(lg?[["krathong","水灯",cqIcon("krathong")]]:[]).concat(xs?[["santa","圣诞帽",cqIcon("santa")]]:[]))+(capC?sub("帽子颜色")+sw("hatColor",O.cloth,"帽子颜色"):""),
   glasses:tiles("glasses",[["none","无",cqIcon("none")],["glasses","近视眼镜",cqIcon("glasses")],["sun","墨镜",cqIcon("sun")]]),
   hair:sub("发型")+tiles("hairStyle",O.hairStyle)+sub("发色")+sw("hair",O.hair,"发色")+sub("肤色")+sw("skin",O.mskin,"肤色")+sub("瞳色")+sw("eyes",O.eyes,"瞳色")};
  return `<div class="cq"><div class="seg cq-tabs" role="tablist" aria-label="服装种类">${CAT.map(([v,t,i])=>`<button role="tab" data-act="cqtab" data-v="${v}" aria-selected="${k===v}" aria-pressed="${k===v}"><i>${i}</i><span>${t}</span></button>`).join("")}</div><div class="px cq-panel" role="tabpanel">${P[k]}</div></div>`;}
/* v1.91.68 (prototype): the manager's expressions (anime portrait) */
const MGRP_E=[["normal","普通"],["smile","微笑"],["sad","难过"],["serious","认真"],["surprised","惊讶"],["flustered","害羞"]];
/* v1.91.51: change your name and look mid-game (Settings → แก้ไขตัวละคร) — difficulty and seed stay as they were */
/* v1.91.68 (Man): a cleaner editor — the anime portrait is the hero (pixel self in its corner), name + dice and gender beside it,
   three tabs (hair·face / outfit / extras) each with its own dice, and Cancel/Save always in reach at the bottom */
/* v1.91.68: the portrait for the creator/editor — while a new look is being drawn the last one stays up (no blank box) */
function mgrU(c,e){const u=typeof MGRP!=="undefined"?MGRP.url(c,e||"normal",()=>render()):"";if(u)UI.mgrLastU=u;return u||UI.mgrLastU||"";}
function avEditHTML(){const c=UI.creator;if(!c)return "";const {T}=crPanels(c);const tab=["face","wear","acc"].includes(c.tab)?c.tab:"face";
  const TABS=[["face","头发 · 脸"],["wear","服装"],["acc","配饰"]];const u=mgrU(c,UI.mgrE);
  return `<h2>编辑你的角色</h2><div class="creator cr-edit ae">
   <div class="ae-hero">
    <div class="ae-port px">${u?`<img src="${u}" alt="经理的画像">`:`<div class="cr-portload">绘制中…</div>`}
     <div class="ae-chibi"><canvas width="240" height="320" data-chibi="creator" aria-label="像素角色"></canvas></div></div>
    <div class="ae-side">
     <div class="field"><label for="pname">名字</label><input id="pname" maxlength="14" value="${esc(c.name||"")}" autocomplete="off" placeholder="${esc(G.player.name)}"></div>
     <div class="field"><span class="lb">性别 <small>· 影响台词</small></span><div class="seg">${[["m","男"],["f","女"]].map(([v,t])=>`<button data-act="cset" data-k="gender" data-v="${v}" aria-pressed="${c.gender===v}">${t}</button>`).join("")}</div></div>
     <div class="ae-acts"><button class="btn sm" data-act="crand">🎲 全部随机</button><label class="ae-chk"><input type="checkbox" data-act="mgrshow" ${SETTINGS.mgrShow!==false?"checked":""}><span>在对话场景里显示你</span></label><button class="btn sm ghost" data-act="crreset">↺ 还原</button><button class="btn sm ghost" data-act="mgrtest">▶ 在场景里看看</button></div>
    </div>
    <div class="ae-expr" role="group" aria-label="试试表情">${MGRP_E.map(([k,t])=>`<button data-act="mgre" data-v="${k}" aria-pressed="${(UI.mgrE||"normal")===k}">${t}</button>`).join("")}</div>
   </div>
   ${crCatHTML(c)}
   <div class="ae-foot"><small>难度和 Seed 不会改变</small><button class="btn ghost" data-act="avcancel">取消</button><button class="btn primary" data-act="avsave">保存</button></div></div>`;}
/* v1.91.326 (Man: 5 of 13 new players left on this screen) — a quick start: a ready-made look, name, gender and one big button; the full editor and difficulty sit behind "ปรับแต่ง" */
function creatorHTML(){const c=UI.creator;const {tab,T}=crPanels(c);const u=mgrU(c),ph=c.gender==="m"?"通":"星";
  const nameF=`<div class="field crn"><label for="pname">名字</label><input id="pname" maxlength="14" value="${esc(c.name||"")}" autocomplete="off" placeholder="${ph}"></div>`;
  const port=u?`<img src="${u}" alt="经理的画像">`:`<div class="cr-portload">绘制中…</div>`;
  const head=`<header class="cr-head"><h1>拳馆的新主人</h1><p class="lead">你是猜爷爷的孙辈，要接手诗里猜泰拳馆</p></header>`;
  const foot=`<div class="cr-foot"><button class="btn ghost" data-act="cancelCreate">返回</button><button class="btn primary cr-go" data-act="startGame">接手拳馆 · 开始 ▸</button></div>`;
  /* v1.91.326 (Man: "lay it out properly — and showing the outfit is better") — quick start: the anime portrait beside the full-body pixel self on a little stage,
     name · gender · dice in one row, the outfit card open below; hair, face, extras and difficulty behind "ปรับแต่งเพิ่ม" */
  if(!c.full)return `<div class="creator v2 q"><div class="cr-in">${head}
   <div class="px cr-top"><div class="ae-port nc-port">${port}<div class="ae-chibi"><canvas width="240" height="320" data-chibi="creator" aria-label="像素角色"></canvas></div></div>
     <div class="cr-id">${nameF}<div class="seg cr-gq" role="group" aria-label="性别">${[["m","男"],["f","女"]].map(([v,t])=>`<button data-act="cset" data-k="gender" data-v="${v}" aria-pressed="${c.gender===v}">${t}</button>`).join("")}</div>
      <button class="btn sm" data-act="crand">🎲 全部随机</button></div></div>
   ${crCatHTML(c)}
   <div class="cr-morerow"><button class="btn ghost sm cr-more" data-act="crfull">设置难度 · 普通 ▾</button></div>
   ${foot}</div></div>`;
  return `<div class="creator v2"><div class="cr-in">${head}
   <div class="px cr-top"><div class="ae-port nc-port">${port}<div class="ae-chibi"><canvas width="240" height="320" data-chibi="creator" aria-label="角色预览"></canvas></div></div>
     <div class="cr-id">${nameF}
      <button class="btn sm" data-act="crand">🎲 全部随机</button><label class="ae-chk"><input type="checkbox" data-act="mgrshow" ${SETTINGS.mgrShow!==false?"checked":""}><span>在对话场景里显示你</span></label></div></div>
   <div class="seg cr-tabs" role="tablist">${[["base","基本"],["face","头发 · 脸"],["wear","服装"],["acc","配饰"]].map(([k,t])=>`<button role="tab" data-act="ctab" data-v="${k}" aria-pressed="${tab===k}">${t}</button>`).join("")}</div>
   <div class="px cr-opts">${T[tab]}</div>
   ${foot}</div></div>`;}

// ---------- hub ----------
const TABS=[["home","主页"],["train","训练"],["fights","比赛"],["people","人物"],["camp","拳馆"]];
const QTABS=[["home","训练场"],["train","训练"],["fights","比赛"],["people","人物"]]; /* v1.91.413 (Man): four tabs like Story Mode */ /* v1.91.368 Quick Mode: one fighter, no camp to run */
// v1.12: warn before the money runs out, not after
function weeksLeft(){const net=weeklyNet(G)-(G.debt>0?Math.min(5000,G.debt)/4:0);if(net>=0)return 99;return Math.max(0,Math.floor(G.cash/-net));}
// v1.13 news ticker — boxing world, rival camps, our camp
// v1.22: the ticker is mostly silly local news — it slides through once and is gone
const FUNNY_NEWS=["摩的师傅旺叔放话：“谁敢插队，就吃一记猜也飞膝。”新来的司机已经换巷子了","阿黛姨的青木瓜沙拉推出“卡蒂级辣度”，全店客人都在流泪","诗里猜拳馆隔壁的斗鸡啄破了沙袋，主人说“它也在训练”",
 "拳馆的橘猫胖了两公斤，元凶是每晚消失的那袋椰香饼","有人看到丹师傅嘴角上扬，十年来头一回。目击者到现在还在发抖","游客戴着蒙空逛百货公司，被一路参拜，商场不得不广播通知",
 "拳馆附近的寺庙办庙会，射气球摊位亏惨了，一个戴眼镜的女孩连中十发","黄金虎拳馆的老板买了辆金光闪闪的面包车，村民还以为是庙会花车","调查显示：十个村民里有八个，凌晨五点听过诗里猜拳馆的沙袋声，从此再也没睡过懒觉",
 "房东猫姐去了趟日本，整条巷子都收到了抹茶KitKat","拳馆隔壁的卡拉OK店请求：“晚上十点以后，请选手们不要大唱乡村歌。”","隔壁的小朋友开了拜师舞教室，学生是一群布娃娃，学费是糖果",
 "龙眼园老板宣布：“谁KO获胜，送一吨龙眼。”全府的拳馆都沸腾了","县拳场装了新空调，只是忘了装选手休息室那台","某裁判坚称：“我没睡着，只是闭上眼睛听拳头的声音。”",
 "拳馆门口的摩的推出新服务“五分钟送选手到拳台”，车费是签名","黄金虎拳馆直播卖拳套翻车，观众只顾着问“珀洛伊平时吃什么”","拳场门口卖烤猪肉串的阿姨说：“买过我家肉串的选手全都赢了”（输的人不算）"];
function funnyNews(n){const o=[];for(let i=0;i<n;i++)o.push(FUNNY_NEWS[(G.week*7+i*5+(G.seed%11))%FUNNY_NEWS.length]);return o;}
function newsItems(){const N=[...(G.lvNews||[]).slice(0,1)],VN=(typeof vnThisWeek==="function"?vnThisWeek(G):[]).slice(0,2).map(x=>x.t),st=standings(G,"A").slice(0,3),R=roster(G);
  if(st[0])N.push(`A级排名：${G.F[st[0].id].name} 位居第一`);
  const rv=Object.values(G.F).filter(f=>f.camp==="rival"&&!f.lab&&!f.indie);if(rv.length)N.push(`黄金虎拳馆派出 ${rv.length} 名选手参赛，老板宣布“今年的冠军必须是我们的”`);
  if(arcYear(G,"vector")>=1&&G.F.pailin)N.push(typeof vecNew==="function"&&vecNew(G)?(G.vec.end?"维克特拳馆宣布，每年都会来挑战诗里猜":"维克特拳馆馆主派琳邀请珀洛伊去曼谷，目前还没有答复"):arcYear(G,"vector")>=2?"派琳率领曼谷维克特拳馆，带着奈特和维嘉登上拳台":"珀洛伊的姐姐派琳，率维克特拳馆挑战诗里猜");
  for(const f of R){const h=f.rec||{w:0,l:0};if(h.w>=3)N.push(`${f.name} 诗里猜拳馆状态火热，已经赢下 ${h.w} 场`);}
  if(G.rep>=10)N.push(`沉寂多年的诗里猜泰拳馆，再次成为话题`);
  const nb=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week)[0];if(nb)N.push(`赛程 第${nb.week}周: ${G.F[nb.a].name} 对 ${G.F[nb.b].name}`);
  N.unshift(...funnyNews(VN.length?1:2));N.unshift(...VN);{const w=typeof wmtNews==="function"?wmtNews(G):null;if(w)N.splice(VN.length?1:0,0,w);} /* v1.91.360: women's Muay Thai news (wmt.js) */ /* v1.91.221: village news comes first */
  if(typeof bdayWeek==="function")for(const id of (typeof BDAY_DM!=="undefined"?Object.keys(BDAY_DM):["kati","mali","rin","ploy","fah"])){const f=G.F[id];if(!f||!(f.camp==="player"||f.met))continue;const d=bdayWeek(id)-G.week;if(d>=0&&d<=2)N.unshift(d===0?`🎂 本周生日：${f.name}!`:`🎂 还有 ${d} 周生日：${f.name}`);}
  N.push(["泰拳油涨价5铢，店里阿姨说“最近特别好卖”","县拳场装了新空调，观众不用再扇扇子了","80岁的呵叻泰拳老师傅，至今每天早上还在教“甩水牛拳”","女子泰拳越来越红，观众几乎翻倍","旅游旺季，外国人扎堆来学泰拳"][G.week%5]);
  return N;}
/* v1.88 yearly theme chip on the camp page; tap for what it means this year */
function ytChipHTML(){if(!obOpen("yt"))return "";const k=typeof ytKey==="function"&&ytKey(G);if(!k)return "";const T=YEAR_THEMES[k];const on=T.from==null||ytIn(G,k);
  return `<button class="ytchip ${on?"on":""}" data-act="ytinfo"><span>${T.ic}</span><b>${T.name}</b><small>${T.from!=null?(on?"现在是":`第${T.from}周–${T.to}`):k==="sponsor"&&!G.yt.acc?"没有报价":"全年"}</small><i>▸</i></button>`;}
function ytInfoHTML(){const k=ytKey(G);if(!k)return "";const T=YEAR_THEMES[k];let st="";
  if(k==="sponsor")st=G.yt.acc?(G.week<=40?`已赢 ${ytSponsorWins(G)}/8 场 · 到第40周为止每周 ฿2,000`:`今年已赢 ${ytSponsorWins(G)} 场，截止前加油`):"今年没有赞助报价";
  if(k==="pm25")st=G.fac.airgym?"有防尘训练场，可以放心训练":G.fac.purifier?"有空气净化器，粉尘的坏影响减半 · 防尘训练场可以完全挡住":`防尘室内训练场 ${fmt(FACILITIES.airgym.cost[0])} · 在拳馆管理页查看`;
  if(k==="elnino")st=coolRoom(G)?"训练场已装空调，可以全力训练（夏天电费 ฿2,500/周）":`给训练场装空调 ${fmt(FACILITIES.aircon.cost[0])} · 在拳馆管理页查看`;
  if(k==="flood")st=ytIn(G,"flood")?"拳馆还泡在水里":G.week<T.from?`洪水大约在第${T.from}周到`:"水退了";
  return `<h2>${T.ic} ${esc(T.name)}</h2><p class="lead">${esc(T.desc)}</p>${st?`<p class="meta goldt">${esc(st)}</p>`:""}<p class="meta">每年年初会重新抽取年度主题</p>`;}
function weekTodo(){const R=roster(G),todo=[];if(G.casual){const f=G.F[casPick(G)];if(f&&!f.injury&&G.casual.outWk!==gameWeek(G)&&!trLocked(f))todo.push("还没确定训练内容");}if(!G.casual&&R.some(f=>!f.injury&&!trLocked(f)))todo.push("有些选手还没确定训练内容");if(!G.campUsed&&!G.casual&&!((G.season||1)===1&&G.week===1))todo.push("还没选拳馆活动"); /* v1.91.482: week 1 teaches the camp activity next week, so it is not a to-do yet */
  if(!G.casual&&G.offers.length&&!G.bookings.some(b=>G.F[b.a].camp==="player"))todo.push("还没有比赛");return todo;}
/* v1.91.395 (journey test): the end-week button names what is left, not just how many */
const TODO_SHORT={"有些选手还没确定训练内容":"确定训练","还没确定训练内容":"确定训练","还没选拳馆活动":"选拳馆活动","还没有比赛":"接比赛"};
/* v1.91.41x (Man): the button is back to one line "(เหลือ N อย่าง)"; the names of what is left are its tooltip */
/* v1.91.41x (Man): the end-week warning stays, each item gets a button to its page (train tab / camp activity / fights tab) */
const TODO_GO={"有些选手还没确定训练内容":["train","去训练"],"还没选拳馆活动":["campact","选活动"],"还没有比赛":["fights","去看比赛"]};
/* v1.91.516 (playtest: "what is left to do?"): one line still, but it says the names */
const TODO_BTN={"有些选手还没确定训练内容":"训练","还没确定训练内容":"训练","还没选拳馆活动":"活动","还没有比赛":"比赛"};
const todoBtn=()=>weekTodo().map(t=>TODO_BTN[t]||t).join(" · ");
const todoShort=()=>weekTodo().map(t=>TODO_SHORT[t]||t).join(" · ");
// v1.15: what reputation actually does, and what it unlocks next
function repSteps(){const L=Object.values(CAMP_ACTIONS).filter(a=>a.rep&&!a.fac).map(a=>[a.rep,"活动："+a.name]);L.push([14,"本地电视台想来拍拳馆（事件）"],[20,"县报刊登拳馆的报道 · 学生变多"],[30,"每人的比赛报价增加到3个"],[36,"府电视台采访经理"],[50,"固定赞助 ฿1,500/周"],[60,"获评府级优秀拳馆 · 赞助 ฿2,500/周"],[80,"名声传遍北部 · 赞助 ฿4,000/周"]);return L.sort((a,b)=>a[0]-b[0]);}
function repInfoHTML(){const r=G.rep;
  return `<h2>拳馆名望 ${r.toFixed(1)}</h2><ul class="fp-list"><li>越高，来学拳的人越多（固定收入）</li><li>出场费更高（最多 +28%）</li><li>到高级别会有固定赞助</li><li>拳馆门口的样子也会更气派</li></ul>
   <h3>获得方式</h3><p class="meta">赢比赛（越高轮次越多）· 拳馆活动 · 在拳馆办比赛 · 部分事件（选得不好会下降）</p>
   <h3>解锁</h3><div class="replist">${repSteps().map(([n,t])=>`<div class="${r>=n?"on":""}"><b>${r>=n?"✓":n}</b><span>${t}</span></div>`).join("")}</div>`;}
function newsHTML(){if(UI.newsWeek===G.week||!obOpen("news"))return "";const N=newsItems();if(!N.length)return "";const n=N.slice(0,3).join("   ◆   ");const dur=Math.min(24,Math.max(12,Math.round(n.length/7)));
  return `<div class="newspop" role="status" style="--d:${dur}s"><b class="nlab">拳坛新闻</b><div class="ntrack"><span class="ncrawl">${esc(n)}</span></div><button class="nclose" data-act="newsoff" aria-label="关闭新闻">×</button></div>`;}
function rinBrief(){const r=G.F.rin;if(!r||r.camp!=="player"||G.week%3!==0)return "";const R=roster(G);
  const nb=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week)[0];let t;
  if(nb){const op=G.F[nb.b];t=`对手擅长（${G.F[nb.a].name}第${nb.week}周）：${{punch:"拳",kick:"腿",knee:"膝",elbow:"肘"}[oppTop(op)]} ${scouted(op.id)?`练“${PRESETS[counterPreset(op)].name}”就能克制`:"录像我先免费看过了，去比赛计划里确认吧"}`;}
  else{const w=R.map(f=>[f,RADAR_AX.map(([n,fn])=>[n,fn(f.a)]).sort((a,b)=>a[1]-b[1])[0]]).sort((a,b)=>a[1][1]-b[1][1])[0];t=`目前队里最弱的是${w[1][0]}，来自${w[0].name}。补上这一点，胜率应该会高很多`;}
  return `<div class="px rinnote"><img src="${faceSrc("rin","happy")}" alt=""><span><b>琳的数据总结</b>${t}</span></div>`;}
/* v1.91.560 (Man: "the button down there need not shout red all the time: grey and narrow until everything is done, it can still be pressed but gives a little warning, and it says the next step;
   once every step is done it turns into the big one that blinks — ready, let's go"). Left: the next step, and a tap goes there. Right: end the week anyway. */
const TODO_STEP={"有些选手还没确定训练内容":"安排训练","还没选拳馆活动":"选拳馆活动","还没有比赛":"接比赛"};
function endBtnHTML(){const T=weekTodo(),n=fightsNow(),qq=typeof qqDue==="function"&&qqDue(G);
  if(G.casual)return `<button class="btn primary endweek ${T.length?"":"ready"}${n?" ew-fight":""}" data-act="endweek"${T.length?` title="剩余：${esc(todoShort())}"`:""}>${qq?"去选拔赛 ▸":n?`${EW_GLOVE}登台比赛${n>1?` (${n} 场）`:""} ▸${T.length?` <small>（剩余：${todoBtn()})</small>`:""}`:T.length?`结束本周 ▸ <small>（剩余：${todoBtn()})</small>`:"准备好了 · 结束本周 ▸"}</button>`;
  if(!T.length)return `<button class="btn primary endweek ready ew2${n?" ew-fight":""}" data-act="endweek">${n?EW_GLOVE:EW_OK}<span><b>${n?"登台比赛":"结束本周"}</b>${n?`<small>今晚 ${n} 场</small>`:"<small>全部完成</small>"}</span><i aria-hidden="true">▸</i></button>`;
  const g=TODO_GO[T[0]];return `<button class="ewnext" data-act="ewgo" data-v="${g?g[0]:"train"}"><small>下一步</small><b>${TODO_STEP[T[0]]||T[0]}</b><i aria-hidden="true">▸</i></button><button class="btn endweek wait" data-act="endweek" title="还剩：${esc(todoShort())}">${n?"登台比赛":"结束本周"}</button>`;}
function hubHTML(){
  const dots={fights:(G.offers.length&&!G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player")),people:(typeof canChat==="function"&&CANON_IDS.some(id=>canChat(G.F[id])))||!!(G.newLook&&Object.keys(G.newLook).some(id=>G.F[id])),home:G.casual?roster(G).some(f=>!f.injury&&!trLocked(f)):!G.campUsed,train:roster(G).some(f=>!f.injury&&!trLocked(f)),camp:typeof saMapNew==="function"&&saMapNew(G)};
  /* v1.91.322 (Man: a new camp lit up every tab at once) — in the first two weeks only the next thing to do gets a dot */
  if(G.casual&&typeof qTabDots==="function"&&G.F[casPick(G)])Object.assign(dots,qTabDots(G.F[casPick(G)]));
  const tlk=k=>!G.casual&&typeof tabLocked==="function"&&tabLocked(k);if(tlk(UI.tab))UI.tab="home";for(const k in dots)if(tlk(k))dots[k]=false;
  /* v1.91.480 (Man: "make it easy to understand"): every week, only the next unfinished job gets a dot (train → fights → camp activity → people) */
  if(!G.casual){const nx=["train","fights","home","people"].find(k=>dots[k]);for(const k in dots)dots[k]=k===nx;}
  return `<header class="hud"><div class="hud-in">
    <div class="brand">MUAY THAI <b>MOE</b></div>
    <div class="wk"><strong class="num">第${Math.min(G.week,52)}周<small> / ${typeof seasonWord==="function"?seasonWord():"赛季"} ${G.season||1}</small></strong><span>${stageLabel()}</span></div>
    <div class="stats"><button class="stat cashbtn" data-act="cashflow"><span>现金 ▸</span><b class="num ${G.cash<0||weeksLeft()<=4?"neg":""}">${fmt(G.cash)}${weeksLeft()<=6?`<i class="cashwarn" title="钱大约会在 ${weeksLeft()} 周后花光">⚠</i>`:""}</b></button>${G.casual?`<button class="stat repbtn" data-act="repgraph" title="${repTier(G).n}"><span>名望 ▸</span><b class="num">${G.rep.toFixed(1)}</b></button>`:""/* v1.91.550 (Man): in the story the reputation sits under the camp picture (homeRepHTML) */}</div>
    <div class="hbtns"><button class="iconbtn mailbtn ${mailBadge()?"has":""}${G.casual?" qhide":""}" data-act="mail" aria-label="信箱${mailBadge()?` 有 ${mailBadge()} 封新信`:""}">${MAILBOX_PX}${mailBadge()?`<i class="mbadge">${mailBadge()}</i>`:""}</button>${flMuteHTML()}<button class="iconbtn" data-act="settings" aria-label="设置">${icon("gear")}</button></div>
    ${endBtnHTML()}
  </div>
  <nav class="tabs${G.casual?" qtabs":""}" aria-label="菜单">${(G.casual?QTABS:TABS).map(([k,t])=>tlk(k)?`<button class="tlk" data-act="tablock" data-v="${k}" aria-label="${t} · 尚未开放">${icon(k)}<span>${t}</span><i class="tlki" aria-hidden="true">${typeof TLOCK_PX!=="undefined"?TLOCK_PX:""}</i></button>`:`<button data-act="tab" data-v="${k}" ${UI.tab===k?'aria-current="page"':""}>${icon(k)}<span>${t}</span><kbd aria-hidden="true">${(G.casual?QTABS:TABS).findIndex(x=>x[0]===k)+1}</kbd>${dots[k]?'<i class="dot" aria-hidden="true"></i>':""}</button>`).join("")}</nav>${typeof bustBannerHTML==="function"?bustBannerHTML():""}</header>
  <main class="pxscroll" data-sk="main-${UI.tab}"><h1 class="sr">${(TABS.find(t=>t[0]===UI.tab)||["",""])[1]} · 第${Math.min(G.week,52)}周</h1>${G.casual?qhubHTML():({home:homeHTML,train:trainHTML,fights:fightsHTML,people:peopleHTML,camp:campHTML})[UI.tab]()}</main>`;}

const DONE_LINES=["这周的事都办完了，可以结束本周了","都办完了。先去吃份糯米饭配烤肉串，再结束本周吧","准备得很齐全，我没什么好说的了。结束本周吧","活儿好，练得好，计划也好。去结束本周吧"];
const pickDone=()=>DONE_LINES[G.week%DONE_LINES.length];
const COACH_TEACH=["“韧性”就是耐力加抗打。越高，越能撑到最后一回合，挨打也没那么疼。谁在后几个回合输了，就给她多加跑步和对练",
 "赛前对比里的“防守”是防守和反击的合计。防得住还得打得回去，光挨打可不行",
 "“膝/肘”是膝和肘的平均，内围的武器。爱往里钻的，这项得高",
 "看录像能知道对手的详细数值，但让你赢的是克制训练，对手的拿手招会难打中很多",
 "打过一次的对手，哪里强我大概都记得。可人是会进步的，别大意",
 "潜能练到Lv.3就有说明里写的强度，再往上每级只多一点。多出来的点数，放到泰拳招式上也不错",
 "拳和腿越高越打得中，但威力低，打中了也不疼。想KO，威力也得练"];
/* s: the few words the home page has room for (Man, 27 Dec: "Kru Daeng talks a lot and takes too much space"); a tip without them stays off the home page, because the bar at the bottom already says it */
function coachTips(force){const T=[],R=roster(G);if(!coachOn()&&!force)return T;
  for(const f of R){const b=G.bookings.find(x=>x.a===f.id);
    if(f.injury)T.push({p:9,s:`${f.name}受伤 还要 ${f.injury} 周，先别接比赛`,t:`${f.name}受伤，还要 ${f.injury} 周。身体会自动休养，先别接比赛`});
    else if(f.fatigue>=52&&f.plan.preset!=="rest"&&!handLocked(f))T.push({p:9,s:`${f.name} 疲劳 ${Math.round(f.fatigue)}了，先让她休息`,t:`${f.name} 疲劳 ${Math.round(f.fatigue)}。这周让她恢复吧`,act:{k:"setrest",id:f.id,label:"去训练"}});
    if(b&&b.week-G.week<=1&&f.plan.preset!=="prep"&&prOn("prep")&&!f.injury&&!trLocked(f))T.push({p:7,s:`${f.name}快比赛了，换成备战训练吧？`,t:`${f.name}的比赛在第${b.week}周，对手是${G.F[b.b].name}。要不要改成备战？`,act:{k:"setprep",id:f.id,label:"去训练"}});
    if(b&&scouted(b.b)){const cp=counterPreset(G.F[b.b]);if(cp&&prOn(cp)&&f.plan.preset!==cp&&b.week-G.week>1&&!trLocked(f))T.push({p:4,s:`练“${PRESETS[cp].name}”克制对手：${f.name}`,t:`对手擅长（${f.name}${COUNTER_WHY[cp]}。练“${PRESETS[cp].name}”能克制，比赛当天有加成`,act:{k:"setprep",id:f.id,label:"安排训练"}});}
    if(b&&!scouted(b.b)&&G.cash>=scoutCost(b.b))T.push({p:5,s:`还没看对手录像：${f.name}`,t:`还没看录像：${G.F[b.b].name}的对手${f.name}。先看了才知道怎么破`,act:{k:"tab",v:"fights",label:"看录像"}});
    if(b&&!b.planSet)T.push({p:5,s:`还没定比赛计划：${f.name}`,t:`还没定比赛计划：${f.name}（第${b.week}周)`,act:{k:"tab",v:"train",label:"定计划"}});
    if(skReady(f)&&!flOk())T.push({p:6,s:`${f.name}有技能点 ${f.sp} 点`,t:`${f.name}有技能点 ${f.sp} 点，可以去选技能了`,act:{k:"fighter",id:f.id,v:"skill",label:"选技能"}});
    if(f.plan.preset==="rest"&&f.fatigue<20&&!f.injury&&!trLocked(f))T.push({p:7,s:`${f.name}不累了，可以不用休息了`,t:`${f.name}已经恢复了（疲劳 ${Math.round(f.fatigue)}），却还排着恢复训练。再歇下去就白白浪费一周`,act:{k:"tab",v:"train",label:"安排训练"}});
    if(f.plan.intensity==="heavy"&&f.fatigue>50)T.push({p:5,s:`${f.name}一直高强度训练，小心受伤`,t:`${f.name}一直在高强度训练，小心受伤`});}
  if(!G.bookings.some(b=>G.F[b.a].camp==="player")&&G.offers.length)T.push({p:5,t:"还没有比赛。报价我看过了，颜色能看出哪个好打、哪个危险",act:{k:"tab",v:"fights",label:"看报价"}});
  if(G.loan>0)T.push({p:G.cash>=G.loan?8:4,s:G.cash>=G.loan?"钱够还贷款了":`贷款还欠 ${fmt(G.loan)}`,t:`还欠着金盔帮的债 ${fmt(G.loan)}，利息每4周涨 ${Math.round(loanRate(G)*100)}%，他们也会更常在市场附近晃悠${G.cash>=G.loan?" 现在手上的钱够还了":""}`,act:{k:"tab",v:"camp",label:"去财务"}});
  if(loanOk(G))T.push({p:11,s:"钱不够付了。可以急借，但利息高",t:"钱快不够付了。实在不行还有应急借款，可我最讨厌这个，利息高，那帮戴头盔的还会来闹事",act:{k:"loan",label:"看应急借款"}});
  if(weeksLeft()<=6){if(true)T.push({p:10,s:`钱大约还能撑 ${weeksLeft()} 周`,t:`⚠ 照现在的收入，钱大约会在 ${weeksLeft()} 周后花光！接比赛、开特别课，或者少付点工资吧`,act:{k:"tab",v:"fights",label:"看比赛"}});}
  else if(weeksLeft()<=10)T.push({p:7,s:`钱大约还能撑 ${weeksLeft()} 周`,t:`先提醒一句：照现在的收入，钱大约会在 ${weeksLeft()} 周后花光。多接几场比赛，或看看信箱里有没有等着领的钱`,act:{k:"tab",v:"fights",label:"看报价"}});
  else if(weeklyNet(G)<0&&!((G.season||1)===1&&G.week<5)){ /* v1.91.325 (Man): no money advice in a new camp's first four weeks — the week-2 report already says costs beat income for now */const full=studentDemand(G)>studentCap(G);T.push({p:6,s:`支出比收入多 ${fmt(-weeklyNet(G))} /周`,t:full&&capWayText(G)?`支出比收入多 ${fmt(-weeklyNet(G))}/周。想来学的人多到收不下。${capWayText(G)}可以增加收入`:`支出比收入多 ${fmt(-weeklyNet(G))}/周。试试开特别课，或多接比赛`,act:full?{k:"tab",v:"camp",sub:"staff",label:"请助理教练"}:{k:"campacts",label:"选拳馆活动"}});}
  /* v1.91.271 (playtest): a new player whose class is full may not know building is the way to grow — say so once it's affordable */
  {const dem=studentDemand(G),cap=studentCap(G),lv=G.fac.classroom||0,c=FACILITIES.classroom.cost[lv];if(dem>cap&&c!=null&&G.cash>=c+15000&&!facLocked(G,"classroom"))T.push({p:6,s:`想学的人太多，可以扩建教学场了`,t:`想来学的有 ${dem} 人，但只收得下 ${cap} 人。扩建教学场（${fmt(c)}）能再收3人，学费几周就能回本`,act:{k:"tab",v:"camp",sub:"fac",label:"去扩建"}});}
  if(G.debt>0&&G.cash>=G.debt+60000)T.push({p:4,s:"钱够还清猜爷爷的债了",t:`现在的钱够还清猜爷爷的债了（剩 ${fmt(G.debt)}）· 这笔债没有利息，不用急，但还清能得到名望和特别场景 · 在拳馆管理页还`}); /* v1.91.227 (Man): tell players what clearing the debt buys them */
if(G.cash<0)T.push({p:10,s:`已经连续亏空 ${G.negWeeks} 周了`,t:G.diff==="easy"?`已经连续亏空 ${G.negWeeks} 周。再这样下去，丹师傅会去求人宽限，亏空的钱会并进拳馆的债`:`已经连续亏空 ${G.negWeeks} 周。如果连续亏空4周、超过 ฿10,000，拳馆就会破产`});
  if(studentDemand(G)>studentCap(G)+2&&capWays(G).length){const w=capWays(G),cr=w[0]==="扩建教学场";T.push({p:5,s:"学员满了，还有人等着学",t:`学员已经满了，还有人想学： ${studentDemand(G)-studentCap(G)} 人。${cr?"强化教学场，每次能多收3人":capWayText(G)+"就能再多收"}`,act:{k:"tab",v:"camp",sub:cr?"fac":"staff",label:cr?"去强化教学场":"去看看"}});}
  {const un=(G.losses||[]).filter(l=>!l.watched&&G.F[l.b]&&G.F[l.b].camp!=="quest"&&l.absWeek!=null&&gameWeek(G)-l.absWeek<=6);if(un.length)T.push({p:4,s:`还没看这场比赛的录像：${G.F[un[un.length-1].a].name}负`,t:`还没看这场比赛的录像：${G.F[un[un.length-1].a].name}输的那场。和队伍一起看能得EXP，还能摸清那个对手`,act:{k:"lossrev",label:"回顾比赛"}});}
  if(dustSeason(G)&&ytKey(G)!=="pm25"&&!(G.fac.airgym||G.fac.purifier))T.push({p:6,s:"雾霾季，训练效果减10%",t:`每年的粉尘季（第38–46周）训练效果 -10%。空气净化器 ${fmt(FACILITIES.purifier.cost[0])} 年年都管用，但粉尘季要付电费和滤芯钱`});
  if(heatOn(G)&&!coolRoom(G))T.push({p:8,s:"酷热，训练效果减20%",t:`厄尔尼诺年酷热，训练效果 -20%，每周疲劳还会增加。给训练场装空调 ${fmt(FACILITIES.aircon.cost[0])} 就能缓解`});
  else if(heatSeason(G)&&!coolRoom(G))T.push({p:5,s:"热季，训练效果减5%",t:`每年的热季（第44–50周）训练效果 -5%。给训练场装空调 ${fmt(FACILITIES.aircon.cost[0])} 就能缓解，但热季电费高`});
  if(G.trouble&&gameWeek(G)<G.trouble.untilAbs)T.push({p:8,s:`${G.trouble.name}。还有 ${G.trouble.untilAbs-gameWeek(G)} 周`,t:`${G.trouble.name} 训练效果稍微下降。还有 ${G.trouble.untilAbs-gameWeek(G)} 周`});
  if(G.disaster&&gameWeek(G)<G.disaster.untilAbs)T.push({p:9,s:`${G.disaster.name}。还有 ${G.disaster.untilAbs-gameWeek(G)} 周`,t:`${G.disaster.name}还没退去，来上课的学员${G.disaster.inc?"只有一半":"一个都没有"}。还有 ${G.disaster.untilAbs-gameWeek(G)} 周。先接比赛撑住现金吧`,act:{k:"tab",v:"fights",label:"看报价"}});
  if(dmOfferOn(G))T.push({p:8,s:"死斗赛：冠军得฿40,000",t:"经纪人邀你参加8人无差别级死斗赛，本周一口气打完，冠军 ฿40,000！",act:{k:"dmletter",v:"",label:"打开信"}});
  if(!G.campUsed)T.push({p:3,t:"这周还没选拳馆活动",act:{k:"campacts",label:"选活动"}});
  if(!G.freeUsed)T.push({p:2,t:"别忘了花时间陪陪选手，亲密度会影响士气",act:{k:"tab",v:"people",label:"去找她们"}});
  /* v1.91.225 (Man): a player sitting on cash gets nudged to grow the camp — sign who is waiting, then upgrade */
  {const buf=Math.max(0,-weeklyNet(G))*8+10000;
   for(const id of ["mali","rin"])if(G.flags[id+"Recruit"]&&G.F[id]&&G.F[id].camp==="free"){const f=G.F[id],ok=G.cash>=(f.fee||0)+buf;
     T.push({p:ok?8:6,s:ok?`钱够签下${f.name} `:`${f.name}等着签约，要存到 ${fmt(f.fee||0)}`,t:ok?`钱够签下${f.name}了（签约费 ${fmt(f.fee||0)} · 工资 ${fmt(f.wage||0)}/周）。多一位选手＝多比赛、多出场费、多故事`:`${f.name}可以签约了。先攒签约费吧： ${fmt(f.fee||0)}`,act:{k:"tab",v:"camp",sub:"staff",label:"去签约"}});}
   const ups=Object.keys(FACILITIES).filter(k=>k!=="shop"&&(G.fac[k]||0)<facMax(G,k)&&!facLocked(G,k)&&FACILITIES[k].cost[G.fac[k]||0]<=G.cash-buf).sort((a,b)=>FACILITIES[a].cost[G.fac[a]||0]-FACILITIES[b].cost[G.fac[b]||0]);
   if(ups.length&&G.cash>=30000&&facTotal(G)<6&&!T.some(x=>x.act&&x.act.sub==="fac")){const k=ups[0];T.push({p:5,s:`钱够升级：${FACILITIES[k].name}`,t:`手上还有 ${fmt(G.cash)}。要不要强化拳馆？比如 ${FACILITIES[k].name} (${fmt(FACILITIES[k].cost[G.fac[k]||0])}）。强化得越多，拳馆等级越高`,act:{k:"tab",v:"camp",sub:"fac",label:"去强化"}});}}
  if(R.some(f=>!f.injury&&!trLocked(f)))T.push({p:4,t:"还有选手没确定本周的训练",act:{k:"tab",v:"train",label:"去训练"}});
  // v1.21: once everything is handled, say so instead of repeating old advice
  if(!T.length&&!weekTodo().length)T.push({p:1,t:pickDone(),act:{k:"endweek",label:"结束本周"}});
  if(!T.length){const f=R[0];const w=RADAR_AX.map(([n,fn])=>[n,fn(f.a)]).sort((a,b)=>a[1]-b[1])[0];T.push({p:1,t:`的弱点（${f.name}）现在是${w[0]}。试着补这一项吧`});}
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
  const span=[.15,.1,0][tier],pct=tier===2?`胜算大约 ${r5(p)}%，前提是计划做对`:(tier?`照上次来看，我估计胜算大约 ${r5(p-span)}–${r5(p+span)}%`:`我粗略估计，胜算大约 ${r5(p-span)}–${r5(p+span)}%`);
  const news=[],adv=[];
  if(tier===0){
    news.push(`圈内消息：${styName(op)}${op.rec?` · 战绩 ${rec(op)}`:""}`);
    const sg=strGap(me,op);news.push(sg>=2?`整体实力强过${me.name}，很明显`:sg>=STR_T?`看起来实力高于${me.name}一些`:sg>-STR_T?`整体实力接近${me.name}`:sg>-2?`看起来实力不如${me.name}一些`:`实力不如${me.name}，很明显`);
    news.push(`听说她爱用${attrName(topWeapon(op.a))}`);adv.push("弱点还不清楚。看了录像，我就能告诉你该定什么计划、怎么克制");}
  else if(tier===1){const bk=oppKnown(G,op.id),L=bk.last,dv=ovr(op.a)-L.ovr;
    news.push(`交手过 ${bk.n} 次 · 最近一次在第${L.season}年 第${L.wk}周 ${L.res==="W"?"胜":L.res==="L"?"负":"平"}${L.type?` ${esc(L.type)}`:""}`);
    let w="";if(L.v){const i=L.v.indexOf(Math.min(...L.v));w=` · ${CMP_ROWS[i][0]}最弱的是`;}
    news.push(`当时的主要武器是${attrName(L.top)}${w}`);
    if(PRESETS[L.cp])adv.push(`那次练了“${PRESETS[L.cp].name}”来克制`);
    adv.push(dv>=.8?"比上次强了很多，最好看看新录像":dv>=.3?"比上次强了一点":"实力和上次差不多");}
  else{const I=oppIntel(op),cp=counterPreset(op),T=tapeSnap(op),oa=T?T.a:op.a;
    news.push(`主要武器：${I.top}`);news.push(`弱点：${I.weak}`);
    if(A.best&&PLANS[A.best])adv.push(`最有利的计划：${PLANS[A.best].name}`);
    if(cp&&PRESETS[cp])adv.push(`练“${PRESETS[cp].name}”来克制${COUNTER_WHY[cp]?` (${COUNTER_WHY[cp]})`:""}`);
    const df=CMP_ROWS.map(([n,g])=>[n,g(me.a)-g(oa)]).sort((x,y)=>y[1]-x[1]);
    if(df[0][1]>.4)adv.push(`${me.name}更强的地方：${df[0][0]}`);if(df[df.length-1][1]<-.4)adv.push(`小心${df[df.length-1][0]}，这方面她更强`);
    if(rinIn()){const R=rinRead(op);if(!R.few){const nm=RH_ROWS[R.top.i-1];adv.push(R.pace>R.avg*1.4+.005&&R.top.dv>.3?`琳说这丫头的${nm}涨得很快，势头正猛。别站着跟她对拼，${nm} `:R.top.dv<=.3?"琳说她最近没什么长进。沉住气照计划打，能赢":`琳说她的${nm}一直在涨，要做好防备`);}}}
  return {tier,pct,news,adv,src:["圈内消息","来自上次交手","来自录像"][tier]};}
// v1.14: offer advice reads fatigue, schedule, tape and money, not just the sim win-rate
function offerTipHTML(o){const me=G.F[o.a],op=G.F[o.b];const A=adviseCached(o.a,o.b,o.rounds||3);const v=verdictOf(A.bestRate,me,op);const L=[];
  const CI=coachIntel(me,op,A);L.push(CI.pct,...CI.news,...CI.adv);
  const pf=Math.round(projFatigue(me));if(me.injury)L.push(`${me.name}伤还没好：${me.injury} 周，有再次受伤的危险`);else if(pf>55)L.push(`现在疲劳大约 ${pf}。要接的话，比赛前得把训练强度降下来`);
  const near=G.bookings.find(b=>b.a===me.id&&Math.abs(b.week-o.week)<=2);if(near)L.push(`已经有比赛了：第${near.week}周。打得太密，身体恢复不过来`);
  if(op.camp==="rival")L.push(op.lab?"赢下维克特拳馆的选手，名望会大涨":op.indie?"白钰是圈内都在关注的自由选手，赢了她名望会大涨":"赢下黄金虎拳馆的选手，名望会大涨");
  if(G.cash<8000)L.push(`手头紧。就算输了，也稳拿出场费 ${fmt(o.lose)} `);
  // v1.82.6: the verdict now weighs why; a much weaker opponent is never "wait for the next one" without saying why
  const r=A.bestRate,gap=near?Math.abs(near.week-o.week):9,sc=scouted(op.id)||op.camp==="quest";
  const go=me.injury&&me.injury>=o.week-G.week?`伤还没好，别接，等养好再说`
    :me.injury?(r>=.6?`比赛前伤就会好。好好休息的话可以接`:`到比赛当天伤刚好，身体还没完全恢复，建议放掉`)
    :near&&gap<=1?(r>=.6?`这场胜算是高，可离比赛太近：第${near.week}周，身体恢复不过来。我看先放掉`:`撞上比赛：第${near.week}周，对手又不好打。先放掉`)
    :near?(r>=.6?`胜算高，可以接。不过离第${near.week}周的比赛只隔 ${gap} 周，这段时间练轻一点`:`离第${near.week}周的比赛只隔 只隔 ${gap} 周。没必要的话，等那场打完再说`)
    :pf>70?(r>=.6?`胜算高，可她现在很累。比赛前肯让她休息就接`:`她现在很累，这种水平的对手别接`)
    :r>=.6?v.k>0?"接吧。数值是对方高，但胜算大":"接吧，胜算大"
    :r>=.4?(sc?"接吧，先做好克制训练":"可以接，但先看录像，做克制训练")
    :G.cash<8000?"可能会输，但出场费帮得上忙。接的话别指望赢":"还太早。除非你想拿高出场费赌一把";
  return `<h2>${coachNm()}怎么说</h2><div class="meta">${esc(me.name)} vs ${esc(op.name)} · <b class="${v.c}t vchip">${v.t}</b> · <span class="pill sm isrc lv${CI.tier}">${CI.src}</span></div>
   <ul class="fp-list">${L.map(t=>`<li>${t}</li>`).join("")}</ul><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${go}</b></span></div>
   <div class="mfoot"><button class="btn primary" data-act="closeModal">明白了</button></div>`;}
/* v1.91.522 (Man: "the tag must match the strength shown"): the words come from the same five bars the player sees (untaped = the middle of the range),
   the colour from the chance to win. When the two point different ways the tag says so. Label only, no bout changes. */
function strGap(me,op){const R=oppRead(op),oX=(op.rg||op.nl||op.camp==="region")?(op.vet||0):0;let d=0;CMP_ROWS.forEach(([,g],i)=>{const y=R.v[i];d+=(Array.isArray(y)?(y[0]+y[1])/2:y)+oX-g(me.a);});return d/CMP_ROWS.length;}
const STR_T=.5;
function verdictOf(rate,me,op){const c=rate>=.6?"green":rate>=.4?"gold":"red",d=strGap(me,op),k=d>=STR_T?1:d<=-STR_T?-1:0;
  return {c,k,t:k>0?(c==="green"?"强于我方 · 但打得赢":c==="gold"?"强于我方 · 有机会":"强于我方"):k<0?(c==="green"?"弱于我方":c==="gold"?"弱于我方 · 别大意":"弱于我方 · 但不好打"):c==="green"?"势均力敌 · 略占优":c==="gold"?"势均力敌":"势均力敌 · 略吃亏"};}

function rinNoteHTML(){const n=G.rinNote;if(!n||!G.F.rin||G.F.rin.camp!=="player")return "";
  return `<button class="px rinnote" data-act="rinread"><img src="${faceSrc("rin")}" alt=""><span><b>琳送来了报告</b><small>3周总结 · 点击阅读</small></span><i class="tdot2"></i></button>`;}
// v1.51: pets on the home card — tap once a week to play
function petsRowHTML(){const P=G.pets||[];if(!P.length)return "";return `<div class="petrow">${P.map((p,i)=>{const done=p.wk===gameWeek(G);
  return `<span class="petg"><button class="petchip ${done?"done":""}" data-act="petplay" data-v="${i}" ${done?"disabled":""} title="${esc(PETS[p.k].eff)}"><img class="peti" src="${petIcon(p.k)}" alt=""><span><b>${esc(p.name)}</b><small>${done?"玩过了 ✓":"去玩"}</small></span></button><button class="btn sm petren" data-act="petren" data-v="${i}" aria-label="重新命名${esc(p.name)}">命名</button></span>`;}).join("")}</div>`;}
/* v1.91.529 (Man): the season goal left Home — one thin line under Camp ▸ Honours */
function sgoalHTML(){if((G.season||1)<2||G.casual)return "";const g=sgOf(G);
  if(!g)return sgCanPick(G)?`<button class="sgline" data-act="mail"><b>🎯 今年的目标</b><span>还没选 · 丹师傅寄了信给你 ▸</span></button>`:"";
  const S=SGOAL[g.k],P=sgProgress(G),pct=g.done?100:Math.min(100,Math.max(Math.round(P.now/P.goal*100),g.k==="brand"?Math.round(P.mr/1500):0));
  const now=g.done?"达成":g.k==="star"?`${P.who?esc(P.who.name)+" ":""}+${P.now}/5 级`:g.k==="belt"?`腰带 ${P.now}/2 条`:`名望 +${P.now}/15 · 卖出 ${fmt(P.mr)}/${fmt(150000)}`;
  return `<div class="sgline${g.done?" ok":""}" style="--p:${pct}%"><b>🎯 ${S.n}</b><span>${now}</span></div>`;}
/* v1.91.357 (Man: weeks 1–3 felt crowded) — a new camp sees only what it needs; the rest opens in week 4 with a card saying what's new.
   Only camps started from this version (G.ob); older saves keep everything as it was. */
const OB_OPEN={tips:4,news:4,yt:4,xpop:12};
/* v1.91.516: camps on the one-thing-a-week timetable get news, the year event and the Christmas poster at week 7, and Kru Daeng's advice from the start */
const OB_OPEN2={tips:1,news:7,yt:7,xpop:12}; /* v1.91.571: the festival poster waits for week 12, like the festival letters */
function obOpen(k){try{return !(G&&G.ob&&(G.season||1)===1&&(G.week||1)<((typeof lean2==="function"&&lean2()?OB_OPEN2:OB_OPEN)[k]||1));}catch(e){return true;}}
/* v1.91.522: one week only — it used to stay four weeks until closed */
function obCardHTML(){if(!G.ob||(G.season||1)!==1||G.week!==(typeof lean2==="function"&&lean2()?7:4)||(G.flags&&G.flags.obSeen))return "";
  return `<section class="px guide obnew"><img class="gface" src="${faceSrc("coach")}" alt="丹师傅"><div class="gtxt"><b>🔓 拳馆上轨道了，解锁新功能</b>
    <ul>${typeof lean2==="function"&&lean2()?"":"<li><b>丹师傅的建议</b>每周都会出现在主页</li>"}<li><b>拳坛新闻</b>会在上方滚动，告诉你拳馆周围的动静</li>${typeof xmasOn==="function"&&xmasOn()&&evOpen(G)?`<li><b>圣诞活动</b>开始了</li>`:""}<li>可以在<b>设置 → 编辑角色</b>给经理取名、换装</li></ul></div>
    <button class="xbtn" data-act="obseen" aria-label="关闭">✕</button></section>`;}
function homeHTML(){const R=roster(G);
  let guide="";const nb=coachOn()&&G.guideHidden!==G.week&&typeof nbStep==="function"?nbStep():null;
  /* v1.91.561 (Man, 27 Dec): one slim row — his face, a few words, where it leads. The whole row is the button; without a page to go to, a tap opens the long version */
  const gRow=(who,alt,x,act,full)=>`<section class="px guide gs"><button class="gsb" ${act?`data-act="tipact" data-k="${act.k}" data-id="${act.id||""}" data-v="${act.v||""}" data-sub="${act.sub||""}"`:`data-act="tipmore" aria-expanded="${!!UI.tipOpen}"`}><img class="gface" src="${who}" alt="${alt}"><span>${esc(!act&&UI.tipOpen&&full?full:x)}</span>${act?`<b>${act.label} ▸</b>`:""}</button><button class="xbtn" data-act="hideguide" aria-label="关闭本周建议">✕</button></section>`;
  if(coachOn()&&G.guideHidden!==G.week&&G.week<=2&&!(G.season>1)&&!(G.gt&&!G.gtOff)&&!nb)guide=gRow(faceSrc("coach"),"丹师傅","训练、选活动、接比赛，然后结束本周");
  else if(coachOn()&&G.guideHidden!==G.week&&obOpen("tips")){const T=coachTips().filter(x=>x.s),urgent=T.find(x=>x.p>=9),t=nb&&!urgent?nb:T[0]&&(T[0].p>=8||G.week%4===0)?T[0]:null; /* v1.91.582 (Man, 29 Dec: "less teaching from Kru Daeng, not every week"): only what matters now (hurt, money, danger), ordinary advice once a month */ /* v1.91.516: a new camp sees its next step, unless something urgent (injury, money) comes first */
    if(t)guide=gRow(faceSrc("coach"),"丹师傅",t.s||t.t,t.act,t.t);}
  // v1.39: while Kru Daeng is on leave, Kati "runs" the camp and it shows
  if(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs&&G.guideHidden!==G.week&&rinIn()){const T=coachTips(true).filter(t=>t.p>=4&&t.s),t=T.length?T[G.week%Math.min(2,T.length)]:null;guide=t?gRow(faceSrc("rin","happy"),"琳",t.s,null,"根据我收集的数据："+t.t):"";}
  else if(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs&&G.guideHidden!==G.week){const KS=["丹师傅不在，我就让大家多跑了三圈。……我也跟着跑了","我学丹师傅吹哨子，结果吹出了鸭子叫","丹师傅打电话来问大家吃饭了没有。今天已经是第四通了","茉莉偷偷把训练场的音乐换成了乡村歌。我没拦……因为挺带劲的","丹师傅的训练表贴在墙上，可是字我一个都看不懂"];guide=gRow(faceSrc("kati","happy"),"卡蒂",KS[G.week%KS.length]);}
  const lv=campLevel(G);
  return `${obCardHTML()}<div class="homegrid">${(()=>{const r=[["mali",G.flags.maliRecruit],["rin",G.flags.rinRecruit]].filter(([id,ok])=>ok&&G.F[id].camp==="free").concat(G.region&&G.region.offers?G.region.offers.filter(id=>G.F[id]).map(id=>[id,1]):[]); /* v1.91.30: regional champions asking to join */
     return r.length?`<button class="px newfighter" data-act="tab" data-v="camp" data-sub="staff"><span class="newb">NEW!</span>${r.map(([id])=>`<img src="${faceSrc(id,"happy")}" alt="">`).join("")}<span><b>${r.map(([id])=>esc(G.F[id].name)).join("和")} 想加入拳馆</b><small>点击查看合约</small></span><span class="chev">▸</span></button>`:"";})()}${typeof REGION!=="undefined"&&REGION.visitBanner&&G.region?REGION.visitBanner(G):""}<section class="px camp-wrap"><div class="cvbox"><canvas class="campcv" width="640" height="360" data-camp="1" data-act="campmenu" role="button" aria-label="诗里猜拳馆全景 · 点击打开拳馆菜单"></canvas><button class="campcam" data-act="showcase" aria-label="拳馆炫耀卡">📸</button>${typeof cbBtn==="function"?cbBtn(G):""}${UI.campMenu?`<div class="cmenu" role="menu"><button class="btn sm gold" data-act="showcase">📸 拳馆炫耀卡</button><button class="btn sm" data-act="merchopen">📦 仓库</button><button class="btn sm" data-act="tab" data-v="camp" data-sub="hall">🏆 奖杯室</button><button class="btn sm" data-act="tab" data-v="camp" data-sub="decor">🎨 布置拳馆</button></div>`:""}${typeof REGION!=="undefined"&&G.region&&REGION.travelOk&&REGION.travelOk(G)?`<button class="tripvan${decorChoice(G,"vehicle")==="none"?" np":""}" data-act="rgtravel" aria-label="出发参加四区争霸"></button>`:""}
    </div>
    <div class="hlvrow">${homeLvHTML(lv)}${homeRepHTML()}${ytChipHTML()}</div>${homeWeekHTML()}${rinNoteHTML()}${petsRowHTML()}</section>
   <div class="side">${ofHTML()}${flBanHTML()}${guide}${fightTimelineHTML()}<div class="fgrid">${R.map(fighterChip).join("")}</div></div></div>`;}
/* v1.91.470 (Man, 15 Dec: "make it clean — which button do I press, the journey must be better"): the home page leads with one card — this week's goal in plain words, then the three weekly jobs in order, the next one lit; the camp level sits under it as a growth bar (old → modern camp) */
/* v1.91.517 (Man): the goal box is gone from Home (the Fights tab leads with it); the camp activity takes the whole row */
function homeWeekHTML(){const campOk=!!G.campUsed;
  return `<section class="hweek slim"><button class="hstep hs-camp${campOk?" ok":" next"}" data-act="campacts"><small>拳馆活动</small><b>${campOk&&CAMP_ACTIONS[G.campUsed]?"✓ 已选":"选择 ▸"}</b></button></section>`;}
/* v1.91.517 (Man): a thin caption joined to the camp picture — just which level the camp is; the rest is one tap away */
function homeLvHTML(lv){return `<button class="hlv" data-act="camplv" aria-label="拳馆等级 Lv.${lv} ${CAMP_LV_NAME[lv]}"><span class="hlv-t"><small>拳馆 Lv.${lv}</small><b>${CAMP_LV_NAME[lv]}</b><i class="hlm">Lv.${lv}</i></span><span class="chev">▸</span></button>`;}
/* v1.91.550 (Man, 25 Dec): reputation on the same line as the camp level, with how much is missing for the next step; tap for what each step gives */
function homeRepHTML(){const r=G.rep||0,N=repNext(G),nx=N&&N.T,left=nx?(Math.ceil((nx.min-r)*10-1e-6)/10).toFixed(1):"",show=nx&&!N.hold?Math.min(r,nx.min-.1):r; /* 39.96 reads 39.9, never "40.0, 0.1 to go" */
  return `<button class="hrep" data-act="repgraph"><span class="hlv-t"><small>名望 <i class="num">${show.toFixed(1)}</i></small><b>${!nx?"已达最高级":N.hold?`还差：${nx.lk.t}`:`还差 ${left} 升下一级`}</b></span></button>`;}
/* v1.91.284 (Man): desktop — the next six weeks at a glance, like a manager's fixture list; a bout opens the fights page */
function fightTimelineHTML(){const W=[0,1,2,3,4,5].map(i=>G.week+i);const B=(G.bookings||[]).filter(b=>G.F[b.a]&&G.F[b.b]);const nx=W.find(w=>B.some(b=>b.week===w));
  return `<section class="px ftl" aria-label="6周赛程"><div class="ftl-h"><b>赛程</b><span class="meta">未来6周</span></div><div class="ftl-row">${W.map((w,i)=>{const bs=B.filter(b=>b.week===w);
    return `<div class="ftl-c${i===0?" now":""}${bs.length?" has":""}${w===nx?" next":""}"><small>${i===0?"本周":""+w}</small>${bs.map(b=>`<button class="ftl-b" data-act="tab" data-v="fights" data-tip="${esc(G.F[b.a].name)} vs ${esc(G.F[b.b].name)} · ${esc(b.title||b.tierName||TIER[b.tier].name)}">${faceImg(G.F[b.a])}<span>vs ${esc(G.F[b.b].name)}</span></button>`).join("")||'<i class="ftl-x">·</i>'}</div>`;}).join("")}</div></section>`;}
function fighterMini(f){const c=condition(f);const nb=nextBooking(f);
  return `<button class="px fmini" data-act="fighter" data-id="${f.id}" aria-label="查看状态和资料：${esc(f.name)}">${faceImg(f)}<b>${esc(f.name)} <span class="lv">Lv.${lvOf(f)}</span></b>
    <div class="minis" data-tip="状态 ${c} · 疲劳 ${Math.round(f.fatigue)}"><span>状态</span>${mini(c,condColor(c))}<span>疲劳</span>${mini(f.fatigue,f.fatigue>=52?"var(--red)":"var(--warn)")}</div>
    <span class="meta">${f.injury?"<span class=\"redt\">受伤</span>":nb?`比赛 第${nb.week}周`:"空"}${skReady(f)?" · <span class=\"goldt\">技能！</span>":""}</span><span class="fmore">▸</span></button>`;}
/* v1.91.517 (Man: "too much empty space, put the status in order"): who and her next bout on the left, how tired she is in its own column on the right so the rows line up */
function fighterChip(f){const nb=G.bookings.find(b=>b.a===f.id),v=Math.round(f.fatigue),k=f.injury?4:v>70?3:v>55?2:v>30?1:0; /* v1.91.561 (Man): the label on one line, a gauge that fits, "fresh" and "hurt" easy to see */
  /* v1.91.522 (Man: "bigger picture, more detail"): a bust from her own full-size art (never enlarged), then one line each for the next bout, this week's training and how tired she is */
  const src=f.canon&&typeof STANDFIT!=="undefined"?stand(f.id,"fight","happy"):"",fit=src&&STANDFIT[src.split("/").pop().replace(/\.webp.*$/,"")],aw=isAway(G,f.id);
  return `<button class="px fchip" data-act="fighter" data-id="${f.id}" aria-label="查看状态和资料：${esc(f.name)}" style="--fc:${f.color||"var(--line)"}"><span class="fcf${fit?" bust":""}">${fit?`<img src="${src}" alt="" loading="lazy" style="--cx:${-fit[2]*100}%">`:faceImg(f)}</span><span class="fci"><span class="nm">${esc(f.name)} <span class="lv">Lv.${f.lvl}</span>${recChip(f)}${styleBadge(f)}</span>
    <span class="fcl"><small>比赛</small><span>${nb?`${nb.week===G.week?"本周":`还差 ${nb.week-G.week} 周`} vs ${esc(G.F[nb.b].name)}`:"无比赛"}</span></span>
    <span class="fcl"><small>训练</small><span>${aw?"不在拳馆":f.injury?"养伤中":PRESETS[f.plan.preset].name+(f.plan.preset==="rest"?"":" · "+INTENSITY[f.plan.intensity].name)}</span>${skReady(f)?`<em>★ 技能 ${f.sp}</em>`:""}</span>
    <span class="fcl fcx k${k}" aria-label="疲劳 ${v} / 100"><small>疲劳</small>${f.injury?"":`<i class="fcg" style="--v:${clamp(v,0,100)}%"></i>`}<b class="fcst">${PIC(["s_smile","sweat","sweat","dizzy","s_band"][k])}${f.injury?`受伤 · 还有${f.injury} 周`:fatWord(f.fatigue)}</b></span></span></button>`;}
/* v1.91.284 (Man): hover help on desktop — what each stat does */
const ATTR_TIP={punch:"拳法技术",kick:"腿法技术",knee:"膝法技术",elbow:"肘法技术",clinch:"内围箍颈",guard:"防住对手的攻击",foot:"步法和距离",counter:"反击的时机",power:"攻击的分量",speed:"攻击的速度",stamina:"耐力 · 比赛中的体力量",dur:"抗打能力",iq:"读懂比赛、选对招式",comp:"压力下的冷静"};
function projFatigue(f){return fatigueAfter(G,f,f.plan.preset,f.plan.intensity);}
function attrsHTML(f,showGain){const cap=stCap(f);return `<div class="attrs">${cap>20?`<p class="meta goldt lbcap">能力上限 ${cap} · 超过20的部分显示为金色</p>`:""}${ATTR_GROUPS.map(([g,ks])=>`<h4>${g}</h4>`+ks.map(k=>{const v=f.a[k],gn=f.gains&&f.gains[k];
  return `<div class="attr${cap>20?" lb":""}" data-tip="${ATTR_TIP[k]||""}"><span>${ATTR_LABEL[k]}</span><i style="--v:${v/cap*100}%;--m:${20/cap*100}%;--c:${v>20?20/v*100:100}%"></i><b class="num">${v.toFixed(1)}${showGain&&gn>=.05?`<span class="up">+${gn.toFixed(1)}</span>`:""}</b></div>${k==="stamina"?`<p class="meta statank">⚡ 比赛体力槽 ${STA_TANK(f)} · 耐力超过15后，每点体力槽 +2</p>`:""}`;}).join("")).join("")}</div>`;}
/* v1.91.389: story training pop-up in the Quick Mode hub layout — pixel menu tiles either side of her, one description under her, one intensity bar */
function fpTrainHub(f,free){const cur=f.plan.preset,lk=!free&&trLocked(f),dsc=k=>esc((PRESETS[k].desc||"").split(":").pop().trim());
  const L=[["balanced","平衡","⚖"],...QH_L],sp=k=>typeof sparPresetHit==="function"&&sparPresetHit(G,f,k),btn=([k,t,ic])=>`<button class="qh-m ${cur===k?"on":""}${sp(k)?" sup":""}" data-act="preset" data-f="${f.id}" data-v="${k}" title="${dsc(k)}${sp(k)?` · 对练：${esc(G.F[sparMate(G,f.id)].name)} +${Math.round(sparPresetGain(G,f,k)*100)}%`:""}" aria-pressed="${cur===k}" ${lk||f.injury&&k!=="rest"?"disabled":""}>${sp(k)?sparTag(G,f,k):""}<span class="qh-ic" aria-hidden="true">${ic}</span><b>${t}</b></button>`;
  return `<div class="fp-qh" style="--qc:${(typeof QP_COL!=="undefined"&&QP_COL[f.id])||"#d9373b"}"><div class="qh-main">
    <div class="qh-col">${L.map(btn).join("")}</div>
    <div class="qh-stage"><div class="qh-scene" style="background-image:url(${ASSET}${gymBg()})"><canvas width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas></div>
     <div class="qh-tag"><b>${esc(f.name)}</b><span>Lv.${f.lvl} · ${esc(f.camp==="player"?"诗里猜拳馆":"")}</span></div>
     <div class="qh-pre ${lk?"ok":""}"><b>${isAway(G,f.id)?"不在拳馆":f.injury?`养伤 · 还有 ${f.injury} 周`:PRESETS[cur].name+(cur==="rest"?"":" · "+INTENSITY[f.plan.intensity].name)}${lk?" ✓":""}</b>${f.injury?"":`<small>${dsc(cur)}</small>`}</div></div>
    <div class="qh-col">${QH_R.map(btn).join("")}</div></div>
   ${typeof sparLineHTML==="function"&&!f.injury?sparLineHTML(G,f):""}
   <div class="qh-row">${cur==="rest"||f.injury?`<div class="qh-int off" role="group" aria-label="强度"><span class="qh-il">强度</span><span class="qh-inote">${f.injury?"受伤，不训练":"休息不分强度"}</span></div>`:`<div class="qh-int" role="group" aria-label="强度"><span class="qh-il">强度</span>${Object.entries(INTENSITY).map(([k,i])=>`<button class="int-${k}" data-act="intensity" data-f="${f.id}" data-v="${k}" aria-pressed="${f.plan.intensity===k}" ${lk?"disabled":""}>${i.name}</button>`).join("")}</div>`}${fatGauge(f.fatigue,projFatigue(f))}</div>
   ${free?"":(()=>{try{const A=trainAdvice(f);return A&&A.why?`<div class="qh-coach"><img src="${faceSrc("coach")}" alt=""><p><b>${coachNm()}</b> ${esc(A.why)}</p></div>`:"";}catch(e){return "";}})()}</div>`;}
function presetPicker(f){return `<div class="tgrid">${Object.entries(PRESETS).filter(([k])=>prOn(k)).map(([k,p])=>`<button data-act="preset" data-f="${f.id}" data-v="${k}" ${trLocked(f)?"disabled":""} aria-pressed="${f.plan.preset===k}" title="${p.desc}">${p.name}</button>`).join("")}</div>
  <div class="tgrid three" role="group" aria-label="强度">${Object.entries(INTENSITY).map(([k,i])=>`<button class="int-${k}" data-act="intensity" data-f="${f.id}" data-v="${k}" aria-pressed="${f.plan.intensity===k}">${i.name}</button>`).join("")}</div>`;}
const AX_PRESET={"拳":"punch","腿":"kick","膝和肘":"knee","防守":"defense","体能":"cond","心理":"defense"};
// v1.14: advice follows the engine's real bonuses (prep in fight week, counter preset before it) and picks a safe intensity
function projF(f,p,i){return fatigueAfter(G,f,p,i);}
function safeInt(f,p,cap){for(const i of ["heavy","normal","light"])if(!(i==="heavy"&&heavyRun(f)>=2))if(INTENSITY[i]&&projF(f,p,i)<=cap)return i;return "light";}
function trainAdvice(f){const b=nextBooking(f);const wk=b?b.week-G.week:99;const op=b?G.F[b.b]:null;const W={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"};
  if(f.injury)return {p:"rest",i:"light",why:`伤还没好，还要 ${f.injury} 周，先休息`};
  if(f.fatigue>=52||projF(f,"cond","light")>68)return {p:"rest",i:"light",why:`疲劳 ${Math.round(f.fatigue)}。硬撑容易受伤，这周休息吧`};
  if(b&&wk===0)return {p:"prep",i:"light",why:`本周有比赛。轻量备战，可得状态加成${f.counterPrep?" 克制加成还在":""}${projF(f,"prep","light")<=PEAK.fat?" 以巅峰状态登台吧":""}`};
  // v1.19.2: the week before a fight, stepping into the ring fresh matters more than one more hard session
  if(b&&wk===1&&projF(f,"prep","light")>30)return {p:"rest",i:"light",why:`下周就比赛了，疲劳 ${Math.round(f.fatigue)} 还很高。累着上台很快就没力，先歇够`};
  if(b&&wk<=2){const cp=counterPreset(op),cap=wk===1?30:50;
    if(scouted(op.id))return {p:cp,i:safeInt(f,cp,cap),why:`${op.name}${COUNTER_WHY[cp]} 练“${PRESETS[cp].name}”可得克制加成，比赛那周再备战`};
    const bk=oppKnown(G,op.id);if(bk&&bk.last.cp)return {p:bk.last.cp,i:safeInt(f,bk.last.cp,cap),why:`我还记得${op.name}，在第${bk.last.season}年见过 第${bk.last.wk}周。当时先练“${COUNTER_WHY[bk.last.cp]} 练“${PRESETS[bk.last.cp].name}”。不过她可能有新招，看录像更保险`};
    const C=twCoach(f);if(C)return {p:C.p,i:safeInt(f,C.p,cap),why:`还摸不清${op.name}的路数，看过录像才能练克制打法。这段时间先练「${PRESETS[C.p].name}」，${TW_WHY[C.p]}`};
    const [w,p]=weakPick(f);
    return {p,i:safeInt(f,p,cap),why:`还摸不清${op.name}的路数。看了录像才能做克制训练，这段时间先补${w[0]}`};}
  {const C=twCoach(f);if(C)return {p:C.p,i:safeInt(f,C.p,b?58:65),two:{pick:{p:C.p,i:safeInt(f,C.p,b?58:65)},alt:{p:C.alt,i:safeInt(f,C.alt,b?58:65)}},why:`这段时间练「${PRESETS[C.p].name}」会让她更容易赢，因为${TW_WHY[C.p]}`};}
  const [w,p,rot]=weakPick(f);const i=safeInt(f,p,b?58:65);
  // v1.18: no fight close → coach lays out two roads (own style vs patch the hole) and lets the player choose
  const ms=mainStyle(f);if(ms!==p){const si=safeInt(f,ms,b?58:65);
    return {p,i,two:{weak:{p,i,w:w[0],v:w[1],rot},strong:{p:ms,i:si}},why:`暂时没有近期比赛。两条路，你自己定`};}
  return {p,i,why:rot?`练“${PRESETS[f.plan.preset].name}”已经连练好几周了，换着补一补${w[0]}吧${i==="heavy"?" 还很有精神，可以练狠一点":""}`:`现在的弱点是${w[0]}，先补这个${i==="heavy"?" 还很有精神，可以练狠一点":""}`};}
// v1.17: pick the preset that actually trains the weak spot (knee vs elbow), and rotate after 2 weeks on the same thing
function weakPick(f){const a=f.a;const ax=RADAR_AX.map(([n,fn])=>[n,fn(a)]).sort((x,y)=>x[1]-y[1]);
  const pre=n=>n==="膝和肘"?((a.knee+a.clinch)/2<=a.elbow?"knee":"elbow"):n==="心理"?"defense":AX_PRESET[n];
  let k=0;const streak=(f.trainLog||[]).slice(-2);if(streak.length===2&&streak.every(x=>x===pre(ax[0][0])))k=1;
  return [ax[k],pre(ax[k][0]),k===1];}
function planTip(f){const b=nextBooking(f);if(!b||f.injury)return "";const op=G.F[b.b];
  if(!scouted(op.id)){const bk=oppKnown(G,op.id);return `<div class="kv-row"><span>比赛计划 第${b.week}周</span><b class="dim">${bk?`来自上次比赛：${op.name}擅长${attrName(bk.last.top)} · 看录像更新`:`先看录像：${op.name}。看了我才能给你计划`}</b></div>`;}
  const A=adviseCached(f.id,op.id,b.rounds||3);const a=(tapeSnap(op)||op).a;const tg=a.stamina<=Math.min(a.foot,a.guard)?"body":a.foot<=a.guard?"legs":"head";
  return `<div class="kv-row"><span>比赛计划 第${b.week}周</span><b class="goldt">${PLANS[A.best].name} · ${TGT[tg]}</b></div><p class="meta">${op.name}弱点是${oppIntel(op).weak} · 比赛那周用“备战”可得状态加成</p>`;}
function masteryLine(f){const s=mainStyle(f),v=styleVal(f,s),m=mastery(f);
  return m?`流派精通：${STYLE_NAME[s]} ${Math.round(m*100)}%`:`流派：${STYLE_NAME[s]} ${v.toFixed(1)}/${MASTERY_AT} 还没到精通`;}
function twoRoads(f,T){if(T.pick){const own=mainStyle(f),[wx,wp]=weakPick(f),cur=f.plan.preset;
    const card=(r,t)=>`<div class="road ${cur===r.p?"on":""}"><b>${t}</b><span class="rp" data-tw="${r.p}" data-f="${f.id}">${planName(r.p,r.i)}</span><span class="up">+ ${TW_WHY[r.p]}</span>${r.p===own?`<span class="up">+ 正是她擅长的路线</span>`:r.p===wp?`<span class="up">+ ${esc(wx[0])}是现在的弱点（${wx[1].toFixed(1)})</span>`:""}</div>`;
    return `<div class="roads">${card(T.pick,"师傅选这条")}${card(T.alt,"也可以选这条")}</div>`;}
  const s=T.strong,w=T.weak,m=mastery(f),v=styleVal(f,s.p);const cur=f.plan.preset;
  const pro=m>=1?`精通已满。继续练，数值还是会涨`:m?`主要武器更准更狠（现在 ${Math.round(m*100)}%)`:`还差 ${(MASTERY_AT-v).toFixed(1)} 点就会解锁“流派精通”） ${STYLE_NAME[s.p]}更准更狠`;
  return `<div class="roads">
   <div class="road ${cur===s.p?"on":""}"><b>路线1 · 强化擅长</b><span class="rp" data-tw="${s.p}" data-f="${f.id}">${planName(s.p,s.i)}</span>
    <span class="up">+ ${pro}</span><span class="up">+ 自己的流派，上限来得慢</span><span class="dn">− ${esc(w.w)}还是会被对手钻空子</span></div>
   <div class="road ${cur===w.p?"on":""}"><b>路线2 · 补足弱点</b><span class="rp" data-tw="${w.p}" data-f="${f.id}">${planName(w.p,w.i)}</span>
    <span class="up">+ ${esc(w.w)}最低（${w.v.toFixed(1)}）。低的数值涨得快</span><span class="up">+ 对手更难找到破绽</span><span class="dn">− 主要武器不会变利</span></div></div>`;}
const DRILL_ROW={punch:"punch",elbow:"punch",defense:"punch",balanced:"punch",kick:"knee",knee:"knee",cond:"knee"};
const DRILL_Q={perfect:"完美！",good:"不错",ok:"还行"};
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
  const res=D.done?`<div class="dres"><b class="${D.bonus>=8?"goldt":""}">${D.bonus>=10?"练得太棒了！":D.bonus>=6?"练得不错":"总算撑过来了"}</b>
     <span>本周训练加成 <b class="goldt">+${D.bonus}%</b></span><span class="meta">${esc(planName(f.plan.preset,f.plan.intensity))} → ${at}</span>
     ${(()=>{const n=!G.casual&&typeof tsNext==="function"?tsNext(f.id):null;return n?`<div class="mfoot drnx"><button class="btn" data-act="dskip">好</button><button class="btn primary" data-act="drnext" data-id="${n.id}">下一位：${esc(n.name)} ▸</button></div>`:`<div class="mfoot"><button class="btn primary" data-act="dskip">好</button></div>`;})()}</div>`
   :`<div class="dctl">${drillGaugeHTML(D)}<span class="dcpips">${Array.from({length:D.need},(_,i)=>`<i class="${D.res[i]||""}">${D.res[i]?DRILL_Q[D.res[i]]:""}</i>`).join("")}</span>
     <button class="btn primary big dtap" data-act="dtap" ${D.taps>=D.need?"disabled":""}>${DRILL_ROW[f.plan.preset]==="knee"?"踢！":"出拳！"}</button><button class="btn sm ghost" data-act="dskip">跳过</button></div>`;
  return `<h2>训练：${esc(P.name)} · ${esc(f.name)}</h2><p class="meta">指针进入金色区时按下，共 ${D.need} 次。越准，训练加成越高 · ${({light:"轻量：指针慢、区域宽，每次完美 +3%",normal:"普通训练：每次完美 +6%",heavy:"高强度：指针快、区域窄，每次完美 +7.5%"})[f.plan.intensity]||""}</p>${UI.trSay&&UI.trSay.id===f.id?trSayHTML(f):""}
   <div class="drillstage" style="background-image:url(${ASSET}${gymBg()})"><canvas width="720" height="400" data-drill="${f.id}"></canvas></div>${res}`;}
function adviceHTML(id){const f=G.F[id],A=trainAdvice(f);const same=f.plan.preset===A.p&&(A.p==="rest"||f.plan.intensity===A.i);
  if(A.two&&!A.two.pick&&!TW.bad){twAsk(f);return `<h2>${coachNm()}建议 · ${esc(f.name)}</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>让我先看看她的状态…</span></div>
   <div class="kv-row"><span>现在</span><b>${planName(f.plan.preset,f.plan.intensity)}</b></div>
   <div class="mfoot roadbtns"><button class="btn primary" data-act="closeModal">关闭</button></div>`;} /* v1.91.535: the first look takes a few seconds, then this sheet fills in by itself */
  if(A.two)return `<h2>${coachNm()}建议 · ${esc(f.name)}</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>${esc(A.why)}</span></div>
   <div class="kv-row"><span>现在</span><b>${planName(f.plan.preset,f.plan.intensity)}</b></div>${twoRoads(f,A.two)}
   ${planTip(f)}<p class="meta">${masteryLine(f)} · 师傅只是给意见，你自己决定</p>
   <div class="mfoot roadbtns"><span class="meta">可以在“训练内容”按钮自己安排</span><button class="btn primary" data-act="closeModal">关闭</button></div>`;
  return `<h2>${coachNm()}建议 · ${esc(f.name)}</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>${esc(A.why)}</span></div>
   <div class="kv-row"><span>现在</span><b>${planName(f.plan.preset,f.plan.intensity)}</b></div>
   <div class="kv-row"><span>师傅建议</span><b class="goldt">${planName(A.p,A.i)}</b></div>
   ${planTip(f)}<p class="meta">${same?"现在的安排和我想的一样":"我只是给个意见，决定权在你"}</p>
   <div class="mfoot roadbtns"><button class="btn primary" data-act="closeModal">关闭</button></div>`;}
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
  return `<div class="tvbar seg" role="group" aria-label="视图"><button data-act="tview" data-v="cards" aria-pressed="${tv==="cards"}">卡片</button><button data-act="tview" data-v="table" aria-pressed="${tv==="table"}">选手表</button><button data-act="tview" data-v="spar" aria-pressed="${tv==="spar"}">对练搭档</button></div>
   ${flOk()&&R.length>1?flBarHTML(R)+(tv==="cards"&&trAllBtn(R)?`<div class="spbar">${trAllBtn(R)}</div>`:""):R.length>1&&typeof sparHTML==="function"?`<div class="spbar"><button class="btn sm${tv==="spar"?" gold":""}" data-act="tview" data-v="${tv==="spar"?"cards":"spar"}">${tv==="spar"?"◂ 返回训练页":`🤝 对练搭档 · ${sparS(G).p.length} 对${sparS(G).auto?" · 自动":""}${typeof featTag==="function"?featTag("spar"):""}`}</button>${tv==="cards"?trAllBtn(R):""}</div>`:""}   <div class="trwrap tv-${tv}">${tv==="spar"?sparHTML():""}${rosterTableHTML(R)}<div class="tcards">${R.map(f=>tcard(f,trLocked(f))).join("")}</div>${tv==="cards"?trAllHTML(R):""}</div>`;}
/* v1.91.477 (journey review: confirming each fighter every week is the most repeated chore): one sticky button at the bottom of the training cards confirms everyone still unconfirmed with the programme already set */
/* v1.91.517 (Man: empty space beside "คู่ซ้อม"): on phones the confirm-all button fills that row and no longer floats over the cards */
function trAllBtn(R){if(typeof gtOn==="function"&&gtOn())return "";const n=R.filter(f=>!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f)).length;return n>1?`<button class="btn sm primary" data-act="tlockall">全部确定（${n})</button>`:"";}
function trAllHTML(R){if(typeof gtOn==="function"&&gtOn())return "";const todo=R.filter(f=>!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f));if(todo.length<2)return "";
  return `<div class="trall"><button class="btn primary" data-act="tlockall">确定所有训练（${todo.length} 人）</button><small>按每个人现有的安排进行 · 跳过训练小游戏</small></div>`;}
/* v1.91.284 (Man): on desktop the fighter profile opens as a side panel; a row of faces on top switches fighter without closing it */
function fswitchHTML(id){const f=G.F[id];if(!f||f.camp!=="player")return "";const R=roster(G);if(R.length<2)return "";
  return `<div class="fswitch" role="group" aria-label="切换选手">${R.map(x=>`<button data-act="fighter" data-id="${x.id}" data-v="${UI.ptab||"over"}" ${x.id===id?'aria-current="true"':""} aria-label="${esc(x.name)}">${faceImg(x)}</button>`).join("")}</div>`;}
/* v1.91.284 (Man): a squad table like a football-manager game, desktop only — every fighter in one view, click a heading to sort */
const RT_ATTR=["punch","kick","knee","elbow","clinch","guard","stamina"];
function rtVal(f,k){const nb=nextBooking(f);return k==="name"?f.name:k==="lvl"?f.lvl:k==="ovr"?ovr(f.a):k==="cond"?condition(f):k==="fat"?f.fatigue:k==="next"?(nb?nb.week:999):k==="prog"?(f.injury?"~":PRESETS[f.plan.preset].name):f.a[k];}
function rtTone(v){return v>=16?"t4":v>=13?"t3":v>=10?"t2":"t1";}
function rosterTableHTML(R){const S=UI.rsort||{k:"ovr",d:-1};const on=k=>S.k===k?" son":"";const fl=UI.rsortT&&Date.now()-UI.rsortT<600;const st=UI.stampIds||[];
  const todo=R.filter(f=>!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f));const rows=[...R].sort((x,y)=>{const a=rtVal(x,S.k),b=rtVal(y,S.k);return (typeof a==="string"?a.localeCompare(b,"th"):a-b)*S.d;});
  const tip={ovr:"全部能力的平均",cond:"赛前状态 · 疲劳和受伤会让它下降",fat:"疲劳 · 超过70有受伤风险，比赛中很快没力",next:"下一场已接的比赛",prog:"本周训练内容",stamina:"耐力 · 比赛中的体力量"};
  const H=(k,t,cls="")=>`<th class="${cls}${S.k===k?" on":""}" aria-sort="${S.k===k?(S.d>0?"ascending":"descending"):"none"}"><button data-act="rsort" data-v="${k}"${tip[k]?` data-tip="${tip[k]}"`:""}>${t}${S.k===k?(S.d>0?" ▲":" ▼"):""}</button></th>`;
  return `<div class="rtable px${fl?" flash":""}">${todo.length>1?`<div class="rt-top"><button class="btn sm gold" data-act="tlockall">全部确定（${todo.length} 人）</button><span class="meta">按现有安排进行 · 跳过训练小游戏</span></div>`:""}<table><thead><tr>${H("name","选手","l")}${H("lvl","Lv")}${H("ovr","综合")}${RT_ATTR.map(k=>H(k,ATTR_LABEL[k])).join("")}${H("cond","状态")}${H("fat","疲劳")}${H("next","下一场","l")}${H("prog","训练内容","l")}<th></th></tr></thead><tbody>
   ${rows.map(f=>{const L=trLocked(f),nb=nextBooking(f),c=condition(f),pf=projFatigue(f),op=nb&&G.F[nb.b];
    const si=st.indexOf(f.id);return `<tr class="${f.injury?"inj":""}${si>=0?" stamp":""}"${si>=0?` style="--sd:${si*.14}s"`:""}><td class="l${on("name")}"><button class="rtn" data-act="fighter" data-id="${f.id}">${faceImg(f)}<b>${esc(f.name)}</b>${f.sp>0?"<span class=\"pill gold\">技能</span>":""}${f.injury?"<span class=\"pill red\">受伤</span>":""}</button></td>
     <td class="num${on("lvl")}">${f.lvl}</td><td class="num rtovr ${rtTone(ovr(f.a))}${on("ovr")}">${ovr(f.a).toFixed(1)}</td>${RT_ATTR.map(k=>{const g=(f.gains&&f.gains[k])||0;return `<td class="num ${rtTone(f.a[k])}${on(k)}"${g>=.05?` data-tip="上周 +${g.toFixed(1)}"`:""}>${f.a[k].toFixed(1)}${g>=.05?'<i class="rtup">▲</i>':""}</td>`;}).join("")}
     <td class="${on("cond").trim()}"><span class="rtbar" data-tip="状态 ${c}"><i style="--v:${c}%;--c:${condColor(c)}"></i></span></td>
     <td class="${on("fat").trim()}"><span class="rtbar" data-tip="当前疲劳 ${Math.round(f.fatigue)} · 本周训练后 ${Math.round(pf)}${pf>70?" · 有受伤风险":""}"><i style="--v:${Math.round(f.fatigue)}%;--c:${f.fatigue>70?"var(--red)":f.fatigue>=52?"var(--warn)":"var(--green)"}"></i><small class="num">${Math.round(f.fatigue)}</small></span></td>
     <td class="l${on("next")}">${nb&&op?`<span class="meta">第${nb.week}周</span> ${esc(op.name)}`:'<span class="meta">—</span>'}</td>
     <td class="l${on("prog")}">${isAway(G,f.id)?"<span class=\"meta\">不在</span>":f.injury?"<span class=\"meta\">养伤中</span>":`<button class="rtp" data-act="tpick" data-id="${f.id}">${PRESETS[f.plan.preset].name}${f.plan.preset==="rest"?"":` · ${INTENSITY[f.plan.intensity].name}`}</button>`}</td>
     <td>${f.injury||isAway(G,f.id)?"":autoOn(f)?"<span class=\"tc-ok auto\">↻ 沿用中</span>":flLock(f)?"<span class=\"tc-ok auto\">自动</span>":L?`<span class="tc-ok${si>=0?" stampok":""}">✓</span>`:`<button class="btn sm gold" data-act="tlock" data-id="${f.id}">确定</button>`}</td></tr>`;}).join("")}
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
  const lead=[rest?`休息 ${rest}`:"",P.length?`比赛计划 ${P.length}`:"",blind?`还没看录像： ${blind}`:""].filter(Boolean).join(" · ");
  const rows=ids.map(id=>{const f=G.F[id],t=adv[id],bs=P.filter(b=>b.a===id);
    const ic=!t?"":t.p==="rest"?"😴":t.p==="prep"?"🥊":"💪";
    const prog=t?`<span class="cqp ${t.p==="rest"?"rest":""}"><i class="cico">${ic}</i>${esc(planName(t.p,t.i))}</span>`:`<span class="cqp keep">和之前一样</span>`;
    const fl=bs.map(b=>{const op=G.F[b.b],c=coachPick(b);return `<span class="cqf">🥊 ${esc(op?op.name.split(" ")[0]:"")} 第${b.week}周 · ${esc(PLANS[c.pl].name)}${scouted(b.b)?"":`<em> · 还没看录像</em>`}</span>`;}).join("");
    const det=[t?esc(t.two&&!t.two.pick?"近期没有比赛，先帮你选了补弱点的路":t.why):"",...bs.map(b=>{const op=G.F[b.b],sc=scouted(b.b),cost=scoutCost(b.b);return sc?`对手的录像看过了 · 这个计划最有利`:`还没看录像：${esc(op?op.name:"")}，所以先用平衡计划 <button class="btn sm" data-act="scout" data-v="${b.b}" ${G.cash<cost?"disabled":""}>${scoutLabel(b.b)}</button>`;})].filter(Boolean).map(x=>`<p>${x}</p>`).join("");
    return `<details class="cqrow"><summary><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(f.name)}</b><span class="cqr">${prog}${fl}</span><i>›</i></summary>${det}</details>`;}).join("");
  return `<div class="wnew cq"><div class="cqh"><img src="${faceSrc("coach")}" alt=""><div><h2>本周计划 · ${coachNm()}</h2><p class="lead">${lead}</p></div></div>
   <div class="cqlist">${rows}</div>
   <p class="meta wnhint">点名字看理由 · 想单独调整，就点那个人的卡片</p></div>
   ${coachAllOn(G)?"":`<p class="meta wnhint">🔒 拳馆有5位选手、丹师傅 Lv.3 后，就能一次确定全馆训练（现在 ${roster(G).length} 人 · Lv.${G.fac.daeng||1})</p>`}
   <div class="mfoot"><button class="btn" data-act="closeModal">关闭</button>${coachAllOn(G)?`<button class="btn gold" data-act="coachall">按师傅的建议确定</button>`:""}</div>`;}
/* v1.91.238 (Man): heavy/light finally matter — stale after 3 heavy weeks, peak form after a light week before a fight */
function peakSoon(f){const b=nextBooking(f);return !!(b&&b.week===G.week&&!f.injury&&(f.plan.preset==="rest"||f.plan.intensity==="light")&&projFatigue(f)<=PEAK.fat);}
function intHint(f){const n=heavyRun(f),b=nextBooking(f),wk=b?b.week-G.week:99;
  const t=f.plan.intensity==="heavy"&&n>=2?`<b class="redt">连续高强度 ${n} 周</b>，身体到极限了，训练效果只剩 ${Math.round(HEAVY_STALE*100)}%，士气也会下降 · 换成普通强度练一周，再回来加强`
   :wk===0?`本周比赛 · 练<b>轻量</b>且疲劳不超过 ${PEAK.fat} 就能进入<b class="goldt">巅峰状态</b>：满体力，比赛状态更高`
   :`高强度＝效果最大但容易累 · 最多连续2周 · 比赛那周练轻量可达到巅峰`;
  return `<p class="meta inthint">${t}</p>`;}
/* v1.91.238 (Man): the old gauge's white tick read as noise. Solid = fatigue she keeps, stripes = what this week adds, faded = what she recovers */
const fatWord=v=>v>70?"有受伤风险！":v>55?"相当疲劳":v>30?"有点累":"精神好";
function fatGauge(now,nx){now=Math.round(clamp(now,0,100));nx=Math.round(clamp(nx,0,100));const d=nx-now,bc=nx>70?"var(--red)":nx>55?"var(--warn)":"var(--green)";
  return `<div class="fatg2" data-tip="当前疲劳 ${now} → 本周训练后 ${nx}${nx>70?" · 超过70有受伤风险":""}"><span class="fl">疲劳</span><i class="fg2 ${d>0?"up":"down"}" style="--lo:${Math.min(now,nx)}%;--hi:${Math.max(now,nx)}%;--bc:${bc}"></i><span class="fv fw ${nx>55?"redt":nx>30?"warnt":"greent"}">${fatWord(nx)}</span></div>`;}
/* v1.91.352 (Man: picking her programme yourself should feel alive) — her one-line reaction when you confirm a programme on her card */
const TR_SAY={"kati":{"rest":["要休息啊……好吧。但是让我做做拉伸","我会好好睡一觉，变得更强再回来！"],"prep":["比赛快到了，我准备好了。爷爷一定也在看着","我要把计划记进身体里，上了台就不会犹豫"],"tired":["我没事……大概","腿有点沉，不过经理说练我就练！"],"again":["又是同样的训练！太好了，我还没练够呢"],"balanced":["每样都练一点，跟爷爷教的一样"],"punch":["拳头狠不够，还得打对地方。我记得！"],"kick":["练腿！今天的沙袋最好有心理准备"],"knee":["膝和箍颈，谁也别想从我手里挣脱"],"elbow":["肘！我等这个等了一整周！"],"defense":["防守和反击……我会沉住气的，我保证"],"cond":["跑步吗？我要比寺庙的钟声更早到！"],"heavy":["高强度！我就喜欢这种！","我会拼尽全力，经理别担心！"],"light":["轻量也好，我先攒着力气"]},"mali":{"rest":["休息吗～？那茉莉去帮阿丹姨做点心啦","茉莉要睡个饱饱的午觉～"],"prep":["比赛快到了，茉莉要把脚步练得轻轻的","备战～茉莉绝对不会忘记计划的"],"tired":["茉莉还在笑哦……不过茉莉的腿已经笑不出来了","好呀～要是茉莉在拳台上睡着了，不许笑哦"],"again":["和之前一样～这次茉莉会比上周做得更好！"],"balanced":["平衡训练～就像编花环，每朵花都要一样漂亮"],"punch":["练拳！茉莉天天编花环，手可快了～"],"kick":["练腿～茉莉个子小，踢起来声音可大了！"],"knee":["练膝吗？那茉莉得跳高一点才行～"],"elbow":["内围肘法～茉莉会悄悄靠过去，不让她发现"],"defense":["防守和反击～？茉莉再也不逃了！"],"cond":["跑步～？三万步，小意思啦"],"heavy":["高强度呀～好的，茉莉不闹脾气！","练得这么狠，爸爸也一定会高兴的～"],"light":["轻量～茉莉要一边唱歌一边练"]},"rin":{"rest":["休息。从数据来看也是对的，我不反对","休息日我会看对手的录像。……这也算休息吗"],"prep":["计划我整理成三页笔记了。这一场算得出来","备战。能避免的失误，我会全部避免"],"tired":["我的疲劳超过建议值了。……不过既然你确定，我就相信你","我会做。但请记录下来：我提醒过了"],"again":["同样的训练。样本又多了一份"],"balanced":["平衡训练。误差小，我喜欢"],"punch":["练拳。每一拳我都会数着节奏"],"kick":["练腿。胯的角度是45度，我会量"],"knee":["膝和箍颈。关键是重心，我会压低"],"elbow":["内围肘法。距离最短，失误也最少"],"defense":["防守和反击。看穿比赛是我最拿手的"],"cond":["跑步。步数目标已经设好了"],"heavy":["高强度。我不会抱怨，只会做记录","身体承受得了这个负荷，我确认过了"],"light":["轻而准。这样消耗最划算"]},"ploy":{"rest":["休息……不习惯，不过我会休息","休息可以。但我还是会五点醒来"],"prep":["比赛快到了。计划要练到闭着眼也做得出来","备战。照爸爸教的，一步都不跳"],"tired":["膝盖还撑得住……帮我看着点","有点吃力，但我不会退"],"again":["再来一次。你真像我爸"],"balanced":["平衡训练。好，先把根基打稳"],"punch":["练拳。好，要轻，但要有分量"],"kick":["练腿。远距离是我拿手的"],"knee":["膝和箍颈。脖子我会牢牢按住"],"elbow":["肘。不错。内围没人喜欢，可是得会"],"defense":["防守和反击。我等对手犯错"],"cond":["跑步。好，我的腿从来不拒绝跑步"],"heavy":["高强度。行，不会让你失望","高强度……爸爸看到会笑吧"],"light":["轻量。知道了，我把力气留给比赛那天"]},"fah":{"rest":["休息！？……好吧。珐、珐才不累呢！","休就休！让你见识一下珐有多能睡！"],"prep":["比赛快到了！计划要塞进脑子里。才不是因为你叫珐做的！","备战！谁敢来吵珐，珐就踢飞谁！"],"tired":["珐没事！！……别用那种眼神看我！","又是高强度……行！不过晚饭你请！"],"again":["又一样！才没有腻呢……就一点点啦"],"balanced":["平衡训练？好无聊！……算了，行吧"],"punch":["练拳！珐要把沙袋打穿！"],"kick":["练腿！这是珐的拿手招！你给我好好看着！"],"knee":["练膝！敢来箍珐脖子的人都会后悔！"],"elbow":["练肘！老虎就是要有牙！"],"defense":["防守……珐讨厌等！不过试试看吧"],"cond":["跑步！？珐连隔壁的狗都跑得赢！"],"heavy":["就该高强度！轻的才不适合珐！","高强度就高强度！才不是为了你！"],"light":["轻量……你觉得珐不行吗！？……算了，好吧"]},"any":{"rest":["先休息一下，回来再拼尽全力"],"prep":["比赛快到了，准备好了！"],"tired":["有点累，不过还行"],"again":["和之前一样，收到！"],"balanced":["平衡训练，收到"],"punch":["练拳，来吧！"],"kick":["练腿，上！"],"knee":["膝和箍颈，收到！"],"elbow":["内围肘法，来吧！"],"defense":["防守和反击，沉住气"],"cond":["跑步！我出发了"],"heavy":["高强度就高强度，没问题！"],"light":["轻量，先攒着力气"]}};
function trSayPick(f){const S=TR_SAY[f.id]||TR_SAY.any,p=f.plan.preset,it=f.plan.intensity,T=f.trainLog||[],r=Math.random();
  const k=p==="rest"?"rest":p==="prep"?"prep":it==="heavy"&&(f.fatigue>=55||heavyRun(f)>=2)?"tired":T[T.length-1]===p&&r<.5?"again":it==="heavy"&&r<.4?"heavy":it==="light"&&r<.4?"light":p;
  const a=S[k]||S[p]||S.balanced;let t=a[Math.floor(Math.random()*a.length)];if(a.length>1&&t===UI.trSayLast)t=a[(a.indexOf(t)+1)%a.length];UI.trSayLast=t;return t;}
const trSayHTML=f=>`<div class="trsay"><img class="cav" src="${faceSrc(f.id,"happy")}" alt=""><p>${esc(UI.trSay.t)}</p></div>`;
/* v1.91.517 (Man: "drop the skill-up notices and everything that isn't about training; I should see 2.5–3 cards at once"): picture, name + style, fatigue, sparring partner in one line, two buttons */
function tcard(f,L){const pf=projFatigue(f),aw=isAway(G,f.id),au=autoOn(f),m=typeof sparMate==="function"&&!f.injury&&!aw?sparMate(G,f.id):null,mo=m&&sparOn(G,f.id);
  const say=UI.trSay&&UI.trSay.id===f.id&&UI.trSay.card?trSayHTML(f):"",pg=mo&&f.plan.preset!=="rest"?Math.round(sparPresetGain(G,f,f.plan.preset)*100):0;
  return `<section class="px tcard ${L?"locked":""}">${say}${!L&&!f.injury?"<i class=\"tdot\" aria-label=\"训练还没确定\"></i>":""}<div class="tc-anim" role="button" tabindex="0" data-act="fighter" data-id="${f.id}" data-v="${skReady(f)?"skill":"train"}" aria-label="资料：${esc(f.name)}" style="background-image:url(${ASSET}${gymBg()})"><canvas width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas>${skReady(f)?`<i class="tc-star" aria-label="有技能点">★</i>`:""}<span class="tc-st">${styleBadge(f)}</span>
     <span class="tr-pre">${aw?"不在拳馆":f.injury?"养伤中":PRESETS[f.plan.preset].name}</span></div>
   <div class="tc-body"><div class="tc-h"><b class="nm">${esc(f.name)}</b><span class="lv">Lv.${f.lvl}</span>${prepLine(f)}</div>
    ${fatGauge(f.fatigue,pf)}
    ${m&&G.F[m]?`<p class="tc-sp${mo?"":" off"}">${mo?`对练：${esc(G.F[m].name)}${pg?` · 效果 +${pg}%`:""}`:`对练搭档${esc(G.F[m].name)} · 本周不对练`}</p>`:""}
    ${aw||f.injury?`<span class="tc-ok auto">${aw?`回来还要 ${awayLeft(G,f.id)} 周`:`养伤 ${f.injury} 周`}</span>`:`<div class="tc-btns">${flLock(f)?`<button class="btn sm" data-act="tpick" data-id="${f.id}">自己改</button>`:L&&!au?`<span class="tc-ok${f.drillBonus>0&&!G.casual?" hand":""}">${f.drillBonus>0&&!G.casual?`✓ 亲自练 +${Math.round(f.drillBonus*100)}%`:"✓ 已确认"}</span>`:`<button class="btn sm${L?"":" gold"}" data-act="tpick" data-id="${f.id}">${au?`↻ 还有 ${autoLeft(f)} 周`:"训练内容"}</button>`}${coachOn()?`<button class="btn sm ask tcadv" data-act="advice" data-id="${f.id}">师傅建议</button>`:""}</div>`}
</div></section>`;}
// programme sheet: 4 columns, intensity hidden for rest
function tpickHTML(id){const f=G.F[id],rest=f.plan.preset==="rest"; /* v1.91.389 (Man): same layout as the Quick Mode hub */
  return `<h2>训练内容 · ${esc(f.name)}</h2>${coachOn()?`<button class="linkbtn tpadv" data-act="advice" data-id="${f.id}">问丹师傅该练什么 ▸</button>`:""}${fpTrainHub(f,true)}
   <label class="autotr"><input type="checkbox" data-act="autotr" data-id="${f.id}" ${autoOn(f)?"checked":""}><span>按这个安排连练4周 <small>${autoOn(f)?`（剩 ${autoLeft(f)})`:"（不用每周确定）"}</small></span></label>
   <div class="mfoot tpfoot"><button class="btn gold tpgo" data-act="tpickok" data-id="${f.id}">确定训练</button></div>`;} /* v1.91.408 (Man): the 4-week line is one line, the confirm button is big, gold and pulses */ /* v1.91.394 (journey test): picking and confirming were two separate steps; the pop-up button now confirms */
const TGT={head:"攻击头部",body:"攻击躯干",legs:"低扫腿"};
function nextBooking(f){return G.bookings.filter(b=>b.a===f.id).sort((x,y)=>x.week-y.week)[0];}
// fight plan folds to one line; the sheet holds the choices and a confirm
function prepLine(f){const b=nextBooking(f);if(!b||f.injury)return "";const op=G.F[b.b];
  return `<button class="fpbtn ${b.planSet?"set":""}" data-act="fplan" data-id="${b.id}" aria-label="比赛计划 第${b.week}周 对 ${esc(op.name)}"><b>${b.planSet?"✓ 比赛计划":"制定比赛计划"}</b></button>`;}
/* v1.89.5: fights that come by letter (belts, challenges, gang, odd jobs) start the same day — set the plan first, like a booked fight */
function questPlan(b,go){let best="balanced";try{if(scouted(b.b))best=adviseCached(b.a,b.b,b.rounds||3).best||"balanced";}catch(e){}
  UI.qb=b;UI.fpDraft={plan:best,target:"body"};
  UI.modal={type:"fplan",id:b.id,after:()=>{if(!b.planSet){b.plan=UI.fpDraft.plan;b.tac={...(b.tac||{}),target:UI.fpDraft.target};b.planSet=true;}UI.qb=null;go();}};render();}
const fpBooking=id=>(G.bookings||[]).find(x=>x.id===id)||(UI.qb&&UI.qb.id===id?UI.qb:null);
/* v1.91.517 (Man: "fights set outside the schedule have no Kru advice like training does"): one "Kru advice" button on every plan sheet.
   Tape watched = the plan that beats her; no tape = the plan that suits our own fighter, and Kru says so (never leaks the opponent). */
function planAdvice(b){const f=G.F[b.a],op=G.F[b.b];if(op&&op.a&&scouted(op.id)){const c=coachPick(b),A=adviseCached(b.a,b.b,b.rounds||3);return {pl:c.pl,tg:c.tg,why:`这个计划最能克制她，胜算大约 ${Math.round(A.bestRate*20)*5}%`};}
  const a=f.a,av=Object.values(a).reduce((x,y)=>x+y,0)/Math.max(1,Object.keys(a).length),S=[["counter",(a.counter+a.iq)/2,"body","反击"],["outside",(a.kick+a.foot)/2,"legs","踢和距离"],["clinch",(a.knee+a.clinch)/2,"body","膝和箍抱"],["pressure",(a.punch+a.elbow+a.stamina)/3,"head","拳和肘"]].sort((x,y)=>y[1]-x[1])[0];
  return S[1]-av<.4?{pl:"balanced",tg:"body",why:"还不清楚对手的路数，先用平衡计划"}:{pl:S[0],tg:S[2],why:`还没看录像，所以照${f.name}擅长的来选：${S[3]}`};}
function fplanHTML(bid){const b=fpBooking(bid);if(!b)return "";const q=b===UI.qb;const f=G.F[b.a],op=G.F[b.b];if(!f||!op||!op.a)return `<h2>比赛计划</h2><p class="meta">这场没有对手资料，没法定计划。先用平衡计划吧</p>`; /* v1.91.126: a bout whose opponent record is missing no longer breaks the plan sheet */const pl=UI.fpDraft.plan,tg=UI.fpDraft.target;const cp=scouted(op.id)?counterPreset(op):null;
  /* v1.91.572 (Man, 28 Dec: "after watching the tape it should recommend down there too"): the advice follows the tape, and both rows of buttons carry its star */
  const adv=coachOn()&&(UI.fpDraft.adv||scouted(op.id))?planAdvice(b):null,st=on=>on?`<i class="fps" role="img" aria-label="师傅推荐">★</i>`:"";
  return `<h2>比赛计划 · ${esc(f.name)} vs ${esc(op.name)}</h2>
   ${/* v1.91.578 (Man, 29 Dec): the top as in v1.91.577 — style in one line, tape and Kru Daeng side by side; the plans below as players know them, three to a row with the words under them */""}<div class="fp-i">${styMatchHTML(f,op)}${scouted(op.id)?`<p class="meta">擅长 ${oppIntel(op).top}</p>`:""}</div>
   ${scouted(op.id)&&(adv||!coachOn())?"":`<div class="fp-b">${scouted(op.id)?"":`<button class="btn sm gold" data-act="scout" data-v="${op.id}" ${G.cash<scoutCost(op.id)?"disabled":""}>${scoutLabel(op.id)}</button>`}${coachOn()&&!adv?`<button class="btn sm fpadv" data-act="fpbest" data-id="${b.id}">师傅建议</button>`:""}</div>${scouted(op.id)?"":plScout()}`}
   ${adv?`<div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>师傅建议：${PLANS[adv.pl].name} · ${TGT[adv.tg]}</b><br>${esc(adv.why)}</span></div>`:""}
   ${flavorHTML(b)}
   <h3>计划</h3><div class="tgrid five">${Object.entries(PLANS).map(([k,p])=>{return `<button data-act="fpd" data-k="plan" data-v="${k}" aria-pressed="${pl===k}">${st(adv&&adv.pl===k)}${p.name}</button>`;}).join("")}</div><p class="meta tdesc">${esc(PLANS[pl].desc)}</p>
   <h3>目标</h3><div class="tgrid three">${Object.entries(TGT).map(([k,t])=>`<button data-act="fpd" data-k="target" data-v="${k}" aria-pressed="${tg===k}">${st(adv&&adv.tg===k)}${t}</button>`).join("")}</div><p class="meta tdesc">${PL_TGT[tg]||""}</p>
   ${typeof crewPlanHTML==="function"?crewPlanHTML(b):""}
   ${cp&&!q&&!trLocked(f)?`<button class="cprep ${f.plan.preset===cp?"on":""}" data-act="preset" data-f="${f.id}" data-v="${cp}">${f.plan.preset===cp?"✓ 本周正在做克制训练":"💡 克制训练："+PRESETS[cp].name}</button>`:""}
   ${q?`<p class="meta center">${b.dm?"连战锦标赛。定好计划就马上登台":"信里来的比赛马上就开打。定好计划就走吧"}</p>`:""}
   <div class="mfoot">${q?"":`<button class="btn ghost" data-act="closeModal">取消</button>`}<button class="btn primary" data-act="fpok" data-id="${b.id}">${q?"确定计划 · 登台":"确定计划"}</button></div>`;}
/* v1.91.474 (Man: "I like Quick Mode's goal dots — use them on the fights page"): the season as four stops, the one that matters now in plain words */
function storyRoadHTML(){if(typeof casualOn==="function"&&casualOn(G))return "";const w=G.week,me=id=>G.F[id]&&G.F[id].camp==="player",any=a=>(a||[]).some(me);
  const inQ=any([...(G.qual||{}).A||[],...(G.qual||{}).B||[]]),inS=any([...(G.semis||{}).A||[],...(G.semis||{}).B||[]]),inF=any([...(G.finalists||{}).A||[],...(G.finalists||{}).B||[]]),champ=Object.values(G.champ||{}).some(me);
  const S=[{wk:20,t:"区赛四强",done:w>20&&inQ,failed:w>20&&!inQ},{wk:40,t:"县赛四强",done:w>40&&inS,failed:(w>20&&!inQ)||(w>40&&!inS)},
    {wk:44,t:"赢下府赛半决赛",done:inF,failed:(w>40&&!inS)||(w>44&&!inF)},{wk:49,t:"府冠军赛",done:champ,failed:(w>44&&!inF)||(w>49&&!champ)}];
  const cur=S.find(g=>!g.done&&!g.failed),left=cur?cur.wk-w:0;const rows=standings(G,"A"),i=rows.findIndex(r=>r.f.camp==="player");
  const rank=cur&&cur.wk<=40&&i>=0?`<span class="qg2-rk">现在${esc(rows[i].f.name)}排名 ${i+1}</span>`:"";
  /* v1.91.517 (Man: "เป้าหมายมีเกจ ไมล์สโตน"): the year as one gauge, four equal stretches, a milestone at the end of each */
  const stops=[0,20,40,44,49],si=stops.findIndex((x,i)=>i&&w<=x),gp=si<0?100:Math.round((si-1+(w-stops[si-1])/(stops[si]-stops[si-1]))*25);
  const lab=g=>g.failed?"✕":g.done?"✓":g.wk;
  return `<button class="qg2 sroad" data-act="goalrank">${cur?`<div class="qg2-now"><small>目标 · <em>${left>0?`还剩 ${left} 周`:"就在本周！"}</em></small><b>${cur.t}</b>${rank}</div>`:`<div class="qg2-now"><b>${champ?"拿下今年的府冠军了！":"本赛季结束了 · 为明年做准备吧"}</b></div>`}<ol class="qg2-road" aria-label="今年的目标" style="--gp:${gp}%">${S.map(g=>`<li class="${g.failed?"fail":g.done?"done":g===cur?"now":""}" title="第${g.wk}周: ${g.t}"><i>${lab(g)}</i><span class="sr">第${g.wk}周 : ${g.t}</span></li>`).join("")}</ol></button>`;}
function fightsHTML(){
  const sub=UI.fsub;
  const rg=!(typeof casualOn==="function"&&casualOn(G))&&regionOn()&&(REGION_LIVE?!!G.region:/regiondev/.test((typeof location!=="undefined"&&location.hash)||"")); /* v1.91.517 (Man: "ศึกชิงเจ้าสี่ภาคไม่ควรโชว์"): until the chapter ships the tab needs #regiondev in the address itself, a device that was once a tester no longer keeps it · v1.90 (hidden): the regional chapter tab — players see it once the letter came; testers (#regiondev) always */
  /* v1.91.517 (Man): one row of tabs, the special arenas are the small button at its right end, then the goal on one line */
  const spOK=typeof arenaOpen==="function"&&upgOn()&&!G.casual&&arenaOpen(G).any&&(absWeek(G)>=SP_PVP_NOTE||sub==="sp")/* v1.91.629 (Benz 16): the tab arrives together with the page that explains it, not in week 1 */,cur=sub==="rank"?"rank":sub==="region"&&rg?"region":sub==="sp"&&spOK?"sp":"offers",tb=(k,n)=>`<button data-act="fsub" data-v="${k}" aria-pressed="${cur===k}">${n}</button>`;
  return `<div class="seg subtabs ftabs">${tb("offers","报价和赛程")}${tb("rank","排名")}${rg?tb("region","四地区冠军赛"):""}${spOK?`<button class="fspb" data-act="fsub" data-v="sp" aria-pressed="${cur==="sp"}" aria-label="影子对战（PvP）和特别赛场">⚔️<small>PvP · 特别</small>${cur!=="sp"&&spDot(G)?`<i class="fdot" aria-label="有等着你的活动"></i>`:""}</button>`:""}</div>${cur==="offers"?fightOverviewHTML():""}`+(cur==="rank"?rankHTML():cur==="region"?regionTabHTML():cur==="sp"?spHubHTML():offersHTML());}
function regionTabHTML(){if(typeof REGION!=="undefined")return REGION.html();
  regionLoad().then(()=>render()).catch(()=>{UI.rgErr=1;render();});
  return `<section class="px card"><p class="meta center">${UI.rgErr?"四地区冠军赛加载失败，请重新打开这个页面":"正在加载四地区冠军赛…"}</p></section>`;}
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
  const L=reg?["这是别的地区的录像啊大哥，车费油费都算在里面了","这盘是我跑到外地录的，很难得"]:m>=1.8?["这么有名的拳馆还要跟我讲价啊，大哥","名人价。这个价钱连保密都包了","看到大哥拳馆的面包车停在店门口，价钱自己就涨上去了"]:m>=1.3?["大哥的拳馆最近出名了嘛，价钱也就跟着出名了","这一场的录像很多人来问，稍微涨了一点"]:["友情价啦，大家都是小拳馆","最后一盘了大哥，拿去吧"];
  return L[(gameWeek(G)+String(id).length)%L.length];}
const scoutLabel=id=>rinFree()?"琳来分析 · 免费":scoutCost(id)?`看录像 ${fmt(scoutCost(id))}`:"看录像（免费）";
const scouted=id=>G.scoutAbs&&G.scoutAbs[id]!=null&&gameWeek(G)>=G.scoutAbs[id]&&gameWeek(G)-G.scoutAbs[id]<=8;
/* v1.91.80 (Man): three levels of what we know about an opponent before the bell —
   0 a rough read from her name and record (a 4-point window that always holds the real number),
   1 what we saw in our last fight or an old tape (±1 around those numbers, she may have grown since),
   2 the tape: exact numbers as of the week we watched it (they do not follow her training afterwards) */
const CMP_ROWS=[["拳",a=>a.punch],["腿",a=>a.kick],["膝/肘",a=>(a.knee+a.elbow)/2],["防守",a=>(a.guard+a.counter)/2],["韧性",a=>(a.stamina+a.dur)/2]];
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
function oppIntel(op){const T=scouted(op.id)?tapeSnap(op):null,a=T?T.a:op.a; /* v1.91.80: as seen on the tape */const wp=[["拳",a.punch],["腿",a.kick],["膝",a.knee],["肘",a.elbow]].sort((x,y)=>y[1]-x[1]);
  const weak=[["guard","防守松 · 打头有效"],["stamina","耐力差 · 打躯干能耗垮她"],["foot","步法慢 · 低扫腿让她更慢"],["clinch","箍颈弱 · 内围有利"],["dur","不耐打"]].sort((x,y)=>a[x[0]]-a[y[0]])[0];
  return {top:`${wp[0][0]} (${wp[0][1].toFixed(0)}）和${wp[1][0]} (${wp[1][1].toFixed(0)})`,weak:weak[1]};}
function h2hText(op){const h=G.h2h&&G.h2h[op.id];return h&&(h.w+h.l+h.d)?`交手过 ${h.w+h.l+h.d} 次 · 胜 ${h.w} 负 ${h.l}${h.d?` 平 ${h.d}`:""}`:"";}
// v1.35: trust finally does something you can see: corner orders land better, losses hurt less
const trustBonus=f=>f&&f.camp==="player"?clamp(((f.trust||0)-40)/1000,-.02,.04):0;
function trustText(f){const t=Math.round(f.trust||0),b=Math.round(trustBonus(f)*1000)/10;
  return `信任 ${t}: ${b>0?`很听角落的指令，命中率 +${b}%`:b<0?`对角落的指令还有点犹豫，命中率 ${b}%`:"对角落的指令一般般"}${t>=60?" · 输了士气也不太会掉":" · 到60后，输了也不会灰心"}`;}
function personaOf(op){return !op.canon&&typeof PERSONA!=="undefined"?PERSONA[op.name]:null;}
function oppMemoHTML(op,bk){const L=bk.last,dv=+(ovr(op.a)-L.ovr).toFixed(1);
  return `<div class="memo"><b>📒 笔记：${coachNm()}</b><span>交手过 ${bk.n} 次 · 最近一次在第${L.season}年 第${L.wk}周 (${L.res==="W"?"胜":L.res==="L"?"负":"平"}${L.type?` ${esc(L.type)}`:""}）</span><span>当时的主要武器：${attrName(L.top)} · 之前的克制训练：“${PRESETS[L.cp]?PRESETS[L.cp].name:"-"}"</span><span class="dim">${dv>=.8?`比上次强了很多`:dv>=.3?`比上次强了一点`:"实力和上次差不多"} · 旧资料，可能有新招</span></div>`;}
/* v1.91.80 (Man): Rin analyses the tape — a year of the opponent's numbers (recorded every 4 weeks, plus our last bout and the tape itself),
   what rose fastest, how her pace compares, and where she'll likely be on fight night. Needs the tape AND Rin in camp. */
const RH_ROWS=["总实力","拳","腿","膝/肘","防守","韧性"];
function rinSeries(op){const pts=[];for(const h of (G.oppHist&&G.oppHist[op.id])||[])pts.push([h[0],...h.slice(1).map(x=>x/10)]);
  const bk=oppKnown(G,op.id);if(bk&&bk.last&&bk.last.v)pts.push([bk.last.abs,bk.last.ovr,...bk.last.v]);
  const T=tapeSnap(op);if(T)pts.push([T.abs,...oppRow(T.a).map(x=>x/10)]);
  const m=new Map();for(const p of pts.sort((a,b)=>a[0]-b[0]))m.set(p[0],p);const T0=T?T.abs:gameWeek(G);return [...m.values()].filter(p=>p[0]<=T0&&p[0]>T0-52);}
function rinRead(op){const S=rinSeries(op);if(S.length<2)return {S,few:true};const a=S[0],z=S[S.length-1],span=Math.max(1,z[0]-a[0]),d=i=>z[i]-a[i];
  let all=0,n=0;for(const id in G.oppHist||{}){const H=G.oppHist[id];if(H.length>=2){all+=(H[H.length-1][1]-H[0][1])/10/Math.max(1,H[H.length-1][0]-H[0][0]);n++;}}
  const avg=n?all/n:0,pace=d(1)/span,rows=[2,3,4,5,6].map(i=>({i,dv:d(i)})).sort((x,y)=>y.dv-x.dv),top=rows[0];
  const x=tapeCtx(op.id),ahead=x?Math.max(0,x.week-G.week):0;return {S,span,pace,avg,top,ahead,proj:z[top.i]+(top.dv/span)*ahead,z};}
function rinGraphHTML(op){if(!rinIn()||!scouted(op.id))return "";const R=rinRead(op);
  if(R.few)return `<div class="rinbox"><b>📊 琳的录像分析</b><p>${esc(op.name)}的历史数据还不多。我才刚开始收集，再过一两个月就能看出趋势了</p></div>`;
  const S=R.S,W=300,H=86,x0=S[0][0],x1=S[S.length-1][0],idx=[1,R.top.i],vals=S.flatMap(p=>idx.map(i=>p[i])),lo=Math.floor(Math.min(...vals)-.5),hi=Math.ceil(Math.max(...vals)+.5);
  const X=w=>8+(x1>x0?(w-x0)/(x1-x0):1)*(W-16),Y=v=>H-8-(v-lo)/Math.max(1,hi-lo)*(H-16),line=(i,c,sw)=>`<polyline fill="none" stroke="${c}" stroke-width="${sw}" points="${S.map(p=>`${X(p[0]).toFixed(1)},${Y(p[i]).toFixed(1)}`).join(" ")}"/>${S.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[i]).toFixed(1)}" r="2.4" fill="${c}"/>`).join("")}`;
  const sp=R.pace>R.avg*1.4+.005?"比同级平均快":R.pace<R.avg*.6?"比平均慢":"和平均差不多",nm=RH_ROWS[R.top.i-1],sg=v=>(v>=0?"+":"")+v.toFixed(1);
  const L=[`${R.span} 周前到录像时，总实力 ${sg(R.z[1]-S[0][1])}，进步${sp}`,R.top.dv>.3?`。涨得最快的是${nm} ${sg(R.top.dv)}`:"最近几乎没有长进",
    R.ahead&&R.top.dv>.3?`照这样练下去，比赛当天（还有 ${R.ahead} 周），${nm}大约会到 ${R.proj.toFixed(1)}`:""].filter(Boolean);
  return `<div class="rinbox"><b>📊 琳的录像分析</b><svg viewBox="0 0 ${W} ${H}" class="rinsvg" role="img" aria-label="成长曲线"><line x1="8" x2="${W-8}" y1="${H-8}" y2="${H-8}" stroke="rgba(255,255,255,.15)"/>${line(1,"#f5cf4f",2.4)}${line(R.top.i,"#6aa8ff",1.6)}</svg>
   <div class="rinleg"><span class="lg1">总实力</span><span class="lg2">${nm}</span><span class="mutt">${R.span} 周 → 看录像那天</span></div>${L.map(t=>`<p>${t}</p>`).join("")}</div>`;}
function intelHTML(op){const bk=oppKnown(G,op.id);if(!scouted(op.id))return `${bk?oppMemoHTML(op,bk):""}<div class="intel locked"><b>${bk?"旧资料，可能已经变了":"目前只看得到一部分"}</b><span class="ilk">准确数值 <i>???</i></span><span class="ilk">目前的主要武器 <i>???</i></span><span class="ilk">弱点 <i>???</i></span><span class="ilk">有利的计划 <i>???</i></span><span>看了录像就全都知道${rinFree()?" · 琳每3周会免费帮忙看1次":""}</span><button class="btn sm gold" data-act="scout" data-v="${op.id}" ${G.cash<scoutCost(op.id)?"disabled":""}>${scoutLabel(op.id)}</button></div>${scoutCost(op.id)?`<small class="tquip">🎞️ 卖录像的：“${tapeQuip(op.id)}"</small>`:""}`;
  const I=oppIntel(op),nt=bk&&bk.trick?`<span class="newtrick">⚠️ 新招：上次交手后多练了${attrName(bk.trick.k)}</span>`:bk&&topWeapon(op.a)!==bk.last.top?`<span class="newtrick">⚠️ 主要武器从${attrName(bk.last.top)}换成了${attrName(topWeapon(op.a))}</span>`:"";return `<div class="intel"><b>${G.F.rin.camp==="player"?"琳的分析":"录像资料"}</b><span>主要武器：${I.top}</span><span>弱点：${I.weak}</span>${nt}${bk?`<span class="dim">交手过 ${bk.n} 次</span>`:""}</div>`;}
const BK_BIG={semi:1,final:1,tigerfin:1,region:1,beast:1,special:1,dm:1}; /* an ordinary bout does not need its tier spelled out on the card */
function offersHTML(){const mine=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week);
  return `${mine.length?`<section class="px card fcsec"><h3>已接的比赛</h3><div class="list">${mine.map(b=>{const o=G.F[b.b],me=G.F[b.a];
     const v=verdictOf(adviseCached(me.id,o.id,b.rounds||3).bestRate,me,o);
     return `<div class="bookcard fc"><button class="fcinfo" data-act="consider" data-v="${b.id}" aria-label="查看资料：${esc(o.name)}">资料</button><div class="vsstage"><canvas width="150" height="150" data-sprite="${me.id}" data-mode="guard"></canvas><b class="vsx">VS</b><canvas width="150" height="150" data-sprite="${o.id}" data-mode="guard" data-flip="1"></canvas></div>
       <div class="bk-info"><div class="t">${esc(me.name)} vs ${esc(o.name)}</div><div class="bk-tags"><span class="pill ${b.week===G.week?"red":"gold"}">${b.week===G.week?"本周":`还差 ${b.week-G.week} 周`}</span><span class="pill dtag ${v.c}">${v.t}</span>${flavChips(b)}</div>
       <div class="fcm">${b.win?`<b>${fmt(b.lose)}</b><b class="goldt">赢了 +${fmt(b.win-b.lose)}</b>`:""}${b.title||BK_BIG[b.tier]?`<span class="fcsp">${b.title||(b.tierName||TIER[b.tier].name)}</span>`:""}</div></div><div class="bk-btns">${b.planSet?`<button class="btn sm done" data-act="fplan" data-id="${b.id}">✓ 计划：${PLANS[b.plan||"balanced"].name}</button>`:`<button class="btn sm red" data-act="fplan" data-id="${b.id}">制定比赛计划</button>`}${scouted(o.id)?`<button class="btn sm done" disabled>${G.F.rin.camp==="player"?"✓ 琳已分析":"✓ 已看录像"}</button>`:`<button class="btn sm gold" data-act="scout" data-v="${o.id}" ${G.cash<scoutCost(o.id)?"disabled":""}>${scoutLabel(o.id)}</button>`}</div>${scouted(o.id)?"":plScout()}</div>`;}).join("")}</div></section>`:""}
   ${dmCardHTML()}<section class="px card fcsec"><div class="card-h"><h3>本周的报价</h3>${G.losses&&G.losses.length?`<button class="btn sm" data-act="lossrev">回顾败仗</button>`:""}</div><div class="list">${
     [...G.offers].sort((x,y)=>(y.first?2:y.rv||y.beast||y.hard||y.tier==="special"?1:0)-(x.first?2:x.rv||x.beast||x.hard||x.tier==="special"?1:0)).map(o=>{const op=G.F[o.b],me=G.F[o.a];const A=adviseCached(o.a,o.b,o.rounds||3);const v=verdictOf(A.bestRate,me,op);
       const sp=o.first?["rv","庙会表演赛 · 本周末开打"]:o.xlp?["rv",o.b==="pailin"?"派琳寄来的挑战书：来试试胆量":"白钰寄来的挑战书：来试试胆量"]:o.by?["rv","白钰寄来的复仇信"]:o.pc?["rv","佩查拉寄来的挑战书"]:o.rv?["rv","复仇战 · 全府瞩目"]:o.beast?["beast",QK[o.beast].grp==="rooster"?"奇葩比赛 · 人类对斗鸡":"奇葩比赛 · 泰拳版摔牛"]:o.tier==="special"?["sp","无差别级特别赛"]:o.rm?["hard",`想扳回一城 · 曾输给${G.F[o.a]?G.F[o.a].name:""}`]:o.hard?["hard","挑战更强的对手 · 出场费×1.5"]:o.fair?["fair",o.cross?"庙会 · 跨级明星！":"庙会比赛 · 不影响排名"]:null;
       const cf=o.status==="conflict",gap=effGap(G,me,op);
       return `<div class="item offer fc ${v.c} ${sp?"spx "+sp[0]:""}"><button class="oxbtn" data-act="declo" data-v="${o.id}" aria-label="拒绝这个报价">✕</button>${faceImg(op,"sm")}
       <div class="bk-info"><div class="t">${esc(me.name)} vs ${esc(op.name)}</div><div class="bk-tags"><span class="pill ${o.week===G.week?"red":"gold"}">${o.week===G.week?"本周":`还差 ${o.week-G.week} 周`}</span><span class="pill dtag ${v.c}">${v.t}</span>${gap>.4?`<span class="pill gold">★奖金</span>`:""}${flavChips(o)}</div>
       <div class="fcm"><b>${fmt(o.lose)}</b><b class="goldt">赢了 +${fmt(o.win-o.lose)}</b><span class="${sp?"fcsp":""}">${sp?sp[1]:(o.tierName||TIER[o.tier].name)}</span></div>${cf?`<div class="fcw">${esc(o.reason)}</div>`:""}</div>
       <div class="obtns3 bk-btns"><button class="btn sm" data-act="consider" data-v="${o.id}">查看对手资料</button><button class="btn sm gold" data-act="accept" data-v="${o.id}" ${cf?"disabled":""}>接比赛</button></div></div>`;}).join("")||`<p class="lead">${G.bookings.length?"已接下比赛，新报价下周送到":G.declAbs===gameWeek(G)&&G.week<50?"已回绝，下周会有新报价":"没有报价（受伤或赛季已结束）"}</p>`}</div></section>${typeof plPvpRow==="function"?plPvpRow():""}`;}
// v1.84: career tier chips
const tierIc=t=>t.ic||`<i class="pxcrown" aria-hidden="true"></i>`; /* v1.91.217: the top tier wears a pixel crown, not an emoji */
function tierChip(f,full){const t=tierOf(f);return full?`<span class="tchip t-${t.k}">${tierIc(t)} <b>${t.n}</b></span>`:`<span class="tchip sm t-${t.k}" title="${t.n}" aria-label="等级 ${t.n}">${tierIc(t)}</span>`;}
function tierYearNote(f){if(!G.tierStart||G.tierStart.season!==(G.season||1))snapTiers(G);const k=G.tierStart.t[f.id];if(!k)return "";const t=tierOf(f),a=TIER_BY[k];
  return a.k===t.k?"":`<span class="meta">年初 ${tierIc(a)} ${a.n} → <b class="${t.i>a.i?"goldt":"mutt"}">${tierIc(t)} ${t.n}</b></span>`;}
function careerHTML(d){const list=Object.values(G.F).filter(f=>f.div===d&&f.camp!=="free"&&f.camp!=="quest").sort((x,y)=>ratingOf(y)-ratingOf(x));
  const mv=tierMoves(G).filter(m=>m.f.div===d);if(!G.tierStart||G.tierStart.season!==(G.season||1))snapTiers(G);
  return `${mv.length?`<div class="tmoves"><div class="ann-h">今年的变动</div>${mv.slice(0,8).map(m=>`<div class="tmv ${m.f.camp==="player"?"me":""}">${faceImg(m.f,"sm")}<b>${esc(m.f.name)}</b><span class="meta">${tierIc(m.from)} ${m.from.n}</span><span class="${m.up?"goldt":"mutt"}">${m.up?"▲":"▼"}</span>${tierChip(m.f,1)}</div>`).join("")}</div>`:`<p class="meta">今年还没有人变动等级</p>`}
   <div class="tbl-wrap"><table><thead><tr><th>#</th><th>等级</th><th>选手</th><th>积分</th><th>今年</th></tr></thead><tbody>
   ${list.map((f,i)=>{const k=G.tierStart.t[f.id],t=tierOf(f),dd=k?t.i-TIER_BY[k].i:0;return `<tr class="${f.camp==="player"?"me":f.camp==="rival"?"rival":""}"><td class="num">${i+1}</td><td>${tierChip(f,1)}</td><td>${esc(f.name)}</td><td class="num"><b>${ratingOf(f)}</b></td><td>${dd>0?'<span class="goldt">▲</span>':dd<0?'<span class="mutt">▼</span>':k?"":"<span class=\"meta\">新</span>"}</td></tr>`;}).join("")}
   </tbody></table></div>
   <p class="meta tlegend">${TIERS.map(t=>`${tierIc(t)} ${t.n} ${t.min||""}${t.min?"+":""}`).join(" · ")}</p>
   <p class="meta">计入战绩的比赛都会影响积分：赢积分高的人涨得多，赢积分低的人涨得少，半决赛和冠军赛影响更大</p>`;}
// v1.85: card detail page — rarity, copies, a teaser line, read the story or break spare copies into stardust
function cardBlurb(C){if(C.blurb)return C.blurb;const st=(C.steps||[]).find(x=>x&&typeof x.t==="string"&&x.n!=="nar")||(C.steps||[]).find(x=>x&&typeof x.t==="string");if(!st)return "";const t=st.t;return t.length>72?t.slice(0,70)+"…":t;}
/* v1.87: some cards continue another card's story — once both are owned, the card page links them */
const CARD_SEQ={h_mali:"g_mali_sr",h_rin:"g_rin_sr",h_fah:"g_fah_sr",g_mali_ssr:"h_mali",g_ploy_ssr:"g_ploy_sr",g_kati_ssr:"g_kati_sr"};
function cardLinkHTML(id){const own=G.cards||{},out=[];const pv=CARD_SEQ[id];if(pv&&own[pv]&&CARDS[pv])out.push(`↩ 故事接自 <button class="clinkb" data-act="cardinfo" data-v="${pv}">${esc(CARDS[pv].t)}</button>`);
  Object.keys(CARD_SEQ).filter(k=>CARD_SEQ[k]===id&&own[k]&&CARDS[k]).forEach(k=>out.push(`↪ 故事接续 <button class="clinkb" data-act="cardinfo" data-v="${k}">${esc(CARDS[k].t)}</button>`));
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
  if(typeof xmasOn==="function"&&xmasOn()){const [o,a]=P(C=>C.xg),fr=G.xmasFree||0;T.push(tile("xmas","圣诞抽卡","到1月4日",[o,a],fr?`免费 ${fr}`:`抽卡 ${XG_COST}✦`));}
  else if(typeof xmasSoon==="function"&&xmasSoon())T.push(tile("xmas","圣诞抽卡","",null,"🔒 12月4日开始",1));
  if(typeof loyFest==="function"&&loyFest()){const [o,a]=P(C=>C.lg);T.push(tile("loy","水灯节抽卡",`到 ${dayTxt(LOY_FEST.to)}`,[o,a],`抽卡 ${LG_COST}✦`));}
  else if(typeof loySoon==="function"&&loySoon())T.push(tile("loy","水灯节抽卡","",null,`🔒 开放 ${dayTxt(LOY_FEST.from)}`,1));
  if(G.region&&typeof g4On==="function"){if(g4On(G)){const L=g4Pool(G);T.push(tile("four","四地区扭蛋机","",[L.filter(k=>(G.cards||{})[k]).length,L.length],`抽卡 ${GACHA_COST}✦`));}else T.push(tile("four","四地区扭蛋机","打败第一位地区冠军后开放",null,"🔒",1));} /* v1.91.569 (Man): opens with the first regional cup */
  {const [o,a]=P(C=>C.g&&!C.lg&&!C.xg);T.push(tile("n","诗里猜拳馆","普通",[o,a],`抽卡 ${GACHA_COST}✦`));}
  const has=f=>Object.keys(CARDS).some(k=>f(CARDS[k])&&cardOpen(G,k)&&((G.cards||{})[k]||UI.albAll)),F=[["all","全部"],["n","普通"]].concat(has(C=>C.lg)?[["loy","水灯节"]]:[]).concat(has(C=>C.xg)?[["xmas","圣诞"]]:[]).concat(G.region&&has(C=>C.g4)?[["four","四地区"]]:[]),AF=UI.albF||"all";
  if(boxes)return `<div class="gbtiles">${T.join("")}</div>`;return `${F.length>2?`<div class="albf" role="tablist">${F.map(([k,n])=>`<button class="${AF===k?"on":""}" role="tab" aria-selected="${AF===k}" data-act="albf" data-v="${k}">${n}</button>`).join("")}</div>`:""}`;}
/* v1.91.629: one count for the People button and the album (the button used to count cards that cannot be found yet), and the normal machine counts only what is in it */
function cardCount(){const o=G.cards||{};return [Object.keys(o).filter(k=>CARDS[k]).length,Object.keys(CARDS).filter(k=>cardOpen(G,k)&&(!CARDS[k].rg||G.region)&&(!CARDS[k].xl||xlShow(G,CARDS[k].c))).length];}
/* a card that comes from a machine: which one, if it is open now */
function cardBoxNow(C){if(!C||G.casual)return null;if(C.lg)return typeof loyFest==="function"&&loyFest()?"loy":null;if(C.xg)return typeof xmasOn==="function"&&xmasOn()?"xmas":null;if(C.g4)return typeof g4On==="function"&&g4On(G)?"four":null;return C.g?"n":null;}
function albKeep(){try{const o=document.querySelector(".overlay");if(UI.modal&&UI.modal.type==="album"&&o)UI.albY=o.scrollTop;}catch(e){}}
function albRestore(){const y=UI.albY||0;if(!y)return;const go=()=>{const o=document.querySelector(".overlay");if(o)o.scrollTop=y;};go();requestAnimationFrame(go);}
function cardArtPanel(id){const A=cardArtOf(id);if(!A)return "";const o=(G.cards||{})[id]||{},w=(G.cardArt||{})[id]||0,open2=art2Open(id,o);
  if(!art1Open(id,o))return `<div class="cdart"><div class="cdartrow"><button class="cdartimg lock" data-act="cardplay" data-v="${id}"><img src="${ASSET}${cardArtFile(A.f)}" alt="" aria-hidden="true"><b>🔒</b><span>看完卡牌故事就能解锁画面</span></button></div></div>`;
  const lab=w===2&&open2?"隐藏画面":w?"特别画面":"立绘";
  return `<div class="cdart"><div class="cdartrow"><button class="cdartimg" data-act="cardart" data-v="${id}" aria-label="查看大图"><img src="${ASSET}${cardArtFile(A.f)}" alt="" loading="lazy"><span>🔍 特别画面</span></button>
    ${A.f2?(open2?`<button class="cdartimg s2" data-act="cardart2" data-v="${id}" aria-label="查看隐藏画面"><img src="${ASSET}${cardArtFile(A.f2)}" alt="" loading="lazy"><span>✦ 隐藏画面</span></button>`:`<div class="cdartimg lock"><b>🔒</b><span>隐藏画面 · ${art2Hint(id,o)}</span></div>`):""}</div>
    <button class="btn sm ${w?"gold":""}" data-act="cardface" data-v="${id}">卡面：${lab} ⟳</button></div>`;}
/* v1.91.249: Kru Daeng has cards too but is not a fighter */
const cardWho=c=>c==="coach"?coachNm():c==="prov"?"府冠军":c==="tani"?"芭蕉娘娘":G.F[c]?G.F[c].name:"";
function cardInfoHTML(id){const C=CARDS[id];if(!C)return "";const o=(G.cards||{})[id],R=CARD_R[C.r],who=C.who||cardWho(C.c),src=C.lg?"水灯节抽卡（节日期间）":C.xg?"圣诞抽卡（节日期间）":C.g?"卡牌抽卡":`${C.hint||"推进剧情"}`;
  if(!o)return `<h2>还没拿到的卡</h2><div class="cdet" style="--rc:#77747d"><div class="ccard big lock" data-rarity="${C.r}">${cardArtHTML(C,true)}<span class="tstar">${"★".repeat(R.s)}</span><b>???</b><small>${C.r}</small></div>
    <div class="cdinfo"><div class="cdtop"><span class="pill">${C.r} ${"★".repeat(R.s)}</span><span class="meta">${esc(who)}</span></div><p class="meta"><b>获得方式：</b> ${esc(src)}</p></div></div>
    <div class="mfoot roadbtns">${cardBoxNow(C)?`<button class="btn" data-act="album">‹ 返回卡册</button><button class="btn gold" data-act="gopen" data-v="${cardBoxNow(C)}">🎰 去这台抽卡机</button>`:`<button class="btn primary" data-act="album">‹ 返回卡册</button>`}</div>`;
  const sp=o.spare||0,per=DUST_OF[C.r],fresh=cardFresh(id,o),lv=o.lv||1,up=cardCanUp(id,o),fx=UI.cardFx===id,solo=!cardBox(C)&&!sp;UI.cardFx=null;
  return `<h2>${esc(C.t)}</h2><div class="cdet" style="--rc:${R.c}"><div class="ccard big ${fx?"lvfx":""}" data-rarity="${C.r}" style="--rc:${R.c}">${cardArtHTML(C)}<span class="tstar">${"★".repeat(R.s)}</span><b>${esc(C.t)}</b><small>${C.r} · Lv.${lv}</small></div>
    <div class="cdinfo"><div class="cdtop"><span class="pill" style="box-shadow:inset 0 0 0 2px ${R.c};color:${R.c}">${C.r} ${"★".repeat(R.s)}</span><span class="meta">${esc(who)}</span>${fresh&&o.seen?"<span class=\"cnew\">✦ 本次更新新增</span>":""}</div>
    ${cardBlurb(C)?`<p class="cblurb">“${esc(cardBlurb(C))}”</p>`:""}${cardLinkHTML(id)}${cardArtPanel(id)}
    <div class="kv-row"><span>卡牌等级</span><b>${"◆".repeat(lv)}${"◇".repeat(CARD_MAX_LV-lv)} Lv.${lv}/${CARD_MAX_LV}</b></div>${solo?"":`<div class="kv-row"><span>累计获得</span><b>${o.n||1} 张</b></div><div class="kv-row"><span>持有的重复卡</span><b>${sp} 张</b></div>`}
    ${C.lv2?`<div class="cdlv"><span class="${lv>=2?"on":""}">${lv>=2?"✓":"🔒"} ◆◆ Lv.2 · 尾声</span><span class="${lv>=3?"on":""}">${lv>=3?"✓":"🔒"} ◆◆◆ Lv.3 · 特别场景 “${esc(C.lv3t||"")}"${C.mg?" + 小游戏":""}</span></div>`:""}
    <p class="meta">获得自：${esc(src)}</p>${solo?"":`<p class="meta">重复卡可以用来升级（最高 Lv.${CARD_MAX_LV}${G.F[C.c]?` · 亲密度加成：${esc(who)}，每升一级都会增加`:""}），或分解成星屑，每张 ✦ ${per}</p>`}</div></div>
    <div class="cdacts"><button class="btn primary cdread" data-act="cardplay" data-v="${id}">看故事${lv>=2&&C.lv2?" + 尾声":""} ▸</button>
     ${C.lv3?`<button class="btn gold cdsp" data-act="cardspecial" data-v="${id}" ${lv>=3?"":"disabled"}>${lv>=3?`✦ 特别场景：${esc(C.lv3t||"")}${(o.lvSeen||1)<3?" · 新":""}`:`🔒 特别场景在Lv.3解锁`}</button>`:""}
     ${C.mg&&lv>=3?`<button class="btn cdmg" data-act="cardmg" data-v="${id}">${(MG_MODES[C.mg]||{}).icon||"🥁"} 小游戏：${esc(C.mgt||"")}<small>${o.mgDone?`最近的评级 ${o.mgGrade||"-"} · 可以练习`:"首次游玩可得星屑"}</small></button>`:""}
     ${solo?`<p class="cdage">${lv<CARD_MAX_LV?`自动升到 Lv.${lv+1} 还需 ${cardAgeLeft(G,o)} 周`:"◆ 已满级"}</p>`:`<div class="cdsub">${lv<CARD_MAX_LV?`<button class="btn" data-act="cardup" data-v="${id}" ${up?"":"disabled"}>⬆ 升到 Lv.${lv+1}<small>${up?"用掉1张重复卡":"需要重复卡"}</small></button>`:`<button class="btn" disabled>◆ 已满级<small>Lv.${CARD_MAX_LV}</small></button>`}<button class="btn" data-act="carddust" data-v="${id}" data-n="1" ${sp?"":"disabled"}>分解1张<small>+✦${per}</small></button></div>`}<button class="btn ghost cdback" data-act="album">‹ 返回卡册</button></div>`;}
function rankHTML(){const st=stageOf(G.week),cut=st==="local"?4:st==="district"?4:0,d=UI.rdiv;const rows=standings(G,d);const mv=(G.rankMove&&G.rankMove[d])||{};
  const rseg=v=>`<div class="seg sm"><button data-act="rview" data-v="season" aria-pressed="${v==="season"}">本季排名</button>${plRk("camps")?`<button data-act="rview" data-v="camps" aria-pressed="${v==="camps"}">拳馆排名</button>`:""}${plRk("career")?`<button data-act="rview" data-v="career" aria-pressed="${v==="career"}">选手段位</button>`:""}</div>`;
  if(UI.rview==="camps"&&plRk("camps"))return campRankHTML(rseg("camps"));
  if(UI.rview==="career"&&plRk("career"))return `<section class="px card"><div class="card-h rkbar">${rseg("career")}<div class="seg sm rdiv"><button data-act="rdiv" data-v="A" aria-pressed="${d==="A"}">A级</button><button data-act="rdiv" data-v="B" aria-pressed="${d==="B"}">B级</button></div></div>${careerHTML(d)}</section>`;
  return `<section class="px card">${plRkMe(d,rows,cut)}${plRk("camps")||plRk("div")?`<div class="card-h rkbar">${plRk("camps")?rseg("season"):""}${plRk("div")?`<div class="seg sm rdiv"><button data-act="rdiv" data-v="A" aria-pressed="${d==="A"}">A级</button><button data-act="rdiv" data-v="B" aria-pressed="${d==="B"}">B级</button></div>`:""}</div>`:""}<div class="card-h">${G.champ[d]?`<span class="pill gold">冠军：${esc(G.F[G.champ[d]].name)}</span>`:""}</div>
   <div class="rkhelp"><p class="meta">${st==="local"?"前4名（金线以上）晋级县赛 · 第20周截止":st==="district"?"前4名（金线以上）晋级府赛半决赛 · 第40周截止":"半决赛在第44周 · 冠军赛在第49周"} · 胜3分，平1分</p><button class="btn sm" data-act="rankhelp">排名有什么用？</button></div>
   ${st==="final"||st==="off"?`<p class="meta">半决赛（第44周）：${(()=>{const t=(G.semis||{})[d]||[];return t.length===4?`<b>${esc(G.F[t[0]].name)}</b> vs <b>${esc(G.F[t[3]].name)}</b> · <b>${esc(G.F[t[1]].name)}</b> vs <b>${esc(G.F[t[2]].name)}</b>`:"—";})()}<br>冠军赛（第49周）：${G.finalists[d].map(id=>`<b>${esc(G.F[id].name)}</b>`).join(" vs ")||"等待半决赛结果"}</p>`:""}
   <div class="tbl-wrap"><table><thead><tr><th>#</th><th></th><th>选手</th><th>积分</th><th>胜-负</th><th>近况</th></tr></thead><tbody>
   ${rows.map((r,i)=>`<tr class="${r.f.camp==="player"?"me":r.f.camp==="rival"?"rival":""} ${cut&&i<cut?"zone":""} ${cut&&i===cut-1?"zcut":""}"><td class="num">${i+1}</td><td>${moveIcon(mv[r.id])}</td><td class="rnm">${tierChip(r.f)} ${esc(r.f.name)}</td><td class="num"><b>${r.pts}</b></td><td class="num nw">${r.w}-${r.l}${r.d?`<small>-${r.d}</small>`:""}</td><td>${formHTML(r.f)}</td></tr>`).join("")}
   </tbody></table></div></section>${seasonChartHTML()}`;}

/* v1.91.227 (Man): Fah and Ploy only move over through the relationship route — show how close she is in four steps, with a hint that never gives the numbers */
function joinMeter(f){if(!f||f.camp!=="rival"||!["fah","ploy"].includes(f.id)||typeof fahRival!=="function")return null;const S=G.season||1,b=f.bond||0;
  if(f.id==="fah"){const tr=!!G.seen.fah_trainer,wait=absWeek(G)<((G.flags||{}).fahRetry||0);let n=1,h=S<2?"珐还对黄金虎拳馆很忠心。明年也许会有变化":"最近珐好像对自己的拳馆有点腻了。多找她聊聊吧";
    if(tr){n=2;h="珐偷偷来我们这儿训练的次数变多了。再亲近一点，她也许会说些什么";}
    if(tr&&b>=40){n=3;h=wait?"珐在等我们拳馆准备好。别忘了把钱备好":G.week<10?"珐好像有话想说，大概要等过完年":"珐好像快来了，先把钱备好吧";}
    return {n,h};}
  const beat=ployBeaten(G),v=(G.flags||{}).ployV||0;let n=1,h="珀洛伊只认可在拳台上赢过她的人";
  if(beat){n=2;h=ployWins(G)>=2?"珀洛伊开始认可我们拳馆了。再亲近一点，或在拳台上再赢她一次":"那次败仗让珀洛伊对我们拳馆另眼相看。再亲近一点，或在拳台上再赢她一次";}
  if(beat&&(b>=60||ployWins(G)>=3)){h=ployOpen(G)?"珀洛伊好像要出什么事了……":"珀洛伊的心慢慢打开了，不过还需要一点时间";n=ployOpen(G)?3:2;}
  if(v>=1){n=3;h=v>=3?"珀洛伊好像要来告诉我们一件重要的事":"珀洛伊在养伤，多去看看她吧";}
  if(v>=3)n=4;return {n,h};}
function joinMeterHTML(f){const m=joinMeter(f);if(!m)return "";
  return `<div class="jmeter" title="${esc(m.h)}"><span class="jm-l">想转来我们拳馆的心意</span><span class="jm-b" role="img" aria-label="${m.n} / 4">${[1,2,3,4].map(i=>`<i class="${i<=m.n?"on":""}"></i>`).join("")}</span><small>${esc(m.h)}</small></div>`;}
/* v1.91.221 (Man): district camp table + village news history */
function campRankHTML(seg){const T=campTable(G),R=G.campRk||{},prev=R.prev||{},me=T.findIndex(c=>c.me);
  const show=T.slice(0,10);if(me>=10)show.push(T[me]);
  const mv=(c,i)=>{const p=prev[c.gym];return p?moveIcon(p-(i+1)):moveIcon(0);};
  const VN=(G.vnews||[]).slice(0,6);
  return `<section class="px card"><div class="card-h">${seg}</div>
   <div class="rkhelp"><p class="meta">全县的拳馆，按本季所有选手的总积分排名 · 箭头是和上个月相比</p>${clCut(G)?`<p class="meta warnt">拳馆 ${esc(clCut(G).gym)} 正在打折招生，还有 ${clCut(G).until-gameWeek(G)} 周${clCut(G).resp==="match"?" · 我们也降学费应战中":clCut(G).resp==="promo"?" · 靠我们的活动留住了学员":" · 新学员变少了"}</p>`:""}</div>
   <div class="tbl-wrap"><table class="camptbl"><thead><tr><th>#</th><th></th><th>拳馆</th><th>积分</th><th>胜-负-平</th></tr></thead><tbody>
   ${show.map(c=>{const i=T.indexOf(c);return `<tr class="${c.me?"me":c.rival?"rival":""}"><td class="num">${i+1}</td><td>${mv(c,i)}</td><td><b>${esc(c.gym)}</b>${(G.cl&&G.cl.ally&&G.cl.ally[c.gym])==="friend"?` <span class="pill sm" title="友好拳馆，会把学员介绍过来">友好拳馆</span>`:(G.cl&&G.cl.ally&&G.cl.ally[c.gym])==="foe"?` <span class="pill sm red" title="和黄金虎拳馆联手">黄金虎派</span>`:""}<small class="cmeta">选手 ${c.n}${c.star?` · 明星 ${esc(String(c.star.name).split(" ")[0])}`:""}</small></td><td class="num"><b>${c.pts}</b></td><td class="num wld">${c.w}-${c.l}-${c.d}</td></tr>`;}).join("")}
   </tbody></table></div></section>
   <section class="px card vnews"><h3>📢 区内消息</h3>${VN.length?`<ul class="vnlist">${VN.map(x=>`<li><small>第${((x.abs-1)%52)+1}周 ${Math.floor((x.abs-1)/52)+1!==(G.season||1)?` · 去年`:""}</small> ${esc(x.t)}</li>`).join("")}</ul>`:`<p class="meta">目前还很平静。过阵子占农村长应该会宣布点什么</p>`}</section>${fanWallHTML()}`;}
/* v1.91.257: the fan wall — names from the Discord community (weekly activity winners and the most active members who said yes) */
function fanWallHTML(){const W=typeof FANS!=="undefined"&&FANS&&Array.isArray(FANS.wall)?FANS.wall.filter(x=>x&&x.n).slice(0,40):[];if(!W.length)return "";
  return `<section class="px card fanwall"><h3>🧱 拳馆粉丝墙</h3><p class="meta">白钰把墙的右边角留给还没来的人，现在那里已经写满了 Discord 上拳馆粉丝的名字</p><ul class="fwlist">${W.map(x=>`<li><b>${esc(x.n)}</b>${x.why==="win"?"<small>丹师傅活动冠军</small>":x.why==="chat"?"<small>闲聊室常客</small>":""}</li>`).join("")}</ul></section>`;}
function peopleHTML(){const rgP=typeof REGION!=="undefined"&&REGION.peopleIds&&G.region?(REGION.bondSync(G),REGION.peopleIds(G)):[];const xlP=typeof XL_IDS!=="undefined"?XL_IDS.filter(id=>xlOn(G,id)).map(id=>G.F[id]):[];const met=[...CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.met),...rgP.map(id=>G.F[id]).filter(Boolean),...xlP];const xl=f=>typeof xlIs==="function"&&xlIs(f.id),rgc=f=>!CANON_IDS.includes(f.id)&&!xl(f),out=f=>rgc(f)&&f.camp!=="player"; /* v1.91.122: Baiyok and Pailin join the list once they open up */ /* v1.91.30 (Man): regional champions you know and can chat with are in the Characters tab — at her own camp until she moves in */
  const hg=typeof featOn!=="function"||featOn("hang");
  return `<div class="card-h">${hg?`<p class="meta">每周只能陪1个人 · 亲近以后，她们有时会主动来聊天</p>`:""}${typeof featOn!=="function"||featOn("cards")?`<button class="btn sm albbtn" data-act="album">🃏 卡册 ${cardCount().join("/")}${Object.entries(G.cards||{}).some(([k,c])=>cardFresh(k,c)||cardCanUp(k,c))?'<i class="ndot"></i>':""}${typeof featTag==="function"?featTag("cards"):""}</button><button class="btn sm gold albbtn" data-act="gboxes">🎰 抽卡 <b class="num">✦${G.dust||0}</b></button>`:""}${!hg?"":G.freeUsed?"<span class=\"pill\">空闲时间：已用掉</span>":"<span class=\"pill gold\">空闲时间：剩1次</span>"}</div>
   <div class="plist">${met.map(f=>`<section class="px pcard"><button class="pthumb" data-act="fighter" data-id="${f.id}" data-v="${G.newLook&&G.newLook[f.id]&&f.camp==="player"&&f.canon&&KIT_MASK[f.id]?"look":"rel"}" aria-label="查看资料：${esc(f.name)}"><img src="${pCardSrc(f)}" alt="" loading="lazy">${G.newLook&&G.newLook[f.id]?"<i class=\"tdot2 nlk\" aria-label=\"有新衣服\"></i>":""}${typeof rsBadge==="function"?rsBadge(G,f.id):""}</button>
     <div class="pbody"><div class="pnm"><b class="nm">${esc(f.name)}</b><span class="meta">${xl(f)?xlCamp(G,f):f.camp==="player"?(G&&G.casual&&G.casual.camp||"诗里猜拳馆"):out(f)?esc(REGION.campOf(f.id)):f.camp==="rival"&&!f.indie?"黄金虎":"自由"}${relTag(G,f)}</span></div>${hearts(f.bond,f)}${joinMeterHTML(f)}
      <div class="pbtns">${typeof featOn==="function"&&!featOn("hang")?"":`<button class="btn sm primary" data-act="${xl(f)?"xhang":rgc(f)?"rghang":"hang"}" data-id="${f.id}" data-v="${f.id}" ${out(f)||G.freeUsed||isAway(G,f.id)?"disabled":""}>${out(f)?"去她的地区就能见到":isAway(G,f.id)?"不在":"一起度过"}</button>`}${typeof featOn!=="function"||featOn("gift")?`<button class="btn sm gold giftb" data-act="giftpick" data-id="${f.id}" ${out(f)||f.giftWeek===gameWeek(G)||isAway(G,f.id)?"disabled":""}>${PIX.gift}<span>${f.giftWeek===gameWeek(G)?"送过了":"礼物"}</span>${typeof featTag==="function"?featTag("gift"):""}</button>`:""}<button class="btn sm chatb${(rgc(f)?G.chatIn&&G.chatIn[f.id]:canChat(f))||canChatTell(f)?"":" dim"}" data-act="${rgc(f)?"rgchat":"chat"}" data-id="${f.id}" data-v="${f.id}" ${rgc(f)?(G.chatIn&&G.chatIn[f.id]||canChatTell(f)?"":"disabled"):canChat(f)||canChatLov(f)||canChatTell(f)?"":"disabled"}>${(nw=>`${CHAT_PX}<span>${nw?"新消息":"聊天"}</span>${nw?'<i class="dot"></i><span class="twk" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>':""}`)(rgc(f)?!!(G.chatIn&&G.chatIn[f.id]):canChat(f))}</button>${rgc(f)&&REGION.isLovC&&REGION.isLovC(G,f.id)?`<button class="btn sm" data-act="rgbreak" data-v="${f.id}">提分手</button>`:""}${xl(f)&&xlLov(G,f.id)?`<button class="btn sm" data-act="xbreak" data-v="${f.id}">提分手</button>`:""}</div></div></section>`).join("")}</div>`;}
function hangHTML(id){const f=G.F[id],hlv=heartLv(f).lv;const pref=k=>f.know["act_"+k]==="like"?"<i class=\"likeb\">喜欢</i>":f.know["act_"+k]==="dislike"?"<i class=\"disb\">不喜欢</i>":"";
  return `<h2>陪伴：${esc(f.name)}</h2><p class="meta">选一个想一起去的地方</p><div class="acts">${typeof hospDue==="function"&&hospDue(G,f.id)?`<button class="actbtn hspot" data-act="hosp" data-id="${f.id}" ${G.freeUsed?"disabled":""}><b>去医院探望</b><small>伤还要 ${f.injury} 周 · 免费</small></button>`:""}${Object.entries(ACTIVITIES).filter(([k,a])=>(!a.campOnly||f.camp==="player")&&(!a.heart||hlv>=10)).map(([k,a])=>{const lock=a.heart&&hlv<a.heart;return `<button class="actbtn${lock?" lockd":a.heart?" hspot":""}" data-act="date" data-id="${f.id}" data-v="${k}" ${lock||G.freeUsed||(a.cost>0&&G.cash<a.cost)?"disabled":""}><b>${a.heart?"♥ ":""}${a.name}${lock?"":pref(k)}</b><small>${lock?`🔒 解锁：♥Lv.${a.heart}`:a.cost?fmt(a.cost):"免费"}</small></button>`;}).join("")}</div>`;}
// v1.33: what each camp level brings, so upgrades feel like a goal
function campLvHTML(){const lv=campLevel(G),t=facTotal(G),need=CAMP_LV_STEPS;
  const unlock=L=>[...Object.entries(FACILITIES).filter(([k,F])=>F.req&&F.req.lv===L).map(([k,F])=>F.name),...Object.entries(STAFF).filter(([k,S])=>S.req&&S.req.lv===L).map(([k,S])=>S.name)];
  const Ls=Array.from({length:CAMP_LV_MAX},(_,i)=>i+1);
  return `<h2>拳馆等级</h2><p class="meta">拳馆里任何设施都可以强化，攒够次数拳馆就会升级 · 现在 ${t} 次</p><div class="clv">${Ls.map(L=>{const u=unlock(L),rq=CAMP_LV_REP[L],rs=campRepShort(L);return `<div class="clvrow px ${L===lv?"now":L<lv?"done":"lock"}" style="background-image:linear-gradient(90deg,rgba(20,16,32,.94),rgba(20,16,32,.55)),url(${ASSET}${gymPic(L)})">
    <div class="clvh"><b>Lv.${L} ${CAMP_LV_NAME[L]}</b><span class="pill ${L<=lv?"green":""}">${L<lv?"达成":L===lv?"现在是":t<need[L]?`需要强化 ${need[L]} 次（还差 ${need[L]-t})`:!campArcOk(G,L)?CAMP_LV_ARC[L].t:campTeam(G)<CAMP_LV_TEAM[L]?`再雇 ${CAMP_LV_TEAM[L]-campTeam(G)}`:`名望还差 ${rs}`}</span></div>
    <ul><li>学费 ${L>1?`+${Math.round((CAMP_LV_FEE[L]-1)*100)}%`:"普通"}</li><li>想来学的人 +${L*2}</li><li>助理教练名额 ${CAMP_LV_STAFF[L]} 人</li>${L>1?"<li>训练场焕然一新</li>":""}${CAMP_LV_UPKEEP[L]?`<li>拳馆维护费增加 ${fmt(CAMP_LV_UPKEEP[L])}/周</li>`:""}${rq?`<li>名望需要 ${rq} 以上</li>`:""}${u.length?`<li class="goldt">解锁：${u.join(", ")}</li>`:""}</ul></div>`;}).join("")}</div>
   <button class="btn primary" data-act="gofac">去拳馆强化页</button>`;}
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
const HALL_LV=[{k:"gen",n:"普通联赛",d:"泰拳场腰带 · 死斗赛"},{k:"local",n:"区级",d:"区赛第1名"},{k:"district",n:"县级",d:"县赛第1名"},{k:"province",n:"府级",d:"府冠军 · 四地区赛的府级腰带"},{k:"region",n:"地区级",d:"地区冠军奖杯"},{k:"national",n:"全国级",d:"4座奖杯 · 四地区冠军赛"}];
const hallLevel=k=>k==="local"?"local":k==="district"?"district":k==="province"?"province":k==="rgnat"?"national":k==="rgbelt"?"province":/^rg_/.test(k)?"region":"gen"; /* v1.91.120 (Man): belts of the four-region tour count as provincial, cups as regional, all four cups as national */
function trophyItems(){const H=G.honors||[],items=[];
  for(const h of H){const who=esc(G.F[h.id]?.name||h.id),when=h.season?`第${h.season}年  第${h.week}周`:"更新前",lv=hallLevel(h.kind),base={who:G.F[h.id]?.name||h.id,fid:h.id,div:h.div,opp:h.opp||null,lv,sk:(h.season||0)*100+(h.week||0)};
    if(h.kind==="rgbelt"){const D=typeof ROAD_DEST!=="undefined"&&ROAD_DEST[h.venue],col=D&&typeof RG!=="undefined"&&RG[D.r]?RG[D.r].col:"#c8283c";items.push({...base,kind:"belt",pal:{a:"#2a1d10",b:"#f1c232",c:col,d:col},title:honorLabel(h.kind,h.venue),sub:`${who} · 级别 ${h.div}`,when,shelf:"belt"});continue;}
    if(h.kind==="belt"||h.kind==="defense"){const v=h.venue||"tha";items.push({...base,kind:"belt",pal:BELT_PAL[v]||BELT_PAL.tha,title:honorLabel(h.kind,h.venue),sub:`${who} · 级别 ${h.div}`,when,shelf:"belt"});}
    else if(h.kind==="dm")items.push({...base,kind:"medal",pal:{a:"#5a1a22",b:"#d23246",d:"#3a6fd0"},title:"死斗赛冠军",sub:`${who} · 级别 ${h.div}`,when,shelf:"cup"});
    else items.push({...base,kind:"cup",pal:CUP_PAL[h.kind]||CUP_PAL.local,title:honorLabel(h.kind,h.venue),sub:`${who} · 级别 ${h.div}`,when,shelf:"cup"});}
  for(const a of (G.campAwards||[])){const A=CAMP_AWARDS[a.id];if(!A)continue;items.push({kind:"cert",pal:{a:"#c9961c",b:"#f4ead8",c:"#8a7a6a",d:"#c8283c"},title:A.name,sub:`颁发：${A.from}`,when:`第${a.season}年  第${a.week}周`,shelf:"cert",lv:"cert",sk:(a.season||0)*100+(a.week||0)});}
  return items;}
function trophyRoomHTML(){const it=trophyItems(),UA=UI.hallAll||{};
  const shelf=lv=>{const L=it.map((x,i)=>[x,i]).filter(([x])=>x.lv===lv.k).sort((a,b)=>b[0].sk-a[0].sk),all=!!UA[lv.k],show=all?L:L.slice(0,8);
    return `<div class="tshelf lv-${lv.k}"><span class="tlbl">${lv.n} <b>${L.length}</b> <small>${lv.d}</small></span><div class="trow">${L.length?show.map(([x,i])=>`<button class="tit ${x.kind}" data-act="trophy" data-v="${i}" aria-label="${esc(x.title)} · ${esc(x.sub)}">${trophySVG(x.kind,x.pal)}</button>`).join(""):`<span class="meta">还没有</span>`}</div>
      ${L.length>8?`<button class="btn sm ghost" data-act="hallall" data-v="${lv.k}">${all?"收起":`查看全部（${L.length})`}</button>`:""}</div>`;};
  const certs=it.map((x,i)=>[x,i]).filter(([x])=>x.lv==="cert");
  const certLeft=Object.entries(CAMP_AWARDS).filter(([id])=>!(G.campAwards||[]).some(a=>a.id===id));
  return `<div class="troom">${typeof rsShelf==="function"?rsShelf(G):""}${typeof pvShelf==="function"?pvShelf():""}${HALL_LV.map(shelf).join("")}
    <div class="tshelf cert"><span class="tlbl">拳馆的奖状 <b>${certs.length}</b></span><div class="trow">${certs.length?certs.map(([x,i])=>`<button class="tit cert" data-act="trophy" data-v="${i}" aria-label="${esc(x.title)}">${trophySVG("cert",x.pal)}</button>`).join(""):["cert","cert"].map(k=>`<span class="tit ghost ${k}">${trophySVG(k,{},true)}</span>`).join("")}</div></div>
    <p class="meta">点腰带或奖杯，看它来自哪场比赛</p>
    ${certLeft.length?` <details class="tnext"><summary>还没拿到的奖状（${certLeft.length})</summary>${certLeft.map(([id,A])=>`<div class="kv-row"><span>📜 ${A.name}</span><span class="meta">${A.hint}</span></div>`).join("")}</details>`:""}
    <button class="btn sm gold" data-act="showcase">📸 拳馆炫耀卡</button></div>`;}
function trophyPopHTML(i){const x=trophyItems()[i];if(!x)return `<p>找不到这个奖项</p>`;const lv=HALL_LV.find(l=>l.k===x.lv),f=x.fid&&G.F[x.fid];
  return `<div class="tpop"><div class="tpop-art">${trophySVG(x.kind,x.pal)}</div><h2>${esc(x.title)}</h2>
    ${f?`<div class="tpop-who">${faceImg(f,"sm")}<b>${esc(f.name)}</b><small>级别 ${esc(x.div||"")}</small></div>`:`<p>${x.sub}</p>`}
    <div class="kv-row"><span>等级</span><b>${lv?lv.n:"拳馆奖状"}</b></div>
    ${x.opp?`<div class="kv-row"><span>${/^อันดับ/.test(x.opp)?"成绩":"对手"}</span><b>${esc(x.opp)}</b></div>`:x.lv!=="cert"?`<div class="kv-row"><span>对手</span><b class="meta">没有记录（更新前获得）</b></div>`:""}
    <div class="kv-row"><span>时间</span><b>${x.when}</b></div></div><div class="mfoot"><button class="btn primary" data-act="closeModal">关闭</button></div>`;}
function showcaseHTML(){return campCardHTML();} /* v1.92 (Man): the camp card (src/campcard.js) */
/* v1.91.362: the parade pictures, one per girl, once she has won the province */
function champCgRow(){const C=Object.entries(G.champCG||{}).filter(([id])=>G.F[id]);if(!C.length)return "";
  return `<div class="hall-y"><b>冠军庆祝画面</b><div class="cgrow">${C.map(([id,y])=>`<button class="cgthumb" data-act="champcg" data-v="${id}" aria-label="查看画面 ${esc(G.F[id].name)}"><img src="${ASSET}cg_champ_${id}.webp" alt="" loading="lazy"><span>${esc(G.F[id].name)} · 第${y}年</span></button>`).join("")}</div></div>`;}
function hallHTML(){const T=(G.titles||[]).slice().reverse(),H=(G.honors||[]).slice().reverse(),belts=Object.entries(G.belt||{}).filter(([d,b])=>G.F[b.id]&&G.F[b.id].camp==="player"),venueBelts=Object.entries(G.venueBelts||{}).flatMap(([v,ds])=>Object.entries(ds).filter(([d,b])=>G.F[b.id]?.camp==="player").map(([d,b])=>({v,d,b})));
  const yr=t=>{const res=t.res||Object.entries(t.champ||{}).filter(([d,id])=>G.F[id]&&G.F[id].camp==="player").map(([d,id])=>({name:G.F[id].name,d,t:"府冠军",c:"gold"}));
    return `<div class="hall-y"><b>第${t.season}年 </b>${res.length?res.map(r=>`<div class="kv-row"><span>${esc(r.name)} · 级别 ${r.d}</span><span class="pill ${r.c||""}">${r.t}</span></div>`).join(""):"<p class=\"meta\">这一年没能闯过区赛，但拳馆的大家都在</p>"}</div>`;};
  return `${typeof hofBtnHTML==="function"?`<div class="hofrow">${hofBtnHTML()}</div>`:""}${trophyRoomHTML()}${champCgRow()}${H.length?`<details class="hall-y hall-list"><summary><b>重要胜利列表（${H.length})</b></summary>${H.map(h=>`<div class="kv-row"><span>${esc(G.F[h.id]?.name||h.id)} · 级别 ${h.div} · ${h.season?`第${h.season}年  第${h.week}周`:"更新前的成绩"}</span><span class="pill gold">🏆 ${honorLabel(h.kind,h.venue)}</span></div>`).join("")}</details>`:""}
   ${belts.length||venueBelts.length?`<div class="hall-y"><b>持有的腰带</b>${belts.map(([d,b])=>`<div class="kv-row"><span>${esc(G.F[b.id].name)} · 级别 ${d}</span><span class="pill gold">🏆 塔佩拳场冠军 · 卫冕 ${b.def} 次</span></div>`).join("")}${venueBelts.map(({v,d,b})=>`<div class="kv-row"><span>${esc(G.F[b.id].name)} · 级别 ${d}</span><span class="pill gold">🏆 冠军：${STADIUMS[v].name} · 卫冕 ${b.def} 次</span></div>`).join("")}</div>`:""}
   ${(()=>{const C=Object.values(G.contests||{}).sort((a,b)=>b.season-a.season);return C.length?`<div class="hall-y"><b>年度美丽拳馆评选</b>${C.map(c=>`<div class="kv-row"><span>第${c.season}年  · ${(YEAR_COLORS.find(y=>y.k===c.color)||{}).n||""} · ${c.total}/70</span><span class="pill ${c.rank===1?"gold":""}">${c.rank===1?"🏆 当年的美丽拳馆":`排名 ${c.rank}`}</span></div>`).join("")}</div>`:"";})()}
   ${T.length?T.map(yr).join(""):`<p class="meta">第一年还没结束 · 年末时，大家的成绩会一年一行排在这里</p>`}`;}
const DECOR_STARS={N:1,R:2,SR:3,SSR:4,SS:5};
const DECOR_SHORT={tree:"树",gate:"大门",ring:"拳台",track:"跑道",vehicle:"拳馆的车",bags:"沙袋"};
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
     <span class="dstars" aria-label="等级 ${item.r}">${"★".repeat(DECOR_STARS[item.r])}</span>${decorColor(cur,key)?`<span class="dcol${decorColor(cur,key)===yearColor(G).k?" yc":""}" style="--c:${COLOR_HEX[decorColor(cur,key)]}" title="${COLOR_NAME[decorColor(cur,key)]}">${decorColor(cur,key)===yearColor(G).k?"今年的颜色 +2":""}</span>`:""}<b>${esc(item.name)}</b>
     <small>${sel?"✓ 使用中":price?`🛒 购买 ${fmt(price)}`:reason?"🔒 "+esc(reason):"点击使用"}</small></button>`;}).join("");
 const ready=goldRematchReady(G);
 const sn=decorSetKeys(cur).length,sh=decorSetHave(G,cur),full=sh>=sn,paid=!!(G.decorSets||{})[cur]; /* v1.91.550: the slot's collection */
 const setBox=G.casual?"":`<div class="dcset${full?" full":""}"><span class="dcpips" aria-hidden="true">${decorSetKeys(cur).map((k,i)=>`<i${i<sh?' class="on"':""}></i>`).join("")}</span><b>${full?"已集齐全套":`本套收集 ${sh}/${sn}`}</b><small>${paid?"已获得本套的名望":full?`本周结束时名望 +${DECOR_SET_REP}`:`集齐可得名望 +${DECOR_SET_REP}`}</small></div>`;
 const yc=yearColor(G),cr=(G.contests||{})[G.season||1];
 const ctBox=`<div class="ctbox" style="--yc:${yc.hex}"><span class="ycdot"></span><div><b>今年的幸运色：${yc.n}</b><small>${cr?`今年的评选结束了 · 排名 ${cr.rank} (${cr.total}/70)`:G.week>40?"今年的评选结束了":`美丽拳馆评选 第${CONTEST_WEEK}周 · 目前大约 ${beautyTotal(G)}/70`} · 同色装饰 +2</small></div></div>`;
 return `<section class="px card cpane decorpane ${(UI.csub||"money")==="decor"?"on":""}"><h3>布置拳馆 <span class="pill">${owned}/${total} 种</span></h3>
  <div class="dwrap"><div class="dtop"><div class="dprev"><canvas class="campcv" width="640" height="360" data-camp="1" aria-label="布置后的拳馆预览"></canvas></div><div class="dchips">${chips}</div></div>
  <div class="dlist">${setBox}<div class="dtiles">${tiles}</div>${ctBox}${G.casual?"":"<p class=\"meta\">套组不计购买和节日物品</p>"}
  <p class="meta">★ 越多越难拿到 · 有 🔒 的只能靠成绩获得 · 有价格的可以在商店买</p>
  ${cur==="vehicle"?`<div class="dgold"><p class="meta">金色面包车：赢金盔老大10次（赢过第一次后，每4周可以再挑战一次）</p>
  <button class="btn sm gold" data-act="goldrematch" ${ready?"":"disabled"}>再次挑战金盔老大${!ready&&G.gangRematchAt?" · "+goldRematchLabel(G):""}</button></div>`:""}</div></div></section>`;}
/* v1.91.475 (Man: "เมนูหน้าค่ายเบียดกันสุด ๆ"): eight side-by-side sub-tabs become four groups, each with 1-3 chips underneath.
   A yellow dot marks a group with something waiting (a rookie with no coach, a coaching exam the player can now sit). */
const CAMP_GROUPS=[["money","💸","钱",[["money","收支"]]],["camp","🏠","拳馆",[["fac","建筑"],["decor","装饰"]]],
 ["people","🥊","人手",[["staff","教练和学员"],["rookie","新人"]]],["biz","🛍","生意",[["merch","周边"],["souv","伴手礼"],["branch","分馆："]]],
 /* v1.91.517 (Man: "players come to look at this and it vanished") — the camp's honours are a fifth tab of their own; the pet keeper sits with the other staff */
 ["hall","🏆","荣誉",[["hall","荣誉"]]]];
function campSubOn(k){if(k==="money")return true;if(k==="branch")return typeof brShow==="function"&&brShow(G);if(k==="rookie")return typeof rkOn==="function"&&rkOn(G);if(k==="souv")return souvHas();if(k==="keeper")return typeof keeperHTML==="function"&&(G.pets||[]).length>0;/* v1.91.491 (Man): the pet keeper is staff too */return typeof featOn!=="function"||featOn(k);}
function campSubDot(k){if(k==="rookie"&&typeof rkList==="function"&&typeof rkOn==="function"&&rkOn(G)){return rkDot(G);}
  if(k==="souv")return !!souvCount();return false;}
function campNavHTML(cs){const gs=CAMP_GROUPS.map(([g,ic,n,subs])=>[g,ic,n,subs.filter(([k])=>campSubOn(k))]).filter(x=>x[3].length);
  const cur=gs.find(x=>x[3].some(([k])=>k===cs))||gs[0];
  const tag=k=>typeof featTag==="function"?featTag(k):"";
  return `<div class="seg subtabs csubs cgroups">${gs.map(([g,ic,n,subs])=>`<button data-act="cgroup" data-v="${g}" aria-pressed="${cur===gs.find(x=>x[0]===g)}"><i class="cico">${ic}</i>${n}${subs.some(([k])=>campSubDot(k))?'<i class="tdot2"></i>':""}${subs.map(([k])=>tag(k)).join("")}</button>`).join("")}</div>
   ${cur[3].length>1?`<div class="seg sm csubchips">${cur[3].map(([k,n])=>`<button data-act="csub" data-v="${k}" aria-pressed="${cs===k}">${n.replace(/[\s:：·]+$/,"")}${campSubDot(k)?'<i class="tdot2"></i>':""}${k==="souv"&&souvCount()?` <b class="souvn">${souvCount()}</b>`:""}</button>`).join("")}</div>`:""}`;}
/* the upgrade page: one card per facility — what it does now, what the next level adds, the price */
const FAC_UI={gym:["💪","train",l=>`训练效果 +${l*10}%`],recovery:["🌊","rest",l=>`疲劳恢复 +${l*5}/周`],classroom:["🏫","biz",l=>`多收学员 ${l*3} 人`],
 brand:["📣","biz",l=>`想来学的人 +${l*3} · 名望 +${l*.5}`],dorm:["🏠","home",l=>`主力选手房 ${5+l} 间 · 士气 +${l*1.5}/周`],shop:["🛍","biz",null],
 kitchen:["🌱","rest",l=>`疲劳恢复 +${l*2} · 受伤减少 ${l*20}%`],hill:["💨","train",l=>`体能训练效果 +${l*20}%`],video:["📼","train",l=>`比赛状态 +${(l*.8).toFixed(1)}% · 录像半价`],
 ring:["🥊","train",l=>`EXP +${l*15}% · 想来学的人 +${l*3}`],clinic:["🛡","rest",l=>`疲劳恢复 +${l*3}/周 · 伤好得更快`],shrine:["🙏","home",l=>`全员士气 +${l*2}/周`],
 van:["🚐","biz",l=>`想来学的人 +${l*4}`],sauna:["🔥","rest",l=>`疲劳恢复 +${l*3} · 士气 +${l}/周`],lights:["💡","train",l=>`所有训练效果 +${l*6}%`],
 retreat:["🌙","train",null],airgym:["🛡","train",null],floodwall:["🌊","prot",null],purifier:["😷","prot",null],aircon:["💨","prot",null],hall:["🏆","home",null]};
const FAC_GRP=[["train","训练"],["rest","恢复"],["biz","学员和收入"],["home","宿舍和士气"],["prot","应对季节"]];
/* v1.91.497 (Man: "ไม่รกหน่อย"): one compact row per upgrade — icon · name + level · what the next level gives · price; the details and current effect fold under the name; finished upgrades shrink into one line per group */
function facPageHTML(){const E=Object.entries(FACILITIES),dots=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
  const row=([k,F])=>{const l=G.fac[k]||0,m=facMax(G,k),lk=facLocked(G,k),U=FAC_UI[k]||["🏠","home",null],fx=U[2],cost=l<m?F.cost[l]:null;
    const now=l?(fx?fx(l):`已有${m>1?` 等级 ${l}`:""}`):"",nx=fx?fx(l+1):m>1?`等级 ${l+1}`:"建造";
    const extra=k==="dorm"?` · 已用 ${dormUsed(G)}/${dormRooms(G)} 间${l>=3&&!G.region?" · 4–5级在地区篇解锁":""}`:"";
    return `<div class="frow ${lk?"locked":""}"><i class="fr-ic">${U[0]}</i><div class="fr-main"><details><summary><b>${F.name}</b></summary><p class="meta">${now?`目前：${now} · `:""}${F.desc}${extra}${k==="shop"?` · <button class="linkbtn" data-act="merchopen">📦 仓库</button>`:""}</p></details><span class="fr-nx">${m>1?`${dots(l,m)}`:""}<span>${l?"▲ ":"+ "}${nx}</span></span></div>
     <div class="fr-act">${lk?`<span class="pill">🔒 ${lk}</span>`:`<button class="btn sm gold" data-act="buyfac" data-v="${k}" ${G.cash<cost?"disabled":""}>${fmt(cost)}</button>`}</div></div>`;};
  const done=([k])=>(G.fac[k]||0)>=facMax(G,k),open=E.filter(([k])=>!facLocked(G,k)),lk=E.filter(([k])=>facLocked(G,k)&&!done([k]));
  const lv=campLevel(G),t=facTotal(G),nxt=lv<CAMP_LV_MAX?CAMP_LV_STEPS[lv+1]:null;
  return `<section class="px card cpane on fpage"><div class="fhead"><h3>拳馆强化</h3><span class="meta">${nxt?`已强化 ${t} 次 · ${campNextText(lv)}`:`已强化 ${t} 次 · 拳馆已达最高级`}</span></div>
   ${FAC_GRP.map(([g,n])=>{const L=open.filter(([k])=>(FAC_UI[k]||[0,"home"])[1]===g),todo=L.filter(x=>!done(x)),fin=L.filter(done);
     return L.length?`<h4 class="fgrp">${n}</h4>${todo.length?`<div class="frows">${todo.map(row).join("")}</div>`:""}${fin.length?`<p class="fdone">✓ 全部完成：${fin.map(([k,F])=>F.name).join(" · ")}</p>`:""}`:"";}).join("")}
   ${lk.length?`<h4 class="fgrp">接下来解锁</h4><div class="frows">${lk.slice(0,1).map(row).join("")}</div>`:""}</section>`;}
/* v1.91.517 (Man): the week's money as a paper note — what comes in, what goes out, what is left */
function moneyNoteHTML(inc,up,wg){const net=weeklyNet(G);
  return `<div class="pnote"><h3>拳馆每周账目</h3><p class="pn-h">收入</p><div class="kv-row"><span>学费 ${students(G)} 人 × ${fmt(studentFee(G))}</span><b class="num pos">+${fmt(inc)}</b></div>${incNote(G)}
    <p class="pn-h">支出</p>${kvDetails("拳馆维护费",up,upkeepParts(G))}${kvDetails("全员工资",wg,wageParts(G))}
    <div class="pn-net"><b>每周结余</b><b class="num ${net<0?"neg":"pos"}">${net<0?"":"+"}${fmt(net)}</b></div></div>`;}
/* the debt: whose it is, how far it is paid, and the button. Why Grandpa borrowed stays hidden until Kati tells it (debt_visit). */
function debtHTML(){const d=G.debt||0,tot=Math.max(120000,d),paid=tot-d,pc=Math.floor(paid/tot*100),told=G.seen&&G.seen.debt_visit;
  if(d<=0)return `<div class="debtc done"><div class="dc-h"><b>猜爷爷的债</b><span class="goldt">已还清 ✓</span></div></div>`;
  return `<div class="debtc"><div class="dc-h"><b>猜爷爷留下的债</b><span>剩 <b class="goldt">${fmt(d)}</b></span></div><p>${told?"为卡蒂的膝盖手术借的钱":"把拳馆交给你之前借的钱"} · 没有利息</p>
    <div class="dc-bar" role="img" aria-label="已还 ${pc}%"><i style="width:${Math.max(2,pc)}%"></i><em>已还 ${pc}%</em></div>
    <div class="dc-b">${d>10000?`<button class="btn sm" data-act="paydebt" ${G.cash<10000?"disabled":""}>多还 ฿10,000</button>`:""}<button class="btn sm gold" data-act="cleardebt" ${G.cash<d?"disabled":""}>还清 ${fmt(d)}</button></div><small>每4周自动扣 ${fmt(Math.min(5000,d))} · 一次还清可得名望 +2</small></div>`;}
function cstatHTML(k){const n=students(G),cap=studentCap(G),d=studentDemand(G),want=Math.max(0,d-n),X={
   stu:["学员",`${n}/${cap}`,"来拳馆上课、每周交学费的学员",`目前收入 ${fmt(classIncome(G))} /周`,"扩建教学场，或送丹师傅去进修，就能多收"],
   want:["想来学",want,"想学但还没能进来的人",want>0&&n>=cap?"名额满了，扩建就能收下他们":want>0?"每周会陆续进来":"现在没有人在等","名望和拳馆招牌会让想来的人变多"],
   rep:["名望",(G.rep||0).toFixed(1),"拳馆有多出名","越高，学员越多，比赛报酬也更高","赢比赛就会上升"]}[k]||["","","","",""];
  return `<div class="cstatm"><h2>${X[0]}</h2><b class="num cs-v">${X[1]}</b><p>${X[2]}</p><p class="goldt">${X[3]}</p><p class="meta">${X[4]}</p>${k==="want"?"":`<button class="linkbtn" data-act="${k==="rep"?"repgraph":"studinfo"}">查看详情 ▸</button>`}</div>`;}
function campHTML(){const inc=classIncome(G),up=upkeep(G),wg=wages(G),lv=campLevel(G),cs=(c=>typeof featOn==="function"&&FEAT_WK[c]!=null&&!featOn(c)?"money":typeof campSubOn==="function"&&!campSubOn(c)?"money":c)(UI.csub==="keeper"?(UI.stTab="keeper",UI.csub="staff"):UI.csub||"money"); /* v1.91.493: a sub-tab that is not open (no pets, no branch yet) falls back to money */
  const recs=[["mali",G.flags.maliRecruit],["rin",G.flags.rinRecruit]].filter(([id,ok])=>ok&&G.F[id].camp==="free");
  const dots=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
  return `<section class="px card camphead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.6)),url(${ASSET}${gymBg()})"><div class="ch-top"><button class="pill gold lvbtn" data-act="camplv">拳馆 Lv.${lv} ▸</button><h3>${CAMP_LV_NAME[lv]}</h3>
    <p class="meta">${lv<CAMP_LV_MAX?campNextText(lv):`已强化 ${facTotal(G)}/${facTotalMax()} 级`}</p></div>
    ${(()=>{/* v1.91.514 (Man: "the camp page should clearly show the camp level, how many students, how many more want to learn") */const n=students(G),cap=studentCap(G),d=studentDemand(G),want=Math.max(0,d-n),full=want>0&&n>=cap;
      const c=(k,t,v,x="")=>`<button data-act="cstat" data-v="${k}" aria-label="${t} 是什么"><small>${t}<i class="csq" aria-hidden="true">?</i></small><b class="num ${x}">${v}</b></button>`; /* v1.91.517 (Man): big numbers, a "?" on each that says what it is and what it does */
      return `<div class="cstats">${c("stu","学员",`${n}<i>/${cap}</i>`)}${c("want","想来学",want,full?"warn":"")}${c("rep","名望",(G.rep||0).toFixed(1))}</div>`;})()}</section>
   ${campNavHTML(cs)}
   ${recruitHTML(recs)}${typeof REGION!=="undefined"&&REGION.recruitHTML&&G.region?REGION.recruitHTML(G):""}
   <div class="grid g2">
   <section class="px card cpane ${cs==="money"?"on":""}">${moneyNoteHTML(inc,up,wg)}${debtHTML()}${loanRowHTML()}</section>
   <section class="px card cpane ${cs==="staff"?"on":""}"><h3>人手</h3>
    <div class="kv-row"><span>想来学的人 ${studentDemand(G)} · 可收 ${studentCap(G)}</span><b class="${studentDemand(G)>studentCap(G)?"goldt":""}">${studentDemand(G)>studentCap(G)?"超出！":"刚好"}</b></div>
    <div class="item nw"><div class="l"><img class="face sm" src="${faceSrc("coach")}" alt=""><div><div class="t">丹师傅 Lv.${G.fac.daeng}</div><div class="meta">可收学员 +${(G.fac.daeng-1)*2} 人 · 学费 +12%/级 · 训练 +5%/级</div></div></div>
     ${G.fac.daeng<3?`<button class="btn sm gold" data-act="daeng" ${G.cash<DAENG_COST[G.fac.daeng]?"disabled":""}>送去进修 ${fmt(DAENG_COST[G.fac.daeng])}</button>`:"<span class=\"pill green\">最高</span>"}</div>
    ${staffHTML()}</section>
   </div>
   ${cs==="fac"?facPageHTML():""}
   <div class="cpane ${cs==="fac"?"on":""}">${frnHTML()}</div><section class="px card cpane ${cs==="fac"?"on":""}"><h3>特别投资</h3>
    <div class="item nw"><div><div class="t">请古泰拳宗师来授课</div><div class="meta">${fmt(18000)} · 选手技能点 +1，并按门派提升能力 · 每人每赛季1次 · 第16周开放</div></div><button class="btn sm gold" data-act="mastersOpen" ${G.week<16?"disabled":""}>选择</button></div>
    <div class="item nw"><div><div class="t">在诗里猜拳馆办比赛</div><div class="meta">${fmt(SHOW_COST)} · 名望 +3，拳馆更漂亮，全员士气 +8 · 每周目1次</div></div><button class="btn sm gold" data-act="hostshow" ${G.cash<SHOW_COST||G.week<10||G.flags["show_"+stageOf(G.week)]?"disabled":""}>${G.flags["show_"+stageOf(G.week)]?"已举办":"举办"}</button></div>
    <div class="item nw"><div><div class="t">还清猜爷爷的债</div><div class="meta">${G.debt>0?`剩余 ${fmt(G.debt)} · 没有利息，每4周自动扣 ฿5,000 · 一次还清可得名望 +2 和特别场景`:"债已还清"}</div></div>${G.debt>0?`<button class="btn sm gold" data-act="cleardebt" ${G.cash<G.debt?"disabled":""}>还清</button>`:"<span class=\"pill green\">完成</span>"}</div></section>
   ${cs==="rookie"&&typeof rkHTML==="function"?rkHTML():""}${cs==="branch"?(typeof brHTML==="function"?brHTML():`<section class="px card cpane on"><p class="meta center">加载中…</p></section>`):""}
   ${cs==="merch"?(()=>{const sel=merchItem(UI.msel||"shirt").open(G)?(UI.msel||"shirt"):"shirt";return `<section class="px card cpane on">${merchPageHTML(G,sel,k=>`data-act="msel" data-v="${k}"`,`data-act="merchbuyq" data-v="${sel}"`)}${merchMonthHTML(G)}</section>`;})():""}
   ${decorHTML()}${cs==="souv"?souvBagHTML():""}<section class="px card cpane ${cs==="hall"?"on":""}"><h3>拳馆荣誉</h3>${sgoalHTML()}${hallHTML()}${achWallHTML()}</section>
`;}

// v1.18: hired trainers with their own pixel sprite
/* v1.91.264 (Man): the camp team in departments — coaches in three tiers, kid teachers, the corner team; anyone hired can be sent on a course to level up */
function staffCard(k,S,h,lk,btn){const lv=staffLv(G,k),aw=staffAway(G,k),C=h?courseFor(G,k):null,cr=G.staffCourse&&G.staffCourse[k];
  return `<div class="staff ${h?"on":""} ${lk?"locked":""} ${S.tier?"t-"+S.tier:""}"><canvas width="84" height="84" data-staff="${k}" aria-label="${S.name}"></canvas>
   <div class="sinfo"><b>${S.name}${h?` <small class="slv">阶段 ${lv}</small>`:""}</b><span class="role">${S.role}</span><span class="meta">${S.desc}</span><span class="meta">工资 ${fmt(h?staffWage(G,k):Math.round(S.wage*staffPrice(G,k)/100)*100)}/周${S.fight?` · 每场 ${fmt(S.fight)}`:""}${h?"":` · 签约费 ${fmt(staffFee(G,k))}`}${staffPrice(G,k)>1.01?` <small class="goldt" title="拳馆选手越红，高级教练要价越高">×${staffPrice(G,k).toFixed(2)} 随拳馆名望</small>`:""}</span>
   ${aw?`<span class="meta goldt">进修中，阶段 ${cr.to} · 回来还要 ${cr.until-gameWeek(G)} 周</span>`:h&&C?`<button class="btn sm ghost" data-act="staffcourse" data-v="${k}" ${G.cash<C.c?"disabled":""}>送去进修，阶段 ${C.to} · ${fmt(C.c)} · ${C.w} 周</button>`:""}</div>${btn}</div>`;}
/* v1.91.269: a tier the camp can't hire from yet folds into one line, so a new player isn't faced with a wall of locked coaches */
function tierBlock(tier,title,coach){const K=Object.keys(STAFF).filter(k=>STAFF[k].tier===tier),st=G.staff||[];if(!K.length)return "";
  const open=K.some(k=>st.includes(k)||!staffLocked(G,k));if(open)return `<h4 class="sth">${title}</h4><div class="staffs">${coach(tier)}</div>`;
  return `<details class="sttier"><summary><b>${title}</b> ${K.length} 人 · <span class="meta">解锁：${staffLocked(G,K[0])}</span></summary><div class="staffs">${coach(tier)}</div></details>`;}
function staffHTML(){const st=G.staff||[],n=staffSlots(G),kd=G.kids||[],ks=kidSlots(G);
  const coach=(tier)=>Object.entries(STAFF).filter(([k,S])=>(S.tier||"local")===tier).map(([k,S])=>{const h=st.includes(k),lk=staffLocked(G,k);
    return staffCard(k,S,h,lk,h?`<button class="btn sm" data-act="firestaff" data-v="${k}">解雇</button>`:lk?`<span class="pill">解锁：${lk}</span>`:`<button class="btn sm gold" data-act="hirestaff" data-v="${k}" ${G.cash<staffFee(G,k)||st.length>=n?"disabled":""}>${st.length>=n?"已满":"雇用"}</button>`);}).join("");
  const dept=(REG,L,full)=>Object.entries(REG).map(([k,S])=>{const h=L.includes(k),lk=staffLocked(G,k);
    return staffCard(k,S,h,lk,h?`<button class="btn sm" data-act="firedept" data-v="${k}">解雇</button>`:lk?`<span class="pill">解锁：${lk}</span>`:`<button class="btn sm gold" data-act="hiredept" data-v="${k}" ${G.cash<staffFee(G,k)||full?"disabled":""}>${full?"已满":"雇用"}</button>`);}).join("");
  const keep=campSubOn("keeper"),tab=UI.stTab==="keeper"&&!keep?"coach":UI.stTab||"coach";
  return `<div class="seg sttabs">${[["coach","泰拳教练",`${st.length}/${n}`],["kid","儿童教练",`${kd.length}/${ks}`],["crew","场边助手和护理",`${Object.keys(G.crew||{}).length+careParts(G).length}`],...(keep?[["keeper","宠物饲养员",G.petKeeper&&G.petKeeper.lv?"1":"0"]]:[])].map(([k,t,c])=>`<button aria-pressed="${tab===k}" data-act="sttab" data-v="${k}">${t} <small>${c}</small></button>`).join("")}</div>
   ${tab==="coach"?`<p class="meta">教练名额随拳馆等级和标准拳台增加 · 教练擅长的招式和训练内容相同时，最强的选手有加成 · 进修后更厉害，工资也跟着涨</p>
     <h4 class="sth">本地教练</h4><div class="staffs">${coach("local")}</div>${tierBlock("champ","前冠军",coach)}${tierBlock("intl","外国教练",coach)}`
   :tab==="kid"?`<p class="meta">不占教练名额 · 名额随教学场增加 · 每人都能多收一些孩子（学员上限 ${STU_MAX_KIDS} 人）</p><p class="meta ${studentDemand(G)>studentCap(G)?"goldt":""}">想来学的人比名额多时才划算 · 现在想来学的有 ${studentDemand(G)} · 可收 ${studentCap(G)}</p><div class="staffs">${dept(KIDS,kd,kd.length>=ks)}</div>`
   :tab==="keeper"?keeperHTML():(typeof crewHTML==="function"?crewHTML():"")}`;}
// v1.9: a fighter who wants to join is the headline of the camp tab
function recruitHTML(recs){if(!recs.length)return "";
  return `<section class="px card recruit"><h3><span class="newb">NEW!</span> 想加入的选手</h3>${recs.map(([id])=>{const f=G.F[id];
    return `<div class="rcard"><button class="rface" data-act="fighter" data-id="${id}" aria-label="查看资料：${esc(f.name)}"><img src="${faceSrc(id,"happy")}" alt=""></button>
     <div class="rinfo"><b>${esc(f.full||f.name)}</b><span class="meta">级别 ${f.div} · ${styName(f)}</span><span class="meta">签约费 ${fmt(f.fee)} · 工资 ${fmt(f.wage)}/周</span></div>
     <div class="rbtns"><button class="btn sm" data-act="fighter" data-id="${id}">查看资料</button><button class="btn sm gold" data-act="sign" data-v="${id}" ${G.cash<f.fee?"disabled":""}>签约</button></div></div>`;}).join("")}
   <p class="meta">工资是每周支出，签约前先看看现金够不够</p></section>`;}
// ---------- fighter popup (tabs) ----------
/* v1.91.55: the profile remembers the outfit picked for each girl, and the small face in the header follows it (profile only) */
function pLooks(f){return [["fight","比赛服"],...(CHAMP_IDS.includes(f.id)||f.id==="pailin"||f.id==="prod_B"&&!(typeof byFree==="function"&&byFree(G))?[]:[["train","训练服"]]),["casual","便服"],...(typeof loyThaiLook==="function"&&loyThaiLook(G)&&THAI_IDS.includes(f.id)?[["thai","泰式传统装"]]:[]),...(typeof xmasDressed==="function"&&xmasDressed(f.id)?[["xmas","圣诞"]]:[]),...(typeof xfunOk==="function"&&xfunOk(G,f.id)?[["xfun","搞笑服装"]]:[])];}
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
const LOOK_GROUPS=[["专属服装",["base"]],["节日服装",["sk","kt","ny","loy","xmas","xfun"]],["奖励服装",["drum","live","tiger","heart","champ"]]];
const LOOK_FEST=["sk","kt","ny","loy","xmas","xfun"];
const LOCK_PX=pxIcon(["..kkkk..",".kwwwwk.",".kw..wk.",".kw..wk.","kkkkkkkk","kggggggk","kgg..ggk","kggg.ggk","kggggggk","kkkkkkkk"],{k:"#1b1530",w:"#cfc6e6",g:"#e8b53a"});
const CHECK_PX=pxIcon(["......kk",".....kgk","k...kgk.","kk.kgk..","kgkgk...",".kgk....","..k....."],{k:"#1b1530",g:"#ffd34a"});
function lookOutfits(f){return Object.keys(OUTFITS).filter(k=>!OUTFITS[k].art||LOY_SP.includes(f.id)&&(f.outfit===k||outfitOk(G,null,k))).filter(k=>(k!=="loy"&&k!=="xmas"&&k!=="xfun")||(typeof LOY_SP!=="undefined"&&LOY_SP.includes(f.id)));} /* v1.91.455 (Man): champions join after Loy Krathong and Christmas are over — no festival-only outfits for them until a new event */
function lookFace(f){const o=f.outfit||"base",lk=o==="xmas"&&typeof xmasArt==="function"&&xmasArt(f.id,"happy")?"xmas":o==="xfun"&&typeof xfunArt==="function"&&xfunArt(f.id)?"xfun":o==="loy"&&THAI_IDS.includes(f.id)?"thai":"fight";
  return faceImg(f).replace(faceSrc(f.id,"happy"),faceSrc(f.id,"happy",lk));}
/* v1.91.388 (Man): Baiyok and Pailin get their own "ชุด" tab — the pixel outfit (camp, training, ring) is picked here, the profile picture under the portrait; the two do not follow each other */
const XL_LOOK=["prod_B","pailin"];
function xlOutOf(id){if(!G)return "base";if(!G.xlOut){G.xlOut={};for(const k of XL_LOOK)if(G.pLook&&G.pLook[k]==="xmas")G.xlOut[k]="xmas";} /* old saves: keep what they wear now */return G.xlOut[id]||"base";}
function xlLookTabHTML(f){const cur=xlOutOf(f.id),L=[["base","专属服装",true,""],["xmas","圣诞老人装",typeof xmasDressed==="function"&&xmasDressed(f.id),"圣诞活动解锁"],["xfun","圣诞搞笑服装",typeof xfunOk==="function"&&xfunOk(G,f.id),"看完圣诞夜结局即可获得"],...(OUTFITS.cny&&outfitOk(G,null,"cny")?[["cny","春节服装",festOwn(G,"cny",f),"春节活动的礼物"]]:[])],O=L.find(x=>x[0]===cur)||L[0];
  const tile=([k,n,o,h])=>{const on=cur===k;return `<button class="otile${on?" on":""}${o?"":" lock"}" data-act="${o?"xloutfit":"olock2"}" data-id="${f.id}" data-v="${k}" aria-pressed="${on}" aria-label="${o?esc(n):"尚未解锁"}" ${o?"":`title="${esc(h)}"`}>
      <canvas width="96" height="96" data-sprite="${f.id}" data-outfit="${k}" data-mode="guard"${o?"":` data-sil="1"`}></canvas>${on?`<i class="ochk">${CHECK_PX}</i>`:""}${o?"":`<i class="olk">${LOCK_PX}</i>`}<span>${esc(n.replace(/^ชุด/,""))}</span></button>`;};
  return `<div class="olook2"><div class="olprev"><canvas width="200" height="190" data-sprite="${f.id}" data-floor="1" data-mode="cycle" aria-label="${esc(f.name)}"></canvas>
      <div class="olname"><b>${esc(O[1])}</b><small>穿着中</small></div></div>
    <div class="ogrid">${L.map(tile).join("")}</div>${L.some(x=>!x[2])?`<p class="meta center">${LOCK_PX} ${L.filter(x=>!x[2]).map(x=>esc(x[1].replace(/^ชุด/,"")+": "+x[3])).join(" · ")}</p>`:""}
    <p class="meta center">点图片就能换上 · 服装只改变像素小人 · 场景里的立绘可在资料页图片下方另外选</p></div>`;}
function lookTabHTML(f){const cur=f.outfit||"base",have=lookOutfits(f),ok=k=>k==="base"||outfitOk(G,f,k),O=OUTFITS[cur]||OUTFITS.base;
  /* outfits unlocked since she last opened this tab get a NEW badge (first visit on an old save: nothing is "new") */
  G.lookSeen=G.lookSeen||{};const unl=have.filter(ok),seen=G.lookSeen[f.id];const isNew=k=>!!seen&&!seen.includes(k);G.lookSeen[f.id]=unl;
  const camp=Object.values(G.F).filter(x=>x.camp==="player"&&x.canon&&KIT_MASK[x.id]&&x.id!==f.id);
  const allBtn=LOOK_FEST.includes(cur)&&camp.some(x=>x.outfit!==cur&&outfitOk(G,x,cur))?`<button class="btn sm gold" data-act="outfitall" data-id="${f.id}" data-v="${cur}">让大家都穿这套</button>`:"";
  const tile=k=>{const on=cur===k,o=ok(k),N=OUTFITS[k];
    return `<button class="otile${on?" on":""}${o?"":" lock"}" data-act="${o?"outfit":"olock"}" data-id="${f.id}" data-v="${k}" aria-pressed="${on}" aria-label="${o?esc(N.name):"尚未解锁"}">
      <canvas width="96" height="96" data-sprite="${f.id}" data-outfit="${k}" data-mode="guard"${o?"":` data-sil="1"`}></canvas>${on?`<i class="ochk">${CHECK_PX}</i>`:""}${o?"":`<i class="olk">${LOCK_PX}</i>`}${o&&!on&&isNew(k)?`<i class="onew">新</i>`:""}
      <span>${esc(N.name.replace(/^ชุด/,""))}</span></button>`;};
  return `<div class="olook2"><div class="olprev"><canvas width="200" height="190" data-sprite="${f.id}" data-floor="1" data-mode="cycle" aria-label="${esc(f.name)}"></canvas>
      <div class="olname"><b>${esc(O.name)}</b><small>穿着中</small>${UI.oUndo&&UI.oUndo.by===f.id?`<span class="oundo">全员已换上 · <button class="btn sm" data-act="outfitundo">还原</button></span>`:allBtn}</div></div>
    ${LOOK_GROUPS.map(([h,ks])=>{const L=ks.filter(k=>have.includes(k));if(!L.length)return "";const n=L.filter(ok).length;
      const H=UI.olockHint&&UI.olockHint.id===f.id&&L.includes(UI.olockHint.k)?`<div class="olhint px">${LOCK_PX}<span><b>尚未解锁</b>${esc(OUTFITS[UI.olockHint.k].hint)}</span></div>`:""; /* the hint opens right under its own group */
      return `<h4 class="olh">${h} <small>${n}/${L.length}</small></h4><div class="ogrid">${L.map(tile).join("")}</div>${H}`;}).join("")}
    <p class="meta center">点图片就能换上 · 服装只改变拳馆、训练和比赛里的像素小人 · 不影响能力</p></div>`;}
function recBarHTML(f){const r=f.rec||{},w=r.w||0,l=r.l||0,d=r.d||0,n=w+l+d;if(!n)return `<div class="recb none">还没打过比赛</div>`;
  return `<div class="recb"><i aria-hidden="true">${w?`<u class="w" style="flex:${w}"></u>`:""}${d?`<u class="d" style="flex:${d}"></u>`:""}${l?`<u class="l" style="flex:${l}"></u>`:""}</i><span>胜 <b class="greent">${w}</b></span><span>负 <b class="redt">${l}</b></span>${d?`<span>平 <b>${d}</b></span>`:""}</div>`;}
function fighterHTML(f){const mine=f.camp==="player";const P=PROFILES[f.id];
  const tabs=mine?[["rel","资料"],["over","能力"]].concat(skTabOn()?[["skill","技能"]]:[]).concat(typeof scOn==="function"&&scOn()?[["card","卡牌​"]]:[]).concat((f.canon&&KIT_MASK[f.id]||XL_LOOK.includes(f.id))&&featOn("look")?[["look","服装"]]:[]):[["rel","资料"],["over","能力"]].concat(f.camp==="region"&&hasTree(f.id)&&!skInert(f)?[["skill","技能"]]:[]).concat(XL_LOOK.includes(f.id)?[["look","服装"]]:[]); /* v1.91.45: a regional champion's tree can be looked at while she is still a rival */
  let t=UI.ptab;if(!tabs.some(x=>x[0]===t))t="over";
  /* v1.91.517 (Man: "these pages are so cluttered"): the head is face, name, level, the record as one bar and two tags; age, camp, rating and purse moved into a fold on the history tab */
  const bt=G.belt&&Object.values(G.belt).some(x=>x.id===f.id)?"塔佩拳场冠军":(()=>{const v=Object.entries(G.venueBelts||{}).find(([v,ds])=>Object.values(ds).some(b=>b.id===f.id));return v?`冠军：${STADIUMS[v[0]].name}`:"";})();
  const head=`<div class="fp-head">${t==="look"?lookFace(f):pFace(f)}<div><h2>${esc(f.full)}</h2>${xpBar(f)}${recBarHTML(f)}<div class="fp-tags">${styleBadge(f,true)}${tierChip(f,1)}${bt?`<span class="beltb">🏆 ${bt}</span>`:""}${mine&&typeof pspChip==="function"?pspChip(f):""}${typeof rsChip==="function"?rsChip(G,f.id):""}</div></div></div>
   <div class="seg ptabs">${tabs.map(([k,n])=>`<button data-act="ptab" data-v="${k}" aria-pressed="${t===k}">${n}${k==="skill"&&(skReady(f)||f.camp==="player"&&G.ramNew&&Object.keys(G.ramNew).length)||k==="look"&&G.newLook&&G.newLook[f.id]?'<i class="tdot2"></i>':""}</button>`).join("")}</div>`;
  let body="";
  if(t==="look")body=XL_LOOK.includes(f.id)?xlLookTabHTML(f):lookTabHTML(f); /* v1.91.357 (Man): outfit tab redesign */
  if(t==="over"){const c=condition(f);const nb=G.bookings.find(b=>b.a===f.id||b.b===f.id);
    body=`${mine&&typeof lbCardHTML==="function"?lbCardHTML(f):""}${styleCardHTML(f)}${hotStreakLine(f)}<div class="fp-over">${radarSVG(f,240)}<div><div class="bars">${bar("状态",c,condColor(c))}${bar("疲劳",f.fatigue,"var(--warn)")}${bar("士气",f.morale,"var(--blue)")}</div>
      ${mine?`<p class="meta goldt">${masteryLine(f)}</p>`:""}${TRAITS[f.id]&&traitOf(f)?`<p class="meta trov">${TRAIT_PX[traitOf(f)]||""} 潜能：<b>${TRAITS[f.id].find(t=>t.id===traitOf(f)).name}</b></p>`:""}<p class="meta">近况 ${formHTML(f)}${nb?` · 下一场在第${nb.week}周 `:""}</p><h4 class="pl-h">详细数值</h4>${attrsHTML(f,mine)}</div></div>`;} /* v1.91.629 (Benz 13): the detailed stats are on the page, not one fold deeper */
  if(t==="train"){body=`<div class="fp-train"><div class="tr-anim big" style="background-image:url(${ASSET}${gymBg()})"><canvas width="260" height="200" data-sprite="${f.id}" data-floor="1"></canvas><span class="tr-tag">${PRESETS[f.plan.preset].name}</span></div>
     <div><p class="meta">${PRESETS[f.plan.preset].desc} · 下周疲劳 ${Math.round(projFatigue(f))}</p>${presetPicker(f)}${radarSVG(f,200)}</div></div>`;}
  const tree=t==="skill"&&hasTree(f.id);if(tree)body=skPageHTML(f,mine);else if(t==="skill")body=skillGrid(f,mine)+(SIGNATURE[f.id]?`<details class="sigcard ${hasSignature(f)?"on":""}"><summary><b>${hasSignature(f)?"✦":"🔒"} 决胜技：${SIGNATURE[f.id].name}</b></summary><span class="meta">${SIGNATURE[f.id].desc}${hasSignature(f)?"":` · 现在 ♥ Lv.${heartLv(f).lv}/7`}</span></details>`:"")+`<details class="skhelp"><summary>技能怎么用？</summary><p class="meta">每升1级得1个技能点 · 新招式随等级解锁 · 每招最多强化到3阶 · 比赛里只能用设为“使用”的3招 · 点招式名看详情</p></details>`;
  if(t==="skill"&&!tree)body=traitHTML(f,mine)+body+(mine?ramCardHTML(f):"");
  if(t==="rel")body=relHTML(f)+(mine&&typeof pspFold==="function"?pspFold(f):"")+`<details class="pfold" name="pf"><summary>选手资料</summary><div class="pf-kv">${[["年龄",f.age!=null?`${f.age} 岁`:""],["拳馆",f.camp==="player"?(G&&G.casual&&G.casual.camp||"诗里猜拳馆"):f.lab?"曼谷维克特拳馆":f.camp==="rival"&&!f.indie?"黄金虎拳馆":f.camp==="rookie"?"诗里猜拳馆的后辈":"自由选手"],["级别",f.div],["风格",styName(f)],["KO胜",recKO(f)],["积分",ratingOf(f)],["报酬",f.camp==="player"?`×${fameMult(f).toFixed(2)} 随名望`:""],["腰带",f.belts&&!bt?"前拳场冠军":""]].filter(x=>x[1]!=="").map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join("")}</div>${tierYearNote(f)}</details>`;
  if(t==="card"&&typeof scTabHTML==="function")body=scTabHTML(f);
  return head+`<div class="fp-body${tree?" q-page":""}"${(t==="skill"&&!tree)||t==="look"?' data-sk="fpb"':""}>${body}</div>`;}
const SK_AN=Object.fromEntries(ATTRS);
const SK_LINES={kati:["胫骨流","拳肘流","铁壁冷静流"],mali:["肘击流","踢击速度流","防守流"],rin:["反击流","读局流","距离流"],ploy:["呵叻重拳流","斩首高踢流","虎壁流"],fah:["虎牙肘流","拼命突进流","挑衅笑脸流"]};
const SK_SHARED=["培养成KO型","培养成点数型","培养成耐战型"];const SK_RESET_COST=10000;
const skReady=f=>f.sp>0&&(hasTree(f.id)?(!traitBlock(f)||skillList(f.id).some(k=>!skillBlock(f,k.id).length)):true);
const fmtA=v=>(Math.floor(v*10)/10).toFixed(1).replace(/\.0$/,"");
// v1.31: skill screen — points up top, one line (สาย) at a time, a scrollable list of pixel cards with the upgrade button on each card
const skState=(f,s,mine)=>{const r=(f.skills&&f.skills[s.id])||0;if(!mine)return {r,st:r?"has":"lock"};const B=skillBlock(f,s.id);
  if(r>=3)return {r,st:"max"};if(!B.length)return {r,st:"can"};const nb=B.filter(b=>b.t!=="sp");if(!nb.length)return {r,st:"nosp"};return {r,st:"lock",B:nb};};
const skShort=n=>String(n).replace(/ (line|build)$/i,"").replace(/^(\u0e2a\u0e32\u0e22|\u0e1b\u0e31\u0e49\u0e19)/,""); // v1.89.1: "สายแข้ง"→"แข้ง", "Shin line"→"Shin" on the buttons
/* v1.91.45: hidden power Lv.1–10 · 5 skill points a level · the numbers above are Lv.3 (100%) */
/* v1.91.80 (Man): keep the percentage players know, just say plainly what it is: 100% = the numbers written above; it powers this hidden power only, not the moves */
function trStrength(lv,k){return `${lv>=TR_MAX?"最高 · ":""}这个潜能目前发挥 ${k}% 的效果（以上方数字为准）`;}
function skResetBtn(f){const n=skPointsSpent(f);if(!n)return "";const c=skResetCost(f);
  return `<button class="btn sm skrbtn" data-act="skresetask" data-id="${f.id}" ${c&&G.cash<c?"disabled":""} aria-label="重置技能，返还 ${n} 点" title="重置技能 · 返还 ${n} 点 · ${c?fmt(c):"第一次免费"}">↺ 重置</button>`;}
function skResetRow(f){const n=skPointsSpent(f);if(!n)return "";const c=skResetCost(f);
  return `<div class="skreset"><span><b>重置所有技能</b><small>返还 ${n} 点，可以重新选路线 · ${c?`费用 ${fmt(c)}`:"第一次免费"}</small></span><button class="btn sm" data-act="skresetask" data-id="${f.id}" ${c&&G.cash<c?"disabled":""}>重置</button></div>`;}
function skillGrid(f,mine){const L=SKILLS[f.id]||[];const sc=SCHOOLS[L[0]&&L[0].school]||{name:"",motto:""};
  // v1.23: compact — unlocked moves as short rows (tap the name for details), locked ones folded away
  const op=L.filter(s=>(s.lv||1)<=f.lvl),lk=L.filter(s=>(s.lv||1)>f.lvl),eqd=equipped(f);
  const row=s=>{const r=f.skills[s.id]||0,eq=eqd.includes(s.id),k=skillKind(s),o=UI.skOpen===f.id+s.id;
    return `<div class="skrow ${r?"has":""} ${eq?"eq":""}"><button class="skn" data-act="skdesc" data-v="${f.id+s.id}" aria-expanded="${o}">${PIX["sk_"+k.k]}<b>${s.name}</b><span class="pips">${[1,2,3].map(i=>`<i class="${i<=r?"on":""}"></i>`).join("")}</span></button>
     ${mine?`<span class="skb">${r?`<button class="btn sm eqbtn ${eq?"on":""}" data-act="equip" data-id="${f.id}" data-v="${s.id}" ${!eq&&eqd.length>=MAX_EQUIP?"disabled":""}>${eq?"使用中":"使用"}</button>`:""}<button class="plus" data-act="learn" data-id="${f.id}" data-v="${s.id}" ${f.sp<1||r>=3?"disabled":""} aria-label="强化 ${s.name}">${r>=3?"MAX":"+"}</button></span>`:""}
     ${o?`<small class="skd">${s.desc}</small>`:""}</div>`;};
  return `<div class="school sm" style="--c:${sc.color}"><b>${sc.name}</b>${mine?`<span class="pill ${f.sp>0?"gold":""}">技能点 ${f.sp}</span><span class="pill">比赛使用 ${eqd.length}/${MAX_EQUIP}</span>${skResetBtn(f)}`:""}</div>
   <div class="sklist">${op.map(row).join("")||`<p class="meta">还没有解锁的招式</p>`}</div>
   ${lk.length?`<details class="sklock"><summary>未解锁的招式 ${lk.length} 招 · 下一个 Lv.${lk[0].lv}</summary>${lk.map(s=>`<div class="sklk"><span>Lv.${s.lv}</span><b>${s.name}</b><small>${s.desc}</small></div>`).join("")}</details>`:""}`;}
// v1.41: visible relationship stages — each one changes how she treats you
const REL_TIERS=[[0,"认识的人","还客客气气地叫你“经理”"],[20,"拳馆伙伴","会跟你闲聊，也会发些日常话题过来"],[40,"亲近的人","偶尔会脱口叫你的名字 · 愿意说自己的事"],[75,"特别的人","总是叫你的名字"]];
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
   <div class="pf-sum"><b class="pf-st">${esc(relLabel(G,f,H.lv))}</b><b class="pf-hl num">♥ Lv.${H.lv}</b><div class="bars">${bar("亲密度",full?100:H.into/H.need*100,full?"var(--gold)":"var(--red)",`${Math.round(H.total)}`)}${bar("信任",f.trust,"var(--gold)")}</div>${typeof missGap==="function"&&missGap(G,f.id)>=3?`<div class="missb">💭 想你了 · 没见面已经 ${missGap(G,f.id)} 周</div>`:""}<p>“${L(b>=UNLOCK.personality,UNLOCK.personality,P.personality)}”</p>${looks.length>1?`<details class="pf-dd"><summary aria-label="选择立绘服装"><b>${looks[li][1]}</b><i aria-hidden="true">▾</i></summary><div class="pf-ddl">${looks.map(([k,t],i)=>`<button data-act="plook" data-v="${k}" ${i===li?'aria-current="true"':""}>${t}</button>`).join("")}</div></details>`:""}</div></div>
   ${fold("人际关系",(typeof plRel==="function"?plRel(f):"")+relLadderHTML(f)+(f.camp==="player"?`<p class="meta trustx">${trustText(f)}</p>`:""),typeof plNew==="function"&&plNew())}
   ${fold("喜欢 / 不喜欢",`<h4 class="greent">喜欢</h4><div class="tchips">${chips(P.likes,"like",UNLOCK.likesAll)}</div><h4 class="redt">不喜欢</h4><div class="tchips">${chips(P.dislikes,"dislike",UNLOCK.dislikesAll)}</div>`)}
   ${fold(`送过的礼物 <small>${gl.length}</small>`,gifts?`<div class="tchips">${gifts}</div>`:"")}
   ${fold("资料",`<div class="pf-kv"><div><span>身高</span><b>${P.height}</b></div><div><span>生日</span><b>${L(b>=UNLOCK.bday||f.know.bday,UNLOCK.bday,P.bday)}</b></div><div><span>血型</span><b>${L(b>=UNLOCK.blood||f.know.blood,UNLOCK.blood,P.blood)}</b></div><div><span>流派</span><b>${esc(P.heritage)}</b></div><div><span>家乡</span><b>${esc(P.home)}</b></div><div><span>爱好</span><b>${L(b>=UNLOCK.hobby||f.know.hobby,UNLOCK.hobby,P.hobby)}</b></div></div>`)}
   ${fold("故事和秘密",`<p>${L(b>=UNLOCK.story,UNLOCK.story,P.story)}</p><h4>秘密</h4><p>${L(b>=UNLOCK.secret,UNLOCK.secret,P.secret)}</p>`)}`;}
/* v1.89.11: the relationship ladder — the same label as under the hearts, the current step lit */
function relLadderHTML(f){const H=heartLv(f).lv,cur=relLabel(G,f,H),k=relKind(G,f),away=isAway(G,f.id),pl=!k&&platonic(G,f.id),T=k==="lover"?LOVER_TIERS:pl?FRIEND_TIERS:HEART_TIERS,tierNow=heartTier(H,k==="lover"||k==="promise"||k==="ex"||pl?f.id:undefined);
  const lit=T.reduce((a,[lv],i)=>H>=lv?i:a,0),key=k==="friend"?"挚友":tierFor(tierNow,f);
  return `<div class="reltier rlad${typeof isMonoT==="function"&&isMonoT(G,f)?" rmono":""}"><b class="${relIsStatus(G,f)?"hstat":""}">${esc(cur)}</b><small>${esc(away?"她回来后标签会自动恢复":REL_DESC[key]||"")}</small>
   <ol class="rsteps">${T.map(([lv,n],i)=>`<li class="${i===lit&&k!=="friend"&&k!=="ex"?"on":H>=lv?"done":""}"><i>Lv.${lv}</i>${esc(tierFor(n,f))}</li>`).join("")}</ol>
   ${(()=>{const T=(typeof loveTitle==="function"?loveTitle(G,f):null)||(typeof friendTitle==="function"?friendTitle(G,f):null);return T?`<div class="ltitle${T.k==="mono"?" lmono":""}"><b>${T.k==="mono"?"💍":T.k==="pact"?"🤝":"✦"} ${esc(T.t)}</b><small>${esc(T.d)}</small></div>`:"";})()}
   <p class="meta rcap">本章爱心最高 Lv.${heartCapLv(G)}${HEART_NEXT[heartCapLv(G)]?` · ${HEART_NEXT[heartCapLv(G)]}`:""}</p>
   <div class="rbranch"${H<6&&!k?" hidden":""}><small>${typeof xlIs==="function"&&xlIs(f.id)?"告白时（亲密度75）":"分岔路（亲密度75＋信任40）"}</small><div>${REL_BRANCH.filter(([kk])=>kk!=="pact"||LOVE_IDS.includes(f.id)).map(([kk,n])=>`<span class="${kk===(k||(isPact(G,f.id)?"pact":null))?"on":""}">${esc(n)}</span>`).join("")}</div></div></div>`;}
function giftHTML(id){const f=G.F[id];
  const E=giftsFor(id).map(k=>[k,{...GIFTS[k],bond:giftBond(id,k)}]).sort((x,y)=>(x[1].bond||0)-(y[1].bond||0)||(x[1].only?1:0)-(y[1].only?1:0));
  {const lk=E.filter(([k,g])=>(g.bond||0)>(f.bond||0));const nx=lk[0];const hid=lk.length-(nx?1:0);E.splice(0,E.length,...E.filter(([k,g])=>(g.bond||0)<=(f.bond||0)),...(nx?[nx]:[]));E.hidden=hid;}
  return `<h2>送礼物给${esc(f.name)}</h2><p class="meta">买了马上送出 · 每人每周1件 · 越亲近，能送的越多${E.hidden?` （还藏着 ${E.hidden} 件）`:""} · 现金 ${fmt(G.cash)}</p>${souvHTML(id)}<div class="gifts">${E.map(([k,g])=>{const kn=f.know["gift_"+k],lk=(g.bond||0)>(f.bond||0);
   if(lk)return `<div class="giftbtn lockg"><b>???</b><small>解锁：♥ Lv.${1+Math.floor(Math.min(100,g.bond)/10)}</small></div>`;
   const lw=f.giftL&&f.giftL[k],cd=lw&&gameWeek(G)-lw<6&&(f.giftN||{})[k]?6-(gameWeek(G)-lw):0;
   return `<button class="giftbtn gic" data-act="give" data-id="${id}" data-v="${k}" ${G.cash<g.price?"disabled":""}>${typeof PIC==="function"?PIC("g_"+k):""}<b>${g.name}</b><small>${fmt(g.price)}${cd?` · 最近送过`:""}</small></button>`;}).join("")}</div>
   <p class="meta glegend">留意她收到时的反应，也可以在经历里看以前送过什么</p>`;}
/* v1.91.78 (Man): the souvenir bag in the camp page — pick a souvenir, pick who gets it, then her reaction scene */
const souvCount=()=>Object.values(G.souv||{}).reduce((a,b)=>a+(b>0?b:0),0);
const souvHas=()=>!!(G.souv&&Object.keys(G.souv).length)||!!G.region;
function souvBagHTML(){const S=G.souv||{},L=SOUV_IDS.filter(k=>S[k]>0);
  return `<section class="px card cpane on"><h3>伴手礼包</h3><p class="meta">去外地时可在伴手礼店买（酒店当晚的菜单，或上车回程前） · 每人每周1件，和礼物合计</p>
    ${L.length?`<div class="souvbag">${L.map(k=>`<div class="sv-item">${typeof svPic==="function"?svPic(k,2):""}<span><b>${esc(GIFTS[k].name)}</b><small>${GIFTS[k].pv&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[GIFTS[k].pv]?`特产：${esc(ROAD_DEST[GIFTS[k].pv].name)}`:`伴手礼${SOUV_RN[GIFTS[k].souv]}`} · 有 ${S[k]} 件</small></span><button class="btn sm gold" data-act="souvpick" data-v="${k}">送给… ▸</button></div>`).join("")}</div>`:`<p class="meta">包里空空的</p>`}</section>`;}
function souvGiveHTML(k){const it=GIFTS[k];if(!it)return "";const L=roster(G).filter(f=>GIFT_LINES[f.id]&&!isAway(G,f.id));
  return `<h2>把${esc(it.name)}送给谁？</h2><div class="sv-who">${L.map(f=>{const hd=(f.giftC||{})[k],cd=hd||f.giftWeek===gameWeek(G);return `<button class="sv-pc" data-act="give" data-id="${f.id}" data-v="${k}" ${cd?"disabled":""}>${faceImg(f,"sm")}<b>${esc(f.name)}</b><small>${hd?"这件她已经有了":cd?"这周已经送过了":`♥Lv.${heartLv(f).lv}`}</small></button>`;}).join("")}</div>
    <div class="mfoot"><button class="btn" data-act="closeModal">先不送</button></div>`;}
/* v1.89.23: souvenirs bought on regional trips — free to give, one gift a week like the rest */
function souvHTML(id){const S=G.souv||{},L=SOUV_IDS.filter(k=>S[k]>0&&!((G.F[id]||{}).giftC||{})[k]);if(!L.length)return "";
  return `<h3 class="souvh">旅行时买的伴手礼</h3><div class="gifts souvg">${L.map(k=>`<button class="giftbtn souv" data-act="give" data-id="${id}" data-v="${k}"><b>${esc(GIFTS[k].name)}</b><small>伴手礼：${SOUV_RN[GIFTS[k].souv]} · 有 ${S[k]} 件</small></button>`).join("")}</div>`;}
/* when the bars and the verdict point different ways, one line says what the bars leave out */
function vsWhy(me,op,A){const v=verdictOf(A.bestRate,me,op),r=A.bestRate;if(!((v.k<0&&r<.4)||(v.k>0&&r>=.6)))return "";const e=styleEdge(fightStyle(me),fightStyle(op)),hers=r<.4;
  const L=hers?[e<0?`风格：${styName(op)} 克制 ${styName(me)}`:"",(op.vet||0)-edgeOf(G,me)>.4?"对方比赛经验更多":"",me.fatigue>=50?`${me.name}有疲劳`:""]:[e>0?`风格：${styName(me)} 克制 ${styName(op)}`:"",edgeOf(G,me)-(op.vet||0)>.4?`技能帮大忙：${me.name} `:""];
  const t=L.filter(Boolean);return `<p class="vswhy">${hers?"数值是我们高，但 ":"数值是对方高，但 "}${t.length?t.join("和"):hers?"模拟对战里我们输得比较多":"模拟对战里我们赢得比较多"}</p>`;}
function considerHTML(o){const me=G.F[o.a],op=G.F[o.b];const A=adviseCached(o.a,o.b,o.rounds||3);const pct=x=>Math.round(x*100);const v=verdictOf(A.bestRate,me,op);const sc=scouted(op.id);const P=personaOf(op);
  return `<h2>比赛资料</h2><div class="vsrow"><div class="vsc">${faceImg(me)}<b>${esc(me.name)}</b>${hotBadge(me,1)}<span class="meta">${styName(me)}</span></div><span class="vs">VS</span><div class="vsc">${faceImg(op)}<b>${esc(op.name)}</b>${hotBadge(op,1)}<span class="meta">${styName(op)} · ${rec(op)}</span></div></div>${styMatchHTML(me,op)}${flavorHTML(o)}${effGap(G,me,op)>.4?`<p class="meta goldt">★ 赢了有额外积分和名望</p>`:effGap(G,me,op)<-.6?`<p class="meta">这场赢了也不太会涨名声</p>`:""}<div class="ocmp">${preCompare(me,op,o)}${vsWhy(me,op,A)}</div>
   ${P?`<p class="quote">“${esc(P.line)}” <span class="meta">— ${esc(P.tag)}</span></p>`:""}${h2hText(op)?`<p class="meta goldt">${h2hText(op)}</p>`:""}
   ${intelHTML(op)}${rinGraphHTML(op)}${(()=>{const CI=coachIntel(me,op,A),L=CI.tier===0?[CI.pct,...CI.news,...CI.adv]:CI.tier===1?[CI.pct]:CI.adv;return L.length?`<div class="ctip cintel"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()} <small class="pill sm isrc lv${CI.tier}">${CI.src}</small></b>${L.map(t=>`<i>${t}</i>`).join("")}</span></div>`:"";})()}
   ${sc?`<div class="planbars">${Object.entries(A.rates).sort((a,b)=>b[1]-a[1]).map(([k,x])=>`<div class="bar"><span>${PLANS[k].name}</span><i style="--v:${pct(x)}%;--bc:${k===A.best?"var(--gold)":"var(--blue)"}"></i><b class="num">${pct(x)}%</b></div>`).join("")}</div>`:""}
   <p class="meta">第${o.week}周  · ${(o.tierName||TIER[o.tier].name)}${op.camp==="rival"?op.lab?" · 曼谷维克特":op.indie?" · 自由":" · 黄金虎":""}${o.fair?" · 不影响排名 · 出场费用信件寄来":""}${o.beast?" · 不计入战绩":""}${o.win>=0&&o.lose>=0?` · 出场费 ${fmt(o.lose)} · 赢了再加 ${fmt(o.win-o.lose)}`:""}</p>
   <div class="mfoot">${coachOn()&&G.offers.some(x=>x.id===o.id)?`<button class="btn" data-act="otip" data-v="${o.id}">问丹师傅：该接吗？</button>`:""}${G.offers.some(x=>x.id===o.id)?`<button class="btn gold" data-act="accept" data-v="${o.id}" ${o.status==="conflict"?"disabled":""}>接比赛</button>`:""}<button class="btn ghost" data-act="closeModal">关闭</button></div>`;}
function actNear(a){let s=0;if(a.w1&&(G.season||1)===1)s+=Math.max(0,a.w1-G.week);if(a.rep)s+=Math.max(0,a.rep-G.rep)*2;if(a.week)s+=Math.max(0,a.week-G.week);if(a.fac)s+=20;if(a.lv)s+=15;return s;}
function campActsHTML(){const pk=UI.modal.pick;if(pk){const a=CAMP_ACTIONS[pk];return `<h2>确定这个活动？</h2><div class="px confirm"><b>${a.name}</b><p class="meta">${a.desc}${a.cost?` · 费用 ${fmt(a.cost)}`:""}</p><p class="meta">每周只能做1项</p>${a.mg?`<p class="meta">自己玩小游戏，效果看你的手艺 · 也可以跳过，拿普通效果：${a.skip}</p>`:""}</div><div class="mfoot"><button class="btn ghost" data-act="campback">返回</button>${a.mg?`<button class="btn" data-act="campok">跳过（普通效果）</button><button class="btn primary" data-act="campmg">${JOY_PX}自己玩</button>`:`<button class="btn primary" data-act="campok">确定</button>`}</div>`;}
  // v1.23: locked activities stay hidden except the next one to open, so the list stays short
  const all=Object.entries(CAMP_ACTIONS).filter(([k,a])=>!a.hidden&&!(a.yt&&!ytIn(G,a.yt))),open=all.filter(([k,a])=>!campActLocked(G,a)),lockd=all.filter(([k,a])=>campActLocked(G,a));
  const nx=lockd.sort((x,y)=>actNear(x[1])-actNear(y[1]))[0];
  return `<h2>本周拳馆活动</h2><p class="meta">每周可选1项${lockd.length>1?` · 还有 ${lockd.length-1} 个隐藏活动`:""}</p><div class="acts">${[...open,...(nx?[nx]:[])].map(([k,a])=>{const lock=campActLocked(G,a);return `<button class="actbtn ${lock?"lockd":""} ${a.mg?"mg":""}" data-act="campick" data-v="${k}" ${lock||G.campUsed||(a.cost>0&&G.cash<a.cost)?"disabled":""}>${a.mg?`<span class="mgtag">${JOY_PX}MINIGAME</span>`:""}${k==="class"&&(G.season||1)===1&&G.week<=3&&!lock?`<span class="recotag">推荐</span>`:""}<b>${a.name}</b><small>${lock?`解锁：${lock}`:a.desc+(a.cost?` · ${fmt(a.cost)}`:"")}</small></button>`;}).join("")}</div>`;}
function studInfoHTML(){const n=students(G),cap=studentCap(G),d=studentDemand(G),fee=studentFee(G);
  return `<h2>拳馆学员</h2><div class="px confirm"><img class="face sm" src="${faceSrc("coach")}" alt="" style="float:left;margin:0 10px 4px 0">
   <p>来跟丹师傅学拳的游客和附近的孩子。他们不是上台比赛的选手，却是<b>拳馆的主要收入</b>，每周都会交学费</p></div>
   <div class="kv-row"><span>目前学员</span><b class="num">${n} 人</b></div>
   <div class="kv-row"><span>每人每周学费</span><b class="num">${fmt(fee)}</b></div>
   <div class="kv-row"><span>每周收入</span><b class="num pos">+${fmt(n*fee)}</b></div>
   <p class="meta">学员每周增加1–2人，直到想来学的人数或拳馆能收的上限。拳馆最多能收 ${STU_MAX} 人</p>
   <h3>想来学 ${d} 人，来自</h3><ul class="mlist"><li>名望 · 拳馆招牌 · 双条车 · 标准拳台 · 拳馆等级</li></ul>
   <h3>最多可收 ${cap} 人</h3><ul class="mlist"><li>初始6 · 教学场 +3/级 · 丹师傅升级 +2/级 · 雇用的教练 +1/人（最多5）</li></ul>
   ${d>cap?`<p class="meta goldt">想来学 ${d} 人，但只能收 ${cap} · ${capWayText(G)||"拳馆学员已满"}</p>`:n<Math.min(d,cap)?`<p class="meta">正在增加：还有 ${Math.min(d,cap)-n} 人</p>`:""}`;}
function weekCards(r){const R=roster(G);if(!R.length)return "";const P={};(r.prog||[]).forEach(p=>P[p.id]=p);
  return `<div class="wkcards">${R.map(f=>{const p=P[f.id];const nb=nextBooking(f);return `<div class="wkc px">${faceImg(f,"sm")}<b>${esc(f.name)} <span class="lv">Lv.${f.lvl}</span></b>
    <div class="minis"><span>EXP</span>${mini(f.xp/Math.max(1,xpNeed(f))*100,"var(--gold)")}<span>疲劳</span>${mini(f.fatigue,f.fatigue>=52?"var(--red)":"var(--warn)")}</div>
    ${p?radarSVG(f,110,p.before):""}<span class="meta">${f.injury?`<span class="redt">受伤 ${f.injury} 周</span>`:nb?`比赛 第${nb.week}周 `:"无比赛"}${f.sp>0?" · <span class=\"goldt\">有技能点</span>":""}</span></div>`;}).join("")}</div>`;}
/* v1.90.7: the money tab says where the weekly costs come from (players could not tell what "camp upkeep" was) */
function upkeepParts(G){const t=facTotal(G),lv=campLevel(G),pf=petFood(G),P=[["拳馆基本维护费",1800],[`拳馆强化共 ${t} 级 × ฿220`,t*220]];
  if(lv>1)P.push([`拳馆变大了（拳馆 Lv.${lv})`,[0,0,800,1800][lv]]);if(pf)P.push([`宠物伙食费（${(G.pets||[]).length} 只）`,pf]);const ac=acBill(G);if(ac)P.push(["空调和空气净化器电费（热季/粉尘季）",ac]);return P;}
function wageParts(G){const P=roster(G).map(f=>[`${f.name} (Lv.${f.lvl||1})`,wageOf(f)]).filter(x=>x[1]>0);
  if(G.staff)G.staff.forEach(k=>STAFF[k]&&P.push([`${STAFF[k].name} · ${STAFF[k].role}`,staffWage(G,k)]));else if(G.fac.assistants)P.push([`助理教练 ${G.fac.assistants} 人`,G.fac.assistants*2500]);
  (G.kids||[]).forEach(k=>KIDS[k]&&P.push([`${KIDS[k].name} · ${KIDS[k].role}`,staffWage(G,k)]));if(typeof CREW!=="undefined"){for(const k in G.crew||{})P.push([`${CREW[k].name} · ${CREW[k].role}`,CREW[k].wage]);P.push(...careParts(G));}return P;}
const kvDetails=(label,total,parts)=>`<details class="kvd"><summary class="kv-row"><span>${label} <small class="meta kvarr">▾</small></span><b class="num neg">-${fmt(total)}</b></summary><div class="kv-sub">${parts.map(([n,v])=>`<div><span>${esc(n)}</span><span class="num">-${fmt(v)}</span></div>`).join("")}</div></details>`;
function incNote(G){const L=[];if(ytKey(G)==="tourist")L.push("今年主题是游客多，学员收入 ×1.2");if(G.disaster&&gameWeek(G)<G.disaster.untilAbs)L.push(`${G.disaster.name} 学员收入只剩 ${Math.round((G.disaster.inc||0)*100)}%（还有 ${G.disaster.untilAbs-gameWeek(G)} 周）`);
  return L.length?`<div class="kv-sub">${L.map(t=>`<div><span>${esc(t)}</span></div>`).join("")}</div>`:"";}
/* v1.91.237 (Man): one line for the four-region campaign, so the weekly report shows the province and the regions side by side */
/* v1.91.265: while a rival's price-cut course runs, the weekly report says so */
function clReportLine(){const C=typeof clCut==="function"&&clCut(G);if(!C)return "";const left=C.until-gameWeek(G);
  return `<div class="mnews">🏷️ 拳馆 ${esc(C.gym)} 正在打折招生，还有 ${left} 周 · ${C.resp==="match"?"我们也降学费应战（学费 −15%）":C.resp==="promo"?"靠我们的活动留住了学员":"想来我们这儿的人 −20%"}</div>`;}
/* v1.91.517 (Man: "a full page should show 4 fight cards"): the cards carry the tag only; what it does is written in the plan sheet and the opponent sheet */
const flavChips=o=>`${o.otag&&OPP_TAG[o.otag]?`<span class="pill">🥊 ${OPP_TAG[o.otag].n}</span>`:""}${o.cond&&RING_COND[o.cond]?`<span class="pill red">⚠ ${RING_COND[o.cond].n}</span>`:""}`;
const flavorHTML=o=>!o.otag&&!o.cond?"":`<div class="oflav">${o.otag&&OPP_TAG[o.otag]?`<span class="pill sm" title="${OPP_TAG[o.otag].d}">🥊 ${OPP_TAG[o.otag].n}</span>`:""}${o.cond&&RING_COND[o.cond]?`<span class="pill sm red" title="${RING_COND[o.cond].d}">⚠ ${RING_COND[o.cond].n}</span>`:""}<small class="meta">${[o.otag&&OPP_TAG[o.otag]?OPP_TAG[o.otag].d:"",o.cond&&RING_COND[o.cond]?RING_COND[o.cond].d:""].filter(Boolean).join(" · ")}</small></div>`;
/* v1.91.268 foreign-student guest house card (camp ▸ upgrades) */
function frnHTML(){const F=G.frn;if(!F)return "";const nx=F.lv<3?FRN_LV[F.lv+1]:null,cap=frnCap(G),st=F.stars==null?frnStarsNow(G):F.stars;
  const help=roster(G).filter(f=>FRN_HELP[f.id]);
  return `<section class="px card frn"><h3>🏨 外国学员宿舍${F.lv?` · 等级 ${F.lv}`:""}</h3>
   ${F.lv?`<p class="meta">目前学员 <b>${(F.guests||[]).length}/${cap}</b> 人 · 评价 <b class="goldt">${"★".repeat(Math.round(st))}${"☆".repeat(5-Math.round(st))}</b> ${st.toFixed(1)} · 学费 ${fmt(frnFee(G))}/人/周${frnHigh(G)?" · <b class=\"goldt\">旺季，预约很多</b>":""}</p>
   <p class="meta">宿舍维护费 ${fmt(FRN_LV[F.lv].up)} + 伙食 ${fmt(FRN_PER)}/人 · 翻译 ${frnInterp(G)?fmt(FRN_INTERP):"詹姆斯老师当翻译（免费）"} /周 · 开业至今净收入 ${fmt(F.tot||0)}</p>
   <div class="frnhelp"><span class="meta">请谁帮忙教（评价 +0.5 · 收入 +10% · 她每周疲劳 +6）：</span><div class="seg sm"><button data-act="frnhelp" data-v="" aria-pressed="${!F.help}">无</button>${help.map(f=>`<button data-act="frnhelp" data-v="${f.id}" aria-pressed="${F.help===f.id}">${esc(f.name)}</button>`).join("")}</div></div>`
   :`<p class="meta">府泰拳协会邀我们开课。外国学员付的学费大约是泰国人的3.5倍，住1〜4周，评价越好来的人越多。第26〜40周是旺季</p>`}
   ${nx?`<button class="btn gold" data-act="frnbuild" ${G.cash<nx.c?"disabled":""}>${F.lv?"扩建":"建造"}宿舍等级 ${F.lv+1} · ${fmt(nx.c)} · 可收 ${nx.cap} 人</button>`:`<p class="meta goldt">已建到最高级</p>`}</section>`;}
function frnReportLine(){const F=G.frn;if(!F||!F.lv)return "";return `<div class="mnews">🏨 外国学员 ${(F.guests||[]).length}/${frnCap(G)} 人 · 评价 ${(F.stars||0).toFixed(1)}★${G.cl&&G.cl.vcut>gameWeek(G)&&!G.cl.vads?" · 正和维克特拳馆抢预约":""}</div>`;}
function rgReportLine(){const R=G.region;if(!R||!R.belts)return "";const belts=Object.values(R.belts).reduce((n,v)=>n+Object.keys(v||{}).length,0),cups=(R.cups||[]).length;
  const ser=Object.values(R.champ||{}).find(c=>c&&c.state==="series"&&c.next),nx=R.trip&&R.trip.wk?`下次出行 第${R.trip.wk}周 `:ser?`地区冠军赛 第${ser.next.wk}周 `:"";
  return `<div class="mnews rgline">🏆 四地区争霸战 · 地区腰带 ${belts}/16 · 奖杯 ${cups}/4${nx?` · ${nx}`:""}</div>`;}
function reportHTML(){const r=G.lastReport;const ann=[];
  for(const d of ["A","B"])for(const [id,pos] of Object.entries(r.rank[d]||{})){const f=G.F[id];if(!f||(f.camp!=="player"&&f.camp!=="rival"))continue;
    const m=(r.move&&r.move[d]&&r.move[d][id])||0;ann.push({f,pos,m,d});}
  ann.sort((a,b)=>(b.f.camp==="player")-(a.f.camp==="player"));
  const cut=r.stage==="local"?4:r.stage==="district"?4:0;
  /* v1.91.322 (Man: new players quit after the first weekly report — red "out of zone" and money going down read as losing) — the first weeks of a new camp read as a start, not a verdict */
  const early=(G.season||1)===1&&r.stage==="local"&&r.week<=6;
  const coachEarly=early&&r.week<=3?`<div class="ctip wkcoach"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${r.week===1?"头几周能力只会一点点涨，这很正常。赢了比赛，积分和钱自然会来":r.week===2?"拳馆刚起步，前一阵子支出会比收入多。真正的钱来自比赛出场费和特别课":`离区赛截止还有 ${20-r.week} 周。赢个三四场就能进前四了`}</span></div>`:"";
  const tu=(r.tierUp||[]).filter(x=>G.F[x.id]),hu=(r.heartUp||[]).filter(x=>G.F[x.id]);
  /* v1.91.285 (Man): the week ends on the good news first — training MVP — before the ranking board */
  const gs=(r.gains||[]).map(x=>{const t=Object.values(x.gains||{}).reduce((a,b)=>a+b,0);const top=Object.entries(x.gains||{}).sort((a,b)=>b[1]-a[1])[0];return {x,t,top};}).filter(g=>G.F[g.x.id]&&g.t>=.05).sort((a,b)=>b.t-a.t);const mvp=gs[0];
  const hi=mvp&&!G.casual?`<div class="wkhi">${mvp?`<div class="wkh mvp">${faceImg(G.F[mvp.x.id],"sm")}<span><small>本周训练MVP</small><b>${esc(G.F[mvp.x.id].name)}</b><em>总能力 +${mvp.t.toFixed(1)}${mvp.top&&ATTR_LABEL[mvp.top[0]]?` · ${ATTR_LABEL[mvp.top[0]]} +${mvp.top[1].toFixed(1)}`:""}</em></span></div>`:""}</div>`:"";
  /* v1.91.516 (Man: "too much to read"): the first five reports of a new camp are three numbers and what opens next; the full page folds under "ดูทั้งหมด" */
  const nbR=typeof lean2==="function"&&lean2()&&(G.season||1)===1&&r.week<=5;if(nbR&&typeof plReport==="function")return plReport(r,{hi,coachEarly,hu,tu,ann,cut,early},mvp); /* v1.91.629 (Benz 8) */
  const full=reportFull(r,{hi,coachEarly,hu,tu,ann,cut,early});if(!nbR)return `<h2>第${r.week}周总结 </h2>${full}`;
  const L=[],me=ann.find(a=>a.f.camp==="player");if(mvp)L.push([`能力变化：${G.F[mvp.x.id].name}`,"",`+${mvp.t.toFixed(1)}`,true]);
  if(G.lean.c0!=null)L.push(["现金",fmt(G.lean.c0),fmt(r.cash),r.cash>=G.lean.c0]);
  if(me&&G.lean.r1){const o=G.lean.r0,n=G.lean.r1;L.push([`的排名：${me.f.name}`,o&&o!==n?String(o):"",String(n),!o||n<=o]);}
  return `<h2>第${r.week}周总结 </h2><div class="nbrep">${campDiffHTML(L)}<p class="goal">${nextGoalText()}</p>
   ${hu.map(x=>`<p class="cr-note">♥ 亲密度升级：${esc(G.F[x.id].name)}升到 Lv.${x.lv}</p>`).join("")}</div><details class="nbfull"><summary>查看全部</summary>${full}</details>`;}
function reportFull(r,{hi,coachEarly,hu,tu,ann,cut,early}){return `${typeof bustBannerHTML==="function"?bustBannerHTML():""}${weekHeroHTML(r)}${hi}${coachEarly}<p class="goal">${nextGoalText()}</p>
   ${hu.length?`<div class="heartup">${hu.map(x=>`<div class="hu">${faceImg(G.F[x.id],"sm")}<span>亲密度升级：<b>${esc(G.F[x.id].name)}</b> 升到 <b class="hlvn">♥ Lv.${x.lv}</b><small class="meta">${relLabel(G,G.F[x.id],x.lv,true)}</small></span></div>`).join("")}</div>`:""}
   ${tu.length?`<div class="tierup">${tu.map(x=>{const f=G.F[x.id],a=TIER_BY[x.from],b=TIER_BY[x.to],up=b.i>a.i;return `<div class="tu ${up?"up":"down"}">${faceImg(f,"sm")}<span><b>${esc(f.name)}</b> ${up?"升上":"降到"} <b>${tierIc(b)} ${b.n}</b><small class="meta">原本 ${tierIc(a)} ${a.n}</small></span></div>`;}).join("")}</div>`:""}
   ${ann.length&&cut?`<div class="announce"><div class="ann-h">排名公告 · ${STAGE_NAME[r.stage]}</div>${ann.map(a=>`<div class="ann ${a.f.camp==="player"?"me":""}">${faceImg(a.f,"sm")}<b>${esc(a.f.name)}</b><span class="meta">级别 ${a.d}</span><span class="rk">排名 ${a.pos}</span>${moveIcon(a.m)}${cut?(a.pos>cut&&a.f.camp==="player"&&early?`<span class="pill gold">还有 ${Math.max(1,20-r.week)} 周截止</span>`:`<span class="pill ${a.pos<=cut?"green":"red"}">${a.pos<=cut?"晋级区内":"晋级区外"}</span>`):""}</div>`).join("")}</div>`:""}
   ${r.prog?`<details class="prog"><summary class="ann-h">4周成长曲线（点击查看）</summary><div class="progrow">${r.prog.filter(p=>G.F[p.id]).map(p=>{const f=G.F[p.id];const sum=Object.keys(p.before).reduce((s,k)=>s+(f.a[k]-p.before[k]),0);
     return `<div class="pcell">${radarSVG(f,150,p.before)}<b>${esc(f.name)}</b><span class="meta">总值 ${sum>=0?"+":""}${sum.toFixed(1)}</span></div>`;}).join("")}</div></details>`:""}
   ${rgReportLine()}${clReportLine()}${frnReportLine()}
   ${G.merch&&(G.merch.news||[]).length?`<div class="mnews">${G.merch.news.map(x=>`<div>${esc(x)}</div>`).join("")}</div>`:""}
   <div class="chips3">${G.casual?"":`<span class="chip"><small>学员</small><b class="num pos">+${fmt(r.inc)}</b></span>`}<span class="chip"><small>支出</small><b class="num neg">-${fmt(r.up+r.wg+(r.debtPay||0))}</b></span><span class="chip"><small>现金</small><b class="num ${r.cash<0?"neg":""}">${fmt(r.cash)}</b></span></div>
   <details><summary>圈内比赛结果（${r.log.length})</summary><div class="log">${r.log.map(l=>`<div>${esc(l)}</div>`).join("")||"<div>平静的一周</div>"}</div></details>`;}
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
   <p class="gbmsum">获得新卡 ${nw} 张 · 重复 ${L.length-nw} 张（可用来升级或分解成星屑）</p>
   <div class="gbacts" style="animation-delay:.7s"><button class="btn gold" data-act="gok">好的</button></div>`;}
function gbRevealHTML(s){if(s.multi)return gbMultiHTML(s);const C=CARDS[s.id],RR=CARD_R[C.r],res=s.res,o=(G.cards||{})[s.id]||{},d0=.45+RR.s*.14,who=C.who||cardWho(C.c);
  const q=(C.r==="SR"||C.r==="SSR")?(C.q||cardBlurb(C)):"";
  return `<div class="ccard big gbcard" data-rarity="${C.r}" style="--rc:${RR.c}">${cardArtHTML(C)}<span class="tstar">${Array.from({length:RR.s},(_,i)=>`<i style="animation-delay:${.45+i*.14}s">★</i>`).join("")}</span><b>${esc(C.t)}</b><small>${C.r} · ${esc(who)}</small></div>
    <span class="gbtag ${res.isNew?"new":"dup"}" style="animation-delay:${d0}s">${res.isNew?"新卡！":res.canUp?"重复卡！可以升级了":"重复卡！留着分解成星屑吧"}</span>
    ${q?`<p class="gbq" style="animation-delay:${d0+.25}s">“${esc(q)}” <em>— ${esc(who)}</em></p>`:""}
    <div class="gbacts" style="animation-delay:${d0+.4}s">${res.isNew?`<button class="btn" data-act="cardplay" data-v="${s.id}">看故事</button>`:`<button class="btn" data-act="cardinfo" data-v="${s.id}">${res.canUp?"⬆ 去升级":"卡牌页"}</button>`}<button class="btn gold" data-act="gok">好的</button></div>`;}
function gboxHTML(){const loy=GB.box==="loy",xm=GB.box==="xmas",four=GB.box==="four",s=GB.st,cost=gbCost(),ok=(G.dust||0)>=cost;
  const rates=GB_RATES[GB.box].map(([r,p])=>`<span class="rr" style="color:${CARD_R[r].c}">${r}</span><span class="bar" style="color:${CARD_R[r].c}"><i style="width:${p}%"></i></span><span class="pc">${p}%</span>`).join("");
  const pity=loy?LG_PITY:xm?XG_PITY:GACHA_PITY,left=gbPityLeft();
  return `<div class="gbhead"><h2>${loy?"水灯节抽卡":xm?"圣诞抽卡":four?"四地区扭蛋机":"诗里猜拳馆抽卡"}</h2><span class="gbdust">✦ ${G.dust||0}</span><button class="gbq-btn" data-act="gboxq" aria-label="概率和保底">?</button></div>
  <div class="gbstage ${loy?"loy":xm?"loy xmas":four?"four":""}" data-act="gskip">
   <canvas width="180" height="240" data-gbox="1"></canvas>
   ${s?"":`<button class="gbhit" data-act="gpull" aria-label="转动扭蛋机，使用 ${cost} 星屑"></button>`}
   <div class="gbcut ${s&&s.fired.cut&&!s.shown?"on":""}">${s&&s.fired.cut&&!s.shown?gbCutHTML(s):""}</div>
   <div class="gbrev ${s&&s.shown?"on still":""}">${s&&s.shown?gbRevealHTML(s):""}</div>
   <div class="gbflash"></div>
   <div class="gbhint ${s||ok?"blink":""}" ${s&&s.shown?'style="display:none"':""}>${s?"点击跳过":ok?`点扭蛋机开抽 · ${cost?cost+"✦":"免费！"}`:`星屑不够 · 需要 ${cost}✦`}</div>
   ${UI.gq?`<div class="gbsheet"><div class="gbsbox"><h3>抽卡概率</h3><div class="gbrt">${rates}</div>
     <div class="gbpity">每 ${pity} 次保底一张SSR · 优先还没有的卡<br>再抽 <b>${left}</b> 次必出SSR<div class="gbmeter"><i style="width:${Math.min(100,(pity-left)/pity*100)}%"></i></div></div>
     <p>${loy?"这个卡池只在水灯节期间开放 ":xm?"这个卡池只在圣诞到新年期间开放 ":""}${four&&(G.g4||{z:[]}).z.length<4?`<b>每打败一位地区冠军，该地区的10张卡就会加入</b><br>`:""}抽到已有的卡会存成重复卡，可在卡牌页用来升级，或分解成星屑</p>
     <button class="btn" data-act="gboxq">关闭</button></div></div>`:""}
  </div>
  ${s?"":gbFootHTML()}`;}
const gbPool=()=>Object.keys(CARDS).filter(k=>{const C=CARDS[k];return GB.box==="loy"?C.lg:GB.box==="xmas"?(C.xg&&cardOpen(G,k)):GB.box==="four"?(C.g4&&(!C.zone||(G.g4||{z:[]}).z.includes(C.zone))):(C.g&&!C.lg&&!C.xg&&cardOpen(G,k));});
function gbFootHTML(){const P=gbPool(),own=P.filter(k=>(G.cards||{})[k]).length,RO={SSR:0,SR:1,R:2,N:3};
  const feat=P.filter(k=>CARDS[k].r==="SSR"||CARDS[k].r==="SR").sort((a,b)=>RO[CARDS[a].r]-RO[CARDS[b].r]||(!!(G.cards||{})[a])-(!!(G.cards||{})[b])).slice(0,3);
  const img=k=>{const C=CARDS[k],a=CARD_ART[k];return a&&a.f?`${ASSET}${a.f}${/\./.test(a.f)?"":".webp"}`:cardFig(C);};
  const pity=GB.box==="loy"?LG_PITY:GB.box==="xmas"?XG_PITY:GACHA_PITY,left=gbPityLeft(),base=GB.box==="loy"?LG_COST:GB.box==="xmas"?XG_COST:GACHA_COST,free=GB.box==="xmas"?(G.xmasFree||0):0,c1=free?0:base,c10=base*Math.max(0,10-Math.min(free,10)),d=G.dust||0;
  return `<div class="gbfoot ${GB.box}">
   <div class="gbbtns"><button class="btn" data-act="gpull" ${d>=c1?"":"disabled"}>抽1次 · ${c1?c1+"✦":"免费！"}</button><button class="btn gold" data-act="gpull10" ${d>=c10?"":"disabled"}>抽10次 · ${c10}✦</button></div>
   ${feat.length?`<div class="gbfeat"><small>本卡池精选</small><div>${feat.map(k=>{const C=CARDS[k];return `<button class="gbf" data-act="cardinfo" data-v="${k}" data-rarity="${C.r}" style="--rc:${CARD_R[C.r].c}"><span style="background-image:url(${img(k)})"></span><b>${C.r}</b>${(G.cards||{})[k]?"<i>已有</i>":""}</button>`;}).join("")}</div></div>`:""}
   <div class="gbinfo"><div class="gbpb"><span>距SSR保底还有 <b>${left}</b> 次</span><div class="gbmeter"><i style="width:${Math.min(100,(pity-left)/pity*100)}%"></i></div></div><span class="gbown">🃏 ${own}/${P.length}</span></div>
   <div class="gbrates"><small>概率</small>${GB_RATES[GB.box].map(([r,p])=>`<span style="color:${CARD_R[r].c}">${r} ${p}%</span>`).join("")}</div></div>`;}
/* v1.91.71 (Man): a fresh popup for the manager's face only — the v1.90 Loy Krathong list is retired */
const PATCH_AV={id:"1.91.71",ver:"Muay Thai Moe v1.91",title:"经理有自己的样子了",lead:"像素小人和动漫半身像都能自己换装了，在 设置 → 编辑角色 里选",items:[
 ["🧑‍💼","你的动漫立绘","经理也有和女孩们同样画风的半身像。性别、发型、帽子、发色、肤色、瞳色、衣服、衣服颜色、裤子、眼镜，选什么就显示什么。还能试6种表情"],
 ["✏️","角色随时可以改","在 设置 → 编辑角色 里，名字、外貌、衣服随时能改。难度和种子不会变，反悔了就按“还原”"],
 ["🎲","一键全部随机","全部随机按钮会把昵称、性别、外貌、衣服、配饰一起随机。新开游戏和编辑角色时都能用"],
 ["🎬","在对话场景和女孩们并肩","用“在场景里看看”就能看到自己和卡蒂站在一起说话。不想看到自己，就在设置里关掉“在对话场景里显示自己”"]],
 foot:"经理，今天打扮得很帅气嘛，跟谁有约吗？✦"};
/* v1.91.80 (Man): a second popup, shown after the manager one — opponent intel, Rin, tape prices */
const PATCH_TAPE={id:"1.91.80",ver:"Muay Thai Moe v1.91",title:"对手录像、丹师傅，还有琳",lead:"赛前能更深入了解对手了。知道得越多，丹师傅的建议也越准",items:[
 ["🎞️","丹师傅只按他知道的判断","没看录像时，师傅只能说圈内消息和大概胜算。交过手的话，他会记得当时的对手。看了录像，计划、克制训练和注意事项他都会讲得很细"],
 ["📊","琳的录像分析","琳在拳馆的话，看录像时能看到对手过去的成长曲线：是势头正猛还是停滞不前，比赛当天大概有多强"],
 ["💸","录像价钱看比赛","大赛、强敌、名将、四地区冠军赛的录像比较贵。拳馆越有名，卖录像的越会喊价。录像室照样半价"],
 ["🧑‍🏫","丹师傅找你谈话","每4周，丹师傅会来谈谈弟子的弱点、潜能和泰拳招式。赛前对比里的“体力”改名为“韧性”"],
 ["✨","潜能更强了","潜能练到Lv.3以上后，每级 +10%（以前是5%），最高170%。后来加入的选手会补回之前少给的技能点"]],
 foot:"所有对手的资料琳都收集好了。经理只管去买录像，剩下的交给我 ✦"};
const PATCH_FIX={id:"1.91.111",ver:"Muay Thai Moe v1.91.111",title:"诗里猜拳馆报告",lead:"让第一年的赛事流程贴合剧情，并打磨了拳台、信件和拳馆生活的细节",items:[
 ["🏆","第一年决赛照剧本走","第一年，珀洛伊不会输给游戏自动判定的比赛，并和卡蒂分在不同半区；珐和茉莉也一样。卡蒂或茉莉赢下半决赛，就会在5回合决赛对上劲敌"],
 ["🥊","通往腰带的路更清楚","第一条腰带要打锦标赛拿。卫冕战只打1场，丢了腰带就得重新挑战。只能参加自己级别（A或B）的比赛"],
 ["⚡","死斗赛更常举办","增加了举办周数，并修正人数不足时的对阵，让赛事能顺利打完"],
 ["✉️","逃跑的鸡和牛也会写信来","见过一次之后，它们每3周会各寄一封挑战书到信箱。对手会跟着拳馆变强"],
 ["🎬","冠军画面和市场场景","领腰带或奖杯时，拳台上只有两位选手，没有裁判，赢家会在烟花中举手。周末逛市场也换回了市场背景"],
 ["🎞️","对手录像和琳","录像价格调到几百到几千铢。琳每3周会免费帮忙看一次录像。许多立绘换成了更清晰的原图"]],
 foot:"丹师傅捎话：好好练，信都要看，我们拳台边见！✦"};
/* popups queue up in order; each one is closed on its own */
const PATCH_TANI={id:"1.93",ver:"Muay Thai Moe v1.93",title:"芭蕉林里传来笑声",lead:"诗里猜拳馆多了些要你自己去发现的故事，只透露一点点",items:[
 ["🪷","拳馆功德","拳馆后面的芭蕉林里，有什么醒来了……偶尔做做功德吧，在拳馆活动里可以看到"],
 ["🐾","宠物有等级了","按主页的宠物按钮，每周陪它们玩。慢慢你就会知道它们对拳馆多有帮助"],
 ["📻","泰拳问答 · 七个石臼","多听听收音机，说不定哪天节目会邀请你"],
 ["💖","白钰和派琳","那两个人，开始用不一样的眼光看我们拳馆了……"],
 ["🌳","新场景","新背景。每一场戏都发生在该发生的地方"],
 ["✨","细节打磨","像素图标、更鲜明的立绘，还有好多别的，找找看吧"]],
 foot:"丹师傅捎话：偶尔也做做功德 ✦"};
const PATCH_SKN={id:"1.94",ver:"Muay Thai Moe v1.94",title:"泰拳古式招名",lead:"所有人的技能都换了新名字，更有泰拳味。强度完全没变",items:[
 ["🥊","招名全面翻新","卡蒂、茉莉、琳、珀洛伊、珐的技能，改用了母招、子招等泰拳招名。各自仍保留他绍、猜也、华富里、呵叻、虎派的味道。能力和已强化的技能都不变"],
 ["♟️","琳落子","琳的部分招式取名自泰国象棋：“先看三步”“困住王棋”，传说级则是“将死”"],
 ["🐯","珀洛伊靠自己的强","珀洛伊的技能不再依靠姐姐，而是属于呵叻之虎自己的力量"],
 ["🪞","白钰技能树完成","白钰来到拳馆后，和其他女主角一样有3条技能路线，其中有能把看过的招还回去的反射路线"],
 ["👁️","复刻之眼","白钰的被动技能。回合结束时，记住对手打中最多的那一招，下一回合用更强更准的同一招还回去"]],
 foot:"丹师傅说：招名换了，流的汗可一滴不少 ✦"};
const PATCH_MG={id:"1.95",ver:"Muay Thai Moe v1.95",title:"石臼声响彻拳馆",lead:"小游戏加入新曲，可以挑战纪录。拳台上的每一击也更有分量",items:[
 ["🥁","9首新曲","沙袋和青木瓜沙拉各有简单、普通、困难3首。每首的音乐和背景都不同，谱面固定，最高纪录按曲保存。目标是全曲S和FULL COMBO！每周还有轮换的本周金曲"],
 ["🥗","普拉姐的店来挑战","阿黛姨对面开了普拉姐的青木瓜沙拉店，要来抢客人。敲得准，销量就能赢过她。阿黛姨会全程实况"],
 ["🏃","全新赛跑","只要连按就好。准备好，等3盏红灯变绿就起跑，实况会带着全场替你加油"],
 ["💥","打击更有分量","掉的血会留下痕迹，回合开始有提示，KO时慢动作播放最后一击。奖金会飞进钱包，快出好东西时手机会震动"],
 ["🎨","小游戏画面翻新","从有背景图的卡片选曲。结束后，横幅会告诉你是不是新纪录。敲打和搅拌按钮的颜色和音符一致"]],
 foot:"阿黛姨捎话：可别输给普拉姐的店 ✦"};
/* v1.91.200 (Man): the running update gets its own note, so players who already read v1.95 see it too */
const PATCH_RUN={id:"1.96",ver:"Muay Thai Moe v1.96",title:"拳馆跑道和运动会",lead:"赛跑不再只是拳馆伙伴的100米。选手的速度和韧性，每一步都会体现出来",items:[
 ["🏃","拳馆的3种跑道","和自己的纪录残影比的100米计时赛 · 1对1对决 · 4人400米：先跟着鼓点按，最后冲刺"],
 ["🪜","挑战全县5人","对决模式有挑战阶梯，从摩的师傅旺叔到全县跑得最快的人。每个人的跑法都不同，赢1个就出现下一个"],
 ["✉️","信里寄来的赛跑挑战","多留意信箱。有些周，对手拳馆的人会约你在寺庙广场赛跑。赢了全馆名望和士气都会涨"],
 ["🎌","四色四道的运动会","年中举办，有100米、400米、拔河，还有要在圆圈缩到刚好时交棒的4×100米接力。最后在领奖台公布结果 · 有些年会有意想不到的客人来跑"],
 ["🎨","像素游戏风外观","所有小游戏都有像素风的边框、按钮和数字。播放小游戏音乐时，其他音乐会停下"]],
 foot:"丹师傅捎话：光跑得快不行，还得会交棒 ✦"};
/* (Man): players asked which style beats which — the in-game guide and the style edge on fight sheets */
const PATCH_GUIDE={id:"1.97",ver:"Muay Thai Moe v1.97",title:"游戏指南登场",lead:"在拳馆里有不懂的，就打开指南。从训练到拳台，全都有",items:[
 ["📘","游戏指南","按右上角的齿轮，再按书本图标的“游戏指南”。共11章，有“拳馆的一周”“训练和录像”“拳台上”“技能”“恋爱”“卡牌”“名词解释”等，短小好读"],
 ["🥊","相克表","5种泰拳风格（重拳、步法、压迫、内围、等反击）的表。每种克2种、怕2种，也能看出哪位选手走哪条技能路线能换风格"],
 ["🎞","克制 · 被克","看了对手录像，比赛资料和比赛计划会显示双方风格，并标出“克制”“被克”“持平”。被克时，还会告诉你拳馆里谁能克制她"],
 ["💡","风格旁的“？”按钮","比赛中点风格旁的“？”，会马上打开风格那一章，看完就能回到原画面"]],
 foot:"丹师傅捎话：看完指南，也别忘了训练 ✦"};
/* (Man): the in-game popup for the camp-art update — short teasers, no spoilers */
const PATCH_CAMP={id:"1.98",ver:"Muay Thai Moe v1.98",title:"焕然一新的拳馆",lead:"整座诗里猜拳馆都活起来了。早上、傍晚、雨天，都打开拳馆画面看看吧",items:[
 ["🏕️","白天黑夜都有的拳馆","拳馆有早晨、傍晚和夜晚，玩着玩着就会自然变化。天黑会亮灯，下雨孩子们会跑进屋檐下，沙袋会跟着拳头晃 · 喜欢以前的拳馆，就在设置里打开“经典拳馆画面”"],
 ["📸","拳馆炫耀卡","按拳馆画面的炫耀卡按钮，选天气和卡片花纹，让选手排好举手，存成贴纸发到限时动态 · 每年的拳套玩得越久越帅"],
 ["🏃","新400米","圆圈缩到跑者身上时按下，最后120米全力连按"],
 ["🐓","爱捣蛋的宠物","有些周，拳馆会收到奇怪的账单。猜猜是谁干的"]],
 foot:"丹师傅也有新衣服了 ✦"};
/* v1.91.218 (Man): popup for camp troubles and yearly seasons — short teasers */
const PATCH_TROUBLE={id:"1.99",ver:"Muay Thai Moe v1.99",title:"拳馆生活不只有训练",lead:"雨水、粉尘、酷暑，还有区里的邻居们，每年都会来考考经理的本事",items:[
 ["🌧️","一年的季节","雨季屏河会漫进区里，旱季粉尘如约而至，热季的训练场像烤箱。有些年连厄尔尼诺都会来凑热闹"],
 ["🛠️","防灾强化","垫高拳馆、空气净化器、训练场空调，都在拳馆强化页。买一次年年都能用，不过不便宜，也很耗电"],
 ["🐒","村里的麻烦事","停电、水泵故障、面包车抛锚，还有村里的纠纷。要花钱解决，还是自己流汗？拳馆越大，修理费越高"]],
 foot:"丹师傅捎话：碰到寺庙的狗阿黑，看好你的缠手带 ✦"};
/* v1.91.222 (Man): popup for live selling and camp merch — short teasers */
const PATCH_LIVE={id:"2.0",ver:"Muay Thai Moe v2.0",title:"诗里猜拳馆直播卖货",lead:"女孩们正式直播卖拳馆周边了，拳馆也有了自己的库存",items:[
 ["📱","焕然一新的直播","女孩们以半身像出镜，按各自的性格回答留言，表情也随心情变化。粉丝们会问自己喜欢的人的事"],
 ["⚡","直播总有意外","小心直播中的突发状况，还有闯进画面的伙伴 · 也有每次都来的常客"],
 ["📦","拳馆库存","要卖的东西得先下单生产，在 拳馆管理 ▸ 周边 · 直播中卖完了也能接预订，但别忘了发货"],
 ["🛍️","拳馆纪念品店","可以在拳馆强化页建造，每周自动卖货 · 赢了比赛卖得更好"]],
 foot:"有个戴金帽子的大叔，问能不能便宜点 ✦"};
/* v1.91.245 (Man): popup for the gift box, village news, smarter training and new stories — short teasers */
const PATCH_V21={id:"2.1",ver:"Muay Thai Moe v2.1",img:"discord/news/rin_v2.1.jpg",title:"有滋有味的拳馆生活",lead:"每天都能领的东西、每周都有的区内消息，还有要动点脑筋的训练",items:[
 ["🎁","每日礼物","按画面上方的礼物盒，每天签到。玩够时间也能拿东西 · 连续28天有SR卡等着你"],
 ["📰","区内消息 · 拳馆排名","拳馆画面的新闻来自区里真实发生的事 · 我们拳馆的排名在 比赛 ▸ 排名 查看"],
 ["🥊","聪明地训练","连续高强度太久，身体会遇到瓶颈 · 比赛那周试试轻量，你会明白原因 ✨"],
 ["📋","丹师傅统筹计划","在一个画面看全馆的训练和比赛计划。拳馆变大后，可以一键照师傅的建议确定"],
 ["🐯","新剧情","黄金虎拳馆还有事要了结 · 白钰和派琳也有了更多自己的故事"],
 ["🃏","46张新卡","抽卡加入R级卡 · 女孩们、丹师傅、芭蕉娘娘、白钰、派琳都有新卡，从搞笑到鬼故事 · 部分SR卡有隐藏画面"]],
 foot:"琳全都写进笔记了，经理去玩吧 ✦"};
/* v2.2 (4 Dec 2026): Christmas — Rin posts this to Discord; in the game the Christmas popup stands in for it */
const PATCH_V22={id:"2.2",ver:"Muay Thai Moe v2.2",postAt:"2026-12-04T12:00",img:"discord/news/rin_v2.2.jpg",title:"诗里猜拳馆的圣诞老人",lead:"圣诞活动开放中 12月4日〜1月4日 · 在设置输入兑换码 XMASMOE69 就能参加",items:[
 ["🎁","到学校送礼物","可以反复玩的小游戏。为香山村的孩子们选合适的礼物吧 · 玩得好可以拿圣诞装、免费抽卡，还有和女孩们逛街看灯饰"],
 ["🦌","假驯鹿","阿墩穿着驯鹿装回来了。阿黛姨每2天会写信叫你过去"],
 ["🎅","包围假圣诞老人作战","在塔佩门9连战 · 送礼物达到最高阶段后解锁（需玩满2天）"],
 ["🃏","圣诞抽卡","38张新卡，可单抽或十连 · 有圣诞幸福值，攒满可得圣诞帽、拳馆卡主题、自选SR卡"],
 ["🏠","圣诞版拳馆","拳馆整个月自己挂上灯和花环 · 24件圣诞装饰，每周免费1件 · 夜里会有人从天上飞过"],
 ["📸","在 Discord 炫耀拳馆","装饰好拳馆，就把照片发到 🎄 圣诞拳馆装饰房，领身份组和礼物码 · 1月5日，丹师傅会抽出3间漂亮的拳馆，送金框和圣诞卡"]],
 foot:"圣诞快乐，经理 ✦ 琳已经在房门口挂好袜子了"};
const PATCH_V23={id:"2.3",ver:"Muay Thai Moe v2.3",img:"discord/news/rin_v2.3.jpg",title:"圣诞完全版",lead:"圣诞活动画面翻新，不怕不知道按哪里 · 新增困难模式、25日夜晚的场景，驱鬼师也会来挑战",items:[
 ["🎄","新的圣诞画面","进度条在最上方，下面是“今天能做的事”清单。没做的有标记，做过的会显示何时能再来 · 努老师每天会寄1封提醒信"],
 ["🔥","送礼物 · 困难模式","送礼物达到900分解锁 · 有6个箱子，从第一个孩子起卡片就只有文字 · 设备会保存前5名成绩 · 可获得商店买不到的星光系列装饰"],
 ["🎁","25日的夜晚","幸福值满了，会有圣诞夜的特别场景。女孩们每人都为经理准备了一份礼物"],
 ["👗","圣诞装更容易拿到","送礼物600分以上，全员都有；或和同一人看灯饰3天，得到她的圣诞装 · 白钰和派琳在拳台上也会穿圣诞装 · 拿到新衣服会有标记，还能一键全员换上"],
 ["🏮","活动可得的拳馆装饰","用包围假圣诞老人作战的奖牌换绿松系列装饰 · 25日夜晚的场景可得鸡蛋花冬青"],
 ["👻","驱鬼师来挑战","芭蕉娘娘醒来后，驱鬼师偶尔会回来挑战。你可以站在角落，让芭蕉娘娘亲自上场 · 圣诞抽卡里有穿圣诞装的芭蕉娘娘"],
 ["🧑","全新角色创建画面","衣服可以按上衣、裤子、帽子、眼镜、头发、脸分类挑选"]],
 foot:"今年琳当圣诞老人来做记录 ✦ 别忘了每天攒幸福值哦"};
/* v1.91.344: Man approved the draft 7 Dec 14:06 */
const PATCH_V24={id:"2.4",ver:"Muay Thai Moe v2.4",postAt:"2026-12-07T14:00",img:"discord/news/rin_v2.4.jpg",title:"助战卡 × 拜师舞教本",lead:"选手可以培养得更深入了。把卡册里的卡装给每个人 · 拜师舞增加到47种，向拳馆教练和全国的师傅学",items:[
 ["🎴","助战卡","在选手页的“卡牌”栏，最多可装5张卡册里的卡 · 栏位随选手等级开放 · 卡会帮助相关训练，也会提升暴击、闪避、反击等比赛效果 · 本人的卡效果×1.5"],
 ["🗂","选卡更方便","可以按卡牌主人筛选（白钰和派琳也行） · 有推荐按钮，确定前能先试 · 取下免费"],
 ["📜","拜师舞教本","舞步共47种：基本型、专属型、传统师傅的流派型、各府的型，还有秘传型 · 学会的型，拳馆里谁都能用"],
 ["🙏","在拳馆练拜师舞","新的拳馆活动。蔗老师、校长、来到拳馆的地区冠军，每月会教一种自己流派的型 · 全员士气+2"],
 ["🏨","向当地师傅学","地区级 · 在那个府赢了比赛，晚上就能从酒店出门去学当地的型"],
 ["❔","6种秘传型","教本里有提示，自己找找看吧 · 女孩们的专属型在亲密度60解锁（以前存档里用过的照样能用）"]],
 foot:"所有的型琳都记下来了 ✦ 最先找到秘传型的人，记得去 Discord 炫耀"};
/* v1.91.357: outfit tab redesign · Man approved Rin's post 8 Dec 18:13 */
const PATCH_V25={id:"2.5",ver:"Muay Thai Moe v2.5",postAt:"2026-12-08T18:15",img:"discord/news/rin_v2.5.jpg",title:"焕然一新的衣橱",lead:"选手页的“衣服”栏翻新了。选之前就能看到像素小人实际穿上的样子 · 点一下就换好",items:[
 ["👗","换装前先看实际效果","每件衣服都是像素小人实际穿上的画面。分为专属、节日、奖励，并显示解锁了几件"],
 ["✨","预览固定在最上方","像素小人会摆防守、出拳、顶膝、走路给你看 · 往下滑选衣服时也看得到 · 泰式装、圣诞装的头像也会跟着换"],
 ["🔒","未解锁的衣服","显示黑色剪影和衣服名。点一下看解锁方法 · 刚解锁的会标“新”"],
 ["🎄","让大家都穿节日装","穿上节日装，再按“让大家都穿这套”，全馆一次换好 · 也可以还原"],
 ["🎆","其他","拳台有新的圣诞烟花 · 节日期间丹师傅会穿圣诞老人装 · 圣诞装小人更精致，大小也和平常的一样"]],
 foot:"琳把所有衣服都试穿过了 ✦ 没解锁的，点一下就能看解锁方法"};
/* v1.91.363: 2.5D intro + music across the game · postAt 2099 = held, Rin's Discord post waits until Man approves the draft */
const PATCH_V26={id:"2.6",ver:"Muay Thai Moe v2.6",postAt:"2026-12-09T17:30",img:"discord/news/rin_v2.6.jpg",title:"全新开场，拳馆音乐也焕然一新",lead:"打开游戏就有飞越诗里猜拳馆的2.5D开场 · 游戏音乐几乎全部重做 · 建议开着声音玩",items:[
 ["🎬","2.5D开场","镜头从天空降到拳馆，看女孩们训练，再切换成海报 · 不点就循环播放 · 随时点一下就能进游戏"],
 ["🔊","标题画面的音乐按钮","点左上角的喇叭，不进游戏也能听新主题曲"],
 ["🎻","熟悉的旋律，全新编曲","拳馆 · 约会 · 胜利 · 直播的曲子，用真实乐器演奏熟悉的旋律 · 直播越热闹，音乐也越热闹"],
 ["🥁","真正的泰国双簧管和鼓","比赛和拜师舞用的是双簧管、长鼓和小钹的真实声音 · 照样会随回合和战况越来越快"],
 ["🎙","更多新曲","问答节目的紧张音乐和答对/答错音效 · 圣诞音乐 · 小游戏音乐 · 大战前画面的音乐 · 赛季结局曲"],
 ["🕹","新的标题菜单","新的像素按钮不会挡到女孩们的脸 · 按“继续”直接进入最新存档 · 标题画面还会显示全国打了多少场比赛"],
 ["💬","给开发者留意见","在设置里。发现bug、想要什么、喜欢哪里，都可以写给我们，不用留名字"],
 ["🧓","丹师傅的新教法","新开的拳馆，丹师傅会在对话场景里亲自来教，聊天、爱心、出门、送礼全都教"],
 ["🎯","下周目标","每周总结会告诉你下周有什么等着：谁有比赛、差一点就有特别场景等等"],
 ["👗","其他","珀洛伊生气的立绘换成了和其他图一样的衣服"]],
 foot:"琳把所有曲子都听过了 ✦ 喜欢哪首，来 Discord 告诉我吧"};
/* v1.91.417 (Man): v2.7 with Quick Mode back in — Hall of Fame board, the living camp yard, timing drill, new training sheet, prologue clip, class yard Lv.10, feedback. Discord post held (postAt 2099) until Man approves */
const PATCH_V27={id:"2.7",ver:"Muay Thai Moe v2.7",postAt:"2026-12-09T17:30",img:"discord/news/rin_v2.7.jpg",title:"快速模式登场 + 活起来的拳馆",lead:"快速模式1年就能打完 · 拳馆画面里有人真的在走动 · 跟着节奏训练 · 还有全国拳馆排名的名人堂",items:[
 ["⚡","Quick Mode","从7人里选1位选手，在莲雾的清迈红线拳馆训练，用1年合约挑战府冠军 · 存档和主游戏分开 · 和伙伴一起练，比赛自己挑 · 一整年和她培养感情 · 各有各的结局，评级G〜S · 在剧情模式遇到派琳和白钰后解锁"],
 ["🏡","活起来的拳馆","女孩们会去打沙袋、跑步、和宠物玩、在拳台对练 · 会冒出应景又好笑的对话框 · 傍晚学员会回家 · 夜里说不定有什么飞过去… 👻"],
 ["🏆","线上名人堂","全国打最多比赛的拳馆前10名，还有你的名次 · 以前的存档打开游戏就会自动登记 · 快速模式有自己的榜单 · 不想上榜可在设置关掉"],
 ["🎯","跟着节奏按的训练小游戏","指针来回跑，在金色区按下就是“完美！” · 越累指针越快 · 越擅长的招区域越宽"],
 ["📋","新的训练内容画面","选内容和强度（轻量绿 · 普通黄 · 高强度红），一个画面就能确定 · 结束本周的按钮会提醒你还有什么没做"],
 ["🎬","序章加入动画片段","在诗里猜拳馆打沙袋的卡蒂回过头，遇见了你 · 新开游戏一开始就能看到"],
 ["🏫","儿童教学场可升到Lv.10","可收45名学员（有儿童教练可到69名） · 后几年拳馆的新目标"],
 ["💬","告诉琳吧","喜欢什么、讨厌什么、想要什么，都可以从游戏里写给我们（设置 › 给开发者留意见），也可以到 Discord · 下次更新计划在 Roadmap 房"]],
 foot:"快速模式拿到什么评级，来 Discord 炫耀吧 · 还有，晚上把拳馆画面开着放一会儿。有什么飞过去，琳可不负责哦"};
/* v1.91.460 (Man, 11 Dec): v2.8 — everything since v2.7 that players can see (sparring pairs, hit effects, camp happening cards, deeper girls, rivals that keep training, Quick Mode music, gentler start for new camps, faces that match the lines). Regional chapter and the hub prototype are left out on purpose. */
const PATCH_V28={id:"2.8",ver:"Muay Thai Moe v2.8",postAt:"2026-12-11T18:00",img:"discord/news/rin_v2.8.jpg",title:"对练搭档 + 更有手感的比赛",lead:"配好对练搭档，女孩们成长更快 · 每一次命中都有特效 · 拳馆里也多了小小的抉择 · 女孩们的故事更深了",items:[
 ["🤝","对练搭档","训练画面新增“对练搭档”。点两个人的头像配成一对，或每周自动配对 · 一起练成长更快，对方比你强的能力学得更快 · 搭档越久默契越高，加成越多 · 同流派且默契满级的一对，会得到所有比赛都能用的组合技"],
 ["💥","更有手感的比赛","命中从Lv.1起就有特效 · 各武器有自己的颜色（拳金、腿橙、膝浅蓝、肘红、箍技紫） · 冲击波、飞溅的汗水、跳动的文字、跟着节奏的拉近和震动 · 开了“减少动态效果”就不会拉近或震动"],
 ["🎴","拳馆里的小事","漏雨、风扇坏了、邻居送芒果、鸡逃出鸡舍、寺庙的狗来串门……大约每6周出现一次小事件卡，有些可以选择怎么办"],
 ["💗","女孩们的故事更深了","5个人的过去和日常更清楚了，越亲近知道得越多 · 平时不太在一起的两个人也有新场景 · 重要场景答错了，之后也有机会补救 · 白钰和派琳也有新场景"],
 ["🥊","对手也不会停下","其他拳馆会跟着你变强，总有2〜3个比你强的对手 · 输过一次的对手会练好再来复仇 · 训练小游戏的难度随强度改变：高强度收获大，但指针快、区域窄"],
 ["⚡","Quick Mode","各模式共3首新曲（拳馆 · 小游戏 · 大战和结局） · 一开始可选卡蒂、茉莉、琳 · 在剧情模式遇到珀洛伊和珐后解锁 · 夜里训练场会亮灯 · 可以约白钰和派琳出门了"],
 ["🌱","新拳馆更容易上手","新开游戏会一项项解锁系统。第一周只有训练、比赛、拳馆、人物和钱，新东西由丹师傅一个个教（没按过的按钮会标“新”） · 以前的存档全都不变"],
 ["😊","表情配合台词","逐句检查了女孩们的台词，157处表情改得和台词相配 · 不会再讲正经事还鼓着脸颊了"]],
 foot:"靠对练拿到组合技的人，来 Discord 炫耀吧 · 大家的过去琳不会透露，自己去和她们亲近吧"};
/* v1.91.490 (Man, 15 Dec): popup v2.9 — comedy Christmas outfits (finale opens 16 Dec), in-game camp-card entry, invite-a-friend outfits, friendship route, new weekly report + badges, other UI. Discord post held (postAt 2099) until Man approves the draft */
const PATCH_V29={id:"2.9",ver:"Muay Thai Moe v2.9",postAt:"2026-12-15T19:30",img:"discord/news/rin_v2.9.jpg",title:"圣诞礼物 + 挚友",lead:"圣诞搞笑服装在结局等着你，12月16日起可以看 · “搞笑服装派对”SR卡在丹师傅的信里免费拿 · 可以和女孩们成为挚友了，不当恋人也有各自的故事 · 还有新的每周总结画面和奖章",items:[
 ["🎁","圣诞搞笑服装大放送","圣诞幸福值攒满后，12月16日起就能看圣诞夜场景，不用等到25日 · 新结局有服装发表会、票选最搞笑服装、定时合照 · 7位女孩的搞笑服装（圣诞树、雪人、驯鹿、礼物盒、姜饼人、铃铛、企鹅）在对话立绘和像素小人都有 · 丹师傅会给每个拳馆寄附预览图的信 · 打开信就能马上免费拿到SR卡“搞笑服装派对”"],
 ["🤝","友情路线 · 挚友","关系看你怎么回答，没有选择按钮 · 重要场景的回答会偏向友情或爱情 · 亲近到一定程度，会有分岔路场景，可以立下挚友之誓 · 挚友有和恋人不同的约会、年末场景、称号和加成 · 和白钰、派琳也能成为挚友 · 详情看指南的“友情”章"],
 ["📮","从游戏里寄出拳馆炫耀卡","在拳馆画面按📸，就能把当下的拳馆拍成卡 · 按📮可寄到圣诞拳馆炫耀活动（到1月4日），不需要 Discord，也不会出现在公开房 · 首次寄出得✦130 · 和 Discord 投稿者一起参加1月5日的抽奖"],
 ["💌","邀请朋友，拿闪闪服装","设置 ▸ 邀请朋友 里有你拳馆的兑换码和链接 · 朋友从链接新开拳馆，两人都能拿薰衣草色挚友装（爱心闪光） · 有3位朋友玩到第4周得天蓝色队服，5位得彩虹星光装＋称号"],
 ["📊","新的每周总结","结束本周后，拳馆实力会以像素长条一格格往上升，还有音效和闪光 · 看得到选手成长多少、赢了几场、连续玩了几天 · 打破拳馆纪录还会放火箭"],
 ["🏅","12种奖章","每种有10阶，从铜到钻石 · 训练、胜利、KO、教学、做功德等等 · 升阶可得星屑 · 在“奖杯和奖章”室查看 · 以前的存档也已补算"],
 ["🥊","泰拳风格在拳台上真的有用","压迫型把反击型逼到围绳 · 内围型箍住对手封住反击 · 步法型保持距离 · 反击的一拳可能暴击 · 每种武器都有专属特效 · 指南每一章都有像素图解"],
 ["🏃","运动会更好玩","跑步不用再按到手指酸，选手的能力真的会影响结果 · 拔河改成一个按钮，开始前也有玩法说明"],
 ["🏠","各处外观翻新","主页只留一张“本周”卡 · 比赛画面有全员一整年的赛程 · 拳馆菜单分4组 · 手机可左右滑动换页 · 全游戏图标改成像素风 · 序章变短了 · 钱是负数也能做免费活动"]],
 foot:"圣诞结局12月16日开放。幸福值还没满的人，赶在1月4日前攒起来吧 · 还有，选择和琳做朋友的人……琳也很高兴哦"};
/* v1.91.497 (Man, 16 Dec): small fix popup from in-game feedback — iPhone home-screen notch, quiz-show timer */
const PATCH_V291={id:"2.9.1",ver:"Muay Thai Moe v2.9.1",img:"discord/news/rin_v2.9.1.jpg",title:"听了经理们的声音做的修正",lead:"谢谢大家从游戏里寄来的意见。这次琳照着大家说的改好了",items:[
 ["📱","把游戏加到主屏幕的iPhone","上方边缘不会再被遮住了。上方栏、窗口的关闭按钮、比赛画面、排名画面都按得到 · 小游戏和问答也会避开屏幕边缘"],
 ["⏱️","问答的思考时间变长","每题多10秒，题目出来后稍等一下计时才开始"],
 ["💬","继续告诉琳吧","发现奇怪的地方，或想要什么，就从设置写给我们，琳每一封都会看"]],
 foot:"如果上方边缘还是被遮住，请先关掉游戏再打开一次"};
/* v3.0 (Man 19 Dec: "เตรียมโพสต์สไตล์เดิม แล้วอัปเดตในดิสคอร์ด") — the big upgrade round: special arena, camp Lv.4–5 + sponsors, fight posters, story map in the camp tab, Japanese beta */
const PATCH_V30={id:"3.0",ver:"Muay Thai Moe v3.0",img:"discord/news/rin_v3.0.jpg",title:"特别拳台 + 拳馆大成长",lead:"这是开馆以来最大的更新。经理，一项一项慢慢试吧",items:[
 ["🏟️","特别拳台","比赛 ▸ 特别拳台 · 4人组队打团队Boss · 猜爷爷的梦之阶 50 层 · 大师联赛（第26〜29周） · 和其他经理的拳馆打影子对战 · 不占用周数、不累、不受伤"],
 ["🏯","拳馆 Lv.4–5 + 赞助","拳馆可以成长到传说级 · 拳馆活动随等级增加 · 赞助商会来提条件，各有优缺点"],
 ["🥊","比赛海报","大比赛有专属海报，可以存图炫耀"],
 ["📜","故事地图","在拳馆栏查看故事进度 · 有新阶段时会有标记"],
 ["🗾","日本語 β","可以用日语玩了（设置 ▸ 语言）"],
 ["🛠️","玩起来更顺手","回合之间也看得到整个拳台 · 节日的信过期会自动消失 · 修正手机画面超出边界的问题"]],
 foot:"哪里不对劲，就从设置告诉我吧"};
/* v3.1 (Man 28 Dec): everything since the last popup, as the New Year patch — his own list: new gifts, new look, AUTO, training and skills in one go, camp activities, bouts, something strange at night */
const PATCH_V31={id:"3.1",ver:"Muay Thai Moe v3.1",img:"discord/news/rin_v3.1.jpg",flat:1,fest:"bg_newyear",title:"新年更新",lead:"新年快乐！更好上手，更好玩",items:[
 ["heart","长按女孩们试试","可以拎起来，每个人反应都不同"],
 ["g_giftbox","全新送礼方式","转动轮盘，三选一"],
 ["s_grid","全新界面，好看又好用","按钮更清楚，页面更短"],
 ["v_glove","AUTO自动战斗","让她自己打，你来加油"],
 ["s_book","训练和升级技能一次搞定","全队训练和技能，一键完成"],
 ["stall","离线小店","关掉游戏也在卖，升级后卖得更快"],
 ["p_drum","全新拳馆活动页","滑动封面，每个都有歌"],
 ["target","调整比赛条件","输给珀洛伊可以再战"],
 ["cam","可以拍照留念","比赛后点相机图标"],
 ["moon","新的鬼怪与全新鬼战","拳馆Lv.3即可，由芭蕉娘娘替你上场"]],
 foot:"日本語 · 中文 全游戏已支持，可在设置中切换"};
/* v3.2 (Man 29 Dec: "add a popup about what we did"): pictures from the game, one short line each */
const PATCH_V32={id:"3.2",ver:"Muay Thai Moe v3.2",img:"discord/news/rin_v3.2.jpg",flat:1,pics:1,vids:1,fest:"nw32_h",title:"前院后院都漂亮的拳馆",lead:"先去拳馆门口看看吧",items:[
 ["nw32_1","后院开放啦","点一下或滑动画面"],
 ["nw32_2","亲眼看着盖起来","买完回来看看"],
 ["nw32_3","赢了腰带全馆欢呼","全馆排成一排"],
 ["nw32_4","门口的比赛招牌","接下比赛就上海报"],
 ["nw32_5","自己做拳馆卡","选人、姿势、场景、主题"],
 ["nw32_6","天空慢慢变化","灯一盏盏亮起"]],
 foot:"Lv.4–5 新外观 · 雾霾季戴口罩"};
const PATCHES=[PATCH_AV,PATCH_TAPE,PATCH_FIX,PATCH_TANI,PATCH_SKN,PATCH_MG,PATCH_RUN,PATCH_GUIDE,PATCH_CAMP,PATCH_TROUBLE,PATCH_LIVE,PATCH_V21,PATCH_V22,PATCH_V23,PATCH_V24,PATCH_V25,PATCH_V26,PATCH_V27,PATCH_V28,PATCH_V29,PATCH_V291,PATCH_V30,PATCH_V31,PATCH_V32],PATCH=PATCHES[PATCHES.length-1];
function nextPatch(){if(G&&G.newsSeen==="1.91.144")G.newsSeen="1.91.111"; /* v1.91.145: the 1.91.144 popup was withdrawn — those who saw it must not get the old ones again */const i=PATCHES.findIndex(p=>p.id===(G&&G.newsSeen));return PATCHES[Math.max(i+1,PATCHES.length-3)]||null;} /* v1.91.587: a camp that was away for weeks reads the last three, not twenty in a row */
function maybeWhatsNew(){if(!G||G.ended||UI.scene)return;const P=nextPatch();if(!P)return;UI.modal={type:"whatsnew",id:P.id};}
/* v1.91.578 (Man: "can the update popup show how things move, but light?"): the still picture is there at once; a tiny silent loop (40-120 KB each) comes in over it, one after the other.
   Reduced motion, data saver or a phone that refuses to play keep the still */
function wnVids(){const L=[...document.querySelectorAll(".wnp li[data-vid]")].filter(l=>!l.querySelector("video"));if(!L.length||(typeof JUICE_RM==="function"&&JUICE_RM())||(navigator.connection&&navigator.connection.saveData))return;
  const next=i=>{const l=L[i];if(!l||!l.isConnected)return;const v=document.createElement("video");let done=0;const go=()=>{if(done)return;done=1;next(i+1);};v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.disablePictureInPicture=true;v.tabIndex=-1;v.setAttribute("aria-hidden","true");
    v.onplaying=()=>{v.classList.add("on");go();};v.onerror=()=>{v.remove();go();};v.src=`${ASSET}${l.dataset.vid}.mp4`;l.querySelector(".wnv").appendChild(v);const q=v.play();if(q&&q.catch)q.catch(()=>{v.remove();go();});setTimeout(go,2500);};
  setTimeout(()=>next(0),350);}
function whatsNewHTML(){const P=PATCHES.find(p=>p.id===(UI.modal&&UI.modal.id))||nextPatch()||PATCH,n=PATCHES.length-PATCHES.indexOf(P)-1;if(P.flat)return `<div class="wnew wn2"><div class="wn2h${P.fest?" ny":""}"${P.fest?` style="background-image:url(${ASSET}${P.fest}.webp)"`:""}><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"更新"} · ${esc(P.ver)}</span><h2>${esc(P.title)}</h2></div></div><p class="wn2l">${esc(P.lead)}</p><ul${P.pics?' class="wnp"':""}>${P.items.map(([ic,t,b])=>P.pics?`<li${P.vids?` data-vid="${ic}"`:""}><span class="wnv"><img src="${ASSET}${ic}.webp" alt="" width="432" height="252"></span><b>${esc(t)}</b><small>${esc(b)}</small></li>`:`<li><i>${ic==="stall"&&typeof ofStall==="function"?ofStall():PIC(ic)}</i><span><b>${esc(t)}</b><small>${esc(b)}</small></span></li>`).join("")}</ul><p class="wn2f">${esc(P.foot)}</p></div><div class="mfoot"><button class="btn primary" data-act="newsok">${n>0||typeof rgSoonDue==="function"&&rgSoonDue(1)?"下一步 ▸":"去拳馆 ▸"}</button></div>`;return `<div class="wnew"><span class="pill gold">更新 · ${esc(P.ver)}</span><h2>🥊 ${esc(P.title)}</h2><p class="lead">${esc(P.lead)}</p>
  <div class="wnlist">${P.items.map(([ic,t,b])=>`<details class="wnitem"><summary><span class="wnic">${ic}</span><b>${esc(t)}</b><i>▸</i></summary><p>${esc(b)}</p></details>`).join("")}</div><p class="meta wnhint">点标题看详情</p>
  <p class="meta center">${esc(P.foot)}</p></div><div class="mfoot"><button class="btn primary" data-act="newsok">${n>0?"下一步 ▸":"去拳馆 ▸"}</button></div>`;}
function modalHTML(){const m=UI.modal;let body="",foot=true;
  if(m.type==="fighter"){body=fighterHTML(G.F[m.id]);foot=false;}if(m.type==="branch"&&typeof brModalHTML==="function"){body=brModalHTML(m.r);foot=false;}
  if(m.type==="consider"){const o=G.offers.find(x=>x.id===m.id)||(G.bookings||[]).find(x=>x.id===m.id);if(!o){UI.modal=null;return "";}body=considerHTML(o);foot=false;}
  if(m.type==="whatsnew"){body=whatsNewHTML();foot=false;}
  if(m.type==="poster"){body=posterModalHTML(m);foot=false;}
  if(m.type==="guide"){body=guideHTML(m.ch);foot=false;}
  if(m.type==="rambook"){body=(m.back?`<button class="btn sm ghost mback" data-act="fighter" data-id="${m.back}" data-v="skill">◂ 返回</button>`:"")+ramBookHTML();}
  if(m.type==="coachsheet"){body=coachSheetHTML();foot=false;}
  if(m.type==="skswap"){const f=G.F[m.id],nw=skillDef(m.id,m.sk);
    /* v1.91.237 (Man): the same skill buttons as in the ring, so it reads like the fight screen */
    const sb=(sk,act,lab)=>{const d0=skillDef(m.id,sk);if(!d0)return "";const d={...d0,r:f.skills[sk]||1,...skillKind(d0)},c=skCost(d);return `<button class="skbtn2 ${d.k}" ${act?`data-act="skswapdo" data-v="${sk}"`:"disabled"}>${PIX["sk_"+d.k]||""}<b>${esc(d.name)}</b><i class="skcost">${lab||(c?`⚡${c}`:"⚡+")}</i></button>`;};
    body=`<h2>替换技能</h2><p class="meta">比赛可用 ${MAX_EQUIP} 招。点要取下的招式，新招会补进那个栏位</p>
     <div class="swapin"><small>新招式</small>${nw?sb(m.sk,false):""}</div>
     <div class="swaparrow">▼ 要换掉哪一招？</div>
     <div class="skbar2 swapbar">${equipped(f).map(k=>sb(k,true,"点击取下")).join("")}</div>
     <div class="mfoot"><button class="btn" data-act="skswapclose">取消</button></div>`;foot=false;}
  if(m.type==="dgift"){body=dgiftHTML();foot=false;}
  if(m.type==="pop"){body=typeof popHTML==="function"?popHTML():"";foot=false;if(!body){UI.modal=null;return "";}}
  if(m.type==="skresetask"){const f=G.F[m.id],n=skPointsSpent(f),c=skResetCost(f);foot=false;
    body=`<h2>重置技能：${esc(f.name)}</h2><p>已强化的技能会全部清空，并返还 <b class="goldt">${n} 点</b>，可以重新选任何路线。装备中的比赛招式会被取下</p>
     <p class="meta">${c?`费用 ${fmt(c)} （下一次 ${fmt(Math.min(3,(f.skReset||0)+1)*10000)})`:"第一次免费，之后 ฿10,000"}</p>
     <div class="mfoot"><button class="btn ghost" data-act="skresetno">取消</button><button class="btn primary" data-act="skresetgo">重置技能${esc(f.name)}</button></div>`;}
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
  if(m.type==="petname"){const p=(G.pets||[])[m.i];if(!p){UI.modal=null;return "";}body=`<h2>取名：${esc(PETS[p.k].name)}</h2><div class="petnm"><img class="peti" src="${petIcon(p.k)}" alt=""><input id="petname" maxlength="12" value="${esc(p.name)}" autocomplete="off"></div><p class="meta">这个名字会出现在拳馆的各种场景里</p><button class="btn primary" id="petnamebtn" data-act="petnamesave" data-v="${m.i}">确定</button>`;}
  if(m.type==="card"){body=cardInfoHTML(m.id);foot=false;}
  if(m.type==="champcg"){const f=G.F[m.id];if(!f||!(G.champCG||{})[m.id]){UI.modal=null;return "";}body=`<div class="cdfull" data-act="closeModal"><img src="${ASSET}cg_champ_${m.id}.webp" alt=""><p class="meta center">${esc(f.name)} · 府冠军 · 点击返回</p></div>`;foot=false;}
  if(m.type==="cardart"){const A=cardArtOf(m.id),C=CARDS[m.id];if(!A||!C){UI.modal=null;return "";}body=`<div class="cdfull" data-act="cardinfo" data-v="${m.id}"><img src="${ASSET}${cardArtFile(m.w===2&&A.f2?A.f2:A.f)}" alt=""><p class="meta center">${esc(C.t)} · 点击返回</p></div>`;foot=false;}
  if(m.type==="contest"){body=contestHTML();foot=false;}
  if(m.type==="waikhru"){body=waiKhruHTML();foot=false;}
  if(m.type==="gbox"){body=gboxHTML();foot=false;}
  if(m.type==="achinfo"){body=achInfoHTML(m.k);}
  if(m.type==="qname"){const sv=typeof loadSave==="function"?loadSave():null,pre=String(m.ren&&typeof qlbName==="function"?qlbName():(sv&&sv.player&&sv.player.name)||"").slice(0,16); /* v1.91.500 */
    body=`<h2>${m.ren?"更改排行榜上的名字":"给经理取名"}</h2><p class="meta">这个名字用在快速模式，打完一轮后会登上线上名人堂</p><div class="qnm"><input id="qnamein" maxlength="16" value="${esc(pre)}" placeholder="经理的名字" aria-label="经理的名字" autocomplete="off" enterkeyhint="go" onkeydown="if(event.key==='Enter')ACT.qnameok()"><button class="btn primary" data-act="qnameok">${m.ren?"保存":"开始吧"}</button></div>${m.ren?"":`<p class="meta small">之后可以在名人堂改名，或从榜上移除</p>`}`;}
  if(m.type==="album"){const byC={},AF=UI.albF||"all",inSet=id=>{const C=CARDS[id];return AF==="all"||(AF==="loy"?!!C.lg:AF==="xmas"?!!C.xg:AF==="four"?!!C.g4:!C.lg&&!C.xg&&!C.g4);};for(const id in CARDS)if(cardOpen(G,id)&&inSet(id))(byC[CARDS[id].c]=byC[CARDS[id].c]||[]).push(id);const own=G.cards||{};
    body=`<h2>卡册</h2><div class="albtop albhd"><p class="meta">已收集 <b class="num">${cardCount().join("/")}</b>张</p>${G.casual?"":`<button class="btn sm gold" data-act="gboxes">🎰 抽卡 <b class="num">✦${G.dust||0}</b></button>`}</div>
     ${albBoxesHTML()}
     ${[...CANON_IDS,...(G.region?CHAMP_IDS:[]),...(typeof XL_IDS!=="undefined"?XL_IDS.filter(c=>xlShow(G,c)):[])].concat(["coach","tani"]).concat(G.region?["prov"]:[]).filter(c=>(G.F[c]||c==="coach"||c==="tani"||c==="prov")&&byC[c]&&(UI.albAll||byC[c].some(id=>own[id]))).map(c=>`<h4 class="albh">${esc(cardWho(c))}${typeof rsAlb==="function"?rsAlb(G,c):""} <small>${byC[c].filter(id=>own[id]).length}/${byC[c].length}</small></h4><div class="albg">${byC[c].filter(id=>UI.albAll||own[id]).map(id=>{const C=CARDS[id],o=own[id],R=CARD_R[C.r];
       return o?`<button class="ccard pxc" data-rarity="${C.r}" style="--rc:${R.c}" data-act="cardinfo" data-v="${id}" title="${esc(C.t)}">${!o.seen?'<i class="ndot"></i>':cardFresh(id,o)?"<i class=\"cnew\">✦新</i>":""}${o.spare?`<i class="cdup">${cardCanUp(id,o)?"⬆ ":""}×${o.spare}</i>`:""}${cardArtHTML(C,true)}<i class="rr">${C.r}${(o.lv||1)>1?`<u>${o.lv}</u>`:""}</i>${typeof scHolder==="function"&&scOn()&&scHolder(G,id)?`<i class="ceq">${esc(scHolder(G,id).name)}</i>`:""}<span class="tstar">${"★".repeat(R.s)}</span><b>${esc(C.t)}</b></button>`
         :`<button class="ccard pxc lock" data-rarity="${C.r}" style="--rc:#77747d" data-act="cardinfo" data-v="${id}" aria-label="还没拿到的卡">${cardArtHTML(C,true)}<i class="rr">${C.r}</i><span class="tstar">${"★".repeat(R.s)}</span><b>???</b></button>`;}).join("")}</div>`).join("")}<div class="center"><button class="btn sm" data-act="albtog">${UI.albAll?"隐藏还没拿到的卡":"显示还没拿到的卡（看提示）"}</button></div>`;}
  if(m.type==="cardnew"&&G.casual){G.cardPend=[];UI.modal=null;return "";}
  if(m.type==="cardnew"){const P=G.cardPend||[];const id=P[0];const C=CARDS[id];if(!C){G.cardPend=[];UI.modal=null;return "";}const RR=CARD_R[C.r];body=`<h2>获得新卡！</h2><div class="gres" style="--rc:${RR.c}"><div class="ccard big" data-rarity="${C.r}" style="--rc:${RR.c}">${cardArtHTML(C)}<span class="tstar">${"★".repeat(RR.s)}</span><b>${esc(C.t)}</b><small>${C.r}</small></div>
    <p class="center meta">${C.hint?esc(C.hint)+" · ":""}获得星屑 <b class="goldt">✦ 5</b>${P.length>1?` · 还有新卡 ${P.length-1} 张`:""}</p>${typeof scOn==="function"&&scOn()&&!(G.flags||{}).scHow?"<p class=\"center meta\">💡 可以在 选手资料 → “卡牌”栏 把卡装给选手</p>":""}</div>
    <div class="mfoot roadbtns"><button class="btn primary" data-act="cardplay" data-v="${id}" data-from="new">马上看故事</button><button class="btn" data-act="cardlater">之后再看</button></div>`;foot=false;}
  if(m.type==="gacha"){const R=m.res,C=CARDS[R.id],RR=CARD_R[C.r];body=`<h2>抽卡结果</h2><div class="gres" style="--rc:${RR.c}"><div class="ccard big" data-rarity="${C.r}" style="--rc:${RR.c}">${cardArtHTML(C)}<span class="tstar">${"★".repeat(RR.s)}</span><b>${esc(C.t)}</b><small>${C.r}</small></div>
    <p class="center">${R.isNew?"<b class=\"goldt\">新卡！</b>":R.canUp?`<b class="goldt">重复卡！</b> 可以升级了（重复 ${R.spare} 张）`:`这张卡已满级 · 存成重复卡（有 ${R.spare} 张）<small class="meta">可在卡牌页分解成星屑</small>`}</p></div>
    <div class="mfoot roadbtns">${R.isNew?`<button class="btn" data-act="cardplay" data-v="${R.id}">看故事</button>`:`<button class="btn" data-act="cardinfo" data-v="${R.id}">${R.canUp?"⬆ 去升级":"卡牌页"}</button>`}<button class="btn gold" data-act="${R.loy?"loygacha":"gacha"}" ${(G.dust||0)<(R.loy?LG_COST:GACHA_COST)||(R.loy&&!loyFest())?"disabled":""}>再抽 ${GACHA_COST}✦（有 ${G.dust||0}）</button><button class="btn primary" data-act="album">返回卡册</button></div>`;foot=false;}
  if(m.type==="masters"){body=`<h2>请古泰拳宗师</h2><p class="meta">${fmt(18000)} /次 · 每位选手每赛季只能学1次</p><div class="mlist">${Object.entries(MASTERS).map(([k,M])=>`<div class="mrow"><b>${M.name}</b><small>提升 ${M.attrs.map(a=>ATTR_LABEL[a]).join(" · ")}</small><div class="obtns">${roster(G).map(f=>`<button class="btn sm" data-act="hiremaster" data-id="${f.id}" data-v="${k}" ${G.cash<M.cost||f.masterSeason===(G.season||1)?"disabled":""}>${esc(f.name)}</button>`).join("")}</div></div>`).join("")}</div>`;}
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
  if(m.type==="campres"){foot=false;const a=CAMP_ACTIONS[m.k]||{name:m.title,cost:m.cost};const C=CFX[m.k];body=`<div class="campres ${m.skip||!C?"skip":""}">${C?`<div class="cfxwrap" data-act="cfxskip" role="button" aria-label="跳过场景"><canvas width="320" height="180" data-campfx="${m.k}"></canvas><span class="cfxcap">${esc(m.cap||C.cap)}</span><i class="cfxbar"></i></div>`:""}
   <div class="cr-res"><h2>${esc(a.name)}</h2>${m.d&&m.d.length?campDiffHTML(m.d):""}${m.d&&m.d.length&&!CNOTE_KEEP.has(m.k)?"":`<p class="cr-note">${esc(m.d&&m.d.length?cnoteRest(m.note,m.d):m.note)}</p>`}${a.cost&&!(m.d&&m.d.length)?`<p class="meta">花费 ${fmt(a.cost)}</p>`:""}<div class="mfoot"><button class="btn primary" data-act="${m.back||"closeModal"}">太好了！</button></div></div></div>`;} /* v1.91.212 (Man): a pet play returns to the pet list (m.back) */
  if(m.type==="ybonus"){foot=false;body=ybonusHTML();}
  if(m.type==="endwarn"){foot=false;body=`<h2>要结束本周吗？</h2><ul class="mlist ewgo">${m.todo.map(t=>{const g=TODO_GO[t];return `<li><span>${t}</span>${g?`<button class="btn sm" data-act="ewgo" data-v="${g[0]}">${g[1]} ▸</button>`:""}</li>`;}).join("")}</ul><p class="meta">${m.todo.some(t=>/ฝึก/.test(t))?"还没训练的人会按原来的项目自动训练":"可以跳过，没有惩罚，但可能错过本周的机会"}</p><label class="endwarn-opt"><input type="checkbox" data-act="noaskend"> 不再询问（可在设置里重新打开）</label><div class="mfoot"><button class="btn ghost" data-act="closeModal">回去继续</button><button class="btn primary" data-act="endgo">结束本周</button></div>`;}
  if(m.type==="signwarn"){const f=G.F[m.id],net=weeklyNet(G)-f.wage;foot=false;
    body=`<h2>签约：${esc(f.name)}?</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>丹师傅提醒：</b> ${net<0?`现在签的话，拳馆每周会亏 ${fmt(-net)}，得靠比赛出场费撑着。连续亏空4周、超过 ฿10,000，拳馆就会破产`:`签约费 ${fmt(f.fee)} 付掉后，现金只剩 ${fmt(G.cash-f.fee)}，留点应急的钱吧`}</span></div>
     <div class="kv-row"><span>签约费</span><b class="num">${fmt(f.fee)}</b></div><div class="kv-row"><span>工资</span><b class="num">${fmt(f.wage)}/周</b></div><div class="kv-row"><span>签约后每周净收支</span><b class="num ${net<0?"neg":"pos"}">${fmt(net)}</b></div>
     <div class="mfoot"><button class="btn ghost" data-act="closeModal">再等等</button><button class="btn primary" data-act="sign" data-v="${f.id}" data-ok="1">签约</button></div>`;}
  /* v1.91.517 (Man: "this page pops up and is a mess"): the first level-up of a save gets this small card; later ones are a toast, and the star on her training picture (Man: that alone is enough) says there are points to spend; tapping it opens her skills */
  if(m.type==="levelup"){body=`<h2 class="lvup">LEVEL UP!</h2>${m.ids.map(id=>{const f=G.F[id];return `<div class="lvrow"><div class="l">${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b>${f.sp>0?`<small>技能点 ★ ${f.sp}</small>`:""}</span></div>${f.sp>0?`<button class="btn gold" data-act="lvgo" data-id="${f.id}">强化技能</button>`:""}</div>`;}).join("")}`;}
  if(m.type==="ytinfo"){body=ytInfoHTML();foot=true;}
  if(m.type==="trophy"){body=trophyPopHTML(m.i);foot=false;}
  if(m.type==="winpop"){body=winPopHTML(m);foot=false;}
  if(m.type==="souvgive"){body=souvGiveHTML(m.k);foot=false;}
  if(typeof XMODAL!=="undefined"&&XMODAL[m.type]){const r=XMODAL[m.type](m);body=r.body;foot=r.foot;}
  return `<div class="overlay" data-act="closeModalBg" data-sk="ov-${m.type}"><div class="px modal pxscroll m-${m.type}${m.type==="fighter"?" fpm t-"+(UI.ptab||"over"):""}" data-sk="modal-${m.type}" role="dialog" aria-modal="true"><button class="xbtn" data-act="closeModal" aria-label="关闭">✕</button>${m.type==="fighter"?fswitchHTML(m.id):""}${body}
    ${foot?`<div class="mfoot${m.type==="report"?" sticky":""}"><button class="btn ${m.type==="campacts"?"ghost":"primary"}" data-act="closeModal">${m.type==="report"||m.type==="levelup"?"继续 ▸":m.type==="campacts"?"以后再说":"关闭"}</button></div>`:""}</div></div>`;}

// ---------- montage ----------
function montageHTML(){const M=UI.montage;
  return `<div class="montage" role="dialog" aria-label="本周训练"><div class="mt-bg" style="background-image:url(${ASSET}${G&&G.casual&&typeof qcBg==="function"?qcBg(G):gymBg()})"></div>
   <h2 class="mt-h">训练 · 第${M.week}周</h2><div class="mt-row pxscroll">${M.items.map((g,i)=>{const f=G.F[g.id];const top=Object.entries(g.gains).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]>=.05);
     const need=xpNeed(f.lvl),pct=f.lvl>=MAX_LV?100:clamp(f.xp/need*100,0,100),gp=f.lvl>=MAX_LV?0:clamp(g.xp/need*100,0,pct);
     return `<div class="mt-col px" style="--d:${i*.2}s"><canvas width="160" height="150" data-sprite="${f.id}" data-floor="1"></canvas>
      <div class="mt-info"><b>${esc(f.name)} <span class="lv">Lv.${f.lvl}</span></b><span class="pill">${g.injury?"养伤中":PRESETS[g.preset].name}</span>
      <div class="pops">${top.map(([k,v],j)=>`<span style="--d:${i*.2+.3+j*.2}s">${ATTR_LABEL[k]} +${v.toFixed(1)}</span>`).join("")||"<span class=\"dim\">恢复</span>"}</div>
      ${g.mate&&G.F[g.mate]&&g.sp>=.01?`<div class="mt-spar" style="--d:${i*.2+.7}s">${faceImg(G.F[g.mate])}<span>对练：${esc(G.F[g.mate].name)} <b>+${g.sp.toFixed(2)}</b></span></div>`:""}<div class="mt-xp"><i style="--v:${pct}%;--g:${gp}%;--d:${i*.2+.8}s"></i><small>EXP +${g.xp}${f.lvl<MAX_LV?` · ${Math.round(f.xp)}/${need}`:" · MAX"}</small></div></div></div>`;}).join("")}</div>
   <button class="btn primary mt-go" data-act="montageDone">${M.fights?"去比赛 ▸":"继续 ▸"}</button></div>`;}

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
  return `<div class="winpop"><canvas class="wincv" width="640" height="360" data-winpop="1" aria-label="拳台上的两位选手，赢家开心地举手"></canvas>
    <div class="wp-lines"><p class="wp-l" style="--d:200ms">${ranked?"正在统计全场分数…":"判定结果是…"}</p><p class="wp-l" style="--d:1100ms">获胜者 · ${esc(label)} · 级别 ${esc(h.div||"")} ……</p>
    <p class="wp-name" style="--d:2000ms">${esc(f.name)}！</p><p class="wp-l sm" style="--d:2400ms">诗里猜拳馆${!ranked&&h.opp?` · 胜 ${esc(h.opp)}`:""}</p></div></div>
    <div class="mfoot"><button class="btn primary" data-act="winpopgo">去领奖 ▸</button></div>`;}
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
  el.innerHTML=`<video ${SETTINGS.mute?"muted ":""}playsinline preload="auto" disablepictureinpicture poster="${ASSET}${name}_${k}_0.webp" src="${ASSET}${name}_${k}.mp4"></video>${typeof opMust==="function"&&opMust()?"":`<button class="svid-skip" type="button">跳过 ▸</button>`}`;
  document.body.appendChild(el);const v=el.querySelector("video"),mode=AU.mode,wasOn=!!AU.playing;let done=false;
  try{AU.stopMusic();}catch(e){}
  const end=()=>{if(done)return;done=true;clearTimeout(guard);el.classList.add("out");setTimeout(()=>el.remove(),260);try{if(wasOn&&mode)AU.startMusic(mode);}catch(e){}next();};
  const guard=setTimeout(()=>{if(!(v.currentTime>0))end();},6000);
  v.addEventListener("ended",end);v.addEventListener("error",end);const sk=el.querySelector(".svid-skip");if(sk)sk.addEventListener("click",e=>{e.stopPropagation();end();});
  /* no skip button = it must never hang: a clip that stands still for 5 s lets the scene carry on */let lt=-1,still=0;const wd=setInterval(()=>{if(done){clearInterval(wd);return;}if(document.hidden)return;if(v.currentTime===lt)still++;else still=0;lt=v.currentTime;if(still>=5){clearInterval(wd);end();}},1000);
  const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(end);});
  return true;}
function sceneHTML(){const S=UI.scene,c=S.cur||{};const sp=c.n==="coach"?(qCoachOn()?{name:QCOACH_NAME,color:"#2fb7a8"}:{name:c.tel?"丹师傅（电话）":"丹师傅",color:"#d98a4a"}):c.n==="npc"?{name:c.who||"",color:"#8fbf6a"}:(SPK[c.n]||{name:""});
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
  return `<div class="vn" role="dialog" aria-label="剧情场景"><div class="vbg bg-${S.bg==="camp"?"gym":S.bg}" ${bgKey?`style="background-image:url(${ASSET}${bgKey})"`:""}></div>
   ${c.cg?`<div class="vcg" style="--cg:url(${ASSET}${cardArtFile(c.cg)})"><img src="${ASSET}${cardArtFile(c.cg)}" alt=""></div>`:`<div class="cast ${nOn>2?"grp":nOn>1?"duo":""}">${cast||(S.fig?`<i class="vfig${S.fig.win?" win":""}" style="background-image:url(${S.fig.sheet.startsWith("data:")?"":ASSET}${S.fig.sheet})"></i>`:"")}</div>`}
   ${S.parade?`<div class="paradefx" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="--i:${i}"></i>`).join("")}</div>`:""}${S.award&&(!S.awLate||S.awOn)?`<div class="awardfx${S.award.kind==="rgbelt"?" pv":/^rg(_|nat)/.test(S.award.kind)?" cup":""}"${typeof rcVars==="function"?rcVars(S.award):""} aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="--i:${i}"></i>`).join("")}${[["14%","22%","0s","#ffd45a"],["90%","20%","-.8s","#ff6b6b"],["73%","8%","-1.6s","#8fd3ff"],["27%","11%","-1.2s","#c785e6"],["5%","46%","-.4s","#9dffb0"]].map(([x,y,d,c])=>`<span class="fw" style="--x:${x};--y:${y};--d:${d};--c:${c}">${Array.from({length:12},(_,a)=>`<b style="--a:${a}"></b>`).join("")}</span>`).join("")}<div class="awardbelt${(Date.now()-(S.awT0||(S.awT0=Date.now())))>1500?" settled":""}"><span class="strap"></span><span class="seal">${typeof rcSeal==="function"?rcSeal(S.award)||"★":"★"}</span><span class="strap"></span></div><div class="awardname${(Date.now()-(S.awT0||Date.now()))>1500?" settled":""}">${esc(S.award.lb||honorLabel(S.award.kind,S.award.venue))}</div></div>`:""}
   ${typeof plPet==="function"?plPet(S,c):""}${c.choice?"":`<button class="vtap" data-act="vnext" aria-label="下一步"></button>`}
   <div class="vbox px" data-act="${c.choice?"":"vnext"}" style="--c:${sp.color||"var(--gold)"}">
    ${c.ask==="name"?`<div class="vask"><label for="vname">你的名字（经理）</label><div class="vaskrow"><input id="vname" maxlength="14" autocomplete="off" enterkeyhint="done" placeholder="${esc(G.player.name)}" value="${esc(UI.vnameVal||"")}"><button class="btn gold" data-act="vname">确定</button></div><small>可以留空，之后在设置里能改</small></div>${(setTimeout(()=>{const e=document.getElementById("vname");if(e&&UI.vnameFocus&&document.activeElement!==e){e.focus();const n=e.value.length;try{e.setSelectionRange(n,n);}catch(x){}}},0),"")}`:c.choice?`<div class="choices${c.choice.some(o=>o.face||o.fc)?` who n${c.choice.filter(o=>o.face||o.fc).length}`:c.choice.some(o=>o.pic||o.pim)&&typeof rtImg==="function"?" tiles":""}">${(UI._ck!==c?(UI._ck=c,UI._ct=Date.now()):0,"")}${c.choice.map((o,i)=>{if(o.face)return `<button class="cface${o.ok?" ok":""}" style="order:${o.at||0}" data-act="vchoose" data-v="${i}" ${o.ok?"disabled":""}><img src="${ASSET}${o.face}_face.webp" alt=""><b>${esc(o.t)}</b><small>${o.ok?"已打招呼":esc(o.sub||"")}</small></button>`; /* v1.91.566: a board of people to talk to */const t=typeof chxT==="function"?chxT(o):val(o.t),m0=t.match(/^(.*?)\s*\(([^()]*)\)\s*$/),m=m0&&m0[1].trim()?m0:null,act=m0&&!m0[1].trim();
      /* v1.91.567: somebody to send or go with = her face; something to do in town = a picture */
      if(o.fc)return `<button class="cface" data-act="vchoose" data-v="${i}"><img src="${faceSrc(o.fc,"happy",o.fl)}" alt=""><b>${esc(m?m[1]:t)}</b>${m?`<small>${esc(m[2])}</small>`:""}</button>`;
      if((o.pic||o.pim)&&typeof rtImg==="function")return `<button class="ctile${o.wd?" wd":""}${o.dn?" dn":""}${o.hot?" hot":""}" data-act="vchoose" data-v="${i}"${o.dn?" disabled":""}>${o.pim?`<img class="cpim" src="${o.pim}" alt="">`:rtImg(o.pic,2)}<span>${esc(m?m[1]:t)}${m?`<small>${esc(m[2])}</small>`:""}</span></button>`;
      return `<button data-act="vchoose" data-v="${i}" ${act?'class="cact"':""}>${esc(act?m0[2]:m?m[1]:t)}${m?`<small class="cfx">${esc(m[2])}</small>`:""}</button>`;}).join("")}</div>`:
     `${who?`<div class="who">${tag}<b>${who}</b></div>`:""}<div class="txt ${c.n==="nar"?"nar":""}">${esc(thLat(c.t||""))}</div>${typeof plGloss==="function"?plGloss(c):""}<div class="nextc">点击继续 ▸</div>`}
   </div>${typeof opMust==="function"&&opMust()?"":`<button class="btn sm vskip" data-act="vskip">跳过场景</button>`}</div>`;}
function sceneSkip(){let g=0;if(UI.scene)UI.scene.skp=1;while(UI.scene&&g++<300){const s=UI.scene;if(s.cur&&s.cur.ask==="name"&&typeof ACT.vname==="function"){ACT.vname();continue;}if(s.cur&&s.cur.choice){render();return;}sceneNext();}} /* v1.91.408 (flow test): skip on the name box used to do nothing; it now keeps whatever is typed (or the default name, changeable in Settings) and carries on */ /* v1.90.15: skip fast-forwards to the next choice and stops there — it used to pick the first option for you (a skipped confession meant yes) */

// ---------- week-1 guide ----------
const TUTORIAL=()=>[
  {n:"coach",bg:"gym",t:`好了，${G.player.name}，我来讲讲拳馆主人的一周都要做些什么`},
  {n:"coach",t:"第一，在“训练”栏给卡蒂选训练内容。高强度长得快但容易累，疲劳超过65就让她歇着"},
  {n:"coach",t:"第二，“比赛”栏有比赛邀请。我会贴标签：文字说的是对手强弱，颜色是胜算。绿色能赢，黄色五五开，红色危险。对手越强，出场费越高。想摸清对手的打法，就先看录像"},
  {n:"coach",t:"比赛前，计划和战术自己选。回合之间我会告诉你那一回合发生了什么，怎么定由你"},
  {n:"coach",t:"第三，拳馆图下方的金色“选拳馆活动”按钮，每周一项。有的赚钱，有的花钱。不想花钱就选“拳馆休息日”"},
  {n:"coach",t:"第四，下方的选手卡，点开能看能力、技能和关系。空闲时就约选手出去走走，亲近了，打起来就更有劲"},
  {n:"coach",t:"钱来自学员学费和比赛出场费。刚开始没人认得咱们拳馆，花钱小心点。老爷子的债还剩12万"},
  {n:"coach",t:"都做完就按右上角的“结束本周”。我会一直在拳馆画面上头唠叨。嫌吵可以关掉，也能在设置里一直关着"},
  {n:"kati",f:"happy",l:"train",with:"coach",t:"丹师傅今年说得最长的一次！请多指教，老板！"}];
function tutorialHTML(){const T=G.tut||{};const items=[["train","安排训练",T.train,"train"],["fights","看比赛报价",T.fights,"fights"],["camp","选拳馆活动",!!G.campUsed,"campacts"],["free","约选手出去",G.freeUsed,"people"]];
  const done=items.filter(i=>i[2]).length;
  return `<div class="tut">${items.map(([k,t,ok,go])=>`<button class="tutb ${ok?"ok":""}" data-act="tipact" data-k="${go==="campacts"?"campacts":"tab"}" data-v="${go}">${ok?"☑":"☐"} ${t}</button>`).join("")}</div>
   ${done===4?`<p class="meta">全都做完了！按“结束本周”吧</p>`:""}`;}
/* v1.91.238 (Man): once the regional tour opens, the goal bar leads with the regional goal; the province league drops to a small second line */
function rgGoal(){const R=G&&G.region;if(!R||!R.champ||typeof RG_ORDER==="undefined"||typeof REGION==="undefined")return "";const F=R.final;
  if(F&&!F.won)return "🎯 那伽联赛地下5对5 · 5场赢3场";
  if(F&&F.won)return "🎯 成为那伽联赛冠军 · 守住地区腰带";
  const ch=RG_ORDER.filter(r=>R.champ[r]&&R.champ[r].state==="won").length,tot=RG_ORDER.reduce((n,r)=>n+RG[r].prov.length,0);
  const nx=RG_ORDER.find(r=>R.champ[r]&&(R.champ[r].state==="letter"||R.champ[r].state==="series"));
  if(ch===4)return "🎯 四地区所有王座 · 守住腰带";
  return `🎯 地区巡回 · 腰带 ${REGION.beltTotal(G)}/${tot} · 地区冠军 ${ch}/4${nx?` · 下一个挑战：${RG[nx].champ}`:""}`;}
/* v1.91.361 (Man, after playing Way of Xian's "What next" box): the weekly report's goal line names the nearest thing coming next week; the season goal stays on the home "goal" button */
function nextGoalText(){try{if(!G||G.ended)return goalText();const nw=G.week;
  if(typeof lean2==="function"&&lean2()&&(G.season||1)===1){if(nw<=10&&nextOpen(nw))return `🎯 下周开放：${nextOpen(nw)}`;}
  else if(G.gt&&(G.season||1)===1){if(nw===2)return "🎯 下周：丹师傅会教聊天、爱心和约女孩们出门";if(nw===3)return "🎯 下周：可以送女孩们礼物了";if(nw===4)return "🎯 下周：解锁圈内新闻和丹师傅的提示";}
  const bk=(G.bookings||[]).filter(b=>b.week===nw&&G.F[b.a]&&G.F[b.a].camp==="player"&&G.F[b.b]);
  if(bk.length)return `🥊 下周：${G.F[bk[0].a].name} 的对手是 ${G.F[bk[0].b].name}${bk.length>1?` · 另外还有 ${bk.length-1} 场`:""}`;
  if(typeof HEART_SCENES!=="undefined"&&typeof heartLv==="function"){let best=null;
    for(const f of roster(G)){const S=HEART_SCENES[f.id];if(!S||!f.met||(typeof isAway==="function"&&isAway(G,f.id)))continue;const h=heartLv(f);if(h.max)continue;
      const L=h.lv+1;if(!S[L]||(G.seen||{})[`hs_${f.id}_${L}`]||(typeof heartCapLv==="function"&&L>heartCapLv(G)))continue;const left=h.need-h.into;if(left<=0)continue;
      const r=left/h.need;if(r<=.5&&(!best||r<best.r))best={f,L,r};}
    if(best)return `💗 只差一点 ${best.f.name} 就到 ♥ Lv.${best.L}，还会有特别场景`;}
  const st=stageOf(nw),cut=st==="local"?20:st==="district"?40:0;
  if(cut&&cut-nw>=0&&cut-nw<=3)return `⏳ 截止：${st==="local"?"区赛":"县赛"}，还有 ${cut-nw+1} 周 · ${goalText().replace(/^🎯 /,"")}`;
  return goalText();}catch(e){return goalText();}}
function goalText(){const st=stageOf(G.week),me=roster(G);const best=d=>{const rows=standings(G,d);const i=rows.findIndex(r=>r.f.camp==="player");return i<0?null:{i:i+1,f:rows[i].f};};
  const a=best("A");
  if(st==="local")return `🎯 第20周前进入区赛前4名${a?` · 现在是${a.f.name}排名 ${a.i}`:""}`; /* v1.91.477 (Man: "ท็อป 4 ตำบล…" was confusing) plain words */
  if(st==="district"){const inQ=[...G.qual.A,...G.qual.B].some(id=>G.F[id]&&G.F[id].camp==="player");return inQ?`🎯 第40周前进入县赛前4名，争夺府冠军${a?` · 现在是${a.f.name}排名 ${a.i}`:""}`:"🎯 今年错过了县赛 · 把拳馆练强，明年再来";}
  if(st==="final"&&G.week<=44&&[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].some(id=>G.F[id]&&G.F[id].camp==="player")&&!G.finalists.A.concat(G.finalists.B).some(id=>G.F[id]&&G.F[id].camp==="player"))return "🎯 赢下第44周的府赛半决赛";
  if(st==="final"){const inF=[...G.finalists.A,...G.finalists.B].some(id=>G.F[id]&&G.F[id].camp==="player");return inF?"🎯 第49周的府冠军赛（5回合）":"🎯 守住拳馆直到赛季结束";}
  return "一年的尾声 · 为明年做准备吧";}

// ---------- events / extras ----------
/* v1.91.80 (Man): every 4th week Coach Daeng calls the manager over and points at one girl's weakest number —
   what it means, what it costs her in the ring, and which drill fixes it (the same girl/number is not repeated back to back) */
const CT_AX=[["拳",a=>a.punch,"punch","拳是中距离的武器。越高越打得中；太低，对手就敢放心跟你对拼"],
 ["腿",a=>a.kick,"kick","腿能漂亮地拿分，还能控制距离。太低，碰上爱拉开打的对手，整个回合都在送分"],
 ["膝/肘",a=>(a.knee+a.elbow)/2,"knee","膝和肘是内围的武器。太低，被箍住脖子那一刻就吃亏"],
 ["防守",a=>(a.guard+a.counter)/2,"defense","防守是挡下来还要打回去。太低，就算不疼也白白送分"],
 ["韧性",a=>(a.stamina+a.dur)/2,"cond","韧性是耐力加抗打。太低，后几个回合就没力，碰一下都受不了"],
 ["威力",a=>a.power,"cond","威力就是攻击的分量。打中了却轻飘飘的，谁也KO不了"]];
function coachTalkPick(G){let best=null;for(const f of roster(G)){if(typeof isAway==="function"&&isAway(G,f.id))continue;const v=CT_AX.map(([,g])=>g(f.a)),m=v.reduce((a,b)=>a+b,0)/v.length;
  v.forEach((x,i)=>{const d=m-x,k=f.id+":"+i;if(k!==G.coachTalkLast&&(!best||d>best.d))best={f,i,d,x,m};});}return best&&best.d>=0.5?best:null;} /* v1.91.166: no "0.0 below her average" talk when nobody has a weak spot */
/* v1.91.80 (Man): his talks vary — half the time a weak number, otherwise one girl's hidden power or one of her moves */
const CT_TRTIP={grit:"只要持续练不中断，就会越攒越多，留给比赛当天用",surge:"高强度训练时长得特别快，但也比别人容易累，留意疲劳",
 flow:"控制距离的计划，或等反击的打法最适合她。让对手多出手，自己打垮自己",wits:"体力见底也别扔毛巾，那时候她躲得最凶",
 eye:"等反击的计划最适合她，让对手先来",lib:"尽量每场都看录像或做克制训练，没人比她更会用资料",
 fury:"越挨打越强，不过不挨打就发动不了。比赛越长对她越有利",rock:"不容易丢分，适合整个回合对拼的比赛",
 talent:"长得比别人快。大战之前，让她练个够",tempo:"很会看节奏，点数落后也随时追得上"};
function coachTalkSteps(G){const r=mulberry32((gameWeek(G)*7919+(G.seed||1))>>>0)(),R=roster(G).filter(f=>!(typeof isAway==="function"&&isAway(G,f.id)));
  const intro=G=>`${ME(G)}，过来一下`,end=(f,lab,v)=>[{n:"me",mf:"normal",t:"知道了，师傅"},
    {choice:[{t:`${lab}，来自${f.name}`,fx:()=>{try{ACT.fighter({id:f.id,v});}catch(e){}},then:[{n:"coach",t:"好好看，要用得上"}]},{t:"等会儿再看，师傅",nk:1,then:[{n:"coach",t:"行吧。可别忘了，比赛不等人"}]}]}];
  if(r>=.5&&r<.75){const C=R.filter(f=>TRAITS[f.id]&&traitOf(f));if(C.length){const f=C[Math.floor(r*997)%C.length],T=TRAITS[f.id].find(t=>t.id===traitOf(f))||TRAITS[f.id][0],lv=traitLv(f),k=Math.round(traitK(f)*100);
    G.coachTalkLast="tr:"+f.id;
    return [{n:"coach",t:G=>`${intro(G)}我想讲讲潜能：${f.name} `},{n:"coach",t:`"${T.name}" ${T.desc}`},
      {n:"coach",t:lv<3?`现在只发挥了刚才说的 ${k}%。先用技能点升到Lv.3，才会完整`:`现在 Lv.${lv}，发挥 ${k}%。还能再升，但只加强潜能，不会多出招式`},
      ...(CT_TRTIP[T.id]?[{n:"coach",t:CT_TRTIP[T.id]}]:[]),...end(f,"看潜能","skill")];}}
  if(r>=.75){const C=R.map(f=>({f,ks:Object.keys(f.skills||{}).filter(k=>f.skills[k]>0&&skillDef(f.id,k))})).filter(x=>x.ks.length);if(C.length){const x=C[Math.floor(r*991)%C.length],f=x.f,id=x.ks[Math.floor(r*9973)%x.ks.length],d=skillDef(f.id,id);
    G.coachTalkLast="sk:"+f.id+":"+id;const eq=equipped(f).includes(id);
    return [{n:"coach",t:G=>`${intro(G)}招式“${d.name}”：${f.name}，你知道怎么用吗？`},{n:"coach",t:d.desc},
      {n:"coach",t:d.passive?"这招是被动的，不用装进比赛也会自己发动":eq?"已经装进比赛了，打的时候按下就能用。时机要挑好":"还没装进比赛。不装上，比赛里用不了"},
      ...((f.sp||0)>=3?[{n:"coach",t:`${f.name}还剩技能点 ${f.sp} 点，别光攒着`}]:[]),...end(f,"去技能页","skill")];}}
  const P=coachTalkPick(G);if(!P)return [{n:"coach",t:"最近大家都练得不错，没什么好担心的，保持这个节奏"}];G.coachTalkLast=P.f.id+":"+P.i;
  const [n,,pr,why]=CT_AX[P.i],f=P.f,Pn=PRESETS[pr]?PRESETS[pr].name:"";
  return [{n:"coach",t:G=>`${ME(G)}，过来一下。我看过这周的训练簿了，想聊聊${f.name}`},
   {n:"coach",t:`${n}，来自${f.name}现在是 ${P.x.toFixed(1)}，比自己的平均低 ${P.d.toFixed(1)}`},
   {n:"coach",t:why},
   {n:"coach",t:`试着练“${Pn}”两三周，看看会不会涨`},
   {n:"me",mf:P.d>2?"serious":"normal",t:`”两三周，看看会不会涨`},
   {choice:[{t:`去安排训练：${f.name}`,fx:()=>{try{ACT.tab({v:"train"});}catch(e){}},then:[{n:"coach",t:"去安排训练内容"}]},
            {t:"等会儿再看，师傅",nk:1,then:[{n:"coach",t:"行吧。可别忘了，比赛不等人"}]}]}];}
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
    playScene([{n:"nar",t:"好。集中练一处，很快就会上来"},...d.steps],done,{bg:EV_BG[d.id]||(d.bg==="camp"?"gym":d.bg),look:d.look||"train"});return;}
  const chats=CHATTER.filter(c=>!G.seen[c.id]&&c.need(G));const haps=HAPPENINGS.filter(h=>!G.seen[h.id]);
  const chats2=chats.filter(c=>(!c.need2||c.need2(G))&&!awaySpeaks(G,c.steps)),haps2=haps.filter(h=>(!h.need||h.need(G))&&!awaySpeaks(G,h.steps));
  let pick=null;if(chats2.length&&rng()<.6)pick=chats2[Math.floor(rng()*chats2.length)];else if(haps2.length&&rng()<.7)pick=haps2[Math.floor(rng()*haps2.length)];
  if(!pick){done();return;}G.seen[pick.id]=true;playScene(pick.steps,done,{bg:EV_BG[pick.id]||(pick.bg==="camp"?"gym":pick.bg),look:pick.look||"train"});}
function afterWeekFlow(){playHonorQueue(afterWeekFlowMain);}
function afterWeekFlowMain(){if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);}}if(typeof mailWeekly==="function"&&!G.ended)mailWeekly(G);if(typeof chatWeekly==="function"&&!G.ended)chatWeekly(G);runEvents(played=>{const fin=()=>{if(G.ended){startEnding();return;}
    if(typeof cardCheck==="function"){const g2=cardCheck(G);if(g2.length)G.cardPend=(G.cardPend||[]).concat(g2);}relTierCheck();if(G.casual)G.newCerts=[];if((G.newCerts||[]).length){const n=G.newCerts.map(k=>CAMP_AWARDS[k]?CAMP_AWARDS[k].name:k);G.newCerts=[];setTimeout(()=>toast(`📜 获得奖状：${n.join(", ")} · 可在奖杯室查看`),600);}if(typeof OUTFITS!=="undefined"){G.outSeen=G.outSeen||{};const nu=Object.keys(OUTFITS).filter(k=>k!=="base"&&k!=="heart"&&!G.outSeen[k]&&outfitOk(G,null,k));nu.forEach(k=>G.outSeen[k]=1);if(nu.length)setTimeout(()=>toast(`解锁新衣服：${nu.map(k=>OUTFITS[k].name).join(", ")} · 可在选手资料的“衣服”栏更换`),400);}if(UI.relUp&&UI.relUp.length){const m=UI.relUp.length>1?UI.relUp.map(x=>x.split(" — ")[0]).join(" / "):UI.relUp[0];UI.relUp=[];setTimeout(()=>toast("♥ "+m),300);}
    if(G.levelUps&&G.levelUps.length){const ids=[...new Set(G.levelUps)];G.levelUps=[];AU.sfx("level");G.flags=G.flags||{};if((G.season||1)===1&&!G.flags.lvPop&&ids.some(id=>G.F[id]&&G.F[id].sp>0)){G.flags.lvPop=1;UI.modal={type:"levelup",ids};}else setTimeout(()=>toast(`LEVEL UP! ${ids.filter(id=>G.F[id]).map(id=>`${G.F[id].name} Lv.${G.F[id].lvl}`).join(" · ")}`),500);}if(!UI.modal&&(G.cardPend||[]).length&&(typeof featOn!=="function"||featOn("cards"))){AU.sfx&&AU.sfx("level");UI.modal={type:"cardnew"};}render();};
    const go=()=>coachBackScene(()=>staffBackScene(()=>sgCeleScene(()=>aftermathScene(()=>tiredScene(()=>rinScene(()=>contestScene(()=>regionScenes(()=>sportsDayYear(()=>waiKhruYear(()=>yearBonus(fin)))))))))));if(played)(typeof gnLate==="function"?gnLate(go):go());else weeklyExtra(go);});}
// v1.90 (hidden): regional chapter story beats that land at the end of a week (gala, contract…) — region.js loads on demand
function regionScenes(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */if(G.ended||!G.region||!regionOn()){done();return;}regionLoad().then(R=>{if(R.weekScene)R.weekScene(G,done);else done();},()=>done());}
/* v1.91.265 (Man): year-end bonus — the manager decides; the money goes into each girl's dream fund (no one asks for a raise) */
const YB_REACT={"kati": [null, " · 可在选手资料的“衣服”栏更换", "够买两个周六儿童班的脚靶了！谢谢经理！", "这么多……？我要给孩子们每人买一副拳套，再也不用轮流借了"], "mali": [null, "经、经理！太多了……我要把周六儿童班办成全县最好的！", "哇～♪茉莉可以买像妈妈用过的那种大椰香饼锅了！", "……谢谢。茉莉没哭哦～……只是眼睛进沙子了"], "rin": [null, "谢谢。我会存进升学基金。照计划，刚好还要3年", "……这笔钱让我的升学计划提早一年。我不会忘记的", "没算错吧……真的谢谢你。这种话我不太会说"], "ploy": [null, "谢谢。我会放进呵叻孩子的奖学金。明年应该能资助一个人了", "这么多啊……我拿来给想在呵叻学泰拳的孩子当奖学金", "……不用给这么多的。不过谢谢，一铢都不会浪费"], "fah": [null, "才、才不想要呢！……不过奶奶家的屋顶刚好在漏雨", "哼，干嘛给这么多……珐拿去修奶奶家的阳台好了", "你、你！……奶奶一定会高兴的。珐会说是你给的。才没有感动呢！"]},YB_NONE={"kati": "没关系。今年拳馆花销也大，我明白的", "mali": "没事啦～明年再说嘛", "rin": "我理解，今年预算比较紧", "ploy": "别在意，拳馆优先", "fah": "哼，本来就没想要"},DREAM_SCENE={"kati": [["nar", "周六早上，冲进来的孩子们一下子停住了。墙上挂满了崭新的儿童拳套，每个角落都摆着红色脚靶"], ["kati", "大家看！再也不用轮流借拳套了！"], ["kati", "……经理，孩子们说要带朋友来。我们的班一定会满的"], ["nar", "想上卡蒂周六儿童班的孩子变多了"]], "mali": [["nar", "拳馆前的巷口有个小木摊，手写招牌上写着“茉莉的椰香饼”，椰奶香飘满整条巷子"], ["mali", "茉莉的第一间店～♪虽然只在周日傍晚开，也是正经的店哦！"], ["mali", "第一盘给经理……爸爸应该也喜欢这个味道"], ["nar", "茉莉的椰香饼摊开张了，每周会有一点收入"]], "rin": [["nar", "琳的桌上放着大学寄来的信封。她看了三遍，才递给你"], ["rin", "我考上了可以边工作边读的博士班。题目是……女子泰拳分析"], ["rin", "第一份研究会用我们拳馆的数据。……谢谢你相信我的数字"], ["nar", "琳会免费帮你分析对手录像了"]], "ploy": [["nar", "珀洛伊的妈妈寄来手写信，还附了一瓶乌龙茶，和三个呵叻孩子拿着拳套笑着的照片"], ["ploy", "我设的奖学金……让3个孩子能学泰拳了。妈妈说其中一个的膝法很好，像小时候的我"], ["ploy", "一直背在身上的东西……今天好像放下了一点。谢谢"], ["nar", "珀洛伊心里轻松了，每周提升全馆士气"]], "fah": [["nar", "屏河边奶奶的木屋换了新屋顶，阳台也不再摇晃。奶奶坐在新椅子上，朝停在门口的车挥手"], ["fah", "才不是特地带你来炫耀的！……是奶奶说想见你"], ["fah", "今晚就算打雷……珐也不怕了。这个家不会再漏雨了"], ["nar", "珐的士气每周上升"]]};
const ybGirls=()=>Object.keys(DREAM).filter(id=>G.F[id]&&G.F[id].camp==="player");
function yearBonus(done){const S=G.season||1,L=ybGirls();if(G.casual||G.ended||G.week<50||(G.ybonus||{})[S]||!L.length){done();return;}
  UI.ybDone=done;UI.yb={};for(const id of L)UI.yb[id]=G.cash>bonusAmt(G,1)*L.length*2?1:0;UI.modal={type:"ybonus"};render();}
function ybonusHTML(){const L=ybGirls(),tot=L.reduce((n,id)=>n+bonusAmt(G,UI.yb[id]||0),0);
  return `<h2>年终奖金 ${G.season||1}</h2><div class="ctip"><img src="${faceSrc("coach")}" alt=""><span>今年孩子们都辛苦了。奖金给谁、给多少，你来定。这钱可不是白白进口袋，每个人都有正在攒钱的梦想</span></div>
   <div class="yblist">${L.map(id=>{const f=G.F[id],Dr=DREAM[id],have=(G.dream||{})[id]||0,done=dreamDone(G,id),pct=Math.min(100,Math.round(have/Dr.goal*100));
     return `<div class="ybrow"><img src="${faceSrc(id,"happy")}" alt=""><div class="ybinfo"><b>${esc(f.name)}</b><span class="meta">梦想：${Dr.n}${done?" · 达成":""}</span>
      <div class="ybbar"><i style="width:${done?100:pct}%"></i></div><span class="meta">${done?"已达标 · "+Dr.perk:`${fmt(have)} / ${fmt(Dr.goal)}`}</span>
      <div class="seg sm">${[0,1,2,3].map(i=>`<button aria-pressed="${(UI.yb[id]||0)===i}" data-act="ybset" data-id="${id}" data-v="${i}">${i?fmt(bonusAmt(G,i)):"无"}</button>`).join("")}</div></div></div>`;}).join("")}</div>
   <p class="center">合计 <b class="goldt">${fmt(tot)}</b> · 现金 ${fmt(G.cash)}</p>
   <div class="mfoot"><button class="btn gold" data-act="ybgo" ${tot>G.cash?"disabled":""}>发奖金</button></div>`;}
function ybGo(){const L=ybGirls(),S=G.season||1,steps=[],dreamsNow=[];G.ybonus=G.ybonus||{};G.ybonus[S]=1;G.dream=G.dream||{};G.dreamDone=G.dreamDone||{};
  const tot=L.reduce((n,id)=>n+bonusAmt(G,UI.yb[id]||0),0);if(tot>G.cash)return;
  for(const id of L){const i=UI.yb[id]||0,amt=bonusAmt(G,i);if(i){G.cash-=amt;add(G,id,"bond",3);const f=G.F[id];f.morale=clamp(f.morale+[0,5,8,10][i],0,100); /* spec review: the same closeness whatever the amount — money never buys love */
      if(!G.dreamDone[id]){G.dream[id]=(G.dream[id]||0)+amt;if(G.dream[id]>=DREAM[id].goal){G.dreamDone[id]=S;dreamsNow.push(id);}}
      steps.push({n:id,f:i===3?"flustered":"happy",l:"casual",t:YB_REACT[id][i]});}
    else steps.push({n:id,f:"sad",l:"casual",t:YB_NONE[id]});}
  if(tot)G.log.push(`发年终奖金，合计 ${fmt(tot)}`);
  for(const id of dreamsNow){steps.push({n:"nar",t:`——梦想主人：${G.F[id].name}: ${DREAM[id].n} —`});for(const [n,t] of DREAM_SCENE[id])steps.push(n==="nar"?{n,t}:{n,f:"happy",l:"casual",t});}
  const done=UI.ybDone;UI.modal=null;UI.ybDone=null;save();playScene(steps,()=>{render();done&&done();});}
// v1.90: week 37 — the camp's annual wai kru; pick the offering, then watch the rite
function waiKhruYear(done){if(G&&G.casual){done();return;} /* v1.91.418 (Man): Story scenes stay out of Quick Mode */const S=G.season||1;if(G.ended||G.week<WAIKHRU_WEEK||G.week>48||(G.waikhru||{})[S]||!roster(G).length){done();return;}
  UI.wkDone=done;UI.modal={type:"waikhru",ph:"pick"};AU.startMusic&&AU.startMusic("waikhru");render();}
function waiKhruHTML(){const S=G.season||1,R=(G.waikhru||{})[S],first=!Object.keys(G.waikhru||{}).length;
  if(UI.modal.ph==="pick")return `<h2>年度拜师仪式 ${S}</h2>
   <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span>${first?"诗里猜拳馆已经十年没办拜师仪式了。今年我想让孩子们好好拜一拜猜老爷子和历代师傅":"又到拜师的日子了。新来的，今年我给他们办入门礼，正式收为徒弟"} 要办哪一种？</span></div>
   <div class="wkset">${Object.entries(WAI_SET).map(([k,W])=>`<button class="wkopt" data-act="waipick" data-v="${k}" ${W.cost>0&&G.cash<W.cost?"disabled":""}><b>${W.n}</b><small>${W.d}</small><span class="meta">${W.cost?fmt(W.cost):"免费"} · 全员士气 +${W.mor}${W.bless?` · 师傅的祝福 ${W.bless} 周（训练受伤减半）`:""}${W.rep?" · 名望 +"+W.rep:""}</span></button>`).join("")}</div>`;
  if(!R)return ""; /* v1.91.595: the rite itself is played on its own stage (waigame.js); this page only stands behind it */
  return `<h2>年度拜师仪式 ${S}</h2><p class="center">全员士气 +${R.mor}</p><div class="mfoot"><button class="btn primary" data-act="waidone">继续</button></div>`;}
// v1.86: week 30 — the district chief judges the camp, then the results night at the district office
function contestScene(done){const S=G.season||1;if(G.casual||G.ended||G.week<CONTEST_WEEK||G.week>40||(G.contests||{})[S]){done();return;}
  /* v1.91.517 (Man: "it just pops up after the fight — the district chief should talk first, and it needs a cheeky tune") */
  AU.startMusic("contest");playScene(contestIntro(),()=>{runContest(G);save();UI.contestDone=()=>{AU.startMusic("hub");done();};UI.ctSkip=false;UI.ctT0=performance.now();UI.modal={type:"contest",ph:"walk"};AU.sfx&&AU.sfx("bell1");AU.startMusic("contest");render();},{bg:"camp",look:"casual"});}
function contestIntro(){const S=G.season||1,won=((G.contests||{})[S-1]||{}).rank===1,nai=t=>({n:"npc",who:"县长",img:"nai",t});
  return [{n:"nar",t:"美丽拳馆评选的早上，县里的车按响喇叭，丹师傅慌忙放下扫把"},
   nai(S===1?"经理好，今天是美丽拳馆评选的日子，我照约定来了":won?"去年的冠军，你好。今年全县的花盆都被对手买光了呢":"经理好，今年又到美丽拳馆评选的日子了，我照约定来了"),
   nai(`今年的幸运色是${yearColor(G).n}。我还特地穿了这个颜色的袜子，不过不会影响分数`),
   {n:"coach",t:"院子我凌晨五点就扫过了。之后掉下来的叶子，算隔壁家的"},
   nai("一共看七个地方，每处满分10分。助手会全部记下来，猫也算"),
   {choice:[{t:"请慢慢看",then:[nai("那就从门口的拱门开始吧")]},{t:"想先把猫请下拳台",nk:1,then:[{n:"coach",t:"别管它。那拳台还没轮到我们之前，就是它的床了"},nai("不会因为猫扣分的。开始吧")]}]}];}
function contestHTML(){const S=G.season||1,R=(G.contests||{})[S];if(!R)return "";const yc=YEAR_COLORS.find(c=>c.k===R.color)||YEAR_COLORS[0],now=UI.ctSkip?" now":"";
  if(UI.modal.ph==="walk")return `<h2>年度美丽拳馆评选 ${S}</h2><p class="meta">今年的幸运色 <b style="color:${yc.hex}">● ${yc.n}</b> 同色装饰 +2</p>
    <div class="cfxwrap ctwrap" data-act="contestskip" role="button" aria-label="跳过场景"><canvas class="campcv" width="640" height="360" data-contest="walk"></canvas></div>
    <div class="ctscore">${R.areas.map((a,i)=>`<div class="ctrow${now}" style="--d:${CT_START+i*CT_STEP+CT_WALK+200}ms"><span>${esc(a.n)}<small>${esc(a.item)}${a.match?` · <b style="color:${yc.hex}">年度色 +2</b>`:""}</small></span><i class="ctbar"><i style="width:${a.score*10}%"></i></i><b>${a.score}/10</b></div>`).join("")}
     <div class="ctrow tot${now}" style="--d:${CT_START+R.areas.length*CT_STEP}ms"><span>合计</span><i></i><b>${R.total}/70</b></div></div>
    <div class="mfoot"><button class="btn primary" data-act="contestaward">去听结果 ▸</button></div>`;
  const ord=[2,1,0].filter(k=>R.field[k]),me=R.field.find(f=>f.me);
  return `<h2>年度美丽拳馆结果公布 ${S}</h2><div class="cfxwrap ctwrap" data-act="contestskip" role="button" aria-label="跳过场景"><canvas class="campcv" width="640" height="360" data-contest="award"></canvas></div>
    <div class="ctscore">${ord.map((k,j)=>{const f=R.field[k];return `<div class="ctrow rk${k+1}${f.me?" me":""}${now}" style="--d:${[1600,4200,6800][j]}ms"><span>${["🥇","🥈","🥉"][k]} 名次 ${k+1} · ${esc(f.name)}</span><i></i><b>${f.score}/70</b></div>`;}).join("")}
     <div class="ctrow tot${now}" style="--d:7600ms"><span>${R.rank===1?"🏆 诗里猜拳馆夺冠！":`诗里猜拳馆获得第 ${R.rank} 名，共 ${R.field.length} 间拳馆`}<small>${R.prize?`奖金 ${fmt(R.prize)} · `:""}名望 +${R.rep}${R.unlock?` · 解锁装饰“${esc(R.unlock)}"`:""}</small></span><i></i><b>${me?me.score:R.total}/70</b></div></div>
    <div class="mfoot"><button class="btn primary" data-act="contestdone">继续 ▸</button></div>`;}
// v1.15: a worn-out fighter asks for a rest week herself
function tiredScene(done){G.tiredAt=G.tiredAt||{};const f=roster(G).find(x=>!x.injury&&x.fatigue>=58&&x.plan.preset!=="rest"&&(G.tiredAt[x.id]??-9)<gameWeek(G)-3);if(!f||!coachOn()&&f.fatigue<70){done();return;}
  G.tiredAt[f.id]=gameWeek(G);const ask=vary("tired_"+f.id,({kati:["师傅……两条腿都好沉。可以休息一周吗？","今天早上跑得比昨天还慢……让我歇一下吧","肩膀已经抬不起来了，师傅……我还行的，可是……"],mali:["呜呜……茉莉踢不高了～让我好好睡一周嘛～","茉莉做拉伸的时候睡着了两次……让我休息吧","茉莉的腿像果冻一样抖抖抖～今天可以睡觉吗？"],rin:["早上的脉搏高得不正常……身体在要求休息","我的疲劳曲线超过红线了。请让我休息一周","今早我在表格里打错了三次……这是身体的警告"]})[f.id]||["可以让我休息一下吗？"]);
  playScene([{n:f.id,f:"sad",l:"fight",t:ask},...(coachOn()?[{n:"coach",t:`疲劳 ${Math.round(f.fatigue)}。硬撑容易受伤，我看这周让她恢复吧`}]:[]),
    {choice:[{t:"这周让她恢复",fx:()=>{if(!trLocked(f))f.plan.preset="rest";f.morale=Math.min(100,f.morale+4);},then:[{n:f.id,f:"happy",l:"fight",t:{kati:"谢谢！下周我会以100%的状态回来",mali:"太好了～茉莉要抱着教练小狗睡一整天！",rin:"谢谢。休息日我也会重看录像"}[f.id]||"谢谢！"}]},
     {t:"再忍忍，比赛快到了",fx:()=>{f.morale=Math.max(0,f.morale-5);},then:[{n:f.id,f:"sad",l:"fight",t:{kati:"……好，我会努力",mali:"呜……知道了。可是茉莉慢吞吞的时候不可以生气哦",rin:"……收到。我会记录为什么要硬撑"}[f.id]||"……好"}]}]}],()=>{AU.startMusic("hub");save();done();},{bg:"gym",look:"fight"});}
function aftermathScene(done){if(G&&G.casual){done();return;} /* v1.91.418 (Man): Story scenes stay out of Quick Mode */const L=G.lastBig;if(!L||L.shown||L.absWeek==null||gameWeek(G)-L.absWeek>1){done();return;}L.shown=true;G.aftLast=gameWeek(G);const me=G.F[L.a];if(!me||me.camp!=="player"){done();return;}
  playScene(aftermathSteps(G,L),()=>{AU.startMusic("hub");save();done();},{bg:L.cup?"camp":"gym",look:L.cup?"casual":"train"});}
// v1.15: Kru Daeng comes back from his leave and checks on everyone
/* v1.91.269: short scenes — a coach back from a course, and a season goal reached */
const SG_SAY={kati:"多亏了拳馆的大家，我只是没放弃而已",mali:"不是茉莉一个人厉害～是大家一起努力的嘛",rin:"今年的数字，是我开始记录以来最漂亮的",ploy:"谢谢大家。明年再来一次",fah:"哼，就说珐做得到吧！……谢啦"};
function staffBackScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */const Q=(G.staffBackQ||[]).filter(k=>anyStaff(k));G.staffBackQ=[];if(!Q.length){done();return;}
  const st=[];for(const k of Q.slice(0,2)){const S=anyStaff(k),lv=staffLv(G,k);
    st.push({n:"nar",t:`${S.name}进修回来，还带着证书，阶段 ${lv} `},{n:"coach",t:lv>=5?`泰拳教练的正式执照！我们拳馆以前一个都没有。今晚我请客`:lv>=3?`学了这么多，明天给孩子们示范示范吧`:`欢迎回来。你不在的时候，拳馆静得过头了`});}
  save();playScene(st,()=>{render();done();});}
function sgCeleScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */const g=typeof sgOf==="function"&&sgOf(G);if(!g||!g.done||g.cele){done();return;}g.cele=1;const S=SGOAL[g.k],w=g.who&&G.F[g.who];
  const lead=w||roster(G).find(f=>SG_SAY[f.id]);
  const st=[{n:"nar",t:g.k==="star"?`诗里猜拳馆关门庆祝：${w?w.name:"拳馆的希望之星"} 一年升了5级`:g.k==="belt"?"拳馆正中央摆上了新奖杯，旁边是今年的两条腰带":"新花样的拳馆T恤挂满店门口，区里的孩子们穿着逛市场"},
    {n:"coach",t:g.k==="star"?"我教了三十年泰拳，长得这么快的孩子，一只手都数得过来":g.k==="belt"?"一年两条腰带！就挂在这儿，让孩子们每天早上都看到":"咱们拳馆的名字，传得比我想的远多了"}];
  if(lead&&SG_SAY[lead.id])st.push({n:lead.id,f:"happy",l:"casual",t:SG_SAY[lead.id]});
  st.push({n:"nar",t:`赛季目标达成：${S.n} · ${S.r}`});save();playScene(st,()=>{render();done();});}
function coachBackScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */if(!G.coachAwayAbs||gameWeek(G)<G.coachAwayAbs||(G.flags&&G.flags.coachBack)){done();return;}G.flags=G.flags||{};G.flags.coachBack=true;const R=roster(G);const k=R[0];
  const tired=R.filter(f=>f.fatigue>=50).map(f=>f.name);
  playScene([{n:"nar",t:"周一早上，老摩托车的声音停在拳馆门口"},{n:"coach",t:"我回来了！走了两周，拳馆没倒吧？哈哈！"},
    ...(k?[{n:k.id,f:"happy",l:"train",t:k.id==="kati"?"丹师傅！好想你！早上没人吼我，安静得好奇怪":"师傅，欢迎回来！"}]:[]),
    {n:"coach",t:tired.length?`我看了看${tired.join(", ")}的脸色，都累过头了。这周训练我来管`:"大家看着都挺精神。经理，辛苦你照顾了。那就回到全力训练吧！"},
    {n:"nar",t:"又能听到师傅的建议了"}],()=>{AU.startMusic("hub");save();done();},{bg:"gym",look:"train"});}
// v1.15: Rin drops by every 3 weeks with a plain-language briefing: next fight, training, money
function rinScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */const r=G.F.rin;if(!r||r.camp!=="player"||G.week%3!==0||G.rinSeen===G.week){done();return;}G.rinSeen=G.week;const R=roster(G);const W={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"};const L=[];
  const nb=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week)[0];
  if(nb){const op=G.F[nb.b],me=G.F[nb.a];L.push(`下一场比赛：${me.name} 对上${op.name} 第${nb.week}周。她${COUNTER_WHY[counterPreset(op)]}`);L.push([`很简单。比赛日之前练“${PRESETS[counterPreset(op)].name}”，比赛那周换成“备战”`,`看过录像后，练“${PRESETS[counterPreset(op)].name}”就有克制加成。别忘了比赛那周要备战`,`我的配方是先练“${PRESETS[counterPreset(op)].name}”，快比赛时再“备战”`][Math.floor(G.week/3)%3]);}
  const tired=R.filter(f=>f.fatigue>=50);const w=R.map(f=>[f,RADAR_AX.map(([n,fn])=>[n,fn(f.a)]).sort((a,b)=>a[1]-b[1])[0]]).sort((a,b)=>a[1][1]-b[1][1])[0];
  // v1.22.1: rotate whose weakness Rin talks about, and how she says it
  const rf=R[Math.floor(G.week/3)%R.length],rw=RADAR_AX.map(([n,fn])=>[n,fn(rf.a)]).sort((a,b)=>a[1]-b[1]);const rpick=rw[Math.floor(G.week/6)%2]||rw[0];
  const RW=[`这次想说说${rf.name}。${rpick[0]}是她最低的一项，多练一点就看得出效果`,`${rf.name}的破绽还在：${rpick[0]}。会读比赛的对手一定瞄准那里`,`如果只能选一处来改，我会选${rpick[0]}，来自${rf.name} `];
  L.push(tired.length?`${tired.map(f=>f.name).join(", ")}疲劳过半了。让她恢复一周，会以更强的状态回来`:RW[Math.floor(G.week/3)%RW.length]);
  const net=weeklyNet(G),wl=weeksLeft();
  L.push(net<0?`钱的部分：目前每周亏损 ${fmt(-net)}，再过大约 ${wl} 周就会花光。多接比赛，或选开特别课的活动，会有帮助`:G.cash>40000?`钱的部分：手上有余钱 ${fmt(G.cash)}。可以强化拳馆，或送丹师傅去进修，长期来看比存着划算`:`钱的部分：每周盈利 ${fmt(net)}。还撑得住，但先别花太多`);
  G.rinNote={wk:G.week,steps:[{n:"rin",f:"happy",l:"casual",t:["经理，三周的数据我整理好了","例行报告，三分钟就能看完。……看得快的话","经理，新图表做好了。不长，我保证","这是我熬夜做的表。……不是想要你夸我哦","最近三周的数据。一个好消息，一个提醒"][Math.floor(G.week/3)%5]},...L.map(t=>({n:"rin",f:"happy",l:"casual",t})),{n:"rin",f:"flustered",l:"casual",t:["……以上。能用就用吧","报告完毕，有问题请问。……没有的话就这样","总结贴在训练场前的公告板上了","照这样做，以我的判断一定会变好"][Math.floor(G.week/3)%4]}]};done();}

// ---------- week flow ----------
function endWeek(){if(UI.scene||UI.fight||UI.montage)return;AU.resume();UI.tipIdx=0;
  weekTrain(G);
  for(const b of G.bookings.filter(b=>b.week===G.week&&b.npc)){const F=quickFight(G.F[b.a],G.F[b.b],G.seed+G.week*97+b.id.length,b.rounds);finishBracket(G,b,F);applyResult(G,F,b);
    G.log.push(`${(b.title||(b.tierName||TIER[b.tier].name))} · 级别 ${G.F[b.a].div}: ${G.F[b.a].name} ${F.result.win==="A"?"胜":"负"} ${G.F[b.b].name} (${F.result.type})`);}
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
      out.push({f,d,t:G.champ[d]===id?"府冠军":G.finalists[d].includes(id)?"府赛亚军":((G.semis||{})[d]||[]).includes(id)?"府赛半决赛":"县赛",c:G.champ[d]===id?"gold":G.finalists[d].includes(id)?"green":""});}}
  return out;}
/* v1.72: the public demo stops after year 1 until the player enters the code from the game's Discord. One code opens every slot on this device; saves already past year 1 stay open */
/* v1.90.1: community links in settings — event codes are handed out only in Discord */
const COMM={fb:"https://www.facebook.com/share/1TAk6M7Ahy/"};
function commHTML(){return `<div class="set comm"><span><b>游戏社区</b><small>更新消息、活动兑换码、反馈bug、和其他玩家聊天</small></span><span class="obtns"><a class="btn sm" href="${GATE.url}" target="_blank" rel="noopener">💬 Discord</a><a class="btn sm" href="${COMM.fb}" target="_blank" rel="noopener">📘 Facebook</a></span></div>`;}
const GATE={code:"U0lSSUNIQUky",url:"https://discord.gg/pgBG3cd9HD",key:"mtm-unlock"};
function gateOpen(){try{if(localStorage.getItem(GATE.key)==="1")return true;}catch(e){}return !!(G&&(G.unlocked||(G.season||1)>=2));}
/* v1.91.225 (Man): no more code wall — invite to Discord, but anyone can carry on to year 2 */
function gateHTML(){return `<section class="px card gate"><span class="pill gold">第一章 完</span><h3>谢谢你玩到这里！</h3>
  <p>你的存档可以直接玩第2年 · 欢迎到游戏的 Discord 和其他玩家聊天，领更新消息和活动兑换码</p>
  <div class="gatebtns"><a class="btn gatelink" href="${GATE.url}" target="_blank" rel="noopener">💬 进入游戏 Discord</a><button class="btn primary big" data-act="gatefree">继续第2年 ▸</button></div></section>`;}
// v1.81.1: year 1 teases the next chapter, year 5 closes the main story (demo), later years are free mode
function endTeaserHTML(){const y=G.season||1;if(G.ended==="bankrupt"||G.casual)return "";
  if(y===5)return `<section class="px card teaser demo-done"><span class="pill gold">主线剧情 完</span><h3>谢谢你游玩 Muay Thai Moe！</h3>
    <p>目前的主线剧情到第5年结束，之后是<b>自由模式</b>，想玩多久都行。对手一年比一年强，派琳和维克特拳馆每年也会回来挑战</p>
    <p class="meta">敬请期待后续内容，我们会陆续加入新剧情、新角色和新舞台</p></section>`;
  if(y>=6)return `<section class="px card teaser"><span class="pill red">自由模式</span><h3>第${y+1}年  对手练得更狠了</h3><p class="meta">新剧情正在制作中，新章节上线后可以用这个存档继续</p></section>`;
  if(y===1)return `<section class="px card teaser"><span class="pill red">下一章 · 第2年</span><h3>通往全国舞台之路</h3>
    <ul><li>黄金虎拳馆从曼谷挖来教练，珐再也不能是以前的珐了</li><li>他绍流和呵叻流的新人选手正在找拳馆</li><li>猜爷爷的债，藏着卡蒂还没说出口的秘密</li></ul></section>`;
  return "";}
/* v1.91.271 (playtest): where this year's money went — so a big drop at year end isn't a mystery */
function yearMoneyHTML(){const S=G.season||1,H=(G.history||[]).filter(h=>(h.season||1)===S);if(H.length<4)return "";
  const sum=k=>H.reduce((n,h)=>n+(h[k]||0),0),op=H.reduce((n,h)=>n+Math.max(0,h.oth||0),0),om=H.reduce((n,h)=>n+Math.min(0,h.oth||0),0);
  const R=[["学费",sum("inc")],["出场费",sum("fight")],["赞助",sum("sponsor")],["外国学员（净收入）",sum("frn")],["其他收入（拳馆商店、活动、奖金）",op],
    ["选手、教练和员工工资",-sum("wg")],["拳馆维护费",-sum("up")],["还债",-sum("debt")],["一次性支出（建设、雇用、奖金、事件）",om]].filter(r=>r[1]);
  const net=R.reduce((n,r)=>n+r[1],0);
  return `<section class="px card"><h3>今年的钱</h3>${R.map(([t,v])=>`<div class="kv-row"><span>${t}</span><b class="num ${v<0?"redt":"goldt"}">${v<0?"−":"+"}${fmt(Math.abs(v))}</b></div>`).join("")}<div class="kv-row"><span><b>全年合计</b></span><b class="num ${net<0?"redt":"goldt"}">${net<0?"−":"+"}${fmt(Math.abs(net))}</b></div></section>`;}
function endingHTML(){const E=UI.ending,all=roster(G),res=seasonResult();
  return `<main class="endpage"><section class="px card end-hero"><img class="endlogo" src="${ASSET}logo.webp" alt="Muay Thai Moe">
    <span class="pill gold">${G.casual?"快速模式 · 完":G.ended==="bankrupt"?"拳馆关门":(G.season||1)>=2?`第${G.season}年结束 `:"第一章 完 · 第1年"}</span><h1>${(G.season||1)>=2&&G.ended!=="bankrupt"?esc(E.title):`结局：${E.title}`}</h1>
    <p class="lead">${(G.season||1)>=2&&G.ended!=="bankrupt"?`第${G.season}年  过去了 ${esc(G.player.name)}和诗里猜拳馆还会继续往前走`:G.casual?`谢谢你玩 <b>Muay Thai Moe</b>！这一年属于${esc(G.player.name)}和${esc(G.casual.camp||"")}，就此落幕`:`谢谢你玩 <b>Muay Thai Moe</b>！${esc(G.player.name)} 带着诗里猜拳馆走到了这里`}</p>${typeof canRewind==="function"&&canRewind()?`<div style="margin-top:14px;display:grid;justify-items:center;gap:6px"><button class="btn gold" data-act="rewind">回到4周前 ▸</button><p class="meta center">每个存档只能用1次 · 回到拳馆倒闭之前，再试一次吧</p></div>`:""}</section>
   ${(()=>{const mv=tierMoves(G);if(!mv.length)return "";const mine=mv.filter(m=>m.f.camp==="player"),oth=mv.filter(m=>m.f.camp!=="player"&&m.up).slice(0,6);
     return `<section class="px card"><h3>今年谁升级了</h3>${mine.concat(oth).map(m=>`<div class="kv-row"><span>${faceImg(m.f,"sm")} ${esc(m.f.name)} · 级别 ${m.f.div}${m.f.camp==="player"?" · 我们拳馆":""}</span><span>${tierIc(m.from)} ${m.from.n} <b class="${m.up?"goldt":"mutt"}">${m.up?"▲":"▼"}</b> ${tierChip(m.f,1)}</span></div>`).join("")}</section>`;})()}
   <section class="px card"><h3>今年的成绩</h3>${res.length?res.map(r=>`<div class="kv-row"><span>${faceImg(r.f,"sm")} ${esc(r.f.name)} · 级别 ${r.d}</span><span class="pill ${r.c}">${r.t}</span></div>`).join(""):"<p class=\"meta\">今年还没有选手闯过区赛</p>"}</section>
   <div class="grid g3"><section class="px card"><h3>拳馆</h3>${G.casual?`<div class="kv-row"><span>拳馆</span><b>${esc(G.casual.camp||"")}</b></div>`:`<div class="kv-row"><span>拳馆等级</span><b>Lv.${campLevel(G)} ${CAMP_LV_NAME[campLevel(G)]}</b></div>`}<div class="kv-row"><span>现金</span><b class="num">${fmt(G.cash)}</b></div><div class="kv-row"><span>剩余债务</span><b class="num">${fmt(G.debt)}</b></div>${G.casual?"":`<div class="kv-row"><span>学员</span><b class="num">${students(G)} 人</b></div>`}<div class="kv-row"><span>名望</span><b class="num">${G.rep.toFixed(1)}</b></div></section>
   <section class="px card"><h3>拳馆选手</h3>${all.map(f=>`<div class="kv-row"><span>${esc(f.name)} Lv.${f.lvl}</span><span class="num">${rec(f)}</span></div>`).join("")}</section>
   <section class="px card"><h3>关系</h3>${CANON_IDS.map(id=>G.F[id]).filter(f=>f.met).map(f=>`<div class="kv-row"><span>${esc(f.name)}${relTag(G,f).replace(/^ · /," ")}</span>${hearts(f.bond,f)}</div>`).join("")}</section></div>
   ${yearMoneyHTML()}
   ${endTeaserHTML()}
   <p class="meta center">Seed ${esc(G.seedText||String(G.seed))} · 第${G.season||1}年</p>${!DEMO&&G.ended==="season"&&!gateOpen()&&!G.casual?gateHTML():""}<div class="center endbtns">${!DEMO&&G.ended==="season"&&gateOpen()&&!G.casual?`<button class="btn primary" data-act="newseason">继续玩 第${(G.season||1)+1}年  ▸</button><p class="meta center">拳馆、选手和关系全部延续 · 对手也练得更狠了</p>`:""}<button class="btn primary" data-act="replay">再玩一轮</button><button class="btn" data-act="restart">回到首页</button></div></main>`;}

// ---------- FIGHT ----------
/* v1.91.535 (Man: long-time players skip the same lines before every rematch): the first meeting, semi-finals, finals, title and cup bouts play in full;
   a rematch keeps both choices (posture + cheer, same bonuses) and drops the lines in between */
const foeKey=b=>`${b.a}_${b.b}`;
function reFoe(b){if(!b||!G||!(G.flags&&G.flags.waiSeen)||waiBig(b)||BIGFIGHT(b)||["semi","final","cup","cupfin","tiger","tigerfin"].includes(b.tier))return false;
  const k=foeKey(b);return !!((G.faceoffLast&&G.faceoffLast[k])||(G.waiMet&&G.waiMet[k]));}
function fightFaceoff(b){const me=G.F[b.a],op=G.F[b.b],key=`${b.a}_${b.b}`,h=G.h2h&&G.h2h[op.id],s=G.faceoffStats&&G.faceoffStats[key],last=G.faceoffLast&&G.faceoffLast[key];
  const met=h&&(h.w+h.l+h.d)>0;
  const tally=s&&(s.w+s.l+s.d)>=2?`。我们已经交手 ${s.w+s.l+s.d} 次，你赢 ${s.w}，我赢 ${s.l}${s.d?` 平 ${s.d}`:""}`:"";
  const rival={ploy:"这次让我看看，你能不能看穿我的打法",fah:"上来吧！我一直在等这一场",kati:"我绝对不会退的",mali:"今天的茉莉会打得很漂亮哦～♪",rin:"你的打法我已经分析过了"};
  const opener=last?(last.win==="A"?`上次你赢了。今天我可是有备而来`:last.win==="B"?`上次我赢了。不过今天的你不一样了`:"上次是平局。今天总得有人赢")+tally
    :s?`我们已经交手 ${s.w+s.l+s.d} 次了，你赢 ${s.w}，我赢 ${s.l}${s.d?` 平 ${s.d}`:""}。今天再来看看吧`
    :met?"我们以前打过吧。今天就看谁准备得更好"
    :rival[op.id];
  const reply=last?(last.win==="A"?`上次我赢了，但今天我不会大意`:last.win==="B"?`上次我输了，今天是来扳回一城的`:"上次没分出胜负，今天说清楚吧")
    :({kati:"诗里猜拳馆回来了，我会拼尽全力！",mali:"好呀～茉莉准备好了！",rin:"数据都在脑子里了，开始吧",ploy:"答案，拳台上见",fah:"不错！我喜欢有胆量的人"})[me.id]||"我准备好了，开始吧";
  return [...(reFoe(b)?[]:[{n:"nar",t:`${me.name}和${op.name}在双簧管响起之前，走到拳台中央相见`}]),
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
  phrom:{name:"四面梵天",cat:"base",hint:"拜向四方 · 心静下来，第1回合命中率上升",acc:.02},
  hong:{name:"天鹅展翅",cat:"base",hint:"优雅如天鹅 · 士气 +6",mor:6},
  phra:{name:"罗摩拉弓",cat:"base",hint:"拉满弓弦 · 从第1回合起攻势更猛",acc:.01},
  sotsoi:{name:"穿花环",cat:"base",hint:"向师傅献上花环 · 士气 +3 · 第1回合命中率略升",mor:3,acc:.01},
  thepnom:{name:"天使合十",cat:"base",hint:"合十静心 · 整场比赛都保持平常心",fmor:.01},
  /* signatures */
  pathom:{name:"起手式",own:"kati",hint:"握紧拳头迈出第一步 · 第1回合命中率上升 · 士气 +3",acc:.02,mor:3,nar:"卡蒂右脚迈前，屈膝，双拳紧握。她盯着对手，像是等不及钟声响起"},
  nokyung:{name:"孔雀开屏",own:"mali",hint:"展开翅膀让全场看见 · 士气 +8",mor:8,nar:"茉莉转了一圈，展开翅膀。轻快的步子让观众跟着节奏拍起手来"},
  dudat:{name:"凝视敌手",own:"rin",hint:"直直看着对手 · 看穿对手的计划 · 第1回合命中率略升",acc:.01,scout:1,nar:"琳停在凝视敌手的姿势，平静的目光捕捉对手的每个动作，然后对自己微微点头"},
  thepnom2:{name:"呵叻式天使合十",own:"ploy",hint:"缓慢而沉稳 · 整场比赛都保持平常心（比普通的天使合十更强）",fmor:.02,nar:"珀洛伊合着双掌，许久不动。每个动作都缓慢而沉稳，连台边的观众也跟着安静下来"},
  phayak:{name:"猛虎窥鹿",own:"fah",hint:"悄悄逼近猎物的老虎 · 第1回合命中率大幅上升",acc:.03,nar:"珐压低身子，像窥伺鹿群的老虎般绕着拳台走，右臂的虎纹刚好对着对手"},
  yokkom:{name:"翡翠藏锋",own:"prod_B",hint:"奶奶教的舞步 · 静如翡翠 · 第1回合命中率上升 · 平常心",acc:.02,fmor:.01,nar:"白钰照着小时候奶奶教的样子慢慢地舞。没有一个动作是为了好看，只有一片静，对手什么也读不出来"},
  pakchong:{name:"北冲听风",own:"pailin",hint:"闭眼数秒 · 看穿对手的计划 · 士气 +3",mor:3,scout:1,nar:"派琳在拳台中央站定，闭上眼默数秒数。手腕上爸爸的表照样慢着两分钟。等她睁开眼，计划已经在脑子里排好了"},
  /* the old schools */
  truatlom:{name:"验风",cat:"trad",sch:"chaiya",hint:"静坐调息 · 整场比赛都保持平常心",fmor:.01,nar:"静静坐在拳台中央，闭着眼，照猜也流的方法慢慢察看呼吸。观众的声音自然地远去"},
  yangsam:{name:"三步行",cat:"trad",sch:"chaiya",hint:"绕台走动，观察对手 · 看穿对手的计划",scout:1,nar:"以三步行绕着拳台走，每走一步稍停一下看看对手，像是预先量好了距离"},
  suelak:{name:"猛虎拖尾",cat:"trad",sch:"chaiya",hint:"悄悄逼近，震慑对手 · 第1回合命中率上升",acc:.02,nar:"压低身子，双脚慢慢贴着地面滑动，像拖着尾巴的老虎，目光始终没离开对手"},
  labhok:{name:"磨莫卡萨神矛",cat:"trad",sch:"lopburi",hint:"战前磨利武器 · 第1回合命中率上升 · 士气 +2",acc:.015,mor:2,nar:"磨矛的动作：一只手沿着另一条手臂抚过，像在开战前打磨刀刃"},
  narai:{name:"那莱掷轮",cat:"trad",sch:"lopburi",hint:"震慑对手 · 第1回合命中率上升 · 平常心",acc:.01,fmor:.005,nar:"手腕一转，像那莱神掷出神轮般朝对手的角落抛去，那一侧的观众一阵哗然"},
  saonoi:{name:"少女扑粉",cat:"trad",sch:"lopburi",hint:"柔美，手臂却有力 · 士气 +5",mor:5,nar:"少女扑粉的动作：双手轻轻抚过脸颊，柔美得让观众都笑了，可手臂的每一拍都很稳"},
  thawaibang:{name:"敬王叩拜",cat:"trad",sch:"lopburi",hint:"向国王表达敬意 · 整场比赛都保持平常心 · 士气 +2",fmor:.01,mor:2,nar:"恭敬地叩拜三次，每个动作都缓慢而用心，台边的观众也跟着肃静下来"},
  thawaimat:{name:"以拳敬师",cat:"trad",sch:"lopburi",hint:"心念三宝和父母 · 整场比赛都保持平常心",fmor:.015,nar:"将双拳高举过头三次，献给师傅、父母和三宝"},
  khumchoeng:{name:"师傅架势",cat:"trad",sch:"lopburi",hint:"摆好架势打量并震慑对手 · 第1回合命中率上升",acc:.015,nar:"照师傅教的抬起双拳绕台，每经过对手的角落就停一拍，盯着她看"},
  taimek:{name:"登云",cat:"trad",sch:"thasao",hint:"追念梅师傅，锻炼腿力 · 士气 +4",mor:4,nar:"像登上云端似的一条腿一条腿高高抬起，追念他绍流的梅师傅，双腿没抖过一拍"},
  songmek:{name:"望云",cat:"trad",sch:"thasao",hint:"追念梅师傅 · 第1回合命中率上升",acc:.015,nar:"把手搭在额前，仰望拳台上方的天空，像在云上寻找梅师傅，再慢慢把目光落到对手身上"},
  krobmek:{name:"捧云",cat:"trad",sch:"thasao",hint:"向借出场地的大地女神致歉 · 整场比赛都保持平常心",fmor:.01,nar:"弯腰用双手捧起拳台的地面，举过头顶，照他绍流的规矩向大地女神致歉"},
  thaksin:{name:"右绕礼",cat:"trad",sch:"korat",hint:"以吉祥的右绕凝聚心神 · 平常心 · 士气 +2",fmor:.005,mor:2,nar:"照呵叻流的规矩，慢慢向右绕拳台一圈，每一步都很稳，就像绕着寺庙大殿走"},
  krobthorani:{name:"拜大地女神",cat:"trad",sch:"korat",hint:"向借出场地的大地女神致歉 · 整场比赛都保持平常心",fmor:.015,nar:"跪下，双手恭敬地捧起拳台的地面，照呵叻流的规矩向大地女神致歉"},
  /* one adapted posture in each of the other provinces — the local kru's own (not an old-school form) */
  p_chiangrai:{name:"美斯乐的雾",cat:"prov",prov:"chiangrai",hint:"静如山间的雾 · 整场比赛都保持平常心",fmor:.01,nar:"手臂慢慢抬起，像雾从茶园升起，再静静放下，稳稳停住"},
  p_nan:{name:"响彻世界的情话",cat:"prov",prov:"nan",hint:"取自“耳语情话”壁画 · 士气 +5",mor:5,nar:"像普明寺“耳语情话”壁画那样，把脸凑近角柱，全场笑成一片"},
  p_lampang:{name:"马车踏台",cat:"prov",prov:"lampang",hint:"按马蹄的节奏踏步 · 第1回合命中率上升",acc:.015,nar:"像南邦马车的马蹄那样，嗒嗒嗒有节奏地踏着步绕台"},
  p_chiangmai:{name:"升空的天灯",cat:"prov",prov:"chiangmai",hint:"送天灯上天 · 士气 +4",mor:4,nar:"双手像捧着天灯，慢慢送向天空，目光一直跟到手臂伸到最直"},
  p_udon:{name:"农韩红莲",cat:"prov",prov:"udon",hint:"用手做出盛开的莲花 · 整场比赛都保持平常心",fmor:.01,nar:"双手合成莲花苞，再慢慢绽开，像红莲海里迎着朝阳盛开的花"},
  p_khonkaen:{name:"普围恐龙",cat:"prov",prov:"khonkaen",hint:"像恐龙一样咚咚走 · 士气 +5",mor:5,nar:"双手做成爪子，一步一步咚咚走，前排的孩子齐声大喊“恐龙！”"},
  p_buriram:{name:"石宫迎光",cat:"prov",prov:"buriram",hint:"笔直站立，如光穿过石宫之门 · 第1回合命中率上升",acc:.015,nar:"笔直静立，用手臂搭成门框，像朝阳穿过帕侬蓝石宫的门，再慢慢迈步走出"},
  p_ubon:{name:"守夏节照路之烛",cat:"prov",prov:"ubon",hint:"高举蜡烛照亮前路 · 整场比赛都保持平常心",fmor:.01,nar:"双手像抱着巨大的守夏节蜡烛，安静地慢慢绕台"},
  p_suphan:{name:"昆平持刀",cat:"prov",prov:"suphan",hint:"昂首如昆平 · 第1回合命中率上升",acc:.015,nar:"昂首而立，一手像握着刀柄，另一手指向对手，宛如素攀说唱故事里的昆平"},
  p_phetchaburi:{name:"参天糖棕",cat:"prov",prov:"phetchaburi",hint:"挺立如糖棕树 · 士气 +4",mor:4,nar:"手臂笔直伸向天空，像佛丕府田间的糖棕树，高高地静静站着"},
  p_chanthaburi:{name:"打磨宝石",cat:"prov",prov:"chanthaburi",hint:"像打磨宝石般转动手腕，看清每一面 · 看穿对手的计划",scout:1,nar:"像在灯下看宝石那样慢慢转动手腕，从每个角度端详对手"},
  p_ayutthaya:{name:"古都划船",cat:"prov",prov:"ayutthaya",hint:"像古都人那样划着船绕台 · 士气 +3 · 平常心",mor:3,fmor:.005,nar:"做出划船的动作，有节奏地绕台，像环绕古都岛屿的小船"},
  p_chumphon:{name:"海鸥掠浪",cat:"prov",prov:"chumphon",hint:"展臂低空滑翔 · 第1回合命中率上升",acc:.015,nar:"大大张开双臂，像春蓬河口掠过浪尖的海鸥，沿着拳台边角低低滑行"},
  p_nakhonsi:{name:"皮影戏开场",cat:"prov",prov:"nakhonsi",hint:"像皮影一样一节一节动着手臂 · 士气 +5",mor:5,nar:"弯起手肘，有节奏地动着手臂，像皮影人偶登场，幕上的影子也跟着动，观众鼓起掌来"},
  p_songkhla:{name:"萨米拉美人鱼",cat:"prov",prov:"songkhla",hint:"像美人鱼那样坐着梳头 · 整场比赛都保持平常心",fmor:.01,nar:"坐在拳台中央，像萨米拉海角的美人鱼像那样慢慢梳头，然后自信地站起来"},
  p_phuket:{name:"安达曼海浪",cat:"prov",prov:"phuket",hint:"随波摇摆身体 · 士气 +3 · 第1回合命中率略升",mor:3,acc:.01,nar:"随着双簧管的旋律慢慢摇摆身体，像安达曼海的浪花涌向岸边"},
  /* secrets */
  s_tani:{name:"芭蕉娘娘撒叶",cat:"secret",hint:"芭蕉树下的幽灵姑娘所教 · 平常心 · 士气 +3",fmor:.01,mor:3,clue:"芭蕉树下的幽灵姑娘，会一种活人不知道的舞步……只留给与她结缘的人",nar:"挥手像在拳台上撒芭蕉叶。明明没有一台风扇在转，角落却掠过一阵冷风"},
  s_morphi:{name:"祛晦",cat:"secret",hint:"改过自新的法师所传 · 整场比赛都保持平常心 · 士气 +2",fmor:.01,mor:2,clue:"赢法师三次，他也许会教你一招",nar:"用手在身边拂三下，像在赶走晦气，前排观众一起往旁边躲"},
  s_luangpho:{name:"五体投地",cat:"secret",trad:1,hint:"以额、双手、双膝五处叩拜，心念三宝、父母、师傅 · 整场比赛都保持平常心",fmor:.015,clue:"菩提树下的龙婆，会把最古老的舞步教给常来寺里帮忙的人",nar:"五体投地。额头、手掌和膝盖同时着地，慢慢地拜三次"},
  s_daeng:{name:"丹师傅走错位",cat:"secret",hint:"丹师傅的搞笑舞步 · 士气 +6",mor:6,clue:"丹师傅有一套自创的舞步，不过只给相处久了的拳馆看",nar:"跳起丹师傅自创的舞步，走错了一次角落，慌忙折回来。观众哈哈大笑，选手也放松了"},
  s_kati:{name:"猜爷爷的第一拳",cat:"secret",hint:"猜爷爷每次必跳的舞步 · 第1回合命中率上升 · 士气 +2",acc:.02,mor:2,clue:"猜爷爷的孙女一拍不差地记着爷爷的舞步……亲近了也许会教你",nar:"右拳抵在额前，朝天空指一下，就像第一任馆主猜爷爷每次跳的那样"},
  s_banana:{name:"炸香蕉 金黄酥脆",cat:"secret",hint:"卖炸香蕉的阿姨所教 · 士气 +4",mor:4,clue:"寺旁早市的阿姨有一套店里的招牌舞步……如果你曾替谁付过香蕉钱的话",nar:"手像翻锅一样，做出把香蕉炸到金黄的动作。认识这家店的观众大声点单：“炸香蕉！”"}};
const RAM_PX=pxIcon(["..kkkkkkkk..",".kbbbbbbbbk.","kbwwwwwwwwk.",".kwllllllwk.",".kwwwwwwwwk.",".kwlllllwwk.",".kwwwwwwwwk.",".kwllllllwk.",".kwwwwwwwwk.","kbbbbbbbbbk.",".kkkkkkkkkk."],{k:"#1b1530",w:"#fff4d6",l:"#8f86b0",b:"#c8283c"});
const RAM_PROVN={chiangrai:"清莱",nan:"难府",uttaradit:"程逸",lampang:"南邦",chiangmai:"清迈",udon:"乌隆他尼",khonkaen:"孔敬",buriram:"武里南",ubon:"乌汶",korat:"呵叻府",
  lopburi:"华富里",suphan:"素攀武里",phetchaburi:"佛丕",chanthaburi:"尖竹汶",ayutthaya:"大城",chumphon:"春蓬",surat:"素叻他尼",nakhonsi:"洛坤",songkhla:"宋卡",phuket:"普吉"};
const RAM_SCH={chaiya:{name:"猜也流",dest:"surat",champ:"chaba",kru:"猜也流师傅"},lopburi:{name:"华富里流",dest:"lopburi",champ:"alicia",kru:"华富里流师傅"},
  thasao:{name:"他绍流",dest:"uttaradit",champ:"baibua",kru:"他绍流师傅"},korat:{name:"呵叻流",dest:"korat",champ:"tabtim",kru:"呵叻流师傅"}};
const RAM_CAMP={oi:{who:"蔗老师",role:"儿童拜师舞老师",list:["saonoi","thawaibang"],ok:G=>(G.kids||[]).includes("oi")},
  yai:{who:"校长",role:"内围教练",list:["thawaimat","khumchoeng"],ok:G=>(G.staff||[]).includes("yai")}};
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
function ramProg(f,k){const R=RAM[k];if(!R)return null;if(R.own)return R.own===f.id?{t:`亲密度 ${RAM_SIG_BOND}`,n:f.ramSigKeep?RAM_SIG_BOND:(f.bond||0),need:RAM_SIG_BOND}:null;return ramHas(G,k)?{n:1,need:1}:{n:0,need:1,t:ramWhere(k)};}
function ramKnown(f){return Object.keys(RAM).filter(k=>{const R=RAM[k];return R.own?R.own===f.id&&ramSigOK(f):ramHas(G,k);});}
function ramEquip(f){const kn=ramKnown(f);let eq=(f.ramEq||[]).filter(k=>kn.includes(k));if(!eq.length){const sig=kn.find(k=>RAM[k].own);eq=[...(sig?[sig]:[]),...kn.filter(k=>!RAM[k].own)].slice(0,3);}return eq.slice(0,3);}
function ramChoices(me){ramBook(G);return ramEquip(me);}
/* where a posture is learned — shown on locked postures in the book */
function ramWhere(k){const R=RAM[k];if(!R)return "";
  for(const c in RAM_CAMP)if(RAM_CAMP[c].list.includes(k))return `${RAM_CAMP[c].who} (${RAM_CAMP[c].role}）在拳馆教 · 活动“练拜师舞”`;
  if(k==="sotsoi")return "拳馆有人打满5场比赛时";if(k==="thepnom")return "拳馆有人到10级时";
  if(R.sch){const S=RAM_SCH[R.sch],D={name:RAM_PROVN[S.dest]};
    const ch={chaba:"查芭",alicia:"艾丽西亚",baibua:"拜布",tabtim:"塔婷"}[S.champ];return `${S.name} · 赢下比赛，地点：${D.name}，再在当晚从酒店去请教；或由加入拳馆的${ch}来教`;}
  if(R.prov){const n=RAM_PROVN[R.prov]||R.prov;return `自创舞步，出自师傅：${n} · 赢下比赛，地点：${n}，再在当晚从酒店去请教`;}
  if(R.cat==="secret")return R.clue;return "";}
/* the camp learns k. who: who taught (for the log). quiet: no toast */
function ramLearn(G,k,who,quiet){const B=G.ramBook=G.ramBook||{};if(!RAM[k]||B[k])return false;B[k]=gameWeek(G);(G.ramNew=G.ramNew||{})[k]=1;G.log=G.log||[];
  G.log.push(`拳馆学会新的拜师舞步：${RAM[k].name}${who?` · ${who}来教了`:""} · 大家都能在选手页的技能栏选用`);if(!quiet){try{toast(`学会新舞步：${RAM[k].name}`);}catch(e){}}return true;}
function ramNewCheck(f){ramBook(G);}
/* a school's next posture (in order), or null */
const ramSchNext=(G,sch)=>RAM_SCHOOL_LIST(sch).find(k=>!ramHas(G,k))||null;
/* camp teachers: who can teach this week, and what */
const RAM_GAP=4;
function ramTeachers(G){ramBook(G);const out=[],T=G.ramTeachAbs||{},now=gameWeek(G);
  for(const c in RAM_CAMP){const C=RAM_CAMP[c];if(!C.ok(G))continue;const k=C.list.find(x=>!ramHas(G,x));if(!k)continue;out.push({id:c,who:C.who,k,wait:Math.max(0,RAM_GAP-(now-(T[c]??-99)))});}
  for(const s in RAM_SCH){const S=RAM_SCH[s],f=G.F[S.champ];if(!f||f.camp!=="player")continue;const k=ramSchNext(G,s);if(!k)continue;out.push({id:S.champ,who:f.name,k,wait:Math.max(0,RAM_GAP-(now-(T[S.champ]??-99)))});}
  return out;}
function ramTeachLock(G){const L=ramTeachers(G);if(!L.length)return "目前没有老师能教新舞步";if(!L.some(t=>!t.wait))return `下次能教还要等 ${Math.min(...L.map(t=>t.wait))} 周`;return "";}
/* the teaching scene for a camp teacher */
const RAM_TEACH_LINE={oi:["蔗老师拍了两下手，周六班的孩子们全都坐在拳台边看着","蔗老师先慢慢跳了一遍。“这套不是跳得好看就行，手臂要有力哦。”"],
  yai:["校长把热茶放在角柱上。“这套是我师傅传给我的，我也传给你们。只跳一次，看仔细了。”","校长一句话没说跳完一遍，点点头让大家试试看"],
  chaba:["查芭让大家在训练场排好。“……这是我家乡的招式，猜也。”","查芭教得很简短。可要是有人跟错拍子，她会默默把那人的手臂重新摆好，直到对了为止"],
  alicia:["艾丽西亚用手机放起双簧管的曲子。“OK everyone，华富里style。One，two，three。”","艾丽西亚每一拍都跳得完美，回头说：“再慢一点……对，就是这样，perfect。”"],
  baibua:["拜布像跳兰纳舞那样慢慢示范。“这是梅师傅的舞步，他绍的。”","拜布话不多，可她会一遍又一遍地跳，一句怨言也没有，直到大家都记住"],
  tabtim:["塔婷拍手叫大家过来。“来来来，这是咱们呵叻的舞步！”","塔婷跳得太卖力，腿抬得老高，连丹师傅都得躲开。“倒也不用抬这么高啦，哈哈。”"]};
function ramTeachSteps(t){const R=RAM[t.k],L=RAM_TEACH_LINE[t.id]||[`${t.who}来教全馆新舞步：`];
  const sp=G.F[t.id]&&G.F[t.id].camp==="player"?{n:t.id,f:"happy",l:RAM_SCH[Object.keys(RAM_SCH).find(x=>RAM_SCH[x].champ===t.id)]?"fight":"train"}:{n:"npc",who:t.who};
  return [{n:"nar",t:`今天${t.who}来教全馆拜师舞步`},{...sp,t:L[0]},{n:"nar",t:L[1]||L[0]},{n:"nar",t:`${R.name} — ${R.nar||R.hint}`},{n:"nar",t:`拳馆学会新舞步：${R.name} · 已记入拳馆的舞步教本`}];}
function ramTeachDo(G){const t=ramTeachers(G).find(x=>!x.wait);if(!t)return null;(G.ramTeachAbs=G.ramTeachAbs||{})[t.id]=gameWeek(G);ramLearn(G,t.k,t.who,1);
  for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+2);return t;}
/* the hotel night: a local kru, once the camp has won a bout in this province on this trip */
function ramLocalOffer(G,dest){const k=Object.keys(RAM).find(x=>RAM[x].prov===dest&&!ramHas(G,x));if(k)return {k,kru:`本地的泰拳师傅${RAM_PROVN[dest]||""}`,prov:1};
  for(const s in RAM_SCH)if(RAM_SCH[s].dest===dest){const n=ramSchNext(G,s);if(n)return {k:n,kru:RAM_SCH[s].kru,sch:s};}return null;}
function ramLocalSteps(G,dest,O,girls){const R=RAM[O.k],D={name:RAM_PROVN[dest]||""},kati=O.sch==="thasao"&&girls.some(g=>g.id==="kati");
  return [{n:"nar",t:`那天晚上，全馆去了当地的老拳馆，在${D.name} ${O.kru}已经坐在拳台边等着了：`},
    {n:"npc",who:O.kru,t:O.prov?`昨天的比赛我看了……你们拳馆有胆量。带走一套我们这儿的舞步吧`:`见识过你们的本事了，我来教。这套自古就属于${RAM_SCH[O.sch].name} `},
    ...(kati?[{n:"kati",f:"happy",l:"casual",t:"是我流派的舞步！师傅，我可以跟着一起跳吗？"},{n:"nar",t:"卡蒂第一遍就跟上了师傅。他绍流的师傅哈哈大笑：“果然是他绍的弟子！”"}]:[]),
    {n:"nar",t:`${R.name} — ${R.nar||R.hint}`},
    {n:"nar",t:O.prov?`${O.kru}笑着说：“这套是我自己想的，不是什么古舞。不过谁跳了它，这座城的人都认得出来。”`:`${O.kru}给每个人系上圣线：“好好跳，别辜负师傅教的。”`},
    {inject:G2=>{ramLearn(G2,O.k,O.kru,1);return [{n:"nar",t:`拳馆学会新舞步：${R.name} · 已记入拳馆的舞步教本`}];}}];}
const RAM_CAT=[["base","基本型"],["trad","传统流派型"],["prov","各府自创型"],["secret","秘传型"]];
function ramCardHTML(f){ramBook(G);const eq=ramEquip(f),kn=ramKnown(f),nw=G.ramNew||{};
  const sig=Object.keys(RAM).find(k=>RAM[k].own===f.id);
  const chip=k=>{const R=RAM[k],on=eq.includes(k);return `<button class="ramc ${on?"on":""}" data-act="ramq" data-id="${f.id}" data-v="${k}">${nw[k]?'<i class="tdot2 rmn"></i>':""}<b>${R.own?"★ ":""}${on?"✓ ":""}${R.name}</b><span class="meta">${R.hint}</span></button>`;};
  const learned=kn.filter(k=>!eq.includes(k));
  const allN=Object.keys(RAM).filter(k=>!RAM[k].own).length,hasN=Object.keys(RAM).filter(k=>!RAM[k].own&&ramHas(G,k)).length;
  return `<section class="ramcard"><div class="ramh"><b>拜师舞</b><span class="meta">可带上台 ${eq.length}/3 套 · 点击切换 · 拳馆教本 ${hasN}/${allN} 套</span></div>
    <div class="ramsec">带上台</div><div class="ramgrid on">${eq.map(chip).join("")}</div>
    ${learned.length?`<div class="ramsec">拳馆已学会</div><div class="ramgrid">${learned.map(chip).join("")}</div>`:""}
    ${sig&&!kn.includes(sig)?`<div class="ramsec">专属舞步</div><div class="ramgrid"><div class="ramc lock"><b>★ ${RAM[sig].name}</b><span class="meta">${RAM[sig].hint}</span><span class="meta ramp">亲密度 ${RAM_SIG_BOND} · ${Math.min(f.bond||0,RAM_SIG_BOND)}/${RAM_SIG_BOND}</span></div></div>`:""}
    <button class="btn sm ramopen" data-act="rambook"><span class="rampx">${RAM_PX}</span>打开拳馆的舞步教本 · ${hasN}/${allN}</button></section>`;}
function ramBookHTML(){ramBook(G);const nw=G.ramNew||{};let h="";const keys=Object.keys(RAM).filter(k=>!RAM[k].own);
  for(const [c,t] of RAM_CAT){const L=keys.filter(k=>(RAM[k].cat||"base")===c);if(!L.length)continue;const got=L.filter(k=>ramHas(G,k)).length;
    h+=`<h3 class="ramsec">${t} <span class="meta">${got}/${L.length}</span></h3><div class="ramgrid">${L.map(k=>{const R=RAM[k],has=ramHas(G,k);
      const tag=R.sch?RAM_SCH[R.sch].name:R.prov?"自创":R.cat==="secret"?(R.trad?"传统":"自创"):"";
      if(!has&&R.cat==="secret")return `<div class="ramc lock"><b>???</b><span class="meta ramp">${R.clue}</span></div>`;
      return `<div class="ramc ${has?"":"lock"}">${has&&nw[k]?'<i class="tdot2 rmn"></i>':""}<b>${R.name}</b>${has?"":`<span class="ramtag no">未学会</span>`}${tag?`<span class="ramtag">${tag}</span>`:""}<span class="meta">${R.hint}</span>${has?"":`<span class="meta ramp">${ramWhere(k)}</span>`}</div>`;}).join("")}</div>`;}
  return `<h2><span class="rampx">${RAM_PX}</span>拳馆的拜师舞教本</h2><p class="meta">拳馆学会的舞步，每位选手都能选3套带上台 · 专属舞步只有本人能用 · 传统舞步参考猜也、华富里、他绍、呵叻各派的泰拳拜师舞研究 · 自创舞步是游戏里的师傅自己想的</p>${h}`;}
const WAI_W1=["双簧管悠长高亢地响起，长鼓慢慢打着拍子，小钹轻响。拜师舞的时间到了", "双簧管一响，观众自然压低了声音。拜师舞的时间到了", "长鼓缓缓敲起，拳台安静下来，选手慢慢钻过围绳", "小钹响了三下，拜师曲开始了，刚好一阵凉风吹过拳台", "庙会的拳台灯火通明，孩子们坐在摩天轮上等着看。双簧管开始演奏", "雨刚停，台面还湿着。乐师擦掉鼓面的水，敲下第一声", "播报员念完名字，聚光灯暗下，只照着红角", "台边神龛的香气随风飘来，拜师曲缓缓流淌", "前排的观众自然地站了起来。三弦琴伴着双簧管，奏起古老的曲调", "广场中央的拳台静得能听见吊扇的声音，接着小钹响了一声"],WAI_W3=["舞毕，丹师傅从她头上摘下蒙空，在头顶轻轻吹口气，拍了拍她的肩", "丹师傅摘下蒙空，在她耳边低声念了一段短短的咒语", "丹师傅递上一口水，慢慢摘下蒙空", "丹师傅摘下蒙空，托起她的下巴让她抬头，只点了一下头", "最后一个动作结束。丹师傅摘下蒙空，轻触自己的额头，像把祈愿托付给它", "丹师傅摘下蒙空，掸掸她肩上的灰，指向拳台中央", "丹师傅照例把摘下的蒙空轻轻放在角柱上，回头微微一笑"],WAI_W2={"kati": ["卡蒂戴着蒙空，上臂系着护臂带，在拳台中央拜了三次", "卡蒂绕台的步子比谁都快，迈得又大，护臂带随之飘扬，她有力地拜了三次", "卡蒂跳起周六班的孩子们最爱模仿的他绍舞步，前排的孩子们整排跟着学", "绕台时卡蒂瞥了对手一眼，眼睛亮得像发现新玩具的孩子", "卡蒂不小心快了半拍，发觉后放慢，自己小声笑了", "卡蒂先仰头看了看拳台上方的天空，才用心地拜下去"], "mali": ["茉莉戴着蒙空，对直播镜头甜甜一笑，慢慢拜了三次", "茉莉跳起猜也的舞步，脚步轻得像没沾地，还没跳完就响起掌声", "茉莉跳着跳着忍不住笑了，想起来赶紧绷起脸，结果还是又笑了", "茉莉以孔雀开屏的动作柔美地转身，腰布随着双簧管的曲调飞扬", "拜完后，茉莉摸了摸上臂那条爸爸的护臂带，眼眶有点红，却在笑", "茉莉边跳边瞄了瞄前排的粉丝，用小指偷偷挥了挥，不让师傅看见"], "rin": ["琳摘下眼镜交给丹师傅，戴上蒙空，端端正正地拜了三次", "琳在心里数着步子绕台，每个角都刚好12步", "琳闭着眼跳，一次也没看观众。那份专注让台边也安静了下来", "琳跳得缓慢而精确，像用尺量过一样，每个动作都刚好落在鼓点上", "绕完台后，琳在对手的角落停了半秒，像在脑子里记下了什么", "没了眼镜，琳朝台上的灯眯了下眼，之后整首曲子都闭着眼跳"], "ploy": ["珀洛伊迈着缓慢而稳当的步子绕台，手沿着每一边的围绳滑过，像在检查", "珀洛伊跪下叩拜，受过伤的那边膝盖慢了一点才着地，可她的神情丝毫未变", "珀洛伊的动作不多，却很沉。每次抬膝，前排的观众都忍不住往后仰", "珀洛伊戴着蒙空，在拳台中央静静站了一会儿，深吸一口气才拜了三次", "前排的孩子喊着“高个子姐姐！”珀洛伊没回头，嘴角却微微上扬", "珀洛伊赶在曲子结束前跳完，静静等着最后一拍"], "fah": ["珐绕台快得银发都飞了起来，每一边的围绳都啪地拍了一下", "珐跳起伏虎的舞步，刺着虎纹的右臂刚好对着观众", "拜完后，珐小声说：“奶奶，你要看着哦。”声音小得几乎听不见", "珐整首曲子都一脸没兴趣的样子，却一拍都没错", "曲子中途，珐瞥了对手一眼，挑起一边眉毛，全场都沸腾了", "珐自己戴上蒙空，谁都不让帮忙，一系好就扬起下巴"], "alicia": ["艾丽西亚跳得像站在演唱会舞台上那样优雅，可每个动作都完全照着古法", "粉丝们一齐举起荧光棒。艾丽西亚没有回头，静静地用心拜了三次", "艾丽西亚用舞者的步伐绕完台，对自己低声说：“Focus.”"], "baibua": ["拜布以兰纳的方式缓缓起舞，指尖柔软得像在跳指甲舞", "拜布拜完后，双手合十停了很久，像在祈求家人平安", "拜布整首曲子都低着头。最后抬起头时，那双平静的眼睛让对手移开了视线"], "tabtim": ["塔婷以呵叻的方式全力起舞，腿一抬高，观众就欢呼起来", "塔婷拜完后，拍了一下台面，像跟老朋友打招呼", "塔婷整首曲子都笑容满面，可曲子一停，立刻换上斗士的脸"], "chaba": ["查芭静静绕台，步子又小又快，像走在船甲板上的人", "查芭只跳必要的动作，比曲子早结束，静静等着", "查芭拜完后，朝南方看了一眼，像把心意送回家乡"]},WAI_W2G=["选手绕过拳台四边，在每个角碰一下围绳，再跪在拳台中央", "缓慢而用心的舞。观众的声音渐渐变小，只剩下双簧管"],WAI_OWN={"kati": ["对手比我高好多……不错，我就喜欢仰着头打！", "爷爷，你要看着哦。你教的舞步，我会全部跳完", "他绍的舞步，我练到拳馆的台上都留下脚印了。今天要拿出成果！", "昨天周六班的孩子们给我做了加油牌，虽然把我的名字写错了，哈哈", "经理，要是我跳错了……不可以笑我哦", "心跳得好快……不过是想打拳的那种快，不是害怕哦"], "mali": ["先笑一个。再紧张也要笑～……对吧？", "妈妈在看直播吗～最后一个动作我会挥手的！", "跳完的话，茉莉的心跳就会慢下来……会吧～", "猜也教我们，先跳得漂亮，再踢得疼～", "这套动作茉莉在镜子前练了一百遍，今天一定完美～", "今天观众好多～数都数不完。赢了的话茉莉要一个一个挥手！"], "rin": ["拜师舞不只是仪式，它是在整理专注力……我准备好了", "我会一边跳，一边观察对手的站姿。……师傅，可以吧", "每次跳完，我的脉搏都会从112降到88，很有意思", "要是大家加油得太大声……我可能会忍不住笑出来。请不要记录下来", "……跳舞的时候，什么都不用想。我喜欢这一点", "舞步的顺序写在笔记里，不过今天不用看了"], "ploy": ["师傅说过，要赢别人，先赢自己的心", "这个对手喜欢内围……好，我的膝盖正等在那里", "妈妈泡好了乌龙茶在家等着……我的舞一直都是献给她的", "在黄金虎拳馆的时候，我是为拳馆而拜……今天，我为自己拜", "膝盖没事。全部都能跳，不用担心", "拳馆的孩子来了好多……我要跳得像个榜样"], "fah": ["珐要跳一支让观众忘不掉的舞，给我看好了！", "珐才没紧张！只是……手有点冰而已", "昨晚珐画了大概第50只老虎……长得跟对手一模一样，嘻嘻", "看仔细了。能把虎步跳成这样的，只有珐", "你……在比赛结束前就待在这个角落，哪儿都别去", "跳舞的时候就算打雷……也别担心，珐没事"], "alicia": ["Stage is stage。演唱会也好拳台也好，每个动作我都会做到完美", "尖竹汶卖山竹的阿姨说，我的拳头比舞更有分量……今天两样都让你看看", "没有镜头，没有剧本……just me。真好"], "baibua": ["我会照兰纳的方式慢慢跳……这样心会静下来", "拜布不太会说话……所以用舞来告诉大家", "这套是我5岁时爸爸教的。爸爸膝盖不好了，所以拜布替他跳"], "tabtim": ["要用呵叻的方式跳！爸爸一次都没来看过，不过塔婷每次都会跳", "塔婷腿长，这套比两个哥哥跳得都好看，别说出去哦", "这个拳台塔婷偷偷量过，刚好11步！"], "chaba": ["……跳。然后打", "查不喜欢说话……但喜欢打", "今天台上的风像海风，不错"]},WAI_W4={"kati": ["去吧，我就一直站在这个角落", "热血可以，但拳头别放下来，记住了", "观众爱看往前压的泰拳。你就是为这种拳台而生的", "深吸一口气，从1数到3，再冲出去", "赢了的话，别忘了讲给周六班的孩子们听", "你的拳很好，但要用在对的地方。这是你爷爷说的"], "mali": ["笑没关系，挨打的时候可别笑", "你的腿是武器，别在第1回合就用光", "妈妈在看呢。打得像刚才的舞一样漂亮", "你的猜也步法，台上没人跟得上", "爱怎么笑都行，但眼睛别离开对手", "对手喜欢直来直往，用你的步法让她整晚挥空"], "rin": ["数据都在脑子里了，剩下的是心", "别想太多，偶尔也信一信自己", "就算没了眼镜，角落里还有个眼神好的师傅", "统计不会替你打，但它站在你这边", "计划乱了就相信直觉。我相信你", "用你自己量过的节奏呼吸，去吧"], "ploy": ["珀洛伊，别什么都一个人扛。今晚只管打个痛快", "膝盖是真的好了。但只要有一点不对劲，马上给角落打手势", "你教了拳馆的孩子一整年，今天让他们看看姐姐的样子", "慢，但要沉，像你自己那样。去吧", "不用再向谁证明什么了，为自己打吧"], "fah": ["嘴厉害没事，但别忘了把拳头举起来", "奶奶不是说老虎是守护的意思吗？那就别放下防守，记住了", "这个拳台是你自己选的，打出配得上它的样子", "别一敲钟就扑上去，让她先来", "你不是一个人在打，整间拳馆都在后面。去吧"], "alicia": ["没有镜头，也没有脑子里的粉丝，只有眼前的对手", "你每天练6个小时，就为了这一晚。去吧", "去让那些说你不会打的人闭嘴"], "baibua": ["心要静得像莲花池，拳头要利", "不用说话，让拳头去说", "家人在看着，让他们放心"], "tabtim": ["你的长腿就是武器，全用上", "开朗是好事，但一个回合都别大意", "使劲踢，让哥哥们亲眼看看"], "chaba": ["海浪是有节奏地来的，你的拳头也一样", "话少可以，出手别少", "风向会变，好船不会沉。去吧"]},WAI_ASK={"kati": ["……上台前，可以跟我说点什么吗？", "经理～可以握一下手吗？然后说点什么～", "我准备好了……不过在那之前，想听听经理的声音"], "mali": ["经理～说点让茉莉燃起来的话嘛", "茉莉心跳好快～说点什么嘛", "走之前……给茉莉一句打气的话～"], "rin": ["……上台前，有什么话要对我说吗？", "数据都齐了，只差……你的话", "说什么都行，我会记住"], "ploy": ["……想说就说吧，我在听", "经理，有什么要交给我的吗？", "上台前……让我听听你的声音"], "fah": ["有、有话要说就快说啊！", "你……打算什么都不说吗？", "珐才不稀罕加油呢！……不过你要说就说吧"]};
/* v1.91.230 (Man): she talks about what is actually happening — a rematch, a big final, her debut, a losing or winning run, the rival camp, years in */
const WAI_CTX={"kati": {"rev": ["{O}……上次我输了，但每一拳我都记得", "这次我不会一敲钟就冲进去对拼……也许会冲一点点"], "final": ["这么大的比赛，跳完舞腿都在抖……不过手可没抖！", "周六班的孩子们说，我赢了他们就多跑操场3圈。非赢不可！"], "debut": ["第一次以诗里猜的名义出赛……心跳大声得连自己都听得见", "拜师舞明明练了一百遍，为什么真正上台就觉得比平时快呢"], "lose2": ["连输两场……我才没哭，是在生自己的气", "今天我要用自己喜欢的方式打，不再想输赢了"], "hot": ["{W}连胜！……别让我太得意哦", "大家开始记得我的名字了。今天市场的阿姨也来加油！"], "rival": ["又是黄金虎拳馆……我不喜欢他们那辆金光闪闪的车，吵死了", "大拳馆也就是大一点的拳馆，拳头还是拳头"], "vet": ["以前是抖着跳完的，现在每个观众的脸我都看得见", "拳馆的新后辈们在看……我也得当个好前辈"]}, "mali": {"rev": ["{O}，又是你呀～上次害茉莉笑不出来，这次要让茉莉笑哦～", "茉莉把输掉的录像看了10遍……虽然哭了2次，不过她怎么冲进来的茉莉记住啦～"], "final": ["好大的比赛～茉莉笑到脸都僵了，才没有紧张哦……就一点点", "拿到这次奖金，茉莉的椰香饼摊就更近一步啦～"], "debut": ["第一次在这里比赛～茉莉要用让大家第一天就记住的笑容上场！", "腿超级轻～太好了，步法会变快"], "lose2": ["第2场了啊……茉莉先笑着，不然大家会担心", "没事～昨晚哭过了，今天没有眼泪了，只剩下踢腿！"], "hot": ["{W}连胜啦～粉丝开始找茉莉签名了，可是茉莉的字不好看……", "最近腿的状态超好～轻得好像要飘起来"], "rival": ["那间拳馆好有钱哦～可是步法用钱买不到的", "他们有5个教练呢～茉莉有丹师傅一个就够了"], "vet": ["还记得吗～第1年，茉莉在拳台中央跳错舞步。现在闭着眼都会跳了", "拳馆的后辈们都叫茉莉“姐姐”～还没习惯呢"]}, "rin": {"rev": ["{O}……输的那场我分析了3遍，弱点在第3回合", "上次我太相信计划了，这次试着相信自己一点"], "final": ["决胜之战……计划准备了3套。可心里想用的，是还没写下来的第4套", "如果赢了……就让大家给我庆祝一次生日，只限今年"], "debut": ["第一次以这间拳馆的名义比赛……手比平常冷。不过数据上说这很正常", "我一直都在台边分析，今天自己站到了里面"], "lose2": ["2连败……样本太少，还不下任何结论", "昨晚我一次都没打开笔记，今天试试不想就打"], "hot": ["{W}连胜……数字漂亮得有点可怕了", "最近哪个计划都奏效……不是我一个人的功劳，是大家的"], "rival": ["黄金虎拳馆……以前我是替他们分析，今天轮到分析他们", "他们的数据比我们多，却从来没好好听过数据说的话"], "vet": ["第1年我什么都记录，现在我知道什么不用记了", "后辈们常想借我的笔记……我只借不丢脸的那几页"]}, "ploy": {"rev": ["{O}……那一膝没打中，我还记得。这次不会偏", "输了就是输了。我不是来复仇的，是来用正当的方式拿回来"], "final": ["这么大的拳台我站过很多次……但这次，是穿着自己选的拳馆的衣服", "拳馆的孩子都来加油了，不能让他们空手回去"], "debut": ["第一次以诗里猜的名义出赛……真奇怪，我以前一直站在对面", "这个颜色的护臂带还没习惯……不过绑上之后，心里比以前轻多了"], "lose2": ["2场啊……不用安慰我，给我一个能重来的拳台就好", "我有个毛病，一输就全往自己身上扛……这次分一点给你吧"], "hot": ["{W}连胜……孩子们在拳馆里到处学我的膝法玩", "状态好的时候才更要小心。最有自信的那天，最容易倒下"], "rival": ["黄金虎拳馆……那里每个角落我都知道，包括他们藏起来的", "前队长对上老东家……观众想看戏吧，可我只会给他们看泰拳"], "vet": ["来诗里猜好几年了……早就不觉得自己是新人了", "后辈们跟着我凌晨5点起床……我发誓，没人逼他们"]}, "fah": {"rev": ["{O}……才不记得你的脸呢！……只是每一拳都记得而已", "上次珐太冲动了，这次要当埋伏着等的老虎"], "final": ["大比赛不过就这样，珐才不紧张！……手怎么又冰了啦", "要是赢了……就给你画一只特别的老虎，只限今天"], "debut": ["第一次以这间拳馆的名义出赛……珐以前从来没有能回去的拳馆", "哼，观众还不认识珐吧，打完就认识了"], "lose2": ["2连败……大家在想什么珐都知道，可珐哪儿都不去！", "你……就算珐又输了，也还会在这个角落吧"], "hot": ["{W}连胜！就说这只老虎不是普通的老虎吧！", "最近有人想跟珐的虎纹合照……才不高兴呢！只是站着给他们拍而已"], "rival": ["装模作样的有钱拳馆……珐要一口把那辆金车咬到失色", "他们什么都有，可没有像珐这样等珐回去的拳馆"], "vet": ["以前打拳是因为没地方去……现在是因为有地方回", "后辈说珐好可怕……才不可怕！只是用虎派的方法教而已！"]}};
/* v1.91.235 (Man): title fights get the full wai khru too — belt/Death Match finals, belt defences, province belts on regional trips */
function waiBig(b){return !!((b.dm&&G.dm&&!G.dm.done&&G.dm.r===2)||(b.quest&&b.quest.q==="belt"&&b.quest.defend)||(b.region&&b.region.dest&&!b.region.local&&!b.region.series));}
/* v1.91.374 (Man): "Kati should call her พี่พลอย" — how one girl names another, from the character bible ages.
   Younger → "พี่"+name, except: Kati and Fah are rivals (plain names both ways), everyone calls ใบบัว plainly, Alicia calls Rin plainly (one year apart), Thapthim = Ploy's age. NPCs keep their own name. */
const CALL_AGE={mali:20,prod_B:20,kati:21,fah:22,baibua:22,alicia:23,rin:24,ploy:26,tabtim:26,chaba:27,pailin:31};
const CALL_PLAIN=new Set(["kati>fah","fah>kati","alicia>rin","tabtim>ploy","ploy>tabtim"]);
function callName(me,op){const nm=op&&op.name||"",a=CALL_AGE[me],b=op&&CALL_AGE[op.id];if(a==null||b==null||b<=a||op.id==="baibua"||CALL_PLAIN.has(me+">"+op.id))return nm;return "姐"+nm;}
function waiCtx(me,op,b){const C=WAI_CTX[me.id];if(!C||!op)return null;const r=me.rec||{},n=(r.w||0)+(r.l||0)+(r.d||0),fm=me.form||[],hard=[],soft=[];
  if((G.losses||[]).some(x=>x.a===me.id&&x.b===op.id))hard.push("rev");const pv=!!(b.region&&b.region.dest&&!b.region.local&&!b.region.series);/* v1.91.620: sixteen provincial belts are not sixteen finals — the big-fight line is one of several there, only the regional cup keeps it every time */if(b.tier==="final"||b.tier==="semi"||(waiBig(b)&&!pv)||(b.region&&b.region.series))hard.push("final");else if(pv)soft.push("final");if(!n)hard.push("debut");if(fm[0]==="L"&&fm[1]==="L")hard.push("lose2");
  if((me.wst||0)>=3)soft.push("hot");if(op.camp==="rival")soft.push("rival");if((G.season||1)>=4)soft.push("vet");
  const k=hard[0]||(soft.length&&Math.random()<.6?soft[Math.floor(Math.random()*soft.length)]:null);b.ctx=hard[0]||(k==="final"?k:null);if(!k||!C[k])return null;
  return vary("ctx_"+k+"_"+me.id,C[k]).replace("{O}",callName(me.id,op)).replace("{W}",String(me.wst||0));}
/* v1.91.231: the right words for the moment — a rematch, a slump, a final, a debut */
const WAI_CHEER_CTX={"kati": {"rev": ["这次你已经知道她的招了，剩下的就是相信自己", "……好！这次绝对不会再吃同一拳！", 1], "lose2": ["那2场决定不了你是谁，这一场才决定", "……好。这一场，我要让大家看到真正的我", 1], "final": ["不管比赛多大，就像每天在拳馆那样打", "像每天那样……好！这个我最会了", 1], "debut": ["不用当最强的，当最开心的那个就行", "最开心的……那我一定做得到！", 1]}, "mali": {"rev": ["这次不用再笑着硬撑了，打到痛快为止", "……说得对～茉莉要打到痛快为止！", 1], "lose2": ["哭也行，笑也行，可你的腿是全馆最快的", "……嘻嘻，茉莉的腿真的没输过谁呢～", 1], "final": ["拳台大＝你的步法有更多地方可以跑", "对耶～这么大的话，茉莉可以跳一整晚！", 1], "debut": ["观众会永远记得你的第一个笑容", "那茉莉要笑得最漂亮～", 1]}, "rin": {"rev": ["你已经不是那时输掉的你了，数据也不一样了", "……没错。变数变了，结果也应该会变", 1], "lose2": ["我看的不是数字，是你。你还行的", "……这句话没有单位。不过，我相信", 1], "final": ["用哪个计划都行，我相信你在台上选的那个", "……谢谢。那第4套就不用写了", 1], "debut": ["台边和台上只差一步，跨过去吧", "……一步。好，我跨过去了", 1]}, "ploy": {"rev": ["今晚不用证明什么，让膝盖去说吧", "……知道了。今晚让膝盖去说", 1], "lose2": ["你扛着的东西分一半给我，然后去打吧", "……谢谢。身子真的变轻了", 1], "final": ["这间拳馆的衣服是你自己选的，让它变得有意义吧", "……我会配得上它的，不让任何人后悔", 1], "debut": ["欢迎来到拳台的这一边", "……哼，谢啦。这一边比想象中暖和嘛", 1]}, "fah": {"rev": ["埋伏着的老虎，不会失手第二次", "……对。这次珐绝对不会失手！", 1], "lose2": ["不管输几场，都会在这个角落", "谁、谁问你了！……不过你给珐记住，说到就要做到", 1], "final": ["手冷也没事，打起来马上就热了", "……哼，这辈子就让你说对一次好了", 1], "debut": ["欢迎回家，老虎", "……才没有感动呢！……只是眼睛进灰尘了", 1]}};
Object.assign(WAI_ASK,{"alicia": ["Manager…… say something. Anything. 我在听", "上台前…… give me one line，一句话就好"], "baibua": ["经理……上台前，想听听你的声音", "跟拜布说一句话吧……这样心就会静下来"], "tabtim": ["经理！说点让塔婷燃起来的话！", "上台前……来一句让人有劲的话嘛"], "chaba": ["……说点什么", "我准备好了……就差你的话"]});
function cheerFor(me,b){const L=cheerLines(me),X=b.ctx&&(WAI_CHEER_CTX[me.id]||{})[b.ctx];if(!X)return L;const rest=L.filter(x=>!x[2]).slice(0,2);const out=[X,...rest];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function waiKhruScene(b){const me=G.F[b.a],first=!(G.flags&&G.flags.waiSeen);const away=!!(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs);
  const own=waiCtx(me,G.F[b.b],b)||vary("own_"+me.id,WAI_OWN[me.id]||["请先让我跳拜师舞"]);
  const ram=full=>ramChoices(me).map(k=>{const r=RAM[k];return {t:(r.own?"★ 专属舞步 · ":"")+`舞步：${r.name} — ${r.hint}`,fx:()=>{b.wai=k;me.waiN=(me.waiN||0)+1;ramNewCheck(me);if(WAI_MORP[k])me.morale=Math.min(100,me.morale+WAI_MORP[k]);if(WAI_SCOUT.includes(k)){G.scoutAbs=G.scoutAbs||{};G.scoutAbs[b.b]=gameWeek(G);}},then:full&&r.nar?[{n:"nar",t:r.nar}]:undefined};});
  const ask={n:me.id,f:"happy",l:"fight",t:WAI_ASK[me.id]?vary("ask_"+me.id,WAI_ASK[me.id]):"可以跟我说点什么吗？"};
  const cheer=cheerFor(me,b).map(([t,rep,best])=>({t,fx:()=>{me.morale=Math.min(100,me.morale+(best?8:3));b.cheer=best?2:1;},then:[{n:me.id,f:best?"flustered":"happy",l:"fight",t:rep}]}));
  if(reFoe(b))return [{n:me.id,f:"happy",l:"fight",t:own,choice:ram(false)},{...ask,choice:cheer}];
  /* v1.91.561 (Man, 27 Dec: "shorten the wai khru before the first fight"): a new camp's very first bout keeps the ritual in three lines and one choice — what to say to her.
     The dance is the first one she carries, with its usual effect; choosing dances comes with the next full wai khru */
  if(b.first&&first&&!away){const k=(ramChoices(me)[0])||"";if(k)ram(false)[0].fx();
    return [{n:"nar",t:`双簧管响起，${me.name}戴上蒙空，三次跪拜，在擂台中央跳起拜师舞`},
      {n:"coach",t:"拜师舞，是比赛前感谢师父和父母的仪式"},
      {n:me.id,f:"happy",l:"fight",t:own,choice:cheer}];}
  return [{n:"nar",t:vary("wai1",WAI_W1)},
    ...(first&&!away?[{n:"coach",t:"拜师舞是追念师傅、父母和神圣之物的仪式。选手先绕台一圈“封台”，然后起舞"}]:[]),
    {n:"nar",t:vary("wai2_"+me.id,WAI_W2[me.id]||[`${me.name}头戴蒙空，上臂系好护臂带，在拳台中央叩拜三次`,...WAI_W2G])},
    {n:me.id,f:"happy",l:"fight",t:own},
    {choice:ram(true)},
    ...(away?[{n:"nar",t:"舞跳完了。丹师傅在休假，由你为她摘下头上的蒙空"}]:[{n:"nar",t:vary("wai3",WAI_W3)},
    {n:"coach",t:vary("wai4_"+me.id,WAI_W4[me.id]||["去吧，我就一直站在这个角落"])}]),
    ask,{choice:cheer}];}
const CHEER={"kati": [["猜爷爷在看着呢，打一场让他骄傲的", "……好！我要打到让天上的爷爷都听得见欢呼声！", 1], ["赢了就去吃泰式烤肉火锅", "哈哈，说好了哦！我会点很多的", 0], ["冷静，照计划来", "嗯……照计划，照计划", 0], ["你的他绍舞步，对手肯定没见过", "对吧！那第1回合就让她开开眼！", 1], ["周六班的孩子们带着加油牌来了", "真的吗！……这次我的名字写对了吧", 0], ["就在这个角落，哪儿都不去", "……我知道。我也哪儿都不去", 0]], "mali": [["让全场见识一下你的腿！", "包在茉莉身上～今晚要踢出最响的一脚！", 1], ["妈妈一定很骄傲", "……谢谢。茉莉才不会在比赛前哭呢", 0], ["别大意", "知道啦～", 0], ["你的猜也舞步，这个拳台上没人跳得来", "真的吗～？那茉莉要踢得跟跳舞一样漂亮！", 1], ["赢了的话，有一大盘椰香饼等着", "哇～说得茉莉都饿了，快点赢吧～", 0], ["就是这个笑容，对手肯定会慌", "嘻嘻，茉莉要笑到她分心为止～", 0]], "rin": [["相信你自己分析的数据", "……好。都在脑子里了，接下来只要执行", 1], ["加油，琳！", "谢谢……我会加油的", 0], ["去享受它吧", "享受……我试试", 0], ["相信你，没有数字也知道", "……没有数据能支持这句话。不过，我会记住", 1], ["今晚和那个第2回合不一样", "……是。那时我倒下了，这次我会站到最后", 0], ["回来以后，讲讲你的统计吧", "收到。每一拳的数据我都会带回来", 0]], "ploy": [["今晚什么都不用扛，打得开心就好", "……谢谢。那今晚我就为自己打", 1], ["拳馆的孩子们都等着给你加油", "我知道……不会让他们失望的", 0], ["小心膝盖", "别担心，我的膝盖我最清楚", 0], ["赢了就回去喝妈妈泡的茶吧", "……好。妈妈一定多泡了", 1], ["你的膝盖，今晚没人接得住", "……你都这么说了，那就只能做到了", 0], ["高个子姐姐，上啊！", "……这名字谁告诉你的，等下我会查出来", 0]], "fah": [["上啊，诗里猜拳馆的老虎！", "哼！不用你说珐也知道，给我看好了！", 1], ["今晚是你自己选的，爱怎么打就怎么打", "……不用你说珐也知道。珐的每一场都是自己选的！", 1], ["冷静，别冲过头", "才没有冲动！……不过珐会注意啦", 0], ["哪儿都不去，就在这里等你", "谁、谁问你了！……不过，那就好", 0], ["今天手臂上的老虎，表情比平常还凶", "哼，那当然，它知道今天非赢不可", 0], ["赢了就去吃东北香肠", "10条！你请客！", 0]], "alicia": [["You got this, princess.", "……Don't call me that. 不过…… thank you", 1], ["没有镜头了，照你想打的方式打", "…I'm a fighter. I choose.", 1], ["敏和乐队的大家都在看", "我知道，我会带个好故事回去", 0]], "baibua": [["拜布做得到的", "……好。拜布会做到的", 1], ["你的家，谁都抢不走", "……谢谢。拜布会自己去打", 1], ["赢了就去做个按摩吧", "嘻嘻……拜布来帮你按摩", 0]], "tabtim": [["踢到全场都听得见！", "包在我身上！塔婷要踢个痛快！", 1], ["爸爸一定在看", "……真的在看吗？那塔婷就使劲踢吧", 1], ["赢了就用青木瓜沙拉庆祝", "要用大石臼做哦！", 0]], "chaba": [["上吧，台风之拳", "……走", 1], ["哥哥在给你加油", "……我知道。我会赢", 1], ["赢了就去吃南部鱼肠咖喱", "好吃的那家。说定了", 0]]};
/* v1.91.226: three lines per fight from each fighter's pool, always one best */
function cheerLines(f){const P=CHEER[f.id];if(!P)return [["你做得到的！","好！",1],["照计划来","收到",0],["别受伤"," ",0]];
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
function hotStreakLine(f){if(!f||f.camp!=="player")return "";const w=f.wst||0;if(hotForm(f)){const T=hotTitle(f);return `<p class="meta hotl">🔥 称号 <b>${esc(T.name)}</b> · 连胜 ${w} 场 · ${esc(T.desc)} · 输了或平局，称号就会消失</p>`;}
  return w>=2?`<p class="meta hotl">连胜 ${w} 场 · 再赢 ${HOT_AT-w} 场就能得到称号</p>`:"";}
/* v1.91.514 (Man: "show the style clearly, with a ? saying it changes with how the player levels skills"): a coloured style badge, a help sheet,
   and for the main heroines each school line's points → the style it gives, and how many more points switch to it.
   Points = skill ranks in that line + 1 for each of its skills carried into the ring (same count fightStyle uses); a tie keeps the home line. */
function styleLines(f){if(!HOME_STYLE[f.id])return null;const sc=lineScores(f),h=HOME_LINE[f.id],L=heroLine(f),nm=SK_LINES[f.id]||SK_LINES[REQ_ALIAS[f.id]]||["流派1","流派2","流派3"];
  return [0,1,2,3,4,5].filter(i=>sc[i]>=0).map(i=>{const x=i>2,need=i===L?0:x?Math.max(sc[i]?0:1,Math.max(sc[0],sc[1],sc[2])-sc[i]):Math.max(0,...[0,1,2].filter(j=>j!==i).map(j=>sc[j]+(j===h||(i!==h&&j<i)?1:0)-sc[i]));
    return {i,name:skShort(x?SK_SHARED[i-3]:nm[i]),pts:sc[i],st:lineStyle(f,i),cur:i===L,home:i===h,own:lineStyle(f,i)===ownOf(f.id),need,x};});}
const styNeed=x=>x.cur?"使用中":x.need?`还差 ${x.need} 点`:"可以直接切换";
const styAt=(f,li)=>(styleLines(f)||[]).find(x=>x.i===li);
function styleBadge(f,q){const st=fightStyle(f);return `<span class="stybadge st-${st}" title="比赛风格">${FSTYLE[st]}</span>${q?`<button class="gq" data-act="stylehelp" data-id="${f.id}" aria-label="怎么改变风格">?</button>`:""}`;}
function styleLinesHTML(f){const L=styleLines(f);if(!L)return "";const mx=Math.max(1,...L.map(x=>x.pts));
  return `<div class="stylines">${L.map(x=>`<div class="styl${x.cur?" cur":""}"><span class="styln">${esc(x.name)}${x.own?" <small>（本色）</small>":""}</span><span class="stylb"><i style="width:${Math.round(x.pts/mx*100)}%"></i><b>${x.pts}</b></span><span class="stybadge sm st-${x.st}">${FSTYLE[x.st]}</span><small class="styln2">${styNeed(x)}</small></div>`).join("")}</div>`;}
/* v1.91.517 (Man: "? should open a small pop-up: where the style comes from, what it does, who it beats and loses to, and a button to the full guide") */
function styleHelpHTML(id){const f=G.F[id];if(!f)return "";const st=fightStyle(f),L=styleLines(f),bd=k=>`<span class="stybadge sm st-${k}">${FSTYLE[k]}</span>`,win=FSTYLE_BEATS[st]||[],lose=Object.keys(FSTYLE_BEATS).filter(k=>FSTYLE_BEATS[k].includes(st));
  return `<h2>${styleBadge(f)} ${esc(f.name)}</h2>
   <p>${L?`五种风格都能培养，由加点的技能线决定`:f.camp==="player"?"风格由<b>最强的武器</b>决定":"固有风格，不会改变"}</p>
   ${L?`<div class="ownb"><b><i class="q-own">本色</i> ${bd(ownOf(f.id))}${OWN_FX[f.id]?` ${OWN_FX[f.id].n}`:""}</b><small>${OWN_FX[f.id]?`${OWN_FX[f.id].d} · `:""}潜在力量 +${Math.round((STY_OWN-1)*100)}%</small></div>`:""}
   <div class="shw"><span>克制</span><i>${win.map(bd).join("")}</i><small>更容易打中</small><span>被克</span><i>${lose.map(bd).join("")}</i><small>更容易被打中</small></div>
   ${L?`<div class="shl"><b>想改变风格</b>${L.filter(x=>!x.cur).map(x=>`<span>${esc(x.name)} ${styNeed(x)} ${bd(x.st)}</span>`).join("")}</div>`:""}
   <button class="btn shg" data-act="guide" data-v="style">看完整指南</button>`;}
/* v1.91.514 (Man: "mostly just the style badge; details only in the ? sheet, and the ? only on the profile") */
function styleCardHTML(f){return `<div class="stycard"><span class="meta">比赛风格</span> ${styleBadge(f)}</div>`;}
function preCompare(me,op,b){const R=oppRead(op),v=verdictOf(adviseCached(me.id,op.id,b.rounds||3).bestRate,me,op);
  /* v1.91.10 (Man): regional opponents show their real strength — ring craft (vet) on top of the 20 stat ceiling, the part past 20 in gold.
     Main-game NPCs stay as before: your own skill edge is hidden there too, so adding only theirs would mislead */
  const oX=(op.rg||op.nl||op.camp==="region")?(op.vet||0):0;
  const rows=CMP_ROWS.map(([n,g],i)=>{const x=g(me.a),y=R.v[i];return R.lv===2?{n,x,y:y+oX}:{n,x,lo:y[0]+oX,hi:y[1]+oX};});
  const S=Math.max(20,...rows.map(r=>Math.ceil(Math.max(r.x,r.y!=null?r.y:r.hi))));
  const bar=(cls,val,on)=>`<i class="pb ${cls}${val>20.05?" ov":""}" style="--v:${on?clamp(val/S*100,0,100):0}%;--g:${clamp(20/Math.max(val,.1)*100,0,100)}%"></i>`;
  const note=R.lv===0?"还没看录像 · 根据名气的粗略估计":R.lv===1?(R.k==="tape"?`录像是 ${R.ago} 周前的旧资料 · 再看一次可得详细数值`:`来自上次比赛：${R.ago} 周前的资料 · 可能已经变了`):R.ago>=3?`来自录像，${R.ago} 周前 · 可能变强了`:"";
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
  return `<div class="rban" style="animation-delay:-${Math.round(el)}ms" aria-hidden="true">${r.last?`<small>决胜回合</small>`:""}<b>第${r.n}回合 </b><i>开打！</i></div>`;}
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
     ${P?`<p class="quote">“${esc(P.line)}”</p>`:""}${h2hText(op)?`<p class="meta goldt center">${h2hText(op)}</p>`:""}${op.id==="ploy"&&(op.aura||0)>=.1&&(op.rec?.l||0)===0?`<p class="meta redt center">👑 不败天才 · 今年还没人打倒过她，她比谁都会读比赛</p>`:""}
     <div class="prebox"><div><small>计划</small><b>${PLANS[U.plan].name}</b></div><div><small>目标</small><b>${TGT[U.tac.target]}</b></div><div><small>状态</small><b class="num">${c}</b></div></div><p class="meta center pl-plan"><b>${PLANS[U.plan].name}</b>: ${esc(PLANS[U.plan].desc)}<br><b>${TGT[U.tac.target]}</b>: ${PL_TGT[U.tac.target]||""}</p>
     ${me.fatigue>25?`<p class="meta center warnt">疲劳 ${Math.round(me.fatigue)} · 上台时体力 ${Math.round(clamp(100-me.fatigue*.4,40,100))}%，而且比平常更快没力</p>`:""}
     ${preCompare(me,op,b)}
     <p class="meta center">${typeof rgfPre==="function"?rgfPre(b):""}${peakForm(me)?"<b class=\"goldt\">✨ 巅峰状态</b> · ":""}${me.prepBonus?"计划练习完成 · ":""}${me.injury?"受伤了！ · ":""}${b.dm?"已在赛前定好计划 ✓":(G&&G.casual?"可以在赛前到训练画面更改计划":"下次可在比赛日之前到 比赛 ▸ 比赛计划 安排")}</p>
     ${(()=>{const nl=b.region&&b.region.nlfinal;if(!nl||typeof RG_FPREP==="undefined")return "";/* v1.91.72 (Man): the underground bouts add three ways to meet the other martial arts, picked per bout */
       return `<div class="fprep3"><h4>应对开放规则 · 选1项</h4>${Object.entries(RG_FPREP).map(([k,P])=>`<button class="btn ${b.gprep===k?"gold":""}" data-act="rgfp" data-v="${k}" aria-pressed="${b.gprep===k}"><b>${esc(P.n)}</b><small>${esc(P.d)}</small></button>`).join("")}</div>`;})()}
     <div class="ctrl">${me.injury?`<button class="btn" data-act="withdraw">弃权</button>`:""}${b.region&&b.region.nlfinal?`<button class="btn" data-act="rgfswap">换选手</button>`:""}<button class="btn primary big" data-act="fstart" ${b.region&&b.region.nlfinal&&!b.gprep?"disabled":""}>${b.region&&b.region.nlfinal&&!b.gprep?"请先选择对策":"开打！ ▸"}</button></div></div>`;}
  else{const cap=U.caption;
    const xfx=typeof xmasWear==="function"&&[G.F[U.b.a],G.F[U.b.b]].some(x=>xmasWear(x)); /* v1.91.288: snow + fireworks over the ring when a Santa outfit is in the fight */
    mid=`<div class="stagewrap px${F&&!F.over&&hpA<=25?" lowhp":""}${xfx?" xmasfx":""}"${xfx?` style="--xt:-${(performance.now()/1000%12).toFixed(2)}s"`:""}><canvas id="fstage" width="960" height="540" aria-label="拳台"></canvas>${roundBanner(U,F)}
      ${F.round&&U.stage!=="playing"?`<div class="rnd">回合 ${F.round}/${F.rounds}</div>`:""}
      ${U.stage==="done"&&U.bubble?`<div class="obub ${U.F.result.win==="B"?"taunt":"sulk"}" role="note"><b>${esc(U.F.B.name)}</b>${esc(U.bubble)}</div>`:""}
      ${U.stage==="corner"?"":`<div class="caption ov ${cap?cap.side:""} ${cap&&cap.heat?"heat"+cap.heat:""}${capTwo(cap)}" aria-live="polite">${cap?esc(capShort(cap.text)):"…"}</div>`}</div>
     ${U.cutin?(U.cutin.fin&&typeof finCutHTML==="function"?finCutHTML(U.cutin):U.cutin.skill?`<div class="cutin sk ${U.cutin.kind} ${U.cutin.side}" aria-live="assertive" style="animation-delay:-${Math.max(0,Math.round(performance.now()-(U.cutin.t||0)))}ms"><div class="cut-band">${cutPic(U.cutin.id)}</div><b>${esc(U.cutin.skill)}</b><span>${esc(U.cutin.name)} · ${U.cutin.kind==="atk"?`${WNAME[U.cutin.w]}短时间内更准更狠`:U.cutin.kind==="def"?"短时间内闪避和反击上升":"体力恢复"}</span></div>`:`<div class="cutin ${U.cutin.side}" aria-live="assertive" style="animation-delay:-${Math.max(0,Math.round(performance.now()-(U.cutin.t||0)))}ms"><div class="cut-band">${cutPic(U.cutin.id)}</div><b>爆气模式！</b><span>${esc(U.cutin.name)} 杀红了眼 · 反击更重，更容易暴击</span></div>`):""}
     ${U.stage==="corner"?"":liveStats()}`;
    // v1.21: one compact row — speed, then the 3 carried skills
    if(U.stage==="playing")mid+=`<div class="fctl2">${autoOK(U)?'<div class="fsr">':""}<div class="seg sm">${[["1","x1"],["2","x2"],["3","x3"]].map(([v,t])=>`<button data-act="fspeed" data-v="${v}" aria-pressed="${String(UI.speed)===v}" aria-label="速度 ${t}">${t}</button>`).join("")}${flEndOk(U)?`<button class="flendb" data-act="flend" aria-label="直接结束比赛">结束</button>`:""}</div>${autoOK(U)?autoBtn(U)+"</div>":""}${U.tape?`<button class="btn sm" data-act="fskip">跳到回合结束 ▸</button><button class="btn sm ghost" data-act="tapeend">关闭录像</button>`:U.brawl?`<span class="meta skhint">在台边观战中 · 双方自己打</span>`:skillBarHTML()}</div>`; /* v1.89.3: speed and skills share one row right under the live stats again (as before v1.83 pinned them to the bottom) */
    if(U.stage==="corner")mid+=cornerHTML(F);
    if(U.stage==="talk")mid+=U.b.think?thinkHTML():brawlTalkHTML();
    if(U.tape&&/^t(pre|break|done)$/.test(U.stage))mid+=tapePanelHTML();
    if(U.stage==="done")mid+=U.brawl?brawlDoneHTML():resultHTML();
    if(U.stage!=="done"||U.brawl)mid+=`<details class="logd" ${UI.logOpen?"open":""} ontoggle="UI.logOpen=this.open"><summary>完整比赛记录</summary><div class="flog">${U.shown.map(l=>l.rd?`<div class="rd">${l.rd}</div>`:`<div class="${l.s}">${esc(l.t||"")}</div>`).join("")}</div></details>`;}
  const tw=UI.confirmTowel?`<div class="tconfirm" role="alertdialog"><div class="px">${UI.towelCoach?`<div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${esc(me.name)}伤得很重，血只剩 ${Math.max(1,Math.round(U.F.A.hp))}。再打下去被KO，就要休息好几周。要扔毛巾吗？</span></div>`:""}<h3>🏳️ 要扔毛巾认输吗？</h3><p>这场会立刻算输，但选手不会伤得更重（士气会下降）</p><div class="ctrl"><button class="btn" data-act="towelno">继续打</button><button class="btn primary" data-act="towelyes">认输</button></div></div></div>`:"";
  return `${tw}${fpopHTML()}<div class="fight pxscroll ${U.stage==="corner"?"incorner":U.stage==="done"?"isdone":U.stage==="pre"?"":"inring"}" data-sk="fight" role="dialog" aria-label="比赛"><div class="fight-in"><div class="fhead">${side(me,"a",hpA,stA)}<div class="vsmid"><b>${b.brawl?"在拳台上做个了断":b.region&&b.region.nlfinal?`地下比赛 · 第${NL_ORDER.indexOf(b.region.nlfinal)+1}场 `:(b.title||(b.tierName||TIER[b.tier].name))}</b>${U.F&&U.F.round&&U.stage==="playing"?(()=>{const s=Math.max(0,Math.round(180*(1-Math.min(U.F.ex||0,EX_PER_ROUND)/EX_PER_ROUND)));return `<span class="meta">回合 ${U.F.round}/${b.rounds}</span><span class="rclock num">${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}</span><i class="rcbar" style="--v:${Math.round(s/1.8)}%"></i>`;})():`<span class="meta">${b.rounds} 回合</span>`}</div>${side(op,"b",hpB,stB)}</div>${mid}</div></div>`;}
/* street fights and gang bouts have no judges, so no points either */
const ptStreet=F=>F.A.f.camp==="quest"||F.B.f.camp==="quest";
function liveStats(){const U=UI.fight,F=U.F;if(!F)return "";let la=0,lb=0;
  for(const e of U.shown){if(!e.ev)continue;const sd=sideOf(e,F);if(e.ev==="hit"||e.ev==="counter"){if(sd==="A")la++;else lb++;}}
  const ctl=la+lb?Math.round(la/(la+lb)*100):50;
  if(U.stage==="playing"&&!U.tape&&!U.brawl&&!ptStreet(F)){let i=U.shown.length-1;while(i>=0&&!U.shown[i].bell&&!U.shown[i].pt)i--;const p=(i>=0&&U.shown[i].pt)||[0,0],a=ptN(p[0]),b=ptN(p[1]),df=p[0]-p[1];
    const cA=F.cards.reduce((x,c)=>x+c[0],0),cB=F.cards.reduce((x,c)=>x+c[1],0),who=(df>.4?F.A.name:df<-.4?F.B.name:"").split(" ")[0],hint=(G.flags&&G.flags.ptN||0)<=3&&F.round===1;
    return `<div class="live px pts"><b class="num ptA">${a}</b><span class="ptm"><em>${who?(a===b?`${esc(who)}小幅领先`:`${esc(who)}领先这个回合`):"这个回合不分上下"}</em><span class="ctlbar" style="--v:${a+b?Math.round(a/(a+b)*100):50}%"><i></i></span></span><b class="num ptB">${b}</b>
      <small>${hint?"回合结束时得分高的一方赢下该回合，不KO也能赢":`${F.cards.length?`之前回合合计 ${cA}–${cB} · `:""}命中 ${la}–${lb} · 对手的腿 ${F.B.legs>25?"相当沉":F.B.legs>12?"开始沉了":"普通"}`}</small></div>`;}
  return `<div class="live px"><span>命中 <b class="num">${la}</b> – <b class="num">${lb}</b></span><span class="ctlbar" style="--v:${ctl}%"><i></i></span><span>掌控 <b class="num">${ctl}%</b></span><span>对手的腿 ${F.B.legs>25?"相当沉":F.B.legs>12?"开始沉了":"普通"}</span></div>`;}
// v1.10 corner: tiny care puzzle + pick an order, then confirm
const CARD_FACE={1.4:["star","完全恢复！"],1:["water","普通恢复"],.6:["thumb","还行"],"-0.3":["cramp","腿抽筋了！"]};
const careSum=C=>C.gain?`血量 ${C.gain.hp>=0?"+":""}${C.gain.hp} · ${C.gain.sta?`体力 ${C.gain.sta>0?"+":""}${C.gain.sta}`:C.q>0?"体力已经满了":"体力恢复不了"}`:"";
/* five cards: shown face up, flipped, shuffled around, then the player picks one */
function careCardHTML(A,C){const ph=C.phase;const msg=C.done?`${esc(CARD_FACE[String(C.q)][1])} · ${careSum(C)}`:ph==="show"?"记住卡牌…":ph==="pick"?"选1张卡":"洗牌中…";
  return `<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>${msg}</span></div>
  <div class="cshuf ${ph==="shuffle"?"spin":""}">${C.deck.map((q,k)=>{const F=CARD_FACE[String(q)],up=ph==="show"||C.done,mine=C.flip===k;
    return `<button class="cshc ${up?"up":""} ${mine?"picked":""} ${C.done&&!mine?"dim":""}" data-k="${k}" data-act="ccard" data-v="${k}" style="left:${C.pos[k]*20}%" ${ph!=="pick"||C.done?"disabled":""}><span class="cb">${PIX.cback}</span><span class="cf">${PIX[F[0]]}<small>${esc(F[1])}</small></span></button>`;}).join("")}</div></div>`;}
function cardSeq(C){const live=()=>UI.fight&&UI.fight.care===C;const q=s=>document.querySelector(s);
  setTimeout(()=>{if(!live())return;C.phase="hide";document.querySelectorAll(".cshc").forEach(e=>e.classList.remove("up"));const m=q(".care .need span");if(m)m.textContent="洗牌中…";AU.sfx("ui");
    setTimeout(()=>{if(!live())return;C.phase="shuffle";const box=q(".cshuf");if(box)box.classList.add("spin");let n=0;
      const swap=()=>{if(!live())return;if(n++>=6){C.phase="pick";render();return;}let a=Math.floor(Math.random()*5),b=(a+1+Math.floor(Math.random()*4))%5;
        const ka=C.pos.indexOf(a),kb=C.pos.indexOf(b);C.pos[ka]=b;C.pos[kb]=a;for(const k of [ka,kb]){const e=q(`.cshc[data-k="${k}"]`);if(e)e.style.left=(C.pos[k]*20)+"%";}AU.sfx("miss");setTimeout(swap,320);};swap();},500);},2300);}
/* oil massage, two steps: slide the bottle all the way to pour the boxing oil, then tap the button as fast as you can before time runs out */
function careOilHTML(A,C){const left=C.done?0:C.t0?Math.max(0,Math.ceil(C.secs-(performance.now()-C.t0)/1000)):C.secs;const pour=C.phase==="pour";
  return `<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>${C.done?`可以按摩 ${C.taps} 次 · ${careSum(C)}`:pour?"把瓶子往右拖，倒上泰拳油":"在时间到之前连按来按摩！"}</span><div class="cslots"><span class="cslot oilcombo"><b class="num">${C.taps}</b></span><span class="cslot oiltime"><b class="num">${left}</b><small>秒</small></span></div></div>
  ${pour?`<div class="oiltrack" data-oil="1"><span class="oilhint">▸ ▸ ▸</span><i class="oilend r">${PIX.water}</i><button class="oilknob" aria-label="拖动来倒泰拳油">${PIX.rub}</button></div>`
   :`<div class="carebtns one"><button class="oilrub ${C.done?"":"go"}" data-act="coil" ${C.done?"disabled":""}>${PIX.oilhand}<small>${C.done?`可以按摩 ${C.taps} 次`:"揉一揉！"}</small></button></div>`}</div>`;}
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
  const note=B.sta<40?"对手开始累了":A.sta<40?"我方体力不多了":A.rlanded<B.rlanded-2?"这回合挨了不少":B.legs>20?"对手的腿开始沉了":A.rage?"还在爆气模式中！":"";
  const slots=(C.need||[]).map((k,i)=>{const g=C.got[i];return `<span class="cslot ${g==null?"":g===k?"ok":"bad"}" title="${CARE[k].name}" aria-label="${i+1}. ${CARE[k].name}"><i class="cn">${i+1}</i>${PIX[k]}</span>`;}).join('<i class="arr">›</i>');
  /* v1.91.512 (Man: "I never read the score — I can't tell how"): one plain scoreboard — total, who leads and by how much, each round as a chip, punches landed this round */
  const tA=F.cards.reduce((x,k)=>x+k[0],0),tB=F.cards.reduce((x,k)=>x+k[1],0),dd=tA-tB,left=F.rounds-F.round;
  const lead=dd>0?`<b class="lead up">领先 ${dd} 分</b>`:dd<0?`<b class="lead dn">落后 ${-dd} 分</b>`:`<b class="lead ev">点数打平</b>`;
  const rcs=F.cards.map((k,i)=>`<span class="rc ${k[0]>k[1]?"w":k[0]<k[1]?"l":"d"}"><small>第${i+1}回合 </small>${k[0]}–${k[1]}</span>`).join("");
  /* v1.91.512 (Man): one slim line — round, score, lead; round-by-round folds away behind a tap */
  const score=`<div class="cscore"><div class="cst"><b class="crn">休息 第${F.round}回合 </b><b class="num big">${tA}<i>–</i>${tB}</b>${lead}${A.scN?`<span class="scchip" title="这场比赛生效的卡">🃏×${A.scN}</span>`:""}<button class="chip cardbtn" data-act="cshow" aria-expanded="${!!U.cshow}">${U.cshow?"收起 ▴":"各回合 ▾"}</button></div>
    ${U.cshow?`<div class="crds">${rcs}<span class="meta">${left>0?`还剩 ${left} 回合`:"最后回合结束"} · 本回合命中 ${A.rlanded}–${B.rlanded}</span></div>`:""}</div>`;
  return `<div class="corner px">${score}
   ${C.mode==="off"?"":C.auto===2?`<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>AUTO已处理 · ${autoGain(C)}</span></div></div>`:C.auto?`<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>${coachNm()}已处理 · ${careSum(C)}</span></div></div>`:C.mode==="card"?careCardHTML(A,C):C.mode==="oil"?careOilHTML(A,C):`<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span class="ctxt">${C.done?(C.q>=1?"精神都回来了！":C.q>0?"好一些了":"没好多少"):"照这个顺序做"}</span><div class="cslots">${slots}</div></div>
    <div class="carebtns">${Object.entries(CARE).map(([k,v])=>{const o=C.got.indexOf(k);return `<button data-act="care" data-v="${k}" ${C.done||o>=0?"disabled":""} class="${o>=0?"picked":""}">${o>=0?`<i class="ord">${o+1}</i>`:""}${PIX[k]}<small>${v.name}</small></button>`;}).join("")}</div></div>`}
   <div class="ohead"><b>下一回合的指令</b>${note?`<span class="onow">${note}</span>`:""}${coachOn()?`<button class="btn sm" data-act="chint">师傅的建议</button>`:""}</div>
   <div class="opts ${nbCorner(U,F,rec).length===3?"n3 ":""}${!U.pick&&U.flashOpts&&Date.now()-U.flashOpts<1800?"flash":""}">${Object.entries(CORNER).filter(([k])=>nbCorner(U,F,rec).includes(k)).map(([k,o])=>`<button data-act="cpick" data-v="${k}" aria-pressed="${U.pick===k}"><span class="cpn">${o.name}<small><em class="agv">${o.give}</em>${o.cost?` <em class="acs">${o.cost}</em>`:""}</small></span></button>`).join("")}</div>
   <div class="cfoot"><button class="towel sm" data-act="towel" aria-label="扔毛巾认输" title="扔毛巾认输">${PIX.flag}</button>${autoBtn(U)}<button class="btn primary ${U.pick?"":"needpick"}" data-act="cgo">${autoBar(U)}${U.pick?`开始 第${F.round+1}回合  ▸`:"选择指令 ↑"}</button></div>
</div>`;}
// v1.13: the coach reads the actual fight (cards, stamina, what landed) before giving a hint
// v1.21: only suggest what can actually be learned now, favour the carried 3, flag fresh unlocks, and vary the pick
function skillTip(f){if(hasTree(f.id)){const L=skillList(f.id),eq=equipped(f);const ok=L.filter(k=>!skillBlock(f,k.id).length);
    if(ok.length){const pick=ok.slice().sort((a,b)=>(eq.includes(b.id)?2:0)+b.row-((eq.includes(a.id)?2:0)+a.row))[0];return `现在可以强化“${pick.name}”（阶段 ${(f.skills[pick.id]||0)+1}/3)`;}
    let best=null;for(const k of L){const B=skillBlock(f,k.id).filter(b=>b.t!=="sp");if(B.length!==1||B[0].t!=="stat")continue;const gap=B[0].v-B[0].have;if(!best||gap<best.gap)best={k,gap,st:B[0].k};}
    return best?`训练${SK_AN[best.st]}还差 ${fmtA(Math.ceil(best.gap*10)/10)} 可以强化“${best.k.name}”`:"下一招需要更高的能力，点招式看条件";}
  const all=SKILLS[f.id]||[],eq=equipped(f);const ok=all.filter(k=>(k.lv||1)<=f.lvl&&(f.skills[k.id]||0)<3);
  const nxt=all.filter(k=>(k.lv||1)>f.lvl).sort((a,b)=>a.lv-b.lv)[0];const tail=nxt?` · Lv.${nxt.lv} 会解锁“${nxt.name}"`:"";
  if(!ok.length)return nxt?`现在能强化的招式都满了，把点数先留着吧${tail.slice(3)}`:"所有技能都到最高了";
  const fresh=ok.find(k=>(k.lv||1)===f.lvl&&!(f.skills[k.id]>0));if(fresh)return `刚解锁了“${fresh.name}”，试着强化并装上看看${tail}`;
  const top=[["punch","拳"],["kick","腿"],["knee","膝"],["elbow","肘"]].sort((a,b)=>f.a[b[0]]-f.a[a[0]])[0];
  const sc=k=>(eq.includes(k.id)?3:0)+(k.desc.includes(top[1])?2:0)-(f.skills[k.id]||0)*1.2+((f.lvl+k.id.length)%3)*.3;
  const pick=ok.slice().sort((a,b)=>sc(b)-sc(a))[0];const why=eq.includes(pick.id)?"带上台的招式":pick.desc.includes(top[1])?`${f.name}擅长${top[1]}`:"补上还缺的部分";
  return `${why}，试着强化“${pick.name}”（阶段 ${(f.skills[pick.id]||0)+1}/3)${tail}`;}
function autoSkills(G,f){let n=0,guard=0;while(f.sp>0&&guard++<300){const L=skillList(f.id),eq=equipped(f);
    const ok=L.filter(k=>(hasTree(f.id)?!skillBlock(f,k.id).length:((k.lv||1)<=f.lvl&&(f.skills[k.id]||0)<3)));if(!ok.length)break;
    const sc=k=>(eq.includes(k.id)?100:0)+(k.passive?20:0)+(k.row||0)*3-(f.skills[k.id]||0);const pick=ok.slice().sort((a,b)=>sc(b)-sc(a))[0];
    if(!learnSkill(G,f.id,pick.id))break;n++;}return n;}
function popToast(t,kind){const el=document.createElement("div");el.className="gtoast "+(kind||"");el.textContent=t;document.body.appendChild(el);setTimeout(()=>el.remove(),1800);}
// v1.15: the coach rates every order for this moment (green/gold/red) with a reason; several can be green
function cornerRateH(F){const A=F.A,B=F.B,fa=A.f.a,fb=B.f.a,left=F.rounds-F.round;const diff=F.cards.reduce((x,c)=>x+c[0]-c[1],0);
  const kickH=(B.wl.kick||0)>=(B.wl.knee||0)+(B.wl.elbow||0)&&(B.wl.kick||0)>=2,inH=(B.wl.knee||0)+(B.wl.elbow||0)>(B.wl.kick||0)+1;
  const tired=A.sta<38,fresh=A.sta>=55,oppT=B.sta<42,ahead=diff>0,behind=diff<0,last=left<=1;const R={};
  R.push=tired?["r","体力不够进攻"]:inH&&fb.clinch>=fa.clinch?["y","能追点数，但会撞上对手的膝和肘"]:behind&&fresh?["g","需要追点数，也还有体力"]:oppT&&fresh?["g","对手没力了，正是压上去的机会"]:ahead&&last?["r","正领先，进攻有吃反击的危险"]:["y","点数会增加，但耗体力"];
  R.counter=B.landed>A.landed+2?["g","对手不停攻过来，可以等反击"]:behind&&last?["r","最后一回合，光等来不及"]:tired?["y","能省体力，但点数涨得慢"]:["y","安全，但出手会变少"];
  R.range=inH&&fa.kick>=fb.clinch-1?["g","对手喜欢内围，拉开距离踢"]:kickH&&fb.kick>fa.kick?["r","对手的腿比较强，拉开会吃亏"]:["y","我方的腿更强时可用"];
  R.clinch=kickH&&(fa.knee+fa.clinch)/2>=fb.kick-1?["g","对手用腿控制距离，贴上去封住她的腿"]:fb.clinch>fa.clinch+2?["r","对手的箍颈比我们强"]:["y","我方膝法好的话有用"];
  R.defend=tired?["g","先回体力，下一回合再上"]:ahead&&last?["g","正领先，最后一回合，好好收尾"]:behind?["r","正落后，光防守肯定输"]:["y","安全，但点数不会增加"];
  R.none=behind&&last?["r","正落后，现在的计划可能不够"]:!behind&&!tired?["g","现在的计划还有效"]:["y","不变"];
  return R;}
// v1.82.6: colours come from simulating each order to the end; the rule-of-thumb reason is kept only when it agrees
function cornerTrue(F){const U=UI.fight;U.otrue=U.otrue||{};if(!U.otrue[F.round]){const o=typeof cornerOdds==="function"?cornerOdds(F,48):null;U.otrue[F.round]=o;}return U.otrue[F.round];}
function cornerRate(F){const H=cornerRateH(F),O=cornerTrue(F);if(!O)return H;const ks=Object.keys(O),best=Math.max(...ks.map(k=>O[k])),worst=Math.min(...ks.map(k=>O[k]));const R={};
  const flat=best-worst<.08;
  const top=ks.find(k=>O[k]===best); /* v1.89.3: when all orders are about the same, only the best one is green (was: everything green) */
  for(const k of ks){const d=best-O[k],c=flat?(k===top?"g":"y"):d<=.05?"g":d<=.15?"y":"r";
    const why=flat&&c==="y"?"和最好的一手几乎一样，选这个也不亏":H[k]&&H[k][0]===c?H[k][1]:c==="g"?(flat?"哪个都差不多，这个稍微最好":H[k]&&H[k][0]!=="r"?H[k][1]:"我反复想过，这个胜算最大")
      :c==="r"?(H[k]&&H[k][0]==="y"?H[k][1]+" · 我想过了，明显吃亏":"我想过了，这个明显比别的胜算低")
      :(H[k]&&H[k][0]==="g"?"听起来不错，但照我看还不是最好的":H[k]?H[k][1]:"还行");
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
  const read=diff>1?"照我看，我们领先":diff<-1?"照我看，我们落后":"照我看，还是平手";
  const W={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"};const top=o=>{const e=Object.entries(o).sort((x,y)=>y[1]-x[1])[0];return e&&e[1]?e:null;};const bt=top(B.wl),at=top(A.wl);const T=[];
  T.push(diff>1?`听着，刚才那回合我们拿分拿得不错，${left<=1?"只剩1个回合了，好好想想值不值得赌":"不过，还不能放心"}`:diff<-1?`深呼吸……现在我们落后，${left<=1?"最后一回合了。什么都不改，就会这样结束":`离区赛截止还有 ${left} 回合，还能翻盘`}`:"还是平手，裁判没有偏向哪一边");
  if(bt)T.push(`她得分最多的是${W[bt[0]]}，已经 ${bt[1]} 次了${bt[0]==="kick"?" 再让她拉开距离一直踢，肯定会吃苦头":bt[0]==="knee"||bt[0]==="elbow"?" 对手喜欢往内围钻":""}`);
  T.push(A.sta<40?`她的体力剩不到一半：${Math.round(A.sta)}%，我看拳头已经开始往下掉了`:B.sta<45?`你看她，喘起来了，体力大约剩 ${Math.round(B.sta)}%，可我们还有 ${Math.round(A.sta)}%`:at?`${W[at[0]]}打得很准，用的是${at[1]} 次`:"目前还没有明显打得准的武器");
  return `<div class="fpop" role="dialog" aria-label="师傅的建议"><div class="fpop-in px"><div class="fp-h"><img src="${faceSrc("coach")}" alt=""><div><b>${coachNm()}</b><div class="meta">${read} · 还剩 ${left} 回合 · 体力 ${Math.round(A.sta)}% / ${Math.round(B.sta)}%</div></div></div>
   <div class="ctalk">${T.map(t=>`<p>“${t}”</p>`).join("")}</div>
   ${first?`<p class="pctintro">我推算了每个指令的胜算。只是凭经验的直觉，送我去进修会更准</p>`:""}
   <div class="rate">${Object.entries(CORNER).map(([k,o])=>`<div class="rt ${R[k][0]}"><i></i><b>${o.name}</b>${P?`<span class="pct num">${pctRange(P[k])}</span>`:""}<small>${R[k][1]}</small></div>`).join("")}</div>
   <p class="meta">绿＝现在适合 · 黄＝还可以 · 红＝不建议${P?` · % ＝师傅估计的胜算范围${(G.fac.daeng||1)<3?" · 去进修后范围会缩小":""}`:""}</p>
   <button class="btn primary" data-act="chint">明白了</button></div></div>`;}
function roundReport(F){const A=F.A,B=F.B,c=F.cards[F.cards.length-1]||[10,10];const W={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"};
  const top=s=>{const e=Object.entries(s.rw||{}).sort((a,b)=>b[1]-a[1])[0];return e&&e[1]?`${W[e[0]]} ${e[1]} 次`:"无";};
  const notes=[];if(B.legs>20)notes.push("对手的腿变沉，动作开始慢了");if(B.sta<40)notes.push(`对手体力大约剩 ${Math.round(B.sta)}%`);if(A.sta<40)notes.push(`我方体力大约剩 ${Math.round(A.sta)}%，小心后面的回合`);
  if(A.rlanded<B.rlanded-2)notes.push("这回合明显是我方挨得多");if(A.rage)notes.push("还在爆气模式中！");
  return `<div class="rreport"><div><b>本回合</b> ${c[0]}–${c[1]}</div><div>我方命中 <b>${A.rlanded}/${A.rthrown}</b> · 最有效：${top(A)}</div><div>挨了 <b>${B.rlanded}</b> 次 · 最常打中我们的：${top(B)}</div>${notes.map(n=>`<div class="note">• ${n}</div>`).join("")}</div>`;}
function cornerAdvice(F){const A=F.A,B=F.B;const lead=F.cards.reduce((s,c)=>s+c[0]-c[1],0);
  if(A.sta<35)return "体力不多了，先用“防守拿分”恢复";
  if(lead>=2)return "正领先，别大意，稳稳拿分";
  if(lead<=-2)return "落后了，再多进攻、施加压力！";
  if(B.wl.kick>B.wl.knee+2)return "对手的腿很准，用箍颈压掉距离";
  if(B.wl.knee+B.wl.elbow>B.wl.kick+3)return "对手擅长内围，保持距离用腿";
  return "势均力敌，继续现在的计划，或等反击";}
// v1.12: one line that tells the player WHY the fight went the way it did
function fightInsight(F,U){const A=F.A,B=F.B,win=F.result.win==="A",W={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"};const out=[];
  const best=Object.entries(A.wl).sort((x,y)=>y[1]-x[1])[0];const tg=A.tac&&A.tac.target;
  if(tg==="legs"&&B.legs>18)out.push(["+",`低扫腿奏效了，对手的腿变沉、变慢了`]);
  else if(tg==="body"&&B.sta<45)out.push(["+",`打躯干奏效了，对手更快没力`]);
  else if(tg==="head"&&A.landed>B.landed)out.push(["+",`打脸部命中，给对手施加了压力`]);
  else if(tg)out.push(["−",`目标“${TGT[tg]}”对这个对手还不太有效`]);
  if(best&&best[1]>=3)out.push(["+",`最有效的武器：${W[best[0]]} ${best[1]} 次`]);
  if(A.counterPrep)out.push(["+","练过针对她的打法，从第1回合就占优"]);
  if(A.peak)out.push(["+","赛前练得轻，以巅峰状态上台"]);
  if(U.careOK)out.push(["+",`角落照顾做对 ${U.careOK} 次，体力回得不错`]);
  if(A.rageUsed)out.push(["+","靠爆气模式翻盘"]);
  if(A.sta<25)out.push(["−","比赛结束前就没力了，试试更省体力的节奏"]);
  if(B.landed>A.landed+4)out.push(["−","明显挨得多，试试等反击或控制距离的计划"]);
  if(!win&&!scouted(B.f.id)&&B.f.camp!=="quest")out.push(["−","不了解对手的路数，下次先看录像，做克制训练"]);
  if(!win&&B.f.a&&A.f.a&&ovr(B.f.a)>ovr(A.f.a)+3)out.push(["−","对手的能力高出不少，碰这个级别之前再多练练"]);
  const pick=win?out.filter(x=>x[0]==="+").concat(out.filter(x=>x[0]==="−")):out.filter(x=>x[0]==="−").concat(out.filter(x=>x[0]==="+"));
  return pick.slice(0,2).map(([k,t])=>`<li class="${k==="+"?"pos":"neg"}">${k==="+"?"▲":"▼"} ${t}</li>`).join("");}
function resultHTML(){return resCard(UI.fight.F,UI.fight);} /* v1.91.561: one page for a win, a loss and a draw (result.js) */
function fpopHTML(){const U=UI.fight;if(!U||!U.F)return "";if(U.stage==="corner"&&U.hint)return cornerThinkHTML(U.F);
  if(U.stage==="done"&&U.rev)return resReview(U.F,U);return "";}
/* v1.91.514 (Man: "my strong fighters often lose to ones half their level and I can't tell why — say why when we lose"): the real reasons, from the fight itself —
   real ring strength (stats + ring craft / our hidden edge, the numbers the engine actually used), the style wheel, stamina, scouting, what landed. Top 3. */
/* v1.91.514 round 2 (Man: "say it so someone who knows nothing about Muay Thai gets it — why does one count make me lose?"):
   each reason = [what happened, why that loses a fight (plain words), what to try next]. Old saves stored [title, detail] — still shown. */
const fstBeats=k=>(FSTYLE_BEATS[k]||[]).map(x=>FSTYLE[x]).join("和"),fstLoses=k=>Object.keys(FSTYLE_BEATS).filter(x=>FSTYLE_BEATS[x].includes(k)).map(x=>FSTYLE[x]).join("和");
/* v1.91.514 round 4 (Man: "don't make it longer — short like before, but say it: lost on style because X loses to Y, build another style;
   knocked down because durability is low and she is an elbow fighter; hit too much because guard is low, raise it and keep range"):
   every reason = [short cause naming the stat / style / number, "", one short thing to do next time]. */
function lossWhy(F){try{const A=F.A,B=F.B,me=A.f,op=B.f,W=[],r1=x=>Math.round(x*10)/10,WN={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"},v=k=>r1(me.a[k]||0);
  const ea=r1(effOvr(G,me)),eb=r1(effOvr(G,op)),la=me.lvl||1,lb=lvSeen(op),vet=r1(op.vet||0);
  const C=F.cards||[],ga=C.reduce((x,k)=>x+k[0],0),gb=C.reduce((x,k)=>x+k[1],0);
  const bw=Object.entries(B.wl||{}).sort((a,b)=>b[1]-a[1])[0],bwn=bw&&bw[1]?WN[bw[0]]:"";
  const low=ks=>ks.slice().sort((a,b)=>(me.a[a]||0)-(me.a[b]||0))[0];
  const grp=f=>ATTR_GROUPS.map(([n,ks])=>[n,r1(ks.reduce((t,k)=>t+(f.a[k]||0),0)/ks.length)]),gm=grp(me),go=grp(op);
  const ahead=go.map(([n,x],i)=>[n,x,gm[i][1],x-gm[i][1]]).filter(x=>x[3]>=.8).map(x=>[...x,wiW(F,"up:"+x[0],x[3]/1.4)]).sort((a,b)=>b[4]-a[4]);
  if(A.fst&&B.fst&&typeof styleEdge==="function"&&styleEdge(B.fst,A.fst)>0)
    W.push([wiW(F,"style",3),`风格被克：${FSTYLE[A.fst]}（我方）被克于${FSTYLE[B.fst]}（对方）`,"",`试试走这条路线来克制：${fstLoses(B.fst).replace("和","或")} `,`被克制：${FSTYLE[A.fst]}＜${FSTYLE[B.fst]}`,{k:"style"}]);
  if(A.kd>=1){const k=low(["dur","guard"]);W.push([1.3*A.kd+(/KO/.test((F.result||{}).type||"")?3:0),`被击倒 ${A.kd} 次，因为${ATTR_LABEL[k]} ${v(k)} 还扛不住${bwn?` · 对手风格是${bwn}`:""}`,"",`${ATTR_LABEL[k]}提升${bwn?`，并下令防守${bwn}`:""}`,`被击倒 ${A.kd} 次 · ${ATTR_LABEL[k]}不够：`,{k:"kd",s:k,h:`被击倒 ${A.kd} 次 · ${ATTR_LABEL[k]}不够：`,a:v(k),b:r1(op.a[k]||0)}]);}
  if(B.landed>A.landed*1.3&&B.landed>=6){const k=low(["guard","foot"]);W.push([(B.landed-A.landed)/B.landed*1.3,`挨了很多下（${B.landed} 对 ${A.landed}），因为${ATTR_LABEL[k]} ${v(k)} 还防不住`,"",`${ATTR_LABEL[k]}提升，并下令保持距离`,`挨了很多下 · ${ATTR_LABEL[k]}不够：`,{k:"hit",s:k,h:"对手命中更多",a:A.landed,b:B.landed}]);}
  if(A.sta<30)W.push([1+(30-A.sta)/30*1.6,`结束前就没力了（剩 ${Math.round(A.sta)}%），因为耐力 ${v("stamina")} 还不够`,"","多练耐力，或在领先时下令节省体力","体力撑不到最后 · 耐力不足",{k:"sta",h:"比赛没结束就没力气了",a:Math.round(A.sta),b:Math.round(B.sta),u:"%"}]);
  /* v1.91.561 round 5: every group she was behind in counts for what it was worth, not only the widest one; experience is its own line */
  for(const g of ahead.slice(0,2))W.push([g[4],`${g[0]}比不过：她 ${g[1]} · 我方 ${g[2]}`,"",`${g[0]}先提升再碰她`,`${g[0]}比不过她：`,{k:"stat",g:g[0],h:`${g[0]}比不过她：`,a:g[2],b:g[1]}]);
  {const vd=(op.vet||0)-(me.vet||0);if(vd>=.4)W.push([wiW(F,"vet",1),`她打过更多比赛，经验 +${vet}，让总实力超过我们（${eb} 对 ${ea})`,"","选总实力相近的对手（接之前先看）","对手比赛经验更多",{k:"vet",h:"对手综合实力更高",a:ea,b:eb}]);
    else if(eb-ea>=.4&&!ahead.length&&lb>la)W.push([1,`等级较低：她 Lv.${lb} · 我方 Lv.${la}`,"","先升级，或选等级相近的对手","等级比对手低",{k:"lvl",h:"等级比对手低",a:la,b:lb}]);}
  if(F.wi&&F.wi.plan&&F.wi.plan!=="balanced"&&PLANS[F.wi.plan])W.push([wiW(F,"plan",0),`战术不适合对手：${PLANS[F.wi.plan].name}`,"","比赛前在训练页换个战术",`战术不适合对手：${PLANS[F.wi.plan].name}`,{k:"plan"}]);
  if(bw&&bw[1]>=3&&B.landed>A.landed)W.push([.4+2.4*bw[1]/B.landed*(B.landed-A.landed)/B.landed,`${WPN_HIT[bw[0]]} ${bw[1]} 次`,"","下令防住这一招，并多练防守",`${WPN_HIT[bw[0]]} ${bw[1]} 次`,{k:"wpn",w:bw[0],h:WPN_HIT[bw[0]],a:(A.wl||{})[bw[0]]||0,b:bw[1]}]);
  {const T=turnRound(F,-1);if(T)W.push([1.7,`没能追回 R${T} (${C[T-1][0]}–${C[T-1][1]})`,"","落后时最后一回合下令进攻",`没能追回 R${T}`,{k:"round",h:`回合${T}`,a:C[T-1][0],b:C[T-1][1]}]);}
  if(resTie(F))W.push([1.6,"回合打平，裁判判给出招更清楚的一方","","在最后一回合前拉开分差","分数相同，对手打得更清楚",{k:"tie"}]);
  if(op.camp!=="quest"&&typeof scouted==="function"&&!scouted(op.id))W.push([wiW(F,"scout",1.2),`没看录像，不知道她擅长${bwn||"什么"}`,"","赛前看录像，做克制训练","没看过对手的录像",{k:"tape"}]);
  else if(op.camp!=="quest"&&!A.counterPrep&&typeof scouted==="function")W.push([wiW(F,"scout",1.1),"看了录像，但还没做针对训练","","看完录像后，用教练推荐的训练来针对","看了录像却没针对训练",{k:"ctr"}]);
  /* v1.91.561 (Man: "the real main reasons, first ones first"): what each one was worth is measured (wiRun, result.js); two more real ones for the days there are fewer than three */
  {const ft=F.wi&&F.wi.ft||0;if(ft>=25)W.push([wiW(F,"fat",ft/25),`带着疲劳上场 ${ft}，体力掉得更快`,"","比赛那周休息或轻练",`带着疲劳上场 ${ft}`,{k:"fat",h:"带着疲劳上场"}]);}
  {const pa=A.thrown?A.landed/A.thrown:0,pb=B.thrown?B.landed/B.thrown:0;if(pb-pa>=.08&&A.thrown>=8)W.push([Math.min(.9,(pb-pa)*3),`出招打不中 命中率 ${Math.round(pa*100)}% 对手 ${Math.round(pb*100)}%`,"","让她等机会，别急着出招",`出招打不中 ${Math.round(pa*100)}%`,{k:"acc",h:"命中率",a:Math.round(pa*100),b:Math.round(pb*100),u:"%"}]);}
  /* what was worth next to nothing is not a reason, even when it is true */
  for(let i=W.length;i--;)if(W[i][0]<.4)W.splice(i,1);
  if(W.length<3&&!W.some(x=>x[5].k==="hit"||x[5].k==="wpn")&&B.landed>A.landed)W.push([.35,`命中比她少 (${A.landed} 对 ${B.landed})`,"","把拿手招式练得更准",`命中比她少 ${A.landed} : ${B.landed}`,{k:"less"}]);
  if(W.length<3&&A.sta>=30&&B.sta-A.sta>=15)W.push([.3,`剩余体力比她少 (${Math.round(A.sta)}% 比 ${Math.round(B.sta)}%)`,"","多练耐力，或在领先时下令节省体力",`剩余体力比她少`,{k:"sta"}]);
  if(W.length<3&&B.landed<=A.landed&&B.pts-A.pts>=1)W.push([.33,`打中的招式得分较低 ${Math.round(A.pts)} : ${Math.round(B.pts)}`,"","多用踢击和膝击，这两样得分最高","打中的招式得分较低",{k:"wpt"}]);
  {const ln=C.filter(c=>c[1]>c[0]).length;if(W.length<3&&C.length>1&&ln*2>C.length&&!/KO/.test((F.result||{}).type||""))W.push([.2,`丢掉的回合更多 ${ln}/${C.length} (${ga}–${gb})`,"","落后时最后一回合下令进攻",`丢掉的回合更多 ${ln}/${C.length}`,{k:"rds"}]);}
  if(!W.length)W.push([1,`只差一点点（${ga}–${gb}），没有明显的弱点`,"","还能再打，先看录像吧","真的只差一点点",{k:"close",h:"真的只差一点点",a:ga,b:gb}]);
  return W.sort((x,y)=>y[0]-x[0]).slice(0,3).map(x=>x.slice(1));}catch(e){return [];}}
/* the result screen is a summary: one line per reason, nothing under it (Man: "details belong in the review, don't stuff the summary") */
function whyHTML(L,short){return L&&L.length?`<div class="lwhy px${short?" short":""}"><b class="lwh">为什么输了</b>${L.map(([t,d,fx,sh],i)=>`<div class="lwr"><i>${i+1}</i><span><b>${esc(short?(sh||t):t)}</b>${!short&&d?`<small>${esc(d)}</small>`:""}${!short&&fx?`<small class="lfx">下次：${esc(fx)}</small>`:""}</span></div>`).join("")}</div>`:"";}
/* v1.91.514 round 2 (Man: "the loss review must go deeper — e.g. go over whether our style lost to theirs"): a side-by-side of the two fighters at the time of the bout */
function lossSnap(F){try{const me=F.A.f,op=F.B.f,r1=x=>Math.round(x*10)/10,g=f=>ATTR_GROUPS.map(([n,ks])=>r1(ks.reduce((s,k)=>s+(f.a[k]||0),0)/ks.length));
  return {fa:F.A.fst||"",fb:F.B.fst||"",ea:r1(effOvr(G,me)),eb:r1(effOvr(G,op)),la:me.lvl||1,lb:lvSeen(op),ga:g(me),gb:g(op),aa:ATTRS.map(([k])=>r1(me.a[k]||0)),ab:ATTRS.map(([k])=>r1(op.a[k]||0))};}catch(e){return null;}}
function lossCmpHTML(L){const X=L.x;if(!X)return L.fnum||"";const me=G.F[L.a],op=G.F[L.b];
  const bar=(a,b,lbl)=>{const m=Math.max(a,b,1),hi=b-a>=1?" lose":a-b>=1?" win":"";return `<div class="lcr${hi}"><span class="lcl">${lbl}</span><span class="lcb a"><i style="width:${Math.round(a/m*100)}%"></i><b>${a}</b></span><span class="lcb b"><i style="width:${Math.round(b/m*100)}%"></i><b>${b}</b></span></div>`;};
  const e=X.fa&&X.fb?styleEdge(X.fa,X.fb):0;
  const sty=X.fa&&X.fb?`<div class="lsty"><div><small>我方</small><b>${FSTYLE[X.fa]}</b></div><span class="lvs ${e>0?"win":e<0?"lose":""}">${e>0?"我方占优":e<0?"对方占优":"互不克制"}</span><div><small>对方</small><b>${FSTYLE[X.fb]}</b></div></div>
    <p class="meta">风格：${FSTYLE[X.fa]}克制 ${fstBeats(X.fa)} · 被克 ${fstLoses(X.fa)}${e<0?`<br><b class="goldt">对手是${FSTYLE[X.fb]}这种风格时，用${fstLoses(X.fb)}会占优</b>`:e>0?"<br>风格上是我方占优，输的原因在别处":"<br>双方风格都不占优，胜负看实力和计划"}</p>`:"";
  const weak=ATTR_GROUPS.map(([n],i)=>[n,X.gb[i]-X.ga[i]]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]);
  /* v1.91.514 (Man: "fix the loss review" — it ran two screens): the style matchup stays open, the stat side-by-side folds */
  return `<section class="lcmp px"><b class="lwh">比赛风格</b>${sty||"<p class=\"meta\">没有这场比赛的风格资料</p>"}</section>
   <details class="lcmpd px"><summary>逐项比较能力（比赛当时）</summary><div class="lcmp"><div class="lch"><span></span><span>${esc(me.name)}</span><span>${esc(op.name)}</span></div>
    ${bar(X.ea,X.eb,"总实力")}${ATTR_GROUPS.map(([n],i)=>bar(X.ga[i],X.gb[i],n)).join("")}
    <p class="meta">${weak.length?`她明显更强的是 <b>${weak.map(x=>x[0]).join(" · ")}</b>`:"各项能力几乎持平"}${X.eb-X.ea>=.4&&!weak.length?"。不过对手比赛经验多，拳台经验让总实力更高":""} · Lv. 我方 ${X.la} · 对方 ${X.lb}</p>
    <p class="meta dim">总实力＝所有能力 + 拳台经验 + 各种加成，决定比赛的真正数值</p>
    ${L.fnum||""}</div></details>`;}
// v1.14 loss review: Kru Daeng on the mindset/training, Rin on the numbers
function lossBody(L,tape){const me=G.F[L.a],op=G.F[L.b];if(!me||!op)return "";const W={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"};const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
  const bt=top(L.B.wl),at=top(L.A.wl);const cp=counterPreset(op);const fix=PRESETS[cp].name;
  const ring={punch:"上台时把拳头举高等反击，别对拼",kick:"上台时缩短距离，别站在她的踢击距离里",knee:"上台时别往她的内围冲，用腿控制距离",elbow:"上台时别往她的内围冲，用腿控制距离"}[bt[0]];
  const kru=L.od>4?`${op.name}明显比我们强，这样输不丢人。把总值再练高一点，再接这个级别的对手`
    :L.A.sta<30?`结束前就没力了。练好体力，领先时也下令守住点数`
    :!L.sc&&op.camp!=="quest"?`不了解对手的路数就上了。下次先看录像，做克制训练`
    :`她赢在${W[bt[0]]} ${ring}。再碰面之前，练“${fix}”克制1-2周`;
  const rin=G.F.rin.camp==="player"?`丢分最惨的是第${L.cards.reduce((m,c,i,a)=>c[1]-c[0]>a[m][1]-a[m][0]?i:m,0)+1}回合  · 我方命中 ${L.A.landed}/${L.A.thrown} 对方 ${L.B.landed}/${L.B.thrown} · ${W[bt[0]]}（对方）打中 ${bt[1]} 次${at&&at[1]?` 次；而${W[at[0]]}（我方）最有效（${at[1]})`:""}`:null;
  return `<h3>回顾：${esc(me.name)} vs ${esc(op.name)}</h3><div class="meta">第${L.wk}周  · 输${esc(String(L.type||"").replace(/^ชนะ/,""))} 第${L.round}回合  · 各回合分数 ${L.cards.map(c=>`${c[0]}-${c[1]}`).join(" / ")}</div>
   ${whyHTML(L.why)}${tape||""}${lossCmpHTML({...L,fnum:`<div class="lnum"><span>命中 <b>${L.A.landed}</b> : <b>${L.B.landed}</b></span><span>剩余体力 <b>${L.A.sta}%</b> : <b>${L.B.sta}%</b></span><span>被数秒 <b>${L.A.kd||0}</b> : <b>${L.B.kd||0}</b></span><span>对方最有效的武器 <b>${W[bt[0]]||"-"}</b></span></div>`})}

   <div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${kru}</span></div>
   ${rin?`<div class="ctip big"><img src="${faceSrc("rin","happy")}" alt=""><span><b>琳：</b> ${rin}</span></div>`:`<p class="meta dim">拳馆请到琳，就能得到详细的数字分析</p>`}`;}
function lossRevHTML(){const L=(G.losses||[]).slice().reverse();const i=clamp(UI.revIdx||0,0,Math.max(0,L.length-1));
  return `<h2>回顾败仗</h2>${L.length>1?`<div class="seg sm wrap">${L.map((x,k)=>`<button data-act="revpick" data-v="${k}" aria-pressed="${k===i}">第${x.wk}周  ${esc((G.F[x.a]||{}).name||"")}</button>`).join("")}</div>`:""}${L.length?lossBody(L[i],lossTapeBtn(L[i])):"<p class=\"lead\">还没输过</p>"}`;}
/* v1.91.515 (Man: "ดูเทป should open that fight for real — the gameplay of that bout, with Kru Daeng saying how we should have set it up, the styles,
   the stats in detail, and at each break which corner order we should have picked and why the score went that way"):
   the bout's own events are kept with the loss (last 2 losses only) and played back on the real ring; Kru speaks before the bell, at every break and at the end.
   Nothing is simulated again, so the result can never differ from what happened. */
function tapeMake(U){try{const R=[];let cur=null;const n1=x=>typeof x==="number"?Math.round(x*10)/10:x;
  for(const e of U.shown){if(e.rd){cur=[];R.push(cur);continue;}if(!cur)continue;if(e.bell||e.tired)continue;const o={};for(const k in e){if(k==="bA"||k==="bB"||k==="sc"||k==="cap")continue;const v=e[k];if(v==null||v===false)continue;o[k]=n1(v);}cur.push(o);}
  return {r:U.F.rounds,ev:R,in:(U.rdI||[]).map(x=>x.slice()),cards:U.F.cards.map(c=>[...c]),bg:fightBg(U.b)||"bg_local.webp",tier:U.b.tier||"local"};}catch(e){return null;}}
function tapeOpen(k){const L=G.losses[k];if(!L||!L.tape||!G.F[L.a]||!G.F[L.b])return;const T=L.tape,me=G.F[L.a],op=G.F[L.b];AU.resume&&AU.resume();UI.modal=null;
  const F=newFight(me,op,{seed:1,rounds:T.r,tier:T.tier});F.round=0;F.cards=[];
  UI.fight={b:{a:L.a,b:L.b,tier:T.tier,rounds:T.r,bg:T.bg,watch:true},done:()=>{},stage:"tpre",plan:L.plan||"balanced",tac:{focus:"auto",pace:"steady",target:L.tg||"body"},F,shown:[],pending:[],timer:null,res:null,caption:{text:"败仗录像 · 由丹师傅播放",side:""},rng:mulberry32(7),tape:T,loss:L,tr:0};
  FS.init(null,T.bg,me,op);AU.setTempo&&AU.setTempo(104);AU.setHeat&&AU.setHeat(0);render();}
function tapeGo(){const U=UI.fight;if(!U||!U.tape)return;const T=U.tape,n=U.tr+1,E=T.ev[U.tr];if(!E){tapeEnd();return;}const F=U.F;F.round=n;if(FS.ground)FS.ground();if(n===1)AU.startMusic();
  U.pending=[{rd:`第${n}回合 `,cap:{text:`录像 · 第${n}回合 `,side:""},bell:true},...E.map(e=>({...e}))];U.rban={n,t:performance.now(),last:n===T.ev.length&&T.ev.length>1};setTimeout(()=>{if(UI.fight&&UI.fight.rban)render();},1550);
  U.stage="playing";render();tick();}
function tapeRoundEnd(){const U=UI.fight;clearTimeout(U.timer);const T=U.tape,F=U.F;U.tr++;F.cards=T.cards.slice(0,U.tr);const last=U.shown.filter(x=>x.ha!=null).slice(-1)[0];if(last){F.A.hp=last.ha;F.B.hp=last.hb;F.A.sta=last.sa;F.B.sta=last.sb;}
  AU.sfx("bell1");U.stage=U.tr>=T.ev.length?"tdone":"tbreak";U.caption={text:U.stage==="tdone"?"录像结束":"回合结束 · 丹师傅暂停了录像",side:""};render();}
function tapeEnd(){const U=UI.fight;if(!U)return;clearTimeout(U.timer);UI.fight=null;UI.revIdx=0;UI.modal={type:"lossrev"};render();}
/* what the tape says about one round, from our side */
function tapeRound(T,i,me){const W={punch:0,kick:0,knee:0,elbow:0},o={la:0,lb:0,kdA:0,kdB:0,wA:{...W},wB:{...W},kdBy:"",kdHp:null,kdCrit:false};let prev=null;
  for(const e of T.ev[i]||[]){if(e.ev==="hit"||e.ev==="counter"){if(e.s==="A"){o.la++;if(e.w)o.wA[e.w]=(o.wA[e.w]||0)+1;}else if(e.s==="B"){o.lb++;if(e.w)o.wB[e.w]=(o.wB[e.w]||0)+1;}prev=e;}
    if(e.ev==="kd"||e.ev==="ko"){const down=e.dn===me.name||e.s==="B";if(down){o.kdA++;if(prev&&prev.s==="B"){o.kdBy=prev.w||"";o.kdCrit=!!prev.crit||prev.ev==="counter";o.kdHp=prev.ha;}}else o.kdB++;}}
  return o;}
function tapePanelHTML(){const U=UI.fight,T=U.tape,L=U.loss,me=G.F[L.a],op=G.F[L.b],X=L.x,WN={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"};
  const kru=t=>`<div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${t}</span></div>`,row=(a,b)=>`<div class="tprow"><small>${a}</small><b>${b}</b></div>`;
  const top=o=>{const e=Object.entries(o).sort((x,y)=>y[1]-x[1])[0];return e&&e[1]?e:null;};
  if(U.stage==="tpre"){const e=X&&X.fa&&X.fb?styleEdge(X.fa,X.fb):0;let adv=null;try{adv=adviseCached(L.a,L.b,T.r);}catch(_){}
    const diff=X&&X.aa?ATTRS.map(([k,n],i)=>[n,X.aa[i],X.ab[i]]):[];
    return `<div class="tapep px"><h3>开钟之前 · ${esc(me.name)} vs ${esc(op.name)}</h3>
     ${X&&X.fa&&X.fb?kru(e<0?`流派：${FSTYLE[X.fb]}（对方）克制${FSTYLE[X.fa]}（我方），上台之前就吃亏了。再碰面最好用${fstLoses(X.fb).replace("和","或")}`:e>0?`流派：${FSTYLE[X.fa]}（我方）克制${FSTYLE[X.fb]}（对方），这场不是输在风格，看看能力和角落的指令`:`流派：${FSTYLE[X.fa]}对上${FSTYLE[X.fb]}，互不克制，这场由能力和角落的指令决定`):kru("仔细看对手什么时候出什么招")}
     <div class="ctrl"><button class="btn" data-act="tapeend">关闭</button><button class="btn primary big" data-act="tapego">开始看录像 ▸</button></div>
     ${X?`<div class="tpgrid">${row("总实力 我方 · 对方",`${X.ea} · ${X.eb}`)}${row("等级 我方 · 对方",`${X.la} · ${X.lb}`)}</div>`:""}
     ${diff.length?`<div class="tpstat"><div class="tph"><span></span><span>我方</span><span>对方</span></div>${diff.map(([n,a,b])=>`<div class="${b-a>=1?"lose":a-b>=1?"win":""}"><span>${n}</span><b>${a}</b><b>${b}</b></div>`).join("")}</div><p class="meta">红＝对方明显更强 · 绿＝我方明显更强</p>`:""}
     ${row("那场比赛的设定",`计划${(PLANS[L.plan]||PLANS.balanced).name}${L.tg&&TGT[L.tg]?` · ${TGT[L.tg]}`:""}`)}
     ${adv&&PLANS[adv.best]?row("要是今天打，师傅会这样安排",`计划${PLANS[adv.best].name} · 胜算大约 ${Math.round(adv.bestRate*100)}%${adv.best===L.plan?"（原来的计划就是对的）":""}`):""}
</div>`;}
  const r=U.tr,c=T.cards[r-1]||[0,0],S=tapeRound(T,r-1,me),ins=T.in[r-1]||["none","none"],lead=T.cards.slice(0,r).reduce((x,k)=>x+k[0]-k[1],0);
  const wb=top(S.wB),why=S.kdA?`这回合丢在被数秒 ${S.kdA} 次${S.kdBy&&WN[S.kdBy]?`，来自${WN[S.kdBy]}${S.kdCrit?"重击命中":""}（对方）`:""}${S.kdHp!=null?`，当时血量大约剩 ${Math.round(S.kdHp)}%`:""} · 每被数秒一次，对方 +3 分`
    :c[1]>c[0]?`这回合丢在对方命中 ${S.lb} 次，我方 ${S.la} 次${wb?` · ${WN[wb[0]]}（对方）打中最多：${wb[1]} 次`:""}`
    :c[0]>c[1]?`这回合我们拿下，命中 ${S.la} 对 ${S.lb}${S.kdB?`，还让她被数秒 ${S.kdB} 次`:""}`:`这回合平手，命中 ${S.la} 对 ${S.lb}`;
  if(U.stage==="tbreak"){const F=U.F,cum={punch:0,kick:0,knee:0,elbow:0};for(let i=0;i<r;i++){const q=tapeRound(T,i,me);for(const k in cum)cum[k]+=q.wB[k]||0;}F.B.wl={...F.B.wl,...cum};
    const nx=T.in[r]||null,ad=cornerAdvice(F);
    return `<div class="tapep px"><h3>休息 第${r}回合  · 本回合分数 ${c[0]}–${c[1]}</h3>${kru(why)}
     <div class="tpgrid">${row("这回合的指令",CORNER[ins[0]]?CORNER[ins[0]].name:"继续现在的计划")}${row("对方角落",CORNER[ins[1]]?CORNER[ins[1]].name:"继续现在的计划")}${row("目前合计",lead>0?`我方领先 ${lead}`:lead<0?`我方落后 ${-lead}`:"平")}${row("剩余体力 我方 · 对方",`${Math.round(F.A.sta)}% · ${Math.round(F.B.sta)}%`)}</div>
     ${kru(`下一回合我会这样下令：${ad}`)}
     ${nx?row("那场比赛实际下的指令",`${CORNER[nx[0]]?CORNER[nx[0]].name:"继续现在的计划"}${CORNER[nx[0]]&&CORNER[nx[0]].hint?` (${CORNER[nx[0]].hint})`:""}`):""}
     <div class="ctrl"><button class="btn" data-act="tapeend">关闭录像</button><button class="btn primary big" data-act="tapego">看第${r+1}回合  ▸</button></div></div>`;}
  return `<div class="tapep px"><h3>录像结束 · 输${esc(String(L.type||"").replace(/^ชนะ/,""))} 第${L.round}回合 </h3>${kru(why)}
     <div class="tpgrid">${row("各回合计分",T.cards.map(k=>`${k[0]}–${k[1]}`).join(" / ")||"-")}${row("命中合计 我方 · 对方",`${L.A.landed} · ${L.B.landed}`)}</div>${whyHTML(L.why)}
     <div class="ctrl"><button class="btn primary big" data-act="tapeend">回到回顾页</button></div></div>`;}
// v1.34: watch the lost fight with the team: EXP, and she reads that opponent a little better next time
function lossTapeBtn(L){const op=G.F[L.b],me=G.F[L.a];if(!op||!me||op.camp==="quest")return "";const k=G.losses.indexOf(L);
  return L.watched?`<p class="meta goldt center">✓ 已和队伍看过这场录像 · 更了解${esc(me.name)} ${esc(op.name)}的路数了</p>${L.tape?`<button class="btn tapebtn" data-act="tapeopen" data-v="${k}">再看一次录像 ▸</button>`:""}`:`<button class="btn gold tapebtn" data-act="losstape" data-v="${k}">和队伍一起看录像 · EXP +25 · 摸清对手</button>`;}
const TAPE_LINE={kati:"我看到了……那时候是我太急了。下次绝对不会再犯",mali:"啊，茉莉发现了！她出招前肩膀会动。下次换茉莉埋伏她！",rin:"已记录。同样的模式出现了3次，下次我会反过来利用"};
function coachNote(F,me){const A=F.A,B=F.B,r=F.result,w=r.win==="A",d=r.win==="D",gap=(B.f.a&&A.f.a)?ovr(B.f.a)-ovr(A.f.a):0;
  // v1.82.6: draws are not losses, a clean KO is not "took a beating", and the fix names a real training program
  const W={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"},bt=Object.entries(B.wl).sort((x,y)=>y[1]-x[1])[0],cp=typeof counterPreset==="function"?counterPreset(B.f):null,fix=cp&&PRESETS[cp]?`，试着练“${PRESETS[cp].name}"`:"";
  if(w&&/KO|TKO/.test(r.type))return A.hp<55?`太漂亮了 ${me.name}！不过也挨了不少，下周先恢复`:`收得太漂亮了 ${me.name}！几乎没受伤，照常训练就行`;
  if(w&&gap>3)return `赢了比我们强的对手，我很骄傲 ${me.name}!`;
  if(w&&F.cards.every(c=>c[0]>=c[1]))return "每一回合都掌控着比赛，我很自豪";
  if(w)return A.sta<30?"赢是赢了，可后面几乎没体力了，再练练体力":B.landed>A.landed?"赢是赢了，可挨得比打出去的多，防守得再紧一点":"赢了。看看哪种武器有效，顺着继续练";
  if(d)return "平局，没输也没赢。丢分的那几回合就是该改的地方，下次拿回来";
  if(gap>4)return `${B.f.name}明显比我们强，这样输不丢人。把总值再练高一点，再碰这个级别`;
  if(A.sta<30)return "后几个回合没力了。多加体力训练，领先时下令守住点数";
  if(!scouted(B.f.id)&&B.f.camp!=="quest")return `我们事先不了解${B.f.name}的路数。下次先看录像，做克制训练${fix}`;
  if(bt&&bt[1]>=3)return `挨了${W[bt[0]]}（对方）打中 ${bt[1]} 次，要破解这一招${fix}`;
  if(B.landed>A.landed*1.3)return `明显挨得多，上台试试等反击或控制距离${fix}`;
  return "输了不是结束，我还相信你。改好计划，再回来";}
function rinNote(F){const A=F.A;const best=Object.entries(A.wl).sort((a,b)=>b[1]-a[1])[0];return `命中 ${A.landed}/${A.thrown} 次，最有效的武器是${WNAME[best[0]]} (${best[1]} 次）`;}
let LASTF=null; /* v1.80: the last fight, read by the gauntlet to carry HP between bouts */
function fightStart(quick){const U=UI.fight,b=U.b;AU.resume();
  U.F=newFight(b.ev&&typeof loyBoost==="function"?loyBoost(G.F[b.a]):G.F[b.a],G.F[b.b],{seed:(G.seed+G.week*131+b.b.length*7+(b.region?stableHash(b.id):0))>>>0, /* v1.91.47 (playtest): a regional bout fought again in the same week (underground retry) is a new fight, not a replay */rounds:b.rounds,tier:b.tier,planA:U.plan,gprepA:b.gprep||null,forceRage:!quick&&!(G.flags&&G.flags.rageShown)});U.F.dai=(DIFF[G.diff||"normal"]||DIFF.normal).ai;if(b.ev)U.F.ev=1;U.F.live=!quick;
  if(WAI_ACC[b.wai])U.F.A.careMor=WAI_ACC[b.wai];if(WAI_FMOR[b.wai])U.F.A.mor+=WAI_FMOR[b.wai];if(b.cheer)U.F.A.mor+=b.cheer*.01;U.F.A.mor+=trustBonus(G.F[b.a]);{const fam=(G.fam||{})[b.b]||0;if(fam)U.F.A.mor+=fam*.015;}setTactics(U.F,U.tac);if(b.otag||b.cond)applyFlavor(U.F,b);if(b.ev)U.F.A.sta=100;if(typeof crewApply==="function")crewApply(G,U.F.A,b); /* v1.89.31: event bouts ignore camp fatigue — the ladder shows full stamina, so start from it */if(b.carry){U.F.A.hp=Math.min(U.F.A.hp,b.carry.hp);U.F.A.sta=Math.min(U.F.A.sta,b.carry.sta);}if(b.carryB){U.F.B.hp=Math.min(U.F.B.hp,b.carryB.hp);U.F.B.sta=Math.min(U.F.B.sta,b.carryB.sta);} /* v1.91.327: Baiyok keeps her damage through the run */LASTF=U.F;
  if(quick){FS.init(null,fightBg(b)||"bg_local.webp",G.F[b.a],G.F[b.b]);const F=U.F;while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);(U.rdI=U.rdI||[]).push([F.A.instr||"none",F.B.instr||"none"]);const lg=fightRound(F);U.shown.push({rd:`第${F.round}回合 `},...lg);}fightEnd();return;}
  FS.init(null,fightBg(b)||"bg_local.webp",G.F[b.a],G.F[b.b]);AU.setTempo(104);AU.setHeat&&AU.setHeat(0);AU.startMusic();
  if(autoOK(U)&&SETTINGS.autoFight){if(autoBig(b))toast("大比赛默认关闭AUTO");else U.auto=true;}
  playRound();}
/* v1.91.548 (Man): AUTO — uses her skills and looks after the corner, so a routine bout can just be watched. A tap still does it by hand at any time.
   Remembered between bouts, but a big fight (walk-out music, underground, cup finals) always opens with it off. The corner it gives is worth two of three right (q .5): playing the corner yourself stays better. */
const AUTO_CARE=.5,AUTO_WAIT={1:3200,2:2400,3:1800};
const autoBig=b=>!!b&&(BIGFIGHT(b)||["cupfin","tigerfin"].includes(b.tier)||!!(b.region&&b.region.nlfinal));
function autoOK(U){if(!U||!U.F||U.tape||U.brawl)return false;const b=U.b||{};if(b.watch||(b.dream&&!b.ctrl))return false;return !(typeof gtOn==="function"&&gtOn()&&b.id===GT_BOUT);}
function autoBtn(U){return autoOK(U)?`<button class="btn sm autob${U.auto?" on":""}" data-act="fauto" aria-pressed="${!!U.auto}" title="AUTO帮你用技能、处理回合间休息">${PIX.loop}<span>AUTO</span></button>`:"";}
const autoGain=C=>{const g=C.gain||{};return [g.hp>0?`血量 +${g.hp}`:"",g.sta>0?`体力 +${g.sta}`:""].filter(Boolean).join(" · ")||"体力已经满了";};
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
  F.tier=F.tier||U.b.tier;const sl=startLine(F,rng);U.pending=[{rd:`第${F.round}回合 `,cap:{text:sl.text,side:"",heat:sl.heat},bell:true}];U.rban={n:F.round,t:performance.now(),last:F.round===F.rounds&&F.rounds>1};setTimeout(()=>{if(UI.fight&&UI.fight.rban)render();},1550);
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
function skCostLine(sk,r){const k=skillKind(sk).k,c=SK_COST[k]||SK_COST.atk;if(!c[2])return `<p class="skcost-l">⚡ 不耗体力 · 恢复体力</p>`;return `<p class="skcost-l">⚡ 比赛耗体力：${c.map((v,i)=>`<span class="${i+1===r?"on":""}">阶段 ${i+1} · ${v}</span>`).join("")}</p>`;}
function skillBarHTML(){const U=UI.fight,F=U.F;const L=fightSkills(F.A);if(!L.length)return `<span class="meta skhint">还没有技能 · 升级后到选手资料强化技能吧</span>`;const slots=[0,1,2].map(i=>L[i]);
  return `<div class="skbar2" role="group" aria-label="技能：${F.A.skRound?"（本回合已用过）":""}">${slots.map(k=>{if(!k)return `<span class="skbtn2 empty">空</span>`;const c=skCost(k),cd=skCdLeft(F,F.A,k.id),poor=!cd&&staPts(F.A)<c-1e-9;return `<button class="skbtn2 ${k.k}${poor?" poor":""}${cd?" cd":""}" data-act="fskill" data-v="${k.id}" ${cd||F.A.skRound||F.over||poor?"disabled":""} title="${esc(k.name)} · ${esc(SKILL_KIND_NAME[k.k])}${c?` · 耗体力 ${c}`:""}${poor?" · 体力不够":""}${cd?" · 休1回合":""}">${typeof skaPic==="function"&&hasTree(F.A.f.id)?skaPic(F.A.f.id,skillDef(F.A.f.id,k.id)||k):PIX["sk_"+k.k]}<b>${esc(k.name)}</b><i class="skcost">${cd?"休1回合":c?`⚡${c}`:"⚡+"}</i></button>`;}).join("")}</div>`;}function sideOf(e,F){if(e.s==="A"||e.s==="B")return e.s;if(e.mside)return e.mside;return e.an===F.A.name?"A":"B";}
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
    else if(e.ev!=="skill"){const sp=spPick({...e},sd,F,U.rng);if(sp&&sp.mv&&sp.mv.lite){FS.special(sp,F.round||1,now);AU.cheer(.6);U.spWait=900;}else if(sp){FS.special(sp,F.round||1,now);const n=F[sp.side].f.name,R=[typeof finWord==="function"&&finWord()?`绝招来了！！ ${sp.name}!!`:`决胜技来了！！ ${sp.name}!!`,`${n} 使出${sp.name}！！全场观众都站起来了！`,`就是它：${sp.name}！！各位观众，这可是真功夫！！`];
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
      U.caption={text:typeof finWord==="function"&&finWord()?`${e.an} 使出绝招“${e.skn}"!!`:`${e.an} 使出决胜技“${e.skn}"!!`,side:sd,heat:fightHeat(F)};AU.sfx("kd");AU.cheer(1);wait=2000;}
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
function towelScene(f){const L={kati:["我还站得住，师傅……先别扔毛巾","sad"],mali:["茉莉还能打的！……为什么要扔嘛","sad"],rin:["从数据来看，我还有12%的胜算。……我明白，但我不服","sad"],ploy:["……有生以来，第一次有人为我扔毛巾。这件事你给我记着","angry"],fah:["珐还没输呢！！谁扔的毛巾！！……师傅？珐要生师傅的气三天","angry"]}[f.id];
  const R={kati:"你爷爷可没有这么让人操心的孙女",mali:"我想看茉莉明天还笑得出来，不是躺在医院里",rin:"不用服气。先养好，再来跟我吵",ploy:"记着吧。我也会记着，珀洛伊当时还站着",fah:"三天就够了，第四天来训练"}[f.id]||"没关系，还有下一场";
  const me=L?{n:f.id,f:L[1],l:"fight",t:L[0]}:{n:"npc",who:f.name,t:"明明还能打的……不过，谢谢"};
  return [{n:"coach",t:`对不起啊，${f.name}，我不想看你再倒下去了`},me,{n:"coach",t:R},{n:"nar",t:`${f.name} 不会伤得更重，但士气 -8`}];}
/* v1.89.11: Valentine brawl — both sides on auto for one round; three times the player can shout from ringside */
const BRAWL_AT=[2,6,9];
function openBrawl(a,b,hard,done){AU.resume&&AU.resume();UI.modal=null;
  UI.fight={b:{a,b,tier:"exhibition",rounds:1,brawl:true,hard,bg:gymBg()},done,stage:"pre",plan:"balanced",tac:{focus:"auto",pace:"steady",target:"body"},F:null,shown:[],pending:[],timer:null,res:null,caption:null,brawl:{sc:0,asked:0,q:null,stopped:false}};
  fightStart(false);}
function brawlPrompt(U){const k=U.brawl.asked,T=BRAWL_TALK[k],who=k===0?U.b.a:k===1?U.b.b:null,rng=mulberry32((U.F.seed||1)+k*97);
  return {ctx:T[0],who,line:who?vx(G,who,BRAWL_MID):"",opts:[...T[1]].sort(()=>rng()-.5)};}
function brawlTalkHTML(){const U=UI.fight,q=U.brawl&&U.brawl.q;if(!q)return "";
  return `<div class="btalk px" role="dialog" aria-label="喊话劝阻"><p class="meta">${esc(q.ctx)}</p>${q.who?`<div class="btline"><img class="face sm" src="${faceSrc(q.who,"angry")}" alt=""><span><b>${esc(G.F[q.who].name)}</b>${esc(q.line)}</span></div>`:""}
   <small class="meta">从台边喊（${U.brawl.asked+1}/${BRAWL_AT.length})</small><div class="btopts">${q.opts.map((o,i)=>`<button class="copt" data-act="fbrawl" data-v="${i}">${esc(o[0])}</button>`).join("")}</div></div>`;}
/* v1.91.327 (Man): a box like the quarrel box, but no choices — Baiyok's thoughts about the one in front of her, one line at a time; the fight waits */
const THINK_AT=[2,6,11];
function thinkHTML(){const U=UI.fight,L=U.b.think||[],t=L[U.thinkI||0];if(!t)return "";
  return `<div class="btalk px think" role="dialog" aria-label="心里话"><div class="btline"><img class="face sm" src="${faceSrc(t.n||"prod_B",t.f||"sad","fight")}" alt=""><span><b>${esc(G.F[t.n||"prod_B"].name)} · 心想</b><i>${esc(t.t)}</i></span></div><button class="btn sm" data-act="fthink">点击继续 ▸</button></div>`;}
function thinkNext(){const U=UI.fight;if(!U||U.stage!=="talk"||!U.b.think)return;clearTimeout(U.thinkT);U.thinkI=(U.thinkI||0)+1;U.stage="playing";U.thinkMus=0;fightMusic(U.F);render();U.timer=setTimeout(tick,600);}
function brawlPick(i){const U=UI.fight;if(!U||!U.brawl||!U.brawl.q)return;const o=U.brawl.q.opts[i];if(!o)return;
  U.brawl.sc+=o[1];U.brawl.q=null;U.brawl.asked++;U.caption={text:o[2],side:""};AU.sfx(o[1]>=2?"level":"ui");if(o[1]<0)AU.cheer(.8);
  if(U.brawl.asked>=BRAWL_AT.length&&U.brawl.sc>=5){U.brawl.stopped=true;U.stage="playing";render();U.timer=setTimeout(brawlEnd,1800);return;}
  U.stage="playing";render();U.timer=setTimeout(tick,1600/spdK());}
function brawlEnd(){const U=UI.fight;if(!U||U.stage==="done")return;clearTimeout(U.timer);U.stage="done";const F=U.F;AU.sfx("bell1");
  U.caption={text:U.brawl.stopped?"两人同时放下了拳头，这回合到此为止":"回合结束！谁都没退一步",side:""};render();}
function brawlDoneHTML(){const U=UI.fight,B=U.brawl;
  return `<div class="res px brawlres"><h3>${B.sc>=5?"拦住了":"没拦住"}</h3><p class="meta">${B.sc>=5?"你的话让两个人都冷静下来":"两个人根本不听"} · 这场不计结果，没有人受伤</p>
   <button class="btn primary big" data-act="fbrawldone">继续 ▸</button></div>`;}
function fightEnd(){const U=UI.fight;if(U.brawl){brawlEnd();return;}U.stage="done";{const w=U.F.result.win;U.bubble=postBubble(U.F.B.f,w==="A"?"lose":w==="B"?"win":"draw",(U.F.seed>>>3)+G.week+[...U.F.B.f.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,0)+(G.cal||[]).length*7,U.F.A.f);}AU.startMusic("hub");if(!(FS.kw&&FS.kw.mine&&FS.kw.on))setTimeout(()=>AU.sfx(U.F.result.win==="A"?"win":U.F.result.win==="B"?"lose":"bell1"),200);
  const me=G.F[U.b.a];if(me.injury&&!U.b.ev)me.trust=clamp(me.trust-12,0,100);
  U.res=applyResult(G,U.F,U.b);if(!U.b.ev)U.b.fought=1;/* v1.91.593: see fixSave */if(U.b.dm)U.b.result=dmWinFrom(U.F);if(!U.b.ev)me.prepBonus=false;if(U.b.tier==="final"||U.b.tier==="semi")finishBracket(G,U.b,U.F);
  const r=U.F.result;if(FS.A){if(r.win==="A"){FS.A.win=true;FS.A.anim="win";}else if(r.win==="B"){FS.B.win=true;FS.B.anim="win";}}
  AU.cheer(r.win==="A"?1:.4);
  U.caption={text:r.win==="A"?`${me.name} 赢了！ ${r.type}`:r.win==="D"?"平局":`${G.F[U.b.b].name} 赢 ${r.type}`,side:r.win==="A"?"A":"B"};
  if(!U.b.ev)G.log.push(`${me.name} ${r.win==="A"?"胜":r.win==="B"?"负":"平"} ${G.F[U.b.b].name} (${r.type})`);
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
  playScene([{n:id,f:mood,l:"casual",t:(((res.c||0)>1||res.n)&&res.t!=="dislike"&&giftAgainLine(id,res.t,Math.max(res.n||0,(res.c||1)-1),res.g))||(GIFTS[res.g].souv&&souvLine(id,res.g,res.t))||(GIFT_TALK_PERSONAL[id]&&GIFT_TALK_PERSONAL[id][res.g])||((GIFT_TALK[id]&&GIFT_TALK[id][res.g])||GIFT_LINES[id][res.t])},{n:"nar",t:res.gain>0?(res.n>=2?`亲密度：${f.name} +${res.gain} · 送得有点频繁，涨得少了`:`亲密度：${f.name} +${res.gain}`)
      :res.t==="dislike"?`${f.name}笑着收下了，但好像不是最喜欢的 · 亲密度不变`:heartCapped(G,f)?`${f.name}非常高兴 · 本章的爱心已经满了`:f.bond>=100?`${f.name}非常高兴 · 亲密度已经满了`:`${f.name}很高兴，不过最近这个送得有点多，换点别的吧`},
    ...((()=>{const k=f.giftTot===5?0:f.giftTot===10?1:-1;if(k<0||!GIFT_FREQ[id]||(f.giftFreq||0)>k)return [];f.giftFreq=k+1;
      return [...GIFT_FREQ[id][k].map(s=>({...s,l:"casual"})),k===1?{inject:G2=>{add(G2,id,"bond",3);G2.F[id].morale=Math.min(100,G2.F[id].morale+8);return [{n:"nar",t:`收到回礼，来自${f.name} · 亲密度 +3 · 士气${f.name} +8`}];}}:{inject:()=>[]}];})()),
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
  loadslot:d=>{backupSlot(+d.v);const s0=loadSlot(+d.v);if(!s0)return;const s=safeFix(s0);if(!s){toast("这个存档在这个版本打不开。资料都还在，没有消失");return;}G=s;const pk=G.F.ploy&&G.F.ploy.skills;if(pk&&pk.korat){G.F.ploy.skills={kr_swing:2,captain:1};}UI.slot=+d.v;tabClaim(UI.slot);UI.tab="home";UI.modal=null;UI.advCache={};withArt(()=>{if(opResume())return;AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}maybeWhatsNew();render();});},
  slotdel:()=>{UI.slotDel=!UI.slotDel;UI.delSlot=null;render();},
  askdelslot:d=>{UI.delSlot=+d.v;render();},canceldel:()=>{UI.delSlot=null;render();},
  delslot:()=>{clearSave(UI.delSlot);UI.delSlot=null;UI.slotDel=false;if(!loadSave())UI.modal=null;render();},
  beginNew:i=>{try{MGRP.warm({gender:"m"});MGRP.warm({gender:"f"});}catch(e){}UI.slot=i;UI.modal=null;AU.startMusic("hub");UI.creator={name:"",...CHIBI.randomManager(Math.random),gender:"m",diff:"normal",outfit:"tee",hat:"none",glasses:"none"};UI.modal=null;render();},
  fullscreen:()=>{const d=document,e=d.documentElement,no=()=>toast("这个浏览器不能全屏，试着把游戏加到主屏幕吧");
    try{if(fsOn()){(d.exitFullscreen||d.webkitExitFullscreen).call(d);}else{const r=(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:"hide"});if(r&&r.catch)r.catch(no);}}catch(x){no();}},
  copyseed:()=>{const v=G.seedText||String(G.seed);const ok=()=>toast("已复制种子："+v);try{navigator.clipboard.writeText(v).then(ok,()=>toast("seed: "+v));}catch(e){toast("seed: "+v);}},
  petplay:d=>{const i=+d.v,p=(G.pets||[])[i];if(!p||!petPlay(G,i))return;AU.sfx&&AU.sfx("ui");const PL={cat:"仰躺着让人挠肚子",dog:"绕着拳台追球跑",rooster:"叫到大家都笑出来",turtle:"伸出头，让人慢慢摸"};
    toast(`${p.name} ${PL[p.k]} · ${PETS[p.k].eff}`);save();render();},
  petnamesave:d=>{const p=(G.pets||[])[+d.v];const v=((document.getElementById("petname")||{}).value||"").trim();if(p&&v){p.name=v.slice(0,12);toast(`已取名为“${p.name}”`);}UI.modal=UI.modalQ||null;UI.modalQ=null;save();render();},
  cardhint:d=>{const C=CARDS[d.v];if(C)toast(C.g?"这张卡可以从抽卡获得":`获得方式：${C.hint||"推进剧情"}`);},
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
    UI.modal={type:"confirm",title:"要把卡分解成星屑吗？",ok:`分解 +✦${DUST_OF[C.r]*k}`,no:"取消",noAct:"cardinfo",noV:d.v,yes:"carddustok",id:d.v,k,
      html:`<div class="px confirm"><b>${esc(C.t)} ×${k}</b><p class="meta">获得星屑 ✦ ${DUST_OF[C.r]*k} · 剩余重复卡 ${(o.spare||0)-k} 张</p><p class="meta">主卡、卡牌等级和故事都会保留。分解后无法收回</p>${(o.lv||1)<CARD_MAX_LV?`<p class="meta goldt">这张卡还能用重复卡升 ${CARD_MAX_LV-(o.lv||1)} 级</p>`:""}</div>`};render();},
  cardup:d=>{const C=CARDS[d.v],F=G.F[C.c],b0=F?F.bond||0:0;const lv=levelCard(G,d.v);if(!lv)return;const db=F?Math.round(((F.bond||0)-b0)*10)/10:0;AU.sfx&&AU.sfx("skillup");save();UI.cardFx=d.v;toast(`${C.t} 升到 Lv.${lv}${db>0?` · ${F.name} 亲密度 +${db}`:""}`);UI.modal={type:"card",id:d.v};render();},
  carddustok:()=>{const m=UI.modal;if(!m||m.yes!=="carddustok")return;const d=dustCard(G,m.id,m.k);if(d){AU.sfx&&AU.sfx("gift");save();toast(`获得星屑 ✦ ${d}`);}UI.modal={type:"card",id:m.id};render();},
  champcg:d=>{UI.modal={type:"champcg",id:d.v};render();},
  cardart:d=>{if(!cardArtOf(d.v)||!art1Open(d.v,(G.cards||{})[d.v]))return;UI.modal={type:"cardart",id:d.v,back:UI.modal&&UI.modal.back};render();},
  cardface:d=>{const A=cardArtOf(d.v),o=(G.cards||{})[d.v];if(!A||!o||!art1Open(d.v,o))return;G.cardArt=G.cardArt||{};const max=art2Open(d.v,o)?2:1,n=((G.cardArt[d.v]||0)+1)%(max+1);if(n)G.cardArt[d.v]=n;else delete G.cardArt[d.v];save();UI.modal={type:"card",id:d.v,back:UI.modal&&UI.modal.back};render();},
  cardart2:d=>{const A=cardArtOf(d.v),o=(G.cards||{})[d.v];if(!art2Open(d.v,o))return;UI.modal={type:"cardart",id:d.v,w:2,back:UI.modal&&UI.modal.back};render();},
  cardplay:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o)return;const bk=UI.modal&&(UI.modal.back||(UI.modal.type==="album"?"album":null));o.seen=true;o.rev=C.rev||0;const ep=(o.lv||1)>=2&&C.lv2;if(ep)o.lvSeen=Math.max(o.lvSeen||1,2);G.cardPend=(G.cardPend||[]).filter(x=>x!==d.v);save();UI.modal=null;const nw=d.from==="new";
    playScene(ep?cardArtSteps(d.v,C.steps).concat([{n:"nar",t:"✦ 尾声 · Lv.2"}],C.lv2):cardArtSteps(d.v,C.steps),()=>{const o2=(G.cards||{})[d.v];if(o2&&!o2.rd){o2.rd=1;save();}UI.modal=nw?((G.cardPend||[]).length?{type:"cardnew"}:null):{type:"card",id:d.v,back:bk};render();},{bg:C.bg,look:"casual",...(C.pv?{fig:{sheet:`rgp_${C.pv}_sheet.webp`,win:true}}:{})});},
  cardspecial:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o||!C.lv3||(o.lv||1)<3)return;const bk=UI.modal&&UI.modal.back;o.lvSeen=3;save();UI.modal=null;playScene([{n:"nar",t:`✦ 特别场景 · ${C.lv3t||""}`}].concat(C.lv3),()=>{UI.modal={type:"card",id:d.v,back:bk};render();},{bg:C.bg,look:"casual"});},
  cardmg:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o||!C.mg||(o.lv||1)<3)return;BAG.openCard(C.mg,d.v);},
  cardlater:()=>{(G.cardPend||[]).shift();save();UI.modal=(G.cardPend||[]).length?{type:"cardnew"}:null;render();},
  avedit:()=>{try{MGRP.warm(G.avatar);}catch(e){}UI.mgrLastU="";const o={...G.avatar,name:G.player.name,gender:G.player.gender||G.avatar.gender||"m"};UI.creator={...o,orig:o,edit:1,tab:"face"};UI.modal={type:"avedit"};render();},
  mgre:d=>{UI.mgrE=d.v;render();},
  mgrtest:()=>{const c=UI.creator;if(!c)return;c.name=((document.getElementById("pname")||{}).value||c.name||"").trim();const nm=c.name||G.player.name;const look={...c};UI.modal=null;
    playScene([{n:"kati",f:"happy",t:"经理！今天我跑完了整整10圈！"},{n:"me",mf:"smile",t:"做得好，卡蒂。明天加到12圈吧"},{n:"kati",f:"sad",t:"……12圈吗"},{n:"me",mf:"serious",t:"下一个对手臂展长，需要能撑到第5回合的体力"},{n:"kati",f:"angry",t:"那经理也一起跑嘛！"},{n:"me",mf:"surprised",t:"咦，我也要？"},{n:"kati",f:"happy",t:`好！早上五点拳馆门口见，${nm}!`},{n:"me",mf:"flustered",t:"……知道了，5点就5点"},{n:"me",mf:"sad",t:"（再见了，我的懒觉）"}],
      ()=>{UI.modal={type:"avedit"};render();},{bg:"gym",mlook:look,look:"casual"});},
  avcancel:()=>{UI.creator=null;UI.modal={type:"settings"};render();},
  avsave:()=>{const c=UI.creator;if(!c||!G)return;const nm=((document.getElementById("pname")||{}).value||"").trim();
    const {name,diff,seed,tab,edit,orig,...look}=c;G.avatar=look;G.player.gender=c.gender||G.player.gender;if(nm)G.player.name=nm.slice(0,14);
    UI.creator=null;UI.modal={type:"settings"};save();render();toast("角色已保存");},
  cancelCreate:()=>{AU.startMusic("title");UI.creator=null;render();},
  cset:d=>{if(!UI.creator)return;UI.creator.name=(document.getElementById("pname")||{}).value||UI.creator.name;crSeed();UI.creator[d.k]=d.v;render();},
  crand:()=>{const o=UI.creator||{};crName();crSeed();const c={...o};c.gender=Math.random()<.5?"m":"f";["face","wear","acc"].forEach(k=>crRoll(c,k));c.name=crRandName(c.gender,(o.name||"").trim());UI.creator=c;render();}, /* v1.91.68 (Man): one dice for everything — name, gender, face, outfit, extras */
  mgrshow:()=>{crName();crSeed();SETTINGS.mgrShow=SETTINGS.mgrShow===false;saveSettings();render();}, /* v1.91.68 (Man): the same switch as Settings, right under the dice */
  crreset:()=>{const c=UI.creator;if(!c||!c.orig)return;UI.creator={...c.orig,orig:c.orig,edit:1,tab:c.tab};render();},
  crfull:()=>{if(!UI.creator)return;crSeed();const e=document.getElementById("pname");if(e&&UI.creator)UI.creator.name=e.value;UI.creator.full=1;UI.creator.tab="base";render();},
  cqtab:d=>{if(!UI.creator)return;UI.creator.name=(document.getElementById("pname")||{}).value||UI.creator.name;UI.creator.qtab=d.v;render();},
  ctab:d=>{if(!UI.creator)return;UI.creator.name=(document.getElementById("pname")||{}).value||UI.creator.name;crSeed();UI.creator.tab=d.v;render();},
  startGame:()=>{const c=UI.creator;c.name=((document.getElementById("pname")||{}).value||"").trim()||(c.gender==="m"?"通":"星");
    crSeed();const {name,diff,seed,...look}=c;G=newGame({name,gender:c.gender,diff:diff||"normal",avatar:look,seed:seedFrom(seed)});if(seed&&!/^\d{1,10}$/.test(seed))G.seedText=seed;G.newsSeen=PATCH.id;genOffers(G);UI.creator=null;UI.tab="home";G.seen.prologue=true;AU.resume();AU.startMusic("date");
    G.gt=1;G.ob=1;G.seen.spot=true; /* v1.91.324: new camps learn by doing (gtour.js) instead of the spotlight tour */vidWarm("kati_meet");if(!opSeen()){G.opf=1;G.opw=1;}opStart(opHome);},
  continue:()=>{let si=0;for(let i=1;i<=SLOTS;i++)if(loadSlot(i)){si=i;break;}if(!si)return;backupSlot(si);const s=safeFix(loadSlot(si));if(!s){toast("这个存档在这个版本打不开。资料都还在，没有消失");return;}G=s;UI.slot=si;tabClaim(si);UI.tab="home";UI.modal=null;withArt(()=>{if(opResume())return;AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}maybeWhatsNew();render();});},
  exportsave:()=>exportSave(),
  bakslot:d=>{const i=+d.v,b=bakInfo(i);if(!b||loadSlot(i))return;UI.modal={type:"confirm",title:"要恢复这个栏位的旧存档吗？",text:`这是游戏更新时保存的（第${b.week}周  · v${b.ver}）。恢复后会从那里继续`,yes:"bakslotyes"};UI.bakSlot=i;render();},
  bakslotyes:()=>{const i=UI.bakSlot,b=bakInfo(i);UI.bakSlot=null;if(!b||loadSlot(i))return;try{localStorage.setItem(slotKey(i),b.raw);}catch(e){toast("无法恢复");return;}UI.modal=null;ACT.loadslot({v:i});toast(`恢复存档栏位 ${i} `);}, /* v1.91.495: an emptied slot (bankrupt / deleted) can bring back its pre-update copy */
  bakrestore:()=>{const b=bakInfo(UI.slot);if(!b)return;UI.modal={type:"confirm",title:"要恢复更新前的存档吗？",text:`会回到第${b.week}周  (v${b.ver}），这个栏位之后的进度会消失`,yes:"bakyes"};render();},
  bakyes:()=>{const b=bakInfo(UI.slot);if(!b)return;try{const i=UI.slot;const cur=localStorage.getItem(slotKey(i));localStorage.setItem(slotKey(i),b.raw);const s=safeFix(loadSlot(i));if(!s){localStorage.setItem(slotKey(i),cur);toast("无法恢复，目前的存档原样保留");return;}G=s;UI.modal=null;UI.tab="home";save();render();toast("存档已恢复");}catch(e){}},
  setlang:(d)=>{const v=d.v;if(v===CUR_LANG)return;try{if(G)save();localStorage.setItem("mtm_lang",v);}catch(e){}try{location.hash="lang="+v;}catch(e){}location.reload();},
  settings:()=>{UI.confirmDel=false;UI.setP=null;UI.modal={type:"settings"};render();},setpage:d=>{UI.setP=(d&&d.v)||null;UI.modal={type:"settings"};render();const m=document.querySelector(".modal.m-settings");if(m)m.scrollTop=0;},
  setopt:d=>{SETTINGS[d.k]=!SETTINGS[d.k];saveSettings();if(d.k==="music"){if(!SETTINGS.music)AU.stopMusic();else AU.startMusic(!G?"title":UI.fight&&UI.fight.stage==="playing"?"fight":"hub");}render();},
  askdel:()=>{UI.confirmDel=true;render();},
  delsave:()=>{clearSave();UI.confirmDel=false;UI.modal=null;G=null;UI.title="menu";render();},
  trsel:d=>{UI.trSel=d.v;render();},
  tab:d=>{UI.tab=d.v;UI.campMenu=false;if(d.v!=="home"){UI.campBack=false;CB.cam=CB.from=CB.to=0;}if(d.sub)UI.csub=d.sub;if(G&&(d.v==="train"||d.v==="fights")){G.tut=G.tut||{};G.tut[d.v]=true;}UI.resetScroll=true;render();window.scrollTo(0,0);if(d.sub==="decor")decorSnap();},
  endweek:()=>{if(G.dm&&!G.dm.done&&G.dm.wk===G.week){toast("死斗赛还没结束，先分出胜负吧");UI.modal={type:"dm"};render();return;}const todo=weekTodo();
    if(todo.length&&!UI.skipWarn&&SETTINGS.askEnd!==false){UI.modal={type:"endwarn",todo};render();return;}UI.skipWarn=false;endWeek();},
  ewgo:d=>{UI.modal=null;if(d.v==="campact"){UI.tab="home";render();ACT.campacts&&ACT.campacts({});return;}ACT.tab({v:d.v});},
  endgo:()=>{UI.modal=null;UI.skipWarn=true;ACT.endweek();},
  noaskend:d=>{const el=document.querySelector("[data-act=noaskend]");SETTINGS.askEnd=!(el&&el.checked);saveSettings();},
  tview:d=>{UI.tview=d.v;render();},
  tlockall:()=>{const ids=[];roster(G).forEach(f=>{if(!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f)){f.lockWeek=gameWeek(G);f.drillBonus=0;ids.push(f.id);}});if(!ids.length)return;save();
    /* v1.91.285 (Man): confirm the whole squad from the table — no drill mini-game, a stamp runs down the rows instead */
    UI.stampIds=ids;AU.sfx("plan");ids.forEach((_,i)=>setTimeout(()=>AU.sfx("ui"),i*140));render();setTimeout(()=>{UI.stampIds=null;},1600);toast(`已确定训练 ${ids.length} 人`);},
  rsort:d=>{UI.rsortT=Date.now();const S=UI.rsort||{k:"ovr",d:-1};UI.rsort=S.k===d.v?{k:d.v,d:-S.d}:{k:d.v,d:d.v==="name"||d.v==="next"||d.v==="prog"||d.v==="fat"?1:-1};render();},
  fighter:d=>{{const f=G.F[d.id];if(f&&G.newLook&&G.newLook[d.id]&&(d.v==="look"||!(f.camp==="player"&&f.canon&&KIT_MASK[d.id]))){delete G.newLook[d.id];save();}}UI.ptab=d.v||"over";UI.scd=null;UI.look=pLookOf(G.F[d.id]);UI.lookId=d.id;UI.modal={type:"fighter",id:d.id};render();},
  ptab:d=>{UI.ptab=d.v;UI.skSel=null;const id=UI.modal&&UI.modal.id;if(d.v==="look"&&id&&G.newLook&&G.newLook[id]){delete G.newLook[id];save();}render();},
  plook:d=>{UI.look=d.v;const id=UI.modal&&UI.modal.id;UI.lookId=id;const f=id&&G.F[id];if(f&&(f.canon||f.camp==="player"&&CHAMP_IDS.includes(f.id)||id==="prod_B"||id==="pailin")){G.pLook=G.pLook||{};G.pLook[id]=d.v;save();} /* v1.91.388 (player report): Baiyok/Pailin picture did not stick */ /* v1.91.318 (Man): Ploy/Fah before they join keep the outfit picked in their profile too (the Christmas one did not stick on Ploy's character card) */render();},
  albtog:()=>{UI.albAll=!UI.albAll;render();},
  /* v1.91.514 (Man): one tap spends every skill point the way Kru would — carried-in skills first, then the highest row that can be learned now */
  skauto:d=>{const f=G.F[d.id];if(!f)return;const T=hasTree(d.id),P=T?skSnap(d.id):null,li=T?skAimOf(f):-1,n=T?flUp(G,f,li):autoSkills(G,f);UI.skSh=null;if(!n){popToast(li>=0?"这条路线暂时升不了。多练能力值，或换一条路线":"还没有能学的招式，先提升能力吧");render();return;}
    UI.skSel=null;save();render();if(P)skShow(d.id,P);else{AU.sfx("skillup");popToast(`已强化技能 ${n} 级`,"ok");}},
  learn:d=>{const P=hasTree(d.id)?skSnap(d.id):null,sl=document.querySelector(".sklist"),y=sl?sl.scrollTop:0;if(!learnSkill(G,d.id,d.v))return;save();if(P){UI.skSel=d.id+":"+d.v;render();skShow(d.id,P);return;}
    AU.sfx("skillup");render();skillJuice(d.id,[d.v]);const n=document.querySelector(".sklist");if(n)n.scrollTop=y;},
  rinread:()=>{const n=G.rinNote;if(!n)return;G.rinNote=null;save();playScene(n.steps,()=>{save();render();},{bg:"gym",look:"casual"});},
  skline:d=>{UI.skLine={id:d.id,li:+d.v};UI.skSel=null;AU.sfx("ui");render();},
  skresetask:d=>{const f=G.F[d.id];if(!f)return;UI.modal={type:"skresetask",id:d.id,back:UI.modal};render();},
  skresetgo:()=>{const m=UI.modal;if(!m)return;const f=G.F[m.id];const c=skResetCost(f);if(c&&G.cash<c)return;const n=resetAllSkills(G,m.id);if(!n){UI.modal=m.back||null;render();return;}G.cash-=c;save();UI.modal=m.back||null;toast(`已返还技能点 ${n} 点：${f.name}，可以重新选路线了`);render();},
  skresetno:()=>{const m=UI.modal;UI.modal=m&&m.back||null;render();},
  skreset:d=>{const f=G.F[d.id];if(!f||G.cash<SK_RESET_COST)return;const n=resetSharedPath(G,d.id);if(!n)return;G.cash-=SK_RESET_COST;save();toast(`已返还技能点 ${n} 点，可以重新选培养路线了`);render();},
  sksel:d=>{skAim(d.id,d.v);AU.sfx("ui");render();},
  
  newsok:()=>{const P=PATCHES.find(p=>p.id===(UI.modal&&UI.modal.id))||PATCH;G.newsSeen=P.id;UI.modal=null;save();const N=nextPatch();if(N)UI.modal={type:"whatsnew",id:N.id};render();},
  postersave:d=>{posterSave(d.v);},
  closeModal:()=>{const m=UI.modal;if(m&&m.type==="stylehelp"&&m.back){UI.modal=m.back;render();return;} /* the style help sheet goes back to where it was opened */if(m&&/^xmas(gang|tum)$/.test(m.type)&&typeof xopenHub==="function"&&xmasOf(G)){xopenHub();return;} /* v1.91.379 (Man): ✕ on the Santa siege / fake-reindeer page goes back to the Christmas event page, not the camp */if(m&&m.type==="letter"&&m.box){ACT.mail();return;} /* v1.91.517 (Man): ✕ on any letter opened from the mailbox goes back to the mailbox */if(m&&m.type==="letter"&&G){const x=(G.mail||[]).find(y=>y.id===m.id);if(x&&x.kind==="event"){ACT.mail();return;}} /* v1.91.304 (Man): ✕ on an event page goes back to the mailbox */if(m&&m.type==="winpop"){ACT.winpopgo();return;}if(m&&m.type==="cardnew"){ACT.cardlater();return;} /* v1.91.357: ✕ on "new card" = keep it for later (it used to pop up again every week) */ /* v1.91.282: closing the trophy pop-up any other way still carries on the week (it used to strand the week, and ending it again replayed the bout) */if(m&&m.type==="whatsnew"){if(G){G.newsSeen=PATCH.id;save();}UI.modal=null;render();return;} /* v1.91.192 (Man): closing the update note just closes it — no queue of older notes after */if(m&&m.type==="avedit")UI.creator=null;if(m&&m.type==="loywish"){ACT.lwclose();return;}if(m&&m.type==="waikhru"){if(m.ph==="pick")runWaiKhru(G,"s");ACT.waidone();return;}if(m&&m.type==="lotto"&&typeof ACT.lottoskip==="function"){ACT.lottoskip();return;} /* closing the ticket sheet skips the draw */if(m&&m.back==="album"&&G){ACT.album();return;}if(m&&m.back==="gboxes"&&G){ACT.gboxes();return;}if(m&&m.type==="contest"){ACT.contestdone();return;}if(m&&m.type==="whatsnew"&&G){G.newsSeen=PATCH.id;save();}UI.modal=null;render();if(m&&m.after)m.after();},
  trup:d=>{const f=G.F[d.id];if(!f)return;const P=skSnap(d.id);if(!traitUp(G,d.id))return;save();render();skShow(d.id,P);},
  trait:d=>{const f=G.F[d.id],L=TRAITS[d.id];if(!f||!L||f.camp!=="player")return;const t=L.find(x=>x.id===d.v);if(!t||traitOf(f)===t.id)return;f.trait=t.id;save();render();toast(`${f.name}使用潜能“${t.name}"`);},
  gopen:d=>{GB.box=d.v==="loy"?"loy":d.v==="xmas"?"xmas":d.v==="four"?"four":"n";if(GB.box==="four"&&!(typeof g4On==="function"&&g4On(G))){toast("打败第一位地区冠军后，四地区扭蛋机才会开放");return;}if(GB.box==="xmas"&&!xmasOn()){toast(xmasSoon()?"圣诞抽卡12月4日中午开放":"圣诞抽卡已结束，明年见");return;}if(GB.box==="loy"&&!loyFest()){toast(loySoon()?`水灯节抽卡开放：${dayTxt(LOY_FEST.from)}`:"水灯节抽卡已结束，下次节日见");return;}const fromAlb=UI.modal&&UI.modal.type==="album";if(fromAlb)albKeep();GB.st=null;GB.ps=[];UI.gq=false;UI.modal={type:"gbox",back:fromAlb?"album":UI.modal&&UI.modal.type==="gboxes"?"gboxes":null};render();gbPreload();},
  gpull:()=>{if(GB.st)return;const cost=gbCost();if((G.dust||0)<cost){AU.sfx("ui");toast(`星屑不够，需要 ${cost}✦ · 可从赢比赛、新卡和分解重复卡获得`);return;}
    const r=GB.box==="loy"?loyPull(G):GB.box==="xmas"?xmasPull(G):GB.box==="four"?g4Pull(G):gachaPull(G);if(!r)return;save();const rr=CARDS[r.id].r;
    GB.st={res:r,id:r.id,r:rr,T:gbTimeline(rr),t0:performance.now(),fired:{},upg:rr==="SSR"&&Math.random()<.5};GB.ps=[];UI.gq=false;
    if(RM&&RM.matches)GB.st.t0-=GB.st.T.card;render();},
  gpull10:()=>{if(GB.st)return;const base=GB.box==="loy"?LG_COST:GB.box==="xmas"?XG_COST:GACHA_COST,free=GB.box==="xmas"?(G.xmasFree||0):0,need=base*Math.max(0,10-Math.min(free,10));
    if((G.dust||0)<need){AU.sfx("ui");toast(`星屑不够，需要 ${need}✦`);return;}const fn=GB.box==="loy"?loyPull:GB.box==="xmas"?xmasPull:GB.box==="four"?g4Pull:gachaPull,L=[];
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
  accept:d=>{const o=G.offers.find(x=>x.id===d.v),result=acceptOffer(G,d.v);UI.modal=null;save();if(!result.ok){toast(result.reason);render();return;}if(typeof signJuice==="function"&&signJuice(o)){render();return;}AU.sfx("sign");toast(`已接比赛：${G.F[o.a].name} vs ${G.F[o.b].name} 第${o.week}周`);render();},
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
  loan:()=>{if(!loanOk(G)){toast(loanTier(G)>=LOAN_TIERS?"最多只能借到第3阶段，先还钱吧":"还不到要借钱的时候");return;}UI.modal={type:"loan"};render();},
  loanyes:()=>{if(!takeLoan(G))return;for(const m of G.mail||[])if(m.kind==="loan"&&!m.done){m.done=true;m.took=true;}UI.modal=null;save();AU.sfx("coin");playScene([{n:"npc",who:"金盔帮手下",t:"谢谢惠顾，大哥。利息每4周涨一次，我们会常去市场那边跟您打招呼的"},{n:"coach",t:"……算了。钱到手了，就赶紧想办法还。别让它像雪球一样越滚越大"}],()=>render(),{bg:"food",look:"casual"});},
  repayloan:d=>{const a=d&&d.v?+d.v:null;if(repayLoan(G,a)){save();AU.sfx("paid");toast(G.loan>0?`归还借款 ${fmt(a)}，剩余 ${fmt(G.loan)}`:"欠金盔帮的钱还清了，松了口气");render();}},
  advice:d=>{UI.modal={type:"advice",id:d.id};render();},
  coachsheet:()=>{UI.modal={type:"coachsheet"};render();},
  coachall:()=>{if(!coachAllOn(G))return;const R=roster(G),T=coachAllTodo(R),P=coachAllPlans(R);
    for(const f of T){const A=trainAdvice(f);f.plan.preset=A.p;if(A.p!=="rest")f.plan.intensity=A.i;f.lockWeek=gameWeek(G);f.drillBonus=0;}
    for(const b of P){const c=coachPick(b);b.plan=c.pl;b.tac={...(b.tac||{}),target:c.tg};b.planSet=true;b.autoPlan=true;}
    AU.sfx("plan");UI.modal=null;save();render();toast(`师傅安排好了${T.length?` · 训练 ${T.length} 人`:""}${P.length?` · 比赛计划 ${P.length}`:""}`);},
  mastersOpen:()=>{UI.modal={type:"masters"};render();},
  hiremaster:d=>{if(hireMaster(G,d.id,d.v)){AU.sfx("hire");const f=G.F[d.id],M=MASTERS[d.v];UI.cfxIds=[d.id];save();
    UI.modal={type:"campres",k:"master",title:`已邀请${M.name}来授课`,cost:M.cost,cap:`${M.name}传授了技艺给${f.name}`,note:`${f.name}向师傅学习：${M.name} · 技能点 +1 · ${M.attrs.map(k=>(ATTRS.find(a=>a[0]===k)||[k,k])[1]).join(" ")} 提升 · 士气 +6`};render();}},
  hostshow:()=>{if(hostShow(G)){AU.cheer(1);UI.cfxIds=null;save();UI.modal={type:"campres",k:"hostshow",title:"在诗里猜拳馆办比赛",cost:SHOW_COST,note:"整晚广场都挤满了人 · 名望 +3 · 拳馆更漂亮 · 全员士气 +8"};render();}},
  cleardebt:()=>{if(clearDebt(G)){save();playScene(DEBT_CLEAR_SCENE,()=>{add(G,"kati","bond",5);render();},{bg:"gym",look:"casual"});}},
  campacts:()=>{UI.modal={type:"campacts"};render();},
  cstat:d=>{UI.modal={type:"cstat",k:d.v};render();},
  studinfo:()=>{UI.modal={type:"studinfo"};render();},
  campick:d=>{UI.modal.pick=d.v;render();},campback:()=>{UI.modal.pick=null;render();},
  campok:()=>{ACT.campact({v:UI.modal.pick});},
  xloutfit:d=>{if(!XL_LOOK.includes(d.id))return;if(d.v==="xmas"&&!(typeof xmasDressed==="function"&&xmasDressed(d.id)))return;if(d.v==="xfun"&&!(typeof xfunOk==="function"&&xfunOk(G,d.id)))return;if(d.v==="cny"&&!festOwn(G,"cny",{id:d.id}))return;xlOutOf(d.id);G.xlOut[d.id]=d.v;AU.sfx&&AU.sfx("ui");save();render();},olock2:()=>{},
  outfit:d=>{const f=G.F[d.id];if(!f||f.camp!=="player")return;if(d.v!=="base"&&!outfitOk(G,f,d.v))return;f.outfit=d.v;UI.olockHint=null;UI.oUndo=null;AU.sfx&&AU.sfx("ui");save();render();},
  olock:d=>{UI.olockHint={id:d.id,k:d.v};render();},
  outfitundo:()=>{const U=UI.oUndo;if(!U)return;for(const [id,o] of Object.entries(U.was))if(G.F[id])G.F[id].outfit=o;UI.oUndo=null;toast("全员换回了原来的衣服");save();render();},
  outfitall:d=>{const k=d.v;let n=0;const was={};for(const x of Object.values(G.F))if(x.camp==="player"&&x.canon&&KIT_MASK[x.id]&&(k==="base"||outfitOk(G,x,k))&&x.outfit!==k){was[x.id]=x.outfit||"base";x.outfit=k;n++;}if(n)UI.oUndo={by:d.id,was};
    toast(n?`${OUTFITS[k].name} · 已让全馆换上`:"大家都已经穿着这套了");AU.sfx&&AU.sfx("wear");save();render();},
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
    UI.modal={type:"confirm",title:"要买这件装饰吗？",ok:`购买 ${fmt(c)}`,no:"取消",yes:"decorbuyok",k:d.k,v:d.v,
      html:`<div class="px confirm"><b>${esc(it.name)}</b><p class="meta">${esc(CAMP_DECOR[d.k].name)} · 价格 ${fmt(c)} · 买后剩余 ${fmt(G.cash-c)}</p><p class="meta">买了就能一直用，随时可以换回原来的</p></div>`};render();},
  decorbuyok:()=>{const m=UI.modal;if(!m||m.yes!=="decorbuyok")return;const d={k:m.k,v:m.v};UI.modal=null;const c=decorPrice(G,d.k,d.v);if(buyDecor(G,d.k,d.v)){AU.sfx&&AU.sfx("build");save();toast(`已购买“${CAMP_DECOR[d.k].items[d.v].name}” ${fmt(c)}`);}render();},
  trophy:d=>{UI.modal={type:"trophy",i:+d.v};AU.sfx&&AU.sfx("ui");render();},hallall:d=>{UI.hallAll=UI.hallAll||{};UI.hallAll[d.v]=!UI.hallAll[d.v];render();},
  showcase:()=>{UI.campMenu=false;ccSnapTake();UI.modal={type:"showcase"};render();},
  /* v1.91.211 (Man: couldn't find the camp card) — tapping the camp scene opens a small camp menu; a 📸 chip sits on the scene too */
  campmenu:()=>{UI.campMenu=!UI.campMenu;render();},campback:()=>{cbGo(!UI.campBack);AU.sfx("whup");buzz(8);},
  merchfill:d=>{const [k]=String(d.v).split(":");if(merchBuy(G,d.v)){UI.msel=k;AU.sfx("coin");toast(`已订购${merchItem(k).name}，下周到货`);}render();},
  merchopen:()=>{UI.campMenu=false;UI.modal=null;UI.csub="merch";merchHelpMaybe();ACT.tab({v:"camp"});},
  merchhelp:()=>{UI.modal={type:"merchhelp"};render();},
  msel:d=>{UI.msel=d.v;render();},
  rambook:d=>{const back=UI.modal&&UI.modal.type==="fighter"?UI.modal.id:null;UI.modal={type:"rambook",back};render();G.ramNew={};save();},
  ramq:d=>{const f=G.F[d.id];if(!f||!ramKnown(f).includes(d.v))return;if(G.ramNew)delete G.ramNew[d.v];let eq=ramEquip(f);if(eq.includes(d.v)){if(eq.length<=1){toast("至少要带1套");return;}eq=eq.filter(k=>k!==d.v);}else{if(eq.length>=3){toast("最多带3套 · 先点已带的舞步取下");return;}eq=[...eq,d.v];}f.ramEq=eq;save();render();},
  merchbuyq:d=>{if(merchBuyQ(G,d.v))toast("已下单，下周送到");render();},
  merchbuy:d=>{if(merchBuy(G,d.v))toast("已下单，下周送到");render();},
  showcaseSave:()=>{campCardSave();},
  xshowAsk:()=>{ccOpt().ask=1;render();},xshowNo:()=>{ccOpt().ask=0;render();},xshowName:()=>{G.flags=G.flags||{};G.flags.xhide=G.flags.xhide?0:1;save();AU.sfx("ui");render();},xshowGo:()=>{xshowSend();},
  obseen:()=>{G.flags=G.flags||{};G.flags.obSeen=1;save();render();},
  
  decorslot:d=>{UI.decorSlot=d.v;AU.sfx&&AU.sfx("ui");render();},
  buyfac:d=>{const before=campLevel(G);if(buyFacility(G,d.v)){save();const after=campLevel(G);AU.sfx(after>before?"level":"build");toast(after>before?`拳馆升到 Lv.${after}: ${CAMP_LV_NAME[after]}!`:`强化：${FACILITIES[d.v].name} `);}},
  daeng:()=>{if(upgradeDaeng(G)){save();toast(`丹师傅进修完成 Lv.${G.fac.daeng}`);}},
  useroad:d=>{const f=G.F[d.id];if(!f||trLocked(f)||!PRESETS[d.p])return;f.plan={...f.plan,preset:d.p,intensity:d.i};UI.modal=null;save();toast(`安排：${f.name}: ${planName(d.p,d.i)} 好了，别忘了按确定`);},
  equip:d=>{if(toggleEquip(G,d.id,d.v)){AU.sfx("ui");save();render();return;}
    /* v1.91.237 (Man): all slots taken: ask which equipped skill to swap out instead of only a toast */
    const f=G.F[d.id];if(f&&equipped(f).length>=MAX_EQUIP&&f.skills[d.v]>0){UI.modal={type:"skswap",id:d.id,sk:d.v,prev:UI.modal};render();return;}
    toast(`最多可选 ${MAX_EQUIP} 个技能，先取下1招`);},
  skswapdo:d=>{const m=UI.modal;if(!m||m.type!=="skswap")return;const f=G.F[m.id];if(f&&toggleEquip(G,m.id,d.v)&&toggleEquip(G,m.id,m.sk)){AU.sfx("ui");save();const nm=(skillDef(m.id,m.sk)||{}).name||"";UI.modal=m.prev||null;render();toast(`装上 ${nm} 替换完成`);}},
  skswapclose:()=>{const m=UI.modal;UI.modal=(m&&m.prev)||null;render();},
  hirestaff:d=>{if(hireStaff(G,d.v)){AU.sfx("hire");save();toast(`${STAFF[d.v].name}加入拳馆了`);render();}},
  hiredept:d=>{if(hireDept(G,d.v)){AU.sfx("hire");save();toast(`${anyStaff(d.v).name}加入拳馆了`);render();}},
  firedept:d=>{if(fireDept(G,d.v)){save();toast(`解雇：${anyStaff(d.v).name} `);render();}},
  staffcourse:d=>{if(staffCourseGo(G,d.v)){AU.sfx("ui");save();toast(`${anyStaff(d.v).name}去进修了`);render();}},
  sttab:d=>{UI.stTab=d.v;render();},
  sgpick:d=>{if(sgPick(G,d.v)){save();toast(`本赛季目标：${SGOAL[d.v].n}`);}render();},
  frnbuild:()=>{if(frnBuild(G)){AU.sfx("build");save();toast(`外国学员宿舍 等级 ${G.frn.lv}`);}render();},
  frnhelp:d=>{if(G.frn){G.frn.help=d.v||null;if(d.v&&FRN_HELP[d.v])toast(`${G.F[d.v].name}会帮忙教外国学员`);save();}render();},
  campans:d=>{const m=(G.mail||[]).find(x=>x.id===d.id);if(!m)return;if(!clAnswer(G,m,d.v)){toast("钱不够");return;}save();toast(m.res);render();},
  ybset:d=>{UI.yb[d.id]=+d.v;render();},
  ybgo:()=>ybGo(),
  firestaff:d=>{fireStaff(G,d.v);save();toast(`解雇：${STAFF[d.v].name} `);render();},
  paydebt:()=>{if(G.cash<10000)return;const p=Math.min(10000,G.debt);G.cash-=p;G.debt-=p;save();render();},
  sign:d=>{const f=G.F[d.v];if(G.cash<f.fee)return;
    if(!d.ok&&(weeklyNet(G)-f.wage<0||G.cash-f.fee<15000)){UI.modal={type:"signwarn",id:f.id};render();return;}UI.modal=null;G.cash-=f.fee;f.camp="player";f.met=true;spFloor(f);if(f.id==="mali"){G.flags.maliIn=G.week;G.flags.maliInAbs=gameWeek(G);}add(G,f.id,"trust",5);
    if(stageOf(G.week)==="local")G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};genOffers(G,{midweek:true});save();
    playScene([{n:f.id,f:"happy",l:"train",t:f.id==="mali"?"请多指教！我要踢到全府都听见诗里猜拳馆的名字～":"签约完成。第一周的训练计划今晚会发给你"},
      {n:"kati",f:"happy",l:"train",with:f.id,t:f.id==="mali"?"欢迎你，茉莉！我们拳馆再也不冷清了！":"欢迎你，琳！……请不要数我的拳头掉下来几次哦"}],()=>render(),{bg:"gym",look:"train"});},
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
  scout:d=>{const c=scoutCost(d.v),q=c?tapeQuip(d.v):"";if(!G.F[d.v]||G.cash<c||scouted(d.v))return;const free=rinFree()&&!staffHas(G,"tape");G.cash-=c;if(free)G.rinTapeAbs=gameWeek(G);G.scoutAbs=G.scoutAbs||{};G.scoutAbs[d.v]=gameWeek(G);save();if(UI.modal&&UI.modal.type==="fplan"&&UI.fpDraft&&!UI.fpDraft.hand){/* nothing chosen by hand yet: what the tape says is set */const b=fpBooking(UI.modal.id),A=b&&b.b===d.v?planAdvice(b):null;if(A){UI.fpDraft.plan=A.pl;UI.fpDraft.target=A.tg;}}toast(q?`看过录像了 · 卖录像的：“${q}"`:"看了对手的录像，师傅帮忙记下了弱点");render();},
  corner:d=>{AU.sfx("ui");UI.fight.F.A.instr=d.v;playRound();},
  chint:()=>{UI.fight.hint=!UI.fight.hint;render();},
  repinfo:()=>{UI.modal={type:"repinfo"};render();},
  skdesc:d=>{UI.skOpen=UI.skOpen===d.v?null:d.v;render();},
  cshow:()=>{UI.fight.cshow=!UI.fight.cshow;render();},
  frev:()=>{UI.fight.rev=!UI.fight.rev;render();},
  testsave:()=>{if(!UI.tsAsk){UI.tsAsk=1;render();return;}loadTestSave("test");},
  otip:d=>{UI.modal={type:"otip",id:d.v};render();},
  losstape:d=>{const L=G.losses[+d.v];if(!L||L.watched)return;const me=G.F[L.a],op=G.F[L.b];const W={punch:"拳",kick:"腿",knee:"膝",elbow:"肘"};const bt=Object.entries(L.B.wl||{}).sort((a,b)=>b[1]-a[1])[0];
    L.watched=true;UI.modal=null;
    playScene([{n:"nar",t:`那天晚上，全馆围着老电视，放起比赛录像：${me.name}输给了${op.name}。中间摆着糯米饭和烤肉串`},
      {n:"coach",t:`停在这里，看仔细。${op.name}出${bt?W[bt[0]]:"武器"}，每次我们后退的时候。${G.player.name}看到没`},
      {n:L.a,f:"sad",l:"casual",t:TAPE_LINE[L.a]||"看到了，下次不会再犯"},
      {inject:G2=>{gainXP(G2,me,25);G2.fam=G2.fam||{};G2.fam[L.b]=Math.min(2,(G2.fam[L.b]||0)+1);save();return [{n:"nar",t:`${me.name} EXP +25 · 更了解${op.name}的路数，下次交手出招会稍微更准`}];}}],()=>{if(L.tape)tapeOpen(G.losses.indexOf(L));else render();},{bg:"gym",look:"casual"});},
  tapeopen:d=>tapeOpen(+d.v),tapego:()=>tapeGo(),tapeend:()=>tapeEnd(),
  lossrev:()=>{UI.revIdx=0;UI.modal={type:"lossrev"};render();},
  stylehelp:d=>{UI.modal={type:"stylehelp",id:d.id,back:UI.modal&&UI.modal.type!=="stylehelp"?UI.modal:null};render();},
  revpick:d=>{UI.revIdx=+d.v;render();},
  cpick:d=>{const U=UI.fight;U.pick=d.v;/* with AUTO on, another order only starts the wait again */if(U.auto&&U.stage==="corner"&&autoOK(U))autoRun(U,AUTO_WAIT[1]);else autoStop(U);render();},
  fauto:()=>{const U=UI.fight;if(!autoOK(U)||(U.stage!=="playing"&&U.stage!=="corner"))return;U.auto=!U.auto;U.F.A.autoSkill=U.auto;if(!autoBig(U.b)){SETTINGS.autoFight=U.auto;saveSettings();}AU.sfx("ui");
    if(U.auto){if(!SETTINGS.autoSeen){SETTINGS.autoSeen=1;saveSettings();toast("AUTO会帮你用技能、处理回合间休息，随时可以自己操作");}if(U.stage==="corner"){autoCorner();return;}}else autoStop(U);render();},
  cauto:()=>{const U=UI.fight,C=U&&U.care;if(!C||C.done)return;C.done=true;C.auto=true;C.q=.99;careApply(U,C);AU.sfx("ui");render();},
  cgo:()=>{const U=UI.fight;if(!U.pick){/* v1.91.41x (Man: players did not know they must pick an order) — show where to pick instead of a dead button */U.flashOpts=Date.now();render();const o=document.querySelector(".corner .opts");if(o)o.scrollIntoView({block:"center",behavior:"smooth"});AU.sfx("miss");toast("先选1个下一回合的指令，再开始回合");return;}const C=U.care;if(C&&!C.done){C.q=0;C.done=true;applyCare(U.F,0);}AU.sfx("bell1");U.F.A.instr=U.pick;U.pick=null;playRound();},
  coil:()=>{const U=UI.fight,C=U&&U.care;if(!C||C.mode!=="oil"||C.phase!=="rub"||C.done)return;if(performance.now()-C.t0>C.secs*1000){oilFinish();return;}C.taps++;AU.sfx("ui");
    const b=document.querySelector(".oilcombo b");if(b){b.textContent=C.taps;const p=b.parentElement;p.classList.remove("pop");void p.offsetWidth;p.classList.add("pop");}},
  ccard:d=>{const U=UI.fight,C=U.care;if(!C||C.mode!=="card"||C.done)return;const i=+d.v;C.flip=i;C.q=C.deck[i];C.done=true;careApply(U,C);AU.sfx(C.q>1?"level":C.q<0?"miss":"ui");render();},
  care:d=>{const U=UI.fight,C=U.care;if(!C||C.done)return;const i=C.got.length;C.got.push(d.v);const ok=C.need[i]===d.v;AU.sfx(ok?"ui":"miss");
    if(C.got.length>=C.need.length){C.done=true;const n=C.got.filter((g,k)=>g===C.need[k]).length;C.q=n===3?1:n===2?.5:0;if(C.q>=1)U.careOK=(U.careOK||0)+1;{const s0=staPts(U.F.A);applyCare(U.F,C.q);setTimeout(()=>staPop(Math.round(staPts(U.F.A)-s0)),60);}if(C.q>=1){AU.sfx("level");const me=G.F[U.b.a];popToast({kati:"神清气爽！",mali:"不累了！上吧！",rin:"身体恢复到90%了",ploy:"谢谢，我有干劲了",fah:"OK！放开手脚去打！"}[me.id]||"精神都回来了！","good");}}render();},
  towel:()=>{UI.confirmTowel=true;render();},
  towelno:()=>{UI.confirmTowel=false;UI.towelCoach=false;render();},
  towelyes:()=>{UI.confirmTowel=false;UI.towelCoach=false;const U=UI.fight;throwTowel(U.F);U.shown.push({s:"x",t:`角落：${G.F[U.b.a].name} 扔毛巾认输`});fightEnd();},
  withdraw:()=>{const U=UI.fight;try{AU.startMusic("hub");}catch(e){}G.bookings=G.bookings.filter(x=>x!==U.b);G.rep=Math.max(0,G.rep-1);add(G,U.b.a,"trust",3);
    G.log.push(`${G.F[U.b.a].name} 因伤退赛`);const done=U.done;UI.fight=null;render();done();},
  fbrawl:d=>brawlPick(+d.v),fthink:()=>thinkNext(),
  fbrawldone:()=>{const U=UI.fight;if(!U||!U.brawl)return;const F=U.F,res={sc:U.brawl.sc,stopped:U.brawl.stopped,hpA:Math.round(F.A.hp),hpB:Math.round(F.B.hp)};const done=U.done;UI.fight=null;AU.startMusic("hub");render();if(done)done(res);},
  fdone:()=>{const done=UI.fight.done,after=UI.fight.afterScene;UI.fight=null;render();playHonorQueue(()=>{if(after)playScene(after,done,{bg:after.bg||"ring",look:"fight"});else done();});},
  gatefree:()=>{G.unlocked=true;try{localStorage.setItem(GATE.key,"1");}catch(e){}save();AU.sfx("level");render();},
  gatego:()=>{const v=((document.getElementById("gatecode")||{}).value||"").toUpperCase().replace(/\s+/g,"");let ok=false;try{ok=btoa(v)===GATE.code;}catch(e){}
    if(ok){G.unlocked=true;try{localStorage.setItem(GATE.key,"1");}catch(e){}UI.gateErr=false;save();AU.sfx("level");toast("解锁了！可以进入第2年");}else{UI.gateErr=true;AU.sfx("miss");}render();},
  newseason:()=>{if(!gateOpen())return;try{AU.startMusic("hub");}catch(e){}const res=seasonResult().map(r=>({id:r.f.id,name:r.f.name,d:r.d,t:r.t,c:r.c}));const snap=JSON.stringify(G);try{newSeason(G);}catch(e){console.error("newSeason",e);G=JSON.parse(snap);toast("没能进入新的一年。存档都还在，请再试一次，或到 Discord 告诉工作人员");render();return;}const T=G.titles[G.titles.length-1];if(T)T.res=res;UI.ending=null;UI.tab="home";UI.advCache={};save();AU.startMusic("hub");
    playScene([{n:"coach",bg:"gym",t:`新赛季来了，${G.player.name}！所有人的排名重新开始算，但我们拳馆不再是从零开始了`},
      {n:"kati",f:"happy",l:"train",with:"coach",t:"今年谁都别想超过我们！走吧！"}],()=>render(),{bg:"gym",look:"train"});},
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
  AU.startMusic&&AU.startMusic("hub");render();toast(`测试存档已读取到栏位3`);}).catch(()=>{UI.tsAsk=0;render();toast("无法读取测试存档");});}
/* v1.91.71 (dev): "#demo=<name>" loads a prepared test save from saves/<name>.json into slot 3 (asks first) — for Man to play a scene without replaying the whole chapter */
(function(){const m=typeof location!=="undefined"&&(location.hash||"").match(/demo=([a-z0-9_]+)/);if(!m)return;const name=m[1];
  setTimeout(()=>{if(!window.confirm(`要把测试存档“${name}”读取到栏位3吗？
栏位3原来的存档（若有）会被覆盖`))return;
    fetch(`saves/${name}.json?v=${Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}).then(s=>{if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);fixSave(s);G=s;UI.slot=3;save();UI.modal=null;UI.title=null;UI.tab="home";
      try{history.replaceState(null,"",location.pathname+location.search+(/regiondev/.test(location.hash)?"#regiondev":""));}catch(e){}
      AU.startMusic&&AU.startMusic("hub");render();toast(`要把测试存档“${name}”已读取到栏位3`);}).catch(()=>toast("无法读取测试存档"));},1800);})();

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
  const mark={20:"区赛截止",40:"县赛截止",44:"府赛半决赛",49:"府冠军赛"};const R=roster(G);
  const spr=(id,mode)=>G.F[id]?`<canvas class="tlspr" width="56" height="56" data-sprite="${id}" data-mode="${mode}" aria-label="${esc(G.F[id].name)}"></canvas>`:"";
  const weeks=[st,st+1,st+2,st+3].filter(w=>w<=52).map(w=>{const past=w<now,cur=w===now,abs=abs0+w;
    const fights=past||cur?(G.cal||[]).filter(c=>c.wk===w&&(c.season||1)===S):[];
    const books=!past?(G.bookings||[]).filter(b=>b.week===w&&G.F[b.a]&&G.F[b.a].camp==="player"):[];
    const status=[];if(!past)for(const f of R){const inj=f.injury>0&&w<now+f.injury;const aw=typeof isAway==="function"&&f.awayAbs!=null&&abs<f.awayAbs&&isAway(G,f.id);
      if(inj)status.push(`<span class="tls inj">${faceImg(f,"xs")}<small>🩹 ${esc(f.name)}受伤</small></span>`);
      else if(aw)status.push(`<span class="tls away">${faceImg(f,"xs")}<small>${f.awayWhy==="train"?"🎒 "+esc(f.name)+"外出修行":"💔 "+esc(f.name)+"不在拳馆"}</small></span>`);}
    const T=G.tl&&G.tl[abs];if(past&&T&&T.inj)for(const id of T.inj)if(G.F[id])status.push(`<span class="tls inj">${faceImg(G.F[id],"xs")}<small>🩹 ${esc(G.F[id].name)}受伤</small></span>`);
    const ev=calEvents(w);
    const fightRow=fights.map(c=>`<div class="tlf ${c.res==="W"?"w":c.res==="L"?"l":"d"}">${spr(c.a,c.res==="W"?"win":"idle")}<span><b>${esc((G.F[c.a]||{}).name||"")}</b> vs ${esc(c.bn||(G.F[c.b]||{}).name||"")}<small>${esc(c.tierName||(TIER[c.tier]||{}).name||"")}</small></span><i>${c.res==="W"?"胜":c.res==="L"?"负":"平"}${c.type&&c.res!=="D"?` · ${esc(c.type)}`:""}</i></div>`).join("")
      +books.map(b=>`<div class="tlf nx">${spr(b.a,"guard")}<span><b>${esc(G.F[b.a].name)}</b> vs ${esc(G.F[b.b].name)}<small>${esc(b.title||b.tierName||(TIER[b.tier]||{}).name||"")}</small></span><i>比赛</i></div>`).join("");
    const log=past&&T?`<details class="tllog"><summary>${T.act?`活动：${esc(T.act)} · `:""}现金 ${T.inc-T.out>=0?"+":"−"}฿${Math.abs(T.inc-T.out).toLocaleString()}</summary>${T.log&&T.log.length?`<ul>${T.log.map(l=>`<li>${esc(l)}</li>`).join("")}</ul>`:"<p class=\"meta\">没什么特别的</p>"}</details>`:past?"<p class=\"meta tlnolog\">没有记录（这次更新之前的周）</p>":"";
    return `<section class="tlw ${past?"past":cur?"now":"fut"}"><div class="tlw-h"><b>第${w}周 </b>${cur?"<span class=\"tltag\">现在</span>":""}${mark[w]?`<span class="tlmark">${mark[w]}</span>`:""}${ev.map(e=>`<span class="tlev" title="${esc(e.t)}">${e.ic} ${esc(e.t)}</span>`).join("")}</div>
      ${fightRow||(!status.length&&!log?"<p class=\"meta tlempty\">没有比赛</p>":"")}${status.length?`<div class="tlst">${status.join("")}</div>`:""}${log}</section>`;}).join("");
  return weeks;}
/* v1.91.477 (Man, journey review): no separate timeline tab — the year chart sits on top of the fights page with this year's goal; tapping a month opens its four weeks in a window */
function fightOverviewHTML(){if(typeof casualOn==="function"&&casualOn(G))return "";const st=tlMonthStart(G.week);
  return storyRoadHTML();}
/* v1.91.478 (Man: "the chart is busy — with ten-plus fighters it will be hard; put it on the rankings page"): the season chart lives under the standings, only fighters with something on (a bout, an injury, time away) get a row, six at most until "show everyone" */
function seasonChartHTML(){if(typeof casualOn==="function"&&casualOn(G))return "";return `<section class="px card fover"><div class="card-h"><h3>赛季日历</h3><span class="meta">点月份数字查看每周</span></div>${ganttHTML(-99,true)}</section>`;}
function tlMonthBody(m){let st=m.st||tlMonthStart(G.week);st=Math.max(1,Math.min(49,st));const S=G.season||1,mo=Math.floor((st-1)/4)+1;
  return `<div class="tl-nav"><button class="btn sm" data-act="tlmove" data-v="${st-4}" ${st<=1?"disabled":""} aria-label="上个月">◂</button><div class="tl-t"><b>第${mo}月  · 第${S}年</b><small>第${st}周 –${Math.min(52,st+3)}</small></div><button class="btn sm" data-act="tlmove" data-v="${st+4}" ${st>=49?"disabled":""} aria-label="下个月">▸</button></div><div class="tl-weeks">${tlWeeksHTML(st)}</div>`;}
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
    const bars=runs(fl).map(([a,b,k])=>`<i class="gb ${k}" style="${span(a,b)};grid-row:${ri+3}" title="${k==="inj"?"受伤":k==="tr"?"外出修行":"不在拳馆"} 第${a}周${b>a?"–"+b:""}"></i>`).join("");
    const dots=(G.cal||[]).filter(c=>(c.season||1)===S&&c.a===f.id).map(c=>`<i class="gd ${c.res==="W"?"w":c.res==="L"?"l":"d"}" style="${col(c.wk)};grid-row:${ri+3}" title="第${c.wk}周: vs ${esc(c.bn||"")} · ${c.res==="W"?"胜":c.res==="L"?"负":"平"}"></i>`).join("")
      +(G.bookings||[]).filter(b=>b.a===f.id&&b.week>=now).map(b=>`<i class="gd nx" style="${col(b.week)};grid-row:${ri+3}" title="第${b.week}周: vs ${esc((G.F[b.b]||{}).name||"")}"></i>`).join("");
    return `<span class="gn" style="grid-row:${ri+3}">${faceImg(f,"xs")}<b>${esc(f.name)}</b></span><i class="grow" style="grid-row:${ri+3}"></i>${bars}${dots}`;}).join("");
  const n=R.length,last=n+3;
  const stages=[[1,20,"区赛"],[21,40,"县赛"],[41,52,"府赛"]].map(([a,b,t],i)=>`<span class="gst s${i}" style="${span(a,b)};grid-row:1">${t}</span>`).join("");
  const months=Array.from({length:13},(_,i)=>{const a=i*4+1;return `<button class="gm ${a===st?"on":""} ${now>=a&&now<a+4?"cur":""}" style="${span(a,a+3)};grid-row:2" data-act="tlmove" data-v="at${a}" aria-label="第${i+1}月 （第${a}周–${a+3})">${i+1}</button>`;}).join("");
  const cuts=[20,40,44,49].map(w=>`<i class="gcut" style="${col(w)};grid-row:3/${last}"></i>`).join("");
  const sel=st>0?`<i class="gsel" style="${span(st,Math.min(52,st+3))};grid-row:2/${last}"></i>`:"";
  return `<div class="gantt" style="--rows:${n}"><span class="gn gh" style="grid-row:1/3"><small>第${S}年 </small></span>${stages}${months}${sel}${cuts}${rows}<i class="gnow" style="${col(now)};grid-row:2/${last}" title="本周（${now})"></i></div>
   ${compact&&(more>0||UI.ganttAll)?`<button class="linkbtn gmore" data-act="ganttall">${UI.ganttAll?"只显示有安排或受伤的选手":`显示全部（还有 ${more} 人）`}</button>`:""}${compact&&!R.length?"<p class=\"meta\">本赛季还没有选手出赛、受伤或外出</p>":""}<p class="glegend"><span><i class="gd w"></i>胜</span><span><i class="gd l"></i>负</span><span><i class="gd nx"></i>有比赛</span><span><i class="gb inj"></i>受伤</span><span><i class="gb tr"></i>修行</span><span><i class="gb aw"></i>不在拳馆</span><span><i class="gnow"></i>本周</span></p>`;}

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
 ["train","🥊","钢铁练习生","训练次数（全馆）",[30,100,250,500,1000,2000,3500,5000,7500,10000],M=>M.train||0],
 ["landed","💥","百发百中","拳台上命中的攻击",[50,200,500,1000,2500,5000,10000,20000,35000,50000],M=>M.landed||0],
 ["wins","🏆","拳台之王","胜场数",[1,5,10,25,50,100,150,200,300,500],M=>M.wins||0],
 ["kos","⚡","KO老大","KO胜",[1,3,5,10,20,35,50,75,100,150],M=>M.kos||0],
 ["streak","🔥","不灭之火","连续登录天数（最高）",[2,3,7,14,30,50,100,150,250,365],M=>M.streak||0],
 ["earned","💰","拳馆大老板","拳馆累计收入",[10000,50000,100000,250000,500000,1000000,2000000,3500000,5000000,10000000],M=>M.earned||0],
 ["upsets","🐯","巨人杀手","赢过更强的对手",[1,3,5,10,20,35,50,75,100,150],M=>M.upsets||0],
 ["teach","📚","倾囊相授","开特别课的周数",[1,3,5,10,20,30,50,75,100,150],M=>M.teach||0],
 ["merit","🪷","积德之人","早晨布施的周数",[1,3,5,10,20,30,50,75,100,150],M=>M.merit||0],
 ["bond","💬","拳馆人气王","聊天和相处的次数",[3,10,25,50,100,150,250,400,600,1000],M=>(M.chats||0)+(M.hangs||0)],
 ["cards","🃏","收藏家","卡册里的卡",[1,5,10,20,35,50,75,100,140,184],()=>typeof CARDS!=="undefined"?Object.keys(G.cards||{}).filter(k=>CARDS[k]).length:0],
 ["weeks","📅","不打烊的拳馆","经营拳馆的周数",[4,10,26,52,78,104,156,208,260,520],M=>M.weeks||0]];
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
  return `<div class="achwall"><div class="achh"><b>成就奖章</b><small>${got}/${ACHV.length*10} 阶 · 每升一阶都能得星屑 ✦</small></div>
   <div class="achgrid">${L.map(([A,s])=>`<button class="achc${s.lv?"":" off"}" data-act="achinfo" data-v="${A[0]}">${achBadge(A,s.lv)}<b>${A[2]}</b><span class="achbar"><i style="width:${Math.round(s.p*100)}%"></i></span><small>${s.nx?`${achNum(s.v)}/${achNum(s.nx)}`:"全部达成！"}</small></button>`).join("")}</div></div>`;}
function achInfoHTML(k){const A=ACHV.find(a=>a[0]===k);if(!A)return "";const s=achState(A);
  return `<div class="achinfo">${achBadge(A,s.lv,"big")}<h2>${A[2]}</h2><p class="meta">${A[3]} · 现在 ${achNum(s.v)}</p>
   <ol class="achtiers">${A[4].map((x,i)=>`<li class="${i<s.lv?"ok":i===s.lv?"next":""}"><span>阶段 ${i+1}</span><b>${achNum(x)}</b><small>+${achDust(i+1)} ✦</small></li>`).join("")}</ol></div>`;}
function achCardHTML(a,k){const A=ACHV.find(x=>x[0]===a.k);if(!A)return "";
  return `<div class="whms achnew" style="--k:${k}">${achBadge(A,a.lv,"sm")}<div><b>解锁 ${A[2]} 等级 ${a.lv}!</b><small>${A[3]} · 达到 ${achNum(A[4][a.lv-1])} · 获得 <span class="goldt">+${a.dust} ✦ 星屑</span></small></div></div>`;}
Object.assign(ACT,{achinfo:d=>{UI.modal={type:"achinfo",k:d.v};render();}});
const msN=n=>Math.round(n).toLocaleString("en-US");
const MS_DEF=[ /* [key, thresholds, icon, text(n, name), small line] — per-fighter keys start with "f:" */
 ["f:train",[30,60,100,200,300,500,750,1000,1500,2000,3000],"🥊",(n,nm)=>`训练${nm}已经 ${msN(n)} 次了！`,"每周6天的训练全都算"],
 ["f:landed",[50,100,250,500,1000,2000,3500,5000,10000],"💥",(n,nm)=>`${nm}已经打中 ${msN(n)} 次了！`,"拳台上打中的拳、腿、膝、肘全都算"],
 ["f:wins",[1,3,5,10,15,25,50,75,100],"🏆",(n,nm)=>n===1?`${nm}赢下第一场比赛！`:`${nm}已经赢了 ${n} 场！`,"每一场胜利，都来自每天的训练"],];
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
  return `<div class="whnear"><span>${A[1]}</span><div><small>${A[2]} 等级 ${s.lv+1}：还差 ${achNum(s.nx-s.v)} · ${A[3]}</small><i style="--p:${Math.round(s.p*100)}%"></i></div></div>`;}
const WH_HEAD={ko:["KO！{n}让全场都站起来了","{n}没等判定就分出胜负！我们拳馆是真本事"],
  win:["{w}胜！你的拳馆势头正旺","{n}拿下胜利！全馆沸腾了","赢了！诗里猜拳馆的名字又开始响亮了"],
  record:["新纪录！拳馆史上最强","突破纪录！拳馆实力创新高","从来没有这么强过！"],
  big:["你的拳馆变强了！","这周练得很扎实","一滴汗都没白流"],
  small:["你的选手又成长了一步","小小一步也是一步","一级一级，慢慢往上爬"],
  loss:["输没关系，别停下就行。丹师傅说，每个冠军都输过","今天的伤，是明天的课","倒下了再站起来，这才是泰拳手"],
  rest:["休息也是训练，肌肉是在休息时长出来的","这周是充电，为了下次冲得更远","身体想休息，心却能打满100%"]};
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
  const ghost=mode==="rocket"?`<i class="wh-ghost" style="--g:${H({pw:prevMax})}"><small>原纪录</small></i>`:"";
  const deco=mode==="climb"&&pct>0?`<em class="wh-badge">+${pct}%</em><span class="wh-shine"></span>`:mode==="rocket"?`<em class="wh-rib">新纪录！</em><span class="wh-shine"></span>`:mode==="bricks"?`<span class="wh-crown"></span><span class="wh-tw" style="--x:-14px;--y:-22px;--dl:0s"></span><span class="wh-tw" style="--x:14px;--y:-28px;--dl:.5s"></span><span class="wh-tw" style="--x:2px;--y:-36px;--dl:.9s"></span>`:"";
  return `<div class="whero m-${mode}${pend?" pend":""}" data-mode="${mode}" data-prev="${H(prev)}"><div class="wh-top"><div class="wh-t"><small>你的拳馆实力</small><b>${head}</b><em>${gain>0?`你的选手合计变强 +<b class="whn" data-to="${gain.toFixed(1)}">${gain.toFixed(1)}</b>`:"这周没有选手做高强度训练"}${pct>0&&chart?` · <span class="nw">成长 <b class="whn" data-to="${pct}" data-dec="0">${pct}</b>%</span>，时间 ${n-1} 周`:""}</em></div>
    <span class="wh-streak${st>1?" hot":""}" title="连续登录 ${st} 天">🔥<b>${st}</b><small>连续天数</small></span></div>
   ${!chart?`<div class="wh-delta">拳馆实力 <b class="num">${pts[0].pw.toFixed(1)}</b><i>→</i><b class="num now whn" data-from="${pts[0].pw.toFixed(1)}" data-to="${now.pw.toFixed(1)}">${now.pw.toFixed(1)}</b><small>${pts.length>=3?"拳馆实力好几周没动了，练狠一点试试":"拳馆实力曲线从第3周开始显示"}</small></div>`
    :`<div class="wh-chart" style="--n:${n}">${ghost}${line}${pts.map((p,i)=>`<div class="wh-bar${i===n-1?" now":""}" style="--h:${H(p)}%;--d:${i*.06}s"><i>${i===n-1?deco:""}<u class="whv">${p.pw.toFixed(1)}</u></i><small>${i===n-1?"现在是":`<span class="wl">第${p.w}周 </span>`}</small></div>`).join("")}</div>
    <div class="wh-trend"><span>${n-1} 周前 <b class="num">${pts[0].pw.toFixed(1)}</b></span><i></i><span>现在 <b class="num goldt">${now.pw.toFixed(1)}</b></span><em class="${now.pw-pts[0].pw>=0?"up":"dn"}">${now.pw-pts[0].pw>=0?"+":""}${(now.pw-pts[0].pw).toFixed(1)}</em></div>`}
   ${ach.length||ms.length?`<div class="whmsl">${ach.map(achCardHTML).join("")}${ms.map(msCardHTML).join("")}${achMore?`<small class="achmore">另外还解锁 ${achMore} 枚奖章 · 可在奖杯室查看</small>`:""}</div>`:msNearHTML()}</div>`;}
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
const POSTER_VENUE={semi:"府庙会拳台",final:"府庙会拳台",champ:"冠军赛拳台",tigerfin:"黄金虎拳台",dream:"梦中拳台",lab:"维克特测试拳台"};
const WCLASS={A:{lb:130,kg:58.97,name:"超羽量级"},B:{lb:118,kg:53.52,name:"雏量级"}};
const POSTER_SCALE_PX=pxIcon(["....kkkk....","....kyyk....","..kkkkkkkk..",".kwwwwwwwwk.",".kwkkkkkkwk.",".kwkyyyykwk.",".kwkkkkkkwk.",".kwwwwwwwwk.",".kwwwwwwwwk.",".kkkkkkkkkk.","..kk....kk..","............"],{"k":"#2a2140","w":"#e9e4f5","y":"#ffd34d"});
function posterDue(G){return (G.bookings||[]).find(b=>POSTER(b)&&!b.pst&&G.F[b.a]&&G.F[b.a].camp==="player"&&G.F[b.b]&&b.week>=G.week)||null;}
/* v1.91.512 (Man, with a ONE fight-night poster as the reference): a modern fight-night poster — dark arena, gold light rays,
   both fighters big and half-body as crisp pixel sprites facing each other (red corner left, blue right), ring ropes behind,
   names huge at the bottom with a VS badge, then only weight · rounds, date/time and venue (no undercard, tickets or sponsors) */
function posterCamp(f){return f.camp==="player"?"诗里猜":f.gymName||(f.lab?"维克特":f.canon&&f.camp==="rival"?"黄金虎":"");}
function posterSpr(f,cls,w,h){return `<canvas class="ppspr ${cls}" width="${w}" height="${h}" data-sprite="${f.id}" data-mode="guard" data-half="1" data-px="1"${cls==="b"?' data-flip="1"':""} aria-hidden="true"></canvas>`;}
function posterTitle(b){return b.title||(b.tierName)||(TIER[b.tier]&&TIER[b.tier].name)||"大战";}
function posterHTML(b,big){const me=G.F[b.a],op=G.F[b.b];if(!me||!op)return "";const C=WCLASS[me.div]||WCLASS.A;
  const when=b.week===G.week?"今晚！":`第${b.week}周  · 第${G.season||1}年`,ttl=esc(posterTitle(b));
  const S=big?[320,400]:[160,200];
  return `<div class="poster ${big?"big":"sm"}" role="img" aria-label="比赛海报 ${ttl} ${esc(me.name)} 对 ${esc(op.name)}">
    <div class="pprays" aria-hidden="true"></div><div class="pprope" aria-hidden="true"><i></i><i></i><i></i></div>
    ${posterSpr(me,"a",S[0],S[1])}${posterSpr(op,"b",S[0],S[1])}<div class="ppfade" aria-hidden="true"></div>
    <div class="pptop">${big?`<small>诗里猜推广 presents</small>`:""}<span class="pplogo"><i>泰拳名将赛</i><b>${ttl}</b></span></div>
    <div class="ppbot"><div class="ppnames"><b class="ppn a">${esc(me.name)}</b><span class="ppvs">VS</span><b class="ppn b">${esc(op.name)}</b></div>
      <div class="ppcls">级别 ${C.lb} 磅 · ${b.rounds||5} 回合 · 主赛</div>
      <div class="ppwhen">${when}${big?` · 19时`:""}</div>
      ${big?`<div class="ppven">${POSTER_VENUE[b.tier]||"拳台"} · 拜师舞 · 现场鼓乐</div>`:""}</div></div>`;}
function posterModalHTML(m){const b=(G.bookings||[]).find(x=>x.id===m.bid);if(!b){UI.modal=null;return "";}
  return `<h2 class="sr">比赛海报</h2>${posterHTML(b,true)}<div class="center endbtns"><button class="btn" data-act="postersave" data-v="${b.id}">保存图片</button><button class="btn primary" data-act="closeModal">关闭</button></div>`;}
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
    const u=URL.createObjectURL(bl),a=document.createElement("a");a.href=u;a.download="muaythaimoe_poster.png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast("海报已保存");},"image/png");
  try{const b=(G.bookings||[]).find(z=>z.id===bid);window.MTM_STATS&&MTM_STATS.track("poster_save",{tier:b&&b.tier});}catch(e){}}
/* weigh-in: a stable weight per fighter just under her class limit (Mali 49 kg per the design pack) */
function weighKg(f,c){const C=WCLASS[f.div]||c||WCLASS.A;if(f.id==="mali")return 49.0;let h=0;for(const c of String(f.id))h=(h*31+c.charCodeAt(0))%997;return Math.round((C.kg-.3-(h%12)/10)*10)/10;}
const WEIGH_LINE=["轻松过关，去吃饭吧","刚好卡在上限，不用再发汗了","今晚不准吃烤肉火锅","身体轻，脚步会很快"];
function weighHTML(b){if(!POSTER(b))return "";const me=G.F[b.a],op=G.F[b.b],C=WCLASS[me.div]||WCLASS.A;
  return `<div class="weigh px">${POSTER_SCALE_PX}<span><b>过磅合格</b> · 级别 ${C.lb} 磅（${C.kg.toFixed(1)} 公斤）<small>${esc(me.name)} ${weighKg(me).toFixed(1)} 公斤 · ${esc(op.name)} ${weighKg(op,C).toFixed(1)} 公斤 · ${coachNm()}: ${WEIGH_LINE[(b.week+(G.season||1))%WEIGH_LINE.length]}</small></span></div>`;}
