/* Rin's Christmas reminders (Man, 6 Dec 2026): every 3 days, 7–25 Dec, 12:07 Thai time, in Rin's update room. No @everyone.
   node tools/discord-rin-xmas.js                → print today's post (Thai date), sends nothing
   node tools/discord-rin-xmas.js --day 2026-12-10 → print that day's post
   node tools/discord-rin-xmas.js --send          → send today's post to $DISCORD_RIN; with $DISCORD_COACH_APP it skips one Rin already posted
   Posts and pictures: discord/rin-xmas.json · discord/news/rinx_*.jpg */
const fs=require('fs'),path=require('path');
const SITE='https://manmercy.github.io/muay-thai-moe/';
const args=process.argv.slice(2),send=args.includes('--send'),di=args.indexOf('--day');
const today=di>=0?args[di+1]:new Date(Date.now()+7*36e5).toISOString().slice(0,10);
const P=JSON.parse(fs.readFileSync(path.join(__dirname,'..','discord','rin-xmas.json'),'utf8')).find(x=>x.d===today);
if(!P){console.log('no Christmas reminder for '+today);process.exit(0);}
const payload={username:'ริน · ค่ายศิริชัย',avatar_url:SITE+'discord/img/avatar_rin.png',content:P.content,
  embeds:[{author:{name:'🎄 อีเวนต์คริสต์มาส · ซานต้าค่ายศิริชัย'},title:P.embedTitle,url:SITE,description:P.desc,color:0xC8283C,
    image:{url:SITE+P.img+'?v='+P.d},footer:{text:P.foot},timestamp:new Date().toISOString()}],
  allowed_mentions:{parse:[]}};
if(!send){console.log(JSON.stringify(payload,null,1));process.exit(0);}
const url=process.env.DISCORD_RIN;if(!url){console.log('DISCORD_RIN is not set — skipped');process.exit(0);}
(async()=>{
  /* a second scheduled try the same day must not post twice */
  if(process.env.DISCORD_COACH_APP){try{const w=await (await fetch(url)).json(),r=await fetch('https://discord.com/api/v10/channels/'+w.channel_id+'/messages?limit=30',{headers:{Authorization:'Bot '+process.env.DISCORD_COACH_APP}});
    if(r.ok&&(await r.json()).some(m=>m.webhook_id===w.id&&(m.embeds||[]).some(e=>e.title===P.embedTitle))){console.log('reminder for '+P.d+' is already on Discord');return;}}catch(e){}}
  /* the picture must be live before Discord fetches it (up to 6 min) */
  for(let i=0;i<36;i++){try{const r=await fetch(SITE+P.img+'?t='+Date.now(),{method:'HEAD'});if(r.ok){console.log('image is live');break;}}catch(e){}await new Promise(r=>setTimeout(r,10000));}
  const r=await fetch(url+'?wait=true',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  if(!r.ok){console.error('Discord said',r.status,await r.text());process.exit(1);}console.log('sent the Christmas reminder for '+P.d);
})();
