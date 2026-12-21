// Additional workbench views. The engine returns plain text / bytes for terminal use.
(function (engine) {
  'use strict';
  const node=(tag,cls='',text='')=>{
    const el=document.createElement(tag);
    el.className=cls;
    el.textContent=text;
    return el;
  };
  function button(label,action) {
    const el=node('button','tm-btn',label);
    el.type='button';
    el.onclick=action;
    return el;
  }
  const editor=()=>document.getElementById('tm-textarea');
  function download(data,filename,type='application/octet-stream') {
    const link=node('a');
    link.href=URL.createObjectURL(new Blob([data],{type}));
    link.download=filename;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }

  function markdown(wb,controls) {
    const source=editor();
    const preview=node('article','tm-md-preview');
    preview.setAttribute('aria-label','Markdown preview');
    source.parentElement.append(preview);
    const live=controls.querySelector('[name=live]');
    let timer,revision=0;
    function sync() {
      const range=source.scrollHeight-source.clientHeight;
      preview.scrollTop=range>0 ? source.scrollTop/range*(preview.scrollHeight-preview.clientHeight) : 0;
    }
    async function render(id) {
      try {
        const html=await engine.toolbox.run('markdown',source.value);
        if (revision!==id) return;
        // markdown-it escapes raw HTML. Keep generated links and images inert as well.
        const template=node('template');
        template.innerHTML=html;
        for(const img of template.content.querySelectorAll('img')) img.replaceWith(node('span','c-dim','[image · '+img.alt+']'));
        for(const a of template.content.querySelectorAll('a')) {
          a.title=a.getAttribute('href')||'';
          a.removeAttribute('href');
        }
        preview.replaceChildren(template.content);
        if (!html) preview.textContent='Markdown preview';
        sync();
      } catch(e) { if (id===revision) preview.textContent=e.message; }
    }
    function changed() {
      clearTimeout(timer);
      const id=++revision;
      preview.hidden=!live.checked;
      if (live.checked) timer=setTimeout(()=>render(id),100);
    }
    source.addEventListener('scroll',sync);
    live.onchange=changed;
    controls.append(button('download HTML',async()=>{
      try { download('<!doctype html>\n<meta charset="utf-8">\n'+await engine.toolbox.run('markdown',source.value),'document.html','text/html'); }
      catch(e) { wb.setStatus(e.message); }
    }));
    changed();
    return {changed,dispose(){
      revision++;
      clearTimeout(timer);
      source.removeEventListener('scroll',sync);
      preview.remove();
    }};
  }

  function catalog(wb,controls) {
    let timer;
    const query=controls.querySelector('[name=query]');
    const mode=controls.querySelector('[name=mode]');
    function refresh() {
      clearTimeout(timer);
      query.parentElement.hidden=mode?.value==='compose';
      if (!query.parentElement.hidden) timer=setTimeout(()=>wb.runActiveTool(),120);
    }
    controls.addEventListener('input',refresh);
    refresh();
    return {dispose(){ clearTimeout(timer); }};
  }

  function mount(wb,id,controls) {
    if (id==='markdown') return markdown(wb,controls);
    if (id==='cuneiform' || id==='hieroglyph') return catalog(wb,controls);
    if (id==='cron') {
      const expression=()=>['minute','hour','day','month','weekday'].map(k=>controls.querySelector('[name='+k+']').value.trim()).join(' ');
      const apply=button('use schedule',()=>{
        wb.saveHistory();
        editor().value=expression();
        editor().dispatchEvent(new Event('input'));
        wb.runActiveTool();
      });
      controls.append(apply);
    }
    if (id==='color') {
      const picker=node('input');
      picker.type='color';
      picker.value='#3377ee';
      picker.setAttribute('aria-label','Pick a foreground color');
      picker.onchange=()=>{
        wb.saveHistory();
        editor().value=picker.value;
        editor().dispatchEvent(new Event('input'));
        wb.runActiveTool();
      };
      controls.prepend(picker);
    }
  }

  function signButton(wb,sign) {
    const b=button(sign,()=>{
      const source=editor();
      wb.saveHistory();
      source.setRangeText(sign,source.selectionStart,source.selectionEnd,'end');
      source.dispatchEvent(new Event('input'));
      source.focus();
      wb.setStatus('Sign inserted');
    });
    b.classList.add('tm-sign');
    b.title='Insert '+sign;
    return b;
  }

  function hexEditor(wb,data,bar,body) {
    let start=data.start;
    const {bytes,length}=data;
    const label=bar.firstChild;
    const pos=node('input','tm-input tm-hex-jump');
    pos.type='number';
    pos.min=0;
    pos.max=bytes.length-1;
    pos.setAttribute('aria-label','Decimal offset');
    const prev=button('prev',()=>show(Math.max(0,start-length)));
    const next=button('next',()=>show(start+length));
    const go=button('go',()=>{
      const n=pos.valueAsNumber;
      if (Number.isInteger(n) && n>=0 && n<bytes.length) show(n);
      else wb.setStatus('Choose an offset inside the file');
    });
    const save=button('download edited copy',()=>download(bytes,data.filename));
    save.classList.add('tm-binary-download');
    const undo=[];
    const revert=button('undo row',()=>{
      const last=undo.pop();
      bytes.set(last.original,last.offset);
      show(last.start);
    });
    // Commit only complete rows, never save a partially typed byte.
    function validate() {
      const invalid=!!body.querySelector('[aria-invalid=true]');
      prev.disabled=invalid || start===0;
      next.disabled=invalid || start+length>=bytes.length;
      go.disabled=save.disabled=invalid;
      revert.disabled=invalid || undo.length===0;
    }
    function show(offset) {
      pos.value=start=offset;
      const view=data.page(bytes,start,length);
      label.textContent=view.summary;
      const table=node('table','tm-hex');
      const header=table.createTHead().insertRow();
      for (const title of view.columns) header.append(node('th','',title));
      const rows=table.createTBody();
      for (const [address,hex,ascii] of view.rows) {
        const tr=rows.insertRow();
        tr.insertCell().textContent=address;
        const cell=node('input','tm-input');
        const base=parseInt(address,16);
        cell.value=hex;
        cell.setAttribute('aria-label','Bytes at '+address);
        cell.spellcheck=false;
        tr.insertCell().append(cell);
        const preview=tr.insertCell();
        preview.textContent=ascii;
        cell.oninput=()=>{
          let valid=false;
          try { valid=data.parseHex(cell.value).length===ascii.length; } catch {}
          cell.setAttribute('aria-invalid',String(!valid));
          if (!valid) wb.setStatus('Expected '+ascii.length+' bytes at '+address);
          validate();
        };
        cell.onchange=()=>{
          if (cell.getAttribute('aria-invalid')==='true') return;
          const original=bytes.slice(base,base+ascii.length);
          const row=data.parseHex(cell.value);
          if (data.dump(original)!==data.dump(row)) {
            undo.push({original,offset:base,start});
            bytes.set(row,base);
          }
          cell.value=data.dump(row);
          preview.textContent=data.ascii(row);
          wb.setStatus('Edited in memory · download to keep changes');
          validate();
        };
        cell.onkeydown=e=>{
          if (e.key==='Enter') cell.blur();
          if (e.key==='Escape') {
            e.stopPropagation();
            cell.value=data.dump(bytes.subarray(base,base+ascii.length));
            cell.removeAttribute('aria-invalid');
            validate();
          }
        };
      }
      body.replaceChildren(table);
      body.scrollTop=0;
      validate();
    }
    bar.replaceChildren(label,prev,next,pos,go,revert,save);
    show(start);
  }
  engine.workbenchViews={mount,hexEditor,signButton,download};
})(window.TextEngine);

