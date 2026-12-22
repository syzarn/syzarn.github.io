// All coordinates are in a 1024-unit square. Editing and export share this renderer.
(() => {
  'use strict';
  const studio = window.IconStudio = {};
  const rad = deg => deg * Math.PI / 180;
  function surface(n) {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    return c;
  }

  function layer(type, name, values = {}) {
    return {
      type, name, x:512, y:512, size:520, rot:0, sx:100,sy:100,opacity:100, blend:'source-over',
      masking:'none',ramp:null,stroke:0,strokeColor:'#ffffff',glow:0,glowColor:'#88ccff',inner:0,noise:0,
      a:'#ddfaff', b:'#388eff', fill:'linear', angle:90, radius:22,
      glass:0, shine:85, bend:45, blur:20, edge:14, shadow:0,
      depth:50, dispersion:24, highlight:'auto', colors:[], combined:false, operation:'union',
      text:'Aa', font:'sans-serif', weight:700, italic:false, src:'', key:0, keyColor:'#ffffff',
      group:'', locked:false, hidden:false, variants:{}, ...values
    };
  }

  const modes = ['default','dark','tinted','tinted dark','clear','clear dark','mono'];
  const masks = ['square','iOS','macOS','watchOS','Android','favicon'];
  const shapes = ['tile','circle','triangle','diamond','star','spark','wave','ring','pill'];
  const blends = ['source-over','multiply','screen','overlay','lighter','soft-light','difference'];
  const properties = ['a','b','angle','fill','opacity','shadow','glass','shine','bend','blur','edge','blend','depth','dispersion','highlight','colors'];
  properties.push('ramp','stroke','strokeColor','glow','glowColor','inner','noise');
  const environments=['classic','softbox','strip light','sunset'];
  const masksBelow=['none','clip below','alpha mask','inverse mask'];
  const resolve = (l,mode) => l.variants?.[mode] ? {...l,...l.variants[mode]} : l;
  function project(demo = false) {
    const p = {
      version:1, name:demo ? 'afterglow' : 'untitled', assets:{}, mask:'iOS', mode:'default',
      light:230, elevation:30, environment:'classic',caustics:0,optical:0,tint:'#619aff', tones:{}, layers:[]
    };
    if (demo) p.layers = [
      layer('tile','dusk',{size:1024, radius:0, a:'#2916aa', b:'#ff7091',angle:89,locked:true}),
      layer('circle','sun',{size:426,x:610,y:423,a:'#ffffee',b:'#ff9826',angle:82,glass:9,shine:96,edge:16,shadow:14}),
      layer('spark','star',{size:113,x:255,y:286,fill:'solid',a:'#fff5d2'}),
      layer('spark','glint',{size:50,x:331,y:200,fill:'solid',a:'#fff5d2'}),
      layer('wave','horizon',{size:1150,x:510,y:522,a:'#ffacf4',b:'#6614e4',glass:52,blur:13,edge:19,shine:98,shadow:27}),
      layer('wave','tide',{size:1250,x:472,y:689,rot:-17,a:'#6dfbff',b:'#091bec',glass:37,shine:100,edge:20,shadow:34}),
      layer('wave','ocean',{size:1290,x:587,y:842,rot:9,a:'#148bff',b:'#100563',glass:27,edge:16,shadow:27})
    ];
    return p;
  }

  // Native outlines of the sample marks, in their own design grids. These
  // behave like shapes, so no raster asset is needed to reopen a project.
  const marks = {
    terminalMark:'M9 0L10 0L10 1L9 1Z M8 1L9 1L9 2L8 2Z M7 2L8 2L8 3L7 3Z M11 3L12 3L12 4L14 4L14 5L13 5L13 14L11 14L11 6L10 6L10 5L11 5Z M0 4L10 4L10 5L9 5L9 17L6 17L6 16L7 16L7 13L6 13L6 14L4 14L4 15L6 15L6 16L2 16L2 15L1 15L1 14L3 14L3 13L5 13L5 11L6 11L6 12L7 12L7 9L6 9L6 8L7 8L7 5L4 5L4 6L5 6L5 7L6 7L6 8L5 8L5 9L4 9L4 10L5 10L5 11L2 11L2 10L1 10L1 9L3 9L3 8L4 8L4 7L3 7L3 6L2 6L2 5L0 5Z'.replace(/\d+/g,v=>v/17),
    // One outer contour, with only the square counter cut out.
    pratnaGlyph:'M156 0H196V68H264V108H196V176H264V352H88V176H156V108H88V68H156Z M128 216V312H224V216Z'.replace(/\d+/g,v=>v/352),
    // Retain the old components for previously saved, editable projects.
    pratnaStem:'M68 0H108V68H176V108H108V176H68V108H0V68H68Z'.replace(/\d+/g,v=>v/176),
    pratnaFrame:'M0 0H176V176H0Z M40 40H136V136H40Z'.replace(/\d+/g,v=>v/176),
    cursor:'M0 .41H1V.59H0Z'
  };
  // Normalized paths are shared with the vector writer.
  function path(type,radius,contours) {
    if (type==='path') return studio.curves.data(contours);
    if (Object.hasOwn(marks,type)) return marks[type];
    if (type === 'tile') {
      const r = radius / 100;
      return `M${r} 0 H${1-r} Q1 0 1 ${r} V${1-r} Q1 1 ${1-r} 1 H${r} Q0 1 0 ${1-r} V${r} Q0 0 ${r} 0Z`;
    }
    if (type === 'pill') {
      const r=Math.max(1,radius)/200;
      return `M${.5-r} ${r} A${r} ${r} 0 0 1 ${.5+r} ${r} V${1-r} A${r} ${r} 0 0 1 ${.5-r} ${1-r} Z`;
    }
    if (type === 'triangle') return 'M.5 0 L1 1 H0Z';
    if (type === 'diamond') return 'M.5 0 L1 .5 .5 1 0 .5Z';
    if (type === 'spark') return 'M.5 0 Q.56 .44 1 .5 Q.56 .56 .5 1 Q.44 .56 0 .5 Q.44 .44 .5 0Z';
    if (type === 'wave') return 'M0 .42 C.35 .12 .55 .79 1 .36 V1 H0Z';
    if (type === 'star') return 'M.5 0 L.64 .33 1 .37 .73 .62 .81 .98 .5 .8 .19 .98 .27 .62 0 .37 .36 .33Z';
    const disc = 'M0 .5 A.5 .5 0 1 0 1 .5 A.5 .5 0 1 0 0 .5Z';
    return type === 'ring' ? disc+' M.22 .5 A.28 .28 0 1 1 .78 .5 A.28 .28 0 1 1 .22 .5Z' : disc;
  }
  // Continuous corners with long, nearly flat tangents into the straight runs.
  // Keep one 1024-unit path for both the SVG clip and the canvas silhouette.
  function maskPath(mask) {
    if (['watchOS','Android'].includes(mask)) return 'M0 512 A512 512 0 1 0 1024 512 A512 512 0 1 0 0 512Z';
    if (!['iOS','macOS'].includes(mask)) return 'M0 0 H1024 V1024 H0Z';
    const inset = mask === 'macOS' ? 85 : 0;
    const point = (x,y) => [x,y].map(v=>inset+v*(1024-2*inset)/1024).join(' ');
    let d = 'M'+point(352,0);
    let corner = [[672,0],[774,0],[826,0],[881,25],[933,49],[975,91],[999,143],[1024,198],[1024,250],[1024,352]];
    for (let i=0;i<4;i++) {
      d += ' L'+point(...corner[0])+' C'+corner.slice(1).map(v=>point(...v)).join(' ');
      corner = corner.map(([x,y])=>[1024-y,x]);
    }
    return d+'Z';
  }
  function vector(deg) { return [Math.cos(rad(deg)),Math.sin(rad(deg))]; }
  function stops(l) {
    if (l.ramp) return l.ramp;
    if (l.fill==='radial') return [.5,.5,1.18,.5];
    const [x,y] = vector(l.angle);
    return [.5-x/2,.5-y/2,.5+x/2,.5+y/2];
  }
  const gradientStops = l => [{at:0,color:l.a},...l.colors,{at:100,color:l.b}].sort((a,b)=>a.at-b.at);
  function paint(ctx,l) {
    if (l.fill === 'solid') return l.a;
    const [x,y,u,v]=stops(l);
    const grad = l.fill === 'radial' ? ctx.createRadialGradient(x,y,0,x,y,Math.max(.001,Math.hypot(u-x,v-y))) : ctx.createLinearGradient(x,y,u,v);
    for (const stop of gradientStops(l)) grad.addColorStop(stop.at/100,stop.color);
    return grad;
  }
  function textStyle(ctx,l) {
    const family = ['sans-serif','serif','monospace'].includes(l.font) ? l.font : '"'+l.font.replace(/["\\]/g,'')+'"';
    ctx.font = (l.italic?'italic ':'')+l.weight+' 512px '+family+', sans-serif';
    const m = ctx.measureText(l.text);
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    return { scale:1/Math.max(w,h,1), x:(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
      y:(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2 };
  }
  function pixels(c,fn) {
    const g = c.getContext('2d'), frame = g.getImageData(0,0,c.width,c.height);
    const d = frame.data;
    for (let i=0;i<d.length;i+=4) if (d[i+3]) fn(d,i);
    g.putImageData(frame,0,0);
  }
  const rgb = color => [1,3,5].map(i => parseInt(color.slice(i,i+2),16));
  function raster(l,n,assets,solo=false) {
    const c = surface(n), ctx = c.getContext('2d',{willReadFrequently:!!l.key});
    ctx.scale(n/1024,n/1024);
    ctx.translate(solo ? 512 : l.x,solo ? 512 : l.y);
    ctx.rotate(rad(l.rot));
    const size = solo ? 810 : l.size;
    ctx.scale(size*l.sx/100,size*l.sy/100);
    ctx.translate(-.5,-.5);
    ctx.fillStyle = paint(ctx,l);
    if (l.type === 'text') {
      const t = textStyle(ctx,l);
      ctx.save();
      ctx.translate(.5,.5);
      ctx.scale(t.scale,t.scale);
      ctx.fillStyle='#fff';
      ctx.fillText(l.text,t.x,t.y);
      ctx.restore();
      ctx.globalCompositeOperation='source-in';
      ctx.fillRect(0,0,1,1);
    } else if (l.type === 'image') {
      const img = assets.get(l.src);
      if (!img) throw Error('missing artwork');
      const ratio = Math.max(img.naturalWidth,img.naturalHeight);
      const w = img.naturalWidth/ratio, h = img.naturalHeight/ratio;
      ctx.drawImage(img,(1-w)/2,(1-h)/2,w,h);
      if (l.key) {
        const [r,g,b] = rgb(l.keyColor);
        pixels(c,(d,i) => {
          const delta = Math.hypot(d[i]-r,d[i+1]-g,d[i+2]-b);
          d[i+3] *= Math.max(0,Math.min(1,(delta-l.key*2.55)/12));
        });
      }
      if (l.fill !== 'original') {
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillRect(0,0,1,1);
      }
    } else ctx.fill(new Path2D(path(l.type,l.radius,l.contours)),'evenodd');
    return c;
  }

  // Smooth coverage gives a continuous bevel, even around lettering and cutouts.
  // Sample gradients at the bevel scale so small quantization errors aren't magnified.
  const fragment = `#version 300 es
    precision highp float;
    in vec2 uv;
    out vec4 color;
    uniform sampler2D art, backdrop, coverage;
    uniform vec2 light;
    uniform float widthPx, strength, reflection, bend, depth, dispersion, placement, environment, caustics;
    void main(){
      vec4 src=texture(art,uv);
      if(src.a<0.001){color=vec4(0);return;}
      vec2 dx=vec2(widthPx*.28,0.),dy=dx.yx;
      vec2 slope=vec2(texture(coverage,uv-dx).a-texture(coverage,uv+dx).a,
                      texture(coverage,uv-dy).a-texture(coverage,uv+dy).a);
      float mag=length(slope);
      vec2 normal=slope/max(mag,.001);
      float rim=clamp(2.*(1.-texture(coverage,uv).a),0.,1.)*smoothstep(.015,.18,mag);
      float facing=dot(normal,light);
      float overhead=1.-dot(light,light);
      float key=max(facing,0.), bounce=max(-facing,0.);
      // Approximate transmission through a curved glass boundary (index 1.5).
      // A deeper lens increases the travel along the refracted ray.
      float sine=.94*sqrt(rim);
      float cosine=sqrt(1.-sine*sine);
      float ray=sine*(1.-cosine/sqrt(2.25-sine*sine));
      vec2 offset=normal*bend*min(widthPx*(1.4+5.*depth),.14)*ray;
      // Interpolate premultiplied colours. Where a dispersed ray misses
      // the backdrop, keep the central ray instead of sampling black.
      vec4 under=texture(backdrop,uv-offset);
      under.rgb/=max(under.a,.00001);
      if(dispersion>0. && rim>0.){
        vec4 red=texture(backdrop,uv-offset*(1.+dispersion));
        vec4 blue=texture(backdrop,uv-offset*(1.-dispersion));
        under.r=red.r+(1.-red.a)*under.r;
        under.b=blue.b+(1.-blue.a)*under.b;
      }
      vec3 body=mix(src.rgb,under.rgb,strength*.92*under.a);
      float height=clamp(.5+dot(uv-.5,light),0.,1.);
      body=mix(body,vec3(1.),strength*(.02+.16*height*height));
      // Broad reflection over the shoulder and a narrower, brighter crest.
      float luminance=dot(src.rgb,vec3(.213,.715,.072));
      float inset=placement<0.?smoothstep(.35,.88,luminance)*.55:placement;
      float lip=mix(smoothstep(.34,.98,rim),smoothstep(.07,.5,rim)*(1.-smoothstep(.54,1.,rim)),inset);
      // Fresnel reflectance increases towards grazing angles. The opposite
      // shoulder concentrates transmitted light just inside the bevel.
      float fresnel=.04+.96*pow(1.-cosine,5.);
      body+=depth*strength*rim*(1.-rim)*((.3+.55*bend*bounce)*bounce-.18*key);
      float glint=rim*(.06+.22*overhead+.31*key*key+.16*bounce*bounce)
                 +rim*fresnel*(.6+key+.45*bounce)
                 +lip*(.23+.88*pow(key,5.)+.65*pow(bounce,6.));
      body*=1.-reflection*(.13+.24*bounce)*rim*(1.-lip);
      float shine=clamp(reflection*glint,0.,1.);
      // A reflected light panel sweeps over the curved normal. Opposing
      // shoulders focus a narrow band of transmitted light inside the rim.
      float axis=dot(uv-.5,light)+2.*sine*cosine*facing;
      float panel=environment<.5 ? 0. : environment<1.5 ? 1.-smoothstep(.02,.42,abs(axis-.23)) :
        environment<2.5 ? 1.-smoothstep(.018,.108,abs(abs(axis)-.32)) : 1.-smoothstep(.02,.32,abs(axis+.08));
      vec3 hue=environment>2.5 ? vec3(1.,.61,.27) : vec3(.84,.94,1.);
      float focus=(1.-smoothstep(.0,.21,abs(rim-(.17+.22*depth))))*bounce*bounce;
      body+=hue*(panel*reflection*(.11*strength+.25*rim)+focus*caustics*strength*bend*(.32+depth));
      shine=clamp(shine+panel*reflection*rim*.19,0.,1.);
      float alpha=src.a*(1.-strength*(1.-under.a)*(1.-shine));
      color=vec4(mix(body,vec3(1.),shine),alpha);
    }`;

  function glassShader() {
    const canvas = surface(1);
    const gl = canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false});
    if (!gl) return null;
    const prog = gl.createProgram();
    function attach(type,code) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(prog,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,`#version 300 es
      out vec2 uv;
      void main(){
        vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
        uv=vec2(p.x,1.-p.y);
        gl_Position=vec4(p*2.-1.,0.,1.);
      }`);
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const loc = key => gl.getUniformLocation(prog,key);
    ['art','backdrop','coverage'].forEach((key,i) => {
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for (const prop of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,prop,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.uniform1i(loc(key),i);
    });
    return (art,back,coverage,width,l,light) => {
      if (gl.isContextLost() || art.width > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return null;
      if (canvas.width !== art.width) canvas.width = canvas.height = art.width;
      gl.viewport(0,0,art.width,art.width);
      [art,back,coverage].forEach((source,i) => {
        gl.activeTexture(gl.TEXTURE0+i);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i===1);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
      });
      gl.uniform2f(loc('light'),...light);
      gl.uniform1f(loc('widthPx'),width/art.width);
      gl.uniform1f(loc('strength'),l.glass/100);
      gl.uniform1f(loc('reflection'),l.shine/100);
      gl.uniform1f(loc('bend'),l.bend/100);
      gl.uniform1f(loc('depth'),l.depth/100);
      gl.uniform1f(loc('dispersion'),l.dispersion*.0014);
      gl.uniform1f(loc('placement'),['outer','inner'].indexOf(l.highlight));
      gl.uniform1f(loc('environment'),environments.indexOf(l.environment));
      gl.uniform1f(loc('caustics'),l.caustics/100);
      gl.drawArrays(gl.TRIANGLES,0,3);
      return canvas;
    };
  }
  // Extend the outer texels before filtering to avoid a false bevel or
  // transparent fringe when a layer crosses the boundary of the canvas.
  function blurred(source,radius) {
    if (!radius) return source;
    const n = source.width, pad = Math.ceil(radius*3);
    const padded = surface(n+2*pad), g = padded.getContext('2d');
    const spans = [[0,1,0,pad],[0,n,pad,n],[n-1,1,n+pad,pad]];
    for (const [x,w,u,dw] of spans) for (const [y,h,v,dh] of spans) {
      g.drawImage(source,x,y,w,h,u,v,dw,dh);
    }
    const c = surface(n), ctx = c.getContext('2d');
    ctx.filter = 'blur('+radius+'px)';
    ctx.drawImage(padded,-pad,-pad);
    padded.width=0;
    return c;
  }

  let shade;
  function glass(art,back,l,light) {
    const n = art.width, width = Math.max(2,l.edge*n/1024);
    const under = blurred(back,l.blur*n/2048);
    const coverage = blurred(art,width*.48);
    if (shade === undefined) {
      try { shade = glassShader(); } catch (error) { console.warn(error); shade = null; }
    }
    const result = shade?.(art,under,coverage,width,l,light) ||
      softwareGlass(art,under,coverage,width,l,light);
    coverage.width=0;
    if (under!==back) under.width=0;
    return result;
  }

  // Match the shader's bevel and light response on systems without WebGL 2.
  function softwareGlass(art,under,coverage,width,l,light) {
    const n=art.width, step=Math.max(1,Math.round(width*.28));
    const data=c=>c.getContext('2d').getImageData(0,0,n,n).data;
    const back=data(under), mask=data(coverage), [lx,ly]=light;
    const strength=l.glass/100, reflection=l.shine/100, depth=l.depth/100;
    const overhead=1-lx*lx-ly*ly;
    const distance=l.bend/100*Math.min(width*(1.4+5*depth),n*.14);
    const env=environments.indexOf(l.environment), hue=env===3?[1,.61,.27]:[.84,.94,1];
    const clamp=v=>Math.min(1,Math.max(0,v));
    const smooth=v=>v*v*(3-2*v);
    const index=(x,y)=>4*(Math.min(n-1,Math.max(0,y))*n+Math.min(n-1,Math.max(0,x)));
    // Bilinear sampling, with the same transparent-edge treatment as WebGL.
    const rayColor=new Float64Array(4);
    function sample(x,y,channel=-1) {
      const u=Math.floor(x),v=Math.floor(y),fx=x-u,fy=y-v;
      const a=index(u,v),b=index(u+1,v),c=index(u,v+1),d=index(u+1,v+1);
      const wa=(1-fx)*(1-fy)*back[a+3], wb=fx*(1-fy)*back[b+3];
      const wc=(1-fx)*fy*back[c+3], wd=fx*fy*back[d+3];
      const alpha=wa+wb+wc+wd;
      for (let k=channel<0?0:channel;k<=(channel<0?2:channel);k++) {
        const sum=wa*back[a+k]+wb*back[b+k]+wc*back[c+k]+wd*back[d+k];
        rayColor[k]=channel<0 ? sum/(alpha||1) : (sum+(255-alpha)*rayColor[k])/255;
      }
      if (channel<0) rayColor[3]=alpha;
    }
    pixels(art,(d,i)=>{
      const x=(i/4)%n, y=Math.floor(i/(4*n));
      const dx=mask[index(x-step,y)+3]-mask[index(x+step,y)+3];
      const dy=mask[index(x,y-step)+3]-mask[index(x,y+step)+3];
      const mag=Math.sqrt(dx*dx+dy*dy)||.001;
      const rim=clamp(2*(1-mask[i+3]/255))*smooth(clamp((mag/255-.015)/.165));
      const facing=(dx*lx+dy*ly)/mag, key=Math.max(facing,0), bounce=Math.max(-facing,0);
      const sine=.94*Math.sqrt(rim);
      const cosine=Math.sqrt(1-sine*sine);
      const ray=sine*(1-cosine/Math.sqrt(2.25-sine*sine));
      const offset=distance*ray/mag;
      if (offset) {
        const u=dx*offset,v=dy*offset,f=l.dispersion*.0014;
        sample(x-u,y-v);
        if (f) {
          sample(x-u*(1+f),y-v*(1+f),0);
          sample(x-u*(1-f),y-v*(1-f),2);
        }
      }
      const transmission=strength*(offset?rayColor[3]:back[i+3])/255;
      const height=clamp(.5+((x+.5)/n-.5)*lx+((y+.5)/n-.5)*ly);
      const lum=(.213*d[i]+.715*d[i+1]+.072*d[i+2])/255;
      const inset=l.highlight==='auto'?smooth(clamp((lum-.35)/.53))*.55:Number(l.highlight==='inner');
      const lip=(1-inset)*smooth(clamp((rim-.34)/.64))+
        inset*smooth(clamp((rim-.07)/.43))*(1-smooth(clamp((rim-.54)/.46)));
      const fresnel=.04+.96*(1-cosine)**5;
      const axis=((x+.5)/n-.5)*lx+((y+.5)/n-.5)*ly+2*sine*cosine*facing;
      const panel=env<=0?0:1-smooth(clamp(env===1?(Math.abs(axis-.23)-.02)/.4:
        env===2?(Math.abs(Math.abs(axis)-.32)-.018)/.09:(Math.abs(axis+.08)-.02)/.3));
      const focus=(1-smooth(clamp(Math.abs(rim-(.17+.22*depth))/.21)))*bounce*bounce;
      const reflectionBand=panel*reflection*(.11*strength+.25*rim)+focus*l.caustics*.0001*strength*l.bend*(.32+depth);
      const shine=clamp(reflection*(rim*(.06+.22*overhead+.31*key*key+.16*bounce*bounce)
        +rim*fresnel*(.6+key+.45*bounce)
        +lip*(.23+.88*key**5+.65*bounce**6))+panel*reflection*rim*.19);
      for (let k=0;k<3;k++) {
        const under=offset?rayColor[k]:back[i+k];
        let body=d[i+k]+(under-d[i+k])*transmission*.92;
        body+=(255-body)*strength*(.02+.16*height*height);
        body+=255*depth*strength*rim*(1-rim)*((.3+.0055*l.bend*bounce)*bounce-.18*key);
        body*=1-reflection*(.13+.24*bounce)*rim*(1-lip);
        body+=255*hue[k]*reflectionBand;
        d[i+k]=body+(255-body)*shine;
      }
      d[i+3]*=1-(strength-transmission)*(1-shine);
    });
    return art;
  }

  function appearance(c,p) {
    if (p.mode === 'default') return;
    const ink = rgb(p.tones[p.mode] || p.tint);
    const dark = p.mode.endsWith('dark'), clear = p.mode.startsWith('clear');
    pixels(c,(d,i) => {
      const y = (d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722)/255;
      // Pale glass keeps a silver base. Smoked glass needs brighter midtones
      // than a dark tint to stay legible over a dark wallpaper.
      const lum = clear ? (dark ? .08+.92*y : .34+.66*y) : dark ? y*(.28+.72*y) : y;
      for (let k=0;k<3;k++) {
        if (p.mode === 'dark') d[i+k] *= .65+.35*y;
        else if (p.mode === 'mono') d[i+k] = y*255;
        else {
          const tone = lum < .55 ? ink[k]*lum/.55 : ink[k]+(255-ink[k])*(lum-.55)/.45;
          d[i+k] = clear ? .32*tone+.68*lum*255 : tone;
        }
      }
      if (clear) d[i+3] *= (dark ? .42 : .5)+.48*y;
    });
  }
  // Catch light on the enclosure without introducing pixels in transparent areas.
  function enclosure(ctx,shape,light,amount) {
    const [x,y]=light;
    const glow=ctx.createLinearGradient(512-x*620,512-y*620,512+x*620,512+y*620);
    for (const [t,a] of [[0,.72],[.19,.4],[.42,.045],[.65,.11],[.87,.73],[1,1]]) {
      glow.addColorStop(t,'rgba(255,255,255,'+a+')');
    }
    ctx.save();
    ctx.globalCompositeOperation='source-atop';
    ctx.strokeStyle=glow;
    for (let i=1;i<=12;i++) {
      ctx.lineWidth=4*i;
      ctx.globalAlpha=amount*.42/(i*i);
      ctx.stroke(shape);
    }
    ctx.restore();
  }

  // The front layer drives a combined material. Individual settings stay
  // intact when the group is separated, including mode-specific overrides.
  function materialLayer(p,l) {
    return l.combined && l.group ? p.layers.findLast(v=>v.group===l.group && v.combined) : l;
  }
  const operations=['union','subtract','intersect','exclude'];
  function groupArt(layers,n,assets,operation) {
    const c=surface(n), ctx=c.getContext('2d');
    const composite={subtract:'destination-out',intersect:'destination-in',exclude:'xor'}[operation];
    for (const l of layers) {
      const layer=raster(l,n,assets);
      ctx.globalAlpha=l.opacity/100;
      ctx.globalCompositeOperation=l!==layers[0] && composite ? composite : l.blend;
      ctx.drawImage(layer,0,0);
      layer.width=0;
    }
    return c;
  }
  // Keep group ownership, stacking and appearance overrides identical in SVG and canvas.
  function* passes(p) {
    const bases=p.layers.filter(l=>!l.hidden && resolve(l,p.mode).opacity);
    const visible=bases.map(l=>resolve(l,p.mode));
    for (let i=0;i<visible.length;i++) {
      let l=visible[i];
      if (l.combined && l.group) {
        const members=visible.filter(item=>item.combined && item.group===l.group);
        if (members.at(-1)!==l) continue;
        l={...resolve(materialLayer(p,l),p.mode),opacity:100,blend:'source-over'};
        yield {layer:l,members,base:bases[i]};
      } else {
        // Adapt a full-canvas base independently to keep vivid marks legible.
        if (!i && l.type==='tile' && l.size>=1024 && !l.variants[p.mode] &&
            ['dark','tinted dark','clear dark'].includes(p.mode)) {
          const dim=color=>'#'+rgb(color).map(v=>Math.round(20+v*.16).toString(16)).join('');
          l={...l,a:dim(l.a),b:dim(l.b),colors:l.colors.map(s=>({...s,color:dim(s.color)}))};
        }
        yield {layer:l,base:bases[i]};
      }
    }
  }
  function draw(p,n,assets,light=p.light) {
    // The XY projection shortens as the light rises above the artwork.
    const elevation=rad(p.elevation ?? 30);
    const direction=vector(light).map(v=>v*Math.cos(elevation));
    let gloss = 0;
    const c = surface(n), ctx = c.getContext('2d');
    for (const pass of studio.maskedPasses(p)) {
      const l=pass.layer;
      const art=studio.passArt(pass,n,assets);
      const surface = l.glass ? glass(art,c,{...l,environment:p.environment,caustics:p.caustics||0},direction) : art;
      const source=studio.finish(surface,l,direction);
      ctx.save();
      ctx.globalAlpha = l.opacity/100;
      if (l.glass) gloss = Math.max(gloss,l.shine/100*ctx.globalAlpha);
      ctx.globalCompositeOperation = l.blend;
      if (l.shadow) {
        const [x,y] = direction;
        // Cast the soft shadow separately so translucent artwork is only
        // composited once. Keep a second tight shadow at the contact edge.
        ctx.save();
        ctx.translate(-2*n,0);
        ctx.shadowColor = 'rgba(9,4,34,'+l.shadow/130+')';
        const lift=l.glass ? .35+l.depth*.013 : 1;
        ctx.shadowBlur = n*.064*lift;
        ctx.shadowOffsetX = 2*n-x*n*.025*lift;
        ctx.shadowOffsetY = -y*n*.025*lift;
        ctx.drawImage(source,0,0);
        ctx.restore();
        ctx.shadowColor = 'rgba(8,4,30,'+l.shadow/165+')';
        ctx.shadowBlur = n*.017;
        ctx.shadowOffsetX = -x*n*.004;
        ctx.shadowOffsetY = -y*n*.004;
      }
      ctx.drawImage(source,0,0);
      ctx.restore();
      if (source!==surface) source.width=0;
      art.width=0;
    }
    appearance(c,p);
    if (p.mask !== 'square' && p.mask !== 'favicon') {
      ctx.scale(n/1024,n/1024);
      const shape = new Path2D(maskPath(p.mask));
      if (gloss && ['iOS','macOS','watchOS'].includes(p.mask)) enclosure(ctx,shape,direction,gloss);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = '#000';
      ctx.fill(shape);
    }
    return c;
  }
  Object.assign(studio,{surface,layer,project,modes,masks,shapes,marks,blends,properties,resolve,materialLayer,path,maskPath,stops,gradientStops,textStyle,raster,draw,passes,vector,groupArt,operations,environments,masksBelow});
})();
