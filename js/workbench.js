/*
 * The text manipulation workbench: the site's tool UI (count, replace, unicode map,
 * barcodes, invoice and prescription generators, ...). It renders into
 * #textmanip-workbench.
 *
 * Load after common.js, text-engine.js and the tool libraries. The host page sets
 * textManipWorkbench.hooks to react to the workbench opening and closing.
 */
(function () {
  'use strict';

  const { escapeHTML } = window.SiteCommon;

  function buildEncodingSelectOptions(selectedVal = 'UTF-8', includeAuto = false, includeUnicode = false) {
    let out = '';
    if (includeAuto) {
      const isAuto = String(selectedVal).toUpperCase() === 'AUTO';
      out += `<option value="AUTO"${isAuto ? ' selected' : ''}>auto detect</option>`;
    }
    if (window.TextEngine && typeof window.TextEngine.getSupportedEncodings === 'function') {
      const groups = window.TextEngine.getSupportedEncodings();
      for (const grp of groups) {
        out += `<optgroup label="${escapeHTML(grp.category)}">`;
        if (grp.category === 'Unicode' && includeUnicode) {
          out += `<option value="UNICODE"${String(selectedVal).toUpperCase() === 'UNICODE' ? ' selected' : ''}>Unicode String (JavaScript text)</option>`;
        }
        for (const enc of grp.encodings) {
          const isSel = (enc.id === selectedVal || (enc.aliases && enc.aliases.includes(selectedVal)));
          out += `<option value="${escapeHTML(enc.id)}"${isSel ? ' selected' : ''}>${escapeHTML(enc.name || enc.id)}</option>`;
        }
        out += `</optgroup>`;
      }
    } else {
      out += `
        <optgroup label="Unicode">
          <option value="UTF-8">UTF-8</option>
          <option value="UTF-16LE">UTF-16LE</option>
          <option value="UTF-16BE">UTF-16BE</option>
        </optgroup>
        <optgroup label="Windows Code Pages">
          <option value="WINDOWS-1252">Windows-1252 (Western European)</option>
          <option value="WINDOWS-1250">Windows-1250 (Central European)</option>
          <option value="WINDOWS-1251">Windows-1251 (Cyrillic)</option>
        </optgroup>
        <optgroup label="ISO-8859 Standards">
          <option value="ISO-8859-1">ISO-8859-1 (Latin-1)</option>
          <option value="ISO-8859-15">ISO-8859-15 (Latin-9 with Euro)</option>
        </optgroup>
        <optgroup label="OEM / DOS">
          <option value="CP437">CP437 (IBM PC / MS-DOS US)</option>
        </optgroup>
        <optgroup label="East Asian (CJK)">
          <option value="SHIFT_JIS">Shift_JIS (Japanese)</option>
          <option value="EUC-JP">EUC-JP</option>
          <option value="GBK">GBK (Simplified Chinese)</option>
          <option value="BIG5">Big5 (Traditional Chinese)</option>
          <option value="EUC-KR">EUC-KR (Korean)</option>
        </optgroup>
        <optgroup label="ASCII">
          <option value="ASCII">US-ASCII</option>
        </optgroup>
      `;
    }
    return out;
  }

  const toolbox = window.TextEngine.toolbox;
  const views = window.TextEngine.workbenchViews;
  const isGraphics = id => window.TextEngine.graphics.some(t => t.id === id);
  const studios = new Map();
  function loadStudio(folder) {
    if (studios.has(folder)) return studios.get(folder);
    const modules = folder === 'graphics' ? ['engine.js','identity.js','palette.js','details.js','studio.js','studio.css'] :
      ['renderer.js','curves.js','arrange.js','effects.js','fonts.js','svg.js','import.js','workflow.js',
       'formats.js','production.js','scenes.js','studio.js','studio.css'];
    const ready = Promise.all(modules.map(file =>
      new Promise((resolve, reject) => {
        const css = file.endsWith('.css');
        const el = document.createElement(css ? 'link' : 'script');
        if (css) el.rel = 'stylesheet';
        else el.async = false;
        el[css ? 'href' : 'src'] = window.TextEngine.assetURL('js/' + folder + '/' + file);
        el.onload = resolve;
        el.onerror = () => reject(Error('could not load ' + file));
        document.head.append(el);
      })
    )).then(() => {
      const studio = folder === 'graphics' ? window.GraphicsStudio : window.IconStudio;
      studio.modules = modules;
      return studio;
    }).catch(error => { studios.delete(folder); throw error; });
    studios.set(folder, ready);
    return ready;
  }
  const toolKey = id => id === 'unicode' ? 'inspect' : id;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderFields(pane, tool) {
    const controls = element('div', 'tm-control-row tm-tool-fields');
    const description = element('div', 'tm-tool-description', tool.desc);
    const result = element('div', 'tm-result');
    result.id = 'tm-result';
    result.hidden = true;
    for (const [key, field] of Object.entries(tool.fields)) {
      const label = element('label', '', field.label);
      const input = element(field.choices ? 'select' : field.type === 'textarea' ? 'textarea' : 'input',
        field.choices ? 'tm-select' : field.type === 'checkbox' ? '' : 'tm-input');
      input.id = (tool.id === 'inspect' ? 'tm-uni-' : 'tm-' + tool.id + '-') + key;
      input.name = key;
      if (field.choices) {
        for (const choice of field.choices) input.add(new Option(choice.replaceAll('_', ' '), choice));
      } else if (field.type === 'textarea') {
        input.rows = 3;
        label.className = 'tm-second-text';
      } else input.type = field.type;
      if (field.type === 'checkbox') input.checked = field.value;
      else if (field.type !== 'file') input.value = field.value;
      if (field.type === 'file' && ['glyph','fontinfo'].includes(tool.id)) input.accept = '.ttf,.otf,.woff,.woff2';
      label.append(input);
      controls.append(label);
    }
    if (tool.fields.file) {
      const clear = element('button', 'tm-btn', ['fontinfo','glyph'].includes(tool.id) ? 'use sample' : 'use text');
      clear.type = 'button';
      clear.onclick = () => {
        controls.querySelector('[name=file]').value = '';
        textManipWorkbench.activeRun = null;
        result.hidden = true;
      };
      controls.append(clear);
    }
    function sync() {
      result.hidden = true;
      if (tool.id === 'inspect') {
        controls.querySelector('[name=skip]').parentElement.hidden = controls.querySelector('[name=format]').value === 'inspect';
      }
      if (tool.id === 'uuid') {
        controls.querySelector('[name=count]').parentElement.hidden = controls.querySelector('[name=mode]').value !== 'generate';
      }
    }
    controls.oninput = () => {
      textManipWorkbench.activeRun = null;
      textManipWorkbench.setStatus('ready');
      sync();
      textManipWorkbench.queuePhonetic();
    };
    sync();
    pane.replaceChildren(controls, description, result);
    textManipWorkbench.view = views.mount(textManipWorkbench, tool.id, controls);
    pane.parentElement.scrollTop = 0;
  }

  // Expand children on demand so large JSON documents don't create thousands of hidden nodes.
  function jsonBranch(key, value, root = false) {
    if (value === null || typeof value !== 'object') return element('div', '', key + ' = ' + JSON.stringify(value));
    const keys = Object.keys(value);
    const branch = element('details');
    const kind = Array.isArray(value) ? 'array' : 'object';
    branch.append(element('summary', '', key + ' · ' + kind + ' (' + keys.length + ')'));
    const populate = () => {
      if (branch.childElementCount > 1) return;
      for (const k of keys) branch.append(jsonBranch(k, value[k]));
    };
    branch.ontoggle = () => { if (branch.open) populate(); };
    if (root) { branch.open = true; populate(); }
    return branch;
  }

  function displayResult(wb, outcome) {
    const panel = document.getElementById('tm-result');
    const text = typeof outcome === 'string' ? outcome : outcome.text;
    const bar = element('div', 'tm-result-bar');
    const body = element('div', 'tm-result-body');
    bar.append(element('span', '', outcome.summary || 'result'));
    const copy = element('button', 'tm-btn', 'copy result');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
        wb.setStatus('result copied');
      } catch { wb.setStatus('clipboard unavailable. use result to select and copy.'); }
    };
    const use = element('button', 'tm-btn', 'use result');
    use.onclick = () => {
      wb.saveHistory();
      const editor = document.getElementById('tm-textarea');
      editor.value = text;
      editor.dispatchEvent(new Event('input'));
      editor.focus();
      wb.setStatus('result moved to editor');
    };
    bar.append(copy, use);
    if (outcome.bytes && outcome.kind !== 'hex') {
      const save = element('button','tm-btn','download cleaned copy');
      save.classList.add('tm-binary-download');
      save.onclick = () => views.download(outcome.bytes,outcome.filename);
      bar.append(save);
    }
    if (outcome.kind === 'hex') views.hexEditor(wb,outcome,bar,body);
    else if (outcome.rows) {
      const table = element('table');
      const header = table.createTHead().insertRow();
      for (const col of outcome.columns) header.append(element('th', '', col));
      const tbody = table.createTBody();
      let shown = 0;
      const more = element('button', 'tm-btn', 'show more');
      function page() {
        const end = Math.min(shown + 100, outcome.rows.length);
        while (shown < end) {
          const tr = tbody.insertRow();
          outcome.rows[shown++].forEach((value, i) => {
            const cell = tr.insertCell();
            if (outcome.columns[i] === 'Sign') {
              cell.append(views.signButton(wb,value));
            } else if (outcome.columns[i] === 'Readings' && value.length > 65 && window.innerWidth <= 768) {
              const readings = element('details');
              const list = value.split(', ');
              readings.append(element('summary','',list.slice(0,5).join(', ')+' …'),element('div','',list.slice(5).join(', ')));
              cell.append(readings);
            } else if (wb.activeToolId === 'color' && i === 0) {
              const swatch = element('span','tm-swatch');
              swatch.style.backgroundColor = value;
              cell.append(swatch,value);
            } else if (outcome.columns[i] === 'Code' && /^U\+[0-9A-F]+$/.test(value)) {
              const jump = element('button', 'tm-code-link', value);
              jump.title = 'view in Unicode map';
              jump.onclick = () => {
                wb.selectTool('unicodemap');
                document.getElementById('tm-unimap-goto-input').value = value;
                document.getElementById('tm-unimap-goto-btn').click();
              };
              cell.append(jump);
            } else {
              cell.textContent = value;
              if (outcome.columns[i] === 'Keyword') cell.className = 'c-accent ansi-bold';
            }
          });
        }
        more.hidden = shown === outcome.rows.length;
        more.textContent = 'show more (' + shown + ' of ' + outcome.rows.length + ')';
      }
      more.onclick = page;
      page();
      body.append(table, more);
    } else if (Object.hasOwn(outcome, 'tree')) {
      body.append(jsonBranch('$', outcome.tree, true));
    } else body.append(element('pre', '', text));
    panel.replaceChildren(bar, body);
    panel.hidden = false;
    if (wb.activeToolId !== 'bnphonetic') panel.scrollIntoView?.({ block: 'nearest' });
  }

  async function runToolbox(wb, tool, text, run) {
    const opts = {};
    for (const input of document.querySelectorAll('.tm-tool-fields [name]')) {
      opts[input.name] = input.type === 'file' ? input.files[0] : input.type === 'checkbox' ? input.checked : input.value;
    }
    document.getElementById('tm-result').hidden = true;
    wb.setStatus('running ' + tool.id + '…');
    const browsing = tool.id === 'cuneiform' || (tool.id === 'hieroglyph' && opts.mode === 'search');
    const outcome = await toolbox.run(tool.id, browsing ? '' : text, opts);
    if (wb.activeRun !== run || (!browsing && document.getElementById('tm-textarea').value !== text)) return;
    displayResult(wb, outcome);
    wb.setStatus(tool.id + ' complete');
  }

  const textManipWorkbench = {
    // set by the host page: what opening and closing the workbench mean there
    hooks: { onOpen() { }, onClose() { } },

    modalEl: null,
    activeToolId: 'count',
    history: [],
    historyIndex: -1,
    wrapMode: 'off',
    isSidebarCollapsed: false,

    init() {
      this.modalEl = document.getElementById('textmanip-workbench');
      if (!this.modalEl || this.modalEl.dataset.initialized) return;
      this.modalEl.dataset.initialized = 'true';

      const categories = {};
      if (window.TextEngine && window.TextEngine.toolsCatalog) {
        window.TextEngine.toolsCatalog.forEach(tool => {
          if (!categories[tool.category]) categories[tool.category] = [];
          categories[tool.category].push(tool);
        });
      }

      let sidebarHtml = '';
      for (const [catName, tools] of Object.entries(categories)) {
        sidebarHtml += `<div class="tm-cat-title">${escapeHTML(catName)}</div>`;
        for (const t of tools) {
          sidebarHtml += `<button type="button" class="tm-tool-item ${t.id === this.activeToolId ? 'active' : ''}" data-tool-id="${escapeHTML(t.id)}"><span>${escapeHTML(t.name)}</span></button>`;
        }
      }

      this.modalEl.innerHTML = `
        <div class="tm-window" role="dialog" aria-label="text manipulation workbench">
          <div class="tm-header">
            <div class="tm-header-left">
              <button type="button" class="tm-sidebar-toggle-btn" id="tm-sidebar-toggle" title="toggle tools sidebar" aria-label="toggle tools sidebar" aria-expanded="true">
                <span class="tm-sidebar-toggle-icon">◀︎</span>
                <span class="tm-sidebar-toggle-label">tools</span>
              </button>
              <div class="tm-title">
                <span class="tm-title-name">text manipulation workbench</span>
                <span class="tm-badge" id="tm-active-tool-badge">count characters words sentences lines</span>
              </div>
            </div>
            <button type="button" class="tm-btn" id="tm-help-btn" aria-haspopup="dialog">help</button>
            <button type="button" class="tm-close-btn" id="tm-close-btn" title="close workbench (esc)">✕︎ close [esc]</button>
          </div>
          <div class="tm-body">
            <div class="tm-sidebar-backdrop" id="tm-sidebar-backdrop" title="close sidebar"></div>
            <div class="tm-sidebar" id="tm-sidebar">
              <div class="tm-sidebar-header">
                <span class="tm-sidebar-heading">all tools</span>
                <button type="button" class="tm-sidebar-collapse-btn" id="tm-sidebar-collapse-btn" title="collapse sidebar" aria-label="Collapse sidebar">◀︎</button>
              </div>
              <input type="search" class="tm-input" id="tm-tool-search" aria-label="find tools" placeholder="find a tool…">
              <div class="tm-sidebar-scroll">
                ${sidebarHtml}
              </div>
            </div>
            <div class="tm-main">
              <div class="tm-toolbar">
                <div class="tm-toolbar-group">
                  <label class="tm-btn" style="cursor:pointer;">
                    load file
                    <input type="file" id="tm-file-input" style="display:none;">
                  </label>
                  <button type="button" class="tm-btn" id="tm-save-btn">save file</button>
                  <button type="button" class="tm-btn" id="tm-copy-btn">copy</button>
                  <button type="button" class="tm-btn" id="tm-undo-btn">undo</button>
                  <button type="button" class="tm-btn" id="tm-clear-btn">clear</button>
                </div>
                <div class="tm-toolbar-group">
                  <button type="button" class="tm-btn" id="tm-wrap-btn">wrap: off</button>
                  <button type="button" class="tm-btn tm-btn-primary" id="tm-run-btn">▶︎ run tool</button>
                </div>
              </div>
              <div class="tm-editor-area">
                <textarea class="tm-line-counter" id="tm-line-counter" readonly wrap="off" tabindex="-1">1.</textarea>
                <textarea class="tm-textarea" id="tm-textarea" placeholder="enter or paste text here, or load a file..." wrap="off" spellcheck="false"></textarea>
              </div>
              <div class="tm-controls-pane" id="tm-controls-pane">
                <div id="tm-controls-content"></div>
              </div>
              <div class="tm-stats-bar">
                <div class="tm-stats-items">
                  <div class="tm-stats-item">chars: <span id="tm-stat-chars">0</span></div>
                  <div class="tm-stats-item">words: <span id="tm-stat-words">0</span></div>
                  <div class="tm-stats-item">sentences: <span id="tm-stat-sent">0</span></div>
                  <div class="tm-stats-item">lines: <span id="tm-stat-lines">0</span></div>
                  <div class="tm-stats-item">bytes: <span id="tm-stat-bytes">0</span></div>
                </div>
                <div id="tm-status-msg" role="status" style="color: var(--accent-color);">ready</div>
              </div>
            </div>
          </div>
        </div>
      `;

      const closeBtn = document.getElementById('tm-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', () => this.close());

      const toggleBtn = document.getElementById('tm-sidebar-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleSidebar();
        });
      }

      const sidebarCollapseBtn = document.getElementById('tm-sidebar-collapse-btn');
      if (sidebarCollapseBtn) {
        sidebarCollapseBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.collapseSidebar(true);
        });
      }

      const backdrop = document.getElementById('tm-sidebar-backdrop');
      if (backdrop) {
        backdrop.addEventListener('click', () => {
          this.collapseSidebar(true);
        });
      }

      const sidebar = document.getElementById('tm-sidebar');
      const search = document.getElementById('tm-tool-search');
      search.oninput = () => {
        const term = search.value.trim().toLowerCase();
        let heading;
        for (const child of sidebar.querySelector('.tm-sidebar-scroll').children) {
          if (child.classList.contains('tm-cat-title')) {
            heading = child;
            heading.hidden = true;
          } else {
            const keywords = child.dataset.toolId + ' ' + child.textContent + ' ' + heading.textContent;
            child.hidden = !keywords.toLowerCase().includes(term);
            if (!child.hidden) heading.hidden = false;
          }
        }
      };
      search.onkeydown = e => {
        if (e.key === 'Enter') sidebar.querySelector('.tm-tool-item:not([hidden])')?.click();
      };
      if (sidebar) {
        sidebar.addEventListener('click', (e) => {
          const item = e.target.closest('.tm-tool-item');
          if (item && item.dataset.toolId) {
            this.selectTool(item.dataset.toolId, true);
          }
        });
      }

      const textarea = document.getElementById('tm-textarea');
      const lineCounter = document.getElementById('tm-line-counter');
      if (textarea && lineCounter) {
        textarea.addEventListener('input', () => {
          this.updateLineCounter();
          this.updateStats();
          this.queuePhonetic();
        });
        textarea.addEventListener('scroll', () => {
          lineCounter.scrollTop = textarea.scrollTop;
        });
      }

      const runBtn = document.getElementById('tm-run-btn');
      if (runBtn) runBtn.addEventListener('click', () => this.runActiveTool());

      const undoBtn = document.getElementById('tm-undo-btn');
      if (undoBtn) undoBtn.addEventListener('click', () => this.undo());

      const clearBtn = document.getElementById('tm-clear-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          if (textarea && textarea.value) {
            this.saveHistory();
            textarea.value = '';
            this.updateLineCounter();
            this.updateStats();
          }
        });
      }

      const copyBtn = document.getElementById('tm-copy-btn');
      if (copyBtn && textarea) {
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(textarea.value).then(() => {
            this.setStatus('text copied to clipboard');
          }).catch(() => {
            textarea.select();
            document.execCommand('copy');
            this.setStatus('text copied');
          });
        });
      }

      const wrapBtn = document.getElementById('tm-wrap-btn');
      if (wrapBtn && textarea) {
        wrapBtn.addEventListener('click', () => {
          if (this.wrapMode === 'off') {
            this.wrapMode = 'on';
            textarea.setAttribute('wrap', 'soft');
            wrapBtn.textContent = 'wrap: on';
          } else {
            this.wrapMode = 'off';
            textarea.setAttribute('wrap', 'off');
            wrapBtn.textContent = 'wrap: off';
          }
          this.updateLineCounter();
        });
      }

      const fileInput = document.getElementById('tm-file-input');
      if (fileInput) {
        fileInput.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (file && toolbox.tools[this.activeToolId]?.fields.file) {
            const raw = document.getElementById('tm-' + this.activeToolId + '-file');
            raw.files = fileInput.files;
            raw.dispatchEvent(new Event('input', { bubbles: true }));
            fileInput.value = '';
            this.setStatus('ready · ' + file.name);
            return;
          }
          if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              if (textarea) {
                this.saveHistory();
                textarea.value = ev.target.result;
                this.updateLineCounter();
                this.updateStats();
                this.setStatus(`loaded ${file.name} (${file.size} bytes)`);
              }
            };
            reader.readAsText(file);
          }
        });
      }

      const saveBtn = document.getElementById('tm-save-btn');
      if (saveBtn && textarea) {
        saveBtn.addEventListener('click', () => {
          const binary = document.querySelector('#tm-result:not([hidden]) .tm-binary-download');
          if (binary) {
            if (binary.disabled) this.setStatus('fix invalid hex rows before saving');
            else binary.click();
            return;
          }
          const blob = new Blob([textarea.value], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'manipulated_text.txt';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          this.setStatus('saved as manipulated_text.txt');
        });
      }

      this.selectTool(this.activeToolId, false);
      this.setSidebarCollapsed(false);
    },

    setSidebarCollapsed(collapsed) {
      this.isSidebarCollapsed = !!collapsed;
      if (!this.modalEl) return;
      const win = this.modalEl.querySelector('.tm-window');
      if (win) {
        win.classList.toggle('tm-sidebar-collapsed', this.isSidebarCollapsed);
      }
      const toggleBtn = document.getElementById('tm-sidebar-toggle');
      if (toggleBtn) {
        const icon = toggleBtn.querySelector('.tm-sidebar-toggle-icon');
        const label = toggleBtn.querySelector('.tm-sidebar-toggle-label');
        if (this.isSidebarCollapsed) {
          if (icon) icon.textContent = '▶︎';
          if (label) label.textContent = 'tools';
          toggleBtn.title = 'expand tools sidebar';
          toggleBtn.setAttribute('aria-expanded', 'false');
          toggleBtn.classList.add('collapsed');
        } else {
          if (icon) icon.textContent = '◀︎';
          if (label) label.textContent = 'tools';
          toggleBtn.title = 'collapse tools sidebar';
          toggleBtn.setAttribute('aria-expanded', 'true');
          toggleBtn.classList.remove('collapsed');
        }
      }
    },

    toggleSidebar() {
      this.setSidebarCollapsed(!this.isSidebarCollapsed);
    },

    collapseSidebar(collapsed = true) {
      this.setSidebarCollapsed(collapsed);
    },

    open(toolId = 'count', initialText = '') {
      if (this.hooks.allowTool && !this.hooks.allowTool(toolId)) return;
      this.init();
      if (!this.modalEl) return;
      this.modalEl.style.display = 'flex';
      this.modalEl.setAttribute('aria-hidden', 'false');
      this.hooks.onOpen();

      const textarea = document.getElementById('tm-textarea');
      if (textarea && initialText) {
        textarea.value = initialText;
      }
      if (toolId) {
        this.selectTool(toolId, false);
      }
      const category = toolbox.tools[toolId]?.category;
      const narrowTool = ['files & development','historical writing'].includes(category) && window.innerWidth <= 768;
      this.setSidebarCollapsed(narrowTool || isGraphics(toolId) || ['icon','ipa','markdown','cuneiform','hieroglyph','hex'].includes(toolId));
      this.updateLineCounter();
      this.updateStats();
      if (toolId === 'ipa') this.ipa?.focus();
      else textarea?.focus();
    },

    close() {
      this.disposeTool();
      this.activeRun = null;
      if (this.modalEl) {
        this.modalEl.style.display = 'none';
        this.modalEl.setAttribute('aria-hidden', 'true');
      }
      this.hooks.onClose();
    },

    // image chosen as a centre logo in the 2D matrix tool: { href, image, width, height, name }
    qrLogo: null,

    // adds the logo options to a 2D-code options object when a logo is loaded and the symbology can carry one
    applyQrLogo(type, opts) {
      const logo = this.qrLogo;
      if (!logo || !window.TextEngine || !window.TextEngine.logoSupport(type).supported) return;
      const sizeEl = document.getElementById('tm-qr-logo-size');
      const padEl = document.getElementById('tm-qr-logo-pad');
      opts.logo = {
        href: logo.href,
        image: logo.image,
        width: logo.width,
        height: logo.height,
        size: sizeEl ? parseInt(sizeEl.value, 10) || 40 : 40,
        padding: padEl ? parseInt(padEl.value, 10) : 1
      };
      const eccEl = document.getElementById('tm-qr-logo-ecc');
      if (type === 'qr' && eccEl && eccEl.checked) opts.ecc = 'high';
    },

    setStatus(msg) {
      const el = document.getElementById('tm-status-msg');
      if (el) {
        el.textContent = msg;
        clearTimeout(this.statusTimer);
        this.statusTimer = setTimeout(() => {
          if (el.textContent === msg) el.textContent = 'ready';
        }, 4000);
      }
    },

    saveHistory() {
      const textarea = document.getElementById('tm-textarea');
      if (!textarea) return;
      if (this.historyIndex < this.history.length - 1) {
        this.history = this.history.slice(0, this.historyIndex + 1);
      }
      this.history.push(textarea.value);
      if (this.history.length > 30) this.history.shift();
      this.historyIndex = this.history.length - 1;
    },

    undo() {
      const textarea = document.getElementById('tm-textarea');
      if (!textarea) return;
      if (this.historyIndex >= 0 && this.history[this.historyIndex] !== undefined) {
        textarea.value = this.history[this.historyIndex];
        this.historyIndex--;
        this.updateLineCounter();
        this.updateStats();
        this.setStatus('undo applied');
      } else {
        this.setStatus('no more undo history');
      }
    },

    disposeTool() {
      this.view?.dispose?.();
      this.view = null;
      this.ipa?.dispose();
      this.ipa = null;
      clearTimeout(this.phoneticTimer);
    },

    queuePhonetic() {
      clearTimeout(this.phoneticTimer);
      if (this.activeToolId !== 'bnphonetic' || !document.getElementById('tm-bnphonetic-live')?.checked) return;
      this.phoneticTimer = setTimeout(() => this.runActiveTool(), 120);
    },

    selectTool(toolId, autoCollapse = true) {
      if (this.hooks.allowTool && !this.hooks.allowTool(toolId)) return;
      this.disposeTool();
      if (toolId === 'inspect') toolId = 'unicode';
      this.activeToolId = toolId;
      document.getElementById('tm-textarea').placeholder = 'enter or paste text here, or load a file...';
      document.getElementById('tm-help-btn').dataset.manual = toolKey(toolId);
      this.activeRun = null;
      this.setStatus('ready');
      const items = document.querySelectorAll('.tm-tool-item');
      items.forEach(el => {
        if (el.dataset.toolId === toolId) {
          el.classList.add('active');
          const badge = document.getElementById('tm-active-tool-badge');
          if (badge) badge.textContent = el.textContent.trim();
        } else {
          el.classList.remove('active');
        }
      });

      document.getElementById('tm-run-btn').textContent = '▶︎ run tool';
      document.getElementById('tm-file-input').accept = ['fontinfo','glyph'].includes(toolId) ? '.ttf,.otf,.woff,.woff2' : '';
      this.renderToolControls(toolId);
      if (this.modalEl) {
        const win = this.modalEl.querySelector('.tm-window');
        if (win) {
          win.classList.toggle('tm-tool-ipa', toolId === 'ipa');
          win.classList.toggle('tm-tool-icon', toolId === 'icon');
          win.classList.toggle('tm-tool-graphics', isGraphics(toolId));
          win.classList.toggle('tm-tool-markdown', toolId === 'markdown');
          win.classList.toggle('tm-tool-browser', ['cuneiform','hieroglyph','hex'].includes(toolId));
          win.classList.toggle('tm-tool-signs', ['cuneiform','hieroglyph'].includes(toolId));
          win.classList.toggle('tm-tool-unicodemap', toolId === 'unicodemap');
          win.classList.toggle('tm-tool-invoice', toolId === 'invoice' || toolId === 'receipt' || toolId === 'inv');
          win.classList.toggle('tm-tool-prescription', toolId === 'prescription' || toolId === 'rx' || toolId === 'pad' || toolId === 'clinical');

          const isSymbology = toolId === 'qrcode' || toolId === 'qr' || toolId === 'barcode' || toolId === 'bc';
          win.classList.toggle('tm-tool-symbology', isSymbology);

          const vastTools = ['diff', 'mapdiff', 'decayfmt', 'replace', 'encrypt', 'iconv', 'filter', 'sort', 'seq', 'comb', 'perm', 'zenkaku', 'punycode'];
          const isVast = vastTools.includes(toolId);
          win.classList.toggle('tm-vast-params', isVast && !isSymbology && toolId !== 'invoice' && toolId !== 'prescription');
        }
      }

      if (autoCollapse) {
        this.collapseSidebar(true);
      }
      this.hooks.onSelect?.(toolId);
    },

    updateLineCounter() {
      const textarea = document.getElementById('tm-textarea');
      const counter = document.getElementById('tm-line-counter');
      if (!textarea || !counter) return;

      if (this.wrapMode === 'on') {
        counter.value = '';
        return;
      }

      const lines = textarea.value.split('\n').length;
      const numbers = [];
      for (let i = 1; i <= lines; i++) {
        numbers.push(i + '.');
      }
      counter.value = numbers.join('\n');
      counter.scrollTop = textarea.scrollTop;
    },

    updateStats() {
      const result = document.getElementById('tm-result');
      this.view?.changed?.();
      if (result && this.activeToolId !== 'cuneiform' && document.getElementById('tm-hieroglyph-mode')?.value !== 'search') result.hidden = true;
      const textarea = document.getElementById('tm-textarea');
      if (!textarea || !window.TextEngine) return;
      const stats = window.TextEngine.count(textarea.value);
      const charsEl = document.getElementById('tm-stat-chars');
      const wordsEl = document.getElementById('tm-stat-words');
      const sentEl = document.getElementById('tm-stat-sent');
      const linesEl = document.getElementById('tm-stat-lines');
      const bytesEl = document.getElementById('tm-stat-bytes');
      if (charsEl) charsEl.textContent = stats.characters;
      if (wordsEl) wordsEl.textContent = stats.words;
      if (sentEl) sentEl.textContent = stats.sentences;
      if (linesEl) linesEl.textContent = stats.lines;
      if (bytesEl) bytesEl.textContent = stats.bytes;
    },

    renderToolControls(toolId) {
      const pane = document.getElementById('tm-controls-content');
      if (!pane) return;

      const tool = toolbox.tools[toolKey(toolId)];
      if (toolId === 'icon' || isGraphics(toolId)) {
        pane.innerHTML = '<div role="status">loading studio…</div>';
        const pending = this.view = {};
        loadStudio(toolId === 'icon' ? 'icon' : 'graphics').then(async studio => {
          if (this.view === pending && toolId === 'palette') await studio.palette.load();
          if (this.view === pending) this.view = studio.mount(pane, toolId, this);
        }).catch(error => {
          if (this.view === pending) pane.textContent = error.message;
        });
        return;
      }
      if (toolId === 'ipa') { this.ipa = window.TextEngine.mountIPA(pane, this); return; }
      if (tool) return renderFields(pane, tool);
      let html = '';
      switch (toolId) {
        case 'count':
          html = `
            <div class="tm-control-row">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-cnt-no-space"> exclude spaces</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-cnt-skip-html"> skip HTML tags</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-cnt-freq" checked> calculate word frequency</label>
            </div>
            <div class="tm-control-row">
              <span>custom search query:</span>
              <input type="text" class="tm-input" id="tm-cnt-query" placeholder="enter word or phrase to count" style="width: 260px;">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-cnt-case"> case sensitive</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-cnt-regex"> regex</label>
            </div>
          `;
          break;
        case 'replace':
          html = `
            <div class="tm-control-row">
              <span>find:</span>
              <input type="text" class="tm-input" id="tm-rep-find" placeholder="text or regex to find" style="flex:1; min-width:180px;">
              <span>replace with:</span>
              <input type="text" class="tm-input" id="tm-rep-with" placeholder="replacement string" style="flex:1; min-width:180px;">
            </div>
            <div class="tm-control-row">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-rep-global" checked> global</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-rep-case"> case sensitive</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-rep-regex"> regex</label>
            </div>
          `;
          break;
        case 'case':
          html = `
            <div class="tm-control-row">
              <span>target case format:</span>
              <select class="tm-select" id="tm-case-mode">
                <option value="upper">UPPERCASE</option>
                <option value="lower">lowercase</option>
                <option value="title">title case (first letter of each word)</option>
                <option value="sentence">sentence case (first letter of each sentence)</option>
                <option value="camel">camelCase</option>
                <option value="snake">snake_case</option>
                <option value="kebab">kebab-case</option>
                <option value="random">rAnDoM cAsE</option>
                <option value="inverse">iNVERT cASE</option>
              </select>
            </div>
          `;
          break;
        case 'unaccent':
          html = `
            <div class="tm-control-row">
              <span>strip accents and diacritics from text (e.g. é → e, ñ → n, ü → u, ç → c, ø → o).</span>
            </div>
          `;
          break;
        case 'trim':
          html = `
            <div class="tm-control-row">
              <span>mode:</span>
              <label class="tm-radio-label"><input type="radio" name="tm-spc-mode" value="unwanted" checked> remove unwanted / collapse multiple spaces</label>
              <label class="tm-radio-label"><input type="radio" name="tm-spc-mode" value="trim"> trim leading & trailing whitespace</label>
              <label class="tm-radio-label"><input type="radio" name="tm-spc-mode" value="all"> remove all spaces</label>
            </div>
          `;
          break;
        case 'prefix':
          html = `
            <div class="tm-control-row">
              <span>prefix into each line:</span>
              <input type="text" class="tm-input" id="tm-pfx-val" placeholder="prefix string..." style="flex:1;">
              <span>suffix into each line:</span>
              <input type="text" class="tm-input" id="tm-sfx-val" placeholder="suffix string..." style="flex:1;">
            </div>
          `;
          break;
        case 'wrap':
          html = `
            <div class="tm-control-row">
              <span>action:</span>
              <select class="tm-select" id="tm-wrap-action">
                <option value="wrap">word wrap / chunk at width</option>
                <option value="remove">remove all line breaks</option>
                <option value="add_match">add line break before/after match</option>
              </select>
              <span id="tm-wrap-width-lbl">width:</span>
              <input type="number" class="tm-input" id="tm-wrap-width" value="80" style="width:70px;">
              <label class="tm-checkbox-label" id="tm-wrap-word-lbl"><input type="checkbox" id="tm-wrap-word" checked> word wrap</label>
            </div>
            <div class="tm-control-row" id="tm-wrap-extra-row">
              <span>replace line breaks with:</span>
              <input type="text" class="tm-input" id="tm-wrap-replace" placeholder="space or delimiter (default blank)" style="width:180px;">
            </div>
          `;
          break;
        case 'join':
          html = `
            <div class="tm-control-row">
              <span>join lines with delimiter:</span>
              <input type="text" class="tm-input" id="tm-join-delim" value=", " style="width:120px;">
              <span>prefix:</span>
              <input type="text" class="tm-input" id="tm-join-pfx" placeholder="optional prefix" style="width:100px;">
              <span>suffix:</span>
              <input type="text" class="tm-input" id="tm-join-sfx" placeholder="optional suffix" style="width:100px;">
            </div>
          `;
          break;
        case 'uniq':
          html = `
            <div class="tm-control-row">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-uniq-case"> case sensitive</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-uniq-empty" checked> remove empty lines</label>
            </div>
          `;
          break;
        case 'compact':
          html = `
            <div class="tm-control-row">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-compact-ws" checked> remove lines containing only whitespace</label>
            </div>
          `;
          break;
        case 'filter':
          html = `
            <div class="tm-control-row">
              <span>filter pattern:</span>
              <input type="text" class="tm-input" id="tm-flt-pattern" placeholder="search string or regex pattern" style="flex:1;">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-flt-invert"> invert match (remove matching lines)</label>
            </div>
            <div class="tm-control-row">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-flt-case"> case sensitive</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-flt-regex"> regex pattern</label>
            </div>
          `;
          break;
        case 'sort':
          html = `
            <div class="tm-control-row">
              <span>sort algorithm:</span>
              <select class="tm-select" id="tm-sort-mode">
                <option value="alpha">alphabetical</option>
                <option value="natural">natural (numeric, e.g. 1, 2, 10)</option>
                <option value="length">line length</option>
                <option value="random">random shuffle</option>
                <option value="reverse_order">reverse order</option>
              </select>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-sort-rev"> descending / invert</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-sort-case"> case sensitive</label>
            </div>
            <div class="tm-control-row">
              <span>column sort: delimiter:</span>
              <input type="text" class="tm-input" id="tm-sort-delim" placeholder="e.g. comma or tab" style="width:100px;">
              <span>column #:</span>
              <input type="number" class="tm-input" id="tm-sort-col" value="1" min="1" style="width:60px;">
            </div>
          `;
          break;
        case 'seq':
          html = `
            <div class="tm-control-row">
              <span>start:</span>
              <input type="number" class="tm-input" id="tm-seq-start" step="any" value="1" style="width:80px;">
              <span>end:</span>
              <input type="number" class="tm-input" id="tm-seq-end" step="any" value="100" style="width:80px;">
              <span>step:</span>
              <input type="number" class="tm-input" id="tm-seq-step" step="any" placeholder="auto" style="width:70px;">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-seq-pad"> zero-pad (e.g. 001..100)</label>
            </div>
            <div class="tm-control-row">
              <span>prefix:</span>
              <input type="text" class="tm-input" id="tm-seq-pfx" style="width:80px;">
              <span>suffix:</span>
              <input type="text" class="tm-input" id="tm-seq-sfx" style="width:80px;">
              <span>delimiter:</span>
              <input type="text" class="tm-input" id="tm-seq-delim" value="\\n" style="width:80px;">
            </div>
          `;
          break;
        case 'nl':
          html = `
            <div class="tm-control-row">
              <span>starting number:</span>
              <input type="number" class="tm-input" id="tm-nl-start" value="1" style="width:70px;">
              <span>position:</span>
              <select class="tm-select" id="tm-nl-pos">
                <option value="left">left (e.g. 1. line)</option>
                <option value="right">right (e.g. line [1])</option>
              </select>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-nl-pad"> pad numbers</label>
            </div>
            <div class="tm-control-row">
              <span>prefix:</span>
              <input type="text" class="tm-input" id="tm-nl-pfx" placeholder="#" style="width:80px;">
              <span>suffix:</span>
              <input type="text" class="tm-input" id="tm-nl-sfx" value=". " style="width:80px;">
            </div>
          `;
          break;
        case 'binary':
          html = `
            <div class="tm-control-row">
              <span>mode:</span>
              <label class="tm-radio-label"><input type="radio" name="tm-bin-mode" value="encode" checked> text to UTF-8 bytes</label>
              <label class="tm-radio-label"><input type="radio" name="tm-bin-mode" value="decode"> binary to text</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-bin-space" checked> space between bytes</label>
            </div>
          `;
          break;
        case 'disemvowel':
          html = `
            <div class="tm-control-row">
              <span>letters / vowels to remove:</span>
              <input type="text" class="tm-input" id="tm-dis-vowels" value="aeiouAEIOU" style="width:160px;">
              <span>reconstruct disemvoweled word:</span>
              <input type="text" class="tm-input" id="tm-dis-rev-in" placeholder="e.g. prgrmmng" style="width:140px;">
              <button type="button" class="tm-btn" id="tm-dis-rev-btn">lookup</button>
              <span id="tm-dis-rev-out" style="color:var(--accent-color);"></span>
            </div>
          `;
          break;
        case 'encrypt':
          html = `
            <div class="tm-control-row">
              <span>mode:</span>
              <label class="tm-radio-label"><input type="radio" name="tm-enc-mode" value="encrypt" checked> encrypt (AES-GCM)</label>
              <label class="tm-radio-label"><input type="radio" name="tm-enc-mode" value="decrypt"> decrypt</label>
            </div>
            <div class="tm-control-row">
              <span>password (up to 16 chars):</span>
              <input type="text" class="tm-input" id="tm-enc-pass" placeholder="enter encryption password" style="width:200px;">
              <button type="button" class="tm-btn" id="tm-enc-genpass">generate random password</button>
            </div>
          `;
          break;
        case 'rev':
          html = `
            <div class="tm-control-row">
              <span>transformation:</span>
              <select class="tm-select" id="tm-rev-mode">
                <option value="reverse">reverse entire text</option>
                <option value="words">reverse word order per line</option>
                <option value="letters">reverse letters inside each word</option>
                <option value="flip">flip / mirror characters</option>
                <option value="upsidedown">upside down (Unicode)</option>
              </select>
            </div>
          `;
          break;
        case 'rot13':
          html = `
            <div class="tm-control-row">
              <span>caesar cipher shift:</span>
              <input type="number" class="tm-input" id="tm-rot-shift" value="13" min="1" max="25" style="width:70px;">
              <span style="color:var(--dim-color);">(default is 13 for standard ROT13 symmetric cipher)</span>
            </div>
          `;
          break;
        case 'scramble':
          html = `
            <div class="tm-control-row">
              <span>mode:</span>
              <label class="tm-radio-label"><input type="radio" name="tm-scram-mode" value="scramble" checked> scramble internal word letters</label>
              <label class="tm-radio-label"><input type="radio" name="tm-scram-mode" value="descramble"> descramble using english dictionary</label>
            </div>
          `;
          break;
        case 'comb':
          html = `
            <div class="tm-control-row">
              <span>combination length (k):</span>
              <input type="number" class="tm-input" id="tm-comb-k" value="2" min="1" style="width:70px;">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-comb-repeat">allow repetition</label>
              <span>object delimiter:</span>
              <input type="text" class="tm-input" id="tm-comb-delim" value="" style="width:60px;">
              <span>set delimiter:</span>
              <input type="text" class="tm-input" id="tm-comb-join" value="\\n" style="width:60px;">
            </div>
          `;
          break;
        case 'perm':
          html = `
            <div class="tm-control-row">
              <span>object delimiter:</span>
              <input type="text" class="tm-input" id="tm-perm-delim" value="" style="width:60px;">
              <span>prefix:</span>
              <input type="text" class="tm-input" id="tm-perm-pfx" value="" style="width:60px;">
              <span>suffix:</span>
              <input type="text" class="tm-input" id="tm-perm-sfx" value="" style="width:60px;">
            </div>
          `;
          break;
        case 'rng':
          html = `
            <div class="tm-control-row">
              <span>count:</span>
              <input type="number" class="tm-input" id="tm-rng-count" value="10" min="0" style="width:70px;">
              <span>min:</span>
              <input type="number" class="tm-input" id="tm-rng-min" value="1" style="width:80px;">
              <span>max:</span>
              <input type="number" class="tm-input" id="tm-rng-max" value="1000" style="width:80px;">
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-rng-pad">zero-pad</label>
            </div>
          `;
          break;
        case 'randstr':
          html = `
            <div class="tm-control-row">
              <span>count:</span>
              <input type="number" class="tm-input" id="tm-rsg-count" value="10" min="1" style="width:70px;">
              <span>length:</span>
              <input type="number" class="tm-input" id="tm-rsg-len" value="14" min="1" style="width:70px;">
              <span>charset:</span>
              <input type="text" class="tm-input" id="tm-rsg-chars" value="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" style="flex:1; min-width:180px;">
            </div>
          `;
          break;
        case 'shuffle':
          html = `
            <div class="tm-control-row">
              <span>delimiter for randomizing chunks:</span>
              <input type="text" class="tm-input" id="tm-shuf-delim" placeholder="Blank for characters, space for words, \\n for lines" style="width:260px;">
            </div>
          `;
          break;
        case 'cut':
          html = `
            <div class="tm-control-row">
              <span>column delimiter:</span>
              <input type="text" class="tm-input" id="tm-cut-delim" value="," style="width:70px;">
              <span>extract column #:</span>
              <input type="number" class="tm-input" id="tm-cut-col" value="1" min="1" style="width:60px;">
            </div>
          `;
          break;
        case 'url':
          html = `
            <div class="tm-control-row">
              <span>mode:</span>
              <label class="tm-radio-label"><input type="radio" name="tm-url-mode" value="encode" checked> URL encode (percent-encoding %xx)</label>
              <label class="tm-radio-label"><input type="radio" name="tm-url-mode" value="decode"> URL decode</label>
              <span>charset:</span>
              <select class="tm-select" id="tm-url-charset">
                ${buildEncodingSelectOptions('UTF-8')}
              </select>
            </div>
          `;
          break;
        case 'base64':
          html = `
            <div class="tm-control-row">
              <span>mode:</span>
              <label class="tm-radio-label"><input type="radio" name="tm-b64-mode" value="encode" checked> base64 encode</label>
              <label class="tm-radio-label"><input type="radio" name="tm-b64-mode" value="decode"> base64 decode</label>
              <span>charset:</span>
              <select class="tm-select" id="tm-b64-charset">
                ${buildEncodingSelectOptions('UTF-8')}
              </select>
            </div>
          `;
          break;
        case 'iconv':
          html = `
            <div class="tm-control-row">
              <span>action:</span>
              <label class="tm-radio-label"><input type="radio" name="tm-iconv-act" value="detect" checked> detect character encoding</label>
              <label class="tm-radio-label"><input type="radio" name="tm-iconv-act" value="convert"> convert character encoding</label>
            </div>
            <div class="tm-control-row" id="tm-iconv-convert-row" style="display: none;">
              <span>convert to:</span>
              <select class="tm-select" id="tm-iconv-to">
                ${buildEncodingSelectOptions('UTF-8', false, true)}
              </select>
              <span>from:</span>
              <select class="tm-select" id="tm-iconv-from">
                ${buildEncodingSelectOptions('AUTO', true, false)}
              </select>
              <span>format:</span>
              <select class="tm-select" id="tm-iconv-fmt">
                <option value="string">text / string</option>
                <option value="hex">byte hex</option>
                <option value="url">URL percent</option>
                <option value="base64">base64</option>
              </select>
            </div>
          `;
          break;
        case 'zenkaku':
          html = `
            <div class="tm-control-row">
              <span>conversion mode:</span>
              <select class="tm-select" id="tm-zen-mode">
                <option value="hankaku">full-width to half-width (zenkaku → hankaku)</option>
                <option value="zenkaku">half-width to full-width (hankaku → zenkaku)</option>
                <option value="hiragana">katakana to hiragana</option>
                <option value="katakana">hiragana to katakana</option>
                <option value="hankana">full-width katakana to half-width katakana</option>
                <option value="zenkana">half-width katakana to full-width katakana</option>
                <option value="space_hankaku">full-width space (U+3000) to ASCII space</option>
                <option value="space_zenkaku">ASCII space to full-width space (U+3000)</option>
              </select>
            </div>
          `;
          break;
        case 'punycode':
          html = `
            <div class="tm-control-row">
              <span>conversion mode:</span>
              <select class="tm-select" id="tm-puny-mode">
                <option value="to_ascii">domain / email to ASCII punycode (toASCII - xn--)</option>
                <option value="to_unicode">punycode to domain / email (toUnicode)</option>
                <option value="encode">raw punycode encode</option>
                <option value="decode">raw punycode decode</option>
                <option value="ucs2_decode">ucs-2 to code points (U+XXXX)</option>
                <option value="ucs2_encode">code points to Unicode string</option>
              </select>
            </div>
          `;
          break;
        case 'diff':
          html = `
            <div class="tm-control-row" style="justify-content: space-between;">
              <span class="c-accent ansi-bold">comparison text (text 2):</span>
              <div style="display: flex; gap: 6px;">
                <label class="tm-btn" style="cursor:pointer;">
                  load text 2
                  <input type="file" id="tm-diff-file" style="display:none;">
                </label>
                <button type="button" class="tm-btn" id="tm-diff-swap">⇄ swap text 1 & 2</button>
              </div>
            </div>
            <div class="tm-control-row" style="align-items: stretch; margin-top: 4px;">
              <textarea class="tm-map2-textarea" id="tm-diff2-val" placeholder="enter or paste text 2 (modified) to compare against editor (text 1)..." spellcheck="false" style="width: 100%; height: 90px; background: #111; color: var(--text-color); border: 1px solid #333; border-radius: 4px; padding: 8px; font-family: inherit; font-size: 0.88rem; resize: vertical;"></textarea>
            </div>
            <div class="tm-control-row" style="margin-top: 6px; gap: 14px; flex-wrap: wrap;">
              <span>mode:</span>
              <select class="tm-select" id="tm-diff-mode">
                <option value="line">line by line (unified diff)</option>
                <option value="word">word by word</option>
                <option value="char">character by character</option>
              </select>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-diff-ignore-ws"> ignore whitespace</label>
              <label class="tm-checkbox-label"><input type="checkbox" id="tm-diff-ignore-case"> ignore case</label>
            </div>
          `;
          break;
        case 'mapdiff':
          html = `
            <div class="tm-control-row" style="justify-content: space-between;">
              <span class="c-accent ansi-bold">map 2 (JSON object to compare with editor map 1):</span>
              <div style="display: flex; gap: 6px;">
                <label class="tm-btn" style="cursor:pointer;">
                  load map 2 file
                  <input type="file" id="tm-mapdiff-file" style="display:none;">
                </label>
                <button type="button" class="tm-btn" id="tm-mapdiff-swap">⇄ swap map 1 & 2</button>
              </div>
            </div>
            <div class="tm-control-row" style="align-items: stretch; margin-top: 4px;">
              <textarea class="tm-map2-textarea" id="tm-map2-val" placeholder='enter or paste map 2 JSON here, e.g.:&#10;{ "z": "a", "x": "y", "extra": "correct", "new": "value" }' spellcheck="false" style="width: 100%; height: 90px; background: #111; color: var(--text-color); border: 1px solid #333; border-radius: 4px; padding: 8px; font-family: inherit; font-size: 0.88rem; resize: vertical;">{ "z": "a", "x": "y", "extra": "correct", "new": "value" }</textarea>
            </div>
          `;
          break;
        case 'bijoy':
          html = `
            <div class="tm-control-row">
              <span>conversion direction:</span>
              <label class="tm-radio-label"><input type="radio" name="tm-bijoy-dir" value="auto" checked> auto-detect</label>
              <label class="tm-radio-label"><input type="radio" name="tm-bijoy-dir" value="ansi2uni"> bijoy (ANSI) → unicode</label>
              <label class="tm-radio-label"><input type="radio" name="tm-bijoy-dir" value="uni2ansi"> unicode → bijoy (ANSI)</label>
            </div>
          `;
          break;
        case 'longs':
        case 'long-s':
          html = `
            <div class="tm-control-row" style="flex-wrap: wrap; gap: 12px; align-items: center;">
              <span>language orthography:</span>
              <select class="tm-select" id="tm-longs-lang" style="width: 150px;">
                <option value="en" selected>english</option>
                <option value="fr">français</option>
                <option value="de">deutsch</option>
                <option value="es">español</option>
                <option value="it">italiano</option>
              </select>
              <label class="tm-checkbox-label" id="tm-longs-unknown-label" style="display: none;" title="show ambiguous/uncertain german s positions as X (otherwise replaced by long s)">
                <input type="checkbox" id="tm-longs-unknown"> keep ambiguous S as X (german)
              </label>
            </div>
            <div class="tm-control-row" style="margin-top: 4px;">
              <span class="c-dim" id="tm-longs-info" style="font-size: 0.85rem; line-height: 1.4;">
                english: replaces lowercase 's' at the start and middle of words with 'ſ' following historical printing rules (pre-1800 british & american press).
              </span>
            </div>
          `;
          break;
        case 'qrcode':
        case 'qr':
          html = `
            <div class="tm-control-row" style="align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
              <div style="flex: 1; min-width: 280px; display: flex; flex-direction: column; gap: 8px;">
                <div class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap;">
                  <span>2D type:</span>
                  <select class="tm-select" id="tm-qr-type" style="width: 140px;">
                    <option value="qr" selected>QR Code</option>
                    <option value="microqr">Micro QR Code</option>
                    <option value="rmqr">rMQR Code</option>
                    <option value="datamatrix">Data Matrix</option>
                    <option value="aztec">Aztec Code</option>
                    <option value="maxicode">MaxiCode</option>
                    <option value="dotcode">DotCode</option>
                    <option value="hanxin">Han Xin Code (汉信码)</option>
                    <option value="mailmark">Royal Mail Mailmark 2D (CMDM)</option>
                  </select>
                  <span>format:</span>
                  <select class="tm-select" id="tm-qr-fmt" style="width: 140px;">
                    <option value="preview" selected>visual & ASCII</option>
                    <option value="ascii">compact ASCII art</option>
                    <option value="full-ascii">full block ASCII</option>
                    <option value="svg">SVG code</option>
                    <option value="dataurl">data URL (PNG)</option>
                  </select>
                </div>
                <div id="tm-qr-restriction-note" class="tm-restriction-box"></div>
                <div id="tm-qr-opts-qr" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap;">
                  <span>ECC:</span>
                  <select class="tm-select" id="tm-qr-ecc" style="width: 120px;">
                    <option value="low">low (~7%)</option>
                    <option value="medium" selected>medium (~15%)</option>
                    <option value="quartile">quartile (~25%)</option>
                    <option value="high">high (~30%)</option>
                  </select>
                  <label class="tm-checkbox-label"><input type="checkbox" id="tm-qr-boost" checked> auto-boost</label>
                  <span>mask:</span>
                  <select class="tm-select" id="tm-qr-mask" style="width: 80px;">
                    <option value="-1" selected>auto</option>
                    <option value="0">0</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                  </select>
                </div>
                <div id="tm-qr-opts-microqr" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; display: none;">
                  <span>version:</span>
                  <select class="tm-select" id="tm-mqr-version" style="width: 105px;" title="Micro QR version">
                    <option value="auto" selected>auto</option>
                    <option value="M1">M1 (11x11)</option>
                    <option value="M2">M2 (13x13)</option>
                    <option value="M3">M3 (15x15)</option>
                    <option value="M4">M4 (17x17)</option>
                  </select>
                  <span>ECC:</span>
                  <select class="tm-select" id="tm-mqr-ecc" style="width: 95px;" title="Micro QR error correction level">
                    <option value="auto" selected>auto</option>
                    <option value="L">L (~7%)</option>
                    <option value="M">M (~15%)</option>
                    <option value="Q">Q (~25%)</option>
                  </select>
                  <span>mask:</span>
                  <select class="tm-select" id="tm-mqr-mask" style="width: 80px;" title="mask pattern (0-3 or auto)">
                    <option value="-1" selected>auto</option>
                    <option value="0">0</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                  </select>
                </div>
                <div id="tm-qr-opts-rmqr" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; display: none;">
                  <span>size:</span>
                  <select class="tm-select" id="tm-rmqr-version" style="width: 130px;" title="rMQR rectangular dimensions">
                    <option value="auto" selected>auto (best fit)</option>
                    <optgroup label="Height R7">
                      <option value="R7x43">R7x43</option>
                      <option value="R7x59">R7x59</option>
                      <option value="R7x77">R7x77</option>
                      <option value="R7x99">R7x99</option>
                      <option value="R7x139">R7x139</option>
                    </optgroup>
                    <optgroup label="Height R9">
                      <option value="R9x43">R9x43</option>
                      <option value="R9x59">R9x59</option>
                      <option value="R9x77">R9x77</option>
                      <option value="R9x99">R9x99</option>
                      <option value="R9x139">R9x139</option>
                    </optgroup>
                    <optgroup label="Height R11">
                      <option value="R11x27">R11x27</option>
                      <option value="R11x43">R11x43</option>
                      <option value="R11x59">R11x59</option>
                      <option value="R11x77">R11x77</option>
                      <option value="R11x99">R11x99</option>
                      <option value="R11x139">R11x139</option>
                    </optgroup>
                    <optgroup label="Height R13">
                      <option value="R13x27">R13x27</option>
                      <option value="R13x43">R13x43</option>
                      <option value="R13x59">R13x59</option>
                      <option value="R13x77">R13x77</option>
                      <option value="R13x99">R13x99</option>
                      <option value="R13x139">R13x139</option>
                    </optgroup>
                    <optgroup label="Height R15">
                      <option value="R15x43">R15x43</option>
                      <option value="R15x59">R15x59</option>
                      <option value="R15x77">R15x77</option>
                      <option value="R15x99">R15x99</option>
                      <option value="R15x139">R15x139</option>
                    </optgroup>
                    <optgroup label="Height R17">
                      <option value="R17x43">R17x43</option>
                      <option value="R17x59">R17x59</option>
                      <option value="R17x77">R17x77</option>
                      <option value="R17x99">R17x99</option>
                      <option value="R17x139">R17x139</option>
                    </optgroup>
                  </select>
                  <span>ECC:</span>
                  <select class="tm-select" id="tm-rmqr-ecc" style="width: 100px;" title="rMQR error correction level">
                    <option value="M" selected>M (~15%)</option>
                    <option value="H">H (~30%)</option>
                  </select>
                </div>
                <div id="tm-qr-opts-dm" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; display: none;">
                  <span>shape:</span>
                  <select class="tm-select" id="tm-dm-shape" style="width: 120px;">
                    <option value="auto" selected>auto</option>
                    <option value="square">square</option>
                    <option value="rect">rectangular</option>
                  </select>
                  <label class="tm-checkbox-label"><input type="checkbox" id="tm-dm-parsefnc"> parse FNC</label>
                </div>
                <div id="tm-qr-opts-aztec" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; display: none;">
                  <span>format:</span>
                  <select class="tm-select" id="tm-aztec-fmt" style="width: 100px;">
                    <option value="auto" selected>auto</option>
                    <option value="compact">compact</option>
                    <option value="full">full-range</option>
                  </select>
                  <span>ECC %:</span>
                  <input type="number" class="tm-input" id="tm-aztec-ecc" value="23" min="5" max="95" style="width: 50px;">
                  <span>layers:</span>
                  <input type="number" class="tm-input" id="tm-aztec-layers" value="0" min="0" max="32" style="width: 50px;" title="0 for auto">
                </div>
                <div id="tm-qr-opts-maxi" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; display: none;">
                  <span>mode:</span>
                  <select class="tm-select" id="tm-maxi-mode" style="width: 170px;">
                    <option value="4" selected>mode 4 (standard data)</option>
                    <option value="2">mode 2 (US SCM postal)</option>
                    <option value="3">mode 3 (intl. postal)</option>
                    <option value="5">mode 5 (enhanced ECC)</option>
                  </select>
                </div>
                <div id="tm-qr-opts-dotcode" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; display: none;">
                  <span>cols:</span>
                  <input type="number" class="tm-input" id="tm-dot-cols" value="0" min="0" max="100" style="width: 50px;" title="0 for auto">
                  <span>rows:</span>
                  <input type="number" class="tm-input" id="tm-dot-rows" value="0" min="0" max="100" style="width: 50px;" title="0 for auto">
                  <span>ratio:</span>
                  <input type="number" class="tm-input" id="tm-dot-ratio" value="" min="0.1" max="10" step="0.1" style="width: 50px;" placeholder="auto">
                  <label class="tm-checkbox-label"><input type="checkbox" id="tm-dot-parsefnc"> parse FNC</label>
                  <label class="tm-checkbox-label"><input type="checkbox" id="tm-dot-fastfind"> fast find</label>
                </div>
                <div id="tm-qr-opts-hanxin" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; display: none;">
                  <span>ECC:</span>
                  <select class="tm-select" id="tm-hx-ecc" style="width: 105px;" title="Han Xin error correction level">
                    <option value="L1">L1 (~8%)</option>
                    <option value="L2" selected>L2 (~15%)</option>
                    <option value="L3">L3 (~23%)</option>
                    <option value="L4">L4 (~30%)</option>
                  </select>
                  <span>version:</span>
                  <input type="number" class="tm-input" id="tm-hx-version" value="0" min="0" max="84" style="width: 50px;" title="0 for auto version (1 to 84)">
                  <span>mask:</span>
                  <select class="tm-select" id="tm-hx-mask" style="width: 80px;" title="mask pattern (1-4 or auto)">
                    <option value="0" selected>auto</option>
                    <option value="1">mask 1</option>
                    <option value="2">mask 2</option>
                    <option value="3">mask 3</option>
                    <option value="4">mask 4</option>
                  </select>
                  <label class="tm-checkbox-label"><input type="checkbox" id="tm-hx-parsefnc"> parse FNC</label>
                </div>
                <div id="tm-qr-opts-mailmark" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; display: none;">
                  <span>CMDM type:</span>
                  <select class="tm-select" id="tm-mailmark-type" style="width: 150px;">
                    <option value="auto" selected>auto (by length)</option>
                    <option value="7">Type 7 (24x24)</option>
                    <option value="9">Type 9 (32x32)</option>
                    <option value="29">Type 29 (16x48)</option>
                  </select>
                </div>
                <div class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap;">
                  <span>scale:</span>
                  <input type="number" class="tm-input" id="tm-qr-scale" value="8" min="1" max="40" style="width: 50px;">
                  <span>border:</span>
                  <input type="number" class="tm-input" id="tm-qr-border" value="4" min="0" max="30" style="width: 50px;">
                  <span>colors:</span>
                  <label class="tm-color-label" title="dark module color">dark: <input type="color" id="tm-qr-color-dark" value="#000000" class="tm-color-picker"></label>
                  <label class="tm-color-label" title="light module color">light: <input type="color" id="tm-qr-color-light" value="#ffffff" class="tm-color-picker"></label>
                  <span>theme:</span>
                  <select class="tm-select" id="tm-qr-palette" style="width: 100px;">
                    <option value="custom">custom</option>
                    <option value="bw" selected>B/W</option>
                    <option value="matrix">matrix</option>
                    <option value="dracula">dracula</option>
                    <option value="nord">nord</option>
                    <option value="cyberpunk">cyberpunk</option>
                  </select>
                </div>
                <div class="tm-control-row" id="tm-qr-logo-row" style="margin: 0; gap: 10px; flex-wrap: wrap; align-items: center;">
                  <span>logo:</span>
                  <input type="file" id="tm-qr-logo-file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" style="display: none;">
                  <button type="button" class="tm-btn" id="tm-qr-logo-pick" title="put an image in the centre (works on QR and Data Matrix; error correction rebuilds the hidden modules)">choose image...</button>
                  <span id="tm-qr-logo-name" class="c-dim"></span>
                  <button type="button" class="tm-btn" id="tm-qr-logo-clear" style="display: none;">remove</button>
                  <span id="tm-qr-logo-opts" style="display: none; align-items: center; gap: 10px; flex-wrap: wrap;">
                    <span>size:</span>
                    <input type="range" id="tm-qr-logo-size" min="5" max="40" value="40" style="width: 110px;" title="logo size as a percentage of the symbol width; it is always held to what the error correction can recover, so the default starts at the largest safe size">
                    <span id="tm-qr-logo-size-val">40%</span>
                    <span>padding:</span>
                    <select class="tm-select" id="tm-qr-logo-pad" style="width: 80px;" title="empty modules around the image">
                      <option value="0">0</option>
                      <option value="1" selected>1</option>
                      <option value="2">2</option>
                    </select>
                    <label class="tm-checkbox-label" id="tm-qr-logo-ecc-wrap" title="QR only: use the highest error-correction level so the logo can be as large as possible"><input type="checkbox" id="tm-qr-logo-ecc" checked> ECC high</label>
                  </span>
                  <span id="tm-qr-logo-note" class="c-dim"></span>
                </div>
                <div class="tm-control-row" style="margin: 0; gap: 6px; flex-wrap: wrap; align-items: center;">
                  <button type="button" class="tm-btn" id="tm-qr-dl-png">download PNG</button>
                  <select class="tm-select" id="tm-qr-png-size" style="width: 140px;" title="PNG download resolution (max 4000x4000 or adjusted width/height for rectangular)">
                    <option value="auto">size: auto</option>
                    <option value="512">size: 512 px</option>
                    <option value="1024">size: 1024 px</option>
                    <option value="2048">size: 2048 px</option>
                    <option value="3000">size: 3000 px</option>
                    <option value="4000" selected>size: 4000 px</option>
                    <option value="custom">size: custom...</option>
                  </select>
                  <input type="number" class="tm-input" id="tm-qr-custom-size" value="4000" min="50" max="4000" step="50" style="width: 75px; display: none;" placeholder="px (max 4000)" title="Custom max dimension in px (max 4000)">
                  <button type="button" class="tm-btn" id="tm-qr-dl-svg">download SVG</button>
                  <button type="button" class="tm-btn" id="tm-qr-copy-ascii">copy ASCII</button>
                  <button type="button" class="tm-btn" id="tm-qr-copy-svg">copy SVG</button>
                </div>
              </div>
              <div id="tm-qr-preview-box" class="tm-qr-preview-container">
                <canvas id="tm-qr-canvas" class="tm-qr-canvas" style="display:none;"></canvas>
                <div id="tm-qr-svg-wrap" class="tm-qr-svg-wrap"></div>
                <div id="tm-qr-meta" class="tm-qr-meta c-dim">type text to generate 2D code</div>
              </div>
            </div>
          `;
          break;
        case 'barcode':
        case 'bc':
          html = `
            <div class="tm-control-row" style="align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
              <div style="flex: 1; min-width: 280px; display: flex; flex-direction: column; gap: 8px;">
                <div class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap;">
                  <span>symbology:</span>
                  <select class="tm-select" id="tm-bc-format" style="width: 140px;">
                    <option value="CODE128" selected>CODE128 (auto)</option>
                    <option value="CODE128A">CODE128 A</option>
                    <option value="CODE128B">CODE128 B</option>
                    <option value="CODE128C">CODE128 C</option>
                    <option value="EAN13">EAN-13</option>
                    <option value="EAN8">EAN-8</option>
                    <option value="UPC">UPC (UPC-A)</option>
                    <option value="UPCE">UPC-E</option>
                    <option value="CODE39">CODE39</option>
                    <option value="ITF14">ITF-14</option>
                    <option value="ITF">ITF</option>
                    <option value="postnet">POSTNET (USPS)</option>
                    <option value="planet">PLANET (USPS)</option>
                    <option value="onecode">Intelligent Mail (USPS)</option>
                    <option value="rm4scc">RM4SCC (Royal Mail)</option>
                    <option value="kix">KIX Code (PostNL)</option>
                    <option value="mailmark4s">Mailmark 4-State (Royal Mail)</option>
                    <option value="mailmark2d">Mailmark 2D (Royal Mail CMDM)</option>
                    <option value="pdf417">PDF417 (stacked 2D)</option>
                    <option value="compactpdf417">Compact PDF417</option>
                    <option value="pharmacode">Pharmacode</option>
                    <option value="codabar">Codabar</option>
                    <option value="CODE93">CODE93</option>
                    <option value="MSI">MSI</option>
                    <option value="MSI10">MSI 10</option>
                    <option value="MSI11">MSI 11</option>
                  </select>
                  <span>output:</span>
                  <select class="tm-select" id="tm-bc-output" style="width: 130px;">
                    <option value="preview" selected>visual & ASCII</option>
                    <option value="ascii">raw ASCII art</option>
                    <option value="svg">SVG code</option>
                    <option value="dataurl">data URL (PNG)</option>
                  </select>
                </div>
                <div id="tm-bc-restriction-note" class="tm-restriction-box"></div>
                <div id="tm-bc-pdf-opts" class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; display: none;">
                  <span>PDF417 cols:</span>
                  <input type="number" class="tm-input" id="tm-pdf-cols" value="0" min="0" max="30" style="width: 50px;" title="0 for auto">
                  <span>rows:</span>
                  <input type="number" class="tm-input" id="tm-pdf-rows" value="0" min="0" max="90" style="width: 50px;" title="0 for auto">
                  <span>ECC (0-8):</span>
                  <input type="number" class="tm-input" id="tm-pdf-ecc" value="" min="0" max="8" style="width: 50px;" placeholder="auto">
                  <label class="tm-checkbox-label"><input type="checkbox" id="tm-pdf-compact"> compact</label>
                </div>
                <div class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap;">
                  <span>bar width:</span>
                  <input type="number" class="tm-input" id="tm-bc-width" value="2" min="1" max="10" style="width: 50px;">
                  <span>height:</span>
                  <input type="number" class="tm-input" id="tm-bc-height" value="80" min="10" max="300" style="width: 60px;">
                  <span>margin:</span>
                  <input type="number" class="tm-input" id="tm-bc-margin" value="10" min="0" max="50" style="width: 50px;">
                  <label class="tm-checkbox-label"><input type="checkbox" id="tm-bc-display-val" checked> show text</label>
                </div>
                <div class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap;">
                  <span>text pos:</span>
                  <select class="tm-select" id="tm-bc-textpos" style="width: 90px;">
                    <option value="bottom" selected>bottom</option>
                    <option value="top">top</option>
                  </select>
                  <span>align:</span>
                  <select class="tm-select" id="tm-bc-textalign" style="width: 90px;">
                    <option value="center" selected>center</option>
                    <option value="left">left</option>
                    <option value="right">right</option>
                  </select>
                  <span>font size:</span>
                  <input type="number" class="tm-input" id="tm-bc-fontsize" value="16" min="8" max="40" style="width: 50px;">
                </div>
                <div class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap;">
                  <span>colors:</span>
                  <label class="tm-color-label" title="Bar color">bars: <input type="color" id="tm-bc-color-bar" value="#000000" class="tm-color-picker"></label>
                  <label class="tm-color-label" title="Background color">BG: <input type="color" id="tm-bc-color-bg" value="#ffffff" class="tm-color-picker"></label>
                  <span>theme:</span>
                  <select class="tm-select" id="tm-bc-palette" style="width: 110px;">
                    <option value="custom">custom</option>
                    <option value="bw" selected>classic B/W</option>
                    <option value="matrix">matrix green</option>
                    <option value="dracula">dracula</option>
                    <option value="nord">nord</option>
                    <option value="cyberpunk">cyberpunk</option>
                  </select>
                </div>
                <div class="tm-control-row" style="margin: 0; gap: 6px; flex-wrap: wrap; align-items: center;">
                  <button type="button" class="tm-btn" id="tm-bc-dl-png">download PNG</button>
                  <select class="tm-select" id="tm-bc-png-size" style="width: 140px;" title="PNG download resolution (max 4000x4000 or adjusted width/height for rectangular)">
                    <option value="auto">size: auto</option>
                    <option value="512">size: 512 px</option>
                    <option value="1024">size: 1024 px</option>
                    <option value="2048">size: 2048 px</option>
                    <option value="3000">size: 3000 px</option>
                    <option value="4000" selected>size: 4000 px</option>
                    <option value="custom">size: custom...</option>
                  </select>
                  <input type="number" class="tm-input" id="tm-bc-custom-size" value="4000" min="50" max="4000" step="50" style="width: 75px; display: none;" placeholder="px (max 4000)" title="Custom max dimension in px (max 4000)">
                  <button type="button" class="tm-btn" id="tm-bc-dl-svg">download SVG</button>
                  <button type="button" class="tm-btn" id="tm-bc-copy-ascii">copy ASCII</button>
                  <button type="button" class="tm-btn" id="tm-bc-copy-svg">copy SVG</button>
                </div>
              </div>
              <div id="tm-bc-preview-box" class="tm-barcode-preview-container">
                <div id="tm-bc-svg-wrap" class="tm-barcode-svg-wrap"></div>
                <div id="tm-bc-meta" class="tm-barcode-meta c-dim">enter text to generate barcode</div>
              </div>
            </div>
          `;
          break;
        case 'decayfmt':
          html = `
            <div class="tm-decay-wrap">
              <div class="tm-decay-tabs">
                <button type="button" class="tm-decay-tab-btn active" id="tm-decay-tab-sim">authentic .idcy/.tdcy simulator</button>
                <button type="button" class="tm-decay-tab-btn" id="tm-decay-tab-glitch">direct file corrupter & glitcher</button>
              </div>

              <div class="tm-control-row" style="align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
                <div style="flex: 1; min-width: 290px; display: flex; flex-direction: column; gap: 8px;">

                  <!-- File Upload Dropzone -->
                  <div class="tm-decay-dropzone" id="tm-decay-dropzone" title="drop file here or click to browse">
                    <div><span class="c-accent">drag & drop</span> an image (PNG/JPG), text file, or .idcy/.tdcy, or <span class="c-accent">browse</span></div>
                    <div class="c-dim" style="font-size:0.7rem; margin-top:2px;" id="tm-decay-dropzone-info">or type/paste text in the main editor above</div>
                    <input type="file" id="tm-decay-file-input" style="display:none;" accept="image/*,text/*,.txt,.md,.json,.csv,.idcy*,.tdcy*,*/*">
                  </div>

                  <!-- Parameters Row -->
                  <div class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; align-items: center;">
                    <span>instability (x):</span>
                    <input type="range" id="tm-decay-x-range" min="0.5" max="20" step="0.5" value="3.0" style="width: 110px;">
                    <input type="number" class="tm-input" id="tm-decay-x-num" value="3.0" min="0.1" max="50" step="0.1" style="width: 55px;">
                    <span class="tm-decay-stat-badge" id="tm-decay-prob-badge" title="Per-byte corruption probability p = 1 - e^(-x/10)">p ≈ 25.9% / open</span>
                  </div>

                  <!-- Specific controls for Simulator Mode -->
                  <div id="tm-decay-sim-controls" style="display: flex; flex-direction: column; gap: 8px;">
                    <div class="tm-control-row" style="margin: 0; gap: 8px; flex-wrap: wrap; align-items: center;">
                      <span class="tm-decay-stat-badge" id="tm-decay-sim-format-badge">format: .tdcy3 (text)</span>
                      <span class="tm-decay-stat-badge" id="tm-decay-sim-opens-badge" style="color:var(--accent-color);">opens: 0 (pristine)</span>
                      <button type="button" class="tm-btn tm-btn-primary" id="tm-decay-sim-open-btn" style="padding: 4px 12px; font-weight: bold;" title="simulates opening the file on disk: permanently corrupts payload in-place before displaying">open / read file (+1 decay)</button>
                    </div>
                    <div class="tm-control-row" style="margin: 0; gap: 6px; flex-wrap: wrap; align-items: center;">
                      <button type="button" class="tm-btn" id="tm-decay-sim-dl-idcy" title="download authentic binary decayfmt file with DCYF header">download .idcy / .tdcy</button>
                      <button type="button" class="tm-btn" id="tm-decay-sim-export-clean" title="export as viewable standard file (PNG / TXT)">export viewable (PNG/TXT)</button>
                      <button type="button" class="tm-btn" id="tm-decay-sim-reset-btn" title="reset back to 0 opens">reset pristine</button>
                    </div>
                  </div>

                  <!-- Specific controls for Direct Corrupter Mode -->
                  <div id="tm-decay-glitch-controls" style="display: none; flex-direction: column; gap: 8px;">
                    <div class="tm-control-row" style="margin: 0; gap: 10px; flex-wrap: wrap; align-items: center;">
                      <span>iterations (opens):</span>
                      <input type="number" class="tm-input" id="tm-decay-iters-num" value="1" min="1" max="100" style="width: 55px;">
                      <button type="button" class="tm-btn tm-btn-primary" id="tm-decay-glitch-run-btn" style="padding: 4px 12px; font-weight: bold;">corrupt now</button>
                      <button type="button" class="tm-btn" id="tm-decay-glitch-step-btn">+1 step</button>
                      <button type="button" class="tm-btn" id="tm-decay-glitch-reset-btn">reset</button>
                    </div>
                    <div class="tm-control-row" style="margin: 0; gap: 6px; flex-wrap: wrap; align-items: center;">
                      <button type="button" class="tm-btn" id="tm-decay-glitch-dl-btn" style="font-weight: 600;">download corrupted file</button>
                      <button type="button" class="tm-btn" id="tm-decay-glitch-dl-idcy">save as .idcy / .tdcy</button>
                    </div>
                  </div>

                  <!-- Decay Entropy Meter -->
                  <div class="tm-decay-meter-wrap">
                    <span style="font-size:0.72rem; color:#888;">entropy:</span>
                    <div class="tm-decay-meter"><div class="tm-decay-meter-fill" id="tm-decay-meter-fill"></div></div>
                    <span id="tm-decay-meter-text" style="font-size:0.72rem; color:var(--accent-color); min-width:40px;">0%</span>
                  </div>

                </div>

                <!-- Preview Box (Canvas for images / payload status) -->
                <div class="tm-decay-preview-container">
                  <div class="tm-decay-canvas-wrap" id="tm-decay-canvas-wrap">
                    <canvas id="tm-decay-canvas" class="tm-decay-canvas" width="128" height="128"></canvas>
                  </div>
                  <div class="tm-control-row" style="margin: 0; gap: 4px; justify-content: center;">
                    <button type="button" class="tm-btn" id="tm-decay-toggle-view" style="font-size:0.7rem; padding:2px 6px;">view: decayed</button>
                    <span class="tm-decay-stat-badge" id="tm-decay-res-badge">text mode</span>
                  </div>
                  <div class="c-dim" style="font-size:0.68rem; text-align:center;" id="tm-decay-status-info">ready to decay</div>
                </div>

              </div>
            </div>
          `;
          break;
        case 'unicodemap':
          html = `
            <div class="tm-unimap-wrap">
              <div class="tm-unimap-top-bar">
                <div class="tm-unimap-tabs">
                  <button type="button" class="tm-unimap-tab-btn active" id="tm-unimap-tab-map" data-tab="map">⊞ character map</button>
                  <button type="button" class="tm-unimap-tab-btn" id="tm-unimap-tab-rs" data-tab="rsindex">㊎ RSIndex</button>
                </div>
                <div class="tm-unimap-nav-group" style="font-size:0.75rem;">
                  <span>font:</span>
                  <select class="tm-select" id="tm-unimap-font-select" style="width: 220px;" title="select font for character grid">
                    <optgroup label="Noto">
                      <option value="noto-auto" selected>Noto Serif</option>
                      <option value="noto-sc">Noto Serif SC (simplified)</option>
                      <option value="noto-tc">Noto Serif TC (Taiwan)</option>
                      <option value="noto-hk">Noto Serif HK (Hong Kong)</option>
                      <option value="noto-jp">Noto Serif JP (japanese mincho)</option>
                    </optgroup>
                    <optgroup label="GNU Unifont">
                      <option value="unifont">Unifont</option>
                      <option value="unifont-t">Unifont traditional (Taiwan)</option>
                      <option value="unifont-jp">Unifont japanese (JIS X 0213)</option>
                      <option value="unifont-csur">Unifont CSUR (ConScript PUA)</option>
                    </optgroup>
                    <optgroup label="system">
                      <option value="native">native / system font</option>
                    </optgroup>
                  </select>
                </div>
              </div>

              <!-- Character Map Toolbar -->
              <div class="tm-unimap-toolbar" id="tm-unimap-toolbar-map">
                <div class="tm-unimap-nav-group">
                  <span class="c-accent ansi-bold">plane:</span>
                  <select class="tm-select" id="tm-unimap-plane-select" style="max-width: 195px;"></select>

                  <span class="c-accent ansi-bold" style="margin-left:4px;">block:</span>
                  <select class="tm-select" id="tm-unimap-block-select" style="max-width: 250px;"></select>

                  <button type="button" class="tm-btn" id="tm-unimap-prev-blk" title="previous block">◀︎ blk</button>
                  <button type="button" class="tm-btn" id="tm-unimap-next-blk" title="next block">blk ▶︎</button>
                  <button type="button" class="tm-btn" id="tm-unimap-prev-page" title="previous 256 code points">◀︎ page</button>
                  <button type="button" class="tm-btn" id="tm-unimap-next-page" title="next 256 code points">page ▶︎</button>
                </div>

                <div class="tm-unimap-nav-group">
                  <span>filter:</span>
                  <select class="tm-select" id="tm-unimap-filter-select" style="width: 155px;" title="filter code points by Unicode version">
                    <option value="all">all characters</option>
                    <option value="18.0">Unicode 18.0</option>
                    <option value="17.0">Unicode 17.0</option>
                    <option value="16.0">Unicode 16.0</option>
                    <option value="15.1">Unicode 15.1</option>
                    <option value="15.0">Unicode 15.0</option>
                    <option value="14.0">Unicode 14.0</option>
                    <option value="13.0">Unicode 13.0</option>
                    <option value="12.1">Unicode 12.1</option>
                    <option value="12.0">Unicode 12.0</option>
                    <option value="11.0">Unicode 11.0</option>
                    <option value="10.0">Unicode 10.0</option>
                    <option value="9.0">Unicode 9.0</option>
                    <option value="8.0">Unicode 8.0</option>
                    <option value="7.0">Unicode 7.0</option>
                    <option value="6.3">Unicode 6.3</option>
                    <option value="6.2">Unicode 6.2</option>
                    <option value="6.1">Unicode 6.1</option>
                    <option value="6.0">Unicode 6.0</option>
                    <option value="5.2">Unicode 5.2</option>
                    <option value="5.1">Unicode 5.1</option>
                    <option value="5.0">Unicode 5.0</option>
                    <option value="4.1">Unicode 4.1</option>
                    <option value="4.0">Unicode 4.0</option>
                    <option value="3.2">Unicode 3.2</option>
                    <option value="3.1">Unicode 3.1</option>
                    <option value="3.0">Unicode 3.0</option>
                    <option value="2.1">Unicode 2.1</option>
                    <option value="2.0">Unicode 2.0</option>
                    <option value="1.1">Unicode 1.1</option>
                  </select>

                  <span>go to:</span>
                  <input type="text" class="tm-input" id="tm-unimap-goto-input" placeholder="U+XXXX" style="width: 75px;">
                  <button type="button" class="tm-btn" id="tm-unimap-goto-btn">go</button>

                  <span>search:</span>
                  <input type="text" class="tm-input" id="tm-unimap-search-input" placeholder="name, pinyin, meaning..." style="width: 145px;">
                </div>
              </div>

              <!-- RSIndex & Pedagogical Workbench Toolbar -->
              <div class="tm-unimap-toolbar" id="tm-unimap-toolbar-rs" style="display:none; flex-wrap:wrap; gap:8px;">
                <div class="tm-unimap-nav-group">
                  <span class="c-accent ansi-bold">schema:</span>
                  <select class="tm-select" id="tm-unimap-rs-schema-select" style="font-weight:600; min-width:175px;">
                    <option value="kangxi">kangxi radical-stroke (214 radicals)</option>
                    <option value="hsk">HSK 3.0 (bands 1 — 7-9)</option>
                    <option value="tocfl">TOCFL taiwan (novice — band C)</option>
                    <option value="joyo">japanese jōyō grade (grade 1-6, secondary)</option>
                    <option value="jlpt">JLPT band (N5 beginner — N1 advanced)</option>
                    <option value="zipf">spoken frequency (Zipfian scale)</option>
                  </select>
                </div>

                <!-- Kangxi Controls -->
                <div class="tm-unimap-nav-group" id="tm-unimap-rs-kangxi-controls">
                  <span class="c-accent ansi-bold">radical:</span>
                  <button type="button" class="tm-btn" id="tm-unimap-rs-prev-rad" title="previous radical">◀︎</button>
                  <select class="tm-select" id="tm-unimap-rs-rad-select" style="min-width: 200px; max-width: 290px;"></select>
                  <button type="button" class="tm-btn" id="tm-unimap-rs-next-rad" title="next radical">▶︎</button>

                  <span class="c-accent ansi-bold" style="margin-left:4px;">strokes:</span>
                  <select class="tm-select" id="tm-unimap-rs-stroke-select" style="max-width: 120px;"></select>
                </div>

                <!-- Pedagogical Group Controls -->
                <div class="tm-unimap-nav-group" id="tm-unimap-rs-ped-controls" style="display:none;">
                  <span class="c-accent ansi-bold">tier:</span>
                  <button type="button" class="tm-btn" id="tm-unimap-rs-prev-ped" title="previous tier">◀︎</button>
                  <select class="tm-select" id="tm-unimap-rs-ped-select" style="min-width: 220px;"></select>
                  <button type="button" class="tm-btn" id="tm-unimap-rs-next-ped" title="next tier">▶︎</button>
                </div>

                <div class="tm-unimap-nav-group" style="margin-left:auto;">
                  <span>find / word:</span>
                  <input type="text" class="tm-input" id="tm-unimap-rs-find-input" placeholder="char, word (e.g. 公主), or U+XXXX" style="width: 180px;">
                  <button type="button" class="tm-btn" id="tm-unimap-rs-find-btn">inspect</button>
                </div>

                <!-- Mode & Learning Controls -->
                <div class="tm-unimap-nav-group" id="tm-unimap-study-modes" style="display:none; width:100%; border-top:1px solid #222; padding-top:6px; margin-top:2px;">
                  <span class="c-accent ansi-bold">view:</span>
                  <div class="tm-btn-group">
                    <button type="button" class="tm-btn active" id="tm-unimap-mode-grid">grid</button>
                    <button type="button" class="tm-btn" id="tm-unimap-mode-deck">study deck</button>
                    <button type="button" class="tm-btn" id="tm-unimap-mode-vocab">vocabulary list</button>
                  </div>

                  <span class="c-accent ansi-bold" style="margin-left:10px;" id="tm-unimap-filter-label">status:</span>
                  <select class="tm-select" id="tm-unimap-mastery-filter" style="max-width:130px;">
                    <option value="all">all characters</option>
                    <option value="unlearned">unlearned</option>
                    <option value="learning">learning</option>
                    <option value="review">review</option>
                    <option value="mastered">mastered</option>
                    <option value="starred">starred</option>
                  </select>

                  <button type="button" class="tm-btn" id="tm-unimap-export-anki" style="margin-left:auto;" title="export current tier to Anki (.tsv)">export deck (.tsv)</button>
                </div>
              </div>

              <!-- Multi-Character Word Decomposition Drawer -->
              <div id="tm-unimap-rs-word-decomp" style="display:none; margin: 4px 0 8px 0; padding: 8px 12px; background: #121212; border: 1px solid #282828; border-radius: 4px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                  <span style="font-size:0.75rem; color:#888;">word decomposition: <strong id="tm-unimap-decomp-word" class="c-accent" style="font-size:0.95rem;"></strong></span>
                  <button type="button" class="tm-btn" id="tm-unimap-decomp-close" style="padding:1px 6px; font-size:0.7rem;">✕︎ close</button>
                </div>
                <div id="tm-unimap-decomp-chips" style="display:flex; gap:8px; flex-wrap:wrap;"></div>
              </div>

              <div id="tm-unimap-search-results" style="display:none; max-height: 110px; overflow-y:auto; background:#111; border:1px solid #333; border-radius:4px; padding:4px 8px; font-size:0.75rem;"></div>

              <div class="tm-unimap-layout">
                <!-- Character Map Grid Pane -->
                <div class="tm-unimap-grid-pane" id="tm-unimap-pane-map">
                  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; color: #888;">
                    <div>range: <span id="tm-unimap-range-lbl" class="c-accent" style="font-family:monospace; font-weight:bold;">U+0000-U+00FF</span> (<span id="tm-unimap-block-lbl">Basic Latin</span>)</div>
                    <div id="tm-unimap-filter-indicator" style="display:none; color:var(--accent-color); font-weight:bold; font-size:0.72rem;">unicode filter active</div>
                  </div>

                  <div class="tm-unimap-grid-container" id="tm-unimap-grid-container">
                    <div class="tm-unimap-grid font-noto-auto" id="tm-unimap-grid" data-schema="kangxi"></div>
                  </div>
                </div>

                <!-- RSIndex Grouped Pane & Learner Suite -->
                <div class="tm-unimap-grid-pane" id="tm-unimap-pane-rs" style="display:none;">
                  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; color: #888;">
                    <div><span id="tm-unimap-rs-schema-lbl">radical:</span> <span id="tm-unimap-rs-info-lbl" class="c-accent" style="font-weight:bold;">radical #1 (one) 一</span></div>
                    <div id="tm-unimap-rs-total-lbl" style="color:#aaa; font-size:0.72rem;">335 characters</div>
                  </div>

                  <!-- Study Progress Box -->
                  <div id="tm-unimap-study-progress-box" style="display:none; margin: 4px 0 8px 0; padding: 6px 12px; background: #0c0c0c; border: 1px solid #222; border-radius: 4px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.75rem; margin-bottom:4px;">
                      <div id="tm-unimap-progress-text"><span class="c-accent ansi-bold">progress:</span> <span id="tm-unimap-progress-stats">0 / 0 learned (0%)</span></div>
                      <div id="tm-unimap-progress-substats" style="color:#888; font-size:0.7rem;">0 mastered · 0 starred</div>
                    </div>
                    <div class="tm-unimap-progress-track">
                      <div id="tm-unimap-progress-fill" class="tm-unimap-progress-fill" style="width: 0%;"></div>
                    </div>
                  </div>

                  <!-- Grid Container (Database View) -->
                  <div class="tm-unimap-rs-container" id="tm-unimap-rs-container">
                    <div style="padding:20px; text-align:center; color:#888;">loading radical-stroke index...</div>
                  </div>

                  <!-- Flashcard Study Deck Pane -->
                  <div id="tm-unimap-rs-deck" class="tm-unimap-deck-container" style="display:none;">
                    <div class="tm-deck-header">
                      <div id="tm-deck-card-counter" class="tm-deck-counter">card 1 of 0</div>
                      <div style="display:flex; gap:8px;">
                        <button type="button" class="tm-btn tm-deck-btn" id="tm-deck-star-btn">star</button>
                        <button type="button" class="tm-btn tm-deck-btn" id="tm-deck-shuffle-btn">shuffle</button>
                      </div>
                    </div>

                    <div class="tm-deck-card" id="tm-deck-card">
                      <div class="tm-deck-front" id="tm-deck-front">
                        <div class="tm-deck-glyph-box">
                          <div class="tm-deck-glyph font-noto-auto" id="tm-deck-char" data-schema="hsk">-</div>
                        </div>
                        <div class="tm-deck-hint" id="tm-deck-hint">-</div>
                        <button type="button" class="tm-btn tm-deck-reveal-btn" id="tm-deck-reveal-btn">reveal answer (space)</button>
                      </div>

                      <div class="tm-deck-back" id="tm-deck-back" style="display:none;">
                        <div class="tm-deck-readings-box">
                          <div style="display:flex; align-items:center; gap:8px;">
                            <div class="tm-deck-pinyin c-accent" id="tm-deck-pinyin">-</div>
                            <button type="button" class="tm-btn" id="tm-deck-audio-btn" style="padding:1px 6px; font-size:0.7rem;">pronounce</button>
                          </div>
                          <div class="tm-deck-definition" id="tm-deck-definition">-</div>
                          <div class="tm-deck-kanji" id="tm-deck-kanji" style="display:none; color:#ddd; font-size:0.78rem;"></div>
                        </div>

                        <div class="tm-deck-compounds" id="tm-deck-compounds"></div>

                        <div class="tm-deck-grading-box">
                          <div class="tm-deck-grading-label">grade recall:</div>
                          <div class="tm-deck-grades">
                            <button type="button" class="tm-deck-grade grade-again" data-grade="again" id="tm-deck-grade-again">again (1)</button>
                            <button type="button" class="tm-deck-grade grade-hard" data-grade="hard" id="tm-deck-grade-hard">hard (2)</button>
                            <button type="button" class="tm-deck-grade grade-good" data-grade="good" id="tm-deck-grade-good">good (3)</button>
                            <button type="button" class="tm-deck-grade grade-easy" data-grade="easy" id="tm-deck-grade-easy">easy (4)</button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="tm-deck-nav">
                      <button type="button" class="tm-btn" id="tm-deck-prev-btn">previous</button>
                      <button type="button" class="tm-btn" id="tm-deck-next-btn">next</button>
                      <button type="button" class="tm-btn" id="tm-deck-reset-btn" style="margin-left:auto;">reset deck stats</button>
                    </div>
                  </div>

                  <!-- Vocabulary List Pane -->
                  <div id="tm-unimap-rs-vocab" class="tm-unimap-vocab-pane" style="display:none;">
                    <div class="tm-vocab-toolbar">
                      <div id="tm-vocab-count-lbl" style="font-size:0.75rem; color:#888;">0 words in tier</div>
                      <input type="text" class="tm-input" id="tm-vocab-filter-input" placeholder="filter words, pīnyīn, meaning..." style="width:200px;">
                    </div>
                    <div class="tm-vocab-list-scroll" id="tm-vocab-list-scroll"></div>
                  </div>
                </div>

                <div class="tm-unimap-inspector" id="tm-unimap-inspector">
                  <div class="tm-unimap-preview-header">
                    <div class="tm-unimap-preview-box font-noto-auto" id="tm-unimap-preview-glyph" data-schema="kangxi">A</div>
                    <div class="tm-unimap-char-title">
                      <div style="display:flex; align-items:center; gap:6px;">
                        <div class="tm-unimap-cp-badge" id="tm-unimap-cp-badge">U+0041</div>
                        <span id="tm-unimap-age-pill" class="tm-unimap-tag">Unicode 1.1</span>
                      </div>
                      <div class="tm-unimap-name-badge" id="tm-unimap-name-badge">LATIN CAPITAL LETTER A</div>
                    </div>
                  </div>

                  <table class="tm-unimap-props-table">
                    <tbody>
                      <tr><td class="prop-lbl">decimal:</td><td class="prop-val" id="tm-unimap-p-dec">65</td></tr>
                      <tr><td class="prop-lbl">block:</td><td class="prop-val" id="tm-unimap-p-block">Basic Latin</td></tr>
                      <tr><td class="prop-lbl">plane:</td><td class="prop-val" id="tm-unimap-p-plane">Plane 0 (BMP)</td></tr>
                      <tr><td class="prop-lbl">script:</td><td class="prop-val" id="tm-unimap-p-script">Latin</td></tr>
                      <tr><td class="prop-lbl">category:</td><td class="prop-val" id="tm-unimap-p-cat">Lu (letter, uppercase)</td></tr>
                      <tr><td class="prop-lbl">bidi class:</td><td class="prop-val" id="tm-unimap-p-bidi">L (Left-to-Right)</td></tr>
                      <tr><td class="prop-lbl">combining:</td><td class="prop-val" id="tm-unimap-p-ccc">0 (Spacing / Base)</td></tr>
                      <tr><td class="prop-lbl">ea width:</td><td class="prop-val" id="tm-unimap-p-eaw">Na (Narrow)</td></tr>
                      <tr><td class="prop-lbl">line break:</td><td class="prop-val" id="tm-unimap-p-lb">AL (Alphabetic)</td></tr>
                      <tr id="tm-unimap-row-mirrored" style="display:none;"><td class="prop-lbl">mirrored:</td><td class="prop-val" id="tm-unimap-p-mirrored">no</td></tr>
                      <tr id="tm-unimap-row-decomp" style="display:none;"><td class="prop-lbl">decomp:</td><td class="prop-val" id="tm-unimap-p-decomp">-</td></tr>
                      <tr id="tm-unimap-row-numeric" style="display:none;"><td class="prop-lbl">numeric:</td><td class="prop-val" id="tm-unimap-p-numeric">-</td></tr>
                      <tr id="tm-unimap-row-cases" style="display:none;"><td class="prop-lbl">mappings:</td><td class="prop-val" id="tm-unimap-p-cases">-</td></tr>
                      <tr id="tm-unimap-row-indic" style="display:none;"><td class="prop-lbl">indic:</td><td class="prop-val" id="tm-unimap-p-indic">-</td></tr>
                      <tr id="tm-unimap-row-arabic" style="display:none;"><td class="prop-lbl">arabic join:</td><td class="prop-val" id="tm-unimap-p-arabic">-</td></tr>
                      <tr id="tm-unimap-row-alias" style="display:none;"><td class="prop-lbl">alias:</td><td class="prop-val" id="tm-unimap-p-alias">-</td></tr>
                    </tbody>
                  </table>

                  <!-- Specialized Cards: Pedagogical Proficiency & Curricular Benchmarks -->
                  <div id="tm-unimap-card-pedagogy" class="tm-unimap-card" style="display:none;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <div class="tm-unimap-card-title">pedagogical benchmarks</div>
                      <span id="tm-unimap-ped-rs-jump" class="tm-unimap-link" style="font-size:0.7rem; cursor:pointer;" title="view in pedagogical workbench">㊎ view in workbench →</span>
                    </div>
                    <div id="tm-unimap-ped-badges" class="tm-unimap-ped-badges"></div>
                    <div id="tm-unimap-ped-meaning-row" class="tm-unimap-ped-meaning-box" style="display:none;">
                      <div id="tm-unimap-ped-pinyin-line" class="tm-unimap-ped-line" style="display:none;"><span class="tm-unimap-ped-lbl">pīnyīn:</span> <span id="tm-unimap-ped-pinyin" class="c-accent ansi-bold" style="font-size:0.88rem;"></span></div>
                      <div id="tm-unimap-ped-def-line" class="tm-unimap-ped-line" style="display:none;"><span class="tm-unimap-ped-lbl">definition:</span> <span id="tm-unimap-ped-definition" style="color:#eee;"></span></div>
                      <div id="tm-unimap-ped-kanji-line" class="tm-unimap-ped-line" style="display:none;"><span class="tm-unimap-ped-lbl">kanji:</span> <span id="tm-unimap-ped-kanji-onkun" class="c-accent"></span> <span id="tm-unimap-ped-kanji-meaning" style="color:#ddd;"></span></div>
                    </div>
                    <div id="tm-unimap-ped-ids-container" class="tm-unimap-ids-container">
                      <div class="tm-unimap-ped-lbl">structural decomposition (IDS):</div>
                      <div id="tm-unimap-ped-ids-tree" class="tm-unimap-ids-tree"></div>
                    </div>
                  </div>

                  <!-- Specialized Cards: Curriculum Vocabulary & Compounds -->
                  <div id="tm-unimap-card-compounds" class="tm-unimap-card" style="display:none;">
                    <div class="tm-unimap-card-title">curriculum vocabulary & compounds</div>
                    <div id="tm-unimap-ped-vocab-list" class="tm-unimap-vocab-list"></div>
                  </div>

                  <!-- Specialized Cards: Interactive Vector Stroke Order Player -->
                  <div id="tm-unimap-card-stroke-player" class="tm-unimap-card" style="display:none;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <div class="tm-unimap-card-title">vector stroke order</div>
                      <span id="tm-unimap-stroke-count-lbl" class="tm-stroke-counter">-</span>
                    </div>
                    <div class="tm-unimap-stroke-player">
                      <div class="tm-unimap-stroke-canvas-box" id="tm-unimap-stroke-canvas-box"></div>
                      <div class="tm-stroke-controls">
                        <button type="button" class="tm-stroke-btn" id="tm-stroke-btn-prev" title="previous stroke">◀︎ step</button>
                        <button type="button" class="tm-stroke-btn" id="tm-stroke-btn-play" title="play / pause animation">▶︎ play</button>
                        <button type="button" class="tm-stroke-btn" id="tm-stroke-btn-next" title="next stroke">step ▶︎</button>
                        <button type="button" class="tm-stroke-btn" id="tm-stroke-btn-reset" title="reset view">↺︎ full</button>
                      </div>
                    </div>
                  </div>

                  <!-- Dynamic Script-Specific Cards -->
                  <div id="tm-unimap-card-cjk" class="tm-unimap-card" style="display:none;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <div class="tm-unimap-card-title">unihan (CJK ideograph data)</div>
                      <span id="tm-unimap-cjk-rs-jump" class="tm-unimap-link" style="font-size:0.7rem; cursor:pointer;" title="switch to RSIndex tab and view this character">㊎ view in RSIndex →</span>
                    </div>
                    <div id="tm-unimap-cjk-content" class="tm-unimap-cjk-content"></div>
                  </div>

                  <div id="tm-unimap-card-kemet" class="tm-unimap-card" style="display:none;">
                    <div class="tm-unimap-card-title">egyptian hieroglyph (unikemet)</div>
                    <div><strong>gardiner:</strong> <span id="tm-unimap-kemet-code" class="c-accent">-</span></div>
                    <div><strong>description:</strong> <span id="tm-unimap-kemet-desc" style="color:#ddd;">-</span></div>
                    <div><strong>function:</strong> <span id="tm-unimap-kemet-func">-</span></div>
                  </div>

                  <div id="tm-unimap-card-emoji" class="tm-unimap-card" style="display:none;">
                    <div class="tm-unimap-card-title">emoji metadata</div>
                    <div><strong>group:</strong> <span id="tm-unimap-emoji-group" class="c-accent">-</span></div>
                    <div><strong>subgroup:</strong> <span id="tm-unimap-emoji-subgroup">-</span></div>
                    <div><strong>qualification:</strong> <span id="tm-unimap-emoji-status">-</span></div>
                  </div>

                  <div id="tm-unimap-card-security" class="tm-unimap-card" style="display:none;">
                    <div class="tm-unimap-card-title">security & confusables</div>
                    <div id="tm-unimap-sec-conf-row" style="display:none;"><strong>confusable with:</strong> <span id="tm-unimap-sec-target" class="tm-unimap-link">-</span> (<span id="tm-unimap-sec-type">-</span>)</div>
                    <div><strong>id status:</strong> <span id="tm-unimap-sec-idstatus">-</span></div>
                  </div>

                  <div id="tm-unimap-card-nameslist" class="tm-unimap-card" style="display:none;">
                    <div class="tm-unimap-card-title">annotations & cross-references</div>
                    <div id="tm-unimap-nl-aliases" style="display:none; color:#bbb;"></div>
                    <div id="tm-unimap-nl-notes" style="display:none; color:#bbb;"></div>
                    <div id="tm-unimap-nl-seealso" style="display:none;"></div>
                  </div>

                  <div class="tm-unimap-card-title" style="margin-top:2px;">encodings & escape sequences</div>
                  <table class="tm-unimap-props-table">
                    <tbody>
                      <tr><td class="prop-lbl">UTF-8:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-utf8" title="click to copy">41</span></td></tr>
                      <tr><td class="prop-lbl">UTF-16:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-utf16" title="click to copy">0041</span></td></tr>
                      <tr><td class="prop-lbl">UTF-32:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-utf32" title="click to copy">00000041</span></td></tr>
                      <tr><td class="prop-lbl">HTML dec:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-htmldec" title="click to copy">&#65;</span></td></tr>
                      <tr><td class="prop-lbl">HTML hex:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-htmlhex" title="click to copy">&#x0041;</span></td></tr>
                      <tr><td class="prop-lbl">HTML ent:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-htmlent" title="click to copy">-</span></td></tr>
                      <tr><td class="prop-lbl">JS escape:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-escape" title="click to copy">\\u0041</span></td></tr>
                      <tr><td class="prop-lbl">python:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-pyescape" title="click to copy">\\x41</span></td></tr>
                      <tr><td class="prop-lbl">CSS:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-cssescape" title="click to copy">\\41 </span></td></tr>
                      <tr><td class="prop-lbl">URL enc:</td><td class="prop-val"><span class="tm-unimap-copyable" id="tm-unimap-p-urlenc" title="click to copy">%41</span></td></tr>
                    </tbody>
                  </table>

                  <div class="tm-unimap-actions" style="margin-top:6px;">
                    <button type="button" class="tm-btn" id="tm-unimap-prev-char-btn" title="previous character">◀︎</button>
                    <button type="button" class="tm-btn tm-btn-primary" id="tm-unimap-insert-btn" style="flex:1;">insert</button>
                    <button type="button" class="tm-btn" id="tm-unimap-copy-char-btn">copy char</button>
                    <button type="button" class="tm-btn" id="tm-unimap-copy-cp-btn">copy U+</button>
                    <button type="button" class="tm-btn" id="tm-unimap-next-char-btn" title="next character">▶︎</button>
                  </div>
                </div>
              </div>
            </div>
          `;
          break;
        case 'invoice':
        case 'receipt':
        case 'inv':
          html = `<div id="inv-host-container"></div>`;
          break;
        case 'prescription':
        case 'rx':
        case 'pad':
        case 'clinical':
          html = `<div id="rx-host-container"></div>`;
          break;
      }

      pane.innerHTML = html;

      if (toolId === 'invoice' || toolId === 'receipt' || toolId === 'inv') {
        if (window.InvoiceGenerator) {
          if (toolId === 'receipt') {
            window.InvoiceGenerator.setDocType('receipt');
          }
          window.InvoiceGenerator.mount(pane, this);
        }
        return;
      }

      if (toolId === 'prescription' || toolId === 'rx' || toolId === 'pad' || toolId === 'clinical') {
        if (window.PrescriptionGenerator) {
          window.PrescriptionGenerator.mount(pane, this);
        }
        return;
      }

      if (toolId === 'encrypt') {
        const genBtn = document.getElementById('tm-enc-genpass');
        const passIn = document.getElementById('tm-enc-pass');
        if (genBtn && passIn && window.TextEngine) {
          genBtn.addEventListener('click', () => {
            passIn.value = window.TextEngine.generatePassword(16);
          });
        }
      } else if (toolId === 'disemvowel') {
        const revBtn = document.getElementById('tm-dis-rev-btn');
        const revIn = document.getElementById('tm-dis-rev-in');
        const revOut = document.getElementById('tm-dis-rev-out');
        if (revBtn && revIn && revOut && window.TextEngine) {
          revBtn.addEventListener('click', () => {
            const matches = window.TextEngine.revowel(revIn.value);
            revOut.textContent = matches.length ? 'matches: ' + matches.join(', ') : 'no matches found';
          });
        }
      } else if (toolId === 'diff') {
        const fileIn = document.getElementById('tm-diff-file');
        const diff2Val = document.getElementById('tm-diff2-val');
        const swapBtn = document.getElementById('tm-diff-swap');
        const textarea = document.getElementById('tm-textarea');
        if (fileIn && diff2Val) {
          fileIn.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = (ev) => {
                diff2Val.value = ev.target.result;
                this.setStatus(`loaded text 2: ${file.name}`);
              };
              reader.readAsText(file);
            }
          });
        }
        if (swapBtn && textarea && diff2Val) {
          swapBtn.addEventListener('click', () => {
            this.saveHistory();
            const temp = textarea.value;
            textarea.value = diff2Val.value;
            diff2Val.value = temp;
            this.updateLineCounter();
            this.updateStats();
            this.setStatus('swapped text 1 and text 2');
          });
        }
      } else if (toolId === 'mapdiff') {
        const fileIn = document.getElementById('tm-mapdiff-file');
        const map2Val = document.getElementById('tm-map2-val');
        const swapBtn = document.getElementById('tm-mapdiff-swap');
        const textarea = document.getElementById('tm-textarea');
        if (fileIn && map2Val) {
          fileIn.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = (ev) => {
                map2Val.value = ev.target.result;
                this.setStatus(`loaded map 2: ${file.name}`);
              };
              reader.readAsText(file);
            }
          });
        }
        if (swapBtn && textarea && map2Val) {
          swapBtn.addEventListener('click', () => {
            this.saveHistory();
            const temp = textarea.value;
            textarea.value = map2Val.value;
            map2Val.value = temp;
            this.updateLineCounter();
            this.updateStats();
            this.setStatus('swapped map 1 and map 2');
          });
        }
      } else if (toolId === 'longs' || toolId === 'long-s') {
        const langSel = document.getElementById('tm-longs-lang');
        const infoSpan = document.getElementById('tm-longs-info');
        const unkLabel = document.getElementById('tm-longs-unknown-label');
        if (langSel && infoSpan) {
          const descriptions = {
            en: "english: replaces lowercase 's' at the start and middle of words with 'ſ' following historical printing rules (pre-1800 british & american press).",
            fr: "français: insère le s long (ſ) selon l'orthographe classique française des XVIe-XVIIIe siècles.",
            de: "deutsch: setzt das lange s (ſ) nach historischen Fraktur- und Antiqua-Regeln mit komposita- und silbenanalyse ein.",
            es: "español: aplica las reglas ortográficas históricas del siglo de oro para la ese larga (ſ).",
            it: "italiano: inserisce la s lunga (ſ) secondo le convenzioni tipografiche rinascimentali e moderne."
          };
          langSel.addEventListener('change', () => {
            const v = langSel.value;
            infoSpan.textContent = descriptions[v] || descriptions.en;
            if (unkLabel) unkLabel.style.display = v === 'de' ? 'inline-flex' : 'none';
          });
          if (unkLabel) unkLabel.style.display = langSel.value === 'de' ? 'inline-flex' : 'none';
        }
      } else if (toolId === 'iconv') {
        const actRadios = document.querySelectorAll('input[name="tm-iconv-act"]');
        const convertRow = document.getElementById('tm-iconv-convert-row');
        const updateConvertVisibility = () => {
          const act = document.querySelector('input[name="tm-iconv-act"]:checked')?.value || 'detect';
          if (convertRow) {
            convertRow.style.display = act === 'convert' ? 'flex' : 'none';
          }
        };
        actRadios.forEach(r => r.addEventListener('change', updateConvertVisibility));
        updateConvertVisibility();
      } else if (toolId === 'qrcode' || toolId === 'qr') {
        const textarea = document.getElementById('tm-textarea');
        const typeSelect = document.getElementById('tm-qr-type');
        const eccSelect = document.getElementById('tm-qr-ecc');
        const boostCheck = document.getElementById('tm-qr-boost');
        const maskSelect = document.getElementById('tm-qr-mask');
        const dmShapeSelect = document.getElementById('tm-dm-shape');
        const dmParseCheck = document.getElementById('tm-dm-parsefnc');
        const aztecFmtSelect = document.getElementById('tm-aztec-fmt');
        const aztecEccInput = document.getElementById('tm-aztec-ecc');
        const aztecLayersInput = document.getElementById('tm-aztec-layers');
        const maxiModeSelect = document.getElementById('tm-maxi-mode');
        const scaleInput = document.getElementById('tm-qr-scale');
        const borderInput = document.getElementById('tm-qr-border');
        const darkInput = document.getElementById('tm-qr-color-dark');
        const lightInput = document.getElementById('tm-qr-color-light');
        const paletteSelect = document.getElementById('tm-qr-palette');
        const svgWrap = document.getElementById('tm-qr-svg-wrap');
        const metaEl = document.getElementById('tm-qr-meta');

        const qrOptsRow = document.getElementById('tm-qr-opts-qr');
        const mqrOptsRow = document.getElementById('tm-qr-opts-microqr');
        const mqrVersionSelect = document.getElementById('tm-mqr-version');
        const mqrEccSelect = document.getElementById('tm-mqr-ecc');
        const mqrMaskSelect = document.getElementById('tm-mqr-mask');
        const rmqrOptsRow = document.getElementById('tm-qr-opts-rmqr');
        const rmqrVersionSelect = document.getElementById('tm-rmqr-version');
        const rmqrEccSelect = document.getElementById('tm-rmqr-ecc');
        const dmOptsRow = document.getElementById('tm-qr-opts-dm');
        const aztecOptsRow = document.getElementById('tm-qr-opts-aztec');
        const maxiOptsRow = document.getElementById('tm-qr-opts-maxi');
        const dotOptsRow = document.getElementById('tm-qr-opts-dotcode');
        const dotColsInput = document.getElementById('tm-dot-cols');
        const dotRowsInput = document.getElementById('tm-dot-rows');
        const dotRatioInput = document.getElementById('tm-dot-ratio');
        const dotParseCheck = document.getElementById('tm-dot-parsefnc');
        const dotFastfindCheck = document.getElementById('tm-dot-fastfind');
        const hxOptsRow = document.getElementById('tm-qr-opts-hanxin');
        const hxEccSelect = document.getElementById('tm-hx-ecc');
        const hxVersionInput = document.getElementById('tm-hx-version');
        const hxMaskSelect = document.getElementById('tm-hx-mask');
        const hxParseCheck = document.getElementById('tm-hx-parsefnc');
        const mailmarkOptsRow = document.getElementById('tm-qr-opts-mailmark');
        const mailmarkTypeSelect = document.getElementById('tm-mailmark-type');

        const updateTypeVisibility = () => {
          const type = typeSelect ? typeSelect.value : 'qr';
          if (qrOptsRow) qrOptsRow.style.display = (type === 'qr') ? 'flex' : 'none';
          if (mqrOptsRow) mqrOptsRow.style.display = (type === 'microqr') ? 'flex' : 'none';
          if (rmqrOptsRow) rmqrOptsRow.style.display = (type === 'rmqr') ? 'flex' : 'none';
          if (dmOptsRow) dmOptsRow.style.display = (type === 'datamatrix') ? 'flex' : 'none';
          if (aztecOptsRow) aztecOptsRow.style.display = (type === 'aztec') ? 'flex' : 'none';
          if (maxiOptsRow) maxiOptsRow.style.display = (type === 'maxicode') ? 'flex' : 'none';
          if (dotOptsRow) dotOptsRow.style.display = (type === 'dotcode') ? 'flex' : 'none';
          if (hxOptsRow) hxOptsRow.style.display = (type === 'hanxin') ? 'flex' : 'none';
          if (mailmarkOptsRow) mailmarkOptsRow.style.display = (type === 'mailmark') ? 'flex' : 'none';
        };

        const logoFileInput = document.getElementById('tm-qr-logo-file');
        const logoPickBtn = document.getElementById('tm-qr-logo-pick');
        const logoClearBtn = document.getElementById('tm-qr-logo-clear');
        const logoNameEl = document.getElementById('tm-qr-logo-name');
        const logoOptsEl = document.getElementById('tm-qr-logo-opts');
        const logoSizeInput = document.getElementById('tm-qr-logo-size');
        const logoSizeVal = document.getElementById('tm-qr-logo-size-val');
        const logoPadSelect = document.getElementById('tm-qr-logo-pad');
        const logoEccCheck = document.getElementById('tm-qr-logo-ecc');
        const logoEccWrap = document.getElementById('tm-qr-logo-ecc-wrap');
        const logoNoteEl = document.getElementById('tm-qr-logo-note');

        const refreshLogoUi = (type, res, opts) => {
          const has = !!this.qrLogo;
          const sup = window.TextEngine.logoSupport(type);
          if (logoNameEl) logoNameEl.textContent = has ? this.qrLogo.name : '';
          if (logoClearBtn) logoClearBtn.style.display = has ? '' : 'none';
          if (logoOptsEl) logoOptsEl.style.display = has ? 'inline-flex' : 'none';
          if (logoEccWrap) logoEccWrap.style.display = type === 'qr' ? '' : 'none';
          if (logoSizeVal && logoSizeInput) logoSizeVal.textContent = logoSizeInput.value + '%';
          if (!logoNoteEl) return;
          if (!sup.supported) {
            logoNoteEl.textContent = (has ? 'logo not applied: ' : 'no logo for this symbology: ') + sup.reason;
            return;
          }
          if (!has) {
            logoNoteEl.textContent = 'optional centre image; the error correction rebuilds the hidden modules';
            return;
          }
          if (res.error) {
            logoNoteEl.textContent = 'logo will be applied once the code generates';
            return;
          }
          const w = res.width || res.size, h = res.height || res.size;
          const plan = window.TextEngine.getLogoPlan(type, w, h, res.ecc ? res.ecc.ordinal : 0, opts.logo || {});
          if (!plan.ok) {
            logoNoteEl.textContent = 'logo not applied: ' + plan.reason;
          } else {
            logoNoteEl.textContent = `hides ${(plan.coverage * 100).toFixed(1)}% of the modules; the safe limit here is ${(plan.maxCoverage * 100).toFixed(1)}%` +
              (plan.clamped ? ' (size reduced to fit)' : '') + '. test-scan before printing';
          }
        };

        const readLogoFile = (file) => {
          if (!file) return;
          if (!/^image\//.test(file.type)) return this.setStatus('logo must be an image file');
          if (file.size > 8 * 1024 * 1024) return this.setStatus('logo image is too large (max 8 MB)');
          const reader = new FileReader();
          reader.onerror = () => this.setStatus('could not read that file');
          reader.onload = () => {
            const src = String(reader.result);
            const img = new Image();
            img.onerror = () => this.setStatus('could not decode that image');
            img.onload = () => {
              const nw = img.naturalWidth || 256;
              const nh = img.naturalHeight || 256;
              const finish = (href, image, w, h) => {
                this.qrLogo = { href, image, width: w, height: h, name: file.name };
                this.setStatus('logo loaded: ' + file.name);
                updateLiveQr();
              };
              const MAX = 1024;
              if (file.type !== 'image/svg+xml' && Math.max(nw, nh) > MAX) {
                // keep the embedded copy (and the SVG file) a sensible size
                const k = MAX / Math.max(nw, nh);
                const cw = Math.max(1, Math.round(nw * k));
                const ch = Math.max(1, Math.round(nh * k));
                const c = document.createElement('canvas');
                c.width = cw;
                c.height = ch;
                c.getContext('2d').drawImage(img, 0, 0, cw, ch);
                const href = c.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.92);
                const small = new Image();
                small.onload = () => finish(href, small, cw, ch);
                small.src = href;
              } else {
                finish(src, img, nw, nh);
              }
            };
            img.src = src;
          };
          reader.readAsDataURL(file);
        };

        if (logoPickBtn && logoFileInput) {
          logoPickBtn.addEventListener('click', () => logoFileInput.click());
          logoFileInput.addEventListener('change', () => {
            readLogoFile(logoFileInput.files && logoFileInput.files[0]);
            logoFileInput.value = '';
          });
        }
        if (logoClearBtn) {
          logoClearBtn.addEventListener('click', () => {
            this.qrLogo = null;
            this.setStatus('logo removed');
            updateLiveQr();
          });
        }
        [logoSizeInput, logoPadSelect, logoEccCheck].forEach(el => {
          if (el) {
            el.addEventListener('input', () => updateLiveQr());
            el.addEventListener('change', () => updateLiveQr());
          }
        });

        const updateLiveQr = () => {
          if (!window.TextEngine) return;
          const type = typeSelect ? typeSelect.value : 'qr';
          updateTypeVisibility();

          const rest = window.TextEngine.getSymbologyRestriction(type);
          const noteEl = document.getElementById('tm-qr-restriction-note');
          if (noteEl && rest) {
            noteEl.innerHTML = `
              <div class="tm-restriction-title">ℹ ${escapeHTML(rest.name)} &bull; <span class="c-dim">${escapeHTML(rest.type)}</span></div>
              <div class="tm-restriction-row"><span class="tm-restriction-label">allowed:</span> <span class="tm-restriction-val">${escapeHTML(rest.allowedChars)}</span></div>
              <div class="tm-restriction-row"><span class="tm-restriction-label">capacity:</span> <span class="tm-restriction-val">${escapeHTML(rest.lengthLimit)}</span></div>
              <div class="tm-restriction-note">${escapeHTML(rest.notes)}</div>
            `;
          }

          const rawContent = (textarea && textarea.value) ? textarea.value.trim() : '';
          if (textarea && !textarea.value) {
            if (type === 'hanxin') textarea.placeholder = 'e.g. 述而不作、信而好古';
            else if (type === 'microqr') textarea.placeholder = 'e.g. 12345';
            else if (type === 'rmqr') textarea.placeholder = 'e.g. RMQR-2026';
            else if (type === 'mailmark') textarea.placeholder = 'e.g. JGB 012100123412345678AB19XY1A 0             ';
            else textarea.placeholder = 'type or paste payload text to generate 2D code...';
          }

          let content = rawContent;
          if (!content) {
            if (type === 'microqr') content = '19971123';
            else if (type === 'rmqr') content = 'EIKHI-2002';
            else if (type === 'datamatrix') content = 'Il n\'y a pas de hors-texte.';
            else if (type === 'aztec') content = 'Il n\'y a pas de hors-texte.';
            else if (type === 'maxicode') content = 'Il n\'y a pas de hors-texte.';
            else if (type === 'dotcode') content = 'Il n\'y a pas de hors-texte.';
            else if (type === 'hanxin') content = '述而不作、信而好古';
            else if (type === 'mailmark') content = 'JGB 012100123412345678AB19XY1A 0             ';
            else content = 'Il n\'y a pas de hors-texte.';
          }

          const scale = parseInt(scaleInput ? scaleInput.value : 8, 10) || 8;
          const border = parseInt(borderInput ? borderInput.value : 4, 10);
          const darkColor = darkInput ? darkInput.value : '#000000';
          const lightColor = lightInput ? lightInput.value : '#ffffff';

          const opts = {
            scale: Math.max(1, Math.min(20, Math.round(scale / 2) || 3)),
            border: Math.max(0, border !== undefined ? border : 2),
            darkColor,
            lightColor
          };

          if (type === 'qr') {
            opts.ecc = eccSelect ? eccSelect.value : 'medium';
            opts.boostEcc = boostCheck ? boostCheck.checked : true;
            opts.mask = parseInt(maskSelect ? maskSelect.value : -1, 10);
          } else if (type === 'microqr') {
            if (mqrVersionSelect && mqrVersionSelect.value !== 'auto') opts.version = mqrVersionSelect.value;
            if (mqrEccSelect && mqrEccSelect.value !== 'auto') opts.eclevel = mqrEccSelect.value;
            if (mqrMaskSelect && parseInt(mqrMaskSelect.value, 10) >= 0) opts.mask = parseInt(mqrMaskSelect.value, 10);
          } else if (type === 'rmqr') {
            if (rmqrVersionSelect && rmqrVersionSelect.value !== 'auto') opts.version = rmqrVersionSelect.value;
            if (rmqrEccSelect) opts.eclevel = rmqrEccSelect.value;
          } else if (type === 'datamatrix') {
            if (dmShapeSelect && dmShapeSelect.value !== 'auto') opts.shape = dmShapeSelect.value;
            if (dmParseCheck && dmParseCheck.checked) opts.parsefnc = true;
          } else if (type === 'aztec') {
            if (aztecFmtSelect && aztecFmtSelect.value !== 'auto') opts.format = aztecFmtSelect.value;
            if (aztecEccInput && aztecEccInput.value) opts.eclevel = parseInt(aztecEccInput.value, 10);
            if (aztecLayersInput && parseInt(aztecLayersInput.value, 10) > 0) opts.layers = parseInt(aztecLayersInput.value, 10);
          } else if (type === 'maxicode') {
            opts.mode = parseInt(maxiModeSelect ? maxiModeSelect.value : 4, 10);
          } else if (type === 'dotcode') {
            if (dotColsInput && parseInt(dotColsInput.value, 10) > 0) opts.columns = parseInt(dotColsInput.value, 10);
            if (dotRowsInput && parseInt(dotRowsInput.value, 10) > 0) opts.rows = parseInt(dotRowsInput.value, 10);
            if (dotRatioInput && dotRatioInput.value) opts.ratio = Number(dotRatioInput.value);
            if (dotParseCheck && dotParseCheck.checked) opts.parsefnc = true;
            if (dotFastfindCheck && dotFastfindCheck.checked) opts.fastfind = true;
          } else if (type === 'hanxin') {
            opts.eclevel = hxEccSelect ? hxEccSelect.value : 'L2';
            if (hxVersionInput && parseInt(hxVersionInput.value, 10) > 0) opts.version = parseInt(hxVersionInput.value, 10);
            if (hxMaskSelect && parseInt(hxMaskSelect.value, 10) > 0) opts.mask = parseInt(hxMaskSelect.value, 10);
            if (hxParseCheck && hxParseCheck.checked) opts.parsefnc = true;
          } else if (type === 'mailmark') {
            if (mailmarkTypeSelect && mailmarkTypeSelect.value !== 'auto') opts.type = mailmarkTypeSelect.value;
          }

          this.applyQrLogo(type, opts);
          const res = window.TextEngine.generate2DCode(content, type, opts);

          if (res.error) {
            refreshLogoUi(type, res, opts);
            if (metaEl) metaEl.textContent = 'Error: ' + res.error;
            if (svgWrap) svgWrap.innerHTML = `<span style="color:#ff5555;font-size:0.8rem;padding:6px;display:block;">${escapeHTML(res.error)}</span>`;
            return;
          }

          const svgXml = window.TextEngine.generate2DCodeSvg(content, type, opts);

          if (svgWrap) {
            svgWrap.innerHTML = svgXml;
            svgWrap.style.background = lightColor;
          }
          refreshLogoUi(type, res, opts);
          if (metaEl) {
            if (type === 'qr') {
              metaEl.textContent = `QR Ver ${res.version} (${res.size}x${res.size}) | ${res.eccName} | Mask ${res.mask}`;
            } else if (type === 'microqr') {
              metaEl.textContent = `Micro QR (${res.width}x${res.height}) | ${content.length} chars`;
            } else if (type === 'rmqr') {
              metaEl.textContent = `rMQR (${res.width}x${res.height}) | ${content.length} chars`;
            } else if (type === 'datamatrix') {
              metaEl.textContent = `Data Matrix (${res.width}x${res.height}) | ${content.length} chars`;
            } else if (type === 'aztec') {
              metaEl.textContent = `Aztec (${res.width}x${res.height}) | ${content.length} chars`;
            } else if (type === 'maxicode') {
              metaEl.textContent = `MaxiCode (Mode ${res.mode || 4}) | ${content.length} chars`;
            } else if (type === 'dotcode') {
              metaEl.textContent = `DotCode (${res.width}x${res.height}) | ${content.length} chars`;
            } else if (type === 'hanxin') {
              metaEl.textContent = `Han Xin Code/汉信码 (${res.width}x${res.height}) | ${content.length} chars`;
            } else if (type === 'mailmark') {
              metaEl.textContent = `Royal Mail 2D Mailmark (${res.width}x${res.height}) | ${content.length} chars`;
            }
          }
        };

        if (paletteSelect && darkInput && lightInput) {
          paletteSelect.addEventListener('change', () => {
            const p = paletteSelect.value;
            if (p === 'bw') {
              darkInput.value = '#000000';
              lightInput.value = '#ffffff';
            } else if (p === 'matrix') {
              darkInput.value = '#00ff66';
              lightInput.value = '#000000';
            } else if (p === 'dracula') {
              darkInput.value = '#990000';
              lightInput.value = '#000000';
            } else if (p === 'nord') {
              darkInput.value = '#88c0d0';
              lightInput.value = '#2e3440';
            } else if (p === 'cyberpunk') {
              darkInput.value = '#00ffff';
              lightInput.value = '#0d0221';
            }
            updateLiveQr();
          });
        }

        if (typeSelect) {
          typeSelect.addEventListener('change', () => {
            updateTypeVisibility();
            updateLiveQr();
          });
        }

        [eccSelect, boostCheck, maskSelect, mqrVersionSelect, mqrEccSelect, mqrMaskSelect, rmqrVersionSelect, rmqrEccSelect, dmShapeSelect, dmParseCheck, aztecFmtSelect, aztecEccInput, aztecLayersInput, maxiModeSelect, dotColsInput, dotRowsInput, dotRatioInput, dotParseCheck, dotFastfindCheck, hxEccSelect, hxVersionInput, hxMaskSelect, hxParseCheck, mailmarkTypeSelect, scaleInput, borderInput, darkInput, lightInput].forEach(el => {
          if (el) {
            el.addEventListener('input', updateLiveQr);
            el.addEventListener('change', updateLiveQr);
          }
        });

        if (textarea) {
          textarea.addEventListener('input', updateLiveQr);
        }

        const qrPngSizeSelect = document.getElementById('tm-qr-png-size');
        const qrCustomSizeInput = document.getElementById('tm-qr-custom-size');

        if (qrPngSizeSelect && qrCustomSizeInput) {
          qrPngSizeSelect.addEventListener('change', () => {
            if (qrPngSizeSelect.value === 'custom') {
              qrCustomSizeInput.style.display = 'inline-block';
              qrCustomSizeInput.focus();
            } else {
              qrCustomSizeInput.style.display = 'none';
            }
          });
        }

        const getContentFor2D = (t) => {
          const val = (textarea && textarea.value) ? textarea.value.trim() : '';
          if (val) return val;
          if (t === 'hanxin') return '述而不作、信而好古';
          if (t === 'microqr') return '19972311';
          if (t === 'rmqr') return 'EIKHI-2002';
          return 'Il n\'y a pas de hors-texte.';
        };

        const dlPngBtn = document.getElementById('tm-qr-dl-png');
        const dlSvgBtn = document.getElementById('tm-qr-dl-svg');
        const copyAsciiBtn = document.getElementById('tm-qr-copy-ascii');
        const copySvgBtn = document.getElementById('tm-qr-copy-svg');

        if (dlPngBtn) {
          dlPngBtn.addEventListener('click', () => {
            const type = typeSelect ? typeSelect.value : 'qr';
            const content = getContentFor2D(type);
            const scale = parseInt(scaleInput ? scaleInput.value : 8, 10) || 8;
            const border = parseInt(borderInput ? borderInput.value : 4, 10);
            const darkColor = darkInput ? darkInput.value : '#000000';
            const lightColor = lightInput ? lightInput.value : '#ffffff';
            const opts = { scale, border, darkColor, lightColor };
            if (type === 'qr') {
              opts.ecc = eccSelect ? eccSelect.value : 'medium';
              opts.boostEcc = boostCheck ? boostCheck.checked : true;
            } else if (type === 'microqr') {
              if (mqrVersionSelect && mqrVersionSelect.value !== 'auto') opts.version = mqrVersionSelect.value;
              if (mqrEccSelect && mqrEccSelect.value !== 'auto') opts.eclevel = mqrEccSelect.value;
              if (mqrMaskSelect && parseInt(mqrMaskSelect.value, 10) >= 0) opts.mask = parseInt(mqrMaskSelect.value, 10);
            } else if (type === 'rmqr') {
              if (rmqrVersionSelect && rmqrVersionSelect.value !== 'auto') opts.version = rmqrVersionSelect.value;
              if (rmqrEccSelect) opts.eclevel = rmqrEccSelect.value;
            } else if (type === 'datamatrix') {
              if (dmShapeSelect && dmShapeSelect.value !== 'auto') opts.shape = dmShapeSelect.value;
              if (dmParseCheck && dmParseCheck.checked) opts.parsefnc = true;
            } else if (type === 'aztec') {
              if (aztecFmtSelect && aztecFmtSelect.value !== 'auto') opts.format = aztecFmtSelect.value;
              if (aztecEccInput && aztecEccInput.value) opts.eclevel = parseInt(aztecEccInput.value, 10);
              if (aztecLayersInput && parseInt(aztecLayersInput.value, 10) > 0) opts.layers = parseInt(aztecLayersInput.value, 10);
            } else if (type === 'maxicode') {
              opts.mode = parseInt(maxiModeSelect ? maxiModeSelect.value : 4, 10);
            } else if (type === 'dotcode') {
              if (dotColsInput && parseInt(dotColsInput.value, 10) > 0) opts.columns = parseInt(dotColsInput.value, 10);
              if (dotRowsInput && parseInt(dotRowsInput.value, 10) > 0) opts.rows = parseInt(dotRowsInput.value, 10);
              if (dotRatioInput && dotRatioInput.value) opts.ratio = Number(dotRatioInput.value);
              if (dotParseCheck && dotParseCheck.checked) opts.parsefnc = true;
              if (dotFastfindCheck && dotFastfindCheck.checked) opts.fastfind = true;
            } else if (type === 'hanxin') {
              opts.eclevel = hxEccSelect ? hxEccSelect.value : 'L2';
              if (hxVersionInput && parseInt(hxVersionInput.value, 10) > 0) opts.version = parseInt(hxVersionInput.value, 10);
              if (hxMaskSelect && parseInt(hxMaskSelect.value, 10) > 0) opts.mask = parseInt(hxMaskSelect.value, 10);
              if (hxParseCheck && hxParseCheck.checked) opts.parsefnc = true;
            }

            if (qrPngSizeSelect) {
              if (qrPngSizeSelect.value === 'custom' && qrCustomSizeInput) {
                opts.targetSize = Math.min(4000, Math.max(50, parseInt(qrCustomSizeInput.value, 10) || 4000));
              } else if (qrPngSizeSelect.value !== 'auto') {
                opts.targetSize = Math.min(4000, Math.max(50, parseInt(qrPngSizeSelect.value, 10) || 4000));
              }
            }

            this.applyQrLogo(type, opts);
            const canvas = window.TextEngine.generate2DCodeCanvas(content, type, opts);
            if (!canvas) return this.setStatus('failed to generate PNG image');
            const dataUrl = canvas.toDataURL ? canvas.toDataURL('image/png') : '';
            if (!dataUrl) return this.setStatus('failed to export PNG data');
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = `${type}-code.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            this.setStatus(`downloaded ${type}-code.png (${canvas.width}×${canvas.height} px)`);
          });
        }

        if (dlSvgBtn) {
          dlSvgBtn.addEventListener('click', () => {
            const type = typeSelect ? typeSelect.value : 'qr';
            const content = getContentFor2D(type);
            const border = parseInt(borderInput ? borderInput.value : 4, 10);
            const darkColor = darkInput ? darkInput.value : '#000000';
            const lightColor = lightInput ? lightInput.value : '#ffffff';
            const opts = { border, darkColor, lightColor };
            if (type === 'qr') {
              opts.ecc = eccSelect ? eccSelect.value : 'medium';
              opts.boostEcc = boostCheck ? boostCheck.checked : true;
            } else if (type === 'microqr') {
              if (mqrVersionSelect && mqrVersionSelect.value !== 'auto') opts.version = mqrVersionSelect.value;
              if (mqrEccSelect && mqrEccSelect.value !== 'auto') opts.eclevel = mqrEccSelect.value;
              if (mqrMaskSelect && parseInt(mqrMaskSelect.value, 10) >= 0) opts.mask = parseInt(mqrMaskSelect.value, 10);
            } else if (type === 'rmqr') {
              if (rmqrVersionSelect && rmqrVersionSelect.value !== 'auto') opts.version = rmqrVersionSelect.value;
              if (rmqrEccSelect) opts.eclevel = rmqrEccSelect.value;
            } else if (type === 'datamatrix') {
              if (dmShapeSelect && dmShapeSelect.value !== 'auto') opts.shape = dmShapeSelect.value;
              if (dmParseCheck && dmParseCheck.checked) opts.parsefnc = true;
            } else if (type === 'aztec') {
              if (aztecFmtSelect && aztecFmtSelect.value !== 'auto') opts.format = aztecFmtSelect.value;
              if (aztecEccInput && aztecEccInput.value) opts.eclevel = parseInt(aztecEccInput.value, 10);
              if (aztecLayersInput && parseInt(aztecLayersInput.value, 10) > 0) opts.layers = parseInt(aztecLayersInput.value, 10);
            } else if (type === 'maxicode') {
              opts.mode = parseInt(maxiModeSelect ? maxiModeSelect.value : 4, 10);
            } else if (type === 'dotcode') {
              if (dotColsInput && parseInt(dotColsInput.value, 10) > 0) opts.columns = parseInt(dotColsInput.value, 10);
              if (dotRowsInput && parseInt(dotRowsInput.value, 10) > 0) opts.rows = parseInt(dotRowsInput.value, 10);
              if (dotRatioInput && dotRatioInput.value) opts.ratio = Number(dotRatioInput.value);
              if (dotParseCheck && dotParseCheck.checked) opts.parsefnc = true;
              if (dotFastfindCheck && dotFastfindCheck.checked) opts.fastfind = true;
            } else if (type === 'hanxin') {
              opts.eclevel = hxEccSelect ? hxEccSelect.value : 'L2';
              if (hxVersionInput && parseInt(hxVersionInput.value, 10) > 0) opts.version = parseInt(hxVersionInput.value, 10);
              if (hxMaskSelect && parseInt(hxMaskSelect.value, 10) > 0) opts.mask = parseInt(hxMaskSelect.value, 10);
              if (hxParseCheck && hxParseCheck.checked) opts.parsefnc = true;
            }

            this.applyQrLogo(type, opts);
            const svgXml = window.TextEngine.generate2DCodeSvg(content, type, opts);
            const blob = new Blob([svgXml], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${type}-code.svg`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            this.setStatus(`downloaded ${type}-code.svg`);
          });
        }

        if (copyAsciiBtn) {
          copyAsciiBtn.addEventListener('click', () => {
            const type = typeSelect ? typeSelect.value : 'qr';
            const content = getContentFor2D(type);
            const opts = { border: 1 };
            if (type === 'qr') {
              opts.ecc = eccSelect ? eccSelect.value : 'medium';
              opts.boostEcc = boostCheck ? boostCheck.checked : true;
            } else if (type === 'microqr') {
              if (mqrVersionSelect && mqrVersionSelect.value !== 'auto') opts.version = mqrVersionSelect.value;
              if (mqrEccSelect && mqrEccSelect.value !== 'auto') opts.eclevel = mqrEccSelect.value;
              if (mqrMaskSelect && parseInt(mqrMaskSelect.value, 10) >= 0) opts.mask = parseInt(mqrMaskSelect.value, 10);
            } else if (type === 'rmqr') {
              if (rmqrVersionSelect && rmqrVersionSelect.value !== 'auto') opts.version = rmqrVersionSelect.value;
              if (rmqrEccSelect) opts.eclevel = rmqrEccSelect.value;
            } else if (type === 'datamatrix') {
              if (dmShapeSelect && dmShapeSelect.value !== 'auto') opts.shape = dmShapeSelect.value;
              if (dmParseCheck && dmParseCheck.checked) opts.parsefnc = true;
            } else if (type === 'aztec') {
              if (aztecFmtSelect && aztecFmtSelect.value !== 'auto') opts.format = aztecFmtSelect.value;
              if (aztecEccInput && aztecEccInput.value) opts.eclevel = parseInt(aztecEccInput.value, 10);
              if (aztecLayersInput && parseInt(aztecLayersInput.value, 10) > 0) opts.layers = parseInt(aztecLayersInput.value, 10);
            } else if (type === 'maxicode') {
              opts.mode = parseInt(maxiModeSelect ? maxiModeSelect.value : 4, 10);
            } else if (type === 'dotcode') {
              if (dotColsInput && parseInt(dotColsInput.value, 10) > 0) opts.columns = parseInt(dotColsInput.value, 10);
              if (dotRowsInput && parseInt(dotRowsInput.value, 10) > 0) opts.rows = parseInt(dotRowsInput.value, 10);
              if (dotRatioInput && dotRatioInput.value) opts.ratio = Number(dotRatioInput.value);
              if (dotParseCheck && dotParseCheck.checked) opts.parsefnc = true;
              if (dotFastfindCheck && dotFastfindCheck.checked) opts.fastfind = true;
            } else if (type === 'hanxin') {
              opts.eclevel = hxEccSelect ? hxEccSelect.value : 'L2';
              if (hxVersionInput && parseInt(hxVersionInput.value, 10) > 0) opts.version = parseInt(hxVersionInput.value, 10);
              if (hxMaskSelect && parseInt(hxMaskSelect.value, 10) > 0) opts.mask = parseInt(hxMaskSelect.value, 10);
              if (hxParseCheck && hxParseCheck.checked) opts.parsefnc = true;
            }

            const res = window.TextEngine.generate2DCode(content, type, opts);
            if (res.error) return this.setStatus('2D code error: ' + res.error);
            const ascii = window.TextEngine.generate2DCodeAscii(res, { border: 1 });
            navigator.clipboard.writeText(ascii).then(() => {
              this.setStatus(`copied ASCII ${res.typeName || type} to clipboard`);
            }).catch(() => {
              this.setStatus(`ASCII ready`);
            });
          });
        }

        if (copySvgBtn) {
          copySvgBtn.addEventListener('click', () => {
            const type = typeSelect ? typeSelect.value : 'qr';
            const content = getContentFor2D(type);
            const border = parseInt(borderInput ? borderInput.value : 4, 10);
            const darkColor = darkInput ? darkInput.value : '#000000';
            const lightColor = lightInput ? lightInput.value : '#ffffff';
            const opts = { border, darkColor, lightColor };
            if (type === 'qr') {
              opts.ecc = eccSelect ? eccSelect.value : 'medium';
              opts.boostEcc = boostCheck ? boostCheck.checked : true;
            } else if (type === 'microqr') {
              if (mqrVersionSelect && mqrVersionSelect.value !== 'auto') opts.version = mqrVersionSelect.value;
              if (mqrEccSelect && mqrEccSelect.value !== 'auto') opts.eclevel = mqrEccSelect.value;
              if (mqrMaskSelect && parseInt(mqrMaskSelect.value, 10) >= 0) opts.mask = parseInt(mqrMaskSelect.value, 10);
            } else if (type === 'rmqr') {
              if (rmqrVersionSelect && rmqrVersionSelect.value !== 'auto') opts.version = rmqrVersionSelect.value;
              if (rmqrEccSelect) opts.eclevel = rmqrEccSelect.value;
            } else if (type === 'datamatrix') {
              if (dmShapeSelect && dmShapeSelect.value !== 'auto') opts.shape = dmShapeSelect.value;
              if (dmParseCheck && dmParseCheck.checked) opts.parsefnc = true;
            } else if (type === 'aztec') {
              if (aztecFmtSelect && aztecFmtSelect.value !== 'auto') opts.format = aztecFmtSelect.value;
              if (aztecEccInput && aztecEccInput.value) opts.eclevel = parseInt(aztecEccInput.value, 10);
              if (aztecLayersInput && parseInt(aztecLayersInput.value, 10) > 0) opts.layers = parseInt(aztecLayersInput.value, 10);
            } else if (type === 'maxicode') {
              opts.mode = parseInt(maxiModeSelect ? maxiModeSelect.value : 4, 10);
            } else if (type === 'dotcode') {
              if (dotColsInput && parseInt(dotColsInput.value, 10) > 0) opts.columns = parseInt(dotColsInput.value, 10);
              if (dotRowsInput && parseInt(dotRowsInput.value, 10) > 0) opts.rows = parseInt(dotRowsInput.value, 10);
              if (dotRatioInput && dotRatioInput.value) opts.ratio = Number(dotRatioInput.value);
              if (dotParseCheck && dotParseCheck.checked) opts.parsefnc = true;
              if (dotFastfindCheck && dotFastfindCheck.checked) opts.fastfind = true;
            } else if (type === 'hanxin') {
              opts.eclevel = hxEccSelect ? hxEccSelect.value : 'L2';
              if (hxVersionInput && parseInt(hxVersionInput.value, 10) > 0) opts.version = parseInt(hxVersionInput.value, 10);
              if (hxMaskSelect && parseInt(hxMaskSelect.value, 10) > 0) opts.mask = parseInt(hxMaskSelect.value, 10);
              if (hxParseCheck && hxParseCheck.checked) opts.parsefnc = true;
            }

            this.applyQrLogo(type, opts);
            const svgXml = window.TextEngine.generate2DCodeSvg(content, type, opts);
            navigator.clipboard.writeText(svgXml).then(() => {
              this.setStatus('copied SVG XML to clipboard');
            }).catch(() => {
              this.setStatus('SVG XML ready');
            });
          });
        }

        updateLiveQr();
      } else if (toolId === 'barcode' || toolId === 'bc') {
        const textarea = document.getElementById('tm-textarea');
        const formatSelect = document.getElementById('tm-bc-format');
        const pdfOptsRow = document.getElementById('tm-bc-pdf-opts');
        const pdfColsInput = document.getElementById('tm-pdf-cols');
        const pdfRowsInput = document.getElementById('tm-pdf-rows');
        const pdfEccInput = document.getElementById('tm-pdf-ecc');
        const pdfCompactCheck = document.getElementById('tm-pdf-compact');
        const widthInput = document.getElementById('tm-bc-width');
        const heightInput = document.getElementById('tm-bc-height');
        const marginInput = document.getElementById('tm-bc-margin');
        const displayValCheck = document.getElementById('tm-bc-display-val');
        const textPosSelect = document.getElementById('tm-bc-textpos');
        const textAlignSelect = document.getElementById('tm-bc-textalign');
        const fontSizeInput = document.getElementById('tm-bc-fontsize');
        const barColorInput = document.getElementById('tm-bc-color-bar');
        const bgColorInput = document.getElementById('tm-bc-color-bg');
        const paletteSelect = document.getElementById('tm-bc-palette');
        const svgWrap = document.getElementById('tm-bc-svg-wrap');
        const metaEl = document.getElementById('tm-bc-meta');

        const updateBcFormatVisibility = () => {
          const fmt = formatSelect ? formatSelect.value : 'CODE128';
          const isPdf = fmt === 'pdf417' || fmt === 'compactpdf417';
          if (pdfOptsRow) pdfOptsRow.style.display = isPdf ? 'flex' : 'none';
        };

        const getBcContent = () => {
          let content = (textarea && textarea.value) ? textarea.value.trim() : '';
          if (!content) {
            const fmt = formatSelect ? formatSelect.value : 'CODE128';
            if (fmt === 'EAN13') content = '202604062336';
            else if (fmt === 'EAN8') content = '2710199';
            else if (fmt === 'UPC') content = '19971123021';
            else if (fmt === 'CODE128A') content = 'NULL';
            else if (fmt === 'CODE128C') content = '17102005';
            else if (fmt === 'UPCE') content = '01234565';
            else if (fmt === 'pharmacode') content = '3010';
            else if (fmt === 'ITF14') content = '2002120912009';
            else if (fmt === 'codabar') content = '17102005';
            else if (fmt === 'postnet') content = '11372631461';
            else if (fmt === 'planet') content = '1997112302177';
            else if (fmt === 'onecode') content = '0123456709498765432101234567891';
            else if (fmt === 'rm4scc') content = 'LE28HS9Z';
            else if (fmt === 'kix') content = '1231FZ13XHS';
            else if (fmt === 'mailmark4s') content = '11100010112345678AB19XY1A ';
            else if (fmt === 'mailmark2d') content = 'JGB 012100123412345678AB19XY1A 0             ';
            else if (fmt === 'MSI' || fmt === 'MSI10' || fmt === 'MSI11') content = '100011727819641';
            else if (fmt === 'pdf417' || fmt === 'compactpdf417') content = '100011727819641';
            else content = 'EIKHI-2002';
          }
          return content;
        };

        const updateLiveBarcode = () => {
          if (!window.TextEngine) return;
          updateBcFormatVisibility();
          const format = formatSelect ? formatSelect.value : 'CODE128';

          const rest = window.TextEngine.getSymbologyRestriction(format);
          const noteEl = document.getElementById('tm-bc-restriction-note');
          if (noteEl && rest) {
            noteEl.innerHTML = `
              <div class="tm-restriction-title">ℹ ${escapeHTML(rest.name)} &bull; <span class="c-dim">${escapeHTML(rest.type)}</span></div>
              <div class="tm-restriction-row"><span class="tm-restriction-label">allowed:</span> <span class="tm-restriction-val">${escapeHTML(rest.allowedChars)}</span></div>
              <div class="tm-restriction-row"><span class="tm-restriction-label">length:</span> <span class="tm-restriction-val">${escapeHTML(rest.lengthLimit)}</span></div>
              <div class="tm-restriction-note">${escapeHTML(rest.notes)}</div>
            `;
          }

          const content = getBcContent();

          const width = parseInt(widthInput ? widthInput.value : 2, 10) || 2;
          const height = parseInt(heightInput ? heightInput.value : 80, 10) || 80;
          const margin = parseInt(marginInput ? marginInput.value : 10, 10) || 10;
          const displayValue = displayValCheck ? displayValCheck.checked : true;
          const textPosition = textPosSelect ? textPosSelect.value : 'bottom';
          const textAlign = textAlignSelect ? textAlignSelect.value : 'center';
          const fontSize = parseInt(fontSizeInput ? fontSizeInput.value : 16, 10) || 16;
          const lineColor = barColorInput ? barColorInput.value : '#000000';
          const background = bgColorInput ? bgColorInput.value : '#ffffff';

          const bcOpts = {
            format,
            width,
            height,
            margin,
            displayValue,
            textPosition,
            textAlign,
            fontSize,
            lineColor,
            background
          };

          if (format === 'pdf417' || format === 'compactpdf417') {
            if (pdfColsInput && parseInt(pdfColsInput.value, 10) > 0) bcOpts.columns = parseInt(pdfColsInput.value, 10);
            if (pdfRowsInput && parseInt(pdfRowsInput.value, 10) > 0) bcOpts.rows = parseInt(pdfRowsInput.value, 10);
            if (pdfEccInput && pdfEccInput.value !== '') bcOpts.eclevel = parseInt(pdfEccInput.value, 10);
            if (pdfCompactCheck && pdfCompactCheck.checked) bcOpts.compact = true;
          }

          const res = window.TextEngine.generateBarcode(content, bcOpts);

          if (res.error) {
            if (metaEl) metaEl.textContent = 'error: ' + res.error;
            if (svgWrap) svgWrap.innerHTML = `<span style="color:#ff5555;font-size:0.8rem;padding:6px;display:block;">${escapeHTML(res.error)}</span>`;
            return;
          }

          const svgXml = window.TextEngine.generateBarcodeSvg(content, bcOpts);

          if (svgWrap) {
            svgWrap.innerHTML = svgXml;
            svgWrap.style.background = background;
          }
          if (metaEl) {
            metaEl.textContent = `${res.format} | ${res.totalModules} modules | ${content.length} chars`;
          }
        };

        if (paletteSelect && barColorInput && bgColorInput) {
          paletteSelect.addEventListener('change', () => {
            const p = paletteSelect.value;
            if (p === 'bw') {
              barColorInput.value = '#000000';
              bgColorInput.value = '#ffffff';
            } else if (p === 'matrix') {
              barColorInput.value = '#00ff66';
              bgColorInput.value = '#000000';
            } else if (p === 'dracula') {
              barColorInput.value = '#990000';
              bgColorInput.value = '#000000';
            } else if (p === 'nord') {
              barColorInput.value = '#88c0d0';
              bgColorInput.value = '#2e3440';
            } else if (p === 'cyberpunk') {
              barColorInput.value = '#00ffff';
              bgColorInput.value = '#0d0221';
            }
            updateLiveBarcode();
          });
        }

        if (formatSelect) {
          formatSelect.addEventListener('change', () => {
            updateBcFormatVisibility();
            updateLiveBarcode();
          });
        }

        [pdfColsInput, pdfRowsInput, pdfEccInput, pdfCompactCheck, widthInput, heightInput, marginInput, displayValCheck, textPosSelect, textAlignSelect, fontSizeInput, barColorInput, bgColorInput].forEach(el => {
          if (el) {
            el.addEventListener('input', updateLiveBarcode);
            el.addEventListener('change', updateLiveBarcode);
          }
        });

        if (textarea) {
          textarea.addEventListener('input', updateLiveBarcode);
        }

        const bcPngSizeSelect = document.getElementById('tm-bc-png-size');
        const bcCustomSizeInput = document.getElementById('tm-bc-custom-size');

        if (bcPngSizeSelect && bcCustomSizeInput) {
          bcPngSizeSelect.addEventListener('change', () => {
            if (bcPngSizeSelect.value === 'custom') {
              bcCustomSizeInput.style.display = 'inline-block';
              bcCustomSizeInput.focus();
            } else {
              bcCustomSizeInput.style.display = 'none';
            }
          });
        }

        const dlPngBtn = document.getElementById('tm-bc-dl-png');
        const dlSvgBtn = document.getElementById('tm-bc-dl-svg');
        const copyAsciiBtn = document.getElementById('tm-bc-copy-ascii');
        const copySvgBtn = document.getElementById('tm-bc-copy-svg');

        if (dlPngBtn) {
          dlPngBtn.addEventListener('click', () => {
            const content = getBcContent();
            const format = formatSelect ? formatSelect.value : 'CODE128';
            const width = parseInt(widthInput ? widthInput.value : 2, 10) || 2;
            const height = parseInt(heightInput ? heightInput.value : 80, 10) || 80;
            const margin = parseInt(marginInput ? marginInput.value : 10, 10) || 10;
            const displayValue = displayValCheck ? displayValCheck.checked : true;
            const textPosition = textPosSelect ? textPosSelect.value : 'bottom';
            const textAlign = textAlignSelect ? textAlignSelect.value : 'center';
            const fontSize = parseInt(fontSizeInput ? fontSizeInput.value : 16, 10) || 16;
            const lineColor = barColorInput ? barColorInput.value : '#000000';
            const background = bgColorInput ? bgColorInput.value : '#ffffff';

            const bcOpts = { format, width, height, margin, displayValue, textPosition, textAlign, fontSize, lineColor, background };
            if (format === 'pdf417' || format === 'compactpdf417') {
              if (pdfColsInput && parseInt(pdfColsInput.value, 10) > 0) bcOpts.columns = parseInt(pdfColsInput.value, 10);
              if (pdfRowsInput && parseInt(pdfRowsInput.value, 10) > 0) bcOpts.rows = parseInt(pdfRowsInput.value, 10);
              if (pdfEccInput && pdfEccInput.value !== '') bcOpts.eclevel = parseInt(pdfEccInput.value, 10);
              if (pdfCompactCheck && pdfCompactCheck.checked) bcOpts.compact = true;
            }

            if (bcPngSizeSelect) {
              if (bcPngSizeSelect.value === 'custom' && bcCustomSizeInput) {
                bcOpts.targetSize = Math.min(4000, Math.max(50, parseInt(bcCustomSizeInput.value, 10) || 4000));
              } else if (bcPngSizeSelect.value !== 'auto') {
                bcOpts.targetSize = Math.min(4000, Math.max(50, parseInt(bcPngSizeSelect.value, 10) || 4000));
              }
            }

            const canvas = window.TextEngine.generateBarcodeCanvas(content, bcOpts);
            if (!canvas) return this.setStatus('failed to generate PNG image');
            const dataUrl = canvas.toDataURL ? canvas.toDataURL('image/png') : '';
            if (!dataUrl) return this.setStatus('failed to export PNG data');
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = `barcode-${format.toLowerCase()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            this.setStatus(`downloaded barcode-${format.toLowerCase()}.png (${canvas.width}×${canvas.height} px)`);
          });
        }

        if (dlSvgBtn) {
          dlSvgBtn.addEventListener('click', () => {
            const content = getBcContent();
            const format = formatSelect ? formatSelect.value : 'CODE128';
            const width = parseInt(widthInput ? widthInput.value : 2, 10) || 2;
            const height = parseInt(heightInput ? heightInput.value : 80, 10) || 80;
            const margin = parseInt(marginInput ? marginInput.value : 10, 10) || 10;
            const displayValue = displayValCheck ? displayValCheck.checked : true;
            const textPosition = textPosSelect ? textPosSelect.value : 'bottom';
            const textAlign = textAlignSelect ? textAlignSelect.value : 'center';
            const fontSize = parseInt(fontSizeInput ? fontSizeInput.value : 16, 10) || 16;
            const lineColor = barColorInput ? barColorInput.value : '#000000';
            const background = bgColorInput ? bgColorInput.value : '#ffffff';

            const bcOpts = { format, width, height, margin, displayValue, textPosition, textAlign, fontSize, lineColor, background };
            if (format === 'pdf417' || format === 'compactpdf417') {
              if (pdfColsInput && parseInt(pdfColsInput.value, 10) > 0) bcOpts.columns = parseInt(pdfColsInput.value, 10);
              if (pdfRowsInput && parseInt(pdfRowsInput.value, 10) > 0) bcOpts.rows = parseInt(pdfRowsInput.value, 10);
              if (pdfEccInput && pdfEccInput.value !== '') bcOpts.eclevel = parseInt(pdfEccInput.value, 10);
              if (pdfCompactCheck && pdfCompactCheck.checked) bcOpts.compact = true;
            }

            const res = window.TextEngine.generateBarcode(content, bcOpts);
            if (res.error) return this.setStatus('barcode error: ' + res.error);
            const svgXml = window.TextEngine.generateBarcodeSvg(content, bcOpts);
            const blob = new Blob([svgXml], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `barcode-${format.toLowerCase()}.svg`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            this.setStatus(`downloaded barcode-${format.toLowerCase()}.svg`);
          });
        }

        if (copyAsciiBtn) {
          copyAsciiBtn.addEventListener('click', () => {
            const content = getBcContent();
            const format = formatSelect ? formatSelect.value : 'CODE128';
            const displayValue = displayValCheck ? displayValCheck.checked : true;
            const textPosition = textPosSelect ? textPosSelect.value : 'bottom';
            const bcOpts = { format, displayValue, textPosition };
            if (format === 'pdf417' || format === 'compactpdf417') {
              if (pdfColsInput && parseInt(pdfColsInput.value, 10) > 0) bcOpts.columns = parseInt(pdfColsInput.value, 10);
              if (pdfRowsInput && parseInt(pdfRowsInput.value, 10) > 0) bcOpts.rows = parseInt(pdfRowsInput.value, 10);
              if (pdfEccInput && pdfEccInput.value !== '') bcOpts.eclevel = parseInt(pdfEccInput.value, 10);
              if (pdfCompactCheck && pdfCompactCheck.checked) bcOpts.compact = true;
            }
            const res = window.TextEngine.generateBarcode(content, bcOpts);
            if (res.error) return this.setStatus('Barcode Error: ' + res.error);
            const ascii = window.TextEngine.generateBarcodeAscii(res, { height: 6, margin: 2, displayValue, textPosition });
            navigator.clipboard.writeText(ascii).then(() => {
              this.setStatus('copied ASCII barcode to clipboard');
            }).catch(() => {
              this.setStatus('ASCII barcode ready');
            });
          });
        }

        if (copySvgBtn) {
          copySvgBtn.addEventListener('click', () => {
            const content = getBcContent();
            const format = formatSelect ? formatSelect.value : 'CODE128';
            const width = parseInt(widthInput ? widthInput.value : 2, 10) || 2;
            const height = parseInt(heightInput ? heightInput.value : 80, 10) || 80;
            const margin = parseInt(marginInput ? marginInput.value : 10, 10) || 10;
            const displayValue = displayValCheck ? displayValCheck.checked : true;
            const textPosition = textPosSelect ? textPosSelect.value : 'bottom';
            const textAlign = textAlignSelect ? textAlignSelect.value : 'center';
            const fontSize = parseInt(fontSizeInput ? fontSizeInput.value : 16, 10) || 16;
            const lineColor = barColorInput ? barColorInput.value : '#000000';
            const background = bgColorInput ? bgColorInput.value : '#ffffff';

            const bcOpts = { format, width, height, margin, displayValue, textPosition, textAlign, fontSize, lineColor, background };
            if (format === 'pdf417' || format === 'compactpdf417') {
              if (pdfColsInput && parseInt(pdfColsInput.value, 10) > 0) bcOpts.columns = parseInt(pdfColsInput.value, 10);
              if (pdfRowsInput && parseInt(pdfRowsInput.value, 10) > 0) bcOpts.rows = parseInt(pdfRowsInput.value, 10);
              if (pdfEccInput && pdfEccInput.value !== '') bcOpts.eclevel = parseInt(pdfEccInput.value, 10);
              if (pdfCompactCheck && pdfCompactCheck.checked) bcOpts.compact = true;
            }

            const res = window.TextEngine.generateBarcode(content, bcOpts);
            if (res.error) return this.setStatus('Barcode Error: ' + res.error);
            const svgXml = window.TextEngine.generateBarcodeSvg(content, bcOpts);
            navigator.clipboard.writeText(svgXml).then(() => {
              this.setStatus('copied barcode SVG XML to clipboard');
            }).catch(() => {
              this.setStatus('barcode SVG ready');
            });
          });
        }

        updateLiveBarcode();
      } else if (toolId === 'decayfmt') {
        const engine = window.TextEngine && window.TextEngine.decayfmt;
        if (!engine) return;

        // Elements
        const tabSim = document.getElementById('tm-decay-tab-sim');
        const tabGlitch = document.getElementById('tm-decay-tab-glitch');
        const simControls = document.getElementById('tm-decay-sim-controls');
        const glitchControls = document.getElementById('tm-decay-glitch-controls');

        const dropzone = document.getElementById('tm-decay-dropzone');
        const fileInput = document.getElementById('tm-decay-file-input');
        const dropInfo = document.getElementById('tm-decay-dropzone-info');

        const xRange = document.getElementById('tm-decay-x-range');
        const xNum = document.getElementById('tm-decay-x-num');
        const probBadge = document.getElementById('tm-decay-prob-badge');
        const formatBadge = document.getElementById('tm-decay-sim-format-badge');
        const opensBadge = document.getElementById('tm-decay-sim-opens-badge');
        const statusInfo = document.getElementById('tm-decay-status-info');
        const resBadge = document.getElementById('tm-decay-res-badge');

        const meterFill = document.getElementById('tm-decay-meter-fill');
        const meterText = document.getElementById('tm-decay-meter-text');

        const canvas = document.getElementById('tm-decay-canvas');
        const ctx = canvas ? canvas.getContext('2d') : null;
        const toggleViewBtn = document.getElementById('tm-decay-toggle-view');

        const simOpenBtn = document.getElementById('tm-decay-sim-open-btn');
        const simDlIdcyBtn = document.getElementById('tm-decay-sim-dl-idcy');
        const simExportCleanBtn = document.getElementById('tm-decay-sim-export-clean');
        const simResetBtn = document.getElementById('tm-decay-sim-reset-btn');

        const itersNum = document.getElementById('tm-decay-iters-num');
        const glitchRunBtn = document.getElementById('tm-decay-glitch-run-btn');
        const glitchStepBtn = document.getElementById('tm-decay-glitch-step-btn');
        const glitchResetBtn = document.getElementById('tm-decay-glitch-reset-btn');
        const glitchDlBtn = document.getElementById('tm-decay-glitch-dl-btn');
        const glitchDlIdcyBtn = document.getElementById('tm-decay-glitch-dl-idcy');

        const textarea = document.getElementById('tm-textarea');

        // State for this session
        const state = {
          mode: 'simulator', // 'simulator' | 'glitcher'
          fileType: 'text', // 'image' | 'text' | 'binary'
          fileName: 'note.txt',
          width: 0,
          height: 0,
          originalBytes: null,
          currentBytes: null,
          openCount: 0,
          viewingOriginal: false,
          x: 3.0
        };

        const updateProbabilityDisplay = () => {
          state.x = Math.max(0.1, parseFloat(xNum ? xNum.value : 3.0) || 3.0);
          const prob = engine.calculateProbability(state.x);
          const probPct = (prob * 100).toFixed(1);
          if (probBadge) probBadge.textContent = `p ≈ ${probPct}% / open`;
          if (formatBadge) {
            const ext = state.fileType === 'image' ? 'idcy' : 'tdcy';
            formatBadge.textContent = `format: .${ext}${Math.round(state.x)} (${state.fileType})`;
          }
        };

        const updateEntropyMeter = () => {
          if (!meterFill || !meterText) return;
          if (state.openCount === 0 || !state.currentBytes) {
            meterFill.style.width = '0%';
            meterText.textContent = '0%';
            return;
          }
          const p = engine.calculateProbability(state.x);
          const cumEntropy = Math.min(100, Math.round((1.0 - Math.pow(1.0 - p, state.openCount)) * 100));
          meterFill.style.width = `${cumEntropy}%`;
          meterText.textContent = `${cumEntropy}%`;
        };

        const renderCanvas = (bytesToRender) => {
          if (!ctx || !canvas || state.fileType !== 'image' || !bytesToRender) return;
          const w = state.width || 128;
          const h = state.height || 128;
          canvas.width = w;
          canvas.height = h;

          try {
            const imgData = ctx.createImageData(w, h);
            imgData.data.set(bytesToRender);
            ctx.putImageData(imgData, 0, 0);
          } catch (e) {
            console.error('error rendering decay canvas:', e);
          }
        };

        const downloadBlob = (blob, filename) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          this.setStatus(`downloaded: ${filename}`);
        };

        // Tab Switching
        if (tabSim && tabGlitch && simControls && glitchControls) {
          tabSim.addEventListener('click', () => {
            state.mode = 'simulator';
            tabSim.classList.add('active');
            tabGlitch.classList.remove('active');
            simControls.style.display = 'flex';
            glitchControls.style.display = 'none';
          });
          tabGlitch.addEventListener('click', () => {
            state.mode = 'glitcher';
            tabGlitch.classList.add('active');
            tabSim.classList.remove('active');
            simControls.style.display = 'none';
            glitchControls.style.display = 'flex';
          });
        }

        // Instability Inputs
        if (xRange && xNum) {
          xRange.addEventListener('input', () => {
            xNum.value = xRange.value;
            updateProbabilityDisplay();
          });
          xNum.addEventListener('input', () => {
            xRange.value = xNum.value;
            updateProbabilityDisplay();
          });
        }

        // View toggle (decayed vs original)
        if (toggleViewBtn) {
          toggleViewBtn.addEventListener('click', () => {
            if (state.fileType === 'image') {
              state.viewingOriginal = !state.viewingOriginal;
              toggleViewBtn.textContent = state.viewingOriginal ? 'view: original' : 'view: decayed';
              renderCanvas(state.viewingOriginal ? state.originalBytes : state.currentBytes);
            }
          });
        }

        // File loader function
        const loadFileObject = (file) => {
          if (!file) return;
          state.fileName = file.name;
          state.openCount = 0;
          state.viewingOriginal = false;
          if (opensBadge) opensBadge.textContent = 'opens: 0';
          if (dropInfo) dropInfo.textContent = `loaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;

          const lowerName = file.name.toLowerCase();
          const parsed = engine.parseFilename(file.name);

          // Check if file is native .idcy or .tdcy
          if (parsed && (parsed.prefix === 'idcy' || parsed.prefix === 'tdcy')) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              const u8 = new Uint8Array(ev.target.result);
              const headerRes = engine.parseHeader(u8);
              if (headerRes.error) {
                alert('decayfmt: ' + headerRes.error);
                return;
              }
              state.fileType = headerRes.fileType;
              state.x = parsed.x || 3.0;
              if (xNum) xNum.value = state.x;
              if (xRange) xRange.value = state.x;
              updateProbabilityDisplay();

              state.originalBytes = new Uint8Array(headerRes.payload);
              state.currentBytes = new Uint8Array(headerRes.payload);

              if (state.fileType === 'image') {
                state.width = headerRes.width;
                state.height = headerRes.height;
                if (resBadge) resBadge.textContent = `${state.width}×${state.height} px`;
                renderCanvas(state.currentBytes);
                if (textarea) textarea.value = `[decayfmt native image: ${file.name}]\nDimensions: ${state.width} x ${state.height}\nPayload: ${state.currentBytes.length} raw RGBA bytes\nInstability: x=${state.x}\n\nClick "open / read file" to trigger decay!`;
              } else {
                if (resBadge) resBadge.textContent = 'text mode';
                const decoded = engine.decodeLossyText(state.currentBytes);
                if (textarea) textarea.value = decoded;
              }
              if (statusInfo) statusInfo.textContent = `Native .${parsed.prefix} loaded (pristine)`;
              this.setStatus(`loaded native decayfmt file: ${file.name}`);
              updateEntropyMeter();
            };
            reader.readAsArrayBuffer(file);
            return;
          }

          // Check if file is an image
          if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp|gif)$/i.test(lowerName)) {
            state.fileType = 'image';
            if (resBadge) resBadge.textContent = 'image mode';
            updateProbabilityDisplay();

            const img = new Image();
            const url = URL.createObjectURL(file);
            img.onload = () => {
              URL.revokeObjectURL(url);
              const offCanvas = document.createElement('canvas');
              offCanvas.width = img.naturalWidth;
              offCanvas.height = img.naturalHeight;
              const offCtx = offCanvas.getContext('2d');
              offCtx.drawImage(img, 0, 0);

              const imgData = offCtx.getImageData(0, 0, img.naturalWidth, img.naturalHeight);
              state.width = img.naturalWidth;
              state.height = img.naturalHeight;
              state.originalBytes = new Uint8Array(imgData.data.buffer);
              state.currentBytes = new Uint8Array(state.originalBytes);

              if (resBadge) resBadge.textContent = `${state.width}×${state.height} px`;
              renderCanvas(state.currentBytes);
              if (textarea) textarea.value = `[image loaded: ${file.name}]\nResolution: ${state.width} x ${state.height} px\nRaw RGBA payload: ${state.currentBytes.length} bytes\n\nReady to simulate decay or glitch.`;
              if (statusInfo) statusInfo.textContent = `Image ready: ${state.width}×${state.height}`;
              this.setStatus(`loaded image: ${file.name}`);
              updateEntropyMeter();
            };
            img.src = url;
            return;
          }

          // Text file fallback
          const reader = new FileReader();
          reader.onload = (ev) => {
            state.fileType = 'text';
            if (resBadge) resBadge.textContent = 'text mode';
            updateProbabilityDisplay();

            const text = ev.target.result;
            if (textarea) textarea.value = text;
            state.originalBytes = new TextEncoder().encode(text);
            state.currentBytes = new Uint8Array(state.originalBytes);
            if (statusInfo) statusInfo.textContent = `Text loaded (${state.originalBytes.length} bytes)`;
            this.setStatus(`loaded text file: ${file.name}`);
            updateEntropyMeter();
          };
          reader.readAsText(file);
        };

        // File dropzone clicks & drag-drop
        if (dropzone && fileInput) {
          dropzone.addEventListener('click', () => fileInput.click());
          fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
              loadFileObject(e.target.files[0]);
            }
          });
          dropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropzone.classList.add('dragover');
          });
          dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
          dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
            if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
              loadFileObject(e.dataTransfer.files[0]);
            }
          });
        }

        // Ensure state has payload if user typed in textarea directly
        const syncFromTextareaIfNeeded = () => {
          if (state.fileType === 'image' && state.currentBytes) return;
          const text = textarea ? textarea.value : '';
          state.fileType = 'text';
          state.originalBytes = new TextEncoder().encode(text);
          if (!state.currentBytes || state.openCount === 0) {
            state.currentBytes = new Uint8Array(state.originalBytes);
          }
        };

        // Action: Open / Read File (+1 Decay)
        if (simOpenBtn) {
          simOpenBtn.addEventListener('click', () => {
            syncFromTextareaIfNeeded();
            if (!state.currentBytes || state.currentBytes.length === 0) {
              alert('decayfmt: please enter text in editor or upload a file first.');
              return;
            }

            state.openCount++;
            engine.corruptPayload(state.currentBytes, state.fileType, state.x, 1);

            if (opensBadge) opensBadge.textContent = `opens: ${state.openCount}`;
            if (statusInfo) statusInfo.textContent = `contract paid: decayed in-place on open #${state.openCount}`;

            if (state.fileType === 'image') {
              renderCanvas(state.currentBytes);
              this.setStatus(`open #${state.openCount}: color channels mutated`);
            } else {
              const decayedText = engine.decodeLossyText(state.currentBytes);
              if (textarea) textarea.value = decayedText;
              this.setStatus(`open #${state.openCount}: printable ASCII substitutions written`);
            }

            updateEntropyMeter();
            this.updateLineCounter();
            this.updateStats();
          });
        }

        // Action: Reset Pristine (Simulator)
        if (simResetBtn) {
          simResetBtn.addEventListener('click', () => {
            if (state.originalBytes) {
              state.currentBytes = new Uint8Array(state.originalBytes);
              state.openCount = 0;
              if (opensBadge) opensBadge.textContent = 'opens: 0';
              if (statusInfo) statusInfo.textContent = 'reset to 0 opens';
              if (state.fileType === 'image') {
                renderCanvas(state.currentBytes);
              } else {
                if (textarea) textarea.value = engine.decodeLossyText(state.currentBytes);
              }
              updateEntropyMeter();
              this.setStatus('reset to pristine state');
            }
          });
        }

        // Action: Download .idcy / .tdcy (Simulator)
        const triggerIdcyDownload = () => {
          syncFromTextareaIfNeeded();
          if (!state.currentBytes) return;
          const xInt = Math.round(state.x) || 3;
          let blob = null;
          let filename = '';

          const base = state.fileName ? state.fileName.replace(/\.[^/.]+$/, "") : 'file';

          if (state.fileType === 'image') {
            const encoded = engine.encodeImage(state.width, state.height, state.currentBytes);
            blob = new Blob([encoded], { type: 'application/octet-stream' });
            filename = `${base}.idcy${xInt}`;
          } else {
            const header = engine.buildHeader('text');
            const full = new Uint8Array(header.length + state.currentBytes.length);
            full.set(header, 0);
            full.set(state.currentBytes, header.length);
            blob = new Blob([full], { type: 'application/octet-stream' });
            filename = `${base}.tdcy${xInt}`;
          }

          downloadBlob(blob, filename);
        };

        if (simDlIdcyBtn) simDlIdcyBtn.addEventListener('click', triggerIdcyDownload);
        if (glitchDlIdcyBtn) glitchDlIdcyBtn.addEventListener('click', triggerIdcyDownload);

        // Action: Export viewable PNG / TXT
        if (simExportCleanBtn) {
          simExportCleanBtn.addEventListener('click', () => {
            syncFromTextareaIfNeeded();
            const base = state.fileName ? state.fileName.replace(/\.[^/.]+$/, "") : 'decayed';
            if (state.fileType === 'image') {
              if (canvas) {
                canvas.toBlob((blob) => {
                  if (blob) downloadBlob(blob, `${base}_decayed_open${state.openCount}.png`);
                }, 'image/png');
              }
            } else {
              const text = engine.decodeLossyText(state.currentBytes || new Uint8Array());
              const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
              downloadBlob(blob, `${base}_decayed_open${state.openCount}.txt`);
            }
          });
        }

        // Action: Corrupt Now (Direct Glitcher)
        if (glitchRunBtn) {
          glitchRunBtn.addEventListener('click', () => {
            syncFromTextareaIfNeeded();
            if (!state.currentBytes) return;
            const n = Math.max(1, parseInt(itersNum ? itersNum.value : 1, 10) || 1);
            state.openCount += n;

            engine.corruptPayload(state.currentBytes, state.fileType, state.x, n);
            if (statusInfo) statusInfo.textContent = `applied ${n} compound decay iteration(s)`;

            if (state.fileType === 'image') {
              renderCanvas(state.currentBytes);
            } else {
              if (textarea) textarea.value = engine.decodeLossyText(state.currentBytes);
            }

            updateEntropyMeter();
            this.setStatus(`corrupted with ${n} iterations at x=${state.x}`);
            this.updateLineCounter();
            this.updateStats();
          });
        }

        // Action: +1 Step (Glitcher)
        if (glitchStepBtn) {
          glitchStepBtn.addEventListener('click', () => {
            if (simOpenBtn) simOpenBtn.click();
          });
        }

        // Action: Reset (Glitcher)
        if (glitchResetBtn) {
          glitchResetBtn.addEventListener('click', () => {
            if (simResetBtn) simResetBtn.click();
          });
        }

        // Action: Download Corrupted File (Glitcher)
        if (glitchDlBtn) {
          glitchDlBtn.addEventListener('click', () => {
            if (simExportCleanBtn) simExportCleanBtn.click();
          });
        }

        // Initial setup
        updateProbabilityDisplay();
        updateEntropyMeter();
      } else if (toolId === 'unicodemap') {
        const engine = window.TextEngine && window.TextEngine.unicodemap;
        if (!engine) return;

        const ensureNotoSerifCJK = () => {
          if (document.getElementById('noto-serif-cjk-css')) return;
          const link = document.createElement('link');
          link.id = 'noto-serif-cjk-css';
          link.rel = 'stylesheet';
          link.dataset.unicodeFont = '';
          link.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;600&family=Noto+Serif+SC:wght@400;600&family=Noto+Serif+TC:wght@400;600&family=Noto+Serif+HK:wght@400;600&family=Noto+Serif+JP:wght@400;600&family=Noto+Naskh+Arabic:wght@400;600&family=Noto+Serif+Armenian:wght@400;600&family=Noto+Serif+Devanagari:wght@400;600&family=Noto+Serif+Bengali:wght@400;600&family=Noto+Serif+Hebrew:wght@400;600&family=Noto+Serif+Georgian:wght@400;600&family=Noto+Serif+Thai:wght@400;600&family=Noto+Serif+Khmer:wght@400;600&family=Noto+Serif+Sinhala:wght@400;600&family=Noto+Serif+Myanmar:wght@400;600&family=Noto+Serif+Lao:wght@400;600&family=Noto+Serif+Ethiopic:wght@400;600&family=Noto+Serif+Tibetan:wght@400;700&family=Noto+Serif+Gurmukhi:wght@400;600&family=Noto+Serif+Gujarati:wght@400;600&family=Noto+Serif+Tamil:wght@400;600&family=Noto+Serif+Telugu:wght@400;600&family=Noto+Serif+Kannada:wght@400;600&family=Noto+Serif+Malayalam:wght@400;600&family=Noto+Serif+Grantha&family=Noto+Serif+Tangut&display=swap';
          document.head.appendChild(link);
        };
        ensureNotoSerifCJK();

        // Pan-Unicode on-demand loader for specialized scripts without a Serif variant
        const SPECIALIZED_NOTO_FONTS = {
          'Egyptian Hieroglyph': 'Noto+Sans+Egyptian+Hieroglyphs',
          'Anatolian Hieroglyphs': 'Noto+Sans+Anatolian+Hieroglyphs',
          'Cuneiform': 'Noto+Sans+Cuneiform',
          'Linear B': 'Noto+Sans+Linear+B',
          'Linear A': 'Noto+Sans+Linear+A',
          'Ugaritic': 'Noto+Sans+Ugaritic',
          'Old Persian': 'Noto+Sans+Old+Persian',
          'Phoenician': 'Noto+Sans+Phoenician',
          'Imperial Aramaic': 'Noto+Sans+Imperial+Aramaic',
          'Runic': 'Noto+Sans+Runic',
          'Ogham': 'Noto+Sans+Ogham',
          'Gothic': 'Noto+Sans+Gothic',
          'Cherokee': 'Noto+Sans+Cherokee',
          'Canadian Aboriginal': 'Noto+Sans+Canadian+Aboriginal',
          'Mongolian': 'Noto+Sans+Mongolian',
          'Thaana': 'Noto+Sans+Thaana',
          'Tifinagh': 'Noto+Sans+Tifinagh',
          'Vai': 'Noto+Sans+Vai',
          'Bamum': 'Noto+Sans+Bamum',
          'Javanese': 'Noto+Sans+Javanese',
          'Balinese': 'Noto+Sans+Balinese',
          'Sundanese': 'Noto+Sans+Sundanese',
          'Batak': 'Noto+Sans+Batak',
          'Buginese': 'Noto+Sans+Buginese',
          'Cham': 'Noto+Sans+Cham',
          'Tai Le': 'Noto+Sans+Tai+Le',
          'New Tai Lue': 'Noto+Sans+New+Tai+Lue',
          'Tai Tham': 'Noto+Sans+Tai+Tham',
          'Tai Viet': 'Noto+Sans+Tai+Viet',
          'Meetei Mayek': 'Noto+Sans+Meetei+Mayek',
          'Lepcha': 'Noto+Sans+Lepcha',
          'Ol Chiki': 'Noto+Sans+Ol+Chiki',
          'Glagolitic': 'Noto+Sans+Glagolitic',
          'Deseret': 'Noto+Sans+Deseret',
          'Shavian': 'Noto+Sans+Shavian',
          'Osmanya': 'Noto+Sans+Osmanya',
          'Brahmi': 'Noto+Sans+Brahmi',
          'Kaithi': 'Noto+Sans+Kaithi',
          'Sharada': 'Noto+Sans+Sharada',
          'Siddham': 'Noto+Sans+Siddham',
          'Modi': 'Noto+Sans+Modi',
          'Takri': 'Noto+Sans+Takri',
          'Warang Citi': 'Noto+Sans+Warang+Citi',
          'Nandinagari': 'Noto+Sans+Nandinagari',
          'Soyombo': 'Noto+Sans+Soyombo',
          'Zanabazar Square': 'Noto+Sans+Zanabazar+Square',
          'Bhaiksuki': 'Noto+Sans+Bhaiksuki',
          'Marchen': 'Noto+Sans+Marchen',
          'Masaram Gondi': 'Noto+Sans+Masaram+Gondi',
          'Gunjala Gondi': 'Noto+Sans+Gunjala+Gondi',
          'Kawi': 'Noto+Sans+Kawi',
          'Mro': 'Noto+Sans+Mro',
          'Tangsa': 'Noto+Sans+Tangsa',
          'Bassa Vah': 'Noto+Sans+Bassa+Vah',
          'Pahawh Hmong': 'Noto+Sans+Pahawh+Hmong',
          'Medefaidrin': 'Noto+Sans+Medefaidrin',
          'Miao': 'Noto+Sans+Miao',
          'Nushu': 'Noto+Sans+Nushu',
          'Duployan': 'Noto+Sans+Duployan',
          'SignWriting': 'Noto+Sans+SignWriting',
          'Adlam': 'Noto+Sans+Adlam',
          'Wancho': 'Noto+Sans+Wancho',
          'Nag Mundari': 'Noto+Sans+Nag+Mundari',
          'Hanifi Rohingya': 'Noto+Sans+Hanifi+Rohingya',
          'Old Sogdian': 'Noto+Sans+Old+Sogdian',
          'Sogdian': 'Noto+Sans+Sogdian',
          'Chorasmian': 'Noto+Sans+Chorasmian',
          'Elymaic': 'Noto+Sans+Elymaic',
          'Nabataean': 'Noto+Sans+Nabataean',
          'Palmyrene': 'Noto+Sans+Palmyrene',
          'Hatran': 'Noto+Sans+Hatran',
          'Lydian': 'Noto+Sans+Lydian',
          'Carian': 'Noto+Sans+Carian',
          'Lycian': 'Noto+Sans+Lycian',
          'Old Italic': 'Noto+Sans+Old+Italic',
          'Old Turkic': 'Noto+Sans+Old+Turkic',
          'Old Hungarian': 'Noto+Sans+Old+Hungarian',
          'Old South Arabian': 'Noto+Sans+Old+South+Arabian',
          'Old North Arabian': 'Noto+Sans+Old+North+Arabian',
          'Manichaean': 'Noto+Sans+Manichaean',
          'Avestan': 'Noto+Sans+Avestan',
          'Inscriptional Parthian': 'Noto+Sans+Inscriptional+Parthian',
          'Inscriptional Pahlavi': 'Noto+Sans+Inscriptional+Pahlavi',
          'Psalter Pahlavi': 'Noto+Sans+Psalter+Pahlavi',
          'Tagalog': 'Noto+Sans+Tagalog',
          'Hanunoo': 'Noto+Sans+Hanunoo',
          'Buhid': 'Noto+Sans+Buhid',
          'Tagbanwa': 'Noto+Sans+Tagbanwa',
          'Limbu': 'Noto+Sans+Limbu',
          'Syloti Nagri': 'Noto+Sans+Syloti+Nagri',
          'Phags Pa': 'Noto+Sans+Phags+Pa',
          'Phags-pa': 'Noto+Sans+Phags+Pa',
          'Saurashtra': 'Noto+Sans+Saurashtra',
          'Kayah Li': 'Noto+Sans+Kayah+Li',
          'Rejang': 'Noto+Sans+Rejang',
          'Coptic': 'Noto+Sans+Coptic',
          'Samaritan': 'Noto+Sans+Samaritan',
          'NKo': 'Noto+Sans+NKo',
          'Mandaic': 'Noto+Sans+Mandaic',
          'Syriac': 'Noto+Sans+Syriac',
          'Yi': 'Noto+Sans+Yi',
          'Lisu': 'Noto+Sans+Lisu',
          'Osage': 'Noto+Sans+Osage',
          'Elbasan': 'Noto+Sans+Elbasan',
          'Caucasian Albanian': 'Noto+Sans+Caucasian+Albanian',
          'Vithkuqi': 'Noto+Sans+Vithkuqi',
          'Cypriot': 'Noto+Sans+Cypriot',
          'Meroitic': 'Noto+Sans+Meroitic',
          'Kharoshthi': 'Noto+Sans+Kharoshthi',
          'Yezidi': 'Noto+Sans+Yezidi',
          'Old Uyghur': 'Noto+Sans+Old+Uyghur',
          'Sora Sompeng': 'Noto+Sans+Sora+Sompeng',
          'Chakma': 'Noto+Sans+Chakma',
          'Mahajani': 'Noto+Sans+Mahajani',
          'Khojki': 'Noto+Sans+Khojki',
          'Multani': 'Noto+Sans+Multani',
          'Khudawadi': 'Noto+Sans+Khudawadi',
          'Newa': 'Noto+Sans+Newa',
          'Tirhuta': 'Noto+Sans+Tirhuta',
          'Ahom': 'Noto+Sans+Ahom',
          'Dogra': 'Noto+Sans+Dogra',
          'Dives Akuru': 'Noto+Sans+Dives+Akuru',
          'Pau Cin Hau': 'Noto+Sans+Pau+Cin+Hau',
          'Sunuwar': 'Noto+Sans+Sunuwar',
          'Makasar': 'Noto+Sans+Makasar',
          'Nyiakeng Puachue Hmong': 'Noto+Sans+Nyiakeng+Puachue+Hmong',
          'Toto': 'Noto+Sans+Toto',
          'Mende Kikakui': 'Noto+Sans+Mende+Kikakui',
          'Siyaq': 'Noto+Sans+Indic+Siyaq+Numbers',
          'Symbols': 'Noto+Sans+Symbols+2',
          'Arrows': 'Noto+Sans+Symbols+2',
          'Geometric': 'Noto+Sans+Symbols+2',
          'Box Drawing': 'Noto+Sans+Symbols+2',
          'Block Elements': 'Noto+Sans+Symbols+2',
          'Braille': 'Noto+Sans+Symbols+2',
          'Mahjong': 'Noto+Sans+Symbols+2',
          'Domino': 'Noto+Sans+Symbols+2',
          'Playing Cards': 'Noto+Sans+Symbols+2',
          'Mathematical': 'Noto+Sans+Math',
          'Musical': 'Noto+Music'
        };

        const loadedNotoFonts = this.loadedNotoFonts ??= new Set();
        const ensureNotoForBlock = (blockName) => {
          if (!blockName) return;
          let fontParam = null;
          for (const [key, param] of Object.entries(SPECIALIZED_NOTO_FONTS)) {
            if (blockName.includes(key)) {
              fontParam = param;
              break;
            }
          }
          if (!fontParam || loadedNotoFonts.has(fontParam)) return;
          loadedNotoFonts.add(fontParam);
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.dataset.unicodeFont = '';
          link.href = 'https://fonts.googleapis.com/css2?family=' + fontParam + '&display=swap';
          document.head.appendChild(link);
        };

        let currentCp = 0x0041;
        let pageStart = 0x0000;
        let currentFontMode = 'noto-auto';
        let currentFilter = 'all';

        const planeSelect = document.getElementById('tm-unimap-plane-select');
        const blockSelect = document.getElementById('tm-unimap-block-select');
        const fontSelect = document.getElementById('tm-unimap-font-select');
        const filterSelect = document.getElementById('tm-unimap-filter-select');
        const gridEl = document.getElementById('tm-unimap-grid');
        const rangeLbl = document.getElementById('tm-unimap-range-lbl');
        const blockLbl = document.getElementById('tm-unimap-block-lbl');
        const filterIndicator = document.getElementById('tm-unimap-grid-filter-status') || document.getElementById('tm-unimap-filter-indicator');
        const prevBlkBtn = document.getElementById('tm-unimap-prev-blk');
        const nextBlkBtn = document.getElementById('tm-unimap-next-blk');
        const prevPageBtn = document.getElementById('tm-unimap-prev-page');
        const nextPageBtn = document.getElementById('tm-unimap-next-page');
        const prevCharBtn = document.getElementById('tm-unimap-prev-char-btn');
        const nextCharBtn = document.getElementById('tm-unimap-next-char-btn');
        const gotoInput = document.getElementById('tm-unimap-goto-input');
        const gotoBtn = document.getElementById('tm-unimap-goto-btn');
        const searchInput = document.getElementById('tm-unimap-search-input');
        const searchResults = document.getElementById('tm-unimap-search-results');
        const previewGlyph = document.getElementById('tm-unimap-preview-glyph');
        const insertBtn = document.getElementById('tm-unimap-insert-btn');
        const copyCharBtn = document.getElementById('tm-unimap-copy-char-btn');
        const copyCpBtn = document.getElementById('tm-unimap-copy-cp-btn');
        let activeTab = 'map';
        let currentRadicalNum = 1;
        let rsData = (engine && engine.rsIndexCache) || (typeof window !== 'undefined' && window.__UNICODE_RSINDEX__) || null;

        const tabMapBtn = document.getElementById('tm-unimap-tab-map');
        const tabRsBtn = document.getElementById('tm-unimap-tab-rs');
        const toolbarMap = document.getElementById('tm-unimap-toolbar-map');
        const toolbarRs = document.getElementById('tm-unimap-toolbar-rs');
        const paneMap = document.getElementById('tm-unimap-pane-map');
        const paneRs = document.getElementById('tm-unimap-pane-rs');
        const radSelect = document.getElementById('tm-unimap-rs-rad-select');
        const strokeSelect = document.getElementById('tm-unimap-rs-stroke-select');
        const prevRadBtn = document.getElementById('tm-unimap-rs-prev-rad');
        const nextRadBtn = document.getElementById('tm-unimap-rs-next-rad');
        const rsContainer = document.getElementById('tm-unimap-rs-container');
        const rsInfoLbl = document.getElementById('tm-unimap-rs-info-lbl');
        const rsTotalLbl = document.getElementById('tm-unimap-rs-total-lbl');
        const rsFindInput = document.getElementById('tm-unimap-rs-find-input');
        const rsFindBtn = document.getElementById('tm-unimap-rs-find-btn');
        const rsJumpBtn = document.getElementById('tm-unimap-cjk-rs-jump');

        const schemaSelect = document.getElementById('tm-unimap-rs-schema-select');
        const kangxiControls = document.getElementById('tm-unimap-rs-kangxi-controls');
        const pedControls = document.getElementById('tm-unimap-rs-ped-controls');
        const pedSelect = document.getElementById('tm-unimap-rs-ped-select');
        const prevPedBtn = document.getElementById('tm-unimap-rs-prev-ped');
        const nextPedBtn = document.getElementById('tm-unimap-rs-next-ped');
        const wordDecompBox = document.getElementById('tm-unimap-rs-word-decomp');
        const decompWordLbl = document.getElementById('tm-unimap-decomp-word');
        const decompChipsBox = document.getElementById('tm-unimap-decomp-chips');
        const decompCloseBtn = document.getElementById('tm-unimap-decomp-close');
        const pedJumpBtn = document.getElementById('tm-unimap-ped-rs-jump');

        let currentSchema = 'kangxi';
        let currentPedTier = '1';
        let pedData = (engine && engine.cjkPedagogyCache) || (typeof window !== 'undefined' && window.__CJK_PEDAGOGY__) || null;
        let strokePlayerTimer = null;
        let strokePlayerIdx = -1;
        let strokePlayerData = null;

        // Learner Suite Elements & State
        const studyModesBox = document.getElementById('tm-unimap-study-modes');
        const modeGridBtn = document.getElementById('tm-unimap-mode-grid');
        const modeDeckBtn = document.getElementById('tm-unimap-mode-deck');
        const modeVocabBtn = document.getElementById('tm-unimap-mode-vocab');
        const masteryFilterSelect = document.getElementById('tm-unimap-mastery-filter');
        const exportAnkiBtn = document.getElementById('tm-unimap-export-anki');

        const studyProgressBox = document.getElementById('tm-unimap-study-progress-box');
        const progressStatsEl = document.getElementById('tm-unimap-progress-stats');
        const progressSubstatsEl = document.getElementById('tm-unimap-progress-substats');
        const progressFillEl = document.getElementById('tm-unimap-progress-fill');

        const deckPane = document.getElementById('tm-unimap-rs-deck');
        const deckCardCounter = document.getElementById('tm-deck-card-counter');
        const deckStarBtn = document.getElementById('tm-deck-star-btn');
        const deckShuffleBtn = document.getElementById('tm-deck-shuffle-btn');
        const deckFront = document.getElementById('tm-deck-front');
        const deckChar = document.getElementById('tm-deck-char');
        const deckHint = document.getElementById('tm-deck-hint');
        const deckRevealBtn = document.getElementById('tm-deck-reveal-btn');
        const deckBack = document.getElementById('tm-deck-back');
        const deckPinyin = document.getElementById('tm-deck-pinyin');
        const deckAudioBtn = document.getElementById('tm-deck-audio-btn');
        const deckDef = document.getElementById('tm-deck-definition');
        const deckKanji = document.getElementById('tm-deck-kanji');
        const deckCompounds = document.getElementById('tm-deck-compounds');
        const deckGradeAgain = document.getElementById('tm-deck-grade-again');
        const deckGradeHard = document.getElementById('tm-deck-grade-hard');
        const deckGradeGood = document.getElementById('tm-deck-grade-good');
        const deckGradeEasy = document.getElementById('tm-deck-grade-easy');
        const deckPrevBtn = document.getElementById('tm-deck-prev-btn');
        const deckNextBtn = document.getElementById('tm-deck-next-btn');
        const deckResetBtn = document.getElementById('tm-deck-reset-btn');

        const vocabPane = document.getElementById('tm-unimap-rs-vocab');
        const vocabCountLbl = document.getElementById('tm-vocab-count-lbl');
        const vocabFilterInput = document.getElementById('tm-vocab-filter-input');
        const vocabListScroll = document.getElementById('tm-vocab-list-scroll');

        let currentViewMode = 'grid'; // 'grid' | 'deck' | 'vocab'
        let currentMasteryFilter = 'all';
        let deckCards = [];
        let deckIndex = 0;
        let deckFlipped = false;

        const MASTERY_KEY = 'tm_cjk_mastery_v1';
        const loadMasteryStore = () => {
          try {
            return JSON.parse(localStorage.getItem(MASTERY_KEY) || '{}');
          } catch (e) { return {}; }
        };
        const saveMasteryStore = (store) => {
          try {
            localStorage.setItem(MASTERY_KEY, JSON.stringify(store));
          } catch (e) { }
        };
        const getCharMastery = (cp) => {
          const store = loadMasteryStore();
          return store[cp] || { status: 'unlearned', reps: 0, starred: false };
        };
        const updateCharMastery = (cp, grade) => {
          const store = loadMasteryStore();
          const cur = store[cp] || { status: 'unlearned', reps: 0, starred: false };
          cur.last = Date.now();
          if (grade === 'again') {
            cur.status = 'learning';
            cur.reps = 0;
          } else if (grade === 'hard') {
            cur.status = 'learning';
            cur.reps = Math.max(1, cur.reps || 0);
          } else if (grade === 'good') {
            cur.status = 'review';
            cur.reps = (cur.reps || 0) + 1;
          } else if (grade === 'easy') {
            cur.status = 'mastered';
            cur.reps = (cur.reps || 0) + 2;
          }
          store[cp] = cur;
          saveMasteryStore(store);
          return cur;
        };
        const toggleCharStar = (cp) => {
          const store = loadMasteryStore();
          const cur = store[cp] || { status: 'unlearned', reps: 0, starred: false };
          cur.starred = !cur.starred;
          store[cp] = cur;
          saveMasteryStore(store);
          return cur.starred;
        };

        const speakText = (text, lang) => {
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try {
              window.speechSynthesis.cancel();
              const u = new SpeechSynthesisUtterance(text);
              u.lang = lang || (currentSchema === 'jlpt' || currentSchema === 'joyo' ? 'ja-JP' : 'zh-CN');
              u.rate = 0.85;
              window.speechSynthesis.speak(u);
            } catch (e) { }
          }
        };
        const textarea = document.getElementById('tm-textarea');

        if (planeSelect) {
          planeSelect.innerHTML = `<option value="all">All Planes (${engine.blocks.length} Blocks)</option>` + engine.planes.map(p =>
            `<option value="${p.id}">${escapeHTML(p.name)}</option>`
          ).join('');
        }

        const formatBlockRange = (start, end) => {
          const s = 'U+' + start.toString(16).toUpperCase().padStart(4, '0');
          const e = 'U+' + end.toString(16).toUpperCase().padStart(4, '0');
          return `${s}-${e}`;
        };

        const populateBlocks = (selectedPlane) => {
          if (!blockSelect) return;
          if (selectedPlane === 'all' || selectedPlane === undefined) {
            let html = '';
            engine.planes.forEach(p => {
              const pBlocks = engine.blocks.filter(b => b.plane === p.id);
              if (pBlocks.length > 0) {
                html += `<optgroup label="${escapeHTML(p.name)}">`;
                pBlocks.forEach(b => {
                  html += `<option value="${b.start}">${escapeHTML(b.name)} [${formatBlockRange(b.start, b.end)}]</option>`;
                });
                html += `</optgroup>`;
              }
            });
            blockSelect.innerHTML = html;
          } else {
            const planeNum = parseInt(selectedPlane, 10);
            const planeBlocks = engine.blocks.filter(b => b.plane === planeNum);
            blockSelect.innerHTML = planeBlocks.map(b =>
              `<option value="${b.start}">${escapeHTML(b.name)} [${formatBlockRange(b.start, b.end)}]</option>`
            ).join('');
          }
        };

        populateBlocks('all');

        const updateInspector = (cp) => {
          currentCp = cp;
          const info = engine.getUnicodeCharInfo(cp);
          if (info && info.block && info.block.name) ensureNotoForBlock(info.block.name);

          if (previewGlyph) {
            previewGlyph.textContent = info.isControl ? (info.controlLabel || '·') : (info.char || ' ');
            previewGlyph.style.fontSize = info.isControl ? '1.2rem' : '2.4rem';
            previewGlyph.setAttribute('data-schema', currentSchema);
          }

          const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
          };

          setTxt('tm-unimap-cp-badge', info.formattedHex);
          setTxt('tm-unimap-name-badge', info.name);

          const agePill = document.getElementById('tm-unimap-age-pill');
          if (agePill) {
            agePill.textContent = `Unicode ${info.age}`;
            if (info.isNewIn18) {
              agePill.className = 'tm-unimap-tag tag-new';
              agePill.title = 'New addition in Unicode 18.0 (2026)!';
            } else {
              agePill.className = 'tm-unimap-tag';
              agePill.title = `Introduced in Unicode ${info.age}`;
            }
          }

          setTxt('tm-unimap-p-dec', info.dec);
          setTxt('tm-unimap-p-block', info.block.name);
          setTxt('tm-unimap-p-plane', info.plane.name);
          setTxt('tm-unimap-p-script', info.script);
          setTxt('tm-unimap-p-cat', `${info.category.code} (${info.category.name})`);
          setTxt('tm-unimap-p-bidi', `${info.bidiClass ? `${info.bidiClass.code} (${info.bidiClass.name})` : 'L (Left-to-Right)'}`);
          setTxt('tm-unimap-p-ccc', `${info.combiningClass ? `${info.combiningClass.value} (${info.combiningClass.name})` : '0 (Spacing / Base)'}`);
          setTxt('tm-unimap-p-eaw', `${info.eastAsianWidth.code} (${info.eastAsianWidth.name})`);
          setTxt('tm-unimap-p-lb', `${info.lineBreak.code} (${info.lineBreak.name})`);

          // Mirrored
          const mirroredRow = document.getElementById('tm-unimap-row-mirrored');
          if (mirroredRow) {
            if (info.bidiMirrored && info.mirroredCp) {
              mirroredRow.style.display = '';
              const mHex = 'U+' + info.mirroredCp.toString(16).toUpperCase().padStart(4, '0');
              const elVal = document.getElementById('tm-unimap-p-mirrored');
              if (elVal) {
                elVal.innerHTML = `<span class="tm-unimap-link" data-jump-cp="${info.mirroredCp}">Yes → ${mHex} (${escapeHTML(info.mirroredChar)})</span>`;
              }
            } else {
              mirroredRow.style.display = 'none';
            }
          }

          // Indic
          const indicRow = document.getElementById('tm-unimap-row-indic');
          if (indicRow) {
            if (info.indic && (info.indic.positional || info.indic.syllabic)) {
              indicRow.style.display = '';
              setTxt('tm-unimap-p-indic', `${info.indic.syllabic || 'Base'} [Pos: ${info.indic.positional || 'None'}]`);
            } else {
              indicRow.style.display = 'none';
            }
          }

          // Arabic
          const arabicRow = document.getElementById('tm-unimap-row-arabic');
          if (arabicRow) {
            if (info.arabic) {
              arabicRow.style.display = '';
              setTxt('tm-unimap-p-arabic', `${info.arabic.joiningType} (${info.arabic.joiningGroup})`);
            } else {
              arabicRow.style.display = 'none';
            }
          }

          const decompRow = document.getElementById('tm-unimap-row-decomp');
          if (decompRow) {
            if (info.decomposition) {
              decompRow.style.display = '';
              setTxt('tm-unimap-p-decomp', info.decomposition);
            } else {
              decompRow.style.display = 'none';
            }
          }

          const numericRow = document.getElementById('tm-unimap-row-numeric');
          if (numericRow) {
            if (info.numericValue) {
              numericRow.style.display = '';
              setTxt('tm-unimap-p-numeric', info.numericValue);
            } else {
              numericRow.style.display = 'none';
            }
          }

          const casesRow = document.getElementById('tm-unimap-row-cases');
          if (casesRow) {
            if (info.caseMappings && info.caseMappings.formatted) {
              casesRow.style.display = '';
              setTxt('tm-unimap-p-cases', info.caseMappings.formatted);
            } else {
              casesRow.style.display = 'none';
            }
          }

          const aliasRow = document.getElementById('tm-unimap-row-alias');
          if (aliasRow) {
            const aliasItems = [];
            if (info.oldName) aliasItems.push(`1.0: ${info.oldName}`);
            if (info.formalAliases && info.formalAliases.length > 0) {
              info.formalAliases.forEach(a => aliasItems.push(`${a[0]} (${a[1]})`));
            }
            if (aliasItems.length > 0) {
              aliasRow.style.display = '';
              setTxt('tm-unimap-p-alias', aliasItems.join(', '));
            } else {
              aliasRow.style.display = 'none';
            }
          }

          // Specialized Cards: Pedagogical Proficiency & Curricular Benchmarks
          const pedCard = document.getElementById('tm-unimap-card-pedagogy');
          const pedBadgesEl = document.getElementById('tm-unimap-ped-badges');
          const pedIdsTreeEl = document.getElementById('tm-unimap-ped-ids-tree');
          const compCard = document.getElementById('tm-unimap-card-compounds');
          const compListEl = document.getElementById('tm-unimap-ped-vocab-list');
          const strokeCard = document.getElementById('tm-unimap-card-stroke-player');
          const strokeBoxEl = document.getElementById('tm-unimap-stroke-canvas-box');
          const strokeCountLbl = document.getElementById('tm-unimap-stroke-count-lbl');
          const strokeBtnPrev = document.getElementById('tm-stroke-btn-prev');
          const strokeBtnPlay = document.getElementById('tm-stroke-btn-play');
          const strokeBtnNext = document.getElementById('tm-stroke-btn-next');
          const strokeBtnReset = document.getElementById('tm-stroke-btn-reset');

          const isCjkChar = (cp >= 0x3400 && cp <= 0x4DBF) || (cp >= 0x4E00 && cp <= 0x9FFF) || (cp >= 0x20000 && cp <= 0x3347F);

          if (isCjkChar && pedCard) {
            engine.ensurePedagogy().then(pData => {
              if (currentCp !== cp) return;
              const charRec = pData && pData.characters && (pData.characters[cp] || pData.characters[String(cp)]);
              if (charRec) {
                pedCard.style.display = 'flex';
                let bHtml = '';
                if (charRec.hsk) bHtml += `<span class="tm-unimap-ped-badge badge-hsk">HSK 3.0: Band ${charRec.hsk}</span>`;
                if (charRec.tocfl) bHtml += `<span class="tm-unimap-ped-badge badge-tocfl">TOCFL: ${escapeHTML(charRec.tocfl)}</span>`;
                if (charRec.joyo) {
                  const jName = charRec.joyo === 8 ? 'Secondary' : `Grade ${charRec.joyo}`;
                  bHtml += `<span class="tm-unimap-ped-badge badge-joyo">Jōyō: ${jName}</span>`;
                }
                if (charRec.jlpt) bHtml += `<span class="tm-unimap-ped-badge badge-jlpt">JLPT: ${charRec.jlpt}</span>`;
                if (charRec.zipf) {
                  let zDesc = 'Low';
                  if (charRec.zipf >= 5.5) zDesc = 'Core';
                  else if (charRec.zipf >= 4.5) zDesc = 'Conversational';
                  else if (charRec.zipf >= 3.5) zDesc = 'General';
                  bHtml += `<span class="tm-unimap-ped-badge badge-zipf">Zipf: ${charRec.zipf} (${zDesc})</span>`;
                }
                if (pedBadgesEl) pedBadgesEl.innerHTML = bHtml || '<span style="color:#666; font-size:0.72rem;">No curriculum levels assigned</span>';

                // Render Character Meaning & Pīnyīn Row
                const meaningRow = document.getElementById('tm-unimap-ped-meaning-row');
                const pedPinyinLine = document.getElementById('tm-unimap-ped-pinyin-line');
                const pedPinyinEl = document.getElementById('tm-unimap-ped-pinyin');
                const pedDefLine = document.getElementById('tm-unimap-ped-def-line');
                const pedDefEl = document.getElementById('tm-unimap-ped-definition');
                const pedKanjiLine = document.getElementById('tm-unimap-ped-kanji-line');
                const pedKanjiOnKun = document.getElementById('tm-unimap-ped-kanji-onkun');
                const pedKanjiMeaning = document.getElementById('tm-unimap-ped-kanji-meaning');

                if (meaningRow) {
                  let hasMeaning = false;
                  if (charRec.pinyin) {
                    if (pedPinyinLine) pedPinyinLine.style.display = '';
                    if (pedPinyinEl) pedPinyinEl.textContent = charRec.pinyin;
                    hasMeaning = true;
                  } else if (pedPinyinLine) {
                    pedPinyinLine.style.display = 'none';
                  }

                  if (charRec.definition) {
                    if (pedDefLine) pedDefLine.style.display = '';
                    if (pedDefEl) pedDefEl.textContent = charRec.definition;
                    hasMeaning = true;
                  } else if (pedDefLine) {
                    pedDefLine.style.display = 'none';
                  }

                  if (charRec.kanji && (charRec.kanji.on || charRec.kanji.kun || charRec.kanji.m)) {
                    if (pedKanjiLine) pedKanjiLine.style.display = '';
                    const onkun = [charRec.kanji.on, charRec.kanji.kun].filter(Boolean).join(' / ');
                    if (pedKanjiOnKun) pedKanjiOnKun.textContent = onkun ? `[${onkun}]` : '';
                    if (pedKanjiMeaning) pedKanjiMeaning.textContent = charRec.kanji.m || '';
                    hasMeaning = true;
                  } else if (pedKanjiLine) {
                    pedKanjiLine.style.display = 'none';
                  }

                  meaningRow.style.display = hasMeaning ? 'block' : 'none';
                }

                // Render IDS
                if (pedIdsTreeEl) {
                  const idsStr = charRec.ids || '';
                  if (idsStr) {
                    const idcOps = {
                      '⿰': 'Left-to-Right',
                      '⿱': 'Above-to-Below',
                      '⿲': 'Left-to-Right (Ternary)',
                      '⿳': 'Above-to-Below (Ternary)',
                      '⿴': 'Full Surround',
                      '⿵': 'Surround from Above',
                      '⿶': 'Surround from Below',
                      '⿷': 'Surround from Left',
                      '⿸': 'Surround Upper-Left',
                      '⿹': 'Surround Upper-Right',
                      '⿺': 'Surround Lower-Left',
                      '⿻': 'Overlaid',
                      '⿾': 'Horizontal Reflection',
                      '⿿': 'Rotation'
                    };
                    const parts = Array.from(idsStr);
                    let treeHtml = '';
                    parts.forEach(ch => {
                      const code = ch.codePointAt(0);
                      if (idcOps[ch]) {
                        treeHtml += `<span class="tm-unimap-ids-op" title="${idcOps[ch]}"><span class="tm-unimap-ids-sym font-unifont">${escapeHTML(ch)}</span> <span class="tm-unimap-ids-text">[${idcOps[ch]}]</span></span> `;
                      } else {
                        treeHtml += `<button type="button" class="tm-unimap-ids-chip" data-jump-cp="${code}" title="Jump to constituent: ${escapeHTML(ch)} (U+${code.toString(16).toUpperCase()})">${escapeHTML(ch)}</button> `;
                      }
                    });
                    pedIdsTreeEl.innerHTML = treeHtml;
                  } else {
                    pedIdsTreeEl.innerHTML = '<span style="color:#666; font-size:0.72rem;">(Atomic ideograph)</span>';
                  }
                }

                // Render Vocabulary Compounds
                if (compCard && compListEl) {
                  if (charRec.words && charRec.words.length > 0) {
                    compCard.style.display = 'flex';
                    let vHtml = '';
                    charRec.words.forEach(wObj => {
                      const wChars = Array.from(wObj.w);
                      const wLinked = wChars.map(c => {
                        const code = c.codePointAt(0);
                        return `<span class="tm-unimap-vocab-char-link" data-jump-cp="${code}" title="Inspect '${c}' (U+${code.toString(16).toUpperCase()})">${escapeHTML(c)}</span>`;
                      }).join('');
                      const reading = wObj.r ? ` / ${escapeHTML(wObj.r)}` : (wObj.p ? ` / ${escapeHTML(wObj.p)}` : '');
                      const meaning = wObj.m ? escapeHTML(wObj.m) : '';
                      vHtml += `<div class="tm-unimap-vocab-item">
                        <div class="tm-unimap-vocab-content">
                          <div class="tm-unimap-vocab-head">
                            <span class="tm-unimap-vocab-word c-accent">${wLinked}</span>
                            <span class="tm-unimap-vocab-read">${reading}</span>
                          </div>
                          ${meaning ? `<div class="tm-unimap-vocab-meaning">${meaning}</div>` : ''}
                        </div>
                        <div class="tm-unimap-vocab-meta">
                          <span class="tm-unimap-ped-badge ${wObj.lvl.startsWith('HSK') ? 'badge-hsk' : 'badge-jlpt'}">${escapeHTML(wObj.lvl)}</span>
                        </div>
                      </div>`;
                    });
                    compListEl.innerHTML = vHtml;
                  } else {
                    compCard.style.display = 'none';
                  }
                }
              } else {
                pedCard.style.display = 'none';
                if (compCard) compCard.style.display = 'none';
              }
            });

            // Vector Stroke Order Player
            if (strokeCard && strokeBoxEl) {
              if (strokePlayerTimer) {
                clearInterval(strokePlayerTimer);
                strokePlayerTimer = null;
              }
              strokeBoxEl.innerHTML = '<div style="color:#666; font-size:0.72rem;">Loading stroke paths...</div>';
              engine.ensureStrokes(cp).then(stk => {
                if (currentCp !== cp) return;
                if (!stk || !stk.s || stk.s.length === 0) {
                  strokeCard.style.display = 'none';
                  strokePlayerData = null;
                  return;
                }
                strokeCard.style.display = 'flex';
                strokePlayerData = stk;
                const totalStrokes = stk.s.length;
                strokePlayerIdx = totalStrokes - 1;

                const isKvg = !!stk.isKvg;
                const viewBox = isKvg ? "0 0 109 109" : "0 0 1024 1024";
                const w = isKvg ? 109 : 1024;
                const half = w / 2;

                const renderSvgFrame = (activeIdx, isFull = false) => {
                  let svg = `<svg viewBox="${viewBox}" class="tm-unimap-stroke-svg">
                    <g class="tm-stroke-grid">
                      <line x1="0" y1="${half}" x2="${w}" y2="${half}" class="tm-stroke-guide-line" />
                      <line x1="${half}" y1="0" x2="${half}" y2="${w}" class="tm-stroke-guide-line" />
                      <line x1="0" y1="0" x2="${w}" y2="${w}" class="tm-stroke-guide-line" />
                      <line x1="${w}" y1="0" x2="0" y2="${w}" class="tm-stroke-guide-line" />
                    </g>`;

                  if (!isKvg) {
                    svg += `<g transform="scale(1, -1) translate(0, -900)">`;
                  } else {
                    svg += `<g style="fill:none; stroke-width:3.5; stroke-linecap:round; stroke-linejoin:round;">`;
                  }

                  stk.s.forEach((d, idx) => {
                    const isDrawn = isFull || idx <= activeIdx;
                    const isActive = !isFull && idx === activeIdx;
                    if (isKvg) {
                      const strokeColor = isActive ? 'var(--accent-color)' : (isDrawn ? '#ddd' : '#333');
                      svg += `<path d="${d}" style="stroke:${strokeColor};" class="tm-stroke-path${isDrawn ? ' drawn' : ''}${isActive ? ' active' : ''}" data-idx="${idx}" />`;
                    } else {
                      svg += `<path d="${d}" class="tm-stroke-path${isDrawn ? ' drawn' : ''}${isActive ? ' active' : ''}" data-idx="${idx}" />`;
                    }
                  });

                  svg += `</g>`;

                  if (!isKvg && stk.m) {
                    svg += `<g class="tm-stroke-numbers">`;
                    stk.m.forEach((pts, idx) => {
                      if (pts && pts[0]) {
                        const pt = pts[0];
                        const nx = pt[0];
                        const ny = 900 - pt[1] - 10;
                        const isNumActive = !isFull && idx === activeIdx;
                        svg += `<text x="${nx}" y="${ny}" class="tm-stroke-num" style="${isNumActive ? 'fill:var(--accent-color); font-weight:bold;' : ''}">${idx + 1}</text>`;
                      }
                    });
                    svg += `</g>`;
                  }

                  svg += `</svg>`;
                  strokeBoxEl.innerHTML = svg;

                  if (strokeCountLbl) {
                    if (isFull) {
                      strokeCountLbl.textContent = `${totalStrokes} strokes (complete)`;
                    } else {
                      strokeCountLbl.textContent = `stroke ${activeIdx + 1} of ${totalStrokes}`;
                    }
                  }
                };

                renderSvgFrame(strokePlayerIdx, true);

                if (strokeBtnPlay) {
                  strokeBtnPlay.onclick = () => {
                    if (strokePlayerTimer) {
                      clearInterval(strokePlayerTimer);
                      strokePlayerTimer = null;
                      strokeBtnPlay.textContent = '▶︎ play';
                      strokeBtnPlay.classList.remove('active');
                    } else {
                      strokeBtnPlay.textContent = '⏸︎ pause';
                      strokeBtnPlay.classList.add('active');
                      if (strokePlayerIdx >= totalStrokes - 1) {
                        strokePlayerIdx = -1;
                      }
                      strokePlayerTimer = setInterval(() => {
                        strokePlayerIdx++;
                        if (strokePlayerIdx >= totalStrokes) {
                          clearInterval(strokePlayerTimer);
                          strokePlayerTimer = null;
                          strokeBtnPlay.textContent = '▶︎ Play';
                          strokeBtnPlay.classList.remove('active');
                          renderSvgFrame(totalStrokes - 1, true);
                          return;
                        }
                        renderSvgFrame(strokePlayerIdx, false);
                      }, 550);
                    }
                  };
                }

                if (strokeBtnPrev) {
                  strokeBtnPrev.onclick = () => {
                    if (strokePlayerTimer) { clearInterval(strokePlayerTimer); strokePlayerTimer = null; if (strokeBtnPlay) { strokeBtnPlay.textContent = '▶︎ Play'; strokeBtnPlay.classList.remove('active'); } }
                    if (strokePlayerIdx > 0) {
                      strokePlayerIdx--;
                      renderSvgFrame(strokePlayerIdx, false);
                    }
                  };
                }

                if (strokeBtnNext) {
                  strokeBtnNext.onclick = () => {
                    if (strokePlayerTimer) { clearInterval(strokePlayerTimer); strokePlayerTimer = null; if (strokeBtnPlay) { strokeBtnPlay.textContent = '▶︎ Play'; strokeBtnPlay.classList.remove('active'); } }
                    if (strokePlayerIdx < totalStrokes - 1) {
                      strokePlayerIdx++;
                      renderSvgFrame(strokePlayerIdx, false);
                    } else {
                      renderSvgFrame(totalStrokes - 1, true);
                    }
                  };
                }

                if (strokeBtnReset) {
                  strokeBtnReset.onclick = () => {
                    if (strokePlayerTimer) { clearInterval(strokePlayerTimer); strokePlayerTimer = null; if (strokeBtnPlay) { strokeBtnPlay.textContent = '▶︎ Play'; strokeBtnPlay.classList.remove('active'); } }
                    strokePlayerIdx = totalStrokes - 1;
                    renderSvgFrame(strokePlayerIdx, true);
                  };
                }
              });
            }
          } else {
            if (pedCard) pedCard.style.display = 'none';
            if (compCard) compCard.style.display = 'none';
            if (strokeCard) strokeCard.style.display = 'none';
          }

          // Specialized Cards: CJK
          const cjkCard = document.getElementById('tm-unimap-card-cjk');
          const cjkContent = document.getElementById('tm-unimap-cjk-content');
          if (cjkCard) {
            const isCjk = (cp >= 0x3400 && cp <= 0x4DBF) || (cp >= 0x4E00 && cp <= 0x9FFF) || (cp >= 0x20000 && cp <= 0x3347F);
            if (isCjk) {
              cjkCard.style.display = 'flex';
              if (cjkContent) cjkContent.innerHTML = '<div style="color:#777; font-size:0.72rem;">Loading Unihan properties...</div>';
              engine.ensureUnihan(cp).then(han => {
                if (currentCp !== cp) return;
                if (!han) {
                  if (cjkContent) cjkContent.innerHTML = '<div style="color:#777; font-size:0.72rem;">No Unihan readings recorded for this character.</div>';
                  return;
                }

                const addRow = (label, val, isAccent = false, isQuote = false) => {
                  if (!val) return '';
                  return `<div style="line-height:1.35;"><span style="color:#888;">${escapeHTML(label)}:</span> <span class="${isAccent ? 'c-accent ansi-bold' : ''}" style="${isQuote ? 'color:#eee;' : ''}">${val}</span></div>`;
                };

                const formatVariantList = (str) => {
                  if (!str) return '';
                  const tokens = str.trim().split(/\s+/);
                  return tokens.map(tok => {
                    const m = tok.match(/^(U\+[0-9A-Fa-f]{4,6})(?:<([^>]+))?$/i);
                    if (!m) return escapeHTML(tok);
                    const hex = m[1].toUpperCase();
                    const rawSources = m[2];
                    const cp = parseInt(hex.slice(2), 16);
                    let ch = '';
                    try { ch = String.fromCodePoint(cp); } catch (e) { }

                    let out = `<span class="tm-unimap-link" data-jump-cp="${cp}">${hex}${ch ? ` (${escapeHTML(ch)})` : ''}</span>`;
                    if (rawSources) {
                      const cleanSources = rawSources.split(',').map(s => {
                        const [name, qual] = s.split(':');
                        const cleanName = name.replace(/^k/, '');
                        if (qual) return `${cleanName} (${qual})`;
                        return cleanName;
                      }).join(', ');
                      out += ` <span class="c-dim" style="font-size:0.68rem; background:#181818; border:1px solid #282828; padding:0 4px; border-radius:3px;" title="Dictionary sources: ${escapeHTML(cleanSources)}">[${escapeHTML(cleanSources)}]</span>`;
                    }
                    return out;
                  }).join(', ');
                };

                let rsFormatted = han.rs || '-';
                if (han.rs) {
                  const m = han.rs.match(/^(\d+)('?)\.(\d+)$/);
                  if (m) {
                    const radNum = parseInt(m[1], 10);
                    let radChar = '';
                    if (engine.rsIndexCache) {
                      const rObj = engine.rsIndexCache.find(r => r.num === radNum);
                      if (rObj) radChar = rObj.char;
                    }
                    rsFormatted = `${radNum}${radChar ? `(${radChar})` : ''}${m[2]}.${m[3]}`;
                  }
                }

                let html = '';
                html += addRow('standard radical-stroke count', escapeHTML(rsFormatted));
                html += addRow('total number of strokes', escapeHTML(han.s || '-'));
                html += addRow('definition', escapeHTML(han.d || '(none)'), false, true);
                html += addRow('pīnyīn reading', escapeHTML(han.m || ''), true);
                html += addRow('Cantonese reading', escapeHTML(han.c || ''));
                html += addRow('Tang dynasty pronunciation', escapeHTML(han.tang || ''));
                html += addRow('pronunciation and frequency by Xiandai Hanyu Pinlu Cidian', escapeHTML(han.pinlu || ''));
                html += addRow('Hànyǔ Pīnyīn reading in the Xiàndài Hànyǔ Cídiǎn', escapeHTML(han.xhc || ''));
                html += addRow('Hànyǔ Pīnyīn reading', escapeHTML(han.hypy || ''));
                html += addRow('Hànyǔ Pīnyīn reading in Tōngyòng Guīfàn Hànzì Zìdiǎn', escapeHTML(han.tgh || ''));
                html += addRow('Mandarin and Cantonese readings in the Soengmou San Zidin', escapeHTML(han.smszd || ''));
                html += addRow('Fanqie reading', escapeHTML(han.fq || ''));
                html += addRow('Japanese pronunciation', escapeHTML(han.ja_kun || ''));
                html += addRow('Sino-Japanese pronunciation', escapeHTML(han.ja_on || ''));
                html += addRow('Japanese reading in Kana', escapeHTML(han.ja_kana || ''));
                html += addRow('Korean pronunciation', escapeHTML(han.ko || ''));
                html += addRow('Korean pronunciation in Hangul', escapeHTML(han.ko_hangul || ''));
                html += addRow('pronunciation in Quốc ngữ', escapeHTML(han.vi || ''));
                html += addRow('Cangjie input code', escapeHTML(han.cj || ''));
                html += addRow('Four-Corner Code', escapeHTML(han.fc || ''));
                html += addRow('Hong Kong primary grade level', escapeHTML(han.gr || ''));
                html += addRow('Phonetic series', escapeHTML(han.ph || ''));
                html += addRow('Chinese numeric value', escapeHTML(han.num || ''));
                if (han.sim) html += addRow('simplified variant', formatVariantList(han.sim));
                if (han.trad) html += addRow('traditional variant', formatVariantList(han.trad));
                if (han.sem) html += addRow('semantic variant', formatVariantList(han.sem));
                if (han.zvar) html += addRow('z-variant', formatVariantList(han.zvar));

                if (cjkContent) cjkContent.innerHTML = html;
              });
            } else {
              cjkCard.style.display = 'none';
            }
          }

          // Specialized Cards: Egyptian Hieroglyphs
          const kemetCard = document.getElementById('tm-unimap-card-kemet');
          if (kemetCard) {
            const isKemet = (cp >= 0x13000 && cp <= 0x143FF);
            if (isKemet) {
              kemetCard.style.display = 'flex';
              engine.ensureUnikemet(cp).then(km => {
                if (currentCp !== cp) return;
                setTxt('tm-unimap-kemet-code', km && km.g ? km.g : '-');
                setTxt('tm-unimap-kemet-desc', km && km.desc ? km.desc : '-');
                setTxt('tm-unimap-kemet-func', km && km.func ? km.func : '-');
              });
            } else {
              kemetCard.style.display = 'none';
            }
          }

          // Specialized Cards: Emoji
          const emojiCard = document.getElementById('tm-unimap-card-emoji');
          if (emojiCard) {
            engine.ensureEmoji(cp).then(em => {
              if (currentCp !== cp) return;
              if (em) {
                emojiCard.style.display = 'flex';
                setTxt('tm-unimap-emoji-group', em[0] || '-');
                setTxt('tm-unimap-emoji-subgroup', em[1] || '-');
                setTxt('tm-unimap-emoji-status', em[2] || '-');
              } else {
                emojiCard.style.display = 'none';
              }
            });
          }

          // Specialized Cards: Security & Confusables
          const secCard = document.getElementById('tm-unimap-card-security');
          if (secCard) {
            engine.ensureSecurity(cp).then(sec => {
              if (currentCp !== cp) return;
              if (sec && (sec.confusable || (sec.idStatus && sec.idStatus !== 'Allowed'))) {
                secCard.style.display = 'flex';
                const confRow = document.getElementById('tm-unimap-sec-conf-row');
                if (confRow) {
                  if (sec.confusable) {
                    confRow.style.display = '';
                    const tgtHex = sec.confusable[0];
                    let tgtChar = '';
                    try { tgtChar = String.fromCodePoint(parseInt(tgtHex, 16)); } catch (e) { }
                    const elTgt = document.getElementById('tm-unimap-sec-target');
                    if (elTgt) {
                      elTgt.textContent = `U+${tgtHex} ${tgtChar ? `(${tgtChar})` : ''}`;
                      elTgt.dataset.jumpCp = parseInt(tgtHex, 16);
                    }
                    setTxt('tm-unimap-sec-type', sec.confusable[1]);
                  } else {
                    confRow.style.display = 'none';
                  }
                }
                setTxt('tm-unimap-sec-idstatus', sec.idStatus === 'Allowed' ? 'Allowed in identifiers (UAX #31)' : `${sec.idStatus} in identifiers`);
              } else {
                secCard.style.display = 'none';
              }
            });
          }

          // Specialized Cards: NamesList Annotations
          const nlCard = document.getElementById('tm-unimap-card-nameslist');
          if (nlCard) {
            engine.ensureNamesList(cp).then(nl => {
              if (currentCp !== cp) return;
              if (nl && (nl.a || nl.n || nl.x)) {
                nlCard.style.display = 'flex';
                const elAliases = document.getElementById('tm-unimap-nl-aliases');
                if (elAliases) {
                  if (nl.a && nl.a.length > 0) {
                    elAliases.style.display = '';
                    elAliases.innerHTML = nl.a.map(a => `<div>• = ${escapeHTML(a)}</div>`).join('');
                  } else {
                    elAliases.style.display = 'none';
                  }
                }
                const elNotes = document.getElementById('tm-unimap-nl-notes');
                if (elNotes) {
                  if (nl.n && nl.n.length > 0) {
                    elNotes.style.display = '';
                    elNotes.innerHTML = nl.n.map(n => `<div>• * ${escapeHTML(n)}</div>`).join('');
                  } else {
                    elNotes.style.display = 'none';
                  }
                }
                const elSee = document.getElementById('tm-unimap-nl-seealso');
                if (elSee) {
                  if (nl.x && nl.x.length > 0) {
                    elSee.style.display = '';
                    elSee.innerHTML = nl.x.map(xStr => {
                      const hexM = xStr.match(/([0-9A-Fa-f]{4,6})/);
                      if (hexM) {
                        const targetCp = parseInt(hexM[1], 16);
                        return `<div>→ <span class="tm-unimap-link" data-jump-cp="${targetCp}">see also ${escapeHTML(xStr)}</span></div>`;
                      }
                      return `<div>→ see also ${escapeHTML(xStr)}</div>`;
                    }).join('');
                  } else {
                    elSee.style.display = 'none';
                  }
                }
              } else {
                nlCard.style.display = 'none';
              }
            });
          }

          // Encodings
          setTxt('tm-unimap-p-utf8', info.utf8Hex || '-');
          setTxt('tm-unimap-p-utf16', info.utf16Hex || '-');
          setTxt('tm-unimap-p-utf32', info.utf32Hex || '-');
          setTxt('tm-unimap-p-htmldec', info.htmlDec);
          setTxt('tm-unimap-p-htmlhex', info.htmlHex);
          setTxt('tm-unimap-p-htmlent', info.htmlNamed || '-');
          setTxt('tm-unimap-p-escape', info.escapeJs);
          setTxt('tm-unimap-p-pyescape', info.escapePython);
          setTxt('tm-unimap-p-cssescape', info.escapeCss);
          setTxt('tm-unimap-p-urlenc', info.percentEncoded || '-');

          if (gridEl) {
            const cells = gridEl.querySelectorAll('.tm-unimap-cell');
            cells.forEach(c => {
              if (parseInt(c.dataset.cp, 10) === cp) {
                c.classList.add('active');
              } else {
                c.classList.remove('active');
              }
            });
          }
        };

        const renderGrid = () => {
          if (!gridEl) return;
          const pageEnd = Math.min(pageStart + 0xFF, 0x10FFFF);
          const startHex = 'U+' + pageStart.toString(16).toUpperCase().padStart(4, '0');
          const endHex = 'U+' + pageEnd.toString(16).toUpperCase().padStart(4, '0');
          if (rangeLbl) rangeLbl.textContent = `${startHex}-${endHex}`;

          const blk = engine.getUnicodeBlock(currentCp);
          if (blockLbl) blockLbl.textContent = blk.name;
          if (blk && blk.name) ensureNotoForBlock(blk.name);

          const planeId = pageStart >> 16;
          if (planeSelect && planeSelect.value !== 'all' && parseInt(planeSelect.value, 10) !== planeId) {
            planeSelect.value = planeId;
            populateBlocks(planeId);
          }

          if (blockSelect) {
            const opt = Array.from(blockSelect.options).find(o => parseInt(o.value, 10) === blk.start);
            if (opt) blockSelect.value = opt.value;
          }

          if (filterIndicator) {
            filterIndicator.style.display = currentFilter === 'all' ? 'none' : 'block';
            filterIndicator.textContent = `unicode ${currentFilter} filter active`;
          }

          let gridHtml = '<div class="tm-unimap-col-hdr">U+</div>';
          for (let col = 0; col < 16; col++) {
            gridHtml += `<div class="tm-unimap-col-hdr">${col.toString(16).toUpperCase()}</div>`;
          }

          for (let row = 0; row < 16; row++) {
            const rowStart = pageStart + (row * 16);
            if (rowStart > 0x10FFFF) break;
            const rowHex = rowStart.toString(16).toUpperCase().padStart(4, '0').slice(0, -1) + '_';
            gridHtml += `<div class="tm-unimap-row-hdr">${rowHex}</div>`;

            for (let col = 0; col < 16; col++) {
              const cp = rowStart + col;
              if (cp > 0x10FFFF) {
                gridHtml += `<div class="tm-unimap-cell empty"></div>`;
                continue;
              }

              const info = engine.getUnicodeCharInfo(cp);
              const isActive = (cp === currentCp);
              let cellClass = 'tm-unimap-cell';
              if (isActive) cellClass += ' active';

              let display = '';
              if (info.isControl) {
                cellClass += ' control';
                display = info.controlLabel || '·';
              } else if (!info.isAssigned) {
                cellClass += ' empty';
                display = '';
              } else {
                display = escapeHTML(info.char || '');
              }

              let badgeStyle = '';
              if (info.isNewIn18) {
                cellClass += ' new-in-18';
                badgeStyle = 'style="box-shadow: inset 0 0 0 1px #00ff66;"';
              }

              if (currentFilter !== 'all') {
                if (info.age === currentFilter) {
                  badgeStyle = 'style="box-shadow: inset 0 0 0 1px var(--accent-color);"';
                } else {
                  cellClass += ' dim';
                }
              }

              const title = `${info.formattedHex}: ${escapeHTML(info.name)} [Unicode ${info.age}]`;
              gridHtml += `<div class="${cellClass}" ${badgeStyle} data-cp="${cp}" title="${title}">${display}</div>`;
            }
          }

          gridEl.innerHTML = gridHtml;
          updateInspector(currentCp);
        };

        const jumpToCodePoint = (cp) => {
          if (typeof cp !== 'number' || isNaN(cp) || cp < 0 || cp > 0x10FFFF) return;
          currentCp = cp;
          pageStart = cp & ~0xFF;
          const planeId = pageStart >> 16;
          if (planeSelect && planeSelect.value !== 'all' && parseInt(planeSelect.value, 10) !== planeId) {
            planeSelect.value = planeId;
            populateBlocks(planeId);
          }
          renderGrid();
        };

        if (gridEl) {
          gridEl.addEventListener('click', (e) => {
            const cell = e.target.closest('.tm-unimap-cell');
            if (cell && cell.dataset.cp !== undefined) {
              const cp = parseInt(cell.dataset.cp, 10);
              updateInspector(cp);
            }
          });

          gridEl.addEventListener('dblclick', (e) => {
            const cell = e.target.closest('.tm-unimap-cell');
            if (cell && cell.dataset.cp !== undefined) {
              const cp = parseInt(cell.dataset.cp, 10);
              updateInspector(cp);
              if (insertBtn) insertBtn.click();
            }
          });
        }

        // Delegate clicks on jump links in inspector
        const inspPane = document.getElementById('tm-unimap-inspector');
        if (inspPane) {
          inspPane.addEventListener('click', (e) => {
            const link = e.target.closest('.tm-unimap-link[data-jump-cp]');
            if (link && link.dataset.jumpCp) {
              const cp = parseInt(link.dataset.jumpCp, 10);
              jumpToCodePoint(cp);
              this.setStatus(`jumped to U+${cp.toString(16).toUpperCase().padStart(4, '0')}`);
            }
          });
        }

        if (fontSelect) {
          fontSelect.addEventListener('change', () => {
            currentFontMode = fontSelect.value;
            if (currentFontMode.startsWith('noto')) {
              ensureNotoSerifCJK();
              const blk = engine.getUnicodeBlock(currentCp);
              if (blk && blk.name) ensureNotoForBlock(blk.name);
            }
            if (gridEl) {
              gridEl.className = `tm-unimap-grid font-${currentFontMode}`;
              gridEl.setAttribute('data-schema', currentSchema);
            }
            if (previewGlyph) {
              previewGlyph.className = `tm-unimap-preview-box font-${currentFontMode}`;
              previewGlyph.setAttribute('data-schema', currentSchema);
            }
            document.querySelectorAll('.tm-unimap-rs-grid').forEach(g => {
              g.className = `tm-unimap-rs-grid font-${currentFontMode}`;
              g.setAttribute('data-schema', currentSchema);
            });
            const deckCharEl = document.getElementById('tm-deck-char');
            if (deckCharEl) {
              deckCharEl.className = `tm-deck-glyph font-${currentFontMode}`;
              deckCharEl.setAttribute('data-schema', currentSchema);
            }
            this.setStatus(`font switched to ${fontSelect.options[fontSelect.selectedIndex].text}`);
          });
        }

        const versionFirstCp = {
          '18.0': 0x0558,
          '17.0': 0x088F,
          '16.0': 0x0897,
          '15.1': 0x2FFC,
          '15.0': 0x0CF3,
          '14.0': 0x061D,
          '13.0': 0x08BE,
          '12.1': 0x32FF,
          '12.0': 0x0C77,
          '11.0': 0x0560,
          '10.0': 0x0860,
          '9.0': 0x08B6,
          '8.0': 0x08B3,
          '7.0': 0x037F,
          '6.3': 0x061C,
          '6.2': 0x20BA,
          '6.1': 0x058F,
          '6.0': 0x0526,
          '5.2': 0x0524,
          '5.1': 0x0370,
          '5.0': 0x0242,
          '4.1': 0x0237,
          '4.0': 0x0221,
          '3.2': 0x0220,
          '3.1': 0x03F4,
          '3.0': 0x01F6,
          '2.1': 0x20AC,
          '2.0': 0x0591,
          '1.1': 0x0000
        };

        if (filterSelect) {
          filterSelect.addEventListener('change', () => {
            currentFilter = filterSelect.value;
            if (currentFilter !== 'all') {
              const target = versionFirstCp[currentFilter];
              if (target !== undefined) {
                jumpToCodePoint(target);
              } else {
                renderGrid();
              }
              this.setStatus(`filtered to unicode ${currentFilter} additions`);
            } else {
              renderGrid();
              this.setStatus('showing all unicode characters');
            }
          });
        }

        if (prevCharBtn) {
          prevCharBtn.addEventListener('click', () => {
            if (currentCp > 0) {
              jumpToCodePoint(currentCp - 1);
            }
          });
        }

        if (nextCharBtn) {
          nextCharBtn.addEventListener('click', () => {
            if (currentCp < 0x10FFFF) {
              jumpToCodePoint(currentCp + 1);
            }
          });
        }

        if (planeSelect) {
          planeSelect.addEventListener('change', () => {
            const val = planeSelect.value;
            populateBlocks(val);
            if (val === 'all') {
              jumpToCodePoint(0x0000);
            } else {
              const planeId = parseInt(val, 10);
              const firstBlock = engine.blocks.find(b => b.plane === planeId);
              if (firstBlock) {
                jumpToCodePoint(firstBlock.start);
              } else {
                jumpToCodePoint(planeId * 0x10000);
              }
            }
          });
        }

        if (blockSelect) {
          blockSelect.addEventListener('change', () => {
            const start = parseInt(blockSelect.value, 10);
            const blk = engine.getUnicodeBlock(start);
            if (planeSelect && planeSelect.value !== 'all') {
              planeSelect.value = blk.plane;
            }
            jumpToCodePoint(start);
          });
        }

        if (prevBlkBtn) {
          prevBlkBtn.addEventListener('click', () => {
            const curBlk = engine.getUnicodeBlock(currentCp);
            let idx = engine.blocks.findIndex(b => b.start === curBlk.start);
            if (idx > 0) {
              const targetBlk = engine.blocks[idx - 1];
              jumpToCodePoint(targetBlk.start);
              this.setStatus(`switched to block: ${targetBlk.name} [${formatBlockRange(targetBlk.start, targetBlk.end)}]`);
            } else {
              this.setStatus(`already at first block (${curBlk.name})`);
            }
          });
        }
        if (nextBlkBtn) {
          nextBlkBtn.addEventListener('click', () => {
            const curBlk = engine.getUnicodeBlock(currentCp);
            let idx = engine.blocks.findIndex(b => b.start === curBlk.start);
            if (idx >= 0 && idx < engine.blocks.length - 1) {
              const targetBlk = engine.blocks[idx + 1];
              jumpToCodePoint(targetBlk.start);
              this.setStatus(`Switched to block: ${targetBlk.name} [${formatBlockRange(targetBlk.start, targetBlk.end)}]`);
            } else {
              this.setStatus(`already at last block (${curBlk.name})`);
            }
          });
        }

        if (prevPageBtn) {
          prevPageBtn.addEventListener('click', () => {
            if (pageStart >= 0x100) {
              jumpToCodePoint(pageStart - 0x100);
              const blk = engine.getUnicodeBlock(currentCp);
              this.setStatus(`page: U+${pageStart.toString(16).toUpperCase().padStart(4, '0')}-U+${Math.min(pageStart + 0xFF, 0x10FFFF).toString(16).toUpperCase().padStart(4, '0')} (${blk.name})`);
            } else {
              this.setStatus('already at the first page (U+0000)');
            }
          });
        }
        if (nextPageBtn) {
          nextPageBtn.addEventListener('click', () => {
            if (pageStart + 0x100 <= 0x10FFFF) {
              jumpToCodePoint(pageStart + 0x100);
              const blk = engine.getUnicodeBlock(currentCp);
              this.setStatus(`Page: U+${pageStart.toString(16).toUpperCase().padStart(4, '0')}-U+${Math.min(pageStart + 0xFF, 0x10FFFF).toString(16).toUpperCase().padStart(4, '0')} (${blk.name})`);
            } else {
              this.setStatus('already at the last page (U+10FF00)');
            }
          });
        }

        const handleGoto = () => {
          if (!gotoInput || !gotoInput.value) return;
          const val = gotoInput.value.trim();
          const hexMatch = val.match(/^(?:u\+|0x)?([0-9a-f]{1,6})$/i);
          if (hexMatch) {
            const cp = parseInt(hexMatch[1], 16);
            if (cp >= 0 && cp <= 0x10FFFF) {
              jumpToCodePoint(cp);
              this.setStatus(`Jumped to U+${cp.toString(16).toUpperCase().padStart(4, '0')}`);
              return;
            }
          }
          if (val.length >= 1) {
            const cp = val.codePointAt(0);
            jumpToCodePoint(cp);
            this.setStatus(`jumped to '${val[0]}' (U+${cp.toString(16).toUpperCase().padStart(4, '0')})`);
          }
        };
        if (gotoBtn) gotoBtn.addEventListener('click', handleGoto);
        if (gotoInput) {
          gotoInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleGoto();
            }
          });
        }

        if (searchInput && searchResults) {
          searchInput.addEventListener('input', () => {
            const q = searchInput.value.trim();
            if (!q) {
              searchResults.style.display = 'none';
              searchResults.innerHTML = '';
              return;
            }

            const results = engine.searchUnicode(q, 25);
            if (results.length === 0) {
              searchResults.style.display = 'block';
              searchResults.innerHTML = '<span class="c-dim">no matches found</span>';
              return;
            }

            searchResults.style.display = 'block';
            searchResults.innerHTML = results.map(r => `
              <div class="tm-unimap-search-item" data-cp="${r.cp}" style="display:flex; align-items:center; gap:8px; padding:3px 4px; cursor:pointer; border-bottom:1px solid #222;">
                <span class="c-accent" style="font-family:monospace; min-width:65px;">${r.formattedHex}</span>
                <span style="font-size:1.1rem; min-width:24px; text-align:center;">${escapeHTML(r.char || ' ')}</span>
                <span style="color:#ddd; flex:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(r.name)}</span>
                <span class="c-dim" style="font-size:0.7rem;">${escapeHTML(r.block.name)}</span>
                ${r.isNewIn18 ? '<span class="tm-unimap-tag tag-new" style="font-size:0.6rem;">18.0</span>' : ''}
              </div>
            `).join('');
          });

          searchResults.addEventListener('click', (e) => {
            const item = e.target.closest('.tm-unimap-search-item');
            if (item && item.dataset.cp !== undefined) {
              const cp = parseInt(item.dataset.cp, 10);
              jumpToCodePoint(cp);
              searchResults.style.display = 'none';
            }
          });
        }

        if (insertBtn && textarea) {
          insertBtn.addEventListener('click', () => {
            const info = engine.getUnicodeCharInfo(currentCp);
            if (!info.char && info.isControl) {
              this.setStatus(`cannot insert control character (${info.formattedHex})`);
              return;
            }
            const charToInsert = info.char;
            this.saveHistory();

            const startPos = textarea.selectionStart !== undefined ? textarea.selectionStart : textarea.value.length;
            const endPos = textarea.selectionEnd !== undefined ? textarea.selectionEnd : startPos;
            const before = textarea.value.substring(0, startPos);
            const after = textarea.value.substring(endPos);
            textarea.value = before + charToInsert + after;
            textarea.selectionStart = textarea.selectionEnd = startPos + charToInsert.length;
            this.updateLineCounter();
            this.updateStats();
            this.setStatus(`inserted '${charToInsert}' (${info.formattedHex}) into editor`);
            textarea.focus();
          });
        }

        if (copyCharBtn) {
          copyCharBtn.addEventListener('click', () => {
            const info = engine.getUnicodeCharInfo(currentCp);
            if (info.char) {
              navigator.clipboard.writeText(info.char).then(() => {
                this.setStatus(`copied '${info.char}' to clipboard`);
              });
            }
          });
        }

        if (copyCpBtn) {
          copyCpBtn.addEventListener('click', () => {
            const info = engine.getUnicodeCharInfo(currentCp);
            navigator.clipboard.writeText(info.formattedHex).then(() => {
              this.setStatus(`copied ${info.formattedHex} to clipboard`);
            });
          });
        }

        const copyableIds = [
          'tm-unimap-p-utf8', 'tm-unimap-p-utf16', 'tm-unimap-p-utf32', 'tm-unimap-p-htmldec',
          'tm-unimap-p-htmlhex', 'tm-unimap-p-htmlent', 'tm-unimap-p-escape',
          'tm-unimap-p-pyescape', 'tm-unimap-p-cssescape', 'tm-unimap-p-urlenc'
        ];
        copyableIds.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            el.addEventListener('click', () => {
              const textToCopy = el.textContent.trim();
              if (textToCopy && textToCopy !== '-') {
                navigator.clipboard.writeText(textToCopy).then(() => {
                  this.setStatus(`copied ${textToCopy} to clipboard`);
                });
              }
            });
          }
        });

        if (textarea && textarea.selectionStart !== undefined && textarea.selectionEnd > textarea.selectionStart) {
          const selText = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd);
          const cp = selText.codePointAt(0);
          if (cp !== undefined) currentCp = cp;
        }

        const switchTab = (tab) => {
          activeTab = tab;
          if (tab === 'map') {
            if (tabMapBtn) tabMapBtn.classList.add('active');
            if (tabRsBtn) tabRsBtn.classList.remove('active');
            if (toolbarMap) toolbarMap.style.display = 'flex';
            if (toolbarRs) toolbarRs.style.display = 'none';
            if (paneMap) paneMap.style.display = 'flex';
            if (paneRs) paneRs.style.display = 'none';
          } else {
            if (tabMapBtn) tabMapBtn.classList.remove('active');
            if (tabRsBtn) tabRsBtn.classList.add('active');
            if (toolbarMap) toolbarMap.style.display = 'none';
            if (toolbarRs) toolbarRs.style.display = 'flex';
            if (paneMap) paneMap.style.display = 'none';
            if (paneRs) paneRs.style.display = 'flex';
            ensureRSIndexLoadedAndRender(currentRadicalNum);
          }
        };

        if (tabMapBtn) tabMapBtn.addEventListener('click', () => switchTab('map'));
        if (tabRsBtn) tabRsBtn.addEventListener('click', () => switchTab('rsindex'));

        const updateStrokeSelect = (rad) => {
          if (!strokeSelect) return;
          strokeSelect.innerHTML = `<option value="all">All strokes (${rad.groups.length} groups)</option>` +
            rad.groups.map(g => `<option value="${g.s}">${g.s} strokes (${g.cps.length})</option>`).join('');
        };

        const renderRadical = (radNum, targetCpToScroll) => {
          if (!rsData || !rsContainer) return;
          const rad = rsData.find(r => r.num === radNum) || rsData[0];
          currentRadicalNum = rad.num;
          if (radSelect && radSelect.value !== String(rad.num)) {
            radSelect.value = String(rad.num);
          }
          if (rsInfoLbl) rsInfoLbl.textContent = `Radical #${rad.num} (${rad.name}) ${rad.char}`;
          if (rsTotalLbl) rsTotalLbl.textContent = `${rad.total} characters in ${rad.groups.length} stroke groups`;
          updateStrokeSelect(rad);

          let html = '';
          rad.groups.forEach(group => {
            html += `<div class="tm-unimap-rs-section" id="tm-unimap-rs-sec-${group.s}" data-stroke="${group.s}">
              <div class="tm-unimap-rs-header">
                <span>Radical #${rad.num} (${escapeHTML(rad.name)}) ${escapeHTML(rad.char)} / ${group.s} residual strokes</span>
                <span class="tm-unimap-rs-count">${group.cps.length}</span>
              </div>
              <div class="tm-unimap-rs-grid font-${currentFontMode}" data-schema="${currentSchema}">`;
            group.cps.forEach(cp => {
              let ch = '';
              try { ch = String.fromCodePoint(cp); } catch (e) { }
              const hex = 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
              const isActive = (cp === currentCp);
              html += `<div class="tm-unimap-rs-cell${isActive ? ' active' : ''}" data-cp="${cp}" title="${hex}: ${escapeHTML(ch)}">${escapeHTML(ch)}</div>`;
            });
            html += `</div></div>`;
          });

          rsContainer.innerHTML = html;

          if (targetCpToScroll) {
            setTimeout(() => {
              const activeEl = rsContainer.querySelector(`.tm-unimap-rs-cell[data-cp="${targetCpToScroll}"]`);
              if (activeEl) {
                activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }, 50);
          }
        };

        const updatePedGroupSelect = (schemaId) => {
          if (!pedSelect || !pedData || !pedData.schemas || !pedData.schemas[schemaId]) return;
          const schemaObj = pedData.schemas[schemaId];
          const keys = Object.keys(schemaObj);
          pedSelect.innerHTML = keys.map(k => {
            const count = schemaObj[k].length;
            let label = k;
            if (schemaId === 'hsk') label = `Band ${k}`;
            return `<option value="${k}">${label} (${count} characters)</option>`;
          }).join('');
        };

        const updateStudyProgress = (cps) => {
          if (!studyProgressBox || !progressStatsEl || !progressFillEl || !cps) return;
          const total = cps.length;
          if (total === 0) return;
          let learned = 0;
          let mastered = 0;
          let starred = 0;
          const store = loadMasteryStore();
          cps.forEach(cp => {
            const m = store[cp];
            if (m) {
              if (m.status && m.status !== 'unlearned') learned++;
              if (m.status === 'mastered') mastered++;
              if (m.starred) starred++;
            }
          });
          const pct = Math.round((learned / total) * 100);
          progressStatsEl.textContent = `${learned} / ${total} learned (${pct}%)`;
          if (progressSubstatsEl) progressSubstatsEl.textContent = `${mastered} mastered · ${starred} starred`;
          progressFillEl.style.width = `${pct}%`;
        };

        const applyMasteryDecorations = () => {
          if (!rsContainer) return;
          const cells = rsContainer.querySelectorAll('.tm-unimap-rs-cell');
          cells.forEach(cell => {
            const cp = parseInt(cell.dataset.cp, 10);
            const m = getCharMastery(cp);
            cell.classList.remove('is-mastered', 'is-review', 'is-learning', 'is-starred');
            if (m.status === 'mastered') cell.classList.add('is-mastered');
            else if (m.status === 'review') cell.classList.add('is-review');
            else if (m.status === 'learning') cell.classList.add('is-learning');
            if (m.starred) cell.classList.add('is-starred');

            if (currentMasteryFilter === 'all') {
              cell.style.display = '';
            } else if (currentMasteryFilter === 'unlearned') {
              cell.style.display = (!m.status || m.status === 'unlearned') ? '' : 'none';
            } else if (currentMasteryFilter === 'learning') {
              cell.style.display = m.status === 'learning' ? '' : 'none';
            } else if (currentMasteryFilter === 'review') {
              cell.style.display = m.status === 'review' ? '' : 'none';
            } else if (currentMasteryFilter === 'mastered') {
              cell.style.display = m.status === 'mastered' ? '' : 'none';
            } else if (currentMasteryFilter === 'starred') {
              cell.style.display = m.starred ? '' : 'none';
            }
          });
        };

        const renderDeckCard = () => {
          if (!deckCardCounter || !deckChar || !deckHint) return;
          if (deckCards.length === 0) {
            deckCardCounter.textContent = 'card 0 of 0';
            deckChar.textContent = '-';
            deckHint.textContent = 'no cards match current filter in this tier';
            if (deckFront) deckFront.style.display = 'flex';
            if (deckBack) deckBack.style.display = 'none';
            return;
          }
          if (deckIndex < 0) deckIndex = 0;
          if (deckIndex >= deckCards.length) deckIndex = deckCards.length - 1;

          const cp = deckCards[deckIndex];
          const charStr = String.fromCodePoint(cp);
          const pInfo = engine.getPedagogicalInfo(cp);
          const m = getCharMastery(cp);

          deckCardCounter.textContent = `card ${deckIndex + 1} of ${deckCards.length} [${m.status}]`;
          if (deckStarBtn) {
            deckStarBtn.textContent = m.starred ? 'starred' : 'star';
            if (m.starred) deckStarBtn.classList.add('c-accent');
            else deckStarBtn.classList.remove('c-accent');
          }

          deckChar.textContent = charStr;
          deckChar.className = `tm-deck-glyph font-${currentFontMode}`;
          deckChar.setAttribute('data-schema', currentSchema);
          deckHint.textContent = `${pInfo?.ids ? 'IDS: ' + pInfo.ids : '-'} · ${pInfo?.hsk ? 'HSK ' + pInfo.hsk : (pInfo?.jlpt || '')}`;

          if (deckFront) deckFront.style.display = 'flex';
          if (deckBack) deckBack.style.display = 'none';
          deckFlipped = false;

          if (deckPinyin) deckPinyin.textContent = pInfo?.pinyin || '-';
          if (deckDef) deckDef.textContent = pInfo?.definition || '-';
          if (deckKanji) {
            if (pInfo?.kanji && (pInfo.kanji.on || pInfo.kanji.kun || pInfo.kanji.m)) {
              deckKanji.style.display = 'block';
              const onkun = [pInfo.kanji.on, pInfo.kanji.kun].filter(Boolean).join(' / ');
              deckKanji.textContent = `[${onkun}] ${pInfo.kanji.m || ''}`;
            } else {
              deckKanji.style.display = 'none';
            }
          }

          if (deckCompounds) {
            if (pInfo?.words && pInfo.words.length > 0) {
              deckCompounds.innerHTML = pInfo.words.slice(0, 3).map(w => {
                const reading = w.p ? `/ ${escapeHTML(w.p)}` : (w.r ? `/ ${escapeHTML(w.r)}` : '');
                return `<div class="tm-deck-compound-item">
                  <span><strong class="c-accent">${escapeHTML(w.w)}</strong> <span class="tm-deck-compound-read" style="color:#888;">${reading}</span></span>
                  <span class="tm-deck-compound-mean" style="color:#ddd;">${escapeHTML(w.m || '')}</span>
                </div>`;
              }).join('');
            } else {
              deckCompounds.innerHTML = '';
            }
          }

          if (deckAudioBtn) {
            deckAudioBtn.onclick = () => speakText(charStr);
          }
        };

        const initDeckForTier = (cps) => {
          if (!cps) return;
          const store = loadMasteryStore();
          if (currentMasteryFilter === 'all') {
            deckCards = [...cps];
          } else if (currentMasteryFilter === 'unlearned') {
            deckCards = cps.filter(cp => !store[cp] || store[cp].status === 'unlearned');
          } else if (currentMasteryFilter === 'learning') {
            deckCards = cps.filter(cp => store[cp] && store[cp].status === 'learning');
          } else if (currentMasteryFilter === 'review') {
            deckCards = cps.filter(cp => store[cp] && store[cp].status === 'review');
          } else if (currentMasteryFilter === 'mastered') {
            deckCards = cps.filter(cp => store[cp] && store[cp].status === 'mastered');
          } else if (currentMasteryFilter === 'starred') {
            deckCards = cps.filter(cp => store[cp] && store[cp].starred);
          }
          deckIndex = 0;
          renderDeckCard();
        };

        const renderVocabList = () => {
          if (!vocabListScroll || !pedData) return;
          let words = [];
          if (pedData.tierVocab && pedData.tierVocab[currentSchema] && pedData.tierVocab[currentSchema][currentPedTier]) {
            words = pedData.tierVocab[currentSchema][currentPedTier];
          } else if (pedData.schemas && pedData.schemas[currentSchema]) {
            const cps = pedData.schemas[currentSchema][currentPedTier] || [];
            const seen = new Set();
            cps.forEach(cp => {
              const rec = pedData.characters[cp];
              if (rec && rec.words) {
                rec.words.forEach(w => {
                  if (!seen.has(w.w)) {
                    seen.add(w.w);
                    words.push(w);
                  }
                });
              }
            });
          }

          const q = (vocabFilterInput ? vocabFilterInput.value.trim().toLowerCase() : '');
          const filtered = q ? words.filter(w => {
            return w.w.toLowerCase().includes(q) ||
              (w.p && w.p.toLowerCase().includes(q)) ||
              (w.r && w.r.toLowerCase().includes(q)) ||
              (w.m && w.m.toLowerCase().includes(q));
          }) : words;

          if (vocabCountLbl) {
            vocabCountLbl.textContent = `${filtered.length} words in ${currentSchema.toUpperCase()} ${currentPedTier} (${words.length} total)`;
          }

          let html = '';
          filtered.forEach(w => {
            const chars = Array.from(w.w);
            const linkedChars = chars.map(c => {
              const cp = c.codePointAt(0);
              return `<span class="tm-unimap-vocab-char-link" data-jump-cp="${cp}" title="Inspect '${c}'">${escapeHTML(c)}</span>`;
            }).join('');
            const reading = w.p ? `/ ${escapeHTML(w.p)}` : (w.r ? `/ ${escapeHTML(w.r)}` : '');
            html += `<div class="tm-vocab-row">
              <div>
                <div>
                  <span class="tm-vocab-term c-accent">${linkedChars}</span>
                  <span class="tm-vocab-read">${reading}</span>
                  <button type="button" class="tm-btn" style="padding:0 5px; font-size:0.68rem; margin-left:6px;" data-speak="${escapeHTML(w.w)}">audio</button>
                </div>
                <div class="tm-vocab-meaning">${escapeHTML(w.m || '')}</div>
              </div>
              <div style="display:flex; flex-direction:column; align-items:flex-end; gap:3px;">
                <span class="tm-unimap-ped-badge ${w.lvl && w.lvl.startsWith('HSK') ? 'badge-hsk' : 'badge-jlpt'}">${escapeHTML(w.lvl || '')}</span>
              </div>
            </div>`;
          });

          vocabListScroll.innerHTML = html || '<div style="color:#777; padding:20px; text-align:center;">no vocabulary matching filter</div>';
        };

        const exportDeckTSV = () => {
          if (!pedData) return;
          const cps = (pedData.schemas[currentSchema] && pedData.schemas[currentSchema][currentPedTier]) || [];
          let words = [];
          if (pedData.tierVocab && pedData.tierVocab[currentSchema] && pedData.tierVocab[currentSchema][currentPedTier]) {
            words = pedData.tierVocab[currentSchema][currentPedTier];
          }

          let tsv = '#separator:tab\n#html:true\n#tags column:5\n';
          tsv += 'Expression\tReading\tDefinition\tDetails\tTags\n';
          const tag = `${currentSchema}_${currentPedTier}`.replace(/\s+/g, '_');

          // Characters
          cps.forEach(cp => {
            const rec = pedData.characters[cp];
            if (rec) {
              const reading = rec.pinyin || (rec.kanji ? [rec.kanji.on, rec.kanji.kun].filter(Boolean).join(' / ') : '');
              const def = rec.definition || (rec.kanji ? rec.kanji.m : '');
              const details = `IDS: ${rec.ids || '-'}; Strokes: ${rec.hsk || ''}`;
              tsv += `${rec.char}\t${reading}\t${def}\t${details}\t${tag}\n`;
            }
          });

          // Words
          words.forEach(w => {
            const reading = w.p || w.r || '';
            const def = w.m || '';
            tsv += `${w.w}\t${reading}\t${def}\tCompound Vocabulary\t${tag}\n`;
          });

          const blob = new Blob([tsv], { type: 'text/tab-separated-values;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${tag}_Deck.tsv`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          this.setStatus(`exported ${cps.length + words.length} cards to ${tag}_deck.tsv`);
        };

        const switchViewMode = (mode) => {
          currentViewMode = mode;
          if (modeGridBtn) modeGridBtn.classList.toggle('active', mode === 'grid');
          if (modeDeckBtn) modeDeckBtn.classList.toggle('active', mode === 'deck');
          if (modeVocabBtn) modeVocabBtn.classList.toggle('active', mode === 'vocab');

          if (rsContainer) rsContainer.style.display = mode === 'grid' ? '' : 'none';
          if (deckPane) deckPane.style.display = mode === 'deck' ? '' : 'none';
          if (vocabPane) vocabPane.style.display = mode === 'vocab' ? '' : 'none';

          if (pedData && pedData.schemas && pedData.schemas[currentSchema]) {
            const cps = pedData.schemas[currentSchema][currentPedTier] || [];
            if (mode === 'deck') {
              initDeckForTier(cps);
            } else if (mode === 'vocab') {
              renderVocabList();
            } else {
              applyMasteryDecorations();
            }
          }
        };

        const renderPedagogicalGroup = (schemaId, tierKey, targetCpToScroll) => {
          if (!pedData || !rsContainer) return;
          const schemaObj = pedData.schemas[schemaId];
          if (!schemaObj) return;
          const cps = schemaObj[tierKey] || schemaObj[Object.keys(schemaObj)[0]] || [];
          currentPedTier = tierKey;

          if (pedSelect && pedSelect.value !== tierKey) {
            pedSelect.value = tierKey;
          }

          const schemaTitles = {
            hsk: 'HSK 3.0 Curriculum',
            tocfl: 'TOCFL (Taiwan) Proficiency',
            joyo: 'MEXT Jōyō Kanji Grade',
            jlpt: 'JLPT Japanese Proficiency',
            zipf: 'SUBTLEX Spoken Frequency'
          };
          const title = schemaTitles[schemaId] || schemaId.toUpperCase();
          if (rsInfoLbl) rsInfoLbl.textContent = `${title} — ${tierKey}`;
          if (rsTotalLbl) rsTotalLbl.textContent = `${cps.length} characters in benchmark tier`;

          let html = `<div class="tm-unimap-rs-section">
            <div class="tm-unimap-rs-header">
              <span>${escapeHTML(title)} / ${escapeHTML(tierKey)}</span>
              <span class="tm-unimap-rs-count">${cps.length}</span>
            </div>
            <div class="tm-unimap-rs-grid font-${currentFontMode}" data-schema="${schemaId || currentSchema}">`;

          cps.forEach(cp => {
            let ch = '';
            try { ch = String.fromCodePoint(cp); } catch (e) { }
            const hex = 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
            const isActive = (cp === currentCp);
            html += `<div class="tm-unimap-rs-cell${isActive ? ' active' : ''}" data-cp="${cp}" title="${hex}: ${escapeHTML(ch)}">${escapeHTML(ch)}</div>`;
          });
          html += `</div></div>`;

          rsContainer.innerHTML = html;
          updateStudyProgress(cps);
          applyMasteryDecorations();

          if (currentViewMode === 'deck') {
            initDeckForTier(cps);
          } else if (currentViewMode === 'vocab') {
            renderVocabList();
          }

          if (targetCpToScroll) {
            setTimeout(() => {
              const activeEl = rsContainer.querySelector(`.tm-unimap-rs-cell[data-cp="${targetCpToScroll}"]`);
              if (activeEl) {
                activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }, 50);
          }
        };

        const ensurePedagogyLoadedAndRender = (schemaId, tierKey, targetCp) => {
          if (pedData) {
            updatePedGroupSelect(schemaId);
            const activeTier = tierKey || (pedData.schemas[schemaId] ? Object.keys(pedData.schemas[schemaId])[0] : '1');
            renderPedagogicalGroup(schemaId, activeTier, targetCp);
            return Promise.resolve(pedData);
          }
          if (rsContainer) rsContainer.innerHTML = '<div style="padding:20px; text-align:center; color:#888;">Loading Pedagogical CJK Dataset...</div>';
          return engine.ensurePedagogy().then(data => {
            pedData = data;
            updatePedGroupSelect(schemaId);
            const activeTier = tierKey || (pedData.schemas[schemaId] ? Object.keys(pedData.schemas[schemaId])[0] : '1');
            renderPedagogicalGroup(schemaId, activeTier, targetCp);
            return pedData;
          }).catch(err => {
            if (rsContainer) rsContainer.innerHTML = `<div style="padding:20px; color:#ff5555;">Failed to load pedagogy: ${escapeHTML(err.message)}</div>`;
          });
        };

        const ensureRSIndexLoadedAndRender = (targetRadNum, targetCp) => {
          if (rsData) {
            if (radSelect && radSelect.children.length === 0) {
              radSelect.innerHTML = rsData.map(r =>
                `<option value="${r.num}">Radical #${r.num} (${escapeHTML(r.name)}) ${escapeHTML(r.char)} — ${r.total} chars</option>`
              ).join('');
            }
            renderRadical(targetRadNum || currentRadicalNum, targetCp);
            return Promise.resolve(rsData);
          }
          if (rsContainer) rsContainer.innerHTML = '<div style="padding:20px; text-align:center; color:#888;">Loading Radical-Stroke Index (102,999 CJK characters)...</div>';
          return engine.ensureRSIndex().then(data => {
            rsData = data;
            if (radSelect) {
              radSelect.innerHTML = rsData.map(r =>
                `<option value="${r.num}">Radical #${r.num} (${escapeHTML(r.name)}) ${escapeHTML(r.char)} — ${r.total} chars</option>`
              ).join('');
            }
            renderRadical(targetRadNum || currentRadicalNum, targetCp);
            return rsData;
          }).catch(err => {
            if (rsContainer) rsContainer.innerHTML = `<div style="padding:20px; color:#ff5555;">Failed to load RSIndex: ${escapeHTML(err.message)}</div>`;
          });
        };

        if (modeGridBtn) modeGridBtn.addEventListener('click', () => switchViewMode('grid'));
        if (modeDeckBtn) modeDeckBtn.addEventListener('click', () => switchViewMode('deck'));
        if (modeVocabBtn) modeVocabBtn.addEventListener('click', () => switchViewMode('vocab'));

        if (masteryFilterSelect) {
          masteryFilterSelect.addEventListener('change', () => {
            currentMasteryFilter = masteryFilterSelect.value;
            if (currentViewMode === 'grid') {
              applyMasteryDecorations();
            } else if (currentViewMode === 'deck') {
              const cps = (pedData && pedData.schemas[currentSchema] && pedData.schemas[currentSchema][currentPedTier]) || [];
              initDeckForTier(cps);
            }
          });
        }

        if (exportAnkiBtn) {
          exportAnkiBtn.addEventListener('click', exportDeckTSV);
        }

        if (deckRevealBtn) {
          deckRevealBtn.addEventListener('click', () => {
            if (deckBack) deckBack.style.display = 'flex';
            deckFlipped = true;
          });
        }

        const handleDeckGrade = (grade) => {
          if (deckCards.length === 0) return;
          const cp = deckCards[deckIndex];
          updateCharMastery(cp, grade);
          updateStudyProgress(deckCards);
          applyMasteryDecorations();
          if (deckIndex < deckCards.length - 1) {
            deckIndex++;
            renderDeckCard();
          } else {
            this.setStatus(`finished all cards in ${currentSchema.toUpperCase()} ${currentPedTier}`);
            renderDeckCard();
          }
        };

        if (deckGradeAgain) deckGradeAgain.addEventListener('click', () => handleDeckGrade('again'));
        if (deckGradeHard) deckGradeHard.addEventListener('click', () => handleDeckGrade('hard'));
        if (deckGradeGood) deckGradeGood.addEventListener('click', () => handleDeckGrade('good'));
        if (deckGradeEasy) deckGradeEasy.addEventListener('click', () => handleDeckGrade('easy'));

        if (deckPrevBtn) {
          deckPrevBtn.addEventListener('click', () => {
            if (deckIndex > 0) {
              deckIndex--;
              renderDeckCard();
            }
          });
        }

        if (deckNextBtn) {
          deckNextBtn.addEventListener('click', () => {
            if (deckIndex < deckCards.length - 1) {
              deckIndex++;
              renderDeckCard();
            }
          });
        }

        if (deckStarBtn) {
          deckStarBtn.addEventListener('click', () => {
            if (deckCards.length === 0) return;
            const cp = deckCards[deckIndex];
            const isStar = toggleCharStar(cp);
            deckStarBtn.textContent = isStar ? 'starred' : 'star';
            if (isStar) deckStarBtn.classList.add('c-accent');
            else deckStarBtn.classList.remove('c-accent');
            updateStudyProgress(deckCards);
            applyMasteryDecorations();
          });
        }

        if (deckShuffleBtn) {
          deckShuffleBtn.addEventListener('click', () => {
            for (let i = deckCards.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [deckCards[i], deckCards[j]] = [deckCards[j], deckCards[i]];
            }
            deckIndex = 0;
            renderDeckCard();
            this.setStatus('shuffled study deck');
          });
        }

        if (deckResetBtn) {
          deckResetBtn.addEventListener('click', () => {
            const store = loadMasteryStore();
            deckCards.forEach(cp => delete store[cp]);
            saveMasteryStore(store);
            updateStudyProgress(deckCards);
            applyMasteryDecorations();
            renderDeckCard();
            this.setStatus('reset mastery for cards in this tier');
          });
        }

        if (vocabFilterInput) {
          vocabFilterInput.addEventListener('input', () => {
            renderVocabList();
          });
        }

        if (vocabPane) {
          vocabPane.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-speak]');
            if (btn) {
              speakText(btn.dataset.speak);
              return;
            }
            const link = e.target.closest('.tm-unimap-vocab-char-link');
            if (link && link.dataset.jumpCp) {
              const cp = parseInt(link.dataset.jumpCp, 10);
              currentCp = cp;
              updateInspector(cp);
            }
          });
        }

        // Keyboard shortcuts for Study Deck
        window.addEventListener('keydown', (e) => {
          if (activeTab !== 'rsindex' || currentViewMode !== 'deck') return;
          if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

          if (e.key === ' ') {
            e.preventDefault();
            if (!deckFlipped) {
              if (deckBack) deckBack.style.display = 'flex';
              deckFlipped = true;
            }
          } else if (deckFlipped) {
            if (e.key === '1') { e.preventDefault(); handleDeckGrade('again'); }
            else if (e.key === '2') { e.preventDefault(); handleDeckGrade('hard'); }
            else if (e.key === '3') { e.preventDefault(); handleDeckGrade('good'); }
            else if (e.key === '4') { e.preventDefault(); handleDeckGrade('easy'); }
          }
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (deckIndex > 0) { deckIndex--; renderDeckCard(); }
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (deckIndex < deckCards.length - 1) { deckIndex++; renderDeckCard(); }
          } else if (e.key === 's' || e.key === 'S') {
            e.preventDefault();
            if (deckStarBtn) deckStarBtn.click();
          }
        });

        if (schemaSelect) {
          schemaSelect.addEventListener('change', () => {
            currentSchema = schemaSelect.value;
            if (previewGlyph) previewGlyph.setAttribute('data-schema', currentSchema);
            if (gridEl) gridEl.setAttribute('data-schema', currentSchema);
            document.querySelectorAll('.tm-unimap-rs-grid').forEach(g => {
              g.setAttribute('data-schema', currentSchema);
            });
            const deckCharEl = document.getElementById('tm-deck-char');
            if (deckCharEl) deckCharEl.setAttribute('data-schema', currentSchema);
            if (currentSchema === 'kangxi') {
              if (kangxiControls) kangxiControls.style.display = '';
              if (pedControls) pedControls.style.display = 'none';
              if (studyModesBox) studyModesBox.style.display = 'none';
              if (studyProgressBox) studyProgressBox.style.display = 'none';
              switchViewMode('grid');
              ensureRSIndexLoadedAndRender(currentRadicalNum, currentCp);
            } else {
              if (kangxiControls) kangxiControls.style.display = 'none';
              if (pedControls) pedControls.style.display = '';
              if (studyModesBox) studyModesBox.style.display = 'flex';
              if (studyProgressBox) studyProgressBox.style.display = 'block';
              ensurePedagogyLoadedAndRender(currentSchema, null, currentCp);
            }
          });
        }

        if (pedSelect) {
          pedSelect.addEventListener('change', () => {
            renderPedagogicalGroup(currentSchema, pedSelect.value);
          });
        }

        if (prevPedBtn) {
          prevPedBtn.addEventListener('click', () => {
            if (!pedSelect || pedSelect.selectedIndex <= 0) return;
            pedSelect.selectedIndex--;
            renderPedagogicalGroup(currentSchema, pedSelect.value);
          });
        }

        if (nextPedBtn) {
          nextPedBtn.addEventListener('click', () => {
            if (!pedSelect || pedSelect.selectedIndex >= pedSelect.options.length - 1) return;
            pedSelect.selectedIndex++;
            renderPedagogicalGroup(currentSchema, pedSelect.value);
          });
        }

        if (radSelect) {
          radSelect.addEventListener('change', () => {
            const num = parseInt(radSelect.value, 10);
            renderRadical(num);
          });
        }

        if (prevRadBtn) {
          prevRadBtn.addEventListener('click', () => {
            if (currentRadicalNum > 1) {
              renderRadical(currentRadicalNum - 1);
            }
          });
        }

        if (nextRadBtn) {
          nextRadBtn.addEventListener('click', () => {
            if (currentRadicalNum < 214) {
              renderRadical(currentRadicalNum + 1);
            }
          });
        }

        if (strokeSelect) {
          strokeSelect.addEventListener('change', () => {
            const sVal = strokeSelect.value;
            if (sVal === 'all') {
              if (rsContainer) rsContainer.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              const sec = document.getElementById(`tm-unimap-rs-sec-${sVal}`);
              if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        }

        if (rsContainer) {
          rsContainer.addEventListener('click', (e) => {
            const cell = e.target.closest('.tm-unimap-rs-cell');
            if (cell && cell.dataset.cp) {
              const cp = parseInt(cell.dataset.cp, 10);
              updateInspector(cp);
              rsContainer.querySelectorAll('.tm-unimap-rs-cell.active').forEach(c => c.classList.remove('active'));
              cell.classList.add('active');
            }
          });

          rsContainer.addEventListener('dblclick', (e) => {
            const cell = e.target.closest('.tm-unimap-rs-cell');
            if (cell && cell.dataset.cp) {
              const cp = parseInt(cell.dataset.cp, 10);
              updateInspector(cp);
              if (insertBtn) insertBtn.click();
            }
          });
        }

        if (decompCloseBtn && wordDecompBox) {
          decompCloseBtn.addEventListener('click', () => {
            wordDecompBox.style.display = 'none';
          });
        }

        const handleFindCJK = () => {
          if (!rsFindInput || !rsFindInput.value.trim()) return;
          const val = rsFindInput.value.trim();

          // Check if multi-character word (e.g. 学习 or 电话)
          const chars = Array.from(val);
          const isMultiWord = chars.length > 1 && chars.every(c => {
            const code = c.codePointAt(0);
            return (code >= 0x3400 && code <= 0x4DBF) || (code >= 0x4E00 && code <= 0x9FFF) || (code >= 0x20000 && code <= 0x3347F);
          });

          if (isMultiWord) {
            const decomposed = engine.decomposeWord(val);
            if (wordDecompBox && decompWordLbl && decompChipsBox) {
              decompWordLbl.textContent = val;
              let chipsHtml = '';
              decomposed.forEach(d => {
                const hsk = d.pedagogy?.hsk ? `HSK ${d.pedagogy.hsk}` : '';
                const jlpt = d.pedagogy?.jlpt ? `JLPT ${d.pedagogy.jlpt}` : '';
                const joyo = d.pedagogy?.joyo ? (d.pedagogy.joyo === 8 ? 'Jōyō Sec' : `Grade ${d.pedagogy.joyo}`) : '';
                const tags = [hsk, jlpt, joyo].filter(Boolean).join(', ');
                chipsHtml += `<button type="button" class="tm-unimap-ids-chip" data-jump-cp="${d.cp}" style="padding:4px 10px; font-size:0.85rem;" title="Inspect ${d.char} (${d.hex})">
                  <span style="font-weight:bold; font-size:1.1rem; color:var(--accent-color);">${d.char}</span>
                  ${tags ? `<span style="font-size:0.7rem; color:#888; margin-left:6px;">[${tags}]</span>` : ''}
                </button>`;
              });
              decompChipsBox.innerHTML = chipsHtml;
              wordDecompBox.style.display = '';
            }
            // Focus first character
            const firstCp = decomposed[0].cp;
            currentCp = firstCp;
            updateInspector(firstCp);
            this.setStatus(`decomposed word '${val}' into ${decomposed.length} characters`);
            return;
          }

          let targetCp = null;
          const hexM = val.match(/^(?:u\+|0x)?([0-9a-f]{4,6})$/i);
          if (hexM) {
            targetCp = parseInt(hexM[1], 16);
          } else if (val.length >= 1) {
            targetCp = val.codePointAt(0);
          }
          if (targetCp === null || isNaN(targetCp)) return;

          currentCp = targetCp;
          updateInspector(targetCp);

          if (currentSchema === 'kangxi') {
            const info = engine.findRadicalForCodePoint(targetCp);
            if (info) {
              ensureRSIndexLoadedAndRender(info.rad, targetCp);
              this.setStatus(`Found '${String.fromCodePoint(targetCp)}': Radical #${info.rad} (${info.radName}) ${info.radChar}, ${info.s} residual strokes`);
            } else {
              this.setStatus(`character U+${targetCp.toString(16).toUpperCase()} not found in kangxi radical-stroke index`);
            }
          } else {
            // Find which tier in currentSchema contains targetCp
            if (pedData && pedData.schemas && pedData.schemas[currentSchema]) {
              const schemaObj = pedData.schemas[currentSchema];
              let foundTier = null;
              for (const [tKey, list] of Object.entries(schemaObj)) {
                if (list.includes(targetCp)) {
                  foundTier = tKey;
                  break;
                }
              }
              if (foundTier) {
                renderPedagogicalGroup(currentSchema, foundTier, targetCp);
                this.setStatus(`found '${String.fromCodePoint(targetCp)}' in ${currentSchema.toUpperCase()} ${foundTier}`);
              } else {
                this.setStatus(`'${String.fromCodePoint(targetCp)}' not ranked in ${currentSchema.toUpperCase()}`);
              }
            }
          }
        };

        if (rsFindBtn) rsFindBtn.addEventListener('click', handleFindCJK);
        if (rsFindInput) {
          rsFindInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleFindCJK();
            }
          });
        }

        if (rsJumpBtn) {
          rsJumpBtn.addEventListener('click', () => {
            const info = engine.findRadicalForCodePoint(currentCp);
            if (info) {
              switchTab('rsindex');
              if (schemaSelect) schemaSelect.value = 'kangxi';
              currentSchema = 'kangxi';
              if (kangxiControls) kangxiControls.style.display = '';
              if (pedControls) pedControls.style.display = 'none';
              ensureRSIndexLoadedAndRender(info.rad, currentCp);
              this.setStatus(`switched to RSIndex for radical #${info.rad} (${info.radName}) ${info.radChar}`);
            } else {
              switchTab('rsindex');
              ensureRSIndexLoadedAndRender(1, currentCp);
            }
          });
        }

        if (pedJumpBtn) {
          pedJumpBtn.addEventListener('click', () => {
            switchTab('rsindex');
            // Check pedagogical info for current character
            const pInfo = engine.getPedagogicalInfo(currentCp);
            if (pInfo && pInfo.hsk) {
              currentSchema = 'hsk';
              if (schemaSelect) schemaSelect.value = 'hsk';
              if (kangxiControls) kangxiControls.style.display = 'none';
              if (pedControls) pedControls.style.display = '';
              ensurePedagogyLoadedAndRender('hsk', String(pInfo.hsk), currentCp);
            } else if (pInfo && pInfo.jlpt) {
              currentSchema = 'jlpt';
              if (schemaSelect) schemaSelect.value = 'jlpt';
              if (kangxiControls) kangxiControls.style.display = 'none';
              if (pedControls) pedControls.style.display = '';
              ensurePedagogyLoadedAndRender('jlpt', pInfo.jlpt, currentCp);
            } else {
              const info = engine.findRadicalForCodePoint(currentCp);
              ensureRSIndexLoadedAndRender(info ? info.rad : 1, currentCp);
            }
          });
        }

        jumpToCodePoint(currentCp);

        // Prefetch CJK datasets used by synchronous lookups (findRadicalForCodePoint,
        // getPedagogicalInfo, Unihan definition search) now that they are no longer
        // loaded eagerly by index.html.
        if (engine.ensureUnihan && !engine.unihanBmpCache) {
          engine.ensureUnihan(0x4E00);
        }
        if (engine.ensureRSIndex && !engine.rsIndexCache) {
          engine.ensureRSIndex().then(data => {
            if (data && !rsData) rsData = data;
          });
        }
        if (engine.ensurePedagogy && !engine.cjkPedagogyCache) {
          engine.ensurePedagogy().then(data => {
            if (data && !pedData) pedData = data;
          });
        }

        if (engine.loadUnicodeData && !engine.unicodeDataLoaded) {
          engine.loadUnicodeData().then(() => {
            if (this.activeToolId === 'unicodemap') {
              updateInspector(currentCp);
              this.setStatus(`unicode 18.0.0 database loaded (${engine.unicodeDatabase.size} characters indexed)`);
            }
          });
        }

        window.addEventListener('unicodedata-loaded', () => {
          if (this.activeToolId === 'unicodemap') {
            updateInspector(currentCp);
          }
        }, { once: true });
      }
    },

    async runActiveTool() {
      const textarea = document.getElementById('tm-textarea');
      if (!textarea || !window.TextEngine) return;
      const text = textarea.value;
      const run = this.activeRun = Symbol();
      try {
        const tool = toolbox.tools[toolKey(this.activeToolId)];
        if (this.ipa) return this.ipa.copy();
        if (tool) return await runToolbox(this, tool, text, run);
        this.saveHistory();
        switch (this.activeToolId) {
          case 'invoice':
          case 'receipt':
          case 'inv': {
            if (window.InvoiceGenerator) {
              window.InvoiceGenerator.downloadPdf();
              this.setStatus('generating vector PDF');
            }
            break;
          }
          case 'prescription':
          case 'rx':
          case 'pad':
          case 'clinical': {
            if (window.PrescriptionGenerator) {
              window.PrescriptionGenerator.downloadPdf();
              this.setStatus('generating vector PDF');
            }
            break;
          }
          case 'count': {
            const noSpaces = document.getElementById('tm-cnt-no-space')?.checked;
            const skipHtml = document.getElementById('tm-cnt-skip-html')?.checked;
            const freq = document.getElementById('tm-cnt-freq')?.checked;
            const query = document.getElementById('tm-cnt-query')?.value || '';
            const caseSen = document.getElementById('tm-cnt-case')?.checked;
            const regex = document.getElementById('tm-cnt-regex')?.checked;

            const stats = window.TextEngine.count(text, { noSpaces, skipHtml, frequency: freq, query, caseSensitive: caseSen, regex });
            let freqStr = '';
            if (stats.frequency && stats.frequency.length) {
              freqStr = '\n\n--- word frequency (top 25) ---\n' + stats.frequency.slice(0, 25).map(f => `${f.word.padEnd(16)} : ${String(f.count).padStart(5)} (${f.percent}%)`).join('\n');
            }
            const queryStr = query ? `\noccurrences of "${query}": ${stats.customQueryCount}` : '';
            this.setStatus(`count: ${stats.characters} chars, ${stats.words} words, ${stats.sentences} sentences, ${stats.lines} lines`);
            textarea.value = `=== text statistics ===
characters : ${stats.characters}
words      : ${stats.words}
sentences  : ${stats.sentences}
lines      : ${stats.lines}
bytes      : ${stats.bytes}${queryStr}${freqStr}\n\n=== original text ===\n` + text;
            break;
          }
          case 'replace': {
            const find = document.getElementById('tm-rep-find')?.value || '';
            const withVal = document.getElementById('tm-rep-with')?.value || '';
            const global = document.getElementById('tm-rep-global')?.checked;
            const caseSen = document.getElementById('tm-rep-case')?.checked;
            const regex = document.getElementById('tm-rep-regex')?.checked;
            const res = window.TextEngine.findAndReplace(text, find, withVal, { global, caseSensitive: caseSen, regex });
            if (res.error) throw new Error(res.error);
            textarea.value = res.text;
            this.setStatus(`replaced ${res.matches} occurrence(s)`);
            break;
          }
          case 'case': {
            const mode = document.getElementById('tm-case-mode')?.value || 'upper';
            textarea.value = window.TextEngine.changeCase(text, mode);
            this.setStatus(`converted to ${mode}`);
            break;
          }
          case 'unaccent': {
            const res = window.TextEngine.removeAccents(text);
            textarea.value = res.text;
            this.setStatus(`removed ${res.removedCount} accent(s)`);
            break;
          }
          case 'trim': {
            const mode = document.querySelector('input[name="tm-spc-mode"]:checked')?.value || 'unwanted';
            const res = window.TextEngine.removeSpaces(text, mode);
            textarea.value = res.text;
            this.setStatus(`spaces processed (${mode})`);
            break;
          }
          case 'prefix': {
            const pfx = document.getElementById('tm-pfx-val')?.value || '';
            const sfx = document.getElementById('tm-sfx-val')?.value || '';
            textarea.value = window.TextEngine.addPrefixSuffix(text, pfx, sfx);
            this.setStatus('added prefix / suffix to each line');
            break;
          }
          case 'wrap': {
            const action = document.getElementById('tm-wrap-action')?.value || 'wrap';
            const width = document.getElementById('tm-wrap-width')?.value || 80;
            const wordWrap = document.getElementById('tm-wrap-word')?.checked;
            const repWith = (document.getElementById('tm-wrap-replace')?.value || '').replace(/\\n/g, '\n');
            textarea.value = window.TextEngine.lineBreaks(text, action, { width, wordWrap, replaceWith: repWith });
            this.setStatus(`line breaks processed (${action})`);
            break;
          }
          case 'join': {
            const delim = (document.getElementById('tm-join-delim')?.value || ', ').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
            const pfx = document.getElementById('tm-join-pfx')?.value || '';
            const sfx = document.getElementById('tm-join-sfx')?.value || '';
            textarea.value = window.TextEngine.joinLines(text, { delimiter: delim, prefix: pfx, suffix: sfx });
            this.setStatus('lines joined');
            break;
          }
          case 'uniq': {
            const caseSen = document.getElementById('tm-uniq-case')?.checked;
            const remEmpty = document.getElementById('tm-uniq-empty')?.checked;
            const res = window.TextEngine.removeDuplicates(text, { caseSensitive: caseSen, removeEmpty: remEmpty });
            textarea.value = res.text;
            this.setStatus(`removed ${res.removedCount} duplicate line(s)`);
            break;
          }
          case 'compact': {
            const ws = document.getElementById('tm-compact-ws')?.checked;
            const res = window.TextEngine.removeEmptyLines(text, { whitespaceOnly: ws });
            textarea.value = res.text;
            this.setStatus(`removed ${res.removedCount} empty line(s)`);
            break;
          }
          case 'filter': {
            const pattern = document.getElementById('tm-flt-pattern')?.value || '';
            const invert = document.getElementById('tm-flt-invert')?.checked;
            const caseSen = document.getElementById('tm-flt-case')?.checked;
            const regex = document.getElementById('tm-flt-regex')?.checked;
            const res = window.TextEngine.filterLines(text, pattern, { invert, caseSensitive: caseSen, regex });
            textarea.value = res.text;
            this.setStatus(`kept ${res.keptCount} lines, removed ${res.removedCount}`);
            break;
          }
          case 'sort': {
            const mode = document.getElementById('tm-sort-mode')?.value || 'alpha';
            const reverse = document.getElementById('tm-sort-rev')?.checked;
            const caseSen = document.getElementById('tm-sort-case')?.checked;
            const delim = document.getElementById('tm-sort-delim')?.value || '';
            const col = document.getElementById('tm-sort-col')?.value || 1;
            textarea.value = window.TextEngine.sortLines(text, { mode, reverse, caseSensitive: caseSen, delimiter: delim, column: col });
            this.setStatus(`sorted lines (${mode})`);
            break;
          }
          case 'seq': {
            const start = document.getElementById('tm-seq-start')?.value || 1;
            const end = document.getElementById('tm-seq-end')?.value || 100;
            const step = document.getElementById('tm-seq-step')?.value || undefined;
            const pad = document.getElementById('tm-seq-pad')?.checked;
            const pfx = document.getElementById('tm-seq-pfx')?.value || '';
            const sfx = document.getElementById('tm-seq-sfx')?.value || '';
            const delim = (document.getElementById('tm-seq-delim')?.value || '\\n').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
            textarea.value = window.TextEngine.generateNumbers(start, end, { step, pad, prefix: pfx, suffix: sfx, delimiter: delim });
            this.setStatus('generated number sequence');
            break;
          }
          case 'nl': {
            const start = document.getElementById('tm-nl-start')?.value || 1;
            const pos = document.getElementById('tm-nl-pos')?.value || 'left';
            const pad = document.getElementById('tm-nl-pad')?.checked;
            const pfx = document.getElementById('tm-nl-pfx')?.value || '';
            const sfx = document.getElementById('tm-nl-sfx')?.value !== undefined ? document.getElementById('tm-nl-sfx').value : '. ';
            textarea.value = window.TextEngine.numberLines(text, { start, position: pos, pad, prefix: pfx, suffix: sfx });
            this.setStatus('numbered each line');
            break;
          }
          case 'binary': {
            const mode = document.querySelector('input[name="tm-bin-mode"]:checked')?.value || 'encode';
            const spaces = document.getElementById('tm-bin-space')?.checked;
            textarea.value = window.TextEngine.binaryCode(text, mode, { spaces });
            this.setStatus(`binary conversion (${mode}) complete`);
            break;
          }
          case 'disemvowel': {
            const vowels = document.getElementById('tm-dis-vowels')?.value || 'aeiouAEIOU';
            textarea.value = window.TextEngine.disemvowel(text, { vowels });
            this.setStatus('disemvoweled text');
            break;
          }
          case 'encrypt': {
            const mode = document.querySelector('input[name="tm-enc-mode"]:checked')?.value || 'encrypt';
            const pass = document.getElementById('tm-enc-pass')?.value || '';
            if (!pass) throw new Error('Password required');
            this.setStatus(mode === 'encrypt' ? 'encrypting…' : 'decrypting…');
            const result = mode === 'encrypt'
              ? await window.TextEngine.encrypt(text, pass)
              : await window.TextEngine.decrypt(text, pass);
            if (this.activeRun !== run) return;
            if (text !== textarea.value) return this.setStatus('Input changed. Run again.');
            textarea.value = result;
            this.setStatus(mode === 'encrypt' ? 'text encrypted with AES-GCM'
              : text.trim().startsWith('v1:') ? 'text decrypted' : 'Legacy TEA: password cannot be verified');
            break;
          }
          case 'rev': {
            const mode = document.getElementById('tm-rev-mode')?.value || 'reverse';
            textarea.value = window.TextEngine.reverseFlip(text, mode);
            this.setStatus(`reverse / flip (${mode}) applied`);
            break;
          }
          case 'rot13': {
            const shift = document.getElementById('tm-rot-shift')?.value ?? 13;
            textarea.value = window.TextEngine.rot13(text, shift);
            this.setStatus(`caesar cipher (shift ${shift}) applied`);
            break;
          }
          case 'scramble': {
            const mode = document.querySelector('input[name="tm-scram-mode"]:checked')?.value || 'scramble';
            if (mode === 'scramble') {
              textarea.value = window.TextEngine.scrambleWords(text);
              this.setStatus('words scrambled');
            } else {
              textarea.value = window.TextEngine.descrambleWords(text);
              this.setStatus('words descrambled using lexicon');
            }
            break;
          }
          case 'comb': {
            const k = document.getElementById('tm-comb-k')?.value || 2;
            const repeat = document.getElementById('tm-comb-repeat')?.checked;
            const delim = document.getElementById('tm-comb-delim')?.value || '';
            const joinSets = (document.getElementById('tm-comb-join')?.value || '\\n').replace(/\\n/g, '\n');
            const items = text.split('\n').filter(Boolean);
            textarea.value = window.TextEngine.combinations(items, k, { repeat, delimiter: delim, joinSets });
            this.setStatus('combinations generated');
            break;
          }
          case 'perm': {
            const delim = document.getElementById('tm-perm-delim')?.value || '';
            const pfx = document.getElementById('tm-perm-pfx')?.value || '';
            const sfx = document.getElementById('tm-perm-sfx')?.value || '';
            const items = text.split('\n').filter(Boolean);
            textarea.value = window.TextEngine.permutations(items, { delimiter: delim, prefix: pfx, suffix: sfx });
            this.setStatus('permutations generated');
            break;
          }
          case 'rng': {
            const count = document.getElementById('tm-rng-count')?.value || 10;
            const min = document.getElementById('tm-rng-min')?.value || 1;
            const max = document.getElementById('tm-rng-max')?.value || 1000;
            const pad = document.getElementById('tm-rng-pad')?.checked;
            textarea.value = window.TextEngine.randomNumbers(count, min, max, { pad });
            this.setStatus('random numbers generated');
            break;
          }
          case 'randstr': {
            const count = document.getElementById('tm-rsg-count')?.value || 10;
            const len = document.getElementById('tm-rsg-len')?.value || 14;
            const charset = document.getElementById('tm-rsg-chars')?.value || '';
            textarea.value = window.TextEngine.randomStrings(count, len, charset);
            this.setStatus('random strings generated');
            break;
          }
          case 'shuffle': {
            const delim = (document.getElementById('tm-shuf-delim')?.value || '').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
            textarea.value = window.TextEngine.randomizeString(text, delim);
            this.setStatus('text randomized / shuffled');
            break;
          }
          case 'cut': {
            const delim = document.getElementById('tm-cut-delim')?.value || ',';
            const col = document.getElementById('tm-cut-col')?.value || 1;
            textarea.value = window.TextEngine.extractColumn(text, delim, col);
            this.setStatus(`extracted column ${col}`);
            break;
          }
          case 'url': {
            const mode = document.querySelector('input[name="tm-url-mode"]:checked')?.value || 'encode';
            const charset = document.getElementById('tm-url-charset')?.value || 'UTF-8';
            try {
              if (mode === 'encode') {
                textarea.value = window.TextEngine.urlEncode(text, { encoding: charset });
                this.setStatus(`URL encoded (${charset})`);
              } else {
                textarea.value = window.TextEngine.urlDecode(text, { encoding: charset });
                this.setStatus(`URL decoded (${charset})`);
              }
            } catch (err) {
              this.setStatus(`URL error: ${err.message}`);
            }
            break;
          }
          case 'base64': {
            const mode = document.querySelector('input[name="tm-b64-mode"]:checked')?.value || 'encode';
            const charset = document.getElementById('tm-b64-charset')?.value || 'UTF-8';
            try {
              if (mode === 'encode') {
                textarea.value = window.TextEngine.base64Encode(text, { encoding: charset });
                this.setStatus(`base64 encoded (${charset})`);
              } else {
                textarea.value = window.TextEngine.base64Decode(text, { encoding: charset });
                this.setStatus(`base64 decoded (${charset})`);
              }
            } catch (err) {
              this.setStatus(`base64 error: ${err.message}`);
            }
            break;
          }
          case 'iconv': {
            const act = document.querySelector('input[name="tm-iconv-act"]:checked')?.value || 'detect';
            if (act === 'detect') {
              try {
                const detected = window.TextEngine.detectEncoding(text);
                this.setStatus(`detected encoding: ${detected}`);
                textarea.value = `=== character encoding detection ===\ndetected encoding: ${detected}\n\n=== text content ===\n` + text;
              } catch (err) {
                this.setStatus(`detection error: ${err.message}`);
              }
            } else {
              const to = document.getElementById('tm-iconv-to')?.value || 'UTF-8';
              const from = document.getElementById('tm-iconv-from')?.value || 'AUTO';
              const format = document.getElementById('tm-iconv-fmt')?.value || 'string';
              try {
                textarea.value = window.TextEngine.convertEncoding(text, to, from, { format });
                this.setStatus(`converted encoding ${from} -> ${to} (${format})`);
              } catch (err) {
                this.setStatus(`conversion error: ${err.message}`);
              }
            }
            break;
          }
          case 'zenkaku': {
            const mode = document.getElementById('tm-zen-mode')?.value || 'hankaku';
            textarea.value = window.TextEngine.zenkakuHankaku(text, mode);
            this.setStatus(`converted zenkaku/hankaku (${mode})`);
            break;
          }
          case 'punycode': {
            const mode = document.getElementById('tm-puny-mode')?.value || 'to_ascii';
            if (mode === 'to_ascii') {
              textarea.value = window.TextEngine.punycodeEncode(text, { mode: 'domain' });
              this.setStatus('converted to ASCII punycode (toascii)');
            } else if (mode === 'to_unicode') {
              textarea.value = window.TextEngine.punycodeDecode(text, { mode: 'domain' });
              this.setStatus('converted to unicode (tounicode)');
            } else if (mode === 'encode') {
              textarea.value = window.TextEngine.punycodeEncode(text, { mode: 'raw' });
              this.setStatus('punycode raw encoded');
            } else if (mode === 'decode') {
              textarea.value = window.TextEngine.punycodeDecode(text, { mode: 'raw' });
              this.setStatus('punycode raw decoded');
            } else if (mode === 'ucs2_decode') {
              const pts = window.TextEngine.ucs2Decode(text);
              textarea.value = pts.map(p => 'U+' + p.toString(16).toUpperCase()).join(' ');
              this.setStatus('decoded UCS-2 code points');
            } else if (mode === 'ucs2_encode') {
              const tokens = text.trim().split(/\s+/).map(tok => {
                tok = tok.replace(/^U\+/i, '').replace(/^0x/i, '');
                return parseInt(tok, 16);
              }).filter(n => !isNaN(n));
              textarea.value = window.TextEngine.ucs2Encode(tokens);
              this.setStatus('encoded code points to string');
            }
            break;
          }
          case 'diff': {
            const text2Input = document.getElementById('tm-diff2-val')?.value || '';
            const mode = document.getElementById('tm-diff-mode')?.value || 'line';
            const ignoreWhitespace = !!document.getElementById('tm-diff-ignore-ws')?.checked;
            const ignoreCase = !!document.getElementById('tm-diff-ignore-case')?.checked;

            const res = window.TextEngine.diffText(text, text2Input, { mode, ignoreWhitespace, ignoreCase });
            if (res.identical) {
              this.setStatus('texts are identical (0 differences)');
            } else {
              this.setStatus(`diff: +${res.added} added, -${res.removed} removed`);
            }
            textarea.value = res.textReport;
            break;
          }
          case 'mapdiff': {
            const map2Input = document.getElementById('tm-map2-val')?.value || '';
            const diff = window.TextEngine.diffMaps(text, map2Input);
            if (diff.isError) {
              this.setStatus(diff.error);
            } else {
              if (diff.identical) {
                this.setStatus('maps are identical (0 differences)');
              } else {
                this.setStatus(`differences found: ${diff.diffCount}`);
              }
              textarea.value = diff.textReport;
            }
            break;
          }
          case 'bijoy': {
            const dir = document.querySelector('input[name="tm-bijoy-dir"]:checked')?.value || 'auto';
            textarea.value = window.TextEngine.convertBijoy(text, dir);
            if (dir === 'ansi2uni') this.setStatus('converted Bijoy (ANSI) to Unicode');
            else if (dir === 'uni2ansi') this.setStatus('converted Unicode to Bijoy (ANSI)');
            else this.setStatus('converted text (auto-detected)');
            break;
          }
          case 'longs':
          case 'long-s': {
            const lang = document.getElementById('tm-longs-lang')?.value || 'en';
            const keepUnknown = document.getElementById('tm-longs-unknown')?.checked || false;
            textarea.value = window.TextEngine.convertLongS(text, lang, keepUnknown);
            const langNames = { en: 'english', fr: 'français', de: 'deutsch', es: 'español', it: 'italiano' };
            this.setStatus(`converted to historical long s (ſ) [${langNames[lang] || lang}]`);
            break;
          }
          case 'qrcode':
          case 'qr': {
            const type = document.getElementById('tm-qr-type')?.value || 'qr';
            const fmt = document.getElementById('tm-qr-fmt')?.value || 'preview';
            const scale = parseInt(document.getElementById('tm-qr-scale')?.value, 10) || 8;
            const border = parseInt(document.getElementById('tm-qr-border')?.value, 10) || 4;
            const darkColor = document.getElementById('tm-qr-color-dark')?.value || '#000000';
            const lightColor = document.getElementById('tm-qr-color-light')?.value || '#ffffff';

            const opts = {
              scale: Math.max(1, Math.min(20, Math.round(scale / 2) || 3)),
              border: Math.max(0, border !== undefined ? border : 2),
              darkColor,
              lightColor
            };

            if (type === 'qr') {
              opts.ecc = document.getElementById('tm-qr-ecc')?.value || 'medium';
              opts.boostEcc = document.getElementById('tm-qr-boost')?.checked !== false;
              opts.mask = parseInt(document.getElementById('tm-qr-mask')?.value, 10);
            } else if (type === 'datamatrix') {
              const shape = document.getElementById('tm-dm-shape')?.value;
              if (shape && shape !== 'auto') opts.shape = shape;
              if (document.getElementById('tm-dm-parsefnc')?.checked) opts.parsefnc = true;
            } else if (type === 'aztec') {
              const azFmt = document.getElementById('tm-aztec-fmt')?.value;
              if (azFmt && azFmt !== 'auto') opts.format = azFmt;
              const azEcc = document.getElementById('tm-aztec-ecc')?.value;
              if (azEcc) opts.eclevel = parseInt(azEcc, 10);
              const azLay = document.getElementById('tm-aztec-layers')?.value;
              if (azLay && parseInt(azLay, 10) > 0) opts.layers = parseInt(azLay, 10);
            } else if (type === 'maxicode') {
              opts.mode = parseInt(document.getElementById('tm-maxi-mode')?.value || 4, 10);
            } else if (type === 'mailmark') {
              const mmType = document.getElementById('tm-mailmark-type')?.value;
              if (mmType && mmType !== 'auto') opts.type = mmType;
            }

            const cleanText = text.trim() || ' ';
            this.applyQrLogo(type, opts);
            const codeRes = window.TextEngine.generate2DCode(cleanText, type, opts);
            if (codeRes.error) {
              this.setStatus('2D Code Error: ' + codeRes.error);
              break;
            }

            const asciiArt = window.TextEngine.generate2DCodeAscii(codeRes, { border: Math.min(border, 4), mode: fmt === 'full-ascii' ? 'full' : 'half' });
            const svgXml = window.TextEngine.generate2DCodeSvg(cleanText, type, opts);
            const dataUrl = window.TextEngine.generate2DCodeDataUrl(cleanText, type, opts);

            if (fmt === 'svg') {
              textarea.value = svgXml;
              this.setStatus(`Generated ${codeRes.typeName || type} SVG`);
            } else if (fmt === 'ascii' || fmt === 'full-ascii') {
              textarea.value = asciiArt;
              this.setStatus(`Generated ASCII ${codeRes.typeName || type}`);
            } else if (fmt === 'dataurl') {
              textarea.value = dataUrl;
              this.setStatus(`Generated PNG Data URL (${codeRes.typeName || type})`);
            } else {
              let titleMeta = codeRes.typeName || type;
              if (type === 'qr') titleMeta += ` (Version ${codeRes.version}, Size ${codeRes.size}x${codeRes.size}, ECC ${codeRes.eccName}, Mask ${codeRes.mask})`;
              else if (codeRes.width && codeRes.height) titleMeta += ` (${codeRes.width}x${codeRes.height})`;
              textarea.value = `=== ${titleMeta} ===\n\n` + asciiArt + `\n\n=== Payload ===\n` + cleanText;
              this.setStatus(`Generated ${codeRes.typeName || type}`);
            }

            const svgWrap = document.getElementById('tm-qr-svg-wrap');
            if (svgWrap) {
              svgWrap.innerHTML = svgXml;
              svgWrap.style.background = lightColor;
            }
            const metaEl = document.getElementById('tm-qr-meta');
            if (metaEl) {
              if (type === 'qr') {
                metaEl.textContent = `Ver ${codeRes.version} (${codeRes.size}x${codeRes.size}) | ECC ${codeRes.eccName} | Mask ${codeRes.mask} | ${cleanText.length} chars`;
              } else if (codeRes.width && codeRes.height) {
                metaEl.textContent = `${codeRes.typeName} (${codeRes.width}x${codeRes.height}) | ${cleanText.length} chars`;
              } else {
                metaEl.textContent = `${codeRes.typeName} | ${cleanText.length} chars`;
              }
            }
            break;
          }
          case 'barcode':
          case 'bc': {
            const format = document.getElementById('tm-bc-format')?.value || 'CODE128';
            const outputFmt = document.getElementById('tm-bc-output')?.value || 'preview';
            const width = parseInt(document.getElementById('tm-bc-width')?.value, 10) || 2;
            const height = parseInt(document.getElementById('tm-bc-height')?.value, 10) || 80;
            const margin = parseInt(document.getElementById('tm-bc-margin')?.value, 10) || 10;
            const displayValue = document.getElementById('tm-bc-display-val')?.checked !== false;
            const textPosition = document.getElementById('tm-bc-textpos')?.value || 'bottom';
            const textAlign = document.getElementById('tm-bc-textalign')?.value || 'center';
            const fontSize = parseInt(document.getElementById('tm-bc-fontsize')?.value, 10) || 16;
            const lineColor = document.getElementById('tm-bc-color-bar')?.value || '#000000';
            const background = document.getElementById('tm-bc-color-bg')?.value || '#ffffff';

            const cleanText = text.trim() || ' ';
            const bcOpts = {
              format, width, height, margin, displayValue, textPosition, textAlign, fontSize, lineColor, background
            };
            if (format === 'pdf417' || format === 'compactpdf417') {
              const cols = parseInt(document.getElementById('tm-pdf-cols')?.value, 10);
              if (cols > 0) bcOpts.columns = cols;
              const rows = parseInt(document.getElementById('tm-pdf-rows')?.value, 10);
              if (rows > 0) bcOpts.rows = rows;
              const ecc = document.getElementById('tm-pdf-ecc')?.value;
              if (ecc !== '' && ecc !== undefined) bcOpts.eclevel = parseInt(ecc, 10);
              if (document.getElementById('tm-pdf-compact')?.checked) bcOpts.compact = true;
            }

            const bcRes = window.TextEngine.generateBarcode(cleanText, bcOpts);

            if (bcRes.error) {
              this.setStatus('barcode error: ' + bcRes.error);
              break;
            }

            const asciiArt = window.TextEngine.generateBarcodeAscii(bcRes, { height: 6, margin: 2, displayValue, textPosition });
            const svgXml = window.TextEngine.generateBarcodeSvg(cleanText, bcOpts);
            const dataUrl = window.TextEngine.generateBarcodeDataUrl(cleanText, bcOpts);

            if (outputFmt === 'svg') {
              textarea.value = svgXml;
              this.setStatus(`generated barcode SVG (${bcRes.format})`);
            } else if (outputFmt === 'ascii') {
              textarea.value = asciiArt;
              this.setStatus(`generated ASCII barcode (${bcRes.format})`);
            } else if (outputFmt === 'dataurl') {
              textarea.value = dataUrl;
              this.setStatus(`generated PNG data URL (${bcRes.format})`);
            } else {
              const modInfo = bcRes.totalModules ? `${bcRes.totalModules} modules` : `${bcRes.width}x${bcRes.height}`;
              textarea.value = `=== barcode (${bcRes.format}, ${modInfo}) ===\n\n` + asciiArt + `\n\n=== payload ===\n` + cleanText;
              this.setStatus(`generated barcode (${bcRes.format})`);
            }

            const svgWrap = document.getElementById('tm-bc-svg-wrap');
            if (svgWrap) {
              svgWrap.innerHTML = svgXml;
              svgWrap.style.background = background;
            }
            const metaEl = document.getElementById('tm-bc-meta');
            if (metaEl) {
              const modInfo = bcRes.totalModules ? `${bcRes.totalModules} modules` : `${bcRes.width}x${bcRes.height}`;
              metaEl.textContent = `${bcRes.format} | ${modInfo} | ${cleanText.length} chars`;
            }
            break;
          }
          case 'decayfmt': {
            const simOpenBtn = document.getElementById('tm-decay-sim-open-btn');
            const glitchRunBtn = document.getElementById('tm-decay-glitch-run-btn');
            const glitchControls = document.getElementById('tm-decay-glitch-controls');
            if (glitchControls && glitchControls.style.display !== 'none' && glitchRunBtn) {
              glitchRunBtn.click();
            } else if (simOpenBtn) {
              simOpenBtn.click();
            }
            break;
          }
          case 'unicodemap': {
            const insertBtn = document.getElementById('tm-unimap-insert-btn');
            if (insertBtn) insertBtn.click();
            break;
          }
        }

        this.updateLineCounter();
        this.updateStats();
      } catch (err) {
        if (this.activeRun === run) this.setStatus(this.activeToolId + ' error: ' + err.message);
      }
    }
  };
  window.textManipWorkbench = textManipWorkbench;
})();
