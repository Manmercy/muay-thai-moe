#!/usr/bin/env node
/* Man (29 Dec 2026): Rin announces the four-region chapter in the announcement room when it opens, 30 Dec 2026 18:00 Thailand time, with his picture of the four champions.
   (He cancelled an earlier version in Coach Daeng's voice on 28 Dec, then asked for this one on 29 Dec.)
   GitHub starts scheduled runs hours late, so the workflow asks for several; the first one to arrive waits for 18:00, the rest see the post and stop.
   Rin's own webhook belongs to the update room, so the bot makes a webhook in the announcement room, posts as Rin and removes the webhook again.
   node tools/discord-arc4.js           → print the post (nothing is sent)
   node tools/discord-arc4.js --check   → with the bot token: find the room, check the bot may post there, send nothing
   node tools/discord-arc4.js --send    → wait for 18:00, make sure the site is open, post once (window 18:00-22:30 on 30 Dec only) */
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');
const SITE='https://manmercy.github.io/muay-thai-moe/',API='https://discord.com/api/v10',TOKEN=process.env.DISCORD_COACH_APP;
const CFG=JSON.parse(fs.readFileSync(path.join(ROOT,'discord','config.json'),'utf8')),PIC=path.join(ROOT,'discord','news','arc4_champions.jpg');
const args=process.argv.slice(2),AT=Date.UTC(2026,11,30,11,0),END=AT+4.5*3600e3,TAG='บันทึกของริน: ศึกชิงเจ้าสี่ภาค เปิดแล้ว';
/* Man (29 Dec 16:39): tag @everyone, like the Christmas announcement */
const content=`@everyone
📒 **${TAG}ค่ะ**

ผู้จัดการคะ จดหมายเชิญมาถึงค่ายแล้ว รอบนี้เราต้องเดินทางกันยาวเลยค่ะ
รินจองที่นั่งริมหน้าต่างไว้แล้ว มีใบจองด้วยนะคะ

🚐 ขับรถเก็บเข็มขัด 16 จังหวัด เริ่มภาคไหนก่อนก็ได้
🥊 แชมป์สี่ภาครออยู่ ใบบัว ทับทิม อลิเซีย ชบา
🗺️ ระหว่างทางมีเรื่องให้เจอตลอด อย่าขับเร็วนะคะ รินเตือนแล้ว

**เข้าเล่นยังไง**
• จบ Arc 3 แล้ว: เปิดตู้จดหมายในเกมได้เลยค่ะ
• ยังไม่ถึง: กด "ลองเล่นศึกสี่ภาค" ที่หน้าแรก เซฟหลักไม่หายค่ะ

ช่วงนี้เป็น Early Access เจออะไรแปลก ๆ บอกรินได้เลยนะคะ รินจดทุกข้อค่ะ

▶ <${SITE}?ref=discord>`;
const RIN={username:'ริน · ค่ายศิริชัย',avatar_url:SITE+'discord/img/avatar_rin.png'},msg={content,allowed_mentions:{parse:['everyone']},attachments:[{id:0,filename:'four-regions-champions.jpg',description:'แชมป์สี่ภาค ใบบัว ทับทิม อลิเซีย ชบา'}]};
if(!args.includes('--send')&&!args.includes('--check')){console.log(content);console.log('---\ncharacters: '+content.length+' · picture '+fs.statSync(PIC).size+' bytes');process.exit(0);}
if(!TOKEN){console.log('DISCORD_COACH_APP is not set, nothing sent');process.exit(0);}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(m,p,b,form){for(let i=0;i<5;i++){const H=form?{}:{'Content-Type':'application/json'};if(!/^\/webhooks\/\d+\/./.test(p))H.Authorization='Bot '+TOKEN;
  const r=await fetch(API+p,{method:m,headers:H,body:form?form():b?JSON.stringify(b):undefined});
  if(r.status===429){const j=await r.json().catch(()=>({}));await sleep((j.retry_after||1)*1000+250);continue;}const t=await r.text();if(!r.ok)throw new Error(m+' '+p.replace(/(\/webhooks\/\d+\/)[^/?]+/,'$1…')+' → '+r.status+' '+t.slice(0,200));return t?JSON.parse(t):null;}throw new Error('rate limited');}
const form=x=>()=>{const f=new FormData();f.append('payload_json',JSON.stringify(x));f.append('files[0]',new Blob([fs.readFileSync(PIC)],{type:'image/jpeg'}),'four-regions-champions.jpg');return f;};
/* the announcement room: the same rule as the Christmas announcement in discord-weekly.js */
async function room(){const g=(await api('GET','/users/@me/guilds'))[0],me=await api('GET','/users/@me'),all=await api('GET','/guilds/'+g.id+'/channels'),want=CFG.announce||'ประกาศสำคัญ';
  const c=all.filter(c=>(c.type===0||c.type===5)&&c.name.includes(want)&&c.name!==CFG.rankName&&!c.name.includes(CFG.rankRoom||'~')).sort((x,y)=>(y.name===want)-(x.name===want));
  if(!c.length)throw new Error('no announcement room matching "'+want+'"');
  const gr=await api('GET','/guilds/'+g.id),mem=await api('GET','/guilds/'+g.id+'/members/'+me.id),R=new Set([g.id,...mem.roles]);
  const perm=ch=>{let p=0n;for(const r of gr.roles)if(R.has(r.id))p|=BigInt(r.permissions);if(p&8n)return ~0n;const o=ch.permission_overwrites||[],e=o.find(x=>x.id===g.id);if(e)p=p&~BigInt(e.deny)|BigInt(e.allow);
    let a=0n,d=0n;for(const x of o)if(x.type===0&&x.id!==g.id&&R.has(x.id)){a|=BigInt(x.allow);d|=BigInt(x.deny);}p=p&~d|a;const u=o.find(x=>x.id===me.id);if(u)p=p&~BigInt(u.deny)|BigInt(u.allow);return p;};
  const ch=c.find(x=>[10n,11n,15n].every(b=>perm(x)&(1n<<b)));if(!ch)throw new Error('the bot may not post pictures in: '+c.map(x=>x.name).join(', '));return {ch,me,rin:!!(perm(ch)&(1n<<29n))};}
async function posted(r){return (await api('GET','/channels/'+r.ch.id+'/messages?limit=50')||[]).some(m=>(m.content||'').includes(TAG));}
/* the hour the live game opens the chapter: nothing is announced before that */
async function siteAt(){const t=await (await fetch(SITE+'index.html?t='+Date.now())).text(),m=t.match(/RG_AT=Date\.UTC\((\d+),(\d+),(\d+),(\d+),(\d+)\)/);return m?Date.UTC(...m.slice(1).map(Number)):null;}
async function send(r){
  if(r.rin){let h=null;try{h=await api('POST','/channels/'+r.ch.id+'/webhooks',{name:'Rin'});}catch(e){console.log('no webhook, the bot posts it itself: '+e.message);}
    if(h){try{const m=await api('POST','/webhooks/'+h.id+'/'+h.token+'?wait=true',null,form({...RIN,...msg}));return m.id+' as Rin · pinged everyone: '+!!m.mention_everyone;}finally{await api('DELETE','/webhooks/'+h.id).catch(e=>console.log('webhook left behind: '+e.message));}}}
  const m=await api('POST','/channels/'+r.ch.id+'/messages',null,form(msg));return m.id+' as the bot · pinged everyone: '+!!m.mention_everyone;}
(async()=>{const r=await room(),av=await fetch(RIN.avatar_url,{method:'HEAD'}),s=await siteAt(),th=t=>new Date(t+7*3600e3).toISOString().slice(0,16).replace('T',' ');
  console.log(`room "${r.ch.name}" ok · posts as ${r.rin?'Rin':'the bot'} · avatar ${av.status} · picture ${fs.statSync(PIC).size} bytes · text ${content.length} · tags ${msg.allowed_mentions.parse.join()||'nobody'} · game opens ${s?th(s):'?'} · post ${th(AT)} · already posted: ${await posted(r)}`);
  if(args.includes('--check'))return;
  if(await posted(r))return console.log('already announced, nothing to send');
  const left=AT-Date.now();if(left>5.6*3600e3)return console.log('too early, a later run will wait for 18:00');
  if(Date.now()>END)return console.log('past the window, nothing sent');
  if(left>0){console.log('waiting '+Math.round(left/6e4)+' min for 18:00');await sleep(left+20e3);}
  for(let i=0;;i++){const o=await siteAt().catch(()=>null);if(o&&o<=Date.now())break;if(i>=20){console.log('the live game is not open yet, nothing sent');process.exitCode=1;return;}await sleep(30e3);}
  if(await posted(r))return console.log('already announced, nothing to send');
  console.log('announced in '+r.ch.name+' · message '+await send(r));})().catch(e=>{console.log('::error::'+e.message);process.exit(1);});
