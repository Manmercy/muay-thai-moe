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
        description:'ใครมาคุยในค่ายบ่อย ๆ ครูจะเลื่อนขั้นให้เองทุกเย็น แล้วมาประกาศในห้องนี้\n\n**ขั้นของค่าย** (นับข้อความที่ยาวหน่อย + จำนวนวันที่แวะมา)\n'+lad+'\n'+(legend?legend.name+' — ครูให้เอง\n':'')+(art?'\n'+art.name+' — เคยลงรูปในห้องแฟนอาร์ต\n':'')+'\n**ทุกวันจันทร์** ครูตั้งโจทย์ในห้องกิจกรรม ใครร่วมได้โค้ดเศษดาวทาง DM ผลงานที่ได้ ⭐ มากสุดได้โค้ดใหญ่ และได้ชื่อขึ้นกำแพงแฟนค่ายในเกม\n\nพิมพ์รัว ๆ วันเดียวไม่ช่วยนะ มาคุยกันบ่อย ๆ ดีกว่า 😄',footer:{text:'ค่ายศิริชัย · Muay Thai Moe'}}]});try{await api('PUT','/channels/'+room.id+'/pins/'+im.id);}catch(e){}await sleep(800);}}
  if(room)for(const k of ['prov','amphoe','tambon','fair','artist']){const ids=up.get(k);if(!ids)continue;const role=k==='artist'?art:L.find(t=>t.key===k).r;
    await api('POST','/channels/'+room.id+'/messages',{content:'🔔 '+ids.map(i=>'<@'+i+'>').join(' ')+(ids.length>1?' ได้เลื่อนขั้นเป็น ':' ได้เลื่อนขั้นเป็น ')+'**'+role.name+'**!',
      embeds:[{title:'ครูแดงประกาศ · '+role.name,description:RANK_TXT[k]+(k==='artist'?'':'\nคุยต่อไปเรื่อย ๆ นะ ขั้นต่อไปรออยู่'),color:role.color||0xE8B84A,image:{url:SITE+'discord/rank/'+k+'.jpg'},footer:{text:'ค่ายศิริชัย · Muay Thai Moe'}}],
      allowed_mentions:{users:ids}});posted++;await sleep(800);}
  console.log('ranks: '+per.size+' people counted, '+[...up.values()].flat().length+' promotions in '+posted+' posts'+(fail?', '+fail+' failed (is the bot role above the ladder roles?)':''));}
/* ---- main ---- */
(async()=>{const mode=process.argv[2]||'codes';
  if(mode==='codes'){const w=kruWeek();console.log('week',w+1,'participant',kruCode(w,'P'),'winner',kruCode(w,'W'));return;}
  if(!TOKEN){console.log('DISCORD_COACH_APP is not set — skipped');return;}
  if(!CFG.eventChannel&&mode!=='survey'&&mode!=='ranks'){console.log('discord/config.json has no eventChannel yet — skipped');return;}
  if(mode==='survey')return survey();if(mode==='ranks')return ranks();if(mode==='prompt')return prompt();if(mode==='judge')return judge();if(mode==='monthly')return monthly();
  console.log('unknown mode '+mode);})().catch(e=>{console.error(e.message);process.exit(1);});
