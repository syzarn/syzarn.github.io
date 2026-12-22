(() => {
  'use strict';
  const S = window.IconStudio;
  const {escapeHTML:esc} = window.SiteCommon;
  const download = window.TextEngine.workbenchViews.download;
  const options = (choices,value) => choices.map(item=>{
    const [v,text] = Array.isArray(item)?item:[item,item];
    return `<option value="${esc(v)}" ${value===v?'selected':''}>${esc(text)}</option>`;
  }).join('');
  const button = (action,title,content=title) =>
    `<button type="button" data-action="${action}" title="${title}" aria-label="${title}">${content}</button>`;
  const symbols = {
    eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
    hidden:'M3 3L21 21M3 12Q7 5 12 6M21 12Q18 17 14 18M3 12Q7 18 11 18M21 12Q18 6 13 6',
    lock:'M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7V10M12 14V17',
    unlock:'M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7M12 14V17',
    copy:'M8 8H20V21H8ZM4 16V3H15',
    trash:'M3 6H21M6 6L7 21H17L18 6M9 6V3H15V6M10 10V17M14 10V17',
    up:'M5 15L12 8L19 15', down:'M5 9L12 16L19 9',
    undo:'M3 10H15A6 6 0 0 1 15 22M9 4L3 10L9 16',
    redo:'M21 10H9A6 6 0 0 0 9 22M15 4L21 10L15 16',
    group:'M3 3H15V15H3ZM9 15V21H21V9H15',
    center:'M2 12H22M12 2V22M5 5H19V19H5Z'
  };
  function glyph(key) {
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[key]}"/></svg>`;
  }
  const formats = [
    ['png','PNG'],['webp','WebP'],['svg','SVG'],['ico','Windows · ICO'],['icns','macOS · ICNS'],
    ['xcode','Xcode · Assets.xcassets ZIP'],['masters','1024–4096 px · PNG ZIP'],['portable','portable project · JSON'],
    ['sizes','custom sizes · ZIP'],['web','favicons & web app · ZIP'],['apple','Apple app icons · ZIP'],
    ['android','Android adaptive · ZIP'],['social','social profiles · ZIP'],['icon','Apple .icon · experimental ZIP']
  ];
  const panels = ['layers','canvas','inspector'];
  const materials = {
    flat:{glass:0,shadow:0},
    polished:{glass:21,shine:94,bend:34,blur:9,edge:13,shadow:23},
    frosted:{glass:58,shine:90,bend:53,blur:38,edge:20,shadow:27},
    'clear glass':{glass:83,shine:100,bend:78,blur:6,edge:26,shadow:32}
  };
  for (const [name,depth,dispersion] of [['polished',28,12],['frosted',55,24],['clear glass',78,45]]) {
    Object.assign(materials[name],{depth,dispersion,highlight:'auto'});
  }
  function materialName(l) {
    return Object.keys(materials).find(name=>Object.entries(materials[name]).every(([k,v])=>l[k]===v)) || '';
  }
  const layerActions = [['up','move up'],['down','move down'],['copy','duplicate'],['group','group or ungroup'],['trash','delete']];
  const storeName = 'icon-studio';
  let current, database;
  function draft(write) {
    if (database) return transact(database,write);
    return new Promise((resolve,reject)=>{
      const open = indexedDB.open(storeName,1);
      open.onupgradeneeded = () => open.result.createObjectStore('projects');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        database = open.result;
        database.onversionchange = () => { database.close(); database=null; };
        database.onclose = () => { database=null; };
        resolve(transact(database,write));
      };
    });
  }
  function transact(db,write) {
    return new Promise((resolve,reject)=>{
      const tx = db.transaction('projects',write?'readwrite':'readonly');
      const store = tx.objectStore('projects');
      const request = write ? store.put(write,'draft') : store.get('draft');
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  S.mount = pane => {
    pane.innerHTML = `<section class="is" data-panel="canvas" aria-label="icon studio" tabindex="-1">
      <div class="is-bar">
        <input aria-label="project name" maxlength="64" data-project="name" placeholder="untitled">
        <div class="is-row">
          ${button('new','new')}${button('open','open')}${button('save','save')}
          <span class="is-sep"></span>
          ${button('undo','undo',glyph('undo'))}${button('redo','redo',glyph('redo'))}
        </div>
        <div class="is-row is-exports">
          ${button('preview','preview')}${button('clipboard','copy PNG','copy PNG')}${button('export','export','export ↗')}
        </div>
      </div>
      <div class="is-mobile">${panels.map(t=>button(t,t)).join('')}</div>
      <div class="is-layout">
        <section class="is-layers">
          <h3>layers <span class="is-count"></span>${button('multi','select multiple layers','select multiple')}</h3>
          <div class="is-row is-add">
            ${button('import','import artwork','+ image')}${button('text','add text','+ text')}
            <select aria-label="add shape" class="is-shape"><option value="">shape</option>${options(S.shapes)}</select>
          </div>
          <div class="is-list" aria-label="layer stack"></div>
          <div class="is-row is-actions">${layerActions.map(([key,title])=>button(key,title,glyph(key))).join('')}</div>
          <div class="is-small"><h3>actual size</h3><div>${[16,32,64].map(n=>`<figure><canvas width="${n}" height="${n}"></canvas><figcaption>${n}</figcaption></figure>`).join('')}</div></div>
        </section>
        <section class="is-board">
          <div class="is-row is-controls">
            <select data-project="mask" aria-label="platform mask">${options(S.masks)}</select>
            <select data-project="mode" aria-label="appearance">${options(S.modes)}</select>
            <input type="color" aria-label="appearance tint" data-project="tone" hidden>
            ${button('home','iPhone Home Screen preview','home')}${button('guides','guides')}
            <button type="button" data-action="detail" aria-pressed="false" title="enlarge icon over wallpaper" hidden>detail</button>
            ${button('light','move the pointer to preview lighting','light')}
          </div>
          <div class="is-stage">
            <div class="is-art">
              <canvas aria-label="icon canvas" width="640" height="640" tabindex="0"></canvas>
              <div class="is-guides" hidden></div>
              <div class="is-selection" hidden><i data-handle="turn" title="rotate"></i><i data-handle="size" title="resize"></i></div>
            </div>
            <div class="is-phone" data-wall="dusk" aria-label="iPhone Home Screen preview" hidden></div>
            <div class="is-empty" hidden>drop artwork here<br>or add a shape or text<br>${button('import','import artwork')}${button('demo','load example')}</div>
          </div>
          <div class="is-row is-wall" hidden>
            <label>wallpaper<select aria-label="wallpaper">${options(S.wallpapers,'dusk')}</select></label>
            ${button('wallpaper','choose local wallpaper','+ photo')}
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden class="is-photo">
          </div>
          <div class="is-row is-foot">
            <label><input type="checkbox" checked class="is-snap"> snap</label>
            <label>zoom <input class="is-zoom" type="range" min="30" max="180" value="100"></label>
            ${button('fit','reset zoom','100%')}
          </div>
        </section>
        <section class="is-inspector"><h3>inspector</h3><div class="is-fields"></div></section>
      </div>
      <div class="is-message" role="status"></div>
      <input type="file" hidden multiple class="is-art-file" accept=".png,.webp,.jpeg,.jpg,.svg">
      <input type="file" hidden class="is-project" accept=".json,.zip">
      <input type="file" hidden class="is-folder" webkitdirectory multiple>
      <input type="file" hidden class="is-font" accept=".ttf,.otf,.woff,.woff2">
      <dialog aria-label="studio options"><div class="is-dialog-bar"><strong></strong>${button('close','close','✕')}</div><div class="is-body"></div></dialog>
    </section>`;
    const root = pane.firstElementChild;
    const $ = sel=>root.querySelector(sel);
    const action = name=>$('[data-action="'+name+'"]');
    const assets = new Map(), undo = [], redo = [];
    const art = $('.is-art'), canvas = $('canvas[aria-label]'), stage = $('.is-stage');
    const phone=$('.is-phone'), updatePhone=S.phone(phone), wallpaper=$('.is-wall select');
    let home=false, photoURL;
    const list = $('.is-list'), fields = $('.is-fields'), selection = $('.is-selection');
    const dialog = $('dialog'), body = $('.is-body');
    let p = S.project(true), selected = [p.layers[5]], disposed = false, drag, floating, frame, saveTimer;
    let guides = false, lighting = false, dirty = false, editing, initial = true;
    const active = ()=>selected.at(-1);
    const message = text=>{ $('.is-message').textContent = text; };
    const error = err=> {
      const msg = err.message || 'could not read the selected file';
      message(msg);
      if (dialog.open && $('.is-note')) $('.is-note').textContent = msg;
    };
    const snapshot = () => ({
      project:{...structuredClone({...p,assets:null}),assets:{...p.assets}},
      indices:selected.map(l=>p.layers.indexOf(l))
    });
    function checkpoint() {
      undo.push(snapshot());
      if (undo.length>36) undo.shift();
      redo.length=0;
      editing=null;
    }
    function restore(from,to) {
      if (!from.length) return;
      to.push(snapshot());
      const state = from.pop();
      p = state.project;
      selected = state.indices.map(i=>p.layers[i]).filter(Boolean);
      editing=null;
      refresh();
    }
    function persist() {
      clearTimeout(saveTimer);
      if (!dirty) return;
      dirty=false;
      draft(p).catch(()=>message('local storage unavailable · save a JSON copy'));
    }
    function changed() {
      // The autosaved draft should not retain artwork removed from the document.
      const keep = new Set(p.layers.flatMap(l=>[l.src,l.font]));
      for (const key of Object.keys(p.assets)) if (!keep.has(key)) delete p.assets[key];
      current=p;
      dirty=true;
      clearTimeout(saveTimer);
      saveTimer=setTimeout(persist,200);
      action('undo').disabled=!undo.length;
      action('redo').disabled=!redo.length;
      requestDraw();
    }
    const unlocked = () => selected.length && selected.every(l=>!l.locked);
    function setPanel(tab) {
      root.dataset.panel=tab;
      panels.forEach(t=>action(t).setAttribute('aria-pressed',String(t===tab)));
      resize();
    }
    function resize() {
      const side = Math.min(stage.clientWidth,stage.clientHeight);
      if (!side) return;
      phone.style.transform='scale('+Math.min((stage.clientWidth-18)/354,(stage.clientHeight-16)/724)+')';
      const factor = $('.is-zoom').value/100;
      art.style.width = Math.max(48,(side-58)*factor)+'px';
      action('fit').textContent = Math.round(factor*100)+'%';
    }
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    function outline() {
      const l = active();
      selection.hidden = !l || l.hidden || !unlocked() || lighting || !root.classList.contains('is-picked');
      if (selection.hidden) return;
      const percent = v=>v/10.24+'%';
      Object.assign(selection.style,{width:percent(l.size),left:percent(l.x),top:percent(l.y),
        transform:'translate(-50%,-50%) rotate('+l.rot+'deg)'});
    }
    function requestDraw() {
      if (frame || disposed) return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        if (disposed) return;
        try {
          const n = drag || floating!=null || editing?.type==='range' ? 384 : 640;
          const scene=floating?{...p,...floating}:p;
          const c = S.draw(home?{...scene,mask:'iOS'}:scene,n,assets);
          if (home) updatePhone(p,c);
          const g = canvas.getContext('2d');
          g.clearRect(0,0,640,640);
          g.drawImage(c,0,0,640,640);
          for (const small of root.querySelectorAll('.is-small canvas')) {
            const sg = small.getContext('2d');
            sg.clearRect(0,0,small.width,small.width);
            sg.drawImage(S.scaled(c,small.width),0,0);
          }
          outline();
        } catch (err) { error(err); }
      });
    }
    function stack() {
      const top = list.scrollTop;
      $('.is-count').textContent = p.layers.length;
      list.innerHTML = p.layers.map((l,i)=>`<div class="is-item" data-index="${i}" draggable="true" aria-selected="${selected.includes(l)}">
        <button type="button" class="is-pick" title="${esc(l.name)}"><canvas width="60" height="60"></canvas>
          <span>${esc(l.name || l.type)}${l.group?`<small>${esc(l.group)}</small>`:''}</span>
        </button>
        ${button('hide',l.hidden?'show':'hide',glyph(l.hidden?'hidden':'eye'))}
        ${button('lock',l.locked?'unlock':'lock',glyph(l.locked?'lock':'unlock'))}
      </div>`).reverse().join('');
      for (const row of list.children) {
        const l = p.layers[row.dataset.index];
        row.querySelector('canvas').getContext('2d').drawImage(S.raster(S.resolve(l,p.mode),60,assets,true),0,0);
      }
      list.scrollTop=top;
      for (const [key] of layerActions) action(key).disabled=!unlocked();
      action('group').disabled=!unlocked() || (selected.length<2 && !active()?.group);
      action('group').title = active()?.group ? 'ungroup' : 'group selected layers';
    }
    function typeControls(l,field,menu,range) {
      const fontList = ['sans-serif','serif','monospace','Georgia','Arial','Purno','Nirmala UI','SolaimanLipi'];
      if (l.font.startsWith('asset')) fontList.push([l.font,'custom']);
      const groups = new Map([['standard',fontList]]);
      for (const font of S.fonts.families.values()) {
        if (!groups.has(font.group)) groups.set(font.group,[]);
        groups.get(font.group).push(font.name);
      }
      const picker = Array.from(groups,([group,names]) =>
        `<optgroup label="${esc(group)}">${options(names,l.font)}</optgroup>`).join('');
      const f=S.fonts.families.get(l.font);
      const weights=f?.weights ? menu('weight',f.weights.map(w=>[w,w+' · '+S.fonts.labels[w/100-1].toLowerCase()])) :
        range('weight','weight',f?1000:900,f?.min??100);
      const style=f?.italic?menu('italic',[[false,'upright'],[true,'italic']],'style'):'';
      return field('text','text','text','maxlength="128"')+
        `<label>font<select data-field="font">${picker}</select></label>`+weights+style+
        button('font','load font')+(f?'<small class="is-library-font">library font · referenced by name</small>':'');
    }
    let requestedFonts='';
    function syncFonts() {
      const request=p.layers.filter(l=>!l.hidden).map(l=>S.fonts.face(l)?.file).filter(Boolean).join('|');
      if (request===requestedFonts) return;
      requestedFonts=request;
      if (!request) return;
      message('loading library fonts…');
      S.fonts.ready(p).then(()=>{
        if (disposed || request!==requestedFonts) return;
        stack();
        requestDraw();
        message('library fonts ready · projects store font names');
      }).catch(err=>{
        if (!disposed && request===requestedFonts) error(err);
      });
    }
    const materialKeys=['glass','shine','bend','blur','edge','depth','dispersion','highlight','shadow'];
    const driver=()=>S.materialLayer(p,active());
    function gradientCSS(l) {
      return 'linear-gradient(to right,'+S.gradientStops(l).map(s=>s.color+' '+s.at+'%').join(',')+')';
    }
    function gradientFields(l) {
      if (!['linear','radial'].includes(l.fill)) return '';
      return `<div class="is-gradient" style="background:${gradientCSS(l)}"></div>
        ${l.colors.map(({at,color},i)=>`<div class="is-row is-stop">
          <input type="color" aria-label="stop ${i+1} colour" data-stop="${i}" value="${color}">
          <input type="range" aria-label="stop ${i+1} position" data-stop="${i}" min="1" max="99" value="${at}">
          <output>${at}%</output>${button('remove-stop','remove stop '+(i+1),'−')}</div>`).join('')}
        ${l.colors.length<6?button('add-stop','add colour stop','+ colour stop'):''}`;
    }
    function editStops() {
      const layer=active(), target=layer.variants[p.mode] || layer;
      target.colors ??= structuredClone(layer.colors);
      return target.colors;
    }
    function addStop() {
      const stops=S.gradientStops(S.resolve(active(),p.mode));
      let left,right,gap=0;
      for (let i=1;i<stops.length;i++) {
        const diff=stops[i].at-stops[i-1].at;
        if (diff>gap) { gap=diff;left=stops[i-1];right=stops[i]; }
      }
      const at=Math.round((left.at+right.at)/2);
      const color='#'+[1,3,5].map(i=>{
        const value=s=>parseInt(s.color.slice(i,i+2),16);
        return Math.round(value(left)+(value(right)-value(left))*(at-left.at)/gap).toString(16).padStart(2,'0');
      }).join('');
      editStops().push({at,color});
    }
    function inspector() {
      const l = active() && {...S.resolve(active(),p.mode)}, top = fields.scrollTop;
      const owner = l && S.resolve(driver(),p.mode);
      if (l?.combined) for (const key of materialKeys) l[key]=owner[key];
      const groupLocked=l?.group && p.layers.some(v=>v.group===l.group && v.locked);
      const field = (k,label=k,type='text',attrs='') =>
        `<label>${label}<input type="${type}" data-field="${k}" value="${esc(l[k])}" ${attrs}></label>`;
      const menu = (k,choices,label=k) => `<label>${label}<select data-field="${k}">${options(choices,l[k])}</select></label>`;
      const range = (k,label=k,max=100,min=0) => `<label class="is-range">${label}<input data-field="${k}" type="range" min="${min}" max="${max}" value="${l[k]}"><output>${l[k]}</output></label>`;
      const number = (k,min,max) => field(k,k,'number',`min="${min}" max="${max}"`);
      const swatch = k => field(k,k==='a'?'fill':k==='b'?'end':'remove','color');
      const light = '<h4>scene lighting</h4>'+['light','elevation'].map(k=>
        `<label class="is-range">${k==='light'?'angle':k}<input data-project="${k}" type="range" min="0" max="${k==='light'?360:90}" value="${p[k]}"><output>${p[k]}°</output></label>`).join('');
      if (!l) { fields.innerHTML='<p>select or add a layer to edit it.</p>'+light; return; }
      fields.innerHTML = `${l.locked?button('unlock','unlock layer'):''}
        <fieldset ${l.locked?'disabled':''}>
        ${field('name','layer','text','maxlength="80"')}
        ${l.group?`<label>group glass<select class="is-combine" ${groupLocked?'disabled':''}>${options(['individual','combined'],l.combined?'combined':'individual')}</select></label>`:''}
        ${l.combined?`<small>material shared via ${esc(owner.name)} · ${owner.variants[p.mode]?p.mode:'all appearances'}</small>`:''}
        <label>material<select class="is-material" ${l.combined && groupLocked?'disabled':''}>
          <option value="" selected disabled>custom</option>${options(Object.keys(materials),materialName(l))}
        </select></label>
        ${l.type==='text' ? typeControls(l,field,menu,range):''}
        ${l.type==='image' ? `<div class="is-row">${swatch('keyColor')}${button('palette','extract palette','palette')}</div><div class="is-palette"></div>${range('key','tolerance')}` : ''}
        <h4>transform</h4>
        <div class="is-position">${number('x',-2048,3072)}${number('y',-2048,3072)}${button('center','center layer',glyph('center'))}</div>
        ${range('size','size',2048,8)}${range('rot','rotate',360,-360)}
        ${l.type==='tile'?range('radius','corners',50):l.type==='pill'?range('radius','width',50,1):''}
        <h4>appearance</h4>
        ${p.mode==='default'?'':button('variant',(l.variants[p.mode]?'reset ':'customize ')+p.mode+' appearance')}
        ${menu('fill',[...(l.type==='image'?['original']:[]),'solid','linear','radial'],'style')}
        ${l.fill!=='original'?`<div class="is-row">${swatch('a')}${l.fill!=='solid'?swatch('b'):''}</div>`:''}
        ${gradientFields(l)}
        ${l.fill==='linear'?range('angle','angle',360):''}
        ${menu('blend',S.blends.map(v=>v==='source-over'?[v,'normal']:v))}
        ${range('opacity')}
        <fieldset ${l.combined && groupLocked?'disabled':''}>
        ${range('shadow')}
        <h4>glass</h4>
        ${range('glass','translucency')}
        ${l.glass?range('shine','specular')+menu('highlight',['auto','inner','outer'],'highlight')+
          range('depth')+range('bend','refraction')+range('dispersion')+range('blur')+range('edge','bevel',80,1):''}
        </fieldset></fieldset>${light}`;
      fields.scrollTop=top;
    }
    function refresh(save=true) {
      syncFonts();
      stack();
      inspector();
      for (const el of root.querySelectorAll('[data-project]')) {
        const k=el.dataset.project;
        if (k==='tone') {
          el.hidden=!/^(clear|tinted)/.test(p.mode);
          el.value=p.tones[p.mode] || p.tint;
        } else el.value=p[k];
      }
      $('.is-empty').hidden=home || !!p.layers.length;
      if (guides) $('.is-guides').innerHTML=S.grid(p.mask);
      if (save) { changed(); persist(); }
      else requestDraw();
      outline();
    }
    function pick(l,multi=false) {
      const group = l?.group ? p.layers.filter(item=>item.group===l.group && item!==l).concat(l) : l?[l]:[];
      if (!multi) selected=group;
      else selected=selected.includes(l)?selected.filter(item=>!group.includes(item)):[...selected,...group];
      root.classList.toggle('is-picked',!!l);
      editing=null;
      refresh(false);
      message(selected.length>1 ? selected.length+' layers · drag to move together' :
        l?.locked ? 'unlock this layer to edit' : 'drag to move · use handles to resize and rotate');
    }
    function add(l) {
      if (p.layers.length>=64) throw Error('up to 64 layers');
      p.layers.push(l);
      selected=[l];
      root.classList.add('is-picked');
      refresh();
      list.scrollTop=fields.scrollTop=0;
      setPanel(l.type==='text'?'inspector':'canvas');
      if (l.type==='text') $('[data-field="text"]').select();
    }
    function replace(next) {
      checkpoint();
      p=next;
      selected=p.layers.slice(-1);
      root.classList.remove('is-picked');
      refresh();
      setPanel('canvas');
      dialog.close();
    }
    function openDialog(title,html) {
      $('.is-dialog-bar strong').textContent=title;
      body.innerHTML=html;
      if (!dialog.open) dialog.showModal();
    }
    const projectFile = file=>file.name==='icon.json'||/\.(json|zip)$/i.test(file.name);
    async function importFiles(files) {
      if (!files.length) return;
      message('reading files…');
      if (files.some(projectFile)) {
        const next=await S.open(files);
        // Keep an opened project's asset IDs independent of the undo stack.
        const keys = new Map(Object.keys(next.assets).map(k=>[k,S.id()]));
        next.assets = Object.fromEntries([...keys].map(([key,fresh])=>[fresh,next.assets[key]]));
        for (const l of next.layers) {
          if (keys.has(l.src)) l.src=keys.get(l.src);
          if (keys.has(l.font)) l.font=keys.get(l.font);
        }
        await S.prepare(next,assets);
        if (disposed) return;
        replace(next);
        message(files.length>1 || /\.zip$/i.test(files[0].name)?'experimental import · check layer effects and positions':'project opened');
        return;
      }
      if (files.reduce((sum,file)=>sum+file.size,0)>32*1024*1024) throw Error('import exceeds 32 MB');
      const next=snapshot().project;
      let added=0;
      for (const file of files) {
        const key=S.id(), data=await S.source(file);
        next.assets[key]=data;
        if (data.startsWith('data:font')) {
          if (active()?.type!=='text' || active().locked) throw Error('select an unlocked text layer first');
          const l=next.layers[p.layers.indexOf(active())];
          l.font=key;
          S.fonts.adjust(l);
        } else {
          if (next.layers.length>=64) throw Error('up to 64 layers');
          next.layers.push(S.layer('image',file.name,{src:key,fill:'original',size:800}));
          added++;
        }
      }
      await S.prepare(next,assets);
      if (disposed) return;
      const index = p.layers.indexOf(active());
      checkpoint();
      p=next;
      selected=added?p.layers.slice(-added):[p.layers[index]];
      root.classList.add('is-picked');
      refresh();
      if (added) setPanel('canvas');
      list.scrollTop=fields.scrollTop=0;
      message(added?'imported '+added+' image(s)':'custom font loaded');
    }

    function exportInfo() {
      const format=$('.is-format').value;
      $('.is-px').hidden=!['png','svg','webp'].includes(format);
      $('.is-sizes').hidden=format!=='sizes';
      const hint = {
        xcode:'iOS, iPadOS, watchOS and macOS · unmasked default, grayscale tint and separate dark foreground when available',
        masters:'one high-resolution render · three PNGs at 1024, 2048 and 4096 px with the selected mask and appearance',
        portable:'reopen with open · embedded artwork and imported fonts. library and system text become recolourable images. save keeps text editable.',
        svg:S.vectorOK(p)?'vector shapes and text with embedded image layers':'flattened PNG inside SVG to preserve materials, masks and effects',
        icon:'experimental · unzip the .icon folder. simple fills and positions stay editable. use save to keep the original project.',
        android:'the bottom visible layer becomes the background. the remaining layers become the foreground.',
        apple:'unmasked iOS and watchOS PNG sets plus a macOS ICNS file',
        web:'ICO, SVG, PNGs, web manifest and HTML links. keep important artwork inside the safe zone.',
        social:'180, 320, 400, 800 and 1080 px',
        ico:'16, 32, 48, 64, 128 and 256 px',
        icns:'16 to 1024 px'
      };
      $('.is-note').textContent = hint[format] || 'current mask and appearance · transparent areas preserved';
      const size=Number($('.is-px input').value);
      const resolution=format==='masters'?4096:$('.is-px').hidden?1024:size;
      const {errors,warnings}=S.validate(p,assets,format,resolution);
      if (!$('.is-px').hidden && (!Number.isInteger(size) || size<1 || size>4096)) errors.push('choose a size from 1 to 4096 px');
      const status=$('.is-check');
      status.textContent=[...errors,...warnings].join(' · ') || 'artwork checks passed';
      status.classList.toggle('is-invalid',!!errors.length);
      action('download').disabled=!!errors.length;
    }
    function palette() {
      const c=S.raster({...active(),fill:'original',key:0},96,assets,true);
      const d=c.getContext('2d').getImageData(0,0,96,96).data, map=new Map();
      for (let i=0;i<d.length;i+=4) {
        if (d[i+3]<128) continue;
        const key=[d[i]>>4,d[i+1]>>4,d[i+2]>>4].join();
        if (!map.has(key)) map.set(key,{count:0,color:'#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('')});
        map.get(key).count++;
      }
      $('.is-palette').innerHTML=Array.from(map.values()).sort((a,b)=>b.count-a.count).slice(0,7)
        .map(({color})=>`<button data-color="${color}" style="background:${color}" title="remove ${color}" aria-label="remove ${color}"></button>`).join('');
      message('pick a background colour and adjust tolerance');
    }
    function showWallpaper() {
      phone.dataset.wall=wallpaper.value;
      phone.style.backgroundImage=wallpaper.value==='photo'?'url("'+photoURL+'")':'';
    }
    function previews() {
      openDialog('preview',`<div class="is-preview"></div>`);
      const grid=$('.is-preview');
      for (const [key,names] of [['mask',S.masks],['mode',S.modes]]) {
        for (const name of names) {
          const el=document.createElement('button');
          el.append(S.draw({...p,[key]:name},144,assets),name);
          el.onclick=()=>{checkpoint();p[key]=name;refresh();dialog.close();};
          grid.append(el);
        }
      }
    }
    function rearrange(target) {
      if (!unlocked()) return;
      const group=p.layers.filter(l=>selected.includes(l));
      const rest=p.layers.filter(l=>!selected.includes(l));
      const index=Math.max(0,Math.min(rest.length,target));
      checkpoint();
      rest.splice(index,0,...group);
      p.layers=rest;
      refresh();
    }
    function handleLayer(cmd,l) {
      if (cmd==='lock' || cmd==='hide' || cmd==='unlock') {
        checkpoint();
        if (cmd==='hide') l.hidden=!l.hidden;
        else l.locked=!l.locked;
        refresh();
        return;
      }
      if (!unlocked()) return;
      const first=p.layers.findIndex(item=>selected.includes(item));
      if (cmd==='up' || cmd==='down') return rearrange(first+(cmd==='up'?1:-1));
      if (cmd==='copy' && p.layers.length+selected.length>64) throw Error('up to 64 layers');
      checkpoint();
      if (cmd==='group') {
        const name=l.group?'':'group '+(1+Math.max(0,...p.layers.map(item=>parseInt(item.group.split(' ')[1])||0)));
        for (const item of selected) {item.group=name;item.combined=false;}
        if (!name) selected=[l];
      }
      if (cmd==='center') {
        const dx=512-l.x,dy=512-l.y;
        for (const item of selected) { item.x+=dx; item.y+=dy; }
      }
      if (cmd==='trash') {
        p.layers=p.layers.filter(item=>!selected.includes(item));
        selected=p.layers.slice(-1);
      }
      if (cmd==='copy') {
        selected=p.layers.filter(item=>selected.includes(item)).map(item=>({...structuredClone(item),group:'',combined:false,name:item.name+' copy',x:item.x+24,y:item.y+24}));
        p.layers.push(...selected);
      }
      refresh();
    }
    async function run(cmd,el) {
      if (cmd==='close') return dialog.close();
      if (cmd==='multi') {
        el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed')!=='true'));
        return;
      }
      if (cmd==='add-stop' || cmd==='remove-stop') {
        checkpoint();
        if (cmd==='add-stop') addStop();
        else editStops().splice(Number(el.parentElement.querySelector('[data-stop]').dataset.stop),1);
        return refresh();
      }
      if (cmd==='variant') {
        checkpoint();
        const variants=active().variants;
        if (variants[p.mode]) delete variants[p.mode];
        else variants[p.mode]={};
        refresh();
        return message(variants[p.mode] ? 'appearance edits now apply to '+p.mode+' only' : 'using shared appearance');
      }
      if (panels.includes(cmd)) return setPanel(cmd);
      if (cmd==='new') {
        openDialog('new project',`<div class="is-preview is-examples"></div><div class="is-row">${button('blank','start blank')}${button('close','cancel')}</div>`);
        for (const name of S.examples) {
          const item=document.createElement('button');
          item.type='button';
          item.append(S.scaled(S.draw(S.example(name),384,assets),180),name);
          item.onclick=()=>replace(S.example(name));
          $('.is-examples').append(item);
        }
        return;
      }
      if (cmd==='blank' || cmd==='demo') return replace(S.project(cmd==='demo'));
      if (cmd==='open') return openDialog('open project',`<p>open an editable JSON project or a zipped Apple .icon folder. Apple import is experimental.</p><div class="is-row">${button('file','JSON or ZIP')}${button('folder','.icon folder')}</div><p class="is-note"></p>`);
      if (cmd==='file') return $('.is-project').click();
      if (cmd==='folder') return $('.is-folder').click();
      if (cmd==='import') return $('.is-art-file').click();
      if (cmd==='font') return $('.is-font').click();
      if (cmd==='palette') return palette();
      if (cmd==='save') {
        download(JSON.stringify(S.normalize(p)),(p.name || 'icon')+'.studio.json','application/json');
        return message('project saved · library fonts are referenced by name');
      }
      if (cmd==='undo') return restore(undo,redo);
      if (cmd==='redo') return restore(redo,undo);
      if (cmd==='text') { checkpoint();return add(S.layer('text','text',{fill:'solid',a:'#ffffff'})); }
      if (cmd==='preview') { await S.fonts.ready(p); if (!disposed) previews(); return; }
      if (cmd==='fit') { $('.is-zoom').value=100;return resize(); }
      if (cmd==='wallpaper') return $('.is-photo').click();
      if (cmd==='detail') {
        const detail=$('.is-detail');
        detail.hidden=!detail.hidden;
        el.setAttribute('aria-pressed',String(!detail.hidden));
        return requestDraw();
      }
      if (cmd==='home') {
        home=!home;
        el.setAttribute('aria-pressed',String(home));
        phone.hidden=$('.is-wall').hidden=!home;
        art.hidden=$('.is-foot').hidden=home;
        $('.is-empty').hidden=home || !!p.layers.length;
        action('guides').hidden=home;
        action('detail').hidden=!home;
        $('[data-project=mask]').hidden=home;
        floating=undefined;
        resize();
        message(home?'iOS preview · top left icon · detail enlarges it over the wallpaper':'drag to move · shift-click for multi-select');
        return requestDraw();
      }
      if (cmd==='guides') {
        $('.is-guides').innerHTML=S.grid(p.mask);
        guides=!guides;
        $('.is-guides').hidden=!guides;
        el.setAttribute('aria-pressed',String(guides));
        message(guides?'construction grid · dashed line suggests a safe area':'guides hidden');
        return;
      }
      if (cmd==='light') {
        lighting=!lighting;
        el.setAttribute('aria-pressed',String(lighting));
        floating=undefined;
        message(lighting?'move to aim · centre for overhead light · click to set':'drag to move · shift-click for multi-select');
        return requestDraw();
      }
      if (cmd==='clipboard') {
        if (!navigator.clipboard?.write || !window.ClipboardItem) throw Error('clipboard unavailable · export PNG instead');
        message('copying PNG…');
        const image=S.fonts.ready(p).then(()=>S.toBlob(S.draw(p,1024,assets)));
        await navigator.clipboard.write([new ClipboardItem({'image/png':image})]);
        return message('copied 1024 px PNG');
      }
      if (cmd==='export') {
        await S.fonts.ready(p);
        if (disposed) return;
        openDialog('export icon',`<label>format<select class="is-format">${options(formats,'png')}</select></label>
          <label class="is-px">size in px<input type="number" min="1" max="4096" value="1024"></label>
          <label class="is-sizes">sizes<input value="16, 32, 64, 128, 256, 512, 1024"></label>
          <p class="is-note" role="status"></p><p class="is-check" role="status"></p>${button('download','download')}`);
        return exportInfo();
      }
      if (cmd==='download') {
        el.disabled=true;
        $('.is-format').disabled=true;
        $('.is-px input').disabled=true;
        const note=$('.is-note');
        note.textContent='rendering…';
        try {
          const out=await S.output(p,assets,$('.is-format').value,Number($('.is-px input').value),$('.is-sizes input').value,t=>note.textContent=t);
          if (!disposed && dialog.open && note.isConnected) {
            download(out.data,out.name,out.type);
            message('exported '+out.name);
            dialog.close();
          }
        } finally {
          el.disabled=false;
          if (el.isConnected) {
            $('.is-format').disabled=false;
            $('.is-px input').disabled=false;
          }
        }
        return;
      }
      const row=el.closest('.is-item');
      handleLayer(cmd,row?p.layers[row.dataset.index]:active());
    }

    root.onclick=e=>{
      const el=e.target.closest('button');
      if (!el || initial) return;
      if (el.dataset.action) run(el.dataset.action,el).catch(error);
      if (el.classList.contains('is-pick')) pick(p.layers[el.parentNode.dataset.index],e.shiftKey||e.ctrlKey||e.metaKey||action('multi').getAttribute('aria-pressed')==='true');
      if (el.dataset.color && active()) {
        checkpoint();
        active().keyColor=el.dataset.color;
        active().key ||= 8;
        refresh();
      }
    };
    root.oninput=e=>{
      const el=e.target, {project,field}=el.dataset;
      if (el.matches('.is-px input')) return exportInfo();
      if (el.matches('.is-zoom')) return resize();
      if (initial) return;
      if (el.hasAttribute('data-stop')) {
        if (editing!==el) {checkpoint();editing=el;}
        const stop=editStops()[el.dataset.stop];
        if (el.type==='color') stop.color=el.value;
        else {
          stop.at=Number(el.value);
          el.nextElementSibling.value=el.value+'%';
        }
        $('.is-gradient').style.background=gradientCSS(S.resolve(active(),p.mode));
        return changed();
      }
      if (!project && !field) return;
      if (editing!==el) {checkpoint();editing=el;}
      const k=project||field;
      const target=materialKeys.includes(field)?driver():active();
      const override=field && S.properties.includes(field) && target.variants[p.mode];
      const obj=project?p:override||target;
      if (k==='tone') p.tones[p.mode]=el.value;
      else if (k==='italic') obj.italic=el.value==='true';
      else if (k==='weight' && el.tagName==='SELECT') obj.weight=Number(el.value);
      else if (typeof (project?p:active())[k]==='number') {
        if (el.value==='') return;
        obj[k]=Math.min(Number(el.max),Math.max(Number(el.min),Math.round(Number(el.value))));
      } else obj[k]=el.value;
      const out=el.parentNode.querySelector('output');
      if (out) out.textContent=obj[k]+(['light','elevation'].includes(project)?'°':'');
      if (field && field in materials.polished) $('.is-material').value=materialName(S.resolve(driver(),p.mode));
      if (['a','b'].includes(field) && $('.is-gradient')) $('.is-gradient').style.background=gradientCSS(S.resolve(active(),p.mode));
      if (field==='x'||field==='y'||field==='rot'||field==='size') root.classList.add('is-picked');
      if (k==='font') S.fonts.adjust(obj);
      if (['font','weight','italic'].includes(k)) syncFonts();
      if ((k==='text'||k==='font') && !S.fonts.families.has(obj.font)) {
        document.fonts.load(obj.weight+' 512px "'+obj.font+'"',obj.text).then(requestDraw).catch(error);
      }
      changed();
    };
    root.onchange=e=>{
      const el=e.target;
      if (initial) return;
      editing=null;
      if (el===wallpaper) return showWallpaper();
      if (el.matches('.is-photo')) {
        const file=el.files[0];
        el.value='';
        if (!file) return;
        if (!['image/jpeg','image/png','image/webp'].includes(file.type)) return error(Error('choose PNG, JPEG or WebP'));
        const url=URL.createObjectURL(file), img=new Image();
        img.src=url;
        img.decode().then(()=>{
          if (disposed) return URL.revokeObjectURL(url);
          if (photoURL) URL.revokeObjectURL(photoURL);
          else wallpaper.add(new Option('my photo','photo'));
          photoURL=url;
          wallpaper.value='photo';
          showWallpaper();
        }).catch(()=>{URL.revokeObjectURL(url); error(Error('could not read wallpaper'));});
        return;
      }
      if (el.type==='file') {
        const files=Array.from(el.files);
        el.value='';
        importFiles(files).catch(error);
      } else if (el.matches('.is-format')) exportInfo();
      else if (el.matches('[data-stop]')) {persist();stack();requestDraw();}
      else if (el.matches('.is-combine')) {
        checkpoint();
        for (const l of p.layers) if (l.group===active().group) l.combined=el.value==='combined';
        refresh();
        message(active().combined?'one glass surface at the front of the group':'each layer has its own glass');
      } else if (el.matches('.is-material')) {
        const l=driver();
        if (!l || l.locked || !el.value) return;
        checkpoint();
        Object.assign(l.variants[p.mode] || l,materials[el.value]);
        refresh();
      } else if (el.matches('.is-shape') && el.value) {
        try {checkpoint();add(S.layer(el.value,el.value));} catch (err) {error(err);}
        el.value='';
      } else if (el.dataset.field || el.dataset.project) {
        persist();
        if (el.type==='number') el.value=active()[el.dataset.field];
        if (el.dataset.project==='mode') {
          message(p.mode==='default'?'editing shared appearance':p.mode+' · customize a layer in the inspector');
          refresh(false);
        } else if (el.dataset.project==='mask') $('.is-guides').innerHTML=S.grid(p.mask);
        else if (['glass','fill','font'].includes(el.dataset.field)) refresh(false);
        else {stack();requestDraw();}
      }
    };
    let moveIndex = -1;
    list.ondragstart=e=>{
      moveIndex=Number(e.target.closest('.is-item').dataset.index);
      e.dataTransfer.setData('text/plain',String(moveIndex));
      e.dataTransfer.effectAllowed='move';
    };
    root.ondragover=e=>{
      e.preventDefault();
      if (e.dataTransfer.types.includes('Files')) root.classList.add('is-drag');
    };
    root.ondragleave=e=>{if (!root.contains(e.relatedTarget)) root.classList.remove('is-drag');};
    root.ondrop=e=>{
      e.preventDefault();
      root.classList.remove('is-drag');
      if (e.dataTransfer.files.length) return importFiles(Array.from(e.dataTransfer.files)).catch(error);
      const item=e.target.closest('.is-item');
      if (item && moveIndex>=0) {
        const to=Number(item.dataset.index);
        pick(p.layers[moveIndex]);
        rearrange(to);
      }
      moveIndex=-1;
    };
    list.ondragend=()=>{moveIndex=-1;};
    function point(e) {
      const r=canvas.getBoundingClientRect();
      return {x:(e.clientX-r.left)*1024/r.width,y:(e.clientY-r.top)*1024/r.height};
    }
    const angle=(pt,l)=>Math.atan2(pt.y-l.y,pt.x-l.x)*180/Math.PI;
    const distance=(pt,l)=>Math.hypot(pt.x-l.x,pt.y-l.y);
    function hit(pt) {
      for (let i=p.layers.length-1;i>=0;i--) {
        const l=p.layers[i];
        if (l.hidden||l.locked||!S.resolve(l,p.mode).opacity) continue;
        if (S.raster(l,192,assets).getContext('2d').getImageData(pt.x*192/1024,pt.y*192/1024,1,1).data[3]>5) return l;
      }
    }
    // Distance from the centre controls elevation, angle controls azimuth.
    function aim(e) {
      const r=(home?phone:art).getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      floating={
        light:Math.round((Math.atan2(y,x)*180/Math.PI+360)%360),
        elevation:Math.round(90*Math.max(0,1-2*Math.hypot(x,y)))
      };
      message('light '+floating.light+'° · elevation '+floating.elevation+'° · click to set');
      requestDraw();
    }
    function setLight(e) {
      if (!lighting) return;
      aim(e);
      checkpoint();
      Object.assign(p,floating);
      action('light').click();
      refresh();
    }
    phone.onpointermove=e=>{if (lighting) aim(e);};
    phone.onclick=art.onclick=setLight;
    art.onpointerdown=e=>{
      if (e.button!==0 || initial) return;
      const start=point(e);
      if (lighting) return aim(e);
      const handle=e.target.dataset.handle;
      const l=handle?active():hit(start);
      const multi=e.shiftKey||e.ctrlKey||e.metaKey;
      if (!handle && (multi || !selected.includes(l))) pick(l,multi);
      if (!l || multi || !unlocked()) return;
      root.classList.add('is-picked');
      outline();
      art.setPointerCapture(e.pointerId);
      drag={start,handle,l,original:selected.map(item=>({...item})),moved:false};
    };
    art.onpointermove=e=>{
      const pt=point(e);
      if (lighting) return aim(e);
      if (!drag) return;
      const {start,handle,l,original}=drag;
      if (!drag.moved && distance(pt,start)<2) return;
      if (!drag.moved) {checkpoint();drag.moved=true;}
      const snap=$('.is-snap').checked && !e.altKey;
      if (handle==='turn') {
        const rot=original.at(-1).rot+angle(pt,l)-angle(start,l);
        l.rot=Math.round(rot/(snap?15:1))*(snap?15:1)%360;
      } else if (handle==='size') {
        l.size=Math.max(8,Math.min(2048,Math.round(original.at(-1).size*distance(pt,l)/Math.max(1,distance(start,l)))));
      } else {
        for (const axis of ['x','y']) {
          let delta=Math.round(pt[axis]-start[axis]);
          const target=original.at(-1)[axis]+delta;
          if (snap) {
            const inset=p.mask==='macOS'?85:0;
            const step=(1024-2*inset)/8;
            const mark=guides ? inset+Math.max(1,Math.min(7,Math.round((target-inset)/step)))*step : 512;
            if (Math.abs(target-mark)<12) delta+=Math.round(mark)-target;
          }
          selected.forEach((item,i)=>item[axis]=Math.max(-2048,Math.min(3072,original[i][axis]+delta)));
        }
      }
      for (const k of ['x','y','size','rot']) {
        const input=$('[data-field="'+k+'"]');
        input.value=active()[k];
        const out=input.nextElementSibling;
        if (out) out.textContent=active()[k];
      }
      outline();
      requestDraw();
    };
    art.onlostpointercapture=()=>{
      if (!drag) return;
      const moved=drag.moved;
      drag=null;
      if (moved) refresh();
    };
    phone.onpointerleave=art.onpointerleave=()=>{
      if (!floating) return;
      floating=undefined;
      if (lighting) message('move to aim · centre for overhead light · click to set');
      requestDraw();
    };
    root.onkeydown=e=>{
      if (dialog.open) { e.stopPropagation();return; }
      if (e.target.matches('input,select,textarea')) return;
      if ((e.ctrlKey||e.metaKey) && ['z','y','s'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        action(e.key==='s'?'save':e.shiftKey||e.key==='y'?'redo':'undo').click();
      } else if (unlocked() && (e.key==='Delete'||e.key==='Backspace')) {
        e.preventDefault();
        action('trash').click();
      } else if (unlocked() && e.key.startsWith('Arrow')) {
        e.preventDefault();
        checkpoint();
        const amount=(e.shiftKey?10:1)*(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);
        const axis=['ArrowLeft','ArrowRight'].includes(e.key)?'x':'y';
        selected.forEach(l=>l[axis]+=amount);
        refresh();
      }
    };
    async function init() {
      root.inert=true;
      message('opening studio…');
      try {
        const data=current || await draft();
        if (data) {
          const next=S.normalize(data);
          await S.prepare(next,assets);
          p=next;
          selected=p.layers.slice(-1);
        }
        message('drag to move · select multiple to group · local autosave');
      } catch (err) { message('could not load a local draft · save a JSON copy'); }
      if (disposed) return;
      root.inert=false;
      initial=false;
      action('undo').disabled=action('redo').disabled=true;
      refresh(false);
      setPanel('canvas');
      root.focus({preventScroll:true});
    }
    init().catch(error);
    const onHide=()=>{if (document.hidden) persist();};
    document.addEventListener('visibilitychange',onHide);
    window.addEventListener('pagehide',persist);
    return {dispose() {
      disposed=true;
      if (dirty) persist();
      window.removeEventListener('pagehide',persist);
      document.removeEventListener('visibilitychange',onHide);
      cancelAnimationFrame(frame);
      observer.disconnect();
      if (photoURL) URL.revokeObjectURL(photoURL);
      dialog.close();
      for (const asset of assets.values()) if (asset instanceof FontFace) document.fonts.delete(asset);
      root.remove();
    }};
  };
})();
