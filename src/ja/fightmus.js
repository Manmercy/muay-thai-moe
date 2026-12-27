/* ================= v1.91.561 (Man, 27 Dec 2026): "look at the music during bouts too — bouts outside the normal calendar could be another genre: the helmet gang one style, roosters and bulls another; it should feel varied and fun" =================
   The calendar keeps its sarama (pi java, klong khaek, ching), now with four verses instead of one that went round. Everything else gets a band of its own, all played by code:
   helmet gang = sam-cha with a motorbike · roosters = a hopping farmyard reel · bulls = the gongs and pi of the southern bull ring · underground = dark machine beat · Vector's lab = cold arpeggio ·
   title bouts = sarama with big drums and brass · Death Match = metal · duels with other camps = funk · the four regions = phin, salo, pi and gongs, ranat · Christmas and Loy Krathong their own.
   The tempo and the heat still follow the bout exactly as before (each band has its own lowest and highest speed). */
const FMU={u:null,k:"sarama",n:0,g:null,c:null};
/* who is in the other corner decides the band */
function fmKit(U){const b=U.b||{},o=(U.F&&U.F.B&&U.F.B.f)||(typeof G!=="undefined"&&G&&G.F[b.b])||{},sp=String(o.sprite||o.id||""),g=o.grp;
  if(g==="gang"||b.tier==="raid")return "gang";if(g==="rooster")return "rooster";if(g==="ghost")return "sneak";if(g==="bull"||b.tier==="beast")return "bull";
  if(b.tier==="evloy")return "sneak";if(b.tier==="evxmas"||b.xev)return "xmas";if((b.dm||b.tier==="dm")&&!(G.dm&&G.dm.belt))return "metal";/* a belt bracket runs on the same code but is a title night */
  if(sp.startsWith("nl_")||(/naka/.test(b.bg||"")&&!b.lad))return "naka";if(o.lab||b.tier==="lab"||/vector_lab/.test(b.bg||""))return "lab";
  if(g==="pvp"||b.tier==="mpduel"||b.lad)return "funk";
  const r=b.region&&(b.region.r||b.region.dest);if(r&&FM_RG[r])return FM_RG[r];
  return typeof BIGFIGHT==="function"&&BIGFIGHT(b)?"big":"sarama";}
const FM_RG={n:"north",north:"north",i:"isan",isan:"isan",ne:"isan",s:"south",south:"south",c:"centre",central:"centre",centre:"centre"};
const FM_CH={Am:[45,60,64,69],F:[41,60,65,69],G:[43,59,62,67],Em:[40,59,64,67],C:[48,60,64,67],D:[50,62,66,69],Dm:[50,62,65,69],E:[40,59,64,68],Bb:[46,58,62,65]};
const fmIn=(a,x)=>a.includes(x);
/* n = eighths since the bell, e = which one of the bar's eight, b = bar, t = when, h = how long an eighth is, H = heat 0–3, D = where to play */
const FM={
  /* the calendar: four verses over the same drums, a roll into every new one */
  sarama:{r:[104,170],v:1,f(n,e,b,t,h,H,D){}},
  big:{r:[104,164],v:0.72,f(n,e,b,t,h,H,D){const c=FM_CH[["Am","Am","F","G","Am","Em","F","E"][b%8]];if(e===0){SV.pad(D,t,c.slice(1),.05,h*7.6);SV.o(D,t,"triangle",scHz(c[0]),.34,.006,h*6);SV.kick(D,t,.5);SV.tum(D,t,.4);}
    if(e===4||e===6&&H>1)SV.tum(D,t,.3);if(b%4===0&&e===0||b%4===3&&(e===4||e===6||e===7))[12,19,24].forEach(k=>SV.o(D,t,"sawtooth",scHz(c[0]+k),.05,.012,e?h*.8:h*2.4));if(b%8===7&&e>3)for(let i=0;i<2;i++)SV.tum(D,t+i*h/2,.14+e*.03);}},
  /* sam-cha: four on the floor, one two — cha cha cha, a cheap organ on top, and somebody's exhaust */
  gang:{r:[122,146],v:0.8,f(n,e,b,t,h,H,D){const c=FM_CH[["Am","Am","F","G","Am","C","G","Am"][b%8]],L=[69,0,72,74,76,0,76,74,72,0,74,72,69,0,0,0,69,0,72,74,77,0,76,74,74,0,71,74,79,0,0,0,81,0,79,76,79,0,76,74,76,0,79,76,72,0,74,76,74,0,71,74,79,77,76,74,72,71,0,74,69,0,0,0],m=L[n%64];
    if(e%2===0){SV.kick(D,t,.52);SV.wood(D,t,.1,1);}if(e===4||e===5||e===6){SV.clap(D,t,.2);SV.tum(D,t,.2);}if(e===2||e===7)SV.ting(D,t,.2,e>5);if(e%2)SV.shk(D,t,.07);
    if(fmIn([0,3,4,6],e)){SV.o(D,t,"sawtooth",scHz(c[0]-(e===3?5:0)),.17,.004,h*.85);SV.o(D,t,"sine",scHz(c[0]),.3,.004,h*.9);}
    if(e===1||e===3||e===5)c.slice(1).forEach(k=>SV.o(D,t,"square",scHz(k),.026,.004,h*.5));
    if(m){SV.o(D,t,"square",scHz(m),.075,.004,h*(L[(n+1)%64]?.9:1.7));SV.o(D,t,"square",scHz(m)*1.007,.05,.004,h*.9);if(H>1)SV.o(D,t,"triangle",scHz(m+12),.05,.004,h*.8);}
    if(b%8===0&&e===0||b%8===4&&e===0){[0,.34].forEach((d,i)=>{const o=SV.o(D,t+d,"sawtooth",58+i*14,.13,.05,.42,172+i*40);});SV.n(D,t,"bandpass",240,1.4,.12,.8,620,.1);}if(b%8===3&&e>4||b%8===7&&e===7)[79,83].forEach(k=>SV.o(D,t,"square",scHz(k),.05,.004,h*.55));}},
  /* a reel for a yard full of hens: oom-pah, a plucked tune that trips over itself, clucks */
  rooster:{r:[136,170],v:1.05,f(n,e,b,t,h,H,D){const c=FM_CH[["G","D","G","D","C","G","D","G"][b%8]],L=[71,74,76,74,71,0,67,0,69,71,74,71,69,0,66,0,71,74,76,79,76,74,71,74,69,0,71,69,66,0,69,0,79,0,79,76,79,0,76,72,74,0,74,71,74,0,71,67,69,71,74,76,78,76,74,72,71,0,69,0,67,0,0,0],m=L[n%64];
    if(e===0||e===4){SV.bas(D,t,c[0]-(e?5:0),.36,h*1.5);SV.kick(D,t,.26);}if(e===2||e===6)c.slice(1).forEach(k=>SV.piz(D,t,k,.09));if(e%2)SV.wood(D,t,.1+(e===7?.05:0),e===7);if(H>0&&e%2===0)SV.shk(D,t+h/2,.06);if(H>1&&(e===2||e===6))SV.clap(D,t,.14);
    if(m){SV.piz(D,t,m,.3);SV.mal(D,t,m+12,.1);if(e===0&&b%2)SV.piz(D,t-.045,m-2,.14);}
    const ck=(d,f)=>{SV.o(D,t+d,"square",f,.055,.004,.05,f*1.55);SV.n(D,t+d,"bandpass",2400,3,.06,.03);};if(b%2===1&&e===5){ck(0,620);ck(h*.5,660);ck(h,900);}if(b%4===1&&e===2)ck(0,700);
    if(b%8===7&&e===4)[[0,640,.1],[.13,760,.1],[.26,980,.3]].forEach(([d,f,l])=>{SV.o(D,t+d,"sawtooth",f,.06,.02,l,f*(l>.2?.72:1.1));SV.o(D,t+d,"square",f*1.01,.03,.02,l,f*(l>.2?.72:1.1));});}},
  /* the bull ring of the south: two gongs, thap drums, a pi that never sits still, hooves */
  bull:{r:[104,136],v:0.66,f(n,e,b,t,h,H,D){const L=[76,0,79,76,74,0,71,0,74,71,69,0,71,0,0,0,76,0,79,81,83,0,81,79,76,79,76,74,76,0,0,0,69,0,71,74,76,74,71,69,71,0,69,67,64,0,67,0,69,71,74,0,76,0,79,76,74,71,69,71,69,0,0,0],m=L[n%64],gong=(f,v)=>[1,2.02,2.98,4.1].forEach((k,i)=>SV.o(D,t,"sine",f*k,v/(1+i*1.7),.004,1.1/(1+i*.6)));
    if(e===0)gong(147,.24);if(e===4)gong(196,.18);if(e===2||e===6)gong(e===2?196:147,.09);if(fmIn([0,3,4],e))SV.tum(D,t,e?.24:.42);if(fmIn([1,2,5,6,7],e))SV.ting(D,t,.2+(e>4?.06:0),e%3===0);if(H>1&&e%2)SV.ting(D,t+h/2,.14,1);if(e%2===0)SV.chap(D,t,.1);
    if(e===0||e===4){SV.kick(D,t,.6);SV.kick(D,t+h*.45,.3);SV.n(D,t,"lowpass",300,.8,.2,.12);}if(e===0||e===6)SV.o(D,t,"triangle",scHz(e?35:40),.32,.006,h*2.2);
    if(m){const l=h*(L[(n+1)%64]?1:2.2);if(!AU.samp("p"+m,t,{peak:1.05,dur:l,bus:D}))SV.reed(D,t,m,.13,l);}if(b%8===7&&e===5){SV.n(D,t,"bandpass",420,1.2,.34,.3,180,.05);SV.n(D,t+h*1.2,"bandpass",380,1.2,.3,.3,160,.05);}}},
  /* under the city: a machine that keeps walking at you, and one bent pi */
  naka:{r:[128,156],v:0.76,f(n,e,b,t,h,H,D){const R=[40,40,40,41,40,40,43,41][b%8],L=[76,0,0,79,0,0,76,0,0,0,0,0,0,0,0,0,76,0,0,79,0,81,0,79,0,0,0,0,0,0,0,0,83,0,0,81,0,0,79,0,76,0,0,0,0,0,0,0,79,0,76,0,74,0,76,0,0,0,0,0,0,0,0,0],m=L[n%64];
    if(e%2===0)SV.kick(D,t,.62);if(e===2||e===6){SV.n(D,t,"bandpass",1900,.8,.34,.13);SV.clap(D,t,.16);}[0,.5].forEach((d,i)=>{const T=t+d*h;SV.o(D,T,"sawtooth",scHz(R),i||e%2?.11:.17,.003,h*.4);SV.o(D,T,"square",scHz(R-12),.1,.003,h*.42);SV.shk(D,T,i?.09:.045);});
    if(b%2===1&&e===6)[R+24,R+25].forEach(k=>SV.o(D,t,"sawtooth",scHz(k),.035,.05,h*2,scHz(k-1)));if(m){if(!AU.samp("p"+m,t,{peak:.95,dur:h*2.6,bus:D}))SV.reed(D,t,m,.12,h*2.4);SV.o(D,t,"square",scHz(m-12),.03,.01,h*2);}
    if(H>1&&fmIn([3,5,7],e))SV.tum(D,t,.3);if(b%8===7&&e>3)[0,.5].forEach(d=>SV.tum(D,t+d*h,.16+e*.03));}},
  /* Vector: everything on the grid, nothing out of place */
  lab:{r:[122,148],v:0.88,f(n,e,b,t,h,H,D){const c=[[50,62,69,72,76],[46,62,65,69,74],[53,60,65,69,72],[48,62,64,67,74]][(b>>1)%4];[0,1].forEach(i=>{const k=(n*2+i)%16,p=[1,3,4,2,3,1,4,2,3,4,1,3,2,4,3,1][k];SV.o(D,t+i*h/2,"square",scHz(c[p]+12),k%4?.034:.055,.002,.11);if(H>1||i===0)SV.o(D,t+i*h/2,"sine",scHz(c[p]+24),.03,.002,.16);SV.shk(D,t+i*h/2,i?.05:.09);});
    if(e===0||e===3||e===6)SV.o(D,t,"sine",scHz(c[0]-12),.42,.004,h*1.9);if(e===0||e===4)SV.kick(D,t,.5);if(e===2||e===6)SV.n(D,t,"highpass",3200,.7,.16,.07);if(b%2===0&&e===0)SV.pad(D,t,c.slice(1,4),.035,h*15);if(b%4===3&&e===4)[0,.5,1,1.5].forEach((d,i)=>SV.bell(D,t+d*h,84+i*3,.03));if(H>0&&e===5)SV.wood(D,t,.12,1);}},
  metal:{r:[148,178],v:0.62,f(n,e,b,t,h,H,D){const R=[40,40,43,41,40,40,45,47][b%8],L=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,76,0,79,0,81,0,83,81,79,76,79,0,76,0,0,0],m=b%8>3?L[n%32]:0;if(fmIn(b%2?[0,1,3,4,5,7]:[0,1,2,4,6,7],e))[0,7,12].forEach((k,i)=>{SV.o(D,t,"sawtooth",scHz(R+k),.085,.003,h*(e===0||e===4?1:.5));if(!i)SV.o(D,t,"square",scHz(R),.07,.003,h*.5);});
    SV.kick(D,t,e%2?.4:.58);if(H>0)SV.kick(D,t+h/2,.36);if(e===2||e===6){SV.n(D,t,"bandpass",1700,.7,.44,.15);SV.tum(D,t,.3);}SV.shk(D,t,.08);if(b%4===0&&e===0)SV.n(D,t,"highpass",4200,.5,.2,.9);if(m)if(!AU.samp("p"+m,t,{peak:1,dur:h*1.7,bus:D}))SV.reed(D,t,m,.13,h*1.7);if(b%4===3&&e>3)[0,.5].forEach(d=>SV.tum(D,t+d*h,.3));}},
  /* two camps showing off to each other */
  funk:{r:[108,128],v:0.9,f(n,e,b,t,h,H,D){const c=[[45,60,64,67],[45,60,64,67],[50,60,65,69],[43,59,65,69]][b%4],B=[[0,0],[0,.5],[12,1.5],[0,3],[10,4],[7,5],[12,5.5],[0,7]],L=[0,0,76,79,81,0,79,0,76,0,74,72,0,0,0,0,0,0,74,77,81,0,84,81,79,0,77,74,71,0,74,0],m=L[n%32];B.forEach(([k,p])=>{if(Math.floor(p)===e){const T=t+(p-e)*h;SV.o(D,T,"triangle",scHz(c[0]+k-12),.42,.003,h*.7);SV.o(D,T,"sawtooth",scHz(c[0]+k),.06,.002,h*.25);}});
    if(e===0||e===3||e===5&&b%2)SV.kick(D,t,.5);if(e===2||e===6){SV.clap(D,t,.26);SV.n(D,t,"bandpass",2100,.8,.16,.09);}SV.shk(D,t,.08);SV.shk(D,t+h/2,.045);if(e===1||e===4)c.slice(1).forEach(k=>SV.ep(D,t+(e===4?h/2:0),k+12,.055,.28));if(m){SV.mal(D,t,m,.22);if(H>1)SV.mal(D,t,m+12,.09);}if(H>0&&fmIn([3,7],e))SV.ting(D,t+h/2,.16,1);}},
  /* the four regions */
  isan:{r:[122,152],v:0.8,f(n,e,b,t,h,H,D){const L=[69,72,74,72,69,67,69,0,72,74,76,74,72,69,72,0,76,79,81,79,76,74,76,72,74,72,69,67,69,0,69,0,81,0,81,79,76,79,76,74,76,0,76,74,72,74,72,69,67,69,72,74,76,74,72,69,67,72,69,67,69,0,0,0],m=L[n%64];if(e%2===0)SV.kick(D,t,e%4?.26:.44);if(e%2)SV.ching(D,t,.09);if(fmIn([0,3,6],e))SV.tum(D,t,.34);if(fmIn([2,5,7],e))SV.ting(D,t,.2,e===7);if(e===0||e===4)SV.bas(D,t,e?40:45,.36,h*2);
    /* khaen: a held fifth that breathes on the off beat */if(e%2)[57,64,69].forEach(k=>{SV.o(D,t,"square",scHz(k),.017,.02,h*.9);SV.o(D,t,"sawtooth",scHz(k)*1.003,.012,.02,h*.9);});if(m){SV.plk(D,t,m,.3,.34);if(H>0&&m)SV.plk(D,t+h/2,m,.16,.2);}}},
  north:{r:[98,126],v:0.76,f(n,e,b,t,h,H,D){const L=[72,0,74,76,79,0,76,0,74,0,72,69,72,0,0,0,69,0,72,74,76,0,74,72,69,0,67,69,72,0,0,0,79,0,81,79,76,0,79,0,76,74,72,0,74,0,0,0,72,74,76,79,76,0,74,72,69,72,67,69,72,0,0,0],m=L[n%64],c=FM_CH[["C","C","Am","C","Em","G","Am","C"][b%8]];if(e===0||e===3||e===6)SV.tum(D,t,e?.2:.36);if(e===4)SV.ting(D,t,.2);if(e===0)SV.ching(D,t,.14);if(e===4)SV.chap(D,t,.1);if(H>1&&e%2)SV.ting(D,t,.14,1);if(e===0&&b%2===0)SV.bell(D,t,43,.14);if(e===0||e===4)SV.bas(D,t,c[0]-(e?5:0),.28,h*2.4);
    c.slice(1).forEach((k,i)=>{if(e===i*2+1)SV.plk(D,t,k,.1,.5);});if(m){const l=h*(L[(n+1)%64]?1:2.3);SV.flu(D,t,m,.15,l);SV.plk(D,t,m-12,.13,.5);}}},
  /* the south is not the bull ring: a Nora dance beat, two small gongs answering each other, a pair of thap, split-bamboo clappers and a pi that skips */
  south:{r:[116,146],v:0.7,f(n,e,b,t,h,H,D){const L=[74,0,76,79,0,76,74,71,74,76,0,74,71,69,67,0,69,0,71,74,0,71,69,67,69,71,0,69,67,64,0,0,79,0,81,83,0,81,79,76,79,81,0,79,76,74,71,0,74,76,74,71,69,71,69,67,64,0,67,69,67,0,0,0],m=L[n%64],mong=(f,v)=>[1,2.76,4.07].forEach((k,i)=>SV.o(D,t,"sine",f*k,v/(1+i*2),.003,.5/(1+i)));
    if(e===0||e===4)mong(e?392:294,.13);if(e===2||e===6)SV.ching(D,t,.12);if(e===4)SV.chap(D,t,.1);
    if(fmIn([0,3,6],e))SV.tum(D,t,e?.3:.46);if(fmIn([2,5,7],e))SV.ting(D,t,.24,e===5);if(H>0&&fmIn([1,4],e))SV.ting(D,t+h/2,.14,1);
    if(fmIn([1,3,5],e))SV.wood(D,t,.12,e===3);if(H>1&&e%2)SV.wood(D,t+h/2,.08,1);if(e===0)SV.kick(D,t,.4);if(e===0||e===3)SV.bas(D,t,[43,43,45,40,43,43,38,43][b%8]-(e?5:0),.3,h*2);
    if(m){const l=h*(L[(n+1)%64]?1:2.1);if(!AU.samp("p"+m,t,{peak:1,dur:l,bus:D}))SV.reed(D,t,m,.13,l);if(e===0&&b%2)SV.mal(D,t,m-12,.12);if(H>1)SV.mal(D,t,m,.08);}
    if(b%4===3&&e>4)[0,.5].forEach(d=>SV.tum(D,t+d*h,.2+e*.03));}},
  centre:{r:[112,146],v:0.62,f(n,e,b,t,h,H,D){const L=[76,76,79,81,79,79,76,74,72,72,74,76,74,74,72,69,69,69,72,74,76,76,74,72,74,76,74,72,69,0,69,0,81,81,84,81,79,79,81,79,76,76,79,76,74,74,76,74,72,74,76,79,76,74,72,69,72,69,67,69,72,0,0,0],m=L[n%64],c=FM_CH[["C","Am","Am","C","F","C","Am","C"][b%8]];if(e%4===0)SV.ching(D,t,.18);if(e%4===2)SV.chap(D,t,.16);if(fmIn([0,3,5],e))SV.tum(D,t,.32);if(fmIn([2,4,6,7],e))SV.ting(D,t,.19,e===7);if(e===0||e===4)SV.bas(D,t,c[0],.3,h*2);if(e===0)SV.kick(D,t,.34);
    if(m){SV.mal(D,t,m,.26);SV.mal(D,t,m-12,.14);SV.mal(D,t+h/2,m,.13);}if(H>1&&e===0)SV.pad(D,t,c.slice(1),.035,h*7);}},
  /* the thief of the krathongs: on tiptoe */
  sneak:{r:[104,128],v:1.9,f(n,e,b,t,h,H,D){const m=AU.music;AU.music=D;try{AU.contestStep(n%32,t,h);}finally{AU.music=m;}}},
  xmas:{r:[126,154],v:1,f(n,e,b,t,h,H,D){const L=[76,0,76,0,76,0,0,0,76,0,76,0,76,0,0,0,76,0,79,0,72,0,0,74,76,0,0,0,0,0,0,0,77,0,77,0,77,0,0,77,77,0,76,0,76,0,76,76,79,0,79,0,77,0,74,0,72,0,0,0,79,0,0,0],m=L[n%64],c=FM_CH[["C","C","C","C","F","C","G","C"][b%8]];SV.shk(D,t,.13);SV.shk(D,t+h/2,.07);[96,103].forEach(k=>SV.o(D,t,"sine",scHz(k),.014,.002,.09));if(e===0||e===4){SV.kick(D,t,.44);SV.bas(D,t,c[0]-(e?5:0),.34,h*1.7);}if(e===2||e===6){SV.clap(D,t,.18);c.slice(1).forEach(k=>SV.piz(D,t,k,.09));}if(fmIn([3,7],e))SV.ting(D,t,.22,1);if(m){SV.mal(D,t,m+12,.2);SV.bell(D,t,m+12,.045);if(H>1)SV.plk(D,t,m,.16,.3);}}}
};
/* four verses for the calendar's band (the first is the one it always played) */
const FM_MEL=[AU.MEL,AU.MEL,[76,0,74,76,79,0,76,74,71,0,74,0,76,74,71,0,69,0,71,74,76,0,74,71,69,67,69,71,69,0,0,0],AU.MEL,[64,67,69,0,71,0,69,67,69,71,74,0,76,0,74,71,79,0,76,74,76,0,74,71,74,71,69,67,69,0,0,0],[81,0,79,76,79,0,76,74,76,0,74,71,74,0,71,69,71,74,76,79,76,74,71,69,67,69,71,69,67,64,0,0]];
{const _ps=AU.playStep;AU.playStep=function(s,t,spb){const U=typeof UI!=="undefined"&&UI&&UI.fight;if(this.mode!=="fight"||!U)return _ps.call(this,s,t,spb);
   if(FMU.u!==U||FMU.c!==this.ctx){FMU.u=U;FMU.k=fmKit(U);FMU.n=0;if(FMU.g)try{FMU.g.disconnect();}catch(e){}FMU.c=this.ctx;FMU.g=this.ctx.createGain();FMU.g.gain.value=(FM[FMU.k]||FM.sarama).v;FMU.g.connect(this.music);}
   const n=FMU.n++,K=FM[FMU.k],H=this.heat||0;try{if(FMU.k==="sarama"||FMU.k==="big"){const v=n>>5,i=n%32;this.MEL=FM_MEL[v%6];_ps.call(this,i,t,spb);if(v%2&&i>27){SV.tum(FMU.g,t,.2+(i-27)*.05);SV.ting(FMU.g,t+spb/2,.2,1);}}K.f(n,n%8,n>>3,t,spb,H,FMU.g);}catch(e){console.warn(e);FMU.k="sarama";}};
 const _st=AU.setTempo;AU.setTempo=function(b){const U=typeof UI!=="undefined"&&UI&&UI.fight;if(U&&U.b){const r=FM[fmKit(U)].r;b=Math.round(r[0]+Math.max(0,Math.min(1.1,(b-104)/66))*(r[1]-r[0]));}return _st.call(this,b);};}
