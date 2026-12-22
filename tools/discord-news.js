#!/usr/bin/env node
/* Rin posts a news note that is not an in-game popup (e.g. a fix round) to her Discord room.
   Usage: node tools/discord-news.js discord/news/post_YYYY-MM-DD.json [--send]
   With the bot token it skips a post whose id is already in the room (safe to run twice). */
const fs=require('fs'),path=require('path');const SITE='https://manmercy.github.io/muay-thai-moe/';
const file=process.argv[2],send=process.argv.includes('--send');if(!file){console.log('no file');process.exit(1);}
const P=JSON.parse(fs.readFileSync(path.join(__dirname,'..',file),'utf8'));
const payload={username:'ริน · ค่ายศิริชัย',avatar_url:SITE+'discord/img/avatar_rin.png',content:P.content,
  embeds:[{author:{name:P.author},title:P.title,url:SITE,description:String(P.body).slice(0,4000),color:0xF2B233,thumbnail:{url:SITE+'a/icon-512.png'},
    image:P.img?{url:SITE+P.img+'?v='+encodeURIComponent(P.id)}:undefined,footer:{text:(P.foot||'')+' · '+P.id}}]};
if(!send){console.log(JSON.stringify(payload,null,1));process.exit(0);}
const url=process.env.DISCORD_RIN;if(!url){console.log('DISCORD_RIN is not set — skipped');process.exit(0);}
(async()=>{
  if(process.env.DISCORD_COACH_APP){try{const w=await (await fetch(url)).json(),r=await fetch('https://discord.com/api/v10/channels/'+w.channel_id+'/messages?limit=30',{headers:{Authorization:'Bot '+process.env.DISCORD_COACH_APP}});
    if(r.ok&&(await r.json()).some(m=>(m.embeds||[]).some(e=>e.footer&&e.footer.text&&e.footer.text.includes(P.id)))){console.log('already posted '+P.id+' — nothing to send');return;}}catch(e){}}
  if(P.img){for(let i=0;i<36;i++){try{const r=await fetch(SITE+P.img+'?t='+Date.now(),{method:'HEAD'});if(r.ok){console.log('image is live');break;}}catch(e){}await new Promise(r=>setTimeout(r,10000));}}
  const r=await fetch(url+'?wait=true',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  console.log(r.ok?'sent '+P.id:'failed '+r.status);if(!r.ok)process.exit(1);})();
