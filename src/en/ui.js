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
const SURPRISE=/^(…)?\s*(Who|Huh|What[!?]|Eh|Wait|Whoa|Eek|Really\?|ใครน่ะ|ห้ะ|หา[!?]|เอ๊ะ|อ๊ะ|อะไรนะ|จริงเหรอ|ตะ… |เดี๋ยว|ว้าย|อุ๊ย)/;
const moodFor=(mood,look,text)=>{if(look==="thai"||look==="xmas")return mood;if(mood==="surprised")return look==="casual"?"flustered":"surprised";
  if(look!=="casual"&&mood==="flustered")return SURPRISE.test(text||"")?"surprised":"shy";return mood;};
const FMOOD=m=>m==="surprised"?"flustered":m==="pout"?"sad":["happy","sad","angry"].includes(m)?m:"happy";
/* v1.91.412 (Man): in Quick Mode the coach is Chomphu, a friend who pulls you in as manager (Kru Daeng's daughter, never said outright). Story Mode keeps Kru Daeng. */
const QCOACH_NAME="Chomphu",qCoachOn=()=>typeof casualOn==="function"&&typeof G!=="undefined"&&casualOn(G),coachNm=()=>qCoachOn()?QCOACH_NAME:"Kru Daeng";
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
function art2Hint(id,o){const C=CARDS[id];if(C.g||C.lg||C.g4)return "Upgrade card to Lv.3";const left=ART2_WK-(absWeek(G)-(o.wk??0));return `${Math.max(1,left)} weeks`;}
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
  d.innerHTML=`<div class="px"><h3>This game is open in another tab</h3><p>The latest save is in that tab. This page has stopped saving so it won't overwrite it.</p><div class="ctrl"><button class="btn primary" type="button" data-tab="load">Load the latest save</button><button class="btn" type="button" data-tab="here">Play here instead</button></div></div>`;
  d.addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;e.stopPropagation();if(b.dataset.tab==="load")location.reload();else{tabClaim(UI.slot);save();}});document.body.appendChild(d);}
try{addEventListener("storage",e=>{if(typeof G!=="undefined"&&G&&UI.slot&&tabSlot===UI.slot&&e.key===tabKey(UI.slot)&&e.newValue&&e.newValue!==TAB_ID)tabWarn(true);});}catch(e){}
function saveFailed(){if(Date.now()-saveWarnAt<60000)return;saveWarnAt=Date.now();toast("Couldn't save: this browser's storage is full · Back up your save as a file in Settings first");try{render();}catch(e){}}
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
  (async()=>{try{const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;if(dl){await dl.save({filename:fn,data});toast("Save exported");return;}}catch(e){if(e&&e.code==="declined")return;}
    try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download=fn;document.body.appendChild(a);a.click();a.remove();toast("Save exported");}catch(e){toast("Export failed");}})();}
function importSave(file){const r=new FileReader();r.onload=()=>{try{let s=JSON.parse(r.result);if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);const i=UI.slot||1;fixSave(s);G=s;UI.slot=i;tabClaim(i);save();UI.modal=null;UI.title=null;UI.tab="home";AU.startMusic("hub");render();toast(`Imported save into slot ${i}`);}catch(e){toast("Invalid save file");}};r.readAsText(file);}
function loadSlot(i){try{const s=localStorage.getItem(slotKey(i));return s?(typeof I18N_FIX==="function"?I18N_FIX(JSON.parse(s)):JSON.parse(s)):null;}catch(e){return null;}}
function loadSave(){for(let i=1;i<=SLOTS;i++){if(loadSlot(i))return loadSlot(i);}return null;}
function clearSave(i=UI.slot){try{if(i)localStorage.removeItem(slotKey(i));}catch(e){}}
function slotInfo(s){if(!s)return "Empty";const d=s.savedAt?new Date(s.savedAt):null;
  return `${esc(s.player.name)} · Week ${Math.min(s.week,52)} · ${fmt(s.cash)} · Camp Lv.${campLevel(s)}${d?` · ${d.toLocaleDateString("th-TH",{day:"numeric",month:"short"})} ${d.toLocaleTimeString("th-TH",{hour:"2-digit",minute:"2-digit"})}`:""}`;}
/* v1.91.520 (Man): one save = one card = one big button; deleting is a separate mode so it can't be hit by accident */
function slotsHTML(mode){const rows=[],load=mode==="load",dm=load&&UI.slotDel;for(let i=1;i<=SLOTS;i++){const s=loadSlot(i),bk=!s&&load?bakInfo(i):null,d=s&&s.savedAt?new Date(s.savedAt):null;
    const act=load?(s?(dm?"askdelslot":"loadslot"):bk?"bakslot":""):"pickslot",lab=load?(s?(dm?"Delete":"Load"):bk?"Restore":""):s?"Overwrite":"Select";
    const info=s?`<b>${esc(s.player.name)}<em>Week ${Math.min(s.week,52)}</em></b><span class="sl-m"><i class="goldt">${fmt(s.cash)}</i><i>Camp Lv.${campLevel(s)}</i></span>${d?`<small>${d.toLocaleDateString(CUR_LANG==="en"?"en-GB":CUR_LANG==="ja"?"ja-JP":CUR_LANG==="zh"?"zh-CN":"th-TH",{day:"numeric",month:"short"})} ${d.toLocaleTimeString("th-TH",{hour:"2-digit",minute:"2-digit"})}</small>`:""}`:`<b>Empty</b>${bk?`<small>Older save: week ${bk.week} (v${esc(String(bk.ver))}) to restore</small>`:""}`;
    rows.push(`<button class="slot ${s?"":"empty"}${dm?" del":""}" ${act?`data-act="${act}" data-v="${i}"`:"disabled"}><span class="sl-i">${i}</span><span class="sl-t">${info}</span>${lab?`<span class="sl-go ${load&&!dm?"":s?"warn":""}">${lab}</span>`:""}</button>`);}
  const del=UI.delSlot?`<div class="confirm px"><b>Delete save slot ${UI.delSlot}?</b><p class="meta">This can't be undone</p><div class="mfoot"><button class="btn ghost" data-act="canceldel">Cancel</button><button class="btn primary" data-act="delslot">Delete</button></div></div>`:"";
  const ow=UI.owSlot?`<div class="confirm px"><b>Overwrite save slot ${UI.owSlot}?</b><p class="meta">The old game in this slot will be lost</p><div class="mfoot"><button class="btn ghost" data-act="cancelow">Cancel</button><button class="btn primary" data-act="confirmow">Start a new game here</button></div></div>`:"";
  return `<h2>${mode==="load"?"Load game":"Choose a save slot for the new game"}</h2><div class="slots">${rows.join("")}</div>${del}${ow}${load&&!UI.delSlot?`<div class="slfoot"><a class="btn ghost" href="./rescue-save.html">Move save by code</a>${loadSave()?`<button class="btn ghost" data-act="slotdel">${dm?"Cancel":"Delete a save"}</button>`:""}</div>`:""}`;}

// ---------- small components ----------
function faceImg(f,cls=""){if(typeof G!=="undefined"&&G&&f&&f.id&&typeof isMonoT==="function"&&isMonoT(G,G.F[f.id]||f))cls+=" monoav";return f.canon||f.id==="pailin"||(f.id==="prod_B"&&typeof casualOn==="function"&&casualOn(G))||REGIONAL_IDS.includes(f.id)?`<img class="face ${cls}" style="--c:${f.color}" src="${faceSrc(f.id,"happy")}" alt="${esc(f.name)}">`:
  `<canvas class="face npcface ${cls}" width="96" height="96" data-sprite="${f.id}" data-mode="guard" style="--c:${f.color}" aria-label="${esc(f.name)}"></canvas>`;}
// v1.86: heart level — one heart, the level number, a gauge to the next level
function hearts(b,f){f=f||{bond:b};const H=heartLv(f),cap=!H.max&&!!(G&&f.id&&heartCapped(G,f)),pct=H.max||cap?100:Math.round(H.into/H.need*100),left=Math.max(0,Math.ceil((H.need-H.into)*2)/2);
  return `<span class="hearts hlv${cap?" hcap":""}${G&&f.id&&typeof isMonoT==="function"&&isMonoT(G,f)?" hmono":""}" title="Bond ${Math.round(H.total)} · ${H.max?"maxed":cap?`hearts full for this chapter (cap Lv.${heartCapLv(G)})`:`${left} to Lv.${H.lv+1}`}"><i class="hp" style="--p:1"></i><b class="hlvn">Lv.${H.lv}</b><i class="hgauge"><i style="width:${pct}%"></i></i><small class="${G&&f.id&&relIsStatus(G,f)?"hstat":""}">${G&&f.id?relLabel(G,f,H.lv,true):heartTier(H.lv)}</small></span>`;}
function bar(label,v,color,txt){return `<div class="bar"><span>${label}</span><i style="--v:${clamp(v,0,100)}%;--bc:${color}"></i><b class="num">${txt??Math.round(v)}</b></div>`;}
function mini(v,color){return `<i class="mini" style="--v:${clamp(v,0,100)}%;--bc:${color}"></i>`;}
/* v1.88: an opponent shows her strength level, coloured against our best fighter in her division (red = stronger) */
function lvTone(f){if(!G||!f||f.camp==="player")return null;const I=lvInfo(f);if(I.rate==null)return null;
  return I.me?verdictOf(I.rate,I.me,f):null;}
function xpBar(f){if(f.camp!=="player"&&!f.canon){const t=lvTone(f);return `<div class="xp"><span class="lv${t?" lt-"+t.c:""}">Lv.${lvOf(f)}</span>${t?`<span class="pill ${t.c}">${t.t}</span>`:""}</div>`;}const need=xpNeed(f.lvl);return `<div class="xp"><span class="lv">Lv.${f.lvl}</span><i style="--v:${f.lvl>=MAX_LV?100:clamp(f.xp/need*100,0,100)}%"></i><span class="num dim">${f.lvl>=MAX_LV?"MAX":`${Math.round(f.xp)}/${need}`}</span>${f.sp>0&&f.camp==="player"?`<button class="spchip" data-act="ptab" data-v="skill">★ ${f.sp} skill pts</button>`:""}</div>`;}
function formHTML(f){return `<span class="form">${f.form.map(r=>`<i class="${r}">${r==="W"?"W":r==="L"?"L":"D"}</i>`).join("")||'<span class="dim">—</span>'}</span>`;}
/* v1.91.578: a province champion is drawn fresh for every trip and showed 0-0-0. A made-up past is shown with her real bouts on top; only for show, the numbers the fight reads stay hers */
const rec=f=>{const h=f.rg&&f.camp==="quest"&&f.id&&f.id.startsWith("rg_")?stableHash(f.rg+"|"+f.name+"|rec")>>>0:0,b=h?[21+h%14,3+(h>>>5)%6,(h>>>9)%3]:[0,0,0];return `${f.rec.w+b[0]}-${f.rec.l+b[1]}-${f.rec.d+b[2]}`;};
/* v1.91.514 (Man: "it's hard to find my fighters' win/loss record — it matters a lot in Muay Thai"): the record shown big on the profile and small on every fighter chip */
const recKO=f=>{try{return ((G.ms&&G.ms.f&&G.ms.f[f.id])||{}).kos||0;}catch(e){return 0;}};
const recChip=f=>{const r=f.rec||{w:0,l:0,d:0};return `<span class="frec" title="Won ${r.w} · lost ${r.l} · draws ${r.d}"><b class="w">${r.w}</b>-<b class="l">${r.l}</b>${r.d?`-<b>${r.d}</b>`:""}</span>`;};
const recStrip=f=>{const r=f.rec||{w:0,l:0,d:0},n=r.w+r.l+r.d,ko=f.camp==="player"?recKO(f):null,pct=n?Math.round(r.w/n*100):0;
  /* v1.91.514 (Man: "don't let the record wreck the old layout"): one line in the header's own meta style, no boxes */
  return `<div class="frecs meta">Wins <b class="w">${r.w}</b> · Losses <b class="l">${r.l}</b> · Draws <b>${r.d}</b>${ko?` · KO wins <b class="k">${ko}</b>`:""}${n?` · won ${pct}%`:""}${(f.wst||0)>=2?` · <b class="hot">Win streak ${f.wst}</b>`:""}</div>`;};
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
const LOAD_TIPS=["Counter-train before a fight and the opponent's main weapon lands less often","\"Endurance\" = stamina + durability. The higher it is, the less she fades in the last rounds","Scout your opponent first to know which counter-training to do","Each girl has two hidden powers. Switch between them on the skill page",
  "Use duplicate cards to level up, or break them into stardust on the card page","Decorations in the year's lucky colour score extra in the camp beauty contest","Reach ♥ Lv.7 to unlock a girl's signature move",
  "Fighters above 70 fatigue can get hurt in training. Let them rest","Tap a week on the calendar to see birthdays and festivals"];
function saveArt(){const S=new Set(),add=u=>{if(u)S.add(u);};
  /* only what the camp screen shows first: faces, the camp sprites of girls in the camp, the gym and the camp */
  add(`${ASSET}coach_face.webp`);add(ASSET+gymBg());add(`${ASSET}bg_camp.webp`);
  /* v1.92: the sprite camp this save shows (house, dorm, decor, sky) and Kru Daeng, so the camp opens already drawn */
  try{if(typeof campArtPlan==="function")campArtFiles(campArtPlan(G),campMood(G)).forEach(n=>add(`${ASSET}camp/${n}.webp`));add(`${ASSET}coach_daeng_sheet.webp`);}catch(e){}
  for(const id of CANON_IDS){const f=G.F[id];if(!f||!(f.camp==="player"||f.met))continue;add(`${ASSET}${id}_happy_face.webp`);add(faceSrc(id,"happy","casual"));if(f.camp==="player")add(`${ASSET}${id}_sheet.webp`);}
  return [...S];}
function loadScrHTML(){const L=UI.loadScr,pc=L.total?Math.round(L.n/L.total*100):100;
  const lg=WARMED[`${ASSET}logo.webp`]||IMGS["logo.webp"];return `<div class="ldscr"><div class="ldbox">${lg&&lg.complete&&lg.naturalWidth?`<img src="${ASSET}logo.webp" alt="Muay Thai Moe">`:`<h2>MUAY THAI MOE</h2>`}<div class="ldbar"><i style="width:${pc}%"></i></div><p class="ldn">${L.scene?"Loading scene…":"Getting the camp ready…"} <span>${L.n}/${L.total}</span></p><p class="ldtip">💡 ${esc(L.tip)}</p></div></div>`;}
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
  {sel:".hud .stats",t:"This is your <b>cash</b>. If it runs out, the camp closes! Your <b>fame</b> is under the camp picture. First goal: reach the <b>sub-district top 4</b> by week 20."},
  {sel:".guide",t:"Work through <b>Kru Daeng</b>'s list one item at a time."},
  {sel:".endweek",t:"When you're done, press <b>End week</b>. A <b>temple-fair show bout</b> is waiting this first week. Let's go!"}];
function spotPaint(){document.querySelectorAll(".spot-ov").forEach(e=>e.remove());if(UI.spot==null||!G||UI.scene||UI.fight||UI.modal||!document.querySelector(".hud"))return;
  const st=SPOT[UI.spot];if(!st){UI.spot=null;G.seen.spot=true;save();return;}const el=document.querySelector(st.sel);if(!el){UI.spot++;spotPaint();return;}
  const main=document.querySelector("main");if(main&&main.contains(el)){const r0=el.getBoundingClientRect(),m0=main.getBoundingClientRect();if(r0.bottom>innerHeight-150||r0.top<m0.top)main.scrollTop+=r0.top-m0.top-60;}
  const r=el.getBoundingClientRect(),pad=6,ov=document.createElement("div");ov.className="spot-ov";
  const below=r.top+r.height/2<innerHeight/2;
  ov.innerHTML=`<div class="spot-hole" style="left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px"></div>
   <div class="spot-box px" style="${below?`top:${Math.min(innerHeight-190,r.bottom+pad+12)}px`:`bottom:${Math.min(innerHeight-190,innerHeight-r.top+pad+12)}px`}">
    <div class="spot-ic" aria-hidden="true"></div><p>${st.t}</p>
    <div class="spot-ft"><span class="meta">${UI.spot+1}/${SPOT.length}</span><button class="btn sm ghost" data-act="spotskip">Skip</button><button class="btn sm primary" data-act="spotnext">${UI.spot===SPOT.length-1?"Let's go!":"Next ▸"}</button></div></div>`;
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
  return `<div class="inapp px" role="note"><b>🎮 Open in ${k==="fb_ios"?" Safari":k==="line"?" your browser":" Chrome"} runs smoother and keeps your save</b>
   ${go?`<a class="btn sm gold" href="${go}" onclick="try{MTM_STATS.track('inapp_open',{k:'${k}'})}catch(e){}">Open now</a>`:`<small>Tap <b>⋯</b> at the top right, then choose <b>“Open in browser”</b></small>`}
   <button class="inx" data-act="iaclose" aria-label="Close">✕</button></div>`;}
/* v1.91.578: a first visit goes straight into the story, so the menu with the demo was never seen — the way into it stands on the first page too, for people without a camp */
const taTry=sv=>!sv&&(REGION_LIVE||/regiondev/.test((typeof location!=="undefined"&&location.hash)||""))?/* the same test as trialOn(); trial.js is not read yet when the first page is drawn */`<button class="ttry px" data-act="titletry"><b>${"Try the Four Regions"}</b><i>NEW</i></button>`:"";
function titleHTML(){const sv=loadSave();
  return `<div class="title ${UI.title==="tap"?"t-tap":"t-menu"}" ${UI.title==="tap"?'data-act="tapstart"':""}>
   <picture class="tart" aria-hidden="true"><source media="(orientation:portrait)" srcset="${ASSET}poster_m.webp"><img src="${ASSET}poster_d.webp" alt=""></picture>
   <div class="tshade" aria-hidden="true"></div>
   <div class="sparks" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${(i*0.7)%6}s;--s:${6+(i*13)%7}s"></i>`).join("")}</div>
   <div class="tfront"><h1 class="tlogo"><img src="${ASSET}logo.webp" alt="Muay Thai Moe — The Women's Muay Thai Management Simulator"></h1>
   <div class="tmid">${UI.title==="tap"?`<button class="tapstart" data-act="tapstart">TAP TO START</button><p class="tsub">Tap anywhere to play</p><p class="ttag">Run a women’s Muay Thai camp · train fighters · win bouts<br><b>Free in your browser, no sign-up</b></p>${taTry(sv)}${typeof onlineLineHTML==="function"?onlineLineHTML():""}`:
   `<nav class="tmenu" aria-label="Main menu">${typeof twHTML==="function"?twHTML(sv):""}
     <div class="tm-row tm-row2"><button class="tm-sub" data-act="settings">${typeof PXI_GEAR!=="undefined"?PXI_GEAR:""}<span>Settings</span></button>${typeof hofBtnHTML==="function"?hofBtnHTML(1):""}</div>${TEST_HOST?`<button class="tm-test" data-act="testsave">${UI.tsAsk?"Tap again to load (replaces slot 3)":"Play the test save"}</button>`:""}</nav>${typeof onlineLineHTML==="function"?onlineLineHTML():""}`}</div></div>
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
  el.innerHTML=`<video muted playsinline preload="auto" disablepictureinpicture></video><video muted playsinline preload="auto" disablepictureinpicture poster="${clip(0,"_0.webp")}" src="${clip(0,".mp4")}"></video><div class="ta-front"><span class="tapstart ta-tap">TAP TO START</span><p class="tsub">Tap to start</p></div>`;
  {const t=taTry(loadSave());if(t)el.querySelector(".ta-front").insertAdjacentHTML("beforeend",t);}document.body.appendChild(el);ATTRACT.el=el;
  /* v1.91.360 (Man): pixel speaker button — browsers allow no sound before the first tap, so this one turns the title music on without starting the game */
  const sb=document.createElement("button");sb.className="ta-snd px";sb.type="button";sb.setAttribute("aria-label","Music on");sb.innerHTML=TA_SND(false);document.body.appendChild(sb);ATTRACT.snd=sb;
  sb.addEventListener("pointerdown",e=>e.stopPropagation());
  sb.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();ATTRACT.on=!ATTRACT.on;
    if(ATTRACT.on){if(!SETTINGS.music)SETTINGS.music=true;AU.resume();AU.startMusic("title");}else AU.stopMusic();
    sb.innerHTML=TA_SND(ATTRACT.on);sb.setAttribute("aria-label",ATTRACT.on?"Music off":"Music on");sb.classList.toggle("on",ATTRACT.on);});
  /* try the music at once — most browsers refuse sound before the first tap (then the button stays off); a browser that allows it (Chrome for a returning visitor) plays it straight away */
  const setOn=()=>{ATTRACT.on=true;sb.innerHTML=TA_SND(true);sb.setAttribute("aria-label","Music off");sb.classList.add("on");};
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
    <div class="ti-cut" style="--c:${fa.color||"#d23246"}"><div class="ti-band"><div class="ti-txt"><b>${mv.def}</b><small>Signature · ${fa.name}</small></div></div><div class="ti-pix" style="background-image:url(${pics[0].src})"></div></div>
    <div class="ti-flash"></div><span class="ti-skip">Tap to skip ▸</span>`;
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
  if(fsCan())return `<label class="set"><span><b>Full screen</b><small>Hides the browser bar</small></span><input type="checkbox" data-act="fullscreen" ${fsOn()?"checked":""}></label>`;
  return `<details class="set setd"><summary><b>Full screen on iPhone</b></summary><small>Tap Share, then "Add to Home Screen" · Safari saves don't carry over: export your save first, then import it in the new icon</small></details>`;}
if(typeof document!=="undefined")["fullscreenchange","webkitfullscreenchange"].forEach(ev=>document.addEventListener(ev,()=>{if(UI.modal&&UI.modal.type==="settings")render();}));
/* v1.91.212 (Man: settings were too busy to find anything) — grouped into sections; saves and "other" fold away */
function settingsHTML(){const t=(k,label,desc)=>`<label class="set"><span><b>${label}</b><small>${desc}</small></span><input type="checkbox" data-act="setopt" data-k="${k}" ${SETTINGS[k]?"checked":""}></label>`;
  const tg=(k,label)=>`<label class="settog"><input type="checkbox" data-act="setopt" data-k="${k}" ${SETTINGS[k]?"checked":""}><span>${label}</span></label>`;
  /* v1.91.611 (Man, 30 Dec: "have another go at Settings, share the parts out so it is pleasant to use; the friend code should stand out"): one screen with nothing folded — the friend code, the guide, sound and language —
     and six picture keys below; each opens its own short page (UI.setP) with a way back */
  /* v1.91.464 (Man: "tidy Settings so it's easy to use"): guide first, then what people change most (sound, screen, language),
     then play options, character/camp, code & community, and saves/other folded at the bottom */
  const guide=`<button class="set setguide" data-act="guide"><span class="setguide-ic">${BOOK_PX}</span><span><b>Game guide</b><small>How to play · style match-ups · terms</small></span><span class="setguide-go">›</span></button>`;
  const screen=`<div class="set"><span><b>Language</b></span>${langSwitch()}</div>${fsHTML()}`;
  const code=`${G?`<div class="set"><span><b>Enter a code</b><small>Event codes from Discord, or a friend's code</small></span><span class="obtns redeem"><input id="redeemcode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code" aria-label="Code"><button class="btn sm primary" data-act="redeem">Use code</button></span></div>${typeof codeContentHTML==="function"?codeContentHTML():""}`:""}${typeof cgOn==="function"&&cgOn()?`<div class="set"><span><b>Daily gifts</b><small>See what each day gives</small></span><button class="btn sm" data-act="dgift">View</button></div>`:""}`;
  const comm=`${commHTML()}${typeof onlineFbHTML==="function"?onlineFbHTML():""}`;
  const sound=`<div class="setsnd">${tg("music","🎵 Music")}${tg("sfx","🔊 Effects")}</div>`;
  const play=t("coach","Coach Daeng's tips","Coach guides you on the camp screen, fight offers and between rounds")+t("askEnd","Ask before ending the week","Warn me when something is still left to do this week")+t("quick","Fast mode","Skip the training scenes at week's end and go straight to the summary")+(typeof xmasOn==="function"&&xmasOn()?t("snow","Snowfall","Light snowfall during the Christmas event")+t("xcamp","Christmas camp","During the event, camp buildings get Christmas lights and wreaths"):"");
  const look=`${G&&G.avatar?`<div class="set setav"><span class="setav-pic"><canvas width="48" height="64" data-chibi="player" aria-hidden="true"></canvas></span><span><b>Your character</b><small>${esc(G.player.name)} · change your name, look and outfit any time</small></span><button class="btn sm" data-act="avedit">Edit character</button></div>${t("mgrShow","Show yourself in scenes","Your anime portrait stands beside the girls when you speak · turn it off if you'd rather not see yourself")}`:""}${G?`<div class="set"><span><b>Camp card</b><small>Save your camp as a sticker for your story</small></span><button class="btn sm gold" data-act="showcase">Open</button></div>`:""}${t("classicCamp","Classic camp","Draw the camp in the original pixel style · leave off for the new camp art with sky, rain and night")}`;
  const saves=`${!G&&(loadSave()||[1,2,3].some(i=>bakInfo(i)))?`<div class="set danger"><span><b>Manage save slots</b><small>View, load or delete each slot</small></span><button class="btn sm" data-act="openload">Open</button></div>`:""}${G?`<p class="meta">Playing save slot ${UI.slot} · autosaves whenever you make progress ${CLOUD.ready?" · backed up to the cloud":" · not connected to the cloud (saved in this browser only)"}</p>
   ${G&&UI.slot&&bakInfo(UI.slot)?`<div class="set"><span><b>Pre-update save</b><small>Kept when the game updated · v${esc(String(bakInfo(UI.slot).ver))} week ${bakInfo(UI.slot).week}</small></span><button class="btn sm" data-act="bakrestore">Restore</button></div>`:""}
   <div class="set"><span><b>Back up save to a file</b><small>Keep the file yourself; import it on another device or browser</small></span><span class="obtns"><button class="btn sm" data-act="exportsave">Export</button><label class="btn sm">Import<input type="file" accept=".json,application/json" data-act="importsave" hidden></label></span></div>`:`<div class="set"><span><b>Import a save file</b><small>A previously exported file goes into slot 1</small></span><label class="btn sm">Import<input type="file" accept=".json,application/json" data-act="importsave" hidden></label></div>`}
   <div class="set"><span><b>Transfer save code</b><small>Move a save between Facebook and Safari</small></span><a class="btn sm" href="./rescue-save.html">Transfer save code</a></div>`;
  const etc=t("analytics","Share play stats (anonymous)","Helps the team see how far people get and what is fun · no names, saves or personal data"),pic=k=>typeof PIC==="function"?PIC(k):"";
  const P=[["play","Gameplay","v_glove",`${play}<!--diff-->`],["look","Character & camp","cam",look],["code","Codes & events","sp_ticket",G?code:""],["comm","Community","p_phone",comm],["save","Saves","sp_chest",saves],["etc","Others","tape",etc]].filter(x=>x[3]),cur=P.find(x=>x[0]===UI.setP);
  if(cur)return `<div class="setback"><button class="btn sm" data-act="setpage" aria-label="Back to settings">‹</button><h2>${cur[1]}</h2></div><div class="sets setpage">${cur[3]}</div>`;
  return `<h2>Settings</h2>${typeof inviteRowHTML==="function"?inviteRowHTML():""}<div class="sets setguidewrap">${guide}${typeof wrRow==="function"?wrRow():""}</div><div class="sets">${sound+screen}</div><div class="settiles">${P.map(([k,n,i])=>`<button data-act="setpage" data-v="${k}">${pic(i)}<b>${n}</b></button>`).join("")}</div>
   <p class="meta">Muay Thai Moe v${VERSION}</p>`;}
const GLOSS=[["Readiness","Condition on fight day. The higher, the better she fights. Drops with fatigue or injury"],["Fatigue","Builds up from training. Over 70 starts risking injury. Lower it with recovery, the recovery room, the kitchen"],
 ["Morale","Higher morale means sharper strikes. Rises with wins, dates, merit-making; drops with losses or overtraining"],["Bond","Her closeness to you. Unlocks special scenes, the signature move at 60, and raises the chance of blood-boil mode"],
 ["Trust","How much a fighter trusts your orders. Higher trust makes corner orders work better (up to +4% accuracy); at 60 losses hurt morale less, and it affects confession scenes · raise it with merit-making scenes, wai khru, not overtraining, and a camp out of debt"],["Fame","How well-known the camp is. The higher, the more students come"],
 ["Skill points","Earned every level-up. Spend them on old-school moves from the fighter's school, and on hidden power (Lv.1–10 · 5 points a level)"],["Counter-training","Scout the opponent, then train the program that counters their main weapon the week before the fight. On fight night their main weapon lands less often and you read their game better"],
 ["Stamina (gold bar in fights)","Fight stamina tank = 100 + 2 per point of stamina above 15 (max 140) · using a skill in a fight costs stamina, more at higher ranks (attack 8/11/14 · guard 5/7/9 · second wind is free). Not enough stamina, no skill · one skill per round, and a skill rests one round after use · some stamina comes back between rounds, and the corner mini-game adds more (all correct +20 · two of three +10)"],
 ["Blood-boil mode","When badly hurt or behind on points, a fighter may 'change eyes' for a moment: stronger counters, easier criticals. Once per fight"],["Wai khru ram muay","Ritual before the first fight, canon matchups, and major bouts. Choose a dance; each gives a different effect"]];

// ---------- creator (manager look) ----------
/* v1.91.68 (Man): random Thai nicknames for the manager (none clash with the girls) and dice per section */
const MGR_NAMES={m:["Ton","Phum","Ek","Boss","Kong","Oat","Non","Pond","Tae","Tum","Phai","James"],f:["Dao","Mint","Praew","Prang","Fern","Khaohom","Kaem","Namwan","Puifai","Belle","June","Prae"]};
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
  const T={base:F("Gender (affects dialogue)",seg("gender",[["m","Male"],["f","Female"]]))+F("Difficulty",seg("diff",[["easy","Easy"],["normal","Normal"],["hard","It is"]]))+`<p class="meta">${{easy:"Relaxed: rivals grow slower, more income, fewer injuries, no bankruptcy. Best if you are here for the story",normal:"Balanced as designed",hard:"Ploy and Fah are tougher, use stronger skills, money is tighter"}[c.diff||"normal"]}</p>`,
   face:F("Hairstyle",seg("hairStyle",O.hairStyle))+F("Hair color",sw("hair",O.hair))+`<div class="two">${F("Skin tone",sw("skin",O.mskin))}${F("Eye color",sw("eyes",O.eyes))}</div>`,
   wear:F("Outfit",seg("outfit",[["tee","T-shirt"],["polo","Polo"],["suit","Suit"],["hoodie","Hoodie"]].concat(loyGoldOn()?[["thai","Thai Dress"]]:[]))+sw("outfitColor",O.cloth))+F("Pants",seg("pants",[["long","Long"],["shorts","Shorts"]])+sw("pantsColor",["#1f1f24","#2c3e6b","#5a4a3a","#8a8f99","#e8dcc0"])),
   acc:F("Hat",seg("hat",[["none","None"],["cap","Cap"],["bucket","Bucket"]].concat(loyGoldOn()?[["krathong","Krathong"]]:[]).concat(typeof xmasRew==="function"&&xmasRew("hat")?[["santa","Santa"]]:[])))+(c.hat!=="none"&&c.hat!=="krathong"&&c.hat!=="santa"?F("Hat color",sw("hatColor",O.cloth)):"")+F("Glasses",seg("glasses",[["none","None"],["glasses","Prescription"],["sun","Sunglasses"]]))};
  if(c.edit)T.base=F("Gender (affects dialogue)",seg("gender",[["m","Male"],["f","Female"]]));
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
  const CAT=[["top","Top",oi(c.outfit&&CQ_PX[c.outfit]?c.outfit:"tee")],["pants","Pants",cqIcon(c.pants==="shorts"?"shorts":"long",pc)],["hat","Hat",cqIcon("cap",hc)],["glasses","Glasses",cqIcon(c.glasses==="sun"?"sun":"glasses")],["hair","Hair · Face",cqIcon("hair","#000",{h:c.hair||"#5a3a2a",s:c.skin||"#eec1a0"})]];
  const k=CAT.some(x=>x[0]===c.qtab)?c.qtab:"top",capC=c.hat&&c.hat!=="none"&&c.hat!=="krathong"&&c.hat!=="santa";
  const P={top:tiles("outfit",[["tee","T-shirt",oi("tee")],["polo","Polo",oi("polo")],["suit","Suit",oi("suit")],["hoodie","Hoodie",oi("hoodie")]].concat(lg?[["thai","Thai Dress",oi("thai")]]:[]))+sub("Top colour")+sw("outfitColor",O.cloth,"Top colour"),
   pants:tiles("pants",[["long","Long",cqIcon("long",pc)],["shorts","Shorts",cqIcon("shorts",pc)]])+sub("Pants colour")+sw("pantsColor",["#1f1f24","#2c3e6b","#5a4a3a","#8a8f99","#e8dcc0"],"Pants colour"),
   hat:tiles("hat",[["none","None",cqIcon("none")],["cap","Cap",cqIcon("cap",hc)],["bucket","Bucket",cqIcon("bucket",hc)]].concat(lg?[["krathong","Krathong",cqIcon("krathong")]]:[]).concat(xs?[["santa","Santa",cqIcon("santa")]]:[]))+(capC?sub("Hat color")+sw("hatColor",O.cloth,"Hat color"):""),
   glasses:tiles("glasses",[["none","None",cqIcon("none")],["glasses","Prescription",cqIcon("glasses")],["sun","Sunglasses",cqIcon("sun")]]),
   hair:sub("Hairstyle")+tiles("hairStyle",O.hairStyle)+sub("Hair color")+sw("hair",O.hair,"Hair color")+sub("Skin tone")+sw("skin",O.mskin,"Skin tone")+sub("Eye color")+sw("eyes",O.eyes,"Eye color")};
  return `<div class="cq"><div class="seg cq-tabs" role="tablist" aria-label="Clothing type">${CAT.map(([v,t,i])=>`<button role="tab" data-act="cqtab" data-v="${v}" aria-selected="${k===v}" aria-pressed="${k===v}"><i>${i}</i><span>${t}</span></button>`).join("")}</div><div class="px cq-panel" role="tabpanel">${P[k]}</div></div>`;}
/* v1.91.68 (prototype): the manager's expressions (anime portrait) */
const MGRP_E=[["normal","Normal"],["smile","Smile"],["sad","Sad"],["serious","Serious"],["surprised","Surprised"],["flustered","Flustered"]];
/* v1.91.51: change your name and look mid-game (Settings → แก้ไขตัวละคร) — difficulty and seed stay as they were */
/* v1.91.68 (Man): a cleaner editor — the anime portrait is the hero (pixel self in its corner), name + dice and gender beside it,
   three tabs (hair·face / outfit / extras) each with its own dice, and Cancel/Save always in reach at the bottom */
/* v1.91.68: the portrait for the creator/editor — while a new look is being drawn the last one stays up (no blank box) */
function mgrU(c,e){const u=typeof MGRP!=="undefined"?MGRP.url(c,e||"normal",()=>render()):"";if(u)UI.mgrLastU=u;return u||UI.mgrLastU||"";}
function avEditHTML(){const c=UI.creator;if(!c)return "";const {T}=crPanels(c);const tab=["face","wear","acc"].includes(c.tab)?c.tab:"face";
  const TABS=[["face","Hair · Face"],["wear","Outfit"],["acc","Extras"]];const u=mgrU(c,UI.mgrE);
  return `<h2>Edit your character</h2><div class="creator cr-edit ae">
   <div class="ae-hero">
    <div class="ae-port px">${u?`<img src="${u}" alt="Manager portrait">`:`<div class="cr-portload">Drawing…</div>`}
     <div class="ae-chibi"><canvas width="240" height="320" data-chibi="creator" aria-label="Pixel character"></canvas></div></div>
    <div class="ae-side">
     <div class="field"><label for="pname">Name</label><input id="pname" maxlength="14" value="${esc(c.name||"")}" autocomplete="off" placeholder="${esc(G.player.name)}"></div>
     <div class="field"><span class="lb">Gender <small>· changes dialogue</small></span><div class="seg">${[["m","Male"],["f","Female"]].map(([v,t])=>`<button data-act="cset" data-k="gender" data-v="${v}" aria-pressed="${c.gender===v}">${t}</button>`).join("")}</div></div>
     <div class="ae-acts"><button class="btn sm" data-act="crand">🎲 Shuffle all</button><label class="ae-chk"><input type="checkbox" data-act="mgrshow" ${SETTINGS.mgrShow!==false?"checked":""}><span>Show yourself in scenes</span></label><button class="btn sm ghost" data-act="crreset">↺ Revert</button><button class="btn sm ghost" data-act="mgrtest">▶ Try in a scene</button></div>
    </div>
    <div class="ae-expr" role="group" aria-label="Try expressions">${MGRP_E.map(([k,t])=>`<button data-act="mgre" data-v="${k}" aria-pressed="${(UI.mgrE||"normal")===k}">${t}</button>`).join("")}</div>
   </div>
   ${crCatHTML(c)}
   <div class="ae-foot"><small>Difficulty and seed stay the same</small><button class="btn ghost" data-act="avcancel">Cancel</button><button class="btn primary" data-act="avsave">Save</button></div></div>`;}
/* v1.91.326 (Man: 5 of 13 new players left on this screen) — a quick start: a ready-made look, name, gender and one big button; the full editor and difficulty sit behind "ปรับแต่ง" */
function creatorHTML(){const c=UI.creator;const {tab,T}=crPanels(c);const u=mgrU(c),ph=c.gender==="m"?"Ton":"Dao";
  const nameF=`<div class="field crn"><label for="pname">Name</label><input id="pname" maxlength="14" value="${esc(c.name||"")}" autocomplete="off" placeholder="${ph}"></div>`;
  const port=u?`<img src="${u}" alt="Manager portrait">`:`<div class="cr-portload">Drawing…</div>`;
  const head=`<header class="cr-head"><h1>The New Camp Owner</h1><p class="lead">You're Grandpa Chai's grandchild, taking over Sirichai Muay Thai Camp</p></header>`;
  const foot=`<div class="cr-foot"><button class="btn ghost" data-act="cancelCreate">Back</button><button class="btn primary cr-go" data-act="startGame">Inherit the camp · Start ▸</button></div>`;
  /* v1.91.326 (Man: "lay it out properly — and showing the outfit is better") — quick start: the anime portrait beside the full-body pixel self on a little stage,
     name · gender · dice in one row, the outfit card open below; hair, face, extras and difficulty behind "ปรับแต่งเพิ่ม" */
  if(!c.full)return `<div class="creator v2 q"><div class="cr-in">${head}
   <div class="px cr-top"><div class="ae-port nc-port">${port}<div class="ae-chibi"><canvas width="240" height="320" data-chibi="creator" aria-label="Pixel character"></canvas></div></div>
     <div class="cr-id">${nameF}<div class="seg cr-gq" role="group" aria-label="Gender">${[["m","Male"],["f","Female"]].map(([v,t])=>`<button data-act="cset" data-k="gender" data-v="${v}" aria-pressed="${c.gender===v}">${t}</button>`).join("")}</div>
      <button class="btn sm" data-act="crand">🎲 Randomize all</button></div></div>
   ${crCatHTML(c)}
   <div class="cr-morerow"><button class="btn ghost sm cr-more" data-act="crfull">Difficulty · Normal ▾</button></div>
   ${foot}</div></div>`;
  return `<div class="creator v2"><div class="cr-in">${head}
   <div class="px cr-top"><div class="ae-port nc-port">${port}<div class="ae-chibi"><canvas width="240" height="320" data-chibi="creator" aria-label="Character preview"></canvas></div></div>
     <div class="cr-id">${nameF}
      <button class="btn sm" data-act="crand">🎲 Randomize all</button><label class="ae-chk"><input type="checkbox" data-act="mgrshow" ${SETTINGS.mgrShow!==false?"checked":""}><span>Show yourself in scenes</span></label></div></div>
   <div class="seg cr-tabs" role="tablist">${[["base","Basics"],["face","Hair · Face"],["wear","Outfit"],["acc","Extras"]].map(([k,t])=>`<button role="tab" data-act="ctab" data-v="${k}" aria-pressed="${tab===k}">${t}</button>`).join("")}</div>
   <div class="px cr-opts">${T[tab]}</div>
   ${foot}</div></div>`;}

// ---------- hub ----------
const TABS=[["home","Home"],["train","Train"],["fights","Fights"],["people","People"],["camp","Camp"]];
const QTABS=[["home","Gym"],["train","Train"],["fights","Fights"],["people","People"]]; /* v1.91.413 (Man): four tabs like Story Mode */ /* v1.91.368 Quick Mode: one fighter, no camp to run */
// v1.12: warn before the money runs out, not after
function weeksLeft(){const net=weeklyNet(G)-(G.debt>0?Math.min(5000,G.debt)/4:0);if(net>=0)return 99;return Math.max(0,Math.floor(G.cash/-net));}
// v1.13 news ticker — boxing world, rival camps, our camp
// v1.22: the ticker is mostly silly local news — it slides through once and is gone
const FUNNY_NEWS=["Uncle Wang the motorbike taxi announces 'Cut the queue, meet a Chaiya knee.' The new driver has moved to another street","Auntie Taew launches 'Kati-level spicy' som tam; the entire shop in tears","The fighting rooster next to Sirichai pecked a heavy bag open. Owner insists 'he's training'",
 "The camp's orange cat gained 2 kilos. The culprit: the bag of khanom khrok that vanishes every night","Coach Daeng was spotted smiling at the corner of his mouth for the first time in ten years. Witnesses still in shock","Tourist wears a mongkhon around a mall; people bow so much the mall makes a PA announcement",
 "The temple near camp holds a fair; the balloon-shooting stall takes heavy losses after a girl in glasses pops ten in a row","Golden Tiger's boss buys a brand-new van painted entirely gold. Villagers mistake it for a parade float","Survey: 8 in 10 villagers hear Sirichai's heavy bags at 5 a.m. and have never slept in since",
 "Landlady Jae Muay travels to Japan, leaves green-tea KitKats for the whole street","The karaoke bar next to camp pleads: 'No fighters singing luk thung after 10 p.m.'","Neighbor kid opens a wai khru class for dolls. Tuition paid in candy",
 "Longan orchard tycoon announces 'Any KO win gets a ton of longan.' Fight camps across the province tremble","The district stadium installs new air conditioning, but forgets the fighters' rooms","A Muay Thai judge insists 'I wasn't asleep, I was listening to the punches with my eyes closed'",
 "The motorbike taxi outside camp launches 'Fighter to the ring in 5 minutes.' Fare paid in autographs","Golden Tiger's glove-sale livestream crashes because everyone only asks 'What does Ploy eat?'","The grilled-pork auntie outside the stadium swears 'Every fighter who buys my pork wins' (except the ones who lose)"];
function funnyNews(n){const o=[];for(let i=0;i<n;i++)o.push(FUNNY_NEWS[(G.week*7+i*5+(G.seed%11))%FUNNY_NEWS.length]);return o;}
function newsItems(){const N=[...(G.lvNews||[]).slice(0,1)],VN=(typeof vnThisWeek==="function"?vnThisWeek(G):[]).slice(0,2).map(x=>x.t),st=standings(G,"A").slice(0,3),R=roster(G);
  if(st[0])N.push(`Div A table: ${G.F[st[0].id].name} leads in 1st place`);
  const rv=Object.values(G.F).filter(f=>f.camp==="rival"&&!f.lab&&!f.indie);if(rv.length)N.push(`Golden Tiger enters ${rv.length} fighters. The boss declares "This year the title is ours"`);
  if(arcYear(G,"vector")>=1&&G.F.pailin)N.push(typeof vecNew==="function"&&vecNew(G)?(G.vec.end?"Vector announces it will come back to challenge Sirichai every year":"Pailin, head of Vector, has offered Ploy a move to Bangkok. No answer yet"):arcYear(G,"vector")>=2?"Pailin brings Vector Gym from Bangkok, along with Night and Vega, into the ring.":"Pailin, Ploy's older sister, brings Vector Gym to challenge Sirichai.");
  for(const f of R){const h=f.rec||{w:0,l:0};if(h.w>=3)N.push(`${f.name} of Sirichai is on fire, already won ${h.w} fights`);}
  if(G.rep>=10)N.push(`Sirichai Muay Thai Camp is being talked about again after years of silence`);
  const nb=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week)[0];if(nb)N.push(`Week ${nb.week}: ${G.F[nb.a].name} vs ${G.F[nb.b].name}`);
  N.unshift(...funnyNews(VN.length?1:2));N.unshift(...VN);{const w=typeof wmtNews==="function"?wmtNews(G):null;if(w)N.splice(VN.length?1:0,0,w);} /* v1.91.360: women's Muay Thai news (wmt.js) */ /* v1.91.221: village news comes first */
  if(typeof bdayWeek==="function")for(const id of (typeof BDAY_DM!=="undefined"?Object.keys(BDAY_DM):["kati","mali","rin","ploy","fah"])){const f=G.F[id];if(!f||!(f.camp==="player"||f.met))continue;const d=bdayWeek(id)-G.week;if(d>=0&&d<=2)N.unshift(d===0?`🎂 This week: birthday of ${f.name}!`:`🎂 In ${d} weeks: birthday of ${f.name}`);}
  N.push(["Muay oil prices up 5 baht. Vendor says 'business is good lately'","The district stadium installs new air con. No more fanning for spectators","An 80-year-old Korat coach still teaches the buffalo swing every morning","Women's Muay Thai is booming; attendance nearly doubled","Foreigners flock to learn Muay Thai in high season"][G.week%5]);
  return N;}
/* v1.88 yearly theme chip on the camp page; tap for what it means this year */
function ytChipHTML(){if(!obOpen("yt"))return "";const k=typeof ytKey==="function"&&ytKey(G);if(!k)return "";const T=YEAR_THEMES[k];const on=T.from==null||ytIn(G,k);
  return `<button class="ytchip ${on?"on":""}" data-act="ytinfo"><span>${T.ic}</span><b>${T.name}</b><small>${T.from!=null?(on?"Now":`Week ${T.from}–${T.to}`):k==="sponsor"&&!G.yt.acc?"Declined":"All year"}</small><i>▸</i></button>`;}
function ytInfoHTML(){const k=ytKey(G);if(!k)return "";const T=YEAR_THEMES[k];let st="";
  if(k==="sponsor")st=G.yt.acc?(G.week<=40?`Won ${ytSponsorWins(G)}/8 fights · ฿2,000 every week until week 40`:`This year: ${ytSponsorWins(G)} fights before the deadline`):"You turned the sponsor down this year";
  if(k==="pm25")st=G.fac.airgym?"The filtered gym is built: full training":G.fac.purifier?"Air purifiers halve the dust penalty · the filtered indoor gym removes it entirely":`Filtered indoor gym ${fmt(FACILITIES.airgym.cost[0])} · see Manage camp`;
  if(k==="elnino")st=coolRoom(G)?"The gym has AC: train at full strength (฿2,500/week electricity in the hot season)":`Air-condition the gym for ${fmt(FACILITIES.aircon.cost[0])} · see Manage camp`;
  if(k==="flood")st=ytIn(G,"flood")?"The camp is still flooded":G.week<T.from?`The flood should arrive around week ${T.from}`:"The water has gone down";
  return `<h2>${T.ic} ${esc(T.name)}</h2><p class="lead">${esc(T.desc)}</p>${st?`<p class="meta goldt">${esc(st)}</p>`:""}<p class="meta">A new yearly theme is drawn at the start of every year.</p>`;}
function weekTodo(){const R=roster(G),todo=[];if(G.casual){const f=G.F[casPick(G)];if(f&&!f.injury&&G.casual.outWk!==gameWeek(G)&&!trLocked(f))todo.push("Training not confirmed");}if(!G.casual&&R.some(f=>!f.injury&&!trLocked(f)))todo.push("Some training programs aren't confirmed yet");if(!G.campUsed&&!G.casual&&!((G.season||1)===1&&G.week===1))todo.push("No camp activity chosen yet"); /* v1.91.482: week 1 teaches the camp activity next week, so it is not a to-do yet */
  if(!G.casual&&G.offers.length&&!G.bookings.some(b=>G.F[b.a].camp==="player"))todo.push("No fights scheduled yet");return todo;}
/* v1.91.395 (journey test): the end-week button names what is left, not just how many */
const TODO_SHORT={"Some training programs aren't confirmed yet":"confirm training","Training not confirmed":"confirm training","No camp activity chosen yet":"pick camp activity","No fights scheduled yet":"book a fight"};
/* v1.91.41x (Man): the button is back to one line "(เหลือ N อย่าง)"; the names of what is left are its tooltip */
/* v1.91.41x (Man): the end-week warning stays, each item gets a button to its page (train tab / camp activity / fights tab) */
const TODO_GO={"Some training programs aren't confirmed yet":["train","Go to training"],"No camp activity chosen yet":["campact","Choose activity"],"No fights scheduled yet":["fights","Go to Fights"]};
/* v1.91.516 (playtest: "what is left to do?"): one line still, but it says the names */
const TODO_BTN={"Some training programs aren't confirmed yet":"Train","Training not confirmed":"Train","No camp activity chosen yet":"Activity","No fights scheduled yet":"Fights"};
const todoBtn=()=>weekTodo().map(t=>TODO_BTN[t]||t).join(" · ");
const todoShort=()=>weekTodo().map(t=>TODO_SHORT[t]||t).join(" · ");
// v1.15: what reputation actually does, and what it unlocks next
function repSteps(){const L=Object.values(CAMP_ACTIONS).filter(a=>a.rep&&!a.fac).map(a=>[a.rep,"Activity: "+a.name]);L.push([14,"Local TV asks to film the camp (event)"],[20,"District paper covers the camp · more students"],[30,"Fight offers rise to 3 per fighter"],[36,"Provincial TV interviews the manager"],[50,"Regular sponsor ฿1,500/week"],[60,"Province's Outstanding Camp sign · sponsor ฿2,500/week"],[80,"Famous across the North · sponsor ฿4,000/week"]);return L.sort((a,b)=>a[0]-b[0]);}
function repInfoHTML(){const r=G.rep;
  return `<h2>Camp fame ${r.toFixed(1)}</h2><ul class="fp-list"><li>The higher it is, the more students come (steady income)</li><li>Higher fight purses (up to +28%)</li><li>Higher steps bring a regular sponsor</li><li>The camp looks better in the camp scene</li></ul>
   <h3>Where it comes from</h3><p class="meta">Winning fights (bigger rounds give more) · camp activities · hosting shows · some events (bad choices can lower it)</p>
   <h3>Unlocks</h3><div class="replist">${repSteps().map(([n,t])=>`<div class="${r>=n?"on":""}"><b>${r>=n?"✓":n}</b><span>${t}</span></div>`).join("")}</div>`;}
function newsHTML(){if(UI.newsWeek===G.week||!obOpen("news"))return "";const N=newsItems();if(!N.length)return "";const n=N.slice(0,3).join("   ◆   ");const dur=Math.min(24,Math.max(12,Math.round(n.length/7)));
  return `<div class="newspop" role="status" style="--d:${dur} s"><b class="nlab">Fight news</b><div class="ntrack"><span class="ncrawl">${esc(n)}</span></div><button class="nclose" data-act="newsoff" aria-label="Close news">×</button></div>`;}
function rinBrief(){const r=G.F.rin;if(!r||r.camp!=="player"||G.week%3!==0)return "";const R=roster(G);
  const nb=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week)[0];let t;
  if(nb){const op=G.F[nb.b];t=`${G.F[nb.a].name}'s opponent in week ${nb.week} favors ${{punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"}[oppTop(op)]} ${scouted(op.id)?`Training "${PRESETS[counterPreset(op)].name}" counters it`:"I've scouted the tape for free. Check the fight plan"}`;}
  else{const w=R.map(f=>[f,RADAR_AX.map(([n,fn])=>[n,fn(f.a)]).sort((a,b)=>a[1]-b[1])[0]]).sort((a,b)=>a[1][1]-b[1][1])[0];t=`The weakest spot in the team right now is ${w[1][0]} of ${w[0].name}. Fix it and the win rate should rise a lot`;}
  return `<div class="px rinnote"><img src="${faceSrc("rin","happy")}" alt=""><span><b>Rin's report</b>${t}</span></div>`;}
/* v1.91.560 (Man: "the button down there need not shout red all the time: grey and narrow until everything is done, it can still be pressed but gives a little warning, and it says the next step;
   once every step is done it turns into the big one that blinks — ready, let's go"). Left: the next step, and a tap goes there. Right: end the week anyway. */
const TODO_STEP={"Some training programs aren't confirmed yet":"Set training","No camp activity chosen yet":"pick camp activity","No fights scheduled yet":"book a fight"};
function endBtnHTML(){const T=weekTodo(),n=fightsNow(),qq=typeof qqDue==="function"&&qqDue(G);
  if(G.casual)return `<button class="btn primary endweek ${T.length?"":"ready"}${n?" ew-fight":""}" data-act="endweek"${T.length?` title="Left: ${esc(todoShort())}"`:""}>${qq?"To the qualifier ▸":n?`${EW_GLOVE} Fight!${n>1?` (${n} fights)`:""} ▸${T.length?` <small>(left: ${todoBtn()})</small>`:""}`:T.length?`End week ▸ <small>(Left: ${todoBtn()})</small>`:"Ready · End week ▸"}</button>`;
  if(!T.length)return `<button class="btn primary endweek ready ew2${n?" ew-fight":""}" data-act="endweek">${n?EW_GLOVE:EW_OK}<span><b>${n?"Fight!":"End week"}</b>${n?`<small>Fights tonight: ${n}</small>`:"<small>All done</small>"}</span><i aria-hidden="true">▸</i></button>`;
  const g=TODO_GO[T[0]];return `<button class="ewnext" data-act="ewgo" data-v="${g?g[0]:"train"}"><small>Next</small><b>${TODO_STEP[T[0]]||T[0]}</b><i aria-hidden="true">▸</i></button><button class="btn endweek wait" data-act="endweek" title="Left: ${esc(todoShort())}">${n?"Fight!":"End week"}</button>`;}
function hubHTML(){
  const dots={fights:(G.offers.length&&!G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player")),people:(typeof canChat==="function"&&CANON_IDS.some(id=>canChat(G.F[id])))||!!(G.newLook&&Object.keys(G.newLook).some(id=>G.F[id])),home:G.casual?roster(G).some(f=>!f.injury&&!trLocked(f)):!G.campUsed,train:roster(G).some(f=>!f.injury&&!trLocked(f)),camp:typeof saMapNew==="function"&&saMapNew(G)};
  /* v1.91.322 (Man: a new camp lit up every tab at once) — in the first two weeks only the next thing to do gets a dot */
  if(G.casual&&typeof qTabDots==="function"&&G.F[casPick(G)])Object.assign(dots,qTabDots(G.F[casPick(G)]));
  const tlk=k=>!G.casual&&typeof tabLocked==="function"&&tabLocked(k);if(tlk(UI.tab))UI.tab="home";for(const k in dots)if(tlk(k))dots[k]=false;
  /* v1.91.480 (Man: "make it easy to understand"): every week, only the next unfinished job gets a dot (train → fights → camp activity → people) */
  if(!G.casual){const nx=["train","fights","home","people"].find(k=>dots[k]);for(const k in dots)dots[k]=k===nx;}
  return `<header class="hud"><div class="hud-in">
    <div class="brand">MUAY THAI <b>MOE</b></div>
    <div class="wk"><strong class="num">Week ${Math.min(G.week,52)}<small> / ${typeof seasonWord==="function"?seasonWord():"Year"} ${G.season||1}</small></strong><span>${stageLabel()}</span></div>
    <div class="stats"><button class="stat cashbtn" data-act="cashflow"><span>Cash ▸</span><b class="num ${G.cash<0||weeksLeft()<=4?"neg":""}">${fmt(G.cash)}${weeksLeft()<=6?`<i class="cashwarn" title="Money runs out in about ${weeksLeft()} weeks">⚠</i>`:""}</b></button>${G.casual?`<button class="stat repbtn" data-act="repgraph" title="${repTier(G).n}"><span>Fame ▸</span><b class="num">${G.rep.toFixed(1)}</b></button>`:""/* v1.91.550 (Man): in the story the reputation sits under the camp picture (homeRepHTML) */}</div>
    <div class="hbtns"><button class="iconbtn mailbtn ${mailBadge()?"has":""}${G.casual?" qhide":""}" data-act="mail" aria-label="Mailbox ${mailBadge()?`, ${mailBadge()} new`:""}">${MAILBOX_PX}${mailBadge()?`<i class="mbadge">${mailBadge()}</i>`:""}</button>${flMuteHTML()}<button class="iconbtn" data-act="settings" aria-label="Settings">${icon("gear")}</button></div>
    ${endBtnHTML()}
  </div>
  <nav class="tabs${G.casual?" qtabs":""}" aria-label="Menu">${(G.casual?QTABS:TABS).map(([k,t])=>tlk(k)?`<button class="tlk" data-act="tablock" data-v="${k}" aria-label="${t} · not open yet">${icon(k)}<span>${t}</span><i class="tlki" aria-hidden="true">${typeof TLOCK_PX!=="undefined"?TLOCK_PX:""}</i></button>`:`<button data-act="tab" data-v="${k}" ${UI.tab===k?'aria-current="page"':""}>${icon(k)}<span>${t}</span><kbd aria-hidden="true">${(G.casual?QTABS:TABS).findIndex(x=>x[0]===k)+1}</kbd>${dots[k]?'<i class="dot" aria-hidden="true"></i>':""}</button>`).join("")}</nav>${typeof bustBannerHTML==="function"?bustBannerHTML():""}</header>
  <main class="pxscroll" data-sk="main-${UI.tab}"><h1 class="sr">${(TABS.find(t=>t[0]===UI.tab)||["",""])[1]} · Week ${Math.min(G.week,52)}</h1>${G.casual?qhubHTML():({home:homeHTML,train:trainHTML,fights:fightsHTML,people:peopleHTML,camp:campHTML})[UI.tab]()}</main>`;}

const DONE_LINES=["Everything's handled this week. Go ahead and end the week","All done. Go grab some sticky rice and grilled pork, then end the week","Everything's ready, Coach has nothing to nitpick. End the week","Work done, training done, plans done. Let's end the week"];
const pickDone=()=>DONE_LINES[G.week%DONE_LINES.length];
const COACH_TEACH=["\"Endurance\" is stamina plus durability. Higher means lasting to the final round and hurting less when hit. If a fighter fades late, add roadwork and sparring.",
 "\"Guard\" on the pre-fight compare is guard plus counter. Block, then answer back, don't just stand there taking it.",
 "\"Knee/Elbow\" is the average of knees and elbows, the close-range weapons. Inside fighters need it high.",
 "A tape shows her exact numbers, but counter-training is what wins. Her main weapon will land on us far less.",
 "Anyone we've fought before, I roughly remember what they're good at. But people improve, so don't get careless.",
 "A hidden power at Lv.3 already works as written; each level after adds a bit more. Spare points are well spent on moves too.",
 "Higher punch and kick land more often, but with low power they don't hurt much. Want knockouts? Train power too."];
/* s: the few words the home page has room for (Man, 27 Dec: "Kru Daeng talks a lot and takes too much space"); a tip without them stays off the home page, because the bar at the bottom already says it */
function coachTips(force){const T=[],R=roster(G);if(!coachOn()&&!force)return T;
  for(const f of R){const b=G.bookings.find(x=>x.a===f.id);
    if(f.injury)T.push({p:9,s:`${f.name} is hurt for ${f.injury} more weeks. No fights yet`,t:`${f.name} is injured for ${f.injury} more weeks. The body rests automatically. Don't book fights yet`});
    else if(f.fatigue>=52&&f.plan.preset!=="rest"&&!handLocked(f))T.push({p:9,s:`${f.name}'s fatigue is ${Math.round(f.fatigue)}. Rest her first`,t:`${f.name}'s fatigue is ${Math.round(f.fatigue)} already. Let her recover this week`,act:{k:"setrest",id:f.id,label:"Go to training"}});
    if(b&&b.week-G.week<=1&&f.plan.preset!=="prep"&&prOn("prep")&&!f.injury&&!trLocked(f))T.push({p:7,s:`${f.name} fights soon. Try fight prep`,t:`${f.name} has a fight in week ${b.week} vs ${G.F[b.b].name}. Switch to fight prep?`,act:{k:"setprep",id:f.id,label:"Go to training"}});
    if(b&&scouted(b.b)){const cp=counterPreset(G.F[b.b]);if(cp&&prOn(cp)&&f.plan.preset!==cp&&b.week-G.week>1&&!trLocked(f))T.push({p:4,s:`Training "${PRESETS[cp].name}" to counter the opponent of ${f.name}`,t:`The opponent of ${f.name}${COUNTER_WHY[cp]} Train "${PRESETS[cp].name}" to counter for a fight-day bonus`,act:{k:"setprep",id:f.id,label:"Set the program"}});}
    if(b&&!scouted(b.b)&&G.cash>=scoutCost(b.b))T.push({p:5,s:`Tape not watched: rival of ${f.name}`,t:`Haven't scouted ${G.F[b.b].name}, the opponent of ${f.name}. Scout first to find the counter`,act:{k:"tab",v:"fights",label:"Scout the tape"}});
    if(b&&!b.planSet)T.push({p:5,s:`No fight plan set for ${f.name}`,t:`No fight plan set for ${f.name} (week ${b.week})`,act:{k:"tab",v:"train",label:"Set the plan"}});
    if(skReady(f)&&!flOk())T.push({p:6,s:`${f.name} You have ${f.sp} pts`,t:`${f.name} has ${f.sp} skill point(s), go pick a skill`,act:{k:"fighter",id:f.id,v:"skill",label:"Pick skills"}});
    if(f.plan.preset==="rest"&&f.fatigue<20&&!f.injury&&!trLocked(f))T.push({p:7,s:`${f.name} is rested. Train again`,t:`${f.name} has recovered (fatigue ${Math.round(f.fatigue)}) but is still set to rest. Resting again wastes a training week`,act:{k:"tab",v:"train",label:"Set the program"}});
    if(f.plan.intensity==="heavy"&&f.fatigue>50)T.push({p:5,s:`${f.name} keeps training hard. Watch for injury`,t:`${f.name}: long stretch of hard training, watch for injuries`});}
  if(!G.bookings.some(b=>G.F[b.a].camp==="player")&&G.offers.length)T.push({p:5,t:"No fights scheduled. Coach has checked the offers; colors show which are easy or risky",act:{k:"tab",v:"fights",label:"See offers"}});
  if(G.loan>0)T.push({p:G.cash>=G.loan?8:4,s:G.cash>=G.loan?"You can pay back the loan now":`Loan still owed: ${fmt(G.loan)}`,t:`Still owe the Gold Helmet loan ${fmt(G.loan)} interest grows ${Math.round(loanRate(G)*100)}% every 4 weeks, and they'll hang around the market more often ${G.cash>=G.loan?" You have enough to repay it now":""}`,act:{k:"tab",v:"camp",label:"Go to finance"}});
  if(loanOk(G))T.push({p:11,s:"Can't pay the bills. Loans are costly",t:"There won't be enough money soon. If you're truly desperate there's a quick loan, but Coach hates it: steep interest, and the helmet gang will cause trouble",act:{k:"loan",label:"See quick loan"}});
  if(weeksLeft()<=6){if(true)T.push({p:10,s:`Money runs out in about ${weeksLeft()} weeks`,t:`⚠ At this rate, money runs out in about ${weeksLeft()} weeks! Take fights, teach special classes, or cut wages`,act:{k:"tab",v:"fights",label:"See fights"}});}
  else if(weeksLeft()<=10)T.push({p:7,s:`Money runs out in about ${weeksLeft()} weeks`,t:`Coach's heads-up: at this income, the money runs out in about ${weeksLeft()} weeks. Take more fights or check the mail for money waiting`,act:{k:"tab",v:"fights",label:"See offers"}});
  else if(weeklyNet(G)<0&&!((G.season||1)===1&&G.week<5)){ /* v1.91.325 (Man): no money advice in a new camp's first four weeks — the week-2 report already says costs beat income for now */const full=studentDemand(G)>studentCap(G);T.push({p:6,s:`Losing ${fmt(-weeklyNet(G))} per week`,t:full&&capWayText(G)?`Spending exceeds income by ${fmt(-weeklyNet(G))}/week. More people want to learn than you can take: ${capWayText(G)} to earn more`:`Spending exceeds income by ${fmt(-weeklyNet(G))}/wk. Try a special class or more fights`,act:full?{k:"tab",v:"camp",sub:"staff",label:"Hire an assistant coach"}:{k:"campacts",label:"pick camp activity"}});}
  /* v1.91.271 (playtest): a new player whose class is full may not know building is the way to grow — say so once it's affordable */
  {const dem=studentDemand(G),cap=studentCap(G),lv=G.fac.classroom||0,c=FACILITIES.classroom.cost[lv];if(dem>cap&&c!=null&&G.cash>=c+15000&&!facLocked(G,"classroom"))T.push({p:6,s:`Classes overflow. Expand the yard`,t:`${dem} people want to learn but you only have seats for ${cap} — expand the course yard (${fmt(c)}) for 3 more seats — the fees pay it back in a few weeks`,act:{k:"tab",v:"camp",sub:"fac",label:"Go build"}});}
  if(G.debt>0&&G.cash>=G.debt+60000)T.push({p:4,s:"You can clear Grandpa Chai's debt now",t:`You now have enough to clear Grandpa Chai's debt (remaining ${fmt(G.debt)}) · the debt has no interest, no need to rush, but clearing it gives fame and a special scene · clear it in Camp Management`}); /* v1.91.227 (Man): tell players what clearing the debt buys them */
if(G.cash<0)T.push({p:10,s:`In the red for ${G.negWeeks} weeks now`,t:G.diff==="easy"?`In the red for ${G.negWeeks} weeks. If it stays negative, Kru Daeng will ask the creditors for more time and the shortfall joins the camp debt`:`In the red for ${G.negWeeks} weeks. In the red 4 weeks and below ฿10,000, the camp goes bankrupt`});
  if(studentDemand(G)>studentCap(G)+2&&capWays(G).length){const w=capWays(G),cr=w[0]==="expand the class yard";T.push({p:5,s:"Classes are full, more waiting",t:`Classes are full and ${studentDemand(G)-studentCap(G)} students; ${cr?"upgrade the class yard to take 3 more each level":capWayText(G)+" to take more"}`,act:{k:"tab",v:"camp",sub:cr?"fac":"staff",label:cr?"Upgrade the class yard":"Take a look"}});}
  {const un=(G.losses||[]).filter(l=>!l.watched&&G.F[l.b]&&G.F[l.b].camp!=="quest"&&l.absWeek!=null&&gameWeek(G)-l.absWeek<=6);if(un.length)T.push({p:4,s:`Haven't reviewed the fight ${G.F[un[un.length-1].a].name} Loss`,t:`Haven't reviewed the fight ${G.F[un[un.length-1].a].name} lost. Watch it with the team for EXP and a read on that opponent`,act:{k:"lossrev",label:"Review fight"}});}
  if(dustSeason(G)&&ytKey(G)!=="pm25"&&!(G.fac.airgym||G.fac.purifier))T.push({p:6,s:"Dust season: training is 10% weaker",t:`Yearly dust season (weeks 38–46): training is 10% less effective. Air purifiers for ${fmt(FACILITIES.purifier.cost[0])} help every year, but you pay for power and filters each dust season`});
  if(heatOn(G)&&!coolRoom(G))T.push({p:8,s:"Extreme heat: training is 20% weaker",t:`El Niño heat: training is 20% less effective and fatigue rises every week. Air-conditioning the gym for ${fmt(FACILITIES.aircon.cost[0])} would help`});
  else if(heatSeason(G)&&!coolRoom(G))T.push({p:5,s:"Hot season: training is 5% weaker",t:`Yearly hot season (weeks 44–50): training is 5% less effective. Air-conditioning the gym for ${fmt(FACILITIES.aircon.cost[0])} would help, but the hot-season power bill is high`});
  if(G.trouble&&gameWeek(G)<G.trouble.untilAbs)T.push({p:8,s:`${G.trouble.name} for ${G.trouble.untilAbs-gameWeek(G)} weeks`,t:`${G.trouble.name}: training is a little less effective for ${G.trouble.untilAbs-gameWeek(G)} weeks`});
  if(G.disaster&&gameWeek(G)<G.disaster.untilAbs)T.push({p:9,s:`${G.disaster.name} for ${G.disaster.untilAbs-gameWeek(G)} weeks`,t:`${G.disaster.name} isn't over. Students can ${G.disaster.inc?"only come half the time":"not come at all"} for ${G.disaster.untilAbs-gameWeek(G)} more weeks. Take fights to keep the money going`,act:{k:"tab",v:"fights",label:"See offers"}});
  if(dmOfferOn(G))T.push({p:8,s:"Death Match prize: ฿40,000",t:"A promoter invites us to an 8-fighter cross-division Death Match, all fought this week. The champion takes ฿40,000!",act:{k:"dmletter",v:"",label:"Open the letter"}});
  if(!G.campUsed)T.push({p:3,t:"No camp activity chosen this week",act:{k:"campacts",label:"Choose activity"}});
  if(!G.freeUsed)T.push({p:2,t:"Don't forget free time with your fighters. Bond helps morale",act:{k:"tab",v:"people",label:"See characters"}});
  /* v1.91.225 (Man): a player sitting on cash gets nudged to grow the camp — sign who is waiting, then upgrade */
  {const buf=Math.max(0,-weeklyNet(G))*8+10000;
   for(const id of ["mali","rin"])if(G.flags[id+"Recruit"]&&G.F[id]&&G.F[id].camp==="free"){const f=G.F[id],ok=G.cash>=(f.fee||0)+buf;
     T.push({p:ok?8:6,s:ok?`You can afford to sign ${f.name}`:`${f.name} is waiting to sign. Save up ${fmt(f.fee||0)}`,t:ok?`You can afford to sign ${f.name} now (fee ${fmt(f.fee||0)} · wage ${fmt(f.wage||0)}/week). One more fighter = more fights, more purses and more story`:`${f.name} is ready to sign — save up the signing fee of ${fmt(f.fee||0)}`,act:{k:"tab",v:"camp",sub:"staff",label:"Go sign"}});}
   const ups=Object.keys(FACILITIES).filter(k=>k!=="shop"&&(G.fac[k]||0)<facMax(G,k)&&!facLocked(G,k)&&FACILITIES[k].cost[G.fac[k]||0]<=G.cash-buf).sort((a,b)=>FACILITIES[a].cost[G.fac[a]||0]-FACILITIES[b].cost[G.fac[b]||0]);
   if(ups.length&&G.cash>=30000&&facTotal(G)<6&&!T.some(x=>x.act&&x.act.sub==="fac")){const k=ups[0];T.push({p:5,s:`You can afford to upgrade: ${FACILITIES[k].name}`,t:`You have ${fmt(G.cash)} to spare — how about a camp upgrade, like ${FACILITIES[k].name} (${fmt(FACILITIES[k].cost[G.fac[k]||0])}) — the more you upgrade, the higher the camp level`,act:{k:"tab",v:"camp",sub:"fac",label:"Upgrade"}});}}
  if(R.some(f=>!f.injury&&!trLocked(f)))T.push({p:4,t:"Some fighters haven't confirmed this week's training",act:{k:"tab",v:"train",label:"Go to training"}});
  // v1.21: once everything is handled, say so instead of repeating old advice
  if(!T.length&&!weekTodo().length)T.push({p:1,t:pickDone(),act:{k:"endweek",label:"End week"}});
  if(!T.length){const f=R[0];const w=RADAR_AX.map(([n,fn])=>[n,fn(f.a)]).sort((a,b)=>a[1]-b[1])[0];T.push({p:1,t:`The weak spot of ${f.name} right now is ${w[0]}. Try strengthening it`});}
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
  const span=[.15,.1,0][tier],pct=tier===2?`About ${r5(p)}% chance to win with the right plan`:(tier?`From last time, Coach puts the win chance around ${r5(p-span)}–${r5(p+span)}%`:`Coach's rough guess: win chance around ${r5(p-span)}–${r5(p+span)}%`);
  const news=[],adv=[];
  if(tier===0){
    news.push(`Word around the gyms: ${styName(op)}${op.rec?` · record ${rec(op)}`:""}`);
    const sg=strGap(me,op);news.push(sg>=2?`Overall better than ${me.name} by a clear margin`:sg>=STR_T?`Looks a bit better than ${me.name} a bit`:sg>-STR_T?`Overall about level with ${me.name}`:sg>-2?`Looks a bit weaker than ${me.name} a bit`:`Clearly weaker than ${me.name} by a clear margin`);
    news.push(`I hear she likes her ${attrName(topWeapon(op.a))}`);adv.push("We don't know her weak spot. Watch the tape and I'll tell you the plan and the counter.");}
  else if(tier===1){const bk=oppKnown(G,op.id),L=bk.last,dv=ovr(op.a)-L.ovr;
    news.push(`Met ${bk.n} times · last in year ${L.season} week ${L.wk} ${L.res==="W"?"we won":L.res==="L"?"we lost":"Draw"}${L.type?` ${esc(L.type)}`:""}`);
    let w="";if(L.v){const i=L.v.indexOf(Math.min(...L.v));w=` · ${CMP_ROWS[i][0]} was her weakest`;}
    news.push(`Back then her main weapon was ${attrName(L.top)}${w}`);
    if(PRESETS[L.cp])adv.push(`Last time we drilled "${PRESETS[L.cp].name}" to counter`);
    adv.push(dv>=.8?"Looks a lot sharper than last time. Better watch a new tape.":dv>=.3?"Looks a little better than last time":"Looks about the same as last time");}
  else{const I=oppIntel(op),cp=counterPreset(op),T=tapeSnap(op),oa=T?T.a:op.a;
    news.push(`Main weapons: ${I.top}`);news.push(`Weak spot: ${I.weak}`);
    if(A.best&&PLANS[A.best])adv.push(`Best plan: ${PLANS[A.best].name}`);
    if(cp&&PRESETS[cp])adv.push(`Drill "${PRESETS[cp].name}" to counter ${COUNTER_WHY[cp]?` (${COUNTER_WHY[cp]})`:""}`);
    const df=CMP_ROWS.map(([n,g])=>[n,g(me.a)-g(oa)]).sort((x,y)=>y[1]-x[1]);
    if(df[0][1]>.4)adv.push(`${me.name} is better at ${df[0][0]}`);if(df[df.length-1][1]<-.4)adv.push(`Watch her ${df[df.length-1][0]}, she's better there`);
    if(rinIn()){const R=rinRead(op);if(!R.few){const nm=RH_ROWS[R.top.i-1];adv.push(R.pace>R.avg*1.4+.005&&R.top.dv>.3?`Rin says this girl's ${nm} is rising fast. She's on the up. Don't stand and trade ${nm} with her`:R.top.dv<=.3?"Rin says she's stopped improving lately. Stay calm, follow the plan and you'll win.":`Rin says her ${nm} keeps creeping up. Be ready for it.`);}}}
  return {tier,pct,news,adv,src:["Word around","From last bout","From tape"][tier]};}
// v1.14: offer advice reads fatigue, schedule, tape and money, not just the sim win-rate
function offerTipHTML(o){const me=G.F[o.a],op=G.F[o.b];const A=adviseCached(o.a,o.b,o.rounds||3);const v=verdictOf(A.bestRate,me,op);const L=[];
  const CI=coachIntel(me,op,A);L.push(CI.pct,...CI.news,...CI.adv);
  const pf=Math.round(projFatigue(me));if(me.injury)L.push(`${me.name} is still injured for ${me.injury} weeks, risk of re-injury`);else if(pf>55)L.push(`Fatigue is around ${pf}. If you accept, ease off training before fight day`);
  const near=G.bookings.find(b=>b.a===me.id&&Math.abs(b.week-o.week)<=2);if(near)L.push(`Has a fight in week ${near.week}. Fighting too often, the body won't recover`);
  if(op.camp==="rival")L.push(op.lab?"Beat a Vector fighter for a big reputation boost.":op.indie?"Beat Baiyok, the independent the whole scene is watching — fame up a lot":"Beating a Golden Tiger fighter brings big fame");
  if(G.cash<8000)L.push(`Money is tight. The purse of ${fmt(o.lose)} is guaranteed, even in a loss`);
  // v1.82.6: the verdict now weighs why; a much weaker opponent is never "wait for the next one" without saying why
  const r=A.bestRate,gap=near?Math.abs(near.week-o.week):9,sc=scouted(op.id)||op.camp==="quest";
  const go=me.injury&&me.injury>=o.week-G.week?`Still injured. Kru won't allow it. Wait until healed`
    :me.injury?(r>=.6?`She'll heal before fight day. Fine to take if she rests until fully healed`:`She'll heal just in time, but won't be at 100%. Better to skip`)
    :near&&gap<=1?(r>=.6?`Good chance to win, but it's right next to the week ${near.week} fight; the body won't recover in time. Kru says skip`:`Clashes with the week ${near.week} fight, and this one is no pushover. Skip it`)
    :near?(r>=.6?`Good chance to win, fine to take, but the fight in week ${near.week} is only ${gap} week(s) away. Train light in between`:`The fight in week ${near.week} is only ${gap} week(s) away. Unless you need it, wait until after that fight`)
    :pf>70?(r>=.6?`Good chance to win, but she's very tired now. Take it if she rests before fight day`:`Too fatigued right now. Skip an opponent at this level`)
    :r>=.6?v.k>0?"Take it. Her stats are higher, but we have a good chance to win":"Take it. Good chance to win"
    :r>=.4?(sc?"Take it, if you counter-train first":"Take it, but watch the tape first and train the counter")
    :G.cash<8000?"Likely a loss, but the purse helps with money. If you take it, don't count on winning":"Too early, unless you want to gamble for a big purse";
  return `<h2>${coachNm()}'s read</h2><div class="meta">${esc(me.name)} vs ${esc(op.name)} · <b class="${v.c}t vchip">${v.t}</b> · <span class="pill sm isrc lv${CI.tier}">${CI.src}</span></div>
   <ul class="fp-list">${L.map(t=>`<li>${t}</li>`).join("")}</ul><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${go}</b></span></div>
   <div class="mfoot"><button class="btn primary" data-act="closeModal">Got it</button></div>`;}
/* v1.91.522 (Man: "the tag must match the strength shown"): the words come from the same five bars the player sees (untaped = the middle of the range),
   the colour from the chance to win. When the two point different ways the tag says so. Label only, no bout changes. */
function strGap(me,op){const R=oppRead(op),oX=(op.rg||op.nl||op.camp==="region")?(op.vet||0):0;let d=0;CMP_ROWS.forEach(([,g],i)=>{const y=R.v[i];d+=(Array.isArray(y)?(y[0]+y[1])/2:y)+oX-g(me.a);});return d/CMP_ROWS.length;}
const STR_T=.5;
function verdictOf(rate,me,op){const c=rate>=.6?"green":rate>=.4?"gold":"red",d=strGap(me,op),k=d>=STR_T?1:d<=-STR_T?-1:0;
  return {c,k,t:k>0?(c==="green"?"Stronger, but beatable":c==="gold"?"Stronger, but there's a chance":"Stronger"):k<0?(c==="green"?"Weaker":c==="gold"?"Weaker, but not easy":"Weaker, but hard to beat"):c==="green"?"Even, we have the edge":c==="gold"?"Even":"Even, we're behind"};}

function rinNoteHTML(){const n=G.rinNote;if(!n||!G.F.rin||G.F.rin.camp!=="player")return "";
  return `<button class="px rinnote" data-act="rinread"><img src="${faceSrc("rin")}" alt=""><span><b>Rin sent a report</b><small>3-week summary · tap to read</small></span><i class="tdot2"></i></button>`;}
// v1.51: pets on the home card — tap once a week to play
function petsRowHTML(){const P=G.pets||[];if(!P.length)return "";return `<div class="petrow">${P.map((p,i)=>{const done=p.wk===gameWeek(G);
  return `<span class="petg"><button class="petchip ${done?"done":""}" data-act="petplay" data-v="${i}" ${done?"disabled":""} title="${esc(PETS[p.k].eff)}"><img class="peti" src="${petIcon(p.k)}" alt=""><span><b>${esc(p.name)}</b><small>${done?"Played ✓":"Play"}</small></span></button><button class="btn sm petren" data-act="petren" data-v="${i}" aria-label="Rename ${esc(p.name)}">Rename</button></span>`;}).join("")}</div>`;}
/* v1.91.529 (Man): the season goal left Home — one thin line under Camp ▸ Honours */
function sgoalHTML(){if((G.season||1)<2||G.casual)return "";const g=sgOf(G);
  if(!g)return sgCanPick(G)?`<button class="sgline" data-act="mail"><b>🎯 This year's goal</b><span>Not chosen yet · Kru Daeng asked by letter ▸</span></button>`:"";
  const S=SGOAL[g.k],P=sgProgress(G),pct=g.done?100:Math.min(100,Math.max(Math.round(P.now/P.goal*100),g.k==="brand"?Math.round(P.mr/1500):0));
  const now=g.done?"Achieved":g.k==="star"?`${P.who?esc(P.who.name)+" ":""}+${P.now}/5 levels`:g.k==="belt"?`Belts ${P.now}/2 belts`:`Fame +${P.now}/15 · sales ${fmt(P.mr)}/${fmt(150000)}`;
  return `<div class="sgline${g.done?" ok":""}" style="--p:${pct}%"><b>🎯 ${S.n}</b><span>${now}</span></div>`;}
/* v1.91.357 (Man: weeks 1–3 felt crowded) — a new camp sees only what it needs; the rest opens in week 4 with a card saying what's new.
   Only camps started from this version (G.ob); older saves keep everything as it was. */
const OB_OPEN={tips:4,news:4,yt:4,xpop:12};
/* v1.91.516: camps on the one-thing-a-week timetable get news, the year event and the Christmas poster at week 7, and Kru Daeng's advice from the start */
const OB_OPEN2={tips:1,news:7,yt:7,xpop:12}; /* v1.91.571: the festival poster waits for week 12, like the festival letters */
function obOpen(k){try{return !(G&&G.ob&&(G.season||1)===1&&(G.week||1)<((typeof lean2==="function"&&lean2()?OB_OPEN2:OB_OPEN)[k]||1));}catch(e){return true;}}
/* v1.91.522: one week only — it used to stay four weeks until closed */
function obCardHTML(){if(!G.ob||(G.season||1)!==1||G.week!==(typeof lean2==="function"&&lean2()?7:4)||(G.flags&&G.flags.obSeen))return "";
  return `<section class="px guide obnew"><img class="gface" src="${faceSrc("coach")}" alt="Kru Daeng"><div class="gtxt"><b>🔓 The camp is settled in. New things unlocked</b>
    <ul>${typeof lean2==="function"&&lean2()?"":"<li><b>Kru Daeng's advice</b> shows on the camp page every week</li>"}<li><b>Boxing news</b> runs along the top, with what's going on around the camp</li>${typeof xmasOn==="function"&&xmasOn()&&evOpen(G)?`<li>The <b>Christmas event</b> is open</li>`:""}<li>Name and dress your manager in <b>Settings → Edit character</b></li></ul></div>
    <button class="xbtn" data-act="obseen" aria-label="Close">✕</button></section>`;}
function homeHTML(){const R=roster(G);
  let guide="";const nb=coachOn()&&G.guideHidden!==G.week&&typeof nbStep==="function"?nbStep():null;
  /* v1.91.561 (Man, 27 Dec): one slim row — his face, a few words, where it leads. The whole row is the button; without a page to go to, a tap opens the long version */
  const gRow=(who,alt,x,act,full)=>`<section class="px guide gs"><button class="gsb" ${act?`data-act="tipact" data-k="${act.k}" data-id="${act.id||""}" data-v="${act.v||""}" data-sub="${act.sub||""}"`:`data-act="tipmore" aria-expanded="${!!UI.tipOpen}"`}><img class="gface" src="${who}" alt="${alt}"><span>${esc(!act&&UI.tipOpen&&full?full:x)}</span>${act?`<b>${act.label} ▸</b>`:""}</button><button class="xbtn" data-act="hideguide" aria-label="Hide tips this week">✕</button></section>`;
  if(coachOn()&&G.guideHidden!==G.week&&G.week<=2&&!(G.season>1)&&!(G.gt&&!G.gtOff)&&!nb)guide=gRow(faceSrc("coach"),"Kru Daeng","Train, pick an activity, take a fight, end the week");
  else if(coachOn()&&G.guideHidden!==G.week&&obOpen("tips")){const T=coachTips().filter(x=>x.s),urgent=T.find(x=>x.p>=9),t=nb&&!urgent?nb:T[0]&&(T[0].p>=8||G.week%4===0)?T[0]:null; /* v1.91.582 (Man, 29 Dec: "less teaching from Kru Daeng, not every week"): only what matters now (hurt, money, danger), ordinary advice once a month */ /* v1.91.516: a new camp sees its next step, unless something urgent (injury, money) comes first */
    if(t)guide=gRow(faceSrc("coach"),"Kru Daeng",t.s||t.t,t.act,t.t);}
  // v1.39: while Kru Daeng is on leave, Kati "runs" the camp and it shows
  if(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs&&G.guideHidden!==G.week&&rinIn()){const T=coachTips(true).filter(t=>t.p>=4&&t.s),t=T.length?T[G.week%Math.min(2,T.length)]:null;guide=t?gRow(faceSrc("rin","happy"),"Rin",t.s,null,"According to my data: "+t.t):"";}
  else if(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs&&G.guideHidden!==G.week){const KS=["Coach Daeng's away, so I made everyone run three extra laps …I ran too!","I tried blowing the whistle like Coach Daeng. It came out like a duck","Coach Daeng called to ask if everyone's eaten. Four times today","Mali secretly switched the gym music to luk thung. I didn't stop her… because it's actually great","Coach Daeng's training schedule is on the wall, but I can't read his handwriting at all"];guide=gRow(faceSrc("kati","happy"),"Kati",KS[G.week%KS.length]);}
  const lv=campLevel(G);
  return `${obCardHTML()}<div class="homegrid">${(()=>{const r=[["mali",G.flags.maliRecruit],["rin",G.flags.rinRecruit]].filter(([id,ok])=>ok&&G.F[id].camp==="free").concat(G.region&&G.region.offers?G.region.offers.filter(id=>G.F[id]).map(id=>[id,1]):[]); /* v1.91.30: regional champions asking to join */
     return r.length?`<button class="px newfighter" data-act="tab" data-v="camp" data-sub="staff"><span class="newb">NEW!</span>${r.map(([id])=>`<img src="${faceSrc(id,"happy")}" alt="">`).join("")}<span><b>${r.map(([id])=>esc(G.F[id].name)).join(" and ")} wants to join</b><small>Tap to see the contract</small></span><span class="chev">▸</span></button>`:"";})()}${typeof REGION!=="undefined"&&REGION.visitBanner&&G.region?REGION.visitBanner(G):""}<section class="px camp-wrap"><div class="cvbox"><canvas class="campcv" width="640" height="360" data-camp="1" data-act="campmenu" role="button" aria-label="Sirichai camp overview · tap for the camp menu"></canvas><button class="campcam" data-act="showcase" aria-label="Camp card">📸</button>${typeof cbBtn==="function"?cbBtn(G):""}${UI.campMenu?`<div class="cmenu" role="menu"><button class="btn sm gold" data-act="showcase">📸 Camp card</button><button class="btn sm" data-act="merchopen">📦 Stockroom</button><button class="btn sm" data-act="tab" data-v="camp" data-sub="hall">🏆 Trophy room</button><button class="btn sm" data-act="tab" data-v="camp" data-sub="decor">🎨 Decorate camp</button></div>`:""}${typeof REGION!=="undefined"&&G.region&&REGION.travelOk&&REGION.travelOk(G)?`<button class="tripvan${decorChoice(G,"vehicle")==="none"?" np":""}" data-act="rgtravel" aria-label="Travel to the Four Regions tournament"></button>`:""}
    </div>
    <div class="hlvrow">${homeLvHTML(lv)}${homeRepHTML()}${ytChipHTML()}</div>${homeWeekHTML()}${rinNoteHTML()}${petsRowHTML()}</section>
   <div class="side">${ofHTML()}${flBanHTML()}${guide}${fightTimelineHTML()}<div class="fgrid">${R.map(fighterChip).join("")}</div></div></div>`;}
/* v1.91.470 (Man, 15 Dec: "make it clean — which button do I press, the journey must be better"): the home page leads with one card — this week's goal in plain words, then the three weekly jobs in order, the next one lit; the camp level sits under it as a growth bar (old → modern camp) */
/* v1.91.517 (Man): the goal box is gone from Home (the Fights tab leads with it); the camp activity takes the whole row */
function homeWeekHTML(){const campOk=!!G.campUsed;
  return `<section class="hweek slim"><button class="hstep hs-camp${campOk?" ok":" next"}" data-act="campacts"><small>Camp activity</small><b>${campOk&&CAMP_ACTIONS[G.campUsed]?"✓ Picked":"Pick ▸"}</b></button></section>`;}
/* v1.91.517 (Man): a thin caption joined to the camp picture — just which level the camp is; the rest is one tap away */
function homeLvHTML(lv){return `<button class="hlv" data-act="camplv" aria-label="Camp level Lv.${lv} ${CAMP_LV_NAME[lv]}"><span class="hlv-t"><small>Camp Lv.${lv}</small><b>${CAMP_LV_NAME[lv]}</b><i class="hlm">Lv.${lv}</i></span><span class="chev">▸</span></button>`;}
/* v1.91.550 (Man, 25 Dec): reputation on the same line as the camp level, with how much is missing for the next step; tap for what each step gives */
function homeRepHTML(){const r=G.rep||0,N=repNext(G),nx=N&&N.T,left=nx?(Math.ceil((nx.min-r)*10-1e-6)/10).toFixed(1):"",show=nx&&!N.hold?Math.min(r,nx.min-.1):r; /* 39.96 reads 39.9, never "40.0, 0.1 to go" */
  return `<button class="hrep" data-act="repgraph"><span class="hlv-t"><small>Fame <i class="num">${show.toFixed(1)}</i></small><b>${!nx?"Top step reached":N.hold?`Left: ${nx.lk.t}`:`${left} to next step`}</b></span></button>`;}
/* v1.91.284 (Man): desktop — the next six weeks at a glance, like a manager's fixture list; a bout opens the fights page */
function fightTimelineHTML(){const W=[0,1,2,3,4,5].map(i=>G.week+i);const B=(G.bookings||[]).filter(b=>G.F[b.a]&&G.F[b.b]);const nx=W.find(w=>B.some(b=>b.week===w));
  return `<section class="px ftl" aria-label="Fight schedule, 6 weeks"><div class="ftl-h"><b>Fight schedule</b><span class="meta">next 6 weeks</span></div><div class="ftl-row">${W.map((w,i)=>{const bs=B.filter(b=>b.week===w);
    return `<div class="ftl-c${i===0?" now":""}${bs.length?" has":""}${w===nx?" next":""}"><small>${i===0?"This week":""+w}</small>${bs.map(b=>`<button class="ftl-b" data-act="tab" data-v="fights" data-tip="${esc(G.F[b.a].name)} vs ${esc(G.F[b.b].name)} · ${esc(b.title||b.tierName||TIER[b.tier].name)}">${faceImg(G.F[b.a])}<span>vs ${esc(G.F[b.b].name)}</span></button>`).join("")||'<i class="ftl-x">·</i>'}</div>`;}).join("")}</div></section>`;}
function fighterMini(f){const c=condition(f);const nb=nextBooking(f);
  return `<button class="px fmini" data-act="fighter" data-id="${f.id}" aria-label="See status and info of ${esc(f.name)}">${faceImg(f)}<b>${esc(f.name)} <span class="lv">Lv.${lvOf(f)}</span></b>
    <div class="minis" data-tip="Readiness ${c} · fatigue ${Math.round(f.fatigue)}"><span>Ready</span>${mini(c,condColor(c))}<span>Fatigue</span>${mini(f.fatigue,f.fatigue>=52?"var(--red)":"var(--warn)")}</div>
    <span class="meta">${f.injury?"<span class=\"redt\">Injured</span>":nb?`Fights week ${nb.week}`:"Empty"}${skReady(f)?" · <span class=\"goldt\">Skill!</span>":""}</span><span class="fmore">▸</span></button>`;}
/* v1.91.517 (Man: "too much empty space, put the status in order"): who and her next bout on the left, how tired she is in its own column on the right so the rows line up */
function fighterChip(f){const nb=G.bookings.find(b=>b.a===f.id),v=Math.round(f.fatigue),k=f.injury?4:v>70?3:v>55?2:v>30?1:0; /* v1.91.561 (Man): the label on one line, a gauge that fits, "fresh" and "hurt" easy to see */
  /* v1.91.522 (Man: "bigger picture, more detail"): a bust from her own full-size art (never enlarged), then one line each for the next bout, this week's training and how tired she is */
  const src=f.canon&&typeof STANDFIT!=="undefined"?stand(f.id,"fight","happy"):"",fit=src&&STANDFIT[src.split("/").pop().replace(/\.webp.*$/,"")],aw=isAway(G,f.id);
  return `<button class="px fchip" data-act="fighter" data-id="${f.id}" aria-label="See status and info of ${esc(f.name)}" style="--fc:${f.color||"var(--line)"}"><span class="fcf${fit?" bust":""}">${fit?`<img src="${src}" alt="" loading="lazy" style="--cx:${-fit[2]*100}%">`:faceImg(f)}</span><span class="fci"><span class="nm">${esc(f.name)} <span class="lv">Lv.${f.lvl}</span>${recChip(f)}${styleBadge(f)}</span>
    <span class="fcl"><small>Fight</small><span>${nb?`${nb.week===G.week?"This week":`${nb.week-G.week} weeks`} vs ${esc(G.F[nb.b].name)}`:"No fight yet"}</span></span>
    <span class="fcl"><small>Train</small><span>${aw?"Away":f.injury?"Recovering":PRESETS[f.plan.preset].name+(f.plan.preset==="rest"?"":" · "+INTENSITY[f.plan.intensity].name)}</span>${skReady(f)?`<em>★ ${f.sp}</em>`:""}</span>
    <span class="fcl fcx k${k}" aria-label="Fatigue ${v} of 100"><small>Fatigue</small>${f.injury?"":`<i class="fcg" style="--v:${clamp(v,0,100)}%"></i>`}<b class="fcst">${PIC(["s_smile","sweat","sweat","dizzy","s_band"][k])}${f.injury?`Injured · ${f.injury} weeks`:fatWord(f.fatigue)}</b></span></span></button>`;}
/* v1.91.284 (Man): hover help on desktop — what each stat does */
const ATTR_TIP={punch:"Punching skill",kick:"Kicking skill",knee:"Knee skill",elbow:"Elbow skill",clinch:"Neck-wrestling in close",guard:"Blocking the opponent's strikes",foot:"Movement and range control",counter:"Timing for counters",power:"How hard strikes land",speed:"How fast strikes come out",stamina:"Stamina · size of the energy tank in a fight",dur:"Toughness when hit",iq:"Reading the fight and choosing moves",comp:"Staying calm under pressure"};
function projFatigue(f){return fatigueAfter(G,f,f.plan.preset,f.plan.intensity);}
function attrsHTML(f,showGain){const cap=stCap(f);return `<div class="attrs">${cap>20?`<p class="meta goldt lbcap">Stat ceiling ${cap} · the part past 20 is gold</p>`:""}${ATTR_GROUPS.map(([g,ks])=>`<h4>${g}</h4>`+ks.map(k=>{const v=f.a[k],gn=f.gains&&f.gains[k];
  return `<div class="attr${cap>20?" lb":""}" data-tip="${ATTR_TIP[k]||""}"><span>${ATTR_LABEL[k]}</span><i style="--v:${v/cap*100}%;--m:${20/cap*100}%;--c:${v>20?20/v*100:100}%"></i><b class="num">${v.toFixed(1)}${showGain&&gn>=.05?`<span class="up">+${gn.toFixed(1)}</span>`:""}</b></div>${k==="stamina"?`<p class="meta statank">⚡ Fight stamina tank ${STA_TANK(f)} · +2 for each point of stamina above 15</p>`:""}`;}).join("")).join("")}</div>`;}
/* v1.91.389: story training pop-up in the Quick Mode hub layout — pixel menu tiles either side of her, one description under her, one intensity bar */
function fpTrainHub(f,free){const cur=f.plan.preset,lk=!free&&trLocked(f),dsc=k=>esc((PRESETS[k].desc||"").split(":").pop().trim());
  const L=[["balanced","Balanced","⚖"],...QH_L],sp=k=>typeof sparPresetHit==="function"&&sparPresetHit(G,f,k),btn=([k,t,ic])=>`<button class="qh-m ${cur===k?"on":""}${sp(k)?" sup":""}" data-act="preset" data-f="${f.id}" data-v="${k}" title="${dsc(k)}${sp(k)?` · sparring with ${esc(G.F[sparMate(G,f.id)].name)} +${Math.round(sparPresetGain(G,f,k)*100)}%`:""}" aria-pressed="${cur===k}" ${lk||f.injury&&k!=="rest"?"disabled":""}>${sp(k)?sparTag(G,f,k):""}<span class="qh-ic" aria-hidden="true">${ic}</span><b>${t}</b></button>`;
  return `<div class="fp-qh" style="--qc:${(typeof QP_COL!=="undefined"&&QP_COL[f.id])||"#d9373b"}"><div class="qh-main">
    <div class="qh-col">${L.map(btn).join("")}</div>
    <div class="qh-stage"><div class="qh-scene" style="background-image:url(${ASSET}${gymBg()})"><canvas width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas></div>
     <div class="qh-tag"><b>${esc(f.name)}</b><span>Lv.${f.lvl} · ${esc(f.camp==="player"?"Sirichai Camp":"")}</span></div>
     <div class="qh-pre ${lk?"ok":""}"><b>${isAway(G,f.id)?"Away":f.injury?`Recovering · ${f.injury} weeks`:PRESETS[cur].name+(cur==="rest"?"":" · "+INTENSITY[f.plan.intensity].name)}${lk?" ✓":""}</b>${f.injury?"":`<small>${dsc(cur)}</small>`}</div></div>
    <div class="qh-col">${QH_R.map(btn).join("")}</div></div>
   ${typeof sparLineHTML==="function"&&!f.injury?sparLineHTML(G,f):""}
   <div class="qh-row">${cur==="rest"||f.injury?`<div class="qh-int off" role="group" aria-label="Intensity"><span class="qh-il">Intensity</span><span class="qh-inote">${f.injury?"Injured, no training":"No intensity while resting"}</span></div>`:`<div class="qh-int" role="group" aria-label="Intensity"><span class="qh-il">Intensity</span>${Object.entries(INTENSITY).map(([k,i])=>`<button class="int-${k}" data-act="intensity" data-f="${f.id}" data-v="${k}" aria-pressed="${f.plan.intensity===k}" ${lk?"disabled":""}>${i.name}</button>`).join("")}</div>`}${fatGauge(f.fatigue,projFatigue(f))}</div>
   ${free?"":(()=>{try{const A=trainAdvice(f);return A&&A.why?`<div class="qh-coach"><img src="${faceSrc("coach")}" alt=""><p><b>${coachNm()}</b> ${esc(A.why)}</p></div>`:"";}catch(e){return "";}})()}</div>`;}
function presetPicker(f){return `<div class="tgrid">${Object.entries(PRESETS).filter(([k])=>prOn(k)).map(([k,p])=>`<button data-act="preset" data-f="${f.id}" data-v="${k}" ${trLocked(f)?"disabled":""} aria-pressed="${f.plan.preset===k}" title="${p.desc}">${p.name}</button>`).join("")}</div>
  <div class="tgrid three" role="group" aria-label="Intensity">${Object.entries(INTENSITY).map(([k,i])=>`<button class="int-${k}" data-act="intensity" data-f="${f.id}" data-v="${k}" aria-pressed="${f.plan.intensity===k}">${i.name}</button>`).join("")}</div>`;}
const AX_PRESET={"Punch":"punch","Kick":"kick","Knee-Elbow":"knee","Defense":"defense","Body":"cond","Mind":"defense"};
// v1.14: advice follows the engine's real bonuses (prep in fight week, counter preset before it) and picks a safe intensity
function projF(f,p,i){return fatigueAfter(G,f,p,i);}
function safeInt(f,p,cap){for(const i of ["heavy","normal","light"])if(!(i==="heavy"&&heavyRun(f)>=2))if(INTENSITY[i]&&projF(f,p,i)<=cap)return i;return "light";}
function trainAdvice(f){const b=nextBooking(f);const wk=b?b.week-G.week:99;const op=b?G.F[b.b]:null;const W={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"};
  if(f.injury)return {p:"rest",i:"light",why:`Still injured for ${f.injury} weeks. Rest first`};
  if(f.fatigue>=52||projF(f,"cond","light")>68)return {p:"rest",i:"light",why:`Fatigue ${Math.round(f.fatigue)} already. Pushing on risks injury, rest this week`};
  if(b&&wk===0)return {p:"prep",i:"light",why:`Fighting this week: light fight prep for the readiness bonus ${f.counterPrep?", keeping the counter bonus":""}${projF(f,"prep","light")<=PEAK.fat?" and she steps in at peak form":""}`};
  // v1.19.2: the week before a fight, stepping into the ring fresh matters more than one more hard session
  if(b&&wk===1&&projF(f,"prep","light")>30)return {p:"rest",i:"light",why:`Fighting next week, fatigue ${Math.round(f.fatigue)} is still high. Fighting tired drains energy fast. Rest up first`};
  if(b&&wk<=2){const cp=counterPreset(op),cap=wk===1?30:50;
    if(scouted(op.id))return {p:cp,i:safeInt(f,cp,cap),why:`${op.name}${COUNTER_WHY[cp]} Train "${PRESETS[cp].name}" for the counter bonus, then fight prep in the fight week`};
    const bk=oppKnown(G,op.id);if(bk&&bk.last.cp)return {p:bk.last.cp,i:safeInt(f,bk.last.cp,cap),why:`I still remember ${op.name} from year ${bk.last.season} week ${bk.last.wk}. Back then: ${COUNTER_WHY[bk.last.cp]} Train "${PRESETS[bk.last.cp].name}" for now, but she may have something new. Watching tape is safer.`};
    const C=twCoach(f);if(C)return {p:C.p,i:safeInt(f,C.p,cap),why:`Don't know ${op.name} yet. Watch the tape first to train a counter. Until then, train "${PRESETS[C.p].name}" for now: ${TW_WHY[C.p]}`};
    const [w,p]=weakPick(f);
    return {p,i:safeInt(f,p,cap),why:`Don't know ${op.name} yet. Scout the tape before counter-training. Meanwhile, work on ${w[0]}`};}
  {const C=twCoach(f);if(C)return {p:C.p,i:safeInt(f,C.p,b?58:65),two:{pick:{p:C.p,i:safeInt(f,C.p,b?58:65)},alt:{p:C.alt,i:safeInt(f,C.alt,b?58:65)}},why:`Right now, training "${PRESETS[C.p].name}" helps her win a lot more: ${TW_WHY[C.p]}`};}
  const [w,p,rot]=weakPick(f);const i=safeInt(f,p,b?58:65);
  // v1.18: no fight close → coach lays out two roads (own style vs patch the hole) and lets the player choose
  const ms=mainStyle(f);if(ms!==p){const si=safeInt(f,ms,b?58:65);
    return {p,i,two:{weak:{p,i,w:w[0],v:w[1],rot},strong:{p:ms,i:si}},why:`No fights coming up soon. There are two roads, your call`};}
  return {p,i,why:rot?`Training "${PRESETS[f.plan.preset].name}" for several weeks in a row now. Switch to working on ${w[0]} for a while ${i==="heavy"?" Still fresh, can train hard":""}`:`The weak spot right now is ${w[0]}, work on it first ${i==="heavy"?" Still fresh, can train hard":""}`};}
// v1.17: pick the preset that actually trains the weak spot (knee vs elbow), and rotate after 2 weeks on the same thing
function weakPick(f){const a=f.a;const ax=RADAR_AX.map(([n,fn])=>[n,fn(a)]).sort((x,y)=>x[1]-y[1]);
  const pre=n=>n==="Knee-Elbow"?((a.knee+a.clinch)/2<=a.elbow?"knee":"elbow"):n==="Mind"?"defense":AX_PRESET[n];
  let k=0;const streak=(f.trainLog||[]).slice(-2);if(streak.length===2&&streak.every(x=>x===pre(ax[0][0])))k=1;
  return [ax[k],pre(ax[k][0]),k===1];}
function planTip(f){const b=nextBooking(f);if(!b||f.injury)return "";const op=G.F[b.b];
  if(!scouted(op.id)){const bk=oppKnown(G,op.id);return `<div class="kv-row"><span>Fight plan, week ${b.week}</span><b class="dim">${bk?`From the last meeting, ${op.name} favors ${attrName(bk.last.top)} · watch tape to update`:`Scout ${op.name} first, then I can plan the fight`}</b></div>`;}
  const A=adviseCached(f.id,op.id,b.rounds||3);const a=(tapeSnap(op)||op).a;const tg=a.stamina<=Math.min(a.foot,a.guard)?"body":a.foot<=a.guard?"legs":"head";
  return `<div class="kv-row"><span>Fight plan, week ${b.week}</span><b class="goldt">${PLANS[A.best].name} · ${TGT[tg]}</b></div><p class="meta">${op.name}'s weak spot is ${oppIntel(op).weak} · use "Fight prep" in the fight week for a readiness bonus</p>`;}
function masteryLine(f){const s=mainStyle(f),v=styleVal(f,s),m=mastery(f);
  return m?`Mastery: ${STYLE_NAME[s]} ${Math.round(m*100)}%`:`${STYLE_NAME[s]} ${v.toFixed(1)}/${MASTERY_AT}, not yet mastered`;}
function twoRoads(f,T){if(T.pick){const own=mainStyle(f),[wx,wp]=weakPick(f),cur=f.plan.preset;
    const card=(r,t)=>`<div class="road ${cur===r.p?"on":""}"><b>${t}</b><span class="rp" data-tw="${r.p}" data-f="${f.id}">${planName(r.p,r.i)}</span><span class="up">+ ${TW_WHY[r.p]}</span>${r.p===own?`<span class="up">+ It suits her natural style</span>`:r.p===wp?`<span class="up">+ ${esc(wx[0])} is her weak spot now (${wx[1].toFixed(1)})</span>`:""}</div>`;
    return `<div class="roads">${card(T.pick,"Coach's pick")}${card(T.alt,"Another option")}</div>`;}
  const s=T.strong,w=T.weak,m=mastery(f),v=styleVal(f,s.p);const cur=f.plan.preset;
  const pro=m>=1?`Fully mastered. Stats still rise with more training`:m?`Main weapons hit sharper and harder (now ${Math.round(m*100)}%)`:`${(MASTERY_AT-v).toFixed(1)} more points unlocks "Mastery" of ${STYLE_NAME[s.p]}: sharper and stronger`;
  return `<div class="roads">
   <div class="road ${cur===s.p?"on":""}"><b>Road 1 · Build your strengths</b><span class="rp" data-tw="${s.p}" data-f="${f.id}">${planName(s.p,s.i)}</span>
    <span class="up">+ ${pro}</span><span class="up">+ Your own style caps out slower</span><span class="dn">− ${esc(w.w)} remains an opening for opponents</span></div>
   <div class="road ${cur===w.p?"on":""}"><b>Road 2 · Patch the weakness</b><span class="rp" data-tw="${w.p}" data-f="${f.id}">${planName(w.p,w.i)}</span>
    <span class="up">+ ${esc(w.w)} is lowest (${w.v.toFixed(1)}) low stats rise fast</span><span class="up">+ Harder for opponents to find holes</span><span class="dn">− Main weapons don't get sharper</span></div></div>`;}
const DRILL_ROW={punch:"punch",elbow:"punch",defense:"punch",balanced:"punch",kick:"knee",knee:"knee",cond:"knee"};
const DRILL_Q={perfect:"Perfect!",good:"Good",ok:"Okay"};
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
  const res=D.done?`<div class="dres"><b class="${D.bonus>=8?"goldt":""}">${D.bonus>=10?"Excellent session!":D.bonus>=6?"Good session":"Got through it"}</b>
     <span>Training bonus this week <b class="goldt">+${D.bonus}%</b></span><span class="meta">${esc(planName(f.plan.preset,f.plan.intensity))} → ${at}</span>
     ${(()=>{const n=!G.casual&&typeof tsNext==="function"?tsNext(f.id):null;return n?`<div class="mfoot drnx"><button class="btn" data-act="dskip">OK</button><button class="btn primary" data-act="drnext" data-id="${n.id}">Next: ${esc(n.name)} ▸</button></div>`:`<div class="mfoot"><button class="btn primary" data-act="dskip">OK</button></div>`;})()}</div>`
   :`<div class="dctl">${drillGaugeHTML(D)}<span class="dcpips">${Array.from({length:D.need},(_,i)=>`<i class="${D.res[i]||""}">${D.res[i]?DRILL_Q[D.res[i]]:""}</i>`).join("")}</span>
     <button class="btn primary big dtap" data-act="dtap" ${D.taps>=D.need?"disabled":""}>${DRILL_ROW[f.plan.preset]==="knee"?"Kick!":"Punch!"}</button><button class="btn sm ghost" data-act="dskip">Skip</button></div>`;
  return `<h2>Training ${esc(P.name)} · ${esc(f.name)}</h2><p class="meta">Tap when the needle is in the gold zone, ${D.need} times. The closer to the beat, the bigger the training bonus · ${({light:"Light: slow needle, wide zone, +3% per perfect",normal:"Normal training: +6% per perfect",heavy:"Heavy training: fast needle, narrow zone, +7.5% per perfect"})[f.plan.intensity]||""}</p>${UI.trSay&&UI.trSay.id===f.id?trSayHTML(f):""}
   <div class="drillstage" style="background-image:url(${ASSET}${gymBg()})"><canvas width="720" height="400" data-drill="${f.id}"></canvas></div>${res}`;}
function adviceHTML(id){const f=G.F[id],A=trainAdvice(f);const same=f.plan.preset===A.p&&(A.p==="rest"||f.plan.intensity===A.i);
  if(A.two&&!A.two.pick&&!TW.bad){twAsk(f);return `<h2>${coachNm()}'s advice · ${esc(f.name)}</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>Give me a moment to look at her form…</span></div>
   <div class="kv-row"><span>Now</span><b>${planName(f.plan.preset,f.plan.intensity)}</b></div>
   <div class="mfoot roadbtns"><button class="btn primary" data-act="closeModal">Close</button></div>`;} /* v1.91.535: the first look takes a few seconds, then this sheet fills in by itself */
  if(A.two)return `<h2>${coachNm()}'s advice · ${esc(f.name)}</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>${esc(A.why)}</span></div>
   <div class="kv-row"><span>Now</span><b>${planName(f.plan.preset,f.plan.intensity)}</b></div>${twoRoads(f,A.two)}
   ${planTip(f)}<p class="meta">${masteryLine(f)} · Coach only advises, you decide</p>
   <div class="mfoot roadbtns"><span class="meta">Set the program yourself with the "Training program" button</span><button class="btn primary" data-act="closeModal">Close</button></div>`;
  return `<h2>${coachNm()}'s advice · ${esc(f.name)}</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>${esc(A.why)}</span></div>
   <div class="kv-row"><span>Now</span><b>${planName(f.plan.preset,f.plan.intensity)}</b></div>
   <div class="kv-row"><span>Coach suggests</span><b class="goldt">${planName(A.p,A.i)}</b></div>
   ${planTip(f)}<p class="meta">${same?"It's already set the way Coach would":"Coach only advises, you decide"}</p>
   <div class="mfoot roadbtns"><button class="btn primary" data-act="closeModal">Close</button></div>`;}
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
  return `<div class="tvbar seg" role="group" aria-label="View"><button data-act="tview" data-v="cards" aria-pressed="${tv==="cards"}">Cards</button><button data-act="tview" data-v="table" aria-pressed="${tv==="table"}">Squad table</button><button data-act="tview" data-v="spar" aria-pressed="${tv==="spar"}">Sparring</button></div>
   ${flOk()&&R.length>1?flBarHTML(R)+(tv==="cards"&&trAllBtn(R)?`<div class="spbar">${trAllBtn(R)}</div>`:""):R.length>1&&typeof sparHTML==="function"?`<div class="spbar"><button class="btn sm${tv==="spar"?" gold":""}" data-act="tview" data-v="${tv==="spar"?"cards":"spar"}">${tv==="spar"?"◂ Back to training":`🤝 Sparring · ${sparS(G).p.length} pairs ${sparS(G).auto?" · auto":""}${typeof featTag==="function"?featTag("spar"):""}`}</button>${tv==="cards"?trAllBtn(R):""}</div>`:""}   <div class="trwrap tv-${tv}">${tv==="spar"?sparHTML():""}${rosterTableHTML(R)}<div class="tcards">${R.map(f=>tcard(f,trLocked(f))).join("")}</div>${tv==="cards"?trAllHTML(R):""}</div>`;}
/* v1.91.477 (journey review: confirming each fighter every week is the most repeated chore): one sticky button at the bottom of the training cards confirms everyone still unconfirmed with the programme already set */
/* v1.91.517 (Man: empty space beside "คู่ซ้อม"): on phones the confirm-all button fills that row and no longer floats over the cards */
function trAllBtn(R){if(typeof gtOn==="function"&&gtOn())return "";const n=R.filter(f=>!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f)).length;return n>1?`<button class="btn sm primary" data-act="tlockall">Confirm all (${n})</button>`:"";}
function trAllHTML(R){if(typeof gtOn==="function"&&gtOn())return "";const todo=R.filter(f=>!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f));if(todo.length<2)return "";
  return `<div class="trall"><button class="btn primary" data-act="tlockall">Confirm all programmes (${todo.length})</button><small>Uses each fighter's set programme · skips the drill</small></div>`;}
/* v1.91.284 (Man): on desktop the fighter profile opens as a side panel; a row of faces on top switches fighter without closing it */
function fswitchHTML(id){const f=G.F[id];if(!f||f.camp!=="player")return "";const R=roster(G);if(R.length<2)return "";
  return `<div class="fswitch" role="group" aria-label="Switch fighter">${R.map(x=>`<button data-act="fighter" data-id="${x.id}" data-v="${UI.ptab||"over"}" ${x.id===id?'aria-current="true"':""} aria-label="${esc(x.name)}">${faceImg(x)}</button>`).join("")}</div>`;}
/* v1.91.284 (Man): a squad table like a football-manager game, desktop only — every fighter in one view, click a heading to sort */
const RT_ATTR=["punch","kick","knee","elbow","clinch","guard","stamina"];
function rtVal(f,k){const nb=nextBooking(f);return k==="name"?f.name:k==="lvl"?f.lvl:k==="ovr"?ovr(f.a):k==="cond"?condition(f):k==="fat"?f.fatigue:k==="next"?(nb?nb.week:999):k==="prog"?(f.injury?"~":PRESETS[f.plan.preset].name):f.a[k];}
function rtTone(v){return v>=16?"t4":v>=13?"t3":v>=10?"t2":"t1";}
function rosterTableHTML(R){const S=UI.rsort||{k:"ovr",d:-1};const on=k=>S.k===k?" son":"";const fl=UI.rsortT&&Date.now()-UI.rsortT<600;const st=UI.stampIds||[];
  const todo=R.filter(f=>!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f));const rows=[...R].sort((x,y)=>{const a=rtVal(x,S.k),b=rtVal(y,S.k);return (typeof a==="string"?a.localeCompare(b,"th"):a-b)*S.d;});
  const tip={ovr:"Average of all stats",cond:"Fight readiness · drops with fatigue or injury",fat:"Fatigue · over 70 risks injury and tires faster in a fight",next:"Next booked fight",prog:"This week's training",stamina:"Stamina · size of the energy tank in a fight"};
  const H=(k,t,cls="")=>`<th class="${cls}${S.k===k?" on":""}" aria-sort="${S.k===k?(S.d>0?"ascending":"descending"):"none"}"><button data-act="rsort" data-v="${k}"${tip[k]?` data-tip="${tip[k]}"`:""}>${t}${S.k===k?(S.d>0?" ▲":" ▼"):""}</button></th>`;
  return `<div class="rtable px${fl?" flash":""}">${todo.length>1?`<div class="rt-top"><button class="btn sm gold" data-act="tlockall">Confirm all (${todo.length})</button><span class="meta">Uses each fighter's set programme · skips the drill mini-game</span></div>`:""}<table><thead><tr>${H("name","Fighter","l")}${H("lvl","Lv")}${H("ovr","Overall")}${RT_ATTR.map(k=>H(k,ATTR_LABEL[k])).join("")}${H("cond","Ready")}${H("fat","Fatigue")}${H("next","Next fight","l")}${H("prog","Training","l")}<th></th></tr></thead><tbody>
   ${rows.map(f=>{const L=trLocked(f),nb=nextBooking(f),c=condition(f),pf=projFatigue(f),op=nb&&G.F[nb.b];
    const si=st.indexOf(f.id);return `<tr class="${f.injury?"inj":""}${si>=0?" stamp":""}"${si>=0?` style="--sd:${si*.14}s"`:""}><td class="l${on("name")}"><button class="rtn" data-act="fighter" data-id="${f.id}">${faceImg(f)}<b>${esc(f.name)}</b>${f.sp>0?"<span class=\"pill gold\">Skill</span>":""}${f.injury?"<span class=\"pill red\">Hurt</span>":""}</button></td>
     <td class="num${on("lvl")}">${f.lvl}</td><td class="num rtovr ${rtTone(ovr(f.a))}${on("ovr")}">${ovr(f.a).toFixed(1)}</td>${RT_ATTR.map(k=>{const g=(f.gains&&f.gains[k])||0;return `<td class="num ${rtTone(f.a[k])}${on(k)}"${g>=.05?` data-tip="Last week +${g.toFixed(1)}"`:""}>${f.a[k].toFixed(1)}${g>=.05?'<i class="rtup">▲</i>':""}</td>`;}).join("")}
     <td class="${on("cond").trim()}"><span class="rtbar" data-tip="Readiness ${c}"><i style="--v:${c}%;--c:${condColor(c)}"></i></span></td>
     <td class="${on("fat").trim()}"><span class="rtbar" data-tip="Fatigue now ${Math.round(f.fatigue)} · after this week's training ${Math.round(pf)}${pf>70?" · injury risk":""}"><i style="--v:${Math.round(f.fatigue)}%;--c:${f.fatigue>70?"var(--red)":f.fatigue>=52?"var(--warn)":"var(--green)"}"></i><small class="num">${Math.round(f.fatigue)}</small></span></td>
     <td class="l${on("next")}">${nb&&op?`<span class="meta">Wk ${nb.week}</span> ${esc(op.name)}`:'<span class="meta">—</span>'}</td>
     <td class="l${on("prog")}">${isAway(G,f.id)?"<span class=\"meta\">Away</span>":f.injury?"<span class=\"meta\">Recovering</span>":`<button class="rtp" data-act="tpick" data-id="${f.id}">${PRESETS[f.plan.preset].name}${f.plan.preset==="rest"?"":` · ${INTENSITY[f.plan.intensity].name}`}</button>`}</td>
     <td>${f.injury||isAway(G,f.id)?"":autoOn(f)?"<span class=\"tc-ok auto\">↻ Repeating</span>":flLock(f)?"<span class=\"tc-ok auto\">Auto</span>":L?`<span class="tc-ok${si>=0?" stampok":""}">✓</span>`:`<button class="btn sm gold" data-act="tlock" data-id="${f.id}">Confirm</button>`}</td></tr>`;}).join("")}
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
  const lead=[rest?`Rest ${rest}`:"",P.length?`Fight plans: ${P.length}`:"",blind?`No tape ${blind}`:""].filter(Boolean).join(" · ");
  const rows=ids.map(id=>{const f=G.F[id],t=adv[id],bs=P.filter(b=>b.a===id);
    const ic=!t?"":t.p==="rest"?"😴":t.p==="prep"?"🥊":"💪";
    const prog=t?`<span class="cqp ${t.p==="rest"?"rest":""}"><i class="cico">${ic}</i>${esc(planName(t.p,t.i))}</span>`:`<span class="cqp keep">Same program</span>`;
    const fl=bs.map(b=>{const op=G.F[b.b],c=coachPick(b);return `<span class="cqf">🥊 ${esc(op?op.name.split(" ")[0]:"")} week ${b.week} · ${esc(PLANS[c.pl].name)}${scouted(b.b)?"":`<em> · no tape yet</em>`}</span>`;}).join("");
    const det=[t?esc(t.two&&!t.two.pick?"No fight soon, so Kru starts by patching her weak spot.":t.why):"",...bs.map(b=>{const op=G.F[b.b],sc=scouted(b.b),cost=scoutCost(b.b);return sc?`Kru has watched the tape · this plan has the edge`:`Haven't scouted ${esc(op?op.name:"")} yet, so Balanced for now <button class="btn sm" data-act="scout" data-v="${b.b}" ${G.cash<cost?"disabled":""}>${scoutLabel(b.b)}</button>`;})].filter(Boolean).map(x=>`<p>${x}</p>`).join("");
    return `<details class="cqrow"><summary><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(f.name)}</b><span class="cqr">${prog}${fl}</span><i>›</i></summary>${det}</details>`;}).join("");
  return `<div class="wnew cq"><div class="cqh"><img src="${faceSrc("coach")}" alt=""><div><h2>This week's plan from ${coachNm()}</h2><p class="lead">${lead}</p></div></div>
   <div class="cqlist">${rows}</div>
   <p class="meta wnhint">Tap a name for the reason · to change one fighter, tap her card</p></div>
   ${coachAllOn(G)?"":`<p class="meta wnhint">🔒 The confirm-all button opens once the camp has 5 fighters and Kru Daeng is Lv.3 (now ${roster(G).length} fighters · Lv.${G.fac.daeng||1})</p>`}
   <div class="mfoot"><button class="btn" data-act="closeModal">Close</button>${coachAllOn(G)?`<button class="btn gold" data-act="coachall">Go with Kru</button>`:""}</div>`;}
/* v1.91.238 (Man): heavy/light finally matter — stale after 3 heavy weeks, peak form after a light week before a fight */
function peakSoon(f){const b=nextBooking(f);return !!(b&&b.week===G.week&&!f.injury&&(f.plan.preset==="rest"||f.plan.intensity==="light")&&projFatigue(f)<=PEAK.fat);}
function intHint(f){const n=heavyRun(f),b=nextBooking(f),wk=b?b.week-G.week:99;
  const t=f.plan.intensity==="heavy"&&n>=2?`<b class="redt">Heavy for ${n} weeks in a row</b>, her body has gone stale: gains fall to ${Math.round(HEAVY_STALE*100)}% and morale drops · do one normal week, then go heavy again`
   :wk===0?`Fighting this week · train <b>light</b> and keep fatigue at or under ${PEAK.fat} for <b class="goldt">peak form</b>: full stamina and sharper on fight night`
   :`Heavy = biggest gains but tires fast · no more than 2 heavy weeks in a row · train light in fight week for peak form`;
  return `<p class="meta inthint">${t}</p>`;}
/* v1.91.238 (Man): the old gauge's white tick read as noise. Solid = fatigue she keeps, stripes = what this week adds, faded = what she recovers */
const fatWord=v=>v>70?"Injury risk!":v>55?"tiring":v>30?"Getting tired":"Fresh";
function fatGauge(now,nx){now=Math.round(clamp(now,0,100));nx=Math.round(clamp(nx,0,100));const d=nx-now,bc=nx>70?"var(--red)":nx>55?"var(--warn)":"var(--green)";
  return `<div class="fatg2" data-tip="Fatigue now ${now} → after this week's training ${nx}${nx>70?" · over 70 risks injury":""}"><span class="fl">Fatigue</span><i class="fg2 ${d>0?"up":"down"}" style="--lo:${Math.min(now,nx)}%;--hi:${Math.max(now,nx)}%;--bc:${bc}"></i><span class="fv fw ${nx>55?"redt":nx>30?"warnt":"greent"}">${fatWord(nx)}</span></div>`;}
/* v1.91.352 (Man: picking her programme yourself should feel alive) — her one-line reaction when you confirm a programme on her card */
const TR_SAY={"kati":{"rest":["Rest? …Okay. But I'm still stretching.","I'll sleep like a rock and come back stronger!"],"prep":["The fight's close. I'm ready. Grandpa's watching for sure.","Drilling the plan till it's sharp. No hesitating in the ring."],"tired":["I can do it… probably.","My legs are a bit heavy. But you said so, so I'm going!"],"again":["Same program again! Good. I haven't maxed it yet."],"balanced":["A bit of everything. Like Grandpa taught."],"punch":["Good punches, used in the right place. I remember!"],"kick":["Kicks?! That bag's in trouble today."],"knee":["Knees and clinch. Nobody's slipping out of my grip."],"elbow":["Elbows! I've been waiting all week for this one!"],"defense":["Defense and counters… I'll stay calm. Promise."],"cond":["Running? I'll reach the temple before the monks ring the bell!"],"heavy":["Heavy! That's how I like it!","Full power. Don't worry about me!"],"light":["Light's fine. I'll save my strength."]},"mali":{"rest":["Rest~? Then I'll go help Pa Daeng make sweets.","I'm going to nap till I'm full~"],"prep":["Fight's close. I'll make my feet as light as they get.","Fight prep~ I won't forget the plan, promise."],"tired":["I'm smiling… but my legs stopped smiling.","Okay~ If I fall asleep in the ring, no laughing."],"again":["Same one~ I'll beat last week!"],"balanced":["Balanced~ Like a garland, every flower even."],"punch":["Punches! My hands are quick from garlands~"],"kick":["Kicks~ I'm small but my kicks are loud!"],"knee":["Knees? I'll have to jump really high~"],"elbow":["Elbows inside~ I'll sneak in close."],"defense":["Defense and counters~? I won't run away this time!"],"cond":["Running~? Thirty thousand steps is easy."],"heavy":["Heavy~? Okay! No whining from me!","Training this hard, Dad would be happy~"],"light":["Light~ I'll sing while I train."]},"rin":{"rest":["Rest. The data agrees. I won't argue.","I'll use the day off to watch tape. …Does that count as rest?"],"prep":["Three pages of notes. This fight is calculable.","Fight prep. Every preventable mistake gets prevented."],"tired":["My fatigue is above the recommended level. …But if you're sure, I'll trust you.","I'll do it. Just noting for the record that I warned you."],"again":["Same program. Bigger sample size."],"balanced":["Balanced. Low variance. I like it."],"punch":["Punches. I'll time every single one."],"kick":["Kicks. Hip angle at forty-five degrees. I'll measure."],"knee":["Knees and clinch. Center of gravity is everything. I'll keep it low."],"elbow":["Elbows inside. Shortest range, lowest error."],"defense":["Defense and counters. Reading the fight is what I do best."],"cond":["Running. I've already set a step goal."],"heavy":["Heavy. I won't complain. I'll log it.","My body can take this load. I checked."],"light":["Light but precise. Best efficiency per effort."]},"ploy":{"rest":["Rest. …Not used to it. But fine.","Rest is fine. Still waking at five, though."],"prep":["Fight's close. I'll drill the plan till I can do it blind.","Fight prep. Like Dad taught. No shortcuts."],"tired":["The knee's holding. …Keep an eye on it for me.","A bit much. Not backing down."],"again":["Again. You sound just like Dad."],"balanced":["Balanced. Good. Basics first."],"punch":["Punches. Light, but solid."],"kick":["Kicks. Long range is home."],"knee":["Knees and clinch. I'll keep the neck locked still."],"elbow":["Elbows. Good. Nobody likes inside range, but you need it."],"defense":["Defense and counters. Let them make the mistake first."],"cond":["Running. Good. These legs never say no to a run."],"heavy":["Heavy. Fine. I won't let you down.","Heavy. …Dad would smile."],"light":["Light. Understood. Saving it for fight night."]},"fah":{"rest":["Rest?! …Fine. Not that Fah's tired!","Rest it is! Watch Fah sleep like a champ!"],"prep":["Fight's close! Fah'll drill the plan by heart. Not because you said so!","Fight prep! Whoever's in the way gets kicked!"],"tired":["Fah can do it!! …Stop looking at Fah like that!","Heavy again… Fine! But you're buying dinner!"],"again":["Same again! Fah's not bored… only a little."],"balanced":["Balanced? Boring! …But fine."],"punch":["Punches! Fah's breaking that bag!"],"kick":["Kicks! Fah's specialty! Watch closely!"],"knee":["Knees! Whoever clinches Fah will regret it!"],"elbow":["Elbows! A tiger needs fangs!"],"defense":["Defense… Fah hates waiting! But Fah'll try."],"cond":["Running?! Fah can outrun the neighbor's dog!"],"heavy":["Heavy, obviously! Light isn't Fah's style!","Heavy it is! Not doing it for you!"],"light":["Light? …You think Fah can't take it?! …Fine."]},"any":{"rest":["Resting up. Back at full strength soon."],"prep":["Fight's close. Ready!"],"tired":["A little tired. I can manage."],"again":["Same program. Got it!"],"balanced":["Balanced. Understood."],"punch":["Punches. Let's go!"],"kick":["Kicks. Here we go!"],"knee":["Knees and clinch. On it!"],"elbow":["Elbows inside. Let's go!"],"defense":["Defense and counters. Staying calm."],"cond":["Running! Off I go."],"heavy":["Heavy's fine. I've got this!"],"light":["Light. Saving energy."]}};
function trSayPick(f){const S=TR_SAY[f.id]||TR_SAY.any,p=f.plan.preset,it=f.plan.intensity,T=f.trainLog||[],r=Math.random();
  const k=p==="rest"?"rest":p==="prep"?"prep":it==="heavy"&&(f.fatigue>=55||heavyRun(f)>=2)?"tired":T[T.length-1]===p&&r<.5?"again":it==="heavy"&&r<.4?"heavy":it==="light"&&r<.4?"light":p;
  const a=S[k]||S[p]||S.balanced;let t=a[Math.floor(Math.random()*a.length)];if(a.length>1&&t===UI.trSayLast)t=a[(a.indexOf(t)+1)%a.length];UI.trSayLast=t;return t;}
const trSayHTML=f=>`<div class="trsay"><img class="cav" src="${faceSrc(f.id,"happy")}" alt=""><p>${esc(UI.trSay.t)}</p></div>`;
/* v1.91.517 (Man: "drop the skill-up notices and everything that isn't about training; I should see 2.5–3 cards at once"): picture, name + style, fatigue, sparring partner in one line, two buttons */
function tcard(f,L){const pf=projFatigue(f),aw=isAway(G,f.id),au=autoOn(f),m=typeof sparMate==="function"&&!f.injury&&!aw?sparMate(G,f.id):null,mo=m&&sparOn(G,f.id);
  const say=UI.trSay&&UI.trSay.id===f.id&&UI.trSay.card?trSayHTML(f):"",pg=mo&&f.plan.preset!=="rest"?Math.round(sparPresetGain(G,f,f.plan.preset)*100):0;
  return `<section class="px tcard ${L?"locked":""}">${say}${!L&&!f.injury?"<i class=\"tdot\" aria-label=\"Program not confirmed\"></i>":""}<div class="tc-anim" role="button" tabindex="0" data-act="fighter" data-id="${f.id}" data-v="${skReady(f)?"skill":"train"}" aria-label="ข้อมูล ${esc(f.name)}" style="background-image:url(${ASSET}${gymBg()})"><canvas width="220" height="190" data-sprite="${f.id}" data-floor="1"></canvas>${skReady(f)?`<i class="tc-star" aria-label="Skill points available">★</i>`:""}<span class="tc-st">${styleBadge(f)}</span>
     <span class="tr-pre">${aw?"Away":f.injury?"Recovering":PRESETS[f.plan.preset].name}</span></div>
   <div class="tc-body"><div class="tc-h"><b class="nm">${esc(f.name)}</b><span class="lv">Lv.${f.lvl}</span>${prepLine(f)}</div>
    ${fatGauge(f.fatigue,pf)}
    ${m&&G.F[m]?`<p class="tc-sp${mo?"":" off"}">${mo?`Sparring with ${esc(G.F[m].name)}${pg?` · gains +${pg}%`:""}`:`Sparring partners ${esc(G.F[m].name)} · resting this week`}</p>`:""}
    ${aw||f.injury?`<span class="tc-ok auto">${aw?`Back in ${awayLeft(G,f.id)} weeks`:`Recovering, ${f.injury} weeks`}</span>`:`<div class="tc-btns">${flLock(f)?`<button class="btn sm" data-act="tpick" data-id="${f.id}">Change</button>`:L&&!au?`<span class="tc-ok${f.drillBonus>0&&!G.casual?" hand":""}">${f.drillBonus>0&&!G.casual?`✓ By hand +${Math.round(f.drillBonus*100)}%`:"✓ Confirmed"}</span>`:`<button class="btn sm${L?"":" gold"}" data-act="tpick" data-id="${f.id}">${au?`↻ ${autoLeft(f)} weeks`:"Training"}</button>`}${coachOn()?`<button class="btn sm ask tcadv" data-act="advice" data-id="${f.id}">Kru tip</button>`:""}</div>`}
</div></section>`;}
// programme sheet: 4 columns, intensity hidden for rest
function tpickHTML(id){const f=G.F[id],rest=f.plan.preset==="rest"; /* v1.91.389 (Man): same layout as the Quick Mode hub */
  return `<h2>Training program · ${esc(f.name)}</h2>${coachOn()?`<button class="linkbtn tpadv" data-act="advice" data-id="${f.id}">Ask Kru Daeng what to train ▸</button>`:""}${fpTrainHub(f,true)}
   <label class="autotr"><input type="checkbox" data-act="autotr" data-id="${f.id}" ${autoOn(f)?"checked":""}><span>Keep this plan for 4 weeks <small>${autoOn(f)?`(weeks left: ${autoLeft(f)})`:"(no need to confirm each week)"}</small></span></label>
   <div class="mfoot tpfoot"><button class="btn gold tpgo" data-act="tpickok" data-id="${f.id}">Confirm program</button></div>`;} /* v1.91.408 (Man): the 4-week line is one line, the confirm button is big, gold and pulses */ /* v1.91.394 (journey test): picking and confirming were two separate steps; the pop-up button now confirms */
const TGT={head:"Head",body:"Body",legs:"Legs"};
function nextBooking(f){return G.bookings.filter(b=>b.a===f.id).sort((x,y)=>x.week-y.week)[0];}
// fight plan folds to one line; the sheet holds the choices and a confirm
function prepLine(f){const b=nextBooking(f);if(!b||f.injury)return "";const op=G.F[b.b];
  return `<button class="fpbtn ${b.planSet?"set":""}" data-act="fplan" data-id="${b.id}" aria-label="Fight plan week ${b.week} vs ${esc(op.name)}"><b>${b.planSet?"✓ Fight plan":"Set fight plan"}</b></button>`;}
/* v1.89.5: fights that come by letter (belts, challenges, gang, odd jobs) start the same day — set the plan first, like a booked fight */
function questPlan(b,go){let best="balanced";try{if(scouted(b.b))best=adviseCached(b.a,b.b,b.rounds||3).best||"balanced";}catch(e){}
  UI.qb=b;UI.fpDraft={plan:best,target:"body"};
  UI.modal={type:"fplan",id:b.id,after:()=>{if(!b.planSet){b.plan=UI.fpDraft.plan;b.tac={...(b.tac||{}),target:UI.fpDraft.target};b.planSet=true;}UI.qb=null;go();}};render();}
const fpBooking=id=>(G.bookings||[]).find(x=>x.id===id)||(UI.qb&&UI.qb.id===id?UI.qb:null);
/* v1.91.517 (Man: "fights set outside the schedule have no Kru advice like training does"): one "Kru advice" button on every plan sheet.
   Tape watched = the plan that beats her; no tape = the plan that suits our own fighter, and Kru says so (never leaks the opponent). */
function planAdvice(b){const f=G.F[b.a],op=G.F[b.b];if(op&&op.a&&scouted(op.id)){const c=coachPick(b),A=adviseCached(b.a,b.b,b.rounds||3);return {pl:c.pl,tg:c.tg,why:`The best answer to their style. Win chance about ${Math.round(A.bestRate*20)*5}%`};}
  const a=f.a,av=Object.values(a).reduce((x,y)=>x+y,0)/Math.max(1,Object.keys(a).length),S=[["counter",(a.counter+a.iq)/2,"body","counter timing"],["outside",(a.kick+a.foot)/2,"legs","kicks and range control"],["clinch",(a.knee+a.clinch)/2,"body","knees and the clinch"],["pressure",(a.punch+a.elbow+a.stamina)/3,"head","punches and elbows"]].sort((x,y)=>y[1]-x[1])[0];
  return S[1]-av<.4?{pl:"balanced",tg:"body",why:"We don't know their style yet, so stay balanced"}:{pl:S[0],tg:S[2],why:`No tape yet, so this plays to ${f.name}'s strength: ${S[3]}`};}
function fplanHTML(bid){const b=fpBooking(bid);if(!b)return "";const q=b===UI.qb;const f=G.F[b.a],op=G.F[b.b];if(!f||!op||!op.a)return `<h2>Fight plan</h2><p class="meta">This bout has no opponent record to plan against — it will use the balanced plan</p>`; /* v1.91.126: a bout whose opponent record is missing no longer breaks the plan sheet */const pl=UI.fpDraft.plan,tg=UI.fpDraft.target;const cp=scouted(op.id)?counterPreset(op):null;
  /* v1.91.572 (Man, 28 Dec: "after watching the tape it should recommend down there too"): the advice follows the tape, and both rows of buttons carry its star */
  const adv=coachOn()&&(UI.fpDraft.adv||scouted(op.id))?planAdvice(b):null,st=on=>on?`<i class="fps" role="img" aria-label="Coach's pick">★</i>`:"";
  return `<h2>Fight plan · ${esc(f.name)} vs ${esc(op.name)}</h2>
   ${/* v1.91.578 (Man, 29 Dec): the top as in v1.91.577 — style in one line, tape and Kru Daeng side by side; the plans below as players know them, three to a row with the words under them */""}<div class="fp-i">${styMatchHTML(f,op)}${scouted(op.id)?`<p class="meta">Best at ${oppIntel(op).top}</p>`:""}</div>
   ${scouted(op.id)&&(adv||!coachOn())?"":`<div class="fp-b">${scouted(op.id)?"":`<button class="btn sm gold" data-act="scout" data-v="${op.id}" ${G.cash<scoutCost(op.id)?"disabled":""}>${scoutLabel(op.id)}</button>`}${coachOn()&&!adv?`<button class="btn sm fpadv" data-act="fpbest" data-id="${b.id}">Kru tip</button>`:""}</div>${scouted(op.id)?"":plScout()}`}
   ${adv?`<div class="ctip"><img src="${faceSrc("coach")}" alt=""><span><b>Kru suggests: ${PLANS[adv.pl].name} · ${TGT[adv.tg]}</b><br>${esc(adv.why)}</span></div>`:""}
   ${flavorHTML(b)}
   <h3>Plan</h3><div class="tgrid five">${Object.entries(PLANS).map(([k,p])=>{return `<button data-act="fpd" data-k="plan" data-v="${k}" aria-pressed="${pl===k}">${st(adv&&adv.pl===k)}${p.name}</button>`;}).join("")}</div><p class="meta tdesc">${esc(PLANS[pl].desc)}</p>
   <h3>Target</h3><div class="tgrid three">${Object.entries(TGT).map(([k,t])=>`<button data-act="fpd" data-k="target" data-v="${k}" aria-pressed="${tg===k}">${st(adv&&adv.tg===k)}${t}</button>`).join("")}</div><p class="meta tdesc">${PL_TGT[tg]||""}</p>
   ${typeof crewPlanHTML==="function"?crewPlanHTML(b):""}
   ${cp&&!q&&!trLocked(f)?`<button class="cprep ${f.plan.preset===cp?"on":""}" data-act="preset" data-f="${f.id}" data-v="${cp}">${f.plan.preset===cp?"✓ Counter-training this week":"💡 Counter-train: "+PRESETS[cp].name}</button>`:""}
   ${q?`<p class="meta center">${b.dm?"Tournament bouts run back to back. Set a plan and step in":"Letter fights start right away. Set a plan and go"}</p>`:""}
   <div class="mfoot">${q?"":`<button class="btn ghost" data-act="closeModal">Cancel</button>`}<button class="btn primary" data-act="fpok" data-id="${b.id}">${q?"Confirm plan · Fight":"Confirm plan"}</button></div>`;}
/* v1.91.474 (Man: "I like Quick Mode's goal dots — use them on the fights page"): the season as four stops, the one that matters now in plain words */
function storyRoadHTML(){if(typeof casualOn==="function"&&casualOn(G))return "";const w=G.week,me=id=>G.F[id]&&G.F[id].camp==="player",any=a=>(a||[]).some(me);
  const inQ=any([...(G.qual||{}).A||[],...(G.qual||{}).B||[]]),inS=any([...(G.semis||{}).A||[],...(G.semis||{}).B||[]]),inF=any([...(G.finalists||{}).A||[],...(G.finalists||{}).B||[]]),champ=Object.values(G.champ||{}).some(me);
  const S=[{wk:20,t:"Reach the subdistrict top 4",done:w>20&&inQ,failed:w>20&&!inQ},{wk:40,t:"Reach the district top 4",done:w>40&&inS,failed:(w>20&&!inQ)||(w>40&&!inS)},
    {wk:44,t:"Win the provincial semi-final",done:inF,failed:(w>40&&!inS)||(w>44&&!inF)},{wk:49,t:"Provincial final",done:champ,failed:(w>44&&!inF)||(w>49&&!champ)}];
  const cur=S.find(g=>!g.done&&!g.failed),left=cur?cur.wk-w:0;const rows=standings(G,"A"),i=rows.findIndex(r=>r.f.camp==="player");
  const rank=cur&&cur.wk<=40&&i>=0?`<span class="qg2-rk">Now ${esc(rows[i].f.name)} Rank ${i+1}</span>`:"";
  /* v1.91.517 (Man: "เป้าหมายมีเกจ ไมล์สโตน"): the year as one gauge, four equal stretches, a milestone at the end of each */
  const stops=[0,20,40,44,49],si=stops.findIndex((x,i)=>i&&w<=x),gp=si<0?100:Math.round((si-1+(w-stops[si-1])/(stops[si]-stops[si-1]))*25);
  const lab=g=>g.failed?"✕":g.done?"✓":g.wk;
  return `<button class="qg2 sroad" data-act="goalrank">${cur?`<div class="qg2-now"><small>Goal · <em>${left>0?`${left} weeks`:"Decided this week!"}</em></small><b>${cur.t}</b>${rank}</div>`:`<div class="qg2-now"><b>${champ?"Provincial champions this year!":"This season is over · get ready for next year"}</b></div>`}<ol class="qg2-road" aria-label="This year's goals" style="--gp: ${gp}%">${S.map(g=>`<li class="${g.failed?"fail":g.done?"done":g===cur?"now":""}" title="Week ${g.wk}: ${g.t}"><i>${lab(g)}</i><span class="sr">Week ${g.wk}: ${g.t}</span></li>`).join("")}</ol></button>`;}
function fightsHTML(){
  const sub=UI.fsub;
  const rg=!(typeof casualOn==="function"&&casualOn(G))&&regionOn()&&(REGION_LIVE?!!G.region:/regiondev/.test((typeof location!=="undefined"&&location.hash)||"")); /* v1.91.517 (Man: "ศึกชิงเจ้าสี่ภาคไม่ควรโชว์"): until the chapter ships the tab needs #regiondev in the address itself, a device that was once a tester no longer keeps it · v1.90 (hidden): the regional chapter tab — players see it once the letter came; testers (#regiondev) always */
  /* v1.91.517 (Man): one row of tabs, the special arenas are the small button at its right end, then the goal on one line */
  const spOK=typeof arenaOpen==="function"&&upgOn()&&!G.casual&&arenaOpen(G).any&&(absWeek(G)>=SP_PVP_NOTE||sub==="sp")/* v1.91.629 (Benz 16): the tab arrives together with the page that explains it, not in week 1 */,cur=sub==="rank"?"rank":sub==="region"&&rg?"region":sub==="sp"&&spOK?"sp":"offers",tb=(k,n)=>`<button data-act="fsub" data-v="${k}" aria-pressed="${cur===k}">${n}</button>`;
  return `<div class="seg subtabs ftabs">${tb("offers","Offers & schedule")}${tb("rank","Rankings")}${rg?tb("region","Four Regions Championship"):""}${spOK?`<button class="fspb" data-act="fsub" data-v="sp" aria-pressed="${cur==="sp"}" aria-label="Shadow Battles (PvP) and special arenas">⚔️<small>PvP · Special</small>${cur!=="sp"&&spDot(G)?`<i class="fdot" aria-label="Something is waiting"></i>`:""}</button>`:""}</div>${cur==="offers"?fightOverviewHTML():""}`+(cur==="rank"?rankHTML():cur==="region"?regionTabHTML():cur==="sp"?spHubHTML():offersHTML());}
function regionTabHTML(){if(typeof REGION!=="undefined")return REGION.html();
  regionLoad().then(()=>render()).catch(()=>{UI.rgErr=1;render();});
  return `<section class="px card"><p class="meta center">${UI.rgErr?"Couldn't load the Four Regions Championship. Try opening this page again.":"Loading the Four Regions Championship…"}</p></section>`;}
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
  const L=reg?["Cross-region tape, bro. Bus fare and fuel included.","Shot out in the provinces, this one's hard to find."]:m>=1.8?["A camp this famous haggling with me? Come on.","Celebrity price. Secrets included.","Saw your camp's van parked out front, so the price went up on its own."]:m>=1.3?["Your camp's getting famous lately, prices gotta follow.","Lots of people asking for this tape, so it went up a bit."]:["Friendship price, small camps stick together.","Last copy, bro. Just take it."];
  return L[(gameWeek(G)+String(id).length)%L.length];}
const scoutLabel=id=>rinFree()?"Rin's tape · free":scoutCost(id)?`Scout ${fmt(scoutCost(id))}`:"Scout (free)";
const scouted=id=>G.scoutAbs&&G.scoutAbs[id]!=null&&gameWeek(G)>=G.scoutAbs[id]&&gameWeek(G)-G.scoutAbs[id]<=8;
/* v1.91.80 (Man): three levels of what we know about an opponent before the bell —
   0 a rough read from her name and record (a 4-point window that always holds the real number),
   1 what we saw in our last fight or an old tape (±1 around those numbers, she may have grown since),
   2 the tape: exact numbers as of the week we watched it (they do not follow her training afterwards) */
const CMP_ROWS=[["Punch",a=>a.punch],["Kick",a=>a.kick],["Knee/Elbow",a=>(a.knee+a.elbow)/2],["Guard",a=>(a.guard+a.counter)/2],["Endurance",a=>(a.stamina+a.dur)/2]];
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
function oppIntel(op){const T=scouted(op.id)?tapeSnap(op):null,a=T?T.a:op.a; /* v1.91.80: as seen on the tape */const wp=[["Punch",a.punch],["Kick",a.kick],["Knee",a.knee],["Elbow",a.elbow]].sort((x,y)=>y[1]-x[1]);
  const weak=[["guard","Loose guard · head shots work"],["stamina","Low power · body shots drain her"],["foot","Slow footwork · leg kicks slow her more"],["clinch","Weak clinch · inside fighting has the edge"],["dur","Can't take much punishment"]].sort((x,y)=>a[x[0]]-a[y[0]])[0];
  return {top:`${wp[0][0]} (${wp[0][1].toFixed(0)}) and ${wp[1][0]} (${wp[1][1].toFixed(0)})`,weak:weak[1]};}
function h2hText(op){const h=G.h2h&&G.h2h[op.id];return h&&(h.w+h.l+h.d)?`Met before ${h.w+h.l+h.d} times · won ${h.w} lost ${h.l}${h.d?` drew ${h.d}`:""}`:"";}
// v1.35: trust finally does something you can see: corner orders land better, losses hurt less
const trustBonus=f=>f&&f.camp==="player"?clamp(((f.trust||0)-40)/1000,-.02,.04):0;
function trustText(f){const t=Math.round(f.trust||0),b=Math.round(trustBonus(f)*1000)/10;
  return `Trust ${t}: ${b>0?`follows corner orders well, accuracy +${b}%`:b<0?`still hesitant with corner orders, accuracy ${b}%`:"follows orders as usual"}${t>=60?" · losses hurt morale less":" · at 60, losses won't crush her spirit"}`;}
function personaOf(op){return !op.canon&&typeof PERSONA!=="undefined"?PERSONA[op.name]:null;}
function oppMemoHTML(op,bk){const L=bk.last,dv=+(ovr(op.a)-L.ovr).toFixed(1);
  return `<div class="memo"><b>📒 ${coachNm()}'s notebook</b><span>Met ${bk.n} times · last in year ${L.season} week ${L.wk} (${L.res==="W"?"we won":L.res==="L"?"we lost":"Draw"}${L.type?` ${esc(L.type)}`:""})</span><span>Main weapon then: ${attrName(L.top)} · counter plan then: train "${PRESETS[L.cp]?PRESETS[L.cp].name:"-"}"</span><span class="dim">${dv>=.8?`Looks much sharper than last time`:dv>=.3?`Looks a little better than last time`:"About as good as last time"} · old info, she may have something new</span></div>`;}
/* v1.91.80 (Man): Rin analyses the tape — a year of the opponent's numbers (recorded every 4 weeks, plus our last bout and the tape itself),
   what rose fastest, how her pace compares, and where she'll likely be on fight night. Needs the tape AND Rin in camp. */
const RH_ROWS=["Overall","Punch","Kick","Knee/Elbow","Guard","Endurance"];
function rinSeries(op){const pts=[];for(const h of (G.oppHist&&G.oppHist[op.id])||[])pts.push([h[0],...h.slice(1).map(x=>x/10)]);
  const bk=oppKnown(G,op.id);if(bk&&bk.last&&bk.last.v)pts.push([bk.last.abs,bk.last.ovr,...bk.last.v]);
  const T=tapeSnap(op);if(T)pts.push([T.abs,...oppRow(T.a).map(x=>x/10)]);
  const m=new Map();for(const p of pts.sort((a,b)=>a[0]-b[0]))m.set(p[0],p);const T0=T?T.abs:gameWeek(G);return [...m.values()].filter(p=>p[0]<=T0&&p[0]>T0-52);}
function rinRead(op){const S=rinSeries(op);if(S.length<2)return {S,few:true};const a=S[0],z=S[S.length-1],span=Math.max(1,z[0]-a[0]),d=i=>z[i]-a[i];
  let all=0,n=0;for(const id in G.oppHist||{}){const H=G.oppHist[id];if(H.length>=2){all+=(H[H.length-1][1]-H[0][1])/10/Math.max(1,H[H.length-1][0]-H[0][0]);n++;}}
  const avg=n?all/n:0,pace=d(1)/span,rows=[2,3,4,5,6].map(i=>({i,dv:d(i)})).sort((x,y)=>y.dv-x.dv),top=rows[0];
  const x=tapeCtx(op.id),ahead=x?Math.max(0,x.week-G.week):0;return {S,span,pace,avg,top,ahead,proj:z[top.i]+(top.dv/span)*ahead,z};}
function rinGraphHTML(op){if(!rinIn()||!scouted(op.id))return "";const R=rinRead(op);
  if(R.few)return `<div class="rinbox"><b>📊 Rin's tape analysis</b><p>The back data on ${esc(op.name)} is still thin. I only just started recording. Give it a month or two and the trend will show.</p></div>`;
  const S=R.S,W=300,H=86,x0=S[0][0],x1=S[S.length-1][0],idx=[1,R.top.i],vals=S.flatMap(p=>idx.map(i=>p[i])),lo=Math.floor(Math.min(...vals)-.5),hi=Math.ceil(Math.max(...vals)+.5);
  const X=w=>8+(x1>x0?(w-x0)/(x1-x0):1)*(W-16),Y=v=>H-8-(v-lo)/Math.max(1,hi-lo)*(H-16),line=(i,c,sw)=>`<polyline fill="none" stroke="${c}" stroke-width="${sw}" points="${S.map(p=>`${X(p[0]).toFixed(1)},${Y(p[i]).toFixed(1)}`).join(" ")}"/>${S.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[i]).toFixed(1)}" r="2.4" fill="${c}"/>`).join("")}`;
  const sp=R.pace>R.avg*1.4+.005?"faster than others at her level":R.pace<R.avg*.6?"slower than average":"about average",nm=RH_ROWS[R.top.i-1],sg=v=>(v>=0?"+":"")+v.toFixed(1);
  const L=[`${R.span} weeks before the tape, overall ${sg(R.z[1]-S[0][1])} — progress ${sp}`,R.top.dv>.3?`Fastest riser: ${nm} ${sg(R.top.dv)}`:"She's barely improved lately.",
    R.ahead&&R.top.dv>.3?`If she keeps training like this, on fight night (in ${R.ahead} weeks) ${nm} should be around ${R.proj.toFixed(1)}`:""].filter(Boolean);
  return `<div class="rinbox"><b>📊 Rin's tape analysis</b><svg viewBox="0 0 ${W} ${H}" class="rinsvg" role="img" aria-label="Progress chart"><line x1="8" x2="${W-8}" y1="${H-8}" y2="${H-8}" stroke="rgba(255,255,255,.15)"/>${line(1,"#f5cf4f",2.4)}${line(R.top.i,"#6aa8ff",1.6)}</svg>
   <div class="rinleg"><span class="lg1">Overall</span><span class="lg2">${nm}</span><span class="mutt">${R.span} weeks → tape day</span></div>${L.map(t=>`<p>${t}</p>`).join("")}</div>`;}
function intelHTML(op){const bk=oppKnown(G,op.id);if(!scouted(op.id))return `${bk?oppMemoHTML(op,bk):""}<div class="intel locked"><b>${bk?"Old notes, she may have changed":"Not the full picture yet"}</b><span class="ilk">Exact stats <i>???</i></span><span class="ilk">Main weapon now <i>???</i></span><span class="ilk">Weak point <i>???</i></span><span class="ilk">Best plan <i>???</i></span><span>Watch the tape to see it all ${rinFree()?" · Rin watches one free every 3 weeks":""}</span><button class="btn sm gold" data-act="scout" data-v="${op.id}" ${G.cash<scoutCost(op.id)?"disabled":""}>${scoutLabel(op.id)}</button></div>${scoutCost(op.id)?`<small class="tquip">🎞️ Tape seller: "${tapeQuip(op.id)}"</small>`:""}`;
  const I=oppIntel(op),nt=bk&&bk.trick?`<span class="newtrick">⚠️ New trick: trained ${attrName(bk.trick.k)} harder since your last meeting</span>`:bk&&topWeapon(op.a)!==bk.last.top?`<span class="newtrick">⚠️ Main weapon changed from ${attrName(bk.last.top)} to ${attrName(topWeapon(op.a))}</span>`:"";return `<div class="intel"><b>${G.F.rin.camp==="player"?"Rin's analysis":"From the tape"}</b><span>Main weapon: ${I.top}</span><span>Weak spot: ${I.weak}</span>${nt}${bk?`<span class="dim">Met ${bk.n} times</span>`:""}</div>`;}
const BK_BIG={semi:1,final:1,tigerfin:1,region:1,beast:1,special:1,dm:1}; /* an ordinary bout does not need its tier spelled out on the card */
function offersHTML(){const mine=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week);
  return `${mine.length?`<section class="px card fcsec"><h3>Booked fights</h3><div class="list">${mine.map(b=>{const o=G.F[b.b],me=G.F[b.a];
     const v=verdictOf(adviseCached(me.id,o.id,b.rounds||3).bestRate,me,o);
     return `<div class="bookcard fc"><button class="fcinfo" data-act="consider" data-v="${b.id}" aria-label="View info ${esc(o.name)}">Info</button><div class="vsstage"><canvas width="150" height="150" data-sprite="${me.id}" data-mode="guard"></canvas><b class="vsx">VS</b><canvas width="150" height="150" data-sprite="${o.id}" data-mode="guard" data-flip="1"></canvas></div>
       <div class="bk-info"><div class="t">${esc(me.name)} vs ${esc(o.name)}</div><div class="bk-tags"><span class="pill ${b.week===G.week?"red":"gold"}">${b.week===G.week?"This week":`${b.week-G.week} weeks`}</span><span class="pill dtag ${v.c}">${v.t}</span>${flavChips(b)}</div>
       <div class="fcm">${b.win?`<b>${fmt(b.lose)}</b><b class="goldt">Win +${fmt(b.win-b.lose)}</b>`:""}${b.title||BK_BIG[b.tier]?`<span class="fcsp">${b.title||(b.tierName||TIER[b.tier].name)}</span>`:""}</div></div><div class="bk-btns">${b.planSet?`<button class="btn sm done" data-act="fplan" data-id="${b.id}">✓ Plan: ${PLANS[b.plan||"balanced"].name}</button>`:`<button class="btn sm red" data-act="fplan" data-id="${b.id}">Set fight plan</button>`}${scouted(o.id)?`<button class="btn sm done" disabled>${G.F.rin.camp==="player"?"✓ Rin analyzed":"✓ Scouted"}</button>`:`<button class="btn sm gold" data-act="scout" data-v="${o.id}" ${G.cash<scoutCost(o.id)?"disabled":""}>${scoutLabel(o.id)}</button>`}</div>${scouted(o.id)?"":plScout()}</div>`;}).join("")}</div></section>`:""}
   ${dmCardHTML()}<section class="px card fcsec"><div class="card-h"><h3>This week's offers</h3>${G.losses&&G.losses.length?`<button class="btn sm" data-act="lossrev">Review the loss</button>`:""}</div><div class="list">${
     [...G.offers].sort((x,y)=>(y.first?2:y.rv||y.beast||y.hard||y.tier==="special"?1:0)-(x.first?2:x.rv||x.beast||x.hard||x.tier==="special"?1:0)).map(o=>{const op=G.F[o.b],me=G.F[o.a];const A=adviseCached(o.a,o.b,o.rounds||3);const v=verdictOf(A.bestRate,me,op);
       const sp=o.first?["rv","Temple-fair show bout · fights this weekend"]:o.xlp?["rv",o.b==="pailin"?"Pailin's challenge to prove it":"Baiyok's challenge to prove it"]:o.by?["rv","Baiyok's rematch letter"]:o.pc?["rv","Challenge letter from Petchara"]:o.rv?["rv","Grudge match · the whole province is watching"]:o.beast?["beast",QK[o.beast].grp==="rooster"?"Wild bout · Human vs fighting rooster":"Wild bout · Bull wrestling, Muay Thai edition"]:o.tier==="special"?["sp","Special cross-division bout"]:o.rm?["hard",`Rematch · lost to ${G.F[o.a]?G.F[o.a].name:""}`]:o.hard?["hard","Punch up · purse ×1.5"]:o.fair?["fair",o.cross?"Temple fair · cross-division star!":"Temple fair bout · not ranked"]:null;
       const cf=o.status==="conflict",gap=effGap(G,me,op);
       return `<div class="item offer fc ${v.c} ${sp?"spx "+sp[0]:""}"><button class="oxbtn" data-act="declo" data-v="${o.id}" aria-label="Decline this offer">✕</button>${faceImg(op,"sm")}
       <div class="bk-info"><div class="t">${esc(me.name)} vs ${esc(op.name)}</div><div class="bk-tags"><span class="pill ${o.week===G.week?"red":"gold"}">${o.week===G.week?"This week":`${o.week-G.week} weeks`}</span><span class="pill dtag ${v.c}">${v.t}</span>${gap>.4?`<span class="pill gold">★ Bonus</span>`:""}${flavChips(o)}</div>
       <div class="fcm"><b>${fmt(o.lose)}</b><b class="goldt">Win +${fmt(o.win-o.lose)}</b><span class="${sp?"fcsp":""}">${sp?sp[1]:(o.tierName||TIER[o.tier].name)}</span></div>${cf?`<div class="fcw">${esc(o.reason)}</div>`:""}</div>
       <div class="obtns3 bk-btns"><button class="btn sm" data-act="consider" data-v="${o.id}">Opponent info</button><button class="btn sm gold" data-act="accept" data-v="${o.id}" ${cf?"disabled":""}>Accept</button></div></div>`;}).join("")||`<p class="lead">${G.bookings.length?"Fight booked. New offers arrive next week":G.declAbs===gameWeek(G)&&G.week<50?"Offers declined. New ones arrive next week":"No offers (injured, or season over)"}</p>`}</div></section>${typeof plPvpRow==="function"?plPvpRow():""}`;}
// v1.84: career tier chips
const tierIc=t=>t.ic||`<i class="pxcrown" aria-hidden="true"></i>`; /* v1.91.217: the top tier wears a pixel crown, not an emoji */
function tierChip(f,full){const t=tierOf(f);return full?`<span class="tchip t-${t.k}">${tierIc(t)} <b>${t.n}</b></span>`:`<span class="tchip sm t-${t.k}" title="${t.n}" aria-label="Tier ${t.n}">${tierIc(t)}</span>`;}
function tierYearNote(f){if(!G.tierStart||G.tierStart.season!==(G.season||1))snapTiers(G);const k=G.tierStart.t[f.id];if(!k)return "";const t=tierOf(f),a=TIER_BY[k];
  return a.k===t.k?"":`<span class="meta">Start of year ${tierIc(a)} ${a.n} → <b class="${t.i>a.i?"goldt":"mutt"}">${tierIc(t)} ${t.n}</b></span>`;}
function careerHTML(d){const list=Object.values(G.F).filter(f=>f.div===d&&f.camp!=="free"&&f.camp!=="quest").sort((x,y)=>ratingOf(y)-ratingOf(x));
  const mv=tierMoves(G).filter(m=>m.f.div===d);if(!G.tierStart||G.tierStart.season!==(G.season||1))snapTiers(G);
  return `${mv.length?`<div class="tmoves"><div class="ann-h">Moves this year</div>${mv.slice(0,8).map(m=>`<div class="tmv ${m.f.camp==="player"?"me":""}">${faceImg(m.f,"sm")}<b>${esc(m.f.name)}</b><span class="meta">${tierIc(m.from)} ${m.from.n}</span><span class="${m.up?"goldt":"mutt"}">${m.up?"▲":"▼"}</span>${tierChip(m.f,1)}</div>`).join("")}</div>`:`<p class="meta">No one has changed tier yet this year</p>`}
   <div class="tbl-wrap"><table><thead><tr><th>#</th><th>Tier</th><th>Fighter</th><th>Rating</th><th>Year</th></tr></thead><tbody>
   ${list.map((f,i)=>{const k=G.tierStart.t[f.id],t=tierOf(f),dd=k?t.i-TIER_BY[k].i:0;return `<tr class="${f.camp==="player"?"me":f.camp==="rival"?"rival":""}"><td class="num">${i+1}</td><td>${tierChip(f,1)}</td><td>${esc(f.name)}</td><td class="num"><b>${ratingOf(f)}</b></td><td>${dd>0?'<span class="goldt">▲</span>':dd<0?'<span class="mutt">▼</span>':k?"":"<span class=\"meta\">new</span>"}</td></tr>`;}).join("")}
   </tbody></table></div>
   <p class="meta tlegend">${TIERS.map(t=>`${tierIc(t)} ${t.n} ${t.min||""}${t.min?"+":""}`).join(" · ")}</p>
   <p class="meta">Ratings move after every counted bout: beating a higher-rated fighter gains a lot, beating a lower-rated one gains little. Semi-finals and finals count for more</p>`;}
// v1.85: card detail page — rarity, copies, a teaser line, read the story or break spare copies into stardust
function cardBlurb(C){if(C.blurb)return C.blurb;const st=(C.steps||[]).find(x=>x&&typeof x.t==="string"&&x.n!=="nar")||(C.steps||[]).find(x=>x&&typeof x.t==="string");if(!st)return "";const t=st.t;return t.length>72?t.slice(0,70)+"…":t;}
/* v1.87: some cards continue another card's story — once both are owned, the card page links them */
const CARD_SEQ={h_mali:"g_mali_sr",h_rin:"g_rin_sr",h_fah:"g_fah_sr",g_mali_ssr:"h_mali",g_ploy_ssr:"g_ploy_sr",g_kati_ssr:"g_kati_sr"};
function cardLinkHTML(id){const own=G.cards||{},out=[];const pv=CARD_SEQ[id];if(pv&&own[pv]&&CARDS[pv])out.push(`↩ Continues from <button class="clinkb" data-act="cardinfo" data-v="${pv}">${esc(CARDS[pv].t)}</button>`);
  Object.keys(CARD_SEQ).filter(k=>CARD_SEQ[k]===id&&own[k]&&CARDS[k]).forEach(k=>out.push(`↪ Continues in <button class="clinkb" data-act="cardinfo" data-v="${k}">${esc(CARDS[k].t)}</button>`));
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
  if(typeof xmasOn==="function"&&xmasOn()){const [o,a]=P(C=>C.xg),fr=G.xmasFree||0;T.push(tile("xmas","Christmas box","Until 4 Jan",[o,a],fr?`Free ${fr}`:`Pull ${XG_COST}✦`));}
  else if(typeof xmasSoon==="function"&&xmasSoon())T.push(tile("xmas","Christmas box","",null,"🔒 Opens 4 Dec",1));
  if(typeof loyFest==="function"&&loyFest()){const [o,a]=P(C=>C.lg);T.push(tile("loy","Loy Krathong Machine",`Until ${dayTxt(LOY_FEST.to)}`,[o,a],`Pull ${LG_COST}✦`));}
  else if(typeof loySoon==="function"&&loySoon())T.push(tile("loy","Loy Krathong Machine","",null,`🔒 Opens ${dayTxt(LOY_FEST.from)}`,1));
  if(G.region&&typeof g4On==="function"){if(g4On(G)){const L=g4Pool(G);T.push(tile("four","Four Regions machine","",[L.filter(k=>(G.cards||{})[k]).length,L.length],`Pull ${GACHA_COST}✦`));}else T.push(tile("four","Four Regions machine","Beat your first regional champion to open",null,"🔒",1));} /* v1.91.569 (Man): opens with the first regional cup */
  {const [o,a]=P(C=>C.g&&!C.lg&&!C.xg);T.push(tile("n","Sirichai Camp","Normal",[o,a],`Pull ${GACHA_COST}✦`));}
  const has=f=>Object.keys(CARDS).some(k=>f(CARDS[k])&&cardOpen(G,k)&&((G.cards||{})[k]||UI.albAll)),F=[["all","All"],["n","Normal"]].concat(has(C=>C.lg)?[["loy","Loy Krathong"]]:[]).concat(has(C=>C.xg)?[["xmas","Christmas"]]:[]).concat(G.region&&has(C=>C.g4)?[["four","Four Regions"]]:[]),AF=UI.albF||"all";
  if(boxes)return `<div class="gbtiles">${T.join("")}</div>`;return `${F.length>2?`<div class="albf" role="tablist">${F.map(([k,n])=>`<button class="${AF===k?"on":""}" role="tab" aria-selected="${AF===k}" data-act="albf" data-v="${k}">${n}</button>`).join("")}</div>`:""}`;}
/* v1.91.629: one count for the People button and the album (the button used to count cards that cannot be found yet), and the normal machine counts only what is in it */
function cardCount(){const o=G.cards||{};return [Object.keys(o).filter(k=>CARDS[k]).length,Object.keys(CARDS).filter(k=>cardOpen(G,k)&&(!CARDS[k].rg||G.region)&&(!CARDS[k].xl||xlShow(G,CARDS[k].c))).length];}
/* a card that comes from a machine: which one, if it is open now */
function cardBoxNow(C){if(!C||G.casual)return null;if(C.lg)return typeof loyFest==="function"&&loyFest()?"loy":null;if(C.xg)return typeof xmasOn==="function"&&xmasOn()?"xmas":null;if(C.g4)return typeof g4On==="function"&&g4On(G)?"four":null;return C.g?"n":null;}
function albKeep(){try{const o=document.querySelector(".overlay");if(UI.modal&&UI.modal.type==="album"&&o)UI.albY=o.scrollTop;}catch(e){}}
function albRestore(){const y=UI.albY||0;if(!y)return;const go=()=>{const o=document.querySelector(".overlay");if(o)o.scrollTop=y;};go();requestAnimationFrame(go);}
function cardArtPanel(id){const A=cardArtOf(id);if(!A)return "";const o=(G.cards||{})[id]||{},w=(G.cardArt||{})[id]||0,open2=art2Open(id,o);
  if(!art1Open(id,o))return `<div class="cdart"><div class="cdartrow"><button class="cdartimg lock" data-act="cardplay" data-v="${id}"><img src="${ASSET}${cardArtFile(A.f)}" alt="" aria-hidden="true"><b>🔒</b><span>Read the card's story to unlock the art</span></button></div></div>`;
  const lab=w===2&&open2?"Secret art":w?"Special art":"Portrait";
  return `<div class="cdart"><div class="cdartrow"><button class="cdartimg" data-act="cardart" data-v="${id}" aria-label="View full art"><img src="${ASSET}${cardArtFile(A.f)}" alt="" loading="lazy"><span>🔍 Special art</span></button>
    ${A.f2?(open2?`<button class="cdartimg s2" data-act="cardart2" data-v="${id}" aria-label="View secret art"><img src="${ASSET}${cardArtFile(A.f2)}" alt="" loading="lazy"><span>✦ Secret art</span></button>`:`<div class="cdartimg lock"><b>🔒</b><span>Secret art · ${art2Hint(id,o)}</span></div>`):""}</div>
    <button class="btn sm ${w?"gold":""}" data-act="cardface" data-v="${id}">Card face: ${lab} ⟳</button></div>`;}
/* v1.91.249: Kru Daeng has cards too but is not a fighter */
const cardWho=c=>c==="coach"?coachNm():c==="prov"?"Provincial champion":c==="tani"?"Nang Tani":G.F[c]?G.F[c].name:"";
function cardInfoHTML(id){const C=CARDS[id];if(!C)return "";const o=(G.cards||{})[id],R=CARD_R[C.r],who=C.who||cardWho(C.c),src=C.lg?"the Loy Krathong gacha (festival only)":C.xg?"Christmas box (festival only)":C.g?"the card gacha":`${C.hint||"keep following the story"}`;
  if(!o)return `<h2>Not collected yet</h2><div class="cdet" style="--rc:#77747d"><div class="ccard big lock" data-rarity="${C.r}">${cardArtHTML(C,true)}<span class="tstar">${"★".repeat(R.s)}</span><b>???</b><small>${C.r}</small></div>
    <div class="cdinfo"><div class="cdtop"><span class="pill">${C.r} ${"★".repeat(R.s)}</span><span class="meta">${esc(who)}</span></div><p class="meta"><b>How to get:</b> ${esc(src)}</p></div></div>
    <div class="mfoot roadbtns">${cardBoxNow(C)?`<button class="btn" data-act="album">‹ Back to album</button><button class="btn gold" data-act="gopen" data-v="${cardBoxNow(C)}">🎰 Go to this machine</button>`:`<button class="btn primary" data-act="album">‹ Back to album</button>`}</div>`;
  const sp=o.spare||0,per=DUST_OF[C.r],fresh=cardFresh(id,o),lv=o.lv||1,up=cardCanUp(id,o),fx=UI.cardFx===id,solo=!cardBox(C)&&!sp;UI.cardFx=null;
  return `<h2>${esc(C.t)}</h2><div class="cdet" style="--rc:${R.c}"><div class="ccard big ${fx?"lvfx":""}" data-rarity="${C.r}" style="--rc:${R.c}">${cardArtHTML(C)}<span class="tstar">${"★".repeat(R.s)}</span><b>${esc(C.t)}</b><small>${C.r} · Lv.${lv}</small></div>
    <div class="cdinfo"><div class="cdtop"><span class="pill" style="box-shadow:inset 0 0 0 2px ${R.c};color:${R.c}">${C.r} ${"★".repeat(R.s)}</span><span class="meta">${esc(who)}</span>${fresh&&o.seen?"<span class=\"cnew\">✦ New in this update</span>":""}</div>
    ${cardBlurb(C)?`<p class="cblurb">“${esc(cardBlurb(C))}”</p>`:""}${cardLinkHTML(id)}${cardArtPanel(id)}
    <div class="kv-row"><span>Card level</span><b>${"◆".repeat(lv)}${"◇".repeat(CARD_MAX_LV-lv)} Lv.${lv}/${CARD_MAX_LV}</b></div>${solo?"":`<div class="kv-row"><span>Copies collected</span><b>${o.n||1}</b></div><div class="kv-row"><span>Spare copies</span><b>${sp} pcs</b></div>`}
    ${C.lv2?`<div class="cdlv"><span class="${lv>=2?"on":""}">${lv>=2?"✓":"🔒"} ◆◆ Lv.2 · epilogue</span><span class="${lv>=3?"on":""}">${lv>=3?"✓":"🔒"} ◆◆◆ Lv.3 · special scene "${esc(C.lv3t||"")}"${C.mg?" + minigame":""}</span></div>`:""}
    <p class="meta">From: ${esc(src)}</p>${solo?"":`<p class="meta">Spare copies level the card up (max Lv.${CARD_MAX_LV}${G.F[C.c]?` · bond with ${esc(who)} grows each level`:""}) or break them into stardust at ✦ ${per}</p>`}</div></div>
    <div class="cdacts"><button class="btn primary cdread" data-act="cardplay" data-v="${id}">Read the story ${lv>=2&&C.lv2?" + epilogue":""} ▸</button>
     ${C.lv3?`<button class="btn gold cdsp" data-act="cardspecial" data-v="${id}" ${lv>=3?"":"disabled"}>${lv>=3?`✦ Special scene: ${esc(C.lv3t||"")}${(o.lvSeen||1)<3?" · new":""}`:`🔒 Special scene unlocks at Lv.3`}</button>`:""}
     ${C.mg&&lv>=3?`<button class="btn cdmg" data-act="cardmg" data-v="${id}">${(MG_MODES[C.mg]||{}).icon||"🥁"} Minigame: ${esc(C.mgt||"")}<small>${o.mgDone?`last grade ${o.mgGrade||"-"} · practice any time`:"first clear gives stardust"}</small></button>`:""}
     ${solo?`<p class="cdage">${lv<CARD_MAX_LV?`Reaches Lv.${lv+1} by itself in ${cardAgeLeft(G,o)} weeks`:"◆ Max level"}</p>`:`<div class="cdsub">${lv<CARD_MAX_LV?`<button class="btn" data-act="cardup" data-v="${id}" ${up?"":"disabled"}>⬆ Level to Lv.${lv+1}<small>${up?"uses 1 spare":"needs a spare"}</small></button>`:`<button class="btn" disabled>◆ Max level<small>Lv.${CARD_MAX_LV}</small></button>`}<button class="btn" data-act="carddust" data-v="${id}" data-n="1" ${sp?"":"disabled"}>Break down 1<small>+✦${per}</small></button></div>`}<button class="btn ghost cdback" data-act="album">‹ Back to album</button></div>`;}
function rankHTML(){const st=stageOf(G.week),cut=st==="local"?4:st==="district"?4:0,d=UI.rdiv;const rows=standings(G,d);const mv=(G.rankMove&&G.rankMove[d])||{};
  const rseg=v=>`<div class="seg sm"><button data-act="rview" data-v="season" aria-pressed="${v==="season"}">This season</button>${plRk("camps")?`<button data-act="rview" data-v="camps" aria-pressed="${v==="camps"}">Camps</button>`:""}${plRk("career")?`<button data-act="rview" data-v="career" aria-pressed="${v==="career"}">Fighter rank</button>`:""}</div>`;
  if(UI.rview==="camps"&&plRk("camps"))return campRankHTML(rseg("camps"));
  if(UI.rview==="career"&&plRk("career"))return `<section class="px card"><div class="card-h rkbar">${rseg("career")}<div class="seg sm rdiv"><button data-act="rdiv" data-v="A" aria-pressed="${d==="A"}">Div A</button><button data-act="rdiv" data-v="B" aria-pressed="${d==="B"}">Div B</button></div></div>${careerHTML(d)}</section>`;
  return `<section class="px card">${plRkMe(d,rows,cut)}${plRk("camps")||plRk("div")?`<div class="card-h rkbar">${plRk("camps")?rseg("season"):""}${plRk("div")?`<div class="seg sm rdiv"><button data-act="rdiv" data-v="A" aria-pressed="${d==="A"}">Div A</button><button data-act="rdiv" data-v="B" aria-pressed="${d==="B"}">Div B</button></div>`:""}</div>`:""}<div class="card-h">${G.champ[d]?`<span class="pill gold">Champion: ${esc(G.F[G.champ[d]].name)}</span>`:""}</div>
   <div class="rkhelp"><p class="meta">${st==="local"?"Top 4 (above the gold line) go to the district round · cut-off week 20":st==="district"?"Top 4 (above the gold line) go to the province semi-finals · cut-off week 40":"Semi-finals week 44 · final week 49"} · a win is 3 points, a draw 1</p><button class="btn sm" data-act="rankhelp">What does rank do?</button></div>
   ${st==="final"||st==="off"?`<p class="meta">Semi-finals (week 44): ${(()=>{const t=(G.semis||{})[d]||[];return t.length===4?`<b>${esc(G.F[t[0]].name)}</b> vs <b>${esc(G.F[t[3]].name)}</b> · <b>${esc(G.F[t[1]].name)}</b> vs <b>${esc(G.F[t[2]].name)}</b>`:"—";})()}<br>Final (week 49): ${G.finalists[d].map(id=>`<b>${esc(G.F[id].name)}</b>`).join(" vs ")||"Awaiting semifinal results"}</p>`:""}
   <div class="tbl-wrap"><table><thead><tr><th>#</th><th></th><th>Fighter</th><th>Pts</th><th>W-L</th><th>Form</th></tr></thead><tbody>
   ${rows.map((r,i)=>`<tr class="${r.f.camp==="player"?"me":r.f.camp==="rival"?"rival":""} ${cut&&i<cut?"zone":""} ${cut&&i===cut-1?"zcut":""}"><td class="num">${i+1}</td><td>${moveIcon(mv[r.id])}</td><td class="rnm">${tierChip(r.f)} ${esc(r.f.name)}</td><td class="num"><b>${r.pts}</b></td><td class="num nw">${r.w}-${r.l}${r.d?`<small>-${r.d}</small>`:""}</td><td>${formHTML(r.f)}</td></tr>`).join("")}
   </tbody></table></div></section>${seasonChartHTML()}`;}

/* v1.91.227 (Man): Fah and Ploy only move over through the relationship route — show how close she is in four steps, with a hint that never gives the numbers */
function joinMeter(f){if(!f||f.camp!=="rival"||!["fah","ploy"].includes(f.id)||typeof fahRival!=="function")return null;const S=G.season||1,b=f.bond||0;
  if(f.id==="fah"){const tr=!!G.seen.fah_trainer,wait=absWeek(G)<((G.flags||{}).fahRetry||0);let n=1,h=S<2?"Fah is still loyal to Golden Tiger. Things may change next year":"Fah seems bored with her own camp lately. Try chatting with her often";
    if(tr){n=2;h="Fah sneaks over to train with us more often. Get a little closer and she may say something";}
    if(tr&&b>=40){n=3;h=wait?"Fah is waiting for our camp to be ready. Don't forget to save some money":G.week<10?"Fah wants to talk — probably after the early part of the year":"Fah will probably come by soon. Have some money ready";}
    return {n,h};}
  const beat=ployBeaten(G),v=(G.flags||{}).ployV||0;let n=1,h="Ploy only respects someone who beats her in the ring";
  if(beat){n=2;h=ployWins(G)>=2?"Ploy is starting to accept our camp. Grow closer, or beat her in the ring once more":"That loss made Ploy look at our camp differently. Grow closer, or beat her in the ring again";}
  if(beat&&(b>=60||ployWins(G)>=3)){h=ployOpen(G)?"Something is about to happen to Ploy…":"Ploy is opening up, but it will take a little more time";n=ployOpen(G)?3:2;}
  if(v>=1){n=3;h=v>=3?"Ploy seems to have something important to tell you":"Visit Ploy often while she recovers";}
  if(v>=3)n=4;return {n,h};}
function joinMeterHTML(f){const m=joinMeter(f);if(!m)return "";
  return `<div class="jmeter" title="${esc(m.h)}"><span class="jm-l">Heart to move over</span><span class="jm-b" role="img" aria-label="${m.n} of 4">${[1,2,3,4].map(i=>`<i class="${i<=m.n?"on":""}"></i>`).join("")}</span><small>${esc(m.h)}</small></div>`;}
/* v1.91.221 (Man): district camp table + village news history */
function campRankHTML(seg){const T=campTable(G),R=G.campRk||{},prev=R.prev||{},me=T.findIndex(c=>c.me);
  const show=T.slice(0,10);if(me>=10)show.push(T[me]);
  const mv=(c,i)=>{const p=prev[c.gym];return p?moveIcon(p-(i+1)):moveIcon(0);};
  const VN=(G.vnews||[]).slice(0,6);
  return `<section class="px card"><div class="card-h">${seg}</div>
   <div class="rkhelp"><p class="meta">District camps, ranked by the total points of all their fighters this season · arrows compare with last month</p>${clCut(G)?`<p class="meta warnt">Camp ${esc(clCut(G).gym)} is running a cut-price course for ${clCut(G).until-gameWeek(G)} weeks ${clCut(G).resp==="match"?" · we're matching with lower fees":clCut(G).resp==="promo"?" · our promotion is holding the kids":" · fewer new sign-ups"}</p>`:""}</div>
   <div class="tbl-wrap"><table class="camptbl"><thead><tr><th>#</th><th></th><th>Camp</th><th>Pts</th><th>W-L-D</th></tr></thead><tbody>
   ${show.map(c=>{const i=T.indexOf(c);return `<tr class="${c.me?"me":c.rival?"rival":""}"><td class="num">${i+1}</td><td>${mv(c,i)}</td><td><b>${esc(c.gym)}</b>${(G.cl&&G.cl.ally&&G.cl.ally[c.gym])==="friend"?` <span class="pill sm" title="A friendly camp — sends us students">Friend</span>`:(G.cl&&G.cl.ally&&G.cl.ally[c.gym])==="foe"?` <span class="pill sm red" title="Allied with Golden Tiger">Tiger's side</span>`:""}<small class="cmeta">Fighters: ${c.n}${c.star?` · star: ${esc(String(c.star.name).split(" ")[0])}`:""}</small></td><td class="num"><b>${c.pts}</b></td><td class="num wld">${c.w}-${c.l}-${c.d}</td></tr>`;}).join("")}
   </tbody></table></div></section>
   <section class="px card vnews"><h3>📢 Village news</h3>${VN.length?`<ul class="vnlist">${VN.map(x=>`<li><small>Wk ${((x.abs-1)%52)+1}${Math.floor((x.abs-1)/52)+1!==(G.season||1)?` · last year`:""}</small> ${esc(x.t)}</li>`).join("")}</ul>`:`<p class="meta">All quiet for now. Headman Jamnong will have something to announce soon.</p>`}</section>${fanWallHTML()}`;}
/* v1.91.257: the fan wall — names from the Discord community (weekly activity winners and the most active members who said yes) */
function fanWallHTML(){const W=typeof FANS!=="undefined"&&FANS&&Array.isArray(FANS.wall)?FANS.wall.filter(x=>x&&x.n).slice(0,40):[];if(!W.length)return "";
  return `<section class="px card fanwall"><h3>🧱 The Fan Wall</h3><p class="meta">Baiyok left the right corner of the wall for whoever hadn't arrived yet. Now it's full of fans' names from Discord.</p><ul class="fwlist">${W.map(x=>`<li><b>${esc(x.n)}</b>${x.why==="win"?"<small>Won Coach Daeng's challenge</small>":x.why==="chat"?"<small>Chat-room regular</small>":""}</li>`).join("")}</ul></section>`;}
function peopleHTML(){const rgP=typeof REGION!=="undefined"&&REGION.peopleIds&&G.region?(REGION.bondSync(G),REGION.peopleIds(G)):[];const xlP=typeof XL_IDS!=="undefined"?XL_IDS.filter(id=>xlOn(G,id)).map(id=>G.F[id]):[];const met=[...CANON_IDS.map(id=>G.F[id]).filter(f=>f&&f.met),...rgP.map(id=>G.F[id]).filter(Boolean),...xlP];const xl=f=>typeof xlIs==="function"&&xlIs(f.id),rgc=f=>!CANON_IDS.includes(f.id)&&!xl(f),out=f=>rgc(f)&&f.camp!=="player"; /* v1.91.122: Baiyok and Pailin join the list once they open up */ /* v1.91.30 (Man): regional champions you know and can chat with are in the Characters tab — at her own camp until she moves in */
  const hg=typeof featOn!=="function"||featOn("hang");
  return `<div class="card-h">${hg?`<p class="meta">Spend time with one person per week · Once you are close, they will sometimes text you first</p>`:""}${typeof featOn!=="function"||featOn("cards")?`<button class="btn sm albbtn" data-act="album">🃏 Card album ${cardCount().join("/")}${Object.entries(G.cards||{}).some(([k,c])=>cardFresh(k,c)||cardCanUp(k,c))?'<i class="ndot"></i>':""}${typeof featTag==="function"?featTag("cards"):""}</button><button class="btn sm gold albbtn" data-act="gboxes">🎰 Gacha <b class="num">✦${G.dust||0}</b></button>`:""}${!hg?"":G.freeUsed?"<span class=\"pill\">Free time: used</span>":"<span class=\"pill gold\">Free time: 1 left</span>"}</div>
   <div class="plist">${met.map(f=>`<section class="px pcard"><button class="pthumb" data-act="fighter" data-id="${f.id}" data-v="${G.newLook&&G.newLook[f.id]&&f.camp==="player"&&f.canon&&KIT_MASK[f.id]?"look":"rel"}" aria-label="View profile of ${esc(f.name)}"><img src="${pCardSrc(f)}" alt="" loading="lazy">${G.newLook&&G.newLook[f.id]?"<i class=\"tdot2 nlk\" aria-label=\"New outfit\"></i>":""}${typeof rsBadge==="function"?rsBadge(G,f.id):""}</button>
     <div class="pbody"><div class="pnm"><b class="nm">${esc(f.name)}</b><span class="meta">${xl(f)?xlCamp(G,f):f.camp==="player"?(G&&G.casual&&G.casual.camp||"Sirichai Camp"):out(f)?esc(REGION.campOf(f.id)):f.camp==="rival"&&!f.indie?"Golden Tiger":"Independent"}${relTag(G,f)}</span></div>${hearts(f.bond,f)}${joinMeterHTML(f)}
      <div class="pbtns">${typeof featOn==="function"&&!featOn("hang")?"":`<button class="btn sm primary" data-act="${xl(f)?"xhang":rgc(f)?"rghang":"hang"}" data-id="${f.id}" data-v="${f.id}" ${out(f)||G.freeUsed||isAway(G,f.id)?"disabled":""}>${out(f)?"Meet her in her region":isAway(G,f.id)?"Away":"Hang out"}</button>`}${typeof featOn!=="function"||featOn("gift")?`<button class="btn sm gold giftb" data-act="giftpick" data-id="${f.id}" ${out(f)||f.giftWeek===gameWeek(G)||isAway(G,f.id)?"disabled":""}>${PIX.gift}<span>${f.giftWeek===gameWeek(G)?"Given":"Gift"}</span>${typeof featTag==="function"?featTag("gift"):""}</button>`:""}<button class="btn sm chatb${(rgc(f)?G.chatIn&&G.chatIn[f.id]:canChat(f))||canChatTell(f)?"":" dim"}" data-act="${rgc(f)?"rgchat":"chat"}" data-id="${f.id}" data-v="${f.id}" ${rgc(f)?(G.chatIn&&G.chatIn[f.id]||canChatTell(f)?"":"disabled"):canChat(f)||canChatLov(f)||canChatTell(f)?"":"disabled"}>${(nw=>`${CHAT_PX}<span>${nw?"New chat":"Chat"}</span>${nw?'<i class="dot"></i><span class="twk" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>':""}`)(rgc(f)?!!(G.chatIn&&G.chatIn[f.id]):canChat(f))}</button>${rgc(f)&&REGION.isLovC&&REGION.isLovC(G,f.id)?`<button class="btn sm" data-act="rgbreak" data-v="${f.id}">Break up</button>`:""}${xl(f)&&xlLov(G,f.id)?`<button class="btn sm" data-act="xbreak" data-v="${f.id}">Break up</button>`:""}</div></div></section>`).join("")}</div>`;}
function hangHTML(id){const f=G.F[id],hlv=heartLv(f).lv;const pref=k=>f.know["act_"+k]==="like"?"<i class=\"likeb\">Likes</i>":f.know["act_"+k]==="dislike"?"<i class=\"disb\">Dislikes</i>":"";
  return `<h2>Time with ${esc(f.name)}</h2><p class="meta">Choose where to go together</p><div class="acts">${typeof hospDue==="function"&&hospDue(G,f.id)?`<button class="actbtn hspot" data-act="hosp" data-id="${f.id}" ${G.freeUsed?"disabled":""}><b>Visit her at the hospital</b><small>Still hurt for ${f.injury} more weeks · free</small></button>`:""}${Object.entries(ACTIVITIES).filter(([k,a])=>(!a.campOnly||f.camp==="player")&&(!a.heart||hlv>=10)).map(([k,a])=>{const lock=a.heart&&hlv<a.heart;return `<button class="actbtn${lock?" lockd":a.heart?" hspot":""}" data-act="date" data-id="${f.id}" data-v="${k}" ${lock||G.freeUsed||(a.cost>0&&G.cash<a.cost)?"disabled":""}><b>${a.heart?"♥ ":""}${a.name}${lock?"":pref(k)}</b><small>${lock?`🔒 Unlocks at ♥Lv.${a.heart}`:a.cost?fmt(a.cost):"Free"}</small></button>`;}).join("")}</div>`;}
// v1.33: what each camp level brings, so upgrades feel like a goal
function campLvHTML(){const lv=campLevel(G),t=facTotal(G),need=CAMP_LV_STEPS;
  const unlock=L=>[...Object.entries(FACILITIES).filter(([k,F])=>F.req&&F.req.lv===L).map(([k,F])=>F.name),...Object.entries(STAFF).filter(([k,S])=>S.req&&S.req.lv===L).map(([k,S])=>S.name)];
  const Ls=Array.from({length:CAMP_LV_MAX},(_,i)=>i+1);
  return `<h2>Camp level</h2><p class="meta">Any upgrade counts; reach the total and the camp levels up · Now ${t} upgrades</p><div class="clv">${Ls.map(L=>{const u=unlock(L),rq=CAMP_LV_REP[L],rs=campRepShort(L);return `<div class="clvrow px ${L===lv?"now":L<lv?"done":"lock"}" style="background-image:linear-gradient(90deg,rgba(20,16,32,.94),rgba(20,16,32,.55)),url(${ASSET}${gymPic(L)})">
    <div class="clvh"><b>Lv.${L} ${CAMP_LV_NAME[L]}</b><span class="pill ${L<=lv?"green":""}">${L<lv?"Done":L===lv?"Now":t<need[L]?`Needs ${need[L]} upgrades (${need[L]-t})`:!campArcOk(G,L)?CAMP_LV_ARC[L].t:campTeam(G)<CAMP_LV_TEAM[L]?`Hire ${CAMP_LV_TEAM[L]-campTeam(G)}`:`Reputation +${rs}`}</span></div>
    <ul><li>Class fees ${L>1?`+${Math.round((CAMP_LV_FEE[L]-1)*100)}%`:"Normal"}</li><li>People wanting to join +${L*2}</li><li>Assistant coach slots: ${CAMP_LV_STAFF[L]}</li>${L>1?"<li>Gym gets a makeover</li>":""}${CAMP_LV_UPKEEP[L]?`<li>Extra camp upkeep ${fmt(CAMP_LV_UPKEEP[L])}/week</li>`:""}${rq?`<li>Needs reputation ${rq} or more</li>`:""}${u.length?`<li class="goldt">Unlocks: ${u.join(", ")}</li>`:""}</ul></div>`;}).join("")}</div>
   <button class="btn primary" data-act="gofac">Go to camp upgrades</button>`;}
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
const HALL_LV=[{k:"gen",n:"General league",d:"Stadium belts · Death Match"},{k:"local",n:"Subdistrict",d:"Top of the sub-district round"},{k:"district",n:"District",d:"Top of the district round"},{k:"province",n:"Provincial",d:"Provincial titles · provincial belts of the Four Regions"},{k:"region",n:"Regional",d:"Regional champion cups"},{k:"national",n:"National",d:"All four cups · Four Regions Championship"}];
const hallLevel=k=>k==="local"?"local":k==="district"?"district":k==="province"?"province":k==="rgnat"?"national":k==="rgbelt"?"province":/^rg_/.test(k)?"region":"gen"; /* v1.91.120 (Man): belts of the four-region tour count as provincial, cups as regional, all four cups as national */
function trophyItems(){const H=G.honors||[],items=[];
  for(const h of H){const who=esc(G.F[h.id]?.name||h.id),when=h.season?`Year ${h.season} week ${h.week}`:"Before update",lv=hallLevel(h.kind),base={who:G.F[h.id]?.name||h.id,fid:h.id,div:h.div,opp:h.opp||null,lv,sk:(h.season||0)*100+(h.week||0)};
    if(h.kind==="rgbelt"){const D=typeof ROAD_DEST!=="undefined"&&ROAD_DEST[h.venue],col=D&&typeof RG!=="undefined"&&RG[D.r]?RG[D.r].col:"#c8283c";items.push({...base,kind:"belt",pal:{a:"#2a1d10",b:"#f1c232",c:col,d:col},title:honorLabel(h.kind,h.venue),sub:`${who} · Div ${h.div}`,when,shelf:"belt"});continue;}
    if(h.kind==="belt"||h.kind==="defense"){const v=h.venue||"tha";items.push({...base,kind:"belt",pal:BELT_PAL[v]||BELT_PAL.tha,title:honorLabel(h.kind,h.venue),sub:`${who} · Div ${h.div}`,when,shelf:"belt"});}
    else if(h.kind==="dm")items.push({...base,kind:"medal",pal:{a:"#5a1a22",b:"#d23246",d:"#3a6fd0"},title:"Death Match champion",sub:`${who} · Div ${h.div}`,when,shelf:"cup"});
    else items.push({...base,kind:"cup",pal:CUP_PAL[h.kind]||CUP_PAL.local,title:honorLabel(h.kind,h.venue),sub:`${who} · Div ${h.div}`,when,shelf:"cup"});}
  for(const a of (G.campAwards||[])){const A=CAMP_AWARDS[a.id];if(!A)continue;items.push({kind:"cert",pal:{a:"#c9961c",b:"#f4ead8",c:"#8a7a6a",d:"#c8283c"},title:A.name,sub:`Awarded by ${A.from}`,when:`Year ${a.season} week ${a.week}`,shelf:"cert",lv:"cert",sk:(a.season||0)*100+(a.week||0)});}
  return items;}
function trophyRoomHTML(){const it=trophyItems(),UA=UI.hallAll||{};
  const shelf=lv=>{const L=it.map((x,i)=>[x,i]).filter(([x])=>x.lv===lv.k).sort((a,b)=>b[0].sk-a[0].sk),all=!!UA[lv.k],show=all?L:L.slice(0,8);
    return `<div class="tshelf lv-${lv.k}"><span class="tlbl">${lv.n} <b>${L.length}</b> <small>${lv.d}</small></span><div class="trow">${L.length?show.map(([x,i])=>`<button class="tit ${x.kind}" data-act="trophy" data-v="${i}" aria-label="${esc(x.title)} · ${esc(x.sub)}">${trophySVG(x.kind,x.pal)}</button>`).join(""):`<span class="meta">None yet</span>`}</div>
      ${L.length>8?`<button class="btn sm ghost" data-act="hallall" data-v="${lv.k}">${all?"Collapse":`See all (${L.length})`}</button>`:""}</div>`;};
  const certs=it.map((x,i)=>[x,i]).filter(([x])=>x.lv==="cert");
  const certLeft=Object.entries(CAMP_AWARDS).filter(([id])=>!(G.campAwards||[]).some(a=>a.id===id));
  return `<div class="troom">${typeof rsShelf==="function"?rsShelf(G):""}${typeof pvShelf==="function"?pvShelf():""}${HALL_LV.map(shelf).join("")}
    <div class="tshelf cert"><span class="tlbl">Camp certificates <b>${certs.length}</b></span><div class="trow">${certs.length?certs.map(([x,i])=>`<button class="tit cert" data-act="trophy" data-v="${i}" aria-label="${esc(x.title)}">${trophySVG("cert",x.pal)}</button>`).join(""):["cert","cert"].map(k=>`<span class="tit ghost ${k}">${trophySVG(k,{},true)}</span>`).join("")}</div></div>
    <p class="meta">Tap a belt or cup to see which fight it came from</p>
    ${certLeft.length?`<details class="tnext"><summary>Certificates not yet earned (${certLeft.length})</summary>${certLeft.map(([id,A])=>`<div class="kv-row"><span>📜 ${A.name}</span><span class="meta">${A.hint}</span></div>`).join("")}</details>`:""}
    <button class="btn sm gold" data-act="showcase">📸 Camp Card</button></div>`;}
function trophyPopHTML(i){const x=trophyItems()[i];if(!x)return `<p>Award not found</p>`;const lv=HALL_LV.find(l=>l.k===x.lv),f=x.fid&&G.F[x.fid];
  return `<div class="tpop"><div class="tpop-art">${trophySVG(x.kind,x.pal)}</div><h2>${esc(x.title)}</h2>
    ${f?`<div class="tpop-who">${faceImg(f,"sm")}<b>${esc(f.name)}</b><small>Division ${esc(x.div||"")}</small></div>`:`<p>${x.sub}</p>`}
    <div class="kv-row"><span>Level</span><b>${lv?lv.n:"Camp certificate"}</b></div>
    ${x.opp?`<div class="kv-row"><span>${/^อันดับ/.test(x.opp)?"Result":"Opponent"}</span><b>${esc(x.opp)}</b></div>`:x.lv!=="cert"?`<div class="kv-row"><span>Opponent</span><b class="meta">Not recorded (won before this update)</b></div>`:""}
    <div class="kv-row"><span>When</span><b>${x.when}</b></div></div><div class="mfoot"><button class="btn primary" data-act="closeModal">Close</button></div>`;}
function showcaseHTML(){return campCardHTML();} /* v1.92 (Man): the camp card (src/campcard.js) */
/* v1.91.362: the parade pictures, one per girl, once she has won the province */
function champCgRow(){const C=Object.entries(G.champCG||{}).filter(([id])=>G.F[id]);if(!C.length)return "";
  return `<div class="hall-y"><b>Champion parade pictures</b><div class="cgrow">${C.map(([id,y])=>`<button class="cgthumb" data-act="champcg" data-v="${id}" aria-label="View picture: ${esc(G.F[id].name)}"><img src="${ASSET}cg_champ_${id}.webp" alt="" loading="lazy"><span>${esc(G.F[id].name)} · Year ${y}</span></button>`).join("")}</div></div>`;}
function hallHTML(){const T=(G.titles||[]).slice().reverse(),H=(G.honors||[]).slice().reverse(),belts=Object.entries(G.belt||{}).filter(([d,b])=>G.F[b.id]&&G.F[b.id].camp==="player"),venueBelts=Object.entries(G.venueBelts||{}).flatMap(([v,ds])=>Object.entries(ds).filter(([d,b])=>G.F[b.id]?.camp==="player").map(([d,b])=>({v,d,b})));
  const yr=t=>{const res=t.res||Object.entries(t.champ||{}).filter(([d,id])=>G.F[id]&&G.F[id].camp==="player").map(([d,id])=>({name:G.F[id].name,d,t:"Provincial champion",c:"gold"}));
    return `<div class="hall-y"><b>Year ${t.season}</b>${res.length?res.map(r=>`<div class="kv-row"><span>${esc(r.name)} · Div ${r.d}</span><span class="pill ${r.c||""}">${r.t}</span></div>`).join(""):"<p class=\"meta\">That year nobody got past the subdistrict round, but the whole camp stayed together</p>"}</div>`;};
  return `${typeof hofBtnHTML==="function"?`<div class="hofrow">${hofBtnHTML()}</div>`:""}${trophyRoomHTML()}${champCgRow()}${H.length?`<details class="hall-y hall-list"><summary><b>Major wins (${H.length})</b></summary>${H.map(h=>`<div class="kv-row"><span>${esc(G.F[h.id]?.name||h.id)} · Div ${h.div} · ${h.season?`Year ${h.season} week ${h.week}`:"Earlier result"}</span><span class="pill gold">🏆 ${honorLabel(h.kind,h.venue)}</span></div>`).join("")}</details>`:""}
   ${belts.length||venueBelts.length?`<div class="hall-y"><b>Belts held</b>${belts.map(([d,b])=>`<div class="kv-row"><span>${esc(G.F[b.id].name)} · Div ${d}</span><span class="pill gold">🏆 Tha Phae Stadium champion · defended ${b.def} times</span></div>`).join("")}${venueBelts.map(({v,d,b})=>`<div class="kv-row"><span>${esc(G.F[b.id].name)} · Div ${d}</span><span class="pill gold">🏆 ${STADIUMS[v].name} champion · defended ${b.def} times</span></div>`).join("")}</div>`:""}
   ${(()=>{const C=Object.values(G.contests||{}).sort((a,b)=>b.season-a.season);return C.length?`<div class="hall-y"><b>Camp Beauty Contest</b>${C.map(c=>`<div class="kv-row"><span>Year ${c.season} · ${(YEAR_COLORS.find(y=>y.k===c.color)||{}).n||""} · ${c.total}/70</span><span class="pill ${c.rank===1?"gold":""}">${c.rank===1?"🏆 Camp of the Year":`Rank ${c.rank}`}</span></div>`).join("")}</div>`:"";})()}
   ${T.length?T.map(yr).join(""):`<p class="meta">The first year isn't over yet · when it ends, everyone's results land here, one row per year</p>`}`;}
const DECOR_STARS={N:1,R:2,SR:3,SSR:4,SS:5};
const DECOR_SHORT={tree:"Trees",gate:"Gate",ring:"Ring",track:"Track",vehicle:"Vehicle",bags:"Bags"};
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
     <span class="dstars" aria-label="Rank ${item.r}">${"★".repeat(DECOR_STARS[item.r])}</span>${decorColor(cur,key)?`<span class="dcol${decorColor(cur,key)===yearColor(G).k?" yc":""}" style="--c:${COLOR_HEX[decorColor(cur,key)]}" title="${COLOR_NAME[decorColor(cur,key)]}">${decorColor(cur,key)===yearColor(G).k?"Year colour +2":""}</span>`:""}<b>${esc(item.name)}</b>
     <small>${sel?"✓ In use":price?`🛒 Buy ${fmt(price)}`:reason?"🔒 "+esc(reason):"Tap to use"}</small></button>`;}).join("");
 const ready=goldRematchReady(G);
 const sn=decorSetKeys(cur).length,sh=decorSetHave(G,cur),full=sh>=sn,paid=!!(G.decorSets||{})[cur]; /* v1.91.550: the slot's collection */
 const setBox=G.casual?"":`<div class="dcset${full?" full":""}"><span class="dcpips" aria-hidden="true">${decorSetKeys(cur).map((k,i)=>`<i${i<sh?' class="on"':""}></i>`).join("")}</span><b>${full?"Set complete":`Collected ${sh}/${sn}`}</b><small>${paid?"Fame for this set received":full?`End the week to get Fame +${DECOR_SET_REP}`:`Full set: Fame +${DECOR_SET_REP}`}</small></div>`;
 const yc=yearColor(G),cr=(G.contests||{})[G.season||1];
 const ctBox=`<div class="ctbox" style="--yc:${yc.hex}"><span class="ycdot"></span><div><b>Lucky colour this year: ${yc.n}</b><small>${cr?`This year's contest: place ${cr.rank} (${cr.total}/70)`:G.week>40?"This year's contest is over":`Camp Beauty Contest in week ${CONTEST_WEEK} · current score about ${beautyTotal(G)}/70`} · matching decorations +2</small></div></div>`;
 return `<section class="px card cpane decorpane ${(UI.csub||"money")==="decor"?"on":""}"><h3>Decorations <span class="pill">${owned}/${total} styles</span></h3>
  <div class="dwrap"><div class="dtop"><div class="dprev"><canvas class="campcv" width="640" height="360" data-camp="1" aria-label="Camp preview with decorations"></canvas></div><div class="dchips">${chips}</div></div>
  <div class="dlist">${setBox}<div class="dtiles">${tiles}</div>${ctBox}${G.casual?"":"<p class=\"meta\">Sets don't count bought or festival items</p>"}
  <p class="meta">More ★ = harder to get · 🔒 pieces are earned through achievements only · priced pieces are sold in the shop</p>
  ${cur==="vehicle"?`<div class="dgold"><p class="meta">Golden van: beat the Golden Helmet Boss 10 times (after the first win you can rematch every 4 weeks)</p>
  <button class="btn sm gold" data-act="goldrematch" ${ready?"":"disabled"}>Challenge the Golden Helmet boss again ${!ready&&G.gangRematchAt?" · "+goldRematchLabel(G):""}</button></div>`:""}</div></div></section>`;}
/* v1.91.475 (Man: "เมนูหน้าค่ายเบียดกันสุด ๆ"): eight side-by-side sub-tabs become four groups, each with 1-3 chips underneath.
   A yellow dot marks a group with something waiting (a rookie with no coach, a coaching exam the player can now sit). */
const CAMP_GROUPS=[["money","💸","Money",[["money","Income & expenses"]]],["camp","🏠","Camp",[["fac","Buildings"],["decor","Decor"]]],
 ["people","🥊","People",[["staff","Coaches & students"],["rookie","Rookie"]]],["biz","🛍","Business",[["merch","Merch"],["souv","Souvenir · "],["branch","Branch: "]]],
 /* v1.91.517 (Man: "players come to look at this and it vanished") — the camp's honours are a fifth tab of their own; the pet keeper sits with the other staff */
 ["hall","🏆","Honours",[["hall","Honours"]]]];
function campSubOn(k){if(k==="money")return true;if(k==="branch")return typeof brShow==="function"&&brShow(G);if(k==="rookie")return typeof rkOn==="function"&&rkOn(G);if(k==="souv")return souvHas();if(k==="keeper")return typeof keeperHTML==="function"&&(G.pets||[]).length>0;/* v1.91.491 (Man): the pet keeper is staff too */return typeof featOn!=="function"||featOn(k);}
function campSubDot(k){if(k==="rookie"&&typeof rkList==="function"&&typeof rkOn==="function"&&rkOn(G)){return rkDot(G);}
  if(k==="souv")return !!souvCount();return false;}
function campNavHTML(cs){const gs=CAMP_GROUPS.map(([g,ic,n,subs])=>[g,ic,n,subs.filter(([k])=>campSubOn(k))]).filter(x=>x[3].length);
  const cur=gs.find(x=>x[3].some(([k])=>k===cs))||gs[0];
  const tag=k=>typeof featTag==="function"?featTag(k):"";
  return `<div class="seg subtabs csubs cgroups">${gs.map(([g,ic,n,subs])=>`<button data-act="cgroup" data-v="${g}" aria-pressed="${cur===gs.find(x=>x[0]===g)}"><i class="cico">${ic}</i>${n}${subs.some(([k])=>campSubDot(k))?'<i class="tdot2"></i>':""}${subs.map(([k])=>tag(k)).join("")}</button>`).join("")}</div>
   ${cur[3].length>1?`<div class="seg sm csubchips">${cur[3].map(([k,n])=>`<button data-act="csub" data-v="${k}" aria-pressed="${cs===k}">${n.replace(/[\s:：·]+$/,"")}${campSubDot(k)?'<i class="tdot2"></i>':""}${k==="souv"&&souvCount()?` <b class="souvn">${souvCount()}</b>`:""}</button>`).join("")}</div>`:""}`;}
/* the upgrade page: one card per facility — what it does now, what the next level adds, the price */
const FAC_UI={gym:["💪","train",l=>`Training +${l*10}%`],recovery:["🌊","rest",l=>`Fatigue recovery +${l*5}/wk`],classroom:["🏫","biz",l=>`Extra students ${l*3} fighters in camp`],
 brand:["📣","biz",l=>`Students wanting to join +${l*3} · Reputation +${l*.5}`],dorm:["🏠","home",l=>`Main fighter rooms ${5+l} rooms · morale +${l*1.5}/wk`],shop:["🛍","biz",null],
 kitchen:["🌱","rest",l=>`Fatigue recovery +${l*2} · injuries down ${l*20}%`],hill:["💨","train",l=>`Fitness training +${l*20}%`],video:["📼","train",l=>`Fight readiness +${(l*.8).toFixed(1)}% · tape review half price`],
 ring:["🥊","train",l=>`EXP +${l*15}% · students wanting to join +${l*3}`],clinic:["🛡","rest",l=>`Fatigue recovery +${l*3}/week · injuries heal faster`],shrine:["🙏","home",l=>`Morale for everyone +${l*2}/wk`],
 van:["🚐","biz",l=>`Students wanting to join +${l*4}`],sauna:["🔥","rest",l=>`Fatigue recovery +${l*3} · morale +${l}/wk`],lights:["💡","train",l=>`All training +${l*6}%`],
 retreat:["🌙","train",null],airgym:["🛡","train",null],floodwall:["🌊","prot",null],purifier:["😷","prot",null],aircon:["💨","prot",null],hall:["🏆","home",null]};
const FAC_GRP=[["train","Training"],["rest","Recovery"],["biz","Students & income"],["home","Housing & morale"],["prot","Seasonal protection"]];
/* v1.91.497 (Man: "ไม่รกหน่อย"): one compact row per upgrade — icon · name + level · what the next level gives · price; the details and current effect fold under the name; finished upgrades shrink into one line per group */
function facPageHTML(){const E=Object.entries(FACILITIES),dots=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
  const row=([k,F])=>{const l=G.fac[k]||0,m=facMax(G,k),lk=facLocked(G,k),U=FAC_UI[k]||["🏠","home",null],fx=U[2],cost=l<m?F.cost[l]:null;
    const now=l?(fx?fx(l):`Owned ${m>1?` level ${l}`:""}`):"",nx=fx?fx(l+1):m>1?`Level ${l+1}`:"Build";
    const extra=k==="dorm"?` · in use ${dormUsed(G)}/${dormRooms(G)} rooms ${l>=3&&!G.region?" · levels 4–5 open with the regional chapter":""}`:"";
    return `<div class="frow ${lk?"locked":""}"><i class="fr-ic">${U[0]}</i><div class="fr-main"><details><summary><b>${F.name}</b></summary><p class="meta">${now?`Now: ${now} · `:""}${F.desc}${extra}${k==="shop"?` · <button class="linkbtn" data-act="merchopen">📦 Stockroom</button>`:""}</p></details><span class="fr-nx">${m>1?`${dots(l,m)}`:""}<span>${l?"▲ ":"+ "}${nx}</span></span></div>
     <div class="fr-act">${lk?`<span class="pill">🔒 ${lk}</span>`:`<button class="btn sm gold" data-act="buyfac" data-v="${k}" ${G.cash<cost?"disabled":""}>${fmt(cost)}</button>`}</div></div>`;};
  const done=([k])=>(G.fac[k]||0)>=facMax(G,k),open=E.filter(([k])=>!facLocked(G,k)),lk=E.filter(([k])=>facLocked(G,k)&&!done([k]));
  const lv=campLevel(G),t=facTotal(G),nxt=lv<CAMP_LV_MAX?CAMP_LV_STEPS[lv+1]:null;
  return `<section class="px card cpane on fpage"><div class="fhead"><h3>Camp upgrades</h3><span class="meta">${nxt?`Upgraded ${t} levels · ${campNextText(lv)}`:`Upgraded ${t} steps · top camp level`}</span></div>
   ${FAC_GRP.map(([g,n])=>{const L=open.filter(([k])=>(FAC_UI[k]||[0,"home"])[1]===g),todo=L.filter(x=>!done(x)),fin=L.filter(done);
     return L.length?`<h4 class="fgrp">${n}</h4>${todo.length?`<div class="frows">${todo.map(row).join("")}</div>`:""}${fin.length?`<p class="fdone">✓ Done: ${fin.map(([k,F])=>F.name).join(" · ")}</p>`:""}`:"";}).join("")}
   ${lk.length?`<h4 class="fgrp">Unlocks next</h4><div class="frows">${lk.slice(0,1).map(row).join("")}</div>`:""}</section>`;}
/* v1.91.517 (Man): the week's money as a paper note — what comes in, what goes out, what is left */
function moneyNoteHTML(inc,up,wg){const net=weeklyNet(G);
  return `<div class="pnote"><h3>Weekly camp accounts</h3><p class="pn-h">Money in</p><div class="kv-row"><span>Class fees ${students(G)} × ${fmt(studentFee(G))}</span><b class="num pos">+${fmt(inc)}</b></div>${incNote(G)}
    <p class="pn-h">Money out</p>${kvDetails("Camp upkeep",up,upkeepParts(G))}${kvDetails("Everyone's wages",wg,wageParts(G))}
    <div class="pn-net"><b>Left each week</b><b class="num ${net<0?"neg":"pos"}">${net<0?"":"+"}${fmt(net)}</b></div></div>`;}
/* the debt: whose it is, how far it is paid, and the button. Why Grandpa borrowed stays hidden until Kati tells it (debt_visit). */
function debtHTML(){const d=G.debt||0,tot=Math.max(120000,d),paid=tot-d,pc=Math.floor(paid/tot*100),told=G.seen&&G.seen.debt_visit;
  if(d<=0)return `<div class="debtc done"><div class="dc-h"><b>Grandpa Chai's debt</b><span class="goldt">Paid off ✓</span></div></div>`;
  return `<div class="debtc"><div class="dc-h"><b>Grandpa Chai's debt</b><span>Left <b class="goldt">${fmt(d)}</b></span></div><p>${told?"Borrowed for Kati's knee surgery":"Borrowed before he left you the camp"} · no interest</p>
    <div class="dc-bar" role="img" aria-label="Paid ${pc}%"><i style="width:${Math.max(2,pc)}%"></i><em>Paid ${pc}%</em></div>
    <div class="dc-b">${d>10000?`<button class="btn sm" data-act="paydebt" ${G.cash<10000?"disabled":""}>Pay ฿10,000</button>`:""}<button class="btn sm gold" data-act="cleardebt" ${G.cash<d?"disabled":""}>Clear debt ${fmt(d)}</button></div><small>Auto-pays ${fmt(Math.min(5000,d))} every 4 weeks · clear it all for +2 fame</small></div>`;}
function cstatHTML(k){const n=students(G),cap=studentCap(G),d=studentDemand(G),want=Math.max(0,d-n),X={
   stu:["Students",`${n}/${cap}`,"People who train at the camp and pay every week",`Earning ${fmt(classIncome(G))} per week`,"Expand the class yard or send Coach Daeng on a course to take more"],
   want:["Want to join",want,"People who want to train here but aren't in yet",want>0&&n>=cap?"The camp is full: add seats before they can join":want>0?"They join by themselves each week":"Nobody is waiting right now","Fame and the camp sign bring in more people"],
   rep:["Fame",(G.rep||0).toFixed(1),"How well people know our camp","The higher it is, the more students come and the bigger your fight purses","Grow it by winning fights"]}[k]||["","","","",""];
  return `<div class="cstatm"><h2>${X[0]}</h2><b class="num cs-v">${X[1]}</b><p>${X[2]}</p><p class="goldt">${X[3]}</p><p class="meta">${X[4]}</p>${k==="want"?"":`<button class="linkbtn" data-act="${k==="rep"?"repgraph":"studinfo"}">See details ▸</button>`}</div>`;}
function campHTML(){const inc=classIncome(G),up=upkeep(G),wg=wages(G),lv=campLevel(G),cs=(c=>typeof featOn==="function"&&FEAT_WK[c]!=null&&!featOn(c)?"money":typeof campSubOn==="function"&&!campSubOn(c)?"money":c)(UI.csub==="keeper"?(UI.stTab="keeper",UI.csub="staff"):UI.csub||"money"); /* v1.91.493: a sub-tab that is not open (no pets, no branch yet) falls back to money */
  const recs=[["mali",G.flags.maliRecruit],["rin",G.flags.rinRecruit]].filter(([id,ok])=>ok&&G.F[id].camp==="free");
  const dots=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
  return `<section class="px card camphead" style="background-image:linear-gradient(90deg,rgba(20,16,32,.95),rgba(20,16,32,.6)),url(${ASSET}${gymBg()})"><div class="ch-top"><button class="pill gold lvbtn" data-act="camplv">Camp Lv.${lv} ▸</button><h3>${CAMP_LV_NAME[lv]}</h3>
    <p class="meta">${lv<CAMP_LV_MAX?campNextText(lv):`Upgraded ${facTotal(G)}/${facTotalMax()} steps`}</p></div>
    ${(()=>{/* v1.91.514 (Man: "the camp page should clearly show the camp level, how many students, how many more want to learn") */const n=students(G),cap=studentCap(G),d=studentDemand(G),want=Math.max(0,d-n),full=want>0&&n>=cap;
      const c=(k,t,v,x="")=>`<button data-act="cstat" data-v="${k}" aria-label="${t} – what is it"><small>${t}<i class="csq" aria-hidden="true">?</i></small><b class="num ${x}">${v}</b></button>`; /* v1.91.517 (Man): big numbers, a "?" on each that says what it is and what it does */
      return `<div class="cstats">${c("stu","Students",`${n}<i>/${cap}</i>`)}${c("want","Want to join",want,full?"warn":"")}${c("rep","Fame",(G.rep||0).toFixed(1))}</div>`;})()}</section>
   ${campNavHTML(cs)}
   ${recruitHTML(recs)}${typeof REGION!=="undefined"&&REGION.recruitHTML&&G.region?REGION.recruitHTML(G):""}
   <div class="grid g2">
   <section class="px card cpane ${cs==="money"?"on":""}">${moneyNoteHTML(inc,up,wg)}${debtHTML()}${loanRowHTML()}</section>
   <section class="px card cpane ${cs==="staff"?"on":""}"><h3>Staff</h3>
    <div class="kv-row"><span>Want to learn ${studentDemand(G)} · seats ${studentCap(G)}</span><b class="${studentDemand(G)>studentCap(G)?"goldt":""}">${studentDemand(G)>studentCap(G)?"Over!":"Just right"}</b></div>
    <div class="item nw"><div class="l"><img class="face sm" src="${faceSrc("coach")}" alt=""><div><div class="t">Coach Daeng Lv.${G.fac.daeng}</div><div class="meta">Students +${(G.fac.daeng-1)*2} · fees +12%/lv · training +5%/lv</div></div></div>
     ${G.fac.daeng<3?`<button class="btn sm gold" data-act="daeng" ${G.cash<DAENG_COST[G.fac.daeng]?"disabled":""}>Train up ${fmt(DAENG_COST[G.fac.daeng])}</button>`:"<span class=\"pill green\">Max</span>"}</div>
    ${staffHTML()}</section>
   </div>
   ${cs==="fac"?facPageHTML():""}
   <div class="cpane ${cs==="fac"?"on":""}">${frnHTML()}</div><section class="px card cpane ${cs==="fac"?"on":""}"><h3>Special investments</h3>
    <div class="item nw"><div><div class="t">Invite an old-school master to teach</div><div class="meta">${fmt(18000)} · fighter gains +1 skill point and school stats · once per fighter per season · opens week 16</div></div><button class="btn sm gold" data-act="mastersOpen" ${G.week<16?"disabled":""}>Choose</button></div>
    <div class="item nw"><div><div class="t">Host a fight night at Sirichai</div><div class="meta">${fmt(SHOW_COST)} · fame +3, camp looks better, everyone's morale +8 · once per round</div></div><button class="btn sm gold" data-act="hostshow" ${G.cash<SHOW_COST||G.week<10||G.flags["show_"+stageOf(G.week)]?"disabled":""}>${G.flags["show_"+stageOf(G.week)]?"Hosted":"Host"}</button></div>
    <div class="item nw"><div><div class="t">Pay off Grandpa Chai's debt</div><div class="meta">${G.debt>0?`Remaining ${fmt(G.debt)} · no interest, ฿5,000 is taken every 4 weeks · paying it off in one go gives +2 fame and a special scene`:"Debt fully paid"}</div></div>${G.debt>0?`<button class="btn sm gold" data-act="cleardebt" ${G.cash<G.debt?"disabled":""}>Pay off</button>`:"<span class=\"pill green\">Done</span>"}</div></section>
   ${cs==="rookie"&&typeof rkHTML==="function"?rkHTML():""}${cs==="branch"?(typeof brHTML==="function"?brHTML():`<section class="px card cpane on"><p class="meta center">Loading…</p></section>`):""}
   ${cs==="merch"?(()=>{const sel=merchItem(UI.msel||"shirt").open(G)?(UI.msel||"shirt"):"shirt";return `<section class="px card cpane on">${merchPageHTML(G,sel,k=>`data-act="msel" data-v="${k}"`,`data-act="merchbuyq" data-v="${sel}"`)}${merchMonthHTML(G)}</section>`;})():""}
   ${decorHTML()}${cs==="souv"?souvBagHTML():""}<section class="px card cpane ${cs==="hall"?"on":""}"><h3>Camp honours</h3>${sgoalHTML()}${hallHTML()}${achWallHTML()}</section>
`;}

// v1.18: hired trainers with their own pixel sprite
/* v1.91.264 (Man): the camp team in departments — coaches in three tiers, kid teachers, the corner team; anyone hired can be sent on a course to level up */
function staffCard(k,S,h,lk,btn){const lv=staffLv(G,k),aw=staffAway(G,k),C=h?courseFor(G,k):null,cr=G.staffCourse&&G.staffCourse[k];
  return `<div class="staff ${h?"on":""} ${lk?"locked":""} ${S.tier?"t-"+S.tier:""}"><canvas width="84" height="84" data-staff="${k}" aria-label="${S.name}"></canvas>
   <div class="sinfo"><b>${S.name}${h?` <small class="slv">grade ${lv}</small>`:""}</b><span class="role">${S.role}</span><span class="meta">${S.desc}</span><span class="meta">Wage ${fmt(h?staffWage(G,k):Math.round(S.wage*staffPrice(G,k)/100)*100)}/wk ${S.fight?` · per fight ${fmt(S.fight)}`:""}${h?"":` · signing fee ${fmt(staffFee(G,k))}`}${staffPrice(G,k)>1.01?` <small class="goldt" title="The more famous your fighters, the more top coaches ask">×${staffPrice(G,k).toFixed(2)} for the camp's fame</small>`:""}</span>
   ${aw?`<span class="meta goldt">On the grade course ${cr.to} · back in ${cr.until-gameWeek(G)} more weeks</span>`:h&&C?`<button class="btn sm ghost" data-act="staffcourse" data-v="${k}" ${G.cash<C.c?"disabled":""}>Course to grade ${C.to} · ${fmt(C.c)} · ${C.w} wk</button>`:""}</div>${btn}</div>`;}
/* v1.91.269: a tier the camp can't hire from yet folds into one line, so a new player isn't faced with a wall of locked coaches */
function tierBlock(tier,title,coach){const K=Object.keys(STAFF).filter(k=>STAFF[k].tier===tier),st=G.staff||[];if(!K.length)return "";
  const open=K.some(k=>st.includes(k)||!staffLocked(G,k));if(open)return `<h4 class="sth">${title}</h4><div class="staffs">${coach(tier)}</div>`;
  return `<details class="sttier"><summary><b>${title}</b> ${K.length} · <span class="meta">unlock: ${staffLocked(G,K[0])}</span></summary><div class="staffs">${coach(tier)}</div></details>`;}
function staffHTML(){const st=G.staff||[],n=staffSlots(G),kd=G.kids||[],ks=kidSlots(G);
  const coach=(tier)=>Object.entries(STAFF).filter(([k,S])=>(S.tier||"local")===tier).map(([k,S])=>{const h=st.includes(k),lk=staffLocked(G,k);
    return staffCard(k,S,h,lk,h?`<button class="btn sm" data-act="firestaff" data-v="${k}">Dismiss</button>`:lk?`<span class="pill">Unlocks: ${lk}</span>`:`<button class="btn sm gold" data-act="hirestaff" data-v="${k}" ${G.cash<staffFee(G,k)||st.length>=n?"disabled":""}>${st.length>=n?"Full":"Hire"}</button>`);}).join("");
  const dept=(REG,L,full)=>Object.entries(REG).map(([k,S])=>{const h=L.includes(k),lk=staffLocked(G,k);
    return staffCard(k,S,h,lk,h?`<button class="btn sm" data-act="firedept" data-v="${k}">Dismiss</button>`:lk?`<span class="pill">Unlocks: ${lk}</span>`:`<button class="btn sm gold" data-act="hiredept" data-v="${k}" ${G.cash<staffFee(G,k)||full?"disabled":""}>${full?"Full":"Hire"}</button>`);}).join("");
  const keep=campSubOn("keeper"),tab=UI.stTab==="keeper"&&!keep?"coach":UI.stTab||"coach";
  return `<div class="seg sttabs">${[["coach","Coaches",`${st.length}/${n}`],["kid","Kid teachers",`${kd.length}/${ks}`],["crew","Corner & care",`${Object.keys(G.crew||{}).length+careParts(G).length}`],...(keep?[["keeper","Pet keeper",G.petKeeper&&G.petKeeper.lv?"1":"0"]]:[])].map(([k,t,c])=>`<button aria-pressed="${tab===k}" data-act="sttab" data-v="${k}">${t} <small>${c}</small></button>`).join("")}</div>
   ${tab==="coach"?`<p class="meta">Coach slots grow with camp level and a standard ring · the best coach matching the drill sets the bonus · courses make them better and pricier</p>
     <h4 class="sth">Local coaches</h4><div class="staffs">${coach("local")}</div>${tierBlock("champ","Former champions",coach)}${tierBlock("intl","Foreign coaches",coach)}`
   :tab==="kid"?`<p class="meta">Doesn’t use coach slots · slots grow with the course yard · each opens more seats for kids (max students ${STU_MAX_KIDS})</p><p class="meta ${studentDemand(G)>studentCap(G)?"goldt":""}">Worth it once class demand is above your seats · demand now ${studentDemand(G)} · seats ${studentCap(G)}</p><div class="staffs">${dept(KIDS,kd,kd.length>=ks)}</div>`
   :tab==="keeper"?keeperHTML():(typeof crewHTML==="function"?crewHTML():"")}`;}
// v1.9: a fighter who wants to join is the headline of the camp tab
function recruitHTML(recs){if(!recs.length)return "";
  return `<section class="px card recruit"><h3><span class="newb">NEW!</span> Fighters want to join</h3>${recs.map(([id])=>{const f=G.F[id];
    return `<div class="rcard"><button class="rface" data-act="fighter" data-id="${id}" aria-label="View info ${esc(f.name)}"><img src="${faceSrc(id,"happy")}" alt=""></button>
     <div class="rinfo"><b>${esc(f.full||f.name)}</b><span class="meta">Div ${f.div} · ${styName(f)}</span><span class="meta">Signing fee ${fmt(f.fee)} · wage ${fmt(f.wage)}/wk</span></div>
     <div class="rbtns"><button class="btn sm" data-act="fighter" data-id="${id}">Info</button><button class="btn sm gold" data-act="sign" data-v="${id}" ${G.cash<f.fee?"disabled":""}>Sign</button></div></div>`;}).join("")}
   <p class="meta">Wages are a weekly expense. Make sure the cash can handle it before signing</p></section>`;}
// ---------- fighter popup (tabs) ----------
/* v1.91.55: the profile remembers the outfit picked for each girl, and the small face in the header follows it (profile only) */
function pLooks(f){return [["fight","Fight gear"],...(CHAMP_IDS.includes(f.id)||f.id==="pailin"||f.id==="prod_B"&&!(typeof byFree==="function"&&byFree(G))?[]:[["train","Training gear"]]),["casual","Casual"],...(typeof loyThaiLook==="function"&&loyThaiLook(G)&&THAI_IDS.includes(f.id)?[["thai","Thai Dress"]]:[]),...(typeof xmasDressed==="function"&&xmasDressed(f.id)?[["xmas","Christmas"]]:[]),...(typeof xfunOk==="function"&&xfunOk(G,f.id)?[["xfun","Comedy outfit"]]:[])];}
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
const LOOK_GROUPS=[["Signature Kit",["base"]],["Festival outfits",["sk","kt","ny","loy","xmas","xfun"]],["Reward outfits",["drum","live","tiger","heart","champ"]]];
const LOOK_FEST=["sk","kt","ny","loy","xmas","xfun"];
const LOCK_PX=pxIcon(["..kkkk..",".kwwwwk.",".kw..wk.",".kw..wk.","kkkkkkkk","kggggggk","kgg..ggk","kggg.ggk","kggggggk","kkkkkkkk"],{k:"#1b1530",w:"#cfc6e6",g:"#e8b53a"});
const CHECK_PX=pxIcon(["......kk",".....kgk","k...kgk.","kk.kgk..","kgkgk...",".kgk....","..k....."],{k:"#1b1530",g:"#ffd34a"});
function lookOutfits(f){return Object.keys(OUTFITS).filter(k=>!OUTFITS[k].art||LOY_SP.includes(f.id)&&(f.outfit===k||outfitOk(G,null,k))).filter(k=>(k!=="loy"&&k!=="xmas"&&k!=="xfun")||(typeof LOY_SP!=="undefined"&&LOY_SP.includes(f.id)));} /* v1.91.455 (Man): champions join after Loy Krathong and Christmas are over — no festival-only outfits for them until a new event */
function lookFace(f){const o=f.outfit||"base",lk=o==="xmas"&&typeof xmasArt==="function"&&xmasArt(f.id,"happy")?"xmas":o==="xfun"&&typeof xfunArt==="function"&&xfunArt(f.id)?"xfun":o==="loy"&&THAI_IDS.includes(f.id)?"thai":"fight";
  return faceImg(f).replace(faceSrc(f.id,"happy"),faceSrc(f.id,"happy",lk));}
/* v1.91.388 (Man): Baiyok and Pailin get their own "ชุด" tab — the pixel outfit (camp, training, ring) is picked here, the profile picture under the portrait; the two do not follow each other */
const XL_LOOK=["prod_B","pailin"];
function xlOutOf(id){if(!G)return "base";if(!G.xlOut){G.xlOut={};for(const k of XL_LOOK)if(G.pLook&&G.pLook[k]==="xmas")G.xlOut[k]="xmas";} /* old saves: keep what they wear now */return G.xlOut[id]||"base";}
function xlLookTabHTML(f){const cur=xlOutOf(f.id),L=[["base","Signature Kit",true,""],["xmas","Santa Christmas outfit",typeof xmasDressed==="function"&&xmasDressed(f.id),"Unlocked in the Christmas event"],["xfun","Comedy Christmas Outfit",typeof xfunOk==="function"&&xfunOk(G,f.id),"A gift in the Christmas night finale"],...(OUTFITS.cny&&outfitOk(G,null,"cny")?[["cny","Lunar New Year Outfit",festOwn(G,"cny",f),"A gift from the Lunar New Year event"]]:[])],O=L.find(x=>x[0]===cur)||L[0];
  const tile=([k,n,o,h])=>{const on=cur===k;return `<button class="otile${on?" on":""}${o?"":" lock"}" data-act="${o?"xloutfit":"olock2"}" data-id="${f.id}" data-v="${k}" aria-pressed="${on}" aria-label="${o?esc(n):"Not unlocked yet"}" ${o?"":`title="${esc(h)}"`}>
      <canvas width="96" height="96" data-sprite="${f.id}" data-outfit="${k}" data-mode="guard"${o?"":` data-sil="1"`}></canvas>${on?`<i class="ochk">${CHECK_PX}</i>`:""}${o?"":`<i class="olk">${LOCK_PX}</i>`}<span>${esc(n.replace(/^ชุด/,""))}</span></button>`;};
  return `<div class="olook2"><div class="olprev"><canvas width="200" height="190" data-sprite="${f.id}" data-floor="1" data-mode="cycle" aria-label="${esc(f.name)}"></canvas>
      <div class="olname"><b>${esc(O[1])}</b><small>Wearing</small></div></div>
    <div class="ogrid">${L.map(tile).join("")}</div>${L.some(x=>!x[2])?`<p class="meta center">${LOCK_PX} ${L.filter(x=>!x[2]).map(x=>esc(x[1].replace(/^ชุด/,"")+": "+x[3])).join(" · ")}</p>`:""}
    <p class="meta center">Tap a picture to wear it · this only changes the pixel sprite · pick the story picture separately with the buttons under the profile portrait</p></div>`;}
function lookTabHTML(f){const cur=f.outfit||"base",have=lookOutfits(f),ok=k=>k==="base"||outfitOk(G,f,k),O=OUTFITS[cur]||OUTFITS.base;
  /* outfits unlocked since she last opened this tab get a NEW badge (first visit on an old save: nothing is "new") */
  G.lookSeen=G.lookSeen||{};const unl=have.filter(ok),seen=G.lookSeen[f.id];const isNew=k=>!!seen&&!seen.includes(k);G.lookSeen[f.id]=unl;
  const camp=Object.values(G.F).filter(x=>x.camp==="player"&&x.canon&&KIT_MASK[x.id]&&x.id!==f.id);
  const allBtn=LOOK_FEST.includes(cur)&&camp.some(x=>x.outfit!==cur&&outfitOk(G,x,cur))?`<button class="btn sm gold" data-act="outfitall" data-id="${f.id}" data-v="${cur}">Everyone wear this</button>`:"";
  const tile=k=>{const on=cur===k,o=ok(k),N=OUTFITS[k];
    return `<button class="otile${on?" on":""}${o?"":" lock"}" data-act="${o?"outfit":"olock"}" data-id="${f.id}" data-v="${k}" aria-pressed="${on}" aria-label="${o?esc(N.name):"Not unlocked yet"}">
      <canvas width="96" height="96" data-sprite="${f.id}" data-outfit="${k}" data-mode="guard"${o?"":` data-sil="1"`}></canvas>${on?`<i class="ochk">${CHECK_PX}</i>`:""}${o?"":`<i class="olk">${LOCK_PX}</i>`}${o&&!on&&isNew(k)?`<i class="onew">NEW</i>`:""}
      <span>${esc(N.name.replace(/^ชุด/,""))}</span></button>`;};
  return `<div class="olook2"><div class="olprev"><canvas width="200" height="190" data-sprite="${f.id}" data-floor="1" data-mode="cycle" aria-label="${esc(f.name)}"></canvas>
      <div class="olname"><b>${esc(O.name)}</b><small>Wearing</small>${UI.oUndo&&UI.oUndo.by===f.id?`<span class="oundo">Everyone's wearing it · <button class="btn sm" data-act="outfitundo">Undo</button></span>`:allBtn}</div></div>
    ${LOOK_GROUPS.map(([h,ks])=>{const L=ks.filter(k=>have.includes(k));if(!L.length)return "";const n=L.filter(ok).length;
      const H=UI.olockHint&&UI.olockHint.id===f.id&&L.includes(UI.olockHint.k)?`<div class="olhint px">${LOCK_PX}<span><b>Not unlocked yet</b>${esc(OUTFITS[UI.olockHint.k].hint)}</span></div>`:""; /* the hint opens right under its own group */
      return `<h4 class="olh">${h} <small>${n}/${L.length}</small></h4><div class="ogrid">${L.map(tile).join("")}</div>${H}`;}).join("")}
    <p class="meta center">Tap a picture to wear it · Outfits only change the pixel sprite at camp, in training and in fights · No effect on stats</p></div>`;}
function recBarHTML(f){const r=f.rec||{},w=r.w||0,l=r.l||0,d=r.d||0,n=w+l+d;if(!n)return `<div class="recb none">No fights yet</div>`;
  return `<div class="recb"><i aria-hidden="true">${w?`<u class="w" style="flex:${w}"></u>`:""}${d?`<u class="d" style="flex:${d}"></u>`:""}${l?`<u class="l" style="flex:${l}"></u>`:""}</i><span>Won <b class="greent">${w}</b></span><span>Lost <b class="redt">${l}</b></span>${d?`<span>Draw <b>${d}</b></span>`:""}</div>`;}
function fighterHTML(f){const mine=f.camp==="player";const P=PROFILES[f.id];
  const tabs=mine?[["rel","Profile"],["over","Stats"]].concat(skTabOn()?[["skill","Skills"]]:[]).concat(typeof scOn==="function"&&scOn()?[["card","Cards"]]:[]).concat((f.canon&&KIT_MASK[f.id]||XL_LOOK.includes(f.id))&&featOn("look")?[["look","Outfit"]]:[]):[["rel","Profile"],["over","Stats"]].concat(f.camp==="region"&&hasTree(f.id)&&!skInert(f)?[["skill","Skills"]]:[]).concat(XL_LOOK.includes(f.id)?[["look","Outfit"]]:[]); /* v1.91.45: a regional champion's tree can be looked at while she is still a rival */
  let t=UI.ptab;if(!tabs.some(x=>x[0]===t))t="over";
  /* v1.91.517 (Man: "these pages are so cluttered"): the head is face, name, level, the record as one bar and two tags; age, camp, rating and purse moved into a fold on the history tab */
  const bt=G.belt&&Object.values(G.belt).some(x=>x.id===f.id)?"Tha Phae Stadium champion":(()=>{const v=Object.entries(G.venueBelts||{}).find(([v,ds])=>Object.values(ds).some(b=>b.id===f.id));return v?`Champion ${STADIUMS[v[0]].name}`:"";})();
  const head=`<div class="fp-head">${t==="look"?lookFace(f):pFace(f)}<div><h2>${esc(f.full)}</h2>${xpBar(f)}${recBarHTML(f)}<div class="fp-tags">${styleBadge(f,true)}${tierChip(f,1)}${bt?`<span class="beltb">🏆 ${bt}</span>`:""}${mine&&typeof pspChip==="function"?pspChip(f):""}${typeof rsChip==="function"?rsChip(G,f.id):""}</div></div></div>
   <div class="seg ptabs">${tabs.map(([k,n])=>`<button data-act="ptab" data-v="${k}" aria-pressed="${t===k}">${n}${k==="skill"&&(skReady(f)||f.camp==="player"&&G.ramNew&&Object.keys(G.ramNew).length)||k==="look"&&G.newLook&&G.newLook[f.id]?'<i class="tdot2"></i>':""}</button>`).join("")}</div>`;
  let body="";
  if(t==="look")body=XL_LOOK.includes(f.id)?xlLookTabHTML(f):lookTabHTML(f); /* v1.91.357 (Man): outfit tab redesign */
  if(t==="over"){const c=condition(f);const nb=G.bookings.find(b=>b.a===f.id||b.b===f.id);
    body=`${mine&&typeof lbCardHTML==="function"?lbCardHTML(f):""}${styleCardHTML(f)}${hotStreakLine(f)}<div class="fp-over">${radarSVG(f,240)}<div><div class="bars">${bar("Readiness",c,condColor(c))}${bar("Fatigue",f.fatigue,"var(--warn)")}${bar("Morale",f.morale,"var(--blue)")}</div>
      ${mine?`<p class="meta goldt">${masteryLine(f)}</p>`:""}${TRAITS[f.id]&&traitOf(f)?`<p class="meta trov">${TRAIT_PX[traitOf(f)]||""} Hidden power: <b>${TRAITS[f.id].find(t=>t.id===traitOf(f)).name}</b></p>`:""}<p class="meta">Form ${formHTML(f)}${nb?` · next fight week ${nb.week}`:""}</p><h4 class="pl-h">Detailed stats</h4>${attrsHTML(f,mine)}</div></div>`;} /* v1.91.629 (Benz 13): the detailed stats are on the page, not one fold deeper */
  if(t==="train"){body=`<div class="fp-train"><div class="tr-anim big" style="background-image:url(${ASSET}${gymBg()})"><canvas width="260" height="200" data-sprite="${f.id}" data-floor="1"></canvas><span class="tr-tag">${PRESETS[f.plan.preset].name}</span></div>
     <div><p class="meta">${PRESETS[f.plan.preset].desc} · fatigue next week ${Math.round(projFatigue(f))}</p>${presetPicker(f)}${radarSVG(f,200)}</div></div>`;}
  const tree=t==="skill"&&hasTree(f.id);if(tree)body=skPageHTML(f,mine);else if(t==="skill")body=skillGrid(f,mine)+(SIGNATURE[f.id]?`<details class="sigcard ${hasSignature(f)?"on":""}"><summary><b>${hasSignature(f)?"✦":"🔒"} Signature move: ${SIGNATURE[f.id].name}</b></summary><span class="meta">${SIGNATURE[f.id].desc}${hasSignature(f)?"":` · now ♥ Lv.${heartLv(f).lv}/7`}</span></details>`:"")+`<details class="skhelp"><summary>How do skills work?</summary><p class="meta">1 skill point per level-up · new moves unlock by level · each move upgrades 3 times · in a fight you can only use the 3 moves marked "Use" · tap a move's name for details</p></details>`;
  if(t==="skill"&&!tree)body=traitHTML(f,mine)+body+(mine?ramCardHTML(f):"");
  if(t==="rel")body=relHTML(f)+(mine&&typeof pspFold==="function"?pspFold(f):"")+`<details class="pfold" name="pf"><summary>Fighter details</summary><div class="pf-kv">${[["Age",f.age!=null?`${f.age} yrs`:""],["Camp",f.camp==="player"?(G&&G.casual&&G.casual.camp||"Sirichai Camp"):f.lab?"Vector Gym, Bangkok":f.camp==="rival"&&!f.indie?"Golden Tiger Camp":f.camp==="rookie"?"Sirichai rookie":"Free agent"],["Division",f.div],["Style",styName(f)],["knockout wins",recKO(f)],["Rating",ratingOf(f)],["Fight purse",f.camp==="player"?`×${fameMult(f).toFixed(2)} by fame`:""],["",f.belts&&!bt?"Former stadium champion":""]].filter(x=>x[1]!=="").map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join("")}</div>${tierYearNote(f)}</details>`;
  if(t==="card"&&typeof scTabHTML==="function")body=scTabHTML(f);
  return head+`<div class="fp-body${tree?" q-page":""}"${(t==="skill"&&!tree)||t==="look"?' data-sk="fpb"':""}>${body}</div>`;}
const SK_AN=Object.fromEntries(ATTRS);
const SK_LINES={kati:["Shin line","Punch & elbow line","Guard & heart line"],mali:["Elbow line","Kick & speed line","Defense line"],rin:["Counter line","Ring-IQ line","Range line"],ploy:["Korat Punch line","Neck-Cutter Kick line","Tiger Wall line"],fah:["Tiger Elbow line","Reckless Rush line","Mocking Smile line"]};
const SK_SHARED=["Knockout build","Points build","Iron build"];const SK_RESET_COST=10000;
const skReady=f=>f.sp>0&&(hasTree(f.id)?(!traitBlock(f)||skillList(f.id).some(k=>!skillBlock(f,k.id).length)):true);
const fmtA=v=>(Math.floor(v*10)/10).toFixed(1).replace(/\.0$/,"");
// v1.31: skill screen — points up top, one line (สาย) at a time, a scrollable list of pixel cards with the upgrade button on each card
const skState=(f,s,mine)=>{const r=(f.skills&&f.skills[s.id])||0;if(!mine)return {r,st:r?"has":"lock"};const B=skillBlock(f,s.id);
  if(r>=3)return {r,st:"max"};if(!B.length)return {r,st:"can"};const nb=B.filter(b=>b.t!=="sp");if(!nb.length)return {r,st:"nosp"};return {r,st:"lock",B:nb};};
const skShort=n=>String(n).replace(/ (line|build)$/i,"").replace(/^(\u0e2a\u0e32\u0e22|\u0e1b\u0e31\u0e49\u0e19)/,""); // v1.89.1: "สายแข้ง"→"แข้ง", "Shin line"→"Shin" on the buttons
/* v1.91.45: hidden power Lv.1–10 · 5 skill points a level · the numbers above are Lv.3 (100%) */
/* v1.91.80 (Man): keep the percentage players know, just say plainly what it is: 100% = the numbers written above; it powers this hidden power only, not the moves */
function trStrength(lv,k){return `${lv>=TR_MAX?"Maxed · ":""} This hidden power works at ${k}% of the numbers above`;}
function skResetBtn(f){const n=skPointsSpent(f);if(!n)return "";const c=skResetCost(f);
  return `<button class="btn sm skrbtn" data-act="skresetask" data-id="${f.id}" ${c&&G.cash<c?"disabled":""} aria-label="Reset skills, refunds ${n} points" title="Reset skills · refunds ${n} points · ${c?fmt(c):"first reset is free"}">↺ Reset</button>`;}
function skResetRow(f){const n=skPointsSpent(f);if(!n)return "";const c=skResetCost(f);
  return `<div class="skreset"><span><b>Reset all skills</b><small>Refunds ${n} points so you can pick a new line · ${c?`Cost ${fmt(c)}`:"first reset is free"}</small></span><button class="btn sm" data-act="skresetask" data-id="${f.id}" ${c&&G.cash<c?"disabled":""}>Reset</button></div>`;}
function skillGrid(f,mine){const L=SKILLS[f.id]||[];const sc=SCHOOLS[L[0]&&L[0].school]||{name:"",motto:""};
  // v1.23: compact — unlocked moves as short rows (tap the name for details), locked ones folded away
  const op=L.filter(s=>(s.lv||1)<=f.lvl),lk=L.filter(s=>(s.lv||1)>f.lvl),eqd=equipped(f);
  const row=s=>{const r=f.skills[s.id]||0,eq=eqd.includes(s.id),k=skillKind(s),o=UI.skOpen===f.id+s.id;
    return `<div class="skrow ${r?"has":""} ${eq?"eq":""}"><button class="skn" data-act="skdesc" data-v="${f.id+s.id}" aria-expanded="${o}">${PIX["sk_"+k.k]}<b>${s.name}</b><span class="pips">${[1,2,3].map(i=>`<i class="${i<=r?"on":""}"></i>`).join("")}</span></button>
     ${mine?`<span class="skb">${r?`<button class="btn sm eqbtn ${eq?"on":""}" data-act="equip" data-id="${f.id}" data-v="${s.id}" ${!eq&&eqd.length>=MAX_EQUIP?"disabled":""}>${eq?"In use":"Use"}</button>`:""}<button class="plus" data-act="learn" data-id="${f.id}" data-v="${s.id}" ${f.sp<1||r>=3?"disabled":""} aria-label="Upgrade ${s.name}">${r>=3?"MAX":"+"}</button></span>`:""}
     ${o?`<small class="skd">${s.desc}</small>`:""}</div>`;};
  return `<div class="school sm" style="--c:${sc.color}"><b>${sc.name}</b>${mine?`<span class="pill ${f.sp>0?"gold":""}">Skill points ${f.sp}</span><span class="pill">In the fight ${eqd.length}/${MAX_EQUIP}</span>${skResetBtn(f)}`:""}</div>
   <div class="sklist">${op.map(row).join("")||`<p class="meta">No moves unlocked yet</p>`}</div>
   ${lk.length?`<details class="sklock"><summary>Locked moves ${lk.length} · next Lv.${lk[0].lv}</summary>${lk.map(s=>`<div class="sklk"><span>Lv.${s.lv}</span><b>${s.name}</b><small>${s.desc}</small></div>`).join("")}</details>`:""}`;}
// v1.41: visible relationship stages — each one changes how she treats you
const REL_TIERS=[[0,"Acquaintance","Still calls you \"Manager\", a bit stiffly"],[20,"Teammate","Jokes around, texts about everyday things"],[40,"Close","Sometimes lets your name slip · shares personal stories"],[75,"Special","Always calls you by name"]];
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
   <div class="pf-sum"><b class="pf-st">${esc(relLabel(G,f,H.lv))}</b><b class="pf-hl num">♥ Lv.${H.lv}</b><div class="bars">${bar("Friends",full?100:H.into/H.need*100,full?"var(--gold)":"var(--red)",`${Math.round(H.total)}`)}${bar("Trust",f.trust,"var(--gold)")}</div>${typeof missGap==="function"&&missGap(G,f.id)>=3?`<div class="missb">💭 Missing you · haven't met in ${missGap(G,f.id)} weeks</div>`:""}<p>“${L(b>=UNLOCK.personality,UNLOCK.personality,P.personality)}”</p>${looks.length>1?`<details class="pf-dd"><summary aria-label="Choose her outfit in the picture"><b>${looks[li][1]}</b><i aria-hidden="true">▾</i></summary><div class="pf-ddl">${looks.map(([k,t],i)=>`<button data-act="plook" data-v="${k}" ${i===li?'aria-current="true"':""}>${t}</button>`).join("")}</div></details>`:""}</div></div>
   ${fold("Relationships",(typeof plRel==="function"?plRel(f):"")+relLadderHTML(f)+(f.camp==="player"?`<p class="meta trustx">${trustText(f)}</p>`:""),typeof plNew==="function"&&plNew())}
   ${fold("Likes / dislikes",`<h4 class="greent">Likes</h4><div class="tchips">${chips(P.likes,"like",UNLOCK.likesAll)}</div><h4 class="redt">Dislikes</h4><div class="tchips">${chips(P.dislikes,"dislike",UNLOCK.dislikesAll)}</div>`)}
   ${fold(`Gifts given <small>${gl.length}</small>`,gifts?`<div class="tchips">${gifts}</div>`:"")}
   ${fold("Personal details",`<div class="pf-kv"><div><span>Height</span><b>${P.height}</b></div><div><span>Birthday</span><b>${L(b>=UNLOCK.bday||f.know.bday,UNLOCK.bday,P.bday)}</b></div><div><span>Blood type</span><b>${L(b>=UNLOCK.blood||f.know.blood,UNLOCK.blood,P.blood)}</b></div><div><span>Style</span><b>${esc(P.heritage)}</b></div><div><span>Home town</span><b>${esc(P.home)}</b></div><div><span>Hobby</span><b>${L(b>=UNLOCK.hobby||f.know.hobby,UNLOCK.hobby,P.hobby)}</b></div></div>`)}
   ${fold("Story and secret",`<p>${L(b>=UNLOCK.story,UNLOCK.story,P.story)}</p><h4>Secret</h4><p>${L(b>=UNLOCK.secret,UNLOCK.secret,P.secret)}</p>`)}`;}
/* v1.89.11: the relationship ladder — the same label as under the hearts, the current step lit */
function relLadderHTML(f){const H=heartLv(f).lv,cur=relLabel(G,f,H),k=relKind(G,f),away=isAway(G,f.id),pl=!k&&platonic(G,f.id),T=k==="lover"?LOVER_TIERS:pl?FRIEND_TIERS:HEART_TIERS,tierNow=heartTier(H,k==="lover"||k==="promise"||k==="ex"||pl?f.id:undefined);
  const lit=T.reduce((a,[lv],i)=>H>=lv?i:a,0),key=k==="friend"?"Close friend":tierFor(tierNow,f);
  return `<div class="reltier rlad${typeof isMonoT==="function"&&isMonoT(G,f)?" rmono":""}"><b class="${relIsStatus(G,f)?"hstat":""}">${esc(cur)}</b><small>${esc(away?"The label goes back once she returns":REL_DESC[key]||"")}</small>
   <ol class="rsteps">${T.map(([lv,n],i)=>`<li class="${i===lit&&k!=="friend"&&k!=="ex"?"on":H>=lv?"done":""}"><i>Lv.${lv}</i>${esc(tierFor(n,f))}</li>`).join("")}</ol>
   ${(()=>{const T=(typeof loveTitle==="function"?loveTitle(G,f):null)||(typeof friendTitle==="function"?friendTitle(G,f):null);return T?`<div class="ltitle${T.k==="mono"?" lmono":""}"><b>${T.k==="mono"?"💍":T.k==="pact"?"🤝":"✦"} ${esc(T.t)}</b><small>${esc(T.d)}</small></div>`:"";})()}
   <p class="meta rcap">This chapter's heart cap: Lv.${heartCapLv(G)}${HEART_NEXT[heartCapLv(G)]?` · ${HEART_NEXT[heartCapLv(G)]}`:""}</p>
   <div class="rbranch"${H<6&&!k?" hidden":""}><small>${typeof xlIs==="function"&&xlIs(f.id)?"The confession (closeness 75)":"Crossroads (closeness 75 + trust 40)"}</small><div>${REL_BRANCH.filter(([kk])=>kk!=="pact"||LOVE_IDS.includes(f.id)).map(([kk,n])=>`<span class="${kk===(k||(isPact(G,f.id)?"pact":null))?"on":""}">${esc(n)}</span>`).join("")}</div></div></div>`;}
function giftHTML(id){const f=G.F[id];
  const E=giftsFor(id).map(k=>[k,{...GIFTS[k],bond:giftBond(id,k)}]).sort((x,y)=>(x[1].bond||0)-(y[1].bond||0)||(x[1].only?1:0)-(y[1].only?1:0));
  {const lk=E.filter(([k,g])=>(g.bond||0)>(f.bond||0));const nx=lk[0];const hid=lk.length-(nx?1:0);E.splice(0,E.length,...E.filter(([k,g])=>(g.bond||0)<=(f.bond||0)),...(nx?[nx]:[]));E.hidden=hid;}
  return `<h2>A gift for ${esc(f.name)}</h2><p class="meta">Bought and given right away · 1 per person per week · the closer you are, the more to choose ${E.hidden?` (${E.hidden} more hidden)`:""} · cash ${fmt(G.cash)}</p>${souvHTML(id)}<div class="gifts">${E.map(([k,g])=>{const kn=f.know["gift_"+k],lk=(g.bond||0)>(f.bond||0);
   if(lk)return `<div class="giftbtn lockg"><b>???</b><small>Unlocks at ♥ Lv.${1+Math.floor(Math.min(100,g.bond)/10)}</small></div>`;
   const lw=f.giftL&&f.giftL[k],cd=lw&&gameWeek(G)-lw<6&&(f.giftN||{})[k]?6-(gameWeek(G)-lw):0;
   return `<button class="giftbtn gic" data-act="give" data-id="${id}" data-v="${k}" ${G.cash<g.price?"disabled":""}>${typeof PIC==="function"?PIC("g_"+k):""}<b>${g.name}</b><small>${fmt(g.price)}${cd?` · given recently`:""}</small></button>`;}).join("")}</div>
   <p class="meta glegend">Watch how she reacts when you give it, or check her profile for what you've given before</p>`;}
/* v1.91.78 (Man): the souvenir bag in the camp page — pick a souvenir, pick who gets it, then her reaction scene */
const souvCount=()=>Object.values(G.souv||{}).reduce((a,b)=>a+(b>0?b:0),0);
const souvHas=()=>!!(G.souv&&Object.keys(G.souv).length)||!!G.region;
function souvBagHTML(){const S=G.souv||{},L=SOUV_IDS.filter(k=>S[k]>0);
  return `<section class="px card cpane on"><h3>Souvenir bag</h3><p class="meta">Bought at souvenir shops on trips (the hotel night menu, or before the bus home) · one gift per person per week, shared with regular gifts</p>
    ${L.length?`<div class="souvbag">${L.map(k=>`<div class="sv-item">${typeof svPic==="function"?svPic(k,2):""}<span><b>${esc(GIFTS[k].name)}</b><small>${GIFTS[k].pv&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[GIFTS[k].pv]?` famous in ${esc(ROAD_DEST[GIFTS[k].pv].name)}`:`Souvenir · ${SOUV_RN[GIFTS[k].souv]}`} · ×${S[k]} left</small></span><button class="btn sm gold" data-act="souvpick" data-v="${k}">Give to… ▸</button></div>`).join("")}</div>`:`<p class="meta">The bag is empty</p>`}</section>`;}
function souvGiveHTML(k){const it=GIFTS[k];if(!it)return "";const L=roster(G).filter(f=>GIFT_LINES[f.id]&&!isAway(G,f.id));
  return `<h2>Give ${esc(it.name)} to?</h2><div class="sv-who">${L.map(f=>{const hd=(f.giftC||{})[k],cd=hd||f.giftWeek===gameWeek(G);return `<button class="sv-pc" data-act="give" data-id="${f.id}" data-v="${k}" ${cd?"disabled":""}>${faceImg(f,"sm")}<b>${esc(f.name)}</b><small>${hd?"She already has this one":cd?"Already got a gift this week":`♥Lv.${heartLv(f).lv}`}</small></button>`;}).join("")}</div>
    <div class="mfoot"><button class="btn" data-act="closeModal">Later</button></div>`;}
/* v1.89.23: souvenirs bought on regional trips — free to give, one gift a week like the rest */
function souvHTML(id){const S=G.souv||{},L=SOUV_IDS.filter(k=>S[k]>0&&!((G.F[id]||{}).giftC||{})[k]);if(!L.length)return "";
  return `<h3 class="souvh">Souvenirs from your trips</h3><div class="gifts souvg">${L.map(k=>`<button class="giftbtn souv" data-act="give" data-id="${id}" data-v="${k}"><b>${esc(GIFTS[k].name)}</b><small>Souvenir from ${SOUV_RN[GIFTS[k].souv]} · ×${S[k]}</small></button>`).join("")}</div>`;}
/* when the bars and the verdict point different ways, one line says what the bars leave out */
function vsWhy(me,op,A){const v=verdictOf(A.bestRate,me,op),r=A.bestRate;if(!((v.k<0&&r<.4)||(v.k>0&&r>=.6)))return "";const e=styleEdge(fightStyle(me),fightStyle(op)),hers=r<.4;
  const L=hers?[e<0?`style: ${styName(op)} beats ${styName(me)}`:"",(op.vet||0)-edgeOf(G,me)>.4?"she has more ring experience":"",me.fatigue>=50?`${me.name} is tired`:""]:[e>0?`style: ${styName(me)} beats ${styName(op)}`:"",edgeOf(G,me)-(op.vet||0)>.4?`the skill set of ${me.name} makes the difference`:""];
  const t=L.filter(Boolean);return `<p class="vswhy">${hers?"Our stats are higher, but ":"Her stats are higher, but "}${t.length?t.join(" and "):hers?"in practice bouts we lose more often":"in practice bouts we win more often"}</p>`;}
function considerHTML(o){const me=G.F[o.a],op=G.F[o.b];const A=adviseCached(o.a,o.b,o.rounds||3);const pct=x=>Math.round(x*100);const v=verdictOf(A.bestRate,me,op);const sc=scouted(op.id);const P=personaOf(op);
  return `<h2>Fight info</h2><div class="vsrow"><div class="vsc">${faceImg(me)}<b>${esc(me.name)}</b>${hotBadge(me,1)}<span class="meta">${styName(me)}</span></div><span class="vs">VS</span><div class="vsc">${faceImg(op)}<b>${esc(op.name)}</b>${hotBadge(op,1)}<span class="meta">${styName(op)} · ${rec(op)}</span></div></div>${styMatchHTML(me,op)}${flavorHTML(o)}${effGap(G,me,op)>.4?`<p class="meta goldt">★ Win for bonus points and fame</p>`:effGap(G,me,op)<-.6?`<p class="meta">A win here brings little reputation</p>`:""}<div class="ocmp">${preCompare(me,op,o)}${vsWhy(me,op,A)}</div>
   ${P?`<p class="quote">“${esc(P.line)}” <span class="meta">— ${esc(P.tag)}</span></p>`:""}${h2hText(op)?`<p class="meta goldt">${h2hText(op)}</p>`:""}
   ${intelHTML(op)}${rinGraphHTML(op)}${(()=>{const CI=coachIntel(me,op,A),L=CI.tier===0?[CI.pct,...CI.news,...CI.adv]:CI.tier===1?[CI.pct]:CI.adv;return L.length?`<div class="ctip cintel"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()} <small class="pill sm isrc lv${CI.tier}">${CI.src}</small></b>${L.map(t=>`<i>${t}</i>`).join("")}</span></div>`:"";})()}
   ${sc?`<div class="planbars">${Object.entries(A.rates).sort((a,b)=>b[1]-a[1]).map(([k,x])=>`<div class="bar"><span>${PLANS[k].name}</span><i style="--v:${pct(x)}%;--bc:${k===A.best?"var(--gold)":"var(--blue)"}"></i><b class="num">${pct(x)}%</b></div>`).join("")}</div>`:""}
   <p class="meta">Week ${o.week} · ${(o.tierName||TIER[o.tier].name)}${op.camp==="rival"?op.lab?" · Vector Gym, Bangkok":op.indie?" · Independent":" · Golden Tiger":""}${o.fair?" · not ranked · purse paid by mail":""}${o.beast?" · off the record":""}${o.win>=0&&o.lose>=0?` · purse ${fmt(o.lose)} · win bonus ${fmt(o.win-o.lose)}`:""}</p>
   <div class="mfoot">${coachOn()&&G.offers.some(x=>x.id===o.id)?`<button class="btn" data-act="otip" data-v="${o.id}">Ask Kru Daeng: take it?</button>`:""}${G.offers.some(x=>x.id===o.id)?`<button class="btn gold" data-act="accept" data-v="${o.id}" ${o.status==="conflict"?"disabled":""}>Accept</button>`:""}<button class="btn ghost" data-act="closeModal">Close</button></div>`;}
function actNear(a){let s=0;if(a.w1&&(G.season||1)===1)s+=Math.max(0,a.w1-G.week);if(a.rep)s+=Math.max(0,a.rep-G.rep)*2;if(a.week)s+=Math.max(0,a.week-G.week);if(a.fac)s+=20;if(a.lv)s+=15;return s;}
function campActsHTML(){const pk=UI.modal.pick;if(pk){const a=CAMP_ACTIONS[pk];return `<h2>Confirm activity?</h2><div class="px confirm"><b>${a.name}</b><p class="meta">${a.desc}${a.cost?` · cost ${fmt(a.cost)}`:""}</p><p class="meta">One per week</p>${a.mg?`<p class="meta">Play the minigame yourself for a skill-based result · or skip for an average one: ${a.skip}</p>`:""}</div><div class="mfoot"><button class="btn ghost" data-act="campback">Back</button>${a.mg?`<button class="btn" data-act="campok">Skip (average result)</button><button class="btn primary" data-act="campmg">${JOY_PX} Play it</button>`:`<button class="btn primary" data-act="campok">Confirm</button>`}</div>`;}
  // v1.23: locked activities stay hidden except the next one to open, so the list stays short
  const all=Object.entries(CAMP_ACTIONS).filter(([k,a])=>!a.hidden&&!(a.yt&&!ytIn(G,a.yt))),open=all.filter(([k,a])=>!campActLocked(G,a)),lockd=all.filter(([k,a])=>campActLocked(G,a));
  const nx=lockd.sort((x,y)=>actNear(x[1])-actNear(y[1]))[0];
  return `<h2>This week's camp activity</h2><p class="meta">Choose 1 per week ${lockd.length>1?` · ${lockd.length-1} more activities hidden`:""}</p><div class="acts">${[...open,...(nx?[nx]:[])].map(([k,a])=>{const lock=campActLocked(G,a);return `<button class="actbtn ${lock?"lockd":""} ${a.mg?"mg":""}" data-act="campick" data-v="${k}" ${lock||G.campUsed||(a.cost>0&&G.cash<a.cost)?"disabled":""}>${a.mg?`<span class="mgtag">${JOY_PX}MINIGAME</span>`:""}${k==="class"&&(G.season||1)===1&&G.week<=3&&!lock?`<span class="recotag">Recommended</span>`:""}<b>${a.name}</b><small>${lock?`Unlocks: ${lock}`:a.desc+(a.cost?` · ${fmt(a.cost)}`:"")}</small></button>`;}).join("")}</div>`;}
function studInfoHTML(){const n=students(G),cap=studentCap(G),d=studentDemand(G),fee=studentFee(G);
  return `<h2>Muay Thai class students</h2><div class="px confirm"><img class="face sm" src="${faceSrc("coach")}" alt="" style="float:left;margin:0 10px 4px 0">
   <p>Tourists and local kids who take Muay Thai lessons with Coach Daeng. They don't fight, but they're <b>the camp's main income</b>, paying fees every week</p></div>
   <div class="kv-row"><span>Currently enrolled</span><b class="num">${n}</b></div>
   <div class="kv-row"><span>Fee per student/week</span><b class="num">${fmt(fee)}</b></div>
   <div class="kv-row"><span>Weekly income</span><b class="num pos">+${fmt(n*fee)}</b></div>
   <p class="meta">Students join 1–2 per week until reaching how many want to learn or what the camp can hold. A fully built camp holds ${STU_MAX}</p>
   <h3>${d} people want to learn, thanks to</h3><ul class="mlist"><li>Fame · camp signs · songthaew shuttle · standard ring · camp level</li></ul>
   <h3>Max capacity ${cap}</h3><ul class="mlist"><li>Base 6 · class yard +3/lv · Coach Daeng +2/lv · hired coaches +1 each (max 5)</li></ul>
   ${d>cap?`<p class="meta goldt">${d} want to learn, but capacity is ${cap} · ${capWayText(G)||"the camp is at its student limit"}</p>`:n<Math.min(d,cap)?`<p class="meta">On the way: ${Math.min(d,cap)-n}</p>`:""}`;}
function weekCards(r){const R=roster(G);if(!R.length)return "";const P={};(r.prog||[]).forEach(p=>P[p.id]=p);
  return `<div class="wkcards">${R.map(f=>{const p=P[f.id];const nb=nextBooking(f);return `<div class="wkc px">${faceImg(f,"sm")}<b>${esc(f.name)} <span class="lv">Lv.${f.lvl}</span></b>
    <div class="minis"><span>EXP</span>${mini(f.xp/Math.max(1,xpNeed(f))*100,"var(--gold)")}<span>Fatigue</span>${mini(f.fatigue,f.fatigue>=52?"var(--red)":"var(--warn)")}</div>
    ${p?radarSVG(f,110,p.before):""}<span class="meta">${f.injury?`<span class="redt">Hurt ${f.injury} more weeks</span>`:nb?`Fight week ${nb.week}`:"No fight yet"}${f.sp>0?" · <span class=\"goldt\">Skill points</span>":""}</span></div>`;}).join("")}</div>`;}
/* v1.90.7: the money tab says where the weekly costs come from (players could not tell what "camp upkeep" was) */
function upkeepParts(G){const t=facTotal(G),lv=campLevel(G),pf=petFood(G),P=[["Base camp upkeep",1800],[`Camp upgrades: ${t} levels × ฿220`,t*220]];
  if(lv>1)P.push([`Bigger camp (camp Lv.${lv})`,[0,0,800,1800][lv]]);if(pf)P.push([`Pet food (${(G.pets||[]).length} pets)`,pf]);const ac=acBill(G);if(ac)P.push(["AC and air purifier electricity (hot/dust season)",ac]);return P;}
function wageParts(G){const P=roster(G).map(f=>[`${f.name} (Lv.${f.lvl||1})`,wageOf(f)]).filter(x=>x[1]>0);
  if(G.staff)G.staff.forEach(k=>STAFF[k]&&P.push([`${STAFF[k].name} · ${STAFF[k].role}`,staffWage(G,k)]));else if(G.fac.assistants)P.push([`Assistant coaches: ${G.fac.assistants} fighters in camp`,G.fac.assistants*2500]);
  (G.kids||[]).forEach(k=>KIDS[k]&&P.push([`${KIDS[k].name} · ${KIDS[k].role}`,staffWage(G,k)]));if(typeof CREW!=="undefined"){for(const k in G.crew||{})P.push([`${CREW[k].name} · ${CREW[k].role}`,CREW[k].wage]);P.push(...careParts(G));}return P;}
const kvDetails=(label,total,parts)=>`<details class="kvd"><summary class="kv-row"><span>${label} <small class="meta kvarr">▾</small></span><b class="num neg">-${fmt(total)}</b></summary><div class="kv-sub">${parts.map(([n,v])=>`<div><span>${esc(n)}</span><span class="num">-${fmt(v)}</span></div>`).join("")}</div></details>`;
function incNote(G){const L=[];if(ytKey(G)==="tourist")L.push("Tourist year: student income ×1.2");if(G.disaster&&gameWeek(G)<G.disaster.untilAbs)L.push(`${G.disaster.name}: student income at ${Math.round((G.disaster.inc||0)*100)}% (${G.disaster.untilAbs-gameWeek(G)} wk)`);
  return L.length?`<div class="kv-sub">${L.map(t=>`<div><span>${esc(t)}</span></div>`).join("")}</div>`:"";}
/* v1.91.237 (Man): one line for the four-region campaign, so the weekly report shows the province and the regions side by side */
/* v1.91.265: while a rival's price-cut course runs, the weekly report says so */
function clReportLine(){const C=typeof clCut==="function"&&clCut(G);if(!C)return "";const left=C.until-gameWeek(G);
  return `<div class="mnews">🏷️ Camp ${esc(C.gym)} is running a cut-price course for ${left} weeks left · ${C.resp==="match"?"we're matching (fees −15%)":C.resp==="promo"?"our promotion is holding the kids":"our class demand −20%"}</div>`;}
/* v1.91.517 (Man: "a full page should show 4 fight cards"): the cards carry the tag only; what it does is written in the plan sheet and the opponent sheet */
const flavChips=o=>`${o.otag&&OPP_TAG[o.otag]?`<span class="pill">🥊 ${OPP_TAG[o.otag].n}</span>`:""}${o.cond&&RING_COND[o.cond]?`<span class="pill red">⚠ ${RING_COND[o.cond].n}</span>`:""}`;
const flavorHTML=o=>!o.otag&&!o.cond?"":`<div class="oflav">${o.otag&&OPP_TAG[o.otag]?`<span class="pill sm" title="${OPP_TAG[o.otag].d}">🥊 ${OPP_TAG[o.otag].n}</span>`:""}${o.cond&&RING_COND[o.cond]?`<span class="pill sm red" title="${RING_COND[o.cond].d}">⚠ ${RING_COND[o.cond].n}</span>`:""}<small class="meta">${[o.otag&&OPP_TAG[o.otag]?OPP_TAG[o.otag].d:"",o.cond&&RING_COND[o.cond]?RING_COND[o.cond].d:""].filter(Boolean).join(" · ")}</small></div>`;
/* v1.91.268 foreign-student guest house card (camp ▸ upgrades) */
function frnHTML(){const F=G.frn;if(!F)return "";const nx=F.lv<3?FRN_LV[F.lv+1]:null,cap=frnCap(G),st=F.stars==null?frnStarsNow(G):F.stars;
  const help=roster(G).filter(f=>FRN_HELP[f.id]);
  return `<section class="px card frn"><h3>🏨 Foreign-student guest house ${F.lv?` · level ${F.lv}`:""}</h3>
   ${F.lv?`<p class="meta">Students now <b>${(F.guests||[]).length}/${cap}</b> · reviews <b class="goldt">${"★".repeat(Math.round(st))}${"☆".repeat(5-Math.round(st))}</b> ${st.toFixed(1)} · fee ${fmt(frnFee(G))}/head/week ${frnHigh(G)?" · <b class=\"goldt\">High season — lots of bookings</b>":""}</p>
   <p class="meta">Guest-house upkeep ${fmt(FRN_LV[F.lv].up)} + food ${fmt(FRN_PER)}/head · interpreter ${frnInterp(G)?fmt(FRN_INTERP):"Kru James interprets (free)"} a week · net since opening ${fmt(F.tot||0)}</p>
   <div class="frnhelp"><span class="meta">Helping teach (reviews +0.5 · income +10% · she tires +6 a week):</span><div class="seg sm"><button data-act="frnhelp" data-v="" aria-pressed="${!F.help}">Nobody</button>${help.map(f=>`<button data-act="frnhelp" data-v="${f.id}" aria-pressed="${F.help===f.id}">${esc(f.name)}</button>`).join("")}</div></div>`
   :`<p class="meta">The provincial association has invited you. Foreign students pay about 3.5× a Thai student and stay 1–4 weeks; good reviews bring more of them. Weeks 26–40 are high season.</p>`}
   ${nx?`<button class="btn gold" data-act="frnbuild" ${G.cash<nx.c?"disabled":""}>${F.lv?"Expand":"Build"} guest house level ${F.lv+1} · ${fmt(nx.c)} · seats ${nx.cap} fighters</button>`:`<p class="meta goldt">Fully built</p>`}</section>`;}
function frnReportLine(){const F=G.frn;if(!F||!F.lv)return "";return `<div class="mnews">🏨 Foreign students ${(F.guests||[]).length}/${frnCap(G)} · reviews ${(F.stars||0).toFixed(1)}★${G.cl&&G.cl.vcut>gameWeek(G)&&!G.cl.vads?" · Vector is poaching bookings":""}</div>`;}
function rgReportLine(){const R=G.region;if(!R||!R.belts)return "";const belts=Object.values(R.belts).reduce((n,v)=>n+Object.keys(v||{}).length,0),cups=(R.cups||[]).length;
  const ser=Object.values(R.champ||{}).find(c=>c&&c.state==="series"&&c.next),nx=R.trip&&R.trip.wk?`next trip week ${R.trip.wk}`:ser?`regional title bout week ${ser.next.wk}`:"";
  return `<div class="mnews rgline">🏆 Four-Region Championship · regional belts ${belts}/16 · cups ${cups}/4${nx?` · ${nx}`:""}</div>`;}
function reportHTML(){const r=G.lastReport;const ann=[];
  for(const d of ["A","B"])for(const [id,pos] of Object.entries(r.rank[d]||{})){const f=G.F[id];if(!f||(f.camp!=="player"&&f.camp!=="rival"))continue;
    const m=(r.move&&r.move[d]&&r.move[d][id])||0;ann.push({f,pos,m,d});}
  ann.sort((a,b)=>(b.f.camp==="player")-(a.f.camp==="player"));
  const cut=r.stage==="local"?4:r.stage==="district"?4:0;
  /* v1.91.322 (Man: new players quit after the first weekly report — red "out of zone" and money going down read as losing) — the first weeks of a new camp read as a start, not a verdict */
  const early=(G.season||1)===1&&r.stage==="local"&&r.week<=6;
  const coachEarly=early&&r.week<=3?`<div class="ctip wkcoach"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${r.week===1?"Stats creep up a little in the first week, that's normal. Once you start winning fights, ranking points and money follow.":r.week===2?"The camp is just finding its feet, so costs beat income for now. The real money comes from fight purses and special classes.":`Still ${20-r.week} weeks until the sub-district cut. Win three or four fights and you're in the top four.`}</span></div>`:"";
  const tu=(r.tierUp||[]).filter(x=>G.F[x.id]),hu=(r.heartUp||[]).filter(x=>G.F[x.id]);
  /* v1.91.285 (Man): the week ends on the good news first — training MVP — before the ranking board */
  const gs=(r.gains||[]).map(x=>{const t=Object.values(x.gains||{}).reduce((a,b)=>a+b,0);const top=Object.entries(x.gains||{}).sort((a,b)=>b[1]-a[1])[0];return {x,t,top};}).filter(g=>G.F[g.x.id]&&g.t>=.05).sort((a,b)=>b.t-a.t);const mvp=gs[0];
  const hi=mvp&&!G.casual?`<div class="wkhi">${mvp?`<div class="wkh mvp">${faceImg(G.F[mvp.x.id],"sm")}<span><small>Training MVP of the week</small><b>${esc(G.F[mvp.x.id].name)}</b><em>Stats total +${mvp.t.toFixed(1)}${mvp.top&&ATTR_LABEL[mvp.top[0]]?` · ${ATTR_LABEL[mvp.top[0]]} +${mvp.top[1].toFixed(1)}`:""}</em></span></div>`:""}</div>`:"";
  /* v1.91.516 (Man: "too much to read"): the first five reports of a new camp are three numbers and what opens next; the full page folds under "ดูทั้งหมด" */
  const nbR=typeof lean2==="function"&&lean2()&&(G.season||1)===1&&r.week<=5;if(nbR&&typeof plReport==="function")return plReport(r,{hi,coachEarly,hu,tu,ann,cut,early},mvp); /* v1.91.629 (Benz 8) */
  const full=reportFull(r,{hi,coachEarly,hu,tu,ann,cut,early});if(!nbR)return `<h2>Week ${r.week}</h2>${full}`;
  const L=[],me=ann.find(a=>a.f.camp==="player");if(mvp)L.push([`Stats · ${G.F[mvp.x.id].name}`,"",`+${mvp.t.toFixed(1)}`,true]);
  if(G.lean.c0!=null)L.push(["Cash",fmt(G.lean.c0),fmt(r.cash),r.cash>=G.lean.c0]);
  if(me&&G.lean.r1){const o=G.lean.r0,n=G.lean.r1;L.push([`Rank · ${me.f.name}`,o&&o!==n?String(o):"",String(n),!o||n<=o]);}
  return `<h2>Week ${r.week}</h2><div class="nbrep">${campDiffHTML(L)}<p class="goal">${nextGoalText()}</p>
   ${hu.map(x=>`<p class="cr-note">♥ Closer with ${esc(G.F[x.id].name)} · Lv.${x.lv}</p>`).join("")}</div><details class="nbfull"><summary>See everything</summary>${full}</details>`;}
function reportFull(r,{hi,coachEarly,hu,tu,ann,cut,early}){return `${typeof bustBannerHTML==="function"?bustBannerHTML():""}${weekHeroHTML(r)}${hi}${coachEarly}<p class="goal">${nextGoalText()}</p>
   ${hu.length?`<div class="heartup">${hu.map(x=>`<div class="hu">${faceImg(G.F[x.id],"sm")}<span>Bond with <b>${esc(G.F[x.id].name)}</b> rose to <b class="hlvn">♥ Lv.${x.lv}</b><small class="meta">${relLabel(G,G.F[x.id],x.lv,true)}</small></span></div>`).join("")}</div>`:""}
   ${tu.length?`<div class="tierup">${tu.map(x=>{const f=G.F[x.id],a=TIER_BY[x.from],b=TIER_BY[x.to],up=b.i>a.i;return `<div class="tu ${up?"up":"down"}">${faceImg(f,"sm")}<span><b>${esc(f.name)}</b> ${up?"moved up to":"dropped to"} <b>${tierIc(b)} ${b.n}</b><small class="meta">from ${tierIc(a)} ${a.n}</small></span></div>`;}).join("")}</div>`:""}
   ${ann.length&&cut?`<div class="announce"><div class="ann-h">Rankings · ${STAGE_NAME[r.stage]}</div>${ann.map(a=>`<div class="ann ${a.f.camp==="player"?"me":""}">${faceImg(a.f,"sm")}<b>${esc(a.f.name)}</b><span class="meta">Div ${a.d}</span><span class="rk">Rank ${a.pos}</span>${moveIcon(a.m)}${cut?(a.pos>cut&&a.f.camp==="player"&&early?`<span class="pill gold">${Math.max(1,20-r.week)} wks to the cut</span>`:`<span class="pill ${a.pos<=cut?"green":"red"}">${a.pos<=cut?"In the qualifying zone":"Outside the zone"}</span>`):""}</div>`).join("")}</div>`:""}
   ${r.prog?`<details class="prog"><summary class="ann-h">4-week progress chart (tap to view)</summary><div class="progrow">${r.prog.filter(p=>G.F[p.id]).map(p=>{const f=G.F[p.id];const sum=Object.keys(p.before).reduce((s,k)=>s+(f.a[k]-p.before[k]),0);
     return `<div class="pcell">${radarSVG(f,150,p.before)}<b>${esc(f.name)}</b><span class="meta">Overall ${sum>=0?"+":""}${sum.toFixed(1)}</span></div>`;}).join("")}</div></details>`:""}
   ${rgReportLine()}${clReportLine()}${frnReportLine()}
   ${G.merch&&(G.merch.news||[]).length?`<div class="mnews">${G.merch.news.map(x=>`<div>${esc(x)}</div>`).join("")}</div>`:""}
   <div class="chips3">${G.casual?"":`<span class="chip"><small>Students</small><b class="num pos">+${fmt(r.inc)}</b></span>`}<span class="chip"><small>Expenses</small><b class="num neg">-${fmt(r.up+r.wg+(r.debtPay||0))}</b></span><span class="chip"><small>Cash</small><b class="num ${r.cash<0?"neg":""}">${fmt(r.cash)}</b></span></div>
   <details><summary>Results around the circuit (${r.log.length})</summary><div class="log">${r.log.map(l=>`<div>${esc(l)}</div>`).join("")||"<div>All quiet</div>"}</div></details>`;}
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
   <p class="gbmsum">New cards: ${nw} · duplicates ${L.length-nw} (level up cards or turn into stardust)</p>
   <div class="gbacts" style="animation-delay:.7s"><button class="btn gold" data-act="gok">OK</button></div>`;}
function gbRevealHTML(s){if(s.multi)return gbMultiHTML(s);const C=CARDS[s.id],RR=CARD_R[C.r],res=s.res,o=(G.cards||{})[s.id]||{},d0=.45+RR.s*.14,who=C.who||cardWho(C.c);
  const q=(C.r==="SR"||C.r==="SSR")?(C.q||cardBlurb(C)):"";
  return `<div class="ccard big gbcard" data-rarity="${C.r}" style="--rc:${RR.c}">${cardArtHTML(C)}<span class="tstar">${Array.from({length:RR.s},(_,i)=>`<i style="animation-delay:${.45+i*.14}s">★</i>`).join("")}</span><b>${esc(C.t)}</b><small>${C.r} · ${esc(who)}</small></div>
    <span class="gbtag ${res.isNew?"new":"dup"}" style="animation-delay:${d0}s">${res.isNew?"New card!":res.canUp?"Duplicate! Ready to level up":"Duplicate! Keep it to break into stardust"}</span>
    ${q?`<p class="gbq" style="animation-delay:${d0+.25}s">“${esc(q)}” <em>— ${esc(who)}</em></p>`:""}
    <div class="gbacts" style="animation-delay:${d0+.4}s">${res.isNew?`<button class="btn" data-act="cardplay" data-v="${s.id}">View story</button>`:`<button class="btn" data-act="cardinfo" data-v="${s.id}">${res.canUp?"⬆ Level it up":"Card page"}</button>`}<button class="btn gold" data-act="gok">OK</button></div>`;}
function gboxHTML(){const loy=GB.box==="loy",xm=GB.box==="xmas",four=GB.box==="four",s=GB.st,cost=gbCost(),ok=(G.dust||0)>=cost;
  const rates=GB_RATES[GB.box].map(([r,p])=>`<span class="rr" style="color:${CARD_R[r].c}">${r}</span><span class="bar" style="color:${CARD_R[r].c}"><i style="width:${p}%"></i></span><span class="pc">${p}%</span>`).join("");
  const pity=loy?LG_PITY:xm?XG_PITY:GACHA_PITY,left=gbPityLeft();
  return `<div class="gbhead"><h2>${loy?"Loy Krathong Machine":xm?"Christmas box":four?"Four Regions machine":"Sirichai Gacha Machine"}</h2><span class="gbdust">✦ ${G.dust||0}</span><button class="gbq-btn" data-act="gboxq" aria-label="Drop rates and guarantee">?</button></div>
  <div class="gbstage ${loy?"loy":xm?"loy xmas":four?"four":""}" data-act="gskip">
   <canvas width="180" height="240" data-gbox="1"></canvas>
   ${s?"":`<button class="gbhit" data-act="gpull" aria-label="Spin the machine for ${cost} stardust"></button>`}
   <div class="gbcut ${s&&s.fired.cut&&!s.shown?"on":""}">${s&&s.fired.cut&&!s.shown?gbCutHTML(s):""}</div>
   <div class="gbrev ${s&&s.shown?"on still":""}">${s&&s.shown?gbRevealHTML(s):""}</div>
   <div class="gbflash"></div>
   <div class="gbhint ${s||ok?"blink":""}" ${s&&s.shown?'style="display:none"':""}>${s?"Tap to skip":ok?`Tap the machine to spin · ${cost?cost+"✦":"Free!"}`:`Not enough stardust · need ${cost}✦`}</div>
   ${UI.gq?`<div class="gbsheet"><div class="gbsbox"><h3>Drop rates</h3><div class="gbrt">${rates}</div>
     <div class="gbpity">Guaranteed SSR every ${pity} pulls · always one you don't own yet<br><b>${left}</b> more pulls to a guaranteed SSR<div class="gbmeter"><i style="width: ${Math.min(100,(pity-left)/pity*100)}%"></i></div></div>
     <p>${loy?"This machine is only open during Loy Krathong. ":xm?"This box is only open over Christmas and New Year ":""}${four&&(G.g4||{z:[]}).z.length<4?`<b>Beat a regional champion and 10 cards from her region join the machine</b><br>`:""} Cards you already own are kept as spares. Use them to level up the card or break them into stardust on the card page.</p>
     <button class="btn" data-act="gboxq">Close</button></div></div>`:""}
  </div>
  ${s?"":gbFootHTML()}`;}
const gbPool=()=>Object.keys(CARDS).filter(k=>{const C=CARDS[k];return GB.box==="loy"?C.lg:GB.box==="xmas"?(C.xg&&cardOpen(G,k)):GB.box==="four"?(C.g4&&(!C.zone||(G.g4||{z:[]}).z.includes(C.zone))):(C.g&&!C.lg&&!C.xg&&cardOpen(G,k));});
function gbFootHTML(){const P=gbPool(),own=P.filter(k=>(G.cards||{})[k]).length,RO={SSR:0,SR:1,R:2,N:3};
  const feat=P.filter(k=>CARDS[k].r==="SSR"||CARDS[k].r==="SR").sort((a,b)=>RO[CARDS[a].r]-RO[CARDS[b].r]||(!!(G.cards||{})[a])-(!!(G.cards||{})[b])).slice(0,3);
  const img=k=>{const C=CARDS[k],a=CARD_ART[k];return a&&a.f?`${ASSET}${a.f}${/\./.test(a.f)?"":".webp"}`:cardFig(C);};
  const pity=GB.box==="loy"?LG_PITY:GB.box==="xmas"?XG_PITY:GACHA_PITY,left=gbPityLeft(),base=GB.box==="loy"?LG_COST:GB.box==="xmas"?XG_COST:GACHA_COST,free=GB.box==="xmas"?(G.xmasFree||0):0,c1=free?0:base,c10=base*Math.max(0,10-Math.min(free,10)),d=G.dust||0;
  return `<div class="gbfoot ${GB.box}">
   <div class="gbbtns"><button class="btn" data-act="gpull" ${d>=c1?"":"disabled"}>1 pull · ${c1?c1+"✦":"Free!"}</button><button class="btn gold" data-act="gpull10" ${d>=c10?"":"disabled"}>10 pulls · ${c10}✦</button></div>
   ${feat.length?`<div class="gbfeat"><small>Featured cards</small><div>${feat.map(k=>{const C=CARDS[k];return `<button class="gbf" data-act="cardinfo" data-v="${k}" data-rarity="${C.r}" style="--rc:${CARD_R[C.r].c}"><span style="background-image:url(${img(k)})"></span><b>${C.r}</b>${(G.cards||{})[k]?"<i>Owned</i>":""}</button>`;}).join("")}</div></div>`:""}
   <div class="gbinfo"><div class="gbpb"><span>Guaranteed SSR in <b>${left}</b> pulls</span><div class="gbmeter"><i style="width: ${Math.min(100,(pity-left)/pity*100)}%"></i></div></div><span class="gbown">🃏 ${own}/${P.length}</span></div>
   <div class="gbrates"><small>Drop rates</small>${GB_RATES[GB.box].map(([r,p])=>`<span style="color:${CARD_R[r].c}">${r} ${p}%</span>`).join("")}</div></div>`;}
/* v1.91.71 (Man): a fresh popup for the manager's face only — the v1.90 Loy Krathong list is retired */
const PATCH_AV={id:"1.91.71",ver:"Muay Thai Moe v1.91",title:"The manager gets a face",lead:"You can dress yourself now, both the pixel you and a half-body anime portrait. Go to Settings → Edit character",items:[
 ["🧑‍💼","Your anime portrait","The manager has a half-body portrait in the same style as the girls, following every choice: gender, hairstyle, hat, hair colour, skin, eyes, outfit and its colour, trousers and glasses. Try 6 expressions"],
 ["✏️","Edit your character any time","Settings → Edit character changes your name, look and outfit whenever you like. Difficulty and seed stay the same. Changed your mind? Tap 'Revert'"],
 ["🎲","One dice for everything","Shuffle all rolls a nickname, gender, face, outfit and extras, both when starting a new game and in the editor"],
 ["🎬","Stand with the girls in scenes","Tap 'Try in a scene' to see yourself talking with Kati. Rather not see yourself? Turn off 'Show yourself in scenes' in Settings"]],
 foot:"Manager, you look sharp today. Meeting someone? ✦"};
/* v1.91.80 (Man): a second popup, shown after the manager one — opponent intel, Rin, tape prices */
const PATCH_TAPE={id:"1.91.80",ver:"Muay Thai Moe v1.91",title:"Tapes, Coach Daeng and Rin",lead:"You can now get to know an opponent much better before the bell. The more you know, the sharper Coach Daeng's advice.",items:[
 ["🎞️","Coach reads what you know","No tape: Coach only has gym gossip and a rough win chance. Fought her before: he remembers how she was then. With a tape: the plan, the counter-drill and what to watch, in detail."],
 ["📊","Rin analyses the tape","With Rin in camp and a tape watched, you get a chart of the opponent's progress: rising fast or stalled, and how good she'll likely be on fight night."],
 ["💸","Tape prices follow the bout","Big bouts, stronger or higher-ranked opponents and Four Regions Championship fights cost more. The more famous the camp, the more the tape seller marks up. The video room still halves it."],
 ["🧑‍🏫","Coach Daeng's talks","Every 4 weeks Coach calls you over about a girl's weak spot, hidden power or a move. On the pre-fight compare, 'แรง' is now 'Endurance'."],
 ["✨","Hidden powers hit harder","Past Lv.3 each hidden-power level adds 10% (was 5%), up to 170%. Girls who joined later got their missing skill points back."]],
 foot:"I've been keeping notes on every opponent. Just get me the tape, Manager, I'll handle the rest ✦"};
const PATCH_FIX={id:"1.91.111",ver:"Muay Thai Moe v1.91.111",title:"Report from Sirichai Camp",lead:"The year-one fight path now follows the story, plus polish for the ring, letters and camp life",items:[
 ["🏆","Year-one finals follow the story","Ploy no longer loses the fights the game simulates in year one and sits on the other side of the bracket from Kati, as does Fah from Mali. If Kati and Mali win their semifinals, they meet their rivals in a 5-round final"],
 ["🥊","Clearer belt path","A first title is won through a tournament, defenses are a single bout, a lost belt must be won again from scratch, and only fighters in that belt's A or B division may enter"],
 ["⚡","Death Match more often","More Death Match weeks, and the bracket now copes with an incomplete field so the event can carry on"],
 ["✉️","Runaway rooster and cow letters","After the first encounter, both return to challenge you by mail every 3 weeks each, and the opponents grow with your camp"],
 ["🎬","Champion screen and market scene","When a belt or trophy is won, the ring shows both fighters with no referee and the winner raises her arm amid fireworks. The market walk uses the market scene again"],
 ["🎞️","Fight tapes and Rin","Tape prices now run from the hundreds to the low thousands, Rin reviews a tape for free every 3 weeks, and many speaking portraits now use sharper original art"]],
 foot:"Kru Daeng says: train hard, read all your letters, and see you ringside! ✦"};
/* popups queue up in order; each one is closed on its own */
const PATCH_TANI={id:"1.93",ver:"Muay Thai Moe v1.93",title:"Laughter in the banana grove",lead:"There's something new to discover at Sirichai — we'll only drop a hint",items:[
 ["🪷","Camp merit","Something has woken up in the banana grove behind the camp… make some merit. See camp activities"],
 ["🐾","Pets level up","Tap the pets button on the home screen and play with them every week — you'll see how much they help"],
 ["📻","The Seven-Mortar Muay Thai Show","Keep listening to the radio — one day you might be invited on the show"],
 ["💖","Baiyok and Pailin","Those two are starting to look at our camp differently…"],
 ["🌳","New scenes","New backgrounds, and every scene where it belongs"],
 ["✨","Polish","Pixel icons, character art in true colour, and plenty more for you to find"]],
 foot:"Kru Daeng says: make some merit now and then ✦"};
const PATCH_SKN={id:"1.94",ver:"Muay Thai Moe v1.94",title:"Skill Names, Mae Mai Style",lead:"Every fighter's skills have new names that sound like real Muay Thai. Their power is exactly the same.",items:[
 ["🥊","Muay Thai names, whole tree","Kati, Mali, Rin, Ploy and Fah's skills are renamed after mae mai, luk mai and real Muay Thai strikes, each still carrying her own flavour: Tha Sao, Chaiya, Lopburi, Korat and the tiger. Stats and learned skills are untouched."],
 ["♟️","Rin makes her move","Some of Rin's moves now take their names from Thai chess: Three Moves Ahead, King Cornered, and her legend skill, Checkmate."],
 ["🐯","Ploy stands on her own","Ploy's skills no longer lean on her sister — they're all Korat tiger power now."],
 ["🪞","Baiyok's full skill tree","If Baiyok moves into our camp, she gets a full three-line skill tree like the other heroines, including the Mirror line: see a move once, use it right back."],
 ["👁️","Copy Eye","Baiyok's passive: after each round she copies the weapon the opponent landed most, and sends it back harder and more accurately next round."]],
 foot:"Kru Daeng says: new names, same sweat ✦"};
const PATCH_MG={id:"1.95",ver:"Muay Thai Moe v1.95",title:"Klong Khaek Across the Camp",lead:"The minigames have new songs to chase records on, and every punch in the ring lands harder.",items:[
 ["🥁","9 new songs","The bag drill and the som tam stall have 3 songs each on easy, normal and hard, each with its own music and scene. The notes are the same every time and your best is kept per song — chase S and FULL COMBO on all of them. A song of the week rotates each week."],
 ["🥗","Jae Pla opens a rival stall","Across from Auntie Taew's stall, Jae Pla's som tam stall is stealing customers. Pound on the beat and your plate count pulls ahead. Auntie Taew calls it live."],
 ["🏃","New sprint race","Just mash one button. Get set, wait for the three red lights to turn green, then go — with a commentator calling the whole race."],
 ["💥","Heavier hits","Lost health leaves a trailing mark, each round opens with a banner, a KO slows down so you see the last blow, prize money flies into your purse, and your phone buzzes when something good drops."],
 ["🎨","New minigame screens","Pick a song from cards with its scene. The result banner tells you if you set a new record. The ตำ and คลุก buttons now match their notes."]],
 foot:"Auntie Taew says: don't you dare lose to Jae Pla's stall, dear ✦"};
/* v1.91.200 (Man): the running update gets its own note, so players who already read v1.95 see it too */
const PATCH_RUN={id:"1.96",ver:"Muay Thai Moe v1.96",title:"Camp Track & Sports Day",lead:"Racing isn't just 100 m against a camp mate any more — your fighters' Speed and Stamina count with every stride.",items:[
 ["🏃","3 ways to use the camp track","Time trial 100 m against your own ghost · 1-on-1 duels · a 4-runner 400 m where you tap with the drum first, then sprint the finish"],
 ["🪜","Race 5 townsfolk","Duel mode has a ladder: from Uncle Wang the motorbike taxi up to the fastest runner in the district. Each runs differently — beat one to meet the next."],
 ["✉️","Race dares by mail","Keep an eye on your mailbox. Some weeks a runner from a rival camp dares you to a race at the temple yard. Win for fame and camp morale."],
 ["🎌","Sports day: 4 colours, 4 lanes","Mid-year: 100 m and 400 m, tug of war, and a 4×100 relay where you pass the baton as the ring closes, ending with a podium ceremony · Some years an unexpected guest turns up to run too"],
 ["🎨","A proper pixel-game look","Every minigame gets pixel frames, buttons and numbers. Scene music goes quiet while a minigame's music plays."]],
 foot:"Kru Daeng says: fast legs aren't enough — you've got to pass the baton too ✦"};
/* (Man): players asked which style beats which — the in-game guide and the style edge on fight sheets */
const PATCH_GUIDE={id:"1.97",ver:"Muay Thai Moe v1.97",title:"The game guide is here",lead:"Wondering about something at the camp? Open the guide. It covers everything from training to the ring",items:[
 ["📘","Game guide","Tap the gear at the top right, then the book button \"Game guide\". 11 short, easy chapters, like a week at the camp, training and scouting, in the ring, skills, love, cards and the glossary"],
 ["🥊","Who beats whom","A table of all 5 fight styles: Power punch, Footwork, Pressure, Inside, Counter-fighter. Each beats 2 and loses to 2, plus which skill line changes each fighter's style"],
 ["🎞","Edge or outmatched","After scouting, the fight info and fight plan show both fighters' styles with an Edge, Outmatched or Even tag. If you're outmatched, the game tells you who in the camp has the edge on that opponent"],
 ["💡","The ? next to the style","Tap the ? next to the fight style to open the fight styles chapter right away, then go back to where you were"]],
 foot:"Coach Daeng says: read the guide, then don't forget to train ✦"};
/* (Man): the in-game popup for the camp-art update — short teasers, no spoilers */
const PATCH_CAMP={id:"1.98",ver:"Muay Thai Moe v1.98",title:"The camp, reborn",lead:"Sirichai camp has come to life. Open the camp screen in the morning, at dusk and when it rains",items:[
 ["🏕️","A camp that lives day and night","The camp cycles through morning, dusk and night as you play, the lights come on at dusk, the kids run for cover when it rains and the bags swing with every punch · prefer the old camp? Turn on \"Classic camp\" in Settings"],
 ["📸","Camp card","Tap the camp card button on the camp screen, pick the weather and a card pattern, line the fighters up cheering, then save it as a sticker for your story · the longer you play, the cooler your year glove"],
 ["🏃","A new way to run the 400 m","Tap as the ring closes on your runner, then mash all out for the last 120 metres"],
 ["🐓","Troublemaker pets","Some weeks a strange bill turns up at the camp. Guess whose doing it was."]],
 foot:"Kru Daeng got a new look too ✦"};
/* v1.91.218 (Man): popup for camp troubles and yearly seasons — short teasers */
const PATCH_TROUBLE={id:"1.99",ver:"Muay Thai Moe v1.99",title:"Camp life isn't just training",lead:"Rain, dust, heat and the neighbors will test your skills as camp manager every year.",items:[
 ["🌧️","Yearly seasons","In the rainy season the Ping River spills into the village, the dry season brings the dust right on schedule, and the hot season turns the gym into an oven. Some years El Niño drops by too."],
 ["🛠️","Protection upgrades","A raised floor, air purifiers and gym AC are on the camp upgrades page. Buy once and they work every year, but they aren't cheap, and they eat power."],
 ["🐒","Village troubles","Power cuts, a broken pump, a dead van, and all sorts of village chaos. Pay to fix it or roll up your sleeves, your call. The bigger the camp, the bigger the bills."]],
 foot:"Kru Daeng says: if you meet a temple dog called Ai Dang, guard your hand wraps ✦"};
/* v1.91.222 (Man): popup for live selling and camp merch — short teasers */
const PATCH_LIVE={id:"2.0",ver:"Muay Thai Moe v2.0",title:"Sirichai Live Shop",lead:"The girls are selling camp merch on stream for real, and the camp has its own stockroom now",items:[
 ["📱","New-look live stream","The girls go on camera half-body, answer comments in their own way and their faces follow the mood · each has fans asking about her own story"],
 ["⚡","No stream goes smoothly","Expect the unexpected mid-stream, and camp-mates who wander into frame · some viewers come back every time"],
 ["📦","Camp stockroom","What you sell has to be made first: Camp ▸ Merch · run out mid-stream and you can take pre-orders, just don't forget to ship"],
 ["🛍️","Camp Merch Shop","Build it in camp upgrades and it sells every week · wins make merch sell better"]],
 foot:"An uncle in a gold hat asks… any discount, kid? ✦"};
/* v1.91.245 (Man): popup for the gift box, village news, smarter training and new stories — short teasers */
const PATCH_V21={id:"2.1",ver:"Muay Thai Moe v2.1",img:"discord/news/rin_v2.1.jpg",title:"Camp life, every flavor",lead:"Gifts every day, a subdistrict that moves every week, and training that takes a little more thought",items:[
 ["🎁","Daily gifts","Tap the gift box at the top: check in every day and get gifts for playtime · 28 days in a row brings an SR card"],
 ["📰","Village news · camp rankings","Camp news now comes from what really happens in the subdistrict · see where your camp ranks under Fights ▸ Rankings"],
 ["🥊","Train smarter","Too many heavy weeks in a row and the body goes stale · try training light in fight week and see why ✨"],
 ["📋","Kru Daeng's camp plan","See the whole camp's training and fight plans on one page. Once the camp is big, confirm them all at once"],
 ["🐯","New stories","Golden Tiger Gym has a score to settle · Baiyok and Pailin have more stories of their own"],
 ["🃏","46 new cards","The gacha now has R cards · The girls, Coach Daeng, Nang Tani, Baiyok and Pailin all get new cards, from silly to spooky · Some SR cards hide secret art to unlock"]],
 foot:"Rin has written it all down in her notebook. Go play, Manager! ✦"};
/* v2.2 (4 Dec 2026): Christmas — Rin posts this to Discord; in the game the Christmas popup stands in for it */
const PATCH_V22={id:"2.2",ver:"Muay Thai Moe v2.2",postAt:"2026-12-04T12:00",img:"discord/news/rin_v2.2.jpg",title:"Sirichai Camp's Santas",lead:"The Christmas event is on, 4 Dec – 4 Jan · enter code XMASMOE69 in Settings to join",items:[
 ["🎁","Hand out presents at the school","A replayable minigame — help the Ban Doi Hom kids pick the right presents · do well for Christmas outfits, a free pull and a walk under the city lights"],
 ["🦌","The fake reindeer","Tum is back in a reindeer suit · Auntie Taew writes for help every two days"],
 ["🎅","Round up the fake Santas","Nine fights in a row at Tha Phae Gate · opens once the gifts reach the top step (after two days of play)"],
 ["🃏","Christmas card box","38 new cards, pull one or ten at once · fill the Christmas joy gauge for a Santa hat, a camp card theme and an SR card of your choice"],
 ["🏠","Christmas camp","The whole camp wears lights and wreaths all month · 24 Christmas decor pieces, one free each week · at night someone flies past"],
 ["📸","Show off your camp on Discord","Post your camp in the 🎄 Christmas camp room for a role and a gift code · on 5 Jan Coach Daeng draws 3 camps for a gold frame and a Christmas card"]],
 foot:"Merry Christmas, manager ✦ I've hung a stocking by the door"};
const PATCH_V23={id:"2.3",ver:"Muay Thai Moe v2.3",img:"discord/news/rin_v2.3.jpg",title:"Christmas, Complete",lead:"The Christmas page is reorganised — no more guessing what to press · plus a hard mode, a Christmas-night scene and Mor Phi Plian's challenge",items:[
 ["🎄","New Christmas event page","Progress bars on top, then a \"What you can do today\" list: dots on what's waiting, done items say when they're back · Kru Nuch sends one reminder letter a day"],
 ["🔥","Gift hand-out: hard mode","Opens at 900 in the gift game · six boxes, word cards from the first kid · top-5 scores on your device · earns the starlight decor set, not sold in the shop"],
 ["🎁","The night of the 25th","Fill the joy gauge for a special Christmas-night scene — each girl has a present for you"],
 ["👗","Christmas outfits are easier to get","600+ in the gift game unlocks everyone, or walk the lights with someone for 3 days to unlock hers · Baiyok and Pailin have Christmas fight sprites · a dot marks new outfits, and one button dresses everyone"],
 ["🏮","Camp decor from events","Round-up medals give evergreen decor · the night of the 25th gives the holly frangipani tree"],
 ["👻","Mor Phi Plian's Challenge","Once Nang Tani wakes, Mor Phi Plian comes back to challenge her now and then; stand in her corner and fight as her · Nang Tani's Christmas cards are in the Christmas machine"],
 ["🧑","New character creator","Pick your look by category: top, pants, hat, glasses, hair & face"]],
 foot:"This year I'll be the Santa who keeps your stats ✦ Don't forget to fill the joy gauge every day!"};
/* v1.91.344: Man approved the draft 7 Dec 14:06 */
const PATCH_V24={id:"2.4",ver:"Muay Thai Moe v2.4",postAt:"2026-12-07T14:00",img:"discord/news/rin_v2.4.jpg",title:"Training Cards × Posture Book",lead:"Deeper fighter builds: equip album cards on each fighter · Wai khru postures grow to 47, learned from camp teachers and boxing teachers across the country",items:[
 ["🎴","Support cards","The \"Cards\" tab on a fighter's page: equip up to 5 album cards · Slots open with that fighter's level · Cards boost training in their theme and add fight effects like crits, evasion and counters · A fighter's own card is ×1.5 stronger"],
 ["🗂","Easy card picking","Filter by whose card it is (Baiyok and Pailin included) · A recommended tab, and you can try a card to see its effect before you confirm · Taking a card off is free"],
 ["📜","Wai khru posture book","Now 47 postures: basics, signatures, traditional schools, provincial and secret · Any posture you learn can be carried by anyone in the camp"],
 ["🙏","Wai khru practice at camp","New camp activity: Kru Oi, Kru Yai and the regional champions in your camp teach their school's postures, one a month · Everyone's morale +2"],
 ["🏨","Learn from local teachers","Regional chapter · After you win a bout in a province, you can ask to learn its posture in the evening at the hotel"],
 ["❔","6 secret postures","The book gives you clues, so go hunting · The girls' signature postures unlock at closeness 60 (old saves keep the ones they already used)"]],
 foot:"I've written down every posture, Manager ✦ Whoever finds a secret one first, come show it off on Discord!"};
/* v1.91.357: outfit tab redesign · Man approved Rin's post 8 Dec 18:13 */
const PATCH_V25={id:"2.5",ver:"Muay Thai Moe v2.5",postAt:"2026-12-08T18:15",img:"discord/news/rin_v2.5.jpg",title:"A New Dressing Room",lead:"The fighter's \"Outfit\" tab is redone: see her wearing each outfit before you pick · One tap to wear it",items:[
 ["👗","See the outfit before you wear it","Every outfit shows her sprite actually wearing it, grouped into Signature, Festival and Reward, with how many you've unlocked"],
 ["✨","A preview that stays on top","Her sprite shows guard, punch, knee and walk · It stays in view while you scroll · Her face follows the Thai dress and Christmas outfits"],
 ["🔒","Locked outfits","Shown as a dark silhouette with its name; tap to see how to unlock it · Newly unlocked outfits get a \"NEW\" badge"],
 ["🎄","Dress everyone for the festival","Wear a festival outfit and press \"Everyone wear this\" to dress the whole camp at once · Undo puts everyone back"],
 ["🎆","Others","New Christmas fireworks over the ring · Kru Daeng wears Santa all festival · Cleaner Christmas sprites, same size as the normal kit"]],
 foot:"I tried on every outfit, Manager ✦ If one's still locked, tap it to see how to unlock it!"};
/* v1.91.363: 2.5D intro + music across the game · postAt 2099 = held, Rin's Discord post waits until Man approves the draft */
const PATCH_V26={id:"2.6",ver:"Muay Thai Moe v2.6",postAt:"2026-12-09T17:30",img:"discord/news/rin_v2.6.jpg",title:"New intro, new music everywhere",lead:"A new 2.5D flyover of Sirichai camp greets you · almost all the music is new · sound on, please!",items:[
 ["🎬","2.5D intro","The camera flies down from the sky into the camp, past the girls training, then cuts to the poster · it loops until you tap · tap any time to start"],
 ["🔊","Music button on the title screen","Tap the speaker in the top-left corner to hear the new theme without starting the game"],
 ["🎻","Familiar tunes, new arrangements","Camp · date · victory · live-selling music: the same familiar melodies, played by real instruments · the hotter the stream, the bigger the music"],
 ["🥁","A real-sounding Thai fight band","Fights and the wai khru now use real-sounding pi, klong khaek and ching · the band still speeds up with the rounds and the heat of the fight"],
 ["🎙","Lots more new music","Radio quiz gets suspense music and right/wrong stings · Christmas theme · minigame music · walk-out music before big fights · season-ending theme"],
 ["🕹","A new title menu","New pixel buttons that stay clear of the girls' faces · Continue opens your latest save right away · the title also shows how many fights everyone has fought"],
 ["💬","Message the developer","It's in Settings. Found a bug, want something, or liked something? Type it and send. No name needed."],
 ["🧓","Kru Daeng teaches in a new way","New camps get Kru Daeng teaching in a talk scene, now covering chats, hearts, days out and gifts too."],
 ["🎯","Next week's goal","The weekly report now says what's waiting next week, like whose fight it is, or how close you are to a special scene."],
 ["👗","Others","Ploy's angry portrait now wears the same top as her other portraits"]],
 foot:"I've listened to every track ✦ Tell us your favourite on Discord!"};
/* v1.91.417 (Man): v2.7 with Quick Mode back in — Hall of Fame board, the living camp yard, timing drill, new training sheet, prologue clip, class yard Lv.10, feedback. Discord post held (postAt 2099) until Man approves */
const PATCH_V27={id:"2.7",ver:"Muay Thai Moe v2.7",postAt:"2026-12-09T17:30",img:"discord/news/rin_v2.7.jpg",title:"Quick Mode is here + a living camp",lead:"Finish a run in one year with Quick Mode · people really walk around the camp now · timing-based training · and the Hall of Fame ranks camps across the country!",items:[
 ["⚡","Quick Mode","Pick 1 of 7 fighters to train at Chomphu's Redline Gym in Chiang Mai on a one-year contract, and make her provincial champion · a save separate from the main game · train with friends, pick your own fights · bond moments with her during the year · her own endings with a G–S grade · Pailin and Baiyok unlock once you meet them in Story Mode"],
 ["🏡","A living camp","The girls walk off to the bag, go for runs, play with the pets and spar in the ring · funny speech bubbles for the situation and the season · students head home in the evening · and at night something may fly past… 👻"],
 ["🏆","Online Hall of Fame","Which camp has fought the most in the country — top 10 plus your rank · old saves join the board when you open the game · Quick Mode has its own board · don't want to be listed? Turn it off in Settings"],
 ["🎯","Timing training minigame","The needle sweeps back and forth — tap in the gold for \"Perfect!\" · the more tired, the faster the needle · the better she is at it, the wider the zones"],
 ["📋","New training sheet","Pick the programme and intensity (light green · normal yellow · heavy red) and confirm on one screen · the End Week button tells you what is left to do"],
 ["🎬","Anime clip in the prologue","Kati at the heavy bag in Sirichai camp, before she turns and sees you · new camps see it at the start"],
 ["🏫","Class yard goes to Lv.10","Up to 45 students (69 with kids' teachers) · a new goal for later years"],
 ["💬","Tell Rin!","What you like, what you don't, what you'd like added — send it in the game (Settings › Feedback to the developer) or tell us on Discord · see what's coming next in the Roadmap room"]],
 foot:"Got a grade in Quick Mode? Come show off on Discord · and try leaving the camp open at night… if something flies past, Rin knows nothing about it!"};
/* v1.91.460 (Man, 11 Dec): v2.8 — everything since v2.7 that players can see (sparring pairs, hit effects, camp happening cards, deeper girls, rivals that keep training, Quick Mode music, gentler start for new camps, faces that match the lines). Regional chapter and the hub prototype are left out on purpose. */
const PATCH_V28={id:"2.8",ver:"Muay Thai Moe v2.8",postAt:"2026-12-11T18:00",img:"discord/news/rin_v2.8.jpg",title:"Sparring partners + fights that hit",lead:"Pair the girls up to grow faster · Every landed blow has effects · Little camp moments to decide on · And the girls have a lot more story now",items:[
 ["🤝","Sparring partners","The training page has a new \"Sparring\" view: tap two faces to pair them, or let it auto-pair every week · Partners grow faster, and pick up quicker whatever stat their partner is better at · The longer they spar, the higher their rapport and the bigger the bonus · Lineage partners at max rapport learn a pair move they keep in every fight"],
 ["💥","Fights that hit","Every landed blow has effects from Lv.1 · coloured by weapon (punches gold, kicks orange, knees cyan, elbows red, clinch violet) · shockwave, flying sweat, popping hit words, zoom and shake on the beat · Reduced motion turns off the zoom and shake"],
 ["🎴","Little things around camp","A leaking roof, a broken fan, mangoes from the neighbours, a runaway rooster, the temple dog dropping by… small camp moments pop up as cards about every 6 weeks, some asking what you'll do"],
 ["💗","The girls run deeper","The pasts and everyday lives of all five come into focus, opening up as you grow closer · New scenes for pairs who rarely shared one · A wrong answer in a key scene gets a second chance later · New scenes for Baiyok and Pailin too"],
 ["🥊","Rivals keep getting better","Other camps train to keep up — there are always 2–3 fighters better than your best · Fighters you beat go back, train, and ask for a rematch · Training minigames follow the intensity: heavy gains more, but the needle is faster and the zone narrower"],
 ["⚡","Quick Mode","Three new tracks just for this mode (camp · minigames · big fights and the ending) · Start with Kati, Mali or Rin · Ploy and Fah unlock once you meet them in Story Mode · The gym lights up at night · Outings with Baiyok and Pailin work now"],
 ["🌱","A gentler start for new camps","A new game opens features one at a time: week 1 has only training, fights, the camp, characters and money, then Coach Daeng teaches each new thing (buttons you haven't tried yet are tagged \"New\") · Old saves stay exactly as they were"],
 ["😊","Faces that match the lines","Every heroine line checked — 157 faces changed to match what she says · no more puffed cheeks on serious lines"]],
 foot:"Got a pair move from sparring yet? Come show it off in the Discord · As for each girl's past, Rin won't tell you — you'll have to get close to them yourself"};
/* v1.91.490 (Man, 15 Dec): popup v2.9 — comedy Christmas outfits (finale opens 16 Dec), in-game camp-card entry, invite-a-friend outfits, friendship route, new weekly report + badges, other UI. Discord post held (postAt 2099) until Man approves the draft */
const PATCH_V29={id:"2.9",ver:"Muay Thai Moe v2.9",postAt:"2026-12-15T19:30",img:"discord/news/rin_v2.9.jpg",title:"Christmas gifts + true friends",lead:"Comedy Christmas outfits wait in the finale, open from 16 Dec · The SR card Comedy Costume Party is free in Coach Daeng's letter · The girls can now become true friends, with a story of their own without dating · Plus a new weekly report and badges",items:[
 ["🎁","Comedy Christmas outfits","Fill the Christmas happiness bar, then watch Christmas night from 16 Dec, no need to wait for the 25th · The new finale has a costume reveal, a vote for the funniest outfit and a timer group photo · You get comedy outfits for all seven girls (Christmas tree, snowman, reindeer, gift box, gingerbread, bell, penguin), both dialogue portraits and pixel sprites · Coach Daeng sends every camp a letter with a preview · Open the letter to get the SR card \"Comedy Costume Party\" for free right away"],
 ["🤝","Friendship route · True friends","Your answers decide the relationship, with no button to pick · In key scenes your replies can lean towards friendship or love · At a certain closeness a crossroads scene comes, and you can swear to be true friends · True friends get their own dates, year-end scene, title and bonuses, different from the love side · Baiyok and Pailin can be true friends too · More in the guide chapter \"Friendship\""],
 ["📮","Send your camp card from the game","Tap 📸 on the camp screen and the card captures your camp exactly as it is · Then tap 📮 to enter the Christmas camp showcase (until 4 Jan): no Discord needed, nothing posted in public · Your first entry gives ✦130 · You join the 5 Jan prize draw along with the Discord posts"],
 ["💌","Invite friends, get sparkly outfits","Settings ▸ Invite friends has your camp's code and link · A friend who starts a new camp through it gets the Best Friends lavender outfit (heart sparkles), and so do you · When 3 friends reach week 4 you get the Our Gang sky-blue outfit; 5 friends give the Rainbow Starlight outfit + a title"],
 ["📊","A new weekly report","At the end of the week, watch your camp power climb in pixel bars with sound and sparkles · How much your fighters grew, how many fights you won, how many days in a row you played · Break the camp record and a rocket takes off"],
 ["🏅","12 badges","10 levels each, bronze to diamond · Training, wins, KOs, teaching classes, making merit and more · New levels pay star shards · See them in \"Trophies & badges\" · Old saves are counted back already"],
 ["🥊","Fight styles really play out in the ring","Pressure pins counter-fighters on the ropes · Inside fighters clinch counters shut · Footwork keeps range · Counters can crit · Every weapon has its own effect · Every guide chapter has a pixel picture"],
 ["🏃","Sports day is easier","No more tapping till your fingers ache in the races, and your boxers stats really decide them · Tug of war is now one button, with a how-to before it starts"],
 ["🏠","A fresh look in many places","Home keeps just one \"This week\" card · The fights page shows the whole year for everyone · The camp menu is split into 4 groups · Swipe left and right to change tabs on phones · Pixel icons across the whole game · Shorter prologue · Free activities work even when cash is in the red"]],
 foot:"The Christmas finale opens on 16 Dec! If your bar isn't full yet, fill it before 4 Jan · And if you chose to be Rin's friend instead… Rin is happy too"};
/* v1.91.497 (Man, 16 Dec): small fix popup from in-game feedback — iPhone home-screen notch, quiz-show timer */
const PATCH_V291={id:"2.9.1",ver:"Muay Thai Moe v2.9.1",img:"discord/news/rin_v2.9.1.jpg",title:"Fixed, as the managers asked",lead:"Thank you for every note sent from the game. This round fixes what you told Rin.",items:[
 ["📱","iPhone home-screen app","The top edge isn't covered any more: the top bar, close buttons, the fights page and rankings all respond · mini-games and the quiz show keep clear of the notch too"],
 ["⏱️","More thinking time in the quiz show","Every question gets 10 more seconds, and the clock starts a moment after the question appears."],
 ["💬","Keep telling Rin","Found something odd or want something new? Send feedback from Settings. Rin reads every message."]],
 foot:"If the top edge still looks covered, close the game and open it again once."};
/* v3.0 (Man 19 Dec: "เตรียมโพสต์สไตล์เดิม แล้วอัปเดตในดิสคอร์ด") — the big upgrade round: special arena, camp Lv.4–5 + sponsors, fight posters, story map in the camp tab, Japanese beta */
const PATCH_V30={id:"3.0",ver:"Muay Thai Moe v3.0",img:"discord/news/rin_v3.0.jpg",title:"Special arena + a fully grown camp",lead:"Our biggest update since the camp opened! Take your time and try things one by one, Manager.",items:[
 ["🏟️","Special arena","Fights tab ▸ Special arena · 4-fighter tag-team boss raids · the 50 floors of Grandpa's Dream Stairs · Masters League (weeks 26–29) · Shadow Battles against other managers' camps · no weeks spent, no fatigue, no injuries"],
 ["🏯","Camp Lv.4–5 + sponsors","Your camp can grow all the way to legend level · more activities open as it grows · sponsors make offers, each with its upsides and downsides"],
 ["🥊","Fight posters","Big fights get their own poster — save the picture and show it off"],
 ["📜","Story map","See how far the story has come in the Camp tab · a dot appears when there's a new step"],
 ["🗾","日本語 β","The game can now be played in Japanese (Settings ▸ Language)"],
 ["🛠️","Smoother play","The ring stays fully visible in the corner break · festival letters leave the mailbox when the event ends · phone screens no longer overflow"]],
 foot:"Spot anything odd? Tell Rin from the settings page!"};
/* v3.1 (Man 28 Dec): everything since the last popup, as the New Year patch — his own list: new gifts, new look, AUTO, training and skills in one go, camp activities, bouts, something strange at night */
const PATCH_V31={id:"3.1",ver:"Muay Thai Moe v3.1",img:"discord/news/rin_v3.1.jpg",flat:1,fest:"bg_newyear",title:"The New Year patch",lead:"Happy New Year! Easier and more fun",items:[
 ["heart","Press and hold one of the girls","Pick her up. Each one reacts differently"],
 ["g_giftbox","A new way to give gifts","Spin the wheel, then pick 1 of 3"],
 ["s_grid","New look, easier to use","Clear buttons, shorter pages"],
 ["v_glove","AUTO button for bouts","Let her fight while you cheer"],
 ["s_book","Training and skills in one go","One button for the whole camp"],
 ["stall","Offline shop","Sells while you're away. Upgradable"],
 ["p_drum","New camp activities page","Swipe the covers, a song for each"],
 ["target","Fairer bout rules","Lost to Ploy? Ask for a rematch"],
 ["cam","Take a picture to keep","Tap the camera after a bout"],
 ["moon","New ghosts, new ghost bouts","From camp Lv.3. Nang Tani boxes for you"]],
 foot:"日本語 · 中文: the whole game is ready, switch in Settings"};
/* v3.2 (Man 29 Dec: "add a popup about what we did"): pictures from the game, one short line each */
const PATCH_V32={id:"3.2",ver:"Muay Thai Moe v3.2",img:"discord/news/rin_v3.2.jpg",flat:1,pics:1,vids:1,fest:"nw32_h",title:"Front and back yard",lead:"Go take a look at the camp first.",items:[
 ["nw32_1","Back yard is open","Tap or swipe"],
 ["nw32_2","Watch it get built","Buy, then come back"],
 ["nw32_3","Belt? All cheer!","The camp lines up"],
 ["nw32_4","A fight billboard","Take a fight, get a poster"],
 ["nw32_5","Your own camp card","People, pose, scene"],
 ["nw32_6","The sky changes","Lamps light one by one"]],
 foot:"New look at Lv.4–5 · masks in dust season"};
const PATCHES=[PATCH_AV,PATCH_TAPE,PATCH_FIX,PATCH_TANI,PATCH_SKN,PATCH_MG,PATCH_RUN,PATCH_GUIDE,PATCH_CAMP,PATCH_TROUBLE,PATCH_LIVE,PATCH_V21,PATCH_V22,PATCH_V23,PATCH_V24,PATCH_V25,PATCH_V26,PATCH_V27,PATCH_V28,PATCH_V29,PATCH_V291,PATCH_V30,PATCH_V31,PATCH_V32],PATCH=PATCHES[PATCHES.length-1];
function nextPatch(){if(G&&G.newsSeen==="1.91.144")G.newsSeen="1.91.111"; /* v1.91.145: the 1.91.144 popup was withdrawn — those who saw it must not get the old ones again */const i=PATCHES.findIndex(p=>p.id===(G&&G.newsSeen));return PATCHES[Math.max(i+1,PATCHES.length-3)]||null;} /* v1.91.587: a camp that was away for weeks reads the last three, not twenty in a row */
function maybeWhatsNew(){if(!G||G.ended||UI.scene)return;const P=nextPatch();if(!P)return;UI.modal={type:"whatsnew",id:P.id};}
/* v1.91.578 (Man: "can the update popup show how things move, but light?"): the still picture is there at once; a tiny silent loop (40-120 KB each) comes in over it, one after the other.
   Reduced motion, data saver or a phone that refuses to play keep the still */
function wnVids(){const L=[...document.querySelectorAll(".wnp li[data-vid]")].filter(l=>!l.querySelector("video"));if(!L.length||(typeof JUICE_RM==="function"&&JUICE_RM())||(navigator.connection&&navigator.connection.saveData))return;
  const next=i=>{const l=L[i];if(!l||!l.isConnected)return;const v=document.createElement("video");let done=0;const go=()=>{if(done)return;done=1;next(i+1);};v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.disablePictureInPicture=true;v.tabIndex=-1;v.setAttribute("aria-hidden","true");
    v.onplaying=()=>{v.classList.add("on");go();};v.onerror=()=>{v.remove();go();};v.src=`${ASSET}${l.dataset.vid}.mp4`;l.querySelector(".wnv").appendChild(v);const q=v.play();if(q&&q.catch)q.catch(()=>{v.remove();go();});setTimeout(go,2500);};
  setTimeout(()=>next(0),350);}
function whatsNewHTML(){const P=PATCHES.find(p=>p.id===(UI.modal&&UI.modal.id))||nextPatch()||PATCH,n=PATCHES.length-PATCHES.indexOf(P)-1;if(P.flat)return `<div class="wnew wn2"><div class="wn2h${P.fest?" ny":""}"${P.fest?` style="background-image:url(${ASSET}${P.fest}.webp)"`:""}><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"Update"} · ${esc(P.ver)}</span><h2>${esc(P.title)}</h2></div></div><p class="wn2l">${esc(P.lead)}</p><ul${P.pics?' class="wnp"':""}>${P.items.map(([ic,t,b])=>P.pics?`<li${P.vids?` data-vid="${ic}"`:""}><span class="wnv"><img src="${ASSET}${ic}.webp" alt="" width="432" height="252"></span><b>${esc(t)}</b><small>${esc(b)}</small></li>`:`<li><i>${ic==="stall"&&typeof ofStall==="function"?ofStall():PIC(ic)}</i><span><b>${esc(t)}</b><small>${esc(b)}</small></span></li>`).join("")}</ul><p class="wn2f">${esc(P.foot)}</p></div><div class="mfoot"><button class="btn primary" data-act="newsok">${n>0||typeof rgSoonDue==="function"&&rgSoonDue(1)?"Next ▸":"Into camp ▸"}</button></div>`;return `<div class="wnew"><span class="pill gold">Update · ${esc(P.ver)}</span><h2>🥊 ${esc(P.title)}</h2><p class="lead">${esc(P.lead)}</p>
  <div class="wnlist">${P.items.map(([ic,t,b])=>`<details class="wnitem"><summary><span class="wnic">${ic}</span><b>${esc(t)}</b><i>▸</i></summary><p>${esc(b)}</p></details>`).join("")}</div><p class="meta wnhint">Tap a topic to read more</p>
  <p class="meta center">${esc(P.foot)}</p></div><div class="mfoot"><button class="btn primary" data-act="newsok">${n>0?"Next ▸":"Into camp ▸"}</button></div>`;}
function modalHTML(){const m=UI.modal;let body="",foot=true;
  if(m.type==="fighter"){body=fighterHTML(G.F[m.id]);foot=false;}if(m.type==="branch"&&typeof brModalHTML==="function"){body=brModalHTML(m.r);foot=false;}
  if(m.type==="consider"){const o=G.offers.find(x=>x.id===m.id)||(G.bookings||[]).find(x=>x.id===m.id);if(!o){UI.modal=null;return "";}body=considerHTML(o);foot=false;}
  if(m.type==="whatsnew"){body=whatsNewHTML();foot=false;}
  if(m.type==="poster"){body=posterModalHTML(m);foot=false;}
  if(m.type==="guide"){body=guideHTML(m.ch);foot=false;}
  if(m.type==="rambook"){body=(m.back?`<button class="btn sm ghost mback" data-act="fighter" data-id="${m.back}" data-v="skill">◂ Back</button>`:"")+ramBookHTML();}
  if(m.type==="coachsheet"){body=coachSheetHTML();foot=false;}
  if(m.type==="skswap"){const f=G.F[m.id],nw=skillDef(m.id,m.sk);
    /* v1.91.237 (Man): the same skill buttons as in the ring, so it reads like the fight screen */
    const sb=(sk,act,lab)=>{const d0=skillDef(m.id,sk);if(!d0)return "";const d={...d0,r:f.skills[sk]||1,...skillKind(d0)},c=skCost(d);return `<button class="skbtn2 ${d.k}" ${act?`data-act="skswapdo" data-v="${sk}"`:"disabled"}>${PIX["sk_"+d.k]||""}<b>${esc(d.name)}</b><i class="skcost">${lab||(c?`⚡${c}`:"⚡+")}</i></button>`;};
    body=`<h2>Swap skill</h2><p class="meta">Up to ${MAX_EQUIP} skills in the ring. Tap the one to remove and the new skill takes its slot.</p>
     <div class="swapin"><small>New skill</small>${nw?sb(m.sk,false):""}</div>
     <div class="swaparrow">▼ Replace which one?</div>
     <div class="skbar2 swapbar">${equipped(f).map(k=>sb(k,true,"Tap to remove")).join("")}</div>
     <div class="mfoot"><button class="btn" data-act="skswapclose">Cancel</button></div>`;foot=false;}
  if(m.type==="dgift"){body=dgiftHTML();foot=false;}
  if(m.type==="pop"){body=typeof popHTML==="function"?popHTML():"";foot=false;if(!body){UI.modal=null;return "";}}
  if(m.type==="skresetask"){const f=G.F[m.id],n=skPointsSpent(f),c=skResetCost(f);foot=false;
    body=`<h2>Reset skills for ${esc(f.name)}?</h2><p>All learned skills will be cleared and you get back <b class="goldt">${n} points</b> to spend on any line. Equipped moves will be removed.</p>
     <p class="meta">${c?`Cost ${fmt(c)} (next time ${fmt(Math.min(3,(f.skReset||0)+1)*10000)})`:"First reset is free, the next costs ฿10,000"}</p>
     <div class="mfoot"><button class="btn ghost" data-act="skresetno">Cancel</button><button class="btn primary" data-act="skresetgo">Reset skills: ${esc(f.name)}</button></div>`;}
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
  if(m.type==="petname"){const p=(G.pets||[])[m.i];if(!p){UI.modal=null;return "";}body=`<h2>Name the ${esc(PETS[p.k].name)}</h2><div class="petnm"><img class="peti" src="${petIcon(p.k)}" alt=""><input id="petname" maxlength="12" value="${esc(p.name)}" autocomplete="off"></div><p class="meta">This name shows up in camp scenes</p><button class="btn primary" id="petnamebtn" data-act="petnamesave" data-v="${m.i}">Name</button>`;}
  if(m.type==="card"){body=cardInfoHTML(m.id);foot=false;}
  if(m.type==="champcg"){const f=G.F[m.id];if(!f||!(G.champCG||{})[m.id]){UI.modal=null;return "";}body=`<div class="cdfull" data-act="closeModal"><img src="${ASSET}cg_champ_${m.id}.webp" alt=""><p class="meta center">${esc(f.name)} · Provincial champion · Tap to go back</p></div>`;foot=false;}
  if(m.type==="cardart"){const A=cardArtOf(m.id),C=CARDS[m.id];if(!A||!C){UI.modal=null;return "";}body=`<div class="cdfull" data-act="cardinfo" data-v="${m.id}"><img src="${ASSET}${cardArtFile(m.w===2&&A.f2?A.f2:A.f)}" alt=""><p class="meta center">${esc(C.t)} · tap to go back</p></div>`;foot=false;}
  if(m.type==="contest"){body=contestHTML();foot=false;}
  if(m.type==="waikhru"){body=waiKhruHTML();foot=false;}
  if(m.type==="gbox"){body=gboxHTML();foot=false;}
  if(m.type==="achinfo"){body=achInfoHTML(m.k);}
  if(m.type==="qname"){const sv=typeof loadSave==="function"?loadSave():null,pre=String(m.ren&&typeof qlbName==="function"?qlbName():(sv&&sv.player&&sv.player.name)||"").slice(0,16); /* v1.91.500 */
    body=`<h2>${m.ren?"Change your board name":"Name your manager"}</h2><p class="meta">This name is used in Quick Mode and goes on the online Hall of Fame when you finish a run</p><div class="qnm"><input id="qnamein" maxlength="16" value="${esc(pre)}" placeholder="Manager name" aria-label="Manager name" autocomplete="off" enterkeyhint="go" onkeydown="if(event.key==='Enter')ACT.qnameok()"><button class="btn primary" data-act="qnameok">${m.ren?"Log":"Let's go"}</button></div>${m.ren?"":`<p class="meta small">You can change the name or leave the board later in the Hall of Fame</p>`}`;}
  if(m.type==="album"){const byC={},AF=UI.albF||"all",inSet=id=>{const C=CARDS[id];return AF==="all"||(AF==="loy"?!!C.lg:AF==="xmas"?!!C.xg:AF==="four"?!!C.g4:!C.lg&&!C.xg&&!C.g4);};for(const id in CARDS)if(cardOpen(G,id)&&inSet(id))(byC[CARDS[id].c]=byC[CARDS[id].c]||[]).push(id);const own=G.cards||{};
    body=`<h2>Card Album</h2><div class="albtop albhd"><p class="meta">Collected <b class="num">${cardCount().join("/")}</b> cards</p>${G.casual?"":`<button class="btn sm gold" data-act="gboxes">🎰 Gacha <b class="num">✦${G.dust||0}</b></button>`}</div>
     ${albBoxesHTML()}
     ${[...CANON_IDS,...(G.region?CHAMP_IDS:[]),...(typeof XL_IDS!=="undefined"?XL_IDS.filter(c=>xlShow(G,c)):[])].concat(["coach","tani"]).concat(G.region?["prov"]:[]).filter(c=>(G.F[c]||c==="coach"||c==="tani"||c==="prov")&&byC[c]&&(UI.albAll||byC[c].some(id=>own[id]))).map(c=>`<h4 class="albh">${esc(cardWho(c))}${typeof rsAlb==="function"?rsAlb(G,c):""} <small>${byC[c].filter(id=>own[id]).length}/${byC[c].length}</small></h4><div class="albg">${byC[c].filter(id=>UI.albAll||own[id]).map(id=>{const C=CARDS[id],o=own[id],R=CARD_R[C.r];
       return o?`<button class="ccard pxc" data-rarity="${C.r}" style="--rc:${R.c}" data-act="cardinfo" data-v="${id}" title="${esc(C.t)}">${!o.seen?'<i class="ndot"></i>':cardFresh(id,o)?"<i class=\"cnew\">✦NEW</i>":""}${o.spare?`<i class="cdup">${cardCanUp(id,o)?"⬆ ":""}×${o.spare}</i>`:""}${cardArtHTML(C,true)}<i class="rr">${C.r}${(o.lv||1)>1?`<u>${o.lv}</u>`:""}</i>${typeof scHolder==="function"&&scOn()&&scHolder(G,id)?`<i class="ceq">${esc(scHolder(G,id).name)}</i>`:""}<span class="tstar">${"★".repeat(R.s)}</span><b>${esc(C.t)}</b></button>`
         :`<button class="ccard pxc lock" data-rarity="${C.r}" style="--rc:#77747d" data-act="cardinfo" data-v="${id}" aria-label="Uncollected card">${cardArtHTML(C,true)}<i class="rr">${C.r}</i><span class="tstar">${"★".repeat(R.s)}</span><b>???</b></button>`;}).join("")}</div>`).join("")}<div class="center"><button class="btn sm" data-act="albtog">${UI.albAll?"Hide cards not yet collected":"Show cards not yet collected (hints)"}</button></div>`;}
  if(m.type==="cardnew"&&G.casual){G.cardPend=[];UI.modal=null;return "";}
  if(m.type==="cardnew"){const P=G.cardPend||[];const id=P[0];const C=CARDS[id];if(!C){G.cardPend=[];UI.modal=null;return "";}const RR=CARD_R[C.r];body=`<h2>New card!</h2><div class="gres" style="--rc: ${RR.c}"><div class="ccard big" data-rarity="${C.r}" style="--rc:${RR.c}">${cardArtHTML(C)}<span class="tstar">${"★".repeat(RR.s)}</span><b>${esc(C.t)}</b><small>${C.r}</small></div>
    <p class="center meta">${C.hint?esc(C.hint)+" · ":""} Stardust <b class="goldt">✦ 5</b>${P.length>1?` · new cards left: ${P.length-1} cards`:""}</p>${typeof scOn==="function"&&scOn()&&!(G.flags||{}).scHow?"<p class=\"center meta\">💡 You can equip cards on fighters: fighter info → \"Cards\" tab</p>":""}</div>
    <div class="mfoot roadbtns"><button class="btn primary" data-act="cardplay" data-v="${id}" data-from="new">View story now</button><button class="btn" data-act="cardlater">Save for later</button></div>`;foot=false;}
  if(m.type==="gacha"){const R=m.res,C=CARDS[R.id],RR=CARD_R[C.r];body=`<h2>Pull result</h2><div class="gres" style="--rc: ${RR.c}"><div class="ccard big" data-rarity="${C.r}" style="--rc:${RR.c}">${cardArtHTML(C)}<span class="tstar">${"★".repeat(RR.s)}</span><b>${esc(C.t)}</b><small>${C.r}</small></div>
    <p class="center">${R.isNew?"<b class=\"goldt\">New card!</b>":R.canUp?`<b class="goldt">Duplicate!</b> You can level this card up (spares: ${R.spare})`:`Card already at max level · kept as a spare (${R.spare} spare) <small class="meta">break spares into stardust on the card page</small>`}</p></div>
    <div class="mfoot roadbtns">${R.isNew?`<button class="btn" data-act="cardplay" data-v="${R.id}">View story</button>`:`<button class="btn" data-act="cardinfo" data-v="${R.id}">${R.canUp?"⬆ Level it up":"Card page"}</button>`}<button class="btn gold" data-act="${R.loy?"loygacha":"gacha"}" ${(G.dust||0)<(R.loy?LG_COST:GACHA_COST)||(R.loy&&!loyFest())?"disabled":""}>Pull again ${GACHA_COST}✦ (have ${G.dust||0})</button><button class="btn primary" data-act="album">Back to album</button></div>`;foot=false;}
  if(m.type==="masters"){body=`<h2>Invite an old-school master</h2><p class="meta">${fmt(18000)} per session · each fighter can learn once per season</p><div class="mlist">${Object.entries(MASTERS).map(([k,M])=>`<div class="mrow"><b>${M.name}</b><small>Boosts ${M.attrs.map(a=>ATTR_LABEL[a]).join(" · ")}</small><div class="obtns">${roster(G).map(f=>`<button class="btn sm" data-act="hiremaster" data-id="${f.id}" data-v="${k}" ${G.cash<M.cost||f.masterSeason===(G.season||1)?"disabled":""}>${esc(f.name)}</button>`).join("")}</div></div>`).join("")}</div>`;}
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
  if(m.type==="campres"){foot=false;const a=CAMP_ACTIONS[m.k]||{name:m.title,cost:m.cost};const C=CFX[m.k];body=`<div class="campres ${m.skip||!C?"skip":""}">${C?`<div class="cfxwrap" data-act="cfxskip" role="button" aria-label="Skip scene"><canvas width="320" height="180" data-campfx="${m.k}"></canvas><span class="cfxcap">${esc(m.cap||C.cap)}</span><i class="cfxbar"></i></div>`:""}
   <div class="cr-res"><h2>${esc(a.name)}</h2>${m.d&&m.d.length?campDiffHTML(m.d):""}${m.d&&m.d.length&&!CNOTE_KEEP.has(m.k)?"":`<p class="cr-note">${esc(m.d&&m.d.length?cnoteRest(m.note,m.d):m.note)}</p>`}${a.cost&&!(m.d&&m.d.length)?`<p class="meta">Costs ${fmt(a.cost)}</p>`:""}<div class="mfoot"><button class="btn primary" data-act="${m.back||"closeModal"}">Great!</button></div></div></div>`;} /* v1.91.212 (Man): a pet play returns to the pet list (m.back) */
  if(m.type==="ybonus"){foot=false;body=ybonusHTML();}
  if(m.type==="endwarn"){foot=false;body=`<h2>End the week now?</h2><ul class="mlist ewgo">${m.todo.map(t=>{const g=TODO_GO[t];return `<li><span>${t}</span>${g?`<button class="btn sm" data-act="ewgo" data-v="${g[0]}">${g[1]} ▸</button>`:""}</li>`;}).join("")}</ul><p class="meta">${m.todo.some(t=>/ฝึก/.test(t))?"Anyone not trained yet will train on her usual programme":"You can skip without penalty, but you might miss chances this week"}</p><label class="endwarn-opt"><input type="checkbox" data-act="noaskend"> Don't ask again (turn back on in Settings)</label><div class="mfoot"><button class="btn ghost" data-act="closeModal">Go back</button><button class="btn primary" data-act="endgo">End week now</button></div>`;}
  if(m.type==="signwarn"){const f=G.F[m.id],net=weeklyNet(G)-f.wage;foot=false;
    body=`<h2>Sign ${esc(f.name)}?</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>Coach Daeng warns:</b> ${net<0?`If you sign now, the camp runs a deficit of ${fmt(-net)} every week and must rely on fight purses. In the red 4 weeks and below ฿10,000, the camp goes bankrupt`:`The signing fee of ${fmt(f.fee)} leaves only ${fmt(G.cash-f.fee)}. Keep an emergency fund too`}</span></div>
     <div class="kv-row"><span>Signing fee</span><b class="num">${fmt(f.fee)}</b></div><div class="kv-row"><span>Wage</span><b class="num">${fmt(f.wage)}/wk</b></div><div class="kv-row"><span>Weekly net after signing</span><b class="num ${net<0?"neg":"pos"}">${fmt(net)}</b></div>
     <div class="mfoot"><button class="btn ghost" data-act="closeModal">Wait</button><button class="btn primary" data-act="sign" data-v="${f.id}" data-ok="1">Sign now</button></div>`;}
  /* v1.91.517 (Man: "this page pops up and is a mess"): the first level-up of a save gets this small card; later ones are a toast, and the star on her training picture (Man: that alone is enough) says there are points to spend; tapping it opens her skills */
  if(m.type==="levelup"){body=`<h2 class="lvup">LEVEL UP!</h2>${m.ids.map(id=>{const f=G.F[id];return `<div class="lvrow"><div class="l">${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b>${f.sp>0?`<small>Skill points ★ ${f.sp}</small>`:""}</span></div>${f.sp>0?`<button class="btn gold" data-act="lvgo" data-id="${f.id}">Learn skills</button>`:""}</div>`;}).join("")}`;}
  if(m.type==="ytinfo"){body=ytInfoHTML();foot=true;}
  if(m.type==="trophy"){body=trophyPopHTML(m.i);foot=false;}
  if(m.type==="winpop"){body=winPopHTML(m);foot=false;}
  if(m.type==="souvgive"){body=souvGiveHTML(m.k);foot=false;}
  if(typeof XMODAL!=="undefined"&&XMODAL[m.type]){const r=XMODAL[m.type](m);body=r.body;foot=r.foot;}
  return `<div class="overlay" data-act="closeModalBg" data-sk="ov-${m.type}"><div class="px modal pxscroll m-${m.type}${m.type==="fighter"?" fpm t-"+(UI.ptab||"over"):""}" data-sk="modal-${m.type}" role="dialog" aria-modal="true"><button class="xbtn" data-act="closeModal" aria-label="Close">✕</button>${m.type==="fighter"?fswitchHTML(m.id):""}${body}
    ${foot?`<div class="mfoot${m.type==="report"?" sticky":""}"><button class="btn ${m.type==="campacts"?"ghost":"primary"}" data-act="closeModal">${m.type==="report"||m.type==="levelup"?"Continue ▸":m.type==="campacts"?"Later":"Close"}</button></div>`:""}</div></div>`;}

// ---------- montage ----------
function montageHTML(){const M=UI.montage;
  return `<div class="montage" role="dialog" aria-label="Weekly training"><div class="mt-bg" style="background-image:url(${ASSET}${G&&G.casual&&typeof qcBg==="function"?qcBg(G):gymBg()})"></div>
   <h2 class="mt-h">Training · week ${M.week}</h2><div class="mt-row pxscroll">${M.items.map((g,i)=>{const f=G.F[g.id];const top=Object.entries(g.gains).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]>=.05);
     const need=xpNeed(f.lvl),pct=f.lvl>=MAX_LV?100:clamp(f.xp/need*100,0,100),gp=f.lvl>=MAX_LV?0:clamp(g.xp/need*100,0,pct);
     return `<div class="mt-col px" style="--d:${i*.2}s"><canvas width="160" height="150" data-sprite="${f.id}" data-floor="1"></canvas>
      <div class="mt-info"><b>${esc(f.name)} <span class="lv">Lv.${f.lvl}</span></b><span class="pill">${g.injury?"Recovering":PRESETS[g.preset].name}</span>
      <div class="pops">${top.map(([k,v],j)=>`<span style="--d:${i*.2+.3+j*.2}s">${ATTR_LABEL[k]} +${v.toFixed(1)}</span>`).join("")||"<span class=\"dim\">Recovering</span>"}</div>
      ${g.mate&&G.F[g.mate]&&g.sp>=.01?`<div class="mt-spar" style="--d:${i*.2+.7}s">${faceImg(G.F[g.mate])}<span>Sparred with ${esc(G.F[g.mate].name)} <b>+${g.sp.toFixed(2)}</b></span></div>`:""}<div class="mt-xp"><i style="--v:${pct}%;--g:${gp}%;--d:${i*.2+.8}s"></i><small>EXP +${g.xp}${f.lvl<MAX_LV?` · ${Math.round(f.xp)}/${need}`:" · MAX"}</small></div></div></div>`;}).join("")}</div>
   <button class="btn primary mt-go" data-act="montageDone">${M.fights?"To the fight ▸":"Continue ▸"}</button></div>`;}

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
  return `<div class="winpop"><canvas class="wincv" width="640" height="360" data-winpop="1" aria-label="Two fighters in the ring, the winner raising her arm in joy"></canvas>
    <div class="wp-lines"><p class="wp-l" style="--d:200ms">${ranked?"Points for the whole round…":"The decision…"}</p><p class="wp-l" style="--d:1100ms">The winner of the ${esc(label)} Div ${esc(h.div||"")}…</p>
    <p class="wp-name" style="--d:2000ms">${esc(f.name)}!</p><p class="wp-l sm" style="--d:2400ms">Sirichai Camp ${!ranked&&h.opp?` · won ${esc(h.opp)}`:""}</p></div></div>
    <div class="mfoot"><button class="btn primary" data-act="winpopgo">To the ceremony ▸</button></div>`;}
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
  el.innerHTML=`<video ${SETTINGS.mute?"muted ":""}playsinline preload="auto" disablepictureinpicture poster="${ASSET}${name}_${k}_0.webp" src="${ASSET}${name}_${k}.mp4"></video>${typeof opMust==="function"&&opMust()?"":`<button class="svid-skip" type="button">Skip ▸</button>`}`;
  document.body.appendChild(el);const v=el.querySelector("video"),mode=AU.mode,wasOn=!!AU.playing;let done=false;
  try{AU.stopMusic();}catch(e){}
  const end=()=>{if(done)return;done=true;clearTimeout(guard);el.classList.add("out");setTimeout(()=>el.remove(),260);try{if(wasOn&&mode)AU.startMusic(mode);}catch(e){}next();};
  const guard=setTimeout(()=>{if(!(v.currentTime>0))end();},6000);
  v.addEventListener("ended",end);v.addEventListener("error",end);const sk=el.querySelector(".svid-skip");if(sk)sk.addEventListener("click",e=>{e.stopPropagation();end();});
  /* no skip button = it must never hang: a clip that stands still for 5 s lets the scene carry on */let lt=-1,still=0;const wd=setInterval(()=>{if(done){clearInterval(wd);return;}if(document.hidden)return;if(v.currentTime===lt)still++;else still=0;lt=v.currentTime;if(still>=5){clearInterval(wd);end();}},1000);
  const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(end);});
  return true;}
function sceneHTML(){const S=UI.scene,c=S.cur||{};const sp=c.n==="coach"?(qCoachOn()?{name:QCOACH_NAME,color:"#2fb7a8"}:{name:c.tel?"Coach Daeng (on the phone)":"Kru Daeng",color:"#d98a4a"}):c.n==="npc"?{name:c.who||"",color:"#8fbf6a"}:(SPK[c.n]||{name:""});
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
  return `<div class="vn" role="dialog" aria-label="Story scene"><div class="vbg bg-${S.bg==="camp"?"gym":S.bg}" ${bgKey?`style="background-image:url(${ASSET}${bgKey})"`:""}></div>
   ${c.cg?`<div class="vcg" style="--cg:url(${ASSET}${cardArtFile(c.cg)})"><img src="${ASSET}${cardArtFile(c.cg)}" alt=""></div>`:`<div class="cast ${nOn>2?"grp":nOn>1?"duo":""}">${cast||(S.fig?`<i class="vfig${S.fig.win?" win":""}" style="background-image:url(${S.fig.sheet.startsWith("data:")?"":ASSET}${S.fig.sheet})"></i>`:"")}</div>`}
   ${S.parade?`<div class="paradefx" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="--i:${i}"></i>`).join("")}</div>`:""}${S.award&&(!S.awLate||S.awOn)?`<div class="awardfx${S.award.kind==="rgbelt"?" pv":/^rg(_|nat)/.test(S.award.kind)?" cup":""}"${typeof rcVars==="function"?rcVars(S.award):""} aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="--i:${i}"></i>`).join("")}${[["14%","22%","0s","#ffd45a"],["90%","20%","-.8s","#ff6b6b"],["73%","8%","-1.6s","#8fd3ff"],["27%","11%","-1.2s","#c785e6"],["5%","46%","-.4s","#9dffb0"]].map(([x,y,d,c])=>`<span class="fw" style="--x:${x};--y:${y};--d:${d};--c:${c}">${Array.from({length:12},(_,a)=>`<b style="--a:${a}"></b>`).join("")}</span>`).join("")}<div class="awardbelt${(Date.now()-(S.awT0||(S.awT0=Date.now())))>1500?" settled":""}"><span class="strap"></span><span class="seal">${typeof rcSeal==="function"?rcSeal(S.award)||"★":"★"}</span><span class="strap"></span></div><div class="awardname${(Date.now()-(S.awT0||Date.now()))>1500?" settled":""}">${esc(S.award.lb||honorLabel(S.award.kind,S.award.venue))}</div></div>`:""}
   ${typeof plPet==="function"?plPet(S,c):""}${c.choice?"":`<button class="vtap" data-act="vnext" aria-label="Continue"></button>`}
   <div class="vbox px" data-act="${c.choice?"":"vnext"}" style="--c:${sp.color||"var(--gold)"}">
    ${c.ask==="name"?`<div class="vask"><label for="vname">Your name (the manager)</label><div class="vaskrow"><input id="vname" maxlength="14" autocomplete="off" enterkeyhint="done" placeholder="${esc(G.player.name)}" value="${esc(UI.vnameVal||"")}"><button class="btn gold" data-act="vname">OK</button></div><small>You can leave it as is and change it later in Settings</small></div>${(setTimeout(()=>{const e=document.getElementById("vname");if(e&&UI.vnameFocus&&document.activeElement!==e){e.focus();const n=e.value.length;try{e.setSelectionRange(n,n);}catch(x){}}},0),"")}`:c.choice?`<div class="choices${c.choice.some(o=>o.face||o.fc)?` who n${c.choice.filter(o=>o.face||o.fc).length}`:c.choice.some(o=>o.pic||o.pim)&&typeof rtImg==="function"?" tiles":""}">${(UI._ck!==c?(UI._ck=c,UI._ct=Date.now()):0,"")}${c.choice.map((o,i)=>{if(o.face)return `<button class="cface${o.ok?" ok":""}" style="order:${o.at||0}" data-act="vchoose" data-v="${i}" ${o.ok?"disabled":""}><img src="${ASSET}${o.face}_face.webp" alt=""><b>${esc(o.t)}</b><small>${o.ok?"Greeted":esc(o.sub||"")}</small></button>`; /* v1.91.566: a board of people to talk to */const t=typeof chxT==="function"?chxT(o):val(o.t),m0=t.match(/^(.*?)\s*\(([^()]*)\)\s*$/),m=m0&&m0[1].trim()?m0:null,act=m0&&!m0[1].trim();
      /* v1.91.567: somebody to send or go with = her face; something to do in town = a picture */
      if(o.fc)return `<button class="cface" data-act="vchoose" data-v="${i}"><img src="${faceSrc(o.fc,"happy",o.fl)}" alt=""><b>${esc(m?m[1]:t)}</b>${m?`<small>${esc(m[2])}</small>`:""}</button>`;
      if((o.pic||o.pim)&&typeof rtImg==="function")return `<button class="ctile${o.wd?" wd":""}${o.dn?" dn":""}${o.hot?" hot":""}" data-act="vchoose" data-v="${i}"${o.dn?" disabled":""}>${o.pim?`<img class="cpim" src="${o.pim}" alt="">`:rtImg(o.pic,2)}<span>${esc(m?m[1]:t)}${m?`<small>${esc(m[2])}</small>`:""}</span></button>`;
      return `<button data-act="vchoose" data-v="${i}" ${act?'class="cact"':""}>${esc(act?m0[2]:m?m[1]:t)}${m?`<small class="cfx">${esc(m[2])}</small>`:""}</button>`;}).join("")}</div>`:
     `${who?`<div class="who">${tag}<b>${who}</b></div>`:""}<div class="txt ${c.n==="nar"?"nar":""}">${esc(thLat(c.t||""))}</div>${typeof plGloss==="function"?plGloss(c):""}<div class="nextc">Tap to continue ▸</div>`}
   </div>${typeof opMust==="function"&&opMust()?"":`<button class="btn sm vskip" data-act="vskip">Skip scene</button>`}</div>`;}
function sceneSkip(){let g=0;if(UI.scene)UI.scene.skp=1;while(UI.scene&&g++<300){const s=UI.scene;if(s.cur&&s.cur.ask==="name"&&typeof ACT.vname==="function"){ACT.vname();continue;}if(s.cur&&s.cur.choice){render();return;}sceneNext();}} /* v1.91.408 (flow test): skip on the name box used to do nothing; it now keeps whatever is typed (or the default name, changeable in Settings) and carries on */ /* v1.90.15: skip fast-forwards to the next choice and stops there — it used to pick the first option for you (a skipped confession meant yes) */

// ---------- week-1 guide ----------
const TUTORIAL=()=>[
  {n:"coach",bg:"gym",t:`All right, ${G.player.name}, let me tell you what a camp owner does in a week`},
  {n:"coach",t:"One: in the 'Train' tab, pick Kati's program. Hard training gains more but tires fast. Over 65 fatigue, let her recover"},
  {n:"coach",t:"Two: the 'Fights' tab has offers. Kru puts a tag on each: the words say how strong she is, the colour says your chance. Green is winnable, yellow is a toss-up, red is risky. Stronger opponents pay more. To know her style in detail, watch her tape first"},
  {n:"coach",t:"Before a fight you pick the plan and tactics. Between rounds I'll report what happened, but the decisions are yours"},
  {n:"coach",t:"Three: the gold 'Choose camp activity' button under the camp picture, one per week. Some earn money, some cost money. Don't want to spend? Choose 'Camp day off'"},
  {n:"coach",t:"Four: the fighter cards below. Tap to see stats, skills and relationships. Use free time to take fighters out; bond gives them fighting heart"},
  {n:"coach",t:"Money comes from class students and fight purses. Early on, nobody knows our camp, so spend carefully. Grandpa's debt is still a hundred and twenty thousand"},
  {n:"coach",t:"When you're done, press 'End week' at the top right. I'll whisper tips at the top of the camp screen; if it bugs you, close it, or turn it off for good in Settings"},
  {n:"kati",f:"happy",l:"train",with:"coach",t:"That's the longest Coach Daeng has talked all year! I'm in your hands, boss!"}];
function tutorialHTML(){const T=G.tut||{};const items=[["train","Set training",T.train,"train"],["fights","See fight offers",T.fights,"fights"],["camp","pick camp activity",!!G.campUsed,"campacts"],["free","Take a fighter out",G.freeUsed,"people"]];
  const done=items.filter(i=>i[2]).length;
  return `<div class="tut">${items.map(([k,t,ok,go])=>`<button class="tutb ${ok?"ok":""}" data-act="tipact" data-k="${go==="campacts"?"campacts":"tab"}" data-v="${go}">${ok?"☑":"☐"} ${t}</button>`).join("")}</div>
   ${done===4?`<p class="meta">All done! Press 'End week'</p>`:""}`;}
/* v1.91.238 (Man): once the regional tour opens, the goal bar leads with the regional goal; the province league drops to a small second line */
function rgGoal(){const R=G&&G.region;if(!R||!R.champ||typeof RG_ORDER==="undefined"||typeof REGION==="undefined")return "";const F=R.final;
  if(F&&!F.won)return "🎯 Naka League 5-on-5 underground · win 3 of 5";
  if(F&&F.won)return "🎯 Naka League champions · keep the regional belts";
  const ch=RG_ORDER.filter(r=>R.champ[r]&&R.champ[r].state==="won").length,tot=RG_ORDER.reduce((n,r)=>n+RG[r].prov.length,0);
  const nx=RG_ORDER.find(r=>R.champ[r]&&(R.champ[r].state==="letter"||R.champ[r].state==="series"));
  if(ch===4)return "🎯 Champions of all four regions · hold the belts";
  return `🎯 Regional tour · belts ${REGION.beltTotal(G)}/${tot} · regional champs ${ch}/4${nx?` · next: challenge ${RG[nx].champ}`:""}`;}
/* v1.91.361 (Man, after playing Way of Xian's "What next" box): the weekly report's goal line names the nearest thing coming next week; the season goal stays on the home "goal" button */
function nextGoalText(){try{if(!G||G.ended)return goalText();const nw=G.week;
  if(typeof lean2==="function"&&lean2()&&(G.season||1)===1){if(nw<=10&&nextOpen(nw))return `🎯 Opens next week: ${nextOpen(nw)}`;}
  else if(G.gt&&(G.season||1)===1){if(nw===2)return "🎯 Next week: Kru Daeng shows you chats, hearts and days out with the girls";if(nw===3)return "🎯 Next week: you can give the girls gifts";if(nw===4)return "🎯 Next week: the fight news and Kru Daeng's tips open up";}
  const bk=(G.bookings||[]).filter(b=>b.week===nw&&G.F[b.a]&&G.F[b.a].camp==="player"&&G.F[b.b]);
  if(bk.length)return `🥊 Next week: ${G.F[bk[0].a].name} fights ${G.F[bk[0].b].name}${bk.length>1?` · plus ${bk.length-1} fights`:""}`;
  if(typeof HEART_SCENES!=="undefined"&&typeof heartLv==="function"){let best=null;
    for(const f of roster(G)){const S=HEART_SCENES[f.id];if(!S||!f.met||(typeof isAway==="function"&&isAway(G,f.id)))continue;const h=heartLv(f);if(h.max)continue;
      const L=h.lv+1;if(!S[L]||(G.seen||{})[`hs_${f.id}_${L}`]||(typeof heartCapLv==="function"&&L>heartCapLv(G)))continue;const left=h.need-h.into;if(left<=0)continue;
      const r=left/h.need;if(r<=.5&&(!best||r<best.r))best={f,L,r};}
    if(best)return `💗 Almost there: ${best.f.name} reaches ♥ Lv.${best.L} and unlocks a special scene`;}
  const st=stageOf(nw),cut=st==="local"?20:st==="district"?40:0;
  if(cut&&cut-nw>=0&&cut-nw<=3)return `⏳ The ${st==="local"?"subdistrict":"district"} cut: ${cut-nw+1} weeks left · ${goalText().replace(/^🎯 /,"")}`;
  return goalText();}catch(e){return goalText();}}
function goalText(){const st=stageOf(G.week),me=roster(G);const best=d=>{const rows=standings(G,d);const i=rows.findIndex(r=>r.f.camp==="player");return i<0?null:{i:i+1,f:rows[i].f};};
  const a=best("A");
  if(st==="local")return `🎯 Reach the subdistrict top 4 by week 20${a?` · now ${a.f.name} rank ${a.i}`:""}`; /* v1.91.477 (Man: "ท็อป 4 ตำบล…" was confusing) plain words */
  if(st==="district"){const inQ=[...G.qual.A,...G.qual.B].some(id=>G.F[id]&&G.F[id].camp==="player");return inQ?`🎯 Reach the district top 4 by week 40 to go to the province ${a?` · now ${a.f.name} rank ${a.i}`:""}`:"🎯 Missed the district round · build up for next year";}
  if(st==="final"&&G.week<=44&&[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].some(id=>G.F[id]&&G.F[id].camp==="player")&&!G.finalists.A.concat(G.finalists.B).some(id=>G.F[id]&&G.F[id].camp==="player"))return "🎯 Win the provincial semi-final, week 44";
  if(st==="final"){const inF=[...G.finalists.A,...G.finalists.B].some(id=>G.F[id]&&G.F[id].camp==="player");return inF?"🎯 Provincial final, week 49 (five rounds)":"🎯 Look after the camp until season's end";}
  return "Year end · preparing for next year";}

// ---------- events / extras ----------
/* v1.91.80 (Man): every 4th week Coach Daeng calls the manager over and points at one girl's weakest number —
   what it means, what it costs her in the ring, and which drill fixes it (the same girl/number is not repeated back to back) */
const CT_AX=[["Punch",a=>a.punch,"punch","Punches are the mid-range weapon; higher means more of them land. Low, and opponents can stand and trade with her comfortably."],
 ["Kick",a=>a.kick,"kick","Kicks score clean and control distance. Low, and anyone who stays long will out-point her all round."],
 ["Knee/Elbow",a=>(a.knee+a.elbow)/2,"knee","Knees and elbows are the inside weapons. Low, and the moment she's tied up in the clinch she's losing."],
 ["Guard",a=>(a.guard+a.counter)/2,"defense","Guard means block, then hit back. Low, and she gives away free points even when it doesn't hurt much."],
 ["Endurance",a=>(a.stamina+a.dur)/2,"cond","Endurance is stamina plus durability. Low, and she runs out of gas late and gets hurt by little shots."],
 ["Power",a=>a.power,"cond","Power is how heavy each weapon lands. Land it without weight and you'll never knock anyone out."]];
function coachTalkPick(G){let best=null;for(const f of roster(G)){if(typeof isAway==="function"&&isAway(G,f.id))continue;const v=CT_AX.map(([,g])=>g(f.a)),m=v.reduce((a,b)=>a+b,0)/v.length;
  v.forEach((x,i)=>{const d=m-x,k=f.id+":"+i;if(k!==G.coachTalkLast&&(!best||d>best.d))best={f,i,d,x,m};});}return best&&best.d>=0.5?best:null;} /* v1.91.166: no "0.0 below her average" talk when nobody has a weak spot */
/* v1.91.80 (Man): his talks vary — half the time a weak number, otherwise one girl's hidden power or one of her moves */
const CT_TRTIP={grit:"Train steadily, never let it slip. The bonus keeps stacking for fight day.",surge:"She improves fast in hard training blocks but tires more easily than others. Watch her fatigue.",
 flow:"The Control range or Counter trap plan suits her. Let the opponent throw a lot and miss",wits:"Low on health? Don't throw in the towel yet. That's exactly when she dodges best.",
 eye:"The Counter trap plan suits her best. Let the other girl come in first.",lib:"Watch the tape or counter-train before every fight you can. She gets more out of intel than anyone.",
 fury:"The more she's hit, the harder she hits back, but she has to take damage first. Long fights favour her.",rock:"Hard to score on. Good for fights where you have to stand and trade all round.",
 talent:"She trains up faster than others. Before a big fight, let her train full out.",tempo:"She reads timing well. If she's behind on points, she can always catch up."};
function coachTalkSteps(G){const r=mulberry32((gameWeek(G)*7919+(G.seed||1))>>>0)(),R=roster(G).filter(f=>!(typeof isAway==="function"&&isAway(G,f.id)));
  const intro=G=>`${ME(G)}, come here a sec. `,end=(f,lab,v)=>[{n:"me",mf:"normal",t:"Got it, Coach"},
    {choice:[{t:`${lab} of ${f.name}`,fx:()=>{try{ACT.fighter({id:f.id,v});}catch(e){}},then:[{n:"coach",t:"Look closely, then learn to use it."}]},{t:"I'll look into it later, Coach",nk:1,then:[{n:"coach",t:"Fine, but don't forget. Fights don't wait for anyone."}]}]}];
  if(r>=.5&&r<.75){const C=R.filter(f=>TRAITS[f.id]&&traitOf(f));if(C.length){const f=C[Math.floor(r*997)%C.length],T=TRAITS[f.id].find(t=>t.id===traitOf(f))||TRAITS[f.id][0],lv=traitLv(f),k=Math.round(traitK(f)*100);
    G.coachTalkLast="tr:"+f.id;
    return [{n:"coach",t:G=>`${intro(G)} I want to tell you about the hidden power of ${f.name}.`},{n:"coach",t:`"${T.name}" ${T.desc}`},
      {n:"coach",t:lv<3?`Right now it only works at ${k}% of that for now. Spend skill points to get it to Lv.3 first, then it's complete.`:`At Lv.${lv} works at ${k}% already. You can keep raising it, but it only boosts the hidden power, not the moves.`},
      ...(CT_TRTIP[T.id]?[{n:"coach",t:CT_TRTIP[T.id]}]:[]),...end(f,"See the hidden power","skill")];}}
  if(r>=.75){const C=R.map(f=>({f,ks:Object.keys(f.skills||{}).filter(k=>f.skills[k]>0&&skillDef(f.id,k))})).filter(x=>x.ks.length);if(C.length){const x=C[Math.floor(r*991)%C.length],f=x.f,id=x.ks[Math.floor(r*9973)%x.ks.length],d=skillDef(f.id,id);
    G.coachTalkLast="sk:"+f.id+":"+id;const eq=equipped(f).includes(id);
    return [{n:"coach",t:G=>`${intro(G)} The move "${d.name}" of ${f.name}, do you know how to use it?`},{n:"coach",t:d.desc},
      {n:"coach",t:d.passive?"This one is passive. It works without being equipped.":eq?"Already equipped. She can use it during a bout, so pick the moment well.":"Not equipped for fights yet. If it isn't equipped, she can't use it in a bout."},
      ...((f.sp||0)>=3?[{n:"coach",t:`${f.name} still has skill points left: ${f.sp} points. Don't just sit on them.`}]:[]),...end(f,"Go to skills","skill")];}}
  const P=coachTalkPick(G);if(!P)return [{n:"coach",t:"Everyone's training well lately. Nothing to worry about. Keep this rhythm."}];G.coachTalkLast=P.f.id+":"+P.i;
  const [n,,pr,why]=CT_AX[P.i],f=P.f,Pn=PRESETS[pr]?PRESETS[pr].name:"";
  return [{n:"coach",t:G=>`${ME(G)}, come here a sec. I've gone through this week's training log. I want to talk about ${f.name}`},
   {n:"coach",t:`${n} of ${f.name} is now ${P.x.toFixed(1)} is below her own average by ${P.d.toFixed(1)}`},
   {n:"coach",t:why},
   {n:"coach",t:`Try putting her on "${Pn}" for a couple of weeks and see if it goes up`},
   {n:"me",mf:P.d>2?"serious":"normal",t:`Got it, Coach. I'll see to it.`},
   {choice:[{t:`Set up training for ${f.name}`,fx:()=>{try{ACT.tab({v:"train"});}catch(e){}},then:[{n:"coach",t:"Good. Train the right thing and it'll come up."}]},
            {t:"I'll look into it later, Coach",nk:1,then:[{n:"coach",t:"Fine, but don't forget. Fights don't wait for anyone."}]}]}];}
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
    playScene([{n:"nar",t:"— Decisions to make —"},...d.steps],done,{bg:EV_BG[d.id]||(d.bg==="camp"?"gym":d.bg),look:d.look||"train"});return;}
  const chats=CHATTER.filter(c=>!G.seen[c.id]&&c.need(G));const haps=HAPPENINGS.filter(h=>!G.seen[h.id]);
  const chats2=chats.filter(c=>(!c.need2||c.need2(G))&&!awaySpeaks(G,c.steps)),haps2=haps.filter(h=>(!h.need||h.need(G))&&!awaySpeaks(G,h.steps));
  let pick=null;if(chats2.length&&rng()<.6)pick=chats2[Math.floor(rng()*chats2.length)];else if(haps2.length&&rng()<.7)pick=haps2[Math.floor(rng()*haps2.length)];
  if(!pick){done();return;}G.seen[pick.id]=true;playScene(pick.steps,done,{bg:EV_BG[pick.id]||(pick.bg==="camp"?"gym":pick.bg),look:pick.look||"train"});}
function afterWeekFlow(){playHonorQueue(afterWeekFlowMain);}
function afterWeekFlowMain(){if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);}}if(typeof mailWeekly==="function"&&!G.ended)mailWeekly(G);if(typeof chatWeekly==="function"&&!G.ended)chatWeekly(G);runEvents(played=>{const fin=()=>{if(G.ended){startEnding();return;}
    if(typeof cardCheck==="function"){const g2=cardCheck(G);if(g2.length)G.cardPend=(G.cardPend||[]).concat(g2);}relTierCheck();if(G.casual)G.newCerts=[];if((G.newCerts||[]).length){const n=G.newCerts.map(k=>CAMP_AWARDS[k]?CAMP_AWARDS[k].name:k);G.newCerts=[];setTimeout(()=>toast(`📜 Certificate received: ${n.join(", ")} · see them in the Trophy Room`),600);}if(typeof OUTFITS!=="undefined"){G.outSeen=G.outSeen||{};const nu=Object.keys(OUTFITS).filter(k=>k!=="base"&&k!=="heart"&&!G.outSeen[k]&&outfitOk(G,null,k));nu.forEach(k=>G.outSeen[k]=1);if(nu.length)setTimeout(()=>toast(`New outfit unlocked: ${nu.map(k=>OUTFITS[k].name).join(", ")} · change it in the fighter profile, "Outfit" tab`),400);}if(UI.relUp&&UI.relUp.length){const m=UI.relUp.length>1?UI.relUp.map(x=>x.split(" — ")[0]).join(" / "):UI.relUp[0];UI.relUp=[];setTimeout(()=>toast("♥ "+m),300);}
    if(G.levelUps&&G.levelUps.length){const ids=[...new Set(G.levelUps)];G.levelUps=[];AU.sfx("level");G.flags=G.flags||{};if((G.season||1)===1&&!G.flags.lvPop&&ids.some(id=>G.F[id]&&G.F[id].sp>0)){G.flags.lvPop=1;UI.modal={type:"levelup",ids};}else setTimeout(()=>toast(`LEVEL UP! ${ids.filter(id=>G.F[id]).map(id=>`${G.F[id].name} Lv.${G.F[id].lvl}`).join(" · ")}`),500);}if(!UI.modal&&(G.cardPend||[]).length&&(typeof featOn!=="function"||featOn("cards"))){AU.sfx&&AU.sfx("level");UI.modal={type:"cardnew"};}render();};
    const go=()=>coachBackScene(()=>staffBackScene(()=>sgCeleScene(()=>aftermathScene(()=>tiredScene(()=>rinScene(()=>contestScene(()=>regionScenes(()=>sportsDayYear(()=>waiKhruYear(()=>yearBonus(fin)))))))))));if(played)(typeof gnLate==="function"?gnLate(go):go());else weeklyExtra(go);});}
// v1.90 (hidden): regional chapter story beats that land at the end of a week (gala, contract…) — region.js loads on demand
function regionScenes(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */if(G.ended||!G.region||!regionOn()){done();return;}regionLoad().then(R=>{if(R.weekScene)R.weekScene(G,done);else done();},()=>done());}
/* v1.91.265 (Man): year-end bonus — the manager decides; the money goes into each girl's dream fund (no one asks for a raise) */
const YB_REACT={"kati": [null, "I can buy the Saturday kids two whole pads with this! Thank you, Manager!", "This much…? I'll get gloves for every kid, no more sharing pairs.", "M-Manager! That's way too much… I'll make the Saturday class the best in the district."], "mali": [null, "Straight into the khanom krok jar~ just a bit more and I get a new pan.", "Wow~ Mali can buy a big pan like the one Mom used to have!", "…Thank you. Mali's not crying~ just… a little dust in my eye."], "rin": [null, "Thank you. Into the study fund — right on my three-year plan.", "…This number moves my study plan up a full year. I won't forget it.", "Did I calculate this right…? Thank you, really. I'm bad at saying this."], "ploy": [null, "Thanks. It goes into the Korat kids' scholarship — maybe enough for one kid next year.", "That's a lot… I'll make part of it a scholarship for a Korat kid who wants to box.", "…You didn't have to give me this much. But thank you. Every baht will count."], "fah": [null, "I didn't want it! …but Grandma's roof does leak.", "Hmph, why so much… fine, I'll fix Grandma's porch.", "Y-you! …Grandma's going to be so happy. I'll tell her it's from you. I'm not touched!"]},YB_NONE={"kati": "It's fine. The camp spent a lot this year, I understand.", "mali": "No worries~ next year then.", "rin": "Understood. This year's budget really is tight.", "ploy": "Don't worry about me. The camp comes first.", "fah": "Hmph. Didn't want it anyway."},DREAM_SCENE={"kati": [["nar", "Saturday morning, the kids run in and stop dead: brand-new kids' gloves line the wall and red pads wait in every corner."], ["kati", "Everyone! No more sharing gloves from now on!"], ["kati", "…Manager, the kids say they'll bring their friends. Our class is going to be full."], ["nar", "Kati's Saturday kids' class draws more children."]], "mali": [["nar", "At the lane by the camp stands a little wooden stall with a hand-painted sign: \"Mali's Khanom Krok.\" Coconut scent fills the street."], ["mali", "Mali's first shop~ only Sunday evenings, but it's a real shop!"], ["mali", "The first tray's for you… Dad would've loved this smell."], ["nar", "Mali's khanom krok stall is open — a small income every week."]], "rin": [["nar", "A university letter sits on Rin's desk. She reads it three times before handing it to you."], ["rin", "I got into a part-time doctorate. The topic… analysing women's Muay Thai."], ["rin", "My first study will use our camp's data. …Thank you for believing in my numbers."], ["nar", "Rin now analyses opponents' tapes for free."]], "ploy": [["nar", "A letter in Ploy's mother's hand arrives with a flask of oolong tea and a photo of three Korat kids grinning in boxing gloves."], ["ploy", "The scholarship… three kids are training now. Mom says one has knees like mine at that age."], ["ploy", "I've carried things my whole life… today it feels like I put some of it down. Thank you."], ["nar", "Ploy's heart is lighter — the whole camp's morale rises every week."]], "fah": [["nar", "Grandma's wooden house by the Ping has a new roof and a steady porch. She waves from a new chair as you pull up."], ["fah", "I'm not showing off! …Grandma wanted to meet you, that's all."], ["fah", "If it thunders tonight… I won't be scared. This house doesn't leak anymore."], ["nar", "Fah's morale rises every week."]]};
const ybGirls=()=>Object.keys(DREAM).filter(id=>G.F[id]&&G.F[id].camp==="player");
function yearBonus(done){const S=G.season||1,L=ybGirls();if(G.casual||G.ended||G.week<50||(G.ybonus||{})[S]||!L.length){done();return;}
  UI.ybDone=done;UI.yb={};for(const id of L)UI.yb[id]=G.cash>bonusAmt(G,1)*L.length*2?1:0;UI.modal={type:"ybonus"};render();}
function ybonusHTML(){const L=ybGirls(),tot=L.reduce((n,id)=>n+bonusAmt(G,UI.yb[id]||0),0);
  return `<h2>Year-end bonus ${G.season||1}</h2><div class="ctip"><img src="${faceSrc("coach")}" alt=""><span>The girls worked hard this year. Give each of them whatever bonus you like. It won’t just sit in a pocket — each one is saving for a dream.</span></div>
   <div class="yblist">${L.map(id=>{const f=G.F[id],Dr=DREAM[id],have=(G.dream||{})[id]||0,done=dreamDone(G,id),pct=Math.min(100,Math.round(have/Dr.goal*100));
     return `<div class="ybrow"><img src="${faceSrc(id,"happy")}" alt=""><div class="ybinfo"><b>${esc(f.name)}</b><span class="meta">Dream: ${Dr.n}${done?" · achieved":""}</span>
      <div class="ybbar"><i style="width:${done?100:pct}%"></i></div><span class="meta">${done?"Goal reached · "+Dr.perk:`${fmt(have)} / ${fmt(Dr.goal)}`}</span>
      <div class="seg sm">${[0,1,2,3].map(i=>`<button aria-pressed="${(UI.yb[id]||0)===i}" data-act="ybset" data-id="${id}" data-v="${i}">${i?fmt(bonusAmt(G,i)):"None"}</button>`).join("")}</div></div></div>`;}).join("")}</div>
   <p class="center">Total <b class="goldt">${fmt(tot)}</b> · cash ${fmt(G.cash)}</p>
   <div class="mfoot"><button class="btn gold" data-act="ybgo" ${tot>G.cash?"disabled":""}>Give bonuses</button></div>`;}
function ybGo(){const L=ybGirls(),S=G.season||1,steps=[],dreamsNow=[];G.ybonus=G.ybonus||{};G.ybonus[S]=1;G.dream=G.dream||{};G.dreamDone=G.dreamDone||{};
  const tot=L.reduce((n,id)=>n+bonusAmt(G,UI.yb[id]||0),0);if(tot>G.cash)return;
  for(const id of L){const i=UI.yb[id]||0,amt=bonusAmt(G,i);if(i){G.cash-=amt;add(G,id,"bond",3);const f=G.F[id];f.morale=clamp(f.morale+[0,5,8,10][i],0,100); /* spec review: the same closeness whatever the amount — money never buys love */
      if(!G.dreamDone[id]){G.dream[id]=(G.dream[id]||0)+amt;if(G.dream[id]>=DREAM[id].goal){G.dreamDone[id]=S;dreamsNow.push(id);}}
      steps.push({n:id,f:i===3?"flustered":"happy",l:"casual",t:YB_REACT[id][i]});}
    else steps.push({n:id,f:"sad",l:"casual",t:YB_NONE[id]});}
  if(tot)G.log.push(`Year-end bonuses paid: ${fmt(tot)}`);
  for(const id of dreamsNow){steps.push({n:"nar",t:`— The dream of ${G.F[id].name}: ${DREAM[id].n} —`});for(const [n,t] of DREAM_SCENE[id])steps.push(n==="nar"?{n,t}:{n,f:"happy",l:"casual",t});}
  const done=UI.ybDone;UI.modal=null;UI.ybDone=null;save();playScene(steps,()=>{render();done&&done();});}
// v1.90: week 37 — the camp's annual wai kru; pick the offering, then watch the rite
function waiKhruYear(done){if(G&&G.casual){done();return;} /* v1.91.418 (Man): Story scenes stay out of Quick Mode */const S=G.season||1;if(G.ended||G.week<WAIKHRU_WEEK||G.week>48||(G.waikhru||{})[S]||!roster(G).length){done();return;}
  UI.wkDone=done;UI.modal={type:"waikhru",ph:"pick"};AU.startMusic&&AU.startMusic("waikhru");render();}
function waiKhruHTML(){const S=G.season||1,R=(G.waikhru||{})[S],first=!Object.keys(G.waikhru||{}).length;
  if(UI.modal.ph==="pick")return `<h2>Annual wai khru · Year ${S}</h2>
   <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span>${first?"Sirichai hasn't held a wai khru in ten years. This year I want the kids to pay respect to Grandpa Chai and all our teachers properly.":"Wai khru day again. Anyone new to the camp goes through khuen khru this year: I'll take them in as students."} How should we hold it?</span></div>
   <div class="wkset">${Object.entries(WAI_SET).map(([k,W])=>`<button class="wkopt" data-act="waipick" data-v="${k}" ${W.cost>0&&G.cash<W.cost?"disabled":""}><b>${W.n}</b><small>${W.d}</small><span class="meta">${W.cost?fmt(W.cost):"Free"} · Morale for everyone +${W.mor}${W.bless?` · Teacher's blessing ${W.bless} weeks (half the training injuries)`:""}${W.rep?" · Reputation +"+W.rep:""}</span></button>`).join("")}</div>`;
  if(!R)return ""; /* v1.91.595: the rite itself is played on its own stage (waigame.js); this page only stands behind it */
  return `<h2>Annual wai khru · Year ${S}</h2><p class="center">Everyone's morale +${R.mor}</p><div class="mfoot"><button class="btn primary" data-act="waidone">Continue</button></div>`;}
// v1.86: week 30 — the district chief judges the camp, then the results night at the district office
function contestScene(done){const S=G.season||1;if(G.casual||G.ended||G.week<CONTEST_WEEK||G.week>40||(G.contests||{})[S]){done();return;}
  /* v1.91.517 (Man: "it just pops up after the fight — the district chief should talk first, and it needs a cheeky tune") */
  AU.startMusic("contest");playScene(contestIntro(),()=>{runContest(G);save();UI.contestDone=()=>{AU.startMusic("hub");done();};UI.ctSkip=false;UI.ctT0=performance.now();UI.modal={type:"contest",ph:"walk"};AU.sfx&&AU.sfx("bell1");AU.startMusic("contest");render();},{bg:"camp",look:"casual"});}
function contestIntro(){const S=G.season||1,won=((G.contests||{})[S-1]||{}).rank===1,nai=t=>({n:"npc",who:"District Chief",img:"nai",t});
  return [{n:"nar",t:"Contest morning. The district pickup honks outside the gym, and Kru Daeng barely gets the broom out of sight"},
   nai(S===1?"Hello, Manager. Today is the Prettiest Gym contest, and I'm right on time":won?"Hello, defending champion. Your rivals have bought every flowerpot in the district this year":"Hello, Manager. It's contest day again, and I'm right on time"),
   nai(`This year's lucky color is ${yearColor(G).n}. I'm wearing socks to match, but that won't affect the score`),
   {n:"coach",t:"I swept this yard myself at five. Any leaf that falls after that belongs to the neighbors"},
   nai("I'll look at seven spots, ten points each. My assistant writes down everything, including the cat"),
   {choice:[{t:"Please, look around all you like",then:[nai("Then let's start with the entrance arch")]},{t:"Let me get the cat off the ring first",nk:1,then:[{n:"coach",t:"Leave it. That ring was the cat's bed before any of us came along"},nai("No points off for cats. Let's begin")]}]}];}
function contestHTML(){const S=G.season||1,R=(G.contests||{})[S];if(!R)return "";const yc=YEAR_COLORS.find(c=>c.k===R.color)||YEAR_COLORS[0],now=UI.ctSkip?" now":"";
  if(UI.modal.ph==="walk")return `<h2>Camp Beauty Contest, Year ${S}</h2><p class="meta">This year's lucky color <b style="color: ${yc.hex}">● ${yc.n}</b> · matching decorations +2</p>
    <div class="cfxwrap ctwrap" data-act="contestskip" role="button" aria-label="Skip scene"><canvas class="campcv" width="640" height="360" data-contest="walk"></canvas></div>
    <div class="ctscore">${R.areas.map((a,i)=>`<div class="ctrow${now}" style="--d:${CT_START+i*CT_STEP+CT_WALK+200}ms"><span>${esc(a.n)}<small>${esc(a.item)}${a.match?` · <b style="color:${yc.hex}">Year colour +2</b>`:""}</small></span><i class="ctbar"><i style="width:${a.score*10}%"></i></i><b>${a.score}/10</b></div>`).join("")}
     <div class="ctrow tot${now}" style="--d:${CT_START+R.areas.length*CT_STEP} ms"><span>Total</span><i></i><b>${R.total}/70</b></div></div>
    <div class="mfoot"><button class="btn primary" data-act="contestaward">Go to the results ▸</button></div>`;
  const ord=[2,1,0].filter(k=>R.field[k]),me=R.field.find(f=>f.me);
  return `<h2>Camp Beauty results, Year ${S}</h2><div class="cfxwrap ctwrap" data-act="contestskip" role="button" aria-label="Skip scene"><canvas class="campcv" width="640" height="360" data-contest="award"></canvas></div>
    <div class="ctscore">${ord.map((k,j)=>{const f=R.field[k];return `<div class="ctrow rk${k+1}${f.me?" me":""}${now}" style="--d:${[1600,4200,6800][j]}ms"><span>${["🥇","🥈","🥉"][k]} Place ${k+1} · ${esc(f.name)}</span><i></i><b>${f.score}/70</b></div>`;}).join("")}
     <div class="ctrow tot${now}" style="--d:7600ms"><span>${R.rank===1?"🏆 Sirichai Camp wins!":`Sirichai Camp placed ${R.rank} of ${R.field.length} camps`}<small>${R.prize?`Prize ${fmt(R.prize)} · `:""} Fame +${R.rep}${R.unlock?` · unlocked decoration "${esc(R.unlock)}"`:""}</small></span><i></i><b>${me?me.score:R.total}/70</b></div></div>
    <div class="mfoot"><button class="btn primary" data-act="contestdone">Continue ▸</button></div>`;}
// v1.15: a worn-out fighter asks for a rest week herself
function tiredScene(done){G.tiredAt=G.tiredAt||{};const f=roster(G).find(x=>!x.injury&&x.fatigue>=58&&x.plan.preset!=="rest"&&(G.tiredAt[x.id]??-9)<gameWeek(G)-3);if(!f||!coachOn()&&f.fatigue<70){done();return;}
  G.tiredAt[f.id]=gameWeek(G);const ask=vary("tired_"+f.id,({kati:["Coach… my legs feel so heavy. Can I rest for a week?","My run this morning was even slower than yesterday… can I rest a little?","My shoulders won't lift anymore, Coach… I can still go, but…"],mali:["Waah… Mali can't lift her kicks anymore. Let me sleep for a whole week~","Mali fell asleep twice while stretching… can I rest?","Mali's legs are wobbling like jelly~ can I sleep today?"],rin:["My morning heart rate is abnormally high… my body needs rest","My fatigue graph has shot past the red line. I need a week off","I made three typos in my spreadsheet this morning… my body is warning me"]})[f.id]||["Can I rest a little?"]);
  playScene([{n:f.id,f:"sad",l:"fight",t:ask},...(coachOn()?[{n:"coach",t:`Fatigue ${Math.round(f.fatigue)} already. Pushing on risks injury, Coach says recover this week`}]:[]),
    {choice:[{t:"Rest this week",fx:()=>{if(!trLocked(f))f.plan.preset="rest";f.morale=Math.min(100,f.morale+4);},then:[{n:f.id,f:"happy",l:"fight",t:{kati:"Thank you! Next week I'll be back at a hundred percent",mali:"Yay~ hugging Little Coach in bed all day!",rin:"Thank you. I'll use the rest day to review tapes"}[f.id]||"Thank you!"}]},
     {t:"Hang in there a bit longer, the fight is close",fx:()=>{f.morale=Math.max(0,f.morale-5);},then:[{n:f.id,f:"sad",l:"fight",t:{kati:"…Okay. I'll try",mali:"Waah… okay, but don't scold Mali if she's slow",rin:"…Understood. I'll note down why we're pushing through"}[f.id]||"…Okay."}]}]}],()=>{AU.startMusic("hub");save();done();},{bg:"gym",look:"fight"});}
function aftermathScene(done){if(G&&G.casual){done();return;} /* v1.91.418 (Man): Story scenes stay out of Quick Mode */const L=G.lastBig;if(!L||L.shown||L.absWeek==null||gameWeek(G)-L.absWeek>1){done();return;}L.shown=true;G.aftLast=gameWeek(G);const me=G.F[L.a];if(!me||me.camp!=="player"){done();return;}
  playScene(aftermathSteps(G,L),()=>{AU.startMusic("hub");save();done();},{bg:L.cup?"camp":"gym",look:L.cup?"casual":"train"});}
// v1.15: Kru Daeng comes back from his leave and checks on everyone
/* v1.91.269: short scenes — a coach back from a course, and a season goal reached */
const SG_SAY={kati:"It's all thanks to everyone in the camp. I just didn't give up.",mali:"Mali didn't do it alone~ everyone helped.",rin:"This year's numbers are the best since I started keeping them.",ploy:"Thanks, everyone. Next year we do it again.",fah:"Hmph, told you we could! …Thanks."};
function staffBackScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */const Q=(G.staffBackQ||[]).filter(k=>anyStaff(k));G.staffBackQ=[];if(!Q.length){done();return;}
  const st=[];for(const k of Q.slice(0,2)){const S=anyStaff(k),lv=staffLv(G,k);
    st.push({n:"nar",t:`${S.name} is back from the course with a grade ${lv} certificate`},{n:"coach",t:lv>=5?`A certified Muay Thai master! Our camp's never had one. Dinner's on me tonight.`:lv>=3?`With all that learning, show the kids tomorrow.`:`Welcome back. The camp was too quiet without you.`});}
  save();playScene(st,()=>{render();done();});}
function sgCeleScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */const g=typeof sgOf==="function"&&sgOf(G);if(!g||!g.done||g.cele){done();return;}g.cele=1;const S=SGOAL[g.k],w=g.who&&G.F[g.who];
  const lead=w||roster(G).find(f=>SG_SAY[f.id]);
  const st=[{n:"nar",t:g.k==="star"?`Sirichai closes early to celebrate ${w?w.name:"the camp's rising star"} — five levels in one year`:g.k==="belt"?"A new trophy stands in the middle of the camp, beside this year's two belts.":"The new camp shirts fill the shop window; the subdistrict's kids wear them all over the market."},
    {n:"coach",t:g.k==="star"?"Thirty years of teaching and I've seen few kids grow this fast.":g.k==="belt"?"Two belts in one year! Put it right here so the kids see it every morning.":"Our camp's name has gone further than I ever imagined."}];
  if(lead&&SG_SAY[lead.id])st.push({n:lead.id,f:"happy",l:"casual",t:SG_SAY[lead.id]});
  st.push({n:"nar",t:`Season goal reached: ${S.n} · ${S.r}`});save();playScene(st,()=>{render();done();});}
function coachBackScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */if(!G.coachAwayAbs||gameWeek(G)<G.coachAwayAbs||(G.flags&&G.flags.coachBack)){done();return;}G.flags=G.flags||{};G.flags.coachBack=true;const R=roster(G);const k=R[0];
  const tired=R.filter(f=>f.fatigue>=50).map(f=>f.name);
  playScene([{n:"nar",t:"Monday morning, an old motorbike pulls up at the camp gate"},{n:"coach",t:"I'm back! Two weeks away, the camp didn't fall apart, did it? Haha"},
    ...(k?[{n:k.id,f:"happy",l:"train",t:k.id==="kati"?"Coach Daeng! I missed you so much! Nobody yelled at us in the morning, it was so quiet":"Welcome back, Coach!"}]:[]),
    {n:"coach",t:tired.length?`Coach looks at ${tired.join(", ")} and says you're all too tired. This week Coach takes charge of the program`:"Everyone looks fit. The manager did a good job. Then back to full training!"},
    {n:"nar",t:"Coach's advice is available again"}],()=>{AU.startMusic("hub");save();done();},{bg:"gym",look:"train"});}
// v1.15: Rin drops by every 3 weeks with a plain-language briefing: next fight, training, money
function rinScene(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */const r=G.F.rin;if(!r||r.camp!=="player"||G.week%3!==0||G.rinSeen===G.week){done();return;}G.rinSeen=G.week;const R=roster(G);const W={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"};const L=[];
  const nb=G.bookings.filter(b=>G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week)[0];
  if(nb){const op=G.F[nb.b],me=G.F[nb.a];L.push(`Next fight: ${me.name} vs ${op.name} week ${nb.week}: she ${COUNTER_WHY[counterPreset(op)]}`);L.push([`Simple. Before fight day, train "${PRESETS[counterPreset(op)].name}", then switch to "Fight prep" in the fight week`,`Once scouted, training "${PRESETS[counterPreset(op)].name}" gives the counter bonus. Don't forget fight prep in the fight week`,`My formula: "${PRESETS[counterPreset(op)].name}" first, then "Fight prep" close to the fight`][Math.floor(G.week/3)%3]);}
  const tired=R.filter(f=>f.fatigue>=50);const w=R.map(f=>[f,RADAR_AX.map(([n,fn])=>[n,fn(f.a)]).sort((a,b)=>a[1]-b[1])[0]]).sort((a,b)=>a[1][1]-b[1][1])[0];
  // v1.22.1: rotate whose weakness Rin talks about, and how she says it
  const rf=R[Math.floor(G.week/3)%R.length],rw=RADAR_AX.map(([n,fn])=>[n,fn(rf.a)]).sort((a,b)=>a[1]-b[1]);const rpick=rw[Math.floor(G.week/6)%2]||rw[0];
  const RW=[`This time I'll talk about ${rf.name}. ${rpick[0]} is still her lowest stat. A little more training will show results`,`${rf.name} still leaves an opening in ${rpick[0]}. Opponents who read the game will target it`,`If I had to pick one thing to fix right now, I'd pick ${rpick[0]} of ${rf.name} It is`];
  L.push(tired.length?`${tired.map(f=>f.name).join(", ")} is over half fatigued. Give her a recovery week and she'll come back stronger`:RW[Math.floor(G.week/3)%RW.length]);
  const net=weeklyNet(G),wl=weeksLeft();
  L.push(net<0?`Money: we're losing ${fmt(-net)} per week. In about ${wl} weeks the money runs out. More fights or the special-class activity will help`:G.cash>40000?`Money: we have ${fmt(G.cash)} to spare. Try upgrading the camp or sending Coach Daeng to train. It pays off more than saving it`:`Money: we profit ${fmt(net)} per week. We're okay, but don't spend much yet`);
  G.rinNote={wk:G.week,steps:[{n:"rin",f:"happy",l:"casual",t:["Manager, I've summarized three weeks of data for you","This round's report. A three-minute read… if you read fast","Manager, new charts are in. It's short, I promise","I stayed up late making this table. …Not that I want praise","The last three weeks of data. One piece of good news, one thing to watch"][Math.floor(G.week/3)%5]},...L.map(t=>({n:"rin",f:"happy",l:"casual",t})),{n:"rin",f:"flustered",l:"casual",t:["…That's all. Use it if it helps","End of report. Questions welcome. …None is fine too","I've printed a summary on the board outside the gym","If we follow this, I estimate we'll definitely improve"][Math.floor(G.week/3)%4]}]};done();}

// ---------- week flow ----------
function endWeek(){if(UI.scene||UI.fight||UI.montage)return;AU.resume();UI.tipIdx=0;
  weekTrain(G);
  for(const b of G.bookings.filter(b=>b.week===G.week&&b.npc)){const F=quickFight(G.F[b.a],G.F[b.b],G.seed+G.week*97+b.id.length,b.rounds);finishBracket(G,b,F);applyResult(G,F,b);
    G.log.push(`${(b.title||(b.tierName||TIER[b.tier].name))} Div ${G.F[b.a].div}: ${G.F[b.a].name} ${F.result.win==="A"?"Win":"Loss"} ${G.F[b.b].name} (${F.result.type})`);}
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
      out.push({f,d,t:G.champ[d]===id?"Provincial champion":G.finalists[d].includes(id)?"Provincial runner-up":((G.semis||{})[d]||[]).includes(id)?"Provincial semifinal":"District round",c:G.champ[d]===id?"gold":G.finalists[d].includes(id)?"green":""});}}
  return out;}
/* v1.72: the public demo stops after year 1 until the player enters the code from the game's Discord. One code opens every slot on this device; saves already past year 1 stay open */
/* v1.90.1: community links in settings — event codes are handed out only in Discord */
const COMM={fb:"https://www.facebook.com/share/1TAk6M7Ahy/"};
function commHTML(){return `<div class="set comm"><span><b>Community</b><small>Update news, event codes, bug reports, chat with other players</small></span><span class="obtns"><a class="btn sm" href="${GATE.url}" target="_blank" rel="noopener">💬 Discord</a><a class="btn sm" href="${COMM.fb}" target="_blank" rel="noopener">📘 Facebook</a></span></div>`;}
const GATE={code:"U0lSSUNIQUky",url:"https://discord.gg/pgBG3cd9HD",key:"mtm-unlock"};
function gateOpen(){try{if(localStorage.getItem(GATE.key)==="1")return true;}catch(e){}return !!(G&&(G.unlocked||(G.season||1)>=2));}
/* v1.91.225 (Man): no more code wall — invite to Discord, but anyone can carry on to year 2 */
function gateHTML(){return `<section class="px card gate"><span class="pill gold">End of Chapter 1</span><h3>Thanks for playing this far!</h3>
  <p>Your save carries on into year 2 · chat with other players and get update news and event codes on the game's Discord</p>
  <div class="gatebtns"><a class="btn gatelink" href="${GATE.url}" target="_blank" rel="noopener">💬 Join the game's Discord</a><button class="btn primary big" data-act="gatefree">Continue to year 2 ▸</button></div></section>`;}
// v1.81.1: year 1 teases the next chapter, year 5 closes the main story (demo), later years are free mode
function endTeaserHTML(){const y=G.season||1;if(G.ended==="bankrupt"||G.casual)return "";
  if(y===5)return `<section class="px card teaser demo-done"><span class="pill gold">Main story complete</span><h3>Thank you for playing Muay Thai Moe!</h3>
    <p>The main story so far ends in year 5. From here on it's <b>free mode</b>: play on as long as you like. Rivals get stronger every year, and Pailin and Vector Gym come back to challenge you every year.</p>
    <p class="meta">Stay tuned for more. We plan to keep adding new story, characters and stages.</p></section>`;
  if(y>=6)return `<section class="px card teaser"><span class="pill red">Free mode</span><h3>Year ${y+1}: rivals train even harder</h3><p class="meta">New story chapters are in the works. This save will carry on when they arrive.</p></section>`;
  if(y===1)return `<section class="px card teaser"><span class="pill red">Next chapter · Year 2</span><h3>The road to the national stage</h3>
    <ul><li>Golden Tiger Gym brings in a trainer from Bangkok, and Fah won't be the same anymore</li><li>New fighters from the Tha Sao and Korat styles are looking for a camp</li><li>Grandpa Chai's debt still holds secrets Kati hasn't told</li></ul></section>`;
  return "";}
/* v1.91.271 (playtest): where this year's money went — so a big drop at year end isn't a mystery */
function yearMoneyHTML(){const S=G.season||1,H=(G.history||[]).filter(h=>(h.season||1)===S);if(H.length<4)return "";
  const sum=k=>H.reduce((n,h)=>n+(h[k]||0),0),op=H.reduce((n,h)=>n+Math.max(0,h.oth||0),0),om=H.reduce((n,h)=>n+Math.min(0,h.oth||0),0);
  const R=[["Tuition",sum("inc")],["Fight purses",sum("fight")],["Sponsors",sum("sponsor")],["Foreign students (net)",sum("frn")],["Other income (camp shop, events, prizes)",op],
    ["Wages (fighters, coaches, team)",-sum("wg")],["Camp upkeep",-sum("up")],["Debt payment",-sum("debt")],["One-off spending (building, hiring, bonuses, events)",om]].filter(r=>r[1]);
  const net=R.reduce((n,r)=>n+r[1],0);
  return `<section class="px card"><h3>This year's money</h3>${R.map(([t,v])=>`<div class="kv-row"><span>${t}</span><b class="num ${v<0?"redt":"goldt"}">${v<0?"−":"+"}${fmt(Math.abs(v))}</b></div>`).join("")}<div class="kv-row"><span><b>Whole year</b></span><b class="num ${net<0?"redt":"goldt"}">${net<0?"−":"+"}${fmt(Math.abs(net))}</b></div></section>`;}
function endingHTML(){const E=UI.ending,all=roster(G),res=seasonResult();
  return `<main class="endpage"><section class="px card end-hero"><img class="endlogo" src="${ASSET}logo.webp" alt="Muay Thai Moe">
    <span class="pill gold">${G.casual?"Quick Mode · The end":G.ended==="bankrupt"?"Camp closed":(G.season||1)>=2?`End of Year ${G.season}`:"End of Chapter 1 · Year 1"}</span><h1>${(G.season||1)>=2&&G.ended!=="bankrupt"?esc(E.title):`Ending: ${E.title}`}</h1>
    <p class="lead">${(G.season||1)>=2&&G.ended!=="bankrupt"?`Year ${G.season} is over. ${esc(G.player.name)} and Sirichai Camp carry on`:G.casual?`Thanks for playing <b>Muay Thai Moe</b>! One year: ${esc(G.player.name)} and ${esc(G.casual.camp||"")} — complete`:`Thank you for playing <b>Muay Thai Moe</b>! ${esc(G.player.name)} brought Sirichai Camp this far`}</p>${typeof canRewind==="function"&&canRewind()?`<div style="margin-top:14px;display:grid;justify-items:center;gap:6px"><button class="btn gold" data-act="rewind">Go back 4 weeks ▸</button><p class="meta center">Once per save · back to before the camp went under, to try again</p></div>`:""}</section>
   ${(()=>{const mv=tierMoves(G);if(!mv.length)return "";const mine=mv.filter(m=>m.f.camp==="player"),oth=mv.filter(m=>m.f.camp!=="player"&&m.up).slice(0,6);
     return `<section class="px card"><h3>Who moved up this year</h3>${mine.concat(oth).map(m=>`<div class="kv-row"><span>${faceImg(m.f,"sm")} ${esc(m.f.name)} · Div ${m.f.div}${m.f.camp==="player"?" · our camp ":""}</span><span>${tierIc(m.from)} ${m.from.n} <b class="${m.up?"goldt":"mutt"}">${m.up?"▲":"▼"}</b> ${tierChip(m.f,1)}</span></div>`).join("")}</section>`;})()}
   <section class="px card"><h3>This year's results</h3>${res.length?res.map(r=>`<div class="kv-row"><span>${faceImg(r.f,"sm")} ${esc(r.f.name)} · Div ${r.d}</span><span class="pill ${r.c}">${r.t}</span></div>`).join(""):"<p class=\"meta\">No fighter passed the subdistrict round this year</p>"}</section>
   <div class="grid g3"><section class="px card"><h3>Camp</h3>${G.casual?`<div class="kv-row"><span>Camp</span><b>${esc(G.casual.camp||"")}</b></div>`:`<div class="kv-row"><span>Camp level</span><b>Lv.${campLevel(G)} ${CAMP_LV_NAME[campLevel(G)]}</b></div>`}<div class="kv-row"><span>Cash</span><b class="num">${fmt(G.cash)}</b></div><div class="kv-row"><span>Remaining debt</span><b class="num">${fmt(G.debt)}</b></div>${G.casual?"":`<div class="kv-row"><span>Students</span><b class="num">${students(G)}</b></div>`}<div class="kv-row"><span>Fame</span><b class="num">${G.rep.toFixed(1)}</b></div></section>
   <section class="px card"><h3>Camp fighters</h3>${all.map(f=>`<div class="kv-row"><span>${esc(f.name)} Lv.${f.lvl}</span><span class="num">${rec(f)}</span></div>`).join("")}</section>
   <section class="px card"><h3>Relationships</h3>${CANON_IDS.map(id=>G.F[id]).filter(f=>f.met).map(f=>`<div class="kv-row"><span>${esc(f.name)}${relTag(G,f).replace(/^ · /," ")}</span>${hearts(f.bond,f)}</div>`).join("")}</section></div>
   ${yearMoneyHTML()}
   ${endTeaserHTML()}
   <p class="meta center">Seed ${esc(G.seedText||String(G.seed))} · Year ${G.season||1}</p>${!DEMO&&G.ended==="season"&&!gateOpen()&&!G.casual?gateHTML():""}<div class="center endbtns">${!DEMO&&G.ended==="season"&&gateOpen()&&!G.casual?`<button class="btn primary" data-act="newseason">Continue to Year ${(G.season||1)+1} ▸</button><p class="meta center">The camp, fighters and relationships all carry over · the rivals trained harder too</p>`:""}<button class="btn primary" data-act="replay">Play again</button><button class="btn" data-act="restart">Back to title</button></div></main>`;}

// ---------- FIGHT ----------
/* v1.91.535 (Man: long-time players skip the same lines before every rematch): the first meeting, semi-finals, finals, title and cup bouts play in full;
   a rematch keeps both choices (posture + cheer, same bonuses) and drops the lines in between */
const foeKey=b=>`${b.a}_${b.b}`;
function reFoe(b){if(!b||!G||!(G.flags&&G.flags.waiSeen)||waiBig(b)||BIGFIGHT(b)||["semi","final","cup","cupfin","tiger","tigerfin"].includes(b.tier))return false;
  const k=foeKey(b);return !!((G.faceoffLast&&G.faceoffLast[k])||(G.waiMet&&G.waiMet[k]));}
function fightFaceoff(b){const me=G.F[b.a],op=G.F[b.b],key=`${b.a}_${b.b}`,h=G.h2h&&G.h2h[op.id],s=G.faceoffStats&&G.faceoffStats[key],last=G.faceoffLast&&G.faceoffLast[key];
  const met=h&&(h.w+h.l+h.d)>0;
  const tally=s&&(s.w+s.l+s.d)>=2?` We've met ${s.w+s.l+s.d} times now: you've won ${s.w}, I've won ${s.l}${s.d?`, with ${s.d} draws`:""}`:"";
  const rival={ploy:"Let's see if you can read me this time",fah:"Come on! I've been waiting for this bout",kati:"I won't back down",mali:"I'll make this a beautiful fight~",rin:"I've studied the way you fight"};
  const opener=last?(last.win==="A"?"You beat me last time. I've trained to counter you":last.win==="B"?"I won last time, but you look different today":"We drew last time. Today there'll be a winner")+tally
    :s?`We've met ${s.w+s.l+s.d} times. You've won ${s.w}, I've won ${s.l}${s.d?`, with ${s.d} draws`:""}. Let's see what happens today`
    :met?"We've met before. Let's see who prepared better this time"
    :rival[op.id];
  const reply=last?(last.win==="A"?`I won last time, but I won't underestimate you today.`:last.win==="B"?`I lost last time. I'm here for a rematch.`:"Last time was a draw. Let's settle it today.")
    :({kati:"Sirichai Gym is back. I'll give this fight everything!",mali:"Sure~ Mali is ready!",rin:"I have the data in my head. Let's begin.",ploy:"I'll give my answer in the ring.",fah:"Good! I like someone who dares to fight."})[me.id]||"I'm ready. Let's begin.";
  return [...(reFoe(b)?[]:[{n:"nar",t:`${me.name} and ${op.name} meet in the middle of the ring before the piphat music begins`}]),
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
  phrom:{name:"Four-Faced Brahma",cat:"base",hint:"Bow to all four directions · calm mind, sharper in round one",acc:.02},
  hong:{name:"Soaring Swan",cat:"base",hint:"Graceful as a swan · morale +6",mor:6},
  phra:{name:"Rama Draws His Bow",cat:"base",hint:"Drawing the bow · aggressive first round",acc:.01},
  sotsoi:{name:"Sot Soi Mala (Threading the Garland)",cat:"base",hint:"Threading a garland for the teachers · morale +3 · slightly sharper in round 1",mor:3,acc:.01},
  thepnom:{name:"Thep Phanom (Angel's Salute)",cat:"base",hint:"Palms together, focused meditation · composure all fight",fmor:.01},
  /* signatures */
  pathom:{name:"Pathom (First Step)",own:"kati",hint:"First step, fists clenched · sharper in round 1 · morale +3",acc:.02,mor:3,nar:"Kati steps her right foot forward, bends the knee and clenches both fists, eyes on her opponent as if the bell already rang."},
  nokyung:{name:"Nok Yung Ram Phaen (Peacock Fans Its Tail)",own:"mali",hint:"Fanning the tail for the whole arena · morale +8",mor:8,nar:"Mali spins into the peacock fan, footwork so fluid the crowd claps along."},
  dudat:{name:"Du Datsakon (Eyeing the Foe)",own:"rin",hint:"Stare down the opponent · read her plan · slightly sharper in round 1",acc:.01,scout:1,nar:"Rin holds the Du Datsakon pose, eyes tracking every twitch of her opponent, then gives herself a small nod."},
  thepnom2:{name:"Korat Thep Phanom",own:"ploy",hint:"Slow and heavy · calm all fight (more than plain Thep Phanom)",fmor:.02,nar:"Ploy holds her palms together a long while; every move slow and heavy until the whole arena falls quiet."},
  phayak:{name:"Phayak Dom Kwang (Tiger Stalks the Deer)",own:"fah",hint:"The tiger stalks its prey · much sharper in round 1",acc:.03,nar:"Fah crouches low and prowls the ring like a tiger stalking a deer, the tattoo on her right arm turned straight at her opponent."},
  yokkom:{name:"Jade Hides Its Edge (Yok Son Khom)",own:"prod_B",hint:"Grandmother's posture · still as jade · sharper in round one · composure",acc:.02,fmor:.01,nar:"Baiyok dances slowly, the way her grandmother taught her as a child. Not one showy move, only a stillness the opponent can't read."},
  pakchong:{name:"Pak Chong Wind (Pak Chong Rap Lom)",own:"pailin",hint:"Eyes closed, counting seconds · reads the opponent's plan · morale +3",mor:3,scout:1,nar:"Pailin stands still in the middle of the ring, eyes closed, counting seconds. Her father's watch on her wrist still runs two minutes slow. Then she opens her eyes with the whole plan in her head."},
  /* the old schools */
  truatlom:{name:"Checking the Wind (Truat Lom)",cat:"trad",sch:"chaiya",hint:"Checks each breath in and out, meditates · composure all fight",fmor:.01,nar:"She sits still in the middle of the ring, eyes closed, checking each slow breath in and out the Chaiya way. The crowd seems to grow quieter on its own."},
  yangsam:{name:"Three-Step Walk",cat:"trad",sch:"chaiya",hint:"Surveys the ring and the opponent · reads the opponent's plan",scout:1,nar:"She walks the Three-Step Stride around the ring, pausing on each step to watch her opponent, as if measuring the distance in advance."},
  suelak:{name:"Tiger Drags Its Tail",cat:"trad",sch:"chaiya",hint:"Stalks to intimidate · sharper in round one",acc:.02,nar:"She crouches low and drags her feet slowly across the canvas like a tiger trailing its tail, eyes never leaving her opponent."},
  labhok:{name:"Sharpening the Spear (Lap Hok Mokkhasak)",cat:"trad",sch:"lopburi",hint:"Sharpens her weapons before battle · sharper in round one · morale +2",acc:.015,mor:2,nar:"She sharpens the Mokkhasak spear: one hand runs along the other arm like honing a blade before battle."},
  narai:{name:"Narai Hurls the Discus (Narai Khwang Chak)",cat:"trad",sch:"lopburi",hint:"Intimidates · sharper in round one · composure",acc:.01,fmor:.005,nar:"She circles her wrist and flings it out like Narai hurling his discus at the opponent's corner. That side of the crowd roars."},
  saonoi:{name:"Maiden Powdering (Sao Noi Pra Paeng)",cat:"trad",sch:"lopburi",hint:"Graceful, strong arms · morale +5",mor:5,nar:"She dances the Maiden Powdering, hands brushing both cheeks so gracefully the crowd smiles, yet her arms stay firm on every beat."},
  thawaibang:{name:"Royal Salute (Thawai Bangkhom)",cat:"trad",sch:"lopburi",hint:"Pays respect to the King · composure all fight · morale +2",fmor:.01,mor:2,nar:"She bows in royal salute three times, humbly, every beat slow and deliberate. The crowd falls silent in respect."},
  thawaimat:{name:"Offering the Fists (Thawai Mat Khru)",cat:"trad",sch:"lopburi",hint:"Honours the Triple Gem and parents · composure all fight",fmor:.015,nar:"She raises her fists above her head three times, offering them to her teachers, her parents and the Triple Gem."},
  khumchoeng:{name:"Teacher's Guard (Khum Choeng Khru)",cat:"trad",sch:"lopburi",hint:"Stalks and watches the opponent · sharper in round one",acc:.015,nar:"Guard up, she stalks the ring as her teacher taught, pausing one beat to stare each time she passes her opponent's corner."},
  taimek:{name:"Climbing the Clouds (Tai Mek)",cat:"trad",sch:"thasao",hint:"Remembers Kru Mek, trains the legs · morale +4",mor:4,nar:"She lifts each foot high as if climbing the clouds, remembering Kru Mek of Tha Sao boxing. Her legs never waver."},
  songmek:{name:"Watching the Clouds (Song Mek)",cat:"trad",sch:"thasao",hint:"Remembers Kru Mek · sharper in round one",acc:.015,nar:"Hand shading her brow, she looks to the sky as if searching for Kru Mek in the clouds, then brings her gaze down to her opponent."},
  krobmek:{name:"Gathering the Clouds (Kop Mek)",cat:"trad",sch:"thasao",hint:"Asks Mother Earth's pardon for using the ground · composure all fight",fmor:.01,nar:"She bends to scoop the canvas and raises it above her head, asking Mother Earth's pardon the Tha Sao way."},
  thaksin:{name:"Clockwise Walk (Doen Thaksinawat)",cat:"trad",sch:"korat",hint:"Walks clockwise for good fortune and focus · composure · morale +2",fmor:.005,mor:2,nar:"She walks slowly clockwise around the ring the Korat way, every step steady as circling a temple hall."},
  krobthorani:{name:"Honouring Mother Earth (Kop Phra Mae Thorani)",cat:"trad",sch:"korat",hint:"Asks Mother Earth's pardon for using the ground · composure all fight",fmor:.015,nar:"She kneels and gathers the canvas humbly in both hands, asking Mother Earth's pardon the Korat way."},
  /* one adapted posture in each of the other provinces — the local kru's own (not an old-school form) */
  p_chiangrai:{name:"Mae Salong Mist",cat:"prov",prov:"chiangrai",hint:"Still as mountain mist · composure all fight",fmor:.01,nar:"She lifts her arms slowly like mist rising from the tea fields, then lowers them until perfectly still."},
  p_nan:{name:"Whisper of Love",cat:"prov",prov:"nan",hint:"From the Whispering Lovers mural · morale +5",mor:5,nar:"She leans her face toward the corner post like the Whispering Lovers mural at Wat Phumin. The whole crowd laughs."},
  p_lampang:{name:"Carriage Horse Trot",cat:"prov",prov:"lampang",hint:"Stamps to a hoof beat · sharper in round one",acc:.015,nar:"She stamps in rhythm like the hooves of Lampang's horse carriages, clip-clop, clip-clop, around the ring."},
  p_chiangmai:{name:"Yi Peng Lantern",cat:"prov",prov:"chiangmai",hint:"Sends a lantern to the sky · morale +4",mor:4,nar:"She cups her hands as if holding a Yi Peng lantern and slowly sends it skyward, eyes following to the end of her reach."},
  p_udon:{name:"Red Lotus of Nong Han",cat:"prov",prov:"udon",hint:"Hands open like a lotus · composure all fight",fmor:.01,nar:"She folds both hands into buds and opens them slowly, like red lotuses opening to the morning sun on the Red Lotus Sea."},
  p_khonkaen:{name:"Phu Wiang Dinosaur",cat:"prov",prov:"khonkaen",hint:"Stomps like a dinosaur · morale +5",mor:5,nar:"Heavy steps, hands curled into claws. The kids in the front row all shout \"Dinosaur!\""},
  p_buriram:{name:"Stone Temple Takes the Light",cat:"prov",prov:"buriram",hint:"Stands like a stone temple taking the light through its gates · sharper in round one",acc:.015,nar:"She stands still, arms framing a doorway like sunlight passing through Phanom Rung's gates, then steps slowly through."},
  p_ubon:{name:"Lent Candle Lights the Way",cat:"prov",prov:"ubon",hint:"Carries the candle to light the way · composure all fight",fmor:.01,nar:"She cups her hands as if holding a great Buddhist Lent candle and walks slowly, calmly around the ring."},
  p_suphan:{name:"Khun Phaen's Sword",cat:"prov",prov:"suphan",hint:"Proud as Khun Phaen · sharper in round one",acc:.015,nar:"She stands proud, one hand on an imaginary sword hilt, the other pointing at her opponent, like Khun Phaen of Suphan's sung tale."},
  p_phetchaburi:{name:"Sugar Palm to the Sky",cat:"prov",prov:"phetchaburi",hint:"Stands tall as a sugar palm · morale +4",mor:4,nar:"She stretches her arms straight up and stands tall and still like a sugar palm in the Phetchaburi fields."},
  p_chanthaburi:{name:"Cutting the Gem",cat:"prov",prov:"chanthaburi",hint:"Turns her wrist like cutting a gem, studies every facet · reads the opponent's plan",scout:1,nar:"She turns her wrist slowly as if checking a gem under the light, eyes studying every facet of her opponent."},
  p_ayutthaya:{name:"Old Capital Paddle",cat:"prov",prov:"ayutthaya",hint:"Paddles around the ring, old-capital style · morale +3 · composure",mor:3,fmor:.005,nar:"She paddles around the ring in rhythm, like the boats that row around the old capital's island."},
  p_chumphon:{name:"Gull Skims the Waves",cat:"prov",prov:"chumphon",hint:"Arms wide, swooping low · sharper in round one",acc:.015,nar:"Arms wide, she swoops low along the ropes like a gull skimming the waves at the Chumphon river mouth."},
  p_nakhonsi:{name:"Shadow Puppet Takes the Stage",cat:"prov",prov:"nakhonsi",hint:"Jointed shadow-puppet arms · morale +5",mor:5,nar:"Her arms move in jointed beats like a shadow-puppet figure taking the stage. Her shadow on the canvas follows and the crowd claps."},
  p_songkhla:{name:"Samila Mermaid",cat:"prov",prov:"songkhla",hint:"Sits combing like the mermaid · composure all fight",fmor:.01,nar:"She sits mid-ring and slowly combs her hair like the mermaid statue at Laem Samila, then rises with confidence."},
  p_phuket:{name:"Andaman Wave",cat:"prov",prov:"phuket",hint:"Sways with the waves · morale +3 · a little sharper in round one",mor:3,acc:.01,nar:"She sways slowly to the pipe like Andaman waves rolling to shore."},
  /* secrets */
  s_tani:{name:"Tani Strews Banana Leaves",cat:"secret",hint:"Taught by the ghost of the banana grove · composure · morale +3",fmor:.01,mor:3,clue:"The ghost under the banana grove knows a posture the living don't… for one who is merit-bound to her",nar:"She scatters her hands as if strewing banana leaves on the canvas. A cool breeze crosses the corner, though no fan is on."},
  s_morphi:{name:"Brushing Off the Curse",cat:"secret",hint:"Mor Phi Plian's posture · composure all fight · morale +2",fmor:.01,mor:2,clue:"Beat the shaman three times and he may share his craft",nar:"She sweeps her hands around herself three times as if brushing off a curse. The front row ducks."},
  s_luangpho:{name:"Five-Point Prostration (Krap Benchangkhapradit)",cat:"secret",trad:1,hint:"A five-point bow to the Triple Gem, parents and teachers · composure all fight",fmor:.015,clue:"The abbot under the bodhi tree teaches the oldest posture of all, to those who often help at the temple",nar:"The five-point prostration: forehead, palms and knees to the floor together, slowly, three times."},
  s_daeng:{name:"Daeng Misses His Cue",cat:"secret",hint:"Kru Daeng's comic posture · morale +6",mor:6,clue:"Kru Daeng has a posture of his own, but only shows it to a camp that's been together long enough",nar:"She dances Kru Daeng's own posture, walks to the wrong corner once and hurries back. The crowd laughs and her nerves are gone."},
  s_kati:{name:"Grandpa Chai's First Fist",cat:"secret",hint:"Grandpa Chai's own posture · sharper in round one · morale +2",acc:.02,mor:2,clue:"Grandpa Chai's granddaughter still remembers every beat of his dance… close enough, and she might teach it",nar:"Right fist to the forehead, then one point to the sky, the way Grandpa Chai, the camp's first owner, always did."},
  s_banana:{name:"Golden Banana Fritters",cat:"secret",hint:"Taught by the banana-fritter vendor · morale +4",mor:4,clue:"The morning-market vendor by the temple has a posture of her own… if you once paid someone's banana bill",nar:"She flips an imaginary wok back and forth like frying bananas golden. Fans of that stall shout their fritter orders."}};
const RAM_PX=pxIcon(["..kkkkkkkk..",".kbbbbbbbbk.","kbwwwwwwwwk.",".kwllllllwk.",".kwwwwwwwwk.",".kwlllllwwk.",".kwwwwwwwwk.",".kwllllllwk.",".kwwwwwwwwk.","kbbbbbbbbbk.",".kkkkkkkkkk."],{k:"#1b1530",w:"#fff4d6",l:"#8f86b0",b:"#c8283c"});
const RAM_PROVN={chiangrai:"Chiang Rai",nan:"Nan",uttaradit:"Uttaradit",lampang:"Lampang",chiangmai:"Chiang Mai",udon:"Udon Thani",khonkaen:"Khon Kaen",buriram:"Buriram",ubon:"Ubon Ratchathani",korat:"Nakhon Ratchasima",
  lopburi:"Lopburi",suphan:"Suphan Buri",phetchaburi:"Phetchaburi",chanthaburi:"Chanthaburi",ayutthaya:"Ayutthaya",chumphon:"Chumphon",surat:"Surat Thani",nakhonsi:"Nakhon Si Thammarat",songkhla:"Songkhla",phuket:"Phuket"};
const RAM_SCH={chaiya:{name:"Chaiya style",dest:"surat",champ:"chaba",kru:"Chaiya master"},lopburi:{name:"Lopburi style",dest:"lopburi",champ:"alicia",kru:"Lopburi master"},
  thasao:{name:"Tha Sao style",dest:"uttaradit",champ:"baibua",kru:"Tha Sao master"},korat:{name:"Korat style",dest:"korat",champ:"tabtim",kru:"Korat master"}};
const RAM_CAMP={oi:{who:"Kru Oi",role:"Kids’ wai khru dance teacher",list:["saonoi","thawaibang"],ok:G=>(G.kids||[]).includes("oi")},
  yai:{who:"Khru Yai",role:"Inside coach",list:["thawaimat","khumchoeng"],ok:G=>(G.staff||[]).includes("yai")}};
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
function ramProg(f,k){const R=RAM[k];if(!R)return null;if(R.own)return R.own===f.id?{t:`Closeness ${RAM_SIG_BOND}`,n:f.ramSigKeep?RAM_SIG_BOND:(f.bond||0),need:RAM_SIG_BOND}:null;return ramHas(G,k)?{n:1,need:1}:{n:0,need:1,t:ramWhere(k)};}
function ramKnown(f){return Object.keys(RAM).filter(k=>{const R=RAM[k];return R.own?R.own===f.id&&ramSigOK(f):ramHas(G,k);});}
function ramEquip(f){const kn=ramKnown(f);let eq=(f.ramEq||[]).filter(k=>kn.includes(k));if(!eq.length){const sig=kn.find(k=>RAM[k].own);eq=[...(sig?[sig]:[]),...kn.filter(k=>!RAM[k].own)].slice(0,3);}return eq.slice(0,3);}
function ramChoices(me){ramBook(G);return ramEquip(me);}
/* where a posture is learned — shown on locked postures in the book */
function ramWhere(k){const R=RAM[k];if(!R)return "";
  for(const c in RAM_CAMP)if(RAM_CAMP[c].list.includes(k))return `${RAM_CAMP[c].who} (${RAM_CAMP[c].role}) teaches it at camp · camp activity “Wai khru practice”`;
  if(k==="sotsoi")return "When any fighter in the camp has fought 5 bouts";if(k==="thepnom")return "When any fighter in the camp reaches level 10";
  if(R.sch){const S=RAM_SCH[R.sch],D={name:RAM_PROVN[S.dest]};
    const ch={chaba:"Chaba",alicia:"Alicia",baibua:"Baibua",tabtim:"Tabtim"}[S.champ];return `${S.name} · win a bout in ${D.name}, then ask to learn it at the hotel that night, or have ${ch} teach it once she joins the camp`;}
  if(R.prov){const n=RAM_PROVN[R.prov]||R.prov;return `Adapted posture of the kru of ${n} · win a bout in ${n}, then ask to learn it at the hotel that night`;}
  if(R.cat==="secret")return R.clue;return "";}
/* the camp learns k. who: who taught (for the log). quiet: no toast */
function ramLearn(G,k,who,quiet){const B=G.ramBook=G.ramBook||{};if(!RAM[k]||B[k])return false;B[k]=gameWeek(G);(G.ramNew=G.ramNew||{})[k]=1;G.log=G.log||[];
  G.log.push(`The camp learned a new wai khru posture: ${RAM[k].name}${who?` · ${who} taught`:""} · any fighter can carry it, fighter page, Skills tab`);if(!quiet){try{toast(`New posture: ${RAM[k].name}`);}catch(e){}}return true;}
function ramNewCheck(f){ramBook(G);}
/* a school's next posture (in order), or null */
const ramSchNext=(G,sch)=>RAM_SCHOOL_LIST(sch).find(k=>!ramHas(G,k))||null;
/* camp teachers: who can teach this week, and what */
const RAM_GAP=4;
function ramTeachers(G){ramBook(G);const out=[],T=G.ramTeachAbs||{},now=gameWeek(G);
  for(const c in RAM_CAMP){const C=RAM_CAMP[c];if(!C.ok(G))continue;const k=C.list.find(x=>!ramHas(G,x));if(!k)continue;out.push({id:c,who:C.who,k,wait:Math.max(0,RAM_GAP-(now-(T[c]??-99)))});}
  for(const s in RAM_SCH){const S=RAM_SCH[s],f=G.F[S.champ];if(!f||f.camp!=="player")continue;const k=ramSchNext(G,s);if(!k)continue;out.push({id:S.champ,who:f.name,k,wait:Math.max(0,RAM_GAP-(now-(T[S.champ]??-99)))});}
  return out;}
function ramTeachLock(G){const L=ramTeachers(G);if(!L.length)return "No teacher has a new posture yet";if(!L.some(t=>!t.wait))return `A teacher can teach again in ${Math.min(...L.map(t=>t.wait))} weeks`;return "";}
/* the teaching scene for a camp teacher */
const RAM_TEACH_LINE={oi:["Kru Oi claps twice. Every kid from the Saturday class is sitting at the edge of the ring to watch.","Kru Oi dances it slowly once. \"It isn't only about looking pretty. Your arms have to be strong too.\""],
  yai:["Kru Yai sets a hot glass of tea on the corner post. \"My old teacher taught me this. I'll pass it on once. Watch closely.\"","Kru Yai dances it once through without a word, then nods for everyone to follow."],
  chaba:["Chaba lines everyone up in the training yard. \"…My home's posture. Chaiya.\"","Chaba teaches in very few words, but whoever misses a beat gets her arm quietly set right until it's correct."],
  alicia:["Alicia plays pi chawa music from her phone. \"OK everyone, Lopburi style. One, two, three.\"","Alicia hits every beat, then turns to them. \"A little slower… yes, like that. Perfect.\""],
  baibua:["Baibua dances it slowly, Lanna style. \"Kru Mek's posture. Tha Sao.\"","Baibua says little, but dances it again and again until everyone has it, without a word of complaint."],
  tabtim:["Tabtim claps everyone over. \"Come on, come on! Korat style, from back home!\"","Tabtim dances full throttle, legs so high Kru Daeng has to step back. \"Doesn't have to be this high, ha ha!\""]};
function ramTeachSteps(t){const R=RAM[t.k],L=RAM_TEACH_LINE[t.id]||[`${t.who} teaches the camp a new posture`];
  const sp=G.F[t.id]&&G.F[t.id].camp==="player"?{n:t.id,f:"happy",l:RAM_SCH[Object.keys(RAM_SCH).find(x=>RAM_SCH[x].champ===t.id)]?"fight":"train"}:{n:"npc",who:t.who};
  return [{n:"nar",t:`Today ${t.who} comes to teach the whole camp a wai khru posture`},{...sp,t:L[0]},{n:"nar",t:L[1]||L[0]},{n:"nar",t:`${R.name} — ${R.nar||R.hint}`},{n:"nar",t:`New posture for the camp: ${R.name} · written into the camp's posture book`}];}
function ramTeachDo(G){const t=ramTeachers(G).find(x=>!x.wait);if(!t)return null;(G.ramTeachAbs=G.ramTeachAbs||{})[t.id]=gameWeek(G);ramLearn(G,t.k,t.who,1);
  for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+2);return t;}
/* the hotel night: a local kru, once the camp has won a bout in this province on this trip */
function ramLocalOffer(G,dest){const k=Object.keys(RAM).find(x=>RAM[x].prov===dest&&!ramHas(G,x));if(k)return {k,kru:`the local kru of ${RAM_PROVN[dest]||""}`,prov:1};
  for(const s in RAM_SCH)if(RAM_SCH[s].dest===dest){const n=ramSchNext(G,s);if(n)return {k:n,kru:RAM_SCH[s].kru,sch:s};}return null;}
function ramLocalSteps(G,dest,O,girls){const R=RAM[O.k],D={name:RAM_PROVN[dest]||""},kati=O.sch==="thasao"&&girls.some(g=>g.id==="kati");
  return [{n:"nar",t:`That night the whole camp goes to an old boxing gym in ${D.name} ${O.kru} is waiting at the edge of the ring`},
    {n:"npc",who:O.kru,t:O.prov?`I watched yesterday's fight… this camp has heart. Take one of my town's postures with you.`:`I've seen what you can do. I'll teach you. This posture has belonged to ${RAM_SCH[O.sch].name} since the old days`},
    ...(kati?[{n:"kati",f:"happy",l:"casual",t:"That's my own school's posture! Kru, may I dance it alongside you?"},{n:"nar",t:"Kati follows the kru from the very first try. The Tha Sao kru laughs out loud. \"A true Tha Sao pupil.\""}]:[]),
    {n:"nar",t:`${R.name} — ${R.nar||R.hint}`},
    {n:"nar",t:O.prov?`${O.kru} smiles. "I made this one up myself. It's no ancient form, but folk here will know it when they see it."`:`${O.kru} ties a sacred thread on everyone's wrist. "Dance it the way your teacher taught you."`},
    {inject:G2=>{ramLearn(G2,O.k,O.kru,1);return [{n:"nar",t:`New posture for the camp: ${R.name} · written into the camp's posture book`}];}}];}
const RAM_CAT=[["base","Basic postures"],["trad","Traditional school postures"],["prov","Adapted provincial postures"],["secret","Secret postures"]];
function ramCardHTML(f){ramBook(G);const eq=ramEquip(f),kn=ramKnown(f),nw=G.ramNew||{};
  const sig=Object.keys(RAM).find(k=>RAM[k].own===f.id);
  const chip=k=>{const R=RAM[k],on=eq.includes(k);return `<button class="ramc ${on?"on":""}" data-act="ramq" data-id="${f.id}" data-v="${k}">${nw[k]?'<i class="tdot2 rmn"></i>':""}<b>${R.own?"★ ":""}${on?"✓ ":""}${R.name}</b><span class="meta">${R.hint}</span></button>`;};
  const learned=kn.filter(k=>!eq.includes(k));
  const allN=Object.keys(RAM).filter(k=>!RAM[k].own).length,hasN=Object.keys(RAM).filter(k=>!RAM[k].own&&ramHas(G,k)).length;
  return `<section class="ramcard"><div class="ramh"><b>Wai khru postures</b><span class="meta">Carried ${eq.length}/3 · tap to swap · camp book ${hasN}/${allN}</span></div>
    <div class="ramsec">Carried into the ring</div><div class="ramgrid on">${eq.map(chip).join("")}</div>
    ${learned.length?`<div class="ramsec">The camp also knows</div><div class="ramgrid">${learned.map(chip).join("")}</div>`:""}
    ${sig&&!kn.includes(sig)?`<div class="ramsec">Signature posture</div><div class="ramgrid"><div class="ramc lock"><b>★ ${RAM[sig].name}</b><span class="meta">${RAM[sig].hint}</span><span class="meta ramp">Closeness ${RAM_SIG_BOND} · ${Math.min(f.bond||0,RAM_SIG_BOND)}/${RAM_SIG_BOND}</span></div></div>`:""}
    <button class="btn sm ramopen" data-act="rambook"><span class="rampx">${RAM_PX}</span>Open the camp's posture book · ${hasN}/${allN}</button></section>`;}
function ramBookHTML(){ramBook(G);const nw=G.ramNew||{};let h="";const keys=Object.keys(RAM).filter(k=>!RAM[k].own);
  for(const [c,t] of RAM_CAT){const L=keys.filter(k=>(RAM[k].cat||"base")===c);if(!L.length)continue;const got=L.filter(k=>ramHas(G,k)).length;
    h+=`<h3 class="ramsec">${t} <span class="meta">${got}/${L.length}</span></h3><div class="ramgrid">${L.map(k=>{const R=RAM[k],has=ramHas(G,k);
      const tag=R.sch?RAM_SCH[R.sch].name:R.prov?"Adapted":R.cat==="secret"?(R.trad?"Traditional":"Adapted"):"";
      if(!has&&R.cat==="secret")return `<div class="ramc lock"><b>???</b><span class="meta ramp">${R.clue}</span></div>`;
      return `<div class="ramc ${has?"":"lock"}">${has&&nw[k]?'<i class="tdot2 rmn"></i>':""}<b>${R.name}</b>${has?"":`<span class="ramtag no">Not learned yet</span>`}${tag?`<span class="ramtag">${tag}</span>`:""}<span class="meta">${R.hint}</span>${has?"":`<span class="meta ramp">${ramWhere(k)}</span>`}</div>`;}).join("")}</div>`;}
  return `<h2><span class="rampx">${RAM_PX}</span>The camp's posture book</h2><p class="meta">Once the camp learns a posture, every fighter can carry up to 3 into the ring · signature postures belong to their owner alone · traditional postures follow research on the wai khru of the Chaiya, Lopburi, Tha Sao and Korat schools · adapted postures were made up by teachers in the game</p>${h}`;}
const WAI_W1=["The pi chawa rises in a long shrill note, the khaek drums beat slowly, the ching rings out. Time for the \"wai khru ram muay\"", "The pi chawa sounds and the crowd hushes on its own. Time for the wai khru", "The khaek drums begin slowly; the whole ring falls quiet as the fighter steps through the ropes", "The cymbals ring three times and the wai khru music begins, a cool breeze sweeping the ring", "The temple-fair ring is blazing with lights; kids climb onto the Ferris wheel to watch as the pi chawa starts.", "The rain has just eased and the canvas is still damp; the drummer wipes his drum and strikes the first beat.", "The announcer finishes the names; the spotlights dim to a single beam on the red corner.", "Incense from the spirit house beside the ring drifts over as the wai khru music rises.", "The front row stands without being asked; a three-string fiddle answers the pi chawa in an old melody.", "The hall goes so quiet you can hear the ceiling fans, then a single ching rings out."],WAI_W3=["The dance ends. Coach Daeng removes the mongkhon, blows softly on the crown of her head, and pats her shoulder once", "Coach Daeng removes the mongkhon and whispers a short blessing in her ear", "Coach Daeng offers a sip of water, then slowly lifts the mongkhon off", "Kru Daeng lifts off the mongkhon, tips her chin up and gives one nod.", "After the last move Kru Daeng removes the mongkhon and touches his own forehead, as if passing on a blessing.", "Kru Daeng takes off the mongkhon, brushes dust from her shoulder and points to the centre of the ring.", "Kru Daeng sets the mongkhon on the corner post as carefully as ever and gives a small smile."],WAI_W2={"kati": ["Kati puts on the mongkhon, ties the prajiad on her arm, and bows three times in the center of the ring", "Kati circles the ring faster than anyone, long strides making her prajiad snap, then bows three solid times", "Kati dances the Tha Sao move the Saturday-class kids love to copy; a whole row of kids in front copies her.", "Sealing the ring, Kati sneaks a look at her opponent, eyes shining like a kid with a new toy.", "Kati dances half a beat too fast, catches herself, slows down and laughs quietly.", "Kati glances up at the sky above the ring once, then bows with care."], "mali": ["Mali puts on the mongkhon, flashes a sweet smile at the broadcast camera, then bows slowly three times.", "Mali dances the Chaiya stance, footwork so light her feet barely touch the canvas; the crowd claps before she's done.", "Mali breaks into a huge grin mid-dance, remembers, puts on a serious face… and grins again anyway", "Mali spins through the peacock move, her sash swaying with the pi.", "After bowing Mali touches her father's prajied on her arm, smiling though her eyes are a little red.", "Mali sneaks a glance at the fans in front mid-dance and wiggles a little finger at them where Kru can't see."], "rin": ["Rin hands her glasses to Coach Daeng, puts on the mongkhon, and bows three precise times", "Rin walks the ring counting steps in her head: exactly twelve to every corner", "Rin dances with her eyes closed, never glancing at the crowd; her focus is so still the ringside goes quiet too", "Rin dances slow and exact as if measured with a ruler, every move landing on the drum.", "Rin seals the ring and pauses half a second at the opponent's corner, as if making a mental note.", "Without her glasses Rin squints at the lights once, then dances the whole song eyes closed."], "ploy": ["Ploy seals the ring slow and steady, running her hand along each rope as if inspecting it.", "Ploy kneels to bow; the knee she hurt goes down a touch slower, but her face doesn't change.", "Ploy dances few moves, each one solid; every time she lifts a knee, the front row leans back without meaning to.", "Ploy puts on the mongkhon, stands still in the centre a moment, breathes long, then bows three times.", "Kids in front shout 'Tall Big Sister!'; Ploy doesn't look, but the corner of her mouth lifts.", "Ploy finishes right before the music does and waits calmly for the final beat."], "fah": ["Fah seals the ring so fast her silver hair flies, slapping every rope with a crack.", "Fah dances the crouching-tiger move, her tattooed right arm turned right to the crowd.", "After bowing Fah whispers 'Grandma's watching', barely audible.", "Fah looks bored through the whole song, yet doesn't miss a single beat.", "Mid-song Fah glances at her opponent and raises an eyebrow; the whole crowd roars.", "Fah puts the mongkhon on herself, refuses help, and lifts her chin the moment it's tied."], "alicia": ["Alicia dances as poised as on a concert stage, yet every move is textbook old-school.", "Fans raise their light sticks; Alicia doesn't look, bowing three times in silence.", "Alicia seals the ring with a dancer's step and whispers 'Focus.' to herself."], "baibua": ["Baibua dances slow in Lanna style, her hands as graceful as a nail dance.", "Baibua bows and holds her palms together a long while, as if blessing her family.", "Baibua keeps her head down all song; when she looks up at the end, her stare makes the opponent look away."], "tabtim": ["Tabtim goes full Korat, kicking her leg so high the crowd cheers.", "Tabtim bows, then pats the canvas once like greeting an old friend.", "Tabtim grins through the song, but the moment it stops she's all fighter."], "chaba": ["Chaba seals the ring quietly, short quick steps like walking a boat deck.", "Chaba dances only the moves that matter, finishes early and waits, still.", "Chaba bows and looks south once, as if sending her heart home."]},WAI_W2G=["She seals all four sides, touching the rope at every corner, then kneels in the centre.", "The dance is slow and deliberate; the crowd quiets until only the pi remains."],WAI_OWN={"kati": ["She's way taller than me… good. I like punching upward!", "Grandpa, watch me. I'll dance every move just like you taught me", "I've practised Tha Sao till there are footprints in the camp ring. Today it has to pay off!", "The Saturday-class kids made me a cheer sign yesterday. They spelled my name wrong, haha.", "Manager, if I get a move wrong… no laughing.", "My heart's pounding… but the can't-wait-to-punch kind, not the scared kind."], "mali": ["Smile first. However hard your heart's pounding, smile first~ …right?", "Is Mom watching live~? Mali will wave at the end of the dance!", "Once the dance is done Mali won't be nervous anymore… probably~", "Chaiya teaches: dance beautifully first, then kick to hurt~", "Mali practised this in front of the mirror a hundred times. It has to be perfect today~", "So many people tonight~ I can't count them all. I'll wave to each one after I win!"], "rin": ["Wai khru isn't just ritual, it's focus… I'm ready", "During the dance I'll observe how my opponent stands… Coach doesn't mind, right?", "My pulse drops from 112 to 88 every time I finish the dance. Very interesting", "If the camp cheers too loud… I might smile by accident. Don't write that down.", "…When I dance I don't have to think at all. That's what I like about it.", "I wrote the dance order in my notebook. Today I don't need to look."], "ploy": ["Coach taught me: before you beat others, beat yourself", "She likes to fight on the inside… good. My knees are waiting right there.", "Mom has oolong tea waiting at home… I dance it for her every time.", "At Golden Tiger I did the wai khru for the camp… today I do it for myself.", "My knee's fine. I can do every move. Don't worry.", "The camp kids all came to watch… I'll dance it properly for them."], "fah": ["I'll dance so the crowd remembers. Watch!", "I'm not nervous! My hands are just… a bit cold.", "Last night I drew my fifty-somethingth tiger… this one looks just like my opponent. Heh.", "Watch closely. Nobody does the tiger move like Fah.", "You… stay in this corner till the end. Don't go anywhere.", "If it thunders while I dance… don't worry. I can handle it."], "alicia": ["Stage is stage. Concert or ring, every move will be perfect.", "A mangosteen seller in Chanthaburi said my punches beat my dancing… today I'll show both.", "No cameras, no script… just me. I like it."], "baibua": ["Slow, Lanna style… so my heart settles.", "Baibua isn't good with words… I'll let the dance speak.", "Dad taught me this at five. His knee's bad now, so I dance it for him."], "tabtim": ["Korat style! Dad never came to watch, but Tabtim dances it every time.", "My legs are long, I do this move better than both my brothers. Don't tell them.", "Tabtim already paced this ring on the sly — exactly eleven steps!"], "chaba": ["…Dance. Then fight.", "I don't like talking… I like fighting.", "The air in the ring feels like sea wind today. Good."]},WAI_W4={"kati": ["Go on. Coach is in this corner the whole time", "Hot-headed is fine, but that guard never drops. Remember", "Crowds love a fighter who walks forward. You were born for a ring like this.", "Breathe deep and count to three before you charge.", "Win, and don't forget to tell the Saturday kids.", "A good punch has to land in the right place. Grandpa said so."], "mali": ["Smile all you want, just not while getting punched", "Your legs are your weapons. Don't spend them all in round one", "Your mom's watching. Fight as beautifully as you danced", "That Chaiya footwork of yours, nobody in this ring can keep up.", "Smile all you like, but keep your eyes on her.", "She likes to charge straight in. Your footwork will have her punching air all night."], "rin": ["The data's in your head already. The rest is heart", "Don't overthink it. Trust yourself a little", "No glasses, but your coach has sharp eyes right here in the corner", "The numbers won't fight for you, but they're on your side.", "If the plan breaks, trust your gut. I trust you.", "Breathe at the pace you measured, then go."], "ploy": ["Ploy, you don't have to carry everything tonight. Just enjoy the fight.", "Your knee's fine, sure, but if anything feels off, signal the corner right away.", "You've taught the camp kids all year. Tonight let them watch their big sister.", "Slow but heavy, the way you are. Go.", "You don't have to prove anything to anyone. Fight for yourself."], "fah": ["Mouth off all you like, just keep your guard up.", "Your grandma said a tiger means protecting. So your guard doesn't drop. Remember that.", "You chose this ring yourself. Fight like you meant it.", "Don't charge at the first bell. Let her come to you.", "You're not fighting alone. The whole camp's behind you. Go."], "alicia": ["No cameras, no fans in your head. Just the woman in front of you.", "Six hours a day of training for tonight. Go.", "Make the ones who said you can't fight go quiet."], "baibua": ["Calm as a lotus pond, but sharp with your fists.", "No need to talk. Let your fists do it.", "Your family's watching. Give them peace of mind."], "tabtim": ["Those long legs are your weapon. Use them all the way.", "Laugh all you want, but don't get careless for a single round.", "Kick all the way. Let your brothers see it."], "chaba": ["Waves come in rhythm. So do your punches.", "You can talk little, just don't punch little.", "The wind can shift; a good boat won't capsize. Go."]},WAI_ASK={"kati": ["…Before I go up, say something to me?", "Manager~ can you hold my hand a sec and say something?", "I'm ready… but I want to hear your voice first."], "mali": ["Manager~ say something to fire Mali up!", "Mali's getting nervous~ say something?", "Before I go out… one word of encouragement?~"], "rin": ["…Anything to tell me before I go up?", "The data's complete. All that's left is… a word from you.", "Say anything. I'll remember it."], "ploy": ["…Go on, say whatever it is. I'm listening.", "Manager, anything you want to tell me?", "Before I go up… let me hear your voice."], "fah": ["S-say it if you've got something to say!", "You… aren't going to say anything?", "I don't want encouragement! …but if you're going to say it, say it."]};
/* v1.91.230 (Man): she talks about what is actually happening — a rematch, a big final, her debut, a losing or winning run, the rival camp, years in */
const WAI_CTX={"kati": {"rev": ["Last time {O} beat me. But I remember every single punch.", "This time I won't charge in at the first bell… maybe just a little."], "final": ["A fight this big — my legs are shaking after the dance… but my hands aren't!", "The Saturday kids said if I win they'll run three extra laps. I have to win now!"], "debut": ["My first fight for Sirichai… my heart's so loud I can hear it.", "I practised the wai khru a hundred times. Why is it so much faster on a real stage?"], "lose2": ["Two losses in a row… I'm not crying. I'm mad at myself.", "Today I'll fight the way I love. No more thinking about losing."], "hot": ["{W} wins in a row! …don't let it go to my head.", "People are starting to know my name. The auntie from the market came to cheer!"], "rival": ["Golden Tiger again… I hate their gold truck. So loud.", "A big camp is just a big camp. A punch is a punch."], "vet": ["I used to shake through the dance. Now I can see every face in the crowd.", "The new kids at camp are watching… time I was a good senior."]}, "mali": {"rev": ["{O} again~? Last time Mali couldn't smile at all. This time it's my turn~", "Mali watched the losing fight ten times… cried twice, but I know how she comes in now~"], "final": ["Such a big fight~ Mali's smiled till her cheeks are stuck. Not nervous though… only a little.", "With this prize money, Mali's khanom krok shop gets a bit closer~"], "debut": ["First fight here~ Mali will smile so they remember me from day one!", "My legs feel so light~ good, my footwork will be quick."], "lose2": ["Two in a row… Mali'll keep smiling, or the camp will worry.", "It's okay~ I cried last night. No tears left today, only kicks!"], "hot": ["{W} in a row~ fans want autographs, but Mali's signature is so ugly.", "My legs are so good lately~ like my feet could float."], "rival": ["That camp's so rich~ but money can't buy footwork.", "They have five coaches~ Mali only needs Kru Daeng."], "vet": ["Remember~? My first year I messed up a move mid-ring. Now I could do it eyes closed.", "The camp kids call me 'big sis' now~ still not used to it."]}, "rin": {"rev": ["{O}… I've analysed that loss three times. Her weak point is round three.", "Last time I trusted the plan too much. This time I'll trust myself."], "final": ["The deciding fight… I prepared three plans, but part of me wants the fourth one I never wrote.", "If I win… I'll let everyone celebrate my birthday. Just once."], "debut": ["My first fight for this camp… my hands are colder than usual. The data says that's normal.", "I used to analyse from ringside. Today I'm the one standing in it."], "lose2": ["Two straight losses… too small a sample. I refuse to conclude anything.", "I didn't open my notebook last night. Today I'll try fighting without thinking."], "hot": ["{W} straight wins… I'm starting to worry the numbers look too good.", "Every plan's been landing lately… not because of me alone. Everyone at camp helped."], "rival": ["Golden Tiger… I used to analyse for them. Today I get to analyse them.", "That camp has more data than us. They just never listen to it."], "vet": ["My first year I wrote down everything. Now I know what doesn't need writing.", "The juniors keep borrowing my notebook… I only lend the pages that aren't embarrassing."]}, "ploy": {"rev": ["{O}… I remember the knee I missed that time. It won't miss again.", "A loss is a loss. I'm not here for revenge — I'm here to take it back the right way."], "final": ["I've stood on stages like this many times… this time in a camp shirt I chose.", "The whole camp came to cheer. I won't send them home empty-handed."], "debut": ["My first fight as Sirichai… strange. I always stood on the other side.", "These colours still feel new on me… but my heart's much lighter in them."], "lose2": ["Two in a row… I don't need comfort. Just a ring to make up for it.", "When I lose I carry it alone… this time, will you hold a bit of it for me?"], "hot": ["{W} straight wins… the kids are copying my knee strike all over camp.", "Form this good means more care. The day you're surest is the day you fall easiest."], "rival": ["Golden Tiger… I know every corner of that camp, even the ones they hide.", "Ex-captain versus her old camp… the crowd wants drama. I'll only give them Muay Thai."], "vet": ["Years at Sirichai now… I stopped counting myself the new girl long ago.", "The juniors have started waking at five like me… I didn't make them, I swear."]}, "fah": {"rev": ["{O}… I don't remember her face! …just every punch she threw.", "Last time I was hotheaded. This time I'm the tiger crouching in wait."], "final": ["Just a big fight. I'm not nervous! …why are my hands cold again?", "If I win… I'll draw you a special tiger. Today only."], "debut": ["My first fight for this camp… I never had a camp to come back to before.", "Hmph, the crowd doesn't know me yet. They will by the end."], "lose2": ["Two losses… I know what everyone's thinking. But I'm not going anywhere!", "You… you'll still be in this corner, right? Even if I lose again?"], "hot": ["{W} in a row! Told you this tiger's no ordinary cat.", "People keep asking for photos with the tattoo… not that I like it! I just stand there."], "rival": ["Rich show-off camp… I'll bite so hard their gold truck loses its shine.", "They have everything. But no camp waiting for them to come home, like I do."], "vet": ["I used to fight because I had nowhere to go… now I fight because I have somewhere to return.", "The juniors say I'm scary… I'm not! I just teach like a tiger."]}};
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
const WAI_CHEER_CTX={"kati": {"rev": ["She doesn't surprise you anymore. Just trust yourself.", "…Yes! She's not landing that same punch twice!", 1], "lose2": ["Those two fights don't say who you are. This one does.", "…Yes. This fight will be the real me.", 1], "final": ["However big it is, fight the way you do every day at camp.", "Like every day… got it! That's what I do best.", 1], "debut": ["You don't have to be the best. Just have the most fun.", "The most fun… that I can definitely do!", 1]}, "mali": {"rev": ["No need to smile anything away this time. Fight till it's off your chest.", "…You're right~ Mali'll fight till it's gone!", 1], "lose2": ["Cry, smile, whatever — your legs are still the fastest in camp.", "…Hehe, Mali's legs never really lost~", 1], "final": ["A big ring just means more room for your footwork.", "True~ with this much space Mali could dance all night!", 1], "debut": ["They'll remember your first smile forever.", "Then Mali will make it the prettiest~", 1]}, "rin": {"rev": ["You're not the one who lost that day. Neither is your data.", "…Correct. The variables changed, so the result will too.", 1], "lose2": ["I'm not looking at the numbers. I'm looking at you, and you're ready.", "…That has no unit of measure. I believe it anyway.", 1], "final": ["Any plan's fine. I trust the one you choose in the ring.", "…Thank you. Then I don't need to write the fourth plan.", 1], "debut": ["Ringside and in the ring are one step apart. Take it.", "…One step. Okay. I'm taking it.", 1]}, "ploy": {"rev": ["Nothing to prove tonight. Let your knees talk.", "…Alright. Tonight my knees do the talking.", 1], "lose2": ["Hand me half of what you're carrying, then go fight.", "…Thank you. I really do feel lighter.", 1], "final": ["You chose this camp shirt. Make it mean something.", "…I'll wear it like I meant it. No regrets.", 1], "debut": ["Welcome to this side of the ring.", "…Heh. Thanks. It's warmer here than I thought.", 1]}, "fah": {"rev": ["A tiger lying in wait never misses twice.", "…Right. I won't miss this time!", 1], "lose2": ["I'm in this corner, however many fights you lose.", "W-who asked?! …but remember it. No taking it back.", 1], "final": ["Cold hands are fine. They'll warm up once you start punching.", "…Hmph. Fine, you're right for once in your life.", 1], "debut": ["Welcome home, tiger.", "…I'm not touched! …just dust in my eye.", 1]}};
Object.assign(WAI_ASK,{"alicia": ["Manager… say something. Anything. I'm listening.", "Before I go up… give me one line. Just one."], "baibua": ["Manager… Baibua would like to hear your voice before the ring.", "Say a word to Baibua?… so my heart settles."], "tabtim": ["Manager! Say something to fire Tabtim up!", "Before the ring… one word of encouragement?"], "chaba": ["…Say something.", "I'm ready… just need your word."]});
function cheerFor(me,b){const L=cheerLines(me),X=b.ctx&&(WAI_CHEER_CTX[me.id]||{})[b.ctx];if(!X)return L;const rest=L.filter(x=>!x[2]).slice(0,2);const out=[X,...rest];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function waiKhruScene(b){const me=G.F[b.a],first=!(G.flags&&G.flags.waiSeen);const away=!!(G.coachAwayAbs&&gameWeek(G)<G.coachAwayAbs);
  const own=waiCtx(me,G.F[b.b],b)||vary("own_"+me.id,WAI_OWN[me.id]||["Let me pay respects first"]);
  const ram=full=>ramChoices(me).map(k=>{const r=RAM[k];return {t:(r.own?"★ Signature · ":"")+`She dances the ${r.name} — ${r.hint}`,fx:()=>{b.wai=k;me.waiN=(me.waiN||0)+1;ramNewCheck(me);if(WAI_MORP[k])me.morale=Math.min(100,me.morale+WAI_MORP[k]);if(WAI_SCOUT.includes(k)){G.scoutAbs=G.scoutAbs||{};G.scoutAbs[b.b]=gameWeek(G);}},then:full&&r.nar?[{n:"nar",t:r.nar}]:undefined};});
  const ask={n:me.id,f:"happy",l:"fight",t:WAI_ASK[me.id]?vary("ask_"+me.id,WAI_ASK[me.id]):"Say something, please"};
  const cheer=cheerFor(me,b).map(([t,rep,best])=>({t,fx:()=>{me.morale=Math.min(100,me.morale+(best?8:3));b.cheer=best?2:1;},then:[{n:me.id,f:best?"flustered":"happy",l:"fight",t:rep}]}));
  if(reFoe(b))return [{n:me.id,f:"happy",l:"fight",t:own,choice:ram(false)},{...ask,choice:cheer}];
  /* v1.91.561 (Man, 27 Dec: "shorten the wai khru before the first fight"): a new camp's very first bout keeps the ritual in three lines and one choice — what to say to her.
     The dance is the first one she carries, with its usual effect; choosing dances comes with the next full wai khru */
  if(b.first&&first&&!away){const k=(ramChoices(me)[0])||"";if(k)ram(false)[0].fx();
    return [{n:"nar",t:`The pi chawa rises. ${me.name} puts on the mongkhon, bows three times and dances the wai khru in the middle of the ring`},
      {n:"coach",t:"The wai khru is how we thank our teachers and parents before a fight"},
      {n:me.id,f:"happy",l:"fight",t:own,choice:cheer}];}
  return [{n:"nar",t:vary("wai1",WAI_W1)},
    ...(first&&!away?[{n:"coach",t:"Wai khru honors one's teachers, parents and the sacred. The fighter first walks around the ring to \"seal the ring\", then dances"}]:[]),
    {n:"nar",t:vary("wai2_"+me.id,WAI_W2[me.id]||[`${me.name} The mongkhon on her head, the prajiad on her arm, she bows three times at center ring`,...WAI_W2G])},
    {n:me.id,f:"happy",l:"fight",t:own},
    {choice:ram(true)},
    ...(away?[{n:"nar",t:"The dance ends. Coach Daeng is on leave, so you remove the mongkhon from her head yourself"}]:[{n:"nar",t:vary("wai3",WAI_W3)},
    {n:"coach",t:vary("wai4_"+me.id,WAI_W4[me.id]||["Go on. Coach is in this corner the whole time"])}]),
    ask,{choice:cheer}];}
const CHEER={"kati": [["Grandpa Chai is watching. Make him proud", "…Yes! I'll fight so Grandpa hears the cheers all the way up there!", 1], ["Win, and we'll go out for Thai BBQ!", "Haha, it's a promise! I'm ordering a lot", 0], ["Stay calm, follow the plan", "Mm… the plan, the plan", 0], ["Your Tha Sao — she's never faced anything like it.", "Right?! Then I'll show her from round one!", 1], ["The Saturday kids brought their cheer sign.", "Really?! …did they spell my name right this time?", 0], ["I'm right here in this corner. Not going anywhere.", "…I know. Neither am I.", 0]], "mali": [["Go show the whole arena that kick!", "You got it~ Mali's kicks will be the loudest tonight!", 1], ["Your mom must be proud", "…Thank you. Mali won't cry before a fight", 0], ["Don't get careless", "I know, I know~", 0], ["That Chaiya stance of yours, nobody else here can do it.", "Really~? Then Mali will kick as pretty as she dances!", 1], ["A big tray of khanom krok is waiting after you win.", "Oh~ now I'm hungry. Better win fast~", 0], ["Keep smiling like that. She'll be confused.", "Hehe, Mali will smile till she loses focus~", 0]], "rin": [["Trust the data you analyzed", "…Yes. It's all in my head. Now I just have to do it", 1], ["Go get 'em, Rin!", "Thank you… I'll try", 0], ["Have fun out there", "Fun… I'll try", 0], ["I believe in you. I don't need numbers to know that.", "…That has no data behind it. I'll remember it anyway.", 1], ["Tonight isn't that second round.", "…No. I fell then. This time I stand to the end.", 0], ["Come back and tell me the stats.", "Deal. I'll log every punch.", 0]], "ploy": [["You don't have to carry anything tonight. Just enjoy it.", "…Thanks. Then tonight I'll fight for me.", 1], ["The camp kids are waiting to cheer for you.", "I know… I won't let them down.", 0], ["Watch the knee.", "Don't worry. I know my knee.", 0], ["Win, then let's go drink your mom's tea.", "…Sure. She'll have made extra.", 1], ["Nobody can take those knees tonight.", "…Say that, and now I have to deliver.", 0], ["Go get her, Tall Big Sister!", "…Who told you that name? I'll find out later.", 0]], "fah": [["Go, Sirichai's tiger!", "Hmph! I know. Just watch!", 1], ["Tonight's your call. Fight how you want.", "…You don't have to tell me. I choose every fight myself!", 1], ["Easy. Don't rush in.", "I'm not hotheaded! …but fine, I'll be careful.", 0], ["I'm not going anywhere. I'll be right here.", "W-who asked?! …but good.", 0], ["The tiger on your arm looks fiercer than usual today.", "Hmph, of course. It knows we have to win.", 0], ["Win and we'll get Isan sausage.", "Ten sticks! Your treat!", 0]], "alicia": [["You got this, princess.", "…Don't call me that. But… thank you.", 1], ["No cameras now. Fight the way you want to.", "…I'm a fighter. I choose.", 1], ["Mint and the band are watching.", "I know. I'll give them something good to tell.", 0]], "baibua": [["You can do it, Baibua.", "…Yes. Baibua will.", 1], ["Nobody's taking your home.", "…Thank you. Baibua will fight for it herself.", 1], ["Win, then a massage at the spa.", "Hehe… Baibua will give it herself.", 0]], "tabtim": [["Kick so the whole ring hears it!", "You bet! Tabtim'll make it a show!", 1], ["Your dad's watching for sure.", "…Is he really? Then all the way.", 1], ["Win and we'll pound som tam to celebrate.", "The big mortar then!", 0]], "chaba": [["Go, Typhoon Fist.", "...Let's go.", 1], ["Your brother's cheering.", "…I know. I'll win.", 1], ["Win and we'll get fish-kidney curry.", "Delicious. Deal.", 0]]};
/* v1.91.226: three lines per fight from each fighter's pool, always one best */
function cheerLines(f){const P=CHEER[f.id];if(!P)return [["You can do it!","Yes!",1],["Follow the plan","Noted",0],["Don't get hurt","It is",0]];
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
function hotStreakLine(f){if(!f||f.camp!=="player")return "";const w=f.wst||0;if(hotForm(f)){const T=hotTitle(f);return `<p class="meta hotl">🔥 Title <b>${esc(T.name)}</b> · won ${w} in a row · ${esc(T.desc)} · a loss or draw ends it</p>`;}
  return w>=2?`<p class="meta hotl">Won ${w} in a row · ${HOT_AT-w} more for a title</p>`:"";}
/* v1.91.514 (Man: "show the style clearly, with a ? saying it changes with how the player levels skills"): a coloured style badge, a help sheet,
   and for the main heroines each school line's points → the style it gives, and how many more points switch to it.
   Points = skill ranks in that line + 1 for each of its skills carried into the ring (same count fightStyle uses); a tie keeps the home line. */
function styleLines(f){if(!HOME_STYLE[f.id])return null;const sc=lineScores(f),h=HOME_LINE[f.id],L=heroLine(f),nm=SK_LINES[f.id]||SK_LINES[REQ_ALIAS[f.id]]||["Line 1","Line 2","Line 3"];
  return [0,1,2,3,4,5].filter(i=>sc[i]>=0).map(i=>{const x=i>2,need=i===L?0:x?Math.max(sc[i]?0:1,Math.max(sc[0],sc[1],sc[2])-sc[i]):Math.max(0,...[0,1,2].filter(j=>j!==i).map(j=>sc[j]+(j===h||(i!==h&&j<i)?1:0)-sc[i]));
    return {i,name:skShort(x?SK_SHARED[i-3]:nm[i]),pts:sc[i],st:lineStyle(f,i),cur:i===L,home:i===h,own:lineStyle(f,i)===ownOf(f.id),need,x};});}
const styNeed=x=>x.cur?"In use":x.need?`${x.need} pts`:"Ready to switch";
const styAt=(f,li)=>(styleLines(f)||[]).find(x=>x.i===li);
function styleBadge(f,q){const st=fightStyle(f);return `<span class="stybadge st-${st}" title="Fight style">${FSTYLE[st]}</span>${q?`<button class="gq" data-act="stylehelp" data-id="${f.id}" aria-label="How does style change">?</button>`:""}`;}
function styleLinesHTML(f){const L=styleLines(f);if(!L)return "";const mx=Math.max(1,...L.map(x=>x.pts));
  return `<div class="stylines">${L.map(x=>`<div class="styl${x.cur?" cur":""}"><span class="styln">${esc(x.name)}${x.own?" <small>(true self)</small>":""}</span><span class="stylb"><i style="width:${Math.round(x.pts/mx*100)}%"></i><b>${x.pts}</b></span><span class="stybadge sm st-${x.st}">${FSTYLE[x.st]}</span><small class="styln2">${styNeed(x)}</small></div>`).join("")}</div>`;}
/* v1.91.517 (Man: "? should open a small pop-up: where the style comes from, what it does, who it beats and loses to, and a button to the full guide") */
function styleHelpHTML(id){const f=G.F[id];if(!f)return "";const st=fightStyle(f),L=styleLines(f),bd=k=>`<span class="stybadge sm st-${k}">${FSTYLE[k]}</span>`,win=FSTYLE_BEATS[st]||[],lose=Object.keys(FSTYLE_BEATS).filter(k=>FSTYLE_BEATS[k].includes(st));
  return `<h2>${styleBadge(f)} ${esc(f.name)}</h2>
   <p>${L?`All 5 styles are open to her. Points in a skill line decide which one`:f.camp==="player"?"Style comes from <b>her strongest weapon</b>":"A personal style that doesn't change"}</p>
   ${L?`<div class="ownb"><b><i class="q-own">True self</i> ${bd(ownOf(f.id))}${OWN_FX[f.id]?` ${OWN_FX[f.id].n}`:""}</b><small>${OWN_FX[f.id]?`${OWN_FX[f.id].d} · `:""} Hidden power +${Math.round((STY_OWN-1)*100)}%</small></div>`:""}
   <div class="shw"><span>Beats</span><i>${win.map(bd).join("")}</i><small>lands more easily</small><span>Loses to</span><i>${lose.map(bd).join("")}</i><small>gets hit more easily</small></div>
   ${L?`<div class="shl"><b>To change style</b>${L.filter(x=>!x.cur).map(x=>`<span>${esc(x.name)} ${styNeed(x)} ${bd(x.st)}</span>`).join("")}</div>`:""}
   <button class="btn shg" data-act="guide" data-v="style">Read the full guide</button>`;}
/* v1.91.514 (Man: "mostly just the style badge; details only in the ? sheet, and the ? only on the profile") */
function styleCardHTML(f){return `<div class="stycard"><span class="meta">Fight style</span> ${styleBadge(f)}</div>`;}
function preCompare(me,op,b){const R=oppRead(op),v=verdictOf(adviseCached(me.id,op.id,b.rounds||3).bestRate,me,op);
  /* v1.91.10 (Man): regional opponents show their real strength — ring craft (vet) on top of the 20 stat ceiling, the part past 20 in gold.
     Main-game NPCs stay as before: your own skill edge is hidden there too, so adding only theirs would mislead */
  const oX=(op.rg||op.nl||op.camp==="region")?(op.vet||0):0;
  const rows=CMP_ROWS.map(([n,g],i)=>{const x=g(me.a),y=R.v[i];return R.lv===2?{n,x,y:y+oX}:{n,x,lo:y[0]+oX,hi:y[1]+oX};});
  const S=Math.max(20,...rows.map(r=>Math.ceil(Math.max(r.x,r.y!=null?r.y:r.hi))));
  const bar=(cls,val,on)=>`<i class="pb ${cls}${val>20.05?" ov":""}" style="--v:${on?clamp(val/S*100,0,100):0}%;--g:${clamp(20/Math.max(val,.1)*100,0,100)}%"></i>`;
  const note=R.lv===0?"No tape · a rough read from her reputation":R.lv===1?(R.k==="tape"?`Old tape · ${R.ago} weeks old · watch again for exact numbers`:`From the last meeting, ${R.ago} weeks ago · may have changed`):R.ago>=3?`From a tape ${R.ago} weeks ago · she may have improved`:"";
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
  return `<div class="rban" style="animation-delay:-${Math.round(el)}ms" aria-hidden="true">${r.last?`<small>DECIDING ROUND</small>`:""}<b>ROUND ${r.n}</b><i>FIGHT!</i></div>`;}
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
     ${P?`<p class="quote">“${esc(P.line)}”</p>`:""}${h2hText(op)?`<p class="meta goldt center">${h2hText(op)}</p>`:""}${op.id==="ploy"&&(op.aura||0)>=.1&&(op.rec?.l||0)===0?`<p class="meta redt center">👑 Undefeated genius · nobody has beaten her this year. She reads the fight better than anyone</p>`:""}
     <div class="prebox"><div><small>Plan</small><b>${PLANS[U.plan].name}</b></div><div><small>Target</small><b>${TGT[U.tac.target]}</b></div><div><small>Readiness</small><b class="num">${c}</b></div></div><p class="meta center pl-plan"><b>${PLANS[U.plan].name}</b>: ${esc(PLANS[U.plan].desc)}<br><b>${TGT[U.tac.target]}</b>: ${PL_TGT[U.tac.target]||""}</p>
     ${me.fatigue>25?`<p class="meta center warnt">Fatigue ${Math.round(me.fatigue)} · entering the ring at ${Math.round(clamp(100-me.fatigue*.4,40,100))}% energy and tiring faster than usual</p>`:""}
     ${preCompare(me,op,b)}
     <p class="meta center">${typeof rgfPre==="function"?rgfPre(b):""}${peakForm(me)?"<b class=\"goldt\">✨ Peak form</b> · ":""}${me.prepBonus?"Plan drilled · ":""}${me.injury?"Injured! · ":""}${b.dm?"Plan set before the bout ✓":(G&&G.casual?"Change the fight plan on the Train page before fight day":"Next time, set the plan before fight day in Fights ▸ Set fight plan")}</p>
     ${(()=>{const nl=b.region&&b.region.nlfinal;if(!nl||typeof RG_FPREP==="undefined")return "";/* v1.91.72 (Man): the underground bouts add three ways to meet the other martial arts, picked per bout */
       return `<div class="fprep3"><h4>Open-rules counter · pick 1</h4>${Object.entries(RG_FPREP).map(([k,P])=>`<button class="btn ${b.gprep===k?"gold":""}" data-act="rgfp" data-v="${k}" aria-pressed="${b.gprep===k}"><b>${esc(P.n)}</b><small>${esc(P.d)}</small></button>`).join("")}</div>`;})()}
     <div class="ctrl">${me.injury?`<button class="btn" data-act="withdraw">Withdraw</button>`:""}${b.region&&b.region.nlfinal?`<button class="btn" data-act="rgfswap">Swap fighter</button>`:""}<button class="btn primary big" data-act="fstart" ${b.region&&b.region.nlfinal&&!b.gprep?"disabled":""}>${b.region&&b.region.nlfinal&&!b.gprep?"Pick a counter plan first":"Fight! ▸"}</button></div></div>`;}
  else{const cap=U.caption;
    const xfx=typeof xmasWear==="function"&&[G.F[U.b.a],G.F[U.b.b]].some(x=>xmasWear(x)); /* v1.91.288: snow + fireworks over the ring when a Santa outfit is in the fight */
    mid=`<div class="stagewrap px${F&&!F.over&&hpA<=25?" lowhp":""}${xfx?" xmasfx":""}"${xfx?` style="--xt:-${(performance.now()/1000%12).toFixed(2)}s"`:""}><canvas id="fstage" width="960" height="540" aria-label="Boxing ring"></canvas>${roundBanner(U,F)}
      ${F.round&&U.stage!=="playing"?`<div class="rnd">Round ${F.round}/${F.rounds}</div>`:""}
      ${U.stage==="done"&&U.bubble?`<div class="obub ${U.F.result.win==="B"?"taunt":"sulk"}" role="note"><b>${esc(U.F.B.name)}</b>${esc(U.bubble)}</div>`:""}
      ${U.stage==="corner"?"":`<div class="caption ov ${cap?cap.side:""} ${cap&&cap.heat?"heat"+cap.heat:""}${capTwo(cap)}" aria-live="polite">${cap?esc(capShort(cap.text)):"…"}</div>`}</div>
     ${U.cutin?(U.cutin.fin&&typeof finCutHTML==="function"?finCutHTML(U.cutin):U.cutin.skill?`<div class="cutin sk ${U.cutin.kind} ${U.cutin.side}" aria-live="assertive" style="animation-delay:-${Math.max(0,Math.round(performance.now()-(U.cutin.t||0)))}ms"><div class="cut-band">${cutPic(U.cutin.id)}</div><b>${esc(U.cutin.skill)}</b><span>${esc(U.cutin.name)} · ${U.cutin.kind==="atk"?`${WNAME[U.cutin.w]}: sharper and harder for a while`:U.cutin.kind==="def"?"Better evasion and counters for a while":"Energy recovered"}</span></div>`:`<div class="cutin ${U.cutin.side}" aria-live="assertive" style="animation-delay:-${Math.max(0,Math.round(performance.now()-(U.cutin.t||0)))}ms"><div class="cut-band">${cutPic(U.cutin.id)}</div><b>Blood-boil mode!</b><span>${esc(U.cutin.name)} changes eyes · stronger counters, easier criticals</span></div>`):""}
     ${U.stage==="corner"?"":liveStats()}`;
    // v1.21: one compact row — speed, then the 3 carried skills
    if(U.stage==="playing")mid+=`<div class="fctl2">${autoOK(U)?'<div class="fsr">':""}<div class="seg sm">${[["1","x1"],["2","x2"],["3","x3"]].map(([v,t])=>`<button data-act="fspeed" data-v="${v}" aria-pressed="${String(UI.speed)===v}" aria-label="Speed ${t}">${t}</button>`).join("")}${flEndOk(U)?`<button class="flendb" data-act="flend" aria-label="Finish the fight now">Finish</button>`:""}</div>${autoOK(U)?autoBtn(U)+"</div>":""}${U.tape?`<button class="btn sm" data-act="fskip">Skip to end of round ▸</button><button class="btn sm ghost" data-act="tapeend">Close tape</button>`:U.brawl?`<span class="meta skhint">Watching from ringside · they fight on their own</span>`:skillBarHTML()}</div>`; /* v1.89.3: speed and skills share one row right under the live stats again (as before v1.83 pinned them to the bottom) */
    if(U.stage==="corner")mid+=cornerHTML(F);
    if(U.stage==="talk")mid+=U.b.think?thinkHTML():brawlTalkHTML();
    if(U.tape&&/^t(pre|break|done)$/.test(U.stage))mid+=tapePanelHTML();
    if(U.stage==="done")mid+=U.brawl?brawlDoneHTML():resultHTML();
    if(U.stage!=="done"||U.brawl)mid+=`<details class="logd" ${UI.logOpen?"open":""} ontoggle="UI.logOpen=this.open"><summary>Full fight log</summary><div class="flog">${U.shown.map(l=>l.rd?`<div class="rd">${l.rd}</div>`:`<div class="${l.s}">${esc(l.t||"")}</div>`).join("")}</div></details>`;}
  const tw=UI.confirmTowel?`<div class="tconfirm" role="alertdialog"><div class="px">${UI.towelCoach?`<div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${esc(me.name)} is badly hurt, only HP ${Math.max(1,Math.round(U.F.A.hp))}. If she gets knocked out she'll be off for weeks. Throw the towel?</span></div>`:""}<h3>🏳️ Throw in the towel?</h3><p>The fight counts as a loss right away, but she won't get hurt any worse (morale drops).</p><div class="ctrl"><button class="btn" data-act="towelno">Keep fighting</button><button class="btn primary" data-act="towelyes">Throw it</button></div></div></div>`:"";
  return `${tw}${fpopHTML()}<div class="fight pxscroll ${U.stage==="corner"?"incorner":U.stage==="done"?"isdone":U.stage==="pre"?"":"inring"}" data-sk="fight" role="dialog" aria-label="Fight"><div class="fight-in"><div class="fhead">${side(me,"a",hpA,stA)}<div class="vsmid"><b>${b.brawl?"Settling it in the ring":b.region&&b.region.nlfinal?`Underground · bout ${NL_ORDER.indexOf(b.region.nlfinal)+1}`:(b.title||(b.tierName||TIER[b.tier].name))}</b>${U.F&&U.F.round&&U.stage==="playing"?(()=>{const s=Math.max(0,Math.round(180*(1-Math.min(U.F.ex||0,EX_PER_ROUND)/EX_PER_ROUND)));return `<span class="meta">Rd ${U.F.round}/${b.rounds}</span><span class="rclock num">${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}</span><i class="rcbar" style="--v:${Math.round(s/1.8)}%"></i>`;})():`<span class="meta">${b.rounds} rds</span>`}</div>${side(op,"b",hpB,stB)}</div>${mid}</div></div>`;}
/* street fights and gang bouts have no judges, so no points either */
const ptStreet=F=>F.A.f.camp==="quest"||F.B.f.camp==="quest";
function liveStats(){const U=UI.fight,F=U.F;if(!F)return "";let la=0,lb=0;
  for(const e of U.shown){if(!e.ev)continue;const sd=sideOf(e,F);if(e.ev==="hit"||e.ev==="counter"){if(sd==="A")la++;else lb++;}}
  const ctl=la+lb?Math.round(la/(la+lb)*100):50;
  if(U.stage==="playing"&&!U.tape&&!U.brawl&&!ptStreet(F)){let i=U.shown.length-1;while(i>=0&&!U.shown[i].bell&&!U.shown[i].pt)i--;const p=(i>=0&&U.shown[i].pt)||[0,0],a=ptN(p[0]),b=ptN(p[1]),df=p[0]-p[1];
    const cA=F.cards.reduce((x,c)=>x+c[0],0),cB=F.cards.reduce((x,c)=>x+c[1],0),who=(df>.4?F.A.name:df<-.4?F.B.name:"").split(" ")[0],hint=(G.flags&&G.flags.ptN||0)<=3&&F.round===1;
    return `<div class="live px pts"><b class="num ptA">${a}</b><span class="ptm"><em>${who?(a===b?`${esc(who)} leads by a hair`:`${esc(who)} leads this round`):"This round is even"}</em><span class="ctlbar" style="--v:${a+b?Math.round(a/(a+b)*100):50}%"><i></i></span></span><b class="num ptB">${b}</b>
      <small>${hint?"More points at the bell wins the round. You can win without a knockout":`${F.cards.length?`Earlier rounds ${cA}–${cB} · `:""} Landed ${la}–${lb} · Her legs: ${F.B.legs>25?"Very heavy":F.B.legs>12?"Getting heavy":"Normal"}`}</small></div>`;}
  return `<div class="live px"><span>Landed <b class="num">${la}</b> – <b class="num">${lb}</b></span><span class="ctlbar" style="--v:${ctl}%"><i></i></span><span>Control <b class="num">${ctl}%</b></span><span>Opp. legs ${F.B.legs>25?"Very heavy":F.B.legs>12?"Getting heavy":"Normal"}</span></div>`;}
// v1.10 corner: tiny care puzzle + pick an order, then confirm
const CARD_FACE={1.4:["star","Full recovery!"],1:["water","Normal recovery"],.6:["thumb","Passable"],"-0.3":["cramp","Cramp!"]};
const careSum=C=>C.gain?`HP ${C.gain.hp>=0?"+":""}${C.gain.hp} · ${C.gain.sta?`stamina ${C.gain.sta>0?"+":""}${C.gain.sta}`:C.q>0?"stamina already full":"no stamina back"}`:"";
/* five cards: shown face up, flipped, shuffled around, then the player picks one */
function careCardHTML(A,C){const ph=C.phase;const msg=C.done?`${esc(CARD_FACE[String(C.q)][1])} · ${careSum(C)}`:ph==="show"?"Remember the cards…":ph==="pick"?"Pick 1 card":"Shuffling…";
  return `<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>${msg}</span></div>
  <div class="cshuf ${ph==="shuffle"?"spin":""}">${C.deck.map((q,k)=>{const F=CARD_FACE[String(q)],up=ph==="show"||C.done,mine=C.flip===k;
    return `<button class="cshc ${up?"up":""} ${mine?"picked":""} ${C.done&&!mine?"dim":""}" data-k="${k}" data-act="ccard" data-v="${k}" style="left:${C.pos[k]*20}%" ${ph!=="pick"||C.done?"disabled":""}><span class="cb">${PIX.cback}</span><span class="cf">${PIX[F[0]]}<small>${esc(F[1])}</small></span></button>`;}).join("")}</div></div>`;}
function cardSeq(C){const live=()=>UI.fight&&UI.fight.care===C;const q=s=>document.querySelector(s);
  setTimeout(()=>{if(!live())return;C.phase="hide";document.querySelectorAll(".cshc").forEach(e=>e.classList.remove("up"));const m=q(".care .need span");if(m)m.textContent="Shuffling…";AU.sfx("ui");
    setTimeout(()=>{if(!live())return;C.phase="shuffle";const box=q(".cshuf");if(box)box.classList.add("spin");let n=0;
      const swap=()=>{if(!live())return;if(n++>=6){C.phase="pick";render();return;}let a=Math.floor(Math.random()*5),b=(a+1+Math.floor(Math.random()*4))%5;
        const ka=C.pos.indexOf(a),kb=C.pos.indexOf(b);C.pos[ka]=b;C.pos[kb]=a;for(const k of [ka,kb]){const e=q(`.cshc[data-k="${k}"]`);if(e)e.style.left=(C.pos[k]*20)+"%";}AU.sfx("miss");setTimeout(swap,320);};swap();},500);},2300);}
/* oil massage, two steps: slide the bottle all the way to pour the boxing oil, then tap the button as fast as you can before time runs out */
function careOilHTML(A,C){const left=C.done?0:C.t0?Math.max(0,Math.ceil(C.secs-(performance.now()-C.t0)/1000)):C.secs;const pour=C.phase==="pour";
  return `<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>${C.done?`Massaged ${C.taps} · ${careSum(C)}`:pour?"Drag the bottle right to pour the boxing oil":"Tap fast to massage before time runs out!"}</span><div class="cslots"><span class="cslot oilcombo"><b class="num">${C.taps}</b></span><span class="cslot oiltime"><b class="num">${left}</b><small>s</small></span></div></div>
  ${pour?`<div class="oiltrack" data-oil="1"><span class="oilhint">▸ ▸ ▸</span><i class="oilend r">${PIX.water}</i><button class="oilknob" aria-label="Drag to pour the boxing oil">${PIX.rub}</button></div>`
   :`<div class="carebtns one"><button class="oilrub ${C.done?"":"go"}" data-act="coil" ${C.done?"disabled":""}>${PIX.oilhand}<small>${C.done?`Massaged ${C.taps} times`:"Rub!"}</small></button></div>`}</div>`;}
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
  const note=B.sta<40?"Opponent is fading":A.sta<40?"We're low on energy":A.rlanded<B.rlanded-2?"We took a lot this round":B.legs>20?"Opponent's legs getting heavy":A.rage?"Still in blood-boil!":"";
  const slots=(C.need||[]).map((k,i)=>{const g=C.got[i];return `<span class="cslot ${g==null?"":g===k?"ok":"bad"}" title="${CARE[k].name}" aria-label="${i+1}. ${CARE[k].name}"><i class="cn">${i+1}</i>${PIX[k]}</span>`;}).join('<i class="arr">›</i>');
  /* v1.91.512 (Man: "I never read the score — I can't tell how"): one plain scoreboard — total, who leads and by how much, each round as a chip, punches landed this round */
  const tA=F.cards.reduce((x,k)=>x+k[0],0),tB=F.cards.reduce((x,k)=>x+k[1],0),dd=tA-tB,left=F.rounds-F.round;
  const lead=dd>0?`<b class="lead up">Ahead by ${dd}</b>`:dd<0?`<b class="lead dn">Behind by ${-dd}</b>`:`<b class="lead ev">Level on points</b>`;
  const rcs=F.cards.map((k,i)=>`<span class="rc ${k[0]>k[1]?"w":k[0]<k[1]?"l":"d"}"><small>R${i+1}</small>${k[0]}–${k[1]}</span>`).join("");
  /* v1.91.512 (Man): one slim line — round, score, lead; round-by-round folds away behind a tap */
  const score=`<div class="cscore"><div class="cst"><b class="crn">Break ${F.round}</b><b class="num big">${tA}<i>–</i>${tB}</b>${lead}${A.scN?`<span class="scchip" title="Cards active in this fight">🃏×${A.scN}</span>`:""}<button class="chip cardbtn" data-act="cshow" aria-expanded="${!!U.cshow}">${U.cshow?"Hide ▴":"Each round ▾"}</button></div>
    ${U.cshow?`<div class="crds">${rcs}<span class="meta">${left>0?`${left} rounds`:"Last round done"} · landed this round ${A.rlanded}–${B.rlanded}</span></div>`:""}</div>`;
  return `<div class="corner px">${score}
   ${C.mode==="off"?"":C.auto===2?`<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>AUTO took care of it · ${autoGain(C)}</span></div></div>`:C.auto?`<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span>${coachNm()} took care of it · ${careSum(C)}</span></div></div>`:C.mode==="card"?careCardHTML(A,C):C.mode==="oil"?careOilHTML(A,C):`<div class="care"><div class="need"><img class="face sm" src="${faceSrc(A.f.id,"happy")}" alt=""><span class="ctxt">${C.done?(C.q>=1?"Fully refreshed!":C.q>0?"A little better":"Not much better"):"In this order"}</span><div class="cslots">${slots}</div></div>
    <div class="carebtns">${Object.entries(CARE).map(([k,v])=>{const o=C.got.indexOf(k);return `<button data-act="care" data-v="${k}" ${C.done||o>=0?"disabled":""} class="${o>=0?"picked":""}">${o>=0?`<i class="ord">${o+1}</i>`:""}${PIX[k]}<small>${v.name}</small></button>`;}).join("")}</div></div>`}
   <div class="ohead"><b>Orders for next round</b>${note?`<span class="onow">${note}</span>`:""}${coachOn()?`<button class="btn sm" data-act="chint">Kru's advice</button>`:""}</div>
   <div class="opts ${nbCorner(U,F,rec).length===3?"n3 ":""}${!U.pick&&U.flashOpts&&Date.now()-U.flashOpts<1800?"flash":""}">${Object.entries(CORNER).filter(([k])=>nbCorner(U,F,rec).includes(k)).map(([k,o])=>`<button data-act="cpick" data-v="${k}" aria-pressed="${U.pick===k}"><span class="cpn">${o.name}<small><em class="agv">${o.give}</em>${o.cost?` <em class="acs">${o.cost}</em>`:""}</small></span></button>`).join("")}</div>
   <div class="cfoot"><button class="towel sm" data-act="towel" aria-label="Throw in the towel" title="Throw in the towel">${PIX.flag}</button>${autoBtn(U)}<button class="btn primary ${U.pick?"":"needpick"}" data-act="cgo">${autoBar(U)}${U.pick?`Start round ${F.round+1} ▸`:"Pick an order ↑"}</button></div>
</div>`;}
// v1.13: the coach reads the actual fight (cards, stamina, what landed) before giving a hint
// v1.21: only suggest what can actually be learned now, favour the carried 3, flag fresh unlocks, and vary the pick
function skillTip(f){if(hasTree(f.id)){const L=skillList(f.id),eq=equipped(f);const ok=L.filter(k=>!skillBlock(f,k.id).length);
    if(ok.length){const pick=ok.slice().sort((a,b)=>(eq.includes(b.id)?2:0)+b.row-((eq.includes(a.id)?2:0)+a.row))[0];return `You can raise "${pick.name}" now (rank ${(f.skills[pick.id]||0)+1}/3)`;}
    let best=null;for(const k of L){const B=skillBlock(f,k.id).filter(b=>b.t!=="sp");if(B.length!==1||B[0].t!=="stat")continue;const gap=B[0].v-B[0].have;if(!best||gap<best.gap)best={k,gap,st:B[0].k};}
    return best?`Train ${SK_AN[best.st]}${fmtA(Math.ceil(best.gap*10)/10)} more to raise "${best.k.name}"`:"The next moves need higher stats. Tap a move to see its requirements";}
  const all=SKILLS[f.id]||[],eq=equipped(f);const ok=all.filter(k=>(k.lv||1)<=f.lvl&&(f.skills[k.id]||0)<3);
  const nxt=all.filter(k=>(k.lv||1)>f.lvl).sort((a,b)=>a.lv-b.lv)[0];const tail=nxt?` · Lv.${nxt.lv} will unlock "${nxt.name}"`:"";
  if(!ok.length)return nxt?`All upgradable moves are maxed. Save your points ${tail.slice(3)}`:"All skills maxed";
  const fresh=ok.find(k=>(k.lv||1)===f.lvl&&!(f.skills[k.id]>0));if(fresh)return `Just unlocked "${fresh.name}". Try upgrading and equipping it ${tail}`;
  const top=[["punch","Punch"],["kick","Kick"],["knee","Knee"],["elbow","Elbow"]].sort((a,b)=>f.a[b[0]]-f.a[a[0]])[0];
  const sc=k=>(eq.includes(k.id)?3:0)+(k.desc.includes(top[1])?2:0)-(f.skills[k.id]||0)*1.2+((f.lvl+k.id.length)%3)*.3;
  const pick=ok.slice().sort((a,b)=>sc(b)-sc(a))[0];const why=eq.includes(pick.id)?"is a move she's carrying into the ring":pick.desc.includes(top[1])?`${f.name} favors ${top[1]}`:"fills a gap";
  return `${why} Try upgrading "${pick.name}" (level ${(f.skills[pick.id]||0)+1}/3)${tail}`;}
function autoSkills(G,f){let n=0,guard=0;while(f.sp>0&&guard++<300){const L=skillList(f.id),eq=equipped(f);
    const ok=L.filter(k=>(hasTree(f.id)?!skillBlock(f,k.id).length:((k.lv||1)<=f.lvl&&(f.skills[k.id]||0)<3)));if(!ok.length)break;
    const sc=k=>(eq.includes(k.id)?100:0)+(k.passive?20:0)+(k.row||0)*3-(f.skills[k.id]||0);const pick=ok.slice().sort((a,b)=>sc(b)-sc(a))[0];
    if(!learnSkill(G,f.id,pick.id))break;n++;}return n;}
function popToast(t,kind){const el=document.createElement("div");el.className="gtoast "+(kind||"");el.textContent=t;document.body.appendChild(el);setTimeout(()=>el.remove(),1800);}
// v1.15: the coach rates every order for this moment (green/gold/red) with a reason; several can be green
function cornerRateH(F){const A=F.A,B=F.B,fa=A.f.a,fb=B.f.a,left=F.rounds-F.round;const diff=F.cards.reduce((x,c)=>x+c[0]-c[1],0);
  const kickH=(B.wl.kick||0)>=(B.wl.knee||0)+(B.wl.elbow||0)&&(B.wl.kick||0)>=2,inH=(B.wl.knee||0)+(B.wl.elbow||0)>(B.wl.kick||0)+1;
  const tired=A.sta<38,fresh=A.sta>=55,oppT=B.sta<42,ahead=diff>0,behind=diff<0,last=left<=1;const R={};
  R.push=tired?["r","Not enough energy to attack"]:inH&&fb.clinch>=fa.clinch?["y","Could chase points, but walks into her knees and elbows"]:behind&&fresh?["g","Need to chase points, and still have energy"]:oppT&&fresh?["g","Opponent is out of gas, time to press"]:ahead&&last?["r","Ahead; attacking risks counters"]:["y","More points, but costs energy"];
  R.counter=B.landed>A.landed+2?["g","Opponent is attacking a lot, can wait and counter"]:behind&&last?["r","Final round, waiting alone won't be enough"]:tired?["y","Saves energy, but points come slowly"]:["y","Safe, but fewer strikes"];
  R.range=inH&&fa.kick>=fb.clinch-1?["g","Opponent likes the inside, stand off and kick"]:kickH&&fb.kick>fa.kick?["r","She kicks better, standing off is a disadvantage"]:["y","Works if our kicks are better"];
  R.clinch=kickH&&(fa.knee+fa.clinch)/2>=fb.kick-1?["g","She controls range with kicks, close in and smother them"]:fb.clinch>fa.clinch+2?["r","Her clinch is stronger than ours"]:["y","Works if our knees are good"];
  R.defend=tired?["g","Recover energy first, then push next round"]:ahead&&last?["g","Ahead in the last round, close it out"]:behind?["r","Behind, defending alone will surely lose"]:["y","Safe, but no more points"];
  R.none=behind&&last?["r","Behind, the current plan may not be enough"]:!behind&&!tired?["g","The current plan is still working"]:["y","Change nothing"];
  return R;}
// v1.82.6: colours come from simulating each order to the end; the rule-of-thumb reason is kept only when it agrees
function cornerTrue(F){const U=UI.fight;U.otrue=U.otrue||{};if(!U.otrue[F.round]){const o=typeof cornerOdds==="function"?cornerOdds(F,48):null;U.otrue[F.round]=o;}return U.otrue[F.round];}
function cornerRate(F){const H=cornerRateH(F),O=cornerTrue(F);if(!O)return H;const ks=Object.keys(O),best=Math.max(...ks.map(k=>O[k])),worst=Math.min(...ks.map(k=>O[k]));const R={};
  const flat=best-worst<.08;
  const top=ks.find(k=>O[k]===best); /* v1.89.3: when all orders are about the same, only the best one is green (was: everything green) */
  for(const k of ks){const d=best-O[k],c=flat?(k===top?"g":"y"):d<=.05?"g":d<=.15?"y":"r";
    const why=flat&&c==="y"?"About as good as the best option, picking this won't hurt":H[k]&&H[k][0]===c?H[k][1]:c==="g"?(flat?"All options are close; this one's slightly best":H[k]&&H[k][0]!=="r"?H[k][1]:"Kru ran through the options: this has the best odds")
      :c==="r"?(H[k]&&H[k][0]==="y"?H[k][1]+" · Kru reckons it clearly loses out":"Kru ran it through: clearly worse odds than the others")
      :(H[k]&&H[k][0]==="g"?"Sounds good, but Kru thinks it's not the best option":H[k]?H[k][1]:"Somewhat");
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
  const read=diff>1?"Coach thinks we're ahead":diff<-1?"Coach thinks we're behind":"Coach thinks it's even";
  const W={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"};const top=o=>{const e=Object.entries(o).sort((x,y)=>y[1]-x[1])[0];return e&&e[1]?e:null;};const bt=top(B.wl),at=top(A.wl);const T=[];
  T.push(diff>1?`Listen, we scored well last round. ${left<=1?"One round left, think carefully whether the risk is worth it":"But don't relax yet"}`:diff<-1?`Deep breath… we're behind right now. ${left<=1?"Final round. If nothing changes, it ends like this":`Still ${left} rounds left, still time to turn it around`}`:"Still even, the judges aren't leaning either way");
  if(bt)T.push(`She's scoring most with ${W[bt[0]]}, ${bt[1]} times already ${bt[0]==="kick"?". If we let her keep kicking from range, we're in trouble":bt[0]==="knee"||bt[0]==="elbow"?". She likes to get inside":""}`);
  T.push(A.sta<40?`You're under half energy, ${Math.round(A.sta)}%. Coach can see the guard dropping`:B.sta<45?`Look at her, she's gasping, about ${Math.round(B.sta)}% energy left, but we still have ${Math.round(A.sta)}%`:at?`${W[at[0]]} is landing well for you, ${at[1]} times`:"Nothing is landing cleanly yet");
  return `<div class="fpop" role="dialog" aria-label="Coach's tip"><div class="fpop-in px"><div class="fp-h"><img src="${faceSrc("coach")}" alt=""><div><b>${coachNm()}</b><div class="meta">${read} · ${left} rounds left · energy ${Math.round(A.sta)}% / ${Math.round(B.sta)}%</div></div></div>
   <div class="ctalk">${T.map(t=>`<p>“${t}”</p>`).join("")}</div>
   ${first?`<p class="pctintro">The coach estimates how likely we are to win with each order. It's only a guess from experience; send him to training and he'll guess better.</p>`:""}
   <div class="rate">${Object.entries(CORNER).map(([k,o])=>`<div class="rt ${R[k][0]}"><i></i><b>${o.name}</b>${P?`<span class="pct num">${pctRange(P[k])}</span>`:""}<small>${R[k][1]}</small></div>`).join("")}</div>
   <p class="meta">Green = good now · Yellow = okay · Red = not advised ${P?` · % = coach's guessed win range ${(G.fac.daeng||1)<3?" · send the coach to training to narrow the range":""}`:""}</p>
   <button class="btn primary" data-act="chint">Got it</button></div></div>`;}
function roundReport(F){const A=F.A,B=F.B,c=F.cards[F.cards.length-1]||[10,10];const W={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"};
  const top=s=>{const e=Object.entries(s.rw||{}).sort((a,b)=>b[1]-a[1])[0];return e&&e[1]?`${W[e[0]]} ${e[1]} times`:"None";};
  const notes=[];if(B.legs>20)notes.push("The opponent's legs are getting heavy, she's moving slower");if(B.sta<40)notes.push(`Opponent's energy is about ${Math.round(B.sta)}%`);if(A.sta<40)notes.push(`Our energy is about ${Math.round(A.sta)}%, careful in the late rounds`);
  if(A.rlanded<B.rlanded-2)notes.push("We clearly took more this round");if(A.rage)notes.push("Still in blood-boil mode!");
  return `<div class="rreport"><div><b>This round</b> ${c[0]}–${c[1]}</div><div>We landed <b>${A.rlanded}/${A.rthrown}</b> · most effective: ${top(A)}</div><div>Took <b>${B.rlanded}</b> · her best weapon: ${top(B)}</div>${notes.map(n=>`<div class="note">• ${n}</div>`).join("")}</div>`;}
function cornerAdvice(F){const A=F.A,B=F.B;const lead=F.cards.reduce((s,c)=>s+c[0]-c[1],0);
  if(A.sta<35)return "Low energy. Use 'Defend the lead' to recover first";
  if(lead>=2)return "Ahead. Don't get careless, bank the points safely";
  if(lead<=-2)return "Behind now. Push the pressure!";
  if(B.wl.kick>B.wl.knee+2)return "She's landing a lot of kicks. Clinch to close the distance";
  if(B.wl.knee+B.wl.elbow>B.wl.kick+3)return "She's good inside. Keep range, use kicks";
  return "Even. Stick to the plan, or wait to counter";}
// v1.12: one line that tells the player WHY the fight went the way it did
function fightInsight(F,U){const A=F.A,B=F.B,win=F.result.win==="A",W={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"};const out=[];
  const best=Object.entries(A.wl).sort((x,y)=>y[1]-x[1])[0];const tg=A.tac&&A.tac.target;
  if(tg==="legs"&&B.legs>18)out.push(["+",`Leg kicks are working, her legs are heavy and slow`]);
  else if(tg==="body"&&B.sta<45)out.push(["+",`Body work is paying off, she's tiring fast`]);
  else if(tg==="head"&&A.landed>B.landed)out.push(["+",`Head shots are landing, she's under pressure`]);
  else if(tg)out.push(["−",`The target "${TGT[tg]}" isn't working well against this opponent`]);
  if(best&&best[1]>=3)out.push(["+",`Most effective weapon: ${W[best[0]]} ${best[1]} times`]);
  if(A.counterPrep)out.push(["+","Counter-trained for this opponent, an edge from round one"]);
  if(A.peak)out.push(["+","Tapered before the fight and stepped in at peak form"]);
  if(U.careOK)out.push(["+",`Good corner work ×${U.careOK}, energy came back well`]);
  if(A.rageUsed)out.push(["+","Blood-boil mode turned the fight"]);
  if(A.sta<25)out.push(["−","Ran out of energy before the end. Try a more economical pace"]);
  if(B.landed>A.landed+4)out.push(["−","Clearly took more. Try the Counter trap plan or controlling range"]);
  if(!win&&!scouted(B.f.id)&&B.f.camp!=="quest")out.push(["−","Went in without knowing her game. Next time scout and counter-train"]);
  if(!win&&B.f.a&&A.f.a&&ovr(B.f.a)>ovr(A.f.a)+3)out.push(["−","The opponent's stats are quite a bit higher. Train a bit more before facing this level"]);
  const pick=win?out.filter(x=>x[0]==="+").concat(out.filter(x=>x[0]==="−")):out.filter(x=>x[0]==="−").concat(out.filter(x=>x[0]==="+"));
  return pick.slice(0,2).map(([k,t])=>`<li class="${k==="+"?"pos":"neg"}">${k==="+"?"▲":"▼"} ${t}</li>`).join("");}
function resultHTML(){return resCard(UI.fight.F,UI.fight);} /* v1.91.561: one page for a win, a loss and a draw (result.js) */
function fpopHTML(){const U=UI.fight;if(!U||!U.F)return "";if(U.stage==="corner"&&U.hint)return cornerThinkHTML(U.F);
  if(U.stage==="done"&&U.rev)return resReview(U.F,U);return "";}
/* v1.91.514 (Man: "my strong fighters often lose to ones half their level and I can't tell why — say why when we lose"): the real reasons, from the fight itself —
   real ring strength (stats + ring craft / our hidden edge, the numbers the engine actually used), the style wheel, stamina, scouting, what landed. Top 3. */
/* v1.91.514 round 2 (Man: "say it so someone who knows nothing about Muay Thai gets it — why does one count make me lose?"):
   each reason = [what happened, why that loses a fight (plain words), what to try next]. Old saves stored [title, detail] — still shown. */
const fstBeats=k=>(FSTYLE_BEATS[k]||[]).map(x=>FSTYLE[x]).join(" and "),fstLoses=k=>Object.keys(FSTYLE_BEATS).filter(x=>FSTYLE_BEATS[x].includes(k)).map(x=>FSTYLE[x]).join(" and ");
/* v1.91.514 round 4 (Man: "don't make it longer — short like before, but say it: lost on style because X loses to Y, build another style;
   knocked down because durability is low and she is an elbow fighter; hit too much because guard is low, raise it and keep range"):
   every reason = [short cause naming the stat / style / number, "", one short thing to do next time]. */
function lossWhy(F){try{const A=F.A,B=F.B,me=A.f,op=B.f,W=[],r1=x=>Math.round(x*10)/10,WN={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"},v=k=>r1(me.a[k]||0);
  const ea=r1(effOvr(G,me)),eb=r1(effOvr(G,op)),la=me.lvl||1,lb=lvSeen(op),vet=r1(op.vet||0);
  const C=F.cards||[],ga=C.reduce((x,k)=>x+k[0],0),gb=C.reduce((x,k)=>x+k[1],0);
  const bw=Object.entries(B.wl||{}).sort((a,b)=>b[1]-a[1])[0],bwn=bw&&bw[1]?WN[bw[0]]:"";
  const low=ks=>ks.slice().sort((a,b)=>(me.a[a]||0)-(me.a[b]||0))[0];
  const grp=f=>ATTR_GROUPS.map(([n,ks])=>[n,r1(ks.reduce((t,k)=>t+(f.a[k]||0),0)/ks.length)]),gm=grp(me),go=grp(op);
  const ahead=go.map(([n,x],i)=>[n,x,gm[i][1],x-gm[i][1]]).filter(x=>x[3]>=.8).map(x=>[...x,wiW(F,"up:"+x[0],x[3]/1.4)]).sort((a,b)=>b[4]-a[4]);
  if(A.fst&&B.fst&&typeof styleEdge==="function"&&styleEdge(B.fst,A.fst)>0)
    W.push([wiW(F,"style",3),`Style matchup lost: their ${FSTYLE[A.fst]} style loses to their ${FSTYLE[B.fst]}'s`,"",`Try building the ${fstLoses(B.fst).replace(" and "," or ")} to counter it`,`Outmatched: ${FSTYLE[A.fst]} loses to ${FSTYLE[B.fst]}`,{k:"style"}]);
  if(A.kd>=1){const k=low(["dur","guard"]);W.push([1.3*A.kd+(/KO/.test((F.result||{}).type||"")?3:0),`Knocked down ${A.kd} times because ${ATTR_LABEL[k]} ${v(k)} could not take it ${bwn?` · the opponent is a specialist in ${bwn}`:""}`,"",`Train ${ATTR_LABEL[k]} more ${bwn?` and order defend against ${bwn}`:""}`,`Knocked down ${A.kd} · ${ATTR_LABEL[k]} not enough`,{k:"kd",s:k,h:`Knocked down ${A.kd} · ${ATTR_LABEL[k]} not enough`,a:v(k),b:r1(op.a[k]||0)}]);}
  if(B.landed>A.landed*1.3&&B.landed>=6){const k=low(["guard","foot"]);W.push([(B.landed-A.landed)/B.landed*1.3,`Took too many hits (${B.landed} to ${A.landed}) because ${ATTR_LABEL[k]} ${v(k)} could not hold them off`,"",`Train ${ATTR_LABEL[k]} more and order keep-distance`,`Took too many hits · ${ATTR_LABEL[k]} not enough`,{k:"hit",s:k,h:"They landed more than we did",a:A.landed,b:B.landed}]);}
  if(A.sta<30)W.push([1+(30-A.sta)/30*1.6,`Ran out of gas before the end (${Math.round(A.sta)}%) because stamina ${v("stamina")} is not enough`,"","Train stamina more, or order save-energy when ahead","Ran out of gas · not enough stamina",{k:"sta",h:"Ran out of gas before the end",a:Math.round(A.sta),b:Math.round(B.sta),u:"%"}]);
  /* v1.91.561 round 5: every group she was behind in counts for what it was worth, not only the widest one; experience is its own line */
  for(const g of ahead.slice(0,2))W.push([g[4],`${g[0]} outmatched: them ${g[1]} · us ${g[2]}`,"",`Train ${g[0]} more before the rematch`,`${g[0]} outmatched`,{k:"stat",g:g[0],h:`${g[0]} outmatched`,a:g[2],b:g[1]}]);
  {const vd=(op.vet||0)-(me.vet||0);if(vd>=.4)W.push([wiW(F,"vet",1),`They have fought more: experience +${vet} put their overall skill above ours (${eb} to ${ea})`,"","Pick opponents with overall skill close to ours (check before accepting)","They have more fight experience",{k:"vet",h:"Their overall skill is higher",a:ea,b:eb}]);
    else if(eb-ea>=.4&&!ahead.length&&lb>la)W.push([1,`Lower level: them Lv.${lb} · us Lv.${la}`,"","Level up more, or pick opponents near our level","Lower level than them",{k:"lvl",h:"Lower level than them",a:la,b:lb}]);}
  if(F.wi&&F.wi.plan&&F.wi.plan!=="balanced"&&PLANS[F.wi.plan])W.push([wiW(F,"plan",0),`Plan did not suit her: ${PLANS[F.wi.plan].name}`,"","Try another plan on the Train page before fight day",`Plan did not suit her: ${PLANS[F.wi.plan].name}`,{k:"plan"}]);
  if(bw&&bw[1]>=3&&B.landed>A.landed)W.push([.4+2.4*bw[1]/B.landed*(B.landed-A.landed)/B.landed,`${WPN_HIT[bw[0]]} ${bw[1]} times`,"","Order a defence against it and train Guard",`${WPN_HIT[bw[0]]} ${bw[1]} times`,{k:"wpn",w:bw[0],h:WPN_HIT[bw[0]],a:(A.wl||{})[bw[0]]||0,b:bw[1]}]);
  {const T=turnRound(F,-1);if(T)W.push([1.7,`Never caught up after round ${T} (${C[T-1][0]}–${C[T-1][1]})`,"","When behind, order an attack in the last round",`Never caught up after round ${T}`,{k:"round",h:`Round ${T}`,a:C[T-1][0],b:C[T-1][1]}]);}
  if(resTie(F))W.push([1.6,"The rounds were level, so the cleaner striker got it","","Build a clear lead before the last round","Level cards, she was cleaner",{k:"tie"}]);
  if(op.camp!=="quest"&&typeof scouted==="function"&&!scouted(op.id))W.push([wiW(F,"scout",1.2),`Didn't watch the tape, so we didn't know they favour ${bwn||"what"}`,"","Watch the tape before the fight, then train to counter","Did not watch her tape",{k:"tape"}]);
  else if(op.camp!=="quest"&&!A.counterPrep&&typeof scouted==="function")W.push([wiW(F,"scout",1.1),"Saw the tape but never trained a counter","","After the tape, use the programme Kru suggests to train a counter","Saw the tape, no counter training",{k:"ctr"}]);
  /* v1.91.561 (Man: "the real main reasons, first ones first"): what each one was worth is measured (wiRun, result.js); two more real ones for the days there are fewer than three */
  {const ft=F.wi&&F.wi.ft||0;if(ft>=25)W.push([wiW(F,"fat",ft/25),`Fought while tired, ${ft}, so she ran out of energy sooner`,"","Rest or train light in fight week",`Fought while tired, ${ft}`,{k:"fat",h:"Fought while tired"}]);}
  {const pa=A.thrown?A.landed/A.thrown:0,pb=B.thrown?B.landed/B.thrown:0;if(pb-pa>=.08&&A.thrown>=8)W.push([Math.min(.9,(pb-pa)*3),`Few shots landed, accuracy ${Math.round(pa*100)}%, hers ${Math.round(pb*100)}%`,"","Tell her to wait for the opening",`Few shots landed, ${Math.round(pa*100)}%`,{k:"acc",h:"Accuracy",a:Math.round(pa*100),b:Math.round(pb*100),u:"%"}]);}
  /* what was worth next to nothing is not a reason, even when it is true */
  for(let i=W.length;i--;)if(W[i][0]<.4)W.splice(i,1);
  if(W.length<3&&!W.some(x=>x[5].k==="hit"||x[5].k==="wpn")&&B.landed>A.landed)W.push([.35,`Landed less (${A.landed} to ${B.landed})`,"","Sharpen your best weapon",`Landed less, ${A.landed} : ${B.landed}`,{k:"less"}]);
  if(W.length<3&&A.sta>=30&&B.sta-A.sta>=15)W.push([.3,`Less energy left (${Math.round(A.sta)}% to ${Math.round(B.sta)}%)`,"","Train stamina more, or order save-energy when ahead",`Less energy left`,{k:"sta"}]);
  if(W.length<3&&B.landed<=A.landed&&B.pts-A.pts>=1)W.push([.33,`Her shots scored more ${Math.round(A.pts)} : ${Math.round(B.pts)}`,"","Use more kicks and knees, they score the most","Her shots scored more",{k:"wpt"}]);
  {const ln=C.filter(c=>c[1]>c[0]).length;if(W.length<3&&C.length>1&&ln*2>C.length&&!/KO/.test((F.result||{}).type||""))W.push([.2,`Lost more rounds ${ln}/${C.length} (${ga}–${gb})`,"","When behind, order an attack in the last round",`Lost more rounds ${ln}/${C.length}`,{k:"rds"}]);}
  if(!W.length)W.push([1,`Lost by a hair (${ga}–${gb}) with no clear weak spot`,"","You can face them again. Watch the tape first.","Lost by a hair",{k:"close",h:"Lost by a hair",a:ga,b:gb}]);
  return W.sort((x,y)=>y[0]-x[0]).slice(0,3).map(x=>x.slice(1));}catch(e){return [];}}
/* the result screen is a summary: one line per reason, nothing under it (Man: "details belong in the review, don't stuff the summary") */
function whyHTML(L,short){return L&&L.length?`<div class="lwhy px${short?" short":""}"><b class="lwh">Why we lost</b>${L.map(([t,d,fx,sh],i)=>`<div class="lwr"><i>${i+1}</i><span><b>${esc(short?(sh||t):t)}</b>${!short&&d?`<small>${esc(d)}</small>`:""}${!short&&fx?`<small class="lfx">Next time: ${esc(fx)}</small>`:""}</span></div>`).join("")}</div>`:"";}
/* v1.91.514 round 2 (Man: "the loss review must go deeper — e.g. go over whether our style lost to theirs"): a side-by-side of the two fighters at the time of the bout */
function lossSnap(F){try{const me=F.A.f,op=F.B.f,r1=x=>Math.round(x*10)/10,g=f=>ATTR_GROUPS.map(([n,ks])=>r1(ks.reduce((s,k)=>s+(f.a[k]||0),0)/ks.length));
  return {fa:F.A.fst||"",fb:F.B.fst||"",ea:r1(effOvr(G,me)),eb:r1(effOvr(G,op)),la:me.lvl||1,lb:lvSeen(op),ga:g(me),gb:g(op),aa:ATTRS.map(([k])=>r1(me.a[k]||0)),ab:ATTRS.map(([k])=>r1(op.a[k]||0))};}catch(e){return null;}}
function lossCmpHTML(L){const X=L.x;if(!X)return L.fnum||"";const me=G.F[L.a],op=G.F[L.b];
  const bar=(a,b,lbl)=>{const m=Math.max(a,b,1),hi=b-a>=1?" lose":a-b>=1?" win":"";return `<div class="lcr${hi}"><span class="lcl">${lbl}</span><span class="lcb a"><i style="width:${Math.round(a/m*100)}%"></i><b>${a}</b></span><span class="lcb b"><i style="width:${Math.round(b/m*100)}%"></i><b>${b}</b></span></div>`;};
  const e=X.fa&&X.fb?styleEdge(X.fa,X.fb):0;
  const sty=X.fa&&X.fb?`<div class="lsty"><div><small>Us</small><b>${FSTYLE[X.fa]}</b></div><span class="lvs ${e>0?"win":e<0?"lose":""}">${e>0?"Our style beats theirs":e<0?"Their style beats ours":"No edge"}</span><div><small>Them</small><b>${FSTYLE[X.fb]}</b></div></div>
    <p class="meta">${FSTYLE[X.fa]} beats ${fstBeats(X.fa)} · weak against ${fstLoses(X.fa)}${e<0?`<br><b class="goldt">Against a ${FSTYLE[X.fb]} like this, ${fstLoses(X.fb)} has the edge</b>`:e>0?"<br>Our style already had the edge, so the loss came from something else":"<br>Neither style has the edge, so it came down to skill and plan"}</p>`:"";
  const weak=ATTR_GROUPS.map(([n],i)=>[n,X.gb[i]-X.ga[i]]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]);
  /* v1.91.514 (Man: "fix the loss review" — it ran two screens): the style matchup stays open, the stat side-by-side folds */
  return `<section class="lcmp px"><b class="lwh">Fighting styles</b>${sty||"<p class=\"meta\">No style data for this fight</p>"}</section>
   <details class="lcmpd px"><summary>Stats head to head (at fight time)</summary><div class="lcmp"><div class="lch"><span></span><span>${esc(me.name)}</span><span>${esc(op.name)}</span></div>
    ${bar(X.ea,X.eb,"Overall")}${ATTR_GROUPS.map(([n],i)=>bar(X.ga[i],X.gb[i],n)).join("")}
    <p class="meta">${weak.length?`They are clearly better at <b>${weak.map(x=>x[0]).join(" · ")}</b>`:"Stats are about even in every area"}${X.eb-X.ea>=.4&&!weak.length?" but they have fought more, and ring experience pushes their overall skill higher":""} · Lv. us ${X.la} · them ${X.lb}</p>
    <p class="meta dim">Overall skill = every stat + ring experience + the bonuses the fight actually used</p>
    ${L.fnum||""}</div></details>`;}
// v1.14 loss review: Kru Daeng on the mindset/training, Rin on the numbers
function lossBody(L,tape){const me=G.F[L.a],op=G.F[L.b];if(!me||!op)return "";const W={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"};const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
  const bt=top(L.B.wl),at=top(L.A.wl);const cp=counterPreset(op);const fix=PRESETS[cp].name;
  const ring={punch:"In the ring, keep the guard high and wait to counter. Don't trade punches with her",kick:"In the ring, close the distance. Don't stand in her kicking range",knee:"In the ring, don't charge into her inside game. Use kicks to control range",elbow:"In the ring, don't charge into her inside game. Use kicks to control range"}[bt[0]];
  const kru=L.od>4?`${op.name} is clearly better than us. No shame losing like this. Raise the overall a bit before taking this level`
    :L.A.sta<30?`Ran out of gas before the end. Add conditioning, and when ahead, order banking points`
    :!L.sc&&op.camp!=="quest"?`We went in knowing nothing about her. Next time scout first, then counter-train`
    :`She won with ${W[bt[0]]} ${ring}. Before you meet again, train "${fix}" for 1–2 weeks to counter it`;
  const rin=G.F.rin.camp==="player"?`The round we lost worst was round ${L.cards.reduce((m,c,i,a)=>c[1]-c[0]>a[m][1]-a[m][0]?i:m,0)+1} · we landed ${L.A.landed}/${L.A.thrown} she landed ${L.B.landed}/${L.B.thrown} · ${W[bt[0]]} landed for her ${bt[1]} times ${at&&at[1]?` times, while our ${W[at[0]]} worked best (${at[1]})`:""}`:null;
  return `<h3>Review: ${esc(me.name)} vs ${esc(op.name)}</h3><div class="meta">Week ${L.wk} · lost ${esc(String(L.type||"").replace(/^ชนะ/,""))} round ${L.round} · round scores ${L.cards.map(c=>`${c[0]}-${c[1]}`).join(" / ")}</div>
   ${whyHTML(L.why)}${tape||""}${lossCmpHTML({...L,fnum:`<div class="lnum"><span>Landed <b>${L.A.landed}</b> : <b>${L.B.landed}</b></span><span>Stamina left <b>${L.A.sta}%</b> : <b>${L.B.sta}%</b></span><span>Knocked down <b>${L.A.kd||0}</b> : <b>${L.B.kd||0}</b></span><span>Their most effective weapon <b>${W[bt[0]]||"-"}</b></span></div>`})}

   <div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${kru}</span></div>
   ${rin?`<div class="ctip big"><img src="${faceSrc("rin","happy")}" alt=""><span><b>Rin:</b> ${rin}</span></div>`:`<p class="meta dim">Hire Rin for detailed numerical analysis</p>`}`;}
function lossRevHTML(){const L=(G.losses||[]).slice().reverse();const i=clamp(UI.revIdx||0,0,Math.max(0,L.length-1));
  return `<h2>Review the loss</h2>${L.length>1?`<div class="seg sm wrap">${L.map((x,k)=>`<button data-act="revpick" data-v="${k}" aria-pressed="${k===i}">Week ${x.wk} ${esc((G.F[x.a]||{}).name||"")}</button>`).join("")}</div>`:""}${L.length?lossBody(L[i],lossTapeBtn(L[i])):"<p class=\"lead\">No losses yet</p>"}`;}
/* v1.91.515 (Man: "ดูเทป should open that fight for real — the gameplay of that bout, with Kru Daeng saying how we should have set it up, the styles,
   the stats in detail, and at each break which corner order we should have picked and why the score went that way"):
   the bout's own events are kept with the loss (last 2 losses only) and played back on the real ring; Kru speaks before the bell, at every break and at the end.
   Nothing is simulated again, so the result can never differ from what happened. */
function tapeMake(U){try{const R=[];let cur=null;const n1=x=>typeof x==="number"?Math.round(x*10)/10:x;
  for(const e of U.shown){if(e.rd){cur=[];R.push(cur);continue;}if(!cur)continue;if(e.bell||e.tired)continue;const o={};for(const k in e){if(k==="bA"||k==="bB"||k==="sc"||k==="cap")continue;const v=e[k];if(v==null||v===false)continue;o[k]=n1(v);}cur.push(o);}
  return {r:U.F.rounds,ev:R,in:(U.rdI||[]).map(x=>x.slice()),cards:U.F.cards.map(c=>[...c]),bg:fightBg(U.b)||"bg_local.webp",tier:U.b.tier||"local"};}catch(e){return null;}}
function tapeOpen(k){const L=G.losses[k];if(!L||!L.tape||!G.F[L.a]||!G.F[L.b])return;const T=L.tape,me=G.F[L.a],op=G.F[L.b];AU.resume&&AU.resume();UI.modal=null;
  const F=newFight(me,op,{seed:1,rounds:T.r,tier:T.tier});F.round=0;F.cards=[];
  UI.fight={b:{a:L.a,b:L.b,tier:T.tier,rounds:T.r,bg:T.bg,watch:true},done:()=>{},stage:"tpre",plan:L.plan||"balanced",tac:{focus:"auto",pace:"steady",target:L.tg||"body"},F,shown:[],pending:[],timer:null,res:null,caption:{text:"Tape of the lost fight · Kru Daeng plays it back",side:""},rng:mulberry32(7),tape:T,loss:L,tr:0};
  FS.init(null,T.bg,me,op);AU.setTempo&&AU.setTempo(104);AU.setHeat&&AU.setHeat(0);render();}
function tapeGo(){const U=UI.fight;if(!U||!U.tape)return;const T=U.tape,n=U.tr+1,E=T.ev[U.tr];if(!E){tapeEnd();return;}const F=U.F;F.round=n;if(FS.ground)FS.ground();if(n===1)AU.startMusic();
  U.pending=[{rd:`Round ${n}`,cap:{text:`Tape · Round ${n}`,side:""},bell:true},...E.map(e=>({...e}))];U.rban={n,t:performance.now(),last:n===T.ev.length&&T.ev.length>1};setTimeout(()=>{if(UI.fight&&UI.fight.rban)render();},1550);
  U.stage="playing";render();tick();}
function tapeRoundEnd(){const U=UI.fight;clearTimeout(U.timer);const T=U.tape,F=U.F;U.tr++;F.cards=T.cards.slice(0,U.tr);const last=U.shown.filter(x=>x.ha!=null).slice(-1)[0];if(last){F.A.hp=last.ha;F.B.hp=last.hb;F.A.sta=last.sa;F.B.sta=last.sb;}
  AU.sfx("bell1");U.stage=U.tr>=T.ev.length?"tdone":"tbreak";U.caption={text:U.stage==="tdone"?"End of tape":"End of round · Kru Daeng pauses the tape",side:""};render();}
function tapeEnd(){const U=UI.fight;if(!U)return;clearTimeout(U.timer);UI.fight=null;UI.revIdx=0;UI.modal={type:"lossrev"};render();}
/* what the tape says about one round, from our side */
function tapeRound(T,i,me){const W={punch:0,kick:0,knee:0,elbow:0},o={la:0,lb:0,kdA:0,kdB:0,wA:{...W},wB:{...W},kdBy:"",kdHp:null,kdCrit:false};let prev=null;
  for(const e of T.ev[i]||[]){if(e.ev==="hit"||e.ev==="counter"){if(e.s==="A"){o.la++;if(e.w)o.wA[e.w]=(o.wA[e.w]||0)+1;}else if(e.s==="B"){o.lb++;if(e.w)o.wB[e.w]=(o.wB[e.w]||0)+1;}prev=e;}
    if(e.ev==="kd"||e.ev==="ko"){const down=e.dn===me.name||e.s==="B";if(down){o.kdA++;if(prev&&prev.s==="B"){o.kdBy=prev.w||"";o.kdCrit=!!prev.crit||prev.ev==="counter";o.kdHp=prev.ha;}}else o.kdB++;}}
  return o;}
function tapePanelHTML(){const U=UI.fight,T=U.tape,L=U.loss,me=G.F[L.a],op=G.F[L.b],X=L.x,WN={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"};
  const kru=t=>`<div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${t}</span></div>`,row=(a,b)=>`<div class="tprow"><small>${a}</small><b>${b}</b></div>`;
  const top=o=>{const e=Object.entries(o).sort((x,y)=>y[1]-x[1])[0];return e&&e[1]?e:null;};
  if(U.stage==="tpre"){const e=X&&X.fa&&X.fb?styleEdge(X.fa,X.fb):0;let adv=null;try{adv=adviseCached(L.a,L.b,T.r);}catch(_){}
    const diff=X&&X.aa?ATTRS.map(([k,n],i)=>[n,X.aa[i],X.ab[i]]):[];
    return `<div class="tapep px"><h3>Before the bell · ${esc(me.name)} vs ${esc(op.name)}</h3>
     ${X&&X.fa&&X.fb?kru(e<0?`${FSTYLE[X.fb]} style beats our ${FSTYLE[X.fa]} style, so we were behind before the bell. Next time use ${fstLoses(X.fb).replace(" and "," or ")}`:e>0?`${FSTYLE[X.fa]} style beats their ${FSTYLE[X.fb]} style. We did not lose on style here; look at the stats and corner orders`:`${FSTYLE[X.fa]} and ${FSTYLE[X.fb]} have no edge on each other. This fight came down to stats and corner orders`):kru("Watch closely which weapon they throw and when")}
     <div class="ctrl"><button class="btn" data-act="tapeend">Close</button><button class="btn primary big" data-act="tapego">Start the tape ▸</button></div>
     ${X?`<div class="tpgrid">${row("Overall skill, us · them",`${X.ea} · ${X.eb}`)}${row("Level, us · them",`${X.la} · ${X.lb}`)}</div>`:""}
     ${diff.length?`<div class="tpstat"><div class="tph"><span></span><span>Us</span><span>Them</span></div>${diff.map(([n,a,b])=>`<div class="${b-a>=1?"lose":a-b>=1?"win":""}"><span>${n}</span><b>${a}</b><b>${b}</b></div>`).join("")}</div><p class="meta">Red = they are clearly ahead · green = we are clearly ahead</p>`:""}
     ${row("In that fight we set",`Plan: ${(PLANS[L.plan]||PLANS.balanced).name}${L.tg&&TGT[L.tg]?` · ${TGT[L.tg]}`:""}`)}
     ${adv&&PLANS[adv.best]?row("Fighting today I would set",`Plan: ${PLANS[adv.best].name} · win chance about ${Math.round(adv.bestRate*100)}%${adv.best===L.plan?" (the old plan was right)":""}`):""}
</div>`;}
  const r=U.tr,c=T.cards[r-1]||[0,0],S=tapeRound(T,r-1,me),ins=T.in[r-1]||["none","none"],lead=T.cards.slice(0,r).reduce((x,k)=>x+k[0]-k[1],0);
  const wb=top(S.wB),why=S.kdA?`We lost this round on a knockdown: ${S.kdA} times ${S.kdBy&&WN[S.kdBy]?` from their ${WN[S.kdBy]}${S.kdCrit?" clean":""}'s`:""}${S.kdHp!=null?` with health around ${Math.round(S.kdHp)}%`:""} · each count gives them +3 points`
    :c[1]>c[0]?`We lost this round because they landed ${S.lb} times, us ${S.la} times ${wb?` · ${WN[wb[0]]} landed most, ${wb[1]} times`:""}`
    :c[0]>c[1]?`We took this round, landed ${S.la} to ${S.lb}${S.kdB?` and we dropped them ${S.kdB} times`:""}`:`This round was even, landed ${S.la} to ${S.lb}`;
  if(U.stage==="tbreak"){const F=U.F,cum={punch:0,kick:0,knee:0,elbow:0};for(let i=0;i<r;i++){const q=tapeRound(T,i,me);for(const k in cum)cum[k]+=q.wB[k]||0;}F.B.wl={...F.B.wl,...cum};
    const nx=T.in[r]||null,ad=cornerAdvice(F);
    return `<div class="tapep px"><h3>Break ${r} · this round ${c[0]}–${c[1]}</h3>${kru(why)}
     <div class="tpgrid">${row("Our order this round",CORNER[ins[0]]?CORNER[ins[0]].name:"Stick to the plan")}${row("Their corner",CORNER[ins[1]]?CORNER[ins[1]].name:"Stick to the plan")}${row("Total score now",lead>0?`we lead by ${lead}`:lead<0?`we trail by ${-lead}`:"Draw")}${row("Stamina left, us · them",`${Math.round(F.A.sta)}% · ${Math.round(F.B.sta)}%`)}</div>
     ${kru(`Next round I would order: ${ad}`)}
     ${nx?row("In that fight we ordered",`${CORNER[nx[0]]?CORNER[nx[0]].name:"Stick to the plan"}${CORNER[nx[0]]&&CORNER[nx[0]].hint?` (${CORNER[nx[0]].hint})`:""}`):""}
     <div class="ctrl"><button class="btn" data-act="tapeend">Close tape</button><button class="btn primary big" data-act="tapego">Watch round ${r+1} ▸</button></div></div>`;}
  return `<div class="tapep px"><h3>End of tape · Lost ${esc(String(L.type||"").replace(/^ชนะ/,""))} round ${L.round}</h3>${kru(why)}
     <div class="tpgrid">${row("Round scores",T.cards.map(k=>`${k[0]}–${k[1]}`).join(" / ")||"-")}${row("Total landed, us · them",`${L.A.landed} · ${L.B.landed}`)}</div>${whyHTML(L.why)}
     <div class="ctrl"><button class="btn primary big" data-act="tapeend">Back to the review</button></div></div>`;}
// v1.34: watch the lost fight with the team: EXP, and she reads that opponent a little better next time
function lossTapeBtn(L){const op=G.F[L.b],me=G.F[L.a];if(!op||!me||op.camp==="quest")return "";const k=G.losses.indexOf(L);
  return L.watched?`<p class="meta goldt center">✓ Watched with the team · ${esc(me.name)} reads ${esc(op.name)} better</p>${L.tape?`<button class="btn tapebtn" data-act="tapeopen" data-v="${k}">Open the tape again ▸</button>`:""}`:`<button class="btn gold tapebtn" data-act="losstape" data-v="${k}">Watch this fight with the team · EXP +25 · learn the opponent</button>`;}
const TAPE_LINE={kati:"I see it now… I rushed back then. Next round I won't make that mistake again",mali:"Ah, Mali sees it! She shifts her shoulder before every strike. Next time Mali will catch it!",rin:"Recorded. The pattern repeated three times. Next time I'll use it against her"};
function coachNote(F,me){const A=F.A,B=F.B,r=F.result,w=r.win==="A",d=r.win==="D",gap=(B.f.a&&A.f.a)?ovr(B.f.a)-ovr(A.f.a):0;
  // v1.82.6: draws are not losses, a clean KO is not "took a beating", and the fix names a real training program
  const W={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"},bt=Object.entries(B.wl).sort((x,y)=>y[1]-x[1])[0],cp=typeof counterPreset==="function"?counterPreset(B.f):null,fix=cp&&PRESETS[cp]?` Try training "${PRESETS[cp].name}"`:"";
  if(w&&/KO|TKO/.test(r.type))return A.hp<55?`Beautiful, ${me.name}! But you took some damage. Rest next week`:`Beautiful finish, ${me.name}! Barely a scratch, train as normal`;
  if(w&&gap>3)return `Beat someone stronger than us. Kru is very proud, ${me.name}!`;
  if(w&&F.cards.every(c=>c[0]>=c[1]))return "Controlled every round. Kru is proud";
  if(w)return A.sta<30?"A win, but nearly out of gas at the end. A bit more conditioning":B.landed>A.landed?"A win, but we took more hits. The guard needs to be tighter":"A win. See which weapon worked and keep training from there";
  if(d)return "A draw, neither win nor loss. The rounds we dropped are what to fix. Take it back next fight";
  if(gap>4)return `${B.f.name} is clearly stronger. No shame in this loss. Raise your overall a bit before facing this level`;
  if(A.sta<30)return "Ran out of gas late. Add conditioning, and when ahead, order a points-safe round";
  if(!scouted(B.f.id)&&B.f.camp!=="quest")return `We didn't know ${B.f.name}'s style going in. Next time watch the tape, then train the counter ${fix}`;
  if(bt&&bt[1]>=3)return `Their ${W[bt[0]]} landed ${bt[1]} times. We need an answer to that.${fix}`;
  if(B.landed>A.landed*1.3)return `Took clearly more hits. In the ring, try ordering Wait and counter, or a range game ${fix}`;
  return "A loss isn't the end. Coach still believes in you. Adjust the plan and come back";}
function rinNote(F){const A=F.A;const best=Object.entries(A.wl).sort((a,b)=>b[1]-a[1])[0];return `Landed ${A.landed}/${A.thrown} times, most effective weapon: ${WNAME[best[0]]} (${best[1]} times)`;}
let LASTF=null; /* v1.80: the last fight, read by the gauntlet to carry HP between bouts */
function fightStart(quick){const U=UI.fight,b=U.b;AU.resume();
  U.F=newFight(b.ev&&typeof loyBoost==="function"?loyBoost(G.F[b.a]):G.F[b.a],G.F[b.b],{seed:(G.seed+G.week*131+b.b.length*7+(b.region?stableHash(b.id):0))>>>0, /* v1.91.47 (playtest): a regional bout fought again in the same week (underground retry) is a new fight, not a replay */rounds:b.rounds,tier:b.tier,planA:U.plan,gprepA:b.gprep||null,forceRage:!quick&&!(G.flags&&G.flags.rageShown)});U.F.dai=(DIFF[G.diff||"normal"]||DIFF.normal).ai;if(b.ev)U.F.ev=1;U.F.live=!quick;
  if(WAI_ACC[b.wai])U.F.A.careMor=WAI_ACC[b.wai];if(WAI_FMOR[b.wai])U.F.A.mor+=WAI_FMOR[b.wai];if(b.cheer)U.F.A.mor+=b.cheer*.01;U.F.A.mor+=trustBonus(G.F[b.a]);{const fam=(G.fam||{})[b.b]||0;if(fam)U.F.A.mor+=fam*.015;}setTactics(U.F,U.tac);if(b.otag||b.cond)applyFlavor(U.F,b);if(b.ev)U.F.A.sta=100;if(typeof crewApply==="function")crewApply(G,U.F.A,b); /* v1.89.31: event bouts ignore camp fatigue — the ladder shows full stamina, so start from it */if(b.carry){U.F.A.hp=Math.min(U.F.A.hp,b.carry.hp);U.F.A.sta=Math.min(U.F.A.sta,b.carry.sta);}if(b.carryB){U.F.B.hp=Math.min(U.F.B.hp,b.carryB.hp);U.F.B.sta=Math.min(U.F.B.sta,b.carryB.sta);} /* v1.91.327: Baiyok keeps her damage through the run */LASTF=U.F;
  if(quick){FS.init(null,fightBg(b)||"bg_local.webp",G.F[b.a],G.F[b.b]);const F=U.F;while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);(U.rdI=U.rdI||[]).push([F.A.instr||"none",F.B.instr||"none"]);const lg=fightRound(F);U.shown.push({rd:`Round ${F.round}`},...lg);}fightEnd();return;}
  FS.init(null,fightBg(b)||"bg_local.webp",G.F[b.a],G.F[b.b]);AU.setTempo(104);AU.setHeat&&AU.setHeat(0);AU.startMusic();
  if(autoOK(U)&&SETTINGS.autoFight){if(autoBig(b))toast("Big fight: AUTO starts off");else U.auto=true;}
  playRound();}
/* v1.91.548 (Man): AUTO — uses her skills and looks after the corner, so a routine bout can just be watched. A tap still does it by hand at any time.
   Remembered between bouts, but a big fight (walk-out music, underground, cup finals) always opens with it off. The corner it gives is worth two of three right (q .5): playing the corner yourself stays better. */
const AUTO_CARE=.5,AUTO_WAIT={1:3200,2:2400,3:1800};
const autoBig=b=>!!b&&(BIGFIGHT(b)||["cupfin","tigerfin"].includes(b.tier)||!!(b.region&&b.region.nlfinal));
function autoOK(U){if(!U||!U.F||U.tape||U.brawl)return false;const b=U.b||{};if(b.watch||(b.dream&&!b.ctrl))return false;return !(typeof gtOn==="function"&&gtOn()&&b.id===GT_BOUT);}
function autoBtn(U){return autoOK(U)?`<button class="btn sm autob${U.auto?" on":""}" data-act="fauto" aria-pressed="${!!U.auto}" title="AUTO handles skills and the corner">${PIX.loop}<span>AUTO</span></button>`:"";}
const autoGain=C=>{const g=C.gain||{};return [g.hp>0?`HP +${g.hp}`:"",g.sta>0?`stamina +${g.sta}`:""].filter(Boolean).join(" · ")||"stamina already full";};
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
  F.tier=F.tier||U.b.tier;const sl=startLine(F,rng);U.pending=[{rd:`Round ${F.round}`,cap:{text:sl.text,side:"",heat:sl.heat},bell:true}];U.rban={n:F.round,t:performance.now(),last:F.round===F.rounds&&F.rounds>1};setTimeout(()=>{if(UI.fight&&UI.fight.rban)render();},1550);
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
function skCostLine(sk,r){const k=skillKind(sk).k,c=SK_COST[k]||SK_COST.atk;if(!c[2])return `<p class="skcost-l">⚡ No stamina cost · restores stamina</p>`;return `<p class="skcost-l">⚡ Stamina cost in fights: ${c.map((v,i)=>`<span class="${i+1===r?"on":""}">Rank ${i+1} · ${v}</span>`).join("")}</p>`;}
function skillBarHTML(){const U=UI.fight,F=U.F;const L=fightSkills(F.A);if(!L.length)return `<span class="meta skhint">No skills yet · level up, then upgrade skills in the fighter info</span>`;const slots=[0,1,2].map(i=>L[i]);
  return `<div class="skbar2" role="group" aria-label="Skills ${F.A.skRound?" (used this round)":""}">${slots.map(k=>{if(!k)return `<span class="skbtn2 empty">Empty</span>`;const c=skCost(k),cd=skCdLeft(F,F.A,k.id),poor=!cd&&staPts(F.A)<c-1e-9;return `<button class="skbtn2 ${k.k}${poor?" poor":""}${cd?" cd":""}" data-act="fskill" data-v="${k.id}" ${cd||F.A.skRound||F.over||poor?"disabled":""} title="${esc(k.name)} · ${esc(SKILL_KIND_NAME[k.k])}${c?` · costs stamina ${c}`:""}${poor?" · not enough stamina":""}${cd?" · rests 1 round":""}">${typeof skaPic==="function"&&hasTree(F.A.f.id)?skaPic(F.A.f.id,skillDef(F.A.f.id,k.id)||k):PIX["sk_"+k.k]}<b>${esc(k.name)}</b><i class="skcost">${cd?"Rest 1 rd":c?`⚡${c}`:"⚡+"}</i></button>`;}).join("")}</div>`;}function sideOf(e,F){if(e.s==="A"||e.s==="B")return e.s;if(e.mside)return e.mside;return e.an===F.A.name?"A":"B";}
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
    else if(e.ev!=="skill"){const sp=spPick({...e},sd,F,U.rng);if(sp&&sp.mv&&sp.mv.lite){FS.special(sp,F.round||1,now);AU.cheer(.6);U.spWait=900;}else if(sp){FS.special(sp,F.round||1,now);const n=F[sp.side].f.name,R=[typeof finWord==="function"&&finWord()?`Here comes her big move!! ${sp.name}!!`:`Here comes the finisher!! ${sp.name}!!`,`${n} unleashes ${sp.name}!! The whole crowd is on its feet!`,`That right there is ${sp.name}!! The real deal, folks!!`];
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
      U.caption={text:typeof finWord==="function"&&finWord()?`${e.an} goes for "${e.skn}"!!`:`${e.an} unleashes "${e.skn}"!!`,side:sd,heat:fightHeat(F)};AU.sfx("kd");AU.cheer(1);wait=2000;}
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
function towelScene(f){const L={kati:["I can still stand, Coach… don't throw in the towel yet.","sad"],mali:["I could keep going! …Why did you throw it?","sad"],rin:["The data said I still had a twelve percent chance… I understand. That doesn't mean I like it.","sad"],ploy:["…First time in my life anyone threw the towel for me. Remember that.","angry"],fah:["I wasn't beaten!! Who threw the towel!! …You, coach? I'm mad at you for three days.","angry"]}[f.id];
  const R={kati:"Your grandpa never had a granddaughter to worry about like this.",mali:"Because I want to see you smiling tomorrow, not lying in a hospital.",rin:"You don't have to like it. Heal first, then argue with me.",ploy:"Remember it. I'll remember you were still standing.",fah:"Three days is fine. Day four, you're back in training."}[f.id]||"It's okay. There's always the next fight.";
  const me=L?{n:f.id,f:L[1],l:"fight",t:L[0]}:{n:"npc",who:f.name,t:"I could still go on… but thank you."};
  return [{n:"coach",t:`I'm sorry, ${f.name}. I couldn't watch you go down again.`},me,{n:"coach",t:R},{n:"nar",t:`${f.name} isn't hurt any worse, but her morale drops by 8`}];}
/* v1.89.11: Valentine brawl — both sides on auto for one round; three times the player can shout from ringside */
const BRAWL_AT=[2,6,9];
function openBrawl(a,b,hard,done){AU.resume&&AU.resume();UI.modal=null;
  UI.fight={b:{a,b,tier:"exhibition",rounds:1,brawl:true,hard,bg:gymBg()},done,stage:"pre",plan:"balanced",tac:{focus:"auto",pace:"steady",target:"body"},F:null,shown:[],pending:[],timer:null,res:null,caption:null,brawl:{sc:0,asked:0,q:null,stopped:false}};
  fightStart(false);}
function brawlPrompt(U){const k=U.brawl.asked,T=BRAWL_TALK[k],who=k===0?U.b.a:k===1?U.b.b:null,rng=mulberry32((U.F.seed||1)+k*97);
  return {ctx:T[0],who,line:who?vx(G,who,BRAWL_MID):"",opts:[...T[1]].sort(()=>rng()-.5)};}
function brawlTalkHTML(){const U=UI.fight,q=U.brawl&&U.brawl.q;if(!q)return "";
  return `<div class="btalk px" role="dialog" aria-label="Shout to stop them"><p class="meta">${esc(q.ctx)}</p>${q.who?`<div class="btline"><img class="face sm" src="${faceSrc(q.who,"angry")}" alt=""><span><b>${esc(G.F[q.who].name)}</b>${esc(q.line)}</span></div>`:""}
   <small class="meta">Shout from ringside (${U.brawl.asked+1}/${BRAWL_AT.length})</small><div class="btopts">${q.opts.map((o,i)=>`<button class="copt" data-act="fbrawl" data-v="${i}">${esc(o[0])}</button>`).join("")}</div></div>`;}
/* v1.91.327 (Man): a box like the quarrel box, but no choices — Baiyok's thoughts about the one in front of her, one line at a time; the fight waits */
const THINK_AT=[2,6,11];
function thinkHTML(){const U=UI.fight,L=U.b.think||[],t=L[U.thinkI||0];if(!t)return "";
  return `<div class="btalk px think" role="dialog" aria-label="Thoughts"><div class="btline"><img class="face sm" src="${faceSrc(t.n||"prod_B",t.f||"sad","fight")}" alt=""><span><b>${esc(G.F[t.n||"prod_B"].name)} · thinking</b><i>${esc(t.t)}</i></span></div><button class="btn sm" data-act="fthink">Tap to continue ▸</button></div>`;}
function thinkNext(){const U=UI.fight;if(!U||U.stage!=="talk"||!U.b.think)return;clearTimeout(U.thinkT);U.thinkI=(U.thinkI||0)+1;U.stage="playing";U.thinkMus=0;fightMusic(U.F);render();U.timer=setTimeout(tick,600);}
function brawlPick(i){const U=UI.fight;if(!U||!U.brawl||!U.brawl.q)return;const o=U.brawl.q.opts[i];if(!o)return;
  U.brawl.sc+=o[1];U.brawl.q=null;U.brawl.asked++;U.caption={text:o[2],side:""};AU.sfx(o[1]>=2?"level":"ui");if(o[1]<0)AU.cheer(.8);
  if(U.brawl.asked>=BRAWL_AT.length&&U.brawl.sc>=5){U.brawl.stopped=true;U.stage="playing";render();U.timer=setTimeout(brawlEnd,1800);return;}
  U.stage="playing";render();U.timer=setTimeout(tick,1600/spdK());}
function brawlEnd(){const U=UI.fight;if(!U||U.stage==="done")return;clearTimeout(U.timer);U.stage="done";const F=U.F;AU.sfx("bell1");
  U.caption={text:U.brawl.stopped?"They both lower their guard at once. The round ends there":"End of the round! Neither gave an inch",side:""};render();}
function brawlDoneHTML(){const U=UI.fight,B=U.brawl;
  return `<div class="res px brawlres"><h3>${B.sc>=5?"You stopped them":"Couldn't stop them"}</h3><p class="meta">${B.sc>=5?"Your words cooled them both down":"Neither of them listened to you"} · This bout doesn't count and nobody gets hurt</p>
   <button class="btn primary big" data-act="fbrawldone">Continue ▸</button></div>`;}
function fightEnd(){const U=UI.fight;if(U.brawl){brawlEnd();return;}U.stage="done";{const w=U.F.result.win;U.bubble=postBubble(U.F.B.f,w==="A"?"lose":w==="B"?"win":"draw",(U.F.seed>>>3)+G.week+[...U.F.B.f.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,0)+(G.cal||[]).length*7,U.F.A.f);}AU.startMusic("hub");if(!(FS.kw&&FS.kw.mine&&FS.kw.on))setTimeout(()=>AU.sfx(U.F.result.win==="A"?"win":U.F.result.win==="B"?"lose":"bell1"),200);
  const me=G.F[U.b.a];if(me.injury&&!U.b.ev)me.trust=clamp(me.trust-12,0,100);
  U.res=applyResult(G,U.F,U.b);if(!U.b.ev)U.b.fought=1;/* v1.91.593: see fixSave */if(U.b.dm)U.b.result=dmWinFrom(U.F);if(!U.b.ev)me.prepBonus=false;if(U.b.tier==="final"||U.b.tier==="semi")finishBracket(G,U.b,U.F);
  const r=U.F.result;if(FS.A){if(r.win==="A"){FS.A.win=true;FS.A.anim="win";}else if(r.win==="B"){FS.B.win=true;FS.B.anim="win";}}
  AU.cheer(r.win==="A"?1:.4);
  U.caption={text:r.win==="A"?`${me.name} wins! ${r.type}`:r.win==="D"?"A draw":`${G.F[U.b.b].name} wins · ${r.type}`,side:r.win==="A"?"A":"B"};
  if(!U.b.ev)G.log.push(`${me.name} ${r.win==="A"?"Win":r.win==="B"?"Loss":"Draw"} ${G.F[U.b.b].name} (${r.type})`);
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
  playScene([{n:id,f:mood,l:"casual",t:(((res.c||0)>1||res.n)&&res.t!=="dislike"&&giftAgainLine(id,res.t,Math.max(res.n||0,(res.c||1)-1),res.g))||(GIFTS[res.g].souv&&souvLine(id,res.g,res.t))||(GIFT_TALK_PERSONAL[id]&&GIFT_TALK_PERSONAL[id][res.g])||((GIFT_TALK[id]&&GIFT_TALK[id][res.g])||GIFT_LINES[id][res.t])},{n:"nar",t:res.gain>0?(res.n>=2?`Bond with ${f.name} +${res.gain} · a bit too often, so it rises less`:`Bond with ${f.name} +${res.gain}`)
      :res.t==="dislike"?`${f.name} accepts it with a smile, but it may not be a favorite · Bond unchanged`:heartCapped(G,f)?`${f.name} is delighted · hearts are full for this chapter`:f.bond>=100?`${f.name} is thrilled · Bond is already maxed`:`${f.name} is happy, but has been getting this a lot lately. Try mixing it up.`},
    ...((()=>{const k=f.giftTot===5?0:f.giftTot===10?1:-1;if(k<0||!GIFT_FREQ[id]||(f.giftFreq||0)>k)return [];f.giftFreq=k+1;
      return [...GIFT_FREQ[id][k].map(s=>({...s,l:"casual"})),k===1?{inject:G2=>{add(G2,id,"bond",3);G2.F[id].morale=Math.min(100,G2.F[id].morale+8);return [{n:"nar",t:`A gift in return from ${f.name} · Bond +3 · Morale: ${f.name} +8`}];}}:{inject:()=>[]}];})()),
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
  loadslot:d=>{backupSlot(+d.v);const s0=loadSlot(+d.v);if(!s0)return;const s=safeFix(s0);if(!s){toast("This save can't be opened in this version. Nothing was deleted");return;}G=s;const pk=G.F.ploy&&G.F.ploy.skills;if(pk&&pk.korat){G.F.ploy.skills={kr_swing:2,captain:1};}UI.slot=+d.v;tabClaim(UI.slot);UI.tab="home";UI.modal=null;UI.advCache={};withArt(()=>{if(opResume())return;AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}maybeWhatsNew();render();});},
  slotdel:()=>{UI.slotDel=!UI.slotDel;UI.delSlot=null;render();},
  askdelslot:d=>{UI.delSlot=+d.v;render();},canceldel:()=>{UI.delSlot=null;render();},
  delslot:()=>{clearSave(UI.delSlot);UI.delSlot=null;UI.slotDel=false;if(!loadSave())UI.modal=null;render();},
  beginNew:i=>{try{MGRP.warm({gender:"m"});MGRP.warm({gender:"f"});}catch(e){}UI.slot=i;UI.modal=null;AU.startMusic("hub");UI.creator={name:"",...CHIBI.randomManager(Math.random),gender:"m",diff:"normal",outfit:"tee",hat:"none",glasses:"none"};UI.modal=null;render();},
  fullscreen:()=>{const d=document,e=d.documentElement,no=()=>toast("This browser can't go full screen — try adding the game to your Home screen instead");
    try{if(fsOn()){(d.exitFullscreen||d.webkitExitFullscreen).call(d);}else{const r=(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:"hide"});if(r&&r.catch)r.catch(no);}}catch(x){no();}},
  copyseed:()=>{const v=G.seedText||String(G.seed);const ok=()=>toast("Seed copied: "+v);try{navigator.clipboard.writeText(v).then(ok,()=>toast("seed: "+v));}catch(e){toast("seed: "+v);}},
  petplay:d=>{const i=+d.v,p=(G.pets||[])[i];if(!p||!petPlay(G,i))return;AU.sfx&&AU.sfx("ui");const PL={cat:"rolls over for belly rubs",dog:"chases a ball around the ring",rooster:"crows a show-off crow and makes everyone laugh",turtle:"pokes its head out for a slow pat"};
    toast(`${p.name} ${PL[p.k]} · ${PETS[p.k].eff}`);save();render();},
  petnamesave:d=>{const p=(G.pets||[])[+d.v];const v=((document.getElementById("petname")||{}).value||"").trim();if(p&&v){p.name=v.slice(0,12);toast(`Name it "${p.name}"`);}UI.modal=UI.modalQ||null;UI.modalQ=null;save();render();},
  cardhint:d=>{const C=CARDS[d.v];if(C)toast(C.g?"This card comes from the gacha":`How to get it: ${C.hint||"keep following the story"}`);},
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
    UI.modal={type:"confirm",title:"Break down into stardust?",ok:`Break down +✦${DUST_OF[C.r]*k}`,no:"Cancel",noAct:"cardinfo",noV:d.v,yes:"carddustok",id:d.v,k,
      html:`<div class="px confirm"><b>${esc(C.t)} ×${k}</b><p class="meta">Stardust +✦ ${DUST_OF[C.r]*k} · spare copies: ${(o.spare||0)-k} left</p><p class="meta">The card itself, its level and its story stay. This can't be undone</p>${(o.lv||1)<CARD_MAX_LV?`<p class="meta goldt">This card can still go up ${CARD_MAX_LV-(o.lv||1)} more level(s) with spares</p>`:""}</div>`};render();},
  cardup:d=>{const C=CARDS[d.v],F=G.F[C.c],b0=F?F.bond||0:0;const lv=levelCard(G,d.v);if(!lv)return;const db=F?Math.round(((F.bond||0)-b0)*10)/10:0;AU.sfx&&AU.sfx("skillup");save();UI.cardFx=d.v;toast(`${C.t} is now Lv.${lv}${db>0?` · ${F.name} bond +${db}`:""}`);UI.modal={type:"card",id:d.v};render();},
  carddustok:()=>{const m=UI.modal;if(!m||m.yes!=="carddustok")return;const d=dustCard(G,m.id,m.k);if(d){AU.sfx&&AU.sfx("gift");save();toast(`Stardust +✦ ${d}`);}UI.modal={type:"card",id:m.id};render();},
  champcg:d=>{UI.modal={type:"champcg",id:d.v};render();},
  cardart:d=>{if(!cardArtOf(d.v)||!art1Open(d.v,(G.cards||{})[d.v]))return;UI.modal={type:"cardart",id:d.v,back:UI.modal&&UI.modal.back};render();},
  cardface:d=>{const A=cardArtOf(d.v),o=(G.cards||{})[d.v];if(!A||!o||!art1Open(d.v,o))return;G.cardArt=G.cardArt||{};const max=art2Open(d.v,o)?2:1,n=((G.cardArt[d.v]||0)+1)%(max+1);if(n)G.cardArt[d.v]=n;else delete G.cardArt[d.v];save();UI.modal={type:"card",id:d.v,back:UI.modal&&UI.modal.back};render();},
  cardart2:d=>{const A=cardArtOf(d.v),o=(G.cards||{})[d.v];if(!art2Open(d.v,o))return;UI.modal={type:"cardart",id:d.v,w:2,back:UI.modal&&UI.modal.back};render();},
  cardplay:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o)return;const bk=UI.modal&&(UI.modal.back||(UI.modal.type==="album"?"album":null));o.seen=true;o.rev=C.rev||0;const ep=(o.lv||1)>=2&&C.lv2;if(ep)o.lvSeen=Math.max(o.lvSeen||1,2);G.cardPend=(G.cardPend||[]).filter(x=>x!==d.v);save();UI.modal=null;const nw=d.from==="new";
    playScene(ep?cardArtSteps(d.v,C.steps).concat([{n:"nar",t:"✦ Epilogue · Lv.2"}],C.lv2):cardArtSteps(d.v,C.steps),()=>{const o2=(G.cards||{})[d.v];if(o2&&!o2.rd){o2.rd=1;save();}UI.modal=nw?((G.cardPend||[]).length?{type:"cardnew"}:null):{type:"card",id:d.v,back:bk};render();},{bg:C.bg,look:"casual",...(C.pv?{fig:{sheet:`rgp_${C.pv}_sheet.webp`,win:true}}:{})});},
  cardspecial:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o||!C.lv3||(o.lv||1)<3)return;const bk=UI.modal&&UI.modal.back;o.lvSeen=3;save();UI.modal=null;playScene([{n:"nar",t:`✦ Special scene · ${C.lv3t||""}`}].concat(C.lv3),()=>{UI.modal={type:"card",id:d.v,back:bk};render();},{bg:C.bg,look:"casual"});},
  cardmg:d=>{const C=CARDS[d.v],o=(G.cards||{})[d.v];if(!C||!o||!C.mg||(o.lv||1)<3)return;BAG.openCard(C.mg,d.v);},
  cardlater:()=>{(G.cardPend||[]).shift();save();UI.modal=(G.cardPend||[]).length?{type:"cardnew"}:null;render();},
  avedit:()=>{try{MGRP.warm(G.avatar);}catch(e){}UI.mgrLastU="";const o={...G.avatar,name:G.player.name,gender:G.player.gender||G.avatar.gender||"m"};UI.creator={...o,orig:o,edit:1,tab:"face"};UI.modal={type:"avedit"};render();},
  mgre:d=>{UI.mgrE=d.v;render();},
  mgrtest:()=>{const c=UI.creator;if(!c)return;c.name=((document.getElementById("pname")||{}).value||c.name||"").trim();const nm=c.name||G.player.name;const look={...c};UI.modal=null;
    playScene([{n:"kati",f:"happy",t:"Manager! I ran all ten laps today!"},{n:"me",mf:"smile",t:"Great work, Kati. Twelve laps tomorrow."},{n:"kati",f:"sad",t:"…Twelve?"},{n:"me",mf:"serious",t:"Your next opponent has the longer reach. You need gas for round five."},{n:"kati",f:"angry",t:"Then you run with me, Manager!"},{n:"me",mf:"surprised",t:"Wait — me too?"},{n:"kati",f:"happy",t:`Yes! Five a.m. at the camp gate, ${nm}!`},{n:"me",mf:"flustered",t:"…Fine. Five a.m. it is."},{n:"me",mf:"sad",t:"(Farewell, sleeping in.)"}],
      ()=>{UI.modal={type:"avedit"};render();},{bg:"gym",mlook:look,look:"casual"});},
  avcancel:()=>{UI.creator=null;UI.modal={type:"settings"};render();},
  avsave:()=>{const c=UI.creator;if(!c||!G)return;const nm=((document.getElementById("pname")||{}).value||"").trim();
    const {name,diff,seed,tab,edit,orig,...look}=c;G.avatar=look;G.player.gender=c.gender||G.player.gender;if(nm)G.player.name=nm.slice(0,14);
    UI.creator=null;UI.modal={type:"settings"};save();render();toast("Character saved");},
  cancelCreate:()=>{AU.startMusic("title");UI.creator=null;render();},
  cset:d=>{if(!UI.creator)return;UI.creator.name=(document.getElementById("pname")||{}).value||UI.creator.name;crSeed();UI.creator[d.k]=d.v;render();},
  crand:()=>{const o=UI.creator||{};crName();crSeed();const c={...o};c.gender=Math.random()<.5?"m":"f";["face","wear","acc"].forEach(k=>crRoll(c,k));c.name=crRandName(c.gender,(o.name||"").trim());UI.creator=c;render();}, /* v1.91.68 (Man): one dice for everything — name, gender, face, outfit, extras */
  mgrshow:()=>{crName();crSeed();SETTINGS.mgrShow=SETTINGS.mgrShow===false;saveSettings();render();}, /* v1.91.68 (Man): the same switch as Settings, right under the dice */
  crreset:()=>{const c=UI.creator;if(!c||!c.orig)return;UI.creator={...c.orig,orig:c.orig,edit:1,tab:c.tab};render();},
  crfull:()=>{if(!UI.creator)return;crSeed();const e=document.getElementById("pname");if(e&&UI.creator)UI.creator.name=e.value;UI.creator.full=1;UI.creator.tab="base";render();},
  cqtab:d=>{if(!UI.creator)return;UI.creator.name=(document.getElementById("pname")||{}).value||UI.creator.name;UI.creator.qtab=d.v;render();},
  ctab:d=>{if(!UI.creator)return;UI.creator.name=(document.getElementById("pname")||{}).value||UI.creator.name;crSeed();UI.creator.tab=d.v;render();},
  startGame:()=>{const c=UI.creator;c.name=((document.getElementById("pname")||{}).value||"").trim()||(c.gender==="m"?"Ton":"Dao");
    crSeed();const {name,diff,seed,...look}=c;G=newGame({name,gender:c.gender,diff:diff||"normal",avatar:look,seed:seedFrom(seed)});if(seed&&!/^\d{1,10}$/.test(seed))G.seedText=seed;G.newsSeen=PATCH.id;genOffers(G);UI.creator=null;UI.tab="home";G.seen.prologue=true;AU.resume();AU.startMusic("date");
    G.gt=1;G.ob=1;G.seen.spot=true; /* v1.91.324: new camps learn by doing (gtour.js) instead of the spotlight tour */vidWarm("kati_meet");if(!opSeen()){G.opf=1;G.opw=1;}opStart(opHome);},
  continue:()=>{let si=0;for(let i=1;i<=SLOTS;i++)if(loadSlot(i)){si=i;break;}if(!si)return;backupSlot(si);const s=safeFix(loadSlot(si));if(!s){toast("This save can't be opened in this version. Nothing was deleted");return;}G=s;UI.slot=si;tabClaim(si);UI.tab="home";UI.modal=null;withArt(()=>{if(opResume())return;AU.startMusic("hub");if(G.ended){UI.ending=endingScene(G);}maybeWhatsNew();render();});},
  exportsave:()=>exportSave(),
  bakslot:d=>{const i=+d.v,b=bakInfo(i);if(!b||loadSlot(i))return;UI.modal={type:"confirm",title:"Restore the old save in this slot?",text:`This save was kept when the game updated (week ${b.week} · v${b.ver}) You'll continue from there.`,yes:"bakslotyes"};UI.bakSlot=i;render();},
  bakslotyes:()=>{const i=UI.bakSlot,b=bakInfo(i);UI.bakSlot=null;if(!b||loadSlot(i))return;try{localStorage.setItem(slotKey(i),b.raw);}catch(e){toast("Couldn't restore");return;}UI.modal=null;ACT.loadslot({v:i});toast(`Restored save slot ${i}`);}, /* v1.91.495: an emptied slot (bankrupt / deleted) can bring back its pre-update copy */
  bakrestore:()=>{const b=bakInfo(UI.slot);if(!b)return;UI.modal={type:"confirm",title:"Restore the pre-update save?",text:`This goes back to week ${b.week} (v${b.ver}). Progress after that in this slot will be lost`,yes:"bakyes"};render();},
  bakyes:()=>{const b=bakInfo(UI.slot);if(!b)return;try{const i=UI.slot;const cur=localStorage.getItem(slotKey(i));localStorage.setItem(slotKey(i),b.raw);const s=safeFix(loadSlot(i));if(!s){localStorage.setItem(slotKey(i),cur);toast("Restore failed. Your current save is untouched");return;}G=s;UI.modal=null;UI.tab="home";save();render();toast("Save restored");}catch(e){}},
  setlang:(d)=>{const v=d.v;if(v===CUR_LANG)return;try{if(G)save();localStorage.setItem("mtm_lang",v);}catch(e){}try{location.hash="lang="+v;}catch(e){}location.reload();},
  settings:()=>{UI.confirmDel=false;UI.setP=null;UI.modal={type:"settings"};render();},setpage:d=>{UI.setP=(d&&d.v)||null;UI.modal={type:"settings"};render();const m=document.querySelector(".modal.m-settings");if(m)m.scrollTop=0;},
  setopt:d=>{SETTINGS[d.k]=!SETTINGS[d.k];saveSettings();if(d.k==="music"){if(!SETTINGS.music)AU.stopMusic();else AU.startMusic(!G?"title":UI.fight&&UI.fight.stage==="playing"?"fight":"hub");}render();},
  askdel:()=>{UI.confirmDel=true;render();},
  delsave:()=>{clearSave();UI.confirmDel=false;UI.modal=null;G=null;UI.title="menu";render();},
  trsel:d=>{UI.trSel=d.v;render();},
  tab:d=>{UI.tab=d.v;UI.campMenu=false;if(d.v!=="home"){UI.campBack=false;CB.cam=CB.from=CB.to=0;}if(d.sub)UI.csub=d.sub;if(G&&(d.v==="train"||d.v==="fights")){G.tut=G.tut||{};G.tut[d.v]=true;}UI.resetScroll=true;render();window.scrollTo(0,0);if(d.sub==="decor")decorSnap();},
  endweek:()=>{if(G.dm&&!G.dm.done&&G.dm.wk===G.week){toast("The Death Match isn't over yet. Finish it first");UI.modal={type:"dm"};render();return;}const todo=weekTodo();
    if(todo.length&&!UI.skipWarn&&SETTINGS.askEnd!==false){UI.modal={type:"endwarn",todo};render();return;}UI.skipWarn=false;endWeek();},
  ewgo:d=>{UI.modal=null;if(d.v==="campact"){UI.tab="home";render();ACT.campacts&&ACT.campacts({});return;}ACT.tab({v:d.v});},
  endgo:()=>{UI.modal=null;UI.skipWarn=true;ACT.endweek();},
  noaskend:d=>{const el=document.querySelector("[data-act=noaskend]");SETTINGS.askEnd=!(el&&el.checked);saveSettings();},
  tview:d=>{UI.tview=d.v;render();},
  tlockall:()=>{const ids=[];roster(G).forEach(f=>{if(!f.injury&&!isAway(G,f.id)&&!trLocked(f)&&!autoOn(f)){f.lockWeek=gameWeek(G);f.drillBonus=0;ids.push(f.id);}});if(!ids.length)return;save();
    /* v1.91.285 (Man): confirm the whole squad from the table — no drill mini-game, a stamp runs down the rows instead */
    UI.stampIds=ids;AU.sfx("plan");ids.forEach((_,i)=>setTimeout(()=>AU.sfx("ui"),i*140));render();setTimeout(()=>{UI.stampIds=null;},1600);toast(`Training confirmed for ${ids.length} fighters in camp`);},
  rsort:d=>{UI.rsortT=Date.now();const S=UI.rsort||{k:"ovr",d:-1};UI.rsort=S.k===d.v?{k:d.v,d:-S.d}:{k:d.v,d:d.v==="name"||d.v==="next"||d.v==="prog"||d.v==="fat"?1:-1};render();},
  fighter:d=>{{const f=G.F[d.id];if(f&&G.newLook&&G.newLook[d.id]&&(d.v==="look"||!(f.camp==="player"&&f.canon&&KIT_MASK[d.id]))){delete G.newLook[d.id];save();}}UI.ptab=d.v||"over";UI.scd=null;UI.look=pLookOf(G.F[d.id]);UI.lookId=d.id;UI.modal={type:"fighter",id:d.id};render();},
  ptab:d=>{UI.ptab=d.v;UI.skSel=null;const id=UI.modal&&UI.modal.id;if(d.v==="look"&&id&&G.newLook&&G.newLook[id]){delete G.newLook[id];save();}render();},
  plook:d=>{UI.look=d.v;const id=UI.modal&&UI.modal.id;UI.lookId=id;const f=id&&G.F[id];if(f&&(f.canon||f.camp==="player"&&CHAMP_IDS.includes(f.id)||id==="prod_B"||id==="pailin")){G.pLook=G.pLook||{};G.pLook[id]=d.v;save();} /* v1.91.388 (player report): Baiyok/Pailin picture did not stick */ /* v1.91.318 (Man): Ploy/Fah before they join keep the outfit picked in their profile too (the Christmas one did not stick on Ploy's character card) */render();},
  albtog:()=>{UI.albAll=!UI.albAll;render();},
  /* v1.91.514 (Man): one tap spends every skill point the way Kru would — carried-in skills first, then the highest row that can be learned now */
  skauto:d=>{const f=G.F[d.id];if(!f)return;const T=hasTree(d.id),P=T?skSnap(d.id):null,li=T?skAimOf(f):-1,n=T?flUp(G,f,li):autoSkills(G,f);UI.skSh=null;if(!n){popToast(li>=0?"This style can't go further yet. Train more stats or pick another style":"No skill can be learned yet — train her stats first");render();return;}
    UI.skSel=null;save();render();if(P)skShow(d.id,P);else{AU.sfx("skillup");popToast(`Skills learned: ${n} steps`,"ok");}},
  learn:d=>{const P=hasTree(d.id)?skSnap(d.id):null,sl=document.querySelector(".sklist"),y=sl?sl.scrollTop:0;if(!learnSkill(G,d.id,d.v))return;save();if(P){UI.skSel=d.id+":"+d.v;render();skShow(d.id,P);return;}
    AU.sfx("skillup");render();skillJuice(d.id,[d.v]);const n=document.querySelector(".sklist");if(n)n.scrollTop=y;},
  rinread:()=>{const n=G.rinNote;if(!n)return;G.rinNote=null;save();playScene(n.steps,()=>{save();render();},{bg:"gym",look:"casual"});},
  skline:d=>{UI.skLine={id:d.id,li:+d.v};UI.skSel=null;AU.sfx("ui");render();},
  skresetask:d=>{const f=G.F[d.id];if(!f)return;UI.modal={type:"skresetask",id:d.id,back:UI.modal};render();},
  skresetgo:()=>{const m=UI.modal;if(!m)return;const f=G.F[m.id];const c=skResetCost(f);if(c&&G.cash<c)return;const n=resetAllSkills(G,m.id);if(!n){UI.modal=m.back||null;render();return;}G.cash-=c;save();UI.modal=m.back||null;toast(`Refunded ${n} points to ${f.name}. Pick a new line now`);render();},
  skresetno:()=>{const m=UI.modal;UI.modal=m&&m.back||null;render();},
  skreset:d=>{const f=G.F[d.id];if(!f||G.cash<SK_RESET_COST)return;const n=resetSharedPath(G,d.id);if(!n)return;G.cash-=SK_RESET_COST;save();toast(`Refunded ${n} points back. Pick a new build path.`);render();},
  sksel:d=>{skAim(d.id,d.v);AU.sfx("ui");render();},
  
  newsok:()=>{const P=PATCHES.find(p=>p.id===(UI.modal&&UI.modal.id))||PATCH;G.newsSeen=P.id;UI.modal=null;save();const N=nextPatch();if(N)UI.modal={type:"whatsnew",id:N.id};render();},
  postersave:d=>{posterSave(d.v);},
  closeModal:()=>{const m=UI.modal;if(m&&m.type==="stylehelp"&&m.back){UI.modal=m.back;render();return;} /* the style help sheet goes back to where it was opened */if(m&&/^xmas(gang|tum)$/.test(m.type)&&typeof xopenHub==="function"&&xmasOf(G)){xopenHub();return;} /* v1.91.379 (Man): ✕ on the Santa siege / fake-reindeer page goes back to the Christmas event page, not the camp */if(m&&m.type==="letter"&&m.box){ACT.mail();return;} /* v1.91.517 (Man): ✕ on any letter opened from the mailbox goes back to the mailbox */if(m&&m.type==="letter"&&G){const x=(G.mail||[]).find(y=>y.id===m.id);if(x&&x.kind==="event"){ACT.mail();return;}} /* v1.91.304 (Man): ✕ on an event page goes back to the mailbox */if(m&&m.type==="winpop"){ACT.winpopgo();return;}if(m&&m.type==="cardnew"){ACT.cardlater();return;} /* v1.91.357: ✕ on "new card" = keep it for later (it used to pop up again every week) */ /* v1.91.282: closing the trophy pop-up any other way still carries on the week (it used to strand the week, and ending it again replayed the bout) */if(m&&m.type==="whatsnew"){if(G){G.newsSeen=PATCH.id;save();}UI.modal=null;render();return;} /* v1.91.192 (Man): closing the update note just closes it — no queue of older notes after */if(m&&m.type==="avedit")UI.creator=null;if(m&&m.type==="loywish"){ACT.lwclose();return;}if(m&&m.type==="waikhru"){if(m.ph==="pick")runWaiKhru(G,"s");ACT.waidone();return;}if(m&&m.type==="lotto"&&typeof ACT.lottoskip==="function"){ACT.lottoskip();return;} /* closing the ticket sheet skips the draw */if(m&&m.back==="album"&&G){ACT.album();return;}if(m&&m.back==="gboxes"&&G){ACT.gboxes();return;}if(m&&m.type==="contest"){ACT.contestdone();return;}if(m&&m.type==="whatsnew"&&G){G.newsSeen=PATCH.id;save();}UI.modal=null;render();if(m&&m.after)m.after();},
  trup:d=>{const f=G.F[d.id];if(!f)return;const P=skSnap(d.id);if(!traitUp(G,d.id))return;save();render();skShow(d.id,P);},
  trait:d=>{const f=G.F[d.id],L=TRAITS[d.id];if(!f||!L||f.camp!=="player")return;const t=L.find(x=>x.id===d.v);if(!t||traitOf(f)===t.id)return;f.trait=t.id;save();render();toast(`${f.name} now uses the hidden power "${t.name}"`);},
  gopen:d=>{GB.box=d.v==="loy"?"loy":d.v==="xmas"?"xmas":d.v==="four"?"four":"n";if(GB.box==="four"&&!(typeof g4On==="function"&&g4On(G))){toast("The Four Regions machine opens once you beat your first regional champion");return;}if(GB.box==="xmas"&&!xmasOn()){toast(xmasSoon()?"The Christmas box opens at noon on 4 Dec":"The Christmas box is closed. See you next year");return;}if(GB.box==="loy"&&!loyFest()){toast(loySoon()?`The Loy Krathong gacha opens ${dayTxt(LOY_FEST.from)}`:"The Loy Krathong machine is closed. See you next festival!");return;}const fromAlb=UI.modal&&UI.modal.type==="album";if(fromAlb)albKeep();GB.st=null;GB.ps=[];UI.gq=false;UI.modal={type:"gbox",back:fromAlb?"album":UI.modal&&UI.modal.type==="gboxes"?"gboxes":null};render();gbPreload();},
  gpull:()=>{if(GB.st)return;const cost=gbCost();if((G.dust||0)<cost){AU.sfx("ui");toast(`Not enough stardust. You need ${cost}✦ · earn it by winning fights, getting new cards and breaking down spares`);return;}
    const r=GB.box==="loy"?loyPull(G):GB.box==="xmas"?xmasPull(G):GB.box==="four"?g4Pull(G):gachaPull(G);if(!r)return;save();const rr=CARDS[r.id].r;
    GB.st={res:r,id:r.id,r:rr,T:gbTimeline(rr),t0:performance.now(),fired:{},upg:rr==="SSR"&&Math.random()<.5};GB.ps=[];UI.gq=false;
    if(RM&&RM.matches)GB.st.t0-=GB.st.T.card;render();},
  gpull10:()=>{if(GB.st)return;const base=GB.box==="loy"?LG_COST:GB.box==="xmas"?XG_COST:GACHA_COST,free=GB.box==="xmas"?(G.xmasFree||0):0,need=base*Math.max(0,10-Math.min(free,10));
    if((G.dust||0)<need){AU.sfx("ui");toast(`Not enough stardust. You need ${need}✦`);return;}const fn=GB.box==="loy"?loyPull:GB.box==="xmas"?xmasPull:GB.box==="four"?g4Pull:gachaPull,L=[];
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
  accept:d=>{const o=G.offers.find(x=>x.id===d.v),result=acceptOffer(G,d.v);UI.modal=null;save();if(!result.ok){toast(result.reason);render();return;}if(typeof signJuice==="function"&&signJuice(o)){render();return;}AU.sfx("sign");toast(`Fight booked: ${G.F[o.a].name} vs ${G.F[o.b].name} week ${o.week}`);render();},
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
  loan:()=>{if(!loanOk(G)){toast(loanTier(G)>=LOAN_TIERS?"All 3 loan tiers used — pay back first":"Not desperate enough to borrow yet");return;}UI.modal={type:"loan"};render();},
  loanyes:()=>{if(!takeLoan(G))return;for(const m of G.mail||[])if(m.kind==="loan"&&!m.done){m.done=true;m.took=true;}UI.modal=null;save();AU.sfx("coin");playScene([{n:"npc",who:"Gold Helmet's goon",t:"Thanks for your business, boss. Interest goes up every four weeks. We'll drop by the market to visit often"},{n:"coach",t:"…Fine. You've got the money, now find a way to pay it back fast before it snowballs"}],()=>render(),{bg:"food",look:"casual"});},
  repayloan:d=>{const a=d&&d.v?+d.v:null;if(repayLoan(G,a)){save();AU.sfx("paid");toast(G.loan>0?`Paid back ${fmt(a)} paid back, still owed ${fmt(G.loan)}`:"Gold Helmet loan fully repaid. You can breathe again");render();}},
  advice:d=>{UI.modal={type:"advice",id:d.id};render();},
  coachsheet:()=>{UI.modal={type:"coachsheet"};render();},
  coachall:()=>{if(!coachAllOn(G))return;const R=roster(G),T=coachAllTodo(R),P=coachAllPlans(R);
    for(const f of T){const A=trainAdvice(f);f.plan.preset=A.p;if(A.p!=="rest")f.plan.intensity=A.i;f.lockWeek=gameWeek(G);f.drillBonus=0;}
    for(const b of P){const c=coachPick(b);b.plan=c.pl;b.tac={...(b.tac||{}),target:c.tg};b.planSet=true;b.autoPlan=true;}
    AU.sfx("plan");UI.modal=null;save();render();toast(`Kru Daeng set it up ${T.length?` · training ${T.length} fighters`:""}${P.length?` · fight plans ${P.length}`:""}`);},
  mastersOpen:()=>{UI.modal={type:"masters"};render();},
  hiremaster:d=>{if(hireMaster(G,d.id,d.v)){AU.sfx("hire");const f=G.F[d.id],M=MASTERS[d.v];UI.cfxIds=[d.id];save();
    UI.modal={type:"campres",k:"master",title:`Invite ${M.name} to teach`,cost:M.cost,cap:`${M.name} passes their art on to ${f.name}`,note:`${f.name} learned from ${M.name} · Skill point +1 · ${M.attrs.map(k=>(ATTRS.find(a=>a[0]===k)||[k,k])[1]).join(" ")} up · Morale +6`};render();}},
  hostshow:()=>{if(hostShow(G)){AU.cheer(1);UI.cfxIds=null;save();UI.modal={type:"campres",k:"hostshow",title:"Host a fight night at Sirichai Gym",cost:SHOW_COST,note:"The yard was packed all night · Fame +3 · camp looks better · everyone's morale +8"};render();}},
  cleardebt:()=>{if(clearDebt(G)){save();playScene(DEBT_CLEAR_SCENE,()=>{add(G,"kati","bond",5);render();},{bg:"gym",look:"casual"});}},
  campacts:()=>{UI.modal={type:"campacts"};render();},
  cstat:d=>{UI.modal={type:"cstat",k:d.v};render();},
  studinfo:()=>{UI.modal={type:"studinfo"};render();},
  campick:d=>{UI.modal.pick=d.v;render();},campback:()=>{UI.modal.pick=null;render();},
  campok:()=>{ACT.campact({v:UI.modal.pick});},
  xloutfit:d=>{if(!XL_LOOK.includes(d.id))return;if(d.v==="xmas"&&!(typeof xmasDressed==="function"&&xmasDressed(d.id)))return;if(d.v==="xfun"&&!(typeof xfunOk==="function"&&xfunOk(G,d.id)))return;if(d.v==="cny"&&!festOwn(G,"cny",{id:d.id}))return;xlOutOf(d.id);G.xlOut[d.id]=d.v;AU.sfx&&AU.sfx("ui");save();render();},olock2:()=>{},
  outfit:d=>{const f=G.F[d.id];if(!f||f.camp!=="player")return;if(d.v!=="base"&&!outfitOk(G,f,d.v))return;f.outfit=d.v;UI.olockHint=null;UI.oUndo=null;AU.sfx&&AU.sfx("ui");save();render();},
  olock:d=>{UI.olockHint={id:d.id,k:d.v};render();},
  outfitundo:()=>{const U=UI.oUndo;if(!U)return;for(const [id,o] of Object.entries(U.was))if(G.F[id])G.F[id].outfit=o;UI.oUndo=null;toast("Everyone is back in their own outfit");save();render();},
  outfitall:d=>{const k=d.v;let n=0;const was={};for(const x of Object.values(G.F))if(x.camp==="player"&&x.canon&&KIT_MASK[x.id]&&(k==="base"||outfitOk(G,x,k))&&x.outfit!==k){was[x.id]=x.outfit||"base";x.outfit=k;n++;}if(n)UI.oUndo={by:d.id,was};
    toast(n?`${OUTFITS[k].name} · now worn by everyone at camp`:"Everyone is already wearing this");AU.sfx&&AU.sfx("wear");save();render();},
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
    UI.modal={type:"confirm",title:"Buy this decoration?",ok:`Buy ${fmt(c)}`,no:"Cancel",yes:"decorbuyok",k:d.k,v:d.v,
      html:`<div class="px confirm"><b>${esc(it.name)}</b><p class="meta">${esc(CAMP_DECOR[d.k].name)} · price ${fmt(c)} · left after: ${fmt(G.cash-c)}</p><p class="meta">Yours to keep; switch back to the old look any time</p></div>`};render();},
  decorbuyok:()=>{const m=UI.modal;if(!m||m.yes!=="decorbuyok")return;const d={k:m.k,v:m.v};UI.modal=null;const c=decorPrice(G,d.k,d.v);if(buyDecor(G,d.k,d.v)){AU.sfx&&AU.sfx("build");save();toast(`Bought "${CAMP_DECOR[d.k].items[d.v].name}" for ${fmt(c)}`);}render();},
  trophy:d=>{UI.modal={type:"trophy",i:+d.v};AU.sfx&&AU.sfx("ui");render();},hallall:d=>{UI.hallAll=UI.hallAll||{};UI.hallAll[d.v]=!UI.hallAll[d.v];render();},
  showcase:()=>{UI.campMenu=false;ccSnapTake();UI.modal={type:"showcase"};render();},
  /* v1.91.211 (Man: couldn't find the camp card) — tapping the camp scene opens a small camp menu; a 📸 chip sits on the scene too */
  campmenu:()=>{UI.campMenu=!UI.campMenu;render();},campback:()=>{cbGo(!UI.campBack);AU.sfx("whup");buzz(8);},
  merchfill:d=>{const [k]=String(d.v).split(":");if(merchBuy(G,d.v)){UI.msel=k;AU.sfx("coin");toast(`Ordered ${merchItem(k).name}. It arrives next week`);}render();},
  merchopen:()=>{UI.campMenu=false;UI.modal=null;UI.csub="merch";merchHelpMaybe();ACT.tab({v:"camp"});},
  merchhelp:()=>{UI.modal={type:"merchhelp"};render();},
  msel:d=>{UI.msel=d.v;render();},
  rambook:d=>{const back=UI.modal&&UI.modal.type==="fighter"?UI.modal.id:null;UI.modal={type:"rambook",back};render();G.ramNew={};save();},
  ramq:d=>{const f=G.F[d.id];if(!f||!ramKnown(f).includes(d.v))return;if(G.ramNew)delete G.ramNew[d.v];let eq=ramEquip(f);if(eq.includes(d.v)){if(eq.length<=1){toast("She needs at least one posture");return;}eq=eq.filter(k=>k!==d.v);}else{if(eq.length>=3){toast("Up to 3 postures · tap one she's carrying to remove it first");return;}eq=[...eq,d.v];}f.ramEq=eq;save();render();},
  merchbuyq:d=>{if(merchBuyQ(G,d.v))toast("Ordered — it arrives next week");render();},
  merchbuy:d=>{if(merchBuy(G,d.v))toast("Ordered — it arrives next week");render();},
  showcaseSave:()=>{campCardSave();},
  xshowAsk:()=>{ccOpt().ask=1;render();},xshowNo:()=>{ccOpt().ask=0;render();},xshowName:()=>{G.flags=G.flags||{};G.flags.xhide=G.flags.xhide?0:1;save();AU.sfx("ui");render();},xshowGo:()=>{xshowSend();},
  obseen:()=>{G.flags=G.flags||{};G.flags.obSeen=1;save();render();},
  
  decorslot:d=>{UI.decorSlot=d.v;AU.sfx&&AU.sfx("ui");render();},
  buyfac:d=>{const before=campLevel(G);if(buyFacility(G,d.v)){save();const after=campLevel(G);AU.sfx(after>before?"level":"build");toast(after>before?`The camp rose to Lv.${after}: ${CAMP_LV_NAME[after]}!`:`Upgraded ${FACILITIES[d.v].name}`);}},
  daeng:()=>{if(upgradeDaeng(G)){save();toast(`Coach Daeng completed training Lv.${G.fac.daeng}`);}},
  useroad:d=>{const f=G.F[d.id];if(!f||trLocked(f)||!PRESETS[d.p])return;f.plan={...f.plan,preset:d.p,intensity:d.i};UI.modal=null;save();toast(`Set ${f.name}: ${planName(d.p,d.i)}. Don't forget to confirm`);},
  equip:d=>{if(toggleEquip(G,d.id,d.v)){AU.sfx("ui");save();render();return;}
    /* v1.91.237 (Man): all slots taken: ask which equipped skill to swap out instead of only a toast */
    const f=G.F[d.id];if(f&&equipped(f).length>=MAX_EQUIP&&f.skills[d.v]>0){UI.modal={type:"skswap",id:d.id,sk:d.v,prev:UI.modal};render();return;}
    toast(`You can equip at most ${MAX_EQUIP} skills. Remove one first`);},
  skswapdo:d=>{const m=UI.modal;if(!m||m.type!=="skswap")return;const f=G.F[m.id];if(f&&toggleEquip(G,m.id,d.v)&&toggleEquip(G,m.id,m.sk)){AU.sfx("ui");save();const nm=(skillDef(m.id,m.sk)||{}).name||"";UI.modal=m.prev||null;render();toast(`Equipped ${nm} equipped in its place`);}},
  skswapclose:()=>{const m=UI.modal;UI.modal=(m&&m.prev)||null;render();},
  hirestaff:d=>{if(hireStaff(G,d.v)){AU.sfx("hire");save();toast(`${STAFF[d.v].name} joined the camp`);render();}},
  hiredept:d=>{if(hireDept(G,d.v)){AU.sfx("hire");save();toast(`${anyStaff(d.v).name} joined the camp`);render();}},
  firedept:d=>{if(fireDept(G,d.v)){save();toast(`Dismissed ${anyStaff(d.v).name}`);render();}},
  staffcourse:d=>{if(staffCourseGo(G,d.v)){AU.sfx("ui");save();toast(`${anyStaff(d.v).name} left for the course`);render();}},
  sttab:d=>{UI.stTab=d.v;render();},
  sgpick:d=>{if(sgPick(G,d.v)){save();toast(`This season's goal: ${SGOAL[d.v].n}`);}render();},
  frnbuild:()=>{if(frnBuild(G)){AU.sfx("build");save();toast(`Foreign-student guest house, level ${G.frn.lv}`);}render();},
  frnhelp:d=>{if(G.frn){G.frn.help=d.v||null;if(d.v&&FRN_HELP[d.v])toast(`${G.F[d.v].name} will help teach the foreign students`);save();}render();},
  campans:d=>{const m=(G.mail||[]).find(x=>x.id===d.id);if(!m)return;if(!clAnswer(G,m,d.v)){toast("Not enough money");return;}save();toast(m.res);render();},
  ybset:d=>{UI.yb[d.id]=+d.v;render();},
  ybgo:()=>ybGo(),
  firestaff:d=>{fireStaff(G,d.v);save();toast(`Dismissed ${STAFF[d.v].name}`);render();},
  paydebt:()=>{if(G.cash<10000)return;const p=Math.min(10000,G.debt);G.cash-=p;G.debt-=p;save();render();},
  sign:d=>{const f=G.F[d.v];if(G.cash<f.fee)return;
    if(!d.ok&&(weeklyNet(G)-f.wage<0||G.cash-f.fee<15000)){UI.modal={type:"signwarn",id:f.id};render();return;}UI.modal=null;G.cash-=f.fee;f.camp="player";f.met=true;spFloor(f);if(f.id==="mali"){G.flags.maliIn=G.week;G.flags.maliInAbs=gameWeek(G);}add(G,f.id,"trust",5);
    if(stageOf(G.week)==="local")G.rank[f.div][f.id]={pts:0,w:0,l:0,d:0};genOffers(G,{midweek:true});save();
    playScene([{n:f.id,f:"happy",l:"train",t:f.id==="mali"?"Pleased to be here! I'll kick Sirichai's name across the whole province~":"Contract done. I'll send the first week's training plan tonight"},
      {n:"kati",f:"happy",l:"train",with:f.id,t:f.id==="mali"?"Welcome, Mali! Our camp won't be lonely anymore!":"Welcome, Rin! …Please don't count how many times my guard drops"}],()=>render(),{bg:"gym",look:"train"});},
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
  scout:d=>{const c=scoutCost(d.v),q=c?tapeQuip(d.v):"";if(!G.F[d.v]||G.cash<c||scouted(d.v))return;const free=rinFree()&&!staffHas(G,"tape");G.cash-=c;if(free)G.rinTapeAbs=gameWeek(G);G.scoutAbs=G.scoutAbs||{};G.scoutAbs[d.v]=gameWeek(G);save();if(UI.modal&&UI.modal.type==="fplan"&&UI.fpDraft&&!UI.fpDraft.hand){/* nothing chosen by hand yet: what the tape says is set */const b=fpBooking(UI.modal.id),A=b&&b.b===d.v?planAdvice(b):null;if(A){UI.fpDraft.plan=A.pl;UI.fpDraft.target=A.tg;}}toast(q?`Tape watched · tape seller: "${q}"`:"Tape scouted, Coach has noted the weak spots");render();},
  corner:d=>{AU.sfx("ui");UI.fight.F.A.instr=d.v;playRound();},
  chint:()=>{UI.fight.hint=!UI.fight.hint;render();},
  repinfo:()=>{UI.modal={type:"repinfo"};render();},
  skdesc:d=>{UI.skOpen=UI.skOpen===d.v?null:d.v;render();},
  cshow:()=>{UI.fight.cshow=!UI.fight.cshow;render();},
  frev:()=>{UI.fight.rev=!UI.fight.rev;render();},
  testsave:()=>{if(!UI.tsAsk){UI.tsAsk=1;render();return;}loadTestSave("test");},
  otip:d=>{UI.modal={type:"otip",id:d.v};render();},
  losstape:d=>{const L=G.losses[+d.v];if(!L||L.watched)return;const me=G.F[L.a],op=G.F[L.b];const W={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"};const bt=Object.entries(L.B.wl||{}).sort((a,b)=>b[1]-a[1])[0];
    L.watched=true;UI.modal=null;
    playScene([{n:"nar",t:`That night the whole camp gathers around the old TV, replaying the fight where ${me.name} lost to ${op.name}, with sticky rice and moo ping in the middle of the circle`},
      {n:"coach",t:`Stop here. Look closely: ${op.name} throws ${bt?W[bt[0]]:"Weapons"} every time we step back. ${G.player.name}, see it?`},
      {n:L.a,f:"sad",l:"casual",t:TAPE_LINE[L.a]||"I see it now. Next time I won't slip up like that"},
      {inject:G2=>{gainXP(G2,me,25);G2.fam=G2.fam||{};G2.fam[L.b]=Math.min(2,(G2.fam[L.b]||0)+1);save();return [{n:"nar",t:`${me.name} EXP +25 · reads ${op.name} better. Next time they meet, her strikes land a little more often`}];}}],()=>{if(L.tape)tapeOpen(G.losses.indexOf(L));else render();},{bg:"gym",look:"casual"});},
  tapeopen:d=>tapeOpen(+d.v),tapego:()=>tapeGo(),tapeend:()=>tapeEnd(),
  lossrev:()=>{UI.revIdx=0;UI.modal={type:"lossrev"};render();},
  stylehelp:d=>{UI.modal={type:"stylehelp",id:d.id,back:UI.modal&&UI.modal.type!=="stylehelp"?UI.modal:null};render();},
  revpick:d=>{UI.revIdx=+d.v;render();},
  cpick:d=>{const U=UI.fight;U.pick=d.v;/* with AUTO on, another order only starts the wait again */if(U.auto&&U.stage==="corner"&&autoOK(U))autoRun(U,AUTO_WAIT[1]);else autoStop(U);render();},
  fauto:()=>{const U=UI.fight;if(!autoOK(U)||(U.stage!=="playing"&&U.stage!=="corner"))return;U.auto=!U.auto;U.F.A.autoSkill=U.auto;if(!autoBig(U.b)){SETTINGS.autoFight=U.auto;saveSettings();}AU.sfx("ui");
    if(U.auto){if(!SETTINGS.autoSeen){SETTINGS.autoSeen=1;saveSettings();toast("AUTO handles skills and the corner. Tap to play it yourself anytime");}if(U.stage==="corner"){autoCorner();return;}}else autoStop(U);render();},
  cauto:()=>{const U=UI.fight,C=U&&U.care;if(!C||C.done)return;C.done=true;C.auto=true;C.q=.99;careApply(U,C);AU.sfx("ui");render();},
  cgo:()=>{const U=UI.fight;if(!U.pick){/* v1.91.41x (Man: players did not know they must pick an order) — show where to pick instead of a dead button */U.flashOpts=Date.now();render();const o=document.querySelector(".corner .opts");if(o)o.scrollIntoView({block:"center",behavior:"smooth"});AU.sfx("miss");toast("Pick an order for the next round first, then start the round");return;}const C=U.care;if(C&&!C.done){C.q=0;C.done=true;applyCare(U.F,0);}AU.sfx("bell1");U.F.A.instr=U.pick;U.pick=null;playRound();},
  coil:()=>{const U=UI.fight,C=U&&U.care;if(!C||C.mode!=="oil"||C.phase!=="rub"||C.done)return;if(performance.now()-C.t0>C.secs*1000){oilFinish();return;}C.taps++;AU.sfx("ui");
    const b=document.querySelector(".oilcombo b");if(b){b.textContent=C.taps;const p=b.parentElement;p.classList.remove("pop");void p.offsetWidth;p.classList.add("pop");}},
  ccard:d=>{const U=UI.fight,C=U.care;if(!C||C.mode!=="card"||C.done)return;const i=+d.v;C.flip=i;C.q=C.deck[i];C.done=true;careApply(U,C);AU.sfx(C.q>1?"level":C.q<0?"miss":"ui");render();},
  care:d=>{const U=UI.fight,C=U.care;if(!C||C.done)return;const i=C.got.length;C.got.push(d.v);const ok=C.need[i]===d.v;AU.sfx(ok?"ui":"miss");
    if(C.got.length>=C.need.length){C.done=true;const n=C.got.filter((g,k)=>g===C.need[k]).length;C.q=n===3?1:n===2?.5:0;if(C.q>=1)U.careOK=(U.careOK||0)+1;{const s0=staPts(U.F.A);applyCare(U.F,C.q);setTimeout(()=>staPop(Math.round(staPts(U.F.A)-s0)),60);}if(C.q>=1){AU.sfx("level");const me=G.F[U.b.a];popToast({kati:"So refreshing!",mali:"Not tired anymore! Let's go!",rin:"Body back to 90%",ploy:"Thank you, my heart's in it",fah:"Okay! Ready to go hard!"}[me.id]||"Refreshed!","good");}}render();},
  towel:()=>{UI.confirmTowel=true;render();},
  towelno:()=>{UI.confirmTowel=false;UI.towelCoach=false;render();},
  towelyes:()=>{UI.confirmTowel=false;UI.towelCoach=false;const U=UI.fight;throwTowel(U.F);U.shown.push({s:"x",t:`${G.F[U.b.a].name}'s corner throws in the towel`});fightEnd();},
  withdraw:()=>{const U=UI.fight;try{AU.startMusic("hub");}catch(e){}G.bookings=G.bookings.filter(x=>x!==U.b);G.rep=Math.max(0,G.rep-1);add(G,U.b.a,"trust",3);
    G.log.push(`${G.F[U.b.a].name} withdraws due to injury`);const done=U.done;UI.fight=null;render();done();},
  fbrawl:d=>brawlPick(+d.v),fthink:()=>thinkNext(),
  fbrawldone:()=>{const U=UI.fight;if(!U||!U.brawl)return;const F=U.F,res={sc:U.brawl.sc,stopped:U.brawl.stopped,hpA:Math.round(F.A.hp),hpB:Math.round(F.B.hp)};const done=U.done;UI.fight=null;AU.startMusic("hub");render();if(done)done(res);},
  fdone:()=>{const done=UI.fight.done,after=UI.fight.afterScene;UI.fight=null;render();playHonorQueue(()=>{if(after)playScene(after,done,{bg:after.bg||"ring",look:"fight"});else done();});},
  gatefree:()=>{G.unlocked=true;try{localStorage.setItem(GATE.key,"1");}catch(e){}save();AU.sfx("level");render();},
  gatego:()=>{const v=((document.getElementById("gatecode")||{}).value||"").toUpperCase().replace(/\s+/g,"");let ok=false;try{ok=btoa(v)===GATE.code;}catch(e){}
    if(ok){G.unlocked=true;try{localStorage.setItem(GATE.key,"1");}catch(e){}UI.gateErr=false;save();AU.sfx("level");toast("Unlocked! Year 2 is ready to play");}else{UI.gateErr=true;AU.sfx("miss");}render();},
  newseason:()=>{if(!gateOpen())return;try{AU.startMusic("hub");}catch(e){}const res=seasonResult().map(r=>({id:r.f.id,name:r.f.name,d:r.d,t:r.t,c:r.c}));const snap=JSON.stringify(G);try{newSeason(G);}catch(e){console.error("newSeason",e);G=JSON.parse(snap);toast("Could not start the new year. Your save is safe. Try again, or tell us on Discord.");render();return;}const T=G.titles[G.titles.length-1];if(T)T.res=res;UI.ending=null;UI.tab="home";UI.advCache={};save();AU.startMusic("hub");
    playScene([{n:"coach",bg:"gym",t:`A new season is here, ${G.player.name}. Rankings reset for everyone, but our camp isn't starting from zero anymore`},
      {n:"kati",f:"happy",l:"train",with:"coach",t:"This year I won't let anyone pass me! Let's go!"}],()=>render(),{bg:"gym",look:"train"});},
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
  AU.startMusic&&AU.startMusic("hub");render();toast(`Test save loaded into slot 3`);}).catch(()=>{UI.tsAsk=0;render();toast("Couldn't load the test save");});}
/* v1.91.71 (dev): "#demo=<name>" loads a prepared test save from saves/<name>.json into slot 3 (asks first) — for Man to play a scene without replaying the whole chapter */
(function(){const m=typeof location!=="undefined"&&(location.hash||"").match(/demo=([a-z0-9_]+)/);if(!m)return;const name=m[1];
  setTimeout(()=>{if(!window.confirm(`Loaded test save "${name}" into save slot 3?
Anything in slot 3 will be replaced`))return;
    fetch(`saves/${name}.json?v=${Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}).then(s=>{if(!s||!s.F||!s.week)throw 0;if(typeof I18N_FIX==="function")s=I18N_FIX(s);fixSave(s);G=s;UI.slot=3;save();UI.modal=null;UI.title=null;UI.tab="home";
      try{history.replaceState(null,"",location.pathname+location.search+(/regiondev/.test(location.hash)?"#regiondev":""));}catch(e){}
      AU.startMusic&&AU.startMusic("hub");render();toast(`Loaded test save "${name}" into slot 3`);}).catch(()=>toast("Couldn't load the test save"));},1800);})();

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
  const mark={20:"Subdistrict cut",40:"District cut",44:"Provincial semi",49:"Provincial final"};const R=roster(G);
  const spr=(id,mode)=>G.F[id]?`<canvas class="tlspr" width="56" height="56" data-sprite="${id}" data-mode="${mode}" aria-label="${esc(G.F[id].name)}"></canvas>`:"";
  const weeks=[st,st+1,st+2,st+3].filter(w=>w<=52).map(w=>{const past=w<now,cur=w===now,abs=abs0+w;
    const fights=past||cur?(G.cal||[]).filter(c=>c.wk===w&&(c.season||1)===S):[];
    const books=!past?(G.bookings||[]).filter(b=>b.week===w&&G.F[b.a]&&G.F[b.a].camp==="player"):[];
    const status=[];if(!past)for(const f of R){const inj=f.injury>0&&w<now+f.injury;const aw=typeof isAway==="function"&&f.awayAbs!=null&&abs<f.awayAbs&&isAway(G,f.id);
      if(inj)status.push(`<span class="tls inj">${faceImg(f,"xs")}<small>🩹 ${esc(f.name)} injured</small></span>`);
      else if(aw)status.push(`<span class="tls away">${faceImg(f,"xs")}<small>${f.awayWhy==="train"?"🎒 "+esc(f.name)+" Training away":"💔 "+esc(f.name)+" Away"}</small></span>`);}
    const T=G.tl&&G.tl[abs];if(past&&T&&T.inj)for(const id of T.inj)if(G.F[id])status.push(`<span class="tls inj">${faceImg(G.F[id],"xs")}<small>🩹 ${esc(G.F[id].name)} injured</small></span>`);
    const ev=calEvents(w);
    const fightRow=fights.map(c=>`<div class="tlf ${c.res==="W"?"w":c.res==="L"?"l":"d"}">${spr(c.a,c.res==="W"?"win":"idle")}<span><b>${esc((G.F[c.a]||{}).name||"")}</b> vs ${esc(c.bn||(G.F[c.b]||{}).name||"")}<small>${esc(c.tierName||(TIER[c.tier]||{}).name||"")}</small></span><i>${c.res==="W"?"Win":c.res==="L"?"Loss":"Draw"}${c.type&&c.res!=="D"?` · ${esc(c.type)}`:""}</i></div>`).join("")
      +books.map(b=>`<div class="tlf nx">${spr(b.a,"guard")}<span><b>${esc(G.F[b.a].name)}</b> vs ${esc(G.F[b.b].name)}<small>${esc(b.title||b.tierName||(TIER[b.tier]||{}).name||"")}</small></span><i>Booked</i></div>`).join("");
    const log=past&&T?`<details class="tllog"><summary>${T.act?`Activity: ${esc(T.act)} · `:""} Cash ${T.inc-T.out>=0?"+":"−"}฿${Math.abs(T.inc-T.out).toLocaleString()}</summary>${T.log&&T.log.length?`<ul>${T.log.map(l=>`<li>${esc(l)}</li>`).join("")}</ul>`:"<p class=\"meta\">Nothing special</p>"}</details>`:past?"<p class=\"meta tlnolog\">No record (before this update)</p>":"";
    return `<section class="tlw ${past?"past":cur?"now":"fut"}"><div class="tlw-h"><b>Week ${w}</b>${cur?"<span class=\"tltag\">Now</span>":""}${mark[w]?`<span class="tlmark">${mark[w]}</span>`:""}${ev.map(e=>`<span class="tlev" title="${esc(e.t)}">${e.ic} ${esc(e.t)}</span>`).join("")}</div>
      ${fightRow||(!status.length&&!log?"<p class=\"meta tlempty\">No fights</p>":"")}${status.length?`<div class="tlst">${status.join("")}</div>`:""}${log}</section>`;}).join("");
  return weeks;}
/* v1.91.477 (Man, journey review): no separate timeline tab — the year chart sits on top of the fights page with this year's goal; tapping a month opens its four weeks in a window */
function fightOverviewHTML(){if(typeof casualOn==="function"&&casualOn(G))return "";const st=tlMonthStart(G.week);
  return storyRoadHTML();}
/* v1.91.478 (Man: "the chart is busy — with ten-plus fighters it will be hard; put it on the rankings page"): the season chart lives under the standings, only fighters with something on (a bout, an injury, time away) get a row, six at most until "show everyone" */
function seasonChartHTML(){if(typeof casualOn==="function"&&casualOn(G))return "";return `<section class="px card fover"><div class="card-h"><h3>Season calendar</h3><span class="meta">Tap a month for its weeks</span></div>${ganttHTML(-99,true)}</section>`;}
function tlMonthBody(m){let st=m.st||tlMonthStart(G.week);st=Math.max(1,Math.min(49,st));const S=G.season||1,mo=Math.floor((st-1)/4)+1;
  return `<div class="tl-nav"><button class="btn sm" data-act="tlmove" data-v="${st-4}" ${st<=1?"disabled":""} aria-label="Previous month">◂</button><div class="tl-t"><b>Month ${mo} · Year ${S}</b><small>Week ${st}–${Math.min(52,st+3)}</small></div><button class="btn sm" data-act="tlmove" data-v="${st+4}" ${st>=49?"disabled":""} aria-label="Next month">▸</button></div><div class="tl-weeks">${tlWeeksHTML(st)}</div>`;}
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
    const bars=runs(fl).map(([a,b,k])=>`<i class="gb ${k}" style="${span(a,b)};grid-row:${ri+3}" title="${k==="inj"?"Injured":k==="tr"?"Training away":"Away"} week ${a}${b>a?"–"+b:""}"></i>`).join("");
    const dots=(G.cal||[]).filter(c=>(c.season||1)===S&&c.a===f.id).map(c=>`<i class="gd ${c.res==="W"?"w":c.res==="L"?"l":"d"}" style="${col(c.wk)};grid-row:${ri+3}" title="Week ${c.wk}: vs ${esc(c.bn||"")} · ${c.res==="W"?"Win":c.res==="L"?"Loss":"Draw"}"></i>`).join("")
      +(G.bookings||[]).filter(b=>b.a===f.id&&b.week>=now).map(b=>`<i class="gd nx" style="${col(b.week)};grid-row:${ri+3}" title="Week ${b.week}: vs ${esc((G.F[b.b]||{}).name||"")}"></i>`).join("");
    return `<span class="gn" style="grid-row:${ri+3}">${faceImg(f,"xs")}<b>${esc(f.name)}</b></span><i class="grow" style="grid-row:${ri+3}"></i>${bars}${dots}`;}).join("");
  const n=R.length,last=n+3;
  const stages=[[1,20,"Subdistrict round"],[21,40,"District round"],[41,52,"Province"]].map(([a,b,t],i)=>`<span class="gst s${i}" style="${span(a,b)};grid-row:1">${t}</span>`).join("");
  const months=Array.from({length:13},(_,i)=>{const a=i*4+1;return `<button class="gm ${a===st?"on":""} ${now>=a&&now<a+4?"cur":""}" style="${span(a,a+3)};grid-row:2" data-act="tlmove" data-v="at${a}" aria-label="Month ${i+1} (week ${a}–${a+3})">${i+1}</button>`;}).join("");
  const cuts=[20,40,44,49].map(w=>`<i class="gcut" style="${col(w)};grid-row:3/${last}"></i>`).join("");
  const sel=st>0?`<i class="gsel" style="${span(st,Math.min(52,st+3))};grid-row:2/${last}"></i>`:"";
  return `<div class="gantt" style="--rows:${n}"><span class="gn gh" style="grid-row:1/3"><small>Year ${S}</small></span>${stages}${months}${sel}${cuts}${rows}<i class="gnow" style="${col(now)};grid-row:2/${last}" title="This week (${now})"></i></div>
   ${compact&&(more>0||UI.ganttAll)?`<button class="linkbtn gmore" data-act="ganttall">${UI.ganttAll?"Only fighters with something on":`Show everyone (${more} fighters)`}</button>`:""}${compact&&!R.length?"<p class=\"meta\">No bouts, injuries or time away this season yet</p>":""}<p class="glegend"><span><i class="gd w"></i>Won</span><span><i class="gd l"></i>Lost</span><span><i class="gd nx"></i>Booked</span><span><i class="gb inj"></i>Injured</span><span><i class="gb tr"></i>Training away</span><span><i class="gb aw"></i>Away</span><span><i class="gnow"></i>This week</span></p>`;}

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
 ["train","🥊","Iron Trainee","training sessions (whole camp)",[30,100,250,500,1000,2000,3500,5000,7500,10000],M=>M.train||0],
 ["landed","💥","Sharpshooter","strikes landed in the ring",[50,200,500,1000,2500,5000,10000,20000,35000,50000],M=>M.landed||0],
 ["wins","🏆","Ring King","more wins",[1,5,10,25,50,100,150,200,300,500],M=>M.wins||0],
 ["kos","⚡","KO Boss","knockout wins",[1,3,5,10,20,35,50,75,100,150],M=>M.kos||0],
 ["streak","🔥","Undying Flame","days played in a row (best)",[2,3,7,14,30,50,100,150,250,365],M=>M.streak||0],
 ["earned","💰","Camp Tycoon","money earned for the camp",[10000,50000,100000,250000,500000,1000000,2000000,3500000,5000000,10000000],M=>M.earned||0],
 ["upsets","🐯","Giant Slayer","wins over stronger fighters",[1,3,5,10,20,35,50,75,100,150],M=>M.upsets||0],
 ["teach","📚","Generous Teacher","weeks teaching the Sunday class",[1,3,5,10,20,30,50,75,100,150],M=>M.teach||0],
 ["merit","🪷","Merit Maker","weeks of morning alms",[1,3,5,10,20,30,50,75,100,150],M=>M.merit||0],
 ["bond","💬","Camp Darling","chats and days together",[3,10,25,50,100,150,250,400,600,1000],M=>(M.chats||0)+(M.hangs||0)],
 ["cards","🃏","Collector","cards in the album",[1,5,10,20,35,50,75,100,140,184],()=>typeof CARDS!=="undefined"?Object.keys(G.cards||{}).filter(k=>CARDS[k]).length:0],
 ["weeks","📅","Never Closing","weeks running the camp",[4,10,26,52,78,104,156,208,260,520],M=>M.weeks||0]];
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
  return `<div class="achwall"><div class="achh"><b>Achievements</b><small>${got}/${ACHV.length*10} levels · each level pays stardust ✦</small></div>
   <div class="achgrid">${L.map(([A,s])=>`<button class="achc${s.lv?"":" off"}" data-act="achinfo" data-v="${A[0]}">${achBadge(A,s.lv)}<b>${A[2]}</b><span class="achbar"><i style="width:${Math.round(s.p*100)}%"></i></span><small>${s.nx?`${achNum(s.v)}/${achNum(s.nx)}`:"All levels done!"}</small></button>`).join("")}</div></div>`;}
function achInfoHTML(k){const A=ACHV.find(a=>a[0]===k);if(!A)return "";const s=achState(A);
  return `<div class="achinfo">${achBadge(A,s.lv,"big")}<h2>${A[2]}</h2><p class="meta">${A[3]} · now ${achNum(s.v)}</p>
   <ol class="achtiers">${A[4].map((x,i)=>`<li class="${i<s.lv?"ok":i===s.lv?"next":""}"><span>Level ${i+1}</span><b>${achNum(x)}</b><small>+${achDust(i+1)} ✦</small></li>`).join("")}</ol></div>`;}
function achCardHTML(a,k){const A=ACHV.find(x=>x[0]===a.k);if(!A)return "";
  return `<div class="whms achnew" style="--k:${k}">${achBadge(A,a.lv,"sm")}<div><b>Unlocked ${A[2]} level ${a.lv}!</b><small>${A[3]} reached ${achNum(A[4][a.lv-1])} · <span class="goldt">+${a.dust} ✦ stardust</span></small></div></div>`;}
Object.assign(ACT,{achinfo:d=>{UI.modal={type:"achinfo",k:d.v};render();}});
const msN=n=>Math.round(n).toLocaleString("en-US");
const MS_DEF=[ /* [key, thresholds, icon, text(n, name), small line] — per-fighter keys start with "f:" */
 ["f:train",[30,60,100,200,300,500,750,1000,1500,2000,3000],"🥊",(n,nm)=>`Training ${nm} trained ${msN(n)} times!`,"Six days a week, every session counts"],
 ["f:landed",[50,100,250,500,1000,2000,3500,5000,10000],"💥",(n,nm)=>`${nm} has landed ${msN(n)} times!`,"Every punch, kick, knee and elbow that landed in the ring"],
 ["f:wins",[1,3,5,10,15,25,50,75,100],"🏆",(n,nm)=>n===1?`${nm} won her first fight!`:`${nm} has won ${n} fights!`,"Every win is built in daily training"],];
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
  return `<div class="whnear"><span>${A[1]}</span><div><small>${A[2]} level ${s.lv+1}: ${achNum(s.nx-s.v)} · ${A[3]}</small><i style="--p:${Math.round(s.p*100)}%"></i></div></div>`;}
const WH_HEAD={ko:["Knockout! {n} brought the whole crowd to its feet","{n} ended it early! This camp bites"],
  win:["{w} win(s)! Your camp is on the rise","{n} took the win! The whole camp is buzzing","Victory! Sirichai's name is ringing out again"],
  record:["New record! The strongest the camp has ever been","Record broken! Highest camp power ever","Never been this strong before!"],
  big:["Your camp got stronger!","A solid week of training","Every drop of sweat counted"],
  small:["Your fighters took another step up","A small step is still a step","Climbing one step at a time"],
  loss:["Losing is fine, stopping is not. Kru Daeng says every champion has lost","Today's bruises are tomorrow's lessons","Fall, then rise. That is a fighter"],
  rest:["Rest is training too: muscles grow while resting","Recharging this week, ready to surge","The body rests, the heart still fights"]};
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
  const ghost=mode==="rocket"?`<i class="wh-ghost" style="--g:${H({pw:prevMax})}"><small>Old best</small></i>`:"";
  const deco=mode==="climb"&&pct>0?`<em class="wh-badge">+${pct}%</em><span class="wh-shine"></span>`:mode==="rocket"?`<em class="wh-rib">New record!</em><span class="wh-shine"></span>`:mode==="bricks"?`<span class="wh-crown"></span><span class="wh-tw" style="--x:-14px;--y:-22px;--dl:0s"></span><span class="wh-tw" style="--x:14px;--y:-28px;--dl:.5s"></span><span class="wh-tw" style="--x:2px;--y:-36px;--dl:.9s"></span>`:"";
  return `<div class="whero m-${mode}${pend?" pend":""}" data-mode="${mode}" data-prev="${H(prev)}"><div class="wh-top"><div class="wh-t"><small>Your camp power</small><b>${head}</b><em>${gain>0?`Your fighters improved by +<b class="whn" data-to="${gain.toFixed(1)}">${gain.toFixed(1)}</b>`:"Nobody trained hard this week"}${pct>0&&chart?` · <span class="nw">up <b class="whn" data-to="${pct}" data-dec="0">${pct}</b>%</span> in ${n-1} weeks`:""}</em></div>
    <span class="wh-streak${st>1?" hot":""}" title="Days played in a row: ${st} days">🔥<b>${st}</b><small>day streak</small></span></div>
   ${!chart?`<div class="wh-delta">Camp power <b class="num">${pts[0].pw.toFixed(1)}</b><i>→</i><b class="num now whn" data-from="${pts[0].pw.toFixed(1)}" data-to="${now.pw.toFixed(1)}">${now.pw.toFixed(1)}</b><small>${pts.length>=3?"Camp power has been flat for weeks — try harder training":"The camp power chart starts from week 3"}</small></div>`
    :`<div class="wh-chart" style="--n:${n}">${ghost}${line}${pts.map((p,i)=>`<div class="wh-bar${i===n-1?" now":""}" style="--h:${H(p)}%;--d:${i*.06}s"><i>${i===n-1?deco:""}<u class="whv">${p.pw.toFixed(1)}</u></i><small>${i===n-1?"Now":`<span class="wl">Week </span>${p.w}`}</small></div>`).join("")}</div>
    <div class="wh-trend"><span>${n-1} weeks ago <b class="num">${pts[0].pw.toFixed(1)}</b></span><i></i><span>Now <b class="num goldt">${now.pw.toFixed(1)}</b></span><em class="${now.pw-pts[0].pw>=0?"up":"dn"}">${now.pw-pts[0].pw>=0?"+":""}${(now.pw-pts[0].pw).toFixed(1)}</em></div>`}
   ${ach.length||ms.length?`<div class="whmsl">${ach.map(achCardHTML).join("")}${ms.map(msCardHTML).join("")}${achMore?`<small class="achmore">Plus ${achMore} more badges · see the trophy room</small>`:""}</div>`:msNearHTML()}</div>`;}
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
const POSTER_VENUE={semi:"Provincial fair ring",final:"Provincial fair ring",champ:"Title-belt ring",tigerfin:"Golden Tiger camp ring",dream:"Dream ring",lab:"Vector test arena"};
const WCLASS={A:{lb:130,kg:58.97,name:"Super featherweight"},B:{lb:118,kg:53.52,name:"Bantamweight"}};
const POSTER_SCALE_PX=pxIcon(["....kkkk....","....kyyk....","..kkkkkkkk..",".kwwwwwwwwk.",".kwkkkkkkwk.",".kwkyyyykwk.",".kwkkkkkkwk.",".kwwwwwwwwk.",".kwwwwwwwwk.",".kkkkkkkkkk.","..kk....kk..","............"],{"k":"#2a2140","w":"#e9e4f5","y":"#ffd34d"});
function posterDue(G){return (G.bookings||[]).find(b=>POSTER(b)&&!b.pst&&G.F[b.a]&&G.F[b.a].camp==="player"&&G.F[b.b]&&b.week>=G.week)||null;}
/* v1.91.512 (Man, with a ONE fight-night poster as the reference): a modern fight-night poster — dark arena, gold light rays,
   both fighters big and half-body as crisp pixel sprites facing each other (red corner left, blue right), ring ropes behind,
   names huge at the bottom with a VS badge, then only weight · rounds, date/time and venue (no undercard, tickets or sponsors) */
function posterCamp(f){return f.camp==="player"?"Sirichai":f.gymName||(f.lab?"Vector":f.canon&&f.camp==="rival"?"Golden Tiger":"");}
function posterSpr(f,cls,w,h){return `<canvas class="ppspr ${cls}" width="${w}" height="${h}" data-sprite="${f.id}" data-mode="guard" data-half="1" data-px="1"${cls==="b"?' data-flip="1"':""} aria-hidden="true"></canvas>`;}
function posterTitle(b){return b.title||(b.tierName)||(TIER[b.tier]&&TIER[b.tier].name)||"Big fight";}
function posterHTML(b,big){const me=G.F[b.a],op=G.F[b.b];if(!me||!op)return "";const C=WCLASS[me.div]||WCLASS.A;
  const when=b.week===G.week?"Tonight!":`In week ${b.week} · Year ${G.season||1}`,ttl=esc(posterTitle(b));
  const S=big?[320,400]:[160,200];
  return `<div class="poster ${big?"big":"sm"}" role="img" aria-label="Fight poster ${ttl} ${esc(me.name)} vs ${esc(op.name)}">
    <div class="pprays" aria-hidden="true"></div><div class="pprope" aria-hidden="true"><i></i><i></i><i></i></div>
    ${posterSpr(me,"a",S[0],S[1])}${posterSpr(op,"b",S[0],S[1])}<div class="ppfade" aria-hidden="true"></div>
    <div class="pptop">${big?`<small>Sirichai Promotions presents</small>`:""}<span class="pplogo"><i>Muay Thai fight night</i><b>${ttl}</b></span></div>
    <div class="ppbot"><div class="ppnames"><b class="ppn a">${esc(me.name)}</b><span class="ppvs">VS</span><b class="ppn b">${esc(op.name)}</b></div>
      <div class="ppcls">${C.lb} lb · ${b.rounds||5} rounds · main event</div>
      <div class="ppwhen">${when}${big?` · 7 pm`:""}</div>
      ${big?`<div class="ppven">${POSTER_VENUE[b.tier]||"Boxing ring"} · wai khru ram muay · live pi-klong band</div>`:""}</div></div>`;}
function posterModalHTML(m){const b=(G.bookings||[]).find(x=>x.id===m.bid);if(!b){UI.modal=null;return "";}
  return `<h2 class="sr">Fight poster</h2>${posterHTML(b,true)}<div class="center endbtns"><button class="btn" data-act="postersave" data-v="${b.id}">Save picture</button><button class="btn primary" data-act="closeModal">Close</button></div>`;}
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
    const u=URL.createObjectURL(bl),a=document.createElement("a");a.href=u;a.download="muaythaimoe_poster.png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast("Poster saved");},"image/png");
  try{const b=(G.bookings||[]).find(z=>z.id===bid);window.MTM_STATS&&MTM_STATS.track("poster_save",{tier:b&&b.tier});}catch(e){}}
/* weigh-in: a stable weight per fighter just under her class limit (Mali 49 kg per the design pack) */
function weighKg(f,c){const C=WCLASS[f.div]||c||WCLASS.A;if(f.id==="mali")return 49.0;let h=0;for(const c of String(f.id))h=(h*31+c.charCodeAt(0))%997;return Math.round((C.kg-.3-(h%12)/10)*10)/10;}
const WEIGH_LINE=["Easy pass, go and eat","Right on the limit, no more sweating needed","No moo kratha tonight","Light on her feet, the legs will be quick"];
function weighHTML(b){if(!POSTER(b))return "";const me=G.F[b.a],op=G.F[b.b],C=WCLASS[me.div]||WCLASS.A;
  return `<div class="weigh px">${POSTER_SCALE_PX}<span><b>Made weight</b> · ${C.lb} lb (${C.kg.toFixed(1)} kg)<small>${esc(me.name)} ${weighKg(me).toFixed(1)} kg · ${esc(op.name)} ${weighKg(op,C).toFixed(1)} kg · ${coachNm()}: ${WEIGH_LINE[(b.week+(G.season||1))%WEIGH_LINE.length]}</small></span></div>`;}
