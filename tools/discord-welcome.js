#!/usr/bin/env node
/* v1.91.498 (Man, 16 Dec: "when a new kid joins the camp, a picture + a welcome message, and send them to vote for the one they like")
   Run by .github/workflows/discord-welcome.yml with the bot token in $DISCORD_COACH_APP.
   node tools/discord-welcome.js peek      look at the vote room + welcome room + roles → discord/welcome-peek.json (no people's names)
   node tools/discord-welcome.js welcome   welcome everyone who joined recently and wasn't welcomed, then sync the team vote
   node tools/discord-welcome.js setup     make the team roles + post the vote (once) */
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
/* Welcome: Discord already drops a "joined the server" system message in the welcome room for every newcomer (type 7).
   Coach Daeng replies to each one from the last 24 hours that he hasn't replied to yet: a line with their tag, the game link, the vote room,
   and the welcome card. At most 5 a run, oldest first. Nothing is stored: his own replies are the record. */
/* 30 Dec: 3 h → 24 h. GitHub really runs this about every 5 hours, not every 10 minutes, so 3 h missed people who joined in between. */
const LOOKBACK_H=24,MAX_PER_RUN=5,SITE='https://manmercy.github.io/muay-thai-moe/';
function welcomeText(uid,vote){return [`🐣 **ยินดีต้อนรับ <@${uid}> เข้าค่ายศิริชัยนะ!** ครูแดงรออยู่เลย 🥊`,
  `▸ เล่นฟรีบนเว็บ ไม่ต้องสมัคร: ${SITE}`,
  vote?`▸ เชียร์ใครในค่าย ไปกดเลือกทีมได้ที่ <#${vote}> แล้วรับยศทีมไปเลย`:null,
  `▸ อยากถามอะไรหรือเจอบั๊ก พิมพ์บอกในเซิร์ฟได้เลยนะ`].filter(Boolean).join('\n');}
async function welcome(dry){const g=await guild(),all=await api('GET','/guilds/'+g.id+'/channels'),me=await api('GET','/users/@me');
  const room=findCh(all,WELCOME_ROOM),vote=findCh(all,VOTE_ROOM);if(!room)throw new Error('no welcome room');
  const msgs=await api('GET','/channels/'+room.id+'/messages?limit=50'),since=Date.now()-LOOKBACK_H*3600e3;
  const done=new Set(msgs.filter(m=>m.author.id===me.id&&m.message_reference).map(m=>m.message_reference.message_id));
  const joins=msgs.filter(m=>m.type===7&&!m.author.bot&&Date.parse(m.timestamp)>=since&&!done.has(m.id)).reverse().slice(0,MAX_PER_RUN);
  if(!joins.length){console.log('no one new');return;}
  const img=fs.readFileSync(path.join(ROOT,'discord','img','welcome_card.jpg'));
  for(const j of joins){const body={content:welcomeText(j.author.id,vote&&vote.id),message_reference:{message_id:j.id,fail_if_not_exists:false},allowed_mentions:{users:[j.author.id]},attachments:[{id:0,filename:'welcome_card.jpg'}]};
    if(dry){console.log('[dry]',body.content);continue;}
    const fd=new FormData();fd.append('payload_json',JSON.stringify(body));fd.append('files[0]',new Blob([img],{type:'image/jpeg'}),'welcome_card.jpg');
    for(let t=0;t<5;t++){const r=await fetch(API+'/channels/'+room.id+'/messages',{method:'POST',headers:{Authorization:'Bot '+TOKEN},body:fd});
      if(r.status===429){const x=await r.json().catch(()=>({}));await sleep(((x.retry_after||1)*1000)+250);continue;}
      if(!r.ok)throw new Error('welcome post → '+r.status+' '+(await r.text()).slice(0,200));break;}
    console.log('welcomed one newcomer');await sleep(1200);}}
/* Man (16 Dec 20:02): Sapphire was kicked, so Coach Daeng runs the team vote himself.
   setup: makes the missing team roles (Baiyok, Pailin, rooster), posts the vote card in the vote room with one reaction per team,
          and keeps its message id in discord/vote.json.
   sync (every welcome run): a reaction gives that team's role; taking the reaction back takes the role off. Only roles the bot
          saw a reaction for are ever taken off (discord/vote-state.json), so roles people got from the old Sapphire vote stay. */
const TEAMS=[['❤️','ทีมกะทิ'],['💙','ทีมมะลิ'],['💚','ทีมริน'],['💜','ทีมพลอย'],['💛','ทีมฟ้า'],['🤍','ทีมใบหยก'],['🖤','ทีมไพลิน'],['🍗','ทีมไก่ชน']];
const VOTE_FILE=path.join(ROOT,'discord','vote.json'),STATE_FILE=path.join(ROOT,'discord','vote-state.json');
const VOTE_TEXT=`🥊 **เชียร์ใครในค่าย? เลือกทีมเลย!**
กดอีโมจิใต้โพสต์นี้ ครูแดงจะแจกยศทีมให้ภายในไม่กี่นาที

❤️ ทีมกะทิ　💙 ทีมมะลิ　💚 ทีมริน　💜 ทีมพลอย
💛 ทีมฟ้า　🤍 ทีมใบหยก　🖤 ทีมไพลิน　🍗 ทีมไก่ชน (สายฮามาทางนี้!)

เชียร์ได้หลายทีม อยากออกจากทีมไหนก็กดอีโมจินั้นออก ยศจะถูกถอดในรอบถัดไป
เชียร์กันได้เต็มที่ แต่อย่าตีกันนอกเวทีนะ 🥊`;
const readJ=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){return d;}};
async function teamRoles(g,make){let R=await api('GET','/guilds/'+g.id+'/roles');const out={};
  const old=R.filter(r=>/ทีม(กะทิ|มะลิ|ริน|พลอย|ฟ้า)/.test(r.name)),like=old[0]||{},low=old.length?Math.min(...old.map(r=>r.position)):1;
  for(const [e,t] of TEAMS){let r=R.find(x=>x.name.includes(t));
    if(!r&&make){r=await api('POST','/guilds/'+g.id+'/roles',{name:e+' '+t,color:like.color||0,hoist:!!like.hoist,mentionable:!!like.mentionable,permissions:'0'});console.log('made role',t);
      try{await api('PATCH','/guilds/'+g.id+'/roles',[{id:r.id,position:Math.max(1,low)}]);}catch(x){console.log('could not move',t,x.message);}}
    if(r)out[e]=r.id;}
  return out;}
async function setup(){const g=await guild(),all=await api('GET','/guilds/'+g.id+'/channels'),room=findCh(all,VOTE_ROOM);if(!room)throw new Error('no vote room');
  await teamRoles(g,true);const V=readJ(VOTE_FILE,null);
  if(V&&V.msg){try{await api('GET','/channels/'+V.ch+'/messages/'+V.msg);console.log('vote already posted');return;}catch(e){console.log('old vote post gone, posting again');}}
  const img=fs.readFileSync(path.join(ROOT,'discord','img','vote_card.jpg')),fd=new FormData();
  fd.append('payload_json',JSON.stringify({content:VOTE_TEXT,allowed_mentions:{parse:[]},attachments:[{id:0,filename:'vote_card.jpg'}]}));fd.append('files[0]',new Blob([img],{type:'image/jpeg'}),'vote_card.jpg');
  const r=await fetch(API+'/channels/'+room.id+'/messages',{method:'POST',headers:{Authorization:'Bot '+TOKEN},body:fd});if(!r.ok)throw new Error('vote post → '+r.status+' '+(await r.text()).slice(0,200));
  const m=await r.json();for(const [e] of TEAMS){await api('PUT','/channels/'+room.id+'/messages/'+m.id+'/reactions/'+encodeURIComponent(e)+'/@me');await sleep(350);}
  try{await api('PUT','/channels/'+room.id+'/pins/'+m.id);}catch(e){console.log('could not pin:',e.message);}
  fs.writeFileSync(VOTE_FILE,JSON.stringify({ch:room.id,msg:m.id,at:new Date().toISOString()},null,1)+'\n');console.log('vote posted + pinned');}
/* Man (16 Dec 21:15): count the old Sapphire vote in the new one. import: note once who reacted what on the old post
   (discord/vote-old.json); those votes count forever (the old post can be deleted), and the vote post shows a running score. */
const OLD_FILE=path.join(ROOT,'discord','vote-old.json'),OLD_MAP={'❤️':'❤️','💙':'💙','💚':'💚','💜':'💜','💛':'💛','🤍':'🤍','🖤':'🖤','🍗':'🍗','🐔':'🍗','🐓':'🍗'};
async function importOld(){const g=await guild(),all=await api('GET','/guilds/'+g.id+'/channels'),room=findCh(all,VOTE_ROOM);if(!room)throw new Error('no vote room');
  const msgs=await api('GET','/channels/'+room.id+'/messages?limit=100'),old=msgs.find(m=>m.author&&m.author.bot&&/เลือกทีมที่เชียร์/.test(m.content||'')&&!(m.content||'').includes('ครูแดงจะแจก'));
  if(!old)throw new Error('old vote post not found (deleted?)');const out=await readOld(room.id,old);
  fs.writeFileSync(OLD_FILE,JSON.stringify(out)+'\n');
  const n={};for(const es of Object.values(out))for(const e of es)n[e]=(n[e]||0)+1;console.log('old votes noted:',JSON.stringify(n),Object.keys(out).length,'people');}
/* who reacted what on the first vote post (Sapphire's) */
async function readOld(ch,old){const out={};
  for(const r of old.reactions||[]){const e=OLD_MAP[r.emoji.name];if(!e)continue;const key=r.emoji.id?r.emoji.name+':'+r.emoji.id:r.emoji.name;let after='';
    for(;;){const L=await api('GET','/channels/'+ch+'/messages/'+old.id+'/reactions/'+encodeURIComponent(key)+'?limit=100'+(after?'&after='+after:''));
      for(const u of L){if(u.bot)continue;(out[u.id]=out[u.id]||[]);if(!out[u.id].includes(e))out[u.id].push(e);}
      if(L.length<100)break;after=L[L.length-1].id;}}
  return out;}
/* Man (30 Dec 22:48): both vote posts stay — the first players pressed the old one themselves. So the old post is read live on every run too:
   a reaction on either post gives the role and counts, the same person on the same team counts once, and a team is left only when it is taken
   back on both. vote-old.json is the last good reading: it is used when the old post cannot be read, so nobody loses a role to an error. */
async function oldVotes(V){const saved=readJ(OLD_FILE,{});
  try{let old=null;if(V.old)old=await api('GET','/channels/'+V.ch+'/messages/'+V.old);
    else{const pick=L=>(L||[]).find(m=>m.author&&m.author.bot&&/เลือกทีมที่เชียร์/.test(m.content||'')&&!(m.content||'').includes('ครูแดงจะแจก'));let before='';
      for(let i=0;i<5&&!old;i++){const L=await api('GET','/channels/'+V.ch+'/messages?limit=100'+(before?'&before='+before:''));old=pick(L);if(L.length<100)break;before=L[L.length-1].id;}
      if(!old){console.log('first vote post not found, using the saved votes');return saved;}
      V.old=old.id;fs.writeFileSync(VOTE_FILE,JSON.stringify(V,null,1)+'\n');}
    const live=await readOld(V.ch,old),a=Object.values(live).flat().length,b=Object.values(saved).flat().length;
    if(b&&!a){console.log('first vote post reads empty, using the saved votes');return saved;}
    if(JSON.stringify(live)!==JSON.stringify(saved))fs.writeFileSync(OLD_FILE,JSON.stringify(live)+'\n');console.log('first vote post:',a,'votes (saved',b+')');return live;
  }catch(x){console.log('first vote post not read, using the saved votes:',x.message.slice(0,120));return saved;}}
async function score(V,all){const n={};for(const es of Object.values(all))for(const e of es)n[e]=(n[e]||0)+1;
  const line='📊 **คะแนนตอนนี้** (รวมโหวตรอบก่อน): '+TEAMS.map(([e,t])=>[e,t.replace('ทีม',''),n[e]||0]).sort((a,b)=>b[2]-a[2]).map(([e,t,c])=>`${e} ${t} ${c}`).join(' · ');
  const text=VOTE_TEXT+'\n\n'+line,m=await api('GET','/channels/'+V.ch+'/messages/'+V.msg);
  if(m.content!==text){await api('PATCH','/channels/'+V.ch+'/messages/'+V.msg,{content:text,allowed_mentions:{parse:[]}});console.log('score updated');}}
async function findVote(){const g=await guild(),all=await api('GET','/guilds/'+g.id+'/channels'),me=await api('GET','/users/@me'),room=findCh(all,VOTE_ROOM);if(!room)return null;
  const pins=await api('GET','/channels/'+room.id+'/pins').catch(()=>[]),msgs=(pins||[]).concat(await api('GET','/channels/'+room.id+'/messages?limit=50'));
  const m=msgs.find(x=>x.author&&x.author.id===me.id&&(x.content||'').includes('เชียร์ใครในค่าย'));if(!m)return null;
  const V={ch:room.id,msg:m.id,at:m.timestamp};fs.writeFileSync(VOTE_FILE,JSON.stringify(V,null,1)+'\n');console.log('found the vote post again');return V;}
async function sync(){const V=readJ(VOTE_FILE,null)||await findVote();if(!V||!V.msg){console.log('no vote yet');return;}
  const g=await guild(),me=await api('GET','/users/@me'),roles=await teamRoles(g,false),prev=readJ(STATE_FILE,{}),now={};let add=0,rm=0;
  for(const [e] of TEAMS){if(!roles[e])continue;let after='';
    for(;;){const L=await api('GET','/channels/'+V.ch+'/messages/'+V.msg+'/reactions/'+encodeURIComponent(e)+'?limit=100'+(after?'&after='+after:''));
      for(const u of L){if(u.bot||u.id===me.id)continue;(now[u.id]=now[u.id]||[]).push(e);}
      if(L.length<100)break;after=L[L.length-1].id;}}
  const OLD=await oldVotes(V);for(const [uid,es] of Object.entries(OLD))for(const e of es){now[uid]=now[uid]||[];if(!now[uid].includes(e))now[uid].push(e);}
  for(const [uid,es] of Object.entries(now))for(const e of es)if(roles[e]&&!(prev[uid]||[]).includes(e)){
    try{await api('PUT','/guilds/'+g.id+'/members/'+uid+'/roles/'+roles[e]);add++;}catch(x){console.log('add failed:',x.message.slice(0,120));}await sleep(300);}
  for(const [uid,es] of Object.entries(prev))for(const e of es)if(!(now[uid]||[]).includes(e)&&roles[e]){
    try{await api('DELETE','/guilds/'+g.id+'/members/'+uid+'/roles/'+roles[e]);rm++;}catch(x){console.log('remove failed:',x.message.slice(0,120));}await sleep(300);}
  if(JSON.stringify(prev)!==JSON.stringify(now))fs.writeFileSync(STATE_FILE,JSON.stringify(now)+'\n');
  console.log('vote sync: +'+add+' roles, -'+rm+' roles, '+Object.keys(now).length+' voters');
  try{await score(V,now);}catch(x){console.log('score failed:',x.message.slice(0,160));}}
const mode=process.argv[2]||'welcome';
(async()=>{if(!TOKEN)throw new Error('no token');if(mode==='peek')return peek();if(mode==='welcome')return welcome(false).then(sync);if(mode==='dry')return welcome(true);if(mode==='setup')return setup().then(sync);if(mode==='import')return importOld().then(sync);throw new Error('unknown mode '+mode);})().catch(e=>{console.error(e.message);process.exit(1);});
