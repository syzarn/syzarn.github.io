(function(G) {
  'use strict';
  const esc=SiteCommon.escapeHTML;
  const valid=c=>/^#[\da-f]{6}$/.test(c);
  const channels=['red','green','blue'];
  const webSafe=Array.from({length:216},(_,i)=>G.hex([36,6,1].map(n=>Math.floor(i/n)%6*51)));
  const round=(v,n=4)=>Number(v.toFixed(n));

  function describe(color) {
    const rgb=G.rgb(color), max=Math.max(...rgb), min=Math.min(...rgb), sum=rgb.reduce((x,y)=>x+y);
    const hsl=G.hsl(color);
    const hsv=[hsl[0],max?1-min/max:0,max/255];
    const cmyk=[...rgb.map(v=>max?1-v/max:0),1-max/255];
    const share=rgb.map(v=>sum?100*v/sum:0);
    const dominant=max===min?'neutral':channels.filter((_,i)=>rgb[i]===max).join(' + ');
    const safe=G.hex(rgb.map(v=>Math.round(v/51)*51));
    // sRGB to D65, with XYZ rounded to four places before conversion as in
    // the saved table. Chromaticity and Hunter coordinates need a black guard.
    const [r,g,b]=rgb.map(v=>100*(v<=10?v/3294.6:((v/255+.055)/1.055)**2.4));
    const xyz=[.4124*r+.3576*g+.1805*b,.2126*r+.7152*g+.0722*b,.0193*r+.1192*g+.9505*b].map(v=>round(v));
    const [x,y,z]=xyz, total=x+y+z, root=Math.sqrt(y);
    const yxy=total?[y,x/total,y/total]:[0,null,null];
    const hunter=root?[10*root,17.5*(1.02*x-y)/root,7*(y-.847*z)/root]:[0,0,0];
    const [fx,fy,fz]=[x/95.047,y/100,z/108.883].map(v=>v>.008856?Math.cbrt(v):7.787*v+16/116);
    const lab=[116*fy-16,500*(fx-fy),200*(fy-fz)];
    const bases=Object.fromEntries([2,8,10,16].map(radix=>[radix,rgb.map(v=>
      v.toString(radix).toUpperCase().padStart(radix===2?8:radix===16?2:1,'0'))]));
    return {color,rgb,hsl,hsv,cmyk,xyz,yxy,hunter,lab,share,dominant,safe,bases};
  }

  function parse(raw) {
    const value=raw.trim().toLowerCase();
    if(/^#?([a-f\d]{3}|[a-f\d]{6})$/.test(value)) {
      const hex=value.replace('#','');
      return '#'+(hex.length===3?hex.replace(/./g,'$&$&'):hex);
    }
    const match=value.match(/^(rgb|hsl|hsv)\s*(?:\(([^()]+)\)|\s+([^()]+))$/);
    if(match) {
      const model=match[1], parts=(match[2]||match[3]).trim().split(/\s*,\s*|\s+/);
      if(parts.length!==3) return null;
      function component(v,max) {
        if(!/^(?:\d+\.?\d*|\.\d+)%?$/.test(v)) return NaN;
        return v.endsWith('%')?parseFloat(v)*max/100:Number(v);
      }
      if(model==='rgb') {
        const values=parts.map(v=>component(v,255));
        return values.every(v=>v>=0&&v<=255)?G.hex(values):null;
      }
      if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:deg|°)?$/.test(parts[0])) return null;
      const h=Number(parts[0].replace(/(?:deg|°)$/,''));
      const [s,l]=parts.slice(1).map(v=>{
        const x=component(v,1);
        return !v.endsWith('%')&&x>1?x/100:x;
      });
      if(!Number.isFinite(h)||!(s>=0&&s<=1&&l>=0&&l<=1)) return null;
      if(model==='hsl') return G.fromHsl(h,s,l);
      const light=l*(1-s/2);
      return G.fromHsl(h,light===0||light===1?0:(l-light)/Math.min(light,1-light),light);
    }
    return G.palette.byName(value);
  }

  function schemes(color) {
    const [h,s,l]=G.hsl(color);
    const shift=delta=>G.fromHsl(h+delta,s,l);
    // Keep simple ten-percent RGB mixes distinct from the curved UI ramps.
    const line=end=>Array.from({length:11},(_,i)=>G.hex(G.rgb(color).map(v=>Math.floor((v*(10-i)+end*i)/10))));
    const mono=Array.from({length:7},(_,i)=>G.fromHsl(h,s,Math.max(0,Math.min(1,l+(i-3)*.05))));
    return {shades:line(0),tints:line(255),triadic:[color,shift(120),shift(240)],
      analogous:[color,shift(30),shift(-30)],monochromatic:mono,complementary:[color,shift(180)]};
  }
  // Four five-colour examples in the supplied Color Hex page.
  const examples=[
    ['do you like my mind','0b3565 18544f 07451a 4d1148 4b0101'],
    ['Lawful Evil','4b0101 5a1307 60310a 76570c 987111'],
    ['X5','590e0e 876666 4b0101 451313 6e2424'],
    ['Sovereign Darks','0b0b1a b7b4bb 4b0101 134f5c cac6d4']
  ].map(([name,list])=>[name,list.split(' ').map(v=>'#'+v)]);
  const libraryKey='syzarn_palette_collection_v1';
  function readLibrary() {
    try {
      const v=JSON.parse(localStorage.getItem(libraryKey));
      if(Array.isArray(v?.favorites)&&Array.isArray(v.palettes)&&v.notes&&typeof v.notes==='object') {
        return {favorites:v.favorites.filter(valid),palettes:v.palettes.filter(colors=>
          Array.isArray(colors)&&colors.length>=2&&colors.length<=8&&colors.every(valid)),notes:v.notes};
      }
    } catch { /* storage may be unavailable in a local preview */ }
    return {favorites:[],palettes:[],notes:{}};
  }
  function spaces(d) {
    const four=values=>values.map(v=>v===null?'—':v.toFixed(4));
    const pct=v=>round(100*v,2)+'%';
    const cyl=([h,s,l])=>[round(h,2)+'°',pct(s),pct(l)];
    return [['RGB',d.rgb],['HSL',cyl(d.hsl)],['HSV',cyl(d.hsv)],['CMYK',d.cmyk.map(pct)],
      ['XYZ',four(d.xyz)],['Yxy',four(d.yxy)],['Hunter Lab',four(d.hunter)],['CIE Lab',four(d.lab)]];
  }
  const snippets=c=>[
    ['text','color: '+c+';'],['background','background-color: '+c+';'],
    ['border','border: 3px solid '+c+';'],
    ['RGB text shadow','text-shadow: 4px 4px 2px rgba('+G.rgb(c).join(', ')+', 0.8);'],
    ['hex text shadow','text-shadow: 4px 4px 2px '+c+';'],['box shadow','box-shadow: 1px 1px 3px 2px '+c+';']
  ];

  function create({s,stage,source,copy,refresh,status,setColors,download,openImage}) {
    const lib=readLibrary(), history=[];
    const tabs=['values','schemes','preview & CSS','picker','collection'];
    const target=()=>s.colors[s.palette.target];
    let section=tabs[0], current=null, compare='#dee4f0', sample='The quick brown fox', message='';
    const drafts=new Map();
    let wheelPixels;
    let sets=[], clips=[];
    const get=selector=>stage.querySelector(selector);
    const button=(action,html,attrs='')=>`<button type="button" data-detail="${action}" ${attrs}>${html}</button>`;
    const clip=(value,html)=>button('clip:'+ (clips.push(value)-1),html||esc(value),'title="copy"');
    const chip=c=>button('show:'+c,`<i style="background:${c}"></i>${c}`,`class="gd-chip" title="inspect ${c}"`);
    const strip=values=>'<div class="gd-strip">'+values.map(chip).join('')+'</div>';
    const hint=v=>'<p class="gs-note">'+v+'</p>';
    function group(name,colors,index) {
      const key=sets.push(colors)-1;
      return `<section class="gd-group"><div class="gd-line"><b>${esc(name)}</b>${colors.length<=8?button('apply:'+key,'use palette'):''}
        ${index!==undefined?button('remove:'+index,'remove'):''}</div>${strip(colors)}</section>`;
    }
    // The solid area is the inspected colour. Only the pixel steps at the
    // right edge use darker and lighter mixes, so the same mark works on any theme.
    function specimen(c) {
      const steps=[.65,.35,.12,-.22,-.48].map((amount,i)=>{
        const fill=G.mix(c,amount>0?'#ffffff':'#000000',Math.abs(amount));
        return `<path fill="${fill}" transform="translate(${i*2} 0)" d="M10 0h2v2h-1v2h-1v1H9v2H8v1H6V7h1V5h1V4h1V2h1z"/>`;
      });
      return `<svg aria-hidden="true" viewBox="0 0 18 8" shape-rendering="crispEdges"><rect width="18" height="8" fill="${c}"/>${steps.join('')}</svg>`;
    }
    function meters(label,names,values,colors) {
      return `<section><h4>${label}</h4><div class="gd-meters">${names.map((name,i)=>
        `<div title="${name}"><span aria-label="${name}">${name==='black'?'K':name[0].toUpperCase()}</span><i style="--level:${values[i]}%;--channel:${colors[i]}"></i>
          <small>${values[i].toFixed(2)}%</small></div>`).join('')}</div></section>`;
    }
    function values(d) {
      return `<div class="gd-grid gd-readings"><section><h4>colour spaces</h4><div class="gd-spaces">${spaces(d).map(([label,list])=>clip(
          ['RGB','HSL','HSV','CMYK'].includes(label)?label.toLowerCase()+'('+list.join(', ').replace('°','')+')':list.join(' '),
          '<b>'+label+'</b><span>'+list.join('  ')+'</span>')).join('')}</div>
        <div class="gd-line">nearest web-safe ${chip(d.safe)}</div></section>
        <section><h4>channel values</h4><table><thead><tr><th>RGB</th><th>hex</th><th>decimal</th><th>octal</th><th>binary</th></tr></thead>
        <tbody>${channels.map((name,i)=>`<tr><th scope="row">${name}</th>${[16,10,8,2].map(base=>'<td>'+d.bases[base][i]+'</td>').join('')}</tr>`).join('')}</tbody></table>
        <div class="gd-levels">${meters('RGB share',channels,d.share,['#fa655b','#38d092','#6199ff'])}
        ${meters('CMYK coverage',['cyan','magenta','yellow','black'],d.cmyk.map(v=>100*v),['#00d0ed','#f44cac','#ffdc44','#818894'])}</div>
        </section></div>${hint('sRGB · D65 · CMYK is an estimate without a print profile. click a colour space to copy its values.')}`;
    }
    function tones(shades,tints) {
      const step=(c,side)=>button('show:'+c,`<span>${c}</span><i style="background:${c}"></i>`,
        `class="gd-${side}" title="inspect ${c}"`);
      return `<div class="gd-tones"><b>shades</b><small>mix</small><b>tints</b>${shades.map((c,i)=>
        step(c,'shade')+'<small>'+i*10+'%</small>'+step(tints[i],'tint')).join('')}</div>`;
    }
    function variations(c) {
      const related=G.palette.search('',c,false).filter(hit=>hit.color!==c).slice(0,7).map(v=>v.color);
      const {shades,tints,...harmony}=schemes(c);
      return hint('choose any colour to inspect it. use palette fills unlocked positions.')+
        '<div class="gd-grid gd-schemes">'+tones(shades,tints)+'<div>'+
        Object.entries(harmony).map(([name,colors])=>group(name,colors)).join('')+'</div></div>'+
        group('related colours · OKLab',related)+
        '<h4>palettes containing this colour</h4>'+
        [...lib.palettes.map((colors,i)=>['saved '+(i+1),colors]),...examples].filter(([,colors])=>colors.includes(c))
          .map(([name,colors])=>group(name,colors)).join('')+
        ['analogous','split','triadic'].map(name=>group(name+' · generated',G.harmony(c,name,5))).join('');
    }
    function contrast(c,bg) {
      const ratio=G.ratio(c,bg);
      return `<div style="background:${bg};color:${c}"><b>Aa</b><span>${esc(sample)}</span></div>
        <small>${bg}</small><strong>${ratio.toFixed(2)}∶1</strong><span>${ratio>=7?'AAA':ratio>=4.5?'AA':ratio>=3?'AA large text':'below AA'}</span>`;
    }
    function preview(c) {
      return `<div class="gd-line"><label>sample <input data-sample maxlength="80" value="${esc(sample)}"></label>
        <label>compare <input type="color" data-compare value="${compare}"></label>${button('css','copy all CSS')}</div>
        <div class="gd-previews">${['#000000','#ffffff',compare].map(bg=>'<section>'+contrast(c,bg)+'</section>').join('')}</div>
        <h4>CSS & HTML · click a declaration or tag to copy</h4>
        <div class="gd-grid">${snippets(c).map(([name,style],i)=>{
          const tag=i===0||i===3||i===4?'p':'div';
          const markup=`<${tag} style="${style}">${esc(sample)}</${tag}>`;
          return `<div class="gd-example"><b>${name}</b>
            <div style="color:${i===1?G.ink(c):i===0?c:G.ink(compare)};background:${compare};${style}">${esc(sample)}</div>
            ${clip(style)}${clip(markup,'&lt;'+tag+'&gt; HTML')}</div>`;
        }).join('')}</div>`;
    }

    function picker() {
      return `<div class="gd-grid"><div><h4>colour wheel</h4><canvas width="240" height="240" data-wheel aria-label="hue and saturation"></canvas>
        ${hint('choose hue and saturation at 50% lightness.')}</div>
        <div><h4>image colour picker</h4><div class="gd-image"></div>
          <div class="gd-line">${button('image','open image')}<span>${esc(s.filename)}</span></div>
          ${hint('pick a pixel from the shared image. transparent areas are shown over white.')}</div></div>
        <h4>216 web-safe colours</h4><div class="gd-safe">${webSafe.map(c=>button('show:'+c,'',`aria-label="${c}" title="${c}" style="background:${c}"`)).join('')}</div>`;
    }
    function drawPicker() {
      const wheel=get('[data-wheel]'),ctx=wheel.getContext('2d');
      if(!wheelPixels) {
        wheelPixels=ctx.createImageData(240,240);
        for(let y=-120;y<120;y++) for(let x=-120;x<120;x++) {
          const radius=Math.hypot(x,y)/120;
          if(radius>1) continue;
          const c=G.fromHsl(Math.atan2(y,x)*180/Math.PI,radius,.5);
          wheelPixels.data.set([...G.rgb(c),255],4*((y+120)*240+x+120));
        }
      }
      ctx.putImageData(wheelPixels,0,0);
      const img=source(), k=Math.min(1,900/Math.max(img.width,img.height));
      const canvas=G.sample(img,img.width*k,img.height*k);
      canvas.setAttribute('aria-label','sample image');
      get('.gd-image').append(canvas);
    }
    function collection(c) {
      return `<h4>private note · ${c}</h4>
        <textarea aria-label="private note" maxlength="2000" rows="3">${esc(drafts.get(c)??lib.notes[c]??'')}</textarea>
        <div class="gd-line">${button('note','save note')}${button('saveSet','save current palette')}</div>
        ${hint('favourites, notes and saved palettes stay in this browser. clear a note and save to remove it.')}
        <h4>favourites · ${lib.favorites.length}</h4>${strip(lib.favorites)}
        <h4>colours with notes</h4>${strip(Object.keys(lib.notes).filter(valid))}
        <h4>saved palettes</h4>${lib.palettes.map((colors,i)=>group('palette '+(i+1),colors,i)).join('')}
        <h4>example palettes · Color Hex</h4>${examples.map(([name,colors])=>group(name,colors)).join('')}`;
    }
    function persist() {
      try {localStorage.setItem(libraryKey,JSON.stringify(lib));message='collection updated in this browser';}
      catch {message='browser storage unavailable · changes only kept while this editor is open';}
    }
    function render() {
      if(!current) current=target();
      const c=current,d=describe(c);
      clips=[];sets=[];
      const locked=s.locks[s.palette.target];
      const star=lib.favorites.includes(c);
      const body=[()=>values(d),()=>variations(c),()=>preview(c),picker,()=>collection(c)][tabs.indexOf(section)];
      stage.innerHTML=`<div class="gs-sheet gd">
        <div class="gd-search">
          <input type="color" aria-label="inspect colour" value="${c}" data-inspect>
          <input aria-label="look up colour" autocomplete="off" spellcheck="false" maxlength="100" data-lookup value="${c}" placeholder="hex, name, RGB, HSL or HSV">
          ${button('lookup','inspect','class="gs-primary"')}
          ${button('random','random')}${button('back','←','aria-label="previous colour" '+(history.length?'':'disabled'))}
        </div>
        <div class="gd-head">
          ${button('hex',specimen(c)+`<span><strong>${c.toUpperCase()}</strong>${esc(G.palette.label(c))}</span>`,
            'class="gd-swatch" title="copy hex"')}
          <div class="gd-actions"><small>rgb(${d.rgb.join(', ')}) · ${d.dominant==='neutral'?'neutral':d.dominant+' dominant'}</small>
          ${button('favorite',star?'★ saved':'☆ favourite',`aria-pressed="${star}"`)}
          ${button('use',locked?'swatch locked':'use in swatch '+(s.palette.target+1),locked?'disabled':'')}
          ${button('json','JSON ↓')}</div></div>
        <div class="gd-nav">${tabs.map(t=>button('view:'+t,t==='preview & CSS'?'<span>preview &amp; </span>CSS':t,
          `aria-pressed="${t===section}" class="${t===section?'gs-on':''}"`)).join('')}</div>
        <div class="gd-content">${body()}</div></div>`;
      if(section==='picker') drawPicker();
      status(message||'inspect hex, name, RGB, HSL or HSV · use in swatch to update your palette');
      message='';
    }
    function inspect(c) {
      if(!c) {status('unknown colour · try #4b0101, red, rgb(75 1 1), hsl(0 97% 15%) or hsv(0 99% 29%)');return;}
      if(current&&current!==c) history.push(current);
      if(history.length>60) history.shift();
      current=c;
      render();
    }
    function lookup() {inspect(parse(get('[data-lookup]').value));}
    function act(key) {
      const [verb,arg]=key.split(':'), c=current;
      switch(verb) {
        case 'lookup': return lookup();
        case 'view': section=arg;break;
        case 'back': current=history.pop();break;
        case 'random': return inspect(G.hex(Array.from(crypto.getRandomValues(new Uint8Array(3)))));
        case 'show': return inspect(arg);
        case 'hex': return copy(c);
        case 'clip': return copy(clips[arg]);
        case 'css': return copy(snippets(c).map(([name,rule],i)=>'.swatch-'+(i+1)+' { '+rule+' } /* '+name+' */').join('\n'));
        case 'json': {
          const hit=G.palette.match(c);
          const data={...describe(c),name:hit.name,matchedHex:hit.color,schemes:schemes(c),css:Object.fromEntries(snippets(c))};
          return download(JSON.stringify(data,null,2),'colour-'+c.slice(1)+'.json','application/json');
        }
        case 'use':
          if(!s.locks[s.palette.target]) s.colors[s.palette.target]=c;
          message='updated swatch '+(s.palette.target+1);return refresh();
        case 'apply':
          setColors(sets[arg]);
          s.palette.target=Math.min(s.palette.target,s.colors.length-1);
          message='palette applied · locked swatches retained';return refresh();
        case 'image': return openImage();
        case 'favorite':
          if(lib.favorites.includes(c)) lib.favorites=lib.favorites.filter(v=>v!==c);
          else lib.favorites.unshift(c);
          persist();break;
        case 'note': {
          const text=get('textarea').value.trim();
          if(text) lib.notes[c]=text;
          else delete lib.notes[c];
          drafts.delete(c);
          persist();break;
        }
        case 'saveSet':
          if(lib.palettes.some(colors=>colors.join()===s.colors.join())) {status('palette already saved');return;}
          lib.palettes.unshift([...s.colors]);persist();break;
        case 'remove': lib.palettes.splice(+arg,1);persist();break;
      }
      render();
    }
    stage.addEventListener('click',event=>{
      const key=event.target.closest('[data-detail]')?.dataset.detail;
      if(key) return act(key);
      const node=event.target;
      if(!node.matches('.gd canvas')) return;
      const rect=node.getBoundingClientRect();
      const image=node.hasAttribute('data-wheel')?node:source();
      const x=Math.floor((event.clientX-rect.left)*image.width/rect.width);
      const y=Math.floor((event.clientY-rect.top)*image.height/rect.height);
      const [r,g,b,a]=image.getContext('2d').getImageData(x,y,1,1).data;
      if(image!==node||a) inspect(G.mix('#ffffff',G.hex([r,g,b]),a/255));
    });
    stage.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&event.target.matches('[data-lookup]')) {event.preventDefault();lookup();}
    });
    stage.addEventListener('change',event=>{
      if(event.target.matches('[data-inspect]')) inspect(event.target.value);
    });
    stage.addEventListener('input',event=>{
      const input=event.target;
      if(input.matches('.gd textarea')) {drafts.set(current,input.value);return;}
      if(input.matches('[data-compare]')) compare=input.value;
      else if(input.matches('[data-sample]')) sample=input.value;
      else return;
      clips=[];
      const holder=document.createElement('div');holder.innerHTML=preview(current);
      for(const selector of ['.gd-previews','.gd-grid']) get(selector).replaceWith(holder.querySelector(selector));
    });
    return {render,
      select(){current=null;history.length=0;},reset(){current=null;section=tabs[0];history.length=0;}};
  }
  G.details={describe,parse,schemes,create};
})(window.GraphicsStudio);
