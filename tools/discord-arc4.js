#!/usr/bin/env node
/* Man (28 Dec 2026): Coach Daeng announces Arc 4 (four regions) in the announcement room when the chapter opens, 30 Dec 2026 18:00 Thailand time.
   GitHub starts scheduled runs hours late, so the workflow asks for several; the first one to arrive waits for 18:00, the rest see the post and stop.
   node tools/discord-arc4.js           → print the post (nothing is sent)
   node tools/discord-arc4.js --check   → with the bot token: find the room, check the bot may post there, send nothing
   node tools/discord-arc4.js --send    → wait for 18:00, make sure the site is open, post once (window 18:00-22:30 on 30 Dec only)
   node tools/discord-arc4.js --send --now → same, for a hand run after 18:00 on any later day */
const fs=require('fs'),path=require('path');
const SITE='https://manmercy.github.io/muay-thai-moe/',API='https://discord.com/api/v10',TOKEN=process.env.DISCORD_COACH_APP;
const CFG=JSON.parse(fs.readFileSync(path.join(__dirname,'..','discord','config.json'),'utf8'));
const args=process.argv.slice(2),AT=Date.UTC(2026,11,30,11,0),END=AT+4.5*3600e3,TAG='Arc 4 "ศึกชิงเจ้าสี่ภาค"';
const post={content:`🥊 **เปิดสนามแล้ว! ${TAG}**

ครูเช็กลมยางรถรอตั้งแต่เช้าแล้ว
รอบนี้ไม่ได้ชกแค่แถวบ้าน เราจะออกตระเวนกันทั่วประเทศ

🚐 ขับรถไปชก 16 จังหวัด อยากเริ่มภาคไหนก่อนก็เลือกเอง
👑 แชมป์สี่ภาครออยู่ ใบบัว ทับทิม อลิเซีย ชบา
🪵 มวยพื้นบ้านประจำภาค ของใต้ชกกันบนท่อนไม้กลางน้ำ ใครตกก่อนแพ้
🍗 ระหว่างทางมีแวะกินข้าว ถ่ายรูป หลบควาย อย่าลืมชวนครูไปด้วยล่ะ

**เข้าเล่นยังไง**
• จบ Arc 3 แล้ว: จดหมายเชิญรออยู่ที่ค่าย เปิดอ่านแล้วออกรถได้เลย
• ยังไม่ถึง: กด "ลองเล่นศึกสี่ภาค" ที่หน้าแรก เล่นได้ 1 ภาค ไม่ปนกับค่ายของเรา

มีคนเลเวล 18 ขึ้นไปก็เริ่มชกได้ เพิ่งเปิดวันแรก เจออะไรแปลก ๆ มาบอกครูได้เลย
ใครได้เข็มขัดเส้นแรกจากจังหวัดไหน เอามาอวดครูหน่อย

▶ ${SITE}?ref=discord`,
  embeds:[{title:'ศึกชิงเจ้าสี่ภาค · เปิดแล้ววันนี้',url:SITE+'?ref=discord',color:0xd8283c,image:{url:SITE+'discord/news/arc4_open.jpg'}}],allowed_mentions:{parse:[]}};
if(!args.includes('--send')&&!args.includes('--check')){console.log(JSON.stringify(post,null,1));console.log('characters:',post.content.length);process.exit(0);}
if(!TOKEN){console.log('DISCORD_COACH_APP is not set, nothing sent');process.exit(0);}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(m,p,b){for(let i=0;i<5;i++){const r=await fetch(API+p,{method:m,headers:{Authorization:'Bot '+TOKEN,'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});
  if(r.status===429){const j=await r.json().catch(()=>({}));await sleep((j.retry_after||1)*1000+250);continue;}const t=await r.text();if(!r.ok)throw new Error(m+' '+p+' → '+r.status+' '+t.slice(0,200));return t?JSON.parse(t):null;}throw new Error('rate limited');}
/* the announcement room: the same rule as the Christmas announcement in discord-weekly.js */
async function room(){const g=(await api('GET','/users/@me/guilds'))[0],me=await api('GET','/users/@me'),all=await api('GET','/guilds/'+g.id+'/channels'),want=CFG.announce||'ประกาศ';
  const c=all.filter(c=>(c.type===0||c.type===5)&&c.name.includes(want)&&c.name!==CFG.rankName&&!c.name.includes(CFG.rankRoom||'~')).sort((x,y)=>(y.name===want)-(x.name===want));
  if(!c.length)throw new Error('no announcement room matching "'+want+'"');
  const gr=await api('GET','/guilds/'+g.id),mem=await api('GET','/guilds/'+g.id+'/members/'+me.id),R=new Set([g.id,...mem.roles]);
  const can=ch=>{let p=0n;for(const r of gr.roles)if(R.has(r.id))p|=BigInt(r.permissions);if(p&8n)return true;const o=ch.permission_overwrites||[],e=o.find(x=>x.id===g.id);if(e)p=p&~BigInt(e.deny)|BigInt(e.allow);
    let a=0n,d=0n;for(const x of o)if(x.type===0&&x.id!==g.id&&R.has(x.id)){a|=BigInt(x.allow);d|=BigInt(x.deny);}p=p&~d|a;const u=o.find(x=>x.id===me.id);if(u)p=p&~BigInt(u.deny)|BigInt(u.allow);return [10n,11n,14n].every(b=>p&(1n<<b));};
  const ch=c.find(can);if(!ch)throw new Error('the bot may not post in: '+c.map(x=>x.name).join(', '));return {ch,me};}
async function posted(r){return (await api('GET','/channels/'+r.ch.id+'/messages?limit=50')||[]).some(m=>m.author.id===r.me.id&&(m.content||'').includes(TAG));}
/* the hour the live game opens the chapter: nothing is announced before that */
async function siteAt(){const t=await (await fetch(SITE+'index.html?t='+Date.now())).text(),m=t.match(/RG_AT=Date\.UTC\((\d+),(\d+),(\d+),(\d+),(\d+)\)/);return m?Date.UTC(...m.slice(1).map(Number)):null;}
(async()=>{const r=await room(),img=await fetch(post.embeds[0].image.url,{method:'HEAD'}),s=await siteAt(),th=t=>new Date(t+7*3600e3).toISOString().slice(0,16).replace('T',' ');
  console.log(`room "${r.ch.name}" ok · picture ${img.status} · game opens ${s?th(s):'?'} · post ${th(AT)} · already posted: ${await posted(r)}`);
  if(args.includes('--check'))return;
  if(await posted(r))return console.log('already announced, nothing to send');
  const left=AT-Date.now();if(left>5.6*3600e3)return console.log('too early, a later run will wait for 18:00');
  if(Date.now()>END&&!args.includes('--now'))return console.log('past the window, nothing sent');
  if(left>0){console.log('waiting '+Math.round(left/6e4)+' min for 18:00');await sleep(left+20e3);}
  for(let i=0;;i++){const o=await siteAt().catch(()=>null);if(o&&o<=Date.now())break;if(i>=20){console.log('the live game is not open yet, nothing sent');process.exitCode=1;return;}await sleep(30e3);}
  if(await posted(r))return console.log('already announced, nothing to send');
  const m=await api('POST','/channels/'+r.ch.id+'/messages',post);console.log('announced in '+r.ch.name+' · message '+m.id);})().catch(e=>{console.log('failed: '+e.message);process.exit(1);});
