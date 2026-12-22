// A mask uses the silhouette of the preceding visible surface, before lighting.
(() => {
  'use strict';
  const S=window.IconStudio;
  function maskedPasses(p) {
    const list=[...S.passes(p)];
    for (let i=1;i<list.length;i++) {
      const mode=list[i].layer.masking;
      if (!mode || mode==='none') continue;
      list[i].mask=list[i-1];
      if (mode!=='clip below') list[i-1].maskOnly=true;
    }
    return list.filter(pass=>!pass.maskOnly);
  }
  function passArt(pass,n,assets) {
    const raw=({members,layer:l})=>members?S.groupArt(members,n,assets,l.operation):S.raster(l,n,assets);
    const stack=[];
    for (let part=pass;part;part=part.mask) stack.push(part);
    let mask;
    for (const part of stack.reverse()) {
      const art=raw(part);
      if (mask) {
        const g=art.getContext('2d');
        g.save();
        g.setTransform(1,0,0,1,0,0);
        g.globalCompositeOperation=part.layer.masking==='inverse mask'?'destination-out':'destination-in';
        g.globalAlpha=part.mask.layer.opacity/100;
        g.drawImage(mask,0,0);
        g.restore();
        mask.width=0;
      }
      mask=art;
    }
    return mask;
  }
  function finish(src,l,[dx,dy]) {
    if (!l.inner && !l.noise && !l.stroke && !l.glow) return src;
    const n=src.width, c=S.surface(n), g=c.getContext('2d',{willReadFrequently:!!l.noise});
    g.drawImage(src,0,0);
    if (l.inner) {
      const inset=S.surface(n), ctx=inset.getContext('2d'),r=(5+l.inner*.32)*n/1024;
      ctx.fillStyle='#090922';ctx.fillRect(0,0,n,n);
      ctx.globalCompositeOperation='destination-out';
      ctx.filter='blur('+r+'px)';
      ctx.drawImage(src,-dx*r,-dy*r);
      g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=l.inner/100;
      g.drawImage(inset,0,0);g.restore();inset.width=0;
    }
    if (l.noise) {
      const frame=g.getImageData(0,0,n,n),d=frame.data;
      // Stable grain avoids flicker during interactive lighting and video export.
      let seed=42;
      for (let i=0;i<d.length;i+=4) {
        seed=(Math.imul(1664525,seed)+1013904223)>>>0;
        const v=(seed/4294967296-.5)*l.noise;
        if (d[i+3]) {d[i]+=v;d[i+1]+=v;d[i+2]+=v;}
      }
      g.putImageData(frame,0,0);
    }
    if (l.stroke || l.glow) {
      const plate=S.surface(n),ctx=plate.getContext('2d');
      const r=l.stroke*n/2048;
      if (r) {
        const steps=Math.max(12,Math.ceil(Math.PI*Math.sqrt(r*2)));
        for (let i=0;i<steps;i++) {
          const t=i*Math.PI*2/steps;
          ctx.drawImage(src,r*Math.cos(t),r*Math.sin(t));
        }
      } else ctx.drawImage(src,0,0);
      ctx.globalCompositeOperation='source-in';
      ctx.fillStyle=l.strokeColor;ctx.fillRect(0,0,n,n);
      g.globalCompositeOperation='destination-over';
      if (l.glow) {
        g.shadowColor=l.glowColor;g.shadowBlur=l.glow*n/700;
        g.shadowOffsetX=n*2;
        g.drawImage(plate,-n*2,0);
        g.shadowColor='transparent';
      }
      if (l.stroke) g.drawImage(plate,0,0);
      plate.width=0;
    }
    return c;
  }
  function sharpen(c,amount) {
    const n=c.width,g=c.getContext('2d'),f=g.getImageData(0,0,n,n),d=f.data,base=d.slice();
    for (let y=1;y<n-1;y++) for (let x=1;x<n-1;x++) {
      const i=(n*y+x)*4;
      if (base[i+3]!==255) continue;
      for (let j=i;j<i+3;j++) {
        const mean=(base[j-4]+base[j+4]+base[j-4*n]+base[j+4*n])/4;
        d[j]+=amount/100*(base[j]-mean);
      }
    }
    g.putImageData(f,0,0);
  }
  Object.assign(S,{maskedPasses,passArt,finish,sharpen});
})();
