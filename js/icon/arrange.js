// Geometry in canvas units, independent of the current preview scale and lighting.
(() => {
  'use strict';
  const S=window.IconStudio;
  const limits=(a,b)=>[a,(a+b)/2,b];
  const axes=['x','y'];
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function rotate(degrees) {
    const angle=degrees*Math.PI/180, c=Math.cos(angle),s=Math.sin(angle);
    return (x,y)=>[x*c-y*s,x*s+y*c];
  }
  // The extrema of a cubic can fall between anchors. Control points themselves
  // aren't necessarily on the curve, so including them would add extra padding.
  function extremum(a,b,c,d,values) {
    values.push(a);
    if (b===a && c===d) return;
    const u=-a+3*b-3*c+d,v=2*(a-2*b+c),w=b-a;
    const det=v*v-4*u*w;
    if (det<0) return;
    const roots=Math.abs(u)<1e-9 ? [-w/v] : [(-v+Math.sqrt(det))/(2*u),(-v-Math.sqrt(det))/(2*u)];
    for (const t of roots) if (t>0 && t<1) {
      values.push(a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3);
    }
  }
  const measure=S.surface(1).getContext('2d');
  function bounds(l,assets) {
    const turn=rotate(l.rot), xs=[],ys=[];
    if (l.type==='image' || l.type==='text') {
      let w,h;
      if (l.type==='image') {
        const img=assets.get(l.src);
        w=img.naturalWidth; h=img.naturalHeight;
      } else {
        S.textStyle(measure,l);
        const m=measure.measureText(l.text);
        w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
        h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
      }
      const scale=l.size/Math.max(1,w,h)/2;
      for (const dx of [-1,1]) for (const dy of [-1,1]) {
        const [x,y]=turn(w*scale*dx*l.sx/100,h*scale*dy*l.sy/100);
        xs.push(l.x+x);ys.push(l.y+y);
      }
    } else {
      const point=(x,y)=>{
        const [u,v]=turn((x-500)*l.size*l.sx/100000,(y-500)*l.size*l.sy/100000);
        return [l.x+u,l.y+v];
      };
      for (const path of S.curves.contours(l)) {
        path.forEach((p,i)=>{
          const q=path[(i+1)%path.length];
          const a=point(p[0],p[1]),b=point(p[4],p[5]),c=point(q[2],q[3]),d=point(q[0],q[1]);
          extremum(a[0],b[0],c[0],d[0],xs);
          extremum(a[1],b[1],c[1],d[1],ys);
        });
      }
    }
    const extent=values=>limits(Math.min(...values),Math.max(...values));
    return {x:extent(xs),y:extent(ys)};
  }
  function box(layers,assets) {
    const items=layers.map(l=>bounds(l,assets));
    const span=k=>limits(Math.min(...items.map(b=>b[k][0])),Math.max(...items.map(b=>b[k][2])));
    return {x:span('x'),y:span('y')};
  }
  function units(layers) {
    const groups=new Map();
    for (const l of layers) {
      const key=l.group || l;
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(l);
    }
    return [...groups.values()];
  }
  function shift(layers,k,delta) {
    const amount=clamp(delta,-2048-Math.min(...layers.map(l=>l[k])),3072-Math.max(...layers.map(l=>l[k])));
    for (const l of layers) l[k]+=amount;
  }
  function align(layers,assets,axis,position,reference,mask) {
    const items=units(layers).map(group=>({group,b:box(group,assets)[axis]}));
    if (position==='space') {
      if (items.length<3) return;
      items.sort((a,b)=>a.b[1]-b.b[1]);
      let edge=items[0].b[2];
      const middle=items.slice(1,-1);
      const gap=(items.at(-1).b[0]-edge-middle.reduce((n,{b})=>n+b[2]-b[0],0))/(items.length-1);
      for (const {group,b} of middle) {
        shift(group,axis,edge+gap-b[0]);
        edge+=gap+b[2]-b[0];
      }
      return;
    }
    const inset=mask==='macOS'?85:0;
    const outer=reference==='safe'?inset+(1024-2*inset)*(['Android','watchOS'].includes(mask)?102/1024:1/8):0;
    const target=reference==='selection' && items.length>1 ? box(layers,assets)[axis] : limits(outer,1024-outer);
    for (const {group,b} of items) shift(group,axis,target[position]-b[position]);
  }
  function transform(layers,original,pivot,scale,angle) {
    const turn=rotate(angle);
    scale=clamp(scale,8/Math.min(...original.map(l=>l.size)),4096/Math.max(...original.map(l=>l.size)));
    const next=original.map(l=>{
      const [x,y]=turn((l.x-pivot.x)*scale,(l.y-pivot.y)*scale);
      return {x:pivot.x+x,y:pivot.y+y,rot:(l.rot+angle)%360,size:l.size*scale};
    });
    if (next.some(l=>axes.some(k=>l[k]<-2048 || l[k]>3072))) return;
    next.forEach((l,i)=>Object.assign(layers[i],l));
  }
  function guides(p,selected,assets,grid) {
    const targets={x:[512,0,1024],y:[512,0,1024]};
    const inset=p.mask==='macOS'?85:0;
    if (grid) for (const k of axes) {
      for (const i of [0,1,2,6,7,8]) targets[k].push(inset+(1024-2*inset)*i/8);
    }
    for (const l of p.layers) {
      if (selected.includes(l) || l.hidden || !S.resolve(l,p.mode).opacity) continue;
      const b=bounds(l,assets);
      for (const k of axes) targets[k].push(...b[k]);
    }
    return targets;
  }
  function snap(edges,targets,delta,threshold) {
    let guide,correction=0;
    for (const target of targets) for (const edge of edges) {
      const diff=target-edge-delta;
      if (Math.abs(diff)>=threshold) continue;
      threshold=Math.abs(diff);
      correction=diff;
      guide=target;
    }
    return {delta:delta+correction,guide};
  }
  S.arrange={bounds,box,units,shift,transform,align,guides,snap};
})();
