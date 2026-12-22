(function () {
  'use strict';
  const clamp = (n, max = 255) => Math.min(max, Math.max(0, n));
  const rgb = hex => hex.slice(1).match(/../g).map(v => parseInt(v, 16));
  const hex = values => '#' + values.map(v => Math.round(clamp(v)).toString(16).padStart(2, '0')).join('');
  const gray = (r,g,b) => r*.2126 + g*.7152 + b*.0722;
  const mix = (a,b,p) => {
    const end = rgb(b);
    return hex(rgb(a).map((v,i) => v + (end[i]-v)*p));
  };
  function hsl(color) {
    const [r,g,b] = rgb(color).map(v=>v/255);
    const max = Math.max(r,g,b), min = Math.min(r,g,b), d = max-min, l = (max+min)/2;
    const h = !d ? 0 : max===r ? (g-b)/d : max===g ? 2+(b-r)/d : 4+(r-g)/d;
    return [(360+h*60)%360, d ? d/(1-Math.abs(2*l-1)) : 0, l];
  }
  function fromHsl(h,s,l) {
    return hex([0,8,4].map(n=>{
      const k = (n+((h%360)+360)%360/30)%12;
      return 255*(l-s*Math.min(l,1-l)*Math.max(-1, Math.min(k-3,9-k,1)));
    }));
  }
  const luminance = c => gray(...rgb(c).map(v=>v<=10 ? v/3294.6 : ((v/255+.055)/1.055)**2.4));
  function ratio(a,b) {
    const x=luminance(a), y=luminance(b);
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  }
  const ink = c => luminance(c) > .17913 ? '#000000' : '#ffffff';
  function harmony(color, type, n) {
    const [h,s,l] = hsl(color);
    const offsets = { analogous:[0,-28,28,-56,56], complementary:[0,180], split:[0,150,210],
      triadic:[0,120,240], square:[0,90,180,270], monochrome:[0] }[type];
    return Array.from({length:n}, (_,i)=>{
      if (!i) return color;
      const shift = offsets[i%offsets.length], t = Math.floor(i/offsets.length);
      const light = type === 'monochrome' ? .12 + .76*(i-1)/Math.max(1,n-2)
        : clamp(.49 + [0,.24,-.22,.36,-.34][t] + .08*Math.sin(i*2),.95);
      return fromHsl(h+shift,Math.max(type==='monochrome'?0:.4,s-.05*t),light);
    });
  }

  function canvas(w,h) {
    const el=document.createElement('canvas');
    el.width=Math.max(1,Math.round(w)); el.height=Math.max(1,Math.round(h));
    return el;
  }
  function sample(src,w,h,matte='#ffffff') {
    const c=canvas(w,h), ctx=c.getContext('2d');
    if (matte) { ctx.fillStyle=matte; ctx.fillRect(0,0,c.width,c.height); }
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(src,0,0,c.width,c.height);
    return c;
  }
  function randomStream(seed) {
    return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  function landscape() {
    const c=canvas(1080,720), ctx=c.getContext('2d'), rand=randomStream(431);
    const sky=ctx.createLinearGradient(0,0,0,530);
    ['#181535','#65468c','#e97476','#ffc483','#ffeaa2'].forEach((v,i)=>sky.addColorStop(i/4,v));
    ctx.fillStyle=sky; ctx.fillRect(0,0,1080,720);
    ctx.fillStyle='#fff4cf';
    for(let i=0;i<175;i++) ctx.fillRect(rand()*1080,rand()*240,2,2);
    ctx.beginPath(); ctx.arc(721,304,137,0,Math.PI*2); ctx.fill();
    function ridge(y,amp,color) {
      let jitter=0;
      ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(0,720);
      for(let x=0;x<=1080;x+=2) {
        jitter=jitter*.96+rand()*7-3.5;
        ctx.lineTo(x,y+Math.sin(x*.009+y)*amp+Math.cos(x*.023+y)*amp*.28+jitter);
      }
      ctx.lineTo(1080,720); ctx.fill();
    }
    ridge(396,62,'#cd656c'); ridge(446,50,'#874469'); ridge(486,35,'#472d57');
    ctx.fillStyle='#f59376'; ctx.fillRect(0,518,1080,202);
    for(let i=0;i<750;i++) {
      const x=rand()*1080, y=518+rand()*205;
      ctx.fillStyle=Math.abs(x-721)<rand()*190?'#ffe6a1':'#bc627a';
      ctx.fillRect(x,y,rand()*55,1+rand()*4);
    }
    ridge(676,91,'#211d3e');
    return c;
  }

  // Farthest-point seeding followed by bounded k-means. Ignore transparent padding.
  function extract(src,n) {
    const k=Math.min(1,100/Math.max(src.width,src.height)), c=sample(src,src.width*k,src.height*k,null);
    const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data, pixels=[];
    for(let i=0;i<data.length;i+=4) if(data[i+3]>32) pixels.push([data[i],data[i+1],data[i+2]]);
    if (!pixels.length) throw Error('no visible colours in this image');
    const dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
    let centers=[pixels[0]];
    const closest=pixels.map(()=>Infinity);
    while(centers.length<n) {
      let best=0;
      pixels.forEach((p,i)=>{
        closest[i]=Math.min(closest[i],dist(p,centers.at(-1)));
        if(closest[i]>closest[best]) best=i;
      });
      if (!closest[best]) break;
      centers.push(pixels[best]);
    }
    let sums;
    for(let t=0;t<9;t++) {
      sums=centers.map(()=>[0,0,0,0]);
      for(const p of pixels) {
        let id=0, min=Infinity;
        centers.forEach((v,i)=>{ const d=dist(p,v); if(d<min) {min=d; id=i;} });
        const sum=sums[id];
        sum[0]+=p[0]; sum[1]+=p[1]; sum[2]+=p[2]; sum[3]++;
      }
      centers=sums.map(([r,g,b,m],i)=>m?[r/m,g/m,b/m]:centers[i]);
    }
    const sorted=centers.map((color,i)=>({color:hex(color),count:sums[i][3]}))
      .sort((a,b)=>b.count-a.count);
    return [...new Set(sorted.filter(v=>v.count).map(v=>v.color))];
  }

  const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const kernels={
    'Floyd–Steinberg':[[1,0,7/16],[-1,1,3/16],[0,1,5/16],[1,1,1/16]],
    Atkinson:[[1,0,.125],[2,0,.125],[-1,1,.125],[0,1,.125],[1,1,.125],[0,2,.125]]
  };
  function dither(src,o,colors) {
    const w=Math.max(1,Math.min(o.width,Math.round(2048*src.width/src.height)));
    const h=Math.max(1,Math.min(2048,Math.round(src.height*w/src.width)));
    const c=sample(src,w,h), ctx=c.getContext('2d'), frame=ctx.getImageData(0,0,w,h);
    const data=frame.data, values=new Float32Array(w*h);
    const palette=colors.map(rgb).sort((a,b)=>gray(...a)-gray(...b));
    const levels=palette.length-1, kernel=kernels[o.method];
    for(let i=0;i<values.length;i++) {
      const j=i*4;
      const v=clamp((gray(data[j],data[j+1],data[j+2])-128)*o.contrast/100+128+o.brightness);
      values[i]=(o.invert?255-v:v)*levels/255;
    }
    for(let i=0;i<values.length;i++) {
      const x=i%w, y=Math.floor(i/w);
      let offset=0;
      if(o.method==='Bayer') offset=(bayer[x%4+(y%4)*4]-7.5)/16;
      if(o.method==='halftone') {
        const dx=(x%o.cell+.5)/o.cell-.5, dy=(y%o.cell+.5)/o.cell-.5;
        offset=clamp(Math.PI*(dx*dx+dy*dy),1)-.5;
      }
      const level=clamp(Math.round(values[i]+offset*o.strength/100),levels);
      if(kernel) {
        const error=(values[i]-level)*o.strength/100;
        for(const [dx,dy,m] of kernel) {
          if(x+dx>=0 && x+dx<w && y+dy<h) values[i+dx+dy*w]+=error*m;
        }
      }
      data.set(palette[level],i*4);
    }
    ctx.putImageData(frame,0,0);
    return c;
  }

  function ascii(src,o) {
    const braille=o.mode==='Braille';
    const cols=Math.max(1,Math.min(o.columns,Math.round(320*src.width/src.height*100/o.aspect)));
    const rows=Math.max(1,Math.min(320,Math.round(cols*src.height/src.width*o.aspect/100)));
    const w=cols*(braille?2:1), h=rows*(braille?4:1);
    const chars=graphemes(o.mode==='blocks'?' ░▒▓█':o.ramp || ' .:-=+*#%@');
    const data=sample(src,w,h,'#000000').getContext('2d').getImageData(0,0,w,h).data;
    const out=canvas(cols*10,rows*20), ctx=out.getContext('2d');
    ctx.fillStyle=o.paper; ctx.fillRect(0,0,out.width,out.height);
    ctx.font='16px monospace'; ctx.textBaseline='middle';
    const lines=[], ansi=[];
    const bits=[1,8,2,16,4,32,64,128];
    for(let y=0;y<rows;y++) {
      let line='', sequence='', last='';
      for(let x=0;x<cols;x++) {
        let r=0,g=0,b=0, mask=0, value=0;
        const count=braille?8:1;
        for(let i=0;i<count;i++) {
          const j=4*(braille?(y*4+(i>>1))*w+x*2+(i%2):y*w+x);
          r+=data[j]; g+=data[j+1]; b+=data[j+2];
          const v=gray(data[j],data[j+1],data[j+2]);
          value=o.invert?255-v:v;
          if(value>=o.threshold) mask|=bits[i];
        }
        const char=braille?String.fromCodePoint(0x2800+mask):chars[Math.round(value/255*(chars.length-1))];
        const color=o.colour?hex([r/count,g/count,b/count]):o.ink;
        line+=char;
        if(color!==last) sequence+='\x1b[38;2;'+rgb(color).join(';')+'m';
        last=color; sequence+=char;
        ctx.fillStyle=color;
        if(braille) {
          bits.forEach((bit,i)=>{ if(mask&bit) ctx.fillRect(x*10+i%2*5+1,y*20+(i>>1)*5+1,3,3); });
        } else ctx.fillText(char,x*10,y*20+10,10);
      }
      lines.push(line); ansi.push('\x1b[48;2;'+rgb(o.paper).join(';')+'m'+sequence+'\x1b[0m');
    }
    return {canvas:out, text:lines.join('\n'), ansi:ansi.join('\n'),cols,rows};
  }

  // Canvas draws back to front. CSS lists the same layers from front to back.
  function gradient(o) {
    const c=canvas(o.width,o.height), ctx=c.getContext('2d'), css=[];
    const w=c.width,h=c.height;
    function paint(g,prefix,stops) {
      for(const [v,p] of stops) g.addColorStop(p/100,v);
      ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
      css.unshift(prefix+', '+stops.map(([v,p])=>v+' '+p+'%').join(', ')+')');
    }
    function radial(x,y,r,stops) {
      const radius=Math.round(r*Math.hypot(w,h)/100);
      paint(ctx.createRadialGradient(x*w/100,y*h/100,0,x*w/100,y*h/100,radius),
        `radial-gradient(circle ${radius}px at ${x}% ${y}%`,stops);
    }
    for(const layer of o.layers) {
      const {type,x,y,angle,radius,opacity}=layer, a=hex([opacity*2.55]).slice(1);
      const stops=layer.stops.map(s=>[s.color+a,s.pos]).sort((p,q)=>p[1]-q[1]);
      if(type==='mesh') {
        const [base,...points]=layer.stops;
        paint(ctx.createLinearGradient(0,0,w,h),'linear-gradient(90deg',[[base.color+a,0],[base.color+a,100]]);
        for(const s of points) radial(s.x,s.y,radius,[[s.color+a,0],[s.color+'00',100]]);
      } else if(type==='radial') radial(x,y,radius,stops);
      else if(type==='conic') {
        paint(ctx.createConicGradient((angle-90)*Math.PI/180,w*x/100,h*y/100),
          `conic-gradient(from ${angle}deg at ${x}% ${y}%`,stops);
      } else {
        const t=angle*Math.PI/180, dx=Math.sin(t), dy=-Math.cos(t);
        const d=(Math.abs(w*dx)+Math.abs(h*dy))/2;
        paint(ctx.createLinearGradient(w/2-dx*d,h/2-dy*d,w/2+dx*d,h/2+dy*d),
          `linear-gradient(${angle}deg`,stops);
      }
    }
    if(o.grain) {
      const tile=canvas(96,96), tc=tile.getContext('2d'), frame=tc.createImageData(96,96), rand=randomStream(37);
      for(let i=0;i<frame.data.length;i+=4) {
        frame.data.fill(rand()>.5?255:0,i,i+3); frame.data[i+3]=rand()*o.grain*2.55;
      }
      tc.putImageData(frame,0,0);
      ctx.fillStyle=ctx.createPattern(tile,'repeat'); ctx.fillRect(0,0,w,h);
      css.unshift('url("'+tile.toDataURL()+'")');
    }
    return {canvas:c,css:'background-image: '+css.join(',\n  ')+';'};
  }
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter():null;
  const graphemes=text=>segmenter?Array.from(segmenter.segment(text),v=>v.segment):Array.from(text);
  window.GraphicsStudio={canvas,sample,landscape,extract,harmony,ratio,mix,ink,hex,rgb,hsl,fromHsl,dither,ascii,gradient,graphemes};
})();
