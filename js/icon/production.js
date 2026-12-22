// Platform packages and checks share the exact same renderer as the editor.
(() => {
  'use strict';
  const S=window.IconStudio;
  const json=value=>new TextEncoder().encode(JSON.stringify(value,null,2));
  const png=async canvas=>new Uint8Array(await (await S.toBlob(canvas)).arrayBuffer());
  const visible=(p,mode)=>p.layers.map(l=>S.resolve(l,mode)).filter(l=>!l.hidden && l.opacity);
  const sized=format=>['png','svg','webp'].includes(format);
  const bakeEffects=p=>p.environment!=='classic' || p.caustics || p.layers.some(l=>!l.hidden &&
    (l.masking!=='none' || l.ramp || l.sx!==100 || l.sy!==100 || l.stroke || l.glow || l.inner || l.noise));
  function sizes(custom='') {
    const values=custom.trim().split(/[,\s]+/);
    const list=[...new Set(values.map(Number))];
    if (values.some(v=>!/^\d+$/.test(v)) || list.length>20 || list.some(v=>v<1 || v>4096) ||
        list.reduce((sum,v)=>sum+v*v,0)>36000000) throw Error('use 1–20 sizes from 1–4096 px, up to 36 MP total');
    return list;
  }
  const frame=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  function coverage(c) {
    const d=frame(c);
    let any=false,opaque=true;
    for (let i=3;i<d.length;i+=4) {
      if (d[i]) any=true;
      if (d[i]!==255) opaque=false;
      if (any && !opaque) break;
    }
    return {any,opaque};
  }
  function validate(p,assets,format,resolution=1024,custom) {
    const catalog=format==='xcode' || format==='release', mode=catalog || format==='icon'?'default':p.mode;
    const layers=visible(p,mode), errors=[], warnings=[];
    if (format==='offline') return {errors,warnings};
    if (format==='icon' && bakeEffects(p)) warnings.push('advanced effects · the default appearance becomes one PNG layer. save JSON to retain editing');
    if (format==='svg' && (p.environment!=='classic' || p.caustics)) warnings.push('SVG uses standard reflections · choose PNG to keep scene lighting');
    if (format==='webm' && !window.MediaRecorder?.isTypeSupported('video/webm')) errors.push('WebM recording unavailable in this browser');
    if (layers[0]?.masking && layers[0].masking!=='none') warnings.push('bottom layer has no visible mask underneath');
    if (sized(format) && (!Number.isInteger(resolution) || resolution<1 || resolution>4096)) errors.push('choose a size from 1 to 4096 px');
    if (!sized(format)) resolution=({ico:256,android:512,social:1080,masters:4096})[format] || 1024;
    if (format==='sizes') {
      try { resolution=Math.max(...sizes(custom)); }
      catch (err) { errors.push(err.message); }
    }
    const square=S.draw({...p,mode,mask:'square'},192,assets);
    const {any,opaque}=coverage(square);
    square.width=0;
    if (!any) errors.push('no visible artwork on the canvas');
    if (catalog && !opaque) errors.push('add an opaque, full-size background for the default iOS icon');
    if (format==='apple' && !opaque) warnings.push('transparent PNGs · use an opaque background for iOS delivery');
    if (format==='android' && layers.length<2) errors.push('add a separate foreground for Android');
    if (format==='icon' && layers.some(l=>l.fill==='radial' || l.colors.length)) {
      warnings.push('radial and multi-stop fills will be baked into the artwork');
    }
    if (format==='icon' && layers.some(l=>l.glass)) warnings.push('Apple may render reflections and lens depth differently');
    if (format==='icon' && layers.some(l=>l.combined && l.operation!=='union')) warnings.push('each boolean cutout becomes one PNG layer · save JSON to keep its parts');
    if (catalog && layers.length===1) warnings.push('Xcode will derive dark appearance if the artwork has no separate foreground');
    if (!catalog && !['icon','apple','android','portable'].includes(format) && any && !['square','favicon'].includes(p.mask)) {
      const masked=S.draw({...p,mode},128,assets);
      if (!coverage(masked).any) errors.push('all artwork is outside the selected mask');
      masked.width=0;
    }
    for (const l of layers) {
      const img=l.type==='image' && assets.get(l.src);
      if (img && !p.assets[l.src].startsWith('data:image/svg') &&
          Math.max(img.naturalWidth,img.naturalHeight)<l.size*resolution/1024) {
        warnings.push('raster artwork will be enlarged at '+resolution+' px');
        break;
      }
    }
    return {errors,warnings};
  }

  // Canvas encoders can write an alpha channel even when all pixels are
  // opaque. Encode the default icon as true RGB and the tint source as gray.
  const crcTable=Uint32Array.from({length:256},(_,i)=>{
    for (let b=0;b<8;b++) i=i&1?0xedb88320^(i>>>1):i>>>1;
    return i;
  });
  function chunk(tag,bytes) {
    const out=new Uint8Array(bytes.length+12), view=new DataView(out.buffer);
    view.setUint32(0,bytes.length);
    out.set(new TextEncoder().encode(tag),4);
    out.set(bytes,8);
    let crc=0xffffffff;
    for (let i=4;i<out.length-4;i++) crc=crcTable[(crc^out[i])&255]^(crc>>>8);
    view.setUint32(out.length-4,crc^0xffffffff);
    return out;
  }
  function flatPNG(c,lib,gray=false) {
    const n=c.width, channels=gray?1:3, pixels=frame(c);
    const header=new Uint8Array(13), view=new DataView(header.buffer);
    view.setUint32(0,n);view.setUint32(4,n);
    header[8]=8;header[9]=gray?0:2;
    const rows=new Uint8Array(n*(n*channels+1));
    let i=0,j=0;
    for (let y=0;y<n;y++) {
      rows[j++]=1; // PNG Sub filter
      const previous=[0,0,0];
      for (let x=0;x<n;x++,i+=4) {
        if (pixels[i+3]!==255) throw Error('the default iOS icon requires a fully opaque background');
        for (let k=0;k<channels;k++) {
          const v=gray?Math.round(.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2]):pixels[i+k];
          rows[j++]=v-previous[k];
          previous[k]=v;
        }
      }
    }
    const parts=[Uint8Array.of(137,80,78,71,13,10,26,10),chunk('IHDR',header),
      chunk('IDAT',lib.zlibSync(rows,{level:5})),chunk('IEND',new Uint8Array())];
    const out=new Uint8Array(parts.reduce((n,a)=>n+a.length,0));
    let offset=0;
    for (const part of parts) {out.set(part,offset);offset+=part.length;}
    return out;
  }

  async function catalog(p,assets,files,lib,progress,iosOnly=false) {
    const root='Assets.xcassets/', dir=root+'AppIcon.appiconset/';
    const info={author:'xcode',version:1}, images=[];
    const add=(filename,data,meta)=>{files[dir+filename]=data;images.push({filename,...meta});};
    const single={idiom:'universal',platform:'ios',size:'1024x1024'};
    const variant=value=>({...single,appearances:[{appearance:'luminosity',value}]});
    const draw=(mode,mask='square',layers=p.layers)=>S.draw({...p,mode,mask,layers},1024,assets);
    await progress('rendering default icon');
    const normal=draw('default');
    const rgb=flatPNG(normal,lib);
    add('ios.png',rgb,single);
    normal.width=0;
    if (!iosOnly) add('watch.png',rgb,{...single,platform:'watchos'});
    // Keep the user's dark foreground overrides over a transparent base.
    const dark=visible(p,'dark');
    await progress('checking dark foreground');
    if (dark.length>1 && !dark[0].combined) {
      const base=draw('dark','square',[dark[0]]);
      if (coverage(base).opaque) dark.shift();
      base.width=0;
    }
    if (dark.length) {
      const fg=draw('dark','square',dark), alpha=coverage(fg);
      if (alpha.any && !alpha.opaque) add('ios-dark.png',await png(fg),variant('dark'));
      fg.width=0;
    }
    await progress('rendering grayscale tint');
    const tint=draw('default','square',visible(p,'tinted'));
    if (coverage(tint).any) {
      const g=tint.getContext('2d');
      g.globalCompositeOperation='destination-over';
      g.fillStyle='#000';g.fillRect(0,0,1024,1024);
      add('ios-tinted.png',flatPNG(tint,lib,true),variant('tinted'));
    }
    tint.width=0;
    if (!iosOnly) {
      await progress('rendering macOS');
      const mac=draw('default','macOS');
      for (const pt of [16,32,128,256,512]) for (const scale of [1,2]) {
        const size=pt+'x'+pt;
        const scaled=S.scaled(mac,pt*scale,p.optical);
        add('mac-'+pt+'@'+scale+'x.png',await png(scaled),{idiom:'mac',size,scale:scale+'x'});
        if (scaled!==mac) scaled.width=0;
      }
      mac.width=0;
    }
    files[root+'Contents.json']=json({info});
    files[dir+'Contents.json']=json({images,info});
    return images;
  }

  // Keep simulated appearances out of the Xcode asset catalog.
  async function release(p,assets,files,lib,progress,warnings) {
    const records=await catalog(p,assets,files,lib,progress,true);
    const report={name:p.name,assets:[],previews:[],warnings:[...warnings]};
    await progress('checking catalog files');
    for (const {filename} of records) {
      const file=files['Assets.xcassets/AppIcon.appiconset/'+filename];
      const bitmap=await createImageBitmap(new Blob([file],{type:'image/png'}));
      const {width,height}=bitmap;
      bitmap.close();
      if (width!==1024 || height!==1024) throw Error('unexpected dimensions for '+filename);
      report.assets.push({filename,width,height,channels:({0:'gray',2:'RGB',6:'RGBA'})[file[25]]});
    }
    for (const mode of ['dark','tinted']) {
      if (!records.some(r=>r.filename==='ios-'+mode+'.png')) report.warnings.push('no separate '+mode+' asset · use automatic appearance');
    }
    const sheet=S.surface(1360);
    sheet.height=888;
    const g=sheet.getContext('2d');
    g.imageSmoothingQuality='high';
    g.fillStyle='#131418';g.fillRect(0,0,1360,888);
    g.fillStyle='#f5f6fa';g.font='600 38px system-ui';
    g.fillText(p.name || 'untitled',52,68,845);
    g.textAlign='right';g.fillStyle='#acb0bd';g.font='22px system-ui';
    g.fillText('iOS  /  appearance previews',1308,66);
    g.fillStyle='#34353d';g.fillRect(52,101,1256,1);
    g.textAlign='center';
    for (const [i,mode] of S.modes.entries()) {
      await progress('preview '+(i+1)+' of '+S.modes.length+' · '+mode);
      const c=S.draw({...p,mode,mask:'iOS'},1024,assets);
      const x=200+(i%4)*320,y=146+Math.floor(i/4)*364;
      const file='previews/'+mode.replaceAll(' ','-')+'.png';
      try {
        if (!coverage(c).any) {
          report.warnings.push('no visible artwork in '+mode+' preview');
          g.fillStyle='#acb0bd';g.fillText('empty',x,y+135);
        } else {
          files[file]=await png(c);
          report.previews.push(file);
          g.drawImage(c,x-130,y,260,260);
        }
        g.fillStyle='#e0e1e7';g.fillText(mode,x,y+302);
        if (!i) {
          for (const [j,n] of [32,64,96].entries()) {
            const cx=[1066,1140,1246][j];
            g.drawImage(c,cx-n/2,680-n,n,n);
            g.fillStyle='#acb0bd';g.fillText(n,cx,720);
          }
          g.fillText('default  /  px',1160,812);
        }
      } finally { c.width=0; }
    }
    files['previews/overview.png']=await png(sheet);
    sheet.width=0;
    files['report.json']=json(report);
    return report;
  }

  // Imported fonts and images are already embedded by the studio. Render
  // library and system typefaces to a reusable alpha mask without sharing font files.
  async function portable(p,assets) {
    const copy=S.normalize(p);
    for (const l of copy.layers) {
      if (l.type!=='text' || l.font.startsWith('asset')) continue;
      await S.fonts.load(l);
      await document.fonts.load(l.weight+' 512px "'+l.font+'"',l.text);
      const art=S.raster({...l,rot:0,sx:100,sy:100,x:512,y:512,size:1024,fill:'solid',a:'#ffffff'},2048,assets);
      l.src=S.id();
      copy.assets[l.src]=art.toDataURL();
      art.width=0;
      l.type='image';
      l.font='sans-serif';
      l.text='';
    }
    const data=json(copy);
    if (data.length>32*1024*1024-65536) throw Error('portable project exceeds 32 MB · reduce embedded artwork');
    return data;
  }
  Object.assign(S,{catalog,release,portable,validate,sizes,sized,flatPNG,coverage,bakeEffects});
})();
