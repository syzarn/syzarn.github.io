// Scalable SVG rendering. No canvas snapshots for vector geometry. Each
// glass panel filters the already composed stack and draws its own rim.
(() => {
  'use strict';
  const S=window.IconStudio;
  const esc=window.SiteCommon.escapeHTML;
  const num=v=>Number(v.toFixed(5));
  const filter=(id,body)=>`<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024" color-interpolation-filters="sRGB">${body}</filter>`;
  const alpha=(source,value,result)=>`<feComponentTransfer in="${source}" result="${result}"><feFuncA type="linear" slope="${num(value)}"/></feComponentTransfer>`;
  const shift=(source,x,y,result)=>`<feOffset in="${source}" dx="${num(x)}" dy="${num(y)}" result="${result}"/>`;
  const clip=(source,mask,result,op='in')=>`<feComposite in="${source}" in2="${mask}" operator="${op}" result="${result}"/>`;
  const blur=(input,n,result)=>`<feGaussianBlur in="${input}" stdDeviation="${num(n)}" result="${result}"/>`;
  const flood=(color,opacity)=>`<feFlood flood-color="${color}" flood-opacity="${num(opacity)}" result="paint"/>`;
  const merge=(names,result)=>'<feMerge'+(result?' result="'+result+'"':'')+'>'+
    names.map(name=>`<feMergeNode in="${name}"/>`).join('')+'</feMerge>';
  const matrix=(input,values,result)=>`<feColorMatrix in="${input}" values="${values}" result="${result}"/>`;

  // Blend four offset samples by the slope of the softened outline. This
  // also works in SVG image decoders that ignore displacement maps based
  // on fragment references. All distances are in icon units.
  function refraction(id,l) {
    const h=l.edge*.28, amount=Math.min(l.edge*(1.4+.05*l.depth),143)*l.bend/100;
    let fx=`<feImage xlink:href="#art${id}" x="0" y="0" width="1024" height="1024" result="shape"/>`;
    if (l.blur) fx+=`<feGaussianBlur in="SourceGraphic" stdDeviation="${l.blur/2}" edgeMode="duplicate" result="back"/>`;
    const back=l.blur?'back':'SourceGraphic', layers=[back];
    if (amount) {
      fx+=blur('shape',l.edge*.48,'soft');
      for (const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        fx+=shift('soft',x*h,y*h,'a')+shift('soft',-x*h,-y*h,'b')+
          '<feComposite in="a" in2="b" operator="arithmetic" k2="2.1" k3="-2.1" result="slope"/>';
        const distance=amount*.42;
        const tap=(scale,key)=>shift(back,x*distance*scale,y*distance*scale,key);
        if (l.dispersion) {
          for (let k=0;k<3;k++) {
            const values=Array(20).fill(0);
            values[6*k]=1;values[18]=1;
            fx+=tap(1+(1-k)*l.dispersion*.0014,'sample')+matrix('sample',values.join(' '),'band'+k);
          }
          fx+='<feComposite in="band0" in2="band1" operator="arithmetic" k2="1" k3="1" result="pair"/>'+
            '<feComposite in="pair" in2="band2" operator="arithmetic" k2="1" k3="1" result="ray"/>';
        } else fx+=tap(1,'ray');
        const result='offset'+layers.length;
        fx+=clip('ray','slope',result);
        layers.push(result);
      }
    }
    fx+=merge(layers,'lens');
    return filter('bend'+id,fx+clip('lens','shape','inside')+alpha('inside',l.opacity/100,'panel')+merge(['SourceGraphic','panel']));
  }

  function material(id,l,[x,y]) {
    const mergeOrder=[];
    let fx='';
    if (l.shadow) {
      const lift=l.glass ? .35+l.depth*.013:1;
      for (const [name,size,distance,power] of [['cast',33*lift,26*lift,130],['contact',9,4,165]]) {
        fx+=blur('SourceAlpha',size,'soft')+shift('soft',-x*distance,-y*distance,'offset')+
          clip('offset','SourceAlpha','outside','out')+flood('#090422',l.shadow/power)+clip('paint','outside',name);
        mergeOrder.push(name);
      }
    }
    if (l.glass) {
      fx+=alpha('SourceGraphic',1-l.glass*.0092,'surface');
      mergeOrder.push('surface');
      const inset=l.highlight==='inner' ? .48:l.highlight==='outer'?0:.16;
      const width=l.edge, intensity=l.shine/100;
      fx+=blur('SourceAlpha',Math.max(.4,width*.15),'softEdge');
      for (const [name,dir,value] of [['light',1,.92],['bounce',-1,.56]]) {
        fx+=shift('softEdge',x*dir*width*(.28+inset),y*dir*width*(.28+inset),'offset')+
          clip('SourceAlpha','offset','ridge','out');
        let ridge='ridge';
        if (inset) {
          fx+=shift('softEdge',x*dir*width*inset,y*dir*width*inset,'inset')+clip('ridge','inset','strip');
          ridge='strip';
        }
        fx+=flood('#ffffff',intensity*value)+clip('paint',ridge,name);
        mergeOrder.push(name);
      }
      fx+=blur('SourceAlpha',width*.55,'wide')+clip('SourceAlpha','wide','edge','out')+
        flood('#ffffff',.38*intensity)+clip('paint','edge','gloss');
      mergeOrder.push('gloss');
    } else mergeOrder.push('SourceGraphic');
    return filter('surface'+id,fx+merge(mergeOrder));
  }

  function appearance(p) {
    if (p.mode==='default') return '';
    const gray='0.2126 0.7152 0.0722 0 0 ';
    const mono=matrix('SourceGraphic',gray.repeat(3)+'0 0 0 1 0','mono');
    if (p.mode==='mono') return mono;
    if (p.mode==='dark') return '<feComponentTransfer>'+['R','G','B'].map(k=>
      `<feFunc${k} type="gamma" amplitude="1" exponent="1.22" offset="0"/>`).join('')+'</feComponentTransfer>';
    const ink=p.tones[p.mode] || p.tint;
    const dark=p.mode.endsWith('dark'),clear=p.mode.startsWith('clear');
    const lut=Array.from({length:33},(_,i)=>{
      const y=i/32;
      const lum=clear?(dark ? .08+.92*y:.34+.66*y):dark?y*(.28+.72*y):y;
      return [1,3,5].map(k=>{
        const channel=parseInt(ink.slice(k,k+2),16)/255;
        const v=lum<.55?channel*lum/.55:channel+(1-channel)*(lum-.55)/.45;
        return num(clear ? .32*v+.68*lum:v);
      });
    });
    let fx=mono+'<feComponentTransfer in="mono" result="tone">'+['R','G','B'].map((k,i)=>
      `<feFunc${k} type="table" tableValues="${lut.map(v=>v[i]).join(' ')}"/>`).join('')+'</feComponentTransfer>';
    if (clear) fx+=matrix('mono','0 0 0 0 0 '.repeat(3)+'.48 0 0 0 '+(dark ? .42:.5),'density')+clip('tone','density','clear');
    return fx;
  }

  const fontKey=l=>JSON.stringify([l.font,l.text,l.italic,l.weight]);
  async function outlines(p) {
    const paths=new Map(), fonts=new Map();
    for (const l of p.layers) {
      if (l.hidden || l.type!=='text' || !l.text || paths.has(fontKey(l))) continue;
      const spec=S.fonts.face(l), embedded=Object.hasOwn(p.assets,l.font) && p.assets[l.font];
      if (!spec && !embedded) continue;
      try {
        const key=spec?.file || l.font;
        if (!fonts.has(key)) {
          const kit=await window.TextEngine.toolbox.load('fontkit');
          const url=embedded || TextEngine.assetURL('font/icon-studio/'+spec.file);
          const response=await fetch(url);
          if (!response.ok) throw Error('font file unavailable');
          fonts.set(key,kit.create(new Uint8Array(await response.arrayBuffer())));
        }
        let font=fonts.get(key);
        const weight=font.variationAxes.wght;
        if (weight && weight.default!==l.weight) font=font.getVariation({wght:l.weight});
        const run=font.layout(l.text);
        if (run.glyphs.some(g=>!g.id)) continue;
        const box=run.bbox, size=Math.max(box.width,box.height);
        if (!Number.isFinite(size) || size<=0) continue;
        let x=0,y=0;
        const glyphs=run.glyphs.map((glyph,i)=>{
          const pos=run.positions[i];
          const transform='translate('+(x+pos.xOffset)+' '+(y+pos.yOffset)+')';
          x+=pos.xAdvance;y+=pos.yAdvance;
          return `<path transform="${transform}" d="${esc(glyph.path.toSVG())}"/>`;
        });
        paths.set(fontKey(l),`<g transform="translate(.5 .5) scale(${1/size} ${-1/size}) translate(${-(box.minX+box.maxX)/2} ${-(box.minY+box.maxY)/2})">${glyphs.join('')}</g>`);
      } catch {
        // Local file restrictions or unsupported fonts can still use live SVG text.
      }
    }
    return paths;
  }
  function vectorSVG(p,n,assets,letters=new Map(),liveFonts=new Set()) {
    const direction=S.vector(p.light).map(v=>v*Math.cos(p.elevation*Math.PI/180));
    const [x,y]=direction;
    const mask=S.maskPath(p.mask);
    let defs=`<clipPath id="mask"><path d="${mask}"/></clipPath>`, body='', counter=0, gloss=0;
    const blend=l=>l.blend==='source-over'?'':` style="mix-blend-mode:${l.blend==='lighter'?'plus-lighter':l.blend}"`;
    function shape(l,grouped) {
      const id=counter++;
      const transform=`translate(${l.x} ${l.y}) rotate(${l.rot}) scale(${l.size*l.sx/100} ${l.size*l.sy/100}) translate(-.5 -.5)`;
      let fill=l.a;
      if (['linear','radial'].includes(l.fill)) {
        const [u,v,w,h]=S.stops(l);
        const stops=S.gradientStops(l).map(s=>`<stop offset="${s.at}%" stop-color="${s.color}"/>`).join('');
        defs+=l.fill==='radial'?
          `<radialGradient id="g${id}" gradientUnits="userSpaceOnUse" cx="${u}" cy="${v}" r="${Math.max(.001,Math.hypot(w-u,h-v))}">${stops}</radialGradient>`:
          `<linearGradient id="g${id}" gradientUnits="userSpaceOnUse" x1="${u}" y1="${v}" x2="${w}" y2="${h}">${stops}</linearGradient>`;
        fill='url(#g'+id+')';
      }
      let art;
      if (l.type==='image') {
        const src=l.key?S.raster({...l,size:1024,sx:100,sy:100,x:512,y:512,rot:0,fill:'original'},Math.min(4096,Math.max(n,1024)),assets).toDataURL():p.assets[l.src];
        art=`<image width="1" height="1" href="${esc(src)}"/>`;
      } else if (l.type==='text') {
        const t=S.textStyle(S.surface(1).getContext('2d'),l);
        if (!letters.has(fontKey(l))) liveFonts.add(l.font);
        art=letters.get(fontKey(l)) || `<text font-family="${esc(l.font)}" font-size="512" font-weight="${l.weight}" font-style="${l.italic?'italic':'normal'}" transform="translate(.5 .5) scale(${t.scale})" x="${t.x}" y="${t.y}">${esc(l.text)}</text>`;
      } else art=`<path d="${S.path(l.type,l.radius,l.contours)}" fill-rule="evenodd"/>`;
      if ((l.type==='image' || l.type==='text') && l.fill!=='original') {
        defs+=`<mask id="ink${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1" height="1" mask-type="alpha">${art}</mask>`;
        art=`<rect width="1" height="1" mask="url(#ink${id})"/>`;
      }
      return `<g transform="${transform}" fill="${fill}"${grouped?' opacity="'+l.opacity/100+'"'+blend(l):''}>${art}</g>`;
    }
    function compound(members,operation,id) {
      const op={subtract:'out',intersect:'in',exclude:'xor'}[operation];
      if (!op || members.length===1) return members.map(m=>shape(m,true)).join('');
      const base=shape(members[0],true);
      let fx='',previous='SourceGraphic';
      for (const member of members.slice(1)) {
        const key='operand'+counter;
        // shape() appends its gradient and mask definitions to defs.
        const operand=shape(member,true);
        defs+=`<g id="${key}">${operand}</g>`;
        fx+=`<feImage xlink:href="#${key}" x="0" y="0" width="1024" height="1024" result="operand"/>`;
        fx+=clip(previous,'operand',key,op);
        previous=key;
      }
      defs+=filter('combine'+id,fx);
      return `<g filter="url(#combine${id})">${base}</g>`;
    }
    const definitions=new Map();
    function artwork(pass) {
      if (definitions.has(pass)) return definitions.get(pass);
      const {layer:l,members}=pass;
      const id=counter;
      let source=members?compound(members,l.operation,id):shape(l,false);
      if (pass.mask) {
        const below=artwork(pass.mask);
        defs+=filter('clip'+id,`<feImage xlink:href="#art${below}" x="0" y="0" width="1024" height="1024" result="matte"/>`+
          alpha('matte',pass.mask.layer.opacity/100,'amount')+
          clip('SourceGraphic','amount','masked',l.masking==='inverse mask'?'out':'in'));
        source=`<g filter="url(#clip${id})">${source}</g>`;
      }
      defs+=`<g id="art${id}">${source}</g>`;
      definitions.set(pass,id);
      return id;
    }
    for (const pass of S.maskedPasses(p)) {
      const l=pass.layer,id=artwork(pass);
      const source=`<use xlink:href="#art${id}"/>`;
      const effects=l.glass || l.shadow;
      if (l.glass) {
        gloss=Math.max(gloss,l.shine*l.opacity/10000);
        if (body && (l.blur || l.bend)) {
          defs+=refraction(id,l);
          body=`<g filter="url(#bend${id})">${body}</g>`;
        }
      }
      if (effects) defs+=material(id,l,direction);
      let content=effects?`<g filter="url(#surface${id})">${source}</g>`:source;
      if (l.stroke || l.glow || l.inner || l.noise) {
        let fx='';
        const order=[];
        if (l.glow) {
          fx+=blur('SourceAlpha',l.glow*.65,'halo')+flood(l.glowColor,1)+clip('paint','halo','glow');
          order.push('glow');
        }
        if (l.stroke) {
          fx+=`<feMorphology in="SourceAlpha" operator="dilate" radius="${l.stroke/2}" result="line"/>`+
            flood(l.strokeColor,1)+clip('paint','line','stroke');
          order.push('stroke');
        }
        order.push('SourceGraphic');
        if (l.inner) {
          const r=5+l.inner*.32;
          fx+=blur('SourceAlpha',r,'soft')+shift('soft',-x*r,-y*r,'offset')+clip('SourceAlpha','offset','shade','out')+
            flood('#090922',l.inner/100)+clip('paint','shade','inner');
          order.push('inner');
        }
        if (l.noise) {
          fx+='<feTurbulence baseFrequency=".75" seed="42" result="grain"/>'+alpha('grain',l.noise/200,'grainAlpha')+
            clip('grainAlpha','SourceAlpha','noise');
          order.push('noise');
        }
        defs+=filter('finish'+id,fx+merge(order));
        content=`<g filter="url(#finish${id})">${content}</g>`;
      }
      body+=`<g opacity="${l.opacity/100}"${blend(l)}><title>${esc(l.name)}</title>${content}</g>`;
    }
    const mode=appearance(p);
    if (mode) {
      defs+=filter('appearance',mode);
      body=`<g filter="url(#appearance)">${body}</g>`;
    }
    if (gloss && ['iOS','macOS','watchOS'].includes(p.mask)) {
      defs+=`<linearGradient id="case" gradientUnits="userSpaceOnUse" x1="${512-x*620}" y1="${512-y*620}" x2="${512+x*620}" y2="${512+y*620}">
        <stop stop-color="white" stop-opacity=".72"/><stop offset=".45" stop-color="white" stop-opacity=".045"/><stop offset="1" stop-color="white"/></linearGradient>`;
      defs+='<g id="rim">';
      for (const [width,a] of [[26,.07],[10,.16],[4,.42]]) defs+=`<path d="${mask}" fill="none" stroke="url(#case)" stroke-width="${width}" opacity="${num(a*gloss)}"/>`;
      defs+='</g>'+filter('enclosure','<feImage xlink:href="#rim" x="0" y="0" width="1024" height="1024" result="edge"/>'+
        clip('edge','SourceGraphic','gloss','atop'));
      body=`<g filter="url(#enclosure)">${body}</g>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" width="${n}" height="${n}"><defs>${defs}</defs><g clip-path="url(#mask)">${body}</g></svg>`;
  }
  Object.assign(S,{vectorSVG,outlines});
})();
