// build dict + generate English JS variants into ../v13/en/
require('child_process').execSync('node extract.js',{cwd:__dirname,stdio:'inherit',env:process.env});
const fs=require('fs');const SRC=(process.env.SRC||'../../src/');
const old=JSON.parse(fs.readFileSync('segs_old.json'));const C=JSON.parse(fs.readFileSync('chunks.json'));
const D={};C.forEach((ch,i)=>{const e=JSON.parse(fs.readFileSync('en/'+String(i).padStart(2,'0')+'.json'));ch.forEach((k,j)=>D[old[k]]=e[j]);});
Object.assign(D,JSON.parse(fs.readFileSync('extra.json')));
const pos=JSON.parse(fs.readFileSync('pos.json'));fs.mkdirSync(SRC+'en',{recursive:true});
let miss=new Set();
for(const f in pos){let code=fs.readFileSync(SRC+f+'.js','utf8');const L=pos[f].slice().sort((a,b)=>b.s-a.s);
  for(const x of L){if(!(x.v in D)){miss.add(x.v);continue;}let en=D[x.v];let rep;
    if(x.k==='s'){if(x.pre&&/^[A-Za-z0-9(]/.test(en)&&!/^\s/.test(x.v))en=' '+en;if(x.post&&/[A-Za-z,:]$/.test(en)&&!/\s$/.test(x.v))en=en+' ';}
    if(x.k==='t'){const before=code[x.s-1],after=code.slice(x.e,x.e+2);
      if(before==='}'&&/^[A-Za-z0-9(]/.test(en)&&code.slice(x.s-8,x.s)!=='${ASSET}')en=' '+en; /* the folder and its file name stay together */
      if(after==='${'&&/[A-Za-z,:]$/.test(en)&&!/(^|[^A-Za-z])[A-Za-z]$/.test(en))en=en+' ';}
    if(x.k==='s')rep=JSON.stringify(en);else rep=en.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${');
    code=code.slice(0,x.s)+rep+code.slice(x.e);}
  if(f==='pixel')code=code.replace('fillText("Sirichai Muay Thai Camp"','fillText("SIRICHAI GYM"');
  if(f==='ui')code=code.replace('(ใครน่ะ|','(Who|Huh|What[!?]|Eh|Wait|Whoa|Eek|Really\\?|ใครน่ะ|');
  const PO=JSON.parse(fs.readFileSync('post.json'));for(const [a,b] of (PO[f]||[])){if(!code.includes(a))console.log('POST MISS',f,a);code=code.split(a).join(b);}
  fs.writeFileSync(SRC+'en/'+f+'.js',code);
  const left=(code.match(/[฀-๿][^\n]{0,40}/g)||[]);if(left.length)console.log(f,'thai left',left.length,left.slice(0,5));}
console.log('missing',[...miss]);fs.writeFileSync('missing.json',JSON.stringify([...miss]));
// dict for save conversion: only strings that could live in saves (short-ish, no html)
const SD={};for(const k in D){if(k.length<=60&&!/[<>$]/.test(k)&&D[k].trim().length>=1)SD[k]=D[k];}
fs.writeFileSync(SRC+'i18n_dict.json',JSON.stringify(SD));console.log('dict',Object.keys(SD).length);

/* v1.92 (Man): Japanese — translated from the Thai source (tools/i18n/ja/*.json, Thai → Japanese, in priority order).
   Anything not yet translated falls back to the English line, so a ja build always runs and can ship as a beta. */
/* index just past the } that closes a ${ … } starting at i */
function endOf(c,i){let d=1;for(;i<c.length;i++){const k=c[i];
  if(k==='"'||k==="'"){for(i++;c[i]!==k;i++)if(c[i]==='\\')i++;}
  else if(k==='`'){for(i++;c[i]!=='`';i++){if(c[i]==='\\')i++;else if(c[i]==='$'&&c[i+1]==='{')i=endOf(c,i+2)-1;}}
  else if(k==='{')d++;else if(k==='}'){if(!--d)return i+1;}}
  throw new Error('no closing brace');}
for(const LG of ['ja','zh']){const JD={};for(const fn of fs.readdirSync(LG).filter(n=>/\.json$/.test(n)).sort())Object.assign(JD,JSON.parse(fs.readFileSync(LG+'/'+fn)));
 fs.mkdirSync(SRC+LG,{recursive:true});const jmiss=[],jtail=[];const seen=new Set();let have=0,tot=0;
 const ORDER=['ui','ui2','engine','data','guide','unlock','daily','crew','spar','pixel','campcard','campart','chibi','audio','mgr','scard','popev','dossier','vault','growth','online','invite','upd','stats','cup','tiger','pets','arcs','ladder','raid','pvp','shop','storymap','cardup','desk','dream','story','quest','chat','xmas','xlove','xlove2','ghost','quizshow','baiyok','pailin','vector','wmt','casual','qend','qroute','gtour'];
 const files=Object.keys(pos).sort((a,b)=>{const ia=ORDER.indexOf(a),ib=ORDER.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib);});
 for(const f of files){let code=fs.readFileSync(SRC+f+'.js','utf8');const L=pos[f].slice().sort((a,b)=>b.s-a.s);
   for(const x of pos[f]){if(!seen.has(x.v)){seen.add(x.v);tot++;if(x.v in JD)have++;else jmiss.push([f,x.v]);}}
   for(const x of L){let t;
     if(x.v in JD)t=JD[x.v];
     else if(x.v in D){t=D[x.v];
       if(x.k==='s'){if(x.pre&&/^[A-Za-z0-9(]/.test(t)&&!/^\s/.test(x.v))t=' '+t;if(x.post&&/[A-Za-z,:]$/.test(t)&&!/\s$/.test(x.v))t=t+' ';}
       if(x.k==='t'){const before=code[x.s-1],after=code.slice(x.e,x.e+2);if(before==='}'&&/^[A-Za-z0-9(]/.test(t))t=' '+t;if(after==='${'&&/[A-Za-z,:]$/.test(t)&&!/(^|[^A-Za-z])[A-Za-z]$/.test(t))t=t+' ';}}
     else continue;
     /* "第¤周" at the end of a piece = the words after ¤ go behind the value that follows it: 第${week}周 */
     if(t.includes('\u00a4')){const [h,tail]=t.split('\u00a4');if(x.k==='t'&&code.slice(x.e,x.e+2)==='${'){const q=endOf(code,x.e+2);code=code.slice(0,q)+tail+code.slice(q);t=h;}else{t=h==='\u7b2c'||/\u7b2c$/.test(h)?h.slice(0,-1)+tail:h+tail;}}
     /* Japanese counters: "第" / "週 " right before a value gets its counter behind the value: 第${week}週, 第${year}年目, 第${n}試合 */
     if(LG==='ja'){const w=/(สัปดาห์ที่|สัปดาห์|ปีที่|ปี|ยกที่|ยก|ไฟต์ที่|คู่ที่|นัดที่|นัด|ครั้งที่|งวดที่|เดือนที่|รอบที่|รอบ|ข้อ) $/.exec(x.v);
       if(w&&/(第 ?|(^|[^毎一二三数])週 )$/.test(t)){const cn={สัปดาห์:'週',ปี:'年目',ยก:'ラウンド',ไฟต์:'試合',คู่:'試合',นัด:'試合',ครั้ง:'回',งวด:'回',เดือน:'か月目',รอบ:'ラウンド',ข้อ:'問'}[w[1].replace(/ที่$/,'')];
         if(x.k==='t'&&code.slice(x.e,x.e+2)==='${'){const q=endOf(code,x.e+2);if(!/^ ?[週年回試ラ期月日問夜戦組位話\/／–\-~～]/.test(code.slice(q,q+1))){code=code.slice(0,q)+cn+code.slice(q);t=t.replace(/(第 ?|週 )$/,'第');}}
         else jtail.push([f,x.v,t]);}}
     const rep=x.k==='s'?JSON.stringify(t):t.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${');code=code.slice(0,x.s)+rep+code.slice(x.e);}
   if(f==='pixel')code=code.replace('fillText("Sirichai Muay Thai Camp"','fillText("SIRICHAI GYM"');
   const PO=JSON.parse(fs.readFileSync('post.json'));for(const [a,b] of (PO[f]||[])){if(code.includes(a))code=code.split(a).join(b);}
   fs.writeFileSync(SRC+LG+'/'+f+'.js',code);}
 if(jtail.length)console.log('counter not placed',jtail.map(j=>j.join('|')).join('  ;  '));
 fs.writeFileSync('missing_'+LG+'.json',JSON.stringify(jmiss));
 const SJ={};for(const k in JD){if(k.length<=60&&!/[<>$]/.test(k)&&JD[k].trim().length>=1&&!JD[k].includes('\u00a4'))SJ[k]=JD[k];}
 fs.writeFileSync(SRC+'i18n_dict_'+LG+'.json',JSON.stringify(SJ));
 console.log(LG,have+'/'+tot,'translated ('+(100*have/tot).toFixed(1)+'%)');}
