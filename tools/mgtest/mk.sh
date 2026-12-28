cd /home/claude/mgtest; python3 - <<'P'
s=open('/home/claude/mtm-flow/index.html',encoding='utf8').read()
j=open('launch.js',encoding='utf8').read()
s=s.replace('<link rel="manifest" href="manifest.webmanifest">','')
import re
m=re.search(r'<title>[^<]*</title>',s);print(m and m.group(0))
s=s.replace(m.group(0),'<title>ห้องลองมินิเกม Muay Thai Moe</title><meta name="claude:search" content="A menu of Muay Thai pixel-art mini-games to try one by one: timing, rhythm, sailing, rocket, folk boxing and running games. Each opens at once from a dark menu, can be replayed, and gets quick feedback tags the player can copy.">',1)
s=re.sub(r'window\.__MTM_(ART|CAMPART)=\[[^\]]*\]',r'window.__MTM_\1=[]',s) #NOPRE
i=s.rfind('</body>');s=s[:i]+'<script>'+j.replace('</script','<\\/script')+'</script>\n'+s[i:]
open('site/index.html','w',encoding='utf8').write(s)
P
cp /home/claude/mtm-flow/region.js site/region.js
