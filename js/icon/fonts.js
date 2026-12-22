// Load the selected WOFF2 face on demand. Installed faces are an offline fallback.
(() => {
  'use strict';
  const families = new Map();
  const loaded = new Map();
  const labels = ['Ultralight','Thin','Light','Regular','Medium','Semibold','Bold','Heavy','Black'];
  const all = labels.map((_,i)=>(i+1)*100);
  function register(name,group,stem,weights,italic=false,min=1) {
    families.set(name,{name,group,stem,weights,italic,min});
  }
  for (const family of ['SF Pro','SF Compact']) {
    const stem = family.replace(' ','-');
    register(family,family,stem,null,true);
    register(family+' Display',family,stem+'-Display',all,family==='SF Pro');
    register(family+' Text',family,stem+'-Text',all,true);
    register(family+' Rounded',family,stem+'-Rounded',all);
  }
  register('SF Mono','SF Mono','SF-Mono',all.slice(2,8),true);
  for (const script of ['Arabic','Armenian','Georgian','Hebrew']) {
    for (const suffix of ['',' Rounded']) {
      const name='SF '+script+suffix;
      register(name,'SF scripts',name.replaceAll(' ','-'),null);
    }
  }
  register('New York','New York','NewYork',null,true,400);
  for (const size of ['Small','Medium','Large','Extra Large']) {
    register('New York '+size,'New York','NewYork'+size.replace(' ',''),all.slice(3),true);
  }
  register('Kohinoor Bangla','Kohinoor','KohinoorBangla',all.slice(2,7));

  function adjust(layer) {
    const family = families.get(layer.font);
    if (!family) {
      layer.italic=false;
      layer.weight=Math.max(100,Math.min(900,layer.weight));
      return;
    }
    layer.italic=!!(family.italic && layer.italic);
    const {weights,min}=family;
    layer.weight=weights ? weights.reduce((a,b)=>Math.abs(b-layer.weight)<Math.abs(a-layer.weight)?b:a)
      : Math.max(min,Math.min(1000,layer.weight));
  }
  function face(layer) {
    const f=families.get(layer.font);
    if (!f || layer.type!=='text') return null;
    const suffix=layer.italic?'Italic':'';
    const weight=f.weights ? labels[layer.weight/100-1] : 'Regular';
    const style=f.weights ? '-'+weight : layer.italic && f.stem!=='NewYork'?'-':'';
    const file=f.stem+style+suffix+'.woff2';
    const psWeight=!f.weights && f.name==='SF Compact'?'Black':weight;
    // This file is named RegularItalic, but the installed face omits Regular.
    const ps=file==='SF-Compact-Text-RegularItalic.woff2'?'SFCompactText-Italic':
      f.name.replaceAll(' ','')+'-'+psWeight+suffix;
    return {file,ps,name:f.name,style:layer.italic?'italic':'normal',
      weight:f.weights ? String(layer.weight) : f.min+' 1000'};
  }
  function load(layer) {
    const spec=face(layer);
    if (!spec) return Promise.resolve();
    if (!loaded.has(spec.file)) {
      const url=TextEngine.assetURL('font/icon-studio/'+spec.file);
      const source='url("'+url+'") format("woff2"), local("'+spec.ps+'")';
      const font=new FontFace(spec.name,source,{weight:spec.weight,style:spec.style});
      const promise=font.load().then(()=>{
        document.fonts.add(font);
        return font;
      }).catch(()=>{
        loaded.delete(spec.file);
        throw Error(spec.name+' unavailable · check the connection or choose another font');
      });
      loaded.set(spec.file,promise);
    }
    return loaded.get(spec.file);
  }
  function ready(p) {
    return Promise.all(p.layers.filter(l=>!l.hidden && l.type==='text' && families.has(l.font)).map(load));
  }
  window.IconStudio.fonts={families,labels,adjust,face,load,ready};
})();
