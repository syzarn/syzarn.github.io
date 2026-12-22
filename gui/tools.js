// Reuse the workbench without starting the terminal or loading its document presets.
(function () {
  'use strict';

  const { escapeHTML: esc } = window.SiteCommon;
  const main = document.getElementById('gui-main');
  const editor = document.getElementById('textmanip-workbench');
  const scripts = new Map();
  const tools = new Map();
  let directory, loading, scrollTop = 0, generation = 0;
  const key = id => id === 'unicode' ? 'inspect' : id;
  const titles = {
    count: 'word & character count', prefix: 'line prefixes & suffixes', filter: 'filter lines',
    rev: 'reverse, flip or rotate text', unicode: 'Unicode inspector & escapes',
    mapdiff: 'JSON comparison', unicodemap: 'Unicode character map', bijoy: 'Bijoy (ANSI)',
    zenkaku: 'Japanese width & kana', qrcode: 'QR & 2D codes', barcode: '1D barcodes',
    json: 'JSON formatter & tree', uuid: 'UUID generator & inspector',
    csv: 'CSV & delimited text', table: 'table converter', normalize: 'Unicode normalization'
  };

  function load(...names) {
    return Promise.all(names.map(name => {
      if (!scripts.has(name)) {
        scripts.set(name, new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.async = false; // download together, execute in dependency order
          script.src = '../js/' + name + '.js';
          script.onload = resolve;
          script.onerror = () => reject(Error('could not load ' + name));
          document.head.append(script);
        }));
      }
      return scripts.get(name);
    }));
  }

  async function init() {
    await load('text-engine', 'language-tools', 'ipa-tools', 'bangla-tools', 'research-tools',
      'developer-tools', 'file-tools', 'historical-tools', 'toolbox');
    const engine = window.TextEngine;
    engine.toolsCatalog = engine.toolsCatalog.filter(t => t.id !== 'prescription').map(t => ({
      ...t,
      name: titles[t.id] || t.name,
      category: t.id === 'invoice' ? 'documents' : t.category
    }));
    await load('manual', 'workbench-views', 'workbench');
    for (const tool of engine.toolsCatalog) {
      const id = key(tool.id);
      const summary = id === 'invoice'
        ? 'create invoices, POS receipts and supershop receipts. print or export a PDF.'
        : engine.manual.topic(id)?.summary || tool.desc;
      tools.set(id, { ...tool, id, summary, keywords: [id, tool.id, tool.name, tool.category, summary, tool.desc].join(' ').toLowerCase() });
    }
    const wb = window.textManipWorkbench;
    wb.hooks.allowTool = id => tools.has(key(id));
    wb.hooks.onClose = () => { if (main.hidden) location.hash = 'tools'; };
    wb.hooks.onSelect = id => {
      if (editor.getAttribute('aria-hidden') === 'true') return;
      const route = 'tools/' + key(id);
      // An inspector result can jump directly into the character map.
      if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route);
      document.getElementById('gui-path').textContent = '~/' + route;
      document.title = 'rsh · ' + tools.get(key(id)).name;
    };
    directory = makeDirectory();
  }

  function makeDirectory() {
    const article = document.createElement('article');
    article.className = 'gui-page gui-tools';
    const groups = new Map();
    for (const tool of tools.values()) {
      if (!groups.has(tool.category)) groups.set(tool.category, []);
      groups.get(tool.category).push(tool);
    }
    article.innerHTML = `
      <div class="gui-tools-head">
        <h1>tools <span role="status"></span></h1>
        <div class="gui-tool-filters">
          <input type="search" aria-label="search tools" placeholder="search by name, command or task…" autocomplete="off">
          <select aria-label="tool category">
            <option value="">all categories</option>
            ${Array.from(groups.keys(), name => `<option>${esc(name)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="gui-tool-results"></div>
      <p hidden>no matching tools. <button type="button" class="gui-btn">clear filters</button></p>`;

    const search = article.querySelector('input');
    const category = article.querySelector('select');
    const results = article.querySelector('.gui-tool-results');
    const clear = article.querySelector('button');
    const status = article.querySelector('[role=status]');
    function filter() {
      const words = search.value.toLowerCase().trim().split(/\s+/);
      const sections = [];
      let count = 0;
      for (const [name, entries] of groups) {
        if (category.value && name !== category.value) continue;
        const matches = entries.filter(t => words.every(word => t.keywords.includes(word)));
        if (!matches.length) continue;
        count += matches.length;
        sections.push(`<section><h2>${esc(name)}</h2><div class="gui-tool-grid">
          ${matches.map(t => `<a href="#tools/${esc(t.id)}" class="gui-tool">
            <strong>${esc(t.name)}</strong>
            <span>${esc(t.summary)}</span>
            <code>${esc(t.id)} <span aria-hidden="true">→</span></code>
          </a>`).join('')}
        </div></section>`);
      }
      results.innerHTML = sections.join('');
      status.textContent = count === tools.size ? String(count) : count + ' / ' + tools.size;
      clear.parentElement.hidden = count !== 0;
      if (article.isConnected) main.scrollTop = 0;
    }
    search.oninput = category.onchange = filter;
    search.onkeydown = event => {
      if (event.key === 'Enter' && !event.isComposing) results.querySelector('a')?.click();
    };
    clear.onclick = () => { search.value = category.value = ''; filter(); search.focus(); };
    filter();
    return article;
  }

  function leave() {
    generation++;
    if (directory?.isConnected) scrollTop = main.scrollTop;
    document.querySelector('dialog.manual-dialog[open]')?.close();
    if (!main.hidden) return;
    main.hidden = false;
    document.body.classList.remove('gui-editing');
    const wb = window.textManipWorkbench;
    if (wb.modalEl?.getAttribute('aria-hidden') === 'false') wb.close();
  }

  async function show(request) {
    const current = generation;
    main.innerHTML = '<p role="status">loading tools…</p>';
    try {
      await (loading ||= init());
      if (current !== generation) return;
      const id = key(request);
      if (!tools.has(id)) {
        if (location.hash !== '#tools') history.replaceState(null, '', '#tools');
        main.replaceChildren(directory);
        main.scrollTop = scrollTop;
        return;
      }

      // Keep large libraries off the profile and directory pages.
      const dependencies = {
        invoice: ['jsbarcode.min', 'bwipjs.min', 'qrcodegen', 'html-to-image.min', 'html2canvas.min', 'jspdf.umd.min', 'invoice-generator'],
        qrcode: ['qrcodegen', 'bwipjs.min'],
        barcode: ['jsbarcode.min', 'bwipjs.min'],
        longs: ['long-s/germanlists', 'long-s/splitstring', 'long-s/simpleconversions', 'long-s/germanconversion', 'long-s/long-s'],
        punycode: ['punycode.min'],
        iconv: ['encoding.min']
      };
      await load(...(dependencies[id] || []));
      if (current !== generation) return;
      main.hidden = true;
      document.body.classList.add('gui-editing');
      const wb = window.textManipWorkbench;
      wb.open(id);
      const panel = editor.querySelector('.tm-window');
      panel.removeAttribute('role');
      panel.removeAttribute('aria-label');
      const back = document.getElementById('tm-close-btn');
      back.textContent = '← all tools';
      back.title = 'back to tools (esc)';
    } catch (error) {
      if (current !== generation) return;
      console.error(error);
      leave();
      main.innerHTML = '<p role="alert">could not open tools. <button type="button" class="gui-btn">reload</button></p>';
      main.querySelector('button').onclick = () => location.reload();
    }
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && main.hidden && !event.defaultPrevented &&
        !document.body.classList.contains('gui-drawer-open') && !document.querySelector('dialog[open]')) {
      location.hash = 'tools';
    }
  });
  window.GuiTools = { show, leave };
})();
