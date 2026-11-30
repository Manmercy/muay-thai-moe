#!/usr/bin/env node
/* Coach Daeng's daily tip on Discord. One tip a day from discord/coach-tips.json, in order,
   looping when the list ends (day 0 = 30 Nov 2026, Thailand time — tip 1 was sent by hand that night). No state to keep.
   node tools/discord-coach.js          → print today's message (dry run)
   node tools/discord-coach.js --send   → send to $DISCORD_COACH
   node tools/discord-coach.js --day 5  → print tip for day 5 */
const fs=require('fs'),path=require('path');
const SITE='https://manmercy.github.io/muay-thai-moe/';
const tips=JSON.parse(fs.readFileSync(path.join(__dirname,'..','discord','coach-tips.json'),'utf8'));
const args=process.argv.slice(2),di=args.indexOf('--day');
const now=new Date(Date.now()+7*3600e3);                         // Bangkok date
const day=di>=0?+args[di+1]:Math.floor((Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())-Date.UTC(2026,10,30))/864e5);
const n=((day%tips.length)+tips.length)%tips.length,T=tips[n];
const payload={
  username:'ครูแดง · ค่ายศิริชัย',avatar_url:SITE+'discord/img/avatar_coach.png',
  embeds:[{
    author:{name:'💡 ทริคประจำวันจากครูแดง · ข้อ '+(n+1)},
    title:T.t,description:T.b,color:0xD94B3D,
    image:T.img?{url:SITE+'discord/img/tip_'+T.img+'.jpg'}:undefined,
    thumbnail:T.img?undefined:{url:SITE+'discord/img/avatar_coach.png'},
    footer:{text:'Muay Thai Moe · เล่นได้ที่ manmercy.github.io/muay-thai-moe'}
  }]
};
if(!args.includes('--send')){console.log(JSON.stringify(payload,null,1));process.exit(0);}
const url=process.env.DISCORD_COACH;
if(!url){console.log('DISCORD_COACH is not set — skipped');process.exit(0);}
fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  .then(async r=>{if(!r.ok){console.error('Discord said',r.status,await r.text());process.exit(1);}console.log('sent tip '+(n+1));});
