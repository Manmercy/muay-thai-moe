#!/usr/bin/env node
/* Coach Daeng's weekly Discord activity, run by .github/workflows/discord-weekly.yml with the bot token in $DISCORD_COACH_APP.
   node tools/discord-weekly.js prompt    Monday: post this week's challenge, open a thread, make sure the name-consent post is pinned
   node tools/discord-weekly.js judge     Sunday: read the thread, DM a code to everyone who joined (KRUP…), the most ⭐ wins (KRUW…),
                                          announce the winner, add them to discord/fans.json if they said yes to names in the game
   node tools/discord-weekly.js monthly   1st of the month: count who chatted most last month in the chat channel → fans.json
   node tools/discord-weekly.js ranks     every evening: role ladder from chat activity, ping + picture for each promotion
   node tools/discord-weekly.js survey    server look-around → discord/survey.json (totals only)
   node tools/discord-weekly.js codes     print this week's codes (no Discord)
   Channels come from discord/config.json (name or ID). The codes match kruCode() in src/quest.js. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..'),API='https://discord.com/api/v10';
const CFG=JSON.parse(fs.readFileSync(path.join(ROOT,'discord','config.json'),'utf8'));
const PROMPTS=JSON.parse(fs.readFileSync(path.join(ROOT,'discord','weekly-prompts.json'),'utf8'));
const FANS_F=path.join(ROOT,'discord','fans.json');
const TOKEN=process.env.DISCORD_COACH_APP||process.env.DISCORD_BOT_TOKEN;
const MARK='📝 โจทย์ประจำสัปดาห์',CONSENT='✅ ยินดีให้ใส่ชื่อในเกม',STAR='⭐',OK='✅';
/* ---- codes (same as src/quest.js) ---- */
const KRU_EPOCH=Date.UTC(2026,10,30),KRU_SALT='siriCHAI-krudaeng';
const kruWeek=t=>Math.floor(((t||Date.now())+7*3600e3-KRU_EPOCH)/(7*864e5));
function kruCode(wk,tier){let h=0x811c9dc5;const s=KRU_SALT+'|'+wk+'|'+tier;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return 'KRU'+tier+(h.toString(36).toUpperCase()+'00000').slice(0,5);}
/* ---- Discord REST ---- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(method,p,body){for(let tries=0;tries<5;tries++){
  const r=await fetch(API+p,{method,headers:{Authorization:'Bot '+TOKEN,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  if(r.status===429){const j=await r.json().catch(()=>({}));await sleep(((j.retry_after||1)*1000)+250);continue;}
  if(r.status===204)return null;const t=await r.text();if(!r.ok)throw new Error(method+' '+p+' → '+r.status+' '+t.slice(0,300));return t?JSON.parse(t):null;}
  throw new Error('rate limited: '+p);}
async function guild(){const g=await api('GET','/users/@me/guilds');if(!g||!g.length)throw new Error('the bot is not in any server yet');return g[0];}
async function channel(gid,want){if(!want)return null;const all=await api('GET','/guilds/'+gid+'/channels');
  const t=all.filter(c=>c.type===0||c.type===5);return t.find(c=>c.id===want)||t.find(c=>c.name===want)||t.find(c=>c.name.includes(want))||null;}
/* the challenge room: found by name, or made under the category in config (needs Manage Channels) */
async function eventRoom(gid){let ch=await channel(gid,CFG.eventChannel);if(ch)return ch;
  const all=await api('GET','/guilds/'+gid+'/channels'),cat=all.find(c=>c.type===4&&CFG.category&&c.name.includes(CFG.category));
  const af=CFG.after&&all.find(c=>c.type===0&&c.name.includes(CFG.after));
  ch=await api('POST','/guilds/'+gid+'/channels',{name:CFG.eventName||CFG.eventChannel,type:0,parent_id:cat?cat.id:af?af.parent_id:undefined,position:af?af.position+1:undefined,topic:'กิจกรรมประจำสัปดาห์ของครูแดง · ส่งผลงานในเธรด กด ⭐ ให้ผลงานที่ชอบ · ทุกคนที่ร่วมได้โค้ดเศษดาว'});
  console.log('made the challenge room '+ch.name+(cat?' under '+cat.name:''));return ch;}
/* Man: promotions in the chat room were too busy — they go to their own read-only room (made once, next to the tips room) */
async function rankRoom(gid){let ch=await channel(gid,CFG.rankRoom);if(ch)return ch;const all=await api('GET','/guilds/'+gid+'/channels'),me=await api('GET','/users/@me');
  const af=all.find(c=>c.type===0&&CFG.eventChannel&&c.name.includes(CFG.eventChannel))||all.find(c=>c.type===0&&CFG.after&&c.name.includes(CFG.after));
  ch=await api('POST','/guilds/'+gid+'/channels',{name:CFG.rankName||CFG.rankRoom,type:0,parent_id:af?af.parent_id:undefined,position:af?af.position+1:undefined,
    topic:'ครูแดงประกาศเลื่อนขั้นทุกเย็น · มาคุยในค่ายบ่อย ๆ แล้วขั้นจะขึ้นเอง',
    permission_overwrites:[{id:gid,type:0,deny:String(2048)},{id:me.id,type:1,allow:String(1024|2048|16384|32768|65536)}]});
  console.log('made the rank room '+ch.name);return ch;}
/* the chat room to count: from config, or the busiest text room of the last 2 weeks */
async function chatRoom(gid,skip){if(CFG.chatChannel&&CFG.chatChannel!=='auto')return channel(gid,CFG.chatChannel);
  const all=(await api('GET','/guilds/'+gid+'/channels')).filter(c=>c.type===0&&c.id!==skip);let best=null,bn=-1;const since=Date.now()-14*864e5;
  for(const c of all){let n=0;try{const b=await api('GET','/channels/'+c.id+'/messages?limit=100');n=(b||[]).filter(m=>!m.author.bot&&Date.parse(m.timestamp)>=since).length;}catch(e){continue;}if(n>bn){bn=n;best=c;}}
  if(best)console.log('chat room: '+best.name+' ('+bn+' recent messages)');return best;}
async function history(cid,afterMs,cap){const out=[];let before=null;while(out.length<(cap||3000)){
  const q='/channels/'+cid+'/messages?limit=100'+(before?'&before='+before:'');const b=await api('GET',q);if(!b||!b.length)break;
  for(const m of b){if(Date.parse(m.timestamp)<afterMs)return out;out.push(m);}before=b[b.length-1].id;}return out;}
const who=u=>u.global_name||u.username;
const BAD=/(ควย|เหี้ย|สัส|เย็ด|หี|แตด|fuck|shit|bitch|dick|porn|nazi)/i;
function cleanName(s){s=String(s||'').normalize('NFC').replace(/[^฀-๿a-zA-Z0-9 ._\-]/g,'').replace(/\s+/g,' ').trim().slice(0,20);return s.length>=2&&!BAD.test(s)?s:'';}
/* ---- fans.json ---- */
function readFans(){try{return JSON.parse(fs.readFileSync(FANS_F,'utf8'));}catch(e){return {v:0,updated:'',wall:[],news:[]};}}
const hid=id=>crypto.createHash('sha256').update('mtm|'+id).digest('hex').slice(0,12); /* fans.json is public: keep a hash, not the Discord ID */
function addFan(F,uid,name,why){const n=cleanName(name),id=hid(uid);if(!n)return false;F.wall=F.wall||[];F.news=F.news||[];
  const old=F.wall.find(x=>x.id===id);if(old){old.n=n;if(why==='win')old.why='win';}else F.wall.push({id,n,why});
  if(!F.news.some(x=>x.id===id))F.news.push({id,n});if(F.wall.length>40)F.wall.splice(0,F.wall.length-40);if(F.news.length>24)F.news.splice(0,F.news.length-24);return true;}
function saveFans(F){F.v=(F.v||0)+1;F.updated=new Date().toISOString().slice(0,10);fs.writeFileSync(FANS_F,JSON.stringify(F,null,1)+'\n');console.log('fans.json updated: '+F.wall.length+' names');}
async function consentIds(cid){const pins=await api('GET','/channels/'+cid+'/pins');const me=await api('GET','/users/@me');
  const p=(pins||[]).find(m=>m.author.id===me.id&&m.content.includes(CONSENT));if(!p)return {ids:new Set(),pin:null};
  const ids=new Set();let after='0';for(;;){const b=await api('GET','/channels/'+cid+'/messages/'+p.id+'/reactions/'+encodeURIComponent(OK)+'?limit=100&after='+after);if(!b||!b.length)break;b.forEach(u=>ids.add(u.id));after=b[b.length-1].id;if(b.length<100)break;}
  return {ids,pin:p};}
async function ensureConsent(cid){const c=await consentIds(cid);if(c.pin)return;
  const m=await api('POST','/channels/'+cid+'/messages',{content:CONSENT+'\nกด ✅ ที่ข้อความนี้ ถ้ายินดีให้ครูแดงเอาชื่อ Discord ของคุณไปใส่ในเกม (ข่าวตำบล · กำแพงแฟนค่าย) เวลาชนะกิจกรรมหรือเป็นขาประจำห้องคุยเล่น\nเปลี่ยนใจเมื่อไหร่ก็กด ✅ ออกได้ รอบอัปเดตถัดไปชื่อจะหายไปเอง'});
  await api('PUT','/channels/'+cid+'/messages/'+m.id+'/reactions/'+encodeURIComponent(OK)+'/@me');await api('PUT','/channels/'+cid+'/pins/'+m.id);}
async function dm(uid,text){try{const c=await api('POST','/users/@me/channels',{recipient_id:uid});await api('POST','/channels/'+c.id+'/messages',{content:text});return true;}catch(e){console.log('DM failed for '+uid+': '+e.message.slice(0,80));return false;}}
/* ---- modes ---- */
async function prompt(){const g=await guild(),ch=await eventRoom(g.id);
  await ensureConsent(ch.id);const wk=kruWeek(),P=PROMPTS[((wk%PROMPTS.length)+PROMPTS.length)%PROMPTS.length];
  /* the workflow tries three times in case GitHub skips a run: stop if this week's challenge is already up */
  {const me=await api('GET','/users/@me'),r=await history(ch.id,Date.now()-6*864e5,200);if(r.some(m=>m.author.id===me.id&&m.content.startsWith(MARK)&&m.content.includes('สัปดาห์ที่ '+(wk+1)))){console.log('this week\'s challenge is already posted');return;}}
  const m=await api('POST','/channels/'+ch.id+'/messages',{content:MARK+' · สัปดาห์ที่ '+(wk+1),embeds:[{title:P.t,description:P.b+'\n\n**กติกา**\n• ส่งผลงานในเธรดใต้ข้อความนี้ถึงคืนวันอาทิตย์ 2 ทุ่ม\n• กด '+STAR+' ให้ผลงานที่ชอบ ผลงานที่ได้ '+STAR+' มากที่สุดชนะ\n• ทุกคนที่ร่วมได้โค้ดเศษดาวทาง DM · ผู้ชนะได้โค้ดใหญ่ และได้ชื่อขึ้นกำแพงแฟนค่ายในเกม (ถ้ากด ✅ ในโพสต์ปักหมุดไว้)',color:0xD94B3D,footer:{text:'ครูแดง · ค่ายศิริชัย'}}]});
  await api('POST','/channels/'+ch.id+'/messages/'+m.id+'/threads',{name:'ส่งผลงาน · สัปดาห์ที่ '+(wk+1),auto_archive_duration:10080});
  console.log('prompt posted: week '+(wk+1)+' · '+P.t);}
async function judge(){const g=await guild(),ch=await eventRoom(g.id);
  const me=await api('GET','/users/@me'),wk=kruWeek(),since=Date.now()-7*864e5;
  const recent=await history(ch.id,since,300),pm=recent.find(m=>m.author.id===me.id&&m.content.startsWith(MARK)&&m.content.includes('สัปดาห์ที่ '+(wk+1)));
  if(!pm){console.log('no prompt this week — nothing to judge');return;}
  if(recent.some(m=>m.author.id===me.id&&((m.content||'').includes('🏆 ผู้ชนะกิจกรรมสัปดาห์ที่ '+(wk+1)+' ')||(m.content||'').includes('[สัปดาห์ที่ '+(wk+1)+']')))){console.log('this week is already judged');return;}
  const P=PROMPTS[((wk%PROMPTS.length)+PROMPTS.length)%PROMPTS.length];
  const msgs=(await history(pm.id,since,2000)).filter(m=>!m.author.bot);
  const ok=m=>P.need==='img'?(m.attachments||[]).some(a=>/^image\//.test(a.content_type||'')||/\.(png|jpe?g|gif|webp)$/i.test(a.filename||'')):(m.content||'').trim().length>=5;
  const entries=msgs.filter(ok),people=new Map();for(const m of entries)if(!people.has(m.author.id))people.set(m.author.id,m.author);
  if(!people.size){await api('POST','/channels/'+ch.id+'/messages',{content:'สัปดาห์นี้ยังไม่มีใครส่งผลงานเลย ครูรอสัปดาห์หน้านะ 🥊 [สัปดาห์ที่ '+(wk+1)+']'});console.log('no entries');return;}
  const stars=m=>{const r=(m.reactions||[]).find(x=>x.emoji&&x.emoji.name===STAR);return r?r.count-(r.me?1:0):0;};
  let best=null;for(const m of entries)if(!best||stars(m)>stars(best)||(stars(m)===stars(best)&&Date.parse(m.timestamp)<Date.parse(best.timestamp)))best=m;
  const W=best.author,cP=kruCode(wk,'P'),cW=kruCode(wk,'W');let sent=0;
  for(const [id,u] of people){const win=id===W.id;
    if(await dm(id,win?`🏆 ผลงานของคุณได้ ${STAR} มากที่สุดในกิจกรรมสัปดาห์นี้! โค้ดผู้ชนะ: **${cW}** (เศษดาว ✦ 100)\nและโค้ดร่วมกิจกรรม: **${cP}** (เศษดาว ✦ 30)\nกรอกในเกมที่ ตั้งค่า → กรอกโค้ด ใช้ได้ถึงสิ้นสัปดาห์หน้า — ครูแดง`:`ขอบคุณที่มาร่วมกิจกรรมสัปดาห์นี้นะ โค้ดของคุณ: **${cP}** (เศษดาว ✦ 30)\nกรอกในเกมที่ ตั้งค่า → กรอกโค้ด ใช้ได้ถึงสิ้นสัปดาห์หน้า — ครูแดง`))sent++;await sleep(400);}
  const {ids}=await consentIds(ch.id),F=readFans(),named=ids.has(W.id)&&addFan(F,W.id,who(W),'win');if(named)saveFans(F);
  await api('POST','/channels/'+ch.id+'/messages',{content:`🏆 ผู้ชนะกิจกรรมสัปดาห์ที่ ${wk+1} คือ <@${W.id}> ได้ ${stars(best)} ${STAR}!\nขอบคุณทุกคนที่ร่วมสนุก ${people.size} คน ครูส่งโค้ดเศษดาวให้ทาง DM แล้ว (ใครไม่ได้ ลองเปิดรับ DM จากสมาชิกในเซิร์ฟเวอร์ แล้วทักแอดมินนะ)`+(named?'\nชื่อผู้ชนะจะขึ้นกำแพงแฟนค่ายในเกม รอบอัปเดตนี้เลย 🧱':''),allowed_mentions:{users:[W.id]}});
  console.log('judged: '+people.size+' entries, winner '+who(W)+', DMs '+sent);}
async function monthly(){const g=await guild(),ev=await eventRoom(g.id),ch=await chatRoom(g.id,ev.id);if(!ch)throw new Error('no chat room found');
  {const me=await api('GET','/users/@me'),r=await history(ev.id,Date.now()-2*864e5,200);if(r.some(m=>m.author.id===me.id&&(m.content||'').startsWith('📣 ขาประจำห้องคุยเล่นเดือนที่แล้ว'))){console.log('this month is already done');return;}}
  const since=Date.now()-31*864e5,msgs=(await history(ch.id,since,8000)).filter(m=>!m.author.bot&&(m.content||'').trim().length>=8);
  const per=new Map(),day=new Map();for(const m of msgs){const d=m.author.id+'|'+m.timestamp.slice(0,10);const c=day.get(d)||0;if(c>=20)continue;day.set(d,c+1);
    const o=per.get(m.author.id)||{u:m.author,n:0};o.n++;per.set(m.author.id,o);}
  const {ids}=await consentIds(ev.id),top=[...per.values()].filter(o=>o.n>=15).sort((a,b)=>b.n-a.n).slice(0,10),F=readFans();let added=0;
  for(const o of top){if(added>=5)break;if(ids.has(o.u.id)&&addFan(F,o.u.id,who(o.u),'chat'))added++;}
  if(added)saveFans(F);
  const list=top.slice(0,5).map((o,i)=>`${i+1}. ${cleanName(who(o.u))||'(ชื่อไม่แสดง)'}`).join('\n');
  if(top.length)await api('POST','/channels/'+ev.id+'/messages',{content:'📣 ขาประจำห้องคุยเล่นเดือนที่แล้ว\n'+list+'\nขอบคุณที่ทำให้ค่ายคึกคักนะ'+(added?' · คนที่กด ✅ ไว้ ชื่อจะขึ้นกำแพงแฟนค่ายในเกม 🧱':''),allowed_mentions:{parse:[]}});
  console.log('monthly: '+top.length+' regulars, '+added+' added to the wall');}
/* survey: a look around the server for designing role rewards — only totals and role/room names, no usernames (the repo is public) */
async function survey(){const g=await guild(),roles=await api('GET','/guilds/'+g.id+'/roles'),chs=(await api('GET','/guilds/'+g.id+'/channels'));
  const cats=Object.fromEntries(chs.filter(c=>c.type===4).map(c=>[c.id,c.name]));const since=Date.now()-120*864e5,per=new Map(),rooms=[];let members=null;
  for(const c of chs.filter(c=>c.type===0||c.type===5)){let m=[];try{m=await history(c.id,since,1500);}catch(e){rooms.push({room:c.name,cat:cats[c.parent_id]||'',read:false});continue;}
    const hu=m.filter(x=>!x.author.bot);rooms.push({room:c.name,cat:cats[c.parent_id]||'',msgs:hu.length,people:new Set(hu.map(x=>x.author.id)).size});
    for(const x of hu){const o=per.get(x.author.id)||{n:0,days:new Set(),first:x.timestamp};o.n++;o.days.add(x.timestamp.slice(0,10));if(x.timestamp<o.first)o.first=x.timestamp;per.set(x.author.id,o);}}
  try{const list=await api('GET','/guilds/'+g.id+'/members?limit=1000');members={total:list.length,byRole:{}};for(const mb of list)if(!mb.user.bot)for(const r of mb.roles)members.byRole[r]=(members.byRole[r]||0)+1;}catch(e){members={error:'members list needs the Server Members intent'};}
  const A=[...per.values()],bucket=(k,t)=>A.filter(o=>o[k]>=t).length;
  const out={when:new Date().toISOString().slice(0,10),window_days:120,
    roles:roles.filter(r=>r.name!=='@everyone').sort((a,b)=>b.position-a.position).map(r=>({name:r.name,position:r.position,managed:r.managed,members:members&&members.byRole?members.byRole[r.id]||0:null})),
    rooms:rooms.sort((a,b)=>(b.msgs||0)-(a.msgs||0)),
    people:{active:A.length,msgs_5:bucket('n',5),msgs_20:bucket('n',20),msgs_50:bucket('n',50),msgs_100:bucket('n',100),msgs_300:bucket('n',300),days_3:A.filter(o=>o.days.size>=3).length,days_7:A.filter(o=>o.days.size>=7).length,days_15:A.filter(o=>o.days.size>=15).length,days_30:A.filter(o=>o.days.size>=30).length},
    members_total:members&&members.total||null,note:members&&members.error||''};
  fs.writeFileSync(path.join(ROOT,'discord','survey.json'),JSON.stringify(out,null,1)+'\n');console.log('survey written: '+out.roles.length+' roles, '+rooms.length+' rooms, '+A.length+' active people');}
/* ranks: the role ladder (Man: who gets a role or a level gets a ping and a picture).
   Counts every room since the server began: messages of 8+ characters and the days someone talked. Roles only go up;
   a new level replaces the one below it. ⭐ legend is given by hand and never touched. Runs every evening. */
const SITE='https://manmercy.github.io/muay-thai-moe/',INTRO='📢 ระบบใหม่ของค่ายศิริชัย';
const RANK_TXT={fair:'ขึ้นเวทีงานวัดแล้ว! เสียงเชียร์ดังลั่น ครูแดงพยักหน้าให้หนึ่งที',tambon:'ชื่อเริ่มติดปากคนในตำบล ผู้ใหญ่จำนงค์ประกาศเสียงตามสายแล้ว',amphoe:'ขาประจำค่ายตัวจริง ครูแดงจำชื่อได้ไม่ต้องดูโพย',prov:'หนึ่งในเสาหลักของค่ายศิริชัย ทั้งค่ายยืนปรบมือ',artist:'ผลงานได้ขึ้นบอร์ดหน้าค่ายแล้ว ใบหยกขอดูใกล้ ๆ'};
async function ranks(){const g=await guild(),roles=await api('GET','/guilds/'+g.id+'/roles'),chs=await api('GET','/guilds/'+g.id+'/channels');
  const R=n=>roles.find(r=>r.name.includes(n)),L=(CFG.ladder||[]).map(x=>({...x,r:R(x.role)})).filter(x=>x.r),legend=CFG.legend&&R(CFG.legend),art=CFG.artist&&R(CFG.artist.role);
  if(!L.length){console.log('no ladder roles found');return;}
  const per=new Map(),artists=new Set();
  for(const c of chs.filter(c=>c.type===0||c.type===5)){let m=[];try{m=await history(c.id,0,20000);}catch(e){continue;}
    for(const x of m){if(x.author.bot||x.webhook_id)continue;const o=per.get(x.author.id)||{u:x.author,n:0,days:new Set()};
      if((x.content||'').trim().length>=8){o.n++;o.days.add(x.timestamp.slice(0,10));}per.set(x.author.id,o);
      if(art&&CFG.artist.room&&c.name.includes(CFG.artist.room)&&(x.attachments||[]).some(a=>/^image\//.test(a.content_type||'')||/\.(png|jpe?g|gif|webp)$/i.test(a.filename||'')))artists.add(x.author.id);}}
  const up=new Map(),add=(k,id)=>{if(!up.has(k))up.set(k,[]);up.get(k).push(id);};let fail=0;
  for(const [id,o] of per){let tier=-1;L.forEach((t,i)=>{if(o.n>=t.msgs&&o.days.size>=t.days)tier=i;});
    const wantArt=artists.has(id);if(tier<1&&!wantArt)continue;
    let mb;try{mb=await api('GET','/guilds/'+g.id+'/members/'+id);}catch(e){continue;} /* left the server */
    const have=new Set(mb.roles);let cur=-1;L.forEach((t,i)=>{if(have.has(t.r.id))cur=i;});
    if(tier>=1&&tier>cur&&!(legend&&have.has(legend.id))){const t=L[tier];
      try{await api('PUT','/guilds/'+g.id+'/members/'+id+'/roles/'+t.r.id);for(const lo of L.slice(0,tier))if(have.has(lo.r.id))await api('DELETE','/guilds/'+g.id+'/members/'+id+'/roles/'+lo.r.id);add(t.key,id);}
      catch(e){fail++;console.log('role failed: '+e.message.slice(0,120));}await sleep(300);}
    if(wantArt&&art&&!have.has(art.id)){try{await api('PUT','/guilds/'+g.id+'/members/'+id+'/roles/'+art.id);add('artist',id);}catch(e){fail++;}await sleep(300);}}
  const room=CFG.rankRoom?await rankRoom(g.id):await chatRoom(g.id,null);let posted=0;
  /* the first time, Kru Daeng explains the roles and the weekly challenge in the rank room (pinned) */
  if(room){const me=await api('GET','/users/@me'),last=await api('GET','/channels/'+room.id+'/messages?limit=100');
    if(!(last||[]).some(m=>m.author.id===me.id&&(m.content||'').includes(INTRO))){const lad=L.slice(1).map(t=>t.r.name+' — '+t.msgs+' ข้อความ · '+t.days+' วัน').join('\n');
      const im=await api('POST','/channels/'+room.id+'/messages',{content:INTRO,embeds:[{title:'ครูแดงขอประกาศ 🥊',color:0xD94B3D,
        description:'ใครมาคุยในค่ายบ่อย ๆ ครูจะเลื่อนขั้นให้เองทุกเย็น แล้วมาประกาศในห้องนี้\n\n**ขั้นของค่าย** (นับข้อความที่ยาวหน่อย + จำนวนวันที่แวะมา)\n'+lad+'\n'+(legend?legend.name+' — ครูให้เอง\n':'')+(art?'\n'+art.name+' — เคยลงรูปในห้องแฟนอาร์ต\n':'')+'\nพิมพ์รัว ๆ วันเดียวไม่ช่วยนะ มาคุยกันบ่อย ๆ ดีกว่า 😄',footer:{text:'ค่ายศิริชัย · Muay Thai Moe'}}]});try{await api('PUT','/channels/'+room.id+'/pins/'+im.id);}catch(e){}await sleep(800);}}
  if(room)for(const k of ['prov','amphoe','tambon','fair','artist']){const ids=up.get(k);if(!ids)continue;const role=k==='artist'?art:L.find(t=>t.key===k).r;
    await api('POST','/channels/'+room.id+'/messages',{content:'🔔 '+ids.map(i=>'<@'+i+'>').join(' ')+(ids.length>1?' ได้เลื่อนขั้นเป็น ':' ได้เลื่อนขั้นเป็น ')+'**'+role.name+'**!',
      embeds:[{title:'ครูแดงประกาศ · '+role.name,description:RANK_TXT[k]+(k==='artist'?'':'\nคุยต่อไปเรื่อย ๆ นะ ขั้นต่อไปรออยู่'),color:role.color||0xE8B84A,image:{url:SITE+'discord/rank/'+k+'.jpg'},footer:{text:'ค่ายศิริชัย · Muay Thai Moe'}}],
      allowed_mentions:{users:ids}});posted++;await sleep(800);}
  console.log('ranks: '+per.size+' people counted, '+[...up.values()].flat().length+' promotions in '+posted+' posts'+(fail?', '+fail+' failed (is the bot role above the ladder roles?)':''));}
/* ---- main ---- */
/* ---- Man (3 Dec 2026): Christmas camp-decorating contest, 4 Dec 2026 – 4 Jan 2027 ----
   xopen   make/find the contest room, post + pin the rules, dress the bot as Santa
   xjudge  (5 Jan) draws 3 among the Discord posters and the cards sent from the game, writes discord/xdraw.json (told in the game), DMs the Discord people;
           xresult then posts it on Discord (no camp names) — everyone who posted a picture gets XCAMP… by DM; 3 random posters get their own XBEST… code;
           only SHA-256 hashes of those go into discord/xbest.json (the game checks them); the bot takes the Santa hat off
   xscan   every 2 h during the event: new posters get the role 🎄 อวดค่ายคริสต์มาส, a ✅ and the participant code by DM (discord/xmas.json keeps hashed ids)
   xannounce  4 Dec (run by xopen): Coach Daeng posts the event + poster in the announcement room
   xcodes  print the participant code (no Discord) */
const XC_SALT='siriCHAI-xmascamp',XC_FROM=Date.UTC(2026,11,3,17),XC_TAG='🎄 แต่งค่ายคริสต์มาส',XC_DONE='🏆 ผลประกวดแต่งค่ายคริสต์มาส';
function xcampCode(){let h=0x811c9dc5;const t=XC_SALT+'|all';for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return 'XCAMP'+(h.toString(36).toUpperCase()+'00000').slice(0,5);}
const XB_F=path.join(ROOT,'discord','xbest.json');
/* who already got the participant code / role (hashed Discord ids — the repo is public) */
const XS_F=path.join(ROOT,'discord','xmas.json');
const xsLoad=()=>{try{return JSON.parse(fs.readFileSync(XS_F,'utf8'));}catch(e){return {done:[],asked:[]};}};
const xsSave=X=>{X.updated=new Date().toISOString().slice(0,16);fs.writeFileSync(XS_F,JSON.stringify(X,null,1)+'\n');};
const xh=id=>crypto.createHash('sha256').update('mtm-xmas|'+id).digest('hex').slice(0,20);
const xPic=m=>(m.attachments||[]).some(a=>/^image\//.test(a.content_type||'')||/\.(png|jpe?g|gif|webp)$/i.test(a.filename||''))||/https?:\/\/\S+/.test(m.content||'');
const XROLE=CFG.xmasRole||'🎄 อวดค่ายคริสต์มาส';
async function xRole(gid){const R=await api('GET','/guilds/'+gid+'/roles');let r=(R||[]).find(x=>x.name===XROLE);
  if(!r){try{r=await api('POST','/guilds/'+gid+'/roles',{name:XROLE,color:0xc8283c,hoist:false,mentionable:false});console.log('made role '+XROLE);}catch(e){console.log('cannot make role: '+e.message.slice(0,100));return null;}}return r;}
const xThanks=()=>`🎄 ครูเห็นค่ายของเราแล้ว สวยมาก! ขอบคุณที่มาอวดนะ\nโค้ดร่วมกิจกรรม: **${xcampCode()}** (เศษดาว ✦ 130)\nใส่โค้ดในเกม: ตั้งค่า › ใส่โค้ด\n\nวันที่ 5 ม.ค. ครูจะสุ่ม 3 ค่ายรับรางวัล "ค่ายสวยประจำคริสต์มาส 2026" ถ้าได้ ครูจะทักมาอีกรอบนะ`;
/* every two hours during the event: new posters get the role, a ✅ on their post and the code by DM */
async function xscan(){const g=await guild(),ch=await channel(g.id,CFG.xmasChannel||'แต่งค่ายคริสต์มาส');if(!ch){console.log('contest room not open yet (xopen makes it) — skipped');return;}const me=await api('GET','/users/@me'),gd=await api('GET','/guilds/'+g.id);
  const staff=new Set([gd&&gd.owner_id,me.id,...(CFG.xmasExclude||[])]),X=xsLoad(),done=new Set(X.done),asked=new Set(X.asked||[]),role=await xRole(g.id);
  const msgs=await history(ch.id,XC_FROM,6000),seen=new Set();let n=0,fail=0;
  for(const m of msgs.slice().reverse()){if(m.author.bot||staff.has(m.author.id)||!xPic(m)||seen.has(m.author.id))continue;seen.add(m.author.id);const h=xh(m.author.id);if(done.has(h))continue;
    if(role)try{await api('PUT','/guilds/'+g.id+'/members/'+m.author.id+'/roles/'+role.id);}catch(e){console.log('role failed: '+e.message.slice(0,80));}
    try{await api('PUT','/channels/'+ch.id+'/messages/'+m.id+'/reactions/'+encodeURIComponent('✅')+'/@me');}catch(e){}
    if(await dm(m.author.id,xThanks())){done.add(h);n++;}
    else if(!asked.has(h)){asked.add(h);fail++;await api('POST','/channels/'+ch.id+'/messages',{content:`<@${m.author.id}> ครูส่งโค้ดทาง DM ไม่ได้ ช่วยเปิด "รับข้อความจากสมาชิกเซิร์ฟเวอร์" แล้วรอรอบหน้านะ ครูจะลองส่งใหม่ทุก 2 ชั่วโมง`,allowed_mentions:{users:[m.author.id]},message_reference:{message_id:m.id}});}
    await sleep(500);}
  X.done=[...done];X.asked=[...asked];X.posters=Math.max(X.posters||0,seen.size);xsSave(X);console.log('xscan: '+seen.size+' posters, '+n+' new codes sent, '+fail+' asked to open DMs');}
async function botPerms(gid,uid){const roles=await api('GET','/guilds/'+gid+'/roles'),mem=await api('GET','/guilds/'+gid+'/members/'+uid),R=new Map(roles.map(r=>[r.id,r]));
  const mine=[gid,...mem.roles];let base=0n;for(const id of mine){const r=R.get(id);if(r)base|=BigInt(r.permissions);}
  console.log('bot roles: '+mine.map(id=>(R.get(id)||{}).name).join(', ')+(base&8n?' (administrator)':''));
  return c=>{if(base&8n)return base;let p=base;const ow=c.permission_overwrites||[],f=t=>ow.find(o=>o.id===t);
    const e=f(gid);if(e)p=(p&~BigInt(e.deny))|BigInt(e.allow);let al=0n,de=0n;for(const o of ow)if(o.type===0&&o.id!==gid&&mem.roles.includes(o.id)){al|=BigInt(o.allow);de|=BigInt(o.deny);}
    p=(p&~de)|al;const m=ow.find(o=>o.type===1&&o.id===uid);if(m)p=(p&~BigInt(m.deny))|BigInt(m.allow);return p;};}
/* Man (4 Dec): the event code in the event-code room, with the code picture */
async function xcode(){const g=await guild(),all=await api('GET','/guilds/'+g.id+'/channels'),me=await api('GET','/users/@me');
  const keys=(CFG.codeRoom?[CFG.codeRoom]:['โค้ด','code','Code','CODE']),cands=all.filter(c=>(c.type===0||c.type===5)&&keys.some(k=>c.name.toLowerCase().includes(k.toLowerCase())));
  if(!cands.length){console.log('no code room (name with โค้ด / code) — set "codeRoom" in discord/config.json');console.log('rooms: '+all.filter(c=>c.type===0||c.type===5).map(c=>c.name).join(' | '));return;}
  const P=await botPerms(g.id,me.id);let ch=null;
  for(const c of cands){const q=P(c),has=b=>(q&b)===b||(q&8n)===8n;console.log(`room "${c.name}" id ${c.id}: view ${has(1n<<10n)} · send ${has(1n<<11n)} · embed ${has(1n<<14n)}`);if(!ch&&has(1n<<10n)&&has(1n<<11n))ch=c;}
  if(!ch){console.log('the bot cannot post in the code room');process.exitCode=1;return;}
  const recent=await api('GET','/channels/'+ch.id+'/messages?limit=30');if((recent||[]).some(m=>m.author.id===me.id&&(m.content||'').includes('XMASMOE69'))){console.log('code already posted in '+ch.name);return;}
  await api('POST','/channels/'+ch.id+'/messages',{content:`@everyone\n🎟️ **โค้ดอีเวนต์คริสต์มาส "ซานต้าค่ายศิริชัย"**\n# XMASMOE69\nใส่ในเกม: **ตั้งค่า › ใส่โค้ด** จดหมายจากครูนุช โรงเรียนบ้านดอยหอม จะเข้ากล่องทันที แล้วไปเป็นซานต้ากันได้เลย 🎅\nใช้ได้ 4 ธ.ค. – 4 ม.ค. · เซฟละ 1 ครั้ง\n\nถ้าขึ้นว่าโค้ดไม่ถูก ปิดเกมแล้วเปิดใหม่ (หรือรีเฟรชหน้าเว็บ) ให้โหลดเวอร์ชันล่าสุดก่อนนะ\nเล่นได้ที่ ${SITE}`,
    embeds:[{color:0xc8283c,image:{url:SITE+'discord/news/xmas_code.jpg'}}],allowed_mentions:{parse:['everyone']}});console.log('code posted in '+ch.name);}
/* Man (4 Dec): the gift game became replayable and the round-up opens earlier — fix the announcement in place (an edit sends no ping) */
async function xfix(){const g=await guild(),all=await api('GET','/guilds/'+g.id+'/channels'),me=await api('GET','/users/@me'),want=CFG.announce||'ประกาศ';
  for(const c of all.filter(c=>(c.type===0||c.type===5)&&c.name.includes(want))){const L=await api('GET','/channels/'+c.id+'/messages?limit=30');
    for(const m of (L||[]).filter(m=>m.author.id===me.id&&(m.content||'').includes('XMASMOE69'))){
      const t=m.content.replace('🎁 แจกของขวัญที่โรงเรียน (วันละรอบ)','🎁 แจกของขวัญที่โรงเรียน (เล่นซ้ำได้)').replace('🎅 ล้อมจับซานต้าปลอม (เปิด 25 ธ.ค.)','🎅 ล้อมจับซานต้าปลอม (แจกของถึงขั้นสูงสุดแล้วเปิด)');
      if(t===m.content){console.log('announcement in '+c.name+' is already up to date');continue;}
      await api('PATCH','/channels/'+c.id+'/messages/'+m.id,{content:t,allowed_mentions:{parse:[]}});console.log('fixed the announcement in '+c.name);}}}
/* Man (4 Dec): a mid-event nudge, no @everyone — the fake Santas have shown up at Tha Phae */
async function xmid(){if(!(XMAS_ON()))return console.log('event is over');const g=await guild(),me=await api('GET','/users/@me'),want=CFG.announce||'ประกาศ',all=await api('GET','/guilds/'+g.id+'/channels');
  const ch=all.find(c=>(c.type===0||c.type===5)&&c.name.includes(want));if(!ch)return console.log('no announcement room');
  const L=await api('GET','/channels/'+ch.id+'/messages?limit=30');if((L||[]).some(m=>m.author.id===me.id&&(m.content||'').includes('ซานต้าปลอมโผล่'))){console.log('nudge already posted');return;}
  const room=await channel(g.id,CFG.xmasChannel||'แต่งค่ายคริสต์มาส');
  await api('POST','/channels/'+ch.id+'/messages',{content:`🎅 **แก๊งซานต้าปลอมโผล่ที่ประตูท่าแพแล้วเว้ย!**\nถือกล่องบริจาคเดินเนียนอยู่กลางฝูงคน ครูดูทรงแล้วไม่น่าไว้ใจ\nใครแจกของขวัญถึงขั้น "นวมคู่แรก" แล้ว เปิดจดหมายคริสต์มาสไปล้อมจับได้เลย ชกติดกัน 9 ไฟต์ เก็บเหรียญทองให้ได้!\n\nยังไม่ได้เริ่มอีเวนต์? โค้ด **XMASMOE69** (ตั้งค่า › ใส่โค้ด) · อีเวนต์ถึง 4 ม.ค.${room?`\n📸 อวดค่ายคริสต์มาสยังส่งได้ที่ <#${room.id}> นะ`:""}\n${SITE}`,
    embeds:[{color:0xc8283c,image:{url:SITE+'a/bg_xmas_gate.webp'}}],allowed_mentions:{parse:[]}});console.log('nudge posted in '+ch.name);}
const XMAS_ON=()=>{const t=new Date(Date.now()+7*36e5).toISOString().slice(0,10);return t>="2026-12-04"&&t<="2027-01-04";};
/* 4 Dec: Coach Daeng's announcement with the poster */
async function xannounce(){const g=await guild(),all=await api('GET','/guilds/'+g.id+'/channels'),me=await api('GET','/users/@me');
  const want=CFG.announce||'ประกาศ',cands=all.filter(c=>(c.type===0||c.type===5)&&c.name.includes(want)&&c.name!==CFG.rankName&&!c.name.includes(CFG.rankRoom||'~')).sort((x,y)=>(y.name===want)-(x.name===want));
  if(!cands.length){console.log('no announcement room matching "'+want+'" — set "announce" in discord/config.json');return;}
  /* Man (4 Dec): a 403 said nothing about which permission was missing — work out the bot's own permissions in each matching room and log them */
  const P=await botPerms(g.id,me.id);let ch=null;
  for(const c of cands){const q=P(c),has=b=>(q&b)===b||(q&8n)===8n;
    console.log(`room "${c.name}" id ${c.id} type ${c.type}: view ${has(1n<<10n)} · send ${has(1n<<11n)} · embed ${has(1n<<14n)} · attach ${has(1n<<15n)} · @everyone ${has(1n<<17n)}`);
    if(!ch&&has(1n<<10n)&&has(1n<<11n))ch=c;}
  if(!ch){console.log('the bot cannot post in any matching room (see the lines above)');process.exitCode=1;return;}
  const recent=await api('GET','/channels/'+ch.id+'/messages?limit=30');if((recent||[]).some(m=>m.author.id===me.id&&(m.content||'').includes('XMASMOE69'))){console.log('announcement already posted');return;}
  const room=await xRoom(g.id);
  await api('POST','/channels/'+ch.id+'/messages',{content:`@everyone\n🎄 **อีเวนต์คริสต์มาส "ซานต้าค่ายศิริชัย" เปิดแล้ว!** 4 ธ.ค. – 4 ม.ค.\n\nครูนุชจากโรงเรียนบ้านดอยหอมขอยืมซานต้าหนึ่งค่าย ค่ายเราเลยต้องแต่งชุดแดงไปแจกของขวัญให้เด็ก ๆ ทั้งเดือน ครูเตรียมไว้ให้แล้ว:\n🎁 แจกของขวัญที่โรงเรียน (เล่นซ้ำได้)\n🦌 ไล่จับกวางเรนเดียร์ปลอม\n🎅 ล้อมจับซานต้าปลอม (แจกของถึงขั้นสูงสุดแล้วเปิด)\n🃏 ตู้การ์ดคริสต์มาส 38 ใบ\n🏠 ของแต่งค่ายธีมคริสต์มาส 24 ชิ้น + ค่ายแต่งไฟทั้งค่าย\n\n🎟️ โค้ดรับอีเวนต์: **XMASMOE69** (ตั้งค่า › ใส่โค้ด)\n📸 แต่งค่ายเสร็จแล้วมาอวดกันที่ <#${room.id}> รับโค้ดของขวัญทุกคน และลุ้นรางวัลค่ายสวยประจำคริสต์มาส 3 รางวัล\n\nเล่นได้ที่ ${SITE}`,
    embeds:[{title:'🎄 ซานต้าค่ายศิริชัย · Xmas Event',url:SITE,color:0xc8283c,image:{url:SITE+'discord/news/xmas_poster_h.jpg'}}],allowed_mentions:{parse:['everyone']}});
  console.log('announced in '+ch.name);}

async function xRoom(gid){const want=CFG.xmasChannel||'แต่งค่ายคริสต์มาส';let ch=await channel(gid,want);if(ch)return ch;
  const all=await api('GET','/guilds/'+gid+'/channels'),ev=all.find(c=>c.type===0&&CFG.eventChannel&&c.name.includes(CFG.eventChannel))||all.find(c=>c.type===0&&CFG.rankRoom&&c.name.includes(CFG.rankRoom))||all.find(c=>c.type===0&&CFG.after&&c.name.includes(CFG.after));
  ch=await api('POST','/guilds/'+gid+'/channels',{name:CFG.xmasName||'🎄・แต่งค่ายคริสต์มาส',type:0,parent_id:ev?ev.parent_id:undefined,position:ev?ev.position+1:undefined,
    topic:'อวดค่ายที่แต่งของคริสต์มาส · ส่งรูปได้ถึง 4 ม.ค. · ทุกคนได้โค้ด ครูแดงสุ่ม 3 คนรับรางวัลค่ายสวย'});console.log('made the contest room '+ch.name);return ch;}
async function botAvatar(file){try{const b=fs.readFileSync(path.join(ROOT,'discord','img',file)).toString('base64');await api('PATCH','/users/@me',{avatar:'data:image/png;base64,'+b});console.log('bot avatar → '+file);}catch(e){console.log('avatar not changed: '+e.message.slice(0,120));}}
async function xopen(){const g=await guild(),ch=await xRoom(g.id),me=await api('GET','/users/@me');
  const pins=await api('GET','/channels/'+ch.id+'/pins');if((pins||[]).some(m=>m.author.id===me.id&&(m.content||'').startsWith(XC_TAG))){console.log('rules already pinned');}
  else{const m=await api('POST','/channels/'+ch.id+'/messages',{content:XC_TAG+' · 4 ธ.ค. 2569 – 4 ม.ค. 2570',embeds:[{title:'โชว์ค่ายคริสต์มาสของคุณหน่อย!',color:0xc8283c,
    description:'ครูแดงอยากเห็นค่ายของทุกคนในชุดคริสต์มาส 🎄\n\n**วิธีร่วมสนุก**\n• แต่งค่ายด้วยของคริสต์มาส (หน้าค่าย › แต่งค่าย)\n• กดแชร์ "การ์ดอวดค่าย" หรือแคปหน้าค่าย แล้วโพสต์รูปในห้องนี้\n• แชร์ลงโซเชียลด้วยก็ได้ ติด #MuayThaiMoeXmas แล้วแปะลิงก์ไว้ในห้องนี้\n\n**รางวัล**\n• ทุกคนที่ส่งรูป: ได้โรล 🎄 อวดค่ายคริสต์มาส + โค้ดเศษดาว ✦ 130 ทาง DM (ครูเช็กห้องทุก 2 ชั่วโมง ส่งแล้วจะมี ✅ ที่รูป)\n• 5 ม.ค. ครูสุ่ม 3 คน: กรอบทอง + ฉายา "ค่ายสวยประจำคริสต์มาส 2026" บนการ์ดค่าย และเลือกการ์ดคริสต์มาสได้ 1 ใบ\n\nคนละ 1 สิทธิ์ ส่งใหม่ได้ ครูนับคนไม่ใช่นับรูป · เปิดรับ DM จากสมาชิกเซิร์ฟเวอร์ไว้ด้วยนะ ครูจะได้ส่งโค้ดให้ได้'}]});
    await api('PUT','/channels/'+ch.id+'/pins/'+m.id);console.log('rules posted');}
  await botAvatar('avatar_coach_xmas.png');try{await xannounce();}catch(e){console.log('announce failed: '+e.message.slice(0,120));}}
/* v1.91.469 (Man, 15 Dec): camp cards sent from the game land in the staff-only room 🔒・อวดค่ายจากในเกม (posted by the game server as this bot).
   Those camps join the same draw. Their prize is delivered in the game: only SHA-256 hashes of winning camp ids go to discord/xwin.json (public repo),
   and they are never named in the public announcement (they chose to send privately). */
const XW_F=path.join(ROOT,'discord','xwin.json');
async function xGameEntries(gid,meId){const chs=await api('GET','/guilds/'+gid+'/channels');const ch=(chs||[]).find(c=>c.type===0&&c.name.includes('อวดค่ายจากในเกม'));
  if(!ch){console.log('no in-game camp-card room yet');return new Map();}
  /* newest first, so a camp's latest card counts. v1.91.605: the name is shown in the game's draw only when the card says so (an "n" after the version); cards sent before that were promised that nobody sees the name */
  const msgs=await history(ch.id,XC_FROM,6000),E=new Map(),skip=new Set();
  for(const m of msgs){if(m.author.id!==meId)continue;for(const e of (m.embeds||[])){const f=(e.footer&&e.footer.text)||'';const k=/ค่าย ([a-z0-9]{20})/.exec(f);if(k&&xcSkip(k[1]))skip.add(k[1]);
    else if(k&&!E.has(k[1])){const n=/ผู้จัดการ \*\*(.+?)\*\*/.exec(e.description||'');E.set(k[1],{name:/ v[\d.]+n( |$)/.test(f)&&n?cleanName(n[1]):'',t:m.timestamp});}}}
  console.log('in-game entries: '+E.size+' (names shown: '+[...E.values()].filter(x=>x.name).length+', test bots left out: '+skip.size+')');return E;}
/* 24 Dec: read-only list of the in-game cards, to tell test bots from players. The run log is public: no names, camp ids cut to 4 characters */
async function xaudit(){const g=await guild(),me=await api('GET','/users/@me');await xGameEntries(g.id,me.id);const chs=await api('GET','/guilds/'+g.id+'/channels');const ch=(chs||[]).find(c=>c.type===0&&c.name.includes('อวดค่ายจากในเกม'));if(!ch)return;
  for(const m of await history(ch.id,XC_FROM,6000)){if(m.author.id!==me.id)continue;for(const e of (m.embeds||[])){const f=(e.footer&&e.footer.text)||'',k=/ค่าย ([a-z0-9]{20})/.exec(f);if(k)console.log(xcSkip(k[1])?'skip':'card',m.timestamp,k[1].slice(0,4),xcHash(k[1]).slice(0,12),f.replace(/^ค่าย \S+ · /,'').replace('สัปดาห์','week').replace('ผู้เล่น','player'));}}}
const xcSkip=c=>(CFG.xmasSkipCamps||[]).includes(xcHash(c).slice(0,12));
const xcHash=c=>crypto.createHash('sha256').update('mtm-xskip|'+c).digest('hex');
/* v1.91.605 (Man, 30 Dec: "spin the names in the game, every device the same list"): the draw is written to discord/xdraw.json and told in the game (src/xdraw.js); xresult then tells Discord, once the file is really on the site.
   The file being there means the draw is done, so a second run never draws again. It is public: hashes of the camp ids, and names only of those who said yes. */
const XD_F=path.join(ROOT,'discord','xdraw.json'),XR_F=path.join(require('os').tmpdir(),'xresult.json');
const xdHash=c=>crypto.createHash('sha256').update('mtm-xdraw|'+c).digest('hex').slice(0,20);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
async function xjudge(){if(fs.existsSync(XD_F)){console.log('already drawn');return;}
  const now=new Date(Date.now()+7*36e5).toISOString().slice(0,10);if(now<'2027-01-05'){console.log('too early: cards are taken until the end of 4 Jan');return;}
  const g=await guild(),ch=await xRoom(g.id),me=await api('GET','/users/@me');
  const msgs=await history(ch.id,XC_FROM,6000);if(msgs.some(m=>m.author.id===me.id&&(m.content||'').startsWith(XC_DONE))){console.log('already judged');return;}
  const gd=await api('GET','/guilds/'+g.id),staff=new Set([gd&&gd.owner_id,me.id,...(CFG.xmasExclude||[])]);const people=new Map();
  for(const m of msgs)if(!m.author.bot&&!staff.has(m.author.id)&&xPic(m)&&!people.has(m.author.id))people.set(m.author.id,m.author);
  const games=await xGameEntries(g.id,me.id);
  if(!people.size&&!games.size){await api('POST','/channels/'+ch.id+'/messages',{content:XC_DONE+'\nปีนี้ยังไม่มีใครส่งรูปเลย ครูขอบคุณทุกคนที่มาเล่นอีเวนต์นะ 🎄'});await botAvatar('avatar_coach.png');return;}
  /* v1.91.606+ (Man, 30 Dec: "could every save get its own? he did send them"): every camp has its own ticket, but one player wins one big prize at most — camps known to be the same player's (xmasSamePerson) step aside once one of them has won; they still take the consolation prize in the game */
  const same=CFG.xmasSamePerson||[],who1=c=>{const h=xcHash(c).slice(0,12),i=same.findIndex(S=>S.includes(h));return i<0?c:'same'+i;},won=new Set();
  const pool=shuffle([...[...people.keys()].map(id=>({d:id})),...[...games.keys()].map(c=>({c}))]);
  const ids=[...people.keys()];
  const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',code=()=>'XBEST'+Array.from({length:6},()=>AB[crypto.randomInt(AB.length)]).join(''),cP=xcampCode();
  const thanks=`🎄 ขอบคุณที่มาอวดค่ายคริสต์มาสนะ! โค้ดร่วมกิจกรรม: **${cP}** (เศษดาว ✦ 130)\nใส่โค้ดในเกม: ตั้งค่า › ใส่โค้ด`;
  /* Discord winners are drawn among people the bot can reach: a code that can't be delivered is never made (the run log is public, so codes are never printed) */
  const W=[],GW=[],win=[],noDM=[],done=new Set();let sent=0;
  for(const e of pool){if(win.length>=3)break;
    if(e.c){const k=who1(e.c);if(won.has(k))continue;won.add(k);GW.push(e.c);win.push('c'+e.c);continue;}
    const id=e.d,c=code();
    const ok=await dm(id,`🏆 ยินดีด้วย! ครูแดงสุ่มได้ค่ายของคุณเป็น **ค่ายสวยประจำคริสต์มาส 2026**\nโค้ดรางวัลของคุณ: **${c}** (ใช้ได้กับเซฟเดียว อย่าส่งต่อนะ) · ได้กรอบทอง + ฉายาบนการ์ดค่าย และเลือกการ์ดคริสต์มาสได้ 1 ใบ\n(ถ้าโค้ดยังใช้ไม่ได้ รอสัก 5 นาทีแล้วลองใหม่)\n\n`+thanks);
    done.add(id);if(ok){W.push({id,code:c});win.push('d'+id);sent++;}else noDM.push(id);await sleep(400);}
  /* the list every device reads; two camps with the same name are told apart by a number */
  const list=shuffle([...[...games].map(([c,x])=>({k:'c'+c,h:xdHash(c),n:x.name})),...[...people].map(([id,u])=>({k:'d'+id,h:'',n:cleanName(who(u))}))]),cnt={},nth={};
  for(const x of list)if(x.n)cnt[x.n]=(cnt[x.n]||0)+1;for(const x of list)if(x.n&&cnt[x.n]>1){nth[x.n]=(nth[x.n]||0)+1;x.s=x.n+' ('+nth[x.n]+')';}
  fs.writeFileSync(XD_F,JSON.stringify({id:'xmas26',at:now,e:list.map(x=>[x.h,x.s||x.n||0]),w:win.map(k=>list.findIndex(x=>x.k===k))})+'\n');console.log('xdraw.json: '+list.length+' camps, '+win.length+' drawn');
  const X=(()=>{try{return JSON.parse(fs.readFileSync(XB_F,'utf8'));}catch(e){return {h:[]};}})();X.h=[...(X.h||[]),...W.map(w=>crypto.createHash('sha256').update('mtm-xbest|'+w.code).digest('hex'))];
  X.updated=new Date().toISOString().slice(0,10);fs.writeFileSync(XB_F,JSON.stringify(X,null,1)+'\n');console.log('xbest.json: '+X.h.length+' hashes');
  /* for tabs still open on a version older than 1.91.605 */
  const XW=(()=>{try{return JSON.parse(fs.readFileSync(XW_F,'utf8'));}catch(e){return {h:[]};}})();XW.h=[...new Set([...(XW.h||[]),...GW.map(c=>crypto.createHash('sha256').update('mtm-xwin|'+c).digest('hex'))])];
  XW.updated=new Date().toISOString().slice(0,10);fs.writeFileSync(XW_F,JSON.stringify(XW,null,1)+'\n');console.log('xwin.json: '+XW.h.length+' hashes');
  const XD=new Set(xsLoad().done);for(const id of ids){if(done.has(id)||XD.has(xh(id)))continue;if(await dm(id,thanks))sent++;else noDM.push(id);await sleep(400);}
  fs.writeFileSync(XR_F,JSON.stringify({w:W.map(x=>x.id),no:noDM})); /* Discord ids stay on the runner, never in the repo */
  console.log('xjudge: '+people.size+' posters, '+games.size+' in-game, '+W.length+' Discord winners, '+GW.length+' in-game winners, DMs '+sent+', failed '+noDM.length);}
/* after the draw is pushed: wait until the site really serves it, then tell the contest room and the announcement room, each once. No names of camps here — the game tells who won */
async function xresult(){if(!fs.existsSync(XD_F)){console.log('nothing drawn yet');return;}const D=JSON.parse(fs.readFileSync(XD_F,'utf8'));
  let live=false;for(let i=0;i<40&&!live;i++){try{const r=await fetch(SITE+'discord/xdraw.json?t='+Date.now(),{cache:'no-store'});if(r.ok)live=JSON.stringify(await r.json())===JSON.stringify(D);}catch(e){}if(!live)await sleep(+process.env.XR_WAIT||20000);}
  if(!live){console.log('the site does not serve the draw yet — the next run will post');process.exitCode=1;return;}
  const g=await guild(),me=await api('GET','/users/@me'),all=await api('GET','/guilds/'+g.id+'/channels'),want=CFG.announce||'ประกาศ';
  const R=(()=>{try{return JSON.parse(fs.readFileSync(XR_F,'utf8'));}catch(e){return {w:[],no:[]};}})();
  const text=`${XC_DONE} ออกแล้ว!\nครูแดงจับรายชื่อ ${D.w.length} ค่าย จาก ${D.e.length} ค่ายที่ส่งการ์ดมา แต่ครูยังไม่บอกว่าใครได้ 🤫\n\nเปิดเกม › **ตู้จดหมาย** › "ผลค่ายสวยประจำคริสต์มาสออกแล้ว" แล้วมาหมุนดูด้วยกัน\n🏆 ค่ายที่ได้: กรอบทอง ฉายาบนการ์ดค่าย และเลือกการ์ดคริสต์มาส 1 ใบ\n🎁 ค่ายที่ส่งแต่ยังไม่ได้: เศษดาว ✦90\nกดรับในเกมได้เลย ขอบคุณทุกค่ายที่ส่งมานะ\n${SITE}`;
  const room=await xRoom(g.id),ann=all.find(c=>(c.type===0||c.type===5)&&c.name.includes(want)&&c.name!==CFG.rankName&&!c.name.includes(CFG.rankRoom||'~'));
  for(const c of [room,ann]){if(!c)continue;const L=await api('GET','/channels/'+c.id+'/messages?limit=50');if((L||[]).some(m=>m.author.id===me.id&&(m.content||'').includes(XC_DONE))){console.log('already posted in '+c.name);continue;}
    const own=c===room,x=own?(R.w.length?'\n\n'+R.w.map(i=>'<@'+i+'>').join(' ')+' ได้รางวัล ครูส่งโค้ดให้ทาง DM แล้ว':'')+(R.no.length?'\n\nครูส่ง DM ไม่ถึง: '+R.no.map(i=>'<@'+i+'>').join(' ')+' เปิดรับข้อความจากสมาชิกเซิร์ฟเวอร์แล้วทักแอดมินได้เลยนะ':''):'';
    const ping=!own&&CFG.xresultEveryone===true;
    await api('POST','/channels/'+c.id+'/messages',{content:(ping?'@everyone\n':'')+text+x,embeds:[{color:0xf2b632,image:{url:SITE+'discord/news/xdraw_2026.jpg'}}],allowed_mentions:ping?{parse:['everyone']}:{users:own?[...R.w,...R.no].slice(0,100):[]}});console.log('result posted in '+c.name);await sleep(600);}
  await botAvatar('avatar_coach.png');}
/* ---- v1.91.358 (Man 8 Dec): "🛠 เบื้องหลัง & เทคนิค" — a category for behind-the-scenes posts and game-dev talk.
   node tools/discord-weekly.js devroom  → makes whatever is missing (category, 3 rooms) and pins an intro in each. Safe to run again.
   Read-only rooms (devlog, skills): members can't post at top level but can open threads under a post. ---- */
const DEV_CAT='🛠 เบื้องหลัง & เทคนิค',DEV_TAG='📌 ห้องนี้คืออะไร';
const DEV_ROOMS=[
 {name:'📔・เบื้องหลังการทำเกม',topic:'Devlog ของ Muay Thai Moe — ภาพร่าง ภาพก่อน/หลัง และเรื่องที่ไม่ได้อยู่ในแพตช์โน้ต (โพสต์โดยทีมทำเกม · คอมเมนต์ในเธรดได้)',lock:true,
  intro:`${DEV_TAG}\n**เบื้องหลังการทำเกม Muay Thai Moe** 🥊\nตรงนี้ทีมทำเกมจะเล่าเบื้องหลัง เช่น ภาพร่างก่อนลงสี ทำไมฉากนี้ถึงออกมาแบบนี้ สไปรต์คริสต์มาสทำยังไง หรือฟีเจอร์ที่กำลังลองอยู่\n\n• ห้องนี้ทีมทำเกมเป็นคนโพสต์ อยากถามหรือคอมเมนต์ กด **สร้างเธรด** ใต้โพสต์ได้เลย\n• อยากเห็นเบื้องหลังเรื่องไหน บอกได้ในห้อง 🧪・แชร์เทคนิคทำเกม`},
 {name:'🧪・แชร์เทคนิคทำเกม',topic:'คุยเรื่องทำเกม · AI Game Dev · ภาพ สไปรต์ บทพูด ระบบ เครื่องมือ — ใครทำเกมอยู่ มาแลกเทคนิคกัน',lock:false,
  intro:`${DEV_TAG}\n**แชร์เทคนิคทำเกม** 🧪\nห้องสำหรับคนทำเกม หรืออยากเริ่มทำเกม มาแลกเปลี่ยนกัน\n\nคุยอะไรได้บ้าง\n• ใช้ AI ช่วยทำเกม (ภาพ สไปรต์ บทพูด โค้ด เพลง)\n• ปัญหาที่เจอแล้วแก้ได้ หรือยังแก้ไม่ได้\n• โชว์งานที่ทำอยู่ ขอฟีดแบ็ก\n\nกติกาเล็ก ๆ\n• แชร์ได้เต็มที่ ขอแค่ให้เครดิตเจ้าของงานและเจ้าของเทคนิค\n• โปรโมตเกมตัวเองได้ เล่าด้วยว่าทำยังไง จะได้มีประโยชน์กับทุกคน\n• ไม่แชร์ไฟล์ละเมิดลิขสิทธิ์ หรืองานของคนอื่นที่ไม่ได้รับอนุญาต`},
 {name:'🎁・แจก-skill',topic:'Claude Skill และเครื่องมือที่ทีม Muay Thai Moe ใช้จริง แจกฟรี · ถามวิธีใช้ในเธรดใต้โพสต์',lock:true,
  intro:`${DEV_TAG}\n**แจก Skill และเครื่องมือ** 🎁\nSkill ของ Claude ที่ทีมใช้ทำ Muay Thai Moe จริง เอามาแจกฟรีตรงนี้\n\nวิธีใช้คร่าว ๆ\n1. โหลดไฟล์ \`.skill\` หรือ \`SKILL.md\` จากโพสต์\n2. เพิ่มเป็น Skill ใน Claude หรือวางไว้ในโฟลเดอร์ skills ของ Claude Code\n3. สั่งงานตามที่โพสต์บอกได้เลย\n\nสงสัยตรงไหน กด **สร้างเธรด** ใต้โพสต์ของ Skill นั้น\n\n📌 ชิ้นแรกที่กำลังจะมา: **Portrait Face Scale** — วัดขนาดหน้าและจัดตำแหน่งภาพตัวละครในฉากบทพูดให้เท่ากันทุกตัว`},
];
async function devroom(){const g=await guild(),me=await api('GET','/users/@me');let all=await api('GET','/guilds/'+g.id+'/channels');
  let cat=all.find(c=>c.type===4&&c.name===DEV_CAT);
  if(!cat){cat=await api('POST','/guilds/'+g.id+'/channels',{name:DEV_CAT,type:4});console.log('made category '+DEV_CAT);}else console.log('category already there');
  const BOT_ALLOW=String(1024|2048|16384|32768|65536|8192|64),SEND=2048n,THREADS=(1n<<35n)|(1n<<38n);
  for(const R of DEV_ROOMS){all=await api('GET','/guilds/'+g.id+'/channels');let ch=all.find(c=>c.type===0&&c.name===R.name);
    const ow=R.lock?[{id:g.id,type:0,deny:String(SEND),allow:String(THREADS)},{id:me.id,type:1,allow:BOT_ALLOW}]:[{id:me.id,type:1,allow:BOT_ALLOW}];
    if(!ch){ch=await api('POST','/guilds/'+g.id+'/channels',{name:R.name,type:0,parent_id:cat.id,topic:R.topic,permission_overwrites:ow});console.log('made room '+R.name);await sleep(600);}
    else{await api('PATCH','/channels/'+ch.id,{parent_id:cat.id,topic:R.topic,permission_overwrites:ow});console.log('room already there, settings refreshed: '+R.name);}
    const pins=await api('GET','/channels/'+ch.id+'/pins');if((pins||[]).some(m=>m.author.id===me.id&&(m.content||'').startsWith(DEV_TAG))){console.log('  intro already pinned');continue;}
    const m=await api('POST','/channels/'+ch.id+'/messages',{content:R.intro,allowed_mentions:{parse:[]}});
    try{await api('PUT','/channels/'+ch.id+'/pins/'+m.id);console.log('  intro posted + pinned');}catch(e){console.log('  intro posted, pin failed: '+e.message.slice(0,80));}
    await sleep(600);}}
/* Man (9 Dec): a read-only Roadmap room. First run makes the room and posts + pins the picture; later runs edit that same post
   with the new picture (render it with tools/roadmap/render.js, push, then run this) */
const RM_TAG='🗺️ **Roadmap · Muay Thai Moe**';
async function roadmap(){const g=await guild(),me=await api('GET','/users/@me');let all=await api('GET','/guilds/'+g.id+'/channels');
  const want=CFG.roadmapName||'🗺️・roadmap';let ch=all.find(c=>c.type===0&&(c.name===want||c.name.includes('roadmap')));
  if(!ch){const an=all.find(c=>(c.type===0||c.type===5)&&c.name.includes(CFG.announce||'ประกาศ'));
    ch=await api('POST','/guilds/'+g.id+'/channels',{name:want,type:0,parent_id:an?an.parent_id:undefined,position:an?an.position+1:undefined,
      topic:'แผนอัปเดตของเกม · ภาพจะเปลี่ยนทุกครั้งที่แผนขยับ',
      permission_overwrites:[{id:g.id,type:0,deny:String(2048)},{id:me.id,type:1,allow:String(1024|2048|8192|16384|32768|65536)}]});
    console.log('made the roadmap room '+ch.name);}
  const body={content:RM_TAG+'\nแผนอัปเดตที่กำลังจะมา ภาพนี้จะอัปเดตทุกครั้งที่แผนเปลี่ยน\nอยากได้อะไรในเกม บอกได้ในห้องแชตเลย',
    embeds:[{color:0xffc94a,url:SITE,image:{url:SITE+'discord/news/roadmap.png?v='+Date.now()}}],allowed_mentions:{parse:[]}};
  const pins=await api('GET','/channels/'+ch.id+'/pins'),old=(pins||[]).find(m=>m.author.id===me.id&&(m.content||'').startsWith(RM_TAG));
  if(old){await api('PATCH','/channels/'+ch.id+'/messages/'+old.id,body);console.log('roadmap post updated');return;}
  const m=await api('POST','/channels/'+ch.id+'/messages',body);
  try{await api('PUT','/channels/'+ch.id+'/pins/'+m.id);console.log('roadmap posted + pinned');}catch(e){console.log('roadmap posted, pin failed: '+e.message.slice(0,80));}}
(async()=>{const mode=process.argv[2]||'codes';
  if(mode==='xcodes'){console.log('participant',xcampCode());return;}
  if(mode==='codes'){const w=kruWeek();console.log('week',w+1,'participant',kruCode(w,'P'),'winner',kruCode(w,'W'));return;}
  if(!TOKEN){console.log('DISCORD_COACH_APP is not set — skipped');return;}
  if(!CFG.eventChannel&&mode!=='survey'&&mode!=='ranks'){console.log('discord/config.json has no eventChannel yet — skipped');return;}
  if(mode==='devroom')return devroom();if(mode==='roadmap')return roadmap();
  if(mode==='survey')return survey();if(mode==='ranks')return ranks();if(mode==='prompt')return prompt();if(mode==='judge')return judge();if(mode==='monthly')return monthly();
  if(mode==='xopen')return xopen();if(mode==='xjudge')return xjudge();if(mode==='xresult')return xresult();if(mode==='xscan')return xscan();if(mode==='xannounce')return xannounce();if(mode==='xcode')return xcode();if(mode==='xfix')return xfix();if(mode==='xmid')return xmid();if(mode==='xaudit')return xaudit();
  console.log('unknown mode '+mode);})().catch(e=>{console.error(e.message);process.exit(1);});
