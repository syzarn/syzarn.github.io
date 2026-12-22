// Platform packages and checks share the exact same renderer as the editor.
(() => {
  'use strict';
  const S=window.IconStudio;
  const json=value=>new TextEncoder().encode(JSON.stringify(value,null,2));
  const png=async canvas=>new Uint8Array(await (await S.toBlob(canvas)).arrayBuffer());
  const visible=(p,mode)=>p.layers.map(l=>S.resolve(l,mode)).filter(l=>!l.hidden && l.opacity);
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
  function validate(p,assets,format,resolution=1024) {
    const catalog=format==='xcode', mode=catalog || format==='icon'?'default':p.mode;
    const layers=visible(p,mode), errors=[], warnings=[];
    const square=S.draw({...p,mode,mask:'square'},192,assets);
    const {any,opaque}=coverage(square);
    if (!any) errors.push('no visible artwork on the canvas');
    if (catalog && !opaque) errors.push('add an opaque, full-size background for the default iOS icon');
    if (format==='android' && layers.length<2) errors.push('add a separate foreground for Android');
    if (format==='icon' && layers.some(l=>l.fill==='radial' || l.colors.length)) {
      warnings.push('radial and multi-stop fills will be baked into the artwork');
    }
    if (format==='icon' && layers.some(l=>l.glass)) warnings.push('Apple may render reflections and lens depth differently');
    if (format==='icon' && layers.some(l=>l.combined && l.operation!=='union')) warnings.push('each boolean cutout becomes one PNG layer · save JSON to keep its parts');
    if (catalog && layers.length===1) warnings.push('Xcode will derive dark appearance if the artwork has no separate foreground');
    if (!catalog && format!=='icon' && any && !['square','favicon'].includes(p.mask)) {
      const masked=S.draw({...p,mode},128,assets);
      if (!coverage(masked).any) errors.push('all artwork is outside the selected mask');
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

  async function catalog(p,assets,files,lib,progress) {
    const root='Assets.xcassets/', dir=root+'AppIcon.appiconset/';
    const info={author:'xcode',version:1}, images=[];
    const add=(filename,data,meta)=>{files[dir+filename]=data;images.push({filename,...meta});};
    const single={idiom:'universal',platform:'ios',size:'1024x1024'};
    const variant=value=>({...single,appearances:[{appearance:'luminosity',value}]});
    const draw=(mode,mask='square',layers=p.layers)=>S.draw({...p,mode,mask,layers},1024,assets);
    progress('rendering iOS and watchOS');
    const normal=draw('default');
    const rgb=flatPNG(normal,lib);
    add('ios.png',rgb,single);
    add('watch.png',rgb,{...single,platform:'watchos'});
    // Keep the user's dark foreground overrides over a transparent base.
    const dark=visible(p,'dark');
    if (dark.length>1 && coverage(draw('dark','square',[dark[0]])).opaque) dark.shift();
    if (dark.length) {
      const fg=draw('dark','square',dark), alpha=coverage(fg);
      if (alpha.any && !alpha.opaque) add('ios-dark.png',await png(fg),variant('dark'));
    }
    const tint=draw('default','square',visible(p,'tinted'));
    if (coverage(tint).any) {
      const g=tint.getContext('2d');
      g.globalCompositeOperation='destination-over';
      g.fillStyle='#000';g.fillRect(0,0,1024,1024);
      add('ios-tinted.png',flatPNG(tint,lib,true),variant('tinted'));
    }
    progress('rendering macOS');
    const mac=draw('default','macOS');
    for (const pt of [16,32,128,256,512]) for (const scale of [1,2]) {
      const size=pt+'x'+pt;
      add('mac-'+pt+'@'+scale+'x.png',await png(S.scaled(mac,pt*scale)),{idiom:'mac',size,scale:scale+'x'});
    }
    files[root+'Contents.json']=json({info});
    files[dir+'Contents.json']=json({images,info});
  }

  // Imported fonts and images are already embedded by the studio. Render
  // library and system typefaces to a reusable alpha mask without sharing font files.
  async function portable(p,assets) {
    const copy=S.normalize(p);
    for (const l of copy.layers) {
      if (l.type!=='text' || l.font.startsWith('asset')) continue;
      await S.fonts.load(l);
      await document.fonts.load(l.weight+' 512px "'+l.font+'"',l.text);
      const art=S.raster({...l,rot:0,x:512,y:512,size:1024,fill:'solid',a:'#ffffff'},2048,assets);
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
  Object.assign(S,{catalog,portable,validate});
})();
