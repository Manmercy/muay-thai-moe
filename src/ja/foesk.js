/* v1.91.616 (Man, 30 Dec: "their moves shouldn't be the helmet gang's debt punch, all four epics need a style of their own"): every man and woman the camp meets in the four regions
   fights with moves of their own trade. One name for the small fry, a second (a guard) from the right hand up — the same count and strength as before.
   north: Jin Long's gamblers · isan: the temple fair, then Naka's scouts · south: the White Bear crew · central: the obsessed fans */
const FOE_SK={
 jl1:[["電柱折りキック","kick"]],jl2:[["賭場ひっくり返しヒザ","knee"],["札しまいガード"]],jl3:[["オールイン・パンチ","punch"],["胴元のポーカーフェイス"]],
 ep_n1:[["胴元総取りパンチ","punch"]],ep_n2:[["黒革パンチ","punch"]],ep_n3:[["精算ヒザ","knee"],["袖の中の札"]],ep_n4:[["窯焼きエルボー","elbow"],["ニワトリ椀ガード"]],
 ep_n5:[["倍額ギャラパンチ","punch"],["雇われ拳士の守り"]],ep_n6:[["龍の総取りパンチ","punch"],["もう一勝負"]],
 wn1:[["観覧車パンチ","punch"]],wn2:[["焼酎パンチ","punch"],["よろけても倒れない"]],wn3:[["まだら虎の飛びかかりヒザ","knee"],["三連覇の虎皮"]],
 ep_i1:[["即入会パンチ","punch"]],ep_i2:[["コーチの笛キック","kick"]],ep_i3:[["大蛇巻きヒザ","knee"],["ナーガの鱗"]],ep_i4:[["縛りの契約パンチ","punch"],["小さな但し書き"]],
 ru1:[["バーの入口パンチ","punch"]],ru2:[["ベアハッグ・ヒザ","knee"],["熊毛のコート"]],ru3:[["白熊の手","punch"],["冬の熊皮"]],
 ep_s1:[["シベリア風パンチ","punch"]],ep_s2:[["引き波ヒザ","knee"]],ep_s3:[["吹雪パンチ","punch"],["氷点下の血"]],ep_s3b:[["氷のハンマーパンチ","punch"],["雪の壁"]],
 ep_s4:[["白熊の冬眠明け","punch"],["二重の熊毛"]],
 ss1:[["ペンライト連打","punch"]],ss2:[["望遠レンズキック","kick"]],ss3:[["最前列チケット・エルボー","elbow"],["ファンダムの壁"]],
 ep_c1:[["切り抜き編集キック","kick"]],ep_c2:[["ペンライト・コンボ","punch"]],ep_c3:[["界隈追放エルボー","elbow"],["全アカブロック"]],ep_c4:[["裏アカ・エルボー","elbow"],["非公開設定"]]};
if(typeof QK!=="undefined")for(const k in FOE_SK)if(QK[k])QK[k].sk=FOE_SK[k].map(([name,w],i)=>w?{id:`fs_${k}_${i}`,name,k:"atk",w}:{id:`fs_${k}_${i}`,name,k:"def"});
/* v1.91.616: the henchmen's own faces (Codex, 31 Dec 2026, brief 01_Source_Art/Henchmen_Art_Brief): one man per gang plus Naka's scout, a second picture for when he has lost. The bosses keep theirs. */
const FOE_PIC={jl1:"jl_man",jl2:"jl_man",ep_n1:"jl_man",ep_n2:"jl_man",ep_n3:"jl_man",ep_n4:"jl_man",ep_n5:"jl_man",wn1:"fair_man",wn2:"fair_man",ep_i3:"fair_man",ep_i1:"naka_scout",ep_i2:"naka_scout",ep_i4:"naka_scout",
 ru1:"wb_man",ru2:"wb_man",ep_s1:"wb_man",ep_s2:"wb_man",ep_s3:"wb_man",ep_s3b:"wb_man",ss1:"ss_fan",ss2:"ss_fan",ep_c1:"ss_fan",ep_c2:"ss_fan",ep_c3:"ss_fan"};
{const put=(nm,p)=>{if(!nm)return;NPC_IMG.unshift([{test:w=>w===nm},p]);if(typeof NPC_TR!=="undefined")NPC_TR[nm]=p;};
 for(const k in FOE_PIC)if(QK[k])put(QK[k].name,FOE_PIC[k]);
 put("ジンロンの手下","jl_man");put("ナーガのスタッフ","naka_scout");
 /* the bosses under their full names: only Thai players saw them speak */
 for(const [k,p] of [["jl3","hialong"],["ep_n6","hialong"],["wn3","suea"],["ru3","boris"],["ep_s4","boris"],["ss3","sasaeng_boss"],["ep_c4","sasaeng_boss"]])if(QK[k])put(QK[k].name,p);
 /* three of them fought with their boss's body, and his face came up in the skill picture */
 for(const k of ["ep_n5","ep_i3","ep_i4"])if(QK[k])QK[k].sprite=QK[k].sprite.replace(/2$/,"1");
 const cut={jl_man:"npc_jl_man",fair_man:"npc_fair_man",naka_scout:"npc_naka_scout_angry",wb_man:"npc_wb_man",ss_fan:"npc_ss_fan"},ck=cutPortKey;cutPortKey=f=>f&&FOE_PIC[f.kind]?cut[FOE_PIC[f.kind]]:f&&(f.kind==="ss3"||f.kind==="ep_c4")?"npc_sasaeng_boss":ck(f);
 Object.assign(STAND_SCALE,{npc_jl_man:[1.23,.0744,1536],npc_jl_man_lose:[1.23,.0691,1536],npc_fair_man:[1,-.0203,1536],npc_fair_man_lose:[1,-.0203,1536],npc_wb_man:[1.42,.1267,1536],npc_wb_man_lose:[1.36,.1097,1536],npc_ss_fan:[.96,-.044,1536],npc_ss_fan_lose:[.94,-.055,1536],npc_naka_scout:[1.09,.0166,1536],npc_naka_scout_angry:[1.09,.0066,1536]});
 const F=(n,x)=>{STANDFIT["npc_"+n]=[1.333,-.46,x];};F("jl_man",.518);F("jl_man_lose",.527);F("fair_man",.507);F("fair_man_lose",.472);F("wb_man",.499);F("wb_man_lose",.489);F("ss_fan",.527);F("ss_fan_lose",.549);F("naka_scout",.494);F("naka_scout_angry",.489);}
/* the man who has just been beaten stands there while the next one gets ready */
const foeLost=k=>{const p=FOE_PIC[k];return p?{show:[{id:"npc:"+(p==="naka_scout"?"naka_scout_angry":p+"_lose")}]}:{};};
