#!/usr/bin/env node
/* Coach Daeng's daily tip on Discord. One tip a day from discord/coach-tips.json, in order,
   looping when the list ends (day 0 = 30 Nov 2026, Thailand time — tip 1 was sent by hand that night). No state to keep.
   node tools/discord-coach.js          → print today's message (dry run)
   node tools/discord-coach.js --send   → send to $DISCORD_COACH
   node tools/discord-coach.js --day 5  → print tip for day 5 */
const fs=require('fs'),path=require('path');
const SITE='https://manmercy.github.io/muay-thai-moe/';
/* Man (3 Dec 2026): Coach Daeng wears the Santa outfit while the Christmas event runs */
const COACH_AV=(d=>d>='2026-12-04'&&d<='2027-01-04')(new Date(Date.now()+7*3600e3).toISOString().slice(0,10))?'discord/img/avatar_coach_xmas.png':'discord/img/avatar_coach.png';
const tips=JSON.parse(fs.readFileSync(path.join(__dirname,'..','discord','coach-tips.json'),'utf8'));
const args=process.argv.slice(2),di=args.indexOf('--day');
const now=new Date(Date.now()+7*3600e3);                         // Bangkok date
const day=di>=0?+args[di+1]:Math.floor((Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())-Date.UTC(2026,10,30))/864e5);
const n=((day%tips.length)+tips.length)%tips.length,T=tips[n];
const payload={
  username:'ครูแดง · ค่ายศิริชัย',avatar_url:SITE+COACH_AV,
  embeds:[{
    author:{name:'💡 ทริคประจำวันจากครูแดง · ข้อ '+(n+1)},
    title:T.t,description:T.b,color:0xD94B3D,
    image:T.img?{url:SITE+'discord/img/'+(T.img.includes('/')?T.img:'tip_'+T.img)+'.jpg'}:undefined, /* 31 Dec 2026: the redone tips live in discord/img/coach/ (the old pictures stay where they were, for old posts) */
    thumbnail:T.img?undefined:{url:SITE+COACH_AV},
    footer:{text:'Muay Thai Moe · เล่นได้ที่ manmercy.github.io/muay-thai-moe'}
  }]
};
if(!args.includes('--send')){console.log(JSON.stringify(payload,null,1));process.exit(0);}
const url=process.env.DISCORD_COACH;
if(!url){console.log('DISCORD_COACH is not set — skipped');process.exit(0);}
/* Man (24 Dec 2026): the tip goes out once a day at noon Thailand time, never at night. A run that starts from 07:30 waits for 12:00
   (a job may last 6 h); one that starts 12:00-15:00 sends at once; any other hour does nothing. --now skips the clock (sent by hand). */
const NOON=12*60,EARLY=7*60+30,LATE=15*60;
const waitMin=m=>m<EARLY||m>=LATE?-1:Math.max(0,NOON-m);
const nowMin=()=>{const d=new Date(Date.now()+7*3600e3);return d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60;};
/* GitHub sometimes skips a scheduled run, so the workflow asks for several.
   With the bot token we look at the tip room first and stop if today's tip is already there. */
async function postedToday(){const tok=process.env.DISCORD_COACH_APP;if(!tok)return false;
  try{const w=await (await fetch(url)).json(),r=await fetch('https://discord.com/api/v10/channels/'+w.channel_id+'/messages?limit=20',{headers:{Authorization:'Bot '+tok}});
    if(!r.ok){console.log('could not read the tip room ('+r.status+') — sending anyway');return false;}
    const day=t=>new Date(Date.parse(t)+7*3600e3).toISOString().slice(0,10),today=day(new Date().toISOString());
    return (await r.json()).some(m=>m.webhook_id===w.id&&day(m.timestamp)===today);}catch(e){return false;}}
(async()=>{const w=args.includes('--now')||args.includes('--force')?0:waitMin(nowMin());
  if(w<0){console.log('not around noon in Thailand — nothing sent');process.exit(0);}
  if(w>0&&!(await postedToday())){console.log('waiting '+Math.round(w)+' min for noon');await new Promise(r=>setTimeout(r,w*60e3+2e3));}
  return postedToday();})().then(done=>{if(done&&!args.includes('--force')){console.log('today\'s tip is already in Discord');process.exit(0);}
fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  .then(async r=>{if(!r.ok){console.error('Discord said',r.status,await r.text());process.exit(1);}console.log('sent tip '+(n+1));});});
