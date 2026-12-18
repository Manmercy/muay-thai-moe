#!/usr/bin/env python3
# usage: ja_save.py  -> reads /tmp/jb.json (from ja_next.py) and /tmp/J.json (list of Japanese, same order) and writes tools/i18n/ja/NNNN.json
import json,os,re,sys
here=os.path.dirname(os.path.abspath(__file__))
B=json.load(open('/tmp/jb.json'));J=json.load(open('/tmp/J.json'))
assert len(B)==len(J),(len(B),len(J))
bad=[]
def tags(s):return sorted(re.findall(r'<\/?[a-zA-Z0-9]+',s))
for i,(b,j) in enumerate(zip(B,J)):
    th=b['th']
    if tags(th)!=tags(j):bad.append((i,'tags',th[:40],j[:40]))
    if th.count('\n')!=j.count('\n'):bad.append((i,'newlines'))
    for ph in re.findall(r'\{[a-z0-9_]+\}|%s|%d',th):
        if ph not in j:bad.append((i,'placeholder',ph))
    if re.search(r'[\u0E00-\u0E3E\u0E40-\u0E7F]',j):bad.append((i,'thai left',j[:40]))
if bad:
    for x in bad:print('BAD',x)
    sys.exit(1)
d=os.path.join(here,'ja');n=len([f for f in os.listdir(d) if f.endswith('.json')])+1
fn=os.path.join(d,'%04d.json'%n)
json.dump({b['th']:j for b,j in zip(B,J)},open(fn,'w'),ensure_ascii=False,indent=0)
print('saved',fn,len(J))
