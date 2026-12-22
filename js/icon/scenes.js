// Editable compositions and preview-only artwork. No network resources.
(() => {
  'use strict';
  const S=window.IconStudio, L=S.layer;
  const base=(a,b,colors=[])=>L('tile','background',{size:1024,radius:0,a,b,colors,locked:true});
  function example(name) {
    const p=S.project();
    p.name=name;
    switch (name) {
      case 'rsh':
        p.light=248;
        p.layers=[
          base('#084235','#01080e',[{at:64,color:'#021315'}]),
          L('terminalMark','lettering',{x:435,y:502,size:646,a:'#7affc4',b:'#00e968',
            colors:[{at:49,color:'#00ff79'}],glass:13,depth:64,edge:12,shadow:42,shine:98,blur:6,
            variants:{dark:{a:'#66ffcb',b:'#06ff73'},tinted:{a:'#ffffff',b:'#baffef',colors:[]}}}),
          L('cursor','cursor',{x:780,y:715,size:255,a:'#b0ffdc',b:'#00ee76',glass:16,edge:10,depth:65,shadow:44})
        ];
        break;
      case 'pratna': {
        p.light=261;
        p.elevation=21;
        const field=base('#620909','#260000');
        field.variants={dark:{a:'#323232',b:'#0b0b0c'},clear:{a:'#f7f7f7',b:'#aaaeb3'},
          'clear dark':{a:'#87898b',b:'#46464a'}};
        p.layers=[field,
          L('pratnaGlyph','glyph',{size:810,a:'#fffef6',b:'#c6aba2',glass:6,edge:12,depth:48,shadow:35,shine:96,blur:6,
            variants:{dark:{b:'#bcbbba'},clear:{b:'#aeafb1'},'clear dark':{b:'#dfdfe1'}}})
        ];
        break;
      }
      case 'eclipse':
        p.layers=[
          base('#19223e','#050718'),
          L('circle','sun',{x:534,y:448,size:548,a:'#fff453',b:'#ff244b',angle:72}),
          L('ring','lens',{x:432,y:568,size:550,a:'#ffffff',b:'#a8bbff',glass:83,edge:26,shadow:32,
            shine:100,blur:6,bend:78,depth:78,dispersion:45})
        ];
        break;
      case 'prism':
        p.light=254;
        p.layers=[base('#0b284a','#180f52',[{at:57,color:'#3e2687'}])];
        for (const [i,a,b] of [[0,'#1beaff','#245aff'],[1,'#df59ff','#5951ff'],[2,'#fff3bc','#ff538b']]) {
          p.layers.push(L('tile',['azure','violet','coral'][i],{x:378+134*i,y:562-50*i,rot:31,size:417,
            radius:23,a,b,angle:68,glass:i===0?14:48,blur:7,edge:17,shadow:35,bend:66,shine:98}));
        }
        break;
      case 'signal':
        p.light=245;
        p.layers=[base('#53f8da','#0253c7',[{at:55,color:'#059dc0'}])];
        for (const [i,size] of [220,390,596,446,239].entries()) {
          p.layers.push(L('pill','pulse '+(i+1),{x:512+(i-2)*141,size,radius:Math.round(11000/size),
            group:'pulse',combined:true,
            a:'#ffffff',b:'#d2fffc',glass:21,blur:9,depth:28,dispersion:12,edge:13,shadow:23,bend:34,shine:94}));
        }
        break;
      default: return S.project(true);
    }
    return p;
  }
  const examples=['afterglow','eclipse','rsh','pratna','prism','signal'];
  const wallpapers=['dusk','lagoon','rose','citrus','midnight','pearl'];
  function grid(mask) {
    const m=mask==='macOS'?85:0, size=1024-m*2;
    const round=mask==='Android'||mask==='watchOS';
    const frame=round?'<circle cx="512" cy="512" r="410"/>':'<rect x="128" y="128" width="768" height="768" rx="116"/>';
    return `<svg viewBox="0 0 1024 1024" aria-label="construction grid and suggested safe area">
      <path d="${S.maskPath(mask)}"/>
      <g transform="translate(${m} ${m}) scale(${size/1024})">
        <path d="M0 0L1024 1024 M0 1024L1024 0 M512 0V1024 M0 512H1024"/>
        ${[128,256,768,896].map(v=>`<path d="M${v} 0V1024 M0 ${v}H1024"/>`).join('')}
        ${[180,256,368,448].map(r=>`<circle cx="512" cy="512" r="${r}"/>`).join('')}
        <g class="is-safe">${frame}</g>
      </g></svg>`;
  }
  const neighbors=[
    ['bloom','#ff689b','#e7095d','spark'],['field','#9bf85e','#049552','wave'],
    ['flow','#396aff','#301db7','ring'],['nova','#ffdb48','#ff6b11','star'],
    ['peak','#a790ff','#6d15ca','triangle'],['tide','#0cded6','#0084ed','wave'],
    ['orbit','#40445c','#080920','circle'],['','#60ee9a','#07ae61','ring'],
    ['','#20ceff','#1960f8','diamond'],['','#ff9c73','#fc2554','spark'],['','#d7dfef','#899ab6','circle']
  ];
  function phone(node) {
    node.innerHTML=`<div class="is-status"><span>9:41</span><i></i>
      <svg viewBox="0 0 68 16" width="68" fill="currentColor"><path d="M0 14V10H3V14ZM5 14V7H8V14ZM10 14V4H13V14ZM15 14V1H18V14Z"/>
      <path d="M23 5Q31 -2 39 5M26 8Q31 4 36 8M29 11Q31 10 33 11" stroke="currentColor" stroke-width="2.5" fill="none"/>
      <rect x="44" y="2" width="21" height="12" rx="3" fill="none" stroke="currentColor"/><rect x="46" y="4" width="17" height="8" rx="2"/><path d="M67 6V10" stroke="currentColor"/></svg></div>
      <div class="is-apps"></div><div class="is-pages">● <span>● ●</span></div><div class="is-dock"></div>`;
    const apps=node.querySelector('.is-apps'), dock=node.querySelector('.is-dock');
    const detail=S.surface(480);
    detail.className='is-detail';
    detail.hidden=true;
    node.append(detail);
    const cells=[[''],...neighbors].map(([name],i)=>{
      const el=document.createElement('figure'), canvas=S.surface(160), label=document.createElement('figcaption');
      label.textContent=name;
      el.append(canvas,label);
      (i<8?apps:dock).append(el);
      return canvas;
    });
    let key;
    return (p,c)=>{
      cells[0].nextSibling.textContent=p.name || 'untitled';
      const ctx=cells[0].getContext('2d');
      ctx.clearRect(0,0,160,160);
      ctx.drawImage(c,0,0,160,160);
      if (!detail.hidden) {
        const g=detail.getContext('2d');
        g.clearRect(0,0,480,480);
        g.drawImage(c,0,0,480,480);
      }
      const next=[p.mode,p.tones[p.mode]||p.tint].join();
      if (key===next) return;
      key=next;
      neighbors.forEach(([name,a,b,type],i)=>{
        const layer=L(type,'mark',{a:'#fff',b:'#d3f1ff',size:type==='wave'?1150:605,shadow:24,glass:12});
        const icon=S.draw({...p,mask:'iOS',layers:[base(a,b),layer]},128,new Map(),235);
        const g=cells[i+1].getContext('2d');
        g.clearRect(0,0,160,160);
        g.drawImage(icon,0,0,160,160);
      });
    };
  }
  Object.assign(S,{grid,phone,examples,example,wallpapers});
})();
