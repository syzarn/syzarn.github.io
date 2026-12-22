(() => {
  'use strict';
  const S=window.IconStudio;
  const zip=()=>TextEngine.toolbox.load('zip');
  const encode=s=>new TextEncoder().encode(s);
  async function batch(files,p,index,assets,step) {
    if (!files.length || files.length>32 || files.some(f=>!f.name.toLowerCase().endsWith('.svg')) ||
        files.reduce((n,f)=>n+f.size,0)>32*1024*1024) throw Error('choose 1–32 SVG files, up to 32 MB in total');
    const lib=await zip(),out={},slot=p.layers[index];
    if (!slot || slot.locked || slot.hidden || !S.resolve(slot,p.mode).opacity) throw Error('select a visible unlocked layer to replace');
    await S.fonts.ready(p);
    for (const [i,file] of files.entries()) {
      await step((i+1)+' of '+files.length+' · '+file.name);
      const key=S.id(),src=await S.source(file),img=await S.decode(key,src);
      const next={...p,layers:p.layers.slice(),assets:{...p.assets,[key]:src}};
      next.layers[index]={...slot,type:'image',src:key,key:0};
      const local=new Map(assets);
      local.set(key,img);
      const c=S.draw(next,1024,local);
      try {
        if (!S.coverage(c).any) throw Error(file.name+' produced an empty image');
        const name=file.name.slice(0,-4).replace(/[^\p{L}\p{N}_-]/gu,'-') || 'icon';
        out[String(i+1).padStart(2,'0')+'-'+name+'.png']=new Uint8Array(await (await S.toBlob(c)).arrayBuffer());
      } finally {c.width=0;}
    }
    await step('packing icons');
    return lib.zipSync(out,{level:0});
  }
  const spin=(p,f)=>({...p,light:(p.light+360*f)%360,elevation:Math.max(5,Math.min(85,p.elevation+16*Math.sin(f*2*Math.PI)))});
  async function movie(p,assets,progress,signal) {
    const type=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported(t));
    if (!type || !HTMLCanvasElement.prototype.captureStream) throw Error('WebM capture unavailable in this browser');
    const c=S.surface(512),g=c.getContext('2d'),stream=c.captureStream(24),chunks=[];
    const recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:4000000});
    let failed;
    const done=new Promise(resolve=>{
      recorder.ondataavailable=e=>{if(e.data.size) chunks.push(e.data);};
      recorder.onerror=e=>{failed=e.error;resolve();};
      recorder.onstop=resolve;
    });
    const draw=f=>{
      const scene=S.draw(spin(p,f),512,assets);
      g.fillStyle='#17181b';g.fillRect(0,0,512,512);
      g.drawImage(scene,0,0);scene.width=0;
    };
    try {
      draw(0);
      recorder.start();
      const start=performance.now();
      let f=0;
      while (f<1 && !failed) {
        signal?.throwIfAborted();
        f=Math.min(1,(performance.now()-start)/4000);
        progress('recording light · '+Math.round(f*100)+'%');
        draw(f);
        await new Promise(resolve=>setTimeout(resolve,20));
      }
      if (recorder.state!=='inactive') recorder.stop();
      await done;
      if (failed || !chunks.length) throw failed || Error('no video frames captured');
      return new Blob(chunks,{type:'video/webm'});
    } finally {
      if (recorder.state!=='inactive') recorder.stop();
      stream.getTracks().forEach(t=>t.stop());
      c.width=0;
    }
  }
  function compare(host,p,assets) {
    host.innerHTML='<div class="is-compare"><figure><canvas width="512" height="512"></canvas><figcaption>studio</figcaption></figure>'+
      '<figure hidden><img alt="local reference"><figcaption>reference</figcaption></figure></div>'+
      '<div class="is-row"><button type="button">+ reference</button><input hidden type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml">'+
      '<button type="button">orbit</button><button type="button">device tilt</button><button type="button">reset</button></div>'+
      '<p class="is-note">move across the icon to tilt · the reference stays in this preview</p>';
    const [file,orbit,sensor,reset]=host.querySelectorAll('button');
    const input=host.querySelector('input'), img=host.querySelector('img'),c=host.querySelector('canvas'),g=c.getContext('2d');
    const note=host.querySelector('p'),dialog=host.closest('dialog');
    let frame,rolling=false,usingSensor=false,closed=false;
    const render=(scene,dx=0,dy=0)=>{
      const icon=S.draw(scene,512,assets);
      g.clearRect(0,0,512,512);g.drawImage(icon,0,0);icon.width=0;
      c.style.transform='perspective(900px) rotateY('+dx*18+'deg) rotateX('+(-dy*18)+'deg)';
    };
    const tilt=(x,y)=>{
      const dx=Math.max(-1,Math.min(1,x)),dy=Math.max(-1,Math.min(1,y));
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>render({...p,light:(p.light+dx*95+360)%360,elevation:Math.min(88,Math.max(2,p.elevation-dy*45))},dx,dy));
    };
    let origin;
    const orientation=e=>{
      if (e.gamma==null || e.beta==null) return;
      origin??=[e.gamma,e.beta];
      const a=(screen.orientation?.angle || 0)*Math.PI/180;
      const x=(e.gamma-origin[0])/30,y=(e.beta-origin[1])/30;
      tilt(x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a));
      note.textContent='device tilt active · reset to stop';
    };
    function stop() {
      rolling=usingSensor=false;origin=null;
      orbit.textContent='orbit';sensor.textContent='device tilt';
      cancelAnimationFrame(frame);
      window.removeEventListener('deviceorientation',orientation);
    }
    file.onclick=()=>input.click();
    input.onchange=async e=>{
      e.stopPropagation();
      const f=input.files[0];
      if (!f) return;
      try {
        const url=await S.source(f);
        await S.decode('reference',url);
        img.src=url;img.parentElement.hidden=false;
        file.textContent='change reference';
      } catch (err) { note.textContent=err.message; }
    };
    c.onpointermove=e=>{
      if (rolling || usingSensor) return;
      const r=c.parentElement.getBoundingClientRect();
      tilt(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/c.offsetHeight-1);
    };
    reset.onclick=()=>{stop();render(p);note.textContent='move across the icon to tilt';};
    orbit.onclick=()=>{
      if (rolling) return reset.click();
      stop();rolling=true;orbit.textContent='stop';
      const start=performance.now();
      function tick(now) {
        const f=(now-start)/5000;
        render(spin(p,f),.52*Math.sin(f*2*Math.PI),.52*Math.cos(f*2*Math.PI));
        frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    };
    sensor.onclick=async()=>{
      if (usingSensor) return reset.click();
      stop();
      try {
        const api=window.DeviceOrientationEvent;
        if (!api || !window.isSecureContext) throw Error('device tilt needs a supported device and a secure connection');
        if (api.requestPermission && await api.requestPermission()!=='granted') throw Error('motion access was declined');
        if (closed) return;
        usingSensor=true;sensor.textContent='stop tilt';
        note.textContent='waiting for motion · use reset for pointer control';
        window.addEventListener('deviceorientation',orientation);
      } catch (err) {note.textContent=err.message;}
    };
    dialog.addEventListener('close',()=>{closed=true;stop();img.removeAttribute('src');},{once:true});
    render(p);
  }
  // A standalone local copy. Only code and libraries are included, never drafts.
  async function offline(step) {
    const lib=await zip(),files={};
    const scripts=['js/common.js','js/workbench-views.js','js/libraries/zip.js','js/libraries/fontkit.js','js/libraries/svgpath.js',
      ...S.modules.filter(f=>f.endsWith('.js')).map(f=>'js/icon/'+f)];
    for (const path of [...scripts,'js/icon/studio.css','js/libraries/NOTICES.txt','js/libraries/DEVELOPER-NOTICES.txt','js/libraries/svgpath-LICENSE.txt']) {
      await step('packing '+path.split('/').at(-1));
      const res=await fetch(TextEngine.assetURL(path));
      if (!res.ok) throw Error('could not package '+path);
      files[path]=new Uint8Array(await res.arrayBuffer());
    }
    files['index.html']=encode('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<title>icon studio</title><link rel="stylesheet" href="js/icon/studio.css">'+
      '<style>body{margin:0;--app-font:monospace;--bg-color:#060708;--text-color:#f8f9fa;--accent-color:#55f4ac;--prompt-user:#92caff}main{height:100dvh}</style>'+
      '<main></main><script>window.TextEngine={offline:true,assetURL:s=>s,toolbox:{load:async name=>window["Tool_"+name]}};<\/script>'+
      scripts.map(src=>'<script src="'+src+'"><\/script>').join('')+
      '<script>IconStudio.mount(document.querySelector("main"));<\/script>');
    return lib.zipSync(files,{level:6});
  }
  Object.assign(S,{batch,movie,compare,offline});
})();
