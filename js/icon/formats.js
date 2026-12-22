// Local project I/O, icon containers and platform packages.
(() => {
  'use strict';
  const S = window.IconStudio;
  const {escapeHTML:esc} = window.SiteCommon;
  const utf8 = text => new TextEncoder().encode(text);
  const limit = 32 * 1024 * 1024;
  const zoom = [16,32,48,64,128,256];
  const zip = () => window.TextEngine.toolbox.load('zip');
  const size = item => item.size || item.byteLength || 0;
  const id = () => 'asset'+crypto.getRandomValues(new Uint32Array(2)).join('');
  const ranges = {
    size:[8,4096], x:[-2048,3072], y:[-2048,3072], rot:[-360,360], angle:[0,360],
    edge:[1,80], radius:[0,50], weight:[1,1000], sx:[10,300],sy:[10,300]
  };
  function choice(v,list) { return list.includes(v) ? v : list[0]; }
  function color(v) { return /^#[\da-f]{6}$/i.test(v) ? v : '#ffffff'; }
  function str(v,len=80) { return String(v ?? '').slice(0,len); }
  function clamp(v,min=0,max=100) { return Math.max(min,Math.min(max,Number(v)||0)); }
  function normalize(raw) {
    if (raw?.version !== 1 || !Array.isArray(raw.layers) || raw.layers.length>64) throw Error('expected an icon studio project with up to 64 layers');
    const p = S.project();
    p.name = str(raw.name);
    p.light = clamp(raw.light,0,360);
    p.elevation = clamp(raw.elevation ?? p.elevation,0,90);
    p.tint = color(raw.tint);
    p.mode = choice(raw.mode,S.modes);
    p.mask = choice(raw.mask,S.masks);
    p.environment=choice(raw.environment,S.environments);
    p.caustics=clamp(raw.caustics);
    p.optical=clamp(raw.optical);
    for (const key of S.modes) if (raw.tones?.[key]) p.tones[key] = color(raw.tones[key]);
    for (const input of raw.layers) {
      const l = S.layer(choice(input.type,[...S.shapes,...Object.keys(S.marks),'image','text','path']),str(input.name));
      if (l.type==='path') l.contours=S.curves.validate(input.contours);
      function readValue(key,value) {
        if (key==='masking') return choice(value,S.masksBelow);
        if (key==='ramp') return Array.isArray(value) && value.length===4 && value.every(Number.isFinite)?
          value.map(v=>clamp(v,-2,3)):null;
        if (key==='highlight') return choice(value,['auto','inner','outer']);
        if (key==='colors') return Array.isArray(value) ? value.slice(0,6).map(stop=>({
          at:Math.round(clamp(stop?.at,1,99)),color:color(stop?.color)
        })) : [];
        if (key==='blend') return choice(value,S.blends);
        if (key==='fill') return choice(value,['solid','linear','radial',...(l.type==='image'?['original']:[])]);
        if (typeof l[key]==='number') return clamp(value,...(ranges[key]||[]));
        return color(value);
      }
      for (const key of [...S.properties,'size','sx','sy','masking','x','y','rot','radius','weight','key','keyColor']) {
        if (key in input) l[key]=readValue(key,input[key]);
      }
      for (const mode of S.modes.slice(1)) {
        const override = input.variants?.[mode];
        if (!override || typeof override!=='object') continue;
        l.variants[mode]={};
        for (const key of S.properties) if (key in override) l.variants[mode][key]=readValue(key,override[key]);
      }
      l.text = str(input.text,128);
      l.group = str(input.group,36);
      l.combined = !!l.group && input.combined===true;
      if (l.combined) l.operation=choice(input.operation,S.operations);
      l.font = str(input.font).replace(/[^\p{L}\p{N} _-]/gu,'');
      l.italic = !!input.italic;
      S.fonts.adjust(l);
      l.hidden = !!input.hidden;
      l.locked = !!input.locked;
      l.src = str(input.src);
      if (l.type === 'image' || l.font.startsWith('asset')) {
        const key = l.type === 'image' ? l.src : l.font;
        if (!/^asset\d+$/.test(key) || typeof raw.assets?.[key] !== 'string') throw Error('missing project asset');
        p.assets[key] = raw.assets[key];
      }
      p.layers.push(l);
    }
    return p;
  }

  function readURL(blob) {
    return new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(Error('could not read file'));
      reader.readAsDataURL(blob);
    });
  }
  // SVG stays in an isolated image. Never insert uploaded markup into the page.
  async function source(file) {
    if (file.size > limit/2) throw Error('artwork must be under 16 MB');
    if (/\.svg$/i.test(file.name) || file.type==='image/svg+xml') {
      const xml = new DOMParser().parseFromString(await file.text(),'image/svg+xml');
      const root = xml.documentElement;
      if (root.localName !== 'svg' || xml.doctype || xml.querySelector('parsererror,script,foreignObject,iframe,animate,set,animateTransform,animateMotion')) {
        throw Error('use a static SVG without scripts, animation or embedded pages');
      }
      for (const node of xml.querySelectorAll('*')) {
        for (const attr of node.attributes) {
          const embedded = node.localName==='image' && /^data:image\/(png|jpeg|webp|svg\+xml);base64,/i.test(attr.value);
          if (/^on/i.test(attr.name) || (attr.localName==='href' && !attr.value.startsWith('#') && !embedded)) {
            throw Error('outline or embed external artwork first');
          }
        }
      }
      const view = root.viewBox?.baseVal;
      if (view?.width && view.height) {
        const scale = 2048/Math.max(view.width,view.height);
        root.setAttribute('width',view.width*scale);
        root.setAttribute('height',view.height*scale);
      }
      return readURL(new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'}));
    }
    const font = /\.(ttf|otf|woff2?)$/i.exec(file.name);
    const ext = /\.(png|jpe?g|webp)$/i.exec(file.name);
    const mime = font ? 'font/'+font[1].toLowerCase() : ext ? 'image/'+ext[1].toLowerCase().replace(/^jpg$/,'jpeg') : file.type;
    if (!/^(image\/(png|jpeg|webp)|font\/(ttf|otf|woff2?))$/.test(mime)) throw Error('expected PNG, SVG, JPEG, WebP or a font');
    return readURL(file.slice(0,file.size,mime));
  }
  async function decode(key,url) {
    if (!/^data:(image\/(png|jpeg|webp|svg\+xml)|font\/(ttf|otf|woff2?));base64,[\w+/=]+$/.test(url)) throw Error('invalid embedded asset');
    if (url.startsWith('data:font')) {
      const face = await new FontFace(key,'url('+url+')').load();
      document.fonts.add(face);
      return face;
    }
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || img.naturalWidth*img.naturalHeight>24000000) throw Error('artwork exceeds 24 megapixels');
    return img;
  }
  async function prepare(p,assets) {
    let bytes = 0;
    for (const [k,data] of Object.entries(p.assets)) {
      bytes += data.length;
      if (bytes > limit-65536) throw Error('project exceeds 32 MB');
      if (!assets.has(k)) assets.set(k,await decode(k,data));
    }
    for (const l of p.layers) {
      if (l.type==='image' && !(assets.get(l.src) instanceof HTMLImageElement)) throw Error('invalid image layer');
    }
  }

  function toBlob(c,format='png') {
    return new Promise((resolve,reject) => c.toBlob(b => b && b.type==='image/'+format ? resolve(b) :
      reject(Error(format+' encoding unavailable')), 'image/'+format,.96));
  }
  async function bytes(c) { return new Uint8Array(await (await toBlob(c)).arrayBuffer()); }
  function scaled(c,n,optical=0) {
    if (c.width === n) return c;
    const target = S.surface(n), g = target.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(c,0,0,n,n);
    if (optical && n<=96) S.sharpen(target,optical);
    return target;
  }
  // PNG-backed Windows directory entries use little endian, ICNS chunks big endian.
  async function ico(c,optical) {
    const header = new Uint8Array(6+16*zoom.length), view = new DataView(header.buffer);
    view.setUint16(2,1,true);
    view.setUint16(4,zoom.length,true);
    const parts = [header];
    let offset = header.length;
    for (const [i,n] of zoom.entries()) {
      const png = await bytes(scaled(c,n,optical)), j = 6+16*i;
      header[j] = header[j+1] = n%256;
      view.setUint16(j+4,1,true);
      view.setUint16(j+6,32,true);
      view.setUint32(j+8,png.length,true);
      view.setUint32(j+12,offset,true);
      offset += png.length;
      parts.push(png);
    }
    return new Uint8Array(await new Blob(parts).arrayBuffer());
  }
  async function icns(c,optical) {
    function chunk(tag,length) {
      const head = new Uint8Array(8);
      head.set(utf8(tag));
      new DataView(head.buffer).setUint32(4,length+8);
      return head;
    }
    const parts = [];
    let total = 0;
    for (const [tag,n] of Object.entries({icp4:16,icp5:32,icp6:64,ic07:128,ic08:256,ic09:512,ic10:1024})) {
      const png = await bytes(scaled(c,n,optical));
      parts.push(chunk(tag,png.length),png);
      total += 8+png.length;
    }
    return new Blob([chunk('icns',total),...parts]);
  }

  function vectorOK(p) {
    return p.layers.every(l=>l.hidden || (l.type!=='image' && l.type!=='text'));
  }

  function unpack(lib,buffer) {
    let total=0, count=0;
    const files = lib.unzipSync(new Uint8Array(buffer),{filter:part => {
      if (!/(^|\/)icon\.json$|(^|\/)Assets\/[^/]+\.(svg|png|webp|jpe?g)$/i.test(part.name)) return false;
      total += part.originalSize;
      if (++count>65 || total>limit || part.name.split('/').includes('..')) throw Error('invalid or oversized icon archive');
      return true;
    }});
    return Object.entries(files).map(([name,data])=>new File([data],name.split('/').pop()));
  }
  const appearances={dark:'dark',tinted:'tinted','light-tint':'tinted','light-clear':'clear','dark-tint':'tinted dark','dark-clear':'clear dark'};
  function setting(obj,key,mode='default') {
    const values=obj[key+'-specializations'];
    if (!Array.isArray(values)) return obj[key];
    const variants=values.filter(s=>s && (!s.idiom || s.idiom==='square'));
    const base=variants.find(s=>!s.appearance || s.appearance==='light');
    const override=variants.find(s=>appearances[s.appearance]===mode);
    return (override || base)?.value ?? obj[key];
  }
  function appleFill(fill) {
    const parse = value => {
      const parts = String(value).split(':').pop().split(',').map(Number);
      if (parts.length===2) parts.splice(1,0,parts[0],parts[0]);
      return parts.length<3 ? '#ffffff' : '#'+parts.slice(0,3).map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join('');
    };
    if (fill==='system-dark') return {fill:'linear',a:'#313135',b:'#0b0b0d'};
    if (fill==='system-light') return {fill:'linear',a:'#ffffff',b:'#e9e9ed'};
    if (Array.isArray(fill?.['linear-gradient'])) {
      const [a,b] = fill['linear-gradient'].map(parse);
      const {start,stop} = fill.orientation || {};
      const angle = start && stop ? (Math.atan2(stop.y-start.y,stop.x-start.x)*180/Math.PI+360)%360 : 90;
      return {a,b,angle,fill:'linear'};
    }
    const v = fill?.solid || fill?.['automatic-gradient'];
    return v ? {a:parse(v),fill:'solid'} : {fill:'original'};
  }
  function position(obj) {
    const pos=setting(obj,'position');
    const [x,y]=pos?.['translation-in-points'] || [0,0];
    return {x:Number(x),y:Number(y),scale:Number(pos?.scale??1)};
  }
  function layerStyle(group,layer,mode) {
    const g=k=>setting(group,k,mode), l=k=>setting(layer,k,mode);
    const trans=g('translucency') || {}, shadow=g('shadow') || {};
    const enabled=l('glass') ?? l('is-glass') ?? g('is-glass') ?? setting(trans,'enabled',mode);
    const blend=l('blend-mode') ?? g('blend-mode');
    const hidden=l('hidden') || l('is-hidden') || g('hidden') || g('is-hidden');
    return {...appleFill(l('fill')),blend:blend==='plus-lighter'?'lighter':blend||'source-over',
      opacity:hidden?0:100*(l('opacity')??1)*(g('opacity')??1),
      shadow:100*(setting(shadow,'opacity',mode)??0),
      glass:enabled ? (setting(trans,'value',mode)??.45)*100 : 0,
      shine:(l('specular')??g('specular'))===false?0:85,
      blur:100*(g('blur-material')??g('blur')??.2)};
  }
  function specialized(style) {
    const shared=style('default'), variants={};
    for (const mode of new Set(Object.values(appearances))) {
      const diff=Object.entries(style(mode)).filter(([k,v])=>v!==shared[k]);
      if (diff.length) variants[mode]=Object.fromEntries(diff);
    }
    return {...shared,variants};
  }
  async function appleImport(files) {
    const json=files.find(f=>f.name==='icon.json');
    if (!json || files.reduce((sum,f)=>sum+size(f),0)>limit) throw Error('choose an .icon folder or its ZIP with icon.json and Assets');
    const data=JSON.parse(await json.text());
    if (!Array.isArray(data.groups)) throw Error('missing icon groups');
    const p=S.project(), sources=new Map(), names=new Set();
    p.name='imported';
    if (setting(data,'fill')) p.layers.push(S.layer('tile','background',{size:1024,radius:0,
      ...specialized(mode=>appleFill(setting(data,'fill',mode)))}));
    for (const [i,group] of data.groups.entries()) {
      const transform=position(group);
      let label=str(group.name,30) || 'group '+(i+1);
      while (names.has(label)) label+='·';
      names.add(label);
      for (const layer of group.layers || []) {
        if (p.layers.length>=64) throw Error('too many layers');
        const filename=setting(layer,'image-name'), asset=files.find(f=>f.name===filename);
        if (!asset) throw Error('missing artwork for '+str(layer.name));
        if (!sources.has(filename)) {
          const key=id();
          sources.set(filename,key);
          p.assets[key]=await source(asset);
        }
        const pos=position(layer);
        p.layers.push(S.layer('image',layer.name || asset.name,{
          src:sources.get(filename),x:512+transform.x+pos.x*transform.scale,y:512+transform.y+pos.y*transform.scale,
          size:1024*pos.scale*transform.scale,group:group.layers.length>1?label:'',
          combined:setting(group,'lighting')==='combined',
          ...specialized(mode=>layerStyle(group,layer,mode))
        }));
      }
    }
    if (!p.layers.length) throw Error('no usable layers');
    return normalize(p);
  }

  // Keep simple fills and translations editable. Radial and arbitrary
  // multi-stop fills stay in the artwork because the native gradient has two stops.
  function nativeFill(l) {
    const color=hex=>'srgb:'+hex.slice(1).match(/../g).map(v=>(parseInt(v,16)/255).toFixed(5)).join(',')+',1';
    if (l.fill==='solid') return {solid:color(l.a)};
    if (l.fill==='linear' && !l.colors.length) {
      const [x,y,u,v]=S.stops(l);
      return {'linear-gradient':[color(l.a),color(l.b)],orientation:{start:{x,y},stop:{x:u,y:v}}};
    }
  }
  function nativeFills(l) {
    const fill=nativeFill(l);
    if (!fill) return {};
    const overrides=[];
    for (const mode of ['dark','tinted']) {
      if (!l.variants[mode]) continue;
      const value=nativeFill(S.resolve(l,mode));
      if (value) overrides.push({appearance:mode,value});
    }
    return overrides.length?{fill,'fill-specializations':overrides}:{fill};
  }
  async function appleExport(p,assets,name,files) {
    const groups=[], dir=name+'.icon/', data={groups,'supported-platforms':{circles:['watchOS'],squares:'shared'}};
    let previous;
    const layers=p.layers.filter(l=>!l.hidden);
    if (S.bakeEffects(p)) {
      const art=S.draw({...p,mask:'square',mode:'default'},1024,assets);
      files[dir+'Assets/artwork.png']=await bytes(art);
      art.width=0;
      groups.push({layers:[{name:'artwork','image-name':'artwork.png','is-glass':false,opacity:1}]});
      files[dir+'icon.json']=utf8(JSON.stringify(data,null,2));
      return;
    }
    for (const [i,l] of layers.entries()) {
      const driver=S.materialLayer(p,l);
      if (l.combined && driver.operation!=='union') {
        // The exchange format has no equivalent editable boolean operation.
        const members=layers.filter(v=>v.group===l.group && v.combined && v.opacity);
        if (members.at(-1)!==l) continue;
        const filename='compound-'+i+'.png';
        const art=S.groupArt(members,1024,assets,driver.operation);
        files[dir+'Assets/'+filename]=await bytes(art);
        art.width=0;
        groups.push({name:l.group,lighting:'combined',specular:!!driver.shine,
          shadow:{kind:'neutral',opacity:driver.shadow/100},'blur-material':driver.blur/100,
          translucency:{enabled:!!driver.glass,value:driver.glass/100},
          layers:[{'image-name':filename,name:l.group,'is-glass':!!driver.glass,opacity:1}]});
        previous=null;
        continue;
      }
      const fills=!l.rot?nativeFills(l):{};
      if (!i && layers.length>1 && l.type==='tile' && l.size===1024 && l.x===512 && l.y===512 &&
          !l.group && !l.radius && !l.glass && l.opacity===100 && fills.fill) {
        Object.assign(data,fills);
        continue;
      }
      const vector=l.type!=='image' && l.type!=='text';
      const filename='layer-'+i+(vector?'.svg':'.png');
      const shape={...l,glass:0,shadow:0,opacity:100,blend:'source-over',combined:false,
        ...(l.rot?{}:{x:512,y:512,size:1024}),...(fills.fill?{a:'#ffffff',fill:'solid'}:{})};
      const scene={...p,mode:'default',mask:'square',layers:[shape]};
      files[dir+'Assets/'+filename]=vector?utf8(S.vectorSVG(scene,1024,assets)):await bytes(S.draw(scene,1024,assets));
      if (!l.group || previous!==l.group) {
        const group={layers:[],lighting:l.combined?'combined':'individual',specular:!!driver.shine,
          shadow:{kind:'neutral',opacity:driver.shadow/100},'blur-material':driver.blur/100,
          translucency:{enabled:!!driver.glass,value:driver.glass/100}};
        if (l.group) group.name=l.group;
        groups.push(group);
      }
      const item={'image-name':filename,name:l.name,'is-glass':!!driver.glass,opacity:l.opacity/100,...fills};
      if (!l.rot) item.position={scale:l.size/1024,'translation-in-points':[l.x-512,l.y-512]};
      if (l.blend!=='source-over') item['blend-mode']=l.blend==='lighter'?'plus-lighter':l.blend;
      const opacity=Object.entries(l.variants).filter(([mode,v])=>['dark','tinted'].includes(mode) && v.opacity!=null);
      if (opacity.length) item['opacity-specializations']=opacity.map(([appearance,v])=>({appearance,value:v.opacity/100}));
      groups.at(-1).layers.push(item);
      previous=l.group;
    }
    files[dir+'icon.json']=utf8(JSON.stringify(data,null,2));
  }
  async function output(p,assets,format,n,custom,progress=()=>{},signal) {
    const step=async text=>{
      signal?.throwIfAborted();
      progress(text);
      if (signal) await new Promise(resolve=>setTimeout(resolve,0));
      signal?.throwIfAborted();
    };
    await step('checking artwork');
    if (format!=='offline') await S.fonts.ready(p);
    const name = p.name.replace(/[^\p{L}\p{N}_-]+/gu,'-') || 'icon';
    const liveFonts=new Set();
    const svg=async size=>S.vectorSVG(p,size,assets,await S.outlines(p),liveFonts);
    const result = (data,ext,type) => ({data,name:name+'.'+ext,type,
      ...(liveFonts.size?{notice:'SVG uses live text · '+[...liveFonts].join(', ')}:{})});
    if (format==='offline') return result(await S.offline(step),'offline.zip','application/zip');
    const check=S.validate(p,assets,format,n,custom);
    if (check.errors.length) throw Error(check.errors[0]);
    await step('rendering artwork');
    if (format==='webm') return result(await S.movie(p,assets,progress,signal),'webm','video/webm');
    if (format==='portable') return result(await S.portable(p,assets),'portable.studio.json','application/json');
    if (format==='svg') return result(await svg(n),'svg','image/svg+xml');
    const single = ['png','webp','ico','icns'].includes(format);
    const draw = (mask=p.mask,res=1024,layers=p.layers) => S.draw({...p,mask,layers},res,assets);
    if (single) {
      const target = format==='icns'?1024:format==='ico'?256:n;
      const master=draw(p.mask,Math.max(512,target)), c=scaled(master,target,p.optical);
      if (c!==master) master.width=0;
      try {
        if (format==='ico') return result(await ico(c,p.optical),'ico','image/x-icon');
        if (format==='icns') return result(await icns(c,p.optical),'icns','image/icns');
        return result(await toBlob(c,format),format,'image/'+format);
      } finally { c.width=0; }
    }
    const files = {};
    const lib = await zip();
    if (format==='xcode') await S.catalog(p,assets,files,lib,step);
    if (format==='release') await S.release(p,assets,files,lib,step,check.warnings);
    if (format==='masters') {
      await step('rendering 4096 px');
      await set(draw(p.mask,4096),[1024,2048,4096],v=>name+'-'+v+'.png');
    }
    async function set(c,sizes,filename,rgb=false) {
      try {
        for (const dim of sizes) {
          await step('rendering '+dim+' px');
          const target=scaled(c,dim,p.optical);
          try {
            const data=rgb?S.flatPNG(target,lib):await bytes(target);
            for (const path of [filename(dim)].flat()) files[path]=data;
          }
          finally { if (target!==c) target.width=0; }
        }
      } finally { c.width=0; }
    }
    if (format==='icon') await appleExport(p,assets,name,files);
    if (format==='web') {
      const c = draw();
      files['favicon.ico'] = await ico(c,p.optical);
      await set(c,[16,32,96,180],v=>v===180?'apple-touch-icon.png':'favicon-'+v+'x'+v+'.png');
      files['favicon.svg'] = utf8(await svg(1024));
      const sizes=[192,512];
      const file = v=>'web-app-manifest-'+v+'x'+v+'.png';
      await set(draw('square'),sizes,file);
      files['site.webmanifest'] = utf8(JSON.stringify({name:p.name,short_name:p.name,display:'standalone',
        icons:sizes.map(v=>({src:file(v),sizes:v+'x'+v,type:'image/png',purpose:'any maskable'}))},null,2));
      files['links.html'] = utf8(['<link rel="icon" href="favicon.ico">','<link rel="icon" type="image/svg+xml" href="favicon.svg">',
        '<link rel="apple-touch-icon" href="apple-touch-icon.png">','<link rel="manifest" href="site.webmanifest">'].join('\n'));
    }
    if (format==='apple') {
      const c = draw('square');
      const ios=[40,58,60,76,80,87,120,152,167,180,1024], watch=[48,55,58,80,88,100,172,196,216,1024];
      const paths=v=>[...(ios.includes(v)?['ios/'+v+'.png']:[]),...(watch.includes(v)?['watch/'+v+'.png']:[])];
      await set(c,[...new Set([...ios,...watch])],paths,S.coverage(c).opaque);
      await step('rendering macOS');
      const mac=draw('macOS');
      try {files[name+'.icns'] = await icns(mac,p.optical);}
      finally {mac.width=0;}
    }
    if (format==='android') {
      const visible = p.layers.filter(l=>!l.hidden && S.resolve(l,p.mode).opacity);
      if (visible.length<2) throw Error('Android needs a bottom background and at least one foreground layer');
      const density = {108:'mdpi',162:'hdpi',216:'xhdpi',324:'xxhdpi',432:'xxxhdpi'};
      for (const [part,layers] of [['background',visible.slice(0,1)],['foreground',visible.slice(1)]]) {
        await set(draw('square',864,layers),Object.keys(density).map(Number),v=>'res/drawable-'+density[v]+'/ic_'+part+'.png');
      }
      files['res/mipmap-anydpi-v26/ic_launcher.xml'] = utf8('<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@drawable/ic_background"/><foreground android:drawable="@drawable/ic_foreground"/></adaptive-icon>');
      files['store.png'] = await bytes(draw('square',512));
    }
    if (format==='social' || format==='sizes') {
      const list = format==='social'?[180,320,400,800,1080]:S.sizes(custom);
      await set(draw(p.mask,Math.max(512,...list)),list,v=>name+'-'+v+'.png');
    }
    if (!Object.keys(files).length) throw Error('unknown export format');
    await step('packing '+Object.keys(files).length+' files');
    return result(lib.zipSync(files,{level:0}),format+'.zip','application/zip');
  }
  Object.assign(S,{id,normalize,source,prepare,decode,vectorOK,scaled,toBlob,output,
    async open(files) {
      const f = files[0];
      if (files.length===1 && f.name!=='icon.json' && /\.json$/i.test(f.name)) {
        if (f.size>limit) throw Error('project exceeds 32 MB');
        return normalize(JSON.parse(await f.text()));
      }
      if (files.length===1 && /\.zip$/i.test(f.name)) {
        if (f.size>limit) throw Error('archive exceeds 32 MB');
        files = unpack(await zip(),await f.arrayBuffer());
      }
      return appleImport(files);
    }
  });
})();
