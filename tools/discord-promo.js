/* Man (30 Dec 2026): "a room on Discord to hand out codes, and a room that promotes the friend code, the ranks and the daily gift" · 23:10: "keep a stock of content there and post every two or three days".
   The Coach Daeng bot makes the two rooms if they are missing (a room whose name already has the word is used as it is), then posts one topic at a time from discord/promo.json.
     node tools/discord-promo.js rooms     makes the rooms only
     node tools/discord-promo.js post      the next topic; does nothing if one went out less than two days ago. A topic with dates goes first, once
     node tools/discord-promo.js newyear   31 Dec: "starts tomorrow" · 1–7 Jan: that day's code · 8 Jan: all seven together · the first 20 who say hello in the thread of day 1 get a role. Safe to run many times a day
     node tools/discord-promo.js hello     31 Dec from 22:00: waits for midnight, then the New Year greeting in the announcement room, once a year (Man, 31 Dec 00:01)
     node tools/discord-promo.js show      prints every post, sends nothing
   No @everyone. What went out is kept in discord/promo-state.json. Needs DISCORD_COACH_APP (the bot's token, in the repository's secrets). PROMO_NOW=<date> only for trying another day. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),F=n=>path.join(ROOT,'discord',n),read=(n,d)=>{try{return JSON.parse(fs.readFileSync(F(n),'utf8'));}catch(e){if(d)return d;throw e;}};
const API=process.env.DISCORD_API||'https://discord.com/api/v10',TOKEN=process.env.DISCORD_COACH_APP,SITE='https://manmercy.github.io/muay-thai-moe/',P=read('promo.json'),CFG=read('config.json'),DAY=864e5,NOW=process.env.PROMO_NOW?+new Date(process.env.PROMO_NOW):Date.now();
const TH=new Date(NOW+7*36e5),TODAY=TH.toISOString().slice(0,10),STATE=()=>Object.assign({i:-1,at:0,once:[],ny:{}},read('promo-state.json',{})),keep=S=>fs.writeFileSync(F('promo-state.json'),JSON.stringify(S,null,1)+'\n');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(method,p,body){for(let i=0;i<5;i++){const r=await fetch(API+p,{method,headers:{Authorization:'Bot '+TOKEN,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  if(r.status===429){const j=await r.json().catch(()=>({}));await sleep((j.retry_after||1)*1000+250);continue;}if(r.status===204)return null;const t=await r.text();if(!r.ok)throw new Error(method+' '+p+' → '+r.status+' '+t.slice(0,300));return t?JSON.parse(t):null;}throw new Error('rate limited: '+p);}
const LADDER=()=>(CFG.ladder||[]).filter(x=>x.msgs).map(x=>`**${x.role}** ${x.msgs} ข้อความ · ${x.days} วัน`).join('\n');
const body=(o,extra)=>({...(extra||{}),embeds:[{title:o.title,description:o.text.replace('{ladder}',LADDER()),color:0xE8B84A,url:SITE+'?ref=discord',image:{url:SITE+'discord/news/'+o.img},footer:{text:'ค่ายศิริชัย · Muay Thai Moe'}}],allowed_mentions:{parse:[]}});
async function rooms(){const g=(await api('GET','/users/@me/guilds'))[0],me=await api('GET','/users/@me');if(!g)throw new Error('the bot is not in any server');let all=await api('GET','/guilds/'+g.id+'/channels');const out={g:g.id,me:me.id};
  const near=all.find(c=>(c.type===0||c.type===5)&&c.name.includes(CFG.announce||'ประกาศ')),cat=all.find(c=>c.type===4&&c.name.includes(P.category)),parent=cat?cat.id:near&&near.parent_id||undefined;
  /* members read and open threads; only the bot and the team post at the top */
  const ow=[{id:g.id,type:0,deny:String(2048),allow:String((1n<<35n)|(1n<<38n))},{id:me.id,type:1,allow:String(1024|2048|16384|32768|65536|8192|64)}];
  for(const R of P.rooms){let c=all.find(c=>(c.type===0||c.type===5)&&c.name.includes(R.find));if(c)console.log('room already there: '+c.name);else{c=await api('POST','/guilds/'+g.id+'/channels',{name:R.name,type:0,parent_id:parent,topic:R.topic,permission_overwrites:ow});console.log('made room '+c.name);await sleep(500);}out[R.key]=c.id;}
  return out;}
/* a picture that is not on the site yet would leave an empty post */
async function pic(o){if(process.env.DISCORD_API)return;const r=await fetch(SITE+'discord/news/'+o.img,{method:'HEAD'});if(!r.ok)throw new Error('the picture is not live yet: '+o.img);}
async function put(ch,o,extra){await pic(o);const m=await api('POST','/channels/'+ch+'/messages',body(o,extra));let th=null;
  for(const e of o.react||[]){try{await api('PUT','/channels/'+ch+'/messages/'+m.id+'/reactions/'+encodeURIComponent(e)+'/@me');}catch(x){console.log('no reaction '+e+': '+x.message.slice(0,90));}await sleep(350);}
  if(o.thread){try{th=await api('POST','/channels/'+ch+'/messages/'+m.id+'/threads',{name:o.thread,auto_archive_duration:10080});}catch(e){console.log('no thread: '+e.message.slice(0,120));}}return {m,th};}
/* the result of a vote in the game: asked from the game server, posted in the announcement room, beside the usual topic. Only percentages are known here too */
const VSRV=process.env.VOTE_API||'https://mtm-online.muaythaimoe.workers.dev',VNAME={kati:'กะทิ',mali:'มะลิ',rin:'ริน',ploy:'พลอย',fah:'ฟ้า',tani:'นางตานี',coach:'ครูแดง'},MEDAL=['🥇','🥈','🥉'];
async function results(){const S=STATE();for(const o of P.posts.filter(x=>x.vote&&x.on!==false&&TODAY>=x.from&&TODAY<=x.to&&!S.once.includes(x.key))){
  let v;try{v=await (await fetch(VSRV+'/vote?k='+o.vote)).json();}catch(e){console.log('no answer from the game server: '+e.message);continue;}if(!v.ok||v.ph!=='over'||!VNAME[v.win]){console.log('no result yet: '+o.key);continue;}
  const top=Object.entries(v.pc).sort((a,b)=>b[1]-a[1]||(a[0]===v.win?-1:b[0]===v.win?1:0)).slice(0,3).map(([k,n],i)=>`${MEDAL[i]} ${VNAME[k]} ${n}%`).join('\n'),f=t=>t.replace('{name}',VNAME[v.win]).replace('{win}',v.win).replace('{top}',top),r=await rooms(),c=(await api('GET','/guilds/'+r.g+'/channels')).find(c=>(c.type===0||c.type===5)&&c.name.includes(CFG.announce||'ประกาศ'));
  await put(c?c.id:r.promo,{...o,title:f(o.title),img:f(o.img),text:f(o.text)});S.once.push(o.key);keep(S);console.log('posted '+o.key+' '+v.win);}}
async function post(){await results();const S=STATE();if(NOW-S.at<1.7*DAY){console.log('one went out less than two days ago');return;}
  const dated=P.posts.find(x=>x.on!==false&&!x.vote&&x.from&&TODAY>=x.from&&TODAY<=x.to&&!S.once.includes(x.key)),L=P.posts.filter(x=>x.on!==false&&!x.from);
  /* the turn is remembered by name, so new topics can be put anywhere in the list */
  const last=L.findIndex(x=>x.key===(S.turn||S.key)),o=dated||L[(last+1)%L.length],r=await rooms();await put(r.promo,o);if(dated)S.once.push(o.key);else S.turn=o.key;S.key=o.key;S.at=NOW;delete S.i;keep(S);console.log('posted '+o.key);}
/* ---- New Year ---- */
const N=P.newyear,Y=TH.getUTCFullYear()+(TH.getUTCMonth()===11?1:0),W=Buffer.from(N.words,'base64').toString().split(' '),code=d=>`HNY${Y}${W[d-1]}`,ROLE=`🎆 ต้อนรับปีใหม่ ${Y}`,FIRST=20;
const nyDay=()=>{const m=TH.getUTCMonth(),d=TH.getUTCDate();return m===11&&d===31?0:m===0&&d<=8?d:-1;};
const nyPost=d=>d===0?{...N.tease}:d===8?{...N.all,text:N.all.text.replace('{codes}',W.map((w,i)=>`${i+1}. \`${code(i+1)}\` ${N.days[i].title.split(' · ')[1]}`).join('\n'))+'\n\n'+N.how}:{...N.days[d-1],img:`ny7_${d}.jpg`,thread:d===1?`สวัสดีปีใหม่ ${Y} ทักทายตรงนี้`:null,text:N.days[d-1].text.replace('{role}',ROLE)+'\n\n'+N.how};
async function newyear(){const d=nyDay();if(d<0){console.log('not the season');return;}const S=STATE(),Q=S.ny[Y]=S.ny[Y]||{sent:[]},r=await rooms();
  /* a day GitHub skipped is caught up on the next run: every code up to today goes out */
  for(let k=d===0?0:d===8?8:1;k<=d;k++){if(Q.sent.includes(k))continue;const o=nyPost(k),x=await put(r.gift,o,k>=1&&k<=7?{content:'## '+code(k)}:null);Q.sent.push(k);if(k===1&&x.th)Q.th=x.th.id;keep(S);console.log('posted new year '+k);await sleep(600);}
  await greet(r,S,Q);}
/* the first 20 people who write in the thread of day 1; Discord gives messages newest first */
async function greet(r,S,Q){if(!Q.th||Q.full)return;const seen=[];let before='';const all=[];for(let i=0;i<5;i++){const L=await api('GET','/channels/'+Q.th+'/messages?limit=100'+before);all.push(...(L||[]));if(!L||L.length<100)break;before='&before='+L[L.length-1].id;}
  for(const m of all.reverse())if(m.author&&!m.author.bot&&!seen.includes(m.author.id))seen.push(m.author.id);const win=seen.slice(0,FIRST);if(!win.length){console.log('nobody has said hello yet');return;}
  const roles=await api('GET','/guilds/'+r.g+'/roles');let role=(roles||[]).find(x=>x.name===ROLE);if(!role)role=await api('POST','/guilds/'+r.g+'/roles',{name:ROLE,color:0xFFD34A,permissions:'0',mentionable:false});
  let n=0;for(const id of win){try{const mb=await api('GET','/guilds/'+r.g+'/members/'+id);if((mb.roles||[]).includes(role.id))continue;await api('PUT','/guilds/'+r.g+'/members/'+id+'/roles/'+role.id);n++;}catch(e){console.log('no role: '+e.message.slice(0,90));}await sleep(300);}
  if(win.length>=FIRST){Q.full=1;await api('POST','/channels/'+Q.th+'/messages',{content:`ครบ ${FIRST} คนแล้ว! ยศ ${ROLE} อยู่ที่ชื่อของทุกคนแล้วนะ ใครมาทีหลังทักทายกันต่อได้เลย`,allowed_mentions:{parse:[]}});}
  keep(S);console.log(win.length+' said hello, '+n+' new roles');}
/* ---- midnight ---- */
const helloPost=(y,gift)=>{const o=P.hello;return {...o,title:o.title.replace('{be}',y+543),img:o.img.replace('{y}',y),text:o.text.replace('{gift}',gift||P.rooms.find(x=>x.key==='gift').name)};};
async function hello(){const m=TH.getUTCMonth(),d=TH.getUTCDate(),left=Date.UTC(Y,0,1)-7*36e5-NOW;
  if(!(m===0&&d===1)){if(m!==11||d!==31||left>2*36e5){console.log('not midnight yet');return;}console.log('waiting '+Math.round(left/6e4)+' minutes for midnight');await sleep(process.env.DISCORD_API?50:left+1500);}
  const S=STATE();if(S.hello===Y){console.log('already said');return;}const r=await rooms(),L=(await api('GET','/guilds/'+r.g+'/channels')).filter(c=>(c.type===0||c.type===5)&&c.name.includes(CFG.announce||'ประกาศ'));if(!L.length)throw new Error('no announcement room');
  const o=helloPost(Y,'<#'+r.gift+'>'),last=await api('GET','/channels/'+L[0].id+'/messages?limit=25')||[];
  /* a second run that started before the first one wrote its note must not say it again */
  if(last.some(x=>x.author&&x.author.id===r.me&&(x.embeds||[]).some(e=>e.title===o.title))){console.log('already in the room');S.hello=Y;keep(S);return;}
  await put(L[0].id,o);S.hello=Y;keep(S);console.log('said Happy New Year '+Y);}
(async()=>{const mode=process.argv[2]||'show';if(mode==='show'){for(const o of P.posts)console.log(o.key.padEnd(8),o.from||'',body(o).embeds[0].title,'|',o.img,fs.existsSync(F('news/'+o.img))?'':'<< NO PICTURE');for(let d=0;d<=8;d++){const o=nyPost(d);console.log('ny'+d,d>0&&d<8?code(d):'',o.title,'|',o.img,fs.existsSync(F('news/'+o.img))?'':'<< NO PICTURE');}{const o=helloPost(Y);console.log('hello',o.title,'|',o.img,fs.existsSync(F('news/'+o.img))?'':'<< NO PICTURE','\n'+o.text);}return;}
  if(!TOKEN)throw new Error('DISCORD_COACH_APP is not set');const M={rooms,post,newyear,hello}[mode];if(!M)throw new Error('rooms / post / newyear / hello / show');return M();})().catch(e=>{console.error(e.message);process.exit(1);});
