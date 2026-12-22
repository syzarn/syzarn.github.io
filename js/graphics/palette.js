(function(G) {
  'use strict';
  let entries, curated, generator;
  const exact=new Map(), cache=new Map();
  const normalize=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
  // Compare named swatches in OKLab so proximity tracks visual differences.
  function lab(color) {
    const [r,g,b]=G.rgb(color).map(v=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4);
    const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
    const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
    const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    return [.2104542553*l+.793617785*m-.0040720468*s,
      1.9779984951*l-2.428592205*m+.4505937099*s,
      .0259040371*l+.7827717662*m-.808675766*s];
  }
  async function load() {
    if(entries) return;
    const [data,library]=await Promise.all(['colornames','rampensau'].map(TextEngine.toolbox.load));
    if(entries) return;
    generator=library;
    entries=data.map(row=>{
      const color='#'+row.slice(0,6), name=row.slice(7);
      const [l,a,b]=lab(color);
      const item={color,name,key:normalize(name),featured:row[6]==='*',l,a,b};
      exact.set(color,item);
      return item;
    });
    curated=entries.filter(item=>item.featured);
  }
  function nearest(color,pool,count) {
    const [l,a,b]=lab(color);
    const hits=[], distances=[];
    for(let i=0;i<pool.length;i++) {
      const v=pool[i], d=(v.l-l)**2+(v.a-a)**2+(v.b-b)**2;
      if(hits.length===count&&d>=distances[count-1]) continue;
      let index=hits.length;
      while(index&&d<distances[index-1]) index--;
      hits.splice(index,0,v); distances.splice(index,0,d);
      if(hits.length>count) {hits.pop();distances.pop();}
    }
    return hits;
  }
  function match(color) {
    const key=color.toLowerCase();
    const known=exact.get(key)||cache.get(key);
    if(known) return known;
    if(cache.size>=512) cache.clear();
    const hit=nearest(key,entries,1)[0];
    cache.set(key,hit);
    return hit;
  }
  function label(color) {
    const hit=match(color);
    return (hit.color===color.toLowerCase()?'':'≈ ')+hit.name;
  }
  function search(query,color,featured) {
    const pool=featured?curated:entries;
    const text=query.trim(), key=normalize(text);
    if(!text||/^#?[\da-f]{6}$/i.test(text)) {
      return nearest(text?'#'+key:color,pool,12);
    }
    if(!key) return [];
    const full=[], prefix=[], rest=[];
    for(const item of pool) {
      const pos=item.key.indexOf(key);
      if(pos>=0) (item.key===key?full:pos===0?prefix:rest).push(item);
    }
    return full.concat(prefix,rest);
  }

  const levels=[50,100,200,300,400,500,600,700,800,900,950];
  const curves={linear:null,arc:'arc',Lamé:'lamé',power:'pow','soft shadows':'powY','soft highlights':'powX'};
  // Generate each side from the same anchor. Normalise the easing endpoints
  // (arc in particular is offset) so 500 always retains the supplied hex.
  function scale(color,options) {
    const {curve,bend,drift,reach,fade}=options;
    const [h,s,l]=G.hsl(color);
    const method=curves[curve];
    const ease=method?generator.utils.makeCurveEasings(method,
      method==='arc'?bend/150:method==='lamé'?bend/450:bend/100):null;
    function unit(fn) {
      if(!fn) return t=>t;
      const start=fn(0), delta=fn(1)-start;
      return t=>Math.min(1,Math.max(0,(fn(t)-start)/delta));
    }
    function half(direction) {
      const light=direction>0;
      const f=unit(ease?.lEasing), sat=unit(ease?.sEasing);
      // Mirror the two asymmetric profiles on the appropriate side.
      const mirrored=(curve==='soft shadows'&&light)||(curve==='soft highlights'&&!light);
      return generator.generateColorRamp({
        total:6,hStart:h,hStartCenter:1,hCycles:direction*drift/360,
        sRange:[s,s*(1-fade/100)], lRange:[l,l+((light?1:0)-l)*reach/100],
        sEasing:sat, lEasing:mirrored?t=>1-f(1-t):f,
        transformFn:values=>G.fromHsl(...values)
      });
    }
    const lights=half(1).slice(1).reverse(), darks=half(-1).slice(1);
    // Pure black and white have no lighter or darker counterpart.
    if(!l||l===1) {
      const shades=generator.generateColorRamp({total:11,hStart:0,hCycles:0,sRange:[0,0],
        lRange:[l?1:reach/100,l?1-reach/100:0],lEasing:unit(ease?.lEasing),transformFn:v=>G.fromHsl(...v)});
      return shades;
    }
    return [...lights,color,...darks];
  }
  function describe(colors,options) {
    return colors.map(color=>{
      const hit=match(color), values=scale(color,options);
      return {color,name:hit.name,matchedHex:hit.color,steps:Object.fromEntries(levels.map((v,i)=>[v,values[i]]))};
    });
  }
  function scaleCSS(colors,options) {
    const rows=describe(colors,options).map(({color,name,matchedHex,steps},i)=>{
      const note=color===matchedHex?name:'≈ '+name+' ('+matchedHex+')';
      return '  /* '+note+' */\n'+Object.entries(steps).map(([level,v])=>'  --swatch-'+(i+1)+'-'+level+': '+v+';').join('\n');
    });
    return '\n:root {\n'+rows.join('\n\n')+'\n}\n';
  }
  function byName(text) {
    const key=normalize(text);
    return key?entries.find(entry=>entry.key===key)?.color:null;
  }
  G.palette={load,match,search,label,levels,curves,scale,describe,scaleCSS,byName};
})(window.GraphicsStudio);
