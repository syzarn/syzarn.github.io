(function () {
  'use strict';
  if (typeof module !== 'undefined') module.exports = register;
  else window.TextEngine.ipaTools = register;

  function register({ engine, define, table, select, load }) {
    // Both chart layouts and recording metadata are from Pratna Directory.
    const modes = ['simple','detailed'];
    async function chart(mode) {
      const {simple:s,detailed:d} = await load('ipa-data');
      const simple = mode === 'simple';
      const ids = new Map(s.sounds.map(sound => [sound.id,sound]));
      const audio = new Map(s.sounds.map(sound => [sound.symbol,sound.audio]));
      const byId = id => ids.get(id);
      const cell = (sounds, span=1, impossible=false) => ({sounds:sounds.filter(Boolean),span,impossible});
      const places = d.pulmonicPlaces.filter(p => !simple || p.id!=='linguolabial');
      const vowels = d.vowelsGrid.map(v => ({
        name:v.labelEn, bn:v.labelBn,
        cells:['front','central','back'].map(pos => {
          const slot = s.vowels.find(row => row.position.replace('_near','_') === v.height.replace('-','')+'_'+pos);
          return cell(simple ? (slot?.sounds || []).map(byId) : v[pos]);
        })
      }));
      const consonants = simple ? s.pulmonic.map((r,i)=>({
        name:r.name, bn:['স্পর্শ','নাসিক্য','কম্পিত','তাড়িত','ঘর্ষ','পার্শ্বিক ঘর্ষ','নৈকট্য','পার্শ্বিক নৈকট্য'][i],
        cells:r.cells.map(c => cell([byId(c.sound)],c.span,c.impossible))
      })) : d.pulmonicRows.map(r => ({
        name:r.manner, bn:r.mannerBn, cells:r.cells.map(c => cell(c.sounds,c.colspan))
      }));
      const group = (name,bn,sounds) => ({name,bn,cells:[cell(sounds)]});
      const marks = arr => arr.map(m => ({symbol:m.symbol,name:m.en,nameBn:m.bn,mark:true}));
      const sections = [
        {name:'Vowels',bn:'স্বরধ্বনি',headers:[['Front','সম্মুখ'],['Central','কেন্দ্রীয়'],['Back','পশ্চাৎ']],rows:vowels},
        {name:'Pulmonic',bn:'ফুসফুসীয়',headers:places.map(p=>[p.en,p.bn]),span:2,rows:consonants},
        {name:'Non-pulmonic',bn:'অফুসফুসীয়',rows:simple ?
          ['Clicks','Voiced implosives','Ejectives'].map((name,i)=>group(name,['ক্লিক','ঘোষ অন্তঃস্ফোটী','বহিঃস্ফোটী'][i],s.nonpulmonic.map(r=>byId(r[i])))) :
          d.nonpulmonic.map(r=>group(r.category,r.categoryBn,r.sounds))},
        {name:simple ? 'Other' : 'Co-articulated',bn:simple ? 'অন্যান্য' : 'সহোচ্চারিত',rows:simple ?
          [group('Other','অন্যান্য',s.other.map(byId)),group('Affricates','ঘৃষ্ট',s.affricates.map(byId))] :
          d.coarticulated.map(r=>group(r.manner,r.mannerBn,r.sounds))},
        {name:'Diacritics',bn:'ধ্বনিচিহ্ন',rows:[group('Diacritics','ধ্বনিচিহ্ন',marks(s.diacritics))]},
        {name:'Prosody',bn:'স্বরাঘাত ও সুর',rows:[group('Prosody & tone','স্বরাঘাত ও সুর',marks(s.prosody))]}
      ];
      const all = [];
      for (const section of sections) for (const row of section.rows) for (const c of row.cells) {
        c.sounds = c.sounds.map(item => {
          const sound = {...item,section:section.name,audio:item.audio || (!item.mark && audio.get(item.symbol))};
          all.push(sound);
          return sound;
        });
      }
      return {sections,all};
    }
    const matches = (s,q) => [s.symbol,s.name,s.nameBn,s.section].some(x => x?.toLowerCase().includes(q.trim().toLowerCase()));
    const source = s => !s.audio ? '—' : s.audio.startsWith('https:') ? 'Wikimedia' : 'local';
    define('ipa','interactive IPA chart','scripts & typography','browse the International Phonetic Alphabet, play samples and insert symbols.',
      '[simple|detailed] [symbol or name]  ·  ipa opens the chart', { mode:select('chart',modes) }, async (query,{mode}) => {
        const rows = (await chart(mode)).all.filter(s=>matches(s,query)).map(s=>[s.symbol,s.name,s.nameBn,s.section,source(s)]);
        return table(rows.length+' entries · ipa --ui for playback',['IPA','Name','বাংলা','Chart','Audio'],rows);
      },['mode']);

    engine.mountIPA = (pane,wb) => {
      const editor = document.getElementById('tm-textarea');
      const node = (tag,cls='',value='') => {
        const el = document.createElement(tag);
        el.className = cls;
        el.textContent = value;
        return el;
      };
      const button = (label,action) => {
        const b = node('button','tm-btn',label);
        b.type = 'button';
        b.onclick = action;
        return b;
      };
      const picker = (label,list) => {
        const el = node('select','tm-select');
        el.setAttribute('aria-label',label);
        for (const v of list) el.add(new Option(v,v));
        return el;
      };
      const mode = picker('Chart',modes), lang = picker('Language',['English','বাংলা']);
      const search = node('input','tm-input');
      search.type = 'search';
      search.placeholder = 'Find symbol or sound…';
      search.setAttribute('aria-label','Search IPA chart');
      const controls = node('div','tm-control-row tm-ipa-options');
      const categories = node('div','tm-control-row tm-ipa-tabs');
      const content = node('div','tm-ipa-grid');
      const detail = node('div','tm-control-row tm-ipa-detail');
      const label = node('span');
      label.setAttribute('aria-live','polite');
      let current, selection, active, player, version=0, section=0;
      const bn = () => lang.value==='বাংলা';
      function stop() {
        if (player) player.pause();
        if (player) wb.setStatus('Ready');
        player = null;
      }
      function play() {
        stop();
        if (!selection?.audio) return;
        const sample = player = new Audio(engine.assetURL(selection.audio.replace(/^\/assets\//,'assets/')));
        sample.onplaying = () => { if (player===sample) wb.setStatus('Playing ' + selection.symbol); };
        sample.onended = () => { if (player===sample) wb.setStatus('Ready'); };
        sample.play().catch(() => {
          if (player===sample) wb.setStatus('Audio unavailable · '+source(selection));
        });
      }
      function insert() {
        if (!selection) return wb.setStatus('Choose an IPA symbol first');
        wb.saveHistory();
        editor.setRangeText(selection.symbol.replaceAll('◌',''),editor.selectionStart,editor.selectionEnd,'end');
        editor.dispatchEvent(new Event('input'));
        editor.focus();
      }
      const replay = button('replay',play), add = button('insert',insert);
      const toolbar = document.getElementById('tm-run-btn');
      toolbar.textContent = 'copy symbol';
      async function copy() {
        if (!selection) return wb.setStatus('Choose an IPA symbol first');
        try {
          await navigator.clipboard.writeText(selection.symbol.replaceAll('◌',''));
          wb.setStatus('Symbol copied');
        } catch { wb.setStatus('Clipboard unavailable · insert the symbol to copy it manually'); }
      }
      function describe() {
        const s = selection;
        label.textContent = s ? [s.symbol,bn()?s.nameBn:s.name,bn()?s.name:s.nameBn,s.audio ? source(s)+' audio' : (bn()?'রেকর্ডিং নেই':'no recording')].filter(Boolean).join(' · ') :
          (bn()?'শুনতে দাগ দেওয়া চিহ্ন বেছে নিন।':'Select an underlined symbol to hear it.');
        replay.disabled = !s?.audio;
        add.disabled = !s;
      }
      function symbol(s) {
        const el = button(s.symbol,()=>{
          active?.setAttribute('aria-pressed','false');
          active=el;
          el.setAttribute('aria-pressed','true');
          selection=s;
          describe();
          play();
        });
        el.className = 'tm-ipa-key'+(s.audio?' has-sound':'');
        el.title = [s.name,s.nameBn,source(s)].filter(Boolean).join(' · ');
        el.setAttribute('aria-label',s.symbol+' '+el.title);
        el.setAttribute('aria-pressed',String(selection===s));
        if (selection===s) active=el;
        if (s.mark) el.append(node('small','',bn()?s.nameBn:s.name));
        return el;
      }
      function draw() {
        if (!current) return;
        describe();
        add.textContent = bn() ? 'যোগ করুন' : 'insert';
        replay.textContent = bn() ? 'আবার শুনুন' : 'replay';
        search.placeholder = bn() ? 'চিহ্ন বা ধ্বনি খুঁজুন…' : 'Find symbol or sound…';
        const query=search.value.trim();
        categories.replaceChildren(...current.sections.map((part,i)=>{
          const tab=button(bn()?part.bn:part.name,()=>{ section=i; search.value=''; draw(); });
          tab.setAttribute('aria-pressed',String(!query && section===i));
          return tab;
        }));
        if (query) {
          const results=current.all.filter(s=>matches(s,query));
          content.replaceChildren(...results.map(symbol));
          if (!results.length) content.textContent='No matching symbols';
          return;
        }
        const part=current.sections[section];
        const grid=node('table');
        if (part.headers) {
          const head=grid.createTHead().insertRow();
          head.append(node('th','',section===0 ? (bn()?'উচ্চতা':'Height') : (bn()?'প্রকার':'Manner')));
          for (const names of part.headers) {
            const th=node('th','',names[bn()?1:0]);
            th.colSpan=part.span||1;
            head.append(th);
          }
        }
        const body=grid.createTBody();
        for (const row of part.rows) {
          const tr=body.insertRow();
          tr.append(node('th','',bn()?row.bn:row.name));
          for (const c of row.cells) {
            const td=tr.insertCell();
            td.colSpan=c.span;
            if (c.impossible) td.className='impossible';
            td.append(...c.sounds.map(symbol));
          }
        }
        content.replaceChildren(grid);
        content.scrollLeft=content.scrollTop=0;
      }
      async function refresh() {
        stop();
        const request=++version;
        current=selection=null;
        describe();
        content.textContent='Loading chart…';
        try {
          const data = await chart(mode.value);
          if (request!==version) return;
          current=data;
          draw();
        } catch (e) { if(request===version) content.textContent=e.message; }
      }
      controls.append(mode,lang,search);
      detail.append(label,replay,add);
      pane.replaceChildren(controls,categories,detail,content);
      pane.parentElement.scrollTop=0;
      mode.onchange=refresh;
      lang.onchange=search.oninput=draw;
      refresh();
      return {copy,focus(){ mode.focus(); },dispose(){ version++; stop(); }};
    };
  }
})();

