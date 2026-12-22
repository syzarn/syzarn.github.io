(function (G) {
  'use strict';
  const esc=SiteCommon.escapeHTML;
  const download=TextEngine.workbenchViews.download;
  const presets={
    midnight:['#4940d9','#e35c30','#16796c','#ffbc58','#191734'],
    lagoon:['#07564b','#fd874b','#20b49a','#c3ea71','#0c2131'],
    orchid:['#712a91','#de4284','#ff9658','#fbdf99','#2c1743'],
    basalt:['#242423','#895f38','#63706e','#d4cbbd','#f2efe6']
  };
  const inks={mono:['#10121b','#fffbee'],amber:['#190f06','#b94215','#f8a637','#ffefc4'],
    handheld:['#132e24','#3c6245','#91ae56','#deed90'],twilight:['#201635','#713553','#de6853','#ffc079','#fff6c2']};
  function layer(colors,type='linear') {
    return {type,x:50,y:50,angle:125,radius:68,opacity:100,
      stops:colors.map((color,i)=>({color,pos:Math.round(100*i/(colors.length-1)),
        x:[50,85,8,70,25,48,85,10][i],y:[50,80,90,5,20,65,40,35][i]}))};
  }
  function defaults() {
    return {
      colors:[...presets.midnight],mode:'light',locks:[],source:null,filename:'sunset',
      dither:{method:'Floyd–Steinberg',scheme:'mono',low:'#191331',high:'#ffbd80',width:480,cell:7,contrast:110,brightness:0,strength:100,invert:false},
      asciiart:{mode:'ASCII',columns:106,aspect:50,threshold:120,ramp:' .:-=+*#%@',colour:true,ink:'#e3ffc1',paper:'#101017',invert:false},
      palette:{harmony:'analogous',format:'HEX',target:0,query:'',featured:false,
        ramp:{curve:'power',bend:25,drift:14,reach:92,fade:32}},
      brand:{name:'Forma',tagline:'Ideas in motion.',mark:'',shape:'rounded',heading:'Georgia',body:'system',radius:12,logo:null},
      gradient:{width:1440,height:960,grain:4,index:0,layers:[layer(['#271459','#fe6838','#ffcc71','#8540ff'],'mesh')]}
    };
  }
  const state=defaults();
  function format(c,type) {
    if(type==='RGB') return 'rgb('+G.rgb(c).join(' ')+')';
    if(type==='HSL') {
      const [h,s,l]=G.hsl(c);
      return `hsl(${Math.round(h)} ${Math.round(s*100)}% ${Math.round(l*100)}%)`;
    }
    return c;
  }
  function setColors(next) {
    // A shorter preset should never drop a lock at the end of the palette.
    const length=Math.max(next.length,state.locks.lastIndexOf(true)+1);
    if(next.length<length) next=next.concat(state.colors.slice(next.length,length));
    state.colors=next.map((c,i)=>state.locks[i]?state.colors[i]:c);
    state.locks.length=next.length;
  }
  function sampleTheme() {
    const style=getComputedStyle(document.body);
    const read=key=>style.getPropertyValue('--'+key).trim().toLowerCase();
    const roles=['accent-color','prompt-user','link-color','warn-color','err-color',
      'dir-color','doc-color','text-color','dim-color','bg-color'];
    const colors=[...new Set(roles.map(read).filter(c=>/^#[\da-f]{6}$/.test(c)))];
    if(colors.length<2) throw Error('no site theme colours found');
    setColors(colors.slice(0,state.colors.length));
    state.mode=G.ink(read('bg-color'))==='#ffffff'?'dark':'light';
  }
  function fromImage(src) {
    const {colors,locks}=state;
    const extracted=G.extract(src,colors.length);
    const fresh=extracted.filter(c=>!colors.some((v,i)=>locks[i]&&v===c));
    const next=[];
    for(let i=0;i<colors.length;i++) {
      if(locks[i]) next.push(colors[i]);
      else if(fresh.length) next.push(fresh.shift());
      else if(locks.slice(i+1).some(Boolean)) next.push(colors[i]);
    }
    if(next.length===1) next.push(G.ink(next[0]));
    setColors(next);
  }
  const btn=(key,text,cls='',attr='')=>`<button type="button" class="${cls}" data-do="${key}" ${attr}>${text}</button>`;
  const row=(...items)=>'<div class="gs-row">'+items.join('')+'</div>';
  const title=text=>'<h4>'+text+'</h4>';
  const notes=text=>'<p class="gs-note">'+text+'</p>';
  const formats={dither:['PNG'],asciiart:['TXT','ANSI','PNG'],palette:['CSS','JSON','HTML'],
    gradient:['PNG','CSS'],brand:['kit ZIP','PDF','HTML','CSS','JSON','logo PNG','board PNG']};
  const options=items=>items.map(item=>`<option>${item}</option>`).join('');
  function mount(pane,id,wb) {
    const s=state, b=s.brand, g=s.gradient, o=s[id];
    const identity=id==='brand'||id==='palette', art=id==='asciiart'||id==='dither';
    const brand=id==='brand', gradient=id==='gradient', palette=id==='palette'?G.palette:null;
    let page=0;
    let tab=identity?(brand?'identity':'site UI'):'result', output, frame, disposed=false, revision=0;
    const root=document.createElement('div'); root.className='gs'; root.dataset.studio=id;
    pane.replaceChildren(root);
    root.innerHTML=`<div class="gs-bar"><div class="gs-tabs"></div>
      <div class="gs-actions">${!gradient?btn('open',brand?'load logo':identity?'extract image':'open image'):''}
      ${btn('reset','reset')}${!brand?btn('copy',art?(id==='dither'?'copy image':'copy text'):'copy CSS'):''}
      <div class="gs-pair"><select aria-label="export format" class="gs-format">${options(formats[id])}</select>
      ${btn('save','export ↓','gs-primary')}</div></div></div>
      <div class="gs-body"><div class="gs-stage"></div><div class="gs-inspector"></div></div>
      <div class="gs-status" role="status"></div><input hidden type="file" accept="image/*">`;
    const find=sel=>root.querySelector(sel), stage=find('.gs-stage'), panel=find('.gs-inspector');
    const file=find('[type=file]'), status=text=>find('.gs-status').textContent=text;
    const source=()=>s.source||(s.source=G.landscape());
    const active=()=>g.layers[g.index];
    const inputs=()=>({o,s,b,g,l:active()});
    function field(path) {
      const keys=path.split('.'), key=keys.pop();
      return [keys.reduce((obj,k)=>obj[k],inputs()),key];
    }
    function control(path,label,type,extra='') {
      const [obj,key]=field(path), val=obj[key];
      const attr=`data-field="${path}" aria-label="${label}"`;
      let content;
      if(Array.isArray(type)) content=`<select ${attr}>${type.map(v=>`<option ${v===val?'selected':''}>${v}</option>`).join('')}</select>`;
      else if(type==='color') return `<div class="gs-color"><input type="color" value="${val}" ${attr}><input aria-label="${label} hex" data-hex="${path}" value="${val}" maxlength="7" spellcheck="false"></div>`;
      else if(type==='checkbox') content=`<input type="checkbox" ${attr} ${val?'checked':''}>`;
      else content=`<input type="${type}" ${attr} value="${esc(val)}" ${extra}>`;
      return `<label class="gs-field"><span>${label}</span>${content}${type==='range'?'<output>'+val+'</output>':''}</label>`;
    }
    const slide=(path,label,min,max,step=1)=>control(path,label,'range',`min="${min}" max="${max}" step="${step}"`);
    const color=(path,label)=>control(path,label,'color');
    const words=(path,label,max)=>control(path,label,'text','maxlength="'+max+'"');
    const swatches=()=>s.colors.map((_,i)=>row(color('s.colors.'+i,'colour '+(i+1)),
      btn('lock-'+i,s.locks[i]?'locked':'lock',s.locks[i]?'gs-on':'',`aria-pressed="${!!s.locks[i]}"`),
      i?btn('first-'+i,'↑','',`aria-label="make colour ${i+1} primary"`):'<small>seed</small>')).join('');
    const schemes=()=>`<div class="gs-presets">${Object.entries(presets).map(([name,colors])=>btn('preset-'+name,
      colors.map(c=>`<i style="background:${c}"></i>`).join(''),'',`aria-label="${name}" title="${name}"`)).join('')}</div>`;
    function controls() {
      let html='';
      if(art) {
        if(id==='dither') {
          html=title('process')+control('o.method','method',['Floyd–Steinberg','Atkinson','Bayer','halftone','threshold'])+
            control('o.scheme','palette',[...Object.keys(inks),'custom','studio'])+
            (o.scheme==='custom'?row(color('o.low','shadow'),color('o.high','highlight')):'')+
            slide('o.width','width',48,1600,8)+(o.method==='halftone'?slide('o.cell','dot size',3,24):'')+
            (o.method==='threshold'?'':slide('o.strength','strength',0,100))+
            title('tone')+slide('o.contrast','contrast',0,250)+slide('o.brightness','brightness',-128,128);
        } else {
          html=title('characters')+control('o.mode','mode',['ASCII','Braille','blocks'])+
            (o.mode==='ASCII'?words('o.ramp','ramp',80):o.mode==='Braille'?slide('o.threshold','threshold',0,255):'')+
            slide('o.columns','columns',20,240)+slide('o.aspect','aspect %',25,100)+title('colour')+
            control('o.colour','source colour','checkbox')+row('paper',color('o.paper','paper'))+
            (o.colour?'':row('ink',color('o.ink','ink')))+notes('TXT saves plain characters. ANSI includes truecolour escapes.');
        }
        html+=control('o.invert','invert','checkbox')+title('source')+row(btn('sample','use sunset'),btn('extract','extract palette →'))+
          notes('drop an image on the preview. the source is shared with '+(id==='dither'?'ASCII art.':'dithering studio.'));
      } else if(gradient) {
        const l=active();
        html=title('layers · back to front')+row(...g.layers.map((v,i)=>btn('layer-'+i,i+1+'',i===g.index?'gs-on':'','title="'+v.type+'"')),
          g.layers.length<5?btn('addLayer','+ layer'):'')+
          (g.layers.length>1?row(g.index?btn('back','back'):'',g.index<g.layers.length-1?btn('front','forward'):'',btn('deleteLayer','remove')):'')+
          control('l.type','type',['linear','radial','conic','mesh'])+slide('l.opacity','opacity',0,100)+
          (['linear','conic'].includes(l.type)?slide('l.angle','angle',0,360):'')+
          (['radial','conic'].includes(l.type)?slide('l.x','centre x',0,100)+slide('l.y','centre y',0,100):'')+
          (['mesh','radial'].includes(l.type)?slide('l.radius','radius',5,150):'')+
          title(l.type==='mesh'?'base & points':'colour stops · %')+
          l.stops.map((v,i)=>{
            const path='l.stops.'+i+'.';
            return row(color(path+'color','stop '+(i+1)),l.type==='mesh'?(i?'point '+i:'base'):
              control(path+'pos','%','number','min="0" max="100"'),
              l.stops.length>2?btn('remove-'+i,'×','','aria-label="remove stop '+(i+1)+'"'):'')+
              (l.type==='mesh'&&i?row(slide(path+'x','x',0,100),slide(path+'y','y',0,100)):'');
          }).join('')+
          row(l.stops.length<8?btn('stop','+ stop'):'',btn('use','use palette'),btn('roll','random'))+
          title('canvas')+slide('g.grain','grain',0,40)+row(...['width','height'].map(k=>control('g.'+k,k,'number','min="64" max="4096"')))+
          notes('CSS matches the chosen canvas size. mesh and radial radii use pixels.');
      } else {
        html=title('site UI')+control('s.mode','appearance',['light','dark']);
        if(brand) {
          html+=title('identity')+words('b.name','name',64)+words('b.tagline','tagline',100)+
            (b.logo?btn('monogram','use monogram'):words('b.mark','initials',12)+control('b.shape','shape',['rounded','circle','square']))+
            title('typography & UI')+control('b.heading','heading',Object.keys(G.fonts))+control('b.body','body',Object.keys(G.fonts))+
            slide('b.radius','radius',0,32)+title('shared palette')+row(btn('palette','edit palette →'),b.logo?btn('fromLogo','from logo'):'');
        } else if(tab==='details') {
          html+=title('inspect a swatch')+targetStrip()+
            notes('choose a swatch or look up a colour. inspect without editing, then use in swatch to keep it.')+
            row(btn('tab-site UI','site UI →'),btn('tab-ramps','ramps →'))+title('shared palette');
        } else if(tab==='ramps') {
          html+=title('ramp settings')+control('o.ramp.curve','curve',Object.keys(palette.curves))+
            (o.ramp.curve==='linear'?'':slide('o.ramp.bend','bend',1,90))+
            slide('o.ramp.drift','hue shift °',-180,180)+slide('o.ramp.reach','light range %',25,100)+
            slide('o.ramp.fade','desaturate %',0,100)+row(btn('restoreRamp','reset curves'),btn('tab-site UI','site UI →'))+
            notes('these controls adjust all scales. apply to palette fills unlocked swatches from the selected scale.')+title('shared palette');
        } else {
          html+=title('colour harmony')+control('o.harmony','rule',['analogous','complementary','split','triadic','square','monochrome'])+
            row(btn('generate','generate'),btn('roll','random'),s.colors.length>2?btn('less','−','','aria-label="remove colour"'):'',
              s.colors.length<8?btn('more','+','','aria-label="add colour"'):'')+control('o.format','values',['HEX','RGB','HSL']);
        }
        html+=(palette?btn('theme','sample site theme','gs-theme'): '')+schemes()+swatches()+
          (!brand?row(btn('brand','brand kit →'),btn('gradient','gradient →'),btn('dither','dither →')):'')+
          notes('the first colour drives the UI. locks protect swatches during generation and extraction.');
      }
      const top=panel.scrollTop;
      panel.innerHTML=html; panel.scrollTop=top;
    }

    function tabs() {
      const names=brand?['identity','site UI','tokens']:identity?['site UI','details','swatches','names','ramps','tokens']:
        gradient?['result','CSS']:id==='asciiart'?['result','original','text']:['result','original'];
      find('.gs-tabs').innerHTML=names.map(name=>btn('tab-'+name,name,name===tab?'gs-on':'',`aria-pressed="${name===tab}"`)).join('');
    }
    function ramp(colors,mode,named=false) {
      return `<div class="gs-ramp">${colors.map(c=>btn('value-'+c,
        (palette&&named?'<strong>'+esc(palette.label(c))+'</strong>':'')+format(c,mode),'',
        `style="background:${c};color:${G.ink(c)}" title="copy ${format(c,mode)}"`)).join('')}</div>`;
    }
    function targetStrip() {
      return '<div class="gs-targets">'+s.colors.map((c,i)=>btn('target-'+i,
        `<i style="background:${c}"></i><span>${i+1} · ${esc(palette.label(c))}<small>${c}${s.locks[i]?' · locked':''}</small></span>`,
        i===o.target?'gs-on':'',`aria-pressed="${i===o.target}"`)).join('')+'</div>';
    }
    function nameResults() {
      const color=s.colors[o.target], locked=s.locks[o.target], query=o.query.trim();
      const hits=palette.search(query,color,o.featured);
      const nearby=!query||/^#?[\da-f]{6}$/i.test(query);
      const size=12;
      page=Math.max(0,Math.min(page,Math.ceil(hits.length/size)-1));
      const start=page*size;
      const caption=nearby?'closest in OKLab · '+(query||color):hits.length.toLocaleString('en')+' matches';
      const items=hits.slice(start,start+size).map(v=>btn('pick-'+v.color,
        `<i style="background:${v.color}"></i><span>${esc(v.name)}<small>${v.color}${color===v.color?' · current':''}</small></span>`,
        color===v.color?'gs-on':'',locked?'disabled':'')).join('');
      find('.gs-matches').innerHTML=`<div class="gs-row"><b>${esc(caption)}</b>
        ${page?btn('prev','← previous'):''}${hits.length>size?`${page+1} / ${Math.ceil(hits.length/size)}`:''}
        ${hits.length>start+size?btn('next','next →'):''}</div>
        <div class="gs-names">${items}</div>${!items?notes('try a shorter name or turn off curated only.'):''}`;
      status(locked?'swatch '+(o.target+1)+' is locked · unlock it or choose another':
        'choose a result to replace swatch '+(o.target+1)+' · ≈ marks the closest name');
    }
    function namesView() {
      stage.innerHTML=`<div class="gs-sheet"><div class="gs-name-heading"><b>choose a swatch to edit</b>${btn('copyNames','copy names + hex')}</div>${targetStrip()}
        <div class="gs-query"><input type="search" aria-label="search colour names or hex" placeholder="search 32,007 names or enter #rrggbb"
          maxlength="80" autocomplete="off" value="${esc(o.query)}" data-field="o.query">
          ${control('o.featured','curated only','checkbox')}</div>
        ${notes(s.locks[o.target]?'this swatch is locked. choose another or unlock it in the inspector.':
          'pick a result to replace swatch '+(o.target+1)+'. clear the search to find nearby colours.')}
        <div class="gs-matches"></div></div>`;
      nameResults();
    }
    function sampleRamp() {
      const values=palette.scale(s.colors[o.target],o.ramp);
      return s.colors.map((color,i)=>s.locks[i]?color:values[Math.round(1+i*8/(s.colors.length-1))]);
    }
    function rampsView(t) {
      const selected=s.colors[o.target], values=palette.scale(selected,o.ramp);
      const rows=values.map((color,i)=>{
        const contrast=Math.min(G.ratio(color,t.background),G.ratio(color,t.surface));
        const label=palette.label(color);
        return btn('value-'+color,`<i style="background:${color}"></i><b>${palette.levels[i]}</b>
          <span>${esc(label)}</span><small>${format(color,o.format)}</small>
          <strong class="${contrast>=4.5?'gs-pass':''}">${contrast>=4.5?'✓ ':''}${contrast.toFixed(2)}∶1</strong>`,
          color===selected?'gs-anchor':'',`title="copy ${format(color,o.format)}"`);
      }).join('');
      stage.innerHTML=`<div class="gs-sheet">${title('choose a source colour')}${targetStrip()}
        <div class="gs-row">${btn('applyRamp','apply to palette','gs-primary',s.colors.every((_,i)=>s.locks[i])?'disabled':'')}
          <span>preview · locked colours stay in place</span></div>
        ${ramp(sampleRamp(),o.format)}
        ${title('text contrast on '+s.mode+' UI · '+esc(palette.label(selected)))}
        ${notes('✓ meets 4.5∶1 on both background and surface. click a shade to copy its value.')}
        <div class="gs-scale">${rows}</div></div>`;
      status('11 shades per swatch · CSS and JSON include all scales · ≈ nearest name');
    }
    function identityPreview() {
      const t=G.theme(s.colors,s.mode==='dark'), mode=s.palette.format;
      if(palette) {
        o.target=Math.min(o.target,s.colors.length-1);
        if(tab==='details') return details.render();
        if(tab==='names') return namesView();
        if(tab==='ramps') return rampsView(t);
      }
      const pairs=[['text','background'],['muted','surface'],['on-primary','primary'],['link','background']];
      const contrast=`<div class="gs-ratios">${pairs.map(([a,c])=>`<span title="${a} on ${c}">${a==='on-primary'?'button':a} <b>${G.ratio(t[a],t[c]).toFixed(2)}∶1</b></span>`).join('')}</div>`;
      const roles=`<div class="gs-roles">${Object.entries(t).map(([name,c])=>btn('value-'+c,
        `<i style="background:${c}"></i><span>${name}<small>${format(c,mode)}</small>${palette?'<small>'+esc(palette.label(c))+'</small>':''}</span>`)).join('')}</div>`;
      if(tab==='identity') {
        stage.replaceChildren(G.board(b,s.colors,t));
      } else if(tab==='site UI') {
        stage.innerHTML=`<div class="gs-sheet">${ramp(s.colors,mode,true)}${contrast}<div class="gs-site"></div>${title('suggested site UI colours')}${roles}</div>`;
        const shadow=find('.gs-site').attachShadow({mode:'open'});
        shadow.innerHTML='<style>'+G.styles(s.colors,b,s.mode).replace(':root',':host')+G.previewCSS+'</style>'+
          G.siteMarkup(b,s.colors,G.logo(b,s.colors).toDataURL());
      } else if(tab==='swatches') {
        stage.innerHTML=`<div class="gs-sheet">${title('base colours · click to copy')}${ramp(s.colors,mode,true)}
          ${title('tints & shades')}${s.colors.map(c=>ramp(palette.scale(c,o.ramp).filter((_,i)=>[0,2,4,5,6,8,10].includes(i)),mode)).join('')}
          ${title('suggested site UI')}${contrast}${roles}</div>`;
      } else {
        stage.innerHTML=`<div class="gs-sheet">${title(s.mode+' · suggested site UI')}${roles}${contrast}<pre></pre></div>`;
        find('pre').textContent=css();
      }
      status('shared palette · '+s.colors.length+' colours · '+s.mode+' UI'+(palette?' · ≈ nearest name':'')+(tab==='identity'?' · export kit ZIP for all files':' · click a colour value to copy'));
    }
    function paint() {
      cancelAnimationFrame(frame);
      if(disposed) return;
      stage.dataset.tab=tab;
      if(identity) return identityPreview();
      if(gradient) output=G.gradient(g);
      else if(id==='asciiart') output=G.ascii(source(),o);
      else output={canvas:G.dither(source(),o,inks[o.scheme]||(o.scheme==='studio'?s.colors:[o.low,o.high]))};
      if(tab==='text'||tab==='CSS') {
        const pre=document.createElement('pre');
        pre.textContent=output.text||output.css; stage.replaceChildren(pre);
        if(gradient&&g.grain) {
          const details=document.createElement('details'), summary=document.createElement('summary');
          summary.textContent='show full CSS with embedded grain';
          const short=document.createElement('pre');
          short.textContent=output.css.replace(/url\("[^"]+"\),\s*/, '/* grain tile omitted */\n  ');
          details.append(summary,pre);stage.replaceChildren(short,details);
        }
      } else stage.replaceChildren(tab==='original'?source():output.canvas);
      const c=tab==='original'?source():output.canvas;
      status((art?s.filename+' · ':'')+(output.cols?output.cols+' × '+output.rows+' characters · ':'')+
        c.width+' × '+c.height+' px'+(gradient?' · '+g.layers.length+' layer'+(g.layers.length===1?'':'s'):'')+
        (art&&tab!=='original'&&(output.cols??c.width)<(o.columns??o.width)?' · reduced to preserve aspect ratio':''));
    }
    const refresh=()=>{controls();tabs();paint();};
    const request=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint);};
    function report(error) { if(!disposed) status(error.message||String(error)); }
    function changed(e) {
      const el=e.target, {field:path,hex}=el.dataset;
      if(hex) {
        const val=el.value.trim().replace(/^#?/,'#');
        const [obj,k]=field(hex);
        if(!/^#[0-9a-f]{6}$/i.test(val)) {
          if(e.type==='change') {el.value=obj[k];status('enter a six-digit hex colour');}
          return;
        }
        el.previousElementSibling.value=obj[k]=val.toLowerCase();
        syncDetails(hex);
        request(); return;
      }
      if(!path) return;
      const [obj,key]=field(path);
      let v=el.value;
      if(el.type==='checkbox') v=el.checked;
      if(el.type==='number'||el.type==='range') {
        if(el.type==='number'&&e.type==='input'&&!el.validity.valid) return;
        v=v===''?obj[key]:Math.max(+el.min,Math.min(+el.max,Math.round(+v)));
        if(e.type==='change') el.value=v;
        if(el.type==='range') el.nextElementSibling.textContent=v;
      }
      if(el.type==='color') el.nextElementSibling.value=v;
      if(obj[key]===v) return;
      obj[key]=v;
      syncDetails(path);
      if(path==='o.query'||path==='o.featured') {
        page=0;
        nameResults();
        return;
      }
      if(['l.type','o.method','o.scheme','o.mode','o.colour','o.ramp.curve'].includes(path)) controls();
      request();
    }
    function syncDetails(path) {
      if(tab!=='details'||!path.startsWith('s.colors.')) return;
      const index=Number(path.split('.')[2]);
      o.target=index;
      details.select();
      panel.querySelector('.gs-targets').outerHTML=targetStrip();
    }
    let sampleOnly=false;
    async function load(file,sampling=false) {
      if(!file) return;
      const ticket=++revision;
      const url=URL.createObjectURL(file);
      try {
        const img=new Image();
        img.src=url; await img.decode();
        if(disposed||revision!==ticket) return;
        const k=Math.min(1,(brand?1024:4096)/Math.max(img.naturalWidth,img.naturalHeight));
        const c=G.sample(img,img.naturalWidth*k,img.naturalHeight*k,null);
        c.getContext('2d').getImageData(0,0,1,1);
        if(brand) b.logo=c;
        else {
          if(identity&&!sampling) {fromImage(c);details.select();}
          s.source=c; s.filename=file.name;
        }
        refresh();
      } catch(err) {
        if(!disposed&&ticket===revision) status('could not open image · '+err.message);
      } finally { URL.revokeObjectURL(url); }
    }
    const png=c=>new Promise((resolve,reject)=>c.toBlob(data=>data?resolve(data):reject(Error('image export failed'))));
    const css=()=>identity?G.styles(s.colors,b,s.mode)+(palette?palette.scaleCSS(s.colors,o.ramp):''):output.css;
    async function copy(value) {
      try {
        await navigator.clipboard.writeText(value); status('copied to clipboard');
      } catch {
        stage.innerHTML='<textarea aria-label="copy manually" readonly></textarea>';
        const area=find('textarea'); area.value=value; area.focus(); area.select();
        status('clipboard unavailable · select and copy the text manually');
      }
    }
    async function save(kind) {
      const colors=s.colors.slice(), brandData={...b}, mode=s.mode;
      const json=()=>JSON.stringify({colors,light:G.tokens(colors,brandData,false),dark:G.tokens(colors,brandData,true),
        ...(palette?{scales:palette.describe(colors,o.ramp),ramp:o.ramp}:{})},null,2);
      const html=()=>G.siteHTML(colors,brandData,mode);
      const pdf=()=>G.pdf(colors,brandData,mode);
      const logo=()=>G.logo(brandData,colors);
      const board=()=>G.board(brandData,colors,G.theme(colors,mode==='dark'));
      if(kind==='kit ZIP') {
        const {zipSync,strToU8}=await TextEngine.toolbox.load('zip');
        const bytes=async c=>new Uint8Array(await (await png(c)).arrayBuffer());
        const zip=zipSync({'theme.css':strToU8(G.styles(colors,brandData,mode)),'tokens.json':strToU8(json()),
          'index.html':strToU8(html()),'brand-guide.pdf':await pdf(),'logo.png':await bytes(logo()),'identity.png':await bytes(board())});
        download(zip,'brand-kit.zip','application/zip');
      } else if(kind==='PDF') download(await pdf(),'brand-guide.pdf','application/pdf');
      else if(kind==='HTML') download(html(),'site-ui.html','text/html');
      else if(kind==='CSS') download(css(),id+'.css','text/css');
      else if(kind==='JSON') download(json(),'tokens.json','application/json');
      else if(kind==='TXT'||kind==='ANSI') download(kind==='TXT'?output.text:output.ansi,'asciiart.'+(kind==='TXT'?'txt':'ans'),'text/plain;charset=utf-8');
      else download(await png(kind==='logo PNG'?logo():kind==='board PNG'?board():output.canvas),kind==='PNG'?id+'.png':kind.split(' ')[0]+'.png','image/png');
    }
    async function action(key) {
      const [verb,arg]=key.split('-'), i=Number(arg), l=active();
      switch(verb) {
        case 'tab':
          if(arg==='details'&&tab!=='details') details.select();
          tab=arg; page=0; stage.scrollTop=0;
          if(palette) {controls();panel.scrollTop=0;}
          tabs(); paint(); return;
        case 'target':
          o.target=i; page=0;
          if(tab==='details') {details.select();controls();stage.scrollTop=0;stage.parentElement.scrollTop=0;}
          paint(); return;
        case 'pick':
          if(!s.locks[o.target]) s.colors[o.target]=arg;
          break;
        case 'prev': page--; nameResults(); return;
        case 'next': page++; nameResults(); return;
        case 'restoreRamp': o.ramp=defaults().palette.ramp; break;
        case 'applyRamp': setColors(sampleRamp()); tab='site UI';stage.scrollTop=0;break;
        case 'theme': sampleTheme();o.query='';page=0;details.select();break;
        case 'copyNames': return copy(s.colors.map(c=>c+'  '+palette.label(c)).join('\n'));
        case 'open': sampleOnly=false;file.click();return;
        case 'value': return copy(format(arg,s.palette.format));
        case 'copy':
          paint();
          if(id!=='dither') return copy(id==='asciiart'?output.text:css());
          try {
            await navigator.clipboard.write([new ClipboardItem({'image/png':png(output.canvas)})]);
            status('copied image to clipboard');
          } catch { status('image clipboard unavailable · use export to save a PNG'); }
          return;
        case 'save': {
          const button=find('[data-do=save]');
          paint(); button.disabled=true; status('preparing export…');
          try { await save(find('.gs-format').value); if(!disposed) status('download ready'); }
          finally { button.disabled=false; }
          return;
        }
        case 'reset': {
          revision++;
          const fresh=defaults(); Object.assign(o,fresh[id]);
          if(id==='palette') {s.colors=fresh.colors;s.locks=[];s.mode='light';details.reset();}
          break;
        }
        case 'sample': revision++; s.source=null; s.filename='sunset'; break;
        case 'monogram': revision++; b.logo=null; break;
        case 'extract': fromImage(source()); return wb.selectTool('palette');
        case 'fromLogo': fromImage(b.logo); break;
        case 'palette': case 'brand': return wb.selectTool(verb);
        case 'dither': s.dither.scheme='studio'; return wb.selectTool('dither');
        case 'gradient': case 'use':
          l.stops=layer(s.colors).stops;
          if(verb==='gradient') return wb.selectTool('gradient');
          break;
        case 'lock': s.locks[i]=!s.locks[i]; break;
        case 'first':
          for(const list of [s.colors,s.locks]) [list[0],list[i]]=[list[i],list[0]];
          break;
        case 'more': s.colors.push(G.mix(s.colors.at(-1),s.colors[0],.5)); break;
        case 'less': s.colors.pop(); s.locks.length=s.colors.length; break;
        case 'preset': setColors(presets[arg]); details?.select();break;
        case 'generate': case 'roll': {
          const seed=verb==='generate'||(!gradient&&s.locks[0])?s.colors[0]:G.fromHsl(Math.random()*360,.72,.49);
          if(gradient) G.harmony(seed,'split',l.stops.length).forEach((v,k)=>l.stops[k].color=v);
          else setColors(G.harmony(seed,o.harmony,s.colors.length));
          break;
        }
        case 'layer': g.index=i; break;
        case 'addLayer': g.index=g.layers.push({...layer(s.colors,'radial'),opacity:48})-1; break;
        case 'deleteLayer': g.layers.splice(g.index,1);g.index=Math.max(0,g.index-1);break;
        case 'front': case 'back': {
          const index=g.index+(verb==='front'?1:-1);
          g.layers[g.index]=g.layers[index];g.layers[index]=l;g.index=index;break;
        }
        case 'stop': {
          const sorted=[...l.stops].sort((a,b)=>a.pos-b.pos);
          let j=1;
          for(let k=2;k<sorted.length;k++) if(sorted[k].pos-sorted[k-1].pos>sorted[j].pos-sorted[j-1].pos) j=k;
          const a=sorted[j-1], z=sorted[j];
          l.stops.push({color:G.mix(a.color,z.color,.5),pos:Math.round((a.pos+z.pos)/2),x:50,y:50});break;
        }
        case 'remove': l.stops.splice(i,1); break;
      }
      refresh();
    }
    root.addEventListener('click',e=>{
      const key=e.target.closest('[data-do]')?.dataset.do;
      if(key) action(key).catch(report);
    });
    root.addEventListener('input',changed);
    root.addEventListener('change',changed);
    if(!gradient) {
      file.onchange=()=>{load(file.files[0],sampleOnly);sampleOnly=false;file.value='';};
      root.ondragover=e=>e.preventDefault();
      root.ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0],!!find('.gd-image'));};
    }
    const details=palette?G.details.create({s,stage,source,copy,refresh,status,setColors,download,
      openImage:()=>{sampleOnly=true;file.click();}}):null;
    refresh();
    return {dispose(){disposed=true; revision++; cancelAnimationFrame(frame);root.remove();}};
  }
  G.mount=mount;
})(window.GraphicsStudio);
