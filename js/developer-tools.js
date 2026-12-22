(function () {
  'use strict';
  if (typeof module !== 'undefined') module.exports = register;
  else window.TextEngine.developerTools = register;

  function register({ define, input, select, table, load, int, csv, readDelimited }) {
    const category = 'files & development';
    const entities = { amp:'&', lt:'<', gt:'>', quot:'"', apos:"'" };
    const named = Object.fromEntries(Object.entries(entities).map(([name,value])=>[value,'&'+name+';']));
    function escapeText(text,{format,mode}) {
      if (format==='html' || format==='xml') {
        if (mode==='encode') return text.replace(/[<>&"']/g,c=>named[c]);
        return text.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g,(_,key)=>{
          if (key[0]!=='#') return entities[key];
          const cp=key[1]==='x' ? parseInt(key.slice(2),16) : Number(key.slice(1));
          if (cp>0x10ffff || (cp>=0xd800 && cp<=0xdfff)) throw Error('Invalid Unicode character reference');
          return String.fromCodePoint(cp);
        });
      }
      if (mode==='encode') {
        const body=JSON.stringify(text).slice(1,-1);
        return format==='json' ? body : body.replace(/[<'\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
      }
      if (format==='js') {
        text=text.replace(/\\(\\|'|x[\da-fA-F]{2}|u\{[\da-fA-F]{1,6}\})/g,(raw,group)=>{
          if (group==='\\') return raw;
          if (group==="'") return "'";
          if (group[0]==='x') return '\\u00'+group.slice(1);
          return JSON.stringify(String.fromCodePoint(parseInt(group.slice(2,-1),16))).slice(1,-1);
        });
      }
      return JSON.parse('"'+text+'"');
    }
    define('escape','string escaping',category,'convert string contents without surrounding quotes. HTML and XML handle the five predefined entities and numeric references.',
      '[html|xml|js|json] [encode|decode] [text]',{
        format:select('format',['html','xml','js','json']), mode:select('action',['encode','decode'])
      },escapeText,['format','mode']);

    let markdown;
    define('markdown','Markdown editor',category,'live preview with synchronized scrolling. raw HTML is escaped and remote images stay unloaded in preview. run to export HTML.',
      '[source]  ·  markdown --ui', {live:input('live preview',true,'checkbox')}, async text=>{
        if (!markdown) {
          const Markdown=await load('markdown');
          markdown=new Markdown({html:false,linkify:false});
        }
        return markdown.render(text);
      });

    function checkData(value,to,ancestors=new Set()) {
      if (value===null && to==='toml') throw Error('TOML does not support null');
      if (typeof value==='number' && (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))) {
        throw Error('Unsupported number. Quote non-finite values or large integers.');
      }
      if (!value || typeof value!=='object') return;
      if (ancestors.has(value)) throw Error('Circular data cannot be converted');
      ancestors.add(value);
      for (const v of Object.values(value)) checkData(v,to,ancestors);
      ancestors.delete(value);
    }
    async function convert(text,{from,to}) {
      const parser=from==='json'?JSON:await load(from);
      const value=parser.parse(text);
      if (value===undefined) throw Error('Expected a document');
      if (to==='toml' && (!value || typeof value!=='object' || Array.isArray(value))) throw Error('TOML requires a top-level table');
      checkData(value,to);
      if (to==='json') return JSON.stringify(value,null,2);
      return (await load(to)).stringify(value).trimEnd();
    }
    define('yaml','YAML · JSON · TOML',category,'convert a single configuration document. serialization replaces comments and original formatting.',
      '[yaml|json|toml] [json|yaml|toml] [source]',{
        from:select('from',['yaml','json','toml']),to:select('to',['json','yaml','toml'])
      },convert,['from','to']);

    async function palette(text,{background,scheme}) {
      const lib=await load('colors');
      function parse(value) {
        const raw=lib.parse(value.trim());
        if (!raw || (raw.alpha??1)!==1) throw Error('Enter an opaque CSS color such as #3377ee or rgb(51 119 238)');
        return lib.clampRgb(raw);
      }
      const fg=parse(text),bg=parse(background);
      const hsl=lib.converter('hsl')(fg);
      const {h=0}=hsl;
      const list=scheme==='shades' ? [fg,...[.1,.3,.5,.7,.9].map(l=>({...hsl,l}))] :
        [fg,...({complement:[180],triad:[120,240],analogous:[-30,30]})[scheme].map(delta=>({...hsl,h:h+delta}))];
      const contrast=lib.wcagContrast(fg,bg);
      const rows=list.map(color=>{
        const hex=lib.formatHex(color),ratio=lib.wcagContrast(hex,bg);
        return [hex,lib.formatRgb(hex),lib.formatHsl(hex),ratio.toFixed(2)+':1',
          ratio>=7?'AAA':ratio>=4.5?'AA':ratio>=3?'AA large only':'below AA'];
      });
      return table('Against '+lib.formatHex(bg)+' · '+contrast.toFixed(2)+':1 · sRGB · WCAG text contrast',
        ['Hex','RGB','HSL','Contrast','Text'],rows);
    }
    define('color','color & contrast',category,'convert an opaque CSS color and compare palette colors with a background.',
      '[--background white] [--scheme complement|triad|analogous|shades] [color]',{
        background:input('background','#ffffff'),scheme:select('palette',['complement','triad','analogous','shades'])
      },palette);

    const cronFields=['minute','hour','day','month','weekday'];
    async function cron(text,opts) {
      const expression=text.trim() || cronFields.map(k=>opts[k].trim()).join(' ');
      if (expression.split(/\s+/).length!==5) throw Error('Enter five fields: minute hour day month weekday');
      const limit=int(opts.count,1,100,'runs');
      const {CronExpressionParser}=await load('cron');
      const zone=opts.zone.trim();
      const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'short',day:'2-digit',month:'short',
        year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
      const schedule=CronExpressionParser.parse(expression,{tz:zone,currentDate:opts.start.trim()||new Date()});
      const rows=[];
      for(let i=0;i<limit;i++) {
        const date=schedule.next().toDate();
        rows.push([i+1,formatter.format(date),date.toISOString()]);
      }
      return table(expression+' · '+zone,['Run','Local time','UTC'],rows);
    }
    define('cron','cron schedule builder',category,'use the five fields with an empty editor or paste a cron expression in the editor. preview only.',
      '[--zone UTC] [--start ISO-date] [--count 5] ["minute hour day month weekday"]',{
        ...Object.fromEntries(cronFields.map((key,i)=>[key,input(key,i===0?'0':'*')])),
        zone:input('time zone','UTC'),start:input('after (ISO date)'),count:input('runs',5,'number')
      },cron);

    // Parse plain rectangular tables. Preserve escaped separators when scanning a row.
    function splitCells(line,sep) {
      const cells=[];
      let value='';
      for (let i=0;i<line.length;i++) {
        if (line[i]==='\\' && i+1<line.length) value+=line[i]+line[++i];
        else if (line[i]===sep) { cells.push(value.trim()); value=''; }
        else value+=line[i];
      }
      cells.push(value.trim());
      return cells;
    }
    const latexEscape={'\\':'\\textbackslash{}','~':'\\textasciitilde{}','^':'\\textasciicircum{}','\n':'\\newline{}'};
    function latexCell(value) {
      return value.replace(/\r\n?/g,'\n').replace(/[\\~^&%$#_{}\n]/g,c=>latexEscape[c]||'\\'+c);
    }
    const latexUndo=Object.fromEntries(Object.entries(latexEscape).map(([k,v])=>[v,k]));
    function readLatex(text) {
      const body=text.trim().replace(/^\\begin\{tabular\}\s*\{[lcr|\s]+\}/,'').replace(/\\end\{tabular\}$/,'')
        .replace(/\\(?:hline|toprule|bottomrule|midrule)\b/g,'').trim();
      if (/\\(?:multicolumn|multirow|begin|end)\b/.test(body)) throw Error('Use a simple tabular environment with unmerged cells');
      return body.split(/\\\\/).filter(r=>r.trim()).map(r=>splitCells(r,'&').map(c=>
        c.replace(/\\(?:textbackslash\{\}|textasciitilde\{\}|textasciicircum\{\}|newline\{\}|[&%$#_{}])/g,key=>latexUndo[key]||key.slice(1))));
    }
    function readMarkdown(text) {
      const rows=text.trim().split(/\r?\n/).map(line=>{
        const values=splitCells(line.trim(),'|');
        if (!values[0]) values.shift();
        if (!values.at(-1)) values.pop();
        return values.map(v=>v.replace(/\\([\\|])/g,'$1').replace(/<br\s*\/?>/gi,'\n'));
      });
      if (rows.length<2 || !rows[1].every(v=>/^:?-+:?$/.test(v)) || rows[1].length!==rows[0].length) throw Error('Expected a Markdown header and divider');
      rows.splice(1,1);
      return rows;
    }
    function convertTable(text,{from,to}) {
      const rows=from==='markdown'?readMarkdown(text):from==='latex'?readLatex(text):
        readDelimited(from==='html'?csv(text,{from:'html',to:'csv'}):text.replace(/^\ufeff/,''),',');
      if (!rows[0]?.length || rows.some(row=>row.length!==rows[0].length)) throw Error('Use a nonempty table with the same column count on each row');
      if (to==='markdown') {
        const out=rows.map(row=>'| '+row.map(v=>v.replace(/[\\|]/g,'\\$&').replace(/\r?\n/g,'<br>')).join(' | ')+' |');
        out.splice(1,0,'| '+rows[0].map(()=>'---').join(' | ')+' |');
        return out.join('\n');
      }
      if (to==='latex') {
        return ['\\begin{tabular}{'+'l'.repeat(rows[0].length)+'}',...rows.map((r,i)=>r.map(latexCell).join(' & ')+' \\\\'+(i?'':' \\hline')),'\\end{tabular}'].join('\n');
      }
      return csv(JSON.stringify(rows),{from:'json',to});
    }
    define('table','table converter',category,'convert rectangular tables with a header. use simple LaTeX tabular with l, c or r columns.',
      '[csv|markdown|html|latex] [markdown|csv|html|latex] [table]',{
        from:select('from',['csv','markdown','html','latex']),to:select('to',['markdown','csv','html','latex'])
      },convertTable,['from','to']);
  }
})();

