#!/usr/bin/env node
/* Two posts by Rin in the announcement room, each sent once at its own hour (workflow_dispatch on this branch, the run waits for the hour):
   dream  Man 2 Jan 2027, 23:29: "set the post in the announcement room, tomorrow noon" — Grandpa's dream stairs, the 30-second clip, tags everyone
   codes  Man 2 Jan 2027, 23:30: "find a time to bump the 7 codes on Discord too, so people know" — the banner, tags nobody */
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..'),N=f=>path.join(ROOT,'discord','news',f);
const SITE='https://manmercy.github.io/muay-thai-moe/',API=process.env.DISCORD_API||'https://discord.com/api/v10',TOKEN=process.env.DISCORD_COACH_APP;
const CFG=JSON.parse(fs.readFileSync(path.join(ROOT,'discord','config.json'),'utf8')),args=process.argv.slice(2);
const POSTS={
 dream:{at:Date.UTC(2027,0,3,5,0),tag:'บันทึกของริน: ปู่ชัยเข้าฝันทั้งค่าย',every:1,files:[[N('dream_open.mp4'),'dream-stairs.mp4','video/mp4','คลิปบันไดฝันปู่ชัย 30 วินาที']],
  text:`@everyone
📒 **{TAG}แล้วค่ะ** 🌙

ผู้จัดการคะ **บันไดฝันปู่ชัย** เปิดให้เล่นแล้วนะคะ
บันไดวน 50 ชั้นในความทรงจำของปู่ พาไปได้ทั้งค่าย แล้วเลือกว่าใครขึ้นชก

🐯 ทุก 10 ชั้นมีคู่ปรับเก่าของปู่ ท่าไม้ตายไม่ซ้ำกันสักคน
🍚 ทุก 5 ชั้น ปู่เล่าเรื่องที่ไม่เคยเล่าให้ฟังหนึ่งเรื่อง
⭐ เก็บดาวเปิดหีบ มีชุดกับฉายาด้วยค่ะ

ไม่เสียสัปดาห์ แพ้ก็ไม่ตกชั้น เข้าที่ **ไฟต์ ▸ สนามพิเศษ**
ค่ายที่เพิ่งเปิด เล่นถึงสัปดาห์ที่ 4 แล้วปู่จะมาชวนเองค่ะ

วันแรกมีคนไต่ไปถึงชั้น 47 แล้ว ใครถึงยอด อย่าเพิ่งบอกนะคะว่าเจอใคร

🎁 โค้ดปีใหม่แจกวันละโค้ดถึง 7 ม.ค. ในห้อง {CODES} เก็บย้อนหลังได้ค่ะ
▶ <${SITE}?ref=dream50-dc>`},
 codes:{at:Date.UTC(2027,0,3,14,0),tag:'บันทึกของริน: กล่องปีใหม่ยังรออยู่',every:0,files:[[N('ny7_banner.jpg'),'new-year-7-gifts.jpg','image/jpeg','ปีใหม่ 7 วัน 7 ของขวัญ โค้ดใหม่ทุกวันในห้องโค้ดของขวัญ']],
  text:`📒 **{TAG}นะคะ** 🎁

ครูแดงแจกโค้ดปีใหม่วันละโค้ด ตอนนี้มี **{N} โค้ด** รออยู่ในห้อง {CODES} ค่ะ
ใครเพิ่งมา เก็บย้อนหลังได้ทุกอัน ใช้ได้ถึง 15 ม.ค.

วันที่ 7 เป็นชุดพลุ ใส่ได้ทุกคนในค่าย
ครูแดงถามว่ามีไซซ์ของครูไหม รินยังไม่กล้าตอบค่ะ

ใส่ในเกม: กดเฟือง ▸ **โค้ดและอีเวนต์**
▶ <${SITE}?ref=ny7-dc>`}};
const KEY=args.find(a=>POSTS[a]);if(!KEY){console.log('dream or codes');process.exit(1);}const Q=POSTS[KEY],TAG=Q.tag,LATE=6*36e5;
if(process.env.DISCORD_API&&process.env.POST_AT)Q.at=+process.env.POST_AT;
const content=Q.text.replace('{TAG}',TAG);
const RIN={username:'ริน · ค่ายศิริชัย',avatar_url:SITE+'discord/img/avatar_rin.png'},msg={content,allowed_mentions:{parse:Q.every?['everyone']:[]}},FILES=Q.files,files=()=>FILES;
if(!args.includes('--send')&&!args.includes('--check')){console.log(content);console.log('---\ncharacters: '+content.length+' · file '+fs.statSync(FILES[0][0]).size+' bytes');process.exit(0);}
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
  const gr=await api('GET','/guilds/'+g.id+'?with_counts=true'),mem=await api('GET','/guilds/'+g.id+'/members/'+me.id),R=new Set([g.id,...mem.roles]);
  const perm=ch=>{let p=0n;for(const r of gr.roles)if(R.has(r.id))p|=BigInt(r.permissions);if(p&8n)return ~0n;const o=ch.permission_overwrites||[],e=o.find(x=>x.id===g.id);if(e)p=p&~BigInt(e.deny)|BigInt(e.allow);
    let a=0n,d=0n;for(const x of o)if(x.type===0&&x.id!==g.id&&R.has(x.id)){a|=BigInt(x.allow);d|=BigInt(x.deny);}p=p&~d|a;const u=o.find(x=>x.id===me.id);if(u)p=p&~BigInt(u.deny)|BigInt(u.allow);return p;};
  const ch=c.find(x=>[10n,11n,15n].every(b=>perm(x)&(1n<<b)));if(!ch)throw new Error('the bot may not post pictures in: '+c.map(x=>x.name).join(', '));const code=all.find(x=>(x.type===0||x.type===5)&&x.name.includes('โค้ดของขวัญ'));msg.content=msg.content.replace('{CODES}',code?`<#${code.id}>`:'โค้ดของขวัญ');console.log('code room: '+(code?code.name:'not found'));console.log('members hear of: '+(gr.default_message_notifications?'mentions only':'every message')+' · members '+(gr.approximate_member_count||'?'));return {ch,me,rin:!!(perm(ch)&(1n<<29n))};}
async function posted(r){return (await api('GET','/channels/'+r.ch.id+'/messages?limit=50')||[]).some(m=>(m.content||'').includes(TAG));}
async function send(r){
  if(r.rin){let h=null;try{h=await api('POST','/channels/'+r.ch.id+'/webhooks',{name:'Rin'});}catch(e){console.log('no webhook, the bot posts it itself: '+e.message);}
    if(h){try{const m=await api('POST','/webhooks/'+h.id+'/'+h.token+'?wait=true',null,form({...RIN,...msg}));return m.id+' · files '+(m.attachments||[]).map(a=>a.filename+' '+a.size).join(', ')+' as Rin · pinged everyone: '+!!m.mention_everyone;}finally{await api('DELETE','/webhooks/'+h.id).catch(e=>console.log('webhook left behind: '+e.message));}}}
  const m=await api('POST','/channels/'+r.ch.id+'/messages',null,form(msg));return m.id+' as the bot · pinged everyone: '+!!m.mention_everyone;}
(async()=>{const r=await room(),av=await fetch(RIN.avatar_url,{method:'HEAD'}),was=await posted(r);
  console.log(`room "${r.ch.name}" ok · posts as ${r.rin?'Rin':'the bot'} · avatar ${av.status} · files ${FILES.map(q=>fs.statSync(q[0]).size).join(' + ')} bytes · text ${msg.content.length} · tags ${msg.allowed_mentions.parse.join()||'nobody'} · already posted: ${was}`);
  if(was)return console.log('already in the room, nothing to send');
  if(args.includes('--check'))return console.log('due '+new Date(Q.at+7*36e5).toISOString().slice(0,16).replace('T',' ')+' Thailand');
  const left=Q.at-Date.now();if(left>6*36e5)return console.log('::error::too early: '+Math.round(left/6e4)+' minutes to go');if(left<-LATE)return console.log('::error::too late, not sent');
  if(left>0){console.log('waiting '+Math.round(left/6e4)+' minutes');await sleep(left);if(await posted(r))return console.log('already in the room, nothing to send');}
  if(msg.content.includes('{N}')){let n=new Date(Date.now()+7*36e5).getUTCDate();try{const S=await (await fetch('https://raw.githubusercontent.com/Manmercy/muay-thai-moe/main/discord/promo-state.json')).json();n=S.ny[2027].sent.filter(d=>d>=1&&d<=7).length;}catch(e){console.log('no count: '+e.message);}msg.content=msg.content.replace('{N}',n);}
  console.log('announced in '+r.ch.name+' · message '+await send(r));})().catch(e=>{console.log('::error::'+e.message);process.exit(1);});
