// Shared by the terminal and the text workbench. No server or remote data required.
(function (engine) {
  'use strict';

  const grapheme = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const word = new Intl.Segmenter(undefined, { granularity: 'word' });
  const chars = text => Array.from(grapheme.segment(text), p => p.segment);
  const words = text => Array.from(word.segment(text)).filter(p => p.isWordLike);
  const utf8 = new TextEncoder();
  const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const code = ch => 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
  const forms = ['NFC', 'NFD', 'NFKC', 'NFKD'];
  const invisible = /[\p{Cf}\p{Cc}\p{Z}\p{Default_Ignorable_Code_Point}]/u;

  function int(value, min, max, name) {
    const n = Number(value);
    if (!String(value).trim() || !Number.isInteger(n) || n < min || n > max) {
      throw Error(name + ' must be an integer from ' + min + ' to ' + max);
    }
    return n;
  }

  function table(summary, columns, rows) {
    const text = [summary, columns.join('\t'), ...rows.map(row => row.join('\t'))].filter(Boolean).join('\n');
    return { text, summary, columns, rows };
  }

  function visible(ch) {
    if (!invisible.test(ch)) return ch;
    const info = engine.unicodemap.getUnicodeCharInfo(ch.codePointAt(0));
    return '‹' + (info.controlLabel || info.name || code(ch)) + '›';
  }

  async function inspect(text, { format, skip }) {
    if (format !== 'inspect') return engine.unicodeConvert(text, format, { skipChars: skip });
    const map = engine.unicodemap;
    await map.loadUnicodeData();
    const rows = [];
    let points = 0, clusters = 0;
    const cache = new Map();
    for (const { segment, index } of grapheme.segment(text)) {
      clusters++;
      const parts = Array.from(segment);
      points += parts.length;
      if (points > 2000) continue;
      const label = clusters + '  ' + parts.map(visible).join('');
      let offset = index;
      for (const ch of parts) {
        if (!cache.has(ch)) cache.set(ch, map.getUnicodeCharInfo(ch.codePointAt(0)));
        const info = cache.get(ch);
        rows.push([label, offset, code(ch), info.controlLabel || info.name, info.script, info.category.code,
          info.utf8Hex, info.utf16Hex, info.block?.name || '—', info.bidiClass.code, info.combiningClass.value,
          info.indic?.syllabic || '—', info.htmlNamed || info.htmlDec]);
        offset += ch.length;
      }
    }
    const normalized = forms.filter(f => text.normalize(f) === text).join(', ') || 'none';
    const summary = [clusters + ' graphemes', points + ' code points', utf8.encode(text).length + ' UTF-8 bytes',
      text.length + ' UTF-16 units', 'Normalized: ' + normalized].join('  ·  ');
    return table(summary + (rows.length < points ? '\nShowing first ' + rows.length + ' code points.' : ''),
      ['Grapheme', 'UTF-16 offset', 'Code', 'Name', 'Script', 'Category', 'UTF-8', 'UTF-16', 'Block', 'Bidi', 'CCC', 'Indic', 'HTML'], rows);
  }

  async function invisibles(text, { mode }) {
    if (mode !== 'remove') await engine.unicodemap.loadUnicodeData();
    const rows = [];
    let offset = 0, output = '';
    for (const ch of text) {
      if (!invisible.test(ch) || ' \t\r\n'.includes(ch)) output += ch;
      else if (mode === 'show') output += visible(ch);
      else if (mode === 'remove') {
        if (/\p{Zs}/u.test(ch)) output += ' ';
        if (/[\u2028\u2029]/u.test(ch)) output += '\n';
      } else {
        if (rows.length >= 10000) throw Error('Over 10,000 hidden characters. Inspect a shorter selection.');
        rows.push([offset, code(ch), visible(ch)]);
      }
      offset += ch.length;
    }
    return mode === 'report' ? table(rows.length + ' hidden characters', ['UTF-16 offset', 'Code', 'Name'], rows) : output;
  }

  const digits = { latin: '0123456789', bengali: '০১২৩৪৫৬৭৮৯', arabic: '٠١٢٣٤٥٦٧٨٩', persian: '۰۱۲۳۴۵۶۷۸۹', devanagari: '०१२३४५६७८९' };
  const romanValues = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
  function roman(n) {
    let out = '';
    for (const [value, glyph] of romanValues) {
      while (n >= value) {
        out += glyph;
        n -= value;
      }
    }
    return out;
  }

  function numerals(text, { to }) {
    const all = Object.values(digits).join('');
    const latin = text.replace(/[0-9০-৯٠-٩۰-۹०-९]/gu, ch => String(all.indexOf(ch) % 10));
    if (to === 'roman') {
      if (!/^\d+$/.test(latin.trim())) throw Error('Enter one positive integer');
      return roman(int(latin, 1, 3999, 'Roman numeral'));
    }
    if (to === 'from-roman') {
      const token = text.trim().toUpperCase();
      let rest = token, n = 0;
      for (const [value, glyph] of romanValues) {
        while (rest.startsWith(glyph)) {
          n += value;
          rest = rest.slice(glyph.length);
        }
      }
      if (!n || n > 3999 || rest || roman(n) !== token) throw Error('Invalid Roman numeral (I–MMMCMXCIX)');
      return String(n);
    }
    return latin.replace(/[0-9]/g, ch => digits[to][ch]);
  }

  function base(text, options) {
    const from = int(options.from, 2, 36, 'Source base');
    const to = int(options.to, 2, 36, 'Target base');
    return text.replace(/\S+/gu, token => {
      if (!/^[+-]?[a-z0-9]+$/i.test(token)) throw Error('Expected a signed integer');
      let n = 0n;
      for (const ch of token.replace(/^[+-]/, '')) {
        const digit = parseInt(ch, 36);
        if (digit >= from) throw Error(ch + ' is invalid in base ' + from);
        n = n * BigInt(from) + BigInt(digit);
      }
      return ((token.startsWith('-') ? -n : n)).toString(to).toUpperCase();
    });
  }

  function timestamp(text, { unit, zone }) {
    const input = text.trim();
    let ms;
    if (!input || input === 'now') ms = Date.now();
    else if (/^[+-]?\d+(\.\d+)?$/.test(input)) {
      const seconds = unit === 'seconds' || (unit === 'auto' && Math.abs(Number(input)) < 1e11);
      ms = Number(input) * (seconds ? 1000 : 1);
    } else {
      const date = /^(\d{4}-\d\d-\d\d)(?:[T ]\d\d:\d\d(?::\d\d(?:\.\d+)?)?(Z|[+-]\d\d:\d\d)?)?$/i.exec(input);
      if (!date || !Number.isFinite(Date.parse(date[1])) || new Date(date[1]).toISOString().slice(0, 10) !== date[1]) {
        throw Error('Enter Unix time, now, or an ISO date such as 2026-01-01T00:00:00Z');
      }
      ms = Date.parse(input.replace(' ', 'T') + (date[2] || input.length === 10 ? '' : 'Z'));
    }
    const d = new Date(ms);
    if (!Number.isFinite(d.getTime())) throw Error('Invalid timestamp');
    const local = new Intl.DateTimeFormat('en-GB', { timeZone: zone, dateStyle: 'full', timeStyle: 'long' });
    return ['Unix seconds\t' + d.getTime() / 1000, 'Unix milliseconds\t' + d.getTime(), 'ISO UTC\t' + d.toISOString(),
      zone + '\t' + local.format(d)].join('\n');
  }

  function json(text, { mode }) {
    const value = JSON.parse(text);
    if (mode === 'validate') return 'Valid JSON';
    if (mode === 'tree') {
      const lines = [];
      function visit(obj, path) {
        if (obj && typeof obj === 'object' && Object.keys(obj).length) {
          for (const key of Object.keys(obj)) visit(obj[key], path + '[' + (Array.isArray(obj) ? key : JSON.stringify(key)) + ']');
        } else lines.push(path + ' = ' + JSON.stringify(obj));
      }
      visit(value, '$');
      return { tree: value, text: lines.join('\n') };
    }
    // Preserve number spelling and duplicate keys when changing only whitespace.
    let depth = 0, out = '', prev = '';
    const indent = () => mode === 'minify' ? '' : '\n' + '  '.repeat(depth);
    for (const [token] of text.matchAll(/"(?:\\.|[^"\\])*"|[{}\[\],:]|[^\s{}\[\],:"]+/g)) {
      const closes = token === '}' || token === ']';
      if (closes) depth--;
      if (prev === ',' || ((prev === '{' || prev === '[') ? !closes : closes)) out += indent();
      if (prev === ':' && mode !== 'minify') out += ' ';
      out += token;
      if (token === '{' || token === '[') depth++;
      prev = token;
    }
    return out;
  }

  function readDelimited(text, sep) {
    const rows = [];
    let row = [], cell = '', quoted = false, closed = false;
    function finish() {
      row.push(cell);
      cell = '';
      closed = false;
    }
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c !== '"') cell += c;
        else if (text[i + 1] === '"') { cell += '"'; i++; }
        else { quoted = false; closed = true; }
      } else if (c === sep) finish();
      else if (c === '\r' || c === '\n') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        finish();
        rows.push(row);
        row = [];
      } else if (closed) throw Error('Unexpected character after closing quote on row ' + (rows.length + 1));
      else if (c === '"' && !cell) quoted = true;
      else if (c === '"') throw Error('Unexpected quote on row ' + (rows.length + 1));
      else cell += c;
    }
    if (quoted) throw Error('Unclosed quoted field');
    if (row.length || closed || cell) { finish(); rows.push(row); }
    return rows;
  }

  function csv(text, { from, to }) {
    const sep = { csv: ',', tsv: '\t' };
    let rows;
    if (from === 'json') {
      rows = JSON.parse(text);
      if (!Array.isArray(rows)) throw Error('Provide a JSON array of records or rows');
      if (!rows.every(Array.isArray)) {
        if (!rows.every(r => r && typeof r === 'object' && !Array.isArray(r))) throw Error('Expected uniform records');
        const keys = [...new Set(rows.flatMap(Object.keys))];
        rows = [keys, ...rows.map(r => keys.map(k => Object.hasOwn(r, k) ? r[k] : ''))];
      }
      rows = rows.map(row => row.map(v => typeof v === 'string' ? v : JSON.stringify(v)));
    } else if (from === 'html') {
      const doc = new DOMParser().parseFromString(text, 'text/html');
      const node = doc.querySelector('table');
      if (!node) throw Error('No HTML table found');
      rows = Array.from(node.rows, row => Array.from(row.cells, cell => {
        if (cell.rowSpan !== 1 || cell.colSpan !== 1) throw Error('Expand merged cells first');
        return cell.textContent;
      }));
    } else rows = readDelimited(text.replace(/^\ufeff/, ''), sep[from]);
    if (to === 'json') {
      if (!rows.length) return '[]';
      const [keys, ...data] = rows;
      if (keys.some(k => !k.trim()) || new Set(keys).size !== keys.length) throw Error('Use unique nonempty headers');
      return JSON.stringify(data.map((row, i) => {
        if (row.length !== keys.length) throw Error('Wrong column count in row ' + (i + 2));
        return Object.fromEntries(keys.map((k, j) => [k, row[j]]));
      }), null, 2);
    }
    if (to === 'html') {
      return '<table>\n' + rows.map((row, i) => {
        const tag = i ? 'td' : 'th';
        return '  <tr>' + row.map(v => '<' + tag + '>' + escape(v) + '</' + tag + '>').join('') + '</tr>';
      }).join('\n') + '\n</table>';
    }
    return rows.map(row => row.map(cell => cell.includes(sep[to]) || /["\r\n]/.test(cell) || cell === ''
      ? '"' + cell.replaceAll('"', '""') + '"' : cell).join(sep[to])).join('\n');
  }

  // Self-contained so the browser can terminate a slow expression.
  function matches(text, { pattern, flags }) {
    if (!pattern) throw Error('Enter a regular expression');
    const re = new RegExp(pattern, flags);
    const rows = [];
    const quote = s => s === undefined ? 'unmatched' : JSON.stringify(s);
    function add(m) {
      if (!m) return;
      if (rows.length >= 5000) throw Error('Over 5,000 matches. Narrow the pattern.');
      const groups = m.slice(1).map((v, i) => '$' + (i + 1) + ' = ' + quote(v));
      for (const [key, value] of Object.entries(m.groups || {})) groups.push(key + ' = ' + quote(value));
      rows.push([m.index, m.index + m[0].length, quote(m[0]), groups.join(' · ')]);
    }
    if (re.global) for (const m of text.matchAll(re)) add(m);
    else add(re.exec(text));
    return rows;
  }

  async function regex(text, options) {
    let rows;
    if (typeof Worker === 'undefined') rows = matches(text, options);
    else {
      const source = matches.toString() + '\nonmessage = e => { try { postMessage({rows: matches(...e.data)}) } catch (e) { postMessage({error:e.message}) } };';
      const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
      let worker, timer;
      try {
        worker = new Worker(url);
        rows = await new Promise((resolve, reject) => {
          timer = setTimeout(() => reject(Error('Regex timed out. Simplify the expression.')), 2000);
          worker.onerror = e => reject(Error(e.message || 'Regex worker unavailable'));
          worker.onmessage = ({ data }) => data.error ? reject(Error(data.error)) : resolve(data.rows);
          worker.postMessage([text, options]);
        });
      } finally {
        clearTimeout(timer);
        worker?.terminate();
        URL.revokeObjectURL(url);
      }
    }
    return table(rows.length + ' matches · UTF-16 offsets', ['Start', 'End', 'Match', 'Captures'], rows);
  }

  async function hash(text, { algorithm, file }) {
    if (!globalThis.crypto?.subtle) throw Error('Web Crypto requires HTTPS or localhost');
    const input = file ? await file.arrayBuffer() : utf8.encode(text);
    const digest = await crypto.subtle.digest(algorithm, input);
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  }

  function uuid(text, { mode, count }) {
    if (mode === 'generate') {
      if (!globalThis.crypto?.randomUUID) throw Error('UUID generation requires HTTPS or localhost');
      return Array.from({ length: int(count, 1, 10000, 'Count') }, () => crypto.randomUUID()).join('\n');
    }
    const id = text.trim().toLowerCase();
    if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)) throw Error('Expected a UUID in 8-4-4-4-12 format');
    const hex = id.replaceAll('-', '');
    if (/^0+$/.test(hex)) return 'Nil UUID';
    if (/^f+$/.test(hex)) return 'Max UUID';
    const variant = parseInt(id[19], 16);
    const name = variant < 8 ? 'NCS' : variant < 12 ? 'RFC' : variant < 14 ? 'Microsoft' : 'reserved';
    const version = parseInt(id[14], 16);
    return id + '\nVariant: ' + name + (name === 'RFC' ? '\nVersion: ' + version : '') +
      (name === 'RFC' && version === 7 ? '\nUTC: ' + new Date(parseInt(hex.slice(0, 12), 16)).toISOString() : '');
  }

  function jukto(text, { mode }) {
    // Only introduce a virama between explicitly joined consonants.
    const consonant = '[ক-নপ-রলশ-হড়ঢ়য়ৰৱ]়?';
    const links = new RegExp('(' + consonant + ')্([\\u200c\\u200d]?)(?=' + consonant + ')', 'gu');
    if (mode === 'compose') {
      return text.replace(new RegExp('(' + consonant + ')[ \\t]*\\+[ \\t]*([\\u200c\\u200d]?)(?=' + consonant + ')', 'gu'), '$1্$2');
    }
    if (mode === 'split') return text.replace(links, '$1 + $2');
    const cluster = new RegExp(consonant + '(?:্[\\u200c\\u200d]?' + consonant + ')+', 'gu');
    const counts = frequencies(text.match(cluster) || []);
    return table(counts.size + ' distinct consonant sequences', ['Sequence', 'Components', 'Code points', 'Count'],
      Array.from(counts, ([s, count]) => [s, s.replace(links, '$1 + $2'), [...s].map(code).join(' '), count]));
  }

  function frequencies(tokens) {
    const freq = new Map();
    for (const token of tokens) freq.set(token, (freq.get(token) || 0) + 1);
    return freq;
  }

  function tokens(text, unit, sensitive) {
    const raw = (sensitive ? text : text.toLowerCase()).normalize('NFC');
    return unit === 'character' ? chars(raw) : words(raw).map(w => w.segment);
  }

  function ngram(text, { n, unit, sensitive, limit }) {
    const size = int(n, 1, 20, 'N');
    const top = int(limit, 1, 10000, 'Row limit');
    const parts = tokens(text, unit, sensitive);
    const grams = new Map();
    const total = Math.max(0, parts.length - size + 1);
    for (let i = 0; i < total; i++) {
      const key = parts.slice(i, i + size).join(unit === 'word' ? ' ' : '');
      grams.set(key, (grams.get(key) || 0) + 1);
    }
    const rows = [...grams].sort((a, b) => b[1] - a[1]).slice(0, top)
      .map(([s, count]) => [unit === 'word' ? s : JSON.stringify(s), count, (100 * count / total).toFixed(2) + '%']);
    return table(total + ' occurrences · showing ' + rows.length + ' of ' + grams.size + ' distinct',
      ['N-gram', 'Count', 'Share'], rows);
  }

  function kwic(text, { query, window: span, sensitive }) {
    const radius = int(span, 0, 100, 'Context width');
    const target = tokens(query, 'word', sensitive);
    if (!target.length) throw Error('Enter a word or phrase');
    const parts = words(text);
    const norm = parts.map(p => (sensitive ? p.segment : p.segment.toLowerCase()).normalize('NFC'));
    const rows = [];
    const end = i => parts[i].index + parts[i].segment.length;
    const excerpt = (a, b) => text.slice(a, b).replace(/\s+/g, ' ').trim();
    for (let i = 0; i <= parts.length - target.length; i++) {
      if (!target.every((token, k) => token === norm[i + k])) continue;
      if (rows.length >= 10000) throw Error('More than 10,000 matches. Narrow the query.');
      const last = i + target.length - 1;
      rows.push([i + 1, excerpt(parts[Math.max(0, i - radius)].index, parts[i].index),
        excerpt(parts[i].index, end(last)), excerpt(end(last), end(Math.min(parts.length - 1, last + radius)))]);
    }
    return table(rows.length + ' matches', ['Word', 'Left', 'Keyword', 'Right'], rows);
  }

  function similarity(text, { other, sensitive, unit }) {
    const a = tokens(text, unit, sensitive), b = tokens(other, unit, sensitive);
    const x = frequencies(a), y = frequencies(b);
    let dot = 0, xx = 0, yy = 0, shared = 0;
    for (const [k, v] of x) {
      xx += v * v;
      dot += v * (y.get(k) || 0);
      if (y.has(k)) shared++;
    }
    for (const v of y.values()) yy += v * v;
    const union = x.size + y.size - shared;
    const cosine = xx && yy ? dot / Math.sqrt(xx * yy) : Number(!union);
    const jaccard = union ? shared / union : 1;
    let start = 0;
    while (start < a.length && a[start] === b[start]) start++;
    while (a.length > start && b.length > start && a.at(-1) === b.at(-1)) { a.pop(); b.pop(); }
    const n = a.length - start, m = b.length - start;
    let distance = 'skipped (over 25 million comparisons)';
    if (n * m <= 25000000) {
      const row = Uint32Array.from({ length: m + 1 }, (_, i) => i);
      for (let i = 1; i <= n; i++) {
        let prev = row[0];
        row[0] = i;
        for (let j = 1; j <= m; j++) {
          const above = row[j];
          row[j] = Math.min(above + 1, row[j - 1] + 1, prev + Number(a[start + i - 1] !== b[start + j - 1]));
          prev = above;
        }
      }
      distance = row[m];
    }
    return table(unit + ' comparison', ['Metric', 'Value'], [
      ['Levenshtein distance', distance], ['Jaccard similarity', (100 * jaccard).toFixed(2) + '%'],
      ['Cosine similarity', (100 * cosine).toFixed(2) + '%']
    ]);
  }

  // This schema drives command help, defaults and workbench controls.
  const select = (label, choices) => ({ label, choices, value: choices[0] });
  const input = (label, value = '', type = 'text') => ({ label, value, type });
  const sensitive = input('case sensitive', false, 'checkbox');
  const units = ['word', 'character'];
  const unicode = 'linguistics & encoding', developer = 'developer & data', research = 'corpus analysis';
  const tools = {};
  function define(id, name, category, desc, syntax, fields, run, positional = []) {
    tools[id] = { id, name, category, desc, cli: id + ' ' + syntax, fields, run, positional };
  }

  define('inspect', 'unicode inspector & escapes', unicode, 'inspect graphemes and their Unicode properties, or convert to escapes.',
    '[text]  ·  unicode -f <format> [text]', {
      format: select('format', ['inspect', 'html_dec', 'html_hex', 'utf16_hex', 'utf16_dec', 'c_source', 'codepoint']),
      skip: input('skip when converting')
    }, inspect);
  define('normalize', 'unicode normalization', unicode, 'compose or decompose Unicode text.',
    '[NFC|NFD|NFKC|NFKD] [text]', { form: select('form', forms) },
    (text, o) => text.normalize(o.form), ['form']);
  define('invisible', 'invisible characters', unicode, 'find unusual spaces and hidden controls. removal also strips joiners and variation selectors.',
    '[--show|--remove] [text]', { mode: select('mode', ['report', 'show', 'remove']) }, invisibles);
  define('numerals', 'numeral systems', 'numeration', 'convert mixed digits or a single Roman numeral.',
    '<latin|bengali|arabic|persian|devanagari|roman|from-roman> [text]',
    { to: select('convert to', ['bengali', 'latin', 'arabic', 'persian', 'devanagari', 'roman', 'from-roman']) }, numerals, ['to']);
  define('base', 'number base converter', 'numeration', 'convert signed integers in bases 2–36 with arbitrary precision.',
    '<from> <to> [integers]', { from: input('from', 10, 'number'), to: input('to', 16, 'number') }, base, ['from', 'to']);
  define('timestamp', 'unix time & time zones', developer, 'Unix time or ISO date. dates without offsets use UTC. blank means now.',
    '[--unit seconds|milliseconds] [--zone Asia/Dhaka] [instant]',
    { unit: select('input unit', ['auto', 'seconds', 'milliseconds']), zone: input('output time zone', 'Asia/Dhaka') }, timestamp);
  define('json', 'json formatter & tree', developer, 'format, minify, validate or explore a JSON document.',
    '[format|minify|validate|tree] [json]', { mode: select('mode', ['format', 'minify', 'validate', 'tree']) }, json, ['mode']);
  define('csv', 'table converter', developer, 'convert CSV, TSV, JSON and HTML tables. JSON records use the first row as headers.',
    '[--from csv|tsv|json|html] [--to json|csv|tsv|html] [table]', {
      from: select('from', ['csv', 'tsv', 'json', 'html']), to: select('to', ['json', 'csv', 'tsv', 'html'])
    }, csv);
  define('regex', 'regex tester', developer, 'test JavaScript patterns without enclosing slashes. view numbered and named captures.',
    '<pattern> [--flags gu] [text]', { pattern: input('pattern'), flags: input('flags', 'gu') }, regex, ['pattern']);
  define('hash', 'text & file checksum', developer, 'hash UTF-8 text or select a file to hash its original bytes.',
    '[SHA-256|SHA-384|SHA-512] [text]', {
      algorithm: select('algorithm', ['SHA-256', 'SHA-384', 'SHA-512']), file: input('raw file', null, 'file')
    }, hash, ['algorithm']);
  define('uuid', 'uuid generator & inspector', developer, 'generate random v4 UUIDs or inspect a UUID and read v7 timestamps.',
    '[generate|inspect] [--count N] [uuid]', {
      mode: select('mode', ['generate', 'inspect']), count: input('quantity', 1, 'number')
    }, uuid, ['mode']);
  define('jukto', 'বাংলা যুক্তাক্ষর · conjuncts', unicode, 'inspect consonant sequences. split ক্ষ into ক + ষ or compose explicit joins.',
    '[inspect|split|compose] [text]', { mode: select('mode', ['inspect', 'split', 'compose']) }, jukto, ['mode']);
  define('ngram', 'n-gram frequencies', research, 'rank overlapping word or grapheme sequences by frequency.',
    '[--n 2] [--unit word|character] [--limit 50] [--sensitive] [text]', {
      n: input('n', 2, 'number'), unit: select('unit', units), limit: input('top rows', 50, 'number'), sensitive
    }, ngram);
  define('kwic', 'keyword in context', research, 'find a word or phrase with a window of surrounding words.',
    '<keyword> [--window 5] [--sensitive] [text]', {
      query: input('keyword or phrase'), window: input('words per side', 5, 'number'), sensitive
    }, kwic, ['query']);
  define('similarity', 'text similarity', research, 'compare by grapheme or word using edit distance, Jaccard and cosine similarity.',
    '<text1> <text2> [--unit character|word] [--sensitive]  ·  or pipe text1 and supply text2', {
      unit: select('unit', ['character', 'word']), sensitive, other: input('second text', '', 'textarea')
    }, similarity);

  // Keep large optional libraries off the terminal's startup path, including on file://.
  const libraries = new Map();
  function load(name) {
    if (typeof module !== 'undefined') return Promise.resolve(require('./libraries/' + name + '.js'));
    const key = 'Tool_' + name;
    if (globalThis[key]) return Promise.resolve(globalThis[key]);
    if (!libraries.has(name)) {
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = engine.assetURL('js/libraries/' + name + '.js');
        script.onerror = () => reject(Error('Could not load ' + name));
        script.onload = () => globalThis[key] ? resolve(globalThis[key]) : script.onerror();
        document.head.appendChild(script);
      });
      libraries.set(name, promise);
      promise.catch(() => libraries.delete(name));
    }
    return libraries.get(name);
  }

  const api = { engine, load, csv, readDelimited, define, table, select, input, sensitive, chars, code, visible, words, tokens, frequencies, int };
  for (const name of ['language', 'ipa', 'bangla', 'research', 'developer', 'file', 'historical']) {
    const register = typeof module !== 'undefined' ? require('./' + name + '-tools.js') : engine[name + 'Tools'];
    register(api);
  }

  function choice(field, value) {
    return field.choices.find(v => v.toLowerCase() === String(value).toLowerCase());
  }

  function run(id, text, options = {}) {
    const tool = tools[id], opts = {};
    for (const [key, field] of Object.entries(tool.fields)) {
      let value = options[key] ?? field.value;
      if (field.choices) {
        value = choice(field, value);
        if (!value) throw Error('Expected ' + field.choices.join(' | '));
      }
      opts[key] = value;
    }
    return tool.run(text, opts);
  }

  // The caller resolves virtual files, pipes and UI requests.
  function parse(id, args, stdin, read) {
    const { fields, positional, cli } = tools[id];
    const opts = {}, rest = [];
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '--') { rest.push(...args.slice(i + 1)); break; }
      if (id === 'invisible' && ['--remove','--show'].includes(arg)) opts.mode = arg.slice(2);
      else if (arg.startsWith('--')) {
        const key = arg.slice(2);
        if (!Object.hasOwn(fields, key) || fields[key].type === 'file') throw Error('Usage: ' + cli);
        if (fields[key].type === 'checkbox') opts[key] = true;
        else if (args[++i] === undefined) throw Error('Missing value for ' + arg);
        else opts[key] = args[i];
      } else rest.push(arg);
    }
    for (const key of positional) {
      if (key in opts) continue;
      if (fields[key].choices && !choice(fields[key], rest[0])) continue;
      if (!rest.length) throw Error('Usage: ' + cli);
      opts[key] = rest.shift();
    }
    if (['similarity', 'align'].includes(id) && !Object.hasOwn(opts, 'other')) {
      if (rest.length !== (stdin == null ? 2 : 1)) throw Error('Usage: ' + cli);
      opts.other = read([rest.pop()]);
    }
    if (id === 'chronology' && !opts.end && rest.length === (stdin == null ? 2 : 1)) opts.end = rest.pop();
    if (stdin != null && rest.length) throw Error('Unexpected argument. Usage: ' + cli);
    const text = stdin ?? read(rest);
    if (id === 'uuid' && !opts.mode && text) opts.mode = 'inspect';
    if (!text && !['timestamp', 'uuid', 'hash', 'ipa', 'fontinfo', 'glyph', 'calendar', 'citation', 'cron', 'cuneiform', 'hieroglyph'].includes(id)) throw Error('Usage: ' + cli);
    return { text, opts };
  }

  const current = engine.toolsCatalog.find(t => t.id === 'unicode');
  Object.assign(current, { name: tools.inspect.name, desc: tools.inspect.desc, cli: tools.inspect.cli });
  for (const { id, name, desc, category, cli } of Object.values(tools)) {
    if (id !== 'inspect') engine.toolsCatalog.push({ id, name, desc, category, cli });
  }
  engine.toolsCatalog.push({
    id: 'icon', name: 'icon studio', category: 'graphics & design',
    desc: 'create layered app icons, favicons and Liquid Glass effects. export PNG, WebP, SVG, ICO, ICNS or ZIP. experimental Apple Icon Composer import and export.',
    cli: 'icon [--ui]'
  });
  engine.graphics = [
    ['dither', 'dithering studio', 'turn an image into pixel art with Bayer, error diffusion, halftone and retro palettes.'],
    ['asciiart', 'ASCII art', 'convert images to ASCII, Braille, blocks or truecolour ANSI text.'],
    ['palette', 'palette studio', 'inspect hex, RGB, HSL, HSV, CMYK, XYZ and Lab, sample pixels, search colour names, build RampenSau scales and preview site UI colours.'],
    ['gradient', 'gradient studio', 'layer linear, radial, conic and mesh gradients with grain. export CSS or PNG.'],
    ['brand', 'brand kit', 'design a logo, typography and site UI. export brand guidelines, theme tokens and a website sample.']
  ].map(([id, name, desc]) => ({ id, name, desc, category: 'graphics & design', cli: id + ' [--ui]' }));
  engine.toolsCatalog.push(...engine.graphics);
  engine.toolbox = { tools, run, parse, load };
  if (typeof module !== 'undefined') module.exports = engine.toolbox;
})(typeof module !== 'undefined' ? require('./text-engine.js') : window.TextEngine);
