// collect every string literal / template chunk containing Thai, with positions
const acorn=require('acorn'),walk=require('acorn-walk'),fs=require('fs');
const SRC=(process.env.SRC||'../../src/'),FILES=['engine','cvtext','opening','oldev','chibi','data','story','pixel','mgart','campart','dust','tanichase','campshow','campcard','ui','crew','spar','quest','unlock','popev','dossier','chat','xlove','quizshow','ghost','pets','tiger','cup','mgr','chai','baiyok','pailin','xlove2','vector','scard','guide','daily','xmas','vault','growth','wmt','casual','qend','qroute','gtour','upd','online','trial','invite','arcs','pduel','ladder','cardup','storymap','shop','raid','dream','pvp','road','region','rgd','rgd_baibua','rgd_tabtim','rgd_chaba','rgd_alicia','rgd_cards','rgd_box','rgd_deep','rgd_love','rgd_way','rgd_folk','rgd_mini','rgd_letters','rgd_daeng','rgd_hang','rgd_room','rgd_post','rgd_charm','branch','brui','epic','epic2','foesk','rookie','rgart','rgtalk','rgmap','rgtrip','rgstops','rgev','rglife','rgbook','rgd_guide','rgd_cere','rgfin','homefix','desk','hang','thaifun','juice','trworth','flow','flow2','result','booth','giftreel','micro','spon','dgbox','yardhand','skfx','sktree','pixfx','ringfx','payfx','refcount','actalbum','mgroom','fpfx','fightmus','gifttalk','giftmo','bigteam','souv','pbag','staffx','khing','choices','roadmus','rgsoon','fbpop','xdraw','rgfixed','campui','demo','truck','fans','sharepic','pvcert','trans','campshop','spmode','quizbank','quizstage','rgfac','tanihome','cardwear','taniwear','festfx','waigame','newyear','evpop','vote','nyfw','recap','outrank','outaura','outring','sponguide','bracket','outpv','stair','dmove','drpop','fest','fest_core','fest_kid','fest_cny','fest_gang','fest_val','rgd_build','rgd_gift','triprs','plain','steps','storyreq','songs','camptalk','ghostui','modegift','giftrest','campinv'];const TH=/[฀-๿]/;
const out={};let segs=new Map();
for(const f of FILES){const code=fs.readFileSync(SRC+f+'.js','utf8');const ast=acorn.parse(code,{ecmaVersion:2022,sourceType:'script',allowReturnOutsideFunction:true});const L=[];
  const B={...walk.base,Property(n,st,c){if(n.key.type==='Literal')c(n.key,st);walk.base.Property(n,st,c);}};
  walk.full(ast,n=>{if(n.type==='Literal'&&typeof n.value==='string'&&TH.test(n.value))L.push({k:'s',s:n.start,e:n.end,v:n.value});
    if(n.type==='TemplateElement'&&TH.test(n.value.cooked))L.push({k:'t',s:n.start,e:n.end,v:n.value.cooked});},B);
  const by=new Map(L.filter(x=>x.k==='s').map(x=>[x.s,x]));const isStr=n=>n.type==='Literal'&&typeof n.value==='string'||n.type==='TemplateLiteral';
  const rm=n=>n.type==='BinaryExpression'&&n.operator==='+'?rm(n.right):n;
  walk.full(ast,n=>{if(n.type!=='BinaryExpression'||n.operator!=='+')return;
    if(n.right.type==='Literal'&&by.has(n.right.start)&&!isStr(rm(n.left)))by.get(n.right.start).pre=1;
    const lr=rm(n.left);if(lr.type==='Literal'&&by.has(lr.start)&&!isStr(n.right))by.get(lr.start).post=1;},B);
  out[f]=L;for(const x of L)segs.set(x.v,(segs.get(x.v)||'')||f);}
fs.writeFileSync('pos.json',JSON.stringify(out));
const arr=[...segs.keys()];fs.writeFileSync('segs.json',JSON.stringify(arr));
console.log('unique',arr.length,'chars',arr.reduce((a,b)=>a+b.length,0));
