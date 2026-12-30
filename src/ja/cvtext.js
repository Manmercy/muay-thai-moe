/* v1.91.609 (Man, 30 Dec: "why is this card a mess"): Safari on iPhone (seen on iOS 26.5, WebKit bug 316235) takes Thai text for zero wide when a canvas is told to centre it or
   set it from the right, so every such line starts at its middle and runs off to the right: names on the camp card, speech bubbles in the camp, counters in the minigames.
   measureText is right there, so on Safari the place is worked out here and the text is drawn from the left. A Safari that has the fix gets the same picture. Other browsers are left alone. */
(()=>{if(typeof CanvasRenderingContext2D==="undefined")return;const ua=navigator.userAgent||"";if(!/AppleWebKit/.test(ua)||/Chrome|Chromium|Android/.test(ua))return;
  const P=CanvasRenderingContext2D.prototype;
  for(const k of ["fillText","strokeText"]){const raw=P[k];
    P[k]=function(s,x,y,max){s=String(s);const al=this.textAlign,mid=al==="center",end=al==="right"||al==="end",cap=max!==undefined;
      if(!/[^\x00-\u02ff]/.test(s)||!(mid||end||cap))return cap?raw.call(this,s,x,y,max):raw.call(this,s,x,y);
      const w=this.measureText(s).width,z=cap&&w>max&&w>0?Math.max(0,max)/w:1,X=x-(mid?w*z/2:end?w*z:0);this.textAlign="left";
      try{if(z===1)raw.call(this,s,X,y);else{const m=this.getTransform();this.translate(X,y);this.scale(z,1);raw.call(this,s,0,0);this.setTransform(m);}}finally{this.textAlign=al;}};}
})();
