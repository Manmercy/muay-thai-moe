/* ================= v1.91.587 (Man, 29 Dec): Nang Tani changes clothes =================
   Her Christmas dress used to put itself on for the festival and vanish after it. Every outfit she has been given now stays hers: "change" on her shrine page, one tap wears it,
   everywhere — her face, the dream bouts, chasing ghosts off, and the talks at the shrine. Not chosen yet = as before (the Christmas dress during Christmas).
   A new festival only adds a line here (n, own, pic, face, sheet, say) and its three pictures. */
const TANI_FITS={
 base:{n:"Everyday",own:()=>true,pic:"npc_tani_smile",face:"npc_tani_face",sheet:"tani_sheet.webp",say:"This one is the most comfortable. I've worn it since before there was electricity."},
 xmas:{n:"Christmas",own:S=>!!S.xg,pic:"npc_tani_xmas",face:"npc_tani_xmas_face",sheet:"tani_xmas_sheet.webp",say:"This fluffy stuff tickles my neck …but it is warm. I'm not taking it off."}};
const taniOwn=()=>{const S=typeof G!=="undefined"&&G&&G.gh;return S?Object.keys(TANI_FITS).filter(k=>TANI_FITS[k].own(S)):["base"];};
function taniFit(){const S=typeof G!=="undefined"&&G&&G.gh;if(!S)return "base";if(S.fit&&TANI_FITS[S.fit]&&TANI_FITS[S.fit].own(S))return S.fit;return S.xg&&typeof xmasOn==="function"&&xmasOn()?"xmas":"base";}
const taniFace=()=>`${ASSET}${TANI_FITS[taniFit()].face}.webp`;
/* only in the talks marked tf (ghost.js): the story keeps the faces it was written with */
let TANI_TF=0;const taniImg=v=>TANI_TF&&/^tani_(smile|neutral|shy|angry|angry_smile|scary)$/.test(v)&&taniFit()!=="base"?TANI_FITS[taniFit()].pic.slice(4):v;
{const _p=playScene;window.playScene=playScene=function(steps,done,opts){TANI_TF=opts&&opts.tf?1:0;return _p.apply(this,arguments);};}
const taniFitBtn=sh=>taniOwn().length<2?sh:`<div class="gnfb">${sh}<button class="btn sm" data-act="tfopen">Outfits</button></div>`;
UPG_MODAL.tanifit=()=>{const k0=taniFit();return `<h2>Nang Tani's outfits</h2><div class="tfl">${taniOwn().map(k=>{const F=TANI_FITS[k],on=k===k0;return `<button class="tfc${on?" on":""}" data-act="tfwear" data-v="${k}" aria-pressed="${on}"><i class="tfp k-${k}"><img src="${ASSET}${F.pic}.webp" alt=""></i><b>${F.n}</b><small>${on?"Wearing":"Tap to wear"}</small></button>`;}).join("")}</div><p class="tfs">“${TANI_FITS[k0].say}”</p>
  <div class="mfoot"><button class="btn" data-act="ghshrine">Back</button></div>`;};
Object.assign(ACT,{tfopen:()=>{UI.modal={type:"tanifit"};AU.sfx("ui");render();},
 tfwear:d=>{const S=G&&G.gh;if(!S||!TANI_FITS[d.v]||!TANI_FITS[d.v].own(S)||taniFit()===d.v)return;S.fit=d.v;AU.sfx("gift");save();render();}});
