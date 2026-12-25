const {chromium}=require('playwright'),fs=require('fs');const F='/home/claude/promo/package/files/';
const face=['latin','thai'].flatMap(s=>[700,900].map(w=>`@font-face{font-family:K;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${F}kanit-${s}-${w}-normal.woff2`).toString('base64')});${s==='thai'?'unicode-range:U+0E00-0E7F,U+200C-200D,U+25CC;':'unicode-range:U+0000-00FF,U+2000-206F;'}}`)).join('');
const P='#ec4880',R='#d8283c',B='#2f86ea',S='#18b87a',Y='#ffc450';
// caption ribbon: tag (coloured) + text
const cap=(tag,t,c)=>`<div class="cap"><b style="background:${c};${c===Y?'color:#1a1020':''}"><i>${tag}</i></b><span><i>${t}</i></span></div>`;
const T={
 title:`<div class="ttl"><em>ARC 4</em><h1>ศึกชิงเจ้า<br>สี่ภาค</h1><p>ออกตระเวนชกทั่วไทย</p></div>`,
 c_tab:cap('เดินทาง','วางแผนเส้นทาง 16 จังหวัด ทั่วสี่ภาค',Y),c_road:cap('เดินทาง','ขับรถข้ามประเทศ วิวเปลี่ยนตามภาค',Y),c_vn:cap('เดินทาง','ทุกจังหวัดมีเรื่องราวรออยู่',Y),
 c_e1:cap('สงขลา','สมิหลา เวทีต้องรอหวีผมก่อน',S),c_e2:cap('เพชรบุรี','หม้อแกง มีขนมมาฝากกรรมการ',B),c_e3:cap('บุรีรัมย์','สายฟ้า มาพร้อมเสียงฟ้าร้อง',R),
 c_f0:cap('ภาคเหนือ','ดวลแชมป์ ใบบัว',P),c_f1:cap('ภาคอีสาน','ดวลแชมป์ ทับทิม',R),c_f2:cap('ภาคกลาง','ดวลแชมป์ อลิเซีย',B),c_f3:cap('ภาคใต้','ดวลแชมป์ ชบา',S),
 c_s1:cap('เนื้อเรื่องใหม่','วิถีนักมวยหญิง',P),c_s2:cap('เนื้อเรื่องใหม่','มุกไทยจัดเต็ม',Y),c_s3:cap('เนื้อเรื่องใหม่','ใกล้ชิดแชมป์ทั้งสี่ภาค',S),
 c_k0:cap('มวยพื้นบ้าน','มวยคาดเชือก',P),c_k1:cap('มวยพื้นบ้าน','มวยโบราณ เสือลากหาง',R),c_k2:cap('มวยพื้นบ้าน','มวยตับจาก ปิดตาชก',B),c_k3:cap('มวยพื้นบ้าน','มวยทะเล ใครตกน้ำก่อนแพ้',S),
 c_m:cap('มินิเกม','จุดบั้งไฟ · ร้องคู่ไลฟ์สด · แล่นเรือใบ',Y),
 n0:`<div class="nm"><em style="background:${P}">แชมป์ภาคเหนือ</em><h2>ใบบัว</h2><p>ดอกบัวซ่อนหนามแห่งล้านนา</p></div>`,n1:`<div class="nm"><em style="background:#8e1424">แชมป์ภาคอีสาน</em><h2>ทับทิม</h2><p>ทับทิมเอกแดนอีสาน</p></div>`,
 n2:`<div class="nm"><em style="background:#123f86">แชมป์ภาคกลาง</em><h2>อลิเซีย</h2><p>เจ้าหญิงมวยไทย</p></div>`,n3:`<div class="nm"><em style="background:#0b5a3c">แชมป์ภาคใต้</em><h2>ชบา</h2><p>หมัดใต้ฝุ่น</p></div>`,
 l16:`<div class="l16"><h3>แชมป์จังหวัด 16 คน</h3></div>`,

 r0:`<div class="ttl"><em>ศึกชิงเจ้าสี่ภาค</em><h1>ภาคเหนือ</h1><p>ใครคือแชมป์ของภาคนี้</p></div>`,r1:`<div class="ttl"><em>ศึกชิงเจ้าสี่ภาค</em><h1>ภาคอีสาน</h1><p>ใครคือแชมป์ของภาคนี้</p></div>`,r2:`<div class="ttl"><em>ศึกชิงเจ้าสี่ภาค</em><h1>ภาคกลาง</h1><p>ใครคือแชมป์ของภาคนี้</p></div>`,r3:`<div class="ttl"><em>ศึกชิงเจ้าสี่ภาค</em><h1>ภาคใต้</h1><p>ใครคือแชมป์ของภาคนี้</p></div>`,
 v0:cap('ออกเดินทาง','ขับรถขึ้นเหนือ ไปเชียงราย',P),v1:cap('ออกเดินทาง','ขับรถไปอีสาน ถึงอุดรธานี',R),v2:cap('ออกเดินทาง','ขับรถเข้าภาคกลาง ไปสุพรรณบุรี',B),v3:cap('ออกเดินทาง','ขับรถลงใต้ ไปสงขลา',S),
 m0:cap('เชียงราย','ใบบัวมารอที่วัดร่องขุ่น',P),m1:cap('อุดรธานี','ทับทิมนัดเจอที่ทะเลบัวแดง',R),m2:cap('สุพรรณบุรี','อลิเซียรออยู่บนหอคอยชมเมือง',B),m3:cap('สงขลา','ชบายืนรอที่หาดสมิหลา',S),
 k0:cap('มินิเกม','นวดแผนโบราณ กับใบบัว',P),k1:cap('มินิเกม','จุดบั้งไฟ กับทับทิม',R),k2:cap('มินิเกม','ร้องคู่ไลฟ์สด กับอลิเซีย',B),k3:cap('มินิเกม','แล่นเรือใบ กับชบา',S),
 d0:cap('หลังแข่งเสร็จ','เที่ยวกลางคืนด้วยกัน ที่เชียงราย',P),d1:cap('หลังแข่งเสร็จ','ไปฟ้อนหมอลำด้วยกัน ที่อุดรธานี',R),d2:cap('หลังแข่งเสร็จ','นั่งคุยกันหน้าปรางค์สามยอด ลพบุรี',B),d3:cap('หลังแข่งเสร็จ','เดินเล่นด้วยกัน ที่สุราษฎร์ธานี',S),
 e0:`<div class="end"><h1>ศึกชิงเจ้าสี่ภาค</h1><em>EARLY ACCESS 30 ธันวาคม</em><p>มาดวลกับใบบัวได้ฟรีบนเว็บ ทั้งคอมและมือถือ</p></div>`,e1:`<div class="end"><h1>ศึกชิงเจ้าสี่ภาค</h1><em>EARLY ACCESS 30 ธันวาคม</em><p>มาดวลกับทับทิมได้ฟรีบนเว็บ ทั้งคอมและมือถือ</p></div>`,e2:`<div class="end"><h1>ศึกชิงเจ้าสี่ภาค</h1><em>EARLY ACCESS 30 ธันวาคม</em><p>มาดวลกับอลิเซียได้ฟรีบนเว็บ ทั้งคอมและมือถือ</p></div>`,e3:`<div class="end"><h1>ศึกชิงเจ้าสี่ภาค</h1><em>EARLY ACCESS 30 ธันวาคม</em><p>มาดวลกับชบาได้ฟรีบนเว็บ ทั้งคอมและมือถือ</p></div>`, end:`<div class="end"><h1>ศึกชิงเจ้าสี่ภาค</h1><em>EARLY ACCESS 30 ธันวาคม</em><p>เล่นฟรีบนเว็บ ทั้งคอมและมือถือ</p></div>`,
 url:`<div class="url"><b>manmercy.github.io/muay-thai-moe</b><span>Discord: discord.gg/pgBG3cd9HD</span></div>`};
const pv={chiangrai:'เชียงราย',nan:'น่าน',uttaradit:'อุตรดิตถ์',lampang:'ลำปาง',udon:'อุดรธานี',khonkaen:'ขอนแก่น',buriram:'บุรีรัมย์',ubon:'อุบลราชธานี',lopburi:'ลพบุรี',suphan:'สุพรรณบุรี',phetchaburi:'เพชรบุรี',chanthaburi:'จันทบุรี',chumphon:'ชุมพร',surat:'สุราษฎร์ธานี',nakhonsi:'นครศรีธรรมราช',songkhla:'สงขลา'};
for(const k in pv)T['p_'+k]=`<div class="pv">${pv[k]}</div>`;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1920,height:1000}});
await p.setContent(`<style>${face}*{margin:0;box-sizing:border-box;font-family:K}body{background:transparent}#x{display:inline-block;padding:14px}
.cap{display:flex;height:70px;transform:skewX(-14deg);border:4px solid #faf8f2;background:#0e0a14;font-size:40px;line-height:1.55;color:#fff;white-space:nowrap}.cap b{padding:0 30px;font-weight:900}.cap span{padding:0 36px 0 28px;font-weight:700}.cap i{display:inline-block;transform:skewX(14deg);font-style:normal}
.ttl em{display:inline-block;font-style:normal;font-weight:900;font-size:40px;background:${Y};color:#150d1c;padding:0 24px;transform:skewX(-14deg)}.ttl h1{font-size:176px;line-height:1.22;font-weight:900;color:#fff;padding-top:12px}.ttl p{font-size:54px;font-weight:700;color:${Y}}
.nm em{display:inline-block;font-style:normal;font-weight:900;font-size:50px;color:#fff;padding:2px 28px;transform:skewX(-14deg);border:4px solid #fff}.nm h2{font-size:270px;line-height:1.35;font-weight:900;color:#fff;margin-top:-10px;white-space:nowrap;text-shadow:10px 10px 0 #0e0a14}.nm p{font-size:50px;font-weight:700;color:#fff;background:#0e0a14;display:inline-block;padding:4px 28px;transform:skewX(-14deg)}
.l16 h3{font-size:96px;font-weight:900;color:#fff;line-height:1.4;white-space:nowrap}.pv{font-size:30px;font-weight:700;color:#fff;white-space:nowrap}
.end h1{font-size:150px;line-height:1.35;font-weight:900;color:#fff;white-space:nowrap}.end em{display:inline-block;font-style:normal;font-weight:900;font-size:64px;background:${Y};color:#150d1c;padding:4px 34px;transform:skewX(-14deg)}.end p{font-size:44px;font-weight:700;color:#fff;margin-top:18px}
.url b{display:block;font-size:50px;font-weight:900;color:${Y};white-space:nowrap}.url span{font-size:36px;font-weight:700;color:#fff}</style><div id="x"></div>`);
await p.evaluate(()=>Promise.all([document.fonts.load('900 40px K','กA'),document.fonts.load('700 40px K','กA')]));
const O=(process.argv[2]||'').split(',').filter(Boolean);for(const k in T){if(O.length&&!O.includes(k))continue;await p.evaluate(h=>{document.getElementById('x').innerHTML=h;},T[k]);await p.evaluate(()=>document.fonts.ready);await (await p.$('#x')).screenshot({path:`txt/${k}.png`,omitBackground:true});}
await b.close();})();
