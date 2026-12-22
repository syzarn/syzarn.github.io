// Closed contours in a 1000-unit local square. Anchors are followed by
// their incoming and outgoing control points, all in absolute coordinates.
(() => {
  'use strict';
  const S=window.IconStudio;
  const node=(x,y)=>[x,y,x,y,x,y];
  const clamp=v=>Math.max(-1000,Math.min(2000,v));
  const xy=(a,i=0)=>[a[i],a[i+1]];
  const mix=(a,b,t=.5)=>a.map((v,i)=>v+(b[i]-v)*t);
  const same=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<1e-7;
  const point=a=>a.map(v=>Number((v/1000).toFixed(7))).join(' ');
  function validate(paths) {
    if (!Array.isArray(paths) || !paths.length || paths.length>32 ||
        paths.some(path=>!Array.isArray(path) || path.length<3 || path.length>256 ||
          path.some(p=>!Array.isArray(p) || p.length!==6 || !p.every(Number.isFinite)))) {
      throw Error('invalid path · use 3 to 256 points per contour');
    }
    return paths.map(path=>path.map(p=>p.map(clamp)));
  }
  function data(paths) {
    return paths.map(path=>{
      let d='M'+point(xy(path[0]));
      path.forEach((p,i)=>{
        const q=path[(i+1)%path.length];
        if (same(p,xy(p,4)) && same(q,xy(q,2))) d+='L'+point(xy(q));
        else d+='C'+[xy(p,4),xy(q,2),xy(q)].map(point).join(' ');
      });
      return d+'Z';
    }).join(' ');
  }
  // Convert the editor's own absolute shape commands, including half circles.
  // Imported SVG documents remain isolated image assets.
  function contours(layer) {
    if (layer.type==='path') return structuredClone(layer.contours);
    const tokens=S.path(layer.type,layer.radius).match(/[A-Z]|-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/g);
    const result=[];
    let path,cmd,i=0;
    const number=()=>Number(tokens[i++])*1000;
    const pair=()=>[number(),number()];
    function cubic(a,b,end) {
      path.at(-1).splice(4,2,...a);
      path.push([...end,...b,...end]);
    }
    while (i<tokens.length) {
      if (/^[A-Z]$/.test(tokens[i])) cmd=tokens[i++];
      const last=path?.at(-1);
      if (cmd==='M') {path=[node(...pair())];result.push(path);cmd='L';}
      else if (cmd==='L') path.push(node(...pair()));
      else if (cmd==='H') path.push(node(number(),last[1]));
      else if (cmd==='V') path.push(node(last[0],number()));
      else if (cmd==='C') cubic(pair(),pair(),pair());
      else if (cmd==='Q') {
        const control=pair(), end=pair();
        cubic(mix(xy(last),control,2/3),mix(end,control,2/3),end);
      } else if (cmd==='A') {
        i+=4;
        const sign=Number(tokens[i++])?1:-1, end=pair(), centre=mix(xy(last),end);
        let [x,y]=[last[0]-centre[0],last[1]-centre[1]];
        for (let j=0;j<2;j++) {
          const dx=-sign*y, dy=sign*x, k=.55228474983;
          cubic([centre[0]+x+k*dx,centre[1]+y+k*dy],
            [centre[0]+dx+k*x,centre[1]+dy+k*y],[centre[0]+dx,centre[1]+dy]);
          x=dx;y=dy;
        }
      } else if (cmd==='Z') {
        // At the limits of the corner radius a line or arc can collapse.
        // Keep the incoming and outgoing tangents of the remaining segments.
        for (let n=path.length-1;n>0;n--) {
          if (!same(path[n-1],path[n])) continue;
          path[n-1].splice(4,2,...xy(path[n],4));
          path.splice(n,1);
        }
        if (same(path[0],path.at(-1))) path[0].splice(2,2,...xy(path.pop(),2));
      } else throw Error('unsupported shape command');
    }
    return validate(result);
  }
  // de Casteljau subdivision preserves both the shape and its tangents.
  function split(path,i) {
    const p=path[i],q=path[(i+1)%path.length];
    if (same(p,xy(p,4)) && same(q,xy(q,2))) {
      path.splice(i+1,0,node(...mix(xy(p),xy(q))));
      return;
    }
    const a=mix(xy(p),xy(p,4)), b=mix(xy(p,4),xy(q,2)), c=mix(xy(q,2),xy(q));
    const left=mix(a,b),right=mix(b,c);
    p.splice(4,2,...a);
    q.splice(2,2,...c);
    path.splice(i+1,0,[...mix(left,right),...left,...right]);
  }

  function edit(host,layer,commit) {
    const pane=document.createElement('div');
    pane.className='is-path';
    host.replaceChildren(pane);
    const tool=(key,title,text=title)=>`<button type="button" data-curve="${key}" title="${title}">${text}</button>`;
    pane.innerHTML=`<div class="is-row">
      ${tool('move','select and drag points','move')}${tool('pen','draw a new contour','pen')}
      ${tool('split','split the next segment','+ point')}${tool('curve','add tangent handles','curve')}
      ${tool('corner','remove tangent handles','corner')}${tool('delete','delete point')}
      </div>
      <svg viewBox="-100 -100 1200 1200" tabindex="0" aria-label="Bézier drawing area">
        <defs><pattern id="is-mesh" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 100V0H100"/></pattern></defs>
        <rect width="1000" height="1000" fill="url(#is-mesh)"/>
        <g></g>
      </svg>
      <div class="is-row">${tool('undo','undo')}${tool('redo','redo')}
        <label><input type="checkbox" checked> link handles</label>
        <output></output>
      </div>
      <p></p>
      <div class="is-row">${tool('cancel','cancel')}${tool('apply','apply path')}</div>`;
    const $=sel=>pane.querySelector(sel);
    const svg=$('svg'), btn=k=>$('[data-curve="'+k+'"]');
    const back=[],forward=[];
    let paths=layer?contours(layer):[], contour=0, index=0, pen=!layer, drag;
    const state=()=>structuredClone({paths,contour,index,pen});
    function snapshot() {
      back.push(state());
      if (back.length>64) back.shift();
      forward.length=0;
    }
    function restore(from,to) {
      if (!from.length) return;
      to.push(state());
      ({paths,contour,index,pen}=from.pop());
    }
    function redraw() {
      const path=paths[contour], current=path?.[index];
      const incomplete=path && path.length<3;
      const dots=[];
      if (current && !pen) {
        for (const h of [2,4]) {
          if (same(current,xy(current,h))) continue;
          dots.push(`<line x1="${current[0]}" y1="${current[1]}" x2="${current[h]}" y2="${current[h+1]}"/>
            <circle data-h="${h}" cx="${current[h]}" cy="${current[h+1]}" r="14"/>`);
        }
      }
      paths.forEach((points,k)=>points.forEach(([x,y],j)=>{
        dots.push(`<rect data-c="${k}" data-i="${j}" class="${k===contour && j===index?'picked':''}"
          x="${x-12}" y="${y-12}" width="24" height="24" rx="4"/>`);
      }));
      $('g').innerHTML=`<path d="${data(paths)}" transform="scale(1000)" fill-rule="evenodd"/>${dots.join('')}`;
      btn('move').disabled=!paths.length || !!incomplete;
      btn('move').setAttribute('aria-pressed',String(!pen));
      btn('pen').setAttribute('aria-pressed',String(pen));
      btn('pen').disabled=pen || paths.length>=32;
      btn('split').disabled=pen || path.length>=256;
      btn('curve').disabled=btn('corner').disabled=pen;
      btn('delete').disabled=!current;
      btn('apply').disabled=!paths.length || !!incomplete;
      btn('undo').disabled=!back.length;
      btn('redo').disabled=!forward.length;
      $('output').textContent=current ? Math.round(current[0])+' × '+Math.round(current[1]) : '';
      $('p').textContent=pen?'click to add points · drag to curve · select the first point to close':
        'drag a point or handle · arrow keys nudge · pen adds a contour or cutout';
    }
    function command(cmd) {
      if (drag || btn(cmd).disabled) return;
      const path=paths[contour];
      if (cmd==='cancel') return host.closest('dialog').close();
      if (cmd==='apply') return commit(validate(paths));
      if (cmd==='undo') restore(back,forward);
      else if (cmd==='redo') restore(forward,back);
      else if (cmd==='move') {pen=false;if (!path) {contour=0;index=0;}}
      else if (cmd==='pen') {pen=true;contour=paths.length;index=0;}
      else {
        snapshot();
        const p=path[index];
        if (cmd==='delete') {
          if (!pen && path.length===3) paths.splice(contour,1);
          else {
            path.splice(index,1);
            if (!path.length) paths.splice(contour,1);
          }
          if (pen && !path.length) {
            contour=paths.length;
            index=0;
            return redraw();
          }
          if (!paths.length) pen=true;
          contour=Math.min(contour,Math.max(0,paths.length-1));
          index=Math.max(0,index-1);
          if (paths[contour]) index=Math.min(index,paths[contour].length-1);
        } else if (cmd==='split') split(path,index++);
        else if (cmd==='corner') path[index]=node(...xy(p));
        else if (cmd==='curve') {
          const a=path.at(index-1),b=path[(index+1)%path.length];
          const dx=(b[0]-a[0])/6,dy=(b[1]-a[1])/6;
          p.splice(2,4,p[0]-dx,p[1]-dy,p[0]+dx,p[1]+dy);
        }
      }
      redraw();
    }
    pane.onclick=e=>{if (e.target.dataset.curve) command(e.target.dataset.curve);};
    const move=(p,dx,dy)=>p.map((v,k)=>clamp(v+(k%2?dy:dx)));
    svg.onpointerdown=e=>{
      if (e.button!==0 || drag) return;
      const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const {i,c,h}=e.target.dataset;
      if (pen) {
        if (paths[contour]?.length>=3 && Number(c)===contour && i==='0') return command('move');
        if (paths[contour]?.length>=256) return;
        snapshot();
        const path=paths[contour]??=[];
        path.push(node(pt.x,pt.y));
        index=path.length-1;
      } else if (i!==undefined) {
        contour=Number(c);index=Number(i);
      } else if (!h) return;
      drag={pt,handle:pen?4:Number(h)||0,start:paths[contour][index].slice(),saved:pen};
      svg.focus({preventScroll:true});
      svg.setPointerCapture(e.pointerId);
      redraw();
    };
    svg.onpointermove=e=>{
      if (!drag) return;
      const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const {start,handle:h}=drag, dx=pt.x-drag.pt.x, dy=pt.y-drag.pt.y;
      if (!drag.saved) {snapshot();drag.saved=true;}
      const p=paths[contour][index]=h?start.slice():move(start,dx,dy);
      if (h) {
        p[h]=clamp(start[h]+dx);p[h+1]=clamp(start[h+1]+dy);
        if (pen || ($('input').checked && !e.altKey)) {
          p[6-h]=clamp(2*p[0]-p[h]);p[7-h]=clamp(2*p[1]-p[h+1]);
        }
      }
      redraw();
    };
    svg.onlostpointercapture=()=>{drag=null;};
    pane.onkeydown=e=>{
      if (drag) return;
      if ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z') {
        e.preventDefault();command(e.shiftKey?'redo':'undo');
      } else if (e.target===svg && paths[contour]) {
        if (e.key==='Delete' || e.key==='Backspace') return command('delete');
        if (!e.key.startsWith('Arrow')) return;
        e.preventDefault();snapshot();
        const step=e.shiftKey?10:1;
        paths[contour][index]=move(paths[contour][index],
          step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),
          step*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
        redraw();
      }
    };
    redraw();
  }
  S.curves={data,validate,contours,split,edit};
})();
