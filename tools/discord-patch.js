#!/usr/bin/env node
/* Rin posts the newest in-game update popup (the last entry of PATCHES in src/ui.js) to Discord.
   Usage:
     node tools/discord-patch.js                 → print the message (dry run)
     node tools/discord-patch.js --send          → send to $DISCORD_RIN (Rin's webhook)
     node tools/discord-patch.js --prev old.js   → only send if the newest popup id differs from old.js
   Used by .github/workflows/discord-patch.yml on every push to main. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const SITE='https://manmercy.github.io/muay-thai-moe/';
function patchesOf(src){
  const list=(src.match(/const PATCHES=\[([^\]]*)\]/)||[])[1];if(!list)return [];
  const names=list.split(',').map(s=>s.trim()).filter(Boolean),out=[];
  for(const n of names){
    const i=src.indexOf('const '+n+'=');if(i<0)continue;
    let j=src.indexOf('{',i),d=0,k=j,q=null;            // walk to the matching }
    for(;k<src.length;k++){const c=src[k];
      if(q){if(c==='\\'){k++;continue;}if(c===q)q=null;continue;}
      if(c==='"'||c==="'"||c==='`'){q=c;continue;}
      if(c==='{')d++;else if(c==='}'){d--;if(!d)break;}}
    try{out.push(vm.runInNewContext('('+src.slice(j,k+1)+')',{}));}catch(e){}
  }
  return out;
}
const args=process.argv.slice(2),send=args.includes('--send'),pi=args.indexOf('--prev');
const cur=patchesOf(fs.readFileSync(path.join(__dirname,'..','src','ui.js'),'utf8'));
/* v1.91.417 (Man): --id 2.6 sends an older popup (used to post a held version before the newest one) */
const ii=args.indexOf('--id'),wantId=ii>=0?args[ii+1]:null;
const P=wantId?cur.find(x=>x.id===wantId):cur[cur.length-1];
if(!P){console.log('no popup found');process.exit(0);}
/* a popup can carry postAt (Thai time, e.g. "2026-12-04T12:00"): the push may come early, the post waits — the Coach Daeng workflow sends it on time */
if(send&&P.postAt&&Date.now()<Date.parse(P.postAt+':00+07:00')&&!args.includes('--now')){console.log('popup '+P.id+' is set for '+P.postAt+' (Thai time) — not sent yet');process.exit(0);}
if(pi>=0&&args[pi+1]&&fs.existsSync(args[pi+1])){
  const old=patchesOf(fs.readFileSync(args[pi+1],'utf8')),O=old[old.length-1];
  if(O&&O.id===P.id){console.log('popup '+P.id+' was already announced — nothing to send');process.exit(0);}
}
/* popups draw pixel icons by name since v3.1; Discord gets an emoji instead of the name */
const EMO={heart:'💗',g_giftbox:'🎁',s_grid:'✨',v_glove:'🥊',s_book:'📖',stall:'🏪',p_drum:'🥁',target:'🎯',cam:'📷',moon:'👻',nw32_1:'🏕️',nw32_2:'🔨',nw32_3:'🏆',nw32_4:'🥊',nw32_5:'🎴',nw32_6:'🌇'};
/* v1.91.578 (Man: "write a caption and let Rin post it"): discord/captions.json holds Rin's own words per popup id; with one, the list below it is one short line each */
let CAP={};try{CAP=JSON.parse(fs.readFileSync(path.join(__dirname,'..','discord','captions.json'),'utf8'));}catch(e){}
const cap=CAP[P.id];
const icon=k=>EMO[k]||(/^[\w-]+$/.test(k||'')?'🔸':k);
const body=cap?P.items.map(([ic,t,b])=>`${icon(ic)} **${t}** · ${b}`).join('\n'):[P.lead,'',...P.items.map(([ic,t,b])=>`${icon(ic)} **${t}**\n${b}`)].join('\n\n').replace(/\n{3,}/g,'\n\n');
const payload={
  username:'ริน · ค่ายศิริชัย',avatar_url:SITE+'discord/img/avatar_rin.png',
  content:cap||'ผู้จัดการคะ อัปเดตใหม่มาแล้วค่ะ รินสรุปไว้ให้แล้ว 📒',
  embeds:[{
    author:{name:'📜 อัปเดตใหม่ · '+P.ver},
    title:'🥊 '+P.title,url:SITE,
    description:body.slice(0,4000),
    color:0xF2B233,
    thumbnail:{url:SITE+'a/icon-512.png'},
    image:P.img?{url:SITE+P.img+'?v='+encodeURIComponent(P.id)}:undefined, /* ?v= gives Discord a fresh URL, so a failed fetch is not cached */
    footer:{text:P.foot||''},
    timestamp:new Date().toISOString()
  }]
};
if(!send){console.log(JSON.stringify(payload,null,1));process.exit(0);}
const url=process.env.DISCORD_RIN||process.env.DISCORD_WEBHOOK;
if(!url){console.log('DISCORD_RIN is not set — skipped');process.exit(0);}
/* --once (scheduled runs): with the bot token, skip if Rin already posted this version in her room */
async function already(){if(!args.includes('--once')||!process.env.DISCORD_COACH_APP)return false;
  try{const w=await (await fetch(url)).json(),r=await fetch('https://discord.com/api/v10/channels/'+w.channel_id+'/messages?limit=30',{headers:{Authorization:'Bot '+process.env.DISCORD_COACH_APP}});
    if(!r.ok)return false;return (await r.json()).some(m=>m.webhook_id===w.id&&(m.embeds||[]).some(e=>e.author&&e.author.name&&e.author.name.includes(P.ver)));}catch(e){return false;}}
/* v1.91.329 (Man, 5 Dec): the post fired ~30 s after the push, before GitHub Pages had the new image up (~70 s), so Discord showed no picture.
   Wait (up to 6 min) until the image URL answers 200 before sending or editing. */
async function imgReady(){if(!P.img)return;const u=SITE+P.img;for(let i=0;i<36;i++){try{const r=await fetch(u+'?t='+Date.now(),{method:'HEAD'});if(r.ok){console.log('image is live');return;}}catch(e){}await new Promise(r=>setTimeout(r,10000));}console.log('image still not live — sending anyway');}
/* --edit (Man, 4 Dec): rewrite Rin's existing post for this version in place, without a new ping */
if(args.includes('--edit')){(async()=>{await imgReady();const w=await (await fetch(url)).json(),r=await fetch('https://discord.com/api/v10/channels/'+w.channel_id+'/messages?limit=50',{headers:{Authorization:'Bot '+process.env.DISCORD_COACH_APP}});
  if(!r.ok){console.error('cannot read Rin\'s room',r.status);process.exit(1);}const m=(await r.json()).find(m=>m.webhook_id===w.id&&(m.embeds||[]).some(e=>e.author&&e.author.name&&e.author.name.includes(P.ver)));
  if(!m){console.log('no post for '+P.ver+' to edit');process.exit(0);}const ts=(m.embeds[0]||{}).timestamp;if(ts)payload.embeds[0].timestamp=ts;
  const e=await fetch(url+'/messages/'+m.id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:payload.content,embeds:payload.embeds})});
  if(!e.ok){console.error('Discord said',e.status,await e.text());process.exit(1);}console.log('edited Rin\'s post for '+P.ver);})();}
else already().then(async done=>{if(done){console.log('popup '+P.id+' is already on Discord');process.exit(0);}
await imgReady();
fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  .then(async r=>{if(!r.ok){console.error('Discord said',r.status,await r.text());process.exit(1);}console.log('sent popup '+P.id+' to Discord');});});
