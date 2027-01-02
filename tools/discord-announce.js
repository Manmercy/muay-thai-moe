#!/usr/bin/env node
/* Rin posts one dated announcement in the announcement room, at its hour, once (the tag line is looked for in the room first).
   node tools/discord-announce.js discord/news/announce_YYYY-MM-DD-name.json            print it, send nothing
   … --check   look at the room with the bot token, send nothing        … --send   wait for the hour (six hours at most), then post
   The note: at (ISO with +07:00) · tag · everyone · img · alt · text (lines) */
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..'),SITE='https://manmercy.github.io/muay-thai-moe/',API=process.env.DISCORD_API||'https://discord.com/api/v10',TOKEN=process.env.DISCORD_COACH_APP;
const args=process.argv.slice(2),file=args.find(a=>!a.startsWith('--'));if(!file){console.log('no file');process.exit(1);}
const P=JSON.parse(fs.readFileSync(path.join(ROOT,file),'utf8')),CFG=JSON.parse(fs.readFileSync(path.join(ROOT,'discord','config.json'),'utf8'));
const AT=process.env.DISCORD_API&&process.env.POST_AT?+process.env.POST_AT:Date.parse(P.at),LATE=3*36e5,IMG=path.join(ROOT,P.img),content=P.text.join('\n').replace('{TAG}',P.tag);
const msg={content,allowed_mentions:{parse:P.everyone?['everyone']:[]}};
if(!AT||!content.includes(P.tag)||content.length>2000){console.log('::error::bad note: hour, tag or length');process.exit(1);}
if(!args.includes('--send')&&!args.includes('--check')){console.log(content+'\n---\n'+P.at+' · '+content.length+' characters · picture '+fs.statSync(IMG).size+' bytes · tags '+(P.everyone?'everyone':'nobody'));process.exit(0);}
if(!TOKEN){console.log('DISCORD_COACH_APP is not set, nothing sent');process.exit(0);}
const left0=AT-Date.now();if(args.includes('--send')&&(left0>6*36e5||left0<-LATE)){console.log('not its hour ('+Math.round(left0/6e4)+' minutes), nothing sent');process.exit(0);}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(m,p,b,form){for(let i=0;i<5;i++){const H=form?{}:{'Content-Type':'application/json'};if(!/^\/webhooks\/\d+\/./.test(p))H.Authorization='Bot '+TOKEN;
  const r=await fetch(API+p,{method:m,headers:H,body:form?form():b?JSON.stringify(b):undefined});
  if(r.status===429){const j=await r.json().catch(()=>({}));await sleep((j.retry_after||1)*1000+250);continue;}const t=await r.text();if(!r.ok)throw new Error(m+' '+p.replace(/(\/webhooks\/\d+\/)[^/?]+/,'$1…')+' → '+r.status+' '+t.slice(0,200));return t?JSON.parse(t):null;}throw new Error('rate limited');}
const form=x=>()=>{const f=new FormData();f.append('payload_json',JSON.stringify({...x,attachments:[{id:0,filename:path.basename(IMG),description:P.alt}]}));f.append('files[0]',new Blob([fs.readFileSync(IMG)],{type:'image/jpeg'}),path.basename(IMG));return f;};
/* the announcement room: the same rule as discord-arc4.js */
async function room(){const g=(await api('GET','/users/@me/guilds'))[0],me=await api('GET','/users/@me'),all=await api('GET','/guilds/'+g.id+'/channels'),want=CFG.announce||'ประกาศสำคัญ';
  const c=all.filter(c=>(c.type===0||c.type===5)&&c.name.includes(want)&&c.name!==CFG.rankName&&!c.name.includes(CFG.rankRoom||'~')).sort((x,y)=>(y.name===want)-(x.name===want));if(!c.length)throw new Error('no announcement room matching "'+want+'"');
  const gr=await api('GET','/guilds/'+g.id),mem=await api('GET','/guilds/'+g.id+'/members/'+me.id),R=new Set([g.id,...mem.roles]);
  const perm=ch=>{let p=0n;for(const r of gr.roles)if(R.has(r.id))p|=BigInt(r.permissions);if(p&8n)return ~0n;const o=ch.permission_overwrites||[],e=o.find(x=>x.id===g.id);if(e)p=p&~BigInt(e.deny)|BigInt(e.allow);
    let a=0n,d=0n;for(const x of o)if(x.type===0&&x.id!==g.id&&R.has(x.id)){a|=BigInt(x.allow);d|=BigInt(x.deny);}p=p&~d|a;const u=o.find(x=>x.id===me.id);if(u)p=p&~BigInt(u.deny)|BigInt(u.allow);return p;};
  const ch=c.find(x=>[10n,11n,15n].every(b=>perm(x)&(1n<<b)));if(!ch)throw new Error('the bot may not post pictures in: '+c.map(x=>x.name).join(', '));return {ch,rin:!!(perm(ch)&(1n<<29n))};}
const posted=async r=>(await api('GET','/channels/'+r.ch.id+'/messages?limit=50')||[]).some(m=>(m.content||'').includes(P.tag));
async function send(r){
  if(r.rin){let h=null;try{h=await api('POST','/channels/'+r.ch.id+'/webhooks',{name:'Rin'});}catch(e){console.log('no webhook, the bot posts it itself: '+e.message);}
    if(h){try{const m=await api('POST','/webhooks/'+h.id+'/'+h.token+'?wait=true',null,form({username:'ริน · ค่ายศิริชัย',avatar_url:SITE+'discord/img/avatar_rin.png',...msg}));return m.id+' as Rin · pictures '+(m.attachments||[]).length+' · pinged everyone: '+!!m.mention_everyone;}finally{await api('DELETE','/webhooks/'+h.id).catch(e=>console.log('webhook left behind: '+e.message));}}}
  const m=await api('POST','/channels/'+r.ch.id+'/messages',null,form(msg));return m.id+' as the bot · pinged everyone: '+!!m.mention_everyone;}
(async()=>{const r=await room(),was=await posted(r),left=AT-Date.now();
  console.log(`room "${r.ch.name}" ok · posts as ${r.rin?'Rin':'the bot'} · picture ${fs.statSync(IMG).size} bytes · text ${content.length} · tags ${msg.allowed_mentions.parse.join()||'nobody'} · already posted: ${was} · due ${P.at}`);
  if(was||args.includes('--check'))return;
  if(left>0){console.log('waiting '+Math.round(left/6e4)+' minutes');await sleep(left);if(await posted(r))return console.log('already in the room, nothing to send');}
  console.log('announced in '+r.ch.name+' · message '+await send(r));})().catch(e=>{console.log('::error::'+e.message);process.exit(1);});
