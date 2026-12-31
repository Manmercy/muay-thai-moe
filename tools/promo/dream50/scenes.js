// J(name, beats or seconds, setup, [[at, fn, arg]…], {settle, pv:[seconds to look at], nowipe}) — the film is cut on the beat: 144 a minute, 72 beats = 30 seconds
module.exports=(J,F)=>{const V=F==='v',B=60/144;
 const PLAY=([k,i,intro,sub,title,dark,rate])=>{const m=DMV[k].m[i];DMX.por=null;for(const q in DM_PC)delete DM_PC[q];if(dark){if(!window.__sil){const im=dmPor(k),c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#0a0416';x.fillRect(0,0,c.width,c.height);c.naturalWidth=c.width;c.naturalHeight=c.height;window.__sil=c;}DMX.por={[k]:window.__sil};}CAP();dmPlay(k,m,{sub:sub||'',title:title==null?m.n:title,mute:1,intro,rate:rate||1,T:intro?4000:0,shot:()=>ST.cv},()=>{});};
 const strong=()=>{};
 J('run1',6,()=>{ST0(0,0,1);},[[0,h=>{CAP(h);ACT.drrun();},'<small>ถ้าคืนนี้…</small>ปู่ชัยมาเข้าฝัน']],{pv:[.3,1,1.8,2.4],noin:1});
 J('talk',6,()=>{ST0(0);UI.drCards=[{t:'talk',k:'open'}];UI.drLn=0;render();},[],{pv:[.5,2.2]});
 J('run2',6,()=>{ST0(10,0,1);},[[0,h=>{CAP(h);ACT.drrun();},'บันไดฝัน <b>50 ชั้น</b><small>ไปกันทั้งค่าย</small>']],{pv:[.3,1,1.8,2.4]});
 J('pick',4,()=>{ST0(9);},[[0,h=>CAP(h),'เลือกคน<b>ขึ้นชก</b>'],[.42,()=>{const e=[...document.querySelectorAll('.dst [data-act="drsel"]')][2];if(e){TAP(e);e.click();}else console.log('!!no pick '+[...document.querySelectorAll('.dst button')].map(b=>b.dataset.act).join());}],[1.25,()=>{TAP('.dst [data-act="drgo"]');}]],{pv:[.4,.7,1.4]});
 const boss=(n,k,fl,name,from,rate)=>J(n,6,`ST0(${fl-1})`,[[0,PLAY,[k,0,1,'บอสชั้น '+fl,name]],[from,PLAY,[k,0,0,name,null,0,rate]]],{pv:[.5,1.4,1.9,2.3],settle:200});
 boss('b1','dr_tiger',10,'ไอ้เสือหมัดเถื่อน',.78,1);boss('b2','dr_fourlines',20,'ครูใหญ่สี่สาย',.75,1.2);boss('b3','dr_allstyle',30,'แชมป์รวมศาสตร์',.78,1);boss('b4','dr_king',40,'ราชาเวทีใหญ่',.72,1.25);
 for(const [i,n,l] of [[1,15,0],[2,20,1],[3,30,1]])J('t'+i,3,()=>{},[[0,([n,l,h])=>{ST0(n);UI.drCards=[{t:'story',n}];UI.drLn=l;render();CAP(h,1);},[n,l,'ทุก 5 ชั้น<br>ปู่เล่า<b>เรื่องเก่า</b>']]],{pv:[.3,.9],settle:50});
 J('top',9,()=>{ST0(48);},[[0,PLAY,['dr_chai',2,1,'บนยอด…','ใครรออยู่?',1]],[1.25,PLAY,['dr_chai',2,0,'','',1,1.25]]],{pv:[.8,1.9,2.5,2.9,3.3,3.6],settle:200});
 J('end',8,()=>{ST0(48);},[[0,()=>END()]],{pv:[.3,1.2,3],settle:200,noout:1});
 /* the loop of the popup: no words, no face that gives the end away */
 J('p1',1.7,()=>{ST0(5,0,1);},[[0,()=>ACT.drrun()]],{pv:[.3,1,1.6],nowipe:1,secs:1});
 [['p2','dr_tiger',1],['p3','dr_king',.95],['p4','dr_allstyle',.95]].forEach(([n,k,l])=>J(n,l,'ST0(5)',[[0,PLAY,[k,0,0]]],{pv:[.1,.5,.9],settle:50,nowipe:1,secs:1,skip:({dr_tiger:.5,dr_king:1.1,dr_allstyle:.5})[k]}));
 J('p5',1.6,()=>{ST0(48);},[[0,PLAY,['dr_chai',2,0,'','',1]]],{pv:[.1,.8,1.3],settle:50,nowipe:1,secs:1,skip:1.7});
};
