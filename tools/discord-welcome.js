#!/usr/bin/env node
/* v1.91.498 (Man, 16 Dec: "when a new kid joins the camp, a picture + a welcome message, and send them to vote for the one they like")
   Run by .github/workflows/discord-welcome.yml with the bot token in $DISCORD_COACH_APP.
   node tools/discord-welcome.js peek      look at the vote room + welcome room + roles → discord/welcome-peek.json (no people's names)
   node tools/discord-welcome.js welcome   (not switched on yet) welcome everyone who joined recently and wasn't welcomed */
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),API='https://discord.com/api/v10';
const TOKEN=process.env.DISCORD_COACH_APP||process.env.DISCORD_BOT_TOKEN;
const WELCOME_ROOM='เด็กใหม่เข้าค่าย',VOTE_ROOM='ต้อนรับผู้จัดการใหม่';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(method,p,body){for(let tries=0;tries<5;tries++){
  const r=await fetch(API+p,{method,headers:{Authorization:'Bot '+TOKEN,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  if(r.status===429){const j=await r.json().catch(()=>({}));await sleep(((j.retry_after||1)*1000)+250);continue;}
  if(r.status===204)return null;const t=await r.text();if(!r.ok)throw new Error(method+' '+p+' → '+r.status+' '+t.slice(0,300));return t?JSON.parse(t):null;}
  throw new Error('rate limited: '+p);}
async function guild(){const g=await api('GET','/users/@me/guilds');if(!g||!g.length)throw new Error('the bot is not in any server');return g[0];}
const findCh=(all,want)=>all.filter(c=>c.type===0||c.type===5).find(c=>c.name.includes(want))||null;
async function peek(){const g=await guild(),all=await api('GET','/guilds/'+g.id+'/channels'),me=await api('GET','/users/@me');
  const out={at:new Date().toISOString(),guild:{name:g.name},rooms:{},roles:[]};
  try{const G=await api('GET','/guilds/'+g.id+'?with_counts=true');out.features=G.features;out.members=G.approximate_member_count;out.systemChannel=(all.find(c=>c.id===G.system_channel_id)||{}).name||null;}catch(e){out.featuresErr=e.message.slice(0,160);}
  try{const o=await api('GET','/guilds/'+g.id+'/onboarding');out.onboarding={enabled:o.enabled,mode:o.mode,prompts:(o.prompts||[]).map(p=>({title:p.title,type:p.type,options:(p.options||[]).map(x=>({title:x.title,roles:(x.role_ids||[]).length,emoji:x.emoji&&x.emoji.name}))})),defaults:(o.default_channel_ids||[]).length};}catch(e){out.onboardingErr=e.message.slice(0,160);}
  try{const roles=await api('GET','/guilds/'+g.id+'/roles');out.roles=roles.map(r=>({name:r.name,color:r.color,id:r.id,pos:r.position,managed:r.managed}));}catch(e){out.rolesErr=e.message.slice(0,160);}
  for(const want of [VOTE_ROOM,WELCOME_ROOM]){const ch=findCh(all,want);if(!ch){out.rooms[want]=null;continue;}
    let msgs=[];try{msgs=await api('GET','/channels/'+ch.id+'/messages?limit=25');}catch(e){out.rooms[want]={name:ch.name,err:e.message.slice(0,160)};continue;}
    out.rooms[want]={name:ch.name,id:ch.id,topic:ch.topic||'',msgs:msgs.map(m=>({id:m.id,bot:!!m.author.bot,mine:m.author.id===me.id,app:m.author.bot?m.author.username:null,type:m.type,at:m.timestamp,content:(m.content||'').slice(0,600),
      embeds:(m.embeds||[]).map(e=>({title:e.title,desc:(e.description||'').slice(0,400),img:!!(e.image||e.thumbnail)})),files:(m.attachments||[]).map(a=>a.filename),
      reactions:(m.reactions||[]).map(r=>({emoji:r.emoji.name,id:r.emoji.id,count:r.count})),poll:m.poll?{q:m.poll.question&&m.poll.question.text,answers:(m.poll.answers||[]).map(a=>a.poll_media&&a.poll_media.text),results:m.poll.results||null,expiry:m.poll.expiry}:null,
      components:(m.components||[]).map(row=>(row.components||[]).map(c=>({type:c.type,label:c.label,id:c.custom_id,emoji:c.emoji&&c.emoji.name})))}))};}
  fs.writeFileSync(path.join(ROOT,'discord','welcome-peek.json'),JSON.stringify(out,null,1));console.log('peek saved');}
async function welcome(){console.log('welcome: not switched on yet');}
const mode=process.argv[2]||'welcome';
(async()=>{if(!TOKEN)throw new Error('no token');if(mode==='peek')return peek();if(mode==='welcome')return welcome();throw new Error('unknown mode '+mode);})().catch(e=>{console.error(e.message);process.exit(1);});
