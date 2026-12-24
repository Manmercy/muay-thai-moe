#!/usr/bin/env node
/* Man (24 Dec 2026): the bot posts the chibi comics on the dates in his 3-month content sheet.
   node tools/discord-comic.js                  → print today's post (Thai date), sends nothing
   node tools/discord-comic.js --day 2026-12-25 → print that day's post
   node tools/discord-comic.js --send           → post it with the bot token ($DISCORD_COACH_APP); never twice, no pings
   Posts: discord/comics.json (room "COMIC" = comicRoom in discord/config.json) · pictures: discord/comics/ */
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..'),API='https://discord.com/api/v10',SITE='https://manmercy.github.io/muay-thai-moe/';
const args=process.argv.slice(2),send=args.includes('--send'),di=args.indexOf('--day');
const today=di>=0?args[di+1]:new Date(Date.now()+7*36e5).toISOString().slice(0,10);
const CFG=JSON.parse(fs.readFileSync(path.join(ROOT,'discord','config.json'),'utf8'));
const LOOK=args.includes('--look');
const DAY=LOOK?[{id:'look',imgs:[],room:'COMIC'}]:JSON.parse(fs.readFileSync(path.join(ROOT,'discord','comics.json'),'utf8')).filter(x=>x.d===today);
if(!DAY.length){console.log('no comic for '+today);process.exit(0);}
for(const P of DAY)for(const i of P.imgs)if(!fs.existsSync(path.join(ROOT,i))){console.error('missing picture '+i);process.exit(1);}
const roomOf=P=>P.room==='COMIC'?CFG.comicRoom:P.room;
/* embeds that share one url show as a single gallery */
const bodyOf=P=>({embeds:P.imgs.map((i,k)=>Object.assign({url:SITE+'#'+P.id,image:{url:SITE+i+'?v='+P.id}},k?{}:{title:P.title,description:P.text,color:0xC8283C,footer:{text:'Muay Thai Moe · '+P.id}})),allowed_mentions:{parse:[]}});
if(!send&&!LOOK){for(const P of DAY)console.log(JSON.stringify({room:roomOf(P),body:bodyOf(P)},null,1));process.exit(0);}
const TOKEN=process.env.DISCORD_COACH_APP;if(!TOKEN){console.log('DISCORD_COACH_APP is not set — skipped');process.exit(0);}
async function api(m,p,b){for(let n=0;n<5;n++){const r=await fetch(API+p,{method:m,headers:{Authorization:'Bot '+TOKEN,'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});
  if(r.status===429){const j=await r.json().catch(()=>({}));await new Promise(z=>setTimeout(z,((j.retry_after||1)*1000)+250));continue;}
  const t=await r.text();if(!r.ok)throw new Error(m+' '+p+' → '+r.status+' '+t.slice(0,200));return t?JSON.parse(t):null;}throw new Error('rate limited');}
(async()=>{const g=(await api('GET','/users/@me/guilds'))[0],all=(await api('GET','/guilds/'+g.id+'/channels')).filter(c=>c.type===0||c.type===5||c.type===15);
  for(const P of DAY){const want=roomOf(P),body=bodyOf(P);
  const ch=all.find(c=>c.name===want)||all.find(c=>c.name.includes(want));if(!ch){console.log('::error::room not found: '+want);process.exit(1);}
  /* --look: write discord/comic-room.json — which comics are already in the room. The repo is public: no names, and members' own text is never saved */
  if(LOOK){const KNOWN=JSON.parse(fs.readFileSync(path.join(ROOT,'discord','comic-index.json'),'utf8')),n=x=>String(x||'').replace(/[^\u0E00-\u0E7Fa-zA-Z0-9]/g,'');
    let ms=[];if(ch.type===15){const th=((await api('GET','/guilds/'+g.id+'/threads/active')).threads||[]).concat((await api('GET','/channels/'+ch.id+'/threads/archived/public?limit=50')).threads||[]).filter(t=>t.parent_id===ch.id);
      for(const t of th)for(const m of await api('GET','/channels/'+t.id+'/messages?limit=20'))ms.push(Object.assign(m,{thread:t.name}));}
    else ms=await api('GET','/channels/'+ch.id+'/messages?limit=100');
    ms.sort((x,y)=>x.timestamp<y.timestamp?1:-1);
    const out=ms.map(m=>{const im=(m.attachments||[]).filter(a=>/^image/.test(a.content_type||'')),txt=n((m.content||'')+(m.thread||'')),hit=KNOWN.filter(k=>im.some(a=>a.filename.includes(k.id+'_')||a.filename.includes(k.id+'.'))||(txt&&(txt.includes(n(k.cap).slice(0,14))||txt.includes(n(k.title))))).map(k=>k.id);for(const e of m.embeds||[])if(m.author.bot&&e.footer)hit.push((e.footer.text||'').split('· ').pop()+' (bot)');
      return {at:m.timestamp.slice(0,16),bot:!!m.author.bot,sizes:im.map(a=>a.width+'x'+a.height),comic:hit,files:hit.length||im.some(a=>a.width===1122)?im.map(a=>a.filename):undefined,replies:!!m.thread||undefined};});
    fs.writeFileSync(path.join(ROOT,'discord','comic-room.json'),JSON.stringify({room:ch.name,type:ch.type,posts:out},null,1)+'\n');console.log('looked: '+out.length);return;}
  if(ch.type===15&&((await api('GET','/guilds/'+g.id+'/threads/active')).threads||[]).some(t=>t.parent_id===ch.id&&t.name===P.title)){console.log(P.id+' is already posted');continue;}
  const old=ch.type===15?[]:await api('GET','/channels/'+ch.id+'/messages?limit=50');if(old.some(m=>(m.embeds||[]).some(e=>e.footer&&(e.footer.text||'').endsWith('· '+P.id)))){console.log(P.id+' is already posted');continue;}
  for(const i of P.imgs){let ok=false;for(let n=0;n<36&&!ok;n++){try{ok=(await fetch(SITE+i+'?t='+Date.now(),{method:'HEAD'})).ok;}catch(e){}if(!ok)await new Promise(z=>setTimeout(z,10000));}if(!ok){console.error('picture is not live: '+i);process.exit(1);}}
  if(ch.type===15)await api('POST','/channels/'+ch.id+'/threads',{name:P.title,message:body});else await api('POST','/channels/'+ch.id+'/messages',body);console.log('posted '+P.id+' in '+ch.name);await new Promise(z=>setTimeout(z,1500));}
})().catch(e=>{console.log('::error::'+e.message);process.exit(1);});
