/* Man (30 Dec 2026): "a room on Discord to hand out codes, and a room that promotes the friend code, the ranks and the daily gift, once a week".
   The Coach Daeng bot makes the two rooms if they are missing (a room whose name already has the word is used as it is), then posts one topic every two or three days from discord/promo.json, in turn (Man, 30 Dec 23:10).
     node tools/discord-promo.js rooms   makes the rooms only
     node tools/discord-promo.js post    the next topic; does nothing if one went out in the last two days
     node tools/discord-promo.js show    prints the three posts, sends nothing
   No @everyone. What went out last is kept in discord/promo-state.json. Needs DISCORD_COACH_APP (the bot's token, in the repository's secrets). */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),F=n=>path.join(ROOT,'discord',n),read=(n,d)=>{try{return JSON.parse(fs.readFileSync(F(n),'utf8'));}catch(e){if(d)return d;throw e;}};
const API=process.env.DISCORD_API||'https://discord.com/api/v10',TOKEN=process.env.DISCORD_COACH_APP,SITE='https://manmercy.github.io/muay-thai-moe/',P=read('promo.json'),CFG=read('config.json'),DAY=864e5;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(method,p,body){for(let i=0;i<5;i++){const r=await fetch(API+p,{method,headers:{Authorization:'Bot '+TOKEN,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  if(r.status===429){const j=await r.json().catch(()=>({}));await sleep((j.retry_after||1)*1000+250);continue;}if(r.status===204)return null;const t=await r.text();if(!r.ok)throw new Error(method+' '+p+' → '+r.status+' '+t.slice(0,300));return t?JSON.parse(t):null;}throw new Error('rate limited: '+p);}
const LADDER=()=>(CFG.ladder||[]).filter(x=>x.msgs).map(x=>`**${x.role}** ${x.msgs} ข้อความ · ${x.days} วัน`).join('\n');
const body=o=>({embeds:[{title:o.title,description:o.text.replace('{ladder}',LADDER()),color:0xE8B84A,url:SITE+'?ref=discord',image:{url:SITE+'discord/news/'+o.img},footer:{text:'ค่ายศิริชัย · Muay Thai Moe'}}],allowed_mentions:{parse:[]}});
async function rooms(){const g=(await api('GET','/users/@me/guilds'))[0],me=await api('GET','/users/@me');if(!g)throw new Error('the bot is not in any server');let all=await api('GET','/guilds/'+g.id+'/channels');const out={g:g.id};
  const near=all.find(c=>(c.type===0||c.type===5)&&c.name.includes(CFG.announce||'ประกาศ')),cat=all.find(c=>c.type===4&&c.name.includes(P.category)),parent=cat?cat.id:near&&near.parent_id||undefined;
  /* members read and open threads; only the bot and the team post at the top */
  const ow=[{id:g.id,type:0,deny:String(2048),allow:String((1n<<35n)|(1n<<38n))},{id:me.id,type:1,allow:String(1024|2048|16384|32768|65536|8192|64)}];
  for(const R of P.rooms){let c=all.find(c=>(c.type===0||c.type===5)&&c.name.includes(R.find));if(c)console.log('room already there: '+c.name);else{c=await api('POST','/guilds/'+g.id+'/channels',{name:R.name,type:0,parent_id:parent,topic:R.topic,permission_overwrites:ow});console.log('made room '+c.name);await sleep(500);}out[R.key]=c.id;}
  return out;}
async function post(){const S=read('promo-state.json',{i:-1,at:0});if(Date.now()-S.at<1.7*DAY){console.log('one went out less than two days ago');return;}
  const L=P.posts.filter(x=>x.on!==false),o=L[(S.i+1)%L.length],r=await rooms(),m=await api('POST','/channels/'+r.promo+'/messages',body(o));
  if(o.thread){try{await api('POST','/channels/'+r.promo+'/messages/'+m.id+'/threads',{name:o.thread,auto_archive_duration:10080});}catch(e){console.log('no thread: '+e.message.slice(0,120));}}
  fs.writeFileSync(F('promo-state.json'),JSON.stringify({i:P.posts.indexOf(o),key:o.key,at:Date.now()},null,1)+'\n');console.log('posted '+o.key);}
(async()=>{const mode=process.argv[2]||'show';if(mode==='show'){for(const o of P.posts)console.log(JSON.stringify(body(o),null,1));return;}if(!TOKEN)throw new Error('DISCORD_COACH_APP is not set');if(mode==='rooms')return rooms();if(mode==='post')return post();throw new Error('rooms / post / show');})().catch(e=>{console.error(e.message);process.exit(1);});
