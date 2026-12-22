// Convert filled SVG geometry in a detached document. Never mount uploaded markup.
(() => {
  'use strict';
  const S=window.IconStudio;
  const fail=()=>{throw Error('use filled SVG paths or basic shapes · use + image for complex artwork');};
  const val=(el,k,def=0)=>{
    const raw=el.getAttribute(k);
    if (raw===null) return def;
    const v=Number(raw.replace(/px$/,''));
    if (!Number.isFinite(v)) fail();
    return v;
  };
  function geometry(el) {
    const attr=(k,d)=>val(el,k,d);
    if (el.localName==='path') return el.getAttribute('d');
    if (el.localName==='polygon') return 'M'+el.getAttribute('points')+'Z';
    if (el.localName==='rect') {
      const x=attr('x'),y=attr('y'),w=attr('width'),h=attr('height');
      const a=Math.min(w/2,attr('rx',attr('ry'))),b=Math.min(h/2,attr('ry',a));
      const arc='a'+a+' '+b+' 0 0 1 ';
      if (!a || !b) return 'M'+x+' '+y+'h'+w+'v'+h+'h'+(-w)+'Z';
      return ['M',x+a,y,'h',w-2*a,arc,a,b,'v',h-2*b,arc,-a,b,'h',2*a-w,arc,-a,-b,'v',2*b-h,arc,a,-b,'Z'].join(' ');
    }
    if (['ellipse','circle'].includes(el.localName)) {
      const a=attr('rx',attr('r')),b=attr('ry',attr('r'));
      return ['M',attr('cx')-a,attr('cy'),'a',a,b,0,1,0,2*a,0,'a',a,b,0,1,0,-2*a,0,'Z'].join(' ');
    }
    fail();
  }
  function coordinates(path) {
    const paths=[];
    let points;
    const anchor=(x,y)=>[x,y,x,y,x,y];
    path.iterate(([cmd,a,b,c,d,e,f],i,x,y)=>{
      if (cmd==='M') {points=[anchor(a,b)];paths.push(points);}
      else if (cmd==='L') points.push(anchor(a,b));
      else if (cmd==='H') points.push(anchor(a,y));
      else if (cmd==='V') points.push(anchor(x,a));
      else if (cmd==='Q' || cmd==='C') {
        if (cmd==='Q') {
          e=c;f=d;c=(2*a+e)/3;d=(2*b+f)/3;a=(2*a+x)/3;b=(2*b+y)/3;
        }
        points.at(-1).splice(4,2,a,b);
        points.push([e,f,c,d,e,f]);
      } else if (cmd!=='Z') fail();
    });
    for (const p of paths) {
      if (p.length>1 && Math.hypot(p.at(-1)[0]-p[0][0],p.at(-1)[1]-p[0][1])<1e-6) {
        p[0].splice(2,2,...p.pop().slice(2,4));
      }
      if (p.length===2) S.curves.split(p,0);
      if (p.length<3 || p.length>256) fail();
    }
    if (!paths.length || paths.length>32) fail();
    return paths;
  }
  async function importPaths(file) {
    if (file.size>2097152) throw Error('use an SVG under 2 MB for editable paths');
    const xml=new DOMParser().parseFromString(await file.text(),'image/svg+xml'),svg=xml.documentElement;
    if (xml.doctype || svg.localName!=='svg' || xml.querySelector('parsererror,style,script,foreignObject,animate')) fail();
    const view=svg.viewBox?.baseVal;
    const [x,y,w,h]=view?.width?[view.x,view.y,view.width,view.height]:[0,0,val(svg,'width'),val(svg,'height')];
    if (!w || !h) fail();
    const scale=800/Math.max(w,h),layers=[],parse=await TextEngine.toolbox.load('svgpath');
    const g=S.surface(1).getContext('2d',{willReadFrequently:true});
    function visit(el,fill,opacity,matrix,depth) {
      if (depth>32 || layers.length>=64) fail();
      if (['defs','title','desc','metadata'].includes(el.localName)) return;
      const attr=k=>el.style?.getPropertyValue(k) || el.getAttribute(k);
      if (attr('display')==='none' || attr('visibility')==='hidden') return;
      if (['mask','filter','clip-path','stroke'].some(k=>attr(k) && attr(k)!=='none')) fail();
      fill=attr('fill') || fill;
      opacity*=Number(attr('opacity')??1)*Number(attr('fill-opacity')??1);
      if (!Number.isFinite(opacity)) fail();
      const m=el.transform?.baseVal?.consolidate()?.matrix;
      if (m) matrix=matrix.multiply(m);
      if (el===svg || el.localName==='g') {
        for (const child of el.children) visit(child,fill,opacity,matrix,depth+1);
        return;
      }
      if (fill==='none' || !opacity) return;
      if (!CSS.supports('color',fill) || /var\(|url\(/i.test(fill)) fail();
      const d=geometry(el);
      if (!d || d.length>200000) fail();
      const path=parse(d);
      if (path.err) fail();
      const {a,b,c,d:dy,e,f}=matrix;
      const paths=coordinates(path.abs().unshort().unarc().matrix([a,b,c,dy,e,f]));
      const points=paths.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
      const size=Math.max(8,Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))*scale);
      if (size>4096) fail();
      const contours=paths.map(p=>p.map(pt=>pt.map((v,k)=>500+(v-(k%2?cy:cx))*scale*1000/size)));
      g.clearRect(0,0,1,1);g.fillStyle=fill;g.fillRect(0,0,1,1);
      const rgba=g.getImageData(0,0,1,1).data;
      const color='#'+Array.from(rgba.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('');
      layers.push(S.layer('path',(el.id || 'path '+(layers.length+1)).slice(0,80),{
        contours:S.curves.validate(contours),size,x:512+(cx-x-w/2)*scale,y:512+(cy-y-h/2)*scale,
        fill:'solid',a:color,opacity:Math.min(100,100*opacity*rgba[3]/255)
      }));
    }
    visit(svg,'black',1,new DOMMatrix(),0);
    if (!layers.length) fail();
    return layers;
  }
  S.importPaths=importPaths;
})();
