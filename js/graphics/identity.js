(function (G) {
  'use strict';
  const {mix,ratio,ink,canvas}=G;
  const esc=window.SiteCommon.escapeHTML;
  const fonts={system:'system-ui, sans-serif',Helvetica:'Helvetica, Arial, sans-serif',
    Georgia:'Georgia, serif',Times:'"Times New Roman", serif',Verdana:'Verdana, sans-serif',
    monospace:'"Courier New", monospace',Garamond:'Garamond, Georgia, serif'};
  function theme(colors,dark) {
    const [seed,accent]=colors, end=dark?'#ffffff':'#000000';
    const background=mix(seed,dark?'#090a0e':'#ffffff',.955);
    const surface=dark?mix(background,'#ffffff',.065):'#ffffff';
    function legible(color,minimum=4.5) {
      for(let i=0;i<=100;i++) {
        const v=mix(color,end,i/100);
        if(Math.min(ratio(v,background),ratio(v,surface))>=minimum) return v;
      }
      return end;
    }
    const primary=legible(seed,4.5);
    return { background,surface,text:legible(mix(seed,end,.83),7),muted:legible(mix(seed,background,.78)),
      primary,'on-primary':ink(primary),accent:legible(accent),link:legible(colors[2]||accent),
      border:legible(mix(background,end,.18),3),focus:legible(accent,3),
      success:legible('#14845c'),warning:legible('#cb7205'),error:legible('#ce334e') };
  }
  function tokens(colors,b,dark) {
    const t=theme(colors,dark);
    const props={...t,'bg-color':t.background,'text-color':t.text,'dim-color':t.muted,'accent-color':t.primary,
      'prompt-user':t.primary,'prompt-path':t.accent,'dir-color':t.link,'file-color':t.text,
      'exec-color':t.success,'link-color':t.link,'doc-color':t.accent,'err-color':t.error,
      'warn-color':t.warning,'cursor-color':t.text,'selection-bg':t.primary+'33',
      'scroll-thumb':t.border,'scroll-thumb-hover':t.muted,
      'font-heading':fonts[b.heading],'font-body':fonts[b.body],radius:b.radius+'px'};
    colors.forEach((color,i)=>{ props['swatch-'+(i+1)]=color; });
    return props;
  }
  function styles(colors,b,mode) {
    function rule(sel,t) {
      const values=tokens(colors,b,t==='dark');
      return sel+' {\n  color-scheme: '+t+';\n'+Object.entries(values).map(([k,v])=>'  --'+k+': '+v+';').join('\n')+'\n}';
    }
    return [rule(':root', mode),rule('[data-theme="light"]','light'),rule('[data-theme="dark"]','dark')].join('\n\n')+'\n';
  }
  function label(ctx,text,x,y,size,width,family,weight=400) {
    ctx.font=weight+' '+size+'px '+family;
    ctx.fillText(text,x,y,width);
  }
  function logo(b,colors) {
    if(b.logo) return b.logo;
    const c=canvas(512,512),ctx=c.getContext('2d');
    const mark=b.mark.trim() || G.graphemes(b.name.trim()||'A')[0].toUpperCase();
    ctx.fillStyle=colors[0]; ctx.beginPath();
    ctx.roundRect(0,0,512,512,b.shape==='circle'?256:b.shape==='square'?0:114); ctx.fill();
    ctx.fillStyle=ink(colors[0]); ctx.textAlign='center'; ctx.textBaseline='middle';
    label(ctx,mark,256,244,320,370,fonts[b.heading],700);
    return c;
  }
  const previewCSS=`
    *{box-sizing:border-box}
    body{margin:0}
    .site{container-type:inline-size;font:15px/1.5 var(--font-body);background:var(--background);color:var(--text);padding:5%;overflow-wrap:anywhere}
    .site img{object-fit:contain;width:40px;height:40px}
    .site header,.site footer,.line{display:flex;align-items:center;gap:13px;flex-wrap:wrap}
    .site header b{flex:1;font:700 1.15em var(--font-heading)}
    .site header span,.site footer span{color:var(--link);text-decoration:underline}
    .site main{display:grid;grid-template-columns:1.25fr 1fr;align-items:center;gap:7%;margin:8% 0}
    .site h1{font:700 clamp(32px,7cqw,68px)/1.02 var(--font-heading);letter-spacing:-.045em;margin:.3em 0}
    .site small{font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
    .site p,.site footer{color:var(--muted);font-size:.94em}
    .site .cta,.site .field{padding:10px 16px;border-radius:var(--radius);display:inline-block}
    .site .cta{background:var(--primary);color:var(--on-primary);font-weight:600;margin-top:8px}
    .site article{background:var(--surface);border:1px solid var(--border);padding:22px;border-radius:var(--radius)}
    .site article strong{font:700 1.35em var(--font-heading)}
    .site .field{border:1px solid var(--border);color:var(--muted);margin:18px 0 10px;display:block}
    .site footer{justify-content:space-between;border-top:1px solid var(--border);padding-top:16px}
    .site .status{color:var(--success);font-weight:600}
    .site .art{display:flex;gap:4px;height:86px;align-items:center;margin-bottom:18px}
    .site .art i{flex:1;border-radius:80px}
    @container(max-width:490px){.site main{display:block}.site article{margin:24px 0}.site header span{display:none}}
  `;
  function siteMarkup(b,colors,url) {
    const name=esc(b.name||'studio');
    return `<div class="site"><header><img alt="" src="${url}"><b>${name}</b><span>our work</span> about</header>
      <main><div><small>independent studio</small><h1>${esc(b.tagline||b.name||'new ideas')}</h1>
      <p>Explore the people, process and ideas behind our latest projects.</p><span class="cta">explore work →</span></div>
      <article><div class="art">${Array.from({length:18},(_,i)=>`<i style="height:${40+38*Math.cos(i*.54)+7}%;background:${colors[Math.floor(i*colors.length/18)]}"></i>`).join('')}</div>
      <strong>studio notes</strong><div class="field">your email address</div><span class="status">✓ ready to subscribe</span></article></main>
      <footer>© ${name}<span>get in touch ↗</span></footer></div>`;
  }
  function siteHTML(colors,b,mode) {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>${esc(b.name)} · UI sample</title><style>${styles(colors,b,mode)}${previewCSS}body{background:var(--background)}</style></head>
      <body>${siteMarkup(b,colors,logo(b,colors).toDataURL())}</body></html>`;
  }
  function board(b,colors,t,ui=false) {
    const c=canvas(1440,960), ctx=c.getContext('2d');
    const rect=(x,y,w,h,color,r=0)=>{
      ctx.fillStyle=color; ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill();
    };
    function text(value,x,y,size,width,color=t.text,font=b.body,weight=400) {
      ctx.fillStyle=color; label(ctx,value,x,y,size,width,fonts[font],weight);
    }
    const icon=logo(b,colors);
    function draw(x,y,size) {
      const k=size/Math.max(icon.width,icon.height);
      ctx.drawImage(icon,x+(size-icon.width*k)/2,y+(size-icon.height*k)/2,icon.width*k,icon.height*k);
    }
    rect(0,0,1440,960,t.background);
    text(b.name||'studio',72,80,32,930,t.primary,b.heading,700);
    text(ui?'02   /   site UI':'01   /   identity',1120,80,25,250,t.muted);
    rect(72,115,1296,2,t.border);
    if(ui) {
      draw(72,158,85); text(b.tagline||b.name,186,222,54,770,t.text,b.heading,700);
      rect(1020,160,348,84,t.primary,b.radius*2);
      text('explore work  →',1070,213,30,260,t['on-primary'],b.body,700);
      Object.entries(t).forEach(([role,v],i)=>{
        const x=72+(i%3)*438,y=307+Math.floor(i/3)*108;
        rect(x,y,406,88,t.surface,b.radius);
        rect(x+13,y+12,64,64,v,b.radius);
        text(role,x+98,y+36,24,285); text(v,x+98,y+68,23,285,t.muted,'monospace');
      });
      text('text on background   '+ratio(t.text,t.background).toFixed(2)+'∶1        •        button label   '+ratio(t.primary,t['on-primary']).toFixed(2)+'∶1        •        radius   '+b.radius+'px',72,908,24,1296,t.muted);
    } else {
      draw(72,179,236);
      text(b.name||'studio',380,302,102,980,t.text,b.heading,700);
      text(b.tagline,386,370,36,970,t.muted);
      const step=1296/colors.length;
      colors.forEach((color,i)=>{
        rect(72+i*step,484,step,165,color);
        text(color,90+i*step,618,26,step-30,ink(color),'monospace');
      });
      text('heading   /   '+b.heading,72,746,26,646,t.muted);
      text('body   /   '+b.body,755,746,26,610,t.muted);
      text('Aa  Bb  0123',72,860,85,615,t.text,b.heading,700);
      text('The quick brown fox jumps',755,828,37,610);
      text('over the lazy dog.',755,875,37,610);
    }
    return c;
  }
  async function pdf(colors,b,mode) {
    const {PDFDocument}=await TextEngine.toolbox.load('pdf');
    const doc=await PDFDocument.create();
    doc.setTitle((b.name||'studio')+' — brand guidelines');
    const dark=mode==='dark';
    for(const [ui,d] of [[false,dark],[true,false],[true,true]]) {
      const page=doc.addPage([864,576]);
      const image=await doc.embedPng(board(b,colors,theme(colors,d),ui).toDataURL());
      page.drawImage(image,{x:0,y:0,width:864,height:576});
    }
    return doc.save();
  }
  Object.assign(G,{fonts,theme,tokens,styles,logo,previewCSS,siteMarkup,siteHTML,board,pdf});
})(window.GraphicsStudio);
