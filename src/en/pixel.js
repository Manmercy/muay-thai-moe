/* v1.91.541 (a real player's iPhone): iOS limits the memory of all canvases together, and the ones a redraw throws away wait for the garbage collector.
   After a few fights getContext("2d") came back null and the fight screen crashed. Now a canvas that left the page is emptied right away (cvDrop, called by
   render), and if there is still no room that one picture stays blank while the game goes on. */
const CV_GONE=new Set();let cvTm=null,cvLow=0;
function cvSweep(){cvTm=null;for(const c of [...CV_GONE]){CV_GONE.delete(c);if(c.isConnected)continue;const L=c.__ca;if(L){for(const k in L)if(L[k]&&L[k].getContext)L[k].width=L[k].height=0;c.__ca=null;}c.width=c.height=0;}}
function cvDrop(list){let n=0;for(const c of list)if(!c.isConnected){CV_GONE.add(c);n++;}if(n&&!cvTm)cvTm=setTimeout(cvSweep,400);}
function cvBlank(cv){const im=(w,h)=>({width:w=Math.max(1,w|0),height:h=Math.max(1,h|0),data:new Uint8ClampedArray(w*h*4)}),st={canvas:cv,globalAlpha:1,lineWidth:1,imageSmoothingEnabled:false},no=()=>{},
    fn={measureText:()=>({width:0}),getImageData:(x,y,w,h)=>im(w,h),createImageData:(w,h)=>im(w,h)};
  return new Proxy(st,{get:(t,k)=>k in t?t[k]:fn[k]||(/^create/.test(String(k))?()=>({addColorStop:no,setTransform:no}):no),set:(t,k,v)=>{t[k]=v;return true;}});}
if(typeof HTMLCanvasElement!=="undefined"){const P=HTMLCanvasElement.prototype,g0=P.getContext;
  P.getContext=function(t,o){let x=g0.call(this,t,o);if(x||t!=="2d")return x;cvSweep();x=g0.call(this,t,o);if(x)return x;
    if(!cvLow){cvLow=1;try{window.MTM_STATS&&MTM_STATS.track("canvas_low",{});}catch(e){}}return this.__nx||(this.__nx=cvBlank(this));};}
// ================= MUAY THAI MOE v1.2 — PIXEL SYSTEMS =================
const ASSET="a/";
const IMGS={};
function img(name){if(!IMGS[name]){const i=new Image();i.decoding="async";i.src=ASSET+name;IMGS[name]=i;}return IMGS[name];}
const SHEET_IDS=["kati","mali","rin","ploy","fah","pailin"];
const REGIONAL_SPRITE_IDS=new Set(["alicia","baibua","tabtim","chaba"]);
const spriteFile=(name)=>name+(REGIONAL_SPRITE_IDS.has(name.split("_")[0])?".png":".webp");
function preloadCore(){/* v1.87: the title only needs Kati — the rest arrives with the save that uses it */img("kati_sheet.webp");}
// sprite rows in sheets (4 frames each): 0 idle,1 guard,2 step,3 punch,4 knee/kick,5 victory
const ROW={idle:0,guard:1,walk:2,punch:3,knee:4,win:5};
/* v1.91.268: coaches with their own art (Man draws them). Add a key here once a/staff_<key>_sheet.webp (512×768, 4×6 cells of 128) is in the folder; until then the coach keeps the generated sprite. */
const STAFF_ART=["amnat","bunruean","chaloem","danny","james","jan","kenji","marco","noina","nok","oi","paeng","pin","sming","som","tewan","tong","tui","wilai","wit","yai","ying","slamai","skai","sfon","schit","spook"];
const PRESET_ROW={balanced:"cycle",punch:"punch",kick:"knee",knee:"knee",elbow:"punch",defense:"guard",cond:"walk",prep:"guard",rest:"idle"};
const CELL=128;

// ---------- NPC tint (hue rotate saturated non-skin pixels) ----------
const TINTS={};
function hashStr(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
// v1.16: extras use their own 5 base sheets; only the outfit/gloves (red or blue) are re-dyed per fighter
const NPC_HUES=[0,215,130,45,280,22,180,330,95,255];
/* v1.89.14: five more base sheets (green, blue, purple, gold, red) — each re-dyes its own kit colour */
/* v1.91.132 (Man): four more extras — npc11 teal, npc12 purple, npc13 rust (kept as drawn: its kit shares the skin hue), npc14 blue */
const NPC_KIT={npc11:(h,l,s)=>h>.43&&h<.55&&s>.25&&l>.1,npc12:(h,l,s)=>h>.7&&h<.86&&s>.22&&l>.1,npc6:(h,l,s)=>h>.2&&h<.46&&s>.25&&l>.1,npc8:(h,l,s)=>h>.7&&h<.9&&s>.22&&l>.1,npc9:(h,l,s)=>h>.088&&h<.19&&s>.4&&l>.15&&l<.85};
function npcBase(id){const h=hashStr(id),k=(h>>>13)%14;return {base:"npc"+(k>=10?k+1:1+h%10),hue:NPC_HUES[(h>>>5)%NPC_HUES.length],dark:((h>>>9)%7)===0};}
// v1.70: pixel outfits — recolour only the kit (gloves, top, shorts, shoes) of a canon sheet; skin and hair stay
const OUTFITS={
 base:{name:"Signature Kit",sw:null,hint:""},
 sk:{name:"Songkran Floral Kit",h:.9,s:.7,lm:1.2,dots:1,sw:"#e055a8",hint:"Celebrate Songkran with the camp",need:G=>(G.flags.fc_sk||0)>0||!!G.seen.songkran},
 kt:{name:"Loy Krathong Gold Kit",h:.13,s:.78,lm:1.15,sw:"#e8b53a",hint:"Float a krathong with the camp",need:G=>(G.flags.fc_kt||0)>0||!!G.seen.loykrathong},
 ny:{name:"New Year White Kit",h:.6,s:.08,lm:1.55,sw:"#e9ecf2",hint:"Celebrate New Year's Eve together",need:G=>(G.flags.fc_ny||0)>0},
 drum:{name:"Khong Khaek Orange Kit",h:.065,s:.88,lm:1.05,sw:"#ec7a22",hint:"Get an S in the drum minigame",need:G=>(G.flags.bagS||0)>0},
 live:{name:"Bestseller Mint Kit",h:.47,s:.72,lm:1.05,sw:"#2fc4b2",hint:"Get an S on the merch live stream",need:G=>(G.flags.liveS||0)>0},
 tiger:{name:"Tiger-Hunter Black Kit",h:.08,s:.06,lm:.42,sw:"#2a2630",hint:"Beat Ploy in an official fight",need:G=>(G.flags.beat_ploy||0)>0},
 heart:{name:"Pink Heart Kit",h:.95,s:.55,lm:1.35,sw:"#f59cc4",hint:"Bond with this fighter reaches ♥ Lv.11",need:(G,f)=>!!f&&(f.bond||0)>=100},
 champ:{name:"Gold Champion Kit",h:.14,s:.95,lm:1.3,sw:"#ffd34a",hint:"Win the provincial championship",need:G=>Object.values(G.champ||{}).some(id=>G.F[id]&&G.F[id].camp==="player")||(G.titles||[]).some(t=>Object.values(t.champ||{}).some(id=>G.F[id]&&G.F[id].camp==="player"))},
 xmas:{name:"Santa Christmas outfit",sheet:1,dye:{h:.995,s:.82,lm:.95,dots:1},sw:"#d8273a",hint:"Reached 'Songs from the Kids' at Ban Doi Hom School's Christmas party",need:(G,f)=>!!(G&&G.ev&&G.ev.xmas&&(G.ev.xmas.dress||(f&&(G.ev.xmas.dp||{})[f.id])))}, /* v1.91.326: or three Christmas walks with her */
 xfun:{name:"Comedy Christmas Outfit",sheet:1,dye:{h:.33,s:.6,lm:1.0},sw:"#3f9a4c",hint:"A gift in the Christmas night finale (fill the Christmas joy gauge)",need:G=>typeof xfunHave==="function"&&xfunHave(G)}, /* v1.91.483 (Man): Codex's comedy costumes — tree, snowman, reindeer, gift box, gingerbread */
 loy:{name:"Loy Krathong Thai Dress",sheet:1,dye:{h:.37,s:.62,lm:1.0},sw:"#2f8f4a",hint:"Win a bout in the Loy Krathong riverside brawl, then claim it from Auntie Taew's letter",need:(G,f)=>!!(G&&G.ev&&G.ev.loy&&G.ev.loy.dress&&(f?G.ev.loy.dress[f.id]:Object.keys(G.ev.loy.dress).length)) /* v1.91.223: the week-end unlock check asks with no fighter — f.id on null threw every week after Loy Krathong (js_error "f.id", 7+ players) */}}; /* v1.89.27: the real Thai-dress pixel sheet, one girl at a time */
const RB_H=[.93,.06,.14,.33,.55,.75]; /* rainbow bands, top to shoes: pink, orange, yellow, green, sky, violet */
const KIT_MASK={kati:(h,l,s)=>(h<.035||h>.93)&&s>.38&&l>.12&&l<.8,mali:(h,l,s)=>h>.53&&h<.74&&s>.25&&l>.1,rin:(h,l,s)=>h>.2&&h<.45&&s>.25&&l>.08,
 ploy:(h,l,s,fy,fx)=>h>.68&&h<.9&&s>.2&&l>.1&&fy>.4&&fx>.3,fah:(h,l,s,fy)=>h>.088&&h<.17&&l>.1&&((s>.5&&fy>.33)||(s>.22&&l<.55&&fy>.55)),
 /* v1.91.45: the joined regional champions re-dye their kit like the main cast (hair of the same hue is kept out by height/side) */
 baibua:(h,l,s,fy,fx)=>h>.9&&s>.3&&l>.1&&l<.76&&fy>.47&&!(fx<.38&&fy<.66),tabtim:(h,l,s,fy,fx)=>h>.89&&s>.3&&l>.1&&l<.7&&fy>.47&&!(fx<.36&&fy<.52),
 alicia:(h,l,s,fy)=>h>.55&&h<.74&&s>.2&&l>.08&&fy>.46,chaba:(h,l,s,fy,fx)=>h>.42&&h<.6&&s>.15&&l>.05&&fy>.47&&!(fx<.38&&fy<.62)};
function outfitOk(G,f,k){const O=OUTFITS[k];return !!O&&(!O.need||O.need(G,f));}
/* v1.91.620: hair in the colour of the kit (Ploy's side locks, the end of Baibua's ponytail) was dyed where it came down to the height of the gloves; a big piece that starts at the top of the head is hair, all of it (3).
   A glove (4) is one round, full-coloured piece: dyed whole wherever she holds it — it used to change colour when she raised it. Kati's open mouth and her eyes are red like her kit: left alone */
const KIT_HAIR=["ploy","baibua","tabtim","chaba","alicia","fah","kati"];
function kitHair(p,W,HH,FW,FH,M,FACE_RED){const N=W*HH,mk=new Uint8Array(N),st=new Int32Array(N),big=FW*FW/40;for(let m=0;m<N;m++){const i=m*4;if(p[i+3]<10)continue;const r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dd=mx-mn;if(dd<.001)continue;const s=l>.5?dd/(2-mx-mn):dd/(mx+mn);let h=mx===r?(g-b)/dd+(g<b?6:0):mx===g?(b-r)/dd+2:(r-g)/dd+4;if(M(h/6,l,s,1,1))mk[m]=1;}
  for(let m=0;m<N;m++){if(mk[m]!==1)continue;let n=0,q=0,top=1,x0=W,x1=0,y0=HH,y1=0,sat=0;st[n++]=m;mk[m]=2;while(q<n){const a=st[q++],y=((a/W|0)%FH)/FH,X=a%W;if(y<top)top=y;if(X<x0)x0=X;if(X>x1)x1=X;{const Y=a/W|0,i=a*4,mx=Math.max(p[i],p[i+1],p[i+2]),mn=Math.min(p[i],p[i+1],p[i+2]),l=(mx+mn)/510;if(Y<y0)y0=Y;if(Y>y1)y1=Y;sat+=(mx-mn)/255/(l>.5?2.001-2*l:2*l+.001);}if(X&&mk[a-1]===1){mk[a-1]=2;st[n++]=a-1;}if(X<W-1&&mk[a+1]===1){mk[a+1]=2;st[n++]=a+1;}if(a>=W&&mk[a-W]===1){mk[a-W]=2;st[n++]=a-W;}if(a+W<N&&mk[a+W]===1){mk[a+W]=2;st[n++]=a+W;}}
    const bw=x1-x0+1,bh=y1-y0+1,v=top<.36&&n>big?3:n>FW*FW/140&&n<FW*FW/48&&n/bw/bh>.58&&sat/n>.44&&Math.max(bw,bh)<FW*.17?4:n<FW*FW/150&&FACE_RED&&FACE_RED((x0+x1)/2%FW/FW,(y0+y1)/2%FH/FH,n<FW*FW/1100)?3:0;if(v)for(let j=0;j<n;j++)mk[st[j]]=v;}return mk;}
function outfitSheet(f,k,sp){const key=f.id+"|"+k+(sp?"|sp":"");if(TINTS[key])return TINTS[key];const O=OUTFITS[k]&&OUTFITS[k].sheet?OUTFITS[k].dye:OUTFITS[k], /* v1.91.451 (Man): the regional champions wear the Thai and Santa outfits as a re-dye of their own kit for now */M=KIT_MASK[f.id],src=sp||img(spriteFile(f.id+"_sheet"));if(!O||!M||!src.complete||!src.naturalWidth)return src;
  const c=document.createElement("canvas");c.width=src.naturalWidth;c.height=src.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(src,0,0);const FW=c.width/4,FH=c.height/(sp?2:6);
  try{const d=x.getImageData(0,0,c.width,c.height),p=d.data,W=c.width;
    const HR=KIT_HAIR.includes(f.id)?kitHair(p,W,c.height,FW,FH,M,f.id==="kati"&&!sp?(a,b,k)=>a>.38&&a<.7&&b>.31&&(b<.5||k&&a>.46&&b<.56):null):null,TM=O.tm&&O.tm.map(q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16))),TP=O.tp||[0,.55,1],TI=[],TL=[]; /* v1.91.620: a three-tone kit (shade, colour, light) in place of one hue */
    for(let i=0;i<p.length;i+=4){if(p[i+3]<10)continue;const r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dd=mx-mn;if(dd<.001)continue;
      const s=l>.5?dd/(2-mx-mn):dd/(mx+mn);let h=mx===r?(g-b)/dd+(g<b?6:0):mx===g?(b-r)/dd+2:(r-g)/dd+4;h/=6;const px=(i/4)%W,py=Math.floor(i/4/W),fx=(px%FW)/FW,fy=(py%FH)/FH;
      if(!M(h,l,s,fy,fx)&&!(HR&&HR[i>>2]===4))continue;
      if(HR&&HR[i>>2]===3)continue;
      if(TM){TI.push(i);TL.push(l);continue;}
      if(O.dots&&((px*7+py*3)%13===0)&&l>.3){p[i]=255;p[i+1]=250;p[i+2]=240;continue;}
      const L=Math.min(.92,l*O.lm),S=O.s,q=L<.5?L*(1+S):L+S-L*S,pp=2*L-q;const fn=t=>{t=(t+1)%1;return t<1/6?pp+(q-pp)*6*t:t<1/2?q:t<2/3?pp+(q-pp)*(2/3-t)*6:pp;};
      const H=O.rb?RB_H[Math.max(0,Math.min(5,Math.floor((fy-.5)/.4*6)))]:O.h; /* v1.91.468: rainbow outfit — pastel bands from top to shoes */
      p[i]=fn(H+1/3)*255;p[i+1]=fn(H)*255;p[i+2]=fn(H-1/3)*255;}
    if(TI.length){const mk=new Uint8Array(W*c.height);for(const i of TI)mk[i>>2]=1;const Z=Float32Array.from(TL).sort(),lo=Z[(Z.length*.04)|0],hi=Math.max(lo+.05,Z[(Z.length*.93)|0]);let cd=null;if(O.teq){cd=new Float32Array(256);for(const l of TL)cd[(l*255)|0]++;for(let v=1;v<256;v++)cd[v]+=cd[v-1];} /* teq: the same share of black and gold on every girl, however bright her own kit is */
     for(let n=0;n<TI.length;n++){const i=TI[n],m=i>>2;{let k=0;for(let v=-2;v<3;v++)for(let w=-2;w<3;w++)k+=mk[m+v*W+w]||0;if(k<8)continue;} /* lone specks (lips, a shine in the hair) keep their colour */const t=cd?cd[(TL[n]*255)|0]/TL.length:Math.max(0,Math.min(1,(TL[n]-lo)/(hi-lo)));let j=0;while(j<TM.length-2&&t>TP[j+1])j++;const u=(t-TP[j])/(TP[j+1]-TP[j]);for(let z=0;z<3;z++)p[i+z]=TM[j][z]+(TM[j+1][z]-TM[j][z])*u;
      if(O.tstar&&t>.2&&((m/W|0)%FH)/FH>.52&&((m%W)*7+(m/W|0)*13)%61===0){p[i]=255;p[i+1]=244;p[i+2]=255;}}}
    x.putImageData(d,0,0);}catch(e){return src;}
  c._fx=sp?null:(OUTFITS[k]&&OUTFITS[k].fx)||null; /* v1.91.468: the invite outfits carry a small pixel effect, drawn by drawFrame */
  TINTS[key]=c;return c;}
/* v1.89.24: Loy Krathong pixel outfits — every event bout, and off-stage when the gold-tier "Thai dress" toggle is on */
const LOY_SP=["kati","mali","rin","ploy","fah"];
function loyLookNow(){try{if(typeof UI!=="undefined"&&UI.fight&&UI.fight.b)return UI.fight.b.tier==="evloy";return false;} /* v1.91.629: every bout off the calendar (stairs, shadows, bosses, dreams) has b.ev, so the girls were put in the Thai dress there whatever they wore */ /* v1.91.97: Loy Krathong sprites only in the event's own fights */catch(e){return false;}}
/* v1.91.288 Christmas: the Santa sheets (Man's art) — worn as an outfit, and in the Christmas event's own bouts */
function xmasLookNow(){try{return typeof UI!=="undefined"&&!!(UI.fight&&UI.fight.b&&UI.fight.b.xev);}catch(e){return false;}}
const xmasWear=f=>!!f&&LOY_SP.includes(f.id)&&f.canon&&(xmasLookNow()||(f.outfit==="xmas"&&f.camp==="player"));
/* v1.91.326 (Man drew Pailin's and Baiyok's Christmas sprites + specials): they wear them in the event bouts, or whenever their profile look is set to
   Christmas once the outfit is unlocked (they have no Outfit tab — the profile's “คริสต์มาส” button is the switch) */
const xmasKey2=f=>!f?null:f.id==="pailin"?"pailin":(f.sprite==="baiyok"||f.sprite==="baiyok_white")?"baiyok":null;
const xmasWear2=f=>{const k=xmasKey2(f);if(!k)return null;try{if(xmasLookNow())return k;const o=["xmas","base","xfun"].includes(f.outfit)?f.outfit:typeof xlOutOf==="function"?xlOutOf(f.id):"base";return o==="xmas"&&typeof xmasDressed==="function"&&xmasDressed(k==="pailin"?"pailin":"prod_B")?k:null;}catch(e){return null;}};
const xfunWear2=f=>{const k=xmasKey2(f);if(!k||xmasLookNow())return null;try{const o=["xmas","base","xfun"].includes(f.outfit)?f.outfit:typeof xlOutOf==="function"?xlOutOf(k==="pailin"?"pailin":"prod_B"):"base";return o==="xfun"&&typeof xfunHave==="function"&&xfunHave(G)?k:null;}catch(e){return null;}};
/* v1.91.388 (Man, player report): their pixel outfit is its own pick in the "ชุด" tab (G.xlOut), no longer tied to the profile picture */
const loyImg=(id,name,f)=>f&&f.outfit==="xfun"&&f.camp==="player"&&LOY_SP.includes(id)&&!xmasLookNow()&&!loyLookNow()?name.replace(id+"_",id+"_xfun_"):xmasWear(f)?name.replace(id+"_",id+"_xmas_"):LOY_SP.includes(id)&&(loyLookNow()||(f&&f.outfit==="loy"&&f.camp==="player"))?name.replace(id+"_",id+"_loykrathong_"):name;
/* v1.91.206 (Man: draw the men side-on, legs apart when they run) — a code-drawn man in profile, 24x32 pixels per frame, built from
   simple shapes and outlined automatically, laid out as a 512x768 sheet like the girls (row 2 = a 4-frame run, row 5 = arms up). */
const MAN_SHEETS={};
function manShade(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return `rgb(${f(n>>16&255)},${f(n>>8&255)},${f(n&255)})`;}
function manFrame(o,pose,f){const c=document.createElement("canvas");c.width=24;c.height=32;const x=c.getContext("2d");
  const P=(col,X,Y,w=1,h=1)=>{x.fillStyle=col;x.fillRect(X,Y,w,h);};
  const line=(col,a,b,w)=>{const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);for(let i=0;i<=n;i++){const X=Math.round(a[0]+(b[0]-a[0])*i/n),Y=Math.round(a[1]+(b[1]-a[1])*i/n);P(col,X-(w>>1),Y,w,1);}};
  const skin=o.skin||"#e0b48c",skD=manShade(skin,.82),hair=o.hair||"#1b1410",sh=o.outfitColor||"#2f8a4f",shD=manShade(sh,.72),pa=o.pantsColor||"#2c3e6b",paD=manShade(pa,.72),shoe="#2a2024";
  const run=pose==="run",bob=run&&f%2?-1:0,up=pose==="win",short=o.pants==="shorts";
  /* legs: [hip, knee, foot] for the far leg then the near leg */
  const L=run?[[[[10,21],[8,25],[5,28]],[[11,21],[14,25],[16,30]]],[[[10,21],[12,24],[9,26]],[[11,21],[11,26],[11,30]]],
                [[[10,21],[13,25],[15,30]],[[11,21],[8,25],[5,28]]],[[[10,21],[11,26],[11,30]],[[11,21],[12,24],[9,26]]]][f]
              :[[[10,21],[10,26],[10,30]],[[12,21],[12,26],[12,30]]];
  const A=run?[[[10,14],[7,17],[6,20]],[[11,14],[14,17],[16,16]]]:up?[[[10,14],[8,10],[8,6]],[[12,14],[14,10],[15,6]]]:[[[9,14],[8,18],[8,21]],[[12,14],[13,18],[13,21]]];
  const swap=run&&f>=2;const arm=(a,col)=>{line(col,a[0].map((v,i)=>v+(i?bob:0)),a[1].map((v,i)=>v+(i?bob:0)),2);line(skin,a[1].map((v,i)=>v+(i?bob:0)),a[2].map((v,i)=>v+(i?bob:0)),2);};
  const leg=(l,col)=>{line(col,l[0],l[1],3);line(short?skin:col,l[1],l[2],short?2:3);if(short)line(col,l[0],[l[0][0]+(l[1][0]-l[0][0])/2|0,l[0][1]+2],3);P(shoe,l[2][0]-1,l[2][1]-1,4,2);};
  /* far arm and far leg (darker) */
  arm(swap?A[1]:A[0],shD);leg(L[0],paD);
  /* torso, neck, head */
  P(sh,7,13+bob,7,8);P(shD,7,13+bob,1,8);if(o.outfit==="suit"){P("#f2f2f2",12,13+bob,2,4);P("#c8283c",12,14+bob,1,3);}
  if(o.outfit==="polo"||o.outfit==="suit")P(manShade(sh,1.2),9,13+bob,4,1);
  if(o.outfit==="hoodie")P(shD,6,12+bob,3,4);
  P(pa,7,20+bob,7,2);leg(L[1],pa);
  P(skin,9,11+bob,3,2);
  P(skin,7,4+bob,8,8);P(skD,7,10+bob,8,1);P(skin,15,7+bob,1,2);
  P(hair,6,2+bob,9,3);P(hair,6,5+bob,3,4);P(hair,14,3+bob,2,2);
  P("#1a1218",13,7+bob,1,2);P(skD,10,7+bob,1,2);
  if(o.hat==="cap"){const h=o.hatColor||"#c8283c";P(h,6,1+bob,9,3);P(manShade(h,.75),14,3+bob,4,1);}
  if(o.hat==="bucket"){const h=o.hatColor||"#e07020";P(h,6,0+bob,9,4);P(manShade(h,.75),4,3+bob,14,1);}
  /* near arm last (in front of the body) */
  arm(swap?A[0]:A[1],sh);
  /* automatic 1-px dark outline */
  const d=x.getImageData(0,0,24,32),D=d.data,o2=new Uint8ClampedArray(D);const a=(X,Y)=>X>=0&&Y>=0&&X<24&&Y<32&&D[(Y*24+X)*4+3]>0;
  for(let Y=0;Y<32;Y++)for(let X=0;X<24;X++)if(!a(X,Y)&&(a(X-1,Y)||a(X+1,Y)||a(X,Y-1)||a(X,Y+1))){const i=(Y*24+X)*4;o2[i]=26;o2[i+1]=16;o2[i+2]=30;o2[i+3]=255;}
  d.data.set(o2);x.putImageData(d,0,0);return c;}
function manSheet(id,o){if(MAN_SHEETS[id])return MAN_SHEETS[id];
  const cv=document.createElement("canvas");cv.width=CELL*4;cv.height=CELL*6;const x=cv.getContext("2d");x.imageSmoothingEnabled=false;
  const k=3.4,w=Math.round(24*k),h=Math.round(32*k),top=Math.round(CELL*.94)-h,left=(CELL-w)>>1;
  for(let r=0;r<6;r++)for(let c=0;c<4;c++){const fr=manFrame(o,r===2?"run":r===5?"win":"idle",c);x.drawImage(fr,c*CELL+left,r*CELL+top+(r!==2&&c%2?1:0),w,h);}
  return MAN_SHEETS[id]=cv;}
/* her sheet in one outfit, whatever day it is here */
function pvoSheet(id,k){const f={id,canon:true,camp:"player",outfit:k},S=LOY_SP.includes(id);if(S&&k==="xmas")return img(id+"_xmas_sheet.webp");if(S&&k==="xfun")return img(id+"_xfun_sheet.webp");if(S&&k==="loy")return img(id+"_loykrathong_sheet.webp");if(S&&OUTFITS[k]&&OUTFITS[k].art)return img(id+"_"+k+"_sheet.webp");return OUTFITS[k]&&k!=="base"?outfitSheet(f,k):img(spriteFile(id+"_sheet"));}
function sheetFor(f){
  {const k2=xmasWear2(f);if(k2)return img(k2+"_xmas_sheet.webp");const k3=xfunWear2(f);if(k3)return img(k3+"_xfun_sheet.webp");}
  if(xmasWear(f))return img(f.id+"_xmas_sheet.webp");
  if(f.canon&&f.outfit==="xfun"&&f.camp==="player"&&LOY_SP.includes(f.id)&&!loyLookNow())return img(f.id+"_xfun_sheet.webp");
  if(f.canon&&LOY_SP.includes(f.id)&&loyLookNow())return img(f.id+"_loykrathong_sheet.webp");
  if(f.canon&&f.camp==="player"&&LOY_SP.includes(f.id)&&OUTFITS[f.outfit]&&OUTFITS[f.outfit].art)return img(f.id+"_"+f.outfit+"_sheet.webp"); /* v1.91.590: festival outfits with their own sheets (festfx.js) */
  if(f.canon){if(f.outfit==="loy"&&f.camp==="player"&&LOY_SP.includes(f.id))return img(f.id+"_loykrathong_sheet.webp");if(f.outfit&&f.outfit!=="base"&&f.camp==="player"&&OUTFITS[f.outfit])return outfitSheet(f,f.outfit);return img(spriteFile(f.id+"_sheet"));}
  if(f.manLook)return manSheet(f.id,f.manLook);
  if(f.sprite==="tani"&&typeof taniFit==="function"&&taniFit()!=="base")return img(TANI_FITS[taniFit()].sheet); /* v1.91.339 (Man): Nang Tani dresses for Christmas in the dream fights during the festival, once she has her present (v1.91.340) */
if(f.sprite&&f.pvo)return pvoSheet(f.sprite,f.pvo); /* v1.91.629: a shadow of another player's fighter, in the outfit that player gave her */
  if(f.sprite)return f.tintHue!=null?spriteTint(f.sprite,f.tintHue):img(f.sprite+"_sheet.webp"); // v1.23: gang, roosters, bulls · v1.89.24: tintHue re-dyes the red kit (the krathong thief)
  if(TINTS[f.id])return TINTS[f.id];
  const nb=npcBase(f.id),base=nb.base,blonde=!!(f.prodigy||(f.id||"").startsWith("prod_")),lab=!!f.lab&&!blonde,hue=blonde?42:lab?276:nb.hue,dark=blonde?true:lab?false:nb.dark; /* v1.88: Vector camp fighters wear their black-purple kit */const src=img(base+"_sheet.webp"); /* v1.56: Golden Tiger prodigies: black-gold kit; v1.88: hair dyed silver like Fah */if(!src.complete||!src.naturalWidth)return src;
  const c=document.createElement("canvas");c.width=src.naturalWidth;c.height=src.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(src,0,0);
  try{const d=x.getImageData(0,0,c.width,c.height),p=d.data,th=hue/360;
    for(let i=0;i<p.length;i+=4){if(p[i+3]<10)continue;let r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let l=(mx+mn)/2;const gold=()=>{const L2=Math.min(.86,l*1.45+.3),S2=.07,H2=.66;const q2=L2<.5?L2*(1+S2):L2+S2-L2*S2,p2=2*L2-q2;const f2=t=>{t=(t+1)%1;return t<1/6?p2+(q2-p2)*6*t:t<1/2?q2:t<2/3?p2+(q2-p2)*(2/3-t)*6:p2;};p[i]=f2(H2+1/3)*255;p[i+1]=f2(H2)*255;p[i+2]=f2(H2-1/3)*255;};if(mx===mn){if(blonde&&l>.07&&l<.42)gold();continue;}
      const dd=mx-mn;let s=l>.5?dd/(2-mx-mn):dd/(mx+mn);let h=mx===r?(g-b)/dd+(g<b?6:0):mx===g?(b-r)/dd+2:(r-g)/dd+4;h/=6;
      if(blonde&&l>.07&&l<.42&&!(h>.53&&h<.74&&s>.25)&&!((h<.035||h>.93)&&s>.38)&&(s<.45||(h>.02&&h<.16))){gold();continue;}
      const red=(h<.035||h>.93)&&s>.38&&l>.12&&l<.8,blue=h>.53&&h<.74&&s>.25&&l>.1,kit=NPC_KIT[base]&&NPC_KIT[base](h,l,s);if(base==="npc13"||(!red&&!blue&&!kit))continue; // outfit only: skin & hair stay
      h=th;/* v1.89.27: never dye a kit near-white (Man: no white NPC kits) */if(!dark&&!lab&&l>.78&&s<.35){l=.6;s=Math.max(s,.5);}if(dark){s*=.15;l*=.55;}else if(lab){if(l<.5){s*=.35;l*=.3;}else{s=Math.min(.8,Math.max(s,.55));l=Math.min(.5,l*.6);}} /* black kit, purple highlights */
      const q=l<.5?l*(1+s):l+s-l*s,pp=2*l-q;const fn=t=>{t=(t+1)%1;return t<1/6?pp+(q-pp)*6*t:t<1/2?q:t<2/3?pp+(q-pp)*(2/3-t)*6:pp;};
      p[i]=fn(h+1/3)*255;p[i+1]=fn(h)*255;p[i+2]=fn(h-1/3)*255;}
    x.putImageData(d,0,0);}catch(e){}
  TINTS[f.id]=c;return c;}
function spriteTint(sp,hue){const key=sp+"|h"+hue;if(TINTS[key])return TINTS[key];const src=img(sp+"_sheet.webp");if(!src.complete||!src.naturalWidth)return src;
  const c=document.createElement("canvas");c.width=src.naturalWidth;c.height=src.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(src,0,0);const th=hue/360;
  try{const d=x.getImageData(0,0,c.width,c.height),p=d.data;
    for(let i=0;i<p.length;i+=4){if(p[i+3]<10)continue;const r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dd=mx-mn;if(dd<.001)continue;
      const s=l>.5?dd/(2-mx-mn):dd/(mx+mn);let h=mx===r?(g-b)/dd+(g<b?6:0):mx===g?(b-r)/dd+2:(r-g)/dd+4;h/=6;if(!((h<.035||h>.93)&&s>.38&&l>.08&&l<.62))continue;
      const q=l<.5?l*(1+s):l+s-l*s,pp=2*l-q;const fn=t=>{t=(t+1)%1;return t<1/6?pp+(q-pp)*6*t:t<1/2?q:t<2/3?pp+(q-pp)*(2/3-t)*6:pp;};
      p[i]=fn(th+1/3)*255;p[i+1]=fn(th)*255;p[i+2]=fn(th-1/3)*255;}
    x.putImageData(d,0,0);}catch(e){return src;}
  TINTS[key]=c;return c;}
function drawFrame(ctx,sheet,row,col,cx,footY,h,flip,alpha){
  if(!sheet||(sheet.complete===false)||(!sheet.width&&!sheet.naturalWidth))return;
  if(FS.clean)sheet=shNo(sheet);const sc=h/CELL,W=sheet.naturalWidth||sheet.width,wide=sheet._cw?sheet._cw>CELL:(W===1536||W===3072),cw=wide?384:CELL,ch=wide?192:CELL,fy=wide?184:CELL*.94,k=sheetK(sheet,wide); /* v1.91.62: wide 384×192 cells (foot at 184) for specials whose dashes/trails don't fit a 128 cell */
  ctx.save();ctx.globalAlpha=alpha??1;ctx.translate(cx,footY);if(flip)ctx.scale(-1,1);
  if(sheet._fx&&typeof outfitFx==="function")try{outfitFx(ctx,sheet._fx,h,cx,0);}catch(e){}ctx.drawImage(sheet,col*cw*k,row*ch*k,cw*k,ch*k,-cw*sc/2,-fy*sc,cw*sc,ch*sc);if(sheet._fx&&typeof outfitFx==="function")try{outfitFx(ctx,sheet._fx,h,cx,1);}catch(e){}ctx.restore();}
/* v1.91.41x: a sheet may come at 2x (1024x1536; wide 3072x768) so sprites stay sharp on phones; cells and feet scale with it, game code still thinks in 128 */
/* v1.91.514 (Man: "in the ring the opponent looks bigger, or the funny Christmas suit looks small"): the costume sheets are drawn chibi (big head, small body)
   and many opponent sheets are drawn taller than the girls. In the ring only: the funny suit is drawn 10% bigger, and an opponent whose idle frame stands taller
   than the girls' (≈0.84 of the cell) is brought down toward it (never below 90%). */
/* v1.91.578 (Man: "the sprites are such different sizes"): everybody in the ring, both corners and every costume, is brought to the same standing height (0.85 of the cell); the big ghosts stand a head taller */
function ringK(f){try{if(!f)return 1;const fun=f.camp==="player"&&f.outfit==="xfun"?1.08:1,big=typeof f.sprite==="string"&&f.sprite.startsWith("boss_")?1.14:1,sh=sheetFor(f);if(!sh||(sh.complete===false)||!(sh.naturalWidth||sh.width))return fun*big;
  if(sh._rk!=null)return sh._rk*fun*big;const W=sh.naturalWidth||sh.width,c=Math.round(W/4),cv=document.createElement("canvas");cv.width=c;cv.height=c;const x=cv.getContext("2d",{willReadFrequently:true});x.drawImage(sh,0,0,c,c,0,0,c,c);
  const d=x.getImageData(0,0,c,c).data;let top=-1,bot=-1;for(let y=0;y<c&&top<0;y++)for(let i=0;i<c;i++)if(d[(y*c+i)*4+3]>40){top=y;break;}for(let y=c-1;y>=0&&bot<0;y--)for(let i=0;i<c;i++)if(d[(y*c+i)*4+3]>40){bot=y;break;}
  const h=top>=0?(bot-top+1)/c:.85;sh._rk=Math.max(.9,Math.min(1.08,.85/h));return sh._rk*fun*big;}catch(e){return 1;}}
function sheetK(sheet,wide){if(sheet._k)return sheet._k;const W=sheet.naturalWidth||sheet.width;return W>=(wide?3072:1024)?2:1;}

// ---------- RADAR (Nen-style hexagon) ----------
const RADAR_AX=[["Punch",a=>(a.punch*2+a.power)/3],["Kick",a=>(a.kick*2+a.foot)/3],["Knee-Elbow",a=>(a.knee+a.elbow+a.clinch)/3],
  ["Defense",a=>(a.guard+a.counter+a.foot)/3],["Body",a=>(a.speed+a.stamina+a.dur+a.power)/4],["Mind",a=>(a.iq+a.comp)/2]];
function radarSVG(f,size=220,prev){
  const c=size/2,R=size*.34,col=f.color||"#e23b4e";const pt=(i,v)=>{const ang=-Math.PI/2+i*Math.PI/3;return [c+Math.cos(ang)*R*v,c+Math.sin(ang)*R*v];};
  const cap=typeof stCap==="function"?stCap(f):20,vals=RADAR_AX.map(([,fn])=>clamp(fn(f.a)/cap,0,1)); /* v1.90: scaled to the fighter's ceiling (25 after a limit break) */
  const ring=k=>RADAR_AX.map((_,i)=>pt(i,k).join(",")).join(" ");
  const poly=vals.map((v,i)=>pt(i,v).join(",")).join(" ");
  const pot=RADAR_AX.map((_,i)=>pt(i,clamp(f.potential/cap,0,1)).join(",")).join(" ");
  const labels=RADAR_AX.map(([n,fn],i)=>{const [x,y]=pt(i,1.24);const v=(vals[i]*cap).toFixed(1);const dl=prev?fn(f.a)-fn(prev):0;
    return `<text x="${x}" y="${y-5}" text-anchor="middle" dominant-baseline="middle" class="rl">${n}</text><text x="${x}" y="${y+15}" text-anchor="middle" class="rv">${v}${dl>=.05?`<tspan class="rup"> +${dl.toFixed(1)}</tspan>`:""}</text>`;}).join("");
  const id="rg"+Math.random().toString(36).slice(2,7);
  return `<svg class="radar" viewBox="0 0 ${size} ${size+10}" role="img" aria-label="Stat hexagon chart of ${f.name}">
   <defs><radialGradient id="${id}"><stop offset="0%" stop-color="${col}" stop-opacity=".25"/><stop offset="100%" stop-color="${col}" stop-opacity=".75"/></radialGradient></defs>
   ${[.25,.5,.75,1].map(k=>`<polygon points="${ring(k)}" class="rgrid"/>`).join("")}
   ${RADAR_AX.map((_,i)=>{const [x,y]=pt(i,1);return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" class="rgrid"/>`;}).join("")}
   <polygon points="${pot}" class="rpot"/>
   ${prev?`<polygon points="${RADAR_AX.map(([,fn],i)=>pt(i,clamp(fn(prev)/20,0,1)).join(",")).join(" ")}" class="rprev"/>`:""}
   <polygon points="${poly}" fill="url(#${id})" stroke="${col}" stroke-width="2.5" class="rshape"/>
   ${vals.map((v,i)=>{const [x,y]=pt(i,v);return `<rect x="${x-3}" y="${y-3}" width="6" height="6" fill="${col}"/>`;}).join("")}
   ${labels}</svg>`;}

// ---------- CAMP SCENE ----------
const CAMP={W:320,H:180};
function campPeople(G){
  const R=roster(G),out=[];const st={};
  R.forEach((f,i)=>{let row=f.injury?"idle":PRESET_ROW[f.plan.preset]||"guard";const spot=f.injury||f.plan.preset==="rest"?"bench":row==="punch"||row==="knee"?"bag":row==="walk"?"run":"ring";
    st[spot]=(st[spot]||0)+1;out.push({f,row,spot,k:st[spot]-1});});
  return out;}
function campStudents(G){return students(G);}
// v1.82.4: camp decorations repainted at full canvas resolution (half-unit pixels) with outlines, shading and glow.
// F(x,y,w,h,c) paints in camp units (320x180) but accepts .5 steps = one real pixel. A drawn sprite in a/decor/ replaces the code art.
function shadeHex(c,f){const n=parseInt(c.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;
  if(f<0){r*=1+f;g*=1+f;b*=1+f;}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f;}
  return "#"+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");}
function decorPainter(ctx,S){
  const F=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x*S),Math.round(y*S),Math.max(1,Math.round(w*S)),Math.max(1,Math.round(h*S)));};
  F.ctx=ctx;F.S=S;
  F.ell=(cx,cy,rx,ry,c)=>{for(let dy=-ry;dy<=ry;dy+=.5){const hw=rx*Math.sqrt(Math.max(0,1-(dy*dy)/(ry*ry)));if(hw<.3)continue;F(cx-hw,cy+dy,hw*2,.5,c);}};
  F.disc=(cx,cy,r,c)=>F.ell(cx,cy,r,r,c);
  F.box=(x,y,w,h,fill,ol,hi,sh)=>{if(ol)F(x-.5,y-.5,w+1,h+1,ol);F(x,y,w,h,fill);if(hi){F(x,y,w,.5,hi);F(x,y,.5,h,hi);}if(sh){F(x,y+h-.5,w,.5,sh);F(x+w-.5,y,.5,h,sh);}};
  F.glow=(x,y,r,c)=>{const g=ctx.createRadialGradient(x*S,y*S,0,x*S,y*S,r*S);g.addColorStop(0,c);g.addColorStop(1,"rgba(255,200,120,0)");ctx.fillStyle=g;ctx.fillRect((x-r)*S,(y-r)*S,2*r*S,2*r*S);};
  F.shadow=(cx,cy,rx,ry)=>F.ell(cx,cy,rx,ry,"rgba(12,6,26,.30)");
  F.spark=(x,y,c="#fffbe0")=>{F(x,y-1.5,.5,3.5,c);F(x-1.5,y,3.5,.5,c);F(x-.5,y-.5,1.5,1.5,c);};
  F.text=(s,x,y,px,c,font)=>{ctx.save();ctx.font=`700 ${px*S}px ${font||'"Chakra Petch","IBM Plex Sans Thai",sans-serif'}`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=c;ctx.fillText(s,x*S,y*S);ctx.restore();};
  return F;}
// ---- optional drawn sprites: list a file here once it is in a/decor/ (name = slot_item.webp). Box = where it sits, in camp units.
const DECOR_ART_FILES=[];
const DECOR_BOX={tree:[146,22,80,80],gate:[0,86,46,66],ring:[148,64,156,80],track:[108,138,214,44],vehicle:[210,144,76,36],bags:[0,0,7,22]};
const DECOR_IMG={};
function decorSprite(F,slot,item,box){const key=slot+"_"+item;if(!DECOR_ART_FILES.includes(key))return false;
  let im=DECOR_IMG[key];if(!im){im=DECOR_IMG[key]=new Image();im.src=`${typeof ASSET!=="undefined"?ASSET:"a/"}decor/${key}.webp`;}
  if(!im.complete||!im.naturalWidth)return false;const [x,y,w,h]=box||DECOR_BOX[slot];const c=F.ctx;c.save();c.imageSmoothingEnabled=im.naturalWidth>w*F.S*1.4;c.imageSmoothingQuality="high";c.drawImage(im,x*F.S,y*F.S,w*F.S,h*F.S);c.restore();return true;}

const DECOR_CACHE={};
// static parts of a decoration are painted once into an offscreen layer, so the camp keeps its frame rate on phones
function decorCached(F,key,draw){const W=F.ctx.canvas.width,H=F.ctx.canvas.height,k=key+"@"+W+"x"+H;let c=DECOR_CACHE[k];
  if(!c){c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.imageSmoothingEnabled=false;draw(decorPainter(x,F.S));DECOR_CACHE[k]=c;}
  F.ctx.drawImage(c,0,0);}
// ---- tree
const TREE_PAL={sritrang:["#1e1f4a","#33377a","#5a5fb8","#8a8fe0","#d0d4ff"],thongkwao:["#4a1a06","#8a3410","#d0601c","#f59a3a","#ffd08a"],plain:["#14341f","#1f4f2b","#2f7238","#4f9e4a","#8fd06a"],blossom:["#5c2140","#93386a","#c95f92","#f09ac0","#ffd6e8"],
  sakura:["#62203f","#a4427a","#e07fae","#f8b6d3","#fff0f6"],flame:["#4a1408","#8a2410","#d0451c","#f07a2e","#ffc06a"],lilawadee:["#1d3d26","#2e6a38","#4f9e4a","#f6f2e6","#ffe08a"],rachaphruek:["#4a3a06","#8a700e","#cfae1c","#f6dc4a","#fff6b0"],champion:["#4a360a","#7c5c12","#b98a1e","#e8c040","#fff0a0"],golden:["#4e3306","#8a5e0e","#d09a1c","#f4cd52","#fff8cc"]};
function decorTree(P,G,t,F){const k=decorChoice(G,"tree"),x=186,base=100;if(k==="none")return;if(decorSprite(F,"tree",k))return;
  const pal=TREE_PAL[k]||TREE_PAL.plain,ol="#1b0f12";
  decorCached(F,"tree_"+k,F=>{
  F.shadow(x,base+1,28,3);
  // trunk: tapered, outlined, lit from the left
  for(let y=base-44;y<base;y+=.5){const f=(y-(base-44))/44,w=3+f*3;F(x-w/2-.5,y,w+1,.5,ol);F(x-w/2,y,w,.5,"#5a3527");F(x-w/2,y,.8,.5,"#86553c");F(x+w/2-1,y,1,.5,"#3c2117");}
  F(x-7,base-1.5,5,1.5,ol);F(x-6.5,base-1.5,4,1,"#5a3527");F(x+2.5,base-1.5,5,1.5,ol);F(x+3,base-1.5,4,1,"#5a3527");
  for(const [dy,dx] of [[-30,0],[-20,1],[-12,-1]])F(x+dx-.5,base+dy,1.5,.5,"#3c2117");
  for(let i=0;i<8;i++){F(x-1-i,base-30-i*.8,1.5,1,ol);F(x+1+i,base-36-i*.9,1.5,1,ol);}
  const cl=[[-8,-67,10],[8,-68,9.5],[0,-59,13],[-15,-54,10],[14,-55,10],[-22,-46,8],[21,-46,8],[0,-47,11],[-3,-77,7],[-9,-44,7],[10,-43,7]];
  if(k==="sakura")cl.push([-30,-36,7],[-25,-42,6],[29,-38,6]);
  const sw=0;
  for(const [dx,dy,r] of cl)F.disc(x+dx+sw,base+dy,r+1,ol);
  for(const [dx,dy,r] of cl)F.disc(x+dx+sw,base+dy,r,pal[1]);
  for(const [dx,dy,r] of cl)F.disc(x+dx-1+sw,base+dy-1.5,r-1.6,pal[2]);
  { // leafy dabs: lit clumps on the upper-left of each cluster, darker clumps on the lower-right
    const rr=mulberry32(4711);for(const [dx,dy,r] of cl){for(let i=0;i<5;i++){const a=-2.7+rr()*2.1,d=r*(.25+rr()*.5),rad=1.4+rr()*1.3;F.disc(x+dx+Math.cos(a)*d+sw,base+dy+Math.sin(a)*d,rad,pal[3]);}
      for(let i=0;i<3;i++){const a=.3+rr()*1.6,d=r*(.55+rr()*.3);F.disc(x+dx+Math.cos(a)*d+sw,base+dy+Math.sin(a)*d,1+rr()*.8,pal[1]);}
      if(dy<-55){const a=-2.2+rr()*.8;F.disc(x+dx+Math.cos(a)*r*.45+sw,base+dy+Math.sin(a)*r*.45,1,pal[4]);}}
    for(let i=0;i<90;i++){const c=cl[i%cl.length],a=rr()*6.28,d=rr()*c[2]*.95;F(x+c[0]+Math.cos(a)*d+sw,base+c[1]+Math.sin(a)*d,.5,.5,Math.sin(a)<-.2?pal[4]:pal[0]);}}
  if(k==="sakura"){F(x-29,base-30,1.5,30,ol);F(x-28.5,base-30,1,30,"#5a3527");}
  });
  if(k==="blossom"||k==="sakura"||k==="flame"||k==="lilawadee"||k==="rachaphruek"||k==="sritrang"||k==="thongkwao"){for(let i=0;i<(k==="sakura"?11:6);i++){const ph=(t/40+i*37)%72,px=x-26+((i*29)%52)+Math.sin((t/500)+i)*4;F(px,base-50+ph,1.5,1,pal[3]);F(px+.5,base-50+ph,.5,.5,pal[4]);}}
  if(k==="champion"){for(const [dx,dy] of [[-14,-56],[2,-64],[14,-52],[-4,-46],[18,-62]]){F(x+dx,base+dy,.5,3,"#c8283c");F(x+dx+.5,base+dy,.5,3,"#2c5fb3");
      F.disc(x+dx+.25,base+dy+4.5,2,ol);F.disc(x+dx+.25,base+dy+4.5,1.5,"#ffd84a");F(x+dx-.5,base+dy+3.5,.5,.5,"#fff8cc");if(Math.floor(t/300+dx)%4===0)F.spark(x+dx,base+dy+4);}}
  if(k==="golden"){F.glow(x,base-58,34,"rgba(255,220,120,.18)");for(let i=0;i<7;i++){const a=t/700+i,sx=x-22+((i*17)%44),sy=base-74+((i*23)%34);if(Math.sin(a*3)>.55)F.spark(sx,sy);}}}

// ---- gate: wooden arch → Thai-roofed gates
function decorGate(P,G,t,F){const k=decorChoice(G,"gate"),x0=3,x1=34,top=104,bot=150;if(k==="none")return;if(decorSprite(F,"gate",k))return;
  const ol="#1b0f12",post={plain:"#7a5236",painted:"#c8283c",lantern:"#8a2433",trophy:"#d9a520",gold:"#e2b02a",lanna:"#5a3418",jade:"#2f8a4f",indigo:"#2b3a7a",stucco:"#ece6da",bougain:"#7a5236",marigold:"#7a5236"}[k],roof={plain:"#5a3a26",painted:"#2c5fb3",lantern:"#5a1a22",trophy:"#b8860b",gold:"#c9961c",lanna:"#8a5a1e",jade:"#1d5e3a",indigo:"#1d2856",stucco:"#b9b09e",bougain:"#b8457e",marigold:"#c9761a"}[k];if(!post)return;
  decorCached(F,"gate_"+k,F=>{
  F.shadow(x0+19.5,bot+1,24,2.5);
  for(const px of [x0,x1]){F.box(px,top+8,5,bot-top-8,post,ol);F(px+.5,top+8,1,bot-top-8,shadeHex(post,.35));F(px+3.5,top+8,1,bot-top-8,shadeHex(post,-.35));
    for(let y=top+12;y<bot-4;y+=7)F(px+1.5,y,2,.5,shadeHex(post,-.2));F.box(px-1,bot-3,7,3,"#8d867a",ol,"#b5ad9f");}
  F.box(x0-3,top+4,43,5,post,ol,shadeHex(post,.35),shadeHex(post,-.35));
  if(k==="plain"){F.box(x0-4.5,top+1,46,3,roof,ol,shadeHex(roof,.3));F.box(x0+9,top+11,21,8,"#e9dcc4",ol,"#fff4e0","#b8a888");F.text("Sirichai",x0+19.5,top+15.2,5.5,"#6b3a24");return;}
  // three-tier Thai roof with chofa hooks on every eave
  for(let j=0;j<3;j++){const w=48-j*13,y=top+2-j*4.2,xl=x0+19.5-w/2;
    for(let r=0;r<4;r+=.5){const ww=w-r*1.6;F(xl+r*.8-.5,y-r,ww+1,.5,ol);}
    for(let r=0;r<3.5;r+=.5){const ww=w-1-r*1.6;F(xl+.5+r*.8,y-r,ww,.5,r%1?roof:shadeHex(roof,-.18));}
    F(xl+.5,y-3.5,w-6,.5,shadeHex(roof,.35));
    const gold=k==="lantern"?"#e8b53a":"#ffd84a";F(xl-1.5,y-1,1.5,1,gold);F(xl-2,y-2.5,1,1.5,gold);F(xl+w,y-1,1.5,1,gold);F(xl+w+1,y-2.5,1,1.5,gold);}
  F(x0+19,top-14.5,1.5,4,"#ffd84a");F(x0+18.5,top-15.5,2.5,1,"#ffd84a");
  F.box(x0+9,top+11,21,8,k==="lantern"?"#2a1018":"#f4ead8",ol,k==="lantern"?"#5a2030":"#fffaf0");
  F.text("Sirichai",x0+19.5,top+15.2,5.5,k==="lantern"?"#ffd36b":k==="painted"?"#c8283c":"#7a1b2a");
  /* v1.86: flower arches — bougainvillea or marigold garlands climb the posts and drape the lintel */
  if(k==="bougain"||k==="marigold"){const C=k==="bougain"?["#7a1f52","#d2468a","#f07ab4","#ffc4de"]:["#7a3a06","#d9761a","#f2a62a","#ffe08a"],rr=mulberry32(k.length*31);
    for(const px of [x0+2.5,x1+2.5])for(let y=top+10;y<bot-6;y+=3.2){const dx=(rr()-.5)*4;F.disc(px+dx,y,1.9,C[0]);F.disc(px+dx-.3,y-.3,1.4,C[1]);F(px+dx-.6,y-.8,.75,.75,C[3]);}
    for(let x=x0-2;x<x1+6;x+=3){const sag=Math.sin((x-x0)/(x1-x0+6)*Math.PI)*3;F.disc(x,top+9+sag,1.7,C[0]);F.disc(x-.3,top+8.7+sag,1.3,C[2]);F(x-.5,top+8+sag,.75,.75,C[3]);}
    if(k==="marigold")for(let i=0;i<5;i++){const gx=x0+4+i*7.5;for(let j=0;j<4;j++){F.disc(gx,top+12+j*2.6,1.1,j%2?C[2]:C[1]);}}}
  if(k==="stucco"){for(const px of [x0,x1]){F(px+1,top+14,3,.5,"#d6cdbb");F(px+1,top+26,3,.5,"#d6cdbb");F.disc(px+2.5,top+20,1.2,"#d6cdbb");}}
  });if(k==="plain")return;
  if(k==="lantern"){for(let i=0;i<4;i++){const lx=x0+5+i*9.5,sw=Math.sin(t/500+i)*.8,on=Math.floor(t/400+i)%3;F.glow(lx+1+sw,top+29,8,"rgba(255,170,90,.30)");
      F(lx+.75+sw,top+20,.5,5,"#2a1018");F.ell(lx+1+sw,top+29,3,3.6,ol);F.ell(lx+1+sw,top+29,2.5,3.1,"#d23246");F(lx-.5+sw,top+26.5,3,.5,"#8a1c2c");F(lx-.5+sw,top+31.5,3,.5,"#8a1c2c");
      F(lx+.5+sw,top+27.5,1,2.5,on?"#ffb36b":"#ffe9a0");F(lx+.5+sw,top+33,1,1.5,"#e8b53a");}}
  if(k==="trophy"||k==="gold"){const cx=x0+19.75,cy=top-19;F.glow(cx,cy,12,"rgba(255,220,120,.28)");
    F.ell(cx,cy,5,4.5,ol);F.ell(cx,cy,4.4,3.9,"#f1c232");F(cx-3,cy-3,1.5,4,"#fff1a6");F(cx-.75,cy+4,1.5,2,"#b8860b");F.box(cx-3,cy+6,6,2,"#7a1b2a",ol,"#a8324a");
    F(cx-7,cy-2.5,2,.75,"#f1c232");F(cx-7,cy-2.5,.75,3,"#f1c232");F(cx+5,cy-2.5,2,.75,"#f1c232");F(cx+6.25,cy-2.5,.75,3,"#f1c232");}
  if(k==="gold"){F.glow(x0+19,top+20,30,"rgba(255,215,110,.15)");for(let i=0;i<6;i++){const a=t/600+i*1.3;if(Math.sin(a*2)>.65)F.spark(x0+((i*13)%40),top+((i*17)%42));}}}

// ---- running track around the yard
function decorTrack(P,G,t,F){const k=decorChoice(G,"track");if(k==="dirt")return;if(decorSprite(F,"track",k))return;
  const band={chalk:"#a8957a",gravel:"#7d7873",rubber:"#b8483a",lantern:"#a83f33",blue:"#2c5fb3",green:"#3f8a4f",pink:"#d77aa6",yellow:"#d9b028",goldcarpet:"#c9961c",xsanta:"#3a2c2a",xever:"#2f6e45",xcandy:"#c8a070",xstar:"#b02a30",fkid:"#2c5fb3",fcny:"#b02a30",fval:"#d77aa6"}[k],line={chalk:"#f4ead8",gravel:"#c9c3bc",rubber:"#f4ead8",lantern:"#fff1d0",blue:"#f4ead8",green:"#f4ead8",pink:"#fff4fa",yellow:"#fff8e0",goldcarpet:"#fff1a6",xsanta:"#c8283c",xever:"#ffd34a",xcandy:"#fff4e0",xstar:"#ffd34a"}[k],ol="#2a1d1a";if(!band)return;
  const X0=112,X1=318,Y0=144,Y1=176,b=4;
  decorCached(F,"track_"+k,F=>{
  const seg=(x,y,w,h)=>{F(x-.5,y-.5,w+1,h+1,ol);F(x,y,w,h,band);F(x,y,w,.5,shadeHex(band,.25));F(x,y+h-.5,w,.5,shadeHex(band,-.3));};
  seg(X0,Y0,X1-X0,b);seg(X0,Y1,X1-X0,b);seg(X0,Y0,b,Y1-Y0+b);seg(X1-b,Y0,b,Y1-Y0+b);
  const rng=mulberry32(99);for(let i=0;i<160;i++){const top=i%2,x=X0+rng()*(X1-X0),y=(top?Y0:Y1)+.5+rng()*3;F(x,y,.5,.5,shadeHex(band,rng()>.5?.12:-.18));}
  for(let x=X0+3;x<X1-3;x+=6){F(x,Y0+1.75,3,.5,line);F(x,Y1+1.75,3,.5,line);}
  if(k==="gravel")for(let i=0;i<70;i++){const gx=X0+((i*37)%(X1-X0)),gy=(i%2?Y0:Y1)+((i*3)%3)+.5;F(gx,gy,1,1,"#5d5955");F(gx,gy,.5,.5,"#b4aea6");}
  if(k==="rubber"||k==="lantern"){for(let s=0;s<6;s++)F(X0+6+s*1.5,Y1,.75,b,s%2?"#f4ead8":"#2a2238");}
  });
  /* Man (3 Dec 2026): Christmas tracks — a string of fairy lights along both straights, or fresh snow with a glint now and then */
  if(k&&k[0]==="x"){const C=["#ff4a5a","#5ad17a","#ffd34a","#7ab8ff"];for(const yy of [Y0-1.2,Y1+b+.4])for(let x=X0+4,i=0;x<X1-3;x+=7,i++){const c=C[(i+Math.floor(t/450))%4];F(x-.25,yy,1.5,1.5,"#1b1230");F(x,yy+.25,1,1,c);if((i+Math.floor(t/450))%4===0)F.glow(x+.5,yy+.7,4,"rgba(255,230,160,.22)");}}
  if(k==="goldcarpet"){F.glow(X0+(X1-X0)/2,Y1+2,60,"rgba(255,215,110,.10)");for(let i=0;i<7;i++){const a=t/500+i*1.3;if(Math.sin(a*2)>.6)F.spark(X0+8+((i*37)%(X1-X0-16)),(i%2?Y0:Y1)+1.5);}}
  if(k==="lantern")for(const x of [120,170,220,270,312]){const on=Math.floor(t/600+x)%5;F.glow(x+1,Y0-13,10,"rgba(255,200,120,.28)");
    F.box(x,Y0-12,2,12,"#3a3550",ol,"#5a5570");F.box(x-2,Y0-16,6,4.5,"#2a2238",ol);F(x-1.5,Y0-15,5,2.5,on?"#ffe9a0":"#fff7c4");F(x-2.5,Y0-17,7,1,"#4a4560");}}

// ---- camp vehicle
function decorVehicle(P,G,t,F){const v=decorChoice(G,"vehicle");if(v==="none")return;if(decorSprite(F,"vehicle",v))return;const y=152,ol="#120c1c";
  const wheel=x=>{F.disc(x+3.5,y+22,4,ol);F.disc(x+3.5,y+22,3.3,"#1f1d24");F.disc(x+3.5,y+22,1.8,"#9aa0aa");F(x+2.5,y+21,1,1,"#e8ecf2");F.disc(x+3.5,y+22,.6,"#3a3840");};
  const glass=(x,yy,w,h)=>{F(x,yy,w,h,"#2c3a4a");F(x,yy,w,h*.45,"#3d5068");F(x+1,yy+.5,.75,h-1,"rgba(255,255,255,.45)");F(x+2.25,yy+.5,.5,h*.6,"rgba(255,255,255,.25)");};
  const lamp=(x,yy,c="#ffe9a0")=>{F.glow(x+1,yy+1,6,"rgba(255,230,150,.35)");F.box(x,yy,2,2,c,ol);};
  const body=(x,yy,w,h,c)=>{F.box(x,yy,w,h,c,ol);F(x,yy,w,1,shadeHex(c,.3));F(x,yy+h-1.5,w,1.5,shadeHex(c,-.3));};
  if(v==="songthaew"||v==="rotdaeng"||v==="yellowthaew"){const x=230,sc=v==="rotdaeng"?"#c8283c":v==="yellowthaew"?"#e0b41b":"#2f8a4f";F.shadow(x+24,y+26,28,2.5);
    body(x,y+8,46,13,sc);F.box(x+1,y+1.5,32,2,"#3a3550",ol);F(x+2,y+3.5,1,5,"#3a3550");F(x+31,y+3.5,1,5,"#3a3550");F(x+2,y+4,30,4.5,"#e8e0c8");F(x+2,y+4,30,1,"#fff8e6");
    body(x+33,y+5,13,12,sc);glass(x+36,y+6.5,8,5);for(let i=0;i<4;i++)F.box(x+4+i*7,y+11.5,4,4,shadeHex(sc,-.3),null,shadeHex(sc,.2));F(x+3,y+10,28,.5,"#ffd36b");
    lamp(x+44.5,y+15.5);F(x-1,y+18,2,1.5,"#c8283c");wheel(x+3);wheel(x+34);return;}
  /* v1.91.78 (Man): more cars — diesel pickup, small E20 sedan, electric SUV (the vans reuse the van body) */
  if(v==="pickup"){const x=230,c="#7a1f2b";F.shadow(x+24,y+26,26,2.5);body(x,y+11,48,10,c);F.box(x+28,y+3,18,9,c,ol,shadeHex(c,.25));glass(x+31,y+4.5,6,5);glass(x+38.5,y+4.5,6,5);
    F(x+2,y+9,25,2,"#4a3a40");F(x+2,y+9,25,.75,"#6a5a60");F(x,y+15.5,48,.75,"#d9d9e0");F.text("Sirichai",x+13,y+18.2,3.4,"#ffffff");lamp(x+45.5,y+14);F(x-.5,y+14,1.5,2,"#ff6b6b");wheel(x+4);wheel(x+36);return;}
  if(v==="citycar"){const x=236,c="#e0e6ee";F.shadow(x+18,y+26,20,2.5);body(x,y+12,38,9,c);F.box(x+7,y+6,22,7,c,ol,"#ffffff");glass(x+9,y+7.5,8,4.5);glass(x+19,y+7.5,8,4.5);
    F(x,y+16,38,.75,"#c8283c");lamp(x+35.5,y+15);F(x-.5,y+15,1.5,2,"#ff6b6b");wheel(x+4);wheel(x+28);return;}
  if(v==="evsuv"){const x=232,c="#f4f6f8";F.shadow(x+22,y+26,25,2.5);body(x,y+11,46,10,c);F.box(x+6,y+4,32,8,c,ol,"#ffffff");F(x+8,y+5,28,5.5,"#1c2430");F(x+9,y+5.5,26,1.2,"#3a4a5e");
    F(x+21,y+5,1,5.5,c);F(x+2,y+14,42,.6,"#6fd3ff");F.glow(x+44,y+15,6,"rgba(140,220,255,.35)");F.box(x+42,y+13.5,3,1.5,"#bfefff",ol);F(x+20,y+16.5,4,2,"#6fd3ff");F(x+21.5,y+16,1,3,"#ffffff");F(x-.5,y+14,1.5,1.5,"#ff4d5a");wheel(x+4);wheel(x+35);return;}
  if(v==="minibus"||v==="pinkvan"||v==="bluevan"||v==="vipvan"||v==="evvan"){const x=228,mc=v==="pinkvan"?"#f4b6c8":v==="bluevan"?"#3a6fc0":v==="vipvan"?"#34313a":v==="evvan"?"#f2f6f4":"#ece9df";F.shadow(x+25,y+26,28,2.5);
    body(x,y+6,50,15,mc);F.box(x+2,y+2.5,40,4,mc,ol,"#ffffff");for(let i=0;i<4;i++)glass(x+4+i*9,y+8,7,5);glass(x+40,y+7,9,6);
    F(x,y+14,50,1.5,"#d9a520");F(x,y+15.5,50,.5,"#c8283c");F.box(x+16,y+17,14,2,"#c8283c",null);lamp(x+47,y+16);F(x-.5,y+17,1.5,2,"#c8283c");wheel(x+5);wheel(x+38);return;}
  if(v==="tuktuk"){const x=240,oc="#e8892a";F.shadow(x+20,y+26,22,2.5); /* v1.86: three-wheeled tuk-tuk, roof canopy, chrome trim */
    F.box(x+2,y+2,30,3,"#2a2238",ol,"#4a4060");F(x+3,y+5,1,9,"#3a3550");F(x+30,y+5,1,9,"#3a3550");F(x+17,y+5,1,7,"#3a3550");
    F(x+4,y+5,12,6,"rgba(40,30,60,.55)");F(x+5,y+9,10,3,"#c8283c");F(x+5,y+9,10,.75,"#e8545e");
    body(x+2,y+12,28,9,oc);F(x+2,y+15,28,.75,"#f2f2f2");F(x+2,y+16,28,.5,"#2c5fb3");F.text("Sirichai",x+12,y+18.4,3.4,"#ffffff");
    F.box(x+30,y+10,8,11,oc,ol,shadeHex(oc,.3));glass(x+31,y+5.5,5,4.5);F(x+31,y+5,6,.75,"#2a2238");lamp(x+36,y+14);F(x+36,y+18,2.5,1,"#d9d9e0");
    F(x+.5,y+17,1.5,2,"#c8283c");wheel(x+3);wheel(x+31);return;}
  if(v==="tourbus"){const x=214;F.shadow(x+32,y+26,36,2.5);
    body(x,y,64,21,"#c8283c");F.box(x+1,y-1.5,62,2,"#a01f30",ol);for(let i=0;i<6;i++)glass(x+3+i*9,y+3,7,6);glass(x+56,y+3,7,8);
    F(x,y+10.5,64,2,"#ffd36b");F(x,y+13,64,1,"#2c5fb3");F.box(x+8,y+14.5,30,4.5,"#f4ead8",null);F.text("Sirichai",x+23,y+16.9,4,"#c8283c");lamp(x+61,y+17);F(x-.5,y+16,1.5,3,"#ff6b6b");wheel(x+6);wheel(x+48);return;}
  if(v==="limo"){const x=216;F.shadow(x+33,y+26,36,2.5);
    F.box(x+6,y+8,58,6,"#2a2239",ol,"#4a4060");body(x,y+13,66,8,"#2a2239");for(let i=0;i<4;i++)glass(x+10+i*12,y+9,9,4);
    F(x,y+15,66,.5,"#d8d2e8");F(x,y+19.5,66,.5,"#5a5070");lamp(x+63.5,y+16);F(x+.5,y+16,2,2,"#ff6b6b");wheel(x+6);wheel(x+52);
    const sh=(t/18)%120;if(sh<66)F(x+sh,y+13.5,2,.5,"rgba(255,255,255,.8)");return;}
  if(v==="goldvan"){const x=228;F.shadow(x+25,y+26,28,2.5);F.glow(x+25,y+12,32,"rgba(255,215,110,.16)");
    body(x,y+6,50,15,"#d9a520");F.box(x+2,y+2.5,40,4,"#f1c232",ol,"#fff1a6");for(let i=0;i<4;i++){F(x+4+i*9,y+8,7,5,"#5a3a10");F(x+5+i*9,y+8.5,.75,4,"rgba(255,240,180,.5)");}
    F(x+40,y+7,9,6,"#fff3b0");F(x,y+14,50,1.5,"#fff1a6");lamp(x+47,y+16,"#ffffff");wheel(x+5);wheel(x+38);
    for(let i=0;i<5;i++){const a=t/500+i*1.7;if(Math.sin(a*2)>.55)F.spark(x+5+((i*13)%42),y+2+((i*7)%14),"#ffffff");}return;}}

// ---- heavy bags
function decorBag(P,k,x,y,i,look,t,F){const ol="#120c1c";
  const base={red:"#c8283c",blue:"#2c5fb3",team:"#8b4fa8",gold:"#d9a520",green:"#3f7a3a",black:"#2b2730",pink:"#e46aa0",white:"#ece8df",orange:"#e8892a",yellow:"#e0b41b",xcandy:"#f4f0ea",xever:"#2f7a45",xsanta:"#c8283c",xstar:"#d9a520",fkid:"#e0b41b",fcny:"#c8283c",fval:"#e46aa0"}[k]||(i===0&&look<5?"#7a6a5a":["#c8283c","#2b2730","#2c5fb3"][i%3]);
  if(decorSprite(F,"bags",k||"plain",[x-1,y-1,7,22]))return;
  F(x-.5,y-.5,6,21,ol);F(x,y,5,20,base);F(x+.5,y+1,1,18,shadeHex(base,.3));F(x+3.5,y+1,1,18,shadeHex(base,-.3));
  F(x,y,5,1.5,shadeHex(base,-.45));F(x,y+18.5,5,1.5,shadeHex(base,-.45));F(x,y+9.5,5,.5,shadeHex(base,-.2));
  if(!{red:1,blue:1,team:1,gold:1,green:1,black:1,pink:1,white:1,orange:1,yellow:1,xcandy:1,xever:1,xsanta:1,xstar:1,fkid:1,fcny:1,fval:1}[k]&&i===0&&look<5){F(x,y+6,5,1.5,"#c9c4b8");F(x,y+14,5,1.5,"#c9c4b8");}
  if(k==="team"){F.disc(x+2.5,y+9,1.8,"#ffd36b");F(x+2,y+8.5,1,1,"#c8283c");}
  if(k==="xcandy")for(let j=0;j<6;j++)F(x,y+1.8+j*3,5,1.2,"#c8283c");
  if(k==="xever"){F(x,y+5,5,1.5,"#c8283c");F(x,y+13.5,5,1.5,"#c8283c");F.disc(x+2.5,y+9.6,1.3,"#ffd34a");}
  if(k==="gold"){F(x,y+6.5,5,.75,"#fff1a6");F(x,y+13,5,.75,"#fff1a6");if(Math.floor(t/400+i)%4===0)F.spark(x+1.5,y+4);}}

// ---- boxing ring (whole ring, so the base and every skin share one painter)
function drawRingArt(F,G,t,look,k,rx,ry,rw,rh){if(decorSprite(F,"ring",k||"plain"))return;
  const ol="#120c1c",apron={red:"#8a1c2c",blue:"#1f3f80",sponsor:"#3b2f4a",gold:"#9c7a1c",green:"#1f5e35",purple:"#4a1f6a",black:"#15121c",pink:"#a8457a",orange:"#a8501a",yellow:"#9a7a10"}[k]||"#3b2f4a";
  const floor={gold:"#f5e3aa",red:"#f4c7cb",blue:"#c7dcf4",sponsor:"#e2c6ec",green:"#cfe9d4",purple:"#e2d0f0",black:"#3a3644",pink:"#f6d6e6",orange:"#f6dcc0",yellow:"#f8eeb8"}[k]||(look>=6?"#e8e0f0":"#bdb3a8");
  decorCached(F,"ring_"+(k||"plain")+"_"+(look>=6?1:0)+(look>=10?1:0),F=>{
  F.shadow(rx+rw/2,ry+rh+10,rw/2+8,3.5);
  F.box(rx,ry+rh,rw,8,apron,ol);F(rx,ry+rh,rw,1,shadeHex(apron,.3));for(let x=rx+6;x<rx+rw;x+=8)F(x,ry+rh+1,.5,7,shadeHex(apron,-.25));
  F.box(rx-4,ry+rh-2,rw+8,4,"#5a4a6a",ol,"#7a6a8a","#3a2f4a");
  F.box(rx,ry,rw,rh,floor,ol);F(rx,ry,rw,1.5,shadeHex(floor,.4));
  for(let x=rx+10;x<rx+rw;x+=14)F(x,ry+2,.5,rh-3,shadeHex(floor,-.06));for(let y=ry+8;y<ry+rh;y+=9)F(rx+1,y,rw-2,.5,shadeHex(floor,-.06));
  if(look>=10||k==="gold"||k==="sponsor"){const cx=rx+rw/2,cy=ry+rh/2+1;F.ell(cx,cy,16,6,shadeHex(floor,-.18));F.ell(cx,cy,13,4.5,shadeHex(floor,-.08));
    F.text(k==="gold"?"★":"Sirichai",cx,cy+.3,k==="gold"?7:5,k==="gold"?"#c9961c":shadeHex(floor,-.45));}
  if(k==="sponsor"){["#c8283c","#2f8a4f","#d9a520","#2c5fb3"].forEach((c,i)=>{F.box(rx+10+i*34,ry+rh+2,22,4,c,ol,shadeHex(c,.3));F(rx+12+i*34,ry+rh+3.25,12,1.5,"#f4ead8");});}
  if(k==="gold"){F.box(rx+rw/2-13,ry+rh+2,26,4,"#fff1a6",ol);F.text("CHAMPION",rx+rw/2,ry+rh+4.1,3.2,"#7a5a10",'"Pixelify Sans",monospace');}
  // corner posts: padded, round-shaded
  const postC=k==="gold"?["#d9a520","#d9a520"]:["#d23246","#2c5fb3"];
  [[rx-2,postC[0]],[rx+rw-2,postC[1]]].forEach(([px,c])=>{F.box(px,ry-26,4,30,"#8c8c96",ol,"#c9c9d2","#5a5a66");F.box(px-.5,ry-24,5,20,c,ol,shadeHex(c,.35),shadeHex(c,-.35));F(px+.5,ry-27,3,1.5,"#c9c9d2");});
  // ropes with sag, a lit top edge and a shadow line
  const sag=look>=6?0:2,ropes={red:["#c8283c","#f2f2f2","#c8283c"],blue:["#2c5fb3","#f2f2f2","#2c5fb3"],sponsor:["#7a3fc0","#f2f2f2","#7a3fc0"],gold:["#d9a520","#fff1a6","#d9a520"],green:["#2f8a4f","#f2f2f2","#2f8a4f"],purple:["#7a3fc0","#ffd84a","#7a3fc0"],black:["#2b2730","#c8283c","#2b2730"],pink:["#e07aa0","#f2f2f2","#e07aa0"],orange:["#e8892a","#f2f2f2","#e8892a"],yellow:["#e0b41b","#f2f2f2","#e0b41b"]}[k]||["#d23246","#f2f2f2","#2c5fb3"];
  ropes.forEach((c,o)=>{for(let x=0;x<rw;x+=1){const s=Math.sin(x/rw*Math.PI)*sag,yy=ry-22+o*7+s;F(rx+x,yy+1.5,1,.5,"rgba(12,6,26,.35)");F(rx+x,yy,1,1.5,c);F(rx+x,yy,1,.5,shadeHex(c,.45));}});
  });
  if(k==="gold")for(let i=0;i<6;i++){const a=t/550+i*1.1;if(Math.sin(a*2)>.7)F.spark(rx+((i*31)%rw),ry+((i*7)%rh));}}
function drawCamp(ctx,G,t){
  if(typeof campArt==="function"&&campArt(ctx,G,t)){ctx.canvas.__caOn=1;return;}ctx.canvas.__caOn=0; /* v1.92: Man's sprite camp (src/campart.js); this hand-drawn camp stays as the fallback */
  const S=2,P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x)*S,Math.round(y)*S,Math.round(w)*S,Math.round(h)*S);};
  const look=campLook(G),rng=mulberry32(77),F=decorPainter(ctx,S);ctx.imageSmoothingEnabled=false;
  // sky
  const sky=["#2a2150","#3b2c63","#5a3b72","#8a4a76","#c8646e","#e98a5c"];sky.forEach((c,i)=>P(0,i*16,320,16,c));
  for(let i=0;i<26;i++){const x=Math.floor(rng()*320),y=Math.floor(rng()*50);if((Math.floor(t/600)+i)%5)P(x,y,1,1,"#f4e9ff");}
  P(258,14,14,14,"#ffe9b0");P(260,12,10,1,"#ffe9b0");P(256,16,1,10,"#ffe9b0");
  // mountains & trees
  for(let x=0;x<320;x+=2){const h=18+Math.sin(x/23)*7+Math.sin(x/9)*3;P(x,98-h,2,h+2,"#3a2c5c");}
  for(let x=0;x<320;x+=2){const h=10+Math.abs(Math.sin(x/13))*12;P(x,106-h,2,h,"#2a3f3a");}
  // ground
  P(0,108,320,72,look>=10?"#5f7a45":"#7a5f43");
  for(let i=0;i<60;i++){const x=rng()*320,y=110+rng()*68;P(x,y,2,1,look>=10?"#6f8a52":"#8a6c4c");}
  if(look>=6){P(118,142,200,30,"#b8a58a");for(let x=118;x<318;x+=10)P(x,142,1,30,"#a8957a");}
  decorTrack(P,G,t,F);
  decorTree(P,G,t,F);
  // building — v1.91.122 (Man): the camp house is the fighters' dorm and grows with every level:
  // 1 attic dormers and a striped porch awning · 2 a wooden second storey · 3 rebuilt in concrete, flat roof, water tank and flag
  // 4 balconies, laundry lines and air-con units · 5 a third storey and a lit camp sign
  const bx=8,by=58,bw=104,bh=62,dl=(G.fac&&G.fac.dorm)||0,ex=dl>=5?2:dl>=2?1:0,fh=18,topY=by-ex*fh,cc=dl>=3;
  const win=(x,y,w,h,i)=>{P(x,y,w,h,"#2a1d2e");const on=look>=4||dl>=2?((Math.floor(t/2200)+i*5)%11?"#ffd98a":"#c8a060"):null;if(on){P(x+1,y+1,w-2,h-2,on);P(x+(w>>1),y+1,1,h-2,cc?"#b8aa96":"#7d573a");}};
  P(bx,by,bw,bh,cc?"#e8dcc8":look>=4?"#9a6a42":"#7d573a");for(let y=by+4;y<by+bh;y+=6)P(bx,y,bw,1,cc?"#d8ccb6":look>=4?"#87593a":"#6b4a31");
  for(let f=0;f<ex;f++){const y=topY+f*fh;P(bx,y,bw,fh,cc?"#efe6d4":"#a87850");if(!cc)for(let yy=y+3;yy<y+fh;yy+=5)P(bx,yy,bw,1,"#94673f");
    P(bx-2,y+fh-2,bw+4,2,cc?(dl>=5?"#c8283c":"#bfae94"):"#6a4a30");for(let k=0;k<5;k++)win(bx+6+k*20,y+4,10,9,f*5+k);}
  // roof
  if(!cc){for(let i=0;i<14;i++)P(bx-6+i,topY-14+i,bw+12-i*2,1,"#8d949c");P(bx-6,topY-1,bw+12,2,"#6d747c");
    const rust=dl>=2?0:Math.max(0,7-Math.floor(look/2));for(let i=0;i<rust;i++){P(bx+4+((i*37)%96),topY-12+((i*5)%10),6,2,"#a0522d");}
    if(dl===1)for(const dx of [bx+18,bx+74]){P(dx,by-11,12,9,"#a87850");for(let i=0;i<4;i++)P(dx-2+i,by-15+i,16-i*2,1,"#6d747c");win(dx+3,by-9,6,6,dx);}}
  else{P(bx-3,topY-4,bw+6,4,"#9a8a78");P(bx-3,topY-5,bw+6,1,"#b8aa96");
    P(bx+bw-26,topY-14,12,10,"#3c6fb0");P(bx+bw-25,topY-15,10,1,"#5a8fd0");P(bx+bw-24,topY-4,1,1,"#555");P(bx+bw-17,topY-4,1,1,"#555");
    const fx=bx+bw-8;P(fx,topY-26,1,22,"#d8d8d8");const wv=Math.round(Math.sin(t/300));["#c8283c","#f2f2f2","#2c5fb3","#2c5fb3","#f2f2f2","#c8283c"].forEach((c,i)=>P(fx+1,topY-25+i+wv*(i%2),11,1,c));}
  // door & windows
  P(bx+44,by+30,16,32,cc?"#5a4a3a":"#4a2f1f");P(bx+46,by+32,12,28,look>=4||cc?"#6a442c":"#3b2518");
  if(dl>=1){for(let i=0;i<9;i++)P(bx+38+i*3,by+24,3,4,i%2?"#f2f2f2":"#c8283c");P(bx+38,by+28,27,1,"#8a2030");}
  for(const wx of [bx+12,bx+76]){if(look>=4||dl>=2)win(wx,by+20,16,14,wx);else{P(wx,by+20,16,14,"#2a1d2e");P(wx-1,by+22,18,2,"#8a6a4a");P(wx-1,by+29,18,2,"#8a6a4a");}}
  if(dl>=4){for(let f=0;f<ex;f++){const y=topY+f*fh+fh-2;P(bx+2,y-3,bw-4,1,"#5a3a2a");for(let x=bx+2;x<bx+bw-2;x+=3)P(x,y-3,1,3,"#5a3a2a");
      const C=["#c8283c","#2c5fb3","#f2f2f2","#f7d24a","#2f8a4f"],lx=f%2?bx+4:bx+64;P(lx,y-14,36,1,"#e8e0d0");for(let k=0;k<4;k++){const sw=Math.round(Math.sin(t/400+k+f));P(lx+3+k*9+sw,y-13,5,6,C[(k+f*2)%5]);}
      P(bx+bw+1,y-10,5,4,"#c8ccd2");P(bx+bw+2,y-9,3,1,"#8a9098");}
    for(const px of [bx+30,bx+66]){P(px,by+bh-5,5,5,"#b0603a");P(px,by+bh-8,5,3,"#4fb06a");}}
  // sign — on the gable for the wooden house, on the parapet once it is concrete
  const sy=cc?topY-18:topY-30;
  const sx=cc?bx+4:bx+12,sw2=cc?70:80;P(sx,sy,sw2,14,look>=4||dl>=1?"#f4ead8":"#c9bba8");P(sx,sy,sw2,1,"#5a3a2a");P(sx,sy+13,sw2,1,"#5a3a2a");
  if(!cc){P(bx+28,sy+14,2,8,"#5a3a2a");P(bx+74,sy+14,2,8,"#5a3a2a");}
  if(dl>=5)for(let i=0;i<18;i++)P(sx+i*4,sy-2,2,2,(Math.floor(t/250)+i)%2?"#fff7c4":"#f7d24a");
  ctx.save();ctx.font=`bold ${9*S}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle=look>=4||dl>=1?"#c8283c":"#6a4a3a";const sg=dl>=3?"Sirichai Camp Dorm":"Sirichai Muay Thai Camp",sgw=(sw2-4)*S,sgm=ctx.measureText(sg).width;if(sgm>sgw)ctx.font=`bold ${9*S*Math.max(.72,sgw/sgm)}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`; /* v1.91.544: long names (Japanese) shrink to stay on the board */ctx.fillText(sg,(sx+sw2/2)*S,(sy+7)*S,sgw);ctx.restore();
  // string lights
  if(look>=6){for(let i=0;i<22;i++){const x=bx-4+i*5,y=(cc?by-2:topY-2)+Math.sin(i/3)*2;const on=(Math.floor(t/400)+i)%3;P(x,y,2,2,["#ffd36b","#ff7b8a","#8ad7ff"][on]);}
    for(let i=0;i<20;i++){const x=150+i*7,y=78+Math.sin(i/2.5)*3;P(x,y,2,2,["#ffd36b","#ff7b8a","#8ad7ff"][(Math.floor(t/400)+i)%3]);}}
  // weeds / trash
  if(look<5){for(let i=0;i<10;i++){const x=6+((i*53)%300),y=124+((i*17)%50);P(x,y,1,3,"#4f6a3a");P(x+1,y+1,1,2,"#5f7a45");}P(120,166,6,3,"#9aa0a8");P(300,150,4,4,"#6d747c");}
  // flowers & plants
  if(look>=8){for(let i=0;i<9;i++){const x=bx+2+i*11;P(x,by+bh,4,4,"#3f7a3a");P(x+1,by+bh-2,2,2,["#ff8ab0","#fff3b0","#ff6b6b"][i%3]);}}
  // bags frame
  P(120,74,2,50,"#5a4030");P(146,74,2,50,"#5a4030");P(118,74,32,3,"#5a4030");
  const nb=1+G.fac.gym,bagK=decorChoice(G,"bags");for(let i=0;i<nb;i++){const x=123+i*8,sw=Math.sin(t/350+i)*1.2;P(x+sw,77,1,8,"#2b2530");decorBag(P,bagK,x-1+sw,85,i,look,t,F);
    }
  // ice tub
  if(G.fac.recovery>=1){P(92,124,22,10,"#2c5fb3");P(93,125,20,4,"#9fd6ff");P(95,125,3,2,"#ffffff");}
  if(G.fac.recovery>=2){P(70,124,18,10,"#6d747c");P(71,125,16,3,"#c8e8ff");}
  // ring
  const rx=156,ry=96,rw=140,rh=34;
  const ringK=decorChoice(G,"ring");drawRingArt(F,G,t,look,ringK,rx,ry,rw,rh);
  // banners / flag
  if(look>=12){P(rx+20,ry-44,10,16,"#c8283c");P(rx+110,ry-44,10,16,"#2c5fb3");P(rx+22,ry-40,6,6,"#ffd36b");P(rx+112,ry-40,6,6,"#ffd36b");}
  if(look>=15){P(300,40,2,70,"#d8d8d8");const w=Math.sin(t/300)*1;["#c8283c","#f2f2f2","#2c5fb3","#2c5fb3","#f2f2f2","#c8283c"].forEach((c,i)=>P(302,42+i*2+w,14,2,c));}
  // classroom mats
  for(let i=0;i<Math.min(5,G.fac.classroom);i++)P(6+i*24,152,22,18,["#c8283c","#2c5fb3","#2f8a4f","#d9a520","#7a3fc0"][i%5]);
  // v1.23 props for the late facilities
  {const cx=F.ctx,S=F.S;cx.save();cx.translate(248*S,180*S);cx.scale(1.22,1.22);cx.translate(-248*S,-180*S);decorVehicle(P,G,t,F);cx.restore();} /* v1.91.87 (Man): the camp vehicle a size bigger (grows up and out from the bottom edge) */
  if(G.fac.sauna){P(296,146,22,16,"#7a4a2a");for(let i=0;i<6;i++)P(294+i,140+i,26-i*2,1,"#5a3a2a");P(303,152,7,10,"#3b2518");for(let k=0;k<3;k++){const y=136-((t/40+k*9)%16);P(299+k*6+Math.sin(t/300+k)*2,y,2,2,"rgba(255,255,255,.55)");}}
  if(G.fac.lights){for(const lx of [150,300]){P(lx,46,2,62,"#9aa0a8");P(lx-4,44,10,4,"#3a3550");P(lx-3,45,8,2,Math.floor(t/700)%2&&G.fac.lights>=2?"#fff7c4":"#ffe9a0");}}
  if(G.fac.hall){P(286,112,22,24,"#5a3a2a");P(288,114,18,18,"#2a1d2e");P(293,117,8,6,"#f7d24a");P(295,123,4,6,"#d9a520");if(G.fac.hall>=2){P(289,128,6,3,"#c8283c");P(299,128,6,3,"#2c5fb3");}}
  // kitchen stall
  if(G.fac.kitchen>=1){P(120,128,26,14,"#e8d8b8");for(let i=0;i<26;i+=4)P(120+i,124,4,4,i%8?"#f2f2f2":"#c8283c");if(Math.floor(t/500)%2)P(128,118,2,4,"#dcdcdc");}
  // brand billboard
  if(G.fac.brand>=1){P(212,36,60,26,"#2a1d40");P(214,38,56,22,G.fac.brand>=2?"#c8283c":"#7a3fc0");ctx.save();ctx.font=`bold ${7*S}px "Chakra Petch",sans-serif`;ctx.fillStyle="#fff";ctx.textAlign="center";ctx.fillText(G.fac.brand>=3?"Women's Muay Thai champions!":"Muay Thai classes open",242*S,52*S);ctx.restore();P(240,62,3,34,"#5a4030");}

  decorGate(P,G,t,F);
  // v1.10: a living yard — everyone moves, drawn back-to-front
  campYard(ctx,G,t,S,P,Object.assign({},CAMP_YARD_OLD,{ring:[rx,ry],pre:()=>{
  // v1.88: the filtered indoor gym (airgym) — a sealed box with a big window and a filter unit
  if(G.fac.airgym){P(114,72,40,36,"#7c8796");P(114,72,40,3,"#5d6775");P(118,80,32,16,"#2b3a4c");P(119,81,30,14,Math.floor(t/900)%2?"#9fd3f0":"#8cc6e8");P(133,81,1,14,"#5d6775");
    P(146,98,8,8,"#c9d1da");const fa=Math.floor(t/90)%4;P(148+(fa%2?2:0),100+(fa>1?2:0),2,2,"#5d6775");P(150-(fa%2?2:0),102-(fa>1?2:0),2,2,"#5d6775");P(118,99,22,6,"#3a4757");}
  },post:()=>yearFx(ctx,P,G,t)}));
}
/* v1.92: the living yard (students, coach, trainers, pets, hens, fighters, birds, speech bubbles), shared by the hand-drawn camp and the sprite camp.
   L = where everyone stands; L.extra = sprites to y-sort with them; L.shelter = everyone waits under a roof (rain) */
const CAMP_YARD_OLD={drill:[14,20,128],stu:[6,124,150,154],coach:[40,112,130,118],staff:[16,128,148,160],player:[110,132,300,152],dog:[10,162,300,170],hens:[40,150],ring:[156,96],bag:[112,118]};
function campYard(ctx,G,t,S,P,L){
  const DUST=typeof dsOn==="function"&&dsOn(G)&&!L.lineup,mask=(...a)=>{if(DUST)dsMask(ctx,...a);}; /* v1.91.578: masks in the dust weeks (dust.js) */
  const D=[];const chib=(look,key,x,y,sc,flip,dy)=>{const c=chibiCache(look,key+dy,{dy});D.push({y:y+32*sc,f:()=>{ctx.save();ctx.imageSmoothingEnabled=false;
    if(flip){ctx.translate((x+24*sc)*S,0);ctx.scale(-1,1);ctx.drawImage(c,0,y*S,24*S*sc,32*S*sc);}else ctx.drawImage(c,x*S,y*S,24*S*sc,32*S*sc);ctx.restore();if(DUST)dsChibi(ctx,x,y+dy*sc,S,sc);}});};
  const n=Math.min(14,campStudents(G)),srng=mulberry32(4242);const SAYS=L.says||["Hup!","Yay!","Coach!","Thwack!","So tired~","Again!","Go go!","Knee!","One more!","Guard up!"];
  const bubble=[];const bi=Math.floor(t/2600);const who=n&&!L.empty?Math.floor(mulberry32(bi*31)()*n):-1;
  /* v1.91.380 (Man: "don't the students go home at night?"): they file out through the gate at sunset, two wait by the gate for a lift at night,
     and they walk back in at dawn. Fighters, the coach and the pets stay. */
  const mood=L.mood||"day",ph=L.phase||0,POS={s:[]},GATE=[-14,158],late=Math.min(typeof nfOn==="function"&&nfOn()&&!L.lineup&&!L.area?6:2,n);
  for(let i=0;i<n;i++){const look2=CHIBI.random(srng);if(L.two){if(mood==="night"||L.shelter){if(L.area)continue;}else if((n>=5&&i%4===3)!==!!L.area)continue;}
    if(mood==="night"){if(i<n-late)continue;const j=i-(n-late),FW=typeof nfKids==="function"&&!L.lineup?nfKids(j,t):null;if(FW){chib(look2,"s"+i,FW.x,FW.y,.72,j%2===1,FW.dy);POS.s.push([FW.x+9,FW.y-2]);if(i===who)bubble.push([FW.x+9,FW.y-2]);continue;}if(j<late-2)continue;const K=L.fbKey==="art"&&typeof tcKid==="function"?tcKid(t,j-Math.max(0,late-2)):null,x=K?K.x:10+(j-Math.max(0,late-2))*13,y=K?K.y:140+(j-Math.max(0,late-2))*2;chib(look2,"s"+i,x,y,.72,!!K&&K.flip,Math.floor(t/(K&&K.mv?110:700)+j)%2);POS.s.push([x+9,y-2]);continue;}
    let x,y,flip=false,dy;
    if(i%3===0&&!L.area){const jab=Math.floor(t/220+i)%4;x=L.drill[0]+(i/3)*L.drill[1]+(jab===1?2:0);y=L.drill[2];dy=jab%2;}
    else{const w=wander(900+i,t+i*700,L.stu,3600+i*260);x=w.x;y=w.y;flip=w.flip;dy=w.moving?Math.floor(t/120)%2:Math.floor(t/500+i)%2;}
    if((mood==="sunset"||mood==="dawn")&&!L.shelter&&!(mood==="sunset"&&i>=n-late)){const at=(i+.5)/n*.72;
      if(mood==="sunset"){if(ph>at+.26)continue;if(ph>at){const u=(ph-at)/.26;x+=(GATE[0]-x)*u;y+=(GATE[1]-y)*u;flip=true;dy=Math.floor(t/120)%2;}}
      else{if(ph<at)continue;if(ph<at+.26){const u=(ph-at)/.26;x=GATE[0]+(x-GATE[0])*u;y=GATE[1]+(y-GATE[1])*u;flip=false;dy=Math.floor(t/120)%2;}}}
    if(L.cheer){const C=L.cheer,g=C.g*C.g*(3-2*C.g),tx=C.x-9+((i*37)%11-5)*5.2,ty=C.y-14+(i%3)*4;if(g>0){if(g<1){flip=(C.g<1&&tx<x);dy=Math.floor(t/90)%2;}x+=(tx-x)*g;y+=(ty-y)*g;}if(C.hop||!C.g)y-=Math.abs(Math.sin(t/130+i*1.9))*6;} /* v1.91.578: something new in the camp — they run over and jump (campshow.js) */
    chib(look2,"s"+i,x,y,.72,flip,dy);POS.s.push([x+9,y-2]);if(i===who)bubble.push([x+9,y-2]);}
  // coach paces in front of the class, assistants help out
  const hl=typeof hdLag==="function"&&ctx.canvas.dataset&&ctx.canvas.dataset.act==="campmenu"?k=>hdLag(k,t):()=>0,cl=typeof hdCoach==="function"?hdCoach(t):[0,0],cw=wander(77,t-hl("c"),L.coach,4200),csh=img(typeof santaOn==="function"&&santaOn()?"coach_daeng_xmas_sheet.webp":"coach_daeng_sheet.webp"); /* v1.91.355 (Man): Santa Kru Daeng during the festival */ /* v1.92 (Man): Kru Daeng's own sprite sheet (idle, guard, walk, point, kick, cheer); the chibi stays until it loads */
  const cst=L.two?cbStay(L,2,t-hl("c")):[1,null];if(cst&&cst[0]<1){cw.x=cbX(L,cw.x,cst[0]);cw.flip=cst[1];cw.moving=true;}
  if(cst)POS.c=[cw.x+10,cw.y-12];
  if(G.noCoach||!cst){}/* a branch camp: Kru Daeng stays home */
  else if(csh.complete&&csh.naturalWidth){const row=L.lineup||!cw.moving&&mood==="night"&&typeof nfCheer==="function"&&nfCheer(t)?5:cw.moving?2:[0,1,3,1,4][Math.floor((t+700)/2600)%5],fr=Math.floor(t/(row===0||row===5?260:160))%4,fy=cw.y+27;
    D.push({y:fy,f:()=>{ctx.imageSmoothingEnabled=true;drawFrame(ctx,csh,row,fr,(cw.x+10+cl[0])*S,(fy-cl[1])*S,44*S,cw.flip);mask(csh,row,fr,(cw.x+10+cl[0])*S,(fy-cl[1])*S,44*S,cw.flip);}});}
  else chib(COACH_LOOK,"coach",cw.x,cw.y,.85,cw.flip,cw.moving?Math.floor(t/140)%2:Math.floor(t/500)%2);
  // v1.23: hired trainers walk the yard with their own pixel sprites
  /* v1.91.582 (Man: "do the people I hired walk around the camp?"): the teachers of the little ones stay with the class, Pook follows the pets; whoever is away on a course is not here */
  const away=typeof staffAway==="function"?k=>staffAway(G,k):()=>0,p0=(G.pets||[])[0];
  [...(G.staff||[]).map(k=>[k,L.staff]),...(G.kids||[]).map(k=>[k,L.stu]),...(G.petKeeper&&G.petKeeper.lv?[["spook",p0&&L.pet&&L.pet(p0.k)||L.dog||L.staff]]:[])].filter(q=>!away(q[0])).forEach(([k,bx],i)=>{const a=wander(500+i,t+i*1300,bx,3900+i*300);if(L.two){const q=cbStay(L,5+i*3,t);if(!q)return;if(q[0]<1){a.x=cbX(L,a.x,q[0]);a.flip=q[1];a.moving=true;}}const sf={id:"staff_"+k,canon:false};const ph=hashStr(sf.id)%2000;
    const row=a.moving?"walk":Math.floor((t+ph)/2600)%3===2?"guard":"idle";const fr=Math.floor(t/(row==="idle"?260:150))%4;
    D.push({y:a.y+24,f:()=>{ctx.imageSmoothingEnabled=true;const own=STAFF_ART.includes(k)?img("staff_"+k+"_sheet.webp"):null;const ss=own&&own.complete&&own.naturalWidth?own:sheetFor(sf);const sz=L.fbKey==="art"?((ss.naturalWidth||ss.width||0)>=1024?42:37):30;drawFrame(ctx,ss,ROW[row],fr,(a.x+10)*S,(a.y+24)*S,sz*S,a.flip);mask(ss,ROW[row],fr,(a.x+10)*S,(a.y+24)*S,sz*S,a.flip);}});});
  if(G.avatar){const pw=wander(31,t,L.player,5200);POS.me=[pw.x+10,pw.y-2];POS.meFoot=[pw.x+10,pw.y+27];chib(G.avatar,"player",pw.x,pw.y,.85,pw.flip,pw.moving?Math.floor(t/130)%2:Math.floor(t/420)%2);}
  // v1.51: adopted pets roam the yard (the stray soi dog stays until a dog is adopted)
  (G.pets||[]).forEach((p,i)=>{const w=wander(600+i*13,t+i*900-hl(p.k==="dog"?"d":p.k),(L.pet&&L.pet(p.k))||PET_BOX[p.k]||[20,150,300,170],PET_SPD[p.k]||3000);if(L.two){const q=cbStay(L,4+i*5,t-hl(p.k==="dog"?"d":p.k));if(!q)return;if(q[0]<1){w.x=cbX(L,w.x,q[0]);w.flip=q[1];w.moving=true;}}const px=w.x,py=w.y,fl=w.flip?-1:1,wd=p.k==="dog"?15:11,Z=2;
    if(p.k==="dog")POS.d=[px+wd,py-2];else POS[p.k]=[px+wd,py-2];
    D.push({y:py+14,f:()=>{if(typeof petHub==="function"&&petHub(ctx,p.k,(px+wd*Z/2)*S,(py+9*Z)*S,fl,t+i*333,w.moving,S))return;/* v1.91.144: pets with sprite art draw themselves (src/pets.js) */const Q=(x,y,ww,h,c)=>P(fl>0?px+x*Z:px+(wd-x-ww)*Z,py+y*Z,ww*Z,h*Z,c);drawPetQ(Q,p.k,t+i*333,w.moving);}});});
  if(!(G.pets||[]).some(p=>p.k==="dog")){const dw=wander(5,t-hl("d"),L.dog,2600),dst=L.two?cbStay(L,1,t-hl("d")):[1,null];if(dst){if(dst[0]<1){dw.x=cbX(L,dw.x,dst[0]);dw.flip=dst[1];dw.moving=true;}const dx=dw.x,dy=dw.y+8,fl=dw.flip?-1:1,leg=dw.moving&&Math.floor(t/90)%2;POS.d=[dx+5,dy-3];
   D.push({y:dy+6,f:()=>{const Q=(x,y,w,h,c)=>P(fl>0?dx+x:dx+10-x-w,dy+y,w,h,c);Q(1,1,8,4,"#c99a5e");Q(8,-1,3,3,"#c99a5e");Q(10,0,1,1,"#2b2530");Q(0,Math.floor(t/150)%2?0:1,2,1,"#c99a5e");
     Q(1+(leg?1:0),5,1,2,"#a87a44");Q(7-(leg?1:0),5,1,2,"#a87a44");}});}}
  for(let k=0;k<2;k++){const cx=L.hens[0]+k*22+Math.sin(t/1700+k)*6,cy=L.hens[1]+k*4,peck=Math.floor(t/300+k*2)%5===0;
    D.push({y:cy+4,f:()=>{P(cx,cy,4,3,"#f2f2f2");P(cx+3,cy-2+(peck?2:0),2,2,"#f2f2f2");P(cx+5,cy-1+(peck?2:0),1,1,"#e8a23a");P(cx+3,cy-3+(peck?2:0),1,1,"#d23246");}});}
  // fighters: activity rotates every few seconds so the camp never freezes
  const PALL0=L.empty?[]:campPeople(G),IN=typeof dsIn==="function"?dsIn(G,PALL0,L):null,PALL=IN?PALL0.filter(p=>!IN.includes(p)):PALL0;if(IN)for(const p of IN){const q=fbStore(L)[p.f.id];if(q)q.act=null;}PALL.forEach((p,pi)=>{p.pi=pi;});const PPL=L.two&&!L.lineup?PALL.filter(p=>cbArea(p,t,L,PALL)===(L.area?1:0)):PALL; /* v1.91.578: two yards, each draws who is there */
  const GP=ghostPass(G,t,mood,L,PPL);
  for(const p of PPL){if(typeof hdYard==="function"&&hdYard(ctx,p.f,t,S,P,L,POS,D))continue; /* v1.91.561: she is in the player's hand (yardhand.js) */
    let row=p.row,x,y,flip=false,fr=Math.floor(t/150+p.k*2)%4;
    if(row==="cycle")row=["guard","punch","knee","walk"][Math.floor(t/2200+p.k)%4];
    if(L.lineup){const n=PPL.length,span=Math.min(220,n*34);let li=p.pi;if(L.win){const wi=PPL.findIndex(q=>q.f.id===L.win),mid=n>>1;if(p.pi===wi)li=mid;else{li=p.pi-(p.pi>wi?1:0);if(li>=mid)li++;}}x=160-span/2+(li+.5)*span/n;y=158+(li%2)*4;row="win";fr=Math.floor(t/180+p.pi)%4;
      if(L.win){const me=p.f.id===L.win;y=me?164:154+(li%2)*4;(CSH.ln=CSH.ln||{})[p.f.id]=[x,y];y-=Math.abs(Math.sin(t/(me?190:150)+li))*(me?9:5);}} /* v1.92: camp card — everyone lines up and cheers */
    else if(L.shelter){const w=wander(60+p.k,t,L.shelter,5200);x=w.x;y=w.y;flip=w.flip;row=w.moving?"walk":"idle";const hb=typeof hdBack==="function"?hdBack(p.f.id,t,x,y):null;if(hb){[x,y,flip]=hb;row="walk";fr=Math.floor(t/80)%4;}}
    else if(GP&&GP.down(p.f.id)){const st=fbStore(L)[p.f.id];x=st.pos[0];y=st.pos[1];const k=GP.fz.indexOf(p.f.id);POS["F"+k]=[x,y-40];
      if(GP.lying(p.f.id)){const f=p.f,dir=k%2?-1:1;POS["F"+k]=[x,y-22];
        D.push({y,f:()=>{ctx.save();ctx.translate(x*S,(y-7)*S);ctx.rotate(dir*Math.PI/2);ctx.imageSmoothingEnabled=true;drawFrame(ctx,sheetFor(f),ROW.idle,0,0,0+15*S,46*S,dir<0);mask(sheetFor(f),ROW.idle,0,0,0+15*S,46*S,dir<0);ctx.restore();
          for(let j=0;j<3;j++){const a=t/300+j*2.1;P(x+dir*16+Math.cos(a)*6,y-16+Math.sin(a)*2,1.5,1.5,"#ffd84a");}}});
        continue;}
      row="guard";fr=Math.floor(t/60)%4;flip=GP.dir<0?false:true;x+=Math.sin(t/25)*1.2;}
    else if(GP&&GP.tc&&GP.near(p.f.id)){const m=tcNear(GP,p.f.id,fbStore(L)[p.f.id],t);x=m.x;y=m.y;flip=m.flip;row=m.row;fr=m.fr;} /* v1.91.578: tanichase.js */
    else{const m=campMove(G,p,t,L,POS,PPL,mood);x=m.x;y=m.y;flip=m.flip;row=m.row;fr=m.fr;}
    POS[p.f.id]=[x,y-40];if(GP&&GP.tc&&GP.fz.includes(p.f.id))POS["F"+GP.fz.indexOf(p.f.id)]=[x,y-40];
    const f=p.f,hop=L.cheer&&!L.lineup&&(L.cheer.hop||!L.cheer.g)?Math.abs(Math.sin(t/160+p.pi))*6:typeof ctHop==="function"&&!L.lineup?ctHop(f.id,t)||(mood==="night"&&typeof nfHop==="function"?nfHop(f.id,t):0):0,rr=hop?"win":row;D.push({y,f:()=>{ctx.imageSmoothingEnabled=true;const sh=sheetFor(f);if(typeof tbRim==="function"&&!L.lineup)tbRim(ctx,f,sh,ROW[rr],fr,x*S,(y-hop)*S,46*S*ringK(f),flip,t,S);drawFrame(ctx,sh,ROW[rr],fr,x*S,(y-hop)*S,46*S*ringK(f),flip);mask(sh,ROW[rr],fr,x*S,(y-hop)*S,46*S*ringK(f),flip);}});}
  if(typeof CT!=="undefined"&&!L.lineup&&ctx.canvas.dataset&&ctx.canvas.dataset.act==="campmenu")CT.pos=POS; /* v1.91.561: tap somebody in the camp picture (micro.js) */
  // birds cross the sky now and then
  {const bt=(t%14000)/14000;if(bt<.5){const bxp=-10+bt*2*340;for(let k=0;k<3;k++){const yy=26+k*5+Math.sin(t/200+k)*2,wing=Math.floor(t/160+k)%2;P(bxp-k*9,yy,2,1,"#1b1230");P(bxp-k*9-2,yy-wing,2,1,"#1b1230");P(bxp-k*9+2,yy-wing,2,1,"#1b1230");}}}
  /* v1.91.380 (Man: Nang Tani shows up at night and everyone jumps): once her shrine stands she drifts out beside it for part of the night */
  if(GP&&GP.tc)tcDraw(ctx,S,P,t,GP,D,POS,L);else if(mood==="night"&&L.taniAt&&G.gh&&G.gh.shrine&&ph>.18&&ph<.86&&!L.lineup){const [tx,ty]=L.taniAt,fade=Math.min(1,(ph-.18)/.06,(.86-ph)/.06),bob=Math.sin(t/600)*1.2,fr=Math.floor(t/260)%4;
    POS.t=[tx,ty-40+bob];D.push({y:ty,f:()=>{ctx.imageSmoothingEnabled=true;drawFrame(ctx,sheetFor({id:"tani",sprite:"tani"}),ROW.idle,fr,tx*S,(ty+bob)*S,44*S,true,.78*fade);}});}
  if(GP&&GP.vis){const g=GP.vis;D.push({y:g.k==="krasue"?0:g.y,f:()=>{ctx.imageSmoothingEnabled=true;const al=g.k==="krasue"?.92:1,gs=sheetFor({id:g.k,sprite:g.k}),gf=Math.floor(t/(g.back?60:110))%4;if(g.rot){ctx.save();ctx.translate(g.x*S,(g.y-g.h/2)*S);ctx.rotate(g.rot);drawFrame(ctx,gs,ROW.walk,gf,0,g.h/2*S,g.h*S,false,al);ctx.restore();}else drawFrame(ctx,gs,ROW.walk,gf,g.x*S,g.y*S,g.h*S,g.back?true:GP.dir<0,al);}});}
  (L.extra||[]).forEach(e=>D.push(e));if(L.pre)L.pre();
  D.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
  if(L.post)L.post();
  const talking=!L.lineup&&(typeof ctDraw==="function"&&ctx.canvas.dataset&&ctx.canvas.dataset.act==="campmenu"&&ctDraw(ctx,t,S,P,POS)||campTalk(ctx,G,t,S,P,POS,mood,L));
  if(typeof tbDraw==="function"&&!L.lineup)tbDraw(ctx,t,S,POS);
  if(typeof hdPost==="function"&&!L.lineup)hdPost(ctx,t,S,P,POS);
  if(!talking&&!(typeof window!=="undefined"&&window.__campTalk===false))for(const [x,y] of bubble){const tx=SAYS[bi%SAYS.length];ctx.save();ctx.font=`700 ${7*S}px "Chakra Petch",sans-serif`;const w=ctx.measureText(tx).width/S+6;
    const B=pxBub(ctx,S,x-w/2-2,y-16,w+4,12,x,{round:3});CTALK.box=[...B,t];ctx.fillStyle="#1b1230";ctx.textAlign="center";ctx.fillText(tx,(B[0]+B[2]/2)*S,(B[1]+8.6)*S);ctx.restore();}
}
/* v1.91.380 (Man: "people box in the same spot all day — I want them walking around: swapping partners in the ring, chatting here and there,
   playing with the pets, teaching the students, coming over to talk to the player"). Every 10-18 s each fighter picks something to do and walks there.
   Their training plan still counts: a bag-work plan goes to the bag more often. The ring takes two at a time, the bags two, one visitor for the manager.
   Hurt or resting fighters only rest, see the pets, chat or visit the manager. Rain and the camp-card line-up keep their old behaviour. */
const CAMP_FB={},CAMP_FB_OLD={};let fbRingNext=0;
/* each camp drawing keeps its own walkers — two canvases with different layouts sharing one state pulled people back and forth */
const fbStore=L=>L&&L.fbKey==="art"?CAMP_FB:CAMP_FB_OLD;
function fbChoose(G,p,t,L,POS,PPL,st,mood){const FB=fbStore(L);const id=p.f.id,R=Math.random;
  const busy=(a,ex)=>Object.entries(FB).filter(([k,v])=>k!==ex&&v.act===a&&t<v.end&&PPL.some(q=>q.f.id===k));
  const pets=["d","cat","rooster","turtle","otter"].filter(k=>POS[k]);
  const hurt=p.f.injury||p.f.plan.preset==="rest";const pref=p.spot;
  const W=hurt?{rest:3,pet:pets.length?2:0,chat:1,mgr:POS.me?1:0}
    :{ring:2+(pref==="ring"?3:0),bag:1.5+(pref==="bag"?3:0),run:.8+(pref==="run"?3:0),chat:2,pet:pets.length?1.2:0,teach:(POS.s||[]).length&&mood!=="night"?1.5:0,mgr:POS.me?1:0,shadow:1};
  if(L.area)delete W.ring;
  /* v1.91.380 (Man: "I like the sparring — keep it longer"): the ring always takes a pair, stays busy most of the time, 25-35 s a pair */
  const freeMates=PPL.filter(q=>q.f.id!==id&&!q.f.injury&&q.f.plan.preset!=="rest"&&!(FB[q.f.id]&&["ring","mgr"].includes(FB[q.f.id].act)&&t<FB[q.f.id].end));
  if(W.ring!=null){if(busy("ring",id).length||!freeMates.length||t<fbRingNext)W.ring=0;else W.ring+=5;}if(L.doors&&L.doors.length)W.door=1.8;if(busy("bag",id).length>=(L.bags?L.bags.length:2))W.bag=0;if(busy("mgr",id).length>=1)W.mgr=0;
  const mates=PPL.filter(q=>q.f.id!==id&&!(FB[q.f.id]&&["ring","mgr"].includes(FB[q.f.id].act)&&t<FB[q.f.id].end));if(!mates.length)W.chat=0;
  if(st.act&&W[st.act])W[st.act]*=.35; /* don't do the same thing twice running */
  let tot=0;for(const k in W)tot+=W[k];let r=R()*tot,act="shadow";for(const k in W){r-=W[k];if(r<=0){act=k;break;}}
  st.act=act;st.end=t+9000+R()*9000;st.onTrack=false;st.with=null;st.here=false;
  if(act==="ring"){const b=freeMates[Math.floor(R()*freeMates.length)].f.id;st.slot=0;st.end=t+25000+R()*10000;st.with=b;fbRingNext=st.end+3500+R()*5000; /* a breather between pairs */
    const bs=FB[b]||(FB[b]={pos:null});Object.assign(bs,{act:"ring",slot:1,end:st.end,with:id,onTrack:false,here:false});}
  else if(act==="bag"){const used=busy("bag",id).map(([,v])=>v.slot);st.slot=used.includes(0)?1:0;}
  else if(act==="pet"){st.pet=pets[Math.floor(R()*pets.length)];st.side=busy("pet",id).some(([,v])=>v.pet===st.pet&&v.side>0)?-15:13;}
  else if(act==="teach")st.tx=R();
  else if(act==="rest")st.at=[30+R()*90,158+R()*12];
  else if(act==="door"){const d=L.doors[Math.floor(R()*L.doors.length)];st.at=[d[0]-16+R()*32,d[1]+R()*5];}
  else if(act==="shadow")st.at=[50+R()*230,140+R()*30];
  else if(act==="chat"){const b=mates[Math.floor(R()*mates.length)],bid=b.f.id,m=[80+R()*190,142+R()*26];
    st.at=[m[0]-13,m[1]];st.with=bid;const bs=FB[bid]||(FB[bid]={pos:null});Object.assign(bs,{act:"chat",end:st.end,at:[m[0]+13,m[1]],with:id,onTrack:false,here:false});}}
function fbTarget(st,L,POS){const a=st.act;
  if(a==="ring")return [L.ring[0]+40+st.slot*44,L.ring[1]+30];
  if(a==="bag"){const b=L.bags&&L.bags[st.slot];return b?[b[0],b[1]]:[L.bag[0]-st.slot*14,L.bag[1]];}
  if(a==="run")return [40,172];
  if(a==="pet"){const q=POS[st.pet];return q?[q[0]+(st.side||13),Math.min(176,q[1]+18+(st.side<0?3:0))]:st.pos;} /* two at one pet stand either side */
  if(a==="mgr"){const q=POS.meFoot;return q?[q[0]+17,q[1]]:st.pos;}
  if(a==="teach")return [L.drill[0]+st.tx*L.drill[1]*4,Math.min(176,L.drill[2]+34)];
  return st.at||st.pos;}
function campMove(G,p,t,L,POS,PPL,mood){const FB=fbStore(L),id=p.f.id,st=FB[id]||(FB[id]={});
  if(!st.pos){const h=hashStr(id);st.pos=[60+h%200,145+h%25];}
  const dt=Math.min(80,st.lt?t-st.lt:0);st.lt=t;
  if(!st.act||t>st.end||((st.act==="chat"||st.act==="ring")&&(!FB[st.with]||FB[st.with].with!==id))||(st.act==="pet"&&!POS[st.pet])||(st.act==="mgr"&&!POS.me))fbChoose(G,p,t,L,POS,PPL,st,mood);
  if(st.act==="run"&&st.onTrack){const RL=260,ps=((t-st.t0)/30)%(RL*2);st.pos=[40+(ps<RL?ps:RL*2-ps),172];return {x:st.pos[0],y:172,flip:ps>=RL,row:"walk",fr:Math.floor(t/150)%4};}
  /* v1.91.383 (Man: "some of them jitter badly"): once there, only start walking again if the spot drifts well away (pets and the manager keep moving),
     and keep facing the same way unless really moving sideways */
  const tg=fbTarget(st,L,POS),dx=tg[0]-st.pos[0],dy=tg[1]-st.pos[1],d=Math.hypot(dx,dy);
  if(st.act==="go"&&d<=3){cbGone(st,t);return {x:tg[0],y:tg[1],flip:!!st.wf,row:"walk",fr:0};}
  if(d>(st.here?12:2.5)){const k=Math.min(1,.042*dt/d);st.pos[0]+=dx*k;st.pos[1]+=dy*k;st.here=false;if(Math.abs(dx)>1.5)st.wf=dx<0;return {x:st.pos[0],y:st.pos[1],flip:!!st.wf,row:"walk",fr:Math.floor(t/150)%4};}
  if(st.act==="run"){st.onTrack=true;st.t0=t;}
  st.here=true;const ph=hashStr(id)%997,cyc=(rows,ms)=>rows[Math.floor((t+ph)/ms)%rows.length];
  const face=q=>q?q[0]<st.pos[0]:false;let row="idle",flip=false;
  if(st.act==="ring"){/* the pair closes in and backs off together; one attacks while the other covers up, then they swap */
    const o=FB[st.with],both=o&&o.here,turn=Math.floor(t/1700)%2,att=both?turn===st.slot:true,gap=both?Math.sin(t/900)*7:0,lean=att&&both?(st.slot===0?4:-4):0;
    const k=Math.floor((t%1700)/425);row=att?["guard","punch","knee","punch"][k]:"guard";flip=st.slot===1;
    const sh=Math.sin(t/2300)*8,x=st.pos[0]+sh+(st.slot===0?-gap:gap)+lean;POS["R"+st.slot]=[x,st.pos[1]-40];
    return {x,y:st.pos[1],flip,row,fr:att?Math.floor(t/120)%4:Math.floor(t/260)%4};}
  if(st.act==="bag"){row=cyc(["punch","knee","punch","guard"],1200);flip=!!(L.bags&&L.bags[st.slot]&&L.bags[st.slot][2]);}
  else if(st.act==="teach"){row=cyc(["guard","punch","guard","guard"],1100);flip=true;}
  else if(st.act==="shadow")row=cyc(["guard","punch","knee","guard"],1500);
  else if(st.act==="chat"){const o=FB[st.with];flip=o&&o.pos?o.pos[0]<st.pos[0]:false;}
  else if(st.act==="pet")flip=face(POS[st.pet]);
  else if(st.act==="mgr")flip=face(POS.meFoot);
  return {x:st.pos[0],y:st.pos[1],flip,row,fr:Math.floor(t/(row==="idle"?260:150))%4};}
/* v1.91.383 (Man: "other ghosts flying past now and then — anyone in camp who sees one faints"): at night, every minute or two,
   a krasue drifts across the sky or a phi phong scurries across the yard. One or two fighters shriek, keel over with stars over their heads,
   and Kru Daeng gets them back up. Rain, the camp card and the old hand-drawn camp skip it. */
const GPASS={next:0,t0:-1,k:null,dir:1,fz:[],tc:null};
function ghostPass(G,t,mood,L,PPL){if(L.lineup||L.shelter||L.fbKey!=="art")return null;
  const force=typeof window!=="undefined"&&window.__ghostNow;if(force){window.__ghostNow=0;GPASS.next=t;}
  if(!GPASS.next)GPASS.next=t+40000+Math.random()*50000;if(GPASS.t0<0&&mood==="night"&&t>GPASS.next-15000)for(const k of ["krasue","phiphong"])sheetFor({id:k,sprite:k}); /* fetched before it runs in */
  if(GPASS.t0<0){if(t<GPASS.next||(mood!=="night"&&!force))return null;
    const FB=fbStore(L),ok=PPL.filter(q=>FB[q.f.id]&&FB[q.f.id].pos&&!(FB[q.f.id].act==="run"&&FB[q.f.id].onTrack));if(!ok.length){GPASS.next=t+20000;return null;}
    GPASS.t0=t;GPASS.k=Math.random()<.55?"krasue":"phiphong";GPASS.dir=Math.random()<.5?1:-1;
    GPASS.fz=ok.sort(()=>Math.random()-.5).slice(0,Math.min(2,ok.length)).map(q=>q.f.id);
    GPASS.tc=!L.area&&typeof tcPlan==="function"?tcPlan(G,force):null;if(GPASS.tc){GPASS.dir=1;CTALK.cur={sk:tcTalk(GPASS.tc,GPASS.k),si:0};CTALK.i=0;CTALK.t0=t+250;return tcFrame(0,t);}
    const yell=GPASS.k==="krasue"?["K-krasue!!!","A floating head!!"]:["Phi phong!!!","Mommy!!"],sk=GPASS.fz.map((id,i)=>["F"+i,yell[i]]);
    sk.push(["c",GPASS.k==="krasue"?"Up, up! It was just a krasue passing by!":"Up, up! The phi phong's gone!"]);
    if(G.gh&&G.gh.shrine&&mood==="night")sk.push(["t","Those are no friends of mine."]);
    CTALK.cur={sk,si:0};CTALK.i=0;CTALK.t0=t+1400;}
  const e=t-GPASS.t0;if(GPASS.tc&&e<TC_END){if(L.area)return null;return tcFrame(e,t);}if(GPASS.tc||e>11000){GPASS.tc=null;GPASS.t0=-1;GPASS.next=t+60000+Math.random()*60000;return null;}
  const dur=GPASS.k==="krasue"?6500:4800,u=e/dur,vis=u<1?(GPASS.k==="krasue"?{k:"krasue",x:GPASS.dir>0?-30+u*380:350-u*380,y:96+Math.sin(e/300)*6,h:40}:{k:"phiphong",x:GPASS.dir>0?-30+u*380:350-u*380,y:178,h:46}):null;
  return {vis,dir:GPASS.dir,fz:GPASS.fz,down:id=>GPASS.fz.includes(id)&&e>1200&&e<9600,lying:id=>e>2600+GPASS.fz.indexOf(id)*500};}
/* v1.91.380 (Man: "make the camp feel alive — Kru Daeng and the others saying funny things, Nang Tani at night with everyone jumping, festival lines too").
   Little two-to-three-line skits in speech bubbles over the yard. A skit only plays when everyone in it is on screen
   (c coach · k Kati · m Mali · r Rin · p Ploy · f Fah · b Baiyok · s a student · d the dog · t Nang Tani · x a hurt or worn-out fighter of ours).
   What's going on (night, rain, haze, heat, a festival, money, injuries, Nang Tani) picks the pool first; the everyday pool fills the rest. */
const CTALK_DAY=[
 [["c","Hips lower! You're not waiting for a bus!"]],
 [["c","Soft kickers wash dishes tonight!"],["s","Kru, I've always kicked soft…"]],
 [["k","I'm kicking this bag apart today!"],["c","That bag costs two thousand, Kati!"]],
 [["m","Mali snuck two spoons of fish sauce into Kru's som tam~"],["c","…Why's the som tam so salty today?"]],
 [["r","1,204 punches today."],["k","Rin, you count those?!"],["r","Counting the sound of the bag."]],
 [["f","Fah's not here to watch you train! Just passing!"]],
 [["p","Stretch before training. I don't want anyone hurt."]],
 [["m","Fah~ can I borrow a hair tie?"],["f","Keep it. Fah has a dozen."]],
 [["c","When I was young I ran up Doi Suthep every morning."],["k","Yesterday you said Doi Pui, Kru."],["c","…Both mountains, then."]],
 [["s","Kati! Can I get your autograph?"],["k","Sure! On your glove?"]],
 [["b","…Two hundred ninety-nine, three hundred."],["b","Lost count. Start over."]],
 [["d","Woof!"],["c","Spot! He took the hand wraps again!"]],
 [["r","Power bill's up 12%. Who left the fan on?"],["m","…Wasn't Mali."]],
 [["p","Mali, elbow's dropping again."],["m","How did you see that, Ploy?! Your back was turned!"]],
 [["f","Who ate Fah's snacks in the fridge!"],["r","That bag has Mali's name on it."],["m","Mali wrote on the wrong bag~"]],
 [["c","Auntie Daeng made sticky rice and grilled pork! Eat after training!"],["s","Yay!!"]],
 [["k","Rin, am I kicking higher?"],["r","2 cm higher."]],
 [["f","Fah kicks higher than Kati."],["k","Fah! Let's measure it!"]],
 [["c","Breathe out when you strike! Not hold it till you turn green!"]],
 [["s","Kru, why don't you have hair?"],["c","…Three laps. Go."]],
 [["b","I've got Kati's last move down now."],["k","Huh!? I only came up with that move yesterday!"]],
 [["p","Water. Drink water, everyone."],["m","Ploy's like a mom~"],["p","…Drink water."]],
 [["k","I made my own cheer sign! …I spelled it wrong again."],["r","Three signs, three different misspellings. Interesting."]],
 [["m","Rin, thirty-six times twenty-five?"],["r","…Hold on."],["m","Nine hundred~ Mali wins again."]],
 [["m","The hero died at the end last night~"],["f","…Fah wasn't watching! …But why did he have to die!"]],
 [["r","My omelette isn't burnt today."],["k","Then why is it black, Rin?"],["r","…Sauce."]],
 [["p","Who stepped on the morning glory bed?"],["d","Woof."],["p","…Dang."]],
 [["f","Whose motorbike is going clack-clack? Bring it to Fah!"],["s","Can you do my bicycle, Fah?"],["f","Sure! Free!"]],
 [["p","(hums an old song while wrapping her hands)"],["m","Ploy's singing!? Sing more~"],["p","…I wasn't singing."]],
 [["k","I woke up three hours before my alarm today."],["c","And I woke up because of you."]],
 [["f","Fah's on tiger design number fifty-one!"],["k","Let me see!"],["f","…Don't laugh at the tail."]],
 [["r","Praew sent knee tape for Ploy."],["p","…Tell her thanks."]],
 [["r","Zumba in the park this evening. Who's coming?"],["m","Mali's in~!"],["f","…Fah's coming too, but standing at the back."]],
 [["f","Another round of Snakes and Ladders, Rin?"],["r","…No."],["f","Scared to lose!"],["r","Set up the board."]],
 [["r","Kati, is this the right smell?"],["k","It's burnt, Rin!"]],
 [["m","Who wants to try Mali's new khanom krok recipe~"],["k","Which recipe?"],["m","Kaeng tai pla~"],["k","…I'm going for a run first."]],
 [["m","Ploy, eight o'clock this Friday, okay~?"],["p","…Shh."],["f","What's at eight!?"]],
 [["m","Mali's chili plant is flowering~"],["p","Don't pick them yet. Wait till they turn red."]],
 [["r","Fah, your bike's hit three thousand kilometers since the last oil change."],["f","I know already! …Thanks."]],
 [["f","Rin! This omelette isn't burnt!"],["r","I listened to the oil. I didn't even look at the clock."]],
 [["k","You're watching my tapes again, Ploy?"],["p","…You raised your elbow late last fight."],["k","That's not true! …Is it?"]],
 [["f","Ploy, sing us a song!"],["p","Delete the clip first."],["f","Not deleting it!"]],
 [["b","(photographing a cat on the sandbag)"],["k","What are you taking pictures of, Baiyok?"],["b","Photo twenty-three."]],
 [["k", "(stops in front of the sky-blue house at the end of the village for a moment, then runs on)"]],
 [["k", "I'm not the best fighter in this camp."], ["c", "But you train the most."], ["k", "…You've been counting, Kru?"]],
 [["s", "Kati, I'm not good at talking."], ["k", "That's okay. Hit the pad. I'm listening."]],
 [["k", "Chicken rice, same place?"], ["m", "You've ordered the same thing from the same place for three years~"], ["k", "Because it's already good!"]],
 [["m", "(snaps at a kid cutting the line, then quickly smiles)"], ["m", "…Back of the line, please~"]],
 [["m", "Someone left flowers at the camp gate again~"], ["f", "Who are they for?!"], ["m", "No idea. I offered them at the shrine~"]],
 [["m", "You're two baht short on the change, auntie."], ["s", "How did you know?"], ["m", "Habit since I was five~"]],
 [["r", "(pushes up her glasses and steps back half a pace when someone runs at her)"]],
 [["s", "Rin, you're so smart."], ["r", "…I'm a good fighter too, you know."]],
 [["r", "It's seventeen steps from the bags to the door."], ["k", "Why count that, Rin?"], ["r", "…Just in case."]],
 [["f", "Auntie! Save Fah five sausages, Fah'll be back!"], ["s", "Do you know every shop?"], ["f", "The whole neighbourhood!"]],
 [["f", "(watches a girl in a frilly skirt walk past, a bit too long)"], ["f", "…What? Fah wasn't looking!"]],
 [["f", "Fah fixed the kid's bike. For free."], ["c", "You fixed Auntie Daeng's fan this morning too."], ["f", "Shush!"]],
 [["p", "(leaves a carton of milk by the bag of a kid who skipped breakfast, and walks on like nothing happened)"]],
 [["s", "Ploy, were you born good at everything?"], ["p", "…Get up at five tomorrow, then ask me again."]],
 [["p", "Fah, your hair's a mess."], ["f", "Don't fix it!"], ["p", "(fixes it anyway)"]],
 [["r", "Kati, no training past nine."], ["k", "One more round, Rin."], ["r", "…That's round twelve."]],
 [["k", "Fah, that kick was beautiful."], ["f", "…Huh? Are you complimenting Fah?"], ["k", "For real!"], ["f", "(ears go red)"]],
 [["p", "Who was staring at the ring without blinking just now?"], ["m", "The manager~"], ["p", "…Hm."]],
 [["m", "Rin, smile a little~"], ["r", "I am smiling."], ["m", "…Your mouth moved two millimetres."]],
 [["f", "Robo-Baiyok! Do the robot voice!"], ["b", "…Fah detected. Volume exceeds standard levels."], ["f", "Hahaha! Again! Again!"], ["b", "(corner of her mouth twitches) …Robot mode: off."]],
 [["s", "Baiyok, are you really a robot?"], ["b", "Confirmed. I am a robot. I charge on Grandma's rice soup."]]
];
const CTALK_NIGHT=[
 [["c","Ten o'clock! Bed, everyone!"],["k","One more round, Kru!"]],
 [["r","I count 52 stars."]],
 [["s","Mom's still not here…"],["c","I'll ride you home myself."]],
 [["m","Mali's hungry again. Who wants to grab a bite~"],["f","…Fah's coming too. Not hungry though."]],
 [["f","Fah's not scared of the dark! Just… walk closer."]],
 [["p","Lights off in the gym. I'll lock up."]],
 [["c","The crickets sound nice tonight."],["k","Grandpa loved this sound too."]],
 [["d","Woof! Woof!"],["c","Who are you barking at… it's pitch dark."]],
 [["r", "(sits in the dark analysis room, black notebook closed on her lap)"]],
 [["k", "(whispers to the first pair of gloves under her pillow)"]],
 [["f", "(watches far-off lightning, hugging her tiger-print blanket)"], ["p", "…Want to sit over here?"]]
];
const CTALK_TANI=[
 [["t","…"],["k","K-Kru Daeng! Someone's by the shrine!"],["c","Good evening, Mae Tani. Please look after the camp."]],
 [["t","Hungry for bananas…"],["m","Eeek! Mali left bananas at the shrine!"]],
 [["t","Your gloves are on the wrong hands."],["f","…G-ghosts can talk!?"]],
 [["t","Keep it down. I'm sleeping."],["c","Sorry! We're done training!"]],
 [["t","…"],["r","Not in the spreadsheet… not…"]],
 [["t","Your elbow's dropping."],["p","…Yes. Thank you."],["p","Wait. Who did I just talk to?"]],
 [["t","I'm not here to watch you train. Just passing by."],["c","…Those two are exactly alike."]],
 [["t","…"],["s","Mom! Are you here to pick me up…"],["s","That's NOT Mom!!!"]],
 [["t","…"],["d","Whimper…"]],
];
const CTALK_RAIN=[
 [["c","Rain like this? Shadowbox under the roof!"]],
 [["m","Mali's washing is on the line!!"],["k","I already brought it in!"]],
 [["r","94% humidity. Frizz incoming."],["f","Fah's hair doesn't frizz…"],["f","…It's frizzy."]],
 [["s","Can we stop early when it rains, Kru?"],["c","Sure, after ten laps in the rain."]],
];
const CTALK_HAZE=[[["c","Dusty out. Masks on before you run!"]],[["r","Dust is 3x the safe level."],["k","Where did Doi Suthep go?"]]];
const CTALK_HOT=[[["m","So hot my gloves are melting~"]],[["c","Hot or not, we train! …Water break, five minutes."]],[["f","Fah gets the fan first. No stealing!"]]];
const CTALK_FLOOD=[[["c","Gloves up high, quick!"]],[["m","The camp's flooded~ Mali's a great swimmer!"],["p","Not the time to swim, Mali. Help lift the bags."]]];
const CTALK_BROKE=[[["c","Manager… did we pay the power bill?"]],[["r","Money's fine. If nobody eats a lot."],["m","…Mali can eat less."]]];
const CTALK_HURT=[[["x","My knee's still tight…"],["c","Rest. Don't be stubborn!"]],[["x","My legs are done…"],["c","Water break, five minutes! No sneaky training!"]]];
const CTALK_XMAS=[
 [["c","Ho ho ho! …The manager made me wear this."],["k","Merry Christmas, Kru!"]],
 [["m","Does Santa visit boxing camps?"],["f","If he comes, Fah's kicking his sleigh over."]],
 [["s","Kru Daeng, are you Santa?!"],["c","…No. Back to training."]],
 [["r","Gift budget: 99 baht each."],["m","Mali wants fried bananas~"]],
];
const CTALK_LOY=[[["m","Full moon tonight, let's float krathongs~"],["k","I made my krathong from banana leaves!"]],[["r","Bread krathongs break down in 3 days."],["c","…The fish get dinner too."]],[["f","Fah didn't wish anything about you!"]]];
const CTALK_NY=[[["c","New year wish: nobody gets hurt!"],["k","Sathu!"]],[["m","This year Mali won't be late for training~"],["p","…You said that last year too."]]];
const CTALK_SK=[[["m","Water fight!!"],["c","Not into the gear room!"]],[["k","Pouring water for Kru Daeng's blessing!"],["c","…Thank you, kid."]],[["s","Fah's soaked!"],["f","Fah's getting everyone back!!"]]];
/* v1.91.380 (Man: "a few lines for the pets would be nice") — only for pets the camp has adopted */
const CTALK_PET=[
 [["cat","Meow…"],["m","The kitty's sleeping on Mali's gloves again~"]],
 [["cat","Mrrow!"],["c","Who fed the cat mackerel again!"]],
 [["cat","Meow~"],["r","Cats sleep 16 hours a day. Jealous."]],
 [["rooster","Cock-a-doodle-doo!"],["f","It's afternoon! Why crow now!"]],
 [["rooster","Cock-a!"],["k","Our rooster cheers every round!"]],
 [["rooster","Cluck cluck"],["c","Don't peck the fighters' feet!"]],
 [["turtle","…"],["r","The turtle walked 3 m today. A new record."]],
 [["turtle","…"],["k","The turtle's calmer than Ploy."]],
 [["otter","Squeak squeak!"],["m","The otter stole Mali's towel again!"]],
 [["otter","Squeak!"],["p","…Stay out of the ice bucket."]],
 [["d","Woof!"],["s","The camp dog's barking at Kru again!"]],
 [["d","Whine…"],["b","I've drawn this dog 12 times now."]],
 [["stray","Woof!"],["k","It's waiting to get in the car again"]],
 [["stray","Whine, whine"],["p","…It's followed me since morning. I didn't feed it"]],
 [["piglet","Oink!"],["m","Piggy ate half a roll of Mali's hand wraps~"]],
 [["piglet","Oink oink"],["c","Who ordered grilled pork? …Keep your voice down"]],
];
const CTALK_PETN=[[["cat","…"],["f","Cat eyes glowing… Fah's not scared."]],[["rooster","Cock-a!"],["c","It's 2 a.m.! Why are you crowing!"]]];
const CTALK_TANIP=[[["t","…"],["cat","Hiss!!"]],[["t","…"],["rooster","Cluck…"],["c","Even the rooster's scared."]],[["t","And what's your name, little round one?"],["turtle","…"]]];
/* v1.91.380: someone came over to the manager ("me" has no line: it only says the manager must be close) / a fighter teaching the class */
const CTALK_MGR=[[["me",""],["k","Manager! I finished all my training today!"]],[["me",""],["m","Manager~ can Mali have a snack?"]],[["me",""],["r","Manager, tomorrow's schedule is in the chat."]],
 [["me",""],["p","Have you… eaten yet?"]],[["me",""],["f","Hey! Why are you staring at Fah!"]],[["me",""],["b","Hold still. I'm drawing you."]],[["me",""],["c","Manager! The kids are on fire today!"]],
 [["me",""],["k","Manager, did you see that kick!"]],[["me",""],["f","…Fah's not here for you. Just passing."]]];
const CTALK_TEACH=[[["k","Guard up high, like me!"],["s","Like this?"]],[["m","Turn your hips when you kick~ like this!"],["s","Mali, that's so cool!"]],[["r","Breathe out when you punch."],["s","Whoosh!"]],
 [["p","Plant your feet. Don't sway."],["s","Yes, Ploy!"]],[["f","Watch Fah! …Cool, right?"],["s","So cool!"]],[["b","Copy me. One, two."],["s","One, two!"]]];
/* v1.91.380: lines while a pair spars (R0 / R1 = whoever is in the ring) */
const CTALK_RING=[[["c","Time! Water break!"]],[["c","Last round! Push!"]],[["c","Good! Use every weapon!"]],[["c","No hugging! Break!"]],
 [["R0","Another round!"],["R1","Bring it!"]],[["R0","Too slow!"],["R1","I was just testing you!"]],[["R1","Ow! It's sparring, go easy!"],["R0","Sorry! Slipped!"]],
 [["k","Fah! I'm not losing today!"],["f","You say that every day, Kati."]],[["m","Rin reads every one of Mali's punches!"],["r","You lead left every time you breathe in, Mali."]],
 [["p","Guard's dropping."],["k","…Thanks, Ploy."]],[["f","Ploy, go easy!"],["p","This IS gentle."]],[["b","Got that last move down."],["f","Don't copy Fah's moves!"]],
 [["m","Kati! Mali landed a kick!"],["k","That hit my arm. Doesn't count!"]]];

/* v1.91.443 (Man: "let people see their charm, lots of it"): camp lines that only appear after each girl's knot is untied */
const CTALK_AFTER=[
 {need:G=>!!(G.flags&&G.flags.ybSeen),sk:[["b", "I fought well today. …Not well like someone. Well like me."], ["k", "Baiyok just complimented herself!"]]},
 {need:G=>!!(G.flags&&G.flags.ybSeen),sk:[["p", "Baiyok, back at Golden Tiger you warmed up ringside for every one of my fights."], ["b", "…You saw?"], ["p", "Every time. Sorry I never said."]]},
 {need:G=>!!(G.flags&&G.flags.ybWater),sk:[["b", "Fah, hold still. I'm painting your colour."], ["f", "What colour is Fah?!"], ["b", "Orange, black, and lightning."]]},
 {need:G=>!!(G.flags&&G.flags.ybWater),sk:[["b", "(painting the whole camp together, with one clear glass of water in the middle)"]]},
 {need:G=>!!(G.seen&&G.seen.kati_lang),sk:[["s", "Kati, I can say it with punches now!"], ["k", "I heard you loud and clear!"]]},
 {need:G=>!!(G.flags&&G.flags.maliWhole),sk:[["m", "Fah, hands off my khanom khrok."], ["f", "Huh! Mali's being fierce again!"], ["m", "Fierce~"]]},
 {need:G=>!!(G.flags&&G.flags.maliWhole),sk:[["m", "Kru Daeng, put that rice whisky down."], ["c", "…Mali can scold me now?"], ["m", "I can~"]]},
 {need:G=>!!(G.flags&&G.flags.rinStrong),sk:[["r", "Hello."], ["s", "Rin said hi first!"], ["r", "…I didn't calculate it. I just said hi."]]},
 {need:G=>!!(G.flags&&G.flags.rinStrong),sk:[["r", "(writes a little squared sign in the corner of the training board)"]]},
 {need:G=>!!(G.flags&&G.flags.fahCute),sk:[["k", "Fah, you look cute today."], ["f", "…Thanks."], ["k", "Whoa! You didn't argue!"]]},
 {need:G=>!!(G.flags&&G.flags.fahCute),sk:[["f", "(clips in a tiny star hairpin, then hurries to hide it under her hair)"]]},
 {need:G=>!!(G.flags&&G.flags.ployEffort),sk:[["s", "Ploy, I made it up at five!"], ["p", "…Good. Tomorrow, four fifty-five."]]},
 {need:G=>!!(G.seen&&G.seen.ploy_move),sk:[["p", "Manager, did you drink your milk?"], ["k", "What milk?!"], ["p", "…It's nothing."]]}];
const CTALK_WHO={k:"kati",m:"mali",r:"rin",p:"ploy",f:"fah",b:"prod_B",B:"baibua",T:"tabtim",A:"alicia",C:"chaba"}; /* v1.91.582: the regional champions join in (rglife.js) */
const CTALK={cur:null,i:0,t0:0,wait:2500,hist:[]};
function talkAt(POS,sp,x){return sp==="s"?null:sp==="c"?POS.c:sp==="x"?(x&&POS[x.id]):CTALK_WHO[sp]?POS[CTALK_WHO[sp]]:POS[sp];}
function talkHas(POS,G,sp,x){if(sp==="me")return !!POS.me;if(sp==="c")return !!POS.c;if(sp==="s")return POS.s&&POS.s.length>0;if(sp==="d")return !!POS.d;if(sp==="t")return !!POS.t;if(sp==="x")return !!x;
  if(!CTALK_WHO[sp])return !!POS[sp];
  const id=CTALK_WHO[sp];return !!(id&&POS[id]&&G.F[id]&&G.F[id].camp==="player");}
function talkPick(G,POS,mood,L){
  const wk=((typeof gameWeek==="function"?gameWeek(G):1)-1)%52+1,R=roster(G);
  const hurt=R.find(f=>POS[f.id]&&(f.injury||(f.fatigue||0)>=70));
  const pools=[];
  if(POS.t)pools.push(CTALK_TANI,CTALK_TANI,CTALK_TANI);
  if(L.shelter)pools.push(CTALK_RAIN);
  if(typeof santaOn==="function"&&santaOn())pools.push(CTALK_XMAS);
  if((typeof loyFest==="function"&&loyFest())||(wk>=25&&wk<=27))pools.push(CTALK_LOY);
  if(wk>=31&&wk<=33)pools.push(CTALK_NY);if(wk>=46&&wk<=48)pools.push(CTALK_SK);
  if(typeof ytIn==="function"&&ytIn(G,"flood"))pools.push(CTALK_FLOOD);
  if((typeof ytIn==="function"&&ytIn(G,"pm25"))||(wk>=38&&wk<=46&&mood!=="night"))pools.push(CTALK_HAZE);
  if(wk>=44&&wk<=50&&mood==="day")pools.push(CTALK_HOT);
  if((G.cash||0)<3000)pools.push(CTALK_BROKE);
  if(hurt)pools.push(CTALK_HURT);
  if(POS.t)pools.push(CTALK_TANIP);pools.push(mood==="night"?CTALK_PETN:CTALK_PET);if(POS.R0&&POS.R1)pools.push(CTALK_RING,CTALK_RING);pools.push(CTALK_MGR);if(typeof CTALK_AFTER!=="undefined"){const af=CTALK_AFTER.filter(x=>{try{return x.need(G)}catch(e){return false}}).map(x=>x.sk);if(af.length)pools.push(af,af);}if(mood!=="night")pools.push(CTALK_TEACH);if(typeof ctalkRG==="function")try{pools.push(...ctalkRG(G,mood));}catch(e){}
  const base=mood==="night"?CTALK_NIGHT:CTALK_DAY,NFT=typeof nfTalk==="function"&&nfTalk(mood);if(NFT){pools.length=0;pools.push(NFT);} /* v1.91.617: fireworks are all they talk about */
  /* v1.91.380 (Man: "watch the positions — when they're far apart the scene gets confusing"): everyone in a skit must stand close together;
     a student line goes to the student nearest the others */
  const near=sk=>{const pts=sk.filter(([sp])=>sp!=="s").map(([sp])=>talkAt(POS,sp,hurt)).filter(Boolean);if(!pts.length)return true;
    const lim=sk[0][0]==="t"?150:105;for(const a of pts)for(const b of pts)if(Math.abs(a[0]-b[0])>lim||Math.abs(a[1]-b[1])>60)return false;
    if(sk.some(([sp])=>sp==="s"))return (POS.s||[]).some(q=>pts.every(a=>Math.abs(a[0]-q[0])<lim&&Math.abs(a[1]-q[1])<60));return true;};
  const ok=sk=>sk.every(([sp])=>talkHas(POS,G,sp,hurt))&&!CTALK.hist.includes(sk)&&near(sk);
  let cand=[];if(pools.length&&(NFT||POS.t||Math.random()<.55)){for(const P of pools)cand=cand.concat(P.filter(ok));}
  if(!cand.length)cand=base.filter(ok);if(!cand.length)cand=CTALK_DAY.filter(ok);if(!cand.length)return null;
  const sk=cand[Math.floor(Math.random()*cand.length)];CTALK.hist.push(sk);if(CTALK.hist.length>8)CTALK.hist.shift();
  const pts=sk.filter(([sp])=>sp!=="s").map(([sp])=>talkAt(POS,sp,hurt)).filter(Boolean),cx=pts.length?pts.reduce((a,q)=>a+q[0],0)/pts.length:160;
  let si=0;(POS.s||[]).forEach((q,i)=>{if(Math.abs(q[0]-cx)<Math.abs(POS.s[si][0]-cx))si=i;});
  return {sk,hurt:hurt&&hurt.id,si};}
/* draws the current line; returns true while a line is up */
function campTalk(ctx,G,t,S,P,POS,mood,L){
  if(typeof window!=="undefined"&&window.__campTalk===false)return false;
  if(!CTALK.cur){if(!CTALK.t0)CTALK.t0=t;if(t-CTALK.t0<CTALK.wait)return false;const pk=talkPick(G,POS,mood,L);if(!pk){CTALK.t0=t;CTALK.wait=4000;return false;}CTALK.cur=pk;CTALK.i=0;CTALK.t0=t;}
  if(CTALK.cur&&t<CTALK.t0)return false;
  while(CTALK.cur.sk[CTALK.i]&&!CTALK.cur.sk[CTALK.i][1])CTALK.i++;if(CTALK.i>=CTALK.cur.sk.length){CTALK.cur=null;CTALK.wait=3000;return false;}
  const sk=CTALK.cur.sk,[sp,tx0,du]=sk[CTALK.i],dur=du||Math.min(4400,2300+tx0.length*55);
  if(t-CTALK.t0>dur){CTALK.i++;CTALK.t0=t;if(CTALK.i>=sk.length){CTALK.cur=null;CTALK.wait=3200+Math.random()*2600;return false;}return true;}
  const id=sp==="x"?CTALK.cur.hurt:CTALK_WHO[sp]||sp;let at=sp==="s"?POS.s&&(POS.s[CTALK.cur.si]||POS.s[0]):sp==="c"?POS.c:sp==="d"?POS.d:sp==="t"?POS.t:POS[id];
  if(!at)return false;
  const tx=tx0,scare=sk[0][0]==="t"&&sp!=="t"&&sp!=="c"&&/[!?]/.test(tx0),jx=scare?Math.sin(t/30)*1.2:0;
  ctx.save();const px=7.6;ctx.font=`700 ${px*S}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;const mw=q=>ctx.measureText(q).width/S;
  /* v1.91.380 (Man: Rin's bubble was too long): anything wider than ~120 units wraps onto two lines at the space nearest the middle */
  let lines=[tx];if(mw(tx)>120){const sp=[...tx.matchAll(/ /g)].map(m=>m.index);if(sp.length){const c=sp.reduce((a,b)=>Math.abs(b-tx.length/2)<Math.abs(a-tx.length/2)?b:a);lines=[tx.slice(0,c),tx.slice(c+1)];}}
  const w=Math.min(172,Math.max(...lines.map(mw))+12),bh=Math.round(lines.length*9.4+5);
  let bx=at[0]-w/2+jx;bx=Math.max(2,Math.min(318-w,bx));const by=Math.max(2,at[1]-bh-5);const bg=sp==="t"?"#e3f6e6":"#ffffff",ink=sp==="t"?"#1d4a2a":"#1b1230";
  if(typeof TB!=="undefined"&&TB.r.some(r=>tbHit([bx,by,w,bh+5],r))){ctx.restore();CTALK.cur=null;CTALK.t0=t;CTALK.wait=2200;return false;} /* camptalk.js: somebody is waiting to talk to the player, the small talk makes room */
  const pop=Math.min(1,(t-CTALK.t0)/140);ctx.globalAlpha=pop;
  const B=pxBub(ctx,S,bx,by,w,bh,at[0]+jx,{round:3,bg,ink,lo:sp==="t"?"#b9dcc2":"#dcd3ea"});CTALK.box=[...B,t];
  ctx.fillStyle=ink;ctx.textAlign="center";ctx.textBaseline="middle";lines.forEach((q,k)=>ctx.fillText(q,(B[0]+B[2]/2)*S,(B[1]+7.4+k*9.4)*S,(w-8)*S));ctx.restore();return true;}
/* v1.88 yearly themes on the camp scene: flood water over the yard, PM2.5 haze over everything */
function yearFx(ctx,P,G,t){if(typeof ytIn!=="function")return;
  if(ytIn(G,"flood")){P(0,146,320,34,"rgba(70,120,175,.55)");for(let i=0;i<14;i++){const x=((i*53+t/40)%340)-10,y=150+(i*7)%26;P(x,y,12,1,"rgba(210,235,255,.55)");}
    const fx=((t/55)%360)-20,fy=158+Math.sin(t/500)*2;P(fx,fy,8,3,"#c8283c");P(fx+2,fy-1,4,1,"#f2c94c"); /* a floating sandal */
    for(let i=0;i<3;i++){const bx=40+i*110+Math.sin(t/700+i)*6,by=166+Math.sin(t/400+i)*1.5;P(bx,by,10,6,"#6a4a2a");P(bx+1,by-1,8,1,"#8a6a4a");}}
  if(ytIn(G,"pm25")&&!(G.fac.airgym>0&&false)){P(0,0,320,180,"rgba(196,150,108,.30)");P(0,0,320,60,"rgba(150,110,90,.28)");
    for(let i=0;i<40;i++){const x=(i*37+t/60*(1+i%3))%320,y=(i*23+Math.sin(t/900+i)*8)%170;P(x,y,1+(i%2),1,"rgba(110,90,80,.45)");}}}
// smooth stroll between random points, pausing in between
// v1.51: camp pets — tiny rect sprites, Q(x,y,w,h,color) already mirrored for facing
function drawPetQ(Q,k,t,moving){const leg=moving&&Math.floor(t/110)%2;
  if(k==="cat"){const o="#e8913a",d="#b9652a";Q(1,2,7,3,o);Q(3,2,1,1,d);Q(5,2,1,1,d);Q(7,0,4,4,o);Q(7,-1,1,1,o);Q(10,-1,1,1,o);Q(9,1,1,1,"#2b2530");Q(10,2,1,1,"#f6c9b0");
    Q(0,-1+(Math.floor(t/260)%2?-1:0),1,4,o);Q(1,-2+(Math.floor(t/260)%2?-1:0),1,1,o);Q(7,-2,1,2,o);Q(10,-2,1,2,o);Q(2+(leg?1:0),5,1,2,d);Q(6-(leg?1:0),5,1,2,d);}
  else if(k==="dog"){const b="#b5743a",r="#8f5526";Q(1,2,10,4,b);Q(3,2,6,1,r);Q(10,0,4,4,b);Q(10,-2,1,2,b);Q(13,-2,1,2,b);Q(12,1,1,1,"#2b2530");Q(14,2,1,1,"#2b2530");
    Q(0,Math.floor(t/150)%2?-1:0,1,3,b);Q(2+(leg?1:0),6,1,2,r);Q(4,6,1,2,r);Q(8-(leg?1:0),6,1,2,r);Q(10,6,1,2,r);}
  else if(k==="rooster"){const peck=!moving&&Math.floor(t/400)%4===0?1:0;Q(0,-1,2,4,"#1d6b5a");Q(1,-2,1,2,"#2d8c74");Q(1,2,6,4,"#c0392b");Q(3,3,3,2,"#8e2a20");
    Q(6,0+peck,2,3,"#e8a23a");Q(7,-2+peck,2,2,"#e8a23a");Q(7,-3+peck,2,1,"#d23246");Q(9,-1+peck,1,1,"#f2c94c");Q(8,-2+peck,1,1,"#2b2530");Q(3,6,1,2-(leg?1:0),"#e8a23a");Q(5,6,1,2-(leg?0:1)+1,"#e8a23a");}
  else if(k==="turtle"){const h=moving?0:(Math.floor(t/1800)%3===0?-1:0);Q(1,1,7,3,"#3f7a3a");Q(2,0,5,1,"#3f7a3a");Q(2,1,1,1,"#5aa34f");Q(4,2,1,1,"#5aa34f");Q(6,1,1,1,"#5aa34f");
    Q(8+h,2,2,2,"#8fbf6a");Q(9+h,2,1,1,"#2b2530");Q(1,4,1,1,"#8fbf6a");Q(7,4,1,1,"#8fbf6a");Q(0,3,1,1,"#8fbf6a");}
  else if(k==="otter"){const b="#7a5230",d="#563a22",c="#d2ad84",bob=moving?0:(Math.floor(t/700)%2?-1:0),wag=Math.floor(t/200)%2;
    Q(0,3+wag,2,1,b);Q(2,2,7,3,b);Q(3,4,5,1,c);Q(8,0+bob,4,3,b);Q(10,1+bob,2,2,c);Q(8,-1+bob,1,1,d);Q(10,0+bob,1,1,"#2b2530");Q(12,1+bob,1,1,"#2b2530");Q(12,2+bob,1,1,"#efe6d8");Q(3+(leg?1:0),5,1,1,d);Q(7-(leg?1:0),5,1,1,d);}
  /* v1.91.582: the two from the road */
  else if(k==="stray"){const b="#4a485c",r="#d6964e";Q(1,2,9,4,b);Q(9,0,4,4,b);Q(9,-2,1,2,b);Q(12,-2,1,2,b);Q(11,1,1,1,"#fff");Q(13,2,1,1,"#15101f");Q(0,Math.floor(t/150)%2?0:1,1,2,b);Q(8,3,1,2,"#3f8fe0");Q(2+(leg?1:0),6,1,2,r);Q(8-(leg?1:0),6,1,2,r);}
  else if(k==="piglet"){const b="#ffb0ba",d="#e88092";Q(1,1,8,5,b);Q(7,-1,5,5,b);Q(7,-2,2,2,d);Q(11,-2,1,1,d);Q(10,1,1,1,"#42192a");Q(12,2,1,2,d);Q(0,1,1,1,d);Q(6,4,3,1,"#d63040");Q(2+(leg?1:0),6,2,1,"#6e3c42");Q(7-(leg?1:0),6,2,1,"#6e3c42");}}
const PET_BOX={otter:[150,128,250,134],cat:[8,116,100,128],dog:[20,120,148,130],rooster:[110,114,150,126],turtle:[60,126,130,130],stray:[120,122,280,136],piglet:[30,124,200,136]},PET_SPD={otter:2400,cat:3000,dog:2600,rooster:2200,turtle:9000};
const PET_ICON={};function petIcon(k){if(PET_ICON[k])return PET_ICON[k];const c=document.createElement("canvas");c.width=34;c.height=26;const x=c.getContext("2d");
  const Q=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect((a+1)*2,(b+5)*2,w*2,h*2);};drawPetQ(Q,k,0,false);return PET_ICON[k]=c.toDataURL();}
function wander(seed,t,box,period){const seg=Math.floor(t/period),ph=(t%period)/period;
  const pt=k=>{const r=mulberry32(seed*7919+k*104729);return [box[0]+r()*(box[2]-box[0]),box[1]+r()*(box[3]-box[1])];};
  const a=pt(seg),b=pt(seg+1),mv=Math.min(1,ph/.6),e=mv*mv*(3-2*mv);
  return {x:a[0]+(b[0]-a[0])*e,y:a[1]+(b[1]-a[1])*e,moving:mv<1&&Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1])>3,flip:b[0]<a[0]};}
const ASSIST_LOOKS=[{gender:"m",hairStyle:"crop",hair:"#2b2530",skin:"#d9a27b",eyes:"#3a2a24",top:"tank",topColor:"#2c5fb3",shorts:"#1f1f24",gloves:"#2c5fb3"},{gender:"f",hairStyle:"pony",hair:"#5a3a2a",skin:"#eec1a0",eyes:"#3a2a24",top:"tank",topColor:"#2f8a4f",shorts:"#1f1f24",gloves:"#2f8a4f"}];
const COACH_LOOK={gender:"m",hairStyle:"crop",hair:"#c9ced8",skin:"#b97d55",eyes:"#3a2a24",top:"tank",topColor:"#c8283c",shorts:"#1f1f24",gloves:"#1f1f24",mongkol:false,prajioud:true};
const CHIBI_CACHE={};
function chibiCache(look,key,frame){const k=key+JSON.stringify(look)+(frame.dy||0)+(frame.blink?1:0);if(!CHIBI_CACHE[k])CHIBI_CACHE[k]=CHIBI.canvasFor(look,frame);return CHIBI_CACHE[k];}
function chibiDataURL(look,scale=4){const c=CHIBI.canvasFor(look,{dy:0});const b=document.createElement("canvas");b.width=c.width*scale;b.height=c.height*scale;const x=b.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(c,0,0,b.width,b.height);return b.toDataURL();}

// ---------- ANIMATION LOOP REGISTRY ----------
const LOOPS=new Set();let rafOn=false;
// v1.83: with reduced motion the camp is painted a few times (so sprites finish loading) and then holds still
const RM=typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):null;
function startLoops(){if(RM&&RM.matches){const now=performance.now();[0,300,900,1800].forEach(d=>setTimeout(()=>{for(const fn of LOOPS){try{fn(now);}catch(e){}}},d));return;}
  if(rafOn)return;rafOn=true;const tick=t=>{for(const fn of LOOPS){try{fn(t);}catch(e){console.error(e);LOOPS.delete(fn);}}if(LOOPS.size)requestAnimationFrame(tick);else rafOn=false;};requestAnimationFrame(tick);}
const HALF_K=1.6; /* poster: figure drawn 1.6× the canvas width, head 20% down (room for tall hair), so head to thighs shows */
function mountCanvases(){
  LOOPS.clear();
  document.querySelectorAll("canvas[data-camp]").forEach(cv=>{const x=cv.getContext("2d");LOOPS.add(t=>{if(!cv.isConnected)return;x.clearRect(0,0,cv.width,cv.height);drawCamp(x,G,t);});});
  document.querySelectorAll("canvas[data-sprite]").forEach(cv=>{const x=cv.getContext("2d");const id=cv.dataset.sprite;const mode=cv.dataset.mode||"";
    let lt=0;LOOPS.add(t=>{if(!cv.isConnected||!G)return;if(cv.dataset.outfit&&!cv.dataset.live){if(t-lt<62)return;lt=t+Math.random()*16-8;} /* v1.91.620: twenty-odd small outfit pictures need not be painted sixty times a second */let f=G.F[id]||(G.rk&&G.rk.ap&&G.rk.ap.c&&(G.rk.ap.c.find(x=>x.f.id===id)||{}).f);if(!f)return;if(cv.dataset.outfit)f={...f,outfit:cv.dataset.outfit,camp:"player"}; /* v1.91.357: outfit thumbnails */x.clearRect(0,0,cv.width,cv.height);
      if(cv.dataset.train&&!f.injury){tgTrain(x,cv,f,t);return;}let row=mode||(f.injury?"idle":PRESET_ROW[f.plan.preset]||"guard");if(row==="cycle")row=["guard","punch","knee","walk"][Math.floor(t/1800)%4];
      let sp=null;if(!mode&&typeof spPose==="function"){sp=spPose(f,row,t);row=sp.row;}const fr=Math.floor(t/(row==="idle"?260:150))%4;x.imageSmoothingEnabled=!cv.dataset.px;
      if(cv.dataset.half){const hh=cv.width*HALF_K;drawFrame(x,sheetFor(f),ROW[row],fr,cv.width*(cv.dataset.flip==="1"?.54:.46),cv.height*.2+.816*hh,hh,cv.dataset.flip==="1");return;} /* v1.91.512: poster — upper body fills the canvas */
      if(cv.dataset.floor){x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.ellipse(cv.width/2,cv.height*.93,cv.width*.28,cv.height*.035,0,0,7);x.fill();}
      if(sp&&sp.m){x.save();x.translate(0,cv.height*.95*(1-sp.sy)-sp.dy*cv.height/150);x.scale(1,sp.sy);}drawFrame(x,sheetFor(f),ROW[row],cv.dataset.outfit&&!cv.dataset.live?0:fr,cv.width/2,cv.height*.95,cv.height*.95,cv.dataset.flip==="1");if(sp&&sp.m){x.restore();if(sp.m==="tired")spSweat(x,cv.width,cv.height,t);}if(cv.dataset.sil){x.save();x.globalCompositeOperation="source-in";x.fillStyle="#0a0714";x.fillRect(0,0,cv.width,cv.height);x.restore();}});}); /* v1.91.571: a locked outfit is a solid shadow. Canvas filters do nothing on iPhones, so players there saw every locked outfit in full colour */
  document.querySelectorAll("canvas[data-staff]").forEach(cv=>{const x=cv.getContext("2d");const pf={id:"staff_"+cv.dataset.staff,canon:false};const ph=hashStr(pf.id)%2000;
    LOOPS.add(t=>{if(!cv.isConnected)return;x.clearRect(0,0,cv.width,cv.height);const row=Math.floor((t+ph)/2600)%3===2?"guard":"idle";const fr=Math.floor(t/(row==="idle"?260:150))%4;
      x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.ellipse(cv.width/2,cv.height*.93,cv.width*.26,cv.height*.035,0,0,7);x.fill();
      const own=STAFF_ART.includes(cv.dataset.staff)?img("staff_"+cv.dataset.staff+"_sheet.webp"):null;drawFrame(x,own&&own.complete&&own.naturalWidth?own:sheetFor(pf),ROW[row],fr,cv.width/2,cv.height*.95,cv.height*.95,false);});});
  document.querySelectorAll("canvas[data-chibi]").forEach(cv=>{const x=cv.getContext("2d");const key=cv.dataset.chibi;
    LOOPS.add(t=>{if(!cv.isConnected)return;const look=key==="coach"?COACH_LOOK:key==="player"?(G?G.avatar:UI.creator):UI.creator;if(!look)return;
      x.clearRect(0,0,cv.width,cv.height);x.imageSmoothingEnabled=false;const fr={dy:Math.floor(t/400)%2,blink:Math.floor(t/150)%24===0};
      const c=CHIBI.canvasFor(look,fr);const s=Math.floor(Math.min(cv.width/24,cv.height/32));x.drawImage(c,(cv.width-24*s)/2,cv.height-32*s,24*s,32*s);});});
  if(typeof mountSpar==="function")mountSpar();if(typeof mountCampFx==="function")mountCampFx();if(typeof mountContest==="function")mountContest();if(typeof mountWinPop==="function")mountWinPop();if(typeof mountLoyWish==="function")mountLoyWish();if(typeof mountGbox==="function")mountGbox();
  document.querySelectorAll("canvas[data-drill]").forEach(cv=>{const x=cv.getContext("2d");const id=cv.dataset.drill;
    LOOPS.add(t=>{if(!cv.isConnected||!G)return;const f=G.F[id],D=UI.drill;if(!f)return;const W=cv.width,H=cv.height;x.clearRect(0,0,W,H);x.imageSmoothingEnabled=false;
      tgDrill(x,f,D,W,H,t);});});
  if(UI.fight&&UI.fight.stage!=="pre"&&FS.cv)LOOPS.add(FS.render);
  if(LOOPS.size)startLoops();
}

// ---------- FIGHT STAGE ----------
// v1.88: heroine special moves — 8-frame sheets (a/<id>_special.webp, 4×2 cells of 128) that play on their own at big moments.
/* Unlock (player camp): the bond signature (♥ Lv.7+) or any Lv.14 move learned. Rivals (Ploy/Fah before they join) only on a knockdown/KO.
   At most once a round per side. The name shown is the learned Lv.14 move, else the default name. */
const SPECIALS={
 kati:[{img:"kati_special",w:"elbow",def:"Sirichai Heart Spinning Elbow",sk:"ts_bolt",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="elbow"&&(e.crit||hp<45)}],
 mali:[{img:"mali_special",w:"kick",def:"Jasmine Bloom Kick",sk:"cy_bloom",when:e=>e.ev==="hit"&&e.w==="kick"&&e.crit},
       {img:"mali_dodge",def:"Move Like Water",dodge:1,p:.18}],
 rin:[{img:"rin_special",w:"knee",def:"The Winning Equation",sk:"lb_shadow",when:e=>e.ev==="counter",p:.35}],
 ploy:[{img:"ploy_special",w:"punch",def:"Buffalo Swing",sk:"kr_thunder",when:e=>e.ev==="hit"&&e.w==="punch"&&e.crit,p:.6}],
 fah:[{img:"fah_special",w:"punch",def:"Thundering Sky Storm",sk:"f_hurricane",when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="punch"&&hp<50,p:.5}]};
/* v1.91.243 (Man): Pailin has her own special-move sheet (drawn from her game sprite) — visual only, like the girls' */
const BY_SP=[{w:"kick",def:"White Lotus Moon Kick",npc:1,col:"#ffe07a",when:e=>(e.ev==="hit"||e.ev==="counter")&&e.w==="kick"&&e.crit,p:.45}]; /* v1.91.244 (Man): Baiyok keeps her sprite — her special is drawn in code (aura, afterimages, speed lines) until a matching sheet is drawn */
const SP_XTRA={pailin:[{img:"pailin_special",w:"punch",def:"Vector Counter",npc:1,when:e=>(e.ev==="hit"||e.ev==="counter")&&e.w==="punch"&&e.crit,p:.45}],baiyok:BY_SP,baiyok_white:BY_SP,
 /* v1.91.326 (Man): the mor phi's two drawn specials — holy water flicked from the leaf whisk, blessed rice thrown by the handful */
 morphi:[{img:"morphi_water",w:"punch",def:"Seven-Temple Holy Water",npc:1,when:e=>(e.ev==="hit"||e.ev==="counter")&&e.w==="punch"&&e.crit,p:.6},
  {img:"morphi_rice",w:"elbow",def:"Blessed Rice Barrage",npc:1,when:(e,hp)=>(e.ev==="hit"||e.ev==="counter")&&e.w==="elbow"&&(e.crit||hp<50),p:.6}]};
/* v1.91.246 (Man): effects follow story weight — drawn sheets for the main cast (the girls, champions, Naka League, Pailin) ·
   full code effects for named story rivals (Baiyok, Petchara, the Golden Tiger squad, Night and Vega) · a light flourish for ordinary rival-camp fighters,
   named from their strongest weapon (no banner, no announcer shout) */
const SP_NAMED={petchara:[{w:"elbow",def:"Diamond-Cut Elbow",col:"#ffd34a"}],tg_A:[{w:"knee",def:"Amber Rising Knee",col:"#ffb43a"}],tg_B:[{w:"kick",def:"Golden Shower Bloom Kick",col:"#ff8a3a"}],
 vector_A:[{w:"punch",def:"By-the-Equation Straight",col:"#b07aff"}],vector_B:[{w:"kick",def:"Orbit Kick",col:"#c58aff"}]};
for(const k in SP_NAMED)SP_NAMED[k]=SP_NAMED[k].map(m=>({...m,npc:1,p:.45,when:e=>(e.ev==="hit"||e.ev==="counter")&&e.w===m.w&&(e.crit||e.ev==="counter")}));
const NPC_SPN={punch:["Rice-Field Haymaker","Guard-Breaker Straight","Lightning Counter","Temple-Yard Heavy Hand"],kick:["Whirlwind Neck Kick","Banana-Trunk Cutter Kick","Naga-Tail Slant Kick","Iron Shin"],
 knee:["Soaring Knee","Rib-Crusher Curved Knee","Crocodile-Tail Knee","Wall-Breaker Knee"],elbow:["Shadow-Turn Elbow","Forehead-Cutter Elbow","Lightning Return Elbow","Chin-Lift Spinning Elbow"]};
const npcSpCache={};
function npcSp(f){if(!f||f.canon||f.spl||f.nl||f.rg||f.sprite||f.camp==="player"||f.camp==="quest"||!f.a)return null;
  if(npcSpCache[f.id])return npcSpCache[f.id];const W=["punch","kick","knee","elbow"],w=W.reduce((b,k)=>(f.a[k]||0)>(f.a[b]||0)?k:b,"punch"),L=NPC_SPN[w],h=hashStr(f.id);
  return npcSpCache[f.id]=[{w,def:L[h%L.length],npc:1,lite:1,p:.25,when:e=>(e.ev==="hit"||e.ev==="counter")&&e.w===w&&e.crit}];}
const spExtra=f=>{const L=spExtra0(f),k=xmasWear2(f),k3=!k&&xfunWear2(f);return L&&k?L.map(m=>({...m,img:k+"_xmas_special"})):L&&k3?L.map(m=>({...m,img:k3+"_xfun_special"})):L;};
const spExtra0=f=>f?(SP_XTRA[f.id]||(f.sprite&&SP_XTRA[f.sprite])||SP_NAMED[f.id]||(f.sprite&&SP_NAMED[f.sprite])||npcSp(f)||null):null;
/* v1.89.24: arena art with the ring in the middle distance — zoom in so the fighters' feet (80% down the stage) land on the canvas (fy = that spot in the art) */
const BG_FIT={"bg_loy_ring.webp":{z:1.6,fy:.655}};
const SP_FRAME=150,SP_LEN=SP_FRAME*8+200,FX_LEN=1250;
/* v1.91.63 (Man): special-move heat tiers — the five girls as before (1) · regional champions + Naka League "hot" (2) · Ladda far beyond (3).
   Hotter tiers play faster and freeze on the impact frame (hit-stop) so the blow lands hard */
const SP_TIER={1:{fr:150,hold:0},2:{fr:92,hold:150},3:{fr:70,hold:260}};
const SP_HIT={nl_ladda_sp_hoodnagapunch:5,nl_ladda_sp_hoodnagakick:5,nl_ladda_sp_nagapunch:5,nl_ladda_sp_nagakick:5,nl_ladda_sp_superman:5,nl_ladda_sp_headkick:3,nl_ladda_sp_spinkick:5,nl_ladda_sp_backfist:5,nl_ladda_sp_bloodfist:4,nl_ladda_sp_bloodkick:3,nl_ladda_sp_bloodslam:5,nl_ladda_sp_awaken:3,nl_varya_special:4,nl_rosa_special:6};
/* v1.91.64 (Man): how the thrown fighter moves, matched to the thrower — leg = driven back onto her back (shoot/double-leg) · rana = flipped forward head over heels · slam = hoisted overhead and spiked straight down · hip = carried over the hip in an arc */
const TH_STY={nl_varya:"leg",nl_rosa:"rana",nl_ladda:"slam",nl_nia:"hip",nl_meili:"hip"},TH_GRAB={nl_varya_special:2,nl_rosa_special:4,nl_ladda_sp_bloodslam:4},TH_HIDE={nl_ladda_sp_bloodslam:1}; /* Ladda's blood-slam frames draw the victim on her shoulders: the real one is hidden while she is carried */
function thStyle(f){const id=String((f&&f.id)||"");for(const k in TH_STY)if(id.startsWith(k))return TH_STY[k];return "hip";}
const SP_HOT=["baibua","tabtim","alicia","chaba","nl_nia","nl_varya","nl_meili","nl_rosa"];
function spTier(f){if(!f)return 1;const id=String(f.id||""),sp=String(f.sprite||"");if(id.startsWith("nl_ladda")||sp.startsWith("nl_ladda"))return 3;if(SP_HOT.includes(id)||f.rgHot)return 2;return 1;}
function spK(se,sp){const fr=sp.fr,hi=sp.hi,hold=sp.hold;if(se<hi*fr)return Math.floor(se/fr);if(se<(hi+1)*fr+hold)return hi;return Math.min(7,hi+1+Math.floor((se-(hi+1)*fr-hold)/fr));}
const SP_COL={baibua:"#ff7ab8",tabtim:"#ff3b3b",alicia:"#ffd34a",chaba:"#2ee6c8",nl_nia:"#ff8a2a",nl_varya:"#ff3060",nl_meili:"#46d1ff",nl_rosa:"#ff4fd2"};
/* jagged bolt from (x0,y0) to (x1,y1) */
/* v1.91.66 (Man): skill effects grow with the skill — grade 1 (row 0–1) … grade 5 (Lv.34–42 roots). Guard skills wear a shield aura while their guard burst lasts; heals glow green */
const SUP={dash:200,grab:300,imp:780,len:1350};
/* thrower's arch (radians, 0 = upright) and the hip she pivots on */
function supArch(e){if(e<SUP.grab)return 0;if(e<SUP.imp){const p=(e-SUP.grab)/(SUP.imp-SUP.grab);return 1.25*p*p*(1.6-.6*p);}if(e<SUP.imp+260)return 1.25;return 1.25*Math.max(0,1-(e-SUP.imp-260)/(SUP.len-SUP.imp-260));}
const skGrade=row=>row>=8?5:row>=6?4:row>=4?3:row>=2?2:1;
const SK_KCOL={def:"#5ab8ff",rec:"#4fe08a",td:"#ff9a3c",sub:"#c070ff"};
function fsAura(x,s,t,H,S){const foot=H*.8,h=H*.5*ringK(s.f),cy=foot-h*.45;
  if(s.bk==="def"||(s.bkT&&t-s.bkT<1800&&s.bkK==="def")){const a=Math.min(1,(t-(s.bkT||0))/200),pu=.75+.25*Math.sin(t/120);x.save();x.globalCompositeOperation="lighter";
    const g=x.createRadialGradient(s.x,cy,h*.2,s.x,cy,h*.62);g.addColorStop(0,"rgba(90,180,255,0)");g.addColorStop(.8,`rgba(90,180,255,${.22*a*pu})`);g.addColorStop(1,"rgba(160,220,255,0)");x.fillStyle=g;x.beginPath();x.ellipse(s.x,cy,h*.5,h*.62,0,0,7);x.fill();
    x.strokeStyle=`rgba(170,225,255,${.55*a*pu})`;x.lineWidth=2;x.beginPath();x.ellipse(s.x,cy,h*.48,h*.6,0,0,7);x.stroke();
    for(let i=0;i<10;i++){const an=i/10*6.283+t/900,hx=s.x+Math.cos(an)*h*.44,hy=cy+Math.sin(an)*h*.55,r=h*.06;if(Math.sin(t/200+i*1.7)<.2)continue;x.beginPath();for(let k=0;k<6;k++){const b=k/6*6.283;x.lineTo(hx+Math.cos(b)*r,hy+Math.sin(b)*r);}x.closePath();x.stroke();}
    x.restore();}
  if(s.healT&&t-s.healT<2600){const e=t-s.healT,a=Math.min(1,e/200)*(e>2000?(2600-e)/600:1);x.save();x.globalCompositeOperation="lighter";const g=x.createRadialGradient(s.x,cy,6,s.x,cy,h*.75);g.addColorStop(0,`rgba(90,255,150,${.45*a})`);g.addColorStop(1,"rgba(40,200,90,0)");x.fillStyle=g;x.fillRect(s.x-h,foot-h*1.3,h*2,h*1.5);
    for(let i=0;i<9;i++){const ph=((e/1400)+i/9)%1,px=s.x+Math.sin(i*2.3+e/300)*h*.32,py=foot-ph*h*1.1,sz=(5+(i%3)*2)*(1-ph*.5);x.globalAlpha=a*(1-ph);x.fillStyle=i%2?"#8dffb8":"#e8fff0";x.fillRect(px-sz/2,py-sz*1.5,sz,sz*3);x.fillRect(px-sz*1.5,py-sz/2,sz*3,sz);}x.restore();}
  /* v1.91.82 (Man): anyone in blood-rage mode burns with a red aura while it lasts */
  if(s.rageT&&t-s.rageT<(s.rageMs||9000)){const e=t-s.rageT,L=s.rageMs||9000,a=Math.min(1,e/250)*(e>L-600?(L-e)/600:1),fl=.8+.2*Math.sin(t/70)+.1*Math.sin(t/23);x.save();x.globalCompositeOperation="lighter";const LG=s.f&&s.f.nl==="ladda"; /* v1.91.279 (Man): Ladda burns green and pink, not red */
    const g=x.createRadialGradient(s.x,cy,h*.1,s.x,cy,h*.78);g.addColorStop(0,LG?`rgba(60,255,140,${.7*a*fl})`:`rgba(255,40,40,${.75*a*fl})`);g.addColorStop(.55,LG?`rgba(255,70,190,${.45*a*fl})`:`rgba(230,20,30,${.5*a*fl})`);g.addColorStop(1,LG?"rgba(40,0,60,0)":"rgba(120,0,0,0)");x.fillStyle=g;x.fillRect(s.x-h,foot-h*1.35,h*2,h*1.5);
    for(let i=0;i<24;i++){const ph=((t/650)+i/24)%1,px=s.x+Math.sin(i*3.7+t/240)*h*(.2+.07*(i%3)),py=foot-ph*h*1.1,sz=(7+(i%3)*3)*(1-ph*.55);x.globalAlpha=a*(1-ph);x.fillStyle=LG?(i%3?(i%2?"#3dff8c":"#ff5ccf"):"#e8ffe0"):(i%3?"#ff3030":"#ffb0a0");x.beginPath();x.moveTo(px,py-sz*2.4);x.lineTo(px+sz*.6,py);x.lineTo(px-sz*.6,py);x.closePath();x.fill();}
    x.globalAlpha=a*.8*fl;x.strokeStyle=LG?"#ff5ccf":"#ff2a2a";x.lineWidth=4;x.beginPath();x.ellipse(s.x,foot,h*.42,h*.1,0,0,7);x.stroke();x.restore();}
  const K=s.skf;if(K){const e=t-K.t0,L=900+K.g*260;if(e>L)s.skf=null;else{const a=Math.min(1,e/120)*(e>L-250?(L-e)/250:1),col=K.col,g5=K.g;x.save();x.globalCompositeOperation="lighter";
    const R=h*(.45+.12*g5),gr=x.createRadialGradient(s.x,cy,4,s.x,cy,R);gr.addColorStop(0,col+"bb");gr.addColorStop(1,col+"00");x.globalAlpha=a*(.6+.4*Math.sin(e/60));x.fillStyle=gr;x.fillRect(s.x-R,cy-R*1.2,R*2,R*2);
    /* v1.91.82 (Man): even the lowest tier reads as a skill — a ring bursts out at her feet and a few sparks rise */
    if(e<420){const k=e/420,rr=h*(.2+.55*k);x.globalAlpha=a*(1-k)*.9;x.strokeStyle=col;x.lineWidth=3+2*(1-k);x.beginPath();x.ellipse(s.x,foot,rr,rr*.3,0,0,7);x.stroke();x.strokeStyle="#ffffff";x.lineWidth=1.5;x.beginPath();x.ellipse(s.x,cy,rr*.8,rr*.95,0,0,7);x.stroke();}
    if(g5<2)for(let i=0;i<7;i++){const ph=((e*.0016)+i*.143)%1,px=s.x+Math.sin(i*5.3+e/170)*h*(.18+.06*(i%3)),py=foot-ph*h*.85,sz=3*(1-ph)+1.5;x.globalAlpha=a*(1-ph);x.fillStyle=i%2?col:"#ffffff";x.fillRect(px-sz/2,py-sz,sz,sz*2);}
    if(g5>=2)for(let i=0;i<6+g5*4;i++){const ph=((e*(.0015+g5*.0004))+i*.113)%1,px=s.x+Math.sin(i*7.1+e/150)*h*(.2+.07*(i%4)),py=foot-ph*h*(.8+.12*g5),sz=(3+g5)*(1-ph)+1;x.globalAlpha=a*(1-ph);x.fillStyle=i%3?col:"#ffffff";x.fillRect(px-sz/2,py-sz,sz,sz*2);}
    if(g5>=4){const pw=h*(.22+.05*(g5-4))*(1+.15*Math.sin(e/50)),pg=x.createLinearGradient(s.x-pw,0,s.x+pw,0);pg.addColorStop(0,col+"00");pg.addColorStop(.5,col+"aa");pg.addColorStop(1,col+"00");x.globalAlpha=a*.8;x.fillStyle=pg;x.fillRect(s.x-pw,0,pw*2,foot);x.globalAlpha=a;x.fillStyle="#ffffff";x.fillRect(s.x-2,0,4,foot);}
    if(g5>=5){x.globalAlpha=a*.95;x.strokeStyle=col;x.lineWidth=3;const rr=h*.62,rot=e/700;x.save();x.translate(s.x,foot);x.scale(1,.28);
      x.beginPath();x.arc(0,0,rr,0,7);x.stroke();x.beginPath();x.arc(0,0,rr*.82,0,7);x.stroke();x.strokeStyle="#fff3c0";x.lineWidth=2;x.beginPath();for(let k=0;k<=8;k++){const b=rot+k*6.283*3/8;x.lineTo(Math.cos(b)*rr*.82,Math.sin(b)*rr*.82);}x.stroke();
      for(let k=0;k<24;k++){const b=-rot*1.5+k/24*6.283;x.fillStyle=k%2?col:"#ffffff";x.fillRect(Math.cos(b)*rr*.91-3,Math.sin(b)*rr*.91-3,6,6);}x.restore();}
    x.restore();}}}
function bolt(x,x0,y0,x1,y1,seg,amp){x.beginPath();x.moveTo(x0,y0);for(let i=1;i<seg;i++){const k=i/seg;x.lineTo(x0+(x1-x0)*k+(Math.random()-.5)*amp,y0+(y1-y0)*k+(Math.random()-.5)*amp*.4);}x.lineTo(x1,y1);x.stroke();}
/* the drawn sheet that fits a move: a guard move → the dodge sheet; otherwise the sheet for that weapon. None → the plain row + code effects */
/* one sprite frame as a flat colour silhouette (glow outline, afterimages) — cached per sheet/frame/colour */
const SIL=new WeakMap();
function silFrame(sheet,row,col,color){if(!sheet||!(sheet.width||sheet.naturalWidth))return null;if(FS.clean)sheet=shNo(sheet);let m=SIL.get(sheet);if(!m){m={};SIL.set(sheet,m);}const key=row+"_"+col+color;if(m[key])return m[key];
  const W=sheet.naturalWidth||sheet.width,wide=sheet._cw?sheet._cw>CELL:(W===1536||W===3072),cw=wide?384:CELL,ch=wide?192:CELL,k=sheetK(sheet,wide);
  const c=document.createElement("canvas");c.width=cw*k;c.height=ch*k;c._cw=cw;c._k=k;const x=c.getContext("2d");x.drawImage(sheet,col*cw*k,row*ch*k,cw*k,ch*k,0,0,cw*k,ch*k);x.globalCompositeOperation="source-in";x.fillStyle=color;x.fillRect(0,0,cw*k,ch*k);return m[key]=c;}
/* v1.90: a fighter may carry her own move list (f.spl — the province champions' moves, code effects only) */
const SP_PER_RD=2,SP_BONUS=.14;
const spList=f=>f?(SPECIALS[f.id]||spExtra(f)||f.spl||null):null;
function spSheet(id,w,kind,f){const L=SPECIALS[id]||spExtra(f)||(f&&f.spl)||[];if(kind==="def")return L.find(m=>m.dodge)||null;return L.find(m=>!m.dodge&&m.w===w)||null;}
/* v1.91.517: since 17 Dec the side arenas had a function of the same name that replaced this one, so every girl showed her special moves from the start and each fighter in a bout got arena data written on her.
   The arena one is now arenaOpen (pvp.js). What players see is kept as it has been since then: her moves (visual only) show from the start. The old gate was hasSignature(f) or a row-4 skill */
function spOpen(f){return !!(f&&spList(f));}
function spName(f,mv){const k=mv.sk&&skillList(f.id).find(x=>x.id===mv.sk);return k&&((f.skills||{})[k.id]||0)>0?k.name:mv.def;}
/* which special (if any) this fight event sets off: {side, mv, name} */
function spPick(e,side,F,rng){if(!e||!e.ev||!F||!F.A||!F.B)return null;const R=F.round||1;FS.spR=FS.spR||{A:-1,B:-1};
  const ok=(sd,s)=>(FS.spR[sd]!==R||((FS.spN||{})[sd]||0)<SP_PER_RD)&&spOpen(s.f); /* v1.91.43 (Man): moves are the fun part — up to 2 a round each side (they're visual only) */
  if(e.ev==="miss"){const ds=side==="A"?"B":"A",d=F[ds],mv=(spList(d.f)||[]).find(m=>m.dodge);
    if(mv&&d.f.camp==="player"&&ok(ds,d)&&rng()<mv.p)return {side:ds,mv,name:spName(d.f,mv)};return null;}
  const me=F[side];if(!me||!spList(me.f)||!ok(side,me))return null;
  const big=e.ev==="ko"||(e.ev==="kd"&&rng()<.6),hp=100*(side==="A"?(e.ha??me.hp):(e.hb??me.hp))/(me.hp0||100);
  for(const mv of spList(me.f)){if(mv.dodge||mv.awaken)continue;if(mv.ph&&mv.ph!==((me.ph&&me.ph.n)||1))continue;if(mv.prey&&!(FS[side]&&FS[side].prey))continue;if(mv.td){if(e.ev==="takedown")return {side,mv,name:mv.def};continue;}
    if((me.f.camp==="player"||mv.npc)&&mv.when&&mv.when(e,hp)&&(!mv.p||rng()<mv.p))return {side,mv,name:spName(me.f,mv)};
    /* v1.90: a province champion's move — her weapon landing clean, or a big hit when she's hurt */
    if(mv.npc&&(e.ev==="hit"||e.ev==="counter")&&e.w===mv.w&&(e.crit||hp<40)&&rng()<mv.p)return {side,mv,w:mv.w,name:mv.def};}
  /* v1.91.43 (Man wants to see moves often): any clean landing of her signature weapon has a small extra chance */
  if(e.ev==="hit"||e.ev==="counter"){const mv=spSheet(me.f.id,e.w,null,me.f),m0=spList(me.f).find(m=>!m.dodge&&!m.td&&!m.awaken&&!m.ph),r=rng();if(mv&&!mv.td&&!mv.awaken&&!mv.ph&&r<SP_BONUS)return {side,mv,w:e.w,name:spName(me.f,mv)};if(!mv&&m0&&e.crit&&r<SP_BONUS*2)return {side,mv:m0,w:m0.w||e.w,name:spName(me.f,m0)};}
  if(big){const mv=spSheet(me.f.id,e.w,null,me.f),m0=spList(me.f).find(m=>!m.dodge);return {side,mv,w:e.w,name:spName(me.f,mv||m0)};}
  return null;}
const HIT_COL={punch:"#ffd34a",kick:"#ff8a3d",knee:"#5fd6ff",elbow:"#ff4f7a",clinch:"#c38bff"};
const HIT_WORD={punch:["Thwack!","Thud!","Whack!"],kick:["Smack!","Whack!","Whack!"],knee:["Thud!","Thud!","Oof!"],elbow:["Slash!","Smash!","Crack!"],clinch:["Thud!","Oof!"]};
const HIT_CALM=()=>typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const FS={cv:null,ctx:null,bg:null,A:null,B:null,fx:[],shake:0,
  init(cv,bgName,fa,fb){this.cv=cv;this.ctx=cv?cv.getContext("2d"):null;this.bg=img(bgName);
    const mk=(f,side)=>({f,side,x:side==="A"?370:590,base:side==="A"?370:590,anim:"guard",t0:0,flash:0,down:0,ko:false,win:false});
    this.A=mk(fa,"A");this.B=mk(fb,"B");this.fx=[];this.shake=0;this.spR={A:-1,B:-1};this.spN={A:0,B:0};this.banner=null;
    for(const f of [fa,fb])if(f&&f.canon&&SPECIALS[f.id])SPECIALS[f.id].forEach(m=>m.img&&img(spriteFile(loyImg(f.id,m.img,f))));
    for(const f of [fa,fb])if(f&&spExtra(f))spExtra(f).forEach(m=>m.img&&img(spriteFile(m.img)));
    for(const f of [fa,fb])if(f&&!f.canon){(f.spl||[]).forEach(m=>m.img&&img(spriteFile(m.img)));(f.phases||[]).forEach(P=>img(P.sprite+"_sheet.webp"));if(f.phases)this[f===fa?"A":"B"].f={...f,sprite:f.phases[0].sprite,blood:0};}},
  attach(cv){if(!cv)return;this.cv=cv;this.ctx=cv.getContext("2d");},
  play(e,now){const at=e.at||(e.ev==="counter"?(e.mside?e.mside:null):null);
    const atk=this[e.side==="A"?"A":"B"],def=this[e.side==="A"?"B":"A"];if(!atk)return;
    const row=e.w==="kick"||e.w==="knee"?"knee":"punch";
    if(e.ev==="hit"||e.ev==="counter"){atk.anim=row;atk.t0=now;const HT=now+170;def.flash=HT;def.anim="guard";this.shakeAt=HT;const cc=e.ev==="counter"&&e.crit;this.shakeAmt=cc?22:e.crit?14:7;if(cc){this.flashAt=HT;this.flashCol="#ffffff";this.zoomAt=HT;this.zoomAmt=.1;} /* v1.91.463 critical counter: harder shake, white flash, bigger zoom */
      /* v1.91.455 (Man: "skill effects feel thin, first impression"): every landed blow — even at Lv.1 — gets a weapon-coloured impact burst,
         a swing trail, flying sweat, a short zoom punch, and a crit flash. Colours: punch gold, kick orange, knee cyan, elbow red, clinch violet */
      const wc=HIT_COL[e.w]||"#fff3a6",H0=this.cv?this.cv.height:540,iy=H0*(e.w==="kick"?.6:e.w==="knee"?.62:.5),ix=def.x+(def.side==="A"?26:-26);
      this.fx.push({whoosh:1,x0:atk.x,x1:ix,y:iy,t0:now,col:wc,w:e.w,dir:def.side==="A"?-1:1});
      if(cc)this.fx.push({impact:1,x:ix,y:iy,t0:HT+90,col:"#ffffff",crit:true,seed:Math.random()*6,dir:def.side==="A"?-1:1});if(e.crit&&typeof pfxCalm==="function"&&!pfxCalm())this.fx.push({pfx:"crit-hit",x:ix,y:iy,t0:HT,until:HT+950,sc:H0/540*4,flip:def.side==="A"});this.fx.push({impact:1,x:ix,y:iy,t0:HT,col:wc,crit:!!e.crit,seed:Math.random()*6,dir:def.side==="A"?-1:1});
      this.fx.push({x:ix,y:iy-H0*.08,t0:HT,txt:e.ev==="counter"&&e.crit?"Critical!":e.combo>=2?`COMBO x${e.combo}!`:e.crit&&e.w==="elbow"?"RAZOR ELBOW!!":e.crit?"Whack!!":HIT_WORD[e.w]?HIT_WORD[e.w][Math.floor(Math.random()*HIT_WORD[e.w].length)]:["Thwack!","Thud!","Smack!","Whack!"][Math.floor(Math.random()*4)],big:!!e.crit||e.combo>=3,col:cc?"#ff3b3b":wc,pop:1});
      if(!HIT_CALM()){this.zoomAt=HT;this.zoomAmt=cc?.11:e.crit?.07:.025;}
      if(e.crit){this.flashAt=HT;this.flashCol=cc?"#ffffff":wc;}
      def.x+=def.side==="A"?-14:14;}
    if(e.ev==="miss"){atk.anim=row;atk.t0=now;def.x+=def.side==="A"?-8:8;{const H0=this.cv?this.cv.height:540;this.fx.push({whoosh:1,x0:atk.x,x1:def.x+(def.side==="A"?40:-40),y:H0*.52,t0:now,col:"#bfe3ff",w:e.w,dir:def.side==="A"?-1:1,miss:1});this.fx.push({x:def.x,y:H0*.42,t0:now+40,txt:"Dodge!",miss:true,pop:1});}}
    if(e.ev==="kd"){def.down=now;this.shake=14;}
    if(e.ev==="ko"){def.ko=true;def.down=now;atk.win=true;atk.anim="win";this.shake=16;}
    /* pixelfx (Man 17 Dec): seeing stars after a knockdown, a dust slam on a KO */
    if((e.ev==="kd"||e.ev==="ko")&&typeof pfxCalm==="function"&&!pfxCalm()){const H0=this.cv?this.cv.height:540,sc=H0/540*3,foot=H0*.8,ko=e.ev==="ko";
      if(ko)this.fx.push({pfx:"heavy-landing",x:def.x,y:foot,t0:now+180,until:now+1900,sc:sc*1.2});
      this.fx.push({pfx:"stunned",x:def.x+(def.side==="A"?-1:1)*H0*(ko?.13:.03),y:foot-H0*(ko?.13:.34),t0:now+(ko?500:250),until:now+(ko?3400:2300),sc:sc*1.5});}
    if(e.ev==="cut"){this.fx.push({x:def.x,y:250,t0:now,txt:"Crack!",cut:true});}
    if(e.ev==="venom"){const dv=e.dn===this.A.f.name?this.A:this.B;this.fx.push({x:dv.x,y:240,t0:now,txt:"Venom!",venom:true});dv.venT=now;if(e.venom)(dv===this.A?this.B:this.A).prey=1;} /* v1.91.286: full venom = her prey is ready (Phaya Naga moves open) */ /* v1.91.279 (Man): Ladda's venom */
    /* v1.90 open rules: on the ground the bottom fighter lies flat, the top one kneels over her */
    /* v1.90: a boss changes form — new sheet, and the blood-mode awakening plays its own sheet */
    if(e.ev==="phase"){const P=(atk.f.phases||[])[(e.ph||1)-1];if(P){if(P.lvUp&&typeof G!=="undefined"&&G.F[atk.f.id]&&!G.F[atk.f.id].lvUpd){G.F[atk.f.id].lvl+=P.lvUp;G.F[atk.f.id].lvUpd=1;}/* v1.90.20: Ladda +1 level in blood mode */atk.f={...atk.f,sprite:P.sprite,blood:P.blood||0};const keep={...this.spR};
      if(P.n===3){const mv=(atk.f.spl||[]).find(m=>m.awaken);this.special({side:atk.side,mv,head:"TRANSFORM!",name:mv?mv.def:"Blood-boil mode"},0,now);}
      else if(P.n===2)this.special({side:atk.side,mv:null,kind:"def",col:atk.f.nl==="ladda"?"#3dff8c":"#ff5a6e",head:"TRANSFORM!",name:"Hood Off"},0,now);this.spR=keep;this.shake=P.n===3?18:10;}}
    if(e.ev==="takedown"){def.gnd=true;def.down=0;def.throwT=now;def.thrownBy=spTier(atk.f);def.slam=false;{const st=e.tdSt||thStyle(atk.f);def.th={st,grab:0,imp:st==="slam"?440:st==="rana"||st==="suplex"?420:st==="ddt"?320:st==="leg"?300:380};}atk.top=true;atk.anim="punch";atk.t0=now;this.shake=8;this.fx.push({x:def.x,y:300,t0:now,txt:"THROW!",big:true});}
    if(e.ev==="gnp"){atk.anim="punch";atk.t0=now;def.flash=now;this.shake=6;this.fx.push({x:def.x,y:320,t0:now,txt:["Thud!","Thwack!","SLAM!"][Math.floor(Math.random()*3)]});}
    if(e.ev==="subtry"){this.shake=4;this.fx.push({x:(atk.x+def.x)/2,y:300,t0:now,txt:"LOCK!",miss:true});}
    if(e.ev==="tap"){def.tap=now;atk.win=true;this.shake=10;this.fx.push({x:def.x,y:300,t0:now,txt:"TAP OUT!",big:true,cut:true});}
    if(e.ev==="standup"||e.ev==="reset"){for(const q of [atk,def]){if(q.base0!=null){q.base=q.base0;q.base0=null;}q.lieAng=null;q.gnd=false;q.top=false;q.tap=0;q.anim="guard";}this.fx.push({x:(atk.x+def.x)/2,y:270,t0:now,txt:e.ev==="reset"?"BREAK!":"UP!",miss:true});}
    if(e.ev==="sprawl"){def.x+=def.side==="A"?40:-40;atk.anim="guard";this.fx.push({x:atk.x,y:270,t0:now,txt:"SPRAWL!",miss:true});}
    if(e.ev==="ko"&&(def.gnd||atk.top)){def.gnd=false;atk.top=false;}
  },
  ground(){for(const q of [this.A,this.B])if(q){if(q.base0!=null){q.base=q.base0;q.base0=null;}q.lieAng=null;q.gnd=false;q.top=false;q.tap=0;q.th=null;q.throwT=0;}}, /* v1.91.94 (Man): a round that starts after a throw puts both back on their own side (a suplex left them crossed over) */
  rage(side,now){const s=this[side];if(s){s.rageT=now;s.rageMs=9000;}},
  skill(side,row,kind,now){const s=this[side];if(!s)return;const g=skGrade(row||0),col=SK_KCOL[kind]||(s.f&&s.f.color)||"#ffd34a",H=this.cv?this.cv.height:540,foot=H*.8,h=H*.5,y=foot-h*.5;
    s.skf={g,t0:now,col,kind};if(kind==="def"){s.bk="def";s.bkK="def";s.bkT=now;}if(kind==="rec"){s.healT=now;this.fx.push({x:s.x,y:foot-h*.95,t0:now,txt:"+",big:true,heal:1});}
    this.fx.push({ring:1,x:s.x,y,t0:now,col});
    if(g>=2)this.fx.push({burst:1,x:s.x,y,t0:now,col,n:8+g*4,sp:.7+g*.12});
    if(g>=3){this.flashAt=now;this.flashCol=null;this.shake=Math.max(this.shake,6+g*2);}
    if(g>=4){this.skHeat={t0:now,len:900+g*200,col,g,side};this.fx.push({ring:1,x:s.x,y,t0:now+120,col:"#ffffff"});}
    if(g>=5){this.flashCol="#fff0a0";for(let i=1;i<3;i++)this.fx.push({ring:1,x:s.x,y,t0:now+i*140,col:i%2?"#ffffff":col});this.fx.push({petal:1,t0:now,col,side});}},
  burst(e){for(const k of ["A","B"]){const v=e["b"+k];if(v===undefined)continue;const s=this[k];if(!s)continue;if(v!=="def"&&s.bkT&&performance.now()-(FS.lag||0)-s.bkT<1800)continue;s.bk=v==="def"?"def":null;}},
  special(sp,round,now){const s=this[sp.side];if(!s)return;this.spN=this.spN||{A:0,B:0};this.spN[sp.side]=this.spR[sp.side]===round?(this.spN[sp.side]||0)+1:1;this.spR[sp.side]=round;this.banner={txt:sp.name,side:sp.side,t0:now,head:sp.head,tier:spTier(s.f)};
    const tier=spTier(s.f),T=SP_TIER[tier];
    if(sp.mv&&sp.mv.img){s.anim="special";const hi=SP_HIT[sp.mv.img]??5;s.sp={im:img(spriteFile(loyImg(s.f.id,sp.mv.img,s.f))),t0:now,tier,fr:T.fr,hold:T.hold,hi,len:T.fr*8+T.hold+200,hit:false,dodge:!!(sp.mv.dodge||sp.mv.noHit),col:SP_COL[s.f.id]||(s.f&&s.f.color)||"#ffd34a"};this.shake=sp.mv.dodge?6:tier===3?20:tier===2?16:14;if(tier>1){this.heat={tier,t0:now,side:sp.side,len:s.sp.len};}
      if(sp.mv.td){const o=s===this.A?this.B:this.A,P=s.sp,g=(TH_GRAB[sp.mv.img]??2);if(o&&o.gnd){o.throwT=now;o.slam=false;o.th={st:thStyle(s.f),grab:g*P.fr,imp:P.hi*P.fr,hide:!!TH_HIDE[sp.mv.img]};P.td={o,gap:TH_HIDE[sp.mv.img]?34:o.th.st==="slam"?70:88};}}return;}
    if(sp.mv&&sp.mv.lite){const o=s===this.A?this.B:this.A,H=this.cv?this.cv.height:540,foot=H*.8,h=H*.5,col=(s.f&&s.f.color)||"#ffd34a";this.banner=null;
      s.anim=(sp.w==="kick"||sp.w==="knee")?"knee":"punch";s.t0=now;s.flash=now;this.shake=7;
      this.fx.push({x:s.x,y:foot-h*1.02,t0:now,txt:sp.name,big:true});if(o){this.fx.push({ring:1,x:o.x,y:foot-h*.5,t0:now+160,col});this.fx.push({burst:1,x:o.x,y:foot-h*.5,t0:now+160,col,n:10,sp:.7});}return;}
    if(tier>1)this.heat={tier,t0:now,side:sp.side,len:SUP.len};
    /* v1.91.67 (Man): a real suplex, animated in code from the thrower's own frames until a drawn sheet arrives —
       she closes in, clinches, arches back into a bridge and carries her opponent over her head, head-first into the mat */
    if(sp.mv&&sp.mv.code==="suplex"){const o=s===this.A?this.B:this.A;if(o){const dir=Math.sign(o.x-s.x)||1;s.anim="suplex";s.sx={t0:now,dir,ox:o.x,tier};{o.gnd=true;o.throwT=now;o.slam=false;o.thrownBy=tier;o.th={st:"suplex2",grab:SUP.grab,imp:SUP.imp,by:s};}this.shake=6;return;}}
    /* no drawn sheet for this move: the normal row, dressed up in code — aura, afterimages, speed lines, a dash and an impact ring */
    const kind=sp.kind||"atk",row=kind==="def"?"guard":kind==="rec"?"win":(sp.w==="kick"||sp.w==="knee")?"knee":"punch";
    s.anim="fx";s.fx={t0:now,row,kind,col:sp.col||(sp.mv&&sp.mv.col)||(kind==="def"?"#5ab0ff":kind==="rec"?"#4fe08a":(s.f&&s.f.color)||"#ffd34a"),hit:false};if(kind==="atk")s.x+=s.side==="A"?40:-40;this.shake=kind==="atk"?8:4;},
  render(t){const S=FS;if(!S.cv||!S.cv.isConnected)return;const x=S.ctx,W=S.cv.width,H=S.cv.height;
    if(S.shakeAt&&t>=S.shakeAt){S.shake=Math.max(S.shake,HIT_CALM()?0:S.shakeAmt||6);S.shakeAt=0;}
    x.save();const sh=S.shake;if(sh>.3){x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);S.shake*=.88;}
    if(S.zoomAt&&t>=S.zoomAt){const zk=1-(t-S.zoomAt)/200;if(zk<=0)S.zoomAt=0;else{const z=1+(S.zoomAmt||.03)*Math.sin(zk*Math.PI/2);x.translate(W/2,H*.55);x.scale(z,z);x.translate(-W/2,-H*.55);}}
    if(S.bg&&S.bg.naturalWidth){const r=S.bg.naturalWidth/S.bg.naturalHeight,fit=BG_FIT[(S.bg.src||"").split("/").pop()];
      if(fit){const dh=H*fit.z,dw=dh*r;x.drawImage(S.bg,(W-dw)/2+(fit.dx||0)*dw,H*.8-fit.fy*dh,dw,dh);}else{const bw=H*r;x.drawImage(S.bg,(W-bw)/2,0,bw,H);if(/bg_dm\.webp/.test(S.bg.src)&&typeof dmTent==="function")dmTent(x,t,W,H,S);}}else{x.fillStyle="#221b3d";x.fillRect(0,0,W,H);}
    /* Grandpa's dream: a thin old-film tint; the five rings have their own light since v1.91.624 */
    if(typeof UI!=="undefined"&&UI.fight&&UI.fight.b&&UI.fight.b.tier==="dream"){x.save();x.fillStyle="rgba(120,78,30,.1)";x.fillRect(-20,-20,W+40,H+40);x.globalAlpha=.07;x.fillStyle="#000";for(let i=0;i<3;i++){const lx=((t/7+i*331)%W);x.fillRect(lx,0,1.5,H);}x.restore();}
    /* pixelfx auras (Man 17 Dec), drawn behind the fighters: spirit wisps drift around ghost fighters; a raid boss below half HP burns with red flames */
    if(typeof pfxDraw==="function"&&typeof pfxCalm==="function"&&!pfxCalm())for(const s of [S.A,S.B]){if(!s||!s.f)continue;const sp=String(s.f.sprite||""),sc=H/540*3,foot=H*.8;
      if(PFX_GHOST.includes(sp)){pfxDraw(x,"wisp",s.x-H*.13,foot-H*.22,t,sc*.8);pfxDraw(x,"wisp",s.x+H*.12,foot-H*.3,t+1300,sc*.65,true);}
      if(s.side==="B"&&typeof UI!=="undefined"&&UI.fight&&UI.fight.b&&UI.fight.b.tier==="raid"&&UI.raid&&UI.raid.bmax&&UI.raid.bhp/UI.raid.bmax<.5){pfxDraw(x,"shadow-flames",s.x-H*.09,foot+H*.01,t,sc*1.5,false,.9);pfxDraw(x,"shadow-flames",s.x+H*.09,foot+H*.01,t+800,sc*1.5,true,.9);}}
    if(typeof dmAura==="function")try{dmAura(x,S,t,W,H);}catch(e){} /* v1.91.627: the air around the bosses of the dream stairs (dmove.js) */
    /* v1.91.63: the arena darkens while a hot special plays — a little for champions/Naka, near-black with lightning for Ladda (v1.91.280: green and pink, Man's redesign) */
    if(S.heat){const Ht=S.heat,hk=(t-Ht.t0)/Ht.len;if(hk>1||hk<0)S.heat=null;else{const a=Math.min(1,hk/.1)*(hk>.82?(1-hk)/.18:1),at=Ht.side==="A"?S.A:S.B;
      x.save();if(Ht.tier===3){x.fillStyle=`rgba(4,14,10,${.66*a})`;x.fillRect(-20,-20,W+40,H+40);
        if(at){const g=x.createRadialGradient(at.x,H*.55,10,at.x,H*.55,W*.55);g.addColorStop(0,`rgba(40,255,140,${.32*a})`);g.addColorStop(1,"rgba(120,0,90,0)");x.fillStyle=g;x.fillRect(0,0,W,H);}
        x.globalCompositeOperation="lighter";x.lineCap="round";
        for(let i=0;i<3;i++)if(Math.random()<.55*a){const bx=Math.random()*W;x.strokeStyle=Math.random()<.5?`rgba(60,255,${120+Math.random()*60|0},${.9*a})`:`rgba(255,${70+Math.random()*50|0},210,${.9*a})`;x.lineWidth=2+Math.random()*4;bolt(x,bx,-10,bx+(Math.random()-.5)*160,H*(.55+Math.random()*.3),9,70);}
        x.globalCompositeOperation="source-over";const v=x.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.75);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,`rgba(20,0,30,${.75*a})`);x.fillStyle=v;x.fillRect(0,0,W,H);}
      else{x.fillStyle=`rgba(5,0,15,${.36*a})`;x.fillRect(-20,-20,W+40,H+40);const dir=Ht.side==="A"?1:-1,el=t-Ht.t0,c=(at&&at.sp&&at.sp.col)||"#ffffff";x.globalCompositeOperation="lighter";
        for(let i=0;i<16;i++){const yy=H*(.22+((i*53)%60)/100),len=W*(.12+((i*37)%30)/100),off=((el*(1.6+(i%4)*.3)+i*170)%(W+len*2))-len;x.globalAlpha=a*(i%3?.35:.6);x.fillStyle=i%3?c:"#ffffff";x.fillRect(dir>0?W-off:off-len,yy,len,2+(i%3));}}x.restore();}}
    if(S.skHeat){const K=S.skHeat,k=(t-K.t0)/K.len;if(k>1||k<0)S.skHeat=null;else{const a=Math.min(1,k/.12)*(k>.75?(1-k)/.25:1);x.save();x.fillStyle=`rgba(8,4,20,${(K.g>=5?.5:.35)*a})`;x.fillRect(-20,-20,W+40,H+40);
      if(K.g>=5){x.globalCompositeOperation="lighter";for(let i=0;i<7;i++){const bx=W*(i+.5)/7+Math.sin(t/400+i)*20,bw=W*.05;const pg=x.createLinearGradient(bx-bw,0,bx+bw,0);pg.addColorStop(0,K.col+"00");pg.addColorStop(.5,K.col+"44");pg.addColorStop(1,K.col+"00");x.globalAlpha=a*(.5+.5*Math.sin(t/180+i*1.3));x.fillStyle=pg;x.fillRect(bx-bw,0,bw*2,H);}}x.restore();}}
    // approach centre
    if(!S.A||!S.B){x.restore();return;}if(!S.A.gnd&&!S.B.gnd)for(const q of [S.A,S.B])if(q.base0!=null&&!(q.sx&&t-q.sx.t0<1600)){q.base=q.base0;q.base0=null;q.lieAng=null;} /* nobody on the floor → home corners */
    if(S.mid)try{S.mid(x,t);}catch(err){S.mid=null;console.warn(err);} /* the referee stands behind the fighters (refcount.js) */
    for(const s of [S.A,S.B]){s.x+=(s.base-s.x)*.08;if(!(s.th&&s.th.hide&&s.gnd&&s.throwT&&t-s.throwT>=s.th.grab&&t-s.throwT<s.th.imp))fsAura(x,s,t,H,S);x.shadowBlur=0;if(s.rageT&&t-s.rageT<(s.rageMs||9000)){x.shadowColor="rgba(255,24,24,.95)";x.shadowBlur=20+8*Math.sin(t/90);} /* blood rage: the sprite itself glows red */
      if(s.anim==="fx"){const X=s.fx,se=t-X.t0;if(se>FX_LEN){s.anim=s.win?"win":"guard";}
        else{const foot=H*.8,h=H*.5*ringK(s.f),flip=s.side==="B",dir=flip?-1:1,atk=X.kind==="atk",sh=sheetFor(s.f);
          const col=atk?Math.min(3,Math.floor(se/140)):Math.floor(t/160)%4,pulse=.55+.45*Math.sin(se/70);
          x.save();x.globalCompositeOperation="lighter";const g=x.createRadialGradient(s.x,foot-h*.45,4,s.x,foot-h*.45,h*.75);g.addColorStop(0,X.col+"aa");g.addColorStop(1,X.col+"00");
          x.globalAlpha=Math.min(1,se/150)*(se>FX_LEN-300?(FX_LEN-se)/300:1)*pulse;x.fillStyle=g;x.fillRect(s.x-h,foot-h*1.3,h*2,h*1.5);x.restore();
          if(atk&&se<700)for(let i=0;i<9;i++){const yy=foot-h*(.15+((i*37)%70)/100),len=40+((i*53)%60),off=((se*1.4+i*90)%260);x.fillStyle="rgba(255,255,255,.8)";x.fillRect(s.x-dir*(off+20),yy,-dir*len*1.6,5);}
          fsShadow(x,s,t,foot,h,flip);
          const fade=Math.min(1,se/120)*(se>FX_LEN-250?(FX_LEN-se)/250:1);
          if(atk||X.kind==="def"){const gh=silFrame(sh,ROW[X.row],Math.max(0,col-1),X.col);if(gh)for(let i=3;i>=1;i--){x.save();x.imageSmoothingEnabled=true;
            drawFrame(x,gh,0,0,s.x-dir*i*(atk?30:18)*(X.kind==="def"?Math.sin(se/90+i):1),foot,h,flip,fade*(.55-.13*i));x.restore();}}
          const ol=silFrame(sh,ROW[X.row],col,X.col);if(ol){x.save();x.imageSmoothingEnabled=true;for(const [ox,oy] of [[-5,0],[5,0],[0,-5],[0,4]])drawFrame(x,ol,0,0,s.x+ox,foot+oy,h,flip,fade*pulse*.9);x.restore();}
          x.save();x.imageSmoothingEnabled=true;drawFrame(x,sh,ROW[X.row],col,s.x,foot,h,flip);x.restore();
          if(atk&&!X.hit&&se>420){X.hit=true;const o=s===S.A?S.B:S.A;S.shake=16;S.fx.push({ring:1,x:o.x,y:foot-h*.5,t0:t,col:X.col});S.flashAt=t;}
          if(X.kind==="rec"&&Math.floor(se/120)%2)for(let i=0;i<5;i++){const a=se/300+i*1.26;x.fillStyle=X.col;x.fillRect(s.x+Math.cos(a)*h*.35-3,foot-h*.5+Math.sin(a)*h*.4-se*.05%40,6,6);}
          continue;}}
      if(s.anim==="suplex"){const X=s.sx,e=t-X.t0,foot=H*.8,h=H*.5*ringK(s.f),flip=s.side==="B";if(e>SUP.len){s.anim=s.win?"win":"guard";}
        else{if(e<SUP.grab){const tx=X.ox-X.dir*h*.24;s.x+=(tx-s.x)*.35;}
          const ra=-X.dir*supArch(e)*.9,col=e<SUP.dash?1:e<SUP.imp?3:e<SUP.imp+260?3:Math.min(3,Math.floor((e-SUP.imp-260)/120));
          fsShadow(x,s,t,foot,h,flip);
          x.save();x.translate(s.x,foot);x.rotate(ra);x.translate(-s.x,-foot);x.imageSmoothingEnabled=true;drawFrame(x,sheetFor(s.f),ROW[e<SUP.dash?"walk":"punch"],col,s.x,foot,h,flip);x.restore();continue;}}
      if(s.anim==="special"){const P=s.sp,se=Math.max(0,t-P.t0)/* the frame can be a hair older than the press: she blinked out for one frame */,im=P.im,len=P.len||SP_LEN;if(se>len||!im||!im.naturalWidth){s.anim=s.win?"win":"guard";}
        else{const k=P.fr?spK(se,P):Math.min(7,Math.floor(se/SP_FRAME)),foot=H*.8,h=H*.5*ringK(s.f),flip=s.side==="B",dir=flip?-1:1,tier=P.tier||1,col=P.col||"#ffd34a",o=s===S.A?S.B:S.A;
          if(P.td&&P.td.o){/* the thrower closes the distance — she has to get her hands on her */const tx=P.td.o.x+(s.side==="A"?-1:1)*P.td.gap;s.x+=(tx-s.x)*.3;}
          if(tier>1){/* aura + flames behind her */const pu=.65+.35*Math.sin(se/45),cy=foot-h*.42;x.save();x.globalCompositeOperation="lighter";
            const g=x.createRadialGradient(s.x,cy,6,s.x,cy,h*(tier===3?1.05:.78));g.addColorStop(0,(tier===3?"#2dff7a":col)+"cc");g.addColorStop(.55,(tier===3?"#c0207a":col)+"55");g.addColorStop(1,"#00000000");x.globalAlpha=pu;x.fillStyle=g;x.fillRect(s.x-h*1.2,foot-h*1.6,h*2.4,h*1.8);
            for(let i=0;i<(tier===3?22:12);i++){const ph=((se*(tier===3?.0032:.0022))+i*.137)%1,fx=s.x+Math.sin(i*12.9+se/120)*h*(.18+.12*(i%3)),fy=foot-ph*h*(tier===3?1.25:.95);x.globalAlpha=(1-ph)*.9;x.fillStyle=tier===3?(i%3?"#3dff8c":"#ff8ee0"):(i%2?col:"#fff6c8");const sz=(tier===3?9:7)*(1-ph)+2;x.fillRect(fx-sz/2,fy-sz/2,sz,sz*1.6);}
            if(tier===3){x.strokeStyle="rgba(255,90,210,.95)";x.lineWidth=3;x.lineCap="round";for(let i=0;i<2;i++)if(Math.random()<.7)bolt(x,s.x+(Math.random()-.5)*h*.9,foot-h*(.9+Math.random()*.3),s.x+(Math.random()-.5)*h*.5,foot-h*Math.random()*.3,6,36);}
            x.restore();
            /* afterimages before the blow */if(k<=P.hi&&!P.dodge){for(let i=3;i>=1;i--){const kk=Math.max(0,k-i),gh=silFrame(im,kk>>2,kk&3,tier===3?"#22e070":col);if(gh){x.save();x.globalCompositeOperation="lighter";drawFrame(x,gh,0,0,s.x-dir*i*(tier===3?26:18),foot,h,flip,(tier===3?.5:.38)-.1*i);x.restore();}}}}
          fsShadow(x,s,t,foot,h,flip);
          if(tier===3){/* chromatic split: blood-red ghost either side, jittering */const r=silFrame(im,k>>2,k&3,"#20ff80"),c=silFrame(im,k>>2,k&3,"#3a0030");const j=(k===P.hi?10:5)+Math.random()*3;
            if(c){x.save();drawFrame(x,c,0,0,s.x+dir*j,foot+2,h,flip,.55);x.restore();}if(r){x.save();x.globalCompositeOperation="lighter";drawFrame(x,r,0,0,s.x-dir*j,foot,h,flip,.7);x.restore();}}
          x.save();x.imageSmoothingEnabled=true;drawFrame(x,im,k>>2,k&3,s.x,foot,h,flip);x.restore();
          if(tier>1&&k===P.hi&&!P.hit&&!P.dodge&&o){P.hit=true;const iy=foot-h*.5;o.flash=t;S.shake=tier===3?30:20;S.flashAt=t;S.flashCol=tier===3?"#5cff9c":"#ffffff";
            S.fx.push({ring:1,x:o.x,y:iy,t0:t,col:tier===3?"#22e070":col});S.fx.push({burst:1,x:o.x,y:iy,t0:t,col:tier===3?"#ff5ccf":col,n:tier===3?34:20,sp:tier===3?1.5:1});
            if(tier===3){S.fx.push({ring:1,x:o.x,y:iy,t0:t+90,col:"#16002a"});S.fx.push({crack:1,x:o.x,y:foot,t0:t,seed:Math.random()*99});S.fx.push({x:o.x,y:iy-30,t0:t,txt:"!!",big:true,cut:true});}
            if(typeof AU!=="undefined"&&AU.sfx)AU.sfx(tier===3?"kd":"elbow");}
          continue;}}
      const el=t-s.t0;let row=s.anim,col;
      if((row==="punch"||row==="knee")&&el>520){s.anim=s.win?"win":"guard";row=s.anim;}
      if(row==="punch"||row==="knee")col=Math.min(3,Math.floor(el/130));else col=Math.floor(t/(row==="win"?180:200))%4;
      const foot=H*.8,h=H*.5*ringK(s.f),flip=s.side==="B";
      if(s.f.blood){x.save();x.globalCompositeOperation="lighter";const pu=.6+.4*Math.sin(t/90),g=x.createRadialGradient(s.x,foot-h*.45,6,s.x,foot-h*.45,h*.7);const LG=s.f.nl==="ladda";g.addColorStop(0,LG?"rgba(60,255,140,"+(.4*pu)+")":"rgba(255,30,40,"+(.45*pu)+")");g.addColorStop(1,LG?"rgba(255,60,200,0)":"rgba(255,0,0,0)");
        x.fillStyle=g;x.fillRect(s.x-h,foot-h*1.25,h*2,h*1.4);if(Math.floor(t/110)%3===0){x.strokeStyle=LG?"rgba(255,110,220,.85)":"rgba(255,90,90,.85)";x.lineWidth=3;x.beginPath();const bx=s.x+(Math.sin(t/37)*h*.35);x.moveTo(bx,foot-h*.95);x.lineTo(bx+12,foot-h*.75);x.lineTo(bx-6,foot-h*.62);x.lineTo(bx+8,foot-h*.42);x.stroke();}x.restore();}
      // shadow
      fsShadow(x,s,t,foot,h,flip);
      if(s.top){const o=s===S.A?S.B:S.A;s.x+=((o.x+(s.side==="A"?-46:46))-s.x)*.2;}
      x.save();
      if(s.gnd&&!s.ko){/* v1.91.63 (Man): a real throw — she is lifted off her feet, flipped through the air and slammed down (dust, shake, thud) */
        const TH0=s.th||{st:"hip",grab:0,imp:380},te=s.throwT?t-s.throwT:1e9,sg=flip?1:-1,fin=s.lieAng??(sg*Math.PI/2),big=s.thrownBy===3;
        if(TH0.st==="suplex2"&&TH0.by&&te<TH0.imp){const A=TH0.by,X=A.sx||{dir:1},d=X.dir;
          if(te>=TH0.grab){/* carried: her waist rides the thrower's arms as the thrower arches back */const ra=-d*supArch(te)*.9,r=-d*supArch(te)*1.9,hx=A.x+Math.sin(ra)*h*.3*-1*-1,hy=foot-Math.cos(ra)*h*.3,ox=d*h*.2,oy=-h*.12,px=hx+ox*Math.cos(r)-oy*Math.sin(r),py=hy+ox*Math.sin(r)+oy*Math.cos(r);
            x.translate(px,py);x.rotate(r);x.translate(-s.x,-(foot-h*.38));}}
        else if(TH0.st==="suplex2"&&TH0.by&&!s.slam){/* landed behind the thrower, head first */const A=TH0.by,X=A.sx||{dir:1},d=X.dir;s.base0=s.base0??s.base;s.x=A.x-d*h*.42;s.base=s.x;s.lieAng=-d*Math.PI/2;}
        if(TH0.st==="suplex2"&&TH0.by&&te<TH0.imp){}else if(te<TH0.imp){const o=s===S.A?S.B:S.A,tw=o?Math.sign(o.x-s.x)||-sg:-sg,gap=o?Math.abs(o.x-s.x):200;
          if(TH0.hide&&te>=TH0.grab){x.restore();continue;}
          if(te<TH0.grab){/* still on her feet until the thrower's hands land */x.translate(s.x+tw*Math.min(14,te/20),foot);x.translate(-s.x,-foot);}
          else{const p=Math.min(1,(te-TH0.grab)/Math.max(60,TH0.imp-TH0.grab)),ease=p*p*(3-2*p),st=TH0.st;let dx=0,lift=0,ang=0;
            if(st==="leg"){ang=fin*p*p;lift=Math.sin(p*Math.PI)*h*.12;dx=-tw*(30*p)*(1-p)*4*.5;}
            else if(st==="rana"){ang=-sg*Math.PI*1.5*ease;lift=Math.sin(p*Math.PI)*h*.6;dx=tw*gap*.35*Math.sin(p*Math.PI);}
            else if(st==="ddt"){/* pitched forward and driven head-first into the mat */ang=-sg*Math.PI*1.5*Math.min(1,p*1.3);lift=Math.sin(Math.min(1,p*1.3)*Math.PI)*h*.18;dx=tw*14*Math.sin(p*Math.PI);}
            else if(st==="suplex"){/* hoisted and arched backward over the thrower */ang=(fin+sg*Math.PI*2)*ease;lift=Math.sin(p*Math.PI)*h*.8;dx=tw*gap*.7*Math.sin(p*Math.PI);}
            else if(st==="slam"){/* up overhead (first 60%), a beat at the top, then spiked straight down */const up=Math.min(1,p/.6),dn=p<.6?0:(p-.6)/.4;lift=h*(big?.95:.8)*(Math.sin(up*Math.PI/2))*(1-dn*dn);ang=fin*Math.min(1,up*1.1)+(big?sg*Math.PI*2*dn:0);dx=tw*gap*.3*(1-dn)*up;}
            else{ang=fin*ease+(big?sg*Math.PI*2*ease:0);lift=Math.sin(p*Math.PI)*h*(big?.75:.55);dx=tw*gap*.55*Math.sin(p*Math.PI);}
            x.translate(s.x+dx,foot-lift);x.rotate(ang);x.translate(-s.x,-foot+h*.02*Math.min(1,p*1.5));}}
        else{if(!s.slam&&s.throwT){s.slam=true;const big=s.thrownBy===3;S.shake=big?28:18;S.fx.push({dust:1,x:s.x,y:foot,t0:t,big});S.fx.push({x:s.x,y:foot-h*.35,t0:t,txt:big?"SLAM!!":"SLAM!",big:true});if(big){S.flashAt=t;S.flashCol="#ff2040";S.fx.push({crack:1,x:s.x,y:foot,t0:t,seed:Math.random()*99});}if(typeof AU!=="undefined"&&AU.sfx)AU.sfx("kd");}
          x.translate(s.x,foot);x.rotate(fin);x.translate(-s.x,-foot+h*.02);}}
      else if(s.top&&!s.win){x.translate(0,h*.13);}
      if(s.ko||(s.down&&t-s.down<1300)){const k=s.ko?1:Math.max(0,1-Math.max(0,t-s.down-700)/600);const q=Math.min(1,(t-s.down)/220)*k;x.translate(s.x,foot-h*.17*q);x.rotate((flip?1:-1)*Math.PI/2*q);x.translate(-s.x,-foot);}
      x.imageSmoothingEnabled=true;drawFrame(x,sheetFor(s.f),ROW[row],col,s.x,foot,h,flip);
      if(t>=s.flash&&t-s.flash<140){x.globalCompositeOperation="source-atop";}
      x.restore();
      if(t>=s.flash&&t-s.flash<120){x.save();x.globalAlpha=.55;x.globalCompositeOperation="lighter";drawFrame(x,sheetFor(s.f),ROW[row],col,s.x,foot,h,flip);x.restore();}
      if(s.tap&&t-s.tap<2400){for(let i=0;i<3;i++){const ph=(t-s.tap)/180+i;if(Math.floor(ph)%2)continue;x.save();x.font=`700 ${Math.round(h*.13)}px "Chakra Petch",sans-serif`;x.textAlign="center";x.fillStyle="#ffffff";x.strokeStyle="#1b1230";x.lineWidth=5;
        const tx=s.x+(flip?-1:1)*h*(.2+i*.12),ty=foot-h*(.3+i*.08);x.strokeText("TAP!",tx,ty);x.fillText("TAP!",tx,ty);x.restore();}}
      if(s.ko){for(let i=0;i<3;i++){const a=t/300+i*2.1;x.fillStyle="#ffe36b";x.fillRect(s.x+Math.cos(a)*30-3+(flip?20:-20),foot-60+Math.sin(a)*8,6,6);}}
    }x.shadowBlur=0;
    /* v1.91.356 (Man: the three coloured rings looked stiff — make them juicy): Christmas fights get real fireworks over the crowd —
       a quick rising spark, then a burst that snaps out, droops and twinkles away. Replaces the CSS ring loop. */
    if(S.cv.parentNode&&S.cv.parentNode.classList&&S.cv.parentNode.classList.contains("xmasfx")&&!(typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches)){
      if(!S.fwT||t>S.fwT){const P=["#ffd34a","#ff5a6a","#5cff8a","#ffffff","#7fd8ff"],n=1+(Math.random()<.35?1:0);
        for(let i=0;i<n;i++)S.fx.push({fw:1,x:W*(.12+Math.random()*.76),y:H*(.1+Math.random()*.2),t0:t+i*170,col:P[Math.floor(Math.random()*P.length)],n:18+Math.floor(Math.random()*8),seed:Math.random()*6});
        S.fwT=t+900+Math.random()*1000;}}
    // effects
    S.fx=S.fx.filter(f=>f.pfx?t<f.until:t-f.t0<(f.ff?f.len:f.petal?2200:f.fw?1100:f.sx?1300:900));
    const LX=pxlOn(W,H);for(let ps=0;ps<2;ps++){if(ps)pxlOff(S.ctx,W,H);for(const f of S.fx){if(!f.sx&&!!f.txt!==!!ps)continue;const x=ps||f.pfx?S.ctx:LX;if(x===LX)PXL._n=1;if(f.pfx){if(t>=f.t0&&typeof pfxDraw==="function")pfxDraw(x,f.pfx,f.x,f.y,t-f.t0,f.sc,f.flip);continue;}const k=(t-f.t0)/900;if(k<0)continue;if(f.ff){try{ffDraw(x,f,t,W,H);}catch(err){f.len=0;console.warn(err);}continue;}if(f.sx){try{(ps?rfWord:rfDraw)(x,f,t,W,H);}catch(err){f.t0=-1e9;console.warn(err);}continue;}
      if(f.petal){const e=(t-f.t0)/2200;x.save();for(let i=0;i<26;i++){const px=((i*97)%W)+Math.sin(e*6+i)*30,py=-20+((e*1.3+i*.071)%1.1)*H,r=6+(i%3)*2;x.globalAlpha=Math.max(0,1-e)*.9;x.fillStyle=i%3?f.col:"#ffe9a8";x.save();x.translate(px,py);x.rotate(e*4+i);x.beginPath();x.ellipse(0,0,r,r*.45,0,0,7);x.fill();x.restore();}x.restore();continue;}
      if(f.burst){x.save();x.globalCompositeOperation="lighter";for(let i=0;i<f.n;i++){const a=i/f.n*6.283+(i%3)*.4,d=(30+(i*37%60))*f.sp*(.3+k*2.2),sz=(9-k*8)*(i%2?1:.6)+1;x.globalAlpha=Math.max(0,1-k*1.3);x.fillStyle=i%3?f.col:"#ffffff";
          x.save();x.translate(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.8);x.rotate(a);x.fillRect(-sz*1.8,-sz/2,sz*3.6,sz);x.restore();}x.restore();continue;}
      if(f.dust){x.save();for(let i=0;i<(f.big?14:9);i++){const sd=i%2?1:-1,d=(20+i*11)*(.3+k*1.4)*(f.big?1.4:1),r=(10+i%4*5)*(.6+k)*(f.big?1.3:1);x.globalAlpha=Math.max(0,.75-k*.9);x.fillStyle=i%3?"#c9b39a":"#e8dccb";x.beginPath();x.arc(f.x+sd*d,f.y-6-k*20*(i%3),r,0,7);x.fill();}x.restore();continue;}
      if(f.crack){x.save();x.globalAlpha=Math.max(0,1-k);x.strokeStyle="#1a0006";x.lineWidth=5;x.lineCap="round";let r=f.seed;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280;};
        for(let i=0;i<7;i++){let px=f.x,py=f.y;const a=(i/7)*Math.PI+Math.PI*1.0+(rnd()-.5)*.3,len=60+rnd()*90;x.beginPath();x.moveTo(px,py);for(let j=0;j<4;j++){px+=Math.cos(a)*len/4*(i<3||i>4?1.6:1)+(rnd()-.5)*14;py+=Math.abs(Math.sin(a))*len/16+(rnd()-.5)*5;x.lineTo(px,py);}x.stroke();}
        x.strokeStyle="rgba(255,40,60,.8)";x.lineWidth=2;x.stroke();x.restore();continue;}
      /* v1.91.350 (Man: "make the rings juicy, fast and fun"): a snap-out shockwave — ~0.3 s with ease-out, a white core flash, a thick ring that thins,
         a second ring chasing it, and speed lines that shoot out and fade. Squashed a little so it sits on the ring floor. */
      if(f.fw){const e=(t-f.t0)/1100,R=Math.min(W,H)*.3;x.save();x.globalCompositeOperation="lighter";
        if(e<.14){const q=e/.14;x.globalAlpha=.9;x.fillStyle="#fff6c8";x.fillRect(f.x-3,f.y+R*.9*(1-q)-10,6,18);}
        else{const q=(e-.14)/.86,ez=1-Math.pow(1-q,3);
          if(q<.18){x.globalAlpha=1-q/.18;x.fillStyle="#ffffff";x.beginPath();x.arc(f.x,f.y,R*.18*(1+q*2),0,7);x.fill();}
          for(let i=0;i<f.n;i++){const a=i/f.n*6.283+f.seed,d=R*ez*(.75+.25*((i*7)%3)/2),px=f.x+Math.cos(a)*d,py=f.y+Math.sin(a)*d+q*q*R*.45,tw=(Math.floor(t/70+i)%3)?1:.4;
            x.globalAlpha=Math.max(0,(1-q))*tw;x.fillStyle=i%4?f.col:"#ffffff";const sz=Math.max(3,14*(1-q*.8));x.fillRect(px-sz/2,py-sz/2,sz,sz);
            if(q<.45){x.globalAlpha=(1-q/.45)*.5;x.strokeStyle=f.col;x.lineWidth=5;x.beginPath();x.moveTo(f.x+Math.cos(a)*d*.55,f.y+Math.sin(a)*d*.55);x.lineTo(px,py);x.stroke();}}}
        x.restore();continue;}
      if(f.ring){const L=f.big?420:300,e=(t-f.t0)/L;if(e<0||e>1)continue;const ez=1-Math.pow(1-e,3),R=(f.big?200:140)*(W/900+.45);
        x.save();x.translate(f.x,f.y);x.scale(1,.78);x.globalCompositeOperation="lighter";
        if(e<.28){const c=1-e/.28;x.globalAlpha=c;x.fillStyle="#ffffff";x.beginPath();x.arc(0,0,R*.16+R*.18*ez,0,7);x.fill();}
        x.globalAlpha=Math.max(0,1-e*e);x.strokeStyle=f.col;x.lineWidth=Math.max(1.5,R*.13*(1-ez));x.beginPath();x.arc(0,0,R*.2+R*ez,0,7);x.stroke();
        const e2=Math.max(0,(t-f.t0-45)/L),z2=1-Math.pow(1-Math.min(1,e2),3);if(e2>0&&e2<1){x.globalAlpha=(1-e2)*.9;x.strokeStyle="#ffffff";x.lineWidth=Math.max(1,R*.05*(1-z2));x.beginPath();x.arc(0,0,R*.12+R*.72*z2,0,7);x.stroke();}
        if(e<.6){const q=e/.6;x.globalAlpha=1-q;x.strokeStyle="#fff6c8";x.lineCap="round";for(let i=0;i<10;i++){const a=i/10*6.283+(f.x%7)*.3,r1=R*(.25+.85*Math.pow(q,.6)),r2=r1+R*.35*(1-q);x.lineWidth=i%2?2:3.5;x.beginPath();x.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);x.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);x.stroke();}}
        x.restore();continue;}
      if(f.whoosh){const e=(t-f.t0)/180;if(e<0||e>1)continue;x.save();x.globalCompositeOperation="lighter";x.lineCap="round";const a=1-e,dx=f.x1-f.x0;
        if(f.w==="kick"){for(let i=0;i<3;i++){x.globalAlpha=a*(.75-i*.2);x.strokeStyle=i?f.col:"#ffffff";x.lineWidth=(i?7:3)*(W/960+.4);x.beginPath();const r=Math.abs(dx)*.55+20;x.arc(f.x0+dx*.55,f.y+r*.55,r+i*6,f.dir>0?Math.PI*1.08:Math.PI*1.92,f.dir>0?Math.PI*1.08+Math.PI*.55*Math.min(1,e*2.2):Math.PI*1.92-Math.PI*.55*Math.min(1,e*2.2),f.dir<0);x.stroke();}}
        else{for(let i=0;i<4;i++){const yy=f.y+(i-1.5)*7*(W/960+.4),x2=f.x0+dx*Math.min(1,e*2.4),x1=x2-dx*.45*(1-e);x.globalAlpha=a*(i%2?.5:.85);x.strokeStyle=i%2?f.col:"#ffffff";x.lineWidth=(i%2?5:2.5)*(W/960+.4);x.beginPath();x.moveTo(x1,yy);x.lineTo(x2,yy);x.stroke();}}
        x.restore();continue;}
      if(f.impact){const L=f.crit?460:340,e=(t-f.t0)/L;if(e<0||e>1)continue;const ez=1-Math.pow(1-e,3),sc=(W/960+.4)*(f.crit?2.6:1.8);x.save();x.translate(f.x,f.y);x.globalCompositeOperation="lighter";
        if(e<.18){x.globalAlpha=(1-e/.18)*.85;x.fillStyle="#ffffff";x.beginPath();x.arc(0,0,(14+22*ez)*sc*.5,0,7);x.fill();}
        const n=f.crit?12:8;for(let i=0;i<n;i++){const ang=i/n*6.283+f.seed,len=(34+(i%3)*16)*sc*(e<.35?e/.35:1-(e-.35)/.65*.9),w0=(i%2?7:11)*sc*(1-e*.6);
          x.globalAlpha=Math.max(0,1-e*1.15);x.fillStyle=i%3?f.col:"#ffffff";x.save();x.rotate(ang);x.beginPath();x.moveTo(10*sc*ez,-w0/2);x.lineTo(10*sc*ez+len,0);x.lineTo(10*sc*ez,w0/2);x.closePath();x.fill();x.restore();}
        x.globalAlpha=Math.max(0,1-e);x.strokeStyle=f.col;x.lineWidth=Math.max(1.5,9*sc*(1-ez));x.save();x.scale(1,.8);x.beginPath();x.arc(0,0,(18+70*ez)*sc,0,7);x.stroke();x.restore();
        x.globalCompositeOperation="source-over";for(let i=0;i<(f.crit?10:6);i++){const ang=-Math.PI/2+f.dir*(.3+i*.22)+Math.sin(f.seed+i)*.3,sp=(70+i*18)*sc,px=Math.cos(ang)*sp*e,py=Math.sin(ang)*sp*e+260*sc*e*e,r=(i%2?3:4.5)*sc*(1-e*.5);
          x.globalAlpha=Math.max(0,1-e*1.1);x.fillStyle=i%3?"#e9f6ff":"#ffffff";x.beginPath();x.arc(px,py,r,0,7);x.fill();}
        x.restore();continue;}
      x.save();x.globalAlpha=1-k;x.translate(f.x,f.y-40*k);
      if(f.pop){const q=Math.min(1,(t-f.t0)/120),z=q<1?.4+q*.85:1.25-Math.min(.25,(k-.13)*.6);x.scale(Math.max(.4,z),Math.max(.4,z));}
      if(!f.miss&&!f.pop){x.fillStyle=f.venom?(Math.random()<.5?"#3dff8c":"#ff5ccf"):f.cut?"#ff4b5c":"#fff3a6";for(let i=0;i<8;i++){const a=i/8*6.283;x.fillRect(Math.cos(a)*(14+40*k)-3,Math.sin(a)*(14+40*k)-3,6,6);}}
      x.font=`700 ${f.pop?Math.round(W*(f.big?.062:.042)):f.big?34:24}px "Pixelify Sans","Chakra Petch",sans-serif`;x.textAlign="center";x.lineWidth=f.pop?Math.max(6,W*.009):6;x.lineJoin="round";x.strokeStyle="#1b1230";x.strokeText(f.txt,0,-24);x.fillStyle=f.venom?"#ff7ad6":f.heal?"#7dffae":f.miss?"#bfe3ff":f.cut?"#ff8a97":f.col||"#ffe36b";x.fillText(f.txt,0,-24);x.restore();}}
    if(S.flashAt&&t>=S.flashAt&&t-S.flashAt<(S.flashCol?170:110)){const L=S.flashCol?170:110;x.save();x.globalAlpha=(S.flashCol?.5:.28)*(1-(t-S.flashAt)/L);x.fillStyle=S.flashCol&&t-S.flashAt<60?"#ffffff":(S.flashCol||"#ffffff");x.fillRect(0,0,W,H);x.restore();}
    if(S.flashCol&&t-S.flashAt>=170)S.flashCol=null;
    if(S.banner){const k=(t-S.banner.t0)/1600;if(k>=1)S.banner=null;else{x.save();x.globalAlpha=k<.12?k/.12:k>.8?(1-k)/.2:1;const y=H*.29,pop=1+Math.max(0,.25-k)*.8;
      x.translate(W/2,y);x.scale(pop,pop);const bt=S.banner.tier||1;if(bt===3&&Math.random()<.25)x.translate((Math.random()-.5)*6,(Math.random()-.5)*4);
      x.fillStyle=bt===3?"rgba(10,0,4,.9)":S.banner.side==="A"?"rgba(150,20,40,.75)":"rgba(40,20,120,.75)";x.fillRect(-W*.38,-H*.1,W*.76,H*.2);x.fillStyle=bt===3?"#ff1838":bt===2?"#ffe680":"#ffd34a";const bw=bt>1?5:3;x.fillRect(-W*.38,-H*.1,W*.76,bw);x.fillRect(-W*.38,H*.1-bw,W*.76,bw);
      if(bt===3){x.fillStyle="rgba(255,20,50,.35)";x.fillRect(-W*.38,-H*.1,W*.76*Math.min(1,k*6),H*.2);}
      x.font=`700 ${Math.round(H*.05)}px "Chakra Petch",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillStyle=bt===3?"#ff6070":"#ffe9a0";x.fillText(S.banner.head||(typeof finWord==="function"&&finWord()?"BIG MOVE!":"SPECIAL MOVE!"),0,-H*.05);
      x.font=`700 ${Math.round(H*(S.banner.txt.length>12?.075:.09))}px "Chakra Petch",sans-serif`;x.lineWidth=8;x.strokeStyle=bt===3?"#5a0010":"#1b1230";x.strokeText(S.banner.txt,0,H*.035);if(bt===3){x.fillStyle="rgba(255,0,40,.8)";x.fillText(S.banner.txt,-4,H*.035);}x.fillStyle="#ffffff";x.fillText(S.banner.txt,0,H*.035);x.restore();}}
    x.restore();}
};
/* v1.91.178 game juice (Man: "make the game feel heavier") — the knockout punch plays in slow motion with the camera punching in,
   the colour drains for a beat and a KO! stamp slams down. FS keeps a lag so everything after the slow beat stays in step. */
FS.lag=0;FS._rt=0;FS.slow=null;
FS.slowmo=function(t,dur){if(typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;FS.slow={t0:t,t1:t+dur};};
{const R0=FS.render,P0=FS.play,I0=FS.init;
 FS.init=function(){FS.lag=0;FS._rt=0;FS.slow=null;return I0.apply(FS,arguments);};
 FS.play=function(e,now){return P0.call(FS,e,(now==null?performance.now():now)-FS.lag);};
 /* v1.91.561: finishing moves, skills and rage start on the same slowed clock — after any slow beat they used to begin "in the future" and the fighter vanished until it caught up */
 for(const [k,i] of [["special",2],["skill",3],["rage",1]]){const f=FS[k];if(f)FS[k]=function(...a){a[i]=(a[i]==null?performance.now():a[i])-FS.lag;return f.apply(FS,a);};}
 /* v1.91.184: the combo counter (v1.91.181–183) was taken out at Man's call — it didn't read like a fighting-game combo */



 FS.render=function(t){const S=FS;if(!S.cv||!S.cv.isConnected||!S.ctx)return R0(t);S.clean=1;try{return R1(t);}finally{S.clean=0;}};
 const R1=function(t){const S=FS;const dt=S._rt?Math.min(100,Math.max(0,t-S._rt)):0;S._rt=t;
  const sl=S.slow;let z=1,cx=0,cy=0,k=0;
  if(S.stopAt&&t>=S.stopAt){if(t<S.stopAt+S.stopLen)S.lag+=dt;else S.stopAt=0;} /* v1.91.561: a beat of stillness as a clean one lands */
  if(sl){if(t<sl.t1)S.lag+=dt*.78;k=t<sl.t1?Math.min(1,(t-sl.t0)/160):Math.max(0,1-(t-sl.t1)/450);if(t>sl.t1+450){S.slow=null;k=0;}
    z=sl.nz?1:1+.3*k;cx=S.A&&S.B?(S.A.x+S.B.x)/2:S.cv.width/2;cy=S.cv.height*.62;}
  const x=S.ctx;if(z!==1){x.save();x.translate(cx,cy);x.scale(z,z);x.translate(-cx,-cy);}
  R0(t-S.lag);if(z!==1)x.restore();

  if(sl){const W=S.cv.width,H=S.cv.height,e=t-sl.t0;x.save();
    if(e<520){x.globalCompositeOperation="saturation";x.globalAlpha=Math.max(0,1-e/520);x.fillStyle="#808080";x.fillRect(0,0,W,H);x.globalCompositeOperation="source-over";}
    if(e<90){x.globalAlpha=.55*(1-e/90);x.fillStyle="#fff";x.fillRect(0,0,W,H);}
    if(e>220&&!sl.nz){const p=Math.min(1,(e-220)/160),out=t>sl.t1?Math.max(0,1-(t-sl.t1)/450):1,sc=2.2-1.2*(1-Math.pow(1-p,3));x.globalAlpha=out;
      x.translate(W/2,H*.6);x.rotate(-.08);x.scale(sc,sc);x.font='bold 120px "Pixelify Sans",sans-serif';x.textAlign="center";x.textBaseline="middle";
      x.lineWidth=18;x.strokeStyle="#1a0006";x.strokeText("KO!",0,0);x.fillStyle="#ff2a3a";x.fillText("KO!",0,0);x.lineWidth=0;x.fillStyle="#ffd34a";x.fillText("KO!",-5,-6);}
    x.restore();}};}


// ---------- v1.19 CAMP ACTIVITY SCENES (short animated vignette before the result) ----------
const CFX={
  merit:{bg:"bg_camp_day.webp",tint:"rgba(255,150,60,.18)",cap:"At dawn, everyone gets up to give alms in front of the camp",monks:true,fx:"rice",kneel:true},
  rest:{bg:"bg_river_night.webp",tint:"rgba(20,30,70,.35)",cap:"Camp day off, lounging by the river, no training",fx:"z",row:"idle"},
  class:{bg:"gym",cap:"Sunday class, the yard full of students",students:3,row:"punch",fx:"stars"},
  promo:{bg:"gym",cap:"Live-streaming camp promo online",phone:true,row:"win",fx:"hearts"},
  repair:{bg:"gym",cap:"Repairing the camp together, fresh paint",walk:true,fx:"sparks",planks:true},
  clip:{bg:"gym",cap:"Post training clips on social",camera:true,row:"knee",fx:"flash"},
  spar:{bg:"gym",cap:"In-camp sparring",spar:true,fx:"stars"},
  ladies:{bg:"gym",cap:"Women's Muay Thai fitness class",students:4,row:"guard",fx:"hearts"},
  massage:{bg:"gym",tint:"rgba(80,40,20,.25)",cap:"A Thai masseuse loosens everyone up",masseuse:true,row:"idle",fx:"steam"},
  media:{bg:"gym",cap:"Press filming a feature on Sirichai",camera:true,crew:true,row:"win",fx:"flash"},
  kids:{bg:"gym",cap:"Kids' class, everyone doing the wai khru in unison",students:4,row:"guard",fx:"hearts"},
  stall:{bg:"bg_market.webp",tint:"rgba(255,160,60,.15)",cap:"Khanom khrok stall at the market, smelling up the whole street",students:3,row:"idle",fx:"steam"},
  tourist:{bg:"gym",cap:"Tourists try kicking pads for the first time",students:3,row:"knee",fx:"flash",camera:true},
  trail:{bg:"bg_hill.webp",tint:"rgba(40,90,40,.2)",cap:"Dawn trail run up the mountain",walk:true,fx:"sparks"},
  tape:{bg:"gym",tint:"rgba(10,10,40,.55)",cap:"Old fight-tape night, noting opponent weaknesses",camera:true,row:"idle",fx:"flash"},
  fightnight:{bg:"bg_camp.webp",tint:"rgba(80,20,60,.25)",cap:"Camp fight night, packed ringside",spar:true,fx:"hearts"},
  clinicday:{bg:"bg_hospital.webp",tint:"rgba(40,120,120,.18)",cap:"Recovery day at the physio clinic",masseuse:true,row:"idle",fx:"steam"},
  waikhru:{bg:"bg_temple.webp",tint:"rgba(255,180,80,.2)",cap:"Wai khru ceremony at the shrine",kneel:true,fx:"rice"},
  // v1.82.5: special investments get their own scene too
  master:{bg:"bg_camp_day.webp",tint:"rgba(255,170,70,.22)",cap:"An old-school master teaches in the camp yard",elder:true,row:"knee",fx:"stars"},
  hostshow:{bg:"bg_camp.webp",tint:"rgba(60,20,70,.3)",cap:"Fight night at Sirichai Gym, the yard packed with fans",spar:true,crowd:true,fx:"flash"},
};
function cfxRoster(k){if(G&&typeof UI!=="undefined"&&UI.cfxIds&&UI.cfxIds.length)return UI.cfxIds.map(id=>G.F[id]).filter(Boolean);const all=G?Object.values(G.F).filter(f=>f.camp==="player"):[];
  /* v1.91.148: the injured sit out the active ones and are the ones at the clinic */
  const C=CFX[k]||{},hurt=all.filter(f=>(f.injury||0)>0),fit=all.filter(f=>!((f.injury||0)>0));
  if(k==="clinicday")return hurt.length?hurt:all;
  if((C.walk||C.spar||(C.row&&C.row!=="idle"))&&fit.length)return fit;return all;}
const MONK_PX=["......kkkkk.......", ".....ksssssk......", "....kssssssdk.....", "....ksesssesk.....", "....kssssssdk.....", "....kdssmssdk.....", ".....kddssdk......", "......kkddk.......", ".....kOoookkk.....", "....kOoohoosdk....", "...kOoohoooossk...", "...kOohooooosdk...", "...kOohoookkkkk...", "...kOhoookBBBBBk..", "...kOhooksbbbbbk..", "...kOooooksbbbk...", "...kOooooookkkk...", "...kOoooohoooOk...", "...kOoooohoooOk...", "...kOooohooooOk...", "...kOooohooooOk...", "...kOoohoooooOk...", "...kOoohoooooOk...", "...kOohooooooOk...", "...kOOooooooOOk...", "....kOOOOOOOOk....", "....kdsk..kdsk....", "....kssk..kssk....", "...kkkkk..kkkkk..."];
const MONK_PAL={k:"#3a2014",s:"#d9a27b",d:"#b07a55",e:"#2a1a10",m:"#965040",O:"#c25e10",o:"#e8892a",h:"#f6b45a",b:"#2b2530",B:"#6e6478"};
function drawMonk(x,cx,y,t,i,sc,right){const bob=Math.floor(t/300+i)%2,H=MONK_PX.length,W=MONK_PX[0].length;x.save();x.translate(Math.round(cx),Math.round(y));x.scale(right?sc:-sc,sc);
  MONK_PX.forEach((r,yy)=>{for(let xx=0;xx<W;xx++){const c=MONK_PAL[r[xx]];if(!c)continue;x.fillStyle=c;x.fillRect(xx-W/2,yy-H+(yy<26?-bob:0),1.04,1.04);}});x.restore();}
function drawStudentNpc(x,id,cx,fy,h,row,t,flip){drawFrame(x,sheetFor({id,canon:false}),ROW[row],Math.floor(t/170)%4,cx,fy,h,flip);}
function drawCampFx(x,k,t){const C=CFX[k]||CFX.rest,W=x.canvas._lw||x.canvas.width,H=x.canvas._lh||x.canvas.height;if(x.canvas._ls)x.setTransform(x.canvas._ls,0,0,x.canvas._ls,0,0);x.imageSmoothingEnabled=false;
  const bgn=C.bg==="gym"?gymBg():C.bg;const bg=img(bgn);x.fillStyle="#1a1428";x.fillRect(0,0,W,H);
  const R=cfxRoster(k),nR=Math.max(1,R.length);
  /* v1.91.151 (Man): a camera, not a fixed frame — few people: zoom in on the floor so they stand big; a crowd: pull back a little so everyone fits */
  const Z=nR<=1?1.55:nR===2?1.42:nR===3?1.3:nR===4?1.2:nR===5?1.12:nR<=7?1.05:1,fy=H*(.95-(Z-1)*.14);
  if(bg.complete&&bg.naturalWidth){const s=Math.max(W/bg.naturalWidth,H/bg.naturalHeight)*Z;const w=bg.naturalWidth*s,h=bg.naturalHeight*s,by0=(H-h/Z)/2,ay=fy-by0,by=fy-ay*Z;x.imageSmoothingEnabled=true;x.drawImage(bg,(W-w)/2,Math.min(0,Math.max(H-h,by)),w,h);x.imageSmoothingEnabled=false;}
  if(C.tint){x.fillStyle=C.tint;x.fillRect(0,0,W,H);}
  x.fillStyle="rgba(0,0,0,.28)";x.fillRect(0,H*.78,W,H*.22);
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
  const fh=H*.44*Z/1.12; /* v1.91.150 (Man): everyone the same full size however big the camp is — a big camp stands in rows instead of shrinking */const P=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),w,h);};
  if(C.students)for(let i=0;i<C.students;i++){const sx=W*(.52+i*.08),sy=fy-6+(i%2)*6;drawStudentNpc(x,"stu"+i+k,sx,sy,fh*.78,Math.floor(t/1400+i)%2?C.row:"guard",t+i*90,true);}
  if(C.masseuse)drawStudentNpc(x,"masseuse",W*.72,fy,fh*.9,"idle",t,true);
  if(C.elder){drawStudentNpc(x,"oldmaster",W*.7,fy,fh*.95,Math.floor(t/1300)%2?"knee":"guard",t,true);}
  if(C.crew){drawStudentNpc(x,"crew1",W*.84,fy,fh*.85,"idle",t,true);}
  if(C.monks)for(let i=0;i<3;i++){const mx=-40+((t/22)+i*70)%(W+160);drawMonk(x,mx,fy-fh*.1,t,i,fh*.7/29,true);} // v1.38: monks walk behind, left to right
  /* v1.91.149 (Man: nobody stands somewhere odd): the ones watching stand on the same floor at the sides, a step back — not up on the back wall or the ropes */
  if(C.spar){const ring=k==="fightnight"||k==="hostshow",SX=[.1,.9,.2,.8,.05,.95,.15,.85];R.slice(2,10).forEach((f,i)=>{const sx=SX[i];drawFrame(x,sheetFor(f),ROW.idle,Math.floor(t/260+i)%4,W*sx,ring?H*1.04:fy-H*.06,fh,sx>.5);});} /* at a ring show they watch from the front row, below the apron */
  if(C.spar&&R.length){const a=R[0],b=R[1]||{id:"sparnpc",canon:false};const ph=Math.floor(t/900)%2;
    drawFrame(x,sheetFor(a),ROW[ph?"punch":"guard"],Math.floor(t/150)%4,W*.4,fy,fh,false);drawFrame(x,sheetFor(b),ROW[ph?"guard":"knee"],Math.floor(t/150)%4,W*.6,fy,fh,true);}
  else{const PR=5,nr=Math.ceil(R.length/PR);
    for(let r=nr-1;r>=0;r--){const L=R.slice(r*PR,r*PR+PR),off=r%2?.5:0,ry=fy-r*H*.09;
      L.forEach((f,j)=>{const i=r*PR+j;let cx=W*(.1+(j+.5+off*(L.length<PR?0:-.25))*.8/L.length),row=C.row||"idle";
        if(C.walk){const span=W*.55;cx=W*.1+((t/18+i*span/Math.max(1,R.length))%span);row="walk";}
        if(C.kneel)row="idle";
        drawFrame(x,sheetFor(f),ROW[row],Math.floor(t/(row==="idle"?260:150)+i)%4,cx,C.kneel?ry+fh*.12:ry,C.kneel?fh*.88:fh,false);});}}
  if(C.crowd)for(let i=0;i<16;i++){const cx=(i+.5)*W/16,hop=Math.floor(t/260+i*1.7)%3===0?3:0,cy=H*.9-hop+(i%2)*4;
    P(cx-7,cy,14,H*.12,["#2b2238","#352a44","#241d30"][i%3]);P(cx-5,cy-10,10,10,["#3b2f4a","#2e2539","#43354f"][i%3]);if(hop&&i%4===0)P(cx+6,cy-14,3,10,"#3b2f4a");}
  if(C.planks){P(W*.7,fy-40,46,6,"#8a5a32");P(W*.7,fy-30,46,6,"#a06a3a");P(W*.72,fy-46,4,40,"#5a3a22");P(W*.82,fy-46,4,40,"#5a3a22");}
  if(C.phone){const px=W*.78,py=H*.18;P(px,py,44,74,"#111");P(px+3,py+6,38,58,"#2c5fb3");P(px+5,py+8,34,10,"#e23b4e");x.fillStyle="#fff";x.font="bold 8px sans-serif";x.fillText("LIVE",px+12,py+16);
    for(let i=0;i<3;i++)P(px+6,py+24+i*12,26-i*6,6,"rgba(255,255,255,.6)");}
  if(C.camera){const cx=W*.82,cy=fy-fh*.55;P(cx-4,cy+16,4,fh*.55-14,"#333");P(cx+14,cy+16,4,fh*.55-14,"#333");P(cx-8,cy,32,18,"#1f1f24");P(cx+20,cy+4,10,10,"#4a4a55");P(cx+22,cy+6,6,6,"#9fd6ff");
    if(Math.floor(t/400)%2){P(cx-4,cy+3,4,4,"#e23b4e");}}
  // particles
  const n=14;for(let i=0;i<n;i++){const ph=((t/1000)+i/n)%1,sx=(i*97%W),bx=W*(.15+((i*37)%60)/100);
    if(C.fx==="z"){x.globalAlpha=1-ph;x.fillStyle="#cfe2ff";x.font=`bold ${10+ph*8}px "Pixelify Sans",sans-serif`;x.fillText("z",bx+ph*12,fy-fh-ph*40);x.globalAlpha=1;}
    if(C.fx==="hearts"){x.globalAlpha=1-ph;P(sx,H*.7-ph*H*.6,4,3,"#ff6a8a");P(sx-2,H*.7-ph*H*.6+2,8,3,"#ff6a8a");P(sx,H*.7-ph*H*.6+5,4,2,"#ff6a8a");x.globalAlpha=1;}
    if(C.fx==="sparks"&&i<8){const a=i*.8+t/300;x.globalAlpha=1-ph;P(W*.74+Math.cos(a)*ph*24,fy-46+Math.sin(a)*ph*18,2,2,"#ffd34a");x.globalAlpha=1;}
    if(C.fx==="stars"&&i<6&&Math.floor(t/450+i)%3===0){P(W*(.45+((i*13)%20)/100),fy-fh*.6+((i*29)%30),3,3,"#fff6a0");}
    if(C.fx==="steam"){x.globalAlpha=.5*(1-ph);P(bx,fy-fh*.4-ph*50,3,3,"#fff");x.globalAlpha=1;}
    if(C.fx==="rice"&&i<6){const mx=W+40-((t/22))%(W+160);if(mx<W*.6&&mx>W*.1){x.globalAlpha=1-ph;P(mx-10+i*3,fy-fh*.55+ph*20,2,2,"#fff");x.globalAlpha=1;}}}
  if(C.fx==="flash"&&Math.floor(t/700)%4===0){x.fillStyle="rgba(255,255,255,.35)";x.fillRect(0,0,W,H);}
}
/* v1.91.514 (Man: "sprites in the camp-activity scene look odd and blurry"): the scene drew 128-px sprite frames into a 320×180 canvas with
   nearest-neighbour shrinking, then the page blew it up pixelated — jagged, mushy bodies. It now draws at the screen's real resolution (logical size unchanged)
   and the sprites shrink smoothly */
function mountCampFx(){document.querySelectorAll("canvas[data-campfx]").forEach(cv=>{if(!cv._ls){const lw=cv.width,lh=cv.height,r=Math.max(1,cv.getBoundingClientRect().width||lw)/lw,S=Math.min(4,Math.max(2,Math.ceil(r*(window.devicePixelRatio||1))));cv._lw=lw;cv._lh=lh;cv._ls=S;cv.width=lw*S;cv.height=lh*S;cv.style.imageRendering="auto";}const x=cv.getContext("2d");const k=cv.dataset.campfx;const t0=performance.now();
  LOOPS.add(t=>{if(!cv.isConnected)return;drawCampFx(x,k,t-t0+400);});});}
// ===== v1.86: camp beauty contest scenes =====
const NAI_LOOK={kind:"manager",gender:"m",hairStyle:"crop",hair:"#8e939c",skin:"#b97d55",eyes:"#3a2a24",outfit:"polo",outfitColor:"#c4a57a",pantsColor:"#b0926a",stache:"#5d6068",epaulet:"#e0b41b"};
const AIDE_LOOK={kind:"manager",gender:"m",hairStyle:"crop",hair:"#2b2530",skin:"#d9a27b",eyes:"#3a2a24",outfit:"tee",outfitColor:"#f2f2f2",pantsColor:"#1f1f24",glasses:"glasses"};
const AIDE2_LOOK={...AIDE_LOOK,gender:"f",hairStyle:"bob",hair:"#3a2a24",skin:"#eec1a0",glasses:"none",outfitColor:"#f4f1ea",pantsColor:"#2c3a5a"};
const CT_SPOT_ART={gate:[30,154],bags:[136,140],tree:[240,124],ring:[230,140],vehicle:[236,172],track:[110,176],clean:[80,150]}; // v1.92: the same walk on the sprite camp
const CT_SPOT={gate:[34,152],bags:[134,128],tree:[176,118],ring:[214,136],vehicle:[262,174],track:[110,176],clean:[70,160]};
const CT_STEP=2600,CT_WALK=1000,CT_START=700;
function ctChib(ctx,S,look,key,x,y,sc,flip,dy){const c=chibiCache(look,key+(dy||0),{dy:dy||0});ctx.save();ctx.imageSmoothingEnabled=false;
  if(flip){ctx.translate((x+24*sc)*S,0);ctx.scale(-1,1);ctx.drawImage(c,0,y*S,24*S*sc,32*S*sc);}else ctx.drawImage(c,x*S,y*S,24*S*sc,32*S*sc);ctx.restore();}
function ctBubble(ctx,S,x,y,txt,hi){ctx.save();ctx.font=`700 ${8*S}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;const w=ctx.measureText(txt).width/S+10,W=ctx.canvas.width/S;
  const bx=Math.max(2,Math.min(W-w-2,x-w/2)),by=y-16;ctx.fillStyle="#1b1230";ctx.fillRect((bx-1)*S,(by-1)*S,(w+2)*S,14*S);ctx.fillStyle=hi?"#ffe58a":"#ffffff";ctx.fillRect(bx*S,by*S,w*S,12*S);
  ctx.fillRect((x-2)*S,(by+12)*S,4*S,3*S);ctx.fillStyle="#1b1230";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(txt,(bx+w/2)*S,(by+6.5)*S);ctx.restore();}
function ctVerdict(v){return v>=10?"A perfect 10!!":v>=8?"Very good!":v>=6?"Not bad":v>=4?"Passable":"Hmm…";}
/* the chief walks the real camp (with the player's own decorations), stopping at each judged area */
function drawContestWalk(ctx,G,t,R){drawCamp(ctx,G,t);const S=2,A=R.areas;let x=-20,y=160,flip=false,moving=true,say=null,hi=false;
  const pts=A.map(a=>(ctx.canvas.__caOn?CT_SPOT_ART:CT_SPOT)[a.k]||[160,160]);
  if(t<CT_START){x=-20+(t/CT_START)*(pts[0][0]+20)*.4;y=pts[0][1];}
  else{const i=Math.min(A.length,Math.floor((t-CT_START)/CT_STEP)),ph=(t-CT_START)-i*CT_STEP;
    if(i>=A.length){x=150;y=158;moving=false;say=`Total ${R.total}/70 · Results at the district office!`;hi=true;}
    else{const from=i?pts[i-1]:[-20*.6+pts[0][0]*.4,pts[0][1]],to=pts[i],k=Math.min(1,ph/CT_WALK);x=from[0]+(to[0]-from[0])*k;y=from[1]+(to[1]-from[1])*k;flip=to[0]<from[0];moving=k<1;
      if(!moving){const a=A[i];say=`${a.n} ${a.score}/10 ${ctVerdict(a.score)}`;hi=a.score>=10||a.match;
        if(a.match&&Math.floor(t/180)%2){const c=COLOR_HEX[R.color]||"#fff";for(let s=0;s<6;s++){const ang=s*1.05+t/400;ctx.fillStyle=c;ctx.fillRect((to[0]+12+Math.cos(ang)*14)*S,(to[1]-6+Math.sin(ang)*10)*S,2*S,2*S);}}}}}
  const bob=moving?Math.floor(t/130)%2:Math.floor(t/520)%2;
  // aide trails a step behind, clipboard in hand
  ctChib(ctx,S,AIDE_LOOK,"aide",x-16*(flip?-1:1),y+2,.8,flip,bob);ctx.fillStyle="#8a5a32";ctx.fillRect((x-16*(flip?-1:1)+14)*S,(y+16)*S,5*S,7*S);ctx.fillStyle="#f4f1ea";ctx.fillRect((x-16*(flip?-1:1)+15)*S,(y+17)*S,3*S,5*S);
  ctChib(ctx,S,NAI_LOOK,"nai",x,y,.95,flip,bob);
  if(say)ctBubble(ctx,S,x+11,y-2,say,hi);}
/* results night at the district office: stage, chief and aides, managers of every camp below; fireworks if we win */
function drawContestAward(ctx,G,t,R){const S=2,P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x)*S,Math.round(y)*S,Math.round(w)*S,Math.round(h)*S);};ctx.imageSmoothingEnabled=false;
  ["#140f2a","#1d1538","#291c48","#3a2456","#4a2b5e"].forEach((c,i)=>P(0,i*22,320,22,c));for(let i=0;i<30;i++){const sx=(i*53)%320,sy=(i*29)%90;if((Math.floor(t/500)+i)%4)P(sx,sy,1,1,"#efe6ff");}
  P(0,110,320,70,"#3a2b3a");for(let i=0;i<40;i++)P((i*37)%320,112+(i*13)%66,2,1,"#47364a");
  // district office building + stage
  P(40,14,240,74,"#d9cdb4");P(40,14,240,4,"#b8ab92");for(let i=0;i<6;i++)P(56+i*38,56,18,22,"#6f6a7a");P(150,6,20,9,"#c8283c");
  P(64,20,192,22,"#a8202f");P(64,20,192,2,"#f2c14e");P(64,40,192,2,"#f2c14e");
  ctx.save();ctx.font=`700 ${9*S}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;ctx.fillStyle="#ffe58a";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(`Camp Beauty Contest, Year ${R.season} · District Office`,160*S,31*S);ctx.restore();
  P(56,96,208,16,"#6a4a32");P(56,96,208,3,"#8a6a4a");for(let i=0;i<13;i++)P(58+i*16,100,8,12,i%2?"#c8283c":"#f2f2f2");
  for(let i=0;i<24;i++){const on=(Math.floor(t/350)+i)%3;P(50+i*9.5,47+Math.sin(i/2)*2,2,2,["#ffd36b","#ff7b8a","#8ad7ff"][on]);}
  const bob=k=>Math.floor(t/520+k)%2;
  ctChib(ctx,S,AIDE_LOOK,"aideA",112,68,.9,false,bob(1));ctChib(ctx,S,AIDE2_LOOK,"aideB",188,68,.9,true,bob(2));ctChib(ctx,S,NAI_LOOK,"naiA",148,64,1.05,false,bob(0));
  // trophy table
  P(206,84,22,12,"#5a3a22");P(212,74,10,10,"#f2c14e");P(214,70,6,4,"#f2c14e");P(215,84,4,2,"#d9a520");
  // crowd of camp managers (ours wears the player's look)
  const field=R.field,phase=t<1600?0:t<4200?1:t<6800?2:3,win=R.rank===1;
  const crowd=[];for(let i=0;i<9;i++){const r=mulberry32(900+i);crowd.push({x:22+i*32+(i%2)*6,y:136+(i%2)*10,look:{kind:"manager",gender:r()<.5?"m":"f",hairStyle:["crop","bob","pony","long"][Math.floor(r()*4)],hair:["#2b2530","#5a3a2a","#a0663a","#c9ced8"][Math.floor(r()*4)],skin:["#f6d7c3","#eec1a0","#d9a27b","#b97d55"][Math.floor(r()*4)],eyes:"#3a2a24",outfit:["tee","polo","suit","hoodie"][Math.floor(r()*4)],outfitColor:["#c8283c","#2c5fb3","#2f8a4f","#e0a91b","#6a3fa0","#f2f2f2"][Math.floor(r()*6)],pantsColor:"#1f1f24"}});}
  const meI=4;crowd.forEach((c,i)=>{const me=i===meI,jump=phase===3&&(me?win:!win&&i%3===0)?(Math.floor(t/180+i)%2?-4:0):0;
    ctChib(ctx,S,me&&G.avatar?{...G.avatar}:c.look,"crowd"+i+(me?"me":""),c.x,c.y+jump,.9,i>meI,bob(i));});
  {const c=crowd[meI];P(c.x+8,c.y-10,6,4,"#ffe58a");P(c.x+10,c.y-6,2,3,"#ffe58a");}
  const nm=k=>field[k]?`${field[k].name} (${field[k].score})`:"";
  const line=phase===0?"Here are this year's Camp Beauty Contest results!":phase===1?`3rd place … ${nm(2)}`:phase===2?`2nd place … ${nm(1)}`:`Winner … ${nm(0)}!!`;
  ctBubble(ctx,S,160,60,line,phase===3);
  if(phase===3&&win){// fireworks
    for(let b=0;b<5;b++){const per=1150,tt=(t-6800+b*230)%per,cyc=Math.floor((t-6800+b*230)/per),rr=mulberry32(b*97+cyc*13),cx=30+rr()*260,cy=14+rr()*50,col=["#ffd36b","#ff7b8a","#8ad7ff","#9dff8a","#f2a0ff"][(b+cyc)%5];
      if(tt<300){P(cx,cy+60-tt/5,1,3,"#fff3c4");}else{const k=(tt-300)/(per-300);ctx.globalAlpha=Math.max(0,1-k);for(let s=0;s<12;s++){const a=s/12*Math.PI*2;P(cx+Math.cos(a)*k*26,cy+Math.sin(a)*k*20+k*k*8,2,2,col);}ctx.globalAlpha=1;}}
    for(let i=0;i<24;i++){const ph=((t/1600)+i/24)%1;P((i*41+Math.sin(t/300+i)*6)%320,ph*180,2,3,["#ffd36b","#ff7b8a","#8ad7ff","#9dff8a"][i%4]);}}}
/* v1.89.24: Loy Krathong night — the five girls float their krathongs off the pier, lanterns rise; then the player makes a wish */
const LW_TL=n=>{const k0=1400,gap=650;return {k0,gap,stand:k0+n*gap+900,cheer:k0+n*gap+2200,end:k0+n*gap+3000};};
function drawLoyWish(ctx,t,ids,tf){const S=2,W=320,H=180,P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x*S),Math.round(y*S),Math.max(1,Math.round(w*S)),Math.max(1,Math.round(h*S)));};
  const n=ids.length,T=LW_TL(n),bg=img("bg_loy_night.webp");
  ctx.imageSmoothingEnabled=true;if(bg.complete&&bg.naturalWidth)ctx.drawImage(bg,0,0,W*S,H*S);else P(0,0,W,H,"#1a1640");ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha=Math.max(0,.55-t/2600);P(0,0,W,H,"#05040f");ctx.globalAlpha=1;
  // sky lanterns drifting up
  for(let i=0;i<16;i++){const ph=((t/11000)+i/16)%1,x=(i*41+Math.sin(t/1400+i)*5)%W,y=150-ph*165;ctx.globalAlpha=.22*(1-ph);P(x-3,y-3,8,9,"#ffb347");ctx.globalAlpha=.9*(1-ph*.6);P(x,y,3,4,"#ffcf6b");P(x+1,y+3,1,1,"#fff3c4");ctx.globalAlpha=1;}
  // the krathongs (drawn before the pier so they sit out on the water)
  const pos=i=>W*(.12+(n>1?i*.76/(n-1):.38));
  ids.forEach((id,i)=>{const sp=T.k0+i*T.gap+250;if(t<sp)return;const d=t-sp,x0=pos(i)+10,slide=Math.min(1,d/700),drift=Math.max(0,d-700)/1000;
    const y=140-slide*8-Math.min(26,drift*5),x=x0+slide*8+drift*6+Math.sin(drift*1.6+i)*2,sc=2.1*Math.max(.5,1-drift*.09);
    const w=12*sc,h=3*sc,fl=Math.floor(t/110+i)%2;
    ctx.globalAlpha=.18;P(x-1,y+h,2,8*sc,"#ffcf6b");{const g=ctx.createRadialGradient(x*S,(y-5*sc)*S,0,x*S,(y-5*sc)*S,9*sc*S);g.addColorStop(0,"rgba(255,190,90,.45)");g.addColorStop(1,"rgba(255,160,60,0)");ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect((x-9*sc)*S,(y-14*sc)*S,18*sc*S,18*sc*S);}ctx.globalAlpha=1;
    P(x-w/2,y,w,h,"#2f8f4a");P(x-w/2+1,y+h-1,w-2,1,"#1d6a36");
    for(let k=-1;k<=1;k++)P(x+k*4*sc-1.5*sc,y-3*sc+Math.abs(k)*sc,3*sc,3*sc,k?"#f06aa0":"#ff8fbd");
    P(x-.5,y-6*sc,1,3*sc,"#f4ead2");P(x-.5,y-7*sc-fl,1,1+fl,"#ffd36b");});
  // the wooden pier
  P(0,146,W,34,"#4a2e1c");P(0,146,W,2,"#7a4e30");for(let i=0;i<6;i++)P(0,152+i*5,W,1,"rgba(0,0,0,.22)");for(let i=0;i<9;i++)P(i*38+10,148,3,32,"rgba(0,0,0,.15)");
  // the girls: walk-in done, each kneels in turn, sets her krathong down, stands; all cheer at the end
  ids.forEach((id,i)=>{const sh=img(id+"_loykrathong_sheet.webp"),x=pos(i),h=H*.44,kA=T.k0+i*T.gap,kneel=t>=kA&&t<T.stand;
    let row="idle",foot=H*.97;if(kneel){row="guard";foot+=h*.08;}if(t>=T.cheer)row="win";
    drawFrame(ctx,sh,ROW[row],Math.floor(t/(row==="idle"?280:row==="win"?200:400))%4,x*S,foot*S,h*S,false,tf>=0?Math.max(0,1-tf/500):1);
    if(t>=T.cheer&&Math.floor((t-T.cheer)/400)%2===0)P(x+6,foot-h-6+((i%2)*2),3,3,"#ff8fbd");});
  // v1.89.25: after the wish — the manager's own krathong floats away under fireworks
  if(tf>=0){const k=Math.min(1,tf/3600),x=W*.5+k*16+Math.sin(tf/500)*2,y=166-k*52,u=Math.max(.9,2.2-k*1.3),fl=Math.floor(tf/110)%2;
    {const g=ctx.createRadialGradient(x*S,(y-9*u)*S,0,x*S,(y-9*u)*S,16*u*S);g.addColorStop(0,"rgba(255,205,110,.55)");g.addColorStop(1,"rgba(255,160,60,0)");ctx.fillStyle=g;ctx.fillRect((x-16*u)*S,(y-25*u)*S,32*u*S,32*u*S);}
    ctx.globalAlpha=.3;P(x-1*u,y+2*u,2*u,12*u,"#ffcf6b");P(x-3*u,y+4*u,6*u,1*u,"#ffcf6b");ctx.globalAlpha=1;
    P(x-8*u,y,16*u,2*u,"#1d6a36");P(x-7*u,y-1*u,14*u,1*u,"#2f8f4a");for(let i=-3;i<=3;i++)P(x+i*2*u-.5*u,y-2*u-(Math.abs(i)%2)*u,1*u,2*u,"#3fae5c");
    for(const [dx,dy,c] of [[-5,-3,"#f06aa0"],[4,-3,"#f06aa0"],[-3,-5,"#ff8fbd"],[2,-5,"#ff8fbd"],[-1,-6,"#ffc0dc"]])P(x+dx*u,y+dy*u,2.4*u,3*u,c);
    P(x-.6*u,y-5*u,1.2*u,1.2*u,"#ffd36b");P(x-.5*u,y-10*u,1*u,4*u,"#f4ead2");P(x+2.4*u,y-11*u,.5*u,5*u,"#8a5a32");P(x-2.9*u,y-11*u,.5*u,5*u,"#8a5a32");
    P(x-.6*u,y-12*u-fl*u*.5,1.2*u,2*u,"#ffd36b");P(x-.3*u,y-12.6*u-fl*u*.5,.6*u,1*u,"#fff3c4");
    const FW=[[200,.24,.2,"#ff8fbd"],[650,.74,.15,"#ffd36b"],[1100,.46,.09,"#7cc0ff"],[1550,.16,.13,"#8fe3a8"],[2000,.82,.22,"#e39bff"],[2450,.56,.16,"#ffd36b"],[2900,.32,.1,"#ff8fbd"],[3300,.68,.08,"#7cc0ff"]];
    ctx.save();ctx.globalCompositeOperation="lighter";
    for(const [st,fx,fy,c] of FW){const d=tf-st;if(d<0||d>1400)continue;const cx=W*fx,cy=H*fy;
      if(d<260){P(cx-.5,cy+(1-d/260)*60,2,5,"#fff3c4");continue;}const e=(d-260)/1140,r=10+e*44;
      if(e<.2){ctx.globalAlpha=(.2-e)*3;const g=ctx.createRadialGradient(cx*S,cy*S,0,cx*S,cy*S,30*S);g.addColorStop(0,"rgba(255,245,210,1)");g.addColorStop(1,"rgba(255,245,210,0)");ctx.fillStyle=g;ctx.fillRect((cx-30)*S,(cy-30)*S,60*S,60*S);}
      ctx.globalAlpha=Math.max(0,1-e*e);
      for(let i=0;i<24;i++){const a=i/24*Math.PI*2,px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r+e*e*12;P(px-1.5,py-1.5,3,3,c);P(cx+Math.cos(a)*r*.82-1,cy+Math.sin(a)*r*.82+e*e*10-1,2,2,c);if(i%2)P(cx+Math.cos(a)*r*.55,cy+Math.sin(a)*r*.55+e*e*7,2,2,"#fff3c4");}}
    ctx.restore();ctx.globalAlpha=1;}
  ctx.globalAlpha=.25;P(0,0,W,8,"#000");P(0,H-8,W,8,"#000");ctx.globalAlpha=1;}
function mountLoyWish(){document.querySelectorAll("canvas[data-loywish]").forEach(cv=>{const x=cv.getContext("2d"),ids=(cv.dataset.loywish||"").split(",").filter(Boolean);
  LOOPS.add(t=>{if(!cv.isConnected)return;let tt=t-(UI.lwT0||t);if(UI.lwSkip)tt+=60000;x.clearRect(0,0,cv.width,cv.height);drawLoyWish(x,tt,ids,UI.lwF0?t-UI.lwF0:-1);});});}
/* v1.91.82 winner popup: the referee raises the winner's hand under a spotlight */
function honorRival(h){const fs=G&&G.F||{},win=fs[h.id];if(!win)return null;
  if(h.oppId&&h.oppId!==h.id&&fs[h.oppId])return fs[h.oppId];
  if(h.opp){const byName=Object.values(fs).find(f=>f.id!==h.id&&f.name===h.opp&&f.div===h.div);if(byName)return byName;}
  const ranked=G.rank&&G.rank[h.div]&&Object.entries(G.rank[h.div]).filter(([id])=>id!==h.id&&fs[id]).sort((a,b)=>(b[1].pts||0)-(a[1].pts||0));
  if(ranked&&ranked.length)return fs[ranked[0][0]];
  return Object.values(fs).filter(f=>f.id!==h.id&&f.div===h.div&&f.camp!=="free"&&f.camp!=="quest").sort((a,b)=>Math.abs(ovr(a.a)-ovr(win.a))-Math.abs(ovr(b.a)-ovr(win.a)))[0]||null;}
function mountWinPop(){document.querySelectorAll("canvas[data-winpop]").forEach(cv=>{if(cv._wp)return;cv._wp=1;const x=cv.getContext("2d");x.imageSmoothingEnabled=false;
  const m=UI.modal,h=m&&m.h,f=h&&G.F[h.id];if(!f)return;const rival=honorRival(h),bgk=h.kind==="rgbelt"&&BGIMG["rgring_"+h.venue]?"rgring_"+h.venue:h.kind==="dm"?"dm":(BGIMG.ring?"ring":"hall"),bg=img(BGIMG[bgk]||BGIMG.hall);const T0=performance.now();
  LOOPS.add(t=>{if(!cv.isConnected)return;const e=t-T0,W=cv.width,H=cv.height,up=e>=2000,foot=H*.985,sh2=H*.79,wx=W*.28,ox=W*.72;x.clearRect(0,0,W,H);
    if(bg.complete&&bg.naturalWidth){const r=Math.max(W/bg.naturalWidth,H/bg.naturalHeight),bw=bg.naturalWidth*r,bh=bg.naturalHeight*r;x.drawImage(bg,(W-bw)/2,(H-bh)/2,bw,bh);}
    x.fillStyle="rgba(8,4,14,.55)";x.fillRect(0,0,W,H);
    for(const [cx,bright] of [[wx,up?.65:.4],[ox,up?.22:.4]]){const sp=x.createRadialGradient(cx,foot-sh2*.5,8,cx,foot-sh2*.5,H*.54);sp.addColorStop(0,`rgba(255,240,190,${bright})`);sp.addColorStop(1,"rgba(255,240,190,0)");x.fillStyle=sp;x.fillRect(0,0,W,H);}
    const pfxOk=typeof pfxCalm==="function"&&!pfxCalm();
    /* pixelfx fireworks over the ring once the winner is called (Man 17 Dec) */
    if(up&&pfxOk)for(const [j,fx,fy] of [[0,.62,.3],[1,.82,.22],[2,.45,.18]]){const ms=(e-2050-j*650)%2900;if(e-2050-j*650>=0)pfxDraw(x,"firework-burst",W*fx,H*fy,ms,1.1);}
    if(rival)drawFrame(x,sheetFor(rival),up?ROW.idle:ROW.guard,Math.floor(e/270)%4,ox,foot,sh2,true,up?.8:1);
    if(up&&e<2340){x.fillStyle=`rgba(255,255,255,${(2340-e)/340*.42})`;x.fillRect(0,0,W,H);}
    drawFrame(x,sheetFor(f),up?ROW.win:ROW.idle,Math.floor(e/(up?180:260))%4,wx,foot,sh2);
    if(up&&pfxOk){pfxDraw(x,"confetti",wx,foot-sh2*.35,e-2000,2.2);if(e>5400)pfxDraw(x,"confetti",wx,foot-sh2*.35,(e-5400)%3600,2.2);}
    else if(up)for(let i=0;i<32;i++){const ph=((e-2000)/2600+i/32)%1,px=(i*97)%W,py=ph*H;x.fillStyle=["#ffd45a","#ff6b6b","#8fd3ff","#c785e6","#9dffb0"][i%5];x.fillRect(px+Math.sin(e/300+i)*12,py,5,9);}});});}
function mountContest(){document.querySelectorAll("canvas[data-contest]").forEach(cv=>{const x=cv.getContext("2d"),k=cv.dataset.contest;
  LOOPS.add(t=>{if(!cv.isConnected||!G)return;const R=(G.contests||{})[G.season||1];if(!R)return;let tt=t-(UI.ctT0||t);if(UI.ctSkip)tt+=60000;x.clearRect(0,0,cv.width,cv.height);
    if(k==="walk")drawContestWalk(x,G,tt,R);else drawContestAward(x,G,tt,R);});});}

// ===== v1.87: gacha machine popup — tap the machine, a capsule rolls out, its colour is the card's real rarity =====
const GB={box:"n",st:null,ps:[]};
const GB_RC={N:{c:"#9aa3b5",cap:["#e8ecf4","#9aa3b5"],pw:.35},R:{c:"#4a9be0",cap:["#7cc0ff","#2f6fc0"],pw:.6},SR:{c:"#c46be0",cap:["#e39bff","#8a3bb0"],pw:.85},SSR:{c:"#f2c94c",cap:["#ffe27a","#c98a12"],pw:1}};
const GB_SKIN={n:{body:"#c8323c",dark:"#a8263a",hi:"#e65564",base:"#5a2030",base2:"#7a3040",sign:"#c8323c",sign2:"#9e1f2c",lant:["#ff6b7a","#ffe27a","#8fe3a8","#7cc0ff","#e39bff"],pile:["#ff6b7a","#7cc0ff","#e39bff","#ffe27a","#8fe3a8","#e8ecf4","#ffa95a"]},
  four:{body:"#3a3f8f",dark:"#2a2d6b",hi:"#6a72d8",base:"#241d4a",base2:"#3a2f6e",sign:"#f3c04a",sign2:"#a8741a",lant:["#ff7fb0","#ff6a4a","#6aa8ff","#4fd6a0","#ffd36a"],pile:["#ff7fb0","#ff6a4a","#6aa8ff","#4fd6a0","#ffe27a","#e8ecf4","#e39bff"]}, /* v1.91.569: the four regions — one flag colour each */
  xmas:{body:"#c8323c",dark:"#9e1f2c",hi:"#e65564",base:"#1d4a30",base2:"#2b6342",sign:"#2f9e5b",sign2:"#1d6b3d",lant:["#ff4d5e","#4ade80","#ffd36a","#ff4d5e","#7cc0ff","#4ade80"],pile:["#ff4d5e","#4ade80","#ffd36a","#e8ecf4","#ff4d5e","#2f9e5b","#ffe27a"]},
  loy:{body:"#2f9e5b",dark:"#217a45",hi:"#55c47e",base:"#1d4a30",base2:"#2b6342",sign:"#e8669a",sign2:"#b8406e",lant:["#ffd36a","#ffb347","#ffe9a0","#ffd36a","#ffc46b"],pile:["#ffe27a","#e39bff","#8fe3a8","#ffb3cf","#e8ecf4","#7cc0ff"]}};
function gbTimeline(r){const wob={N:450,R:650,SR:1000,SSR:1500}[r],T={crank:900,drop:1550,zoom:1850};T.open=T.zoom+wob;T.cut=r==="SSR"?T.open+200:0;T.card=r==="SSR"?T.open+2500:T.open+260;return T;}
const GBP=(()=>{const P=[];let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<26;i++){let x,y;do{x=-24+rnd()*48;y=-6+rnd()*30}while(x*x+y*y>23*23);P.push({x,y,i,ph:rnd()*6});}return P.sort((a,b)=>a.y-b.y);})();
function gbDraw(X){
  const R=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const disc=(cx,cy,r,c)=>{X.fillStyle=c;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+r*.8));X.fillRect(Math.round(cx-w),Math.round(cy+y),w*2+1,1);}};
  const ell=(cx,cy,rx,ry,c,part)=>{X.fillStyle=c;for(let y=-ry;y<=ry;y++){if(part==="top"&&y>0)continue;if(part==="bot"&&y<=0)continue;const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.6))));X.fillRect(Math.round(cx-w),Math.round(cy+y),w*2+1,1);}};
  const cap=(cx,cy,r,top,bot,o={})=>{const sq=o.sq||0,gap=o.gap||0,seam=o.seam||0,rx=r*(1+sq),ry=r*(1-sq);
    ell(cx,cy-gap,rx+1,ry+1,"#140c22","top");ell(cx,cy+gap,rx+1,ry+1,"#140c22","bot");ell(cx,cy-gap,rx,ry,top,"top");ell(cx,cy+gap,rx,ry,"#f4f1f8","bot");
    if(r>=4){ell(cx+rx*.25,cy-gap-ry*.15,rx*.55,ry*.55,"rgba(255,255,255,.18)","top");R(cx-rx*.55,cy-gap-ry*.6,Math.max(1,r/5),Math.max(1,r/5),"rgba(255,255,255,.85)");ell(cx+rx*.1,cy+gap+ry*.45,rx*.8,ry*.4,"rgba(60,40,90,.18)","bot");}
    R(cx-rx,cy-gap,rx*2+1,1,bot);if(seam>0){X.globalAlpha=Math.min(1,seam);R(cx-rx-1,cy-1,rx*2+3,2+Math.round(seam*2),"#fffbe8");X.globalAlpha=1;}};
  const rays=(x,y,n,len,rot,col,a)=>{X.save();X.globalAlpha=Math.max(0,a);X.fillStyle=col;for(let i=0;i<n;i++){const q=rot+i*Math.PI*2/n;X.beginPath();X.moveTo(x,y);X.lineTo(x+Math.cos(q-.09)*len,y+Math.sin(q-.09)*len);X.lineTo(x+Math.cos(q+.09)*len,y+Math.sin(q+.09)*len);X.closePath();X.fill();}X.restore();};
  const machine=(K,t,ang,sx,alpha,jig)=>{X.save();X.globalAlpha=alpha;X.translate(Math.round(sx),0);const cx=90;
    ell(cx,214,48,6,"rgba(0,0,0,.45)");for(let i=0;i<22;i++){const w=6+i*1.75;R(cx-w,40+i,w*2,1,i%5===0?"#ffe08a":"#d9a23a");}
    R(cx-46,62,92,3,"#7a4a12");R(cx-1,30,3,10,"#ffd36a");R(cx-3,28,7,3,"#ffd36a");
    R(cx-46,56,3,6,"#ffd36a");R(cx-49,53,4,4,"#ffd36a");R(cx-50,50,3,4,"#ffd36a");R(cx+43,56,3,6,"#ffd36a");R(cx+45,53,4,4,"#ffd36a");R(cx+47,50,3,4,"#ffd36a");
    R(cx-12,47,24,9,K.sign2);R(cx-11,48,22,7,K.sign);
    if(GB.box==="xmas"){/* a wreath with a red bow on the sign, snow on the roof */disc(cx,51,4,"#1d6b3d");disc(cx,51,2,K.sign);R(cx-1,48,1,1,"#ff4d5e");R(cx+2,52,1,1,"#ff4d5e");R(cx-3,53,1,1,"#ffd36a");R(cx-2,55,5,2,"#ff4d5e");
      for(let i=0;i<22;i+=1){const w=6+i*1.75;if(i%3===0||i<3)R(cx-w,40+i-1,w*2,1,"#f4f8ff");}R(cx-46,61,92,2,"#f4f8ff");for(let x=-44;x<44;x+=7)R(cx+x,63,2,1+((x+44)%3),"#f4f8ff");}
    else if(GB.box==="four"){/* four flags on the sign, one per region */["#e86fa0","#d23246","#2f62c8","#1f9a7a"].forEach((c,i)=>{const x=cx-9+i*5;R(x,49,1,6,"#5a3a10");R(x+1,49,3,3,c);});}
    else     if(GB.box==="loy"){/* lotus kratong on the sign */R(cx-5,51,10,3,"#2f9e5b");R(cx-4,49,2,3,"#ffb3cf");R(cx-1,48,2,4,"#ffd0e2");R(cx+2,49,2,3,"#ffb3cf");R(cx,46,1,2,"#ffe27a");}
    else{R(cx-7,50,2,2,"#ffe08a");R(cx-1,50,2,2,"#ffe08a");R(cx+5,50,2,2,"#ffe08a");}
    const dy=96;disc(cx,dy,31,"#140c22");disc(cx,dy,30,"rgba(170,215,255,.20)");
    for(const p of GBP){const j=jig?Math.sin(t/40+p.ph)*1.2:0;cap(cx+p.x+j*.6,dy+p.y+j,4,K.pile[p.i%K.pile.length],"#140c22");}
    disc(cx,dy,30,"rgba(200,235,255,.10)");R(cx-20,dy-24,6,2,"rgba(255,255,255,.75)");R(cx-24,dy-21,3,6,"rgba(255,255,255,.55)");R(cx+16,dy+12,3,3,"rgba(255,255,255,.35)");
    R(cx-30,124,60,8,"#140c22");R(cx-29,125,58,6,"#e0aa3e");R(cx-29,125,58,2,"#ffe08a");
    R(cx-33,132,66,72,"#140c22");R(cx-32,133,64,70,K.body);R(cx+14,133,18,70,K.dark);R(cx-32,133,64,3,K.hi);R(cx-32,140,64,2,"#ffd36a");R(cx-32,196,64,2,"#ffd36a");
    for(let y=146;y<192;y+=8){R(cx-29,y,3,3,"#ffd36a");R(cx+26,y,3,3,"#ffd36a");}
    R(cx-8,143,16,7,"#140c22");R(cx-7,144,14,5,"#e0aa3e");R(cx-1,145,3,3,"#140c22");
    const kx=cx,ky=163;disc(kx,ky,10,"#140c22");disc(kx,ky,9,"#e0aa3e");disc(kx-1,ky-1,6,"#ffd36a");disc(kx,ky,3,"#8a5a14");
    const hx=kx+Math.cos(ang)*11,hy=ky+Math.sin(ang)*11;for(let i=0;i<=10;i++)R(kx+(hx-kx)*i/10-1,ky+(hy-ky)*i/10-1,3,3,"#5a3a10");disc(hx,hy,3,"#140c22");disc(hx,hy,2,"#fff3c4");
    R(cx-14,178,28,16,"#140c22");R(cx-12,180,24,12,"#05030a");R(cx-12,180,24,3,"#2a1f3a");
    R(cx-37,204,74,8,"#140c22");R(cx-36,205,72,6,K.base);R(cx-36,205,72,2,K.base2);X.restore();};
  const lanterns=(K,t)=>{for(let x=0;x<=180;x+=2)R(x,8+Math.sin(x/180*Math.PI)*7,2,1,"#3a2d52");
    for(let i=0;i<10;i++){const x=9+i*18,y=10+Math.sin(x/180*Math.PI)*7,on=((Math.floor(t/350)+i)%3)!==0,c=K.lant[i%K.lant.length];R(x-3,y,7,7,"#140c22");R(x-2,y+1,5,5,on?c:"#4a3d60");if(on){X.globalAlpha=.25;disc(x+.5,y+3.5,7,c);X.globalAlpha=1;}}};
  const burst=(x,y,n,cols,sp,star)=>{for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(.4+Math.random())*sp;GB.ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.4,life:40+Math.random()*40,c:cols[i%cols.length],star:star&&Math.random()<.35});}};
  const parts=()=>{for(const p of GB.ps){p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.985;p.life--;}GB.ps=GB.ps.filter(p=>p.life>0);
    for(const p of GB.ps){X.globalAlpha=Math.min(1,p.life/25);if(p.star){R(p.x-2,p.y,5,1,p.c);R(p.x,p.y-2,1,5,p.c);}else R(p.x,p.y,2,2,p.c);}X.globalAlpha=1;};
  return {R,disc,cap,rays,machine,lanterns,burst,parts};}
function mountGbox(){document.querySelectorAll("canvas[data-gbox]").forEach(cv=>{const X=cv.getContext("2d"),D=gbDraw(X),K=GB_SKIN[GB.box]||GB_SKIN.n,CY=148;
  const stage=cv.closest(".gbstage");
  const snow=GB.box==="xmas"?Array.from({length:34},(_,i)=>({x:(i*53)%180,y:(i*97)%240,v:.18+((i*37)%10)/40,w:((i*13)%7)/7*6.28})):null;
  LOOPS.add(now=>{if(!cv.isConnected)return;const s=GB.st;X.clearRect(0,0,180,240);
    if(snow)for(const f of snow){f.y+=f.v;if(f.y>240){f.y=-2;f.x=(f.x+61)%180;}X.fillStyle="rgba(244,248,255,.85)";X.fillRect(Math.round(f.x+Math.sin(now/900+f.w)*3),Math.round(f.y),f.v>.3?2:1,f.v>.3?2:1);}
    D.lanterns(K,now);
    if(!s){const wig=-Math.PI/2+Math.max(0,Math.sin(now/260))*Math.max(0,Math.sin(now/1300))*.5;D.machine(K,now,wig,0,1,false);D.parts();return;}
    const t=now-s.t0,T=s.T,rc=GB_RC[s.r],clamp=(v)=>Math.max(0,Math.min(1,v)),ease=p=>1-Math.pow(1-p,3),once=(k,fn)=>{if(!s.fired[k]){s.fired[k]=1;fn();}};
    const pc=clamp(t/T.crank),ang=-Math.PI/2+ease(pc)*Math.PI*4;for(let q=1;q<=8;q++)if(pc>=q/8)once("c"+q,()=>AU.gsfx("click"));
    const zp=clamp((t-T.drop)/(T.zoom-T.drop));D.machine(K,now,ang,t<T.crank?Math.sin(t/25)*.8:0,1-zp*.75,t<T.crank);
    if(stage)stage.classList.toggle("dim",t>=T.drop);
    const wp=clamp((t-T.zoom)/(T.open-T.zoom)),up=!s.upg||wp>.62,cp=up?rc.cap:GB_RC.SR.cap,gc=up?rc.c:GB_RC.SR.c;
    if(s.upg&&wp>.62)once("upg",()=>{AU.gsfx("upg");D.burst(90,CY,30,["#fff3c4","#ffe27a","#ffffff"],1.4,true);gbFlash(stage,"#ffe9a0",.7);});
    if(t>=T.crank&&t<T.open){let x,y,r;
      if(t<T.drop){const p=(t-T.crank)/(T.drop-T.crank);once("drop",()=>AU.gsfx("drop"));x=90+p*6;r=5+p*2;const b=p<.45?p/.45:p<.8?(p-.45)/.35:(p-.8)/.2,amp=p<.45?16:p<.8?7:2;y=198+p*24-Math.sin(b*Math.PI)*amp;
        if(p>.45)once("b1",()=>AU.gsfx("bounce"));if(p>.8)once("b2",()=>AU.gsfx("bounce"));}
      else if(t<T.zoom){const p=ease(zp);x=96-6*p;y=222+(CY-222)*p;r=7+p*15;}
      else{const n={N:2,R:3,SR:4,SSR:6}[s.r],ph=Math.sin(wp*n*Math.PI*2),amp=(1+wp*3)*(s.r==="SSR"?1.6:1);x=90+ph*amp;y=CY-Math.abs(ph)*amp*.6;r=22;
        const k=Math.floor(wp*n*2);once("w"+k,()=>AU.gsfx("rattle",Math.min(4,k/2)));
        if(s.r!=="N"||wp>.3)D.rays(x,y,s.r==="SSR"?14:s.r==="SR"?10:7,60+wp*80,now/900,gc,(.1+wp*.28)*(up?rc.pw:GB_RC.SR.pw));
        if(stage)stage.classList.toggle("shake",s.r==="SSR"&&wp>.5&&!(RM&&RM.matches));}
      if(t>=T.zoom){X.globalAlpha=.35;D.disc(x,y,r+6,gc);X.globalAlpha=1;}
      D.cap(x,y,Math.round(r),cp[0],cp[1],{sq:t>=T.zoom?Math.sin(wp*40)*.05*wp:0,seam:t>=T.zoom?wp*1.2:0});
      if(t>=T.zoom&&(s.r==="SR"||s.r==="SSR")&&Math.random()<.35)D.burst(x+(Math.random()-.5)*40,y+(Math.random()-.5)*40,1,[gc,"#ffffff"],.4,true);}
    if(t>=T.open){once("open",()=>{if(stage)stage.classList.remove("shake");AU.gsfx("pop",s.r);D.burst(90,CY,{N:24,R:40,SR:70,SSR:120}[s.r],[rc.c,rc.cap[0],"#ffffff"],s.r==="SSR"?2.4:1.8,s.r!=="N");gbFlash(stage,s.r==="SR"?"#f1d2ff":"#fff",{N:.35,R:.55,SR:.8,SSR:.95}[s.r]);});
      const p=clamp((t-T.open)/500);if(p<1){X.globalAlpha=1-p;D.cap(90,CY,22,cp[0],cp[1],{gap:ease(p)*46});X.globalAlpha=1;}
      D.rays(90,CY,16,190,now/1400,rc.c,(.35-(t-T.open)/3000)*rc.pw);}
    D.parts();
    if(T.cut&&t>=T.cut&&t<T.card)once("cut",()=>{gbCutin(stage,s);AU.gsfx("fanfare");setTimeout(()=>AU.gsfx("shimmer"),900);});
    if(t>=T.card)once("card",()=>{s.shown=true;gbReveal(stage,s,true);if(s.r!=="N")D.burst(90,130,s.r==="SSR"?40:20,[rc.c,"#ffffff"],1.2,true);});});});}
function gbFlash(stage,c,o){const f=stage&&stage.querySelector(".gbflash");if(!f)return;f.style.background=c;f.style.setProperty("--fo",o);f.classList.remove("go");void f.offsetWidth;f.classList.add("go");}
function gbCutin(stage,s){const el=stage&&stage.querySelector(".gbcut");if(!el)return;el.innerHTML=gbCutHTML(s);el.classList.add("on");const h=stage.querySelector(".gbhint");if(h)h.style.display="none";}
function gbReveal(stage,s,anim){if(!stage)return;const c=stage.querySelector(".gbcut");if(c)c.classList.remove("on");stage.classList.remove("shake");const h=stage.querySelector(".gbhint");if(h)h.style.display="none";
  const r=stage.querySelector(".gbrev");if(!r)return;r.innerHTML=gbRevealHTML(s);r.className="gbrev on"+(anim?"":" still");
  if(anim){const n=CARD_R[s.r].s;for(let i=0;i<n;i++)setTimeout(()=>AU.gsfx("star",i),450+i*140);}}

/* v1.91.68 (prototype, Man 19 พ.ย.): the manager's layered anime portrait — built from the pixel look and tinted in a canvas.
   Layers (bottom → top): body with the chosen hair style (hats come with their own hair) → clothes → expression patch → [tint skin, clothes, pants, eyes] → hair/hat (tinted) → glasses.
   Art lives in a/mgr/ (Magnific variants of one base per gender, cut with SAM masks — see work/mgr/build.py). */
const MGRP=(()=>{const W=640,H=960,IM={},MK={},CACHE={},WAIT={};const SKIN0={m:[227,179,155],f:[230,182,162]};
  const EXPR=["normal","smile","sad","serious","surprised","flustered"];
  const hex=h=>{h=String(h||"#888").replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");const n=parseInt(h,16)||0;return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];};
  const im=n=>{if(!IM[n]){const i=new Image();i.decoding="async";i.src=ASSET+"mgr/"+n;IM[n]=i;}return IM[n];};
  const ok=i=>i&&i.complete&&i.naturalWidth>0;
  const maskOf=n=>{if(MK[n])return MK[n];const i=im(n);if(!ok(i))return null;const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.drawImage(i,0,0,W,H);const d=x.getImageData(0,0,W,H).data,a=new Uint8Array(W*H);for(let p=0;p<W*H;p++)a[p]=d[p*4];return MK[n]=a;};
  const tint=(C,k,o,j,sp=1.6,cap=1)=>{for(let c=0;c<3;c++){const v=k<=1?C[c]*k:C[c]+(1-C[c])*Math.min(cap,(k-1)*sp);o[j+c]=v*255;}};
  function parts(L){const g=L.gender==="f"?"f":"m",hat=L.hat==="cap"||L.hat==="bucket"?L.hat:null,hs=hat||(["crop","bob","pony","buns","long"].includes(L.hairStyle)?L.hairStyle:(g==="f"?"bob":"crop")),o=["tee","polo","suit","hoodie","thai"].includes(L.outfit)?L.outfit:"tee",gl=L.glasses==="glasses"||L.glasses==="sun"?L.glasses:null,kt=L.hat==="krathong";return {g,hat,hs,o,gl,kt};}
  /* v1.91.117 (Man): Loy Krathong gold reward — Thai silk shirt (own cut, long sleeves) and a krathong worn on the head over any hairstyle */
  const cutOf=P=>P.o==="thai"?`${P.g}_thai_cut.png`:`${P.g}_tee_cut.png`;
  const KT={m:[318,115,1],f:[319,137,1.1]};
  function files(L,e){const P=parts(L),g=P.g;const f=[`${g}_${P.hs}.webp`,`${g}_${P.hs}_hair.webp`,`${g}_cloth_${P.o}.webp`,`${g}_cloth_${P.o}_m.png`,`${g}_skin.png`,`${g}_eyes.png`,`${g}_pants.png`];
    if(e&&e!=="normal")f.push(`${g}_face_${e}.webp`);if(P.gl)f.push(`${g}_gl_${P.gl}.webp`);if(P.hat)f.push(`${g}_${P.hs}_hat.png`);if(P.o!=="tee")f.push(cutOf(P));if(P.kt)f.push("krathong.webp");return f;}
  function lref(d,m,lo){let s=0,n=0;for(let p=0;p<W*H;p+=3)if(m[p]>150){const j=p*4,l=(.299*d[j]+.587*d[j+1]+.114*d[j+2])/255;if(l>lo){s+=l;n++;}}return n?s/n:.6;}
  function compose(L,e){const P=parts(L),g=P.g,F=n=>im(n);
    const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:true});
    x.drawImage(F(`${g}_${P.hs}.webp`),0,0,W,H);if(P.o!=="tee"){x.globalCompositeOperation="destination-out";x.drawImage(F(cutOf(P)),0,0,W,H);x.globalCompositeOperation="source-over";}x.drawImage(F(`${g}_cloth_${P.o}.webp`),0,0,W,H);if(e&&e!=="normal")x.drawImage(F(`${g}_face_${e}.webp`),0,0,W,H);
    const id=x.getImageData(0,0,W,H),d=id.data,sk=maskOf(`${g}_skin.png`),cm=maskOf(`${g}_cloth_${P.o}_m.png`),pm=maskOf(`${g}_pants.png`),em=maskOf(`${g}_eyes.png`);
    const S0=SKIN0[g],S1=hex(L.skin||"#eec1a0").map(v=>v*255),rr=S1.map((v,i)=>v/S0[i]),CC=hex(L.outfitColor||"#f2f2f2"),CP=hex(L.pantsColor||"#1f1f24"),CE=hex(L.eyes||"#3a2a24");
    const lc=lref(d,cm,.15),lp=lref(d,pm,.05),o=[0,0,0];
    for(let p=0;p<W*H;p++){const j=p*4;if(!d[j+3])continue;const r=d[j],gg=d[j+1],b=d[j+2],mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),sat=mx?(mx-mn)/mx:0,l=(.299*r+.587*gg+.114*b)/255;
      const we=em[p]/255;
      if(sk[p]>8&&we<.5){const w=sk[p]/255*Math.min(1,sat*6);if(w>0){d[j]=r+(Math.min(255,r*rr[0])-r)*w;d[j+1]=gg+(Math.min(255,gg*rr[1])-gg)*w;d[j+2]=b+(Math.min(255,b*rr[2])-b)*w;}}
      if(cm[p]>8){const w=cm[p]/255;tint(CC,l/lc,o,0);d[j]=r+(o[0]-r)*w;d[j+1]=gg+(o[1]-gg)*w;d[j+2]=b+(o[2]-b)*w;continue;}
      if(pm[p]>8){const w=pm[p]/255;tint(CP,l/lp,o,0);d[j]=r+(o[0]-r)*w;d[j+1]=gg+(o[1]-gg)*w;d[j+2]=b+(o[2]-b)*w;continue;}
      if(we>.3&&sat>.12&&l<.62){const w=we*.9;tint(CE,l/.36,o,0);d[j]=r+(o[0]-r)*w;d[j+1]=gg+(o[1]-gg)*w;d[j+2]=b+(o[2]-b)*w;}}
    x.putImageData(id,0,0);
    // hair (and the hat that comes with it), dyed on its own layer, then laid on top
    const h=document.createElement("canvas");h.width=W;h.height=H;const y=h.getContext("2d",{willReadFrequently:true});y.drawImage(F(`${g}_${P.hs}_hair.webp`),0,0,W,H);
    const hd=y.getImageData(0,0,W,H),q=hd.data,hm=P.hat?maskOf(`${g}_${P.hs}_hat.png`):null,CH=hex(L.hair||"#2b2530"),CT=hex(L.hatColor||L.outfitColor||"#c8283c");
    let s=0,n=0,s2=0,n2=0;for(let p=0;p<W*H;p+=2){const j=p*4;if(q[j+3]<150)continue;const l=(.299*q[j]+.587*q[j+1]+.114*q[j+2])/255;if(l<.2)continue;if(hm&&hm[p]>128){s2+=l;n2++;}else{s+=l;n++;}}
    const lh=n?s/n:.6,lt=n2?s2/n2:.7;
    for(let p=0;p<W*H;p++){const j=p*4;if(!q[j+3])continue;const l=(.299*q[j]+.587*q[j+1]+.114*q[j+2])/255,isHat=hm&&hm[p]>128;if(isHat)tint(CT,l/lt,o,0);else tint(CH,l/lh,o,0,.9,.55);q[j]=o[0];q[j+1]=o[1];q[j+2]=o[2];}
    y.putImageData(hd,0,0);x.drawImage(h,0,0);
    if(P.gl)x.drawImage(F(`${g}_gl_${P.gl}.webp`),0,0,W,H);
    if(P.kt){const K=F("krathong.webp"),[kx,ky,ks]=KT[g];if(ok(K)){const w=K.naturalWidth*ks,h=K.naturalHeight*ks;x.drawImage(K,kx-w/2,ky-112*ks,w,h);}}
    return c;}
  const key=(L,e)=>JSON.stringify([L.gender,L.hairStyle,L.hair,L.skin,L.eyes,L.outfit,L.outfitColor,L.pantsColor,L.hat,L.hatColor,L.glasses,e||"normal"]);
  /* returns a data: URL, or "" while the art loads (then calls back once it is ready) */
  function url(L,e,cb){if(!L||typeof document==="undefined")return "";e=EXPR.includes(e)?e:"normal";const k=key(L,e);if(CACHE[k])return CACHE[k];
    const fs=files(L,e),miss=fs.map(im).filter(i=>!ok(i));
    if(miss.length){if(cb&&!WAIT[k]){WAIT[k]=1;let left=miss.length;const one=()=>{if(--left<=0){WAIT[k]=0;cb();}};miss.forEach(i=>{i.addEventListener("load",one,{once:true});i.addEventListener("error",one,{once:true});});}return "";}
    try{const c=compose(L,e);CACHE[k]=c.toDataURL("image/webp",.9);const ks=Object.keys(CACHE);if(ks.length>40)delete CACHE[ks[0]];return CACHE[k];}catch(err){return "";}}
  /* v1.91.68 (Man): fetch every layer of a gender in the background, so the editor and scenes never wait */
  function warm(L){const g=(L&&L.gender)==="f"?"f":"m";const f=[`${g}_skin.png`,`${g}_eyes.png`,`${g}_pants.png`,`${g}_tee_cut.png`,`${g}_cap_hat.png`,`${g}_bucket_hat.png`];
    ["crop","bob","pony","buns","long","cap","bucket"].forEach(h=>f.push(`${g}_${h}.webp`,`${g}_${h}_hair.webp`));["tee","polo","suit","hoodie"].forEach(o=>f.push(`${g}_cloth_${o}.webp`,`${g}_cloth_${o}_m.png`));
    EXPR.slice(1).forEach(e=>f.push(`${g}_face_${e}.webp`));["glasses","sun"].forEach(k=>f.push(`${g}_gl_${k}.webp`));f.forEach(im);}
  return {url,EXPR,parts,warm};})();
