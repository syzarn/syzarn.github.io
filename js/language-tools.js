(function () {
  'use strict';
  if (typeof module !== 'undefined') module.exports = register;
  else window.TextEngine.languageTools = register;

  function register({ engine, define, table, input, select, code, visible, load, frequencies }) {
    const category = 'scripts & typography';
    const map = engine.unicodemap;
    const scriptOf = ch => map.getUnicodeScript(ch.codePointAt(0));
    const neutral = s => ['Common', 'Inherited', 'Unknown'].includes(s);
    const percent = (n, total) => (total ? n * 100 / total : 0).toFixed(2) + '%';

    define('script', 'script distribution', category, 'count code points by Unicode script, including spaces and punctuation under Common.',
      '[--letters] [text]', { letters: input('letters only', false, 'checkbox') }, async (text, { letters }) => {
        await map.loadCoreProps();
        const points = [...text].filter(c => !letters || /\p{L}/u.test(c));
        const counts = frequencies(points.map(scriptOf));
        return table(points.length + ' code points · ' + counts.size + ' scripts', ['Script', 'Count', 'Share'],
          [...counts].sort((a,b) => b[1]-a[1]).map(([s,n]) => [s,n,percent(n, points.length)]));
      });

    define('confusable', 'lookalikes & mixed scripts', category,
      'review mixed-script tokens and Unicode lookalike mappings. A match can be legitimate.',
      '[--all] [text]', { all: input('include same-script mappings', false, 'checkbox') }, async (text, { all }) => {
        await Promise.all([map.loadCoreProps(), map.ensureSecurity(0)]);
        const mappings = map.securityCache?.confusables;
        if (!mappings) throw Error('Unicode confusables data unavailable');
        const rows = [];
        for (const match of text.matchAll(/[\p{L}\p{M}\p{N}_]+|[^\s]/gu)) {
          const symbols = [...match[0]];
          const scripts = [...new Set(symbols.map(scriptOf).filter(s => !neutral(s)))];
          const notes = [];
          const skeleton = symbols.map(ch => {
            const value = mappings[ch.codePointAt(0)]?.[0];
            if (!value) return ch;
            const substitute = String.fromCodePoint(...value.split(' ').map(v => parseInt(v,16)));
            if (all || scripts.length > 1 || [...substitute].some(c => scriptOf(c) !== scriptOf(ch))) {
              notes.push(ch + ' ' + code(ch) + ' → ' + substitute);
            }
            return substitute;
          }).join('');
          if (scripts.length > 1 || notes.length) rows.push([match.index,match[0],scripts.join(' + '),skeleton,[...new Set(notes)].join(', ')]);
        }
        return table(rows.length + ' tokens to review', ['UTF-16 offset','Token','Scripts','Lookalike form','Mappings'], rows);
      });

    define('bidi', 'bidirectional text', category, 'compare logical and visual indices per line. controls are labelled and included in the order.',
      '[auto|ltr|rtl] [text]', { direction: select('base direction', ['auto','ltr','rtl']) }, async (text,{ direction }) => {
        const bidi = (await load('bidi'))();
        await map.loadUnicodeData();
        const rows = [];
        let controls = 0;
        for (const [line,raw] of text.split(/\r\n?|\n/).entries()) {
          const points = [...raw];
          if (!points.length) continue;
          const embedding = bidi.getEmbeddingLevels(points, direction);
          const order = bidi.getReorderedIndices(points, embedding);
          const positions = [];
          order.forEach((i,j) => { positions[i] = j; });
          points.forEach((ch,i) => {
            const control = /\p{Bidi_Control}/u.test(ch);
            if (control) controls++;
            rows.push([line+1,i,visible(ch),code(ch),bidi.getBidiCharTypeName(ch),embedding.levels[i],
              positions[i],visible(points[order[i]]),control ? 'control' : '']);
          });
        }
        return table(controls + ' directional controls · zero-based positions before glyph shaping',
          ['Line','Index','Logical','Code','Class','Level','Visual index','Visual order','Flag'], rows);
      }, ['direction']);

    // Decode complete UTF-8 sequences only. Never replace valid surrounding text with U+FFFD.
    const c1 = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
    function repair(text, encoding) {
      const decoder = new TextDecoder('utf-8', {fatal:true, ignoreBOM:true});
      const byte = ch => {
        const cp = ch.charCodeAt(0);
        const idx = c1.indexOf(ch);
        return idx >= 0 && encoding !== 'latin1' ? idx + 128 : cp;
      };
      let out = '', count = 0;
      for (let i=0; i<text.length;) {
        const lead = byte(text[i]);
        const n = lead < 194 || lead > 244 ? 0 : lead < 224 ? 2 : lead < 240 ? 3 : 4;
        if (n && i+n <= text.length) {
          const bytes = [lead];
          for (let j=1; j<n; j++) bytes.push(byte(text[i+j]));
          if (bytes.slice(1).every(b => b>=128 && b<=191)) {
            try {
              out += decoder.decode(Uint8Array.from(bytes));
              count++;
              i += n;
              continue;
            } catch { /* invalid UTF-8, retain source */ }
          }
        }
        out += text[i++];
      }
      return { out, count };
    }
    define('mojibake', 'detect & repair mojibake', category, 'preview UTF-8 misread as western text. check ambiguous repairs before applying. lost bytes cannot be recovered.',
      '[repair|detect] [--encoding windows-1252|latin1] [text]', {
        mode: select('action',['repair','detect']), encoding: select('misread as',['windows-1252','latin1'])
      }, (text,{mode,encoding}) => {
        const {out,count} = repair(text,encoding);
        return mode === 'repair' ? out : table(count + ' candidate sequences · ' + (text.match(/�/g)||[]).length + ' replacement characters',
          ['Original','Preview'],[[text,out]]);
      }, ['mode']);

    function sortLocale(text,{locale,numeric,descending,sensitivity}) {
      if (!Intl.Collator.supportedLocalesOf([locale]).length) throw Error('Unsupported locale ' + locale);
      const collator = new Intl.Collator(locale, { numeric, sensitivity });
      const lines = text.split(/\r?\n/);
      const tail = lines.at(-1) === '' ? '\n' : '';
      if (tail) lines.pop();
      return lines.sort((a,b) => (descending ? -1 : 1) * collator.compare(a,b)).join('\n') + tail;
    }
    const sort = { numeric: input('natural numbers',false,'checkbox'), descending: input('descending',false,'checkbox') };
    define('collate','locale-aware sort', category, 'sort lines using a language tag such as bn, sv or de.',
      '[--locale en] [--numeric] [--descending] [--sensitivity base|accent|case|variant] [lines]',
      { locale:input('locale','en'), sensitivity:select('sensitivity',['variant','base','accent','case']), ...sort }, sortLocale);
    define('bnsort','বাংলা অভিধান · dictionary sort','বাংলা · bangla','sort Bengali lines with the bn locale.',
      '[--numeric] [--descending] [lines]',sort,(text,opts) => sortLocale(text,{...opts,locale:'bn'}));

    const file = input('font or leave blank for Kobiguru',null,'file');
    async function readFont(file) {
      const kit = await load('fontkit');
      if (file && file.size > 32*1024*1024) throw Error('Choose a font up to 32 MB');
      let bytes;
      if (file) bytes = await file.arrayBuffer();
      else if (typeof module !== 'undefined') bytes = require('fs').readFileSync(__dirname + '/../font/Kobiguru.ttf');
      else if (location.protocol === 'file:') {
        bytes = Uint8Array.from(atob(await load('kobiguru')), c => c.charCodeAt(0));
      } else {
        try {
          const response = await fetch(engine.assetURL('font/Kobiguru.ttf'));
          if (!response.ok) throw Error();
          bytes = await response.arrayBuffer();
        } catch { throw Error('Sample font unavailable. Use --ui to select a font file.'); }
      }
      const font = kit.create(new Uint8Array(bytes));
      if (!font.numGlyphs) throw Error('Choose an individual TTF, OTF, WOFF or WOFF2 font');
      return font;
    }
    define('fontinfo','font metadata',category,'read a local font file or inspect the bundled Kobiguru sample. use --ui to choose a file.',
      '[--ui]', { file }, async (_, {file}) => {
        const f = await readFont(file);
        return table(f.fullName,['Property','Value'],[
          ['Family',f.familyName],['Style',f.subfamilyName],['PostScript',f.postscriptName],['Version',f.version],
          ['Glyphs',f.numGlyphs],['Mapped code points',f.characterSet.length],['Units per em',f.unitsPerEm],
          ['OpenType features',f.availableFeatures.join(', ') || '—'],['Axes', JSON.stringify(f.variationAxes)],
          ['Copyright',f.copyright || '—']
        ]);
      });
    define('glyph','glyph coverage',category,'check direct character mappings, before shaping. blank input lists blocks represented in the font.',
      '[text|blocks] [content]', {file, mode:select('coverage',['text','blocks'])}, async (text,{file,mode}) => {
        const f = await readFont(file);
        if (mode === 'blocks' || !text) {
          const blocks = new Map();
          for (const cp of f.characterSet) {
            const b = map.getUnicodeBlock(cp);
            if (!blocks.has(b.start)) blocks.set(b.start,{...b,n:0});
            blocks.get(b.start).n++;
          }
          return table(f.fullName + ' · coverage includes unassigned slots in the denominator',
            ['Block','Mapped','Slots','Share'], [...blocks.values()].map(({name,n,start,end}) => [name,n,end-start+1,percent(n,end-start+1)]));
        }
        await map.loadUnicodeData();
        const rows = [...new Set(text)].map(c => {
          const cp = c.codePointAt(0);
          return [visible(c),code(c),map.getUnicodeBlock(cp).name,f.hasGlyphForCodePoint(cp) ? f.glyphForCodePoint(cp).id : 'missing'];
        });
        return table(f.fullName + ' · ' + rows.filter(r => r[3]==='missing').length + ' missing of ' + rows.length,
          ['Symbol','Code','Block','Glyph ID'],rows);
      }, ['mode']);
  }
})();

