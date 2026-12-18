#!/usr/bin/env python3
# usage: ja_next.py N  -> writes /tmp/jb.json (the next N untranslated Thai segments, priority order) and prints them with the English line for reference
import json,sys,os,re
N=int(sys.argv[1]) if len(sys.argv)>1 else 120
here=os.path.dirname(os.path.abspath(__file__))
miss=json.load(open(os.path.join(here,'missing_ja.json')))
D={}
old=json.load(open(os.path.join(here,'segs_old.json')));C=json.load(open(os.path.join(here,'chunks.json')))
for i,ch in enumerate(C):
    e=json.load(open(os.path.join(here,'en/%02d.json'%i)))
    for j,k in enumerate(ch):D[old[k]]=e[j]
D.update(json.load(open(os.path.join(here,'extra.json'))))
# skip anything already saved in a batch but not yet regenerated
have={}
for fn in sorted(os.listdir(os.path.join(here,'ja'))):
    if fn.endswith('.json'):have.update(json.load(open(os.path.join(here,'ja',fn))))
out=[];
for f,v in miss:
    if v in have:continue
    out.append({'f':f,'th':v,'en':D.get(v,'')})
    if len(out)>=N:break
json.dump(out,open('/tmp/jb.json','w'),ensure_ascii=False)
for i,x in enumerate(out):print(i,x['f'][:4],json.dumps(x['th'],ensure_ascii=False)+(('  |EN '+json.dumps(x['en'],ensure_ascii=False)) if len(x['th'])<16 else ''))
left=sum(1 for f,v in miss if v not in have)
print('remaining',left)
