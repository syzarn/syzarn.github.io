(function () {
  'use strict';
  if (typeof module !== 'undefined') module.exports = register;
  else window.TextEngine.historicalTools = register;

  function register({ define, input, select, table, code, load }) {
    const category='historical writing';
    function values(letters) {
      return Object.fromEntries([...letters].map((ch,i)=>[ch,(i%9+1)*10**Math.floor(i/9)]));
    }
    const arabic=values('ابجدهوزحطيكلمنسعفصقرشتثخذضظغ');
    const hebrew=values('אבגדהוזחטיכלמנסעפצקרשת');
    const greek=values('αβγδεϛζηθικλμνξοπϟρστυφχψωϡ');
    const systems={
      abjad:{map:arabic,aliases:{'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ی':'ي','ک':'ك','ؤ':'و','ئ':'ي','ة':'ه'}},
      gematria:{map:hebrew,aliases:{'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'}},
      gadol:{map:{...hebrew,'ך':500,'ם':600,'ן':700,'ף':800,'ץ':900},aliases:{}},
      isopsephy:{map:greek,aliases:{'ς':'σ','ϝ':'ϛ','ϙ':'ϟ','ϲ':'σ'}},
      roman:{map:{M:1000,D:500,C:100,L:50,X:10,V:5,I:1},aliases:{}}
    };
    function analyze(raw,system) {
      const {map,aliases}=systems[system];
      const items=[],ignored=[];
      let sum=0;
      const text=system==='roman'?raw:raw.normalize('NFKC').toLowerCase();
      for(const ch of text) {
        const normalized=system==='isopsephy'?ch.normalize('NFD')[0]:ch;
        const letter=aliases[normalized]||normalized;
        if (Object.hasOwn(map,letter)) {
          items.push([ch,letter,map[letter]]);
          sum+=map[letter];
        } else if (/\p{L}/u.test(ch) && system!=='roman') ignored.push(ch);
      }
      return {sum,items,ignored};
    }
    function number(text,system) {
      const {sum,items,ignored}=analyze(text,system);
      return table('Total '+sum+' · '+items.length+' letters'+(ignored.length?' · ignored '+[...new Set(ignored)].join(' '):''),
        ['Letter','Counted as','Value'],items);
    }
    define('abjad','حساب الجمل · abjad',category,'eastern Abjad values. alif variants count as alif, ى as ي and ة as ه.',
      '[Arabic text]',{},text=>number(text,'abjad'));
    define('gematria','גימטריה · gematria',category,'sum Hebrew letters with standard or extended final-letter values.',
      '[standard|gadol] [Hebrew text]',{mode:select('values',['standard','gadol'])},
      (text,{mode})=>number(text,mode==='gadol'?'gadol':'gematria'),['mode']);
    define('isopsephy','ἰσοψηφία · isopsephy',category,'Greek letter values including digamma, stigma, koppa and sampi. ignores accents and breathing marks.',
      '[Greek text]',{},text=>number(text,'isopsephy'));
    const systemsList=['roman','abjad','gematria','isopsephy'];
    define('chronogram','inscription dates',category,'sum numeral letters per line as candidate years. Roman mode adds uppercase MDCLXVI, without subtraction. no era is inferred.',
      '[roman|abjad|gematria|isopsephy] [--all] [inscription]',{
        system:select('system',systemsList),all:input('include lowercase Roman letters',false,'checkbox')
      },(text,{system,all})=>table('Possible years · confirm which letters the inscription emphasizes',
        ['Inscription','Counted letters','Values','Candidate year'],text.split(/\r?\n/).filter(s=>s.trim()).map(line=>{
          const {items,sum}=analyze(system==='roman' && all ? line.toUpperCase():line,system);
          return [line,items.map(a=>a[0]).join(''),items.map(a=>a[2]).join(' + '),sum||'—'];
        })),['system']);

    const runes=[...'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'];
    const latin=[...'fuþarkgwhnijïpzstbemlŋdo'];
    const toRunes=new Map(latin.map((c,i)=>[c,runes[i]]));
    const fromRunes=new Map(runes.map((c,i)=>[c,latin[i]]));
    define('runic','Elder Futhark',category,'letter transliteration, not a translation. th, ng and ei stand for þ, ŋ and ï. unmapped characters remain unchanged.',
      '[encode|decode] [text]',{mode:select('direction',['encode','decode'])},(text,{mode})=>{
        if(mode==='decode') return [...text].map(c=>fromRunes.get(c)||c).join('');
        return text.replace(/th|ng|ei|[a-zþŋï]/giu,c=>{
          const k=c.toLowerCase();
          return toRunes.get(({th:'þ',ng:'ŋ',ei:'ï'})[k]||k)||c;
        });
      },['mode']);
    const ligatures={'ffi':'ﬃ','ffl':'ﬄ','ff':'ﬀ','fi':'ﬁ','fl':'ﬂ','ſt':'ﬅ','st':'ﬆ','ae':'æ','oe':'œ','AE':'Æ','OE':'Œ'};
    const expand=Object.fromEntries(Object.entries(ligatures).map(([k,v])=>[v,k.replaceAll('ſ','s')]));
    define('palaeo','historical typography',category,'apply Latin ligatures and optional medial long s. expansion also maps æ and œ to digraphs. editorial approximation.',
      '[apply|expand] [--longs] [text]',{mode:select('action',['apply','expand']),longs:input('medial long s',false,'checkbox')},
      (text,{mode,longs})=>{
        if(mode==='expand') return text.replace(/[ﬀﬁﬂﬃﬄﬅﬆæœÆŒſ]/g,c=>expand[c]||'s');
        const source=longs?text.replace(/s(?=\p{Script=Latin})/gu,'ſ'):text;
        return source.replace(/ffi|ffl|ff|fi|fl|ſt|st|ae|oe|AE|OE/g,c=>ligatures[c]);
      },['mode']);

    const normalizeReading=text=>text.toLowerCase().replace(/[₀-₉]/g,d=>String(d.charCodeAt(0)-0x2080)).replaceAll('sz','š');
    define('cuneiform','cuneiform sign catalog',category,'search sign names, readings, glyphs or U+ codes. choose a sign to insert it. leave search blank to browse.',
      '[query]',{query:input('search signs')},async (text,{query})=>{
        const {signs}=await load('signs');
        const q=normalizeReading(query||text).trim();
        const rows=[];
        for (const [sign,name,readings] of signs) {
          const key=normalizeReading(name),list=normalizeReading(readings);
          if (!q || sign===q || key.includes(q) || list.includes(q) || code(sign).toLowerCase()===q) {
            const rank=!q || key===q || list.split(', ').includes(q)?0:key.startsWith(q)?1:2;
            rows.push([sign,code(sign),name,readings,rank]);
          }
        }
        rows.sort((a,b)=>a[4]-b[4]);
        return table(rows.length+' signs · Unicode names and ORACC / ETCSL readings',
          ['Sign','Code','Name','Readings'],rows.map(row=>row.slice(0,4)));
      });

    const gardinerKey=s=>s.toUpperCase().replace(/^([A-Z]+)0+(\d)/,'$1$2');
    const joiners={':':'\u{13430}','*':'\u{13431}','(':'\u{13437}',')':'\u{13438}','-':''};
    function compose(text,codes) {
      let result='',depth=0;
      for(const token of text.match(/[A-Za-z]+\d+[A-Za-z]?|\s+|./gu)||[]) {
        if (Object.hasOwn(joiners,token)) {
          if (token==='(') depth++;
          if (token===')' && --depth<0) throw Error('Unmatched closing group');
          result+=joiners[token];
        } else if (/^[\s\p{Script=Egyptian_Hieroglyphs}]+$/u.test(token)) result+=token;
        else {
          const i=codes.indexOf(gardinerKey(token));
          if (i<0) throw Error('Unknown Gardiner sign '+token);
          result+=String.fromCodePoint(0x13000+i);
        }
      }
      if (depth) throw Error('Unclosed group');
      return result;
    }
    define('hieroglyph','Egyptian sign composer',category,'browse Gardiner codes or compose A1-D36, A1:D36 (vertical) or A1*D36 (horizontal). grouping depends on font support.',
      '[search|compose] [codes or query]',{mode:select('mode',['search','compose']),query:input('search signs')},
      async (text,{mode,query})=>{
        const {codes}=await load('signs');
        if (mode==='compose') return compose(text,codes);
        const q=gardinerKey((query||text).trim());
        const rows=[];
        codes.forEach((id,i)=>{
          const sign=String.fromCodePoint(0x13000+i);
          if (id.startsWith(q) || sign===q || code(sign)===q) rows.push([sign,code(sign),id]);
        });
        rows.sort((a,b)=>Number(b[2]===q)-Number(a[2]===q));
        return table(rows.length+' Gardiner signs · choose a sign to insert it',['Sign','Code','Gardiner'],rows);
      },['mode']);
  }
})();

