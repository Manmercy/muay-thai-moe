# the man at the top as a shape: only his mongkhon, arm bands, gloves and shorts carry light (the face stays a secret)
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,os
R=os.path.dirname(os.path.abspath(__file__));a=Image.open(R+'/../../../a/npc_dr_chai_fight.webp').convert('RGBA');K=.8197
T=[[(240,132),(247,110),(300,113),(360,111),(412,106),(420,112),(417,128),(360,131),(300,134),(256,143),(243,150)],
[(258,247),(290,239),(325,250),(338,275),(331,298),(310,311),(290,320),(279,343),(268,358),(263,384),(251,394),(250,430),(240,430),(235,405),(185,385),(180,378),(200,350),(213,330),(222,318),(231,287),(243,262)],
[(365,255),(400,238),(440,246),(456,265),(466,290),(468,320),(478,345),(497,375),(495,388),(455,402),(446,425),(436,425),(439,395),(426,370),(426,345),(405,319),(375,309),(360,290)]]
P=[[(750,104),(752,126),(718,130),(712,210),(675,210),(630,198),(636,150),(662,106),(700,100)],
[(603,294),(640,292),(696,306),(696,327),(640,324),(620,332),(622,404),(576,404),(580,350)],[(964,302),(985,302),(1017,328),(1040,370),(1036,404),(1003,388),(985,337),(957,324)],[(716,483),(921,483),(995,690),(995,702),(830,750),(650,692)]]
def poly(L):
 m=Image.new('L',a.size,0);d=ImageDraw.Draw(m)
 for q in L:d.polygon(q,fill=255)
 return np.asarray(m)>0
n=np.asarray(a).astype(float);h=np.asarray(a.convert('RGB').convert('HSV')).astype(float);H,S,V=h[...,0]*360/255,h[...,1]/255,h[...,2]/255
red=((H<14)|(H>335))&(S>.4)&(V>.2)
rope=poly(P[:1]and[[((x-550)/K,y/K) for x,y in P[0]]])
rp=poly([[((x-550)/K,y/K) for x,y in q] for q in P[1:]])&red
rp=np.asarray(Image.fromarray((rp*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MedianFilter(7)))>0
M=np.asarray(Image.fromarray(((poly(T)|rope|rp)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1))).astype(float)/255
L=n[...,:3].mean(-1,keepdims=True)/255;dark=np.array([12,5,26])+L*np.array([26,14,44])*.55
o=n.copy();o[...,:3]=dark*(1-M[...,None])+n[...,:3]*.86*M[...,None]
Image.fromarray(o.clip(0,255).astype('uint8')).save(R+'/sil.webp',quality=90)
