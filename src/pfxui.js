/* level-up: a short gold burst behind each face that levelled */
if(typeof render==="function"){const o=render;window.render=render=function(){const r=o.apply(this,arguments);try{const m=UI.modal;
  if(m&&m.type==="levelup"&&!m.__pfx){m.__pfx=1;document.querySelectorAll(".lvrow .l").forEach((el,i)=>pfxOver(el,"collect-burst",{sc:1.4,left:"28px",top:"50%",delay:i*180}));}}catch(e){}return r;};}
