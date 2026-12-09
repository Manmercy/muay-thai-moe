# Writes src/qroute.js from tools/qroute_content.py and adds the English lines to tools/i18n/extra.json.
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from qroute_content import R

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda x: json.dumps(x, ensure_ascii=False)
en = {}

def line(l):
    sp, f, th, e = l
    en[th] = e
    return [sp, f, th]

data = {}
for g, d in R.items():
    evs = []
    for e in d["events"]:
        ch = []
        for th, e2, gain, rep in e["choices"]:
            en[th] = e2
            ch.append([th, gain, [line(x) for x in rep]])
        evs.append({"bg": e["bg"], "l": [line(x) for x in e["lines"]], "c": ch})
    data[g] = {"ev": evs, "win": [line(x) for x in d["heart"]["win"]], "lose": [line(x) for x in d["heart"]["lose"]]}

js = """/* v1.91.400 (Man: "each girl should have her own route and endings, Umamusume-style"): Quick Mode routes.
   Four bond moments per girl (after her first fight, before the sub-district qualifier, mid-year, before the final),
   each with two answers (15 or 6 bond). If most of the moments she saw got the answer closer to her heart
   (all of 1-2, 2 of 3, 3 of 4), her heart epilogue joins the ending: one for a title run (champion or final), one for a run that fell short.
   Content lives in tools/qroute_content.py; tools/qroute_build.py writes this file. */
const QR=""" + J(data) + """;
const QR_START=20;
const qBond=G=>(G&&G.casual&&G.casual.bond!=null?G.casual.bond:QR_START);
function qBondAdd(G,v){if(!G||!G.casual)return;G.casual.bond=Math.max(0,Math.min(100,qBond(G)+v));}
function qHeartOK(G){const L=(G&&G.casual&&G.casual.bondLog)||[],k=L.length,best=L.filter(x=>x[1]>=15).length;return k>0&&best>=k-Math.floor(k/3);}
const qrLook=id=>"casual";
function qrLine(id,[n,f,t],bg){const s=n==="nar"?{n:"nar",t}:n==="coach"?{n:"coach",t}:{n,f:f||"happy",l:qrLook(id),t};if(bg)s.bg=bg;return s;}
function qrSteps(id,i){const E=QR[id]&&QR[id].ev[i];if(!E)return [];const nm=casName(G,id);
  return [...E.l.map((x,k)=>qrLine(id,x,k===0?E.bg:null)),
   {choice:E.c.map(([t,gain,rep])=>({t,then:[{inject:G2=>{qBondAdd(G2,gain);G2.casual.bondLog=(G2.casual.bondLog||[]).concat([[i,gain]]);try{window.MTM_STATS&&MTM_STATS.track("quick_route",{girl:id,moment:i+1,gain,week:G2.week});}catch(e){}return [];}},...rep.map(x=>qrLine(id,x)),{n:"nar",t:`♥ ความสนิทกับ${nm} +${gain}`}]}))}];}
function qHeartSteps(G,title){const p=casPick(G),H=QR[p];if(!H||!qHeartOK(G))return [];
  return [{n:"nar",t:`♥ ฉากพิเศษ · ความผูกพันกับ${casName(G,p)}`},...H[title?"win":"lose"].map((x,k)=>qrLine(p,x,k===0?"camp_night":null))];}
const qrAlive=G=>G.casual&&G.casual.fail==null&&!G.ended;
const qrInS=G=>{const p=casPick(G);return [...((G.semis||{}).A||[]),...((G.semis||{}).B||[]),...((G.finalists||{}).A||[]),...((G.finalists||{}).B||[])].includes(p);};
const QR_WHEN=[
 G=>qYearFights(G).length>=1&&G.week<=15,
 G=>G.week>=16&&G.week<=19,
 G=>G.week>=31&&G.week<=37,
 G=>G.week>=42&&G.week<=48&&qrInS(G)];
if(typeof EVENTS!=="undefined")for(const id of Object.keys(QR))QR[id].ev.forEach((E,i)=>EVENTS.push({id:`qr_${id}_${i}`,casual:true,pri:58,look:"casual",bg:E.bg,
  when:G=>casualOn(G)&&casPick(G)===id&&qrAlive(G)&&QR_WHEN[i](G),steps:[{inject:()=>qrSteps(id,i)}]}));
"""
open(os.path.join(ROOT, "src", "qroute.js"), "w").write(js)
p = os.path.join(ROOT, "tools", "i18n", "extra.json")
x = json.load(open(p))
x.update(en)
x["♥ ความสนิทกับ"] = "♥ Bond with "
x["♥ ฉากพิเศษ · ความผูกพันกับ"] = "♥ Special scene · bond with "
json.dump(x, open(p, "w"), indent=1, ensure_ascii=False)
print("wrote src/qroute.js,", len(en), "English lines")
