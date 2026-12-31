#!/usr/bin/env node
/* Man (31 Dec 2026, 16:36): Rin's thank-you for the year in the announcement room, tagging everyone, with the 30-second clip and its picture. Sent once, by hand (workflow_dispatch). */
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');
const SITE='https://manmercy.github.io/muay-thai-moe/',API='https://discord.com/api/v10',TOKEN=process.env.DISCORD_COACH_APP;
const CFG=JSON.parse(fs.readFileSync(path.join(ROOT,'discord','config.json'),'utf8')),PIC=path.join(ROOT,'discord','news','ny_thanks.jpg'),VID=path.join(ROOT,'discord','news','ny_thanks.mp4');
const args=process.argv.slice(2),AT=Date.UTC(2026,11,30,11,0),END=AT+4.5*3600e3,TAG='บันทึกของริน: หน้าสุดท้ายของปี';
const content=`@everyone
📒 **${TAG}ค่ะ**

ผู้จัดการทุกคนคะ ก่อนขึ้นสมุดเล่มใหม่ รินรวมยอดไว้ให้แล้ว
🥊 ขึ้นชกรวมกันกว่า 6,000 ไฟต์
💗 ไปเดตกว่า 600 ครั้ง (รินไม่ได้นับว่าใครไปกับใครนะคะ …นับแล้วค่ะ)
🐓 แพ้ไก่ชนกี่ครั้ง รินขอไม่เขียน

ขอบคุณทุกคนที่มาเปิดค่ายด้วยกัน ที่แจ้งบั๊ก และที่บอกว่าอยากได้อะไรเพิ่มค่ะ
ครูแดงดูคลิปนี้แล้วบอกว่าไม่ได้ร้องไห้ ควันพลุเข้าตาเฉย ๆ

🎁 พรุ่งนี้เริ่มแจกโค้ดปีใหม่ วันละโค้ด 7 วัน อยู่ในห้อง {CODES} นะคะ
สวัสดีปีใหม่ล่วงหน้าค่ะ 🎆

▶ <${SITE}?ref=discord>`;
const RIN={username:'ริน · ค่ายศิริชัย',avatar_url:SITE+'discord/img/avatar_rin.png'},msg={content,allowed_mentions:{parse:['everyone']}},FILES=[[VID,'muay-thai-moe-newyear.mp4','video/mp4','คลิปปีใหม่ 30 วินาที รวมเกมเพลย์และพลุเหนือค่าย'],[PIC,'happy-new-year.jpg','image/jpeg','ค่ายศิริชัยคืนปีใหม่ พลุสะกดชื่อเกม']];let withVideo=true;const files=()=>withVideo?FILES:[FILES[1]];
if(!args.includes('--send')&&!args.includes('--check')){console.log(content);console.log('---\ncharacters: '+content.length+' · picture '+fs.statSync(PIC).size+' bytes');process.exit(0);}
if(!TOKEN){console.log('DISCORD_COACH_APP is not set, nothing sent');process.exit(0);}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(m,p,b,form){for(let i=0;i<5;i++){const H=form?{}:{'Content-Type':'application/json'};if(!/^\/webhooks\/\d+\/./.test(p))H.Authorization='Bot '+TOKEN;
  const r=await fetch(API+p,{method:m,headers:H,body:form?form():b?JSON.stringify(b):undefined});
  if(r.status===429){const j=await r.json().catch(()=>({}));await sleep((j.retry_after||1)*1000+250);continue;}const t=await r.text();if(!r.ok)throw new Error(m+' '+p.replace(/(\/webhooks\/\d+\/)[^/?]+/,'$1…')+' → '+r.status+' '+t.slice(0,200));return t?JSON.parse(t):null;}throw new Error('rate limited');}
const form=x=>()=>{const f=new FormData(),L=files();f.append('payload_json',JSON.stringify({...x,attachments:L.map((q,i)=>({id:i,filename:q[1],description:q[3]}))}));L.forEach((q,i)=>f.append('files['+i+']',new Blob([fs.readFileSync(q[0])],{type:q[2]}),q[1]));return f;};
/* the announcement room: the same rule as the Christmas announcement in discord-weekly.js */
async function room(){const g=(await api('GET','/users/@me/guilds'))[0],me=await api('GET','/users/@me'),all=await api('GET','/guilds/'+g.id+'/channels'),want=CFG.announce||'ประกาศสำคัญ';
  const c=all.filter(c=>(c.type===0||c.type===5)&&c.name.includes(want)&&c.name!==CFG.rankName&&!c.name.includes(CFG.rankRoom||'~')).sort((x,y)=>(y.name===want)-(x.name===want));
  if(!c.length)throw new Error('no announcement room matching "'+want+'"');
  const gr=await api('GET','/guilds/'+g.id),mem=await api('GET','/guilds/'+g.id+'/members/'+me.id),R=new Set([g.id,...mem.roles]);
  const perm=ch=>{let p=0n;for(const r of gr.roles)if(R.has(r.id))p|=BigInt(r.permissions);if(p&8n)return ~0n;const o=ch.permission_overwrites||[],e=o.find(x=>x.id===g.id);if(e)p=p&~BigInt(e.deny)|BigInt(e.allow);
    let a=0n,d=0n;for(const x of o)if(x.type===0&&x.id!==g.id&&R.has(x.id)){a|=BigInt(x.allow);d|=BigInt(x.deny);}p=p&~d|a;const u=o.find(x=>x.id===me.id);if(u)p=p&~BigInt(u.deny)|BigInt(u.allow);return p;};
  const ch=c.find(x=>[10n,11n,15n].every(b=>perm(x)&(1n<<b)));if(!ch)throw new Error('the bot may not post pictures in: '+c.map(x=>x.name).join(', '));const code=all.find(x=>(x.type===0||x.type===5)&&x.name.includes('โค้ดของขวัญ'));msg.content=msg.content.replace('{CODES}',code?`<#${code.id}>`:'โค้ดของขวัญ');console.log('code room: '+(code?code.name:'not found'));return {ch,me,rin:!!(perm(ch)&(1n<<29n))};}
async function posted(r){return (await api('GET','/channels/'+r.ch.id+'/messages?limit=50')||[]).some(m=>(m.content||'').includes(TAG));}
async function send(r){
  if(r.rin){let h=null;try{h=await api('POST','/channels/'+r.ch.id+'/webhooks',{name:'Rin'});}catch(e){console.log('no webhook, the bot posts it itself: '+e.message);}
    if(h){try{const m=await api('POST','/webhooks/'+h.id+'/'+h.token+'?wait=true',null,form({...RIN,...msg})).catch(async e=>{if(!withVideo||!/→ (413|400)/.test(e.message))throw e;console.log('the clip was refused, picture only: '+e.message);withVideo=false;return api('POST','/webhooks/'+h.id+'/'+h.token+'?wait=true',null,form({...RIN,...msg}));});return m.id+' · files '+(m.attachments||[]).map(a=>a.filename+' '+a.size).join(', ')+' as Rin · pinged everyone: '+!!m.mention_everyone;}finally{await api('DELETE','/webhooks/'+h.id).catch(e=>console.log('webhook left behind: '+e.message));}}}
  const m=await api('POST','/channels/'+r.ch.id+'/messages',null,form(msg));return m.id+' as the bot · pinged everyone: '+!!m.mention_everyone;}
(async()=>{const r=await room(),av=await fetch(RIN.avatar_url,{method:'HEAD'}),was=await posted(r);
  console.log(`room "${r.ch.name}" ok · posts as ${r.rin?'Rin':'the bot'} · avatar ${av.status} · files ${FILES.map(q=>fs.statSync(q[0]).size).join(' + ')} bytes · text ${msg.content.length} · tags ${msg.allowed_mentions.parse.join()||'nobody'} · already posted: ${was}`);
  if(args.includes('--check'))return;if(was)return console.log('already announced, nothing to send');
  console.log('announced in '+r.ch.name+' · message '+await send(r));})().catch(e=>{console.log('::error::'+e.message);process.exit(1);});
